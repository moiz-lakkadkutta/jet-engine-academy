/* m1 · the numbers for the ESN 011 fan tip at take-off, computed the way the learner computes them.
   Inputs: JetRef plus the declared assumptions below. check.mjs referees the results against the engine model
   (knowledge-tree/src/physics-model.js, triangles()). Used by lesson.js (Watch) and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref, PI = Math.PI;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  T0: 288.15, P0: 101325,            // ISA sea-level static day, standing still: total = static at the intake
  HT: 0.30,                          // fan hub/tip ratio: the engine model's design value; pending JetRef key esn011.design.fanHubTip
  CAR_KW: 100,                       // a family car engine at full power, for scale
  DH_MIN: 0.72                       // de Haller's rule of thumb
};
const D = R('esn011.design.fanD'), N1 = R('esn011.takeoff.N1'), W = R('esn011.takeoff.W2'), BPR = R('esn011.takeoff.BPR');
const FPR = R('esn011.takeoff.FPR'), eFan = R('esn011.design.eFan');
const cp = R('const.cp_cold'), g = R('const.gamma_cold'), Rg = R('const.R');
const rt = D / 2, rh = A_.HT * rt, A = PI * (rt * rt - rh * rh);
const rho0 = A_.P0 / (Rg * A_.T0), Cx0 = W / (rho0 * A);
let Cx = Cx0, Ts = A_.T0;
for (let i = 0; i < 60; i++) { Ts = A_.T0 - Cx * Cx / (2 * cp); Cx = W / (rho0 * Math.pow(Ts / A_.T0, 1 / (g - 1)) * A); }
const a = Math.sqrt(g * Rg * Ts);
const tip = N => {                    // the tip at shaft speed N (rpm), doing the work the FPR needs
  const U = PI * D * N / 60, Vt = dh / U, Wt = U - Vt, W1 = Math.hypot(Cx, U), W2 = Math.hypot(Cx, Wt);
  const b1 = Math.atan(U / Cx) * 180 / PI, b2 = Math.atan(Wt / Cx) * 180 / PI;
  return { N, U, Vt, Wt, W1, W2, b1, b2, turn: b1 - b2, DH: W2 / W1, Mrel: W1 / a };
};
const dh = cp * A_.T0 * (Math.pow(FPR, (g - 1) / (g * eFan)) - 1);   // J/kg: polytropic compression, efficiency eFan
const T = tip(N1);
const Wbyp = W * BPR / (1 + BPR), P = Wbyp * dh;
let lo = 1000, hi = N1;               // lowest rpm that still passes de Haller
for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tip(m).DH >= A_.DH_MIN) hi = m; else lo = m; }
/* the velocity triangles, drawn to scale: axial to the right, the blade moving down the page.
   Inlet: W₁ + U = V₁ (= Cx, no swirl). Exit: W₂ + U = V₂; the swirl Vθ₂ points the way the blade moves (down).
   o.out adds the exit triangle; o.hideB2 hides β₂; o.sketch labels with symbols only, for practice problems. */
const svg = (t, o = {}) => {
  const s = 230 / 470, ox = 60, oy = 250, X = v => ox + v * s, Y = v => oy - v * s, f = (v, d = 1) => LP.f(v, d), sk = o.sketch;
  const cxv = t.Cx_ ?? Cx, cx = X(cxv), a2 = Math.atan(t.Vt / cxv) * 180 / Math.PI;
  const ln = (x1, y1, x2, y2, cls, lab, lx, ly, anchor) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#ah)"/>${lab ? `<text x="${lx}" y="${ly}" class="${cls}"${anchor ? ` text-anchor="${anchor}"` : ''}>${lab}</text>` : ''}`;
  const L = (sym, v, extra = '') => sk ? sym + extra : `${sym} ${f(v)}${extra}`;
  const yV2 = Y(-t.Vt);
  return `<svg viewBox="0 0 440 ${o.out ? 380 : 300}" role="img" aria-label="Velocity triangles: axial speed Cx ${f(cxv)} m/s, blade speed U ${f(t.U)} m/s pointing the way the blade moves, relative inlet W₁${sk ? '' : ` ${f(t.W1)} m/s at β₁ ${f(t.b1)}°`}${o.out ? `. Exit: swirl Vθ₂ ${f(t.Vt)} m/s in the blade’s direction, absolute V₂ at α₂, relative W₂${sk || o.hideB2 ? ' at β₂, unknown' : ` ${f(t.W2)} m/s at β₂ ${f(t.b2)}°`}` : ''}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
  <style>.tri line{stroke-width:3}.tri text{font:17px var(--f-ui);stroke:none}.k{stroke:var(--tri-2,var(--ink-2));fill:var(--tri-2,var(--ink-2))}.w1{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}.w2{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}.c2{stroke:var(--tri-3,var(--ink-3));fill:var(--tri-3,var(--ink-3))}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}</style>
  <g class="tri"><line x1="${ox - 30}" y1="${oy}" x2="430" y2="${oy}" class="ax"/><text x="${ox - 50}" y="${oy - 8}" class="k">axis →</text>
  ${ln(ox, oy, cx, oy, 'k', L('Cx', cxv), cx + 8, oy + 6)}
  ${ln(cx, Y(t.U), cx, oy, 'k', L('U', t.U, ' ↓ blade'), cx + 8, Y(t.U * 0.25) + 6)}
  ${ln(ox, oy, cx, Y(t.U), 'w1', sk ? 'W₁ · β₁' : `W₁ ${f(t.W1)} · β₁ ${f(t.b1)}°`, ox + 4, Y(t.U) - 8)}
  ${o.out ? ln(ox, oy, cx, Y(t.Wt), 'w2', sk || o.hideB2 ? (sk ? 'W₂ · β₂ = ?' : `W₂ ${f(t.W2)} · β₂ = ?`) : `W₂ ${f(t.W2)} · β₂ ${f(t.b2)}°`, cx + 8, Y(t.Wt) + 6)
    + ln(cx, oy, cx, yV2, 'c2', L('Vθ₂', t.Vt, ' ↓'), cx + 8, (oy + yV2) / 2 + 6)
    + ln(ox, oy, cx, yV2, 'c2', sk ? 'V₂ · α₂' : `V₂ · α₂ ${f(a2)}°`, ox + (cx - ox) * 0.25, yV2 + 26) : ''}
  </g></svg>`;
};
const Nfirst = Math.ceil(hi / 10) * 10;   // the first speed on the 10 rpm slider that passes
window.M1 = { Nfirst, A: A_, D, N1, W, BPR, FPR, eFan, cp, g, Rg, rt, rh, area: A, rho0, Cx0, Cx, Ts, a, dh, T, Wbyp, P, cars: P / (A_.CAR_KW * 1000), Nmin: hi, tip, svg };
})();
