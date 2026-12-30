// The rounding rule, tried in every variant of the number skills (unit-page.mjs calls this in the page, so the lessons gate does too).
// A learner sees only the printed givens. Every taught route is worked with its in-between values in full, to 5, 4 and 3 figures, and
// typed in full and to 5, 4 and 3 figures: all of it must be right. Every trap must be refused, in full and typed to 3 figures. The routes are
// written here again, not read from skills.js, for both numbers of e a learner may use: 2.718 from the page, and the calculator's own.
//   node modules/00-foundations/lessons/f4/test/routes.mjs [problems per skill]      (the same, without a browser; then three planted faults)
export const routes = n => {
  let s = 20261229; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sf = (v, k) => v ? +v.toPrecision(k) : 0, bad = {}, vs = {}, c = { problems: 0, routes: 0, steps: 0, traps: 0, three: 0, close: 0 };
  const note = (k, x) => { (bad[k] = bad[k] || []).push(x); };
  const both = f => ({ 'e 2.718': f(2.718), 'e in full': f(Math.E) }), left = (R, q, e) => R(e ** -R(q.t / q.tau)), up = (R, q) => R(R(q.N * 2 * Math.PI / 60));
  const R_ = {
    'torque:0': (R, q) => ({ 'newton metres first': R(q.T * q.k) / q.J, 'then × 1,000': R(q.T / q.J) * q.k }), 'torque:1': (R, q) => ({ 'spare first': R(q.D - q.H) * q.k / q.J }),
    'torque:2': (R, q) => ({ 'speed-up first': up(R, q) / R(q.T * q.k / q.J), 'π as 3.142': R(q.N * 2 * 3.142 / 60) / R(q.T * q.k / q.J) }),
    'rate:0': (R, q) => ({ gap: R(q.G) / q.tau }), 'rate:1': (R, q) => ({ gap: R(q.G) / q.r }), 'rate:2': (R, q) => ({ gap: q.goal - q.dir * R(q.r * q.tau) }),
    'after:0': (R, q) => both(e => q.G * left(R, q, e)), 'after:1': (R, q) => both(e => q.goal - q.dir * R(q.G * left(R, q, e))), 'after:2': (R, q) => both(e => q.G - R(q.G * left(R, q, e))),
    'wait:0': (R, q) => ({ 'ln of the ratio': q.tau * R(Math.log(R(q.G / q.g))) }), 'wait:1': (R, q) => ({ 'ln of the ratio': q.tau * R(Math.log(R(R(q.G) / R(q.g)))) }),
    'wait:2': (R, q) => { const h = R(q.c * q.tau); return { 'climb, then last stretch': R((100 - q.n0 - h) / q.c) + R(q.tau * R(Math.log(R(h / q.g)))) }; } };
  /* the guided boxes: each value worked from the ones before it, as printed (4 figures) or kept to 3 */
  const G = { 'torque:1': (q, a) => [, a[0] * q.k / q.J], 'torque:2': (q, a) => [, , a[1] / a[0]], 'rate:0': (q, a) => [, a[0] / q.tau], 'rate:1': (q, a) => [, a[0] / q.r], 'rate:2': (q, a) => [, q.goal - q.dir * a[0]],
    'after:0': (q, a) => [, q.G * a[0]], 'after:1': (q, a) => [, , a[0] * a[1], q.goal - q.dir * a[2]], 'after:2': (q, a) => [, , a[0] * a[1], a[0] - a[2]], 'wait:0': (q, a) => [, q.tau * a[0]], 'wait:1': (q, a) => [, , Math.log(a[0] / a[1]), q.tau * a[2]],
    'wait:2': (q, a) => [, (100 - q.n0 - a[0]) / q.c, q.tau * Math.log(a[0] / q.g), a[1] + a[2]] };
  const K = [[/^(spare torque)$/, 'T'], [/^inertia J$/, 'J'], [/^driving torque$/, 'D'], [/^torque that holds back$/, 'H'], [/^speed gained$/, 'N'], [/^rate( now)?$/, 'r'], [/^τ$/, 'tau'], [/^time$/, 't'], [/^e$/, 'e'], [/^first gap$/, 'G'], [/^last gap$/, 'g'], [/^start$/, 'n0'], [/^steady climb$/, 'c'], [/ now$/, 'now'], [/ wanted$/, 'end'], [/^(goal|the |its )/, 'goal']];
  const IDS = ['f4.torque', 'f4.rate', 'f4.after', 'f4.wait'], cut = (e, a) => e.tol || Math.abs(a) * 0.01;
  for (const id of IDS) for (let i = 0; i < n; i++) {
    const p = JetSkills[id].gen(r, { solo: i % 5 > 0, first: i % 5 === 0 }), q = {}, ty = p.variant.slice(3), nm = p.variant; c.problems++; vs[p.variant] = 1;
    p.givens.forEach(([l, v, u]) => { const k = K.find(([re]) => re.test(l)); if (!k) return note(`${nm}: unread given`, l); q[k[1]] = sf(v, 4); if (Math.abs(q[k[1]] - v) > 1e-9 * Math.abs(v)) note(`${nm}: a given has more than 4 figures`, `${l} = ${v}`); if (u === 'kN·m') q.k = 1000; }); q.k = q.k || 1;
    q.dir = q.now != null ? Math.sign(q.goal - q.now) : /cools/.test(p.ctx) ? -1 : 1; if (q.now != null) { q.G = Math.abs(q.goal - q.now); if (q.end != null) q.g = Math.abs(q.goal - q.end); }
    const said = (v, traps, a = p.ans, tol = p.tol) => { const t = LP.nearestTrap(v, traps, tol); return t && Math.abs(v - t[0]) < Math.abs(v - a) ? t[1] : ''; };   // as the page does: a slip is named only when it lies nearer than the answer
    for (const f of [0, 5, 4, 3]) for (const [w, v] of Object.entries(R_[ty](f ? y => sf(y, f) : y => y, q))) for (const t of [v, sf(v, 5), sf(v, 4), sf(v, 3)]) { c.routes++; if (f === 3) c.three++; if (Math.abs(t - p.ans) > p.tol) note(`${nm}: ${w}, ${f || 'all'} figures`, `${t} for ${p.ans}, got "${said(t, p.traps)}"`); }
    p.steps.forEach((e, k) => { if (Math.abs(sf(e.v, 3) - e.v) > cut(e, e.v)) note(`${nm}: box ${k + 1}, right to 3 figures`, `${sf(e.v, 3)} for ${e.v}`); });
    const st = p.steps; if (G[ty]) for (const f of [4, 3]) G[ty](q, st.map(e => sf(e.v, f))).forEach((v, k) => { c.steps++; const e = st[k], tol = k === st.length - 1 ? Math.max(p.tol, cut(e, e.v)) : cut(e, e.v); if (Math.abs(v - e.v) > tol) if (f === 3 && k > 0 && Math.abs(v - e.v) <= Math.abs(e.v) * 0.015 && !said(v, e.traps, e.v, tol)) c.close++; else note(`${nm}: box ${k + 1}, ${f} figures before it`, `${v} for ${e.v}`); });
    for (const [who, e, a] of [['answer', p, p.ans], ...st.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) for (const v of [t, ...(who === 'answer' ? [sf(t, 3)] : [])]) { c.traps++; if (Math.abs(v - a) <= cut(e, a)) note(`${nm}: ${who}, trap let through`, `${v} for ${a}: ${m.slice(0, 50)}`); }
  }
  return { ...c, variants: Object.keys(vs).length, bad: Object.entries(bad).map(([k, v]) => `${k} × ${v.length} (${v[0]})`) };
};
if (typeof process !== 'undefined' && process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) {
  const vm = (await import('node:vm')).default, { readFileSync } = await import('node:fs'), rq = (await import('node:module')).createRequire(import.meta.url), { ROOT } = await import('../../../../../kit/lesson/paths.mjs'), SRC = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), N = +process.argv[2] || 2000;
  const run = (src, n) => { const x = { JetRef: rq(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; x.window = x; vm.createContext(x); for (const f of ['player.js', 'skills-runtime.js']) vm.runInContext(readFileSync(ROOT + 'kit/lesson/' + f, 'utf8'), x); vm.runInContext(src, x); return vm.runInContext(`(${routes})(${n})`, x); };
  const r = run(SRC, N); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
  ok(r.variants === 12, `every variant was drawn (${r.variants})`); ok(!r.bad.length, `every taught route is accepted and every trap refused: ${r.bad.join('; ')}`); console.log(`     ${r.problems} problems, ${r.routes} routes typed (${r.three} from 3-figure values), ${r.steps} guided boxes (${r.close} get the free close note), ${r.traps} traps`);
  for (const [what, a, z, says, draws = 40] of [['a tolerance too narrow for 3 figures', 'TOL = 0.008', 'TOL = 0.0005', /[34] figures/], ['no new draw where 3 figures would miss', '(p.rough || []).every(', '[].every(', /3 figures/, 3000], ['the gap added on the wrong side', 'V = m.goal - m.dir * gw', 'V = m.goal + m.dir * gw', /rate:2: gap/], ['half the time in the curve', 's = E ** -x, s3', 's = E ** -(x / 2), s3', /after:\d: e 2\.718/]]) { const n = SRC.split(a).length - 1; ok(n === 1 && run(SRC.replace(a, () => z), draws).bad.some(m => says.test(m)), `planted: ${what} is not seen (its place: ${n})`); }
  console.log(`f4 routes: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}
