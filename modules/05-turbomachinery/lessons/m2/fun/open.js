/* m2 · the opening: Turbinia, the first ship with a turbine, races past the navy's ships in 1897. The player is kit/fun/open.js; here are the words,
   the times, the drawings and the card. Every fact is from Parsons' own lecture of 1911 or from the museums that keep the boat and its model; brief.md
   ("The opening") gives the page of each. The opening names nobody and gives no speed, because the sources differ. The drawings are simple shapes, not
   to scale. Five wheels are drawn in the turbine for "many": the number of our own turbine's stages is the question of the Do and is never shown. */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), D = Math.PI / 180;
const cloud = (x, y, k, o) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-70 22C-92 20-92-6-68-8C-66-30-34-36-22-20C-10-40 26-36 30-14C54-20 74-2 62 14C60 22 50 24 42 22Z" fill="var(--jo-metal-2)" opacity="${o}"/>`;
const wave = (y, n, c, o) => `<path class="wv" style="--i:${n}" d="M-900 ${y}${Array.from({ length: 56 }, () => 'q10-5 20 0t20 0').join('')}" fill="none" stroke="var(--jo-${c})" stroke-width="2" opacity="${o}"/>`;

/* --- 1 · the review: grey warships in two rows, smoke from their coal, flags; the little boat between the rows and you --- */
const ship = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22-40C-34-58-60-54-78-66M10-40C-2-58-28-54-46-66" fill="none" stroke="var(--jo-metal-3)" stroke-width="9" stroke-linecap="round" opacity=".45"/><path d="M-92-12H92L82 10H-80Z" fill="var(--jo-${c})"/><path d="M-60-12V-22H-42V-12ZM-34-12V-28H34V-12ZM44-12V-22H64V-12Z" fill="var(--jo-${c})"/><path d="M-26-28V-44H-14V-28ZM6-28V-44H18V-28Z" fill="var(--jo-sun)"/><path d="M-50-22V-60M50-22V-60" stroke="var(--jo-${c})" stroke-width="2.500"/><path d="M-50-60L-90-14M-50-60L50-60L90-14" fill="none" stroke="var(--jo-metal-1)" stroke-width="1" opacity=".6"/>${[-34, -18, -2, 14, 30].map((a, i) => `<path d="M${a}-60h9l-4.500 8Z" fill="var(--jo-${i % 2 ? 'paper' : 'tail'})"/>`).join('')}<path d="M-88-4H88" stroke="var(--jo-top)" stroke-width="1.500" opacity=".5"/></g>`;
const BOAT = `<g class="foam"><path d="M-96 8C-120 2-150 10-190 6C-160 14-130 14-96 14Z" fill="var(--jo-text)" opacity=".85"/><path d="M92 8C104-6 112-6 118-2C112 4 108 10 92 12Z" fill="var(--jo-text)" opacity=".9"/></g><path d="M-96-8H60L104-12L92 12H-90Z" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width="1.500"/><path d="M-90 4H96" stroke="var(--jo-tail)" stroke-width="3"/><path d="M-6-9V-44H12V-9Z" fill="var(--jo-sun)" stroke="var(--jo-top)" stroke-width="1.500"/><path d="M-6-38H12" stroke="var(--jo-top)" stroke-width="4"/><path d="M22-9V-20H48V-9Z" fill="var(--jo-metal-2)"/><path d="M66-10V-40M-70-8V-34" stroke="var(--jo-metal-1)" stroke-width="2.500"/><path d="M-70-34h-14l4 5l-4 5h14Z" fill="var(--jo-tail)"/><path class="puff" d="M2-50C-12-62-40-56-60-66C-86-76-108-64-126-72" fill="none" stroke="var(--jo-metal-2)" stroke-width="11" stroke-linecap="round" opacity=".5"/>`;
const FLEET = svg('fleet', 'Two long rows of grey warships lie still on the sea, with flags and smoking funnels. A tiny boat with one funnel races past them, with foam at its bow.',
  `<defs>${lin('sea', [[0, 'metal-3'], [1, 'top']])}</defs>${cloud(84, 40, 1.2, .3)}${cloud(320, 60, 1.4, .24)}<g class="hz"><path d="M-900 158H1300V900H-900Z" fill="url(#jo-sea)"/></g>
${Array.from({ length: 17 }, (_, i) => ship(-616 + i * 82, 157, .34, 'metal-3')).join('')}${wave(174, 1, 'metal-2', .4)}${[-330, -180, -30, 120, 270, 420, 570].map(x => ship(x, 224, .7, 'metal-4')).join('')}${wave(236, 2, 'metal-1', .35)}
<g class="hz">${wave(306, 3, 'metal-1', .3)}${wave(330, 1, 'metal-1', .25)}</g><g class="dash"><g transform="translate(0 284) scale(.62)"><g class="bobs">${BOAT}</g></g></g>
<g class="o-on k-name"><text x="200" y="324" text-anchor="middle">Turbinia, 1897</text></g>`);

/* --- 2 · inside: steam blows through wheels of blades on one shaft, in a casing that gets wider --- */
const WX = [112, 152, 196, 244, 296], WR = [30, 38, 47, 57, 68], CY = 172;
const wheel = (x, r, i) => { const w = 9 + i * 1.5; return `<g><rect x="${r1(x - w / 2)}" y="${CY - r}" width="${r1(w)}" height="${2 * r}" rx="3" fill="var(--jo-metal-4)" stroke="var(--jo-metal-2)" stroke-width="1"/><g clip-path="url(#jo-w${i})"><g class="blades" style="--i:${i}">${Array.from({ length: 18 }, (_, k) => `<path d="M${r1(x - w / 2)} ${CY - r - 16 + k * 10}l${r1(w)} 5v3l${-r1(w)}-5Z" fill="var(--q-swirl,var(--jo-sun))"/>`).join('')}</g></g></g>`; };
const INSIDE = svg('inside', 'A turbine cut open. Steam blows from the left through wheels of blades on one shaft, and the shaft turns.',
  `<defs>${lin('cs', [[0, 'metal-1'], [1, 'metal-3']])}${WX.map((x, i) => { const w = 9 + i * 1.5; return `<clipPath id="jo-w${i}"><rect x="${r1(x - w / 2)}" y="${CY - WR[i]}" width="${r1(w)}" height="${2 * WR[i]}"/></clipPath>`; }).join('')}</defs>
<path d="M74 ${CY - 44}L330 ${CY - 88}V${CY - 76}L74 ${CY - 34}ZM74 ${CY + 44}L330 ${CY + 88}V${CY + 76}L74 ${CY + 34}Z" fill="url(#jo-cs)"/><path d="M30 ${CY - 7}H384V${CY + 7}H30Z" fill="var(--jo-metal-2)"/><path class="sh" d="M30 ${CY - 2}H384" stroke="var(--jo-top)" stroke-width="2.500" stroke-dasharray="12 16"/>
${WX.map((x, i) => wheel(x, WR[i], i)).join('')}<g fill="none" stroke="var(--jo-text)" stroke-width="3.500" stroke-linecap="round">${[-1, 1].map(s => [18, 27].map((d, k) => `<path class="steam" style="--i:${k}" d="M20 ${CY + s * (d - 4)}L80 ${CY + s * d}L340 ${CY + s * (d * 2 + 8)}" stroke-dasharray="16 22" opacity=".85"/>`).join('')).join('')}</g>
<text x="52" y="${CY - 60}" text-anchor="middle">steam</text><g class="o-on k-turbine"><text x="208" y="${CY + 122}" text-anchor="middle">a turbine</text></g>`);

/* --- 3 · from above: one turbine on one shaft, then three, one after another, each on a shaft of its own --- */
const drum = (x, y, w, h) => `<g transform="translate(${x} ${y})"><path d="M${-w / 2} ${-h * .32}L${w / 2} ${-h / 2}V${h / 2}L${-w / 2} ${h * .32}Z" fill="var(--q-swirl,var(--jo-sun))" stroke="var(--jo-top)" stroke-width="2"/>${[-.25, 0, .25].map(k => `<path d="M${r1(k * w)} ${r1(-h * (.41 + k * .18))}V${r1(h * (.41 + k * .18))}" stroke="var(--jo-top)" stroke-width="2" opacity=".6"/>`).join('')}</g>`;
const screw = (x, y) => `<g transform="translate(${x} ${y})"><path class="screw" d="M-3-15Q5-8 0 0Q-5 8 3 15Q8 8 0 0Q-8-8-3-15Z" fill="var(--jo-sun)"/></g>`;
const rod = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="var(--jo-metal-1)" stroke-width="5"/>`;
const HULL = 'M20 170C20 128 40 118 90 116H250C310 118 356 142 388 170C356 198 310 222 250 224H90C40 222 20 212 20 170Z';
const THREE = svg('three', 'The boat from above. First, one turbine turned one shaft. Now three turbines share the work, each on its own shaft.',
  `${wave(66, 1, 'metal-2', .3)}<g class="hz">${wave(276, 2, 'metal-2', .3)}</g><path d="${HULL}" fill="var(--jo-metal-4)" stroke="var(--jo-metal-1)" stroke-width="3"/>
<g class="one">${rod(4, 180, 170)}${screw(6, 170)}${drum(210, 170, 88, 72)}<text x="210" y="262" text-anchor="middle">one turbine</text></g>
<g class="o-on k-three">${rod(4, 150, 138)}${rod(-6, 150, 170)}${rod(4, 150, 202)}${screw(6, 138)}${screw(-4, 170)}${screw(6, 202)}${drum(178, 138, 60, 24)}${drum(178, 202, 60, 27)}${drum(178, 170, 66, 31)}<text x="200" y="262" text-anchor="middle">three share the work</text></g>`);

/* --- 4 · one wheel from the front, and the question --- */
const PET = 26, one = i => `<path d="M-4-62Q6-84-2-112L10-114Q18-84 8-62Z" transform="rotate(${r1(i * 360 / PET)})" fill="var(--q-swirl,var(--jo-sun))" stroke="var(--jo-top)" stroke-width="1"/>`;
const WHEEL = svg('wheel', 'One wheel of blades from the front, turning. A question mark stands in the middle.',
  `<defs>${rad('dk', [[0, 'metal-1'], [1, 'metal-3']])}</defs><g transform="translate(200 168)"><g class="spin">${Array.from({ length: PET }, (_, i) => one(i)).join('')}<circle r="64" fill="url(#jo-dk)" stroke="var(--jo-top)" stroke-width="2"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${r1(48 * Math.cos(a * D))}" cy="${r1(48 * Math.sin(a * D))}" r="4" fill="var(--jo-metal-4)"/>`).join('')}</g><circle r="34" fill="var(--jo-top)"/><g class="o-on k-ask"><text y="15" text-anchor="middle" style="font-size:44px">?</text></g></g>`);

/* --- 5 · our own engine: the course's 3D engine, drawn once by lessons/f2/fun/engine-picture.mjs; a ring round its turbine; then the three letters --- */
const E = window.M2_ENGINE, EW = 344, EH = r1(EW * E.h / E.w), TX = 28 + EW * .7, TY = EH * .43;
const sign = (x, l, w, c, k) => `<g class="o-on k-${k}"><g transform="translate(${x} 282)"><circle r="25" fill="var(--jo-top)" stroke="${c}" stroke-width="4"/><text y="9" text-anchor="middle" style="font-size:28px">${l}</text><text y="48" text-anchor="middle">${w}</text></g></g>`;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open. A ring marks its turbine, right behind the fire. Then three letters light up: phi for the flow, psi for the work, and R for the share.',
  `<image href="${E.src}" x="28" y="0" width="${EW}" height="${EH}"/><text x="70" y="26" text-anchor="middle" style="font-size:20px">ESN 011</text>
<g class="o-on k-here"><circle class="glow" cx="${r1(TX)}" cy="${r1(TY)}" r="38" fill="none" stroke="var(--jo-sun)" stroke-width="4"/><text x="${r1(TX + 34)}" y="${r1(TY - 48)}" text-anchor="middle">turbine</text></g>
${sign(86, 'φ', 'flow', 'var(--q-axial,var(--jo-ok))', 'phi')}${sign(200, 'ψ', 'work', 'var(--q-swirl,var(--jo-tail))', 'psi')}${sign(314, 'R', 'share', 'var(--fun-violet,var(--jo-paper))', 'share')}`);

const LINES = [
  { t: 0, scene: 'fleet', say: 'This really happened. It is 1897, and the navy’s great ships lie in long rows.' },
  { t: 6.68, scene: 'fleet', say: 'A tiny boat races past them all!', moves: { dash: 0, name: 1.24 } },
  { t: 9.89, scene: 'inside', say: 'Inside, steam blows through wheels of blades. That is a turbine.', moves: { turbine: 2.97 } },
  { t: 14.62, scene: 'three', say: 'First, it had one turbine. Now... three share the work.', moves: { three: 2.42 } },
  { t: 18.69, scene: 'wheel', say: 'So how much can you ask... of one wheel of blades?', moves: { ask: 1.53 } },
  { t: 22.43, scene: 'esn', say: 'Our own engine has a turbine too, right behind the fire.', moves: { here: 0.86 } },
  { t: 25.86, scene: 'esn', say: 'How do you judge it? With three numbers. Let’s find them!', moves: { phi: 1.15, psi: 1.36, share: 1.54 } }];

const CSS = `.jo{--jo-back:linear-gradient(var(--jo-top),color-mix(in srgb,var(--jo-high) 70%,var(--jo-top)) 46%,var(--jo-top))}
.jo .wv{animation:m2o-wave 3s linear infinite;animation-duration:calc(2s + var(--i)*1s)}.jo .dash{transform:translateX(-90px);opacity:0}.m-dash .dash{transform:translateX(262px);opacity:1;transition:transform 3s cubic-bezier(.3,.1,.5,1),opacity .3s}.jo .bobs{animation:m2o-bob .5s ease-in-out infinite alternate}
.jo .blades{animation:m2o-bl .5s linear infinite}.jo .steam{animation:m2o-st .7s linear infinite;animation-delay:calc(var(--i)*-.3s)}.jo .sh{animation:m2o-sh .5s linear infinite}
.jo .one{transition:opacity .4s}.m-three .one{opacity:0}.jo .screw{animation:m2o-sc .3s linear infinite alternate}.jo .spin{animation:m2o-spin 5s linear infinite}
@keyframes m2o-wave{to{transform:translateX(-40px)}}@keyframes m2o-bob{from{transform:translateY(-1.500px) rotate(-1deg)}to{transform:translateY(1.500px) rotate(.4deg)}}@keyframes m2o-bl{to{transform:translateY(10px)}}@keyframes m2o-st{to{stroke-dashoffset:-38}}@keyframes m2o-sh{to{stroke-dashoffset:-28}}@keyframes m2o-sc{from{transform:scaleY(1)}to{transform:scaleY(-1)}}@keyframes m2o-spin{to{transform:rotate(360deg)}}`;

window.JetOpen.make({ id: 'm2', lines: LINES, end: 29.04, css: CSS, voice: () => window.M2_OPEN_VOICE,
  scenes: { fleet: FLEET, inside: INSIDE, three: THREE, wheel: WHEEL, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can judge any stage of a fan, a compressor or a turbine by three numbers, and choose the size of ESN 011’s turbine.' } });
})();
