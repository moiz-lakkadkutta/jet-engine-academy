/* f1 · every number the unit shows, computed the way the learner computes it.
   ESN 011: JetRef (fan diameter, take-off N1, mass flow, hub-to-tip ratio, take-off fuel flow). Flight 143: the cited
   report (below). Unit factors: exact definitions, shown to 5 figures so every worked line reproduces its result.
   check.mjs referees U, Cx and β₁ against the engine model (knowledge-tree/src/physics-model.js, triangles()).
   Used by lesson.js and pics/*.js (Watch) and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref, PI = Math.PI, deg = x => x * 180 / PI;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15, P0: 101325,            // ISA sea-level static day, standing still: total = static at the intake
  LB_PER_KG: 2.2046,                 // 1 lb = 0.45359237 kg exactly; shown as 2.2046 lb/kg
  N_PER_LBF: 4.4482,                 // 1 lbf = 4.4482216 N; shown as 4.4482 N/lbf
  S_PER_H: 3600, S_PER_MIN: 60
};
/* Air Canada Flight 143, Boeing 767 C-GAUN, 23 July 1983. Final Report of the Board of Inquiry (Lockwood, 1985). */
const G = {
  year: 1983, flight: 143, type: 767, alt: 41000, people: 69,
  onL: 7682,                         // dipstick reading before the refuel, litres
  needKg: 22300,                     // fuel the flight plan needed, kg
  rho: 0.803,                        // the jet fuel's density that day, kg/L
  wrong: 1.77                        // the factor used: lb/L, taken as if it were kg/L
};
G.onKg = G.onL * G.rho;              // what was really on board, kg
G.moreKg = G.needKg - G.onKg;        // still needed, kg
G.addL = G.moreKg / G.rho;           // the right uplift, L
G.wOnKg = G.onL * G.wrong;           // the 1983 sum: "kg" on board
G.wMoreKg = G.needKg - G.wOnKg;
G.wAddL = G.wMoreKg / G.wrong;       // what they added, L
G.loadedKg = (G.onL + G.wAddL) * G.rho;   // what they really took off with, kg
G.share = G.loadedKg / G.needKg;
G.STEP = 10;                         // the Do slider's step, L
G.addFirst = Math.ceil(G.addL / G.STEP) * G.STEP;   // the least uplift on the slider that meets the plan

/* ESN 011 at take-off */
const D = R('esn011.design.fanD'), N1 = R('esn011.takeoff.N1'), W = R('esn011.takeoff.W2'), HT = R('esn011.design.fanHubTip');
const Wf = R('esn011.takeoff.Wf');
const cp = R('const.cp_cold'), g = R('const.gamma_cold'), Rg = R('const.R');
/* fuel flow: kg/s → kg/h → lb/h, with the factors as shown */
const WfH = Wf * A_.S_PER_H, WfLb = WfH * A_.LB_PER_KG;
/* tip speed: one lap is πD, N/60 laps each second */
const rt = D / 2, lap = PI * D, nps = N1 / A_.S_PER_MIN, U = lap * nps;
/* the air's speed along the axis at the fan face: continuity, exactly as unit m1 computes it */
const rh = HT * rt, A = PI * (rt * rt - rh * rh), rho0 = A_.P0 / (Rg * A_.T0);
let Cx = W / (rho0 * A), Ts = A_.T0;
for (let i = 0; i < 60; i++) { Ts = A_.T0 - Cx * Cx / (2 * cp); Cx = W / (rho0 * Math.pow(Ts / A_.T0, 1 / (g - 1)) * A); }
const a0 = Math.sqrt(g * Rg * A_.T0);   // speed of sound in the still air outside
/* the angle the air meets the tip, from the axis; and near the hub, with the same axial speed (assumed) */
const ratio = U / Cx, b1 = deg(Math.atan(ratio)), W1 = Math.hypot(U, Cx);
const Uh = PI * 2 * rh * nps, bh = deg(Math.atan(Uh / Cx));

window.F1 = { A: A_, G, D, N1, W, HT, Wf, WfH, WfLb, rt, rh, lap, nps, U, Cx, a0, ratio, b1, W1, Uh, bh };
})();
