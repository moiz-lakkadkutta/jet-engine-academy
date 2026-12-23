/* c4 pictures · P.hook (steps 1 and 2): the flight's fuel. An airliner seen from the front, its wing tanks cut open. The fuel
   feeds the two engines, so its level falls through the flight, and the bar below, the same fuel, runs out from 0 to 8 hours.
   The bar is to scale: the 1 % slice that shows after the guess is 1 % of its length. The aircraft is not to scale.
   The bracket over the bar spans its whole length: that is what the tonnes name, however much is left. In the Watch the loop starts with
   the bar, so the tanks are full until the voice gives the number.
   One 12 s loop: full, 8 hours of burning, a pause, refuelling. The tanks keep a reserve; the bar is the cruise fuel alone.
   Reduced motion: the same picture, still, part way through the flight.
   One layout for every screen; where its own column is narrow (a phone, and the Review column of a desktop, 284 to 400 px) the labels
   are larger. The column decides, by a container query, never the window. */
(function () {
'use strict';
const C = window.C4, P = window.C4P, { cue, txt, svg, f, INK, STAGE } = P;
const mix = k => `color-mix(in srgb,${INK} ${k}%,${STAGE})`, stop = (o, k) => `<stop offset="${o}" style="stop-color:${mix(k)}"/>`;
/* a label beside the fuel bar: data-by names the bar, so the player leaves the label where it is (layout.mjs L10) */
const by = (...a) => txt(...a).replace('<text ', '<text data-by="fuel bar" ');
/* the 1 % slice lies on the bar in the bar's own colour: a line of the stage's colour marks its left side */
const edge = (x, y, h, w) => `<path d="M${x} ${y}v${h}" style="fill:none;stroke:${STAGE};stroke-width:${w}"/>`;
const CX = 240, BX = 20, BW = 440, BY = 286, BH = 26;
/* the right wing: distance u from the centre line; the left wing is its mirror */
const yc = u => 140 - (u - 40) * .24, hh = u => 21 - (u - 40) * .085;
const wing = `M30 ${yc(30) - hh(30)}L222 ${(yc(222) - hh(222)).toFixed(1)}Q230 ${yc(228).toFixed(1)} 222 ${(yc(222) + hh(222)).toFixed(1)}L30 ${yc(30) + hh(30)}Z`;
const tk = (u, s) => `${u} ${(yc(u) + s * (hh(u) - 5)).toFixed(1)}`, tank = `M52 ${tk(52, -1).split(' ')[1]}L${tk(204, -1)}L${tk(204, 1)}L${tk(52, 1)}Z`;
const top = yc(204) - hh(204) + 5, low = yc(52) + hh(52) - 5, FALL = (low - top) * .84;
const half = `<path d="M30 92L112 78L114 82L30 104Z" fill="url(#c4h-wing)"/><path d="${wing}" fill="url(#c4h-wing)"/><path d="${tank}" style="fill:${mix(5)}"/><g clip-path="url(#c4h-tank)"><g class="lev"><rect x="40" y="${top.toFixed(1)}" width="180" height="90" style="fill:${mix(88)}"/><rect x="40" y="${top.toFixed(1)}" width="180" height="2.5" style="fill:${INK}"/></g>${[82, 112, 142, 172].map(u => `<path d="M${u} 80V170" style="stroke:${mix(34)};stroke-width:2.5"/>`).join('')}</g><path d="${tank}" style="fill:none;stroke:${mix(62)};stroke-width:1.6"/><path d="M96 148L124 142L122 160L98 160Z" fill="url(#c4h-body)"/>`;
const blades = Array.from({ length: 18 }, (_, i) => `<path d="M7 -2.6Q18 -7.500 29.500 -3.500L30 2.600Q18 .5 7 2.600Z" transform="rotate(${i * 20})" fill="url(#c4h-blade)" style="stroke:${mix(8)};stroke-width:.9"/>`).join('');
const engine = x => `<g transform="translate(${x} 188)"><circle r="39" fill="url(#c4h-body)"/><circle r="32.500" style="fill:${mix(4)}"/><g class="turn">${blades}<circle r="9" fill="url(#c4h-body)"/><path d="M0 -6.500A6.500 6.500 0 0 1 5 4" style="fill:none;stroke:${mix(12)};stroke-width:2.2;stroke-linecap:round"/></g><circle r="35.500" style="fill:none;stroke:${mix(92)};stroke-width:3"/><path d="M-29 -20A35.500 35.500 0 0 1 -6 -35" style="fill:none;stroke:${INK};stroke-width:3.500;stroke-linecap:round"/></g>`;
const pane = (x, w, s) => `<path d="M${x} 104L${x + w} 104L${x + w + s} 117L${x + s * .3} 117Z" style="fill:${mix(6)}"/>`;
const plane = `<path d="M${CX - 3} 76L${CX - 2} 12Q${CX} 8 ${CX + 2} 12L${CX + 3} 76Z" fill="url(#c4h-body)"/><g transform="translate(${CX} 0)">${half}</g><g transform="translate(${CX} 0) scale(-1 1)">${half}</g>
  ${engine(CX - 110)}${engine(CX + 110)}<circle cx="${CX}" cy="122" r="49" fill="url(#c4h-fus)"/>${pane(CX - 27, 12, -3)}${pane(CX - 12, 11, 0)}${pane(CX + 1, 11, 0)}${pane(CX + 15, 12, 3)}`;
const defs = `<clipPath id="c4h-tank"><path d="${tank}"/></clipPath><linearGradient id="c4h-wing" x1="0" x2="0" y1="0" y2="1">${stop(0, 78)}${stop(.5, 46)}${stop(1, 22)}</linearGradient><linearGradient id="c4h-body" x1="0" x2="1" y1="0" y2="1">${stop(0, 88)}${stop(.5, 50)}${stop(1, 20)}</linearGradient><linearGradient id="c4h-blade" x1="0" x2="0" y1="0" y2="1">${stop(0, 78)}${stop(1, 26)}</linearGradient><radialGradient id="c4h-fus" cx=".36" cy=".3" r=".78">${stop(0, 96)}${stop(.45, 66)}${stop(1, 22)}</radialGradient>`;
const css = `:is(.pic,.u-fig):has(> svg .c4hk){container:c4-hook/inline-size}@container c4-hook (max-width:420px){svg.c4.c4 .c4hk text,svg.c4.c4 .c4hk text.b{font-size:28px}svg.c4.c4 .c4hk .hr{transform:translateY(5px)}}
svg.c4.c4 .lev{transform:translateY(${(FALL * .4).toFixed(1)}px)}svg.c4.c4 .left{transform-origin:${BX + BW}px 0;transform:scaleX(.6)}
@media (prefers-reduced-motion:no-preference){svg.c4.c4:has([data-at="1"]:not(.at)) :is(.lev,.left){animation:none!important;transform:none}svg.c4.c4 .turn{animation:c4turn 3.6s linear infinite}svg.c4.c4 .lev{animation:c4lev 12s linear infinite}svg.c4.c4 .left{animation:c4left 12s linear infinite}}
@keyframes c4turn{to{transform:rotate(360deg)}}
@keyframes c4lev{0%,5%{transform:none}78%,83%{transform:translateY(${FALL.toFixed(1)}px);animation-timing-function:ease-in-out}97%,100%{transform:none}}
@keyframes c4left{0%,5%{transform:none}78%,83%{transform:scaleX(0);animation-timing-function:ease-in-out}97%,100%{transform:none}}`;
const LABEL = `An airliner from the front, with its wing tanks cut open. Over ${f(C.A.HOURS)} hours at cruise its two engines burn about ${f(C.t)} tonnes, and the level in the tanks falls. A bar below shows the same fuel running out.`,
  DONE = `The same aircraft and bar. One percent of the fuel, ${f(C.save)} kilograms, is marked as a thin slice at the end of the bar.`;
P.hook = svg(480, 348, LABEL,
  `<g class="c4hk">${cue(0, `<g data-obj="aircraft">${plane}</g>`)}
  ${cue(1, `${by(BX, BY - 17, `${f(C.t)} tonnes of fuel`, 'b')}<path class="ln2" d="M${BX} ${BY - 5}V${BY - 10}H${BX + BW}V${BY - 5}"/><rect data-obj="fuel bar" x="${BX}" y="${BY}" width="${BW}" height="${BH}" class="soft"/><rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" class="solid left"/><rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" class="ln2"/><g class="hr">${by(BX, BY + 52, '0 h', 'k')}${by(BX + BW, BY + 52, `${f(C.A.HOURS)} h`, 'k', 'end')}</g>`)}
  ${cue(2, `<g class="q0">${by(BX + BW, BY - 17, '1 % less = ?', 'b', 'end')}</g><g class="q1"><rect x="${(BX + BW * .99).toFixed(1)}" y="${BY - 5}" width="${(BW / 100).toFixed(1)}" height="${BH + 10}" class="solid"/>${edge((BX + BW * .99).toFixed(1), BY, BH, 2)}${by(BX + BW, BY - 17, `1 % = ${f(C.save)} kg`, 'b', 'end')}</g>`)}</g>`,
  { defs, css, done: DONE });
/* the Watch on a short phone or a turned one (common.js `short`): the same picture with a smaller aircraft */
const BR = `x="0" y="77" width="280" height="10"`;
P.hookShort = P.short(105, LABEL,
  `${cue(0, `<g transform="translate(87.2 -2) scale(.22)" data-obj="aircraft">${plane}</g>`)}
  ${cue(1, `${by(0, 69, `${f(C.t)} tonnes of fuel`, 'b')}<path class="ln2" d="M0 75.5V73H280V75.5"/><rect data-obj="fuel bar" ${BR} class="soft"/><rect ${BR} class="solid left" style="transform-origin:280px 0"/><rect ${BR} class="ln2"/>${by(0, 102, '0 h', 'k')}${by(280, 102, `${f(C.A.HOURS)} h`, 'k', 'end')}`)}
  ${cue(2, `<g class="q0">${by(280, 69, '1 % less = ?', 'b', 'end')}</g><g class="q1"><rect x="277.2" y="76" width="2.8" height="13" class="solid"/>${edge(277.2, 77, 10, .9)}${by(280, 69, `1 % = ${f(C.save)} kg`, 'b', 'end')}</g>`)}`,
  { defs, css, done: DONE });
})();
