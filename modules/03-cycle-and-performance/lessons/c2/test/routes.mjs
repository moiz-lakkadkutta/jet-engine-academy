// The rounding rule, tried in every variant of the four number skills (unit-page.mjs calls this in the page, so the lessons gate does too).
// A learner sees only the printed givens. Every taught route is worked with its in-between values in full, to 4 figures and to 3, and
// typed in full and to 3 figures. Full and 4 figures must be accepted. 3 figures must be accepted, or answered by the message that says
// to keep 4; that message is held back (counted) where it would take over a value the page answers with a free note, and in a box
// below another the page itself gives a free note within 1 % (counted; marking.mjs checks both with the page's own marking). Every trap must be refused, in full and typed to 3 figures (the keep-4 note is not a wrong method: its value typed to 3 figures may be right). The routes are written here again, not read from skills.js.
export const routes = n => {
  let s = 20261222; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sf = (v, k) => v ? +v.toPrecision(k) : 0, bad = {}, vs = {}, c = { problems: 0, routes: 0, steps: 0, traps: 0, three: 0, told: 0, held: 0, close: 0 };
  const note = (k, x) => { (bad[k] = bad[k] || []).push(x); };
  const work = (R, q, a, b) => { const inn = R(q.cp * (q.T4 - a)), out = R(q.cp * (b - q.T2)); return { 'in minus out': inn - out, 'expansion minus squeeze': R(q.cp * (q.T4 - b)) - R(q.cp * (a - q.T2)), 'cp × (heating − cooling)': q.cp * (R(q.T4 - a) - R(b - q.T2)), 'cp × rounded difference': q.cp * R(R(q.T4 - a) - R(b - q.T2)), 'heat in × share': inn * R(1 - R(q.T2 / a)) }; };
  const x = (o, m) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, m(v)]));
  const R_ = { up: (R, q) => ({ power: q.T2 * R(q.pr ** (q.g ? R((q.g - 1) / q.g) : q.k)) }), down: (R, q) => ({ power: q.T4 / R(q.pr ** q.k) }),
    ratio: (R, q) => q.T3 ? { undo: R(q.T3 / q.T2) ** (1 / q.k) } : { 'through T₃': R(R(Math.sqrt(R(q.T2 * q.T4))) / q.T2) ** (1 / q.k), 'half power': R(q.T4 / q.T2) ** (1 / (2 * q.k)) },
    work: (R, q) => work(R, q, q.T3, q.T9), power: (R, q, u) => x(work(R, q, q.T3, q.T9), w => R(w) * q.m / (u === 'MW' ? 1000 : 1)), eff: (R, q) => ({ heats: 100 * (1 - R((q.T9 - q.T2) / (q.T4 - q.T3))), 'T₂ ÷ T₃': 100 * (1 - R(q.T2 / q.T3)), 'T₉ ÷ T₄': 100 * (1 - R(q.T9 / q.T4)) }),
    cycle: (R, q) => { const t = R(q.pr ** R((q.g - 1) / q.g)); return x(work(R, q, R(q.T2 * t), R(q.T4 / t)), w => R(w) * q.m / 1000); },
    share: (R, q) => ({ power: 100 * (1 - R(1 / R(q.pr ** q.k))) }), waste: (R, q) => { const t = R(q.pr ** q.k); return { 'share × heat': q.Q * R(1 / t), 'heat − work': q.Q - R(q.Q * R(1 - R(1 / t))) }; },
    target: (R, q) => ({ share: R(1 / R(1 - R(q.W / q.Q))) ** (1 / q.k), 'heat ÷ waste': R(q.Q / R(q.Q - q.W)) ** (1 / q.k) }), temp: (R, q) => ({ root: Math.sqrt(R(q.T2 * q.T4)), 'ratio first': q.T2 * R(Math.sqrt(R(q.T4 / q.T2))) }), most: (R, q) => { const a = R(Math.sqrt(R(q.T2 * q.T4))); return work(R, q, a, a); } };
  const K = [[/^T₂/, 'T2'], [/^T₃/, 'T3'], [/^T₄/, 'T4'], [/^T₉/, 'T9'], [/^cp/, 'cp'], [/^γ/, 'g'], [/^mass/, 'm'], [/^pressure/, 'pr'], [/^exponent/, 'k'], [/^heat in/, 'Q'], [/^work/, 'W']];
  for (const id of ['c2.squeeze', 'c2.books', 'c2.eff', 'c2.peak']) for (let i = 0; i < n; i++) {
    const p = JetSkills[id].gen(r, { solo: true }), q = {}, nm = `${id} ${p.variant}`; c.problems++; vs[p.variant] = 1;
    p.givens.forEach(([l, v]) => { const k = K.find(([re]) => re.test(l)); if (k) q[k[1]] = sf(v, k[1] === 'cp' ? 5 : 4); });
    const said = (v, traps, a = p.ans, tol = p.tol) => { const t = LP.nearestTrap(v, traps, tol); return t && Math.abs(v - t[0]) < Math.abs(v - a) ? t[1] : ''; };   // as the page does: a slip is named only when it lies nearer than the answer
    for (const f of [0, 4, 3]) for (const [w, v] of Object.entries(R_[p.m](f ? y => sf(y, f) : y => y, q, p.unit))) for (const t of [v, sf(v, 3)]) { c.routes++; if (f === 3) c.three++; if (Math.abs(t - p.ans) <= p.tol) continue; if (f === 3 && /at least 4 figures/.test(said(t, p.traps))) c.told++; else if (f === 3 && !said(t, p.traps) && (p.keepAt || []).some(x => Math.abs(x - v) < 1e-9 * Math.abs(v) || Math.abs(x - t) < 1e-9 * Math.abs(t))) c.held++; else note(`${nm}: ${w}, ${f || 'all'} figures`, `${t} for ${p.ans}, got "${said(t, p.traps)}"`); }
    /* the page asks for 3 figures, so every box takes its own right value typed to 3 */
    p.steps.forEach((e, k) => { if (Math.abs(sf(e.v, 3) - e.v) > (e.tol || Math.abs(e.v) * 0.01)) note(`${nm}: box ${k + 1}, right to 3 figures`, `${sf(e.v, 3)} for ${e.v}`); });
    /* the guided boxes: each value worked from the ones before it, as printed (4 figures) or kept to 3 */
    const st = p.steps, B = (k, v, f) => { c.steps++; const e = st[k], tol = Math.max(e.tol || 0, e.tol ? 0 : Math.abs(e.v) * 0.01); if (Math.abs(v - e.v) > tol && !(f === 3 && /at least 4 figures/.test(said(v, e.traps, e.v, tol)))) if (f === 3 && k > 0 && Math.abs(v - e.v) <= Math.abs(e.v) * 0.01 && !said(v, e.traps, e.v, tol)) c.close++; else note(`${nm}: box ${k + 1}, ${f} figures before it`, `${v} for ${e.v}`); };
    for (const f of [4, 3]) { const R = y => sf(y, f), u = p.unit === 'MW' ? 1000 : 1;
      if (p.m === 'up') B(st.length - 1, q.T2 * R(st[st.length - 2].v), f); if (p.m === 'down') B(1, q.T4 / R(st[0].v), f); if (p.m === 'work' || p.m === 'power') B(2, R(st[0].v) - R(st[1].v), f); if (p.m === 'power') B(3, q.m * R(st[2].v) / u, f);
      if (p.m === 'eff') B(2, 100 * (1 - R(st[1].v) / R(st[0].v)), f); if (p.m === 'cycle') { const a = R(st[1].v), b = R(st[2].v); B(1, q.T2 * R(st[0].v), f); B(2, q.T4 / R(st[0].v), f); B(3, q.cp * ((q.T4 - a) - (b - q.T2)), f); B(4, q.m * R(st[3].v) / 1000, f); }
      if (p.m === 'share') { B(1, 1 / R(st[0].v), f); B(2, 100 * (1 - R(st[1].v)), f); } if (p.m === 'waste') { B(1, 1 / R(st[0].v), f); B(2, q.Q * R(st[1].v), f); } if (p.m === 'target') { B(1, 1 / (1 - R(st[0].v)), f); B(2, R(st[1].v) ** (1 / q.k), f); }
      if (p.m === 'ratio' && q.T3) B(1, R(st[0].v) ** (1 / q.k), f); if (p.m === 'ratio' && !q.T3) { B(1, R(st[0].v) / q.T2, f); B(2, R(st[1].v) ** (1 / q.k), f); } if (p.m === 'temp') B(1, Math.sqrt(R(st[0].v)), f); if (p.m === 'most') { const a = R(st[0].v); B(1, q.cp * (q.T4 - a), f); B(2, q.cp * (a - q.T2), f); B(3, R(st[1].v) - R(st[2].v), f); } }
    for (const [who, e, a] of [['answer', p, p.ans], ...st.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) for (const v of [t, ...(who === 'answer' ? [sf(t, 3)] : [])]) { c.traps++; if (Math.abs(v - a) <= (e.tol || Math.abs(a) * 0.01) && !/at least 4 figures/.test(m)) note(`${nm}: ${who}, trap let through`, `${v} for ${a}: ${m.slice(0, 50)}`); }
  }
  /* the generator's own output, before the runtime filters it: a trap that equals the answer, or falls inside its tolerance, would be marked right */
  c.raw = 0; for (const id of ['c2.squeeze', 'c2.books', 'c2.eff', 'c2.peak']) for (let i = 0; i < n; i++) { const p = JetSkills[id].raw(r, { solo: i % 3 > 0, first: i % 3 === 0 }); c.raw++;
    for (const [who, e, a] of [['answer', p, p.ans], ...p.steps.map((e, k) => [`box ${k + 1}`, e, e.v])]) for (const [t, m] of e.traps || []) { const tol = Math.max(e.tol || Math.abs(a) * 0.01, who === 'answer' ? 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(a))) - 2) : 0); if (Math.abs(t - a) <= tol) note(`${id} ${p.m} as generated: ${who}, a wrong method gives the right answer`, `${t} for ${a}: ${m.slice(0, 50)}`); } }
  return { ...c, variants: Object.keys(vs).length, bad: Object.entries(bad).map(([k, v]) => `${k} × ${v.length} (${v[0]})`) };
};
