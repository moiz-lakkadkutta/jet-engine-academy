/* m1 · the opening: Ingenuity, the little helicopter that flew on Mars on 19 April 2021. The player is kit/fun/open.js; here are the words, the times,
   the drawings and the card. The facts are NASA's and no more than NASA's (two pages of nasa.gov, "NASA's Ingenuity Mars Helicopter Succeeds in Historic First
   Flight" and "6 Things to Know About NASA's Ingenuity Mars Helicopter"): the date, the first powered, controlled flight on another planet, 39.1 seconds,
   air with 1 % of the pressure of ours, four blades in two rotors, many times faster than a passenger helicopter's on Earth, filmed by the rover Perseverance.
   The fan's "more than forty megawatts": M1.P in calc.js, 40.5 MW, is the bypass air's share alone, as the first step says; the core's air comes on top.
   The question is how much work a blade does, not what it does to the air: a helicopter mostly throws its air down, a fan in its duct mostly spins it.
   Left out on purpose: how fast the rotors turn in numbers (near the answer of the Do), why there are two of them, and any sign of what a blade changes
   in the air (the question of the second step): so no dust under the helicopter, and an engine picture without lines of air. Simple shapes, not to scale. */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wide = 'x="-900" width="2200"';   // sky and ground run on to the sides of any screen; on a phone on its side the frame cuts them (.m1w)

/* --- the helicopter, its feet at 0 0: four thin legs, a box, a mast with two rotors, the solar panel on top. The rotors stand still, then become discs --- */
const BLADE = 'M5-1.5C16-3 26-6 40-5.5L113-2V.5L40 3.5C26 4 16 2 5 1.5Z';
const rotor = (y, a, k) => `<g transform="translate(0 ${y})"><g class="still"><g transform="rotate(${a}) scale(${k} 1)">${['', ' transform="rotate(180) scale(1 -1)"'].map(t => `<g${t}><path d="${BLADE}" fill="url(#jo-m1blade)" stroke="var(--jo-top)" stroke-width=".7"/><path d="M8-1.5C18-3 27-5.5 40-5L112-1.7" fill="none" stroke="var(--jo-text)" stroke-width="1.1" opacity=".75"/></g>`).join('')}</g></g>
<g class="disc"><ellipse rx="114" ry="11" fill="url(#jo-m1disc)" stroke="var(--jo-text)" stroke-width=".8" stroke-opacity=".55"/><path class="ghost" d="M-110-1L0-3L110 1L0 3Z" fill="var(--jo-metal-4)" opacity=".4"/></g><path d="M-9-3.5H9L7 4H-7Z" fill="url(#jo-m1steel)" stroke="var(--jo-top)" stroke-width=".7"/></g>`;
const leg = (x, y, c) => `<path d="M${x < 0 ? -12 : 12}-66Q${r1(x * .55)}-58 ${x} ${y}" fill="none" stroke="var(--jo-${c})" stroke-width="3" stroke-linecap="round"/><path d="M${x - 5} ${y}h10" stroke="var(--jo-${c})" stroke-width="3.5" stroke-linecap="round"/>`;
const HELI = `${leg(-46, -8, 'm1dark')}${leg(50, -9, 'm1dark')}<path d="M-2.5-126H2.5V-66H-2.5Z" fill="url(#jo-m1steel)"/>
<path d="M-22-66L-12-73H27L20-66Z" fill="var(--jo-metal-1)"/><path d="M20-66L27-73V-38L20-30Z" fill="var(--jo-metal-4)"/><path d="M-22-66H20V-30H-22Z" fill="url(#jo-m1box)"/><path d="M-22-54H20M-8-66V-30M8-66V-30" stroke="var(--jo-metal-3)" stroke-width="1" opacity=".6"/><circle cx="0" cy="-42" r="5.5" fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="1.5"/><circle cx="-1.5" cy="-43.5" r="1.5" fill="var(--jo-text)"/>
${leg(-66, 3, 'metal-4')}${leg(68, 4, 'metal-4')}${rotor(-88, 2.5, 1)}${rotor(-108, -5, .84)}
<path d="M-27-124L-17-133H30L22-124Z" fill="url(#jo-m1cell)" stroke="var(--jo-metal-1)" stroke-width="1.3"/><path d="M-15-124L-6-133M-3-124L6-133M10-124L18-133M-22-128.5H26" stroke="var(--jo-metal-1)" stroke-width=".7" opacity=".7"/><path d="M-27-124H22V-121H-27Z" fill="var(--jo-metal-3)"/><path d="M12-130V-146" stroke="var(--jo-metal-4)" stroke-width="1.3"/>`;

/* --- 1 · Mars: a sky the colour of dust, a pale little sun, far hills, stones, the rover that filmed it. Two round windows compare the air --- */
const stone = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 6L34 9L20 1Z" fill="var(--jo-top)" opacity=".4"/><path d="M-18 6L-14-6L-3-12L10-8L17 6Z" fill="var(--jo-m1deep)"/><path d="M-18 6L-14-6L-3-12L1-3L-4 6Z" fill="var(--jo-m1lit)"/></g>`;
const ROVER = `<g transform="translate(30 208) scale(.85)"><path d="M-17-9H15V-3H-17Z" fill="var(--jo-metal-1)"/><path d="M-17-3H15V0H-17Z" fill="var(--jo-metal-3)"/><path d="M8-9V-24M4-27H13V-22H4Z" fill="var(--jo-metal-1)" stroke="var(--jo-metal-1)" stroke-width="1.8"/><path d="M-17-8L-24-15" stroke="var(--jo-metal-3)" stroke-width="4"/>${[-15, -2, 11].map(x => `<circle cx="${x}" cy="4" r="4.3" fill="var(--jo-m1dark)" stroke="var(--jo-metal-2)" stroke-width="1"/>`).join('')}</g>`;
/* a window of air: n specks for the hundred of Earth's */
const pane = (x, n, name) => `<g transform="translate(${x} 58)"><circle r="42" fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="3"/>${many(n, i => { const a = i * 2.4, r = n < 2 ? 10 : 36 * Math.sqrt((i + .5) / n); return `<circle cx="${r1(r * Math.cos(a))}" cy="${r1(r * Math.sin(a))}" r="1.9" fill="var(--jo-cool)"/>`; })}<text class="w" y="63" text-anchor="middle">${name}</text></g>`;
const land = (d, c, o) => `<path d="${d}V420H-900Z" fill="var(--jo-${c})"${o ? ` opacity="${o}"` : ''}/>`;
/* the plain: the sun at x, and what stands far off */
const plain = (x, more) => `<rect ${wide} y="-700" height="915" fill="url(#jo-m1sky)"/><circle cx="${x}" cy="146" r="70" fill="url(#jo-m1sun)"/>
${land('M-900 190C-700 160-560 196-420 184S-160 150-40 178S90 196 150 188S270 160 330 172S470 200 620 176S900 160 1300 190', 'm1far')}${land('M-900 204C-600 188-300 208-90 198S40 190 120 202S300 206 380 194S700 208 1300 198', 'm1rust', .75)}
<rect ${wide} y="208" height="800" fill="url(#jo-m1ground)"/>${more}<g fill="none" stroke="var(--jo-m1deep)" stroke-width="2" stroke-linecap="round" opacity=".32"><path d="M-300 232Q-120 224 40 234T330 230T700 236M-200 262Q0 250 130 266M250 252Q380 244 560 256M-60 316Q120 302 220 318T520 310"/></g>
${stone(128, 226, .42)}${stone(300, 222, .5)}${stone(368, 246, .9)}${stone(22, 266, 1)}${stone(344, 322, 1.4)}${stone(74, 324, .7)}${stone(-110, 250, 1.2)}${stone(-230, 300, 1.8)}${stone(500, 262, 1.3)}${stone(640, 306, 2)}`;
const MARS = svg('mars', 'Mars: red ground with stones under a sky the colour of dust, and a rover far off. A tiny helicopter stands there: a box on four thin legs, two rotors, one above the other, and a solar panel on top. Two round windows compare the air: Earth’s is full of specks, that of Mars has only one. Then the blades start to spin, and the helicopter hangs in the air above its shadow.',
  `<defs><clipPath id="jo-m1frame"><rect width="400" height="340" rx="16" style="visibility:visible"/></clipPath>${lin('m1sky', [[0, 'm1high'], [.72, 'm1high'], [.88, 'm1sky2'], [1, 'm1haze']])}${lin('m1ground', [[0, 'm1lit'], [.09, 'm1rust'], [.24, 'm1deep'], [1, 'm1night']])}${rad('m1sun', [[0, 'text'], [.16, 'text', .95], [.22, 'paper', .5], [1, 'paper', 0]])}${lin('m1blade', [[0, 'metal-3'], [1, 'm1dark']])}${lin('m1disc', [[0, 'm1dark', .5], [.3, 'metal-4', .26], [.5, 'metal-1', .3], [.7, 'metal-4', .26], [1, 'm1dark', .5]], ACROSS)}${lin('m1steel', [[0, 'metal-1'], [.4, 'text'], [1, 'metal-3']], ACROSS)}${lin('m1box', [[0, 'text'], [.5, 'metal-2'], [1, 'metal-3']], 'x1="0" y1="0" x2="1" y2="1"')}${lin('m1cell', [[0, 'high'], [.5, 'm1blue'], [1, 'high']], ACROSS)}${rad('m1shade', [[0, 'top', .75], [.6, 'top', .45], [1, 'top', 0]])}</defs>
<g class="m1w">${plain(60, ROVER)}</g>
<g class="o-on k-thin">${pane(92, 100, 'air on Earth')}${pane(308, 1, 'air on Mars')}</g>
<g transform="translate(200 292)"><ellipse class="shade" cx="12" cy="3" rx="104" ry="11" fill="url(#jo-m1shade)"/><g class="heli"><g class="hover"><g transform="scale(1.18)">${HELI}</g></g></g></g>`);

/* --- 2 · closer: the rotors are discs, and one blade is picked out of them, with the question --- */
const CLOSE = svg('blade', 'The helicopter from close by, its rotors spinning. One blade is picked out in gold, and a question mark stands above it.',
  `<g class="m1w">${plain(-260, '')}<g transform="translate(112 330) scale(2.05)">${HELI}</g><g transform="translate(112 149.6) scale(2.05)"><g class="sweep"><path class="glow" d="${BLADE}" transform="scale(1 1.7)" fill="var(--jo-sun)" stroke="var(--jo-sun)" stroke-width="4" stroke-linejoin="round" fill-opacity=".4" stroke-opacity=".4"/><path d="${BLADE}" transform="scale(1 1.7)" fill="url(#jo-m1blade)" stroke="var(--jo-sun)" stroke-width="1.4"/><path d="M9-3C18-5 28-8.5 40-8L111-2.6" fill="none" stroke="var(--jo-text)" stroke-width="1.2" opacity=".8"/></g><path d="M-9-3.5H9L7 4H-7Z" fill="url(#jo-m1steel)" stroke="var(--jo-top)" stroke-width=".7"/></g></g>
<g class="o-on k-ask"><circle cx="296" cy="54" r="36" fill="var(--jo-paper)" stroke="var(--jo-top)" stroke-width="2"/><text class="w" x="296" y="71" text-anchor="middle" style="font:400 50px var(--f-serif)">?</text></g>`);

/* --- 3 · our own engine, the course's 3D engine (fun/engine-picture.js); a line points to its fan. Then the helicopter and the fan, and one sheet for both --- */
const E = window.M1_ENGINE, EW = 372, EH = r1(EW * E.h / E.w);
const FAN = `<circle r="27" fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="4"/>${many(12, i => `<path d="M-2-7Q-5-16 0-24L7-22Q3-14 3-6Z" transform="rotate(${i * 30})" fill="var(--jo-metal-2)"/>`)}<circle r="8" fill="var(--jo-text)"/>`;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open. A line points to its fan: more than 40 megawatts. Then the little helicopter and the fan stand side by side, with one sheet between them for one equation.',
  `<image href="${E.src}" x="14" y="14" width="${EW}" height="${EH}"/><text x="322" y="40" text-anchor="middle" style="font-size:20px">ESN 011</text>
<g class="o-on k-mw"><path d="M150 30L138 98" stroke="var(--jo-top)" stroke-width="7" stroke-linecap="round"/><path d="M150 30L138 98" stroke="var(--jo-sun)" stroke-width="3" stroke-linecap="round"/><circle class="glow" cx="138" cy="99" r="7" fill="var(--jo-sun)" stroke="var(--jo-top)" stroke-width="2"/><text x="138" y="22" text-anchor="middle" style="font-size:22px">fan: over 40 MW</text></g>
<g class="o-on k-one"><path d="M96 292H304" stroke="var(--jo-sun)" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><g class="flown" transform="translate(66 292)"><circle r="33" fill="var(--jo-m1sky2)" stroke="var(--jo-metal-1)" stroke-width="4"/><g transform="translate(0 20) scale(.26)">${HELI}</g></g><path d="M126 270H268L274 276V314H126Z" fill="var(--jo-paper)"/><path d="M268 270V276H274Z" fill="var(--jo-metal-2)"/><text class="w" x="200" y="299" text-anchor="middle" style="font-size:19.6px">one equation</text><g transform="translate(330 292)">${FAN}</g></g>`);

const LINES = [
  { t: 0, scene: 'mars', say: 'April 2021. A tiny helicopter stands on Mars.' },
  { t: 5.1, scene: 'mars', say: 'The air there is so thin... there’s hardly anything to push on.', moves: { thin: 1.25 } },
  { t: 9.71, scene: 'mars', say: 'Its blades start to spin. Fast! Much faster than helicopter blades on Earth.', moves: { spin: 1.18 } },
  { t: 15.65, scene: 'mars', say: 'And it flies! Thirty-nine seconds, on another planet.', moves: { fly: 0.32 } },
  { t: 20.56, scene: 'blade', say: 'So how much work does a spinning blade do on the air?', moves: { ask: 0.43 } },
  { t: 24.28, scene: 'esn', say: 'Our own engine’s fan gives the air more than forty megawatts.', moves: { mw: 2.14 } },
  { t: 28.29, scene: 'esn', say: 'One equation works for both. Let’s find it.', moves: { one: 0.18 } }];

/* the dust in the sky, the rust of the ground and the dark of the carbon are mixed from the opening's own colours */
const mix = (a, p, b) => `color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`;
const CSS = `.jo{--jo-m1tan:${mix('sun', 48, 'tail')};--jo-m1high:${mix('m1tan', 58, 'metal-3')};--jo-m1sky2:${mix('m1tan', 58, 'metal-2')};--jo-m1haze:${mix('m1sky2', 50, 'paper')};--jo-m1red:${mix('tail', 74, 'sun')};--jo-m1lit:${mix('m1red', 82, 'metal-4')};--jo-m1rust:${mix('m1red', 64, 'metal-4')};--jo-m1deep:${mix('m1red', 40, 'top')};--jo-m1night:${mix('m1red', 14, 'top')};--jo-m1far:${mix('m1rust', 55, 'm1sky2')};--jo-m1dark:${mix('metal-4', 45, 'top')};--jo-m1blue:${mix('cool', 45, 'high')};--jo-back:var(--jo-top)}.jo[data-scene=esn]{--jo-back:linear-gradient(var(--jo-top),${mix('high', 55, 'top')} 52%,var(--jo-top))}
.jo .k-thin{transition-duration:.4s}.m-spin .k-thin.k-thin{opacity:0}
.jo .disc{opacity:0;transition:opacity .9s .5s}:is(.m-spin,.flown) .disc.disc{opacity:1}.jo .still{transition:opacity .6s .6s}:is(.m-spin,.flown) .still.still{opacity:0}.m-spin .still{animation:m1o-turn .9s linear 2}.jo .ghost{animation:m1o-turn 1.7s linear infinite}
.jo .heli{transition:transform 2.6s cubic-bezier(.4,0,.3,1)}.m-fly .heli.heli{transform:translateY(-84px)}.m-fly .hover{animation:jo-bob 1.8s ease-in-out 2.4s infinite alternate}
.jo .shade{transition:transform 2.6s cubic-bezier(.4,0,.3,1),opacity 2.6s;transform-origin:12px 3px}.m-fly .shade.shade{transform:translateX(16px) scale(.72);opacity:.75}
.jo .sweep{animation:m1o-sweep 1.6s ease-in-out infinite alternate}
@keyframes m1o-turn{50%{transform:scaleX(-1)}}@keyframes m1o-sweep{from{transform:rotate(2deg)}to{transform:rotate(-3deg)}}
@media (max-height:480px) and (min-width:560px){.jo .m1w{clip-path:url(#jo-m1frame)}}`;

window.JetOpen.make({ id: 'm1', lines: LINES, end: 30.7, css: CSS, voice: () => window.M1_OPEN_VOICE,
  scenes: { mars: MARS, blade: CLOSE, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can find the work a fan, a turbocharger or a turbine does on each kilogram of air. You can tell when a blade asks too much of the air, and find the slowest fan that still works.' } });
})();
