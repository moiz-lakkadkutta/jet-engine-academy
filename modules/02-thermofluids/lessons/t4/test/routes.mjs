#!/usr/bin/env node
/* t4's answers, checked on the generator's own output (before the runtime's wrap() filters traps):
     node modules/02-thermofluids/lessons/t4/test/routes.mjs [draws per skill, 20000] [skills file]
   (a) every taught route passes in the answer box and in every step box, at full precision, with 4-figure and with 3-figure in-between values;
   (b) no named mistake equals, or fits inside the tolerance of, an answer or a step, typed in full or to 3 figures;
   (c) t4.derive: no named mistake is the right formula, and the shown line is right;
   (d) the intro says "at least 4 figures"; no answer box is wider than 6 %;
   (e) every given is in the question's text;
   (f) the ranges in the sense lines hold for every draw, and are not much too wide;
   (g) the physics: air at most 100 m/s and less than 5 % change in density, water never near its boiling pressure, the answer by a second route;
   (h) every type comes up, and its stories differ. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js'), args = process.argv.slice(2), N = +args[0] || 20000;
const c = Object.assign(globalThis, { JetRef, document: { readyState: 'loading', addEventListener() {} } }), later = c.queueMicrotask; c.window = c; c.queueMicrotask = () => {};
const NF = {}; Number.prototype.toLocaleString = function (l, o) { const k = l + JSON.stringify(o); return (NF[k] || (NF[k] = new Intl.NumberFormat(l, o))).format(this); };
for (const f of ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js']) vm.runInThisContext(readFileSync(ROOT + f, 'utf8'), f);
const src = readFileSync(args[1] || new URL('../skills.js', import.meta.url), 'utf8'); if (src.split('K.add(S);').length !== 2) throw new Error('skills.js: K.add(S) not found once');
vm.runInThisContext(src.replace('K.add(S);', 'window.RAW = Object.fromEntries(Object.entries(S).map(([id, k]) => [id, k.gen])); K.add(S);'), 'skills.js'); c.queueMicrotask = later;
const rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
process.on('uncaughtException', e => { console.log('FAIL the test stopped: ' + e.message); process.exit(1); });
const LP = c.LP, fails = {}; let checks = 0; const ok = (v, m) => { checks++; if (!v) fails[m] = (fails[m] || 0) + 1; }, F = n => x => x === 0 ? 0 : +x.toPrecision(n), G = 9.81, R = 287.05, sq = Math.sqrt;
/* each type: givens and a rounding q → the values of every step (all the ways to it) and of the answer, by every taught route. Written from the lesson's lines, not from skills.js */
const pa = (h, r) => (g, q) => { const p = [q(q(r * G) * h), q(q(r * h) * G)]; return { s: [p, p.map(x => x / 1000)], a: [q(p[0]) / 1000, p[1] / 1000] }; };
const toV = (dp, r, q) => { const v2 = [q(2 * dp / r), q(q(2 * dp) / r), q(2 * q(dp / r))]; return { v2, v: v2.map(sq) }; };
const ROUTES = {
  't4.depth': [(g, q) => pa(g[0], g[1])(g, q), (g, q) => { const [h, r, , p0] = g, add = q(q(r * G) * h) / 1000; return { s: [[add], [p0 + q(add)]], a: [p0 + q(add), (p0 * 1000 + q(r * G * h)) / 1000] }; },
    (g, q) => pa(g[0], g[1])(g, q), (g, q) => { const [p] = g, x = [p / G, p * 1000 / q(1000 * G), q(p * 1000 / 1000) / G]; return { s: [[G], x], a: x }; }, (g, q) => { const v = q(1000 * G * g[0]) / 1000; return { s: [[v]], a: [v] }; }],
  't4.column': [(g, q) => { const m = g[0] / 1000, r = g[1], v = q(r * G) * m; return { s: [[m], [v]], a: [v, q(r * m) * G] }; },
    (g, q) => { const m = [q(g[0] * 1000 / q(g[1] * G)), q(q(g[0] * 1000 / g[1]) / G)]; return { s: [m, m.map(x => x * 1000)], a: m.map(x => x * 1000) }; },
    (g, q) => { const m = g[0] / 1000, v = [q(q(g[1] * G) * m), q(q(g[1] * m) * G)]; return { s: [v, v.map(x => x / 1000)], a: v.map(x => x / 1000) }; },
    (g, q) => { const m = 2 * g[0], v = [q(g[1] * G) * m / 1000, 2 * q(g[1] * G * g[0] / 1000)]; return { s: [[m], v], a: v }; }],
  't4.speed': [(g, q) => { const t = toV(g[0], g[1], q); return { s: [t.v2, t.v], a: t.v }; },
    (g, q) => { const dp = q(1000 * G * g[0] / 1000), t = toV(dp, 1000, q), d = sq(q(2 * G * g[0] / 1000)); return { s: [[dp], t.v2, [...t.v, d]], a: [...t.v, d] }; },
    (g, q) => { const t = toV(g[0], g[1], q); return { s: [t.v2, t.v], a: t.v }; },
    (g, q) => { const [V, a, b] = g, k = q(b / a), rho = q(2 * a / (V * V)); return { s: [[k], [V * q(sq(k))]], a: [V * q(sq(k)), sq(q(2 * b / rho)), sq(q(V * V) * k)] }; },
    (g, q) => { const [dp, p, T] = g, r = [q(p * 1000 / (R * T)), q(p * 1000 / q(R * T))], t = r.map(x => toV(dp, x, q)); return { s: [r, t.flatMap(x => x.v2), t.flatMap(x => x.v)], a: t.flatMap(x => x.v) }; },
    (g, q) => { const [V, r] = g, d = [r * q(V * V) / 2, q(r / 2) * q(V * V), r * q(V * V / 2)]; return { s: [[V * V], d], a: d }; }],
  't4.throat': [(g, q) => { const [V, s, r] = g, W = q(V / (s / 100)), d = [r * q(q(W * W) - V * V) / 2, q(r * W * W / 2) - q(r * V * V / 2), q(r / 2) * q((W - V) * (W + V))]; return { s: [[W], d], a: d }; },
    (g, q) => { const [A, dp, r] = g, W = toV(dp, r, q).v.map(q), m = W.flatMap(w => [r * A * w, q(r * A) * w, r * q(A * w)]); return { s: [W, m], a: m }; },
    (g, q) => { const [V, a, b, r] = g, k = [q((a / b) ** 2), q(q(a * a * Math.PI / 4) / q(b * b * Math.PI / 4))], W = k.map(x => q(V * x)), d = W.map(w => r * q(q(w * w) - q(V * V)) / 2000); return { s: [k, W, d], a: d }; },
    (g, q) => { const [, V, p, W, r] = g, d = [q(r * q(W * W - V * V) / 2000), q(q(r * W * W / 2000) - q(r * V * V / 2000))]; return { s: [d, d.map(x => p - x)], a: d.map(x => p - x) }; },
    (g, q) => { const [A, B, dp, r] = g, k = q(1 - q(q(B / A) ** 2)), W = [q(sq(q(2 * dp / (r * k)))), q(sq(q(2 * dp / q(r * k)))), q(sq(q(q(2 * dp / r) / k)))], m = W.map(w => r * B * w); return { s: [[k], W, m], a: m }; }] };
/* the fastest air, and the water's lowest pressure if the wide pipe has an ordinary supply (200 kPa above the outside air) */
const FAST = { 't4.speed:0': p => p.ans, 't4.speed:2': p => p.ans, 't4.speed:3': p => p.ans, 't4.speed:4': p => p.ans, 't4.speed:5': (p, g) => g[0], 't4.throat:0': p => p.steps[0].v, 't4.throat:1': p => p.steps[0].v, 't4.throat:3': (p, g) => g[3], 't4.throat:4': p => p.steps[1].v };
const near3 = (t, a) => Math.min(Math.abs(t - a), Math.abs(F(3)(t) - a)), plain = s => s.replace(/,(?=\d{3})/g, '').replace(/−/g, '-');
for (const [id, list] of Object.entries(ROUTES)) {
  ok(/Keep full precision, or at least 4 figures, until the last step/.test(c.JetSkills[id].intro), `${id}: no "at least 4 figures" in the intro`); const range = {};
  for (let n = 0; n < N; n++) {
    const p = c.JetSkills[id].gen(rnd(n * 104729 + 7), {}), v = p.variant, i = +v.split(':')[1], g = p.givens.map(x => x[1]);
    ok(!p.multi || p.steps.length > 1, `${v}: marked as several steps, but has one: Review would show it with its step open`);
    ok(p.tol <= 0.06 * Math.abs(p.ans), `${v}: answer box wider than 6 %`); ok(Math.abs(p.steps.at(-1).v - p.ans) < 1e-9 * Math.abs(p.ans), `${v}: the last step is not the answer`);
    const e = range[i] = range[i] || [1e99, -1e99, p.sense, p.unit, 0]; e[0] = Math.min(e[0], p.ans); e[1] = Math.max(e[1], p.ans); e[4]++;
    p.givens.forEach(([l, x]) => ok(plain(p.ctx).includes(String(+(+x).toPrecision(6))), `${v}: given "${l}" is not in the question (${x})`));
    for (const [mode, q, typed] of [['full', x => x, x => x], ['4 figures', F(4), F(4)], ['3 figures', F(3), F(3)], ['3 figures on the way', F(3), x => x], ['answer to 3', x => x, F(3)]]) {
      const w = list[i](g, q); ok(w.s.length === p.steps.length, `${v}: the test has ${w.s.length} steps, the problem ${p.steps.length}`);
      w.s.forEach((a, j) => p.steps[j] && a.forEach((x, k) => ok(Math.abs(typed(x) - p.steps[j].v) <= p.steps[j].tol, `${v} · step "${p.steps[j].label}" way ${k + 1} · ${mode}: a right route is refused`)));
      w.a.forEach((x, k) => ok(Math.abs(typed(x) - p.ans) <= p.tol, `${v} · answer way ${k + 1} · ${mode}: a right route is refused`)); }
    if (FAST[v]) { const V = FAST[v](p, g); ok(V <= 100, `${v}: air at ${V.toFixed(1)} m/s`); ok(V * V / (2 * 1.4 * R * 250) < 0.05, `${v}: the air is squeezed by more than 5 %`); }
    if (v === 't4.throat:2') ok(p.ans < 200, `${v}: the water's pressure falls below the outside air's`);
    const raw = c.RAW[id](rnd(n * 7919 + 3), {}); (raw.traps || []).forEach(([t, m]) => ok(near3(t, raw.ans) > raw.tol, `${id}: "${m}" fits inside the answer`)); raw.steps.forEach(s => (s.traps || []).forEach(([t, m]) => ok(near3(t, s.v) > s.tol, `${id} · step ${s.label}: "${m}" fits inside it`)));
  }
  ok(Object.keys(range).length === list.length, `${id}: ${Object.keys(range).length} of ${list.length} types came up`);
  for (const [i, [a, b, sense, u, n]] of Object.entries(range)) { const m = plain(sense).match(/About (\d+\.?\d*) to (\d+(?:\.\d+)?)/); ok(m, `${id}:${i}: the sense line gives no range`);
    if (m) { ok(a >= +m[1] * 0.985 && b <= +m[2] * 1.015, `${id}:${i}: range ${a.toPrecision(4)} to ${b.toPrecision(4)} ${u}, sense line says ${m[1]} to ${m[2]}`); if (N >= 10000) ok(a <= +m[1] * 1.3 && b >= +m[2] * 0.85, `${id}:${i}: sense line ${m[1]} to ${m[2]} is much wider than ${a.toPrecision(4)} to ${b.toPrecision(4)}`); }
    console.log(`${id}:${i}  ${a.toPrecision(4)} … ${b.toPrecision(4)} ${u}  (${n})`); }
  for (let i = 0; i < 400; i++) { const w = [0, 1].map(story => c.JetSkills[id].gen(rnd(i * 61 + 5), { story, first: true }).ctx.replace(/[\d.,]+/g, '#')); ok(w[0] !== w[1], `${id}: two stories read the same`); }
}
/* the formulas, each once, by the page's own reader */
{ const seen = {};
  for (let n = 0; n < 900; n++) { const p = c.JetSkills['t4.derive'].gen(rnd(n * 17 + 1), {}); if (seen[p.expr + p.ask]) continue; seen[p.expr + p.ask] = 1; const same = s => LP.formulaMatch(s, p.expr, p.vars);
    ok(same(p.expr), `derive ${p.ask}: its own answer is refused`); p.traps.forEach(([t, m]) => { let x = false; try { x = same(t); } catch (e) { ok(false, `derive ${p.ask}: ${t} cannot be read: ${e.message}`); } ok(!x, `derive ${p.ask}: the mistake ${t} is the right answer (${m})`); });
    const shown = p.show.replace(/^.*=/, '').replace(/₁/g, '1').replace(/₂/g, '2').replace(/½/g, '0.5'); let y = false; try { y = same(shown); } catch (e) {} ok(y, `derive ${p.ask}: the shown line "${shown}" is not the answer`); }
  ok(Object.keys(seen).length === 10, `derive: ${Object.keys(seen).length} of 10 formulas came up`);
  ok(/0\.5/.test(c.JetSkills['t4.derive'].formulaHint('½r(V2² − V1²)') || ''), 'derive: a typed ½ gets no hint');
  for (const [expr, alt] of [['sqrt(2*D/r)', '(2*D/r)^0.5'], ['A*sqrt(2*D*r)', 'r*A*sqrt(2*D/r)'], ['V1*A1/A2', 'A1*V1/A2'], ['r*(V2^2 - V1^2)/2', '0.5*r*(V2-V1)*(V2+V1)'], ['r*V1^2*(1/s^2 - 1)/2', 'r/2*((V1/s)^2-V1^2)']]) { let p; for (let n = 0; n < 900 && (!p || p.expr !== expr); n++) p = c.JetSkills['t4.derive'].gen(rnd(n * 31 + 2), {}); if (p.expr !== expr) { ok(false, `derive: no problem has the answer ${expr}`); continue; } ok(LP.formulaMatch(alt, p.expr, p.vars), `derive: the other way ${alt} is refused`); } }
const F_ = Object.entries(fails); F_.slice(0, 40).forEach(([m, n]) => console.log(`FAIL ${n} × ${m}`)); console.log(`t4 routes: ${checks} checks, ${F_.length} kinds of fault`); process.exit(F_.length ? 1 : 0);
