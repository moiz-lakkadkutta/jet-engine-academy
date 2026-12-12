#!/usr/bin/env node
/* The Workshop (simulator/sandbox) registry adapter (kit/sim/adapters/workshop.js, owner decision d10a): it registers
   behind the kit/sim model interface, lists every part dial and the flight condition, names ARP 755 stations on
   standard layouts, runs every template, and reports the Workshop's own validation.
   Usage: node kit/sim/test/workshop.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const JetTest = require('../../test/harness.js');
const Reg = require('../registry.js'), W = require('../adapters/workshop.js'), U = require('../units.js');
const SP = require('../../../simulator/sandbox/src/sandbox-physics.js');
const t = JetTest.suite('Workshop adapter');

const p = W.register(Reg);
t.ok('registers as model "workshop" beside the core', Reg.get('workshop') === p && Reg.list().map(x => x.id).join() === 'core,workshop' && p.extends === null && p.version === SP.version);
const tf = SP.template('turbofan');
const vars = p.variables({ graph: tf });
const nParams = tf.nodes.reduce((a, n) => a + SP.LIB[n.type].params.length, 0);
t.ok(`variables: every part dial of the airliner turbofan (${nParams}) plus 4 flight-condition inputs`, vars.length === nParams + 4);
t.ok('variables: each has path, group, label, symbol, unit, dim, kind input', vars.every(v => v.path && v.group && v.label && typeof v.symbol === 'string' && typeof v.unit === 'string' && typeof v.dim === 'string' && v.kind === 'input' && U.known(v.dim)));
t.ok('variables: numbers carry a validity range with the default inside it', vars.filter(v => v.type === 'number').every(v => Array.isArray(v.valid) && v.default >= v.valid[0] && v.default <= v.valid[1]));
t.ok('variables: the burner exit temperature is a dial at station 4', vars.some(v => v.path === 'nodes.b.params.Tout' && v.unit === 'K' && /4/.test(v.station || '')));
t.ok('variables: a units-converting dim only for SI units (kJ/kg, kW show as written)', vars.every(v => ['kg/s', 'K', 'rpm', 'm', '', 'dK'].includes(v.dim)));
const st = Object.values(W.stationMap(tf));
t.ok(`stations (turbofan): ${st.join(', ')}`, ['2', '13', '21', '3', '4', '45', '5'].every(s => st.includes(s)) && new Set(st).size === st.length);
t.ok('stations: a mixed afterburning fighter gets 16 and 64', (() => { const s = Object.values(W.stationMap(SP.template('fighter'))); return s.includes('16') && s.includes('64') && s.includes('3'); })());
t.ok('stations: a non-standard layout (hybrid-electric) gets none', p.stations({ graph: SP.template('hybrid') }).length === 0);
let allRun = true, stationsFinite = true;
for (const k of Object.keys(SP.TEMPLATES)) {
  const g = SP.template(k), r = p.run({ graph: g });
  if (!r.converged) allRun = false;
  for (const o of p.outputs({ graph: g }).filter(o => o.group === 'station')) if (!(o.get(r) > 0)) stationsFinite = false;
}
t.ok(`run: all ${Object.keys(SP.TEMPLATES).length} templates converge through the adapter`, allRun);
t.ok('outputs: every station Tt, Pt and W is a positive number on every template', stationsFinite);
const r = p.run({ graph: tf, op: { alt_m: 10668, mach: 0.8 } }), direct = SP.solve(SP.template('turbofan'), { alt_m: 10668, mach: 0.8 });
t.ok('run: same thrust and fuel as SandboxPhysics.solve directly', r.Fn_N === direct.Fn_N && r.Wf_kgps === direct.Wf_kgps);
t.ok('outputs: thrust, fuel, TSFC read through get()', (() => { const o = p.outputs({ graph: tf }), by = id => o.find(x => x.id === id).get(r); return by('Fn_N') === r.Fn_N && by('TSFC') === r.TSFC && o.find(x => x.id === 'TSFC').dim === 'tsfc'; })());
t.ok('run: a broken graph comes back unconverged with the reason, never throws', (() => { const g = SP.template('turbofan'); g.nodes.push({ id: 'zz', type: 'warpCore', params: {} }); const q = p.run({ graph: g }); return q.converged === false && /Unknown part/.test(q.error); })());
const v = p.validation();
t.ok(`validation: the Workshop's own self-test rows (${v.filter(x => x.ok).length} of ${v.length} pass)`, v.length >= 90 && v.every(x => x.ok && typeof x.id === 'string'));
t.ok('assumptions: stated limits and sources', p.assumptions().models.length >= 4 && p.assumptions().references.length >= 1);

const res = t.done(process.argv.includes('-v'));
if (res.failed) res.fail.forEach(x => console.log('FAIL ' + x));
console.log(`Workshop adapter: ${res.passed} passed, ${res.failed} failed`);
process.exitCode = res.failed ? 1 : 0;
