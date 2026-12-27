/* f2 pictures · chapter 1, the slope: the four-hour curve and its chord, two readings close together, the curve turned
   over, the chord shrinking onto the tangent, the same point under a lens, the growing square behind the power rule, and
   the climb's formula. Every curve is F.burned / F.climb plotted to scale. */
(function () {
'use strict';
const F = window.F2, A = F.A, P = window.F2P, { T, L, G, mark, now, done, plot, f, r1 } = P;
const svg = (w, h, says, body, o) => P.svg(w, h, says, body, { q: 'amount', ...o });
const W = 440;
const dot = (x, y, r = 6, ex = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="dot"${ex}/>`;

/* step 3 · two readings and the straight line between them. The fuel axis does not start at zero (drawn broken).
   0: the line. 1: its slope, kilograms down over seconds along. 2: the real curve is steeper at the start. */
{ const yl = 8600, p = plot({ x0: 62, y0: 206, w: 350, h: 170, xm: F.A.READ, yl, ym: F.A.FUEL }), A = [p.X(0), p.Y(F.A.FUEL)], B = [p.X(F.A.READ), p.Y(F.left(F.A.READ))];
  P.two = svg(W, 246, `Fuel left against time over four hours: from ${f(F.A.FUEL)} kg down to ${f(F.left(F.A.READ))} kg. A straight line joins the two readings; the real curve bends below it, steepest at the start.`,
    `${p.axes}<path d="M55 194l14-6m-14 12l14-6" class="ax" style="stroke:var(--stage);stroke-width:6"/><path d="M54 192l16-7m-16 13l16-7" class="ax"/>${T(p.X(0), 233, '0', 'k', 'middle')}${p.xt(F.A.READ, '4 h', 'end')}${T(4, 20, 'kg left', 'k')}`
    + G(`<path d="${p.path(F.left, 0, F.A.READ, 400)}" class="cv"/>`, null, 2)
    + dot(...A) + dot(...B) + T(A[0] + 14, A[1] - 6, f(F.A.FUEL), 'mid') + T(B[0] + 12, B[1] - 52, f(F.left(F.A.READ)), 'mid', 'end')
    + G(L(...A, ...B, 'ch', ' style="stroke-width:3"'), 0, 0)
    + `${mark(2)}<g class="tri">` + G(`${L(A[0], A[1], A[0], B[1], 'gh')}${L(A[0], B[1], B[0], B[1], 'gh')}${T(A[0] + 10, B[1] - 36, 'kg down', 'n')}${T((A[0] + B[0]) / 2, B[1] - 10, 'seconds along', 'n', 'middle')}`, 1) + '</g>'
    + G(`<path d="M196 ${r1(p.Y(F.left(700)))}L${r1(p.X(700) + 7)} ${r1(p.Y(F.left(700)))}" class="ln" marker-end="url(#f2ah)"/>${T(204, 62, 'steeper here', 'n b')}`, 2), { css: 'svg.f2p:has(.s2.at) .tri{opacity:0;transition:opacity .4s}' }); }

/* step 4 · the first minute, close up: two readings of the fine log. The drop and the time between are the learner's to find */
{ const yl = F.left(80), p = plot({ x0: 20, y0: 196, w: 408, h: 158, xm: 84, yl, ym: F.A.FUEL }), a = [p.X(F.ra), p.Y(F.La)], b = [p.X(F.rb), p.Y(F.Lb)];
  P.log = svg(W, 250, `The first minute, at take-off power. The fuel log reads ${f(F.La, 2)} kg after ${F.ra} seconds and ${f(F.Lb, 2)} kg after ${F.rb} seconds.`,
    `${p.axes}${p.xt(F.ra, `${F.ra} s`)}${p.xt(F.rb, `${F.rb} s`)}${T(4, 22, 'kg left, close up', 'k')}`
    + G(`<path d="${p.path(F.left, 0, 78, 4)}" class="cv"/>`, 0)
    + G(`${dot(...a)}${dot(...b)}${T(a[0] + 12, a[1] - 8, f(F.La, 2), 'mid')}${T(b[0] + 12, b[1] - 8, f(F.Lb, 2), 'mid')}`, 1)
    + G(`${L(a[0], a[1], a[0], b[1], 'gh')}${L(a[0], b[1], b[0], b[1], 'gh')}${now(T(a[0] + 8, b[1] - 8, '? kg', 'n b') + T((a[0] + b[0]) / 2 + 24, b[1] + 24, '? s', 'n b', 'middle'))}${done(T(a[0] + 8, b[1] - 8, `${f(F.dL, 2)} kg`, 'n b') + T((a[0] + b[0]) / 2 + 24, b[1] + 24, `${F.rb - F.ra} s`, 'n b', 'middle') + T((a[0] + b[0]) / 2 + 14, (a[1] + b[1]) / 2 - 8, `${f(F.Wto, 3)} kg/s`, 'n b'))}`, 2),
    { done: `Between the two readings the fuel falls ${f(F.dL, 2)} kg in ${F.rb - F.ra} s: ${f(F.Wto, 3)} kg/s.` }); }

/* step 5 · the curve turned over: fuel left falls, fuel burned rises as steeply. 1: it turns. 2: the straight take-off.
   3: the bending climb. */
{ const p = plot({ x0: 34, y0: 210, w: 392, h: 176, xm: F.tC, ym: F.burned(F.tC) }), mid = r1(p.Y(F.burned(F.tC) / 2)), xt = p.X(F.A.T_TO);
  const line = `<path d="${p.path(F.burned, 0, F.A.T_TO, 2)}${p.path(F.burned, F.A.T_TO, F.tC, 60).replace(/^M/, 'L')}"`;
  P.flip = svg(W, 248, `Fuel left falls through take-off and climb. Turned over, the same curve is fuel burned, rising from 0 to ${f(F.burned(F.tC))} kg: a straight line at take-off, then a curve that bends over in the climb.`,
    `${mark(1, 2, 3)}${p.axes}${p.xt(F.tC, `${F.tC / 60} min`, 'end')}
    <g class="gl">${line} class="gh" transform="translate(0 ${2 * mid}) scale(1 -1)"/></g><g data-hi="0">${T(146, 172, 'fuel left', 'k')}</g>
    <g class="turn">${line} class="cv"/></g>${G(`<g class="nm">${T(252, 58, 'fuel burned', 'n b', 'end')}</g>`, 1, 1)}`
    + G(`<path d="${p.path(F.burned, 0, F.A.T_TO, 2)}" class="cv" style="stroke-width:7"/><g class="w4">${T(xt + 16, 199, 'take-off: straight', 'n')}</g>`, 2)
    + G(`<path d="${p.path(F.burned, F.A.T_TO, F.tC, 60)}" class="cv" style="stroke-width:6"/>${T(290, 112, 'climb: it bends', 'n')}`, 3),
    { css: `svg.f2p .turn{transform-box:view-box;transform-origin:0 ${mid}px;transform:scaleY(-1);transition:transform 1.6s cubic-bezier(.5,0,.2,1)}svg.f2p:has(.s1.at) .turn{transform:none}svg.f2p .nm{opacity:0}svg.f2p:has(.s1.at) .nm{opacity:1;transition:opacity .4s 1.2s}svg.f2p .gl{opacity:0}svg.f2p:has(.s1.at) .gl{opacity:.75}svg.f2p:has(.s3.at) .w4{opacity:0;transition:opacity .4s}` }); }

/* step 6 · the heart of the unit: the average over a shorter and shorter interval, and the line that settles on the tangent.
   One number drives it all: --d, the seconds between the two points. The second point rides the true curve
   (x = d, y = wP d − c d²) and the line through both has the true slope wP − c d, so every frame between is exact.
   1: d = 900 s. 2: 300 s. 3: 60 s. 5: d → 0, the tangent. Each average stays in the list; each chord leaves a trace. */
{ const p = plot({ x0: 14, y0: 196, w: 226, h: 172, xm: 1240, ym: 2200 }), t0 = F.P0, px = r1(p.X(t0)), py = r1(p.Y(F.climb(t0))), [d1, d2, d3] = F.DS;
  const back = 190 * p.kx, fwd = 900 * p.kx, end = avg => [px + fwd, py - avg * 900 * p.ky], trace = (d, n) => { const [x, y] = end(F.chord(d)); return `<g data-at="${n}">${L(px, py, x, y, 'ch', ' style="opacity:.45"')}</g>`; };
  const row = (i, a, v, at) => G(`${T(264, 26 + 27 * i, a, 'k')}${T(436, 26 + 27 * i, v, 'm', 'end')}`, at, at), min = s => `${s / 60} min`;
  P.chord = svg(W, 226, `Fuel burned in the climb, with a line through the point at ${t0 / 60} minutes and a later point. As the time between them shrinks from ${d1 / 60} minutes to ${d2 / 60} and then ${d3 / 60}, the average rises from ${f(F.AV[0], 3)} to ${f(F.AV[1], 3)} and ${f(F.AV[2], 3)} kg/s, and the line settles on the tangent, slope ${f(F.wP, 3)} kg/s.`,
    `${mark(1, 2, 3, 5)}${p.axes}${L(px, 196, px, 201, 'ax')}${T(px - 40, 227, `${t0 / 60} min into the climb`, 'k')}${T(22, 16, 'kg burned', 'k')}
    <path d="${p.path(F.climb, 0, 1240, 80)}" class="cv" style="stroke:var(--tri-2,var(--ink-2));stroke-width:5"/>`
    + trace(d1, 2) + trace(d2, 3) + trace(d3, 5)
    + `<g class="sec"><g class="ang"><line x1="${r1(px - back)}" y1="${py}" x2="${r1(px + fwd)}" y2="${py}" class="tg" vector-effect="non-scaling-stroke"/></g>${`<g class="Q">${dot(px, py, 7)}</g>`}</g>`
    + G(dot(px, py, 7), 0, 0)
    + G(T(264, 26, 'over', 'k') + T(436, 26, 'kg/s', 'k', 'end'), 1, null)
    + row(1, min(d1), f(F.AV[0], 3), 1) + row(2, min(d2), f(F.AV[1], 3), 2) + row(3, min(d3), f(F.AV[2], 3), 3)
    + G(`${T(264, 146, `at ${t0 / 60} min`, 'n b')}${T(436, 146, f(F.wP, 3), 'm b', 'end')}${T(146, 180, 'the tangent', 'n b')}<path d="M140 172L${r1(px + 40)} ${r1(py - 40 * F.wP * p.ky / p.kx + 8)}" class="ln" marker-end="url(#f2ah)"/>`, 5),
    { css: `@property --f2d{syntax:'&lt;number>';inherits:true;initial-value:0}svg.f2p .sec{--f2d:${d1};opacity:0;transition:--f2d 1.7s cubic-bezier(.5,0,.2,1),opacity .4s}svg.f2p:has(.s1.at) .sec{opacity:1}svg.f2p:has(.s2.at) .sec{--f2d:${d2}}svg.f2p:has(.s3.at) .sec{--f2d:${d3}}svg.f2p:has(.s5.at) .sec{--f2d:0}
svg.f2p .ang{transform-box:view-box;transform-origin:${px}px ${py}px;transform:matrix(1,calc(${(-p.ky / p.kx).toFixed(5)} * (${F.wP} - ${F.c.toFixed(8)} * var(--f2d))),0,1,0,0)}
svg.f2p .Q{transform:translate(calc(var(--f2d) * ${p.kx.toFixed(5)}px),calc(-${p.ky.toFixed(5)}px * var(--f2d) * (${F.wP} - ${F.c.toFixed(8)} * var(--f2d))))}` }); }

/* step 7 · the same point under a lens: 15 minutes each side, then 90 seconds. The dashed line is the tangent, the shaded
   part the gap between it and the curve (F.burned, so the straight take-off shows at the lower left).
   1: ten times closer. 2: the bend is gone. 4: a tiny step along (dt) and up (dm). */
{ const R = 94, t0 = A.T_TO + F.P0, lens = (cx, w, id) => { const k = R / w, cy = 108, pt = (d, v) => `${(cx + d * k).toFixed(1)} ${(cy - v / F.wP * k).toFixed(1)}`, lo = Math.max(-1.05 * w, -t0);
    const cv = Array.from({ length: 61 }, (_, i) => lo + (1.05 * w - lo) * i / 60).map(d => pt(d, F.burned(t0 + d) - F.burned(t0))), tg = d => pt(d, F.wP * d);
    return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R - 2}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${R}" class="box" style="stroke-width:4"/><g clip-path="url(#${id})"><path d="M${cv.join('L')}L${tg(1.05 * w)}L${tg(lo)}Z" class="ar2"/><path d="M${cv.join('L')}" class="cv"/><path d="M${tg(-1.05 * w)}L${tg(1.05 * w)}" class="gh tn" style="stroke-width:2.5;stroke:var(--tri-1,var(--ink))"/></g>${dot(cx, cy, 6)}`; };
  P.lens = svg(W, 248, `The curve and its tangent under a lens. Fifteen minutes each side of the point, the curve bends away from the straight line. Ninety seconds each side, the two are one line.`,
    G(`${lens(98, F.LENS[0], 'f2l1')}${T(98, 236, `± ${F.LENS[0] / 60} min`, 'k', 'middle')}`, 0, 0)
    + G(`${T(220, 92, '× 10', 'n b', 'middle')}<path d="M200 108H240" class="ln" marker-end="url(#f2ah)"/>${lens(342, F.LENS[1], 'f2l2')}${T(342, 236, `± ${F.LENS[1]} s`, 'k', 'middle')}`, 1, 2)
    + G(`${L(342, 108, 380, 108, 'gh')}${L(380, 108, 380, 70, 'gh')}${T(367, 133, 'dt', 'n b', 'middle')}${T(386, 98, 'dm', 'n b')}`, 4)); }

/* step 8 · why the slope of t² is 2t: a square t by t grows by a small step Δt on two sides. 1: the square. 2, 3: two strips and a
   corner; the question asks which of them shrinks fastest. Answered, 4: divided by the step, two sides of length t are left and the corner goes. 5: one number, t = 3. */
{ const s = 150, h = 26, x = 40, y = 52;
  P.square = svg(W, 270, 'A square with sides t. When t grows by a small step, delta t, the square gains two strips, each t long, and a tiny corner. Which piece shrinks fastest when the step shrinks?',
    G(`<rect x="${x}" y="${y + h}" width="${s}" height="${s}" class="box"/>${T(x + s / 2, y + h + s / 2 + 7, 't × t', 'n', 'middle')}${T(x + s / 2, y + h + s + 26, 't', 'n b', 'middle')}${T(x - 12, y + h + s / 2 + 6, 't', 'n b', 'end')}`, 1)
    + G(T(x + s + 4 + h / 2, y + h + s + 26, 'Δt', 'n b', 'middle'), 2) + G(`<rect x="${x}" y="${y - 4}" width="${s}" height="${h}" class="ar"/><rect x="${x + s + 4}" y="${y + h}" width="${h}" height="${s}" class="ar"/><g class="cor"><rect x="${x + s + 4}" y="${y - 4}" width="${h}" height="${h}" class="ar2"/></g>`, 3)
    + mark(4) + G(`${T(244, 62, 'it gains', 'k')}${T(244, 90, '2 strips, t × Δt', 'n')}`, 3)
   
    + done(G(`${T(244, 132, 'divided by Δt', 'k')}${T(244, 160, '2t + Δt → 2t', 'n b')}`, 4) + G(`${T(244, 202, 'when t = 3', 'k')}${T(244, 230, 'slope = 2 × 3 = 6', 'n b')}`, 5)),
    { done: 'A square with sides t. When t grows by a small step, delta t, the square gains two strips, each t long, and a tiny corner. Divided by the step, that is 2t plus the step itself; as the step shrinks, 2t is left. When t is 3, the slope is 6.',
      css: 'svg.f2p .cor{transform-box:fill-box;transform-origin:0 100%;transition:transform 1.2s,opacity 1.2s}.pic:has(~ :is(.ask,#u-mirror) .go:not([hidden])) svg.f2p:has(.s4.at) .cor{transform:scale(.15);opacity:0}' }); }

/* step 9 · the power rule, term by term. 1: the power comes down. 2: a number in front stays. 3: a × t, and a plain number. 4: two terms added. */
{ const row = (y, a, v, at) => G(`${T(60, y, a, 'n')}${T(250, y, '→ ' + v, 'n b')}`, at, at);
  P.rule = svg(W, 262, 'The power rule, term by term. The slope of t² is 2t, and the slope of t³ is 3t². The slope of 5t² is 10t. The slope of a times t is a. A plain number has slope 0. Two terms: the slope of b times t plus 5t² is b plus 10t.',
    G(`${T(60, 26, 'term', 'k')}${T(284, 26, 'slope', 'k')}${L(40, 38, 400, 38, 'ax')}`, 0, 0) + row(68, 't²', '2t', 1) + row(100, 't³', '3t²', 1) + row(132, '5t²', '10t', 2) + row(164, 'a × t', 'a', 3) + row(196, 'a number', '0', 3)
    + G(L(40, 210, 400, 210, 'ax'), 4, null) + row(240, 'b × t + 5t²', 'b + 10t', 4)); }

/* step 10 · the climb's formula: a t would be a steady flow, a straight line; c t² is what the falling flow takes off.
   Answered: the slope at 5 minutes, the number the chords closed in on. */
{ const p = plot({ x0: 30, y0: 222, w: 396, h: 200, xm: 1240, ym: 2480 }), t = 1100, x = p.X(t), px = p.X(F.P0), py = p.Y(F.climb(F.P0)), g = 230;
  P.law = svg(W, 260, 'Fuel burned in the climb is a times t, a straight line, minus c times t squared, the growing gap below it. a is ' + f(F.A.A, 1) + ' kg/s and c is ' + f(F.cP, 7) + ' kg/s². Time counts from the start of the climb. What is the slope?',
    `${p.axes}${p.xt(F.P0, `${F.P0 / 60} min`)}${p.xt(1200, '20 min into the climb', 'end')}`
    + G(`<path d="${p.path(F.climb, 0, 1240, 80)}" class="cv"/>`, 0)
    + G(`${T(436, 168, `a = ${f(F.A.A, 1)} kg/s`, 'n', 'end')}${T(436, 196, `c = ${f(F.cP, 7)} kg/s²`, 'n', 'end')}`, 1)
    + G(`${L(p.X(0), p.Y(0), p.X(1240), p.Y(F.A.A * 1240), 'gh')}${T(262, 78, 'a × t', 'n b', 'end')}${L(x, p.Y(F.A.A * t) + 4, x, p.Y(F.climb(t)) - 5, 'ln', ' marker-start="url(#f2ah)" marker-end="url(#f2ah)"')}${T(x + 10, 66, 'c × t²', 'n b')}`, 0)
    + done(`${L(px - g * p.kx, py + g * F.wP * p.ky, px + g * p.kx, py - g * F.wP * p.ky, 'tg', ' style="stroke-width:6"')}${dot(px, py)}${T(p.X(0) + 14, 40, 'dm/dt = a − 2ct', 'n b')}`),
    { done: `The slope of m = at − ct² is a − 2ct: at 5 minutes, ${f(F.wP, 3)} kg/s, the tangent's slope.` }); }
})();
