/* Jet Engine Academy · unit m4 skills (plan v2 §3): corrected flow and speed, surge margin, the working line of a compressor
   with a choked turbine, the gas temperature that brings surge, and (exam depth) Greitzer's B. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen once merged.
   gen(r, o): o.first gives the first variant, used for the worked and guided items. The numbers shown are rounded first, and
   the answer is computed from the rounded numbers. All temperatures and pressures are totals. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, sigz, cycle, span, rel, LP } = K;
const RATIO = '(ratio, no unit)', T0 = 288.15, P0 = 101.325, GR = 1.4 * 287.05;   // the standard day; and γR of air, for its speed of sound
const S = {};
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const rnd = (v, s = 1) => Math.round(v / s) * s, fix = (v, d) => +v.toFixed(d), g5 = v => sig(v, 5);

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
  const twins = traps => hard(traps).some(([a, m], i, traps) => traps.some(([b, n], j) => j > i && m !== n && Math.abs(a - b) < 2 * Math.max(half3(a), half3(b)) /* 999.7 and 1,003 are both typed 1000 */));
  const T = 1.5 * Math.max(p.tol, half3(p.ans) * 1.001);
  return hit(p.traps, p.ans, T) || twins(p.traps) || p.steps.some((s, i) => hit(s.traps, s.v, i === p.steps.length - 1 ? T : 1.2 * stepTol(s)) || twins(s.traps));
};
const problems = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 400; n++) { p = make(k, r, !!(o && (o.solo || o.review))); if (p && !muddled(p)) break; } return p; };

const tell = (solo, t) => solo ? '' : ' ' + t, two = v => v.toFixed(2), rt = Math.sqrt;
const REF = 'The standard day is 288.15 K and 101.325 kPa.';
/* the pressure behind a booster that has warmed the air to T: from about 288 K outside, with small steps that waste 8 to 14 % of the work */
const boosted = (r, T) => Math.floor(P0 * (1 + span(r, 0.86, 0.92, 0.01) * (T / T0 - 1)) ** 3.5);

/* ---------- m4.corr: corrected flow W√(T/288.15) ÷ (P/101.325), corrected speed N ÷ √(T/288.15) ---------- */
S['m4.corr'] = {
  title: 'Corrected flow and corrected speed', short: 'Corrected flow', unit: 'm4', pic: p => window.M4P && window.M4P.probe ? window.M4P.probe(p) : '',
  gen: problems('m4.corr', ['hpc', 'fan', 'speed', 'turbo', 'back'], (k, r, solo) => {
    const T = { hpc: () => span(r, 310, 390, 1), fan: () => span(r, 248, 318, 1), speed: () => span(r, 310, 390, 1), turbo: () => span(r, 270, 318, 1), back: () => span(r, 250, 318, 1) }[k](), q = rt(T / T0);
    if (Math.abs(q - 1) < 0.02) return null;
    const root = { label: '√(T ÷ 288.15 K) (4 decimals)', show: `√(${sig(T)} K ÷ 288.15 K)`, v: q, unit: '', tol4: true, traps: [[T / T0, 'Take the square root of the temperature ratio.'], [1 / q, 'Inverted: the measured temperature goes on top.']] };
    if (k === 'speed') { const N = span(r, 7200, 15800, 10), P = boosted(r, T), a = N / q, tol = rel(a, 0.007), near = soft([N / f3(q), N / f3(rt(f3(T / T0)))], a, tol);
      return { m: 'speed', tri: { T, N }, ctx: `The shaft of a high-pressure compressor turns at ${sig(N)} rpm. The air comes in at ${sig(T)} K and ${sig(P)} kPa. What is its corrected speed? ${REF}${tell(solo, 'Corrected speed = N ÷ √(T ÷ 288.15 K).')}`,
        givens: [['shaft speed N', N, 'rpm'], ['inlet temperature T', T, 'K'], ['inlet pressure P', P, 'kPa']],
        steps: [root, { label: 'Corrected speed', show: `${sig(N)} rpm ÷ ${q.toFixed(4)}`, v: a, unit: 'rpm', tol, traps: near }], ask: 'Corrected speed', ans: a, unit: 'rpm', tol,
        traps: [[N * q, 'For the speed, divide by the square root. Only the flow is multiplied by it.'], [N / (T / T0), 'Take the square root of the temperature ratio.'], [N * q / (P / P0), 'That is the rule for the flow. The speed needs only the temperature.'], [N / q / (P / P0), 'The pressure does not change the corrected speed.'], ...near],
        hints: ['What matters is the blade speed compared with the speed of sound. That depends on the temperature only.', 'The speed of sound goes with √T.', 'Divide the shaft speed by √(T ÷ 288.15 K).'],
        sense: `The air is hotter than on the standard day, so the corrected speed is lower than the real one. You did not need the pressure.` }; }
    const back = k === 'back', P = { hpc: () => boosted(r, T), fan: () => span(r, 68, 99, 0.5), turbo: () => span(r, 70, 99, 0.5), back: () => span(r, 70, 99, 0.5) }[k](), d = P / P0;
    const W = { hpc: () => span(r, 38, 125, 0.5), fan: () => span(r, 180, 1250, 5), turbo: () => span(r, 0.12, 0.62, 0.01), back: () => span(r, 200, 1300, 5) }[k](), w0 = fix(W, k === 'turbo' ? 2 : 1), a = back ? w0 * d / q : w0 * q / d, tol = rel(a, 0.007), near1 = Math.abs(a / w0 - 1) < 0.01;
    const ctx = { hpc: `Probes in front of a high-pressure compressor measure ${sig(w0)} kg/s of air at ${sig(T)} K and ${sig(P)} kPa.`, fan: `The fan of an engine takes in ${sig(w0)} kg/s of air at ${sig(T)} K and ${sig(P)} kPa.`, turbo: `The compressor of a truck’s turbocharger takes in ${sig(w0)} kg/s of air at ${sig(T)} K and ${sig(P)} kPa.`,
      back: `An engine’s map gives a corrected flow of ${sig(w0)} kg/s. Today the air comes in at ${sig(T)} K and ${sig(P)} kPa.` }[k];
    const rule = back ? 'Measured flow = corrected flow × (P ÷ 101.325 kPa) ÷ √(T ÷ 288.15 K).' : 'Corrected flow = W × √(T ÷ 288.15 K) ÷ (P ÷ 101.325 kPa).', g = (Q, D) => back ? w0 * D / Q : w0 * Q / D;
    /* why the flow differs: the density (P/T), and the speed of sound (√T). On a cold day at low pressure the two pull different ways */
    const dense = d / (q * q), more = back ? a > w0 : a < w0, air = () => (dense > 1) === more ? `Today’s air is ${dense > 1 ? 'denser' : 'thinner'} than on a standard day.` : `Today’s air is a little ${dense > 1 ? 'denser' : 'thinner'} than on a standard day, but sound travels ${q < 1 ? 'more slowly' : 'faster'} in it, and that counts more here.`;
    return { m: back ? 'back' : 'flow', tri: { T, P, W: w0, back }, ctx: `${ctx} ${back ? 'How much air really flows, in kg/s?' : 'What is the corrected flow?'} ${REF}${tell(solo, rule)}`,
      givens: [[back ? 'corrected flow' : 'flow W', w0, 'kg/s'], ['inlet temperature T', T, 'K'], ['inlet pressure P', P, 'kPa']],
      steps: [root, { label: 'P ÷ 101.325 kPa (4 decimals)', show: `${sig(P)} kPa ÷ 101.325 kPa`, v: d, unit: '', tol4: true, traps: [[1 / d, 'Inverted: the measured pressure goes on top.']] },
        { label: back ? 'Measured flow' : 'Corrected flow', show: back ? `${sig(w0)} kg/s × ${d.toFixed(4)} ÷ ${q.toFixed(4)}` : `${sig(w0)} kg/s × ${q.toFixed(4)} ÷ ${d.toFixed(4)}`, v: a, unit: 'kg/s', tol }],
      ask: back ? 'Measured flow' : 'Corrected flow', ans: a, unit: 'kg/s', tol,
      traps: [[g(q, 1 / d), back ? 'Turn the pressure round: denser air today means more kilograms.' : 'Turn the pressure round: divide by P ÷ 101.325 kPa.'], [g(1 / q, d), back ? 'Turn the temperature round: divide by √(T ÷ 288.15 K).' : 'Turn the temperature round: multiply by √(T ÷ 288.15 K).'], [g(q * q, d), 'Take the square root of the temperature ratio.'], [g(q, 1), 'You left out the pressure.'], [g(1, d), 'You left out the temperature.'], ...(back ? [[w0 * q / d, 'That corrects the flow once more. Here the corrected flow is given: turn the rule round.']] : [])],
      hints: [back ? 'The corrected flow is what would flow on a standard day. You want today’s flow.' : 'What would flow at the same point on a standard day?', 'Use the square root of the temperature ratio, and the pressure ratio as it is.', rule],
      sense: near1 ? 'Temperature and pressure nearly cancel today, so the two flows are almost equal.' : { hpc: 'The booster has already squeezed this air, so the corrected flow is smaller than the measured one.', fan: `${air()} ${a > w0 ? 'On a standard day, more would flow.' : 'On a standard day, less would flow.'}`, turbo: 'A truck’s turbocharger takes a fraction of a kilogram each second.', back: `${air()} ${a < w0 ? 'So fewer kilograms flow than on a standard day.' : 'So more kilograms flow than on a standard day.'}` }[k] };
  })
};

/* ---------- m4.margin: SM = (PR surge − PR) ÷ PR, at the same corrected flow ---------- */
S['m4.margin'] = {
  title: 'Surge margin', unit: 'm4', pic: p => window.M4P && window.M4P.gap ? window.M4P.gap(p) : '',
  gen: problems('m4.margin', ['hpc', 'probe', 'most', 'fan', 'turbo'], (k, r, solo) => {
    const D = { hpc: [9, 19, 0.12, 0.28], probe: [8, 18, 0.10, 0.26], most: [8, 19, 0.10, 0.25], fan: [1.35, 1.75, 0.08, 0.2], turbo: [1.8, 3.4, 0.09, 0.3] }[k], d = 2;
    const p25 = k === 'probe' ? span(r, 110, 240, 1) : 0, p0 = span(r, D[0], D[1], 0.01), P3 = p25 ? rnd(p25 * p0) : 0, p = p25 ? P3 / p25 : fix(p0, d), s = fix(p * (1 + span(r, D[2], D[3], 0.001)), d);
    if (k === 'most') { const m = span(r, 10, 25, 1), a = s / (1 + m / 100), tol = rel(a, 0.006), who = 'A high-pressure compressor';
      return { m: 'most', tri: { s, most: true }, ctx: `${who} surges at a pressure ratio of ${two(s)} at today’s corrected flow. The rules ask for a surge margin of at least ${sig(m)} %. What is the highest pressure ratio it may work at?${tell(solo, 'Surge margin = (surge − working) ÷ working.')}`,
        givens: [['pressure ratio at surge', s, '', two(s)], ['surge margin asked for', m, '%']],
        steps: [{ label: 'Surge ÷ working', show: `1 + ${sig(m)} ÷ 100`, v: 1 + m / 100, unit: '', tol: 0.0006 }, { label: 'Highest pressure ratio', show: `${two(s)} ÷ ${two(1 + m / 100)}`, v: a, unit: '', tol }], ask: 'Highest pressure ratio', limit: 'max', ans: a, unit: RATIO, tol,
        traps: [[s * (1 - m / 100), 'That takes the percent of the surge value. The margin counts from the working value: divide by 1 + margin.'], [s * (1 + m / 100), 'That lies above surge. Divide by 1 + margin.'], [s / (m / 100), 'Divide by 1 + margin, not by the margin alone.']],
        hints: ['The surge value is the working value plus the margin.', `So surge = working × (1 + ${sig(m)} ÷ 100).`, 'Divide the surge value by that.'],
        sense: 'Check it: add the margin to your answer and you are back at surge.' }; }
    const gap = s - p, a = 100 * gap / p, tol = Math.max(rel(a, 0.012), 0.06), out = k === 'hpc' ? span(r, 70, 101, 1) : 0;
    const who = { hpc: `A high-pressure compressor works at a pressure ratio of ${two(p)}. The outside pressure is ${sig(out)} kPa.`, probe: `Probes measure ${sig(p25)} kPa in front of a high-pressure compressor and ${sig(P3)} kPa behind it.`, fan: `A fan works at a pressure ratio of ${two(p)}.`, turbo: `A turbocharger’s compressor works at a pressure ratio of ${two(p)}.` }[k];
    const near = soft([100 * (f3(s / p) - 1), 100 * f3(f3(s) - f3(p)) / f3(p), 100 * f3(s - f3(p)) / f3(p), 100 * f3(s - f3(p)) / p, 100 * (f3(s / f3(p)) - 1)], a, tol), gapTol = p25 ? Math.max(rel(gap, 0.01), 0.0055) : rel(gap, 0.01);
    const q = p25 ? p : 0, steps = [{ label: 'The gap to surge', show: `${two(s)} − ${p25 ? g5(p) : two(p)}`, v: gap, unit: '', tol: gapTol, traps: soft([s - f3(p), f3(s) - f3(p)], gap, gapTol) }, { label: 'Surge margin', show: `${sig(gap)} ÷ ${p25 ? sig(p) : two(p)} × 100`, v: a, unit: '%', tol, traps: near }];
    return { m: p25 ? 'probe' : 'gap', tri: { s, p, probe: !!p25 }, ctx: `${who} At the same corrected flow it surges at ${two(s)}. What is its surge margin, in percent?${tell(solo, 'Surge margin = (surge − working) ÷ working.')}`,
      givens: [...(p25 ? [['inlet pressure', p25, 'kPa'], ['exit pressure', P3, 'kPa']] : [['working pressure ratio', p, '', two(p)]]), ['pressure ratio at surge', s, '', two(s)], ...(out ? [['outside pressure', out, 'kPa']] : [])],
      steps: [...(p25 ? [{ label: 'Working pressure ratio (4 figures)', show: `${sig(P3)} kPa ÷ ${sig(p25)} kPa`, v: q, unit: '', tol: rel(q, 0.0025), traps: [[1 / q, 'Inverted: the exit pressure goes on top.']] }] : []), ...steps],
      ask: 'Surge margin', ans: a, unit: '%', tol,
      traps: [[100 * gap / s, 'You divided by the surge value. The margin counts from the working value.'], [gap / p, 'That is the ratio. The question asks for percent: × 100.'], [100 * s / p, 'That is surge as a percent of working. Take away 100.'], ...(gap > 0.3 ? [[100 * gap, 'Now divide the gap by the working pressure ratio.']] : []), ...near],
      hints: ['How far is it from the working point up to surge?', 'Take the gap, surge − working.', 'Divide the gap by the working pressure ratio. Then × 100.'],
      sense: { hpc: 'You did not need the outside pressure: the margin compares two pressure ratios of the compressor.', probe: 'The margin falls when the blades wear or the wind disturbs the inlet.', fan: 'A fan’s pressure ratio is small, so its gap to surge looks small too. What counts is the share.', turbo: 'A turbocharger has surge too: that is why many have a valve that lets air out.' }[k] };
  })
};

/* ---------- m4.line: PR₂ = PR₁ × (w₂/w₁) × √(τ₂/τ₁), τ = T₄/T₂₅ (choked turbine) ---------- */
S['m4.line'] = {
  title: 'The working line of a choked turbine', short: 'The working line', unit: 'm4', pic: p => window.M4P && window.M4P.two ? window.M4P.two(p) : '',
  gen: problems('m4.line', ['down', 'temps', 'measured', 'up', 'power'], (k, r, solo) => {
    const up = k === 'up', temps = k === 'temps' || k === 'measured', A = { PR: fix(span(r, 13, 22, 0.1), 1), w: fix(span(r, 34, 72, 0.1), 1), t: span(r, 4.5, 5.2, 0.01) }, f = span(r, 0.66, 0.9, 0.005), B = { w: fix(A.w * f, 1), t: A.t * (1 - 0.6 * (1 - f)) + span(r, -0.06, 0.06, 0.01) };
    if (k === 'power') { A.PR = fix(span(r, 14, 24, 0.1), 1); A.w = fix(span(r, 60, 130, 0.5), 1); B.w = fix(A.w * f, 1); }
    const Ta = span(r, 350, 385, 1), Tb = rnd(Ta * (1 - 0.5 * (1 - f))), T4a = rnd(A.t * Ta, 5), T4b = rnd(B.t * Tb, 5), ta = temps ? T4a / Ta : fix(A.t, 2), tb = temps ? T4b / Tb : fix(B.t, 2);
    if (T4a > 1950) return null;
    const pr0 = A.PR * B.w / A.w * rt(tb / ta); let [p1, w1, t1, w2, t2] = [A.PR, A.w, ta, B.w, tb], [T1, t4, T2, u4] = [Ta, T4a, Tb, T4b];
    if (up) [p1, w1, t1, w2, t2] = [fix(pr0, 1), B.w, tb, A.w, ta];
    let P2 = 0, W2 = 0, wc = w2; if (k === 'measured') { P2 = boosted(r, T2); W2 = fix(w2 * (P2 / P0) / rt(T2 / T0), 1); wc = W2 * rt(T2 / T0) / (P2 / P0); }
    const wr = wc / w1, q = rt(t2 / t1), a = p1 * wr * q, tol = rel(a, 0.012), who = k === 'power' ? 'The compressor of a power station’s gas turbine' : 'A high-pressure compressor';
    const S4 = v => temps ? sig(v) : two(v), at = (T, v) => temps ? `T₄ is ${sig(v)} K and the compressor’s inlet is at ${sig(T)} K` : '';
    const one = temps ? `the gas at the turbine has ${sig(t4)} K and the air at the compressor’s inlet ${sig(T1)} K` : `T₄ ÷ T₂₅ is ${two(t1)}`, other = temps ? `the gas has ${sig(u4)} K and the inlet air ${sig(T2)} K` : `T₄ ÷ T₂₅ is ${two(t2)}`;
    return { m: k === 'measured' ? 'measured' : temps ? 'temps' : 'ratio', tri: { p1, w1, w2: k === 'measured' ? 0 : w2, up }, ctx: `${who} works at a pressure ratio of ${sig(p1)} and a corrected flow of ${sig(w1)} kg/s; ${one}. The turbine’s nozzles are choked. ${up ? 'At more thrust' : k === 'power' ? 'At part load' : 'At less thrust'}, ${k === 'measured' ? `${sig(W2)} kg/s are measured at the inlet, at ${sig(P2)} kPa` : `the corrected flow is ${sig(w2)} kg/s`}, and ${other}. What is the pressure ratio there?${k === 'measured' ? ` ${REF}` : ''}${tell(solo, 'PR ÷ (corrected flow × √(T₄ ÷ T₂₅)) stays the same.')}`,
      givens: [['pressure ratio, first', p1, ''], ['corrected flow, first', w1, 'kg/s'], ...(temps ? [['T₄, first', t4, 'K'], ['T₂₅, first', T1, 'K']] : [['T₄ ÷ T₂₅, first', t1, '', two(t1)]]), ...(k === 'measured' ? [['measured flow, second', W2, 'kg/s'], ['inlet pressure, second', P2, 'kPa']] : [['corrected flow, second', w2, 'kg/s']]), ...(temps ? [['T₄, second', u4, 'K'], ['T₂₅, second', T2, 'K']] : [['T₄ ÷ T₂₅, second', t2, '', two(t2)]])],
      steps: [...(k === 'measured' ? [{ label: 'Corrected flow, second', show: `${sig(W2)} kg/s × √(${sig(T2)} K ÷ 288.15 K) ÷ (${sig(P2)} kPa ÷ 101.325 kPa)`, v: wc, unit: 'kg/s', traps: [[W2, 'That is the measured flow. Correct it first.']] }] : []),
        ...(temps ? [{ label: 'T₄ ÷ T₂₅, first', show: `${sig(t4)} K ÷ ${sig(T1)} K`, v: t1, unit: '', tol: rel(t1, 0.004) }, { label: 'T₄ ÷ T₂₅, second', show: `${sig(u4)} K ÷ ${sig(T2)} K`, v: t2, unit: '', tol: rel(t2, 0.004) }] : []),
        { label: 'Second flow ÷ first flow', show: `${sig(wc)} kg/s ÷ ${sig(w1)} kg/s`, v: wr, unit: '', traps: [[1 / wr, 'Inverted: the point you look for goes on top.']] },
        { label: 'Square root of the two T₄ ÷ T₂₅', show: `√(${S4(t2)} ÷ ${S4(t1)})`, v: q, unit: '', tol: rel(q, 0.006), traps: [[t2 / t1, 'Take the square root.'], [1 / q, 'Inverted: the point you look for goes on top.']] },
        { label: 'Pressure ratio', show: `${sig(p1)} × ${sig(wr)} × ${sig(q)}`, v: a, unit: '', tol }],
      ask: 'Pressure ratio', ans: a, unit: RATIO, tol,
      traps: [[p1 * wr, 'You left out the temperatures: hotter gas needs more pressure to get through.'], [p1 * wr * q * q, 'Take the square root of the temperature part.'], [p1 * wr / q, 'The temperature part is the wrong way round.'], [p1 / wr * q, 'The flow part is the wrong way round: more flow needs more pressure.'], [p1 * q, 'You left out the flow.'], ...(temps ? [[p1 * wr * rt(u4 / t4), 'Use T₄ ÷ T₂₅ at both points, not T₄ alone.']] : []), ...(k === 'measured' ? [[p1 * W2 / w1 * q, 'Correct the measured flow first: the map uses corrected flow.']] : [])],
      hints: ['The choked nozzles let the same amount through at every setting, if you count it with pressure and √temperature.', 'So PR ÷ (corrected flow × √(T₄ ÷ T₂₅)) has one value at both points.', 'New PR = old PR × (new flow ÷ old flow) × √(new T₄ ÷ T₂₅ over old).'],
      sense: up ? 'More flow and hotter gas both need more pressure, so the point moves up the working line.' : 'Less flow and cooler gas both need less pressure, so the point moves down the working line.' };
  })
};

/* ---------- m4.fuel: T₄ at the end of the speed line = T₄ × ((PRs/PR)(w/ws)/(1 − b))² ---------- */
S['m4.fuel'] = {
  title: 'The gas temperature that brings surge', short: 'How hot before surge', unit: 'm4', pic: p => window.M4P && window.M4P.jump ? window.M4P.jump(p) : '',
  gen: problems('m4.fuel', ['shut', 'bleed', 'rise', 'speed', 'small'], (k, r, solo) => {
    const small = k === 'small', p = fix(small ? span(r, 5.5, 8.5, 0.01) : span(r, 8.5, 14.5, 0.01), 2), w = fix(small ? span(r, 2.4, 5.8, 0.01) : span(r, 24, 58, 0.1), small ? 2 : 1), pe = fix(p * span(r, 1.05, 1.12, 0.001), 2), we = fix(w * span(r, 0.93, 0.97, 0.001), small ? 2 : 1), T = span(r, 1150, 1420, 5), N = k === 'speed' ? span(r, 7600, 12400, 10) : 0, B = k === 'bleed' || small ? span(r, 3, 10, 1) : 0, b = B / 100;
    const P = pe / p, Q = w / we, n = P * Q / (1 - b), Ts = T * n * n, rise = k === 'rise', a = rise ? Ts - T : Ts, tol = rise ? rel(a, 0.015) : rel(a, 0.0075);
    if (P < 1.045 || Q < 1.025 || Ts > 1870) return null;   /* the lesson's gas limit is 1,873 K: above it, the turbine would come first */
    const near = [T * (f3(P) * f3(Q) / (1 - b)) ** 2, T * f3(f3(P) * f3(Q) / (1 - b)) ** 2, T * f3(n) ** 2, T * f3(f3(n) ** 2), T * f3(n * n), f3(f3(T * f3(P) ** 2) * f3(Q) ** 2) / (1 - b) ** 2, f3(T * f3(P) ** 2) * f3(Q) ** 2 / (1 - b) ** 2, f3(Ts), f3(T * P * P) * Q * Q / (1 - b) ** 2, f3(f3(T * P * P) * Q * Q / (1 - b) ** 2)], tS = rise ? rel(Ts, 0.0075) : tol;
    const who = small ? 'A helicopter engine’s compressor' : 'A high-pressure compressor', is = `${who} works at a pressure ratio of ${two(p)} and a corrected flow of ${sig(w)} kg/s, with gas of ${sig(T)} K at the turbine.${N ? ` Its shaft turns at ${sig(N)} rpm.` : ''}`, f = x => rise ? x - T : x;
    const rule = `T₄ at surge = T₄ × ((PR at surge ÷ PR) × (flow ÷ flow at surge)${B ? ' ÷ (1 − b)' : ''})²`;
    return { m: B ? 'bleed' : rise ? 'rise' : 'shut', tri: { p, w, pe, we }, ctx: `${is} The nozzles are choked. The fuel jumps up before the shaft can speed up: surge comes at ${two(pe)} and ${sig(we)} kg/s.${B ? ` A bleed valve lets out ${sig(B)} % of the air behind the compressor.` : ''} ${rise ? 'By how many kelvin can the gas get hotter before surge?' : 'At what gas temperature does it surge?'}${B ? ' The temperature before the jump is for the closed valve.' : ''}${tell(solo, `${rule}.`)}`,
      givens: [['pressure ratio now', p, '', two(p)], ['corrected flow now', w, 'kg/s'], ['pressure ratio at surge', pe, '', two(pe)], ['corrected flow at surge', we, 'kg/s'], ['T₄ now', T, 'K'], ...(B ? [['bleed b', B, '%']] : []), ...(N ? [['shaft speed', N, 'rpm']] : [])],
      steps: [{ label: 'Pressure ratios, surge ÷ now (4 decimals)', show: `${two(pe)} ÷ ${two(p)}`, v: P, unit: '', tol4: true, traps: [[1 / P, 'Inverted: the value at surge goes on top.']] }, { label: 'Flows, now ÷ surge (4 decimals)', show: `${sig(w)} kg/s ÷ ${sig(we)} kg/s`, v: Q, unit: '', tol4: true, traps: [[1 / Q, 'Inverted: less flow at surge leaves room for hotter gas, so the flow now goes on top.']] },
        { label: B ? 'Both multiplied, ÷ (1 − b) (4 decimals)' : 'Both multiplied (4 decimals)', show: `${P.toFixed(4)} × ${Q.toFixed(4)}${B ? ` ÷ ${two(1 - b)}` : ''}`, v: n, unit: '', tol: 0.0012, tol4: true, traps: B ? [[P * Q, 'Now divide by 1 − b: only that share of the air reaches the turbine.'], [P * Q * (1 - b), 'Divide by 1 − b: with less air, the gas may be hotter.']] : [] },
        { label: 'T₄ at surge', show: `${sig(T)} K × ${n.toFixed(4)}²`, v: Ts, unit: 'K', tol: tS, traps: soft(near, Ts, tS) }, ...(rise ? [{ label: 'How much hotter', show: `${sig(Ts)} K − ${sig(T)} K`, v: a, unit: 'K', tol, traps: soft(near.map(f), a, tol) }] : [])],
      ask: rise ? 'Rise in gas temperature' : 'Gas temperature at surge', ans: a, unit: 'K', tol,
      traps: [[f(T * n), 'Square it: the flow through choked nozzles goes with 1 ÷ √T₄.'], [f(T * (P / (1 - b)) ** 2), 'You left out the flow: along the speed line it falls too, so there is room for hotter gas.'], [f(T * (P / Q / (1 - b)) ** 2), 'The flows are the wrong way round: flow now ÷ flow at surge.'], ...(rise ? [[Ts, 'That is the temperature at surge. The question asks how much hotter it is than now.']] : []), ...(B ? [[T * (P * Q) ** 2, 'That is with the bleed valve shut.'], [T * (P * Q * (1 - b)) ** 2, 'Divide by (1 − b)²: with less air through the nozzles, the gas may be hotter.'], [T * (P * Q) ** 2 / (1 - b), 'The share 1 − b is squared too.']] : []),
        ...soft(near.map(f), a, tol)],
      hints: ['The gas flow, the pressure and the temperature at the choked nozzles are tied together.', 'Hotter gas needs more pressure or less flow. Compare surge with now: pressure ratios, and flows.', `${rule}. ${rise ? 'Then take away T₄ now.' : ''}`.trim()],
      sense: `${N ? 'You did not need the shaft speed: in the first moment it stays the same, and the point moves along its speed line. ' : ''}${B ? 'With the valve shut, surge comes at a lower gas temperature.' : 'The fuel control must stay clearly below this.'}` };
  })
};

/* ---------- m4.derive ---------- */
const v = { W: [2, 1200], T: [240, 400], P: [60, 260], Tr: [280, 295], Pr: [98, 104], N: [3000, 16000], w: [20, 120], PR: [5, 20], PRs: [6, 26], M: [0.08, 0.3], ws: [18, 110], T4: [1100, 1500], t1: [4.4, 5.2], t2: [3.6, 4.4], w1: [40, 80], w2: [20, 60], b: [0.02, 0.2], TL: [1600, 1950], k: [0.12, 0.16], T25: [300, 390], Nc: [6000, 15000], W1: [20, 120], T1: [250, 300], T2: [305, 390], P1: [60, 100], P2: [105, 260], d: [0.01, 0.06] };
const vs = (...a) => Object.fromEntries(a.map(k => [k, v[k]]));
S['m4.derive'] = {
  title: 'Derive and rearrange map relations', short: 'Derive the map rules', unit: 'm4', kind: 'formula',
  method: 'Method: write the rule you know, say what stays the same, then get the quantity asked for on its own.',
  gen(r, o) {
    const NM = ' Type PRs for the pressure ratio at surge and PR for the one now.', NW = ' Type w for the corrected flow now and ws for the one at surge.';
    return pv('m4.derive', [
      { m: 'corr', easy: true, ctx: 'A compressor takes in the flow W at the temperature T and the pressure P. The standard day has Tr and Pr. Write the corrected flow using W, T, P, Tr and Pr.', ask: 'corrected flow =', expr: 'W*sqrt(T/Tr)/(P/Pr)', vars: vs('W', 'T', 'P', 'Tr', 'Pr'),
        traps: [['W*sqrt(T/Tr)*(P/Pr)', 'Divide by P/Pr: high pressure packs in more kilograms.'], ['W*(T/Tr)/(P/Pr)', 'The temperature ratio goes under a square root.'], ['W/sqrt(T/Tr)/(P/Pr)', 'Multiply by the root: hot air is thin, so on a standard day more would flow.']], hints: ['Two things change with the day: temperature and pressure.', 'The temperature part is √(T/Tr).', 'Multiply by the temperature part. Divide by P/Pr.'],
        work: ['Temperature part: √(T/Tr)', 'Pressure part: P/Pr', 'Corrected flow: W × √(T/Tr) ÷ (P/Pr)'], show: 'Corrected flow = W√(T/Tr)/(P/Pr)' },
      { m: 'corr', ctx: 'A map gives the corrected flow w. The air comes in at the temperature T and the pressure P; the standard day has Tr and Pr. Write the flow W that is really measured.', ask: 'W =', expr: 'w*(P/Pr)/sqrt(T/Tr)', vars: vs('w', 'T', 'P', 'Tr', 'Pr'),
        traps: [['w*sqrt(T/Tr)/(P/Pr)', 'That is the rule for correcting a flow. Here the corrected flow is given: turn it round.'], ['w*(P/Pr)*sqrt(T/Tr)', 'Divide by the root: hot air is thin, so fewer kilograms flow.'], ['w*(P/Pr)/(T/Tr)', 'The temperature ratio goes under a square root.']], hints: ['Start from w = W√(T/Tr)/(P/Pr).', 'Multiply both sides by P/Pr.', 'Then divide both sides by √(T/Tr).'],
        work: ['w = W√(T/Tr)/(P/Pr)', 'w × P/Pr = W√(T/Tr)', 'W = w × (P/Pr) ÷ √(T/Tr)'], show: 'W = w(P/Pr)/√(T/Tr)' },
      { m: 'corr', ctx: 'A map gives the corrected shaft speed Nc. The air comes in at the temperature T; the standard day has Tr. Write the shaft speed N that the engine must really turn at.', ask: 'N =', expr: 'Nc*sqrt(T/Tr)', vars: vs('Nc', 'T', 'Tr'),
        traps: [['Nc/sqrt(T/Tr)', 'That is the rule for correcting a speed. Here the corrected speed is given: turn it round.'], ['Nc*T/Tr', 'The temperature ratio goes under a square root.']], hints: ['Start from Nc = N/√(T/Tr).', 'Multiply both sides by √(T/Tr).'],
        work: ['Nc = N/√(T/Tr)', 'N = Nc × √(T/Tr)'], show: 'N = Nc √(T/Tr): on a hot day, the shaft must turn faster for the same point.' },
      { m: 'corr', ctx: 'A compressor runs at the same point of its map on two days. On the first day, the flow is W1 at T1 and P1. On the second day, the air comes in at T2 and P2. Write the flow W2 of the second day.', ask: 'W2 =', expr: 'W1*(P2/P1)*sqrt(T1/T2)', vars: vs('W1', 'T1', 'P1', 'T2', 'P2'),
        traps: [['W1*(P2/P1)*sqrt(T2/T1)', 'The temperatures are the wrong way round: on the hotter day, less air flows.'], ['W1*(P1/P2)*sqrt(T1/T2)', 'The pressures are the wrong way round: higher pressure packs in more air.'], ['W1*(P2/P1)*(T1/T2)', 'The temperature ratio goes under a square root.'], ['W1*(P2/P1)', 'The temperature is missing.']], hints: ['The same point means the same corrected flow.', 'W1√T1/P1 = W2√T2/P2. The standard day cancels.', 'Get W2 on its own.'],
        work: ['W1√T1/P1 = W2√T2/P2', 'W2 = W1 × (P2/P1) × √(T1/T2)'], show: 'W2 = W1 (P2/P1) √(T1/T2)' },
      { m: 'margin', ctx: `A compressor works at the pressure ratio PR and surges at PRs, at the same corrected flow. Write its surge margin as a ratio, not in percent.${NM}`, ask: 'margin =', expr: '(PRs - PR)/PR', vars: vs('PR', 'PRs'),
        traps: [['(PRs - PR)/PRs', 'The margin counts from the working value: divide by PR.'], ['PRs/PR', 'Take away 1: only the gap counts.'], ['(PR - PRs)/PR', 'Surge lies above: surge minus working, so the margin is positive.'], ['PRs - PR', 'Divide the gap by the working value.']], hints: ['Start with the gap up to surge.', 'The gap is PRs − PR.', 'Compare it with the working value.'],
        work: ['Gap: PRs − PR', 'Margin: (PRs − PR)/PR'], show: 'Margin = (PRs − PR)/PR = PRs/PR − 1' },
      { m: 'margin', ctx: 'A compressor surges at the pressure ratio PRs. It must keep the surge margin M (a ratio, not percent). Write the highest pressure ratio PR it may work at.', ask: 'PR =', expr: 'PRs/(1 + M)', vars: vs('PRs', 'M'),
        traps: [['PRs*(1 - M)', 'That takes the margin from the surge value. It counts from the working value: divide by 1 + M.'], ['PRs*(1 + M)', 'That lies above surge. Divide instead.'], ['PRs/M', 'Divide by 1 + M, not by M alone.']], hints: ['Start from M = PRs/PR − 1.', 'Then PRs/PR = 1 + M.', 'Get PR on its own.'],
        work: ['M = PRs/PR − 1', 'PRs/PR = 1 + M', 'PR = PRs/(1 + M)'], show: 'PR = PRs/(1 + M)' },
      { m: 'margin', ctx: 'A new compressor has the surge margin M (a ratio, not percent). Wear then lowers its surge line by the share d, for example 0.03. The working point stays where it was. Write the margin that is left.', ask: 'margin left =', expr: '(1 + M)*(1 - d) - 1', vars: vs('M', 'd'),
        traps: [['M*(1 - d)', 'The wear lowers the surge value, not the margin itself. The surge value is PR × (1 + M).'], ['M - d', 'Close, but not exact. The share d is taken from the surge value, which is 1 + M times the working value.'], ['(1 + M)*(1 - d)', 'That is surge ÷ working. Take away 1.']], hints: ['Surge ÷ working was 1 + M.', 'Wear multiplies it by 1 − d.', 'Then take away 1.'],
        work: ['Before: PRs/PR = 1 + M', 'Worn: PRs/PR = (1 + M)(1 − d)', 'Margin left = (1 + M)(1 − d) − 1'], show: 'Margin left = (1 + M)(1 − d) − 1' },
      { m: 'choked', ctx: 'The turbine’s nozzles are choked, so PR ÷ (w × √(T4/T25)) always equals the number k. Write PR using k, w, T4 and T25.', ask: 'PR =', expr: 'k*w*sqrt(T4/T25)', vars: vs('k', 'w', 'T4', 'T25'),
        traps: [['k*w*T4/T25', 'The temperature ratio goes under the square root.'], ['k*w/sqrt(T4/T25)', 'Hotter gas needs more pressure: multiply by the root.'], ['w*sqrt(T4/T25)/k', 'k multiplies: PR = k × the rest.']], hints: ['Write the rule: PR ÷ (w√(T4/T25)) = k.', 'Multiply both sides by what is under PR.', 'PR = k × w × √(T4/T25).'],
        work: ['PR/(w√(T4/T25)) = k', 'PR = k w √(T4/T25)'], show: 'PR = k w √(T4/T25): the rule of the choked nozzles. More flow or hotter gas needs more pressure.' },
      { m: 'choked', ctx: 'The turbine’s nozzles are choked, so PR ÷ (w × √(T4/T25)) always equals the number k. Write the gas temperature T4 using PR, k, w and T25.', ask: 'T4 =', expr: 'T25*(PR/(k*w))^2', vars: vs('PR', 'k', 'w', 'T25'),
        traps: [['T25*PR/(k*w)', 'Square it to get rid of the root.'], ['T25*(k*w/PR)^2', 'Inverted: more pressure lets hotter gas through, so PR goes on top.'], ['T25*PR^2/(k*w)', 'Square k and w too.'], ['(PR/(k*w))^2', 'That is T4/T25. Multiply by T25.']], hints: ['Get the root on its own first.', '√(T4/T25) = PR/(k w).', 'Square both sides. Then multiply by T25.'],
        work: ['√(T4/T25) = PR/(k w)', 'T4/T25 = (PR/(k w))²', 'T4 = T25 × (PR/(k w))²'], show: 'T4 = T25(PR/(k w))²' },
      { m: 'choked', ctx: 'A compressor with a choked turbine moves from the corrected flow w1 to w2. T₄ ÷ T₂₅ changes from t1 to t2. The pressure ratio was PR. Write the new pressure ratio using PR, w1, w2, t1 and t2.', ask: 'new PR =', expr: 'PR*(w2/w1)*sqrt(t2/t1)', vars: vs('PR', 'w1', 'w2', 't1', 't2'),
        traps: [['PR*(w2/w1)*(t2/t1)', 'Take the square root of the temperature part.'], ['PR*(w1/w2)*sqrt(t2/t1)', 'The flows are the wrong way round: more flow needs more pressure.'], ['PR*(w2/w1)*sqrt(t1/t2)', 'The temperatures are the wrong way round.'], ['PR*(w2/w1)', 'The temperature part is missing.']], hints: ['Write the rule at both points. The number k is the same.', 'PR/(w1√t1) = new PR/(w2√t2).', 'Get the new PR on its own.'],
        work: ['PR/(w1√t1) = new PR/(w2√t2)', 'new PR = PR × (w2/w1) × √(t2/t1)'], show: 'New PR = PR (w2/w1) √(t2/t1)' },
      { m: 'surge', ctx: `The nozzles are choked. More fuel comes, and the shaft has not sped up yet: the point runs along its speed line up to surge. The gas has T4 now. Write its temperature at surge.${NM}${NW}`, ask: 'T4 at surge =', expr: 'T4*(PRs*w/(PR*ws))^2', vars: vs('T4', 'PRs', 'PR', 'w', 'ws'),
        traps: [['T4*PRs*w/(PR*ws)', 'Square it: the root of T4 stands in the rule.'], ['T4*(PRs/PR)^2', 'The flow falls along the speed line. Put w/ws in too.'], ['T4*(PRs*ws/(PR*w))^2', 'The flows are the wrong way round.'], ['T4*(PR*ws/(PRs*w))^2', 'Inverted: at surge the gas is hotter than now.']], hints: ['Write PR/(w√T4) for now and for surge. The two are equal.', 'Get √(T4 at surge ÷ T4) on its own.', 'It equals (PRs/PR) × (w/ws). Square it.'],
        work: ['PR/(w√T4) = PRs/(ws√(T4 at surge))', '√(T4 at surge/T4) = (PRs/PR)(w/ws)', 'T4 at surge = T4 × ((PRs/PR)(w/ws))²'], show: 'T4 at surge = T4 ((PRs/PR)(w/ws))²' },
      { m: 'surge', ctx: `The nozzles are choked. More fuel comes, and the shaft has not sped up yet. A bleed valve takes the share b of the compressor’s air away, so only 1 − b reaches the nozzles. With the valve shut, the gas has T4 now. Write its temperature at surge with the valve open.${NM}${NW}`, ask: 'T4 at surge =', expr: 'T4*(PRs*w/(PR*ws*(1 - b)))^2', vars: vs('T4', 'PRs', 'PR', 'w', 'ws', 'b'),
        traps: [['T4*(PRs*w/(PR*ws))^2', 'That is with the valve shut.'], ['T4*(PRs*w*(1 - b)/(PR*ws))^2', 'Divide by 1 − b: with less air, hotter gas fits through.'], ['T4*(PRs*w/(PR*ws))^2/(1 - b)', 'The share 1 − b is squared too.'], ['T4*(PRs*w/(PR*ws*b))^2', 'b is the share that leaves. The nozzles get 1 − b.']], hints: ['At surge the nozzles get ws × (1 − b).', 'Write PR/(flow through the nozzles × √T4) for both cases.', 'Get the root on its own, then square.'],
        work: ['PR/(w√T4) = PRs/(ws(1 − b)√(T4 at surge))', '√(T4 at surge/T4) = (PRs/PR)(w/ws)/(1 − b)', 'T4 at surge = T4 × ((PRs/PR)(w/ws)/(1 − b))²'], show: 'T4 at surge = T4 ((PRs/PR)(w/ws)/(1 − b))²' },
      { m: 'surge', ctx: 'With the bleed valve shut, a compressor surges when the gas reaches the temperature Ts. The gas may go up to TL, which is hotter. Write the smallest share b of the air that the valve must let out, so that surge comes only at TL. The point at surge stays the same.', ask: 'b =', expr: '1 - sqrt(Ts/TL)', vars: { Ts: [1300, 1590], TL: v.TL },
        traps: [['1 - Ts/TL', 'The share 1 − b is squared in the rule. Take the square root.'], ['sqrt(Ts/TL)', 'That is 1 − b, the share that stays.'], ['1 - sqrt(TL/Ts)', 'Inverted: b would be negative.']], hints: ['With bleed, surge comes at Ts/(1 − b)².', 'Set that equal to TL.', 'Get (1 − b)² on its own, take the root, then get b.'],
        work: ['TL = Ts/(1 − b)²', '(1 − b)² = Ts/TL', 'b = 1 − √(Ts/TL)'], show: 'b = 1 − √(Ts/TL)' }
    ], o);
  }
};

/* ---------- m4.greitzer (exam depth): B = U ÷ (2a) × √(V ÷ (A × L)) ---------- */
S['m4.greitzer'] = {
  title: 'Exam question: stall or surge? Greitzer’s B', short: 'Greitzer’s B', unit: 'm4', depth: true,
  gen: problems('m4.greitzer', ['rig', 'core', 'volume', 'pipe'], (k, r, solo) => {
    const core = k === 'core', vol = k === 'volume', D = { rig: { U: [150, 280], A: [0.04, 0.1], L: [0.8, 1.6], V: [0.1, 3] }, core: { U: [330, 410], A: [0.03, 0.06], L: [0.8, 1.4], V: [0.05, 0.25] }, volume: { U: [150, 280], A: [0.04, 0.1], L: [0.8, 1.6], V: [1, 2] }, pipe: { U: [220, 290], A: [0.04, 0.09], L: [6, 16], V: [2, 12] } }[k];
    const U = span(r, ...D.U, 1), A = fix(span(r, ...D.A, 0.001), 3), L = fix(span(r, ...D.L, 0.1), 1), V = fix(span(r, ...D.V, k === 'pipe' ? 0.1 : 0.01), 2), T = core ? span(r, 620, 860, 1) : 0, a = core ? rt(GR * T) : k === 'pipe' ? span(r, 400, 440, 1) : span(r, 335, 348, 1), crit = core ? fix(span(r, 0.3, 0.5, 0.05), 2) : k === 'pipe' ? fix(span(r, 0.5, 0.7, 0.05), 2) : 0.8;
    const x = U / (2 * a), y = rt(V / (A * L)), B = x * y; if (!vol && (B < 0.15 || B > 2.2 || Math.abs(B / crit - 1) < 0.06)) return null;
    const who = { rig: 'A single-stage test compressor', core: 'An engine’s many-stage compressor', volume: 'A single-stage test compressor', pipe: 'A compressor in a gas pipeline' }[k], blows = core ? 'the burner’s space behind it' : k === 'pipe' ? 'the cooler and pipe room behind it' : 'the tank behind it';
    const rule = 'B = U ÷ (2a) × √(V ÷ (A × L))', soundS = { label: 'Speed of sound a', show: `√(1.4 × 287.05 J/(kg·K) × ${sig(T)} K)`, v: a, unit: 'm/s', traps: [[GR * T, 'Take the square root.']] };
    const base = `Exam style. ${who} has the blade speed ${sig(U)} m/s, a duct of area ${sig(A)} m² and length ${sig(L)} m.`, sound = core ? `The air there has a static temperature of ${sig(T)} K.` : `The speed of sound there is ${sig(a)} m/s.`, use = `Use Greitzer’s ${rule}.`;
    const gv = [['blade speed U', U, 'm/s'], ['duct area A', A, 'm²'], ['duct length L', L, 'm']];
    if (vol) { const z = crit / x, ans = A * L * z * z, tol = rel(ans, 0.017);
      return { m: 'volume', ctx: `${base} The tank behind it is not built yet. ${sound} Below B = 0.8 a single stage of this kind stalls but does not surge. ${use} How large may the tank be, in m³, so that B is just 0.8?`,
        givens: [...gv, ['speed of sound a', a, 'm/s'], ['highest B', 0.8, '']],
        steps: [{ label: 'U ÷ (2a)', show: `${sig(U)} m/s ÷ (2 × ${sig(a)} m/s)`, v: x, unit: '', traps: [[2 * x, 'Divide by 2 × the speed of sound.']] }, { label: '√(V ÷ (A × L)) that gives B = 0.8', show: `0.8 ÷ ${sig(x)}`, v: z, unit: '', tol: rel(z, 0.012) }, { label: 'Volume V', show: `${sig(A)} m² × ${sig(L)} m × ${sig(z)}²`, v: ans, unit: 'm³', tol }], ask: 'Largest volume', limit: 'max', ans, unit: 'm³', tol,
        traps: [[A * L * z, 'Square it to get rid of the root.'], [z * z, 'That is V ÷ (A × L). Multiply by A × L.'], [ans / 4, 'Divide by 2a, not by a: the 2 is missing.'], [z * z / (A * L), 'Multiply by A × L, do not divide.']],
        hints: ['Put in what you know. Only √(V ÷ (A × L)) is unknown.', '√(V ÷ (A × L)) = B × 2a ÷ U.', 'Square it. Then multiply by A × L.'], sense: 'A larger tank stores more squeezed air. When the stage gives up, that air rushes back: surge.' }; }
    const tol = rel(B, 0.012);
    return { m: 'B', ctx: `${base} ${blows[0].toUpperCase() + blows.slice(1)} has a volume of ${sig(V)} m³. ${sound} ${use} ${k === 'rig' ? 'For a single stage, B above about 0.8 means surge, below it rotating stall.' : `For this machine, tests put the change from stall to surge at B = ${two(crit)}.`} Find B.`,
      givens: [...gv, ['volume behind it V', V, 'm³'], core ? ['static temperature', T, 'K'] : ['speed of sound a', a, 'm/s']],
      steps: [...(core ? [soundS] : []), { label: 'U ÷ (2a)', show: `${sig(U)} m/s ÷ (2 × ${sig(a)} m/s)`, v: x, unit: '', traps: [[2 * x, 'Divide by 2 × the speed of sound.']] }, { label: '√(V ÷ (A × L))', show: `√(${sig(V)} m³ ÷ (${sig(A)} m² × ${sig(L)} m))`, v: y, unit: '', traps: [[y * y, 'Take the square root.'], [1 / y, 'Inverted: the volume goes on top.']] }, { label: 'B', show: `${sig(x)} × ${sig(y)}`, v: B, unit: '', tol }],
      ask: 'Greitzer’s B', ans: B, unit: '(no unit)', tol, traps: [[2 * B, 'Divide by 2a, not by a: the 2 is missing.'], [x * y * y, 'Take the square root of V ÷ (A × L).'], [x / y, 'The volume goes on top: more squeezed air behind the blades means surge.'], [x * rt(V / A), 'Divide by the length L too.']],
      hints: ['Two parts: the blade speed against the speed of sound, and the room behind against the duct.', `${core ? 'The speed of sound is √(γRT). ' : ''}The first part is U ÷ (2a).`, 'Multiply it by √(V ÷ (A × L)).'],
      sense: B > crit ? `B is above ${two(crit)}: this machine surges. The squeezed air behind it is enough to push the whole flow back.` : `B is below ${two(crit)}: a patch of stalled air runs round, and the flow as a whole keeps its direction.` };
  })
};
K.add(S);
})();
