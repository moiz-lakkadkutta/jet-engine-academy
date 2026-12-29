/* s1 pictures · common: the picture style and the parts that more than one picture draws: the disc's edge, ESN 011's own blade (carbon
   fibre with a metal edge, swept), straight and slim blades of titanium (plain bars), the pull's arrow, a stress bar.
   Blades lie on their side: the axis at the left, the tip at the right, one scale for the metres. Neutral ink; fun/look.css gives the
   pull its gold and the stress its red. The pull's arrow on the disc points outwards, the root's arrow on the blade points inwards.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.S1P. */
(function () {
'use strict';
const J = window.JetPics, C = window.S1, f = window.LP.f, P = window.S1P = window.S1P || {};
const INK = 'var(--tri-1,var(--ink))', INK2 = 'var(--tri-2,var(--ink-2))', STAGE = 'var(--stage,var(--surface))';
const mix = k => `color-mix(in srgb,${INK} ${k}%,${STAGE})`, r1 = v => +(+v).toFixed(1);
/* every rule is scoped to s1's own pictures; the doubled class outranks the player's .pic svg text. On the light answer sheet the stage is the sheet */
const STYLE = `.item svg.s1.s1{--stage:var(--surface)}
svg.s1.s1 text{font:22px var(--f-ui);paint-order:stroke;stroke:${STAGE};stroke-width:5px;stroke-linejoin:round;fill:${INK}}
svg.s1.s1 text.k{fill:${INK2}}svg.s1.s1 text.b{font-weight:600}svg.s1.s1 text.big{font-size:27px;font-weight:600}
svg.s1.s1 .ln{stroke:${INK};stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.s1.s1 .ln2{stroke:${INK2};stroke-width:2;fill:none;stroke-linejoin:round}
svg.s1.s1 .ax{stroke:var(--tri-3,var(--ink-3));stroke-width:2;fill:none}
svg.s1.s1 .dash{stroke:${INK2};stroke-width:2;fill:none;stroke-dasharray:6 5}
svg.s1.s1 .edge{stroke:${mix(12)};stroke-width:1.2;stroke-linejoin:round}
svg.s1.s1 .pull{fill:${INK};stroke:${STAGE};stroke-width:1.5}
svg.s1.s1 .str{fill:${INK}}svg.s1.s1 .soft{fill:${INK};fill-opacity:.16}svg.s1.s1 .cut{fill:${INK2}}
svg.s1.s1 .sh text{font-size:14px;stroke-width:3px}svg.s1.s1 .sh text.big{font-size:16px}svg.s1.s1 .sh .ln{stroke-width:1.8}svg.s1.s1 .sh :is(.ln2,.dash,.ax){stroke-width:1.3}svg.s1.s1 .sh .dash{stroke-dasharray:4 3}svg.s1.s1 .sh .edge{stroke-width:.7}
@media (prefers-reduced-motion:no-preference){svg.s1.s1 .turns{animation:s1turn 6s linear infinite}}@keyframes s1turn{to{transform:rotate(360deg)}}
${J.revealCss('svg.s1.s1', 's1swell')}`;
const stop = (o, k) => `<stop offset="${o}" style="stop-color:${mix(k)}"/>`, down = 'x1="0" x2="0" y1="0" y2="1"';
/* metal (blades of titanium), carbon (ESN 011's own), the disc */
const DEFS = `<linearGradient id="s1-ti" ${down}>${stop(0, 58)}${stop(.3, 92)}${stop(.62, 66)}${stop(1, 34)}</linearGradient><linearGradient id="s1-cf" ${down}>${stop(0, 30)}${stop(.35, 46)}${stop(1, 16)}</linearGradient><linearGradient id="s1-hub" ${down}>${stop(0, 30)}${stop(.4, 62)}${stop(1, 22)}</linearGradient>`;
const cue = (at, h) => `<g data-at="${at}">${h}</g>`, q0 = h => `<g class="q0">${h}</g>`, q1 = h => `<g class="q1">${h}</g>`;
const txt = (x, y, s, cls = '', anchor) => `<text x="${r1(x)}" y="${r1(y)}"${cls ? ` class="${cls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* every picture has its own ids: a number made from the picture itself, so a hidden picture never takes a gradient away from one on show */
const own = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; const k = '-' + h.toString(36); return s.replace(/(\bid="|url\(#|href="#)(s1[\w-]*)/g, (_, a, id) => a + id + k); };
const svg = (w, h, label, body, o = {}) => own(`<svg class="s1" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${J.ARROW('s1-ah').replace(/^<defs>|<\/defs>$/g, '')}${DEFS}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="none" aria-hidden="true"/>${body}</svg>`);
/* a fat arrow from (x, y) to (x2, y2), w wide: a pull */
const pull = (x, y, x2, y2, w = 12) => { const n = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / n, uy = (y2 - y) / n, h = Math.min(w * 1.7, n * .55), p = (u, v) => `${r1(x + ux * u - uy * v)} ${r1(y + uy * u + ux * v)}`; return `<path class="pull" d="M${p(0, -w / 2)}L${p(n - h, -w / 2)}L${p(n - h, -w * 1.15)}L${p(n, 0)}L${p(n - h, w * 1.15)}L${p(n - h, w / 2)}L${p(0, w / 2)}Z"/>`; };
/* the disc's right half, its edge at x + r, lit from above; a cross marks the axis */
const disc = (x, y, r) => { const a = r * .62, s = r * .07; return `<path class="edge" fill="url(#s1-hub)" d="M${x} ${r1(y - r)}A${r} ${r} 0 0 1 ${x} ${r1(y + r)}V${r1(y + a * .5)}A${r1(a * .5)} ${r1(a * .5)} 0 0 0 ${x} ${r1(y - a * .5)}Z"/><path class="ln2" d="M${x} ${r1(y - s * 1.6)}V${r1(y + s * 1.6)}M${r1(x - s)} ${y}H${r1(x + s * 1.6)}"/>`; };
/* the piece of the disc that reaches out to the blade's root, from x0 to x1, half as high as h */
const neck = (x0, x1, y, h) => `<path class="edge" fill="url(#s1-hub)" d="M${r1(x0)} ${r1(y - h)}H${r1(x1)}V${r1(y + h)}H${r1(x0)}Z"/>`;
/* a plain blade from x0 to x1 about the line y: half as high as h0 at the root, h1 at the tip */
const bar = (x0, x1, y, h0, h1 = h0, fill = 's1-ti', cls = 'edge') => `<path class="${cls}" fill="${fill ? `url(#${fill})` : 'none'}" d="M${x0} ${r1(y - h0)}L${x1} ${r1(y - h1)}V${r1(y + h1)}L${x0} ${r1(y + h0)}Z"/>`;
/* ESN 011's own blade: carbon fibre, swept, with a bright metal edge in front */
const blade = (x0, x1, y, h) => { const L = x1 - x0, X = u => r1(x0 + u * L), Y = v => r1(y + v * h), front = `C${X(.3)} ${Y(-.62)} ${X(.45)} ${Y(-1.15)} ${X(.72)} ${Y(-1)}S${X(.95)} ${Y(-.5)} ${X(1)} ${Y(-.42)}`;
  return `<path class="edge" fill="url(#s1-cf)" d="M${X(0)} ${Y(-.6)}${front}L${X(.985)} ${Y(1.02)}C${X(.7)} ${Y(1.05)} ${X(.35)} ${Y(.8)} ${X(0)} ${Y(.62)}Z"/><path d="M${X(0)} ${Y(-.6)}${front}" style="fill:none;stroke:${mix(92)};stroke-width:${r1(h * .11)};stroke-linecap:round"/>`; };
/* the fan from the front, r its radius; i the blade that is meant (-1: none) */
const fan = (x, y, r, turns = true) => `<g transform="translate(${x} ${y})"><circle r="${r1(r * 1.04)}" style="fill:${mix(6)};stroke:${mix(70)};stroke-width:${r1(r * .035)}"/><g${turns ? ' class="turns"' : ''}>${Array.from({ length: C.N }, (_, i) => `<path class="edge" transform="rotate(${r1(i * 360 / C.N)}) scale(${r1(r) / 100})" fill="url(#s1-${i ? 'cf' : 'ti'})" d="M28-5C48-13 78-15 97-20L98-1C76 3 48 6 28 6Z"/>`).join('')}<circle r="${r1(r * .3)}" fill="url(#s1-hub)" class="edge"/><path d="M0 ${r1(-r * .2)}A${r1(r * .2)} ${r1(r * .2)} 0 0 1 ${r1(r * .16)} ${r1(r * .12)}" class="ln2"/></g></g>`;
/* both drawings of a step: a tall one, 480 wide, and one for a short phone, 280 by 100, where 1 unit is 1 px (scaled by 4: the player's
   margin round a picture then takes only 3 px). g: { short, X(m) → x of a place m metres from the axis } */
const two = (name, h, label, done, draw, o = {}) => { const G = (short, ax, px) => ({ short, ax, px, X: v => r1(ax + v * px) });
  P[name] = svg(480, h, label, draw(G(false, 26, 278)), { ...o, done }); P[name + 'Short'] = svg(1120, 400, label, `<g class="sh" transform="scale(4)">${draw(G(true, 10, 158))}</g>`, { ...o, done }); };
/* a tall phone gets the tall drawing and carries the short one for when it is turned on its side; a short phone gets the short one, and at a step
   without a question (lean) both, the tall one as long as it has the room (the unit page's .u-lean). As in c4 */
const TURNED = '(min-width:600px) and (max-height:439.98px)', twins = new Map();
const split = s => { const m = /^(<svg[^>]*>)<defs>(.*?)<\/defs><style>(.*?)<\/style>(.*)<\/svg>$/s.exec(s); return { head: m[1], defs: m[2], css: m[3], body: m[4] }; };
const LEAN = 'html:not(.u-lean) svg.s1.s1 .s1-up{display:none}html:not(.u-lean) svg.s1.s1 .s1-side{display:inline}';
const twin = (tall, low, css = '') => { const k = css + tall + low; if (!twins.has(k)) { const a = split(tall), b = split(low);
  twins.set(k, `${a.head}<defs>${a.defs}${b.defs}</defs><style>${a.css}${b.css.replace(STYLE, '')}svg.s1.s1 .s1-side{display:none}@media ${TURNED}{svg.s1.s1 .s1-up{display:none}svg.s1.s1 .s1-side{display:inline}}${css}</style><g class="s1-up">${a.body}</g><g class="s1-side">${b.body}</g></svg>`); } return twins.get(k); };
const phone = (tall, low, lean) => (typeof innerHeight !== 'number' ? tall : Math.max(innerWidth, innerHeight) >= 800 ? twin(tall, low) : lean ? twin(tall, low, LEAN) : low);
Object.assign(P, { INK, INK2, STAGE, mix, r1, cue, q0, q1, txt, svg, arrow: pull, disc, neck, bar, blade, fan, two, phone, f });
})();
