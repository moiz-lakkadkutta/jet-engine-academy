// c3 referee (plan rule 11): every power, efficiency and speed calc.js works out by the learner's method, against the engine model's
// cruise point (knowledge-tree/src/physics-model.js run(design(), CONDS.cruise, 0.6), the point JetRef's esn011.cruise.* come from).
// It pins the declared core jet speed to the model until JetRef carries it (kit change request c1-KCR-1). The one-jet results and the
// design task's answer are checked by a second route: a search on the kinetic energies, with no use of 2/(1 + Vj/V0).
//   node modules/03-cycle-and-performance/lessons/c3/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
ctx.window = ctx; vm.createContext(ctx);
for (const p of [root + RUNTIME_SCRIPTS[0], here + '../calc.js']) vm.runInContext(readFileSync(p, 'utf8'), ctx);
const C = ctx.C3, Model = require(root + 'knowledge-tree/src/physics-model.js');
const e = Model.design(), p = Model.run(e, Model.CONDS.cruise, 0.6, Model.buildTable(e, Model.CONDS.cruise)).perf, MW = 1e6;
/* one jet by energies alone: thrust fixes the speed; the share is thrust power over the gain in kinetic energy */
const share = m => { const v = C.V0 + C.F / m; return C.F * C.V0 / (m * v * v / 2 - m * C.V0 * C.V0 / 2); };
const flowFor = goal => { let lo = 50, hi = 5000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (share(m) < goal) lo = m; else hi = m; } return lo; };
let cm = 200; while (share(395.1 * (cm / 282) ** 2) < 0.85) cm++;
// [what, calc value, model or second-route value, relative tolerance]
const out = [
  ['declared core jet speed', C.A.V9, p.V9, 5e-4], ['core nozzle not choked (its jet speed is already the spread-out one)', 0, Math.abs(p.core.pres), 1e-9], ['bypass nozzle choked', 1, p.bypChoked ? 1 : 0, 0],
  ['flight speed V0', C.V0, p.V0, 1e-3], ['bypass effective jet speed', C.V19e, p.V19e, 1e-3], ['fuel power, MW', C.fuel, p.fuelPower / MW, 1e-3], ['power added, MW', C.add, p.jetKE / MW, 1e-3], ['thrust power, MW', C.push, p.thrustPower / MW, 1e-3],
  ['wake, MW (difference of the shown figures)', C.wake, p.wakeKE / MW, 4e-3], ['heat, MW (difference of the shown figures)', C.heat, p.exhaustHeat / MW, 1e-3],
  ['thermal efficiency', C.th, p.etaThermal, 1e-3], ['propulsive efficiency', C.pr, p.etaProp, 1e-3], ['overall efficiency', C.ov, p.etaThermal * p.etaProp, 1e-3],
  ['one jet with all the air: share', C.one.eta, share(C.W2), 1e-6], ['turbojet: share', C.tj.eta, share(C.tj.m), 1e-6], ['air flow for the target, kg/s', C.mGoal, flowFor(0.85), 1e-6], ['smallest whole-centimetre fan', C.ANS, cm, 0],
  ['fan for 90 %, m', C.steps[0].d, 2.82 * Math.sqrt(flowFor(0.90) / 395.1), 1e-4], ['fan for 95 %, m', C.steps[1].d, 2.82 * Math.sqrt(flowFor(0.95) / 395.1), 1e-4]];
let bad = 0; for (const [k, a, b, tol] of out) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-9; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, model or second route ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(2)} %)`); }
console.log(bad ? `c3 referee: ${bad} failed` : 'c3 referee: all match'); process.exitCode = bad ? 1 : 0;
