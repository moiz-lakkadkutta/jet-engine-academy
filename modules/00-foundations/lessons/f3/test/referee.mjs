// f3 referee (plan rule 11): the numbers in calc.js against the engine model and against a second way to work each one out.
//   node modules/00-foundations/lessons/f3/test/referee.mjs
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), c = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
c.window = c; vm.createContext(c); for (const f of [root + RUNTIME_SCRIPTS[0], new URL('../calc.js', import.meta.url).pathname]) vm.runInContext(readFileSync(f, 'utf8'), c);
const F = c.F3, M = require(root + 'knowledge-tree/src/physics-model.js'), e = M.design(), tri = M.triangles(M.run(e, M.CONDS.takeoff, 1, M.buildTable(e, M.CONDS.takeoff)), 1).fan;
/* the factors by turning the push through every hundredth of a degree: no formula */
const scan = m => { let big = [0, 0], small = [0, 1e9]; for (let i = 0; i < 18000; i++) { const d = i / 100, a = d * Math.PI / 180, x = m[0] * Math.cos(a) + m[1] * Math.sin(a), y = m[2] * Math.cos(a) + m[3] * Math.sin(a), s = Math.sqrt(x * x + y * y); if (s > big[1]) big = [d, s]; if (s < small[1]) small = [d, s]; } return { big, small }; };
/* the lesson's support as two struts at 45°: each gives only along itself, the soft one 7 µm and the stiff one 3 µm for each kN */
const struts = p => { const k = Math.SQRT1_2, s = (p[0] + p[1]) * k * 7, t = (p[0] - p[1]) * k * 3; return [(s + t) * k, (s - t) * k]; };
const A = scan(F.A.SUP), D = scan(F.A.DO), st = struts([0, F.A.PUSH]), g = n => +n.toPrecision(6); let bad = 0;
for (const [k, a, b, tol] of [['axial speed', F.Cx, tri.Cx, 0.01], ['blade speed at mid-span, from the tip speed', F.U, tri.Utip * F.rm / F.rt, 0.001], ['wind felt at mid-span', F.Wrel, Math.hypot(tri.Cx, tri.Utip * F.rm / F.rt), 0.01],
  ['lesson support, large factor', F.sup.big, A.big[1], 1e-6], ['lesson support, its angle', F.sup.at, A.big[0], 1e-3], ['lesson support, small factor', F.sup.small, A.small[1], 1e-6], ['movement across, from the two struts', F.down[0], st[0], 1e-9], ['movement down, from the two struts', F.down[1], st[1], 1e-9],
  ['the Do, softest angle', F.Q.best, D.big[0], 5e-4], ['the Do, whole degree', F.Q.ANS, Math.round(D.big[0]), 0], ['the Do, large factor', F.Q.big, D.big[1], 1e-6], ['the Do, small factor', F.Q.small, D.small[1], 1e-6]]) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${g(a)}, second way ${g(b)} (allowed ${tol * 100} %)`); }
console.log(bad ? `f3 referee: ${bad} failed` : 'f3 referee: all match'); process.exitCode = bad ? 1 : 0;
