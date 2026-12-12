#!/usr/bin/env node
/* Core consumers without a self-test of their own: the Engine Workbench (simulator/workbench) and the Engine Lab
   (simulator/lab) are single HTML pages whose scripts need a browser, and neither has a node or browser self-test.
   This checks, in node, the part of them the core owes: every Sim.<member> and EngineSim.<member> they use, every
   preset they name and every engine method they call exists in the core bundle they load
   (simulator/core/engine-sim.js), so a core change that drops or renames one fails here.
   Usage: node kit/sim/test/consumers.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const fs = require('fs'), path = require('path');
const JetTest = require('../../test/harness.js');
const ROOT = path.resolve(__dirname, '../../..');
const Sim = require(path.join(ROOT, 'simulator/core/engine-sim.js'));
const t = JetTest.suite('core consumers (Workbench, Lab)');
const eng = Sim.design(Sim.presets.highBypassTurbofan);
for (const page of ['simulator/workbench/index.html', 'simulator/lab/index.html']) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  t.ok(`${page} loads the core bundle ../core/engine-sim.js`, /\.\.\/core\/engine-sim\.js/.test(html));
  const members = [...new Set([...html.matchAll(/\b(?:Sim|EngineSim)\.([A-Za-z_$][\w$]*)/g)].map(m => m[1]))];
  const missing = members.filter(m => !(m in Sim));
  t.ok(`${page}: all ${members.length} core members it uses exist (${members.join(', ')})`, members.length > 5 && missing.length === 0, 'missing ' + missing.join(', '));
  const presets = [...new Set([...html.matchAll(/Sim\.presets\.([A-Za-z_]\w*)/g)].map(m => m[1]))];
  t.ok(`${page}: every preset it names exists (${presets.join(', ') || 'none by name'})`, presets.every(k => Sim.presets[k]));
  const methods = [...new Set([...html.matchAll(/\.(run|sweep|mission|transient|mapCurves)\(/g)].map(m => m[1]))];
  t.ok(`${page}: every engine method it calls exists (${methods.join(', ')})`, methods.every(m => typeof eng[m] === 'function'));
}
const res = t.done(process.argv.includes('-v'));
if (res.failed) res.fail.forEach(x => console.log('FAIL ' + x));
console.log(`core consumers: ${res.passed} passed, ${res.failed} failed`);
process.exitCode = res.failed ? 1 : 0;
