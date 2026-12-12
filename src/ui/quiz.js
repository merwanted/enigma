import { I18N } from '../data/i18n.js';
import { QUIZ } from '../data/quiz.js';

export function initQuiz(appState) {
  const root = document.getElementById('quizApp');
  if (!root) return;

  const dict = () => I18N[appState.lang] || I18N.tr;
  let idx = 0;
  let score = 0;
  let answered = null; // chosen option index, or null
  let finished = false;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render() {
    const d = dict();
    root.replaceChildren();

    if (finished) {
      const pct = Math.round((score / QUIZ.length) * 100);
      const msg = pct === 100 ? d.quizMsgPerfect : pct >= 60 ? d.quizMsgGood : d.quizMsgTry;
      const box = el('div', 'quiz-result');
      box.append(
        el('div', 'quiz-score', `${score} / ${QUIZ.length}`),
        el('p', 'quiz-result-msg', msg)
      );
      const retry = el('button', 'btn-amber', d.quizRetry);
      retry.type = 'button';
      retry.addEventListener('click', () => {
        idx = 0;
        score = 0;
        answered = null;
        finished = false;
        render();
      });
      box.append(retry);
      root.append(box);
      return;
    }

    const item = QUIZ[idx];
    const t = item[appState.lang] || item.tr;

    const head = el('div', 'quiz-head');
    head.append(
      el('span', 'quiz-count', `${d.quizQuestion} ${idx + 1} / ${QUIZ.length}`),
      el('span', 'quiz-points', `${d.quizScore}: ${score}`)
    );
    const bar = el('div', 'quiz-bar');
    const fill = el('div', 'quiz-bar-fill');
    fill.style.width = `${(idx / QUIZ.length) * 100}%`;
    bar.append(fill);

    const q = el('h3', 'quiz-q', t.q);
    const list = el('div', 'quiz-options');
    list.setAttribute('role', 'group');

    t.o.forEach((text, i) => {
      const b = el('button', 'quiz-opt', text);
      b.type = 'button';
      if (answered !== null) {
        b.disabled = true;
        if (i === item.a) b.classList.add('correct');
        else if (i === answered) b.classList.add('wrong');
      }
      b.addEventListener('click', () => {
        if (answered !== null) return;
        answered = i;
        if (i === item.a) score++;
        render();
      });
      list.append(b);
    });

    root.append(head, bar, q, list);

    if (answered !== null) {
      const ok = answered === item.a;
      const fb = el('div', `quiz-feedback ${ok ? 'ok' : 'bad'}`);
      fb.append(el('strong', '', ok ? d.quizCorrect : d.quizWrong), el('span', '', ` ${t.e}`));
      const next = el('button', 'btn-amber btn-sm', idx === QUIZ.length - 1 ? d.quizFinish : d.quizNext);
      next.type = 'button';
      next.addEventListener('click', () => {
        answered = null;
        if (idx === QUIZ.length - 1) finished = true;
        else idx++;
        render();
      });
      root.append(fb, next);
      next.focus({ preventScroll: true });
    }
  }

  window.addEventListener('enigma:langchange', render);
  render();
}
