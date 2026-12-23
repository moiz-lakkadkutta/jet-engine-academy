#!/usr/bin/env node
/* t2's practice problems, sampled hard (docs/lessons/check.mjs samples 300 of each skill; this samples 4,000):
     node modules/02-thermofluids/lessons/t2/test/traps.mjs
   (a) no named mistake lies inside the tolerance of an answer or a step, as computed or typed to 3 figures;
   (b) every machine of a skill is really drawn, about equally often;
   (c) every "A to B" range in a sense line holds for every draw, also when it is not in the answer's unit: per kilogram, per pair of kilograms,
       a share of the heat (PER, below). A range nothing here can work out is a failure;
   (d) the answer agrees with an independent calculation from the givens alone (second formulas, below);
   (e) an answer worked from steps rounded to 4 figures is accepted. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js');
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('{ let a = 7; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }', ctx);
for (const f of [ROOT + 'kit/lesson/player.js', ROOT + 'kit/lesson/skills-runtime.js', new URL('../skills.js', import.meta.url).pathname]) vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: f });
const rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // the runtime's own generator (mulberry32)
const N = 4000, K0 = 273.15, R = JetRef.get('const.R'), CP = JetRef.get('const.cp_cold');
/* what a sense line's range measures when that is not the answer: worked out from the givens, to the whole number the line shows */
const PER = { 't2.lost:0': ['kJ for each kilogram', (p, G) => p.ans / G[0]], 't2.lost:1': ['kJ for each kilogram', (p, G) => p.ans / G[0]], 't2.lost:2': ['% of the heat flow', (p, G) => 100 * p.ans / G[0]],
  't2.lost:3': ['kJ of possible work goes for each pair of kilograms', (p, G) => p.ans / G[0]], 't2.ceiling:0': ['% of the heat', (p, G) => 100 * p.ans / G[0]], 't2.ceiling:1': ['% of the heat', (p, G) => 100 * p.ans / G[0]],
  't2.exam:1': ['% of the work missing', (p, G) => { const [a, b, r, , c, R] = G; return 100 * p.ans * 1000 / (c * (b - a * Math.exp(-R * Math.log(r) / c))); }] };
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };
/* second formulas: from the givens only, written another way round than the generator */
const kel = g => g[2] === '°C' ? g[1] + K0 : g[1], G = p => (p.givens.map(kel));
const second = {
  't2.ds:0': p => { const [a, b, r, c, R] = G(p); return c * Math.log(b) - c * Math.log(a) - R * Math.log(r); },
  't2.ds:1': p => second['t2.ds:0'](p), 't2.ds:2': p => { const [a, b, , r] = G(p); return r * (Math.log(a) - Math.log(b)); },
  't2.ds:3': p => { const [a, b, c] = G(p); return c * (Math.log(a) - Math.log(b)); }, 't2.ds:4': p => { const [a, b, r, c, R] = G(p); return c * Math.log(b) - c * Math.log(a) + R * Math.log(r); },
  't2.perfect:0': p => { const [t, r, c, R] = G(p); return t * Math.exp(R * Math.log(r) / c); }, 't2.perfect:1': p => { const [t, a, b, c, R] = G(p); return t * Math.exp(R * Math.log(b / a) / c) - K0; },
  't2.perfect:2': p => { const [t, r, c, R] = G(p); return t * Math.exp(-R * Math.log(r) / c); }, 't2.perfect:3': p => second['t2.perfect:2'](p),
  't2.perfect:4': p => { const [t, t2, r, c, R] = G(p); return t2 - t * Math.exp(R * Math.log(r) / c); },
  't2.ceiling:0': p => { const [q, h, c] = G(p); return q * (h - c) / h; }, 't2.ceiling:1': p => second['t2.ceiling:0'](p), 't2.ceiling:2': p => { const [h, c] = G(p); return 100 * (h - c) / h; },
  't2.ceiling:3': p => { const [q, h, c] = G(p); return q - q * (h - c) / h; }, 't2.ceiling:4': p => { const [, , h, c] = G(p); return 100 * (h - c) / h; },
  't2.lost:0': p => { const [m, s, t] = G(p); return m * s * t / 1e3; }, 't2.lost:1': p => { const [m, a, b, t, r] = G(p); return m * r * t * (Math.log(a) - Math.log(b)) / 1e3; },
  't2.lost:2': p => { const [q, h, c, t] = G(p); return q * t * (h - c) / (h * c); }, 't2.lost:3': p => { const [m, a, b, x, t, c] = G(p); return m * c * t * Math.log(x * x / (a * b)) / 1e3; } };
for (const i of [0, 1, 2]) second['t2.exam:' + i] = p => { const g = G(p), m = i === 2 ? g.shift() : 1, [a, b, r, t, c, R] = g; return m * t * (c * Math.log(b) - c * Math.log(a) - (i === 1 ? -1 : 1) * R * Math.log(r)) / 1e3; };
for (const i of [0, 1, 2, 3]) second['t2.heat:' + i] = p => { const [q, h, c] = G(p), W = p.givens[0][2] === 'kW' ? q * 1000 : q; return W * (h - c) / (h * c); };
const stepTol = s => s.tol ? s.tol : s.tol4 ? 6e-4 : Math.max(Math.abs(s.v) * 0.01, 1e-9), num = s => +s.replace(/,/g, '');
for (const [id, k] of Object.entries(ctx.JetSkills)) {
  const V = {};
  for (let n = 0; n < N; n++) {
    const p = k.gen(rnd(n * 7919 + 13), {}), v = V[p.variant] = V[p.variant] || { n: 0, lo: Infinity, hi: -Infinity, traps: 0, few: 0, msgs: new Set() };
    v.n++; if (k.kind === 'formula') continue;
    v.lo = Math.min(v.lo, p.ans); v.hi = Math.max(v.hi, p.ans); v.unit = p.unit; v.sense = p.sense; if (PER[p.variant]) { const x = PER[p.variant][1](p, G(p)); v.pl = Math.min(v.pl ?? Infinity, x); v.ph = Math.max(v.ph ?? -Infinity, x); } p.traps.forEach(t => v.msgs.add(t[1])); (v.sets = v.sets || []).push(p.traps.filter(t => !/^That is what 3-figure values along the way can give/.test(t[1])).length);   // the rounding message is there only when 3 figures cannot pass: test/routes.mjs checks it
    for (const [t, m] of p.traps) if (Math.abs(t - p.ans) <= p.tol || Math.abs(+t.toPrecision(3) - p.ans) <= p.tol) bad(`${id} ${p.variant}: "${m}" accepted (${t} for ${p.ans} ± ${p.tol})`);
    p.steps.forEach(s => (s.traps || []).forEach(([t, m]) => { if (Math.abs(t - s.v) <= stepTol(s) || Math.abs(+t.toPrecision(3) - s.v) <= stepTol(s)) bad(`${id} ${p.variant} step ${s.label}: "${m}" accepted (${t} for ${s.v})`); }));
    const want = second[p.variant](p); if (Math.abs(want - p.ans) > 1e-6 * Math.abs(want)) bad(`${id} ${p.variant}: second formula ${want}, generator ${p.ans}`);
    const L = p.steps[p.steps.length - 1]; if (L.show.includes(' − ') && p.steps.length > 2) { const [x, y] = p.steps.slice(-3, -1).map(s => +s.v.toPrecision(4)); if (/^[\d,.]+ − [\d,.]+$/.test(L.show) && Math.abs(Math.abs(x - y) - p.ans) > p.tol && p.unit !== 'K') bad(`${id} ${p.variant}: 4-figure steps give ${x - y}, not accepted for ${p.ans} ± ${p.tol}`); }
  }
  const forms = Object.values(V), n0 = N / forms.length;
  for (const [name, v] of Object.entries(V).sort()) {
    if (Math.abs(v.n - n0) > 0.1 * n0) bad(`${id} ${name}: drawn ${v.n} times of ${N}, expected about ${n0.toFixed(0)}`);
    if (k.kind === 'formula') continue;
    const m = Math.max(...v.sets), few = v.sets.filter(x => x < m).length; if (few) bad(`${id} ${name}: ${few} of ${v.n} problems lost a named mistake (too close to the answer)`);
    const esc = v.unit.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), rg = v.unit && new RegExp(`(\\d[\\d,.]*) to (\\d[\\d,.]*) ${esc}`).exec(v.sense);
    if (rg && (v.lo < num(rg[1]) || v.hi > num(rg[2]))) bad(`${id} ${name}: answers ${v.lo.toFixed(2)} to ${v.hi.toFixed(2)} ${v.unit}, sense line says ${rg[0]}`);
    let per = ''; for (const m of String(v.sense || '').matchAll(/(\d[\d,.]*) to (\d[\d,.]*) (.*?)(?=[.:,;]? |[.:,;]?$)/g)) { const rest = v.sense.slice(m.index + m[1].length + 4 + m[2].length + 1); if (v.unit && rest.startsWith(v.unit) && !(PER[name] && rest.startsWith(PER[name][0]))) continue;
      const P = PER[name]; if (!P || !rest.startsWith(P[0])) { bad(`${id} ${name}: nothing checks the range "${m[1]} to ${m[2]} ${rest.slice(0, 30)}"`); continue; }
      per = ` · ${v.pl.toFixed(1)} to ${v.ph.toFixed(1)} ${P[0]}, sense ${m[1]} to ${m[2]}`; if (Math.round(v.pl) < num(m[1]) || Math.round(v.ph) > num(m[2])) bad(`${id} ${name}: ${v.pl.toFixed(1)} to ${v.ph.toFixed(1)} ${P[0]}, sense line says ${m[1]} to ${m[2]}`); }
    if (PER[name] && !per) bad(`${id} ${name}: the sense line lost its range in ${PER[name][0]}`);
    console.log(`     ${name.padEnd(14)} ${String(v.n).padStart(5)} draws · ${v.lo.toPrecision(3)} to ${v.hi.toPrecision(3)} ${v.unit}${rg ? ` · sense ${rg[1]} to ${rg[2]}` : ''}${per}`);
  }
  console.log(`ok   ${id}: ${forms.length} ${k.kind === 'formula' ? 'formulas' : 'machines'} drawn`);
}
console.log(fails ? `t2 traps: ${fails} failed` : 't2 traps: all passed'); process.exit(fails ? 1 : 0);
