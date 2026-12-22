/* c2 pictures · common: the picture style, the temperature gradient and the T–s loop every c2 picture draws from.
   Colour: temperature only, from the kit's one scale (JetTemp, DESIGN §3): the loop's line is coloured by a vertical gradient
   whose stops are JetTemp's anchors at their own heights, so the colour at any point is that point's temperature. Heat and
   work are ink weights (a hatch for heat thrown away, a solid tint for work). The accent is never drawn in: the player adds it.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.C2P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, C = window.C2, T = window.JetTemp, f = LP.f, P = window.C2P = window.C2P || {};
/* every rule is scoped to c2's own pictures; the doubled class outranks the player's .pic svg text */
const STYLE = `svg.c2.c2 text{font:22px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))}
svg.c2.c2 text.k{fill:var(--tri-2,var(--ink-2))}
svg.c2.c2 text.big{font-size:27px;font-weight:600}
svg.c2.c2 text.hd{font-size:25px;font-weight:600}
svg.c2.c2 text.b{font-weight:600}
svg.c2.c2 .leg{fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
svg.c2.c2 .ghost{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:2.5;stroke-dasharray:7 6}
svg.c2.c2 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.c2.c2 .ln{stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none;stroke-linejoin:round}
svg.c2.c2 .ln2{stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-linejoin:round}
svg.c2.c2 .dash{stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.c2.c2 .lead{stroke:var(--tri-3,var(--ink-3));stroke-width:1.5;fill:none}
svg.c2.c2 .pt{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:3}
svg.c2.c2 .heat{fill:var(--tri-1,var(--ink));fill-opacity:.09;stroke:none}
svg.c2.c2 .work{fill:var(--tri-1,var(--ink));fill-opacity:.26;stroke:none}
svg.c2.c2 .hatch{stroke:var(--tri-2,var(--ink-2));stroke-width:1.6}
svg.c2.c2 .solid{fill:var(--tri-1,var(--ink));stroke:none}
svg.c2.c2 .shell{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2.5;stroke-linejoin:round}
svg.c2.c2 .blade{stroke:var(--stage,var(--surface));stroke-width:2.5}
@media (prefers-reduced-motion:no-preference){svg.c2.c2 .at .draw{stroke-dasharray:1;animation:c2draw 1.1s ease-out both}svg.c2.c2 .at.rise,svg.c2.c2 .at .rise{animation:c2rise .7s ease-out both}}
@keyframes c2draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes c2rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
${J.revealCss('svg.c2.c2', 'c2swell')}`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids (gradients, hatches, shapes): a number made from the picture itself is added to each, so a
   hidden picture can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(c2[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="c2" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);

/* the T–s frame: x is the entropy added (kJ per kg per K), y the temperature from 0 K, so an area under a line is heat */
const G = { X0: 152, DX: 218 / C.L.ds, Y0: 318, KY: 0.135, W: 480, H: 352 };
const X = s => G.X0 + s * G.DX, Y = t => G.Y0 - t * G.KY;
/* a line of heating (or cooling) at one pressure: T = Ta·exp(s/cp), as an SVG path from s = 0 to s = ds */
const iso = (Ta, ds, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const s = ds * i / n; return [X(s), Y(Ta * Math.exp(s / C.cp))]; });
const d = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const heatGrad = id => { const top = 2200; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${Y(0)}" x2="0" y2="${Y(top)}">${T.ANCHORS.map(a => `<stop offset="${(a.K / top).toFixed(4)}" stop-color="${a.fill}"/>`).join('')}</linearGradient>`; };
const hatchDef = id => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" class="hatch"/></pattern>`;
/* the four legs of a loop L, each its own part (data-k) so the loop keeps its place from step to step.
   A nearly vertical line needs a hair of width for a userSpace gradient in some browsers, so the legs are paths, not lines. */
const legs = (L, id = 'c2T') => ({
  up: `<path data-k="up" class="leg draw" pathLength="1" stroke="url(#${id})" d="${d([[X(0), Y(L.T2)], [X(0), Y(L.T3)]])}"/>`,
  burn: `<path data-k="burn" class="leg draw" pathLength="1" stroke="url(#${id})" d="${d(iso(L.T3, L.ds))}"/>`,
  down: `<path data-k="down" class="leg draw" pathLength="1" stroke="url(#${id})" d="${d([[X(L.ds), Y(L.T4)], [X(L.ds), Y(L.T9)]])}"/>`,
  sky: `<path data-k="sky" class="leg draw" pathLength="1" stroke="url(#${id})" d="${d(iso(L.T2, L.ds).reverse())}"/>` });
const dot = (k, s, t) => `<circle data-k="${k}" cx="${X(s).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="6.5" class="pt"/>`;
const dots = L => ({ p2: dot('p2', 0, L.T2), p3: dot('p3', 0, L.T3), p4: dot('p4', L.ds, L.T4), p9: dot('p9', L.ds, L.T9) });
/* areas: under the burning line (heat in), under the cooling line (heat thrown away), and the loop itself (work) */
const area = { in: L => d([[X(0), Y(0)], ...iso(L.T3, L.ds), [X(L.ds), Y(0)]]) + 'Z', out: L => d([[X(0), Y(0)], ...iso(L.T2, L.ds), [X(L.ds), Y(0)]]) + 'Z', work: L => d([...iso(L.T3, L.ds), ...iso(L.T2, L.ds).reverse()]) + 'Z' };
const axes = `<path class="ax" d="M${G.X0 - 26} ${G.Y0}H${X(C.L.ds) + 40}"/>${txt(X(C.L.ds) + 44, G.Y0 + 26, 'entropy s →', 'k', 'end')}${txt(8, 26, 'temperature T ↑', 'k')}`;
const axesBare = `<path class="ax" d="M${G.X0 - 26} ${G.Y0}H${X(C.L.ds) + 40}"/>${txt(8, 26, 'temperature T ↑', 'k')}`;   // the entropy label gives way to "thrown away"
Object.assign(P, { axesBare, STYLE, cue, txt, svg, G, X, Y, iso, d, heatGrad, hatchDef, legs, dots, area, axes, f });
})();
