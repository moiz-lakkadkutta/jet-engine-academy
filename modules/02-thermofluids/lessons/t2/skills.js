/* Jet Engine Academy · unit t2 skills (plan v2 §3): the second law and entropy.
   Loaded after the runtime, docs/lessons/player/skills-runtime.js, which documents the problem format and the rules.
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
/* o.first gives the first machine of the list, used for the worked example */
const pv = (key, a, o) => { if (o && o.first) { K.LASTV = key + ':0'; K.LASTN = a.length; return a[0]; } return cycle(key, a); };
const s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tc = v => Math.max(Math.abs(v) * 0.002, s3(v) * 1.001);   // a step: 0.2 %, never tighter than 3 significant figures
const JK = 'J/(kg·K)', round = (v, d) => Math.round(v / d) * d;
const airTxt = `For air, cp = ${sig(cp, 5)} ${JK} and R = ${sig(RG, 5)} ${JK}`;
const LOG10 = 'That used log (base 10). Entropy needs ln, the natural logarithm.';
const CELS = 'That used °C. Entropy needs temperatures in kelvin: add 273.15 first.';

/* the slip of rounding too early. A rounded value sometimes lands on the right answer by chance, so clear() draws the numbers
   again until every named mistake, exact or typed to 3 figures, is outside the tolerance. In a step, off() leaves the trap out then. */
const r2 = v => +v.toPrecision(2), hits = (t, v, tol) => Math.abs(t - v) <= tol || Math.abs(+t.toPrecision(3) - v) <= tol;
const clear = make => { let p; for (let i = 0; i < 200; i++) { p = make(); if (!p.traps.some(([t]) => hits(t, p.ans, p.tol))) break; } return p; };
const off = (t, v, tol, m) => hits(t, v, tol) ? [] : [[t, m]];
const LNR = 'You rounded the logarithm too early. Keep 4 figures until the end.', PWR = `You rounded the power too early. R ÷ cp is ${(RG / cp).toFixed(4)} here: keep all 4 figures.`;

S['t2.ds'] = {
  title: 'Entropy change of a gas', unit: 't2',
  intro: 'Every problem here uses Δs = cp ln(T₂/T₁) − R ln(p₂/p₁), from the Watch. Warming adds entropy and squeezing takes it away; cooling and falling pressure do the opposite. If the temperature stays the same, T₂/T₁ = 1 and ln 1 = 0, so only the pressure term is left. If the pressure stays the same, only the temperature term is left. Turning a ratio over changes the sign: −ln(p₂/p₁) = ln(p₁/p₂).',
  gen(r, o) { const k = pv('t2.ds', ['comp', 'pipeline', 'valve', 'cooler', 'turbine'], o); return clear(() => S['t2.ds'].make(r, k)); },
  make(r, k) {
    if (k === 'valve') {
      const p2 = span(r, 100, 400, 10), p1 = round(p2 * span(r, 1.6, 4.5, 0.05), 10), T = span(r, 285, 310, 1), v = RG * ln(p1 / p2);
      return { ctx: `Compressed air passes a half-closed valve. Its pressure falls from ${sig(p1)} kPa to ${sig(p2)} kPa. No heat or work crosses, so its temperature stays at ${sig(T)} K. By how much does each kilogram’s entropy rise? ${airTxt}.`,
        givens: [['p in', p1, 'kPa'], ['p out', p2, 'kPa'], ['T in and out', T, 'K'], ['R', RG, JK]],
        steps: [{ label: 'Logarithm', show: `ln(p₁ ÷ p₂) = ln(${sig(p1)} ÷ ${sig(p2)})`, v: ln(p1 / p2), unit: '', tol: tc(ln(p1 / p2)), traps: [[Math.log10(p1 / p2), LOG10], ...off(r2(ln(p1 / p2)), ln(p1 / p2), tc(ln(p1 / p2)), LNR)] },
                { label: 'Entropy rise', show: `Δs = R × ln(p₁ ÷ p₂) = ${sig(RG, 5)} × ${sig(ln(p1 / p2))}`, v, unit: JK, tol: rel(v, 0.005) }],
        ask: 'Entropy rise Δs', ans: v, unit: JK, tol: rel(v, 0.005),
        traps: [[RG * Math.log10(p1 / p2), LOG10], [RG * r2(ln(p1 / p2)), LNR], [cp * ln(p1 / p2), 'Pressure goes with R, not cp.'], [RG * p1 / p2, 'Take the natural logarithm of the pressure ratio first.'], [RG * (1 - p2 / p1), 'Use the logarithm of the pressure ratio, not the share of pressure lost.']],
        hints: ['Δs = cp ln(T₂/T₁) − R ln(p₂/p₁). The temperature does not change, so the first term is zero.', 'The pressure falls, so −R ln(p₂/p₁) is a rise: R ln(p₁/p₂).'],
        sense: 'No energy was lost, yet the entropy rose: a rise of roughly 125 to 440 J/(kg·K). Letting pressure fall through a valve always makes entropy.' };
    }
    if (k === 'cooler') {
      const Ta = span(r, 390, 470, 1), Tb = span(r, 300, 330, 1), v = cp * ln(Ta / Tb);
      return { ctx: `Hot air from a compressor flows through a water cooler. It cools from ${sig(Ta)} K to ${sig(Tb)} K, and its pressure barely changes: ignore that change. By how much does each kilogram’s entropy fall? cp = ${sig(cp, 5)} ${JK}.`,
        givens: [['in', Ta, 'K'], ['out', Tb, 'K'], ['cp', cp, JK]],
        steps: [{ label: 'Logarithm', show: `ln(T in ÷ T out) = ln(${sig(Ta)} ÷ ${sig(Tb)})`, v: ln(Ta / Tb), unit: '', tol: tc(ln(Ta / Tb)), traps: [[Math.log10(Ta / Tb), LOG10], ...off(r2(ln(Ta / Tb)), ln(Ta / Tb), tc(ln(Ta / Tb)), LNR)] },
                { label: 'Entropy fall', show: `cp × ln(T in ÷ T out) = ${sig(cp, 5)} × ${sig(ln(Ta / Tb))}`, v, unit: JK, tol: rel(v, 0.005) }],
        ask: 'Entropy fall', ans: v, unit: JK, tol: rel(v, 0.005),
        traps: [[cp * Math.log10(Ta / Tb), LOG10], [cp * r2(ln(Ta / Tb)), LNR], [cp * (Ta - Tb), 'That is the heat given up, in J/kg. For entropy, take cp × ln of the temperature ratio.'], [cp * (Ta - Tb) / Ta, 'The temperature changes on the way: dividing by the inlet temperature alone is too small. Use the logarithm.'], [cp * (Ta - Tb) / Tb, 'The temperature changes on the way: dividing by the outlet temperature alone is too big. Use the logarithm.'], [RG * ln(Ta / Tb), 'Temperature goes with cp, not R.']],
        hints: ['Δs = cp ln(T₂/T₁) − R ln(p₂/p₁). The pressure hardly changes, so only the first term counts.', 'The question asks for the size of the fall: cp × ln(T in ÷ T out).'],
        sense: 'The air’s entropy falls by about 160 to 460 J/(kg·K). That breaks no law: the water takes the same heat at a lower temperature, so it gains more than the air loses.' };
    }
    const hot = k === 'turbine', gas = k === 'pipeline';
    const c = hot ? CPH : gas ? span(r, 2150, 2300, 10) : cp, Rg = gas ? span(r, 470, 510, 5) : RG;
    let Ta, Tb, pr, ctx, sense;
    if (hot) { Ta = span(r, 1250, 1500, 5); pr = span(r, 2.6, 4.4, 0.1); Tb = round(Ta - span(r, 0.84, 0.89, 0.01) * Ta * (1 - pr ** (-Rg / c)), 1);
      ctx = `Hot gas expands through a turbine. It enters at ${sig(Ta)} K and leaves at ${sig(Tb)} K, and its pressure falls to 1/${pr.toFixed(1)} of the inlet value. For this gas, cp = ${sig(c)} ${JK} and R = ${sig(Rg, 5)} ${JK}. By how much does each kilogram’s entropy rise?`;
      sense = 'A good turbine makes about 25 to 85 J/(kg·K). A perfect one would make none.'; }
    else { Ta = gas ? span(r, 283, 303, 1) : span(r, 286, 300, 1); pr = gas ? span(r, 1.5, 2.2, 0.05) : span(r, 2.4, 4.2, 0.1); Tb = round(Ta + Ta * (pr ** (Rg / c) - 1) / span(r, 0.7, 0.8, 0.01), 1);
      ctx = gas ? `A pipeline compressor takes in natural gas at ${sig(Ta)} K and delivers it at ${sig(Tb)} K, with ${pr.toFixed(2)} times the pressure. For this gas, cp = ${sig(c)} ${JK} and R = ${sig(Rg)} ${JK}. No heat crosses the casing. By how much does each kilogram’s entropy rise?`
        : `A factory’s air compressor takes in air at ${sig(Ta)} K and delivers it at ${sig(Tb)} K, with ${pr.toFixed(1)} times the pressure. No heat crosses its casing. By how much does each kilogram’s entropy rise? ${airTxt}.`;
      sense = gas ? 'A lossy pipeline compressor makes about 35 to 170 J/(kg·K). A perfect one would make none.' : 'A lossy air compressor makes about 45 to 160 J/(kg·K). A perfect one would make none.'; }
    const a = c * Math.abs(ln(Tb / Ta)), b = Rg * ln(pr), v = hot ? b - a : a - b;
    const st1 = { label: hot ? 'Cooling takes away' : 'Warming adds', show: `cp × ln(${hot ? `${sig(Ta)} ÷ ${sig(Tb)}` : `${sig(Tb)} ÷ ${sig(Ta)}`}) = ${sig(c, 5)} × ${sig(Math.abs(ln(Tb / Ta)))}`, v: a, unit: JK, tol: tc(a), traps: [[c * Math.abs(Math.log10(Tb / Ta)), LOG10], ...off(c * r2(Math.abs(ln(Tb / Ta))), a, tc(a), LNR)] };
    const st2 = { label: hot ? 'Falling pressure adds' : 'Squeezing takes away', show: `R × ln(${pr.toFixed(gas ? 2 : 1)}) = ${sig(Rg, 5)} × ${sig(ln(pr))}`, v: b, unit: JK, tol: tc(b), traps: [[Rg * Math.log10(pr), LOG10], ...off(Rg * r2(ln(pr)), b, tc(b), LNR), [c * ln(pr), 'Pressure goes with R, not cp.']] };
    return { ctx, givens: [['T₁ in', Ta, 'K'], ['T₂ out', Tb, 'K'], [hot ? 'p₁ ÷ p₂' : 'p₂ ÷ p₁', pr, '', pr.toFixed(gas ? 2 : 1)], ['cp', c, JK], ['R', Rg, JK]],
      steps: [st1, st2, { label: 'Entropy rise', show: hot ? `${sig(b, 5)} − ${sig(a, 5)}` : `${sig(a, 5)} − ${sig(b, 5)}`, v, unit: JK, tol: Math.max(rel(v, 0.015), 0.6) }],
      ask: 'Entropy rise Δs', ans: v, unit: JK, tol: Math.max(rel(v, 0.015), 0.6), multi: true,
      traps: [[a + b, hot ? 'You added the two. Cooling takes entropy away, so subtract that term.' : 'You added the two. Squeezing takes entropy away, so subtract that term.'], [hot ? b : a, hot ? 'You left out the cooling, which takes entropy away.' : 'You left out the squeezing, which takes entropy away.'], [v * Math.LOG10E, LOG10], [(hot ? -1 : 1) * (c * r2(Math.abs(ln(Tb / Ta))) - Rg * r2(ln(pr))), 'You rounded the logarithms too early. Keep 4 figures in each ln: the answer is a small difference of two large numbers.'], ...(gas ? [[cp * Math.abs(ln(Tb / Ta)) - RG * ln(pr), 'That used air’s cp and R. This gas has its own, given in the problem.']] : [])],
      hints: ['Δs = cp ln(T₂/T₁) − R ln(p₂/p₁), with temperatures in kelvin.', hot ? 'The gas cools, so the temperature term is a fall. The pressure falls, so the pressure term is a rise. Subtract the fall from the rise.' : 'Work out each term to 4 figures, then subtract: the answer is a small difference of two large numbers.'], sense };
  },
  verify: p => { const G = Object.fromEntries(p.givens.map(g => [g[0], g[1]]));
    if ('p in' in G) return -G.R * Math.log(G['p out'] / G['p in']); if ('in' in G) return -G.cp * Math.log(G.out / G.in);
    return G.cp * Math.log(G['T₂ out'] / G['T₁ in']) - G.R * Math.log('p₂ ÷ p₁' in G ? G['p₂ ÷ p₁'] : 1 / G['p₁ ÷ p₂']); }
};

S['t2.perfect'] = {
  title: 'Exit temperature of a perfect machine', unit: 't2',
  intro: 'A perfect machine makes no entropy, so T₂ = T₁ × (p₂/p₁)^(R/cp), from the Watch. Work out the pressure ratio, raise it to the power R/cp, then multiply by T₁ in kelvin. It works both ways. Squeezing: p₂/p₁ is above 1 and the gas warms. Expanding: p₂/p₁ is below 1 and the gas cools, which is the same as dividing T₁ by (p₁/p₂)^(R/cp).',
  gen(r, o) { const k = pv('t2.perfect', ['comp', 'turbo', 'turbine', 'nozzle', 'real'], o); return clear(() => S['t2.perfect'].make(r, k)); },
  make(r, k) {
    const x = RG / cp;
    if (k === 'turbine') {
      const Ta = span(r, 1200, 1600, 5), pr = span(r, 2.4, 5, 0.1), xh = RG / CPH, q = pr ** xh, T = Ta / q;
      return { ctx: `Hot gas enters a turbine at ${sig(Ta)} K. Its pressure falls to 1/${pr.toFixed(1)} of the inlet value. For this gas, cp = ${sig(CPH)} ${JK} and R = ${sig(RG, 5)} ${JK}. At what temperature would the gas leave a perfect turbine, one that makes no entropy?`,
        givens: [['T₁ in', Ta, 'K'], ['p₁ ÷ p₂', pr, '', pr.toFixed(1)], ['cp', CPH, JK], ['R', RG, JK]],
        steps: [{ label: 'Temperature ratio', show: `T₁ ÷ T₂ = ${pr.toFixed(1)}^(R ÷ cp) = ${pr.toFixed(1)}^${xh.toFixed(4)}`, v: q, unit: '', tol: tc(q), traps: [[pr ** x, 'That used cold air’s cp in the power. Use the hot-gas cp given.']] }, { label: 'Exit temperature', show: `${sig(Ta)} K ÷ ${sig(q)}`, v: T, unit: 'K', tol: tc(T) }],
        ask: 'Exit temperature', ans: T, unit: 'K', tol: rel(T, 0.004),
        traps: [[Ta * q, 'The gas expands and does work, so it cools: divide by the ratio.'], [Ta / pr, 'The temperature does not fall as much as the pressure: use the power R ÷ cp.'], [Ta / pr ** x, 'That used cold air’s cp in the power. Use the hot-gas cp given.'], [Ta - T, 'That is the fall. The question asks for the temperature at the exit.']],
        hints: ['No entropy made: cp ln(T₂/T₁) = R ln(p₂/p₁).', 'So T₂ = T₁ × (p₂/p₁)^(R/cp). Here p₂/p₁ is less than 1.'], sense: 'The gas leaves at roughly 800 to 1,290 K. A real turbine’s gas leaves hotter than this: it takes out less work.' };
    }
    if (k === 'nozzle') {
      const Ta = span(r, 310, 350, 1), pr = span(r, 1.35, 1.85, 0.01), q = pr ** x, T = Ta / q;
      return { ctx: `Air enters a fan nozzle slowly, at ${sig(Ta)} K, with ${pr.toFixed(2)} times the pressure outside. It speeds up, making no entropy, until its pressure equals the outside pressure. What is its temperature then? ${airTxt}.`,
        givens: [['T₁ in', Ta, 'K'], ['p₁ ÷ p₂', pr, '', pr.toFixed(2)], ['cp', cp, JK], ['R', RG, JK]],
        steps: [{ label: 'Temperature ratio', show: `T₁ ÷ T₂ = ${pr.toFixed(2)}^(R ÷ cp) = ${pr.toFixed(2)}^${x.toFixed(4)}`, v: q, unit: '', tol: tc(q), traps: [...off(pr ** 0.3, q, tc(q), PWR), ...off(pr ** r2(x), q, tc(q), PWR)] }, { label: 'Exit temperature', show: `${sig(Ta)} K ÷ ${sig(q)}`, v: T, unit: 'K', tol: tc(T) }],
        ask: 'Exit temperature', ans: T, unit: 'K', tol: rel(T, 0.004),
        traps: [[Ta * q, 'The air expands, so it cools: divide by the ratio.'], [Ta / pr, 'The temperature does not fall as much as the pressure: use the power R ÷ cp.'], [Ta - T, 'That is the fall. The question asks for the temperature at the exit.'], [Ta / pr ** 0.3, PWR], [Ta / pr ** (RG / (cp - RG)), 'That power used cv. For a flowing gas it is R ÷ cp.']],
        hints: ['No entropy made: cp ln(T₂/T₁) = R ln(p₂/p₁).', 'So T₂ = T₁ × (p₂/p₁)^(R/cp). Here p₂/p₁ is less than 1.'], sense: 'The air leaves at about 255 to 325 K. The enthalpy it gave up is now speed.' };
    }
    if (k === 'turbo') {
      const Tc = span(r, 12, 35, 1), p1 = span(r, 96, 102, 1), p2 = span(r, 160, 260, 5), q = (p2 / p1) ** x, T = (Tc + K0) * q - K0;
      return { ctx: `A car’s turbocharger takes in air at ${sig(Tc)} °C and ${sig(p1)} kPa and delivers it at ${sig(p2)} kPa. At what temperature, in °C, would the air leave a perfect compressor, one that makes no entropy? ${airTxt}.`,
        givens: [['in', Tc, '°C'], ['p₁', p1, 'kPa'], ['p₂', p2, 'kPa'], ['cp', cp, JK], ['R', RG, JK]],
        steps: [{ label: 'Inlet in kelvin', show: `${sig(Tc)} °C + 273.15`, v: Tc + K0, unit: 'K', tol: 0.51, traps: [[Tc, CELS]] }, { label: 'Temperature ratio', show: `(${sig(p2)} ÷ ${sig(p1)})^(R ÷ cp) = ${sig(p2 / p1)}^${x.toFixed(4)}`, v: q, unit: '', tol: tc(q), traps: [...off((p2 / p1) ** 0.3, q, tc(q), PWR), ...off((p2 / p1) ** r2(x), q, tc(q), PWR)] }, { label: 'Exit temperature', show: `${sig(Tc + K0, 5)} K × ${sig(q)} − 273.15`, v: T, unit: '°C', tol: 1 }],
        ask: 'Exit temperature', ans: T, unit: '°C', tol: 1, multi: true,
        traps: [[Tc * q, CELS], [T + K0, 'That is in kelvin. The question asks for °C.'], [T - Tc, 'That is the rise. Add it to the inlet temperature.'], [(Tc + K0) * (p2 / p1) ** 0.3 - K0, PWR], [(Tc + K0) * (p2 / p1) ** (RG / (cp - RG)) - K0, 'That power used cv. For a flowing gas it is R ÷ cp.']],
        hints: ['No entropy made: cp ln(T₂/T₁) = R ln(p₂/p₁), so T₂ = T₁ × (p₂/p₁)^(R/cp).', 'The ratio works only with kelvin: convert, multiply, convert back.'], sense: 'A perfect turbocharger’s air leaves at about 50 to 135 °C. A real one’s is hotter.' };
    }
    const real = k === 'real', Ta = span(r, 284, 302, 1), pr = real ? span(r, 3, 8, 0.1) : span(r, 2, 15, 0.1), q = pr ** x, Tp = Ta * q;
    if (real) {
      const T2 = round(Ta + (Tp - Ta) / span(r, 0.74, 0.85, 0.01), 1), v = T2 - Tp;
      return { ctx: `A compressor takes in air at ${sig(Ta)} K and raises its pressure ${pr.toFixed(1)} times. The air leaves at ${sig(T2)} K. How many degrees hotter is that than from a perfect compressor with the same pressure rise? ${airTxt}.`,
        givens: [['T₁ in', Ta, 'K'], ['T₂ out, measured', T2, 'K'], ['p₂ ÷ p₁', pr, '', pr.toFixed(1)], ['cp', cp, JK], ['R', RG, JK]],
        steps: [{ label: 'Temperature ratio', show: `${pr.toFixed(1)}^(R ÷ cp) = ${pr.toFixed(1)}^${x.toFixed(4)}`, v: q, unit: '', tol: 6e-4, tol4: true, traps: [...off(pr ** 0.3, q, 6e-4, PWR), ...off(pr ** r2(x), q, 6e-4, PWR), [pr ** (RG / (cp - RG)), 'That power used cv. For a flowing gas it is R ÷ cp.']] }, { label: 'Perfect exit', show: `${sig(Ta)} K × ${q.toFixed(4)}`, v: Tp, unit: 'K', tol: 0.6 }, { label: 'Extra degrees', show: `${sig(T2, 5)} − ${sig(Tp, 5)}`, v, unit: 'K', tol: Math.max(0.7, rel(v, 0.015)) }],
        ask: 'Extra temperature', ans: v, unit: 'K', tol: Math.max(0.7, rel(v, 0.015)), multi: true,
        traps: [[Tp, 'That is the perfect exit temperature. Subtract it from the measured one.'], [T2 - Ta * pr ** 0.3, PWR], [T2 - Ta, 'That is the whole rise. A perfect compressor heats the air too: compare the two exits.'], [Tp - Ta, 'That is the perfect rise. Compare the two exit temperatures.']],
        hints: ['First find the perfect exit: T₂ = T₁ × (p₂/p₁)^(R/cp).', 'Then subtract it from the measured exit temperature.'], sense: 'The extra is about 15 to 95 K. That warmth is the sign of entropy made inside.' };
    }
    return { ctx: `An aircraft engine’s compressor takes in air at ${sig(Ta)} K and raises its pressure ${pr.toFixed(1)} times. At what temperature would the air leave if the compressor were perfect, making no entropy? ${airTxt}.`,
      givens: [['T₁ in', Ta, 'K'], ['p₂ ÷ p₁', pr, '', pr.toFixed(1)], ['cp', cp, JK], ['R', RG, JK]],
      steps: [{ label: 'Temperature ratio', show: `T₂ ÷ T₁ = ${pr.toFixed(1)}^(R ÷ cp) = ${pr.toFixed(1)}^${x.toFixed(4)}`, v: q, unit: '', tol: tc(q), traps: [...off(pr ** 0.3, q, tc(q), PWR), ...off(pr ** r2(x), q, tc(q), PWR)] }, { label: 'Exit temperature', show: `${sig(Ta)} K × ${sig(q)}`, v: Tp, unit: 'K', tol: tc(Tp) }],
      ask: 'Exit temperature', ans: Tp, unit: 'K', tol: rel(Tp, 0.004),
      traps: [[Ta * pr, 'The temperature does not rise as much as the pressure: use the power R ÷ cp.'], [Ta * pr ** 0.3, PWR], [Ta / q, 'Squeezing warms the air: multiply by the ratio.'], [Tp - Ta, 'That is the rise. The question asks for the temperature at the exit.'], [Ta * pr ** (RG / (cp - RG)), 'That power used cv. For a flowing gas it is R ÷ cp.'], [Tp - K0, 'That is in °C. The question asks for kelvin.']],
      hints: ['No entropy made: cp ln(T₂/T₁) = R ln(p₂/p₁).', 'So T₂ = T₁ × (p₂/p₁)^(R/cp), with R/cp close to 2/7.'], sense: 'The air leaves at about 340 to 660 K, warmer even with no losses. A real compressor’s air leaves hotter still.' };
  }
};

S['t2.heat'] = {
  title: 'Entropy made when heat flows from hot to cold', unit: 't2',
  gen(r, o) {
    const k = pv('t2.heat', ['wall', 'casing', 'oil', 'pipe'], o);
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
    const h = C ? Th + K0 : Th, c = C ? Tc + K0 : Tc, a = Q / h, b = Q / c, v = b - a, u = C ? '°C' : 'K';
    const traps = [[b, 'That is what the cold side gains. Subtract what the hot side loses.'], [a + b, 'The hot side loses entropy: subtract, do not add.'], [Q / (h - c), 'Divide the heat by each temperature on its own, then subtract. Do not divide by the difference.'], [Q * (h - c) / (h * h), 'Check the two divisions: heat over the cold temperature, minus heat over the hot one.']];
    if (C) traps.push([Q / Tc - Q / Th, CELS]);
    if (Qu === 'kW') traps.push([v / 1000, 'The heat was in kW: × 1,000 for watts, so the answer comes out in W/K.']);
    return { ctx, givens: [['heat flow', Qs, Qu], ['hot side', Th, u], ['cold side', Tc, u]],
      steps: [{ label: 'Hot side loses', show: `${sig(Q)} W ÷ ${sig(h, 5)} K`, v: a, unit: 'W/K', tol: tc(a), ...(C ? { traps: [[Q / Th, CELS]] } : {}) }, { label: 'Cold side gains', show: `${sig(Q)} W ÷ ${sig(c, 5)} K`, v: b, unit: 'W/K', tol: tc(b), ...(C ? { traps: [[Q / Tc, CELS]] } : {}) }, { label: 'Entropy made', show: `${sig(b, 5)} − ${sig(a, 5)}`, v, unit: 'W/K', tol: rel(v, 0.02) }],
      ask: 'Entropy made', ans: v, unit: 'W/K', tol: rel(v, 0.02), multi: true, traps,
      hints: ['Entropy moved = heat ÷ temperature, in kelvin. The hot side loses Q ÷ Th; the cold side gains Q ÷ Tc.', 'The entropy made is the gain minus the loss. Keep 4 figures until you subtract.'], sense };
  },
  verify: p => { const [q, h, c] = p.givens, k = x => x[2] === '°C' ? x[1] + 273.15 : x[1], W = q[2] === 'kW' ? q[1] * 1000 : q[1]; return W * (k(h) - k(c)) / (k(h) * k(c)); }
};

S['t2.ceiling'] = {
  title: 'The heat-engine ceiling', unit: 't2',
  gen(r, o) {
    const k = pv('t2.ceiling', ['jet', 'steam', 'geo', 'waste', 'claim'], o);
    const H1 = 'The entropy that comes in with the heat must leave with the waste heat: Qh/Th = Qc/Tc at best.', H2 = 'So the least heat that must leave is the share Tc/Th, and the most work is the share 1 − Tc/Th. Use kelvin.';
    if (k === 'geo') {
      const h = span(r, 120, 210, 1), c = span(r, 5, 28, 1), v = 100 * (1 - (c + K0) / (h + K0));
      return { ctx: `A geothermal power plant takes heat from hot water at ${sig(h)} °C and gives its waste heat to air at ${sig(c)} °C. At best, what percentage of the heat could become work?`,
        givens: [['hot', h, '°C'], ['cold', c, '°C']],
        steps: [{ label: 'Share that must leave', show: `Tc ÷ Th = ${sig(c + K0, 5)} K ÷ ${sig(h + K0, 5)} K, in %`, v: 100 - v, unit: '%', tol: tc(100 - v), traps: [[100 * c / h, CELS]] }, { label: 'Most work', show: `100 − ${sig(100 - v)}`, v, unit: '%', tol: rel(v, 0.01) }],
        ask: 'Most work, as a share of the heat', ans: v, unit: '%', tol: rel(v, 0.01), traps: [[100 * (1 - c / h), CELS], [100 - v, 'That is the share that must leave. The rest can become work.'], [100 * (h - c) / (c + K0), 'Divide the difference by the hot temperature, not the cold one.'], [v / 100, 'The question asks for a percentage: × 100.']],
        hints: [H1, H2], sense: 'About 23 to 43 %. A real plant wins less, because every part of it makes entropy.' };
    }
    if (k === 'claim') {
      let Th = span(r, 420, 900, 5); const Tc = span(r, 280, 310, 1); if (Math.abs(Th / Tc - 2) < 0.12) Th += 80;   /* near 50 % the two shares look the same */
      const c = 1 - Tc / Th, over = r() < 0.5, Q = span(r, 20, 90, 1), W = round(Q * c * (over ? span(r, 1.12, 1.35, 0.01) : span(r, 0.55, 0.85, 0.01)), 0.1), v = 100 * c;
      return { ctx: `An inventor claims an engine that takes ${sig(Q)} kW of heat from a source at ${sig(Th)} K, gives its waste heat to air at ${sig(Tc)} K, and delivers ${sig(W)} kW of work. What is the ceiling for any heat engine between these temperatures, in percent of the heat?`,
        givens: [['heat in', Q, 'kW'], ['claimed work', W, 'kW'], ['hot', Th, 'K'], ['cold', Tc, 'K']],
        steps: [{ label: 'Share claimed', show: `${sig(W)} ÷ ${sig(Q)}, in %`, v: 100 * W / Q, unit: '%', tol: tc(100 * W / Q) }, { label: 'Ceiling', show: `1 − ${sig(Tc)} ÷ ${sig(Th)}, in %`, v, unit: '%', tol: rel(v, 0.01) }],
        ask: 'Ceiling', ans: v, unit: '%', tol: rel(v, 0.01), traps: [[100 - v, 'That is the share that must leave as heat. The rest can become work.'], [100 * W / Q, 'That is what the inventor claims. The ceiling comes from the two temperatures.'], [100 * (Th / Tc - 1), 'Divide the difference by the hot temperature, not the cold one.'], [v / 100, 'The question asks for a percentage: × 100.']],
        judge: { q: 'Can the claim be true?', choices: ['The second law allows it: the claim is below the ceiling', 'It cannot be true: the claim is above the ceiling'], ans: W / Q < c ? 0 : 1, hint: 'Compare the share claimed (work ÷ heat) with the ceiling you found.' },
        hints: [H1, H2], sense: 'About 26 to 69 %. The energy books can balance and the claim can still be impossible: check both laws.' };
    }
    if (k === 'waste') {
      const Q = span(r, 100, 300, 1), h = span(r, 350, 500, 5), c = span(r, 10, 35, 1), th = h + K0, tk = c + K0, v = Q * tk / th;
      return { ctx: `A truck’s exhaust supplies ${sig(Q)} kW of heat at ${sig(h)} °C to a small second engine, which gives its waste heat to the air at ${sig(c)} °C. What is the least heat the second engine must throw away?`,
        givens: [['heat in', Q, 'kW'], ['hot', h, '°C'], ['cold', c, '°C']],
        steps: [{ label: 'Share that must leave', show: `Tc ÷ Th = ${sig(tk, 5)} K ÷ ${sig(th, 5)} K`, v: tk / th, unit: '', tol: tc(tk / th), traps: [[c / h, CELS]] }, { label: 'Least heat out', show: `${sig(Q)} kW × ${sig(tk / th)}`, v, unit: 'kW', tol: rel(v, 0.006) }],
        ask: 'Least heat out', ans: v, unit: 'kW', tol: rel(v, 0.006), traps: [[Q * c / h, CELS], [Q - v, 'That is the most work. The question asks for the heat that must leave.'], [Q * th / tk, 'Turn the ratio over: the share that must leave is cold ÷ hot, less than 1.']],
        hints: [H1, H2], sense: 'Between a third and a half of the heat must go, about 36 to 150 kW, even from a perfect engine.' };
    }
    const steam = k === 'steam', Q = steam ? span(r, 800, 2500, 10) : span(r, 20, 60, 0.5), h = steam ? span(r, 500, 620, 5) : span(r, 1400, 1700, 5), c = steam ? span(r, 15, 38, 1) : span(r, 217, 288, 1), th = steam ? h + K0 : h, tk = steam ? c + K0 : c, share = 1 - tk / th, v = Q * share, u = steam ? '°C' : 'K';
    return { ctx: steam ? `A steam power station takes in ${sig(Q)} MW of heat, with steam at ${sig(h)} °C, and gives its waste heat to a river at ${sig(c)} °C. What is the most work it could deliver?` : `A jet engine burns fuel worth ${sig(Q)} MW. The mixed gas enters its turbine at ${sig(h)} K: take that as the hot side. The air outside is at ${sig(c)} K. What is the most work the second law allows from that heat?`,
      givens: [['heat in', Q, 'MW'], [steam ? 'hot' : 'gas entering the turbine', h, u], ['cold', c, u]],
      steps: [{ label: 'Ceiling', show: `1 − Tc ÷ Th = 1 − ${sig(tk, 5)} ÷ ${sig(th, 5)}`, v: share, unit: '', tol: tc(share), traps: [...(steam ? [[1 - c / h, CELS]] : []), [tk / th, 'That is the share that must leave. Subtract it from 1.']] }, { label: 'Most work', show: `${sig(Q)} MW × ${sig(share)}`, v, unit: 'MW', tol: rel(v, 0.006) }],
      ask: 'Most work', ans: v, unit: 'MW', tol: rel(v, 0.006),
      traps: [[Q - v, 'That is the least heat that must leave. The rest can become work.'], ...(steam ? [[Q * (1 - c / h), CELS]] : []), [Q * tk / (th - tk), 'Turn it round: the share is (Th − Tc) ÷ Th.']],
      hints: [H1, H2], sense: steam ? 'The ceiling is about 60 to 68 % of the heat. One of the best real ones turns 46 % of its fuel’s energy into electricity.' : 'The ceiling is about 79 to 87 % of the heat. Real engines stay far below: most of their heat goes into cooler gas, and every part makes entropy.' };
  }
};

S['t2.lost'] = {
  title: 'Lost work from the entropy made', unit: 't2',
  intro: 'Lost work = outside temperature × entropy made, from the Watch. So first find the entropy made: add up what every part gains, and take away what every part loses. Heat Q crossing at temperature T carries Q ÷ T. A gas at steady pressure changes by cp ln(T₂/T₁), and a gas at steady temperature by R ln(p₁/p₂). When two streams mix, the cold one gains and the hot one loses: follow one kilogram of each.',
  gen(r, o) {
    const k = pv('t2.lost', ['comp', 'valve', 'exchanger', 'mix'], o);
    const T0 = span(r, 278, 303, 1), HL = 'Lost work = outside temperature × entropy made, T₀ × S.';
    const w1000 = v => [v * 1000, 'That is in watts. Divide by 1,000 for kW.'];
    if (k === 'comp') {
      const m = span(r, 2, 60, 0.5), ds = span(r, 25, 90, 0.5), wk = T0 * ds / 1000, v = m * wk;
      return { ctx: `A compressor passes ${sig(m)} kg of air every second, and its losses raise each kilogram’s entropy by ${sig(ds)} ${JK}. The air outside is at ${sig(T0)} K. How much power is lost for good?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['entropy made Δs', ds, JK], ['outside air T₀', T0, 'K']],
        steps: [{ label: 'Lost per kilogram', show: `T₀ × Δs = ${sig(T0)} K × ${sig(ds)} ${JK} ÷ 1,000 J/kJ`, v: wk, unit: 'kJ/kg', tol: tc(wk) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(wk)} kJ/kg`, v, unit: 'kW', tol: rel(v, 0.006) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.006), traps: [w1000(v), [wk, 'That is for one kilogram. Multiply by the mass flow.'], [m * ds, 'Multiply by the outside temperature as well.'], [m * ds * (T0 - K0) / 1000, 'T₀ must be in kelvin.'], [m * ds / T0, 'Multiply by the outside temperature, do not divide.']],
        hints: [HL, 'Per kilogram: T₀ × Δs in J/kg. Then × the mass flow, and ÷ 1,000 for kW.'], sense: 'About 7 to 27 kJ for each kilogram: the energy is still in the air, as warmth, but this much can never be work again.' };
    }
    if (k === 'valve') {
      const m = span(r, 0.5, 6, 0.1), p2 = span(r, 100, 300, 10), p1 = round(p2 * span(r, 1.8, 4, 0.1), 10), l = ln(p1 / p2), ds = RG * l, v = m * T0 * ds / 1000;
      return { ctx: `A factory lets ${sig(m)} kg/s of compressed air fall from ${sig(p1)} kPa to ${sig(p2)} kPa through a valve. The air’s temperature does not change. Outside it is ${sig(T0)} K. For air, R = ${sig(RG, 5)} ${JK}. How much power could have been taken from this air, and is lost?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['p in', p1, 'kPa'], ['p out', p2, 'kPa'], ['outside air T₀', T0, 'K'], ['R', RG, JK]],
        steps: [{ label: 'Entropy made per kg', show: `R × ln(${sig(p1)} ÷ ${sig(p2)})`, v: ds, unit: JK, tol: tc(ds), traps: [[RG * Math.log10(p1 / p2), LOG10]] }, { label: 'Lost per kilogram', show: `${sig(T0)} K × ${sig(ds)} ÷ 1,000`, v: T0 * ds / 1000, unit: 'kJ/kg', tol: tc(T0 * ds / 1000) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(T0 * ds / 1000)} kJ/kg`, v, unit: 'kW', tol: rel(v, 0.008) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.008), multi: true, traps: [w1000(v), [v * Math.LOG10E, LOG10], [T0 * ds / 1000, 'That is for one kilogram. Multiply by the mass flow.'], [m * ds, 'Multiply by the outside temperature as well.']],
        hints: ['Same temperature in and out, so the entropy made is Δs = R ln(p₁/p₂).', HL + ' Here S is ṁ × Δs.'], sense: 'About 48 to 122 kJ for each kilogram. A small turbine in place of the valve could win part of it.' };
    }
    if (k === 'exchanger') {
      const Q = span(r, 100, 900, 10), Th = span(r, 480, 800, 5), Tc = span(r, 320, 420, 5), a = Q * 1000 / Th, b = Q * 1000 / Tc, s = b - a, v = T0 * s / 1000;
      return { ctx: `A heat exchanger passes ${sig(Q)} kW from exhaust gas at about ${sig(Th)} K to water at about ${sig(Tc)} K. Treat both as steady. The air outside is at ${sig(T0)} K. All the heat arrives, but how much power that could have been work is lost?`,
        givens: [['heat flow', Q, 'kW'], ['hot side', Th, 'K'], ['cold side', Tc, 'K'], ['outside air T₀', T0, 'K']],
        steps: [{ label: 'Hot side loses', show: `${sig(Q * 1000)} W ÷ ${sig(Th)} K`, v: a, unit: 'W/K', tol: tc(a) }, { label: 'Cold side gains', show: `${sig(Q * 1000)} W ÷ ${sig(Tc)} K`, v: b, unit: 'W/K', tol: tc(b) }, { label: 'Entropy made', show: `${sig(b, 5)} − ${sig(a, 5)}`, v: s, unit: 'W/K', tol: Math.max(rel(s, 0.01), s3(s)) }, { label: 'Lost power', show: `${sig(T0)} K × ${sig(s)} W/K ÷ 1,000`, v, unit: 'kW', tol: rel(v, 0.015) }],
        ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.015), multi: true, traps: [w1000(v), [Q * (1 - Tc / Th), 'That used the water’s temperature as the outside. Multiply the entropy made by the outside temperature T₀.'], [T0 * b / 1000, 'That is only the cold side’s gain. Subtract what the hot side loses.'], [T0 * (a + b) / 1000, 'The hot side loses entropy: subtract, do not add.']],
        hints: ['Entropy made = Q ÷ (cold side) − Q ÷ (hot side), with Q in watts.', HL], sense: 'About 10 to 60 % of the heat flow. No energy is missing: the heat has only moved somewhere cooler, where it can do less.' };
    }
    const m = span(r, 1, 12, 0.5), Ta = span(r, 700, 1100, 10), Tb = span(r, 320, 500, 10), Tm = (Ta + Tb) / 2, up = cp * ln(Tm / Tb), dn = cp * ln(Ta / Tm), s = up - dn, v = m * T0 * s / 1000;
    return { ctx: `Two equal streams of air, ${sig(m)} kg/s each, mix in a duct at the same pressure. One is at ${sig(Ta)} K, the other at ${sig(Tb)} K, so the mix is at ${sig(Tm)} K. The air outside is at ${sig(T0)} K, and cp = ${sig(cp, 5)} ${JK}. How much power that could have been work does the mixing lose?`,
      givens: [['each flow ṁ', m, 'kg/s'], ['hot stream', Ta, 'K'], ['cold stream', Tb, 'K'], ['mix', Tm, 'K'], ['outside air T₀', T0, 'K'], ['cp', cp, JK]],
      steps: [{ label: 'Each cold kilogram gains', show: `cp × ln(${sig(Tm)} ÷ ${sig(Tb)})`, v: up, unit: JK, tol: tc(up), traps: [[up * Math.LOG10E, LOG10]] }, { label: 'Each hot kilogram loses', show: `cp × ln(${sig(Ta)} ÷ ${sig(Tm)})`, v: dn, unit: JK, tol: tc(dn), traps: [[dn * Math.LOG10E, LOG10]] }, { label: 'Entropy made, per pair of kilograms', show: `${sig(up, 5)} − ${sig(dn, 5)}`, v: s, unit: JK, tol: Math.max(rel(s, 0.012), s3(s)) }, { label: 'Lost power', show: `${sig(m)} kg/s × ${sig(T0)} K × ${sig(s)} ÷ 1,000`, v, unit: 'kW', tol: rel(v, 0.02) }],
      ask: 'Lost power', ans: v, unit: 'kW', tol: rel(v, 0.02), multi: true, traps: [w1000(v), [m * T0 * up / 1000, 'The hot stream loses entropy as it cools: subtract its loss.'], [m * T0 * (up + dn) / 1000, 'The hot stream loses entropy as it cools: subtract, do not add.'], [2 * v, 'You counted the flow twice. One kilogram of each stream makes the entropy you found, so use the flow of one stream.'], [v * Math.LOG10E, LOG10]],
      hints: ['Follow one kilogram of each stream: the cold one gains cp ln(Tm/Tcold), the hot one loses cp ln(Thot/Tm).', HL + ' Use the flow of one stream: each pair of kilograms is already counted.'], sense: 'The energy adds up exactly, yet about 7 to 47 kJ of possible work goes for each pair of kilograms. Mixing cannot be undone for free.' };
  }
};

const capT = src => /(?<![A-Za-z])t\s*_?[0-2hc₀₁₂](?![A-Za-z])/.test(src) ? 'Type temperatures with a capital T, for example T1 or Th.' : null;   // the reader takes a small t1 for tan β₁
S['t2.derive'] = {
  title: 'Derive the second-law formulas', unit: 't2', kind: 'formula', formulaHint: capT,
  intro: 'Four rules for ln are enough here. ln 1 = 0. Turning a ratio over changes the sign: −ln(a/b) = ln(b/a). A number in front becomes a power inside: k ln x = ln(x^k). And if ln A = ln B, then A = B: that is how you undo an ln.',
  gen(r, o) {
    const TT = { T1: [280, 320], T2: [350, 700] }, CR = { cp: [900, 1200], R: [280, 300] };
    return pv('t2.derive', [
      { m: 'solve', ctx: 'A perfect heat engine takes in heat Qh at temperature Th and gives out heat Qc at temperature Tc. Energy: W = Qh − Qc. Entropy in equals entropy out: Qh/Th = Qc/Tc. Write the work W using Qh, Th and Tc.', ask: 'W =', expr: 'Qh*(1 - Tc/Th)', vars: { Qh: [1000, 9000], Th: [500, 1800], Tc: [220, 310] },
        traps: [['Qh*Tc/Th', 'That is the heat that must leave, Qc. Subtract it from Qh.'], ['Qh*(1 - Th/Tc)', 'Turn the ratio over: the cold temperature goes on top.'], ['Qh*(Th - Tc)', 'Divide the difference by Th.'], ['Qh*(Th - Tc)/Tc', 'Divide by the hot temperature, not the cold one.']],
        hints: ['Find Qc from the entropy line, then put it into the energy line.'], hints1: ['Multiply the entropy line by Tc: that gives Qc.'],
        work: ['W = Qh − Qc and Qh/Th = Qc/Tc', 'From the entropy line: Qc = Qh × Tc/Th', 'Put it in: W = Qh − Qh × Tc/Th = Qh(1 − Tc/Th)'], show: 'W = Qh(1 − Tc/Th)' },
      { m: 'solve', ctx: 'A gas is squeezed and no entropy is made: cp ln(T2/T1) = R ln(p2/p1). Write the exit temperature T2 using T1, p1, p2, R and cp. Use ^ for a power.', ask: 'T₂ =', expr: 'T1*(p2/p1)^(R/cp)', vars: { T1: [280, 320], p1: [90, 110], p2: [150, 900], ...CR },
        traps: [['T1*(p2/p1)^(cp/R)', 'Turn the power over: it is R/cp, less than 1.'], ['T1*p2/p1', 'The pressure ratio needs the power R/cp.'], ['T1*(p1/p2)^(R/cp)', 'Squeezing warms the gas: p2/p1, above 1.'], ['T1*R*ln(p2/p1)/cp', 'Undo the ln: k ln x is the same as ln(x^k).']],
        hints: ['Divide by cp. Then use k ln x = ln(x^k), so that both sides are a single ln.'], hints1: ['Divide both sides by cp: ln(T2/T1) = (R/cp) ln(p2/p1).'],
        work: ['cp ln(T2/T1) = R ln(p2/p1)', 'Divide by cp: ln(T2/T1) = (R/cp) ln(p2/p1) = ln((p2/p1)^(R/cp))', 'Undo the ln and multiply by T1: T₂ = T1 × (p2/p1)^(R/cp)'], show: 'T₂ = T1(p2/p1)^(R/cp)' },
      { m: 'solve', ctx: 'Heat Q flows through a wall from Th to Tc. The hot side loses entropy Q/Th; the cold side gains Q/Tc. Write the entropy made, S, using Q, Th and Tc.', ask: 'S =', expr: 'Q/Tc - Q/Th', vars: { Q: [500, 9000], Th: [350, 900], Tc: [250, 320] },
        traps: [['Q/Th - Q/Tc', 'Order: the gain minus the loss. The entropy made is never below zero.'], ['Q/(Th - Tc)', 'Divide by each temperature on its own, then subtract.'], ['Q/Tc + Q/Th', 'The hot side loses entropy: subtract.'], ['Q/Tc', 'Subtract what the hot side loses.']],
        hints: ['Entropy made = what the cold side gains minus what the hot side loses.'], hints1: ['Write the gain first.'],
        work: ['Gain of the cold side: Q/Tc', 'Loss of the hot side: Q/Th', 'Made = gain − loss: S = Q/Tc − Q/Th'], show: 'S = Q/Tc − Q/Th' },
      { m: 'solve', ctx: 'A valve: the gas’s pressure falls from p1 to p2 and its temperature stays the same. In general Δs = cp ln(T2/T1) − R ln(p2/p1). Write Δs using R, p1 and p2.', ask: 'Δs =', expr: 'R*ln(p1/p2)', vars: { R: [280, 520], p1: [500, 900], p2: [100, 400] },
        traps: [['R*ln(p2/p1)', 'Sign: there is a minus in front of R ln(p2/p1), and the pressure falls. The entropy rises.'], ['R*(p1 - p2)', 'It is the ln of the ratio, not the difference.'], ['ln(p1/p2)', 'Keep R in front.']],
        hints: ['T2 = T1, and ln 1 = 0. Then turn the pressure ratio over to lose the minus sign.'], hints1: ['With T2 = T1 the first term is zero.'],
        work: ['Δs = cp ln(T2/T1) − R ln(p2/p1)', 'Same temperature: ln 1 = 0, so Δs = −R ln(p2/p1)', 'Turn the ratio over: Δs = R ln(p1/p2)'], show: 'Δs = R ln(p1/p2)' },
      { m: 'solve', ctx: 'A perfect engine delivers W = Qh(1 − Tc/Th). An engineer needs work W from heat Qh and the outside air is at Tc. Write the source temperature Th it needs, using W, Qh and Tc.', ask: 'Th =', expr: 'Tc/(1 - W/Qh)', vars: { W: [100, 450], Qh: [600, 1000], Tc: [220, 310] },
        traps: [['Tc*(1 - W/Qh)', 'Divide by the bracket: the source is hotter than the outside.'], ['Tc/(W/Qh - 1)', 'Order inside the bracket: 1 − W/Qh.'], ['Tc*W/Qh', 'First find Tc/Th = 1 − W/Qh, then solve for Th.'], ['Tc/(1 - Qh/W)', 'Work over heat, W/Qh, is the share.']],
        hints: ['Divide by Qh, get Tc/Th alone on one side, then turn both sides over.'], hints1: ['Divide both sides by Qh: W/Qh = 1 − Tc/Th.'],
        work: ['W = Qh(1 − Tc/Th)', 'Divide by Qh and rearrange: Tc/Th = 1 − W/Qh', 'Solve for Th: Th = Tc/(1 − W/Qh)'], show: 'Th = Tc/(1 − W/Qh)' },
      { m: 'solve', ctx: 'A compressor’s losses raise each kilogram’s entropy by Δs = cp ln(T2/T1) − R ln(p2/p1). The work lost per kilogram is the outside temperature T0 times Δs. Write the lost work per kilogram using T0, cp, R, T1, T2, p1 and p2.', ask: 'Lost work =', expr: 'T0*(cp*ln(T2/T1) - R*ln(p2/p1))', vars: { T0: [270, 305], ...CR, ...TT, p1: [90, 110], p2: [130, 200] },
        traps: [['T0*cp*ln(T2/T1) - R*ln(p2/p1)', 'Brackets: T0 multiplies both terms.'], ['T0*(cp*ln(T2/T1) + R*ln(p2/p1))', 'Squeezing takes entropy away: subtract that term.'], ['cp*ln(T2/T1) - R*ln(p2/p1)', 'That is Δs. Multiply it by T0.'], ['T2*(cp*ln(T2/T1) - R*ln(p2/p1))', 'Use the outside temperature T0, not the exit temperature.']],
        hints: ['Lost work = T0 × Δs. Put Δs in brackets.'], hints1: ['Write T0 × ( … ), then fill the bracket with Δs.'],
        work: ['Lost work = T0 × Δs', 'Δs = cp ln(T2/T1) − R ln(p2/p1)', 'Put it in, in brackets: T0(cp ln(T2/T1) − R ln(p2/p1))'], show: 'Lost work = T0(cp ln(T2/T1) − R ln(p2/p1))' },
      { m: 'solve', ctx: 'A perfect compressor makes no entropy: cp ln(T2/T1) = R ln(p2/p1). It may heat the gas from T1 to T2 and no further. Write the pressure p2 it reaches, using p1, T1, T2, cp and R.', ask: 'p₂ =', expr: 'p1*(T2/T1)^(cp/R)', vars: { p1: [90, 110], ...TT, ...CR },
        traps: [['p1*(T2/T1)^(R/cp)', 'Turn the power over: for pressure it is cp/R.'], ['p1*T2/T1', 'The temperature ratio needs the power cp/R.'], ['p1*(T1/T2)^(cp/R)', 'The gas is squeezed, so p2 is above p1: use T2/T1.']],
        hints: ['Divide by R this time, then use k ln x = ln(x^k).'], hints1: ['Divide both sides by R: (cp/R) ln(T2/T1) = ln(p2/p1).'],
        work: ['cp ln(T2/T1) = R ln(p2/p1)', 'Divide by R: ln(p2/p1) = (cp/R) ln(T2/T1)', 'Undo the ln and multiply by p1: p₂ = p1 × (T2/T1)^(cp/R)'], show: 'p₂ = p1(T2/T1)^(cp/R)' },
      { m: 'solve', easy: true, ctx: 'A perfect engine: the entropy that comes in with the heat leaves with the waste heat, Qh/Th = Qc/Tc. Write the heat that must leave, Qc, using Qh, Th and Tc.', ask: 'Qc =', expr: 'Qh*Tc/Th', vars: { Qh: [1000, 9000], Th: [500, 1800], Tc: [220, 310] },
        traps: [['Qh*Th/Tc', 'Turn the ratio over: less heat leaves than came in.'], ['Qh/(Th*Tc)', 'Multiply both sides by Tc.'], ['Qh*(1 - Tc/Th)', 'That is the work. The question asks for the heat that leaves.']],
        hints: ['Multiply both sides by Tc.'], hints1: ['Get Qc alone: multiply by what divides it.'],
        work: ['Qh/Th = Qc/Tc', 'Multiply both sides by Tc', 'Qc = Qh × Tc/Th'], show: 'Qc = Qh Tc/Th' },
      { m: 'solve', ctx: 'Equal masses of hot gas (T2) and cold gas (T1) mix at the same pressure and end at Tm. One cold kilogram gains cp ln(Tm/T1); one hot kilogram loses cp ln(T2/Tm). Write the entropy S made by this pair of kilograms, using cp, T1, T2 and Tm.', ask: 'S =', expr: 'cp*ln(Tm/T1) - cp*ln(T2/Tm)', vars: { cp: [900, 1200], T1: [280, 400], Tm: [600, 650], T2: [800, 890] },
        traps: [['cp*ln(Tm/T1) + cp*ln(T2/Tm)', 'The hot kilogram loses entropy: subtract.'], ['cp*ln(Tm/T1)', 'Subtract what the hot kilogram loses.'], ['cp*ln(T2/T1)', 'Adding the two terms gives this. The hot kilogram loses entropy: subtract.'], ['cp*ln(T2/Tm) - cp*ln(Tm/T1)', 'Order: the gain minus the loss.']],
        hints: ['Entropy made = the gain minus the loss.'], hints1: ['Write the cold kilogram’s gain first.'],
        work: ['Gain: cp ln(Tm/T1)', 'Loss: cp ln(T2/Tm)', 'Made = gain − loss: S = cp ln(Tm/T1) − cp ln(T2/Tm)'], show: 'S = cp ln(Tm/T1) − cp ln(T2/Tm)' }
    ], o);
  }
};

K.add(S);
})();
