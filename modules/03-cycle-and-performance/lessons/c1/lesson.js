/* c1 · Watch: "What you throw, minus what you swallow". Plan v2: at most 4 minutes, the learner derives a line, every number
   computed. Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit and asserts; test/referee.mjs
   referees every ESN 011 value against the engine model's cruise point (check.mjs's MODEL has take-off keys only: c1-KCR-2). */
(function () {
'use strict';
const LP = window.LP, C = window.C1, f = LP.f, P = window.C1P;
const kN = v => f(v / 1000, 1);
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), cruise: Mach number, altitude, mass flow, bypass ratio, fuel flow and net thrust',
  `Nozzle exits at cruise (jet speeds, the bypass exit pressure and area): the course engine model’s cruise point, declared in calc.js until JetRef carries them`,
  'Assumptions: the International Standard Atmosphere at cruise height; cold-air γ for the speed of sound',
  'Checked against the course engine model’s cruise thrust (test/referee.mjs)',
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 3; Mattingly, Elements of Propulsion, ch. 1 (the thrust equation)'];

const B = [
{ ch: 0, pic: P.hook, picNarrow: P.hookN,
  eq: [[`g|${kN(C.Fg)}|n`, 'gu|kN|u', 'mi|−|o', 'q|?|o', 'e|=|o', `n|${kN(C.Fn)}|n`, 'nu|kN|u']],
  eqAt: { 0: [['M|Mach|v', `m|${f(C.M0, 1)}|n`]], 1: [[`g|${kN(C.Fg)}|n`, 'gu|kN|u']], 2: [[`g|${kN(C.Fg)}|n`, 'gu|kN|u', 'ar|→|o', `n|${kN(C.Fn)}|n`, 'nu|kN|u']], 3: [[`g|${kN(C.Fg)}|n`, 'gu|kN|u', 'mi|−|o', 'q|?|o', 'e|=|o', `n|${kN(C.Fn)}|n`, 'nu|kN|u']] },
  tone: ['warmly', null, null, 'curious'],
  say: `At cruise, ESN 011 flies at Mach ${f(C.M0, 1)}, ${f(C.ALT / 1000, 1)} kilometres up. Its jets give ${kN(C.Fg)} kilonewtons of gross thrust, mostly from the air they throw out of the back. Yet the pylon that holds it feels only ${kN(C.Fn)} kilonewtons. Where did the other ${kN(C.ram)} kilonewtons go?`,
  more: `The pylon is the strut that joins the engine to the wing: the push it feels is close to the push the aircraft gets. ESN 011’s two jets leave at up to ${f(C.A.V9, 1)} m/s. Together they give ${kN(C.Fg)} kN of gross thrust: mostly the momentum they carry out each second, plus a pressure push you meet later: small beside the gross thrust, but nearly a quarter of the net. But only ${kN(C.Fn)} kN of net thrust is left for the aircraft. The other ${kN(C.ram)} kN is used up somewhere in the sum, and this unit finds where. Strictly, ${kN(C.Fn)} kN is the uninstalled thrust: the drag of the casing around the engine, the nacelle, is booked with the aircraft’s drag.` },
{ ch: 0, pic: P.hook, picNarrow: P.hookN,
  ask: { guess: true, q: `The jets give ${kN(C.Fg)} kN of gross thrust, but the pylon feels ${kN(C.Fn)} kN. What takes the rest?`, choices: ['Air drag on the outside of the engine casing', 'The cost of taking air on board at flight speed', 'Heat lost in the hot exhaust'], ans: 1,
    whyNot: ['Drag on the casing is real, but it is counted with the aircraft’s drag, and it is much smaller. The missing push is about the air that goes through the engine.', '', 'Heat lost in the exhaust wastes fuel, but it is not a force. A force needs a change in momentum.'],
    why: `Drag on the casing is real, but it is booked with the aircraft’s drag, not inside the engine’s thrust. Heat lost in the exhaust wastes fuel, but it is not a backward force. The answer: the engine takes ${f(C.W2, 1)} kg of air on board every second, and that air is already moving at flight speed. So the engine only gets credit for how much faster it throws the air out. The missing ${kN(C.ram)} kN is called ram drag. Next you derive it.` },
  tone: 'encouraging', say: 'Guess first. What takes the missing push?' },

{ ch: 1, pic: P.box,
  eq: [['m1|ṁV₀|v', 'ar|→|o', 'm2|ṁVj|v']],
  eqAt: { 0: [['F|F|v', 'e|=|o', 'q|?|o']], 1: [['m1|ṁV₀|v']], 2: [['m1|ṁV₀|v', 'ar|→|o', 'm2|ṁVj|v']] },
  say: 'Ride along with the engine, and draw a box around it. Each second, ṁ kilograms of air enter the box at the flight speed, V₀. The same air leaves at the jet speed, Vj, much faster. Speeding that air up takes a force, and the air pushes back on the engine just as hard.',
  more: 'This is Newton’s second law in its momentum form: force equals the momentum added each second. Momentum is mass times speed. In one second, ṁ kilograms arrive carrying ṁV₀ of momentum and leave carrying ṁVj. The difference is the force on the air, backwards. By Newton’s third law the air pushes the engine forward just as hard. We ride with the engine, so the air arrives at V₀, the flight speed.' },
{ ch: 1, pic: P.boxYou,
  eq: [['F|F|v', 'e|=|o', 'q|?|o']], eqDone: [['F|F|v', 'e|=|o', 'm|ṁ|v', 'p1|(|o', 'Vj|Vj|v', 'mi|−|o', 'V0|V₀|v', 'p2|)|o']],
  more: 'Momentum per second out of the box is ṁVj. Momentum per second into it is ṁV₀. The force is the change: out minus in. Type it with m for ṁ.',
  ask: { q: 'Each second, ṁ kilograms of air arrive at V₀ and leave at Vj. Type the net force F on the engine. Use m for ṁ.', expr: 'm*(Vj - V0)', placeholder: 'e.g. m × (…)', vars: { m: [10, 1000], Vj: [300, 1500], V0: [0, 280] },
    hints: ['Force = momentum out each second minus momentum in each second.', 'Out: ṁVj. In: ṁV₀. Subtract, and keep ṁ outside a bracket.'],
    traps: [['m*Vj', 'You left out the momentum the air brings in: subtract ṁV₀.'], ['m*(V0 - Vj)', 'Order: out minus in. In minus out points backwards.'], ['m*(Vj + V0)', 'A change means subtract: out minus in.'], ['m*Vj - V0', 'Brackets: ṁ multiplies both speeds.'], ['m*(Vj - V0)^2/2', 'That is the kinetic power the jet adds, not the force. Force is mass flow times the change in speed.']],
    why: 'F = ṁ(Vj − V₀). You just derived the thrust equation.' },
  tone: 'encouraging', say: 'Your turn. Momentum is mass times speed. Type the force: the momentum gained each second.' },
/* the learner finds the arrow that is gone; the recorded line (and "Explain again") waits for that tap: kit/fun/find.js, fun/quiet.js */
{ ch: 1, pic: P.names, find: 'Your turn first: which arrow is gone? Then you hear their names.',
  eq: [['F|F|v', 'e|=|o', 'g|ṁVj|v', 'mi|−|o', 'r|ṁV₀|v']], hl: ['g', 'r'],
  ask: { q: 'The aircraft stands still on the runway with its engine running. Which of the two is gone?', choices: ['ṁVj, the jet going out', 'ṁV₀, the air coming in', 'Neither: both are there'], ans: 1,
    whyNot: ['The engine is running, so its jet still leaves. Which of the two speeds is zero when you stand still?', '', 'Look at the two speeds, Vj and V₀. Is one of them zero when you stand still?'],
    hints: ['Vj is how fast the jet leaves. V₀ is how fast the aircraft flies.', 'Standing still, how fast does the aircraft fly?'],
    why: 'It is ṁV₀. Standing still, V₀ is zero, so nothing is taken away from the jet’s push.' },
  eqAt: { 0: [['g|ṁVj|v']], 1: [['g|ṁVj|v', 'mi|−|o', 'r|ṁV₀|v']], 2: [['F|F|v', 'e|=|o', 'g|ṁVj|v', 'mi|−|o', 'r|ṁV₀|v']] },
  say: 'The momentum leaving each second, ṁVj, is the gross thrust. The momentum arriving, ṁV₀, is the ram drag: the price of taking air on board. Net thrust is gross thrust minus ram drag. On the runway, V₀ is zero, so there is no ram drag at all.',
  more: `Gross thrust is what the jets give. Ram drag is what the engine pays to swallow air that is already moving. At the start of the take-off run the aircraft stands still, V₀ = 0, so net and gross are the same (the static rating): that is how ESN 011 makes ${f(C.FnTO / 1000, 1)} kN on the runway. At cruise the ram drag is large, because every kilogram arrives at the flight speed.` },

{ ch: 2, pic: P.streams,
  eq: [['F|F|v', 'e|=|o', 'b|ṁ₁₉V₁₉|v', 'p|+|o', 'c|ṁ₉V₉|v', 'mi|−|o', 'r|ṁ₀V₀|v']],
  eqAt: { 0: [['r|ṁ₀V₀|v']], 1: [['b|ṁ₁₉V₁₉|v', 'mi|−|o', 'r|ṁ₀V₀|v']], 2: [['b|ṁ₁₉V₁₉|v', 'p|+|o', 'c|ṁ₉V₉|v', 'mi|−|o', 'r|ṁ₀V₀|v']], 3: [['F|F|v', 'e|=|o', 'b|ṁ₁₉V₁₉|v', 'p|+|o', 'c|ṁ₉V₉|v', 'mi|−|o', 'r|ṁ₀V₀|v']] },
  say: `ESN 011 takes in ${f(C.W2, 1)} kilograms of air each second, at ${f(C.V0, 1)} metres per second. Of that, ${f(C.Wb, 1)} kilograms go round the core and leave the bypass nozzle at ${f(C.A.V19, 1)} metres per second. The core’s ${f(C.Wc, 1)} kilograms, plus ${f(C.Wf, 2)} kilograms of fuel, leave the core nozzle at ${f(C.A.V9, 1)}. So each jet gets its own gross term.`,
  more: `Station numbers: 0 is the air far ahead, 19 the bypass nozzle exit, 9 the core nozzle exit. The core air is the total divided by one plus the bypass ratio: ${f(C.W2, 1)} ÷ (1 + ${f(C.BPR, 2)}) = ${f(C.Wc, 1)} kg/s. The fuel, ${f(C.Wf, 2)} kg/s, is carried on board, so it arrives with no speed relative to the engine. It adds to the momentum out, not to the ram drag.` },
{ ch: 2, pic: P.streams, eq: [['b|ṁ₁₉V₁₉|v', 'e|=|o', 'q|?|o']], eqDone: [['b|ṁ₁₉V₁₉|v', 'e|=|o', `q|${kN(C.mom19)}|n`, 'u|kN|u']],
  ask: { q: `The bypass nozzle throws ${f(C.Wb, 1)} kg/s of air at ${f(C.A.V19, 1)} m/s. What push does that jet give, ṁ₁₉V₁₉, in kN?`, num: C.mom19 / 1000, tol: 0.5, unit: 'kN',
    vals: [['ṁ₁₉', C.Wb, 'kg/s'], ['V₁₉', C.A.V19, 'm/s']],
    hints: ['A jet’s gross thrust is its mass flow times its speed.', 'kg/s × m/s = N. Divide by 1,000 for kN.'],
    traps: [[C.mom19, 'That is in newtons. Divide by 1,000 for kilonewtons.'], [C.Wb * (C.A.V19 - C.V0) / 1000, 'That already takes off the ram drag. Here we want the jet’s push alone: ṁ₁₉V₁₉.'], [C.W2 * C.A.V19 / 1000, `Only the bypass air leaves this nozzle: use ${f(C.Wb, 1)} kg/s, not all ${f(C.W2, 1)}.`], [C.Wb / C.A.V19, 'Multiply mass flow by speed, do not divide.']],
    why: `${f(C.Wb, 1)} kg/s × ${f(C.A.V19, 1)} m/s = ${kN(C.mom19)} kN. The core jet carries ${f(C.Wc, 1)} kg/s of air plus ${f(C.Wf, 2)} kg/s of fuel, ${f(C.W9, 1)} kg/s in all, so it adds ${f(C.W9, 1)} × ${f(C.A.V9, 1)} = ${kN(C.mom9)} kN more.` },
  say: 'Your turn: the push of the bypass jet.' },
{ ch: 2, pic: P.streams, eq: [['r|ṁ₀V₀|v', 'e|=|o', 'q|?|o']], eqDone: [['r|ṁ₀V₀|v', 'e|=|o', `q|${kN(C.ram)}|n`, 'u|kN|u']],
  ask: { q: `All ${f(C.W2, 1)} kg/s of air arrive at the flight speed, ${f(C.V0, 1)} m/s. What is the ram drag, ṁ₀V₀, in kN?`, num: C.ram / 1000, tol: 0.1, unit: 'kN',
    vals: [['ṁ₀', C.W2, 'kg/s'], ['V₀', C.V0, 'm/s']],
    hints: ['Ram drag is the momentum the air brings in each second.', 'All the air arrives at flight speed: ṁ₀ × V₀, then ÷ 1,000 for kN.'],
    traps: [[C.W2 * C.A.V19 / 1000, 'That uses the bypass jet speed. The air arrives at the flight speed, V₀.'], [C.W2, 'That is the mass flow alone. Multiply it by the flight speed: kg/s × m/s = N, then ÷ 1,000 for kN.'], [C.ram, 'That is in newtons. Divide by 1,000 for kilonewtons.'], [C.Wb * C.V0 / 1000, `All the air arrives at flight speed, the core air too: use ${f(C.W2, 1)} kg/s.`], [(C.W2 + C.Wf) * C.V0 / 1000, 'The fuel is carried on board, so it does not arrive at flight speed. Use the air alone.'], [C.Wc * C.V0 / 1000, `All the air arrives at flight speed, not only the core’s: use ${f(C.W2, 1)} kg/s.`]],
    why: `${f(C.W2, 1)} kg/s × ${f(C.V0, 1)} m/s = ${kN(C.ram)} kN. That is the missing push from the start: the ram drag.` },
  say: 'Now the price of the air: the ram drag.' },

{ ch: 3, pic: P.pres,
  eq: [['p|(Ps₁₉ − P₀)|v', 'x|×|o', 'a|A₁₉|v']],
  eqAt: { 0: [['Fp|pressure term|v']], 2: [['p|(Ps₁₉ − P₀)|v']], 3: [['p|(Ps₁₉ − P₀)|v', 'x|×|o', 'a|A₁₉|v']] },
  tone: ['thoughtful'],
  say: `One more term. The bypass nozzle is choked: its jet leaves at the speed of sound and cannot go faster. So the air leaves still squeezed, at ${f(C.A.PS19 / 1000, 1)} kilopascals, against ${f(C.P0 / 1000, 1)} outside. That extra pressure, over the exit area of ${f(C.A.A19, 2)} square metres, is a push too.`,
  more: 'A simple narrowing nozzle can speed a jet up only to the speed of sound, Mach 1, at its exit. The bypass air arrives with more pressure than it needs to get there. The nozzle cannot use the rest to speed the jet up, so the jet leaves above the outside pressure and spreads out only after it has left. The term (Ps₁₉ − P₀)A₁₉ counts that leftover push on the engine. The core nozzle is not choked: its jet expands all the way to the outside pressure, so its pressure term is zero. The pressure term is not free thrust: a longer, flared nozzle that expanded the bypass jet fully would give slightly more in total. A simple nozzle is shorter and lighter, so the small loss is accepted. And the box is drawn far enough out that the outside air presses on every face at P₀; only where a jet leaves above P₀ is there a pressure force left over.' },
{ ch: 3, pic: P.pres, eq: [['Fp|pressure term|v', 'e|=|o', 'q|?|o']], eqDone: [['Fp|pressure term|v', 'e|=|o', `q|${kN(C.Fp)}|n`, 'u|kN|u']],
  ask: { q: `In the bypass exit, Ps₁₉ = ${f(C.A.PS19 / 1000, 2)} kPa. Outside, P₀ = ${f(C.P0 / 1000, 2)} kPa. The exit area A₁₉ = ${f(C.A.A19, 2)} m². What is the pressure term (Ps₁₉ − P₀)A₁₉, in kN?`, num: C.Fp / 1000, tol: 0.08, unit: 'kN',
    vals: [['Ps₁₉', C.A.PS19 / 1000, 'kPa'], ['P₀', C.P0 / 1000, 'kPa'], ['A₁₉', C.A.A19, 'm²']],
    hints: ['Force = pressure × area. Only the extra pressure, above the outside air, pushes.', 'kPa × m² = kN.'],
    traps: [[C.A.PS19 / 1000, 'That is the whole exit pressure, in kPa. Only the extra over the outside pressure pushes: subtract P₀, then multiply by the exit area.'], [(C.A.PS19 - C.P0) / 1000, 'That is the extra pressure, in kPa. Multiply it by the exit area: kPa × m² = kN.'], [C.A.PS19 * C.A.A19 / 1000, 'That is the jet’s whole pressure times the area. Only the extra over the outside pressure pushes: subtract P₀ first.'], [C.Fp, 'That is in newtons: Pa × m² = N. With kPa you get kN directly.'], [(C.A.PS19 - C.P0) / C.A.A19 / 1000, 'Multiply by the area: pressure is force per area, so force = pressure × area.'], [(C.A.PS19 + C.P0) * C.A.A19 / 1000, 'Subtract the outside pressure, do not add it.']],
    why: `(${f(C.A.PS19 / 1000, 2)} − ${f(C.P0 / 1000, 2)}) kPa × ${f(C.A.A19, 2)} m² = ${kN(C.Fp)} kN. Nearly a quarter of the net thrust comes from this one term: too big to leave out.` },
  say: 'Work out that push: the pressure term.' },
{ ch: 3, pic: P.sum, eq: [['F|F|v', 'e|=|o', 'q|?|o', 'u|kN|u']], eqDone: [['F|F|v', 'e|=|o', `q|${kN(C.Fn)}|n`, 'u|kN|u']],
  ask: { q: `Bypass jet ${kN(C.mom19)} kN, core jet ${kN(C.mom9)} kN and pressure term ${kN(C.Fp)} kN push forward. Ram drag ${kN(C.ram)} kN pulls back. What is ESN 011’s net thrust at cruise, in kN?`, num: C.Fn / 1000, tol: 0.15, unit: 'kN',
    vals: [['ṁ₁₉V₁₉', C.mom19 / 1000, 'kN'], ['ṁ₉V₉', C.mom9 / 1000, 'kN'], ['pressure', C.Fp / 1000, 'kN'], ['ṁ₀V₀', C.ram / 1000, 'kN']],
    hints: ['Add the three forward pushes, then subtract the ram drag.', 'F = ṁ₁₉V₁₉ + ṁ₉V₉ + (Ps₁₉ − P₀)A₁₉ − ṁ₀V₀.'],
    traps: [[C.Fg / 1000, 'That is the gross thrust. Subtract the ram drag to get the net.'], [(C.Fn - C.Fp) / 1000, 'You left out the pressure term.'], [(C.Fg + C.ram) / 1000, 'Ram drag pulls back: subtract it, do not add it.'], [(C.Fn - C.mom9) / 1000, 'You left out the core jet.'], [C.Fn, 'That is in newtons. The terms are already in kN.']],
    why: `${kN(C.mom19)} + ${kN(C.mom9)} + ${kN(C.Fp)} − ${kN(C.ram)} = ${kN(C.Fn)} kN. The engine model gives ${kN(C.FnRef)} kN: the same. And the opening question is answered: the missing ${kN(C.ram)} kN pays for taking the air on board.` },
  say: 'Now add it all up, as arrows tip to tail. The bypass jet pushes forward. So does the core jet. So does the pressure term. The ram drag pulls back. Your turn: what net thrust is left?' },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Net thrust for turbojets, turbofans, rockets and fire hoses, with fresh numbers each time. Then throw ESN 011’s air as gently as you can.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly',
  say: `Same push, different throw. ESN 011 throws a lot of air, gently. Throwing only the core’s air would need a jet at ${f(C.VjCore)} metres per second. That jet would leave ${f(C.wakeCore / C.wakeAll, 1)} times as much power in its wake as one gentle jet of all the air. That is why engines have big fans. Now practise the equation on other engines, then find how gently ESN 011 could throw its air.` }
];

window.LESSON = {
  id: 'c1-watch', v: 2, title: 'What you throw, minus what you swallow', tag: 'c1 · Watch · 4 min to listen, about 12 with the questions',
  chapters: [`${f(C.Fg / 1000)} kN or ${kN(C.Fn)}?`, 'Derive it', 'Two jets', 'The pressure term'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Net thrust F = ṁ(Vj − V₀): momentum out minus momentum in, each second. You derived it.', 'ṁVj is the gross thrust; ṁV₀ is the ram drag, the price of taking air on board. At take-off V₀ = 0.', 'Each jet gets its own term; the fuel adds to the mass out, not to the ram drag.', 'A choked nozzle adds a pressure term (Ps − P₀)A at its exit.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { M0: C.M0, altKm: C.ALT / 1000, W2: C.W2, BPR: C.BPR, Wf: C.Wf, V0: C.V0, Wb: C.Wb, Wc: C.Wc, W9: C.W9, V9: C.A.V9, V19: C.A.V19, PS19k: C.A.PS19 / 1000, P0k: C.P0 / 1000, dPk: (C.A.PS19 - C.P0) / 1000, A19: C.A.A19,
    mom19k: C.mom19 / 1000, mom9k: C.mom9 / 1000, Fpk: C.Fp / 1000, Fgk: C.Fg / 1000, ramk: C.ram / 1000, Fnk: C.Fn / 1000, FnRefk: C.FnRef / 1000, FnTOk: C.FnTO / 1000, VjAll: C.VjAll, VjCore: C.VjCore, wakeRatio: C.wakeCore / C.wakeAll },
  lit: [0, 1, 2, 9, 19, 1000],
  asserts: [['the bypass nozzle leaves the jet above the outside pressure (choked)', C.A.PS19 > C.P0], ['nearly a quarter of the net thrust is the pressure term', C.Fp / C.Fn > 0.2 && C.Fp / C.Fn < 0.25],
    ['the hand sum matches the engine model to rounding', Math.abs(C.Fn - C.FnRef) < 0.005 * C.FnRef], ['the ram drag is most of the gross thrust at cruise', C.ram > C.Fg / 2],
    ['the core-only jet is much faster', C.VjCore > 3 * C.VjAll], ['the core jet is faster than the bypass jet', C.A.V9 > C.A.V19]],
  referee: []   // ESN 011's cruise values: test/referee.mjs (check.mjs's MODEL has no cruise keys yet: c1-KCR-2)
};
})();
