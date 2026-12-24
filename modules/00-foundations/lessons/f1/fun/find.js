/* f1 · step 6: the learner finds the wrong line of the 1983 sum first; what is said about it is the answer to that tap.
   Until then the line is not played and its caption stands aside. A wrong tap costs nothing: it says why that line holds, and the
   others stay open. The right tap stores f1.find (the compressor: fun/missions.js) and plays the step. F1Find.told(): answered and said. */
(function () {
'use strict';
const D = document, L = window.LESSON, at = L.steps.findIndex(s => s.find), $ = s => D.querySelector(s);
const here = () => window.__lesson && !window.__lesson.ended() && window.__lesson.idx() === at, solved = () => { const g = $('.ask .go'); return !!g && !g.hidden; };
D.head.insertAdjacentHTML('beforeend', '<style>body.f1-find #cap .s{display:none}body.f1-find #cap::before{content:"Your turn first: tap a line. Then you hear the answer."}</style>');
/* the unit page sets its own onStep later: both run */
let next = L.onStep;
Object.defineProperty(L, 'onStep', { configurable: true, set(f) { next = f; }, get: () => (i, ended, n) => { if (next) next(i, ended, n); const wait = i === at && !ended && !solved(); D.body.classList.toggle('f1-find', wait); if (wait && window.__lesson) window.__lesson.pause(); } });
D.addEventListener('click', e => {
  if (!here() || solved()) return;
  if (e.target.closest('#again')) { e.stopPropagation(); $('.ask [data-t=hint]').click(); return; }   // "Explain again" would tell the answer: it gives a hint
  const b = e.target.closest('.ask .choices button'); if (!b || b.getAttribute('aria-disabled') === 'true') return; const ask = L.steps[at].ask, j = +b.dataset.j;
  if (j !== ask.ans && $('.ask .choices button[aria-disabled=true]')) {   // a second wrong line: the lesson would close the question here
    e.stopPropagation(); b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); b.removeAttribute('aria-pressed'); b.tabIndex = -1;
    const fb = $('.ask .fb'); fb.hidden = false; fb.innerHTML = `<strong>Not yet.</strong> ${ask.whyNot[j]} One line is left.`; $('.ask .choices button:not([aria-disabled])').focus({ preventScroll: true }); return; }
  if (j === ask.ans) setTimeout(() => { if (!here() || !solved()) return; D.body.classList.remove('f1-find'); window.__lesson.replay(); window.JetPractice.mark('f1.find'); });
}, true);
window.F1Find = { told: () => !!here() && solved() && !/Pause/.test(($('#play') || {}).textContent) };
})();
