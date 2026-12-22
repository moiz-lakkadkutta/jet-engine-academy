// c2 referee (plan rule 11). The ideal loop has no twin in the engine model (which has losses), so it is checked by a second
// route that shares no formula with calc.js: the squeeze and the expansion are integrated in 20,000 small pressure steps
// (dT = v dp / cp, v = RT/p), work is the sum of v dp, and the best pressure ratios are found by search. The inputs
// (T2, T3 delivered, T4, fuel flow, pressure ratio) are read from JetRef by calc.js.
//   node modules/03-cycle-and-performance/lessons/c2/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
ctx.window = ctx; vm.createContext(ctx);
for (const p of [root + RUNTIME_SCRIPTS[0], here + '../calc.js']) vm.runInContext(readFileSync(p, 'utf8'), ctx);
const C = ctx.C2, GOAL = 0.60;
const cp = 1.0045, R = cp * (1.4 - 1) / 1.4;
const walk = (T, p0, p1, n = 20000) => { let w = 0; const s = Math.log(p1 / p0) / n; for (let i = 0; i < n; i++) { const a = R * T * s, b = R * (T + a / cp) * s, d = (a + b) / 2; w += d; T += d / cp; } return { T, w }; };
const loop = (r, T4, n) => { const up = walk(288.15, 1, r, n), down = walk(T4, r, 1, n), q = cp * (T4 - up.T); return { T3: up.T, T9: down.T, w: -down.w - up.w, q, eta: (-down.w - up.w) / q }; };
const L = loop(C.OPR, C.T4), H = loop(C.OPR, C.T4 + 200);
let best = { w: 0 }; for (let r = 20; r <= 35; r += 0.05) { const l = loop(r, C.T4, 1500); if (l.w > best.w) best = { ...l, r }; }
let low = 2; while (loop(low, C.T4, 3000).eta < GOAL) low++;
/* perfect parts, real air: calc.js uses Walsh and Fletcher's cp polynomial; here NASA's 7-term cp for N2 and O2 with argon (Glenn/GRI data), and
   the end of each squeeze or expansion is found from entropy by bisection instead of by marching */
const N2 = [[2.95257637, 1.3969004e-3, -4.92631603e-7, 7.86010195e-11, -4.60755204e-15], [3.53100528, -1.23660988e-4, -5.02999433e-7, 2.43530612e-9, -1.40881235e-12]], O2 = [[3.66096065, 6.56365811e-4, -1.41149627e-7, 2.05797935e-11, -1.29913436e-15], [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12]];
const RA = 8.314462618 / 28.9647, pol = (a, T) => a.reduceRight((s, c) => s * T + c, 0), cpN = T => { const i = T > 1000 ? 0 : 1; return RA * (.7808 * pol(N2[i], T) + .2095 * pol(O2[i], T) + .0097 * 2.5); };
const sum = (fn, a, b, n = 400) => { const d = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += fn(a + (i + .5) * d) * d; return s; };
const isen = (T, lnp) => { let lo = 150, hi = 2500; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sum(t => cpN(t) / t, T, m) < RA * lnp) lo = m; else hi = m; } return (lo + hi) / 2; };
const air = r => { const a = isen(288.15, Math.log(r)), b = isen(C.T4, -Math.log(r)), q = sum(cpN, a, C.T4), o = sum(cpN, 288.15, b); return { eta: 1 - o / q, w: q - o }; };
let lowA = 25; while (air(lowA).eta < GOAL) lowA++; let pkA = 25; while (air(pkA + 1).w > air(pkA).w) pkA++;
const out = [['T3 after the squeeze', C.L.T3, L.T3, 1e-4], ['T9 after the expansion', C.L.T9, L.T9, 1e-4], ['heat in', C.L.qin, L.q, 1e-4], ['work per kilogram', C.L.w, L.w, 1e-4], ['efficiency', C.L.eta, L.eta, 1e-4],
  ['work with the hotter flame', C.H.w, H.w, 1e-4], ['efficiency with the hotter flame', C.L.eta, H.eta, 1e-4], ['pressure ratio at the most work', C.rPk, best.r, 0.03], ['most work per kilogram', C.PK.w, best.w, 1e-3], ['lowest whole ratio for the target', C.ANS, low, 0],
  ['real air: efficiency at 40, %', C.etaReal, 100 * air(C.OPR).eta, 5e-3], ['real air: lowest whole ratio for the target', C.rReal, lowA, 0.03], ['real air: ratio at the most work', C.rPkReal, pkA, 0.04],
  ['fire, MW', C.Q, C.Wf * C.LHV, 1e-3], ['work + thrown away = fire', C.Qwork + C.Qlost, C.Q, 1e-9]];
let bad = 0; for (const [k, a, b, tol] of out) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, second route ${+b.toPrecision(6)} (allowed ${tol * 100} %)`); }
console.log(bad ? `c2 referee: ${bad} failed` : 'c2 referee: all match'); process.exitCode = bad ? 1 : 0;
