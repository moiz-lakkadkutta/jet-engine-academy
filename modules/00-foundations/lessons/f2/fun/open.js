/* f2 · the opening: two dials that disagree. The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   The flight is Air Transat 236, 24 August 2001. Every fact and every number on the drawings is from the official report; brief.md ("The opening") gives page and time.
   They are that aircraft's numbers: none of them is used in the lesson's sums, and none of ESN 011's stands beside them. */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1);
/* fuel on board (tonnes), minutes after the leak began at 04:38 UTC: the report's table, page 20 */
const FUEL = [[-30, 26.2], [0, 23.7], [18, 21.8], [20, 21.4], [33, 18.7], [52, 13.2], [55, 12.3]], T0 = FUEL[1][1], T1 = FUEL.at(-1)[1], MIN = FUEL.at(-1)[0];

/* --- 1 · night over the Atlantic. No moon and no cloud: "clear of cloud, in dark, night-time conditions" --- */
const STARS = Array.from({ length: 46 }, (_, i) => { const x = (i * 97 + 31) % 560 - 80, y = (i * 61 + 17) % 232 - 30; return `<circle${i % 5 ? '' : ' class="glow"'} cx="${x}" cy="${y}" r="${[1, 1.4, .9, 1.8][i % 4]}" opacity="${[.55, .8, .45, .9][i % 4]}"/>`; }).join('');
const stars = `<g fill="var(--jo-text)">${STARS}</g>`;
const sea = y => `<g class="hz"><path d="M-900 ${y}H1300V${y + 700}H-900Z" fill="url(#jo-sea)"/><path d="M-900 ${y}H1300" stroke="var(--jo-metal-3)" stroke-width="1.5" opacity=".7"/></g>`;
const glints = [[268, 40, 0], [284, 110, 1], [301, 60, 2], [321, 150, 3]].map(([y, d, i]) => `<path class="run" style="--i:${i};animation-duration:${9 - i * 1.6}s" d="M-60 ${y}H460" stroke="var(--jo-metal-3)" stroke-width="2" stroke-linecap="round" stroke-dasharray="${18 + i * 8} ${242 - i * 8}" stroke-dashoffset="${d}" opacity=".6"/>`).join('');
const windows = Array.from({ length: 31 }, (_, i) => i % 10 === 9 ? '' : `<rect x="${-92 + i * 6.6}" y="-7" width="3.4" height="4.6" rx="1.4"/>`).join('');
const NIGHT = svg('night', 'A big airliner from the side, high over a dark sea at night. Its cabin windows are lit.',
  `<defs>${lin('sea', [[0, 'metal-4'], [.5, 'top']])}${lin('sk', [[0, 'metal-1'], [.45, 'metal-2'], [1, 'metal-3']])}${lin('nw', [[0, 'metal-2'], [1, 'metal-3']], ACROSS)}${lin('ex', [[0, 'sun', 0], [1, 'sun', .75]], ACROSS)}</defs>${stars}${sea(256)}<g class="hz">${glints}</g>
<g transform="translate(200 158)"><g class="bob"><path d="M-92-2L-128 4L-118 6L-74 3Z" fill="var(--jo-metal-3)"/><path d="M12-10L-16-38L-23-38L-14-10Z" fill="var(--jo-metal-3)"/>
<path d="M-100-13L-140-60H-160L-146-12Z" fill="var(--jo-tail)"/><path d="M-152-11C-128-15-108-16-84-16H112C134-16 150-7 156 3C150 12 134 16 112 16H-62C-100 15-128 3-152-6Z" fill="url(#jo-sk)"/><path d="M128-12C138-9 145-5 149-1L132-2Z" fill="var(--jo-top)"/>
<g fill="var(--jo-sun)">${windows}</g><path class="glow" d="M-92 38H-2V48H-92Z" fill="url(#jo-ex)"/><path d="M-4 33C8 30 26 30 38 32C42 38 42 48 38 54C26 56 8 55-4 51Z" fill="var(--jo-tail)"/><path d="M34 32C40 38 40 48 34 54C39 55 43 49 43 43C43 37 39 31 34 32Z" fill="var(--jo-metal-1)"/>
<path d="M46 8L-46 46L-66 46L-16 8Z" fill="url(#jo-nw)"/><circle class="glow" cx="-58" cy="45" r="3" fill="var(--jo-ok)"/></g></g>
<text class="o-on k-high" x="200" y="66" text-anchor="middle" style="font-size:20px">39,000 ft</text><text class="o-on k-people" x="200" y="248" text-anchor="middle" style="font-size:20px">306 people on board</text>`);

/* --- 2 · the two dials. The flow needle stays where it was; the tank needle falls. Then each draws its own line --- */
const ANG = v => -120 + 240 * v, at = (x, y, r, a) => { const q = (a - 90) * Math.PI / 180; return `${r1(x + r * Math.cos(q))} ${r1(y + r * Math.sin(q))}`; };
const arc = (x, y, r, a, b) => `M${at(x, y, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(x, y, r, b)}`;
const X1 = 98, X2 = 302, Y = 106, R = 84, FULL = 30;   // the tank's scale runs from 0 to 30 tonnes
const face = (x, t) => `<circle cx="${x}" cy="${Y}" r="${R}" fill="url(#jo-rim)"/><circle cx="${x}" cy="${Y}" r="${R - 6}" fill="var(--jo-top)"/><path d="${arc(x, Y, R - 13, -120, 120)}" fill="none" stroke="var(--jo-metal-3)" stroke-width="3"/>${[0, 1 / 6, 1 / 3, .5, 2 / 3, 5 / 6, 1].map(v => `<path d="M${at(x, Y, R - 12, ANG(v))}L${at(x, Y, R - (Math.round(v * 6) % 2 ? 18 : 23), ANG(v))}" stroke="var(--jo-text)" stroke-width="2.5"/>`).join('')}<text x="${x}" y="${Y + 59}" text-anchor="middle">${t}</text>`;
const needle = (x, a, c) => `<g class="nd ${c}" style="--a:${r1(a)}deg;transform-origin:${x}px ${Y}px"><path d="M${x - 4} ${Y + 12}L${x - 1.5} ${Y - 62}H${x + 1.5}L${x + 4} ${Y + 12}Z" fill="var(--jo-${c === 'tk' ? 'fuel' : 'flow'})"/></g><circle cx="${x}" cy="${Y}" r="8" fill="var(--jo-metal-1)"/>`;
const gx = (x0, m) => r1(x0 + (m + 30) * 160 / 85), gy = v => r1(326 - v * 2.6), box = x0 => `<path d="M${x0} 252V326H${x0 + 166}" fill="none" stroke="var(--jo-metal-2)" stroke-width="2" stroke-linecap="round"/>`;
const DIALS = svg('dials', `Two dials. The first is the fuel flow: its needle does not move. The second is the fuel in the tanks: in ${MIN} minutes it falls from ${T0} to ${T1} tonnes. Then each dial draws its line: the flow stays level, the tank bends down.`,
  `<defs>${lin('rim', [[0, 'metal-1'], [.5, 'metal-3'], [1, 'metal-2']])}</defs>${face(X1, 'flow')}${face(X2, 'tanks')}
<path d="${arc(X1, Y, R - 13, -14, 34)}" fill="none" stroke="var(--jo-flow)" stroke-width="7"/>${needle(X1, 10, 'steady')}${needle(X2, ANG(T0 / FULL), 'tk')}
<text x="${X1}" y="218" text-anchor="middle">as always</text><g class="k-was"><text x="${X2}" y="218" text-anchor="middle">${T0} tonnes</text></g><g class="o-on k-fall"><text x="${X2}" y="218" text-anchor="middle">${T1} tonnes</text><text class="k-min" x="${X2}" y="242" text-anchor="middle">${MIN} minutes later</text></g>
<g class="o-on k-q"><circle cx="200" cy="40" r="25" fill="var(--jo-paper)"/><text x="200" y="52" text-anchor="middle" class="w" style="font:400 36px var(--f-serif)">?</text></g>
<g class="o-on k-read">${box(17)}${box(221)}<path class="dr" pathLength="1" d="M${gx(20, -30)} 288H${gx(20, 55)}" fill="none" stroke="var(--jo-flow)" stroke-width="4" stroke-linecap="round"/><path class="dr" pathLength="1" d="M${FUEL.map(([m, v]) => `${gx(224, m)} ${gy(v)}`).join('L')}" fill="none" stroke="var(--jo-fuel)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`);

/* --- 3 · the glide: from behind, both engines dark, the island and its flashing runway lights ahead --- */
const lamp = (x, y, r, i) => `<circle class="lamp" style="--i:${i}" cx="${x}" cy="${y}" r="${r}"/>`;
const RUNWAY = [0, 1, 2, 3, 4].map(i => { const k = i / 4, y = 226 + 44 * k * k, w = 5 + 26 * k * k; return lamp(r1(200 - w), r1(y), r1(1.6 + 1.6 * k), i) + lamp(r1(200 + w), r1(y), r1(1.6 + 1.6 * k), i); }).join('');
const TOWN = [[62, 214], [78, 219], [93, 212], [110, 220], [128, 215], [141, 221], [262, 217], [276, 212], [293, 220], [308, 214], [327, 219], [343, 215], [104, 206], [286, 205]].map(([x, y], i) => `<circle${i % 3 ? '' : ' class="glow"'} cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.1}"/>`).join('');
const engine = x => `<path d="M${x - 3} 3H${x + 3}V13H${x - 3}Z" fill="var(--jo-metal-3)"/><circle cx="${x}" cy="19" r="12.5" fill="var(--jo-tail)"/><circle cx="${x}" cy="19" r="9" fill="var(--jo-top)"/><circle cx="${x}" cy="19" r="3" fill="var(--jo-metal-3)"/>`;
const half = s => `<g transform="scale(${s} 1)"><path d="M13 2L172-26L174-34L176-26L173-21L15 13Z" fill="url(#jo-nw2)"/><path d="M7-10L58-17L59-14L8-4Z" fill="url(#jo-nw2)"/></g>`;
const GLIDE = svg('glide', 'The airliner from behind, gliding down at night with both engines stopped. Ahead of it lies an island with the lights of a runway.',
  `<defs>${lin('nw2', [[0, 'metal-3'], [1, 'metal-1']], ACROSS)}${rad('bd', [[0, 'metal-1'], [.7, 'metal-2'], [1, 'metal-3']])}${rad('hl', [[0, 'sun', .5], [1, 'sun', 0]])}</defs>${stars}${sea(226)}<ellipse cx="200" cy="222" rx="190" ry="46" fill="url(#jo-hl)"/>
<path d="M22 228C52 222 70 208 100 205C130 196 150 182 184 186C214 180 250 196 284 202C318 206 344 222 380 228C340 246 300 268 262 282H138C100 268 60 246 22 228Z" fill="var(--jo-metal-4)"/><g fill="var(--jo-sun)">${TOWN}</g><g fill="var(--jo-text)">${RUNWAY}</g>
<g class="k-down"><g transform="translate(200 112)"><g class="bob">${engine(-54)}${engine(54)}${half(1)}${half(-1)}<path d="M-3.5-15L-1.5-78H1.5L3.5-15Z" fill="var(--jo-tail)"/><circle r="17" fill="url(#jo-bd)"/><circle r="4" cy="-1" fill="var(--jo-top)"/><circle cx="-175" cy="-28" r="3" fill="var(--jo-port)"/><circle cx="175" cy="-28" r="3" fill="var(--jo-ok)"/></g></g></g>
<g class="o-on k-off"><text x="106" y="181" text-anchor="middle">stopped</text><text x="294" y="181" text-anchor="middle">stopped</text></g>`);

/* --- 4 · our own engine: the course's 3D engine itself, drawn once by fun/engine-picture.mjs. Air moves over it; below it stand its own two dials: the tank,
   the pipe, the flow. No needles: nothing is read yet --- */
const mini = (x, t) => `<circle cx="${x}" cy="312" r="20" fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="4"/><path d="${arc(x, 312, 13, -120, 120)}" fill="none" stroke="var(--jo-${x < 200 ? 'fuel' : 'flow'})" stroke-width="3"/><text x="${x + (x < 200 ? -30 : 30)}" y="318" text-anchor="${x < 200 ? 'end' : 'start'}">${t}</text>`;
const air = (x, y, c, k, i, w) => `<g class="${c}" style="--i:${i}"><path d="M${x} ${y}l${w} ${r1(-w * .22)}" stroke="var(--jo-${k})" stroke-width="3.5" stroke-linecap="round"/></g>`;
const E = window.F2_ENGINE, EW = 396, EH = r1(EW * E.h / E.w);
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open: cold blue air goes into the wide intake and through the fan, most of it flows round the outside, and the core glows hot at the back. Below it a tank and a flow dial, joined by a pipe.',
  `<image href="${E.src}" x="2" y="4" width="${EW}" height="${EH}"/>
${air(6, 142, 'in', 'cool', 0, 34)}${air(20, 178, 'in', 'cool', 1, 40)}${air(16, 214, 'in', 'cool', 2, 34)}${air(306, 82, 'out', 'cool', 0, 34)}${air(304, 116, 'out', 'white-hot', 1, 36)}${air(304, 150, 'out', 'cool', 2, 34)}
<text x="318" y="36" text-anchor="middle" style="font-size:20px">ESN 011</text><text x="42" y="278" text-anchor="middle">cold in</text><text x="350" y="196" text-anchor="middle">hot out</text>
<path d="M154 312H266" stroke="var(--jo-metal-3)" stroke-width="10"/><path class="fuel" d="M154 312H266" stroke="var(--jo-fuel)" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 12"/>${mini(154, 'tank')}${mini(266, 'flow')}`);

/* the times are the recording's (fun/open-voice.js), so that a silent or a browser-read opening keeps the same pace */
const LINES = [
  { t: 0, scene: 'night', say: 'Picture this: the middle of the night, high over the Atlantic.', moves: { high: 2.36 } },
  { t: 4.14, scene: 'night', say: 'Three hundred and six people are on board.', moves: { people: 0 } },
  { t: 6.85, scene: 'dials', say: 'One dial says: the engines are drinking, same as always.' },
  { t: 10.5, scene: 'dials', say: 'The other dial says: the tank is emptying... far too fast.', moves: { fall: 2 } },
  { t: 15.5, scene: 'glide', say: 'Everyone lived.' },
  { t: 16.64, scene: 'glide', say: 'The plane glided to an island, with both engines silent.', moves: { down: .43, off: 1.96 } },
  { t: 20.68, scene: 'dials', say: 'But how can two dials disagree?', moves: { q: 1.2 } },
  { t: 23.19, scene: 'dials', say: 'Let’s learn to read them.', moves: { read: .5 } },
  { t: 24.5, scene: 'esn', say: 'And then... let’s catch it on our own engine.' }];

/* the flow and the fuel keep the colours they have in the lesson (fun/look.css) */
const CSS = `.jo{--jo-flow:var(--fun-flow,#5fd6c0);--jo-fuel:var(--fun-fuel,#ffc02e);--jo-back:linear-gradient(var(--jo-top),color-mix(in srgb,var(--jo-high) 55%,var(--jo-top)) 52%,var(--jo-top))}
.jo .run{animation:f2o-run 9s linear infinite}.jo .fuel{animation:f2o-fuel 1.4s linear infinite}.jo .lamp{animation:f2o-lamp 1.5s ease-in-out infinite;animation-delay:calc(var(--i)*-.3s)}
.jo .nd{transform:rotate(var(--a))}.jo .steady{animation:f2o-hum 1.1s ease-in-out infinite alternate}.jo .tk{transition:transform 2.4s cubic-bezier(.4,0,.3,1)}.m-fall .tk{--a:${r1(ANG(T1 / FULL))}deg!important}.m-fall .k-was{opacity:0}
.jo .k-down{transition:transform 3.4s ease-in-out}.m-down .k-down{transform:translateY(12px)}
.jo .dr{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.5s .2s ease-in-out}.m-read .dr{stroke-dashoffset:0}
@keyframes f2o-run{from{transform:translateX(0)}to{transform:translateX(-260px)}}@keyframes f2o-fuel{to{stroke-dashoffset:-38}}@keyframes f2o-lamp{0%,100%{opacity:.55}50%{opacity:1}}@keyframes f2o-hum{from{transform:rotate(calc(var(--a) - .7deg))}to{transform:rotate(calc(var(--a) + .7deg))}}`;

window.JetOpen.make({ id: 'f2', lines: LINES, end: 26.8, css: CSS, voice: () => window.F2_OPEN_VOICE,
  safe: { from: 3, to: 5, text: 'All 306 people lived.' },
  scenes: { night: NIGHT, dials: DIALS, glide: GLIDE, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can read how fast a tank empties at any moment, turn a flow into a total, put two rates together, write it all as formulas, and find the last safe minute to turn back.' } });
})();
