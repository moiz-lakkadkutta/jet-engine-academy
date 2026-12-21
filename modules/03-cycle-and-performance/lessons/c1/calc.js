/* c1 · the numbers for ESN 011's net thrust at cruise, computed the way the learner computes them.
   Inputs: JetRef (esn011.cruise.*, const.*) plus the declared assumptions below. test/referee.mjs referees every result
   against the engine model's cruise point (knowledge-tree/src/physics-model.js, run(design(), CONDS.cruise, 0.6)).
   Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  /* the International Standard Atmosphere, troposphere (ISO 2533): sea-level temperature and pressure, lapse rate, g0 */
  T_SL: 288.15, P_SL: 101325, LAPSE: 0.0065, G0: 9.80665,
  /* ESN 011's nozzle exits at cruise, from the course engine model (physics-model.js, the cruise point JetRef's
     esn011.cruise.* come from), to 4 figures. Not yet in JetRef: kit change request c1-KCR-1 asks for esn011.cruise.V9,
     V19, Ps19 and A19 (until then they are declared here, as m1 did with fanHubTip). test/referee.mjs pins them to the model. */
  V9: 429.4,      // m/s, core jet (core nozzle not choked: it expands to the outside pressure)
  V19: 303.0,     // m/s, bypass jet (bypass nozzle choked: the jet leaves at the speed of sound)
  PS19: 27130,    // Pa, static pressure in the bypass nozzle's exit plane
  A19: 2.890      // m², bypass nozzle exit area (a convergent nozzle: throat = exit)
};
const M0 = R('esn011.cruise.M'), ALT = R('esn011.cruise.alt'), W2 = R('esn011.cruise.W2'), BPR = R('esn011.cruise.BPR');
const Wf = R('esn011.cruise.Wf'), FnRef = R('esn011.cruise.Fn') * 1000, Rg = R('const.R'), g = R('const.gamma_cold');
const FnTO = R('esn011.takeoff.Fn') * 1000;
/* the air outside at cruise height (ISA troposphere) and the flight speed */
const T0 = A_.T_SL - A_.LAPSE * ALT, P0 = A_.P_SL * Math.pow(T0 / A_.T_SL, A_.G0 / (A_.LAPSE * Rg)), a0 = Math.sqrt(g * Rg * T0), V0 = M0 * a0;
/* the streams: all the air comes in; the bypass share leaves the bypass nozzle, the core share plus the fuel leaves the core nozzle */
const Wc = W2 / (1 + BPR), Wb = W2 - Wc, W9 = Wc + Wf;
const mom19 = Wb * A_.V19, mom9 = W9 * A_.V9, Fp = (A_.PS19 - P0) * A_.A19;   // N
const Fg = mom19 + mom9 + Fp, ram = W2 * V0, Fn = Fg - ram;                   // the fuel is carried on board: it arrives with no speed relative to the engine
/* the Do: the cruise net thrust (JetRef) from one fully expanded jet (no pressure term), throwing m kg/s */
const jet = (m, F = FnRef) => { const dV = F / m, Vj = V0 + dV; return { m, Vj, dV, wake: 0.5 * m * dV * dV }; };
/* the design task: throw all of ESN 011's air (W2) as one jet; the slowest jet that still makes the cruise net thrust */
const VjAll = jet(W2).Vj, VjCore = jet(Wc).Vj;
const Vfirst = Math.ceil(VjAll);      // the first whole m/s on the slider that makes the thrust
/* the Do's pass mark: net thrust F (kN) against the cruise net thrust, both compared as the learner sees them (kN, one
   decimal, LP.f), so a value shown as 40.1 kN is never "not enough" for a needed 40.1 kN, and "enough" never shows less */
const shown1 = kN => +LP.f(kN, 1).replace(/,/g, ''), enough = FkN => shown1(FkN) >= shown1(FnRef / 1000);
window.C1 = { A: A_, M0, ALT, W2, BPR, Wf, FnRef, FnTO, Rg, g, T0, P0, a0, V0, Wc, Wb, W9, mom19, mom9, Fp, Fg, ram, Fn,
  jet, VjAll, VjCore, Vfirst, enough, wakeAll: jet(W2).wake, wakeCore: jet(Wc).wake };
})();
