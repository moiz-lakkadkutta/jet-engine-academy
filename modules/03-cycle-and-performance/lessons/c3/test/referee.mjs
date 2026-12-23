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
for (const p of [root + RUNTIME_SCRIPTS[0], root + RUNTIME_SCRIPTS.find(f => /skills-runtime\.js$/.test(f)), here + '../calc.js', here + '../skills.js']) vm.runInContext(readFileSync(p, 'utf8'), ctx);
const C = ctx.C3, Model = require(root + 'knowledge-tree/src/physics-model.js');
const e = Model.design(), run = Model.run(e, Model.CONDS.cruise, 0.6, Model.buildTable(e, Model.CONDS.cruise)), p = run.perf, MW = 1e6;
/* the bypass nozzle's exit, from the model: its area, and the pressure that makes the model's pressure thrust */
const OUT = 101.325 * ((288.15 - 0.0065 * C.ALT) / 288.15) ** (9.80665 / (0.0065 * 287)), NOZ = { A: run.hw.A18, P0: OUT, Ps: OUT + p.byp.pres / run.hw.A18 / 1000 };
/* one jet by energies alone: thrust fixes the speed; the share is thrust power over the gain in kinetic energy */
const share = m => { const v = C.V0 + C.F / m; return C.F * C.V0 / (m * v * v / 2 - m * C.V0 * C.V0 / 2); };
const flowFor = goal => { let lo = 50, hi = 5000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (share(m) < goal) lo = m; else hi = m; } return lo; };
let cm = 200; while (share(395.1 * (cm / 282) ** 2) < 0.85) cm++;
// [what, calc value, model or second-route value, relative tolerance]
const out = [
  ['declared core jet speed', C.A.V9, p.V9, 5e-4], ['core nozzle not choked (its jet speed is already the spread-out one)', 0, Math.abs(p.core.pres), 1e-9], ['bypass nozzle choked', 1, p.bypChoked ? 1 : 0, 0],
  ['bypass nozzle speed', C.A.VN, p.V19, 5e-4], ['bypass nozzle pressure, kPa', C.A.PN / 1000, NOZ.Ps, 1e-3], ['outside pressure, kPa', C.P0 / 1000, NOZ.P0, 1e-3], ['bypass nozzle area, m²', C.A.AN, NOZ.A, 5e-3], ['effective speed from the nozzle numbers (step 3, slower)', C.A.VN + C.dVp, p.V19e, 1e-3], ['bypass ratio', C.BPR, p.bpr, 2e-3], ['bypass ratio with the design task’s fan and the same core', C.bprOf(C.ANS), 395.1 * (C.ANS / 282) ** 2 / C.Wc - 1, 1e-9],
  ['flight speed V0', C.V0, p.V0, 1e-3], ['bypass effective jet speed', C.V19e, p.V19e, 1e-3], ['fuel power, MW', C.fuel, p.fuelPower / MW, 1e-3], ['power added, MW', C.add, p.jetKE / MW, 1e-3], ['thrust power, MW', C.push, p.thrustPower / MW, 1e-3],
  ['wake, MW (difference of the shown figures)', C.wake, p.wakeKE / MW, 4e-3], ['heat, MW (difference of the shown figures)', C.heat, p.exhaustHeat / MW, 1e-3],
  ['thermal efficiency', C.th, p.etaThermal, 1e-3], ['propulsive efficiency', C.pr, p.etaProp, 1e-3], ['overall efficiency', C.ov, p.etaThermal * p.etaProp, 1e-3],
  ['one jet with all the air: share', C.one.eta, share(C.W2), 1e-6], ['turbojet: share', C.tj.eta, share(C.tj.m), 1e-6], ['air flow for the target, kg/s, unrounded', C.mExact, flowFor(0.85), 1e-6], ['air flow for the target, kg/s, from the figures shown', C.mGoal, 478.5, 0], ['jet speed for the target, m/s, from the figures shown', C.VjGoal, 320.9, 0], ['fan before rounding up, cm: from the figures shown, and unrounded', +C.dGoal.toFixed(1), +(282 * Math.sqrt(flowFor(0.85) / 395.1)).toFixed(1), 0], ['smallest whole-centimetre fan', C.ANS, cm, 0],
  ['fan for 90 %, m', C.steps[0].d, 2.82 * Math.sqrt(flowFor(0.90) / 395.1), 1e-4], ['fan for 95 %, m', C.steps[1].d, 2.82 * Math.sqrt(flowFor(0.95) / 395.1), 1e-4]];
/* the practice draws and the exam problems, by second routes that skills.js does not use. Largest differences over the draws:
   the two-jet energy balance (thrust power + the two wakes − the fuel's own motion = power added), and the best split found by
   trying every share of the hot gas's power, not by Vb = ηt × Vc */
let sd = 20261222; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, W = { bal: 0, ov: 0, split: 0, least: 0, tj: [1e9, 0], prop: 0 };
for (let i = 0; i < 400; i++) { const p = ctx.JetSkills['c3.exam'].gen(rnd, { solo: true }), v = p.steps.map(x => x.v), g = p.givens.map(x => x[1]);
  let V0, w, H, Vc, Vb, mc, mb; if (p.m === 'choked') { let vn, pp, A, p0; [V0, p0, mc, w, H, Vc, mb, vn, pp, A] = g; Vb = (mb * vn + (pp - p0) * 1000 * A) / mb; } else { let n, B; [V0, w, H, n, B, Vc, Vb] = g; mc = v[2] / (1 + B); mb = v[2] - mc; W.bal = Math.max(W.bal, Math.abs(v[0] / (n / 100 * w * H) - 1)); }
  const F = v[p.steps.findIndex(x => /thrust/.test(x.label))] * 1000, wake = (mc + w) * (Vc - V0) ** 2 / 2 + mb * (Vb - V0) ** 2 / 2 - w * V0 * V0 / 2, eta = v[p.steps.findIndex(x => /^Propulsive/.test(x.label))]; W.bal = Math.max(W.bal, Math.abs(100 * F * V0 / (F * V0 + wake) / eta - 1)); W.ov = Math.max(W.ov, Math.abs(100 * F * V0 / (w * H * 1e6) / p.ans - 1)); }
for (let i = 0; i < 200; i++) { const p = ctx.JetSkills['c3.split'].gen(rnd, { solo: true }), v = p.steps.map(x => x.v), [V0, mc, mb, nt, X] = p.givens.map(x => x[1]), N = nt / 100;
  const at = (E, s) => { const c = Math.sqrt(2 * E * s / mc), b = Math.sqrt(V0 * V0 + 2 * N * E * (1 - s) / mb); return mc * (c - V0) + mb * (b - V0); }, best = E => { let lo = 0.01, hi = 0.99; for (let k = 0; k < 90; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (at(E, a) < at(E, b)) lo = a; else hi = b; } return at(E, lo); };
  if (p.m === 'best') W.split = Math.max(W.split, Math.abs(best(X * 1e6) / 1000 / v[2] - 1)); else { let lo = 1e6, hi = 1e8; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (best(m) < X * 1000) lo = m; else hi = m; } W.least = Math.max(W.least, Math.abs(lo / 1e6 / p.ans - 1)); } }
for (const id of ['c3.thermal', 'c3.propulsive', 'c3.overall', 'c3.size']) for (let i = 0; i < 900; i++) { const p = ctx.JetSkills[id].gen(rnd, { solo: true }), G = re => p.givens.find(x => re.test(x[0]))?.[1], V0 = G(/^flight speed/), F = G(/^thrust F/) ?? (/kN/.test(p.unit) ? p.ans : G(/^air flow/) * (G(/^jet speed/) - V0) / 1000); if (!Number.isFinite(F)) continue; if (/turbojet/i.test(p.ctx)) W.tj = [Math.min(W.tj[0], F), Math.max(W.tj[1], F)]; if (/propeller|turboprop/i.test(p.ctx)) W.prop = Math.max(W.prop, F); }
out.push(['exam problems, 400: energy balance, largest difference', 0, W.bal, 1e-9], ['exam problems: overall from thrust power ÷ fuel power', 0, W.ov, 1e-9], ['best split, thrust: largest difference from trying every share', 0, W.split, 1e-9], ['best split, least power: the same', 0, W.least, 1e-9],
  ['early turbojets drawn: least thrust, kN (5 to 20 on the page)', Math.max(5, W.tj[0]), W.tj[0], 0], ['early turbojets drawn: most thrust, kN', Math.min(20.5, W.tj[1]), W.tj[1], 0], ['propellers drawn: most thrust, kN (cap 20)', Math.min(20.05, W.prop), W.prop, 0]);
let bad = 0; for (const [k, a, b, tol] of out) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-9; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, model or second route ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(2)} %)`); }
console.log(bad ? `c3 referee: ${bad} failed` : 'c3 referee: all match'); process.exitCode = bad ? 1 : 0;
