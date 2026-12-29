/* m4 · the opening: the reserve that NASA spent. The player is kit/fun/open.js; here are the words, the times, the drawings and the card. Every fact is from NASA's own
   pages and reports, named with their pages in brief.md ("The opening"): F-15 HIDEC, mode ADECS, flown from 1986. The opening names nobody. It doesn't say what
   gives up when the reserve is gone: the Watch's second step asks that, and its reply tells it. The aircraft is a twin-tail jet from the side, not to scale. */
(function () {
'use strict';
const { lin, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), c = n => `var(--jo-${n})`;

/* a twin-tail jet from the side, nose to the right; about 250 long, its middle at (0, 0) */
const JET = `<path d="M-128 -4L-96 -14H-40L-8 -16Q28 -34 62 -14L92 -8L132 2L92 10H10L-30 18H-112L-128 10Z" fill="url(#jo-body)" stroke="${c('top')}" stroke-width="1.500"/><path d="M-116 -12L-104 -56H-84L-66 -12Z" fill="url(#jo-body)" stroke="${c('top')}" stroke-width="1.500"/><path d="M8 -17Q30 -31 56 -14Z" fill="${c('cold')}"/><path d="M-34 6L-74 24H-22L30 7Z" fill="${c('metal-3')}" stroke="${c('top')}" stroke-width="1"/><path d="M20 -4H46V9H12Z" fill="${c('metal-4')}"/><path d="M-128 -5H-142V11H-128Z" fill="${c('metal-4')}"/>`;
const DEF = `<defs>${lin('body', [[0, 'metal-1'], [.6, 'metal-2'], [1, 'metal-3']])}</defs>`;
const cloud = (x, y, s, i) => `<g class="cl" style="--i:${i}"><path transform="translate(${x} ${y}) scale(${s})" d="M-46 12Q-58 -6 -34 -10Q-26 -30 -2 -22Q20 -34 30 -12Q54 -10 46 12Z" fill="${c('text')}" opacity=".28"/></g>`;
const flame = cls => `<path class="${cls}" d="M-142 -4Q-176 -8 -204 3Q-176 14 -142 10Z" fill="${c('hot')}"/>`;
const sky = `${cloud(60, 70, 1, 0)}${cloud(300, 250, 1.3, 1)}${cloud(210, 40, .7, 2)}${cloud(110, 286, .8, 3)}`;

/* 1 · the flight. 5 · the harder push */
const FLY = svg('fly', 'A jet with two tails flies through a few clouds.', `${DEF}${sky}<g transform="translate(206 176)"><g class="bob">${flame('fl')}${JET}</g></g><g class="o-on k-year"><text x="200" y="314" text-anchor="middle" style="font-size:24px">NASA, the 1980s</text></g>`);
/* 2, 3 · the reserve as a tank: full, and partly spare. 4 · a computer spends some of it */
const TANK = svg('tank', 'A tall glass gauge named reserve, almost full. A small computer beside it opens a tap again and again, and the level goes down a little.',
  `<rect x="66" y="52" width="92" height="224" rx="14" fill="none" stroke="${c('metal-2')}" stroke-width="5"/><g class="lvl"><rect x="73" y="66" width="78" height="203" rx="8" fill="${c('cool')}" opacity=".85"/></g><text x="112" y="306" text-anchor="middle" style="font-size:22px">reserve</text>
<g class="o-on k-calm"><text x="112" y="164" text-anchor="middle" style="font-size:22px">spare</text></g>
<g class="o-on k-comp"><path d="M158 250H298" stroke="${c('metal-2')}" stroke-width="9"/><rect x="226" y="120" width="136" height="104" rx="10" fill="${c('metal-4')}" stroke="${c('metal-2')}" stroke-width="4"/><rect x="238" y="132" width="112" height="70" rx="4" fill="${c('top')}"/><path class="wave" d="M244 178L262 178L270 150L282 192L294 160L304 178H344" fill="none" stroke="${c('sun')}" stroke-width="4" stroke-linejoin="round"/><path d="M294 224V250" stroke="${c('metal-2')}" stroke-width="7"/></g>
<g class="o-on k-four">${[0, 1, 2, 3].map(i => `<circle class="tick" style="--i:${i}" cx="${251 + i * 29}" cy="96" r="9" fill="${c('sun')}"/>`).join('')}<text x="294" y="74" text-anchor="middle" style="font-size:22px">every second</text></g>`);
const PUSH = svg('push', 'The jet again. The flame behind it grows, and it pushes harder.', `${DEF}${sky}<g transform="translate(206 176)"><g class="bob">${flame('fl big')}${JET}</g></g><g class="o-on k-more"><path d="M280 236h64m-18-16l18 16l-18 16" fill="none" stroke="${c('sun')}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><text x="196" y="246" text-anchor="middle" style="font-size:24px">a tenth harder</text></g>`);
/* 6, 7 · the edge: a point walks up to it, on purpose over it, and is held back by the computer */
const EDGE = svg('edge', 'A hill that ends in a cliff. A ball rolls up to the edge, goes over it, and is brought back. Then a small fence keeps it on the hill.',
  `<path d="M-900 250H60Q190 238 270 150V900H-900Z" fill="${c('metal-4')}"/><path d="M-900 250H60Q190 238 270 150V340" fill="none" stroke="${c('metal-1')}" stroke-width="5"/><g class="o-on k-far"><text x="318" y="120" text-anchor="middle" style="font-size:52px">?</text></g><circle class="ball" cx="0" cy="0" r="15" fill="${c('sun')}"/><g class="o-on k-over"><path d="M284 160q34 22 34 84m-13-13l13 15l12-16" fill="none" stroke="${c('hot')}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="o-on k-watch"><path d="M212 200V150M240 178V128M206 170L246 142" stroke="${c('cool')}" stroke-width="6" stroke-linecap="round"/><text x="130" y="112" text-anchor="middle" style="font-size:22px">on watch</text></g>`);
/* 8 · our own engine: the course's 3D engine, drawn once by fun/engine-picture.mjs, with a ring round its compressor */
const E = window.M4_ENGINE, EW = 336, EH = E ? r1(EW * E.h / E.w) : 0;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open, with a ring round its compressor and a question mark.',
  `${E ? `<image href="${E.src}" x="32" y="34" width="${EW}" height="${EH}"/>` : ''}<text x="352" y="52" text-anchor="middle" style="font-size:20px">ESN 011</text>${E ? `<g class="o-on k-ours"><ellipse class="glow" cx="${r1(32 + 458 / 900 * EW)}" cy="${r1(34 + 282 / 594 * EH)}" rx="42" ry="33" fill="none" stroke="${c('sun')}" stroke-width="4"/></g>` : ''}<g class="o-on k-where"><text x="${r1(32 + 458 / 900 * EW)}" y="306" text-anchor="middle" style="font-size:26px">where is the edge?</text></g>`);

/* the one table of times for the browser's voice; the recording brings its own */
const LINES = [
  { t: 0, scene: 'fly', say: 'In the 1980s, NASA flies a jet with a bold idea.', moves: { year: .5 } },
  { t: 4.1, scene: 'tank', say: 'Every jet engine keeps a reserve, for bad moments.' },
  { t: 7.7, scene: 'tank', say: 'But on a calm flight, part of that reserve isn’t needed.', moves: { calm: 2.6 } },
  { t: 11.6, scene: 'tank', say: 'So a computer spends some of it, four times a second.', moves: { comp: .4, four: 2.1 } },
  { t: 15.4, scene: 'push', say: 'And the engine pushes up to a tenth harder!', moves: { more: 1.1 } },
  { t: 18.6, scene: 'edge', say: 'But how far is too far? To be sure, they even push the engine over the edge, on purpose.', moves: { far: .6, over: 4.1 } },
  { t: 24.6, scene: 'edge', say: 'In those flights, with the computer on watch, that never happens by accident.', moves: { watch: .5 } },
  { t: 28.3, scene: 'esn', say: 'So where is that edge? Let’s find it in our own engine!', moves: { where: .5, ours: 2.2 } }];

const CSS = `.jo .bob{animation:m4o-bob 3.2s ease-in-out infinite alternate}.jo .cl{animation:m4o-cl 5s linear infinite;animation-delay:calc(var(--i)*-1.3s)}.jo .fl{transform-origin:-142px 3px;animation:m4o-fl .22s ease-in-out infinite alternate}.jo .fl.big{transform:scale(1)}.m-more .fl.big{animation:m4o-big .22s ease-in-out infinite alternate}
.jo .lvl{transform-origin:112px 269px;transition:transform 3s linear}.m-comp .lvl{transform:scaleY(.62)}.m-comp .k-calm{opacity:0}.jo .wave{stroke-dasharray:180;animation:m4o-wave 1s linear infinite}.jo .tick{animation:m4o-tick 1s linear infinite;animation-delay:calc(var(--i)*.25s)}
.jo .ball{transform:translate(70px,234px);transition:transform 1.1s ease-in}.m-far .ball{transform:translate(196px,196px)}.m-watch .k-over{opacity:0!important}.m-over .ball{transform:translate(318px,270px)}.m-watch .ball{transform:translate(180px,206px)}
@keyframes m4o-bob{from{transform:translateY(-5px)}to{transform:translateY(6px)}}@keyframes m4o-cl{from{transform:translateX(150px)}to{transform:translateX(-150px)}}@keyframes m4o-fl{from{transform:scaleX(.55)}to{transform:scaleX(.7)}}@keyframes m4o-big{from{transform:scale(1.05,1.05)}to{transform:scale(1.35,1.2)}}@keyframes m4o-wave{from{stroke-dashoffset:180}to{stroke-dashoffset:0}}@keyframes m4o-tick{0%,60%,100%{opacity:.3}15%{opacity:1}}`;

window.JetOpen.make({ id: 'm4', lines: LINES, end: 32.5, css: CSS, voice: () => window.M4_OPEN_VOICE, scenes: { fly: FLY, tank: TANK, push: PUSH, edge: EDGE, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course. A computer decides how fast its fuel may rise.',
    can: 'At the end you can read a compressor map, say how far the engine is from the edge, and find how hot the gas may get before the air turns back.' } });
})();
