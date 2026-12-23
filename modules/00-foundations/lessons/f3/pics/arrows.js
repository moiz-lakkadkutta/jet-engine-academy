/* f3 pictures · arrows: an arrow and its parts, nose to tail, the wind at the blade, the dot product, power. */
(function () {
'use strict';
const F = window.F3, P = window.F3P, { T, L, A, G, now, done, svg, f } = P;
P.parts = svg(440, 280, 'A slanted arrow drawn as the long side of a right triangle. Its part across is its size times the cosine of the angle; its part down is its size times the sine.',
  G(A(80, 50, [240, 160]) + T(186, 158, 'size', 'n b', 'end'), 0, 0) + G(A(80, 50, [240, 0], 'w') + A(320, 50, [0, 160], 'w'), 1, 1)
  + G(`<path d="M140 50A60 60 0 0 1 130 83" class="ax"/>` + T(150, 80, 'angle', 'k'), 2, 2) + G(T(200, 34, 'size × cos', 'n', 'middle'), 3, 3) + G(T(332, 136, 'size × sin', 'n'), 4, 4));
/* 1 unit = 50 px */
P.add = svg(440, 280, 'Two pushes: arrow [3, 1] kilonewtons with arrow [1, 2] kilonewtons at its tip. From the start to the end is [4, 3], and its size is 5 kilonewtons.',
  G(A(70, 50, [165, 55], 'w') + T(150, 56, '[3, 1] kN', 'k'), 0, 0) + G(A(235, 105, [55, 110], 'w') + T(278, 150, '[1, 2] kN', 'k'), 0, 0)
  + G(A(70, 50, [220, 165]) + T(150, 168, '[4, 3] kN', 'n b', 'end'), 1, 1) + G(T(220, 262, '√(4² + 3²) = 5 kN', 'n b', 'middle'), 2, 2));
/* to scale: 0.46 px for each m/s. The blade's own arrow, then the same arrow turned round and added at the tip of the air's arrow */
const wx = F.Cx * .46, wy = F.U * .46, X0 = 150, Y0 = 140;
P.wind = svg(440, 272, `The air moves ${f(F.Cx, 1)} metres per second along the axis. The blade moves ${f(F.U, 1)} metres per second at right angles to it. The blade's arrow, turned round, starts where the air's arrow ends. The wind that the blade feels goes from the start to the end.`,
  G(A(X0, Y0, [wx, 0], 'w') + T(X0 + wx + 10, Y0 + 22, `air ${f(F.Cx, 1)} m/s`, 'n'), 1, 1) + G(A(X0, Y0, [0, wy], 'w') + T(X0 - 14, 208, 'blade', 'n', 'end') + T(X0 - 14, 234, `${f(F.U, 1)} m/s`, 'n', 'end'), 1, 1)
  + G(A(X0 + wx, Y0, [0, -wy], 'w') + T(X0 + wx + 14, 66, 'blade,', 'n') + T(X0 + wx + 14, 92, 'turned round', 'n'), 2, 2)
  + G(A(X0, Y0, [wx * .97, -wy * .97]) + T(X0 + 14, 66, 'wind felt', 'n b', 'end'), 2, 2) + now(T(X0 + 14, 94, '? m/s', 'n b', 'end')) + done(T(X0 + 14, 94, `${f(F.Wrel, 1)} m/s`, 'n b', 'end')),
  { done: `The wind the blade feels is ${f(F.Wrel, 1)} metres per second.` });
P.dot = svg(440, 280, 'Two arrows, a and b, from one point. A dashed line drops from the tip of a to b, and a bracket marks how much of a lies along b. A longer bracket marks the size of b. The dot product is the first length times the second.',
  G(A(60, 180, [320, 0], 'w') + T(396, 187, 'b', 'n b'), 0, 0) + G(A(60, 180, [200, -120]) + T(250, 46, 'a', 'n b', 'middle'), 0, 0) + G(L(260, 64, 260, 180) + `<path d="M60 194V204H260V194" class="ax"/>` + T(160, 232, 'a along b', 'n', 'middle'), 0, 0)
  + G(`<path d="M116 180A56 56 0 0 0 108 151" class="ax"/>` + T(126, 170, 'angle', 'k'), 1, 1) + G(`<path d="M60 236V246H380V236" class="ax"/>` + T(220, 272, 'size of b', 'n', 'middle'), 2, 2));
P.power = svg(440, 236, `Force [${F.A.F.join(', ')}] kilonewtons and velocity [${F.A.V.join(', ')}] metres per second. Across times across is 80, down times down is 30. Together, ${F.power} kilowatts.`,
  G(T(30, 48, 'force', 'k') + T(128, 48, `[${F.A.F.join(', ')}] kN`, 'n m') + T(30, 88, 'velocity', 'k') + T(128, 88, `[${F.A.V.join(', ')}] m/s`, 'n m'), 1, 1)
  + G(T(30, 144, 'across', 'k') + T(128, 144, '4 kN × 20 m/s = 80 kW', 'n m') + T(30, 178, 'down', 'k') + T(128, 178, '3 kN × 10 m/s = 30 kW', 'n m'), 2, 2) + G(L(30, 192, 410, 192, 'ax') + T(30, 222, 'power', 'n b') + T(128, 222, `${F.power} kW`, 'n b'), 2, 2));
})();
