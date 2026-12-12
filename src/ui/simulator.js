import {
  ALPHABET,
  EnigmaMachine,
  ROTOR_SPECS,
  normalizeChar,
  parsePlugboard,
} from '../core/enigma.js';
import { I18N } from '../data/i18n.js';
import { playDialClick, playKeyClick } from '../audio/sound.js';

const ENIGMA_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
  ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L'],
];

const ROTOR_IDS = ['I', 'II', 'III', 'IV', 'V'];

const CABLE_COLORS = [
  '#f59e0b', '#2dd4bf', '#60a5fa', '#f87171', '#c084fc',
  '#a3e635', '#fb923c', '#38bdf8', '#f472b6', '#facc15',
  '#34d399', '#818cf8', '#fb7185',
];

function formatTapeDisplay(str, group5) {
  if (!str) return '';
  if (!group5 || str.includes(' ')) return str;
  return str.replace(/(.{5})/g, '$1 ').trim();
}

export function initSimulator(appState, scene3d) {
  const machine = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['A', 'A', 'A'],
    rings: ['A', 'A', 'A'],
    reflector: 'B',
    plugboard: 'AK ST',
  });

  let inputStr = '';
  let outputStr = '';
  let historyStack = [];
  let lastTrace = null;
  let prevRenderedPositions = [...machine.getPositions()];
  let pendingPlugChar = null;
  let slowMoTimers = [];
  let autoTypeTimer = null;
  let lampOffTimer = null;

  const rotorsMount = document.getElementById('rotorsMount');
  const startKeyVal = document.getElementById('startKeyVal');
  const nowKeyVal = document.getElementById('nowKeyVal');
  const plugVisualBoard = document.getElementById('plugVisualBoard');
  const plugCablesSvg = document.getElementById('plugCablesSvg');
  const plugSocketsMount = document.getElementById('plugSocketsMount');
  const plugInput = document.getElementById('plugboardInput');
  const plugStatus = document.getElementById('plugStatus');
  const plugChips = document.getElementById('plugChips');
  const signalTrack = document.getElementById('signalTrack');
  const doubleStepBadge = document.getElementById('doubleStepBadge');
  const lampboardMount = document.getElementById('lampboardMount');
  const keyboardMount = document.getElementById('keyboardMount');
  const inputTape = document.getElementById('inputTape');
  const outputTape = document.getElementById('outputTape');
  const group5Toggle = document.getElementById('group5Toggle');
  const copyOutputBtn = document.getElementById('copyOutputBtn');
  const slowMoToggle = document.getElementById('slowMoToggle');
  const resetRotorsBtn = document.getElementById('resetRotorsBtn');
  const presetBtn = document.getElementById('presetBtn');
  const proveDecryptBtn = document.getElementById('proveDecryptBtn');
  const clearTextBtn = document.getElementById('clearTextBtn');

  const lampEls = {};
  const keyEls = {};
  const socketEls = {};
  const rotorRefs = [];
  const wheelAccum = [0, 0, 0];
  const drumParity = [false, false, false];
  let sparkParity = false;
  let circuitDom = null;

  const dict = () => I18N[appState.lang] || I18N.tr;

  function clearSlowMo() {
    slowMoTimers.forEach(clearTimeout);
    slowMoTimers = [];
  }

  function stopAutoType() {
    if (autoTypeTimer) {
      clearInterval(autoTypeTimer);
      autoTypeTimer = null;
    }
  }

  // 1. Build Lampboard, Mechanical Keyboard & Visual Plugboard Sockets
  function buildDecks() {
    lampboardMount.innerHTML = '';
    keyboardMount.innerHTML = '';
    plugSocketsMount.innerHTML = '';

    ENIGMA_ROWS.forEach((row) => {
      const lRow = document.createElement('div');
      lRow.className = 'deck-row';
      const kRow = document.createElement('div');
      kRow.className = 'deck-row';
      const pRow = document.createElement('div');
      pRow.className = 'plug-socket-row';

      row.forEach((ch) => {
        const lamp = document.createElement('div');
        lamp.className = 'lamp-bulb';
        lamp.textContent = ch;
        lRow.appendChild(lamp);
        lampEls[ch] = lamp;

        const keyBtn = document.createElement('button');
        keyBtn.type = 'button';
        keyBtn.className = 'mech-key';
        keyBtn.textContent = ch;
        keyBtn.setAttribute('aria-label', `Key ${ch}`);
        keyBtn.addEventListener('click', () => {
          stopAutoType();
          handleKeyPress(ch);
        });
        kRow.appendChild(keyBtn);
        keyEls[ch] = keyBtn;

        const sockBtn = document.createElement('button');
        sockBtn.type = 'button';
        sockBtn.className = 'plug-socket';
        sockBtn.dataset.char = ch;
        sockBtn.innerHTML = `<span class="sock-lbl">${ch}</span><span class="sock-hole"></span>`;
        sockBtn.addEventListener('click', () => handleSocketClick(ch));
        pRow.appendChild(sockBtn);
        socketEls[ch] = sockBtn;
      });

      lampboardMount.appendChild(lRow);
      keyboardMount.appendChild(kRow);
      plugSocketsMount.appendChild(pRow);
    });
  }

  // 2. Interactive Socket Click-to-Patch Handler
  function handleSocketClick(ch) {
    const parsed = parsePlugboard(plugInput.value);
    const activePairs = parsed.valid ? [...parsed.pairs] : [...machine.plugboardPairs];

    // If clicked letter is already in a cable, unplug that cable immediately
    const existingIdx = activePairs.findIndex((p) => p.includes(ch));
    if (existingIdx !== -1) {
      activePairs.splice(existingIdx, 1);
      pendingPlugChar = null;
      plugInput.value = activePairs.join(' ');
      playDialClick(appState.soundEnabled);
      syncPlugboard();
      return;
    }

    // If waiting for second end of cable
    if (pendingPlugChar) {
      if (pendingPlugChar === ch) {
        pendingPlugChar = null;
      } else if (activePairs.length < 13) {
        activePairs.push(`${pendingPlugChar}${ch}`);
        pendingPlugChar = null;
        plugInput.value = activePairs.join(' ');
      }
      playDialClick(appState.soundEnabled);
      syncPlugboard();
      return;
    }

    pendingPlugChar = ch;
    playDialClick(appState.soundEnabled);
    renderPlugboardVisuals(activePairs);
  }

  function renderPlugboardVisuals(pairs) {
    Object.values(socketEls).forEach((el) => {
      el.classList.remove('plugged', 'pending');
      el.style.removeProperty('--cable-color');
    });

    if (pendingPlugChar && socketEls[pendingPlugChar]) {
      socketEls[pendingPlugChar].classList.add('pending');
    }

    pairs.forEach((pair, idx) => {
      const color = CABLE_COLORS[idx % CABLE_COLORS.length];
      [pair[0], pair[1]].forEach((c) => {
        const el = socketEls[c];
        if (el) {
          el.classList.add('plugged');
          el.style.setProperty('--cable-color', color);
        }
      });
    });

    drawPlugCablesSvg(pairs);
  }

  function drawPlugCablesSvg(pairs = machine.plugboardPairs) {
    if (!plugVisualBoard || !plugCablesSvg) return;
    const boardRect = plugVisualBoard.getBoundingClientRect();
    if (!boardRect.width || !boardRect.height) return;

    plugCablesSvg.setAttribute('viewBox', `0 0 ${boardRect.width} ${boardRect.height}`);
    plugCablesSvg.innerHTML = '';

    pairs.forEach((pair, idx) => {
      const elA = socketEls[pair[0]]?.querySelector('.sock-hole');
      const elB = socketEls[pair[1]]?.querySelector('.sock-hole');
      if (!elA || !elB) return;

      const rA = elA.getBoundingClientRect();
      const rB = elB.getBoundingClientRect();
      const x1 = rA.left - boardRect.left + rA.width / 2;
      const y1 = rA.top - boardRect.top + rA.height / 2;
      const x2 = rB.left - boardRect.left + rB.width / 2;
      const y2 = rB.top - boardRect.top + rB.height / 2;

      const dist = Math.hypot(x2 - x1, y2 - y1);
      const sag = Math.min(24, 9 + dist * 0.11);
      const mx = (x1 + x2) / 2;
      const my = Math.min(boardRect.height - 3, Math.max(y1, y2) + sag);
      const color = CABLE_COLORS[idx % CABLE_COLORS.length];

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      path.setAttribute('stroke', color);
      path.setAttribute('class', 'plug-wire-path');
      plugCablesSvg.appendChild(path);
    });
  }

  // 3. Build 3 Persistent Rotor Control Cards (in-place DOM updates so wheel scroll never leaks)
  function updateKeyReadout() {
    const sKey = machine.initialPositions.join('-');
    const nKey = machine.getPositions().join('-');
    if (startKeyVal) startKeyVal.textContent = sKey;
    if (nowKeyVal) {
      nowKeyVal.textContent = nKey;
      nowKeyVal.classList.toggle('drifted', sKey !== nKey);
    }
  }

  function buildRotorCards() {
    rotorsMount.innerHTML = '';
    rotorRefs.length = 0;

    const rotorOptions = ROTOR_IDS.map((id) => `<option value="${id}">Rotor ${id}</option>`).join('');
    const ringOptions = Array.from(ALPHABET)
      .map((c, idx) => `<option value="${c}">${c} (${String(idx + 1).padStart(2, '0')})</option>`)
      .join('');

    for (let i = 0; i < 3; i++) {
      const card = document.createElement('div');
      card.className = 'rotor-card';
      card.dataset.rotorSlot = String(i);

      card.innerHTML = `
        <div class="rotor-slot-lbl"></div>
        <select class="rotor-select" data-slot="${i}">${rotorOptions}</select>
        <div class="rotor-window" data-wheel-slot="${i}" title="Scroll or click arrows">
          <button type="button" class="step-arrow" data-dir="1" data-slot="${i}" aria-label="Step Up">▲</button>
          <div class="rotor-drum-viewport">
            <div class="rotor-letter" data-prev="A">A</div>
          </div>
          <button type="button" class="step-arrow" data-dir="-1" data-slot="${i}" aria-label="Step Down">▼</button>
        </div>
        <div class="rotor-meta-row">
          <label class="ring-field">
            <span class="ring-lbl-txt"></span>
            <select class="ring-select" data-ring-slot="${i}">${ringOptions}</select>
          </label>
          <span class="notch-pill"></span>
        </div>
      `;

      const slotLblEl = card.querySelector('.rotor-slot-lbl');
      const rotorSelEl = card.querySelector('.rotor-select');
      const letterEl = card.querySelector('.rotor-letter');
      const ringLblEl = card.querySelector('.ring-lbl-txt');
      const ringSelEl = card.querySelector('.ring-select');
      const notchEl = card.querySelector('.notch-pill');

      rotorSelEl.addEventListener('change', () => {
        const chosenId = rotorSelEl.value;
        const prevStart = [...machine.initialPositions];
        const nextRotors = [...machine.rotorIds];
        const otherIdx = nextRotors.findIndex((id, idx) => idx !== i && id === chosenId);
        // Swap cleanly if that physical rotor wheel was already in another slot
        if (otherIdx !== -1) {
          nextRotors[otherIdx] = nextRotors[i];
        }
        nextRotors[i] = chosenId;
        machine.configure({
          rotors: nextRotors,
          positions: machine.getPositions(),
          rings: machine.getRings(),
          reflector: machine.reflectorId,
          plugboard: machine.plugboardPairs,
        });
        if (inputStr) machine.initialPositions = prevStart;
        playDialClick(appState.soundEnabled);
        renderRotors(false);
        renderSignalTrace(lastTrace, false);
      });

      ringSelEl.addEventListener('change', () => {
        const nextRings = machine.getRings();
        nextRings[i] = ringSelEl.value;
        machine.setRings(nextRings);
        playDialClick(appState.soundEnabled);
        renderRotors(false);
      });

      card.querySelectorAll('.step-arrow').forEach((btn) => {
        btn.addEventListener('click', () => {
          stepSingleRotorManual(i, Number(btn.dataset.dir));
        });
      });

      rotorsMount.appendChild(card);
      rotorRefs.push({ card, slotLblEl, rotorSelEl, letterEl, ringLblEl, ringSelEl, notchEl });
    }

    // Permanent non-passive wheel trap on #rotorsMount: zero page scroll even at high wheel speed
    rotorsMount.addEventListener(
      'wheel',
      (e) => {
        const card = e.target.closest('.rotor-card');
        if (!card) return;
        e.preventDefault();
        e.stopPropagation();

        const slot = Number(card.dataset.rotorSlot);
        if (Number.isNaN(slot)) return;

        const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
        if (Math.abs(dy) >= 40) {
          wheelAccum[slot] = 0;
          stepSingleRotorManual(slot, dy < 0 ? 1 : -1);
        } else {
          wheelAccum[slot] += dy;
          if (Math.abs(wheelAccum[slot]) >= 32) {
            const dir = wheelAccum[slot] < 0 ? 1 : -1;
            wheelAccum[slot] = 0;
            stepSingleRotorManual(slot, dir);
          }
        }
      },
      { passive: false }
    );
  }

  function renderRotors(animateStep = false) {
    const d = dict();
    const slotLabels = [d.rotorLeftLbl, d.rotorMidLbl, d.rotorRightLbl];
    const positions = machine.getPositions();
    const rings = machine.getRings();

    for (let i = 0; i < 3; i++) {
      const ref = rotorRefs[i];
      if (!ref) continue;

      const rId = machine.rotorIds[i];
      const posChar = positions[i];
      const prevChar = prevRenderedPositions[i];
      const didRoll = animateStep && prevChar !== posChar;
      const ringChar = rings[i];
      const notchChar = ROTOR_SPECS[rId].notch;
      const atNotch = posChar === notchChar;

      ref.card.classList.toggle('at-notch', atNotch);
      ref.slotLblEl.textContent = slotLabels[i];
      ref.rotorSelEl.setAttribute('aria-label', slotLabels[i]);
      if (ref.rotorSelEl.value !== rId) ref.rotorSelEl.value = rId;
      if (ref.ringSelEl.value !== ringChar) ref.ringSelEl.value = ringChar;
      ref.ringLblEl.textContent = d.ringLbl;

      ref.letterEl.textContent = posChar;
      if (didRoll) {
        ref.letterEl.dataset.prev = prevChar;
        drumParity[i] = !drumParity[i];
        ref.letterEl.classList.toggle('drum-roll-a', drumParity[i]);
        ref.letterEl.classList.toggle('drum-roll-b', !drumParity[i]);
      }

      ref.notchEl.textContent = `${d.notchLbl}: ${notchChar}`;
      ref.notchEl.classList.toggle('hot', atNotch);
    }

    prevRenderedPositions = [...positions];
    updateKeyReadout();
    scene3d?.setRotorLetters(positions);
  }

  function stepSingleRotorManual(slotIdx, delta) {
    stopAutoType();
    const pos = machine.getPositions();
    const code = (pos[slotIdx].charCodeAt(0) - 65 + delta + 26) % 26;
    pos[slotIdx] = String.fromCharCode(65 + code);
    machine.setPositions(pos);
    // Manual dial updates the start key (Grundstellung) only while no message is in progress;
    // otherwise the start key stays truthful so "Temizle & Başa Al" can restore it.
    if (!inputStr) machine.saveStartPositions();
    playDialClick(appState.soundEnabled);
    renderRotors(true);
  }

  // 4. Plugboard Validation & Visual Sync
  function syncPlugboard() {
    const d = dict();
    const parsed = parsePlugboard(plugInput.value);

    if (!parsed.valid) {
      plugInput.classList.add('invalid');
      plugStatus.classList.add('error');
      const errMap = {
        PAIR_LENGTH: d.plugErrLength,
        SELF_PLUG: d.plugErrSelf,
        DUPLICATE_LETTER: d.plugErrDup,
      };
      plugStatus.textContent = errMap[parsed.error] || d.plugErrLength;
      return;
    }

    plugInput.classList.remove('invalid');
    plugStatus.classList.remove('error');
    plugStatus.textContent = `${d.plugValid} (${parsed.pairs.length}/13)`;
    machine.setPlugboard(parsed.pairs);

    plugChips.innerHTML = '';
    parsed.pairs.forEach((pair, idx) => {
      const chip = document.createElement('span');
      chip.className = 'cable-chip';
      chip.style.borderColor = CABLE_COLORS[idx % CABLE_COLORS.length];
      chip.innerHTML = `${pair[0]} ↔ ${pair[1]} <button type="button" aria-label="Remove ${pair}">×</button>`;
      chip.querySelector('button').addEventListener('click', () => {
        const remaining = parsed.pairs.filter((p) => p !== pair);
        pendingPlugChar = null;
        plugInput.value = remaining.join(' ');
        syncPlugboard();
      });
      plugChips.appendChild(chip);
    });

    renderPlugboardVisuals(parsed.pairs);
  }

  // 5. Persistent U-Turn SVG Circuit (zero innerHTML rebuilds on keypress for 60fps+ smoothness)
  function ensureCircuitDom() {
    if (circuitDom) return circuitDom;

    const idleEl = document.createElement('p');
    idleEl.className = 'signal-idle';

    const loopEl = document.createElement('div');
    loopEl.className = 'circuit-loop fast-spark hidden';
    loopEl.innerHTML = `
      <svg class="circuit-wires-svg" viewBox="0 0 880 128" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 30 32 L 755 32 Q 845 32 845 64" class="wire-base" />
        <path d="M 845 64 Q 845 96 755 96 L 30 96" class="wire-base" />
        <path d="M 30 32 L 755 32 Q 845 32 845 64" pathLength="100" class="wire-spark spark-fwd" />
        <path d="M 845 64 Q 845 96 755 96 L 30 96" pathLength="100" class="wire-spark spark-ret" />
      </svg>
      <div class="circuit-rows">
        <div class="circuit-row">
          ${[0, 1, 2, 3, 4]
            .map(
              (idx) => `<div class="sig-node fwd lit" data-step-idx="${idx}"><span class="sig-lbl"></span><strong class="sig-val"></strong></div>`
            )
            .join('<span class="sig-arrow fwd">→</span>')}
        </div>
        <div class="circuit-row return-row">
          ${[9, 8, 7, 6]
            .map(
              (idx) => `<div class="sig-node ${idx === 9 ? 'out' : 'back'} lit" data-step-idx="${idx}"><span class="sig-lbl"></span><strong class="sig-val"></strong></div>`
            )
            .join('<span class="sig-arrow back">←</span>')}
        </div>
      </div>
      <div class="circuit-reflector">
        <div class="sig-node ref lit" data-step-idx="5"><span class="sig-lbl"></span><strong class="sig-val"></strong></div>
      </div>
    `;

    signalTrack.innerHTML = '';
    signalTrack.appendChild(idleEl);
    signalTrack.appendChild(loopEl);

    const stepNodes = Array.from({ length: 10 }, (_, idx) => {
      const box = loopEl.querySelector(`[data-step-idx="${idx}"]`);
      return {
        box,
        lbl: box.querySelector('.sig-lbl'),
        val: box.querySelector('.sig-val'),
      };
    });

    circuitDom = { idleEl, loopEl, stepNodes };
    return circuitDom;
  }

  function renderSignalTrace(trace, animateSlow = false, triggerSpark = true) {
    clearSlowMo();
    const d = dict();
    const dom = ensureCircuitDom();

    if (!trace) {
      doubleStepBadge.classList.add('hidden');
      dom.idleEl.textContent = d.signalIdle;
      dom.idleEl.classList.remove('hidden');
      dom.loopEl.classList.add('hidden');
      return;
    }

    dom.idleEl.classList.add('hidden');
    dom.loopEl.classList.remove('hidden');
    doubleStepBadge.classList.toggle('hidden', !trace.doubleStepped);

    const s = trace.steps;
    const stepData = [
      [d.sigKey, s.key],
      [d.sigPlugIn, s.plugIn],
      [`R3 (${machine.rotorIds[2]})`, s.r3Fwd],
      [`R2 (${machine.rotorIds[1]})`, s.r2Fwd],
      [`R1 (${machine.rotorIds[0]})`, s.r1Fwd],
      [d.sigRef, `↺ ${s.reflector}`],
      [`R1 (${machine.rotorIds[0]})`, s.r1Back],
      [`R2 (${machine.rotorIds[1]})`, s.r2Back],
      [`R3 (${machine.rotorIds[2]})`, s.r3Back],
      [d.sigPlugOut, s.plugOut],
    ];

    stepData.forEach(([lblTxt, valTxt], idx) => {
      const n = dom.stepNodes[idx];
      n.lbl.textContent = lblTxt;
      n.val.textContent = valTxt;
      n.box.classList.remove('pulse');
      n.box.classList.toggle('pending', animateSlow);
      n.box.classList.toggle('lit', !animateSlow);
    });

    dom.loopEl.classList.toggle('slow-spark', animateSlow);
    dom.loopEl.classList.toggle('fast-spark', !animateSlow);

    if (triggerSpark) {
      sparkParity = !sparkParity;
      dom.loopEl.classList.toggle('run-a', sparkParity);
      dom.loopEl.classList.toggle('run-b', !sparkParity);
    }

    if (animateSlow) {
      for (let step = 0; step < 10; step++) {
        const timer = setTimeout(() => {
          const box = dom.stepNodes[step].box;
          box.classList.remove('pending');
          box.classList.add('lit', 'pulse');
          if (step === 9) {
            flash2DLamp(trace.output, 1200);
            scene3d?.lightLamp(trace.output, 1200);
          }
        }, step * 180);
        slowMoTimers.push(timer);
      }
    }
  }

  function flash2DLamp(ch, duration = 900) {
    Object.values(lampEls).forEach((el) => el.classList.remove('lit'));
    const target = lampEls[ch];
    if (!target) return;
    target.classList.add('lit');
    clearTimeout(lampOffTimer);
    lampOffTimer = setTimeout(() => target.classList.remove('lit'), duration);
  }

  function flash2DKey(ch) {
    const keyBtn = keyEls[ch];
    if (!keyBtn) return;
    keyBtn.classList.add('pressed');
    setTimeout(() => keyBtn.classList.remove('pressed'), 160);
  }

  function updateTapes() {
    const g5 = Boolean(group5Toggle?.checked);
    inputTape.textContent = formatTapeDisplay(inputStr, g5);
    outputTape.textContent = formatTapeDisplay(outputStr, g5);
    inputTape.scrollTop = inputTape.scrollHeight;
    outputTape.scrollTop = outputTape.scrollHeight;
  }

  // 6. Core Keypress Handler
  function handleKeyPress(rawChar, { forceFast = false } = {}) {
    if (rawChar === ' ') {
      if (inputStr && !inputStr.endsWith(' ')) {
        historyStack.push({ type: 'space', positionsBefore: machine.getPositions() });
        inputStr += ' ';
        outputStr += ' ';
        updateTapes();
      }
      return;
    }

    const norm = normalizeChar(rawChar);
    if (!norm) return;

    const trace = machine.pressKey(norm);
    if (!trace) return;

    lastTrace = trace;
    historyStack.push({ type: 'char', trace });
    inputStr += trace.input;
    outputStr += trace.output;

    const useSlow = Boolean(slowMoToggle?.checked) && !forceFast;

    playKeyClick(appState.soundEnabled, trace.doubleStepped);
    flash2DKey(trace.input);
    renderRotors(true);
    updateTapes();
    renderSignalTrace(trace, useSlow);

    if (useSlow) {
      scene3d?.triggerKeyStep({
        input: trace.input,
        output: null,
        steppedRotors: trace.steppedRotors,
        positionsAfter: trace.positionsAfter,
      });
    } else {
      flash2DLamp(trace.output, 900);
      scene3d?.triggerKeyStep(trace);
    }
  }

  function handleBackspace() {
    stopAutoType();
    clearSlowMo();
    const last = historyStack.pop();
    if (!last) return;

    inputStr = inputStr.slice(0, -1);
    outputStr = outputStr.slice(0, -1);

    if (last.type === 'char') {
      machine.setPositions(last.trace.positionsBefore);
    }
    lastTrace = [...historyStack].reverse().find((h) => h.type === 'char')?.trace || null;
    renderRotors(true);
    updateTapes();
    renderSignalTrace(lastTrace, false);
  }

  function clearTapes(resetPos = true) {
    stopAutoType();
    clearSlowMo();
    inputStr = '';
    outputStr = '';
    historyStack = [];
    lastTrace = null;
    if (resetPos) machine.resetToStartPositions();
    Object.values(lampEls).forEach((el) => el.classList.remove('lit'));
    scene3d?.clearActiveLamp();
    renderRotors(true);
    updateTapes();
    renderSignalTrace(null, false);
  }

  function autoTypeSequence(text) {
    stopAutoType();
    const chars = Array.from(text);
    let idx = 0;
    autoTypeTimer = setInterval(() => {
      if (idx >= chars.length) {
        stopAutoType();
        return;
      }
      handleKeyPress(chars[idx], { forceFast: true });
      idx++;
    }, 65);
  }

  // 7. Bind Action Buttons & Global Events
  plugInput.addEventListener('input', () => {
    pendingPlugChar = null;
    syncPlugboard();
  });

  group5Toggle?.addEventListener('change', updateTapes);

  copyOutputBtn?.addEventListener('click', () => {
    if (!outputStr) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(outputStr).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = outputStr;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback error
      }
      ta.remove();
    }
    const d = dict();
    copyOutputBtn.textContent = d.copiedMsg;
    setTimeout(() => {
      copyOutputBtn.textContent = dict().copyOutBtn;
    }, 1400);
  });

  resetRotorsBtn?.addEventListener('click', () => {
    stopAutoType();
    machine.resetToStartPositions();
    playDialClick(appState.soundEnabled);
    renderRotors(true);
  });

  // FIXED: Clear & Reset Key restores rotors back to start key so manual typing decrypts accurately!
  clearTextBtn?.addEventListener('click', () => {
    playDialClick(appState.soundEnabled);
    clearTapes(true);
  });

  proveDecryptBtn?.addEventListener('click', () => {
    if (!outputStr.trim()) return;
    const cipherToDecrypt = outputStr;
    clearTapes(true);
    autoTypeSequence(cipherToDecrypt);
  });

  presetBtn?.addEventListener('click', () => {
    stopAutoType();
    pendingPlugChar = null;
    plugInput.value = 'AK ST';
    syncPlugboard();
    machine.configure({
      rotors: ['I', 'II', 'III'],
      positions: ['W', 'E', 'T'],
      rings: ['A', 'A', 'A'],
      reflector: 'B',
      plugboard: 'AK ST',
    });
    clearTapes(true);
    const sample = appState.lang === 'en' ? 'BLETCHLEY PARK ULTRA' : 'GIZLI MESAJ COZULDU';
    autoTypeSequence(sample);
  });

  // Physical PC keyboard + Paste listener
  function isSimInteractive() {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    const simEl = document.getElementById('simulator');
    const rect = simEl?.getBoundingClientRect();
    return appState.focusMode || Boolean(rect && rect.top < window.innerHeight * 0.8 && rect.bottom > 100);
  }

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!isSimInteractive()) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
      return;
    }

    // Prevent key-hold auto-repeat from firing multiple steps on a single physical key hold
    if (e.repeat) return;

    if (e.key === ' ') {
      if (inputStr) {
        e.preventDefault();
        stopAutoType();
        handleKeyPress(' ');
      }
      return;
    }

    if (e.key.length === 1 && normalizeChar(e.key)) {
      stopAutoType();
      handleKeyPress(e.key);
    }
  });

  window.addEventListener('paste', (e) => {
    if (!isSimInteractive()) return;
    const pasted = e.clipboardData?.getData('text');
    if (pasted) {
      e.preventDefault();
      autoTypeSequence(pasted);
    }
  });

  window.addEventListener('enigma:3dkeypress', (e) => {
    stopAutoType();
    handleKeyPress(e.detail.char);
  });

  window.addEventListener('enigma:langchange', () => {
    renderRotors(false);
    syncPlugboard();
    renderSignalTrace(lastTrace, false, false);
  });

  if (plugVisualBoard) {
    const ro = new ResizeObserver(() => drawPlugCablesSvg());
    ro.observe(plugVisualBoard);
  }

  // Initialize everything
  buildDecks();
  buildRotorCards();
  renderRotors(false);
  syncPlugboard();
  renderSignalTrace(null, false);
  updateTapes();
}
