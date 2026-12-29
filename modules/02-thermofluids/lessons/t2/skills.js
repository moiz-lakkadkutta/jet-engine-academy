/* Jet Engine Academy · unit t2 skills (plan v2 §3): the second law and entropy.
   Loaded after the runtime, kit/lesson/skills-runtime.js, which documents the problem format and the rules.
   Skill ids are frozen once learners have progress on them: a renamed id needs an entry in the migration map.
   Air uses the course's cold-air cp and R (JetRef); combustion gas its hot cp; other gases give their own cp and R.
   Entropy changes are small differences of large numbers, so the steps ask for a tighter answer (0.2 %) than the result.
   test/traps.mjs samples every machine: no named mistake is ever accepted, and every sense range holds. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { cp, sig, span, rel, cycle } = K;
const S = {};
const RG = K.LP.ref('const.R'), CPH = K.LP.ref('const.cp_hot'), K0 = 273.15, ln = Math.log;
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise o.first gives the first machine of the list, used for
   the worked example, and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tc = v => Math.max(Math.abs(v) * 0.002, s3(v) * 1.001);   // a step: 0.2 %, never tighter than 3 significant figures
const JK = 'J/(kg·K)', round = (v, d) => Math.round(v / d) * d;
const airTxt = `For air, cp = ${sig(cp, 5)} ${JK} and R = ${sig(RG, 5)} ${JK}`;
const LOG10 = 'That used log (base 10). Entropy needs ln, the natural logarithm.';
const CELS = 'That used °C. This formula needs kelvin: add 273.15 first.';

/* ROUNDING, one rule for every box (BRIEF, "Rounding along the way"). Each problem hands fit() its correct routes: R(q) gives, for
   every step, the values a learner gets by each taught route when q rounds every value on the way. fit() then sets the tolerance:
   4 figures on the way always pass; 3 figures pass too, unless a named mistake (or 2-figure rounding) would then fit, and in that
   case the miss is named ROUND. A draw where a named mistake lands on the right answer, or too near it, is marked bad and clear()
   draws again, so the runtime's own filter never has to drop a trap. test/routes.mjs checks all of it from the outside. */
const ROUND = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.';
const rd = (v, n) => v === 0 || !Number.isFinite(v) ? v : +v.toPrecision(n);
const fit = (p, R) => {
  const [four, three, two] = [4, 3, 2].map(n => R(x => rd(x, n))), n = p.steps.length;
  p.steps.forEach((s, i) => {
    const last = i === n - 1, v = s.v, T = last ? p.traps : (s.traps = s.traps || []), lim = last ? 1.55 : 1.25;   // lim: a little wider than the runtime's own margin
    const far = t => Math.min(Math.abs(t - v), Math.abs(rd(t, 3) - v)), devs = a => a.flatMap(x => [rd(x, 4), rd(x, 3)]).map(x => Math.abs(x - v) * 1.001);
    let tol = Math.max(last ? p.tol : s.tol, s3(v) * 1.001, ...devs(four[i]));
    const rough = two[i].slice(0, 1).filter(t => Math.abs(t - v) > tol), cap = Math.min((s.most || Infinity) * Math.abs(v), Math.min(Infinity, ...T.map(([t]) => far(t)), ...rough.map(far)) / lim);   // most: a step's own limit (t2.exam). Where 4 figures need more, the draw is bad
    if (tol > cap) p.bad = true;
    if (/\.\d*0$/.test(rd(v, 3).toPrecision(3))) p.bad = true;   // 0.910: a learner types 0.91 and gets the free 3-figure reminder, which feels fussy. Draw again
    devs(three[i]).sort((a, b) => a - b).forEach(d => { if (d > tol && d <= cap) tol = d; });
    const miss = three[i].filter(x => [x, rd(x, 4), rd(x, 3)].some(y => Math.abs(y - v) > tol));
    if (tol > 0.06 * Math.abs(v)) p.bad = true;   // no box takes an answer 6 % out: draw kinder numbers
    /* the message is soft (player.js, LP.isSoft): it only takes the place of a plain miss, never of a free note or a named mistake.
       A draw where a named mistake would take a correct route is drawn again */
    const typed = t => [t, rd(t, 4), rd(t, 3)].filter(x => Math.abs(x - v) > tol), own = T.slice();
    if (miss.flatMap(typed).some(x => (t => t && Math.abs(x - t[0]) < Math.abs(x - v))(K.LP.nearestTrap(x, own, tol)))) p.bad = true;
    [...miss, ...rough].flatMap(typed).forEach(t => { for (let k = 0; k < 9 && far(t) <= tol; k++) t += 0.1 * (t - v);   /* one that passes when typed to 3 figures: set a little further out, where it still claims the full value */
      if (!T.some(([x, m]) => Math.abs(x - t) < (m === ROUND ? 1e-9 * Math.abs(t) : 2.01 * s3(v)))) T.push([t, ROUND, { soft: true }]); });   // on a named mistake it is never read: left out
    s.tol = tol; if (last) p.tol = tol;
  });
  return p;
};
/* two named mistakes with different messages must not lie within 1.2 % of each other: typed to 3 figures, one would get the other's */
const apart = p => { for (const L of [p.traps, ...p.steps.filter(s => s.key && s.traps).map(s => s.traps)]) { const T = L.filter(t => t[1] !== ROUND); if (T.some((a, i) => T.slice(i + 1).some(b => a[1] !== b[1] && Math.abs(a[0] - b[0]) < 0.012 * Math.abs(a[0])))) p.bad = true; } return p; };
const clear = make => { let p; for (let i = 0; i < 400; i++) { p = make(); if (!p.bad) break; } delete p.bad; return p; };
/* two terms side by side: the same number of decimals, one figure more than the boxes show, minus signs in brackets */
const pair = (a, b) => { const d = Math.max(0, Math.min(6, 4 - Math.floor(Math.log10(Math.max(Math.abs(a), Math.abs(b)))))), F = x => (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); return `${F(a)} − ${b < 0 ? `(${F(b)})` : F(b)}`; };
const neg = v => v < 0 ? `(${sig(v)})` : sig(v);
const KEEP = 'Keep 4 figures or more in every step, and round only the answer.', IDEAL = 'Treat every gas here as an ideal gas with constant cp.';

/* how far constant cp is off, for the drawn problems, by the course’s own cp(T): test/cp.mjs */
const SENSE = { comp: 'About 5 to 23 kJ/kg is lost. In truth cp grows with temperature. That would change the efficiency by up to 1 point, and the entropy made by up to 8 %.',
  turb: 'About 5 to 18 kJ/kg is lost. That is only about 33 to 41 % of the work missing compared with a perfect turbine: the rest is still in the hot gas. In truth cp changes with temperature. For burnt gas with about 1.6 kg of fuel in 100 kg of air, that would change the efficiency by up to 1.5 points, and the entropy made by up to 15 %.',
  fan: 'About 600 to 5,000 kW is lost. In truth cp changes with temperature. That would change the efficiency by up to 0.3 points, and the entropy made by up to 3 %.' };

S['t2.ds'] = {
  title: 'Entropy change of a gas', unit: 't2',
  intro: `From the Watch: Δs = cp ln(T₂/T₁) − R ln(p₂/p₁), always out over in. If T or p does not change, its ratio is 1, and ln 1 = 0. ${IDEAL} ${KEEP}`,
  stage: p => window.T2P && window.T2P.machine ? window.T2P.machine(p.variant) : '',   // the problem's own machine on the stage
  gen(r, o) { const k = pv('t2.ds', ['comp', 'pipeline', 'valve', 'cooler', 'turbine'], o); return clear(() => S['t2.ds'].make(r, k)); },
  make(r, k) {
    const LOGS = 'Logarithm, out ÷ in', FLIP = 'Out over in: T₂ ÷ T₁. A ratio below 1 has a negative ln.', FLIPP = 'Out over in: p₂ ÷ p₁. A ratio below 1 has a negative ln.';
    if (k === 'valve') {
      const p2 = span(r, 100, 400, 10), p1 = round(p2 * span(r, 1.6, 4.5, 0.05), 10), T = span(r, 285, 310, 1), L = ln(p2 / p1), v = -RG * L;
      return fit({ ctx: `Compressed air passes a half-closed valve. Its pressure falls from ${sig(p1)} kPa to ${sig(p2)} kPa. No heat or work crosses, and the air is an ideal gas, so its temperature stays at ${sig(T)} K. (Ignore the small change of speed.) What is Δs, the change in each kilogram’s entropy? ${airTxt}.`,
        givens: [['p in', p1, 'kPa'], ['p out', p2, 'kPa'], ['T in and out', T, 'K'], ['R', RG, JK]],
        steps: [{ label: LOGS, show: `ln(p₂ ÷ p₁) = ln(${sig(p2)} ÷ ${sig(p1)})`, v: L, unit: '', tol: tc(L), traps: [[Math.log10(p2 / p1), LOG10], [-L, FLIPP]] },
                { label: 'Δs', show: `0 − R × ln(p₂ ÷ p₁) = −${sig(RG, 5)} × ${neg(L)}`, v, unit: JK, tol: rel(v, 0.005) }],
        ask: 'Δs', ans: v, unit: JK, tol: rel(v, 0.005),
        traps: [[RG * Math.log10(p1 / p2), LOG10], [cp * ln(p1 / p2), 'Pressure goes with R, not cp.'], [RG * p1 / p2, 'Take the natural logarithm of the pressure ratio first.'], [RG * (1 - p2 / p1), 'Use the logarithm of the pressure ratio, not the share of pressure lost.']],
        hints: ['The temperature does not change, so T₂/T₁ = 1 and ln 1 = 0. Only −R ln(p₂/p₁) is left.', 'The pressure falls, so ln(p₂/p₁) is negative, and minus a negative is a rise. Turning the ratio over does the same: −ln(p₂/p₁) = ln(p₁/p₂).'],
        sense: 'No energy was lost, yet the entropy rose: a rise of roughly 125 to 440 J/(kg·K). Letting pressure fall through a valve always makes entropy.' },
        q => [[q(ln(p2 / p1)), q(ln(q(p2 / p1)))], [-RG * q(ln(p2 / p1)), RG * q(ln(q(p1 / p2))), -RG * q(ln(q(p2 / p1)))]]);
    }
    if (k === 'cooler') {
      const Ta = span(r, 390, 470, 1), Tb = span(r, 300, 330, 1), L = ln(Tb / Ta), v = -cp * L, d = Ta - Tb;
      return fit({ ctx: `Hot air from a compressor flows through a water cooler. It cools from ${sig(Ta)} K to ${sig(Tb)} K, and its pressure barely changes: ignore that change. How large is the change in each kilogram’s entropy? Give its size, then say if it rose or fell. cp = ${sig(cp, 5)} ${JK}.`,
        givens: [['T₁ in', Ta, 'K'], ['T₂ out', Tb, 'K'], ['cp', cp, JK]],
        steps: [{ label: LOGS, show: `ln(T₂ ÷ T₁) = ln(${sig(Tb)} ÷ ${sig(Ta)})`, v: L, unit: '', tol: tc(L), traps: [[Math.log10(Tb / Ta), LOG10], [-L, FLIP]] },
                { label: 'Size of the change', show: `Δs = cp × ln(T₂ ÷ T₁) − 0 = ${sig(cp, 5)} × ${neg(L)} = −${sig(v)}. Its size:`, v, unit: JK, tol: rel(v, 0.005) }],
        ask: 'Size of the change', ans: v, unit: JK, tol: rel(v, 0.005), absOK: true,
        traps: [[cp * Math.log10(Ta / Tb), LOG10], [cp * d, 'That is the heat given up, in J/kg. For entropy, take cp × ln of the temperature ratio.'], [cp * d / Ta, 'The temperature changes on the way: dividing by the inlet temperature alone gives too small a number. Use the logarithm.'], [cp * d / Tb, 'The temperature changes on the way: dividing by the outlet temperature alone gives too big a number. Use the logarithm.'], [-RG * L, 'Temperature goes with cp, not R.']],
        judge: { q: 'Did the air’s entropy rise or fall?', choices: ['It rose', 'It fell'], ans: 1, hint: 'Look at the sign of ln(T₂/T₁), and at which way the heat went.' },
        hints: ['The pressure hardly changes, so p₂/p₁ = 1 and ln 1 = 0. Only cp ln(T₂/T₁) is left.', 'The air cools, so T₂/T₁ is below 1 and its ln is negative. Give the size, without the sign.'],
        sense: 'The air’s entropy falls by about 160 to 460 J/(kg·K). Heat has left it, so this is not entropy made. That breaks no law: the water takes the same heat at a lower temperature, so it gains more than the air loses.' },
        q => [[q(ln(Tb / Ta)), q(ln(q(Tb / Ta)))], [-cp * q(ln(Tb / Ta)), -cp * q(ln(q(Tb / Ta))), cp * q(ln(q(Ta / Tb)))]]);
    }
    const hot = k === 'turbine', gas = k === 'pipeline';
    const c = hot ? CPH : gas ? span(r, 2150, 2300, 10) : cp, Rg = gas ? span(r, 470, 510, 5) : RG;
    let Ta, Tb, pr, ctx, sense;
    if (hot) { Ta = span(r, 1250, 1500, 5); pr = span(r, 2.6, 4.4, 0.1); Tb = round(Ta - span(r, 0.84, 0.89, 0.01) * Ta * (1 - pr ** (-Rg / c)), 1);
      ctx = `Hot gas expands through a turbine. It enters at ${sig(Ta)} K and leaves at ${sig(Tb)} K, and its pressure falls to 1/${pr.toFixed(1)} of the inlet value. No heat crosses the casing. For this gas, cp = ${sig(c)} ${JK} and R = ${sig(Rg, 5)} ${JK}. What is Δs, the change in each kilogram’s entropy?`;
      sense = 'About 25 to 85 J/(kg·K) in a good turbine. No heat crosses, so all of it is entropy made. A perfect turbine would make none.'; }
    else { Ta = gas ? span(r, 283, 303, 1) : span(r, 286, 300, 1); pr = gas ? span(r, 1.5, 2.2, 0.05) : span(r, 2.4, 4.2, 0.1); Tb = round(Ta + Ta * (pr ** (Rg / c) - 1) / span(r, 0.7, 0.8, 0.01), 1);
      ctx = gas ? `A pipeline compressor takes in natural gas (treat it as an ideal gas) at ${sig(Ta)} K and delivers it at ${sig(Tb)} K, with ${pr.toFixed(2)} times the pressure. For this gas, cp = ${sig(c)} ${JK} and R = ${sig(Rg)} ${JK}. No heat crosses the casing. What is Δs, the change in each kilogram’s entropy?`
        : `A factory’s air compressor takes in air at ${sig(Ta)} K and delivers it at ${sig(Tb)} K, with ${pr.toFixed(1)} times the pressure. No heat crosses its casing. What is Δs, the change in each kilogram’s entropy? ${airTxt}.`;
      sense = gas ? 'About 35 to 170 J/(kg·K) in a lossy pipeline compressor. No heat crosses, so all of it is entropy made. A perfect one would make none.' : 'About 45 to 160 J/(kg·K) in a lossy air compressor. No heat crosses, so all of it is entropy made. A perfect one would make none.'; }
    const P = hot ? 1 / pr : pr, prT = pr.toFixed(gas ? 2 : 1), a = c * ln(Tb / Ta), b = Rg * ln(P), v = a - b;
    const st1 = { label: 'Temperature term', show: `cp × ln(T₂ ÷ T₁) = ${sig(c, 5)} × ln(${sig(Tb)} ÷ ${sig(Ta)})`, v: a, unit: JK, tol: tc(a), traps: [[c * Math.log10(Tb / Ta), LOG10], [-a, FLIP]] };
    const st2 = { label: 'Pressure term, before its minus sign', show: `R × ln(p₂ ÷ p₁) = ${sig(Rg, 5)} × ln(${hot ? '1 ÷ ' : ''}${prT})`, v: b, unit: JK, tol: tc(b), traps: [[Rg * Math.log10(P), LOG10], [c * ln(P), 'Pressure goes with R, not cp.'], [-b, `${FLIPP} The minus sign of the formula comes in the last step.`]] };
    return fit({ ctx, givens: [['T₁ in', Ta, 'K'], ['T₂ out', Tb, 'K'], [hot ? 'p₁ ÷ p₂' : 'p₂ ÷ p₁', pr, '', prT], ['cp', c, JK], ['R', Rg, JK]],
      steps: [st1, st2, { label: 'Both together, Δs', show: pair(a, b), v, unit: JK, tol: Math.max(rel(v, 0.015), 0.6) }],
      ask: 'Δs', ans: v, unit: JK, tol: Math.max(rel(v, 0.015), 0.6), multi: true,
      traps: [[a + b, 'You added the two terms. Δs is the temperature term minus the pressure term.'], ...(hot ? [[-a - b, 'You added the sizes of the two terms. Both are negative here: Δs is the temperature term minus the pressure term.'], [-b, 'You left out the temperature term.'], [a, 'You left out the pressure term.']] : [[a, 'You left out the pressure term.']]), [v * Math.LOG10E, LOG10], ...(gas ? [[cp * ln(Tb / Ta) - RG * ln(P), 'That used air’s cp and R. This gas has its own, given in the problem.', { diff: true }]] : [])],
      hints: ['Δs = cp ln(T₂/T₁) − R ln(p₂/p₁), with temperatures in kelvin.', hot ? 'Temperature and pressure both fall, so both ln are negative. Taking away a negative adds its size.' : 'The answer is a small difference of two large numbers, so keep 4 figures in both terms.'], sense },
      q => { const A = [c * q(ln(Tb / Ta)), c * q(ln(q(Tb / Ta)))].map(q), B = [Rg * q(ln(P)), Rg * q(ln(q(P)))].map(q), Tp = q(Ta * q(P ** q(Rg / c))); return [A, B, [A[0] - B[0], A[1] - B[1], c * ln(Tb / Tp), c * ln(q(Tb / Ta)) - Rg * ln(P)]]; });
  },
  verify: p => { const G = Object.fromEntries(p.givens.map(g => [g[0], g[1]]));
    if ('p in' in G) return -G.R * Math.log(G['p out'] / G['p in']); if (!('R' in G)) return G.cp * Math.log(G['T₁ in'] / G['T₂ out']);
    return G.cp * Math.log(G['T₂ out'] / G['T₁ in']) - G.R * Math.log('p₂ ÷ p₁' in G ? G['p₂ ÷ p₁'] : 1 / G['p₁ ÷ p₂']); }
};

S['t2.perfect'] = {
  title: 'Exit temperature of a perfect machine', unit: 't2',
  intro: `A perfect machine has no losses and no heat crosses its casing, so its entropy does not change: cp ln(T₂/T₁) = R ln(p₂/p₁). Divide by cp. A number in front of ln becomes a power inside it (2 ln 3 = ln 3² = ln 9), so T₂ = T₁ × (p₂/p₁)^(R/cp). If the gas expands, p₂/p₁ is below 1 and the gas cools. ${IDEAL} ${KEEP}`,
  stage: p => window.T2P && window.T2P.machine ? window.T2P.machine(p.variant) : '',   // the problem's own machine on the stage
  gen(r, o) { const k = pv('t2.perfect', ['comp', 'turbo', 'turbine', 'nozzle', 'real'], o); return clear(() => S['t2.perfect'].make(r, k)); },
  make(r, k) {
    const x = RG / cp, RAW = 'That is the pressure ratio. Now raise it to the power R ÷ cp.', CV = 'That power used cv. For a flowing gas it is R ÷ cp.';
    if (k === 'turbine' || k === 'nozzle') {
      const noz = k === 'nozzle', c = noz ? cp : CPH, e = RG / c, Ta = noz ? span(r, 310, 350, 1) : span(r, 1200, 1600, 5), pr = noz ? span(r, 1.35, 1.85, 0.01) : span(r, 2.4, 5, 0.1), pT = pr.toFixed(noz ? 2 : 1), q0 = (1 / pr) ** e, T = Ta * q0;
      return fit({ ctx: noz ? `Air enters a fan nozzle slowly, at ${sig(Ta)} K, with ${pT} times the pressure outside. It speeds up until its pressure equals the outside pressure. The nozzle is perfect: no losses, and no heat crosses its walls. What is the air’s temperature then? ${airTxt}.`
          : `Hot gas enters a turbine at ${sig(Ta)} K. Its pressure falls to 1/${pT} of the inlet value. For this gas, cp = ${sig(CPH)} ${JK} and R = ${sig(RG, 5)} ${JK}. At what temperature would the gas leave a perfect turbine, with no losses and no heat crossing its casing?`,
        givens: [['T₁ in', Ta, 'K'], ['p₁ ÷ p₂', pr, '', pT], ['cp', c, JK], ['R', RG, JK]],
        steps: [{ label: 'Temperature ratio, out ÷ in', show: `T₂ ÷ T₁ = (1 ÷ ${pT})^(R ÷ cp) = (1 ÷ ${pT})^${e.toFixed(4)}`, v: q0, unit: '', tol: tc(q0), traps: [[1 / pr, RAW], [1 / q0, 'That is in ÷ out. The gas expands and cools, so out ÷ in is below 1.'], ...(noz ? [] : [[(1 / pr) ** x, 'That used cold air’s cp in the power. Use the hot-gas cp given.']])] },
                { label: 'Exit temperature', show: `${sig(Ta)} K × ${sig(q0)}`, v: T, unit: 'K', tol: rel(T, 0.004) }],
        ask: 'Exit temperature', ans: T, unit: 'K', tol: rel(T, 0.004),
        traps: [[Ta / q0, 'The gas expands, so it cools: the ratio out ÷ in is below 1.'], [Ta / pr, 'The temperature does not fall as much as the pressure: use the power R ÷ cp.'], [Ta - T, 'That is the fall. The question asks for the temperature at the exit.'], noz ? [Ta * (1 / pr) ** (RG / (cp - RG)), CV] : [Ta * (1 / pr) ** x, 'That used cold air’s cp in the power. Use the hot-gas cp given.']],
        hints: ['T₂ = T₁ × (p₂/p₁)^(R/cp). Here p₂/p₁ is 1 divided by the number given.', 'Dividing T₁ by (p₁/p₂)^(R/cp) gives the same answer.'],
        sense: noz ? 'The air leaves at about 255 to 325 K. The enthalpy it gave up is now speed.' : 'The gas leaves at roughly 800 to 1,290 K. A real turbine’s gas leaves hotter than this: it takes out less work.' },
        q => { const u = q(pr ** q(e)), w = q(q(1 / pr) ** q(e)); return [[w, q(1 / u), q((1 / pr) ** q(e))], [Ta * w, Ta / u, Ta * q(1 / u), Ta * q((1 / pr) ** q(e))]]; });
    }
    if (k === 'turbo') {
      const Tc = span(r, 12, 35, 1), p1 = span(r, 96, 102, 1), p2 = span(r, 160, 260, 5), q0 = (p2 / p1) ** x, T = (Tc + K0) * q0 - K0;
      return fit({ ctx: `A car’s turbocharger takes in air at ${sig(Tc)} °C and ${sig(p1)} kPa and delivers it at ${sig(p2)} kPa. At what temperature, in °C, would the air leave a perfect compressor, with no losses and no heat crossing its casing? ${airTxt}.`,
        givens: [['in', Tc, '°C'], ['p₁', p1, 'kPa'], ['p₂', p2, 'kPa'], ['cp', cp, JK], ['R', RG, JK]],
        steps: [{ label: 'Inlet in kelvin', show: `${sig(Tc)} °C + 273.15`, v: Tc + K0, unit: 'K', tol: 0.51, traps: [[Tc, CELS]] }, { label: 'Temperature ratio, out ÷ in', show: `(${sig(p2)} ÷ ${sig(p1)})^(R ÷ cp) = ${sig(p2 / p1)}^${x.toFixed(4)}`, v: q0, unit: '', tol: tc(q0), traps: [[p2 / p1, RAW]] }, { label: 'Exit temperature', show: `${sig(Tc + K0, 5)} K × ${sig(q0)} − 273.15`, v: T, unit: '°C', tol: 1 }],
        ask: 'Exit temperature', ans: T, unit: '°C', tol: 1, multi: true,
        traps: [[Tc * q0, CELS], [T + K0, 'That is in kelvin. The question asks for °C.'], [T - Tc, 'That is the rise. Add it to the inlet temperature.'], [(Tc + K0) * (p2 / p1) ** (RG / (cp - RG)) - K0, CV]],
        hints: ['T₂ = T₁ × (p₂/p₁)^(R/cp), with T₁ in kelvin.', 'The ratio works only with kelvin: convert, multiply, convert back.'], sense: 'A perfect turbocharger’s air leaves at about 50 to 135 °C. A real one’s is hotter.' },
        q => { const Q = [q(q(p2 / p1) ** q(x)), q((p2 / p1) ** q(x)), q(q(p2 / p1) ** q(2 / 7))], K = q(Tc + K0); return [[K], Q, [...Q.map(z => q(K * z) - K0), ...Q.map(z => q((Tc + K0) * z) - K0)]]; });
    }
    const real = k === 'real', Ta = span(r, 284, 302, 1), pr = real ? span(r, 3, 8, 0.1) : span(r, 2, 15, 0.1), q0 = pr ** x, Tp = Ta * q0, pT = pr.toFixed(1);
    const ratios = q => [q(pr ** q(x)), q(Math.exp(q(q(x) * q(ln(pr))))), q(pr ** q(2 / 7))];
    if (real) {
      const T2 = round(Ta + (Tp - Ta) / span(r, 0.74, 0.85, 0.01), 1), v = T2 - Tp;
      return fit({ ctx: `A compressor takes in air at ${sig(Ta)} K and raises its pressure to ${pT} times the inlet value. The air leaves at ${sig(T2)} K. A perfect compressor, with no losses and no heat crossing its casing, gives the same pressure. How many degrees hotter is the real compressor’s air? ${airTxt}.`,
        givens: [['T₁ in', Ta, 'K'], ['T₂ out, measured', T2, 'K'], ['p₂ ÷ p₁', pr, '', pT], ['cp', cp, JK], ['R', RG, JK]],
        steps: [{ label: 'Temperature ratio, perfect', show: `${pT}^(R ÷ cp) = ${pT}^${x.toFixed(4)}`, v: q0, unit: '', tol: 6e-4, traps: [[pr ** (RG / (cp - RG)), CV], [pr, RAW]] }, { label: 'Exit temperature, perfect', show: `${sig(Ta)} K × ${q0.toFixed(4)}`, v: Tp, unit: 'K', tol: 0.6 }, { label: 'Extra degrees', show: pair(T2, Tp), v, unit: 'K', tol: Math.max(0.7, rel(v, 0.015)) }],
        ask: 'Extra temperature', ans: v, unit: 'K', tol: Math.max(0.7, rel(v, 0.015)), multi: true,
        traps: [[Tp, 'That is the perfect exit temperature. Subtract it from the measured one.'], [T2 - Ta, 'That is the whole rise. A perfect compressor heats the air too: compare the two exits.'], [Tp - Ta, 'That is the perfect rise. Compare the two exit temperatures.']],
        hints: ['First find the perfect exit: T₂ = T₁ × (p₂/p₁)^(R/cp).', 'Then subtract it from the measured exit temperature.'], sense: 'The extra is about 15 to 95 K. That warmth is the sign of entropy made inside.' },
        q => { const Q = ratios(q); return [Q, Q.map(z => q(Ta * z)), [...Q.map(z => T2 - q(Ta * z)), ...Q.map(z => (T2 - Ta) - q(Ta * q(z - 1)))]]; });
    }
    return fit({ ctx: `An aircraft engine’s compressor takes in air at ${sig(Ta)} K and raises its pressure to ${pT} times the inlet value. Assume constant cp. At what temperature would the air leave if the compressor were perfect, with no losses and no heat crossing its casing? ${airTxt}.`,
      givens: [['T₁ in', Ta, 'K'], ['p₂ ÷ p₁', pr, '', pT], ['cp', cp, JK], ['R', RG, JK]],
      steps: [{ label: 'Temperature ratio, out ÷ in', show: `T₂ ÷ T₁ = ${pT}^(R ÷ cp) = ${pT}^${x.toFixed(4)}`, v: q0, unit: '', tol: tc(q0), traps: [[pr, RAW]] }, { label: 'Exit temperature', show: `${sig(Ta)} K × ${sig(q0)}`, v: Tp, unit: 'K', tol: rel(Tp, 0.004) }],
      ask: 'Exit temperature', ans: Tp, unit: 'K', tol: rel(Tp, 0.004),
      traps: [[Ta * pr, 'The temperature does not rise as much as the pressure: use the power R ÷ cp.'], [Ta / q0, 'Squeezing warms the air: multiply by the ratio.'], [Tp - Ta, 'That is the rise. The question asks for the temperature at the exit.'], [Ta * pr ** (RG / (cp - RG)), CV], [Tp - K0, 'That is in °C. The question asks for kelvin.']],
      hints: ['T₂ = T₁ × (p₂/p₁)^(R/cp).', 'R/cp is close to 2/7. Raise the pressure ratio to that power first.'], sense: 'The air leaves at about 340 to 660 K, warmer even with no losses. A real compressor’s air leaves hotter still. In truth cp grows as air warms. That makes the exact value up to about 1.5 % lower at these pressure ratios.' },
      q => { const Q = ratios(q); return [Q, Q.map(z => Ta * z)]; });
  }
};

S['t2.heat'] = {
  title: 'Entropy made when heat flows from hot to cold', unit: 't2',
  intro: `Heat Q crossing at temperature T carries entropy Q ÷ T, in kelvin. The hot side loses it, the cold side gains it, and the entropy made is the gain minus the loss: the Watch did this for the cup of tea. ${KEEP}`,
  gen(r, o) { const k = pv('t2.heat', ['wall', 'casing', 'oil', 'pipe'], o); return clear(() => S['t2.heat'].make(r, k)); },
  make(r, k) {
    let Q, Qs, Qu, Th, Tc, C = false, ctx, sense;
    if (k === 'wall') { Q = Qs = span(r, 1500, 4000, 50); Qu = 'W'; Th = span(r, 291, 296, 1); Tc = span(r, 255, 272, 1);
      ctx = `On a winter night a house loses ${sig(Q)} W of heat through its walls. Inside it is ${sig(Th)} K; outside it is ${sig(Tc)} K. How much entropy does this heat flow make every second?`;
      sense = 'About 0.35 to 2.2 W/K. The energy is all still there, outside, but it can no longer warm the house.'; }
    else if (k === 'casing') { Q = Qs = span(r, 2000, 9000, 100); Qu = 'W'; Th = span(r, 700, 950, 5); Tc = span(r, 290, 330, 1);
      ctx = `A turbine’s casing sits at ${sig(Th)} K and leaks ${sig(Q)} W of heat into the air around it, at ${sig(Tc)} K. How much entropy does the leak make every second?`;
      sense = 'About 3 to 22 W/K. A leak from very hot metal makes far more entropy per watt than one from a warm house.'; }
    else if (k === 'oil') { Qs = span(r, 30, 120, 1); Q = Qs * 1000; Qu = 'kW'; Th = span(r, 385, 420, 1); Tc = span(r, 290, 325, 1);
      ctx = `An engine’s oil cooler passes ${sig(Qs)} kW of heat from oil at about ${sig(Th)} K into fuel at about ${sig(Tc)} K. Treat both temperatures as steady. How much entropy does this make every second, in W/K?`;
      sense = 'About 13 to 130 W/K. The fuel gets the heat, so little energy is wasted, but entropy is still made.'; }
    else { C = true; Qs = span(r, 3, 12, 0.1); Q = Qs * 1000; Qu = 'kW'; Th = span(r, 140, 220, 1); Tc = span(r, 12, 28, 1);
      ctx = `A bare steam pipe at ${sig(Th)} °C loses ${sig(Qs)} kW of heat to a boiler room at ${sig(Tc)} °C. How much entropy does this make every second, in W/K?`;
      sense = 'About 2.4 to 18 W/K. Wrapping the pipe cuts the heat flow, and the entropy with it.'; }
    const h = C ? Th + K0 : Th, c = C ? Tc + K0 : Tc, a = Q / h, b = Q / c, v = b - a, u = C ? '°C' : 'K', near = k === 'casing' ? 0.01 : 0.02;   // the casing's two terms differ most, so 3-figure working stays within 1 %
    const traps = [[b, 'That is what the cold side gains. Subtract what the hot side loses.'], [a + b, 'The hot side loses entropy: subtract, do not add.'], [Q / (h - c), 'Divide the heat by each temperature on its own, then subtract. Do not divide by the difference.'], [Q * (h - c) / (h * h), 'Check the two divisions: heat over the cold temperature, minus heat over the hot one.']];
    if (C) traps.push([Q / Tc - Q / Th, CELS]);
    if (Qu === 'kW') traps.push([v / 1000, 'The heat was in kW: × 1,000 for watts, so the answer comes out in W/K.']);
    return fit({ ctx, givens: [['heat flow', Qs, Qu], ['hot side', Th, u], ['cold side', Tc, u]],
      steps: [{ label: 'At the hot side', show: `${sig(Q)} W ÷ ${sig(h, 5)} K`, v: a, unit: 'W/K', tol: tc(a), ...(C ? { traps: [[Q / Th, CELS]] } : {}) }, { label: 'At the cold side', show: `${sig(Q)} W ÷ ${sig(c, 5)} K`, v: b, unit: 'W/K', tol: tc(b), ...(C ? { traps: [[Q / Tc, CELS]] } : {}) }, { label: 'Entropy made', show: pair(b, a), v, unit: 'W/K', tol: rel(v, near) }],
      ask: 'Entropy made', ans: v, unit: 'W/K', tol: rel(v, near), multi: true, traps,
      hints: ['Entropy moved = heat ÷ temperature, in kelvin. The hot side loses Q ÷ Th; the cold side gains Q ÷ Tc.', 'The entropy made is the gain minus the loss.'], sense },
      q => { const H = q(h), L = q(c); return [[q(Q / H), q(Q / h)], [q(Q / L), q(Q / c)], [q(Q / c) - q(Q / h), q(Q / L) - q(Q / H), Q * (q(1 / c) - q(1 / h)), Q * q(h - c) / q(h * c)]]; });
  },
  verify: p => { const [q, h, c] = p.givens, k = x => x[2] === '°C' ? x[1] + 273.15 : x[1], W = q[2] === 'kW' ? q[1] * 1000 : q[1]; return W * (k(h) - k(c)) / (k(h) * k(c)); }
};

S['t2.ceiling'] = {
  title: 'The heat-engine ceiling', unit: 't2',
  intro: `From the Watch: no engine can turn more than the share 1 − Tc/Th of its heat into work, and at least the share Tc/Th must leave as heat. Temperatures in kelvin. ${KEEP}`,
  gen(r, o) { const k = pv('t2.ceiling', ['jet', 'steam', 'geo', 'waste', 'claim'], o); return clear(() => S['t2.ceiling'].make(r, k)); },
  make(r, k) {
    const H1 = 'The entropy that comes in with the heat must leave with the waste heat: Qh/Th = Qc/Tc at best.', H2 = 'So the least heat that must leave is the share Tc/Th, and the most work is the share 1 − Tc/Th. Use kelvin.';
    const PC = 'That is a percentage. This box asks for the share as a plain number: divide by 100.', P100 = 'This box asks for a percentage: × 100.';
    if (k === 'geo') {
      const h = span(r, 120, 210, 1), c = span(r, 5, 28, 1), H = h + K0, L = c + K0, v = 100 * (1 - L / H);
      return fit({ ctx: `A geothermal power plant takes heat from hot water at ${sig(h)} °C and gives its waste heat to air at ${sig(c)} °C. At best, what percentage of the heat could become work?`,
        givens: [['hot', h, '°C'], ['cold', c, '°C']],
        steps: [{ label: 'Share that must leave, in %', show: `Tc ÷ Th = ${sig(L, 5)} K ÷ ${sig(H, 5)} K, in %`, v: 100 - v, unit: '%', tol: tc(100 - v), traps: [[100 * c / h, CELS], [(100 - v) / 100, P100]] }, { label: 'Largest share that can become work, in %', show: `100 − ${sig(100 - v)}`, v, unit: '%', tol: rel(v, 0.01) }],
        ask: 'Largest share that can become work', limit: 'max', ans: v, unit: '%', tol: rel(v, 0.01), traps: [[100 * (1 - c / h), CELS], [100 - v, 'That is the share that must leave. The rest can become work.'], [100 * (h - c) / L, 'Divide the difference by the hot temperature, not the cold one.'], [v / 100, P100]],
        hints: [H1, H2], sense: 'About 23 to 43 %. A real plant wins less: every part of it makes entropy. The water also cools as it gives up its heat, so the true limit is lower.' },
        q => { const s = [q(L / H), q(q(L) / q(H))].map(z => 100 * z); return [s, [...s.map(z => 100 - z), 100 * q((h - c) / H), 100 * q((h - c) / q(H))]]; });
    }
    if (k === 'claim') {
      let Th = span(r, 420, 900, 5); const Tc = span(r, 280, 310, 1); if (Math.abs(Th / Tc - 2) < 0.12) Th += 80;   /* near 50 % the two shares look the same */
      const c = 1 - Tc / Th, over = r() < 0.5, Q = span(r, 20, 90, 1), W = round(Q * c * (over ? span(r, 1.12, 1.35, 0.01) : span(r, 0.55, 0.85, 0.01)), 0.1), v = 100 * c, w = 100 * W / Q;
      return fit({ ctx: `An inventor claims an engine that takes ${sig(Q)} kW of heat from a source at ${sig(Th)} K, gives its waste heat to air at ${sig(Tc)} K, and delivers ${sig(W)} kW of work. What is the ceiling for any heat engine between these temperatures, in percent of the heat?`,
        givens: [['heat in', Q, 'kW'], ['claimed work', W, 'kW'], ['hot', Th, 'K'], ['cold', Tc, 'K']],
        steps: [{ label: 'Share claimed, in %', show: `${sig(W)} ÷ ${sig(Q)}, in %`, v: w, unit: '%', tol: tc(w), traps: [[w / 100, P100]] }, { label: 'Ceiling, in %', show: `1 − ${sig(Tc)} ÷ ${sig(Th)}, in %`, v, unit: '%', tol: rel(v, 0.01) }],
        ask: 'Ceiling', ans: v, unit: '%', tol: rel(v, 0.01), traps: [[100 - v, 'That is the share that must leave as heat. The rest can become work.'], [w, 'That is what the inventor claims. The ceiling comes from the two temperatures.'], [100 * (Th / Tc - 1), 'Divide the difference by the hot temperature, not the cold one.'], [v / 100, P100]],
        judge: { q: 'Can the claim be true?', choices: ['The second law allows it: the claim is below the ceiling', 'It cannot be true: the claim is above the ceiling'], ans: W / Q < c ? 0 : 1, hint: 'Compare the share claimed (work ÷ heat) with the ceiling you found.' },
        hints: [H1, H2], sense: 'About 26 to 69 %. The energy books can balance and the claim can still be impossible: check both laws.' },
        q => [[100 * q(W / Q)], [100 * (1 - q(Tc / Th)), 100 * q((Th - Tc) / Th)]]);
    }
    if (k === 'waste') {
      const Q = span(r, 100, 300, 1), h = span(r, 350, 500, 5), c = span(r, 10, 35, 1), th = h + K0, tk = c + K0, s = tk / th, v = Q * s;
      return fit({ ctx: `A truck’s exhaust supplies ${sig(Q)} kW of heat at ${sig(h)} °C to a small second engine, which gives its waste heat to the air at ${sig(c)} °C. Treat the exhaust as heat at one steady temperature. What is the least heat the second engine must throw away?`,
        givens: [['heat in', Q, 'kW'], ['hot', h, '°C'], ['cold', c, '°C']],
        steps: [{ label: 'Share that must leave, between 0 and 1', show: `Tc ÷ Th = ${sig(tk, 5)} K ÷ ${sig(th, 5)} K`, v: s, unit: '', tol: tc(s), traps: [[c / h, CELS], [100 * s, PC]] }, { label: 'Least heat out', show: `${sig(Q)} kW × ${sig(s)}`, v, unit: 'kW', tol: rel(v, 0.006) }],
        ask: 'Least heat out', limit: 'min', ans: v, unit: 'kW', tol: rel(v, 0.006), traps: [[Q * c / h, CELS], [Q - v, 'That is the most work. The question asks for the heat that must leave.'], [Q * th / tk, 'Turn the ratio over: the share that must leave is cold ÷ hot, less than 1.']],
        hints: [H1, H2], sense: 'Between a third and a half of the heat must go, about 36 to 150 kW, even from a perfect engine. Real exhaust cools as it gives up its heat, so more must go: the design task shows why.' },
        q => { const z = [q(s), q(q(tk) / q(th))]; return [z, [...z.map(y => Q * y), q(Q / th) * tk, q(Q / q(th)) * q(tk), ...z.map(y => Q - q(Q * q(1 - y)))]]; });
    }
    const steam = k === 'steam', Q = steam ? span(r, 800, 2500, 10) : span(r, 20, 60, 0.5), h = steam ? span(r, 500, 620, 5) : span(r, 1400, 1700, 5), c = steam ? span(r, 15, 38, 1) : span(r, 217, 288, 1), th = steam ? h + K0 : h, tk = steam ? c + K0 : c, share = 1 - tk / th, v = Q * share, u = steam ? '°C' : 'K';
    return fit({ ctx: steam ? `A steam power station takes in ${sig(Q)} MW of heat, with steam at ${sig(h)} °C, and gives its waste heat to a river at ${sig(c)} °C. What is the most work it could deliver?` : `A jet engine burns fuel worth ${sig(Q)} MW. The mixed gas enters its turbine at ${sig(h)} K: take that as the hot side. The air outside is at ${sig(c)} K. What is the most work the second law allows from that heat?`,
      givens: [['heat in', Q, 'MW'], [steam ? 'hot' : 'gas entering the turbine', h, u], ['cold', c, u]],
      steps: [{ label: 'Ceiling, between 0 and 1', show: `1 − Tc ÷ Th = 1 − ${sig(tk, 5)} ÷ ${sig(th, 5)}`, v: share, unit: '', tol: tc(share), traps: [...(steam ? [[1 - c / h, CELS]] : []), [tk / th, 'That is the share that must leave. Subtract it from 1.'], [100 * share, PC]] }, { label: 'Most work', show: `${sig(Q)} MW × ${sig(share)}`, v, unit: 'MW', tol: rel(v, 0.006) }],
      ask: 'Most work', limit: 'max', ans: v, unit: 'MW', tol: rel(v, 0.006),
      traps: [[Q - v, 'That is the least heat that must leave. The rest can become work.'], ...(steam ? [[Q * (1 - c / h), CELS]] : []), [Q * tk / (th - tk), 'You divided by the difference, Th − Tc. The share is 1 − Tc/Th.']],
      hints: [H1, H2], sense: steam ? 'The ceiling is about 60 to 68 % of the heat. One of the best real ones turns 46 % of its fuel’s energy into electricity. Most of the heat goes into water and steam that are cooler than this, so the true limit is lower.' : 'The ceiling is about 79 to 87 % of the heat. Real engines stay far below: most of their heat goes into cooler gas, and every part makes entropy.' },
      q => { const y = [q(tk / th), q(q(tk) / q(th))], z = [...y.map(e => q(1 - e)), q((th - tk) / th), q((th - tk) / q(th))]; return [z, [...z.map(e => Q * e), ...y.map(e => Q - q(Q * e))]]; });
  }
};

S['t2.lost'] = {
  title: 'Lost work from the entropy made', unit: 't2',
  intro: `Lost work = outside temperature × entropy made, from the Watch. So find the entropy made first: everything gained, minus everything lost. Heat carries Q ÷ T, and a gas follows Δs = cp ln(T₂/T₁) − R ln(p₂/p₁). In a mixture, follow one kilogram of each stream. ${IDEAL} ${KEEP}`,
  gen(r, o) { const k = pv('t2.lost', ['comp', 'valve', 'exchanger', 'mix'], o); return clear(() => S['t2.lost'].make(r, k)); },
  make(r, k) {
    const T0 = span(r, 278, 303, 1), HL = 'Lost work = outside temperature × entropy made, T₀ × S.';
    const w1000 = v => [v * 1000, 'That is in watts. Divide by 1,000 for kW.'];
    if (k === 'comp') {
      const m = span(r, 2, 60, 0.5), ds = span(r, 25, 90, 0.5), wk = T0 * ds / 1000, v = m * wk;
      return fit({ ctx: `A compressor passes ${sig(m)} kg of air every second. No heat crosses its casing, so the rise in the air’s entropy is all entropy made: Δs = ${sig(ds)} ${JK} for each kilogram. The air outside is at ${sig(T0)} K. How much power is lost for good?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['entropy made per kg', ds, JK], ['outside air T₀', T0, 'K']],
        steps: [{ label: 'Per kilogram', show: `T₀ × entropy made = ${sig(T0)} K × ${sig(ds)} ${JK} ÷ 1,000 J/kJ`, v: wk, unit: 'kJ/kg', tol: tc(wk) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(wk)} kJ/kg`, v, unit: 'kW', tol: rel(v, 0.006) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.006), traps: [w1000(v), [wk, 'That is for one kilogram. Multiply by the mass flow.'], [m * ds, 'Multiply by the outside temperature as well.'], [m * ds * (T0 - K0) / 1000, 'T₀ must be in kelvin.'], [m * ds / T0, 'Multiply by the outside temperature, do not divide.']],
        hints: [HL, 'Per kilogram: T₀ × Δs in J/kg. Then × the mass flow, and ÷ 1,000 for kW.'], sense: 'About 7 to 27 kJ for each kilogram: the energy is still in the air, as warmth, but this much can never be work again.' },
        q => [[q(wk)], [m * q(wk), q(m * ds) * T0 / 1000]]);
    }
    if (k === 'valve') {
      const m = span(r, 0.5, 6, 0.1), p2 = span(r, 100, 300, 10), p1 = round(p2 * span(r, 1.8, 4, 0.1), 10), l = ln(p1 / p2), ds = RG * l, wk = T0 * ds / 1000, v = m * wk;
      return fit({ ctx: `A factory lets ${sig(m)} kg/s of compressed air fall from ${sig(p1)} kPa to ${sig(p2)} kPa through a valve. No heat crosses, and the air is an ideal gas, so its temperature does not change. Outside it is ${sig(T0)} K. For air, R = ${sig(RG, 5)} ${JK}. How much power could have been taken from this air, and is lost?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['p in', p1, 'kPa'], ['p out', p2, 'kPa'], ['outside air T₀', T0, 'K'], ['R', RG, JK]],
        steps: [{ label: 'Entropy made, per kilogram', show: `−R × ln(p₂ ÷ p₁) = R × ln(${sig(p1)} ÷ ${sig(p2)})`, v: ds, unit: JK, tol: tc(ds), traps: [[RG * Math.log10(p1 / p2), LOG10]] }, { label: 'Lost work, per kilogram', show: `${sig(T0)} K × ${sig(ds)} ÷ 1,000`, v: wk, unit: 'kJ/kg', tol: tc(wk) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(wk)} kJ/kg`, v, unit: 'kW', tol: rel(v, 0.008) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.008), multi: true, traps: [w1000(v), [v * Math.LOG10E, LOG10], [wk, 'That is for one kilogram. Multiply by the mass flow.'], [m * ds, 'Multiply by the outside temperature as well.']],
        hints: ['Same temperature in and out, so ln(T₂/T₁) = ln 1 = 0, and Δs = −R ln(p₂/p₁) = R ln(p₁/p₂). No heat crosses, so all of it is entropy made.', HL + ' Here S is ṁ × Δs.'], sense: 'About 45 to 122 kJ for each kilogram. A small turbine in place of the valve could win part of it.' },
        q => { const s = [q(RG * q(l)), q(RG * q(ln(q(p1 / p2))))]; return [s, s.map(z => q(T0 * z / 1000)), [...s.map(z => m * q(T0 * z / 1000)), ...s.map(z => T0 * q(m * z) / 1000)]]; });
    }
    if (k === 'exchanger') {
      const Q = span(r, 100, 900, 10), Th = span(r, 480, 800, 5), Tc = span(r, 320, 420, 5), a = Q * 1000 / Th, b = Q * 1000 / Tc, s = b - a, v = T0 * s / 1000;
      return fit({ ctx: `A heat exchanger passes ${sig(Q)} kW from exhaust gas at about ${sig(Th)} K to water at about ${sig(Tc)} K. Treat both as steady. The air outside is at ${sig(T0)} K. All the heat arrives, but how much power is lost for good?`,
        givens: [['heat flow', Q, 'kW'], ['hot side', Th, 'K'], ['cold side', Tc, 'K'], ['outside air T₀', T0, 'K']],
        steps: [{ label: 'Entropy at the hot side', show: `${sig(Q * 1000)} W ÷ ${sig(Th)} K`, v: a, unit: 'W/K', tol: tc(a) }, { label: 'Entropy at the cold side', show: `${sig(Q * 1000)} W ÷ ${sig(Tc)} K`, v: b, unit: 'W/K', tol: tc(b) }, { label: 'Entropy made', show: pair(b, a), v: s, unit: 'W/K', tol: Math.max(rel(s, 0.01), s3(s)) }, { label: 'Lost power', show: `${sig(T0)} K × ${sig(s)} W/K ÷ 1,000`, v, unit: 'kW', tol: rel(v, 0.015) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.015), multi: true, traps: [w1000(v), [Q * (1 - Tc / Th), 'That used the water’s temperature as the outside. Multiply the entropy made by the outside temperature T₀.'], [T0 * b / 1000, 'That is only the cold side’s gain. Subtract what the hot side loses.'], [T0 * (a + b) / 1000, 'The hot side loses entropy: subtract, do not add.']],
        hints: ['Entropy made = Q ÷ (cold side) − Q ÷ (hot side), with Q in watts.', HL], sense: 'About 10 to 60 % of the heat flow. No energy is missing: the heat has only moved somewhere cooler, where it can do less.' },
        q => { const A = q(a), B = q(b); return [[A], [B], [q(B - A), Q * 1000 * (q(1 / Tc) - q(1 / Th))], [T0 * q(B - A) / 1000, T0 * (q(Q / Tc) - q(Q / Th)), q(Q * q(1 - q(T0 / Th))) - q(Q * q(1 - q(T0 / Tc)))]]; });
    }
    const m = span(r, 1, 12, 0.5), Ta = span(r, 700, 1100, 10), Tb = span(r, 320, 500, 10), Tm = (Ta + Tb) / 2, up = cp * ln(Tm / Tb), dn = cp * ln(Ta / Tm), s = up - dn, v = m * T0 * s / 1000;
    return fit({ ctx: `Two equal streams of air, ${sig(m)} kg/s each, mix in a duct at the same pressure. No heat crosses the duct. One is at ${sig(Ta)} K, the other at ${sig(Tb)} K, so the mix is at ${sig(Tm)} K. The air outside is at ${sig(T0)} K, and cp = ${sig(cp, 5)} ${JK}. How much power is lost for good?`,
      givens: [['each flow ṁ', m, 'kg/s'], ['hot stream', Ta, 'K'], ['cold stream', Tb, 'K'], ['mix', Tm, 'K'], ['outside air T₀', T0, 'K'], ['cp', cp, JK]],
      steps: [{ label: 'One cold kilogram, size of its change', show: `cp × ln(${sig(Tm)} ÷ ${sig(Tb)})`, v: up, unit: JK, tol: tc(up), traps: [[up * Math.LOG10E, LOG10]] }, { label: 'One hot kilogram, size of its change', show: `cp × ln(${sig(Ta)} ÷ ${sig(Tm)})`, v: dn, unit: JK, tol: tc(dn), traps: [[dn * Math.LOG10E, LOG10], [-dn, 'This box asks for the size alone, without the minus sign. The sign comes in the next step.']] }, { label: 'Both together, per pair of kilograms', show: pair(up, dn), v: s, unit: JK, tol: Math.max(rel(s, 0.012), s3(s)) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(T0)} K × ${sig(s)} ÷ 1,000`, v, unit: 'kW', tol: rel(v, 0.02) }],
      ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.02), multi: true, traps: [w1000(v), [m * T0 * up / 1000, 'The hot stream loses entropy as it cools: subtract its loss.'], [m * T0 * (up + dn) / 1000, 'The hot stream loses entropy as it cools: subtract, do not add.'], [2 * v, 'You counted the flow twice. One kilogram of each stream makes the entropy you found, so use the flow of one stream.'], [v * Math.LOG10E, LOG10]],
      hints: ['Same pressure, so ln(p₂/p₁) = 0. The cold kilogram gains cp ln(Tm/Tcold); the hot one loses cp ln(Thot/Tm).', HL + ' Use the flow of one stream: each pair of kilograms is already counted.'], sense: 'The energy adds up exactly, yet about 8 to 110 kJ of possible work goes for each pair of kilograms. Mixing cannot be undone for free.' },
      q => { const U = q(cp * q(ln(Tm / Tb))), D = q(cp * q(ln(Ta / Tm))), U2 = q(cp * q(ln(q(Tm / Tb)))), D2 = q(cp * q(ln(q(Ta / Tm)))), one = cp * ln(q(Tm * Tm / (Ta * Tb))); return [[U, U2], [D, D2], [U - D, U2 - D2, one], [m * T0 * q(U - D) / 1000, m * q(T0 * q(U - D) / 1000), T0 * (q(m * U) - q(m * D)) / 1000, m * T0 * q(one) / 1000]]; });
  }
};

/* brackets first: the player names an open one itself */
S['t2.derive'] = {
  title: 'Rearrange the second-law formulas', unit: 't2', kind: 'formula',
  intro: 'Two moves do most of the work here. A number in front of ln becomes a power inside it: k ln x = ln(x^k). And if two ln are equal, the things inside them are equal: that is how you undo an ln.',
  gen(r, o) {
    const TT = { T1: [280, 320], T2: [350, 700] }, CR = { cp: [900, 1200], R: [280, 300] };
    /* m: the family. The worked example is drawn from the family of the problem that follows it */
    return pv('t2.derive', [
      { m: 'solve', ctx: 'A perfect heat engine takes in heat Qh at temperature Th and gives out heat Qc at temperature Tc. Energy: W = Qh − Qc. Entropy in equals entropy out: Qh/Th = Qc/Tc. Write the work W using Qh, Th and Tc.', ask: 'W =', expr: 'Qh*(1 - Tc/Th)', vars: { Qh: [1000, 9000], Th: [500, 1800], Tc: [220, 310] },
        traps: [['Qh*Tc/Th', 'That is the heat that must leave, Qc. Subtract it from Qh.'], ['Qh*(1 - Th/Tc)', 'Turn the ratio over: the cold temperature goes on top.'], ['Qh*(Th - Tc)', 'Divide the difference by Th.'], ['Qh*(Th - Tc)/Tc', 'Divide by the hot temperature, not the cold one.']],
        hints: ['Find Qc from the entropy line, then put it into the energy line.'], hints1: ['Put this Qc into the energy line, W = Qh − Qc.'],
        work: ['Qc = Qh × Tc/Th, from the entropy line', 'Put it into W = Qh − Qc: W = Qh − Qh × Tc/Th', 'Take Qh outside a bracket: W = Qh(1 − Tc/Th)'], show: 'W = Qh(1 − Tc/Th)' },
      { m: 'power', ctx: 'A gas is squeezed with no losses, and no heat crosses, so its entropy does not change: cp ln(T2/T1) = R ln(p2/p1). Write the exit temperature T2 using T1, p1, p2, R and cp. Use ^ for a power.', ask: 'T₂ =', expr: 'T1*(p2/p1)^(R/cp)', vars: { T1: [280, 320], p1: [90, 110], p2: [150, 900], ...CR },
        traps: [['T1*(p2/p1)^(cp/R)', 'Turn the power over: it is R/cp, less than 1.'], ['T1*p2/p1', 'The pressure ratio needs the power R/cp.'], ['T1*(p1/p2)^(R/cp)', 'Squeezing warms the gas, so use p2/p1, which is above 1.'], ['T1*R*ln(p2/p1)/cp', 'Undo the ln: k ln x is the same as ln(x^k).']],
        hints: ['Divide by cp. Then use k ln x = ln(x^k), so that both sides are a single ln.'], hints1: ['Use k ln x = ln(x^k), so that both sides are a single ln. Then undo it.'],
        work: ['ln(T2/T1) = (R/cp) ln(p2/p1), after dividing both sides by cp', 'The number in front becomes a power: ln(T2/T1) = ln((p2/p1)^(R/cp))', 'Two equal ln have equal insides: T2/T1 = (p2/p1)^(R/cp)', 'Multiply both sides by T1: T₂ = T1 × (p2/p1)^(R/cp)'], show: 'T₂ = T1(p2/p1)^(R/cp)' },
      { m: 'solve', ctx: 'Heat Q flows through a wall from Th to Tc. The hot side loses entropy Q/Th; the cold side gains Q/Tc. Write the entropy made, S, using Q, Th and Tc.', ask: 'S =', expr: 'Q/Tc - Q/Th', vars: { Q: [500, 9000], Th: [350, 900], Tc: [250, 320] },
        traps: [['Q/Th - Q/Tc', 'Order: the gain minus the loss. The entropy made is never below zero.'], ['Q/(Th - Tc)', 'Divide by each temperature on its own, then subtract.'], ['Q/Tc + Q/Th', 'The hot side loses entropy: subtract.'], ['Q/Tc', 'Subtract what the hot side loses.']],
        hints: ['Entropy made = what the cold side gains minus what the hot side loses.'], hints1: ['The entropy made is the gain minus the loss.'],
        work: ['Gain of the cold side: Q/Tc', 'Loss of the hot side: Q/Th', 'Made = gain − loss: S = Q/Tc − Q/Th'], show: 'S = Q/Tc − Q/Th' },
      { m: 'power', ctx: 'Hot gas expands through a perfect turbine. It has no losses and no heat crosses it, so cp ln(T2/T1) = R ln(p2/p1). The gas must leave at T2. Write the inlet temperature T1 it needs, using T2, p1, p2, R and cp.', ask: 'T₁ =', expr: 'T2*(p1/p2)^(R/cp)', vars: { T2: [700, 1000], p1: [500, 900], p2: [100, 400], ...CR },
        traps: [['T2*(p2/p1)^(R/cp)', 'The gas cools as it expands, so T1 is above T2: turn the pressure ratio over.'], ['T2*(p1/p2)^(cp/R)', 'Turn the power over: it is R/cp, less than 1.'], ['T2*p1/p2', 'The pressure ratio needs the power R/cp.']],
        hints: ['Divide by cp, then use k ln x = ln(x^k), so that both sides are a single ln. Then solve for T1.'], hints1: ['Use k ln x = ln(x^k), so that both sides are a single ln. Undo it, then solve for T1.'],
        work: ['ln(T2/T1) = (R/cp) ln(p2/p1), after dividing both sides by cp', 'The number in front becomes a power: ln(T2/T1) = ln((p2/p1)^(R/cp))', 'Two equal ln have equal insides: T2/T1 = (p2/p1)^(R/cp)', 'Turn both sides over: T1/T2 = (p1/p2)^(R/cp)', 'Multiply both sides by T2: T₁ = T2 × (p1/p2)^(R/cp)'], show: 'T₁ = T2(p1/p2)^(R/cp)' },
      { m: 'solve', ctx: 'A perfect engine delivers W = Qh(1 − Tc/Th). An engineer needs work W from heat Qh and the outside air is at Tc. Write the source temperature Th it needs, using W, Qh and Tc.', ask: 'Th =', expr: 'Tc/(1 - W/Qh)', vars: { W: [100, 450], Qh: [600, 1000], Tc: [220, 310] },
        traps: [['Tc*(1 - W/Qh)', 'Divide by the bracket: the source is hotter than the outside.'], ['Tc/(W/Qh - 1)', 'Order inside the bracket: 1 − W/Qh.'], ['Tc*W/Qh', 'First find Tc/Th = 1 − W/Qh, then solve for Th.'], ['Tc/(1 - Qh/W)', 'Work over heat, W/Qh, is the share.']],
        hints: ['Divide by Qh, get Tc/Th alone on one side, then turn both sides over.'], hints1: ['Get Tc/Th alone on one side, then turn both sides over.'],
        work: ['W/Qh = 1 − Tc/Th, after dividing both sides by Qh', 'Add Tc/Th to both sides: W/Qh + Tc/Th = 1', 'Subtract W/Qh from both sides: Tc/Th = 1 − W/Qh', 'Turn both sides over: Th/Tc = 1/(1 − W/Qh)', 'Multiply both sides by Tc: Th = Tc/(1 − W/Qh)'], show: 'Th = Tc/(1 − W/Qh)' },
      { m: 'solve', ctx: 'No heat crosses a compressor’s casing, so the entropy made in each kilogram is its Δs = cp ln(T2/T1) − R ln(p2/p1). The work lost per kilogram is the outside temperature T0 times the entropy made. Write the lost work per kilogram using T0, cp, R, T1, T2, p1 and p2.', ask: 'Lost work =', expr: 'T0*(cp*ln(T2/T1) - R*ln(p2/p1))', vars: { T0: [270, 305], ...CR, ...TT, p1: [90, 110], p2: [130, 200] },
        traps: [['T0*cp*ln(T2/T1) - R*ln(p2/p1)', 'Brackets: T0 multiplies both terms.'], ['T0*(cp*ln(T2/T1) + R*ln(p2/p1))', 'Squeezing takes entropy away: subtract that term.'], ['cp*ln(T2/T1) - R*ln(p2/p1)', 'That is Δs. Multiply it by T0.'], ['T2*(cp*ln(T2/T1) - R*ln(p2/p1))', 'Use the outside temperature T0, not the exit temperature.'], ['T0*(cp*log(T2/T1) - R*log(p2/p1))', LOG10]],
        hints: ['Lost work = T0 × Δs. Put Δs in brackets.'], hints1: ['Put Δs in brackets, because T0 multiplies both of its terms.'],
        work: ['Lost work = T0 × Δs', 'Δs = cp ln(T2/T1) − R ln(p2/p1)', 'Put it in, in brackets: T0(cp ln(T2/T1) − R ln(p2/p1))'], show: 'Lost work = T0(cp ln(T2/T1) − R ln(p2/p1))' },
      { m: 'power', ctx: 'A perfect compressor has no losses and no heat crosses it, so cp ln(T2/T1) = R ln(p2/p1). It may heat the gas from T1 to T2 and no further. Write the pressure p2 it reaches, using p1, T1, T2, cp and R.', ask: 'p₂ =', expr: 'p1*(T2/T1)^(cp/R)', vars: { p1: [90, 110], ...TT, ...CR },
        traps: [['p1*(T2/T1)^(R/cp)', 'Turn the power over: for pressure it is cp/R.'], ['p1*T2/T1', 'The temperature ratio needs the power cp/R.'], ['p1*(T1/T2)^(cp/R)', 'The gas is squeezed, so p2 is above p1: use T2/T1.']],
        hints: ['Divide by R this time, then use k ln x = ln(x^k).'], hints1: ['Use k ln x = ln(x^k), so that both sides are a single ln. Then undo it.'],
        work: ['ln(p2/p1) = (cp/R) ln(T2/T1), after dividing both sides by R', 'The number in front becomes a power: ln(p2/p1) = ln((T2/T1)^(cp/R))', 'Two equal ln have equal insides: p2/p1 = (T2/T1)^(cp/R)', 'Multiply both sides by p1: p₂ = p1 × (T2/T1)^(cp/R)'], show: 'p₂ = p1(T2/T1)^(cp/R)' },
      { m: 'solve', easy: true, ctx: 'A perfect engine: the entropy that comes in with the heat leaves with the waste heat, Qh/Th = Qc/Tc. Write the heat that must leave, Qc, using Qh, Th and Tc.', ask: 'Qc =', expr: 'Qh*Tc/Th', vars: { Qh: [1000, 9000], Th: [500, 1800], Tc: [220, 310] },
        traps: [['Qh*Th/Tc', 'Turn the ratio over: less heat leaves than came in.'], ['Qh/(Th*Tc)', 'Multiply both sides by Tc.'], ['Qh*(1 - Tc/Th)', 'That is the work. The question asks for the heat that leaves.']],
        hints: ['Multiply both sides by Tc.'], hints1: ['On the right, Tc cancels and leaves Qc alone.'],
        work: ['Multiply both sides by Tc: Tc × Qh/Th = Tc × Qc/Tc', 'On the right, Tc cancels: Qc = Qh × Tc/Th'], show: 'Qc = Qh Tc/Th' },
      { m: 'solve', ctx: 'Equal masses of hot gas (T2) and cold gas (T1) mix at the same pressure and end at Tm. One cold kilogram gains cp ln(Tm/T1); one hot kilogram loses cp ln(T2/Tm). Write the entropy S made by this pair of kilograms, using cp, T1, T2 and Tm.', ask: 'S =', expr: 'cp*ln(Tm/T1) - cp*ln(T2/Tm)', vars: { cp: [900, 1200], T1: [280, 400], Tm: [600, 650], T2: [800, 890] },
        traps: [['cp*ln(Tm/T1) + cp*ln(T2/Tm)', 'The hot kilogram loses entropy: subtract.'], ['cp*ln(Tm/T1)', 'Subtract what the hot kilogram loses.'], ['cp*ln(T2/T1)', 'Adding the two terms gives this. The hot kilogram loses entropy: subtract.'], ['cp*ln(T2/Tm) - cp*ln(Tm/T1)', 'Order: the gain minus the loss.'], ['cp*log(Tm/T1) - cp*log(T2/Tm)', LOG10]],
        hints: ['Entropy made = the gain minus the loss.'], hints1: ['The entropy made is the gain minus the loss.'],
        work: ['Gain: cp ln(Tm/T1)', 'Loss: cp ln(T2/Tm)', 'Made = gain − loss: S = cp ln(Tm/T1) − cp ln(T2/Tm)'], show: 'S = cp ln(Tm/T1) − cp ln(T2/Tm)' }
    ], o);
  }
};

/* EXAM DEPTH, optional: one test of a real machine, from the measured values to the lost work. It does not count toward mastery
   (index.html, DEEP). T₀ is given in °C and always far from the inlet temperature, so neither stands in for the other. */
S['t2.exam'] = {
  title: 'Exam question: test of a real machine', unit: 't2', depth: true,
  intro: `Isentropic efficiency compares a real machine with a perfect one between the same two pressures. For a compressor or a fan it is the perfect rise ÷ the real rise, (T₂s − T₁) ÷ (T₂ − T₁). For a turbine it turns over: the real fall ÷ the perfect fall, (T₁ − T₂) ÷ (T₁ − T₂s). It is a ratio of work, and with constant cp the temperature changes give the same ratio. T₂s is the perfect exit temperature. ${KEEP}`,
  gen(r, o) { const k = pv('t2.exam', ['comp', 'turb', 'fan'], o); return clear(() => apart(S['t2.exam'].make(r, k))); },
  make(r, k) {
    const tb = k === 'turb', fan = k === 'fan', c = tb ? CPH : cp, t0 = fan ? span(r, -58, -48, 1) : span(r, 6, 25, 1), T0 = t0 + K0, T1 = tb ? span(r, 900, 970, 5) : fan ? Math.round(T0 * (1 + 0.2 * span(r, 0.78, 0.86, 0.01) ** 2)) : span(r, 320, 345, 1),   // the fan flies at Mach 0.78 to 0.86
      m = fan ? span(r, 200, 600, 10) : 1;
    const pr = tb ? span(r, 1.8, 2.6, 0.05) : fan ? span(r, 1.5, 1.8, 0.01) : span(r, 1.6, 2.4, 0.05), prT = pr.toFixed(2), P = tb ? 1 / pr : pr, ex = RG / c, Ts = T1 * P ** ex, e = tb || fan ? span(r, 0.8, 0.9, 0.001) : span(r, 0.74, 0.87, 0.001);
    const T2 = +(tb ? T1 - (T1 - Ts) * e : T1 + (Ts - T1) / e).toFixed(1), eta = 100 * (tb ? (T1 - T2) / (T1 - Ts) : (Ts - T1) / (T2 - T1)), a = c * ln(T2 / T1), b = RG * ln(P), ds = a - b, w = m * T0 * ds / 1000, unit = fan ? 'kW' : 'kJ/kg', last = fan ? 'Lost power' : 'Lost work, per kilogram';
    const gas = tb ? `For this burnt gas, cp = ${sig(CPH, 5)} ${JK} and R = ${sig(RG, 5)} ${JK}` : airTxt;
    const what = tb ? `Burnt gas from a combustor enters a low-pressure turbine on test at ${sig(T1)} K and leaves at ${T2.toFixed(1)} K. The pressure going in is ${prT} times the pressure coming out.` : fan ? `An aircraft’s fan is tested in flight. It passes ${sig(m)} kg of air every second. The air enters at ${sig(T1)} K and leaves at ${T2.toFixed(1)} K, with ${prT} times the pressure.` : `The second compressor of a factory’s air supply is tested. Air enters at ${sig(T1)} K and leaves at ${T2.toFixed(1)} K, with ${prT} times the pressure.`;
    return fit({ multi: true, ctx: `${what} The air outside is at ${t0 < 0 ? '−' : ''}${Math.abs(t0)} °C. Find how good the machine is, and how much ${fan ? 'power' : 'work'} is lost for good. Ideal gas, constant cp, total values, no heat crosses the casing. ${gas}.`,
      givens: [...(fan ? [['mass flow ṁ', m, 'kg/s']] : []), ['T₁ in', T1, 'K'], ['T₂ out', T2, 'K', T2.toFixed(1)], [tb ? 'p₁ ÷ p₂' : 'p₂ ÷ p₁', pr, '', prT], ['outside air T₀', t0, '°C'], ['cp', c, JK], ['R', RG, JK]],
      steps: [
        { label: 'Perfect exit temperature T₂s', show: `T₁ × (p₂/p₁)^(R/cp) = ${sig(T1)} × ${tb ? `(1 ÷ ${prT})` : prT}^(${sig(RG, 5)} ÷ ${sig(c, 5)})`, v: Ts, unit: 'K', tol: tc(Ts),
          traps: [[T1 * P, 'Raise the pressure ratio to the power R/cp first.'], [T1 * P ** -ex, tb ? 'That is hotter than the gas going in. In a turbine the pressure falls, so p₂ ÷ p₁ is below 1.' : 'That is colder than the air going in. Here the pressure rises, so p₂ ÷ p₁ is above 1.'], ...(tb ? [[T1 * P ** (RG / cp), 'That used the cp of cold air. This gas is hot: use the cp in the question.']] : [])] },
        { label: 'Isentropic efficiency', key: true, show: tb ? `(T₁ − T₂) ÷ (T₁ − T₂s) = (${sig(T1)} − ${T2.toFixed(1)}) ÷ (${sig(T1)} − ${Ts.toFixed(2)}) × 100` : `(T₂s − T₁) ÷ (T₂ − T₁) = (${Ts.toFixed(2)} − ${sig(T1)}) ÷ (${T2.toFixed(1)} − ${sig(T1)}) × 100`, v: eta, unit: '%', tol: rel(eta, 0.01), most: 0.02,
          traps: [[1e4 / eta, tb ? 'That is the compressor’s rule, perfect ÷ real. For a turbine it turns over: the real fall ÷ the perfect fall.' : 'That is the turbine’s rule, with the two rises swapped. For a compressor or a fan: the perfect rise ÷ the real rise.'], [100 * Ts / T2, `That compares the two exit temperatures. Compare the two ${tb ? 'falls' : 'rises'}, each measured from T₁.`], [100 * (tb ? T1 - T2 : Ts - T1) / T2, `That divides by the exit temperature. Divide by the ${tb ? 'perfect fall, T₁ − T₂s' : 'real rise, T₂ − T₁'}.`], [eta / 100, 'That is the share. Multiply by 100 for %.']] },
        { label: 'Entropy made, per kilogram', show: `cp ln(T₂/T₁) − R ln(p₂/p₁) = ${pair(a, b)}`, v: ds, unit: JK, tol: Math.max(rel(ds, 0.015), 0.3), most: 0.03,
          traps: [[a + b, 'The pressure term has the wrong sign. Δs = cp ln(T₂/T₁) − R ln(p₂/p₁), both out over in.'], [a, 'You left out the pressure term.'], [ds * Math.LOG10E, LOG10], ...(tb ? [[cp * ln(T2 / T1) - b, 'That used the cp of cold air. This gas is hot: use the cp in the question.']] : [])] },
        { label: last, key: true, show: `${fan ? `${sig(m)} kg/s × ` : ''}(${t0 < 0 ? '−' : ''}${Math.abs(t0)} + 273.15) K × ${sig(ds)} ÷ 1,000`, v: w, unit, tol: rel(w, 0.02), most: 0.03 }],
      ask: last, ans: w, unit, tol: rel(w, 0.02),
      traps: [[m * t0 * ds / 1000, 'T₀ must be in kelvin: add 273.15.'], [m * T1 * ds / 1000, 'That used the temperature going in. Lost work uses the outside temperature T₀.'], ...[m * c * (T2 - Ts) / 1000, m * T2 * ds / 1000].map(x => [x, `That is close to cp × (T₂ − T₂s), the ${tb ? 'work missing compared with a perfect turbine' : 'extra work compared with a perfect machine'}. T₂ in place of T₀ gives about the same. Part of it could still become work, because the gas leaves hotter. The lost work is T₀ × the entropy made.`]), [m * c * Math.abs(T2 - T1) / 1000, 'That is all the work of the machine. The lost work is T₀ × the entropy made.'], [m * ds, 'Multiply by the outside temperature as well.'], ...(fan ? [[w / m, 'That is for one kilogram. Multiply by the mass flow.'], [m * (K0 - t0) * ds / 1000, `The outside air is below zero: −${-t0} + 273.15.`]] : [])],
      hints: [`T₂s = T₁ × (p₂/p₁)^(R/cp).${tb ? ' Here p₂ ÷ p₁ is 1 ÷ the ratio in the question.' : ''} Then compare the ${tb ? 'falls: real ÷ perfect' : 'rises: perfect ÷ real'}.`, 'No heat crosses, so all of Δs is entropy made: cp ln(T₂/T₁) − R ln(p₂/p₁). Lost work = T₀ × that, with T₀ in kelvin.'],
      sense: `The real machine leaves the ${tb ? 'gas' : 'air'} hotter than the perfect one, so entropy was made. ${SENSE[k]}` },
      q => { const p = [q(P ** q(ex)), q(Math.exp(q(q(ex) * q(ln(P)))))], Z = [...p.map(x => T1 * x), ...(tb ? [T1 / q(pr ** q(ex))] : [])], z = Z.map(q), B = q(RG * q(ln(P)));
        const D = [q(c * q(ln(T2 / T1))) - B, q(c * q(ln(q(T2 / T1)))) - B, ...z.flatMap(x => [c * ln(T2 / x), c * q(ln(T2 / x)), c * q(ln(q(T2 / x)))])], K = [T0, q(T0), q(t0 + 273)];   // the last way: 2s has the entropy of 1 and the pressure of 2
        return [Z, z.map(x => 100 * (tb ? q(T1 - T2) / q(T1 - x) : q(x - T1) / q(T2 - T1))), D, D.map(q).flatMap(d => K.flatMap(t => [m * q(t * d / 1000), q(m * d) * t / 1000]))]; });
  }
};

K.add(S);
})();
