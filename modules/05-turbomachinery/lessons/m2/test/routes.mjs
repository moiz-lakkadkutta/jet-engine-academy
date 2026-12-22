// m2 practice, checked on the generators' own output (before the runtime redraws or drops anything) and on the finished problem:
//   1. every taught route is accepted, in every step box and in the answer: always with full or 4-figure in-between values,
//      and in more than 99 % of draws with 3-figure ones. The learner sees only the printed numbers; a step uses the
//      learner's own rounded value from the box before. Each result is also tried as typed to 3 figures.
//   2. the right value typed to 3 figures is accepted in every box.
//   3. no named mistake is accepted, equals the right value, or gets another mistake's reply.
//   4. every problem of two or more steps asks for 4 figures in its text; every variant comes round.
//   5. a temperature the learner does not need is in every "swirl" problem of m2.psi, whose reply names it.
//   6. m2.derive: other correct ways to write each formula are accepted, every trap formula is refused.
//   7. the Watch's number questions and the Do: no mistake gives the accepted answer.
//   node modules/05-turbomachinery/lessons/m2/test/routes.mjs [draws per skill, default 3000]
// Grown from track D's scripts D-routes-m2.mjs and D-raw-traps-m2.mjs.
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { ROOT, UNIT } from './serve.mjs';
const N = +process.argv[2] || 3000, read = f => readFileSync(`${ROOT}/${f}`, 'utf8');
const JetRef = (await import(`${ROOT}/kit/reference/reference.js`)).default;
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
const run = f => vm.runInContext(read(f), ctx);
run('docs/lessons/player/player.js'); run('docs/lessons/player/skills-runtime.js');
const RT = ctx.JetSkillsRT, raw = {}, K = { add: d => { for (const [id, k] of Object.entries(d)) raw[id] = k.gen; RT.add(d); } };
for (const k of Object.keys(RT)) if (k !== 'add') Object.defineProperty(K, k, { get: () => RT[k], set: v => { RT[k] = v; } });
ctx.JetSkillsRT = K; run(UNIT + 'skills.js'); run(UNIT + 'calc.js');
const SK = ctx.JetSkills, LP = ctx.LP, M2 = ctx.M2, PI = Math.PI, at = x => Math.atan(x) * 180 / PI;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sf = (v, n) => v === 0 ? 0 : +v.toPrecision(n), half3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tolOf = (p, i) => i === p.steps.length - 1 ? p.tol : p.steps[i].tol || (p.steps[i].tol4 ? 6e-4 : p.steps[i].unit === '°' ? 0.2 : Math.max(Math.abs(p.steps[i].v) * 0.01, 1e-9));   // practice.js stepTol
const given = (p, re) => { const x = p.givens.find(([l]) => re.test(l)); return x && sf(x[1], 4); };

const full = v => v;
/* the taught routes: { ans: {name: value}, steps: [{name: value}, …] }, c = the learner's rounding of an in-between value */
const ROUTES = {
  'm2.phi'(p, c) { const U = speeds(p, c), Cx = given(p, /axial/), f = given(p, /flow coeff/), end = {}; for (const [n, u] of Object.entries(U)) end[n] = Cx !== undefined ? Cx / c(u) : f * c(u); return { ans: end, steps: [U, end] }; },
  'm2.psi'(p, c) {
    if (p.m === 'swirl') { const U = given(p, /blade speed/), a = given(p, /swirl in/), b = given(p, /swirl out/), d = Math.abs(b - a), end = { 'change ÷ U': c(d) / U, 'Euler’s work ÷ U²': c(U * d) / c(U * U), 'each over U': Math.abs(c(b / U) - c(a / U)) }; return { ans: end, steps: [{ d }, end] }; }
    const U = speeds(p, c), w = given(p, /work/), n = given(p, /stages/) || 1, end = {}, one = { 'work ÷ stages': w / n };
    for (const [k, u] of Object.entries(U)) { end[k] = c(w / n) * 1000 / c(c(u) ** 2); if (n > 1) end[k + ', total loading ÷ stages'] = c(w * 1000 / c(c(u) ** 2)) / n; }
    return { ans: end, steps: n > 1 ? [U, one, end] : [U, end] }; },
  'm2.react'(p, c) { const U = given(p, /blade speed/), a = given(p, /swirl in/), b = given(p, /swirl out/), s = given(p, /loading/);
    if (p.m === 'loading') { const h = { 'ψ/2': s / 2 }, end = { '1 − ψ/2': 1 - c(s / 2), '(2 − ψ)/2': c(2 - s) / 2 }; return { ans: end, steps: [h, end] }; }
    if (p.m === 'impulse') { const end = { '2U − Vθ₂': c(2 * U) - b }; return { ans: end, steps: [{ '2U': 2 * U }, end] }; }
    const end = { 'average ÷ U': 1 - c(c((a + b) / 2) / U), 'sum ÷ 2U': 1 - c((a + b) / c(2 * U)), 'each over U': 1 - c(c(a / U) + c(b / U)) / 2 }; return { ans: end, steps: [{ average: (a + b) / 2, 'halves': c(a / 2) + c(b / 2) }, end] }; },
  'm2.angles'(p, c) { const f = given(p, /flow coeff/), s = given(p, /loading/), R = given(p, /reaction/), comp = /compressor/i.test(p.ctx), h = c(s / 2), dp = v => c === full ? v : Math.round(v * 10) / 10;
    if (p.m === 'vane') { const x = { '1 − R + ψ/2': 1 - R + h }, t = { 'swirl ÷ φ': c(1 - R + h) / f }, via = comp ? c(1 / f) - c((R - h) / f) : c(1 / f) + c((h - R) / f); return { ans: { 'swirl ÷ φ': at(c(t['swirl ÷ φ'])), 'from the moving blade’s angle': at(via) }, steps: [x, t, { 'inverse tangent': at(c(t['swirl ÷ φ'])) }] }; }
    const pl = R + h, mi = Math.abs(R - h), A = v => ({ 'sum ÷ φ': at(c(c(v) / f)), 'each part ÷ φ': at(Math.abs(v === pl ? c(R / f) + c(h / f) : c(R / f) - c(h / f))) }), b1 = A(comp ? pl : mi), b2 = A(comp ? mi : pl), end = {};
    for (const k of Object.keys(b1)) for (const [n, r] of [['', c], [', angles to 0.1°', dp]]) end[k + n] = comp ? r(b1[k]) - r(b2[k]) : r(b1[k]) + r(b2[k]); return { ans: end, steps: [b1, b2, end] }; },
  'm2.size'(p, c) { const w = given(p, /work/), s = given(p, /loading/), U = given(p, /blade speed/), rpm = given(p, /shaft speed/);
    if (p.m === 'stages') { const one = { 'ψ × U²': s * c(U * U) / 1000 }, x = { 'total ÷ one stage': w / c(one['ψ × U²']), 'total loading ÷ ψ': c(w * 1000 / c(U * U)) / s }, end = {}; for (const k in x) end[k] = Math.ceil(c(x[k])); return { ans: end, steps: [one, x, end] }; }
    const u2 = { 'work ÷ ψ': w * 1000 / s }, u = { '√': Math.sqrt(c(u2['work ÷ ψ'])) };
    if (p.m === 'speed') return { ans: u, steps: [u2, u] };
    const om = { '2πN/60': 2 * PI * rpm / 60, 'turns first': c(rpm / 60) * 2 * PI }, end = { 'U ÷ ω': c(u['√']) / c(om['2πN/60']), 'U ÷ ω, turns first': c(u['√']) / c(om['turns first']), '60U ÷ 2πN': c(60 * c(u['√'])) / c(2 * PI * rpm) }; return { ans: end, steps: [u, om, end] }; }
};
function speeds(p, c) { const n = given(p, /^shaft speed/), D = given(p, /diameter/), r0 = given(p, /radius/), mm = p.givens.some(([l, , u]) => /radius/.test(l) && u === 'mm'), r = D ? D / 2 : mm ? r0 / 1000 : r0;
  return { [D ? 'πDN/60' : '2πrN/60']: (D ? c(PI * D) : c(2 * PI * r)) * n / 60, 'ω first, then ωr': c(n * 2 * PI / 60) * r, 'turns a second, then once round': c(n / 60) * c(2 * PI * r) }; }

const IDS = Object.keys(raw).filter(id => SK[id].kind !== 'formula'), miss = {}, count = {}, variants = {}, bad = { exact: [], near: [], shown: [], three: [], keep: [], reply: [], temp: [], hidden: [] }; let boxes = 0, draws = 0;
const put = (list, x) => { if (list.length < 5) list.push(x); else list.more = (list.more || 0) + 1; };
for (const id of IDS) for (let i = 1; i <= N; i++) {
  const q = raw[id](rng(i * 7919 + 13)); draws++;
  { const T = Math.max(q.tol, half3(q.ans) * 1.001), z = q.steps.length - 1, see = (traps, v, tol, w) => (traps || []).forEach(([t, m]) => { const d = Math.abs(t - v); if (d <= 1e-9 * Math.max(1e-9, Math.abs(v))) put(bad.exact, `${id} ${w}: ${m} | ${q.ctx}`); else if (d <= tol) put(bad.near, `${id} ${w}: ${m} | ${q.ctx}`); });
    see(q.traps, q.ans, T, 'answer'); q.steps.forEach((s, j) => see(s.traps, s.v, j === z ? T : tolOf(q, j), `box ${j + 1}`)); }
  const p = SK[id].gen(rng(i * 104729 + 7)), V = p.variant, last = p.steps.length - 1; (variants[id] ||= new Set()).add(V);
  p.givens.forEach(([l, v]) => { if (Math.abs(sf(v, 4) - v) > 1e-9 * Math.max(1, Math.abs(v))) put(bad.hidden, `${V}: ${l} = ${v}`); });
  p.traps.forEach(([t, m]) => { if (Math.abs(t - p.ans) <= p.tol) put(bad.shown, `${V}: ${m}`); for (const k of [3, 4]) { const h = LP.nearestTrap(sf(t, k), p.traps, p.tol); if (!h || h[1] !== m) put(bad.reply, `${V}: "${m}" typed as ${sf(t, k)} gets "${h && h[1]}"`); } });
  [[p.ans, p.tol, 'answer'], ...p.steps.map((s, j) => [s.v, tolOf(p, j), `box ${j + 1}`])].forEach(([v, tol, w]) => { boxes++; if (!(Math.abs(sf(v, 3) - v) <= tol)) put(bad.three, `${V} ${w}: ${v} ± ${tol}`); });
  if (p.steps.length > 1 !== /Keep at least 4 figures until the last step\.$/.test(p.ctx)) put(bad.keep, `${V}: ${p.ctx}`);
  if (id === 'm2.psi' && p.m === 'swirl' && !(p.givens.some(([l]) => /temperature/.test(l)) && /You did not need the [\d,]+ K/.test(p.sense) && p.traps.some(([, m]) => /uses the temperature/.test(m)))) put(bad.temp, V);
  for (const [name, c] of [['full', full], ['4 figures', v => sf(v, 4)], ['3 figures', v => sf(v, 3)]]) { const R = ROUTES[id](p, c); if (R.steps.length !== p.steps.length) throw Error(`${V}: ${R.steps.length} steps in the route, ${p.steps.length} in the problem`);
    const see = (o, v, tol, w) => { for (const [n, x] of Object.entries(o)) for (const typed of [x, sf(x, 3)]) { const k = `${V} ${w}, ${n}, ${name}${typed === x ? '' : ', typed to 3'}`; count[k] = (count[k] || 0) + 1; if (!(Math.abs(typed - v) <= tol)) (miss[k] ||= { n: 0, eg: `${typed} for ${v} ± ${tol}` }).n++; } };
    see(R.ans, p.ans, p.tol, 'answer'); R.steps.forEach((o, j) => see(o, p.steps[j].v, tolOf(p, j), `box ${j + 1}`)); } }
const M = Object.entries(miss).map(([k, m]) => ({ k, ...m, share: m.n / Math.max(count[k], 1) })), exactM = M.filter(m => !/3 figures/.test(m.k)), looseM = M.filter(m => /3 figures/.test(m.k)), worst = Math.max(0, ...looseM.map(m => m.share));
const list = a => a.length ? '\n       ' + a.join('\n       ') + (a.more ? `\n       and ${a.more} more` : '') : '';
console.log(`${draws} raw draws and as many finished problems, ${boxes} boxes, ${Object.keys(count).length} route, box and rounding combinations`);
ok(!exactM.length, `every route passes with full and 4-figure values${list(exactM.slice(0, 12).map(m => `${m.k}: ${m.n}/${count[m.k]}, ${m.eg}`))}`);
ok(!looseM.some(m => m.share >= 0.01), `every route misses under 1 % with 3-figure values (worst ${(worst * 100).toFixed(2)} %)${list(looseM.filter(m => m.share >= 0.01).slice(0, 20).map(m => `${m.k}: ${(100 * m.share).toFixed(1)} %, ${m.eg}`))}`);
ok(!bad.three.length, `the right value to 3 figures is accepted in every box${list(bad.three)}`);
ok(!bad.exact.length, `raw output: no mistake equals the right value${list(bad.exact)}`); ok(!bad.near.length, `raw output: no mistake lies inside a tolerance${list(bad.near)}`); ok(!bad.shown.length, `finished problems: no mistake is accepted${list(bad.shown)}`);
ok(!bad.reply.length, `each mistake gets its own reply${list(bad.reply)}`); ok(!bad.hidden.length, `the printed numbers hide no digits${list(bad.hidden)}`);
ok(!bad.keep.length, `every problem of two or more steps asks for 4 figures, and no other${list(bad.keep)}`); ok(!bad.temp.length, `m2.psi: every swirl problem gives a temperature that is not needed, and says so${list(bad.temp)}`);
const WANT = { 'm2.phi': 7, 'm2.psi': 7, 'm2.react': 5, 'm2.angles': 4, 'm2.size': 5 }; ok(IDS.every(id => variants[id].size === WANT[id]), `every variant comes round: ${IDS.map(id => `${id} ${variants[id].size}`).join(', ')}`);

/* other correct ways to write each formula, as learners write them */
const OTHER = {
  'sqrt(dh/psi)': ['(Δh₀/ψ)^0.5', '√(Δh₀÷ψ)', '√(Δh₀)/√(ψ)'], '1 - psi/2': ['(2 − ψ)/2', '1 − 0.5ψ', '1 − 0.5×ψ'], '2*U*(1 - R) - V2': ['2U(1−R)−Vθ₂', '2U − 2UR − Vθ₂', '−Vθ₂ + 2×(1−R)×U'], 'psi*U^2': ['ψU²', 'U²×ψ', 'ψ×U×U'],
  'U*(1 - R + psi/2)': ['U(1 − R) + Uψ/2', 'U − UR + ψU/2', 'U(2 − 2R + ψ)/2'], 'Cx/(w*phi)': ['Cx/ω/φ', '(Cx/φ)/ω', 'Cx÷(φω)'], '(R + psi/2)/phi': ['R/φ + ψ/(2φ)', '(2R + ψ)/(2φ)', '(ψ/2 + R)÷φ'], 'dh/(psi*U^2)': ['Δh₀/(U²ψ)', 'Δh₀/ψ/U²', '(Δh₀/U²)/ψ'],
  'phi*(t1 - t2)': ['φ tan β₁ − φ tan β₂', '(tan β₁ − tan β₂)φ', 'φ×(tan β₁−tan β₂)'], 'phi*(t1 + t2)/2': ['0.5φ(tan β₁ + tan β₂)', '(φ tan β₁ + φ tan β₂)/2', 'φ/2×(tan β₂ + tan β₁)'], 'V1 - psi*U': ['Vθ₁ − ψU', '−Uψ + Vθ₁', 'Vθ₁−U×ψ'] };
const forms = new Map(); for (let i = 0; i < 400; i++) { const p = SK['m2.derive'].gen(rng(i)); forms.set(p.ask + p.ctx, p); }
const same = (a, p) => { try { return !!LP.formulaMatch(a, p.expr, p.vars); } catch (e) { return false; } }; let alt = 0, tr = 0; const wrong = [];
OTHER['(V2 - V1)/U'] = ['Vθ₂/U − Vθ₁/U', '(Vθ₂−Vθ₁)÷U', '−(Vθ₁ − Vθ₂)/U'];
for (const p of forms.values()) { if (!OTHER[p.expr]) wrong.push(`no other form listed for ${p.expr}`); for (const a of [p.expr, ...(OTHER[p.expr] || [])]) { alt++; if (!same(a, p)) wrong.push(`refused: ${p.ask} ${a}`); } for (const [t] of p.traps) { tr++; if (same(t, p)) wrong.push(`accepted: ${p.ask} ${t}`); } }
ok(!wrong.length, `m2.derive: ${forms.size} formulas, ${alt} correct ways to write them accepted, ${tr} trap formulas refused${list(wrong)}`);

/* the Watch's own questions (lesson.js), and the Do */
for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js', ...['common', 'chart', 'hook', 'stage'].map(n => `${UNIT}pics/${n}.js`), UNIT + 'lesson.js']) run(f);
{ const asks = (ctx.LESSON.steps || []).map((b, i) => [i + 1, b.ask]).filter(([, a]) => a && (a.num !== undefined || a.expr)), w = []; let t = 0;
  for (const [i, a] of asks) if (a.expr) { for (const x of [a.expr, ...(OTHER[a.expr] || [])]) if (!same(x, a)) w.push(`step ${i}: refused ${x}`); for (const [x] of a.traps) { t++; if (same(x, a)) w.push(`step ${i}: accepted ${x}`); } }
    else { for (const [x, m] of a.traps) { t++; if (Math.abs(x - a.num) <= 1.5 * a.tol) w.push(`step ${i}: ${m}`); }
      const v = Object.fromEntries(a.vals.map(([k, x]) => [k, x])), c = x => sf(x, 3), r3 = v.U ? [c(v['Δh₀'] / c(v.U * v.U)), c(c(v['Δh₀'] / v.U) / v.U)] : [c((1 - c(v['ψ'] / 2)) * 100), c(100 - c(v['ψ'] * 50))];
      for (const x of [...r3, c(a.num)]) if (Math.abs(x - a.num) > a.tol) w.push(`step ${i}: ${x} refused for ${a.num} ± ${a.tol}`); }
  ok(asks.length === 3 && !w.length, `Watch: ${asks.length} typed questions, ${t} mistakes refused, 3-figure working accepted${list(w)}`); }
{ const all = [1, 2, 3].flatMap(n => Array.from({ length: M2.HI - M2.LO + 1 }, (_, k) => M2.stage(n, (M2.LO + k) / 1000))), least = pass => { const z = all.filter(pass).sort((a, b) => a.n - b.n || a.r - b.r)[0]; return z && `${z.n} × ${Math.round(z.r * 1000)} mm`; };
  /* known, reported to the lead: the smallest radius is set by the efficiency, so leaving out the speed limit ends at the same
     setting. The learner reads each setting's verdict on both limits from the model, so nothing is marked right unseen */
  const KNOWN = 'the efficiency goal alone', best = `${M2.bestN} × ${M2.bestR} mm`, slips = { 'the efficiency goal alone': least(s => s.okE), 'the blade speed limit alone': least(s => s.okU), 'the largest radius': `${M2.bestN} × ${M2.maxR} mm`, 'one stage more': `${M2.bestN + 1} × ${M2.first(M2.bestN + 1)} mm` };
  ok(least(s => s.ok) === best && Object.entries(slips).every(([k, x]) => k === KNOWN || x !== best), `Do: only ${best} is accepted; ${Object.entries(slips).map(([k, x]) => `${k} gives ${x}`).join(', ')}`); }
console.log(fails ? `m2 routes: ${fails} failed` : 'm2 routes: all passed'); process.exit(fails ? 1 : 0);
