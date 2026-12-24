/* f3 pictures · arrows: an arrow and its parts, nose to tail, the wind at the blade, the dot product, power. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f, r1 } = P;
P.parts = svg(440, 280, 'A slanted arrow drawn as the long side of a right triangle. Its part across is the side next to the angle: the size times the cosine. Its part down is the side opposite the angle: the size times the sine.',
  G(A(80, 50, [240, 160]) + T(186, 158, 'size', 'n b', 'end') + `<path d="M140 50A60 60 0 0 1 130 83" class="ax"/>` + T(150, 80, 'angle', 'k'), 0, 0) + G(A(80, 50, [240, 0], 'w'), 1, 2) + G(A(320, 50, [0, 160], 'w'), 1, 3)
  + G(T(200, 34, 'size × cos', 'n', 'middle') + T(332, 136, 'size × sin', 'n'), 4, 4));
/* 1 unit = 50 px */
P.add = svg(440, 280, 'Two pushes: arrow [3, 1] kilonewtons with arrow [1, 2] kilonewtons at its tip. From the start to the end is [4, 3], and its size is 5 kilonewtons.',
  G(A(70, 50, [165, 55], 'w') + T(150, 56, '[3, 1] kN', 'k'), 0, 0) + G(A(235, 105, [55, 110], 'w') + T(278, 150, '[1, 2] kN', 'k'), 0, 0)
  + G(A(70, 50, [220, 165]) + T(150, 168, '[4, 3] kN', 'n b', 'end'), 1, 1) + G(T(220, 262, '√(4² + 3²) = 5 kN', 'n b', 'middle'), 2, 2));
/* to scale: 0.46 px for each m/s. The blade's own arrow, then the same arrow turned round and added at the tip of the air's arrow */
const wx = F.Cx * .46, wy = F.U * .46, X0 = 150, Y0 = 140;
/* the fan from the front, small: 18 blade outlines (the GEnx fan has 18), the one on the right filled, with a dot half-way up it. It turns clockwise, so this blade moves down */
const FX = 372, FY = 226, FR = 46, HUB = FR * F.HT, MID = (FR + HUB) / 2, blade = i => `<path d="M${r1(HUB)} -2.500Q${r1(MID)} -5 ${FR} -4.500L${FR} 3Q${r1(MID)} 3.500 ${r1(HUB)} 2.500Z" transform="translate(${FX} ${FY}) rotate(${i * 20})" class="${i ? 'thin' : 'ink'}"/>`;
const fan = `${Array.from({ length: 18 }, (_, i) => blade(i)).join('')}<circle cx="${FX}" cy="${FY}" r="${r1(HUB)}" class="box"/>`;
P.wind = svg(440, 280, `The fan from the front, with a dot half-way up one blade. There the blade moves ${f(F.U, 1)} metres per second at right angles to the axis, drawn as down. The air moves ${f(F.Cx, 1)} metres per second along the axis. The blade's arrow, turned round, starts where the air's arrow ends. The wind that the blade feels goes from the start to the end.`,
  G(fan, 0, 0) + G(A(X0, Y0, [wx, 0], 'w') + T(X0 + wx + 10, Y0 + 22, `air ${f(F.Cx, 1)} m/s`, 'n'), 2, 2) + G(`<circle cx="${r1(FX + MID)}" cy="${FY}" r="3.500" class="dot"/>` + A(FX + MID, FY, [0, 40], 'w2') + A(X0, Y0, [0, wy], 'w') + T(X0 - 14, 208, 'blade', 'n', 'end') + T(X0 - 14, 234, `${f(F.U, 1)} m/s`, 'n', 'end'), 1, 1)
  + G(A(X0 + wx, Y0, [0, -wy], 'w') + T(X0 + wx + 14, 66, 'blade,', 'n') + T(X0 + wx + 14, 92, 'turned round', 'n'), 3, 3)
  + G(A(X0, Y0, [wx * .98, -wy * .98]) + T(X0 + 14, 66, 'wind felt', 'n b', 'end'), 3, 3) + now(T(X0 + 14, 94, '? m/s', 'n b', 'end')) + done(T(X0 + 14, 94, `${f(F.Wrel, 1)} m/s`, 'n b', 'end')),
  { css: 'svg.f3p .thin{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:1;opacity:.6}svg.f3p .dot{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:2}', done: `The wind the blade feels is ${f(F.Wrel, 1)} metres per second.` });
P.dot = svg(440, 280, 'Two arrows, a and b, from one point. A dashed line drops from the tip of a to b, and a bracket marks how much of a lies along b. A longer bracket marks the size of b. The dot product is the first length times the second.',
  G(A(60, 180, [320, 0], 'w') + T(396, 187, 'b', 'n b'), 0, 0) + G(A(60, 180, [200, -120]) + T(250, 46, 'a', 'n b', 'middle'), 0, 0) + G(L(260, 64, 260, 180) + `<path d="M60 194V204H260V194" class="ax"/>` + T(160, 232, 'a along b', 'n', 'middle'), 0, 0)
  + G(`<path d="M116 180A56 56 0 0 0 108 151" class="ax"/>` + T(126, 170, 'angle', 'k'), 1, 1) + G(`<path d="M60 236V246H380V236" class="ax"/>` + T(220, 272, 'size of b', 'n', 'middle'), 2, 2));
/* a jack pushes a landing gear leg down. The leg hangs from its hinge H; the jack holds it at Q, and Q moves at right angles to the leg. The drawing is made from the two arrows */
const [Fx, Fy] = F.A.F, [Vx, Vy] = F.A.V, uf = [Fx / F.size(F.A.F), Fy / F.size(F.A.F)], uv = [Vx / F.size(F.A.V), Vy / F.size(F.A.V)], H = [196, 22], leg = d => [H[0] - d * uv[1], H[1] + d * uv[0]], Q = leg(84), E = leg(136), up = (Q[1] - H[1]) / uf[1], J0 = [Q[0] - up * uf[0], H[1]], Jm = [Q[0] - .45 * up * uf[0], Q[1] - .45 * up * uf[1]];
const FL = 78, VL = 104, al = FL * F.dot(uf, uv), n2 = v => String(+v.toFixed(3));
P.power = svg(440, 288, `A landing gear leg hangs from its hinge. A jack pushes it down, and its force is a little steeper than the motion. Force [${F.A.F.join(', ')}] kilonewtons and velocity [${F.A.V.join(', ')}] metres per second. Across times across is ${n2(Fx * Vx)}, down times down is ${n2(Fy * Vy)}. Together, ${F.power} kilowatts.`,
  G(`<rect x="60" y="8" width="190" height="10" rx="3" class="box"/>` + L(...H, ...E, 'leg') + L(...J0, ...Jm, 'tube') + L(...Jm, ...Q, 'rod') + `<circle cx="${r1(E[0])}" cy="${r1(E[1])}" r="24" class="tyre"/><circle cx="${r1(E[0])}" cy="${r1(E[1])}" r="8" class="box"/>${[H, J0].map(p => `<circle cx="${r1(p[0])}" cy="${p[1]}" r="6" class="box"/>`).join('')}`, 0, 0)
  + G(A(...Q, uv.map(u => u * VL), 'w') + A(...Q, uf.map(u => u * FL)) + L(Q[0] + FL * uf[0], Q[1] + FL * uf[1], Q[0] + al * uv[0], Q[1] + al * uv[1]) + T(268, 122, 'motion', 'k') + T(268, 146, `[${F.A.V.join(', ')}] m/s`, 'k') + T(226, 178, `force [${F.A.F.join(', ')}] kN`, 'n b'), 1, 1)
  + G(T(20, 213, 'across', 'k') + T(108, 213, `${Fx} kN × ${Vx} m/s = ${n2(Fx * Vx)} kW`, 'n') + T(20, 243, 'down', 'k') + T(108, 243, `${Fy} kN × ${Vy} m/s = ${n2(Fy * Vy)} kW`, 'n'), 2, 2) + G(L(20, 253, 400, 253, 'ax') + T(20, 279, 'power', 'n b') + T(108, 279, `${F.power} kW`, 'n b'), 3, 3),
  { css: 'svg.f3p :is(.leg,.tube,.rod){stroke:var(--tri-2,var(--ink-2));stroke-linecap:round}svg.f3p .leg{stroke-width:9}svg.f3p .tube{stroke-width:11}svg.f3p .rod{stroke-width:5}svg.f3p .tyre{fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:8}' });
})();
