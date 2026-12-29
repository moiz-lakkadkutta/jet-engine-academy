/* c3 pictures · common: the picture style and the parts every c3 picture draws from (cues, labels, a small engine, an air jet,
   the power stream's bands). Colour: temperature only from the kit's scale (--temp-0 to --temp-6); everything else is ink on
   the stage. Power is ink weights: a light tint for power on its way, solid for the push, a hatch for what is lost. The accent
   is never drawn in: the player adds it. Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js,
   lesson.js. Each file adds to window.C3P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, f = LP.f, P = window.C3P = window.C3P || {};
/* every rule is scoped to c3's own pictures; the doubled class outranks the player's .pic svg text */
const STYLE = `svg.c3.c3 text{font:22px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))}
svg.c3.c3 text.k{fill:var(--tri-2,var(--ink-2))}
svg.c3.c3 text.b{font-weight:600}
svg.c3.c3 .sb{font-size:.76em}
svg.c3.c3 text.hd{font-size:25px;font-weight:600}
svg.c3.c3 text.big{font-size:32px;font-weight:600}
svg.c3.c3 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.c3.c3 .ln{stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.c3.c3 .ln2{stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-linejoin:round}
svg.c3.c3 .dash{stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.c3.c3 .pt{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:3}
svg.c3.c3 .tint{fill:var(--tri-1,var(--ink));fill-opacity:.24;stroke:none}
svg.c3.c3 .wk{fill:none;stroke:none}
svg.c3.c3 .solid{fill:var(--tri-1,var(--ink));stroke:none}
svg.c3.c3 .hatch{stroke:var(--tri-2,var(--ink-2));stroke-width:1.8}
svg.c3.c3 .body{fill:var(--stage-raise,var(--tile));stroke:var(--tri-1,var(--ink));stroke-width:2.5;stroke-linejoin:round}
svg.c3.c3 .air{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3;stroke-linecap:round}
.item svg.c3.c3 text{stroke:var(--surface)}.item svg.c3.c3 .body{fill:var(--tile,var(--surface))}
@media (prefers-reduced-motion:no-preference){svg.c3.c3 .at.rise,svg.c3.c3 .at .rise{animation:c3rise .7s ease-out both}svg.c3.c3 .at .draw{stroke-dasharray:1;animation:c3draw 1.1s ease-out both}svg.c3.c3 .run{animation:c3run var(--t,1.4s) linear infinite}}
html.rm svg.c3.c3 .run{animation:none}
@keyframes c3rise{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}@keyframes c3draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes c3run{to{stroke-dashoffset:calc(var(--p,36)*-1px)}}
${J.revealCss('svg.c3.c3', 'c3swell')}`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
/* the letters j, b and c of Vj, Vb and Vc as subscripts (pics draw them with tspans; subs.js does the page's own text) */
const low = s => String(s).replace(/V([jbc])(?![a-z])/g, 'V<tspan class="sb" dy="5">$1</tspan><tspan dy="-5">\u200a</tspan>');
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${low(s)}</text>`;
/* every picture has its own ids (gradients, hatches, clips, arrowheads): a number made from the picture itself is added to each, so a
   hidden picture can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(c3[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="c3${o.cls ? ` ${o.cls}` : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('c3-ah').replace(/^<defs>|<\/defs>$/g, '')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
const hatchDef = id => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" class="hatch"/></pattern>`;
const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" stroke-width="${J.ASTROKE}" marker-end="url(#c3-ah)"/>`;
/* a small engine from the side, r px in radius at the fan, nose at x, axis at y: the same shape at every size */
const engine = (x, y, r) => { const L = 62, p = (a, b) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`, q = r * .5;
  return `<path class="body" d="M${p(0, -r)}C${p(12, -r - 6)} ${p(40, -r - 4)} ${p(L, -r * .82)}L${p(L, -q)}L${p(L + 16, 0)}L${p(L, q)}L${p(L, r * .82)}C${p(40, r + 4)} ${p(12, r + 6)} ${p(0, r)}Z"/><path class="ln2" d="M${p(12, -r)}V${(y + r).toFixed(1)}"/>`; };
/* moving air: n lanes of dashes between y − h and y + h, from x to x + len. gap: the dash pitch; t: seconds for one pitch */
const lanes = (x, y, h, len, n, gap, t, dash = gap * .55) => Array.from({ length: n }, (_, i) => { const yy = n === 1 ? y : y - h + 2 * h * i / (n - 1); return `<path class="air run" style="--p:${gap};--t:${t}s;stroke-dasharray:${dash.toFixed(0)} ${(gap - dash).toFixed(0)}" d="M${(x + (i % 2) * 7).toFixed(1)} ${yy.toFixed(1)}h${(len - (i % 2) * 7).toFixed(1)}"/>`; }).join('');
/* a power bar w wide that splits into push (solid) and lost (hatch) at share s. pu marks what pushes and wk what is left in the wake: fun/look.css
   gives the two their colours on the stage. A bar of another kind says so: got and rest are the classes of its two parts */
const split = (x, y, w, h, s, id, got = 'solid pu', rest = 'wk') => `<rect x="${x}" y="${y}" width="${(w * s).toFixed(1)}" height="${h}" class="${got}"/>${rest && `<rect x="${(x + w * s).toFixed(1)}" y="${y}" width="${(w * (1 - s)).toFixed(1)}" height="${h}" class="${rest}"/>`}<rect x="${(x + w * s).toFixed(1)}" y="${y}" width="${(w * (1 - s)).toFixed(1)}" height="${h}" fill="url(#${id})"/><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" class="ln2"/>`;
const d = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
Object.assign(P, { cue, txt, svg, hatchDef, arrow, engine, lanes, split, d, f, STYLE });
})();
