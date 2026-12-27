/* f3 pictures · common: the picture style, arrows and labels every f3 picture shares.
   Classes: .k label ink-2, .n ink, .v a main arrow, .w a second arrow, .gh a dashed guide. Colours are tokens; the accent is
   only the player's highlight of what the voice is on. "Down" in the unit is down on the screen.
   pu marks a push and mv a movement: fun/look.css gives the two their colours on the stage.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, rig.js, arrows.js, machine.js, lesson.js. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, f = LP.f, P = window.F3P = window.F3P || {}, r1 = J.r1;
const RULES = [['text', 'font:18px var(--f-ui);stroke:none;paint-order:normal;fill:var(--tri-1,var(--ink))'],
  ['text.k', 'fill:var(--tri-2,var(--ink-2))'], ['text.m', 'font-family:var(--f-mono,monospace)'], ['text.b', 'font-weight:600'],
  ['.fr', 'stroke:none;fill:none'], ['.ax', 'stroke:var(--tri-2,var(--ink-2));stroke-width:1.5;fill:none'],
  ['.v', 'stroke:var(--tri-1,var(--ink));stroke-width:4;fill:none'], ['.w', 'stroke:var(--tri-2,var(--ink-2));stroke-width:3;fill:none'],
  ['.v2', 'stroke:var(--tri-1,var(--ink));stroke-width:2.5;fill:none'], ['.w2', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2.5;fill:none'],
  ['.gh', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5'],
  ['.cv', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2.5;fill:none'],
  ['.box', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2'], ['.ink', 'fill:var(--tri-1,var(--ink));stroke:none'],
  ['.lp-hi text,text.lp-hi', 'fill:var(--tri-a,var(--accent-text))']];
const sc = (s, d) => s.split(',').map(x => `svg.f3p ${x},.pic svg.f3p ${x}`).join(',') + `{${d}}`;
const NARROW = P.NARROW = css => `@container f3-pic (max-width:480px){${css}}`;
const STYLE = RULES.map(([s, d]) => sc(s, d)).join('') + J.revealCss('.f3p', 'f3swell')
  /* labels grow when the picture's own column is narrow (a phone, or the Review column on a desktop), whatever the window's size */
  + ':is(.pic,.dpic):has(>svg.f3p){container:f3-pic/inline-size}' + NARROW(sc('text', 'font-size:22.4px') + sc('text.m', 'font-size:22.4px'));
const T = (x, y, s, cls = '', a = '', ex = '') => `<text x="${r1(x)}" y="${r1(y)}"${cls ? ` class="${cls}"` : ''}${a ? ` text-anchor="${a}"` : ''}${ex}>${s}</text>`;
const L = (x1, y1, x2, y2, cls = 'gh', ex = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${cls}"${ex}/>`;
/* an arrow from a point, by its parts in px */
const A = (x, y, [dx, dy], cls = 'v') => L(x, y, x + dx, y + dy, cls, ' marker-end="url(#f3ah)"');
/* a group cued to the voice: at = the sentence that draws it in, hi = the sentence that highlights it */
const G = (h, at, hi, ex = '') => { if (hi === undefined && at > 0) hi = at; return `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}${ex}>${h}</g>`; };
const now = h => `<g class="q0">${h}</g>`, done = h => `<g class="q1">${h}</g>`;
/* each picture has its own arrowhead id: a hidden picture's marker would win over a shown one's */
let MK = 0;
const svg = (w, h, label, body, o = {}) => { const id = 'f3ah' + (++MK); return `<svg class="f3p" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROWM(id)}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" class="fr"/>${body}</svg>`.replace(/url\(#f3ah\)/g, `url(#${id})`); };
Object.assign(P, { T, L, A, G, now, done, svg, f, r1 });
})();
