/* ============================================================================
   Self-tests for the transients & failures lab.   Run:  node simulator/transients/tests.js
   1. physics sanity (design point holds still, idle and take-off numbers in range)
   2. every scenario's own "expect" lines (lessons must pass as written;
      challenges must FAIL as written and PASS with their solution lines)
   3. language, replay and determinism checks
   ============================================================================ */
'use strict';
const E = require('./engine.js'), Sim = require('./sim.js'), Lib = require('./scenarios.js');
let pass = 0, fail = 0;
const t0 = Date.now();
function check(name, ok, detail) {
  if (ok) pass++; else fail++;
  console.log((ok ? '  ok   ' : '  FAIL ') + name + (detail ? '  (' + detail + ')' : ''));
}
const only = process.argv[2];

if (!only) {
  console.log('Physics');
  for (const id of ['airliner', 'fighter']) {
    const { sim } = Sim.runScenario('engine ' + id + '\ninit mil\nat 6 end');
    const o = sim.eng.out;
    check(id + ': design point holds at MIL (N1 within 1.5%)', Math.abs(o.N1pct - 100) < 1.5, o.N1pct.toFixed(2) + '%');
    const lim = id === 'airliner' ? [100, 140] : [70, 95];
    check(id + ': MIL thrust ' + lim[0] + '-' + lim[1] + ' kN', o.Fn / 1e3 > lim[0] && o.Fn / 1e3 < lim[1], (o.Fn / 1e3).toFixed(1) + ' kN');
    const { sim: si } = Sim.runScenario('engine ' + id + '\ninit idle\nat 6 end');
    const q = si.eng.out;
    const n2 = id === 'airliner' ? [55, 64] : [52, 62];
    check(id + ': idle N2 ' + n2.join('-') + '%', q.N2pct > n2[0] && q.N2pct < n2[1], q.N2pct.toFixed(1) + '%');
    check(id + ': idle EGT 300-560 C', q.EGT - 273.15 > 300 && q.EGT - 273.15 < 560, (q.EGT - 273.15).toFixed(0) + ' C');
    check(id + ': idle stall margin HPC > 15%', q.smHpc > 0.15, (q.smHpc * 100).toFixed(0) + '%');
  }
  // conservation: at steady state, mass in = mass out
  const { sim } = Sim.runScenario('engine airliner\ninit running\nflight tla=70\nat 4 end');
  const o = sim.eng.out;
  const err = Math.abs(o.W2 + o.Wf - (o.W18 + o.W8 + (o.W25 * 0)) ) / o.W2;
  check('airliner: steady mass balance (inlet + fuel = both nozzles) within 1%', err < 0.01, (err * 100).toFixed(2) + '%');
}

console.log('Scenarios');
for (const sc of Lib.list) {
  if (only && sc.id !== only) continue;
  const { sim, results } = Sim.runScenario(sc.script);
  if (sc.kind === 'challenge') {
    const failsAsGiven = results.some(r => !r.pass);
    check(sc.id + ': challenge fails as given', failsAsGiven, results.map(r => r.detail).join('; '));
    const fixed = Sim.runScenario(sc.script + '\n' + sc.solution);
    const okAll = fixed.results.every(r => r.pass);
    check(sc.id + ': challenge passes with its solution', okAll, fixed.results.filter(r => !r.pass).map(r => r.src + ' -> ' + r.detail).join('; '));
  } else {
    for (const r of results) check(sc.id + ': ' + r.src.replace(/^expect /, ''), r.pass, r.detail);
    const errs = sim.events.filter(e => e.type === 'error');
    check(sc.id + ': script runs without errors', errs.length === 0 && sim.sc.errors.length === 0, errs.map(e => e.text).join('; '));
  }
}

if (!only) {
  console.log('Language, replay, determinism');
  const sc = Sim.parseScenario('engine fighter\nat 1 tla 50 over 2\nexpect never surge\nat x foo\nbogus line');
  check('parser reports bad lines with line numbers', sc.errors.length === 2 && sc.errors[0].line === 4, JSON.stringify(sc.errors));
  const a = Sim.runScenario(Lib.byId('bird').script).sim, b = Sim.runScenario(Lib.byId('bird').script).sim;
  const sa = Sim.series(a, 'N1'), sb = Sim.series(b, 'N1');
  check('runs are deterministic (same seed, same trace)', sa.length === sb.length && sa.every((v, i) => v === sb[i]));
  // seek back and re-run must reproduce the trace
  const c = Sim.create({ scenario: Lib.byId('bird').script });
  Sim.advance(c, 10); const ref = c.eng.out.N1pct;
  Sim.seek(c, 4.3); Sim.advance(c, 10 - 4.3);
  check('seek + replay reproduces the run', Math.abs(c.eng.out.N1pct - ref) < 0.05, ref.toFixed(3) + ' vs ' + c.eng.out.N1pct.toFixed(3));
  // custom fuel law
  const cu = Sim.runScenario('engine airliner\ninit idle\nat 0 set custom "return p.minWf / s.P3;"\nat 1 tla 100\nat 6 end').sim;
  check('custom fuel law takes over (engine stays near idle)', cu.eng.out.N1pct < 30, cu.eng.out.N1pct.toFixed(1) + '%');
  // speed: one simulated minute must run well under real time
  const ts = Date.now(); Sim.runScenario('engine airliner\ninit idle\nat 1 tla 100\nat 60 end'); const ms = Date.now() - ts;
  check('60 s of simulation runs faster than real time x20', ms < 3000, ms + ' ms');
}

console.log('\n' + pass + ' passed, ' + fail + ' failed  (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
process.exit(fail ? 1 : 0);
