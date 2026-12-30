/* t5 pictures · common: the shared style and the small parts every t5 picture uses (same style as t2 and t3).
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.T5P.
   Colours: ink and ink-2 for drawing; hot and cold only from the kit's JetTemp tokens, always with a word or a number.
   The box is always the same thing in every picture: a dashed line, .cv. Only what crosses it has an arrow. Forwards is the way the jet goes.
   One frame: every picture is 460 wide, 250 high (208 under an equation), with an unseen rect that fills it, because the player
   crops a picture to what is drawn. Answers: q1 stays hidden until the question is answered; q goes then. */
(function () {
'use strict';
const J = window.JetPics, P = window.T5P = window.T5P || {};
const ST = [['text', 'font:22px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))'],
  ['text.k', 'fill:var(--tri-2,var(--ink-2))'], ['text.b', 'font-weight:600'], ['text.sm', 'font-size:21px'], ['text.mid', 'font:600 25px var(--f-ui)'], ['text.big', 'font:600 36px var(--f-mono,var(--f-ui))'],
  ['.ln', 'stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none'], ['.ln2', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none'], ['.a', 'stroke:var(--tri-1,var(--ink));stroke-width:5;fill:none'],
  ['.dash', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5'], ['.box', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2'],
  ['.cv', 'stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none;stroke-dasharray:11 7'], ['.water', 'stroke:var(--tri-2,var(--ink-2));stroke-width:14;fill:none;stroke-linejoin:round'], ['.wet', 'fill:var(--tri-2,var(--ink-2))'], ['.steel', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-1,var(--ink));stroke-width:3'], ['.ink', 'fill:var(--tri-1,var(--ink))'], ['.ink2', 'fill:var(--tri-2,var(--ink-2))'], ['.hot', 'fill:var(--temp-3)'], ['.cold', 'fill:var(--temp-1)'], ['.dot', 'fill:var(--tri-1,var(--ink));stroke:var(--stage,var(--surface));stroke-width:2'],
  ['.jp-thermo .k', 'stroke:var(--tri-2,var(--ink-2))'], ['.jp-thermo path.k', 'fill:none'], ['.jp-thermo circle.k', 'fill:none']];
/* the parts of a question that are not the question: its data as chips (.qd), and small print (.qs). They stand inside the player's
   heading. The line for a story reader then moves below the answer box (t2 has the same), so that the box is in view on a short
   phone and the heading is the question alone */
const small = () => { const q = document.querySelector('#askq'), s = q && [...q.querySelectorAll('.qs')].filter(e => e.querySelector('a')); if (s && s.length) { const t = q.parentElement.querySelector('.row2'); if (t) t.before(...s); } };
if (window.MutationObserver) new MutationObserver(small).observe(document.documentElement, { childList: true, subtree: true });
const ASK = '#askq .qd,.ask .qs{display:block;font-weight:400;font-size:var(--fs-body);line-height:1.45;margin-top:8px}#askq .qd i{display:inline-block;font-style:normal;border:1px solid currentColor;border-radius:8px;padding:2px 8px;margin:0 4px 6px 0}.ask .qs a{color:inherit;display:inline-block;min-height:44px;line-height:44px}';
const STYLE = ASK + ST.map(([s, d]) => `svg.t5 ${s},.pic svg.t5 ${s}{${d}}`).join('');
const DONE = 'main:has(.ask .go:not([hidden]))', ANS = `.q1{display:none}${DONE} .q1{display:inline}${DONE} .q{display:none}${DONE} #eq .q{display:inline-block;position:absolute;visibility:hidden}`;
const boardAns = (id, text) => `#eq .${id}::after{content:"${text}"}`;
const tx = (x, y, t, cls = '', anchor = '') => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${t}</text>`;
const at = (n, h) => `<g data-at="${n}">${h}</g>`;
const arrow = (x1, y1, x2, y2, cls = 'ln') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#t5-ah)"/>`;
const dots = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" class="dot"/>`).join('');
const rect = (x, y, w, h, cls, ex = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${cls}"${ex}/>`;
/* id: the picture's own name. Ids are unique per picture, not only per unit: a repeated one loses its arrowheads when the first copy is hidden */
const svg = (id, w, h, label, body, o = {}) => `<svg class="t5" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROWM(`t5-${id}-ah`)}<pattern id="t5-${id}-hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" style="stroke:var(--tri-2,var(--ink-2));stroke-width:3"/></pattern>${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect width="${w}" height="${h}" fill="none"/>${body.replace(/url\(#t5-(ah|hat)\)/g, `url(#t5-${id}-$1)`)}</svg>`;
Object.assign(P, { ANS, boardAns, tx, at, arrow, dots, rect, svg });
})();
