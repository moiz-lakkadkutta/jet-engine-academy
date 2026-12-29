/* s1 · the pull on a spinning blade: the pull itself, the stress it makes at the root, what a slimmer or a lighter blade saves,
   and the ring that holds all the blades, worked the way the learner works them.
   Inputs: JetRef (esn011.design.*, esn011.takeoff.N1, esn011.cruise.N1) plus the declared assumptions below; test/referee.mjs
   checks every result a second way, and against a real titanium blade measured by NASA.
   Used by lesson.js (Watch), pics/*.js and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref, PI = Math.PI;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  ROOT: 40e-4,                        // m², ESN 011's blade root: the same area as on module 00's page (tool f11)
  TI: 4430, CARBON: 1600,             // kg/m³, titanium Ti-6Al-4V and a carbon-fibre laminate: the same as module 09's page
  RING_R: 0.35, RING_A: 0.020,        // m and m², the simple titanium ring that holds the blades: declared here, not a real disc
  G: 9.80665,                         // m/s², standard gravity (ISO 80000-3): what turns a pull into tonnes hanging
  THICK: 2,                           // the thicker blade of step 5: twice the thickness
  RULE: 2,                            // the rule of 1995: two times the highest pull (FAA SC-33-ANE-08, Federal Register 60 (25), p. 7115)
  LIMIT: 400,                         // MPa at twice the pull, the design task's limit: declared here
  DO_ROOT: 60e-4,                     // m², the design task's blade root: not ESN 011's, so that the two blades are never mixed
  K_LO: 10, K_HI: 100                 // %, the design task's slider: tip area as a share of the root's
};
/* a real titanium fan blade: NASA CR-159594 (General Electric, 1979), Table I */
const NASA = { rpm: 4080, tip: 1.079, len: 0.762, F: 458166, A: 1.806e-3, s: 255.1, kg: 3.674, tipT: 6.22e-3, tipC: 0.249, rootT: 14.5e-3, rootC: 0.163 };   // kg: the airfoil alone; thickness and chord at tip and root (the root's 0.57 in is 14.5 mm; the report's own metres are misprinted there)
const N = R('esn011.design.fanBlades'), m = R('esn011.design.fanBladeMass'), r = R('esn011.design.fanBladeRcg'), D = R('esn011.design.fanD'), HT = R('esn011.design.fanHubTip');
const rpm = R('esn011.takeoff.N1'), rpmC = R('esn011.cruise.N1'), g = A_.G;
const om = n => 2 * PI * n / 60, w = om(rpm);                   // rad/s
const pull = (mass, rad, om_) => mass * rad * om_ ** 2;         // N
const F = pull(m, r, w), tonnes = F / g / 1000;
const tip = D / 2, hub = tip * HT, L = tip - hub, mid = (tip + hub) / 2;   // m
/* a straight blade: the same section from root to tip. Its area cancels. MPa */
const bar = (rho, om_ = w, len = L, rm = mid) => rho * om_ ** 2 * len * rm / 1e6;
/* a blade that gets thinner evenly: the tip has the share k of the root's area. Its mass, its centre of mass, its root stress */
const taper = (k, A = A_.DO_ROOT, rho = A_.TI, om_ = w, h = hub, len = L) => { const mass = rho * A * len * (1 + k) / 2, c = h + len * (1 + 2 * k) / (3 * (1 + k)), P = pull(mass, c, om_); return { k, mass, c, F: P, s: P / A / 1e6 }; };
const face = (n, P) => n * P / (2 * PI);                        // N on each of the two cut faces of the ring
const T = face(N, F), v = w * A_.RING_R;
/* the design task: the largest whole % that keeps twice the take-off pull within LIMIT */
const task = p => { const o = taper(p / 100); return { ...o, p, s2: A_.RULE * o.s, ok: A_.RULE * o.s <= A_.LIMIT }; };
let ANS = A_.K_LO; for (let p = A_.K_LO; p <= A_.K_HI; p++) if (task(p).ok) ANS = p;
window.S1 = { A: A_, NASA, N, m, r, D, rpm, rpmC, g, om, w, pull, F, FkN: F / 1000, tonnes, FC: pull(m, r, om(rpmC)) / 1000,
  tip, hub, L, mid, root: F / A_.ROOT / 1e6, bar, ti: bar(A_.TI), carbon: bar(A_.CARBON), taper, face, T: T / 1000, v,
  ringBlades: T / A_.RING_A / 1e6, ringOwn: A_.TI * v * v / 1e6, up: Math.sqrt(A_.RULE),
  nasaFA: NASA.F / NASA.A / 1e6, nasaKg: NASA.kg / (A_.TI * NASA.len * NASA.A), nasaBar: bar(A_.TI, om(NASA.rpm), NASA.len, NASA.tip - NASA.len / 2), task, ANS };
})();
