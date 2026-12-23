/* f3 pictures · the machine: the support as a table of two rows, the push turned round its circle, the two directions. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f, r1 } = P, S = F.A.SUP;
const table = (x, y, m) => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 104} ${y}H${x + 114}V${y + 92}H${x + 104}" class="cv"/>${T(x + 34, y + 36, m[0], 'n b', 'middle')}${T(x + 82, y + 36, m[1], 'n b', 'middle')}${T(x + 34, y + 78, m[2], 'n b', 'middle')}${T(x + 82, y + 78, m[3], 'n b', 'middle')}`;
const col = (x, y, v) => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 46} ${y}H${x + 56}V${y + 92}H${x + 46}" class="cv"/>${T(x + 28, y + 36, v[0], 'n b', 'middle')}${T(x + 28, y + 78, v[1], 'n b', 'middle')}`;
P.table = svg(440, 250, `The support as a table. The across gauge has the row ${S[0]}, ${S[1]}; the down gauge has the row ${S[2]}, ${S[3]}. A push of 0 across and ${F.A.PUSH} down gives ${F.down[0]} across and ${F.down[1]} down.`,
  G(T(8, 94, 'across', 'k') + T(8, 136, 'down', 'k') + table(84, 58, S) + T(141, 176, 'µm/kN', 'k', 'middle'), 1, 1) + G(A(106, 34, [26, 0], 'w2') + A(166, 20, [0, 26], 'w2') + T(141, 216, 'push across, push down', 'k', 'middle'), 2, 2)
  + G(col(214, 58, [0, F.A.PUSH]) + T(242, 40, 'push', 'k', 'middle') + T(242, 176, 'kN', 'k', 'middle'), 3, 3) + G(T(296, 110, '=', 'n b', 'middle') + col(320, 58, F.down) + T(348, 40, 'moves', 'k', 'middle') + T(348, 176, 'µm', 'k', 'middle'), 3, 3));
P.mix = svg(440, 210, `The same table with a push of ${F.A.MIX[0]} across and ${F.A.MIX[1]} down. What does the down gauge read?`,
  G(table(30, 50, S) + T(87, 170, 'µm/kN', 'k', 'middle') + col(160, 50, F.A.MIX) + T(188, 32, 'push', 'k', 'middle') + T(188, 170, 'kN', 'k', 'middle') + T(298, 170, 'µm', 'k', 'middle'), 0, 0) + G(T(244, 102, '=', 'n b', 'middle') + col(270, 50, [F.mix[0], '']) + T(340, 86, 'across', 'k') + T(340, 128, 'down', 'k') + now(T(298, 128, '?', 'n b', 'middle')) + done(T(298, 128, F.mix[1], 'n b', 'middle')), 0, 1),
  { done: `The down gauge reads ${F.mix[1]} micrometres.` });
/* the push's circle and the movement's ellipse. 1 kN = 40 px, 1 µm = 17 px */
const cx = 180, cy = 142, kp = 40, km = 17, pair = d => { const p = F.dir(d), m = F.mul(S, p); return [p.map(v => v * kp), m.map(v => v * km)]; };
const shape = (fn, n = 72) => Array.from({ length: n }, (_, i) => { const [x, y] = fn(i * 360 / n); return `${i ? 'L' : 'M'}${r1(cx + x)} ${r1(cy + y)}`; }).join('') + 'Z';
const both = d => { const [p, m] = pair(d); return A(cx, cy, m, 'w2') + A(cx, cy, p, 'v2'); };
P.turn = svg(440, 284, 'The push turns round a circle, always the same size. The movement traces an ellipse. Mostly the two arrows point different ways; along two lines, at 45 degrees each way, they point the same way.',
  G(`<path d="${shape(d => pair(d)[0])}" class="ax"/>` + L(64, 186, 140, 153, 'ax') + T(8, 194, 'push:', 'n') + T(8, 220, 'circle', 'n'), 0, 0) + G(`<path d="${shape(d => pair(d)[1])}" class="cv"/>` + L(296, 62, 234, 122, 'ax') + T(300, 30, 'movement:', 'n') + T(300, 56, 'ellipse', 'n') + both(90) + both(0), 1, 1) + G(L(cx - 92, cy - 92, cx + 118, cy + 118) + L(cx - 62, cy + 62, cx + 62, cy - 62) + T(310, 262, 'same way', 'n b'), 2, 2));
P.ones = svg(440, 212, 'A table with a on both corners of one diagonal and b on the other two, times the push 1, 1. What is each part? Here a is 5 and b is 2 micrometres for each kilonewton.',
  G(table(40, 50, ['a', 'b', 'b', 'a']) + col(170, 50, [1, 1]) + T(198, 32, 'push', 'k', 'middle') + T(198, 170, 'kN', 'k', 'middle'), 0, 0) + G(T(20, 200, `a = ${S[0]} µm/kN, b = ${S[1]} µm/kN`, 'n'), 1, 1) + G(T(252, 102, '=', 'n b', 'middle') + `<path d="M284 50H274V142H284M374 50H384V142H374" class="cv"/>` + now(T(329, 86, '?', 'n b', 'middle') + T(329, 128, '?', 'n b', 'middle')) + done(T(329, 86, 'a + b', 'n b', 'middle') + T(329, 128, 'a + b', 'n b', 'middle')), 0, 2),
  { done: 'Each part is a plus b, so the push 1, 1 comes out as itself, a plus b times.' });
/* the test: movement ÷ push, part by part. Before the answer, the movement and the factors are the learner's to find */
const q2 = v => f(v, Number.isInteger(+v.toFixed(6)) ? 0 : 1), TS = F.A.TEST, TO = F.test.out, TK = F.test.k;
P.test = svg(440, 256, `The table times the push ${TS[0]}, ${TS[1]}. Divide each part of the movement by the same part of the push. What are the two factors?`,
  G(table(30, 50, S) + T(87, 170, 'µm/kN', 'k', 'middle'), 0, 0) + G(col(160, 50, TS) + T(188, 32, 'push', 'k', 'middle') + T(188, 170, 'kN', 'k', 'middle'), 0, 1) + G(T(244, 102, '=', 'n b', 'middle') + `<path d="M280 50H270V142H280M362 50H372V142H362" class="cv"/>` + T(321, 32, 'movement', 'k', 'middle') + now(T(321, 86, '? µm', 'n b', 'middle') + T(321, 128, '? µm', 'n b', 'middle')) + done(T(321, 86, `${TO[0]} µm`, 'n b', 'middle') + T(321, 128, `${TO[1]} µm`, 'n b', 'middle')), 0, 1)
  + G(now(T(30, 212, 'across ÷ across = ?', 'n') + T(30, 244, 'down ÷ down = ?', 'n')) + done(T(30, 212, `across: ${TO[0]} ÷ ${TS[0]} = ${q2(TK[0])}`, 'n b') + T(30, 244, `down: ${TO[1]} ÷ ${TS[1]} = ${q2(TK[1])}`, 'n b')), 2, 2),
  { done: `The movement is ${TO[0]} across and ${TO[1]} down. The factors are ${q2(TK[0])} and ${q2(TK[1])}, so the push is turned.` });
P.names = svg(440, 262, `The push 1, 1 is not turned. It comes out ${F.sup.big} times as large. The direction is an eigenvector, and the factor is its eigenvalue.`,
  G(A(60, 40, [150, 150]) + T(230, 60, '[1, 1] kN', 'n m'), 0, 0) + G(T(230, 100, `× ${F.sup.big} µm/kN`, 'n b'), 1, 1) + G(T(60, 226, 'direction: eigenvector', 'n b'), 2, 2) + G(T(60, 254, 'factor: eigenvalue', 'n b'), 3, 3));
P.second = svg(440, 270, `Two directions at right angles. Along 1, 1 the factor is ${F.sup.big}. Along 1, minus 1 it is ${F.sup.small}. The matrix is symmetric: the ${S[1]} appears twice.`,
  G(A(120, 140, [84, 84], 'w') + A(120, 140, [84, -84]) + `<path d="M134 154L148 140L134 126" class="ax"/>` + T(216, 236, `[1, 1]: × ${F.sup.big}`, 'n'), 0, 0) + G(T(216, 52, `[1, −1]: × ${F.sup.small}`, 'n b'), 1, 1)
  + G(table(300, 92, S) + `<circle cx="382" cy="122" r="19" class="ax"/><circle cx="334" cy="164" r="19" class="ax"/>`, 2, 2));
/* the search: one row for each s tried, the bigger factor in bold */
const FD = F.A.FIND, row = (y, { s, k }) => T(192, y, s, 'n m', 'middle') + T(272, y, q2(k[0]), k[0] >= k[1] ? 'n b' : 'n', 'middle') + T(372, y, q2(k[1]), k[1] >= k[0] ? 'n b' : 'n', 'middle');
/* on a phone of 360x640 every label is 14 px and the picture small: rows closer than 40 slip apart (test/phones.mjs) */
const ROW = [118, 162, 206], head = T(192, 74, 's', 'k', 'middle') + T(272, 74, 'across', 'k', 'middle') + T(372, 74, 'down', 'k', 'middle') + L(160, 86, 420, 86, 'ax'), sup2 = table(14, 76, FD) + T(71, 200, 'µm/kN', 'k', 'middle'), pushS = T(14, 32, 'push [1, s] kN', 'n b') + T(322, 32, 'factors', 'k', 'middle');
P.search1 = svg(440, 220, `Another support, with the rows ${FD[0]}, ${FD[1]} and ${FD[2]}, ${FD[3]}. The push is 1 across and s down. With s equal to 1 the factors are ${q2(F.find[0].k[0])} across and ${q2(F.find[0].k[1])} down.`,
  G(sup2, 0, 0) + G(pushS + head, 1, 1) + G(row(ROW[0], F.find[0]), 2, 2));
P.search2 = svg(440, 220, `The same support. With s equal to ${F.find[1].s} the factors are ${q2(F.find[1].k[0])} and ${q2(F.find[1].k[1])}. With s equal to ${F.find[2].s} both are ${q2(F.find[2].k[0])}.`,
  G(sup2 + pushS + head + row(ROW[0], F.find[0]), 0, 0) + G(row(ROW[1], F.find[1]), 1, 1) + G(row(ROW[2], F.find[2]), 3, 3));
/* a problem's own picture. m, p, u: a matrix and the arrow that goes in. a: arrows as [angle turning down, length, label, second?]; v: the
   same by their parts; ref: a dashed line straight across, named; angs: [to this angle, text, from (0)]. Never a value the learner must find */
P.problem = ({ m, p, u = 'kN', a = [], v, ref, angs = [] }) => { const neg = x => String(typeof x === 'number' ? +x.toFixed(3) : x).replace('-', '−');
  if (m) return svg(440, 210, `The matrix ${m.join(', ')}, and the ${u === 'mm' ? 'corner' : 'push'} ${p.map(neg).join(', ')} beside it.`, table(60, 56, m.map(neg)) + `${T(117, 178, u === 'mm' ? 'matrix' : 'µm/kN', 'k', 'middle')}<path d="M226 56H216V148H226M300 56H310V148H300" class="cv"/>${T(263, 92, neg(p[0]), 'n b', 'middle')}${T(263, 134, neg(p[1]), 'n b', 'middle')}${T(263, 178, u, 'k', 'middle')}${T(263, 40, u === 'mm' ? 'corner' : 'push', 'k', 'middle')}${T(328, 92, 'across', 'k')}${T(328, 134, 'down', 'k')}`);
  const W = (v ? v.map(([x, y, t, c]) => [Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y), t, c]) : a), top = Math.max(...W.map(x => x[1])), R = 150, len = l => Math.max(46, R * l / top), ox = 90, up = W.some(x => x[0] < 0), dn = W.some(x => x[0] > 0), oy = up ? dn ? 142 : 210 : 60;
  let out = ref ? L(ox, oy, ox + 210, oy) + T(ox + 218, oy + 6, ref[0], 'k') : '';
  const put = W.map(([d, l, t, c]) => { const q = F.dir(d).map(x => x * len(l)); out += A(ox, oy, q, c ? 'w' : 'v'); return { t, d, c, x: ox + q[0], y: oy + q[1] }; });
  /* a label stands beyond its arrow's tip; two that would touch move apart */
  const lab = put.map(q => { const flat = Math.abs(q.d) < 12; if (flat && ref) return { ...q, x: (ox + q.x) / 2, y: q.y - 18, e: 'middle' }; return { ...q, x: q.x + (q.d > 80 ? q.c ? 14 : -10 : 14), y: q.y + (flat ? (ref ? -14 : 6) : q.d > 80 ? q.c ? -6 : 6 : q.d < 0 ? -4 : 16), e: q.d > 80 && !q.c ? 'end' : '' }; }).sort((x, y) => x.y - y.y);
  for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 36 && lab[i].e === lab[i - 1].e) lab[i].y = lab[i - 1].y + 36;
  out += lab.map(q => T(q.x, q.y, q.t, q.c ? 'k' : 'n b', q.e)).join('');
  out += angs.map(([d, t, from = 0]) => { const r = 58, [x0, y0] = F.dir(from), [x1, y1] = F.dir(d), h = (d + from) / 2, [x, y] = F.dir(h), far = Math.abs(d - from) > 34 && W.every(x => len(x[1]) > 115) ? 82 : 0;   /* beside a short arrow the number stands left of the corner */ return `<path d="M${r1(ox + r * x0)} ${r1(oy + r * y0)}A${r} ${r} 0 0 ${d > from ? 1 : 0} ${r1(ox + r * x1)} ${r1(oy + r * y1)}" class="ax"/>` + (far ? T(ox + far * x, oy + far * y + 6, t, 'n', 'middle') : T(ox - 12, oy + (d < 0 ? -10 : 24), t, 'n', 'end')); }).join('');
  return svg(440, 284, `The arrows in this problem: ${W.map(x => x[2]).join('; ')}.`, out); };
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
    + `<g class="f3-move">${open(cx, cy, m.map(v => v * km))}</g><g class="f3-push">${A(cx, cy, push.map(v => v * kp), 'v')}</g>` + T(334, 60, 'push', 'n b') + L(334, 80, 400, 80, 'v') + T(334, 120, 'movement', 'k') + `<rect x="334" y="135" width="66" height="14" class="cv"/>` + T(334, 216, s, 'n b') + T(334, 244, 'µm / kN', 'k')); };
})();
