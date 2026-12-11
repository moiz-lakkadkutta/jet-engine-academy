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

  /* which core architecture a lab design is: no bypass air means no fan cards at all */
  function coreArch(a, cards) {
    if ((a.bypassRatio || 0) > 0.01) return a.mixedExhaust ? 'mixedTurbofan' : 'turbofan';
    const b = cards && cards.booster;
    return (a.spools || 1) >= 2 && b && b.PR > 1.001 && (b.stages || 0) > 0 ? 'turbojet2' : 'turbojet';
  }
  /* which core preset (map shapes, cooling, inertia) an architecture starts from */
  function basePreset(a, cards) {
    const k = coreArch(a, cards);
    if (k === 'turbojet') return 'simpleTurbojet';
    if (k === 'turbojet2') return null;            // the core has no two-spool turbojet preset: its defaults
    if (k === 'mixedTurbofan') return 'lowBypassAB';
    return a.gearedFan ? 'ultraHighBypassGeared' : 'highBypassTurbofan';
  }

  /* shape-lab cards -> core cards (plain JSON, the fields the core thread agreed) */
  function coreCards(cards, arch) {
    const a = cards.architecture, out = [], k = arch || coreArch(a, cards), fanArch = k === 'turbofan' || k === 'mixedTurbofan';
    out.push({ kind: 'architecture', spools: a.spools, bypassRatio: fanArch ? a.bypassRatio : 0, mixed: k === 'mixedTurbofan', gearRatio: a.gearedFan ? a.gearRatio : 1 });
    const comp = (c, kind) => c && out.push({ kind, spool: kind === 'hpc' ? 'HP' : 'LP', stages: c.stages, PR: c.PR, etaPoly: c.etaPoly, stallMargin: c.stallMargin != null ? Math.max(0.02, c.stallMargin / 100) : undefined, tipSpeed: c.Utip, bladeCount: c.bladeCount });
    if (fanArch) comp(cards.fan, 'fan');
    if ((fanArch || k === 'turbojet2') && cards.booster && cards.booster.PR > 1.001 && (cards.booster.stages || 0) > 0) comp(cards.booster, 'lpc');
    comp(cards.hpc, 'hpc');
    if (cards.hpt) out.push({ kind: 'hpt', spool: 'HP', stages: cards.hpt.stages, etaPoly: cards.hpt.etaPoly });
    if (cards.lpt && k !== 'turbojet') out.push({ kind: 'lpt', spool: 'LP', stages: cards.lpt.stages, etaPoly: cards.lpt.etaPoly });
    if (cards.inlet) out.push({ kind: 'inlet', pressureRecovery: cards.inlet.pressureRecovery });
    if (cards.combustor) out.push({ kind: 'combustor', etaB: cards.combustor.etaB, dPoP: cards.combustor.dPoP, patternFactor: cards.combustor.patternFactor });
    const nz = cards.nozzle && (cards.nozzle.core || cards.nozzle.mixed || cards.nozzle);
    if (nz && nz.kind === 'nozzle') {
      const chev = nz.design && nz.design.chevrons && nz.design.chevrons.count > 0;
      out.push({ kind: 'nozzle', type: chev ? 'chevron' : (nz.type === 'cd' || nz.type === 'CD' ? 'CD' : 'convergent'), Ae_At: nz.Ae_At, Cv: nz.Cv });
    }
    return out;
  }

  /* the lab's own overall pressure ratio from its cards: fan root x booster x intercompressor duct x HPC */
  function labOPR(cards) {
    const a = cards.architecture, fanArch = (a.bypassRatio || 0) > 0.01;
    const fanRoot = fanArch && cards.fan && (cards.fan.stages || 0) > 0 && cards.fan.PRcore ? cards.fan.PRcore : 1;
    const boost = cards.booster && cards.booster.PR > 1.001 && (cards.booster.stages || 0) > 0 ? cards.booster.PR : 1;
    const icd = (P.CONSTANTS && P.CONSTANTS.engine && P.CONSTANTS.engine.piICD) || 1;
    return fanRoot * boost * (boost > 1 || fanRoot > 1 ? icd : 1) * cards.hpc.PR;
  }

  /* One deterministic core spec per lab design. Every spec is a fresh design from the lab's take-off cards: the
     same design always gives the same answer, whatever was solved before.
       - the core's design-point OPR equals the lab's OPR (the HPC absorbs the core's duct losses and fan root split)
       - BPR is the learner's; a mixed exhaust balances the mixer by solving the fan pressure ratio (spec.mixer.balance)
       - T4 at take-off is the learner's, and the rating never exceeds it; the core's T3/T45/P3 ratings belong to its
         reference engines, so they are lifted (the lab's technology-year rule covers temperature)
       - the afterburner is present (and lit) when the learner switches it on */
  /* Full throttle in flight is the max-continuous rating: the turbine entry stays this far below the take-off
     setting (real engines keep about 50 to 150 K in hand for take-off). Take-off is the slider itself. */
  const MCT_DT = 80;
  function specFor(arch, cards, inFlight) {
    const a = cards.architecture, cy = cards.cycle, k = coreArch(a, cards), base = basePreset(a, cards);
    let spec = JSON.parse(JSON.stringify(base ? Core.presets[base] : Core.defaults(k)));
    spec.arch = k;
    const cc = coreCards(cards, k);
    spec = Core.applyCards(spec, cc);
    spec.arch = k;
    if (!cc.some(c => c.kind === 'lpc')) spec.lpc.PR = 1;       // no booster card: no booster (not the preset's)
    spec.design = { alt_m: 0, mach: 0, dT_K: 0, W_kgps: cy.W2, Fn_N: null };
    spec.burner.T4_K = cy.T4;
    spec.limits = Object.assign({}, spec.limits, { T4_K: inFlight ? cy.T4 - MCT_DT : cy.T4 + 0.5, T45_K: 5000, P3_Pa: 1e9, T3_K: 5000 });
    const fanArch = k === 'turbofan' || k === 'mixedTurbofan';
    if (fanArch) {
      spec.BPR = a.bypassRatio;
      if (cards.fan && cards.fan.PR > 1.0001 && cards.fan.PRcore > 1) spec.fan.rootPRfrac = Math.max(0.5, Math.min(1.2, (cards.fan.PRcore - 1) / (cards.fan.PR - 1)));
      if (cy.N1 && spec.fan) spec.fan.N_rpm = cy.N1;
    } else { spec.BPR = 0; spec.fan.PR = 1; }
    if (k === 'turbojet2' && cy.N1) spec.lpc.N_rpm = cy.N1;
    if (cy.N2 && spec.hpc) spec.hpc.N_rpm = cy.N2;
    if (k === 'turbojet') spec.hpc.PR = labOPR(cards);           // one compressor carries the whole ratio
    /* make the core's design OPR the lab's: P3/P2 = PRroot (1 - dFanCore) PRlpc (1 - dLpcHpc) PRhpc */
    const D = spec.ducts || {}, hasLpc = (fanArch && spec.lpc.PR > 1.0001) || k === 'turbojet2';
    const root = fanArch ? 1 + (spec.fan.PR - 1) * (spec.fan.rootPRfrac == null ? 1 : spec.fan.rootPRfrac) : 1;
    const ducts = (fanArch ? 1 - (D.fanCore || 0) : 1) * (hasLpc ? (1 - (D.lpcHpc || 0)) * spec.lpc.PR : 1);
    if (k !== 'turbojet') spec.hpc.PR = Math.max(1.05, labOPR(cards) / (root * ducts));
    else spec.hpc.PR = Math.max(1.05, labOPR(cards));
    if (k === 'mixedTurbofan') spec.mixer = Object.assign({}, spec.mixer, { balance: 'fanPR', PtRatio: 1.05 });
    const hasAB = k === 'turbojet' || k === 'turbojet2' || k === 'mixedTurbofan';
    spec.afterburner = Object.assign({}, spec.afterburner, { present: !!(hasAB && arch.afterburner), T7_K: (arch.abT != null ? arch.abT : 1700) + 273.15 });
    if (spec.afterburner.present) spec.nozzle.variable = true;
    delete spec.cards;                                             // the cards are merged; keep the cache key small
    return spec;
  }

  /* designed engines, keyed by spec: designing is the expensive part and is deterministic */
  const MIN_FS = 5;                                  // N per kg/s of air: below this the engine is not really making thrust
  const engines = new Map();
  const RATING_T45 = false;
  function engineFor(spec) {
    const key = JSON.stringify(spec);
    let e = engines.get(key);
    if (!e) {
      e = Core.design(spec);
      /* full throttle never runs the turbine exit hotter than at take-off (EGT redline = the take-off EGT) */
      const dp = e.designPoint, t45 = dp && dp.stations && dp.stations['45'] ? dp.stations['45'].Tt : null;
      if (RATING_T45 && t45) e.spec.limits = Object.assign({}, e.spec.limits, { T45_K: t45 * 1.002 });
      engines.set(key, e); if (engines.size > 40) engines.delete(engines.keys().next().value); }
    return e;
  }

  const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;

  /* design the core so its design-point OPR is the lab's: a mixer balance moves the fan root ratio, so rescale the
     HP compressor once if the design lands more than 0.2 % off */
  function designMatched(spec, target) {
    let e = engineFor(spec);
    const got = e.designPoint && e.designPoint.OPR;
    if (num(target) && num(got) && Math.abs(got / target - 1) > 0.002) {
      const s2 = JSON.parse(JSON.stringify(spec)); s2.hpc.PR = Math.max(1.05, s2.hpc.PR * target / got);
      if (s2.arch === 'mixedTurbofan') s2.fan.PR = e.spec.fan.PR;                 // start the balance from its answer
      try { e = engineFor(s2); } catch (err) { /* keep the first design */ }
    }
    return e;
  }

  /* The lab's throttle runs from the model's idle to full power. The core's power lever (PLA) goes down to a
     minimum core speed, but on its generic maps the bottom of that range can misbehave: the turbine entry
     temperature can rise again as power falls, or a compressor can cross its surge line. The lab's idle is the
     lowest lever setting reached walking down from full power while the turbine entry keeps falling and every
     compressor stays on the safe side of its surge line; so everything above it rises with throttle.
     Found once per engine and flight condition (about ten solves). */
  const idleCache = new Map();
  function idlePLA(eng, specKey, op) {
    const key = specKey + '|' + [op.alt_m, op.mach, op.dT_K, !!op.afterburner].join(',');
    if (idleCache.has(key)) return idleCache.get(key);
    let idle = 1, lastT4 = Infinity;
    for (let p = 1; p >= -1e-9; p -= 0.1) {
      const pp = Math.max(0, +p.toFixed(2));
      let r; try { r = eng.run(Object.assign({}, op, { control: { mode: 'PLA', value: pp } })); } catch (e) { r = null; }
      if (!r || !r.converged || !r.stations || !r.stations['4'] || !(r.Fn_N > 0)) break;
      const T4 = r.stations['4'].Tt, c = r.components || {};
      const surging = ['fan', 'lpc', 'hpc'].some(k => c[k] && c[k].beta > 1);
      if (T4 > lastT4 + 0.5 || (surging && pp < 1)) break;
      idle = pp; lastT4 = T4;
    }
    idleCache.set(key, idle); if (idleCache.size > 200) idleCache.delete(idleCache.keys().next().value);
    return idle;
  }

  /* the fan pressure ratio a mixed-exhaust design needs at take-off so the bypass air reaches the mixer at the core
     gas pressure (core design with spec.mixer.balance = 'fanPR'); null if the core cannot size it */
  function mixerFanPR(arch) {
    if (!Core || !arch.mixedExhaust || !((arch.bypassRatio || 0) > 0.01)) return null;
    const cards = P.engine(arch, { alt: 0, M: 0, dT: 0 }).cards || P.buildCards(arch, { alt: 0, M: 0, dT: 0 });
    try { return designMatched(specFor(arch, cards, false), labOPR(cards)).spec.fan.PR; } catch (e) { return null; }
  }

  /* Efficiencies from the jet kinetic power, one definition for both models.
     Each stream's effective jet speed is its gross thrust over its mass flow (so pressure thrust counts as jet speed).
       jet power gain   = sum 0.5 W_j V_j^2 - 0.5 W_0 V_0^2
       thermal          = jet power gain / fuel power
       propulsive       = F V_0 / jet power gain          (needs flight speed; null when static)
       overall          = thermal x propulsive = F V_0 / fuel power */
  function efficiencies(jets, W0, V0, Fn, fuelPower) {
    const js = jets.filter(j => num(j.W) && j.W > 0 && num(j.Fg));
    if (!js.length || !(fuelPower > 0)) return { etaThermal: null, etaPropulsive: null, etaOverall: null, jetPower_W: null };
    const gain = js.reduce((s, j) => { const v = j.Fg / j.W; return s + 0.5 * j.W * v * v; }, 0) - 0.5 * W0 * V0 * V0;
    const th = gain / fuelPower;
    /* propulsive efficiency needs flight speed, positive thrust and every stream leaving faster than it arrived */
    const prop = V0 > 1 && gain > 0 && Fn > 0 && js.every(j => j.Fg / j.W > V0) ? Fn * V0 / gain : null;
    return { etaThermal: th, etaPropulsive: prop, etaOverall: prop != null ? th * prop : null, jetPower_W: gain, jets: js.map(j => ({ name: j.name, W: j.W, Veff: j.Fg / j.W })) };
  }

  /* plain reason when the matched model gives up and the simple cycle answers */
  function fallbackReason(err) {
    const m = String(err || '');
    if (/converge|matching/i.test(m)) return 'The matched model found no steady running point here, so the simple design-point cycle answers.';
    if (/Mixer/i.test(m)) return 'The matched model cannot balance the mixer for this design, so the simple design-point cycle answers.';
    if (/turbine|drive/i.test(m)) return 'The matched model cannot size turbines that drive these compressors, so the simple design-point cycle answers.';
    return 'The matched model could not run this design, so the simple design-point cycle answers.';
  }

  /* evaluate a whole architecture at a flight condition. flight = { alt_m, mach, dT_K, throttle } */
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
    const atSLS = !(flight.alt_m > 0.5) && !(flight.mach > 0.005) && !flight.dT_K;
    const cards = atSLS ? (local.cards || P.buildCards(arch, lf)) : (P.engine(arch, { alt: 0, M: 0, dT: 0 }).cards || P.buildCards(arch, { alt: 0, M: 0, dT: 0 }));
    const ab = !!arch.afterburner;
    const fs = P.flightState ? P.flightState(lf) : null, V0 = fs ? fs.V : 0;
    if (Core && !(opts && opts.forceFallback)) {
      try {
        const spec = specFor(arch, cards, !atSLS);
        out.coreArch = spec.arch;
        const eng = designMatched(spec, labOPR(cards));
        out.spec = eng.spec;
        const sls = atSLS && thr == null;
        const op = { alt_m: flight.alt_m, mach: Math.max(flight.mach, 1e-6), dT_K: flight.dT_K || 0,
          control: thr != null ? { mode: 'PLA', value: thr } : sls ? { mode: 'T4', value: spec.burner.T4_K } : { mode: 'rating' },
          /* start every solve from the design point: the same design must always give the same answer */
          guess: 'design' };
        if (ab && spec.afterburner.present) op.afterburner = { on: true, T7_K: spec.afterburner.T7_K };
        if (thr != null) { const p0 = idlePLA(eng, JSON.stringify(eng.spec), op); op.control = { mode: 'PLA', value: p0 + (1 - p0) * thr }; out.idlePLA = p0; }
        out.op = op;
        const r = eng.run(op);
        out.throttleApplied = thr != null;
        if (spec.arch === 'mixedTurbofan') { out.fanPRMatched = eng.spec.fan.PR; }
        if (r && r.converged && num(r.Fn_N) != null) {
          const st = r.stations || {}, T = k => st[k] ? st[k].Tt : null, comps = r.components || {};
          const wf = num(r.Wf_total_kgps) != null ? r.Wf_total_kgps : r.Wf_kgps;
          const jets = [{ name: 'core', W: st['8'] && st['8'].W, Fg: comps.nozzle && comps.nozzle.Fg }];
          if (comps.bypassNozzle && st['18']) jets.push({ name: 'bypass', W: st['18'].W, Fg: comps.bypassNozzle.Fg });
          const eff = efficiencies(jets, r.W2_kgps, r.ambient ? r.ambient.V0 : V0, r.Fn_N, wf * (spec.burner.LHV || 43.1e6));
          Object.assign(out, {
            source: 'core', coreVersion: Core.version, feasible: r.Fn_N > MIN_FS * r.W2_kgps, why: r.Fn_N > MIN_FS * r.W2_kgps ? null : 'The engine makes almost no net thrust here: the jet barely leaves faster than the air arrives.',
            thrust_N: r.Fn_N, fuelFlow_kgps: wf, fuelFlowAB_kgps: r.WfAB_kgps || 0, TSFC_gkNs: r.TSFC_mgNs, TSFC_lbmlbfh: r.TSFC_lbmlbfh, specificThrust: r.specificThrust,
            OPR: r.OPR, BPR: r.BPR, W2: r.W2_kgps, T3: T('3'), T4: T('4'), T45: T('45'), EGT: T('5') || T('45'),
            etaThermal: eff.etaThermal, etaPropulsive: eff.etaPropulsive, etaOverall: eff.etaOverall, jetPower_W: eff.jetPower_W, jetsEff: eff.jets,
            nprCore: comps.nozzle ? comps.nozzle.NPR : null, nprBypass: comps.bypassNozzle ? comps.bypassNozzle.NPR : null,
            afterburnerLit: !!(op.afterburner && comps.afterburner), rating: r.rating || null, pla: r.pla != null ? r.pla : null,
            designOPR: eng.designPoint ? eng.designPoint.OPR : null, designBPR: eng.designPoint ? eng.designPoint.BPR : null,
            limits: r.limits || [], spools: r.spools, stations: st, components: comps, geometry: r.geometry || null, diagram: r.diagram || null,
            warnings: (r.warnings || []).map(w => ({ level: w.level || 'warn', message: w.message, from: 'core', id: w.id })),
            notes: (spec.cardNotes || []).slice(),
            model: { name: 'Whole-engine core v' + Core.version + ' (matched off-design)', assumptions: ((Core.ACCURACY && Core.ACCURACY.models) || []).map(t => String(t).replace(/Design-point numbers are exact for the stated inputs;\s*/i, 'Design-point numbers follow from the stated inputs; ')) }
          });
        } else out.coreError = (r && r.error) || 'Core did not converge';
      } catch (e) { out.coreError = (e && e.message) || String(e); }
    }
    if (out.source === 'fallback') {
      const wf = local.fuelFlow_kgps;
      const eff = local.feasible ? efficiencies((local.nozzles || []).map(n => ({ name: n.stream, W: n.W, Fg: n.Fg })), local.W2 || arch.W2, V0, local.thrust_N, wf * ((P.CONSTANTS && P.CONSTANTS.gas && P.CONSTANTS.gas.LHV) || 43.1e6)) : {};
      Object.assign(out, {
        feasible: local.feasible && local.thrust_N > MIN_FS * (local.W2 || arch.W2), why: local.feasible && !(local.thrust_N > MIN_FS * (local.W2 || arch.W2)) ? 'The engine makes almost no net thrust here: the jet barely leaves faster than the air arrives.' : local.why, thrust_N: local.thrust_N, fuelFlow_kgps: wf,
        TSFC_gkNs: local.TSFC_gPerkNs != null ? local.TSFC_gPerkNs : (local.TSFC != null ? local.TSFC * 1e6 : null), TSFC_lbmlbfh: local.TSFC_lbPerLbfh,
        specificThrust: local.specificThrust, OPR: local.OPR, BPR: arch.bypassRatio, W2: local.W2, T3: local.T3, T4: local.T4, T45: local.T45, EGT: local.EGT,
        etaThermal: eff.etaThermal != null ? eff.etaThermal : null, etaPropulsive: eff.etaPropulsive != null ? eff.etaPropulsive : null, etaOverall: eff.etaOverall != null ? eff.etaOverall : null, jetsEff: eff.jets,
        nprCore: local.nozzles && local.nozzles[0] ? local.nozzles[0].NPR : null, nprBypass: local.nozzles && local.nozzles[1] ? local.nozzles[1].NPR : null,
        stations: local.stations, limits: [], warnings: (local.warnings || []).map(w => typeof w === 'string' ? { level: 'warn', message: w, from: 'lab' } : w),
        afterburnerLit: false, model: local.model
      });
      if (Core && !(opts && opts.forceFallback)) out.fallbackReason = fallbackReason(out.coreError);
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

  return { evaluate, mixerFanPR, coreCards, specFor, basePreset, coreArch, labOPR, efficiencies, selfTest, hasCore: () => !!Core };
});
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) { if (!module.exports.selfTest()) process.exit(1); }
