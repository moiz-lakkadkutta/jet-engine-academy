/* t3 · the numbers for the gas law, the air at cruise, and what one degree costs, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js). Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R_ = LP.ref;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  TSL: 288.15, PSL: 101325, LAPSE: 0.0065, G0: 9.80665,   // International Standard Atmosphere: sea level, fall per metre below 11 km, gravity
  HCAB: 2438.4,                      // m: 8,000 ft, the highest cabin altitude allowed in normal flight (14 CFR 25.841)
  CPC: 1003.3, CPH: 1120.8,          // J/(kg·K): cp of air at 288.15 K and at ESN 011's compressor exit, 899.6 K, from the course gas model (test/referee.mjs)
  WX: 644.1,                         // kJ/kg: the exact work of that compression, with cp climbing all the way, from the course gas model (test/referee.mjs)
  TYRE: 230,                         // kPa: a car tyre's gauge reading, a usual value
  CPMID: 1049.3,                     // J/(kg·K): cp of air at 593.9 K, the middle of that range, from the course gas model (test/referee.mjs)
  CURVE: [[288.15, 1003.3], [400, 1013], [500, 1029.3], [600, 1050.7], [700, 1074.5], [800, 1098.4], [899.6, 1120.8]],   // K, J/(kg·K): cp of air, course gas model
  CPHE: 5193, RHE: 2077,             // J/(kg·K): helium, cp and gas constant
  TIN: 378, PIN: 233, TOUT: 288.15, DP: 6, CUT: 0.5, NMAX: 8   // Do only: air into the cooler, K and kPa (ESN 011's booster exit at take-off, rounded); outside air, K; each row's pressure cost, kPa, and the share of the leftover heat it removes; rows
};
const K0 = 273.15;                   // 0 °C in kelvin (a definition)
const R = R_('const.R'), cp = R_('const.cp_cold');
const rhoOf = (p, T) => p / (R * T);                               // kg/m³ from Pa and K
const isaT = h => A_.TSL - A_.LAPSE * h, isaP = h => A_.PSL * Math.pow(isaT(h) / A_.TSL, A_.G0 / (A_.LAPSE * R));   // K, Pa: standard atmosphere below 11 km
/* the runway and cruise */
const alt = R_('esn011.cruise.alt'), T0 = isaT(alt), p0 = isaP(alt);
const rho0 = rhoOf(A_.PSL, A_.TSL), Tc = +T0.toFixed(1), pc = +(p0 / 1000).toFixed(2);   // as printed for the learner: 218.8 K and 23.84 kPa
const rhoC = rhoOf(pc * 1000, Tc), pr = p0 / A_.PSL, cold = A_.TSL / T0, left = pr * cold;
const Wto = R_('esn011.takeoff.W2'), Wcr = R_('esn011.cruise.W2'), N = R_('esn011.cruise.N1') / R_('esn011.takeoff.N1');
const M = R_('esn011.cruise.M'), g = R_('const.gamma_cold'), tt = 1 + (g - 1) / 2 * M * M;
const ram = left * Math.pow(tt, 1 / (g - 1));                      // density of the cruise air brought to rest at the engine, as a share of the runway's
/* the bag in the cabin */
const pcab = isaP(A_.HCAB) / 1000, grow = A_.PSL / 1000 / pcab;    // kPa; times the volume, at one temperature, if the film could stretch freely
/* one degree */
const cv = cp - R, gam = cp / cv, cvHe = A_.CPHE - A_.RHE, gamHe = A_.CPHE / cvHe;
/* t1's core compression again, with the average cp */
const T3 = R_('esn011.takeoff.T3'), cpc = Math.round(A_.CPC), cph = Math.round(A_.CPH), cpm = (cpc + cph) / 2, dT = T3 - A_.TSL, w = cpm * dT / 1000, w1 = cp * dT / 1000, wMid = A_.CPMID * dT / 1000;
/* the design task: rows of tubes in an air cooler. Each row removes half of what is left above the outside air, and costs 6 kPa */
const coolT = n => A_.TOUT + (A_.TIN - A_.TOUT) * Math.pow(1 - A_.CUT, n), coolP = n => A_.PIN - A_.DP * n;
const gaugeT = n => +coolT(n).toFixed(1);                          // K, as the model's thermometer prints it
const rho = n => rhoOf(coolP(n) * 1000, gaugeT(n));                // from the printed values, so a hand check gives the same last digit
const rows = Array.from({ length: A_.NMAX + 1 }, (_, n) => n), best = rows.reduce((b, n) => rho(n) > rho(b) ? n : b, 0);
const inlet = rows.reduce((b, n) => Math.sqrt(gaugeT(n)) / coolP(n) < Math.sqrt(gaugeT(b)) / coolP(b) ? n : b, 0);   // rows that need the smallest compressor inlet at a set Mach number: its area goes with √T ÷ p
/* the hand check: which cooler the learner works out. At 0 rows the comparison is 1 by definition; at the best row the sum would
   show the answer; from 6 rows on, using the outside temperature by mistake gives nearly the right density. */
const handAt = n => n === 0 ? 1 : n === best ? best - 1 : n > 5 ? 5 : n;
const hand = n => { const p = coolP(n), T = gaugeT(n), d = rhoOf(p * 1000, T), q = d / rho(0); return { n, p, T,
  rho: { v: d, tol: d * 0.006, wrong: { kpa: d / 1000, celsius: rhoOf(p * 1000, T - K0), nocool: rhoOf(p * 1000, A_.TIN), nodrop: rhoOf(A_.PIN * 1000, T), outside: rhoOf(p * 1000, A_.TOUT), before: rho(0), flip: 1 / d } },
  ratio: { v: q, tol: q * 0.008, wrong: { flip: 1 / q, gain: q - 1, percent: 100 * (q - 1), diff: d - rho(0) } } }; };
window.T3 = { A: A_, tyreAbs: A_.TYRE + A_.PSL / 1000, K0, R, cp, rhoOf, isaT, isaP, alt, altKm: alt / 1000, T0, p0, TcC: T0 - K0, drop: A_.TSL - T0, rho0, Tc, pc, rhoC, pr, cold, left, Wto, Wcr, share: Wcr / Wto, N, M, ram, ramN: ram * N,
  pslk: A_.PSL / 1000, pcab, grow, cv, gam, cvHe, gamHe, T3, T3C: T3 - K0, cpc, cph, cpm, dT, w, w1, wMid, over: 100 * (w / w1 - 1), climb: 100 * (A_.WX / w1 - 1), coolT, coolP, rho, rows, best, inlet, gain: rho(best) / rho(0), gaugeT, handAt, hand };
})();
