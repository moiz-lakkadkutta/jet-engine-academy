/* m4 pictures · common: the style and the small parts every m4 picture shares, built on the kit's library (JetPics), as in unit m3;
   and P.map, the compressor map every picture and the Do draw on. Temperatures take their colour from the course's scale (JetTemp);
   everything else is ink. The accent is never drawn in: the player adds it to the part the voice is on. A label with class q1 shows
   only after the answer. Load order: calc.js, pics/common.js, the other pics/*.js, lesson.js. Each adds to window.M4P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, P = window.M4P = window.M4P || {}, M = window.M4;
/* the kit prints w as ω, t1 as tan β₁ and T25 as T2₅: names of other lessons. Here w is the corrected flow, t1 a ratio of temperatures, T₂₅ a station (asked of the kit: KCR.md) */
LP.prettyVar = v => String(v).replace(/\d+$/, d => d.replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]));
const f = (v, d = 0) => LP.f(v, d).replace(/^-/, '−'), r1 = v => +v.toFixed(1);
const STYLE = `${J.PICSTYLE}${J.PARTSTYLE}
svg.m4.m4 text{font:23px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))}
/* a wide picture is drawn smaller on a phone: larger letters, so that they are 14 px there on the authored page too */svg.m4.m4.wide text:not(.big){font-size:26.5px}svg.m4.m4 text.k{fill:var(--tri-2,var(--ink-2))}svg.m4.m4 text.b{font-weight:600}svg.m4.m4 text.big{font-size:32px;font-weight:600}
svg.m4.m4 text[data-q],svg.m4.m4 [data-q] text{fill:var(--q)}
svg.m4.m4 .ln{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3}svg.m4.m4 .ln2{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m4.m4 .dash{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-dasharray:6 5}
svg.m4.m4 .solid{fill:var(--tri-1,var(--ink));stroke:none}svg.m4.m4 .soft{fill:var(--tri-2,var(--ink-2));fill-opacity:.35;stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.m4.m4 .slow{fill:var(--tri-2,var(--ink-2));fill-opacity:.55;stroke:none}svg.m4.m4 .pt{fill:var(--tri-1,var(--ink));stroke:none}svg.m4.m4 .pt.no{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:3}
svg.m4.m4 line.v{stroke-width:3}svg.m4.m4 .edge{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:5;stroke-linecap:round}svg.m4.m4 .thinner{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2.5}svg.m4.m4 .thin line{stroke-dasharray:6 5}
.u-watchstage:has(svg.m4.fr) .board:not(.off){min-height:calc(2.5 * clamp(24px,3.2vw,44px))}.u-watchstage:has(svg.m4.row) .board:not(.off){min-height:calc(1.6 * clamp(24px,3.2vw,44px))}`;
const txt = (x, y, s, cls = '', o = {}) => J.label(x, y, s, { cls: cls || undefined, anchor: o.anchor, q: o.q });
const mid = { anchor: 'middle' }, end = { anchor: 'end' };
const arr = (x1, y1, x2, y2, o = {}) => J.vec([x1, y1], [x2, y2], { q: o.q, cls: `v ${o.cls || (o.q ? '' : 'ln')}`.trim(), marker: 'm4ah' });
const cue = (at, h, hi) => J.cue(h, { at, hi });
/* every picture has its own arrowhead id (m4ah-1, m4ah-2 …, or o.id): when the first copy of a shared one is hidden, every arrow that uses it loses its head */
let nth = 0;
const svg = (w, h, label, body, o = {}) => svg0(w, h, label, body, o).replaceAll('m4ah', `m4ah-${o.id || ++nth}`);
const svg0 = (w, h, label, body, o) => `<svg class="m4${w > 600 ? ' wide' : ''}${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" role="img"${o.root || ''} aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}>${J.ARROW('m4ah')}<style>${STYLE}${J.revealCss('.m4', 'm4swell')}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none"/>${body}</svg>`;
/* the map: corrected flow across, pressure ratio up. box: [w0, w1, p0, p1]; o: { x, y, w, h } the plot's place. Curves come from calc.js */
const map = (box, o = {}) => { const [w0, w1, p0, p1] = box, { x = 64, y = 22, w = 552, h = 236 } = o, X = v => r1(x + (v - w0) / (w1 - w0) * w), Y = v => r1(y + h - (v - p0) / (p1 - p0) * h);
  const path = (fn, a, b, n = 40) => { let d = ''; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n, q = fn(v); if (q < p0 || q > p1) continue; d += `${d ? 'L' : 'M'}${X(v)} ${Y(q)}`; } return d; };
  const line = (S, from = S.we, to = S.wk) => path(S.at, from, to, 60);
  return { X, Y, path, line, axes: `<path d="M${x} ${y - 8}V${y + h}H${x + w + 6}" class="ln2"/>`, across: (t = 'corrected flow') => txt(x + w, y + h + 32, t, 'k', end), up: (t = 'pressure ratio') => txt(x + 10, y + 12, t, 'k'),
    dot: (a, b, cls = 'pt', k = 8) => `<circle cx="${X(a)}" cy="${Y(b)}" r="${k}" class="${cls}"/>` }; };
const hot = T => window.JetTemp ? window.JetTemp.css(T) : `var(--temp-${T < 450 ? 1 : T < 1400 ? 4 : 5})`;
/* a hidden answer stays out of the accessibility tree; the picture's own label says it once the question is answered */
Object.assign(P, { f, r1, STYLE, txt, arr, cue, svg, map, hot, mid, end, q1: h => J.revealed(h).replace('<g ', '<g aria-hidden="true" '), q0: J.asked });
})();
