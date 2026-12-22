// m3 referee (plan rule 11): the values calc.js declares or computes, against the course engine model at take-off
// (knowledge-tree/src/physics-model.js) and its gas (kit/physics/gas.js, air with a cp that changes with temperature).
// It pins the declared compressor values until JetRef carries them (m3-KCR-1), and re-derives the Do's window from scratch.
//   node modules/05-turbomachinery/lessons/m3/test/referee.mjs
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
export const load = (...files) => { const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of [root + RUNTIME_SCRIPTS[0], ...files.map(f => here + '../' + f)]) vm.runInContext(readFileSync(f, 'utf8'), ctx); return ctx; };
const M = load('calc.js').M3, Model = require(root + 'knowledge-tree/src/physics-model.js'), G = require(root + 'kit/physics/gas.js');
const e = Model.design(), to = Model.run(e, Model.CONDS.takeoff, 1, Model.buildTable(e, Model.CONDS.takeoff)), c = to.cyc, st = c.st, R = 287.05;
const T = [st['25'].T]; for (let i = 1; i <= 11; i++) T.push(G.TofH(G.h(T[0]) + c.hw.dhHPC * i / 11));
const real = i => Math.exp(0.895 * (G.phi(T[i + 1]) - G.phi(T[i])) / R);   // a stage's pressure ratio with real cp
const rows = [   // what, calc, model, relative tolerance
  ['declared compressor work', M.A.HPC_DH, c.hw.dhHPC, 0.0002], ['declared inlet temperature', M.A.T25, st['25'].T, 0.0002], ['inlet pressure', M.P25, st['25'].P, 0.0005], ['air flow', M.W25, st['25'].W, 0.0005],
  ...M.A.T_IN.map((t, i) => [`declared inlet temperature of stage ${i + 1}`, t, T[i], 0.0002]), ['exit temperature (JetRef)', M.T3, T[11], 0.0002],
  ['declared turbine work', M.A.HPT_DH, c.dhHPT, 0.0002], ['declared turbine stages', M.A.HPT_N, to.p.hptStages, 0], ['declared turbine radius', M.A.HPT_R, 0.41, 0], ['the shaft’s powers balance: turbine × 0.995 = compressor', M.A.HPT_DH * st['41'].W * to.p.etaMechHP, M.A.HPC_DH * M.W25, 0.001],
  ['first stage’s pressure ratio, constant cp against real cp', M.first.r, real(0), 0.002], ['last stage’s', M.last.r, real(10), 0.002], ['all eleven multiplied', M.total, c.x.piHPC, 0.005],
  ['blade speed', M.U, 2 * Math.PI * 0.34 * to.perf.N2 / 60, 1e-4], ['ψ at the limit, by the closed form, gives W₂/W₁ = 0.72', M.deH(0.55, M.psiMax(0.55)), 0.72, 1e-9], ['front blade height, from the model’s station 25', M.first.h, (() => { const Cx = 0.55 * M.U, V = M.U * Math.hypot(0.55, (1 - M.S.psi) / 2), t = G.TofH(G.h(T[0]) - V * V / 2), p = st['25'].P * Math.exp((G.phi(t) - G.phi(T[0])) / R); return st['25'].W / (p / R / t * Cx * 2 * Math.PI * 0.34); })(), 0.003]];
let bad = 0; const ok = (g, m) => { if (!g) bad++; console.log(`${g ? 'ok  ' : 'FAIL'} ${m}`); };
for (const [k, a, b, tol] of rows) ok(Math.abs(a - b) <= tol * Math.abs(b) + 1e-12, `${k}: calc ${+a.toPrecision(6)}, model ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(3)} %)`);
/* the Do's window from first principles */
{ const U = 2 * Math.PI * 0.34 * 10500 / 60, res = {}; for (let n = 8; n <= 14; n++) { res[n] = []; for (let p = 40; p <= 70; p++) { const f = p / 100, s = 554100 / n / U / U, d = Math.sqrt((f * f + (1 - s) ** 2 / 4) / (f * f + (1 + s) ** 2 / 4)), V = U * U * (f * f + (1 - s) ** 2 / 4), m = U * Math.sqrt(f * f + (1 + s) ** 2 / 4) / Math.sqrt(1.4 * R * (377.6 - V / 2009)); if (d >= 0.72 && m <= 0.9) res[n].push(p); } }
  console.log('     window by stage count: ' + Object.entries(res).map(([n, a]) => `${n}: ${a.length ? a[0] + '–' + a[a.length - 1] : 'none'}`).join(', '));
  ok(!res[8].length && !res[9].length && !res[10].length && res[11].join() === M.win.join() && M.win.length >= 4 && M.bestN === 11, `eleven is the fewest, at φ = ${M.win.join(', ')} hundredths`);
  const near = [M.win[0] - 1, M.win[0], M.win[M.win.length - 1], M.win[M.win.length - 1] + 1].map(p => M.stage(11, p / 100)); console.log('     at the edges: ' + near.map(s => `φ ${s.phi}: ${s.d.toFixed(4)}, Mach ${s.M.toFixed(4)}`).join('; '));
  ok(near.every(s => Math.abs(s.d - 0.72) > 0.001 && Math.abs(s.M - 0.9) > 0.001), 'no setting at the edges lies on a limit');
  const s10 = M.stage(10, M.needs(10) / 100); ok(s10.M > 0.905, `ten stages need φ ${s10.phi}, and Mach is then ${s10.M.toFixed(4)}`); }
/* every hand value: right to 3 figures passes, each named mistake gets its own reply */
for (const p of M.win) for (const h of M.hand(p)) { if (M.judge(h, String(+h.v.toPrecision(3)))) ok(false, `φ ${p}: ${h.k} refused to 3 figures`); for (const [t, m] of h.traps) if (M.judge(h, String(+t.toPrecision(4))) !== m) ok(false, `φ ${p}: ${h.k}, mistake ${t.toPrecision(4)} got "${M.judge(h, String(+t.toPrecision(4)))}"`); }
console.log(JSON.stringify({ U: M.U, one: M.one, x: M.x, psi: M.S.psi, d: M.S.d, M: M.S.M, h1: M.first.h, h11: M.last.h, pr1: M.first.r, pr11: M.last.r, total: M.total, times: M.times, ex: M.ex.out, cold3: M.cold3, lowhigh: [.45, .65].map(p => [M.deH(p, .37), M.mach(p, .37)]) }));
console.log(bad ? `m3 referee: ${bad} failed` : 'm3 referee: all match'); process.exit(bad ? 1 : 0);
