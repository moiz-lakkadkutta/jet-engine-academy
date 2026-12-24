/* m3 · the numbers: a high-pressure (HP) compressor for ESN 011 at take-off, designed the way the learner does it.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees them against the engine model
   (knowledge-tree/src/physics-model.js) and its gas (kit/physics/gas.js). Used by lesson.js, pics/*.js and index.html (Do).
   Signs and stations: stage stations 1 = rotor inlet, 2 = rotor exit. Swirl is positive the way the blade moves. ψ is positive.
   Engine stations: 25 = compressor inlet, 3 = compressor exit. Temperatures and pressures are totals unless they say static.
   THE LESSON'S DESIGN, not facts about ESN 011: the eleven stages, the mean radius, φ, the reaction and both limits. */
(function () {
'use strict';
const LP = window.LP, REF = LP.ref, PI = Math.PI;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  /* from the course engine model at take-off, to 4 figures; not yet in JetRef (KCR.md, m3-KCR-1). referee.mjs pins them */
  HPC_DH: 554100,                    // J/kg, total work of the HP compressor for each kilogram of air
  T25: 377.6,                        // K, total temperature at its inlet
  T_IN: [377.6, 427.3, 476.7, 525.6, 574.0, 622.0, 669.5, 716.4, 762.9, 808.9, 854.5],   // K, inlet of each of 11 equal-work stages, with air's real cp
  HPT_DH: 599300, HPT_N: 2, HPT_R: 0.41,   // J/kg of gas entering the turbine's rotor, its stages and mean radius in metres (as unit m2)
  /* the lesson's design */
  RM: 0.34,                          // m, mean radius, the same in every stage
  PHI: 0.55, PSI: 0.37, REACT: 0.5,  // flow coefficient, the loading allowed at that φ, reaction
  DH_MIN: 0.72,                      // de Haller's limit on W₂/W₁
  M_MAX: 0.90,                       // highest relative Mach number at the first rotor's mean radius (blades without strong shocks)
  /* an invented small compressor, for the "run it backwards" step */
  EX_T: 300, EX_PR: 8, EX_ETA: 0.9,
  /* invented for the design task: a later engine that asks about 10 % more work of the same compressor */
  NEW_DH: 610000,                    // J/kg
  LOW: 0.45, HIGH: 0.65,             // the two flow coefficients compared in the φ step
  TRY: 0.5,                          // the loading the learner tries on de Haller's rule in the Watch: too much
  TRY2: 0.4                          // the next one its reply tries: still a little too much
};
const cp = REF('const.cp_cold'), g = REF('const.gamma_cold'), Rg = REF('const.R'), EX = g / (g - 1);   // 3.5
const N2 = REF('esn011.takeoff.N2'), PR = REF('esn011.takeoff.PRhpc'), P3 = REF('esn011.takeoff.P3') * 1000, T3 = REF('esn011.takeoff.T3'), eta = REF('esn011.design.eHPC');
const W25 = REF('esn011.takeoff.W2') / (1 + REF('esn011.takeoff.BPR')), P25 = P3 / PR;
const U = 2 * PI * A_.RM * N2 / 60, U2 = U * U;
/* the two relative speeds of a stage with a reaction of one half, in blade speeds, and their ratio */
const w1 = (phi, psi) => Math.hypot(phi, (1 + psi) / 2), w2 = (phi, psi) => Math.hypot(phi, (1 - psi) / 2), deH = (phi, psi) => w2(phi, psi) / w1(phi, psi);
/* the highest loading that keeps W₂/W₁ at the limit: ψ² − 2cψ + 1 + 4φ² = 0 with c = (1 + k²)/(1 − k²) */
const psiMax = phi => { const k = A_.DH_MIN ** 2, c = (1 + k) / (1 - k); return c - Math.sqrt(c * c - 1 - 4 * phi * phi); };
/* the first rotor's relative Mach number: the air's own speed V₁ has the axial part φU and the swirl (1 − ψ)U/2 that the inlet guide vanes give */
const mach = (phi, psi, T = A_.T25) => { const V1 = U * w2(phi, psi), Ts = T - V1 * V1 / (2 * cp); return w1(phi, psi) * U / Math.sqrt(g * Rg * Ts); };
/* an estimate of the Mach number at the first rotor's tips: swirl × radius is the same at every radius (free vortex), the axial speed too */
const tipMach = (n, phi, dh = A_.HPC_DH) => { const psi = dh / (n * U2), h = stages[0].h * A_.PHI / phi, rt = A_.RM + h / 2, ct = (1 - psi) / 2 * U * A_.RM / rt, cx = phi * U, ut = U * rt / A_.RM, V2 = cx * cx + ct * ct; return Math.hypot(cx, ut - ct) / Math.sqrt(g * Rg * (A_.T25 - V2 / (2 * cp))); };
/* pressure ratio of a stage from its work and inlet temperature, with polytropic efficiency e */
const pr = (dh, T, e = eta) => Math.pow(1 + dh / (cp * T), EX * e);
const stage = (n, phi, dh = A_.HPC_DH) => { const psi = dh / (n * U2), d = deH(phi, psi), M = mach(phi, psi);
  return { n, phi, psi, d, M, w1: w1(phi, psi), w2: w2(phi, psi), okD: d >= A_.DH_MIN, okM: M <= A_.M_MAX, ok: d >= A_.DH_MIN && M <= A_.M_MAX }; };
const one = A_.PSI * U2, x = A_.HPC_DH / one, N = Math.ceil(x), S = stage(N, A_.PHI), dh1 = A_.HPC_DH / N;
/* the eleven stages: pressure ratio, inlet pressure, static density at the rotor inlet, blade height */
const stages = (() => { let P = P25; return A_.T_IN.map(T => { const r = pr(dh1, T), V1 = U * S.w2, Ts = T - V1 * V1 / (2 * cp), rho = P / (Rg * T) * Math.pow(Ts / T, 1 / (g - 1)), area = W25 / (rho * A_.PHI * U), o = { T, P, r, Ts, rho, area, h: area / (2 * PI * A_.RM) }; P *= r; return o; }); })();
stages.forEach((s, i) => { s.dT = (A_.T_IN[i + 1] || T3) - s.T; });   // the rise with air's real cp: smaller in hot air
const first = stages[0], last = stages[N - 1], total = stages.reduce((a, s) => a * s.r, 1);
/* the worked example of the "backwards" step, and the same rule on ESN 011's own compressor: too hot, because hot air's cp is higher */
const rise = (T, p, e) => T * (Math.pow(p, 1 / (EX * e)) - 1), ex = { T: A_.EX_T, pr: A_.EX_PR, eta: A_.EX_ETA, rise: rise(A_.EX_T, A_.EX_PR, A_.EX_ETA) }; ex.out = ex.T + ex.rise; ex.pow = 1 / (EX * ex.eta); ex.ratio = ex.out / ex.T;
const cold3 = A_.T25 + rise(A_.T25, PR, eta);
/* the Do: the same compressor for a later engine that needs more work (NEW_DH, invented for the task). φ in hundredths, 10 to 14 stages.
   The fewest stages that pass at any φ, and the φ's that pass with them; the answer is the lowest of those */
const task = (n, phi) => stage(n, phi, A_.NEW_DH);
const LO = 40, HI = 70, NMIN = 10, NMAX = 14, passes = n => { const o = []; for (let p = LO; p <= HI; p++) if (task(n, p / 100).ok) o.push(p); return o; };
let bestN = NMIN; while (!passes(bestN).length) bestN++;
const win = passes(bestN), best = win[0], needs = n => { for (let p = LO; p <= HI; p++) if (task(n, p / 100).okD) return p; return null; };   // the lowest φ that keeps the flow attached
/* the Do's hand steps, before its model opens: the lesson's own design (N stages, φ 0.55) with the new work. Each number with its named mistakes */
const hand = (() => { const phi = A_.PHI, s = task(N, phi), dh = A_.NEW_DH / N, rpm = A_.RM * N2, old = S, F = LP.f, s1 = task(N + 1, phi), OWN = `Use the lesson’s design here: ${N} stages.`, OWN2 = `Use the lesson’s design here: ${N} stages, with the new work.`;   // s1: the slip of taking one stage more
  return [
    { k: 'dh', head: 'The work of one stage', label: 'Δh₀ of one stage =', unit: 'kJ/kg', v: dh / 1000, tol: dh / 1000 * 0.006, hint: 'The stages share the total work equally. Divide it by the number of stages.',
      work: `${F(A_.NEW_DH / 1000)} kJ/kg ÷ ${N} = ${F(dh / 1000, 2)} kJ/kg.`, right: `Each stage does ${F(dh / 1000, 2)} kJ/kg. In the lesson it was ${F(dh1 / 1000, 2)}.`,
      traps: [[dh1 / 1000, 'That uses the old work. The new total is in the task.'], [s1.psi * U2 / 1000, OWN], [N / (A_.NEW_DH / 1000), 'Inverted: the work goes on top.'], [A_.NEW_DH / 1000, 'That is the whole compressor. Divide it by the number of stages.'], [dh, 'That is in J/kg. Give kJ/kg.']] },
    { k: 'psi', head: 'Its loading', label: 'ψ =', unit: '', v: s.psi, tol: s.psi * 0.009, hint: 'ψ is the work of one stage, in J/kg, divided by U². U = 2πrN/60, with r in metres.',
      work: `U = 2π × ${F(A_.RM, 2)} m × ${F(N2)} ÷ 60 = ${F(U, 2)} m/s. Then ${F(dh)} ÷ ${F(U, 2)}² = ${F(s.psi, 4)}.`, right: `The loading is ${F(s.psi, 3)}. The lesson’s limit at φ = ${F(phi, 2)} was ${F(A_.PSI, 2)}.`,
      traps: [[s.psi * N, 'That uses the work of the whole compressor. Use one stage.'], [s.psi / 1000, 'Use J/kg, not kJ/kg: multiply by 1,000.'], [dh / U, 'Square the blade speed before you divide.'], [dh / (rpm * rpm), 'The shaft speed is in rev/min. Multiply by 2π and divide by 60 first.'], [4 * s.psi, 'One turn is 2π × the radius. You used π.'], [old.psi, 'That is the loading with the old work.'], [s1.psi, OWN], [U, 'That is the blade speed U. Now divide the work, in J/kg, by U².']] },
    { k: 'w1', head: 'The air speed into the blade', label: 'W₁/U =', unit: '', v: s.w1, tol: 0.005, hint: 'Along the shaft it is φ. The other side is half of 1 + ψ. Use Pythagoras.',
      work: `√(${F(phi, 2)}² + ${F((1 + s.psi) / 2, 4)}²) = ${F(s.w1, 4)}.`, right: `W₁ is ${F(s.w1, 3)} of the blade speed.`,
      traps: [[s.w1 ** 2, 'That is the square. Take the square root.'], [Math.hypot(phi, 1 + s.psi), 'Take half of 1 + ψ.'], [(1 + s.psi) / 2, 'That is one side only. Add φ with Pythagoras.'], [phi + (1 + s.psi) / 2, 'The two sides are at a right angle. Square them, add, then take the square root.'], [s.w2, 'That is W₂, coming out. Going in, the side is half of 1 + ψ.'], [old.w1, OWN2], [s1.w1, OWN2]] },
    { k: 'w2', head: 'The air speed out of the blade', label: 'W₂/U =', unit: '', v: s.w2, tol: 0.004, hint: 'Along the shaft it is still φ. The other side is now half of 1 − ψ. Use Pythagoras.',
      work: `√(${F(phi, 2)}² + ${F((1 - s.psi) / 2, 4)}²) = ${F(s.w2, 4)}.`, right: `W₂ is ${F(s.w2, 3)} of the blade speed: the air has slowed down.`,
      traps: [[s.w2 ** 2, 'That is the square. Take the square root.'], [Math.hypot(phi, 1 - s.psi), 'Take half of 1 − ψ.'], [(1 - s.psi) / 2, 'That is one side only. Add φ with Pythagoras.'], [phi + (1 - s.psi) / 2, 'The two sides are at a right angle. Square them, add, then take the square root.'], [s.w1, 'That is W₁, going in. Coming out, the side is half of 1 − ψ.'], [old.w2, OWN2], [s1.w2, OWN2]] },
    { k: 'd', head: 'Its speed ratio', label: 'W₂/W₁ =', unit: '', v: s.d, tol: 0.0025, hint: 'Divide W₂/U by W₁/U. The blade speed cancels.',
      work: `${F(s.w2, 4)} ÷ ${F(s.w1, 4)} = ${F(s.d, 4)}.`, right: `W₂ is ${F(s.d * 100, 1)} % of W₁.`,
      traps: [[1 / s.d, 'Inverted: the speed coming out goes on top.'], [s.d ** 2, 'That is the ratio of the squares. Use the speeds themselves.'], [s.w1 - s.w2, 'Divide the two speeds. Do not subtract them.'], [old.d, OWN2], [s1.d, OWN2]] },
    { k: 'ok', q: `Does this design keep to de Haller’s rule, W₂/W₁ of at least ${F(A_.DH_MIN, 2)}?`, choices: ['Yes', 'No'], ans: s.okD ? 0 : 1, whyNot: [`Compare your ratio with ${F(A_.DH_MIN, 2)}. A smaller ratio means the air slows down more.`, ''],
      right: `The ratio is below ${F(A_.DH_MIN, 2)}, so the flow is likely to break away. This design cannot do the new work.` }]; })();
/* a typed hand value: '' when right, else { msg, note } (note: a free reminder, not a miss) */
const judge = (h, raw) => { const c = LP.nums(raw); if (!c.length) return { msg: 'Type a number first.', note: true }; const v = c[0], few = LP.fewFigures && LP.fewFigures(raw, v, h.v); if (few) return { msg: few, note: true };
  if (Math.abs(v - h.v) <= h.tol) return ''; const t = LP.nearestTrap(v, h.traps, h.tol); return t && Math.abs(v - t[0]) < Math.abs(v - h.v) ? { msg: t[1] } : { msg: h.hint }; };
const hpt = { dh: A_.HPT_DH / A_.HPT_N, total: A_.HPT_DH, n: A_.HPT_N, r: A_.HPT_R, U: 2 * PI * A_.HPT_R * N2 / 60 }; hpt.psi = hpt.dh / hpt.U ** 2;
/* how close eleven stages come: the lowest φ that keeps their flow attached passes with this Mach limit */
const CLOSE = 0.91; if (!(task(N, needs(N) / 100).M <= CLOSE)) throw Error('m3 calc: eleven stages do not pass at the closer limit');
window.M3 = { A: A_, CLOSE, cp, g, Rg, EX, eta, N2, PR, P3, P25, T3, W25, U, U2, one, x, N, S, dh1, stages, first, last, total, ex, cold3, hpt, tipMach,
  w1, w2, deH, psiMax, mach, pr, rise, stage, task, LO, HI, NMIN, NMAX, bestN, win, best, needs, passes, hand, judge };
})();
