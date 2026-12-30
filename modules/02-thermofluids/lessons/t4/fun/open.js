/* t4 · the opening. The player is kit/fun/open.js. Facts, each read by us:
     O. Mayr, "Pitot, Henri", Complete Dictionary of Scientific Biography (encyclopedia.com): a glass tube with its end bent at a right angle, opening upstream, in a
       river; the water in it stands above the river; the speed without a clock or a yardstick.
     B. Delaunay, "Calculer une machine au XVIIIe siècle", e-Phaïstos II-1, 2013, p. 67 (HAL halshs-02612832): Pitot's plate, two tubes side by side, one straight and
       one bent, on a post; the memoir of 1732.
     J. Lienhard, Engines of Our Ingenuity no. 2213: the river was the Seine. FAA, Pilot's Handbook of Aeronautical Knowledge, ch. 8: the tube on aircraft.
   Ours: the boat, the houses, the size of the tubes and how far the water climbs. Pitot's own text was not read, so nothing is quoted and no number is given.
   No hint at the answer: no line says that the water stops, and none says "pressure". */
(function () {
'use strict';
const { svg, lin, ACROSS } = window.JetOpen.draw, c = n => `fill="var(--jo-${n})"`, u = n => `fill="url(#jo-${n})"`, big = 'text-anchor="middle" style="font-size:22px"', range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const wave = (y, a, w, n = 40, x = -900) => `M${x} ${y}` + `q${w / 4} ${-a} ${w / 2} 0t${w / 2} 0`.repeat(n);
const G = (id, s, a) => lin(id, s.split(' ').map(q => q.split(',')).map(([o, n, p]) => [o + '%', n, p]), a);

/* the river in Paris, in the evening. Houses on the far bank, a boat with one man in it */
const house = (x, w, h, k) => `<path d="M${x} 176V${176 - h}l6-22h${w - 12}l6 22V176Z" ${c(k)}/>${range(Math.floor((w - 12) / 15), i => range(Math.floor((h - 14) / 24), j => `<rect x="${x + 9 + i * 15}" y="${176 - h + 12 + j * 24}" width="6" height="11" ${c((i * 7 + j * 5 + x) % 4 ? 'top' : 'sun')} opacity=".85"/>`).join('')).join('')}<path d="M${x + w - 18} ${176 - h - 18}v-13h7v13Z" ${c(k)}/>`;
const PARIS = svg('paris', 'Paris in the evening. Old houses stand along a river. A man in an old hat and a long coat stands in a small boat and looks at the water.',
  `<defs>${G('sky', '0,top 55,high 84,rose 100,gold')}${G('sea', '0,rose 14,sea 60,deepsea 100,top')}${G('hull', '0,brown 100,top')}<clipPath id="jo-cut"><rect width="400" height="340" rx="16" style="visibility:visible"/></clipPath></defs><g class="cut"><rect x="-900" y="-700" width="2200" height="877" ${u('sky')}/>
<g transform="translate(-30 0)">${range(17, i => house(-560 + i * 70, 68, 62 + (i * 37 % 5) * 12, i % 2 ? 'house1' : 'house2')).join('')}</g><rect x="-900" y="174" width="2200" height="12" ${c('metal-4')}/><rect x="-900" y="186" width="2200" height="700" ${u('sea')}/>
<g class="flow" fill="none" stroke="var(--jo-pale)" stroke-width="2" stroke-linecap="round" opacity=".5" stroke-dasharray="34 60">${[206, 232, 268, 306, 350, 420].map((y, i) => `<path d="${wave(y, 2 + i, 60 + i * 14)}"${i > 2 ? ' opacity=".4"' : ''}/>`).join('')}</g></g>
<g class="bob"><path d="M96 246Q200 262 304 242L280 280Q196 290 122 280Z" ${u('hull')} class="edge"/><path d="M96 246Q200 262 304 242" class="pen" stroke="var(--jo-metal-1)" stroke-width="3"/>
<g transform="translate(196 250)"><path d="M-17 4L-13-50Q0-60 13-50L19 4Z" ${c('coat')} class="edge"/><path d="M-12-46L-31-22L-24-16L-8-30ZM12-46L34-26L29-19L9-30Z" ${c('coat')} class="edge"/><circle cx="35" cy="-22" r="4.500" ${c('skin')}/><circle cx="-28" cy="-17" r="4.500" ${c('skin')}/><path d="M-6-54H7V-60H-6Z" ${c('pale')}/><circle cx="1" cy="-68" r="10.500" ${c('skin')}/><path d="M-10-68Q-14-60-9-55L-6-66Z" ${c('pale')}/><path d="M-17-74Q0-82 18-73Q12-88 1-88Q-10-88-17-74Z" ${c('metal-4')} class="edge"/></g></g>
<text x="200" y="26" ${big}>Paris, 1732</text><text class="o-on k-ask" x="200" y="322" ${big}>How fast does the river run?</text>`);

/* what he does not have */
const NONE = svg('none', 'A pocket watch and a coil of rope, both crossed out.',
  `<defs>${G('gold2', '0,pale 45,sun 100,brown')}</defs><g transform="translate(112 170)"><circle r="58" ${u('gold2')}/><circle r="47" ${c('paper')}/><path d="M0-40V-34M0 34V40M-40 0H-34M34 0H40" stroke="var(--jo-ink)" stroke-width="4"/><path d="M0 0V-27M0 0L18 10" class="pen" stroke="var(--jo-ink)" stroke-width="5"/><path d="M-7-58V-68H7V-58" ${u('gold2')}/><circle cy="-78" r="10" class="pen" stroke="var(--jo-sun)" stroke-width="5"/><g class="o-on k-no1">${'<path d="M-56 56L56-56" class="pen" stroke="var(--jo-top)" stroke-width="15"/><path d="M-56 56L56-56" class="pen" stroke="var(--jo-tail)" stroke-width="9"/>'}</g></g>
<g transform="translate(288 170)"><g class="pen">${[0, 1, 2, 3].map(i => `<ellipse cy="${-27 + i * 17}" rx="${50 + i % 2 * 3}" ry="21" stroke="var(--jo-brown)" stroke-width="13"/><ellipse cy="${-27 + i * 17}" rx="${50 + i % 2 * 3}" ry="21" stroke="var(--jo-pale)" stroke-width="8" stroke-dasharray="9 3"/>`).join('')}<path d="M48 34Q66 56 40 66" stroke="var(--jo-pale)" stroke-width="8" stroke-dasharray="9 3"/></g><g class="o-on k-no2"><path d="M-56 56L56-56" class="pen" stroke="var(--jo-top)" stroke-width="15"/><path d="M-56 56L56-56" class="pen" stroke="var(--jo-tail)" stroke-width="9"/></g></g>
<text x="112" y="286" ${big}>clock</text><text x="288" y="286" ${big}>rope</text>`);

/* the two tubes. First above the river, then in it: the group moves down by 104. The water in a tube starts at the river's own height */
const Y = 196, DOWN = 104, glass = d => `<path d="${d}" class="pen" stroke="var(--jo-metal-1)" stroke-width="3.200"/><path d="${d}" fill="none" stroke="var(--jo-text)" stroke-width="1" opacity=".55" transform="translate(4 0)"/>`;
const TUBES = svg('tubes', 'Two glass tubes on a wooden board, over a river that runs from left to right. One is straight. The other is bent at the bottom, and its open end faces the stream. They go down into the water. In the bent tube the water climbs above the river.',
  `<defs>${G('deep', '0,sea 45,deepsea 100,top')}<clipPath id="jo-wet"><rect x="-20" y="${Y}" width="440" height="400" style="visibility:visible"/></clipPath></defs><g class="cut"><rect x="-900" y="${Y}" width="2200" height="700" ${u('deep')}/><path class="surf" d="${wave(Y, 3, 56)}" fill="none" stroke="var(--jo-pale)" stroke-width="3"/>
<g class="flow" fill="none" stroke="var(--jo-pale)" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="40 54" opacity=".6">${[222, 250, 306, 332].map(y => `<path d="M-900 ${y}H1300"/>`).join('')}</g></g>
<g class="dip"><rect x="102" y="16" width="196" height="150" rx="5" ${c('plank')} class="edge"/><path d="M190-70H210V16H190Z" ${c('plank')} class="edge"/><path d="M104 54H296M104 92H296M104 130H296" stroke="var(--jo-top)" stroke-width="1.500" opacity=".35"/>${range(13, i => `<path d="M${i % 4 ? 192 : 186} ${28 + i * 10.5}H${i % 4 ? 208 : 214}" stroke="var(--jo-pale)" stroke-width="2"/>`).join('')}
<g class="o-on k-one">${glass('M121 8V172M143 8V172')}</g><g class="o-on k-two">${glass('M255 8V142H214M277 8V150Q277 164 263 164H214')}</g></g>
<g class="o-on k-wet"><path d="M123.500 ${Y}H141.500V276H123.500Z" ${c('wet')}/><path d="M121 ${Y}H143" stroke="var(--jo-pale)" stroke-width="3"/><path d="M257.500 ${Y}H275V252Q275 266 263 266H214V248H257.500Z" ${c('wet')}/><rect class="rise" x="257.500" y="${Y - 78}" width="17.500" height="79" ${c('wet')}/><path class="cap" d="M257.500 ${Y - 78}H275" stroke="var(--jo-pale)" stroke-width="3"/></g>
<text class="o-on k-one t-up" x="132" y="4" text-anchor="middle">straight</text><text class="o-on k-two t-up" x="260" y="4" text-anchor="middle">bent</text>
<g class="o-on k-climb"><path d="M302 ${Y - 4}V${Y - 70}M292 ${Y - 60}L302 ${Y - 74}L312 ${Y - 60}" class="pen" stroke="var(--jo-sun)" stroke-width="6"/></g>`);

/* an airliner's nose with its tube */
const NOSE = svg('nose', 'The nose of an airliner in the air. A thin tube on it points forward, into the wind. Then a question mark.',
  `<defs>${G('air', '0,top 60,high 100,rose')}${G('body', '0,text 45,metal-1 80,metal-2 100,metal-3')}${G('pane', '0,cool 100,top')}</defs><g class="cut"><rect x="-900" y="-700" width="2200" height="1800" ${u('air')}/>
<g class="flow fast" fill="none" stroke="var(--jo-pale)" stroke-width="3" stroke-linecap="round" stroke-dasharray="46 80" opacity=".7"><path d="M-900 64H1300M-900 104H150M-900 236H96M-900 264H96M-900 308H1300"/></g>
<g><path d="M1300 78H262C208 80 138 128 112 176C104 194 112 214 150 230C190 246 250 252 300 252H1300Z" ${u('body')} class="edge"/><path d="M186 128L204 108Q222 96 244 94L240 130Z" ${u('pane')} class="edge"/><path d="M252 93H286L284 130H249Z" ${u('pane')} class="edge"/>${[330, 368, 406, 444, 482].map(x => `<rect x="${x}" y="122" width="16" height="24" rx="7" ${c('high')}/>`).join('')}
<path d="M182 236V252H122" fill="none" stroke="var(--jo-top)" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M182 236V252H122" fill="none" stroke="var(--jo-sun)" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></g></g>
<g class="o-on k-here"><path d="M160 312L146 274M138 286L145 271L158 280" class="pen" stroke="var(--jo-text)" stroke-width="4"/><text x="170" y="326" ${big}>the tube</text></g>
<g class="o-on k-how"><circle cx="70" cy="196" r="29" ${c('paper')}/><text class="w" x="70" y="210" text-anchor="middle" style="font:400 42px var(--f-serif)">?</text></g>`);

/* the one table of times; a recording brings its own. moves: seconds after the sentence's start, at the word the thing belongs to */
const LINES = [
  { t: 0, scene: 'paris', say: 'Paris, 1732.' },
  { t: 2.5, scene: 'paris', say: 'Henri Pitot wants to know how fast a river runs.', moves: { ask: 1.57 } },
  { t: 6.06, scene: 'none', say: 'He has no clock with him. No measuring rope.', moves: { no1: 0.5, no2: 2.26 } },
  { t: 9.27, scene: 'tubes', say: 'Just two glass tubes.', moves: { one: 0.4, two: 0.93 } },
  { t: 11.49, scene: 'tubes', say: 'One is straight. One is bent at the bottom, to face the stream.' },
  { t: 15.83, scene: 'tubes', say: 'He lowers them into the water... and looks.', moves: { dip: 0.14, wet: 0.93 } },
  { t: 19.1, scene: 'tubes', say: 'In the bent one, the water climbs!', moves: { climb: 1.38 } },
  { t: 22.25, scene: 'nose', say: 'Today, every airliner carries a tube like that.', moves: { here: 1.79 } },
  { t: 25.35, scene: 'nose', say: 'So how can a tube feel speed?', moves: { how: 0.36 } }];

const mix = s => s.split(' ').map(m => { const [n, a, p, b] = m.split(','); return `--jo-${n}:color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`; }).join(';');
const CSS = `.jo{${mix('rose,tail,46,high gold,sun,70,tail brown,tail,45,metal-4 plank,sun,34,metal-4 sea,cold,48,high deepsea,cold,18,top pale,text,72,cool wet,cool,86,high house1,high,62,metal-4 house2,high,40,metal-4 coat,port,52,metal-4 skin,sun,34,paper')}}
.jo .pen{fill:none;stroke-linecap:round;stroke-linejoin:round}.jo .edge{stroke:var(--jo-top);stroke-width:1.4}
.jo .flow{animation:jo-flow 2.6s linear infinite}.jo .flow.fast{animation:jo-fast .7s linear infinite}.jo .s-tubes .flow{animation:jo-run 1.5s linear infinite}
.jo .dip{transition:transform 1.3s ease-in-out}.m-dip .dip{transform:translateY(${DOWN}px)}.m-dip .t-up{opacity:0!important}
.jo .rise{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform 1.5s ease-out}.jo .cap{transform:translateY(78px);transition:transform 1.5s ease-out}.m-climb .rise,.m-climb .cap{transform:none}
@keyframes jo-flow{to{stroke-dashoffset:-94}}@keyframes jo-run{to{stroke-dashoffset:-94}}@keyframes jo-fast{to{stroke-dashoffset:-126}}
@media (max-height:480px) and (min-width:560px){.jo .cut{clip-path:url(#jo-cut)}}`;

window.JetOpen.make({ id: 't4', lines: LINES, end: 27.78, css: CSS, voice: () => window.T4_OPEN_VOICE, scenes: { paris: PARIS, none: NONE, tubes: TUBES, nose: NOSE },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course. Its aircraft carries such a tube, too.',
    can: 'At the end you can read a pressure from water in a bent tube, turn it into a speed, and find where a narrow duct has its lowest pressure. Then you measure how much air our engine takes in.' } });
})();
