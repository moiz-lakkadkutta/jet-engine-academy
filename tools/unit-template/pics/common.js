/* {{id}} pictures · common. SKELETON (tools/new-unit.mjs, {{date}}). Built from the shared library, kit/lesson/pics.js
   (window.JetPics: the arrowhead, the picture style, the primitives). Classes: .k label ink-2, .n neutral ink, .a the
   accent: only what the voice is on now. A label with class q1 stays hidden until the step's question is answered.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.{{ID}}P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, M = window.{{ID}}, f = LP.f, P = window.{{ID}}P = window.{{ID}}P || {};
/* placeholder picture: the air going in, labelled with its mass flow; data-at="1" draws the label in on the second sentence */
P.hook = `<svg viewBox="0 0 400 160" role="img" aria-label="Placeholder picture: air flows into the engine at ${f(M.W)} kilograms per second."><style>${J.PICSTYLE}</style>${J.ARROW('{{id}}-ah')}
  <line class="a" x1="40" y1="80" x2="300" y2="80" stroke-width="${J.ASTROKE}" marker-end="url(#{{id}}-ah)"/>
  <g data-at="1"><text class="k" x="40" y="60">air in: ${f(M.W)} kg/s</text></g></svg>`;
})();
