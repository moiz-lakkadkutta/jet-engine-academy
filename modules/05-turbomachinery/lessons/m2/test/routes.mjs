// m2 practice, checked on the generators' own output (before the runtime redraws or drops anything) and on the finished problem:
//   1. every taught route is accepted, in every step box and in the answer: always with full or 4-figure in-between values,
//      and in more than 99 % of draws with 3-figure ones. The learner sees only the printed numbers; a step uses the
//      learner's own rounded value from the box before. Each result is also tried as typed to 3 figures.
//   2. the right value typed to 3 figures is accepted in every box.
//   3. no named mistake is accepted, equals the right value, or gets another mistake's reply.
//   4. no question says how many figures to keep (the line under the answer box does); every variant comes round.
//   5. a temperature the learner does not need is in every "swirl" problem of m2.psi, whose reply names it.
//   6. m2.derive: other correct ways to write each formula are accepted, every trap formula is refused.
//   7. the Watch's number questions and the Do: no mistake gives the accepted answer.
//   8. the Do's seven numbers worked by hand: every route from the printed inputs is accepted, every slip gets its reply; the
//      loading printed in the brief gives the radius that passes.
//   The seeds are fixed: every run gives the same result.
//   node modules/05-turbomachinery/lessons/m2/test/routes.mjs [draws per skill, default 3000]
// Grown from track D's scripts D-routes-m2.mjs and D-raw-traps-m2.mjs.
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
ctx.JetSkillsRT = K; run(UNIT + 'skills.js'); run(UNIT + 'formula.js'); run(UNIT + 'calc.js');
const SK = ctx.JetSkills, LP = ctx.LP, M2 = ctx.M2, PI = Math.PI, at = x => Math.atan(x) * 180 / PI;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sf = (v, n) => v === 0 ? 0 : +v.toPrecision(n), half3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tolOf = (p, i) => i === p.steps.length - 1 ? p.tol : p.steps[i].tol || (p.steps[i].tol4 ? 6e-4 : p.steps[i].unit === '°' ? 0.2 : Math.max(Math.abs(p.steps[i].v) * 0.01, 1e-9));   // practice.js stepTol
const given = (p, re) => { const x = p.givens.find(([l]) => re.test(l)); return x && sf(/against the rotation/.test(x[0]) ? -x[1] : x[1], 4); };   // a size given with its direction in words: the learner supplies the sign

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
  'm2.angles'(p, c) {
    if (p.m === 'back') { const u = given(p, /blade speed/), cx = given(p, /axial/), comp = /compressor/.test(p.ctx), t = n => Math.tan(given(p, n) * PI / 180), a = t(/inlet angle/), b = t(/exit angle/), f = cx / u, want = p.ask === 'R', go = (x, y) => want ? (comp ? x + y : y - x) / 2 : comp ? x - y : x + y;
      const end = { 'φ × tangents': c(f) * c(go(c(a), c(b))), 'each φ tan β': go(c(c(f) * c(a)), c(c(f) * c(b))), 'swirl in m/s': go(c(cx * c(a)), c(cx * c(b))) / u }; return { ans: end, steps: [{ f }, { a }, { b }, end] }; }
    if (given(p, /shaft speed/)) { const U = speeds(p, c), w = given(p, /work/), cx = given(p, /axial/), end = {}, S = [{}, {}, {}, {}, {}, end]; for (const [k, u0] of Object.entries(U)) { const u = c(u0), f = cx / u, s = w * 1000 / c(u * u), R = 1 - c(s) / 2, h = c(c(s) / 2), b1 = at(c(c(R) + h) / c(f)), b2 = at(c(c(R) - h) / c(f)); S[0][k] = f; S[1][k] = s; S[2][k] = R; S[3][k] = b1; S[4][k] = b2; end[k] = c === full ? b1 - b2 : Math.round(b1 * 10) / 10 - Math.round(b2 * 10) / 10; S[4][k + ', from the swirl'] = at((u - c(w * 1000 / u)) / cx); } return { ans: end, steps: [U, ...S] }; }
    const f = given(p, /flow coeff/), s = given(p, /loading/), R = given(p, /reaction/), comp = /compressor/i.test(p.ctx), h = c(s / 2), dp = v => c === full ? v : Math.round(v * 10) / 10;
    if (p.m === 'vane') { const x = { '1 − R + ψ/2': 1 - R + h }, t = { 'swirl ÷ φ': c(1 - R + h) / f }, via = comp ? c(1 / f) - c((R - h) / f) : c(1 / f) + c((h - R) / f); return { ans: { 'swirl ÷ φ': at(c(t['swirl ÷ φ'])), 'from the moving blade’s angle': at(via) }, steps: [x, t, { 'inverse tangent': at(c(t['swirl ÷ φ'])) }] }; }
    const pl = R + h, mi = Math.abs(R - h), A = v => ({ 'sum ÷ φ': at(c(c(v) / f)), 'each part ÷ φ': at(Math.abs(v === pl ? c(R / f) + c(h / f) : c(R / f) - c(h / f))) }), b1 = A(comp ? pl : mi), b2 = A(comp ? mi : pl), end = {};
    for (const k of Object.keys(b1)) for (const [n, r] of [['', c], [', angles to 0.1°', dp]]) end[k + n] = comp ? r(b1[k]) - r(b2[k]) : r(b1[k]) + r(b2[k]); return { ans: end, steps: [b1, b2, end] }; },
  /* Exam depth: worked from the printed numbers alone, by hand */
  'm2.eff'(p, c) { const w = given(p, /work/), z = e => c(0.04 + 0.06 * c(e / 100) ** 2);
    if (p.m === 'loss') { const l = [[/loss in the vanes/, /V₁/], [/loss in the blades/, /W₂/]].map(([a, b]) => given(p, a) / 100 * c(given(p, b) ** 2) / 2000), end = { 'kJ/kg': 100 * w / c(w + c(l[0]) + c(l[1])), '1 ÷ (1 + share)': 100 / c(1 + c((c(l[0]) + c(l[1])) / w)) }; return { ans: end, steps: [{ '½V²': l[0] }, { '½W²': l[1] }, end] }; }
    if (p.m === 'static') { const i = w / (given(p, /efficiency/) / 100), k = given(p, /V₂/) ** 2 / 2000, end = { sum: 100 * w / c(c(i) + c(k)) }; return { ans: end, steps: [{ i }, { k }, end] }; }
    const f = given(p, /flow coeff/), s = given(p, /loading/), eN = at(c(s / f)), eR = c(at(c((s - 1) / f))) + c(at(c(1 / f))), zN = z(c(eN)), zR = z(c(eR)), L = zN * c(f * f + s * s) / 2 + zR * c(f * f + 1) / 2, end = { 'ψ ÷ (ψ + losses)': 100 * s / c(s + c(L)), 'the formula in the text': 100 / c(1 + c(2 * c(L)) / (2 * s)) };
    return { ans: end, steps: [{ eN }, { zN }, { eR }, { zR }, { L }, end] }; },
  'm2.exam'(p, c) { const U0 = speeds(p, c), P = given(p, /power/), m = given(p, /mass flow/), n = given(p, /^stages/), Cx = given(p, /axial/), V2 = given(p, /swirl out/), T = given(p, /temperature/), cp = given(p, /^cp/), g = given(p, /^γ/), S = Array.from({ length: 13 }, () => ({})), z = e => c(0.04 + 0.06 * c(e / 100) ** 2);
    S[0] = U0; for (const [k, u0] of Object.entries(U0)) { const u = c(u0), w = P * 1000 / m / n, J = c(w) * 1000, V1 = J / u + V2, v1 = c(V1), a1 = at(c(v1 / Cx)), a2 = at(c(-V2 / Cx)), b1 = at(c((v1 - u) / Cx)), b2 = at(c((u - V2) / Cx)), zN = z(c(c(a1) + c(a2))), zR = z(c(c(b1) + c(b2))), eta = J / c(J + c(zN * c(Cx * Cx + v1 * v1) / 2) + c(zR * c(Cx * Cx + (u - V2) ** 2) / 2));
      const psi = J / c(u * u), R = 1 - c((v1 + V2) / c(2 * u)), f = Cx / u, h = c(c(psi) / 2), drop = c(J / (c(eta) * cp)), x = g / (g - 1), pr = c(T / c(T - drop)) ** c(x);
      S[1][k] = w; S[2][k] = f; S[3][k] = psi; S[4][k] = V1; S[5][k] = R; if (!V2) S[5][k + ', 1 − ψ/2'] = 1 - h; S[6][k] = a1; S[7][k] = b1; S[7][k + ', from ψ and R'] = at(c(h - c(R)) / c(f)); S[8][k] = b2; S[8][k + ', from ψ and R'] = at(c(h + c(R)) / c(f)); S[9][k] = zN; S[10][k] = zR; S[11][k] = 100 * eta; S[12][k] = pr; }
    return { ans: S[12], steps: S }; },
  'm2.size'(p, c) { const w = given(p, /work/), s = given(p, /loading/), U = given(p, /blade speed/), rpm = given(p, /shaft speed/);
    if (p.m === 'stages') { const one = { 'ψ × U²': s * c(U * U) / 1000 }, x = { 'total ÷ one stage': w / c(one['ψ × U²']), 'total loading ÷ ψ': c(w * 1000 / c(U * U)) / s }, end = {}; for (const k in x) end[k] = Math.ceil(c(x[k])); return { ans: end, steps: [one, x, end] }; }
    const u2 = { 'work ÷ ψ': w * 1000 / s }, u = { '√': Math.sqrt(c(u2['work ÷ ψ'])) };
    if (p.m === 'speed') return { ans: u, steps: [u2, u] };
    const om = { '2πN/60': 2 * PI * rpm / 60, 'turns first': c(rpm / 60) * 2 * PI }, end = { 'U ÷ ω': c(u['√']) / c(om['2πN/60']), 'U ÷ ω, turns first': c(u['√']) / c(om['turns first']), '60U ÷ 2πN': c(60 * c(u['√'])) / c(2 * PI * rpm) }; return { ans: end, steps: [u, om, end] }; }
};
function speeds(p, c) { const n = given(p, /^shaft speed/), D = given(p, /diameter/), r0 = given(p, /radius/), mm = p.givens.some(([l, , u]) => /radius/.test(l) && u === 'mm'), r = D ? D / 2 : mm ? r0 / 1000 : r0;
  return { [D ? 'πDN/60' : '2πrN/60']: (D ? c(PI * D) : c(2 * PI * r)) * n / 60, 'ω first, then ωr': c(n * 2 * PI / 60) * r, 'turns a second, then once round': c(n / 60) * c(2 * PI * r) }; }

const IDS = Object.keys(raw).filter(id => SK[id].kind !== 'formula'), miss = {}, count = {}, variants = {}, bad = { exact: [], near: [], shown: [], three: [], keep: [], reply: [], temp: [], hidden: [] }; let boxes = 0, draws = 0; const exam3 = { n: 0, said: 0, none: [] };
const put = (list, x) => { if (list.length < 5) list.push(x); else list.more = (list.more || 0) + 1; };
for (const id of IDS) for (let i = 1; i <= N; i++) {
  const own = i % 2 ? { solo: true } : {}, q = raw[id](rng(i * 7919 + 13), own); draws++;   // half as the learner's own problem
  { const T = Math.max(q.tol, half3(q.ans) * 1.001), z = q.steps.length - 1, see = (traps, v, tol, w) => (traps || []).forEach(([t, m]) => { const d = Math.abs(t - v); if (d <= 1e-9 * Math.max(1e-9, Math.abs(v))) put(bad.exact, `${id} ${w}: ${m} | ${q.ctx}`); else if (d <= tol) put(bad.near, `${id} ${w}: ${m} | ${q.ctx}`); });
    see(q.traps.filter(t => !LP.isSoft(t)), q.ans, T, 'answer'); q.steps.forEach((s, j) => see(s.traps, s.v, j === z ? T : tolOf(q, j), `box ${j + 1}`)); }
  const p = SK[id].gen(rng(i * 104729 + 7), own), V = p.variant, last = p.steps.length - 1; (variants[id] ||= new Set()).add(V);
  p.givens.forEach(([l, v]) => { if (Math.abs(sf(v, 4) - v) > 1e-9 * Math.max(1, Math.abs(v))) put(bad.hidden, `${V}: ${l} = ${v}`); });
  p.traps.filter(t => !LP.isSoft(t)).forEach(([t, m]) => { if (Math.abs(t - p.ans) <= p.tol) put(bad.shown, `${V}: ${m}`); for (const k of [3, 4]) { const h = LP.nearestTrap(sf(t, k), p.traps.filter(t => !LP.isSoft(t)), p.tol); if (!h || h[1] !== m) put(bad.reply, `${V}: "${m}" typed as ${sf(t, k)} gets "${h && h[1]}"`); } });
  [[p.ans, p.tol, 'answer'], ...p.steps.map((s, j) => [s.v, tolOf(p, j), `box ${j + 1}`])].forEach(([v, tol, w]) => { boxes++; if (!(Math.abs(sf(v, 3) - v) <= tol)) put(bad.three, `${V} ${w}: ${v} ± ${tol}`); });
  if (/\bfigures\b|full precision/.test(p.ctx)) put(bad.keep, `${V}: ${p.ctx}`);
  if (id === 'm2.psi' && p.m === 'swirl' && !(p.givens.some(([l]) => /temperature/.test(l)) && /You did not need the [\d,]+ K/.test(p.sense) && p.traps.some(([, m]) => /uses the temperature/.test(m)))) put(bad.temp, V);
  for (const [name, c] of [['full', full], ['4 figures', v => sf(v, 4)], ['3 figures', v => sf(v, 3)]]) { const R = ROUTES[id](p, c); if (R.steps.length !== p.steps.length) throw Error(`${V}: ${R.steps.length} steps in the route, ${p.steps.length} in the problem`);
    const see = (o, v, tol, w) => { for (const [n, x] of Object.entries(o)) for (const typed of [x, sf(x, 3)]) { const k = `${V} ${w}, ${n}, ${name}${typed === x ? '' : ', typed to 3'}`; count[k] = (count[k] || 0) + 1; if (!(Math.abs(typed - v) <= tol)) { if (id === 'm2.exam' && name === '3 figures' && w !== 'box 13' && w === 'answer') { exam3.n++; const h = LP.nearestTrap(typed, p.traps, p.tol); if (h) exam3.said++; else put(exam3.none, `${typed} for ${v}: ${n}`); } (miss[k] ||= { n: 0, eg: `${typed} for ${v} ± ${tol}` }).n++; } } };
    see(R.ans, p.ans, p.tol, 'answer'); R.steps.forEach((o, j) => see(o, p.steps[j].v, tolOf(p, j), `box ${j + 1}`)); } }
const M = Object.entries(miss).map(([k, m]) => ({ k, ...m, share: m.n / Math.max(count[k], 1) })), exactM = M.filter(m => !/3 figures/.test(m.k)), EXAM = /^m2\.exam:\d (answer|box 13),/, looseM = M.filter(m => /3 figures/.test(m.k) && !EXAM.test(m.k)), examM = M.filter(m => EXAM.test(m.k) && /3 figures/.test(m.k))   /* the exam's pressure ratio is a power of 4 of a temperature ratio: 4 figures are needed there, and the question asks for them */, worst = Math.max(0, ...looseM.map(m => m.share));
const list = a => a.length ? '\n       ' + a.join('\n       ') + (a.more ? `\n       and ${a.more} more` : '') : '';
console.log(`${draws} raw draws and as many finished problems, ${boxes} boxes, ${Object.keys(count).length} route, box and rounding combinations`);
ok(!exactM.length, `every route passes with full and 4-figure values${list(exactM.slice(0, 12).map(m => `${m.k}: ${m.n}/${count[m.k]}, ${m.eg}`))}`);
ok(!looseM.some(m => m.share >= 0.01), `every route misses under 1 % with 3-figure values (worst ${(worst * 100).toFixed(2)} %)${list(looseM.filter(m => m.share >= 0.01).slice(0, 20).map(m => `${m.k}: ${(100 * m.share).toFixed(1)} %, ${m.eg}`))}`);
console.log(`       m2.exam, pressure ratio only: 3-figure working misses up to ${(100 * Math.max(0, ...examM.map(m => m.share))).toFixed(0)} % of draws; the line under the answer box asks for at least 4 figures`);
ok(exam3.said >= 0.95 * exam3.n, `m2.exam: a pressure ratio missed by 3-figure working gets a reply that names it: ${exam3.said} of ${exam3.n}${list(exam3.none)}`);
ok(!bad.three.length, `the right value to 3 figures is accepted in every box${list(bad.three)}`);
ok(!bad.exact.length, `raw output: no mistake equals the right value${list(bad.exact)}`); ok(!bad.near.length, `raw output: no mistake lies inside a tolerance${list(bad.near)}`); ok(!bad.shown.length, `finished problems: no mistake is accepted${list(bad.shown)}`);
ok(!bad.reply.length, `each mistake gets its own reply${list(bad.reply)}`); ok(!bad.hidden.length, `the printed numbers hide no digits${list(bad.hidden)}`);
ok(!bad.keep.length, `no question says how many figures to keep: the line under the answer box does${list(bad.keep)}`); ok(!bad.temp.length, `m2.psi: every swirl problem gives a temperature that is not needed, and says so${list(bad.temp)}`);
const WANT = { 'm2.phi': 7, 'm2.psi': 7, 'm2.react': 5, 'm2.angles': 6, 'm2.size': 5, 'm2.eff': 3, 'm2.exam': 2 }; ok(IDS.every(id => variants[id].size === WANT[id]), `every variant comes round: ${IDS.map(id => `${id} ${variants[id].size}`).join(', ')}`);

/* other correct ways to write each formula, as learners write them */
const OTHER = {
  'sqrt(dh/psi)': ['(Δh₀/ψ)^0.5', '√(Δh₀÷ψ)', '√(Δh₀)/√(ψ)'], '1 - psi/2': ['(2 − ψ)/2', '1 − 0.5ψ', '1 − 0.5×ψ'], '2*U*(1 - R) - V2': ['2U(1−R)−Vθ₂', '2U − 2UR − Vθ₂', '−Vθ₂ + 2×(1−R)×U'], 'psi*U^2': ['ψU²', 'U²×ψ', 'ψ×U×U'],
  'U*(1 - R + psi/2)': ['U(1 − R) + Uψ/2', 'U − UR + ψU/2', 'U(2 − 2R + ψ)/2'], 'Cx/(w*phi)': ['Cx/ω/φ', '(Cx/φ)/ω', 'Cx÷(φω)'], '(R + psi/2)/phi': ['R/φ + ψ/(2φ)', '(2R + ψ)/(2φ)', '(ψ/2 + R)÷φ'], 'dh/(psi*U^2)': ['Δh₀/(U²ψ)', 'Δh₀/ψ/U²', '(Δh₀/U²)/ψ'],
  'phi*(t1 - t2)': ['φ tan β₁ − φ tan β₂', '(tan β₁ − tan β₂)φ', 'φ×(tan β₁−tan β₂)'], 'phi*(t1 + t2)/2': ['0.5φ(tan β₁ + tan β₂)', '(φ tan β₁ + φ tan β₂)/2', 'φ/2×(tan β₂ + tan β₁)'], 'V1 - psi*U': ['Vθ₁ − ψU', '−Uψ + Vθ₁', 'Vθ₁−U×ψ'] };
const forms = new Map(); for (let i = 0; i < 400; i++) { const p = SK['m2.derive'].gen(rng(i)); forms.set(p.ask + p.ctx, p); }
const same = (a, p) => { try { return !!LP.formulaMatch(a, p.expr, p.vars); } catch (e) { return false; } }; let alt = 0, tr = 0; const wrong = [];
OTHER['1 - (V1 + V2)/(2*U)'] = ['1 − (Vθ₂ + Vθ₁)/(2U)', '(2U − Vθ₁ − Vθ₂)/(2U)', '1 − 0.5(Vθ₁ + Vθ₂)/U'];
OTHER['1 - phi*t2'] = ['1 − φ tan β₂', '1 − tan β₂ × φ', '−φ·tan β₂ + 1'];
OTHER['(V2 - V1)/U'] = ['Vθ₂/U − Vθ₁/U', '(Vθ₂−Vθ₁)÷U', '−(Vθ₁ − Vθ₂)/U', '(vt2-vt1)/u', '(VT2 − VT1)/U', '(v2-v1)/u', '(vθ₂ − vθ₁)/u'];
for (const p of forms.values()) { if (!OTHER[p.expr]) wrong.push(`no other form listed for ${p.expr}`); for (const a of [p.expr, ...(OTHER[p.expr] || [])]) { alt++; if (!same(a, p)) wrong.push(`refused: ${p.ask} ${a}`); } for (const [t] of p.traps) { tr++; if (same(t, p)) wrong.push(`accepted: ${p.ask} ${t}`); } }
ok(!wrong.length, `m2.derive: ${forms.size} formulas, ${alt} correct ways to write them accepted, ${tr} trap formulas refused${list(wrong)}`);

/* the Watch's own questions (lesson.js), and the Do */
for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js', ...['common', 'chart', 'hook', 'stage', 'do', 'practice'].map(n => `${UNIT}pics/${n}.js`), UNIT + 'lesson.js']) run(f);
{ const asks = (ctx.LESSON.steps || []).map((b, i) => [i + 1, b.ask]).filter(([, a]) => a && (a.num !== undefined || a.expr)), w = []; let t = 0;
  for (const [i, a] of asks) if (a.expr) { for (const x of [a.expr, ...(OTHER[a.expr] || [])]) if (!same(x, a)) w.push(`step ${i}: refused ${x}`); for (const [x] of a.traps) { t++; if (same(x, a)) w.push(`step ${i}: accepted ${x}`); } }
    else { for (const [x, m] of a.traps) { t++; if (Math.abs(x - a.num) <= 1.5 * a.tol) w.push(`step ${i}: ${m}`); }
      const v = Object.fromEntries(a.vals.map(([k, x]) => [k, x])), c = x => sf(x, 3), r3 = 'rotor' in v ? [c(v.rotor / c(v.rotor + v.vanes))] : 'R' in v ? [at(c(c(1 - v.R + v['ψ'] / 2) / v['φ'])), at(c(v['ψ'] / v['φ']))].map(c) : v.U ? [c(v['Δh₀'] / c(v.U * v.U)), c(c(v['Δh₀'] / v.U) / v.U)] : [c((1 - c(v['ψ'] / 2)) * 100), c(100 - c(v['ψ'] * 50))];
      for (const x of [...r3, c(a.num)]) if (!(Math.abs(x - a.num) <= a.tol)) w.push(`step ${i}: ${x} refused for ${a.num} ± ${a.tol}`); }
  ok(asks.length === 5 && !w.length, `Watch: ${asks.length} typed questions, ${t} mistakes refused, 3-figure working accepted${list(w)}`); }
{ const all = [1, 2, 3].flatMap(n => Array.from({ length: M2.HI - M2.LO + 1 }, (_, k) => M2.stage(n, (M2.LO + k) / 1000))), least = pass => { const z = all.filter(pass).sort((a, b) => a.n - b.n || a.r - b.r)[0]; return z && `${z.n} × ${Math.round(z.r * 1000)} mm`; };
  /* known, reported to the lead: the smallest radius is set by the efficiency, so leaving out the speed limit ends at the same
     setting. The learner reads each setting's verdict on both limits from the model, so nothing is marked right unseen */
  const KNOWN = 'the efficiency goal alone', best = `${M2.bestN} × ${M2.bestR} mm`, slips = { 'the efficiency goal alone': least(s => s.okE), 'the blade speed limit alone': least(s => s.okU), 'the largest radius': `${M2.bestN} × ${M2.maxR} mm`, 'one stage more': `${M2.bestN + 1} × ${M2.first(M2.bestN + 1)} mm` };
  ok(least(s => s.ok) === best && Object.entries(slips).every(([k, x]) => k === KNOWN || x !== best), `Do: only ${best} is accepted; ${Object.entries(slips).map(([k, x]) => `${k} gives ${x}`).join(', ')}`); }
/* the Do's seven numbers worked by hand: from the printed inputs only, by every taught route, with full, 4- and 3-figure working */
{ const n = M2.bestN, N2 = sf(M2.N2, 6), w = +(M2.A.HPT_DH / 1000).toFixed(1), Cx = +M2.A.HPT_CX.toFixed(1), L = +M2.psiLim.toFixed(2), lim = M2.A.U_MAX, wrong = []; let tries = 0, tr = 0;
  const H = Object.fromEntries(M2.hand.map(h => [h.k, h])), say = (k, x, how) => { for (const y of [x, sf(x, 3)]) { tries++; const m = M2.judge(H[k], String(y).replace('-', '−')); if (m) wrong.push(`${k} ${how}: ${y} refused (${m})`); } };
  for (const [name, c] of [['full', full], ['4 figures', v => sf(v, 4)], ['3 figures', v => sf(v, 3)]]) for (const [way, U0] of [['U² first', c(Math.sqrt(c(c(w / n) * 1000 / L)))], ['one root', c(Math.sqrt(w / n * 1000 / L))]]) {
    const phi = c(Cx / U0), R = 1 - c(L / 2), how = `${name}, ${way}`;
    say('one', c(w) * 1000 / c(lim * lim), how); say('n', Math.ceil(c(c(w) * 1000 / c(lim * lim)) / L), how); { tries++; const x = c(c(w) * 1000 / c(lim * lim)) / L; for (const y of [x, sf(x, 3), sf(x, 2)]) if (!M2.soft(H.n, String(y))) wrong.push(`n ${how}: ${y} is not named as a step on the way`); } say('U', U0, how); say('phi', phi, how); say('R', R, how); say('b1', at(c(c(L / 2) - c(R)) / phi), how); say('b2', at((c(L / 2) + c(R)) / phi), how); say('b1', -at((L - 1) / phi), `${how}, with a minus sign`); say('b1', at(c((L * U0 - U0) / Cx)), `${how}, from the swirl`); say('b2', at(c(U0 / Cx)), `${how}, from U/Cx`); }
  for (const h of M2.hand) for (const [t, m] of h.traps) for (const x of [t, sf(t, 3), sf(t, 4)]) { tr++; if (M2.judge(h, String(x)) !== m) wrong.push(`${h.k}: ${x} should say "${m}"`); if (Math.abs(x - h.v) <= 1.5 * h.tol) wrong.push(`${h.k}: slip ${x} lies at the answer`); }
  ok(!wrong.length, `Do by hand: ${M2.hand.length} numbers, ${tries} worked values accepted, ${tr} slips each get their own reply${list(wrong.slice(0, 12))}`);
  /* the blade speed found by hand, as U = ωr, leads to the radius that passes; and the first number rules one stage out */
  const rad = (U, c) => Math.ceil(+(U / c(2 * PI * N2 / 60) * 1000).toFixed(1)), got = [H.U.v, sf(H.U.v, 4)].map(U => rad(U, U === H.U.v ? full : v => sf(v, 4))), g3 = rad(sf(H.U.v, 3), v => sf(v, 3)); ok(got.every(x => x === M2.bestR), `Do: the blade speed worked by hand, with the 4 figures the task asks for, gives ${got.join(', ')} mm (3 figures: ${g3} mm); ${M2.bestR} mm passes`);
  { const all = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => M2.judge(H.n, String(k))), few = [1.2, 1.9, 2.5, 0, 7.7].filter(x => !M2.judge(H.n, String(x)) || M2.soft(H.n, String(x))); ok(all.every((m, i) => (i + 1 === n) === !m) && all.slice(n).every(m => /fewer stages/.test(m)) && !few.length && H.one.v / n <= L && H.one.v / (n - 1) > L, `Do: of 1 to 9 stages only ${n} is accepted, more stages are told that fewer are enough; ${sf(H.one.v / n, 4)} each at the speed limit is within ${L}, ${sf(H.one.v / (n - 1), 4)} is not`); }
  ok(H.one.v > L && !M2.stage(1, lim / M2.om).okE && Math.abs(M2.stage(1, lim / M2.om).psi - H.one.v) < 1e-9, `Do: one stage at ${lim} m/s has a loading of ${sf(H.one.v, 4)}, over ${L}, and fails the efficiency goal`); }
/* the learner's own problems print no relation: it is in the hints; the worked and the guided ones print it */
{ const REL = /tan β|ψ\/2|[φψR] = [^0-9]|Cx\/U|Δh₀\/U|ωr/, wrong = []; let own = 0, led = 0, pics = 0;
  for (const id of IDS) for (let i = 0; i < 200; i++) { const p = SK[id].gen(rng(i * 31 + 5), { solo: true }); own++; if (REL.test(p.ctx)) wrong.push(`printed: ${p.ctx}`);
    if (p.tri) { pics++; const s = ctx.M2P.tri(p.tri), said = s.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/(?:points|d|x|y|x1|x2|y1|y2|cx|cy|r|viewBox|width|height)="[^"]*"/g, ''); if (p.tri.kind === 'angle' ? /\d\d/.test(said.replace(/marker[\s\S]*?<\/marker>/g, '').replace(/m2ah|m2 /g, '')) : [3, 4].some(k => new RegExp(`(?<![\\d.,])${String(sf(p.ans, k)).replace('.', '\\.')}(?![\\d.])`).test(said))) wrong.push(`${p.variant}: the sketch gives the answer`); }
    if (id === 'm2.angles' && !/back|chain/.test(p.m)) { const g = SK[id].gen(rng(i * 31 + 5), { proof: true }); led++; if (!/back|chain/.test(g.m) && !/tan β₁ =|1 − R \+ ψ\/2/.test(g.ctx)) wrong.push(`not printed in a guided problem: ${g.ctx}`); }
    if (id === 'm2.angles' && !/tan β|ψ\/2/.test(p.hints.join())) wrong.push(`no hint with the relation: ${p.ctx}`); }
  ok(!wrong.length && pics > 200, `${own} own problems print no relation, ${led} guided angle problems print it, ${pics} sketches give no answer away${list(wrong.slice(0, 6))}`); }
/* panel round 2: slips that had only the plain "Check your working", each with its reply; the swirl's sign is the learner's on their own; no compressor
   problem that gives the axial speed asks for a rotor below de Haller's 0.72; the full chain is a type of its own */
{ const wrong = [], n = {}, T = v => v * PI / 180, say = (p, v, re, w) => { n[w] = (n[w] || 0) + 1; const t = LP.nearestTrap(sf(v, 4), p.traps.filter(t => !LP.isSoft(t)), p.tol) || LP.nearestTrap(sf(v, 4), p.traps, p.tol); if (!t || !re.test(t[1])) wrong.push(`${p.variant}, ${w}: ${sf(v, 4)} for ${sf(p.ans, 4)} gets "${t && t[1]}"`); };
  for (let i = 0; i < 1200; i++) for (const id of ['m2.react', 'm2.angles', 'm2.psi', 'm2.exam']) { const p = SK[id].gen(rng(i * 53 + 3), { solo: true }), g = r => given(p, r), chip = p.givens.find(([l]) => /swirl out/.test(l));
    if (chip && (chip[1] < 0 || (chip[1] > 0 && /against the rotation/.test(p.ctx) && !/against/.test(chip[0])))) wrong.push(`${p.variant}: the sign is given`);
    if (id === 'm2.react' && p.m !== 'impulse') say(p, 100 * p.ans, /percent/, 'R in percent');
    if (id !== 'm2.angles') continue; n[p.m] = (n[p.m] || 0) + 1; const comp = /compressor/i.test(p.ctx);
    if (p.m === 'vane') { say(p, Math.tan(T(p.ans)), /tangent/, 'tangent typed as the angle'); const f = g(/flow coeff/), R = g(/reaction/), h = g(/loading/) / 2; say(p, at((R + h) / f), /moving blade sees/, 'the moving blade’s angle'); say(p, at((1 - R) / f), /average swirl alone/, 'the average swirl alone'); }
    if (p.m === 'back') { const f = g(/axial/) / g(/blade speed/), a = Math.tan(T(g(/inlet angle/))), b = Math.tan(T(g(/exit angle/))), R = p.ask === 'R', add = comp === R; say(p, Math.abs(f * (add ? a - b : a + b)) / (R ? 2 : 1), add ? /add the two tangents/i : /[Ss]ubtract/, 'the wrong combination of the tangents'); }
    if (comp && p.m !== 'turb') { const c = d => Math.cos(T(d)), S = p.steps.map(s => s.v), b = p.m === 'back' ? [g(/inlet angle/), g(/exit angle/)] : p.m === 'chain' ? [S[4], S[5]] : p.m === 'comp' ? [S[0], S[1]] : [at((g(/reaction/) + g(/loading/) / 2) / g(/flow coeff/)), at((g(/reaction/) - g(/loading/) / 2) / g(/flow coeff/))]; n.haller = (n.haller || 0) + 1; if (c(b[0]) / c(b[1]) < 0.72) wrong.push(`${p.variant}: speed ratio ${sf(c(b[0]) / c(b[1]), 3)}`); } }
  { const d = [...forms.values()].find(p => p.expr === 'sqrt(dh/psi)'), hit = t => (d.traps.find(([f]) => LP.sameFormula(t, f, d.vars)) || [])[1]; for (const t of ['√Δh₀/ψ', 'sqrt(dh)/psi']) if (!/^Brackets:/.test(hit(t) || '')) wrong.push(`${t}: ${hit(t)}`); }
  ok(!wrong.length && n.chain > 100 && n.comp > 100, `round 2 replies: ${Object.entries(n).map(([k, v]) => `${k} ${v}`).join(', ')}${list(wrong.slice(0, 12))}`); }
/* the exam's sign slip in R is a small difference of two large numbers: it is marked { diff: true }, and 3-figure working still finds it */
{ let n = 0, found = 0; const wrong = [], r3 = v => sf(v, 3); for (let i = 0; i < 1500; i++) { const p = SK['m2.exam'].gen(rng(i * 31 + 5), { solo: true }); if (p.m !== 'swirl') continue; const s = p.steps.find(x => /^Reaction/.test(x.label)), g = k => p.givens.find(x => x[0].startsWith(k))[1], U = r3(p.steps[0].v), out = Math.abs(g('swirl out')), dh = r3(g('power') * 1e6 / g('mass flow') / g('stages')), V1 = r3(r3(dh / U) + out), v = 1 - r3(r3(V1 + out) / r3(2 * U)); n++;
    const t = s.traps.find(x => /so Vθ₂ is negative/.test(x[1])), got = ctx.LP.nearestTrap(v, [t], s.tol); if (got) found++; else wrong.push(`${v}, slip ${t[0]}`); if (!t[2] || !t[2].diff) wrong.push('not marked'); }
  ok(n > 300 && found >= 0.98 * n && !wrong.includes('not marked'), `exam: the sign slip in R, worked with 3 figures, is found in ${found} of ${n} problems${found >= 0.98 * n ? '' : list(wrong.slice(0, 4))}`); }
/* the Do's reply to one stage: without swirl at the exit its reaction is negative; the same work with swirl against the rotation makes it positive */
{ const s = M2.top1, R = v2 => 1 - (s.psi + 2 * v2) / 2, need = s.R; ok(s.R < 0 && Math.abs(R(0) - s.R) < 1e-9 && R(need - 0.05) > 0, `Do: one stage at ${M2.maxR} mm has R = ${s.R.toFixed(2)}; swirl out of more than ${(-need).toFixed(2)} U against the rotation makes it positive`); }
/* the Watch gives neither the answers of its new questions before they are asked nor the Do's stage count */
{ const wrong = []; ctx.LESSON.steps.forEach((b, i) => { const seen = [b.say, b.more, (b.pic || '').replace(/data-label-done="[^"]*"/g, '').replace(/<g aria-hidden="true"[\s\S]*?<\/g>/g, ''), JSON.stringify(b.eq), JSON.stringify(b.eqAt)].join(' ');
    if ([8, 13].includes(i + 1) && seen.includes(sf(b.ask.num, 3).toString())) wrong.push(`step ${i + 1} shows ${sf(b.ask.num, 3)}`);
    const m = seen.match(/\b(two|2|both|three|3)( turbine)? stages\b|two-stage/i); if (m) wrong.push(`step ${i + 1}: ${m[0]}`); });
  const m = ctx.LESSON.sources.join(' ').match(/\b(two|2|both)( turbine)? stages\b/i); if (m) wrong.push(`sources: ${m[0]}`);
  ok(!wrong.length, `the Watch keeps the answers of steps 8 and 13, and the Do's stage count, to itself${list(wrong)}`); }
/* step 9's second bar: the part of the rotor's work that only changes the flow's speed is the average swirl over U, 1 − R */
{ const wrong = []; for (const [n, U, a, b, R] of [['fan tip', M2.fan.U, 0, M2.fan.psi * M2.fan.U, M2.fan.R], ['turbine', M2.hpt.U, M2.hpt.psi * M2.hpt.U, 0, M2.hpt.R], ['the bar as drawn, R = 0.6', 100, 10, 70, 0.6], ['impulse, R = 0', 100, 60, 140, 0]]) { const share = (b * b - a * a) / 2 / (U * (b - a)); if (Math.abs(share - (1 - R)) > 1e-3) wrong.push(`${n}: ${share}, not ${1 - R}`); }
  ok(!wrong.length, `step 9: speed's share of the rotor's work is 1 − R for four stages${list(wrong)}`); }
console.log(fails ? `m2 routes: ${fails} failed` : 'm2 routes: all passed'); process.exit(fails ? 1 : 0);
