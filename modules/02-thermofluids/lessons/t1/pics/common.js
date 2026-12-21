/* t1 pictures · common: the arrowhead, the shared picture style and two small parts (a thermometer and an air parcel).
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.T1P.
   Colours: ink and ink-2 for drawing (the shaft's work by weight: a heavier stroke), the accent never drawn in: only the player's
   highlight of the part the voice is on now (DESIGN §13); temperatures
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
  ['.a', 'stroke:var(--tri-1,var(--ink));stroke-width:4.5;fill:none'], ['text.a', 'fill:var(--tri-1,var(--ink));font-weight:700;stroke:var(--stage,var(--surface));stroke-width:5px'],
  ['.hot', 'fill:var(--temp-3)'], ['.cold', 'fill:var(--temp-1)'], ['.warm', 'fill:var(--temp-2)'], ['text.hot', 'fill:var(--temp-3)'], ['text.cold', 'fill:var(--temp-1)'],
  ['.metal', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2'],
  /* the kit thermometer's outline parts (JetPics draws them with its own .k: outline only) */
  ['.jp-thermo path.k', 'fill:none;stroke:var(--tri-2,var(--ink-2))'], ['.jp-thermo circle.k', 'fill:none;stroke:var(--tri-2,var(--ink-2))'], ['.jp-thermo line.k', 'stroke:var(--tri-2,var(--ink-2))']];
const STYLE = R.map(([s, d]) => `svg.t1 ${s},.pic svg.t1 ${s}{${d}}`).join('')
  /* phone: a 460-wide picture renders at about 0.75 scale, so labels grow to stay at or above 14 px on screen (DESIGN §13 text floor) */
  + '@media (max-width:600px){' + [['text', 22], ['text.sm', 20], ['text.mid', 25], ['text.lg', 25], ['text.big', 36]].map(([s, z]) => `svg.t1 ${s},.pic svg.t1 ${s}{font-size:${z}px}`).join('') + '}';   /* svg.t1 outranks player.css's .pic svg text, whatever the order */
/* a thermometer: bulb at (x, y), tube of height h, filled to frac (0..1) with a JetTemp token; o.id names the fill for CSS */
/* a thermometer: the kit's (JetPics.thermometer, DESIGN §3): column and bulb filled JetTemp.css(T), the JetTemp strip beside
   it. (x, y) is the bulb's top as before, h the tube length; T in kelvin on one scale for the whole unit, 0 to 700 °C.
   No tick labels (ticks: [NaN] gives none) unless o.ends (the scale's two ends, from calc: s4, s9, s11) and no value
   text: each picture names its temperatures in words or numbers bound to calc. o.fid adds a class to the column (for a picture's own animation), o.cls one to the group. */
let TH = 0;
const thermo = (x, y, h, T, o = {}) => { const J = window.JetPics;
  const g = J.thermometer({ x: x - 7, y: y - h, h, w: 14, T, min: o.min || window.T1.thLo, max: o.max || window.T1.thHi, unit: 'C', ticks: o.ends ? [o.min || window.T1.thLo, o.max || window.T1.thHi] : [NaN], text: '', id: 't1tg' + (++TH) });
  return `<g${o.cls ? ` class="${o.cls}"` : ''}>${o.fid ? g.replace('class="jp-col"', `class="jp-col ${o.fid}"`) : g}</g>`; };

/* a parcel of air: a rounded square with a few molecule dots */
const parcel = (x, y, s, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="6" class="ln2" style="fill:var(--stage-raise,var(--tile))"/>${[[.3, .3], [.7, .35], [.45, .7], [.75, .75], [.25, .75]].map(([a, b]) => `<circle cx="${(x + a * s).toFixed(1)}" cy="${(y + b * s).toFixed(1)}" r="${(s / 16).toFixed(1)}" class="cold mol"/>`).join('')}</g>`;
const svg = (w, h, label, body, o = {}) => `<svg class="t1" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}${o.stage ? ` data-stage="${o.stage}"` : ''}><defs>${ARROWM('t1ah')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style>${body}</svg>`;
Object.assign(P, { ARROWM, STYLE, thermo, parcel, svg });
})();
