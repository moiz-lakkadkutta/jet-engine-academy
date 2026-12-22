/* c4 pictures · the size of an engine and the trade. P.air (step 6) asks for the thrust of each kilogram; P.sizes (step 7) and
   P.swap (step 9) set ESN 011's kind of engine beside a fighter-class one at the same thrust, fans to one scale; P.trade and
   P.prop (steps 10 and 11) are TSFC against specific thrust, simple model; P.end (step 12); P.sym.* are Practise's figures. */
(function () {
'use strict';
const C = window.C4, P = window.C4P, { cue, txt, svg, thrust, arr, side, fan, drop, f } = P, H = C.HERE, X = C.FAST;
const L = {}, D = {};   // the words of a picture and of its answered state, shared with its phone drawing
const lanes = (x1, x2, y, ds, cls = '') => ds.map((d, i) => `<path class="air ${cls}" d="M${x1 + (i % 2) * 9} ${y + d}H${x2}"/>`).join('');
L.air = `ESN 011 from the side at cruise. ${f(C.W2, 1)} kilograms of air go in every second, and the net thrust is ${f(C.F, 2)} kilonewtons. How much thrust does each kilogram a second give?`;
D.air = `Each kilogram of air a second gives ESN 011 ${f(C.fs, 1)} newtons of net thrust at cruise.`;
P.air = svg(480, 316, L.air,
  `${side(330, 124, 1.12)}
  ${cue(1, `${lanes(150, 238, 124, [-34, -17, 17, 34])}${txt(8, 58, `${f(C.W2, 1)} kg/s`, 'b')}${txt(8, 84, 'air', 'k')}`)}
  ${cue(2, `${thrust(236, 130, 124)}${txt(8, 124, `${f(C.F, 2)} kN`, 'b')}${txt(8, 150, 'net thrust', 'k')}`)}
  ${cue(3, `<path class="ax" d="M10 212H470"/><path class="air" d="M14 262H84"/>${txt(100, 270, '1 kg/s')}<path class="ln2" d="M174 262h22" marker-end="url(#c4-ah)"/><g class="q0">${txt(216, 270, '? newtons', 'b')}</g><g class="q1">${txt(216, 270, `${f(C.fs, 1)} newtons`, 'b')}</g>`)}`,
  { done: D.air });

/* two fans to one scale, the same thrust */
const K = 52, yF = 196, big = fan(118, yF - H.d / 2 * K, H.d / 2 * K), small = fan(360, yF - X.d / 2 * K, X.d / 2 * K);
L.sizes = `Two engines with the same net thrust, their fans drawn to one scale. ESN 011 adds about ${f(C.fs)} metres per second, on average, to ${f(H.w)} kilograms of air each second, with a fan ${f(H.d, 2)} metres across. A fighter-class engine adds ${f(X.x)} to ${f(X.w)} kilograms, with a fan of ${f(X.d, 2)} metres.`;
P.sizes = svg(480, 330, L.sizes,
  `${cue(0, `${big}${txt(118, 28, 'ESN 011', 'b', 'middle')}`)}
  ${cue(1, `${txt(118, 236, `adds ${f(C.fs)} m/s`, '', 'middle')}`)}
  ${cue(2, `${small}${txt(360, 28, 'fighter-class', 'b', 'middle')}${txt(360, 236, `adds ${f(X.x)} m/s`, '', 'middle')}`)}
  ${cue(3, `${txt(118, 268, `${f(H.w)} kg/s of air`, '', 'middle')}${txt(360, 268, `${f(X.w)} kg/s of air`, '', 'middle')}`)}
  ${cue(4, `${txt(118, 300, `fan ${f(H.d, 2)} m`, 'b', 'middle')}${txt(360, 300, `fan ${f(X.d, 2)} m`, 'b', 'middle')}`)}`, { stage: 'fans' });
P.swap = svg(480, 330, `The same two engines in the simple model, with the same net thrust at the same cruise. The fighter-class engine burns ${f(X.c, 1)} grams for each kilonewton and second, ESN 011’s kind ${f(H.c, 1)}. Is the lower number the better engine for a fighter?`,
  `${big}${small}${txt(118, 28, 'ESN 011', 'b', 'middle')}${txt(360, 28, 'fighter-class', 'b', 'middle')}
  ${cue(0, `<rect x="24" y="226" width="${(H.c * 7.4).toFixed(1)}" height="22" class="solid"/>${txt(24, 280, f(H.c, 1), 'b')}<rect x="266" y="226" width="${(X.c * 7.4).toFixed(1)}" height="22" class="solid"/>${txt(266, 280, f(X.c, 1), 'b')}${txt(24, 314, 'model TSFC, g/(kN·s)', 'k')}`)}
  <g class="q1">${txt(266, 314, 'small and light', 'b')}</g>`, { stage: 'fans', done: `For the same thrust the fighter-class engine burns more fuel, ${f(X.c, 1)} against ${f(H.c, 1)}, but its fan is ${f(X.d, 2)} metres across instead of ${f(H.d, 2)}: small and light.` });

/* the trade: TSFC against specific thrust at ESN 011's flight speed and thermal efficiency (the simple model): a straight line */
const x = s => 62 + 388 * s / 600, y = c => 262 - 214 * c / 30, dot = (o, r = 7) => `<circle cx="${x(o.x).toFixed(1)}" cy="${y(o.c).toFixed(1)}" r="${r}" class="pt"/>`;
const axes = `<path class="ax" d="M62 40V262H458"/>${[10, 20, 30].map(v => `<path class="ax" d="M56 ${y(v)}h6"/>${txt(50, y(v) + 8, f(v), 'k', 'end')}`).join('')}${[200, 400, 600].map(v => `<path class="ax" d="M${x(v)} 262v6"/>${txt(x(v), 290, f(v), 'k', 'middle')}`).join('')}${txt(8, 24, 'TSFC, g/(kN·s)', 'k')}${txt(458, 320, 'specific thrust, N for each kg/s', 'k', 'end')}`;
const line = `<path class="ln" d="M${x(0)} ${y(C.one(1e-6).c).toFixed(1)}L${x(600)} ${y(C.one(600).c).toFixed(1)}"/>`;
L.trade = `TSFC against specific thrust at ESN 011’s flight speed. The line climbs from ${f(C.one(1e-6).c, 1)} to ${f(C.one(600).c, 1)}. Low on the left: a big fan that burns less. High on the right: a small engine that burns more.`;
P.trade = svg(480, 332, L.trade,
  `${axes}${cue(3, line)}${cue(4, `${dot(H)}${txt(x(H.x) + 12, y(H.c) + 36, 'big fan, less fuel', 'b')}`)}${cue(5, `${dot(X)}${txt(x(X.x) + 40, y(X.c) - 40, 'small, more fuel', 'b', 'end')}`)}`, { stage: 'trade' });
L.prop = `The same line with ESN 011 marked at a specific thrust of ${f(C.fs, 1)}. Its propulsive efficiency is the question.`;
D.prop = `ESN 011’s propulsive efficiency in the simple model is ${f(100 * H.p, 1)} percent, which puts its TSFC at ${f(H.c, 1)} on this line.`;
P.prop = svg(480, 332, L.prop,
  `${axes}${line}<path class="dash" d="M${x(H.x).toFixed(1)} 262V${(y(H.c) + 8).toFixed(1)}"/>${dot(H)}${cue(0, txt(x(H.x) + 14, 250, `ESN 011: ${f(C.fs, 1)}`, 'b'))}
  <g class="q0">${txt(180, 190, 'propulsive efficiency = ?', 'b')}</g><g class="q1">${txt(180, 190, `propulsive efficiency ${f(100 * H.p, 1)} %`, 'b')}${txt(180, 218, `TSFC on this line: ${f(H.c, 1)}`)}</g>`,
  { stage: 'trade', done: D.prop });

{ /* kept to 226 high: beside the end card a phone gives the picture about 148 px */
  const r = 40;
  P.end = svg(480, 226, `Two numbers. TSFC, fuel for each unit of thrust: ${f(C.tsfc, 1)} for ESN 011. Specific thrust, thrust for each kilogram of air a second: ${f(C.fs)}. The design task: at most ${f(C.A.LIMIT)} tonnes of fuel for the flight, with the smallest engine.`,
    `${cue(0, `${txt(8, 26, 'TSFC', 'hd')}${drop(24, 40, 32)}${txt(48, 66, `${f(C.tsfc, 1)} g/(kN·s)`)}`)}
    ${cue(1, `${txt(250, 26, 'specific thrust', 'hd')}<path class="air" d="M250 58H290"/>${txt(302, 66, `${f(C.fs)} m/s`)}`)}
    ${cue(2, `<path class="ax" d="M8 92H472"/>${fan(52, 162, r)}${fan(150, 162 + r - 18, 18)}${txt(196, 142, 'bigger fan, less fuel')}`)}
    ${cue(3, `${txt(196, 178, 'your task: at most', 'b')}${txt(196, 206, `${f(C.A.LIMIT)} t for the flight`, 'b')}`)}`); }

/* the same moments for a phone's short, wide stage (picNarrow), on the same cues */
P.airNarrow = svg(480, 220, L.air,
  `${side(340, 72, .95)}
  ${cue(1, `${lanes(150, 262, 72, [-30, -15, 15, 30])}${txt(8, 24, `${f(C.W2, 1)} kg/s`, 'b')}${txt(8, 50, 'air', 'k')}`)}
  ${cue(2, `${thrust(260, 140, 72)}${txt(8, 88, `${f(C.F, 2)} kN`, 'b')}${txt(8, 114, 'net thrust', 'k')}`)}
  ${cue(3, `<path class="ax" d="M10 146H470"/><path class="air" d="M14 184H84"/>${txt(100, 192, '1 kg/s')}<path class="ln2" d="M174 184h22" marker-end="url(#c4-ah)"/><g class="q0">${txt(216, 192, '? newtons', 'b')}</g><g class="q1">${txt(216, 192, `${f(C.fs, 1)} newtons`, 'b')}</g>`)}`,
  { done: D.air });
{ const k = 40, y0 = 158, two = (x, a) => `${txt(x, 62, 'adds', 'k')}${txt(x, 88, a)}`, air = (x, a) => `${txt(x, 122, a)}${txt(x, 148, 'of air', 'k')}`;
P.sizesNarrow = svg(480, 212, L.sizes,
  `${cue(0, `${fan(70, y0 - H.d / 2 * k, H.d / 2 * k)}${txt(8, 24, 'ESN 011', 'b')}`)}
  ${cue(1, two(146, `${f(C.fs)} m/s`))}
  ${cue(2, `${fan(298, y0 - X.d / 2 * k, X.d / 2 * k)}${txt(268, 24, 'fighter-class', 'b')}${two(344, `${f(X.x)} m/s`)}`)}
  ${cue(3, `${air(146, `${f(H.w)} kg/s`)}${air(344, `${f(X.w)} kg/s`)}`)}
  ${cue(4, `${txt(146, 188, `fan ${f(H.d, 2)} m`, 'b')}${txt(344, 188, `fan ${f(X.d, 2)} m`, 'b')}`)}`, { stage: 'fans' }); }
{ const x = s => 62 + 388 * s / 600, y = c => 172 - 138 * c / 30, dot = o => `<circle cx="${x(o.x).toFixed(1)}" cy="${y(o.c).toFixed(1)}" r="7" class="pt"/>`;
  const ax = `<path class="ax" d="M62 34V172H458"/>${[10, 20, 30].map(v => `<path class="ax" d="M56 ${y(v).toFixed(1)}h6"/>${txt(50, y(v) + 8, f(v), 'k', 'end')}`).join('')}${[200, 400, 600].map(v => `<path class="ax" d="M${x(v).toFixed(1)} 172v6"/>${txt(x(v), 199, f(v), 'k', 'middle')}`).join('')}${txt(66, 20, 'TSFC, g/(kN·s)', 'k')}${txt(458, 228, 'specific thrust, N for each kg/s', 'k', 'end')}`;
  const ln = `<path class="ln" d="M${x(0)} ${y(C.one(1e-6).c).toFixed(1)}L${x(600)} ${y(C.one(600).c).toFixed(1)}"/>`;
P.tradeNarrow = svg(480, 236, L.trade,
  `${ax}${cue(3, ln)}${cue(4, `${dot(H)}${txt(x(H.x) + 12, y(H.c) + 36, 'big fan, less fuel', 'b')}`)}${cue(5, `${dot(X)}${txt(458, 100, 'small, more fuel', 'b', 'end')}`)}`, { stage: 'trade' });
P.propNarrow = svg(480, 236, L.prop,
  `${ax}${ln}<path class="dash" d="M${x(H.x).toFixed(1)} 172V${(y(H.c) + 8).toFixed(1)}"/>${dot(H)}${cue(0, txt(x(H.x) + 14, 163, `ESN 011: ${f(C.fs, 1)}`, 'b'))}
  <g class="q0">${txt(180, 116, 'propulsive efficiency = ?', 'b')}</g><g class="q1">${txt(180, 116, `propulsive efficiency ${f(100 * H.p, 1)} %`, 'b')}</g>`,
  { stage: 'trade', done: D.prop }); }

/* Practise: the figure of each skill, symbols only */
P.sym = {
  tsfc: svg(480, 196, 'An engine. Fuel goes in each second, net thrust F pushes forward. TSFC is the fuel divided by the thrust.', `${side(280, 124)}${drop(280, 8, 26)}<path class="ln" d="M280 40V92" marker-end="url(#c4-ah)"/>${txt(302, 34, 'fuel each second', 'b')}${thrust(198, 104, 124)}${txt(8, 106, 'thrust F', 'b')}`),
  specific: svg(480, 196, 'An engine. Air goes in each second, net thrust F pushes forward. Specific thrust is the thrust divided by the air flow.', `${side(330, 110)}${lanes(150, 246, 110, [-32, 32])}${thrust(248, 140, 110)}${txt(8, 78, 'air ṁ', 'b')}${txt(8, 118, 'thrust F', 'b')}`),
  trip: svg(480, 150, 'A flight as a bar: TSFC times thrust times engines times seconds gives the fuel burned.', `${txt(8, 30, 'fuel for the flight', 'b')}<rect x="8" y="46" width="456" height="30" class="solid"/>${txt(8, 108, 'TSFC × thrust', 'k')}${txt(172, 108, '× engines', 'k')}${txt(300, 108, '× seconds', 'k')}`),
  link: svg(480, 176, 'Two bars: the power in the fuel, and the share η of it that is the power of the push, thrust times flight speed.', `${txt(8, 28, 'power in the fuel', 'b')}<rect x="8" y="42" width="456" height="28" class="soft"/><rect x="8" y="42" width="164" height="28" class="solid"/><rect x="8" y="42" width="456" height="28" class="ln2"/>${txt(8, 104, 'share η = power of the push', 'b')}${txt(8, 136, 'thrust F × flight speed V₀', 'k')}`)
};
})();
