/* f4 · the practice problems, worked again from the numbers as printed, by routes that skills.js does not use: a rate rule stepped through
   time instead of e and ln, and every hand route kept to 3 and to 4 figures. Also: no named slip is marked right.
   node modules/00-foundations/lessons/f4/test/skills.mjs [--n 1000] [--skill f4.after] [--show] */
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../../../..') + '/', rq = createRequire(import.meta.url), arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const N = +arg('--n', 1000), only = arg('--skill', null), SRC = readFileSync(HERE + '/../skills.js', 'utf8'), Ref = rq(ROOT + 'kit/reference/reference.js'), KIT = ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js'].map(f => readFileSync(ROOT + f, 'utf8'));
const load = src => { const d = { console, JetRef: Ref, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; d.window = d; vm.createContext(d); for (const s of [...KIT, src]) vm.runInContext(s, d); return d; };
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const P3 = n => v => +(+v).toPrecision(n), G = p => Object.fromEntries(p.givens.map(([l, v]) => [l, v])), at = (p, re) => { const g = p.givens.find(([l]) => re.test(l)); if (!g) throw Error('no given ' + re); return g[1]; };
/* the gap after t, stepped: gap ← gap − gap/τ·dt (midpoint), and the time until a gap, by the same steps */
const fade = (g, tau, t, n = 400) => { const h = t / n / tau; for (let i = 0; i < n; i++) g *= 1 - h + h * h / 2 - h ** 3 / 6; return g; };
const until = (g0, g1, tau) => { let lo = 0, hi = 20 * tau; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (fade(g0, tau, m, 200) > g1) lo = m; else hi = m; } return (lo + hi) / 2; };
/* the answer again, from the givens alone; r rounds every in-between value (r = same: exact) */
const again = (id, k, p, exact) => { const g = G(p), kN = p.givens[0][2] === 'kN·m' ? 1000 : 1;
  if (id === 'f4.torque') { const J = g['inertia J']; if (k === 0) return x => x(g['spare torque'] * kN / J); if (k === 1) return x => x(x(g['driving torque'] - g['torque that holds back']) * kN / J); return x => x(x(g['speed gained'] * Math.PI / 30) / x(g['spare torque'] * kN / J)); }
  const now = p.givens.find(([l]) => / now$/.test(l) && !/^rate/.test(l)), goal = p.givens.find(([l]) => /^(the |its |goal)/.test(l)), tau = g['τ'], up = /rises|below/.test(p.ctx) ? 1 : now && goal ? Math.sign(goal[1] - now[1]) : -1, gap = now && goal ? Math.abs(goal[1] - now[1]) : g['first gap'];
  if (id === 'f4.rate') { if (k === 0) return x => x(gap / tau); if (k === 1) return x => x(gap / g['rate now']); return x => x(goal[1] - up * x(g.rate * tau)); }
  if (id === 'f4.after') { const s = exact ? fade(1, tau, g.time) : null, left = x => exact ? gap * s : x(gap * x(2.718 ** x(-g.time / tau))); if (k === 0) return x => x(left(x)); if (k === 1) return x => x(goal[1] - up * left(x)); return x => x(gap - left(x)); }
  if (k === 2) { const c = g['steady climb'], h = c * tau; if (exact) { let n = g.start, T = 0; const dt = 0.002; while (100 - n > g['last gap']) { n += Math.min(c, (100 - n) / tau) * dt; T += dt; } return () => T; } return x => x(x((100 - g.start - x(h)) / c) + x(tau * x(Math.log(x(x(h) / g['last gap']))))); }
  const g1 = k === 0 ? g['last gap'] : Math.abs(goal[1] - at(p, /wanted$/)); return exact ? () => until(gap, g1, tau) : x => x(tau * x(Math.log(x(gap / g1)))); };
function run(d, n, ids, deep) { const bad = [], seen = {}; let c = 0; const LP = d.LP;
  for (const id of ids) for (let i = 0; i < n; i++) { const p = d.JetSkills[id].gen(seeded(i * 7919 + 13), i === 0 ? { first: true } : undefined), k = +p.variant.split(':')[1], fail = m => bad.push(`${id} type ${k} draw ${i}: ${m} · ${p.ctx.slice(0, 150)}`); (seen[id] ||= new Set()).add(k); c++;
    if (/undefined|NaN|\bat at\b|  /.test(p.ctx + JSON.stringify(p.steps || p.work))) fail('broken text');
    if (id === 'f4.derive') { if (!LP.formulaMatch(p.show.replace(/^.*?=/, '').replace(/τ/g, 'T'), p.expr, p.vars)) fail('its own shown form is refused'); for (const [t] of p.traps) if (LP.formulaMatch(t, p.expr, p.vars)) fail('slip marked right: ' + t); if (p.traps.length !== new Set(p.traps.map(t => t[1])).size) fail('one message twice'); continue; }
    const tol = Math.max(p.tol, 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(p.ans))) - 2)), a = !deep || i < deep ? again(id, k, p, true)(v => v) : p.ans; if (Math.abs(a - p.ans) > Math.max(0.0015 * Math.abs(p.ans), id === 'f4.wait' && k === 2 ? 0.006 : 0)) fail(`answer ${p.ans}, again ${a}`);
    for (const f of [3, 4]) { const v = again(id, k, p, false)(P3(f)); if (Math.abs(v - p.ans) > tol) fail(`${f} figures all the way give ${v}, refused beside ${p.ans} ± ${tol.toPrecision(2)}`); }
    for (const [t, m] of p.traps) if (Math.abs(t - p.ans) <= tol || Math.abs(P3(3)(t) - p.ans) <= tol) fail(`slip marked right: ${t} (${m})`);
    if (!(p.ans > 0) || p.ans > 20000) fail('answer out of reach ' + p.ans); }
  for (const id of ids) if (n >= 200 && seen[id].size !== (id === 'f4.derive' ? 9 : 3)) bad.push(`${id}: ${seen[id].size} types seen`);
  return { c, bad }; }
const ids = only ? [only] : ['f4.torque', 'f4.rate', 'f4.after', 'f4.wait', 'f4.derive'], d = load(SRC);
if (process.argv.includes('--show')) { for (const id of ids) for (let i = 1; i < 10; i++) { const p = d.JetSkills[id].gen(seeded(i * 31)); console.log(`\n[${p.variant}] ${p.ctx}`); console.log('   ' + (p.steps ? p.steps.map(s => `${s.label}: ${s.show} = ${(+s.v.toPrecision(4))} ${s.unit}`).join(' | ') + ` ± ${p.tol.toPrecision(2)}` : p.work.join(' | ') + ' | ' + p.show)); } process.exit(0); }
const { c, bad } = run(d, N, ids, 1000); for (const b of bad.slice(0, 12)) console.log('FAIL ' + b);
/* planted: each fault must be seen, or this test proves nothing */
const PLANTS = [['f4.torque', 'kilonewtons left in', 'a = T * m.k / J', 'a = T / J * (m.k > 1 ? 1.1 : 1)'], ['f4.rate', 'the gap added on the wrong side', 'V = m.goal - m.dir * gw', 'V = m.goal + m.dir * gw'], ['f4.after', 'half the time', 's = E ** -x, left', 's = E ** (-x / 2), left'], ['f4.wait', 'log for ln', 't = m.tau * Math.log(q), end', 't = m.tau * Math.log10(q), end'], ['f4.wait', 'the climb never stops', 'tc = (100 - n0 - h) / c', 'tc = (100 - n0) / c'], ['f4.derive', 'a slip in the answer', "expr: '(A - B)/J'", "expr: '(A + B)/J'"]].filter(p => ids.includes(p[0]));
let seen = 0, miss = 0; for (const [id, what, a, z] of PLANTS) { if (SRC.split(a).length !== 2) { miss++; console.log(`FAIL planted: "${what}" finds no place`); continue; } if (run(load(SRC.replace(a, () => z)), 60, [id]).bad.length) seen++; else { miss++; console.log(`FAIL planted: ${what} is not seen`); } }
console.log(`f4 skills${only ? ' ' + only : ''}: ${c - new Set(bad.map(b => b.split(':')[0])).size + seen} passed, ${bad.length + miss} failed  (${N} draws a skill, ${seen} planted faults seen)`); process.exit(bad.length + miss ? 1 : 0);
