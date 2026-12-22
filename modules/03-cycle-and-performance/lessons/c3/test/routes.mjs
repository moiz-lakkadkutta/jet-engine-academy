// The rounding rule, tried in every variant of the four number skills (unit-page.mjs calls this in the page, so the lessons gate does too).
// A learner sees only the printed givens. Every taught route is worked with its in-between values in full, to 4 figures and to 3, and
// typed in full and to 3 figures. Full and 4 figures must be accepted. 3 figures must be accepted, or answered by the message that says
// to keep 4. Every trap must be refused, in full and typed to 3 figures. The routes are written here again, not read from skills.js.
export const routes = n => {
  let s = 20261222; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sf = (v, k) => v ? +v.toPrecision(k) : 0, bad = {}, vs = {}, c = { problems: 0, routes: 0, steps: 0, traps: 0, three: 0, told: 0 };
  const note = (k, x) => { (bad[k] = bad[k] || []).push(x); }, IDS = ['c3.thermal', 'c3.propulsive', 'c3.overall', 'c3.size'];
  /* q: the printed givens in SI (W, N, kg/s, m/s, J/kg; efficiencies as fractions) */
  const K = [[/^(flight|boat) speed/, 'v', 1], [/^jet speed/, 'j', 1], [/^(air|water) flow/, 'm', 1], [/^core flow/, 'mc', 1], [/^core jet/, 'jc', 1], [/^bypass flow/, 'mb', 1], [/^bypass jet/, 'jb', 1], [/^thrust F/, 'F', 1e3], [/^fuel flow/, 'w', 1], [/^heating/, 'H', 1e6], [/^power added/, 'P', 1e6],
    [/^thermal/, 'nt', .01], [/^overall/, 'no', .01], [/^propulsive/, 'np', .01], [/^old diameter/, 'D', 1], [/^old air/, 'm0', 1], [/^new air/, 'm1', 1]];
  const add = (R, m, j, v) => ({ 'out − in': R(m * j * j / 2) - R(m * v * v / 2), 'squares first': m * R(R(j * j) - R(v * v)) / 2, 'difference × sum': R(m * R(j - v)) * R(j + v) / 2 }), map = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
  const two = (R, q) => Object.fromEntries(['out − in', 'squares first', 'difference × sum'].map(k => [k, R(add(R, q.mc, q.jc, q.v)[k]) + R(add(R, q.mb, q.jb, q.v)[k])])), F2 = (R, q) => R(q.mc * (q.jc - q.v)) + R(q.mb * (q.jb - q.v));
  const etap = (R, q) => ({ ratio: 2 / R(1 + R(q.j / q.v)), sum: 2 * q.v / R(q.j + q.v) }), vj = (R, q) => q.v * R(R(2 / q.np) - 1);
  const ROUTE = { 'c3.thermal eta': (R, q) => ({ powers: q.P / R(q.w * q.H) }), 'c3.thermal jet': (R, q) => map(add(R, q.m, q.j, q.v), p => R(p) / R(q.w * q.H)), 'c3.thermal waste': (R, q) => { const Q = R(q.w * q.H); return { share: Q * R(1 - q.nt), 'all − added': Q - R(Q * q.nt) }; },
    'c3.thermal fuel': (R, q) => map(add(R, q.m, q.j, q.v), p => 3600 * R(R(R(p) / q.nt) / q.H)), 'c3.propulsive eta': etap, 'c3.propulsive two': (R, q) => map(two(R, q), p => R(R(F2(R, q)) * q.v) / R(p)), 'c3.propulsive wake': (R, q) => ({ ...map(add(R, q.m, q.j, q.v), p => R(p) - R(R(q.m * (q.j - q.v)) * q.v)), 'from still air': q.m * R((q.j - q.v) ** 2) / 2 }),
    'c3.overall power': (R, q) => ({ powers: R(q.F * q.v) / R(q.w * q.H) }), 'c3.overall product': (R, q) => map(etap(R, q), p => q.nt * R(p)), 'c3.overall fuel': (R, q) => ({ chain: 3600 * R(R(R(q.F * q.v) / q.no) / q.H) }), 'c3.overall thrust': (R, q) => ({ chain: R(q.no * R(q.w * q.H)) / q.v }),
    'c3.size jet': (R, q) => ({ ratio: vj(R, q), 'sum first': R(R(2 * q.v) / q.np) - q.v }), 'c3.size flow': (R, q) => ({ 'jet speed': q.F / R(R(vj(R, q)) - q.v) }), 'c3.size scale': (R, q) => ({ root: q.D * R(Math.sqrt(R(q.m1 / q.m0))) }) };
  const UNIT = { '%': 100, MW: 1e-6, kW: 1e-3, kN: 1e-3 };
  /* the guided boxes: each value from the boxes before it. b: earlier box values, rounded; q: givens in SI */
  const BOX = { 'c3.thermal eta': [0, (b, q) => 100 * q.P / 1e6 / b[0]], 'c3.thermal jet': [0, 0, b => 100 * b[1] / b[0]], 'c3.thermal waste': [0, 0, b => b[0] * b[1]], 'c3.thermal fuel': [0, (b, q) => b[0] / q.nt, (b, q) => b[1] / q.H * 1e6, b => 3600 * b[2]], 'c3.propulsive eta': [0, b => 200 / (1 + b[0])], 'c3.propulsive two': [0, (b, q) => b[0] * q.v / 1e6, 0, b => 100 * b[1] / b[2]], 'c3.propulsive wake': [0, 0, b => b[0] - b[1]],
    'c3.overall power': [0, 0, b => 100 * b[0] / b[1]], 'c3.overall product': [0, (b, q) => q.nt * b[0]], 'c3.overall fuel': [0, (b, q) => b[0] / q.no, (b, q) => b[1] / q.H * 1e6, b => 3600 * b[2]], 'c3.overall thrust': [0, (b, q) => q.no * b[0], (b, q) => 1000 * b[1] / q.v], 'c3.size jet': [0, (b, q) => q.v * b[0]], 'c3.size flow': [0, (b, q) => q.v * b[0], (b, q) => q.F / (b[1] - q.v)], 'c3.size scale': [0, b => Math.sqrt(b[0]), (b, q) => q.D * b[1]] };
  const keep = /at least 4 figures/, tolOf = (e, a) => e.tol || Math.abs(a) * 0.01;
  for (const id of IDS) for (let i = 0; i < n; i++) {
    const p = JetSkills[id].gen(r, { solo: true }), q = {}, nm = `${id} ${p.m} ${p.variant}`, key = `${id} ${p.m}`; c.problems++; vs[p.variant] = 1;
    p.givens.forEach(([l, v]) => { const k = K.find(([re]) => re.test(l)); if (k) q[k[1]] = sf(v, 4) * k[2]; });
    const said = (v, traps, tol) => (LP.nearestTrap(v, traps, tol) || [0, ''])[1], U = UNIT[p.unit] || 1;
    for (const f of [0, 4, 3]) for (const [w, v0] of Object.entries(ROUTE[key](f ? y => sf(y, f) : y => y, q))) for (const t of [v0 * U, sf(v0 * U, 3)]) { c.routes++; if (f === 3) c.three++; if (Math.abs(t - p.ans) <= p.tol) continue; if (f === 3 && keep.test(said(t, p.traps, p.tol))) c.told++; else note(`${nm}: ${w}, ${f || 'all'} figures`, `${t} for ${p.ans} ± ${p.tol}, got "${said(t, p.traps, p.tol)}"`); }
    p.steps.forEach((e, k) => { if (Math.abs(sf(e.v, 3) - e.v) > tolOf(e, e.v)) note(`${nm}: box ${k + 1}, right to 3 figures`, `${sf(e.v, 3)} for ${e.v}`); });
    for (const f of [4, 3]) { const b = p.steps.map(e => sf(e.v, f)); BOX[key].forEach((fn, k) => { if (!fn) return; c.steps++; const e = p.steps[k], v = fn(b, q); if (Math.abs(v - e.v) > tolOf(e, e.v) && !(f === 3 && keep.test(said(v, e.traps, tolOf(e, e.v))))) note(`${nm}: box ${k + 1}, ${f} figures before it`, `${v} for ${e.v}`); }); }
    for (const [who, e, a] of [['answer', p, p.ans], ...p.steps.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) for (const v of [t, sf(t, 3)]) { if (keep.test(m)) continue; c.traps++; if (Math.abs(v - a) <= tolOf(e, a)) note(`${nm}: ${who}, trap let through`, `${v} for ${a}: ${m.slice(0, 50)}`); }
  }
  /* the generator's own output, before the runtime filters it: a trap inside the tolerance would be marked right */
  c.raw = 0; for (const id of IDS) for (let i = 0; i < n; i++) { const p = JetSkills[id].raw(r, { solo: i % 3 > 0, first: i % 3 === 0 }); c.raw++;
    for (const [who, e, a] of [['answer', p, p.ans], ...p.steps.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) if (Math.abs(t - a) <= tolOf(e, a)) note(`${id} ${p.m} as generated: ${who}, a wrong method gives the right answer`, `${t} for ${a}: ${m.slice(0, 50)}`); }
  return { ...c, variants: Object.keys(vs).length, bad: Object.entries(bad).map(([k, v]) => `${k} × ${v.length} (${v[0]})`) };
};
