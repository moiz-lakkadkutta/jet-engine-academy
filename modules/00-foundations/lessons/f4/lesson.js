/* f4 · Watch: "Why an engine answers slowly". Plan v2: at most 4 minutes to listen, the learner computes the rate, the value and the
   waiting time, and writes the curve; every number computed. Numbers: calc.js (JetRef + declared assumptions).
   check.mjs enforces calc/lit, asserts and the M1C classes; test/referee.mjs checks the results against the engine model. */
(function () {
'use strict';
const LP = window.LP, M = window.F4, A = M.A, f = LP.f, P = window.F4P, acc = 1000 * M.torque / M.J;
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off fan speed and the inertia of the fan’s shaft; fan speed against thrust from the course’s engine model, standing on the ground',
  `Assumptions: the fuel computer allows at most ${f(A.CLIMB)} % of take-off speed each second; time constant ${f(A.TAU, 1)} s near the end; idle on the ground at ${f(A.GROUND)} % speed. A real engine starts more slowly still`,
  '14 CFR 33.73(b), power or thrust response, and 14 CFR 25.119, landing climb: ecfr.gov, text of 1 January 2026',
  'Saravanamuttoo et al., Gas Turbine Theory, the chapter on off-design performance (transients); Walsh and Fletcher, Gas Turbine Performance, the chapter on transient performance'];

const B = [
{ ch: 0, pic: P.hook, tone: ['curious', null, null, null],
  say: 'A pilot is about to land, but decides to climb away and try again. That is normal, and safe. The levers go forward... and the thrust is not there yet! Our engine, ESN 011, has to speed up first. How long does the pilot wait?',
  more: `The rules for airliners count on this wait. The makers must show that the airliner can still climb after a broken-off landing. For that they may count only the thrust that is there ${f(A.LAND)} seconds after the levers start to move. The engine has its own, stricter rule, and you will meet it now.` },
{ ch: 0, pic: P.guess,
  ask: { guess: true, q: `ESN 011 makes ${f(A.FROM)} % of its take-off thrust. The levers go fully forward. How long until it makes ${f(A.GOAL)} %?`, choices: ['About half a second', 'About 5 seconds', 'About 20 seconds'], ans: 1,
    whyNot: ['The levers can move that fast. The engine cannot speed up that fast.', '', 'That is far too long: the rule for engines allows 5 seconds.'],
    why: `You will work it out: ${f(M.t15, 2)} seconds in our model. The rule allows ${f(A.RULE)} seconds, standing still on the ground.` },
  tone: 'encouraging', say: 'Guess first. How long does it take, from a little thrust to almost all of it?' },

{ ch: 1, pic: P.torque, eq: [['s|spare torque|v', 'e|=|o', 'b|turbine − fan|v']],
  say: 'Torque is a turning force. The fan and its compressor hold the shaft back. The turbine turns it forward. At a steady speed, the two are equal. More fuel makes the turbine turn harder, and some torque is left over: the spare torque. Only that part speeds the fan up.',
  more: 'Think of a bicycle. At a steady speed, your legs only balance the wind. To go faster you must push harder than the wind does, and only the extra push speeds you up. Torque is measured in newton metres: the force times its distance from the middle of the shaft.' },
{ ch: 1, pic: P.inertia, eq: [['a|speed-up|v', 'e|=|o', 'b|spare ÷ inertia|v']],
  ask: { q: `The fan and everything on its shaft have an inertia of ${f(M.J)} kg·m². The spare torque is ${f(M.torque, 2)} kN·m. By how many rad/s does the speed grow, every second?`, num: acc, tol: acc * 0.01, unit: 'rad/s²',
    vals: [['spare torque', M.torque, 'kN·m'], ['inertia', M.J, 'kg·m²']],
    hints: ['Spare torque ÷ inertia.', 'Change kN·m into N·m first: × 1,000.'],
    traps: [[M.torque / M.J, 'That is with kilonewton metres. Change them into newton metres: × 1,000.'], [M.J / (1000 * M.torque), 'Inverted: put the torque on top and the inertia below.'], [M.J / M.torque, 'Inverted: put the torque on top and the inertia below.'], [M.torque * M.J, 'Divide, do not multiply: more inertia means a slower speed-up.'], [M.rpmS, 'That is in rpm each second. The question asks for rad/s each second.']],
    why: `${f(M.torque, 2)} × 1,000 N·m ÷ ${f(M.J)} kg·m² = ${f(acc, 1)} rad/s every second. That is ${f(M.rpmS)} rpm more each second, or ${f(A.CLIMB)} % of the take-off speed.` },
  more: `Inertia says how hard it is to change a spin. It counts the mass, and also how far out the mass sits: twice as far out counts four times. That is why a wide fan answers slowly. The unit rad/s is the spin from unit f1: one turn is about ${f(2 * Math.PI, 2)} radians. ESN 011’s fan turns at ${f(M.N1)} rpm at take-off. The spare torque here is not measured: we worked it back from the climb that we assume, and you will meet that in the next step.`,
  tone: 'encouraging', say: 'How fast does it speed up? That depends on the inertia: how hard a spin is to change. A wide, heavy fan has a lot. Divide the spare torque by the inertia. Your turn!' },
{ ch: 1, pic: P.limit,
  say: `So why not give it more fuel? Too much, too soon, and the engine gets too hot, or its compressor stops pumping smoothly. So a computer lets the fuel rise slowly. The core speeds up first, and the fan follows. In our model, it gains at most ${f(A.CLIMB)} percent of its take-off speed, every second.`,
  more: `The core is the inner part of the engine, with its own shaft. Its hot gas drives the turbine of the fan. When a compressor stops pumping smoothly, the air can even run backwards. Engineers call that surge, and unit m4 is about it. The ${f(A.CLIMB)} percent is our own assumption. We chose it so that the engine just meets its rule. A real engine is slower at low speed and quicker in the middle.` },

{ ch: 2, pic: P.tea, eq: [['r|rate|v', 'e|=|o', 'b|gap ÷ τ|v']],
  ask: { q: `The tea is at ${f(A.TEA0)} °C and the room at ${f(A.ROOM)} °C. The time constant τ is ${f(A.TEATAU)} minutes. How fast does the tea cool now?`, num: M.cool, tol: 0.02, unit: '°C/min',
    vals: [['tea', A.TEA0, '°C'], ['room', A.ROOM, '°C'], ['τ', A.TEATAU, 'min']],
    hints: ['First the gap: tea − room.', 'Then gap ÷ τ.'],
    traps: [[A.TEA0 / A.TEATAU, 'Use the gap to the room, not the tea’s own temperature.'], [A.TEATAU / M.G0, 'Inverted: the gap goes on top.'], [M.G0 * A.TEATAU, 'Divide the gap by τ, do not multiply.'], [M.G0, 'That is the gap. Now divide it by τ.'], [-M.cool, 'The size is right. We ask how fast, so leave out the minus.']],
    why: `The gap is ${f(A.TEA0)} − ${f(A.ROOM)} = ${f(M.G0)} °C. ${f(M.G0)} ÷ ${f(A.TEATAU)} = ${f(M.cool, 1)} °C each minute. Later the gap is smaller, so the tea cools more slowly.` },
  more: `τ is the Greek letter tau. In the picture, the first rate is a straight line. It would reach the room after one τ. The real tea slows down, so it takes longer. A big mug has a longer τ than a small cup. The rule works in both directions: a cold drink warms up to the room in the same way. Then you take the gap away from the goal: a drink still 5 °C below a room at ${f(A.ROOM)} °C is at ${f(A.ROOM - 5)} °C.`,
  tone: 'curious', say: 'Near full speed, another rule takes over. A cup of tea shows it. Hot tea cools fast. Tea that is only a little warm cools slowly. What counts is the gap to the room. The rate is the gap, divided by the time constant, tau. If the tea kept its first rate, it would reach the room in exactly one tau. How fast does this tea cool?' },
{ ch: 2, pic: P.curve, eq: [['g|gap left|v', 'e|=|o', 'b|first gap × e^(−t/τ)|v']],
  ask: { q: `An example: after 5 minutes the gap left is ${f(M.G0)} × 2.718^(−5/${f(A.TEATAU)}) = ${f(M.gap5, 1)} °C, so the tea is at ${f(M.tea5, 1)} °C. Now you: how hot is the tea after 10 minutes?`, num: M.tea10, tol: 0.35, unit: '°C',
    vals: [['first gap', M.G0, '°C'], ['room', A.ROOM, '°C'], ['τ', A.TEATAU, 'min'], ['e', 2.718, '']],
    hints: ['10 ÷ 20 is half a τ. Type 2.718^(−0.5) and multiply by the first gap.', 'That is the gap. The tea is that much warmer than the room.'],
    traps: [[M.tea10 - A.ROOM, 'That is the gap that is left. Add the room’s temperature.'], [A.TEA0 * Math.exp(-0.5), 'Shrink the gap, not the tea’s own temperature. Then add the room.'], [A.TEA0 - 10 * M.cool, 'That keeps the first rate for all 10 minutes. The rate falls as the gap shrinks.'], [A.ROOM + M.G0 * (1 - Math.exp(-0.5)), 'That is the part that is gone. You want the part that is left.'], [A.ROOM + M.G0 * M.e2, 'The power is −t/τ, so −10/20, not −20/10.']],
    why: `2.718^(−0.5) is ${f(Math.exp(-0.5), 3)}. The gap left is ${f(M.G0)} × ${f(Math.exp(-0.5), 3)} = ${f(M.tea10 - A.ROOM, 1)} °C, so the tea is at ${f(M.tea10, 1)} °C.` },
  more: `Why e? Something that shrinks at a rate equal to its own size, divided by τ, always follows this curve. The number e is about 2.718. A minus in the power means divide: e^(−1) is 1 ÷ 2.718, or ${f(M.e1, 2)}. After three τ only ${f(100 * M.e1 ** 3)} percent of the gap is left.`,
  say: `Wait one tau, and ${f(100 * M.e1)} percent of the gap is left. Wait two, and ${f(100 * M.e2)} percent is left. The number behind it is called e: about 2.718. Raise it to minus time over tau, and you get the share that is left. How hot is the tea after ten minutes?` },
{ ch: 2, pic: P.letters,
  ask: { q: 'A gap starts at G and shrinks with the time constant τ. Write the gap that is left after a time t. Type T for τ.', expr: 'G*e^(-t/T)', placeholder: 'your formula', vars: { G: [5, 80], e: [2.718, 2.718], t: [1, 9], T: [1, 20] }, formulaHint: src => /exp/i.test(src) ? 'Write exp(…) as e^(…).' : null,
    hints: ['In words: gap left = first gap × share left.', 'The share is e to a power. The power is minus time over τ, in brackets.'],
    traps: [['G*e^(t/T)', 'Without the minus the gap grows.'], ['G*e^(-T/t)', 'Inverted: the time goes on top, τ below.'], ['G*e^-t/T', 'Put the whole power in brackets: e^(−t/T).'], ['G*(1-e^(-t/T))', 'That is the part that is gone. You want what is left.'], ['e^(-t/T)', 'That is only the share. Multiply it by the first gap, G.'], ['G/T', 'That is the first rate, not the gap after a time t.'], ['G-G*t/T', 'That keeps the first rate all the time. The rate falls as the gap shrinks.']],
    why: 'Gap = G × e^(−t/τ). At the start t is 0, the share is 1, and the gap is G. Later the share gets smaller, but never quite reaches 0.' },
  more: 'You can check it with the slope from unit f2. The slope of this curve, at any time, is the gap at that time divided by τ, with a minus because it falls. That is the rule you started from. A rule for a rate, like this one, is called a differential equation. The curve is its solution. If you can integrate, you can find it yourself: put the gap on one side and the time on the other, and integrate both. You get ln(gap) = −t/τ + a constant, and the constant is ln(G).',
  tone: 'encouraging', say: 'Now write it in letters, for any gap. The same line works for tea, for a hot blade, and for our fan.' },

{ ch: 3, pic: P.fan,
  ask: { q: `Near full speed the fan’s τ is ${f(A.TAU, 1)} s. The gap falls from 20 % to 10 % in ${f(M.half, 1)} s. When is it down to 5 %, counted from the start?`, choices: [`After ${f(1.5 * M.half, 2)} s: half the gap takes half the time`, `After ${f(2 * M.half, 1)} s: every halving takes the same time`, `After ${f(4 * M.half, 1)} s: each halving takes longer than the last`], ans: 1,
    hints: ['With half the gap, the fan also speeds up only half as fast.'],
    whyNot: ['Half the gap, yes. But the fan now also closes it at half the rate.', '', 'The rate halves, but so does the gap. The two cancel.'],
    why: `Half the gap at half the rate takes the same time. So every halving takes ${f(M.half, 1)} s, and two take ${f(2 * M.half, 1)} s.` },
  more: 'Why does the spare torque fade for a fan? As it speeds up, the fan pushes more air and holds the shaft back harder. Close to the new speed, the spare torque is roughly in step with the gap: half the gap, half the spare torque. The inertia stays the same. So the rate is in step with the gap too, and that is the tea’s rule: rate = gap ÷ τ. The core is closing its own gap at the same time. So this τ stands for the whole engine, not for the fan alone.',
  tone: 'curious', say: 'Our fan does the same. The closer it gets to its new speed, the less spare torque is left. So the gap and the rate shrink together. The gap falls by half. How long until it falls by half again?' },
{ ch: 3, pic: P.wait, eq: [['t|time|v', 'e|=|o', 'b|τ × ln(first ÷ last gap)|v']],
  ask: { q: `First the fan climbs steadily, by ${f(A.CLIMB)} % each second. The last stretch starts when gap ÷ τ is down to that same rate: at a gap of ${f(A.CLIMB)} × ${f(A.TAU, 1)} = ${f(M.hand, 1)} %. It ends at a gap of ${f(M.END, 1)} %, where ESN 011 makes ${f(A.GOAL)} % thrust. How long does it take?`, num: M.last, tol: 0.03, unit: 's',
    vals: [['first gap', M.hand, '%'], ['last gap', M.END, '%'], ['τ', A.TAU, 's']],
    hints: ['First divide the gaps: first ÷ last.', 'Press ln, then multiply by τ.'],
    traps: [[Math.log(M.hand / M.END), 'That is in time constants. Multiply by τ for seconds.'], [A.TAU * Math.log10(M.hand / M.END), 'That is the log key. Use ln.'], [A.TAU * M.hand / M.END, 'Press ln on the ratio before you multiply by τ.'], [Math.log(M.hand / M.END) / A.TAU, 'Multiply by τ, do not divide.'], [(M.hand - M.END) / A.CLIMB, 'That is the steady climb. On the last stretch the rate falls.']],
    why: `${f(M.hand, 1)} ÷ ${f(M.END, 1)} = ${f(M.hand / M.END, 2)}, and ln of that is ${f(Math.log(M.hand / M.END), 3)}. Times ${f(A.TAU, 1)} s, that is ${f(M.last, 2)} s.` },
  more: `ln asks: to what power must I raise e to get this number? It undoes e, as a square root undoes a square. Take the curve, divide by the first gap, and use ln on both sides: the time comes out.`,
  say: 'Now turn the question round: how long until the gap is small enough? The key called ln undoes the number e. Divide the first gap by the last one. Press ln, and multiply by tau.' },
{ ch: 3, pic: P.whole, eq: [['t|climb|v', 'e|=|o', `b|(${f(100 - M.hand, 1)} − ${f(A.N15, 1)}) ÷ ${f(A.CLIMB)}|v`]],
  say: `Put the two parts together. First a steady climb, up to a gap of ${f(M.hand, 1)} percent: about ${f(M.climbT, 0)} seconds. There the gap, divided by tau, gives the same rate. Then the last stretch: about ${f(M.last, 0)} more. In all: ${f(M.t15, 2)} seconds. The rule allows ${f(A.RULE)}: we chose the climb so that it just fits.`,
  more: `At ${f(A.FROM)} % thrust the fan already turns at ${f(A.N15, 1)} % of its take-off speed: that is where the climb starts. The parts meet where gap ÷ τ is ${f(A.CLIMB)} % each second: at a gap of ${f(A.CLIMB)} × ${f(A.TAU, 1)} = ${f(M.hand, 1)} %. So the climb goes from ${f(A.N15, 1)} % up to 100 − ${f(M.hand, 1)} = ${f(100 - M.hand, 1)} %. That is ${f(100 - M.hand - A.N15, 1)} %, and ÷ ${f(A.CLIMB)} it takes ${f(M.climbT, 2)} seconds. The rule asks for ${f(A.GOAL)} % thrust in no more than ${f(A.RULE)} seconds, standing still. It starts from flight idle. An engine without a fixed flight idle starts from at most ${f(A.FROM)} % thrust. From idle on the ground, at ${f(A.GROUND)} percent speed, it takes ${f(M.tGround, 1)} seconds. The rule does not start there. A real engine starts more slowly than our straight climb, as you saw in chapter 2, and it does not switch so sharply. At the end of the climb the thrust is only about ${f(M.thrustUp)} %: thrust grows faster than speed.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then set the approach', body: `Tea, fans, hot blades and flywheels, with fresh numbers each time. Then find the slowest fan speed for the approach that still answers in ${f(A.RULE)} seconds.`, cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: `Spare torque, divided by inertia, sets the climb. Near the end, the gap divided by tau sets the pace. Now practise... then choose: how slowly may the fan turn on the approach, and still answer in ${f(A.RULE)} seconds?` }
];

window.LESSON = {
  id: 'f4-watch', v: 2, title: 'Why an engine answers slowly', tag: 'f4 · Watch · 3 min to listen, about 12 with the questions',
  chapters: ['The levers', 'Spare torque', 'The gap that fades', 'How long?'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Spare torque ÷ inertia = how fast a spin speeds up. A heavy, wide fan needs time.',
    'Near the goal, rate = gap ÷ τ. The smaller the gap, the slower it closes.',
    `Gap left = first gap × e^(−t/τ): ${f(100 * M.e1)} % after one τ, ${f(100 * M.e2)} % after two.`,
    `Time = τ × ln(first gap ÷ last gap). ESN 011 needs ${f(M.t15, 2)} s from ${f(A.FROM)} % to ${f(A.GOAL)} % thrust in our model, and the rule allows ${f(A.RULE)} s.`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { J: M.J, torque: M.torque, torqueN: 1000 * M.torque, acc, rpmS: M.rpmS, climb: A.CLIMB, TAU: A.TAU, turn: 2 * Math.PI, FROM: A.FROM, GOAL: A.GOAL, RULE: A.RULE, LAND: A.LAND, N95: A.N95, N15: A.N15, GROUND: A.GROUND, tea0: A.TEA0, room: A.ROOM, teaTau: A.TEATAU, G0: M.G0, cool: M.cool, gap5: M.gap5, tea5: M.tea5, N1: M.N1, thrustUp: M.thrustUp, tea10: M.tea10, gap10: M.tea10 - A.ROOM, share10: Math.exp(-0.5),
    e1: M.e1, e1p: 100 * M.e1, e2p: 100 * M.e2, e3p: 100 * M.e1 ** 3, half: M.half, half15: 1.5 * M.half, half2: 2 * M.half, half4: 4 * M.half, hand: M.hand, END: M.END, ratio: M.hand / M.END, lnr: Math.log(M.hand / M.END), last: M.last, climbT: M.climbT, up: 100 - M.hand, climbs: 100 - M.hand - A.N15, colder: A.ROOM - 5, t15: M.t15, tGround: M.tGround },
  lit: [0, 0.5, 1, 2, 2.718, 5, 10, 20, 40, 50, 60, 100, 1000],   // guess choices, axis ticks, e, unit factors
  asserts: [['the guess: about 5 s', Math.abs(M.t15 - 5) < 0.2], ['inside the rule from 15 % thrust', M.t15 <= A.RULE], ['the climb is the torque over the inertia', Math.abs(acc / M.W1 * 100 - A.CLIMB) < 1e-9], ['the two parts meet at one rate', Math.abs(M.hand / A.TAU - A.CLIMB) < 1e-9], ['climb and last stretch make the whole', Math.abs(M.climbT + M.last - M.t15) < 1e-9], ['the gap at 95 % thrust', Math.abs(M.END - 2.1) < 1e-9]],
  referee: []   // check.mjs referees at take-off only: test/referee.mjs checks these values against the engine model and a small-step integration
};
})();
