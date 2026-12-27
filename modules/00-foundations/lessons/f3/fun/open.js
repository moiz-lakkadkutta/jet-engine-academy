/* f3 · the opening: an airliner that points one way and flies another. The player is kit/fun/open.js; here are the words, the times, the drawings and
   the card. The landing is Hamburg, 1 March 2008. Every fact is from the official report; brief.md ("The opening") gives its page. The opening names
   no airline, no crew and no cause. Gold is where a thing points or is pushed, green-blue is where it goes, as in the lesson (fun/look.css). */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), F = window.F3;
/* an arrow from (x, y) by (dx, dy), with a head of its own */
const arrow = (x, y, dx, dy, c, w = 9) => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, h = w * 2.4, p = (u, v) => `${r1(x + ux * u - uy * v)} ${r1(y + uy * u + ux * v)}`;
  return `<path d="M${p(0, -w / 2)}L${p(n - h, -w / 2)}L${p(n - h, -w * 1.25)}L${p(n, 0)}L${p(n - h, w * 1.25)}L${p(n - h, w / 2)}L${p(0, w / 2)}Z" fill="var(--jo-${c})" stroke="var(--jo-top)" stroke-width="2"/>`; };
/* rain, driven by the wind: short strokes that run along it */
const rain = (dx, dy, n = 26) => `<g class="rain" style="--dx:${dx}px;--dy:${dy}px" stroke="var(--jo-metal-1)" stroke-width="2" stroke-linecap="round" opacity=".45">${Array.from({ length: n }, (_, i) => { const x = (i * 83 + 20) % 560 - 60, y = (i * 47 + 9) % 420 - 60; return `<path d="M${x} ${y}l${r1(dx * .16)} ${r1(dy * .16)}"/>`; }).join('')}</g>`;
const cloud = (x, y, k, c, o) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-70 22C-92 20-92-6-68-8C-66-30-34-36-22-20C-10-40 26-36 30-14C54-20 74-2 62 14C60 22 50 24 42 22Z" fill="var(--jo-${c})" opacity="${o}"/>`;
const SKY = `${cloud(60, 44, 1.5, 'metal-3', .75)}${cloud(330, 34, 1.7, 'metal-3', .65)}${cloud(200, 76, 1.2, 'metal-2', .3)}${cloud(-120, 60, 1.7, 'metal-3', .6)}${cloud(520, 70, 1.7, 'metal-3', .6)}`;

/* --- 1 · from behind: the runway ahead in the rain, the airliner over it. The two engines, the tail fin and the wheels of a twin-engined airliner; simple shapes, not to scale --- */
const HOR = 196, engine = x => `<circle cx="${x}" cy="12" r="12" fill="var(--jo-metal-3)"/><circle cx="${x}" cy="12" r="8" fill="var(--jo-hot)" opacity=".85"/><circle cx="${x}" cy="12" r="3.500" fill="var(--jo-top)"/>`;
const wheel = x => `<path d="M${x} 10V30" stroke="var(--jo-metal-2)" stroke-width="4"/><rect x="${x - 7}" y="24" width="14" height="12" rx="4" fill="var(--jo-top)" stroke="var(--jo-metal-2)" stroke-width="1.500"/>`;
const half = s => `<g transform="scale(${s} 1)"><path d="M12 0L148-17L150-34L153-33L153-13L13 11Z" fill="url(#jo-wg)"/><path d="M6-14L54-20V-16L7-7Z" fill="url(#jo-wg)"/></g>`;
const PLANE = `${wheel(-22)}${wheel(22)}${engine(-52)}${engine(52)}${half(1)}${half(-1)}<path d="M-3.500-14L-1.500-70H1.500L3.500-14Z" fill="var(--jo-tail)"/><circle r="16" fill="url(#jo-bd)"/><circle r="4" cy="-1" fill="var(--jo-metal-3)"/><circle class="port" cx="-151" cy="-24" r="3.500" fill="var(--jo-port)"/><circle class="star" cx="151" cy="-24" r="3.500" fill="var(--jo-ok)"/>`;
const lamps = [0, 1, 2, 3, 4, 5].map(i => { const k = i / 5, y = HOR + 6 + 138 * k * k, w = 20 + 207 * k * k; return [-1, 1].map(s => `<circle class="lamp" style="--i:${i}" cx="${r1(200 + s * w)}" cy="${r1(y)}" r="${r1(1.8 + 2.4 * k)}"/>`).join(''); }).join('');
const field = n => `<g class="hz"><path d="M-900 ${HOR}H1300V900H-900Z" fill="url(#jo-gr${n})"/></g><path class="rw" d="M190 ${HOR}H210L1092 784H-692Z" fill="var(--jo-top)"/><g fill="var(--jo-text)">${[[204, 2, 8], [224, 3, 14], [258, 5, 24], [300, 8, 34]].map(([y, w, h]) => `<path d="M${200 - w / 2} ${y}h${w}l${r1(w * .2)} ${h}h${-r1(w * 1.4)}Z" opacity=".8"/>`).join('')}</g><g fill="var(--jo-sun)">${lamps}</g>`;
const defs = n => `<defs>${lin('gr' + n, [[0, 'metal-4'], [1, 'top']])}${lin('wg', [[0, 'metal-3'], [1, 'metal-1']], ACROSS)}${rad('bd', [[0, 'metal-1'], [.7, 'metal-2'], [1, 'metal-3']])}</defs>`;
const COME = svg('come', 'An airliner from behind, coming in to land in rain and wind. The runway lies ahead.', `${defs(1)}${SKY}${field(1)}<g class="fly"><g class="shake">${PLANE}</g></g>
${rain(-90, 60)}<g class="o-on k-tip"><circle class="glow" cx="101" cy="273" r="17" fill="none" stroke="var(--jo-sun)" stroke-width="4"/><text x="101" y="316" text-anchor="middle">wingtip</text></g>`);
const LAND = svg('land', 'The airliner from behind, on another runway, level, with its wheels on the ground.', `${defs(2)}${cloud(70, 40, 1.4, 'metal-3', .5)}${cloud(338, 58, 1.2, 'metal-3', .45)}${field(2)}<g transform="translate(200 232)"><g class="roll">${PLANE}</g></g><g class="hz">${rain(-50, 70, 10)}</g>`);

/* --- 2 · from above: the nose points into the wind, and the airliner flies along the runway's line. The angle is drawn larger than it was --- */
const TILT = 24, D = Math.PI / 180, TOPV = `<g fill="url(#jo-tp)" stroke="var(--jo-top)" stroke-width="1"><path d="M7-18L86 26V36L7 16Z"/><path d="M-7-18L-86 26V36L-7 16Z"/><path d="M5 54L33 68V75L4 67Z"/><path d="M-5 54L-33 68V75L-4 67Z"/></g><g fill="var(--jo-metal-3)"><rect x="25" y="-18" width="13" height="24" rx="6"/><rect x="-38" y="-18" width="13" height="24" rx="6"/></g>
<path d="M0-82C8-77 10-64 10-52V46C10 58 4 72 0 80C-4 72-10 58-10 46V-52C-10-64-8-77 0-82Z" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width="1"/><path d="M-6-68Q0-75 6-68L5-63H-5Z" fill="var(--jo-top)"/><path d="M-2 48H2L1 80H-1Z" fill="var(--jo-tail)"/>`;
const ABOVE = svg('above', 'The airliner from above. The wind blows from the front right. The nose points to the right, into the wind. The airliner flies straight along the line of the runway.',
  `<defs>${lin('tp', [[0, 'metal-1'], [1, 'metal-2']])}</defs><g class="hz"><path d="M-900-300H1300V900H-900Z" fill="var(--jo-metal-4)" opacity=".55"/></g>
<g class="under"><path d="M172-420H228V60H172Z" fill="var(--jo-top)"/><g fill="var(--jo-text)" opacity=".85">${[-52, -44, -36, 28, 36, 44].map(x => `<path d="M${200 + x * .5 - 2} 26h4v26h-4Z"/>`).join('')}${[-10, -60, -110, -160, -210, -260].map(y => `<path d="M198 ${y}h4v26h-4Z"/>`).join('')}</g><path d="M200 66V344" stroke="var(--jo-text)" stroke-width="2" stroke-dasharray="4 14" opacity=".6"/></g>
${rain(-120, 70, 22)}<g transform="translate(200 226)"><g class="shake"><g transform="rotate(${TILT})">${TOPV}</g></g></g>
<g class="o-on k-nose">${arrow(200 + 84 * Math.sin(TILT * D), 226 - 84 * Math.cos(TILT * D), 96 * Math.sin(TILT * D), -96 * Math.cos(TILT * D), 'push')}<text x="288" y="82">its nose</text><text x="288" y="104">points here</text></g>
<g class="o-on k-goes">${arrow(200, 128, 0, -112, 'move')}<text x="184" y="66" text-anchor="end">it flies</text><text x="184" y="88" text-anchor="end">this way</text></g>
<g class="o-on k-wind">${arrow(372, 158, -62, 36, 'metal-1', 7)}<text x="350" y="222" text-anchor="middle">wind</text></g>`);

/* --- 3 · our own engine: the course's 3D engine, drawn once by lessons/f2/fun/engine-picture.mjs; below it the end of its shaft in the test: one strut
   is stiff, one is soft. Pushed straight down it goes down and to the side; pushed along the soft strut it follows. The movement is drawn far larger than life --- */
const E = window.F3_ENGINE, EW = 300, EH = r1(EW * E.h / E.w), CX = 200, CY = 262, FL = 332;
const coil = `M${CX + 14} ${CY + 14}L${CX + 20} ${CY + 20}${[[33, 21], [25, 37], [45, 33], [37, 49], [57, 45], [49, 61]].map(([a, b]) => `L${CX + a} ${CY + b}`).join('')}L${CX + 59} ${CY + 59}L${CX + 68} ${FL - 2}`;
const air = (x, y, c, k, i, w) => `<g class="${c}" style="--i:${i}"><path d="M${x} ${y}l${w} ${r1(-w * .22)}" stroke="var(--jo-${k})" stroke-width="3.500" stroke-linecap="round"/></g>`;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open. Below it the end of its shaft stands in a bearing on two struts, one stiff and one soft. Pushed straight down, the shaft moves down and to the side. Pushed along the soft strut, it moves the same way as the push.',
  `<image href="${E.src}" x="50" y="0" width="${EW}" height="${EH}"/>${air(44, 104, 'in', 'cool', 0, 30)}${air(56, 134, 'in', 'cool', 1, 34)}${air(286, 62, 'out', 'white-hot', 0, 30)}${air(286, 92, 'out', 'cool', 1, 30)}<text x="336" y="30" text-anchor="middle" style="font-size:20px">ESN 011</text>
<path d="M104 ${FL}H296" stroke="var(--jo-metal-2)" stroke-width="7" stroke-linecap="round"/><path d="M${CX - 14} ${CY + 14}L${CX - 68} ${FL - 2}" stroke="var(--jo-metal-3)" stroke-width="17"/><path d="M${CX - 14} ${CY + 14}L${CX - 68} ${FL - 2}" stroke="var(--jo-metal-1)" stroke-width="9"/><path d="${coil}" fill="none" stroke="var(--jo-metal-1)" stroke-width="4" stroke-linejoin="round"/>
<g class="brg"><rect x="${CX - 25}" y="${CY - 25}" width="50" height="50" rx="8" fill="var(--jo-metal-4)" stroke="var(--jo-metal-2)" stroke-width="3"/><circle cx="${CX}" cy="${CY}" r="16" fill="var(--jo-metal-2)"/><circle cx="${CX}" cy="${CY}" r="5" fill="var(--jo-top)"/></g>
<g class="ps">${arrow(CX, CY - 66, 0, 38, 'push', 10)}</g><g class="k-old"><g class="o-on k-push"><text x="${CX - 24}" y="${CY - 40}" text-anchor="end">push</text></g><g class="o-on k-side">${arrow(CX, CY, 1.2 * F.down[0], 1.2 * F.down[1], 'move', 8)}<text x="${CX + 84}" y="${CY + 8}">moves</text></g></g>
<g class="o-on k-same">${arrow(CX, CY, 50, 50, 'move', 8)}<text x="${CX + 84}" y="${CY + 8}">same way!</text></g>`);

const LINES = [
  { t: 0, scene: 'come', say: 'This really happened: a storm in Hamburg. An airliner comes in to land.' },
  { t: 5.84, scene: 'above', say: 'Its nose points one way. But it flies another way.', moves: { nose: 0.18, wind: 0.9, goes: 2.05 } },
  { t: 9.93, scene: 'come', say: 'One wingtip touches the runway. The crew climbs away.', moves: { low: 0, tip: 0.82, up: 2.43 } },
  { t: 14.08, scene: 'land', say: 'They land on another runway. Nobody was hurt.' },
  { t: 17.9, scene: 'above', say: 'So pointing and going... can be two different arrows.' },
  { t: 21.82, scene: 'esn', say: 'Push our engine’s shaft down, and it moves to the side, too!', moves: { push: 0, side: 1.93 } },
  { t: 25.7, scene: 'esn', say: 'Let’s learn to read arrows... and find the push the shaft follows.', moves: { same: 2.86 } }];

const CSS = `.jo{--jo-push:var(--fun-fuel,#ffc02e);--jo-move:var(--fun-flow,#5fd6c0);--jo-back:linear-gradient(var(--jo-top),color-mix(in srgb,var(--jo-metal-3) 60%,var(--jo-top)) 46%,var(--jo-top))}
.jo .rain path{animation:f3o-rain .7s linear infinite}.jo .shake{animation:f3o-shake .9s ease-in-out infinite alternate}.jo .roll{animation:f3o-roll .3s linear infinite alternate}.jo .lamp{animation:f3o-lamp 1.5s ease-in-out infinite;animation-delay:calc(var(--i)*-.25s)}.jo .under{animation:f3o-under 9s linear infinite alternate}
.jo .fly{transform:translate(200px,128px) scale(.8);transition:transform 1s ease-in}.m-low .fly{transform:translate(200px,254px) rotate(-20deg) scale(.66)}.m-up .fly{transform:translate(200px,96px) scale(.56);transition:transform 1.7s ease-in-out}.m-up .k-tip{opacity:0!important}
.jo .brg{transition:transform .9s ease-in-out}.m-side .brg{transform:translate(4.8px,12px)}.m-same .brg{transform:translate(11px,11px)}.jo .ps{transform-origin:${CX}px ${CY}px;transition:transform .9s ease-in-out}.m-same .ps{transform:rotate(-45deg)}.jo .k-old{transition:opacity .3s}.m-same .k-old{opacity:0}
@keyframes f3o-rain{to{transform:translate(var(--dx),var(--dy))}}@keyframes f3o-shake{from{transform:translateY(-2px) rotate(-1deg)}to{transform:translateY(3px) rotate(1.200deg)}}@keyframes f3o-roll{to{transform:translateY(1px)}}@keyframes f3o-lamp{0%,100%{opacity:.6}50%{opacity:1}}@keyframes f3o-under{to{transform:translateY(26px)}}`;

window.JetOpen.make({ id: 'f3', lines: LINES, end: 29.21, css: CSS, voice: () => window.F3_OPEN_VOICE,
  safe: { from: 2, to: 3, text: 'Nobody was hurt.' },
  scenes: { come: COME, above: ABOVE, land: LAND, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can split and add arrows, find the wind that a moving blade feels, put a push through a matrix, and find a push that a support does not turn.' } });
})();
