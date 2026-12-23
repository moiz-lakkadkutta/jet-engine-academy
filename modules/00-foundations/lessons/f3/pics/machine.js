/* f3 pictures · the machine: the support as a table of two rows, the push turned round its circle, the two directions. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f, r1 } = P, S = F.A.SUP;
const table = (x, y, m) => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 104} ${y}H${x + 114}V${y + 92}H${x + 104}" class="cv"/>${T(x + 34, y + 36, m[0], 'n b', 'middle')}${T(x + 82, y + 36, m[1], 'n b', 'middle')}${T(x + 34, y + 78, m[2], 'n b', 'middle')}${T(x + 82, y + 78, m[3], 'n b', 'middle')}`;
const col = (x, y, v) => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 46} ${y}H${x + 56}V${y + 92}H${x + 46}" class="cv"/>${T(x + 28, y + 36, v[0], 'n b', 'middle')}${T(x + 28, y + 78, v[1], 'n b', 'middle')}`;
P.table = svg(440, 250, `The support as a table. The across gauge has the row ${S[0]}, ${S[1]}; the down gauge has the row ${S[2]}, ${S[3]}. A push of 0 across and ${F.A.PUSH} down gives ${F.down[0]} across and ${F.down[1]} down.`,
  G(T(8, 94, 'across', 'k') + T(8, 136, 'down', 'k') + table(84, 58, S) + T(141, 176, 'µm/kN', 'k', 'middle'), 1, 1) + G(A(106, 34, [26, 0], 'w2') + A(166, 20, [0, 26], 'w2') + T(141, 216, 'push across, push down', 'k', 'middle'), 2, 2)
  + G(col(214, 58, [0, F.A.PUSH]) + T(242, 40, 'push', 'k', 'middle') + T(242, 176, 'kN', 'k', 'middle'), 3, 3) + G(T(296, 110, '=', 'n b', 'middle') + col(320, 58, F.down) + T(348, 40, 'moves', 'k', 'middle') + T(348, 176, 'µm', 'k', 'middle'), 4, 4));
P.mix = svg(440, 210, `The same table with a push of ${F.A.MIX[0]} across and ${F.A.MIX[1]} down. What does the down gauge read?`,
  G(table(30, 50, S) + T(87, 170, 'µm/kN', 'k', 'middle') + col(160, 50, F.A.MIX) + T(188, 32, 'push', 'k', 'middle') + T(188, 170, 'kN', 'k', 'middle') + T(298, 170, 'µm', 'k', 'middle'), 0, 0) + G(T(244, 102, '=', 'n b', 'middle') + col(270, 50, [F.mix[0], '']) + T(340, 86, 'across', 'k') + T(340, 128, 'down', 'k') + now(T(298, 128, '?', 'n b', 'middle')) + done(T(298, 128, F.mix[1], 'n b', 'middle')), 0, 1),
  { done: `The down gauge reads ${F.mix[1]} micrometres.` });
/* the push's circle and the movement's ellipse. 1 kN = 40 px, 1 µm = 17 px */
const cx = 180, cy = 142, kp = 40, km = 17, pair = d => { const p = F.dir(d), m = F.mul(S, p); return [p.map(v => v * kp), m.map(v => v * km)]; };
const shape = (fn, n = 72) => Array.from({ length: n }, (_, i) => { const [x, y] = fn(i * 360 / n); return `${i ? 'L' : 'M'}${r1(cx + x)} ${r1(cy + y)}`; }).join('') + 'Z';
const both = d => { const [p, m] = pair(d); return A(cx, cy, m, 'w2') + A(cx, cy, p, 'v2'); };
P.turn = svg(440, 284, 'The push turns round a circle, always the same size. The movement traces an ellipse. Mostly the two arrows point different ways; along two lines, at 45 degrees each way, they point the same way.',
  G(`<path d="${shape(d => pair(d)[0])}" class="ax"/>` + L(64, 186, 140, 153, 'ax') + T(8, 194, 'push:', 'n') + T(8, 220, 'circle', 'n'), 0, 0) + G(`<path d="${shape(d => pair(d)[1])}" class="cv"/>` + L(296, 62, 234, 122, 'ax') + T(300, 30, 'movement:', 'n') + T(300, 56, 'ellipse', 'n'), 1, 1)
  + G(both(90) + both(0), 2, 2) + G(L(cx - 92, cy - 92, cx + 118, cy + 118) + L(cx - 62, cy + 62, cx + 62, cy - 62) + T(310, 262, 'same way', 'n b'), 3, 3));
P.ones = svg(440, 212, 'A table with a on both corners of one diagonal and b on the other two, times the push 1, 1. What is each part? Here a is 5 and b is 2 micrometres for each kilonewton.',
  G(table(40, 50, ['a', 'b', 'b', 'a']) + col(170, 50, [1, 1]) + T(198, 32, 'push', 'k', 'middle') + T(198, 170, 'kN', 'k', 'middle'), 0, 0) + G(T(20, 200, `a = ${S[0]} µm/kN, b = ${S[1]} µm/kN`, 'n'), 1, 1) + G(T(252, 102, '=', 'n b', 'middle') + `<path d="M284 50H274V142H284M374 50H384V142H374" class="cv"/>` + now(T(329, 86, '?', 'n b', 'middle') + T(329, 128, '?', 'n b', 'middle')) + done(T(329, 86, 'a + b', 'n b', 'middle') + T(329, 128, 'a + b', 'n b', 'middle')), 0, 3),
  { done: 'Each part is a plus b, so the push 1, 1 comes out as itself, a plus b times.' });
P.two = svg(440, 270, `Along the direction 1, 1 the push comes out ${F.sup.big} times as large. Along 1, minus 1 it comes out ${F.sup.small} times as large.`,
  G(A(50, 60, [130, 130]) + T(108, 232, '[1, 1] kN', 'n m', 'middle') + T(108, 260, `× ${F.sup.big} µm/kN`, 'n b', 'middle'), 0, 0) + G(A(250, 170, [90, -90]) + T(312, 232, '[1, −1] kN', 'n m', 'middle') + T(312, 260, `× ${F.sup.small} µm/kN`, 'n b', 'middle'), 1, 1)
  + G(T(220, 28, 'eigenvectors', 'n b', 'middle'), 3, 3));
/* the Do before the model opens: the question and the matrix, with no answer in it. The three places to choose from are only examples, none of them right */
P.place = svg(440, 284, `The end of a shaft. A sensor can stand at any angle round it, from 0 degrees, straight across, to 90 degrees, straight down. Which angle is best? Beside it, the support’s matrix: ${F.A.DO[0]}, ${F.A.DO[1]} in the top row and ${F.A.DO[2]}, ${F.A.DO[3]} in the second row, in micrometres for each kilonewton.`,
  L(96, 110, 250, 110) + L(96, 110, 96, 262) + `<circle cx="96" cy="110" r="30" class="box"/><circle cx="96" cy="110" r="5" class="ink"/>` + [10, 45, 80].map(d => { const [x, y] = F.dir(d); return `<g transform="translate(${r1(96 + 112 * x)} ${r1(110 + 112 * y)}) rotate(${d})"><rect x="-13" y="-8" width="26" height="16" rx="3" class="box"/></g>` + T(96 + 142 * x, 116 + 142 * y, '?', 'n b', 'middle'); }).join('')
  + T(258, 104, '0°', 'k') + T(86, 262, '90°', 'k', 'end') + T(8, 40, 'one sensor: which angle?', 'n b') + table(312, 96, F.A.DO) + T(369, 80, 'matrix', 'k', 'middle') + T(369, 216, 'µm/kN', 'k', 'middle'));
})();
/* the Do: the push turned to angle d (from straight across, towards straight down) on the design task's support, and the movement it gives.
   1 kN = 56 px, 1 µm = 20 px. The movement is a wide open arrow and the push a thin solid one on top, so both show on one line */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, svg, f, r1 } = P, cx = 170, cy = 142, kp = 56, km = 20;
const open = (x, y, [dx, dy]) => { const n = Math.hypot(dx, dy), h = 17, p = (u, v) => `${r1(x + (dx * u - dy * v) / n)} ${r1(y + (dy * u + dx * v) / n)}`; return `<path d="M${p(0, -7)}L${p(n - h, -7)}L${p(n - h, -14)}L${p(n, 0)}L${p(n - h, 14)}L${p(n - h, 7)}L${p(0, 7)}Z" class="cv"/>`; };
const ring = (fn, n = 72) => Array.from({ length: n }, (_, i) => { const [x, y] = fn(i * 360 / n); return `${i ? 'L' : 'M'}${r1(cx + x)} ${r1(cy + y)}`; }).join('') + 'Z';
P.sweep = d => { const { push, m, size, turn } = F.move(d), s = f(size, 2);
  return svg(440, 284, `The push points ${f(d)} degrees from straight across, towards down. The shaft moves ${s} micrometres for each kilonewton, ${f(Math.abs(turn), 1)} degrees away from the push.`,
    `${L(cx - 150, cy, cx + 150, cy)}${L(cx, cy - 104, cx, cy + 104)}<path d="${ring(a => F.dir(a).map(v => v * kp))}" class="ax"/><path d="${ring(a => F.move(a).m.map(v => v * km))}" class="cv"/>`
    + `<g class="f3-move">${open(cx, cy, m.map(v => v * km))}</g><g class="f3-push">${A(cx, cy, push.map(v => v * kp), 'v')}</g>` + T(334, 60, 'push', 'n b') + A(334, 80, [66, 0], 'v') + T(334, 120, 'movement', 'k') + open(334, 142, [66, 0]) + T(334, 216, s, 'n b') + T(334, 244, 'µm / kN', 'k')); };
})();
