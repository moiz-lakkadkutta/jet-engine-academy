/* b1 · the recipe for fire: what one kilogram of fuel needs and makes, the air it takes, and how a real fire compares with that.
   Inputs: JetRef (esn011.takeoff.*, esn011.cruise.*, esn011.design.cool*, const.LHV) plus the declared assumptions below;
   test/referee.mjs works every result out again by another road. Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  C: 12, H: 1, O: 16,                 // weights of the atoms, rounded; the lesson says so
  X: 12, Y: 23,                       // kerosene as ONE average molecule, C12H23 (NASA CEA thermo.inp, entry Jet-A)
  O2M: 0.233,                         // share of oxygen in the air's mass: dry air as oxygen and nitrogen only (21 % by count)
  O2N: 0.21,                          // the same share by count
  LIMIT: 1.25, FRONT0: 25,            // the design task: the richest front that makes no smoke (made up for this task), and the front's share of the air at the start, %
  HCO: 110.5, HCO2: 393.5, HH2O: 241.8, HFUEL: 303.4   // kJ for each mole made from its elements: CO, CO2, water vapour, kerosene (liquid); NASA CEA. Only for step 10's "about a third less"
};
/* one fuel CxHy: molecules first, then weights; all kilograms are for one kilogram of fuel */
const recipe = (x, y) => { const m = A_.C * x + A_.H * y, n = x + y / 4, wC = A_.C + 2 * A_.O, wH = 2 * A_.H + A_.O, wO = 2 * A_.O, o = n * wO / m;
  return { x, y, m, n, water: y / 2, o, co2: x * wC / m, h2o: y / 2 * wH / m, air: o / A_.O2M, n2: o / A_.O2M - o, far: A_.O2M / o, wC, wH, wO }; };
const K = recipe(A_.X, A_.Y), CH4 = recipe(1, 4);
/* the air that goes into ESN 011's combustor: the core's air, less the cooling air that goes round it */
const COOL = R('esn011.design.coolNGV') + R('esn011.design.coolRotor');
const at = p => { const Wf = R(`esn011.${p}.Wf`), core = R(`esn011.${p}.W2`) / (1 + R(`esn011.${p}.BPR`)), air = core * (1 - COOL), need = Wf * K.air, phi = need / air; return { Wf, core, air, need, phi, used: 100 * phi, left: 100 * (1 - phi), per: air / Wf }; };
const TO = at('takeoff'), CR = at('cruise');
/* step 10: the heat a fixed amount of air gives, against phi = 1. A simple sharing rule for a rich mix: every carbon gets one oxygen atom, then the
   hydrogen, then what is left makes CO into CO2. Lean: all the fuel burns, so the heat goes with phi. Holds up to phi = 2.9, where the carbon runs short */
const heat = phi => { if (phi <= 1) return phi; const O = 2 * K.n / phi, h = Math.min(K.y / 2, O - K.x), c = Math.max(0, O - K.x - K.y / 2), q = (co2, w) => K.x * A_.HCO + co2 * (A_.HCO2 - A_.HCO) + w * A_.HH2O - A_.HFUEL; return phi * q(c, h) / q(K.x, K.y / 2); };
/* the design task: all the fuel in the front, with only part of the air */
const front = pc => TO.phi / (pc / 100), xLim = 100 * TO.phi / A_.LIMIT, ANS = Math.ceil(xLim);
window.B1 = { A: A_, recipe, K, CH4, COOL, TO, CR, LHV: R('const.LHV'), heat, heat2: heat(2), front, xLim, ANS };
})();
