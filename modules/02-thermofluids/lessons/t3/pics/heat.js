/* t3 pictures · heat: a rigid box and a sliding lid (step 11), cp, cv and R as bars (12), helium (13), cp climbing (14, 15). */
(function () {
'use strict';
const T = window.T3, f = window.LP.f, P = window.T3P, { tx, at, arrow, rect, svg, ANS, gas } = P;
const heat = (x, y) => `<path d="M${x} ${y}q-7 -7 0 -14t0 -14M${x + 18} ${y}q-7 -7 0 -14t0 -14M${x - 18} ${y}q-7 -7 0 -14t0 -14" class="hs"/>`;
/* LID. The same kilogram, warmed by one degree: in a rigid box, then under a lid that slides up. */
P.lid = svg('lid', 460, 208, `One kilogram of air is warmed by one degree, twice. In a rigid box it takes ${f(T.cv, 2)} joules, cv. Under a sliding lid the air also pushes the lid up, and it takes ${f(T.cp, 1)} joules, cp. The lid’s movement is not to scale: for one degree it is about a third of one percent.`, `
  ${at(1, `<rect x="30" y="44" width="124" height="84" class="box"/><rect x="30" y="44" width="124" height="84" class="ln"/>${gas(30, 44, 124, 84, 12)}${heat(92, 158)}`)}${at(2, tx(92, 180, `cv = ${f(T.cv, 2)}`, 'b', 'middle') + tx(92, 204, 'J/(kg·K)', 'k', 'middle'))}
  ${at(3, `<rect x="288" y="44" width="124" height="84" class="box" style="stroke:none"/><path d="M288 4V128H412V4" class="ln"/>${gas(288, 44, 124, 84, 12)}<rect x="290" y="36" width="120" height="9" class="ink"/>${heat(350, 158)}`)}
  ${at(4, `<path d="M290 18H410" class="dash"/>${arrow(430, 46, 430, 12)}${tx(276, 26, 'not to scale', 'k', 'end')}`)}${at(5, tx(350, 180, `cp = ${f(T.cp, 1)}`, 'b', 'middle') + tx(350, 204, 'J/(kg·K)', 'k', 'middle'))}`, { css: '.hs{stroke:var(--temp-3);stroke-width:3;fill:none}' });

/* RATIO. cp, and the two parts it is made of, to one scale. */
const kb = 330 / T.cp;
P.ratio = svg('ratio', 460, 208, `Bars for air. cp is ${f(T.cp, 1)}. It is made of cv, ${f(T.cv, 2)}, and R, ${f(T.R, 2)}. Gamma is cp divided by cv: ${f(T.gam, 2)}. Below, in lines: cp minus cv is R. cv is cp over gamma, so cp minus cp over gamma is R. So cp is gamma R over gamma minus 1.`, `
  ${at(0, `${tx(4, 18, `cp = ${f(T.cp, 1)}`)}${rect(4, 25, T.cp * kb, 14, 'ink')}${tx(4, 62, `cv = ${f(T.cv, 2)}`)}${rect(4, 69, T.cv * kb, 14, 'ink')}${tx(456, 62, `R = ${f(T.R, 2)}`, 'k', 'end')}${rect(4 + T.cv * kb + 3, 69, T.R * kb - 3, 14, 'ink2')}`)}
  ${at(2, tx(4, 110, `γ = ${f(T.cp, 1)} ÷ ${f(T.cv, 2)} = ${f(T.gam, 2)}`))}${at(3, tx(4, 142, 'cp − cv = R', 'b'))}${at(4, tx(4, 172, 'cv = cp ÷ γ, so cp − cp ÷ γ = R', 'b'))}${at(5, tx(4, 202, 'so cp = γR ÷ (γ − 1)', 'b'))}`);

P.helium = svg('helium', 460, 208, `Helium: cp is ${f(T.A.CPHE)} and R is ${f(T.A.RHE)} joules per kilogram per kelvin. Its gamma is the unknown.`, at(0, `<circle cx="78" cy="78" r="60" class="box"/><path d="M78 138l-8 12h16zM78 150q8 24 -4 50" class="ln2"/>${tx(78, 86, 'He', 'mid print', 'middle')}${tx(190, 50, `cp = ${f(T.A.CPHE)} J/(kg·K)`)}${tx(190, 88, `R = ${f(T.A.RHE)} J/(kg·K)`)}
  <g class="q">${tx(190, 150, 'γ = ?', 'mid')}</g><g class="q1">${tx(190, 150, `γ = ${f(T.gamHe, 3)}`, 'mid')}</g>`), { css: ANS, done: `Helium’s gamma is ${f(T.gamHe, 3)}.` });

/* CLIMB. cp of air against temperature (course gas model), from the compressor's inlet to its exit, with the average of the two ends. */
const C = T.A.CURVE, X = K => 14 + (K - C[0][0]) * 430 / (T.T3 - C[0][0]), Y = c => 168 - (c - 990) * 0.86, path = C.map(([K, c], i) => `${i ? 'L' : 'M'}${X(K).toFixed(1)} ${Y(c).toFixed(1)}`).join('');
const dot = (K, c) => `<circle cx="${X(K).toFixed(1)}" cy="${Y(c).toFixed(1)}" r="7" class="dot"/>`, my = Y(T.cpm).toFixed(1);
const curve = `<path d="M8 180H456" class="ln2"/><path d="${path}" class="ln"/>`;
const ends = `${dot(C[0][0], T.cpc)}${dot(T.T3, T.cph)}${tx(8, 140, f(T.cpc), 'b')}${tx(8, 206, `${f(T.A.TSL)} K`, 'k')}${tx(456, 34, f(T.cph), 'b', 'end')}${tx(456, 206, `${f(T.T3)} K`, 'k', 'end')}`;
P.climb = svg('climb', 460, 208, `A curve: cp of air climbs from ${f(T.cpc)} at ${f(T.A.TSL)} kelvin to ${f(T.cph)} at ${f(T.T3)} kelvin. The cp axis does not start at zero. A dashed line marks the average of the two ends, ${f(T.cpm)}.`, `${at(0, `<path d="M8 180H456" class="ln2"/>${tx(8, 26, 'cp of air, J/(kg·K)', 'k')}${tx(8, 54, 'cp axis does not start at 0', 'k')}`)}${at(2, `<path d="${path}" class="ln"/>`)}${at(3, ends)}
  ${at(4, `<path d="M8 ${my}H456" class="dash"/>${tx(14, +my - 10, `average: ${f(T.cpm)}`)}`)}`);
P.work = svg('work', 460, 250, `One kilogram of air is squeezed from ${f(T.A.TSL, 2)} to ${f(T.T3, 1)} kelvin. cp is ${f(T.cpc)} at the cold end and ${f(T.cph)} at the hot end. The cp axis does not start at zero. The work is the unknown.`, at(0, `${curve}${tx(8, 54, 'cp axis does not start at 0', 'k')}${ends}<g class="q">${tx(200, 240, 'work = ?', 'mid', 'middle')}</g><g class="q1">${tx(230, 240, `work = ${f(T.w)} kJ/kg`, 'mid', 'middle')}</g>`), { css: ANS, done: `With the average cp, the compressor puts ${f(T.w)} kilojoules into each kilogram of air.` });
})();
