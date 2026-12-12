#!/usr/bin/env node
/* The simulator standard (kit/sim): units, safe JSON, the model and deck-field registries, the panel's pure parts
   (search, clamp, save/load hardening) and the assumptions view model.
   Usage: node kit/sim/test/sim.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const fs = require('fs'), path = require('path');
const JetTest = require('../../test/harness.js');
const U = require('../units.js'), Safe = require('../safejson.js'), Reg = require('../registry.js'), P = require('../panel.js'), A = require('../assumptions.js');
const Sim = require('../../../simulator/core/engine-sim.js');
const ROOT = path.resolve(__dirname, '../../..');
const t = JetTest.suite('kit/sim');
/* a kit/sim file without its comments */
const code = f => fs.readFileSync(path.join(ROOT, 'kit/sim', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/* ---- units */
t.near('1,500 K = 2,700 °R', U.toDisplay(1500, 'K', 'imp'), 2700, 1e-9);
t.near('101,325 Pa = 14.696 psia', U.toDisplay(101325, 'Pa', 'imp'), 14.6959, 1e-4);
t.near('300 kN = 67,443 lbf', U.toDisplay(300e3, 'N', 'imp'), 67442.68, 0.01);
t.near('TSFC 15.36 g/(kN·s) = 0.5423 lb/(lbf·h) (GLOSSARY factor 0.035304)', U.toDisplay(15.36, 'tsfc', 'imp'), 15.36 * 0.035304, 2e-5);
t.ok('TSFC is spelled g/(kN·s) and lb/(lbf·h)', U.label('tsfc', 'si') === 'g/(kN·s)' && U.label('tsfc', 'imp') === 'lb/(lbf·h)');
t.ok('every dim converts there and back to 1e-12', U.dims().every(d => Math.abs(U.fromDisplay(U.toDisplay(1234.5, d, 'imp'), d, 'imp') / 1234.5 - 1) < 1e-12 && Math.abs(U.fromDisplay(U.toDisplay(1234.5, d, 'si'), d, 'si') / 1234.5 - 1) < 1e-12));
t.ok('every dim the core registries use is in the units table', (() => { const miss = new Set(); for (const a of Sim.ARCHES) for (const v of Sim.variables(a).concat(Sim.healthVariables(a), Sim.outputs(a))) if (!U.known(v.dim)) miss.add(v.dim); return miss.size === 0 || console.log([...miss]); })());
t.ok('format and withUnit', U.format(101325, 'Pa', 'si', 4) === '101.3' && U.withUnit(2000, 'K', 'si', 4) === '2,000 K' && U.format(NaN, 'K', 'si') === '–' && U.withUnit(0.5, 'pct', 'si', 3) === '50%');
t.ok('parse: commas, spaces, typographic minus; undefined for text; null for empty', U.parse('1,234.5') === 1234.5 && U.parse(' −3 ') === -3 && U.parse('abc') === undefined && U.parse('') === null);

/* ---- safe JSON */
t.ok('safe JSON: plain data parses into null-prototype objects', (() => { const r = Safe.parse('{"a":{"b":[1,{"c":2}]}}'); return r.ok && Object.getPrototypeOf(r.value) === null && Object.getPrototypeOf(r.value.a.b[1]) === null && r.value.a.b[1].c === 2; })());
for (const k of ['__proto__', 'constructor', 'prototype']) t.ok(`safe JSON: "${k}" refused and named, nothing polluted`, (() => { const r = Safe.parse(`{"spec":{"fan":{"${k}":{"x":1}}}}`); return !r.ok && r.code === 'key' && r.field === `spec.fan.${k}` && ({}).x === undefined; })());
t.ok('safe JSON: 8 KB cap before parsing (multi-byte counted as bytes)', !Safe.parse('"' + 'é'.repeat(4100) + '"').ok && Safe.parse('"' + 'e'.repeat(8000) + '"').ok && Safe.parse('x'.repeat(50000)).code === 'size');
t.ok('safe JSON: not JSON, and too deep', Safe.parse('{nope').code === 'json' && Safe.parse('['.repeat(20) + ']'.repeat(20)).code === 'depth');

/* ---- model registry */
const core = Reg.get('core');
t.ok('core model registered with every required function', ['variables', 'outputs', 'stations', 'run', 'assumptions', 'validation'].every(f => typeof core[f] === 'function') && core.version === Sim.version);
t.ok('core model: variables = Sim.variables + health (prefixed health.)', core.variables().length === Sim.variables('turbofan').length + Sim.healthVariables('turbofan').length && core.variables().some(v => v.path === 'health.fan.dEff' && v.kind === 'health'));
t.ok('core model: stations include 0, 2, 13, 3, 4, 45 for a turbofan', ['0', '2', '13', '3', '4', '45'].every(s => core.stations().some(x => x.id === s)));
t.ok('core model: run never throws; an unsizable spec comes back unconverged with the message', (() => { const r = core.run({ spec: { arch: 'threeSpool' } }); return r.converged === false && typeof r.error === 'string'; })());
t.ok('register refuses a model without run()', (() => { try { Reg.register({ id: 'x', variables() {}, outputs() {}, stations() {}, assumptions() {}, validation() {} }); return false; } catch (e) { return /run/.test(e.message); } })());

/* ---- deck fields: each maps to a core path, ranges from Sim.variables() */
const F = Reg.deckFields(), vars = new Map(Sim.variables('turbofan').map(v => [v.path, v])), hv = new Map(Sim.healthVariables('turbofan').map(v => [v.path, v]));
t.ok('deck arch turbofan2s is the core\'s turbofan (pilot: the only one)', Reg.ARCH.turbofan2s === 'turbofan' && Reg.DECK_ARCHES.join() === 'turbofan2s');
t.ok('every design field maps to a core spec path that Sim.variables() lists', F.design.every(f => vars.has(f.path)));
t.ok('design ranges are the core validity ranges (scaled), except OPR which the registry declares', F.design.every(f => f.key === 'OPR' || (f.min === Reg.round(vars.get(f.path).valid[0] / f.scale, f.precision) && f.max === Reg.round(vars.get(f.path).valid[1] / f.scale, f.precision))));
t.ok('T4 range stops at the 2,000 K validity limit, not the 2,500 K editable limit', Reg.field('design.T4_K').max === 2000);
t.ok('cal fields map to core health paths fan.dEff, cooling.extra, burner.dPqP, fan.dFlow, bypassNozzle.dArea, inside the core health ranges', F.cal.map(f => f.healthPath).join() === 'fan.dEff,cooling.extra,burner.dPqP,fan.dFlow,bypassNozzle.dArea' && F.cal.every(f => f.min >= hv.get(f.healthPath).min && f.max <= hv.get(f.healthPath).max));
t.ok('rated maps to the core output Fn_N at the SLS rating', F.rated[0].output === 'Fn_N' && Reg.RATED_OP.control.mode === 'rating' && Reg.RATED_OP.alt_m === 0 && Reg.RATED_OP.mach === 0);
t.ok('no range is typed in deck.js (ranges live only in registry.js)', !/\b(min|max|range)\s*:\s*[-\d\[]/.test(code('deck.js')));
t.ok('every field has unit, precision, label, symbol and a JetRef or stated source', ['design', 'rated', 'cal'].every(b => F[b].every(f => typeof f.unit === 'string' && Number.isInteger(f.precision) && f.label && f.symbol && f.ref)));
t.ok('every design field\'s JetRef keys exist', (() => { const J = require('../../reference/reference.js'); return F.design.every(f => (f.ref.match(/esn011\.[a-z]+\.[A-Za-z0-9_]+/g) || []).every(k => J.has(k))); })());

/* ---- panel: search, clamp */
const entries = Sim.variables('turbofan');
t.ok('search: empty query lists everything', P.search(entries, '').length === entries.length);
t.ok('search: by label, by symbol, by station, by path, words AND-ed', P.search(entries, 'bypass ratio').some(e => e.path === 'BPR') && P.search(entries, 'tt4').some(e => e.path === 'burner.T4_K') && P.search(entries, 'station 45').some(e => e.path === 'limits.T45_K') && P.search(entries, 'hpc.effType').length === 1);
t.ok('search: no hit gives an empty list (the panel then shows "No variable matches")', P.search(entries, 'flux capacitor').length === 0 && P.MSG.noMatch === 'No variable matches');
const T4 = entries.find(e => e.path === 'burner.T4_K');
t.ok('clamp: above the validity range -> "Clamped to 2,000 K (the most this model allows)."', (() => { const c = P.clamp(T4, 2400, 'si'); return c.clamped && c.value === 2000 && c.text === 'Clamped to 2,000 K (the most this model allows).'; })());
t.ok('clamp: below, in Imperial units', (() => { const c = P.clamp(T4, 500, 'imp'); return c.value === 900 && c.text === 'Clamped to 1,620 °R (the least this model allows).'; })());
t.ok('clamp: inside the range is untouched', !P.clamp(T4, 1600, 'si').clamped);

/* ---- panel: save, load */
const model = { id: 'core', version: Sim.version, variables: entries, health: Sim.healthVariables('turbofan') };
const good = P.serialize({ model: 'core', modelVersion: Sim.version, spec: { arch: 'turbofan', name: 'Mine', burner: { T4_K: 1650 }, fan: { effType: 'isen' } }, op: { alt_m: 0, mach: 0, control: { mode: 'T4', value: 1600 } }, health: { hpc: { dEff: -0.01 } }, units: 'imp' });
const ok = P.parseSave(good, model);
t.ok('save -> load round trip', ok.ok && ok.data.spec.burner.T4_K === 1650 && ok.data.spec.name === 'Mine' && ok.data.health.hpc.dEff === -0.01 && ok.data.op.control.value === 1600 && ok.data.units === 'imp' && ok.notices.length === 0);
const mod = (f) => { const o = JSON.parse(good); f(o); return JSON.stringify(o); };
const rejects = (label, text, field) => t.ok(`load rejects ${label}, naming "${field}"`, (() => { const r = P.parseSave(text, model); return !r.ok && r.field === field && typeof r.message === 'string' && r.message.length > 0; })());
rejects('a file of another schema', mod(o => { o.schema = 'other/1'; }), 'schema');
rejects('a file with no schema', mod(o => { delete o.schema; }), 'schema');
rejects('a file for another model', mod(o => { o.model = 'workshop'; }), 'model');
rejects('an older model version', mod(o => { o.modelVersion = '0.0.3'; }), 'modelVersion');
rejects('a newer model version', mod(o => { o.modelVersion = '9.0.0'; }), 'modelVersion');
rejects('a non-number in a number field', mod(o => { o.spec.burner.T4_K = 'hot'; }), 'spec.burner.T4_K');
rejects('an enum outside its options', mod(o => { o.spec.fan.effType = 'magic'; }), 'spec.fan.effType');
rejects('an op with a non-finite number', mod(o => { o.op.alt_m = 'high'; }), 'op.alt_m');
rejects('a prototype key', good.replace('"spec": {', '"spec": {"__proto__": {"x": 1},').replace('"spec":{', '"spec":{"__proto__":{"x":1},'), 'spec.__proto__');
t.ok('load rejects malformed JSON and an over-8 KB file with a message', !P.parseSave('{oops', model).ok && /8 KB/.test(P.parseSave(' '.repeat(9000), model).message));
t.ok('load clamps an out-of-range number and says so', (() => { const r = P.parseSave(mod(o => { o.spec.burner.T4_K = 3000; }), model); return r.ok && r.data.spec.burner.T4_K === 2000 && r.notices.some(n => /Clamped to 2,000 K/.test(n.text)); })());
t.ok('load drops an unknown field and names it', (() => { const r = P.parseSave(mod(o => { o.spec.fan.warp = 1; }), model); return r.ok && r.data.spec.fan.warp === undefined && r.notices.some(n => n.field === 'spec.fan.warp'); })());
t.ok('loaded data is null-prototype all the way down', (() => { const r = P.parseSave(good, model); return Object.getPrototypeOf(r.data.spec) === null && Object.getPrototypeOf(r.data.spec.burner) === null; })());
t.ok('panel.js and assumptions.js never write innerHTML', ['panel.js', 'assumptions.js', 'deck.js', 'registry.js', 'adapters/workshop.js'].every(f => !/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(code(f))));

/* ---- assumptions view model */
const am = A.model(core);
t.ok('assumptions: the core\'s ACCURACY statements and references, word for word', am.assumptions.length === Sim.ACCURACY.models.length && am.assumptions[0] === Sim.ACCURACY.models[0] && am.references.length === Sim.ACCURACY.references.length);
t.ok(`assumptions: validation rows from Sim.validate() (${am.validation.passed} of ${am.validation.total} pass)`, am.validation.total === Sim.VALIDATION.length && am.validation.passed === am.validation.total && am.validation.rows[0].items.length > 0);

const r = t.done(process.argv.includes('-v'));
if (r.failed) r.fail.forEach(x => console.log('FAIL ' + x));
console.log(`kit/sim: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
