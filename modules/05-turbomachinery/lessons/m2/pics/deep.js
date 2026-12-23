/* m2 pictures · Exam depth: the enthalpy-entropy (h-s) diagram of the turbine stage and of the fan tip's stage. The heights are
   to scale: each row's share of the static enthalpy change is the computed reaction. The entropy steps are drawn larger than
   they are. A dot is a static state; the small square above it is the total state there (dashed: its total enthalpy). Loaded by index.html only. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, svg, f, ROOT } = P, pct = v => `${f(v * 100)} %`;
const TOP = 86, H = 170, LOW = TOP + H, gap = m => H * m.phi * m.phi / (2 * m.psi);   // gap: the speed's part, h₀ − h = V²/2, to the same scale as the work; there is no swirl at these points
/* pts: [entropy x, y, name, label's x and y from the point]; the last pressure's curve reaches back to the loss-free end, end = [x, y], an open dot; shares: [from y, to y, text] */
const hs = (label, pts, shares, end, up, V) => svg(500, 336, label, `<g transform="translate(40 0)"><path d="M150 20V306H452" class="ln2"/>${txt(142, 34, 'h', 'b', { anchor: 'end' })}${txt(452, 330, 's', 'b', { anchor: 'end' })}
  ${pts.map(([x, y, n, dx = 66, dy = -24], i) => `<path d="${i === 2 ? `M${end[0]} ${end[1]}L` : 'M'}${x - 30} ${y + 11}Q${x + 20} ${y - 4} ${x + 62} ${y - 28}" class="ln2"/>${txt(x + dx, y + dy, n, 'k')}`).join('')}
  <path d="M${pts[0][0]} ${pts[0][1]}V${end[1]}" class="dash"/><path d="M${pts.map(p => `${p[0]} ${p[1]}`).join('L')}" class="ln"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" class="solid"/>`).join('')}<circle cx="${end[0]}" cy="${end[1]}" r="5" style="fill:var(--surface);stroke:var(--tri-2);stroke-width:2"/>
  ${[pts[0], pts[2]].map(([x, y]) => `<path d="M${x} ${y}V${(y - V).toFixed(1)}H446" class="dash"/><rect x="${x - 5}" y="${(y - V - 5).toFixed(1)}" width="10" height="10" style="fill:var(--surface);stroke:var(--tri-1);stroke-width:2"/>`).join('')}${up ? arr(426, LOW - V, 426, TOP - V) : arr(426, TOP - V, 426, LOW - V)}${txt(416, (TOP + LOW) / 2 - V + 8, 'Δh₀', 'b', { anchor: 'end' })}
  ${shares.map(([a, b, t]) => `<path d="M132 ${a + 2}H122V${b - 2}H132" class="ln2"/>${txt(114, (a + b) / 2 + 8, t, 'b', { anchor: 'end' })}`).join('')}</g>`, { root: ROOT });
const R = M.hpt.R, m = TOP + H * (1 - R);
P.hsT = hs(`Enthalpy h up, entropy s across, for one turbine stage. The static state falls from the inlet pressure to p1 in the nozzle vanes, ${pct(1 - R)} of the fall, and from p1 to p2 in the rotor, ${pct(R)}. The path leans to the right: the losses raise the entropy. A dashed vertical line shows the same fall in pressure without losses: it is a little longer. A small square above the first and the last static state marks the total state there. The total enthalpy falls by the work.`,
  [[190, TOP, 'inlet p'], [226, m, 'p₁'], [256, LOW, 'p₂']], [[TOP, m, `vanes ${pct(1 - R)}`], [m, LOW, `rotor ${pct(R)}`]], [190, LOW + 20], false, gap(M.hpt));
const Rf = M.fan.R, n = LOW - H * Rf;
P.hsC = hs(`Enthalpy h up, entropy s across, for the fan tip’s stage. The static state rises from pressure p1 to p2 in the rotor, ${pct(Rf)} of the rise, and from p2 to p3 in the still vanes, ${pct(1 - Rf)}. The path leans to the right: the losses raise the entropy. A dashed vertical line shows the same rise in pressure without losses: it is a little shorter. A small square above the first and the last static state marks the total state there. The total enthalpy rises by the work.`,
  [[190, LOW, 'p₁'], [232, n, 'p₂', 58, 2], [262, TOP, 'p₃']], [[n, LOW, `rotor ${pct(Rf)}`], [TOP, n, `vanes ${pct(1 - Rf)}`]], [190, TOP + 22], true, gap(M.fan));
})();
