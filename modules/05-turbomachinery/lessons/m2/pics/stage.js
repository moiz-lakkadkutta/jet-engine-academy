/* m2 pictures · reaction and the blades: P.react, P.fanR and P.hptR (who shares the enthalpy change), P.turn (the two blades
   at their real flow angles), P.grad (rising against falling pressure) and P.end (loading against disc stress). */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, cue, svg, f, q1, q0, blade } = P, F = M.fan, H = M.hpt, pct = v => `${f(v * 100)} %`;
const X = 30, W = 400;
/* one bar for a stage's whole static enthalpy change, cut where the first row ends; the rotor's part is solid */
const bar = (y, a, rotorFirst) => { const c = X + W * a; return `<rect x="${X}" y="${y}" width="${(W * a).toFixed(1)}" height="46" class="${rotorFirst ? 'solid' : 'soft'}"/><rect x="${c.toFixed(1)}" y="${y}" width="${(W * (1 - a)).toFixed(1)}" height="46" class="${rotorFirst ? 'soft' : 'solid'}"/>`; };
/* REACT. 0: the stage's change, with the rotor's share R. 1: the condition. 2: how the swirl gives it. */
P.react = svg(460, 250, 'One bar stands for the whole static enthalpy change in a stage. The rotor’s share of it is the reaction R; the still vanes make the rest, 1 − R.',
  `${cue(0, `${txt(X, 34, 'one stage: change in static enthalpy', 'k')}${bar(60, 0.6, true)}${txt(X + W * 0.3, 140, 'rotor: R', 'b', { anchor: 'middle' })}${txt(X + W * 0.8, 140, 'vanes: 1 − R', '', { anchor: 'middle' })}`)}
   ${cue(1, txt(X, 190, 'speed out of the stage = speed in', 'k'))}${cue(2, txt(X, 226, 'more swirl, less reaction', 'b'))}`);
/* FAN R. 0: no swirl in. 1: R = 1 − ψ/2. 2: the fan's shares. */
P.fanR = svg(460, 250, `The fan tip’s bar: the rotor makes ${pct(F.R)} of the static enthalpy rise, the vanes behind it ${pct(1 - F.R)}.`,
  `${cue(0, txt(X, 34, 'fan tip: no swirl in', 'k'))}${cue(1, txt(X, 220, 'R = 1 − ψ/2', 'b'))}
   ${cue(2, `${bar(60, F.R, true)}${txt(X + W * F.R / 2, 140, `rotor ${pct(F.R)}`, 'b', { anchor: 'middle' })}${txt(X + W, 140, `vanes ${pct(1 - F.R)}`, '', { anchor: 'end' })}`)}`);
/* HPT R, a question: the cut between nozzle vanes and rotor shows after the answer. */
P.hptR = svg(460, 250, 'The turbine stage’s bar. The gas goes through the nozzle vanes first, then the rotor, and leaves without swirl. The rotor’s share R is the unknown.',
  `${cue(1, txt(X, 34, 'turbine stage: no swirl out', 'k'))}${q0(`<rect x="${X}" y="60" width="${W}" height="46" class="dash"/>${txt(X + W / 2, 91, 'vanes ? rotor', 'b', { anchor: 'middle' })}`)}
   ${q1(`${bar(60, 1 - H.R, false)}${txt(X + W * (1 - H.R) / 2, 140, `vanes ${pct(1 - H.R)}`, '', { anchor: 'middle' })}${txt(X + W, 140, `rotor ${pct(H.R)}`, 'b', { anchor: 'end' })}`)}${cue(2, txt(X, 220, 'R = 1 − ψ/2', 'b'))}`,
  { done: `The turbine stage’s bar: the nozzle vanes make ${pct(1 - H.R)} of the fall in static enthalpy, the rotor ${pct(H.R)}.` });

/* TURN. The two rotor blades with the flow as each blade sees it, at the computed angles. 0: the numbers fix the triangle.
   1: the fan tip's blade. 2: the turbine blade. */
{
  const one = (x, y, c, a0, a1, th, L) => { const b = blade(x, y, c, a0, a1, th), r = d => d / 57.29578, ux = Math.cos(r(a0)) * L, uy = -Math.sin(r(a0)) * L, vx = Math.cos(r(a1)) * L, vy = -Math.sin(r(a1)) * L;
    return `<path d="${b.d}" class="blade"/>${arr(x - ux * 1.12, y - uy * 1.12, x - ux * .12, y - uy * .12, { q: 'rel' })}${arr(b.te[0] + vx * .1, b.te[1] + vy * .1, b.te[0] + vx * 1.1, b.te[1] + vy * 1.1, { q: 'rel' })}`; };
  P.turn = svg(460, 340, `Two rotor blades and the flow as each blade sees it. The fan tip turns its air by ${f(F.turn)} degrees, almost straight. The turbine blade turns its gas by ${f(H.turn)} degrees, like a bucket.`,
    `${cue(0, `${txt(6, 30, 'fan tip', 'b')}${txt(250, 30, 'turbine stage', 'b')}<path d="M226 14V326" class="ax"/>`)}
     ${cue(1, `${one(78, 226, 54, F.b1, F.b2, 5, 74)}${txt(6, 326, `turns ${f(F.turn)}°`, 'b')}`)}
     ${cue(2, `${one(308, 166, 78, -H.b1, H.b2, 13, 72)}${txt(250, 326, `turns ${f(H.turn)}°`, 'b')}`)}`);
}

/* GRAD. Static pressure along the flow, not to scale. 0: the fan: up through both rows. 1: pushed back. 2: (too much: it
   separates). 3: the turbine: down through both rows. 4: pushed along. */
{
  const panel = (x, up, a, b) => { const y = v => up ? 220 - v * 120 : 100 + v * 120, x1 = x + 24, x2 = x + 84, x3 = x + 108, x4 = x + 168;
    return `<rect x="${x1}" y="70" width="60" height="170" class="rowb"/><rect x="${x3}" y="70" width="60" height="170" class="rowb"/>${txt(x1 + 30, 264, up ? 'rotor' : 'vanes', 'k sm', { anchor: 'middle' })}${txt(x3 + 30, 264, up ? 'vanes' : 'rotor', 'k sm', { anchor: 'middle' })}<path d="M${x} ${y(0)}H${x1}L${x2} ${y(a).toFixed(1)}H${x3}L${x4} ${y(b)}H${x4 + 20}" class="ln"/>`; };
  P.grad = svg(460, 330, 'Static pressure along the flow. In the fan it rises through the rotor and the vanes and pushes back on the slow air at the blade surface. In the turbine it falls through the vanes and the rotor and pushes the gas along.',
    `${cue(0, `${txt(14, 30, 'fan', 'b')}${txt(14, 58, 'pressure rises', 'k')}${panel(14, true, F.R, 1)}`)}${cue(1, `${arr(170, 300, 60, 300, {})}${txt(18, 324, 'pushed back', 'sm')}`)}
     ${cue(3, `${txt(250, 30, 'turbine', 'b')}${txt(250, 58, 'pressure falls', 'k')}${panel(250, false, 1 - H.R, 1)}`)}${cue(4, `${arr(290, 300, 400, 300, {})}${txt(290, 324, 'pushed along', 'sm')}`)}`,
    { css: 'svg.m2.m2 .rowb{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}' });
}

/* END. Against the mean radius, both to one scale from zero (1 = ESN 011's own radius): 0: loading falls with U². 1: disc stress rises with U². 2: the window between. */
{
  const r0 = M.LO / 1000, r1 = M.HI / 1000, X0 = 40, X1 = 420, Y = v => 250 - (v - 0.6) * 260, Xr = r => X0 + (r - r0) / (r1 - r0) * (X1 - X0), k = M.A.HPT_R;
  const curve = fn => 'M' + Array.from({ length: 21 }, (_, i) => { const r = r0 + (r1 - r0) * i / 20; return `${Xr(r).toFixed(1)} ${Y(fn(r)).toFixed(1)}`; }).join('L');
  P.end = svg(460, 330, 'Two curves against the radius of the blades. The loading falls as the radius grows; the stress in the disc rises. The designer works in the space between.',
    `<path d="M${X0} 20V262H${X1}" class="ln2"/>${txt(X1, 304, 'larger radius →', 'k', { anchor: 'end' })}
     ${cue(0, `<path d="${curve(r => (k / r) ** 2)}" class="ln"/>${txt(X0 + 14, 46, 'loading', 'b')}`)}${cue(1, `<path d="${curve(r => (r / k) ** 2)}" class="ln dash2"/>${txt(X1 - 8, 46, 'disc stress', 'b', { anchor: 'end' })}`)}
     ${cue(2, `<rect x="${Xr(M.bestR / 1000).toFixed(1)}" y="70" width="${(Xr(M.maxR / 1000) - Xr(M.bestR / 1000)).toFixed(1)}" height="190" class="win"/>${txt((Xr(M.bestR / 1000) + Xr(M.maxR / 1000)) / 2, 240, 'your choice', '', { anchor: 'middle' })}`)}`,
    { css: 'svg.m2.m2.end text{font-size:35px}svg.m2.m2 .win{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}svg.m2.m2 .dash2{stroke-dasharray:10 7}', cls: 'end' });
}
})();
