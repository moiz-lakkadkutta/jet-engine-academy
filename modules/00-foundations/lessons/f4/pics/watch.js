/* f4 pictures · the Watch, in the order of the steps. No picture answers the question beside it: the answer is in a q1 group. */
(function () {
'use strict';
const M = window.F4, A = M.A, P = window.F4P, { cue, q0, q1, txt, svg, arr, chart, dial, shaft, bar, f } = P;
/* 0, 1: the levers are forward, the thrust is not there */
P.hook = svg(212, 'Two dials. The levers are already fully forward, the thrust is still low.',
  `${dial(94, 92, 66, 100, 'levers')}${dial(266, 92, 66, A.FROM, 'thrust', 1)}${cue(3, txt(180, 204, 'waiting…', 'b', 'middle'))}`);
P.guess = svg(196, `The thrust dial stands at ${A.FROM} percent. How long until it shows ${A.GOAL} percent?`,
  `${dial(180, 92, 66, A.FROM, 'thrust')}${txt(20, 186, `${A.FROM} %`, 'b')}${arr(76, 179, 274, 179)}${txt(344, 186, `${A.GOAL} %`, 'b', 'end')}`);
/* 2: two torques on one shaft; what is left over speeds it up */
P.torque = svg(236, 'One shaft. The turbine turns it, the fan and the compressors hold it back. When the turbine turns harder, the difference between the two is the spare torque.',
  `${shaft(62)}${cue(1, `${bar(8, 156, 200, 'mid')}${txt(216, 173, 'fan holds back', 'k')}`)}${cue(2, bar(8, 186, 200, 'solid') + txt(8, 228, 'turbine turns', 'k'))}${cue(4, `${bar(208, 186, 64, 'solid')}<path class="dash" d="M208 150V212"/>`)}${cue(4, txt(280, 203, 'spare', 'b'))}`);
/* 3: how hard a heavy fan is to speed up */
P.inertia = svg(190, `ESN 011’s fan and its shaft have an inertia of ${f(M.J)} kilogram square metres. The spare torque is ${f(M.torque, 2)} kilonewton metres. How fast does the speed grow?`,
  `${shaft(62)}${cue(1, txt(76, 34, `inertia ${f(M.J)} kg·m²`, 'b'))}${cue(3, txt(76, 106, `spare ${f(M.torque, 2)} kN·m`, 'b'))}<g>${q0(txt(76, 182, 'speeds up by ? rad/s²', 'b'))}${q1(txt(76, 182, `${f(1000 * M.torque / M.J, 1)} rad/s²`, 'b'))}</g>`, `The speed grows by ${f(1000 * M.torque / M.J, 1)} radians per second, every second.`);
/* 4: why the fuel computer holds back */
P.limit = svg(190, 'The fuel the pilot asks for, and the fuel the engine gets. The fuel computer lets it rise only slowly. Why?',
  `<path class="ax" d="M20 20V150H346"/><path class="dash" d="M20 130H60V44H340"/>${txt(76, 36, 'the lever asks for this', 'k')}<path class="ln" d="M20 130H60C150 122 190 52 340 47"/>${txt(170, 128, 'the engine gets this', 'b')}${txt(346, 176, 'time', 'k', 'end')}`);
/* 5, 6: the tea. The gap to the room is what counts */
{ const C = chart(230, 60, 100, 'minutes', '°C', [0, 20, 40, 60], [20, 90]), room = `<path class="dash" d="M52 ${C.Y(A.ROOM).toFixed(1)}H346"/>`, gap = `<line class="ln" x1="62" y1="${(C.Y(A.TEA0) + 4).toFixed(1)}" x2="62" y2="${(C.Y(A.ROOM) - 4).toFixed(1)}" marker-end="url(#AH)"/>`;
P.tea = svg(230, `A cup of tea at ${A.TEA0} degrees in a room at ${A.ROOM} degrees. An arrow shows the gap between them. How fast does the tea cool at first?`,
  `${C.axes}${room}${txt(344, C.Y(A.ROOM) - 8, 'room', 'k', 'end')}${C.dot(0, A.TEA0)}${cue(4, `${gap}${q0(txt(84, C.Y(30), 'gap = ?', 'b'))}${q1(txt(150, C.Y(50), `gap ${M.G0} °C`, 'b'))}`)}${q1(C.line(t => A.TEA0 - M.cool * t, 0, A.TEATAU, 'dash', 1) + txt(150, C.Y(82), `${f(M.cool, 1)} °C a minute`, 'b'))}`, `The gap is ${M.G0} degrees. The tea cools by ${f(M.cool, 1)} degrees a minute at first. At that rate it would reach the room after ${A.TEATAU} minutes, one tau.`);
const two = [1, 2].map(k => `${C.dot(k * A.TEATAU, M.tea(k * A.TEATAU))}`);
P.curve = svg(230, `The tea’s temperature against time. After ${A.TEATAU} minutes ${f(100 * M.e1)} percent of the gap is left, after ${2 * A.TEATAU} minutes ${f(100 * M.e2)} percent.`,
  `${C.axes}${room}${C.line(M.tea, 0, 60)}${cue(0, `${two[0]}${txt(C.X(20) + 12, C.Y(M.tea(20)) - 6, `${f(100 * M.e1)} % left`, 'b')}`)}${cue(1, `${two[1]}${txt(C.X(40) + 4, C.Y(M.tea(40)) - 14, `${f(100 * M.e2)} % left`, 'b')}`)}${q1(C.dot(10, M.tea10))}`, `After 10 minutes the tea is at ${f(M.tea10, 1)} degrees.`); }
/* 7: the curve in letters */
P.letters = svg(210, 'A gap that shrinks with time, from G at the start. What is it after a time t?',
  (C => `<path class="ax" d="M52 24V170H350"/>${C.line(t => 100 * Math.exp(-t / 20), 0, 60)}${txt(20, 44, 'G', 'b')}<path class="dash" d="M${C.X(24).toFixed(1)} 170V${C.Y(100 * Math.exp(-1.2)).toFixed(1)}"/>${C.dot(24, 100 * Math.exp(-1.2))}${txt(C.X(24), 194, 't', 'b', 'middle')}${q0(txt(C.X(24) + 12, C.Y(44), 'gap = ?', 'b'))}${q1(txt(C.X(24) + 12, C.Y(44), 'G × e^(−t/τ)', 'b'))}${txt(350, 194, 'time', 'k', 'end')}`)(chart(210, 60, 105, '', '', [], [])));
/* 8, 9: the fan on its last stretch */
{ const C = chart(220, 5, 100, 'seconds', '% speed', [0, 1, 2, 3, 4, 5], [50, 100]), goal = `<path class="dash" d="M52 ${C.Y(100).toFixed(1)}H346"/>`, n0 = 100 - M.hand, g = t => 100 - M.left(M.hand, t);
P.fan = svg(220, 'The fan close to its new speed. The gap that is left gets smaller, and the fan speeds up more and more slowly. The gap halves again and again.',
  `${C.axes}${goal}${C.line(g, 0, 5)}${cue(1, C.dot(0, n0))}${q1([1, 2, 3].map(k => C.dot(k * M.half, g(k * M.half))).join('') + txt(200, C.Y(62), `half every ${f(M.half, 1)} s`, 'b', 'middle'))}`, `The gap halves every ${f(M.half, 1)} seconds.`);
P.wait = svg(220, `The last stretch: the gap to full speed shrinks from ${f(M.hand, 1)} to ${f(M.END, 1)} percent. How long does it take?`,
  `${C.axes}${goal}${C.line(g, 0, 5)}${C.dot(0, n0)}${txt(70, C.Y(n0) + 26, `gap ${f(M.hand, 1)} %`, 'b')}${txt(70, C.Y(n0) + 48, 'climb ends', 'k')}${q0(txt(344, C.Y(62), `until gap ${f(M.END, 1)} %: ?`, 'b', 'end'))}${q1(`${C.dot(M.last, A.N95)}${txt(344, C.Y(38), `gap ${f(M.END, 1)} % at ${f(M.last, 2)} s`, 'b', 'end')}`)}`, `The last stretch takes ${f(M.last, 2)} seconds.`); }
/* 10, 11: the whole answer to the lever */
{ const C = chart(230, 8, 100, 'seconds', '% speed', [0, 2, 4, 5, 8], [50, 100]), s = t => M.speed(A.N15, t), tc = M.climbT;
const base = `${C.axes}<path class="dash" d="M52 ${C.Y(100).toFixed(1)}H346"/>`;
P.whole = svg(230, `ESN 011’s fan speed after the lever moves, from ${A.FROM} percent thrust: a steady climb of ${f(tc, 1)} seconds, then the last stretch. ${A.GOAL} percent thrust comes after ${f(M.t15, 2)} seconds, just inside the ${A.RULE} seconds of the rule.`,
  `${base}${cue(1, `${C.dot(0, A.N15)}${C.line(s, 0, tc, 'ln', 1)}${txt(C.X(1) + 12, C.Y(32), 'climb', 'b')}${txt(60, C.Y(12), `${A.FROM} % thrust`, 'k')}`)}${cue(3, `${C.line(s, tc, 8)}${txt(C.X(A.RULE) - 6, C.Y(57), 'last stretch', 'b', 'end')}`)}${cue(4, `<path class="dash" d="M${C.X(A.RULE).toFixed(1)} 34V190"/>${C.dot(M.t15, A.N95)}${txt(C.X(A.RULE) + 8, C.Y(30), `${f(M.t15, 2)} s`, 'b')}`)}`);
P.end = svg(230, `Three starting speeds on the approach. The slower the fan turns, the later ${A.GOAL} percent thrust comes. Which is the slowest that still meets ${A.RULE} seconds?`,
  `${base}<path class="dash" d="M${C.X(A.RULE).toFixed(1)} 34V190"/>${[A.GROUND, 40, 60].map(n0 => C.line(t => M.speed(n0, t), 0, 8, 'ln')).join('')}${txt(C.X(A.RULE) - 8, C.Y(18), 'which start?', 'b', 'end')}`).replace('class="f4"', 'class="f4 lg"'); }   /* smaller beside the last card: larger letters */
})();
