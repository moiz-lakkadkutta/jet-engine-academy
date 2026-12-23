/* The near values exam-stage.mjs types (its NEAR) are near values and nothing else: node kit/lesson/test/near.mjs [unit ...]   no browser
   For 4000 problems of every number skill of the registered units, and some planted ones: none is within the tolerance, none is the answer
   rounded or cut off at 1 to 6 figures, none is answered by a named slip or a soft message of the unit. Such a value gets another note, so a
   check that types it fails in a rare draw (220 for 221.55). Last line: "near: N passed, M failed". */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { existsSync, readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { RUNTIME_SCRIPTS } from '../paths.mjs'; import { pick } from './units.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const SRC = (/^const NEAR = (P => .*);$/m.exec(read('kit/lesson/test/exam-stage.mjs')) || [])[1]; if (!SRC) { console.log('FAIL exam-stage.mjs has no line "const NEAR = P => ...;"'); process.exit(1); }
const world = u => { const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 20261223; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  /* the same text from one formatter per setting: toLocaleString makes a new one at every call, which took 9 tenths of this test's time */
  vm.runInContext('{ const F = {}; Number.prototype.toLocaleString = function (l, o) { return (F[l + JSON.stringify(o)] ||= new Intl.NumberFormat(l, o)).format(this); }; }', ctx);
  for (const f of [...RUNTIME_SCRIPTS, ...(u ? ['calc.js', 'skills.js'].map(f => `${u.src}/${f}`).filter(f => existsSync(ROOT + f)) : [])]) vm.runInContext(read(f), ctx, { filename: f }); return ctx; };
/* the answer written with 1 to 6 figures, rounded or cut: worked out on its digits, not as NEAR does it */
const written = a => { const [d, e] = Math.abs(a).toExponential(12).split('e'), D = d.replace('.', ''); return [1, 2, 3, 4, 5, 6].flatMap(k => [Number(a.toPrecision(k)), Math.sign(a) * Number(`${D[0]}.${D.slice(1, k)}e${e}`)]); };
const wrong = (P, v, LP) => { const x = +v, T = [...(P.traps || []), ...(P.steps[P.steps.length - 1].traps || [])], soft = LP.nearestTrap(x, T.filter(LP.isSoft), P.tol);
  return Math.abs(x - P.ans) <= P.tol ? 'is right' : written(P.ans).some(w => Math.abs(w - x) <= 1e-9 * Math.abs(x)) || LP.roundedTo(v, x, P.ans) || LP.isRounding(x, P.ans) ? 'is the answer rounded or cut off' : soft ? `gets the message "${soft[1].slice(0, 40)}"` : T.some(t => !LP.isSoft(t) && Math.abs(x - t[0]) < Math.abs(x - P.ans)) ? 'is nearer a named slip' : ''; };
if (isMainThread) { const w = world(), near = vm.runInContext(`(${SRC})`, w), P = (ans, tol, traps = []) => ({ ans, tol, traps, steps: [{ v: ans }] });
  for (const [p, no, n] of [[P(221.551, .5), '220', 5], [P(-327.6736, .5), '-330', 5], [P(9.93, .02), '10', 5], [P(271.903, .5, [[270.5, 'Keep at least 4 figures.', { soft: true }]]), '270.761', 2]]) { const v = near(p); ok(!v.includes(no) && v.length >= n && v.every(x => !wrong(p, x, w.LP)), `planted ${p.ans} ± ${p.tol}: ${no} is no near value, and at least ${n} are left (${v.join(', ')})`); } }
const draw = u => { const ctx = world(u), near = vm.runInContext(`(${SRC})`, ctx), rnd = vm.runInContext('Math.random', ctx), bad = []; let n = 0, all = 0;
  for (const [id, S] of Object.entries(ctx.JetSkills)) if (S.kind !== 'formula') for (let i = 0; i < 4000; i++) { const p = S.gen(rnd, { solo: true }); if (!p.steps || p.ans === undefined) continue; n++; for (const v of near(p)) { all++; const why = wrong(p, v, ctx.LP); if (why) bad.push(`${p.kind}: ${v} for ${p.ans} ${why}`); } }
  return { n, all, bad: bad.length, first: bad.slice(0, 3).join('; ') }; };
if (!isMainThread) parentPort.postMessage(draw(workerData));
else { const units = pick(process.argv.slice(2), { skills: true }), got = [], todo = [...units.entries()];   /* four units at a time, each in a thread of its own; the draws of a unit do not depend on the others */
  const LIMIT = +process.env.NEAR_LIMIT || 180, one = u => new Promise(res => { let r = null; const w = new Worker(new URL(import.meta.url), { workerData: u }); w.on('message', m => { r = m; }); w.on('error', e => { r = { error: String(e.message).split('\n')[0] }; }); const late = setTimeout(() => { r = { error: `no answer after ${LIMIT} s` }; w.terminate(); }, LIMIT * 1000); w.on('exit', () => { clearTimeout(late); res(r || { error: 'its thread ended without a result' }); }); });
  await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) { const [i, u] = todo.shift(); got[i] = await one(u); } }));
  units.forEach((u, i) => { const g = got[i]; if (g.error) return ok(false, `${u.unit}: ${g.error}`); ok(g.n > 0, `${u.unit}: problems were drawn`); ok(!g.bad, `${u.unit}: ${g.bad} of ${g.all} near values are something else: ${g.first}`); console.log(`${u.unit}: ${g.all} near values of ${g.n} problems`); });
  console.log(`near: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0); }
