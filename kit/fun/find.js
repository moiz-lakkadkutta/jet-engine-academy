/* kit/fun/find.js · one step of the Watch where the learner acts before the explanation (a step with find: in lesson.js).
   Until the step's question is answered, its line is only the short prompt in find:, so neither the voice nor the captions tell the
   answer. The question is the player's own. Once it is answered the step plays: its line, unchanged, is the answer to that tap.
   A wrong tap loses nothing. "Explain again" before the answer gives a hint. For lessons read by the browser's own voice; f1, with a
   recording, has its own (lessons/f1/fun/find.js). JetFind.told(): answered. */
(function () {
'use strict';
const D = document, steps = window.LESSON.steps, at = steps.findIndex(s => s.find), step = steps[at]; if (!step) return;
const full = step.say, Q = '.ask:not(#u-mirror)', $ = s => D.querySelector(s), W = () => window.__lesson; let done = false;   // not #u-mirror, the unit page's copy of the question
const here = () => W() ? !W().ended() && W().idx() === at : new RegExp(`step=${at + 1}(?!\\d)`).test(location.hash);
Object.defineProperty(step, 'say', { enumerable: true, get: () => !done && here() ? step.find : full });
/* the reply stays in view and is read first: playing the step drew the question again */
const settle = n => requestAnimationFrame(() => { if (n) return settle(n - 1); const fb = $(Q + ' .fb'), go = $(Q + ' .go'), sc = go && go.closest('.u-scroll'); if (!here() || !sc || window.LP.readFirst(fb, [go])) return;
  const S = sc.getBoundingClientRect(), seg = sc.querySelector('.u-seg:not([hidden])'), lo = S.top + (seg ? seg.offsetHeight : 0) + 12, hi = S.bottom - 28 - go.offsetHeight, F = fb.getBoundingClientRect(); let dy = Math.max(0, F.bottom - hi); if (F.top - dy < lo) dy = F.top - lo; sc.scrollTop += dy; });
const answered = () => { if (done || !W() || !here()) return; const go = $(Q + ' .go'); if (!go || go.hidden) return; done = true; W().replay(); settle(3); };
D.addEventListener('click', e => { if (e.target.closest(Q)) answered(); });   // after the player's own handler; a worked solution answers it too
D.addEventListener('click', e => { if (!done && W() && here() && e.target.closest('#again')) { const h = $(Q + ' [data-t=hint]'); e.stopPropagation(); if (h) h.click(); } }, true);
window.JetFind = { told: () => done };
})();
