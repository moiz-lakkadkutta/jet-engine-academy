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
/* the reply stays in view and is read first: playing the step drew the question again, and the player scrolls smoothly up to it. That scroll is stopped where it is; then
   a reply too long to stand above Continue gets the focus, and unit.js brings it into view, any other is put in its place here. Neither is trusted: a browser may not stop
   a smooth scroll, or begin it late. So once the sheet has stood still for 12 frames the reply is put in its place if it is not there, and that again until it is (3 s at most).
   A learner who drags the sheet, turns the wheel, clicks or presses a key is left alone from then on, but the first placing is always done: a wheel may still be running from
   before the answer. A tap that moves nothing does not count: it is the second one of a double tap, and what it hits may scroll the sheet once more, so the wait begins again */
const settle = n => { let still = 0, was = null, off = false; const T = performance.now(), EV = ['wheel', 'touchmove', 'pointerdown', 'keydown', 'click'], stop = e => { if (e && (e.type === 'click' || e.pointerType === 'touch')) { still = -12; return; } off = true; EV.forEach(e => removeEventListener(e, stop, true)); };
  EV.forEach(e => addEventListener(e, stop, { capture: true, passive: true }));
  const place = long => { const fb = $(Q + ' .fb'), go = $(Q + ' .go'), sc = go.closest('.u-scroll'), S = sc.getBoundingClientRect(), seg = sc.querySelector('.u-seg:not([hidden])'), lo = S.top + (seg ? seg.offsetHeight : 0) + 12, hi = S.bottom - (long ? 16 : 28 + go.offsetHeight), F = fb.getBoundingClientRect();   // Continue may stick to the foot: measured from the reply
    let dy = Math.max(0, F.bottom - hi); if (F.top - dy < lo) dy = F.top - lo; if (Math.abs(dy) > 1) { sc.scrollTop += dy; return true; } return false; };
  const guard = long => requestAnimationFrame(() => { const go = $(Q + ' .go'), sc = go && go.closest('.u-scroll'); if (off || !here() || !sc || performance.now() - T > 3000) return stop();
    still = sc.scrollTop === was ? still + 1 : Math.min(still, 0); was = sc.scrollTop; if (still < 12) return guard(long); if (!place(long)) return stop(); still = 0; was = sc.scrollTop; guard(long); });
  const first = n => requestAnimationFrame(() => { if (n) return first(n - 1); const fb = $(Q + ' .fb'), go = $(Q + ' .go'), sc = go && go.closest('.u-scroll'); if (!here() || !sc) return stop();
    sc.scrollTo({ top: sc.scrollTop, behavior: 'instant' }); const long = window.LP.readFirst(fb, [go]); if (!long) place(long); guard(long); });
  first(n); };
const answered = () => { if (done || !W() || !here()) return; const go = $(Q + ' .go'); if (!go || go.hidden) return; done = true; W().replay(); settle(3); };
D.addEventListener('click', e => { if (e.target.closest(Q)) answered(); });   // after the player's own handler; a worked solution answers it too
D.addEventListener('click', e => { if (!done && W() && here() && e.target.closest('#again')) { const h = $(Q + ' [data-t=hint]'); e.stopPropagation(); if (h) h.click(); } }, true);
window.JetFind = { told: () => done };
})();
