/* m2 pictures · common: the style and the small parts every m2 picture shares, built on the kit's library (JetPics).
   Colours: the course's quantity colours by data-q (U blade, Vθ swirl, Cx axial, W rel); everything else is ink. The accent
   is never drawn in: the player adds it to the part the voice is on. A label with class q1 shows only after the answer.
   In every picture the flow goes to the right and the blade moves DOWN the page, as in m1.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each adds to window.M2P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, P = window.M2P = window.M2P || {};
const f = (v, d = 0) => LP.f(v, d).replace(/^-/, '−');
const STYLE = `${J.PICSTYLE}${J.PARTSTYLE}
svg.m2.m2 text{font:22px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))}
svg.m2.m2 text.k{fill:var(--tri-2,var(--ink-2))}svg.m2.m2 text.sm{font-size:20px}svg.m2.m2 text.b{font-weight:600}svg.m2.m2 text.big{font-size:30px;font-weight:600}
svg.m2.m2 text[data-q],svg.m2.m2 [data-q] text{fill:var(--q)}
svg.m2.m2 .ln{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3}svg.m2.m2 .ln2{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m2.m2 .dash{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-dasharray:6 5}
svg.m2.m2 .solid{fill:var(--tri-1,var(--ink));stroke:none}svg.m2.m2 .soft{fill:var(--tri-2,var(--ink-2));fill-opacity:.35;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m2.m2 .blade{fill:var(--tri-2,var(--ink-2));fill-opacity:.4;stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-linejoin:round}
svg.m2.m2 line.v{stroke-width:3}svg.m2.m2 .still{animation:none!important}@media (max-width:600px){svg.m2.m2.ans .q1 text{font-size:31px}}
.u-watchstage:has(svg.m2.fr) .board:not(.off){min-height:calc(2.5 * clamp(24px,3.2vw,44px))}.u-watchstage:has(svg.m2.row) .board:not(.off){min-height:calc(1.6 * clamp(24px,3.2vw,44px))}`;
/* .ans: on a phone the shell enlarges small labels, but not one that an answer has just revealed (m2-KCR-14).
   The last rule: a step whose board changes keeps one board height, so its picture never resizes while the voice speaks
   (o.cls 'fr': the board becomes a fraction; 'row': numbers and units). The unit page drops the player's own reserve: m2-KCR-12 */
const txt = (x, y, s, cls = '', o = {}) => J.label(x, y, s, { cls: cls || undefined, anchor: o.anchor, q: o.q, ex: o.on ? ` data-on="${o.on}"` : o.by ? ` data-by="${o.by}"` : '' });
const arr = (x1, y1, x2, y2, o = {}) => J.vec([x1, y1], [x2, y2], { q: o.q, cls: `v ${o.cls || (o.q ? '' : 'ln')}`.trim(), marker: 'm2ah' });
const cue = (at, h, hi) => J.cue(h, { at, hi });
/* every picture has an arrowhead of its own: url(#id) takes the first one in the page, and draws nothing when that one is hidden */
let made = 0;
const svg = (w, h, label, body, o = {}) => { const id = `m2ah${++made}`; return `<svg class="m2${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" role="img"${o.root || ''} aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}>${J.ARROW(id)}${body.includes('#m2ahw') ? `<defs>${J.ARROWM(id + 'w', 3)}</defs>` : ''}<style>${STYLE}${J.revealCss('.m2', 'm2swell')}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none"/>${body.replaceAll('url(#m2ah)', `url(#${id})`).replaceAll('url(#m2ahw)', `url(#${id}w)`)}</svg>`; };
/* a blade section from its inlet and exit flow angles (degrees from the axis, positive up the page): a camber line that
   starts along the one and ends along the other, with a rounded nose and a thin tail. (x, y) is the leading edge */
const blade = (x, y, c, a0, a1, th) => { const t0 = Math.tan(a0 / 57.29578), t1 = Math.tan(a1 / 57.29578), C = [x + c / 2, y - t0 * c / 2], E = [x + c, C[1] - t1 * c / 2], up = [], dn = [];
  for (let i = 0; i <= 24; i++) { const s = i / 24, q = 1 - s, px = q * q * x + 2 * q * s * C[0] + s * s * E[0], py = q * q * y + 2 * q * s * C[1] + s * s * E[1];
    const dx = q * (C[0] - x) + s * (E[0] - C[0]), dy = q * (C[1] - y) + s * (E[1] - C[1]), L = Math.hypot(dx, dy), h = th * 1.5 * (Math.sqrt(s) - s) * 2 + 1.2 * s;
    up.push([px + dy / L * h, py - dx / L * h]); dn.unshift([px - dy / L * h, py + dx / L * h]); }
  return { d: `M${[...up, ...dn].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`, te: E }; };
/* a hidden answer is still in Chrome's accessibility tree: the picture's own label says it once the question is answered */
Object.assign(P, { f, STYLE, txt, arr, cue, svg, blade, q1: h => J.revealed(h).replace('<g ', '<g aria-hidden="true" '), q0: J.asked });
})();
