/* t2 pictures · common: the shared style and the small parts every t2 picture uses.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.T2P.
   Colours: ink and ink-2 for drawing; hot and cold only from the kit's JetTemp tokens, always with a word or a number;
   the accent is never drawn in: it is the player's highlight of the part the voice is on (DESIGN §13).
   Entropy is always the same thing in every picture: a dot. Heat carries dots; work carries none.
   One frame: every picture is 460 wide, 250 high (208 under an equation, so that its width still sets the scale), with an unseen rect that fills it, because the player crops a picture to what is
   drawn; without the rect each picture had its own scale, and the labels changed size from step to step.
   Few labels: only the words the spoken line needs, never on a shape, an arrow or a pattern (test/labels.mjs).
   Answers: class q1 stays hidden until the step's question is answered; class q goes then. A question's picture is all at
   sentence 0, so an answer given while the voice is still speaking never leaves a part out.
   Board: the player has no "board after the answer" (kit change request), so a step's board tokens carry q too, and
   boardAns(id, text) writes the resolved line. Its words are CSS content, so a screen reader does not meet them early. */
(function () {
'use strict';
const J = window.JetPics, P = window.T2P = window.T2P || {};
const ST = [['text', 'font:22px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round;fill:var(--tri-1,var(--ink))'],
  ['text.k', 'fill:var(--tri-2,var(--ink-2))'], ['text.b', 'font-weight:600'], ['text.sm', 'font-size:21px'], ['text.mid', 'font:600 25px var(--f-mono,var(--f-ui))'], ['text.big', 'font:600 36px var(--f-mono,var(--f-ui))'],
  ['.ln', 'stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none'], ['.ln2', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none'], ['.a', 'stroke:var(--tri-1,var(--ink));stroke-width:5;fill:none'],
  ['.dash', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5'], ['.box', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2'],
  ['.ink', 'fill:var(--tri-1,var(--ink))'], ['.ink2', 'fill:var(--tri-2,var(--ink-2))'], ['.hot', 'fill:var(--temp-3)'], ['.cold', 'fill:var(--temp-1)'], ['.dot', 'fill:var(--tri-1,var(--ink));stroke:var(--stage,var(--surface));stroke-width:2'],
  ['.jp-thermo .k', 'stroke:var(--tri-2,var(--ink-2))'], ['.jp-thermo path.k', 'fill:none'], ['.jp-thermo circle.k', 'fill:none']];
/* the parts of a question that are not the question: data as chips (.qd), and small print (.qs). They stand inside the player's
   heading; the small print then moves below the answer box (under what the player says about the answer, over the tools), so that the box is in view on a
   short phone and the heading is the question alone */
const small = () => { const q = document.querySelector('#askq'), s = q && q.querySelectorAll('.qs'); if (s && s.length) { const t = q.parentElement.querySelector('.row2'); if (t) t.before(...s); } };
if (window.MutationObserver) new MutationObserver(small).observe(document.documentElement, { childList: true, subtree: true });
const ASK = '#askq .qd,.ask .qs{display:block;font-weight:400;font-size:var(--fs-body);line-height:1.45;margin-top:8px}#askq .qd i{display:inline-block;font-style:normal;border:1px solid currentColor;border-radius:8px;padding:2px 8px;margin:0 4px 6px 0}.ask .qs a{color:inherit;display:inline-block;min-height:44px;line-height:44px}.ask .fb{white-space:pre-line}';
const STYLE = ASK + ST.map(([s, d]) => `svg.t2 ${s},.pic svg.t2 ${s}{${d}}`).join('');
const DONE = 'main:has(.ask .go:not([hidden]))', ANS = `.q1{display:none}${DONE} .q1{display:inline}${DONE} .q{display:none}${DONE} #eq .q{display:inline-block;position:absolute;visibility:hidden}`;
const boardAns = (id, text) => `#eq .${id}::after{content:"${text}"}`;
const tx = (x, y, t, cls = '', anchor = '') => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${t}</text>`;
const at = (n, h) => `<g data-at="${n}">${h}</g>`;
const arrow = (x1, y1, x2, y2, cls = 'ln') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#t2-ah)"/>`;
const dots = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" class="dot"/>`).join('');
const rect = (x, y, w, h, cls, ex = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${cls}"${ex}/>`;
/* every drawing names its own arrow and hatching (t2-ah1, t2-hat1, …): the built page holds several at once, and an id may stand only once.
   A shared <style> must not name them, so .xtra gets its hatching here */
let drawn = 0;
const own = s => { const n = ++drawn, body = s.replace(/class="xtra"/g, 'class="xtra" style="fill:url(#t2-hat)"'); return body.replace(/\bt2-(ah|hat)\b/g, `t2-$1${n}`); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="t2" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROWM('t2-ah')}<pattern id="t2-hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" style="stroke:var(--tri-2,var(--ink-2));stroke-width:3"/></pattern>${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect width="${w}" height="${h}" fill="none"/>${body}</svg>`);
/* the same moment for a phone's short, wide stage (lesson.js picNarrow): the full drawing's description and style around a flat drawing, its labels
   beside the shapes. Drawn for 328 by 73 px, the least room a step gets (360 x 640 with captions): 22 units are 14 px there. The cues are the full drawing's */
const flat = (full, w, h, body) => own(full.slice(0, full.indexOf('</style>') + 8).replace(/viewBox="[^"]*"/, `viewBox="0 0 ${w} ${h}"`).replace(/t2-(ah|hat)\d+/g, 't2-$1') + `<rect width="${w}" height="${h}" fill="none"/>${body}</svg>`);
Object.assign(P, { flat, ANS, boardAns, tx, at, arrow, dots, rect, svg });
})();
