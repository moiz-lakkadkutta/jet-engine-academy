/* ============================================================================
   Jet Engine Academy kit · sim/match.js  (JetMatch)
   "Match the real engine": deck matching against a real engine's published fuel flow
   (docs/designs/engine-deck.md §5). Pure: no DOM. Runs in the browser and in Node.

     JetMatch.score(deck)            -> { mode, comparator, points[4], k, n, rms, complete }
     JetMatch.line(score)            -> "Match 2 / 4 within 2% · RMS 8.9% · incomplete (3 of 4)"
     JetMatch.label(score)           -> "calibrated, RMS 8.9%, incomplete"
     JetMatch.calibrated(deck)       -> true when any cal field is not 0
     JetMatch.GAP                    -> the owner-accepted gap text for ESN 011 against the comparator

   The four points: sea level, Mach 0, ISA, thrust control at 7, 30, 85 and 100 % of the deck's own rated thrust
   (rated.Fn_SLS_N, fixed at freeze time, never changed by calibration). Installation: no cabin bleed, no power
   offtake, as in the ICAO certification test. The deck's cal block is applied as core health modifiers.
   Score: e = (model − target) / target in %; a point is hit when |e| ≤ 2 %. RMS over the solved points.
   A point that does not converge, or breaks a limit, is a miss and is left out of the RMS ("incomplete").
   Out of class (rated thrust more than ±25 % from the comparator's, or bypass ratio more than ±2 from it): the
   targets become fuel flow per unit thrust (TSFC) at the same thrust fractions, "compared per unit thrust".
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../reference/reference.js'), require('./registry.js'), () => require('../../simulator/core/engine-sim.js'));
  else root.JetMatch = factory(root.JetRef, root.JetSimRegistry, () => root.EngineSim);
})(typeof self !== 'undefined' ? self : this, function (Ref, Reg, getSim) {
  'use strict';
  const FRACS = Object.freeze([7, 30, 85, 100]);
  const HIT_PCT = 2, CLASS_THRUST = 0.25, CLASS_BPR = 2;
  const COMP = 'genx_1b67_p2';
  const OP = Object.freeze({ alt_m: 0, mach: 0, dT_K: 0 });
  const INSTALL = 'Sea level, static, ISA. No cabin bleed and no power offtake, as in the ICAO certification test.';
  const GAP = 'Known gap, accepted by the owner on 12 December 2026. The 7% point has no solution: the core\'s generic compressor maps do not reach ground idle. ' +
    'At 30% the best calibration inside physical ranges still burns about 15% too much fuel, because generic maps scaled from the take-off design point lose more efficiency at part power than the real engine\'s measured maps. ' +
    'The best reachable score is 2 / 4 within 2%, RMS 8.9% over the three solved points.';

  let COMPARATOR = null;
  function comparator() {
    if (!COMPARATOR) {
      const g = k => Ref.get(`${COMP}.${k}`), Wf = {};
      for (const f of FRACS) Wf[f] = g(`sls.Wf_${f}`);
      COMPARATOR = Object.freeze({ id: COMP, name: 'GEnx-1B67/P2', source: 'ICAO Aircraft Engine Emissions Databank, Issue 32B, UID 07P27GE233',
        ratedN: g('sls.Fn_rated') * 1e3, BPR: g('sls.BPR'), Wf: Object.freeze(Wf) });
    }
    return COMPARATOR;
  }
  const inClass = (deck, c) => Math.abs(deck.rated.Fn_SLS_N / c.ratedN - 1) <= CLASS_THRUST && Math.abs(deck.design.BPR - c.BPR) <= CLASS_BPR;

  /* opts.engine: an engine already designed from this deck's design block (calibration does not change it) */
  function score(deck, opts) {
    const c = comparator(), mode = inClass(deck, c) ? 'fuel' : 'perThrust';
    const eng = (opts && opts.engine) || getSim().design(Reg.deckToSpec(deck)), health = Reg.deckHealth(deck);
    const points = FRACS.map(f => {
      const Fn = deck.rated.Fn_SLS_N * f / 100, target = mode === 'fuel' ? c.Wf[f] : c.Wf[f] / (c.ratedN * f / 100) * 1e6;
      let r; try { r = eng.run(Object.assign({}, OP, { health, control: { mode: 'Fn', value: Fn } })); } catch (e) { r = { converged: false, error: e.message }; }
      if (!r || !r.converged) return { frac: f, Fn, target, status: 'nosolve', why: 'no solution', error: r && r.error || null };
      const model = mode === 'fuel' ? r.Wf_kgps : r.TSFC_mgNs;
      const over = (r.limits || []).find(l => l.violated);
      if (over) return { frac: f, Fn: r.Fn_N, target, model, status: 'limit', why: over.label, limit: over.id };
      const err = (model / target - 1) * 100;
      return { frac: f, Fn: r.Fn_N, target, model, err, status: Math.abs(err) <= HIT_PCT ? 'hit' : 'miss' };
    });
    const solved = points.filter(p => p.err != null);
    return { mode, comparator: c, points, k: points.filter(p => p.status === 'hit').length, n: solved.length,
      rms: solved.length ? Math.sqrt(solved.reduce((a, p) => a + p.err * p.err, 0) / solved.length) : null,
      complete: solved.length === FRACS.length };
  }
  const pct = x => x == null ? '–' : `${x.toFixed(1)}%`;
  const line = s => `Match ${s.k} / ${FRACS.length} within ${HIT_PCT}% · RMS ${pct(s.rms)}` + (s.complete ? '' : ` · incomplete (${s.n} of ${FRACS.length})`);
  const label = s => `calibrated, RMS ${pct(s.rms)}` + (s.complete ? '' : ', incomplete');
  const calibrated = deck => Object.keys(deck.cal || {}).some(k => deck.cal[k] !== 0);

  return Object.freeze({ FRACS, HIT_PCT, INSTALL, GAP, comparator, score, line, label, calibrated });
});
