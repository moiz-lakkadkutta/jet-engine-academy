/* t1 · the numbers for ESN 011's core compression at take-off, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js: the enthalpy rise of the core air from station 2 to station 3).
   Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15,                        // ISA sea level, standing still: the air reaches the engine at 15 °C (total = static)
  CAR_KW: 100,                       // a family car engine at full power, for scale (as m1)
  T3MAX: 973.15,                     // Do only: the last compressor disc's alloy allows air up to 700 °C (assumed for the task)
  THOT: 303.15                       // Do only: a 30 °C day at the airport (ISA + 15 K)
};
const K0 = 273.15;                   // 0 °C in kelvin (a definition, not an assumption)
const cp = R('const.cp_cold'), cv = R('const.cp_cold') - R('const.R'), g = R('const.gamma_cold');
const T3 = R('esn011.takeoff.T3'), W = R('esn011.takeoff.W2'), BPR = R('esn011.takeoff.BPR');
const T2 = A_.T0, dT = T3 - T2;      // K: the rise across the whole core compression (fan root, booster, HP compressor)
const w = cp * dT;                   // J/kg: the work per kilogram, first law for steady flow, no heat through the casing
const mc = W / (1 + BPR);            // kg/s: the core's share of the air
const P = mc * w;                    // W: the power the squeezing takes
const perK = 1000 / cp;              // K per kJ/kg: about one degree for each kilojoule per kilogram
/* the design task: the most work per kilogram that keeps the compressor exit at or below the limit on both days */
const exitT = (wk, Tin) => Tin + wk * 1000 / cp;   // wk in kJ/kg
const wMax = cp * (A_.T3MAX - A_.THOT) / 1000;      // kJ/kg: the hot day binds
const wMaxStd = cp * (A_.T3MAX - T2) / 1000;        // kJ/kg: what a standard day alone would allow
const wBest = Math.floor(wMax + 1e-9);              // the answer on the task's 1 kJ/kg steps
window.T1 = { A: A_, K0, cp, cv, g, T2, T3, T2C: T2 - K0, T3C: T3 - K0, dT, w, W, BPR, mc, P, MW: P / 1e6, cars: P / (A_.CAR_KW * 1000), thLo: K0, thHi: A_.T3MAX, thWarm: K0 + 100,   /* the pictures' thermometer scales: 0 to 700 °C (the Do's limit); 0 to 100 °C for warm air */
  cars10: Math.round(P / (A_.CAR_KW * 1000) / 10) * 10,   /* said to the nearest ten (owner, copy sign-off) */
   perK,
  exitT, wMax, wMaxStd, wBest, hotC: A_.THOT - K0, limC: A_.T3MAX - K0, dDay: A_.THOT - T2 };
})();
