/* m2 · the numbers: ESN 011's fan tip and one stage of its high-pressure (HP) turbine at take-off, judged by three
   numbers without units: flow coefficient φ = Cx/U, loading ψ = Δh₀/U² and reaction R. Computed the way the learner does.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js, triangles() and cyc.dhHPT). Used by lesson.js, pics/*.js and index.html (Do).
   Signs and stations: 1 = rotor inlet, 2 = rotor exit, for a compressor and for a turbine. Swirl is positive in the
   direction the blade moves. ψ is a positive size for both: work in (compressor) or work out (turbine). */
(function () {
'use strict';
const LP = window.LP, REF = LP.ref, PI = Math.PI, DEG = 180 / PI;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15, P0: 101325,            // ISA sea-level static day, standing still: total = static at the intake (as m1)
  /* ESN 011's HP turbine at take-off, from the course engine model, to 4 figures. Not yet in JetRef (KCR.md, m2-KCR-1);
     test/referee.mjs pins each one to the model. Work is per kilogram of the gas entering the rotor (station 41). */
  HPT_DH: 599300,                    // J/kg, the whole HP turbine
  HPT_N: 2,                          // stages, taken to share the work equally
  HPT_R: 0.41,                       // m, mean radius
  HPT_CX: 238.8,                     // m/s, axial speed
  /* a design assumption, not a model value: each turbine stage's gas leaves without swirl, so R = 1 − ψ/2 */
  RIG: 0.25,                         // the picture's slow test fan: the same shape of flow at a quarter of the speed
  ETA_MIN: 0.90, U_MAX: 480          // Do only: the task's stage efficiency goal, and the blade speed limit for disc stress (m/s)
};
/* the fan tip, as m1's calc.js computes it */
const D = REF('esn011.design.fanD'), N1 = REF('esn011.takeoff.N1'), W = REF('esn011.takeoff.W2'), FPR = REF('esn011.takeoff.FPR'), eFan = REF('esn011.design.eFan');
const cp = REF('const.cp_cold'), g = REF('const.gamma_cold'), Rg = REF('const.R'), HT = REF('esn011.design.fanHubTip');
const rt = D / 2, rh = HT * rt, area = PI * (rt * rt - rh * rh), rho0 = A_.P0 / (Rg * A_.T0);
let Cx = W / (rho0 * area);
for (let i = 0; i < 60; i++) { const Ts = A_.T0 - Cx * Cx / (2 * cp); Cx = W / (rho0 * Math.pow(Ts / A_.T0, 1 / (g - 1)) * area); }
const fdh = cp * A_.T0 * (Math.pow(FPR, (g - 1) / (g * eFan)) - 1), fU = PI * D * N1 / 60;
const atan = x => Math.atan(x) * DEG;
const fan = (() => { const psi = fdh / (fU * fU), phi = Cx / fU, b1 = atan(1 / phi), b2 = atan((1 - psi) / phi);   // no inlet swirl
  return { N: N1, r: rt, U: fU, Cx, dh: fdh, Vt: fdh / fU, phi, psi, R: 1 - psi / 2, b1, b2, turn: b1 - b2 }; })();
/* a turbine stage from its work, blade speed and axial speed, the gas leaving without swirl: Vθ₁ = ψU, Vθ₂ = 0 */
const N2 = REF('esn011.takeoff.N2'), om = 2 * PI * N2 / 60;
/* Soderberg's correlation (Dixon & Hall ch. 4; the same rule as modules/05-turbomachinery/src/20-physics.js soderberg):
   each row loses ζ = 0.04 + 0.06(ε/100)² of its exit kinetic energy, ε the turning in degrees. Total-to-total stage
   efficiency; no cooling, no tip gap; blade aspect ratio 3, Reynolds number 10⁵ */
const eta = (phi, psi, R = 1 - psi / 2) => {
  const v1 = 1 - R + psi / 2, v2 = 1 - R - psi / 2, w1 = v1 - 1, w2 = v2 - 1;
  const z = e => 0.04 + 0.06 * (e / 100) ** 2, eN = Math.abs(atan(v1 / phi) - atan(v2 / phi)), eR = Math.abs(atan(w1 / phi) - atan(w2 / phi));
  return 1 / (1 + (z(eR) * (phi * phi + w2 * w2) + z(eN) * (phi * phi + v1 * v1)) / (2 * psi)); };
const stage = (n, r) => { const U = om * r, dh = A_.HPT_DH / n, psi = dh / (U * U), phi = A_.HPT_CX / U, R = 1 - psi / 2, e = eta(phi, psi);
  const b1 = atan((psi - 1) / phi), b2 = atan(1 / phi);   // relative angles from the axis: in with the rotation, out against it
  return { n, r, U, dh, Cx: A_.HPT_CX, psi, phi, R, eta: e, a1: atan(psi / phi), b1, b2, turn: b1 + b2, Vt: psi * U,
    okE: e >= A_.ETA_MIN, okU: U <= A_.U_MAX, ok: e >= A_.ETA_MIN && U <= A_.U_MAX && R >= 0 }; };
const hpt = stage(A_.HPT_N, A_.HPT_R);
/* the Do: whole millimetres of mean radius; the fewest stages, then the smallest radius that meets both limits */
const LO = 370, HI = 480;            // mm, the slider
const first = n => { for (let m = LO; m <= HI; m++) if (stage(n, m / 1000).ok) return m; return null; };
const last = n => { for (let m = HI; m >= LO; m--) if (stage(n, m / 1000).ok) return m; return null; };
const bestN = [1, 2, 3].find(n => first(n) !== null), bestR = first(bestN), maxR = last(bestN);
const top1 = stage(1, maxR / 1000);  // one stage at the fastest blade allowed
window.M2 = { A: A_, fan, hpt, om, N2, eta, stage, LO, HI, bestN, bestR, maxR, first, top1,
  ratio: hpt.dh / fan.dh, ratU2: (hpt.U / fan.U) ** 2, ratPsi: hpt.psi / fan.psi, top1R0: eta(top1.phi, top1.psi, 0) };
})();
