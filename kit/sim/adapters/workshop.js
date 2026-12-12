/* ============================================================================
   Jet Engine Academy kit · sim/adapters/workshop.js  (JetWorkshopAdapter)
   The Workshop (simulator/sandbox) as a model in the kit/sim model registry (owner decision d10a: the one non-core
   adapter built before the kit freeze). The Workshop cannot run on the simulator core (free wiring, electric
   machines, batteries, precoolers), so it registers its own variables, outputs, stations, run, assumptions and
   validation behind the same interface (kit/sim/registry.js) instead of being forced onto the core.

     JetWorkshopAdapter.provider()          the provider object (id 'workshop')
     JetWorkshopAdapter.register(Registry)  registers it and returns it
     provider.variables({ graph })          every part dial of the graph, plus the flight condition (op.*)
     provider.outputs({ graph })            the result's whole-engine numbers, plus Tt, Pt and W at each ARP 755 station
     provider.stations({ graph })           ARP 755 station names for the gas links of a standard layout (turbojet,
                                            turbofan, mixed turbofan, turboprop, turboshaft); [] for other layouts
     provider.run({ graph, op })            SandboxPhysics.solve(graph, op), with converged / error set the core's way
     provider.assumptions(), validation()   the Workshop's stated limits and its own self-test rows

   Values stay in the Workshop's own units. Entries whose unit is SI carry it as `dim` so kit/sim/units.js converts
   them; the rest (kJ/kg, kW, °C, ...) have dim '' and show as written. Output entries carry get(result), because the
   Workshop's link keys contain dots.
   This module is a registry adapter only: the Workshop page itself is not rewired to it (that is lane work).
   Needs simulator/sandbox/src/sandbox-physics.js (SandboxPhysics) loaded first in the browser.
   Browser: window.JetWorkshopAdapter. Node: require('kit/sim/adapters/workshop.js').
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(() => require('../../../simulator/sandbox/src/sandbox-physics.js'));
  else root.JetWorkshopAdapter = factory(() => root.SandboxPhysics);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (getSP) {
  'use strict';
  const SP = () => { const s = getSP(); if (!s) throw new Error('JetWorkshopAdapter needs the Workshop physics (simulator/sandbox/src/sandbox-physics.js, SandboxPhysics) loaded first.'); return s; };
  const SI_DIMS = ['kg/s', 'K', 'rpm', 'm', ''];
  const STANDARD = new Set(['inlet', 'inletSS', 'fan', 'compressor', 'centrifugal', 'combustor', 'afterburner', 'turbine', 'splitter', 'duct', 'mixer', 'nozzle', 'prop', 'output', 'gearbox', 'bleed']);
  const COMPRESSORS = new Set(['fan', 'compressor', 'centrifugal']);
  const STATION_NAMES = { 2: 'Engine face', 13: 'Fan exit, bypass', 16: 'Mixer, bypass side', 17: 'Bypass nozzle inlet', 21: 'Fan exit, core', 24: 'Booster / LPC exit', 25: 'HPC inlet', 3: 'HPC exit', 4: 'Burner exit', 45: 'LPT inlet', 5: 'Turbine exit', 6: 'Mixer, core side', 64: 'Mixer exit', 7: 'Nozzle inlet' };
  const linkKey = l => `${l.from[0]}.${l.from[1]}>${l.to[0]}.${l.to[1]}`;
  const template = g => g || SP().template('turbofan');

  /* ARP 755 stations of a standard layout: { linkKey: station } walked from the intake along the core */
  function stationMap(graph) {
    const S = SP(), nodes = new Map(graph.nodes.map(n => [n.id, n])), map = {};
    if (!graph.nodes.every(n => STANDARD.has(n.type))) return map;
    const gasOut = id => graph.links.filter(l => l.from[0] === id && S.LIB[nodes.get(l.from[0]).type].ports.some(p => p.id === l.from[1] && p.type === 'gas'));
    const intake = graph.nodes.find(n => n.type === 'inlet' || n.type === 'inletSS');
    if (!intake) return map;
    const mark = (l, st) => { if (l && !Object.values(map).includes(st)) map[linkKey(l)] = st; };
    /* bypass branch: 13 out of the splitter, 16 into a mixer, 17 into a nozzle */
    const walkBypass = l => { mark(l, '13'); let cur = l; for (let i = 0; i < 20 && cur; i++) { const n = nodes.get(cur.to[0]); if (n.type === 'mixer') { mark(cur, '16'); return; } if (n.type === 'nozzle') { if (cur !== l) mark(cur, '17'); return; } cur = gasOut(n.id)[0]; } };
    let l = gasOut(intake.id)[0], comps = [], turbs = [], sawFan = false;
    mark(l, '2');
    for (let i = 0; i < 40 && l; i++) {
      const n = nodes.get(l.to[0]), outs = gasOut(n.id);
      if (n.type === 'splitter') { const core = outs.find(x => x.from[1] === 'core'), byp = outs.find(x => x.from[1] === 'bypass'); if (byp) walkBypass(byp); if (core && sawFan) mark(core, '21'); l = core; continue; }
      if (COMPRESSORS.has(n.type)) { if (n.type === 'fan') sawFan = true; else comps.push(outs[0]); }
      if (n.type === 'turbine') turbs.push(outs[0]);
      if (n.type === 'combustor') mark(outs[0], '4');
      if (n.type === 'mixer') { mark(l, '6'); mark(outs[0], '64'); }
      if (n.type === 'afterburner' && !map[linkKey(l)]) mark(l, '6');
      if (n.type === 'nozzle') { mark(l, '7'); break; }
      l = outs[0];
    }
    if (comps.length) { mark(comps[comps.length - 1], '3'); if (comps.length >= 2) mark(comps[comps.length - 2], '25'); }
    if (turbs.length) { mark(turbs[turbs.length - 1], '5'); if (turbs.length >= 2) mark(turbs[turbs.length - 2], '45'); }
    return map;
  }

  function provider() {
    const S = SP();
    return {
      id: 'workshop', version: S.version, label: 'Workshop (free-wiring engine builder)', extends: null,
      variables(ctx = {}) {
        const g = template(ctx.graph), st = stationMap(g), out = [];
        const stationOfNode = id => { const ins = g.links.filter(l => l.to[0] === id).map(l => st[linkKey(l)]).filter(Boolean), outs = g.links.filter(l => l.from[0] === id).map(l => st[linkKey(l)]).filter(Boolean); return ins.length || outs.length ? `${ins[0] || ''}-${outs[0] || ''}`.replace(/^-|-$/g, '') : null; };
        const op = (key, label, unit, min, max, step, dflt, help) => out.push({ path: `op.${key}`, group: 'op', label, symbol: key, unit, dim: unit, type: 'number', min, max, step, default: dflt, valid: [min, max], station: key === 'alt_m' || key === 'mach' ? '0' : null, kind: 'input', help });
        op('alt_m', 'Altitude', 'm', 0, 32000, 100, 0, 'Flight altitude (ISA, the Workshop\'s envelope is 0 to 32 km).');
        op('mach', 'Flight Mach number', '', 0, 12, 0.01, 0, 'Flight speed as a fraction of the speed of sound.');
        op('dT_K', 'ISA deviation', 'K', -60, 50, 1, 0, 'Day temperature relative to the standard atmosphere.');
        op('throttle', 'Throttle', '', 0, 1, 0.01, 1, 'Fraction of full burner temperature rise.');
        out[2].dim = 'dK';
        for (const n of g.nodes) {
          const def = S.LIB[n.type]; if (!def) continue;
          for (const q of def.params) {
            const unit = q.unit || '', base = { path: `nodes.${n.id}.params.${q.key}`, group: n.id, groupLabel: `${def.name} (${n.id})`, label: q.label, symbol: `${q.key} ${n.id}`, unit, dim: SI_DIMS.includes(unit) ? unit : '', default: q.default, station: stationOfNode(n.id), kind: 'input', help: q.help || '' };
            if (q.type === 'shaft') out.push(Object.assign(base, { type: 'enum', options: Object.keys(g.shafts || {}).length ? Object.keys(g.shafts) : ['LP', 'HP'] }));
            else if (q.type === 'bool') out.push(Object.assign(base, { type: 'bool' }));
            else if (q.options || q.type === 'select') out.push(Object.assign(base, { type: 'enum', options: (q.options || []).map(o => (Array.isArray(o) ? o[0] : o)) }));
            else out.push(Object.assign(base, { type: 'number', min: q.min, max: q.max, step: q.step, valid: [q.min, q.max] }));
          }
        }
        return out;
      },
      outputs(ctx = {}) {
        const g = template(ctx.graph), st = stationMap(g), out = [];
        const O = (id, label, symbol, unit, dim, station) => out.push({ id, path: id, group: 'perf', label, symbol, unit, dim, station: station || null, kind: 'output', type: 'number', get: r => num(r && r[id]) });
        O('Fn_N', 'Net thrust', 'Fn', 'N', 'N'); O('Fg_N', 'Gross thrust', 'Fg', 'N', 'N'); O('ramDrag_N', 'Ram drag', 'D ram', 'N', 'N', '0');
        O('Wf_kgps', 'Fuel flow', 'Wf', 'kg/s', 'kg/s'); O('W_kgps', 'Inlet mass flow', 'W2', 'kg/s', 'kg/s', '2'); O('TSFC', 'TSFC', 'TSFC', 'g/(kN·s)', 'tsfc');
        O('shaftPower_W', 'Shaft power', 'P shaft', 'W', 'W'); O('OPR', 'Overall pressure ratio', 'OPR', '', '', '2-3'); O('T3', 'Compressor exit temperature', 'Tt3', 'K', 'K', '3');
        O('P3', 'Compressor exit pressure', 'Pt3', 'Pa', 'Pa', '3'); O('T4', 'Burner exit temperature', 'Tt4', 'K', 'K', '4');
        O('etaThermal', 'Thermal efficiency', 'η th', '', 'frac'); O('etaProp', 'Propulsive efficiency', 'η prop', '', 'frac'); O('etaOverall', 'Overall efficiency', 'η o', '', 'frac');
        O('specThrust', 'Specific thrust', 'Fn/W2', 'N·s/kg', 'sfn'); O('CO2_kgps', 'CO2 flow', 'CO2', 'kg/s', 'kg/s'); O('NOx_kgps', 'NOx flow', 'NOx', 'kg/s', 'kg/s');
        O('mass_kg', 'Engine mass (estimate)', 'm', 'kg', ''); O('TW', 'Thrust / weight', 'T/W', '', '');
        for (const [key, s] of Object.entries(st)) {
          const nm = STATION_NAMES[s] || `Station ${s}`;
          for (const [f, unit] of [['Tt', 'K'], ['Pt', 'Pa'], ['W', 'kg/s']]) out.push({ id: `s${s}.${f}`, path: `links["${key}"].${f}`, group: 'station', label: `${f}${s}, ${nm}`, symbol: `${f}${s}`, unit, dim: unit, station: s, kind: 'output', type: 'number', get: r => num(r && r.links && r.links[key] && r.links[key][f]) });
        }
        return out;
      },
      stations(ctx = {}) { const st = stationMap(template(ctx.graph)); return Object.entries(st).map(([link, id]) => ({ id, name: STATION_NAMES[id] || `Station ${id}`, link })); },
      run(inputs = {}) {
        try { const r = S.solve(template(inputs.graph), inputs.op || {}); r.converged = !!(r.ok && r.converged !== false); if (!r.converged) r.error = (r.errors && r.errors.length ? r.errors.join(' ') : 'The engine did not settle.'); return r; }
        catch (e) { return { converged: false, error: e.message }; }
      },
      /* stated in simulator/sandbox/README.md, "How the physics works, and its limits" */
      assumptions: () => ({
        models: [
          'Gas states are marched through the wiring in flow order with the shared kit\'s real-gas model (JetGas: Walsh & Fletcher cp(T) for air and kerosene products). Hydrogen, methane and ammonia scale the products term and the gas constant. Loops are iterated until they settle.',
          'Compressors and turbines use polytropic efficiency; drive turbines take exactly their shaft\'s power, so shafts always balance. Turbine cooling can be sized from a blade-metal limit.',
          'Nozzles handle choking, con-di expansion, fixed bells and over-expansion. Propellers use actuator-disc momentum theory with a blade efficiency.',
          'Off-design is a fixed-geometry estimate (Mattingly): a choked turbine nozzle fixes flow at Pt4/√Tt4, compressor temperature rise scales with Tt4/Tt2, flat rating holds corrected speed on hot days. A teaching model, not a certification tool.',
          'Mass is a rough component model calibrated to public dry masses (about ±25 %).'
        ],
        references: ['Mattingly, J.D., Elements of Propulsion: Gas Turbines and Rockets, AIAA, 2006.', 'Walsh, P.P. & Fletcher, P., Gas Turbine Performance, 2nd ed., Blackwell, 2004 (through JetGas).']
      }),
      validation: () => S.selfTest(() => {}).rows.map(r => ({ id: r.name, ok: !!r.pass, items: [], detail: r.detail }))
    };
  }
  const num = x => (typeof x === 'number' && Number.isFinite(x) ? x : null);
  const register = Registry => Registry.register(provider());
  return Object.freeze({ provider, register, stationMap });
});
