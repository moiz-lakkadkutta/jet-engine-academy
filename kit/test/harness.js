/* ============================================================================
   Jet Engine Academy kit · test/harness.js  (JetTest)
   The one self-test harness for pages and models. Same shape everywhere, so a CI
   script or a person in the console reads every page the same way:
     const t = JetTest.suite('Combustion page');
     t.near('flame T at phi 1 (K)', got, 2230, 40);         // absolute tolerance
     t.rel('thrust at take-off', F, 300e3, 0.01);             // relative tolerance
     t.ok('rail renders', !!document.querySelector('#rail'));
     t.skip('text size', 'needs a layout engine');
     const r = t.done();   // { name, passed, failed, skipped, pass:[], fail:[], skip:[] }
   Pages expose their suite as window.__jet.selfTest() (tree convention) so one script
   can test every built page. Works in Node and the browser. No dependencies.
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fmt = v => typeof v === 'number' ? (+v).toPrecision(6) : String(v);
  function suite(name) {
    const pass = [], fail = [], skip = [];
    const rec = (good, label) => (good ? pass : fail).push(label);
    const t = {
      ok(label, cond, why = '') { rec(!!cond, label + (cond || !why ? '' : ' (' + why + ')')); return !!cond; },
      near(label, got, want, tol) { const e = Math.abs(got - want), g = e <= tol; rec(g, `${label}: ${fmt(got)} vs ${fmt(want)}${g ? '' : ' (off by ' + fmt(e) + ', limit ' + fmt(tol) + ')'}`); return g; },
      rel(label, got, want, tol) { const e = Math.abs(got / want - 1), g = e <= tol; rec(g, `${label}: ${fmt(got)} vs ${fmt(want)}${g ? '' : ' (' + (e * 100).toFixed(3) + ' %, limit ' + (tol * 100).toFixed(3) + ' %)'}`); return g; },
      throws(label, fn) { try { fn(); rec(false, label + ' (did not throw)'); return false; } catch (e) { rec(true, label); return true; } },
      skip(label, why = '') { skip.push(label + (why ? ' (' + why + ')' : '')); },
      async check(label, fn) { try { const v = await fn(); rec(v !== false, label); } catch (e) { rec(false, label + ' (threw ' + e.message + ')'); } },
      done(verbose) {
        const r = { name, passed: pass.length, failed: fail.length, skipped: skip.length, pass, fail, skip };
        if (verbose) {
          const log = typeof console !== 'undefined' ? console.log : () => {};
          pass.forEach(x => log('  ok   ' + x)); fail.forEach(x => log('  FAIL ' + x)); skip.forEach(x => log('  skip ' + x));
          log(`${name}: ${r.passed} passed, ${r.failed} failed, ${r.skipped} skipped`);
        }
        return r;
      }
    };
    return t;
  }
  return Object.freeze({ suite });
});
