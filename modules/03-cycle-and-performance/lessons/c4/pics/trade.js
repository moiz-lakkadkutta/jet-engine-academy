/* c4 pictures · the size of an engine and the trade. P.air (step 6) asks for the thrust of each kilogram; P.sizes (step 7) and
   P.swap (step 9) set ESN 011's kind of engine beside a fighter-class one at the same thrust, fans to one scale; P.wind (step 10)
   shows the wind each leaves; P.trade and P.prop (steps 11 and 12) are TSFC against specific thrust, simple model; P.end (step 13);
   P.sym.* are Practise's figures. */
(function () {
'use strict';
const C = window.C4, P = window.C4P, { cue, txt, svg, thrust, arr, side, fan, drop, f } = P, H = C.HERE, X = C.FAST;
const L = {}, D = {};   // the words of a picture and of its answered state, shared with its phone drawing
const lanes = (x1, x2, y, ds, cls = '') => ds.map((d, i) => `<path class="air ${cls}" d="M${x1 + (i % 2) * 9} ${y + d}H${x2}"/>`).join('');
L.air = `ESN 011 from the side at cruise. ${f(C.W2, 1)} kilograms of air go in every second, and the net thrust is ${f(C.F, 2)} kilonewtons. For each kilogram that enters every second, how many newtons is that?`;
D.air = `For each kilogram of air that enters every second, ESN 011 makes ${f(C.fs, 1)} newtons of net thrust at cruise.`;
P.air = svg(480, 214, L.air,
  `${side(350, 66, .9)}
  ${cue(2, `${lanes(186, 276, 66, [-30, -15, 15, 30])}${txt(8, 26, `${f(C.W2, 1)} kg/s air`, 'b')}`)}
  ${cue(3, `${thrust(272, 156, 66)}${txt(8, 76, `${f(C.F, 2)} kN`, 'b')}${txt(8, 108, 'net thrust', 'k')}`)}
  ${cue(4, `<path class="ax" d="M8 138H472"/><path class="air" d="M8 180H66"/>${txt(80, 190, '1 kg/s')}<path class="ln2" d="M190 180h28" marker-end="url(#c4-ah)"/><g class="q0">${txt(250, 190, '? newtons', 'b')}</g><g class="q1">${txt(250, 190, `${f(C.fs, 1)} newtons`, 'b')}</g>`)}`,
  { done: D.air });

/* Steps 6 to 12 have one drawing for every screen. A small window (200 % zoom: 640 x 400) shows it 256 px wide, where the smallest
   readable label is 27 units high, about 14 for each letter: every label has that much room (test/labels.mjs).
   Two fans to one scale, the same thrust */
const K = 36, base = 150, big = fan(60, base - H.d / 2 * K, H.d / 2 * K), small = fan(290, base - X.d / 2 * K, X.d / 2 * K), names = [txt(8, 26, 'ESN 011', 'b'), txt(264, 26, 'fighter-class', 'b')];
L.sizes = `Two engines with the same net thrust, their fans drawn to one scale. ESN 011 adds about ${f(C.fs)} metres per second, on average, to ${f(H.w)} kilograms of air each second, with a fan ${f(H.d, 2)} metres across. A fighter-class engine adds ${f(X.x)} metres per second to ${f(X.w)} kilograms, with a fan of ${f(X.d, 2)} metres.`;
P.sizes = svg(480, 216, L.sizes,
  `${cue(0, big + names[0])}
  ${cue(1, `${txt(126, 62, 'adds', 'k')}${txt(126, 92, `${f(C.fs)} m/s`)}`)}
  ${cue(2, `${small}${names[1]}${txt(340, 62, 'adds', 'k')}${txt(340, 92, `${f(X.x)} m/s`)}`)}
  ${cue(3, `${txt(126, 130, `${f(H.w)} kg/s`)}${txt(126, 160, 'of air', 'k')}${txt(340, 130, `${f(X.w)} kg/s`)}${txt(340, 160, 'of air', 'k')}`)}
  ${cue(4, `${txt(8, 202, `fan ${f(H.d, 2)} m`, 'b')}${txt(264, 202, `fan ${f(X.d, 2)} m`, 'b')}`)}`, { stage: 'fans' });
D.swap = `For the same thrust the fighter-class engine needs more fuel, TSFC ${f(X.c, 1)} against ${f(H.c, 1)}, but its fan is ${f(X.d, 2)} metres across instead of ${f(H.d, 2)}: small and light.`;
L.swap = `The same two engines in the simple model, with the same net thrust at the same cruise. The fighter-class engine’s TSFC is ${f(X.c, 1)} grams for each kilonewton and second, ESN 011’s kind has ${f(H.c, 1)}. Is the lower number the better engine for a fighter?`;
P.swap = svg(480, 256, L.swap,
  `${big}${small}${names.join('')}
  ${cue(0, `<rect x="8" y="166" width="${(H.c * 7.4).toFixed(1)}" height="22" class="solid"/>${txt(126, 92, f(H.c, 1), 'big')}<rect x="264" y="166" width="${(X.c * 7.4).toFixed(1)}" height="22" class="solid"/>${txt(340, 92, f(X.c, 1), 'big')}${txt(8, 216, 'model TSFC, g/(kN·s)', 'k')}`)}
  <g class="q1">${txt(264, 248, 'small and light', 'b')}</g>`, { stage: 'fans', done: D.swap });

/* what each engine leaves behind (step 10): the wind's speed as an arrow to scale, and below it the energy given to the air, the
   solid part pushing. ESN 011's own share is step 12's question, so it has no number here */
{ const who = (y, name, k) => `${txt(8, y, name, 'b')}${side(52, y + 34, .56, k)}`, row = (y, o) => `${txt(472, y, `wind: ${f(o.x)} m/s`, '', 'end')}${[-9, 0, 9].map((d, i) => `<path class="air" d="M${104 + i * 5} ${y + 34 + d}H${(104 + o.x * .68).toFixed(1)}"/>`).join('')}${arr(100, y + 34, (100 + o.x * .73).toFixed(1), y + 34)}`,
  en = (y, o) => `<rect x="8" y="${y + 60}" width="464" height="20" class="soft"/><rect x="8" y="${y + 60}" width="${(464 * o.p).toFixed(1)}" height="20" class="solid"/>`;
/* the step asks first (find: in lesson.js): until the answer (.q1) neither the wind nor the bars are there */
L.wind = 'Two engines have just passed, ESN 011 and a fighter-class engine, with the same thrust. The fighter-class engine burned more fuel. Where did the extra go?';
D.wind = `Behind ESN 011, as one jet, the air moves at about ${f(C.fs)} metres per second. Behind the fighter-class engine it moves at ${f(X.x)}. A bar for each shows the energy given to the air: most of ESN 011’s pushes the aircraft, but only ${f(100 * X.p)} percent of the fighter-class engine’s. The rest is wind.`;
const q1 = h => `<g class="q1">${h}</g>`;
P.wind = svg(480, 258, L.wind,
  `${cue(0, who(24, 'ESN 011', 1) + who(138, 'fighter-class', 0))}<g class="q0">${txt(126, 64, 'what is left here?', 'k')}${txt(126, 178, 'and what here?', 'k')}</g>${q1(`${cue(1, row(24, H))}${cue(2, row(138, X))}
  ${cue(4, `${en(24, H)}${en(138, X)}`)}${cue(5, txt(8, 250, 'solid: pushes the aircraft', 'b'))}`)}`, { done: D.wind });
{ const name = (y, n, k) => `${txt(0, y + 12, n, 'b')}${side(23, y + 27, .27, k)}`, wind = (y, o) => `${txt(280, y + 12, `wind: ${f(o.x)} m/s`, '', 'end')}${[-5, 0, 5].map((d, i) => `<path class="air" d="M${50 + i * 3} ${y + 27 + d}H${(48 + o.x * .42).toFixed(1)}"/>`).join('')}${arr(48, y + 27, (46 + o.x * .45).toFixed(1), y + 27)}`,
  bars = (y, o) => `<rect x="0" y="${y + 38}" width="280" height="5" class="soft"/><rect x="0" y="${y + 38}" width="${(280 * o.p).toFixed(1)}" height="5" class="solid"/>`;
P.windShort = P.short(106, L.wind,
  `${cue(0, name(0, 'ESN 011', 1) + name(46, 'fighter-class', 0))}<g class="q0">${txt(58, 32, 'what is left here?', 'k')}${txt(58, 78, 'and what here?', 'k')}</g>${q1(`${cue(1, wind(0, H))}${cue(2, wind(46, X))}${cue(4, bars(0, H) + bars(46, X))}${cue(5, txt(0, 103, 'solid: pushes the aircraft', 'b'))}`)}`, { done: D.wind }); } }

/* the trade: TSFC against specific thrust at ESN 011's flight speed and thermal efficiency (the simple model): a straight line */
const x = s => 62 + 388 * s / 600, y = c => 194 - 152 * c / 30, dot = o => `<circle cx="${x(o.x).toFixed(1)}" cy="${y(o.c).toFixed(1)}" r="7" class="pt"/>`;
const axes = `<path class="ax" d="M62 42V194H458"/>${[10, 20, 30].map(v => `<path class="ax" d="M56 ${y(v).toFixed(1)}h6"/>${txt(50, y(v) + 8, f(v), 'k', 'end')}`).join('')}${[200, 400, 600].map(v => `<path class="ax" d="M${x(v).toFixed(1)} 194v6"/>${txt(x(v), 224, f(v), 'k', 'middle')}`).join('')}${txt(66, 22, 'TSFC, g/(kN·s)', 'k')}${txt(458, 254, 'specific thrust, m/s', 'k', 'end')}`;
const line = `<path class="ln" d="M${x(0)} ${y(C.one(1e-6).c).toFixed(1)}L${x(600)} ${y(C.one(600).c).toFixed(1)}"/>`;
L.trade = `TSFC against specific thrust for one jet at ESN 011’s flight speed, ${f(C.V0)} metres per second, with the thermal efficiency held at ${f(100 * C.A.ETA_TH)} percent. The line climbs from ${f(C.one(1e-6).c, 1)} to ${f(C.one(600).c, 1)}. Low on the left: a big fan that needs less fuel. High on the right: a small engine that needs more.`;
P.trade = svg(480, 260, L.trade,
  `${axes}${cue(1, line)}${txt(74, 184, `${f(C.V0)} m/s, thermal efficiency ${f(100 * C.A.ETA_TH)} %`, 'k')}${cue(5, `${dot(H)}${txt(x(H.x) + 14, y(H.c) + 32, 'big fan, less fuel', 'b')}`)}${cue(6, `${dot(X)}${txt(x(X.x) - 14, y(X.c) - 10, 'small, more fuel', 'b', 'end')}`)}`, { stage: 'trade' });
D.prop = `ESN 011’s propulsive efficiency in the simple model is ${f(100 * H.p, 1)} percent, which puts its TSFC at ${f(H.c, 1)} on this line.`;
L.prop = `The same line with ESN 011 marked at a specific thrust of ${f(C.fs, 1)}. Its propulsive efficiency is the question.`;
P.prop = svg(480, 260, L.prop,
  `${axes}${line}<path class="dash" d="M${x(H.x).toFixed(1)} 194V${(y(H.c) + 8).toFixed(1)}"/>${dot(H)}${cue(0, txt(x(H.x) + 14, 184, `ESN 011: ${f(C.fs, 1)}`, 'b'))}
  <g class="q0">${txt(204, 148, 'propulsive = ?', 'b')}</g><g class="q1">${txt(204, 148, `propulsive: ${f(100 * H.p, 1)} %`, 'b')}${txt(x(H.x) + 10, 78, `TSFC ${f(H.c, 1)}`)}</g>`,
  { stage: 'trade', done: D.prop });

{ /* kept to 226 high: beside the end card a phone gives the picture about 148 px */
  const r = 40;
  P.end = svg(480, 226, `Two numbers. TSFC, fuel for each unit of thrust: ${f(C.tsfc, 1)} for ESN 011. Specific thrust, thrust for each kilogram of air that enters every second: ${f(C.fs)}. The design task: at most ${f(C.A.LIMIT)} tonnes of fuel for the flight, with the smallest engine.`,
    `${cue(0, `${txt(8, 26, 'TSFC', 'hd')}${drop(24, 40, 32)}${txt(48, 66, `${f(C.tsfc, 1)} g/(kN·s)`)}`)}
    ${cue(1, `${txt(250, 26, 'specific thrust', 'hd')}${lanes(250, 292, 58, [-11, 0, 11])}${txt(302, 66, `${f(C.fs)} m/s`)}`)}
    ${cue(2, `<path class="ax" d="M8 92H472"/>${fan(52, 162, r)}${fan(150, 162 + r - 18, 18)}${txt(196, 142, 'bigger fan, less fuel')}`)}
    ${cue(3, `${txt(196, 178, 'your task: at most', 'b')}${txt(196, 206, `${f(C.A.LIMIT)} t for the flight`, 'b')}`)}`); }


/* Practise: the figure of each skill, symbols only */
P.sym = {
  tsfc: svg(480, 196, 'An engine. Fuel goes in each second, net thrust F pushes forward. TSFC is the fuel divided by the thrust.', `${side(280, 124)}${drop(280, 8, 26)}<path class="ln" d="M280 40V92" marker-end="url(#c4-ah)"/>${txt(302, 34, 'fuel each second', 'b')}${thrust(198, 104, 124)}${txt(8, 106, 'thrust F', 'b')}`),
  specific: svg(480, 196, 'An engine. Air goes in each second, net thrust F pushes forward. Specific thrust is the thrust divided by the air flow.', `${side(330, 110)}${lanes(150, 246, 110, [-32, 32])}${thrust(248, 140, 110)}${txt(8, 78, 'air ṁ', 'b')}${txt(8, 118, 'thrust F', 'b')}`),
  trip: svg(480, 150, 'A flight as a bar: TSFC times thrust times engines times seconds gives the fuel burned.', `${txt(8, 30, 'fuel for the flight', 'b')}<rect x="8" y="46" width="456" height="30" class="solid"/>${txt(8, 108, 'TSFC × thrust', 'k')}${txt(172, 108, '× engines', 'k')}${txt(300, 108, '× seconds', 'k')}`),
  link: svg(480, 176, 'Two bars: the power in the fuel, and the share η of it that is the power of the push, thrust times flight speed.', `${txt(8, 28, 'power in the fuel', 'b')}<rect x="8" y="42" width="456" height="28" class="soft"/><rect x="8" y="42" width="164" height="28" class="solid"/><rect x="8" y="42" width="456" height="28" class="ln2"/>${txt(8, 104, 'share η = power of the push', 'b')}${txt(8, 136, 'thrust F × flight speed V₀', 'k')}`)
};

/* the same moments on a short phone (common.js `short`), on the same cues */
P.airShort = P.short(66, L.air,
  `${side(236, 22, .46)}
  ${cue(2, `${[6, 14, 30, 38].map((y, i) => `<path class="air" d="M${148 + (i % 2) * 5} ${y}H196"/>`).join('')}${txt(0, 14, `${f(C.W2, 1)} kg/s air`, 'b')}`)}
  ${cue(3, `${thrust(196, 150, 22)}${txt(0, 34, `${f(C.F, 2)} kN net thrust`, 'b')}`)}
  ${cue(4, `<path class="ax" d="M0 45H280"/><path class="air" d="M0 57H26"/>${txt(34, 62, '1 kg/s')}<path class="ln2" d="M88 57h18" marker-end="url(#c4-ah)"/><g class="q0">${txt(118, 62, '? newtons', 'b')}</g><g class="q1">${txt(118, 62, `${f(C.fs, 1)} newtons`, 'b')}</g>`)}`,
  { done: D.air });
const lowFan = (x, y, o) => `<g transform="translate(${x} ${y}) scale(.4)">${fan(0, 0, o.d / 2 * K)}</g>`;
P.sizesShort = P.short(67, L.sizes,
  `${cue(0, lowFan(22, 42, H) + txt(0, 12, 'ESN 011', 'b'))}${cue(1, txt(50, 30, `adds ${f(C.fs)} m/s`))}
  ${cue(2, `${lowFan(162, 42, X)}${txt(150, 12, 'fighter-class', 'b')}${txt(180, 30, `adds ${f(X.x)} m/s`)}`)}
  ${cue(3, `${txt(50, 47, `${f(H.w)} kg/s of air`)}${txt(180, 47, `${f(X.w)} kg/s of air`)}`)}
  ${cue(4, `${txt(50, 64, `fan ${f(H.d, 2)} m`, 'b')}${txt(180, 64, `fan ${f(X.d, 2)} m`, 'b')}`)}`, { stage: 'fans' });
P.swapShort = P.short(108, L.swap,
  `${lowFan(22, 42, H)}${lowFan(162, 42, X)}${txt(0, 12, 'ESN 011', 'b')}${txt(150, 12, 'fighter-class', 'b')}
  ${cue(0, `<rect x="0" y="69" width="${(H.c * 4.9).toFixed(1)}" height="10" class="solid"/>${txt(52, 48, f(H.c, 1), 'big')}<rect x="150" y="69" width="${(X.c * 4.9).toFixed(1)}" height="10" class="solid"/>${txt(182, 48, f(X.c, 1), 'big')}${txt(0, 95, 'model TSFC, g/(kN·s)', 'k')}`)}
  <g class="q1">${txt(150, 95, 'small and light', 'b')}</g>`, { stage: 'fans', done: D.swap });
{ const x = s => 22 + s * .19, y = c => 52 - 1.2 * c, dot = o => `<circle cx="${x(o.x).toFixed(1)}" cy="${y(o.c).toFixed(1)}" r="4" class="pt"/>`,
  axes = `<path class="ax" d="M22 17V52H140"/>${[10, 20].map(v => `<path class="ax" d="M19 ${y(v)}h3"/>${txt(17, y(v) + 5, f(v), 'k', 'end')}`).join('')}${[200, 400, 600].map(v => `<path class="ax" d="M${x(v)} 52v2.5"/>${txt(x(v), 66, f(v), 'k', 'middle')}`).join('')}${txt(0, 11, 'TSFC, g/(kN·s)', 'k')}${txt(280, 66, 'specific thrust, m/s', 'k', 'end')}`,
  line = `<path class="ln" d="M${x(0)} ${y(C.one(1e-6).c).toFixed(1)}L${x(600)} ${y(C.one(600).c).toFixed(1)}"/>`;
P.tradeShort = P.short(68, L.trade, `${axes}${cue(1, line)}${cue(5, `${dot(H)}${txt(58, 46, 'big fan, less fuel', 'b')}`)}${cue(6, `${dot(X)}${txt(152, 27, 'small, more fuel', 'b')}`)}`, { stage: 'trade' });
P.propShort = P.short(68, L.prop, `${axes}${line}<path class="dash" d="M${x(H.x).toFixed(1)} 52V${(y(H.c) + 4).toFixed(1)}"/>${dot(H)}${cue(0, txt(48, 46, `ESN 011: ${f(C.fs, 1)}`, 'b'))}
  <g class="q0">${txt(158, 28, 'propulsive = ?', 'b')}</g><g class="q1">${txt(158, 28, `propulsive: ${f(100 * H.p, 1)} %`, 'b')}${txt(158, 46, `TSFC ${f(H.c, 1)}`)}</g>`, { stage: 'trade', done: D.prop }); }
})();
