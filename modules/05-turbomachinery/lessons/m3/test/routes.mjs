// m3 practice, checked on the generators' own output (before the runtime redraws or drops anything) and on the finished problem:
//   1. every taught route is accepted, in every step box and in the answer: always with full or 4-figure in-between values.
//      With 3-figure values a route may miss only where the page asks for 4 figures, and in under 1 % of draws.
//   2. the right value typed to 3 figures is accepted in every box; a box that needs 4 decimals (tol4) says so in its label,
//      and takes the value typed to 4 decimals.
//      The givens list prints 5 figures (practice.js), so a given may have 5.
//   3. no named mistake is accepted, equals the right value, or gets another mistake's reply.
//   4. no question says how many figures to keep (the line under the answer box does); every variant comes round.
//   5. the turbine's power, which the learner does not need, is in every "belief" problem of m3.count, and the sense line says so.
//   6. m3.derive: other correct ways to write each formula are accepted, every trap formula is refused.
//   7. the Watch's number questions, and the Do's hand steps, and its answer worked by hand on both sides.
//   The seeds are fixed: every run gives the same result.
//   node modules/05-turbomachinery/lessons/m3/test/routes.mjs [draws per skill, default 3000]
// Grown from unit m2's test and track D's D-routes-m2.mjs and D-raw-traps-m2.mjs.
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { ROOT, UNIT } from './serve.mjs';
const N = +process.argv[2] || 3000, read = f => readFileSync(`${ROOT}/${f}`, 'utf8');
/* the runtime shuffles the variants with Math.random: seeded, so that every run checks the same problems */
const JetRef = (await import(`${ROOT}/kit/reference/reference.js`)).default;
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, documentElement: {} }, MutationObserver: class { observe() {} disconnect() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
{ let a = 20261222; vm.runInContext('(f => { Math.random = f; })', ctx)(() => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }); }
const run = f => vm.runInContext(read(f), ctx);
run('kit/lesson/player.js'); run('kit/lesson/skills-runtime.js');
const RT = ctx.JetSkillsRT, raw = {}, K = { add: d => { for (const [id, k] of Object.entries(d)) raw[id] = k.gen; RT.add(d); } };
for (const k of Object.keys(RT)) if (k !== 'add') Object.defineProperty(K, k, { get: () => RT[k], set: v => { RT[k] = v; } });
ctx.JetSkillsRT = K; run(UNIT + 'skills.js'); run(UNIT + 'calc.js');
const SK = ctx.JetSkills, LP = ctx.LP, M3 = ctx.M3, PI = Math.PI, at = x => Math.atan(x) * 180 / PI;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sf = (v, n) => v === 0 ? 0 : +v.toPrecision(n), half3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tolOf = (p, i) => i === p.steps.length - 1 ? p.tol : p.steps[i].tol || (p.steps[i].tol4 ? 6e-4 : p.steps[i].unit === '°' ? 0.2 : Math.max(Math.abs(p.steps[i].v) * 0.01, 1e-9));   // practice.js stepTol
const given = (p, re) => { const x = p.givens.find(([l]) => re.test(l)); return x && sf(x[1], 4); };

const full = v => v, CP = 1004.5, EX = 3.5, hy = Math.hypot;
const r4 = c => c === full ? full : v => +v.toFixed(4);   // the boxes that ask for 4 decimals
/* the taught routes: { ans: {name: value}, steps: [{name: value}, …] }, c = the learner's rounding of an in-between value */
const ROUTES = {
  'm3.count'(p, c) { const w = given(p, /total work/), s = given(p, /loading/), N = given(p, /shaft speed/), U0 = N ? speeds(p, c) : { U: given(p, /blade speed/) }, one = {}, x = {}, end = {};
    for (const [k, u] of Object.entries(U0)) { one[k] = s * c(c(u) ** 2) / 1000; x[k] = w / c(one[k]); x[k + ', total loading ÷ ψ'] = c(w * 1000 / c(c(u) ** 2)) / s; } for (const k in x) end[k] = Math.ceil(c(x[k]));
    return { ans: end, steps: [...(N ? [U0] : []), one, x, end] }; },
  'm3.stage'(p, c) { const T = given(p, /inlet/), T2 = given(p, /exit/), e = given(p, /efficiency/), w = given(p, /work/), n = given(p, /stages/) || 1, d4 = r4(c);
    const one = c(w / n), rise = T2 ? { d: T2 - T } : { 'work ÷ cp': one * 1000 / CP, 'whole rise ÷ stages': c(w * 1000 / CP) / n }, t = {}, end = {}; for (const [k, d] of Object.entries(rise)) { t[k] = 1 + c(d) / T; t[k + ', exit ÷ inlet'] = c === full ? (T + d) / T : +(T + c(d)).toFixed(1) / T; }
    if (T2) t['T₂ ÷ T₁'] = T2 / T; for (const [k, q] of Object.entries(t)) { end[k] = d4(q) ** (EX * e); end[k + ', power rounded'] = d4(q) ** c(EX * e); end[k + ', ln'] = Math.exp(c(EX * e) * Math.log(d4(q))); if (c(1.23456) === 1.235) end[k + ', ratio to 4 figures'] = sf(q, 4) ** (EX * e); }   // 1.058, as the page's "4 figures" allows
    return { ans: end, steps: [...(n > 1 ? [{ one: w / n }] : []), rise, t, end] }; },
  'm3.limit'(p, c) { const f = given(p, /flow coeff/), w = given(p, /total work/), n = given(p, /stages/), U = given(p, /blade speed/), S = w ? { 'share first': c(w / n) * 1000 / c(U * U), 'total first': c(w * 1000 / c(U * U)) / n } : { given: p.givens.find(([l]) => /loading/.test(l))[1] }, a = {}, b = {}, end = {};
    for (const [k, s0] of Object.entries(S)) { const s = c(s0), A = hy(f, c((1 + s) / 2)), B = hy(f, c((1 - s) / 2)); a[k] = A; b[k] = B; end[k] = c(B) / c(A); end[k + ', squares first'] = Math.sqrt(c(c(B * B) / c(A * A))); if (U) end[k + ', in m/s'] = c(hy(c(f * U), c(U * c((1 - s) / 2)))) / c(hy(c(f * U), c(U * c((1 + s) / 2)))); }
    return { ans: end, steps: [...(w ? [S] : []), a, b, end] }; },
  'm3.poly'(p, c) { const R = given(p, /pressure ratio/), e = given(p, /efficiency/), T = given(p, /inlet/), x = 1 / (EX * e), d4 = r4(c), t = { '^': R ** d4(x), 'power 1 ÷ rounded 3.5η': R ** d4(1 / c(EX * e)), 'the calculator in one go': R ** (1 / (EX * e)) }, at = {}, end = {};
    for (const [k, q] of Object.entries(t)) { const dT = T * (c(q) - 1); at[k] = p.m === 'exit' ? T * c(q) : dT; at[k + ', exit first'] = p.m === 'exit' ? T + c(dT) : c === full ? T * q - T : +(T * c(q)).toFixed(1) - T; } for (const [k, v] of Object.entries(at)) end[k] = p.m === 'work' ? c(v) * CP / 1000 : v;
    return { ans: end, steps: [{ x }, t, at, ...(p.m === 'work' ? [end] : [])] }; },
  'm3.height'(p, c) { const W = given(p, /mass flow/), C = given(p, /axial/), P = given(p, /pressure/), T = given(p, /temperature/), q0 = given(p, /density/), r = given(p, /radius/), k = p.unit === 'mm' ? 1000 : 1, rho = P ? { 'P ÷ RT': P * 1000 / c(287.05 * T), 'P ÷ R ÷ T': c(P * 1000 / 287.05) / T } : { given: q0 }, A = {}, end = {};
    for (const [n, q] of Object.entries(rho)) { A[n] = W / c(c(q) * C); end[n] = c(A[n]) / c(2 * Math.PI * r) * k; end[n + ', all below the line'] = W / c(c(c(q) * C) * c(2 * Math.PI * r)) * k; } return { ans: end, steps: [...(P ? [rho] : []), A, end] }; }
};
function speeds(p, c) { const n = given(p, /^shaft speed/), r = given(p, /radius/); return { '2πrN/60': c(2 * PI * r) * n / 60, 'ω first, then ωr': c(n * 2 * PI / 60) * r, 'turns a second, then once round': c(n / 60) * c(2 * PI * r) }; }

const hard = traps => (traps || []).filter(t => !LP.isSoft(t));   // the soft reminder names no mistake
const IDS = Object.keys(raw).filter(id => SK[id].kind !== 'formula'), miss = {}, count = {}, variants = {}, bad = { real: [], exact: [], near: [], shown: [], three: [], keep: [], reply: [], temp: [], hidden: [] }; let boxes = 0, draws = 0;
const put = (list, x) => { if (list.length < 5) list.push(x); else list.more = (list.more || 0) + 1; };
for (const id of IDS) for (let i = 1; i <= N; i++) {
  const own = i % 2 ? { solo: true } : {}, q = raw[id](rng(i * 7919 + 13), own); draws++;   // half as the learner's own problem
  { const T = Math.max(q.tol, half3(q.ans) * 1.001), z = q.steps.length - 1, see = (traps, v, tol, w) => hard(traps).forEach(([t, m]) => { const d = Math.abs(t - v); if (d <= 1e-9 * Math.max(1e-9, Math.abs(v))) put(bad.exact, `${id} ${w}: ${m} | ${q.ctx}`); else if (d <= tol) put(bad.near, `${id} ${w}: ${m} | ${q.ctx}`); });
    see(q.traps, q.ans, T, 'answer'); q.steps.forEach((s, j) => see(s.traps, s.v, j === z ? T : tolOf(q, j), `box ${j + 1}`)); }
  { const w = q.givens.find(([l]) => /^total work/.test(l)), igt = /power station/.test(q.ctx); if (w && (id === 'm3.count' || id === 'm3.limit') && w[1] > (igt ? 500 : 650)) put(bad.real, `${id}: ${q.ctx}`); }
  const p = SK[id].gen(rng(i * 104729 + 7), own), V = p.variant, last = p.steps.length - 1; (variants[id] ||= new Set()).add(V);
  p.givens.forEach(([l, v]) => { if (Math.abs(sf(v, 5) - v) > 1e-9 * Math.max(1, Math.abs(v))) put(bad.hidden, `${V}: ${l} = ${v}`); });
  hard(p.traps).forEach(([t, m]) => { if (Math.abs(t - p.ans) <= p.tol) put(bad.shown, `${V}: ${m}`); for (const k of [3, 4]) { const h = LP.nearestTrap(sf(t, k), hard(p.traps), p.tol); if (!h || h[1] !== m) put(bad.reply, `${V}: "${m}" typed as ${sf(t, k)} gets "${h && h[1]}"`); } });
  p.steps.forEach((s, j) => { if (!!s.tol4 !== /\(4 decimals\)/.test(s.label)) put(bad.three, `${V} box ${j + 1}: needs 4 decimals and its label disagree`); });
  [[p.ans, p.tol, 'answer'], ...p.steps.map((s, j) => [s.v, tolOf(p, j), `box ${j + 1}`, s.tol4])].forEach(([v, tol, w, d4]) => { boxes++; if (!(Math.abs((d4 ? +v.toFixed(4) : sf(v, 3)) - v) <= tol)) put(bad.three, `${V} ${w}: ${v} ± ${tol}`); });
  if (/\b4 figures|full precision/.test(p.ctx)) put(bad.keep, `${V}: ${p.ctx}`);
  if (/MW/.test(p.ctx) !== (id === 'm3.count' && /^m3\.count:3$/.test(V)) || /MW/.test(p.ctx) && !(p.givens.some(([l]) => /turbine power/.test(l)) && /You did not need the [\d,]+ MW/.test(p.sense))) put(bad.temp, V);
  for (const [name, c] of [['full', full], ['4 figures', v => sf(v, 4)], ['3 figures', v => sf(v, 3)]]) { const R = ROUTES[id](p, c); if (R.steps.length !== p.steps.length) throw Error(`${V}: ${R.steps.length} steps in the route, ${p.steps.length} in the problem`);
    const see = (o, v, tol, w, d4) => { for (const [n, x] of Object.entries(o)) for (const typed of [x, d4 ? +x.toFixed(4) : sf(x, 3)]) { const k = `${V} ${w}, ${n}, ${name}${typed === x ? '' : ', typed as asked'}`; count[k] = (count[k] || 0) + 1; if (!(Math.abs(typed - v) <= tol)) (miss[k] ||= { n: 0, eg: `${typed} for ${v} ± ${tol}` }).n++; } };
    see(R.ans, p.ans, p.tol, 'answer'); R.steps.forEach((o, j) => see(o, p.steps[j].v, tolOf(p, j), `box ${j + 1}`, p.steps[j].tol4)); } }
const M = Object.entries(miss).map(([k, m]) => ({ k, ...m, share: m.n / Math.max(count[k], 1) })), exactM = M.filter(m => !/3 figures/.test(m.k)), looseM = M.filter(m => /3 figures/.test(m.k)), worst = Math.max(0, ...looseM.map(m => m.share));
const list = a => a.length ? '\n       ' + a.join('\n       ') + (a.more ? `\n       and ${a.more} more` : '') : '';
console.log(`${draws} raw draws and as many finished problems, ${boxes} boxes, ${Object.keys(count).length} route, box and rounding combinations`);
ok(!exactM.length, `every route passes with full and 4-figure values${list(exactM.slice(0, 12).map(m => `${m.k}: ${m.n}/${count[m.k]}, ${m.eg}`))}`);
ok(worst < 0.01, `with 3-figure working (the page asks for 4) every route misses in under 1 % of draws: ${looseM.filter(m => m.share >= 0.01).length} of ${Object.keys(count).filter(k => /3 figures/.test(k)).length} combinations miss in 1 % of draws or more (worst ${(worst * 100).toFixed(1)} %)${list(looseM.sort((a, b) => b.share - a.share).slice(0, 5).map(m => `${m.k}: ${(100 * m.share).toFixed(1)} %, ${m.eg}`))}`);
ok(!bad.three.length, `the right value to 3 figures (4 decimals where the label asks) is accepted in every box${list(bad.three)}`);
ok(!bad.exact.length, `raw output: no mistake equals the right value${list(bad.exact)}`); ok(!bad.near.length, `raw output: no mistake lies inside a tolerance${list(bad.near)}`); ok(!bad.shown.length, `finished problems: no mistake is accepted${list(bad.shown)}`);
ok(!bad.reply.length, `each mistake gets its own reply${list(bad.reply)}`); ok(!bad.hidden.length, `the printed numbers hide no digits${list(bad.hidden)}`);
ok(!bad.keep.length, `no question says how many figures to keep: the line under the answer box does${list(bad.keep)}`); ok(!bad.temp.length, `m3.count: the belief problem, and only it, gives a turbine power that is not needed, and says so${list(bad.temp)}`);
ok(!bad.real.length, `no whole compressor does more work than a real one: 650 kJ/kg, 500 in a power station${list(bad.real)}`);
const WANT = { 'm3.count': 5, 'm3.stage': 5, 'm3.limit': 5, 'm3.poly': 5, 'm3.height': 5 }; ok(IDS.every(id => variants[id].size === WANT[id]), `every variant comes round: ${IDS.map(id => `${id} ${variants[id].size}`).join(', ')}`);

/* other correct ways to write each formula, as learners write them */
const OTHER = {
  'n*psi*U^2': ['nψU²', 'U²ψn', 'ψ×n×U×U'], 'dh/(n*U^2)': ['Δh₀/n/U²', '(Δh₀/n)÷U²', 'Δh₀/(U²n)'], 'sqrt(dh/(n*psi))': ['√(Δh₀/n/ψ)', '(Δh₀/(nψ))^0.5', '√(Δh₀)/√(nψ)'], 'cp*dT/(psi*U^2)': ['cp×dT/ψ/U²', '(cp dT)/(U²ψ)', 'dT cp ÷ (ψ×U²)'],
  '(1 + dT/T1)^(3.5*eta)': ['((T1 + dT)/T1)^(3.5eta)', '(1+dT/T₁)^(eta×3.5)', '(1 + dT/T1)^(3.5 × eta)'], 'T1*(PR^(1/(3.5*eta)) - 1)': ['T1×PR^(1/(3.5eta)) − T1', '(PR^(1/(3.5×eta)) − 1)T1', 'T₁(PR^(1/3.5/eta) − 1)'], '(1 + psi*U^2/(cp*T1))^(3.5*eta)': ['(1 + ψU²/(cp T₁))^(3.5eta)', '((cp×T1 + ψU²)/(cp×T1))^(3.5eta)', '(1+ψU²/cp/T1)^(3.5eta)'],
  'sqrt(phi^2 + ((1 - psi)/2)^2)': ['√(φ² + ((1−ψ)/2)²)', '√(φ² + (1−ψ)²/4)', '(φ² + (0.5 − ψ/2)²)^0.5'], 'sqrt((4*phi^2 + (1 - psi)^2)/(4*phi^2 + (1 + psi)^2))': ['√(φ² + ((1−ψ)/2)²)/√(φ² + ((1+ψ)/2)²)', '√((φ² + (1−ψ)²/4)/(φ² + (1+ψ)²/4))', '((φ²+((1-ψ)/2)²)/(φ²+((1+ψ)/2)²))^0.5'],
  'sqrt(phi^2 + (R + psi/2)^2)': ['√(φ² + (R + ψ/2)²)', '√((ψ/2 + R)² + φ²)', '(φ² + (R + 0.5ψ)²)^0.5'], 'm/(2*pi*r*rho*Cx)': ['m/(rho Cx 2πr)', 'm/rho/Cx/(2πr)', 'm÷(2×π×r×rho×Cx)'], 'm/(2*pi*r*h*rho)': ['m/(rho×2πrh)', '(m/rho)/(2πrh)', 'm/(2πr h rho)'], 'm*Rg*T/(2*pi*r*P*Cx)': ['m/(P/(Rg T)×Cx×2πr)', 'm Rg T/(P Cx 2πr)', '(m/(2πrCx))×(Rg×T/P)'], 'dh/(psi*U^2)': ['Δh₀/(U²ψ)', 'Δh₀/ψ/U²', '(Δh₀/U²)/ψ'] };
const forms = new Map(); for (let i = 0; i < 400; i++) { const p = SK['m3.derive'].gen(rng(i)); forms.set(p.ask + p.ctx, p); }
const same = (a, p) => { try { return !!LP.formulaMatch(a, p.expr, p.vars); } catch (e) { return false; } }; let alt = 0, tr = 0; const wrong = [];
for (const p of forms.values()) { if (!OTHER[p.expr]) wrong.push(`no other form listed for ${p.expr}`); for (const a of [p.expr, ...(OTHER[p.expr] || [])]) { alt++; if (!same(a, p)) wrong.push(`refused: ${p.ask} ${a}`); } for (const [t] of p.traps) { tr++; if (same(t, p)) wrong.push(`accepted: ${p.ask} ${t}`); } }
ok(forms.size === 13 && !wrong.length, `m3.derive: ${forms.size} formulas, ${alt} correct ways to write them accepted, ${tr} trap formulas refused${list(wrong)}`);

/* the Watch's own questions (lesson.js) */
for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js', ...['common', 'hook', 'stage', 'do'].map(n => `${UNIT}pics/${n}.js`), UNIT + 'lesson.js']) run(f);
{ const asks = ctx.LESSON.steps.map((b, i) => [i + 1, b.ask]).filter(([, a]) => a && (a.num !== undefined || a.expr)), w = []; let t = 0;
  for (const [i, a] of asks) if (a.expr) { for (const x of [a.expr, ...OTHER[a.expr]]) if (!same(x, a)) w.push(`step ${i}: refused ${x}`); for (const [x] of a.traps) { t++; if (same(x, a)) w.push(`step ${i}: accepted ${x}`); } }
    else { for (const [x, m] of a.traps) { t++; for (const y of [x, sf(x, 3), sf(x, 4)]) { if (Math.abs(y - a.num) <= 1.2 * a.tol) w.push(`step ${i}: ${m} accepted as ${y}`); const h = LP.nearestTrap(y, a.traps, a.tol); if (!h || h[1] !== m) w.push(`step ${i}: "${m}" typed as ${y} gets "${h && h[1]}"`); } }
      const v = Object.fromEntries(a.vals.map(([k, x]) => [k, x])), ratio = (c, r = c) => c(Math.sqrt(r(v['φ'] ** 2 + ((1 - v['ψ']) / 2) ** 2))) / c(Math.sqrt(r(v['φ'] ** 2 + ((1 + v['ψ']) / 2) ** 2))), long = (c, k, r = c) => c(Math.sqrt(r(v['φ'] ** 2 + ((1 + k * v['ψ']) / 2) ** 2))), go = c => v['W₁/U'] ? [ratio(c), ratio(c, full), c(long(c, -1) / v['W₁/U'])] : v['φ'] ? [long(c, 1), long(c, 1, full)] : v['ψ'] ? [v['ψ'] * c(v.U * v.U) / 1000] : [(+(1 + c(v.work / v.cp) / v['Tt₁']).toFixed(4)) ** c(3.5 * v['η'])];
      for (const x of [...go(full), ...go(q => sf(q, 4)), ...go(q => sf(q, 3)), sf(a.num, 3)]) if (!(Math.abs(x - a.num) <= a.tol)) w.push(`step ${i}: ${x} refused for ${a.num} ± ${a.tol}`); }
  ok(asks.length === 5 && !w.length, `Watch: ${asks.length} typed questions, ${t} mistakes refused with their own reply, 3-figure working accepted${list(w)}`);
  /* the stage count is a choice: every rounding of the division leads to the choice marked right, and each other choice has its own reply */
  const c = ctx.LESSON.steps.map(b => b.ask).find(a => a && a.choices && a.vals), v = Object.fromEntries(c.vals.map(([k, x]) => [k, x])), n = c.choices.map(parseFloat);
  ok([full, q => sf(q, 4), q => sf(q, 3)].every(r => Math.ceil(r(v.total / v['one stage'])) === n[c.ans]) && n.includes(Math.floor(v.total / v['one stage'])) && n.every((_, i) => i === c.ans || c.whyNot[i]), `Watch: the stage count, ${c.choices.join(', ')}: ${c.choices[c.ans]} is right, rounding down is on offer and has its own reply`); }
/* the Do's hand steps, from the printed inputs only; then the design itself worked by hand, on both sides of the answer */
{ const wrong = [], n = 11, w = 610, f = 0.55, H = Object.fromEntries(M3.hand.filter(h => h.v).map(h => [h.k, h])), us = c => [c(2 * PI * 10500 / 60) * 0.34, c(2 * PI * 0.34) * 10500 / 60, 2 * PI * 0.34 * 10500 / 60].map(c); let tries = 0, tr = 0;
  const ratio = (c, U, N, q) => { const s = c(c(w / N) * 1000 / c(U * U)); const a = hy(q, c((1 + s) / 2)), b = hy(q, c((1 - s) / 2)); return [c(w / N), s, c(b) / c(a), a, b]; };
  for (const [name, c] of [['full', full], ['4 figures', v => sf(v, 4)], ['3 figures', v => sf(v, 3)]]) for (const U of us(c)) { const [J, s, d, a, b] = ratio(c, U, n, f);
    for (const [k, x] of [['dh', J], ['psi', s], ['w1', a], ['w2', b], ['d', d]]) for (const y of [x, sf(x, 4), sf(x, 3)]) { tries++; const m = M3.judge(H[k], String(y)); if (m) wrong.push(`${k}, ${name}: ${y} refused (${m.msg})`); } }
  for (const h of Object.values(H)) for (const [t, m] of h.traps) for (const x of [t, sf(t, 3), sf(t, 4)]) { tr++; const g = M3.judge(h, String(x)); if (g.msg !== m || g.note) wrong.push(`${h.k}: ${x} should say "${m}", says "${g.msg}"`); if (Math.abs(x - h.v) <= 1.2 * h.tol) wrong.push(`${h.k}: mistake ${x} lies at the answer`); }
  ok(!wrong.length, `Do by hand: ${tries} worked values accepted, ${tr} mistakes each get their own reply${list(wrong.slice(0, 12))}`);
  const say = (k, x) => M3.judge(H[k], x); ok(say('dh', '55').note && say('psi', '0.4').note && say('d', '0.71').note && !say('d', '0.0123').note, 'Do by hand: too few figures is a free reminder, a plain wrong value is a miss');
  const N = M3.bestN, p = M3.best, row = q => [full, v => sf(v, 4), v => sf(v, 3)].flatMap(c => us(c).map(U => ratio(c, U, N, q / 100)[2])), up = row(p), lo = row(p - 1);
  ok(Math.min(...up) >= 0.72 && Math.max(...lo) < 0.72 && Math.min(...up.map(x => sf(x, 3))) >= 0.72 && Math.max(...lo.map(x => sf(x, 3))) < 0.72, `by hand, ${N} stages pass at φ 0.${p} (${Math.min(...up).toFixed(4)} to ${Math.max(...up).toFixed(4)}) and fail at 0.${p - 1} (${Math.min(...lo).toFixed(4)} to ${Math.max(...lo).toFixed(4)}), with full, 4-figure and 3-figure working`);
  const told = M3.hand.flatMap(h => [h.head, h.label, h.hint, h.work, h.right, h.q, ...(h.choices || []), ...(h.whyNot || []), ...(h.traps || []).map(t => t[1])]).join(' '); ok(!/\b12\b|twelve|0\.54\b/i.test(told), 'the hand steps do not print the final answer'); }
/* the learner's own problems print no relation: it is in the hints; the worked and the guided ones print it */
{ const REL = /ψ × U²|√\(φ|\^\(|ṁ\/\(|3\.5 ?[η×]/, wrong = []; let own = 0, led = 0, pics = 0;
  for (const id of IDS) for (let i = 0; i < 200; i++) { const p = SK[id].gen(rng(i * 31 + 5), { solo: true }); own++; if (REL.test(p.ctx)) wrong.push(`printed: ${p.ctx}`); const g = SK[id].gen(rng(i * 31 + 5), {}); led++; if (!REL.test(g.ctx)) wrong.push(`not printed in a guided problem: ${g.ctx}`);
    if (p.tri) { pics++; const said = SK[id].pic(p).replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<[^>]*aria-label="([^"]*)"[^>]*>/g, '$1').replace(/<[^>]+>/g, ' '); if ([...said.matchAll(/\d\.\d+/g)].some(m => +m[0] !== p.tri.phi)) wrong.push(`${p.variant}: the sketch gives a number away`); } }
  ok(!wrong.length && pics === 400, `${own} own problems print no relation, ${led} guided ones print it, ${pics} sketches give no answer away${list(wrong.slice(0, 6))}`); }
console.log(fails ? `m3 routes: ${fails} failed` : 'm3 routes: all passed'); process.exit(fails ? 1 : 0);
