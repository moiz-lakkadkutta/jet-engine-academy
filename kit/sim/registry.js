/* ============================================================================
   Jet Engine Academy kit · sim/registry.js  (JetSimRegistry)
   Two registries every simulator shares (the kit/sim standard, Phase 2 plan step 6):

   1. Models. A simulator runs one or more models behind the same UI contract. A model ("provider") is
        { id, version, label, arch?, extends: null | 'core',
          variables(ctx) -> [entry], outputs(ctx) -> [entry], stations(ctx) -> [{ id, name }],
          run(inputs) -> { converged, error?, ... }, assumptions() -> { models: [..], references: [..] },
          validation() -> [{ id, ok, items?, error? }] }
      where every entry has { path|id, group, label, symbol, unit, dim, station, kind, min?, max?, valid?, default? }.
      JetSimRegistry.register(provider) checks the shape; get(id), list(). The simulator core registers itself as
      'core' (coreProvider(), built from Sim.variables(), Sim.healthVariables() and Sim.outputs()). Models that
      cannot run on the core register their own (kit/sim/adapters/workshop.js for the Workshop).

   2. The engine deck's fields (kit/sim/deck.js, docs/designs/engine-deck.md §2). Each deck field maps to a core
      spec path (arch 'turbofan2s' is the core's 'turbofan'), a health path (the cal block) or a core output (the
      rated block), with its unit, precision and range. RANGES LIVE HERE AND NOWHERE ELSE: they are read from the
      core's Sim.variables() / Sim.healthVariables() validity ranges when the registry is built, narrowed only
      where this file says so (the calibration modifiers), and every reader (deck.js, a page's sliders) asks this
      file.
        JetSimRegistry.deckFields()          -> { design: [field], rated: [field], cal: [field] }
        JetSimRegistry.deckToSpec(deck)      -> a core spec (arch 'turbofan'); every field not in the deck is the
                                                core default for that arch
        JetSimRegistry.deckHealth(deck)      -> a core health object from the cal block (op.health)
        JetSimRegistry.round(x, precision)   -> x stored at a field's precision (decimals), the canonical form

   Needs the simulator core (simulator/core/engine-sim.js, global EngineSim) loaded first in the browser.
   Browser: window.JetSimRegistry. Node: require('kit/sim/registry.js') (loads the core bundle itself).
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(() => require('../../simulator/core/engine-sim.js'));
  else root.JetSimRegistry = factory(() => root.EngineSim);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (getSim) {
  'use strict';
  const core = () => { const S = getSim(); if (!S) throw new Error('JetSimRegistry needs the simulator core (simulator/core/engine-sim.js, EngineSim) loaded first.'); return S; };

  /* ---------------------------------------------------------------- 1. models */
  const providers = new Map();
  const NEEDS = ['variables', 'outputs', 'stations', 'run', 'assumptions', 'validation'];
  function register(p) {
    if (!p || typeof p.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(p.id)) throw new Error('A model needs an id (lower case letters, digits, hyphens).');
    for (const f of NEEDS) if (typeof p[f] !== 'function') throw new Error(`Model "${p.id}" has no ${f}() function.`);
    if (p.extends != null && p.extends !== 'core') throw new Error(`Model "${p.id}": extends must be null or 'core'.`);
    providers.set(p.id, p);
    return p;
  }
  const get = id => providers.get(id) || (id === 'core' ? register(coreProvider()) : null);
  /* every registered model, the core first */
  const list = () => { get('core'); return Array.from(providers.values()).sort((a, b) => (a.id === 'core' ? -1 : b.id === 'core' ? 1 : 0)); };

  /* the simulator core as a model. ctx.arch picks the architecture (default 'turbofan'). */
  function coreProvider() {
    const S = core();
    return {
      id: 'core', version: S.version, label: 'Simulator core (EngineSim)', extends: null,
      variables: (ctx = {}) => S.variables(ctx.arch || 'turbofan').concat(S.healthVariables(ctx.arch || 'turbofan').map(h => Object.assign({}, h, { path: 'health.' + h.path }))),
      outputs: (ctx = {}) => S.outputs(ctx.arch || 'turbofan'),
      stations: (ctx = {}) => { const seen = []; for (const o of S.outputs(ctx.arch || 'turbofan')) if (o.group === 'station' && !seen.some(s => s.id === o.station)) seen.push({ id: o.station, name: o.label.replace(/^\S+, /, '') }); return seen; },
      /* inputs = { spec, op }; never throws: a spec the core cannot size comes back as converged false with the message */
      run(inputs) {
        try { const r = S.solve(inputs.spec, inputs.op || { alt_m: inputs.spec.design ? inputs.spec.design.alt_m : 0, mach: inputs.spec.design ? inputs.spec.design.mach : 0 }); return r; }
        catch (e) { return { converged: false, error: e.message, errorPath: e.path || null }; }
      },
      assumptions: () => ({ models: S.ACCURACY.models.slice(), references: S.ACCURACY.references.slice() }),
      validation: () => S.validate()
    };
  }

  /* ---------------------------------------------------------------- 2. the engine deck's fields */
  const ARCH = Object.freeze({ turbofan2s: 'turbofan' });
  const DECK_ARCHES = Object.keys(ARCH);
  const round = (x, p) => { const v = Number(Number(x).toFixed(p)); return Object.is(v, -0) ? 0 : v; };

  /* [key, core path, label, precision (decimals), JetRef source of the default ESN 011 value, extra]
     extra.scale: deck unit -> SI (offtake_kW x 1000); extra.unit: the deck's own unit when it differs from the core's;
     extra.derived: how the core value is computed from the deck (OPR); extra.range: a range this registry declares
     because the field has no single core path. */
  const DESIGN = [
    ['alt_m', 'design.alt_m', 'Design altitude', 0, 'esn011.takeoff.alt'],
    ['mach', 'design.mach', 'Design Mach number', 3, 'esn011.takeoff.M'],
    ['W_kgps', 'design.W_kgps', 'Design inlet mass flow', 1, 'esn011.takeoff.W2'],
    ['BPR', 'BPR', 'Bypass ratio', 3, 'esn011.takeoff.BPR'],
    ['FPR', 'fan.PR', 'Fan pressure ratio (bypass)', 4, 'esn011.takeoff.FPR'],
    ['fanRootPRfrac', 'fan.rootPRfrac', 'Fan root PR fraction', 4, '(esn011.takeoff.FPRroot - 1) / (esn011.takeoff.FPR - 1)'],
    ['PRbooster', 'lpc.PR', 'Booster pressure ratio', 4, 'esn011.takeoff.PRboost'],
    ['OPR', 'hpc.PR', 'Overall pressure ratio', 3, 'esn011.takeoff.OPR', { unit: '', range: [2, 80], symbol: 'OPR', station: '2-3', derived: 'hpc.PR = OPR / ((1 + fanRootPRfrac (FPR - 1)) x PRbooster x (1 - dPfanCore) x (1 - dPcompDuct))' }],
    ['T4_K', 'burner.T4_K', 'Design T4 (burner exit)', 1, 'esn011.takeoff.T4'],
    ['N1_rpm', 'fan.N_rpm', 'Fan design speed', 0, 'esn011.takeoff.N1'],
    ['N2_rpm', 'hpc.N_rpm', 'HP spool design speed', 0, 'esn011.takeoff.N2'],
    ['effFan', 'fan.eff', 'Fan efficiency (polytropic)', 4, 'esn011.design.eFan'],
    ['effLPC', 'lpc.eff', 'Booster efficiency (polytropic)', 4, 'esn011.design.eBooster'],
    ['effHPC', 'hpc.eff', 'HPC efficiency (polytropic)', 4, 'esn011.design.eHPC'],
    ['effHPT', 'hpt.eff', 'HPT efficiency (polytropic)', 4, 'esn011.design.eHPT'],
    ['effLPT', 'lpt.eff', 'LPT efficiency (polytropic)', 4, 'esn011.design.eLPT'],
    ['recInlet', 'inlet.recovery', 'Inlet pressure recovery', 4, 'esn011.design.piInlet'],
    ['dPfanCore', 'ducts.fanCore', 'Fan to booster duct loss', 4, 'none: the tree model has no duct between 21 and 24 (0)'],
    ['dPcompDuct', 'ducts.lpcHpc', 'Booster to HPC duct loss', 4, '1 - esn011.design.piICD'],
    ['dPburner', 'burner.dPqP', 'Combustor pressure loss', 4, '1 - esn011.design.piBurner'],
    ['etaBurner', 'burner.eta', 'Combustion efficiency', 4, 'esn011.design.etaBurner'],
    ['dPturbDuct', 'ducts.hptLpt', 'Inter-turbine duct loss', 4, '1 - esn011.design.piITD'],
    ['dPjetpipe', 'ducts.jetpipe', 'Jet pipe loss', 4, '1 - esn011.design.piTailpipe'],
    ['dPbypass', 'ducts.bypass', 'Bypass duct loss', 4, '1 - esn011.design.piBypass'],
    ['bleedCool_NGV', 'cooling.ngv', 'HPT vane cooling air', 4, 'esn011.design.coolNGV'],
    ['bleedCool_HPT', 'cooling.rotor', 'HPT rotor cooling air', 4, 'esn011.design.coolRotor'],
    ['bleedCool_LPT', 'cooling.lpt', 'LPT cooling air (HPC mid-stage)', 4, 'none: the tree model counts LPT cooling in coolRotor (0)'],
    ['bleedCabin', 'bleed.customer', 'Customer (cabin) bleed', 4, 'esn011.design.bleedCabin'],
    ['offtake_kW', 'offtake.HP_W', 'HP power offtake', 1, 'esn011.design.powerOfftake / 1000', { unit: 'kW', scale: 1000 }],
    ['mechHP', 'hpt.mechEff', 'HP shaft mechanical efficiency', 4, 'esn011.design.etaMechHP'],
    ['mechLP', 'lpt.mechEff', 'LP shaft mechanical efficiency', 4, 'esn011.design.etaMechLP'],
    ['CvCore', 'nozzle.Cv', 'Core nozzle velocity coefficient', 4, 'esn011.design.cvCore'],
    ['CvBypass', 'bypassNozzle.Cv', 'Bypass nozzle velocity coefficient', 4, 'esn011.design.cvBypass'],
    ['limT4_K', 'limits.T4_K', 'T4 limit', 1, 'esn011.takeoff.T4'],
    ['limT45_K', 'limits.T45_K', 'EGT (T45) limit', 0, 'core: T45 at the design take-off point, rounded up (ESN 011 red line set in Testing)'],
    ['limN1', 'limits.N1', 'N1 limit (fraction of design speed)', 4, 'genx_1b67_p2.limit.N1max / genx_1b67_p2.limit.N1_100 (comparator TCDS)'],
    ['limN2', 'limits.N2', 'N2 limit (fraction of design speed)', 4, 'genx_1b67_p2.limit.N2max / genx_1b67_p2.limit.N2_100 (comparator TCDS)']
  ];
  /* rated: the engine's own 100 %, from a core output, never a spec input */
  const RATED = [
    ['Fn_SLS_N', 'Fn_N', 'Rated sea-level static thrust', 0, "core: Sim.design(deckToSpec(deck)).run({ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'rating' } }).Fn_N (no cal applied)", { unit: 'N', range: [1000, 2e6], output: true }]
  ];
  /* cal: small additive modifiers on the frozen hardware, fed to the core as op.health. The calibration ranges are
     narrower than the core's health ranges on purpose (a calibration, not a fault): they are declared here. */
  const CAL = [
    ['dEffFan', 'fan.dEff', 'Fan efficiency', 4, 'calibration (0 until locked)', { range: [-0.03, 0.03] }],
    ['dBleedHPT', 'cooling.extra', 'HPT cooling bleed', 4, 'calibration (0 until locked)', { range: [0, 0.03] }],
    ['dPburner', 'burner.dPqP', 'Combustor pressure loss', 4, 'calibration (0 until locked)', { range: [-0.02, 0.03] }],
    ['dFlowFan', 'fan.dFlow', 'Fan flow capacity', 4, 'calibration (0 until locked)', { range: [-0.05, 0.05] }],
    ['dAreaBypass', 'bypassNozzle.dArea', 'Bypass nozzle area', 4, 'calibration (0 until locked)', { range: [-0.1, 0.1] }]
  ];
  let FIELDS = null;
  function deckFields() {
    if (FIELDS) return FIELDS;
    const S = core(), arch = ARCH.turbofan2s;
    const vars = new Map(S.variables(arch).map(v => [v.path, v])), hv = new Map(S.healthVariables(arch).map(v => [v.path, v]));
    const make = (block, src) => (row) => {
      const [key, path, label, precision, ref, extra = {}] = row;
      const v = block === 'cal' ? hv.get(path) : block === 'design' ? vars.get(path) : null;
      if ((block !== 'rated') && !v) throw new Error(`deck field ${block}.${key}: no core ${block === 'cal' ? 'health' : 'spec'} path ${path}`);
      const scale = extra.scale || 1;
      let lo, hi;
      if (extra.range && block === 'cal') { lo = Math.max(extra.range[0], v.valid[0]); hi = Math.min(extra.range[1], v.valid[1]); }
      else if (extra.range) [lo, hi] = extra.range;
      else [lo, hi] = [v.valid[0] / scale, v.valid[1] / scale];
      const unit = extra.unit != null ? extra.unit : v ? v.unit : '';
      return Object.freeze({
        block, key, id: `${block}.${key}`, label, precision, min: round(lo, precision), max: round(hi, precision), unit,
        dim: extra.unit === '' ? '' : v ? v.dim : (unit === 'N' ? 'N' : ''), symbol: extra.symbol || (v ? v.symbol : 'Fn SLS'), station: extra.station || (v ? v.station : null),
        path: block === 'cal' ? null : (extra.output ? null : path), healthPath: block === 'cal' ? path : null, output: extra.output ? path : null,
        scale, derived: extra.derived || null, ref, help: v ? v.help : ''
      });
    };
    FIELDS = Object.freeze({ design: Object.freeze(DESIGN.map(make('design'))), rated: Object.freeze(RATED.map(make('rated'))), cal: Object.freeze(CAL.map(make('cal'))) });
    return FIELDS;
  }
  const field = id => { const [b, k] = String(id).split('.'); const F = deckFields()[b]; return F ? F.find(f => f.key === k) || null : null; };

  /* the core spec for a deck's frozen design (no cal: the design block is what was frozen) */
  function deckToSpec(deck) {
    const S = core(), F = deckFields(), d = deck.design;
    if (!ARCH[deck.arch]) throw new Error(`Engine type "${deck.arch}" has no core architecture.`);
    const spec = S.defaults(ARCH[deck.arch]);
    spec.name = deck.name || 'Engine';
    for (const f of F.design) if (f.key !== 'OPR') S.setPath(spec, f.path, d[f.key] * f.scale);
    const rootPR = 1 + d.fanRootPRfrac * (d.FPR - 1);
    spec.hpc.PR = d.OPR / (rootPR * d.PRbooster * (1 - d.dPfanCore) * (1 - d.dPcompDuct));
    return spec;
  }
  /* the core health object for a deck's cal block (op.health); empty when the deck is uncalibrated */
  function deckHealth(deck) {
    const h = {}, c = deck.cal || {};
    for (const f of deckFields().cal) if (c[f.key]) core().setPath(h, f.healthPath, (core().getPath(h, f.healthPath) || 0) + c[f.key]);
    return h;
  }
  /* the four rating conditions the deck's rated block is defined at */
  const RATED_OP = Object.freeze({ alt_m: 0, mach: 0, dT_K: 0, control: Object.freeze({ mode: 'rating' }) });

  return Object.freeze({
    register, get, list, coreProvider,
    ARCH, DECK_ARCHES, RATED_OP, deckFields, field, deckToSpec, deckHealth, round
  });
});
