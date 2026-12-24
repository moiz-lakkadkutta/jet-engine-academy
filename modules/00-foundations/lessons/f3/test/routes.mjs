// f3: a right answer is never marked wrong, and a wrong method never right. Every number skill is worked again here from the numbers AS
// PRINTED, by each taught route, with in-between values in full, to 4 and to 3 figures, typed in full and to 3 figures; every named
// slip is typed too. Then the served skills (no trap lost on the way, every type reaches own work), the formulas, and the Watch.
//   node modules/00-foundations/lessons/f3/test/routes.mjs [draws a skill, 20000]
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { sums } from './do.mjs';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const N = +process.argv[2] || 20000, U = new URL('../', import.meta.url).pathname, JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js');
const run = (c, f) => vm.runInContext(readFileSync(f, 'utf8'), c, { filename: f });
const make = () => { const c = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c); for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) run(c, ROOT + f); return c; };
const served = make(); run(served, U + 'skills.js');
const own = make(), RT = own.JetSkillsRT, raw = {}, sig = RT.sig;
{ const o = {}; for (const k of Object.getOwnPropertyNames(RT)) if (/^LAST/.test(k)) Object.defineProperty(o, k, { get: () => RT[k], set: v => { RT[k] = v; } }); else o[k] = k === 'add' ? d => Object.assign(raw, d) : RT[k]; own.JetSkillsRT = o; run(own, U + 'skills.js'); }
let seed = 12345; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, r3 = n => x => x === 0 ? 0 : +x.toPrecision(n), R = Math.PI / 180, S = d => Math.sin(d * R), C = d => Math.cos(d * R), T = x => Math.atan(x) / R;
const root = (x, y, q) => Math.sqrt(q(q(x) ** 2) + q(q(y) ** 2));
const ROUTES = {
  'f3.add:0': ([F, a], q) => [F * q(S(a)), F * q(C(90 - a))],
  'f3.add:1': ([A, a, B, b], q) => [q(A * C(a)) + q(B * C(b)), q(A * q(C(a))) + q(B * q(C(b)))], 'f3.add:2': ([a, b, c, d], q) => [root(a + c, b + d, q)],
  'f3.rel:0': ([c, u], q) => [root(c, u, q), u / q(S(q(T(u / c))))], 'f3.rel:1': ([c, s, u], q) => [root(c, s - u, q)], 'f3.rel:2': ([u, f], q) => [T(q(u / f)), 90 - T(q(f / u))],
  'f3.dot:0': ([a, b, c, d], q) => [q(a * c) + q(b * d)], 'f3.dot:1': ([F, u, a], q) => [q(F * u) * q(C(a)), q(F * q(C(a))) * u], 'f3.dot:2': ([a, b, u], q) => [b * u, a * 0 + q(b * u)], 'f3.dot:3': ([W, a], q) => [W * q(C(a)), W * q(S(90 - a))],
  'f3.mat:0': ([a, b, d, p, h], q) => [q(b * p) + q(d * h)], 'f3.mat:1': ([a, b, d, h], q) => [q(b * h)], 'f3.mat:2': ([one, s, x, y], q) => [x + q(s * y)], 'f3.mat:3': ([a, b, d, p, h], q) => [root(q(a * p) + q(b * h), q(b * p) + q(d * h), q)],
  'f3.eig:0': ([A, B, D, i, j], q) => [q(q(B * i) + q(D * j)) / j, q(B * i / j) + D], 'f3.eig:1': ([A, B, D]) => [(D - A + Math.sqrt((D - A) ** 2 + 4 * B * B)) / (2 * B)],   // the exact route, B s² + (A − D) s − B = 0
  'f3.eig:2': ([A, B, D, j, i], q) => [q(q(A * j) + q(B * i)) / j, q(q(B * j) + q(D * i)) / i]
};
const Q = { full: x => x, '4 figures': r3(4), '3 figures': r3(3) }, TY = [x => x, r3(3)], num = t => +(/-?\d+(?:\.\d+)?/.exec(String(t).replace(/−/g, '-').replace(/(\d),(?=\d{3})/g, '$1')) || [NaN])[0];
/* a printed working line as arithmetic */
const line = s => { const e = s.replace(/(\d),(?=\d{3})/g, '$1').replace(/µm\/kN|µm\/N|\b(?:kN|kW|m\/s|kt|mm)\b|µm|\bN\b/g, '').replace(/(sin|cos)\((\d+(?:\.\d+)?)°\)/g, (_, f, d) => `(Math.${f}(${d}*Math.PI/180))`).replace(/tan⁻¹\(([\d.]+)\)/g, '(Math.atan($1)*180/Math.PI)').replace(/√\(/g, 'Math.sqrt(').replace(/²/g, '**2').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); try { return Function(`return ${e}`)(); } catch { return NaN; } };
/* the numbers fit the machine they are given for: [what, true when it is so] */
const deg = (y, x) => Math.atan2(y, x) / R, REAL = (key, w, v) => { const has = s => w.startsWith(s), near = (x, lo, hi) => x >= lo && x <= hi;
  if (key === 'f3.dot:0') { const [a, b, c, d] = v, p = deg(d, c); return [`the path is ${p.toFixed(1)}° below level`, has('A truck') ? near(p, 4.5, 15.5) : has('The weight') ? near(p, 1.9, 5.1) && b > 5 * a : has('A winch') && near(p, 14, 31)]; }
  if (key === 'f3.add:0' && /runway/.test(w)) return ['wind across', v[0] * S(v[1]) <= (has('A light') ? 15 : has('A cargo') ? 25 : 30)];
  if (key === 'f3.dot:1' && /glider/.test(w)) return ['the rope of a winch launch', /winch/.test(w) && near(v[2], 20, 60)];
  if (key === 'f3.dot:2' && has('Wind')) return ['more push along the axis', v[0] >= 3 * v[1]];
  if (key === 'f3.dot:3') return ['glide angle', near(90 - v[1], has('A glider') ? 1.5 : 3, has('A glider') ? 3 : 6)];
  if (key === 'f3.mat:2') return ['how far out of square', v[1] <= 0.6 && /rubber|foam/.test(w)];
  if (/^f3\.(mat|eig)/.test(key) && /blades/.test(w)) return ['coupled blades, softness', near(v[0], 0.1, 0.9)]; if (/^f3\.(mat|eig)/.test(key) && has('An engine mount')) return ['engine mount, softness', near(v[0], 10, 40)];
  return ['', true]; };
let checks = 0, slips = 0, fails = 0; const said = new Map(), bad = (k, m) => { fails++; said.set(k, (said.get(k) || 0) + 1); if (said.get(k) === 1) console.log(`FAIL ${k}\n     ${m}`); };
for (const id of ['f3.add', 'f3.rel', 'f3.dot', 'f3.mat', 'f3.eig']) { const kinds = new Set();
  for (let n = 0; n < N; n++) { RT.LASTV = null; const p = raw[id].gen(r, {}), key = RT.LASTV, tol = Math.max(p.tol, 0.5005 * 10 ** (Math.floor(Math.log10(p.ans)) - 2)), v = p.givens.map(x => num(x[3] || sig(x[1], 5))); kinds.add(key);
    if (p.givens.some((x, i) => Math.abs(v[i] - x[1]) > 1e-9)) bad(`a given is printed rounded: ${key}`, JSON.stringify(p.givens));
    { const [what, so] = REAL(key, p.ctx, v); checks++; if (!so) bad(`numbers that do not fit the machine: ${key} · ${what}`, p.ctx); }
    for (const [qn, q] of Object.entries(Q)) for (const [i, x] of ROUTES[key](v, q).entries()) for (const y of TY) { checks++; if (!(Math.abs(y(x) - p.ans) <= tol * (1 + 1e-9))) bad(`right answer refused: ${key} · route ${i + 1} · in between ${qn}`, `${y(x)} for ${p.ans} ± ${tol} · ${p.ctx}`); }
    /* f3.eig: the choice is right by the two factors worked again; the search's printed lines add up, and exactly one s fits, of the whole numbers to 10 and 1 divided by them */
    if (key === 'f3.eig:0') { const [A, B, D, i, j] = v, a = (A * i + B * j) / i, d = (B * i + D * j) / j; checks++; if (p.judge.ans !== (Math.abs(a - d) < 1e-9 ? 1 : 0) || (p.judge.ans === 0 && Math.abs(a - d) < 0.099 * Math.max(a, d))) bad('turned or not is judged wrongly', p.ctx); if (!p.steps.every(s => s.key)) bad('the choice comes without both factors', p.ctx);
      for (const q of Object.values(Q)) for (const x of [q(q(A * i) + q(B * j)) / i, A + q(B * j / i)]) for (const y of TY) { checks++; if (!(Math.abs(y(x) - a) <= 0.01 * a)) bad('right factor across refused', `${y(x)} for ${a} · ${p.ctx}`); } }
    if (key === 'f3.eig:1') { const [A, B, D] = v, [found, wrong] = sums(p.steps[2].show); checks += 2; if (wrong.length || found < 2) bad('the search prints a sum that does not add up', wrong.join()); if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(n => n > 1 ? [1 / n, n] : [1]).filter(s => Math.abs(A + B * s - (B + D * s) / s) < 1e-9).join() !== String(p.ans)) bad('not exactly one s fits', p.ctx); if (!/is not turned\. Here s is positive: [^\d]*\b1 divided by[^\d]*$/.test(p.ctx)) bad('the question lists the values to try', p.ctx); }
    if (/^f3\.eig/.test(key)) { const [A, B, D] = v; checks++; if (!(A * D > B * B)) bad('a support with a factor that is not above zero', p.ctx); }
    p.steps.forEach((s, j) => { if (key === 'f3.eig:1' && j === 2) return; const x = line(s.show), t = sig(s.v), half = 0.5001 * 10 ** -(t.split('.')[1] || '').length; checks++; if (!(Math.abs(x - num(t)) <= half)) bad(`printed line does not give its result: ${key} · ${s.label}`, `${s.show} = ${x}, prints ${t}`);
      if (j < p.steps.length - 1) for (const [w, m] of s.traps || []) for (const y of TY) { slips++; if (Math.abs(y(w) - s.v) <= 0.01 * Math.abs(s.v)) bad(`wrong step accepted: ${key} · ${m}`, `${w} for ${s.v} · ${p.ctx}`); } });
    for (const [w, m] of p.traps) { for (const y of TY) { slips++; if (Math.abs(y(w) - p.ans) <= tol) bad(`wrong method accepted: ${key} · ${m}`, `${w} for ${p.ans} ± ${tol} · ${p.ctx}`); } }
    if (/\bfigures\b|full precision/.test(p.ctx)) bad(`${key} says how many figures to keep: the line under the answer box does`, p.ctx); if (!(p.ans > 0)) bad(`${key} has an answer that is not positive`, p.ctx); }
  const got = {}, full = {}; for (let i = 0; i < 1500; i++) { RT.LASTV = null; const p = raw[id].gen(r, {}); (full[RT.LASTV] = full[RT.LASTV] || new Set()).add(p.traps.length); }
  for (let i = 0; i < 1500; i++) { const p = served.JetSkills[id].gen(r, { solo: true }); got[p.kind] = (got[p.kind] || 0) + 1; checks++; if (!full[p.variant].has(p.traps.length)) bad(`the runtime left out a trap: ${p.variant}`, p.ctx); }
  for (const k of Object.keys(ROUTES).filter(k => k.startsWith(id + ':'))) if (!kinds.has(k) || !(got[k] > 50)) bad(`${k} does not reach own work`, JSON.stringify(got)); }
/* formulas: other right ways to write them pass, no trap does */
{ const ALT = { 'F*c': ['cF'], 'F*s': ['sF'], '(a + c)^2 + b^2': ['a^2 + 2ac + c^2 + b^2', '(c+a)² + b²'], 'u^2 + v^2': ['v² + u²', 'u*u + v*v'], 'u^2 + (k - v)^2': ['u² + (v - k)²', 'u^2 + k^2 - 2kv + v^2'], 'a*c + b*d': ['bd + ac'], 'b*v': ['vb', 'a*0 + bv'], 'c*p + d*q': ['qd + pc'], 'a - b': ['-b + a', 'a*1 + b*(-1)'], '2*a + b': ['b + 2a', 'a + a + b'], 'A/c': ['A*(1/c)'], 'g - a': ['-a + g'], '(g + h)/2': ['g/2 + h/2', '0.5(g + h)'], '(g - h)/2': ['g/2 - h/2', '0.5g - 0.5h'], '(m - b*q)/a': ['m/a - bq/a', '(m - qb)/a'], 'a + b': ['b + a', 'a*1 + b*1'] };
  for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js']) run(own, ROOT + f); for (const f of ['calc.js', 'pics/common.js', 'pics/rig.js', 'pics/arrows.js', 'pics/machine.js', 'lesson.js']) run(own, U + f);
  /* the wind triangle is drawn to scale: the arrows' lengths and directions against the numbers beside them */
  { const F = own.F3, l = [...own.F3P.wind.matchAll(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" class="[vw]"/g)].map(m => Object.assign([m[3] - m[1], m[4] - m[2]], { from: [+m[1], +m[2]], to: [+m[3], +m[4]] })), len = ([x, y]) => Math.hypot(x, y), [air, blade, turned, wind] = l; checks += 4;
    if (l.length === 4 && (Math.hypot(turned[0] + blade[0], turned[1] + blade[1]) > 0.2 || Math.hypot(turned.from[0] - air.to[0], turned.from[1] - air.to[1]) > 0.2 || Math.hypot(wind.from[0] - air.from[0], wind.from[1] - air.from[1]) > 0.2 || Math.hypot(wind.to[0] - turned.to[0], wind.to[1] - turned.to[1]) > 6)) bad('wind triangle: the turned arrow is not the blade reversed and added', JSON.stringify(l));
    if (l.length !== 4 || Math.abs(len(air) / F.Cx / (len(blade) / F.U) - 1) > 0.01) bad('wind triangle: air and blade are not to one scale', JSON.stringify(l)); if (Math.abs(len(wind) / F.Wrel / (len(blade) / F.U) - 1) > 0.03) bad('wind triangle: the wind felt is not to scale', JSON.stringify(l)); if (Math.abs(deg(-wind[1], wind[0]) - F.beta) > 0.3) bad('wind triangle: wrong angle', `${deg(-wind[1], wind[0])} for ${F.beta}`); }
  const m = new Map(); for (let i = 0; i < 600; i++) { const p = served.JetSkills['f3.derive'].gen(r, {}); m.set(p.variant, p); } if (m.size < 12) bad('at least 12 formulas', `${m.size}`);
  const right = (x, p) => { try { return !!own.LP.formulaMatch(x, p.expr, p.vars); } catch { return false; } };
  for (const p of [...m.values(), ...own.LESSON.steps.filter(b => b.ask && b.ask.expr).map(b => b.ask)]) { if (!ALT[p.expr]) bad(`no other forms listed for ${p.expr}`, ''); for (const x of [p.expr, ...ALT[p.expr] || []]) { checks++; if (!right(x, p)) bad(`right formula refused: ${x} for ${p.expr}`, p.ctx || p.q); } for (const [x, w] of p.traps) { slips++; if (right(x, p)) bad(`wrong formula accepted: ${x} for ${p.expr}`, w); } }
  const F = own.F3, asks = own.LESSON.steps.filter(b => b.ask && b.ask.num !== undefined).map(b => b.ask), WR = [(v, q) => [root(v[0], v[1], q)], (v, q) => [q(v[2] * v[4]) + q(v[3] * v[5])]]; if (asks.length !== 2) bad('two number questions in the Watch', `${asks.length}`);
  asks.forEach((a, i) => { const v = [...a.q.matchAll(/\d+(?:\.\d+)?/g)].map(x => +x[0]); for (const q of Object.values(Q)) for (const x of WR[i](v, q)) for (const y of TY) { checks++; if (!(Math.abs(y(x) - a.num) <= a.tol)) bad(`Watch, right answer refused: ${a.q}`, `${y(x)} for ${a.num}`); } for (const [t, w] of a.traps) { slips++; if (Math.abs(t - a.num) <= 2 * a.tol) bad(`Watch, wrong method accepted: ${w}`, `${t}`); } });
  /* the sums printed in the Watch's texts and pictures add up from the numbers on screen */
  { let n = 0; for (const b of own.LESSON.steps) for (const t of [b.say, b.more, b.ask && b.ask.q, b.ask && b.ask.why, ...(b.ask ? [...(b.ask.hints || []), ...(b.ask.traps || []).map(t => t[1])] : []), ...[...String(b.pic || '').matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(x => x[1])].filter(Boolean)) { const [k, wrong] = sums(t); n += k; checks += k; wrong.forEach(w => bad('a printed sum does not add up', w)); } if (n < 5) bad('the printed sums were found', `${n}`); console.log(`sums printed in the Watch: ${n}`); }
  console.log(`formulas: ${m.size}`); }
console.log(`f3 routes: ${N} draws a skill, ${checks} right answers and ${slips} wrong ones typed, ${fails} judged wrongly${fails ? ` (${said.size} kinds)` : ''}`); process.exit(fails ? 1 : 0);
