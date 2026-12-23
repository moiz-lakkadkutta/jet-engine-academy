/* c4 · fuel for each unit of thrust (TSFC), thrust for each kilogram of air (specific thrust) and the trade between them,
   computed the way the learner computes them, at ESN 011's cruise point.
   Inputs: JetRef (esn011.cruise.*, esn011.takeoff.*, const.*) plus the declared assumptions below; test/referee.mjs checks
   every result against the course engine model and pins ETA_TH to it.
   Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  ENGINES: 2, HOURS: 8,               // the flight: a twin, 8 hours at cruise; climb and descent are not counted
  SH: 3600,                           // seconds in an hour
  ETA_TH: 0.44,                       // ESN 011's thermal efficiency at cruise: the engine model's perf.etaThermal, 0.4397 (not in JetRef: c4-KCR-1)
  FS_FAST: 500,                       // N for each kg/s: a fighter-class engine with little bypass air, at the same cruise point. An example, not a named engine
  LIMIT: 34,                          // t, the design task: the most cruise fuel the airline allows for the flight
  V9: 429, V19: 329,                  // m/s, ESN 011's two jets at cruise, from the course engine model (perf.V9e, perf.V19e); only on the unit page, pinned by test/referee.mjs
  S_LO: 40, S_HI: 160,                // the design task's slider, N for each kg/s
  T_SL: 288.15, LAPSE: 0.0065         // the International Standard Atmosphere, troposphere (ISO 2533)
  /* the simple model (trade curve and design task): ONE jet of all the engine's air that expands fully, the fuel's mass
     ignored, thermal efficiency held at ETA_TH. The jet then leaves V0 + Fs, so propulsive efficiency = 2/(2 + Fs/V0).
     Fan size: air flow for each square metre of fan stays ESN 011's cruise value. */
};
const M0 = R('esn011.cruise.M'), ALT = R('esn011.cruise.alt'), F = R('esn011.cruise.Fn'), Wf = R('esn011.cruise.Wf'), W2 = R('esn011.cruise.W2'), D = R('esn011.design.fanD'), LHV = R('const.LHV');
const FTO = R('esn011.takeoff.Fn'), WfTO = R('esn011.takeoff.Wf'), W2TO = R('esn011.takeoff.W2');
const V0 = M0 * Math.sqrt(R('const.gamma_cold') * R('const.R') * (A_.T_SL - A_.LAPSE * ALT));   // m/s
const LB = A_.SH * 9.80665 / 1e6;     // lb/(lbf·h) for each g/(kN·s): the pounds cancel, standard gravity stays
const tsfc = 1000 * Wf / F, tsfcTO = 1000 * WfTO / FTO, fs = 1000 * F / W2;   // g/(kN·s); N for each kg/s
const sec = A_.HOURS * A_.SH, trip = c => c * F * A_.ENGINES * sec / 1e6;     // tonnes, from a TSFC
/* the efficiencies: overall = thrust power ÷ fuel power. m/s ÷ MJ/kg comes out in g/(kN·s) */
const fuelMW = Wf * LHV, thrustMW = F * V0 / 1000, etaO = thrustMW / fuelMW;
/* the simple model at a specific thrust x */
const one = (x, V = V0) => { const p = 2 / (2 + x / V), o = A_.ETA_TH * p, c = V / (o * LHV), w = 1000 * F / x; return { x, p, o, c, w, t: trip(c), d: D * Math.sqrt(w / W2) }; };
const HERE = one(fs), FAST = one(A_.FS_FAST);
/* the design task: the highest whole specific thrust whose flight stays within LIMIT. It is worked from the values its brief prints
   (VT: the flight speed to one decimal; F and LHV print in full), so a check the learner makes by hand agrees with the page */
const VT = +V0.toFixed(1), task = x => one(x, VT), cLim = A_.LIMIT * 1e6 / (A_.ENGINES * F * sec), pLim = VT / (A_.ETA_TH * LHV * cLim), xLim = VT * (2 / pLim - 2), ANS = Math.floor(xLim);
const taskReal = x => task(x).t * tsfc / HERE.c;   // the same flight with ESN 011's real gap over the simple model (two jets, not one)
window.C4 = { A: A_, V9: A_.V9, V19: A_.V19, M0, ALT, F, Wf, W2, D, LHV, FTO, WfTO, W2TO, V0, LB, tsfc, tsfcTO, fs, fsTO: 1000 * FTO / W2TO, tsfcLb: tsfc * LB, tsfcTOLb: tsfcTO * LB, sec, trip, t: trip(tsfc), tph: trip(tsfc) / A_.HOURS, save: 10 * trip(tsfc),
  fuelMW, thrustMW, etaO, one, HERE, FAST, VT, task, taskReal, cLim, pLim, xLim, ANS };
})();
