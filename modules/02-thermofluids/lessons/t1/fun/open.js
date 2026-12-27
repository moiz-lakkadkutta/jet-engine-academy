/* t1 · the opening: a fire without a match. The player is kit/fun/open.js; here are the words, the times, the drawings and the card.
   The fire piston: Henry Balfour, "The Fire-Piston", in Anthropological Essays presented to E. B. Tylor, Oxford 1907: pages 18, 19, 28 and 40; test/open.mjs quotes them.
   The tube is not a part of ESN 011: no number of the engine stands on it. The drawings show push, then glow; why it glows is the lesson's question, so no word here says it. */
(function () {
'use strict';
const { lin, rad, svg, arrow, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
/* the same "random" numbers on every visit */
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;

/* --- 1 · a forest at night: three rows of trees, one behind the other, and a little pile of twigs. Later the fire burns (k-lit) --- */
const stars = many(60, i => `<circle${i % 5 ? '' : ' class="glow"'} cx="${(i * 97 + 31) % 860 - 230}" cy="${(i * 61 + 17) % 290 - 170}" r="${[1, 1.4, .9, 1.8][i % 4]}" opacity="${[.55, .8, .45, .9][i % 4]}"/>`);
/* a broad tree: a trunk that spreads at the foot, a crown of round clouds of leaves */
const tree = (x, y, h, w, q) => { const c = y - h, t = w * .07; return `<path d="M${r1(x - t * 2.4)} ${y}C${r1(x - t)} ${r1(y - h * .16)} ${r1(x - t * .8)} ${r1(y - h * .5)} ${r1(x - t * .5)} ${r1(c)}H${r1(x + t * .5)}C${r1(x + t * .8)} ${r1(y - h * .5)} ${r1(x + t)} ${r1(y - h * .16)} ${r1(x + t * 2.6)} ${y}Z"/><path d="M${x} ${r1(y - h * .55)}L${r1(x + w * .3)} ${r1(c + h * .06)}M${x} ${r1(y - h * .62)}L${r1(x - w * .28)} ${r1(c + h * .02)}" stroke="currentColor" stroke-width="${r1(t * .8)}"/>${many(9, i => { const a = i / 9 * 6.28, k = .7 + q() * .5; return `<ellipse cx="${r1(x + Math.cos(a) * w * .36 * k)}" cy="${r1(c + Math.sin(a) * w * .17 * k)}" rx="${r1(w * (.17 + q() * .08))}" ry="${r1(w * (.1 + q() * .05))}"/>`; })}<ellipse cx="${x}" cy="${r1(c)}" rx="${r1(w * .36)}" ry="${r1(w * .19)}"/>`; };
/* a palm: a thin bent trunk and nine leaves that hang */
const palm = (x, y, h, lean, s) => { const X = x + lean, Y = y - h; return `<path d="M${x - s * .09} ${y}Q${r1(x + lean * .1)} ${r1(y - h * .55)} ${r1(X - s * .03)} ${Y}H${r1(X + s * .03)}Q${r1(x + lean * .1 + s * .12)} ${r1(y - h * .55)} ${r1(x + s * .11)} ${y}Z"/>${[-172, -150, -122, -98, -74, -48, -24, -4, 16].map((d, i) => { const a = d * Math.PI / 180, L = s * (.82 + (i % 3) * .1), ex = X + Math.cos(a) * L, ey = Y + Math.sin(a) * L * .55 + s * .36, mx = X + Math.cos(a) * L * .55, my = Y + Math.sin(a) * L * .72 - s * .08; return `<path d="M${X} ${Y}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}Q${r1(mx)} ${r1(my + s * .24)} ${X} ${r1(Y + s * .05)}Z"/>`; }).join('')}`; };
const row = (seed, y, step, h, w, c) => { const q = dice(seed); return `<g fill="var(--jo-${c})" style="color:var(--jo-${c})">${many(Math.ceil(1500 / step), i => { const x = Math.round(-550 + i * step + q() * step * .5), H = h * (.8 + q() * .5); return i % 3 === 1 ? palm(x, y + 8, r1(H * .92), r1((q() - .5) * 46), w * .62) : tree(x, y + 8, r1(H), w * (.85 + q() * .4), q); })}</g>`; };
const mist = (y, h, o) => `<rect x="-900" y="${y}" width="2200" height="${h}" fill="url(#jo-mist)" opacity="${o}"/>`;
const stick = (x1, y1, x2, y2, w, c = 'wood-2') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--jo-wood-3)" stroke-width="${w}"/><path d="M${x1 - 1} ${y1 - 1}L${x2 - 1} ${y2 - 1}" stroke="var(--jo-${c})" stroke-width="${r1(w * .5)}"/>`;
const TWIGS = `<g stroke-linecap="round" fill="none">${stick(150, 283, 246, 270, 7)}${stick(160, 268, 252, 284, 7)}${stick(166, 280, 206, 224, 6)}${stick(236, 280, 194, 222, 6)}${stick(182, 284, 208, 218, 6, 'wood-1')}${stick(222, 285, 197, 226, 5)}${stick(202, 287, 201, 220, 5, 'wood-1')}</g>`;
const flame = (c, k, i) => `<path class="fl" style="--i:${i}" transform="translate(201 280) scale(${k})" d="M-24 0C-38-22-22-40-17-62C-8-52-6-44-5-36C2-50 4-68-2-90C20-72 26-54 22-38C27-42 29-48 29-54C40-32 36-14 24 0Z" fill="var(--jo-${c})"/>`;
/* a match, a spark, a flame: none of them, one after the other */
const no = (i, x, d) => `<g class="o-on k-no${i}" transform="translate(${x} 58)" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle r="31" fill="var(--jo-top)" stroke="var(--jo-metal-3)" stroke-width="2"/><g stroke="var(--jo-metal-1)" stroke-width="3">${d}</g><path d="M-22 22L22-22" stroke="var(--jo-top)" stroke-width="9"/><path d="M-22 22L22-22" stroke="var(--jo-tail)" stroke-width="4"/></g>`;
const NIGHT = svg('night', 'A dark forest at night, under the stars. On the ground lies a little pile of twigs. Later a small fire burns there.',
  `<defs>${lin('mist', [[0, 'high', 0], [.6, 'high', .8], [1, 'high', 0]])}${lin('stone', [[0, 'metal-3'], [.5, 'metal-4'], [1, 'top']])}${lin('gr', [[0, 'near'], [.13, 'top']])}${rad('moon', [[0, 'cool', .3], [1, 'cool', 0]])}${rad('warm', [[0, 'sun', .6], [.4, 'hot', .24], [1, 'hot', 0]])}</defs><g><g fill="var(--jo-text)">${stars}</g>
${row(71, 226, 88, 150, 96, 'far')}${mist(120, 130, .75)}${row(29, 238, 138, 205, 132, 'mid')}${mist(170, 84, .5)}
<path d="M-900 236C-300 226 60 232 200 232S700 226 1300 236V1000H-900Z" fill="url(#jo-gr)"/><ellipse class="k-cool" cx="200" cy="278" rx="190" ry="40" fill="url(#jo-moon)"/>
<g class="o-on k-lit"><ellipse cx="200" cy="240" rx="330" ry="190" fill="url(#jo-warm)"/><ellipse cx="200" cy="284" rx="170" ry="30" fill="url(#jo-warm)"/></g>
<g fill="var(--jo-top)" style="color:var(--jo-top)">${palm(-24, 330, 290, 34, 128)}${palm(436, 336, 262, -40, 120)}${many(2, i => `<g transform="translate(${i ? 452 : -52} 350) scale(${i ? -1 : 1} 1)">${[-86, -66, -46, -26, -10].map(a => `<path transform="rotate(${a})" d="M0 0C30-15 82-15 118 0C82 13 30 13 0 0Z"/>`).join('')}</g>`)}</g></g>
<g fill="url(#jo-stone)">${[[132, 286, 13], [152, 297, 14], [180, 303, 15], [212, 304, 14], [242, 299, 15], [266, 288, 13]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * .62)}"/>`).join('')}</g>
${TWIGS}<g class="o-on k-lit">${flame('tail', 1, 0)}${flame('sun', .72, 1)}${flame('white', .42, 2)}<g fill="var(--jo-sun)">${many(7, i => `<circle class="sp" style="--i:${i}" cx="${178 + i * 31 % 47}" cy="${204 - i * 29 % 80}" r="${i % 2 ? 1.6 : 2.2}"/>`)}</g>
<text x="200" y="48" text-anchor="middle" style="font-size:20px">South-East Asia</text></g>
<g class="k-none">${no(1, 116, '<path d="M15 19L-7-9" stroke-width="4"/><ellipse transform="translate(-11 -14) rotate(-38)" rx="5.500" ry="8" fill="var(--jo-tail)" stroke="none"/>')}${no(2, 200, '<path d="M0-18V-9M0 9V18M-18 0H-9M9 0H18M-12-12L-7-7M7 7L12 12M12-12L7-7M-7 7L-12 12"/>')}${no(3, 284, '<path d="M0 17C-15 17-15 2-7-5C-5-1-3 0-1 0C1-8-1-14-4-19C10-13 18 4 11 12C8 16 4 17 0 17Z"/>')}</g>`);

/* --- 2 · the fire piston, cut open. y = 0 is the mouth of the tube, x = 0 its middle. UP and IN: where the tip of the stick stands, before and after the push --- */
const DEEP = 146, UP = 12, IN = 124, RO = 132, HB = 17, q2 = dice(47);
const DOTS = Array.from({ length: 28 }, (_, i) => ({ x: r1(-13 + (i * 11 % 27) + q2() * 1.4 - .7), f: (i + .5) / 28 * .9 + .05 }));   // f: how far down the air a dot stands
const SHELL = 'M-31 0H31C35 0 36 4 36 9C36 15 33 17 33 22C40 40 43 62 43 84C43 106 40 124 33 138C33 142 37 144 37 150C37 160 26 168 0 170C-26 168-37 160-37 150C-37 144-33 142-33 138C-40 124-43 106-43 84C-43 62-40 40-33 22C-33 17-36 15-36 9C-36 4-35 0-31 0Z';
const tube = `<path d="${SHELL}" fill="url(#jo-cut)" stroke="var(--jo-wood-3)" stroke-width="4.5" stroke-linejoin="round"/><g fill="none" stroke="var(--jo-wood-2)" stroke-width="1.3" opacity=".6">${[23, 29, 35].map((x, i) => `<path d="M${x} ${28 + i * 14}C${x + 3} 60 ${x + 3} 104 ${x - 1} ${134 - i * 12}M-${x} ${28 + i * 14}C-${x + 3} 60-${x + 3} 104-${x - 1} ${134 - i * 12}"/>`).join('')}<path d="M-24 156Q0 164 24 156"/></g><path d="M-${HB} 0V${DEEP - 5}Q-${HB} ${DEEP} -${HB - 5} ${DEEP}H${HB - 5}Q${HB} ${DEEP} ${HB} ${DEEP - 5}V0Z" fill="url(#jo-bore)" stroke="var(--jo-wood-3)" stroke-width="1.6"/>`;
/* the end of the stick: thread wound round it, and a hollow with the tinder in it; at y = 0 it ends */
const fuzz = c => many(9, i => `<path d="M${-6 + i * 1.5} ${-2.5 - i % 3}q${i % 2 ? 2.4 : -2.2}-2.6 ${i % 3 - 1}-5.4" stroke="var(--jo-${c[i % c.length]})" stroke-width="1.7" fill="none" stroke-linecap="round"/>`);
const END = `<path class="tip" d="M-15.500-34H15.500V-3Q15.500 0 12.500 0H9C9-8 6-12 0-12S-9-8-9 0H-12.500Q-15.500 0-15.500-3Z" fill="url(#jo-rod)"/><path d="M-9 0C-9-8-6-12 0-12S9-8 9 0Z" fill="var(--jo-top)"/><g stroke="var(--jo-paper)" stroke-width="2.1" stroke-linecap="round">${[-29, -26, -23, -20].map(y => `<path d="M-16 ${y + .8}L16 ${y - .8}"/>`).join('')}</g>${fuzz(['wood-2', 'wood-1'])}`;
const HOT = `<g class="k-glow o-on"><circle cy="-4" r="26" fill="url(#jo-ember)"/>${fuzz(['hot', 'white-hot', 'white'])}<ellipse class="glow" cy="-3.500" rx="7" ry="3.600" fill="var(--jo-white)" opacity=".8"/></g>`;
const ROD = `<rect x="-13.500" y="${-RO}" width="27" height="${RO - 32}" fill="url(#jo-rod)"/><path d="M-19 ${-RO - 5}H19V${-RO + 4}Q0 ${-RO + 9} -19 ${-RO + 4}Z" fill="url(#jo-rod)" stroke="var(--jo-wood-3)" stroke-width="1"/><ellipse cy="${-RO - 21}" rx="25" ry="18" fill="url(#jo-knob)"/><path d="M-22 ${-RO - 14}Q0 ${-RO - 6} 22 ${-RO - 14}" fill="none" stroke="var(--jo-wood-3)" stroke-width="1.5" opacity=".7"/>`;
const dots = (a, b, ga, gb, r) => DOTS.map((d, i) => `<g class="dot" style="--y:${r1(b + d.f * gb - a - d.f * ga)}px"><circle class="jig" style="--i:${i}" cx="${d.x}" cy="${r1(a + d.f * ga)}" r="${r}"/></g>`).join('');
const GA = DEEP - UP, GB = DEEP - IN, TX = 142, TY = 166, LX = 306, LY = 184, LK = 3.1;
const airIn = (y, h) => `<rect x="${-HB + 1}" y="${y}" width="${2 * HB - 2}" height="${h}" rx="3"`;
const lead = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--jo-metal-1)" stroke-width="1.8"/><circle cx="${x2}" cy="${y2}" r="3" fill="var(--jo-metal-1)"/>`;
/* the lens looks at the tip and stays with it: in it the floor of the tube comes up */
const LENS = `<g clip-path="url(#jo-lens)"><circle cx="${LX}" cy="${LY}" r="70" fill="var(--jo-top)"/><g transform="translate(${LX} ${LY - 4}) scale(${LK})"><path d="M-40-40H40V40H-40Z" fill="url(#jo-cut)"/><rect x="${-HB}" y="-40" width="${2 * HB}" height="80" fill="var(--jo-top)"/><g class="hush">${airIn(0, 40)} fill="var(--jo-cold)" opacity=".34"/></g><g class="heat">${airIn(0, 40)} fill="url(#jo-hot)"/></g>
<g class="floor" style="--y:${GB - GA}px"><path d="M-40 ${GA}H40V${GA + 180}H-40Z" fill="url(#jo-cut)"/><path d="M-${HB} ${GA}H${HB}" stroke="var(--jo-wood-3)" stroke-width="2"/></g>
<g class="air">${dots(0, 0, GA, GB, 1.7)}</g>${END}${HOT}</g></g><circle cx="${LX}" cy="${LY}" r="70" fill="none" stroke="url(#jo-rim)" stroke-width="6"/><path d="M${LX - 50} ${LY - 34}A60 60 0 0 1 ${LX - 20} ${LY - 57}" fill="none" stroke="var(--jo-text)" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
const look = (y, c) => `<path class="${c}" d="M${TX + 17} ${y - 9}L${LX - 58} ${LY - 44}M${TX + 17} ${y + 5}L${LX - 56} ${LY + 46}" stroke="var(--jo-metal-1)" stroke-width="1.5" opacity=".75"/>`;
/* the gradients stand once, in the drawing of the piston; the other drawings use them too */
const WOOD = lin('cut', [[0, 'wood-2'], [.18, 'wood-1'], [.5, 'wood-1'], [.82, 'wood-1'], [1, 'wood-2']], ACROSS) + lin('bore', [[0, 'top'], [1, 'metal-4']]) + lin('rod', [[0, 'wood-3'], [.3, 'wood-1'], [.48, 'paper'], [.66, 'wood-2'], [1, 'wood-3']], ACROSS) + rad('knob', [[0, 'paper'], [.35, 'wood-1'], [1, 'wood-3']]) + rad('ember', [[0, 'white-hot', 1], [.35, 'hot', .75], [1, 'hot', 0]]) + lin('hot', [[0, 'white-hot', .95], [1, 'hot', .9]]) + rad('back', [[0, 'high', .9], [1, 'high', 0]]) + lin('rim', [[0, 'metal-1'], [.5, 'metal-3'], [1, 'metal-2']]);
const PISTON = svg('piston', 'A little wooden tube, cut open, and a stick with a knob that fits into it. A lens shows the end of the stick: a hollow with a pinch of tinder. The stick is pushed in hard, the air under it has far less room, and the tinder glows.',
  `<defs>${WOOD}${rad('blaze', [[0, 'hot', .55], [1, 'hot', 0]])}<clipPath id="jo-lens"><circle cx="${LX}" cy="${LY}" r="68"/></clipPath></defs><ellipse cx="200" cy="180" rx="270" ry="210" fill="url(#jo-back)"/><ellipse class="k-glow o-on" cx="${LX}" cy="${LY}" rx="150" ry="140" fill="url(#jo-blaze)"/>
<ellipse cx="${TX}" cy="337" rx="66" ry="7" fill="var(--jo-top)" opacity=".7"/><g transform="translate(${TX} ${TY})">${tube}<g class="hush"><g class="col">${airIn(UP, GA - 1)} fill="var(--jo-cold)" opacity=".34"/></g></g><g class="heat">${airIn(IN, GB - 1)} fill="url(#jo-hot)"/></g><g class="air">${dots(UP, IN, GA, GB, 1.8)}</g>
<g class="rod" style="--y:${IN - UP}px"><g transform="translate(0 ${UP})">${ROD}${END}${HOT}</g></g></g>
${look(TY + UP, 'k-was')}${look(TY + IN, 'k-now o-on')}${LENS}
<g class="o-on k-tube"><text x="42" y="256" text-anchor="middle">tube</text>${lead(64, 250, 100, 250)}</g><g class="o-on k-stick k-was2"><text x="42" y="106" text-anchor="middle">stick</text>${lead(66, 100, 128, 100)}</g><g class="o-on k-tinder"><text x="${LX}" y="283" text-anchor="middle">tinder</text></g>
<g class="k-hit" fill="none" stroke="var(--jo-text)" stroke-width="4" stroke-linecap="round"><path d="M${TX - 42} 122L${TX - 60} 112M${TX - 44} 140H${TX - 66}M${TX + 42} 122L${TX + 60} 112M${TX + 44} 140H${TX + 60}"/></g>`);

/* --- 3 · Paris, winter 1802: tall windows, a long table, an air pump on it, and people who do not believe it. Nobody is a portrait --- */
const arch = x => `<path d="M${x - 40} 214V92A40 44 0 0 1 ${x + 40} 92V214Z" fill="url(#jo-dusk)" stroke="var(--jo-metal-3)" stroke-width="5"/>`;
const roofs = x => `<path d="M${x - 38} 212V184L${x - 32} 170H${x - 14}L${x - 10} 178V160H${x - 4}V180H${x + 6}L${x + 12} 164H${x + 30}L${x + 38} 184V212Z" fill="var(--jo-mid)"/><path d="M${x} 50V212M${x - 38} 132H${x + 38}M${x - 38} 92H${x + 38}" stroke="var(--jo-metal-3)" stroke-width="2.5"/>`;
/* a listener from the side, looking to the right; the light of the windows runs along the face */
const FACE = 'M12-60C19-55 21-49 21-43C22-40 24-39 24-37C26-32 30-28 30-25C30-23 26-23 25-22C26-19 26-18 24-16C26-13 24-11 23-10C24-5 21-1 15-1C11-1 9 0 8 3';
const person = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M-64 150C-66 70-62 34-28 20C-20 14 14 14 20 22C46 32 54 70 54 150Z" fill="url(#jo-coat)"/><path d="M20 24C38 32 47 52 51 88" fill="none" stroke="var(--jo-metal-3)" stroke-width="2.2" stroke-linecap="round"/>
<g class="lean" style="--i:${i}"><path d="${FACE}L10 18H-17C-15 4-22-4-26-14C-32-32-30-50-18-60C-8-68 4-66 12-60Z" fill="url(#jo-coat)"/><path d="M16-57C10-74-14-76-26-62C-36-50-36-28-26-10C-22-12-18-18-17-26C-12-26-10-32-8-38C0-42 12-48 16-57Z" fill="var(--jo-hair${i})"/><path d="${FACE}" fill="none" stroke="var(--jo-sun)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></g>
<path d="M-20 22C-22 8-19 0-14-2C-6 6 4 8 13 4L16 24C6 32-10 32-20 22Z" fill="var(--jo-metal-2)"/><path d="M4 8L14 30L8 46L-1 28Z" fill="var(--jo-metal-1)"/></g>`;
const doubt = (x, y, r, i) => `<g class="o-on k-doubt" style="transition-delay:${i * .22}s"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--jo-paper)"/><circle cx="${x + (x < 200 ? -1 : 1) * r * .62}" cy="${y + r * 1.12}" r="${r1(r * .2)}" fill="var(--jo-paper)"/><text x="${x}" y="${r1(y + r * .5)}" text-anchor="middle" class="w" style="font:400 ${r1(r * 1.45)}px var(--f-serif)">?</text></g>`;
const PUMP = `<g transform="translate(200 268)"><ellipse cy="-58" rx="70" ry="84" fill="url(#jo-shine)"/><path d="M-30 0H30L22-10H-22Z" fill="url(#jo-brass)"/><rect x="-13" y="-84" width="26" height="76" rx="3" fill="url(#jo-brass)"/><g fill="url(#jo-brass)" stroke="var(--jo-wood-3)" stroke-width="1"><rect x="-17" y="-88" width="34" height="8" rx="3"/><rect x="-17" y="-18" width="34" height="8" rx="3"/></g><rect x="-3.500" y="-122" width="7" height="35" fill="url(#jo-steel)"/><rect x="-24" y="-132" width="48" height="12" rx="6" fill="url(#jo-rod)"/></g>`;
const PARIS = svg('paris', 'Paris, 1802: three people in high collars look at an air pump on a long table, in a hall with tall windows. A question mark stands over each of them: they doubt it.',
  `<defs>${lin('dusk', [[0, 'high'], [.55, 'dusk'], [1, 'sun']])}${lin('coat', [[0, 'metal-4'], [1, 'top']])}${lin('wall', [[0, 'top', 0], [.4, 'metal-4', .8], [1, 'metal-4']])}${lin('desk', [[0, 'wood-2'], [.5, 'wood-3'], [1, 'top']])}${rad('shine', [[0, 'sun', .5], [1, 'sun', 0]])}${lin('brass', [[0, 'wood-2'], [.35, 'paper'], [.6, 'sun'], [1, 'wood-3']], ACROSS)}${lin('under', [[0, 'wood-3'], [.12, 'top']])}${lin('steel', [[0, 'metal-3'], [.4, 'metal-1'], [1, 'metal-3']], ACROSS)}</defs>
<g><rect x="-900" y="-60" width="2200" height="340" fill="url(#jo-wall)"/>${[-400, -280, -160, -40, 80, 200, 320, 440, 560, 680, 800].map(x => arch(x) + roofs(x)).join('')}<path d="M-900 222H1300" stroke="var(--jo-metal-3)" stroke-width="3"/></g>
${person(66, 172, 1, 1)}${person(352, 176, -1.02, 2)}${person(286, 180, -.92, 3)}
<g><path d="M-900 268H1300V282H-900Z" fill="var(--jo-wood-2)"/><path d="M-900 268H1300" stroke="var(--jo-wood-1)" stroke-width="2"/><path d="M-900 282H1300V1000H-900Z" fill="url(#jo-under)"/></g>${PUMP}
${doubt(124, 70, 19, 0)}${doubt(262, 78, 17, 1)}${doubt(330, 62, 21, 2)}<text x="200" y="26" text-anchor="middle" style="font-size:20px">Paris, 1802</text>`);

/* --- 4 · the question: before the push, close up. Cool air, tinder that is not lit, and nothing hot. The stick fades out above --- */
const ASK = svg('ask', 'The little tube again, before the push: cool blue air in it, and tinder that is not lit. Nothing is hot. Beside it stands a large question mark.',
  `<defs>${lin('fade', [[0, 'white', 0], [.42, 'white', 1]])}<mask id="jo-up" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-60" y="-64" width="120" height="130"><rect x="-60" y="-64" width="120" height="130" fill="url(#jo-fade)"/></mask></defs><ellipse cx="200" cy="170" rx="270" ry="210" fill="url(#jo-back)"/>
<g transform="translate(122 82) scale(1.5)">${tube}${airIn(30, DEEP - 31)} fill="var(--jo-cold)" opacity=".34"/><g class="air">${many(20, i => `<circle class="jig" style="--i:${i}" cx="${r1(-12 + i * 11 % 25)}" cy="${r1(36 + i * 5.4)}" r="2.200"/>`)}</g><g mask="url(#jo-up)"><g transform="translate(0 30)"><rect x="-13.500" y="-96" width="27" height="66" fill="url(#jo-rod)"/>${END}</g></g></g>
<text x="262" y="125" text-anchor="middle">tinder</text>${lead(232, 119, 133, 119)}<text x="262" y="232" text-anchor="middle">air</text>${lead(244, 226, 148, 226)}<g class="o-on k-ask"><text x="342" y="252" text-anchor="middle" style="font:400 190px var(--f-serif);fill:var(--jo-sun)">?</text></g>`);

/* --- 5 · our own engine: the course's 3D engine itself, drawn once by fun/engine-picture.mjs, open on its cut side. Where the air is squeezed it glows --- */
const E = window.T1_ENGINE, EW = 378, EH = r1(EW * E.h / E.w), EY = 34;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open from the side: cold blue air goes into the wide intake, the narrow core in the middle glows hotter and hotter towards the back, and hot gas comes out.',
  `<defs>${lin('sq', [[0, 'hot', 0], [.45, 'hot', .5], [1, 'white-hot', .95]], ACROSS)}<filter id="jo-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs><ellipse cx="200" cy="170" rx="270" ry="180" fill="url(#jo-back)"/><image href="${E.src}" x="20" y="${EY}" width="${EW}" height="${EH}"/>
<g class="o-on k-core"><path class="glow" d="M146 132L214 128L216 172L148 182Z" fill="url(#jo-sq)" filter="url(#jo-soft)" style="mix-blend-mode:screen"/></g>
${arrow(0, 160, 'in', 'cool', 0)}${arrow(4, 192, 'in', 'cool', 1)}${arrow(346, 122, 'out', 'white-hot', 0)}${arrow(350, 154, 'out', 'hot', 1)}
<text x="306" y="44" text-anchor="middle" style="font-size:20px">ESN 011</text><text x="21" y="230" text-anchor="middle">cold in</text><text x="350" y="206" text-anchor="middle">hot out</text>`);

/* the times are the recording's (fun/open-voice.js) */
const LINES = [
  { t: .12, scene: 'night', say: 'It’s dark, and you need a fire.' },
  { t: 2.97, scene: 'night', say: 'No match. No spark. No flame.', moves: { no1: .22, no2: 1.29, no3: 2.47 } },
  { t: 6.57, scene: 'piston', say: 'Just a little tube, a stick, and a pinch of tinder.', moves: { tube: .57, stick: 1.46, tinder: 2.62 } },
  { t: 10.31, scene: 'piston', say: 'One hard push, and the tinder glows.', moves: { push: .54, glow: 1.65 } },
  { t: 13.46, scene: 'night', say: 'People in South-East Asia really lit fires like this.', moves: { lit: 0 } },
  { t: 16.98, scene: 'paris', say: 'Scientists in Paris heard about the trick in 1802, and doubted it.', moves: { doubt: 3 } },
  { t: 21.38, scene: 'ask', say: 'Nothing in that tube was hot.' },
  { t: 23.51, scene: 'ask', say: 'So where did the heat come from?', moves: { ask: .21 } },
  { t: 25.56, scene: 'ask', say: 'Let’s find out.' },
  { t: 26.76, scene: 'esn', say: 'And then, let’s look inside our own engine.', moves: { core: 1.07 } }];

/* wood, leaves and dusk are mixed from the page's own colours */
const mix = (n, a, p, b) => `--jo-${n}:color-mix(in srgb,var(--${a}) ${p}%,var(--${b}));`;
const CSS = `.jo{${mix('wood-1', 'jo-sun', 58, 'jo-metal-2')}${mix('wood-2', 'fun-comb', 46, 'jo-metal-4')}${mix('wood-3', 'fun-comb', 24, 'jo-top')}${mix('far', 'fun-flow', 9, 'jo-high')}${mix('mid', 'jo-far', 42, 'jo-top')}${mix('near', 'jo-far', 20, 'jo-top')}${mix('dusk', 'jo-tail', 50, 'jo-high')}--jo-white:var(--temp-6);--jo-hair1:var(--jo-top);${mix('hair2', 'jo-metal-2', 55, 'jo-metal-4')}${mix('hair3', 'fun-comb', 30, 'jo-top')}--jo-back:linear-gradient(var(--jo-top),color-mix(in srgb,var(--jo-high) 55%,var(--jo-top)) 52%,var(--jo-top))}
.jo .air{fill:var(--jo-cool)}.jo .hush,.jo .k-none,.jo .k-was,.jo .k-was2{transition:opacity .3s}.jo .heat{opacity:0;transition:opacity .35s .06s}
.jo .rod,.jo .dot,.jo .floor{transition:transform .17s cubic-bezier(.5,0,.9,.6)}.jo .col{transform-origin:0 ${DEEP}px;transition:transform .17s cubic-bezier(.5,0,.9,.6)}
.m-push :is(.rod,.dot,.floor){transform:translateY(var(--y))}.m-push .col{transform:scaleY(${r1(GB / GA * 100) / 100})}.m-push :is(.hush,.k-was),.jo.m-push .k-was2{opacity:0}.m-push .heat,.m-push .k-now{opacity:1}.m-push .s-piston .air{fill:var(--jo-white)}
.jo .k-hit{opacity:0}.m-push .k-hit{animation:t1o-hit .5s .12s both}.m-lit .k-none,.m-lit .k-cool{opacity:0}.jo .air{transition:fill .4s}
.jo.o-end .s-esn text{font-size:21px!important}
.jo .lean{transform-origin:-6px 10px;transition:transform .7s calc(var(--i)*.12s) ease-in-out}.m-doubt .lean{transform:rotate(-7deg)}
.jo .fl{animation:t1o-fl .5s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.31s);transform-box:fill-box;transform-origin:50% 100%}
.jo .jig{animation:t1o-jig 1s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.37s)}.jo .sp{animation:t1o-sp 1.9s linear infinite;animation-delay:calc(var(--i)*-.43s)}
@keyframes t1o-hit{0%,100%{opacity:0}30%{opacity:1}}@keyframes t1o-jig{from{translate:-1px -1.2px}to{translate:1px 1.2px}}@keyframes t1o-fl{from{scale:1 .94}to{scale:.95 1.06}}@keyframes t1o-sp{from{transform:translateY(0);opacity:1}to{transform:translate(8px,-110px);opacity:0}}
/* a phone on its side: the words stand beside the hall, not on its windows */
@media (max-height:480px) and (min-width:560px){.jo .s-paris{mask:linear-gradient(90deg,transparent,black 9%,black 90%,transparent),linear-gradient(black 80%,transparent);mask-composite:intersect}}`;

window.JetOpen.make({ id: 't1', lines: LINES, end: 29.41, css: CSS, voice: () => window.T1_OPEN_VOICE,
  scenes: { night: NIGHT, piston: PISTON, paris: PARIS, ask: ASK, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can tell how hot squeezed air gets and what power that takes, follow the energy through turbine, heater and nozzle, write it as formulas, and find how hard the compressor may squeeze on a hot day.' } });
})();
