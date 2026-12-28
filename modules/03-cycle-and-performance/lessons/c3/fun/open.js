/* c3 · the opening: the propeller that came back. The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   1973 to 1987, NASA's advanced turboprop. Every fact is from NASA's own two histories; brief.md ("The opening") gives the page for each. It names no company.
   It says nothing about wide or narrow, slow or fast, much or little air: step 6 of the Watch asks that. Gold is the fuel and the push (fun/look.css). */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1);
const drop = (x, y, k = 1, more = '') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-17C7-7 11-1 11 6A11 11 0 0 1-11 6C-11-1-7-7 0-17Z" ${more || 'fill="var(--jo-push)"'}/>`;
const cloud = (x, y, k, o) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-70 22C-92 20-92-6-68-8C-66-30-34-36-22-20C-10-40 26-36 30-14C54-20 74-2 62 14C60 22 50 24 42 22Z" fill="var(--jo-metal-3)" opacity="${o}"/>`;

/* --- 1 · the price: one drum of jet fuel, one coin before, three coins now --- */
const coin = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-34 0V11A34 12 0 0 0 34 11V0Z" fill="var(--jo-metal-3)"/><ellipse rx="34" ry="12" fill="var(--jo-sun)"/><ellipse rx="23" ry="7.500" fill="none" stroke="var(--jo-top)" stroke-width="2" opacity=".5"/></g>`;
const drum = `<path d="M-46-62V58A46 15 0 0 0 46 58V-62Z" fill="url(#jo-dr)"/><path d="M-46-22A46 15 0 0 0 46-22M-46 20A46 15 0 0 0 46 20" fill="none" stroke="var(--jo-top)" stroke-width="3" opacity=".55"/><ellipse cy="-62" rx="46" ry="15" fill="var(--jo-metal-1)"/><ellipse cx="16" cy="-62" rx="9" ry="3.500" fill="var(--jo-top)"/>${drop(0, 2, 1.5)}`;
const PRICE = svg('price', 'A drum of jet fuel. Before, it costs one coin. In 1973 it costs three.', `<defs>${lin('dr', [[0, 'metal-3'], [.35, 'metal-1'], [1, 'metal-3']], ACROSS)}${lin('fl', [[0, 'metal-4'], [1, 'top']])}</defs>
<g class="hz"><path d="M-900 246H1300V900H-900Z" fill="url(#jo-fl)"/></g><g transform="translate(200 176)">${drum}</g><text x="200" y="88" text-anchor="middle">jet fuel</text>
${coin(76, 248)}<text x="76" y="292" text-anchor="middle">before</text>${coin(324, 248)}<g class="o-on k-more"><g class="pile">${coin(324, 230)}${coin(324, 212)}</g></g><text x="324" y="292" text-anchor="middle">1973</text>`);

/* --- 2 · the drawing board: eight curved blades. "Never again" --- */
const blade = 'M-6-14C-17-34-19-58-4-76C6-88 22-93 34-90C22-78 12-64 9-46C7-34 8-24 7-13Z', prop = (n, at) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${r1(i * 360 / n)})" d="${blade}" ${at}/>`).join('');
const PAPER = svg('paper', 'A drawing board with the drawing of a propeller. It has eight curved blades. Somebody says: never again!', `<path d="M66 46L334 34L346 286L54 298Z" fill="var(--jo-metal-3)"/><path d="M78 58L322 47L333 275L67 286Z" fill="var(--jo-high)"/>
<g stroke="var(--jo-metal-1)" stroke-width="1" opacity=".22">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${105 + 28 * i} 57L${97 + 30 * i} 284"/>`).join('')}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${76 - 1.5 * i} ${90 + 34 * i}L${324 + 1.6 * i} ${80 + 34 * i}"/>`).join('')}</g>
<g transform="translate(198 170)"><circle r="98" fill="none" stroke="var(--jo-metal-1)" stroke-width="1.500" stroke-dasharray="4 7" opacity=".7"/><g class="draws" fill="none" stroke="var(--jo-text)" stroke-width="2.500" stroke-linejoin="round">${prop(8, '')}</g><circle r="16" fill="var(--jo-high)" stroke="var(--jo-text)" stroke-width="2.500"/><circle r="4" fill="var(--jo-text)"/></g>
<g transform="translate(300 262) rotate(-38)"><path d="M0-5H78V5H0Z" fill="var(--jo-push)"/><path d="M0-5L-16 0L0 5Z" fill="var(--jo-paper)"/><path d="M-10-2L-16 0L-10 2Z" fill="var(--jo-top)"/><rect x="78" y="-5" width="10" height="10" rx="2" fill="var(--jo-tail)"/></g>
<g class="o-on k-never"><path d="M214 2H384A12 12 0 0 1 396 14V48A12 12 0 0 1 384 60H352L362 84L330 60H214A12 12 0 0 1 202 48V14A12 12 0 0 1 214 2Z" fill="var(--jo-text)"/><text class="w" x="299" y="38" text-anchor="middle" style="font-size:21px">“Never again!”</text></g>`);

/* --- 3 · it flies: a white business jet with a blue stripe, its own two engines at the tail, the new propeller in front of its left wing. Simple shapes --- */
const JET = `<path d="M306 150L342 78H368L360 156Z" fill="url(#jo-fu)"/><path d="M326 74H394L400 80L392 84H330Z" fill="var(--jo-metal-1)"/>
<path d="M34 178C44 160 74 150 112 148L306 146C334 146 352 150 382 148C364 172 338 190 300 194L108 196C72 197 42 194 34 178Z" fill="url(#jo-fu)"/><path d="M36 182C120 176 250 176 352 166L344 173C250 184 120 185 46 190Z" fill="var(--jo-cold)"/>
<path d="M62 160L82 154L88 164L60 167Z" fill="var(--jo-top)"/><g fill="var(--jo-top)">${[116, 142, 168, 194, 220].map(x => `<ellipse cx="${x}" cy="163" rx="7.500" ry="5.500"/>`).join('')}</g>
<path d="M256 142C262 134 302 133 322 138L326 156C304 164 264 163 256 158Z" fill="var(--jo-metal-2)" stroke="var(--jo-top)" stroke-width="1.500"/><ellipse cx="257" cy="150" rx="3.500" ry="8.500" fill="var(--jo-top)"/>
<path d="M150 188L238 190L306 240H280Z" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width="1.500"/>
<path d="M142 203C150 193 176 192 206 199L258 214L204 219C174 221 150 218 142 209Z" fill="var(--jo-metal-2)" stroke="var(--jo-top)" stroke-width="1.500"/>
<g transform="translate(140 206)"><ellipse class="disc" rx="8" ry="29" fill="var(--jo-metal-1)" opacity=".32"/><g class="pr" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width=".8"><path d="M-2-3C-8-14-6-24 2-29C5-20 4-10 2-3Z"/><path d="M-2 3C-8 14-6 24 2 29C5 20 4 10 2 3Z"/><path d="M-2-2C-6-8-6-14-3-20C2-15 2-8 2-2Z"/><path d="M-2 2C-6 8-6 14-3 20C2 15 2 8 2 2Z"/></g><path d="M2-6C-6-6-13-3-15 0C-13 3-6 6 2 6Z" fill="var(--jo-tail)"/></g>`;
const FLY = svg('fly', 'A small white jet in flight, with a blue stripe. Its two engines are at the tail. In front of its left wing turns a propeller with curved blades. Of five drops of fuel, one is not needed.', `<defs>${lin('fu', [[0, 'text'], [1, 'metal-2']])}</defs><g class="back">${cloud(60, 60, 1.1, .5)}${cloud(330, 300, 1.5, .5)}${cloud(620, 40, 1.4, .45)}${cloud(-190, 290, 1.4, .5)}</g>
<g class="bob">${JET}<g class="o-on k-here"><path d="M112 252L132 236" stroke="var(--jo-sun)" stroke-width="4" stroke-linecap="round"/><text x="106" y="272" text-anchor="middle">the propeller</text></g></g>
<g class="o-on k-less"><g>${[0, 1, 2, 3].map(i => drop(60 + 38 * i, 34, 1.1)).join('')}${drop(212, 34, 1.1, 'fill="none" stroke="var(--jo-push)" stroke-width="2.500" stroke-dasharray="4 4"')}</g><text x="236" y="33">less than a jet</text><text x="236" y="54">engine then</text></g>`);

/* --- 4 · our own engine: the course's 3D engine, drawn once by fun/engine-picture.mjs. The fuel goes in; where does it go? --- */
const E = window.C3_ENGINE, EW = 380, EH = r1(EW * E.h / E.w), EY = 44;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open. Fuel runs into its fire. A question mark stands behind it.', `<image href="${E.src}" x="10" y="${EY}" width="${EW}" height="${EH}"/><text x="60" y="66" text-anchor="middle" style="font-size:20px">ESN 011</text>
<path d="M236-10V${EY + 88}" stroke="var(--jo-top)" stroke-width="12" stroke-linecap="round" opacity=".7"/><path class="fuel" d="M236-10V${EY + 88}" stroke="var(--jo-push)" stroke-width="6" stroke-linecap="round" stroke-dasharray="9 9"/>${drop(262, 24, .9)}<text x="280" y="32">fuel</text>
<g class="o-on k-what"><text x="352" y="${EY + 118}" text-anchor="middle" style="font-size:52px;fill:var(--jo-sun)">?</text></g>
<g class="o-on k-fan"><circle class="glow" cx="105" cy="${EY + 126}" r="15" fill="none" stroke="var(--jo-sun)" stroke-width="4"/><path d="M105 ${EY + 143}V292" stroke="var(--jo-sun)" stroke-width="3"/><text x="105" y="314" text-anchor="middle">a better fan?</text></g>`);

const LINES = [
  { t: 0, scene: 'price', say: 'It’s 1973. Jet fuel suddenly costs three times as much.', moves: { more: 2.4 } },
  { t: 4.6, scene: 'paper', say: 'So engineers at NASA go back to the propeller.' },
  { t: 8.7, scene: 'paper', say: '“Never again,” some people had said.', moves: { never: 0 } },
  { t: 11.6, scene: 'fly', say: 'But in 1987 it flies, on the wing of a small jet!', moves: { here: 1.8 } },
  { t: 16.8, scene: 'fly', say: 'And it needs at least a fifth less fuel.', moves: { less: .4 } },
  { t: 20.8, scene: 'esn', say: 'So what does a jet engine do with all that fuel?', moves: { what: 1.6 } },
  { t: 25.6, scene: 'esn', say: 'Let’s follow it through our engine... and build a better fan.', moves: { fan: 2.4 } }];

const CSS = `.jo{--jo-push:var(--fun-fuel,#ffc02e)}
.jo .pr{animation:c3o-turn .34s linear infinite}.jo .back{animation:c3o-back 16s linear infinite alternate}.jo .fuel{animation:c3o-fuel .8s linear infinite}
.jo .pile{transform:translateY(-26px);transition:transform .5s ease-in}.m-more .pile{transform:none}
@keyframes c3o-turn{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-1)}}@keyframes c3o-back{from{transform:translateX(-30px)}to{transform:translateX(90px)}}@keyframes c3o-fuel{to{stroke-dashoffset:-18}}`;

window.JetOpen.make({ id: 'c3', lines: LINES, end: 31, css: CSS, voice: () => window.C3_OPEN_VOICE,
  scenes: { price: PRICE, paper: PAPER, fly: FLY, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can follow the fuel’s power through an engine, say how much of it pushes and how much is lost, and find the smallest fan that reaches a goal.' } });
})();
