/* f1 · step 6: the learner finds the wrong line of the 1983 sum first; what is said about it is the answer to that tap.
   Until then the step's line is only a short prompt (find: in lesson.js) with a clip of silence, SILENCE below, so that no other voice reads it: voice.js holds recordings only.
   The question itself is the player's own. Once it is answered, the step plays, and f1.find is stored: the compressor
   (fun/missions.js). A wrong tap loses nothing. F1Find.told(): answered, and the answer has been said. */
(function () {
'use strict';
const D = document, at = window.LESSON.steps.findIndex(s => s.find), step = window.LESSON.steps[at], full = step.say, W = () => window.__lesson, $ = s => D.querySelector(s);
/* 3 s of silence (Opus); t: when the caption's two sentences are marked */
const SILENCE = { a: 'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwEAAAAAAAX0EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggFMTbuMU6uEHFO7a1OsggXe7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjMuMS4xMDJXQYxMYXZmNjMuMS4xMDJEiYhAp4AAAAAAABZUrmvxrgEAAAAAAABo14EBc8WIyml05E9NmMmcgQAitZyDdW5kiIEAhoZBX09QVVNWqoNjLqBWu4QExLQAg4ECI+ODhAOThwDhkZ+BAbWIQOdwAAAAAABiZIEQVe6BAGOik09wdXNIZWFkAQE4AYC7AAAAAAASVMNn+3Nzn2PAgGfImUWjh0VOQ09ERVJEh4xMYXZmNjMuMS4xMDJzc9ZjwItjxYjKaXTkT02YyWfIoUWjh0VOQ09ERVJEh5RMYXZjNjMuMS4xMDIgbGlib3B1c2fIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDMuMDA4MDAwMDAwAB9DtnVEDOeBAKOTgQAAgBgC+Y7I4c+Uvpce+oJusKOSgQA9gBgCKyzDjNgL1wW2vRDSo5KBAHmAGAIrLMOM2AvXBba9ENKjkoEAtYAYAissw4zYC9cFtr0Q0qOSgQDxgBgCKyzDjNgL1wW2vRDSo5KBAS2AGAIrLMOM2AvXBba9ENKjkoEBaYAYAissw4zYC9cFtr0Q0qOSgQGlgBgCKyzDjNgL1wW2vRDSo5KBAeGAGAIrLMOM2AvXBba9ENKjkoECHYAYAissw4zYC9cFtr0Q0qOSgQJZgBgCKyzDjNgL1wW2vRDSo5KBApWAGAIrLMOM2AvXBba9ENKjkoEC0YAYAissw4zYC9cFtr0Q0qOSgQMNgBgCKyzDjNgL1wW2vRDSo5KBA0mAGAIrLMOM2AvXBba9ENKjkoEDhYAYAissw4zYC9cFtr0Q0qOSgQPBgBgCKyzDjNgL1wW2vRDSo5KBA/2AGAIrLMOM2AvXBba9ENKjkoEEOYAYAissw4zYC9cFtr0Q0qOSgQR1gBgCKyzDjNgL1wW2vRDSo5KBBLGAGAIrLMOM2AvXBba9ENKjkoEE7YAYAissw4zYC9cFtr0Q0qOSgQUpgBgCKyzDjNgL1wW2vRDSo5KBBWWAGAIrLMOM2AvXBba9ENKjkoEFoYAYAissw4zYC9cFtr0Q0qOSgQXdgBgCKyzDjNgL1wW2vRDSo5KBBhmAGAIrLMOM2AvXBba9ENKjkoEGVYAYAissw4zYC9cFtr0Q0qOSgQaRgBgCKyzDjNgL1wW2vRDSo5KBBs2AGAIrLMOM2AvXBba9ENKjkoEHCYAYAissw4zYC9cFtr0Q0qOSgQdFgBgCKyzDjNgL1wW2vRDSo5KBB4GAGAIrLMOM2AvXBba9ENKjkoEHvYAYAissw4zYC9cFtr0Q0qOSgQf5gBgCKyzDjNgL1wW2vRDSo5KBCDWAGAIrLMOM2AvXBba9ENKjkoEIcYAYAissw4zYC9cFtr0Q0qOSgQitgBgCKyzDjNgL1wW2vRDSo5KBCOmAGAIrLMOM2AvXBba9ENKjkoEJJYAYAissw4zYC9cFtr0Q0qOSgQlhgBgCKyzDjNgL1wW2vRDSo5KBCZ2AGAIrLMOM2AvXBba9ENKjkoEJ2YAYAissw4zYC9cFtr0Q0qOSgQoVgBgCKyzDjNgL1wW2vRDSo5KBClGAGAIrLMOM2AvXBba9ENKjkoEKjYAYAissw4zYC9cFtr0Q0qOSgQrJgBgCKyzDjNgL1wW2vRDSo5KBCwWAGAIrLMOM2AvXBba9ENKjkoELQYAYAissw4zYC9cFtr0Q0qOSgQt9gBgCKyzDjNgL1wW2vRDSoJ6hkoELuQAYAissw4zYC9cFtr0Q0puBB3WihAMwWGAcU7trkbuPs4EAt4r3gQHxggHM8IED', t: [0, 1.5] };
const quiet = v => { if (v && v.clips) v.clips[step.find] = SILENCE; return v; }; quiet(window.LESSON_VOICE);   // watch.html
/* the unit page has no LESSON_VOICE: it reads its voice after the first paint and hands it to __lesson.setVoice (kit/lesson/unit.js) */
{ let L; Object.defineProperty(window, '__lesson', { configurable: true, enumerable: true, get: () => L, set: x => { L = x; const give = x && x.setVoice; if (give) x.setVoice = v => give(quiet(v)); } }); }
let done = false; const Q = '.ask:not(#u-mirror)';   // not #u-mirror, the unit page's copy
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
D.addEventListener('click', e => {   // after the player's own handler
  if (done || !W() || !here() || !e.target.closest(Q + ' .choices button')) return; const go = $(Q + ' .go'); if (!go || go.hidden) return;
  done = true; W().replay(); window.JetPractice.mark('f1.find'); settle(3); });
D.addEventListener('click', e => { if (!done && W() && here() && e.target.closest('#again')) { e.stopPropagation(); $(Q + ' [data-t=hint]').click(); } }, true);   // "Explain again" would tell the answer: a hint instead
window.F1Find = { told: () => done && here() && !/Pause/.test(($('#play') || {}).textContent) };
})();
