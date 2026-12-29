/* c5 pictures · common: the picture style and the parts more than one picture draws. One idea runs through all of them: a bar for the heat a
   perfect squeeze needs (ink) and, behind it, the extra a real one costs (orange with an edge). Longer means hotter, always to one scale.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.C5P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, C = window.C5, f = LP.f, P = window.C5P = window.C5P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', STAGE = 'var(--stage,var(--surface))';
/* on the light answer sheet (Practise and Do) the halo and the engine bodies take the sheet's colour, not the dark stage's */
const STYLE = `.item svg.c5.c5{--stage:var(--surface)}
svg.c5.c5 text{font:22px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.c5.c5 text.k{fill:${INK2}}
svg.c5.c5 text.b{font-weight:600}
svg.c5.c5 text.big{font-size:28px;font-weight:600}
svg.c5.c5 text.hd{font-size:25px;font-weight:600}
svg.c5.c5 .ln{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.c5.c5 .ln2{stroke:${INK2};stroke-width:2;fill:none;stroke-linejoin:round}
svg.c5.c5 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.c5.c5 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.c5.c5 .body{fill:${STAGE};stroke:${INK2};stroke-width:2.5;stroke-linejoin:round}
svg.c5.c5 .pf{fill:${INK};fill-opacity:.8;stroke:none}
svg.c5.c5 .ex{fill:var(--fun-comb,${INK});stroke:${INK};stroke-width:1.5}
svg.c5.c5 .exl{stroke:var(--fun-comb,${INK});stroke-width:4;fill:none;stroke-linejoin:round}
svg.c5.c5 .pt{fill:${STAGE};stroke:${INK};stroke-width:3}
@media (prefers-reduced-motion:no-preference){svg.c5.c5 .air{animation:c5air 1.4s linear infinite}}
@keyframes c5air{to{stroke-dashoffset:-30}}
svg.c5.c5 .air{fill:none;stroke-width:4;stroke-linecap:round;stroke-dasharray:12 18}
${J.revealCss('svg.c5.c5', 'c5swell')}`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids (arrow heads, gradients, clips): a number made from the picture itself is added to each, so a hidden picture
   can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(c5[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="c5" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('c5-ah').replace(/^<defs>|<\/defs>$/g, '')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
/* a short phone (375 x 667, or any phone whose browser bars are shown) leaves the Watch a picture 280 px wide and only 66 px high beside a
   board, 106 without one: four or six lines of 14 px. `short` draws for that, 1 unit = 1 px there (scaled by 4, so that the player's fixed
   margin round a picture takes only 3 px). `phone` picks for the screen; it is asked at every step (lesson.js) */
const SHORT = 'svg.c5.c5 .sh text{font-size:14px;stroke-width:3px}svg.c5.c5 .sh text.big{font-size:17px}svg.c5.c5 .sh .ln{stroke-width:1.7}svg.c5.c5 .sh :is(.ln2,.dash,.ax){stroke-width:1.2}svg.c5.c5 .sh .dash{stroke-dasharray:3 3}svg.c5.c5 .sh .body{stroke-width:1.3}svg.c5.c5 .sh .ex{stroke-width:.8}svg.c5.c5 .sh .exl{stroke-width:2.4}svg.c5.c5 .sh .pt{stroke-width:1.8}svg.c5.c5 .sh .air{stroke-width:1.5;stroke-dasharray:5 10}';
const short = (h, label, body, o = {}) => svg(1120, 4 * h, label, `<g class="sh" transform="scale(4)">${body}</g>`, { ...o, css: SHORT + (o.css || '') });
/* a tall phone gets the tall drawing, and carries the short one in the same picture for when it is turned on its side: the window's shape
   decides (the player frames the picture again on that turn), so a turn never needs a new step.
   lean: a step without a question gets most of a short phone's screen (the unit page's .u-lean). It carries both drawings too, and shows the tall one
   as long as it has that room */
const TURNED = '(min-width:600px) and (max-height:439.98px)', twins = new Map();
const split = s => { const m = /^(<svg[^>]*>)<defs>(.*?)<\/defs><style>(.*?)<\/style>(.*)<\/svg>$/s.exec(s); return { head: m[1], defs: m[2], css: m[3], body: m[4] }; };
const LEAN = 'html:not(.u-lean) svg.c5.c5 .c5-up{display:none}html:not(.u-lean) svg.c5.c5 .c5-side{display:inline}';
const twin = (tall, low, css = '') => { const k = css + tall + low; if (!twins.has(k)) { const a = split(tall), b = split(low);
  twins.set(k, `${a.head}<defs>${a.defs}${b.defs}</defs><style>${a.css}${b.css.replace(STYLE, '')}svg.c5.c5 .c5-side{display:none}@media ${TURNED}{svg.c5.c5 .c5-up{display:none}svg.c5.c5 .c5-side{display:inline}}${css}</style><g class="c5-up">${a.body}</g><g class="c5-side">${b.body}</g></svg>`); } return twins.get(k); };
const phone = (tall, low, lean) => (typeof innerHeight !== 'number' ? tall : Math.max(innerWidth, innerHeight) >= 800 ? twin(tall, low) : lean ? twin(tall, low, LEAN) : low);
/* rows of bars on one temperature scale that starts at the first row's inlet. A row: { n: name, v: value, q: what stands there until the
   question is answered, s: [[from, to, 'pf' | 'ex']], at, hi, end: [to, class] drawn only with the answer }. It draws both sizes: tall 480 wide, low 280 wide */
const bars = (label, rows, lo, hi, o = {}) => { const make = (W, fs, rh, bh, top) => { const X = t => (t - lo) / (hi - lo) * W, seg = (s, y) => s.map(([a, b, c]) => `<rect x="${X(a).toFixed(1)}" y="${y}" width="${Math.max(1, X(b) - X(a)).toFixed(1)}" height="${bh}" class="${c}"/>`).join('');
    return rows.map((r, i) => { const y = top + i * rh, by = +(y + fs * .36).toFixed(1); return cue(r.at, `<g data-obj="row ${i + 1}">${seg(r.s || [], by)}${r.s1 ? `<g class="q1">${seg(r.s1, by)}</g>` : ''}</g>${txt(0, y, r.n, r.b === 0 ? '' : 'b')}${r.v ? r.q ? `<g class="q0">${txt(W, y, r.q, 'b', 'end')}</g><g class="q1">${txt(W, y, r.v, 'b', 'end')}</g>` : txt(W, y, r.v, 'b', 'end') : ''}`, r.hi); }).join('') + (o.more ? o.more(W, fs, X) : ''); };
  const n = rows.length, big = svg(480, n * 66 + 4 + (o.room || 0), label, make(480, 22, 66, 26, 22), { done: o.done }), low = short(n * 31 + 1 + (o.roomLow || 0), label, make(280, 14, 31, 10, 12), { done: o.done });
  return [big, low]; };
Object.assign(P, { short, phone, svg, cue, txt, bars, INK, INK2, STAGE, f, T: t => window.JetTemp.css(t) });
})();
