// t1's marking is fair, in node: right working is marked right and a named slip is not, on the problems as learners
// get them (after the runtime's redraws), and each skill where rounding on the way costs marks says to keep 4 figures.
// Run by unit-page.mjs, so the lessons gate runs it.   node modules/02-thermofluids/lessons/t1/test/skills.mjs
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
const says = ids => { for (const id of ids) { let n = 0, bad = 0; for (let i = 1; i <= 60; i++) for (const o of [{}, { first: true }]) { const p = ctx.JetSkills[id].gen(rng(i * 104729), o); n++; if (/\b(?:figures|precision)\b/.test(p.ctx)) bad++; } ok(!bad, `${id}: no question says how many figures to keep: the line under the box says it, once (${bad} of ${n} do)`); } };
says(['t1.work', 't1.dT', 't1.power', 't1.sfee']);
{ /* exit temperature of a turbocharger: 4 figures kept on the way pass; cp taken as 1 kJ/(kg·K), 0.4 % off, does not */
  const ps = draws('t1.dT:2', 1000), slip = p => { const [w, T] = G(p); return T + w; };
  const n = pct(ps, p => { const [w, T, c] = G(p); return !right(p, r(T + r(w * 1000 / c, 4), 3)); });
  ok(ps.length === 1000 && n === 0, `t1.dT:2: rise kept to 4 figures, answer to 3: ${n} % refused, want 0`);
  const s = pct(ps, p => right(p, slip(p)) || right(p, r(slip(p), 3))); ok(s === 0, `t1.dT:2: the cp = 1 slip is accepted in ${s} %, want 0`); }
{ /* a turbine's exit temperature: the fall rounded to 3 figures passes; cp = 1 or cold air's cp does not */
  const ps = draws('t1.sfee:3', 1000), n = pct(ps, p => { const [T, w, c] = G(p); return !right(p, r(T - r(w * 1000 / c, 3), 3)); });
  ok(ps.length === 1000 && n <= 1, `t1.sfee:3: fall rounded to 3 figures: ${n} % refused, want at most 1`);
  const s = pct(ps, p => { const [T, w] = G(p); return [T - w, T - w / 1.0045].some(x => right(p, x) || right(p, r(x, 3))); }); ok(s === 0, `t1.sfee:3: cp = 1 or cold air’s cp is accepted in ${s} %, want 0`); }
{ /* the nozzle speed stays tight: cp = 1 gives √(2000 ΔT), only 0.22 % off, so any wider tolerance accepts it */
  const ps = draws('t1.sfee:0', 1000), s = pct(ps, p => right(p, Math.sqrt(2000 * G(p)[1]))); ok(ps.length === 1000 && s === 0, `t1.sfee:0: the cp = 1 slip is accepted in ${s} %, want 0`); }
{ /* shaft power: cp = 1, 0.45 % off, is never marked right, however it is typed; the hair dryer's taught routes are, in full and
     kept to 4 figures. A clashing problem is drawn again, far fewer times than the runtime's limit of 150 (a draw takes 2 or 3 numbers) */
  for (const v of ['t1.power:0', 't1.power:1', 't1.power:2', 't1.power:3']) for (const [mode, o] of [['on your own', { solo: true }], ['guided', {}]]) { const ps = []; let most = 0;
    for (let i = 1; ps.length < 1000 && i < 30000; i++) { let calls = 0; const q = rng(i * 7919), p = ctx.JetSkills['t1.power'].gen(() => (calls++, q()), o); if (p.variant === v) { ps.push(p); most = Math.max(most, calls / 2); } }
    const flow = v === 't1.power:2';   // the mass flow from the power: ṁ = P ÷ (cp × ΔT)
    const marked = (p, x) => [3, 4, 9].map(n => right(p, r(x, n))), div = p => p.unit === 'MW' ? 1e6 : 1e3;
    const s = pct(ps, p => { const [m, a, b] = G(p); return marked(p, flow ? m / a : m * (b - a) * 1000 / div(p)).some(Boolean); }); ok(ps.length === 1000 && s === 0, `${v}, ${mode}: cp = 1 is marked right in ${s} %, want 0`);
    if (v === 't1.power:1') { const n = pct(ps, p => { const [m, a, b, c] = G(p), d = b - a; return [15, 4].some(k => [m * r(c * d, k), r(m * c, k) * d, r(m * d, k) * c].some(x => marked(p, x / div(p)).includes(false))); }); ok(n === 0, `${v}, ${mode}: a taught route, in full or kept to 4 figures, is refused in ${n} %, want 0`); }
    ok(most <= 75, `${v}, ${mode}: at most ${most} draws for one problem, want at most 75 (the limit is 150)`); } }
{ /* "3-figure values along the way" may only take the place of a plain miss. Each value is judged with and without the message, by the
     page's own code (practice.js), alone and box by box: the rounded values themselves, every named slip in full and rounded (also
     where it fits the rounding too), the right answer cut short, and every 3-figure value within 3 % */
  const src = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, i, raw, multi) => { const chain = i !== null, keyOnly = multi && P.steps.some(x => x.key), n = P.steps.length; ${cut('  const isWhole =', ', val =')}; ${cut('  const CLOSE =', '  const miss =')} ${cut('  const stepTol =', '  const checkStep')}
    if (!chain) return judgeNum(raw, P.ans, P.tol, P.traps, P.unit, true); const s = P.steps[i], last = i === n - 1, inp = { value: raw }; ${cut('    const upNamed =', '    if (m && !m.empty')} return m; };`, ctx);
  const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', isK = t => t[1] === KEEP3, hard = ts => (ts || []).filter(t => !isK(t));
  const bare = p => ({ ...p, traps: hard(p.traps), steps: p.steps.map(x => ({ ...x, traps: hard(x.traps) })) }), typed = (x, n) => { const s = x.toPrecision(n); return s.includes('e') ? String(+s) : s; };
  for (const v of ['t1.sfee:0']) { let seen = 0, shown = 0, both = 0, last = 0; const wrong = [];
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
  { let n = 0, no = 0; for (const o of [{ solo: true }, {}]) for (let k = 1; k <= 400; k++) { const p = ctx.JetSkills['t1.work'].gen(rng(k * 7919), o), g = G(p), slip = Math.abs(g[1] - g[0]); if (hard(p.traps).length !== p.traps.length) no++; if (!p.traps.some(t => Math.abs(t[0] - slip) < 1e-9)) continue; n++; const m = ctx.judge(p, null, slip.toFixed(1)); if (!m || !m.trap || !/cp/.test(m.msg)) no++; }
    ok(n > 100 && !no, `t1.work: the temperature difference alone (cp = 1) is always told about cp, never about rounding (${no} of ${n})`); }
}
{ /* "Close, but 0.45 % off" is said only where the value is close: at most 0.6 % from the right one. With natural gas (cp 2,100 to 2,300) the rise
     alone is less than half of the work. Planted: the reply for air given for every gas */
  const IDS = Object.keys(ctx.JetSkills).filter(k => k.startsWith('t1.')), far = () => { let n = 0, gas = 0; const bad = []; for (const id of IDS) for (const o of [{}, { solo: true }, { first: true }]) for (let i = 1; i <= 400; i++) { const p = ctx.JetSkills[id].gen(rng(i * 7919), o); if (p.expr) continue; if (/natural gas/.test(p.ctx)) gas++;
      for (const [x, ts] of [[p.ans, p.traps], ...p.steps.map(s => [s.v, s.traps])]) for (const t of ts || []) if (/0\.45 %/.test(t[1])) { n++; if (Math.abs(t[0] / x - 1) > 0.006) bad.push(`${p.variant}: ${r(t[0], 4)} for ${r(x, 4)}`); } } return { n, gas, bad }; };
  const a = far(); ok(a.n > 1000 && a.gas > 100 && !a.bad.length, `"close, 0.45 % off" is said only of a close value (${a.bad.length} of ${a.n}; ${a.gas} problems with natural gas)${a.bad.length ? ': ' + a.bad[0] : ''}`);
  const src = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), old = src.replaceAll("gas === 'air' ? CP1 : RISE", 'CP1'); IDS.forEach(k => { delete ctx.JetSkills[k]; }); vm.runInContext(old, ctx); const b = far(); ok(old !== src && b.bad.length > 0, `planted: the reply for air given for every gas is seen (${b.bad.length}, ${b.bad[0] || 'nothing'})`); }
console.log(`t1 skills: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
