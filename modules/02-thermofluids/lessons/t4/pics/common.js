/* t4 pictures · common: the picture style and the parts more than one t4 picture draws: water in glass, a U-tube, a duct, the aircraft's nose with its
   tube, a dial, arrows. Three quantities, one look each: water and its height are filled and wavy on top, speed is an arrow, pressure is a solid bar. Their
   colours come from fun/look.css and only on the dark stage (--t4-w, --t4-v, --t4-p); elsewhere all is neutral ink, and the words say the same.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.T4P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, C = window.T4, f = LP.f, P = window.T4P = window.T4P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', STAGE = 'var(--stage,var(--surface))';
const Wc = `var(--t4-w,${INK})`, Vc = `var(--t4-v,${INK})`, Pc = `var(--t4-p,${INK})`;
/* every rule is scoped to t4's own pictures; the doubled class outranks the player's .pic svg text. On the light answer sheet the halo takes the sheet's colour */
const STYLE = `.item svg.t4.t4{--stage:var(--surface)}
svg.t4.t4 text{font:22px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.t4.t4 text.k{fill:${INK2}}
svg.t4.t4 text.b{font-weight:600}
svg.t4.t4 text.big{font-size:28px;font-weight:600}
svg.t4.t4 text.tw{fill:${Wc}}svg.t4.t4 text.tv{fill:${Vc}}svg.t4.t4 text.tp{fill:${Pc}}
svg.t4.t4 .ln{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.t4.t4 .ln2{stroke:${INK2};stroke-width:2;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.t4.t4 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.t4.t4 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.t4.t4 .glass{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.t4.t4 .water{fill:${Wc};fill-opacity:.42;stroke:none}
svg.t4.t4 .top{stroke:${Wc};stroke-width:3;fill:none;stroke-linecap:round}
svg.t4.t4 .bar{fill:${Pc};stroke:none}svg.t4.t4 .bar2{fill:${Vc};stroke:none}
svg.t4.t4 .soft{fill:${INK};fill-opacity:.16;stroke:none}
svg.t4.t4 .solid{fill:${INK};stroke:none}
svg.t4.t4 .body{fill:${STAGE};stroke:${INK2};stroke-width:2.5;stroke-linejoin:round}
svg.t4.t4 .metal{fill:color-mix(in srgb,${INK} 24%,${STAGE});stroke:${INK2};stroke-width:2;stroke-linejoin:round}
svg.t4.t4 .spd{stroke:${Vc};stroke-width:4;fill:none;stroke-linecap:round}
svg.t4.t4 .push{stroke:${Pc};stroke-width:4;fill:none;stroke-linecap:round}
svg.t4.t4 .air{fill:none;stroke:${Vc};stroke-width:2.5;stroke-linecap:round;stroke-dasharray:12 18}
@media (prefers-reduced-motion:no-preference){svg.t4.t4 .air{animation:t4air 1.1s linear infinite}svg.t4.t4 .air.slow{animation-duration:2s}svg.t4.t4 .air.fast{animation-duration:.6s}}
@keyframes t4air{to{stroke-dashoffset:-30}}
${J.revealCss('svg.t4.t4', 't4swell')}`;
/* an arrowhead in a quantity's own colour */
const head = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" style="fill:${c}"/></marker>`;
const cue = (at, h, hi) => `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids (arrow heads, gradients, clips): a number made from the picture itself is added to each, so a hidden picture
   can never take the colour or the shape away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36);
  return s.replace(/(\bid="|url\(#|href="#)(t4[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="t4" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('t4-ah').replace(/^<defs>|<\/defs>$/g, '')}${head('t4-vh', Vc)}${head('t4-ph', Pc)}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
const spd = (x1, x2, y, y2 = y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y2}" class="spd" marker-end="url(#t4-vh)"/>`;
const push = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="push" marker-end="url(#t4-ph)"/>`;
const arr = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" marker-end="url(#t4-ah)"/>`;
/* water in a box: from its surface y down to y2 */
const water = (x, y, w, y2) => `<rect x="${x}" y="${y}" width="${w}" height="${(y2 - y).toFixed(1)}" class="water"/><path class="top" d="M${x} ${y}H${x + w}"/>`;
/* a U-tube: two legs w wide, gap apart, from y0 (open tops) to y1 (bend); the surfaces at a (left) and b (right) */
const utube = (x, y0, y1, w, gap, a, b) => { const X = x + w + gap, R = gap / 2, o = R + w; return `<path class="water" d="M${x} ${a}V${y1}A${o} ${o} 0 0 0 ${X + w} ${y1}V${b}H${X}V${y1}A${R} ${R} 0 0 1 ${x + w} ${y1}V${a}Z"/><path class="top" d="M${x} ${a}h${w}M${X} ${b}h${w}"/><path class="glass" d="M${x} ${y0}V${y1}A${o} ${o} 0 0 0 ${X + w} ${y1}V${y0}M${x + w} ${y0}V${y1}A${R} ${R} 0 0 0 ${X} ${y1}V${y0}"/>`; };
/* a height between two levels, with its two ticks */
const span = (x, y1, y2, r = 7) => `<path class="ln2" d="M${x - r} ${y1}H${x + r}M${x - r} ${y2}H${x + r}M${x} ${y1}V${y2}"/>`;
/* a duct from the side: half height a, narrowing to b and back; x0 to x1, the narrow part from n0 to n1, axis at y */
const duct = (x0, x1, y, a, b, n0, n1) => { const m = (n0 - x0) * .5, w = s => `M${x0} ${y + s * a}H${x0 + m}C${x0 + m * 1.5} ${y + s * a} ${n0 - m * .5} ${y + s * b} ${n0} ${y + s * b}H${n1}C${n1 + m * .5} ${y + s * b} ${x1 - m * 1.5} ${y + s * a} ${x1 - m} ${y + s * a}H${x1}`; return `<path class="glass" d="${w(-1)}${w(1)}"/>`; };
/* the nose of an airliner, its front to the left, at (x, y); k = 1 is 200 long. The tube sits low on the nose. A sketch */
const nose = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="metal" d="M210-58H96C58-58 22-34 4-4C-3 8 2 22 20 30C48 42 84 46 120 46H210"/><path class="body" d="M62-44L96-46L92-24L46-24Z"/><path class="ln2" d="M112-20h12v14h-12zM142-20h12v14h-12zM172-20h12v14h-12z"/></g>`;
const probe = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="ln" d="M52-14V0H12" style="stroke-width:7"/></g>`;
/* a dial: the hand turns with the share s (0 to 1) */
const dial = (x, y, r, s, cls = '') => { const p = (t, q) => `${(x + r * q * Math.cos(t)).toFixed(1)} ${(y + r * q * Math.sin(t)).toFixed(1)}`, a = t => (150 + 240 * t) * Math.PI / 180; return `<circle cx="${x}" cy="${y}" r="${r}" class="body"/><path class="ln2" d="${[0, .25, .5, .75, 1].map(t => `M${p(a(t), .78)}L${p(a(t), .92)}`).join('')}"/><path class="spd ${cls}" d="M${x} ${y}L${p(a(s), .68)}" style="transform-origin:${x}px ${y}px"/><circle cx="${x}" cy="${y}" r="${r * .09}" class="solid"/>`; };
/* a short phone (375 x 667, or any phone whose browser bars are shown) leaves the Watch a picture 280 px wide and only 66 px high beside a
   board, 106 without one: four or six lines of 14 px. `short` draws for that, 1 unit = 1 px there (scaled by 4, so that the player's fixed
   margin round a picture takes only 3 px). `phone` picks for the screen; it is asked at every step (lesson.js) */
const SHORT = 'svg.t4.t4 .sh text{font-size:14px;stroke-width:3px}svg.t4.t4 .sh text.big{font-size:17px}svg.t4.t4 .sh .ln{stroke-width:1.7}svg.t4.t4 .sh :is(.ln2,.dash,.ax){stroke-width:1.2}svg.t4.t4 .sh .dash{stroke-dasharray:3 3}svg.t4.t4 .sh :is(.spd,.push){stroke-width:2.4}svg.t4.t4 .sh :is(.glass,.top){stroke-width:1.7}svg.t4.t4 .sh .metal{stroke-width:1.2}svg.t4.t4 .sh .body{stroke-width:1.3}svg.t4.t4 .sh .air{stroke-width:1.5;stroke-dasharray:5 10}';
const short = (h, label, body, o = {}) => svg(1120, 4 * h, label, `<g class="sh" transform="scale(4)">${body}</g>`, { ...o, css: SHORT + (o.css || '') });
/* a tall phone gets the tall drawing, and carries the short one in the same picture for when it is turned on its side: the window's shape
   decides (the player frames the picture again on that turn), so a turn never needs a new step.
   lean: a step without a question gets most of a short phone's screen (the unit page's .u-lean). It carries both drawings too, and shows the tall one
   as long as it has that room */
const TURNED = '(min-width:600px) and (max-height:439.98px)', twins = new Map();
const split = s => { const m = /^(<svg[^>]*>)<defs>(.*?)<\/defs><style>(.*?)<\/style>(.*)<\/svg>$/s.exec(s); return { head: m[1], defs: m[2], css: m[3], body: m[4] }; };
const LEAN = 'html:not(.u-lean) svg.t4.t4 .t4-up{display:none}html:not(.u-lean) svg.t4.t4 .t4-side{display:inline}';
const twin = (tall, low, css = '') => { const k = css + tall + low; if (!twins.has(k)) { const a = split(tall), b = split(low);
  twins.set(k, `${a.head}<defs>${a.defs}${b.defs}</defs><style>${a.css}${b.css.replace(STYLE, '')}svg.t4.t4 .t4-side{display:none}@media ${TURNED}{svg.t4.t4 .t4-up{display:none}svg.t4.t4 .t4-side{display:inline}}${css}</style><g class="t4-up">${a.body}</g><g class="t4-side">${b.body}</g></svg>`); } return twins.get(k); };
const phone = (tall, low, lean) => (typeof innerHeight !== 'number' ? tall : Math.max(innerWidth, innerHeight) >= 800 ? twin(tall, low) : lean ? twin(tall, low, LEAN) : low);
Object.assign(P, { short, phone, INK, INK2, STAGE, STYLE, cue, txt, svg, arr, spd, push, water, uTube: utube, span, ductWall: duct, nose, probe, dial, f });
})();
