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
/* the velocity triangles at the tip, drawn to scale: axial to the right, the blade moving down the page */
const svg = (t, o = {}) => {
  const s = 250 / 470, ox = 60, oy = 290, X = v => ox + v * s, Y = v => oy - v * s, f = (v, d = 1) => LP.f(v, d);
  const ln = (x1, y1, x2, y2, cls, lab, lx, ly) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#ah)"/>${lab ? `<text x="${lx}" y="${ly}" class="${cls}">${lab}</text>` : ''}`;
  const cx = X(t.Cx_ ?? Cx);
  // the U label goes where it clears the W₂ and Vθ₂ labels (they move as the speed changes)
  const busy = o.out ? [Y(t.Wt) + 18, Y(t.U - t.Vt / 2) - 10] : [];
  const yU = [Y(t.U / 2), Y(t.U * 0.8), Y(t.U * 0.2)].map(y => [y, Math.min(99, ...busy.map(b => Math.abs(b - y)))]).sort((a, b) => b[1] - a[1] || 0)[0][0];
  return `<svg viewBox="0 0 440 330" role="img" aria-label="Velocity triangles at the fan tip: axial speed Cx ${f(Cx)} m/s, blade speed U ${f(t.U)} m/s, relative inlet W₁ ${f(t.W1)} m/s at β₁ ${f(t.b1)}°${o.out ? `, exit swirl Vθ₂ ${f(t.Vt)} m/s, relative exit W₂ ${f(t.W2)} m/s${o.hideB2 ? '' : ` at β₂ ${f(t.b2)}°`}` : ''}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
  <style>.tri line{stroke-width:3}.tri text{font:17px var(--f-ui);stroke:none}.k{stroke:var(--tri-2,var(--ink-2));fill:var(--tri-2,var(--ink-2))}.w1{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}.w2{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}.c2{stroke:var(--tri-3,var(--ink-3));fill:var(--tri-3,var(--ink-3))}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}</style>
  <g class="tri"><line x1="${ox - 30}" y1="${oy}" x2="430" y2="${oy}" class="ax"/><text x="${ox - 30}" y="${oy + 22}" class="k">axis →</text>
  ${ln(ox, oy, cx, oy, 'k', `Cx ${f(Cx)}`, cx - 70, oy + 22)}
  ${ln(cx, Y(t.U), cx, oy, 'k', `U ${f(t.U)}`, cx + 8, yU)}
  ${ln(ox, oy, cx, Y(t.U), 'w1', `W₁ ${f(t.W1)} · β₁ ${f(t.b1)}°`, ox + 4, Y(t.U) - 8)}
  ${o.out ? ln(ox, oy, cx, Y(t.Wt), 'w2', o.hideB2 ? `W₂ ${f(t.W2)} · β₂ = ?` : `W₂ ${f(t.W2)} · β₂ ${f(t.b2)}°`, cx + 8, Y(t.Wt) + 18) + ln(cx, Y(t.Wt), cx, Y(t.U), 'c2', `Vθ₂ ${f(t.Vt)}`, cx + 8, Y(t.U - t.Vt / 2) - 10) : ''}
  </g></svg>`;
};
const Nfirst = Math.ceil(hi / 10) * 10;   // the first speed on the 10 rpm slider that passes
window.M1 = { Nfirst, A: A_, D, N1, W, BPR, FPR, eFan, cp, g, Rg, rt, rh, area: A, rho0, Cx0, Cx, Ts, a, dh, T, Wbyp, P, cars: P / (A_.CAR_KW * 1000), Nmin: hi, tip, svg };
})();
