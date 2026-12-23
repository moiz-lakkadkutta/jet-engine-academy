/* m2 · the numbers: ESN 011's fan tip and one stage of its high-pressure (HP) turbine at take-off, judged by three
   numbers without units: flow coefficient φ = Cx/U, loading ψ = Δh₀/U² and reaction R. Computed the way the learner does.
   Inputs: JetRef plus the declared assumptions below. test/referee.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js, triangles() and cyc.dhHPT). Used by lesson.js, pics/*.js and index.html (Do).
   Signs and stations: 1 = rotor inlet, 2 = rotor exit, for a compressor and for a turbine. Swirl is positive in the
   direction the blade moves. ψ is a positive size for both: work in (compressor) or work out (turbine). */
(function () {
'use strict';
const LP = window.LP, REF = LP.ref, PI = Math.PI, DEG = 180 / PI;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15, P0: 101325,            // ISA sea-level static day, standing still: total = static at the intake (as m1)
  /* ESN 011's HP turbine at take-off, from the course engine model, to 4 figures. Not yet in JetRef (KCR.md, m2-KCR-1);
     test/referee.mjs pins each one to the model. Work is per kilogram of the gas entering the rotor (station 41). */
  HPT_DH: 599300,                    // J/kg, the whole HP turbine
  HPT_N: 2,                          // stages, taken to share the work equally
  HPT_R: 0.41,                       // m, mean radius
  HPT_CX: 238.8,                     // m/s, axial speed
  /* a design assumption, not a model value: each turbine stage's gas leaves without swirl, so R = 1 − ψ/2 */
  RIG: 0.25,                         // the picture's slow test fan: the same shape of flow at a quarter of the speed
  ETA_MIN: 0.90, U_MAX: 480          // Do only: the task's stage efficiency goal, and the blade speed limit for disc stress (m/s)
};
/* the fan tip, as m1's calc.js computes it */
const D = REF('esn011.design.fanD'), N1 = REF('esn011.takeoff.N1'), W = REF('esn011.takeoff.W2'), FPR = REF('esn011.takeoff.FPR'), eFan = REF('esn011.design.eFan');
const cp = REF('const.cp_cold'), g = REF('const.gamma_cold'), Rg = REF('const.R'), HT = REF('esn011.design.fanHubTip');
const rt = D / 2, rh = HT * rt, area = PI * (rt * rt - rh * rh), rho0 = A_.P0 / (Rg * A_.T0);
let Cx = W / (rho0 * area);
for (let i = 0; i < 60; i++) { const Ts = A_.T0 - Cx * Cx / (2 * cp); Cx = W / (rho0 * Math.pow(Ts / A_.T0, 1 / (g - 1)) * area); }
const fdh = cp * A_.T0 * (Math.pow(FPR, (g - 1) / (g * eFan)) - 1), fU = PI * D * N1 / 60;
const atan = x => Math.atan(x) * DEG;
const fan = (() => { const psi = fdh / (fU * fU), phi = Cx / fU, b1 = atan(1 / phi), b2 = atan((1 - psi) / phi);   // no inlet swirl
  return { N: N1, r: rt, U: fU, Cx, dh: fdh, Vt: fdh / fU, phi, psi, R: 1 - psi / 2, b1, b2, turn: b1 - b2 }; })();
/* a turbine stage from its work, blade speed and axial speed, the gas leaving without swirl: Vθ₁ = ψU, Vθ₂ = 0 */
const N2 = REF('esn011.takeoff.N2'), om = 2 * PI * N2 / 60;
/* Soderberg's correlation (the numbers and their range: Problema 3.2 of the course Turbomáquinas, UC3M, linked in index.html; the same rule as modules/05-turbomachinery/src/20-physics.js soderberg):
   each row loses ζ = 0.04 + 0.06(ε/100)² of its exit kinetic energy, ε the turning in degrees. Total-to-total stage
   efficiency; no cooling, no tip gap; blade aspect ratio 3, Reynolds number 10⁵ */
const eta = (phi, psi, R = 1 - psi / 2) => {
  const v1 = 1 - R + psi / 2, v2 = 1 - R - psi / 2, w1 = v1 - 1, w2 = v2 - 1;
  const z = e => 0.04 + 0.06 * (e / 100) ** 2, eN = Math.abs(atan(v1 / phi) - atan(v2 / phi)), eR = Math.abs(atan(w1 / phi) - atan(w2 / phi));
  return 1 / (1 + (z(eR) * (phi * phi + w2 * w2) + z(eN) * (phi * phi + v1 * v1)) / (2 * psi)); };
/* the same sum in parts, for the worked example in Exam depth. etaTS: total-to-static, which also counts the speed the gas leaves with */
const loss = (phi, psi, R = 1 - psi / 2) => { const v1 = 1 - R + psi / 2, v2 = 1 - R - psi / 2, eN = Math.abs(atan(v1 / phi) - atan(v2 / phi)), eR = Math.abs(atan((v1 - 1) / phi) - atan((v2 - 1) / phi)), z = e => 0.04 + 0.06 * (e / 100) ** 2;
  const kN = phi * phi + v1 * v1, kR = phi * phi + (v2 - 1) ** 2, sum = z(eN) * kN + z(eR) * kR; return { eN, eR, zN: z(eN), zR: z(eR), kN, kR, sum, eta: 1 / (1 + sum / (2 * psi)), etaTS: 1 / (1 + (sum + phi * phi + v2 * v2) / (2 * psi)) }; };
const stage = (n, r) => { const U = om * r, dh = A_.HPT_DH / n, psi = dh / (U * U), phi = A_.HPT_CX / U, R = 1 - psi / 2, e = eta(phi, psi);
  const b1 = atan((psi - 1) / phi), b2 = atan(1 / phi);   // relative angles from the axis: in with the rotation, out against it
  return { n, r, U, dh, Cx: A_.HPT_CX, psi, phi, R, eta: e, a1: atan(psi / phi), b1, b2, turn: b1 + b2, Vt: psi * U,
    okE: e >= A_.ETA_MIN, okU: U <= A_.U_MAX, ok: e >= A_.ETA_MIN && U <= A_.U_MAX && R >= 0 }; };
const hpt = stage(A_.HPT_N, A_.HPT_R);
/* the Do: whole millimetres of mean radius; the fewest stages, then the smallest radius that meets both limits */
const LO = 370, HI = 480;            // mm, the slider
const first = n => { for (let m = LO; m <= HI; m++) if (stage(n, m / 1000).ok) return m; return null; };
const last = n => { for (let m = HI; m >= LO; m--) if (stage(n, m / 1000).ok) return m; return null; };
const bestN = [1, 2, 3].find(n => first(n) !== null), bestR = first(bestN), maxR = last(bestN);
/* the Do's hand work, before the live model opens: seven numbers, one after another, each with the value a named slip gives. The
   loading of one stage at the speed limit, then the stage count, which the learner decides: nothing before it may give it away
   (test/unit-page.mjs). The loading limit then gives the blade speed of those stages, and that
   the flow coefficient, the reaction and the two rotor angles. The radius is never printed: the learner finds it from U = ωr.
   Each `work` line ends in the step's own result. Tolerances take working with 3 figures (test/routes.mjs). Angles are sizes: a
   minus sign is not a mistake. */
const best = stage(bestN, bestR / 1000), psiLim = +best.psi.toFixed(2), hand = (() => {
  const f = LP.f, tot = A_.HPT_DH, dh = tot / bestN, lim = A_.U_MAX, c = A_.HPT_CX, one = tot / (lim * lim), part = one / psiLim, U = Math.sqrt(dh / psiLim), phi = c / U, R = 1 - psiLim / 2;
  const s1 = psiLim / 2 - R, s2 = psiLim / 2 + R, b1 = atan(s1 / phi), b2 = atan(s2 / phi), a1 = atan(psiLim / phi), rad = v => v / DEG, L = f(psiLim, 2), F = v => f(+v.toPrecision(4), 4 - String(Math.trunc(Math.abs(v))).replace(/^0$/, '').length);
  const RADS = 'That is the angle in radians. Set the calculator to degrees.', AX = 'Angles are from the axial direction: the axial part, φ, goes below.', TAN = 'That is the tangent. The tan⁻¹ key turns it into the angle, in degrees.', KJ = 'Use J/kg, not kJ/kg: multiply by 1,000.';
  return [
    { k: 'one', head: `One stage does all the work, with its blades at the limit of ${f(lim)} m/s. How hard is it loaded?`, label: 'Loading ψ', v: one, unit: '', tol: one * 0.012, hint: 'ψ = Δh₀/U², with the work in J/kg.',
      traps: [[one / 1000, KJ], [tot / lim, 'Square the blade speed before you divide.'], [1 / one, 'Inverted: the work goes on top.'], [2 * one, 'This course divides by U², not by ½U².'], [one / 2, 'Here one stage does all the work. Do not divide it.']],
      right: 'With one stage, no blade within the speed limit can have a lower loading: a slower blade would raise it.', work: `ψ = Δh₀/U² = ${f(tot)} ÷ ${f(lim)}² = ${F(one)}.` },
    { k: 'n', count: true, head: `A stage may have a loading of at most ${L}. What is the smallest number of stages that can do this work?`, label: 'Number of stages', v: bestN, unit: '', soft: [part, 0.04, `Right idea: ${F(one)} ÷ ${L} = ${f(part, 2)}. But you cannot build a part of a stage, so round up.`], tol: 0.04, hint: `Compare the loading of one stage, ${F(one)}, with the limit, ${L}. How many times too high is it?`,
      traps: [[1, `One stage has a loading of ${F(one)}, even with the fastest blade allowed. The limit is ${L}.`], [bestN + 1, `That works, but fewer stages are enough. With ${bestN}, each has a loading of ${F(one / bestN)} at the speed limit, and up to ${L} is allowed.`], [1 / part, `Inverted: divide the loading of one stage by the limit, ${L}.`], [one, `That is the loading of one stage. How many stages bring it down to ${L} or less?`]],
      right: `One stage would have a loading of ${F(one)}, over ${L}. With ${bestN}, each does half of the work: at the speed limit, that is a loading of ${F(one / bestN)}. So there is room to make the blades slower.`, work: `${F(one)} ÷ ${L} = ${f(part, 2)}, rounded up to a whole stage: ${bestN}.` },
    { k: 'U', head: `Your ${bestN === 2 ? 'two' : bestN} stages share the work equally. Which blade speed gives each a loading of ${L}?`, label: 'Blade speed U', v: U, unit: 'm/s', tol: U * 0.006, hint: 'Take the work of one stage, in J/kg. Rearrange ψ = Δh₀/U² for U.',
      traps: [[Math.sqrt(tot / psiLim), `That is for one stage with all of the work. Divide the work by ${bestN} first.`], [dh / psiLim, 'That is U². Take the square root.'], [Math.sqrt(dh / 1000 / psiLim), KJ], [Math.sqrt(dh * psiLim), 'Divide the work by the loading, then take the square root.']],
      right: 'A slower blade would be loaded too hard. Keep this number: at the end, you turn it into a radius.', work: `U = √(Δh₀/ψ) = √(${f(dh)} ÷ ${L}) = ${F(U)}.` },
    { k: 'phi', head: `The axial speed is ${f(c, 1)} m/s. What is the flow coefficient at that blade speed?`, label: 'Flow coefficient φ', v: phi, unit: '', tol: phi * 0.012, hint: 'φ = Cx/U, with the blade speed you just found.',
      traps: [[1 / phi, 'Inverted: the axial speed goes on top.'], [c / lim, `Use the blade speed you just found, not the limit of ${f(lim)} m/s.`]], right: 'That is where your design lies across the chart.', work: `φ = Cx/U = ${f(c, 1)} ÷ ${F(U)} = ${F(phi)}.` },
    { k: 'R', head: `Each stage has a loading of ${L}, and its gas leaves without swirl. What share of the stage’s fall in static enthalpy happens in the rotor?`, label: 'Reaction R', v: R, unit: '', tol: 0.006, soft: [100 * R, 0.6, 'That is R in percent. Here R is a ratio: divide it by 100.'], hint: 'The gas leaves without swirl, so the average swirl is half the loading of one stage, counted in blade speeds.',
      traps: [[1 - psiLim, 'Use half of the loading of one stage: with no swirl out, the average swirl is ψ/2.'], [psiLim / 2, 'That is the share of the still vanes. The rotor has the rest: subtract it from 1.'], [1 + psiLim / 2, 'Subtract: more swirl means less reaction.'], [1 - one / 2, `That uses the loading of the single stage. Each of your ${bestN} stages has ${L}.`]], right: 'It is positive, so the pressure still falls through the rotor. But it is low for a real design: at the end you see why that matters.', work: `R = 1 − ψ/2 = 1 − ${L} ÷ 2 = ${f(R, 3)}.` },
    { k: 'b1', head: 'At what angle from the axis does the gas meet the moving blades?', label: 'Angle into the rotor β₁', v: b1, unit: '°', tol: 0.6, hint: 'Before a turbine’s rotor, the blade sees a swirl of ψ/2 − R. Divide it by φ for the tangent.',
      traps: [[b2, 'That is the angle after the rotor. Before it, the blade sees ψ/2 − R.'], [a1, 'That is the angle the still vanes send the gas at. The moving blade sees ψ/2 − R.'], [90 - b1, AX], [s1 / phi, TAN], [rad(b1), RADS]], right: 'One angle is left.', work: `tan β₁ = (ψ/2 − R)/φ = (${f(psiLim / 2, 3)} − ${f(R, 3)}) ÷ ${F(phi)}, so β₁ = ${F(b1)}.` },
    { k: 'b2', head: 'And at what angle does it leave them, as the blades see it?', label: 'Angle out of the rotor β₂', v: b2, unit: '°', tol: 0.6, hint: 'After a turbine’s rotor, the blade sees a swirl of ψ/2 + R. Divide it by φ for the tangent.',
      traps: [[b1, 'That is the angle before the rotor. After it, the blade sees ψ/2 + R.'], [90 - b2, AX], [s2 / phi, TAN], [rad(b2), RADS]], right: `The gas crosses the axis, so the rotor turns it by the sum of the two angles: ${f(b1 + b2)}°.`, work: `tan β₂ = (ψ/2 + R)/φ = (${f(psiLim / 2, 3)} + ${f(R, 3)}) ÷ ${F(phi)}, so β₂ = ${F(b2)}.` }]; })();
/* one typed value against one of them: '' when right, else what to change */
const judge = (h, raw) => { const c = LP.nums(raw); if (!c.length) return 'Type a number first.'; const x = h.unit === '°' ? Math.abs(c[0]) : c[0];
  if (Math.abs(x - h.v) <= (h.count ? 1e-9 : h.tol)) return ''; if (h.count && x > h.v && Number.isInteger(x)) return h.traps[1][1]; const t = LP.nearestTrap(x, h.traps, h.tol); return t ? t[1] : h.hint; };
/* the right idea in another form (a count before rounding, R in percent, also typed with its %), not a miss: its reply, or ''. soft: [value, tolerance, reply] */
const soft = (h, raw) => { const x = LP.nums(raw)[0]; return h.soft && Math.abs(x - h.soft[0]) <= h.soft[1] ? h.soft[2] : ''; };
const top1 = stage(1, maxR / 1000);  // one stage at the fastest blade allowed
window.M2 = { A: A_, fan, hpt, om, N2, eta, loss, stage, LO, HI, bestN, bestR, maxR, best, psiLim, hand, judge, soft, first, top1,
  ratio: hpt.dh / fan.dh, ratU2: (hpt.U / fan.U) ** 2, ratPsi: hpt.psi / fan.psi, top1R0: eta(top1.phi, top1.psi, 0) };
})();
