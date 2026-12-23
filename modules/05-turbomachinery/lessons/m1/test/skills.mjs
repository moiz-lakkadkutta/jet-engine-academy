// m1's marking is fair, in node: right working is marked right and a named slip is not, on the problems as learners
// get them (after the runtime's redraws), and each skill where rounding on the way costs marks says to keep 4 figures.
// Run by unit-page.mjs, so the lessons gate runs it.   node modules/05-turbomachinery/lessons/m1/test/skills.mjs
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);   // the runtime shuffles variants with Math.random: seeded, so every run draws the same problems
const run = f => vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: String(f) });
for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(ROOT + f);
run(new URL('../skills.js', import.meta.url));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const r = (v, n) => +v.toPrecision(n), G = p => p.givens.map(g => g[1]);
/* n served problems of one variant ('t1.dT:2'), and the share of them, in %, for which a test holds */
const draws = (v, n, o = {}) => { const S = ctx.JetSkills[v.split(':')[0]], out = []; for (let i = 1; out.length < n && i < n * 30; i++) { const p = S.gen(rng(i * 7919), o); if (p.variant === v) out.push(p); } return out; };
const pct = (ps, f) => +(100 * ps.filter(f).length / ps.length).toFixed(1);
const right = (p, x) => Math.abs(x - p.ans) <= p.tol;
const KEEP = 'Keep at least 4 figures until the end.';
const says = ids => { for (const id of ids) { let n = 0, bad = 0; for (let i = 1; i <= 60; i++) for (const o of [{}, { first: true }]) { const p = ctx.JetSkills[id].gen(rng(i * 104729), o); n++; if (!p.ctx.endsWith(' ' + KEEP) || p.ctx.split(KEEP).length !== 2) bad++; } ok(!bad, `${id}: every problem ends "${KEEP}" (${bad} of ${n} do not)`); } };
says(['m1.pr', 'm1.inv', 'm1.exam']);
{ /* a step box that is marked to 4 decimals says so in its label: 1.05 for 1.0474 is marked a miss there. The last box is
     the answer, marked with the answer's own tolerance, and 3 figures are enough */
  for (const [v, want] of [['m1.pr:0', [1]], ['m1.pr:1', [1]], ['m1.pr:2', [1, 2]], ['m1.inv:1', [0]]]) { const ps = draws(v, 200), L = ' (4 decimals)';
    const bad = ps.filter(p => p.steps.some((s, i) => s.label.endsWith(L) !== want.includes(i) || (!!s.tol4 && i < p.steps.length - 1) !== want.includes(i))).length;
    ok(ps.length === 200 && !bad, `${v}: "(4 decimals)" on box ${want.map(i => i + 1).join(' and ')} and no other (${bad} of 200 wrong)`);
    const n = pct(ps, p => want.some(i => Math.abs(+p.steps[i].v.toFixed(4) - p.steps[i].v) > 6e-4)); ok(n === 0, `${v}: 4 decimals are enough in those boxes (${n} % refused)`); } }
{ /* pressure ratio: 4 figures kept on the way pass */
  const ps = draws('m1.pr:0', 1000), n = pct(ps, p => { const [dh, T, eta, c, ex] = G(p); return !right(p, r(Math.pow(1 + eta * r(dh * 1000 / c, 4) / T, ex), 4)); }); ok(ps.length === 1000 && n === 0, `m1.pr:0: rise kept to 4 figures: ${n} % refused, want 0`); }
{ /* "3-figure values along the way" may only take the place of a plain miss. Each value is judged with and without the message, by the
     page's own code (practice.js), alone and box by box: the rounded values themselves, every named slip in full and rounded (also
     where it fits the rounding too), the right answer cut short, and every 3-figure value within 3 % */
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, i, raw, multi) => { const chain = i !== null, keyOnly = multi && P.steps.some(x => x.key), n = P.steps.length; ${cut('  const isWhole =', ', val =')}; ${cut('  const CLOSE =', '  const miss =')} ${cut('  const stepTol =', '  const checkStep')}
    if (!chain) return judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); const s = P.steps[i], last = i === n - 1, inp = { value: raw }; ${cut('    const upNamed =', '    if (m && !m.empty')} return m; };`, ctx);
  const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', isK = t => t[1] === KEEP3, hard = ts => (ts || []).filter(t => !isK(t));
  const bare = p => ({ ...p, traps: hard(p.traps), steps: p.steps.map(x => ({ ...x, traps: hard(x.traps) })) }), typed = (x, n) => { const s = x.toPrecision(n); return s.includes('e') ? String(+s) : s; };
  for (const v of ['m1.pr:0', 'm1.pr:1', 'm1.pr:2', 'm1.inv:1', 'm1.exam:0', 'm1.exam:1']) { let seen = 0, shown = 0, both = 0, last = 0; const wrong = [];
    for (const o of [{ solo: true }, {}]) for (const p of draws(v, 150, o)) { const b = bare(p), multi = !!(o.solo && p.multi), n = p.steps.length - 1;
      for (const i of [...(o.solo && !p.multi ? [null] : []), ...p.steps.keys()]) { const s = i === null ? null : p.steps[i], end = i === null || i === n; if (multi && !end && !s.key) continue;
        const ans = end ? p.ans : s.v, all = [...(end ? p.traps : []), ...((s && s.traps) || [])], K = all.filter(isK).map(t => t[0]); if (!K.length) continue;
        const named = hard(all).map(t => t[0]).filter(x => Number.isFinite(x) && x !== 0), e = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - 1), vals = new Set([1, 2].map(k => typed(ans, k)).concat(typed(r(ans, 2), 3), typed(Math.trunc(ans / e) * e, 3), typed(Math.trunc(ans / e * 10) * e / 10, 3)));
        for (const x of [...K, ...named]) for (const k of [3, 4, 7]) vals.add(typed(x, k)); for (let k = -30; k <= 30; k++) vals.add(typed(ans * (1 + k / 1000), 3));
        both += named.filter(x => K.some(k => Math.abs(k - x) <= Math.abs(k) * 0.01)).length;
        for (const t of vals) { seen++; const was = ctx.judge(b, i, t, multi), now = ctx.judge(p, i, t, multi), isNow = !!now && now.msg === KEEP3; if (isNow) { shown++; if (end) last++; }
          const plain = was && !was.close && !was.trap && !was.empty && !was.unit;
          if (JSON.stringify(was) !== JSON.stringify(now) && !(plain && isNow)) wrong.push(`${t} for ${r(ans, 6)}, box ${i}: ${was ? was.msg : 'right'}`); } } }
    ok(!wrong.length, `${v}: the rounding message only takes the place of a plain miss (${wrong.length} of ${seen} values otherwise; ${both} slips fit it too)${wrong.length ? ': ' + wrong[0].slice(0, 160) : ''}`);
    ok(last > 0, `${v}: and it is given, at the answer too (${shown} values, ${last} at the answer)`); }
}
console.log(`m1 skills: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
