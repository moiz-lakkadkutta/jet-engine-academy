/* f4 pictures. One drawing for every screen, 360 units wide, letters 20 units and more. Built on the shared library (kit/lesson/pics.js).
   The gap is the accent only where the voice is on it. A label with class q1 stays hidden until the step's question is answered; q0 goes then.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.F4P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, M = window.F4, A = M.A, f = LP.f, P = window.F4P = window.F4P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', INK3 = 'var(--tri-3,var(--ink-3))', STAGE = 'var(--stage,var(--surface))';
const STYLE = `.item svg.f4.f4{--stage:var(--surface)}
svg.f4.f4 text{font:20px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.f4.f4.lg text{font-size:22px}svg.f4.f4 text.k{fill:${INK2}}svg.f4.f4 text.b{font-weight:600}svg.f4.f4 text.big{font-size:28px;font-weight:600}
svg.f4.f4 .ln{stroke:${INK};stroke-width:3.5;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.f4.f4 .ax{stroke:${INK3};stroke-width:2;fill:none}svg.f4.f4 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.f4.f4 .solid{fill:${INK};stroke:none}svg.f4.f4 .soft{fill:${INK};fill-opacity:.16;stroke:none}svg.f4.f4 .mid{fill:${INK};fill-opacity:.42;stroke:none}
svg.f4.f4 .pt{fill:${STAGE};stroke:${INK};stroke-width:3}
@media (prefers-reduced-motion:no-preference){svg.f4.f4 .f4-idle{animation:f4idle 1.3s ease-in-out infinite alternate}}@keyframes f4idle{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
${J.revealCss('svg.f4.f4', 'f4swell')}`;
const cue = (at, h) => `<g data-at="${at}">${h}</g>`, q0 = h => `<g class="q0">${h}</g>`, q1 = h => `<g class="q1">${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
let n = 0; const svg = (h, label, body, done) => { const id = `f4-ah${++n}`; return `<svg class="f4" viewBox="0 0 360 ${h}" role="img" aria-label="${label}"${done ? ` data-label-done="${done}"` : ''}><style>${STYLE}</style>${J.ARROW(id)}${body.replace(/#AH/g, '#' + id)}</svg>`; };
const arr = (x1, y1, x2, y2, w = 3) => `<line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke-width:${w}" marker-end="url(#AH)"/>`;
/* a chart: x from 0 to xm, y from 0 to ym, drawn in the box x 52..346, y 34..(h-40) */
const chart = (h, xm, ym, xt, yt, ticksX, ticksY) => { const X = v => 52 + 294 * v / xm, Y = v => h - 40 - (h - 74) * v / ym, line = (g, a, b, cls = 'ln', k = 60) => `<path class="${cls}" d="${Array.from({ length: k + 1 }, (_, i) => { const t = a + (b - a) * i / k; return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(g(t)).toFixed(1)}`; }).join('')}"/>`;
  return { X, Y, line, axes: `<path class="ax" d="M52 34V${h - 40}H350"/>${ticksY.map(v => `<path class="ax" d="M46 ${Y(v).toFixed(1)}h6"/>${txt(42, Y(v) + 7, f(v), 'k', 'end')}`).join('')}${ticksX.map(v => `<path class="ax" d="M${X(v).toFixed(1)} ${h - 40}v6"/>${txt(X(v), h - 16, f(v), 'k', 'middle')}`).join('')}${txt(6, 20, yt, 'k')}${txt(350, h - 48, xt, 'k', 'end')}`,
    dot: (x, y) => `<circle class="pt" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6.5"/>` }; };
/* a dial: 0 to 100 % over 240 degrees. The dial is a named object and its label says so (data-obj, data-by), for the shared layout check.
   idle: its needle trembles a little around its value, the opening picture's own loop; it rests on the value */
const dial = (x, y, r, v, name, idle) => { const at = p => { const a = (210 - 2.4 * p) * Math.PI / 180; return [x + r * Math.cos(a), y - r * Math.sin(a)]; }, [a, b] = at(0), [c, d] = at(100), a1 = (210 - 2.4 * v) * Math.PI / 180;
  return `<g data-obj="${name}-dial"><path class="ax" style="stroke-width:5" d="M${a.toFixed(1)} ${b.toFixed(1)}A${r} ${r} 0 1 1 ${c.toFixed(1)} ${d.toFixed(1)}"/><line class="ln${idle ? ' f4-idle' : ''}"${idle ? ` style="transform-origin:${x}px ${y}px"` : ''} x1="${x}" y1="${y}" x2="${(x + (r - 10) * Math.cos(a1)).toFixed(1)}" y2="${(y - (r - 10) * Math.sin(a1)).toFixed(1)}"/><circle class="solid" cx="${x}" cy="${y}" r="5"/></g>${txt(x, y + r + 12, name, 'k', 'middle').replace('<text ', `<text data-by="${name}-dial" `)}`; };
/* the shaft: turbine at the right pushes, fan at the left holds back */
const shaft = (y, k = '') => `<rect class="mid" x="62" y="${y - 5}" width="236" height="10" rx="3"/><rect class="soft" x="40" y="${y - 54}" width="22" height="108" rx="5"/><rect class="soft" x="298" y="${y - 34}" width="22" height="68" rx="5"/>${txt(8, y + 78, 'fan', 'k')}${txt(352, y + 78, 'turbine', 'k', 'end')}${k}`;
const bar = (x, y, w, cls, s) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="20" rx="2"/>${s || ''}`;
Object.assign(P, { cue, q0, q1, txt, svg, arr, chart, dial, shaft, bar, f });
})();
