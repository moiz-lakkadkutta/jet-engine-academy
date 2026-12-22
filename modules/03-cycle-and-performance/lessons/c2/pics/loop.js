/* c2 pictures · the ideal loop on a temperature–entropy diagram, to scale, from 0 K up, so areas are heat. One frame and one
   data-stage for the whole family: the loop keeps its place from step to step, and only what the voice adds changes.
   P.loop draws the four legs; P.squeeze asks for T₃; P.books shades the areas; P.eff names them for the formula;
   P.cancel shows the two equal ratios; P.hotter asks what a hotter flame does. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, { cue, txt, svg, X, Y, legs, dots, area, axes, heatGrad, hatchDef, f, G } = P;
const L = C.L, H = C.H, g = legs(L), p = dots(L), XR = X(L.ds), mid = L.ds / 2, tMid = Ta => Ta * Math.exp(mid / C.cp);
const O = { stage: 'loop', defs: heatGrad('c2T') + hatchDef('c2h') };
const lab = { t2: txt(G.X0 - 14, Y(L.T2) + 8, `${f(L.T2)} K`, '', 'end'), t3: txt(G.X0 - 14, Y(L.T3) + 2, `${f(L.T3)} K`, '', 'end'), t4: txt(XR + 14, Y(L.T4) + 2, `${f(L.T4)} K`), t9: txt(XR + 14, Y(L.T9) + 14, `${f(L.T9)} K`) };
const name = { up: txt(G.X0 - 14, (Y(L.T2) + Y(L.T3)) / 2 + 8, 'squeeze', 'k', 'end'), burn: txt(X(mid) - 12, Y(tMid(L.T3)) - 12, 'burn', 'k', 'end'), down: txt(XR + 14, (Y(L.T4) + Y(L.T9)) / 2 + 6, 'expand', 'k'), sky: txt(XR, Y(tMid(L.T2)) + 34, 'the sky cools it', 'k', 'end') };
const all = `${g.up}${g.burn}${g.down}${g.sky}${p.p2}${p.p3}${p.p4}${p.p9}`;
const LW = 480, LH = 352;

P.loop = svg(LW, LH, `A loop on a temperature against entropy diagram. Squeeze: straight up from ${f(L.T2)} K. Burn: up and to the right, to ${f(L.T4)} K. Expand: straight down. Then the exhaust cools back to the start.`,
  `${axes}${cue(0, lab.t2)}
  ${cue(4, `${g.sky}${name.sky}`)}${cue(3, `${g.down}${name.down}`)}${cue(2, `${g.burn}${name.burn}${lab.t4}`)}${cue(1, `${g.up}${name.up}`)}${cue(0, p.p2)}${cue(1, p.p3)}${cue(2, p.p4)}${cue(3, p.p9)}`, O);   // the points last, so no line runs over a ring

P.squeeze = svg(LW, LH, `The same loop. The squeeze starts at ${f(L.T2, 2)} K and ends at an unknown temperature, T₃.`,
  `${axes}${all}${lab.t2}${name.up}<g class="q0">${txt(G.X0 - 14, Y(L.T3) + 2, 'T₃ = ?', 'b', 'end')}</g><g class="q1">${txt(G.X0 - 14, Y(L.T3) + 2, `${f(L.T3)} K`, 'b', 'end')}</g>`,
  { ...O, done: `The squeeze takes the air from ${f(L.T2, 2)} K to ${f(L.T3)} K.` });

const wx = X(mid * 1.12), wy = Y((tMid(L.T3) + tMid(L.T2)) / 2);
const areas = { in: `<path d="${area.in(L)}" class="heat"/>`, out: `<path d="${area.out(L)}" fill="url(#c2h)"/>`, work: `<path d="${area.work(L)}" class="work"/>` };
P.books = svg(LW, LH, `The loop with its heat as areas. Under the burning line: ${f(L.qin)} kJ of heat in for each kilogram. Under the cooling line: ${f(L.qout)} kJ thrown away. The loop between them: ${f(L.w)} kJ of work.`,
  `${cue(2, areas.in)}${cue(3, areas.out)}${cue(4, areas.work)}${P.axesBare}${txt(G.X0 - 32, G.Y0 + 7, '0 K', 'k', 'end')}${all}${lab.t2}${lab.t3}${lab.t4}${lab.t9}
  ${cue(2, `${txt(G.X0 + 4, 74, 'heat in', 'b')}${txt(G.X0 + 4, 100, `${f(L.qin)} kJ`, 'b')}`)}
  ${cue(3, txt(G.X0 - 20, G.Y0 + 26, `thrown away ${f(L.qout)} kJ`, 'b'))}
  ${cue(4, `${txt(wx, wy - 6, 'work', 'b', 'middle')}${txt(wx, wy + 20, `${f(L.w)} kJ`, 'b', 'middle')}`)}`, O);

const sym = { t2: txt(G.X0 - 14, Y(L.T2) + 8, 'T₂', 'b', 'end'), t3: txt(G.X0 - 14, Y(L.T3) + 2, 'T₃', 'b', 'end'), t4: txt(XR + 14, Y(L.T4) + 2, 'T₄', 'b'), t9: txt(XR + 14, Y(L.T9) + 14, 'T₉', 'b') };
P.eff = svg(LW, LH, 'The loop with its four temperatures: T₂ before the squeeze, T₃ after it, T₄ after the burning, T₉ after the expansion. Heat goes in from T₃ to T₄ and is thrown away from T₉ to T₂.',
  `${areas.in}${areas.out}${areas.work}${P.axesBare}${all}${sym.t2}${sym.t3}${sym.t4}${sym.t9}
  ${txt(G.X0 + 4, 92, 'heat in', 'b')}${txt(G.X0 - 20, G.Y0 + 26, 'thrown away', 'b')}${txt(wx, wy + 8, 'work', 'b', 'middle')}`, O);

/* the same loop for a practice problem, symbols only: "burning" for air and "heating" for a heater's gas; at the ratio that gives
   the most work T₃ and T₉ stand level, as they do there */
P.symbols = (heated, peak) => { if (!heated && !peak) return P.eff;
  const l = peak ? C.loop(C.PK.r) : L, q = dots(l), xr = X(l.ds), h = legs(l), m = l.ds / 2, wy2 = (Y(l.T3 * Math.exp(m / C.cp)) + Y(l.T2 * Math.exp(m / C.cp))) / 2;
  return svg(LW, LH, `The loop with its four temperatures: T₂ before the squeeze, T₃ after it, T₄ after the ${heated ? 'heating' : 'burning'}, T₉ after the expansion. Heat goes in from T₃ to T₄ and is thrown away from T₉ to T₂.${peak ? ' T₃ and T₉ stand level.' : ''}`,
    `<path d="${area.in(l)}" class="heat"/><path d="${area.out(l)}" fill="url(#c2h)"/><path d="${area.work(l)}" class="work"/>${P.axesBare}${h.up}${h.burn}${h.down}${h.sky}${q.p2}${q.p3}${q.p4}${q.p9}
    ${sym.t2}${txt(G.X0 - 14, Y(l.T3) + 2, 'T₃', 'b', 'end')}${txt(xr + 14, Y(l.T4) + 2, 'T₄', 'b')}${txt(xr + 14, Y(l.T9) + 8, 'T₉', 'b')}
    ${txt(G.X0 + 4, 92, 'heat in', 'b')}${txt(G.X0 - 20, G.Y0 + 26, 'thrown away', 'b')}${txt(X(m * 1.12), wy2 + 8, 'work', 'b', 'middle')}`, O); };

const pair = `${txt(G.X0 - 14, (Y(L.T2) + Y(L.T3)) / 2 + 8, `× ${f(L.tau, 2)}`, 'big', 'end')}`, pair2 = `${txt(XR + 14, (Y(L.T4) + Y(L.T9)) / 2 + 8, `÷ ${f(L.tau, 2)}`, 'big')}`;
P.same = svg(LW, LH, `The loop again. On the left the squeeze multiplies the temperature by ${f(L.tau, 2)}. On the right the expansion divides it by the same ${f(L.tau, 2)}.`,
  `${axes}${all}${sym.t2}${sym.t3}${sym.t4}${sym.t9}${cue(0, pair)}${cue(1, pair2)}`, O);
P.cancel = svg(LW, LH, `The loop again, with the squeeze side marked: from T₂ up to T₃, times ${f(L.tau, 2)}. T₄ and T₉ are struck out: the squeeze side alone sets the efficiency.`,
  `${axes}${g.burn}${g.down}${g.sky}${cue(null, g.up, 2)}${p.p2}${p.p3}${p.p4}${p.p9}${sym.t2}${sym.t3}${pair}
  <g class="gone">${(sym.t4 + sym.t9).replace(/>T/g, '><tspan class="no">T</tspan>')}</g>${cue(1, txt(XR + 14, (Y(L.T4) + Y(L.T9)) / 2 + 6, 'cancelled', 'k'))}`,
  { ...O, css: 'svg.c2.c2 .gone{transition:opacity .6s}svg.c2.c2:has(.at[data-at="1"]) .gone{opacity:.6}svg.c2.c2:has(.at[data-at="1"]) .gone text{stroke:none}svg.c2.c2:has(.at[data-at="1"]) .gone .no{text-decoration:line-through;text-decoration-thickness:2px}' });   // the hot side's two temperatures are struck out as the voice says they cancel

{
  const gh = `<path class="ghost" d="${P.d([...P.iso(L.T3, H.ds), [X(H.ds), Y(H.T9)]])}"/><path class="ghost" d="${P.d(P.iso(L.T2, H.ds).slice(-4))}"/>`;
  P.hotter = svg(LW, LH, `The loop, and a dashed one with the same squeeze and a flame ${f(C.A.HOTTER)} K hotter. Does the hotter one turn a bigger share of its heat into work?`,
    `${axes}${cue(0, `${gh}${txt(X(H.ds) - 14, Y(H.T4) - 4, `${f(C.A.HOTTER)} K hotter`, 'b', 'end')}`)}${all}${lab.t2}${lab.t3}
    <g class="q0">${txt(wx, wy + 8, 'share?', 'b', 'middle')}</g><g class="q1">${txt(wx, wy - 4, `${f(C.etaPct, 1)} %`, 'big', 'middle')}${txt(wx, wy + 24, 'both loops', '', 'middle')}</g>`,
    { ...O, done: `Both loops turn ${f(C.etaPct, 1)} percent of their heat into work. The hotter one makes more work from each kilogram: ${f(H.w)} kJ instead of ${f(L.w)} kJ.` });
}
})();
