// The "keep 4 figures" message may only replace a miss. Every problem is judged by the page's own judgeNum (practice.js), with the
// message and without it: a value that gets a free note without it must still get a free note with it, on the answer shown alone and
// in every box of the steps. Also counted: 3-figure working that misses, and what the learner is then told.
//   node modules/03-cycle-and-performance/lessons/c4/test/marking.mjs [problems per variant]     (unit-page.mjs runs it, so the lessons gate does)
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
export const marking = (N = 200, skillsFile = new URL('../skills.js', import.meta.url)) => {
  const require = createRequire(import.meta.url), ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  const run = f => vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: String(f) });
  for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(ROOT + f);
  for (const f of ['calc.js']) run(new URL('../' + f, import.meta.url)); run(skillsFile);
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, raw, st) => { const chain = !!st, keyOnly = false; ${cut('  const CLOSE =', '  const miss =')}; return st ? judgeNum(raw, st.v, st.t, st.pool, st.unit, st.last) : judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); };`, ctx);
  const keep = t => /at least 4 figures until the last step/.test(t[1]), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const box = (p, i) => { const st = p.steps[i], last = i === p.steps.length - 1, up = new Set(p.steps.slice(0, i).flatMap(x => (x.traps || []).map(t => t[1]))); const t = st.tol || Math.abs(st.v) * 0.01, all = [...(st.traps || []), ...(last ? p.traps : [])], gone = all.filter(x => up.has(x[1])).map(x => x[0]); return { v: st.v, t, unit: st.unit ?? p.unit, last, pool: all.filter(x => !up.has(x[1]) && !gone.some(g => Math.abs(g - x[0]) <= t)) }; };
  const bare = p => ({ ...p, traps: p.traps.filter(t => !keep(t)), steps: p.steps.map(x => ({ ...x, traps: (x.traps || []).filter(t => !keep(t)) })) });
  const T = { problems: 0, typed: 0, lost: 0, blamed: 0 }, V = {}, has = p => [p, ...p.steps].some(x => (x.traps || []).some(keep));
  for (const id of ['c4.tsfc', 'c4.specific', 'c4.trip', 'c4.link', 'c4.exam', 'c4.range']) for (const o of [{ solo: true }, {}]) for (let i = 1; i <= N * 14; i++) { const p = ctx.JetSkills[id].gen(rng(i * 7919), o), b = bare(p), c = V[p.variant] = V[p.variant] || { lost: 0, typed: 0, told: 0, miss: 0, plain: 0, blamed: 0, ex: '' }; T.problems++; if (!has(p) && !p.keepAt) continue;
    const spots = [[null, p.ans, p.tol, null, null], ...p.steps.map((x, k) => [k, x.v, x.tol || Math.abs(x.v) * 0.01, box(p, k), box(b, k)])];
    for (const [k, a, , w, wb] of spots) { const e = 10 ** (Math.floor(Math.log10(Math.abs(a))) - 1), r2 = +a.toPrecision(2);
      const vals = [String(r2), r2.toPrecision(3), String(+(Math.trunc(a / e) * e).toPrecision(6)), String(+(Math.trunc(a / e * 10) * e / 10).toPrecision(6)), ...[...Array(17).keys()].map(j => a * (0.984 + j / 500)).flatMap(x => [x.toPrecision(3), x.toPrecision(4)]), ...((k == null ? p.keepAt : p.steps[k].keepAt) || []).flatMap(x => [x.toPrecision(3), x.toPrecision(4)])];
      for (const t of vals) { if (/e/.test(t)) continue; c.typed++; T.typed++; const was = ctx.judge(b, t, wb); if (was?.close && !ctx.judge(p, t, w)?.close) { c.lost++; T.lost++; c.ex = c.ex || `${k == null ? 'answer' : 'box ' + (k + 1)} ${a}, typed ${t}: ${was.msg.slice(0, 40)}`; } }
      if (k == null) for (const x of p.keepAt || []) for (const t of [x.toPrecision(4)]) { const m = ctx.judge(p, t); if (!m || m.close) continue; c.miss++; if (m.trap && /at least 4 figures/.test(m.msg)) c.told++; else if (m.trap) { c.blamed++; T.blamed++; c.exB = c.exB || `${t} for ${a}: ${m.msg.slice(0, 60)}`; } else c.plain++; } } }
  return { ...T, variants: V };
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const A = process.argv.slice(2).filter(a => a[0] !== '-'), r = marking(+A[0] || 200, A[1] && pathToFileURL(A[1])), bad = Object.entries(r.variants).filter(([, v]) => v.lost || v.blamed);
  if (process.argv.includes('--all')) for (const [k, v] of Object.entries(r.variants)) if (v.typed) console.log(`   ${k}: free notes lost ${v.lost}; 3-figure misses ${v.miss}, told ${v.told}, not told ${v.plain}, told of a slip they did not make ${v.blamed}`);
  for (const [k, v] of bad) console.log(`FAIL ${k}: ${v.lost} of ${v.typed} free notes are a miss now (${v.ex}); ${v.blamed} 3-figure workings are told of a slip they did not make (${v.exB})`);
  console.log(`c4 marking: ${r.problems} problems, ${r.typed} typed values, ${Object.keys(r.variants).length} variants, ${r.lost} free notes lost, ${r.blamed} blamed on a slip`); process.exit(bad.length ? 1 : 0); }
