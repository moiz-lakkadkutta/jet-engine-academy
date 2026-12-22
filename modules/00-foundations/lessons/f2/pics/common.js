/* f2 pictures · common. SKELETON (tools/new-unit.mjs, 2026-12-22). Built from the shared library, kit/lesson/pics.js
   (window.JetPics: the arrowhead, the picture style, the primitives). Classes: .k label ink-2, .n neutral ink, .a the
   accent: only what the voice is on now. A label with class q1 stays hidden until the step's question is answered.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.F2P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, M = window.F2, f = LP.f, P = window.F2P = window.F2P || {};
/* placeholder picture: the air going in, labelled with its mass flow; data-at="1" draws the label in on the second sentence */
P.hook = `<svg viewBox="0 0 400 160" role="img" aria-label="Placeholder picture: air flows into the engine at ${f(M.W)} kilograms per second."><style>${J.PICSTYLE}</style>${J.ARROW('f2-ah')}
  <line class="a" x1="40" y1="80" x2="300" y2="80" stroke-width="${J.ASTROKE}" marker-end="url(#f2-ah)"/>
  <g data-at="1"><text class="k" x="40" y="60">air in: ${f(M.W)} kg/s</text></g></svg>`;
})();
