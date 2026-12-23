/* m3 pictures · the Watch's chapters 1 to 3: P.hill (the passage), P.limit (two speeds), P.trade (what φ does), P.step, P.stair,
   P.count, P.why (energy for each kilogram, one scale), P.squeeze, P.ratios, P.back (the rule backwards) and P.blades. */
(function () {
'use strict';
const M = window.M3, P = window.M3P, { txt, arr, cue, svg, f, r1, q1, q0, pair, row, mid, end } = P, A = M.A, K = v => v / 1000, ink = '';
/* HILL. The passage between two blades, straightened. 0: it widens. 1: the arrows get shorter, the pressure under it rises.
   3: the slow layer on the blade. 4: it stops and turns back. 5: the flow breaks away. */
{ const y0 = 196, layer = d => `<path d="M20 ${y0}${d}V${y0}Z" class="slow"/>`;
  P.hill = svg(460, 330, 'The passage between two compressor blades, drawn straight. It gets wider, so the air slows down and its pressure rises. A thin layer of slow air lies along the blade. When the pressure rises too steeply, that layer stops and turns back, and the flow breaks away from the blade.',
    `${cue(0, `<path d="M20 92L440 26V10H20Z" class="soft"/><rect x="20" y="${y0}" width="420" height="16" class="soft"/>`)}
     ${cue(1, `${arr(30, 131, 146, 127, { q: 'rel' })}${arr(186, 116, 268, 109, { q: 'rel' })}${arr(318, 100, 374, 94, { q: 'rel' })}${txt(36, 114, 'fast', '', { q: 'rel' })}${txt(390, 74, 'slow', '', { q: 'rel' })}<path d="M20 312L440 244V318H20Z" class="soft"/>${txt(28, 266, 'pressure rises', ink)}`)}
     ${cue(3, `<g class="held">${layer(`L20 ${y0 - 6}C160 ${y0 - 9} 300 ${y0 - 14} 440 ${y0 - 22}`)}</g>`)}
     ${cue(4, `<g class="lift">${layer(`L20 ${y0 - 6}C150 ${y0 - 9} 210 ${y0 - 16} 260 ${y0 - 40}S380 ${y0 - 74} 440 ${y0 - 84}`)}${arr(414, y0 - 22, 318, y0 - 14)}</g>`)}
     ${cue(5, `<g class="lift">${txt(28, y0 - 34, 'breaks away', 'b')}</g>`)}`,
    { css: 'svg:has([data-at="4"].at) .held{display:none}@media (prefers-reduced-motion:no-preference){svg:has([data-at="4"].at) .lift{animation:m3in .8s ease-out both}}@keyframes m3in{from{opacity:0}to{opacity:1}}' }); }
/* LIMIT. The two speeds of the design at φ 0.55 and the loading allowed there, to scale. 1: W. 2: the rule. 4: φ. 6: the other
   sides. 7: ψ, the difference. 8: the limit. */
{ const s = 268, x = 70, y = 250, p = pair(x, y, s, A.PHI, A.PSI), X = p.X;
  P.limit = svg(460, 316, `The air’s speed as the moving blade sees it, going in, W₁, and coming out, W₂, both counted in blade speeds and drawn from one point. Along the shaft both have φ. The other side is half of 1 plus ψ going in and half of 1 minus ψ coming out. W₂ is ${f(A.DH_MIN * 100)} percent of W₁ here: the limit.`,
    `${cue(1, `${arr(x, y, X, p.a, { q: 'rel' })}${arr(x, y, X, p.b, { q: 'rel' })}${txt(x + 40, y - 122, 'W₁', 'b', { q: 'rel', anchor: 'end' })}${txt(x + 112, y - 24, 'W₂', 'b', { q: 'rel' })}`)}
     ${cue(4, `${arr(x, y, X, y, { q: 'axial' })}${txt((x + X) / 2, y + 34, 'φ', 'b', { q: 'axial', anchor: 'middle' })}`)}
     ${cue(6, `<path d="M${r1(X + 16)} ${r1(p.a)}V${y}M${r1(X + 10)} ${r1(p.a)}h12M${r1(X + 10)} ${y}h12" class="ln2"/>${txt(X + 32, p.a + 26, 'in: (1 + ψ)/2')}<path d="M${r1(X + 32)} ${r1(p.b)}V${y}M${r1(X + 26)} ${r1(p.b)}h12M${r1(X + 26)} ${y}h12" class="ln2"/>${txt(X + 48, (p.b + y) / 2 + 8, 'out: (1 − ψ)/2')}`)}
     ${cue(8, txt(X + 32, p.a + 70, `W₂/W₁ = ${f(A.DH_MIN, 2)}`, 'b'))}`, { cls: 'fr' }); }
/* TRADE. The same loading at a low and at a high φ, one scale. 0: both. 1: the change is the same, W₂/W₁ is not. 3: Mach. */
{ const s = 196, y = 186, one = (x, phi, t) => `${pair(x, y, s, phi, A.PSI).h}${txt(x + phi * s / 2, y + 38, `φ = ${f(phi, 2)}`, 'b', { q: 'axial', anchor: 'middle' })}`, xa = 56, xb = 268, ca = xa + A.LOW * s / 2, cb = xb + A.HIGH * s / 2, d = p => M.deH(p, A.PSI), m = p => M.mach(p, A.PSI), v = b => b ? '✓' : '✗';
  P.trade = svg(460, 306, `The same loading at two flow coefficients. At φ ${f(A.LOW, 2)} the speed ratio is ${f(d(A.LOW), 2)}, below the limit of ${f(A.DH_MIN, 2)}, and the Mach number is ${f(m(A.LOW), 2)}. At φ ${f(A.HIGH, 2)} the arrows are longer, the ratio is ${f(d(A.HIGH), 2)}, but the Mach number is ${f(m(A.HIGH), 2)}, above ${f(A.M_MAX, 1)}.`,
    `${cue(0, one(xa, A.LOW) + one(xb, A.HIGH))}${cue(1, `${txt(ca, 260, `W₂/W₁ ${f(d(A.LOW), 2)} ${v(d(A.LOW) >= A.DH_MIN)}`, '', mid)}${txt(cb, 260, `W₂/W₁ ${f(d(A.HIGH), 2)} ${v(d(A.HIGH) >= A.DH_MIN)}`, '', mid)}`)}${cue(3, `${txt(ca, 296, `Mach ${f(m(A.LOW), 2)} ${v(m(A.LOW) <= A.M_MAX)}`, '', mid)}${txt(cb, 296, `Mach ${f(m(A.HIGH), 2)} ${v(m(A.HIGH) <= A.M_MAX)}`, '', mid)}`)}`); }
/* the energy staircase: height is work for each kilogram, e px per kJ; n equal steps of h kJ up from (x, y), each w wide */
const e = 0.4, H = K(A.HPC_DH) * e, stairs = (x, y, w, n, h) => `<path d="M${x} ${y}${Array.from({ length: n }, () => `v${r1(-h * e)}h${w}`).join('')}V${y}Z" class="soft"/>`;
P.step = svg(460, 236, `One step of a staircase: the work one stage may do. The blade speed is ${f(M.U, 1)} m/s and the loading ${f(A.PSI, 2)}. The height of the step is the unknown.`,
  `${cue(0, `<path d="M40 190H420" class="ln2"/>${q0(`<path d="M60 190V92H270V190" class="dash"/>${txt(165, 150, '?', 'big', mid)}`)}${q1(`<path d="M60 190V92H270V190Z" class="soft"/>${txt(165, 150, `${f(K(M.one), 1)} kJ/kg`, 'b', mid)}`)}`)}
   ${cue(0, txt(296, 124, `ψ = ${f(A.PSI, 2)}`))}${cue(1, txt(296, 164, `U = ${f(M.U, 1)}`, '', { q: 'blade' }))}${txt(165, 226, 'one stage', 'k', mid)}`, { cls: 'ans', done: `One step of a staircase: one stage may do ${f(K(M.one), 1)} kJ for each kilogram.` });
P.stair = svg(460, 300, 'A staircase with n equal steps. The whole height is the total work Δh₀. Every step is the work of one stage. The number of steps n is the unknown.',
  `${cue(0, `<path d="M96 34V266M88 34h16M88 266h16" class="ln2"/>${txt(82, 158, 'Δh₀', 'b', end)}`)}
   ${cue(1, `<path d="M120 266v-58h70v-58h70v-58h70v-58h70v232Z" class="soft"/>${txt(250, 240, 'ψ and U', '')}`)}${q0(txt(120, 60, 'n = ?', 'b'))}${q1(txt(120, 60, 'n = Δh₀/(ψU²)', 'b'))}`, { cls: 'fr ans', done: 'A staircase with n equal steps. The number of steps is the total work over the work of one stage: n = Δh₀/(ψU²).' });
{ const y = 276, w = 24, x = 110, h = K(M.one);
  P.count = svg(460, 320, `The compressor’s total work, ${f(K(A.HPC_DH), 1)} kJ for each kilogram, as a height. Two steps of ${f(h, 1)} kJ are drawn. How many are needed is the unknown.`,
    `${cue(0, `<path d="M60 ${y}H440M${x} ${r1(y - H)}H440" class="ln2"/><path d="M84 ${r1(y - H)}V${y}" class="ln2"/>${txt(x, y - H - 12, `${f(K(A.HPC_DH), 1)} kJ/kg`, 'b')}`)}
     ${cue(1, q0(`${stairs(x, y, w, 2, h)}${txt(x + 60, y - 14, `${f(h, 1)} each`)}${txt(300, 160, 'n = ?', 'big', mid)}`))}${q1(`${stairs(x, y, w, M.N, h)}${txt(x + 14, y - 172, `${f(M.N)} steps`, 'b')}`)}`, { cls: 'ans', done: `${f(M.N)} steps of ${f(h, 1)} kJ reach the total of ${f(K(A.HPC_DH), 1)} kJ. Ten do not.` }); }
/* WHY. Both machines to one scale of work: eleven small steps up, two large steps down. */
{ const y = 292, w = 19, x = 26, xt = 296, tot = K(M.hpt.total) * e, h = K(M.hpt.dh);
  const s10 = M.stage(10, A.PHI);
  P.why = svg(460, 336, `Work for each kilogram, to one scale. The compressor climbs in ${f(M.N)} small steps of ${f(K(M.dh1))} kJ. The turbine comes down in ${f(M.hpt.n)} large steps of ${f(h)} kJ. With ten stages the compressor’s loading would be ${f(s10.psi, 2)}, above the limit; with eleven it is ${f(M.S.psi, 2)}.`,
    `${cue(0, `<path d="M20 ${y}H250" class="ln2"/>${txt(x, 28, `${f(10)}: ψ ${f(s10.psi, 2)} ✗`)}`)}${cue(1, `${txt(x, 62, `${f(M.N)}: ψ ${f(M.S.psi, 2)} ✓`, 'b')}${stairs(x, y, w, M.N, K(M.dh1))}`)}
     ${cue(2, `<path d="M280 ${y}H446" class="ln2"/>${txt(452, 28, 'turbine', 'b', end)}`)}${cue(4, `<path d="M${xt} ${y}V${r1(y - tot)}h66v${r1(h * e)}h66V${y}Z" class="soft"/>${txt(xt + 76, y - tot + 60, `${f(h)} kJ`)}`)}${cue(1, txt(130, y + 34, 'compressor', 'k', mid))}`); }
/* SQUEEZE and RATIOS. */
{ const s = 0.3, y = 226, bar = (x, T, d, c0, c1) => `<rect x="${x}" y="${r1(y - T * s)}" width="66" height="${r1(T * s)}" fill="var(--temp-${c0})"/>${d ? `<rect x="${x}" y="${r1(y - (T + d) * s)}" width="66" height="${r1(d * s)}" fill="var(--temp-${c1})"/>` : ''}`, dT = M.dh1 / M.cp;
  P.squeeze = svg(460, 266, `The first stage. Air comes in at ${f(M.first.T, 1)} K. The stage adds ${f(K(M.dh1), 2)} kJ to each kilogram, so it leaves warmer and at a higher pressure. The pressure ratio is the unknown.`,
    `${cue(0, `<path d="M20 ${y}H440" class="ln2"/>${bar(40, M.first.T, 0, 1)}${txt(73, y - M.first.T * s - 14, `${f(M.first.T, 1)} K`, '', mid)}${txt(73, y + 32, 'in', 'k', mid)}`)}
     ${cue(1, `${bar(190, M.first.T, dT, 1, 2)}${txt(223, y - (M.first.T + dT) * s - 14, 'warmer', '', mid)}${txt(223, y + 32, 'out', 'k', mid)}`)}
     ${cue(3, `${txt(286, 96, 'pressure ratio')}${q0(txt(286, 146, '?', 'big'))}${q1(txt(286, 146, f(M.first.r, 2), 'big'))}`)}`, { cls: 'fr ans', done: `The first stage takes in air at ${f(M.first.T, 1)} K and makes a pressure ratio of ${f(M.first.r, 2)}.` });
  const yb = 236, k = 300, x = i => 34 + i * 36, B = i => { const h = (M.stages[i].r - 1) * k; return `<rect x="${x(i)}" y="${r1(yb - h)}" width="24" height="${r1(h)}" class="${i === 10 || i === 0 ? 'solid' : 'soft'}"/>`; };
  P.ratios = svg(460, 300, `The pressure ratio of each of the ${f(M.N)} stages, as bars that start at 1. The first makes ${f(M.first.r, 2)} and the last only ${f(M.last.r, 2)}. Multiplied together they make about ${f(M.total)}.`,
    `${cue(0, `<path d="M20 ${yb}H440" class="ln2"/>${B(0)}${txt(x(0), yb - (M.first.r - 1) * k - 12, f(M.first.r, 2), 'b')}${txt(x(0), yb + 34, 'first', 'k')}${txt(x(10) + 24, yb + 34, 'last', 'k', end)}`)}
     ${cue(2, `${B(10)}${txt(x(10) + 28, yb - (M.last.r - 1) * k - 12, f(M.last.r, 2), 'b', end)}`)}${cue(3, M.stages.slice(1, 10).map((_, i) => B(i + 1)).join(''))}
     ${cue(4, txt(446, 50, `all multiplied: about ${f(M.total)}`, 'b', end))}`); }
/* BACK. The invented compressor. 0: pressure ratio known. 2: temperatures. */
{ const E = M.ex, s = 0.26, y = 226, col = (x, T, c) => `<rect x="${x}" y="${r1(y - T * s)}" width="72" height="${r1(T * s)}" fill="var(--temp-${c})"/>${txt(x + 36, y - T * s - 14, `${f(T)} K`, 'b', mid)}`;
  P.back = svg(460, 266, `A small compressor. Air comes in at ${f(E.T)} K, the pressure ratio is ${f(E.pr)}, and the air leaves at ${f(E.out)} K.`,
    `<path d="M20 ${y}H440" class="ln2"/>${cue(0, `${col(50, E.T, 1)}${txt(86, y + 32, 'in', 'k', mid)}${arr(150, 150, 306, 150)}${txt(228, 122, `pressure × ${f(E.pr)}`, '', mid)}`)}${cue(3, `${col(330, E.out, 2)}${txt(366, y + 32, 'out', 'k', mid)}`)}`, { cls: 'fr' }); }
/* BLADES. The compressor from the side, heights and radius to one scale. 0: the ring the air fills. 1: denser. 3: the heights. */
{ const s = 460, y = 118, X = 24, w = 412, h = i => M.stages[i].h, px = i => X + i * w / 11 + w / 11 * .33, wall = k => 'M' + M.stages.map((o, i) => `${r1(px(i))} ${r1(y + k * o.h * s / 2)}`).join('L');
  const dots = M.stages.flatMap((o, i) => { const n = Math.min(14, Math.round(2.2 * o.rho)), hh = o.h * s, c = Math.max(1, Math.floor(hh / 7)); return Array.from({ length: n }, (_, j) => `<circle cx="${r1(px(i) + 14 + (Math.floor(j / c) % 3) * 6)}" cy="${r1(y - hh / 2 + (j % c + .5) * hh / c)}" r="2.2" class="pt"/>`); }).join('');
  P.blades = svg(460, 246, `The ${f(M.N)} rows of moving blades from the side, to one scale. The air gets denser from front to back, so the ring it needs gets thinner. The first blade is ${f(M.first.h * 100, 1)} cm high and the last ${f(M.last.h * 100, 1)} cm.`,
    `${cue(0, `<path d="${wall(-1)}" class="ln2"/><path d="${wall(1)}" class="ln2"/>${row(X, y, w, M.N, h, s)}`)}${cue(1, dots)}
     ${cue(3, `${txt(X, y + M.first.h * s / 2 + 34, `${f(M.first.h * 100, 1)} cm`, 'b')}${txt(X + w, y + 44, `${f(M.last.h * 100, 1)} cm`, 'b', end)}`)}${txt(X, 28, 'front', 'k')}${txt(X + w, 28, 'back', 'k', end)}`, { cls: 'fr' }); }
/* CLOSE. The staircase again, with larger letters: the player draws it small, under the card. 0: eleven steps reach the work. 3: the new work is higher. */
{ const y = 274, x = 100, w = 28, H0 = K(A.HPC_DH) * e, top = y - K(A.NEW_DH) * e;
  P.close = svg(460, 328, `The staircase of ${f(M.N)} equal steps. A broken line above it shows the work a later engine needs: about 10 percent more. How many steps reach it is the question.`,
    `${cue(0, `<path d="M60 ${y}H440" class="ln2"/>${stairs(x, y, w, M.N, K(M.dh1))}${txt(250, y + 42, `${f(M.N)} stages`, 'b', mid)}`)}
     ${cue(3, `<path d="M60 ${r1(top)}H440" class="dash"/>${txt(60, top + 44, '10 % more', 'b')}${txt(60, top + 84, 'work: ?', 'b')}`)}`, { cls: 'close', css: 'svg.m3.m3.close text{font-size:32px}' }); }
})();
