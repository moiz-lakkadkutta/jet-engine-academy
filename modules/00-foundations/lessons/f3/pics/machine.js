/* f3 pictures · the machine: the support as a table of two rows, the push turned round its circle, the two directions. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f, r1 } = P, S = F.A.SUP;
/* g: that much wider, for longer numbers */
const table = (x, y, m, g = 0) => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 104 + g} ${y}H${x + 114 + g}V${y + 92}H${x + 104 + g}" class="cv"/>${T(x + 34, y + 36, m[0], 'n b', 'middle')}${T(x + 82 + g, y + 36, m[1], 'n b', 'middle')}${T(x + 34, y + 78, m[2], 'n b', 'middle')}${T(x + 82 + g, y + 78, m[3], 'n b', 'middle')}`;
/* c: pu, a push goes in; mv, a movement comes out */
const col = (x, y, v, c = '') => `<path d="M${x + 10} ${y}H${x}V${y + 92}H${x + 10}M${x + 46} ${y}H${x + 56}V${y + 92}H${x + 46}" class="cv ${c}"/>${T(x + 28, y + 36, v[0], 'n b', 'middle')}${T(x + 28, y + 78, v[1], 'n b', 'middle')}`;
P.table = svg(440, 190, `The support as a table. The across gauge has the row ${S[0]}, ${S[1]}; the down gauge has the row ${S[2]}, ${S[3]}. A push of 0 across and ${F.A.PUSH} down gives ${F.down[0]} across and ${F.down[1]} down. The ${S[1]} in the top row would be zero with two equal struts.`,
  G(T(8, 94, 'across', 'k') + T(8, 136, 'down', 'k') + table(84, 58, S) + T(141, 176, 'µm/kN', 'k', 'middle'), 1, 2) + G(A(106, 34, [26, 0], 'w2') + A(166, 20, [0, 26], 'w2') + col(214, 58, [0, F.A.PUSH], 'pu') + T(242, 40, 'push', 'k', 'middle') + T(242, 176, 'kN', 'k', 'middle'), 3, 3)
  + G(T(296, 110, '=', 'n b', 'middle') + col(320, 58, F.down, 'mv') + T(348, 40, 'moves', 'k', 'middle') + T(348, 176, 'µm', 'k', 'middle'), 4, 4) + G(`<circle cx="166" cy="88" r="18" class="ax"/>`, 5, 5));
P.mix = svg(440, 210, `The same table with a push of ${F.A.MIX[0]} across and ${F.A.MIX[1]} down. What does the down gauge read?`,
  G(table(30, 50, S) + T(87, 170, 'µm/kN', 'k', 'middle') + col(160, 50, F.A.MIX, 'pu') + T(188, 32, 'push', 'k', 'middle') + T(188, 170, 'kN', 'k', 'middle') + T(298, 170, 'µm', 'k', 'middle'), 0, 0) + G(T(244, 102, '=', 'n b', 'middle') + col(270, 50, [F.mix[0], ''], 'mv') + T(340, 86, 'across', 'k') + T(340, 128, 'down', 'k') + now(T(298, 128, '?', 'n b', 'middle')) + done(T(298, 128, F.mix[1], 'n b', 'middle')), 0, 1),
  { done: `The down gauge reads ${F.mix[1]} micrometres.` });
/* the push's circle and the movement's ellipse. 1 kN = 40 px, 1 µm = 17 px */
const cx = 180, cy = 142, kp = 40, km = 17, pair = d => { const p = F.dir(d), m = F.mul(S, p); return [p.map(v => v * kp), m.map(v => v * km)]; };
const shape = (fn, n = 72) => Array.from({ length: n }, (_, i) => { const [x, y] = fn(i * 360 / n); return `${i ? 'L' : 'M'}${r1(cx + x)} ${r1(cy + y)}`; }).join('') + 'Z';
const both = d => { const [p, m] = pair(d); return A(cx, cy, m, 'w2 mv') + A(cx, cy, p, 'v2 pu'); };
/* the push goes round once and a little, from straight down to the 45° line, and the movement follows on its ellipse: the movement is an open arrow whose shaft
   stretches and whose head slides, so its head keeps its shape. At rest, and with reduced motion, both arrows lie on the 45° line. The turn starts with the first
   sentence; the movement joins at the second */
const T0 = 90, T1 = 405, SEC = 8.5, REST = pair(45), RL = F.size(REST[1]), HEAD = 15, FR = Array.from({ length: 22 }, (_, i) => T0 + 15 * i), long = d => F.size(pair(d)[1]), way = d => { const a = F.angle(pair(d)[1]); return a + 360 * Math.round((d - a) / 360); };
const slow = u => u < .75 ? u / .875 : 1 - (1 - u) ** 2 / .25 * .142857, back = q => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (slow(m) < q) a = m; else b = m; } return a; };   /* an even turn that slows down in its last quarter */
const frames = (name, v) => `@keyframes ${name}{${FR.map(d => `${r1(100 * back((d - T0) / (T1 - T0)))}%{transform:${v(d)}}`).join('')}}`, spin = (c, name) => `svg.f3p .t0.at~* ${c},svg.f3p .t0.at ${c}{animation:${name} ${SEC}s linear both}`;
const TCSS = `svg.f3p .dim{opacity:.55}svg.f3p :is(.tp,.tm){transform-origin:${cx}px ${cy}px}svg.f3p .tp{transform:rotate(45deg)}svg.f3p .tm{transform:rotate(${r1(way(45))}deg)}svg.f3p .tr{transform-origin:${cx}px ${cy}px;transform:scaleX(1)}svg.f3p .tr path{vector-effect:non-scaling-stroke}svg.f3p .th{transform:translateX(0)}`
  + `@media (prefers-reduced-motion:no-preference){${spin('.tp', 'f3tp')}${spin('.tm', 'f3tm')}${spin('.tr', 'f3tr')}${spin('.th', 'f3th')}}` + frames('f3tp', d => `rotate(${d}deg)`) + frames('f3tm', d => `rotate(${r1(way(d))}deg)`) + frames('f3tr', d => `scaleX(${((long(d) - HEAD) / (RL - HEAD)).toFixed(3)})`) + frames('f3th', d => `translateX(${r1(long(d) - RL)}px)`);
const PUSH = `<g class="tp">${A(cx, cy, [kp, 0], 'v pu')}</g>`, MOVE = `<g class="tm"><g class="tr"><path d="M${r1(cx + RL - HEAD)} ${cy - 6}H${cx}V${cy + 6}H${r1(cx + RL - HEAD)}" class="cv mv"/></g><g class="th"><path d="M${r1(cx + RL - HEAD)} ${cy - 6}V${cy - 12}L${r1(cx + RL)} ${cy}L${r1(cx + RL - HEAD)} ${cy + 12}V${cy + 6}" class="cv mv"/></g></g>`;
P.turn = svg(440, 284, 'The push turns round a circle, always the same size. The movement traces an ellipse. Mostly the two arrows point different ways; along two lines, at 45 degrees each way, they point the same way. The ellipse is longest along one of these lines.',
  `<g data-at="0" data-hi="0" class="t0"><path d="${shape(d => pair(d)[0])}" class="ax pu"/>${L(64, 186, 140, 153, 'ax')}${T(8, 194, 'push:', 'n')}${T(8, 220, 'circle', 'n')}</g>` + G(`<path d="${shape(d => pair(d)[1])}" class="cv mv"/>` + L(296, 62, 234, 122, 'ax') + T(300, 30, 'movement:', 'n') + T(300, 56, 'ellipse', 'n') + `<g class="dim">${both(90)}</g>` + MOVE, 1, 1) + G(L(cx - 92, cy - 92, cx + 118, cy + 118) + L(cx - 62, cy + 62, cx + 62, cy - 62) + T(310, 262, 'same way', 'n b'), 2, 2) + `<g data-hi="3">${PUSH}</g>`, { css: TCSS });
P.ones = svg(440, 212, 'A table with a on both corners of one diagonal and b on the other two, times the push 1, 1. What is each part? Here a is 5 and b is 2 micrometres for each kilonewton.',
  G(table(40, 50, ['a', 'b', 'b', 'a']) + col(170, 50, [1, 1], 'pu') + T(198, 32, 'push', 'k', 'middle') + T(198, 170, 'kN', 'k', 'middle'), 0, 0) + G(T(20, 200, `a = ${S[0]} µm/kN, b = ${S[1]} µm/kN`, 'n'), 1, 1) + G(T(252, 102, '=', 'n b', 'middle') + `<path d="M284 50H274V142H284M374 50H384V142H374" class="cv mv"/>` + now(T(329, 86, '?', 'n b', 'middle') + T(329, 128, '?', 'n b', 'middle')) + done(T(329, 86, 'a + b', 'n b', 'middle') + T(329, 128, 'a + b', 'n b', 'middle')), 0, 2),
  { done: 'Each part is a plus b, so the push 1, 1 keeps its direction and comes out a plus b times as large.' });
/* the test: movement ÷ push, part by part. Before the answer, the movement and the factors are the learner's to find */
const q2 = v => f(v, Number.isInteger(+v.toFixed(6)) ? 0 : 1), TS = F.A.TEST, TO = F.test.out, TK = F.test.k;
P.test = svg(440, 256, `The table times the push ${TS[0]}, ${TS[1]}. Divide each part of the movement by the same part of the push. What are the two factors?`,
  G(table(30, 50, S) + T(87, 170, 'µm/kN', 'k', 'middle'), 0, 0) + G(col(160, 50, TS, 'pu') + T(188, 32, 'push', 'k', 'middle') + T(188, 170, 'kN', 'k', 'middle'), 0, 1) + G(T(244, 102, '=', 'n b', 'middle') + `<path d="M280 50H270V142H280M362 50H372V142H362" class="cv mv"/>` + T(321, 32, 'movement', 'k', 'middle') + now(T(321, 86, '? µm', 'n b', 'middle') + T(321, 128, '? µm', 'n b', 'middle')) + done(T(321, 86, `${TO[0]} µm`, 'n b', 'middle') + T(321, 128, `${TO[1]} µm`, 'n b', 'middle')), 0, 1)
  + G(now(T(30, 212, 'across ÷ across = ?', 'n') + T(30, 244, 'down ÷ down = ?', 'n')) + done(T(30, 212, `across: ${TO[0]} ÷ ${TS[0]} = ${q2(TK[0])}`, 'n b') + T(30, 244, `down: ${TO[1]} ÷ ${TS[1]} = ${q2(TK[1])}`, 'n b')), 2, 2),
  { done: `The movement is ${TO[0]} across and ${TO[1]} down. The factors are ${q2(TK[0])} and ${q2(TK[1])}, so the push is turned.` });
/* the push and the movement it gives, side by side on parallel lines: 1 kN = 36 px, 1 µm = 18 px */
P.names = svg(440, 262, `The push 1, 1 is not turned. The movement points the same way, and is ${F.sup.big} micrometres for each kilonewton. The direction is an eigenvector, and the factor is its eigenvalue.`,
  G(A(84, 26, [36, 36], 'v pu') + T(136, 44, 'push [1, 1] kN', 'n') + A(58, 40, F.mul(S, [1, 1]).map(v => 18 * v), 'w mv') + T(198, 150, `moves [${F.mul(S, [1, 1]).join(', ')}] µm`, 'k'), 0, 0) + G(T(170, 98, `× ${F.sup.big} µm/kN`, 'n b'), 1, 1) + G(T(60, 218, 'direction: eigenvector', 'n b'), 2, 2) + G(T(60, 250, 'factor: eigenvalue', 'n b'), 3, 3));
P.second = svg(440, 270, `Two directions at right angles. Along 1, 1 the factor is ${F.sup.big}. Along 1, minus 1 it is ${F.sup.small}. The matrix is symmetric: the ${S[1]} appears twice.`,
  G(A(120, 140, [84, 84], 'w') + A(120, 140, [84, -84]) + `<path d="M134 154L148 140L134 126" class="ax"/>` + T(216, 236, `[1, 1]: × ${F.sup.big}`, 'n'), 0, 0) + G(T(216, 52, `[1, −1]: × ${F.sup.small}`, 'n b'), 1, 1)
  + G(table(300, 92, S) + `<circle cx="382" cy="122" r="19" class="ax"/><circle cx="334" cy="164" r="19" class="ax"/>`, 2, 2));
/* the search: one row for each s tried, the bigger factor in bold */
const FD = F.A.FIND, row = (y, { s, k }) => T(192, y, s, 'n m', 'middle') + T(272, y, q2(k[0]), k[0] >= k[1] ? 'n b' : 'n', 'middle') + T(372, y, q2(k[1]), k[1] >= k[0] ? 'n b' : 'n', 'middle');
/* on a phone of 360x640 every label is 14 px and the picture small: rows closer than 40 slip apart (test/phones.mjs) */
const ROW = [118, 162, 206], head = T(192, 74, 's', 'k', 'middle') + T(272, 74, 'across', 'k', 'middle') + T(372, 74, 'down', 'k', 'middle') + L(160, 86, 420, 86, 'ax'), sup2 = table(14, 76, FD) + T(71, 200, 'µm/kN', 'k', 'middle'), pushS = T(14, 32, 'push [1, s] kN', 'n b') + T(322, 32, 'factors', 'k', 'middle');
const s0 = F.find[0].s, sum1 = `${FD[0]} + ${FD[1]} × ${s0} = ${q2(F.find[0].k[0])}`, sum2 = `(${FD[2]} + ${FD[3]} × ${s0}) ÷ ${s0} = ${q2(F.find[0].k[1])}`;
P.search1 = svg(440, 280, `Another support, with ${FD[0]}, ${FD[1]} in the top row and ${FD[2]}, ${FD[3]} in the second row. The push is 1 across and s down. With s equal to ${s0} the factor across is ${sum1}, and the factor down is ${sum2}.`,
  G(sup2, 0, 0) + G(pushS + head, 1, 1) + G(T(14, 242, `across: ${sum1}`, 'n') + T(14, 272, `down: ${sum2}`, 'n') + row(ROW[0], F.find[0]), 2, 2));
/* the last row is the answer. It has its place from the start (hidden, not left out), so the picture does not jump when it comes */
P.search2 = svg(440, 220, `The same support. With s equal to ${F.find[0].s} the factors are ${q2(F.find[0].k[0])} across and ${q2(F.find[0].k[1])} down. With s equal to ${F.find[1].s} they are ${q2(F.find[1].k[0])} and ${q2(F.find[1].k[1])}. Which s comes next?`,
  G(sup2 + pushS + head + row(ROW[0], F.find[0]), 0, 0) + G(row(ROW[1], F.find[1]), 3, 3) + done(row(ROW[2], F.find[2])),
  { css: 'svg.f3p .q1{display:inline;visibility:hidden}', done: `With s equal to ${F.find[2].s} both factors are ${q2(F.find[2].k[0])}, so the push 1, ${F.find[2].s} is not turned.` });
/* a problem's own picture. m, p, u: a matrix and the arrow that goes in. a: arrows as [angle turning down, length, label, second?]; v: the
   same by their parts; ref: a dashed line straight across, named; angs: [to this angle, text, from (0)]. Two arrows named by their parts are to be
   added: they stand nose to tail, as in Watch step 4. Never a value the learner must find */
const neg = x => String(typeof x === 'number' ? +x.toFixed(3) : x).replace('-', '−');
/* the picture in words: which way each arrow points, as the picture shows it; an angle that is a letter in the problem gets no number */
const towards = (d, ref, letters) => { const n = Math.round(Math.abs(d)); if (n === 0) return 'straight across'; if (n === 90) return d > 0 ? 'straight down' : 'straight up'; return `${letters ? '' : n + ' degrees '}${d > 0 ? 'below' : 'above'} ${ref && ref[0] !== 'straight across' ? `the dashed line, ${ref[0]}` : 'straight across'}`; };
const added = ([[a, b, s], [c, d, t]]) => { const pts = [[0, 0], [a, b], [a + c, b + d]], lo = k => Math.min(...pts.map(q => q[k])), span = k => Math.max(...pts.map(q => q[k])) - lo(k), z = Math.min(230 / (span(0) || 1), 214 / (span(1) || 1));
  const side = a * d - b * c >= 0 ? 1 : -1;   /* the bend lies up and to the right of the total (1), or down and to the left (-1) */
  const ox = side > 0 ? 40 : 160, at = q => [ox + (q[0] - lo(0)) * z, 40 + (q[1] - lo(1)) * z], [O, M, N] = pts.map(at), D = [N[0] - O[0], N[1] - O[1]], bend = Math.abs(D[0] * (M[1] - O[1]) - D[1] * (M[0] - O[0])) / Math.hypot(...D);
  const beside = (p, q, k, w) => { const x = q[0] - p[0], y = q[1] - p[1], n = Math.hypot(x, y); return [(p[0] + q[0]) / 2 + k * w * y / n, (p[1] + q[1]) / 2 - k * w * x / n + 6]; }, L1 = beside(O, M, side, 16), L2 = beside(M, N, side, 16), LT = beside(O, N, -side, 16), e = side > 0 ? '' : 'end';
  if (Math.abs(L1[1] - L2[1]) < 34) { const m = (L1[1] + L2[1]) / 2, up = L1[1] <= L2[1] ? 1 : -1; L1[1] = m - 17 * up; L2[1] = m + 17 * up; }
  return svg(440, 284, `Two forces, nose to tail: ${s}, then ${t}.${bend > 16 ? ' A dashed arrow from the start to the end is their total.' : ''}`,
    (bend > 16 ? A(...O, D, 'gh') + T(...LT, 'total', 'k', side > 0 ? 'end' : '') : '') + A(...O, [M[0] - O[0], M[1] - O[1]]) + A(...M, [N[0] - M[0], N[1] - M[1]]) + T(...L1, s, 'n b', e) + T(...L2, t, 'n b', e)); };
P.problem = ({ m, p, u = 'kN', a = [], v, ref, angs = [] }) => {
  if (m) { const w = u === 'mm' ? 'corner' : 'push', M = m.map(neg), I = p.map(neg), g = M.some(x => x.length > 3) ? 16 : 0; return svg(440, 210, `The matrix has ${M[0]}, ${M[1]} in the top row and ${M[2]}, ${M[3]} in the second row. The ${w} beside it is ${I[0]} across and ${I[1]} down.`, table(60 - g, 56, M, g) + `${T(117 - g / 2, 178, u === 'mm' ? 'matrix' : 'µm/kN', 'k', 'middle')}<path d="M226 56H216V148H226M300 56H310V148H300" class="cv pu"/>${T(263, 92, I[0], 'n b', 'middle')}${T(263, 134, I[1], 'n b', 'middle')}${T(263, 178, u, 'k', 'middle')}${T(263, 40, w, 'k', 'middle')}${T(328, 92, 'across', 'k')}${T(328, 134, 'down', 'k')}`); }
  if (v && v.length === 2 && v.every(x => /^\[/.test(x[2]) && !x[3])) return added(v);
  const W = (v ? v.map(([x, y, t, c]) => [Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y), t, c]) : a), top = Math.max(...W.map(x => x[1])), R = 150, len = l => Math.max(46, R * l / top), ox = W.some(x => x[0] > 80 && !x[3]) ? 168 : ref && ref[0].length > 8 ? 60 : 90, up = W.some(x => x[0] < 0), dn = W.some(x => x[0] > 0), oy = up ? dn ? 142 : 210 : 60;
  let out = ref ? L(ox, oy, ox + 210, oy) + T(ox + 218, oy + 6, ref[0], 'k') : '';
  /* a second arrow on the line of another one stands 26 px beside it */
  const put = W.map(([d, l, t, c], i) => { const e = F.dir(d), q = e.map(x => x * len(l)), o = c && W.some((w, k) => k !== i && Math.abs(w[0] - d) < 4) ? [26 * e[1] + 14 * e[0], -26 * e[0] + 14 * e[1]] : [0, 0]; out += A(ox + o[0], oy + o[1], q, c ? 'w' : 'v'); return { t, d, c, x: ox + o[0] + q[0], y: oy + o[1] + q[1] }; });
  /* a label stands beyond its arrow's tip; two that would touch move apart */
  const lab = put.map(q => { const flat = Math.abs(q.d) < 12; if (flat && !ref && !q.c && ox === 168) return { ...q, x: ox, y: oy - 16, e: '' }; if (flat && ref) return { ...q, x: (ox + q.x) / 2, y: q.y - 18, e: 'middle' }; return { ...q, x: q.x + (q.d > 80 ? q.c ? 14 : -10 : 14), y: q.y + (flat ? (ref ? -14 : 6) : q.d > 80 ? q.c ? -6 : 6 : q.d < 0 ? -4 : 16), e: q.d > 80 && !q.c ? 'end' : '' }; }).sort((x, y) => x.y - y.y);
  for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 36 && lab[i].e === lab[i - 1].e) lab[i].y = lab[i - 1].y + 36;
  out += lab.map(q => T(q.x, q.y, q.t, q.c ? 'k' : 'n b', q.e)).join('');
  out += angs.map(([d, t, from = 0]) => { const r = Math.min(58, Math.min(...W.map(x => len(x[1]))) - 10), [x0, y0] = F.dir(from), [x1, y1] = F.dir(d), h = (d + from) / 2, [x, y] = F.dir(h), far = Math.abs(d - from) > 34 && W.every(x => len(x[1]) > 115) ? 90 : 0;   /* beside a short arrow the number stands left of the corner */ return `<path d="M${r1(ox + r * x0)} ${r1(oy + r * y0)}A${r} ${r} 0 0 ${d > from ? 1 : 0} ${r1(ox + r * x1)} ${r1(oy + r * y1)}" class="ax"/>` + (far ? T(ox + far * x, oy + far * y + 6, t, 'n', 'middle') : T(ox - 12, oy + (d < 0 ? -10 : 24), t, 'n', 'end')); }).join('');
  return svg(440, 284, `The arrows in this problem: ${W.map(x => `${x[2]}, ${towards(x[0], ref, angs.some(g => !/\d/.test(g[1])))}`).join('; ')}.`, out); };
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
const open = (x, y, [dx, dy]) => { const n = Math.hypot(dx, dy), h = 17, p = (u, v) => `${r1(x + (dx * u - dy * v) / n)} ${r1(y + (dy * u + dx * v) / n)}`; return `<path d="M${p(0, -7)}L${p(n - h, -7)}L${p(n - h, -14)}L${p(n, 0)}L${p(n - h, 14)}L${p(n - h, 7)}L${p(0, 7)}Z" class="cv mv"/>`; };
const ring = (fn, n = 72) => Array.from({ length: n }, (_, i) => { const [x, y] = fn(i * 360 / n); return `${i ? 'L' : 'M'}${r1(cx + x)} ${r1(cy + y)}`; }).join('') + 'Z';
P.sweep = d => { const { push, m, size, turn } = F.move(d), s = f(size, 2);
  return svg(440, 284, `The push points ${f(d)} degrees from straight across, towards down. The shaft moves ${s} micrometres for each kilonewton, ${f(Math.abs(turn), 1)} degrees away from the push.`,
    `${L(cx - 150, cy, cx + 150, cy)}${L(cx, cy - 104, cx, cy + 104)}<path d="${ring(a => F.dir(a).map(v => v * kp))}" class="ax pu"/><path d="${ring(a => F.move(a).m.map(v => v * km))}" class="cv mv"/>`
    + `<g class="f3-move">${open(cx, cy, m.map(v => v * km))}</g><g class="f3-push">${A(cx, cy, push.map(v => v * kp), 'v pu')}</g>` + T(334, 60, 'push', 'n b') + L(334, 80, 400, 80, 'v pu') + T(334, 120, 'movement', 'k') + `<rect x="334" y="135" width="66" height="14" class="cv mv"/>` + T(334, 216, s, 'n b') + T(334, 244, 'µm / kN', 'k')); };
})();
