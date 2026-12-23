/* f2 · every number the unit shows, computed the way the learner computes it.
   ESN 011: JetRef (take-off and cruise fuel flow, cruise Mach and altitude). The flight itself (climb profile, fuel loaded,
   reserve, wind, distance in the climb) is a declared scenario, below. test/referee.mjs checks the values against the
   engine model (knowledge-tree/src/physics-model.js), the climb total included.
   Used by lesson.js and pics/*.js (Watch) and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                          // declared assumptions (plan v2 rule 10)
  /* the flight: the profile of module 00's own f2 page (modules/00-foundations/src/js/10-sims.js), so the numbers agree */
  T_TO: 120, T_CL: 1200,              // s: take-off flow held, then the climb
  A: 2.0, W_END: 0.9,                 // kg/s: the climb's flow falls in a straight line from A to W_END
  FUEL: 20200,                        // kg set aside for ESN 011 (one engine of two)
  READ: 4 * 3600,                     // s: when the gauge is read again
  /* International Standard Atmosphere, troposphere (ISO 2533) */
  T_SL: 288.15, LAPSE: 0.0065,
  /* the Do */
  RES: 1500,                          // kg: the reserve that must still be there on landing
  WIND: 25,                           // m/s: a tailwind out, so a headwind home
  D_CL: 260                           // km over the ground by the end of the climb
};
const Wto = R('esn011.takeoff.Wf'), Wcr = R('esn011.cruise.Wf'), M0 = R('esn011.cruise.M'), ALT = R('esn011.cruise.alt');
const c = (A_.A - A_.W_END) / (2 * A_.T_CL);          // kg/s²: fuel burned in the climb, m = A t − c t²
const tC = A_.T_TO + A_.T_CL;                         // s: the climb ends
/* fuel flow and fuel burned at time t (s) since the start of the take-off */
const flow = t => t < A_.T_TO ? Wto : t < tC ? A_.A - 2 * c * (t - A_.T_TO) : Wcr;
const cP = +c.toFixed(7);                              // c as the page prints it: every printed line uses this value
const climb = t => A_.A * t - c * t * t;              // kg burned t seconds into the climb
const mTO = Wto * A_.T_TO, mCL = (A_.A + A_.W_END) / 2 * A_.T_CL;
const burned = t => t <= A_.T_TO ? Wto * t : t <= tC ? mTO + climb(t - A_.T_TO) : mTO + mCL + Wcr * (t - tC);
const left = t => A_.FUEL - burned(t);
/* chapter 0: two readings, four hours apart */
const b4 = burned(A_.READ), avg4 = b4 / A_.READ, share4 = left(A_.READ) / A_.FUEL, times = Wto / avg4;
/* chapter 1: two readings close together at take-off, then the climb: the average over a shorter and shorter interval */
const ra = 20, rb = 60, La = left(ra), Lb = left(rb), dL = La - Lb;
const P0 = 300;                                        // s into the climb: the moment the tangent is drawn at
const chord = d => (climb(P0 + d) - climb(P0)) / d;    // kg/s: the average over the next d seconds
const T1 = 300, T2 = 900;                              // s into the climb: the two times of "between two times"
const LENS = [900, 90];                                // s each side of that moment: the lens, then ten times closer
const DS = [900, 300, 60], AV = DS.map(chord), wP = A_.A - 2 * c * P0;
/* chapter 2: areas */
/* step 12: suppose the flow fell from A to W_END along a curve, steep at first and level at the end (imagined: the climb's own
   line is straight). Its slices, and the exact area: T × (W_END + (A − W_END)/3) */
const curve = t => A_.W_END + (A_.A - A_.W_END) * (1 - t / A_.T_CL) ** 2, cut = n => { const h = A_.T_CL / n; let s = 0; for (let i = 0; i < n; i++) s += curve(i * h) * h; return s; };
const mCV = A_.T_CL * (A_.W_END + (A_.A - A_.W_END) / 3);
const NS = [4, 12, 60], SL = NS.map(cut), tCR = A_.READ - tC, mCR = Wcr * tCR;
/* chapter 3: cruise speed (ISA at the cruise altitude) and fuel for each kilometre */
const T0 = A_.T_SL - A_.LAPSE * ALT, V0 = M0 * Math.sqrt(R('const.gamma_cold') * R('const.R') * T0), kgkm = 1000 * Wcr / V0;

/* The Do: turn back at T minutes, fly home at cruise flow, land with the reserve. */
const Vout = V0 + A_.WIND, Vhome = V0 - A_.WIND;       // m/s over the ground
const trip = (T, wind = A_.WIND) => { const t = T * 60, D = A_.D_CL * 1000 + (V0 + wind) * (t - tC), th = D / (V0 - wind), out = burned(t), home = Wcr * th;
  return { T, t, D, th, out, home, atTurn: A_.FUEL - out, land: A_.FUEL - out - home, dry: t + (A_.FUEL - out) / Wcr, end: t + th }; };
/* the latest turn (minutes, exact) for a wind and a reserve: fuel out + fuel home = fuel set aside − reserve */
const latest = (wind, res) => { const k = Wcr * (1 + (V0 + wind) / (V0 - wind)); return (tC + (A_.FUEL - res - mTO - mCL - Wcr * A_.D_CL * 1000 / (V0 - wind)) / k) / 60; };
const TX = latest(A_.WIND, A_.RES), T_ANS = Math.floor(TX);
/* a real turn: two minutes at cruise flow. Counted, the last whole minute is this one */
const turnKg = Wcr * 120, T_TURN = Math.floor(latest(A_.WIND, A_.RES + turnKg));
const Q = { TX, T_ANS, turnKg, T_TURN, T_HALF: A_.READ / 60, noWind: latest(0, A_.RES), noRes: latest(A_.WIND, 0), neither: latest(0, 0),
  halfUsable: (A_.FUEL - A_.RES) / 2, min: 60, max: 300, start: A_.READ / 60 };
/* two more slips, as minutes: turning when half of what is above the reserve is gone; the wind on the wrong legs */
Q.halfAbove = (tC + (Q.halfUsable - mTO - mCL) / Wcr) / 60; Q.swapped = latest(-A_.WIND, A_.RES);
/* the hand steps before the live model, and the worked solution after it. Each value is worked out from the numbers the page prints,
   rounded as it prints them, so every printed line gives its printed result. test/referee.mjs checks each against the unrounded flight.
   The cruise flow comes from a fuel counter, set to zero C0 s into the flight and read at C1 and C2, all in cruise. */
const rd = (v, d) => +v.toFixed(d), kmOut = 1000 * Wcr / Vout, kmHome = 1000 * Wcr / Vhome, C0 = 1800, C1 = 2400, C2 = 6000;
const H = { C1, C2, C0, r1: rd(Wcr * (C1 - C0), 0), r2: rd(Wcr * (C2 - C0), 0), Vout: rd(Vout, 1), Vhome: rd(Vhome, 1), Wto: rd(Wto, 3) };
H.mTO = rd(H.Wto * A_.T_TO, 0); H.mCL = rd((A_.A + A_.W_END) / 2 * A_.T_CL, 0); H.used = H.mTO + H.mCL;             // a: an area
H.dm = H.r2 - H.r1; H.W = rd(H.dm / (C2 - C1), 4);                                                                    // b: a slope
H.kmOut = rd(1000 * H.W / H.Vout, 3); H.kmHome = rd(1000 * H.W / H.Vhome, 3); H.both = rd(H.kmOut + H.kmHome, 3);     // c: two rates chained
H.left = A_.FUEL - H.used; H.home0 = rd(A_.D_CL * H.kmHome, 0); H.free = H.left - A_.RES - H.home0;                   // d: free to burn
H.km = rd(H.free / H.both, 0); H.min = rd(H.km * 1000 / H.Vout / 60, 1); H.T = rd(tC / 60 + H.min, 1);                // e: the last safe minute

window.F2 = { A: A_, Wto, Wcr, M0, ALT, c, cP, tC, flow, climb, burned, left, mTO, mCL, b4, avg4, share4, times, ra, rb, La, Lb, dL,
  P0, T1, T2, LENS, chord, DS, AV, wP, curve, cut, mCV, NS, SL, H, tCR, mCR, T0, V0, kgkm, Vout, Vhome, kmOut, kmHome, trip, latest, Q };
})();
