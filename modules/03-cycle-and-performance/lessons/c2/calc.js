/* c2 · the ideal (loss-free) cycle of ESN 011's core at take-off, computed the way the learner computes it.
   Inputs: JetRef (esn011.takeoff.*, const.*) plus the declared assumptions below. test/referee.mjs checks the results by a
   second route and against the course engine model's take-off stations.
   Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  T_SL: 288.15,   // K, the International Standard Atmosphere at sea level (ISO 2533): ESN 011 stands still at take-off, so Tt2 = T0
  HOTTER: 200,    // K, the thought experiment "a hotter fire, the same squeeze"
  GOAL: 0.60,     // the design task's target: 60 % of the heat into work
  R_LO: 2, R_HI: 60   // the design task's slider, pressure ratio
  /* the ideal cycle itself: no losses anywhere, cold-air cp and gamma (JetRef const.*) all the way round, fuel mass ignored,
     and the expansion ends at the outside pressure. "Work" is the net work of the loop: the shaft work left over plus the
     jet's kinetic energy (T₂, T₃, T₄ are total temperatures; T₉ is where the gas has expanded all the way down). */
};
const OPR = R('esn011.takeoff.OPR'), T4 = R('esn011.takeoff.T4'), Wf = R('esn011.takeoff.Wf'), T3real = R('esn011.takeoff.T3');
const LHV = R('const.LHV'), cp = R('const.cp_cold') / 1000, g = R('const.gamma_cold');   // cp in kJ/(kg·K)
const T2 = A_.T_SL, k = (g - 1) / g, K0 = 273.15;
const Q = Wf * LHV;                   // MW: kg/s × MJ/kg
/* the loop at pressure ratio r and flame temperature t4 */
const loop = (r, t4 = T4) => { const tau = Math.pow(r, k), T3 = T2 * tau, T9 = t4 / tau, qin = cp * (t4 - T3), qout = cp * (T9 - T2);
  return { r, tau, T2, T3, T4: t4, T9, qin, qout, w: qin - qout, eta: 1 - 1 / tau, ds: cp * Math.log(t4 / T3) }; };
const L = loop(OPR), H = loop(OPR, T4 + A_.HOTTER);
/* the most work per kilogram: T₃ = √(T₂T₄), where the squeezed air and the exhaust are equally hot */
const T3pk = Math.sqrt(T2 * T4), rPk = Math.pow(T3pk / T2, 1 / k), PK = loop(rPk);
/* the design task: the lowest whole pressure ratio that turns at least GOAL of the heat into work */
const T3goal = T2 / (1 - A_.GOAL), rGoal = Math.pow(T3goal / T2, 1 / k), ANS = Math.ceil(rGoal);
window.C2 = { A: A_, OPR, T4, Wf, LHV, cp, g, k, K0, T2, T3real, Q, loop, L, H, T3pk, rPk, PK, T3goal, rGoal, ANS,
  Qwork: Q * L.eta, Qlost: Q * (1 - L.eta), etaPct: 100 * L.eta, lostPct: 100 * (1 - L.eta), workGiven: 100 * (1 - L.w / PK.w) };
})();
