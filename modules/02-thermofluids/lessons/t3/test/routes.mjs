#!/usr/bin/env node
/* t3's answers, checked on the generator's own output (before the runtime's wrap() filters traps):
     node modules/02-thermofluids/lessons/t3/test/routes.mjs
   (a) every taught route passes in the answer box and every step box, at full precision, with 4-figure and with 3-figure
       in-between values, with 273.15 and with 273;
   (b) no named mistake equals, or fits inside the tolerance of, an answer or a step, typed in full or to 3 figures;
   (c) t3.derive: no named mistake is the right formula, and other correct ways to write it are accepted;
   (d) every number skill says "at least 4 figures" before the first answer; no answer box is wider than 6 %;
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
/* The page's scripts run in this process's own context: in a separate one every use of Math is a slow lookup. toLocaleString builds a new
   formatter for every number, so one is kept for each setting; it is the same Intl formatter, and writes the same text. */
const c = Object.assign(globalThis, { JetRef, document: { readyState: 'loading', addEventListener() {} } }), later = c.queueMicrotask; c.window = c; c.queueMicrotask = () => {};
const NF = {}; Number.prototype.toLocaleString = function (l, o) { const k = l + JSON.stringify(o); return (NF[k] || (NF[k] = new Intl.NumberFormat(l, o))).format(this); };
for (const f of ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js']) vm.runInThisContext(readFileSync(ROOT + f, 'utf8'), f);
const src = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'); if (src.split('K.add(S);').length !== 2) throw new Error('skills.js: K.add(S) not found once');
vm.runInThisContext(src.replace('K.add(S);', 'window.RAW = Object.fromEntries(Object.entries(S).map(([id, k]) => [id, k.gen])); K.add(S);'), 'skills.js'); c.queueMicrotask = later;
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
    (g, q, k) => { const [V, G, o, c1, c2, R] = g, P = q(G + o), A = q(c1 + k), B = q(c2 + k), m = q(P * 1000 * V / (R * A)), m2 = q(P * 1000 * V / (R * B)); return { s: [[m], [m2, q(m * A / B)]], a: { 'two masses, RT first': q(P * 1000 * V / q(R * A)) - q(P * 1000 * V / q(R * B)), 'two masses': m - m2, 'share lost': m * q(1 - q(A / B)) } }; }],
  't3.rho': [rhoR(true), rhoR(false), rhoR(true), rhoR(false), (g, q) => { const [p1, T1, p2, T2] = g, a = q(p2 / p1), b = q(T1 / T2); return { s: [[a], [b]], a: { ratios: a * b, 'two densities': q(p2 / T2) / q(p1 / T1), 'divide by the turned ratio': a / q(T2 / T1) } }; }],
  't3.gamma': [(g, q) => { const v = q(g[0] - g[1]); return { s: [[v]], a: { straight: g[0] / v } }; },
    (g, q) => { const [x, R] = g, d = q(x - 1); return { s: [[d]], a: { straight: x * R / d, 'cv first': x * q(R / d), 'γ ratio first': q(x / d) * R } }; },
    (g, q) => { const [m, Q, d, R] = g, v = q(Q * 1000 / (m * d)), w = q(q(Q * 1000 / m) / d); return { s: [[v, w]], a: { straight: v + R, 'per kg first': w + R } }; },
    (g, q) => { const [m, d, x, R] = g, v = q(x - R); return { s: [[v]], a: { straight: m * v * d / 1000, 'per kg first': m * q(v * d) / 1000 } }; }],
  't3.meancp': [mean(1), mean(0), mean(0), mean(1)],
  't3.exam': [
    (g, q, k) => { const [Q, p, t1, t2, M, x, Ru] = g, R = q(Ru / M), T = q(t1 + k), d = [q(p * 1000 / (R * T)), q(p * 1000 / q(R * T)), q(q(p * 1000 / R) / T)], c = q(x * R / (x - 1)), D = t2 - t1; return { s: [[R], d, [c, q(q(x / (x - 1)) * R), q(x * q(R / (x - 1)))]], a: { 'one line': d[0] * Q * c * D / 1000, 'mass flow first': q(d[0] * Q) * c * D / 1000, 'work first': d[0] * Q * q(c * D) / 1000, 'both first': q(d[1] * Q) * q(c * D / 1000), 'R cancelled': p * Q * x / (x - 1) * D / T } }; },
    (g, q) => { const [A, V, p, T, T2, M, x, Ru] = g, R = q(Ru / M), d = [q(p * 1000 / (R * T)), q(p * 1000 / q(R * T))], c = q(x * R / (x - 1)), T1 = [q(T + V * V / (2 * c)), q(T + q(V * V) / q(2 * c)), q(T + q(V * V / 2 / c))], W = q(d[0] * A * V), h1 = q(q(c * T) + V * V / 2);
      return { s: [[R], d, [c, q(x * q(R / (x - 1)))], T1], a: { 'mass flow first': W * c * (T2 - T1[0]) / 1e6, 'one line': d[0] * A * V * c * (T2 - T1[1]) / 1e6, 'work first': W * q(c * (T2 - T1[2])) / 1e6, 'speed taken off the work': W * q(q(c * (T2 - T)) - q(V * V / 2)) / 1e6 } }; },
    (g, q) => { const [m, T1, T2, loss, a, b, h1] = g, lo = Math.floor(T2 / 50) * 50, s = q((T2 - lo) / 50), h2 = [q(a + s * (b - a)), q(b - q(1 - s) * (b - a)), q(a + (T2 - lo) * q((b - a) / 50))], e = h2.map(h => q(h - h1)), w = q(e[0] + loss);
      return { s: [h2, e, [w, q(h2[0] + loss - h1)]], a: { straight: m * w / 1000, 'power of the rise, then the heat': q(m * e[0] / 1000) + q(m * loss / 1000), 'down from the upper row': m * q(e[1] + loss) / 1000, 'average of the end cps': m * q(q(q((cpA(T1) + cpA(T2)) / 2) * (T2 - T1) / 1000) + loss) / 1000 } }; }] };
function cpA(T) { const A = { 200: 1002, 300: 1003.9, 400: 1013, 500: 1029.3, 600: 1050.7, 700: 1074.5, 800: 1098.4, 900: 1120.9 }, a = Math.floor(T / 100) * 100, f = (T - a) / 100; return A[a] + f * ((A[a + 100] || A[a]) - A[a]); }   // the course's cp of air, typed again
const MODES = [['full', x => x, 273.15, x => x], ['4 figures', F(4), 273.15, F(4)], ['full, +273', x => x, 273, x => x], ['4 figures, +273', F(4), 273, F(4)], ['3 figures', F(3), 273.15, F(3)], ['3 figures, +273', F(3), 273, F(3)], ['3 figures on the way, answer in full', F(3), 273.15, x => x], ['the same, +273', F(3), 273, x => x]];
const stepTol = s => s.tol || (s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9)), N = 4000;
for (const [id, list] of Object.entries(ROUTES)) {
  ok(/Keep full precision, or at least 4 figures, until the last step/.test(c.JetSkills[id].intro), `${id}: no "at least 4 figures" in the intro`);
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
    const m = sense.replace(/,(?=\d{3})/g, '').match(/About (\d+\.?\d*) to (\d+(?:\.\d+)?)/); ok(m || `${id}:${i}` === 't3.mass:1', `${id}:${i}: the sense line gives no range`);   // the cabin's line gives a rough mass for its own numbers instead: (k)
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
/* (k) panel round 1: the cabin's sense line gives a rough mass for this cabin, near the answer but never the answer; a litres slip names the litres;
   a type never reads the same guided and on your own; the factors are not called shares */
for (let n = 0; n < 3000; n++) { const p = c.JetSkills['t3.mass'].gen(rnd(n * 4409 + 3), {}), num = x => +x.replace(/,/g, '');
  if (p.variant === 't3.mass:1') { const m = p.sense.match(/= ([\d,.]+) kg/); ok(m && Math.abs(num(m[1]) / p.ans - 1) < 0.12, `cabin: rough ${m && m[1]} for ${p.ans}`); }
  if (p.variant === 't3.mass:4') for (const k of [10, 100, 1000]) for (const y of [p.ans * k, F(3)(p.ans * k)]) { const t = [...p.traps].sort((a, b) => Math.abs(a[0] - y) - Math.abs(b[0] - y))[0]; ok(/1,000 litres make 1 m³/.test(t[1]) && Math.abs(t[0] - y) <= 0.01 * y, `tyre: ${k} times too big reads "${t[1]}"`); } }
/* panel round 2 (#1, #47): every type has 2 or 3 stories, all with the same givens in the text; one type never tells the same story twice running, with help or alone */
{ const plain = s => s.replace(/,(?=\d{3})/g, '').replace(/−/g, '-'), words = s => s.replace(/[\d.,]+/g, '#').replace(/(?:Helium|Argon|Carbon dioxide|Methane|helium|argon|carbon dioxide|methane|[Tt]he hot gas behind a burner|At # K )/g, '@');
  for (const id of ['t3.mass', 't3.state', 't3.rho', 't3.gamma', 't3.meancp']) { const w = {};
    for (let n = 0; n < 300; n++) for (const story of [0, 1, 2]) { const p = c.JetSkills[id].gen(rnd(n * 61 + 5), { story }), v = p.variant; ((w[v] = w[v] || {})[story] = w[v][story] || new Set()).add(words(p.ctx)); p.givens.forEach(([l, x]) => ok(plain(p.ctx).includes(String(+(+x).toPrecision(6))), `${v}, story ${story}: given "${l}" is not in the question`)); }
    for (const [v, s] of Object.entries(w)) { const all = [0, 1, 2].map(i => [...s[i]].sort().join('|')); ok(all[0] !== all[1] && all[2] !== all[1], `${v}: two stories read the same`); if (/:0$/.test(v)) ok(new Set(all).size === 3, `${v}: the skill’s first type needs 3 stories`); }
    /* as on the page: the count of finished problems moves, and each problem is drawn many times */
    let tries = 0; c.JetPractice = { skill: () => ({ tries }) }; const last = {}, seq = []; for (; tries < 60; tries++) { const o = tries < 2 ? { first: true, solo: false, proof: tries === 1 } : { first: false, solo: tries % 2 === 0, proof: tries % 2 === 1 }, told = {}; for (let n = 0; n < 25; n++) { const p = c.JetSkills[id].gen(rnd(n * 733 + tries), o); (told[p.variant] = told[p.variant] || new Set()).add(words(p.ctx)); if (tries < 4) seq[tries] = words(p.ctx); }
      for (const [v, s] of Object.entries(told)) { if (id !== 't3.gamma') ok(s.size === 1, `${v}: one problem is drawn with two stories`); ok(!last[v] || ![...s].some(x => last[v].has(x)), `${v}: the same story twice running`); last[v] = s; } }
    ok(seq[0] !== seq[1], `${id}: the worked example and the first guided problem tell the same story`); delete c.JetPractice; }
  for (let n = 0; n < 200; n++) { const p = c.JetSkills['t3.derive'].gen(rnd(n * 17 + 1), { first: false, solo: false, proof: false }); ok(p.m === 'solve', `t3.derive starts with ${p.expr}`); }
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => i * 40)) { const p = c.JetSkills['t3.derive'].gen(rnd(n), {}); if (p.expr === 'R/(g - 1)') ok(p.hints1.length === 2 && p.traps.some(t => t[0] === 'R/g'), 't3.derive: R/g has no message, or one hint only'); } }
/* referee 3: in the enthalpy problem no wrong row, halfway value or missing heat, alone or together, is accepted, typed in full or to 3 figures; the average of the two end cps always is */
{ let n = 0, k = 0; const r3 = F(3), q = { h: 0, P: 0, cp: 0 }; for (; n < 3000; k++) { const p = c.JetSkills['t3.exam'].gen(rnd(k * 97 + 11), {}); if (p.variant !== 't3.exam:2') continue; n++;
    const [m, T1, T2, loss, a, b, h1] = p.givens.map(g => g[1]), s = (T2 % 50) / 50, h2 = a + s * (b - a), st = p.steps[0], hs = [a, b, (a + b) / 2, b - s * (b - a)], P = [...hs, h2].flatMap(h => [0, loss, -loss].map(l => [h, l])).filter(([h, l]) => !(h === h2 && l === loss)).map(([h, l]) => m * (h - h1 + l) / 1000);
    const hit = (x, v, tol) => [x, r3(x)].some(y => Math.abs(y - v) <= tol); if (hs.some(h => hit(h, st.v, st.tol))) q.h++; if (P.some(x => hit(x, p.ans, p.tol))) q.P++; if (!hit(m * ((cpA(T1) + cpA(T2)) / 2 * (T2 - T1) / 1000 + loss) / 1000, p.ans, p.tol)) q.cp++; }
  console.log(`enthalpy problem, ${n} draws: wrong h accepted ${q.h}, wrong power accepted ${q.P}, the average of the end cps refused ${q.cp}`); ok(!q.h, 'enthalpy: a wrong h at the exit is accepted'); ok(!q.P, 'enthalpy: a wrong power is accepted'); ok(!q.cp, 'enthalpy: the average of the end cps is refused'); }
for (const id of ['t3.mass', 't3.rho']) { const w = {}; for (let n = 0; n < 600; n++) for (const solo of [false, true]) { const p = c.JetSkills[id].gen(rnd(n * 97 + 1), { solo }); (w[p.variant] = w[p.variant] || [new Set(), new Set()])[+solo].add(p.ctx.replace(/[\d.,]+/g, '#')); if (id === 't3.rho') p.steps.forEach(s => ok(!/share/.test(s.label), `${p.variant}: a factor above 1 is called a share`)); }
  for (const [v, [a, b]] of Object.entries(w)) ok(a.size && b.size && ![...a].some(x => b.has(x)), `${v}: the same words guided and on your own`); }
/* (l) t3.exam: every natural slip is refused, in the answer and in the density box, and reads its own message */
{ let slips = 0; const RA = 287.05, pts = [999, 0];
  for (let n = 0; n < 12000; n++) { const p = c.JetSkills['t3.exam'].gen(rnd(n * 5527 + 17), {}), g = p.givens.map(x => x[1]), works = p.variant === 't3.exam:0', v = p.variant; let A, D, at = 1;
    if (works) { const [Q, P, t1, t2, M, x, Ru] = g, R = Ru / M, T = t1 + 273.15, d = P * 1000 / (R * T), cp = x * R / (x - 1), dT = t2 - t1;
      A = [[Q * cp * dT / 1000, /volume flow as the mass flow/], [d * Q * (cp - R) * dT / 1000, /used cv/], [d * Q * cp * dT, /in W/], [d * cp * dT / 1000, /one cubic metre/], [d * Q * cp * (dT + 273.15) / 1000, /do not add 273/], [d * Q * cp * (t2 + 273.15) / 1000, /not the exit temperature/], [d / 1000 * Q * cp * dT / 1000, /pressure in Pa/], [P * 1000 / (R * (t2 + 273.15)) * Q * cp * dT / 1000, /density used the exit temperature/]];
      D = [[d / 1000, /kPa/], [P * 1000 / (R * t1), /°C/], [P * 1000 / (RA * T), /air’s gas constant/], [1 / d, /Turned over/], [d * 1000, /came out in kJ/], [P * 1000 / (R * (t2 + 273.15)), /density used the exit temperature/]]; }
    else if (v === 't3.exam:2') { const [m, T1, T2, loss, a, b, h1] = g, s = (T2 % 50) / 50, h2 = a + s * (b - a), w = h2 - h1 + loss; at = 0;
      A = [[m * (h2 - h1) / 1000, /leaves out the heat lost/], [m * (h2 - h1 - loss) / 1000, /add it/], [m * (h2 + loss) / 1000, /not h at the exit alone/], [m * h2 / 1000, /not h at the exit alone/], [m * (1.0045 * (T2 - T1) + loss) / 1000, /one cold cp/], [m * w, /in kW/], [w, /one kilogram/], [m * (a - h1 + loss) / 1000, /row below/], [m * (b - h1 + loss) / 1000, /row above/], [m * (b - s * (b - a) - h1 + loss) / 1000, /turned over/]];
      D = [[a, /row below/], [b, /row above/], [b - s * (b - a), /turned over/], [(a + b) / 2, /halfway/]]; }
    else { const [S, V, P, T, T2, M, x, Ru] = g, R = Ru / M, d = P * 1000 / (R * T), cp = x * R / (x - 1), W = d * S * V, T1 = T + V * V / (2 * cp);
      A = [[W * cp * (T2 - T) / 1e6, /static temperature/], [W * (cp - R) * (T2 - T1) / 1e6, /used cv/], [d * V * cp * (T2 - T1) / 1e6, /left out the area/], [S * V * cp * (T2 - T1) / 1e6, /volume flow as the mass flow/], [cp * (T2 - T1) / 1e6, /one kilogram/], [W * cp * (T2 - T1) / 1e3, /in kW/], [W * cp * T2 / 1e6, /not the exit temperature/], [W / 1000 * cp * (T2 - T1) / 1e6, /pressure in Pa/], [W * cp * (T2 - T - V * V / cp) / 1e6, /left out the 2/], [W * (cp - R) * (T2 - T - V * V / (2 * (cp - R))) / 1e6, /used cv/], [P * 1000 / (R * T1) * S * V * cp * (T2 - T1) / 1e6, /density used the total temperature/]];
      const pt = P * (1 + 0.2 * V * V / (1.4 * R * T)) ** 3.5; pts[0] = Math.min(pts[0], pt); pts[1] = Math.max(pts[1], pt); ok(pt > 95 && pt < 102, `${v}: total pressure ${pt.toFixed(1)} kPa: air from a room has the room’s`);
      D = [[d / 1000, /kPa/], [P * 1000 / (R * T2), /exit temperature/], [1 / d, /Turned over/], [d * 1000, /came out in kJ/], [P * 1000 / (R * T1), /density used the total temperature/]]; const s = p.steps[3]; for (const y of [T + V * V / cp, T - V * V / (2 * cp)]) ok(Math.abs(F(4)(y) - s.v) > s.tol, `${v}: a slip in the total temperature is marked right`); }
    p.givens.forEach(([l, x]) => ok(String(x).length <= 7, `${v}: ${l} prints as ${x}`));
    const st = p.steps[at]; for (const [list, val, tol, traps, w] of [[A, p.ans, p.tol, p.traps, 'power'], [D, st.v, st.tol, st.traps, at ? 'density' : 'h at the exit']]) for (const [y0, re] of list) for (const y of [y0, F(3)(y0)]) { slips++; ok(Math.abs(y - val) > tol, `${v} · ${w}: a slip (${re}) is marked right`); const t = [...traps].sort((a, b) => Math.abs(a[0] - y) - Math.abs(b[0] - y))[0]; ok(re.test(t[1]) && Math.abs(t[0] - y) <= Math.max(tol, 0.01 * Math.abs(y)), `${v} · ${w}: a slip (${re}) reads "${t[1]}"`); } }
  console.log(`t3.exam: ${slips} slips tried, in 12,000 draws; total pressure going in ${pts.map(x => x.toFixed(1)).join(' to ')} kPa`); }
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
