/* Jet Engine Academy, module 03: "Freeze your cycle" (engine deck export).
   Turns the learner's design (a CYC.design result) into the deck fields of kit/sim/deck.js. The deck is designed at
   take-off (sea level, static, ISA), so the frozen cycle is first flown to its own take-off rating on this module's
   model, then its take-off state is written. Pure: no DOM. Runs in the browser and in Node. */
var FREEZE = (function () {
  'use strict';
  var STD = { W: 1060, N1: 2600, N2: 10500, coolNGV: 0.105, coolRotor: 0.095 };   /* ESN 011 take-off (JetRef) */
  function fields(CYC, d) {
    if (!d || d.bad === 'core' || d.bad === 'nofuel') return { ok: false, why: 'This cycle does not run, so it cannot be frozen. Fix the red warning first.' };
    if (d.mixed) return { ok: false, why: 'This cycle has a mixed exhaust. The Engine Lab takes separate-flow turbofans; open it in the Workbench instead.' };
    var T4 = CYC.T4lim(d, 'to');
    var to = CYC.offDesign(d, 0, 0, T4, {});
    if (!to || to.bad) return { ok: false, why: 'This cycle does not reach a take-off rating on the model, so it cannot be frozen.' };
    var c = d.c, cool = c.cool || 0, k = Math.sqrt(STD.W / to.W);       /* same blade tip speed as ESN 011 */
    var rootFrac = 0.6909, PRboost = to.LPR / (1 + rootFrac * (to.FPR - 1));
    return { ok: true, takeoff: { Fn_N: to.F, T4_K: T4, W_kgps: to.W }, design: {
      W_kgps: to.W, BPR: to.BPR, FPR: to.FPR, fanRootPRfrac: rootFrac, PRbooster: PRboost, OPR: to.OPR, T4_K: T4,
      N1_rpm: STD.N1 * k, N2_rpm: STD.N2 * k,
      effFan: c.ep_f, effLPC: c.ep_b, effHPC: c.ep_c, effHPT: c.ep_ht, effLPT: c.ep_lt,
      recInlet: 1, dPburner: 1 - c.pi_b, etaBurner: c.eta_b, dPbypass: 1 - c.pi_byp, dPjetpipe: 1 - c.pi_jp,
      bleedCool_NGV: cool * STD.coolNGV / (STD.coolNGV + STD.coolRotor), bleedCool_HPT: cool * STD.coolRotor / (STD.coolNGV + STD.coolRotor),
      mechHP: c.eta_m, mechLP: c.eta_m
    } };
  }
  return { fields: fields };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FREEZE;
