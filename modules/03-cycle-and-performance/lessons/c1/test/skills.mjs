// c1's marking is fair, in node: right working is marked right and a named slip is not, on the problems as learners
// get them (after the runtime's redraws), and each skill where rounding on the way costs marks says to keep 4 figures.
// Run by unit-page.mjs, so the lessons gate runs it.   node modules/03-cycle-and-performance/lessons/c1/test/skills.mjs
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);   // the runtime shuffles variants with Math.random: seeded, so every run draws the same problems
const run = f => vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: String(f) });
for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(ROOT + f);
run(new URL('../calc.js', import.meta.url)); run(new URL('../skills.js', import.meta.url));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const r = (v, n) => +v.toPrecision(n), G = p => p.givens.map(g => g[1]);
/* n served problems of one variant ('t1.dT:2'), and the share of them, in %, for which a test holds */
const draws = (v, n, o = {}) => { const S = ctx.JetSkills[v.split(':')[0]], out = []; for (let i = 1; out.length < n && i < n * 30; i++) { const p = S.gen(rng(i * 7919), o); if (p.variant === v) out.push(p); } return out; };
const pct = (ps, f) => +(100 * ps.filter(f).length / ps.length).toFixed(1);
const right = (p, x) => Math.abs(x - p.ans) <= p.tol, hit = (p, xs) => xs.some(x => Math.abs(x - p.ans) > 1e-9 * p.ans && (right(p, x) || right(p, r(x, 3))));   // slips worked out here: the runtime drops a slip inside the tolerance from the problem. A slip that ties the answer exactly (Vj = 2V₀) is the shared clash() check's to catch, whatever the tolerance
const KEEP = 'Keep at least 4 figures until the end.';
const says = ids => { for (const id of ids) { let n = 0, bad = 0; for (let i = 1; i <= 60; i++) for (const o of [{}, { first: true }]) { const p = ctx.JetSkills[id].gen(rng(i * 104729), o); n++; if (!p.ctx.endsWith(' ' + KEEP) || p.ctx.split(KEEP).length !== 2) bad++; } ok(!bad, `${id}: every problem ends "${KEEP}" (${bad} of ${n} do not)`); } };
says(['c1.two']);
{ /* a two-stream turbofan: the fuel slips sit under 1 % from the answer, so the tolerance has to be smaller than they are */
  const two = (p, n) => { const [W, B, f, V0, Vb, Vc] = G(p), c = r(W / (1 + B), n), b = r(W - c, n), j = r(c * (1 + f), n); return r((b * Vb + j * Vc) / 1000, n) - r(W * V0 / 1000, n); };
  for (const v of [0, 1, 2]) { const ps = draws('c1.two:' + v, 1000);
    const drag = pct(ps, p => { const [W, B, f, V0] = G(p), x = p.ans - f * W / (1 + B) * V0 / 1000; return right(p, x) || right(p, r(x, 3)); }), left = pct(ps, p => { const [W, B, f, , , Vc] = G(p), x = p.ans - f * W / (1 + B) * Vc / 1000; return right(p, x) || right(p, r(x, 3)); });
    ok(ps.length === 1000 && drag === 0, `c1.two:${v}: fuel counted in the ram drag is accepted in ${drag} %, want 0`);
    ok(left === 0, `c1.two:${v}: fuel left out is accepted in ${left} %, want 0`);
    const n = pct(ps, p => !right(p, r(two(p, 4), 4))), full = pct(ps, p => !right(p, r(two(p, 12), 3)));
    ok(n <= 1 && full === 0, `c1.two:${v}: right working kept to 4 figures: ${n} % refused, want at most 1; full precision, answer to 3: ${full} %, want 0`); } }
{ const ps = draws('c1.ram:0', 1000), n = pct(ps, p => { const [F, m, V] = G(p); return !right(p, r(r(F, 4) - r(m * V / 1000, 3), 3)); });
  ok(ps.length === 1000 && n <= 1.5, `c1.ram:0: ram drag rounded to 3 figures: ${n} % refused, want at most 1.5`);
  const s = pct(ps, p => { const [F, m, V] = G(p), D = m * V / 1000; return hit(p, [F, D, F + D, F - D * 1000]); }); ok(s === 0, `c1.ram:0: a named slip is accepted in ${s} %, want 0`); }
{ const ps = draws('c1.net:1', 4000), n = pct(ps, p => { const [m, V0, Vj] = G(p); return !right(p, r(r(m * Vj / 1000, 3) - r(m * V0 / 1000, 3), 3)); });
  ok(ps.length === 4000 && n <= 1.5, `c1.net:1: both forces rounded to 3 figures: ${n} % refused, want at most 1.5`);
  const s = pct(ps, p => { const [m, V0, Vj] = G(p); return hit(p, [m * Vj / 1000, m * V0 / 1000, m * (Vj + V0) / 1000, m * (Vj - V0), m * (Vj - V0) ** 2 / 2000]); }); ok(s === 0, `c1.net:1: a named slip is accepted in ${s} %, want 0`); }
{ /* the Watch's bypass push, ṁ₁₉V₁₉: the page asks for 3 figures, so 109 is right */
  const src = readFileSync(new URL('../lesson.js', import.meta.url), 'utf8').split('\n').find(l => /ask: .*What push does that jet give/.test(l)) || '', tol = +(/num: C\.mom19 \/ 1000, tol: ([\d.]+)/.exec(src) || [])[1], a = ctx.C1.mom19 / 1000;
  ok(Math.abs(r(a, 3) - a) <= tol, `Watch, bypass push: ${r(a, 3)} for ${a.toFixed(2)} kN is right (tolerance ${tol})`);
  const near = [ctx.C1.mom9 / 1000, ctx.C1.ram / 1000, ctx.C1.Fn / 1000, ctx.C1.A.V19 * ctx.C1.W9 / 1000]; ok(near.every(x => Math.abs(x - a) > 2 * tol), 'Watch, bypass push: the other pushes are far outside the tolerance'); }
{ /* "3-figure values along the way" may only take the place of a plain miss. Each value is judged with and without the message, by the
     page's own code (practice.js), alone and box by box: the rounded values themselves, every named slip in full and rounded (also
     where it fits the rounding too), the right answer cut short, and every 3-figure value within 3 % */
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, i, raw, multi) => { const chain = i !== null, keyOnly = multi && P.steps.some(x => x.key), n = P.steps.length; ${cut('  const isWhole =', ', val =')}; ${cut('  const CLOSE =', '  const miss =')} ${cut('  const stepTol =', '  const checkStep')}
    if (!chain) return judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); const s = P.steps[i], last = i === n - 1, inp = { value: raw }; ${cut('    const upNamed =', '    if (m && !m.empty')} return m; };`, ctx);
  const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', isK = t => t[1] === KEEP3, hard = ts => (ts || []).filter(t => !isK(t));
  const bare = p => ({ ...p, traps: hard(p.traps), steps: p.steps.map(x => ({ ...x, traps: hard(x.traps) })) }), typed = (x, n) => { const s = x.toPrecision(n); return s.includes('e') ? String(+s) : s; };
  for (const v of ['c1.two:0', 'c1.two:1', 'c1.two:2']) { let seen = 0, shown = 0, both = 0, last = 0; const wrong = [];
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
console.log(`c1 skills: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
