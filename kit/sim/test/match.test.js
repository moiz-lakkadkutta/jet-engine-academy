#!/usr/bin/env node
/* "Match the real engine" (kit/sim/match.js, docs/designs/engine-deck.md §5): the four ICAO points, the score, the
   owner-accepted gap for the standard ESN 011 deck (2026-12-12), out-of-class engines and the Workbench's Engine Lab wiring.
   Usage: node kit/sim/test/match.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const fs = require('fs'), path = require('path');
const JetTest = require('../../test/harness.js');
const M = require('../match.js'), D = require('../deck.js'), Ref = require('../../reference/reference.js');
const t = JetTest.suite('JetMatch');

const c = M.comparator();
t.ok('comparator: GEnx-1B67/P2 from ICAO EEDB 32B, four fuel-flow points, all cited', c.name === 'GEnx-1B67/P2' && M.FRACS.every(f => c.Wf[f] > 0));
t.ok('comparator: fuel flow rises with thrust', c.Wf[7] < c.Wf[30] && c.Wf[30] < c.Wf[85] && c.Wf[85] < c.Wf[100]);

const d0 = D.defaultDeck(), s0 = M.score(d0);
t.ok('standard deck: in class, compared on fuel flow', s0.mode === 'fuel');
t.ok('standard deck uncalibrated: 7% no solution (generic maps at idle), as accepted', s0.points[0].status === 'nosolve');
t.ok('standard deck uncalibrated: 30 / 85 / 100% within 0.3 points of the accepted +20.8 / +7.1 / +7.7%', [20.8, 7.1, 7.7].every((e, i) => Math.abs(s0.points[i + 1].err - e) < 0.3), s0.points.map(p => p.err && p.err.toFixed(1)).join(' '));
t.ok('score line names k / 4, RMS and incomplete', /^Match 0 \/ 4 within 2% · RMS \d+\.\d% · incomplete \(3 of 4\)$/.test(M.line(s0)), M.line(s0));
t.ok('standard deck is not calibrated', !M.calibrated(d0));

const best = D.withCal(d0, { dEffFan: 0.03, dBleedHPT: 0, dPburner: -0.02, dFlowFan: 0.05, dAreaBypass: 0.1 }), sb = M.score(best);
t.ok('best calibration inside the core ranges: 2 / 4 within 2%, RMS 8.9% over 3 solved, as accepted', sb.k === 2 && sb.n === 3 && Math.abs(sb.rms - 8.9) < 0.15, M.line(sb));
t.ok('calibration never changes rated thrust, so the four targets stay put', best.rated.Fn_SLS_N === d0.rated.Fn_SLS_N && sb.points.every((p, i) => p.target === s0.points[i].target));
t.ok('label after locking: "calibrated, RMS 8.9%, incomplete"', M.calibrated(best) && M.label(sb) === 'calibrated, RMS 8.9%, incomplete', M.label(sb));
t.ok('a point over a limit is a miss, named, and left out of the RMS', (() => { const s = M.score(D.withCal(d0, { dEffFan: 0.03, dPburner: -0.02, dAreaBypass: 0.1 })); const p = s.points.find(q => q.status === 'limit'); return !!p && typeof p.why === 'string' && p.err === undefined && s.n === s.points.filter(q => q.err != null).length; })());
t.ok('the gap text states the cause and the best reachable score', /generic compressor maps/.test(M.GAP) && /2 \/ 4 within 2%, RMS 8\.9%/.test(M.GAP));

/* out of class: module 03's CFM56-like preset, frozen */
{
  const L = require('../../../modules/03-cycle-and-performance/_build/src/cyc.js'), FZ = require('../../../modules/03-cycle-and-performance/_build/src/freeze.js');
  const f = FZ.fields(L.CYC, L.CYC.designPreset('cfm')), r = D.fromDesign(f.design), s = M.score(r.deck);
  t.ok('a 140 kN, BPR 5 engine is out of class and compared per unit thrust (TSFC, g/(kN·s))', s.mode === 'perThrust' && s.points.every(p => p.target > 5 && p.target < 12));
}

/* the Workbench wires the Engine Lab to #act=2 and inlines the deck kit in dependency order */
{
  const W = path.join(__dirname, '../../../simulator/workbench'), src = fs.readFileSync(path.join(W, 'src/index.html'), 'utf8'), out = fs.readFileSync(path.join(W, 'index.html'), 'utf8');
  t.ok('Workbench: #act=2 opens the Engine Lab', /hash\.get\('act'\) === '2'\) enterLab\(\)/.test(src));
  const kit = ['kit/reference/reference.js', 'kit/sim/safejson.js', 'kit/sim/deck-migrate.js', 'kit/sim/registry.js', 'kit/sim/deck.js', 'kit/sim/match.js'].map(f => out.indexOf(`data-src="${f}"`));
  t.ok('Workbench: the built page inlines JetRef, safe JSON, migrate, registry, deck, match in order', kit.every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])), kit.join(' '));
  t.ok('Workbench: the course page id is lab under #act=2, workbench otherwise', /'data-course-page', \/\(\^\|\[#&\]\)act=2\(&\|\$\)\/\.test\(location\.hash\) \? 'lab' : 'workbench'/.test(src));
  t.ok('Workbench: Lock calibration is ink, not the accent colour', /\.lab-lock\{background:var\(--wb-text\)/.test(src));
}

const r = t.done(process.argv.includes('-v'));
if (r.failed) r.fail.forEach(x => console.log('FAIL ' + x));
console.log(`JetMatch: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
