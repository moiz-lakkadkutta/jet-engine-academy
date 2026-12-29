/* t4 · pressure from depth, speed from a pressure difference, and the pressure in a narrow duct, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs checks the results against the full gas law and the course engine model.
   Used by lesson.js (Watch), pics/*.js, fun/duct3d.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R_ = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  G: 9.81, RHOW: 1000,                // m/s², kg/m³: gravity and fresh water, the rounded values a learner uses
  TSL: 288.15, PSL: 101325, LAPSE: 0.0065, G0: 9.80665,   // International Standard Atmosphere (as t3)
  DEEP: 10,                           // m: the depth of the worked line
  MM1: 100, MM2: 400,                 // mm of water: the worked U-tube and the learner's
  HR: 115,                            // mm: how much higher the water stands in the river's bent tube. "Suppose", not a measured value
  READ: 3920,                         // Pa: the aircraft's tube on the runway, by the rule, at 80 m/s
  VTO: 80,                            // m/s: the speed on the runway that reading belongs to
  V1: 30, SHARE: 0.6,                 // m/s and the share of the area that is left: the duct of steps 10 and 11
  VMAX: 100,                          // m/s: the Do's limit. Up to here the density changes by less than 5 %
  DMIN: 2.8, DMAX: 4.6, DSTEP: 0.1, DHAND: 3.8   // m: the Do's slider, and the diameter of the hand sum when the learner's own guess would give the answer away
};
const R = R_('const.R'), gam = R_('const.gamma_cold');
const rhoOf = (p, T) => p / (R * T), isaT = h => A_.TSL - A_.LAPSE * h, isaP = h => A_.PSL * Math.pow(isaT(h) / A_.TSL, A_.G0 / (A_.LAPSE * R));
const rho0 = +rhoOf(A_.PSL, A_.TSL).toFixed(3);                    // 1.225 kg/m³, as printed
const alt = R_('esn011.cruise.alt'), Tc = isaT(alt), pc = isaP(alt), rhoC = rhoOf(pc, Tc), aC = Math.sqrt(gam * R * Tc), Vc = R_('esn011.cruise.M') * aC;
/* still water */
const depth = (h, rho = A_.RHOW) => rho * A_.G * h;                // Pa, extra pressure at depth h
const pDeep = depth(A_.DEEP), p1 = depth(A_.MM1 / 1000), p2 = depth(A_.MM2 / 1000);
/* moving air and water */
const q = (V, rho = rho0) => rho * V * V / 2, speed = (dp, rho = rho0) => Math.sqrt(2 * dp / rho);
const pR = depth(A_.HR / 1000), vR = speed(pR, A_.RHOW), vA = speed(A_.READ);
const V2 = A_.V1 / A_.SHARE, drop = q(V2) - q(A_.V1);
/* what a real tube reads, with the air squeezed as it stops (γ law), and the speed the rule makes of it */
const tube = (V, p, T) => { const M = V / Math.sqrt(gam * R * T); return p * (Math.pow(1 + (gam - 1) / 2 * M * M, gam / (gam - 1)) - 1); };
const real80 = tube(A_.VTO, A_.PSL, A_.TSL), v80 = speed(real80), realC = tube(Vc, pc, Tc), vRule = speed(realC, rhoC);
/* the Do: all of ESN 011's take-off air through a round duct, from a still room */
const W = R_('esn011.takeoff.W2'), Dfan = R_('esn011.design.fanD'), area = D => Math.PI * D * D / 4;
const vDuct = D => W / (rho0 * area(D)), duct = D => { const v = vDuct(D), dp = q(v); return { D, A: area(D), v, dp, mm: dp / (A_.RHOW * A_.G) * 1000, ok: v <= A_.VMAX }; };
const N = Math.round((A_.DMAX - A_.DMIN) / A_.DSTEP), sizes = Array.from({ length: N + 1 }, (_, i) => +(A_.DMIN + i * A_.DSTEP).toFixed(1)), ANS = sizes.find(D => duct(D).ok);
/* the same duct with the full gas law: air that speeds up spreads out, so its density falls. The Mach number that carries W, then the density, the drop, the speed and the flow the simple rule would report */
const squeezed = D => { const f = M => A_.PSL / Math.sqrt(A_.TSL) * Math.sqrt(gam / R) * M * Math.pow(1 + (gam - 1) / 2 * M * M, -(gam + 1) / (2 * (gam - 1))) * area(D); let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; f(m) < W ? a = m : b = m; }
  const t = 1 + (gam - 1) / 2 * a * a, dp = A_.PSL * (1 - Math.pow(t, -gam / (gam - 1))), v = a * Math.sqrt(gam * R * A_.TSL / t); return { M: a, rho: rho0 / Math.pow(t, 1 / (gam - 1)), dp, v, W: rho0 * area(D) * speed(dp) }; };
/* a typed number: 1,820 may be read as 1.82 or as 1820; take the reading nearer to the answer */
const nearest = (raw, ans) => { const n = LP.nums ? LP.nums(raw) : [parseFloat(raw)]; return n.length ? n.reduce((a, b) => Math.abs(b - ans) < Math.abs(a - ans) ? b : a) : NaN; };
window.T4 = { A: A_, R, gam, rho0, rhoC, pc, Tc, Vc, alt, depth, pDeep, p1, p2, q, speed, pR, vR, vA, V2, drop, tube, real80, v80, realC, vRule, W, Dfan, area, duct, squeezed, sizes, ANS, nearest, vThin: speed(A_.READ, rhoC), off80: 100 * (v80 / A_.VTO - 1), offC: 100 * (vRule / Vc - 1),
  /* the same rule at its limit: in a speed tube, and in the measuring duct of the Do */ offMax: 100 * (speed(tube(A_.VMAX, A_.PSL, A_.TSL)) / A_.VMAX - 1), vDo: duct(ANS).v, offDo: 100 * (squeezed(ANS).W / W - 1) };
})();
