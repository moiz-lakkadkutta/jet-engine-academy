/* f2 pictures · chapter 1, the slope: the four-hour curve and its chord, two readings close together, the curve turned
   over, the chord shrinking onto the tangent, the same point under a lens, the growing square behind the power rule, and
   the climb's formula. Every curve is F.burned / F.climb plotted to scale. */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, G, mark, now, done, plot, svg, f, r1 } = P;
const W = 440;
const dot = (x, y, r = 6, ex = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="dot"${ex}/>`;

/* step 3 · two readings and the straight line between them. The fuel axis does not start at zero (drawn broken).
   0: the line. 1: its slope, kilograms down over seconds along. 2: the real curve is steeper at the start. */
{ const yl = 8600, p = plot({ x0: 62, y0: 250, w: 350, h: 214, xm: F.A.READ, yl, ym: F.A.FUEL }), A = [p.X(0), p.Y(F.A.FUEL)], B = [p.X(F.A.READ), p.Y(F.left(F.A.READ))];
  P.two = svg(W, 290, `Fuel left against time over four hours: from ${f(F.A.FUEL)} kg down to ${f(F.left(F.A.READ))} kg. A straight line joins the two readings; the real curve bends below it, steepest at the start.`,
    `${p.axes}<path d="M55 238l14-6m-14 12l14-6" class="ax" style="stroke:var(--stage);stroke-width:6"/><path d="M54 236l16-7m-16 13l16-7" class="ax"/>${p.xt(0, '0')}${p.xt(F.A.READ, '4 h', 'end')}${T(4, 24, 'kg left', 'k')}`
    + G(`<path d="${p.path(F.left, 0, F.A.READ, 400)}" class="cv"/>`, null, 2)
    + dot(...A) + dot(...B) + T(A[0] + 14, A[1] + 2, f(F.A.FUEL), 'mid') + T(B[0] + 8, B[1] - 16, f(F.left(F.A.READ)), 'mid', 'end')
    + G(L(...A, ...B, 'ch', ' style="stroke-width:3"'), 0, 0)
    + G(`${L(A[0], A[1], A[0], B[1], 'gh')}${L(A[0], B[1], B[0], B[1], 'gh')}${T(A[0] + 10, B[1] - 36, 'kg down', 'n')}${T((A[0] + B[0]) / 2, B[1] + 22, 'seconds along', 'n', 'middle')}`, 1)
    + G(`<path d="M196 58L122 74" class="ln" marker-end="url(#f2ah)"/>${T(204, 62, 'steeper here', 'n b')}`, 2)); }

/* step 4 · the first minute, close up: two readings of the fine log. The drop and the time between are the learner's to find */
{ const yl = F.left(66), p = plot({ x0: 48, y0: 244, w: 380, h: 200, xm: 66, yl, ym: F.A.FUEL }), a = [p.X(F.ra), p.Y(F.La)], b = [p.X(F.rb), p.Y(F.Lb)];
  P.log = svg(W, 288, `The first minute of the take-off run. The fuel log reads ${f(F.La, 2)} kg after ${F.ra} seconds and ${f(F.Lb, 2)} kg after ${F.rb} seconds.`,
    `${p.axes}${p.xt(0, '0')}${p.xt(F.ra, `${F.ra} s`)}${p.xt(F.rb, `${F.rb} s`)}${T(4, 22, 'kg left, close up', 'k')}`
    + G(`<path d="${p.path(F.left, 0, 66, 4)}" class="cv"/>`, 0)
    + G(`${dot(...a)}${dot(...b)}${T(a[0] + 12, a[1] - 8, f(F.La, 2), 'mid')}${T(b[0] + 14, b[1] - 16, f(F.Lb, 2), 'mid', 'end')}`, 1)
    + G(`${L(a[0], a[1], a[0], b[1], 'gh')}${L(a[0], b[1], b[0], b[1], 'gh')}${now(T(a[0] + 10, (a[1] + b[1]) / 2 + 28, '? kg', 'n b') + T((a[0] + b[0]) / 2 + 24, b[1] + 24, '? s', 'n b', 'middle'))}${done(T(a[0] + 10, (a[1] + b[1]) / 2 + 28, `${f(F.dL, 2)} kg`, 'n b') + T((a[0] + b[0]) / 2 + 24, b[1] + 24, `${F.rb - F.ra} s`, 'n b', 'middle'))}`, 2),
    { done: `Between the two readings the fuel falls ${f(F.dL, 2)} kg in ${F.rb - F.ra} s: ${f(F.Wto, 3)} kg/s.` }); }

/* step 5 · the curve turned over: fuel left falls, fuel burned rises as steeply. 2: it turns. 4: the straight take-off.
   5: the bending climb. */
{ const p = plot({ x0: 34, y0: 250, w: 392, h: 214, xm: F.tC, ym: F.burned(F.tC) }), mid = r1(p.Y(F.burned(F.tC) / 2)), xt = p.X(F.A.T_TO);
  const line = `<path d="${p.path(F.burned, 0, F.A.T_TO, 2)}${p.path(F.burned, F.A.T_TO, F.tC, 60).replace(/^M/, 'L')}"`;
  P.flip = svg(W, 290, `Fuel left falls through take-off and climb. Turned over, the same curve is fuel burned, rising from 0 to ${f(F.burned(F.tC))} kg: a straight line in the take-off run, then a curve that bends over in the climb.`,
    `${mark(2)}${p.axes}${p.xt(0, '0')}${p.xt(F.tC, `${F.tC / 60} min`, 'end')}
    <g class="gl">${line} class="gh" transform="translate(0 ${2 * mid}) scale(1 -1)"/>${T(76, 58, 'fuel left', 'k')}</g>
    <g class="turn">${line} class="cv"/></g><g class="nm">${T(330, 78, 'fuel burned', 'n b', 'end')}</g>`
    + G(`<path d="${p.path(F.burned, 0, F.A.T_TO, 2)}" class="cv" style="stroke-width:7"/>${T(xt + 16, 246, 'take-off: straight', 'n')}`, 4)
    + G(`<path d="${p.path(F.burned, F.A.T_TO, F.tC, 60)}" class="cv" style="stroke-width:6"/>${T(258, 176, 'climb: it bends', 'n')}`, 5),
    { css: `svg.f2p .turn{transform-box:view-box;transform-origin:0 ${mid}px;transform:scaleY(-1);transition:transform 1.6s cubic-bezier(.5,0,.2,1)}svg.f2p:has(.s2.at) .turn{transform:none}svg.f2p .nm{opacity:0}svg.f2p:has(.s2.at) .nm{opacity:1;transition:opacity .4s 1.2s}svg.f2p .gl{opacity:0}svg.f2p:has(.s2.at) .gl{opacity:.75}` }); }

/* step 6 · the heart of the unit: the average over a shorter and shorter interval, and the line that settles on the tangent.
   One number drives it all: --d, the seconds between the two points. The second point rides the true curve
   (x = d, y = wP d − c d²) and the line through both has the true slope wP − c d, so every frame between is exact.
   1: d = 900 s. 2: 300 s. 3: 60 s. 5: d → 0, the tangent. Each average stays in the list; each chord leaves a trace. */
{ const p = plot({ x0: 30, y0: 296, w: 396, h: 276, xm: 1240, ym: 2150 }), t0 = F.P0, px = r1(p.X(t0)), py = r1(p.Y(F.climb(t0))), [d1, d2, d3] = F.DS;
  const back = 190 * p.kx, fwd = 900 * p.kx, end = avg => [px + fwd, py - avg * 900 * p.ky], trace = (d, n) => { const [x, y] = end(F.chord(d)); return `<g data-at="${n}">${L(px, py, x, y, 'ch', ' style="opacity:.45"')}</g>`; };
  const row = (i, a, v, at) => G(`${T(44, 58 + 26 * i, a, 'k')}${T(222, 58 + 26 * i, v, 'm', 'end')}`, at, at), min = s => `${s / 60} min`;
  P.chord = svg(W, 334, `Fuel burned in the climb, with a line through the point at ${t0 / 60} minutes and a later point. As the time between them shrinks from ${d1 / 60} minutes to ${d2 / 60} and then ${d3 / 60}, the average rises from ${f(F.AV[0], 3)} to ${f(F.AV[1], 3)} and ${f(F.AV[2], 3)} kg/s, and the line settles on the tangent, slope ${f(F.wP, 3)} kg/s.`,
    `${mark(1, 2, 3, 5)}${p.axes}${p.xt(t0, `${t0 / 60} min`)}${p.xt(1200, '20 min')}${T(34, 14, 'kg burned in the climb', 'k')}
    <path d="${p.path(F.climb, 0, 1240, 80)}" class="cv" style="stroke:var(--tri-2,var(--ink-2));stroke-width:5"/>`
    + trace(d1, 2) + trace(d2, 3) + trace(d3, 5)
    + `<g class="sec"><g class="ang"><line x1="${r1(px - back)}" y1="${py}" x2="${r1(px + fwd)}" y2="${py}" class="tg" vector-effect="non-scaling-stroke"/></g>${`<g class="Q">${dot(px, py, 7)}</g>`}</g>`
    + G(dot(px, py, 7), 0, 0)
    + G(T(44, 36, 'averaged over', 'k'), 1, null)
    + row(1, min(d1), f(F.AV[0], 3), 1) + row(2, min(d2), f(F.AV[1], 3), 2) + row(3, min(d3), f(F.AV[2], 3), 3)
    + G(`${T(44, 162, 'that moment', 'n b')}${T(222, 162, f(F.wP, 3), 'm b', 'end')}${T(302, 262, 'the tangent', 'n b')}<path d="M300 256L${r1(px + 40)} ${r1(py - 40 * F.wP * p.ky / p.kx + 8)}" class="ln" marker-end="url(#f2ah)"/>`, 5),
    { css: `@property --f2d{syntax:'&lt;number>';inherits:true;initial-value:0}svg.f2p .sec{--f2d:${d1};opacity:0;transition:--f2d 1.7s cubic-bezier(.5,0,.2,1),opacity .4s}svg.f2p:has(.s1.at) .sec{opacity:1}svg.f2p:has(.s2.at) .sec{--f2d:${d2}}svg.f2p:has(.s3.at) .sec{--f2d:${d3}}svg.f2p:has(.s5.at) .sec{--f2d:0}
svg.f2p .ang{transform-box:view-box;transform-origin:${px}px ${py}px;transform:matrix(1,calc(${(-p.ky / p.kx).toFixed(5)} * (${F.wP} - ${F.c.toFixed(8)} * var(--f2d))),0,1,0,0)}
svg.f2p .Q{transform:translate(calc(var(--f2d) * ${p.kx.toFixed(5)}px),calc(-${p.ky.toFixed(5)}px * var(--f2d) * (${F.wP} - ${F.c.toFixed(8)} * var(--f2d))))}` }); }

/* step 7 · the same point under a lens: 5 minutes each side, then 30 seconds each side. The straight line is the tangent.
   1: ten times closer. 2: the bend is gone. 4: a tiny step along (dt) and up (dm). */
{ const R = 96, lens = (cx, w, id) => { const k = R / w, cy = 122, y = d => (F.climb(F.P0 + d) - F.climb(F.P0)) / F.wP * k;
    const pts = Array.from({ length: 41 }, (_, i) => -w * 1.05 + 2.1 * w * i / 40).map((d, i) => `${i ? 'L' : 'M'}${(cx + d * k).toFixed(1)} ${(cy - y(d)).toFixed(1)}`).join('');
    return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${R}" class="box" style="stroke-width:4"/><g clip-path="url(#${id})"><path d="${pts}" class="cv" style="stroke:var(--tri-2,var(--ink-2));stroke-width:9;stroke-linecap:butt"/>${L(cx - R, cy + R, cx + R, cy - R, 'tg', ' style="stroke-width:2.5"')}</g>${dot(cx, cy, 6)}`; };
  P.lens = svg(W, 262, `The curve and its tangent under a lens. Five minutes each side of the point, the curve bends away from the straight line. Thirty seconds each side, the two are one line.`,
    G(`${lens(100, 300, 'f2l1')}${T(100, 248, '± 5 min', 'k', 'middle')}`, 0, 0)
    + G(`${T(220, 114, '× 10', 'n b', 'middle')}<path d="M202 128H238" class="ln" marker-end="url(#f2ah)"/>${lens(340, 30, 'f2l2')}${T(340, 248, '± 30 s', 'k', 'middle')}`, 1, 2)
    + G(`${L(340, 122, 384, 122, 'gh', ' style="stroke:var(--tri-1,var(--ink))"')}${L(384, 122, 384, 78, 'gh', ' style="stroke:var(--tri-1,var(--ink))"')}${T(362, 144, 'dt', 'n b', 'middle')}${T(392, 108, 'dm', 'n b')}`, 4)); }

/* step 8 · why the slope of t² is 2t: a square t by t grows by h on two sides. 1: the square. 2: t grows by h: two strips
   and a corner. 4: over h, two sides of length t are left. 5: the rule for any power. */
{ const s = 150, h = 26, x = 40, y = 52;
  P.square = svg(W, 270, 'A square with sides t. When t grows by a small h, the square gains two strips, each t by h, and a tiny corner, h by h. Divided by h, that is 2t + h; as h shrinks, 2t is left.',
    G(`<rect x="${x}" y="${y + h}" width="${s}" height="${s}" class="box"/>${T(x + s / 2, y + h + s / 2 + 7, 't × t', 'n', 'middle')}${T(x + s / 2, y + h + s + 26, 't', 'n b', 'middle')}${T(x - 12, y + h + s / 2 + 6, 't', 'n b', 'end')}`, 1)
    + G(`<rect x="${x}" y="${y - 4}" width="${s}" height="${h}" class="ar"/><rect x="${x + s + 4}" y="${y + h}" width="${h}" height="${s}" class="ar"/><rect x="${x + s + 4}" y="${y - 4}" width="${h}" height="${h}" class="ar2"/>${T(x + s + 4 + h / 2, y + h + s + 26, 'h', 'n b', 'middle')}`, 2)
    + G(`${T(244, 62, 'it gains', 'k')}${T(244, 90, 'th + th + h²', 'n')}`, 3)
    + G(`${T(244, 132, 'divided by h', 'k')}${T(244, 160, '2t + h → 2t', 'n b')}`, 4)
    + G(`${T(244, 208, 'any power n', 'k')}${T(244, 236, 'tⁿ → n tⁿ⁻¹', 'n b')}`, 5)); }

/* step 9 · the climb's formula: a t would be a steady flow, a straight line; c t² is what the falling flow takes off.
   Answered: the slope at 5 minutes, the number the chords closed in on. */
{ const p = plot({ x0: 30, y0: 262, w: 396, h: 236, xm: 1240, ym: 2480 }), t = 1100, x = p.X(t), px = p.X(F.P0), py = p.Y(F.climb(F.P0)), g = 230;
  P.law = svg(W, 300, 'Fuel burned in the climb is a times t, a straight line, minus c times t squared, the growing gap below it. What is its slope?',
    `${p.axes}${p.xt(F.P0, `${F.P0 / 60} min`)}${p.xt(1200, '20 min')}`
    + G(`<path d="${p.path(F.climb, 0, 1240, 80)}" class="cv"/>${T(330, 190, 'm = at − ct²', 'n b', 'middle')}`, 0)
    + G(`${L(p.X(0), p.Y(0), p.X(1240), p.Y(F.A.A * 1240), 'gh')}${T(250, 78, 'at', 'n b')}${L(x, p.Y(F.A.A * t) + 4, x, p.Y(F.climb(t)) - 5, 'ln', ' marker-start="url(#f2ah)" marker-end="url(#f2ah)"')}${T(x - 10, 108, 'ct²', 'n b', 'end')}`, 0)
    + done(`${L(px - g * p.kx, py + g * F.wP * p.ky, px + g * p.kx, py - g * F.wP * p.ky, 'tg', ' style="stroke-width:6"')}${dot(px, py)}${T(44, 118, `slope ${f(F.wP, 3)} kg/s`, 'n b')}`),
    { done: `The slope of m = at − ct² is a − 2ct: at 5 minutes, ${f(F.wP, 3)} kg/s, the tangent's slope.` }); }
})();
