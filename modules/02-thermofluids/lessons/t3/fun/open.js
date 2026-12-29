/* t3 · the opening: too hot to take off. The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   Phoenix, 20 June 2017: 119 °F (48 °C), National Weather Service Phoenix, June 2017 climate data. Flights cancelled, and a longer runway needed that was not there:
   NOAA Climate.gov, "Hot temperatures roast the western United States" (2017). test/open.mjs quotes them. No airline and no aircraft type is named.
   Why heat matters is the lesson's question, so no word and no picture here says that hot air is thin. */
(function () {
'use strict';
const { lin, rad, svg, arrow, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* an airliner from the side, nose to the right; 0 is the ground under its main wheels */
const PLANE = `<g stroke-linejoin="round"><path d="M-104-37L-128-84H-111L-78-46Z" fill="var(--jo-tail)"/><path d="M-112-34C-86-46-60-48-20-48H72C92-48 108-40 114-30C108-22 92-18 72-18H-50C-80-18-100-26-112-34Z" fill="url(#jo-hull)"/><path d="M-98-31L-126-36L-120-41L-88-37Z" fill="var(--jo-metal-3)"/>
<g fill="var(--jo-top)">${many(17, i => `<rect x="${-58 + i * 8.4}" y="-39" width="4" height="5.500" rx="2"/>`)}<path d="M92-41L104-35L95-34L88-36Z"/></g><path d="M-108-30C-70-24 60-24 112-28" fill="none" stroke="var(--jo-tail)" stroke-width="2.500"/>
<path d="M28-26L-30-15L-44-15L-8-29Z" fill="var(--jo-metal-2)"/><rect x="-6" y="-19" width="34" height="14" rx="6.500" fill="var(--jo-metal-1)"/><path d="M22-18.500Q29-12 22-5.500" fill="none" stroke="var(--jo-top)" stroke-width="3"/>
<g stroke="var(--jo-metal-3)" stroke-width="3"><path d="M-18-18V-5M78-18V-5"/></g><g fill="var(--jo-top)" stroke="var(--jo-metal-3)" stroke-width="1.500"><circle cx="-22" cy="-5" r="5"/><circle cx="-12" cy="-5" r="5"/><circle cx="78" cy="-4.500" r="4.500"/></g></g>`;
const HULL = lin('hull', [[0, 'metal-1'], [.55, 'metal-1'], [1, 'metal-3']]);
const cactus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="var(--jo-leaf)" stroke-width="12" stroke-linecap="round"><path d="M0 0V-84M0-32H-20V-56M0-22H22V-64"/><path d="M-2-6V-82" stroke="var(--jo-leaf2)" stroke-width="2.500"/></g>`;
const ridge = (y, c, seed, h) => { let q = seed, d = `M-900 ${y}`; for (let x = -900; x <= 1300; x += 46) { q = q * 16807 % 2147483647; d += `L${x} ${r1(y - h * (.25 + .75 * q / 2147483647))}`; } return `<path d="${d}L1300 ${y}V1000H-900Z" fill="var(--jo-${c})"/>`; };
const land = `<rect x="-900" y="-700" width="2200" height="940" fill="url(#jo-noon)"/><circle cx="312" cy="52" r="120" fill="url(#jo-halo)"/><circle class="glow" cx="312" cy="52" r="25" fill="var(--jo-white)"/>${ridge(206, 'far', 71, 78)}${ridge(222, 'mid', 1234, 40)}<path d="M-900 222H1300V1000H-900Z" fill="url(#jo-sand)"/>`;
const strip = `<path d="M-900 252H1300V290H-900Z" fill="var(--jo-tar)"/><path d="M-900 271H1300" stroke="var(--jo-paper)" stroke-width="3" stroke-dasharray="34 26" opacity=".8"/>`;
const haze = (y, n) => many(n, i => `<path class="hz-w" style="--i:${i}" d="M-300 ${y - i * 9}q25-6 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="var(--jo-white)" stroke-width="2" opacity="${r1(.42 - i * .1)}"/>`);
const HEAT = svg('heat', 'Phoenix, Arizona, June 2017: an airliner stands on a runway in the desert, under a white sun. The air shimmers. A thermometer shows 48 degrees Celsius.',
  `<defs>${HULL}${lin('noon', [[0, 'high'], [.62, 'sky2'], [.86, 'glare'], [1, 'glare']])}${rad('halo', [[0, 'white', .8], [.3, 'sun', .35], [1, 'sun', 0]])}${lin('sand', [[0, 'sand1'], [.3, 'sand2'], [1, 'top']])}</defs>${land}
${cactus(-60, 250, .8)}${cactus(382, 246, .6)}${cactus(520, 252, .9)}${strip}<ellipse cx="176" cy="273" rx="116" ry="6" fill="var(--jo-top)" opacity=".5"/><g transform="translate(176 270)">${PLANE}</g>${haze(262, 4)}
<text x="200" y="22" text-anchor="middle" style="font-size:20px">Phoenix, June 2017</text>
<g class="o-on k-hot"><rect x="18" y="46" width="22" height="104" rx="11" fill="var(--jo-top)" stroke="var(--jo-paper)" stroke-width="3"/><circle cx="29" cy="152" r="17" fill="var(--jo-hot)" stroke="var(--jo-paper)" stroke-width="3"/><path class="merc" d="M29 152V64" stroke="var(--jo-hot)" stroke-width="10" stroke-linecap="round"/><text x="50" y="86" style="font-size:34px">48 °C</text></g>`);

/* the departures board: no place, no airline, no time. Two of the three flights are cancelled: not every airliner had to stay */
const flight = (i, y, k) => `<g transform="translate(0 ${y})"><rect x="38" y="0" width="324" height="42" rx="5" fill="var(--jo-metal-4)"/>${many(3 + i % 2, j => `<rect x="${52 + j * 26}" y="13" width="21" height="16" rx="3" fill="var(--jo-metal-3)"/>`)}${k > 2 ? '' : `<g class="o-on k-c${k}"><rect x="206" y="6" width="146" height="30" rx="4" fill="var(--jo-tail)"/><text class="w" x="279" y="28" text-anchor="middle" style="font-size:19px">CANCELLED</text></g>`}</g>`;
const BOARD = svg('board', 'A departures board at the airport. Two of three flights turn to: cancelled.',
  `<defs>${lin('hall', [[0, 'top'], [.5, 'metal-4'], [1, 'top']])}</defs><rect x="-900" y="-700" width="2200" height="1700" fill="url(#jo-hall)"/><path d="M120-700V46M280-700V46" stroke="var(--jo-metal-3)" stroke-width="7"/><rect x="22" y="42" width="356" height="246" rx="14" fill="var(--jo-top)" stroke="var(--jo-metal-3)" stroke-width="5"/>
<g transform="translate(46 58)" fill="none" stroke="var(--jo-sun)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M0 22H24M2 12L10 16L24 8Q29 6 28 10L8 18"/></g><text x="86" y="80" style="font-size:20px;fill:var(--jo-sun)">Departures</text>${[1, 2, 3].map((k, i) => flight(i, 94 + i * 62, k)).join('')}`);

/* the runway ends too soon: the missing piece is only a dashed line */
const RUNWAY = svg('runway', 'The airliner at the start of a runway. The runway ends. A dashed line shows the longer runway the airliner would need.',
  `<defs>${HULL}${lin('noon', [[0, 'high'], [.62, 'sky2'], [.86, 'glare'], [1, 'glare']])}${rad('halo', [[0, 'white', .8], [.3, 'sun', .35], [1, 'sun', 0]])}${lin('sand', [[0, 'sand1'], [.3, 'sand2'], [1, 'top']])}</defs>${land}
<path d="M-900 244H272V266H-900Z" fill="var(--jo-tar)"/><path d="M-900 255H262" stroke="var(--jo-paper)" stroke-width="2.500" stroke-dasharray="22 16"/><path d="M272 240V270" stroke="var(--jo-tail)" stroke-width="6"/><g transform="translate(76 256) scale(.52)">${PLANE}</g>
<g class="o-on k-more"><path d="M280 244H392V266H280Z" fill="var(--jo-paper)" fill-opacity=".14" stroke="var(--jo-paper)" stroke-width="3" stroke-dasharray="9 7"/></g>
<g fill="none" stroke="var(--jo-text)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 286H266M30 279L22 286L30 293M258 279L266 286L258 293"/></g><text x="144" y="313" text-anchor="middle">the runway</text><g class="o-on k-more"><text x="334" y="313" text-anchor="middle">not there</text></g>${haze(244, 3)}`);

/* the question: some of that air, in a glass box, in the sun. Nothing here says what heat does to it */
const spots = many(26, i => `<circle class="jig" style="--i:${i}" cx="${r1(-62 + (i * .618 + .37) % 1 * 124)}" cy="${r1(-62 + (i + .5) / 26 * 124)}" r="4.200"/>`);
const ASK = svg('ask', 'A glass box with some air in it, drawn as dots, stands in the bright sun. Beside it a large question mark.',
  `<defs>${rad('halo', [[0, 'white', .8], [.3, 'sun', .35], [1, 'sun', 0]])}${lin('glass', [[0, 'cool', .28], [1, 'cool', .08]])}</defs><circle cx="66" cy="52" r="150" fill="url(#jo-halo)"/><circle class="glow" cx="66" cy="52" r="27" fill="var(--jo-white)"/>
<g stroke="var(--jo-sun)" stroke-width="5" stroke-linecap="round" fill="none">${[0, 1, 2].map(i => `<path class="ray" style="--i:${i}" d="M${104 + i * 14} ${92 - i * 26}l30 27"/>`).join('')}</g>
<g transform="translate(176 206)"><ellipse cy="86" rx="118" ry="13" fill="var(--jo-top)" opacity=".7"/><path d="M-72-72L-46-98H98L72-72ZM72-72L98-98V46L72 72Z" fill="url(#jo-glass)" stroke="var(--jo-metal-1)" stroke-width="2.500" stroke-linejoin="round"/><rect x="-72" y="-72" width="144" height="144" fill="url(#jo-glass)" stroke="var(--jo-metal-1)" stroke-width="3.500"/><g fill="var(--jo-paper)">${spots}</g></g>
<text x="176" y="316" text-anchor="middle">hot air</text><g class="o-on k-ask"><text x="330" y="248" text-anchor="middle" style="font:400 180px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

/* our own engine: the course's 3D engine itself (fun/engine-picture.js), on the ground and then high up */
const E = window.T3_ENGINE, EW = 300, EH = r1(EW * E.h / E.w), EX = 84, EY = 62;
const flow = (n, k) => many(n, i => arrow(34 + (i % 2) * 6, r1(158 + (i - (n - 1) / 2) * (92 / Math.max(n - 1, 1) || 0)), 'in', 'cool', i % 3));
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open from the side. At take-off a lot of air goes into its fan. High up, the same fan gets far less.',
  `<ellipse cx="220" cy="160" rx="240" ry="170" fill="url(#jo-back2)"/><defs>${rad('back2', [[0, 'high', .9], [1, 'high', 0]])}</defs><image href="${E.src}" x="${EX}" y="${EY}" width="${EW}" height="${EH}"/>
<g class="k-low">${flow(6)}</g><g class="o-on k-high">${flow(2)}</g><text x="${EX + EW / 2}" y="40" text-anchor="middle" style="font-size:20px">ESN 011</text>
<g class="k-low"><text x="200" y="292" text-anchor="middle">at take-off: lots of air</text></g><g class="o-on k-high"><text class="t-high" x="200" y="292" text-anchor="middle">high up: far less air</text></g><g class="o-on k-where"><text x="50" y="184" text-anchor="middle" style="font:400 74px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

const LINES = [
  { t: 0, scene: 'heat', say: 'This really happened in Phoenix, Arizona. June 2017.' },
  { t: 5.24, scene: 'heat', say: 'The air is at forty-eight degrees!', moves: { hot: 0.86 } },
  { t: 8.18, scene: 'board', say: 'Some flights are cancelled. It’s too hot for them to take off.', moves: { c1: 0.83, c2: 1.77 } },
  { t: 12.15, scene: 'runway', say: 'These planes would need a longer runway. There isn’t one.', moves: { more: 0.86 } },
  { t: 15.92, scene: 'ask', say: 'But why? What does heat do to air?', moves: { ask: 0.98 } },
  { t: 19.27, scene: 'esn', say: 'Our own engine has a riddle, too.' },
  { t: 21.46, scene: 'esn', say: 'High up, its fan gets far less air.', moves: { high: 0 } },
  { t: 24.29, scene: 'esn', say: 'It’s the same fan. So where did the air go?', moves: { where: 1.78 } },
  { t: 27.7, scene: 'esn', say: 'Let’s find out.' }];

/* sand, haze and cactus green are mixed from the page's own colours */
const mix = (n, a, p, b) => `--jo-${n}:color-mix(in srgb,var(--${a}) ${p}%,var(--${b}));`;
const CSS = `.jo{--jo-white:#fffaf0;${mix('sky2', 'jo-sun', 34, 'jo-high')}${mix('glare', 'jo-sun', 62, 'fun-comb')}${mix('far', 'fun-comb', 40, 'jo-high')}${mix('mid', 'fun-comb', 34, 'jo-top')}${mix('sand1', 'fun-comb', 66, 'jo-metal-4')}${mix('sand2', 'fun-comb', 36, 'jo-metal-4')}${mix('tar', 'jo-metal-4', 80, 'jo-metal-3')}${mix('leaf', 'fun-flow', 34, 'jo-top')}${mix('leaf2', 'fun-flow', 60, 'jo-top')}}
.jo .merc{transform-origin:29px 152px;transform:scaleY(.3);transition:transform 1s .1s ease-out}.jo.m-hot .merc{transform:none}
.jo .k-low{transition:opacity .5s}.jo.m-high .k-low,.jo.o-end :is(.k-where,.k-high .t-high){opacity:0}
.jo .hz-w{animation:t3o-hz 2.4s linear infinite;animation-delay:calc(var(--i)*-.7s)}.jo .ray{animation:t3o-ray 1.4s ease-in-out infinite;animation-delay:calc(var(--i)*-.45s)}
.jo .jig{animation:t3o-jig .8s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.37s)}
/* a phone on its side: the words stand beside the picture, on the bright sky, so they get a dark panel */
@media (max-height:480px) and (min-width:560px){.jo .o-say span{padding:6px 16px;border-radius:14px;background:color-mix(in srgb,var(--jo-top) 86%,transparent)}}
@keyframes t3o-hz{from{transform:translateX(-50px)}to{transform:translateX(50px)}}@keyframes t3o-ray{50%{opacity:.35}}@keyframes t3o-jig{from{translate:-3px -2px}to{translate:3px 3px}}`;

window.JetOpen.make({ id: 't3', lines: LINES, end: 28.5, css: CSS, voice: () => window.T3_OPEN_VOICE,
  scenes: { heat: HEAT, board: BOARD, runway: RUNWAY, ask: ASK, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can count the air in any space, say why a fan gets less of it high up, find what each degree of heat costs, and choose a cooler for our engine.' } });
})();
