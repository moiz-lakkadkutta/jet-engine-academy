/* f1 · step 6: the learner finds the wrong line of the 1983 sum first; what is said about it is the answer to that tap.
   Until then the step's line is only a short prompt (find: in lesson.js; its clip in voice.js is silence, so no other voice reads it).
   The question itself is the player's own. Once it is answered, the step plays, and f1.find is stored: the compressor
   (fun/missions.js). A wrong tap loses nothing. F1Find.told(): answered, and the answer has been said. */
(function () {
'use strict';
const D = document, at = window.LESSON.steps.findIndex(s => s.find), step = window.LESSON.steps[at], full = step.say, W = () => window.__lesson, $ = s => D.querySelector(s);
let done = false; const Q = '.ask:not(#u-mirror)';   // not #u-mirror, the unit page's copy
const here = () => W() ? !W().ended() && W().idx() === at : new RegExp(`step=${at + 1}(?!\\d)`).test(location.hash);
Object.defineProperty(step, 'say', { enumerable: true, get: () => !done && here() ? step.find : full });
/* the reply stays in view and is read first, as the player leaves it after any answer: playing the step drew the question again */
const settle = n => requestAnimationFrame(() => { if (n) return settle(n - 1); const fb = $(Q + ' .fb'), go = $(Q + ' .go'), sc = go && go.closest('.u-scroll'); if (!here() || !sc) return;
  if (window.LP.readFirst(fb, [go])) return; const S = sc.getBoundingClientRect(), seg = sc.querySelector('.u-seg:not([hidden])'), lo = S.top + (seg ? seg.offsetHeight : 0) + 12, hi = S.bottom - 28 - go.offsetHeight, F = fb.getBoundingClientRect();   // Continue may stick to the bottom: measured from the reply
  let dy = Math.max(0, F.bottom - hi); if (F.top - dy < lo) dy = F.top - lo; sc.scrollTop += dy; });
D.addEventListener('click', e => {   // after the player's own handler
  if (done || !W() || !here() || !e.target.closest(Q + ' .choices button')) return; const go = $(Q + ' .go'); if (!go || go.hidden) return;
  done = true; W().replay(); window.JetPractice.mark('f1.find'); settle(3); });
D.addEventListener('click', e => { if (!done && W() && here() && e.target.closest('#again')) { e.stopPropagation(); $(Q + ' [data-t=hint]').click(); } }, true);   // "Explain again" would tell the answer: a hint instead
window.F1Find = { told: () => done && here() && !/Pause/.test(($('#play') || {}).textContent) };
})();
