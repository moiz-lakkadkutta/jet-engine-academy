// f2: a right answer is never marked wrong, and a wrong method never right (BRIEF.md, "Rounding along the way"). Every number
// skill, the Watch's number questions and the Do are worked from the numbers AS PRINTED, by every taught route, with the
// in-between values kept in full, to 4 figures and to 3, typed in full and to 3 figures. Every trap is typed too.
//   node modules/00-foundations/lessons/f2/test/routes.mjs [draws a skill, 20000] [--measure]
// The generators are read twice: as written (before the shared runtime redraws a clash or drops a trap), and as served.
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const N = +process.argv[2] || 20000, MEASURE = process.argv.includes('--measure'), U = new URL('../', import.meta.url).pathname;
const require = createRequire(import.meta.url), JetRef = require(ROOT + 'kit/reference/reference.js');
const make = () => { const c = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c); for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c); return c; };
const src = readFileSync(U + 'skills.js', 'utf8'), served = make(); vm.runInContext(src, served);
const own = make(), RT = own.JetSkillsRT, raw = {};
{ const o = {}; for (const k of Object.getOwnPropertyNames(RT)) if (/^LAST/.test(k)) Object.defineProperty(o, k, { get: () => RT[k], set: v => { RT[k] = v; } }); else o[k] = k === 'add' ? d => Object.assign(raw, d) : RT[k]; own.JetSkillsRT = o; vm.runInContext(src, own); }
let seed = 12345; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = n => x => x === 0 ? 0 : +x.toPrecision(n), PI = Math.PI, sig = RT.sig;
const num = t => +(/\d+(?:\.\d+)?/.exec(String(t).replace(/(\d),(?=\d{3})/g, '$1')) || [NaN])[0];
/* v: the givens as printed, in order; q: how an in-between value is rounded */
const integral = (F, terms, W, v, q) => { const [x, y] = v.slice(-2), o = { 'two ends': q(F(y)) - q(F(x)), 'two ends, each term rounded': q(terms(y).reduce((a, b) => a + q(b), 0)) - q(terms(x).reduce((a, b) => a + q(b), 0)), 'term by term': terms(y).reduce((a, b, i) => a + q(b - terms(x)[i]), 0) }; if (W) o['average height (a straight line)'] = q((q(W(x)) + q(W(y))) / 2) * (y - x); return o; };
const edge = (g, f) => Object.fromEntries(g.read.flatMap((_, n) => [-1, 1].map(e => { const r = [...g.read]; r[n] += e * .199 * (n < 2 ? g.y : g.x); return [`reading ${n + 1}, a fifth of a square ${e < 0 ? 'low' : 'high'}`, f(...r)]; })));
const ROUTES = {
  'f2.rate:0': (v, q) => ({ 'kg, then s': q(v[0] - v[1]) / q((v[3] - v[2]) * 60), 'per minute, then ÷ 60': q(q(v[0] - v[1]) / (v[3] - v[2])) / 60 }),
  'f2.rate:1': (v, q) => ({ 'change ÷ time': q(v[1] - v[0]) / v[2] }), 'f2.rate:2': (v, q) => ({ 'change ÷ time': q(v[0] - v[1]) / v[2] }),
  'f2.slope:0': (v, q) => ({ 'power rule': v[0] - q(2 * v[1] * v[2]), '2c first': v[0] - q(q(2 * v[1]) * v[2]) }),
  'f2.slope:1': (v, q, p) => { const g = p.unit === 'kg/s' ? -1 : 1; return { 'power rule': v[0] + g * q(2 * v[1] * v[2]), '2c first': v[0] + g * q(q(2 * v[1]) * v[2]) }; },
  'f2.slope:2': (v, q) => ({ 'power rule': q(2 * v[1] * v[3]) - q(3 * v[2] * v[3] ** 2), 't² rounded first': q(2 * v[1] * v[3]) - q(q(3 * v[2]) * q(v[3] ** 2)) }),
  /* read off the graph: exactly, or any one reading a fifth of a square off, the edge of the tolerance */
  'f2.slope:3': (v, q, { graph: g }) => { const [a, b, x, y] = g.read, k = (a, b) => q(q(b - a) / (y - x)) * v[0]; return { 'read exactly': k(a, b), ...edge(g, (a, b, x, y) => q(q(b - a) / (y - x)) * v[0]), 'kilograms first': q(q(b * v[0]) - q(a * v[0])) / (y - x) }; },
  'f2.area:0': (v, q) => ({ 'average height': q((v[0] + v[1]) / 2) * v[2], 'rectangle + triangle': q(v[1] * v[2]) + q((v[0] - v[1]) / 2 * v[2]) }),
  'f2.area:1': (v, q) => ({ 'two rectangles': q(v[0] * v[1]) + q(v[2] * q(v[3] * 60)) }),
  'f2.area:2': (v, q) => ({ triangle: q(v[0] / 60) * v[1] / 2, 'average speed': q(q(v[0] / 2) / 60) * v[1], 'whole rectangle, then half': q(q(v[0] / 60) * v[1]) / 2 }),
  'f2.integ:0': (v, q) => { const [a, b] = v, W = t => a - b * t; return integral(t => a * t - b * t * t / 2, t => [a * t, -b * t * t / 2], W, v, q); },
  'f2.integ:1': (v, q) => integral(t => v[0] * t * t / 2, t => [v[0] * t * t / 2], t => v[0] * t, v, q),
  'f2.integ:2': (v, q) => ({ ...integral(t => v[0] * t ** 3 / 3, t => [v[0] * t ** 3 / 3], null, v, q), 'number ÷ 3 first': q(v[0] / 3) * q(v[2] ** 3 - v[1] ** 3) }),
  'f2.integ:3': (v, q) => integral(t => v[0] * t * t / 2 - v[1] * t ** 3 / 3, t => [v[0] * t * t / 2, -v[1] * t ** 3 / 3], null, v, q),
  'f2.chain:0': (v, q) => ({ 'time for 1 km': v[0] * q(1000 / v[1]), 'kg/m × 1,000': q(v[0] / v[1]) * 1000, 'speed in km/s': v[0] / q(v[1] / 1000) }),
  'f2.chain:1': (v, q) => ({ 'km/min first': q(v[0] * 60 / 1000) * v[1], 'm/min first': q(q(v[0] * 60) / 1000) * v[1], 'per second, then × 60': q(q(v[0] / 1000) * v[1]) * 60 }),
  'f2.chain:2': (v, q) => ({ 'πD × rev/s²': q(PI * v[0]) * q(v[1] / 60), 'π = 3.14': q(3.14 * v[0]) * q(v[1] / 60), 'πD × rpm/s, then ÷ 60': q(q(PI * v[0]) * v[1]) / 60, 'ωr': q(q(2 * PI / 60 * v[1]) * v[0] / 2) }),
  'f2.chain:3': (v, q) => ({ 'growth rate first': q(v[0] * v[1]) * v[2] / 1000, 'warming first': q(v[1] * v[2]) * v[0] / 1000 })
};
ROUTES['f2.area:3'] = (v, q, { graph: g }) => { const [A, B, x, y] = g.read, k = (A, B) => q(q(A * x) + q(q((A + B) / 2) * (y - x))) * v[0]; return { 'read exactly': k(A, B), 'rectangle to the end, minus the corner': (q(A * y) - q((A - B) / 2 * (y - x))) * v[0], ...edge(g, (A, B, x, y) => q(q(A * x) + q(q((A + B) / 2) * (y - x))) * v[0]) }; };
const Q = { 'in full': x => x, 'to 4 figures': s(4), 'to 3 figures': s(3) }, TYPED = { 'in full': x => x, 'to 3 figures': s(3) };
let checks = 0, traps = 0, fails = 0; const seen = {}, said = new Set(), bad = (key, m) => { fails++; if (!said.has(key)) { said.add(key); console.log(`FAIL ${key}\n     ${m}`); } };
/* a printed working line as arithmetic, each product rounded by q (a printed number is never rounded) */
const UNITS = /µm\/mm|µm\/K|µm\/s|µm|\b(?:rev\/min|rev\/s²|rev\/s|km\/min|K\/min|kg\/s³|kg\/s²|kg\/s|kg\/m|kg\/L|L\/s|m\/s³|m\/s²|m\/s|m\/km|s\/min|rpm\/s³|rpm\/s²|rpm\/s|K\/km|K\/s|rpm|turns|min|kg|km|mm|m|s|L|h|K)(?![\w²³])|°C/g;
const line = (show, q) => { const e = show.replace(/(\d),(?=\d{3})/g, '$1').replace(UNITS, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'Math.PI').replace(/²/g, '**2').replace(/³/g, '**3'), f = x => Function(`return (${x.replace(/−/g, '-')})`)(); if (/\(.*−/.test(e) || !/[−+]/.test(e.replace(/\([^)]*\)/g, ''))) return f(e); const [first, ...rest] = e.split(/(?=[−+])/), part = t => /[*\/]/.test(t) ? q(f(t)) : f(t); return rest.reduce((a, t) => a + part(t), part(first)); };
const LONG = { max: {}, trap: {} };
for (const id of ['f2.rate', 'f2.slope', 'f2.area', 'f2.integ', 'f2.chain']) {
  const kinds = new Set();
  for (let i = 0; i < N; i++) { RT.LASTV = null; const p = raw[id].gen(r, {}), key = RT.LASTV; kinds.add(key); seen[key] = (seen[key] || 0) + 1;
    const sf3 = 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(p.ans))) - 2) * 1.001, tol = Math.max(p.tol, sf3), v = p.givens.filter(g => !/^1 (km|min|mm)$/.test(g[0])).map(g => num(g[3] || sig(g[1])));
    for (const [qn, q] of Object.entries(Q)) for (const [rn, x] of Object.entries(ROUTES[key](v, q, p))) for (const [tn, y] of Object.entries(TYPED)) { checks++; const e = Math.abs(y(x) - p.ans); if (MEASURE) { const k = `${key} ${qn}`; LONG.max[k] = Math.max(LONG.max[k] || 0, 100 * e / Math.abs(p.ans)); } if (e > tol * (1 + 1e-9)) bad(`right answer refused: ${key} · ${rn} · in between ${qn} · typed ${tn}`, `${y(x)} for ${p.ans} ± ${tol} · ${p.ctx}`); }
    /* the step boxes: from the values shown above them, or the learner's own 3-figure ones */
    p.steps.forEach((st, j) => { const last = j === p.steps.length - 1, tl = last ? tol : st.tol || Math.max(0.01 * Math.abs(st.v), 1e-9);
      const lines = [st.show, p.steps.slice(0, j).reduce((t, b) => [8, 7, 6, 5, 4].reduce((u, n) => u !== t ? u : u.replace(sig(b.v, n), String(s(3)(b.v))), t), st.show)];
      for (const [qn, q] of Object.entries(Q)) for (const l of lines) for (const y of Object.values(TYPED)) { checks++; const x = y(line(l, q)); if (!(Math.abs(x - st.v) <= tl * (1 + 1e-9))) bad(`right step refused: ${key} · ${st.label} · in between ${qn}`, `${l} gives ${x} for ${st.v} ± ${tl} · ${p.ctx}`); }
      if (!last) for (const [t, m] of st.traps || []) for (const y of Object.values(TYPED)) { traps++; if (Math.abs(y(t) - st.v) <= tl) bad(`wrong step accepted: ${key} · ${st.label} · ${m}`, `${t} for ${st.v} · ${p.ctx}`); } });
    for (const [t, m] of p.traps) { if (MEASURE) { const k = `${key} · ${m}`; LONG.trap[k] = Math.min(LONG.trap[k] ?? 1e9, 100 * Math.abs(t - p.ans) / Math.abs(p.ans)); }
      for (const [tn, y] of Object.entries(TYPED)) { traps++; if (Math.abs(y(t) - p.ans) <= tol) bad(`wrong method accepted: ${key} · ${m}`, `${t} typed ${tn} for ${p.ans} ± ${tol} · ${p.ctx}`); }
      /* and it is named: typed to 4 figures, the page's own search gives this message, or another trap of the same value */
      const h = own.LP.nearestTrap(s(4)(t), p.traps, tol); if (!h || (h[1] !== m && Math.abs(h[0] - t) > 0.002 * Math.abs(t))) bad(`slip not named: ${key} · ${m}`, `${t}: ${h && h[1]} · ${p.ctx}`); }
    if (/\bfigures\b|full precision/.test(p.ctx)) bad(`${key} says how many figures to keep: the line under the answer box does`, p.ctx);
  }
  /* as served: no trap lost on the way, every variant comes up in own work and counts toward mastery */
  const count = {}; for (let i = 0; i < 2000; i++) { RT.LASTV = null; const p = raw[id].gen(r, { solo: true }); count[RT.LASTV] = (count[RT.LASTV] || new Set()).add(p.traps.length); }
  const got = {}; for (let i = 0; i < 2000; i++) { const p = served.JetSkills[id].gen(r, { solo: true }); traps++; got[p.kind] = (got[p.kind] || 0) + 1; if (p.easy) bad(`${p.variant} is an easy one, left out of own work`, p.ctx); if (!count[p.variant].has(p.traps.length)) bad(`the runtime dropped a trap: ${p.variant}`, `${p.traps.length} of ${[...count[p.variant]]} · ${p.ctx}`); }
  for (const k of kinds) if (!(got[k] > 50)) bad(`${k} does not reach the learner on their own as a type of its own`, JSON.stringify(got));
}
/* the belief "the average is the rate now": its own variant, with the average printed and a trap that names it */
{ let n = 0; for (let i = 0; i < 2000; i++) { const p = served.JetSkills['f2.slope'].gen(r, { solo: true }); if (p.kind !== 'f2.slope:1') continue; n++; const av = num(p.givens.find(g => g[0] === 'average so far')[3]), h = own.LP.nearestTrap(av, p.traps, p.tol); if (!p.ctx.includes('an average of') || !/average so far, not the rate at this moment/.test(h && h[1])) bad('the average so far is printed and named as a slip', p.ctx); } checks += n; if (n < 200) bad('the average-is-the-rate case reaches own work', `${n} of 2000`); }

/* the Watch's number questions, from the values printed in the question */
for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), own);
for (const f of ['calc.js', 'pics/common.js', 'pics/dials.js', 'pics/curve.js', 'pics/area.js', 'lesson.js']) vm.runInContext(readFileSync(U + f, 'utf8'), own);
const WR = [[/The log reads/, (v, q) => [q(v[0] - v[2]) / (v[3] - v[1])]], [/In the climb the flow falls/, (v, q) => [q((v[0] + v[1]) / 2) * v[2], q(v[1] * v[2]) + q((v[0] - v[1]) / 2 * v[2])]], [/one kilometre cost/, (v, q) => [q(v[0] / v[1]) * 1000, v[0] * q(1000 / v[1]), v[0] / q(v[1] / 1000)]], [/burn between 5 and 15/, (v, q) => { const t = v[6] * 60, m = q(q(v[1] * t) - q(v[3] * q(t * t))); return [v[5] - m, q(q(v[1] * v[2]) - q(v[3] * q(v[4] * v[4]))) - m]; }]];
const asks = own.LESSON.steps.filter(b => b.ask && b.ask.num !== undefined); if (asks.length !== WR.length) bad('every Watch number question has its routes', `${asks.length}`);
for (const { ask } of asks) { const R = WR.find(w => w[0].test(ask.q)); if (!R) { bad('no route for ' + ask.q, ''); continue; } const v = [...ask.q.replace(/ESN 011/g, '').replace(/(\d),(?=\d{3})/g, '$1').matchAll(/\d+(?:\.\d+)?/g)].map(Number);
  for (const [qn, q] of Object.entries(Q)) for (const x of R[1](v, q)) for (const y of Object.values(TYPED)) { checks++; if (Math.abs(y(x) - ask.num) > ask.tol) bad(`Watch, right answer refused: ${ask.q} · in between ${qn}`, `${y(x)} for ${ask.num}`); }
  for (const [t, m] of ask.traps) { traps++; if (Math.abs(t - ask.num) <= 2 * ask.tol) bad(`Watch, wrong method accepted: ${m}`, `${t}`); } }

/* the Do: the last whole minute, from the facts as the task prints them */
{ const F = own.F2, A = F.A, f = (x, d = 0) => +x.toFixed(d), W = f(F.Wcr, 4), Vo = f(F.Vout, 1), Vh = f(F.Vhome, 1), used = f(F.mTO + F.mCL), t0 = f(F.tC / 60), D = A.D_CL * 1000;
  for (const [qn, q] of Object.entries(Q)) { const have = q(q(A.FUEL - A.RES) - used), home0 = q(W * q(D / Vh)), perMin = q(W * 60), km = q(1000 * W / Vh);
    const R = { 'seconds, by the ratio of the speeds': t0 + q(have - home0) / q(W * q(1 + q(Vo / Vh))) / 60, 'kg for each minute out and home': t0 + q(have - home0) / q(perMin + q(perMin * q(Vo / Vh))), 'kg for each kilometre home': t0 + q(have - q(km * A.D_CL)) / q(perMin + q(km * q(Vo * 60 / 1000))) };
    R['the hand steps, on the unrounded flight'] = (() => { const L = q(A.FUEL - used), o = q(1000 * W / Vo), h = q(1000 * W / Vh); return t0 + q(q(q(L - A.RES) - q(A.D_CL * h)) / q(o + h)) * 1000 / Vo / 60; })();
    for (const [rn, x] of Object.entries(R)) { checks++; if (Math.floor(x) !== F.Q.T_ANS) bad(`Do, right answer refused: ${rn} · in between ${qn}`, `${x} for ${F.Q.T_ANS} (${F.Q.TX})`); if (MEASURE) console.log(`Do · ${rn} · ${qn}: ${x.toFixed(2)}`); } } }

/* the Do's six hand steps: right by each route to 3 figures or more, and every named slip refused (the values in the page: calc.js H). The last step takes a minute: from 214 up to, not including, 215 */
{ const F = own.F2, A = F.A, H = F.H, f = (x, d = 0) => +x.toFixed(d), Vo = f(H.Vout, 1), Vh = f(H.Vhome, 1), dt = H.C2 - H.C1, k22 = F.tC / 60, late = (k, V = Vo) => k22 + H.free / k * 1000 / V / 60, km = (V, v) => [F.kgkm, v / 1000, V / H.W, H.W * V, V / H.W / 1000];
  const STEP = [
    [H.used, H.used * 0.005, q => [q(H.Wto * A.T_TO) + q(q((A.A + A.W_END) / 2) * A.T_CL), q(H.Wto * A.T_TO) + q(A.W_END * A.T_CL) + q((A.A - A.W_END) / 2 * A.T_CL)], [H.mCL, H.mTO, A.A * A.T_CL + H.mTO, A.W_END * A.T_CL + H.mTO, 2 * H.mCL + H.mTO, H.Wto * F.tC, (A.A + A.W_END) / 2 * F.tC + H.mTO, (A.A + A.W_END) / 2 * F.tC, H.used / 60, A.FUEL - H.used]],
    [H.W, H.W * 0.01, q => [(H.r2 - H.r1) / dt, q((H.r2 - H.r1) / (dt / 60)) / 60], [H.dm, H.dm / dt * 60, dt / H.dm, H.r2 / H.C2, H.r1 / H.C1, H.dm / H.C2, (H.r1 + H.r2) / dt]],
    [H.kmOut, H.kmOut * 0.01, q => [q(H.W / Vo) * 1000, H.W * q(1000 / Vo)], [H.kmHome, ...km(Vo, H.kmOut)]],
    [H.kmHome, H.kmHome * 0.01, q => [q(H.W / Vh) * 1000, H.W * q(1000 / Vh)], [H.kmOut, ...km(Vh, H.kmHome)]],
    [H.free, H.free * 0.003, q => [A.FUEL - H.used - A.RES - q(A.D_CL * q(H.kmHome)), q(A.FUEL - A.RES) - q(H.used + q(A.D_CL * q(H.kmHome)))], [H.free + A.RES, H.free + H.home0, H.left, H.left - A.RES - A.D_CL * H.kmOut, H.left - A.RES - A.D_CL * H.both, H.free + H.used, H.left - A.RES + H.home0]]];
  const page = readFileSync(U + 'index.html', 'utf8'); for (const t of ['H.used * 0.005', 'H.W * 0.01', 'H.kmOut * 0.01', 'H.kmHome * 0.01', 'H.free * 0.003']) if (!page.includes('tol: ' + t)) bad('the Do has the hand steps this test works', t); if ((page.match(/^      \{ head: /gm) || []).length !== 6) bad('six hand steps', '');
  STEP.forEach(([ans, tol, routes, slips], i) => { for (const [qn, q] of Object.entries(Q)) for (const x of routes(q)) for (const y of Object.values(TYPED)) { checks++; if (!(Math.abs(y(x) - ans) <= tol)) bad(`Do, hand step ${i + 1} refused · in between ${qn}`, `${y(x)} for ${ans} ± ${tol}`); }
    for (const t of slips) for (const y of Object.values(TYPED)) { traps++; if (Math.abs(y(t) - ans) <= 1.5 * tol) bad(`Do, hand step ${i + 1} takes a slip`, `${y(t)} for ${ans}`); } });
  const minute = v => v >= F.Q.T_ANS && v < F.Q.T_ANS + 1;   // the task asks for at least 4 figures in every step, so the last step is worked with 4 and more
  for (const n of [4, 5, 9]) { const q = x => +x.toPrecision(n), each = q(H.kmOut + H.kmHome); for (const x of [k22 + q(q(q(H.free / each) * 1000 / Vo) / 60), k22 + q(q(H.free / each) / q(Vo * 60 / 1000)), k22 + q(H.free / q(each * q(Vo * 60 / 1000)))]) for (const y of [q(x), Math.floor(x)]) { checks++; if (!minute(y)) bad(`Do, the last safe minute refused · ${n} figures`, `${y}`); } }
  for (const t of [H.min, late(H.kmOut), late(H.both, Vh), k22 + H.free / 2 / H.W / 60, H.km, H.min * 60, F.Q.T_ANS + 1, F.Q.T_ANS - 1]) { traps++; if (minute(t)) bad('Do, the last step takes a slip', `${t}`); }
  if (Math.floor(H.T) !== F.Q.T_ANS || Math.abs(H.T - F.Q.TX) > 0.05) bad('the worked solution reaches the answer', `${H.T} for ${F.Q.TX}`); }

/* the formulas: other right ways to write each answer are right, no trap is */
{ const F = served.JetSkills['f2.derive'], forms = new Map(); for (let i = 0; i < 600; i++) { const p = F.gen(r, {}); forms.set(p.variant, p); } const all = [...forms.values(), ...own.LESSON.steps.filter(b => b.ask && b.ask.expr).map(b => ({ ...b.ask, ctx: b.ask.q }))], right = (x, p) => { try { return !!own.LP.formulaMatch(x, p.expr, p.vars); } catch (e) { return false; } };
  const ALT = { 'a - 2*b*t': ['a − 2bt', '-2bt + a', 'a - b*t*2'], 'u + a*t': ['at + u', 'u + 2at/2'], '2*b*t - 3*k*t^2': ['t(2b - 3kt)', '-3kt^2 + 2bt'], 'm*V': ['Vm', '2mV/2'], '3*k*N^2': ['3kN²', 'k*3*N*N'], '2*pi*r': ['2πr', 'π*2r'], 'a*t - b*t^2/2': ['(a - bt/2)t', 't(a + (a - bt))/2', 'at - 0.5bt²'], 'u*t + a*t^2/2': ['(u + (u + at))/2*t', 'ut + 0.5at²'], 'k*t^3/3': ['kt^3/3', '(k/3)t^3'], 'b*t^2/2 - c*t^3/3': ['t^2(b/2 - ct/3)', 'bt²/2 - ct^3/3'], 'f - a*t + b*t^2/2': ['f - (at - bt²/2)', 'f - t(a - bt/2)'], 'c + a*t - b*t^2/2': ['at - bt²/2 + c', 'c + (a - 0.5bt)t'], 'k*(t^2 - b^2)/2': ['kt²/2 - kb²/2', '(kb + kt)/2*(t - b)', 'k(t-b)(t+b)/2'], 'k*(t^3 - b^3)/3': ['kt^3/3 - kb^3/3', '(kt^3 - kb^3)/3'], 'u*(t - b) + a*(t^2 - b^2)/2': ['ut + at²/2 - ub - ab²/2', '(ut + at²/2) - (ub + ab²/2)'], 'a - 2*c*t': ['a − 2ct', '-2ct + a'], 'b*t + k*t^2/2': ['t(b + kt/2)', 'bt + 0.5kt²', 't(b + (b + kt))/2'] };
  if (forms.size !== 15) bad('15 formulas', `${forms.size}`);
  for (const p of all) { if (!ALT[p.expr]) bad('no other forms listed for ' + p.expr, ''); for (const x of [p.expr, ...ALT[p.expr] || []]) { checks++; if (!right(x, p)) bad(`right formula refused: ${x} for ${p.expr}`, p.ctx); } for (const [x, m] of p.traps) { traps++; if (right(x, p)) bad(`wrong formula accepted: ${x} for ${p.expr} · ${m}`, p.ctx); } } }

/* the page asks for 3 significant figures: every number box takes its own right answer typed to 3, read by the page's own reader.
   Practise finals and steps, and the Review's (f1's skills, as this page loads them); the Watch and the Do are above, here again by the reader */
let boxes = 0;
{ vm.runInContext(readFileSync(U + '../f1/skills.js', 'utf8'), served); const LP = own.LP, take = (raw, a, tol, where) => { boxes++; const v = LP.read(raw, a, tol).v; if (!(Math.abs(v - a) <= tol)) bad(`3 figures refused: ${where}`, `${raw} for ${a} ± ${tol}`); };
  const three = x => { const t = x.toPrecision(3); return /e/.test(t) ? String(+t) : t; };
  for (const id of ['f1.factor', 'f1.solve', 'f1.spin', 'f2.rate', 'f2.slope', 'f2.area', 'f2.integ', 'f2.chain']) for (let i = 0; i < 3000; i++) { const p = served.JetSkills[id].gen(r, {}); if (p.ans === undefined) continue; take(three(p.ans), p.ans, p.tol, `${id} · the answer`);
    (p.steps || []).slice(0, -1).forEach(t => { if (typeof t.v === 'number') take(three(t.v), t.v, t.tol || (t.tol4 ? 6e-4 : t.unit === '°' ? 0.2 : Math.max(Math.abs(t.v) * 0.01, 1e-9)), `${id} · step ${t.label}`); }); }
  for (const { ask } of asks) take(three(ask.num), ask.num, ask.tol, 'Watch · ' + ask.q); take(three(own.F2.Q.T_ANS), own.F2.Q.T_ANS, 0, 'the Do'); if (boxes < 24000) bad('every box was typed to 3 figures', `${boxes}`); }

if (MEASURE) { for (const o of Object.values(LONG)) for (const [k, x] of Object.entries(o)) if (o === LONG.max || x < 6) console.log(`${x.toFixed(2)} % ${k}`); }
console.log(`f2 routes: ${N} draws a skill, ${checks} right answers and ${traps} wrong ones typed, ${boxes} boxes given 3 figures, ${fails} judged wrongly`); process.exit(fails ? 1 : 0);
