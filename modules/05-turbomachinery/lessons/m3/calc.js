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
  LOW: 0.45, HIGH: 0.65              // the two flow coefficients compared in the φ step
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
/* pressure ratio of a stage from its work and inlet temperature, with polytropic efficiency e */
const pr = (dh, T, e = eta) => Math.pow(1 + dh / (cp * T), EX * e);
const stage = (n, phi) => { const psi = A_.HPC_DH / (n * U2), d = deH(phi, psi), M = mach(phi, psi);
  return { n, phi, psi, d, M, w1: w1(phi, psi), w2: w2(phi, psi), okD: d >= A_.DH_MIN, okM: M <= A_.M_MAX, ok: d >= A_.DH_MIN && M <= A_.M_MAX }; };
const one = A_.PSI * U2, x = A_.HPC_DH / one, N = Math.ceil(x), S = stage(N, A_.PHI), dh1 = A_.HPC_DH / N;
/* the eleven stages: pressure ratio, inlet pressure, static density at the rotor inlet, blade height */
const stages = (() => { let P = P25; return A_.T_IN.map(T => { const r = pr(dh1, T), V1 = U * S.w2, Ts = T - V1 * V1 / (2 * cp), rho = P / (Rg * T) * Math.pow(Ts / T, 1 / (g - 1)), area = W25 / (rho * A_.PHI * U), o = { T, P, r, Ts, rho, area, h: area / (2 * PI * A_.RM) }; P *= r; return o; }); })();
const first = stages[0], last = stages[N - 1], total = stages.reduce((a, s) => a * s.r, 1);
/* the worked example of the "backwards" step, and the same rule on ESN 011's own compressor: too hot, because hot air's cp is higher */
const rise = (T, p, e) => T * (Math.pow(p, 1 / (EX * e)) - 1), ex = { T: A_.EX_T, pr: A_.EX_PR, eta: A_.EX_ETA, rise: rise(A_.EX_T, A_.EX_PR, A_.EX_ETA) }; ex.out = ex.T + ex.rise; ex.pow = 1 / (EX * ex.eta); ex.ratio = ex.out / ex.T;
const cold3 = A_.T25 + rise(A_.T25, PR, eta);
/* the Do: φ in hundredths, 8 to 14 stages. The fewest stages that pass at any φ, and the φ's that pass with them */
const LO = 40, HI = 70, NMIN = 8, NMAX = 14, passes = n => { const o = []; for (let p = LO; p <= HI; p++) if (stage(n, p / 100).ok) o.push(p); return o; };
let bestN = NMIN; while (!passes(bestN).length) bestN++;
const win = passes(bestN), needs = n => { for (let p = LO; p <= HI; p++) if (stage(n, p / 100).okD) return p; return null; };   // the lowest φ that keeps the flow attached
/* the Do's hand calculation, for the φ the learner chose: each number with the values named mistakes give */
const hand = p => { const phi = p / 100, s = stage(bestN, phi), dh = A_.HPC_DH / bestN, rpm = A_.RM * N2, TL = last.T, a = pr(dh, first.T), b = pr(dh, TL), sq = s.d ** 2, own = stage(bestN, A_.PHI);
  const EFF = 'You left out the efficiency: the power is 3.5 × η.', ONE = 'Start from the temperature ratio: 1 plus the rise over the inlet temperature.', KJ = 'Use J/kg for the work, because cp is in J/(kg·K).';
  return [
    { k: 'psi', label: 'Loading ψ of one stage', v: s.psi, tol: s.psi * 0.012, hint: 'Find U = 2πrN/60 with r in metres. Share the work between the stages, in J/kg, then divide by U².',
      traps: [[s.psi * bestN, 'That is the whole compressor. Divide the work by the number of stages first.'], [s.psi / 1000, 'Use J/kg, not kJ/kg: multiply by 1,000.'], [dh / U, 'Square the blade speed before you divide.'], [dh / (rpm * rpm), 'The shaft speed is in rev/min. Multiply by 2π and divide by 60 first.'], [A_.PSI, 'That is the most the lesson’s φ allows. Work out what your stages really carry.'], [4 * s.psi, 'One turn is 2π × the radius. You used π.']] },
    { k: 'd', label: 'Speed ratio W₂/W₁', v: s.d, tol: 0.005, hint: 'In blade speeds, each W has an axial part φ. The other part is half of 1 + ψ going in and half of 1 − ψ coming out. Use Pythagoras for both.',
      traps: [[sq, 'That is the ratio of the squares. Take the square root.'], [1 / s.d, 'Inverted: the speed going out is on top.'], [(1 - s.psi) / (1 + s.psi), 'Both speeds also have the axial part φ.'], [Math.hypot(phi, 1 - s.psi) / Math.hypot(phi, 1 + s.psi), 'Take half of 1 + ψ and half of 1 − ψ.'], ...(Math.abs(own.d - s.d) > 0.006 ? [[own.d, 'That is for the lesson’s φ. Use the φ you chose.']] : [])] },
    { k: 'p1', label: 'First stage’s pressure ratio', v: a, tol: a * 0.011, hint: 'The temperature rise is the stage’s work over cp. Add 1 to rise ÷ inlet temperature, then raise it to the power 3.5 × η.',
      traps: [[Math.pow(1 + dh / (cp * first.T), EX), EFF], [1 + dh / (cp * first.T), 'That is the temperature ratio. Raise it to the power 3.5 × η.'], [pr(dh / 1000, first.T), KJ], [Math.pow(dh / (cp * first.T), EX * eta), ONE], [pr(A_.HPC_DH, first.T), 'That uses the whole compressor’s work. One stage does its share.'], [b, 'That is the last stage. The first one takes in cold air.']] },
    { k: 'pn', label: 'Last stage’s pressure ratio', v: b, tol: b * 0.009, hint: `The same work, but the air comes in at ${LP.f(TL, 1)} K.`,
      traps: [[Math.pow(1 + dh / (cp * TL), EX), EFF], [1 + dh / (cp * TL), 'That is the temperature ratio. Raise it to the power 3.5 × η.'], [pr(dh / 1000, TL), KJ], [Math.pow(dh / (cp * TL), EX * eta), ONE], [a, `That is the first stage. The last one takes in air at ${LP.f(TL, 1)} K.`]] }]; };
const judge = (h, raw) => { const c = LP.nums(raw); if (!c.length) return 'Type a number.'; if (Math.abs(c[0] - h.v) <= h.tol) return ''; const t = LP.nearestTrap(c[0], h.traps, h.tol); return t ? t[1] : h.hint; };
const hpt = { dh: A_.HPT_DH / A_.HPT_N, total: A_.HPT_DH, n: A_.HPT_N, r: A_.HPT_R, U: 2 * PI * A_.HPT_R * N2 / 60 }; hpt.psi = hpt.dh / hpt.U ** 2;
window.M3 = { A: A_, cp, g, Rg, EX, eta, N2, PR, P3, P25, T3, W25, U, U2, one, x, N, S, dh1, stages, first, last, total, ex, cold3, hpt, times: hpt.dh / dh1,
  w1, w2, deH, psiMax, mach, pr, rise, stage, LO, HI, NMIN, NMAX, bestN, win, needs, passes, hand, judge };
})();
