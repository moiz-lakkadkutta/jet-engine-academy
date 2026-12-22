// f2 referee (plan rule 11): the ESN 011 values calc.js uses, against the engine model (knowledge-tree/src/physics-model.js):
// take-off and cruise fuel flow, the cruise speed, and the declared climb line (calc.js A, W_END) against the model's climb
// setting (lever 0.85) flown from Mach 0.25 near the ground to the cruise point. The unit says the climb total agrees "within 3 %".
//   node modules/00-foundations/lessons/f2/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
export function load() {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of [root + RUNTIME_SCRIPTS[0], here + '../calc.js']) vm.runInContext(readFileSync(f, 'utf8'), ctx);
  return ctx.F2;
}
export function pairs() {
  const F = load(), M = require(root + 'knowledge-tree/src/physics-model.js'), e = M.design(), at = (c, lever) => M.run(e, c, lever, M.buildTable(e, c)).perf;
  const to = at(M.CONDS.takeoff, 1), cr = at(M.CONDS.cruise, 0.6), n = 12, W = Array.from({ length: n + 1 }, (_, i) => at({ id: 'climb', alt: F.ALT * i / n, M: 0.25 + (F.M0 - 0.25) * i / n, dT: 0 }, 0.85).Wf);
  const total = W.reduce((a, w, i) => a + w * (i && i < n ? 1 : 0.5), 0) / n * F.A.T_CL;
  /* the four-hour burn added up second by second, not by the learner's three areas */
  let s = 0; for (let t = 0; t < F.A.READ; t++) s += F.flow(t + 0.5);
  let early = 0; for (let t = 0; t < F.tC; t++) early += F.flow(t + 0.5);
  let bow = 0; for (let i = 0; i < 12000; i++) bow += F.curve((i + 0.5) / 10) / 10;
  return [['take-off fuel flow', F.Wto, to.Wf, 0.002], ['cruise fuel flow', F.Wcr, cr.Wf, 0.002], ['cruise speed', F.V0, cr.V0, 0.002],
    ['fuel for each kilometre in cruise', F.kgkm, 1000 * cr.Wf / cr.V0, 0.002], ['climb total (declared line)', F.mCL, total, 0.03],
    ['climb flow at the start (declared)', F.A.A, W[0], 0.08], ['climb flow at the end (declared)', F.A.W_END, W[n], 0.12], ['four-hour burn, second by second', F.b4, s, 1e-6],
    /* the Do's hand values, from the engine model's own cruise point and a tank emptied second by second; the curved flow of step 12, by thin strips */
    ['fuel left when the climb ends', F.H.left, F.A.FUEL - early, 1e-4], ['fuel for a kilometre out', F.H.kmOut, 1000 * cr.Wf / (cr.V0 + F.A.WIND), 0.002], ['fuel for a kilometre home', F.H.kmHome, 1000 * cr.Wf / (cr.V0 - F.A.WIND), 0.002], ['area under the curved flow', F.mCV, bow, 1e-6]];
}
/* the last safe minute, flown in one-second steps with no formula: out at V + wind, home at V − wind, cruise flow */
export function flown(F) {
  const land = T => { let d = 0, m = F.A.FUEL, t = 0; for (; t < T * 60; t++) { m -= F.flow(t + 0.5); d = t < F.tC ? F.A.D_CL * 1000 * (t + 1) / F.tC : d + F.V0 + F.A.WIND; } for (; d > 0; t++) { const k = Math.min(1, d / (F.V0 - F.A.WIND)); m -= F.Wcr * k; d -= F.V0 - F.A.WIND; } return m; };
  let T = 60; while (land(T + 1) >= F.A.RES) T++; return { T, last: land(T), next: land(T + 1) };
}
if (process.argv[1] && process.argv[1].endsWith('referee.mjs')) {
  let bad = 0; const F = load(), g = n => +n.toPrecision(6);
  for (const [k, a, b, tol] of pairs()) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${g(a)}, model ${g(b)} (allowed ${tol * 100} %)`); }
  const w = flown(F), ok = w.T === F.Q.T_ANS && Math.abs(w.last - F.trip(w.T).land) < 1; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} last safe minute: calc ${F.Q.T_ANS}, flown second by second ${w.T} (lands with ${g(w.last)} kg; a minute later ${g(w.next)} kg)`);
  console.log(bad ? `f2 referee: ${bad} failed` : 'f2 referee: all match'); process.exitCode = bad ? 1 : 0;
}
