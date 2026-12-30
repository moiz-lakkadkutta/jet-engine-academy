/* t5 · Watch: "Count what crosses the line". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit and asserts; test/referee.mjs referees them
   against the engine model. Pictures: pics/*.js (window.T5P); each picture's data-at cues name sentences of the step that
   first shows it. */
(function () {
'use strict';
const LP = window.LP, T = window.T5, f = LP.f, P = window.T5P, A = T.A;
const SRC = ['ESN 011 numbers: JetRef (kit/reference/). Take-off: air taken in, bypass ratio, fuel flow, thrust. Cold-air cp and the heat in the fuel',
  'ESN 011’s fan jet, core jet and the power that leaves as speed, at take-off: the course engine model (test/referee.mjs)',
  'The wheel and the carpenter: American Society of Mechanical Engineers, Pelton Waterwheel Collection, landmark brochure H157 (1991); L. A. Pelton, US patent 233,692 (1880)',
  'What a reverser of this kind gives: Asbury and Yetter, Static Performance of Six Innovative Thrust Reverser Concepts, NASA/TM-2000-210300 (2000)',
  'White, Fluid Mechanics: the control volume, conservation of mass, linear momentum and energy'];
/* the way on for a learner who is here for the story, at every question that needs an answer (t2's pattern) */
const story = (idea, to, go = 'Skip to the next picture') => `<span class="qs">Here for the story? ${idea} <a href="#watch&step=${to}">${go} ›</a></span>`;
const kN = v => f(v, 1), PUSH = [['f|push|v', 'eq|=|o', 'a|arrives|v', 'm|−|o', 'b|leaves|v']], RIDDLE = [['f|push|v', 'eq|=|o', 'q|?|o']];

const B = [
{ ch: 0, pic: P.hook, tone: [null, null, null, null, 'curious'],
  say: 'One jet of water, and two buckets, both held still. One is flat. One is deep and round. The same water hits both, just as fast. Yet the round one gets a much bigger push! Our engine, ESN 011, uses the same trick after landing.',
  more: 'Try it at a tap, with a spoon. Hold it loosely and let the stream run over its round back, then into its hollow side. The same water pushes the spoon in quite different ways. In this lesson the buckets never move. A bucket on a turning wheel comes later, in unit m1.' },
{ ch: 0, pic: P.hook, ask: { guess: true, q: 'Same water, same speed. Where does the extra push on the round bucket come from?<span class="qs">Any guess will do: it is not marked.</span>', choices: ['It catches more of the water', 'The water hits it faster', 'It sends the water another way'], ans: 2,
  whyNot: ['Both buckets catch the whole jet.', 'The jet is the same, so its speed is too.', ''],
  why: 'Both catch the same water, at the same speed. So the hit cannot make the difference. What is left is where the water goes next.' },
  tone: 'encouraging', say: 'Guess first. Where does the extra push come from?' },

{ ch: 1, pic: P.box,
  say: 'Draw a line around the bucket. What happens inside? You don’t need to know! Only what crosses the line counts. And there are three things to count: kilograms, push and energy.',
  more: 'The space inside the line is called a control volume. You choose where the line runs. Put it where you know what crosses: straight across the jet, or across the open end of a pipe. Inside, the water may swirl and splash as it likes. The totals at the line stay true.' },
{ ch: 1, pic: P.core, eq: [['i|kilograms in|v', 'eq|=|o', 'o|kilograms out|v']],
  ask: { q: `At take-off, ${f(T.Wc)} kg of air and ${f(T.Wf, 3)} kg of fuel go into ESN 011’s core each second. How many kilograms come out each second? Give 1 decimal.${story('The idea: what goes in also comes out.', 5)}`, num: T.Wout, tol: 0.3, unit: 'kg/s', vals: [['air', T.Wc, 'kg/s'], ['fuel', T.Wf, 'kg/s']],
    hints: ['Nothing piles up inside. Which two streams go in?', 'Add them.'],
    traps: [[T.Wc, 'The fuel goes in too, so it also comes out.'], [T.Wc - T.Wf, 'The fuel burns, but its kilograms stay: add them.'], [T.Wall, 'That is all the air the fan takes in. Here the line runs around the core alone.']],
    why: `${f(T.Wc)} + ${f(T.Wf, 3)} = ${f(T.Wout, 1)} kg/s.<br>Burning changes the fuel into hot gas. It does not change the kilograms.` },
  say: 'Kilograms first. When a machine runs steadily, nothing piles up inside. So what goes in each second also comes out. Now ESN 011’s core, at take-off. Air goes in, and fuel. How much comes out?',
  more: `The core is the engine’s hot middle part. The fan takes in ${f(T.W)} kg of air each second. For each kilogram through the core, ${f(T.BPR)} go around it. That leaves ${f(T.W)} ÷ ${f(1 + T.BPR)} = ${f(T.Wc)} kg for the core. Steady means that nothing changes with time. While an engine speeds up, a little air does pile up inside.` },
{ ch: 1, pic: P.heat, eq: [['m|ṁ|v', 'eq|=|o', 'r|ρ|v', 'a|A|v', 'v|V|v']],
  ask: { q: `Air flows through a straight pipe, equally wide all along. A heater makes each cubic metre lighter. How fast does the air leave?${story('The idea: the kilograms stay the same, the cubic metres do not.', 6)}`, choices: ['Slower than it came', 'Just as fast', 'Faster than it came'], ans: 2,
    hints: ['ṁ = ρAV stays the same, and so does A. What must V do when ρ falls?'],
    whyNot: ['Lighter air must bring the same kilograms through. Does that take less speed, or more?', 'That holds in unit t4, where the air is not heated: A₁V₁ = A₂V₂. Here each cubic metre holds less.', ''],
    why: 'Faster. ρ falls and A stays, so V must rise: ρ₁V₁ = ρ₂V₂. In t4, A₁V₁ = A₂V₂ held, because the density stayed the same. The kilograms always hold.' },
  say: 'How many kilograms does one stream carry? Density times area times speed. Now heat the air in a straight pipe. Each cubic metre gets lighter, but the same kilograms must get through. What happens to the speed?',
  more: `ṁ, say “m dot”, is the kilograms that pass each second. Picture a slice of the stream. In one second it moves on by V metres, so A × V cubic metres pass. Each holds ρ kilograms. With water in a fire hose: ${f(A.RHO)} × ${f(T.A1, 6)} m² × ${f(T.V1, 3)} m/s = ${f(T.mH, 1)} kg/s.` },

{ ch: 2, pic: P.flat, eq: PUSH, eqAt: { 0: [['p|momentum each second|v', 'eq|=|o', 'm|ṁ|v', 'v|V|v']], 2: PUSH, 5: [['f|push|v', 'eq|=|o', 'a|ṁV|v', 'm|−|o', 'b|0|v']] },
  say: `Now the push. A moving stream carries momentum: its kilograms each second, times its speed. Push is what arrives, minus what leaves. On the flat bucket, all the water leaves to the sides. Along the jet, it carries nothing away. ${f(A.MW_)} kilograms a second, at ${f(A.VW)} metres per second: a push of ${f(T.flat)} newtons.`,
  more: `One newton is one kilogram metre per second, each second. So kg/s × m/s gives newtons at once: ${f(A.MW_)} × ${f(A.VW)} = ${f(T.flat)} N. Push has a direction, so always choose one first. Here it is along the jet. The water that leaves upwards and the water that leaves downwards push equally hard, and cancel. Textbooks often write it the other way round: the force on the water is what leaves minus what arrives. The water pushes back on the bucket just as hard, so the push on the bucket is what arrives minus what leaves.` },
/* the learner says first what happens; the recorded line (and "Explain again") waits for that tap: kit/fun/find.js, fun/quiet.js */
{ ch: 2, pic: P.round, find: 'Your turn first: one question about the round bucket. Then comes the answer.',
  ask: { q: `The flat bucket was pushed with ${f(T.flat)} N. Now the round one sends the same water straight back, just as fast. How hard is it pushed?${story('Guess, or go on.', 8)}`, choices: [`${f(T.flat)} N again: the same water hits it`, 'Not at all: the two directions cancel', 'Twice as hard'], ans: 2,
    whyNot: ['The hit is the same. But this water does not just stop: what must the bucket do to it next?', 'Stopping the water takes a push. Throwing it back takes another. Do these two point the same way, or against each other?', ''],
    hints: ['Push = what arrives − what leaves. Which sign has water that leaves backwards?'],
    why: `Twice as hard. ${f(T.flat)} − (−${f(T.flat)}) = ${f(T.back)} N. Stopping the water takes ${f(T.flat)} N, and throwing it back takes ${f(T.flat)} N more.` },
  eq: RIDDLE, eqDone: [['f|push|v', 'eq|=|o', 'a|ṁV|v', 'm|−|o', 'b|(−ṁV)|v', 'e2|=|o', 'c|2ṁV|v']], eqAt: { get 0() { return window.JetFind && window.JetFind.told() ? this[3] : RIDDLE; }, 1: PUSH, 3: [['f|push|v', 'eq|=|o', 'a|ṁV|v', 'm|−|o', 'b|(−ṁV)|v', 'e2|=|o', 'c|2ṁV|v']] },
  say: `It doubles! The water arrives with ${f(T.flat)}. It leaves backwards, and backwards counts as minus. Taking away a minus means adding: ${f(T.flat)} plus ${f(T.flat)} is ${f(T.back)} newtons. First you stop the water. Then you throw it back.`,
  more: 'Think of a ball. Catch it, and you feel one push. Catch it and throw it straight back, and you feel two, both the same way. A stream is like many small balls, one after another. This is the most a bucket that is held still can get from a jet.' },
{ ch: 2, pic: P.bend, eq: RIDDLE, eqDone: [['f|F|v', 'eq|=|o', 'a|ṁV(1 − cos θ)|v']],
  ask: { q: `A stream with ṁ and V is turned by the angle θ, counted from straight on. Write the push along the jet. Type m for ṁ and cos(th) for cos θ.${story('The idea: the further you turn the water, the harder it pushes.', 9)}`, expr: 'm*V*(1 - cos(th))', trig: true, vars: { m: [2, 40], V: [10, 60], th: [100, 175] },
    hints: ['What arrives along the jet is ṁV. What leaves along the jet is ṁ × V cos θ.', 'Push = what arrives − what leaves. Take ṁV out as a factor.'],
    traps: [['2*m*V', 'That is the push at 180°. Yours must also give ṁV at 90°, and zero at 0°.'], ['m*V*(1 + cos(th))', 'Test it at 180°: cos θ is −1 there, and your push would be zero. Which sign gives 2ṁV?'], ['m*V*cos(th)', 'That is only what leaves. Subtract it from what arrives.'], ['m*V*(cos(th) - 1)', 'Turned round: what arrives comes first, then minus what leaves.'], ['m*V*(1 - sin(th))', 'The part along the jet is cos θ. sin θ is the part to the side.'], ['m*V', 'That is what arrives. Now subtract what leaves along the jet.'], ['m*V - cos(th)', 'What leaves is ṁV × cos θ, not cos θ alone.']],
    why: 'Arrives along the jet: ṁV.<br>Leaves along the jet: ṁV cos θ.<br>Push = ṁV − ṁV cos θ = ṁV(1 − cos θ).<br>Check it: 0° gives 0, 90° gives ṁV, 180° gives 2ṁV.' },
  tone: 'encouraging', say: 'Most streams turn only part of the way. Theta is how far. As it leaves, only its speed along the jet counts: V times cosine theta. Leave friction out, so the water stays just as fast. Now write the push!',
  more: `You split arrows like this in unit f3. θ is how far the stream has turned from straight on. At 0° it goes straight on, at 90° to the side, and at 180° straight back. Past 90° the cosine is below zero: the water now moves against the jet. Take a turn of 120°: its cosine is −${f(-Math.cos(120 * T.D), 1)}. So ${f(T.flat)} N arrive, and −${f(T.flat / 2)} N leave: a push of ${f(1.5 * T.flat)} N. In a real bucket, friction slows the water a little, so the push is a little smaller.` },
{ ch: 2, pic: P.press, eq: [['p|p|v', 'x|×|o', 'a|A|v']],
  say: 'Pressure pushes across the line, too. The outside air presses from every side, so it cancels. Only the extra pressure counts, times the area of the opening. And it always pushes inwards, across the line.',
  more: `The word is “gauge pressure”: it counts from the outside air. In a pipe the pressure is often far above the outside air, so it must be counted. Where water, or air slower than sound, shoots out into the open, it has the pressure of the outside air. So nothing is added there. Inside an engine’s intake the pressure can be below the outside air. Then the sign turns round, and it pulls. Where water leaves into another pipe, that opening has its own pressure and its own area, p₂A₂. It pushes back into the box, against the stream. ${f(T.pHk, 1)} kPa on ${f(T.A1, 6)} m² is ${f(T.push1)} N.` },
{ ch: 2, pic: P.hose, eq: [['f|F|v', 'eq|=|o', 'p|pA|v', 'pl|+|o', 'a|ṁV₁|v', 'm|−|o', 'b|ṁV₂|v']],
  ask: { q: `Water shoots forwards out of a fire hose’s nozzle. Which way does the water push the nozzle?<span class="qd"><i>pressure: pA = ${f(T.push1, 1)} N</i> <i>speeding up: ṁ(V₂ − V₁) = ${f(T.mom, 1)} N</i></span>${story('Guess, or go on.', 11)}`, choices: ['Backwards, onto the hose', 'Forwards, off the hose', 'Neither way'], ans: 1,
    hints: ['Two things push on the nozzle. Which is larger: the pressure behind it, or the change in ṁV?'],
    whyNot: ['Speeding up does push back. But the pressure pushes the other way. Which wins?', '', 'They are not equal. Compare pA with ṁ(V₂ − V₁).'],
    why: `Forwards! Pressure: ${f(T.pHk, 1)} × 1,000 Pa × ${f(T.A1, 6)} m² = ${f(T.push1, 1)} N.<br>Speeding up takes ${f(T.mH, 2)} × (${f(A.VN)} − ${f(T.V1, 2)}) = ${f(T.mom, 1)} N.<br>${f(T.push1, 1)} − ${f(T.mom, 1)} = ${f(T.hold)} N is left.` },
  tone: 'curious', say: 'Here is a fire hose, with its nozzle screwed on. The water shoots out forwards. Which way does it push the nozzle?',
  more: 'The firefighter still feels the hose push back. That is another line: around the hose and the nozzle together, up to a bend behind them. This one runs around the nozzle alone, and cuts through the threads. So it tells you what the threads must hold.' },

{ ch: 3, pic: P.engine, eq: [['f|net|v', 'eq|=|o', 'q|?|o']], eqDone: [['f|net|v', 'eq|=|o', 'a|fan jet × cos θ|v', 'p|+|o', 'c|core jet|v']],
  ask: { q: `The vanes turn all the fan air by ${f(A.TURN)}° from straight on. How hard does the engine pull backwards? Give 3 figures.<span class="qd"><i>fan jet = ${kN(A.FAN)} kN</i> <i>core jet = ${kN(A.CORE)} kN</i> <i>air that arrives: at rest</i></span>${story('The idea: the fan’s push turns round, the core’s does not.', 12)}`, num: -T.seen, absOK: true, tol: 1.3, unit: 'kN', vals: [['fan jet', A.FAN, 'kN'], ['core jet', A.CORE, 'kN'], ['turned by', A.TURN, '°']],
    hints: ['The fan air’s part along the engine is fan jet × cos θ. Its sign tells you the way.', 'Forwards is plus: add the core jet to it. What is left points backwards.'],
    traps: [[-A.FAN * Math.cos(A.TURN * T.D), 'That is the fan air alone. The core jet still pushes forwards: subtract it.'], [-A.FAN * Math.cos(A.TURN * T.D) + A.CORE, 'First take the fan air’s part along the engine: fan jet × cos θ. Then the core jet works against it, so subtract it.'], [A.FAN * Math.sin(A.TURN * T.D) - A.CORE, 'The part along the engine is cos θ. sin θ is the part to the side.'], [T.turn(A.FAN, 1, A.TURN) - A.CORE, 'The air this engine takes in starts at rest, so it brings nothing. Leave out the 1.'], [-(A.FAN + A.CORE) * Math.cos(A.TURN * T.D), 'Only the fan air is turned. The core jet goes straight on.']],
    why: `Fan air: ${kN(A.FAN)} × cos ${f(A.TURN)}° = −${kN(-A.FAN * Math.cos(A.TURN * T.D))} kN, so it pushes back.<br>Core jet: +${kN(A.CORE)} kN, still forwards.<br>Together: −${kN(-T.seen)} kN, a pull backwards.` },
  say: 'Now ESN 011 on the test stand, at take-off power. Small fixed blades, called vanes, turn the fan’s air, so that it leaves partly forwards. The hot core jet still goes out of the back. Add up both. What is the pull backwards?',
  more: `Straight out of the back, the two jets give ${kN(A.FAN)} + ${kN(A.CORE)} = ${f(T.Fn, 1)} kN of thrust. This sum leaves out any speed that is lost in the turn. A real reverser loses some, and runs at less than take-off power. But while the aircraft rolls, the air also arrives with speed, and stopping it adds to the pull. Why does the core jet count as plus? The box is around the whole engine, and nothing arrives with speed. So the push is 0 − what leaves. The core jet leaves backwards, that is minus, and 0 minus a minus is plus. Behind the vanes, doors shut the fan’s duct, so its air cannot go straight on.` },
{ ch: 3, pic: P.far, tone: ['curious'],
  say: 'But what about the air that arrives? Far in front of the engine it is at rest, so it brings no momentum. Put your line where you know what crosses it.',
  more: 'Around the bucket alone, the jet arrives with ṁV: that is the 1 in 1 − cos θ. Around the whole engine, the line runs far out in front, where the air is still. So the 1 is gone. Both sums are right, each for its own line. In flight the air does arrive with speed: unit c1 counts that.' },
{ ch: 3, pic: P.energy, ask: { guess: true, q: `All the air that leaves the engine, taken together: how much warmer is it than the air that went in?<span class="qs">Any guess will do: it is not marked.</span>`, choices: ['About 60 degrees', 'About 400 degrees', 'About 900 degrees'], ans: 0,
    whyNot: ['', 'The core’s gas is even hotter than that. But how much of the air goes through the core?', 'Inside the core, yes. But how much of the air goes through the core?'],
    why: `Only about 60. The core’s gas is very hot, but for each kilogram through the core, ${f(T.BPR)} go around it.` },
  tone: [null, null, null, null, 'curious'], say: `Last, energy. At take-off, the fuel brings ${f(T.fuel)} megawatts. No shaft crosses the line, and hardly any heat gets through the walls. So the air must carry it all away. Guess: how much warmer is that air, on average?`,
  more: `Each kilogram of fuel gives ${f(T.LHV, 1)} MJ of heat, and ${f(T.Wf, 3)} kg burn each second: ${f(T.Wf, 3)} × ${f(T.LHV, 1)} = ${f(T.fuel, 1)} MW. Inside, the turbines drive the fan and the compressors. But those shafts begin and end inside the line, so they never cross it.` },
{ ch: 3, pic: P.warm, eq: [['q|fuel|v', 'eq|=|o', 'k|speed|v', 'p|+|o', 'w|ṁ cp ΔT|v']],
  ask: { q: `How many degrees warmer does the air get, on average? Give 3 figures.<span class="qd"><i>fuel = ${f(T.fuel, 1)} MW</i> <i>speed = ${f(A.KE, 1)} MW</i> <i>ṁ = ${f(T.Wall, 1)} kg/s</i> <i>cp = ${f(T.cp, 1)} J/(kg·K)</i></span>${story('The idea: a lot of air, a little warmer.', 15)}`, num: T.dT, tol: 0.9, unit: 'K', vals: [['fuel', T.fuel, 'MW'], ['speed', A.KE, 'MW'], ['ṁ', T.Wall, 'kg/s'], ['cp', T.cp, 'J/(kg·K)']],
    hints: ['First take away what leaves as speed. Turn MW into W.', 'Then ΔT = what is left ÷ (ṁ × cp).'],
    traps: [[T.dTnoKE, 'Part of the fuel’s power leaves as speed. Subtract it first.'], [T.dTcore, 'That warms the core’s air alone. Here all the air shares the heat.'], [(T.fuel + A.KE) * 1e6 / (T.Wall * T.cp), 'The speed takes its share away: subtract it.'], [T.dT / 1000, 'That is 1,000 times too small. 1 MW is 1,000,000 W.'], [T.dT + 273.15, 'A rise is the same number in °C and in K: do not add 273.15 to it.']],
    why: `Left to warm the air: ${f(T.fuel, 1)} − ${f(A.KE, 1)} = ${f(T.warm, 1)} MW.<br>ΔT = ${f(T.warm, 1)} × 1,000,000 ÷ (${f(T.Wall, 1)} × ${f(T.cp, 1)}) = ${f(T.dT, 1)} K.<br>An average: the core is hotter.` },
  say: `${f(A.KE)} megawatts leave as speed. The rest warms all the air. By how many degrees?`,
  more: `The ${f(T.Wall, 1)} kg/s is the air and the fuel together: ${f(T.W)} + ${f(T.Wf, 3)}. cp here is the value for cold air. Hot air takes more heat for each degree, as unit t3 showed. The course’s engine model counts that, and gets about ${f(A.DTREAL)} K. Of the fuel’s power, about ${f(100 * A.KE / T.fuel)} percent leaves as the speed of the jets.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Hoses, heaters, buckets and engines, with fresh numbers each time. Then turn ESN 011’s fan air round, just far enough.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: `One line, three things to count. And you never had to look inside! Now practise it on hoses, heaters and engines. Then turn ESN 011’s air round, just far enough to pull back with ${f(A.NEED)} kilonewtons.` }
];

window.LESSON = {
  id: 't5-watch', v: 2, title: 'Count what crosses the line', tag: 't5 · Watch · 4 min to listen, about 15 with the questions',
  chapters: ['Same water, more push', 'Draw a line', 'Count the push', 'ESN 011 turns its air'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Draw a line around the part. In steady running, only what crosses it counts: kilograms, push, energy.', 'Kilograms in = kilograms out, fuel included. One stream carries ṁ = ρAV. Heat it in a straight pipe, and it must go faster.', `Push = momentum that arrives − momentum that leaves, along one direction. A stream turned by θ pushes with ṁV(1 − cos θ): ṁV to the side, 2ṁV straight back.`, 'Pressure above the outside air, times the area of an opening, pushes into the box. In the open it adds nothing.', `Energy in = energy out. ESN 011’s fuel gives ${f(T.fuel)} MW: ${f(A.KE)} MW leave as speed, the rest warms all the air by about ${f(T.dT)} K.`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { W: T.W, BPR: T.BPR, split: 1 + T.BPR, Wc: T.Wc, Wf: T.Wf, Wout: T.Wout, Wall: T.Wall, m: A.MW_, V: A.VW, cos120: -Math.cos(120 * T.D), half: T.flat / 2, at120: 1.5 * T.flat, kePart: 100 * A.KE / T.fuel, flat: T.flat, back: T.back, rho: A.RHO, A1: T.A1, V1: T.V1, mH: T.mH, VN: A.VN, pH: T.pHk, push1: T.push1, mom: T.mom, hold: T.hold, turn: A.TURN, fan: A.FAN, core: A.CORE, fanBack: -A.FAN * Math.cos(A.TURN * T.D), net: -T.seen, Fn: T.Fn, LHV: T.LHV, fuel: T.fuel, KE: A.KE, warm: T.warm, cp: T.cp, dT: T.dT, dTreal: A.DTREAL, need: A.NEED },
  lit: [0, 1, 2, 60, 90, 120 /* step 8's example turn */, 180, 400, 900, 1000, 1000000, 273.15],
  asserts: [['sent straight back is twice to the side', Math.abs(T.back / T.flat - 2) < 1e-9], ['the pressure beats the momentum at the hose nozzle', T.push1 > T.mom], ['the two jets add up to ESN 011’s thrust', Math.abs(A.FAN + A.CORE - T.Fn) < 0.1], ['with the fan air turned, the engine pulls backwards', T.seen < 0], ['the air warms by about 60 degrees', Math.abs(T.dT - 60) < 3], ['the model’s own warming is a little lower', A.DTREAL < T.dT && A.DTREAL > 0.9 * T.dT], ['the Do’s answer is not the Watch’s angle', T.best !== A.TURN]],
  referee: []
};
})();
