/* c2 · the opening: a town in Switzerland gets its electricity from a gas turbine, 1939. The player is kit/fun/open.js; here are the words, the times,
   the drawings and the card.
   The facts are the ASME landmark brochure's and no more than that (landmark no. 135, text of 1988, reprinted 2007; pages and address in brief.md):
   ordered by the town of Neuchatel's power station, in operation from 1939, a standby set, shut down in 2002 after 63 years; the turbine gives 15,400 kW and the
   compressor takes 11,400 of them; 17.4 % of the heat becomes electricity.
   So: "gets a new kind of machine to make electricity" and "stays in service", never "the first gas turbine" or "lights the town every night". No person is named.
   And no answer: how much a perfect engine could turn into work, and what decides it, are the lesson's own questions. */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, W = window.C2Machine, r1 = v => +v.toFixed(1);
const wide = 'x="-900" width="2200"';
const FRAME = '<clipPath id="jo-c2frame"><rect width="400" height="340" rx="16" style="visibility:visible"/></clipPath>';

/* --- 1 · the town by its lake at night, mountains behind it, and a lit door in the rock: the brochure's plant stands in a bomb-proof cavern --- */
const home = (x, y, w, h, t, lit) => `<path d="M${x} ${y}V${y - h}L${x + w / 2} ${y - h - t}L${x + w} ${y - h}V${y}Z" fill="var(--jo-metal-4)"/><path d="M${x - 2} ${y - h + 1}L${x + w / 2} ${y - h - t - 2}L${x + w + 2} ${y - h + 1}" fill="none" stroke="var(--jo-metal-3)" stroke-width="3" stroke-linejoin="round"/>${lit.map(([a, b]) => `<rect class="win" x="${x + a}" y="${y - b}" width="6" height="8" rx="1"/>`).join('')}`;
const HOUSES = [[14, 236, 34, 34, 14, [[7, 26], [20, 26], [7, 13]]], [50, 238, 30, 48, 12, [[6, 40], [18, 40], [6, 25], [18, 25]]], [82, 236, 38, 30, 16, [[8, 22], [24, 22]]], [124, 238, 30, 40, 12, [[6, 33], [18, 33], [18, 18]]], [158, 238, 40, 32, 15, [[9, 24], [26, 24]]], [202, 238, 28, 42, 12, [[5, 34], [17, 34], [5, 19]]]];
const TOWN = svg('town', 'Night. A small town by a lake, with snow-covered mountains behind it. A lit door stands in the rock beside the town. Its windows are lit. The year is 1939.',
  `<defs>${FRAME}${lin('c2sky', [[0, 'top'], [.7, 'high'], [1, 'metal-3']])}${lin('c2far', [[0, 'metal-1'], [.3, 'metal-2'], [1, 'high']])}${lin('c2lake', [[0, 'high'], [1, 'top']])}${rad('c2door', [[0, 'sun', .8], [1, 'sun', 0]])}${lin('c2rock', [[0, 'metal-3'], [1, 'top']])}</defs>
<g class="c2w"><rect ${wide} y="-20" height="262" fill="url(#jo-c2sky)"/><g fill="var(--jo-text)">${Array.from({ length: 70 }, (_, i) => `<circle cx="${r1(-300 + (i * .7549 + .1) % 1 * 1000)}" cy="${r1(-10 + (i * .5698 + .3) % 1 * 110)}" r="${[1, 1.4, .8, 1.7][i % 4]}" opacity="${[.5, .8, .4, .9][i % 4]}"/>`).join('')}</g>
<path d="M-900 214L-420 150L-300 190L-190 128L-90 178L-10 122L46 160L110 98L168 150L222 118L290 170L372 112L450 172L540 130L660 186L1300 206V244H-900Z" fill="url(#jo-c2far)"/><path d="M-10 122L46 160L110 98L168 150L222 118L290 170L372 112" fill="none" stroke="var(--jo-text)" stroke-width="2.500" stroke-linejoin="round" opacity=".7"/>
<path d="M-900 236Q-300 190 0 204Q120 190 236 208L262 168Q300 142 352 156Q420 166 520 190L1300 222V260H-900Z" fill="url(#jo-c2rock)"/>
${HOUSES.map(h => home(...h)).join('')}<path d="M112 238V186L117 160L122 186V238Z" fill="var(--jo-metal-3)"/>
<circle class="glow" cx="306" cy="216" r="46" fill="url(#jo-c2door)"/><path d="M286 240V208A20 20 0 0 1 326 208V240Z" fill="var(--jo-top)"/><path d="M290 240V208A16 16 0 0 1 322 208V240Z" fill="var(--jo-sun)"/><path d="M306 193V240" stroke="var(--jo-top)" stroke-width="2"/>
<path d="M286 200Q262 170 232 190" fill="none" stroke="var(--jo-metal-1)" stroke-width="1.6"/>
<rect ${wide} y="239" height="600" fill="url(#jo-c2lake)"/><g stroke="var(--jo-sun)" stroke-linecap="round" stroke-width="3" opacity=".7">${[[24, 252, 14], [60, 260, 12], [98, 250, 16], [136, 264, 12], [176, 254, 16], [212, 262, 10], [296, 252, 22], [300, 268, 14]].map(([x, y, w], i) => `<path class="glow" style="animation-delay:${r1(-i * .3)}s" d="M${x} ${y}h${w}"/>`).join('')}</g></g>
<text class="y1" x="22" y="66" style="font-size:28px">1939</text><g class="o-on k-years"><text x="22" y="66" style="font-size:28px">1939 to 2002</text></g>`);

/* --- 2 · the machine in its hall, cut open: squeeze, burn, push; then the turbine pays for the squeeze --- */
const P = k => `<g class="mac" style="--mc:var(--jo-${{ comp: 'metal-1', burn: 'metal-2', turb: 'metal-1', gen: 'metal-2', shaft: 'metal-2' }[k]});--mg:var(--jo-top)">${W.part(k, 'jo-c2')}</g>`;
const go = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="var(--jo-${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const HALL = svg('hall', 'The machine, cut open. A compressor squeezes the air, fuel burns in a long combustor above it, and the hot gas pushes a turbine round on the same shaft. Then an arrow shows that most of the turbine’s work goes back to the compressor.',
  `<defs>${rad('c2lamp', [[0, 'high', .9], [1, 'high', 0]])}</defs><g class="hz"><ellipse cx="200" cy="150" rx="420" ry="210" fill="url(#jo-c2lamp)"/><path d="M-900 268H1300V900H-900Z" fill="var(--jo-metal-4)" opacity=".7"/><path d="M-900 268H1300" stroke="var(--jo-metal-3)" stroke-width="2"/></g>
<g transform="translate(6 48)">${['shaft', 'burn', 'comp', 'turb', 'gen'].map(P).join('')}</g>
<g class="o-on k-squeeze">${go('M231 262V240', 'cold')}${go('M119 172V124', 'cool')}<text x="186" y="296" text-anchor="middle">squeeze</text></g>
<g class="o-on k-burn"><text x="228" y="74" text-anchor="middle">burn</text></g>
<g class="o-on k-push">${go('M356 122V164', 'hot')}<text x="312" y="296" text-anchor="middle">push</text></g>
<g class="o-on k-back"><path d="M300 290H190" stroke="var(--jo-paper)" stroke-width="16" stroke-linecap="butt"/><path d="M194 270L160 290L194 310Z" fill="var(--jo-paper)"/><text x="238" y="332" text-anchor="middle">most of the push goes back</text></g>`);

/* --- 3 · the stream of heat, to scale: 17.4 % of its width becomes electricity --- */
const SH = .174, B = 132, y0 = 96, cut = y0 + B * SH;
const SPLIT = svg('split', 'A broad stream of heat from a fire. About one sixth of it turns up to a lit lamp. The rest flows away as warm air.',
  `<defs>${lin('c2in', [[0, 'sun'], [1, 'tail']], ACROSS)}${lin('c2out', [[0, 'tail'], [.35, 'cool'], [1, 'cool', .25]], ACROSS)}</defs>
<g class="c2fire" transform="translate(42 ${y0 + B / 2})"><path d="M0-78C22-44 46-26 46 14C46 50 24 72 0 72C-24 72-46 50-46 14C-46-10-32-26-20-36C-18-18-8-10 0-10C12-26 12-50 0-78Z" fill="var(--jo-tail)"/><path d="M4-28C16-8 28 4 28 26C28 48 16 62 2 62C-14 62-26 48-26 28C-26 14-18 4-10-2C-8 8-2 12 4 12C10 2 10-14 4-28Z" fill="var(--jo-sun)"/></g>
<path d="M78 ${y0}H210V${y0 + B}H78Z" fill="url(#jo-c2in)"/><text class="w" x="146" y="${y0 + B / 2 + 14}" text-anchor="middle" style="font-size:22px">heat</text>
<g class="o-on k-sixth"><path d="M209 ${y0}H262Q290 ${y0} 290 70V58H${r1(290 + B * SH)}V72Q${r1(290 + B * SH)} ${r1(cut)} 268 ${r1(cut)}H209Z" fill="var(--jo-paper)"/>
<circle class="glow" cx="${r1(290 + B * SH / 2)}" cy="26" r="34" fill="var(--jo-sun)" opacity=".35"/><path d="M${r1(290 + B * SH / 2)} 2A22 22 0 0 1 ${r1(303 + B * SH / 2)} 42V52H${r1(277 + B * SH / 2)}V42A22 22 0 0 1 ${r1(290 + B * SH / 2)} 2Z" fill="var(--jo-sun)" stroke="var(--jo-text)" stroke-width="2"/></g>
<path d="M209 ${r1(cut)}H330V${y0 + B}H209Z" fill="url(#jo-c2out)"/><path d="M329 ${r1(cut - 14)}L396 ${r1((cut + y0 + B) / 2)}L329 ${y0 + B + 14}Z" fill="var(--jo-cool)" opacity=".5"/>
<g class="o-on k-sixth"><text x="262" y="78" text-anchor="end">electricity</text><text x="286" y="${r1((cut + y0 + B) / 2 + 6)}" text-anchor="middle">thrown away</text></g>`);

/* --- 4 · our own engine: the course's 3D engine, a picture of it. A question beside it, and nothing that hints at the answer --- */
const E = window.C2_ENGINE, EW = 396, EH = r1(EW * E.h / E.w);
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open. Then a question mark beside it.',
  `<image href="${E.src}" x="2" y="26" width="${EW}" height="${EH}"/><text x="318" y="42" text-anchor="middle" style="font-size:22px">ESN 011</text>
<g class="o-on k-ask"><circle cx="336" cy="292" r="29" fill="var(--jo-paper)"/><text class="w" x="336" y="306" text-anchor="middle" style="font:400 42px var(--f-serif)">?</text></g>`);

const LINES = [
  { t: 0, scene: 'town', say: 'Switzerland, 1939. A town gets a new kind of machine to make electricity.' },
  { t: 5.9, scene: 'hall', say: 'It squeezes air... burns fuel in it... and the hot gas pushes a turbine round.', moves: { squeeze: 0.22, burn: 1.54, push: 3.57 } },
  { t: 11.43, scene: 'hall', say: 'Most of that push goes straight back into the squeeze!', moves: { back: 1.28 } },
  { t: 14.84, scene: 'split', say: 'Only about a sixth of the heat becomes electricity.', moves: { sixth: 0.61 } },
  { t: 18.13, scene: 'town', say: 'But it works! It stays in service for 63 years.', moves: { years: 2.35 } },
  { t: 22.69, scene: 'esn', say: 'Our own engine takes the same three steps.' },
  { t: 25.35, scene: 'esn', say: 'So how much of a fire... can an engine turn into work?', moves: { ask: 0.5 } },
  { t: 29.56, scene: 'esn', say: 'And what decides it?' }];

const mix = (a, p, b) => `color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`;
const CSS = `.jo{--jo-back:linear-gradient(var(--jo-top),${mix('high', 55, 'top')} 52%,var(--jo-top))}.jo[data-scene=town]{--jo-back:var(--jo-top)}
.jo .win{fill:var(--jo-sun)}
.jo .cm-fire{opacity:0;transition:opacity .5s}.m-burn .cm-fire.cm-fire{opacity:1}
.jo .cm-turn{animation:c2o-turn .7s linear infinite paused}.m-push .cm-turn.cm-turn{animation-play-state:running}
.m-back :is(.k-squeeze,.k-push) text{opacity:0}
.m-years .y1{opacity:0}
.jo .c2fire{transform-box:fill-box;animation:jo-glow 1s ease-in-out infinite alternate}
@keyframes c2o-turn{to{stroke-dashoffset:-18}}
@media (max-height:480px) and (min-width:560px){.jo .c2w{clip-path:url(#jo-c2frame)}}`;

window.JetOpen.make({ id: 'c2', lines: LINES, end: 30.65, css: CSS, voice: () => window.C2_OPEN_VOICE,
  safe: { from: 4, to: 4, text: 'In service until 2002.' },
  scenes: { town: TOWN, hall: HALL, split: SPLIT, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can follow the heat through an engine, work out the best share it can ever turn into work, find the squeeze that gives the most, and choose the gentlest one that still does the job.' } });
})();
