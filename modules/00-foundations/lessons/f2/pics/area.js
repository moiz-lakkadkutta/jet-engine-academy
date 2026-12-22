/* f2 pictures · chapters 2 and 3, the area: the take-off rectangle, the climb's trapezium, thinner and thinner slices, the
   whole flight filling in while the tank gauge falls to half, and a kilometre of cruise, second by second. */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, G, mark, now, done, plot, dial, ang, DIALCSS, plane, svg, f, r1 } = P;
const W = 440, KG = v => `${f(v)} kg`;
/* steps 10 to 12 share one graph: flow against time, take-off and climb (one stage, so it stays put between steps) */
const p = plot({ x0: 40, y0: 270, w: 388, h: 200, xm: F.tC, ym: 2.7 }), XT = p.X(F.A.T_TO), XE = p.X(F.tC), Y0 = p.Y(0);
const base = `${p.axes}${T(4, 58, 'kg/s', 'k')}${p.xt(0, '0')}${p.xt(F.A.T_TO, '2')}${p.xt(F.tC, `${F.tC / 60} min`, 'end')}`;
const top = `<path data-k="flow" d="M${r1(p.X(0))} ${r1(p.Y(F.Wto))}L${r1(XT)} ${r1(p.Y(F.Wto))}L${r1(XT)} ${r1(p.Y(F.A.A))}L${r1(XE)} ${r1(p.Y(F.A.W_END))}" class="cv"/>`;
const rect = cls => `<rect data-k="to" x="${r1(p.X(0))}" y="${r1(p.Y(F.Wto))}" width="${r1(XT - p.X(0))}" height="${r1(Y0 - p.Y(F.Wto))}" class="${cls}"/>`;
const trap = `<path data-k="cl" d="M${r1(XT)} ${r1(Y0)}L${r1(XT)} ${r1(p.Y(F.A.A))}L${r1(XE)} ${r1(p.Y(F.A.W_END))}L${r1(XE)} ${r1(Y0)}Z" class="ar"/>`;

/* step 10 · flow × time. 1: the flow at take-off, held. for how long. 2: the area is the fuel. */
P.rect = svg(W, 308, `Fuel flow against time. In the take-off run the flow is a flat line at ${f(F.Wto, 3)} kg/s for ${F.A.T_TO} seconds. The rectangle under it, flow times time, is ${KG(F.mTO)} of fuel.`,
  `${base}${top}` + G(T(XT + 14, p.Y(F.Wto) + 4, `${f(F.Wto, 3)} kg/s tall`, 'n'), 1) + G(T(XT + 14, p.Y(F.Wto) + 32, `${F.A.T_TO} s wide`, 'n'), 1, null)
  + G(rect('ar'), 1, 2) + G(T(XT + 14, p.Y(F.Wto) + 66 - 6, `= ${KG(F.mTO)}`, 'n b'), 2), { stage: 'f2area' });

/* step 11 · the climb: a rectangle with a sloping top. */
P.trap = svg(W, 308, `The climb under the flow line: ${F.A.T_CL} seconds wide, ${f(F.A.A, 1)} kg/s tall at the start and ${f(F.A.W_END, 1)} kg/s at the end. How much fuel is that area?`,
  `${base}${rect('ar')}${top}` + G(trap, 0, 0) + G(`${T(XT + 10, p.Y(F.A.A) - 14, f(F.A.A, 1), 'mid')}${T(XE, p.Y(F.A.W_END) - 14, f(F.A.W_END, 1), 'mid', 'end')}`, 1)
  + G(`${now(T((XT + XE) / 2, 222, '? kg', 'big', 'middle'))}${done(T((XT + XE) / 2, 222, KG(F.mCL), 'big', 'middle'))}`, 2), { stage: 'f2area', done: `The area under the climb's flow line is ${KG(F.mCL)}.` });

/* step 12 · slices. 1: four rectangles, each as tall as the flow at its start. 3: twelve. 4: sixty. 5: the exact area. */
const cut = n => { const h = F.A.T_CL / n; return Array.from({ length: n }, (_, i) => { const x = p.X(F.A.T_TO + i * h), y = p.Y(F.A.A - 2 * F.c * i * h); return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(h * p.kx).toFixed(2)}" height="${(Y0 - y).toFixed(1)}" class="ar"${n > 20 ? ' style="stroke-width:.6"' : ''}/>`; }).join(''); };
const srow = (i, a, v, at, b = '') => G(`${T(196, 24 + 25 * i, a, b ? 'n b' : 'k')}${T(W - 4, 24 + 25 * i, v, 'm' + b, 'end')}`, at, at);
P.slices = svg(W, 308, `The climb's area cut into slices, each a rectangle. ${F.NS[0]} slices add to ${KG(F.SL[0])}, ${F.NS[1]} to ${KG(F.SL[1])}, ${F.NS[2]} to ${KG(F.SL[2])}. The exact area is ${KG(F.mCL)}.`,
  `${mark(3, 4)}${base}<g class="c4">${G(cut(F.NS[0]), 1, 2)}</g><g class="c12">${G(cut(F.NS[1]), 3, null)}</g>${G(cut(F.NS[2]), 4, null)}${top}`
  + srow(0, `${F.NS[0]} slices`, KG(F.SL[0]), 1) + srow(1, `${F.NS[1]} slices`, KG(F.SL[1]), 3) + srow(2, `${F.NS[2]} slices`, KG(F.SL[2]), 4) + srow(3, 'exact', KG(F.mCL), 5, ' b'),
  { stage: 'f2area', css: 'svg.f2p .c4,svg.f2p .c12{transition:opacity .5s}svg.f2p:has(.s3.at) .c4,svg.f2p:has(.s4.at) .c12{opacity:0}' });

/* step 13 · the whole flight: every kilogram on one graph, and the tank gauge falling as each area is added */
{ const q = plot({ x0: 40, y0: 128, w: 388, h: 104, xm: F.A.READ, ym: 2.7 }), y0 = q.Y(0), a = q.X(F.A.T_TO), b = q.X(F.tC), e = q.X(F.A.READ), d = P.TANK(92, 238, 76, 1, 'tk');
  const A = t => `${r1(ang(d, F.left(t) / F.A.FUEL))}deg`, line = (i, n, v, at) => G(`${T(206, 192 + 27 * i, n, 'k')}${T(W - 6, 192 + 27 * i, KG(v), 'm', 'end')}`, at, at);
  P.loop = svg(W, 318, `Flow against time for four hours: a tall thin take-off, a short sloping climb and a long low cruise. The areas are ${KG(F.mTO)}, ${KG(F.mCL)} and ${KG(F.mCR)}, together ${KG(F.b4)}, and the tank gauge falls from full to half.`,
    `${mark(1, 2)}${q.axes}${T(4, 16, 'kg/s', 'k')}${q.xt(F.A.READ, '4 h', 'end')}`
    + G(`<rect x="${r1(q.X(0))}" y="${r1(q.Y(F.Wto))}" width="${r1(a - q.X(0))}" height="${r1(y0 - q.Y(F.Wto))}" class="ar2"/><path d="M${r1(a)} ${r1(y0)}L${r1(a)} ${r1(q.Y(F.A.A))}L${r1(b)} ${r1(q.Y(F.A.W_END))}L${r1(b)} ${r1(y0)}Z" class="ar"/>${T(b + 12, 48, 'take-off and climb', 'n')}`, 0, 0)
    + G(`<rect x="${r1(b)}" y="${r1(q.Y(F.Wcr))}" width="${r1(e - b)}" height="${r1(y0 - q.Y(F.Wcr))}" class="ar"/>${T((b + e) / 2 + 10, 94, `cruise: ${f(F.Wcr, 4)} kg/s`, 'n', 'middle')}`, 1)
    + dial(d) + line(0, 'take-off', F.mTO, 0) + line(1, 'climb', F.mCL, 0) + line(2, 'cruise', F.mCR, 1) + G(L(206, 256, W - 6, 256, 'ax'), 2, null) + G(`${T(206, 280, 'burned', 'n b')}${T(W - 6, 280, KG(F.b4), 'm b', 'end')}`, 2)
    + G(T(206, 310, 'half the tank', 'n b'), 3),
    { css: `${DIALCSS}svg.f2p .nd.tk{--a:${A(F.tC)} !important}svg.f2p:has(.s1.at) .nd.tk{--a:${A(F.A.READ)} !important}` }); }

/* step 14 · one kilometre of cruise: a drop of fuel for each second, each second a stretch of ground. */
{ const x0 = 20, s = 392 / 1000, xx = m => x0 + m * s, n = Math.floor(1000 / F.V0), drop = (x, y, k = 1) => `<path d="M${r1(x)} ${r1(y - 13 * k)}C${r1(x + 4 * k)} ${r1(y - 5 * k)} ${r1(x + 9 * k)} ${r1(y)} ${r1(x + 9 * k)} ${r1(y + 5 * k)}A${9 * k} ${9 * k} 0 0 1 ${r1(x - 9 * k)} ${r1(y + 5 * k)}C${r1(x - 9 * k)} ${r1(y)} ${r1(x - 4 * k)} ${r1(y - 5 * k)} ${r1(x)} ${r1(y - 13 * k)}Z" class="ar2"/>`;
  P.km = svg(W, 266, `One kilometre of cruise. Each second the engine burns ${f(F.Wcr, 4)} kg, one drop, and the aircraft covers ${f(F.V0, 1)} metres. How many kilograms for the whole kilometre?`,
    `<g transform="translate(${r1(xx(F.V0) + 10)} 44)">${plane(1)}</g><path d="M${x0} 176H${r1(xx(1000))}" class="ln" style="stroke-width:3"/>${L(x0, 164, x0, 188, 'ln')}${L(xx(1000), 164, xx(1000), 188, 'ln')}${T(xx(1000), 214, '1 km', 'n b', 'end')}`
    + G(Array.from({ length: n }, (_, i) => drop(xx((i + .5) * F.V0), 124)).join('') + `<g style="opacity:.45">${drop(xx((n + .5 * (1000 / F.V0 - n)) * F.V0), 126, .6)}</g>${T(xx(1.05 * F.V0) + 60, 98, `one second: ${f(F.Wcr, 4)} kg`, 'n')}`, 1)
    + G(Array.from({ length: n }, (_, i) => L(xx((i + 1) * F.V0), 166, xx((i + 1) * F.V0), 186, 'ln')).join('') + T(x0, 214, `${f(F.V0, 1)} m each`, 'n'), 1, null)
    + G(`${now(T(W / 2, 256, '1 km costs ? kg', 'n b', 'middle'))}${done(T(W / 2, 256, `1 km costs ${f(F.kgkm, 3)} kg`, 'n b', 'middle'))}`, 3), { done: `One kilometre of cruise costs ${f(F.kgkm, 3)} kg of fuel.` }); }
})();
