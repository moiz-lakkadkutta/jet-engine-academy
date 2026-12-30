// Every problem judged by the page's own judgeNum (practice.js), on the answer shown alone and in every box of the steps: the right value in
// full, to 4 and to 3 figures is right; every named mistake is refused and answered with a named mistake. Every "keep 4 figures" message is a
// soft one (it never names a mistake and never takes a right answer), and typed as it stands it is what the learner reads.
// The highest pressure ratio is a limit: right rounded down, and rounded up it gets the free note that says why.
// Then a fault is planted for each and must be caught.
//   node modules/03-cycle-and-performance/lessons/c5/test/marking.mjs [problems per variant]     (unit-page.mjs runs it without the plants; skills.mjs takes its world)
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
export const NUMBER = ['c5.exit', 'c5.meas', 'c5.poly', 'c5.turb'], KEEP = /Keep at least 4 figures until the last step/;
/* the lesson's skills and the page's own marking, in node. edit(text, file) changes a script (skills.js, practice.js, player.js), for a planted fault */
export const world = (edit = t => t) => {
  const win = { JetRef: createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js'), document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }, M = Object.defineProperties({}, Object.getOwnPropertyDescriptors(Math)); win.window = win; { let s = 7; M.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }
  /* plain functions, not a vm context: there every name costs a lookup outside, and 20,000 problems take minutes */
  const run = (t, name) => vm.runInThisContext(`(function (window, document, queueMicrotask, Math) {${t}\n})`, { filename: String(name) })(win, win.document, win.queueMicrotask, M), read = f => readFileSync(f, 'utf8');
  for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(edit(read(ROOT + f), f.split('/').pop()), f);
  run(read(new URL('../calc.js', import.meta.url)), 'calc.js'); run(edit(read(new URL('../skills.js', import.meta.url)), 'skills.js'), 'skills.js');
  const src = edit(read(ROOT + 'kit/lesson/practice.js'), 'practice.js'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  run(`const LP = window.LP, esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, raw, st) => { const chain = !!st, keyOnly = false; ${cut('  const CLOSE =', '  const miss =')}; return st ? judgeNum(raw, st.v, st.t, st.pool, st.unit, st.last, st.ctx, false) : judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); };`, 'judge');
  return win; };
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* a value as a learner types it, to n figures: 1020, not 1.02e+3 */
export const typed = (v, n) => { const t = v.toPrecision(n); return /e/.test(t) ? String(+t) : t; };
export const soft = t => !!(t[2] && t[2].soft);
/* box i as practice.js checkStep sees it: its own mistakes, and in the last box the problem's too, without those named in a box above */
export const box = (p, i) => { const st = p.steps[i], last = i === p.steps.length - 1, up = new Set(p.steps.slice(0, i).flatMap(x => (x.traps || []).filter(t => !soft(t)).map(t => t[1])));
  const t = last ? p.tol : st.tol || Math.max(Math.abs(st.v) * 0.01, 1e-9), more = last ? p.traps : [], gone = more.filter(x => up.has(x[1])).map(x => x[0]); return { v: st.v, t, unit: st.unit ?? p.unit, last, ctx: `${st.label} ${st.show}`, pool: [...(st.traps || []), ...more.filter(x => !up.has(x[1]) && !gone.some(g => Math.abs(g - x[0]) <= t))] }; };
export const marking = (N = 200, edit) => {
  const ctx = world(edit), T = { problems: 0, right: 0, slips: 0, keeps: 0, limits: 0, bad: 0 }, V = {};
  for (const id of NUMBER) for (const o of [{ solo: true }, {}]) for (let i = 1; i <= N * 14; i++) { const p = ctx.JetSkills[id].gen(rng(i * 7919), o), c = V[p.variant] = V[p.variant] || { bad: 0, ex: '' }; T.problems++;
    const wrong = x => { c.bad++; T.bad++; c.ex = c.ex || x; };
    if ([p, ...p.steps].some(x => (x.traps || []).some(t => KEEP.test(t[1]) !== soft(t)))) wrong('a keep-4 message that is not soft, or a soft message of another kind');
    for (const [k, a, w] of [[null, p.ans, null], ...p.steps.map((x, k) => [k, x.v, box(p, k)])]) { const at = k == null ? 'answer' : 'box ' + (k + 1);
      const lim = p.limit && (!w || w.last);
      if (!lim && (!w || w.last) && /^(Highest|Lowest|Largest|Smallest)\b/.test(p.ask)) wrong(`${at}: "${p.ask}" has no limit`);
      if (lim) for (const n of [4, 3]) { T.limits++; const t = typed(ctx.LP.limitTo(a, p.limit, n, true), n), m = ctx.judge(p, t, w), near = +t - a <= 1e-5 * a;   /* up to 0.001 % over is what a calculator's 6 figures give, and is right */
        if (near ? +t > a && m : !(m && m.close && m.free && /is rounded up, and that goes past the limit/.test(m.msg))) wrong(`${at} ${a}: ${t}, past the limit, got "${m ? m.msg.slice(0, 60) : 'right'}"`); }
      for (const n of [12, 4, 3]) { const t = n > 4 ? String(+a.toPrecision(12)) : typed(lim ? ctx.LP.limitTo(a, p.limit, n) : a, n); T.right++; const m = ctx.judge(p, t, w); if (m) wrong(`${at} ${a}, typed ${t}: ${m.msg.slice(0, 60)}`); }
      for (const x of w ? w.pool : p.traps) { const t = String(+x[0].toPrecision(soft(x) ? 12 : 5)); if (x[0] <= 0 || /e/.test(t)) { wrong(`${at} ${a}: the mistake ${x[0]} cannot be typed`); continue; } const m = ctx.judge(p, t, w);
        if (soft(x)) { T.keeps++; if (!m) wrong(`${at} ${a}: ${t} has the keep-4 message and is marked right`); else if (m.trap) wrong(`${at} ${a}: ${t}, 3-figure working, is called a mistake: ${m.msg.slice(0, 60)}`); continue; }
        T.slips++; if (!m) wrong(`${at} ${a}: the mistake ${t} is marked right`); else if (!m.trap && !m.close) wrong(`${at} ${a}: the mistake ${t} is not named: ${m.msg.slice(0, 60)}`); } } }
  return { ...T, variants: V };
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const r = marking(+process.argv[2] || 200), n = Object.keys(r.variants).length; let fail = r.bad ? 1 : 0;
  for (const [k, v] of Object.entries(r.variants)) if (v.bad) console.log(`FAIL ${k}: ${v.bad} judged wrongly (${v.ex})`);
  if (n !== 35) { fail++; console.log(`FAIL ${n} variants were drawn, not 35`); }
  /* each fault: [what, file, text, with, what must then be said]. A text that is not there once, or a thing said without the fault too, fails */
  const own = Object.values(r.variants).map(v => v.ex).join('\n'), plants = [
    ['a mistake inside the tolerance of the answer', 'skills.js', 'const p = g1(r, o); p.traps', 'const p = g1(r, o); p.traps.push([p.ans * 1.001, \'x\']); p.traps', /^answer .*: the mistake .* is marked right/],
    ['a mistake inside the tolerance of a box', 'skills.js', 'const p = g1(r, o); p.traps', 'const p = g1(r, o); p.steps[0].traps.push([p.steps[0].v * 1.001, \'x\']); p.traps', /^box 1 .*: the mistake .* is marked right/],
    ['a keep-4 message that is not soft', 'skills.js', '[v, KEEP, { soft: true }]', '[v, KEEP]', /not soft/],
    ['the highest pressure ratio without its limit', 'skills.js', "limit: 'max', ans: R,", 'ans: R,', /has no limit/],
    ['marking that takes nothing to 3 figures', 'practice.js', 'const ok = x => Math.abs(x - ans) <= tol;', 'const ok = x => Math.abs(x - ans) <= tol / 1e4;', /typed .*: Close/]
  ]; let caught = 0;
  for (const [what, file, a, z, says] of plants) { let n = 0; const m = marking(6, (t, f) => { if (f !== file) return t; n = t.split(a).length - 1; return t.replace(a, () => z); }), ex = Object.values(m.variants).map(v => v.ex).filter(x => says.test(x));
    if (n !== 1) { fail++; console.log(`FAIL planted: "${what}" finds its place ${n} times`); } else if (says.test(own) || !ex.length) { fail++; console.log(`FAIL planted: ${what} is not caught`); } else caught++; }
  console.log(`c5 marking: ${r.problems} problems, ${n} variants, ${r.right} right values, ${r.slips} named mistakes and ${r.keeps} values with the keep-4 message typed, ${r.limits} values past a limit, ${r.bad} judged wrongly; ${caught} of ${plants.length} planted faults caught; ${fail ? fail + ' failed' : 'all passed'}`); process.exit(fail ? 1 : 0); }
