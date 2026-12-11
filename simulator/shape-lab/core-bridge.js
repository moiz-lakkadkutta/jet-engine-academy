/* Shape Lab <-> whole-engine core bridge.
   Turns the shape lab's component designs into the simulator core's cards (simulator/core/API.md, section 7),
   solves the whole engine with the core, and returns one result shape the UI reads.
   If the core is not loaded (or throws), it falls back to physics.js engineFromCards over cycle-fallback.js.
   UMD: window.ShapeLabBridge / require('./core-bridge.js').  Self-test: node core-bridge.js */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    let Core = null; try { Core = require('../core/engine-sim.js'); } catch (e) { /* core not on disk: fallback only */ }
    module.exports = factory(require('./physics.js'), Core);
  } else root.ShapeLabBridge = factory(root.ShapeLabPhysics, root.EngineSim || null);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (P, Core) {
  'use strict';

  /* which core preset an architecture starts from */
  function basePreset(a) {
    const bpr = a.bypassRatio || 0;
    if (bpr <= 0.01) return (a.afterburner ? 'turbojetAB' : 'simpleTurbojet');
    if (a.mixedExhaust) return 'lowBypassAB';
    if (a.gearedFan) return 'ultraHighBypassGeared';
    return 'highBypassTurbofan';
  }

  /* shape-lab cards -> core cards (plain JSON, the fields the core thread agreed) */
  function coreCards(cards) {
    const a = cards.architecture, out = [];
    out.push({ kind: 'architecture', spools: a.spools, bypassRatio: a.bypassRatio, mixed: !!a.mixedExhaust, gearRatio: a.gearedFan ? a.gearRatio : 1 });
    const comp = (c, kind) => c && out.push({ kind, spool: c.spool, stages: c.stages, PR: c.PR, etaPoly: c.etaPoly, stallMargin: c.stallMargin != null ? Math.max(0.02, c.stallMargin / 100) : undefined, tipSpeed: c.Utip, bladeCount: c.bladeCount });
    if (a.bypassRatio > 0.01) { comp(cards.fan, 'fan'); if (cards.booster && cards.booster.PR > 1.001) comp(cards.booster, 'lpc'); }
    comp(cards.hpc, 'hpc');
    if (cards.hpt) out.push({ kind: 'hpt', spool: 'HP', stages: cards.hpt.stages, etaPoly: cards.hpt.etaPoly });
    if (cards.lpt) out.push({ kind: 'lpt', spool: 'LP', stages: cards.lpt.stages, etaPoly: cards.lpt.etaPoly });
    if (cards.inlet) out.push({ kind: 'inlet', pressureRecovery: cards.inlet.pressureRecovery });
    if (cards.combustor) out.push({ kind: 'combustor', etaB: cards.combustor.etaB, dPoP: cards.combustor.dPoP, patternFactor: cards.combustor.patternFactor });
    const nz = cards.nozzle && (cards.nozzle.core || cards.nozzle.mixed || cards.nozzle);
    if (nz && nz.kind === 'nozzle') {
      const chev = nz.design && nz.design.chevrons && nz.design.chevrons.count > 0;
      out.push({ kind: 'nozzle', type: chev ? 'chevron' : (nz.type === 'cd' || nz.type === 'CD' ? 'CD' : 'convergent'), Ae_At: nz.Ae_At, Cv: nz.Cv });
    }
    return out;
  }

  function specFor(arch, cards) {
    const a = cards.architecture, cy = cards.cycle;
    let spec = JSON.parse(JSON.stringify(Core.presets[basePreset(Object.assign({}, a, { afterburner: arch.afterburner }))]));
    spec = Core.applyCards(spec, coreCards(cards));
    spec.design = { alt_m: 0, mach: 0, dT_K: 0, W_kgps: cy.W2, Fn_N: null };
    spec.burner.T4_K = cy.T4;
    if (spec.limits) spec.limits.T4_K = Math.max(spec.limits.T4_K || 0, cy.T4 + 1);
    if (a.bypassRatio > 0.01) spec.BPR = a.bypassRatio;
    if (cy.N1 && spec.fan) spec.fan.N_rpm = cy.N1;
    if (cy.N2 && spec.hpc) spec.hpc.N_rpm = cy.N2;
    return spec;
  }

  const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;

  /* evaluate a whole architecture at a flight condition. flight = { alt_m, mach, dT_K } */
  const GUESS = 'design'; // start every solve from the design point (see op below)
  function evaluate(arch, flight, opts) {
    flight = Object.assign({ alt_m: 0, mach: 0, dT_K: 0 }, flight || {});
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    /* physics.js names the flight fields alt / M / dT; the bridge's callers use alt_m / mach / dT_K.
       Optional flight.throttle (0..1) goes to the core as its power-lever (PLA) control. The design-point fallback
       cycle cannot part-throttle frozen cards, so `local` always runs at the rating (out.throttleApplied says which). */
    const thr = flight.throttle != null && flight.throttle < 0.999 ? Math.max(0, flight.throttle) : null;
    const lf = { alt: flight.alt_m, M: flight.mach, dT: flight.dT_K || 0 };
    const local = P.engine(arch, lf);               // component physics + fallback cycle (always computed: it owns the per-part detail)
    const out = { source: 'fallback', local, cards: local.cards || null };
    /* the core is sized at sea-level-static take-off, so it gets the take-off cards; local keeps the flight-condition detail */
    const atSLS = !(flight.alt_m > 0.5) && !(flight.mach > 0.005) && !flight.dT_K && thr == null;
    const cards = atSLS ? (local.cards || P.buildCards(arch, lf)) : (P.engine(arch, { alt: 0, M: 0, dT: 0 }).cards || P.buildCards(arch, { alt: 0, M: 0, dT: 0 }));
    if (Core && !(opts && opts.forceFallback)) {
      try {
        const spec = specFor(arch, cards);
        const sls = flight.alt_m < 1 && flight.mach < 0.01 && !flight.dT_K;
        const op = { alt_m: flight.alt_m, mach: Math.max(flight.mach, 1e-6), dT_K: flight.dT_K || 0, control: thr != null ? { mode: 'PLA', value: thr } : sls ? { mode: 'T4', value: spec.burner.T4_K } : { mode: 'rating' },
          /* start every solve from the design point: the same design must always give the same answer, whatever was solved before */
          guess: GUESS };
        let r, rematch = null;
        try { r = Core.solve(spec, op); }
        catch (e) {
          // A mixed-exhaust engine only runs if bypass and core gas meet the mixer at the same static pressure.
          // The core sizes at fixed bypass ratio, so rematch it (as a designer would) and tell the learner.
          if (!/Mixer/i.test(e.message || '') || !(spec.BPR > 0)) throw e;
          const b0 = spec.BPR, ok = b => { try { const q = Object.assign({}, spec, { BPR: b }); return Core.solve(q, op); } catch (_) { return null; } };
          let lo = b0, hi = b0, rh = null;
          for (let k = 0; k < 8 && !rh; k++) { hi = hi * 1.35 + 0.05; rh = ok(hi); }
          if (!rh) throw e;
          for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2, rm = ok(m); if (rm) { hi = m; rh = rm; } else lo = m; }
          spec.BPR = hi; r = rh; rematch = { from: b0, to: hi };
        }
        if (rematch) out.rematch = rematch;
        out.throttleApplied = thr != null;
        if (r && r.converged && num(r.Fn_N) != null) {
          const st = r.stations || {}, T = k => st[k] ? st[k].Tt : null;
          Object.assign(out, {
            source: 'core', coreVersion: Core.version, feasible: r.Fn_N > 0, why: r.Fn_N > 0 ? null : 'The engine makes no net thrust at this condition.',
            thrust_N: r.Fn_N, fuelFlow_kgps: r.Wf_kgps, TSFC_gkNs: r.TSFC_mgNs, TSFC_lbmlbfh: r.TSFC_lbmlbfh, specificThrust: r.specificThrust,
            OPR: r.OPR, BPR: r.BPR, W2: r.W2_kgps, T3: T('3'), T4: T('4'), T45: T('45'), EGT: T('5') || T('45'),
            etaThermal: r.etaThermal, etaPropulsive: r.etaPropulsive, etaOverall: r.etaOverall,
            limits: r.limits || [], spools: r.spools, stations: st, geometry: r.geometry || null, diagram: r.diagram || null,
            warnings: (rematch ? [{ level: 'warn', from: 'bridge', message: `Mixer rematched: at bypass ratio ${rematch.from.toFixed(2)} the bypass air would arrive weaker than the core gas and flow backwards, so the bypass ratio was raised to ${rematch.to.toFixed(2)}. Raise the fan pressure ratio to keep your bypass ratio.` }] : []).concat(r.warnings || []).map(w => ({ level: w.level || 'warn', message: w.message, from: 'core' })).concat((spec.cardNotes || []).map(m => ({ level: 'info', message: m, from: 'core' }))),
            model: { name: 'Whole-engine core v' + Core.version + ' (matched off-design, validated against NASA pyCycle)', assumptions: (Core.ACCURACY && Core.ACCURACY.models) || [] }
          });
        } else out.coreError = (r && r.error) || 'Core did not converge';
      } catch (e) { out.coreError = (e && e.message) || String(e); }
    }
    if (out.source === 'fallback') {
      Object.assign(out, {
        feasible: local.feasible, why: local.why, thrust_N: local.thrust_N, fuelFlow_kgps: local.fuelFlow_kgps,
        TSFC_gkNs: local.TSFC_gkNs != null ? local.TSFC_gkNs : (local.TSFC != null ? local.TSFC * 1e6 : null), TSFC_lbmlbfh: local.TSFC_lbmlbfh,
        specificThrust: local.specificThrust, OPR: local.OPR, BPR: arch.bypassRatio, T3: local.T3, T4: local.T4, T45: local.T45, EGT: local.EGT,
        stations: local.stations, limits: [], warnings: (local.warnings || []).map(w => typeof w === 'string' ? { level: 'warn', message: w, from: 'lab' } : w),
        model: local.model
      });
      if (out.coreError) out.warnings.push({ level: 'info', message: 'Whole-engine core unavailable for this design (' + out.coreError + '); using the simpler built-in cycle.', from: 'bridge' });
    }
    // component-level warnings from the lab always ride along
    if (out.source === 'core') for (const w of (local.warnings || [])) out.warnings.push(typeof w === 'string' ? { level: 'warn', message: w, from: 'lab' } : w);
    out.ms = (typeof performance !== 'undefined' ? performance : Date).now() - t0;
    return out;
  }

  function selfTest() {
    let pass = 0, fail = 0;
    const ck = (name, v, lo, hi) => { const ok = typeof v === 'number' ? v >= lo && v <= hi : !!v; ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(62) + ' ' + (typeof v === 'number' ? v.toPrecision(5) : v) + (typeof v === 'number' ? `  [${lo}, ${hi}]` : '')); };
    console.log('core loaded:', !!Core, Core ? Core.version : '');
    const ids = ['high-bypass-airliner', 'geared-airliner', 'three-spool-airliner', 'low-bypass-fighter', 'business-jet', 'early-turbojet'];
    const res = {};
    for (const id of ids) {
      const r = evaluate(P.preset(id), { alt_m: 0, mach: 0 });
      res[id] = r;
      ck(id + ': solves (' + r.source + ')', r.feasible && r.thrust_N > 0, 0, 0);
      if (Core) ck(id + ': uses the whole-engine core', r.source === 'core', 0, 0);
      ck(id + ': TSFC g/kN/s sane', r.TSFC_gkNs, 5, 35);
    }
    const a = res['high-bypass-airliner'], fb = evaluate(P.preset('high-bypass-airliner'), { alt_m: 0, mach: 0 }, { forceFallback: true });
    ck('airliner: core vs fallback take-off thrust ratio', a.thrust_N / fb.thrust_N, 0.85, 1.15);
    // a shape change ripples: worse fan (bigger tip gap) costs fuel in the whole engine
    const bad = P.preset('high-bypass-airliner'); bad.fan = Object.assign({}, bad.fan, { tipClearance: 0.004 });
    const rb = evaluate(bad, { alt_m: 0, mach: 0 });
    ck('bigger fan tip gap raises whole-engine TSFC (%)', (rb.TSFC_gkNs / a.TSFC_gkNs - 1) * 100, 0.05, 10);
    const cr = evaluate(P.preset('high-bypass-airliner'), { alt_m: 10668, mach: 0.8 });
    ck('airliner cruise solves', cr.feasible, 0, 0);
    ck('airliner cruise TSFC g/kN/s', cr.TSFC_gkNs, 13, 19);
    // timing
    const t0 = Date.now(); for (let i = 0; i < 10; i++) { const q = P.preset('high-bypass-airliner'); q.fan.staggerDelta = i * 0.3; evaluate(q, { alt_m: 0, mach: 0 }); }
    ck('one evaluation incl. core redesign (ms)', (Date.now() - t0) / 10, 0, 60);
    console.log(`\n${pass} passed, ${fail} failed`);
    return fail === 0;
  }

  return { evaluate, coreCards, specFor, basePreset, selfTest, hasCore: () => !!Core };
});
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) { if (!module.exports.selfTest()) process.exit(1); }
