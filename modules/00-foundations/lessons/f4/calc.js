/* f4 · how fast a heavy fan answers the lever: spare torque and inertia, then the gap that fades (first order), computed the
   way the learner computes them.
   Inputs: JetRef (esn011.takeoff.N1, esn011.design.J_LP) plus the declared assumptions below; test/referee.mjs checks the results
   against ESN 011's engine model and against a small-step integration of the rate rule.
   Speeds are in % of take-off fan speed unless a name says rpm. Used by lesson.js (Watch), pics/*.js, fun/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  TAU: 1.3,                          // s, the time constant of the last stretch; module 00's own f4 page and notebook use it
  CLIMB: 16,                         // % of take-off speed per second: the fastest climb the fuel computer allows. About the slowest that still meets the 5-second rule from 15 % thrust
  N95: 97.9, N15: 47.6,              // % speed for 95 % and for 15 % of take-off thrust: ESN 011's engine model, standing on the ground (not in JetRef; pinned by test/referee.mjs)
  GROUND: 25,                        // % speed at idle on the ground, as on module 00's page. The 5-second rule does not start there
  UP: 57,                            // % thrust where the climb ends, at 79.2 % speed: the same engine model, pinned by the same test
  RULE: 5, GOAL: 95, FROM: 15,       // 14 CFR 33.73(b): from flight idle, or at most 15 % thrust, to 95 % in not over 5 s, standing still
  LAND: 8,                           // 14 CFR 25.119: the climb after a broken-off landing counts the thrust that is there 8 s after the levers start to move
  TEA0: 90, ROOM: 20, TEATAU: 20     // °C, °C, minutes: a cup of tea, as on module 00's page
};
const N1 = R('esn011.takeoff.N1'), J = R('esn011.design.J_LP'), W1 = N1 * 2 * Math.PI / 60;      // rpm, kg·m², rad/s at take-off
/* the climb: spare torque = inertia × how fast the speed grows */
const rate = A_.CLIMB / 100 * W1, torque = J * rate / 1000, rpmS = A_.CLIMB / 100 * N1;          // rad/s², kN·m, rpm each second
/* the last stretch: rate = gap ÷ τ, so gap = gap at the start × e^(−t/τ) and t = τ ln(gap at the start ÷ gap at the end) */
const left = (g, t, tau = A_.TAU) => g * Math.exp(-t / tau), wait = (g0, g1, tau = A_.TAU) => tau * Math.log(g0 / g1);
const hand = A_.CLIMB * A_.TAU, END = 100 - A_.N95, last = wait(hand, END);                      // % gap where the two parts meet; % gap at the goal; s
/* the whole answer to the lever, from a starting speed n0 to a goal speed n1: climb until the gap is `hand`, then the last stretch */
const time = (n0, n1 = A_.N95) => { const g0 = 100 - n0, g1 = 100 - n1; return g1 >= hand ? (g0 - g1) / A_.CLIMB : Math.max(0, g0 - hand) / A_.CLIMB + wait(Math.min(g0, hand), g1); };
const speed = (n0, t) => { const g0 = 100 - n0, tc = Math.max(0, g0 - hand) / A_.CLIMB; return t < tc ? n0 + A_.CLIMB * t : 100 - left(Math.min(g0, hand), t - tc); };
/* the design task: the lowest whole % the fan may hold on the approach and still give 95 % thrust within RULE seconds */
const spare = A_.RULE - last, xLow = 100 - hand - A_.CLIMB * spare, ANS = Math.ceil(xLow);
const tea = t => A_.ROOM + left(A_.TEA0 - A_.ROOM, t, A_.TEATAU);                                // °C after t minutes
window.F4 = { A: A_, N1, J, W1, rate, torque, rpmS, left, wait, hand, END, last, time, speed, spare, xLow, ANS, tea,
  t15: time(A_.N15), tGround: time(A_.GROUND), climbT: (100 - hand - A_.N15) / A_.CLIMB,      // s from 15 % thrust, from idle on the ground; the climb's own share of the first
  e1: Math.exp(-1), e2: Math.exp(-2), G0: A_.TEA0 - A_.ROOM, cool: (A_.TEA0 - A_.ROOM) / A_.TEATAU, tea10: tea(10), half: wait(20, 10),
  gap5: left(A_.TEA0 - A_.ROOM, 5, A_.TEATAU), tea5: tea(5), thrustUp: A_.UP };   // the tea's first gap, °C; its first rate, °C per minute; °C after 10 minutes; s to halve a gap; the gap and the tea after 5 minutes, °C
})();
