/* c4 pictures · common: the picture style and the parts more than one c4 picture draws: an engine from the side, a fan from
   the front, a bar, an arrow. Everything is neutral ink and metal greys mixed from the ink and the stage (no colour of its
   own): fuel is solid ink, air is dashes, thrust is a heavy arrow. The accent is never drawn in: the player adds it.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.C4P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, C = window.C4, f = LP.f, P = window.C4P = window.C4P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', STAGE = 'var(--stage,var(--surface))';
/* every rule is scoped to c4's own pictures; the doubled class outranks the player's .pic svg text */
/* on the light answer sheet (Practise and Do) the halo and the engine bodies take the sheet's colour, not the dark stage's */
const STYLE = `.item svg.c4.c4{--stage:var(--surface)}
svg.c4.c4 text{font:22px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.c4.c4 text.k{fill:${INK2}}
svg.c4.c4 text.b{font-weight:600}
svg.c4.c4 text.big{font-size:28px;font-weight:600}
svg.c4.c4 text.hd{font-size:25px;font-weight:600}
svg.c4.c4 .ln{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.c4.c4 .ln2{stroke:${INK2};stroke-width:2;fill:none;stroke-linejoin:round}
svg.c4.c4 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.c4.c4 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.c4.c4 .thr{stroke:${INK};stroke-width:7;fill:none}
svg.c4.c4 .solid{fill:${INK};stroke:none}
svg.c4.c4 .soft{fill:${INK};fill-opacity:.16;stroke:none}
svg.c4.c4 .mid{fill:${INK};fill-opacity:.42;stroke:none}
svg.c4.c4 .body{fill:${STAGE};stroke:${INK2};stroke-width:2.5;stroke-linejoin:round}
svg.c4.c4 .core{fill:${INK};fill-opacity:.2;stroke:${INK2};stroke-width:2;stroke-linejoin:round}
svg.c4.c4 .pt{fill:${STAGE};stroke:${INK};stroke-width:3}
svg.c4.c4 .air{fill:none;stroke:${INK};stroke-opacity:.8;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:10 20}
@media (prefers-reduced-motion:no-preference){svg.c4.c4 .air{animation:c4air 1.6s linear infinite}svg.c4.c4 .air.fast{animation-duration:.5s}}
@keyframes c4air{to{stroke-dashoffset:-30}}
${J.revealCss('svg.c4.c4', 'c4swell')}`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids (arrow heads, gradients, clips): a number made from the picture itself is added to each, so a hidden picture
   can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(c4[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="c4" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('c4-ah').replace(/^<defs>|<\/defs>$/g, '')}${J.ARROW('c4-th', 3.2).replace(/^<defs>|<\/defs>$/g, '')}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
const arr = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" marker-end="url(#c4-ah)"/>`;
const thrust = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="thr" marker-end="url(#c4-th)"/>`;
const bar = (x, y, w, share, h = 22, cls = 'solid') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="soft"/><rect x="${x}" y="${y}" width="${(w * share).toFixed(1)}" height="${h}" class="${cls}"/>`;
/* a turbofan from the side, its front to the left, centred on (x, y); k = 1 is 150 long and 84 high. b: the bypass share
   of its height (a fighter's engine is nearly all core). A sketch, not a drawing to scale */
const side = (x, y, k = 1, b = 1) => { const p = (a, h) => `${(x + a * k).toFixed(1)} ${(y + h * k).toFixed(1)}`, n = 42, c = b ? 21 : 34, e = b ? 34 : 66;
  const nac = s => `M${p(-75, s * (n - 6))}Q${p(-70, s * n)} ${p(-50, s * n)}L${p(5, s * n)}L${p(e, s * (n - 10))}`;
  return `<path class="body" d="${nac(-1)}L${p(e, n - 10)}L${p(5, n)}L${p(-50, n)}Q${p(-70, n)} ${p(-75, n - 6)}Z"/><path class="core" d="M${p(-34, -c + 5)}L${p(20, -c)}L${p(75, -11)}L${p(75, 11)}L${p(20, c)}L${p(-34, c - 5)}Z"/><path class="ln" d="M${p(-52, -n + 5)}L${p(-46, -8)}M${p(-52, n - 5)}L${p(-46, 8)}"/><path class="solid" d="M${p(-66, 0)}Q${p(-60, -9)} ${p(-44, -9)}L${p(-44, 9)}Q${p(-60, 9)} ${p(-66, 0)}Z"/>`; };
/* a fan from the front: casing, blades, hub. r is the fan's own radius; the blades stand still */
const fan = (x, y, r, n = 18) => `<g transform="translate(${x} ${(+y).toFixed(1)})"><circle r="${(r + 4).toFixed(1)}" class="body"/>${Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, q = (k, t) => `${(r * k * Math.cos(a + t)).toFixed(1)} ${(r * k * Math.sin(a + t)).toFixed(1)}`; return `<path d="M${q(.3, 0)}Q${q(.65, .02)} ${q(.97, .2)}" class="ln2"/>`; }).join('')}<circle r="${(r * .3).toFixed(1)}" class="mid"/></g>`;
/* a fuel drop, tip up, h high */
const drop = (x, y, h = 24) => `<path d="M${x} ${y}c${h * .1} ${h * .3} ${h * .38} ${h * .42} ${h * .38} ${h * .64}a${h * .38} ${h * .36} 0 0 1 ${-h * .76} 0c0 ${-h * .22} ${h * .28} ${-h * .34} ${h * .38} ${-h * .64}Z" class="solid"/>`;
/* a short phone (375 x 667, or any phone whose browser bars are shown) leaves the Watch a picture 280 px wide and only 66 px high beside a
   board, 106 without one: four or six lines of 14 px. `short` draws for that, 1 unit = 1 px there (scaled by 4, so that the player's fixed
   margin round a picture takes only 3 px). `phone` picks for the screen; it is asked at every step (lesson.js) */
const SHORT = 'svg.c4.c4 .sh text{font-size:14px;stroke-width:3px}svg.c4.c4 .sh text.big{font-size:17px}svg.c4.c4 .sh .ln{stroke-width:1.7}svg.c4.c4 .sh :is(.ln2,.dash,.ax){stroke-width:1.2}svg.c4.c4 .sh .dash{stroke-dasharray:3 3}svg.c4.c4 .sh .thr{stroke-width:3.5}svg.c4.c4 .sh .body{stroke-width:1.3}svg.c4.c4 .sh .core{stroke-width:1.1}svg.c4.c4 .sh .pt{stroke-width:1.8}svg.c4.c4 .sh .air{stroke-width:1.5;stroke-dasharray:5 10}';
const short = (h, label, body, o = {}) => svg(1120, 4 * h, label, `<g class="sh" transform="scale(4)">${body}</g>`, { ...o, css: SHORT + (o.css || '') });
/* a tall phone gets the tall drawing, and carries the short one in the same picture for when it is turned on its side: the window's shape
   decides (the player frames the picture again on that turn), so a turn never needs a new step.
   lean: a step without a question gets most of a short phone's screen (the unit page's .u-lean). It carries both drawings too, and shows the tall one
   as long as it has that room */
const TURNED = '(min-width:600px) and (max-height:439.98px)', twins = new Map();
const split = s => { const m = /^(<svg[^>]*>)<defs>(.*?)<\/defs><style>(.*?)<\/style>(.*)<\/svg>$/s.exec(s); return { head: m[1], defs: m[2], css: m[3], body: m[4] }; };
const LEAN = 'html:not(.u-lean) svg.c4.c4 .c4-up{display:none}html:not(.u-lean) svg.c4.c4 .c4-side{display:inline}';
const twin = (tall, low, css = '') => { const k = css + tall + low; if (!twins.has(k)) { const a = split(tall), b = split(low);
  twins.set(k, `${a.head}<defs>${a.defs}${b.defs}</defs><style>${a.css}${b.css.replace(STYLE, '')}svg.c4.c4 .c4-side{display:none}@media ${TURNED}{svg.c4.c4 .c4-up{display:none}svg.c4.c4 .c4-side{display:inline}}${css}</style><g class="c4-up">${a.body}</g><g class="c4-side">${b.body}</g></svg>`); } return twins.get(k); };
const phone = (tall, low, lean) => (typeof innerHeight !== 'number' ? tall : Math.max(innerWidth, innerHeight) >= 800 ? twin(tall, low) : lean ? twin(tall, low, LEAN) : low);
Object.assign(P, { short, phone, INK, INK2, STAGE, STYLE, cue, txt, svg, arr, thrust, bar, side, fan, drop, f });
})();
