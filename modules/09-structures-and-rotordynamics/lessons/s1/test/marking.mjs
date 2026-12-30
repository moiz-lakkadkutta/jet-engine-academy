// Every problem judged by the page's own judgeNum (practice.js), on the answer shown alone and in every box of the steps: the right value in
// full, to 4 and to 3 figures is right; every named mistake is refused and answered with a named mistake (a soft
// message names none: LP.isSoft). No problem may carry the "keep 4
// figures" message: s1's tolerances take 3-figure working by every taught route (routes.mjs), so it is not needed.
// s1.speed asks for a highest speed: it is a limit, right rounded down and refused rounded up.
// Run by hand it then plants faults in skills.js (in memory), and must see each.
//   node modules/09-structures-and-rotordynamics/lessons/s1/test/marking.mjs [problems per variant]     (unit-page.mjs runs it, so the lessons gate does)
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
export const marking = (N = 200, plant = null) => {
  const require = createRequire(import.meta.url), ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  const run = f => vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: String(f) });
  for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(ROOT + f);
  for (const f of ['calc.js']) run(new URL('../' + f, import.meta.url)); { let t = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'); if (plant) { const n = t.split(plant[0]).length - 1; if (n !== 1) throw new Error(`found ${n} times, not once: ${plant[0]}`); t = t.replace(plant[0], () => plant[1]); } vm.runInContext(t, ctx, { filename: 'skills.js' }); }
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, raw, st) => { const chain = !!st, keyOnly = false; ${cut('  const CLOSE =', '  const miss =')}; return st ? judgeNum(raw, st.v, st.t, st.pool, st.unit, st.last) : judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); };`, ctx);
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const box = (p, i) => { const st = p.steps[i], last = i === p.steps.length - 1, up = new Set(p.steps.slice(0, i).flatMap(x => (x.traps || []).map(t => t[1]))); const t = last ? p.tol : st.tol || Math.abs(st.v) * 0.01, all = [...(st.traps || []), ...(last ? p.traps : [])], gone = all.filter(x => up.has(x[1])).map(x => x[0]); return { v: st.v, t, unit: st.unit ?? p.unit, last, pool: all.filter(x => !up.has(x[1]) && !gone.some(g => Math.abs(g - x[0]) <= t)) }; };
  const T = { problems: 0, right: 0, slips: 0, bad: 0, limits: 0 }, V = {}, typed = (v, n) => { const t = v.toPrecision(n); return /e/.test(t) ? String(+t) : t; },   /* as a learner types it: 17940, never 1.794e+4 */
     plain = v => +v.toPrecision(12) >= 1e-6 && !/e/.test(String(+v.toPrecision(12)));
  for (const id of ['s1.pull', 's1.root', 's1.speed', 's1.ring']) for (const o of [{ solo: true }, {}]) for (let i = 1; i <= N * 14; i++) { const p = ctx.JetSkills[id].gen(rng(i * 7919), o), c = V[p.variant] = V[p.variant] || { bad: 0, ex: '' }; T.problems++;
    const wrong = x => { c.bad++; T.bad++; c.ex = c.ex || x; }; if ([p, ...p.steps].some(x => (x.traps || []).some(t => /at least 4 figures/.test(t[1])))) wrong('carries the keep-4 message');
    for (const [k, a, w] of [[null, p.ans, null], ...p.steps.map((x, k) => [k, x.v, box(p, k)])]) { const at = k == null ? 'answer' : 'box ' + (k + 1);
      const lim = p.limit && (!w || w.last);   /* a limit is right rounded down, and only so: rounded up it gets the note that says why */
      if (lim) for (const n of [4, 3]) { T.limits++; const t = typed(ctx.LP.limitTo(a, p.limit, n, true), n), m = ctx.judge(p, t, w); const near = +t - a <= 1e-5 * a;   /* practice.js: up to 0.001 % over is what a calculator's 6 figures give, and is right */
        if (near ? +t > a && m : !(m && m.close && m.free && /is rounded up, and that goes past the limit/.test(m.msg))) wrong(`${at} ${a}: ${t}, past the limit, got "${m ? m.msg.slice(0, 60) : 'right'}"`); }
      for (const n of [12, 4, 3]) { const t = n > 4 ? String(+a.toPrecision(12)) : typed(lim ? ctx.LP.limitTo(a, p.limit, n) : a, n); if (/e/.test(t)) continue; T.right++; const m = ctx.judge(p, t, w); if (m) wrong(`${at} ${a}, typed ${t}: ${m.msg.slice(0, 60)}`); }
      for (const [x, , o] of w ? w.pool : p.traps) { if (x <= 0 || !plain(x)) continue; if (o && o.soft) continue; const t = String(+x.toPrecision(5)); if (/e/.test(t)) continue; T.slips++; const m = ctx.judge(p, t, w); if (!m) wrong(`${at} ${a}: the mistake ${t} is marked right`); else if (!m.trap && !m.close && !m.unit) wrong(`${at} ${a}: the mistake ${t} is not named: ${m.msg.slice(0, 60)}`); } } }
  if (!T.limits && V['s1.speed:2']) { V['s1.speed:2'].bad++; T.bad++; V['s1.speed:2'].ex = 'the highest speed is not marked as a limit'; }
  return { ...T, variants: V };
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const N = +process.argv[2] || 200, r = marking(N), V = Object.keys(r.variants).length; let bad = r.bad;
  for (const [k, v] of Object.entries(r.variants)) if (v.bad) console.log(`FAIL ${k}: ${v.bad} judged wrongly (${v.ex})`); if (V !== 15) { bad++; console.log(`FAIL ${V} of 15 types came up`); }
  const P = [['the highest speed without its limit', ["ask: 'Highest speed', limit: 'max',", "ask: 'Highest speed',"], /not marked as a limit/], ['a box so wide that a mistake is right', ["v: om(n), unit: 'rad/s', traps", "v: om(n), unit: 'rad/s', tol: om(n), traps"], /marked right/], ['a box so narrow that 3 figures are not enough', ["show: `${sig(n2)} ÷ ${sig(n1)}`, v: q, unit: ''", "show: `${sig(n2)} ÷ ${sig(n1)}`, v: q, tol: 1e-6, unit: ''"], /typed/], ['a step box with the wrong value', ["label: 'New stress', show: `${sig(s1)} MPa × ${sig(q)}`, v: s,", "label: 'New stress', show: `${sig(s1)} MPa × ${sig(q)}`, v: s1,"], /box 2/]];
  let seen = 0; for (const [what, p, says] of P) { const g = Object.values(marking(20, p).variants).filter(v => v.bad && says.test(v.ex)).length; if (g) seen++; console.log(`${g ? 'ok  ' : 'FAIL'} planted: ${what}: ${g ? 'seen' : 'not seen'}`); }
  console.log(`s1 marking: ${r.problems} problems, ${V} variants, ${r.right} right values and ${r.slips} named mistakes typed, ${bad} judged wrongly; ${seen} of ${P.length} planted faults seen; ${r.problems - bad} passed`); process.exit(bad || seen < P.length ? 1 : 0); }
