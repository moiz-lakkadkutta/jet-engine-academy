/* c5 · what a real squeeze costs: isentropic (whole) and polytropic (small-step) efficiency, computed the way the learner
   computes it. Inputs: JetRef (esn011.takeoff.PRhpc, esn011.design.eHPC, const.*) plus the declared assumptions below.
   One model everywhere: constant cp and gamma, total temperatures. test/referee.mjs checks it by a second route. */
(function () {
'use strict';
const R = window.LP.ref;
const A_ = {                    // declared assumptions
  T25: 377.6,                   // K, total temperature at the HP compressor's inlet at take-off: the course engine model's value, as in m3
  T_SL: 288.15, T_HOT: 308.15,  // K, the standard day at sea level and the design task's runway, 35 °C
  EX: { T1: 300, r: 4, eta: 0.90 },   // the example: one step of 4, then a second one just like it
  LIMIT: 950,                   // K, the design task's limit for the last disc. Not a real limit of ESN 011
  R_LO: 4, R_HI: 25,            // the design task's slider
  E_UP: 0.92,                   // better blades, for the task's last words
  TOY: { n: 11, max: 14, eta: [0.80, 0.895, 0.95] }   // the 3D part: equal steps, not ESN 011's real stages
};
const g = R('const.gamma_cold'), cp = R('const.cp_cold') / 1000, gh = R('const.gamma_hot'), cph = R('const.cp_hot') / 1000;
const k = (g - 1) / g, kh = (gh - 1) / gh, PR = R('esn011.takeoff.PRhpc'), e = R('esn011.design.eHPC');
/* compressor: r = pressure out ÷ in. Turbine: r = pressure in ÷ out, above 1 as well */
const ideal = (T, r) => T * Math.pow(r, k);
const real = (T, r, eta) => T + (ideal(T, r) - T) / eta;               // whole (isentropic) efficiency
const poly = (T, r, ep) => T * Math.pow(r, k / ep);                    // small-step (polytropic) efficiency
const whole = (r, ep) => (Math.pow(r, k) - 1) / (Math.pow(r, k / ep) - 1);
const back = (tau, ep) => Math.pow(tau, ep / k);                       // the rule turned round: pressure ratio from T₂/T₁
const steps = (r, n, eta) => (Math.pow(r, k) - 1) / (Math.pow(1 + (Math.pow(r, k / n) - 1) / eta, n) - 1);   // n equal steps, each eta
const turbReal = (T, r, eta) => T - eta * (T - T * Math.pow(r, -kh)), turbPoly = (T, r, ep) => T * Math.pow(r, -ep * kh);
const turbWhole = (r, ep) => (1 - Math.pow(r, -ep * kh)) / (1 - Math.pow(r, -kh));
/* the example of steps 4 to 7 */
const X = A_.EX, a = real(X.T1, X.r, X.eta), b = real(a, X.r, X.eta), r2 = X.r * X.r;
const EX = { ...X, r2, Ts1: ideal(X.T1, X.r), T2: a, rise1: a - X.T1, T3: b, rise2: b - a, Ts: ideal(X.T1, r2), perfect: ideal(X.T1, r2) - X.T1, real: b - X.T1, whole: (ideal(X.T1, r2) - X.T1) / (b - X.T1), limit: whole(r2, X.eta) };
/* ESN 011 at take-off */
const E = { T1: A_.T25, r: PR, e, Ts: ideal(A_.T25, PR), T2: poly(A_.T25, PR, e), whole: whole(PR, e), four: whole(X.r, e) }; E.extra = E.T2 - E.Ts;
/* the design task: the highest ratio, to one decimal, that keeps the air at or below LIMIT on the hot day */
const T1d = Math.round(A_.T25 * A_.T_HOT / A_.T_SL * 10) / 10, tau = A_.LIMIT / T1d, rMax = back(tau, e), ANS = Math.floor(rMax * 10 + 1e-9) / 10;
const D = { T1: T1d, tau, rMax, ANS, whole: whole(ANS, e), T2: poly(T1d, ANS, e), next: poly(T1d, ANS + 0.1, e),
  cool: back(A_.LIMIT / A_.T25, e), better: back(tau, A_.E_UP) };   // the same metal on the standard day; the hot day with better blades
window.C5 = { A: A_, g, cp, gh, cph, k, kh, PR, e, ideal, real, poly, whole, back, steps, turbReal, turbPoly, turbWhole, EX, E, D, T3real: R('esn011.takeoff.T3') };
})();
