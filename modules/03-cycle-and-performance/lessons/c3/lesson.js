/* c3 · Watch: "Where the fuel goes". Plan v2: at most 4 minutes to listen, the learner computes and derives, every number
   computed. Numbers: calc.js (JetRef cruise + declared assumptions). check.mjs enforces calc/lit, asserts and the M1C classes;
   test/referee.mjs checks every power and efficiency against the engine model's own cruise point. */
(function () {
'use strict';
const LP = window.LP, C = window.C3, f = LP.f, P = window.C3P;
const v0 = f(C.V0, 1), TH = f(100 * C.th, 1), PR = f(100 * C.pr, 1), OV = f(100 * C.ov, 1), GOAL = f(100 * C.A.GOAL), kN = C.F / 1000, kW = +f(kN, 2) * +v0;   // the product of the two shown figures
const SRC = [`ESN 011 numbers: JetRef (kit/reference/), cruise: air flow, bypass ratio, fuel flow, net thrust; fuel heating value ${f(C.LHV, 1)} MJ/kg; fan diameter`,
  `Assumptions: the International Standard Atmosphere; the core jet leaves at ${f(C.A.V9, 1)} m/s; the bypass jet counted at its effective speed (its whole push, momentum and pressure, divided by its flow); the fuel’s own motion ignored; a typical early turbojet’s jet at ${f(C.A.VTJ)} m/s`,
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 3 (aircraft propulsion cycles); Cumpsty and Heyes, Jet Propulsion, ch. 3; Hill and Peterson, Mechanics and Thermodynamics of Propulsion, ch. 5; Walsh and Fletcher, Gas Turbine Performance',
  'Overall efficiency of modern engines at cruise: IPCC, Aviation and the Global Atmosphere (1999), section 7.4.1.2'];

/* a phone's stage is short: under 840 px high a picture has its own low drawing (pics/short.js). On a taller phone the larger picture
   has room for its words, and on a small upright phone it has that room on a step that asks nothing. P.phone holds both drawings: the page
   shows the one that fits, also after a turn. Steps 9 and 10, which ask
   about the one jet, always use the low one */
const slim = k => window.matchMedia && matchMedia('(max-height:759.98px)').matches && P[k + 'XS'] ? k + 'XS' : k + 'S';   // XS: beside a fraction on the board, a short phone has room for two lines only
const phone = k => k === 'oneAsk' ? P[slim(k)] : ['oneNum', 'one'].includes(k) ? P.phone(k, { low: slim(k) }) : P.phone(k);
/* step 7, slower: each line follows from the figures on the line above it */
const Q = { v2: (+v0) ** 2, j2: (+f(C.one.Vj, 1)) ** 2, dv: +f(C.one.Vj, 1) - +v0 }; Q.d2 = Math.round(Q.j2) - Math.round(Q.v2); Q.half = Q.d2 / 2; Q.F = +f(C.one.m, 1) * +f(Q.dv, 1) / 1000;
/* steps 9 and 10: the efficiency as one fraction. c: ' st' strikes out what cancels, once the learner has found it */
const CUT = c => [['p|ηp|v', 'e|=|o', { f: [[`m1|ṁ|v${c}`, `d1|(Vj − V₀)|v${c}`, 'v|V₀|v'], ['h|½|v', `m2|ṁ|v${c}`, `d2|(Vj − V₀)|v${c}`, 's|(Vj + V₀)|v']] }]];
const B = [
{ ch: 0, pic: P.hook, get picNarrow() { return phone('hook'); }, tone: ['warmly', null, null, 'curious'],
  eq: [['p|power|v', 'e|=|o', 'n|fuel flow × H|v']],
  say: `At cruise, ESN 011 burns ${f(C.Wf, 2)} kilograms of fuel every second. That fuel gives ${f(C.fuel, 1)} megawatts. The engine is there for one job: to push the aircraft along. How much of the power does that job?`,
  more: `Each kilogram of jet fuel gives ${f(C.LHV, 1)} megajoules when it burns. That number is its heating value, H. Multiply it by the fuel burned each second: ${f(C.Wf, 4)} kg/s × ${f(C.LHV, 1)} MJ/kg = ${f(C.fuel, 2)} MW. A megawatt is a million joules a second. This unit follows those megawatts through the engine, and finds each place where some of them leave.` },
{ ch: 0, pic: P.hook, get picNarrow() { return phone('hook'); },
  ask: { guess: true, q: `Of the fuel’s ${f(C.fuel, 1)} MW, how much ends up pushing the aircraft along?`, choices: ['About a third', 'About two thirds', 'Nearly all of it'], ans: 0,
    whyNot: ['', 'No engine flying today reaches that. A modern engine at cruise gets about a third, or a little more.', 'No engine that burns fuel comes close. The exhaust leaves hot, and the air behind is left moving.'],
    why: `About a third. The other ${f(C.rest)} MW leave the engine without pushing the aircraft. You will work out the exact share, find where the rest goes, and see how to lose less.` },
  tone: 'encouraging', say: 'Guess first. How much of it pushes the aircraft?' },

{ ch: 1, pic: P.first, get picNarrow() { return phone('first'); },
  eq: [['h|heat|v', 'e|=|o', 'a|fuel − added|v']],
  eqAt: { 0: [['j|job 1|v', 'e|→|o', 'k|fire into moving air|v']], 2: [['b|bypass ratio|v', 'e|=|o', `n|${f(C.BPR, 1)}|v`]], 3: [['a|added|v', 'e|=|o', 'o|½ṁV² out|v', 'm|−|o', 'i|in|v']], 4: [['a|power added|v', 'e|=|o', `n|${f(C.add, 2)} MW|v`]], 5: [['h|heat|v', 'e|=|o', 'a|fuel − added|v']] },
  say: `The engine has two jobs, and the first is to turn fire into fast-moving air. Some air goes through the core and leaves as the core jet. For each kilogram through the core, ${f(C.BPR, 1)} kilograms go round it, and leave as the bypass jet. Seen from the engine, take the power in both jets’ motion, and subtract what the air arrived with. The air gains about ${f(C.add, 1)} megawatts. The rest of the fuel’s power leaves as heat.`,
  more: `Moving air carries kinetic energy: half its mass times its speed squared. For a flow, half the mass flow times the speed squared is a power. The core jet is ${f(C.W9, 2)} kg/s (air plus ${f(C.Wf, 2)} kg/s of fuel) at ${f(C.A.V9, 1)} m/s: ${f(C.core, 3)} MW. The bypass jet is ${f(C.Wb, 1)} kg/s at ${f(C.V19e, 1)} m/s: ${f(C.byp, 3)} MW. The air came in at the flight speed, ${v0} m/s, with ${f(C.ram, 3)} MW. Out minus in is ${f(C.add, 2)} MW, and ${f(C.bypGain, 2)} MW of it is in the bypass jet, about ${f(100 * C.bypGain / C.add)} %, because the core’s turbine drives the fan. The ${f(C.BPR, 1)} on the board is the bypass ratio: the air round the core, divided by the air through it. These powers come from unrounded speeds and flows, so your last figure may differ by one or two. Why ${f(C.V19e, 1)} m/s? In c1 the bypass jet left its nozzle at ${f(C.A.VN, 1)} m/s, with pressure still to spend: ${f(C.A.PN / 1000, 2)} kPa against ${f(C.P0 / 1000, 2)} kPa outside. That pressure pushes on the nozzle’s ${f(C.A.AN, 2)} m². Shared over the flow, it is worth (${f(C.A.PN)} − ${f(C.P0)}) × ${f(C.A.AN, 2)} ÷ ${f(C.Wb, 1)}, about ${f(C.dVp)} m/s more: ${f(C.A.VN)} + ${f(C.dVp)} = ${f(C.V19e)}. That sum is the effective jet speed. It is the usual convention, and it takes for granted that the jet loses nothing as it spreads out behind the nozzle.` },
{ ch: 1, pic: P.askTh, get picNarrow() { return phone('askTh'); },
  eq: [['t|η<sub>th</sub>|v', 'e|=|o', 'a|added|v', 'd|÷|o', 'f|fuel|v']],
  ask: { q: `The engine burns ${f(C.Wf, 4)} kg of fuel each second, and each kilogram gives ${f(C.LHV, 1)} MJ. The air gains ${f(C.add, 2)} MW. What percentage of the fuel’s power becomes moving air? Give 3 figures.`, num: 100 * C.th, tol: 0.3, unit: '%',
    vals: [['fuel flow', C.Wf, 'kg/s'], ['heating value', C.LHV, 'MJ/kg'], ['power added', C.add, 'MW']],
    hints: ['Find the fuel’s power first: fuel flow × heating value. kg/s × MJ/kg = MW.', 'Divide the power added by the fuel’s power, then multiply by 100.'],
    traps: [[100 - 100 * C.th, 'That is the share that leaves as heat. Take it from 100 %.'], [C.th, 'That is the fraction. Multiply by 100 for a percentage.'], [C.fuel, 'That is the fuel’s power in megawatts. Now divide the power added by it.'], [100 / C.th, 'Inverted: the power added goes on top.'], [100 * C.add / C.LHV, 'You divided by the heat in one whole kilogram. Multiply it by the fuel flow first.'], [C.add / C.Wf, 'You divided by the fuel flow alone. That gives megajoules for each kilogram. Divide by the fuel’s power: fuel flow × heating value.'], [100 * C.ov, 'That is the share that reaches the aircraft. Here, use the power added to the air.']],
    why: `${f(C.Wf, 4)} × ${f(C.LHV, 1)} = ${f(C.fuel, 2)} MW, and ${f(C.add, 2)} ÷ ${f(C.fuel, 2)} = ${f(C.th, 3)}, so ${TH} %. The other ${f(C.heat, 2)} MW leave as heat, nearly all of it in the exhaust. Unit c2 showed why some heat must be thrown away, even by a perfect engine.` },
  tone: 'encouraging', say: 'That share has a name: the thermal efficiency. Your turn. How large is it?',
  more: 'Efficiency is always what you wanted, divided by what you paid. In the first job you wanted moving air, and you paid with fuel. The Greek letter η (eta) stands for efficiency, and the small th stands for thermal.' },

{ ch: 2, pic: P.second, get picNarrow() { return phone('second'); },
  eq: [['p|thrust power|v', 'e|=|o', 'f|F × V₀|v']],
  eqAt: { 0: [['j|job 2|v', 'e|→|o', 'k|moving air into push|v']], 1: [['p|power|v', 'e|=|o', 'f|force × speed|v']], 2: [['p|thrust power|v', 'e|=|o', 'f|F × V₀|v']] },
  ask: { q: `ESN 011’s thrust at cruise is ${f(kN, 2)} kN, and it flies at ${v0} m/s. How large is the thrust power, in MW? Give 3 figures.`, num: C.push, tol: 0.04, unit: 'MW',
    vals: [['thrust F', C.F, 'N'], ['flight speed V₀', C.V0, 'm/s']],
    hints: ['Thrust power is the thrust times the flight speed. N × m/s = W.', `${f(kN, 2)} kN is ${f(C.F)} N. A megawatt is a million watts.`],
    traps: [[kW, 'kN × m/s gives kilowatts. Divide by 1,000 for megawatts.'], [C.F * C.V0, 'That is in watts. Divide by 1,000,000 for megawatts.'], [kN / C.V0, 'Multiply the force by the speed, do not divide.'], [C.add, 'That is all the power added to the air. Work out the part that pushes: thrust × flight speed.'], [C.F * C.V0 / 2e6, 'There is no half here. Power is force times speed.']],
    why: `${f(kN, 2)} kN × ${v0} m/s = ${f(kW)} kW, or ${f(C.push, 2)} MW. The air was given ${f(C.add, 2)} MW, so the other ${f(C.wake, 2)} MW stay behind in the wake: air that still moves after the aircraft has gone.` },
  say: 'The second job is to turn that moving air into push. Power is force times speed. So thrust power is the thrust, times the speed of the aircraft. Your turn. How large is it?',
  more: 'So far we looked from the engine. Now watch from the ground, as the aircraft flies past. Seen from there, the air was still before it came. Afterwards the air is moving backwards, and that motion cost fuel. On the runway, with the brakes on, the flight speed is zero. Then the thrust is large but the thrust power is zero: every bit of the added power is left in the air.' },
{ ch: 2, pic: P.two, get picNarrow() { return phone('two'); },
  ask: { q: `Two engines make the same ${f(kN)} kN at the same flight speed. Both turn the same share of their fuel into moving air. Which one burns less fuel?`, choices: ['The narrow one: it has less air to speed up', 'The wide one: its jet leaves more slowly', 'Neither: the same thrust needs the same fuel'], ans: 1,
    hints: ['The thrust power is the same for both. Which one leaves less behind in the wake?'],
    whyNot: ['Many people think so. There is less air, but each kilogram must gain far more speed. That takes far more power, and more of it is left in the wake.', '', 'The thrust power is the same, but the power added is not. The fast jet leaves more in the wake.'],
    why: `The wide one. It must add ${f(C.one.add, 1)} MW to its air. The narrow one must add ${f(C.tj.add, 1)} MW for the same push, so it burns ${f(C.moreFuel)} % more fuel. Each engine here is one simple jet. This is why airliner engines grew wide.` },
  tone: 'curious', say: 'What does not push is left in the wake, the moving air behind. Here is the same thrust, made two ways. This one moves a lot of air gently. This one moves a little air very fast. Which burns less fuel?' },
{ ch: 2, pic: P.oneNum, get picNarrow() { return phone('oneNum'); },
  eq: [['t|pushes|v', 'e|=|o', `n|${f(C.push, 1)} of ${f(C.one.add, 1)} MW|v`]],
  eqAt: { 0: [['w|one jet|v', 'e|=|o', `n|${f(C.one.m)} kg/s|v`]], 3: [['k|energy in 1 kg|v', 'e|=|o', 'h|½ × speed²|v']], 4: [['a|added|v', 'e|=|o', `n|${f(C.one.add, 1)} MW|v`]], 5: [['t|pushes|v', 'e|=|o', `n|${f(C.push, 1)} of ${f(C.one.add, 1)} MW|v`]] },
  say: `To see why, take the wide engine as one jet. Seen from the engine, ${f(C.one.m)} kilograms a second arrive at ${f(C.V0)} metres per second, and leave at ${f(C.one.Vj)}. In the same time, twice the speed takes twice the push, over twice the distance. So the energy goes with the speed squared. Out minus in, the power added is ${f(C.one.add, 1)} megawatts. The thrust, times the flight speed, is ${f(C.push, 1)} megawatts: that part pushes.`,
  more: `One line at a time. Each second, ${f(C.one.m, 1)} kg of air passes. It arrives at ${v0} m/s. Squared, that is ${f(Q.v2)}. It leaves at ${f(C.one.Vj, 1)} m/s. Squared, that is ${f(Q.j2)}. The difference is ${f(Q.d2)}. Take half of it, because from rest the average speed is only half the final speed: ${f(Q.half)} joules for each kilogram. Times ${f(C.one.m, 1)} kg/s, that is ${f(C.one.add, 1)} MW added. Now the push. Each kilogram gains ${f(C.one.Vj, 1)} − ${v0} = ${f(Q.dv, 1)} m/s. Times ${f(C.one.m, 1)} kg/s, that is a thrust of about ${f(Q.F, 1)} kN. Times ${v0} m/s, that is ${f(C.push, 1)} MW.` },
{ ch: 2, pic: P.one, get picNarrow() { return phone('one'); },
  eq: [['p|η<sub>p</sub>|v', 'e|=|o', { f: [['t|thrust power|v'], ['a|power added|v']] }]],
  eqAt: { 0: [['a|added|v', 'e|=|o', 'd|½ṁ(V<sub>j</sub>² − V₀²)|v']], 1: [['t|thrust power|v', 'e|=|o', 'd|ṁ(V<sub>j</sub> − V₀)V₀|v']], 2: [['p|η<sub>p</sub>|v', 'e|=|o', { f: [['t|thrust power|v'], ['a|power added|v']] }]] },
  say: 'Now the same two powers in symbols. Half the mass flow, times the difference of the squares, is the power added. The mass flow, times the speed gained, times the flight speed, is the thrust power. Divide the thrust power by the power added. That share is the propulsive efficiency.',
  more: `Match each letter with a number you know. ṁ is the mass flow: ${f(C.one.m)} kg/s. V₀ is the flight speed: ${f(C.V0)} m/s. Vj is the jet speed: ${f(C.one.Vj)} m/s. Vj − V₀ is the speed gained. ṁ(Vj − V₀) is the thrust, as in c1. Times V₀, it is the thrust power. The small p in ηp stands for propulsive. Here ηp is ${f(C.push, 2)} ÷ ${f(C.one.add, 2)}, about ${f(100 * C.one.eta)} %.` },
{ ch: 2, pic: P.oneAsk, get picNarrow() { return phone('oneAsk'); },
  eq: CUT(''), eqAt: { 0: [['s|V<sub>j</sub>² − V₀²|v', 'e|=|o', 'd|(V<sub>j</sub> − V₀)(V<sub>j</sub> + V₀)|v']], 2: CUT('') }, eqDone: CUT(' st'),
  ask: { q: 'On the board, ηp is written with the squares split. What cancels, above and below the line?', choices: ['Only ṁ', 'ṁ and Vj − V₀', 'ṁ, Vj − V₀ and V₀'], ans: 1,
    hints: ['Look for what is multiplied both above and below the line.'],
    whyNot: ['ṁ does cancel, but there is more. Vj − V₀ multiplies both lines too.', '', 'The V₀ below is inside a sum, Vj + V₀. Only something that multiplies the whole line can cancel.'],
    why: 'ṁ and Vj − V₀ multiply both lines, so both go. The V₀ inside the sum Vj + V₀ stays. The mass flow no longer matters, only the two speeds.' },
  tone: 'encouraging', say: 'One rule makes this simple. A difference of squares is the difference, times the sum. So what is the same, above and below the line?',
  more: 'Try the rule with small numbers. 5 squared minus 3 squared is 25 − 9 = 16. The difference is 2, the sum is 8, and 2 × 8 = 16 too. Here the numbers are the jet speed, Vj, and the flight speed, V₀.' },
{ ch: 2, pic: P.oneAsk, get picNarrow() { return phone('oneAsk'); },
  eq: CUT(' st'), eqDone: [['p|ηp|v', 'e|=|o', { f: [['a|2V₀|v'], ['b|Vj + V₀|v']] }]],
  ask: { q: 'ṁ and Vj − V₀ are struck out. Write ηp with what is left, using Vj and V₀.', expr: '2*V0/(Vj+V0)', placeholder: 'your formula', vars: { V0: [200, 260], Vj: [300, 650] }, unfinished: t => !!window.C3Unfinished && window.C3Unfinished(t),
    hints: ['Look at each line in turn. After cancelling, what is left on top, and what is left below?', 'Dividing by a half is the same as multiplying by 2. Keep Vj + V₀ together in brackets, under the line. Still stuck? After two tries you can open the worked solution.'],
    traps: [['V0/(Vj+V0)', 'Nearly. Dividing by ½ doubles the answer.'], ['V0/(2*(Vj+V0))', 'The ½ is under the line. Dividing by a half multiplies by 2.'], ['(Vj+V0)/(2*V0)', 'Inverted: thrust power goes on top.'], ['(Vj-V0)/(Vj+V0)', 'That is the share left in the wake. The share that pushes is 1 minus this.'], ['2*Vj/(Vj+V0)', 'Thrust power is force times the flight speed, V₀, not the jet speed.'], ['V0/Vj', 'Two things are missing: the 2 on top, and the sum Vj + V₀ under the line.'], ['Vj/V0', 'That grows as the jet gets faster. The share that pushes must fall. V₀ goes on top, and the sum below.'], ['2*V0/(Vj-V0)', 'Vj − V₀ cancels. The sum, Vj + V₀, is what stays.'], ['2*V0/Vj+V0', 'Brackets: divide by the whole sum, (Vj + V₀).']],
    why: 'ηp = 2V₀/(Vj + V₀). Divide the top and the bottom by V₀ and it reads 2/(1 + Vj/V₀), the way most books print it.' },
  tone: 'encouraging', say: 'Now write what is left.',
  more: 'You can test a formula with easy numbers. If the jet leaves at the flight speed, Vj = V₀, nothing is left in the wake, so the share must be 1. If the jet is much faster, the share must be small.' },
/* the learner says what happens at equal speeds; the explanation (and "Explain again") waits for that tap: kit/fun/find.js */
{ ch: 2, pic: P.eta, get picNarrow() { return phone('eta'); }, find: 'Your turn first: what happens when the two speeds are equal?',
  ask: { q: 'Make the jet slower and slower, until it leaves only as fast as the aircraft flies. What happens then?', choices: ['Nothing is wasted, and it still pushes', 'Nothing is wasted, and nothing pushes', 'All of it is wasted'], ans: 1,
    whyNot: ['Nothing is wasted, that part is right. But a push needs air that leaves faster than it came. Here it gains no speed at all.', '', 'Seen from the ground, that air stands still again behind the aircraft. So it leaves no wake.'],
    hints: ['How much speed does each kilogram of air gain? The push comes from that.', 'Now watch from the ground. How fast does the air behind the aircraft move?'],
    why: 'No wake, so no waste. But also no speed gained, so no push. A real engine must leave some wake behind.' },
  eq: [['p|η<sub>p</sub>|v', 'e|=|o', 'r|2/(1 + Vj/V₀)|v']],
  say: `Only the ratio of the two speeds is left. A jet no faster than the aircraft would waste nothing, but it would not push either. An early turbojet’s jet left at about ${f(C.tj.x, 1)} times the flight speed, and only ${f(100 * C.tj.eta)} percent pushed. ESN 011’s jets are gentler, so ${f(100 * C.pr)} percent does.`,
  more: `The curve is for one jet. ESN 011 has two jets at different speeds, so its point comes from the powers themselves: ${f(C.push, 2)} ÷ ${f(C.add, 2)} = ${PR} %. Put all its air into one jet with the same thrust and the formula gives ${f(100 * C.one.eta, 1)} %. The two are close but not the same: two unequal jets always leave a little more behind than one even jet. The point stands at ${f(C.one.x, 2)}, the ratio for all its air in one jet. Its real jets are on either side: the bypass jet at ${f(C.V19e / C.V0, 2)} and the core jet at ${f(C.A.V9 / C.V0, 2)}.` },

{ ch: 3, pic: P.askOv, get picNarrow() { return phone('askOv'); },
  eq: [['o|η<sub>o</sub>|v', 'e|=|o', 't|thrust power|v', 'd|÷|o', 'f|fuel|v']],
  ask: { q: `At cruise, ESN 011’s thermal efficiency is ${TH} %. Of the ${f(C.add, 2)} MW it adds to the air, ${f(C.push, 2)} MW pushes. What percentage of the fuel’s power pushes the aircraft? Give 3 figures.`, num: 100 * C.ov, tol: 0.3, unit: '%',
    vals: [['thermal efficiency', 100 * C.th, '%'], ['power added', C.add, 'MW'], ['thrust power', C.push, 'MW']],
    hints: ['The second job only receives what the first job passes on.', `The second job passes on ${f(C.push, 2)} ÷ ${f(C.add, 2)} of it. Take that share of ${TH} %.`],
    traps: [[100 * C.pr, `That is the propulsive efficiency, the second job only. Take that share of the ${TH} %.`], [100 * (C.th + C.pr), 'An engine cannot give more than it gets. The jobs come one after the other, so multiply.'], [50 * (C.th + C.pr), 'That is the average. The jobs come one after the other, so multiply.'], [100 - 100 * C.ov, 'That is the share lost on the way. Take it from 100 %.'], [C.ov, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * C.th / C.pr, 'You divided. A share of a share is a product.'], [100 * (C.pr - C.th), 'Take a share of a share: multiply, do not subtract.'], [1e4 * C.ov, 'Turn the percentages into fractions before you multiply.']],
    why: `Second job: ${f(C.push, 2)} ÷ ${f(C.add, 2)} = ${f(C.pr, 3)}. Both jobs: ${f(C.th, 3)} × ${f(C.pr, 3)} = ${f(+f(C.th, 3) * +f(C.pr, 3), 3)}. Straight from the powers, ${f(C.push, 2)} ÷ ${f(C.fuel, 2)} = ${f(C.ov, 3)}, so ${OV} %: the same, apart from rounding. So the other ${f(C.rest)} MW are found: ${f(C.heat, 2)} MW left as heat, and ${f(C.wake, 2)} MW left in the wake.` },
  tone: 'curious', say: 'Now put the two jobs together. The share that gets all the way through is the overall efficiency. How large is it?',
  more: 'Imagine a letter that passes through two post offices. The first loses some letters, and the second can only deliver what the first one sends. To find the share that arrives, multiply the two shares. It works for any chain of machines.' },
{ ch: 3, pic: P.limit, get picNarrow() { return phone('limit'); },
  eq: [['a|air flow|v', 'e|grows with|o', 'd|D²|v']],
  eqAt: { 0: [['p|η<sub>p</sub>|v', 'e|=|o', 'r|2/(1 + Vj/V₀)|v']], 2: [['a|air flow|v', 'e|grows with|o', 'd|D²|v']] },
  say: `So why not build a giant fan? For the same thrust, each step up costs more than the last. Air flow grows with the fan’s diameter squared. To push with ${f(100 * C.steps[0].e)} percent of the added power takes a fan almost four metres across. For ${f(100 * C.steps[1].e)} percent, almost six. A bigger fan is heavier, has more drag, and must still clear the runway.`,
  more: `Diameter squared means this: a fan twice as wide has four times the area, so it takes in four times the air. To take in twice the air, make the fan √2 = ${f(Math.SQRT2, 2)} times as wide. ESN 011’s fan is ${f(C.D0 / 100, 2)} m across and takes in ${f(C.W2, 1)} kg/s. These fans all take in the same air for each square metre. Weight is the hard part: a heavier engine needs a stronger wing, and the aircraft then needs more lift and more thrust. A wide fan also squeezes its air less and turns more slowly. That makes the nozzle, the fan’s safe range and the turbine that drives it harder to design, and some engines add a gearbox. In the end those costs outweigh the fuel saved.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Turbojets, turbofans, propellers and a boat’s water jet, with fresh numbers each time. Then size a fan.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly',
  say: `First, fire into moving air. Then moving air into push. Multiply the two shares, and to lose less, move more air more gently. Now practise, then find the smallest fan that turns ${GOAL} percent of its added power into push.` }
];

window.LESSON = {
  id: 'c3-watch', v: 2, title: 'Where the fuel goes', tag: 'c3 · Watch · 4 min to listen, about 13 with the questions',
  chapters: [`${f(C.fuel, 1)} MW`, 'Fire to moving air', 'Moving air to push', 'Both jobs together'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Job one, fire into moving air: thermal efficiency is the power added to the air ÷ the fuel’s power.', 'Job two, moving air into push: propulsive efficiency is thrust power ÷ the power added. For one jet it is 2/(1 + Vj/V₀). You derived it.', `Multiply the two for the overall efficiency. For ESN 011 at cruise that is ${OV} %: ${f(C.heat, 2)} MW leave as heat and ${f(C.wake, 2)} MW stay in the wake.`, 'More air, moved more gently, wastes less. A bigger fan also costs weight, drag and room under the wing.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { Wf: C.Wf, LHV: C.LHV, fuel: C.fuel, core: C.core, byp: C.byp, ram: C.ram, add: C.add, push: C.push, wake: C.wake, heat: C.heat, rest: C.rest, th: C.th, pr: C.pr, ov: C.ov, thp: +f(C.th, 3) * +f(C.pr, 3), thPct: 100 * C.th, prPct: 100 * C.pr, ovPct: 100 * C.ov,
    W9: C.W9, V9: C.A.V9, Wb: C.Wb, V19e: C.V19e, V0: C.V0, kN, kW, W2: C.W2, one: C.one.m, oneV: C.one.Vj, oneEta: 100 * C.one.eta, oneAdd: C.one.add, bypGain: C.bypGain, bypPct: 100 * C.bypGain / C.add, v2: Q.v2, j2: Q.j2, d2: Q.d2, half: Q.half, dv: Q.dv, F1: Q.F, x1: C.one.x, xb: C.V19e / C.V0, xc: C.A.V9 / C.V0, tj: C.tj.m, tjV: C.A.VTJ, tjEta: 100 * C.tj.eta, tjX: C.tj.x, tjAdd: C.tj.add, moreFuel: C.moreFuel,
    BPR: C.BPR, VN: C.A.VN, PNk: C.A.PN / 1000, P0k: C.P0 / 1000, PN: C.A.PN, P0: C.P0, AN: C.A.AN, dVp: C.dVp, F: C.F,
    goal: 100 * C.A.GOAL, e90: 100 * C.steps[0].e, e95: 100 * C.steps[1].e, d90: C.steps[0].d, d95: C.steps[1].d, D0: C.D0 / 100, root2: Math.SQRT2 },
  lit: [0, 1, 2, 3, 4, 5, 8, 9, 16, 25, 50, 100],   // small-number example of the squares; axis ticks
  asserts: [['about a third of the fuel’s power pushes', C.ov > 0.3 && C.ov < 0.4], ['the shown powers add up', Math.abs(+f(C.heat, 2) + +f(C.wake, 2) + +f(C.push, 2) - +f(C.fuel, 2)) < 1e-9 && Math.abs(+f(C.wake, 2) + +f(C.push, 2) - +f(C.add, 2)) < 1e-9],
    ['overall is the product', Math.abs(C.th * C.pr - C.ov) < 1e-12], ['the nozzle speed and the pressure’s push give the same effective speed', f(C.A.VN + C.dVp, 1) === f(C.V19e, 1) || Math.abs(C.A.VN + C.dVp - C.V19e) < 0.3], ['one jet: formula and powers agree', Math.abs(C.one.eta - C.push / C.one.add) < 1e-9 && Math.abs(C.tj.eta - C.push / C.tj.add) < 1e-9],
    ['two unequal jets waste more than one', C.pr < C.one.eta], ['the fast jet needs more fuel', C.moreFuel > 40], ['almost four and almost six metres', C.steps[0].d > 3.8 && C.steps[0].d < 4 && C.steps[1].d > 5.6 && C.steps[1].d < 6]],
  referee: []   // test/referee.mjs compares every power, efficiency and speed with the engine model's cruise point
};
})();
