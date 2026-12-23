/* m3 pictures · common: the style and the small parts every m3 picture shares, built on the kit's library (JetPics).
   Colours: the course's quantity colours by data-q (U blade, Cx axial, W rel); temperatures only from --temp-*; everything else
   is ink. The accent is never drawn in: the player adds it to the part the voice is on. A label with class q1 shows only after
   the answer. The flow goes to the right. Load order: calc.js, pics/common.js, the other pics/*.js, lesson.js. Each adds to window.M3P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, P = window.M3P = window.M3P || {}, M = window.M3;
const f = (v, d = 0) => LP.f(v, d).replace(/^-/, '−'), r1 = v => +v.toFixed(1);
const STYLE = `${J.PICSTYLE}${J.PARTSTYLE}
svg.m3.m3 text{font:23px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))}
/* a wide picture is drawn smaller on a phone: larger letters, so that they are 14 px there on the authored page too */svg.m3.m3.wide text:not(.big){font-size:26.5px}svg.m3.m3 text.k{fill:var(--tri-2,var(--ink-2))}svg.m3.m3 text.b{font-weight:600}svg.m3.m3 text.big{font-size:32px;font-weight:600}
svg.m3.m3 text[data-q],svg.m3.m3 [data-q] text{fill:var(--q)}
svg.m3.m3 .ln{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3}svg.m3.m3 .ln2{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m3.m3 .dash{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-dasharray:6 5}
svg.m3.m3 .solid{fill:var(--tri-1,var(--ink));stroke:none}svg.m3.m3 .soft{fill:var(--tri-2,var(--ink-2));fill-opacity:.35;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m3.m3 .slow{fill:var(--tri-2,var(--ink-2));fill-opacity:.55;stroke:none}svg.m3.m3 .pt{fill:var(--tri-1,var(--ink));stroke:none}svg.m3.m3 .pt.no{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:3}
svg.m3.m3 line.v{stroke-width:3}svg.m3.m3 .thin line{stroke-dasharray:6 5}
.u-watchstage:has(svg.m3.fr) .board:not(.off){min-height:calc(2.5 * clamp(24px,3.2vw,44px))}.u-watchstage:has(svg.m3.row) .board:not(.off){min-height:calc(1.6 * clamp(24px,3.2vw,44px))}`;
const txt = (x, y, s, cls = '', o = {}) => J.label(x, y, s, { cls: cls || undefined, anchor: o.anchor, q: o.q });
const mid = { anchor: 'middle' }, end = { anchor: 'end' };
const arr = (x1, y1, x2, y2, o = {}) => J.vec([x1, y1], [x2, y2], { q: o.q, cls: `v ${o.cls || (o.q ? '' : 'ln')}`.trim(), marker: 'm3ah' });
const cue = (at, h, hi) => J.cue(h, { at, hi });
/* every picture has its own arrowhead id (m3ah-1, m3ah-2 …, or o.id): when the first copy of a shared one is hidden, every arrow that uses it loses its head */
let nth = 0;
const svg = (w, h, label, body, o = {}) => svg0(w, h, label, body, o).replaceAll('m3ah', `m3ah-${o.id || ++nth}`);
const svg0 = (w, h, label, body, o) => `<svg class="m3${w > 600 ? ' wide' : ''}${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" role="img"${o.root || ''} aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}>${J.ARROW('m3ah')}<style>${STYLE}${J.revealCss('.m3', 'm3swell')}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none"/>${body}</svg>`;
/* the two relative speeds of a stage with a reaction of one half, in blade speeds, from one tail (x, y), s px for one blade
   speed: φ to the right, half of 1 ± ψ up. o.at: the sentence of [axial, W₁, W₂] */
const pair = (x, y, s, phi, psi, o = {}) => { const X = x + phi * s, a = y - (1 + psi) / 2 * s, b = y - (1 - psi) / 2 * s; return { X, a, b,
  h: `<path d="M${r1(X)} ${r1(a)}V${r1(y)}" class="dash"/>${arr(x, y, X, y, { q: 'axial' })}${arr(x, y, X, a, { q: 'rel' })}${arr(x, y, X, b, { q: 'rel' })}` }; };
/* the annulus of n stages between hub and tip, blade heights from h(i) in metres, mean line at y, s px per metre */
const row = (x, y, w, n, h, s, cls = 'soft') => Array.from({ length: n }, (_, i) => { const p = w / n, hh = Math.max(h(i) * s, 2.5); return `<rect x="${r1(x + i * p + p * .12)}" y="${r1(y - hh / 2)}" width="${r1(p * .42)}" height="${r1(hh)}" class="${cls}"/>`; }).join('');
/* a hidden answer stays out of the accessibility tree; the picture's own label says it once the question is answered */
Object.assign(P, { f, r1, STYLE, txt, arr, cue, svg, pair, row, mid, end, q1: h => J.revealed(h).replace('<g ', '<g aria-hidden="true" '), q0: J.asked });
})();
