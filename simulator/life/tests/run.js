#!/usr/bin/env node
// Life Lab self-tests. Usage: node simulator/life/tests/run.js
// Runs the physics self-test with the built-in stand-in cycle, then (if simulator/core/engine-sim.js
// is present) again with the simulator core plugged in, plus core-mode sanity checks.
'use strict';
const path = require('path'), fs = require('fs');
const LM = require('../life-model.js');
let failed = 0;
function report(title, r) {
  console.log('\n== ' + title);
  r.results.forEach(x => console.log((x.pass ? 'PASS ' : 'FAIL ') + x.name + (x.detail ? '  [' + x.detail + ']' : '')));
  console.log(r.passed + ' passed, ' + r.failed + ' failed');
  failed += r.failed;
}
report('Physics self-test (stand-in cycle)', LM.selfTest());
const corePath = path.join(__dirname, '..', '..', 'core', 'engine-sim.js');
if (fs.existsSync(corePath)) {
  const Sim = require(corePath);
  const ok = LM.useCore(Sim);
  const res = [];
  const t = (name, fn) => { try { const v = fn(); res.push({ name, pass: v === true || (v && v.pass), detail: v && v.detail }); } catch (e) { res.push({ name, pass: false, detail: String(e) }); } };
  t('Core loads and matches the take-off point', () => ({ pass: ok, detail: 'EngineSim ' + Sim.version }));
  const L = LM.runLife({ engine: { useCore: true } }, {});
  t('Every powered phase is solved by the core', () => { const src = L.first.phases.map(p => p.cyc.source); return { pass: L.first.phases.filter(p => p.cyc.power >= 0.3).every(p => p.cyc.source === 'core'), detail: src.join(', ') }; });
  t('Wear raises EGT at fixed thrust (about 1 C per C)', () => { const d = LM.normalizeDesign({ engine: { useCore: true } }); const ph = { label: 'corner', hours: 0, power: 1, alt: 0, flag: 'to' }; const a = LM.cycleAt(d, ph, 30, 0, { dEGT: 0 }), b = LM.cycleAt(d, ph, 30, 0, { dEGT: 30 }); const k = (b.EGT_C - a.EGT_C) / 30; return { pass: k > 0.6 && k < 1.5, detail: fmt(k) + ' C per C' }; });
  t('Core-mode baseline life is in the real-world range (5k to 60k cycles)', () => { const s = L.summary; return { pass: s.bladeLimit.life > 5000 && s.bladeLimit.life < 60000 && L.firstRun > 5000 && L.firstRun < 40000, detail: 'blade ' + Math.round(s.bladeLimit.life) + ', first shop visit ' + L.firstRun }; });
  t('Core-mode resonance preset still cracks', () => { const P = LM.PRESETS.resonance; const r = LM.runLife(LM.deepMerge(P.design, { engine: { useCore: true } }), P.ops, { horizon: 5000 }); return { pass: r.grounded, detail: 'margin ' + fmt(r.first.hcf.margin) }; });
  t('Hot day costs life in core mode too', () => { const a = LM.runLife({ engine: { useCore: true } }, { oatC: 15 }), b = LM.runLife({ engine: { useCore: true } }, { oatC: 40 }); return { pass: b.summary.bladeLimit.life < a.summary.bladeLimit.life, detail: Math.round(a.summary.bladeLimit.life) + ' -> ' + Math.round(b.summary.bladeLimit.life) }; });
  report('With the simulator core', { results: res, passed: res.filter(x => x.pass).length, failed: res.filter(x => !x.pass).length });
} else console.log('\n(simulator/core/engine-sim.js not found: core-mode checks skipped)');
function fmt(x) { return Number(x).toFixed(2); }
console.log('\n' + (failed ? failed + ' FAILED' : 'All passed'));
process.exitCode = failed ? 1 : 0;
