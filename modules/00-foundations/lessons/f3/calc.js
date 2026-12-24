/* f3 · every number the unit shows, computed the way the learner computes it.
   Directions: "across" is to the right and "down" is towards the ground. Angles are measured from straight across,
   turning towards straight down. An arrow is written [across, down].
   ESN 011: JetRef (fan diameter, hub-to-tip ratio, take-off N1 and mass flow). The two supports are illustrative: no public
   source gives a GEnx bearing support's movement per kN. check.mjs referees Cx against the engine model.
   Used by lesson.js and pics/*.js (Watch) and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref, PI = Math.PI, deg = x => x * 180 / PI, rad = x => x * PI / 180;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15, P0: 101325,            // ISA sea-level static day, standing still: total = static at the intake
  S_PER_MIN: 60,
  SUP: [5, 2, 2, 5],                 // the lesson's support, µm for each kN: across row, then down row (illustrative)
  TEST: [2, 1],                      // the push the learner tests in the Watch, kN
  FIND: [4.5, 2, 2, 7.5], TRY: [1, 3, 2], NEXT: [0.5, 2, 4],   // the Watch's search: another support, µm for each kN (illustrative), the pushes [1, s] it tries, and the learner's choices for the last
  DO: [6, 2, 2, 3],                  // the Do's support, µm for each kN (illustrative)
  PUSH: 10,                          // the jack's push, kN
  MIX: [4, 10],                      // the push of the number question, kN [across, down]: the hook's push down, and some across. Not [6, 8]: 50, the hook's reading, is 52 rounded, so the player could not name that slip
  F: [30, 40], V: [0.2, 0.1]         // the dot-product example, illustrative: a jack pushes a landing gear leg down; force in kN, velocity in m/s, [across, down]
};
const mul = (m, v) => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1], size = v => Math.hypot(v[0], v[1]);
const dir = d => [Math.cos(rad(d)), Math.sin(rad(d))], angle = v => deg(Math.atan2(v[1], v[0]));
/* the two factors of a symmetric 2 × 2 table, biggest first, and the angle of the direction that has the biggest */
const favourite = m => { const h = (m[0] + m[3]) / 2, s = Math.hypot((m[0] - m[3]) / 2, m[1]); return { big: h + s, small: h - s, at: deg(Math.atan2(2 * m[1], m[0] - m[3])) / 2 }; };

/* the hook: straight down with the jack */
const down = mul(A_.SUP, [0, A_.PUSH]), sup = favourite(A_.SUP);
const mix = mul(A_.SUP, A_.MIX), mixDown = mix[1] / A_.MIX[1], power = dot(A_.F, A_.V);
/* the struts: along each, stiffness is one over the factor */
const kSoft = 1000 / sup.big, kStiff = 1000 / sup.small;   // kN/mm

/* the wind at the blade, half-way between hub and tip */
const D = R('esn011.design.fanD'), HT = R('esn011.design.fanHubTip'), N1 = R('esn011.takeoff.N1'), W = R('esn011.takeoff.W2');
const cp = R('const.cp_cold'), g = R('const.gamma_cold'), Rg = R('const.R');
const rt = D / 2, rh = HT * rt, rm = (rt + rh) / 2, U = 2 * PI * rm * N1 / A_.S_PER_MIN;
/* the air's speed along the axis at the fan face: continuity, exactly as units m1 and f1 compute it */
const area = PI * (rt * rt - rh * rh), rho0 = A_.P0 / (Rg * A_.T0);
let Cx = W / (rho0 * area);
for (let i = 0; i < 60; i++) { const Ts = A_.T0 - Cx * Cx / (2 * cp); Cx = W / (rho0 * Math.pow(Ts / A_.T0, 1 / (g - 1)) * area); }
const Wrel = Math.hypot(Cx, U), beta = deg(Math.atan(U / Cx));

/* the Do: one push size, every direction in steps of 1° */
const move = d => { const p = dir(d), m = mul(A_.DO, p); return { push: p, m, size: size(m), turn: ((angle(m) - d) % 360 + 540) % 360 - 180 }; };   // turn: from the push to the movement, −180° to 180°
const fav = favourite(A_.DO), Q = { best: fav.at, ANS: Math.round(fav.at), big: fav.big, small: fav.small, TOL: 1 };

/* movement ÷ push, part by part: the two factors of a push. They are equal when the matrix does not turn the push */
const factors = (m, p) => { const o = mul(m, p); return [o[0] / p[0], o[1] / p[1]]; };
const test = { p: A_.TEST, out: mul(A_.SUP, A_.TEST), k: factors(A_.SUP, A_.TEST) }, find = A_.TRY.map(s => ({ s, k: factors(A_.FIND, [1, s]) }));
/* the Do by hand: first, a push that the support turns; then the learner's own search for s in [1, s]; b is at right angles to [1, s] */
const H = { first: [1, 1], s: 0.5, b: [1, -2] };
H.a = [1, H.s]; H.kFirst = factors(A_.DO, H.first); H.k = s => factors(A_.DO, [1, s]); H.kA = H.k(H.s)[0]; H.outB = mul(A_.DO, H.b); H.kB = factors(A_.DO, H.b)[0]; H.at = angle(H.a); H.atB = angle(H.b);

window.F3 = { A: A_, mul, dot, size, dir, angle, favourite, down, sup, mix, mixDown, power, kSoft, kStiff, D, HT, N1, W, rt, rh, rm, U, Cx, Wrel, beta, move, factors, test, find, Q, H };
})();
