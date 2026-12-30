// Every number problem judged by the page's own judgeNum (kit/lesson/practice.js), on the answer shown alone and in every box of the steps: the right
// value in full, to 4 and to 3 figures is right; every named mistake is refused and answered with a named mistake. No problem may carry the "keep 4
// figures" message: b1's tolerances take 3-figure working by every taught route (routes.mjs), so it is not needed. Then three faults are planted
// (--own leaves them out).
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/marking.mjs [problems per variant] [another skills.js] [--own]
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const SKILLS = new URL('../skills.js', import.meta.url), IDS = ['b1.count', 'b1.weigh', 'b1.air', 'b1.phi'];
export const marking = (N = 200, skillsFile = SKILLS, text = readFileSync(skillsFile, 'utf8')) => {
  const require = createRequire(import.meta.url), ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  const run = f => vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: String(f) });
  for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(ROOT + f);
  run(new URL('../calc.js', import.meta.url)); vm.runInContext(text, ctx, { filename: 'skills.js' });
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, raw, st) => { const chain = !!st, keyOnly = false; ${cut('  const CLOSE =', '  const miss =')}; return st ? judgeNum(raw, st.v, st.t, st.pool, st.unit, st.last) : judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); };`, ctx);
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const box = (p, i) => { const st = p.steps[i], last = i === p.steps.length - 1, up = new Set(p.steps.slice(0, i).flatMap(x => (x.traps || []).map(t => t[1]))); const t = st.tol || Math.abs(st.v) * 0.01, all = [...(st.traps || []), ...(last ? p.traps : [])], gone = all.filter(x => up.has(x[1])).map(x => x[0]); return { v: st.v, t, unit: st.unit ?? p.unit, last, pool: all.filter(x => !up.has(x[1]) && !gone.some(g => Math.abs(g - x[0]) <= t)) }; };
  const T = { problems: 0, right: 0, slips: 0, bad: 0 }, V = {}, plain = v => +v.toPrecision(12) >= 1e-6 && !/e/.test(String(+v.toPrecision(12)));
  for (const id of IDS) for (const o of [{ solo: true }, {}, { first: true }]) for (let i = 1; i <= (o.first ? N : N * 14); i++) { const p = ctx.JetSkills[id].gen(rng(i * 7919), o), c = V[p.variant] = V[p.variant] || { bad: 0, ex: '' }; T.problems++;
    const wrong = x => { c.bad++; T.bad++; c.ex = c.ex || x; }; if ([p, ...p.steps].some(x => (x.traps || []).some(t => /at least 4 figures/.test(t[1])))) wrong('carries the keep-4 message');
    for (const [k, a, w] of [[null, p.ans, null], ...p.steps.map((x, k) => [k, x.v, box(p, k)])]) { const at = k == null ? 'answer' : 'box ' + (k + 1);
      for (const n of [12, 4, 3]) { const t = n > 4 ? String(+a.toPrecision(12)) : a.toPrecision(n); if (/e/.test(t)) continue; T.right++; const m = ctx.judge(p, t, w); if (m) wrong(`${at} ${a}, typed ${t}: ${m.msg.slice(0, 60)}`); }
      for (const [x] of w ? w.pool : p.traps) { if (x <= 0 || !plain(x)) continue; const t = String(+x.toPrecision(5)); if (/e/.test(t)) continue; T.slips++; const m = ctx.judge(p, t, w); if (!m) wrong(`${at} ${a}: the mistake ${t} is marked right`); else if (!m.trap && !m.close && !m.unit) wrong(`${at} ${a}: the mistake ${t} is not named: ${m.msg.slice(0, 60)}`); } } }
  return { ...T, variants: V };
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const A = process.argv.slice(2).filter(a => a[0] !== '-'), file = A[1] ? pathToFileURL(A[1]) : SKILLS, r = marking(+A[0] || 200, file), text = readFileSync(file, 'utf8'); let bad = r.bad;
  for (const [k, v] of Object.entries(r.variants)) if (v.bad) console.log(`FAIL ${k}: ${v.bad} judged wrongly (${v.ex})`); if (Object.keys(r.variants).length !== 12 * IDS.length) { bad++; console.log(`FAIL ${Object.keys(r.variants).length} variants, not ${12 * IDS.length}`); }
  const PLANTS = [['a tolerance that refuses 3 figures', 'o.tol = Math.max(least(o),', 'o.tol = 1e-9 * Math.max(least(o),', /typed [\d.]+: /, 5], ['a tolerance that takes a mistake', 'o.tol = Math.max(least(o),', 'o.tol = .7 * Math.abs(ans) + 0 * Math.max(least(o),', /is marked right/, 1], ['the keep-4 message', "'That is the oxygen used. How much is left?'", "'That is the oxygen used. Keep at least 4 figures.'", /keep-4/, 5]];
  if (!process.argv.includes('--own')) for (const [name, from, to, sees, n] of PLANTS) { if (text.split(from).length !== 2) { bad++; console.log(`FAIL no single place for the fault "${name}"`); continue; } const x = marking(n, file, text.replace('const again = p =>', 'const again = p => false &&').replace(from, () => to)), hit = Object.values(x.variants).some(v => sees.test(v.ex)); if (!hit) bad++; console.log(`${hit ? 'caught' : 'FAIL not caught:'} ${name}`); }
  console.log(`b1 marking: ${r.problems} problems, ${Object.keys(r.variants).length} variants, ${r.right} right values and ${r.slips} named mistakes typed, ${bad} judged wrongly`); process.exit(bad ? 1 : 0); }
