// The rounding rule, tried in every variant of the number skills (unit-page.mjs calls this in the page, so the lessons gate does too).
// A learner sees only the printed givens. Every taught route is worked with its in-between values in full, to 5, 4 and 3 figures, and
// typed in full and to 5, 4 and 3 figures. In full, to 5 and to 4 figures all of it must be right. From 3-figure values it is right, or the soft
// "keep at least 4 figures" message is what fits it, and never the name of a mistake that lies nearer than the answer. Every trap must be refused, in
// full and typed to 3 figures. The routes are written here again, not read from skills.js. plant: a fault put into every problem, which must be found.
export const routes = ([n, plant]) => {
  let s = 20261229; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sf = (v, k) => v ? +v.toPrecision(k) : 0, bad = {}, vs = {}, c = { problems: 0, routes: 0, steps: 0, traps: 0, three: 0, keep: 0, free: 0, close: 0, raw: 0 };
  const note = (k, x) => { (bad[k] = bad[k] || []).push(x); };
  /* R rounds a value on the way; q holds the printed givens: T in, r pressure ratio, h or e efficiency, k, cp, T2 measured, L limit */
  const up = (R, q) => ({ 'exit temperature first': R((R(q.T * q.r ** q.k) - q.T) / q.h), 'power first': R(R(R(q.T * R(q.r ** q.k)) - q.T) / q.h), 'ratio less one': R(R(q.T * R(R(q.r ** q.k) - 1)) / q.h) });
  const down = (R, q) => ({ 'exit temperature first': R((q.T - R(q.T / q.r ** q.k)) * q.h), 'power first': R(R(q.T - R(q.T / R(q.r ** q.k))) * q.h) });
  const map = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
  const R_ = {
    'exit.exit': (R, q) => map(up(R, q), v => q.T + v), 'exit.work': (R, q) => ({ ...map(up(R, q), v => q.cp * v), 'perfect work first': R(q.cp * R(R(q.T * R(q.r ** q.k)) - q.T)) / q.h }),
    'exit.two': (R, q) => map(up(R, q), v => { const a = R(q.T + v); return a + R((R(a * R(q.r ** q.k)) - a) / q.h); }),
    'meas.comp': (R, q) => ({ 'both rises': 100 * R(R(q.T * q.r ** q.k) - q.T) / R(q.T2 - q.T), 'power first': 100 * R(R(q.T * R(q.r ** q.k)) - q.T) / R(q.T2 - q.T) }),
    'meas.turb': (R, q) => ({ 'both falls': 100 * R(q.T - q.T2) / R(q.T - R(q.T / q.r ** q.k)), 'power first': 100 * R(q.T - q.T2) / R(q.T - R(q.T / R(q.r ** q.k))) }),
    'meas.extra': (R, q) => ({ 'exit temperature first': q.T2 - R(q.T * q.r ** q.k), 'power first': q.T2 - R(q.T * R(q.r ** q.k)) }),
    'poly.exit': (R, q) => ({ 'power first': q.T * R(q.r ** R(q.k / q.e)), 'in one go': q.T * R(q.r ** (q.k / q.e)) }),
    'poly.whole': (R, q) => { const A = R(q.r ** q.k), B = R(q.r ** R(q.k / q.e)); return { ratios: 100 * R(A - 1) / R(B - 1), temperatures: 100 * R(R(q.T * A) - q.T) / R(R(q.T * B) - q.T) }; },
    'poly.limit': (R, q) => ({ 'both rounded': R(q.L / q.T) ** R(q.e / q.k), 'ratio rounded': R(q.L / q.T) ** (q.e / q.k) }),
    'turb.isen': (R, q) => map(down(R, q), v => q.T - v), 'turb.work': (R, q) => map(down(R, q), v => q.cp * v),
    'turb.poly': (R, q) => ({ 'power first': q.T / R(q.r ** R(q.k * q.e)), 'power below zero': q.T * R(q.r ** -R(q.k * q.e)) }) };
  const K = [[/^T₁ in$/, 'T'], [/^T₂ out$/, 'T2'], [/^T₂ at most$/, 'L'], [/^pressure (ratio|in ÷ out)/, 'r'], [/^η/, 'h'], [/^e$/, 'e'], [/^k$/, 'k'], [/^cp$/, 'cp'], [/^(air|gas) flow$/, 'm']];
  /* the guided boxes: each value worked from the ones before it, as printed (4 figures) or kept to 3 */
  const add = (q, a) => [, (a[0] - q.T) / q.h], G = { 'exit.exit': (q, a) => [...add(q, a), q.T + a[1]], 'exit.work': (q, a) => [...add(q, a), q.cp * a[1]], 'exit.two': (q, a) => [, (a[0] * q.r ** q.k - a[0]) / q.h, a[0] + a[1]],
    'meas.comp': (q, a) => [, 100 * (a[0] - q.T) / (q.T2 - q.T)], 'meas.turb': (q, a) => [, 100 * (q.T - q.T2) / (q.T - a[0])], 'meas.extra': (q, a) => [, q.T2 - a[0]], 'poly.exit': (q, a) => [, q.r ** a[0], q.T * a[1]], 'poly.whole': (q, a) => [, , 100 * (a[0] - 1) / (a[1] - 1)], 'poly.limit': (q, a) => [, , a[0] ** a[1]],
    'turb.isen': (q, a) => [, (q.T - a[0]) * q.h, q.T - a[1]], 'turb.work': (q, a) => [, (q.T - a[0]) * q.h, q.cp * a[1]], 'turb.poly': (q, a) => [, q.r ** a[0], q.T / a[1]] };
  const IDS = ['c5.exit', 'c5.meas', 'c5.poly', 'c5.turb'], soft = t => !!(t[2] && t[2].soft), hard = ts => (ts || []).filter(t => !soft(t));
  for (const id of IDS) for (let i = 0; i < n; i++) {
    const p = JetSkills[id].gen(r, { solo: i % 5 > 0, first: i % 5 === 0 }), q = {}, nm = `${id} ${p.variant}`, ty = id.slice(3) + '.' + p.m, words = p.ctx.replace(/(\d),(?=\d{3})/g, '$1'); c.problems++; vs[p.variant] = 1;
    if (plant === 'tolerance') p.tol /= 30; if (plant === 'trap') p.traps.push([p.ans * 1.0001, 'x']); if (plant === 'message') p.traps = hard(p.traps); if (plant === 'answer') p.ans *= 1.02; if (plant === 'box') p.steps[1].v *= 1.02;
    p.givens.forEach(([l, v, u, shown]) => { const k = K.find(([re]) => re.test(l)), t = shown || String(sf(v, l === 'cp' ? 5 : 4)); if (k) q[k[1]] = +t; else note(`${nm}: unread given`, l); if (!new RegExp(`(?<![\\d.])${t.replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(words)) note(`${nm}: a given that the question does not say`, `${l} = ${t}: ${p.ctx}`); });
    if (!R_[ty]) { note(`${nm}: no route written for it`, ty); continue; }
    /* as the page does: a mistake is named only when it lies nearer than the answer */
    const said = (v, traps, a = p.ans, tol = p.tol) => { const t = LP.nearestTrap(v, hard(traps), tol); return t && Math.abs(v - t[0]) < Math.abs(v - a) ? t[1] : ''; }, kept = v => !!LP.nearestTrap(v, (p.traps || []).filter(soft), p.tol);
    for (const f of [0, 5, 4, 3]) for (const [w, v] of Object.entries(R_[ty](f ? y => sf(y, f) : y => y, q))) { if (!f && Math.abs(v - p.ans) > 1e-9 * p.ans) note(`${nm}: ${w}, in full, is not the answer`, `${v}, ${p.ans}`);
      for (const t of [v, sf(v, 5), sf(v, 4), sf(v, 3)]) { c.routes++; if (f === 3) c.three++; if (Math.abs(t - p.ans) <= p.tol) continue; const x = said(t, p.traps); if (f === 3 && !x && kept(t)) { c.keep++; continue; } if (f === 3 && !x && LP.isRounding(t, p.ans)) { c.free++; continue; } note(`${nm}: ${w}, ${f || 'all'} figures`, `${t} for ${p.ans}, got "${x || 'no word about figures'}"`); } }
    p.steps.forEach((e, k) => { if (Math.abs(sf(e.v, 3) - e.v) > (e.tol || Math.abs(e.v) * 0.01)) note(`${nm}: box ${k + 1}, right to 3 figures`, `${sf(e.v, 3)} for ${e.v}`); });
    const st = p.steps; for (const f of [4, 3]) G[ty](q, st.map(e => sf(e.v, f))).forEach((v, k) => { c.steps++; const e = st[k], last = k === st.length - 1, tol = last ? p.tol : e.tol || Math.abs(e.v) * 0.01; if (Math.abs(v - e.v) > tol) if (f === 3 && !said(v, last ? [...e.traps, ...p.traps] : e.traps, e.v, tol) && (Math.abs(v - e.v) <= Math.abs(e.v) * 0.01 || last && kept(v))) c.close++; else note(`${nm}: box ${k + 1}, ${f} figures before it`, `${v} for ${e.v}, got "${said(v, last ? [...e.traps, ...p.traps] : e.traps, e.v, tol)}"`); });
    for (const [who, e, a] of [['answer', p, p.ans], ...st.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of hard(e.traps)) for (const v of [t, sf(t, 3)]) { c.traps++; if (Math.abs(v - a) <= (e.tol || Math.abs(a) * 0.01)) note(`${nm}: ${who}, trap let through`, `${v} for ${a}: ${m.slice(0, 50)}`); }
  }
  /* the generator's own output, before the runtime filters it: a trap that equals the answer, or falls inside its tolerance, would be marked right */
  for (const id of IDS) for (let i = 0; i < n; i++) { const p = JetSkills[id].raw(r, { solo: i % 3 > 0, first: i % 3 === 0 }); c.raw++;
    for (const [who, e, a] of [['answer', p, p.ans], ...p.steps.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of hard(e.traps)) { const tol = Math.max(e.tol || Math.abs(a) * 0.01, who === 'answer' ? 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(a))) - 2) : 0); if (Math.abs(t - a) <= tol) note(`${id} ${p.m} as generated: ${who}, a wrong method gives the right answer`, `${t} for ${a}: ${m.slice(0, 50)}`); } }
  return { ...c, variants: Object.keys(vs).length, bad: Object.entries(bad).map(([k, v]) => `${k} × ${v.length} (${v[0]})`) };
};
/* the faults, and what must be said about each */
export const PLANTS = [['tolerance', /, 4 figures × /], ['trap', /answer, trap let through/], ['message', /, 3 figures × .*no word about figures/], ['answer', /in full, is not the answer/], ['box', /box 2, 4 figures before it/]];
