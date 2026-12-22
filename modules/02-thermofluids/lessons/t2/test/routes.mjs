#!/usr/bin/env node
/* t2's rounding rule and the generator's own output (BRIEF, "Rounding along the way" and "No draw where the wrong method gives
   the right answer"):
     node modules/02-thermofluids/lessons/t2/test/routes.mjs
   (a) every correct route, in the answer box and in every step box, passes at full precision and with 4-figure in-between values,
       also with 273 for 273.15; with 3-figure ones it passes, or the reply is the "Keep 4 figures" message or one of the page's free notes, never a slip;
   (b) raw problems, before the runtime's wrap() filters them: no named mistake equals an answer or fits inside its tolerance;
   (c) t2.derive: every other correct way to write each formula is accepted, and no named mistake is the right formula;
   (d) every multi-step skill says "Keep 4 figures" before the first answer;
   (e) the design task's hand boxes accept the same rounding;
   (g) the right answer rounded to 2 figures is a free reminder in every practice box, by practice.js's own judge;
   (h) the "Keep 4 figures" message only replaces a miss: no value near an answer loses a free note to it;
   (f) the right answer rounded to 3 figures passes in every box: answers, steps, the Do and the Watch's number questions. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js');
const c = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c);
const seedSrc = '{ let a = 11; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }';
vm.runInContext(seedSrc, c);
for (const f of ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c);
const src = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'); if (src.split('K.add(S);').length !== 2) throw new Error('skills.js: K.add(S) not found once');
vm.runInContext(src.replace('K.add(S);', 'window.RAW = Object.fromEntries(Object.entries(S).map(([id, k]) => [id, k.gen])); K.add(S);'), c);
const rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LP = c.LP, ln = Math.log, fails = {}; let checks = 0; const bad = m => { fails[m] = (fails[m] || 0) + 1; };

/* the routes, from the givens alone; q rounds every value on the way, k is the learner's kelvin offset. steps: one list per box */
const two = (g, q) => { const [a, b, r, cp, R] = g, P = a < b ? r : 1 / r, A = q(cp * q(ln(b / a))), B = q(R * q(ln(P))), A2 = q(cp * q(ln(q(b / a)))), Tp = q(a * q(P ** q(R / cp)));
  return { s: [[A, A2], [B, a < b ? B : -q(R * q(ln(r)))]], a: { 'two terms': A - B, 'ratio rounded': A2 - B, 'perfect exit first': cp * ln(b / Tp), 'one ln': cp * ln(q(b / a)) - R * ln(P) } }; };
const up = (g, q) => { const [t, r, cp, R] = g, z = [q(r ** q(R / cp)), q(Math.exp(q(q(R / cp) * q(ln(r))))), q(r ** q(0.4 / 1.4)), q(r ** q(2 / 7))]; return { s: [z], a: Object.fromEntries(z.map((x, i) => [['power', 'exp of ln', 'gamma 1.4', '2/7'][i], t * x])) }; };
const dn = (g, q) => { const [t, r, cp, R] = g, u = q(r ** q(R / cp)), w = q(q(1 / r) ** q(R / cp)); return { s: [[q(1 / u), w]], a: { divide: t / u, 'inverse of the ratio': t * q(1 / u), 'negative power': t * w } }; };
const turbo = (g, q, k) => { const [t, a, b, cp, R] = g, K = q(t + k), z = [q(q(b / a) ** q(R / cp)), q(q(b / a) ** q(2 / 7))]; return { s: [[K], z], a: { power: q(K * z[0]) - k, '2/7': q(K * z[1]) - k } }; };
const real = (g, q) => { const [t, t2, r, cp, R] = g, z = [q(r ** q(R / cp)), q(r ** q(2 / 7))]; return { s: [z, z.map(x => q(t * x))], a: { 'compare exits': t2 - q(t * z[0]), 'compare rises': q(t2 - t) - q(t * q(z[0] - 1)), '2/7': t2 - q(t * z[1]) } }; };
const heat = (g, q) => { const [Q, h, l] = g; return { s: [[q(Q / h), q(Q / q(h))], [q(Q / l), q(Q / q(l))]], a: { 'gain − loss': q(Q / l) - q(Q / h), 'kelvin rounded': q(Q / q(l)) - q(Q / q(h)), factored: Q * (q(1 / l) - q(1 / h)), 'one fraction': Q * (h - l) / q(h * l) } }; };
const work = (g, q) => { const [Q, h, l] = g, x = q(l / h), y = q(q(l) / q(h)); return { s: [[q(1 - x), q(1 - y), q((h - l) / h)]], a: { share: Q * q(1 - x), 'kelvin rounded': Q * q(1 - y), 'Q − Qc': Q - q(Q * x), '(Th − Tc)/Th': Q * q((h - l) / h) } }; };
const least = (g, q) => { const [Q, h, l] = g, x = q(l / h); return { s: [[x, q(q(l) / q(h))]], a: { 'Q Tc/Th': Q * x, 'Q/Th × Tc': q(Q / h) * l, 'Q − W': Q - q(Q * q(1 - x)) } }; };
const pct = (g, q) => { const [h, l] = g.slice(-2), x = q(l / h); return { s: [g.length === 4 ? [100 * q(g[1] / g[0])] : [100 * x]], a: { '1 − ratio': 100 * (1 - x), 'difference over hot': 100 * q((h - l) / h) } }; };
const exam = i => (g, q) => { const m = i === 2 ? g[0] : 1, [T1, T2, pr, T0, c, R] = g.slice(i === 2 ? 1 : 0), P = i === 1 ? 1 / pr : pr, z = [q(T1 * q(P ** q(R / c))), q(T1 * q(Math.exp(q(q(R / c) * q(ln(P)))))), ...(i === 1 ? [q(T1 / q(pr ** q(R / c)))] : [])], B = q(R * q(ln(P)));
  const n = z.map(x => i === 1 ? 100 * q(T1 - T2) / q(T1 - x) : 100 * q(x - T1) / q(T2 - T1)), d = [q(c * q(ln(T2 / T1))) - B, q(c * q(ln(q(T2 / T1)))) - B, ...z.flatMap(x => [c * ln(T2 / x), c * q(ln(T2 / x)), c * q(ln(q(T2 / x)))])];
  return { s: [z, n, d], a: Object.fromEntries(d.flatMap((x, j) => [[`Δs route ${j + 1}, per kg`, m * q(T0 * q(x) / 1e3)], [`Δs route ${j + 1}, flow first`, q(m * q(x)) * T0 / 1e3]])) }; };
const ROUTES = {
  't2.exam': [0, 1, 2].map(exam),
  't2.ds': [two, two, (g, q) => { const [a, b, , R] = g; return { s: [[q(ln(b / a)), q(ln(q(b / a)))]], a: { '−R ln(p₂/p₁)': -R * q(ln(b / a)), 'ratio first': R * q(ln(q(a / b))), 'inverse ratio first': -R * q(ln(q(b / a))) } }; },
    (g, q) => { const [a, b, cp] = g; return { s: [[q(ln(b / a)), q(ln(q(b / a)))]], a: { 'cp ln': -cp * q(ln(b / a)), 'ratio first': cp * q(ln(q(a / b))), inverse: -cp * q(ln(q(b / a))) } }; }, two],
  't2.perfect': [up, turbo, dn, dn, real], 't2.heat': [heat, heat, heat, heat], 't2.ceiling': [work, work, pct, least, pct],
  't2.lost': [(g, q) => { const [m, s, T] = g, w = q(T * s / 1e3); return { s: [[w]], a: { 'per kg': m * w, 'flow first': q(m * s) * T / 1e3 } }; },
    (g, q) => { const [m, a, b, T, R] = g, s = [q(R * q(ln(a / b))), q(R * q(ln(q(a / b))))]; return { s: [s, s.map(x => q(T * x / 1e3))], a: { steps: m * q(T * s[0] / 1e3), 'ratio first': m * q(T * s[1] / 1e3), 'flow first': T * q(m * s[1]) / 1e3 } }; },
    (g, q) => { const [Q, h, l, T] = g, A = q(Q * 1e3 / h), B = q(Q * 1e3 / l); return { s: [[A], [B], [q(B - A)]], a: { 'W/K': T * q(B - A) / 1e3, 'kW/K': T * (q(Q / l) - q(Q / h)), 'two ceilings': q(Q * q(1 - q(T / h))) - q(Q * q(1 - q(T / l))) } }; },
    (g, q) => { const [m, a, b, x, T, cp] = g, u = q(cp * q(ln(x / b))), d = q(cp * q(ln(a / x))); return { s: [[u, q(cp * q(ln(q(x / b))))], [d, q(cp * q(ln(q(a / x))))], [u - d]], a: { steps: m * T * q(u - d) / 1e3, 'one ln': m * T * q(cp * ln(q(x * x / (a * b)))) / 1e3, streams: T * (q(m * u) - q(m * d)) / 1e3 } }; }] };
const F = n => x => x === 0 ? 0 : +x.toPrecision(n), MODES = [['full precision', x => x, 273.15, 12], ['4 figures', F(4), 273.15, 4], ['full precision, +273', x => x, 273, 12], ['4 figures, +273', F(4), 273, 4], ['3 figures', F(3), 273.15, 4], ['3 figures, typed to 3', F(3), 273.15, 3]];
const stepTol = s => s.tol ? s.tol : s.tol4 ? 6e-4 : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9), KEEP4 = /^You rounded too early along the way\. Keep 4 figures/;
/* the page's own judge, cut out of practice.js as it stands */
const pj = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), cut = (a, b) => { const i = pj.indexOf(a), j = pj.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`practice.js: "${a}" not found`); return pj.slice(i, j); };
const judge = vm.runInContext(`(function (P, chain, keyOnly) { ${cut('const USES', '\nconst COMMON')} ${cut('const COMMON', '\n/*')} ${cut('const CLOSE =', '\n')} ${cut('const FEW =', '\n')} ${cut('const judgeNum = ', '\n  const miss = ')} return judgeNum; })`, c);
const N = 3000, tally = {};
for (const [id, list] of Object.entries(ROUTES)) {
  if (!/Keep 4 figures/.test(c.JetSkills[id].intro)) bad(`${id}: the text before the first problem does not say "Keep 4 figures"`);
  for (let n = 0; n < N; n++) {
    const p = c.JetSkills[id].gen(rnd(n * 104729 + 7), {}), i = +p.variant.split(':')[1];
    checks++; const as3 = F(3); if (Math.abs(as3(p.ans) - p.ans) > p.tol) bad(`${p.variant}: the right answer to 3 figures is refused`);   // (f)
    p.steps.forEach(s => { if (Math.abs(as3(s.v) - s.v) > stepTol(s)) bad(`${p.variant} · box "${s.label}": the right value to 3 figures is refused`); });
    const J = judge(p, p.steps.length > 1, false);
    for (const [mode, q, k, typed] of MODES) {
      if (k === 273 && !p.givens.some(g => g[2] === '°C')) continue;
      const g = p.givens.map(x => x[2] === '°C' && list[i] !== turbo ? x[1] + k : x[2] === 'kW' && list[i] === heat ? x[1] * 1e3 : x[1]), r = list[i](g, q, k), three = mode[0] === '3';
      const box = (name, v, ans, tol, traps, unit, final) => { checks++; const t = F(typed)(v), key = `${p.variant} ${mode}`; tally[key] = tally[key] || { n: 0, miss: 0 }; tally[key].n++;
        if (Math.abs(t - ans) <= tol) return; tally[key].miss++;
        if (!three) return bad(`${p.variant} · ${name} · ${mode}: a correct route is refused`);
        const tr = LP.nearestTrap(t, traps, tol); if (!tr || !KEEP4.test(tr[1])) { const w = J(String(t), ans, tol, traps, unit, final); if (!tr && w && w.close) return; bad(`${p.variant} · ${name} · ${mode}: refused without the "Keep 4 figures" reply (${tr ? tr[1] : 'no reply'})`); } };
      for (const [name, v] of Object.entries(r.a)) box(name, v, p.ans, p.tol, p.traps, p.unit, true);
      r.s.forEach((vs, j) => vs.forEach((v, m) => box(`box "${p.steps[j].label}", route ${m + 1}`, v, p.steps[j].v, stepTol(p.steps[j]), p.steps[j].traps || [], p.steps[j].unit, false)));
    }
  }
  for (let n = 0; n < 4 * N; n++) { const p = c.RAW[id](rnd(n * 7919 + 3), {});   // (b) the generator's own output
    const near = (t, v, tol) => Math.abs(t - v) <= tol || Math.abs(F(3)(t) - v) <= tol; checks++;
    p.traps.forEach(([t, m]) => { if (near(t, p.ans, p.tol)) bad(`${id} raw: "${m}" fits the answer`); });
    p.steps.forEach(s => (s.traps || []).forEach(([t, m]) => { if (near(t, s.v, stepTol(s))) bad(`${id} raw, box "${s.label}": "${m}" fits`); })); }
}
/* (c) other correct ways to write the nine formulas */
const FORMS = { 'Qh*(1 - Tc/Th)': ['Qh - Qh*Tc/Th', 'Qh*(Th - Tc)/Th', '(1 - Tc/Th)*Qh'], 'T1*(p2/p1)^(R/cp)': ['T1*(p1/p2)^(-R/cp)', 'T1/(p1/p2)^(R/cp)', 'T1*exp(R/cp*ln(p2/p1))'], 'Q/Tc - Q/Th': ['Q*(1/Tc - 1/Th)', 'Q*(Th - Tc)/(Th*Tc)'], 'T2*(p1/p2)^(R/cp)': ['T2/(p2/p1)^(R/cp)', 'T2*(p2/p1)^(-R/cp)'],
  'Tc/(1 - W/Qh)': ['Tc*Qh/(Qh - W)', 'Qh*Tc/(Qh - W)'], 'T0*(cp*ln(T2/T1) - R*ln(p2/p1))': ['T0*cp*ln(T2/T1) - T0*R*ln(p2/p1)', 'T0*(cp*ln(T2/T1) + R*ln(p1/p2))'], 'p1*(T2/T1)^(cp/R)': ['p1/(T1/T2)^(cp/R)', 'p1*(T1/T2)^(-cp/R)'], 'Qh*Tc/Th': ['Tc*Qh/Th', 'Qh*(Tc/Th)', 'Tc*(Qh/Th)'], 'cp*ln(Tm/T1) - cp*ln(T2/Tm)': ['cp*(ln(Tm/T1) - ln(T2/Tm))', 'cp*ln(Tm/T1) + cp*ln(Tm/T2)', 'cp*ln(Tm*Tm/(T1*T2))', 'cp*ln(Tm^2/(T1*T2))'] };
const seen = new Set(); let noExp = 0;
for (let n = 0; n < 200; n++) { const p = c.RAW['t2.derive'](rnd(n * 31 + 1), {}); if (seen.has(p.expr)) continue; seen.add(p.expr);
  if (!FORMS[p.expr]) { bad(`t2.derive: no other forms listed for ${p.expr}`); continue; }
  for (const x of [p.expr, ...FORMS[p.expr]]) { checks++; let ok; try { ok = LP.formulaMatch(x, p.expr, p.vars); } catch (e) { if (/exp/.test(x)) { noExp = 1; continue; } ok = false; } if (!ok) bad(`t2.derive: ${x} refused for ${p.expr}`); }
  for (const [x, m] of p.traps) { checks++; if (LP.formulaMatch(x, p.expr, p.vars)) bad(`t2.derive: the mistake ${x} is accepted (${m})`); } }
if (seen.size !== Object.keys(FORMS).length) bad(`t2.derive: ${seen.size} formulas drawn, ${Object.keys(FORMS).length} listed`);
/* (e) the design task's two hand boxes, at every whole temperature a learner can predict */
for (const f of ['modules/02-thermofluids/lessons/t2/calc.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c);
{ const T = c.T2, TX = T.A.TEXH, TO = T.A.TOUT; for (let v = Math.ceil(T.LOW) + 1; v < T.HIGH; v++) { const h = T.handAt(v), H = T.handBoiler(h);
  for (const k of ['heat', 'work']) { checks++; if (Math.abs(F(3)(H[k].v) - H[k].v) > H[k].tol) bad(`design task: the right ${k} to 3 figures is refused`); }
  for (const [mode, q] of [['full precision', x => x], ['4 figures', F(4)], ['3 figures', F(3)]]) { const H1 = q(T.cph * (TX - h) / 1000), sh = q(TO / h);
    for (const w of [H1 * q(1 - sh), H1 - q(H1 * sh), H1 * q((h - TO) / h)]) { checks++; const x = q(w), miss = Math.abs(x - H.work.v) > H.work.tol; if (miss && (mode[0] !== '3' || Math.abs(x - H.work.v) > 0.03 * H.work.v || Object.values(H.work.wrong).some(y => Math.abs(x - y) <= H.work.tol))) bad(`design task · ${mode}: a correct work is refused, or not told to keep 4 figures`); } checks++; if (Math.abs(H1 - H.heat.v) > H.heat.tol) bad(`design task · ${mode}: a correct heat is refused`); } } }
/* (g) the answer rounded to 2 figures costs nothing, in any box, judged by the page's own code (practice.js, judgeNum, cut out of
   the file as it stands): the reply is "right" or a free reminder. The two Review skills belong to other units: counted, not failed */
{ for (const f of ['modules/02-thermofluids/lessons/t1/skills.js', 'docs/lessons/foundations/skills.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c);
  const typed = v => { const x = +v.toPrecision(2); return Math.abs(x) >= 1e-6 ? String(x) : x.toFixed(9); }, other = {};
  for (const id of [...Object.keys(ROUTES), 't1.dT', 'f1.units']) for (let n = 0; n < N; n++) { const p = c.JetSkills[id].gen(rnd(n * 6151 + 5), {}), multi = (p.steps || []).length > 1, J = judge(p, multi, false);
    const boxes = [...p.steps.map((s, i) => i === p.steps.length - 1 ? [`${s.label} (answer)`, p.ans, p.tol, p.traps, p.unit, true] : [s.label, s.v, stepTol(s), s.traps || [], s.unit, false])];
    for (const [name, v, tol, traps, unit, final] of boxes) { const r = J(typed(v), v, tol, traps, unit, final); checks++; if (!r || r.close) continue;
      const m = `${p.variant} · box "${name}": the answer to 2 figures is a miss: ${r.msg}`; if (ROUTES[id]) bad(m); else { other[id] = other[id] || { n: 0, of: 0, e: '' }; other[id].e = other[id].e || `${typed(v)} for ${v.toPrecision(4)} ${unit}: ${r.msg}`; other[id].n++; } }
    if (!ROUTES[id]) { other[id] = other[id] || { n: 0, of: 0, e: '' }; other[id].of += boxes.length; } }
  for (const [id, o] of Object.entries(other)) console.log(`note ${id} (another unit): ${o.n} of ${o.of} boxes count a right 2-figure answer as a miss${o.n ? `, for example ${o.e}` : ''}`); }
/* (h) with the message and without it, judged by the page: what was free stays free */
for (const id of Object.keys(ROUTES)) for (let n = 0; n < 600; n++) { const p = c.JetSkills[id].gen(rnd(n * 3571 + 9), {}), J = judge(p, p.steps.length > 1, false);
  p.steps.forEach((s, i) => { const last = i === p.steps.length - 1, v = last ? p.ans : s.v, tol = last ? p.tol : stepTol(s), T = (last ? p.traps : s.traps) || [], bare = T.filter(t => !KEEP4.test(t[1])), unit = last ? p.unit : s.unit; if (bare.length === T.length) return;
    const g = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 1), near = [F(1)(v), F(2)(v), Math.trunc(v / g) * g, Math.trunc(v / g * 10) * g / 10, ...[...Array(61).keys()].flatMap(k => [F(3)(v * (0.97 + k / 1000)), F(4)(v * (0.97 + k / 1000))])];
    for (const x of near) { const t = String(+x.toPrecision(6)); if (/e/.test(t)) continue; checks++; const was = J(t, v, tol, bare, unit, last), now = J(t, v, tol, T, unit, last); if (was && was.close && !(now && now.close)) bad(`${p.variant} · box "${s.label}": a free note became a miss`); } }); }
/* (f) the Watch, against the tolerances written in lesson.js */
{ c.T2P = new Proxy({}, { get: () => '' }); vm.runInContext(readFileSync(new URL('../lesson.js', import.meta.url), 'utf8'), c); let seenQ = 0; c.LESSON.steps.forEach((s, i) => { if (!s.ask || s.ask.num === undefined) return; seenQ++; checks++; if (Math.abs(F(3)(s.ask.num) - s.ask.num) > s.ask.tol) bad(`Watch step ${i + 1}: the right answer to 3 figures is refused`); if (!/3 figures|answer to 3/.test(s.ask.q)) bad(`Watch step ${i + 1}: the question does not say 3 figures`); }); if (seenQ !== 2) bad(`Watch: ${seenQ} number questions found, 2 expected`); }
for (const [k, o] of Object.entries(tally)) if (o.miss) console.log(`     ${k.padEnd(36)} ${(100 * o.miss / o.n).toFixed(1).padStart(5)} % get the "Keep 4 figures" reply`);
if (noExp) console.log('note t2.derive: the formula box does not read exp( … ); the course writes powers');
for (const [m, n] of Object.entries(fails)) console.log(`FAIL ${m} (${n} times)`);
console.log(`t2 routes: ${checks} checks, ${Object.keys(fails).length ? Object.keys(fails).length + ' kinds of failure' : 'all passed'}`); process.exit(Object.keys(fails).length ? 1 : 0);
