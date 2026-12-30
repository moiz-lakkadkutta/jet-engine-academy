/* t5 · the numbers for a line drawn around a bucket, a hose nozzle and ESN 011, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs holds them against the engine model
   (knowledge-tree/src/physics-model.js). Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R_ = LP.ref, D = Math.PI / 180;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  FAN: 260.13, CORE: 46.50,          // kN: the push of ESN 011's fan jet and core jet at take-off, from the course engine model (perf.byp.gross, perf.core.gross). Neither nozzle is choked there, so each is kilograms each second times speed
  KE: 45.42,                         // MW: the power that leaves as speed in both jets, course engine model (perf.jetKE)
  DTREAL: 56.8,                      // K: the average warming in the course engine model, where hot air takes more heat per degree (test/referee.mjs)
  MW_: 10, VW: 40,                   // kg/s and m/s: the water jet on the buckets
  DH: 0.065, DN: 0.025, VN: 30, RHO: 1000,   // the fire hose: inner diameters in m, speed out in m/s, water in kg/m³
  TURN: 130,                         // degrees: how far the vanes turn the fan air in the Watch
  NEED: 90,                          // kN: the backward pull asked for in the Do; not a requirement from anywhere
  NASAFAN: 0.54, NASAALL: 0.31       // NASA/TM-2000-210300, p. 21: conventional cascade reverser on a model engine of bypass ratio 9
};
const cp = R_('const.cp_cold'), LHV = R_('const.LHV'), W = R_('esn011.takeoff.W2'), BPR = R_('esn011.takeoff.BPR'), Wf = R_('esn011.takeoff.Wf'), Fn = R_('esn011.takeoff.Fn');
/* kilograms */
const Wc = W / (1 + BPR), Wb = W - Wc, Wout = Wc + Wf, Wall = W + Wf;
/* the water jet: turned by deg, straight on = 0 */
const turn = (m, V, deg) => m * V * (1 - Math.cos(deg * D)), flat = turn(A_.MW_, A_.VW, 90), back = turn(A_.MW_, A_.VW, 180);
/* the hose nozzle: loss-free, so its pressure follows from the speeds (t4) */
const area = d => Math.PI * d * d / 4, A1 = area(A_.DH), A2 = area(A_.DN), mH = A_.RHO * A2 * A_.VN, V1 = mH / A_.RHO / A1, pH = A_.RHO * (A_.VN ** 2 - V1 ** 2) / 2;   // m², kg/s, m/s, Pa above the outside air
const push1 = pH * A1, mom = mH * (A_.VN - V1), hold = push1 - mom;                  // N
/* ESN 011 on the test stand, kN; forward is plus. The air it takes in starts at rest */
const net = deg => A_.FAN * Math.cos(deg * D) + A_.CORE, seen = net(A_.TURN);
/* energy, MW and K */
const fuel = Wf * LHV, warm = fuel - A_.KE, dT = warm * 1e6 / (Wall * cp);
/* the design task: the smallest whole degree that pulls back with NEED */
const pull = deg => -net(deg), wantFan = A_.NEED + A_.CORE, cosNeed = -wantFan / A_.FAN, exact = Math.acos(cosNeed) / D, best = Math.ceil(exact);
const slip = c => Math.ceil(Math.acos(c) / D);
window.T5 = { A: A_, D, cp, LHV, W, BPR, Wf, Fn, Wc, Wb, Wout, Wall, turn, flat, back, area, A1, A2, mH, V1, pH, pHk: pH / 1000, push1, mom, hold, net, seen, fuel, warm, dT, dTnoKE: fuel * 1e6 / (Wall * cp), dTcore: warm * 1e6 / (Wout * cp),
  pull, wantFan, cosNeed, exact, best, slips: { core0: slip(-A_.NEED / A_.FAN), corePlus: slip(-(A_.NEED - A_.CORE) / A_.FAN), whole: slip(-A_.NEED / (A_.FAN + A_.CORE)), twoFig: slip(-0.53) },
  fanShare: A_.FAN / (A_.FAN + A_.CORE), nasaHere: (A_.NASAFAN * A_.FAN - A_.CORE) / (A_.FAN + A_.CORE) };
})();
