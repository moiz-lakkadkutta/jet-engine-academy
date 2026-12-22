/* t2 · Watch: "Why can't we have it all back?". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit and asserts; test/referee.mjs referees them
   against the engine model. Pictures: pics/*.js (window.T2P); each picture's data-at / data-hi cues name sentences of the
   step that first shows it. */
(function () {
'use strict';
const LP = window.LP, T = window.T2, f = LP.f, P = window.T2P;
const JK = 'J/(kg·K)';
const SRC = ['ESN 011 numbers: JetRef (kit/reference/). Cruise: fuel flow, thrust, flight Mach number, altitude and T4. Take-off: fan pressure ratio, mass flow and bypass ratio. Design: the fan’s polytropic efficiency. Cold-air cp and R',
  'Assumptions: standard atmosphere (218.8 K outside at 35,000 ft; 288.15 K at sea level); tea at 80 °C in a room at 20 °C',
  'Checked against the course engine model: fuel power, thrust power, fan exit temperature and entropy rise (test/referee.mjs)',
  'Çengel & Boles, Thermodynamics: An Engineering Approach, 9th ed., ch. 6 (second law), 7 (entropy) and 8 (exergy)'];
const capT = src => /(?<![A-Za-z])t\s*_?[0-2hc₀₁₂](?![A-Za-z])/.test(src) ? 'Type temperatures with a capital T: Th and Tc.' : null;

const B = [
{ ch: 0, pic: P.bill, tone: [null, null, null, null, 'curious'],
  say: `ESN 011 is at cruise, burning fuel worth ${f(T.fuel, 1)} megawatts. Its thrust does ${f(T.thrust, 1)} megawatts of work, pushing the aircraft along. The first law says that energy is never lost. So the other ${f(T.rest)} megawatts still exist. Why can’t the engine have them back?`,
  more: `Fuel power is fuel flow times heating value. Thrust power is thrust times flight speed: ${f(T.thrust, 1)} MW, about ${f(T.sharePc)} % of the fuel. The rest warms the air behind the aircraft and stirs it. Every joule can be accounted for. This lesson is about why accounting for it is not the same as having it back.` },
{ ch: 0, pic: P.bill, ask: { guess: true, q: `The other ${f(T.rest)} MW still exist, in the air behind the engine. Why can’t the engine turn all of it into thrust?`, choices: ['It could: today’s engines are just not good enough yet', 'The energy gets used up inside the engine', 'Heat can never all be turned into work, by any engine'], ans: 2,
  whyNot: ['Better engines do win some of it back. But there is a part no engine can ever win, and you can calculate it.', 'Energy is never used up: that is the first law. All of it can still be found, mostly as warm air.', ''],
  why: 'No engine, however good, can turn all of its heat into work. That is the second law of thermodynamics. The rest of this lesson shows why, and how much is out of reach.' },
  tone: 'encouraging', say: 'Guess first. Why can’t we have it all?' },

{ ch: 1, pic: P.film, tone: ['thoughtful'],
  say: 'Film a hot cup of tea going cold. Its heat spreads out into the room. Now play the film backwards. The room’s heat gathers itself up, and the cold tea turns hot. The first law allows both films: the energy adds up either way. Yet you know at once which one is real.',
  more: 'In the backwards film, not one joule is created or destroyed. The room gives up exactly the heat that the tea gains. So the first law has no objection. But nobody has ever seen it happen. Nature has a direction, and energy alone cannot tell you which way it points. We need a second quantity that can.' },
{ ch: 1, pic: P.split, eq: [['s|entropy moved|v', 'eq|=|o', 'q|heat|v', 'd|÷|o', 't|temperature|v']],
  eqAt: { 0: [['q|heat|v']], 1: [['s|entropy moved|v', 'eq|=|o', 'q|heat|v', 'd|÷|o', 't|temperature|v']] },
  say: 'So take the heat that moves. Divide it by the temperature it moves at, in kelvin: that is the entropy the heat carries. The hot tea loses a little entropy. The cooler room gains more, because the same heat counts for more where it is colder. So the total goes up. Backwards, the total would go down, and that never happens.',
  more: `Say ${f(T.A.QTEA)} J leaves the tea. At ${f(T.A.TEA, 2)} K the tea loses ${f(T.sTea, 2)} J/K. The room, at ${f(T.A.ROOM, 2)} K, gains ${f(T.sRoom, 2)} J/K. So ${f(T.sMade, 2)} J/K of entropy has been made, and no energy. That is the second law: the total entropy can stay the same or rise, never fall. You may have heard that entropy is disorder. Spreading is a better picture: entropy rises when energy spreads out to where it is cooler and can do less.` },
{ ch: 1, pic: P.cooler, ask: { q: 'A cooler takes heat out of hot air, and passes it to cold water. The air’s entropy falls. Has the cooler broken the second law?', choices: ['No: the water gains more entropy than the air loses', 'Yes: entropy can never fall', 'No: the law only applies to engines'], ans: 0,
    hints: ['The same heat leaves the air and enters the water. Which of the two is colder?'],
    whyNot: ['', 'The entropy of one part can fall. It is the total, of everything the heat touches, that never does.', 'The law applies to everything: tea, coolers, engines, you. Look at where the air’s heat goes.'],
    why: 'The same heat leaves warm air and enters colder water, so it counts for more on the water’s side. One part’s entropy may fall, but only if another part gains at least as much. Always add up everything.' },
  tone: 'curious', say: 'A cooler takes heat out of hot air, and the air’s entropy falls. Has it broken the law?',
  more: 'A fridge does the same to your food. The food’s entropy falls, the kitchen’s rises by more, and the electricity pays for it.' },

{ ch: 2, pic: P.engine,
  say: 'Now an engine that turns heat into work. The heat arrives carrying entropy. The work leaves by a turning shaft, and work carries none. But entropy can’t be destroyed, and in a steady engine it can’t pile up. So it must go out with some heat, into the cold air. That is why no engine can turn all its heat into work.',
  more: 'Heat always carries entropy: the heat divided by the temperature it moves at. A turning shaft or a lifted weight has none, because all of its energy moves together. So picture entropy as luggage that arrives with the heat. The only door out is the cold side, and only heat can carry it through. Cold air helps: the colder it is, the less heat it takes to carry the same entropy.' },
{ ch: 2, pic: P.derive, eq: [['a|Qh|v q', 'd1|/|o q', 'b|Th|v q', 'eq7|=|o q', 'c7|Qc|v q', 'd2|/|o q', 'e|Tc|v q', 'r7||v q1 a7']],
  ask: { q: 'Take the best engine possible: it makes no entropy of its own, so Qh/Th = Qc/Tc. Heat Qh comes in, Qc goes out, and the rest is work. What share of the heat, W/Qh, becomes work? Use Th (hot) and Tc (cold).', expr: '1 - Tc/Th', placeholder: 'e.g. 1 − …', vars: { Th: [500, 1800], Tc: [200, 320] }, formulaHint: capT,
    hints: ['Energy: W = Qh − Qc. So W/Qh = 1 − Qc/Qh.', 'From the entropy line, find Qc/Qh using only Tc and Th.'],
    traps: [['Tc/Th', 'That is the share that must leave as heat. The work is what is left: take it from 1.'], ['1 - Th/Tc', 'Turn the ratio over. Th is larger than Tc, so this would be negative.'], ['Th/Tc', 'A share cannot be more than 1. Start from W/Qh = 1 − Qc/Qh.'], ['(Th - Tc)/Tc', 'Divide by the hot temperature: the heat came in at Th.'], ['Th - Tc', 'A share has no units. Divide the difference by Th.']],
    why: 'W/Qh = 1 − Tc/Th. No heat engine working between these two temperatures can do better. Engineers call it the Carnot efficiency. It has no room for skill or money: only two temperatures.' },
  tone: 'encouraging', say: 'Your turn. The best engine makes no entropy of its own: what comes in goes out. What share of the heat becomes work?',
  more: 'Two lines are enough. Energy: W = Qh − Qc. Entropy: Qh/Th = Qc/Tc, so Qc/Qh = Tc/Th. Put the second into the first. A real engine makes extra entropy, so it must throw away more heat than this.' },
{ ch: 2, pic: P.least, eq: [['w|W/Qh|v q', 'eq|=|o q', 'o|1|v q', 'm|−|o q', 'c|Tc|v q', 'd|/|o q', 'h|Th|v q', 'r8||v q1 a8']],
  ask: { q: `At cruise, ESN 011 burns ${f(T.fuel, 1)} MW of fuel. The mixed gas enters its turbine at ${f(T.Th)} K: take that as the hot side. The air outside is at ${f(T.Tc, 1)} K. At the very least, how much heat must leave?`, num: T.least, tol: T.least * 0.012, unit: 'MW',
    vals: [['heat in', T.fuel, 'MW'], ['Th', T.Th, 'K'], ['Tc', T.Tc, 'K']],
    hints: ['The share that becomes work is 1 − Tc/Th. So the share that must leave is Tc/Th.', 'Multiply that share by the heat that comes in.'],
    traps: [[T.most, 'That is the most work the heat could do. The question asks for the heat that must leave: take this from the heat in.'], [T.ceil, 'That is the share that could be work. Find the share that must leave, then multiply by the heat in.'], [T.Tc / T.Th, 'That is the share that must leave. Multiply it by the heat in, in MW.'], [T.fuel * T.Th / T.Tc, 'Turn the ratio over: cold divided by hot, less than 1.'], [T.rest, 'That is everything that does not become thrust. A perfect engine would still have to lose part of it: use Tc/Th.'], [T.least * 1000, 'That is in kW. Divide by 1,000 for MW.']],
    why: `${f(T.fuel, 1)} MW × ${f(T.Tc, 1)} ÷ ${f(T.Th)} = ${f(T.least, 2)} MW. Sense check: the outside air is about a seventh as hot as the gas, so about a seventh of the heat must leave.` },
  say: 'Now ESN 011 at cruise. Take the hot gas entering its turbine, and the cold air outside. How much heat must leave, at the very least?' },
{ ch: 2, pic: P.bills, tone: [null, null, null, 'thoughtful'],
  say: `So even a perfect engine at these temperatures throws away ${f(T.least, 1)} megawatts. No clever design changes that: only hotter gas, or colder air. ESN 011 is not perfect. It pays ${f(T.other)} megawatts more. Some of that is motion left behind in the wake. Some leaves in exhaust that is still hot, and could have done more work. The rest is lost because the engine makes entropy of its own.`,
  more: `An honest note on this ceiling. ${f(T.Th)} K is the average temperature of the gas entering the turbine, after cooler air has mixed in. The flame itself is hotter. But most of the heat goes into gas cooler than ${f(T.Th)} K, so the true limit for an engine like ESN 011 is lower. So ${f(T.least, 1)} MW is the smallest bill at this turbine temperature. The ceiling is also only about heat and work. What the jet’s motion wastes is a separate bill, with its own lesson later. And it applies to engines that burn their fuel for heat. Better engineering can shrink the ${f(T.other)} MW. Only a hotter turbine or colder air can shrink the ${f(T.least, 1)}.` },

{ ch: 3, pic: P.squeeze, eq: [['ds|Δs|v', 'eq|=|o', 'w|cp ln(T₂/T₁)|v', 'm|−|o', 'p|R ln(p₂/p₁)|v']],
  eqAt: { 0: [['ds|Δs|v', 'eq|=|o', 'q|?|o']], 2: [['ds|Δs|v', 'eq|=|o', 'w|cp ln(T₂/T₁)|v']], 3: [['ds|Δs|v', 'eq|=|o', 'w|cp ln(T₂/T₁)|v', 'm|−|o', 'p|R ln(p₂/p₁)|v']] },
  say: 'How does an engine make entropy? Follow one kilogram of air through a fan. Warming the air raises its entropy. Squeezing it, on its own, lowers its entropy. In a perfect fan the two cancel exactly. A real fan takes in no heat, but its friction warms the air a little too much. What is left over is entropy made.',
  more: 'Warmer molecules have more ways to share out their energy, so entropy goes up with temperature: cp ln(T₂/T₁). At the same temperature, squeezed molecules have less room, so entropy goes down with pressure: R ln(p₂/p₁). Here ln is the natural logarithm, and 1 and 2 mean in and out. Where does it come from? Heat carries entropy Q ÷ T. Warm the gas gently at constant pressure, and each small step takes cp ΔT of heat. Adding up cp ΔT ÷ T from T₁ to T₂ gives the logarithm. But losses make entropy even when no heat crosses: friction does it inside the fan.' },
{ ch: 3, pic: P.fan, eq: [['ds|Δs|v q', 'eq|=|o q', 'w|cp ln(T₂/T₁)|v q', 'm|−|o q', 'p|R ln(p₂/p₁)|v q', 'r11||v q1 a11']],
  ask: { q: `ESN 011’s fan at take-off: the air comes in at T₁ = ${f(T.T1, 2)} K and leaves at T₂ = ${f(T.T2, 2)} K, with ${f(T.FPR, 2)} times the pressure. How much entropy does the fan make in each kilogram?`, num: T.ds, tol: 0.25, unit: JK,
    vals: [['cp', T.cp, JK], ['R', T.R, JK], ['T₁', T.T1, 'K'], ['T₂', T.T2, 'K'], ['p₂/p₁', T.FPR, '']],
    hints: ['Find the warming term, cp × ln(T₂ ÷ T₁). Then the squeezing term, R × ln(p₂ ÷ p₁).', 'Keep 4 figures in both terms, then subtract: the answer is a small difference of two large numbers.'],
    traps: [[T.sWarm + T.sSqueeze, 'You added the two terms. Squeezing lowers the entropy: subtract.'], [T.sWarm, 'That is the warming alone. Subtract what the squeezing takes away.'], [T.sSqueeze, 'That is the squeezing alone. Subtract it from the warming term.'], [-T.ds, 'Order: warming minus squeezing. A machine with no heat loss can never lower the air’s entropy.'], [T.ds * Math.LOG10E, 'That used log (base 10). Entropy needs ln, the natural logarithm.'], [11, 'You rounded too early. Keep 4 figures in both terms, then subtract.'], [12, 'You rounded too early. Keep 4 figures in both terms, then subtract.'], [T.cp * Math.log(T.FPR) - T.R * Math.log(T.T2 / T.T1), 'You swapped cp and R. Temperature goes with cp, pressure with R.']],
    why: `Warming: ${f(T.cp, 1)} × ln(${f(T.T2, 2)} ÷ ${f(T.T1, 2)}) = ${f(T.sWarm, 1)}. Squeezing: ${f(T.R, 2)} × ln(${f(T.FPR, 2)}) = ${f(T.sSqueeze, 1)}. Left over: ${f(T.ds, 1)} ${JK}. Sense check: it is above zero, as the second law demands, and small, because this is a good fan.` },
  say: 'Now find it for ESN 011’s fan, at take-off. How much entropy does it make in each kilogram of air?',
  more: 'Why the fan, and why not the whole compressor? This formula treats cp as fixed. Air’s cp grows as it gets hot, and over the whole compressor at take-off that would make the answer about a third too small. In the fan the air warms by only about forty degrees, so the simple formula is right to better than one percent.' },
{ ch: 3, pic: P.perfect, ask: { q: 'A perfect fan gives the same pressure and makes no entropy. How does its air leave, compared with ESN 011’s fan?', choices: ['A little cooler', 'Just as warm', 'A little hotter'], ans: 0,
    hints: ['Same pressure, so the squeezing term is the same. With no entropy left over, what must the warming term be?'],
    whyNot: ['', 'The same squeeze and the same warming would leave the same entropy. A perfect fan leaves none.', 'Hotter air would mean even more entropy left over. A perfect fan leaves none.'],
    why: `Set Δs to zero, and the warming must match the squeezing exactly: the air leaves at ${f(T.T2p, 1)} K. ESN 011’s fan gives ${f(T.T2, 1)} K. Those extra ${f(T.extra, 1)} degrees are the mark of the losses. Engineers find a fan’s losses just this way: with thermometers and pressure probes behind it.` },
  tone: 'curious', say: 'A perfect fan gives the same pressure, and makes no entropy. Is its air cooler, or hotter?',
  more: 'A perfect squeeze still warms the air: you saw that in the last unit. The question is how much. The formula for no entropy made is T₂ = T₁ × (p₂/p₁)^(R/cp). You will use it in practice.' },
{ ch: 3, pic: P.lost, eq: [['l|lost work|v', 'eq|=|o', 't0|T₀|v', 'x|×|o', 's13|Δs|v']], eqAt: { 0: [['s13|Δs|v']], 1: [['l|lost work|v', 'eq|=|o', 't0|T₀|v', 'x|×|o', 's13|Δs|v']] }, tone: [null, null, null, 'thoughtful'],
  say: `What does that entropy cost? Multiply it by the temperature outside, and you get the work that is lost for good. For this fan it is ${f(T.lost, 1)} of its ${f(T.fanMW, 1)} megawatts. That energy is still there, in slightly warmer air. Energy is never used up. The chance to use it is.`,
  more: `For each kilogram: ${f(T.T1, 2)} K × ${f(T.ds, 1)} ${JK} = ${f(T.lostKg, 2)} kJ. The fan pushes ${f(T.mb)} kg of air round the core every second, so about ${f(T.lost, 1)} MW is lost. Both power numbers are for that air alone. Why the outside temperature? To get rid of extra entropy you must throw heat into the outside air, and that is the temperature it leaves at. Every loss in the engine sends this same kind of bill: friction, mixing, leaks, and above all burning fuel in cooler air.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Valves, coolers, power stations and an inventor’s claim, with fresh numbers each time. Then win back work from a hot exhaust.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'So the first law says you can’t lose energy. The second says you can’t have it all back as work. Now practise both on other machines. Then see how much you can win back from a hot exhaust.' }
];

window.LESSON = {
  id: 't2-watch', v: 2, title: 'Why can’t we have it all back?', tag: 't2 · Watch · 4 min to listen, about 12 with the questions',
  chapters: [`${f(T.rest)} MW`, 'One way only', 'The ceiling', 'Your turn'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Entropy moved = heat ÷ temperature, in kelvin. The same heat counts for more where it is colder. Losses make more entropy, even when no heat crosses.', 'Second law: the total entropy never falls. One part’s can, if another gains at least as much.', `Work carries no entropy, so some heat must leave. The most work is the share 1 − Tc/Th: with ${f(T.Th)} K at ESN 011’s turbine and cruise air outside, at least ${f(T.least, 1)} MW must go.`, `For a gas, Δs = cp ln(T₂/T₁) − R ln(p₂/p₁). ESN 011’s fan makes ${f(T.ds, 1)} ${JK} at take-off.`, 'Lost work = outside temperature × entropy made. The energy is still there; the chance to use it is not.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { fuel: T.fuel, thrust: T.thrust, rest: T.rest, sharePc: T.sharePc, QTEA: T.A.QTEA, TEA: T.A.TEA, ROOM: T.A.ROOM, teaC: T.A.TEA - T.K0, roomC: T.A.ROOM - T.K0, sTea: T.sTea, sRoom: T.sRoom, sMade: T.sMade,
    Th: T.Th, Tc: T.Tc, ceil: T.ceil, least: T.least, most: T.most, other: T.other, tr1: T.Tc / T.Th, tr2: T.fuel * T.Th / T.Tc,
    T1: T.T1, T2: T.T2, T2p: T.T2p, extra: T.extra, FPR: T.FPR, cp: T.cp, R: T.R, sWarm: T.sWarm, sSqueeze: T.sSqueeze, ds: T.ds, mb: T.mb, lostKg: T.lostKg, lost: T.lost, fanMW: T.fanMW, scaleLoC: T.T1 - T.K0, scaleHi: T.HI, scaleHiC: T.HI - T.K0, alt: LP.ref('esn011.cruise.alt') / 0.3048 },
  lit: [0, 1, 2, 4, 10, 1000],
  asserts: [['thrust is less than half of the fuel power', T.thrust < 0.5 * T.fuel], ['the outside air is about a seventh as hot as the gas', Math.abs(T.Tc / T.Th - 1 / 7) < 0.005], ['the fan makes entropy', T.ds > 0], ['a perfect fan’s air is cooler', T.T2p < T.T2], ['the fan warms the air by about forty degrees', Math.abs(T.rise - 40) < 3],
    ['the ceiling leaves less than the engine really loses', T.least < T.rest], ['the lost work is under a tenth of the fan’s work', T.lostPc < 10], ['the tea makes entropy', T.sMade > 0]],
  referee: []   // check.mjs's model table has no cruise or fan-exit entries yet (kit change request); test/referee.mjs referees them
};
})();
