/* m4 pictures · the Watch's maps: P.read (one speed, one line), P.day (today and the standard day), P.tie (choked nozzles and the working line), P.margin,
   P.power (more fuel, same speed), P.climb (where the point goes), P.rule and P.edge (the two ends of the speed line), P.reserve and P.close.
   Two frames: BIG shows the whole map; ZOOM the first 30 % thrust point, on the same curves (calc.js). */
(function () {
'use strict';
const M = window.M4, P = window.M4P, { txt, arr, cue, svg, f, q1, q0, map, mid, end, hot } = P, L = M.LO, T = M.TO, SL = M.speed(L), ST = M.speed(T), SM = M.speed(M.MID);
const BIG = [26, 60, 4, 24], ZOOM = [34.6, 39, 9, 14], b = map(BIG), z = map(ZOOM), H = 300, sg = v => M.surge(v);
const surgeB = b.path(sg, 27.5, 56), surgeZ = z.path(sg, 34.7, 38.9), lineZ = z.line(SL), pct = v => `${f(v * 100)} %`;
/* READ. 1: across. 2: up. 3: the curves, each one shaft speed. 4: close the exit, climb. 5: the end. 6: the surge line */
P.read = svg(640, H, 'A compressor map. Across: the corrected flow. Up: the pressure ratio. Three curves, one for each shaft speed, fall steeply to the right. Their upper ends join to the surge line. Above it, the air turns back.',
  `${b.axes}${cue(1, b.across('how much air flows'))}${cue(2, b.up())}
   ${cue(3, `<path d="${b.line(SL)}" class="ln"/><path d="${b.line(SM)}" class="ln"/><path d="${b.line(ST)}" class="ln"/>${txt(b.X(SL.wk) + 6, b.Y(6.2), 'slow shaft')}${txt(b.X(ST.wk) + 12, b.Y(8), 'fast')}`)}
   ${cue(4, `<path d="${b.line(SM, SM.we + .3, M.MID.wc + .5)}" class="edge"/>${b.dot(M.MID.wc + .5, SM.at(M.MID.wc + .5))}`)}
   ${cue(5, [SL, SM, ST].map(S => b.dot(S.we, S.pe, 'pt no', 7)).join(''))}
   ${cue(6, `<path d="${surgeB}" class="dash" style="stroke-width:3"/>${txt(b.X(43.5), b.Y(19.6), 'surge line', 'b', end)}`)}`);
/* DAY. The same compressor point, today and on the standard day. The flow on the standard day is the question */
{ const box = (x, t, a, c, d, cls) => `<rect x="${x}" y="54" width="250" height="172" rx="10" class="${cls}"/>${txt(x + 125, 36, t, 'b', mid)}${txt(x + 125, 102, a, '', mid)}${txt(x + 125, 142, c, '', mid)}${d}`;
  const said = `The air in front of the compressor today: ${f(L.T25, 1)} K, ${f(L.P25, 1)} kPa, ${f(L.W, 2)} kg/s. On the standard day: ${f(M.Tref, 2)} K and ${f(M.Pref, 3)} kPa.`;
  P.day = svg(640, 250, `${said} How much would flow there is the question.`, `${cue(0, box(24, 'measured here', `${f(L.T25, 1)} K`, `${f(L.P25, 1)} kPa`, txt(149, 194, `${f(L.W, 2)} kg/s`, 'b', mid), 'ln2'))}${cue(1, `${arr(284, 140, 354, 140)}${box(366, 'standard day', `${f(M.Tref, 2)} K`, `${f(M.Pref, 3)} kPa`, q0(txt(491, 198, '?', 'big', mid)) + q1(txt(491, 194, `${f(L.wc, 1)} kg/s`, 'b', mid)), 'ln2')}`)}`,
    { cls: 'fr ans', done: `${said} There, ${f(L.wc, 1)} kg/s would flow.` }); }
/* TIE. 0: the nozzles behind the burner, choked. 3: the points. 4: they join to the working line */
/* its words on a phone: a picture 120 px high, letters 14 px. So the notes stand 38 units apart, and the surge line is named at its end */
P.tie = svg(640, H, `The map with the surge line and, below it, the working line. It runs from 30 percent thrust, at a pressure ratio of ${f(L.PR)}, up to take-off, at ${f(T.PR, 1)}.`,
  `${b.axes}${b.across()}${b.up()}<path d="${surgeB}" class="dash" style="stroke-width:3"/>${txt(b.X(54), 30, 'surge line', '', end)}
   ${cue(2, `${txt(74, 72, 'T₄: gas at the turbine', 'k')}${txt(74, 110, 'T₂₅: air coming in', 'k')}`)}${cue(3, `${b.dot(L.wc, L.PR)}${b.dot(M.MID.wc, M.MID.PR)}${b.dot(T.wc, T.PR)}`)}${cue(4, `<path d="${b.path(M.work, 29, 56)}" class="ln"/>${txt(b.X(47.6), b.Y(12.4), 'working line', 'b')}${txt(b.X(L.wc) + 16, b.Y(L.PR) + 26, '30 % thrust')}${txt(b.X(T.wc) + 14, b.Y(T.PR) + 24, 'take-off')}`)}`, { cls: 'fr' });
/* MARGIN. 0: the gap. 1: the two pressure ratios at one flow */
{ const x = z.X(L.wc), said = `The map near 30 percent thrust. At the same corrected flow, the point works at a pressure ratio of ${f(L.PR, 2)} and the surge line stands at ${f(M.sLO, 2)}.`;
  P.margin = svg(640, H, `${said} The surge margin is the unknown.`, `${z.axes}${z.across()}${z.up()}<path d="${surgeZ}" class="dash" style="stroke-width:3"/>${txt(z.X(38.9), z.Y(sg(38.9)) + 58, 'surge line', '', end)}${z.dot(L.wc, L.PR)}
     ${cue(0, `<path d="M${x} ${z.Y(L.PR) - 12}V${z.Y(M.sLO) + 6}" class="edge"/>${q0(txt(x + 18, (z.Y(L.PR) + z.Y(M.sLO)) / 2 + 18, '?', 'big'))}${q1(txt(x + 18, (z.Y(L.PR) + z.Y(M.sLO)) / 2 + 18, pct(M.sm), 'big'))}`)}
     ${cue(1, `${txt(x - 18, z.Y(M.sLO) - 4, f(M.sLO, 2), 'b', end)}${txt(x - 18, z.Y(L.PR) + 10, f(L.PR, 2), 'b', end)}`)}`, { cls: 'fr ans', done: `${said} The surge margin is ${pct(M.sm)}.` }); }
/* POWER. 1: hotter gas, the turbine gives more. 2: the rest is spare. 3: the shaft still turns at the old speed. Bars to scale: calc.js, gas at 1,500 K */
{ const s = 250, gt = M.to.w / L.wc * M.JUMP / L.T4, c = gt - M.to.spare, X = 236, bar = (y, v, col) => `<rect x="${X}" y="${y}" width="${f(v * s)}" height="44" rx="4" style="fill:${col};stroke:none"/>`;
  P.power = svg(640, 250, 'Two bars, just after more fuel comes. The turbine gives more power than the compressor takes. The part left over is the spare power: it will speed up the shaft.',
    `${cue(0, `${txt(8, 52, `gas ${f(L.T4)} K`)}${arr(172, 44, 214, 44)}${txt(238, 52, 'hotter at once', 'b')}`)}${cue(1, `${txt(X - 14, 116, 'turbine gives', '', end)}${bar(86, gt, hot(M.JUMP))}${txt(X - 14, 180, 'compressor takes', '', end)}${bar(150, c, 'var(--tri-2,var(--ink-2))')}`)}
     ${cue(2, `<path d="M${X + c * s} 78V206M${X + gt * s} 78V206" class="dash"/>${txt(X + (c + gt) / 2 * s, 232, 'spare power', 'b', mid)}`)}`); }
/* CLIMB. The question's picture: the point on its speed line, three ways to go. Answered: 0 hot gas is bulky, 1 it piles up, 2 pressure up and flow down, 3 the climb */
{ const p = M.to, x = z.X(L.wc), y = z.Y(L.PR), way = (dx, dy, t, tx, ty, o) => `${arr(x + dx * .25, y + dy * .25, x + dx, y + dy)}${txt(x + tx, y + ty, t, 'big', o)}`;
  P.climb = svg(640, H, 'The map near 30 percent thrust: the point on its speed line, below the surge line. More fuel comes, and the shaft still turns at the old speed. Where does the point go: down the line to more flow, up the line to less flow, or nowhere?',
    `${z.axes}${z.across()}${z.up()}<path d="${lineZ}" class="ln2"/><path d="${surgeZ}" class="dash" style="stroke-width:3"/>${txt(z.X(38.9), z.Y(sg(38.9)) + 58, 'surge line', '', end)}
     ${q0(`${z.dot(L.wc, L.PR)}${txt(x + 24, y - 6, '?', 'big')}`)}${q1(`${z.dot(L.wc, L.PR, 'pt no')}${cue(2, `<path d="${z.line(SL, p.w, L.wc)}" class="edge climb" pathLength="1"/>${z.dot(p.w, p.p)}${txt(x - 34, y + 34, 'more pressure', 'b', end)}${txt(x - 34, y + 66, 'less flow', 'b', end)}`)}${cue(3, `<path d="${z.line(SL, SL.we, p.w)}" class="dash" style="stroke-width:4"/>${z.dot(SL.we, SL.pe, 'pt no', 9)}${txt(z.X(SL.we) - 24, z.Y(SL.pe) - 30, 'surge', 'b', mid)}`)}`)}`,
    { cls: 'ans', done: 'The map near 30 percent thrust. The point has climbed its speed line: less flow, more pressure, straight towards the surge line.', css: '.climb{stroke-dasharray:1;stroke-dashoffset:0}@media (prefers-reduced-motion:no-preference){.at .climb,.at.climb{animation:m4go 1.1s ease-out both}}@keyframes m4go{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}' }); }
/* RULE, then EDGE: the point now and the end of its speed line, first with letters, then with numbers */
{ const pic = (now, at, label, done, extra, now2 = '') => svg(640, H, label, `${z.axes}${z.across()}${z.up()}<path d="${lineZ}" class="ln"/><path d="${surgeZ}" class="dash" style="stroke-width:3"/>${z.dot(L.wc, L.PR)}${txt(z.X(L.wc) + 16, z.Y(L.PR) - (now2 ? 46 : 8), now, 'b')}${now2 && txt(z.X(L.wc) + 16, z.Y(L.PR) - 6, now2, 'b')}${cue(0, `${z.dot(SL.we, SL.pe, 'pt no', 10)}${txt(76, z.Y(SL.pe) + 58, at, 'b')}`)}${extra}`, { cls: 'fr ans', done });
  P.rule = pic('now: PR, w', 'surge: PRs, ws', 'The speed line with the point now, at the pressure ratio PR and the flow w, and its end at the surge line, at PRs and ws.', undefined, '');
  const said = `The speed line with the point now, ${f(L.PR, 2)} at ${f(L.wc, 1)} kg/s and gas of ${f(L.T4)} K, and its end at surge, ${f(M.end.p, 2)} at ${f(M.end.w, 2)} kg/s.`;
  P.edge = pic(`${f(L.PR, 2)} at ${f(L.wc, 1)} kg/s`, `${f(M.end.p, 2)} at ${f(M.end.w, 2)}`, `${said} The gas temperature there is the unknown.`, `${said} There the gas has ${f(M.T4s)} K.`, `${q0(txt(76, z.Y(SL.pe) + 96, '? K', 'b'))}${q1(txt(76, z.Y(SL.pe) + 96, `${f(M.T4s)} K`, 'b'))}`, `${f(L.T4)} K`); }
/* RESERVE. What eats the margin, not to scale. 1: crosswind. 2: worn blades. 3: a fast lever. 4: the computer */
{ const x = 90, row = (y, w, t, x0 = x) => `<rect x="${x0}" y="${y}" width="${w}" height="34" rx="4" class="soft"/>${txt(x0 + w + 14, y + 25, t)}`;
  P.reserve = svg(640, 260, 'The surge margin as a bar, not to scale. Crosswind, worn blades and a fast lever each take a part. The engine’s computer keeps the last part free.', `<path d="M${x} 24V236M${x + 440} 24V236" class="dash"/>${txt(x - 12, 250, 'now', 'k', end)}${txt(x + 452, 40, 'surge', 'k')}
     ${cue(1, row(36, 90, 'crosswind'))}${cue(2, row(84, 80, 'worn blades', x + 90))}${cue(3, row(132, 116, 'a fast lever', x + 170))}${cue(4, `<path d="M${x + 346} 206H${x + 434}M${x + 346} 194v24M${x + 434} 194v24" class="ln"/>${txt(x + 334, 214, 'kept free', 'b', end)}`)}`); }
P.close = svg(640, H, 'The whole map: the working line, the surge line above it, and the point at 30 percent thrust with the end of its speed line.', `${b.axes}${b.across()}${b.up()}<path d="${surgeB}" class="dash" style="stroke-width:3"/>${txt(b.X(47.5), b.Y(21.4), 'surge line', 'b', end)}<path d="${b.path(M.work, 29, 56)}" class="ln2"/><path d="${b.line(SL)}" class="ln"/>${b.dot(L.wc, L.PR)}${b.dot(SL.we, SL.pe, 'pt no', 9)}`, { css: 'svg.m4.m4.wide.close text:not(.big){font-size:29px}', cls: 'close' });
})();
