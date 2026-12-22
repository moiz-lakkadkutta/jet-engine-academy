// The rounding rule, tried in every variant of the number skills, exam depth too (unit-page.mjs calls this in the page, so the lessons gate does too).
// A learner sees only the printed givens. Every taught route is worked with its in-between values in full, to 4 figures and to 3, and
// typed in full and to 3 figures. Full and 4 figures must be accepted. 3 figures must be accepted, or answered by the message that says
// to keep 4; that message is held back (counted) where it would take over a value the page answers with a free note, and in a box below
// another the page itself gives a free note within 1 % (counted; marking.mjs checks both with the page's own marking). Every trap must be refused, in full and typed to 3 figures (the keep-4 note is not a wrong method). The routes are written
// here again, not read from skills.js. A highest TSFC (trip.limit) is a limit: every value up to it that a route gives is right, and every value
// above it, such as the limit rounded up to 3 figures, must be refused by the message that a limit is rounded down.
export const routes = n => {
  let s = 20261222; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sf = (v, k) => v ? +v.toPrecision(k) : 0, bad = {}, vs = {}, c = { problems: 0, routes: 0, steps: 0, traps: 0, three: 0, told: 0, held: 0, close: 0, over: 0, raw: 0 };
  const note = (k, x) => { (bad[k] = bad[k] || []).push(x); };
  const T_ = (R, q) => ({ 'grams first': R(1000 * q.wf) / q.F, 'kilograms first': 1000 * R(q.wf / q.F) });
  const p_ = (R, q) => R(2 / R(2 + R(q.x / q.V)));
  const R_ = {
    'tsfc.tsfc': T_, 'tsfc.unit': (R, q) => ({ ...(q.lbf ? { 'to grams': R(q.wf / q.F) / q.LB } : { 'through grams': R(R(1000 * q.wf) / q.F) * q.LB }) }),
    'tsfc.flow': (R, q) => ({ 'g/s': R(q.C * q.F) * 3600 / 1000, 'kg/s': R(q.C * q.F / 1000) * 3600 }),
    'specific.fs': (R, q) => ({ newtons: 1000 * q.F / q.W, kilonewtons: 1000 * R(q.F / q.W) }), 'specific.air': (R, q) => ({ newtons: 1000 * q.F / q.x, kilonewtons: 1000 * R(q.F / q.x) }),
    'specific.jet': (R, q) => ({ added: q.V + R(1000 * q.F / q.W) }),
    'trip.trip': (R, q) => ({ 'each second first': R(R(q.C * q.F) * q.n / 1000) * q.h * 3.6, 'one engine first': q.n * R(R(q.C * q.F) * q.h * 3600) / 1e6, 'each hour first': R(R(q.C * q.F * q.n / 1000) * 3600) * q.h / 1000 }),
    'trip.save': (R, q) => ({ 'whole flight first': R(R(q.C * q.F * q.n / 1000) * q.h * 3600) * q.pc / 100, 'new TSFC gap first': R(q.C * q.pc / 100) * q.F * q.n * q.h * 3.6 }),
    'trip.limit': (R, q) => ({ 'one engine first': R(q.T * 1e6 / (q.n * q.h * 3600)) / q.F, 'all engines first': R(R(q.T * 1e6 / (q.h * 3600)) / q.n) / q.F, 'kg first': 1000 * R(1000 * q.T / (q.n * q.h * 3600)) / q.F }),
    'link.tsfc': (R, q) => ({ 'η × H first': q.V / R(q.eta / 100 * q.H), 'V₀ ÷ η first': R(q.V / (q.eta / 100)) / q.H }),
    'link.chain': (R, q) => ({ 'three links': q.V / R(R(q.th / 100 * p_(R, q)) * q.H), 'straight line': R(q.V + q.x / 2) / R(q.th / 100 * q.H) }), 'link.need': (R, q) => ({ 'overall first': 100 * R(R(q.V / R(q.C * q.H)) / (q.th / 100)) }),
    'exam.exam': (R, q) => { const f = R(q.wf / q.W), press = R(1000 * R(q.pj - q.p0) * q.A), one = R(R(R(1 + f) * q.Vj) - q.V + R(press / q.W)), all = R(R(R(q.W + q.wf) * q.Vj) - R(q.W * q.V) + press); return { 'for one kg/s': R(1e6 * f / one) * q.F * q.h * 3.6 / 1000, 'whole engine': R(1e6 * f / R(all / q.W)) * q.F * q.h * 3.6 / 1000, 'fuel each second first': R(R(1e6 * f / one) * q.F / 1000) * q.h * 3.6 }; },
    'range.range': (R, q) => { const k = R(1000 * q.V / (9.81 * q.C)), l = R(Math.log(q.m1 / q.m2)); return { 'three parts': k * q.LD * l, 'L/D first': R(k * q.LD) * l, 'mass ratio first': k * q.LD * R(Math.log(R(q.m1 / q.m2))) }; },
    'range.fuel': (R, q) => { const k = R(1000 * q.V / (9.81 * q.C)), l = R(q.Rg / R(k * q.LD)); return { 'mass at the end': q.m1 - R(q.m1 / R(Math.exp(l))), 'fraction left': q.m1 * (1 - R(Math.exp(-l))), 'in one go': q.m1 - R(q.m1 / R(Math.exp(R(q.Rg / (k * q.LD))))) }; } };
  const K = [[/^1 g/, 'LB'], [/^fuel flow/, 'wf'], [/^net thrust/, 'F'], [/^TSFC lower/, 'pc'], [/^TSFC/, 'C'], [/^air flow/, 'W'], [/^specific/, 'x'], [/^flight speed/, 'V'], [/^overall/, 'eta'], [/^thermal/, 'th'], [/^heat/, 'H'], [/^engines/, 'n'], [/^jet speed/, 'Vj'], [/^nozzle/, 'A'], [/^jet pressure/, 'pj'], [/^outside/, 'p0'], [/^lift/, 'LD'], [/^mass at the start/, 'm1'], [/^mass at the end/, 'm2'], [/^range/, 'Rg'], [/^time/, 'h'], [/^fuel( limit)?$/, 'T']];
  /* the guided boxes (the worked example can have one more than the others): each value worked from the ones before it, as printed (4 figures) or kept to 3 */
  const G = { 'tsfc.tsfc': (q, a) => a.length > 1 ? [, a[0] / q.F] : [], 'tsfc.unit': (q, a) => [, q.lbf ? a[0] / q.LB : a[0] * q.LB], 'tsfc.flow': (q, a) => [, a[0] * 3.6], 'specific.jet': (q, a) => [, q.V + a[0]],
    'trip.trip': (q, a) => [, a[0] * q.h * 3.6], 'trip.save': (q, a) => [, a[0] * q.h * 3600, a[1] * q.pc / 100], 'link.tsfc': (q, a) => [, q.V / a[0]], 'link.need': (q, a) => [, 100 * a[0] / (q.th / 100)], 'link.chain': (q, a) => [, 2 / (2 + a[0]), q.th / 100 * a[1], q.V / (a[2] * q.H)],
    'exam.exam': (q, a) => [, (1 + a[0]) * q.Vj - q.V + 1000 * (q.pj - q.p0) * q.A / q.W, 1e6 * a[0] / a[1], a[2] * q.F * q.h * 0.0036], 'range.range': (q, a) => [, , a[0] * q.LD * a[1]], 'range.fuel': (q, a) => [, q.Rg / (a[0] * q.LD), q.m1 * (1 - Math.exp(-a[1]))] };
  const IDS = ['c4.tsfc', 'c4.specific', 'c4.trip', 'c4.link', 'c4.exam', 'c4.range'], all4 = /at least 4 figures/;
  for (const id of IDS) for (let i = 0; i < n; i++) {
    const p = JetSkills[id].gen(r, { solo: i % 5 > 0, first: i % 5 === 0 }), q = {}, nm = `${id} ${p.variant}`, ty = id.slice(3) + '.' + p.m; c.problems++; vs[p.variant] = 1;
    p.givens.forEach(([l, v]) => { const k = K.find(([re]) => re.test(l)); if (k) q[k[1]] = sf(v, /lbf|lb\/h/.test(p.givens.find(g => g[0] === l)[2]) && k[1] !== 'LB' ? 6 : 4); else note(`${nm}: unread given`, l); }); q.lbf = p.givens.some(g => /lbf/.test(g[2]) && !/^1 g/.test(g[0]));
    const top = ty === 'trip.limit' ? 1e6 * q.T / (q.n * q.F * q.h * 3600) : Infinity; if (p.ans + p.tol > top + 1e-6) note(`${nm}: a value above the limit is marked right`, `${p.ans + p.tol} for a limit of ${top}`);
    const said = (v, traps, a = p.ans, tol = p.tol) => { const t = LP.nearestTrap(v, traps, tol); return t && Math.abs(v - t[0]) < Math.abs(v - a) ? t[1] : ''; };   // as the page does: a slip is named only when it lies nearer than the answer
    for (const f of [0, 4, 3]) for (const [w, v] of Object.entries(R_[ty](f ? y => sf(y, f) : y => y, q))) for (const t of [v, sf(v, 3)]) { c.routes++; if (f === 3) c.three++; if (t > top + 1e-6) { c.over++; if (!/rounded down/.test(said(t, p.traps))) note(`${nm}: over the limit, not told to round down`, `${t} for ${top}, got "${said(t, p.traps)}"`); if (f === 3 || t !== v) continue; }
      if (Math.abs(t - p.ans) <= p.tol) continue; if (f === 3 && all4.test(said(t, p.traps))) c.told++; else if (f === 3 && !said(t, p.traps) && (p.keepAt || []).some(x => Math.abs(x - v) < 1e-9 * Math.abs(v) || Math.abs(x - t) < 1e-9 * Math.abs(t))) c.held++; else note(`${nm}: ${w}, ${f || 'all'} figures`, `${t} for ${p.ans}, got "${said(t, p.traps)}"`); }
    p.steps.forEach((e, k) => { if (Math.abs(sf(e.v, 3) - e.v) > (e.tol || Math.abs(e.v) * 0.01)) note(`${nm}: box ${k + 1}, right to 3 figures`, `${sf(e.v, 3)} for ${e.v}`); });
    const st = p.steps; if (G[ty]) for (const f of [4, 3]) G[ty](q, st.map(e => sf(e.v, f))).forEach((v, k) => { c.steps++; const e = st[k], tol = e.tol || Math.abs(e.v) * 0.01; if (Math.abs(v - e.v) > tol && !(f === 3 && all4.test(said(v, e.traps, e.v, tol)))) if (f === 3 && k > 0 && Math.abs(v - e.v) <= Math.abs(e.v) * 0.01 && !said(v, e.traps, e.v, tol)) c.close++; else note(`${nm}: box ${k + 1}, ${f} figures before it`, `${v} for ${e.v}`); });
    for (const [who, e, a] of [['answer', p, p.ans], ...st.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) for (const v of [t, ...(who === 'answer' ? [sf(t, 3)] : [])]) { c.traps++; if (Math.abs(v - a) <= (e.tol || Math.abs(a) * 0.01) && !all4.test(m)) note(`${nm}: ${who}, trap let through`, `${v} for ${a}: ${m.slice(0, 50)}`); }
  }
  /* the generator's own output, before the runtime filters it: a trap that equals the answer, or falls inside its tolerance, would be marked right */
  for (const id of IDS) for (let i = 0; i < n; i++) { const p = JetSkills[id].raw(r, { solo: i % 3 > 0, first: i % 3 === 0 }); c.raw++;
    for (const [who, e, a] of [['answer', p, p.ans], ...p.steps.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) { const tol = Math.max(e.tol || Math.abs(a) * 0.01, who === 'answer' ? 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(a))) - 2) : 0); if (Math.abs(t - a) <= tol) note(`${id} ${p.m} as generated: ${who}, a wrong method gives the right answer`, `${t} for ${a}: ${m.slice(0, 50)}`); } }
  return { ...c, variants: Object.keys(vs).length, bad: Object.entries(bad).map(([k, v]) => `${k} × ${v.length} (${v[0]})`) };
};
