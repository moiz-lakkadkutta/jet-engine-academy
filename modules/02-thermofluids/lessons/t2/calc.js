/* t2 · the numbers for the second law, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js). Used by lesson.js (Watch), pics/*.js and index.html (Do).
   Two conditions: cruise for the energy bill (thrust does work only when the aircraft moves), take-off for the fan (still
   air at 288.15 K, the fan's design point). */
(function () {
'use strict';
const LP = window.LP, R_ = LP.ref;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  TSL: 288.15, LAPSE: 0.0065,        // International Standard Atmosphere: sea level, and the fall per metre below 11 km
  TEA: 353.15, ROOM: 293.15, QTEA: 1000,   // a cup of tea at 80 °C in a room at 20 °C; one kilojoule of heat moves
  TEXH: 800, TOUT: 288.15            // Do only: a ground gas turbine's exhaust, and the outside air at 15 °C
};
const K0 = 273.15;                   // 0 °C in kelvin (a definition)
const cp = R_('const.cp_cold'), R = R_('const.R'), g = R_('const.gamma_cold'), cph = R_('const.cp_hot');
/* the bill at cruise */
const Tc = A_.TSL - A_.LAPSE * R_('esn011.cruise.alt');          // K: outside air at 35,000 ft (static, station 0)
const V = R_('esn011.cruise.M') * Math.sqrt(g * R * Tc);          // m/s: the flight speed
const fuel = R_('esn011.cruise.Wf') * R_('const.LHV');            // MW: kg/s × MJ/kg
const thrust = R_('esn011.cruise.Fn') * V / 1000;                 // MW: kN × m/s ÷ 1,000
const rest = fuel - thrust;                                       // MW: still energy, but not thrust
/* the ceiling: heat taken in at T4, the average gas temperature at the turbine inlet, given up at no less than the outside air */
const Th = R_('esn011.cruise.T4');
const ceil = 1 - Tc / Th, Sin = fuel * 1000 / Th;                 // share; kW/K of entropy that comes in with the heat
const least = fuel * Tc / Th, most = fuel - least;                // MW: the heat that must leave; the most work
const other = rest - least;                                       // MW: the wake, the still-hot exhaust, and the entropy the engine makes itself
/* the tea */
const sTea = A_.QTEA / A_.TEA, sRoom = A_.QTEA / A_.ROOM, sMade = sRoom - sTea;   // J/K
/* the fan at take-off, bypass side: from still air, pressure ratio FPR, polytropic efficiency eFan */
const T1 = A_.TSL, FPR = R_('esn011.takeoff.FPR'), eFan = R_('esn011.design.eFan');
const T2 = Math.round(T1 * Math.pow(FPR, R / cp / eFan) * 100) / 100;   // K, as printed for the learner (0.01 K)
const T2p = T1 * Math.pow(FPR, R / cp);                           // K: a perfect fan (no entropy made)
const sWarm = cp * Math.log(T2 / T1), sSqueeze = R * Math.log(FPR), ds = sWarm - sSqueeze;   // J/(kg·K)
const BPR = R_('esn011.takeoff.BPR'), mb = R_('esn011.takeoff.W2') * BPR / (1 + BPR);        // kg/s round the core
const lostKg = T1 * ds / 1000, lost = lostKg * mb / 1000;         // kJ/kg; MW: outside temperature × entropy made
const fanMW = mb * cp * (T2 - T1) / 1e6;                          // MW: the fan's work on the bypass air
/* HI: the top of the thermometers’ scale in the perfect-fan picture, K */
/* the design task: a perfect engine whose boiler sits at one temperature Tb, fed by gas cooled from TEXH to Tb */
const caught = Tb => cph * (A_.TEXH - Tb) / 1000, share = Tb => 1 - A_.TOUT / Tb, won = Tb => caught(Tb) * share(Tb);   // kJ/kg; –; kJ/kg
const Topt = Math.sqrt(A_.TEXH * A_.TOUT), STEP = 10, Tbest = Math.round(Topt / STEP) * STEP;
const all = cph * (A_.TEXH - A_.TOUT) / 1000;                     // kJ/kg: every bit of heat above the outside air
const wMany = cph * ((A_.TEXH - A_.TOUT) - A_.TOUT * Math.log(A_.TEXH / A_.TOUT)) / 1000;    // kJ/kg: endless perfect boilers, each a little cooler
/* the design task's hand check, at a boiler of v K: the right heat and work, their tolerances, and what each named wrong
   method gives. At some temperatures a wrong method gives the right number (544, 400, 576 K…): clash() finds them, with half a
   tolerance to spare, and handAt() moves the check to the nearest boiler 20, 40… K away where none does. test/hand.mjs sweeps them. */
const handBoiler = v => { const c = caught(v), w = won(v), TX = A_.TEXH, TO = A_.TOUT; return { v,
  heat: { v: c, tol: Math.max(c * 0.006, 0.06), wrong: { joules: c * 1000, boiler: cph * v / 1000, outside: cph * (v - TO) / 1000, all: cph * (TX - TO) / 1000, coldcp: cp * (TX - v) / 1000, fall: TX - v } },
  work: { v: w, tol: Math.max(w * 0.015, 0.1), wrong: { rejected: c - w, exhaust: c * (1 - TO / TX), celsius: c * (1 - (TO - K0) / (v - K0)), percent: 100 * share(v), share: share(v), joules: w * 1000, coldside: c * (v / TO - 1) } } }; };
const clash = v => { const h = handBoiler(v); return [h.heat, h.work].some(q => Object.values(q.wrong).some(x => Math.abs(x - q.v) <= 1.5 * q.tol || Math.abs(+x.toPrecision(3) - q.v) <= q.tol)); };
const LOW = A_.TOUT + 10, HIGH = A_.TEXH - 10;                    // K: a prediction must lie between these
const handAt = v => { for (let d = 0; d <= 200; d += 20) for (const x of d ? [v + d, v - d] : [v]) if (x > LOW && x < HIGH && !clash(x)) return x; return v; };
/* the worked line of Watch step 11: round numbers for an example gas (not ESN 011): 10 % hotter, 1.3 times the pressure */
const EX = { cp: 1000, R: 287, tr: 1.1, pr: 1.3 }; EX.a = EX.cp * Math.log(EX.tr); EX.b = EX.R * Math.log(EX.pr); EX.v = EX.a - EX.b;
window.T2 = { A: A_, EX, HI: 340, K0, cp, R, cph, Tc, TcC: Tc - K0, V, fuel, thrust, rest, Th, ceil, ceilPc: 100 * ceil, Sin, least, most, other, sharePc: 100 * thrust / fuel,
  sTea, sRoom, sMade, T1, T2, T2p, extra: T2 - T2p, rise: T2 - T1, FPR, sWarm, sSqueeze, ds, mb, lostKg, lost, fanMW, extraMW: mb * cp * (T2 - T2p) / 1e6, lostPc: 100 * lost / fanMW,
  caught, share, won, Topt, STEP, Tbest, wBest: won(Tbest), all, wMany, handBoiler, clash, handAt, LOW, HIGH };
})();
