/* m3 pictures · the Watch's chapters 1 to 3: P.hill (the passage), P.rule (de Haller), P.speed and P.limit (two speeds), P.trade (what φ does), P.step, P.stair,
   P.count, P.why (energy for each kilogram, one scale), P.squeeze, P.ratios, P.back (the rule backwards) and P.blades. */
(function () {
'use strict';
const M = window.M3, P = window.M3P, { txt, arr, cue, svg, f, r1, q1, q0, pair, row, mid, end } = P, A = M.A, K = v => v / 1000, ink = '';
/* HILL. The passage between two blades, straightened. 0: it widens. 1: the arrows get shorter, the pressure under it rises.
   2: that pressure pushes back. 3: the slow layer on the blade. 4: it stops and turns back: one shape that lifts (its d moves; a browser that cannot do that swaps
   two shapes). 5: the flow breaks away. */
{ const y0 = 190, held = `M20 ${y0}V184C150 182 260 179 360 177S530 171 620 168V${y0}Z`, up = `M20 ${y0}V184C190 181 290 178 360 146S530 96 620 90V${y0}Z`, TURNS = 'svg:has([data-at="4"].at)';
  P.hill = svg(640, 300, 'The passage between two compressor blades, drawn straight. It gets wider towards the back. What does the air do there?',
    `${cue(0, `<path d="M20 84L620 24V10H20Z" class="soft"/><rect x="20" y="${y0}" width="600" height="14" class="soft"/>`)}
     ${q0(`${arr(30, 126, 170, 121, { q: 'rel' })}${txt(36, 110, 'air', '', { q: 'rel' })}${txt(470, 112, '?', 'big', mid)}`)}${q1(`${cue(1, `${arr(30, 126, 170, 121, { q: 'rel' })}${arr(250, 110, 344, 102, { q: 'rel' })}${arr(430, 82, 492, 76, { q: 'rel' })}${txt(36, 110, 'fast', '', { q: 'rel' })}${txt(536, 72, 'slow', '', { q: 'rel' })}<path d="M20 288L620 228V292H20Z" class="soft"/>${txt(28, 250, 'pressure rises', ink)}`)}
     ${cue(2, arr(604, 272, 480, 272))}
     ${cue(3, `<path d="${held}" class="slow held"/>`)}
     ${cue(4, `<path d="${up}" class="slow swap"/><g class="lift">${arr(590, 176, 462, 180)}</g>`)}
     ${cue(5, `<g class="lift">${txt(436, 158, 'breaks away', 'b')}</g>`)}`)}`,
    { cls: 'ans', done: 'The passage between two compressor blades, drawn straight. It gets wider, so the air slows down and its pressure rises. A thin layer of slow air lies along the blade. When the pressure rises too steeply, that layer stops and turns back, and the flow breaks away from the blade.', css: `${TURNS} .held{display:none}@supports (d:path("M0 0")){${TURNS} .held{display:inline;d:path("${up}")}.swap{display:none}}@media (prefers-reduced-motion:no-preference){${TURNS} .held{transition:d 1s ease-in-out}${TURNS} .lift{animation:m3in .5s ease-out .5s both}}@keyframes m3in{from{opacity:0}to{opacity:1}}` }); }
/* RULE. The two speeds from one point. 1: W₁ and W₂. 2: the arc at 72 percent of W₁; W₂ may not end inside it. */
{ const s = 230, x = 160, y = 206, p = pair(x, y, s, A.PHI, A.PSI), k = A.DH_MIN, R = k * Math.hypot(p.X - x, y - p.a), at = d => `${r1(x + R * Math.cos(d))} ${r1(y - R * Math.sin(d))}`, up = Math.atan2(y - p.a, p.X - x);
  P.rule = svg(640, 254, `The air’s speed as the moving blade sees it: a longer arrow W₁ going in and a shorter arrow W₂ coming out, from one point. A dashed arc marks ${f(k * 100)} percent of W₁. W₂ just reaches it: it may not be shorter.`,
    `${cue(1, `${arr(x, y, p.X, p.a, { q: 'rel' })}${arr(x, y, p.X, p.b, { q: 'rel' })}${txt(p.X + 16, p.a + 12, 'W₁ going in', 'b', { q: 'rel' })}${txt(p.X + 16, p.b + 8, 'W₂ coming out', 'b', { q: 'rel' })}`)}
     ${cue(2, `<path d="M${at(up + .12)}A${r1(R)} ${r1(R)} 0 0 1 ${at(.02)}" class="dash"/>${txt(x + R * Math.cos(up) - 26, y - R * Math.sin(up) - 14, `${f(k * 100)} %`, 'b', end)}`)}`); }
/* SPEED, then LIMIT: the two speeds at φ 0.55 and the loading the learner tries, to scale. SPEED, 0: W₁. 1: φ. 2: the other side. Answered: W₁/U.
   LIMIT opens on that triangle. 0: W₂. 1: its other side. Answered: the ratio. */
{ const s = 230, x = 160, y = 206, p = pair(x, y, s, A.PHI, A.TRY), X = p.X, side = (k, a) => `<path d="M${r1(X + k)} ${r1(a)}V${y}M${r1(X + k - 6)} ${r1(a)}h12M${r1(X + k - 6)} ${y}h12" class="ln2"/>`, d = f(M.deH(A.PHI, A.TRY), 2), w = f(M.w1(A.PHI, A.TRY), 2),
  w1 = `${arr(x, y, X, p.a, { q: 'rel' })}${txt(X + 16, p.a + 12, 'W₁', 'b', { q: 'rel' })}`, ax = `${arr(x, y, X, y, { q: 'axial' })}${txt(x + 10, y + 36, `φ = ${f(A.PHI, 2)}`, 'b', { q: 'axial' })}`, sideIn = side(72, p.a) + txt(X + 92, p.a + 22, 'in: (1 + ψ)/2'), load = txt(14, 52, `loading ψ = ${f(A.TRY, 1)}`),
  L1 = `The air’s speed as the moving blade sees it, going in, W₁, divided by the blade speed. Along the shaft it has φ, here ${f(A.PHI, 2)}. The other side is half of 1 plus ψ, with a loading ψ of ${f(A.TRY, 1)}.`,
  L = `The air’s speed as the moving blade sees it, going in, W₁, and coming out, W₂, both divided by the blade speed and drawn from one point. Along the shaft both have φ, here ${f(A.PHI, 2)}. The other side is half of 1 plus ψ going in and half of 1 minus ψ coming out, with a loading ψ of ${f(A.TRY, 1)}.`;
  P.speed = svg(640, 254, L1, `${cue(0, w1)}${cue(1, ax)}${cue(2, sideIn)}${load}${q1(txt(X + 118, 112, `W₁/U = ${w}`, 'b'))}`, { cls: 'fr ans', done: `${L1} W₁/U is ${w}.` });
  P.limit = svg(640, 254, L,
    `${w1}${ax}${sideIn}${cue(0, `${arr(x, y, X, p.b, { q: 'rel' })}${txt(X + 16, p.b + 8, 'W₂', 'b', { q: 'rel' })}`)}${cue(1, side(96, p.b) + txt(X + 118, (p.b + y) / 2 + 8, 'out: (1 − ψ)/2'))}
     ${load}${q1(txt(X + 118, 112, `W₂/W₁ = ${d}`, 'b'))}`, { cls: 'fr ans', done: `${L} W₂/W₁ is ${d}, below the limit of ${f(A.DH_MIN, 2)}.` }); }
/* TRADE. The same loading at a low and at a high φ, one scale, with a row for each limit. 0: both. 1: W₂/W₁. 2: Mach. 3: its limit. */
{ const s = 170, y = 158, xa = 240, xb = 408, d = p => M.deH(p, A.PSI), m = p => M.mach(p, A.PSI), v = b => b ? '✓' : '✗', cx = (x, p) => x + p * s / 2;
  const one = (x, phi) => `${pair(x, y, s, phi, A.PSI).h}${txt(cx(x, phi), y + 32, `φ = ${f(phi, 2)}`, 'b', { q: 'axial', anchor: 'middle' })}`, val = (x, p, yy, t) => txt(cx(x, p) + 16, yy, t, '', end), mark = (x, p, yy, b) => txt(cx(x, p) + 32, yy, v(b), 'b'), W = pair(xa, y, s, A.LOW, A.PSI);
  P.trade = svg(560, 268, `The same loading at two flow coefficients. At φ ${f(A.LOW, 2)} the speed ratio is ${f(d(A.LOW), 2)}, below the limit of ${f(A.DH_MIN, 2)}, and the Mach number is ${f(m(A.LOW), 2)}. At φ ${f(A.HIGH, 2)} the arrows are longer, the ratio is ${f(d(A.HIGH), 2)}, but the Mach number is ${f(m(A.HIGH), 2)}, above ${f(A.M_MAX, 2)}.`,
    `${cue(0, `${one(xa, A.LOW)}${one(xb, A.HIGH)}${txt(xa + 26, y - 70, 'W₁', 'b', { q: 'rel', anchor: 'end' })}${txt(W.X + 12, W.b + 8, 'W₂', 'b', { q: 'rel' })}`)}
     ${cue(1, `${txt(8, 226, `W₂/W₁ ≥ ${f(A.DH_MIN, 2)}`)}${[[xa, A.LOW], [xb, A.HIGH]].map(([x, p]) => val(x, p, 226, f(d(p), 2)) + mark(x, p, 226, d(p) >= A.DH_MIN)).join('')}`)}
     ${cue(2, `${txt(8, 260, 'Mach')}${[[xa, A.LOW], [xb, A.HIGH]].map(([x, p]) => val(x, p, 260, f(m(p), 2))).join('')}`)}${cue(3, `${txt(84, 260, `≤ ${f(A.M_MAX, 2)}`)}${[[xa, A.LOW], [xb, A.HIGH]].map(([x, p]) => mark(x, p, 260, m(p) <= A.M_MAX)).join('')}`)}`); }
/* the energy staircase: height is work for each kilogram, e px per kJ; n equal steps of h kJ up from (x, y), each w wide */
const e = 0.4, H = K(A.HPC_DH) * e, stairs = (x, y, w, n, h, q = e) => `<path d="M${x} ${y}${Array.from({ length: n }, () => `v${r1(-h * q)}h${w}`).join('')}V${y}Z" class="soft"/>`;
P.step = svg(460, 236, `One step of a staircase: the work one stage may do. The blade speed is ${f(M.U, 1)} m/s and the loading ${f(A.PSI, 2)}. The height of the step is the unknown.`,
  `${cue(0, `<path d="M40 190H420" class="ln2"/>${q0(`<path d="M60 190V92H270V190" class="dash"/>${txt(165, 150, '?', 'big', mid)}`)}${q1(`<path d="M60 190V92H270V190Z" class="soft"/>${txt(165, 150, `${f(K(M.one), 1)} kJ/kg`, 'b', mid)}`)}`)}
   ${cue(0, txt(296, 124, `ψ = ${f(A.PSI, 2)}`))}${cue(0, txt(296, 164, `U = ${f(M.U, 1)} m/s`, '', { q: 'blade' }))}${txt(165, 226, 'one stage', 'k', mid)}`, { cls: 'ans', done: `One step of a staircase: one stage may do ${f(K(M.one), 1)} kJ for each kilogram.` });
P.stair = svg(460, 300, 'A staircase with n equal steps. The whole height is the total work Δh₀. Every step is the work of one stage. The number of steps n is the unknown.',
  `${cue(0, `<path d="M96 34V266M88 34h16M88 266h16" class="ln2"/>${txt(82, 158, 'Δh₀', 'b', end)}`)}
   ${cue(1, `<path d="M120 266v-58h70v-58h70v-58h70v-58h70v232Z" class="soft"/>${txt(250, 240, 'ψ and U', '')}`)}${q0(txt(120, 60, 'n = ?', 'b'))}${q1(txt(120, 60, 'n = Δh₀/(ψU²)', 'b'))}`, { cls: 'fr ans', done: 'A staircase with n equal steps. The number of steps is the total work over the work of one stage: n = Δh₀/(ψU²).' });
{ const y = 276, w = 24, x = 110, h = K(M.one);
  P.count = svg(460, 320, `The compressor’s total work, ${f(K(A.HPC_DH), 1)} kJ for each kilogram, as a height. Two steps of ${f(h, 1)} kJ are drawn. How many are needed is the unknown.`,
    `${cue(0, `<path d="M60 ${y}H440M${x} ${r1(y - H)}H440" class="ln2"/><path d="M84 ${r1(y - H)}V${y}" class="ln2"/>${txt(x, y - H - 12, `${f(K(A.HPC_DH), 1)} kJ/kg`, 'b')}`)}
     ${cue(1, q0(`${stairs(x, y, w, 2, h)}${txt(x + 60, y - 14, `${f(h, 1)} each`)}${txt(300, 160, 'n = ?', 'big', mid)}`))}${q1(`${stairs(x, y, w, M.N, h)}${txt(x + 14, y - 172, `${f(M.N)} steps`, 'b')}`)}`, { cls: 'fr ans', done: `${f(M.N)} steps of ${f(h, 1)} kJ reach the total of ${f(K(A.HPC_DH), 1)} kJ. Ten do not.` }); }
/* WHY. Both machines to one scale of work: eleven small steps, two large ones. 0: ten steps, too high. 1: eleven lower ones. 2: the turbine, and its falling
   pressure. 3: its loading. 4: one of its steps drives five and a half of the compressor's. */
{ const y = 236, q = 0.29, w = 24, x = 20, xt = 350, wt = 66, tot = K(M.hpt.total) * q, h = K(M.hpt.dh) * q, each = M.N / M.hpt.n, s10 = M.stage(10, A.PHI), brace = (a, b) => `<path d="M${a + 2} ${y + 8}v8H${b - 2}v-8" class="ln"/>`;
  P.why = svg(640, 288, `Work for each kilogram, to one scale. The compressor climbs in ${f(M.N)} small steps of ${f(K(M.dh1))} kJ. The turbine comes down in ${f(M.hpt.n)} large steps of ${f(K(M.hpt.dh))} kJ, while its pressure falls. With ten stages the compressor’s loading would be ${f(s10.psi, 2)}, above the limit; with eleven it is ${f(M.S.psi, 2)}. The turbine’s is ${f(M.hpt.psi, 2)}. One turbine step is marked against ${f(each, 1)} compressor steps.`,
    `${cue(0, `<path d="M14 ${y}H292" class="ln2"/>${txt(x, 28, `10: ψ = ${f(s10.psi, 2)} ✗`)}<g class="ten">${stairs(x, y, w * M.N / 10, 10, K(M.dh1) * M.N / 10, q)}</g>`)}${cue(1, `${txt(x, 62, `${f(M.N)}: ψ = ${f(M.S.psi, 2)} ✓`, 'b')}${stairs(x, y, w, M.N, K(M.dh1), q)}`)}${cue(0, txt(x + M.N * w - 6, y - 12, 'compressor', 'b', end))}
     ${cue(2, `<path d="M340 ${y}H628" class="ln2"/>${txt(xt, 40, 'turbine', 'b')}<path d="M${xt} ${y}V${r1(y - tot)}h${wt}v${r1(h)}h${wt}V${y}Z" class="soft"/>${txt(628, 90, 'pressure falls', '', end)}<path d="M500 104L628 146V150H500Z" class="soft"/>`)}
     ${cue(3, txt(506, 204, `ψ = ${f(M.hpt.psi, 2)}`, 'b'))}${cue(4, `${brace(x, x + each * w)}${txt(x + each * w / 2, y + 44, '5½ stages', 'b', mid)}${brace(xt, xt + wt)}${txt(xt + wt / 2, y + 44, '1 stage', 'b', mid)}`)}`, { css: 'svg:has([data-at="1"].at) .ten{display:none}' }); }
/* SQUEEZE and RATIOS. A bar of air has the colour of its own temperature; the outline marks the rise. */
const hot = T => window.JetTemp ? window.JetTemp.css(T) : `var(--temp-${T < 450 ? 1 : T < 750 ? 2 : 3})`;
const air = (x, y, w, T, d, s) => `<rect x="${x}" y="${r1(y - (T + d) * s)}" width="${w}" height="${r1((T + d) * s)}" fill="${hot(T + d)}"/>${d ? `<rect x="${x}" y="${r1(y - (T + d) * s)}" width="${w}" height="${r1(d * s)}" class="rise"/>` : ''}`, RISE = '.rise{fill:var(--stage,var(--surface));fill-opacity:.35;stroke:var(--tri-1,var(--ink));stroke-width:2.5}';
{ const s = 0.3, y = 226, dT = M.dh1 / M.cp;
  P.squeeze = svg(460, 266, `The first stage. Air comes in at ${f(M.first.T, 1)} K. The stage adds ${f(K(M.dh1), 2)} kJ to each kilogram, so it leaves warmer and at a higher pressure. The pressure ratio is the unknown.`,
    `${cue(0, `<path d="M20 ${y}H440" class="ln2"/>${air(40, y, 66, M.first.T, 0, s)}${txt(73, y - M.first.T * s - 14, `${f(M.first.T, 1)} K`, '', mid)}${txt(73, y + 32, 'in', 'k', mid)}`)}
     ${cue(1, `${air(190, y, 66, M.first.T, dT, s)}${txt(223, y - (M.first.T + dT) * s - 14, 'warmer', '', mid)}${txt(223, y + 32, 'out', 'k', mid)}`)}
     ${cue(3, `${txt(286, 96, 'pressure ratio')}${q0(txt(286, 146, '?', 'big'))}${q1(txt(286, 146, f(M.first.r, 2), 'big'))}`)}`, { cls: 'fr ans', css: RISE, done: `The first stage takes in air at ${f(M.first.T, 1)} K and makes a pressure ratio of ${f(M.first.r, 2)}.` });
  /* RATIOS. Left: the same work on cool and on hot air, with the real rises. Right: what it makes of the pressure. 0: the first stage. 1: the last one's air. 2: its ratio. 3: all. */
  const yb = 222, k = 280, st = .19, x = i => 296 + i * 30, B = i => { const h = (M.stages[i].r - 1) * k; return `<rect x="${x(i)}" y="${r1(yb - h)}" width="20" height="${r1(h)}" class="${i === 10 || i === 0 ? 'solid' : 'soft'}"/>`; };
  const warm = (xx, o, name) => `${air(xx, yb, 58, o.T, o.dT, st)}${txt(xx + 29, yb - (o.T + o.dT) * st - 9, `+${f(o.dT)} K`, '', mid)}${txt(xx + 29, yb + 28, name, 'k', mid)}${txt(xx + 29, yb + 58, `${f(o.T, 1)} K`, 'b', mid)}`;
  P.ratios = svg(640, 322, `On the left, the air that enters the first stage, at ${f(M.first.T, 1)} K, and the last, at ${f(M.last.T, 1)} K. Both do the same work. The first warms its air by ${f(M.first.dT)} K, the last by ${f(M.last.dT)} K, a much smaller part of its temperature. On the right, the pressure ratio of each of the ${f(M.N)} stages, as bars that start at 1. The first makes ${f(M.first.r, 2)} and the last only ${f(M.last.r, 2)}. Multiplied together they make about ${f(M.total)}.`,
    `${cue(0, `<path d="M14 ${yb}H252M286 ${yb}H628" class="ln2"/>${warm(36, M.first, 'first')}${B(0)}${txt(x(0), yb - (M.first.r - 1) * k - 10, f(M.first.r, 2), 'b')}${txt(x(0), yb + 28, 'first', 'k')}`)}
     ${cue(1, `${warm(164, M.last, 'last')}${txt(14, yb + 94, 'hot air warms less for the same work')}${txt(x(10) + 20, yb + 28, 'last', 'k', end)}`)}${cue(2, `${B(10)}${txt(x(10) + 22, yb - (M.last.r - 1) * k - 10, f(M.last.r, 2), 'b', end)}`)}${cue(3, `${M.stages.slice(1, 10).map((_, i) => B(i + 1)).join('')}${txt(626, 40, `multiplied: about ${f(M.total)}`, 'b', end)}`)}`, { css: RISE }); }
/* BACK. The invented compressor. 0: pressure ratio known. 5: the exit temperature. */
{ const E = M.ex, s = 0.26, y = 226, col = (x, T) => `${air(x, y, 72, T, 0, s)}${txt(x + 36, y - T * s - 14, `${f(T)} K`, 'b', mid)}`;
  P.back = svg(460, 266, `A small compressor. Air comes in at ${f(E.T)} K, the pressure ratio is ${f(E.pr)}, the temperature ratio is ${f(E.ratio, 2)}, and the air leaves at ${f(E.out)} K.`,
    `<path d="M20 ${y}H440" class="ln2"/>${cue(0, `${col(50, E.T)}${txt(86, y + 32, 'in', 'k', mid)}${arr(150, 144, 306, 144)}${txt(228, 116, `pressure × ${f(E.pr)}`, '', mid)}`)}${cue(4, `${txt(228, 177, 'temperature', '', mid)}${txt(228, 212, `× ${f(E.ratio, 2)}`, 'b', mid)}`)}${cue(5, `${col(330, E.out)}${txt(366, y + 32, 'out', 'k', mid)}`)}`, { cls: 'fr' }); }
/* BLADES. Left: the ring the air fills, from the front (radius and blade height to one scale). Right: the blades from the side, all heights
   to one scale, larger than the ring's; lengths along the shaft are drawn. Each gap holds the same number of dots: the same mass flow in
   less and less room. 0: the ring and the rows. 1: denser. 3: the heights. */
{ const s = 1060, y = 106, X = 232, pw = 35.6, bw = 14, h = i => M.stages[i].h * s, px = i => X + i * pw, wall = k => 'M' + M.stages.map((o, i) => `${r1(px(i) + bw / 2)} ${r1(y + k * h(i) / 2)}`).join('L');
  const dots = M.stages.slice(1).map((o, i) => { const hh = (h(i) + h(i + 1)) / 2; return [0, 1, 2].map(j => `<circle cx="${r1(px(i) + bw + (pw - bw) / 2)}" cy="${r1(y + (j - 1) * hh * .33)}" r="3.4" class="pt"/>`).join(''); }).join('');
  const cx = 100, q = 200, rr = A.RM * q, hq = M.first.h * q, disc = r => `M${cx - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  P.blades = svg(640, 252, `On the left, the ring the air fills, seen from the front, with its mean radius r and the blade height. On the right, the ${f(M.N)} rows of moving blades from the side, with their heights to one scale, larger than the ring’s. Between the rows, the same number of dots fits into less and less room: the air gets denser from front to back. The first blade is ${f(M.first.h * 100, 1)} cm high and the last ${f(M.last.h * 100, 1)} cm.`,
    `${cue(0, `<path d="${disc(r1(rr + hq / 2))}${disc(r1(rr - hq / 2))}" fill-rule="evenodd" class="soft"/><path d="M${cx} ${y}H${r1(cx - rr)}" class="ln"/><circle cx="${cx}" cy="${y}" r="4" class="solid"/>${txt(cx - 20, y - 10, 'r', 'b', mid)}<path d="M${cx} ${r1(y + rr - hq / 2)}V${r1(y + rr + hq / 2)}" class="ln"/>${txt(cx, y + rr + hq / 2 + 30, 'blade height', 'b', mid)}
     <path d="${wall(-1)}" class="ln2"/><path d="${wall(1)}" class="ln2"/>${M.stages.map((o, i) => `<rect x="${r1(px(i))}" y="${r1(y - h(i) / 2)}" width="${bw}" height="${r1(h(i))}" class="soft"/>`).join('')}`)}${cue(1, dots)}
     ${cue(3, `${txt(X, y + h(0) / 2 + 32, `${f(M.first.h * 100, 1)} cm`, 'b')}${txt(628, y + 52, `${f(M.last.h * 100, 1)} cm`, 'b', end)}`)}${txt(X, 244, 'front', 'k')}${txt(628, 244, 'back', 'k', end)}`, { cls: 'fr' }); }
/* CLOSE. The staircase again, with larger letters: the player draws it small, under the card. 0: eleven steps reach the work. 2: the new work is higher. */
{ const y = 274, x = 100, w = 28, H0 = K(A.HPC_DH) * e, top = y - K(A.NEW_DH) * e;
  P.close = svg(460, 328, `The staircase of ${f(M.N)} equal steps. A broken line above it shows the work a later engine needs: about 10 percent more. How many steps reach it is the question.`,
    `${cue(0, `<path d="M60 ${y}H440" class="ln2"/>${stairs(x, y, w, M.N, K(M.dh1))}${txt(250, y + 42, `${f(M.N)} stages`, 'b', mid)}`)}
     ${cue(2, `<path d="M60 ${r1(top)}H440" class="dash"/>${txt(60, top + 44, '10 % more', 'b')}${txt(60, top + 84, 'work: ?', 'b')}`)}`, { cls: 'close', css: 'svg.m3.m3.close text{font-size:32px}' }); }
})();
