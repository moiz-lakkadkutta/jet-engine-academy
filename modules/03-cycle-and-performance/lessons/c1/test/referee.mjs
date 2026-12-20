// c1 referee (plan rule 11): every ESN 011 value calc.js computes by the learner's method, against the engine model's
// cruise point (knowledge-tree/src/physics-model.js run(design(), CONDS.cruise, 0.6), the point JetRef's esn011.cruise.*
// come from). It also pins the four declared nozzle values (calc.js A_.V9, V19, PS19, A19) to the model, so a model change
// that moves them fails here until JetRef carries them (kit change request c1-KCR-1).
//   node modules/03-cycle-and-performance/lessons/c1/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const here = new URL('.', import.meta.url).pathname;
export function pairs() {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(readFileSync(root + RUNTIME_SCRIPTS[0], 'utf8'), ctx);
  vm.runInContext(readFileSync(here + '../calc.js', 'utf8'), ctx);
  const C = ctx.C1, Model = require(root + 'knowledge-tree/src/physics-model.js');
  const e = Model.design(), r = Model.run(e, Model.CONDS.cruise, 0.6, Model.buildTable(e, Model.CONDS.cruise)), p = r.perf;
  const ps19 = r.cyc.amb.P + p.byp.pres / r.hw.A18;
  // [what, calc value, model value, relative tolerance]
  return [
    ['declared V9 (core jet)', C.A.V9, p.V9, 0.0005], ['declared V19 (bypass jet)', C.A.V19, p.V19, 0.0005],
    ['declared Ps19', C.A.PS19, ps19, 0.0005], ['declared A19', C.A.A19, r.hw.A18, 0.0005],
    ['bypass nozzle choked', C.A.PS19 > C.P0 ? 1 : 0, p.bypChoked ? 1 : 0, 0], ['core nozzle not choked (no core pressure term)', 0, Math.abs(p.core.pres), 1e-9],
    ['outside pressure P0 (ISA)', C.P0, r.cyc.amb.P, 0.0005], ['flight speed V0', C.V0, p.V0, 0.002],
    ['bypass mass flow', C.Wb, r.st['18'].W, 0.002], ['core exit mass flow (with fuel)', C.W9, r.st['8'].W, 0.002],
    ['bypass momentum thrust', C.mom19, p.byp.mom, 0.002], ['core momentum thrust', C.mom9, p.core.mom, 0.002],
    ['pressure term', C.Fp, p.byp.pres, 0.003], ['gross thrust', C.Fg, p.Fg, 0.002], ['ram drag', C.ram, p.ram, 0.002],
    ['net thrust (model)', C.Fn, p.F, 0.003], ['net thrust (JetRef esn011.cruise.Fn)', C.Fn, C.FnRef, 0.003]
  ];
}
if (process.argv[1] && process.argv[1].endsWith('referee.mjs')) {
  let bad = 0;
  for (const [k, a, b, tol] of pairs()) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, model ${+b.toPrecision(6)} (allowed ${tol * 100} %)`); }
  console.log(bad ? `c1 referee: ${bad} failed` : 'c1 referee: all match'); process.exitCode = bad ? 1 : 0;
}
