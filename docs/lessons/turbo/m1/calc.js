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
   o.out adds the exit triangle; o.hideB2 hides β₂; o.noV2 leaves out V₂ and α₂ (they come one step later); o.wt labels the relative swirl U − Vθ₂; o.sketch labels with symbols only, for practice problems. */
const svg = (t, o = {}) => {
  const s = 230 / 470, ox = 60, oy = 250, X = v => ox + v * s, Y = v => oy - v * s, f = (v, d = 1) => LP.f(v, d), sk = o.sketch;
  const cxv = t.Cx_ ?? Cx, cx = X(cxv), a2 = Math.atan(t.Vt / cxv) * 180 / Math.PI;
  const ln = (x1, y1, x2, y2, cls, lab, lx, ly, anchor) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#ah)"/>${lab ? `<text x="${lx}" y="${ly}" class="${cls}"${anchor ? ` text-anchor="${anchor}"` : ''}>${lab}</text>` : ''}`;
  const L = (sym, v, extra = '') => sk ? sym + extra : `${sym} ${f(v)}${extra}`;
  const yV2 = Y(-t.Vt);
  // angle arcs: β from the axis to W (up, against the blade), α from the axis to V₂ (down, with the blade)
  const arc = (r, deg, down, cls) => { const a = deg * Math.PI / 180, ex = ox + r * Math.cos(a), ey = oy + (down ? 1 : -1) * r * Math.sin(a); return `<path d="M${ox + r} ${oy}A${r} ${r} 0 0 ${down ? 1 : 0} ${ex} ${ey}" class="arc ${cls}"/>`; };
  const ang = (r, deg, down, cls, lab) => `${arc(r, deg, down, cls)}<text x="${ox + (r + 6) * Math.cos(deg * Math.PI / 360)}" y="${oy + (down ? 1 : -1) * (r + 6) * Math.sin(deg * Math.PI / 360) + (down ? 14 : -2)}" class="${cls} al">${lab}</text>`;
  // voice-synced picture (player cuePic): o.at[part] = the sentence that draws it in, o.hi[part] = the sentence that blinks it
  const P = (k, h) => { const at = o.at && o.at[k], hi = o.hi && o.hi[k]; return at == null && hi == null ? h : `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`; };
  const q = o.ask, Q = x => q === x ? ' = ?' : '';
  const aria = sk ? `Velocity triangle sketch, symbols only: axial speed Cx, blade speed U, relative inlet W₁ at β₁${o.out ? `; exit swirl Vθ₂, absolute V₂ at α₂, relative W₂ at β₂${o.B2 ? ` (β₂ ${f(o.B2)}° given)` : ''}` : ''}${q ? `. Asked: ${{ b2: 'β₂', a2: 'α₂', V2: 'Vθ₂' }[q]}` : ''}` : null;
  return `<svg viewBox="0 0 380 ${o.out ? 380 : 300}" role="img" aria-label="${aria ? aria : `Velocity triangles: axial speed Cx ${f(cxv)} m/s, blade speed U ${f(t.U)} m/s pointing the way the blade moves, relative inlet W₁${sk ? '' : ` ${f(t.W1)} m/s at β₁ ${f(t.b1)}°`}${o.out ? `. Exit: swirl Vθ₂ ${f(t.Vt)} m/s in the blade’s direction, ${o.noV2 ? '' : 'absolute V₂ at α₂, '}relative W₂${o.wt ? `, relative swirl Wθ₂ ${f(t.Wt)} m/s` : ''}${sk || o.hideB2 ? ' at β₂, unknown' : ` ${f(t.W2)} m/s at β₂ ${f(t.b2)}°`}` : ''}`}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
  <style>.tri line{stroke-width:3}svg .tri text,.pic svg .tri text{font:${sk ? 22 : 19}px var(--f-ui);stroke:none}svg .tri .al,.pic svg .tri .al{font-size:${sk ? 19 : 16}px}.tri .arc{fill:none;stroke-width:2}.tri .br{stroke-width:5;opacity:.55}.k{stroke:var(--tri-2,var(--ink-2));fill:var(--tri-2,var(--ink-2))}.w1{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}.w2{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}.c2{stroke:var(--tri-3,var(--ink-3));fill:var(--tri-3,var(--ink-3))}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}</style>
  <g class="tri"><line x1="${ox - 30}" y1="${oy}" x2="370" y2="${oy}" class="ax"/><text x="${ox - 50}" y="${oy - 8}" class="k">axis →</text>
  ${P('Cx', ln(ox, oy, cx, oy, 'k', L('Cx', cxv), cx + 8, oy + 6))}
  ${P('U', ln(cx, Y(t.U), cx, oy, 'k', L('U', t.U, ' ↓ blade'), cx + 8, Y(t.U * (o.wt ? 0.85 : 0.25)) + 6))}${o.wt ? P('Wt', `<line x1="${cx - 6}" y1="${Y(t.Wt)}" x2="${cx - 6}" y2="${oy}" class="w2 br"/><text x="${cx + 8}" y="${Y(t.Wt * 0.5) + 6}" class="w2">Wθ₂ = U − Vθ₂ = ${f(t.Wt)}</text>`) : ''}
  ${P('W1', ang(34, t.b1, false, 'w1', 'β₁'))}${o.out ? P('W2', ang(62, o.hideB2 || sk ? t.b2 : t.b2, false, 'w2', 'β₂')) + (o.noV2 ? '' : P('V2', ang(46, a2, true, 'c2', 'α₂'))) : ''}
  ${P('W1', ln(ox, oy, cx, Y(t.U), 'w1', sk ? 'W₁ at β₁' : `W₁ ${f(t.W1)} at β₁ ${f(t.b1)}°`, ox + 4, Y(t.U) - 8))}
  ${o.out ? P('W2', ln(ox, oy, cx, Y(t.Wt), 'w2', sk || o.hideB2 ? (sk ? `W₂ at β₂${q ? (o.B2 ? ` ${f(o.B2)}°` : Q('b2')) : ' = ?'}` : `W₂ ${f(t.W2)} at β₂ = ?`) : `W₂ ${f(t.W2)} at β₂ ${f(t.b2)}°`, cx + 8, Y(t.Wt) + 6))
    + P('Vt', ln(cx, oy, cx, yV2, 'c2', sk ? `Vθ₂${Q('V2')} ↓` : L('Vθ₂', t.Vt, ' ↓'), cx + 8, (oy + yV2) / 2 + 6))
    + (o.noV2 ? '' : P('V2', ln(ox, oy, cx, yV2, 'c2', sk ? `V₂ at α₂${Q('a2')}` : `V₂ at α₂ ${f(a2)}°`, ox + (cx - ox) * 0.25, yV2 + 26))) : ''}
  </g></svg>`;
};
const Nfirst = Math.ceil(hi / 10) * 10;   // the first speed on the 10 rpm slider that passes
/* the exit-triangle skill draws its own triangle, wherever it is practised (unit page or review) */
if (window.JetSkills && window.JetSkills['m1.tri']) window.JetSkills['m1.tri'].pic = Q => { const t = Q.tri, Wt = t.U - t.V2, b = x => Math.atan(x / t.Cx) * 180 / Math.PI; return svg({ U: t.U, Cx_: t.Cx, Vt: t.V2, Wt, W1: Math.hypot(t.Cx, t.U), W2: Math.hypot(t.Cx, Wt), b1: b(t.U), b2: b(Wt) }, { out: true, sketch: true, ask: t.ask, B2: t.B2 }); };
window.M1 = { Nfirst, A: A_, D, N1, W, BPR, FPR, eFan, cp, g, Rg, rt, rh, area: A, rho0, Cx0, Cx, Ts, a, dh, T, Wbyp, P, cars: P / (A_.CAR_KW * 1000), Nmin: hi, tip, svg };
})();
