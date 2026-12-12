/* ============================================================================
   Jet Engine Academy kit · sim/deck-migrate.js  (JetDeckMigrate)
   One function per engine-deck version step, each tested (kit/sim/test/deck.test.js). kit/sim/deck.js calls
   migrate() when a deck's `v` is older than CURRENT, then loads it with a one-line notice naming the fields that
   got default values.

   Versions
     0  the pre-release draft of the deck (docs/designs/engine-deck.md before the calibration step was added):
        `design` and `rated` only, no `cal` block.
     1  the pilot format: { v: 1, arch: 'turbofan2s', esn, name, design: {...}, rated: { Fn_SLS_N },
        cal: { dEffFan, dBleedHPT, dPburner, dFlowFan, dAreaBypass } }.

   A step takes a hardened (null-prototype) object at version n and returns { deck, defaulted } at version n + 1,
   where `defaulted` lists the field ids (block.key) the step filled with defaults. It never reads the page,
   storage or the core, and never throws on a well-formed deck of its version; deck.js range-checks the result.
   Browser: window.JetDeckMigrate. Node: require('kit/sim/deck-migrate.js').
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetDeckMigrate = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const CURRENT = 1;
  const copy = o => { const c = Object.create(null); for (const k of Object.keys(o)) c[k] = o[k]; return c; };
  const STEPS = Object.freeze({
    /* 0 -> 1: the cal block arrives, uncalibrated (every modifier 0) */
    0(d) {
      const out = copy(d); out.v = 1;
      const cal = Object.create(null); cal.dEffFan = 0; cal.dBleedHPT = 0; cal.dPburner = 0; cal.dFlowFan = 0; cal.dAreaBypass = 0;
      out.cal = cal;
      return { deck: out, defaulted: ['cal.dEffFan', 'cal.dBleedHPT', 'cal.dPburner', 'cal.dFlowFan', 'cal.dAreaBypass'] };
    }
  });
  /* runs every step from deck.v up to CURRENT; { deck, defaulted } (defaulted: all steps' fields, in order) */
  function migrate(deck) {
    let d = deck, defaulted = [];
    if (!Number.isInteger(d.v) || d.v < 0 || d.v > CURRENT) throw new Error(`No migration from version ${d.v}.`);
    while (d.v < CURRENT) {
      const step = STEPS[d.v];
      if (!step) throw new Error(`No migration step from version ${d.v}.`);
      const r = step(d);
      if (r.deck.v !== d.v + 1) throw new Error(`Migration step ${d.v} did not produce version ${d.v + 1}.`);
      d = r.deck; defaulted = defaulted.concat(r.defaulted);
    }
    return { deck: d, defaulted };
  }
  return Object.freeze({ CURRENT, STEPS, migrate });
});
