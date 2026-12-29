/* Jet Engine Academy · unit m3 skills (plan v2 §3): stages from the total work, stage pressure ratio, de Haller's limit, the
   temperature rise of a whole compressor, blade height. Loaded after the runtime (kit/lesson/skills-runtime.js, which documents
   the problem format and the rules). Skill ids are frozen once merged.
   gen(r, o): o.first gives the first variant, used for the worked and guided items. Draws start from loadings, flow
   coefficients and efficiencies in the ranges real machines use; the numbers shown are rounded first, and the answer is
   computed from the rounded numbers. All temperatures and pressures are totals unless a problem says static. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, cp, gam, sig, sigz, cycle, span, rel, LP } = K;
const RATIO = '(ratio, no unit)', EX = gam / (gam - 1), RG = LP.ref('const.R');   // 3.5, and the gas constant of air
const S = {}, MIN = 0.72;   // de Haller's limit
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const rnd = (v, s = 1) => Math.round(v / s) * s, fix = (v, d) => +v.toFixed(d), g5 = v => sig(v, 5);
const rpmFor = (U, r, s = 10) => rnd(U * 60 / (2 * PI * r), s);

/* ---------- how every number problem is made, as in unit m2 (test/routes.mjs checks all of it) ----------
   1. Drawn again while a named mistake lands on the right value, or so near it that it would be marked right, in the answer or
      in any step box; also while two different mistakes give the same number, so that the reply names the right one.
   2. The question doesn't say how many figures to keep: the line under the answer box does (practice.js).
   3. The relation itself is printed only in the worked and the guided problem (`solo` is false). On the learner's own problem
      it is one of the hints. */
/* 3-figure values along the way that miss the tolerance get this message (the owner's wording). It is soft: practice.js gives it only in place of
   a plain miss, so a right answer, a free note and a named mistake come first. ways: the results of 3-figure working, one for each route */
const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', f3 = v => +v.toPrecision(3), f4 = v => +v.toPrecision(4);
const soft = (ways, ans, tol) => [...new Set(ways.flatMap(v => [v, f3(v)]).map(v => +v.toPrecision(5)))].filter(v => Math.abs(v - ans) > tol && Math.abs(f3(v) - ans) > tol).map(v => [v, KEEP3, { soft: true }]);
const hard = traps => (traps || []).filter(t => !(t[2] && t[2].soft));
const half3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const stepTol = s => s.tol ? s.tol : s.tol4 ? 6e-4 : Math.max(Math.abs(s.v) * 0.01, 1e-9);
const muddled = p => {
  const hit = (traps, v, tol) => hard(traps).some(([t]) => Math.abs(t - v) <= tol || Math.abs(+t.toPrecision(3) - v) <= tol);
  const twins = traps => hard(traps).some(([a, m], i, traps) => traps.some(([b, n], j) => j > i && m !== n && Math.abs(a - b) < 2 * half3(a)));
  const T = 1.5 * Math.max(p.tol, half3(p.ans) * 1.001);
  return hit(p.traps, p.ans, T) || twins(p.traps) || p.steps.some((s, i) => hit(s.traps, s.v, i === p.steps.length - 1 ? T : 1.2 * stepTol(s)) || twins(s.traps));
};
const problems = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 400; n++) { p = make(k, r, !!(o && (o.solo || o.review))); if (p && !muddled(p)) break; } return p; };
/* the most work a whole compressor does on each kilogram, kJ/kg: above this the pressure ratio and the exit temperature are not those of a real machine */
const most = igt => igt ? 500 : 650;
const tell = (solo, t) => solo ? '' : ' ' + t;
const speedStep = (rad, N, U) => ({ label: 'Blade speed U', show: `2π × ${sig(rad)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', tol: rel(U, 0.012), traps: [[U * 60, 'The shaft speed is per minute. Divide by 60.'], [U / 2, 'One turn is 2π × the radius. You used π × the radius.'], [rad * N / 60, 'You left out 2π: in one turn a blade travels the whole circle.']] });

/* ---------- m3.count: n = Δh₀/(ψU²), rounded up ---------- */
S['m3.count'] = {
  title: 'Number of stages from the total work', unit: 'm3', pic: () => window.M3P && window.M3P.many ? window.M3P.many() : '',
  gen: problems('m3.count', ['hpc', 'booster', 'igt', 'belief', 'chain'], (k, r, solo) => {
    const D = { hpc: () => ({ U: span(r, 330, 410, 1), p: span(r, 0.30, 0.39, 0.01), n: span(r, 8, 13, 1) }), booster: () => ({ U: span(r, 150, 210, 1), p: span(r, 0.30, 0.42, 0.01), n: span(r, 3, 5, 1) }),
      igt: () => ({ U: span(r, 230, 300, 1), p: span(r, 0.28, 0.38, 0.01), n: span(r, 13, 18, 1) }), belief: () => ({ U: span(r, 330, 410, 1), p: span(r, 0.30, 0.39, 0.01), n: span(r, 8, 13, 1) }),
      chain: () => ({ U: span(r, 330, 410, 1), p: span(r, 0.30, 0.39, 0.01), n: span(r, 8, 13, 1), rad: fix(span(r, 0.2, 0.36, 0.01), 2) }) }[k]();
    const N = D.rad ? rpmFor(D.U, D.rad) : 0, U = N ? 2 * PI * D.rad * N / 60 : D.U, psi = fix(D.p, 2), one = psi * U * U / 1000, tot = fix((D.n - 1 + 0.27 + 0.46 * r()) * one, one > 20 ? 0 : 1), x = tot / one, n = Math.ceil(x), MW = k === 'belief' ? span(r, 20, 70, 1) : 0;
    if (x - Math.floor(x) < 0.25 || x - Math.floor(x) > 0.75 || tot > most(k === 'igt')) return null;
    const who = { hpc: 'A high-pressure compressor', booster: 'A booster (the small compressor behind the fan)', igt: 'The compressor of a power station’s gas turbine', belief: 'A high-pressure compressor', chain: 'A high-pressure compressor' }[k];
    const speed = N ? `Its blades have a mean radius of ${sig(D.rad)} m and turn at ${sig(N)} rpm.` : `Its blades move at ${sig(U)} m/s at mid-height.`;
    const up = v => Math.ceil(v - 1e-9);
    return { m: N ? 'chain' : 'given', tri: {} /* practice.js draws a skill's picture only for a problem with this field */, ctx: `${who} must do ${sig(tot)} kJ of work on each kilogram of air. ${speed} ${MW ? `The turbine that drives it gives ${sig(MW)} MW. ` : ''}No stage may have a loading above ${psi.toFixed(2)}, and all stages do equal work. How many stages does it need?${tell(solo, 'One stage does ψ × U².')}`,
      givens: [['total work Δh₀', tot, 'kJ/kg'], ...(N ? [['mean radius r', D.rad, 'm'], ['shaft speed N', N, 'rpm']] : [['blade speed U', U, 'm/s']]), ['highest loading ψ', psi, '', psi.toFixed(2)], ...(MW ? [['turbine power', MW, 'MW']] : [])],
      steps: [...(N ? [speedStep(D.rad, N, U)] : []),
        { label: 'Work of one stage', show: `${psi.toFixed(2)} × (${sig(U)} m/s)² ÷ 1,000 J/kJ`, v: one, unit: 'kJ/kg', tol: rel(one, N ? 0.018 : 0.01), traps: [[one * 1000, 'That is in J/kg. Divide by 1,000 for kJ/kg.'], [psi * U, 'Square the blade speed.'], [one / 2, 'This course uses U², not ½U².']] },
        { label: 'Total work ÷ work of one stage', show: `${sig(tot)} kJ/kg ÷ ${sig(one)} kJ/kg`, v: x, unit: '', tol: rel(x, 0.015), traps: [[1 / x, 'Inverted: the total goes on top.']] },
        { label: 'Whole stages, rounded up', show: `${x.toPrecision(4)}, rounded up`, v: n, unit: 'stages', whole: true }],
      ask: 'Number of stages', ans: n, unit: 'stages', whole: true, tol: 0.01,
      traps: [[Math.floor(x), 'Round up: with fewer stages, each one would be loaded above the limit.'], [fix(x, 1), 'The division is right. Now give the whole number of stages that keeps to the limit.'], [up(2 * x), 'This course’s loading uses U², not ½U². You have about twice as many stages as it needs.'], [up(x * psi), 'You left out the loading: one stage does ψ × U².'], ...(N ? [[up(4 * x), 'The blade speed used is half the true one: one turn is 2π × the radius.']] : [])],
      hints: ['How much work may one stage do at this loading and blade speed?', `One stage may do ψ × U², in J/kg. ${N ? 'Find U = 2πrN ÷ 60 first. ' : ''}Divide by 1,000 for kJ/kg.`, 'Divide the total by the work of one stage. Then round up to a whole stage.'],
      sense: `${{ booster: 'Boosters have about 3 to 5 stages here: their blades are slow, so one stage does little work.', igt: 'Power-station compressors have many stages. Here the answers run from 13 to 18 stages.' }[k] || 'High-pressure compressors in this set have 8 to 13 stages.'}${MW ? ` You did not need the ${sig(MW)} MW: the limit is on the air in the compressor, not on the turbine.` : ''}` };
  })
};

/* ---------- m3.stage: Pt₂/Pt₁ = (1 + ΔT/Tt₁)^(3.5η) ---------- */
S['m3.stage'] = {
  title: 'Stage pressure ratio from its work', unit: 'm3',
  gen: problems('m3.stage', ['first', 'last', 'fan', 'rig', 'share'], (k, r, solo) => {
    const rig = k === 'rig', share = k === 'share', T = { first: () => span(r, 330, 400, 1), last: () => span(r, 740, 880, 1), fan: () => span(r, 245, 305, 1), rig: () => span(r, 286, 302, 1), share: () => span(r, 330, 400, 1) }[k]();
    const e = fix(span(r, 0.86, 0.93, 0.01), 2), n = share ? span(r, 8, 12, 1) : 1, dT0 = rig ? span(r, 14, 40, 1) : 0, tot = rig ? 0 : share ? rnd(n * span(r, 36, 56, 0.5)) : fix({ first: () => span(r, 36, 58, 0.5), last: () => span(r, 38, 58, 0.5), fan: () => span(r, 26, 50, 0.5) }[k](), 1);
    const w = tot / n, dT = rig ? dT0 : w * 1000 / cp, t = 1 + dT / T, R = Math.pow(t, EX * e), tol = Math.max(rel(R - 1, 0.012) + 0.001, half3(R) * 1.1, 0.0075) /* a temperature ratio kept to 4 figures (1.058) moves the answer by up to 0.0075 */, es = e.toFixed(2);
    /* 4 figures all the way, as the page asks, with the ratio to 4 figures too: drawn again if the answer, typed to 3, would miss */
    if ([f4(EX * e), EX * e].some(a => [f4(t), f4(Math.round((T + dT) * 10) / 10 / T), f4(1 + f4(dT) / T)].some(q => [Math.pow(q, a), f3(Math.pow(q, a))].some(v => Math.abs(v - R) > tol)))) return null;
    const body = { first: `The first stage of a compressor does ${sig(tot)} kJ of work on each kilogram of air. The air comes in at ${sig(T)} K.`, last: `The last stage of a high-pressure compressor does ${sig(tot)} kJ of work on each kilogram of air. The air comes in at ${sig(T)} K.`,
      fan: `A fan does ${sig(tot)} kJ of work on each kilogram of air, averaged from root to tip. The air comes in at ${sig(T)} K.`, rig: `In a test rig, air enters a single compressor stage at ${sig(T)} K. Probes behind the stage measure ${sig(T + dT0)} K.`,
      share: `A compressor has ${sig(n)} stages that do equal work. Together they do ${sig(tot)} kJ on each kilogram of air. The air reaches the first stage at ${sig(T)} K.` }[k];
    const near = soft([[f3(t), EX * e], [f3(t), f3(EX * e)], [+t.toFixed(4), f3(EX * e)]].map(([a, b]) => Math.pow(a, b)), R, tol);
    const rise = rig ? { label: 'Temperature rise', show: `${sig(T + dT0)} K − ${sig(T)} K`, v: dT, unit: 'K' } : { label: 'Temperature rise', show: `${sig(w)} kJ/kg × 1,000 J/kJ ÷ ${g5(cp)} J/(kg·K)`, v: dT, unit: 'K', traps: [[w / cp, 'Use J/kg for the work: multiply by 1,000.'], ...(share ? [[dT * n, 'That is the whole compressor’s rise. One stage does its share.']] : [])] };
    return { m: rig ? 'measured' : share ? 'share' : 'work', ctx: `${body} The efficiency (polytropic) is ${es}. What is the pressure ratio of ${share ? 'the first stage' : k === 'fan' ? 'the fan' : 'the stage'}?${rig ? '' : ` Use cp = ${g5(cp)} J/(kg·K).`}${tell(solo, 'Pt₂/Pt₁ = (Tt₂/Tt₁)^(3.5η).')}`,
      givens: [...(rig ? [['inlet Tt₁', T, 'K'], ['exit Tt₂', T + dT0, 'K']] : [[share ? 'total work' : 'work Δh₀', tot, 'kJ/kg'], ...(share ? [['stages', n, '']] : []), ['inlet Tt₁', T, 'K'], ['cp', cp, 'J/(kg·K)']]), ['efficiency η', e, '', es]],
      steps: [...(share ? [{ label: 'Work of one stage', show: `${sig(tot)} kJ/kg ÷ ${sig(n)}`, v: w, unit: 'kJ/kg' }] : []), rise,
        { label: 'Temperature ratio (4 decimals)', show: `1 + ${sig(dT)} K ÷ ${sig(T)} K`, v: t, unit: '', tol4: true, traps: [[dT / T, 'Add 1: the exit temperature is the inlet temperature plus the rise.'], [1 / t, 'Inverted: exit over inlet, so the ratio is above 1.']] },
        { label: 'Pressure ratio', show: `${t.toFixed(4)} ^ (3.5 × ${es})`, v: R, unit: '', tol, traps: [[Math.pow(t, EX), 'You left out the efficiency: the power is 3.5 × η.'], [Math.pow(t, EX / e), 'Multiply 3.5 by the efficiency, do not divide.'], ...near] }],
      ask: 'Pressure ratio Pt₂/Pt₁', ans: R, unit: RATIO, tol,
      traps: [[Math.pow(t, EX), 'You left out the efficiency: the power is 3.5 × η.'], [t, 'That is the temperature ratio. Raise it to the power 3.5 × η.'], [Math.pow(t, EX / e), 'Multiply 3.5 by the efficiency, do not divide. Losses give less pressure, not more.'], [Math.pow(dT / T, EX * e), 'Add 1 to rise ÷ inlet temperature before you raise it to the power.'], ...(share ? [[Math.pow(1 + dT * n / T, EX * e), 'That uses the whole compressor’s work. One stage does its share.']] : []), ...near],
      hints: [rig ? 'The two temperatures give the temperature ratio: exit over inlet.' : `${share ? 'Share the work between the stages. ' : ''}The temperature rise is the work ÷ cp, with the work in J/kg.`, 'The temperature ratio is 1 + rise ÷ inlet temperature.', `Raise the temperature ratio to the power 3.5 × η, here 3.5 × ${es}.`],
      sense: { last: 'Last stages make a small pressure ratio, about 1.1 to 1.3, because their air is already hot. In hot air the real rise is a little smaller than the one you found, but the pressure ratio is nearly the same.', fan: 'Fans of this kind make about 1.3 to 1.8.', rig: 'A single slow stage makes about 1.1 to 1.6.' }[k] || 'First stages in this set make about 1.3 to 1.6: their air is still cool.' };
  })
};

/* ---------- m3.limit: W₂/W₁ from φ and ψ, reaction one half ---------- */
S['m3.limit'] = {
  title: 'Speed ratio W₂/W₁ from φ and ψ', unit: 'm3', pic: P => window.M3P && window.M3P.tri ? window.M3P.tri(P.tri) : '',
  gen: problems('m3.limit', ['hpc', 'booster', 'igt', 'chain', 'chainIgt'], (k, r, solo) => {
    const chain = k.startsWith('chain'), igt = k === 'igt' || k === 'chainIgt', phi = fix(k === 'booster' ? span(r, 0.5, 0.75, 0.01) : span(r, 0.42, 0.68, 0.01), 2);
    let psi = fix(span(r, 0.26, 0.48, 0.005), 3), U = 0, n = 0, tot = 0;
    if (chain) { U = igt ? span(r, 230, 300, 1) : span(r, 330, 410, 1); n = igt ? span(r, 13, 18, 1) : span(r, 8, 13, 1); tot = rnd(psi * U * U * n / 1000); psi = tot * 1000 / n / (U * U); if (tot > most(igt)) return null; }
    const a = (1 + psi) / 2, b = (1 - psi) / 2, w1 = Math.hypot(phi, a), w2 = Math.hypot(phi, b), d = w2 / w1; if (Math.abs(d - MIN) < 0.008 || Math.abs(psi - phi) < 1e-6) return null;
    const who = { hpc: 'A stage of a high-pressure compressor', booster: 'A booster stage', igt: 'A stage of a power station’s compressor' }[k], ps = chain ? sig(psi) : psi.toFixed(3), J = tot * 1000 / n;
    return { m: chain ? 'chain' : 'given', tri: { phi }, ctx: (chain ? `The ${igt ? 'compressor of a power station’s gas turbine' : 'high-pressure compressor of a jet engine'} has ${sig(n)} equal stages and does ${sig(tot)} kJ of work on each kilogram of air. Its blades move at ${sig(U)} m/s.` : `${who} has a loading of ${psi.toFixed(3)}.`) + ` The flow coefficient is ${phi.toFixed(2)} and the reaction is one half. What is the speed ratio W₂/W₁ across ${chain ? 'one of its rotors' : 'its rotor'}?${tell(solo, 'W₁/U = √(φ² + ((1 + ψ)/2)²) and W₂/U = √(φ² + ((1 − ψ)/2)²).')}`,
      judge: { q: 'Does the stage keep to de Haller’s rule?', choices: [`Yes: W₂/W₁ ≥ ${MIN}`, `No: W₂/W₁ < ${MIN}`], ans: d >= MIN ? 0 : 1, hint: `The rule asks for a ratio of at least ${MIN}. A smaller ratio means the air slows down more.` },
      givens: [...(chain ? [['total work', tot, 'kJ/kg'], ['stages', n, ''], ['blade speed U', U, 'm/s']] : [['loading ψ', psi, '', psi.toFixed(3)]]), ['flow coefficient φ', phi, '', phi.toFixed(2)]],
      steps: [...(chain ? [{ label: 'Loading ψ of one stage', show: `${sig(tot)} kJ/kg × 1,000 J/kJ ÷ ${sig(n)} ÷ (${sig(U)} m/s)²`, v: psi, unit: '', traps: [[psi * n, 'That is the whole compressor. Divide the work by the number of stages.'], [psi / 1000, 'Use J/kg: multiply the kJ by 1,000.'], [J / U, 'Square the blade speed.']] }] : []),
        { label: 'W₁ in blade speeds', show: `√(${phi.toFixed(2)}² + (half of 1 + ${ps})²)`, v: w1, unit: '', tol: w1 >= 1 ? 0.0055 : 0.004, traps: [[Math.hypot(phi, 1 + psi), 'Take half of 1 + ψ.'], [phi + a, 'Square both parts, add them, then take the square root.'], [w1 * w1, 'Take the square root.'], [w2, 'That is W₂. Going in, the blade sees more swirl: half of 1 + ψ.']] },
        { label: 'W₂ in blade speeds', show: `√(${phi.toFixed(2)}² + (half of 1 − ${ps})²)`, v: w2, unit: '', tol: w2 >= 1 ? 0.0055 : 0.004, traps: [[Math.hypot(phi, 1 - psi), 'Take half of 1 − ψ.'], [phi + b, 'Square both parts, add them, then take the square root.'], [w2 * w2, 'Take the square root.']] },
        { label: 'Speed ratio', show: `${sig(w2)} ÷ ${sig(w1)}`, v: d, unit: '', tol: 0.005, traps: [[1 / d, 'Inverted: the speed coming out goes on top.']] }],
      ask: 'W₂/W₁', ans: d, unit: RATIO, tol: 0.005,
      traps: [[1 / d, 'Inverted: the speed coming out goes on top.'], [d * d, 'That is the ratio of the squares. Take the square root.'], [b / a, 'Both speeds also have the axial part, φ. Use Pythagoras.'], [Math.hypot(phi, 1 - psi) / Math.hypot(phi, 1 + psi), 'Take half of 1 + ψ and half of 1 − ψ.'], ...(chain ? [[Math.hypot(phi, (1 - psi * n) / 2) / Math.hypot(phi, (1 + psi * n) / 2), 'That uses the whole compressor’s work. Divide it by the number of stages first.']] : [])],
      hints: [`${chain ? 'Find the loading of one stage first: its share of the work, in J/kg, ÷ U². ' : ''}Draw both speeds in blade speeds. Along the shaft, both have φ.`, 'The other side is half of 1 + ψ going in, and half of 1 − ψ coming out.', 'Pythagoras gives W₁ and W₂. Then divide W₂ by W₁.'],
      sense: `${d >= MIN ? 'This stage keeps to the rule.' : 'This stage breaks the rule: it needs less loading, or a higher φ.'} Compressor rotors in this set lie between about 0.58 and 0.86.` };
  })
};

/* ---------- m3.poly: Tt₂/Tt₁ = (Pt₂/Pt₁)^(1/(3.5η)) ---------- */
S['m3.poly'] = {
  title: 'Temperature rise from the pressure ratio', unit: 'm3',
  gen: problems('m3.poly', ['small', 'booster', 'igt', 'exit', 'work'], (k, r, solo) => {
    const boost = k === 'booster', D = { small: () => [span(r, 5, 11, 0.5), span(r, 290, 360, 1)], booster: () => [span(r, 1.5, 2.6, 0.05), span(r, 300, 340, 1)], igt: () => [span(r, 11, 18, 0.5), span(r, 270, 308, 1)], exit: () => [span(r, 6, 14, 0.5), span(r, 290, 380, 1)], work: () => [span(r, 4, 12, 0.5), span(r, 280, 340, 1)] }[k]();
    const p = fix(D[0], 2), T = D[1], e = fix(span(r, 0.86, 0.92, 0.01), 2), es = e.toFixed(2), x = 1 / (EX * e), t = Math.pow(p, x), dT = T * (t - 1), m = k === 'exit' ? 'exit' : k === 'work' ? 'work' : 'rise';
    const who = { small: 'The compressor of a small helicopter engine', booster: 'A booster (the small compressor behind the fan)', igt: 'The compressor of a power station’s gas turbine', exit: 'A high-pressure compressor on a test stand', work: 'An industrial air compressor' }[k];
    const V = q => m === 'exit' ? T + q : m === 'work' ? q * cp / 1000 : q, ans = V(dT), tol = m === 'exit' ? rel(dT, 0.01) + 0.5 : boost ? 0.0056 * T : rel(ans, 0.01) /* a booster's ratio is near 1: rounded to 3 figures it moves the rise by up to 0.005 × T */, ideal = T * (Math.pow(p, 1 / EX) - 1), up = Math.pow(p, e / EX);
    /* a booster is drawn again if 3-figure values on a taught route would miss its rise (3.045 may be rounded either way) */
    if (boost && [x, 1 / f3(EX * e - 1e-9), 1 / f3(EX * e + 1e-9)].map(a => +a.toFixed(4)).concat(x).map(a => f3(Math.pow(p, a))).some(q => [T * (q - 1), Math.round(T * q * 10) / 10 - T].some(v => [v, f3(v)].some(y => Math.abs(y - dT) > tol)))) return null;
    const near = q => { const go = [f3(x), 1 / f3(EX * e), x].map(a => f3(Math.pow(p, a))); return m === 'exit' ? soft(go.flatMap(a => [T * a, T + f3(T * (a - 1))]), T + dT, tol) : q ? soft(go.flatMap(a => [T * (a - 1), f3(T * a) - T]), dT, rel(dT, 0.01)) : soft(go.flatMap(a => [T * (a - 1), f3(T * a) - T]).map(a => V(f3(a))), ans, tol); };
    const traps = [...near(0), [V(ideal), 'You left out the efficiency: the power is 1 ÷ (3.5 × η).'], [V(T * (up - 1)), 'The efficiency goes below the line with the 3.5: 1 ÷ (3.5 × η). Losses make the air hotter, not cooler.'], [V(T * t), m === 'exit' ? 'Multiply the inlet temperature by the ratio once. You added the inlet temperature again.' : 'That uses the exit temperature. Take away the inlet temperature to get the rise.'],
      ...(!boost ? [[V(ideal / e), 'That uses the efficiency as in unit m1, for one stage. For many stages, put it in the power: 1 ÷ (3.5 × η).']] : []), ...(m === 'exit' ? [[dT, 'That is the rise. Add the inlet temperature.']] : m === 'work' ? [[dT * cp, 'That is in J/kg. Divide by 1,000 for kJ/kg.']] : [])];
    return { m, ctx: `${who} has a pressure ratio of ${sig(p)} and an efficiency (polytropic) of ${es}. Air comes in at ${sig(T)} K. ${{ rise: 'By how many kelvin does its temperature rise?', exit: 'At what temperature does it leave?', work: 'How much work does the compressor do on each kilogram, in kJ/kg?' }[m]} Assume a constant cp${m === 'work' ? ` of ${g5(cp)} J/(kg·K)` : ''}.${tell(solo, 'Tt₂/Tt₁ = (Pt₂/Pt₁)^(1/(3.5η)).')}`,
      givens: [['pressure ratio', p, ''], ['efficiency η', e, '', es], ['inlet Tt₁', T, 'K'], ...(m === 'work' ? [['cp', cp, 'J/(kg·K)']] : [])],
      steps: [{ label: 'Power (4 decimals)', show: `1 ÷ (3.5 × ${es})`, v: x, unit: '', tol4: true, traps: [[1 / EX, 'Put the efficiency in: 1 ÷ (3.5 × η).'], [e / EX, 'The efficiency goes below the line, with the 3.5.'], [EX * e, 'That is the power from temperature to pressure. Here you go the other way: 1 over it.']] },
        { label: 'Temperature ratio (4 decimals)', show: `${sig(p)} ^ ${x.toFixed(4)}`, v: t, unit: '', tol4: true, tol: rel(t, 0.003), traps: [[p * x, 'It is a power (^), not a multiplication.']] },
        { label: m === 'exit' ? 'Exit temperature' : 'Temperature rise', show: m === 'exit' ? `${sig(T)} K × ${t.toFixed(4)}` : `${sig(T)} K × (${t.toFixed(4)} − 1)`, v: m === 'exit' ? T + dT : dT, unit: 'K', ...(m === 'exit' ? { tol } : { tol: boost ? tol : rel(dT, 0.01), traps: [...near(1), [T * t, 'That is the exit temperature. Take away the inlet temperature.']] }) },
        ...(m === 'work' ? [{ label: 'Work', show: `${sig(dT)} K × ${g5(cp)} J/(kg·K) ÷ 1,000 J/kJ`, v: ans, unit: 'kJ/kg', traps: [[dT * cp, 'That is in J/kg. Divide by 1,000 for kJ/kg.']] }] : [])],
      ask: { rise: 'Temperature rise', exit: 'Exit temperature', work: 'Work' }[m], ans, unit: m === 'work' ? 'kJ/kg' : 'K', tol, traps,
      hints: ['This is the stage’s rule run backwards: from pressure to temperature.', `The temperature ratio is the pressure ratio to the power 1 ÷ (3.5 × η), here 1 ÷ (3.5 × ${es}).`, { rise: 'The rise is the inlet temperature × (temperature ratio − 1).', exit: 'Multiply the inlet temperature by the temperature ratio.', work: 'The rise is the inlet temperature × (temperature ratio − 1). The work is the rise × cp.' }[m]],
      sense: m === 'work' ? 'The rise in kelvin and the work in kJ/kg are nearly the same number, because cp is close to 1 kJ/(kg·K). Check that you gave the work.' : boost ? 'A booster squeezes a little, so its air warms by about 40 to 130 K. At a small pressure ratio, unit m1’s way gives nearly the same rise.' : 'With a constant cp the air comes out a little too hot. Hot air needs more energy for each degree, so a real compressor’s air is somewhat cooler.' };
  })
};

/* ---------- m3.height: h = ṁ/(ρ Cx 2πr) ---------- */
S['m3.height'] = {
  title: 'Blade height from continuity', unit: 'm3',
  gen: problems('m3.height', ['front', 'rear', 'small', 'gasFront', 'gasRear'], (k, r, solo) => {
    const gas = k.startsWith('gas'), rear = /rear/i.test(k), small = k === 'small', mm = rear || small;
    const rad = fix(small ? span(r, 0.09, 0.15, 0.01) : span(r, 0.28, 0.4, 0.01), 2), Cx = small ? span(r, 140, 190, 1) : span(r, 170, 225, 1), W = small ? fix(span(r, 4, 12, 0.1), 1) : span(r, 60, 140, 1);
    const Ts = rear ? span(r, 790, 880, 1) : span(r, 315, 370, 1), Pk = gas ? (rear ? rnd(span(r, 2600, 3900, 10), 10) : span(r, 150, 230, 1)) : 0, rho = gas ? Pk * 1000 / (RG * Ts) : fix(rear ? span(r, 11, 16, 0.1) : small ? span(r, 2.4, 6, 0.1) : span(r, 1.5, 2.3, 0.01), 2);
    const A = W / (rho * Cx), h = A / (2 * PI * rad), u = mm ? 1000 : 1, ans = h * u, unit = mm ? 'mm' : 'm'; if (h > 0.62 * rad || ans < (mm ? 6 : 0.06)) return null;
    const who = { front: 'The first stage of a high-pressure compressor', rear: 'The last stage of a high-pressure compressor', small: 'A middle stage of a small turboprop engine’s compressor', gasFront: 'The first stage of a high-pressure compressor', gasRear: 'The last stage of a high-pressure compressor' }[k];
    return { m: gas ? 'gas' : 'density', ctx: `${who} passes ${sig(W)} kg/s of air at an axial speed of ${sig(Cx)} m/s. ${gas ? `The static pressure of the air is ${sig(Pk)} kPa and its static temperature is ${sig(Ts)} K.` : `The density of the air is ${sig(rho)} kg/m³.`} The blades have a mean radius of ${rad.toFixed(2)} m. How high are they, in ${mm ? 'millimetres' : 'metres'}?${gas ? ` Use R = ${g5(RG)} J/(kg·K).` : ''}${tell(solo, 'The height is ṁ/(ρ × Cx × 2πr).')}`,
      givens: [['mass flow ṁ', W, 'kg/s'], ['axial speed Cx', Cx, 'm/s'], ...(gas ? [['static pressure P', Pk, 'kPa'], ['static temperature T', Ts, 'K'], ['gas constant R', RG, 'J/(kg·K)']] : [['density ρ', rho, 'kg/m³']]), ['mean radius r', rad, 'm', rad.toFixed(2)]],
      steps: [...(gas ? [{ label: 'Density ρ', show: `${sig(Pk)} kPa × 1,000 Pa/kPa ÷ (${g5(RG)} J/(kg·K) × ${sig(Ts)} K)`, v: rho, unit: 'kg/m³', traps: [[rho / 1000, 'Use Pa for the pressure: multiply the kPa by 1,000.'], [1 / rho, 'Inverted: pressure goes on top.']] }] : []),
        { label: 'Area of the ring', show: `${sig(W)} kg/s ÷ (${sig(rho)} kg/m³ × ${sig(Cx)} m/s)`, v: A, unit: 'm²', traps: [[W * rho / Cx, 'Divide by the density: denser air needs less area.'], [W / Cx, 'You left out the density.']] },
        { label: 'Blade height', show: `${sig(A)} m² ÷ (2π × ${rad.toFixed(2)} m)${mm ? ' × 1,000 mm/m' : ''}`, v: ans, unit, traps: [[2 * ans, 'One turn is 2π × the radius. You used π × the radius.'], mm ? [h, 'That is in metres. Multiply by 1,000 for millimetres.'] : [ans * 100, 'That is in centimetres. Divide by 100 for metres.']] }],
      ask: 'Blade height', ans, unit, tol: rel(ans, 0.013),
      traps: [[2 * ans, 'One turn is 2π × the radius. You used π × the radius.'], [(Math.sqrt(A / PI)) * u, 'That is for a full circle. The air fills a ring: its area is 2πr × height.'], ...(mm ? [] : [[ans * 100, 'That is in centimetres. Divide by 100 for metres.']]), [ans * rho, 'You left out the density: divide by it too.'], ...(mm ? [[h, 'That is in metres. Multiply by 1,000 for millimetres.']] : []), ...(gas ? [[ans * 1000, mm ? 'Use Pa for the pressure: multiply the kPa by 1,000.' : 'That is 1,000 times too large. Check two units: the pressure in Pa, not kPa, and the height in metres, not millimetres.']] : []), [ans / 2, 'That is half the height: the ring reaches just as far inside the mean radius as outside it.']],
      hints: [`${gas ? 'Find the density first: P ÷ (R × T), with P in Pa. ' : ''}Mass flow is density × area × axial speed.`, 'The air fills a ring. Its area is 2π × mean radius × blade height.', `So the height is the mass flow ÷ (density × axial speed × 2πr).${mm ? ' Multiply by 1,000 for millimetres.' : ''}`],
      sense: rear ? 'Last-stage blades are short: about 6 to 40 mm. The air there is very dense.' : small ? 'Blades in small engines are short: about 6 to 70 mm.' : 'First-stage blades of a large engine are about 0.06 to 0.25 m high.' };
  })
};

/* ---------- m3.derive ---------- */
const v = { dh: [300000, 700000], n: [3, 16], U: [200, 420], psi: [0.25, 0.45], phi: [0.4, 0.7], R: [0.4, 0.7], cp: [1000, 1100], dT: [20, 60], T1: [280, 860], eta: [0.85, 0.94], PR: [1.2, 12], m: [20, 140], rho: [1.2, 15], Cx: [140, 230], r: [0.1, 0.45], h: [0.01, 0.16], P: [150000, 3900000], T: [300, 880], Rg: [280, 295] };
const vs = (...a) => Object.fromEntries(a.map(k => [k, v[k]]));
const TY = ' Type eta for η.', TM = ' Type m for ṁ and rho for ρ.';
S['m3.derive'] = {
  title: 'Derive and rearrange stage relations', unit: 'm3', kind: 'formula',
  method: 'Method: write the rule you know, replace what the question does not give with what it equals, then get the quantity asked for on its own.',
  gen(r, o) {
    return pv('m3.derive', [
      { m: 'count', easy: true, ctx: 'A compressor has n equal stages. Each has the loading ψ at the blade speed U. Write the total work Δh₀ using n, ψ and U.', ask: 'Δh₀ =', expr: 'n*psi*U^2', vars: vs('n', 'psi', 'U'),
        traps: [['psi*U^2/n', 'More stages do more work in total: multiply by n.'], ['n*psi*U', 'The work of one stage has U squared in it.'], ['psi*U^2', 'That is one stage. There are n of them.']], hints: ['Start with the work of one stage.', 'One stage does ψU².', 'There are n equal stages.'],
        work: ['One stage: ψU²', 'n stages: Δh₀ = nψU²'], show: 'Δh₀ = nψU²' },
      { m: 'count', ctx: 'A compressor does the total work Δh₀ in n equal stages at the blade speed U. Write the loading ψ of one stage using Δh₀, n and U.', ask: 'ψ =', expr: 'dh/(n*U^2)', vars: vs('dh', 'n', 'U'),
        traps: [['dh/U^2', 'That is the loading if one stage did it all. Share the work between n stages.'], ['n*dh/U^2', 'Divide by n: more stages mean less loading.'], ['dh/(n*U)', 'The blade speed is squared.']], hints: ['Find the work of one stage first.', 'One stage does Δh₀/n.', 'The loading is that work over U².'],
        work: ['One stage does Δh₀/n', 'ψ = (Δh₀/n)/U² = Δh₀/(nU²)'], show: 'ψ = Δh₀/(nU²): remove a stage and every other stage is loaded more.' },
      { m: 'count', ctx: 'A compressor must do the work Δh₀ in n equal stages, each at the loading ψ. Write the blade speed U it needs, using Δh₀, n and ψ.', ask: 'U =', expr: 'sqrt(dh/(n*psi))', vars: vs('dh', 'n', 'psi'),
        traps: [['dh/(n*psi)', 'That is U². Take the square root.'], ['sqrt(dh)/(n*psi)', 'Brackets: the root must cover the whole fraction. Put Δh₀/(nψ) in brackets.'], ['sqrt(dh)/n*psi', 'Brackets: the root must cover the whole fraction. Put Δh₀/(nψ) in brackets, and nψ too.'], ['sqrt(dh*n/psi)', 'More stages need less speed: n goes below the line.'], ['sqrt(dh/psi)', 'Share the work between the n stages.']], hints: ['Start from Δh₀ = nψU².', 'Get U² on its own: divide both sides by nψ.', 'Then take the square root.'],
        work: ['Δh₀ = nψU²', 'U² = Δh₀/(nψ)', 'U = √(Δh₀/(nψ))'], show: 'U = √(Δh₀/(nψ))' },
      { m: 'count', ctx: 'Air warms by ΔT through a whole compressor, so the total work is cp × ΔT. Every stage has the loading ψ at the blade speed U. Write the number of stages n using cp, ΔT, ψ and U, before rounding up. Type dT for ΔT.', ask: 'n =', expr: 'cp*dT/(psi*U^2)', vars: vs('cp', 'dT', 'psi', 'U'),
        traps: [['dT/(cp*psi*U^2)', 'Work is cp times the temperature rise, so cp goes on top.'], ['psi*U^2/(cp*dT)', 'Inverted: the total work goes on top.'], ['cp*dT/(psi*U)', 'The blade speed is squared.'], ['cp*dT/U^2', 'Divide by ψ too: one stage does ψU².']], hints: ['The total work is cp × ΔT.', 'One stage does ψU².', 'Divide the total by the work of one stage.'],
        work: ['One stage: ψU²', 'Total work: cp ΔT', 'n = cp ΔT/(ψU²)'], show: 'n = cp ΔT/(ψU²)' },
      { m: 'pressure', ctx: `Air enters a stage at T₁ and warms by ΔT. The polytropic efficiency is η. Write the pressure ratio of the stage using T₁, ΔT and η. Type dT for ΔT.${TY}`, ask: 'Pt₂/Pt₁ =', expr: '(1 + dT/T1)^(3.5*eta)', vars: vs('dT', 'T1', 'eta'),
        traps: [['(1 + dT/T1)^3.5', 'The efficiency goes in the power: 3.5 × η.'], ['(1 + dT/T1)^(3.5/eta)', 'Multiply 3.5 by η: losses give less pressure.'], ['(dT/T1)^(3.5*eta)', 'The temperature ratio is 1 plus the rise over the inlet temperature.'], ['(1 + eta*dT/T1)^3.5', 'That is the way of unit m1. With the polytropic efficiency, η goes in the power.'], ['1 + dT/T1', 'That is the temperature ratio. Raise it to a power.']], hints: ['Write the temperature ratio first: exit over inlet.', 'The exit temperature is T₁ + ΔT, so the ratio is 1 + ΔT/T₁.', 'Raise it to the power 3.5 × η. Put the power in brackets.'],
        work: ['Temperature ratio: (T₁ + ΔT)/T₁ = 1 + ΔT/T₁', 'Pressure ratio: (1 + ΔT/T₁)^(3.5η)'], show: 'Pt₂/Pt₁ = (1 + ΔT/T₁)^(3.5η): hotter air, smaller ratio.' },
      { m: 'pressure', ctx: `A compressor has the pressure ratio PR and the polytropic efficiency η. Air enters at T₁. Write its temperature rise ΔT using T₁, PR and η.${TY}`, ask: 'ΔT =', expr: 'T1*(PR^(1/(3.5*eta)) - 1)', vars: vs('T1', 'PR', 'eta'),
        traps: [['T1*PR^(1/(3.5*eta))', 'That is the exit temperature. Take away T₁.'], ['T1*(PR^(3.5*eta) - 1)', 'From pressure to temperature the power is 1 over 3.5η.'], ['T1*(PR^(1/3.5) - 1)', 'The efficiency is missing from the power.'], ['T1*(PR^(eta/3.5) - 1)', 'η goes below the line, with the 3.5.'], ['PR^(1/(3.5*eta)) - 1', 'Multiply by the inlet temperature.']], hints: ['Find the temperature ratio from the pressure ratio first.', 'The power is 1/(3.5η), in brackets.', 'The rise is the exit temperature minus T₁.'],
        work: ['Temperature ratio: PR^(1/(3.5η))', 'Exit temperature: T₁ × PR^(1/(3.5η))', 'ΔT = T₁ × (PR^(1/(3.5η)) − 1)'], show: 'ΔT = T₁ × (PR^(1/(3.5η)) − 1)' },
      { m: 'pressure', ctx: `A stage has the loading ψ at the blade speed U. Air enters at T₁, and the polytropic efficiency is η. Write the pressure ratio using ψ, U, cp, T₁ and η.${TY}`, ask: 'Pt₂/Pt₁ =', expr: '(1 + psi*U^2/(cp*T1))^(3.5*eta)', vars: vs('psi', 'U', 'cp', 'T1', 'eta'),
        traps: [['(1 + psi*U^2/T1)^(3.5*eta)', 'Divide the work by cp to get the temperature rise.'], ['(1 + psi*U/(cp*T1))^(3.5*eta)', 'The blade speed is squared.'], ['(1 + psi*U^2/(cp*T1))^3.5', 'The efficiency goes in the power: 3.5 × η.'], ['(psi*U^2/(cp*T1))^(3.5*eta)', 'Add 1: the ratio is exit over inlet temperature.']], hints: ['The work of the stage is ψU².', 'The temperature rise is that work over cp.', 'The temperature ratio is 1 + rise/T₁. Raise it to the power 3.5η.'],
        work: ['Work: ψU²', 'Rise: ψU²/cp', 'Pt₂/Pt₁ = (1 + ψU²/(cp T₁))^(3.5η)'], show: 'Pt₂/Pt₁ = (1 + ψU²/(cp T₁))^(3.5η): a faster blade gives a larger ratio.' },
      { m: 'triangle', ctx: 'A compressor stage has a reaction of one half, the loading ψ and the flow coefficient φ. Write the speed W₂ at the rotor exit, in blade speeds, using φ and ψ.', ask: 'W₂/U =', expr: 'sqrt(phi^2 + ((1 - psi)/2)^2)', vars: vs('phi', 'psi'),
        traps: [['sqrt(phi^2 + ((1 + psi)/2)^2)', 'That is W₁. The rotor takes away relative swirl, so use 1 − ψ.'], ['sqrt(phi^2 + (1 - psi)^2)', 'Take half of 1 − ψ.'], ['phi + (1 - psi)/2', 'The two parts are at a right angle: use Pythagoras.'], ['phi^2 + ((1 - psi)/2)^2', 'That is the square. Take the square root.']], hints: ['Along the shaft, W₂ has φ.', 'The other part is half of 1 − ψ.', 'Pythagoras: square both, add, take the square root.'],
        work: ['Along the shaft: φ', 'Across: (1 − ψ)/2', 'W₂/U = √(φ² + ((1 − ψ)/2)²)'], show: 'W₂/U = √(φ² + ((1 − ψ)/2)²)' },
      { m: 'triangle', ctx: 'A compressor stage has a reaction of one half. Write de Haller’s speed ratio W₂/W₁ using φ and ψ.', ask: 'W₂/W₁ =', expr: 'sqrt((4*phi^2 + (1 - psi)^2)/(4*phi^2 + (1 + psi)^2))', vars: vs('phi', 'psi'),
        traps: [['sqrt((4*phi^2 + (1 + psi)^2)/(4*phi^2 + (1 - psi)^2))', 'Inverted: the speed coming out goes on top.'], ['(1 - psi)/(1 + psi)', 'Both speeds also have the axial part, φ.'], ['(4*phi^2 + (1 - psi)^2)/(4*phi^2 + (1 + psi)^2)', 'That is the ratio of the squares. Take the square root.'], ['sqrt((phi^2 + (1 - psi)^2)/(phi^2 + (1 + psi)^2))', 'Take half of 1 − ψ and half of 1 + ψ.']], hints: ['Write W₂ and W₁ in blade speeds first.', 'Each is a square root: φ², plus the square of half of 1 ± ψ.', 'Divide W₂ by W₁. The blade speed cancels.'],
        work: ['W₂/U = √(φ² + ((1 − ψ)/2)²)', 'W₁/U = √(φ² + ((1 + ψ)/2)²)', 'W₂/W₁ = √(φ² + ((1 − ψ)/2)²)/√(φ² + ((1 + ψ)/2)²)'], show: 'W₂/W₁ = √(φ² + ((1 − ψ)/2)²)/√(φ² + ((1 + ψ)/2)²): more φ brings it closer to 1.' },
      { m: 'triangle', ctx: 'In a compressor stage with the same axial speed and mean radius before and after the blades, the blade sees a swirl of R + ψ/2 going in, in blade speeds. R is the reaction (unit m2). Write the speed W₁ in blade speeds, using φ, ψ and R.', ask: 'W₁/U =', expr: 'sqrt(phi^2 + (R + psi/2)^2)', vars: vs('phi', 'psi', 'R'),
        traps: [['sqrt(phi^2 + (R - psi/2)^2)', 'That is W₂. Going in, the blade sees R + ψ/2.'], ['phi + R + psi/2', 'The two parts are at a right angle: use Pythagoras.'], ['sqrt(phi^2 + R^2 + (psi/2)^2)', 'R + ψ/2 is one side of the triangle: add first, then square.'], ['sqrt(phi^2 + ((1 + psi)/2)^2)', 'That is only for a reaction of one half. Keep R.']], hints: ['Along the shaft, W₁ has φ.', 'Across it, R + ψ/2.', 'Pythagoras: square both sides, add, take the square root.'],
        work: ['Along the shaft: φ', 'Across: R + ψ/2', 'W₁/U = √(φ² + (R + ψ/2)²)'], show: 'W₁/U = √(φ² + (R + ψ/2)²). With R = 1/2 it is the Watch’s formula.' },
      { m: 'height', ctx: `Air flows through a ring of blades: mass flow ṁ, density ρ, axial speed Cx, mean radius r. Write the blade height h using ṁ, ρ, Cx and r.${TM}`, ask: 'h =', expr: 'm/(2*pi*r*rho*Cx)', vars: vs('m', 'rho', 'Cx', 'r'),
        traps: [['m/(pi*r^2*rho*Cx)', 'The air fills a ring, not a full circle: its area is 2πrh.'], ['m/(pi*r*rho*Cx)', 'Once round the ring is 2πr.'], ['2*pi*r*rho*Cx/m', 'Inverted: the mass flow goes on top.'], ['m*rho/(2*pi*r*Cx)', 'Denser air needs less height: ρ goes below the line.']], hints: ['Mass flow is density × area × axial speed.', 'The area of the ring is 2πr × h.', 'Divide both sides by everything that multiplies h.'],
        work: ['ṁ = ρ × 2πrh × Cx', 'h = ṁ/(2πrρCx)'], show: 'h = ṁ/(2πrρCx)' },
      { m: 'height', ctx: `A ring of blades has the mean radius r and the blade height h. It passes the mass flow ṁ at the density ρ. Write the axial speed Cx using ṁ, ρ, r and h.${TM}`, ask: 'Cx =', expr: 'm/(2*pi*r*h*rho)', vars: vs('m', 'rho', 'r', 'h'),
        traps: [['m/(pi*r^2*rho)', 'The air fills a ring: its area is 2πr × h.'], ['m/(pi*r*h*rho)', 'Once round the ring is 2πr.'], ['m*2*pi*r*h/rho', 'A larger area means slower air: divide by the area.']], hints: ['Mass flow is density × area × axial speed.', 'The area of the ring is 2πr × h.', 'Divide both sides by the density and the area.'],
        work: ['ṁ = ρ × 2πrh × Cx', 'Cx = ṁ/(2πrhρ)'], show: 'Cx = ṁ/(2πrhρ)' },
      { m: 'height', ctx: 'The mass flow ṁ goes through a ring of blades at the axial speed Cx. The static pressure is P, the static temperature T and the gas constant Rg. The mean radius is r. Write the blade height h without using the density. Type m for ṁ.', ask: 'h =', expr: 'm*Rg*T/(2*pi*r*P*Cx)', vars: vs('m', 'Rg', 'T', 'P', 'Cx', 'r'),
        traps: [['m*P/(2*pi*r*Rg*T*Cx)', 'The density is P/(RgT), and it goes below the line.'], ['m*Rg*T/(pi*r*P*Cx)', 'Once round the ring is 2πr.'], ['2*pi*r*P*Cx/(m*Rg*T)', 'Inverted: the mass flow goes on top.']], hints: ['Start from h = ṁ over density × Cx × 2πr.', 'The density is P/(RgT).', 'Put it in. Dividing by P/(RgT) is multiplying by RgT/P.'],
        work: ['h = ṁ/(2πrρCx)', 'ρ = P/(RgT)', 'h = ṁRgT/(2πrPCx)'], show: 'h = ṁRgT/(2πrPCx): the higher the pressure, the shorter the blade.' }
    ], o);
  }
};
K.add(S);
})();
