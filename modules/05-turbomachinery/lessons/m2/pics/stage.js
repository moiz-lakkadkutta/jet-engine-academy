/* m2 pictures · reaction and the blades: P.react, P.fanR and P.hptR (who shares the enthalpy change), P.share and P.react (what the reaction is), P.turn and P.cross (the
   blades at their real flow angles), P.grad (rising against falling pressure) and P.end (loading against disc stress). */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, cue, svg, f, q1, q0, blade } = P, F = M.fan, H = M.hpt, pct = v => `${f(v * 100)} %`;
const X = 30, W = 400;
/* one bar for a stage's whole static enthalpy change, cut where the first row ends; the rotor's part is solid */
const bar = (y, a, rotorFirst) => { const c = X + W * a; return `<rect x="${X}" y="${y}" width="${(W * a).toFixed(1)}" height="46" class="${rotorFirst ? 'solid' : 'soft'}"/><rect x="${c.toFixed(1)}" y="${y}" width="${(W * (1 - a)).toFixed(1)}" height="46" class="${rotorFirst ? 'soft' : 'solid'}"/>`; };
/* SHARE, a question. 1: a compressor stage's whole change as one bar. 3: the bar is cut, and the rotor's part is R. 4: the vanes' part.
   After the answer: the sum. The cut is at the answer's own place, 0.75, so the picture never contradicts it. */
{ const a = 0.75, c = X + W * a;
P.share = svg(460, 186, 'One bar stands for the whole change in static enthalpy in a compressor stage. It is cut in two: the rotor’s part is the reaction R, and the still vanes make the rest, 1 − R.',
  `${cue(1, `${txt(X, 34, 'whole change: both rows', 'k')}<rect x="${X}" y="50" width="${W}" height="46" class="soft"/>`)}
   ${cue(3, `<rect x="${X}" y="50" width="${W * a}" height="46" class="solid"/>${txt(X + W * a / 2, 128, 'rotor: R', 'b', { anchor: 'middle' })}`)}
   ${cue(4, txt(X + W, 128, 'vanes: 1 − R', '', { anchor: 'end' }))}
   ${q1(txt(X + W / 2, 172, 'R = 15 ÷ 20 = 0.75', 'b', { anchor: 'middle' }))}`,
  { cls: 'fr', done: 'One bar stands for the whole change in static enthalpy in a compressor stage, 20 kilojoules per kilogram. The rotor’s part is 15, so R is 0.75, and the still vanes make 0.25.' }); }
/* REACT. 0: the stage's change, with the rotor's share R. 1: the rotor's work as a second bar, cut at the same place: the part that
   only changes speed is the average swirl over U (for a repeating stage: test/routes.mjs). 2: the rest is R. 3: an impulse stage:
   the cut slides to R = 0 in both bars. */
{ const a = 0.6, c = X + W * a, two = y => `<rect x="${X}" y="${y}" width="${W}" height="46" class="soft"/><rect x="${X}" y="${y}" width="${W * a}" height="46" class="solid cut"/>`;
P.react = svg(460, 340, 'One bar stands for the whole static enthalpy change in a stage: the rotor’s part is R, and the still vanes make the rest. A second bar stands for the rotor’s work, cut at the same place: one part, R, changes the static enthalpy, and the other, the average swirl divided by U, only changes the flow’s speed. When the reaction is zero, the cut moves to the end: the still vanes make the whole change, and all of the rotor’s work changes the speed.',
  `${cue(0, `${txt(X, 34, 'one stage: change in static enthalpy', 'k')}${two(50)}<g class="some">${txt(X + W * a / 2, 132, 'rotor: R', 'b', { anchor: 'middle' })}${txt(X + W * (1 + a) / 2, 132, 'vanes: 1 − R', '', { anchor: 'middle' })}</g>`)}
   ${cue(1, `${txt(X, 184, 'the rotor’s work', 'k')}${two(200)}<g class="some">${txt(c + 14, 282, 'speed: average')}${txt(c + 14, 327, 'swirl ÷ U')}</g>`)}
   ${cue(2, `<g class="some">${txt(X + W * a / 2, 282, 'enthalpy: R', 'b', { anchor: 'middle' })}</g>`)}
   ${cue(3, `${txt(X + W / 2, 132, 'R = 0: all in the vanes', 'b', { anchor: 'middle' })}${txt(X + W / 2, 282, 'all of it changes the speed', 'b', { anchor: 'middle' })}`)}`,
  { cls: 'fr', css: `.cut{transform-box:fill-box;transform-origin:left;transition:transform 1s cubic-bezier(.65,0,.35,1)}svg:has([data-at="3"].at) .cut{transform:scaleX(0)}svg:has([data-at="3"].at) .some{display:none}@media (prefers-reduced-motion:reduce){.cut{transition:none}}` }); }
/* FAN R. 0: no swirl in, and the whole rise as one bar. 1: said, and on the board. 2: the bar is cut into the fan's shares. */
P.fanR = svg(460, 170, `The fan tip’s bar: the rotor makes ${pct(F.R)} of the static enthalpy rise, the vanes behind it ${pct(1 - F.R)}.`,
  `${cue(0, `${txt(X, 34, 'fan tip: no swirl in', 'k')}<g class="uncut"><rect x="${X}" y="60" width="${W}" height="46" class="soft"/>${txt(X + W / 2, 140, 'the whole rise', '', { anchor: 'middle' })}</g>`)}
   ${cue(2, `${bar(60, F.R, true)}${txt(X + W * F.R / 2, 140, `rotor ${pct(F.R)}`, 'b', { anchor: 'middle' })}${txt(X + W, 140, `vanes ${pct(1 - F.R)}`, '', { anchor: 'end' })}`)}`, { cls: 'fr', css: 'svg:has([data-at="2"].at) .uncut{display:none}' });
/* HPT R, a question: the cut between nozzle vanes and rotor shows after the answer. */
P.hptR = svg(460, 170, 'The turbine stage’s bar. The gas goes through the nozzle vanes first, then the rotor, and leaves without swirl. The rotor’s share R is the unknown.',
  `${cue(1, txt(X, 34, 'turbine stage: no swirl out', 'k'))}${q0(`<rect x="${X}" y="60" width="${W}" height="46" class="dash"/>${txt(X + W / 2, 91, 'vanes ? rotor', 'b', { anchor: 'middle' })}`)}
   ${q1(`${bar(60, 1 - H.R, false)}${txt(X + W * (1 - H.R) / 2, 140, `vanes ${pct(1 - H.R)}`, '', { anchor: 'middle' })}${txt(X + W, 140, `rotor ${pct(H.R)}`, 'b', { anchor: 'end' })}`)}`,
  { done: `The turbine stage’s bar: the nozzle vanes make ${pct(1 - H.R)} of the fall in static enthalpy, the rotor ${pct(H.R)}.` });

/* TURN and CROSS. A rotor blade with the flow as the blade sees it, at the computed angles, with its formulas under it, each when it is said.
   TURN, the fan tip. 0: the blade. 1: where an angle comes from: the swirl seen over the axial speed, φ. 2: that swirl is R + ψ/2, so β₁.
   3: after the rotor, β₂. 4: the turning. CROSS, the turbine stage in flow order: still vanes, then the rotor. 0: both blades, and the
   gas crossing the axis. 1: β₁. 2: β₂. 3: the turning. 4: the vanes' own angle, α₁. */
{
  const one = (x, y, c, a0, a1, th, L, q = 'rel') => { const b = blade(x, y, c, a0, a1, th), r = d => d / 57.29578, ux = Math.cos(r(a0)) * L, uy = -Math.sin(r(a0)) * L, vx = Math.cos(r(a1)) * L, vy = -Math.sin(r(a1)) * L;
    return { b: `<path d="${b.d}" class="blade"/>`, i: arr(x - ux * 1.12, y - uy * 1.12, x - ux * .12, y - uy * .12, { q }), s: [x - ux * 1.12, y - uy * 1.12], e: [b.te[0] + vx * .1, b.te[1] + vy * .1], w: `${arr(b.te[0] + vx * .1, b.te[1] + vy * .1, b.te[0] + vx * 1.1, b.te[1] + vy * 1.1, { q })}` }; };
  /* the axial line an angle is measured from, its arc and its name */
  const axis = (x, y, L) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${L}" class="dash"/>`, arc = (x, y, a) => `<path d="M${(x + 28).toFixed(1)} ${y.toFixed(1)}A28 28 0 0 ${a > 0 ? 0 : 1} ${(x + 28 * Math.cos(a / 57.29578)).toFixed(1)} ${(y - 28 * Math.sin(a / 57.29578)).toFixed(1)}" class="ln2"/>`, ang = (x, y, n, anchor, l = 'β', q = 'rel') => txt(x, y, `${l}${n}`, 'b', { q, anchor });
  const CSS = '@media (max-width:600px){body:not(.u-page) svg.m2.m2.turn text{font-size:26px}}';
  const fan = one(214, 128, 48, F.b1, F.b2, 5, 62), LI = 80, r1 = F.b1 / 57.29578, tx = 210, ty = 137, sx = tx - Math.cos(r1) * LI, sy = ty + Math.sin(r1) * LI, FX = 84;
  P.turn = svg(460, 316, `The fan tip’s rotor blade and the flow as the blade sees it. At the inlet, the tangent of the flow’s angle is the swirl the blade sees over the axial speed, φ. That swirl is R + ψ/2, so tan β₁ = (R + ψ/2)/φ. At the exit, tan β₂ = (R − ψ/2)/φ. Both angles are on the same side of the axis, and the blade turns the air by ${f(F.turn)} degrees, almost straight.`,
    `${cue(0, `${txt(FX, 26, 'fan tip', 'b')}${fan.b}`)}
     ${cue(1, `${arr(sx, sy, tx, sy, { q: 'axial' })}${arr(tx, sy, tx, ty + 6, { q: 'swirl' })}${arr(sx, sy, tx - 3, ty + 6, { q: 'rel' })}${txt(sx - 10, sy + 9, 'φ', 'b', { q: 'axial', anchor: 'end' })}<g class="seen">${txt(tx + 18, sy - 22, 'swirl seen', '', { q: 'swirl' })}</g>`)}
     ${cue(2, `${txt(tx + 18, sy - 22, 'R + ψ/2', 'b', { q: 'swirl' })}${arc(sx, sy, F.b1)}${ang((sx + tx) / 2 - 18, (sy + ty) / 2, '₁', 'end')}${txt(FX, 262, 'tan β₁ = (R + ψ/2)/φ')}`)}
     ${cue(3, `${axis(...fan.e, 62)}${arc(...fan.e, F.b2)}${ang(fan.e[0] + 40, fan.e[1] - 13, '₂')}${fan.w}${txt(FX, 304, 'tan β₂ = (R − ψ/2)/φ')}`)}
     ${cue(4, txt(262, 124, `turns ${f(F.turn)}°`, 'b'))}`, { cls: 'row turn', css: `svg:has([data-at="2"].at) .seen{display:none}${CSS}` });
  const T0 = 330, tur = one(464, 120, 78, -H.b1, H.b2, 13, 72), van = one(88, 78, 62, 0, -H.a1, 10, 66, '');
  P.cross = svg(640, 316, `A turbine stage in flow order: a still vane, then a rotor blade. The rotor blade is strongly curved, because the gas crosses the axis. As the blade sees it, tan β₁ = (ψ/2 − R)/φ before the rotor and tan β₂ = (ψ/2 + R)/φ after it. The two angles add up to ${f(H.turn)} degrees. The still vane sends the gas out at the angle α₁, with tan α₁ = (1 − R + ψ/2)/φ. In a compressor, the same formula gives the angle after the rotor, α₂.`,
    `${cue(0, `${txt(6, 26, 'still vanes', 'b')}${txt(T0, 26, 'turbine rotor', 'b')}<path d="M306 8V308" class="ax"/>${van.b}${tur.b}${tur.i}${tur.w}`)}
     ${cue(1, `${axis(...tur.s, 84)}${arc(...tur.s, -H.b1)}${ang(tur.s[0] + 11, tur.s[1] + 52, '₁', 'end')}${txt(T0, 262, 'tan β₁ = (ψ/2 − R)/φ')}`)}
     ${cue(2, `${axis(...tur.e, 74)}${arc(...tur.e, H.b2)}${ang(tur.e[0] + 40, tur.e[1] - 13, '₂')}${txt(T0, 304, 'tan β₂ = (ψ/2 + R)/φ')}`)}
     ${cue(3, txt(634, 190, `turns ${f(H.turn)}°`, 'b', { anchor: 'end' }))}
     ${cue(4, `${van.i}${axis(...van.e, 84)}${arc(...van.e, -H.a1)}${van.w}${ang(van.e[0] + 40, van.e[1] + 34, '₁', undefined, 'α', '')}${txt(6, 304, 'in a compressor: α₂', 'k')}`)}`, { cls: 'row turn', css: CSS });
}

/* GRAD, a question that comes before its explanation (find: in lesson.js). Asked: the two pressure lines and a bare surface. After the answer the
   drawing plays with the voice. Above: static pressure along the flow, not to scale. Below: a piece of a blade's surface with its thin layer of slow
   air. 0: the fan's pressure goes up through both rows. 1: it pushes back on the slow layer. 2: too much: the layer lifts off
   the surface, and the flow under it runs backwards. 3: the turbine's pressure goes down through both rows. 4: it pushes the
   gas along: the layer stays thin and attached. The rotor is the lighter band in both, as the rotor's part is in the bars. */
{
  const ys = 268, panel = (x, up, a, b) => { const y = v => up ? 138 - v * 80 : 58 + v * 80, x1 = x + 12, x2 = x + 72, x3 = x + 108, x4 = x + 168, band = (bx, rot) => `<rect x="${bx}" y="44" width="60" height="110" class="${rot ? 'rowr' : 'rowb'}"/>${txt(bx + 30 + (bx === x1 ? -8 : 8), 184, rot ? 'rotor' : 'vanes', 'k sm', { anchor: 'middle' })}`;
    return `${band(x1, up)}${band(x3, !up)}<path d="M${x} ${y(0)}H${x1}L${x2} ${y(a).toFixed(1)}H${x3}L${x4} ${y(b)}H${x4 + 20}" class="ln"/>`; };
  const wall = x => `<rect x="${x}" y="${ys}" width="188" height="9" class="solid"/>`, layer = (x, d) => `<path d="M${x} ${ys - 5}${d}V${ys}H${x}Z" class="soft"/>`;
  P.grad = svg(460, 352, 'The static pressure along the flow. In the fan it rises through the rotor and the vanes. In the turbine it falls through the vanes and the rotor. A thin layer of slow air covers every blade: where does it break away first?',
    `${q0(`<g aria-hidden="true">${txt(14, 28, 'fan: pressure', 'b')}${panel(14, true, F.R, 1)}${txt(250, 28, 'turbine: pressure', 'b')}${panel(250, false, 1 - H.R, 1)}${wall(14)}${wall(250)}${txt(108, 256, 'slow air ?', 'k', { anchor: 'middle' })}${txt(344, 256, 'slow air ?', 'k', { anchor: 'middle' })}</g>`)}${q1(`
     ${cue(0, `${txt(14, 28, 'fan: pressure', 'b')}${panel(14, true, F.R, 1)}`)}
     ${cue(1, `${wall(14)}<g class="held">${layer(14, `C74 ${ys - 7} 134 ${ys - 12} 202 ${ys - 20}`)}${txt(16, ys - 26, 'slow air', 'k sm')}</g>${arr(170, 296, 46, 296, {})}${txt(108, 336, 'pushed back', 'sm', { anchor: 'middle' })}`)}
     ${cue(2, `<g class="lift">${layer(14, `C64 ${ys - 7} 84 ${ys - 12} 106 ${ys - 28}C132 ${ys - 48} 166 ${ys - 56} 202 ${ys - 60}`)}${arr(190, ys - 14, 134, ys - 14, {})}</g>`)}
     ${cue(3, `${txt(250, 28, 'turbine: pressure', 'b')}${panel(250, false, 1 - H.R, 1)}`)}
     ${cue(4, `${wall(250)}${layer(250, `C310 ${ys - 7} 370 ${ys - 8} 438 ${ys - 9}`)}${arr(282, 296, 406, 296, {})}${txt(344, 336, 'pushed along', 'sm', { anchor: 'middle' })}`)}`)}`,
    { css: `/* the whole picture comes, not one number: it fades in, it does not swell */svg.m2.m2.grad .q1{animation-name:m2fade!important}@keyframes m2fade{0%,20%{opacity:0}100%{opacity:1}}@media (max-width:600px){svg.m2.m2.ans .q1 .sm{font-size:30px}}svg.m2.m2 .rowb{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}svg.m2.m2 .rowr{fill:var(--tri-2,var(--ink-2));fill-opacity:.42;stroke:none}svg:has([data-at="2"].at) .held{display:none}.lift{transform-origin:14px ${ys}px}@media (prefers-reduced-motion:no-preference){svg:has([data-at="2"].at) .lift{animation:m2lift 1.4s cubic-bezier(.3,0,.3,1) both}}@keyframes m2lift{from{transform:scaleY(.3)}to{transform:none}}`, cls: 'ans grad',
      done: 'Above, the static pressure along the flow; below, the thin layer of slow air on a blade’s surface. In the fan the pressure rises through the rotor and the vanes and pushes back on that layer. When it rises too much, the layer stops and lifts off the surface. In the turbine the pressure falls through the vanes and the rotor and pushes the gas along, so the layer stays thin and attached.' });
}

/* The authored page draws smaller than the unit page and has no text floor, so its phone labels here are larger. */
/* END. Against the mean radius, both to one scale from zero (1 = ESN 011's own radius): 0: loading falls with U². 1: disc stress rises with U². 2: the window between. 3: with one more stage
   for the same work, the loading is lower at every radius. */
{
  const r0 = M.LO / 1000, r1 = M.HI / 1000, X0 = 40, X1 = 420, Y = v => 250 - (v - 0.45) * 215, Xr = r => X0 + (r - r0) / (r1 - r0) * (X1 - X0), k = M.A.HPT_R;
  const curve = fn => 'M' + Array.from({ length: 21 }, (_, i) => { const r = r0 + (r1 - r0) * i / 20; return `${Xr(r).toFixed(1)} ${Y(fn(r)).toFixed(1)}`; }).join('L');
  P.end = svg(460, 330, 'Two curves against the radius of the blades. The loading falls as the radius grows; the stress in the disc rises. The designer works in the space between. With one more stage for the same work, the loading is lower at every radius.',
    `<path d="M${X0} 20V262H${X1}" class="ln2"/>${txt(X1, 304, 'larger radius →', 'k', { anchor: 'end' })}
     ${cue(0, `<path d="${curve(r => (k / r) ** 2)}" class="ln"/>${txt(X0 + 8, 46, 'loading', 'b')}`)}${cue(1, `<path d="${curve(r => (r / k) ** 2)}" class="ln dash2"/>${txt(X1 + 36, 46, 'disc stress', 'b', { anchor: 'end' })}`)}
     ${cue(2, `<rect x="${Xr(M.bestR / 1000).toFixed(1)}" y="58" width="${(Xr(M.maxR / 1000) - Xr(M.bestR / 1000)).toFixed(1)}" height="204" class="win"/>${txt((Xr(M.bestR / 1000) + Xr(M.maxR / 1000)) / 2, 84, 'your choice', '', { anchor: 'middle' })}`)}${cue(3, `<path d="${curve(r => (k / r) ** 2 * M.A.HPT_N / (M.A.HPT_N + 1))}" class="ln2"/>${txt((Xr(M.bestR / 1000) + Xr(M.maxR / 1000)) / 2, 240, 'one more stage', 'b', { anchor: 'middle' })}`)}`,
    { css: 'svg.m2.m2.end text{font-size:25px}@media (max-width:600px){body:not(.u-page) svg.m2.m2.end text{font-size:31px}}svg.m2.m2 .win{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}svg.m2.m2 .dash2{stroke-dasharray:10 7}', cls: 'end' });
}
})();
