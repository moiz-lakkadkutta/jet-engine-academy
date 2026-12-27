/* f2 pictures · chapters 2 and 3, the area: the take-off rectangle, the climb's trapezium, thinner and thinner slices, the
   whole flight filling in while the tank gauge falls to half, and a kilometre of cruise, second by second. */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, G, mark, now, done, plot, dial, ang, DIALCSS, plane, f, r1 } = P;
const svg = (w, h, says, body, o) => P.svg(w, h, says, body, { q: 'flow', ...o });
const W = 440, KG = v => `${f(v)} kg`;
/* steps 11 to 13 share one graph: flow against time, take-off and climb (one stage, so it stays put between steps) */
const p = plot({ x0: 40, y0: 216, w: 388, h: 170, xm: F.tC, ym: 2.7 }), XT = p.X(F.A.T_TO), XE = p.X(F.tC), Y0 = p.Y(0);
const base = `${p.axes}${T(4, 26, 'kg/s', 'k')}${p.xt(F.A.T_TO, '2')}${p.xt(F.tC, `${F.tC / 60} min`, 'end')}`;
const top = `<path data-k="flow" d="M${r1(p.X(0))} ${r1(p.Y(F.Wto))}L${r1(XT)} ${r1(p.Y(F.Wto))}L${r1(XT)} ${r1(p.Y(F.A.A))}L${r1(XE)} ${r1(p.Y(F.A.W_END))}" class="cv"/>`;
const rect = cls => `<rect data-k="to" x="${r1(p.X(0))}" y="${r1(p.Y(F.Wto))}" width="${r1(XT - p.X(0))}" height="${r1(Y0 - p.Y(F.Wto))}" class="${cls}"/>`;
const trap = `<path data-k="cl" d="M${r1(XT)} ${r1(Y0)}L${r1(XT)} ${r1(p.Y(F.A.A))}L${r1(XE)} ${r1(p.Y(F.A.W_END))}L${r1(XE)} ${r1(Y0)}Z" class="ar"/>`;

/* step 11 · flow × time. 1: the flow at take-off, held. for how long. 2: the area is the fuel. */
P.rect = svg(W, 252, `Fuel flow against time. At take-off power the flow is a flat line at ${f(F.Wto, 3)} kg/s for ${F.A.T_TO} seconds. The rectangle under it, flow times time, is ${KG(F.mTO)} of fuel.`,
  `${base}${top}` + G(T(XT + 50, 24, `${f(F.Wto, 3)} kg/s tall`, 'n'), 1) + G(T(XT + 50, 50, `${F.A.T_TO} s wide`, 'n'), 1, null)
  + G(rect('ar'), 1, 2) + G(T(XT + 50, 76, `= ${KG(F.mTO)}`, 'n b'), 2), { stage: 'f2area' });

/* step 12 · the climb: a rectangle with a sloping top. 1: its average height, halfway between the ends. */
P.trap = svg(W, 252, `The climb under the flow line: ${f(F.A.T_CL)} seconds wide, ${f(F.A.A, 1)} kg/s tall at the start and ${f(F.A.W_END, 1)} kg/s at the end. How much fuel is that area?`,
  `${base}${rect('ar')}${top}` + G(trap, 0, 0) + G(`${T(XT + 10, p.Y(F.A.A) - 14, f(F.A.A, 1), 'mid')}${T(XE, p.Y(F.A.W_END) - 14, f(F.A.W_END, 1), 'mid', 'end')}`, 0)
  + G(`${L(XT, p.Y((F.A.A + F.A.W_END) / 2), XE, p.Y((F.A.A + F.A.W_END) / 2), 'gh')}${T(XT + 12, p.Y((F.A.A + F.A.W_END) / 2) + 24, 'average height', 'n')}`, 1)
  + G(`${now(T((XT + XE) / 2, 186, '? kg', 'big', 'middle'))}${done(T((XT + XE) / 2, 186, KG(F.mCL), 'big', 'middle'))}`, 2), { stage: 'f2area', done: `The area under the climb's flow line is ${KG(F.mCL)}.` });

/* step 13 · slices under a flow that falls in a curve (calc.js curve). 1: four rectangles, each as tall as the flow at its start.
   3: twelve. 4: sixty. 5: the exact area. */
const bow = `<path d="M${r1(p.X(0))} ${r1(p.Y(F.Wto))}L${r1(XT)} ${r1(p.Y(F.Wto))}${p.path(t => F.curve(t - F.A.T_TO), F.A.T_TO, F.tC, 60).replace(/^M/, 'L')}" class="cv"/>`;
const cut = n => { const h = F.A.T_CL / n; return Array.from({ length: n }, (_, i) => { const x = p.X(F.A.T_TO + i * h), y = p.Y(F.curve(i * h)); return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(h * p.kx).toFixed(2)}" height="${(Y0 - y).toFixed(1)}" class="ar"${n > 20 ? ' style="stroke-width:.6"' : ''}/>`; }).join(''); };
const srow = (i, a, v, at, b = '') => G(`${T(236, 22 + 26 * i, a, b ? 'n b' : 'k')}${T(W - 4, 22 + 26 * i, v, 'm' + b, 'end')}`, at, at);
P.slices = svg(W, 252, `Suppose the flow fell from ${f(F.A.A, 1)} to ${f(F.A.W_END, 1)} kg/s in a curve. The area under it is cut into slices, each a rectangle. ${F.NS[0]} slices add to ${KG(F.SL[0])}, ${F.NS[1]} to ${KG(F.SL[1])}, ${F.NS[2]} to ${KG(F.SL[2])}. The exact area is ${KG(F.mCV)}.`,
  `${mark(3, 4)}${base}<g class="c4">${G(cut(F.NS[0]), 1, 2)}</g><g class="c12">${G(cut(F.NS[1]), 3, null)}</g>${G(cut(F.NS[2]), 4, null)}${bow}`
  + srow(0, `${F.NS[0]} slices`, KG(F.SL[0]), 1) + `<g class="c12">${srow(1, `${F.NS[1]} slices`, KG(F.SL[1]), 3)}</g>` + srow(1, `${F.NS[2]} slices`, KG(F.SL[2]), 4) + srow(2, 'exact', KG(F.mCV), 5, ' b'),
  { css: 'svg.f2p .c4,svg.f2p .c12{transition:opacity .5s}svg.f2p:has(.s3.at) .c4,svg.f2p:has(.s4.at) .c12{opacity:0}' });

/* step 14 · the power rule backwards. The area under the rate W = t is half of the square that step 8 grew: t²/2.
   0: the rate t, inside its square. 2: the area under it. 3: a plain number. 4: a flow that rises. */
{ const s = 158, x = 40, y = 34, row = (i, a, v, at) => G(`${T(236, 62 + 36 * i, a, 'n', '')}${T(284, 62 + 36 * i, '→ ' + v, 'n b')}`, at, at);
  P.back = svg(W, 252, 'The rate W = t, a line inside a square with sides t. The area under it is half the square: t²/2. In the same way t² becomes t³/3, and a plain number b becomes bt. What does the rising flow, b + kt, become?',
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" class="gh"/>` + G(`<path d="M${x} ${y + s}L${x + s} ${y}" class="cv"/>${T(x + s / 2, y + s + 28, 't', 'n b', 'middle')}${T(x - 12, y + s / 2 + 6, 't', 'n b', 'end')}`, 0, 0)
    + G(`<path d="M${x} ${y + s}L${x + s} ${y}V${y + s}Z" class="ar"/>${T(x + s * .7, y + s * .8, 't²/2', 'n b', 'middle')}`, 2)
    + row(0, 't', 't²/2', 2) + row(1, 't²', 't³/3', 2) + row(2, 'b', 'bt', 3) + G(L(236, 152, 432, 152, 'ax') + `${T(236, 186, 'b + kt', 'n')}${now(T(236, 220, '→ ?', 'n b'))}${done(T(236, 220, '→ bt + kt²/2', 'n b'))}`, 4),
    { done: 'The rising flow, b + kt, becomes bt + kt²/2.' }); }

/* step 15 · between two times: the area up to the later one, minus the area up to the earlier one. */
/* side: a phone's low, wide stage. The table stands beside the graph, each line with its result only (the question gives the sums) */
{ const draw = side => { const q = plot({ x0: 40, y0: 216, w: side ? 320 : 388, h: 170, xm: F.A.T_CL, ym: 2.7 }), fl = t => F.A.A - 2 * F.c * t, y0 = q.Y(0), up = (a, b, cls) => `<path d="M${r1(q.X(a))} ${r1(y0)}L${r1(q.X(a))} ${r1(q.Y(fl(a)))}L${r1(q.X(b))} ${r1(q.Y(fl(b)))}V${r1(y0)}Z" class="${cls}"/>`;
  const w = side ? 890 : W, tx = side ? 410 : 70, ty = i => side ? 64 + 58 * i : 22 + 26 * i, eq = (sum, v) => side ? KG(v) : `${sum} = ${f(v)}`;
  const row = (i, a, v, at, b = '') => G(`${T(tx, ty(i), a, b ? 'n b' : 'k')}${T(w - 4, ty(i), v, 'm' + b, 'end')}`, at, at), m1 = F.climb(F.T1), m2 = F.climb(F.T2), ask = (i, a, v, at, b = '') => G(`${T(tx, ty(i), a, b ? 'n b' : 'k')}${now(T(w - 4, ty(i), '? kg', 'm' + b, 'end'))}${done(T(w - 4, ty(i), v, 'm' + b, 'end'))}`, at, at);
  return svg(w, 252, `The climb’s flow against time. Time counts from the start of the climb. The area up to ${F.T2 / 60} minutes is ${f(F.A.A * F.T2)} − ${f(F.c * F.T2 ** 2)} = ${KG(m2)}. Take away the area up to ${F.T1 / 60} minutes: how much is left, the fuel burned in between?`,
    `${mark(2)}${q.axes}${T(4, 26, 'kg/s', 'k')}${q.xt(F.T1, `${F.T1 / 60} min`)}${side ? q.xt(F.T2, `${F.T2 / 60} min`) : T(436, 240, `${F.T2 / 60} min into the climb`, 'k', 'end')}` + G(up(0, F.T2, 'ar cut1'), 1) + G(`${up(F.T1, F.T2, 'ar2')}${L(q.X(F.T1), y0, q.X(F.T1), q.Y(fl(F.T1)), 'ln')}`, 2)
    + `<path d="${q.path(fl, 0, F.A.T_CL, 2)}" class="cv"/>` + row(0, `to ${F.T2 / 60} min`, eq(`${f(F.A.A * F.T2)} − ${f(F.c * F.T2 ** 2)}`, m2), 1) + ask(1, `to ${F.T1 / 60} min`, eq(`${f(F.A.A * F.T1)} − ${f(F.c * F.T1 ** 2)}`, m1), 2) + ask(2, 'between', side ? KG(m2 - m1) : `${f(m2)} − ${f(m1)} = ${KG(m2 - m1)}`, 2, ' b'),
    { css: 'svg.f2p .cut1{transition:fill-opacity .5s}svg.f2p:has(.s2.at) .cut1{fill-opacity:.1}', done: `Up to ${F.T1 / 60} minutes the climb burns ${f(F.A.A * F.T1)} − ${f(F.c * F.T1 ** 2)} = ${KG(m1)}. Between ${F.T1 / 60} and ${F.T2 / 60} minutes it burns ${f(m2)} − ${f(m1)} = ${KG(m2 - m1)}.` }); };
  P.between = draw(false); P.betweenSide = draw(true); }

/* step 16 · the whole flight: every kilogram on one graph, and the tank gauge falling as each area is
   added. 3: the start goes in once: start minus burned. 4: half the tank. */
{ const q = plot({ x0: 56, y0: 98, w: 372, h: 76, xm: F.A.READ, ym: 2.7 }), y0 = q.Y(0), a = q.X(F.A.T_TO), b = q.X(F.tC), e = q.X(F.A.READ), d = { ...P.TANK(66, 190, 62, 1, 'tk'), few: true };
  const A = t => `${r1(ang(d, F.left(t) / F.A.FUEL))}deg`, line = (i, n, v, at, sg = '') => G(`${T(150, 148 + 28 * i, n, 'k')}${T(W - 6, 148 + 28 * i, sg + KG(v), 'm', 'end')}`, at, at);
  P.loop = svg(W, 266, `Flow against time for four hours: a tall thin take-off, a short sloping climb and a long low cruise. The areas are ${KG(F.mTO)}, ${KG(F.mCL)} and ${KG(F.mCR)}, together ${KG(F.b4)}, and the tank gauge falls from full to half: ${KG(F.A.FUEL)} at the start, minus what was burned, leaves ${KG(F.left(F.A.READ))}.`,
    `${mark(1, 2, 3)}${q.axes}${T(4, 16, 'kg/s', 'k')}${q.xt(F.A.READ, '4 h', 'end')}`
    + G(`<rect x="${r1(q.X(0))}" y="${r1(q.Y(F.Wto))}" width="${r1(a - q.X(0))}" height="${r1(y0 - q.Y(F.Wto))}" class="ar2"/><path d="M${r1(a)} ${r1(y0)}L${r1(a)} ${r1(q.Y(F.A.A))}L${r1(b)} ${r1(q.Y(F.A.W_END))}L${r1(b)} ${r1(y0)}Z" class="ar"/>`, 0, 0)
    + G(`<rect x="${r1(b)}" y="${r1(q.Y(F.Wcr))}" width="${r1(e - b)}" height="${r1(y0 - q.Y(F.Wcr))}" class="ar"/>`, 1)
    + G(T(e, q.Y(F.Wcr) - 12, `${f(F.Wcr, 4)} kg/s × ${f(F.tCR)} s`, 'n', 'end'), 1, null) + dial(d) + '<g class="sum1">' + line(0, 'take-off, climb', F.mTO + F.mCL, 0) + line(1, 'cruise', F.mCR, 1) + G(L(150, 186, W - 6, 186, 'ax'), 2, null) + G(`${T(150, 212, 'burned', 'n b')}${T(W - 6, 212, KG(F.b4), 'm b', 'end')}`, 2) + '</g>'
    + line(0, 'start', F.A.FUEL, 3) + line(1, 'burned', F.b4, 3, '− ') + G(L(150, 186, W - 6, 186, 'ax'), 3, null) + G(`${T(150, 212, 'left', 'n b')}${T(W - 6, 212, KG(F.left(F.A.READ)), 'm b', 'end')}`, 4)
    + G(`<circle cx="66" cy="190" r="62" class="tg"/>`, 4),
    { css: `${DIALCSS}svg.f2p .sum1{transition:opacity .4s}svg.f2p:has(.s3.at) .sum1{opacity:0}svg.f2p .nd.tk{--a:${A(F.tC)} !important}svg.f2p:has(.s1.at) .nd.tk{--a:${A(F.A.READ)} !important}` }); }

/* step 17 · one kilometre of cruise: a drop of fuel for each second, each second a stretch of ground. */
{ const x0 = 20, s = 392 / 1000, xx = m => x0 + m * s, n = Math.floor(1000 / F.V0), drop = (x, y, k = 1) => `<path d="M${r1(x)} ${r1(y - 13 * k)}C${r1(x + 4 * k)} ${r1(y - 5 * k)} ${r1(x + 9 * k)} ${r1(y)} ${r1(x + 9 * k)} ${r1(y + 5 * k)}A${9 * k} ${9 * k} 0 0 1 ${r1(x - 9 * k)} ${r1(y + 5 * k)}C${r1(x - 9 * k)} ${r1(y)} ${r1(x - 4 * k)} ${r1(y - 5 * k)} ${r1(x)} ${r1(y - 13 * k)}Z" class="ar2"/>`;
  P.km = svg(W, 266, `One kilometre of cruise. Each second, drawn as one drop, the engine burns ${f(F.Wcr, 4)} kg, and the aircraft covers ${f(F.V0, 1)} metres. How many kilograms for the whole kilometre?`,
    `<g transform="translate(${r1(xx(F.V0) + 10)} 44)">${plane(1)}</g><path d="M${x0} 176H${r1(xx(1000))}" class="ln" style="stroke-width:3"/>${L(x0, 164, x0, 188, 'ln')}${L(xx(1000), 164, xx(1000), 188, 'ln')}${T(xx(1000), 214, '1 km', 'n b', 'end')}`
    + G(Array.from({ length: n }, (_, i) => drop(xx((i + .5) * F.V0), 124)).join('') + `<g style="opacity:.45">${drop(xx((n + .5 * (1000 / F.V0 - n)) * F.V0), 126, .6)}</g>${T(x0, 98, `one second: ${f(F.Wcr, 4)} kg`, 'n')}`, 0)
    + G(Array.from({ length: n }, (_, i) => L(xx((i + 1) * F.V0), 166, xx((i + 1) * F.V0), 186, 'ln')).join('') + T(x0, 214, `${f(F.V0, 1)} m each`, 'n'), 0, null)
    + G(`${now(T(W / 2, 256, '1 km costs ? kg', 'n b', 'middle'))}${done(T(W / 2, 256, `1 km costs ${f(F.kgkm, 3)} kg`, 'n b', 'middle'))}`, 3), { done: `One kilometre of cruise costs ${f(F.kgkm, 3)} kg of fuel.` }); }
})();
