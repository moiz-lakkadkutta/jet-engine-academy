/* c3 · Watch: "Where the fuel goes". Plan v2: at most 4 minutes to listen, the learner computes and derives, every number
   computed. Numbers: calc.js (JetRef cruise + declared assumptions). check.mjs enforces calc/lit, asserts and the M1C classes;
   test/referee.mjs checks every power and efficiency against the engine model's own cruise point. */
(function () {
'use strict';
const LP = window.LP, C = window.C3, f = LP.f, P = window.C3P;
const v0 = f(C.V0, 1), TH = f(100 * C.th, 1), PR = f(100 * C.pr, 1), OV = f(100 * C.ov, 1), GOAL = f(100 * C.A.GOAL), kN = C.F / 1000, kW = +f(kN, 2) * +v0;   // the product of the two shown figures
const SRC = [`ESN 011 numbers: JetRef (kit/reference/), cruise: air flow, bypass ratio, fuel flow, net thrust; fuel heating value ${f(C.LHV, 1)} MJ/kg; fan diameter`,
  `Assumptions: the International Standard Atmosphere; the core jet leaves at ${f(C.A.V9, 1)} m/s; both jets counted at the speed they reach once spread out to the outside pressure; the fuel’s own motion ignored; a typical early turbojet’s jet at ${f(C.A.VTJ)} m/s`,
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 3 (aircraft propulsion cycles); Cumpsty and Heyes, Jet Propulsion, ch. 3; Hill and Peterson, Mechanics and Thermodynamics of Propulsion, ch. 5; Walsh and Fletcher, Gas Turbine Performance'];

/* a phone's stage is short: under 840 px high every picture has its own low drawing (pics/short.js). On a taller phone the larger
   picture has room for its words, except in steps 6, 7 and 11, which always use the low one */
const phone = k => ['one', 'limit'].includes(k) || typeof matchMedia !== 'function' || matchMedia('(max-height: 839px)').matches ? P[k + 'S'] : P[k];
const B = [
{ ch: 0, pic: P.hook, get picNarrow() { return phone('hook'); }, tone: ['warmly', null, null, 'curious'],
  eq: [['p|power|v', 'e|=|o', 'n|fuel flow × H|v']],
  say: `At cruise, ESN 011 burns ${f(C.Wf, 2)} kilograms of fuel every second. That fuel gives ${f(C.fuel, 1)} megawatts. The engine is there for one job: to push the aircraft along. How much of the power does that job?`,
  more: `Each kilogram of jet fuel gives ${f(C.LHV, 1)} megajoules when it burns. That number is its heating value, H. Multiply it by the fuel burned each second: ${f(C.Wf, 4)} kg/s × ${f(C.LHV, 1)} MJ/kg = ${f(C.fuel, 2)} MW. A megawatt is a million joules a second. This unit follows those megawatts through the engine, and finds each place where some of them leave.` },
{ ch: 0, pic: P.hook, get picNarrow() { return phone('hook'); },
  ask: { guess: true, q: `Of the fuel’s ${f(C.fuel, 1)} MW, how much ends up pushing the aircraft along?`, choices: ['About a third', 'About two thirds', 'Nearly all of it'], ans: 0,
    whyNot: ['', 'No engine flying today reaches that. A modern engine at cruise gets to about a third.', 'No engine that burns fuel comes close. The exhaust leaves hot, and the air behind is left moving.'],
    why: `About a third: ${f(C.push, 1)} MW. The other ${f(C.rest)} MW leave the engine without pushing the aircraft. Where they go, and how to lose less, is the rest of this lesson.` },
  tone: 'encouraging', say: 'Guess first. How much of it pushes the aircraft?' },

{ ch: 1, pic: P.first, get picNarrow() { return phone('first'); },
  eq: [['h|heat|v', 'e|=|o', 'a|fuel − added|v']],
  eqAt: { 0: [['j|job 1|v', 'e|→|o', 'k|fire into moving air|v']], 2: [['a|added|v', 'e|=|o', 'o|½ṁV² out|v', 'm|−|o', 'i|in|v']], 3: [['b|bypass jet|v', 'e|=|o', `n|${f(C.V19e)} m/s|v`]], 4: [['a|power added|v', 'e|=|o', `n|${f(C.add, 2)} MW|v`]], 5: [['h|heat|v', 'e|=|o', 'a|fuel − added|v']] },
  say: `The engine has two jobs, one after the other. The first is to turn fire into fast-moving air. To measure it, take the power in the jets’ motion, and subtract what the air arrived with. The bypass jet leaves with pressure still to spend, so we count its speed once that is spent. The air gains about ${f(C.add, 1)} megawatts. The rest of the fuel’s power leaves as heat.`,
  more: `Moving air carries kinetic energy: half its mass times its speed squared. For a flow, half the mass flow times the speed squared is a power. The core jet, ${f(C.W9, 2)} kg/s at ${f(C.A.V9, 1)} m/s, carries ${f(C.core, 3)} MW. The bypass jet, ${f(C.Wb, 1)} kg/s at ${f(C.V19e, 1)} m/s, carries ${f(C.byp, 3)} MW. The air came in at the flight speed, ${v0} m/s, with ${f(C.ram, 3)} MW. Out minus in is ${f(C.add, 2)} MW. These powers come from unrounded speeds and flows, so your last figure may differ by one or two. In c1 the bypass jet left the nozzle more slowly, with a pressure push as well. Here that pressure has finished its work: ${f(C.V19e, 1)} m/s is the bypass jet’s whole push divided by its flow.` },
{ ch: 1, pic: P.askTh, get picNarrow() { return phone('askTh'); },
  eq: [['t|η<sub>th</sub>|v', 'e|=|o', 'a|added|v', 'd|÷|o', 'f|fuel|v']],
  ask: { q: `The engine burns ${f(C.Wf, 4)} kg of fuel each second, and each kilogram gives ${f(C.LHV, 1)} MJ. The air gains ${f(C.add, 2)} MW. What percentage of the fuel’s power becomes moving air?`, num: 100 * C.th, tol: 0.3, unit: '%',
    vals: [['fuel flow', C.Wf, 'kg/s'], ['heating value', C.LHV, 'MJ/kg'], ['power added', C.add, 'MW']],
    hints: ['Find the fuel’s power first: fuel flow × heating value. kg/s × MJ/kg = MW.', 'Divide the power added by the fuel’s power, then multiply by 100.'],
    traps: [[100 - 100 * C.th, 'That is the share that leaves as heat. Take it from 100 %.'], [C.th, 'That is the fraction. Multiply by 100 for a percentage.'], [C.fuel, 'That is the fuel’s power in megawatts. Now divide the power added by it.'], [100 / C.th, 'Inverted: the power added goes on top.'], [100 * C.add / C.LHV, 'You divided by the heat in one whole kilogram. Multiply it by the fuel flow first.'], [100 * C.ov, 'That is the share that reaches the aircraft. Here, use the power added to the air.']],
    why: `${f(C.Wf, 4)} × ${f(C.LHV, 1)} = ${f(C.fuel, 2)} MW, and ${f(C.add, 2)} ÷ ${f(C.fuel, 2)} = ${f(C.th, 3)}, so ${TH} %. The other ${f(C.heat, 2)} MW leave as heat, nearly all of it in the exhaust. Unit c2 showed why some heat must be thrown away, even by a perfect engine.` },
  tone: 'encouraging', say: 'That share has a name: the thermal efficiency. Your turn. How large is it?',
  more: 'Efficiency is always what you wanted, divided by what you paid. In the first job you wanted moving air, and you paid with fuel. The Greek letter η (eta) stands for efficiency, and the small th stands for thermal.' },

{ ch: 2, pic: P.second, get picNarrow() { return phone('second'); },
  eq: [['w|wake|v', 'e|=|o', 'a|added − thrust power|v']],
  eqAt: { 0: [['j|job 2|v', 'e|→|o', 'k|moving air into push|v']], 1: [['p|power|v', 'e|=|o', 'f|force × speed|v']], 2: [['p|thrust power|v', 'e|=|o', 'f|F × V₀|v']], 3: [['p|thrust power|v', 'e|=|o', `n|${f(C.push, 2)} MW|v`]], 4: [['w|wake|v', 'e|=|o', 'a|added − thrust power|v']] },
  say: `The second job is to turn that moving air into push. Power is force times speed. So thrust power is the thrust, times the speed of the aircraft. That is ${f(C.push, 1)} megawatts. The last ${f(C.wake, 1)} stay behind, in air that still moves after the aircraft has gone. That moving air is the wake.`,
  more: `Thrust is ${f(kN, 2)} kN and the flight speed, V₀, is ${v0} m/s. Multiply: ${f(kN, 2)} × ${v0} = ${f(kW)} kW, or ${f(C.push, 2)} MW. Now watch from the ground as the aircraft flies past. The air was still before it came. Afterwards the air is moving backwards, and that motion cost fuel. On the runway, with the brakes on, the flight speed is zero. Then the thrust is large but the thrust power is zero: every bit of the added power is left in the air.` },
{ ch: 2, pic: P.one, get picNarrow() { return phone('one'); },
  eq: [['s|Vj² − V₀²|v', 'e|=|o', 'd|(Vj − V₀)(Vj + V₀)|v']],
  eqAt: { 0: [['p|η<sub>p</sub>|v', 'e|=|o', 't|thrust power|v', 'd|÷|o', 'a|added|v']], 2: [['a|added|v', 'e|=|o', 'd|½ṁ(Vj² − V₀²)|v']], 3: [['t|thrust power|v', 'e|=|o', 'd|ṁ(Vj − V₀)V₀|v']], 4: [['s|Vj² − V₀²|v', 'e|=|o', 'd|(Vj − V₀)(Vj + V₀)|v']] },
  say: 'The share that pushes is called the propulsive efficiency. To see what sets it, take one jet. Seen from the engine, air arrives at the flight speed, and leaves at the jet speed. The power added is half the mass flow, times the difference of the squared speeds. Thrust power is the mass flow, times the speed gained, times the flight speed. One rule helps: a difference of squares is the difference times the sum.',
  more: 'Try the rule with small numbers. 5 squared minus 3 squared is 25 − 9 = 16. The difference is 2, the sum is 8, and 2 × 8 = 16 too. Here the numbers are the jet speed, Vj, and the flight speed, V₀. This one jet is a simple model: all the air leaves at one speed, already spread out to the outside pressure, and the small mass of the fuel is ignored.' },
{ ch: 2, pic: P.one, get picNarrow() { return phone('one'); },
  eq: [['p|η<sub>p</sub>|v', 'e|=|o', 't|thrust power|v', 'd|÷|o', 'a|added|v']],
  ask: { q: 'Propulsive efficiency is thrust power ÷ power added: ṁ(Vj − V₀)V₀ over ½ṁ(Vj² − V₀²). Cancel all you can. Type it using Vj and V₀.', expr: '2*V0/(Vj+V0)', placeholder: 'your formula', vars: { V0: [200, 260], Vj: [300, 650] },
    hints: ['Write Vj² − V₀² as (Vj − V₀)(Vj + V₀). Then ṁ and Vj − V₀ are both above and below the line.', 'What is left is V₀ over ½(Vj + V₀). Dividing by a half is the same as multiplying by 2.'],
    traps: [['V0/(Vj+V0)', 'Nearly. Dividing by ½ doubles the answer.'], ['V0/(2*(Vj+V0))', 'The ½ is under the line. Dividing by a half multiplies by 2.'], ['(Vj+V0)/(2*V0)', 'Inverted: thrust power goes on top.'], ['(Vj-V0)/(Vj+V0)', 'That is the share left in the wake. The share that pushes is 1 minus this.'], ['2*Vj/(Vj+V0)', 'Thrust power is force times the flight speed, V₀, not the jet speed.'], ['V0/Vj', 'Close, but the sum Vj + V₀ stays under the line.'], ['2*V0/(Vj-V0)', 'Vj − V₀ cancels. The sum, Vj + V₀, is what stays.'], ['2*V0/Vj+V0', 'Brackets: divide by the whole sum, (Vj + V₀).']],
    why: 'ηp = 2V₀/(Vj + V₀). Divide the top and the bottom by V₀ and it reads 2/(1 + Vj/V₀), the way most books print it. The mass flow has gone.' },
  tone: 'encouraging', say: 'Your turn. Divide one by the other, and cancel what you can.',
  more: 'Two things cancel. The mass flow is in both powers. The speed gained, Vj − V₀, is in both too, once the squares are split. That leaves V₀ on top, and half the sum of the two speeds below.' },
{ ch: 2, pic: P.eta, get picNarrow() { return phone('eta'); },
  eq: [['p|η<sub>p</sub>|v', 'e|=|o', 'r|2/(1 + Vj/V₀)|v']],
  say: `Only the ratio of the two speeds is left. A jet no faster than the aircraft would waste nothing, but it would not push either. An early turbojet’s jet left at about ${f(C.tj.x, 1)} times the flight speed, and only ${f(100 * C.tj.eta)} percent pushed. ESN 011’s jets are gentler, so ${f(100 * C.pr)} percent does.`,
  more: `The curve is for one jet. ESN 011 has two jets at different speeds, so its point comes from the powers themselves: ${f(C.push, 2)} ÷ ${f(C.add, 2)} = ${PR} %. Put all its air into one jet with the same thrust and the formula gives ${f(100 * C.one.eta, 1)} %. The two are close but not the same: two unequal jets always leave a little more behind than one even jet.` },

{ ch: 3, pic: P.askOv, get picNarrow() { return phone('askOv'); },
  eq: [['o|η<sub>o</sub>|v', 'e|=|o', 't|thrust power|v', 'd|÷|o', 'f|fuel|v']],
  ask: { q: `At cruise, ESN 011’s thermal efficiency is ${TH} %. Its propulsive efficiency is ${f(C.push, 2)} ÷ ${f(C.add, 2)} = ${PR} %. What percentage of the fuel’s power ends up pushing the aircraft?`, num: 100 * C.ov, tol: 0.3, unit: '%',
    vals: [['thermal efficiency', 100 * C.th, '%'], ['propulsive efficiency', 100 * C.pr, '%']],
    hints: ['The second job only receives what the first job passes on.', `Take ${PR} % of ${TH} %: turn both into fractions, multiply, then × 100.`],
    traps: [[100 * (C.th + C.pr), 'An engine cannot give more than it gets. The jobs come one after the other, so multiply.'], [50 * (C.th + C.pr), 'That is the average. The jobs come one after the other, so multiply.'], [100 - 100 * C.ov, 'That is the share lost on the way. Take it from 100 %.'], [C.ov, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * C.th / C.pr, 'You divided. A share of a share is a product.'], [100 * (C.pr - C.th), 'Take a share of a share: multiply, do not subtract.'], [1e4 * C.ov, 'Turn the percentages into fractions before you multiply.']],
    why: `${f(C.th, 3)} × ${f(C.pr, 3)} = ${f(+f(C.th, 3) * +f(C.pr, 3), 3)}. Straight from the powers, ${f(C.push, 2)} ÷ ${f(C.fuel, 2)} = ${f(C.ov, 3)}, so ${OV} %: the same, apart from rounding. So the missing ${f(C.rest)} MW are found: ${f(C.heat, 1)} MW left as heat, and ${f(C.wake, 1)} MW left in the wake.` },
  tone: 'curious', say: 'Now put the two jobs together. The share that gets all the way through is the overall efficiency. How large is it?',
  more: 'Imagine a letter that passes through two post offices. The first loses some letters, and the second can only deliver what the first one sends. To find the share that arrives, multiply the two shares. It works for any chain of machines.' },
{ ch: 3, pic: P.two, get picNarrow() { return phone('two'); },
  ask: { q: `Two engines make the same ${f(kN)} kN at the same flight speed. Both turn the same share of their fuel into moving air. Which one burns less fuel?`, choices: ['The narrow one: a faster jet pushes harder', 'The wide one: more air, moved more gently', 'Neither: the same thrust needs the same fuel'], ans: 1,
    hints: ['The thrust power is the same for both. Which one leaves less behind in the wake?'],
    whyNot: ['This is the usual belief. Each kilogram does push harder, but it also takes far more power to speed it up, and more is left in the wake.', '', 'The thrust power is the same, but the power added is not. The fast jet leaves more in the wake.'],
    why: `The wide one. It must add ${f(C.one.add, 1)} MW to its air. The narrow one must add ${f(C.tj.add, 1)} MW for the same push, so it burns ${f(C.moreFuel)} % more fuel. Each engine here is one simple jet. This is why airliner engines grew wide.` },
  tone: 'curious', say: 'Here is the same thrust, made two ways. This one moves a lot of air gently. This one moves a little air very fast. Which burns less fuel?' },
{ ch: 3, pic: P.limit, get picNarrow() { return phone('limit'); },
  eq: [['a|air flow|v', 'e|grows with|o', 'd|D²|v']],
  eqAt: { 0: [['p|η<sub>p</sub>|v', 'e|=|o', 'r|2/(1 + Vj/V₀)|v']], 2: [['a|air flow|v', 'e|grows with|o', 'd|D²|v']] },
  say: `So why not build a giant fan? Each step up costs more than the last. Air flow grows with the fan’s area, so with its diameter squared. For the same thrust, ${f(100 * C.steps[0].e)} percent needs a fan almost four metres across. And ${f(100 * C.steps[1].e)} percent needs almost six. A bigger fan is heavier, has more drag, and must still clear the runway. In the end those costs outweigh the fuel it saves.`,
  more: `Diameter squared means this: a fan twice as wide has four times the area, so it takes in four times the air. To take in twice the air, make the fan √2 = ${f(Math.SQRT2, 2)} times as wide. ESN 011’s fan is ${f(C.D0 / 100, 2)} m across and takes in ${f(C.W2, 1)} kg/s. These fans all take in the same air for each square metre. Weight is the hard part: a heavier engine needs a stronger wing, and the aircraft then needs more lift and more thrust.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Turbojets, turbofans, propellers and a boat’s water jet, with fresh numbers each time. Then size a fan.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly',
  say: `First, fire into moving air. Then moving air into push. Multiply the two shares, and to lose less, move more air more gently. Now practise, then find the smallest fan that turns ${GOAL} percent of its added power into push.` }
];

window.LESSON = {
  id: 'c3-watch', v: 2, title: 'Where the fuel goes', tag: 'c3 · Watch · 4 min to listen, about 11 with the questions',
  chapters: [`${f(C.fuel, 1)} MW`, 'Fire to moving air', 'Moving air to push', 'Both jobs together'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Job one, fire into moving air: thermal efficiency is the power added to the air ÷ the fuel’s power.', 'Job two, moving air into push: propulsive efficiency is thrust power ÷ the power added. For one jet it is 2/(1 + Vj/V₀). You derived it.', `Multiply the two for the overall efficiency. For ESN 011 at cruise that is ${OV} %: ${f(C.heat, 1)} MW leave as heat and ${f(C.wake, 1)} MW stay in the wake.`, 'More air, moved more gently, wastes less. A bigger fan also costs weight, drag and room under the wing.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { Wf: C.Wf, LHV: C.LHV, fuel: C.fuel, core: C.core, byp: C.byp, ram: C.ram, add: C.add, push: C.push, wake: C.wake, heat: C.heat, rest: C.rest, th: C.th, pr: C.pr, ov: C.ov, thp: +f(C.th, 3) * +f(C.pr, 3), thPct: 100 * C.th, prPct: 100 * C.pr, ovPct: 100 * C.ov,
    W9: C.W9, V9: C.A.V9, Wb: C.Wb, V19e: C.V19e, V0: C.V0, kN, kW, W2: C.W2, one: C.one.m, oneV: C.one.Vj, oneEta: 100 * C.one.eta, oneAdd: C.one.add, tj: C.tj.m, tjV: C.A.VTJ, tjEta: 100 * C.tj.eta, tjX: C.tj.x, tjAdd: C.tj.add, moreFuel: C.moreFuel,
    goal: 100 * C.A.GOAL, e90: 100 * C.steps[0].e, e95: 100 * C.steps[1].e, d90: C.steps[0].d, d95: C.steps[1].d, D0: C.D0 / 100, root2: Math.SQRT2 },
  lit: [0, 1, 2, 3, 4, 5, 8, 9, 16, 25, 50, 100],   // small-number example of the squares; axis ticks
  asserts: [['about a third of the fuel’s power pushes', C.ov > 0.3 && C.ov < 0.4], ['the shown powers add up', Math.abs(+f(C.heat, 2) + +f(C.wake, 2) + +f(C.push, 2) - +f(C.fuel, 2)) < 1e-9 && Math.abs(+f(C.wake, 2) + +f(C.push, 2) - +f(C.add, 2)) < 1e-9],
    ['overall is the product', Math.abs(C.th * C.pr - C.ov) < 1e-12], ['the bypass jet speeds up once its pressure is spent', C.V19e > 303.0], ['one jet: formula and powers agree', Math.abs(C.one.eta - C.push / C.one.add) < 1e-9 && Math.abs(C.tj.eta - C.push / C.tj.add) < 1e-9],
    ['two unequal jets waste more than one', C.pr < C.one.eta], ['the fast jet needs more fuel', C.moreFuel > 40], ['almost four and almost six metres', C.steps[0].d > 3.8 && C.steps[0].d < 4 && C.steps[1].d > 5.6 && C.steps[1].d < 6]],
  referee: []   // test/referee.mjs compares every power, efficiency and speed with the engine model's cruise point
};
})();
