/* f3 pictures · the rig: the hook (a jack presses the shaft's bearing down, the softer strut gives more, so the shaft also
   moves across), the guess, and the answer (the jack along the soft strut).
   The shaft moves 8 px across and 20 px down: 20 and 50 µm in the same ratio, drawn about 400 times larger than life.
   Each strut turns about its own floor pin and slides into its tube, so nothing comes loose. At rest the picture shows the
   pressed state; the loop starts and ends unpressed. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f } = P;
const C = [190, 150], DX = 8, DY = 20, PINS = [[90, 250], [290, 250]];
const an = ([x, y], [u, v]) => Math.atan2(v - y, u - x) * 180 / Math.PI, C2 = [C[0] + DX, C[1] + DY];
const turn = PINS.map(p => an(C2, p) - an(C, p)), NEED = 270;   // the needles: 270° for 50 µm
const DEFS = `<linearGradient id="f3-me" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eceae3"/><stop offset=".45" stop-color="#989da4"/><stop offset="1" stop-color="#3c424c"/></linearGradient>
<radialGradient id="f3-sh" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".5" stop-color="#8c9198"/><stop offset="1" stop-color="#343a44"/></radialGradient>
<linearGradient id="f3-dk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#565d69"/><stop offset="1" stop-color="#20252d"/></linearGradient>`;
/* a strut along x from its floor pin at the origin: a tube fixed to the pin; the rod belongs to the shaft */
const strut = (i, soft) => { const [x, y] = PINS[i], a = an(PINS[i], C), len = Math.hypot(C[0] - x, C[1] - y), w = soft ? 9 : 15;
  return `<g class="f3-tb${i}" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) rotate(${a.toFixed(2)})"><rect x="0" y="${-w - 1}" width="66" height="${2 * w + 2}" rx="4" fill="url(#f3-dk)"/><rect x="58" y="${-w - 3}" width="9" height="${2 * w + 6}" rx="2" fill="url(#f3-me)"/></g></g>
  <g class="f3-sh"><g class="f3-rd${i}" style="transform-origin:${C[0]}px ${C[1]}px"><g transform="translate(${C[0]} ${C[1]}) rotate(${(a + 180).toFixed(2)})"><rect x="30" y="${-w / 2}" width="${(len - 30 - 34).toFixed(1)}" height="${w}" fill="url(#f3-me)"/></g></g></g>
  <circle cx="${x}" cy="${y}" r="9" fill="url(#f3-sh)"/>`; };
const gauge = (x, y, r, cls, o) => `<g data-obj="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#f3-me)"/><circle cx="${x}" cy="${y}" r="${r - 5}" fill="#11151b"/>${Array.from({ length: 11 }, (_, i) => { const a = (-135 + 27 * i) * Math.PI / 180; return `<line x1="${(x + (r - 8) * Math.sin(a)).toFixed(1)}" y1="${(y - (r - 8) * Math.cos(a)).toFixed(1)}" x2="${(x + (r - 13) * Math.sin(a)).toFixed(1)}" y2="${(y - (r - 13) * Math.cos(a)).toFixed(1)}" stroke="#c9c7c2" stroke-width="1.5"/>`; }).join('')}
  <g class="${cls}" style="transform-origin:${x}px ${y}px"><path d="M${x - 2.5} ${y + 7}L${x} ${y - r + 11}L${x + 2.5} ${y + 7}Z" fill="#f4f1ea"/></g><circle cx="${x}" cy="${y}" r="4" fill="#f4f1ea"/></g>`;
/* data-obj names an object, data-by the object a label stands beside: the player then leaves the label there (layout.mjs L10) */
const by = o => ` data-by="${o}"`;
const rig = `<rect x="20" y="258" width="400" height="8" rx="3" fill="url(#f3-dk)"/><path d="M78 258L90 240L102 258ZM278 258L290 240L302 258Z" fill="url(#f3-me)"/>
  ${strut(0, false)}${strut(1, true)}
  <g class="f3-px"><rect x="222" y="146" width="66" height="7" fill="url(#f3-me)"/></g><g class="f3-py"><rect x="186.500" y="182" width="7" height="44" fill="#a5a9ae"/></g>
  ${gauge(326, 150, 40, 'f3-nx', 'gauge-across')}${gauge(190, 238, 30, 'f3-ny', 'gauge-down')}
  <g data-obj="jack"><rect x="130" y="6" width="120" height="14" rx="3" fill="url(#f3-dk)"/><rect x="170" y="18" width="40" height="44" rx="4" fill="url(#f3-me)"/>
  <g class="f3-ram"><rect x="180" y="40" width="20" height="70" fill="url(#f3-me)"/><rect x="172" y="107" width="36" height="8" rx="2" fill="#d9d8d3"/></g></g>
  <g class="f3-sh" data-obj="bearing"><rect x="155" y="115" width="70" height="70" rx="8" fill="url(#f3-dk)" stroke="#8c9198" stroke-width="1.5"/><circle cx="190" cy="150" r="27" fill="url(#f3-sh)"/><circle cx="190" cy="150" r="9" fill="#20252d"/></g>`;
const MOVES = [['sh', `translate(${DX}px,${DY}px)`], ['ram', `translateY(${DY}px)`], ['px', `translateX(${DX}px)`], ['py', `translateY(${DY}px)`],
  ['tb0', `rotate(${turn[0].toFixed(2)}deg)`], ['tb1', `rotate(${turn[1].toFixed(2)}deg)`], ['rd0', `rotate(${turn[0].toFixed(2)}deg)`], ['rd1', `rotate(${turn[1].toFixed(2)}deg)`]];
const N = [['nx', F.down[0]], ['ny', F.down[1]]].map(([k, v]) => [k, `rotate(${(-135 + NEED * v / 50).toFixed(1)}deg)`, 'rotate(-135deg)']);
const ALL = [...MOVES.map(([k, v]) => [k, v, 'none']), ...N];
const CSS = ALL.map(([k, v]) => `svg.f3p .f3-${k}{transform:${v}}`).join('')
  + `@media (prefers-reduced-motion:no-preference){${ALL.map(([k]) => `svg.f3p .f3-${k}{animation:f3${k} 7s infinite}`).join('')}svg.f3p .f3-lb{animation:f3lb 7s infinite}}`
  + ALL.map(([k, v, z]) => `@keyframes f3${k}{0%,8%{transform:${z};animation-timing-function:cubic-bezier(.45,0,.3,1)}38%,68%{transform:${v};animation-timing-function:cubic-bezier(.45,0,.4,1)}96%,100%{transform:${z}}}`).join('')
  + P.NARROW('svg.f3p .f3-lb text,.pic svg.f3p .f3-lb text{font-size:24px}')   /* this picture is the tallest, so it is scaled down most */
  + '@keyframes f3lb{0%,34%{opacity:0}40%,67%{opacity:1}72%,100%{opacity:0}}';
/* the readings show only while they are true: with the jack pressed */
const hook = (gd, ga) => svg(440, 304, `The end of the engine’s fan shaft in its bearing, held up by two struts. A jack presses it straight down with ${F.A.PUSH} kilonewtons. The shaft moves ${F.down[1]} micrometres down and also ${F.down[0]} micrometres across. The movement is drawn far larger than life.`,
  `${G(rig, 0, 0)}<g class="f3-lb">${G(T(116, 48, `${F.A.PUSH} kN`, 'n b', 'end', by('jack')), 0, 1)}${G(T(...gd, `${F.down[1]} µm down`, 'n b', 'middle', by('gauge-down')), 0, 2)}${G(T(ga[0], ga[1], `${F.down[0]} µm across`, 'n b', ga[2], by('gauge-across')), 0, 3)}</g>`, { defs: DEFS, css: CSS });
P.hook = hook([190, 292], [354, 218, 'middle']);
/* Watch on a phone (lesson.js picNarrow): the picture is drawn small there and its words are not, so they stand in the free space beside and below it */
P.hookN = hook([190, 304], [378, 164, 'start']);

/* the guess, and its answer: the two pushes and movements as arrows */
P.guess = svg(440, 230, 'The push points straight down. The movement points down and a little across. Why?',
  G(A(110, 40, [0, 120], 'v pu') + T(110, 192, 'push', 'n', 'middle'), 0, 0) + G(A(300, 40, [48, 120], 'v mv') + L(300, 40, 300, 160) + T(300, 192, 'movement', 'n', 'middle'), 0, 1)
  + now(T(372, 100, '?', 'n b')) + done(T(220, 222, 'one strut is softer', 'n b', 'middle')), { done: 'The push points straight down and the movement leans across, because one strut is softer than the other.' });

/* the answer to the hook: the push along the soft strut. The same rig, simplified: struts as lines, two arrows on one line */
/* both struts at 45°; the soft one is a coil along its own line, from the bearing (210, 110) to the floor (330, 230) */
const coil = Array.from({ length: 14 }, (_, i) => { const u = i < 1 ? 24 : i > 12 ? 170 : 34 + (i - 1) * 11.2, w = i < 1 || i > 12 ? 0 : i % 2 ? 11 : -11; return `${i ? 'L' : 'M'}${P.r1(210 + (u + w) * Math.SQRT1_2)} ${P.r1(110 + (u - w) * Math.SQRT1_2)}`; }).join('');
P.fix = svg(440, 280, 'The jack now pushes at 45 degrees, along the soft strut. The movement points along the same line.',
  `${L(210, 110, 90, 230, 'ax', ' style="stroke-width:12"')}<path d="${coil}" class="cv"/>${L(70, 236, 350, 236, 'ax')}<circle cx="210" cy="110" r="24" class="box"/>`
  + G(A(122, 22, [66, 66], 'v pu') + T(112, 50, 'push', 'n', 'end'), 0, 0) + G(A(244, 108, [76, 76], 'v mv') + T(304, 134, 'movement', 'n'), 1, 1)
  + G(T(210, 268, `${F.sup.big} µm for each kN`, 'n b', 'middle'), 2, 2));
/* the end card: the two arrows on one line */
P.end = svg(330, 190, 'The push and the movement on one line: the support does not turn this push.',
  G(A(40, 30, [54, 54], 'v pu') + T(88, 44, 'push', 'n'), 0, 0) + G(A(110, 100, [66, 66], 'v mv') + T(172, 128, 'movement', 'n'), 1, 1));
})();
