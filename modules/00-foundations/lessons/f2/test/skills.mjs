// f2's skills, in node: every generator swept (3,000 draws a skill). For each number problem: the last step is the answer; the
// printed steps, worked again from the rounded numbers shown, give the step's value; no trap sits within twice the
// tolerance of the answer; the sense line is true of the draw; answers stay in a real machine's range. For the formulas:
// the answer agrees with a numerical slope or integral of the formula in the problem, and no trap equals the answer.
//   node modules/00-foundations/lessons/f2/test/skills.mjs
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), JetRef = require(ROOT + 'kit/reference/reference.js');
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f });
vm.runInContext(readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), ctx);
let pass = 0, fail = 0; const said = new Set(), ok = (c, m, key = m) => { if (c) pass++; else { fail++; if (!said.has(key)) { said.add(key); console.log('FAIL ' + m); } } };
const mul = s => { const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); f(); return f; };   // the first numbers of neighbouring seeds are alike, and picked the same machine every time
/* a printed working line, as arithmetic: units and thousands commas out, signs to ASCII */
const UNITS = /µm\/mm|µm\/K|µm\/s|µm|\b(?:rev\/min|rev\/s²|rev\/s|km\/min|K\/min|kg\/s³|kg\/s²|kg\/s|kg\/m|kg\/L|L\/s|m\/s³|m\/s²|m\/s|m\/km|s\/min|rpm\/s³|rpm\/s²|rpm\/s|K\/km|K\/s|rpm|turns|min|kg|km|mm|m|s|L|h|K)(?![\w²³])|°C/g;
const calc = show => { const e = show.replace(/(\d),(?=\d{3})/g, '$1').replace(UNITS, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'Math.PI').replace(/²/g, '**2').replace(/³/g, '**3'); if (!/^[\d\s.+*/()\-MathPI]+$/.test(e)) return NaN; try { return Function(`return (${e})`)(); } catch { return NaN; } };
const RANGE = { 'f2.rate:kg/s': [0.05, 1.2], 'f2.rate:rpm/s': [3, 120000], 'f2.rate:L/h': [0.03, 0.5], 'f2.slope:kg/s': [0.1, 2.8], 'f2.slope:m/s': [10, 105], 'f2.slope:rpm/s': [200, 9000],
  'f2.area:kg': [5, 12000], 'f2.area:turns': [200, 60000], 'f2.integ:kg': [0.3, 12000], 'f2.integ:turns': [20, 3500], 'f2.integ:m': [30, 1500], 'f2.chain:kg/km': [0.2, 5.5], 'f2.chain:K/min': [0.7, 10.5], 'f2.chain:m/s²': [1, 300], 'f2.chain:mm': [0.01, 9] };
/* the page's own way to write a step's result (practice.js sigk) */
const PR = readFileSync(ROOT + 'kit/lesson/practice.js', 'utf8'), sigk = Function(`return ${/const sigk = (.*?\}; *)(?:\/\*.*)?$/m.exec(PR)[1].trim().replace(/;$/, '')}`)();
/* sense checks that give numbers: [skill, the machine in the problem, unit, from, to, the numbers as the sentence prints them]. A draw may pass
   an end by 5 %, because the sentences say "about" */
const SENSE = [['f2.rate', /airliner in cruise/, 'kg/s', 0.5, 1, 'half a kilogram to a kilogram'], ['f2.rate', /turboprop engine in cruise|helicopter engine in|business-jet engine in/, 'kg/s', 0.06, 0.2, '0.06 to 0.2'], ['f2.rate', /airliner engine’s core/, 'rpm/s', 375, 1250, '375 to 1,250'], ['f2.rate', /gas generator|turbocharger/, 'rpm/s', 1500, Infinity, '1,500 or more'], ['f2.rate', /power-station/, 'rpm/s', 3, 12, '3 to 12'],
  ['f2.rate', /oil/, 'L/h', 0, 0.5, 'under half a litre'],
  ['f2.chain', /airliner engine/, 'kg/km', 2, 5, '2 to 5'], ['f2.chain', /turboprop|helicopter|business-jet/, 'kg/km', 0.3, 2.5, '0.3 to 2.5'], ['f2.chain', /light propeller|balloon/, 'K/min', 0.8, 3, '0.8 to 3'], ['f2.chain', /airliner|business jet/, 'K/min', 2.5, 10, '2.5 to 10'],
  ['f2.chain', /helicopter/, 'm/s²', 2, 10, '2 to 10'], ['f2.chain', /fan|wheel|core rotor/, 'm/s²', 13, 280, '13 to 280'], ['f2.chain', /thousandths/, 'mm', 0.1, 4, 'tenths of a millimetre up to a few']], used = new Set();
const sense = (id, p, tag) => { const h = SENSE.find(x => x[0] === id && x[2] === p.unit && x[1].test(p.ctx)); if (h) { used.add(h); ok(p.sense.includes(h[5]), `${tag}: the sense check no longer says "${h[5]}": ${p.sense}`, tag + h[5]); const e = p.ans < h[3] ? h[3] / p.ans : p.ans / h[4]; ok(e <= 1.05, `${tag}: ${p.ans} ${p.unit} is outside the sense check's ${h[5]} · ${p.ctx}`, tag + h[5] + 'v'); }
  else { const rest = p.sense; ok(!/\d/.test(rest) || /The flow at this moment|The rise is quickest|lies between two rectangles|all the way it would|always below/.test(rest), `${tag}: a sense check gives numbers no test reads: ${p.sense}`, tag + 'n'); } };
/* a printed line, worked from its printed numbers, gives the result printed beside it, to half of its last digit */
const printed = (p, tag) => p.steps.forEach(s => { const v = calc(s.show); const t = sigk(s.v), n = +t.replace(/,/g, ''), half = 0.5001 * 10 ** -(t.split('.')[1] || '').length; ok(Math.abs(v - n) <= half, `${tag}: "${s.show}" gives ${v}, the page prints ${sigk(s.v)}`, tag + s.label + 'p'); long = Math.max(long, ...(s.show.match(/\d[\d,.]*/g) || []).map(x => x.replace(/[,.]/g, '').replace(/^0+/, '').length)); }); let long = 0;
/* a graph problem: every reading is a crossing of the grid; the drawing puts its marks there, the curve touches the straight line at the
   moment asked for and nowhere crosses it; the sense line is true; the words and the givens repeat no reading; the description gives the readings
   and not the answer; any one reading a fifth of a square off is still right, and two points on the curve never are */
/* the slips stand at least twice the tolerance away, so an answer at the edge of the tolerance is never nearer a slip */
const apart = (p, tag) => p.traps.forEach(t => ok(Math.abs(t[0] - p.ans) >= 2 * p.tol, `${tag}: a slip within twice the tolerance: ${t[1]}`, tag + 'z'));
const graph = (p, tag) => { const g = p.graph, svg = ctx.JetSkills[tag.split(' ')[0]].pic(p), X = i => +(92 + i * 52).toFixed(1), Y = j => +(272 - j * 38).toFixed(1), has = (i, j) => svg.includes(`cx="${X(i)}" cy="${Y(j)}"`), D = p.givens.find(q => q[0] === 'mass of one litre')[1], whole = v => Math.abs(v - Math.round(v)) < 1e-9, w = p.ctx.replace(/t = [\d,]+ s|at least 4 figures/g, '');
  const pts = g.kind === 'area' ? [[0, g.j1], [g.i1, g.j1], [g.i2, g.j2]] : [[g.i1, g.j1], [g.i2, g.j2]];
  ok(pts.every(([i, j]) => whole(i) && whole(j) && i >= 0 && i <= 6 && j >= 0 && j <= 6 && has(i, j)), `${tag}: a point to read is not drawn on a crossing`, tag + 'x'); ok(!/NaN|undefined/.test(svg), `${tag}: a broken drawing`, tag + 'nan');
  ok(!g.read.some(v => v > 0 && w.replace(/,/g, '').match(/\d+(\.\d+)?/g)?.map(Number).includes(v)) && p.givens.every(q => q[0] === 'time t' || q[0] === 'mass of one litre'), `${tag}: the words give a reading: ${p.ctx}`, tag + 'w');
  const say = [...g.says.replace(/,(?=\d)/g, '').matchAll(/\d+(?:\.\d+)?/g)].map(q => +q[0]); ok(g.read.every(v => v === 0 || say.some(q => Math.abs(q - v) < 1e-9)), `${tag}: the description leaves out a reading: ${g.says}`, tag + 's'); ok(/slope|average|area/.test(g.says) === false && !g.says.includes(`${ctx.LP.f(p.ans, 2)} ${p.unit}`), `${tag}: the description gives the answer`, tag + 'a');
  if (g.kind === 'area') { const [A, B, t1, t2] = g.read; ok(p.ans < A * t2 * D && p.ans > B * t2 * D, `${tag}: sense`, tag + 'q'); const V = (a, b, x, y) => (a * x + (a + b) / 2 * (y - x)) * D, d = [.2 * g.y, .2 * g.y, .2 * g.x, .2 * g.x]; g.read.forEach((v, n) => { for (const e of [-1, 1]) { const q = [...g.read]; q[n] += e * d[n]; ok(Math.abs(V(...q) - p.ans) <= p.tol, `${tag}: reading ${n + 1} a fifth of a square off is refused · ${g.says}`, tag + 'm'); } }); apart(p, tag); }
  else { const [y1, y2, x1, x2] = g.read, k = (g.j2 - g.j1) / (g.i2 - g.i1), line = i => g.b + k * i, curve = i => line(i) - g.b * ((i - g.i0) / g.i0) ** 2, avg = curve(g.i0) / g.i0 * g.y / g.x * D; const d = [.2 * g.y, .2 * g.y, .2 * g.x, .2 * g.x], w = (a, b, x, y) => (b - a) / (y - x) * D, c = [curve(g.i1), curve(g.i2)].map(v => v * g.y); g.read.forEach((v, n) => { for (const e of [-1, 1]) { const q = [...g.read]; q[n] += e * d[n]; ok(Math.abs(w(...q) - p.ans) <= p.tol, `${tag}: reading ${n + 1} a fifth of a square off is refused · ${g.says}`, tag + 'm');
      const z = [...c, x1, x2]; z[n] += e * d[n]; ok(Math.abs(w(...z) - p.ans) > p.tol, `${tag}: two points on the curve, one read a fifth of a square off, pass as the tangent · ${g.says}`, tag + 'k'); } }); apart(p, tag);
    ok(Math.abs(line(g.i1) - g.j1) < 1e-9 && Math.abs(line(g.i2) - g.j2) < 1e-9 && Math.abs(curve(0)) < 1e-9 && has(g.i0, line(g.i0)), `${tag}: the line, the curve and the marks do not agree`, tag + 'l'); for (let i = 0; i <= 6; i += .25) ok((curve(i) - line(i)) * g.b <= 1e-9, `${tag}: the curve crosses its line`, tag + 'c'); for (let i = .25; i <= 6; i += .25) ok(curve(i) > curve(i - .25), `${tag}: the curve falls`, tag + 'f');
    if (g.b > 0) { const at = i => k - 2 * g.b * (i - g.i0) / g.i0 ** 2; ok(at(0) <= 3.0001 * at(6), `${tag}: the flow falls to less than a third in a climb: ${at(0) / at(6)}`, tag + 'r'); }
    ok(/more than the average/.test(p.sense) ? p.ans > avg : p.ans < avg, `${tag}: sense`, tag + 'q'); ok(p.traps.some(q => /average so far/.test(q[1]) && Math.abs(q[0] - avg) < 1e-6 * avg), `${tag}: the average so far`, tag + 'v'); } };
const seen = {};
for (const id of ['f2.rate', 'f2.slope', 'f2.area', 'f2.integ', 'f2.chain']) {
  const kinds = {}, S = ctx.JetSkills[id];
  for (let i = 0; i < 3000; i++) { const p = S.gen(mul(i + 1), i < 200 ? { first: true } : {}), k = p.kind, tag = `${id} ${k}`; kinds[k] = kinds[k] || { n: 0, long: 0 }; kinds[k].n++; if (!p.easy) kinds[k].long++;
    ok(Math.abs(p.steps.at(-1).v - p.ans) < 1e-9 * Math.abs(p.ans), `${tag}: last step is not the answer`);
    for (const s of p.steps) { const v = calc(s.show); ok(Number.isFinite(v), `${tag}: cannot read the working "${s.show}"`, tag + s.label); if (Number.isFinite(v)) ok(Math.abs(v - s.v) <= 0.004 * Math.abs(s.v), `${tag}: "${s.show}" gives ${v}, step says ${s.v}`, tag + s.label + 'v'); }
    for (const [v, msg] of p.traps) ok(!(Math.abs(v - p.ans) <= 2 * p.tol), `${tag}: trap ${v} (${msg}) near the answer ${p.ans} · ${p.ctx}`, tag + msg);
    p.steps.forEach(s => (s.traps || []).forEach(([v, msg]) => ok(Math.abs(v - s.v) > 0.02 * Math.abs(s.v), `${tag}: step trap ${v} (${msg}) near ${s.v} · ${p.ctx}`, tag + msg + 's')));
    sense(id, p, tag); printed(p, tag);
    const R = RANGE[`${id}:${p.unit}`]; ok(R && p.ans >= R[0] && p.ans <= R[1], `${tag}: ${p.ans} ${p.unit} outside a real range ${R} · ${p.ctx}`, tag + 'r');
    for (const [n, , u, f] of p.givens) ok(f === undefined || /^[\d.,]+$/.test(f), `${tag}: the given "${n}" prints as "${f} ${u}": the page adds the unit`, tag + n);
    const g = Object.fromEntries(p.givens.map(x => [x[0], x[1]]));
    /* the sense lines that make a claim about this draw */
    if (p.graph) graph(p, tag);
    if (id === 'f2.slope' && p.unit === 'kg/s' && !p.graph) ok(p.ans < g['number in front of t'], `${tag}: sense`);
    if (id === 'f2.slope' && p.unit === 'm/s') ok(p.ans <= 105, `${tag}: speed ${p.ans} beyond a take-off run`);
    if (id === 'f2.area' && g['flow at the end']) ok(p.ans > g['flow at the end'] * g.time && p.ans < g['flow at the start'] * g.time, `${tag}: sense`);
    if (id === 'f2.integ' && g['plain number']) { ok(p.ans < g['plain number'] * (g['later time'] - g['earlier time']), `${tag}: sense`); ok(g['plain number'] - g['number in front of t'] * g['later time'] > 0, `${tag}: the flow goes below zero · ${p.ctx}`); }
    if (id === 'f2.integ' && p.unit === 'm') { const V = t => g['number in front of t'] * t - g['number in front of t²'] * t * t, a = g['earlier time'], b = g['later time']; ok(V(b) > V(a) && p.ans > V(a) * (b - a) && p.ans < V(b) * (b - a), `${tag}: sense, the speed must still rise · ${p.ctx}`); ok(V(b) < 100, `${tag}: ${V(b)} m/s at the end`); }
    if (id === 'f2.slope' && p.unit === 'rpm/s') ok(p.ans > 0, `${tag}: falling`);
  }
  /* the corners: random numbers mostly at the ends of their ranges */
  for (let i = 0; i < 3000; i++) { const q = mul(i + 7001), p = S.gen(() => { const x = q(); return x < .35 ? 1e-9 : x < .7 ? 1 - 1e-9 : q(); }, {}); sense(id, p, `${id} ${p.kind}`); printed(p, `${id} ${p.kind}`); }
  for (const [k, v] of Object.entries(kinds)) ok(v.long >= 2, `${id}: type ${k} has too few full problems`);
  seen[id] = Object.keys(kinds).length;
}
/* formulas: the problem's own function (lhs of its first line), differentiated or integrated by numbers */
const E = (x, v) => ctx.LP.calcEval(x, 0, v), SRC = { 'dV/dt =': ['a*t - b*t^2', 't'], 'ds/dt =': ['u*t + a*t^2/2', 't'], 'dm/dt =': ['k*t', 't'], 'dN/dt =': ['c + b*t^2 - k*t^3', 't'], 'dE/dV =': ['m*V^2/2', 'V'], 'dP/dN =': ['k*N^3', 'N'], 'dA/dr =': ['pi*r^2', 'r'] };
const forms = new Map(), F = ctx.JetSkills['f2.derive']; for (let i = 0; i < 400; i++) { const p = F.gen(mul(i + 1)); forms.set(p.ctx, p); }
const RATE = [[/pump delivers a steady/, 'k', v => 0], [/fuel m burned from/, 'a - b*t', () => 0], [/speed is V = u \+ at/, 'u + a*t', () => 0], [/grows as W = kt²/, 'k*t^2', () => 0], [/V = bt − ct²/, 'b*t - c*t^2', () => 0], [/Write the fuel left/, '-(a - b*t)', v => v.f], [/Metal at temperature/, 'a - b*t', v => v.c]];
for (const p of forms.values()) { const r = mul(77), vars = () => Object.fromEntries(Object.entries(p.vars).map(([k, [lo, hi]]) => [k, lo + r() * (hi - lo)]));
  for (let n = 0; n < 20; n++) { const v = vars(), got = E(p.expr, v); let want;
    ok(['diff', 'int', 'between'].includes(p.m) && (p.m === 'between' ? /^Method: integrate each term\. Put in the later time/ : /^Method: take the terms/).test(p.method) && /^Check it line by line on the scratch pad: /.test(p.methodMiss) && (p.m === 'between') === /between time b/.test(p.ctx), `f2.derive: no method line of its own: ${p.ctx}`);
    if (p.m === 'diff') { const [fn, x] = SRC[p.ask], h = v[x] * 1e-4; want = (E(fn, { ...v, [x]: v[x] + h }) - E(fn, { ...v, [x]: v[x] - h })) / (2 * h); }
    else { const two = p.m === 'between', R = RATE.find(q => q[0].test(p.ctx)), q = R ? R[1] : 'k*t', lo = two ? v.b : 0, c0 = R && !two ? R[2](v) : 0; ok(R || /between time b/.test(p.ctx), `f2.derive: no rate known for "${p.ctx}"`); let s = 0; const N = 400, d = (v.t - lo) / N; for (let i = 0; i < N; i++) s += E(q, { ...v, t: lo + (i + 0.5) * d }) * d; want = c0 + s; }
    ok(Math.abs(got - want) <= 1e-4 * Math.max(1e-9, Math.abs(want)) + 1e-9 , `f2.derive ${p.ask} ${p.expr}: ${got}, by numbers ${want}`);
  }
  for (const [t, msg] of p.traps) ok(!ctx.LP.formulaMatch || [1, 2, 3, 4].some(() => { const v = vars(); return Math.abs(E(t, v) - E(p.expr, v)) > 1e-3 * Math.abs(E(p.expr, v)); }), `f2.derive: trap ${t} equals the answer ${p.expr} (${msg})`);
}
ok(used.size === SENSE.length, `sense checks never met: ${SENSE.filter(x => !used.has(x)).map(x => x[5])}`); ok(long <= 7, `a printed number has ${long} figures`);
ok(forms.size >= 12, `f2.derive: ${forms.size} formulas`);
console.log(`f2 skills: ${pass} passed, ${fail} failed (types: ${JSON.stringify(seen)}, ${forms.size} formulas; longest printed number ${long} figures)`); process.exit(fail ? 1 : 0);
