/* t5 · the opening: the wheel that slipped. The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   California, early 1878, a carpenter and millwright, thirty to forty bucket designs, the used water in the wheel's way, the wheel that slipped off centre and ran faster:
   American Society of Mechanical Engineers, Pelton Waterwheel Collection, landmark brochure H157 (1991); L. A. Pelton, US patent 233,692 (1880). test/open.mjs quotes them.
   The brochure gives the slip as one story of two, so "the story goes" stays. Where the water goes after the bucket is the lesson's question: no word and no picture shows it. */
(function () {
'use strict';
const { lin, rad, svg } = window.JetOpen.draw, r1 = v => +v.toFixed(1), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const INK = 'stroke="var(--jo-metal-3)" stroke-width="2.500" stroke-linejoin="round"';
/* the workshop: planks, a window with the hills of California, a floor */
const DEFS = `<defs>${lin('wood', [[0, 'wood2'], [1, 'wood1']])}${lin('dusk', [[0, 'high'], [1, 'glare']])}${lin('steel', [[0, 'metal-1'], [1, 'metal-3']])}${rad('lamp', [[0, 'sun', .5], [1, 'sun', 0]])}</defs>`;
const room = `<rect x="-900" y="-700" width="2200" height="1700" fill="url(#jo-wood)"/><g stroke="var(--jo-top)" stroke-width="2" opacity=".45">${many(24, i => `<path d="M${-880 + i * 92}-700V300"/>`)}</g><path d="M-900 300H1300V1000H-900Z" fill="var(--jo-floor)"/><path d="M-900 300H1300" stroke="var(--jo-top)" stroke-width="3"/><circle cx="200" cy="120" r="240" fill="url(#jo-lamp)"/>`;
const view = `<g><rect x="22" y="44" width="104" height="82" fill="url(#jo-dusk)" stroke="var(--jo-floor)" stroke-width="8"/><path d="M26 122V104L52 84L74 100L98 78L122 98V122Z" fill="var(--jo-leaf)"/><path d="M74 48V122M26 84H122" stroke="var(--jo-floor)" stroke-width="4"/></g>`;
/* the wheel: the jet comes from the left and meets the lowest bucket, so the wheel turns against the clock */
const N = 14, R = 82, bucket = `<path d="M-11-9H11V3Q11 13 0 13T-11 3Z" fill="url(#jo-steel)" ${INK}/>`;
const wheel = `<g transform="translate(262 184)"><g class="spin"><circle r="${R - 8}" fill="none" stroke="var(--jo-metal-2)" stroke-width="10"/><g stroke="var(--jo-metal-2)" stroke-width="6">${many(6, i => `<path d="M0 0V${-(R - 10)}" transform="rotate(${i * 60})"/>`)}</g>${many(N, i => `<g transform="rotate(${r1(i * 360 / N)}) translate(0 ${-R}) rotate(90)">${bucket}</g>`)}<circle r="13" fill="var(--jo-metal-1)" ${INK}/></g><path d="M0 0L-34 116M0 0L34 116" stroke="var(--jo-wood3)" stroke-width="11" stroke-linecap="round"/><circle r="7" fill="var(--jo-top)"/></g>`;
const pipe = `<path d="M-900 252H86L126 260V272L86 280H-900Z" fill="url(#jo-steel)" ${INK}/>`, jet = `<path d="M124 266H238" stroke="var(--jo-water)" stroke-width="10"/><path class="run" d="M124 266H238" stroke="var(--jo-white)" stroke-width="3" stroke-dasharray="10 14"/>`;
/* a tub hides where the water goes */
const tub = `<path d="M190 280H346L334 332H202Z" fill="var(--jo-wood3)" stroke="var(--jo-top)" stroke-width="3"/><path d="M194 296H342" stroke="var(--jo-metal-3)" stroke-width="5"/>`;
const man = `<g transform="translate(66 300)"><path d="M-17 0L-12-62H12L17 0H5L0-44L-5 0Z" fill="var(--jo-metal-4)" stroke="var(--jo-top)" stroke-width="2"/><path d="M-20-58Q-22-112 0-114T20-58Z" fill="var(--jo-paper)" stroke="var(--jo-top)" stroke-width="2"/><path d="M-9-112L-7-58M9-112L7-58" stroke="var(--jo-tail)" stroke-width="5"/><path d="M14-104L44-78L58-90" fill="none" stroke="var(--jo-paper)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-128" r="15" fill="var(--jo-skin)" stroke="var(--jo-top)" stroke-width="2"/><path d="M-26-136H26M-15-137Q-14-155 0-155T15-137Z" fill="var(--jo-wood3)" stroke="var(--jo-top)" stroke-width="4" stroke-linecap="round"/></g>`;
const SHOP = svg('shop', 'A workshop in California in 1878. A carpenter in a hat stands beside a small water wheel. A jet of water from a pipe turns it.',
  `${DEFS}${room}${view}${jet}${wheel}${pipe}${man}${tub}<text x="262" y="60" text-anchor="middle" style="font-size:21px">California, 1878</text>`);

/* bucket after bucket: a shelf of them, each a little different */
const kinds = [[13, 0], [6, 0], [18, 0], [10, 6], [15, -5], [4, 3]];
const shelf = many(40, i => { const [d, k] = kinds[(i * 7) % 6], x = 44 + (i % 8) * 44.500, y = 94 - d + Math.floor(i / 8) * 46; return `<g class="pop" style="--i:${i}"><path d="M${r1(x - 14)} ${y - 9}H${r1(x + 14)}L${r1(x + 13 + k * .3)} ${y + 1}Q${r1(x + 9 + k)} ${y + 3 + d} ${r1(x + k * .4)} ${y + 3 + d}T${r1(x - 13)} ${y + 1}Z" fill="url(#jo-steel)" ${INK}/></g>`; });
const SHELF = svg('shelf', 'Five shelves full of small metal buckets. Each has another shape. There are up to forty.',
  `${DEFS}${room}${many(5, i => `<rect x="14" y="${98 + i * 46}" width="372" height="7" rx="2" fill="var(--jo-wood3)" stroke="var(--jo-top)" stroke-width="1.500"/>`)}${shelf}<text x="200" y="40" text-anchor="middle" style="font-size:21px">up to 40 buckets</text>`);

/* the used water hangs about the wheel: a cloud of drops, going no way in particular */
const drops = many(34, i => { const a = (20 + (i * .618 % 1) * 140) * Math.PI / 180, r = 62 + (i * .377 % 1) * 56; return `<circle class="jig" style="--i:${i}" cx="${r1(262 + r * Math.cos(a))}" cy="${r1(176 + r * Math.sin(a))}" r="${r1(3 + i % 3)}" fill="var(--jo-water)"/>`; });
const WET = svg('wet', 'The water wheel again. Used water hangs all around its buckets, in the way of the next ones.',
  `${DEFS}${room}${view}${jet}${wheel}${pipe}${tub}<g class="o-on k-wet">${drops}</g><text x="262" y="60" text-anchor="middle">used water in the way</text>`);

/* the slip, seen along the jet: the bucket from the front, and the round spot the jet makes on it. So the water's way out cannot be seen */
const SLIP = svg('slip', 'A bucket seen from the front, the way the jet sees it. First the jet hits its middle. Then the bucket slips sideways, and the jet hits only one half.',
  `${DEFS}${room}<g class="slide"><path d="M200-700V74M200 262V1000" stroke="var(--jo-metal-4)" stroke-width="20"/><path d="M108 88Q108 74 122 74H278Q292 74 292 88V190Q292 262 200 262T108 190Z" fill="url(#jo-steel)" stroke="var(--jo-metal-4)" stroke-width="4"/><path d="M124 100Q124 90 134 90H266Q276 90 276 100V188Q276 246 200 246T124 188Z" fill="var(--jo-metal-3)"/><path d="M200 90V246" stroke="var(--jo-metal-1)" stroke-width="3" stroke-dasharray="8 7"/></g>
<circle cx="200" cy="166" r="29" fill="var(--jo-water)" stroke="var(--jo-white)" stroke-width="4"/><circle class="glow" cx="200" cy="166" r="13" fill="var(--jo-white)"/><text x="200" y="40" text-anchor="middle">seen from the jet</text><g class="o-on k-slip"><text x="200" y="312" text-anchor="middle">only half of the bucket</text></g>`);

const FAST = svg('fast', 'The wheel now turns much faster. The jet is the same. A question mark appears.',
  `${DEFS}${room}${view}${jet}${wheel}${pipe}${tub}<g class="o-on k-fast" fill="none" stroke="var(--jo-sun)" stroke-width="6" stroke-linecap="round"><path d="M352 134A104 104 0 0 0 214 92M214 92L236 84M214 92L226 112"/></g><g class="o-on k-ask"><text x="74" y="222" text-anchor="middle" style="font:400 104px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

/* our own engine: the course's 3D engine itself (fun/engine-picture.js). It looks to the left */
const E = window.T5_ENGINE, EW = 300, EH = r1(EW * E.h / E.w), EX = 50, EY = 66;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open from the side, above a runway. After landing it holds the aircraft back, while its fan still turns the same way.',
  `<defs>${rad('back3', [[0, 'high', .9], [1, 'high', 0]])}</defs><ellipse cx="200" cy="160" rx="250" ry="180" fill="url(#jo-back3)"/><path d="M-900 278H1300V1000H-900Z" fill="var(--jo-metal-4)"/><path class="road" d="M-900 304H1300" stroke="var(--jo-paper)" stroke-width="5" stroke-dasharray="44 36"/><image href="${E.src}" x="${EX}" y="${EY}" width="${EW}" height="${EH}"/><text x="200" y="40" text-anchor="middle" style="font-size:20px">ESN 011</text>
<g class="o-on k-back"><path d="M346 222H384M371 209L386 222L371 235" fill="none" stroke="var(--jo-sun)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><text x="388" y="262" text-anchor="end">holds back</text></g>
<g class="o-on k-how"><text x="28" y="190" text-anchor="middle" style="font:400 84px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

const LINES = [
  { t: 0, scene: 'shop', say: 'California, 1878. A carpenter is testing water wheels.' },
  { t: 5.07, scene: 'shelf', say: 'He tries one bucket after another. Up to forty!' },
  { t: 9.02, scene: 'wet', say: 'But the used water gets in the way.', moves: { wet: 0.5 } },
  { t: 11.31, scene: 'slip', say: 'Then, the story goes, a wheel slips. Now the jet hits only half of each bucket.', moves: { slip: 2.28 } },
  { t: 17.67, scene: 'fast', say: 'And the wheel runs... faster!', moves: { fast: 1.21 } },
  { t: 20.3, scene: 'fast', say: 'Same water. Same jet. So where does the extra push come from?', moves: { ask: 2.43 } },
  { t: 25.26, scene: 'esn', say: 'Our own engine knows this trick, too.' },
  { t: 27.59, scene: 'esn', say: 'After landing it holds the aircraft back. And its fan still turns the same way!', moves: { back: 0.93 } },
  { t: 32.68, scene: 'esn', say: 'How? Let’s find out.', moves: { how: 0 } }];

const mix = (n, a, p, b) => `--jo-${n}:color-mix(in srgb,var(--${a}) ${p}%,var(--${b}));`;
const CSS = `.jo{--jo-white:#fffaf0;${mix('wood1', 'fun-comb', 30, 'jo-top')}${mix('wood2', 'fun-comb', 46, 'jo-top')}${mix('wood3', 'fun-comb', 62, 'jo-top')}${mix('floor', 'fun-comb', 18, 'jo-top')}${mix('glare', 'jo-sun', 60, 'fun-comb')}${mix('leaf', 'fun-flow', 34, 'jo-top')}${mix('water', 'jo-cool', 70, 'jo-metal-1')}${mix('skin', 'fun-comb', 55, 'jo-paper')}}
.jo .spin{animation:t5o-turn 7s linear infinite}.jo.m-fast .spin{animation-duration:2.2s}.jo .run{animation:t5o-run .5s linear infinite}.jo .road{animation:t5o-road 1.6s linear infinite}
.jo .slide{transition:transform .8s .2s ease-out}.jo.m-slip .slide{transform:translateX(44px)}
.jo .jig{animation:t5o-jig .9s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.37s)}
@media (max-height:480px) and (min-width:560px){.jo .o-say span{padding:6px 16px;border-radius:14px;background:color-mix(in srgb,var(--jo-top) 86%,transparent)}}
@keyframes t5o-turn{to{transform:rotate(-360deg)}}@keyframes t5o-run{to{stroke-dashoffset:-24}}@keyframes t5o-road{to{transform:translateX(80px)}}@keyframes t5o-jig{from{translate:-4px -3px}to{translate:4px 4px}}`;

window.JetOpen.make({ id: 't5', lines: LINES, end: 34.4, css: CSS, voice: () => window.T5_OPEN_VOICE,
  scenes: { shop: SHOP, shelf: SHELF, wet: WET, slip: SLIP, fast: FAST, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can draw a line around any part, count what crosses it, and say how hard it is pushed. Then you turn our engine’s air round.' } });
})();
