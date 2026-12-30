/* b1 pictures · common: the picture style and the parts that more than one picture draws: atoms and molecules, a stacked bar, the combustor cut open.
   The same everywhere: fuel's atoms (carbon, hydrogen) in one colour, oxygen in another, nitrogen in grey. On the answer sheet all is ink; the colours of the
   stage come from fun/look.css. The letter in each ball says it without colour.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.B1P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, B = window.B1, f = LP.f, P = window.B1P = window.B1P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', STAGE = 'var(--stage,var(--surface))';
const STYLE = `.item svg.b1.b1{--stage:var(--surface)}
svg.b1.b1 text{font:22px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.b1.b1 text.k{fill:${INK2}}svg.b1.b1 text.b{font-weight:600}svg.b1.b1 text.big{font-size:28px;font-weight:600}
svg.b1.b1 .ln{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.b1.b1 .ln2{stroke:${INK2};stroke-width:2;fill:none;stroke-linejoin:round}
svg.b1.b1 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.b1.b1 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.b1.b1 .wall{stroke:${INK2};stroke-width:4;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.b1.b1 .air{stroke:${INK};stroke-width:2.5;fill:none;stroke-linecap:round}
svg.b1.b1 :is(.fuel,.at-C){fill:${INK}}svg.b1.b1 .ox{fill:${INK};fill-opacity:.42}svg.b1.b1 .ni{fill:${INK};fill-opacity:.14}svg.b1.b1 .soot{fill:${INK};fill-opacity:.62}
svg.b1.b1 .at{stroke:${INK2};stroke-width:1.6}svg.b1.b1 .at-H{fill:${STAGE}}svg.b1.b1 .at-O{fill:color-mix(in srgb,${INK} 34%,${STAGE})}
svg.b1.b1 .l{fill:none;stroke:${INK};stroke-width:.2}svg.b1.b1 .l-C{stroke:${STAGE}}
svg.b1.b1 .zone{fill:${INK};fill-opacity:.12}svg.b1.b1 .zone2{fill:${INK};fill-opacity:.05}
${J.revealCss('svg.b1.b1', 'b1swell')}`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids (arrow heads, gradients, clips): a number made from the picture itself is added to each, so a hidden picture
   can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(b1[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="b1" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('b1-ah').replace(/^<defs>|<\/defs>$/g, '')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
const arr = (x1, y1, x2, y2, c = 'ln') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" marker-end="url(#b1-ah)"/>`;
/* a short phone leaves the Watch a picture 280 px wide and about 66 px high beside a board, 106 without one: a second drawing at 1 unit = 1 px (c4's way) */
const SHORT = 'svg.b1.b1 .sh text{font-size:14px;stroke-width:3px}svg.b1.b1 .sh text.big{font-size:17px}svg.b1.b1 .sh .ln{stroke-width:1.7}svg.b1.b1 .sh :is(.ln2,.dash,.ax){stroke-width:1.2}svg.b1.b1 .sh .dash{stroke-dasharray:3 3}svg.b1.b1 .sh .air{stroke-width:1.4}svg.b1.b1 .sh .wall{stroke-width:1.8}svg.b1.b1 .sh .at{stroke-width:1}';
const short = (h, label, body, o = {}) => svg(1120, 4 * h, label, `<g class="sh" transform="scale(4)">${body}</g>`, { ...o, css: SHORT + (o.css || '') });
/* a tall phone carries both drawings, for when it is turned on its side; lean: a step without a question */
const TURNED = '(min-width:600px) and (max-height:439.98px)', twins = new Map();
const split = s => { const m = /^(<svg[^>]*>)<defs>(.*?)<\/defs><style>(.*?)<\/style>(.*)<\/svg>$/s.exec(s); return { head: m[1], defs: m[2], css: m[3], body: m[4] }; };
const LEAN = 'html:not(.u-lean) svg.b1.b1 .b1-up{display:none}html:not(.u-lean) svg.b1.b1 .b1-side{display:inline}';
const twin = (tall, low, css = '') => { const k = css + tall + low; if (!twins.has(k)) { const a = split(tall), b = split(low);
  twins.set(k, `${a.head}<defs>${a.defs}${b.defs}</defs><style>${a.css}${b.css.replace(STYLE, '')}svg.b1.b1 .b1-side{display:none}@media ${TURNED}{svg.b1.b1 .b1-up{display:none}svg.b1.b1 .b1-side{display:inline}}${css}</style><g class="b1-up">${a.body}</g><g class="b1-side">${b.body}</g></svg>`); } return twins.get(k); };
const phone = (tall, low, lean) => (typeof innerHeight !== 'number' ? tall : Math.max(innerWidth, innerHeight) >= 800 ? twin(tall, low) : lean ? twin(tall, low, LEAN) : low);

/* ---------- atoms: C, H, O; molecules are centred on (x, y), r is the big atoms' radius ---------- */
/* the letter in a ball is drawn, not set as text: the page moves and enlarges labels that touch the drawing (kit/lesson/unit.js), and a letter must stay in its ball. The formula beside every molecule is real text */
const LETTER = { C: 'M.36 -.3A.46 .46 0 1 0 .36 .3', O: 'M0 -.46A.46 .46 0 1 1 0 .46A.46 .46 0 1 1 0 -.46Z', H: 'M-.32 -.44V.44M.32 -.44V.44M-.32 0H.32' };
const ball = (x, y, r, k) => `<circle class="at at-${k}" cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${(+r).toFixed(1)}"/>${r >= 5.5 ? `<path class="l l-${k}" transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${(r * .92).toFixed(1)})" d="${LETTER[k]}"/>` : ''}`;
const mol = {
  co2: (x, y, r) => ball(x - r * 1.75, y, r, 'O') + ball(x + r * 1.75, y, r, 'O') + ball(x, y, r, 'C'),
  co: (x, y, r) => ball(x + r * .9, y, r, 'O') + ball(x - r * .9, y, r, 'C'),
  o2: (x, y, r) => ball(x - r * .9, y, r, 'O') + ball(x + r * .9, y, r, 'O'),
  h2o: (x, y, r) => ball(x - r * 1.1, y + r * .75, r * .72, 'H') + ball(x + r * 1.1, y + r * .75, r * .72, 'H') + ball(x, y - r * .2, r, 'O'),
  ch4: (x, y, r) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ball(x + a * r * 1.15, y + b * r * 1.15, r * .72, 'H')).join('') + ball(x, y, r, 'C'),
  /* kerosene's average molecule, as a chain: 12 carbons and 23 hydrogens (one end is a hydrogen short) */
  kero: (x, y, r) => { const n = B.A.X, dx = r * 1.72, z = i => (i % 2 ? 1 : -1) * r * .5, X = i => x + (i - (n - 1) / 2) * dx, h = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; h.push([X(i) - r * .45, y + z(i) + s * r * 1.3], [X(i) + r * .45, y + z(i) + s * r * 1.3]); } h.pop();
    return h.map(([a, b]) => ball(a, b, r * .5, 'H')).join('') + Array.from({ length: n }, (_, i) => ball(X(i), y + z(i), r, 'C')).join(''); } };
/* parts side by side in one bar: [value, class] at s units for each kilogram */
const stack = (x, y, h, s, parts) => { let X = x; return parts.map(([v, c]) => { const w = v * s, o = `<rect class="${c}" x="${X.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}"/><rect class="ln2" x="${X.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}"/>`; X += w; return o; }).join(''); };
const drop = (x, y, h) => `<path class="fuel" d="M${x} ${y}c${h * .1} ${h * .3} ${h * .38} ${h * .42} ${h * .38} ${h * .64}a${h * .38} ${h * .36} 0 0 1 ${-h * .76} 0c0 ${-h * .22} ${h * .28} ${-h * .34} ${h * .38} ${-h * .64}Z"/>`;
const flame = (x, y, k) => `<path class="fuel" fill-opacity=".85" transform="translate(${x} ${y}) scale(${k})" d="M0 0C-16-3-19-19-11-31C-9-24-5-22-3-24C-8-36 0-48 6-54C5-42 19-34 18-18C18-7 11 0 0 0Z"/>`;
/* a combustor cut open, air from the left, 100 wide and 56 high at k = 1; n: air arrows through the front's wall (each side), m: through the wall behind it */
const comb = (x, y, k, n, m, soot) => { const p = (a, b) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`, holes = (a, b, q) => Array.from({ length: q }, (_, i) => a + (b - a) * (i + .5) / q), jet = a => [-1, 1].map(s => `<path class="air" d="M${p(a, s * 34)}L${p(a, s * 17)}" marker-end="url(#b1-ah)"/>`).join('');
  return `<path class="zone" d="M${p(8, -12)}L${p(18, -22)}H${(x + 44 * k).toFixed(1)}V${(y + 22 * k).toFixed(1)}L${p(18, 22)}L${p(8, 12)}Z"/><path class="zone2" d="M${p(44, -22)}H${(x + 84 * k).toFixed(1)}L${p(100, -13)}V${(y + 13 * k).toFixed(1)}L${p(84, 22)}H${(x + 44 * k).toFixed(1)}Z"/><path class="wall" d="M${p(100, -13)}L${p(84, -22)}L${p(18, -22)}L${p(8, -12)}V${(y + 12 * k).toFixed(1)}L${p(18, 22)}L${p(84, 22)}L${p(100, 13)}"/><path class="ln" d="M${p(-6, 0)}H${(x + 9 * k).toFixed(1)}"/>${[[16, 0], [21, -5], [21, 5], [27, 0], [28, -9], [28, 9]].map(([a, b]) => `<circle class="fuel" cx="${(x + a * k).toFixed(1)}" cy="${(y + b * k).toFixed(1)}" r="${(1.7 * k).toFixed(1)}"/>`).join('')}${[...holes(20, 42, n), ...holes(47, 82, m)].map(jet).join('')}${soot ? [[40, 3], [52, -7], [60, 6], [70, -2], [80, 7], [90, -4], [104, 3], [112, -7], [118, 5]].map(([a, b]) => `<circle class="soot" cx="${(x + a * k).toFixed(1)}" cy="${(y + b * k).toFixed(1)}" r="${(2.2 * k).toFixed(1)}"/>`).join('') : ''}`; };
Object.assign(P, { short, phone, INK, INK2, STAGE, STYLE, cue, txt, svg, arr, ball, mol, stack, drop, flame, comb, f });
})();
