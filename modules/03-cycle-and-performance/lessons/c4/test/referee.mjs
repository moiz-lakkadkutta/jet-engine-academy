// c4 referee (plan rule 11): the cruise values calc.js computes the learner's way, against the course engine model's cruise point
// (knowledge-tree/src/physics-model.js, the point JetRef's esn011.cruise.* come from). It pins the declared values (thermal
// efficiency, the two jet speeds) to the model. The simple one-jet model is checked by a route that shares no formula with
// calc.js: the energy each kilogram gains and the energy the push uses, and a search over whole specific thrusts for the task.
//   node modules/03-cycle-and-performance/lessons/c4/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
ctx.window = ctx; vm.createContext(ctx);
for (const p of [root + RUNTIME_SCRIPTS[0], here + '../calc.js']) vm.runInContext(readFileSync(p, 'utf8'), ctx);
const C = ctx.C4, M = require(root + 'knowledge-tree/src/physics-model.js'), e = M.design(), p = M.run(e, M.CONDS.cruise, 0.6, M.buildTable(e, M.CONDS.cruise)).perf;
/* one jet, from energy: fuel each second = (energy given to the air) ÷ thermal ÷ H */
const burn = fs => { const w = C.F * 1000 / fs, v = C.V0 + fs, kin = w * (v * v - C.V0 * C.V0) / 2, fuel = kin / 0.44 / (C.LHV * 1e6); return { c: fuel * 1000 / C.F, t: fuel * 2 * 8 * 3600 / 1000, p: C.F * 1000 * C.V0 / kin }; };
const L = burn(C.fs), X = burn(500); let best = 40; while (burn(best + 1).t <= C.A.LIMIT) best++;
const out = [['flight speed', C.V0, p.V0, 0.002], ['TSFC at cruise', C.tsfc, p.tsfc, 0.002], ['specific thrust', C.fs, p.specThrust, 0.002], ['overall efficiency', C.etaO, p.etaOverall, 0.002], ['fuel power, MW', C.fuelMW, p.fuelPower / (p.fuelPower > 1e4 ? 1e6 : 1), 0.002], ['thrust power, MW', C.thrustMW, p.thrustPower / (p.thrustPower > 1e4 ? 1e6 : 1), 0.002],
  ['declared thermal efficiency', C.A.ETA_TH, p.etaThermal, 0.002], ['declared core jet speed', C.V9, p.V9e, 0.002], ['declared bypass jet speed', C.V19, p.V19e, 0.002],
  ['one jet: TSFC at ESN 011’s specific thrust', C.HERE.c, L.c, 1e-9], ['one jet: propulsive efficiency', C.HERE.p, L.p, 1e-9], ['one jet: fuel for the flight', C.HERE.t, L.t, 1e-9], ['fighter-class: TSFC', C.FAST.c, X.c, 1e-9],
  ['the model’s propulsive efficiency is lower (two jets)', p.etaProp < C.HERE.p ? 1 : 0, 1, 0], ['the gap to the real TSFC is all in it', C.HERE.c * C.HERE.p / p.etaProp, C.tsfc, 0.002],
  ['design task: highest whole specific thrust', C.ANS, best, 0], ['JetRef TSFC at cruise', C.tsfc, ctx.JetRef.val ? ctx.JetRef.val('esn011.cruise.TSFC') : ctx.LP.ref('esn011.cruise.TSFC'), 0.001], ['JetRef TSFC at take-off', C.tsfcTO, ctx.LP.ref('esn011.takeoff.TSFC'), 0.001]];
let bad = 0; for (const [k, a, b, tol] of out) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, second route ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(2)} %)`); }
console.log(bad ? `c4 referee: ${bad} failed` : `c4 referee: all ${out.length} match`); process.exitCode = bad ? 1 : 0;
