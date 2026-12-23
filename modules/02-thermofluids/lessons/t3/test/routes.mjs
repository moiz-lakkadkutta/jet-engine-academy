#!/usr/bin/env node
/* t3's answers, checked on the generator's own output (before the runtime's wrap() filters traps):
     node modules/02-thermofluids/lessons/t3/test/routes.mjs
   (a) every taught route passes in the answer box and every step box, at full precision, with 4-figure and with 3-figure
       in-between values, with 273.15 and with 273;
   (b) no named mistake equals, or fits inside the tolerance of, an answer or a step, typed in full or to 3 figures;
   (c) t3.derive: no named mistake is the right formula, and other correct ways to write it are accepted;
   (d) every number skill says "Keep 4 figures" before the first answer; no answer box is wider than 6 %;
   (e) every quantity in the givens is also in the question's text;
   (f) the ranges in the sense lines hold for every draw;
   (g) natural slips are refused, and each gets its own message (referee M1, M4, L1, L2): air's R for another gas, °C, the gauge
       reading, cp × T at each end; half of the γ and cp problems are about gases whose R is far from air's;
   (h) no compressor beats a perfect one: every exit means an efficiency of 0.82 to 0.90 by the course gas model (referee M2). */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js');
const c = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c);
for (const f of ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c);
const src = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'); if (src.split('K.add(S);').length !== 2) throw new Error('skills.js: K.add(S) not found once');
vm.runInContext(src.replace('K.add(S);', 'window.RAW = Object.fromEntries(Object.entries(S).map(([id, k]) => [id, k.gen])); K.add(S);'), c);
const rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LP = c.LP, fails = {}; let checks = 0; const bad = m => { fails[m] = (fails[m] || 0) + 1; }, ok = (v, m) => { checks++; if (!v) bad(m); };
const F = n => x => x === 0 ? 0 : +x.toPrecision(n);

const mass = (gauge, lit) => (g, q, k) => { const [V0, p, x, y, z] = g, V = lit ? q(V0 / 1000) : V0, c = gauge ? y : x, R = gauge ? z : y, P = gauge ? q(p + x) : p, T = q(c + k), s = gauge ? [[P], [T]] : [[T]];
  return { s, a: { straight: P * 1000 * V / (R * T), 'pV and RT first': q(P * 1000 * V) / q(R * T), 'pV ÷ R ÷ T': q(q(P * 1000 * V) / R) / T, 'density first': q(P * 1000 / q(R * T)) * V } }; };
const rhoR = kel => (g, q, k) => { const [p, t, R] = g, T = kel ? t : q(t + k); return { s: [[kel ? p * 1000 : T]], a: { straight: p * 1000 / (R * T), 'RT first': p * 1000 / q(R * T), 'p/R first': q(p * 1000 / R) / T } }; };
const mean = m => (g, q) => { const [w, lo, hi, a, b] = m ? g : [1, ...g], c = q((a + b) / 2), d = hi - lo, e = q(c * d / 1000); return { s: m ? [[c], [e]] : [[c]], a: m ? { 'energy first': w * e / 1000, 'flow first': q(w * c) * d / 1e6 } : { straight: e } }; };
const ROUTES = {
  't3.mass': [mass(true), mass(false), mass(false), mass(true), mass(true, true)],
  't3.state': [
    (g, q) => { const [V, a, b] = g, r = q(a / b); return { s: [[r]], a: { ratio: V * r, 'pV first': q(V * a) / b, 'divide by the turned ratio': V / q(b / a) } }; },
    (g, q, k) => { const [V, a, c1, b, c2] = g, A = q(c1 + k), B = q(c2 + k); return { s: [[A], [B]], a: { ratios: V * q(a / b) * q(B / A), 'top and bottom': q(q(V * a) * B) / q(b * A), 'pV/T first': q(q(V * a) / A) * B / b } }; },
    (g, q, k) => { const [G, o, c1, c2] = g, P = q(G + o), A = q(c1 + k), B = q(c2 + k), z = [q(P * B / A), q(P * q(B / A)), q(q(P / A) * B)]; return { s: [[P], z], a: Object.fromEntries(z.map((x, i) => ['route ' + (i + 1), x - o])) }; },
    (g, q, k) => { const [c1, G, L, o] = g, A = q(c1 + k), P = q(G + o), P2 = q(L + o), r = q(P2 / P); return { s: [[A], [r]], a: { ratio: q(A * r) - k, 'top first': q(q(A * P2) / P) - k, 'T₁ ÷ p₁ first': q(q(A / P) * P2) - k } }; },
    (g, q, k) => { const [V, G, o, c1, c2, R] = g, P = q(G + o), A = q(c1 + k), B = q(c2 + k), m = q(P * 1000 * V / (R * A)), m2 = q(P * 1000 * V / (R * B)), h = q(q(P * B / A) - o); return { s: [[m], [h], [m2, q(m * A / B)]], a: { 'two masses, RT first': q(P * 1000 * V / q(R * A)) - q(P * 1000 * V / q(R * B)), 'two masses': m - m2, 'share lost': m * q(1 - q(A / B)) } }; }],
  't3.rho': [rhoR(true), rhoR(false), rhoR(true), rhoR(false), (g, q) => { const [p1, T1, p2, T2] = g, a = q(p2 / p1), b = q(T1 / T2); return { s: [[a], [b]], a: { ratios: a * b, 'two densities': q(p2 / T2) / q(p1 / T1), 'divide by the turned ratio': a / q(T2 / T1) } }; }],
  't3.gamma': [(g, q) => { const v = q(g[0] - g[1]); return { s: [[v]], a: { straight: g[0] / v } }; },
    (g, q) => { const [x, R] = g, d = q(x - 1); return { s: [[d]], a: { straight: x * R / d, 'cv first': x * q(R / d), 'γ ratio first': q(x / d) * R } }; },
    (g, q) => { const [m, Q, d, R] = g, v = q(Q * 1000 / (m * d)), w = q(q(Q * 1000 / m) / d); return { s: [[v, w]], a: { straight: v + R, 'per kg first': w + R } }; },
    (g, q) => { const [m, d, x, R] = g, v = q(x - R); return { s: [[v]], a: { straight: m * v * d / 1000, 'per kg first': m * q(v * d) / 1000 } }; }],
  't3.meancp': [mean(1), mean(0), mean(0), mean(1)] };
const MODES = [['full', x => x, 273.15, x => x], ['4 figures', F(4), 273.15, F(4)], ['full, +273', x => x, 273, x => x], ['4 figures, +273', F(4), 273, F(4)], ['3 figures', F(3), 273.15, F(3)], ['3 figures, +273', F(3), 273, F(3)], ['3 figures on the way, answer in full', F(3), 273.15, x => x], ['the same, +273', F(3), 273, x => x]];
const stepTol = s => s.tol || (s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9)), N = 4000;
for (const [id, list] of Object.entries(ROUTES)) {
  ok(/Keep 4 figures/.test(c.JetSkills[id].intro), `${id}: no "Keep 4 figures" in the intro`);
  const range = {};
  for (let n = 0; n < N; n++) {
    const p = c.JetSkills[id].gen(rnd(n * 104729 + 7), {}), i = +p.variant.split(':')[1], v = p.variant;
    ok(p.tol <= 0.06 * Math.abs(p.ans), `${v}: answer box wider than 6 %`);
    const e = range[i] = range[i] || [1e99, -1e99, p.sense, p.unit]; e[0] = Math.min(e[0], p.ans); e[1] = Math.max(e[1], p.ans);
    p.givens.forEach(([l, x]) => { const plain = p.ctx.replace(/,(?=\d{3})/g, '').replace(/−/g, '-'); ok(plain.includes(String(+(+x).toPrecision(6))), `${v}: given "${l}" is not in the question (${x})`); });
    for (const [mode, q, k, typed] of MODES) {
      const r = list[i](p.givens.map(x => x[1]), q, k);
      r.s.forEach((alts, j) => alts.forEach(x => ok(Math.abs(typed(x) - p.steps[j].v) <= stepTol(p.steps[j]), `${v} · step "${p.steps[j].label}" · ${mode}: a right route is refused`)));
      Object.entries(r.a).forEach(([nm, x]) => ok(Math.abs(typed(x) - p.ans) <= p.tol, `${v} · ${nm} · ${mode}: a right route is refused`));
    }
    const raw = c.RAW[id](rnd(n * 7919 + 3), {});
    const clash = (a, tol, T, w) => (T || []).forEach(([t, m]) => ok(Math.min(Math.abs(t - a), Math.abs(F(3)(t) - a)) > tol, `${v[0] && id} · ${w}: "${m}" fits inside the answer`));
    clash(raw.ans, raw.tol, raw.traps, 'answer'); raw.steps.forEach(s => clash(s.v, stepTol(s), s.traps, 'step ' + s.label));
  }
  for (const [i, [a, b, sense, u]] of Object.entries(range)) {
    const m = sense.replace(/,(?=\d{3})/g, '').match(/About (\d+\.?\d*) to (\d+(?:\.\d+)?)/); ok(m, `${id}:${i}: the sense line gives no range`);
    if (m) ok(a >= +m[1] * 0.985 && b <= +m[2] * 1.015, `${id}:${i}: range ${a.toPrecision(4)} to ${b.toPrecision(4)} ${u}, sense line says ${m[1]} to ${m[2]}`);
    console.log(`${id}:${i}  ${a.toPrecision(4)} … ${b.toPrecision(4)} ${u}`);
  }
}
/* (g) the message a learner reads for a slip: the named mistake nearest to what was typed, in full and to 3 figures */
const A_R = 287.05, k0 = 273.15, AIRS = /air’s gas constant/, DEG = /used °C/, GA = /gauge/;
const SLIPS = {
  't3.mass:2': ([V, p, c, R]) => [[p * 1000 * V / (A_R * (c + k0)), AIRS], [p * 1000 * V / (R * c), DEG]],
  't3.mass:3': ([V, g, o, c, R]) => [[(g + o) * 1000 * V / (A_R * (c + k0)), AIRS], [g * 1000 * V / (R * (c + k0)), GA], [(g + o) * 1000 * V / (R * c), DEG]],
  't3.state:1': ([V, a, c1, b, c2]) => [[V * a / b * c2 / c1, DEG]],
  't3.state:2': ([g, o, c1, c2]) => [[(g + o) * c2 / c1 - o, DEG]],
  't3.state:4': ([V, g, o, c1, c2, R]) => { const m = (P, Rg, a, b) => P * 1000 * V / Rg * (1 / a - 1 / b); return [[m(g + o, A_R, c1 + k0, c2 + k0), AIRS], [m(g, R, c1 + k0, c2 + k0), GA], [m(g + o, R, c1, c2), DEG]]; },
  't3.rho:3': ([p, c]) => [[p * 1000 / (A_R * (c + k0)), AIRS]],
  't3.gamma:0': ([c, R]) => R > 285 && R < 291 ? [] : [[c / (c - A_R), AIRS]],
  't3.gamma:1': ([x, R]) => R > 285 && R < 291 ? [] : [[x * A_R / (x - 1), AIRS]],
  't3.gamma:2': ([m, Q, d]) => [[Q * 1000 / (m * d) + A_R, AIRS]],
  't3.meancp:0': ([w, lo, hi, a, b]) => [[w * (b * hi - a * lo) / 1e6, /cp × T at each end/], [w * (a + b) / 2 * (hi + lo) / 2 / 1e6, /averaged the temperatures/]],
  't3.meancp:1': ([lo, hi, a, b]) => [[(b * hi - a * lo) / 1000, /cp × T at each end/]], 't3.meancp:2': ([lo, hi, a, b]) => [[(b * hi - a * lo) / 1000, /cp × T at each end/]], 't3.meancp:3': ([w, lo, hi, a, b]) => [[w * (b * hi - a * lo) / 1e6, /cp × T at each end/]] };
/* (j) recheck of c47783e: brakes and the tank in the sun, each value on the way in full, to 4 or to 3 figures on its own, never miss, so no right working reads "air's gas constant" */
for (let n = 0; n < 1500; n++) { const p = c.JetSkills['t3.state'].gen(rnd(n * 2963 + 9), {}), i = p.variant; if (i !== 't3.state:3' && i !== 't3.state:4') continue; const g = p.givens.map(x => x[1]);
  for (let b = 0; b < 243; b++) for (const k1 of [273.15, 273]) for (const k2 of [273.15, 273]) { const q = (j, x) => { const f = Math.floor(b / 3 ** j) % 3; return f ? F(5 - f)(x) : x; }; let xs;
    if (i === 't3.state:4') { const [V, G, o, c1, c2, R] = g, P = q(0, G + o); xs = { 'two masses': q(3, P * 1000 * V / q(1, R * (c1 + k1))) - q(4, P * 1000 * V / q(2, R * (c2 + k2))) }; }
    else { const [t, G, L, o] = g, P = q(0, G + o), P2 = q(1, L + o); xs = { ratio: q(3, (t + k1) * q(2, P2 / P)) - k2, 'T₁ ÷ p₁ first': q(3, q(2, (t + k1) / P) * P2) - k2 }; }
    for (const [nm, x] of Object.entries(xs)) for (const y of [x, F(3)(x)]) ok(Math.abs(y - p.ans) <= p.tol, `${i} · each on its own · ${nm}: right 3-figure working is refused`); } }
/* (i) referee M3: airship and brakes, with each value on the way rounded to 3 figures or kept in full, in every mix; the pressure
   is rounded with the temperature (the airship's misses came from there: 100.5 kPa read as 101) */
for (const [id, v] of [['t3.mass', 't3.mass:2'], ['t3.state', 't3.state:4']]) for (let n = 0; n < 20000; n++) { const p = c.JetSkills[id].gen(rnd(n * 3571 + 5), {}); if (p.variant !== v) continue; const g = p.givens.map(x => x[1]);
  for (let b = 0; b < 8; b++) for (const k of [273.15, 273.2, 273]) { const [qT, qRT, qX] = [1, 2, 4].map(m => b & m ? F(3) : x => x); let xs;
    if (id === 't3.mass') { const [V, p0, t, R] = g, P = qT(p0), RT = qRT(R * qT(t + k)); xs = { 'pressure ÷ (RT) first': qX(P * 1000 / RT) * V, 'pV first': qX(P * 1000 * V) / RT, 'pV ÷ R ÷ T': qRT(qX(P * 1000 * V) / R) / qT(t + k), 'pV ÷ T ÷ R': qRT(qX(P * 1000 * V) / qT(t + k)) / R }; }
    else { const [V, G, o, c1, c2, R] = g, m = t => qX(qT(G + o) * 1000 * V / qRT(R * qT(t + k))); xs = { 'two masses': m(c1) - m(c2) }; }
    for (const [nm, x] of Object.entries(xs)) for (const y of [x, F(3)(x)]) ok(Math.abs(y - p.ans) <= p.tol, `${v} · mix · ${nm}: right 3-figure working is refused`); } }
const count = {}, M = createRequire(import.meta.url)(ROOT + 'knowledge-tree/src/physics-model.js'), effs = [];
for (const id of Object.keys(ROUTES)) for (let n = 0; n < 6000; n++) { const p = c.JetSkills[id].gen(rnd(n * 6151 + 11), {}), v = p.variant, g = p.givens.map(x => x[1]);
  if (/^t3.gamma:[01]$/.test(v)) { const z = count[v] = count[v] || [0, 0]; z[0]++; if (!(g[1] > 285 && g[1] < 291)) z[1]++; ok(!/nitrogen/i.test(p.ctx), `${v}: nitrogen`); } if (v === 't3.gamma:2') ok(!/nitrogen/i.test(p.ctx), `${v}: nitrogen`);
  for (const [x, re] of (SLIPS[v] ? SLIPS[v](g) : [])) for (const y of [x, F(3)(x)]) { ok(Math.abs(y - p.ans) > p.tol, `${v}: a slip (${re}) is marked right`); const t = [...p.traps].sort((a, b) => Math.abs(a[0] - y) - Math.abs(b[0] - y))[0]; ok(t && re.test(t[1]) && Math.abs(t[0] - y) <= Math.max(p.tol, 0.006 * Math.abs(y)), `${v}: a slip (${re}) reads "${t && t[1]}"`); }
  if (v === 't3.rho:2') { const [P, T] = g, Ts = M.TofPhi(M.phi(288.15, 0) + M.R * Math.log(P / 101.325), 0), e = (M.h(Ts, 0) - M.h(288.15, 0)) / (M.h(T, 0) - M.h(288.15, 0)); effs.push(e); ok(e > 0.815 && e < 0.905, `${v}: ${P} kPa at ${T} K means an efficiency of ${e.toFixed(3)}`); } }
for (const [v, [a, b]] of Object.entries(count)) { ok(b / a > 0.4, `${v}: only ${b} of ${a} are about a gas whose R is not near air's`); console.log(`${v}: ${b} of ${a} test the gas's own R`); }
console.log(`compressor exits: ${effs.length} drawn, efficiency ${Math.min(...effs).toFixed(3)} to ${Math.max(...effs).toFixed(3)}`);
/* formulas: other right ways to write each, by variant */
const ALSO = [['(p*V)/(R*T)', 'p*V/R/T', 'pV/(RT)'], ['p*V/m/R', 'pV/(mR)'], ['mRT/p', 'm*(R*T/p)'], ['p1*(T2/T1)', 'T2/T1*p1', 'p1/(T1/T2)'], ['A*(p1/p2)*(T2/T1)', '(p1*A/T1)*(T2/p2)'], ['(p2/p1)*(T1/T2)', '(p2/(287*T2))/(p1/(287*T1))'], ['R/(1-1/g)', 'g*(R/(g-1))', 'R/(g-1)+R'], ['1/(1-R/cp)', '1+R/(cp-R)'], ['g*R/(g-1)-R', 'g*R/(g-1)/g']];
const seen = new Set();
for (let n = 0; n < 90; n++) { const p = c.JetSkills['t3.derive'].gen(rnd(n * 31 + 1), {}), i = +p.variant.split(':')[1]; seen.add(i);
  p.traps.forEach(([t, m]) => ok(!LP.sameFormula(t, p.expr, p.vars), `t3.derive:${i}: "${m}" is the right formula`)); ALSO[i].forEach(a => { let r; try { r = LP.formulaMatch(a, p.expr, p.vars); } catch (e) { r = e.message; } ok(r === true, `t3.derive:${i}: ${a} is refused (${r})`); }); }
ok(seen.size === 9, `t3.derive: ${seen.size} of 9 forms seen`);
const F_ = Object.entries(fails); console.log(`routes: ${checks} checks, ${F_.length} kinds of failure`); F_.forEach(([m, n]) => console.log(`FAIL ×${n} ${m}`)); process.exitCode = F_.length ? 1 : 0;
