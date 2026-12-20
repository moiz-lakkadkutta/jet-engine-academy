/* t1 pictures · common: the arrowhead, the shared picture style and two small parts (a thermometer and an air parcel).
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.T1P.
   Colours: ink and ink-2 for drawing, the accent only for what the voice is on now (the shaft's work), and temperatures
   only from the kit's JetTemp tokens (--temp-1 ≈ 288 K, --temp-2 ≈ 600 K, --temp-3 ≈ 900 K: kit/ui/temp.js anchors). */
(function () {
'use strict';
const P = window.T1P = window.T1P || {};
const ARROWM = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
/* the player's sheet styles .pic svg text (player.css), so every rule is written for both a bare svg (the design task's
   model on the sheet) and the stage's .pic svg */
const R = [['text', 'font:18px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))'],
  ['text.k', 'fill:var(--tri-2,var(--ink-2))'], ['text.big', 'font:600 34px var(--f-mono,var(--f-ui))'], ['text.mid', 'font:600 22px var(--f-mono,var(--f-ui))'], ['text.sm', 'font-size:15px'], ['text.lg', 'font:500 22px var(--f-ui)'],
  ['.ln', 'stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none'], ['.ln2', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none'], ['.dash', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5'],
  ['.a', 'stroke:var(--accent);stroke-width:3;fill:none'], ['text.a', 'fill:var(--tri-a,var(--accent-text));stroke:var(--stage,var(--surface));stroke-width:5px'],
  ['.hot', 'fill:var(--temp-3)'], ['.cold', 'fill:var(--temp-1)'], ['.warm', 'fill:var(--temp-2)'], ['text.hot', 'fill:var(--temp-3)'], ['text.cold', 'fill:var(--temp-1)'],
  ['.metal', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2']];
const STYLE = R.map(([s, d]) => `svg ${s},.pic svg ${s}{${d}}`).join('');
/* a thermometer: bulb at (x, y), tube of height h, filled to frac (0..1) with a JetTemp token; o.id names the fill for CSS */
const thermo = (x, y, h, frac, tok, o = {}) => `<g${o.cls ? ` class="${o.cls}"` : ''}><rect x="${x - 7}" y="${y - h}" width="14" height="${h}" rx="7" class="metal"/>
  <rect x="${x - 3.5}" y="${y - h * frac}" width="7" height="${h * frac}" style="fill:var(${tok})"${o.fid ? ` class="${o.fid}"` : ''}/><circle cx="${x}" cy="${y + 6}" r="12" class="metal"/><circle cx="${x}" cy="${y + 6}" r="8" style="fill:var(${tok})"/></g>`;
/* a parcel of air: a rounded square with a few molecule dots */
const parcel = (x, y, s, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="6" class="ln2" style="fill:var(--stage-raise,var(--tile))"/>${[[.3, .3], [.7, .35], [.45, .7], [.75, .75], [.25, .75]].map(([a, b]) => `<circle cx="${(x + a * s).toFixed(1)}" cy="${(y + b * s).toFixed(1)}" r="${(s / 16).toFixed(1)}" class="cold mol"/>`).join('')}</g>`;
const svg = (w, h, label, body, o = {}) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}${o.stage ? ` data-stage="${o.stage}"` : ''}><defs>${ARROWM('t1ah')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style>${body}</svg>`;
Object.assign(P, { ARROWM, STYLE, thermo, parcel, svg });
})();
