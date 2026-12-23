// c4 referee (plan rule 11): the cruise values calc.js computes the learner's way, against the course engine model's cruise point
// (knowledge-tree/src/physics-model.js, the point JetRef's esn011.cruise.* come from). It pins the declared values (thermal
// efficiency, the two jet speeds) to the model. The simple one-jet model is checked by a route that shares no formula with
// calc.js: the energy each kilogram gains and the energy the push uses, and a search over whole specific thrusts for the task. Exam depth: the
// full thrust equation is checked on the whole engine in newtons, the range by flying the cruise in small steps of time.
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
{ /* the unit change by hand: 1 lbf is 0.45359237 kg × 9.80665 m/s² */
  const lb = 0.45359237, lbf = lb * 9.80665; out.push(['1 g/(kN·s) in lb/(lbf·h)', C.LB, (0.001 / lb) / (1000 / lbf) * 3600, 1e-9], ['fuel each hour, both engines, t', C.tph, 2 * p.tsfc * C.F * 3600 / 1e6, 0.002], ['the wind behind the fighter-class engine: share that pushes', C.FAST.p, X.p, 1e-9]); }
{ /* exam depth: every problem's printed numbers, worked another way */
  ctx.JetSkills = undefined; for (const f of RUNTIME_SCRIPTS) if (/skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(root + f, 'utf8'), ctx); vm.runInContext(readFileSync(here + '../skills.js', 'utf8'), ctx);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; let worst = [0, 0, 0, 0], n = [0, 0], air = 0;
  for (let i = 0; i < 600; i++) { const q = ctx.JetSkills['c4.exam'].gen(r, { solo: true }), [V, W, wf, Vj, A, pj, p0, D, h] = q.givens.map(g => g[1]), N = (W + wf) * Vj - W * V + 1000 * (pj - p0) * A, fuel = wf / N * 1000 * D * 3600 * h / 1000; n[0]++;
    worst[0] = Math.max(worst[0], Math.abs(q.steps[1].v * W / N - 1)); worst[1] = Math.max(worst[1], Math.abs(q.ans / fuel - 1));
    const T = Vj * Vj / (1.333 * 287), rho = 1000 * pj / (287 * T); air = Math.max(air, Math.abs(rho * Vj * A / (W * 1.013) - 1)); }   // the jet is at the speed of sound, and its density × speed × area carries the flow
  for (let i = 0; i < 600; i++) { const q = ctx.JetSkills['c4.range'].gen(r, { solo: true }), [V, c, LD, m1, x] = q.givens.map(g => g[1]), dt = 2; let m = m1 * 1000, d = 0, k = c * 1e-6 * 9.81 / LD * dt; n[1]++;
    if (q.m === 'range') { while (m > x * 1000) { const mid = m * (1 - k / 2); m -= mid * k; d += V * dt; } worst[2] = Math.max(worst[2], Math.abs(d / 1000 / q.ans - 1)); }
    else { while (d < x * 1000) { const mid = m * (1 - k / 2); m -= mid * k; d += V * dt; } worst[3] = Math.max(worst[3], Math.abs((m1 - m / 1000) / q.ans - 1)); } }
  out.push([`exam question: specific thrust from the whole engine, ${n[0]} problems, largest gap + 1`, 1 + worst[0], 1, 1e-9], ['exam question: trip fuel from fuel flow ÷ thrust', 1 + worst[1], 1, 1e-9], ['exam question: the jet carries the air and fuel flow given', 1 + air, 1, 0.012], [`Breguet range flown in 2-second steps, ${n[1]} problems`, 1 + worst[2], 1, 0.001], ['Breguet fuel flown in 2-second steps', 1 + worst[3], 1, 0.001]); }
{ /* Practise's 1950s turbojet: its TSFC, from the energy each kilogram gains, stays within 9 % of the published 25.7 g/(kN·s) (0.909 lb/(lbf·h), JT3C-7), and its thermal efficiency near c3's 30 to 40 % */
  let s = 11, n = 0, far = 0, th = [99, 0], c = [99, 0]; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6000; i++) { const q = ctx.JetSkills['c4.link'].gen(r, { solo: true }); if (!/1950s/.test(q.ctx) || q.m !== 'chain') continue; n++; const [V, x, t, H] = q.givens.map(g => g[1]), burn = ((V + x) ** 2 - V * V) / 2 / (t / 100) / (H * 1e6) / x * 1e6; far = Math.max(far, Math.abs(q.ans / burn - 1)); th = [Math.min(th[0], t), Math.max(th[1], t)]; c = [Math.min(c[0], burn), Math.max(c[1], burn)]; }
  out.push([`1950s turbojet, ${n} problems (thermal ${th.join(' to ')} %, TSFC ${c.map(v => v.toFixed(1)).join(' to ')}): TSFC from energy, largest gap + 1`, 1 + far, 1, 0.001], ['1950s turbojet: lowest TSFC beside the published', c[0], 0.909 / 0.0353039, 0.09], ['1950s turbojet: highest TSFC beside the published', c[1], 0.909 / 0.0353039, 0.09]); }
let bad = 0; for (const [k, a, b, tol] of out) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, second route ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(2)} %)`); }
console.log(bad ? `c4 referee: ${bad} failed` : `c4 referee: all ${out.length} match`); process.exitCode = bad ? 1 : 0;
