// m2 referee (plan rule 11): the ESN 011 values calc.js computes by the learner's method, against the course engine model at
// take-off (knowledge-tree/src/physics-model.js: run(), triangles()). It also pins the four declared turbine values
// (calc.js A_.HPT_DH, HPT_N, HPT_R, HPT_CX) to the model, so a model change that moves them fails here until JetRef carries
// them (m2-KCR-1), and the chart's efficiency rule to the module's own soderberg() (modules/05-turbomachinery/src/20-physics.js).
//   node modules/05-turbomachinery/lessons/m2/test/referee.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const here = new URL('.', import.meta.url).pathname;
/* the module's functions, cut out of its source by name: stageKin and soderberg, unchanged */
const moduleFns = () => { const src = readFileSync(root + 'modules/05-turbomachinery/src/20-physics.js', 'utf8');
  const cut = name => { const i = src.indexOf(`function ${name}(`); if (i < 0) throw new Error(`20-physics.js has no ${name}()`); let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && !--d) return src.slice(i, k + 1); } };
  return { src, cut }; };
export function pairs() {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(readFileSync(root + RUNTIME_SCRIPTS[0], 'utf8'), ctx);
  vm.runInContext(readFileSync(here + '../calc.js', 'utf8'), ctx);
  const M = ctx.M2, Model = require(root + 'knowledge-tree/src/physics-model.js');
  const e = Model.design(), to = Model.run(e, Model.CONDS.takeoff, 1, Model.buildTable(e, Model.CONDS.takeoff)), t = Model.triangles(to, 1), F = M.fan, H = M.hpt;
  const { cut } = moduleFns(), c2 = vm.createContext({ Math }); vm.runInContext(`const{atan,tan,cos,sin,sqrt,abs,pow,PI,min,max}=Math,deg=x=>x*180/PI,rad=x=>x*PI/180;${cut('stageKin')}\n${cut('soderberg')}\nthis.S=soderberg;`, c2);
  const sod = (p, s, R) => { const o = c2.S(p, s, R); return o.eta; };
  // [what, calc value, model value, relative tolerance]
  return [
    ['declared turbine work, whole turbine', M.A.HPT_DH, to.cyc.dhHPT, 0.0005], ['declared turbine stages', M.A.HPT_N, to.p.hptStages, 0],
    ['declared turbine mean radius', M.A.HPT_R, to.p.hptMeanR, 0.0005], ['declared turbine axial speed', M.A.HPT_CX, t.hpt.Cx, 0.0005],
    ['shaft speed N2 (JetRef)', M.N2, to.perf.N2, 0.0005], ['turbine blade speed', H.U, t.hpt.U, 0.0005], ['turbine loading', H.psi, t.hpt.psi, 0.001], ['turbine flow coefficient', H.phi, t.hpt.Cx / t.hpt.U, 0.001],
    ['turbine change in swirl', H.Vt, t.hpt.dCt, 0.001],
    ['fan blade speed', F.U, t.fan.Utip, 0.0005], ['fan axial speed', F.Cx, t.fan.Cx, 0.005], ['fan loading', F.psi, t.fan.psi, 0.001], ['fan flow coefficient', F.phi, t.fan.phi, 0.005],
    ['fan β₁', F.b1, t.fan.beta1, 0.003], ['fan β₂', F.b2, t.fan.beta2, 0.003],
    ['chart rule = module’s soderberg(), our stage', H.eta, sod(H.phi, H.psi, H.R), 1e-9], ['chart rule = module’s soderberg(), one stage', M.top1.eta, sod(M.top1.phi, M.top1.psi, M.top1.R), 1e-9], ['chart rule = module’s soderberg(), R = 0.5', M.eta(0.8, 1.6, 0.5), sod(0.8, 1.6, 0.5), 1e-9]
  ];
}
if (process.argv[1] && process.argv[1].endsWith('referee.mjs')) {
  let bad = 0; const P = pairs();
  for (const [k, a, b, tol] of P) { const ok = Math.abs(a - b) <= tol * Math.abs(b) + 1e-12; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: calc ${+a.toPrecision(6)}, model ${+b.toPrecision(6)} (allowed ${tol * 100} %)`); }
  console.log(bad ? `m2 referee: ${bad} of ${P.length} failed` : `m2 referee: all ${P.length} match`); process.exitCode = bad ? 1 : 0;
}
