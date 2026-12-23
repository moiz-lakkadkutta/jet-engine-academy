/* t3 pictures · gas: the fan's air (steps 2, 3), pressure and the gauge (4), one cubic metre on the runway (5), the sealed bag (6),
   density (7), two cubic metres (8), the cubic metre at cruise (9), the two effects as bars (10), the close (16). */
(function () {
'use strict';
const T = window.T3, f = window.LP.f, P = window.T3P, { tx, at, arrow, rect, svg, ANS } = P;
/* n dots spread evenly over a w × h space: golden-ratio columns, so no pattern and no overlap */
const gas = (x, y, w, h, n, r = 4.5) => Array.from({ length: n }, (_, i) => `<circle cx="${(x + 10 + ((i * .618 + .37) % 1) * (w - 20)).toFixed(1)}" cy="${(y + 10 + (i + .5) / n * (h - 20)).toFixed(1)}" r="${r}" class="ink"/>`).join('');
const cube = (x, y, s, d = 22) => `<path d="M${x} ${y}l${d} ${-d}h${s}l${-d} ${d}z" class="box"/><path d="M${x + s} ${y}l${d} ${-d}v${s}l${-d} ${d}z" class="box"/><rect x="${x}" y="${y}" width="${s}" height="${s}" class="box"/>`;
P.gas = gas;
const FULL = 32, THIN = Math.round(FULL * T.left);   // dots per cubic metre: to scale between the runway and cruise

/* FANS. The same fan at take-off and at cruise; the bars are kilograms of air each second, to one scale. */
const kW = 300 / T.Wto, blade = Array.from({ length: 12 }, (_, i) => `<path d="M62 125q10 -24 2 -50" class="ln2" transform="rotate(${i * 30} 62 125)"/>`).join('');
P.fans = svg('fans', 460, 250, `The same fan at take-off and at cruise. Take-off: ${f(T.Wto)} kilograms of air every second. Cruise: ${f(T.Wcr)}.`, at(0, `<circle cx="62" cy="125" r="54" class="ln"/>${blade}<circle cx="62" cy="125" r="11" class="ink"/>`)
  + at(0, `${tx(142, 66, `take-off: ${f(T.Wto)} kg/s`)}${rect(142, 80, T.Wto * kW, 28, 'ink')}`) + at(1, `${tx(142, 164, `cruise: ${f(T.Wcr)} kg/s`)}${rect(142, 178, T.Wcr * kW, 28, 'ink')}`));

/* PRESS. Left: molecules hitting the walls. Right: a tyre's pressure counted from empty space, and what its gauge reads. */
const kp = 176 / T.tyreAbs, y0 = 226, yo = y0 - T.pslk * kp, yt = y0 - T.tyreAbs * kp;
P.press = svg('press', 460, 250, `Molecules in a box hit its walls: that is pressure. Beside it, a tyre’s pressure as a column. It starts at zero, empty space. The first ${f(T.pslk)} kilopascals are the outside air. The gauge reads only the ${f(T.A.TYRE)} above that.`, `
  ${at(0, `<rect x="26" y="62" width="140" height="140" class="box"/>${gas(26, 62, 140, 140, 16)}`)}
  ${at(1, `${arrow(96, 60, 96, 32)}${arrow(168, 132, 196, 132)}${arrow(96, 204, 96, 232)}${tx(110, 42, 'p', 'b')}`)}
  ${at(3, `<path d="M236 ${y0}H290" class="ln"/>${tx(302, y0 + 6, 'empty space: 0', 'k')}`)}
  ${at(4, `${rect(242, yo, 42, y0 - yo, 'ink2')}${tx(302, (yo + y0) / 2 - 2, `outside: ${f(T.pslk)}`, 'k')}${rect(242, yt, 42, yo - yt - 3, 'ink')}${tx(302, (yo + yt) / 2 + 8, `gauge: ${f(T.A.TYRE)}`)}`)}
  ${at(5, tx(236, 32, `in all: ${f(T.tyreAbs)} kPa`, 'b'))}`);

/* LAW. One cubic metre on the runway, weighed with the gas law. */
P.law = svg('law', 460, 208, `One cubic metre of air on the runway, at ${f(T.A.PSL)} pascals and ${f(T.A.TSL, 2)} kelvin. ${f(T.A.PSL)} times 1, divided by ${f(T.R, 2)} times ${f(T.A.TSL, 2)}, is ${f(T.rho0, 3)} kilograms.`, `
  ${at(1, tx(4, 24, 'p in Pa, V in m³, T in K', 'k'))}${at(3, `${cube(8, 56, 70, 18)}${gas(8, 56, 70, 70, 14)}${tx(118, 62, `p = ${f(T.A.PSL)} Pa`)}${tx(118, 95, 'V = 1 m³')}${tx(118, 128, `T = ${f(T.A.TSL, 2)} K`)}`)}
  ${at(4, tx(4, 166, `${f(T.A.PSL)} × 1 ÷ (${f(T.R, 2)} × ${f(T.A.TSL, 2)})`))}${at(5, tx(4, 201, `= ${f(T.rho0, 3)} kg`, 'b'))}`);

/* SEALED. The same bag on the ground and in the climbing cabin. The arrows are the cabin air pressing on it, to scale: the cabin's
   pressure, not the outside air's. The dots are the same in both: no air got in. */
const bag = (x, y, w, h) => `<path d="M${x} ${y}C${x + w * .22} ${y - h * .66} ${x + w * .78} ${y - h * .66} ${x + w} ${y}C${x + w * .78} ${y + h * .66} ${x + w * .22} ${y + h * .66} ${x} ${y}Z" class="box"/><path d="M${x} ${y - 11}v22M${x + w} ${y - 11}v22" class="ln"/>`;
const inBag = (x, y, w, h) => [[.2, 0], [.34, -.34], [.34, .34], [.5, 0], [.5, -.62], [.5, .62], [.66, -.34], [.66, .34], [.8, 0]].map(([a, b]) => `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * h * .5).toFixed(1)}" r="4.5" class="ink"/>`).join('');
const push = (cx, y, h, L) => [-34, 0, 34].map(d => { const e = h * .5 * (d ? .84 : 1) + 7; return arrow(cx + d, y - e - L, cx + d, y - e) + arrow(cx + d, y + e + L, cx + d, y + e); }).join('');
const La = 22, Lb = La * T.pcab / T.pslk, yb = 64, h1 = 52, h2 = h1 * T.grow;
P.sealed = svg('sealed', 460, 208, `The same sealed bag twice, with the same air inside. On the ground the cabin air presses on it with ${f(T.pslk)} kilopascals. High up the cabin air presses with only ${f(T.pcab)}, and the bag is larger, as if its film could stretch freely. A dashed line shows its size on the ground.`, `
  ${at(0, `${bag(22, yb, 160, h1)}${inBag(22, yb, 160, h1)}`)}
  ${at(3, `${push(102, yb, h1, La)}${tx(102, 164, `${f(T.pslk)} kPa`, 'b', 'middle')}${tx(102, 200, 'on the ground', 'k', 'middle')}
    ${bag(276, yb, 160, h2)}<path d="M276 ${yb}C${276 + 160 * .22} ${yb - h1 * .66} ${276 + 160 * .78} ${yb - h1 * .66} 436 ${yb}C${276 + 160 * .78} ${yb + h1 * .66} ${276 + 160 * .22} ${yb + h1 * .66} 276 ${yb}Z" class="dash"/>${inBag(276, yb, 160, h2)}${push(356, yb, h2, Lb)}${tx(356, 164, `${f(T.pcab)} kPa`, 'b', 'middle')}${tx(356, 200, 'high up', 'k', 'middle')}`)}`);

/* RHO. The mass in one cubic metre. */
P.rho = svg('rho', 460, 208, 'A box of gas with volume V, holding a mass m. Density is the mass in each cubic metre.', at(0, `${cube(60, 50, 120)}${gas(60, 50, 120, 120, 20)}${tx(120, 202, 'volume V', 'k', 'middle')}${tx(236, 84, 'mass m inside')}${tx(236, 122, 'ρ = m ÷ V', 'mid')}`));

/* TWO. One cubic metre on the runway and one at cruise. The dots in the second come with the answer. */
P.two = svg('two', 460, 250, `Two boxes of one cubic metre. On the runway at ${f(T.A.TSL)} kelvin the box is full of molecules. At cruise the air is at ${f(T.Tc)} kelvin. Are there more or fewer?`, at(0, `${cube(24, 46, 132)}${gas(24, 46, 132, 132, FULL)}${cube(272, 46, 132)}
  ${tx(90, 208, 'runway', '', 'middle')}${tx(90, 238, `${f(T.A.TSL)} K`, 'k', 'middle')}${tx(338, 208, 'cruise', '', 'middle')}${tx(338, 238, `${f(T.Tc)} K: colder`, 'k', 'middle')}<g class="q">${tx(338, 126, '?', 'big', 'middle')}</g><g class="q1">${gas(272, 46, 132, 132, THIN)}</g>`),
  { css: ANS, done: `Two boxes of one cubic metre. The one at cruise holds about a third as many molecules as the one on the runway.` });

/* CRUISE. The learner's cubic metre. */
P.cruise = svg('cruise', 460, 208, `One cubic metre of air at cruise, at ${f(T.pc, 2)} kilopascals and ${f(T.Tc, 1)} kelvin. Its density is the unknown.`, at(0, `${cube(30, 48, 130)}${gas(30, 48, 130, 130, THIN)}${tx(218, 60, `p = ${f(T.pc, 2)} kPa`)}${tx(218, 98, `T = ${f(T.Tc, 1)} K`)}
  <g class="q">${tx(218, 156, 'ρ = ?', 'mid')}</g><g class="q1">${tx(218, 156, `ρ = ${f(T.rhoC, 3)} kg/m³`, 'mid')}</g>`), { css: ANS, done: `One cubic metre of air at cruise holds ${f(T.rhoC, 3)} kilograms.` });

/* EFFECTS. The two cubic metres again, then density as a share of the runway's: each effect alone, then both. One scale. */
const k1 = 160, x1 = 236, row = (i, label, v, cls, w = '') => `${tx(4, 126 + 38 * i, label, w)}${rect(x1, 110 + 38 * i, v * k1, 18, cls)}`, pair = (x, n, t) => `${cube(x, 20, 62, 14)}${gas(x, 20, 62, 62, n, 3.5)}${tx(x + 88, 60, t, 'k')}`;
P.effects = svg('effects', 460, 250, `Two boxes of one cubic metre: the one at cruise holds about a third as many molecules as the one on the runway. Below, bars for density, as a share of the runway’s, which a dashed line marks. The cold alone would make it ${f(T.cold, 2)}. The pressure alone would make it ${f(T.pr, 3)}. Together: ${f(T.left, 2)}. The engine gets ${f(T.share, 2)}.`, `
  ${at(0, `${pair(4, FULL, 'runway')}${pair(248, THIN, 'cruise')}`)}${at(2, `<path d="M${x1 + k1} 100V250" class="dash"/>${row(0, `cold: × ${f(T.cold, 2)}`, T.cold, 'cold')}`)}${at(3, row(1, `pressure: × ${f(T.pr, 3)}`, T.pr, 'ink'))}${at(4, row(2, `both: ${f(T.left, 2)}`, T.left, 'ink', 'b'))}${at(5, row(3, `engine: ${f(T.share, 2)}`, T.share, 'ink2', 'k'))}`);

/* END. Back to the bag and the two cubic metres, with the lines to keep below. */
const small = (x, n) => `${cube(x, 18, 62, 14)}${gas(x, 18, 62, 62, n, 3.5)}`;
P.end = svg('end', 460, 190, 'The swollen bag, and two boxes of one cubic metre. The one on the runway is full of molecules. The one at cruise holds about a third as many. Below: mass is pressure times volume over R T. Density is pressure over R T. cp minus cv is R.', `
  ${at(0, `${bag(8, 48, 130, 54)}${inBag(8, 48, 130, 54)}${tx(73, 104, 'your bag', 'k', 'middle')}${small(204, FULL)}${tx(242, 104, 'runway', 'k', 'middle')}${small(352, THIN)}${tx(390, 104, 'cruise', 'k', 'middle')}`)}
  ${at(1, `${tx(2, 144, 'm = pV ÷ (RT)', 'mid')}${tx(262, 144, 'ρ = p ÷ (RT)', 'mid')}`)}${at(2, tx(2, 182, 'cp − cv = R', 'mid'))}`);
})();
