/* t2 · the opening: how much work can a fire give? The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   The story is Sadi Carnot's, 1824, from Carnot's own book: "Réflexions sur la puissance motrice du feu", Paris, Bachelier 1824, in R. H. Thurston's English
   edition (Wiley, 1890), pages 5, 20, 25, 26, 31, 37 to 44 and 68; brief.md has the table.
   It asks and does not answer: whether all of the heat could become work is the guess of the Watch's step 2, so no word and no drawing here says it.
   Nobody is a portrait: Carnot is seen from behind. The machines are drawings of their kind, not of one machine. */
(function () {
'use strict';
const { lin, rad, svg, arrow, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const stars = many(46, i => `<circle${i % 5 ? '' : ' class="glow"'} cx="${(i * 97 + 31) % 1100 - 350}" cy="${(i * 61 + 17) % 230 - 130}" r="${[1, 1.4, .9, 1.8][i % 4]}" opacity="${[.5, .75, .4, .85][i % 4]}"/>`);
/* smoke that rises and grows: three puffs, one after the other */
const smoke = (x, y, k = 1, n = 4) => `<g transform="translate(${x} ${y}) scale(${k})" fill="var(--jo-metal-2)">${many(n, i => `<circle class="puff" style="--i:${i}" r="7"/>`)}</g>`;
const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${[['tail', 1, 0], ['sun', .72, 1], ['white', .42, 2]].map(([c, s, i]) => `<path class="fl" style="--i:${i}" d="${'M-24 0C-38-22-22-40-17-62C-8-52-6-44-5-36C2-50 4-68-2-90C20-72 26-54 22-38C27-42 29-48 29-54C40-32 36-14 24 0Z'.replace(/-?[\d.]+/g, n => r1(n * s))}" fill="var(--jo-${c})"/>`).join('')}</g>`;
const cap = (x, y, t, k) => `<text x="${x}" y="${y}" text-anchor="middle"${k ? ` class="o-on ${k}"` : ''}>${t}</text>`;

/* --- 1 · Paris, 1824: roofs with many chimneys, the two towers of Notre-Dame, the river; one tall new chimney smokes --- */
const house = (x, w, h, c) => `<g fill="var(--jo-${c})"><path d="M${x} 262V${262 - h}L${x + w * .1} ${240 - h}H${x + w * .9}L${x + w} ${262 - h}V262Z"/>${[.2, .62].map(k => `<rect x="${r1(x + w * k)}" y="${226 - h}" width="${r1(w * .13)}" height="18"/>`).join('')}</g><g fill="var(--jo-sun)" opacity=".8">${many(6, i => (x * 7 + i * 5) % 3 ? '' : `<rect x="${r1(x + w * (.18 + (i % 3) * .26))}" y="${276 - h + Math.floor(i / 3) * 22}" width="${r1(w * .1)}" height="10"/>`)}</g>`;
const tower = x => `<path d="M${x} 262V120H${x + 38}V262Z"/><rect x="${x - 3}" y="114" width="44" height="8"/>`;
const PARIS = svg('paris', 'Paris in the evening, 1824: roofs, the two towers of Notre-Dame and the river. The tall chimney of a steam engine smokes above them.',
  `<defs>${lin('eve', [[0, 'top', 0], [.55, 'dusk', .7], [1, 'sun', .5]])}${lin('river', [[0, 'dusk'], [.3, 'high'], [1, 'top']])}</defs><g fill="var(--jo-text)">${stars}</g><rect x="-900" y="60" width="2200" height="206" fill="url(#jo-eve)"/>
<g opacity=".5">${many(26, i => house(-520 + i * 56, 52, 34 + (i * 37) % 30, 'far'))}</g><g fill="var(--jo-mid)">${tower(212)}${tower(262)}<path d="M250 262V160L256 146L262 160V262ZM300 262V176H372L384 190V262Z"/><circle cx="256" cy="176" r="8" fill="var(--jo-sun)" opacity=".85"/></g><g fill="var(--jo-sun)" opacity=".55">${[222, 234, 272, 284].map(x => `<rect x="${x}" y="134" width="5" height="30"/>`).join('')}</g>
<path d="M96 262L102 96H124L130 262Z" fill="var(--jo-brick)"/><path d="M99 104H127V96H99Z" fill="var(--jo-wood-2)"/>${smoke(113, 88, 1.25, 5)}
${many(24, i => house(-560 + i * 62, 58, 14 + (i * 29) % 22, 'near'))}
<path d="M-900 262H1300V1000H-900Z" fill="url(#jo-river)"/><path d="M-900 262H1300" stroke="var(--jo-metal-3)" stroke-width="4"/><g stroke="var(--jo-sun)" stroke-width="2" stroke-linecap="round" opacity=".6">${many(26, i => `<path class="rip" style="--i:${i}" d="M${-420 + i * 47} ${278 + (i * 31) % 52}h${14 + (i * 13) % 22}"/>`)}</g>
<text x="268" y="52" text-anchor="middle" style="font-size:22px">Paris, 1824</text>`);

/* --- 2 · what steam does: a beam engine pumps a mine dry on the left, a paddle steamer crosses the sea on the right. Then two dice: by chance --- */
const DICE = (x, y, s, a, p) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="die"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * .2}" fill="var(--jo-paper)"/><g fill="var(--jo-top)">${p.map(([u, v]) => `<circle cx="${r1(u * s * .27)}" cy="${r1(v * s * .27)}" r="${r1(s * .09)}"/>`).join('')}</g></g></g>`;
const STEAM = svg('steam', 'Left, a steam engine rocks a long beam and pumps the water out of a mine. Right, a paddle steamer crosses the sea. Then two dice roll above them: the engines get better by chance.',
  `<defs>${lin('sea', [[0, 'high'], [1, 'top']])}${lin('soil', [[0, 'wood-3'], [.5, 'top']])}${lin('hull', [[0, 'metal-3'], [1, 'metal-4']])}${lin('glowsky', [[0, 'top', 0], [1, 'dusk', .8]])}${lin('shaft', [[0, 'cold', .85], [.1, 'cold', .6], [.19, 'cold', 0]])}</defs><g fill="var(--jo-text)">${stars}</g><rect x="-900" y="80" width="2200" height="136" fill="url(#jo-glowsky)"/>
<path d="M206 214H1300V1000H206Z" fill="url(#jo-sea)"/><g stroke="var(--jo-cool)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7">${many(18, i => `<path class="rip" style="--i:${i}" d="M${222 + i * 43 % 620} ${236 + i * 23 % 90}q8-7 16 0t16 0"/>`)}</g>
<path d="M-900 214H196L212 236L204 1000H-900Z" fill="url(#jo-soil)"/><path d="M-900 214H196" stroke="var(--jo-wood-2)" stroke-width="4"/>
<path d="M24 216H52V1000H24Z" fill="var(--jo-top)"/><path class="k-low" d="M26 268H50V1000H26Z" fill="url(#jo-shaft)"/>
<path d="M84 214V132L120 108L156 132V214Z" fill="var(--jo-brick)"/><path d="M78 134L120 104L162 134" fill="none" stroke="var(--jo-metal-3)" stroke-width="6" stroke-linejoin="round"/><path d="M142 116V62H158V128Z" fill="var(--jo-brick)"/>${smoke(150, 54, 1, 4)}<rect x="110" y="168" width="24" height="46" rx="12" fill="var(--jo-sun)" opacity=".9"/>
<g class="beam"><path d="M30 127L124 121L128 133L30 137Z" fill="var(--jo-metal-1)"/></g><circle cx="86" cy="130" r="6" fill="var(--jo-metal-3)"/><g class="rodl"><path d="M38 132V262" stroke="var(--jo-metal-2)" stroke-width="5"/><rect x="29" y="248" width="18" height="16" rx="3" fill="var(--jo-metal-1)"/></g>
<g class="o-on k-mine"><path d="M22 206C6 204-8 208-10 224" fill="none" stroke="var(--jo-cool)" stroke-width="8" stroke-linecap="round"/></g>
<g class="ship"><path d="M232 200H372L360 232H246Z" fill="url(#jo-hull)" stroke="var(--jo-metal-1)" stroke-width="2"/><rect x="262" y="182" width="76" height="18" fill="var(--jo-metal-2)"/><rect x="296" y="122" width="15" height="62" fill="var(--jo-top)" stroke="var(--jo-metal-2)" stroke-width="2"/><path d="M254 200V112M350 200V128" stroke="var(--jo-wood-2)" stroke-width="4"/><path d="M256 116Q284 132 258 168Z" fill="var(--jo-paper)"/>${smoke(303, 114, 1.05, 4)}
<g transform="translate(300 214)"><circle r="25" fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="3"/><g class="wheel">${many(8, i => `<path transform="rotate(${i * 45})" d="M0-7V-22M-5-22H5" stroke="var(--jo-sun)" stroke-width="4" stroke-linecap="round"/>`)}</g></g></g><path class="o-on k-ship" d="M226 240q-10-6-20 0t-20 0M382 236q10-6 20 0" fill="none" stroke="var(--jo-text)" stroke-width="4" stroke-linecap="round"/>
<g class="o-on k-luck"><circle cx="200" cy="50" r="44" fill="var(--jo-top)" opacity=".75"/>${DICE(180, 56, 34, -14, [[-1, -1], [0, 0], [1, 1]])}${DICE(222, 44, 30, 18, [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]])}</g>`);

/* --- 3 · a young engineer at a desk by a window at night, from behind. No portrait --- */
const DESK = svg('desk', 'A young engineer sits at a desk by a window at night and writes by candlelight. We see only the back.',
  `<defs>${lin('coat', [[0, 'metal-3'], [.5, 'metal-4'], [1, 'top']])}${lin('wood', [[0, 'wood-1'], [.12, 'wood-2'], [1, 'wood-3']])}${rad('lamp', [[0, 'sun', .75], [.4, 'sun', .22], [1, 'sun', 0]])}${lin('sky', [[0, 'top'], [1, 'high']])}</defs>
<rect x="-900" y="-400" width="2200" height="1400" fill="var(--jo-room)"/><g><path d="M222 24H352V190H222Z" fill="url(#jo-sky)" stroke="var(--jo-wood-2)" stroke-width="7"/><g fill="var(--jo-text)">${many(12, i => `<circle${i % 3 ? '' : ' class="glow"'} cx="${232 + i * 41 % 110}" cy="${36 + i * 29 % 92}" r="1.5"/>`)}</g><circle cx="320" cy="58" r="13" fill="var(--jo-paper)" opacity=".9"/><path d="M226 186V160L240 148L256 160V150H270V166L290 152L312 164V146H324V170L348 160V186Z" fill="var(--jo-near)"/><path d="M287 24V190M222 106H352" stroke="var(--jo-wood-2)" stroke-width="5"/></g>
<ellipse cx="112" cy="166" rx="230" ry="170" fill="url(#jo-lamp)"/><path d="M-900 226H1300V246H-900Z" fill="url(#jo-wood)"/><path d="M-900 246H1300V1000H-900Z" fill="var(--jo-wood-3)"/><path d="M-900 246H1300V262H-900Z" fill="var(--jo-top)" opacity=".5"/>
<g fill="var(--jo-paper)"><path d="M62 224L78 206H150L142 224Z"/><path d="M250 224L256 212H316L322 224Z" opacity=".85"/><path d="M254 212L262 202H318L314 212Z" opacity=".7"/></g><path d="M84 218H130M88 213H134" stroke="var(--jo-metal-3)" stroke-width="1.6"/>
<rect x="102" y="164" width="12" height="42" rx="2" fill="var(--jo-white)"/><path d="M94 210H122L118 204H98Z" fill="var(--jo-sun)"/>${flame(108, 164, .34)}
<path d="M96 340C96 262 112 214 158 200L180 190H220L242 200C288 214 304 262 304 340V1000H96Z" fill="url(#jo-coat)"/><path d="M200 206V340" stroke="var(--jo-metal-3)" stroke-width="2" opacity=".6"/><path d="M168 198C180 182 220 182 232 198L226 212C214 202 186 202 174 212Z" fill="var(--jo-metal-1)"/><path d="M100 308C100 250 116 218 158 201" fill="none" stroke="var(--jo-sun)" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<g class="nod"><rect x="184" y="166" width="32" height="26" fill="var(--jo-skin)"/><ellipse cx="200" cy="138" rx="34" ry="40" fill="var(--jo-hair)"/><path d="M166 144C158 146 160 162 170 162ZM234 144C242 146 240 162 230 162Z" fill="var(--jo-skin)"/><path d="M168 128C164 108 176 94 192 98C200 88 226 94 232 112C240 126 236 148 230 160C222 172 178 172 170 160C164 150 164 138 168 128Z" fill="var(--jo-hair)"/><path d="M168 156C162 130 168 106 184 98" fill="none" stroke="var(--jo-sun)" stroke-width="3" stroke-linecap="round" opacity=".75"/></g>
<g class="o-on k-name"><rect x="122" y="284" width="156" height="34" rx="17" fill="var(--jo-top)"/>${cap(200, 307, 'Sadi Carnot')}</g>`);

/* --- 4 · the question itself: a fire below, and over it a weight that it lifts, higher and higher. Is there a lid? --- */
const FIRE = svg('fire', 'A fire, and beside it a tall scale of work. A weight rises along the scale, higher and higher. At the top stand a dashed line and a question mark: is there a limit?',
  `<defs>${rad('blaze', [[0, 'hot', .6], [1, 'hot', 0]])}${lin('steel', [[0, 'metal-3'], [.4, 'metal-1'], [1, 'metal-3']], ACROSS)}</defs><ellipse cx="124" cy="250" rx="210" ry="170" fill="url(#jo-blaze)"/>
<g stroke-linecap="round" stroke-width="15" stroke="var(--jo-wood-2)"><path d="M70 306L176 286M72 286L180 308"/></g>${flame(124, 292, 1.75)}${cap(124, 336, 'fire')}
<path d="M268 312V40" stroke="var(--jo-metal-3)" stroke-width="5" stroke-linecap="round"/><g stroke="var(--jo-metal-3)" stroke-width="3">${many(9, i => `<path d="M268 ${300 - i * 30}h14"/>`)}</g><g class="lift"><path d="M252 280H284" stroke="var(--jo-metal-1)" stroke-width="5"/><path d="M290 300L296 268H336L342 300Z" fill="url(#jo-steel)"/><path d="M308 268a8 8 0 0 1 16 0" fill="none" stroke="var(--jo-metal-1)" stroke-width="5"/></g>${cap(312, 336, 'work')}
<g class="o-on k-lid"><path d="M240 74H384" stroke="var(--jo-sun)" stroke-width="4" stroke-dasharray="11 9"/><text x="314" y="58" text-anchor="middle" style="font:400 58px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

/* --- 5 · a thin book between thick ones; then nobody comes. Later it opens: the question --- */
const book = (x, w, h, c) => `<rect x="${x}" y="${262 - h}" width="${w}" height="${h}" rx="2.500" fill="var(--jo-${c})"/><path d="M${x + 3} ${274 - h}H${x + w - 3}M${x + 3} 250H${x + w - 3}" stroke="var(--jo-paper)" stroke-width="2" opacity=".5"/>`;
const ROW = [[-6, 40, 150, 'wood-3'], [36, 34, 172, 'metal-3'], [72, 44, 158, 'brick'], [118, 38, 182, 'metal-4'], [158, 32, 164, 'wood-3'], [214, 42, 176, 'metal-3'], [258, 36, 156, 'brick'], [296, 46, 184, 'wood-3'], [344, 34, 166, 'metal-4'], [380, 42, 174, 'metal-3']];
const BOOK = svg('book', 'A shelf full of thick old books. Between them stands one very thin book. A spider lets itself down in front of it: nobody comes for it.',
  `<defs>${rad('shelf', [[0, 'sun', .3], [1, 'sun', 0]])}</defs><rect x="-900" y="-400" width="2200" height="1400" fill="var(--jo-room)"/><ellipse cx="202" cy="190" rx="220" ry="160" fill="url(#jo-shelf)"/><path d="M-900 48H1300V60H-900Z" fill="var(--jo-wood-3)"/>
${many(2, s => ROW.map(([x, w, h, c]) => book(x + (s ? 430 : -430), w, h, c)).join(''))}${ROW.map(b => book(...b)).join('')}<path d="M-900 262H1300V282H-900Z" fill="var(--jo-wood-2)"/><path d="M-900 282H1300V292H-900Z" fill="var(--jo-top)"/>
<g class="thin"><rect x="195" y="122" width="12" height="140" rx="1.500" fill="var(--jo-paper)"/><path d="M198 136H204M198 250H204" stroke="var(--jo-tail)" stroke-width="3"/></g>
<g class="o-on k-web"><g class="spider"><path d="M201 60V96" stroke="var(--jo-text)" stroke-width="1.500"/><ellipse cx="201" cy="104" rx="7" ry="9" fill="var(--jo-top)" stroke="var(--jo-text)" stroke-width="1.500"/><path d="M194 99L184 92M194 104H182M195 109L185 117M208 99L218 92M208 104H220M207 109L217 117" stroke="var(--jo-text)" stroke-width="1.800" fill="none" stroke-linecap="round"/></g></g>${cap(201, 322, 'one thin book', 'k-thin')}`);
const ASK = svg('ask', 'The thin book lies open. One page has lines of writing, the other only a large question mark.',
  `<ellipse cx="200" cy="190" rx="270" ry="190" fill="url(#jo-shelf)"/><path d="M40 282L200 296L360 282V292L200 308L40 292Z" fill="var(--jo-tail)"/><path d="M46 80C96 62 156 66 200 88V294C156 272 96 268 46 284Z" fill="var(--jo-paper)"/><path d="M354 80C304 62 244 66 200 88V294C244 272 304 268 354 284Z" fill="var(--jo-white)"/><path d="M200 88V294" stroke="var(--jo-wood-2)" stroke-width="3"/>
<g stroke="var(--jo-metal-3)" stroke-width="3" stroke-linecap="round" fill="none">${many(8, i => `<path d="M68 ${104 + i * 20}C104 ${95 + i * 20} 146 ${97 + i * 20} ${i % 3 === 2 ? 148 : 180} ${(i % 3 === 2 ? 102 : 110) + i * 20}"/>`)}</g><text class="ink" x="278" y="236" text-anchor="middle" style="font:400 170px var(--f-serif)">?</text>`);

/* --- 6 · every engine that runs on heat: a car, a power station, an airliner. One after the other lights up --- */
const spot = (i, x, y, name, d) => `<g class="o-on k-e${i}"><circle cx="${x}" cy="${y}" r="56" fill="var(--jo-metal-4)" stroke="var(--jo-sun)" stroke-width="3"/><g transform="translate(${x} ${y})">${d}</g></g>${cap(x, y + 80, name, `k-e${i}`)}`;
const EVERY = svg('every', 'Three things that run on heat: a car, a power station and an airliner.',
  `<ellipse cx="200" cy="180" rx="270" ry="200" fill="url(#jo-blaze)" opacity=".7"/>
${spot(1, 96, 88, 'car', '<path d="M-40 14V0L-28-4L-16-20H14L28-4L40 0V14Z" fill="var(--jo-tail)"/><path d="M-12-15H-1V-4H-20ZM4-15H12L21-4H4Z" fill="var(--jo-top)"/><g fill="var(--jo-top)" stroke="var(--jo-metal-1)" stroke-width="4"><circle cx="-22" cy="15" r="8"/><circle cx="22" cy="15" r="8"/></g>')}
${spot(2, 304, 88, 'power station', '<path d="M-36 28C-28 6-28-8-32-26H-2C-6-8-6 6 2 28Z" fill="var(--jo-metal-1)"/><path d="M8 28V-2H40V28Z" fill="var(--jo-metal-3)"/><path d="M26-2V-34H35V-2Z" fill="var(--jo-tail)"/><path d="M14 8H20V15H14ZM27 8H33V15H27Z" fill="var(--jo-sun)"/><path d="M-27-32C-30-42-18-44-16-38C-10-46 2-40-4-32Z" fill="var(--jo-text)" opacity=".8"/>')}
${spot(3, 200, 226, 'airliner', '<g transform="rotate(-8)"><path d="M-44-20L-34-22L-22-6H26C40-6 46 0 46 4C46 8 38 10 26 10H-26C-34 10-38 4-40-2Z" fill="var(--jo-metal-1)"/><path d="M4 4L-14 28H-24L-12 4Z" fill="var(--jo-metal-3)"/><rect x="-6" y="13" width="19" height="9" rx="4.500" fill="var(--jo-tail)"/><path d="M-14 0H30" stroke="var(--jo-top)" stroke-width="3" stroke-dasharray="3 5"/></g>')}`);

/* --- 7 · our own engine: the course's 3D engine itself, drawn once by fun/engine-picture.mjs, seen from behind its cut side. Hot gas streams out, and it asks where to --- */
const E = window.T2_ENGINE, EW = 384, EH = r1(EW * E.h / E.w), EY = 40;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open and seen from behind. Its fire and its turbine glow, and hot gas streams out at the back. A question mark hangs in it.',
  `<defs>${lin('gas', [[0, 'white-hot', .9], [.35, 'hot', .6], [1, 'hot', 0]], ACROSS)}<filter id="jo-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs><ellipse cx="200" cy="170" rx="270" ry="180" fill="url(#jo-back2)"/><image href="${E.src}" x="8" y="${EY}" width="${EW}" height="${EH}"/>
<g class="o-on k-gas"><path class="glow" d="M252 146L560 96V300L262 206Z" fill="url(#jo-gas)" filter="url(#jo-soft)" style="mix-blend-mode:screen"/>${arrow(300, 156, 'out', 'white-hot', 0)}${arrow(306, 190, 'out', 'hot', 1)}</g>
<g class="o-on k-where"><text x="352" y="132" text-anchor="middle" style="font:400 84px var(--f-serif);fill:var(--jo-sun)">?</text></g><text x="96" y="44" text-anchor="middle" style="font-size:22px">ESN 011</text>${cap(330, 262, 'hot gas', 'k-gas')}`).replace('<defs>', '<defs>' + rad('back2', [[0, 'high', .9], [1, 'high', 0]]));

/* times and moves are the recording's (fun/open-voice.js), written here by the same script, so that a visitor without sound sees it at the same pace */
const LINES = [
  { t: 0, scene: 'paris', say: 'Paris, 1824. Steam engines are changing the world.' },
  { t: 5.14, scene: 'steam', say: 'They pump water out of mines, and push ships across the sea.', moves: { mine: 0.22, ship: 1.83 } },
  { t: 8.8, scene: 'steam', say: 'But people make them better... almost by chance.', moves: { luck: 2 } },
  { t: 12.75, scene: 'desk', say: 'Then a young engineer, Sadi Carnot, asks a bigger question.', moves: { name: 1.36 } },
  { t: 17.27, scene: 'fire', say: 'How much work can a fire give? Is there a limit?', moves: { rise: 0.36, lid: 1.98 } },
  { t: 20.96, scene: 'book', say: 'Carnot writes a thin book. Hardly anyone notices.', moves: { thin: 0.96, web: 1.94 } },
  { t: 24.94, scene: 'every', say: 'But the answer in it still holds, for every engine that runs on heat!', moves: { e1: 2.18, e2: 3.07, e3: 3.39 } },
  { t: 29.44, scene: 'ask', say: 'What was it? Let’s find out.' },
  { t: 32.03, scene: 'esn', say: 'And where does all the heat of our own engine go?', moves: { gas: 0.57, where: 1.18 } }];

const mix = (n, a, p, b) => `--jo-${n}:color-mix(in srgb,var(--${a}) ${p}%,var(--${b}));`;
const CSS = `.jo{${mix('wood-1', 'jo-sun', 58, 'jo-metal-2')}${mix('wood-2', 'fun-comb', 46, 'jo-metal-4')}${mix('wood-3', 'fun-comb', 24, 'jo-top')}${mix('brick', 'jo-tail', 44, 'jo-metal-4')}${mix('far', 'fun-flow', 9, 'jo-high')}${mix('mid', 'jo-far', 46, 'jo-top')}${mix('near', 'jo-far', 20, 'jo-top')}${mix('dusk', 'jo-tail', 50, 'jo-high')}${mix('room', 'fun-comb', 9, 'jo-top')}${mix('skin', 'jo-tail', 40, 'jo-paper')}${mix('hair', 'fun-comb', 30, 'jo-top')}--jo-white:var(--temp-6)}
.jo .puff{opacity:0;animation:t2o-puff 3.2s linear infinite;animation-delay:calc(var(--i)*-.8s)}
.jo .fl{animation:t2o-fl .5s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.31s);transform-box:fill-box;transform-origin:50% 100%}
.jo .rip{animation:t2o-rip 2.4s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.5s)}
.jo .beam{transform-origin:86px 130px;animation:t2o-beam 1.5s ease-in-out infinite alternate}.jo .rodl{animation:t2o-rod 1.5s ease-in-out infinite alternate}
.jo .ship{animation:t2o-ship 2.2s ease-in-out infinite alternate;transform-origin:300px 230px}.jo .wheel{animation:t2o-turn 2.6s linear infinite}
.jo .k-low{transition:transform 2.4s ease-in-out}.m-mine .k-low{transform:translateY(46px)}
.jo .die{transform:rotate(-200deg) scale(.4);transition:transform .7s cubic-bezier(.2,1.4,.5,1)}.m-luck .die{transform:none}
.jo .nod{transform-origin:200px 190px;transition:transform .8s ease-in-out}.m-name .nod{transform:rotate(-5deg)}
.jo .lift{transition:transform 2.4s cubic-bezier(.3,.1,.4,1)}.m-rise .lift{transform:translateY(-150px)}
.jo .spider{transform:translateY(-60px);transition:transform 1.3s ease-out}.m-web .spider{transform:none}
.jo .ink{fill:var(--jo-ink)}.jo.o-end .s-esn text{font-size:22px}
@keyframes t2o-puff{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.6}100%{transform:translate(34px,-62px) scale(2.2);opacity:0}}
@keyframes t2o-fl{from{scale:1 .94}to{scale:.95 1.06}}@keyframes t2o-rip{from{transform:translateX(-5px);opacity:.35}to{transform:translateX(5px);opacity:1}}
@keyframes t2o-beam{from{transform:rotate(7deg)}to{transform:rotate(-7deg)}}@keyframes t2o-rod{from{transform:translateY(-6px)}to{transform:translateY(6px)}}
@keyframes t2o-ship{from{transform:rotate(-1.5deg)}to{transform:rotate(1.5deg)}}@keyframes t2o-turn{to{transform:rotate(360deg)}}`;

window.JetOpen.make({ id: 't2', lines: LINES, end: 34.4, css: CSS, voice: () => window.T2_OPEN_VOICE,
  scenes: { paris: PARIS, steam: STEAM, desk: DESK, fire: FIRE, book: BOOK, every: EVERY, ask: ASK, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can find the most work any engine can give, how much entropy a real machine makes, what that costs, and how to win work back from hot exhaust.' } });
})();
