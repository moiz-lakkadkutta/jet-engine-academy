/* c3 · where ESN 011's fuel power goes at cruise, computed the way the learner computes it.
   Inputs: JetRef (esn011.cruise.*, esn011.design.fanD, const.*) plus the declared assumptions below. test/referee.mjs checks
   every result against the engine model's cruise point (knowledge-tree/src/physics-model.js: V19e, jetKE, etaThermal, etaProp …).
   Used by lesson.js (Watch), pics/*.js and index.html (Do).
   Definitions (the engine model's own): power added to the air = the jets' kinetic energy each second, minus what the air
   brought in, with each jet at its fully expanded speed; thermal = power added ÷ fuel power; propulsive = thrust × flight
   speed ÷ power added; overall = thrust × flight speed ÷ fuel power. */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  T_SL: 288.15, LAPSE: 0.0065,        // the International Standard Atmosphere, troposphere (ISO 2533): the air outside, for the flight speed (as c1)
  V9: 429.4,      // m/s, the core jet at cruise (engine model, 4 figures; the core nozzle is not choked, so this is its fully expanded speed). JetRef has no key yet: kit change request c1-KCR-1
  /* the bypass nozzle at cruise, as c1 gives it (engine model, 4 figures; the same request c1-KCR-1). Only the one-line working in step 3's slower
     explanation uses these: V19e itself comes from the thrust. test/referee.mjs checks them, and that both ways agree */
  VN: 303.0, PN: 27130, AN: 2.890,     // m/s, the speed at the nozzle (choked); Pa, the pressure there; m², its area
  P_SL: 101325, G0: 9.80665,           // the same standard atmosphere: the outside pressure
  VTJ: 600,       // m/s, a jet speed typical of a 1950s turbojet airliner at cruise: with a thermal efficiency near 38 % it gives a fuel use near 26 g/(kN·s), which those engines had
  GOAL: 0.85,     // the design task's target propulsive efficiency
  STEPS: [0.90, 0.95],     // the two harder targets of "why not an endless fan?"
  D_LO: 200, D_HI: 400     // cm, the design task's slider
  /* fan scaling: a bigger fan takes in the same air flow for each square metre as ESN 011's fan does at cruise.
     One-jet problems (the formula, the curve and the design task): every kilogram leaves at one speed, fully expanded; fuel mass ignored. */
};
const M0 = R('esn011.cruise.M'), ALT = R('esn011.cruise.alt'), W2 = R('esn011.cruise.W2'), BPR = R('esn011.cruise.BPR'), Wf = R('esn011.cruise.Wf');
const F = R('esn011.cruise.Fn') * 1000, LHV = R('const.LHV'), D0 = R('esn011.design.fanD') * 100;   // N, MJ/kg, cm
const V0 = M0 * Math.sqrt(R('const.gamma_cold') * R('const.R') * (A_.T_SL - A_.LAPSE * ALT));
const Wc = W2 / (1 + BPR), Wb = W2 - Wc, W9 = Wc + Wf;
/* the bypass nozzle is choked: its jet leaves with pressure still to spend. Its fully expanded speed is the bypass jet's whole
   push (momentum + pressure) ÷ its flow, and that push is the net thrust + ram drag − the core jet's push */
const V19e = (F + W2 * V0 - W9 * A_.V9) / Wb;
const T0 = A_.T_SL - A_.LAPSE * ALT, P0 = A_.P_SL * Math.pow(T0 / A_.T_SL, A_.G0 / (A_.LAPSE * R('const.R'))), dVp = (A_.PN - P0) * A_.AN / Wb;   // the pressure's push, shared over the bypass flow, m/s
const MW = 1e6, fuel = Wf * LHV, ke = (m, v) => 0.5 * m * v * v / MW, core = ke(W9, A_.V9), byp = ke(Wb, V19e), ram = ke(W2, V0), add = core + byp - ram, push = F * V0 / MW;
/* the two losses are differences of the figures on screen (two decimals), as the learner takes them, so the shown stream adds up:
   14.86 + 11.66 = 26.52 and 9.50 + 2.16 = 11.66. The unrounded wake is 2.155 MW; the referee allows the 0.005 */
const r2 = v => Math.round(v * 100) / 100, wake = r2(r2(add) - r2(push)), heat = r2(r2(fuel) - r2(add));
const th = add / fuel, pr = push / add, ov = push / fuel;
/* one fully expanded jet of m kg/s that makes the cruise thrust at the cruise speed */
const jet = m => { const Vj = V0 + F / m, x = Vj / V0; return { m, Vj, x, eta: 2 / (1 + x), add: 0.5 * m * (Vj * Vj - V0 * V0) / MW, wake: 0.5 * m * (Vj - V0) ** 2 / MW }; };
const flowFor = e => F / (V0 * (2 / e - 2)), diaFor = m => D0 * Math.sqrt(m / W2), flowOf = d => W2 * (d / D0) ** 2;
const bypGain = byp - ke(Wb, V0);   // of the power added, the part in the bypass jet
const one = jet(W2), tj = jet(F / (A_.VTJ - V0));      // all of ESN 011's air as one jet; the same thrust from a turbojet's fast jet
const fanOf = d => ({ d, ...jet(flowOf(d)) });
/* the design task's hand steps start from the figures on screen (one decimal, as the learner has them): 237.2 → 320.9 m/s → 478.5 kg/s → 310.3 cm.
   From unrounded values it is 321.0, 478.3 and 310.3: the same whole centimetre (test/referee.mjs) */
const r1 = v => Math.round(v * 10) / 10, VjGoal = r1(r1(V0) * (2 / A_.GOAL - 1)), mGoal = r1(F / (VjGoal - r1(V0))), dGoal = diaFor(mGoal), bprOf = d => flowOf(d) / Wc - 1, ANS = Math.ceil(dGoal), DD = Math.round(D0);
const steps = A_.STEPS.map(e => ({ e, d: diaFor(flowFor(e)) / 100 }));
/* take-off, standing still: thrust in kN, fuel in kg/s, and the fuel's power in MW */
const TO = { F: R('esn011.takeoff.Fn'), Wf: R('esn011.takeoff.Wf') }; TO.Q = TO.Wf * LHV;
window.C3 = { A: A_, TO, M0, ALT, W2, BPR, Wf, F, LHV, D0, DD, V0, Wc, Wb, W9, V19e, P0, dVp, bprOf, fuel, core, byp, bypGain, ram, add, push, wake, heat, th, pr, ov, rest: fuel - push,
  jet, flowFor, diaFor, flowOf, fanOf, one, tj, moreFuel: 100 * (tj.add / one.add - 1), VjGoal, mGoal, mExact: flowFor(A_.GOAL), dGoal, ANS, saved: 100 * (1 - fanOf(ANS).add / one.add), steps };
})();
