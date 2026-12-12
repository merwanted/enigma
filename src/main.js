import { I18N } from './data/i18n.js';
import { EnigmaScene3D } from './scene/enigmaScene.js';
import { initSimulator } from './ui/simulator.js';
import { initQuiz } from './ui/quiz.js';

function readSavedLang() {
  try {
    return localStorage.getItem('enigma_lang') === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
}

function saveLang(lang) {
  try {
    localStorage.setItem('enigma_lang', lang);
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

const state = {
  lang: readSavedLang(),
  soundEnabled: true,
  focusMode: false,
  activeCameraTarget: 'plugboard',
};

/**
 * Applies TR / EN dictionary across all [data-i18n] and [data-i18n-placeholder] nodes.
 */
export function applyLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'tr';
  saveLang(state.lang);
  document.documentElement.lang = state.lang;

  const dict = I18N[state.lang];
  document.title = dict.metaTitle;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });

  const inputTape = document.getElementById('inputTape');
  const outputTape = document.getElementById('outputTape');
  if (inputTape) inputTape.setAttribute('data-empty', dict.ioInputEmpty);
  if (outputTape) outputTape.setAttribute('data-empty', dict.ioOutputEmpty);

  // Sync dynamic toggle button labels
  const soundLbl = document.getElementById('soundLabel');
  if (soundLbl) {
    soundLbl.textContent = state.soundEnabled ? dict.soundOn : dict.soundOff;
  }

  const focusBtn = document.getElementById('focusModeBtn');
  if (focusBtn) {
    focusBtn.textContent = state.focusMode ? dict.focusExit : dict.focusEnter;
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });

  window.dispatchEvent(new CustomEvent('enigma:langchange', { detail: { lang: state.lang, dict } }));
}

function initLanguageControls() {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });
}

function initSoundToggle() {
  const btn = document.getElementById('soundToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    btn.setAttribute('aria-pressed', String(state.soundEnabled));
    applyLanguage(state.lang);
  });
}

function initFocusMode() {
  const btn = document.getElementById('focusModeBtn');
  if (!btn) return;

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function applyFocusUI(nextVal) {
    if (state.focusMode === nextVal) return;
    state.focusMode = nextVal;
    document.body.classList.toggle('focus-mode', state.focusMode);
    applyLanguage(state.lang);
    if (state.focusMode) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      document.getElementById('simulator')?.scrollIntoView({ behavior: 'instant' });
    }
    window.dispatchEvent(new CustomEvent('enigma:layoutchange'));
  }

  async function toggleFocus(nextVal) {
    if (nextVal) {
      applyFocusUI(true);
      const docEl = document.documentElement;
      const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (reqFs && !getFullscreenElement()) {
        try {
          await reqFs.call(docEl);
        } catch {
          // Keep CSS focus-mode active even if browser blocks native fullscreen
        }
      }
    } else {
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFs && getFullscreenElement()) {
        try {
          await exitFs.call(document);
        } catch {
          // Ignore exit errors
        }
      }
      applyFocusUI(false);
    }
  }

  btn.addEventListener('click', () => {
    toggleFocus(!state.focusMode);
  });

  // Sync automatically when user exits browser fullscreen via Esc or F11
  const onFsChange = () => {
    const isNativeFs = Boolean(getFullscreenElement());
    if (!isNativeFs && state.focusMode) {
      applyFocusUI(false);
    }
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.focusMode && !getFullscreenElement()) {
      applyFocusUI(false);
    }
  });
}

function initHowItWorksSteps() {
  const cards = document.querySelectorAll('.step-card[data-camera]');
  const btns = document.querySelectorAll('[data-camera-btn]');

  function selectTarget(target) {
    state.activeCameraTarget = target;
    cards.forEach((c) => c.classList.toggle('active', c.dataset.camera === target));
    btns.forEach((b) => b.classList.toggle('active', b.dataset.cameraBtn === target));
    window.dispatchEvent(new CustomEvent('enigma:cameratarget', { detail: { target } }));
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => selectTarget(card.dataset.camera));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectTarget(card.dataset.camera);
      }
    });
  });

  btns.forEach((btn) => {
    btn.addEventListener('click', () => selectTarget(btn.dataset.cameraBtn));
  });
}

// Bootstrap UI & 3D Scene
initLanguageControls();
initSoundToggle();
initFocusMode();
initHowItWorksSteps();
applyLanguage(state.lang);

// Smooth scroll-reveal animations for cards & panels
function initScrollReveal() {
  const targets = document.querySelectorAll('.info-card, .step-card, .timeline-card, .workbench');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('revealed'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  targets.forEach((el) => {
    el.classList.add('reveal-on-scroll');
    io.observe(el);
  });
}
initScrollReveal();

const container3d = document.getElementById('shared3dContainer');
const scene3d = container3d ? new EnigmaScene3D(container3d) : null;
initSimulator(state, scene3d);
initQuiz(state);

function syncStageDock() {
  if (!scene3d) return;
  if (state.focusMode) {
    scene3d.dockTo('simStageSlot', 'sim');
    return;
  }

  const vh = window.innerHeight;
  const simEl = document.getElementById('simulator');
  const howEl = document.getElementById('how');

  const simRect = simEl?.getBoundingClientRect();
  if (simRect && simRect.top < vh * 0.58 && simRect.bottom > vh * 0.25) {
    scene3d.dockTo('simStageSlot', 'sim');
    return;
  }

  const howRect = howEl?.getBoundingClientRect();
  if (howRect && howRect.top < vh * 0.62 && howRect.bottom > vh * 0.28) {
    const changed = scene3d.currentDock !== 'how';
    scene3d.dockTo('howStageSlot', 'how');
    if (changed) scene3d.focusPart(state.activeCameraTarget, true);
    return;
  }

  const heroRect = document.getElementById('heroStageSlot')?.getBoundingClientRect();
  if (heroRect && heroRect.bottom > 80) {
    scene3d.dockTo('heroStageSlot', 'hero');
  }
}

window.addEventListener('enigma:cameratarget', (e) => {
  if (!scene3d) return;
  scene3d.dockTo('howStageSlot', 'how');
  scene3d.focusPart(e.detail.target, true);
});

let dockRafPending = false;
function scheduleDockSync() {
  if (dockRafPending) return;
  dockRafPending = true;
  requestAnimationFrame(() => {
    dockRafPending = false;
    syncStageDock();
  });
}

window.addEventListener('enigma:layoutchange', syncStageDock);
window.addEventListener('scroll', scheduleDockSync, { passive: true });
window.addEventListener('resize', scheduleDockSync, { passive: true });
syncStageDock();

export { state as appState, scene3d };
