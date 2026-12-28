/* t3 · Watch: "Where did the air go?". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit and asserts; test/referee.mjs referees them
   against the engine model. Pictures: pics/*.js (window.T3P); each picture's data-at cues name sentences of the step that
   first shows it. */
(function () {
'use strict';
const LP = window.LP, T = window.T3, f = LP.f, P = window.T3P, JK = 'J/(kg·K)';
const SRC = ['ESN 011 numbers: JetRef (kit/reference/). Take-off and cruise: air taken in, fan speed. Cruise: altitude and flight Mach number. Take-off: compressor exit temperature. Cold-air cp and R',
  'Standard atmosphere (ISA): 288.15 K and 101,325 Pa at sea level; 218.8 K and 23.84 kPa at ESN 011’s cruise altitude',
  'cp of air from 288 K to 900 K: the course engine model (test/referee.mjs). Helium: cp 5,193 and R 2,077 J/(kg·K)',
  'Highest cabin altitude in normal flight, 8,000 ft: US rule 14 CFR 25.841(a)',
  'Çengel, Boles & Kanoğlu, Thermodynamics: An Engineering Approach: ideal-gas equation of state, specific heats of ideal gases'];
const open = s => (s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length;
const capT = src => !open(src) && /(?<![A-Za-z])t(?![A-Za-z])/.test(src) ? 'Type the temperature with a capital T.' : null;

/* the way on for a learner who is here for the story, at every question that needs an answer (t2's pattern) */
const story = (idea, to, go = 'Skip to the next picture') => `<span class="qs">Here for the story? ${idea} <a href="#watch&step=${to}">${go} ›</a></span>`;

const ONE = [['k|1 kg, 1 degree|v']];   // step 11's board until its question is answered
const B = [
{ ch: 0, pic: P.bag, tone: [null, null, null, 'curious'],
  say: 'A sealed bag of crisps swells as the aircraft climbs. No air got in. The same air just takes more room. And what has the air outside the window done?',
  more: 'Try it on your next flight. Take a sealed bag, and look at it on the ground and again at cruise. Nothing has been added, and nothing has leaked out. Yet it is much tighter. By the end of this lesson you can say why, with numbers.' },
{ ch: 0, pic: P.fans, tone: [null, null, null, 'curious'],
  say: `ESN 011’s fan takes in ${f(T.Wto)} kilograms of air every second at take-off. At cruise it gets only ${f(T.Wcr)}. The fan is the same size, and turns at ${f(100 * T.N)} percent of the speed. So where did the air go?`,
  more: `${f(T.Wcr)} kg/s is ${f(100 * T.share)} % of ${f(T.Wto)} kg/s. If the fan only turned slower, it would still get ${f(100 * T.N)} %. So most of the change has another cause.` },
{ ch: 0, pic: P.fans, ask: { guess: true, q: `At cruise the fan gets only ${f(100 * T.share)} % of the air it took in at take-off, each second. What is the main reason?<span class="qs">Any guess will do: it is not marked.</span>`, choices: ['The fan turns much slower at cruise', 'The air itself is different up there', 'The engine is flying too fast to swallow the air'], ans: 1,
  whyNot: ['It does turn a little slower.', '', 'Flying fast helps: it packs the air together in front of the engine.'],
  why: `The slower fan explains only a small part: it still turns at ${f(100 * T.N)} % of the speed. Flying fast helps: it packs the air. So what is different about the air itself?` },
  tone: 'encouraging', say: 'Guess first. Where did the air go?' },

{ ch: 1, pic: P.press,
  say: 'Air is molecules, flying about and hitting every wall. Those hits are its pressure, p. Pack more in, or heat them so they fly faster, and the pressure rises. Count it from empty space: that is absolute pressure. A tyre gauge starts at the outside air. So add the outside pressure to its reading.',
  more: `Pressure is a push spread over an area. One pascal is one newton on each square metre, and a kilopascal is 1,000 of them. In empty space nothing hits at all, so the pressure there is zero. Air at sea level is at about ${f(T.pslk)} kPa. A flat tyre still has that much inside, and its gauge says zero. So a gauge reading of ${f(T.A.TYRE)} kPa means ${f(T.A.TYRE)} + ${f(T.pslk)} = ${f(T.tyreAbs)} kPa, the absolute pressure.` },
{ ch: 1, pic: P.law, eq: [['p|p|v', 'v|V|v', 'eq|=|o', 'm|m|v', 'r|R|v', 't|T|v']],
  say: `One law ties it together. Pressure times volume equals mass times R times temperature, in pascals, cubic metres and kelvin. R is the gas constant: each gas has its own. Take one cubic metre of air on the runway, on a standard day. Divide pressure times volume by R times temperature. It holds ${f(T.rho0, 3)} kilograms.`,
  more: `A standard day is ${f(T.A.TSL - T.K0)} °C at sea level: engineers compare everything with it. Use pascals, cubic metres and kelvin, never °C. Kelvin is °C + ${f(T.K0, 2)}. For air, R = ${f(T.R, 2)} ${JK}. Divide both sides of pV = mRT by RT, and you have the mass: m = pV ÷ (RT). A gas that follows this law is called an ideal gas. Air is very close to one in most of an engine. Near the point where a gas turns liquid, or at very high pressure, the law drifts off.` },
{ ch: 1, pic: P.sealed, eq: [['a|p₁V₁/T₁|v', 'eq|=|o', 'b|p₂V₂/T₂|v']],
  eqAt: { 0: [['p|p|v', 'v|V|v', 'eq|=|o', 'm|m|v', 'r|R|v', 't|T|v']], 2: [['a|p₁V₁/T₁|v', 'eq|=|o', 'b|p₂V₂/T₂|v']], 5: [['v2|V₂|v', 'eq|=|o', 'v1|V₁|v', 'x|×|o', 'pp|p₁/p₂|v']] },
  say: 'Back to the bag. It is sealed, so m and R stay the same. Then pV over T stays the same too. As the aircraft climbs, the cabin’s pressure falls. The temperature hardly changes. So as p goes down, V goes up. A real film holds some back.',
  more: `1 is before, 2 is after. In normal flight the cabin’s pressure may fall to about ${f(T.pcab)} kPa, from ${f(T.pslk)} on the ground. This is the pressure inside the cabin, not that of the thin air outside. With nothing to hold it, the air in the bag would take ${f(T.pslk, 1)} ÷ ${f(T.pcab, 1)} = ${f(T.grow, 2)} times the room. The dashed line shows its size on the ground, and the picture lets the film stretch freely. A real bag goes tight before that. In a steel tank V cannot change. Then p over T stays the same: heat the tank, and its pressure rises.` },
{ ch: 1, pic: P.rho, eq: [['r|ρ|v', 'eq7|=|o', 'q|?|o']], eqDone: [['r|ρ|v', 'eq7|=|o', 'q|p/(RT)|v']],
  ask: { q: 'Density, ρ, is the mass in each cubic metre: ρ = m ÷ V. Start from pV = mRT. Write ρ using only p, R and T.' + story('The idea: more pressure packs the gas, more heat spreads it.', 8), expr: 'p/(R*T)', vars: { p: [20000, 400000], R: [180, 2100], T: [215, 900] }, formulaHint: capT,
    hints: ['You want m ÷ V on one side. Divide both sides of pV = mRT by V.', 'Now p = (m ÷ V) × RT = ρRT. Divide by RT.'],
    traps: [['R*T/p', 'Turned over: that is the room one kilogram takes, in m³/kg. Which units does density have?'], ['p/R*T', 'Brackets: divide by the whole of RT.'], ['p*R*T', 'This grows when the gas gets hotter. At one pressure, does hot gas get denser?'], ['p/T', 'R is still there: divide by R too.']],
    why: 'Divide pV = mRT by V:<br>p = (m ÷ V) × RT.<br>m ÷ V is ρ, so p = ρRT.<br>Divide by RT: ρ = p ÷ (RT).<br>Pressure packs the gas, heat spreads it. Hot air is thin and lifts wings less, so some planes in Phoenix could not take off.' },
  tone: 'encouraging', say: 'Your turn. Density, rho, is the mass in each cubic metre. Write it from the gas law.',
  more: 'Density is how tightly the gas is packed. pV = mRT has m and V in it, and you want m ÷ V. One division gets you there, and V is gone: it does not matter how much space you look at.' },

{ ch: 2, pic: P.two, ask: { q: `At cruise the air is at ${f(T.Tc, 1)} K, ${f(T.drop)} degrees colder than on the runway. Is each cubic metre of it heavier than on the runway, or lighter?${story('Guess, or go on.', 10, 'Skip to the picture that shows the answer')}`, choices: ['Heavier', 'Lighter', 'The same'], ans: 1,
    hints: ['ρ = p ÷ (RT). Which two things have changed up there?'],
    whyNot: ['The cold does pack the air. But the pressure is lower up there, and that spreads it. The temperature in kelvin falls by about a quarter. Does the pressure fall by more than that, or less?', '', 'The cold packs the air, and the low pressure spreads it. They cancel only if both fall by the same share. The temperature in kelvin falls by about a quarter. Does the pressure fall by more than that?'],
    why: 'Two things change with height. The air is colder, which packs it. The pressure is far lower, which spreads it much more. So the air is thinner. Engineers say it is less dense. Colder air is denser, unless its pressure falls by more.' },
  tone: 'curious', say: `At cruise the air is ${f(T.drop)} degrees colder than on the runway. Is each cubic metre heavier there, or lighter?`,
  more: 'Many people know that cold air is heavy, and that is true in one room. But a room has one pressure. Climb, and there is less air above you to press down.' },
{ ch: 2, pic: P.cruise, eq: [['r|ρ|v', 'eq|=|o', 'a|p/(RT)|v']],
  ask: { q: `ESN 011 cruises at ${f(T.alt)} m. How dense is the air outside? Give 3 figures.<span class="qd"><i>p = ${f(T.pc, 2)} kPa</i> <i>T = ${f(T.Tc, 1)} K</i> <i>R = ${f(T.R, 2)} ${JK}</i></span>${story('The idea: each cubic metre up there holds about a third as much air.', 10)}`, num: T.rhoC, tol: T.rhoC * 0.01, unit: 'kg/m³',
    vals: [['p', T.pc, 'kPa'], ['R', T.R, JK], ['T', T.Tc, 'K']],
    hints: ['ρ = p ÷ (RT), with p in pascals.', `${f(T.pc, 2)} kPa is ${f(T.pc * 1000)} Pa.`],
    traps: [[T.rhoC / 1000, 'The pressure is in kPa. Multiply by 1,000 for pascals.'], [1 / T.rhoC, 'Turned over: ρ = p ÷ (RT).'], [T.pc * 1000 / (T.R * T.A.TSL), 'That used the runway’s temperature. Use the temperature up there.'], [T.A.PSL / (T.R * T.Tc), 'That used the runway’s pressure. Use the pressure up there.'], [T.rho0, 'That is the runway’s air. Use p and T at cruise.'], [T.pc * 1000 / (T.R * (T.K0 - T.Tc)), 'That used °C. The law needs kelvin, and this temperature is in kelvin already.']],
    why: `p = ${f(T.pc, 2)} kPa × 1,000 = ${f(T.pc * 1000)} Pa.<br>ρ = p ÷ (RT) = ${f(T.pc * 1000)} ÷ (${f(T.R, 2)} × ${f(T.Tc, 1)}) = ${f(T.rhoC, 3)} kg/m³.<br>Sense check: it is about a third of the runway’s ${f(T.rho0, 3)}.` },
  say: 'Now put a number on it. How dense is the air where ESN 011 cruises?' },
{ ch: 2, pic: P.effects, tone: ['thoughtful'],
  say: `The air never left. It is spread out, like the air in your bag. The cold alone would make it ${f(T.cold, 2)} times as dense. But the pressure is only ${f(T.pr, 3)} of the runway’s. Multiply them: ${f(T.left, 2)}, about a third. Next: what does it cost to heat this air?`,
  more: `Density ratio = pressure ratio × temperature ratio turned over. That is ${f(T.p0 / 1000, 2)} ÷ ${f(T.pslk, 1)}, times ${f(T.A.TSL, 1)} ÷ ${f(T.Tc, 1)}. The engine still gets ${f(100 * T.share)} % of its take-off air, not ${f(100 * T.left)} %: at Mach ${f(T.M, 1)} the air piles up in front of it, and that gains more than the slower fan loses. Together they give about ${f(100 * T.ramN)} %; the rest is how the fan works at cruise. Unit t5 counts it, with mass flow = density × speed × area.` },

/* the learner says first which box costs more; the recorded line (and "Explain again") waits for that tap: kit/fun/find.js, fun/quiet.js.
   So the board of sentence 0 has two states: the question until the tap, the answer after it; then the board builds up with the voice */
{ ch: 3, pic: P.lid, find: 'Your turn first: one question about two boxes. Then comes the answer.',
  ask: { q: `One kilogram of air must get one degree warmer. Once in a locked box, once under a lid that can slide up. Which takes more heat?${story('Guess, or go on.', 12)}`, choices: ['The locked box', 'The box with the sliding lid', 'Both the same'], ans: 1,
    whyNot: ['In the locked box, all the heat goes to the air. In the other box, warm air takes more room. What must it move to get it?', '', 'The air gets one degree warmer in both, yes. But in one box something also moves. Does moving it come free?'],
    hints: ['Warm air takes more room, if it can. What happens to the lid?', 'Pushing a lid up is work. Where does the energy for it come from?'],
    why: 'The sliding lid costs more. The air warms by the same one degree, and it also pushes the lid up. That push is work, and the heat pays for it.' },
  eq: [['k|1 kg, 1 degree|v']], eqDone: [['cp|cp|v', 'm|−|o', 'cv|cv|v', 'eq|=|o', 'r|R|v']], eqAt: { get 0() { return window.JetFind && window.JetFind.told() ? this[6] : ONE; }, 2: [['cv|cv|v']], 5: [['cp|cp|v', 'gt|>|o', 'cv|cv|v']], 6: [['cp|cp|v', 'm|−|o', 'cv|cv|v', 'eq|=|o', 'r|R|v']] },
  say: 'The engine squeezes this air, and that heats it. Warm one kilogram of air by one degree, in a rigid box. That takes cv. Now give the box a sliding lid. The air warms, and pushes the lid up. Pushing is work, so this costs more: cp. The extra is exactly R.',
  more: `cv is for constant volume, cp for constant pressure. For air, ${f(T.cp, 1)} − ${f(T.R, 2)} = ${f(T.cv, 2)} ${JK}. In an engine the air flows on and pushes the air ahead of it, as it pushes the lid here. That is why units like t1 use cp. In a steady flow of an ideal gas with no heat in or out, cp × ΔT is the work, even when the pressure changes. That leaves out any change in the air’s speed: with one, use the change in total temperature (see Exam depth, on the unit page). In a sealed steel tank nothing moves, so use cv.` },
{ ch: 3, pic: P.ratio, eq: [['cp|cp|v', 'eq|=|o', 'g|γR/(γ − 1)|v']], eqAt: { 0: [['g|γ|v', 'eq|=|o', 'cp|cp/cv|v']], 3: [['cp|cp|v', 'm|−|o', 'cv|cv|v', 'eq|=|o', 'r|R|v']], 4: [['cp|cp|v', 'm|−|o', 'cv|cp/γ|v', 'eq|=|o', 'r|R|v']], 5: [['cp|cp(γ − 1)|v', 'eq|=|o', 'g|γR|v']], 6: [['cp|cp|v', 'eq|=|o', 'g|γR/(γ − 1)|v']] },
  say: `For the same squeeze, some gases warm more than others. Gamma tells you which: cp divided by cv. For air it is ${f(T.gam, 1)}. Start from cp minus cv equals R. Write cv as cp over gamma. Multiply by gamma, and take out cp. Divide by gamma minus one, and you have cp.`,
  more: 'Take the lines slowly. cp − cp/γ = R. Multiply everything by γ: γ × cp − cp = γR. Now γ lots of cp, less one lot, is γ − 1 lots: cp(γ − 1) = γR. Divide by γ − 1, and you have cp. Gamma has no unit. The higher it is, the more a gas warms in the same squeeze, so you will meet it in every compressor.' },
{ ch: 3, pic: P.helium, eq: [['g|γ|v', 'eq|=|o', 'c|cp/cv|v']],
  ask: { q: `Helium has cp = ${f(T.A.CPHE)} ${JK} and R = ${f(T.A.RHE)} ${JK}. What is its γ? Give 3 figures.${story('The idea: helium warms more than air when you squeeze it.', 14)}`, num: T.gamHe, tol: 0.012, unit: '(ratio, no unit)',
    vals: [['cp', T.A.CPHE, JK], ['R', T.A.RHE, JK]], hints: ['First find cv: cp − cv = R.', 'Then γ = cp ÷ cv.'],
    traps: [[T.A.CPHE / T.A.RHE, 'That is cp ÷ R. Find cv = cp − R first.'], [1 / T.gamHe, 'Turned over: γ = cp ÷ cv, always above 1.'], [T.A.CPHE / (T.A.CPHE + T.A.RHE), 'cv is smaller than cp: subtract R.'], [T.gam, 'That is air’s γ. Helium has its own.'], [T.A.CPHE / (T.A.CPHE - T.R), 'That used air’s R. Helium has its own R.']],
    why: `cv = cp − R = ${f(T.A.CPHE)} − ${f(T.A.RHE)} = ${f(T.cvHe)} ${JK}.<br>γ = cp ÷ cv = ${f(T.A.CPHE)} ÷ ${f(T.cvHe)} = ${f(T.gamHe, 3)}.<br>That is higher than air’s ${f(T.gam, 1)}: helium flies as single atoms, which have fewer ways to store energy.` },
  tone: 'encouraging', say: 'Your turn, with helium. What is its gamma?' },
{ ch: 3, pic: P.climb, eq: [['m|mean cp|v', 'eq|=|o', 'a|(cold + hot)/2|v']], eqAt: { 0: [['c|cp|v']], 4: [['m|mean cp|v', 'eq|=|o', 'a|(cold + hot)/2|v']] },
  say: `Work per kilogram is cp times the temperature rise, and unit t1 used one cp throughout. But hot molecules also vibrate, and that takes energy too. That makes cp climb. From the inlet of our core compressors to their exit, it goes from ${f(T.cpc)} to ${f(T.cph)}. Take the average of the two ends.`,
  more: `${f(T.cpc)} + ${f(T.cph)} = ${f(T.cpc + T.cph)}, and half of that is ${f(T.cpm)} ${JK}. In t1, cp for cold air was ${f(T.cp, 1)}: the usual textbook value. Here it is ${f(T.cpc)} at 15 °C, from the course’s own gas model. The two differ by about 0.1 %, which does not matter. The climb to ${f(T.cph)} does. The average of the ends is close, not exact: over this range it is less than 1 % too high.` },
{ ch: 3, pic: P.work, eq: [['w|w|v', 'eq|=|o', 'a|mean cp|v', 'x|×|o', 'd|ΔT|v']],
  ask: { q: `At take-off, how much work do ESN 011’s core compressors give each kilogram?<span class="qd"><i>${f(T.A.TSL, 2)} K in</i> <i>${f(T.T3, 1)} K out</i> <i>cp cold = ${f(T.cpc)} ${JK}</i> <i>cp hot = ${f(T.cph)} ${JK}</i></span>${story('The idea: hot air needs more energy for each degree, so the work is a little more than one cold cp gives.', 16)}`, num: T.w, tol: T.w * 0.01, unit: 'kJ/kg', placeholder: '3 figures',
    vals: [['cp cold', T.cpc, JK], ['cp hot', T.cph, JK], ['T in', T.A.TSL, 'K'], ['T out', T.T3, 'K']],
    hints: ['First the average: add the two cp values and divide by 2.', 'Then w = mean cp × ΔT. Divide by 1,000 for kJ.'],
    traps: [[T.cpc * T.dT / 1000, 'That used the cold cp all the way. Take the average of the two.'], [T.w1, `That is t1’s answer, with cp = ${f(T.cp, 1)} all the way. Take the average of the two values here.`], [T.cph * T.dT / 1000, 'That used the hot cp all the way. Take the average of the two.'], [2 * T.w, 'You added the two cp values. Divide by 2.'], [T.w * 1000, 'That is in J/kg. Divide by 1,000 for kJ/kg.'], [T.cpm * T.T3 / 1000, 'Multiply by the change in temperature, not by the hot end alone.']],
    why: `Mean cp = (${f(T.cpc)} + ${f(T.cph)}) ÷ 2 = ${f(T.cpm)} ${JK}.<br>ΔT = ${f(T.T3, 1)} − ${f(T.A.TSL, 2)} = ${f(T.dT, 1)} K.<br>w = mean cp × ΔT = ${f(T.cpm)} × ${f(T.dT, 1)} ÷ 1,000 = ${f(T.w)} kJ/kg.<br>With the cold cp all the way, as in t1, it was ${f(T.w1)} kJ/kg. This is about ${f(T.over)} % more.` },
  say: 'Now find the work in our core compressors, with the average cp.',
  more: `The ${f(T.A.TSL, 2)} K is the air at the front of the fan. So this work includes what the inner part of the fan does, as in t1. The rule is the same as in t1: work per kilogram = cp × ΔT. Only cp is new: use the average of the two ends. It is a little too high: the exact climb in cp adds about ${f(T.climb)} % to the work, and this average adds about ${f(T.over)} %.` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Tyres, balloons, airships and hot turbines, with fresh numbers each time. Then choose a cooler for a ground version of ESN 011.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'So the air is still up there, only spread out. You can now count the gas in any space. You also know what each degree costs. Next: practise, then choose a cooler.' }
];

window.LESSON = {
  id: 't3-watch', v: 2, title: 'Where did the air go?', tag: 't3 · Watch · 4 min to listen, about 15 with the questions',
  chapters: ['The missing air', 'Count the gas', 'Up there', 'What a degree costs'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Gas law: pV = mRT. Pressure in pascals from empty space (add the outside pressure to a gauge reading), temperature in kelvin. Each gas has its own R.', 'A sealed gas keeps m and R, so pV ÷ T stays the same: p₁V₁/T₁ = p₂V₂/T₂.', `Density ρ = p ÷ (RT). At ESN 011’s cruise altitude it is ${f(T.rhoC, 3)} kg/m³, ${f(100 * T.left)} % of the runway’s. Colder air is denser, unless its pressure falls by more.`, 'cp − cv = R, because a gas that can push its surroundings away also does work. γ = cp ÷ cv, and cp = γR ÷ (γ − 1).', `cp climbs with temperature. Take the average of the two ends, then use w = cp ΔT: ${f(T.w)} kJ for each kilogram in ESN 011’s core compressors.`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { Wto: T.Wto, Wcr: T.Wcr, N: 100 * T.N, share: 100 * T.share, shareD: T.share, PSL: T.A.PSL, pslk: T.pslk, TSL: T.A.TSL, TYRE: T.A.TYRE, tyreAbs: T.tyreAbs, K0: T.K0, R: T.R, rho0: T.rho0, pcab: T.pcab, grow: T.grow, Tc: T.Tc, drop: T.drop, alt: T.alt, pc: T.pc, pcPa: T.pc * 1000, rhoC: T.rhoC,
    inv: 1 / T.rhoC, cold: T.cold, pr: T.pr, left: T.left, leftPc: 100 * T.left, ramN: 100 * T.ramN, M: T.M, cp: T.cp, cv: T.cv, gam: T.gam, cpHe: T.A.CPHE, RHe: T.A.RHE, cvHe: T.cvHe, gamHe: T.gamHe, T3: T.T3, cpc: T.cpc, cph: T.cph, cpm: T.cpm, cpSum: T.cpc + T.cph, dT: T.dT, w: T.w, w1: T.w1, over: T.over, climb: T.climb, slC: T.A.TSL - T.K0 },
  lit: [0, 1, 2, 3, 0.1, 1000],
  asserts: [['cruise air is about a third as dense', Math.abs(T.left - 1 / 3) < 0.03], ['pressure beats the cold', T.pr * T.cold < 1], ['air’s gamma is 1.4', Math.abs(T.gam - 1.4) < 0.005], ['helium’s gamma is above air’s', T.gamHe > T.gam], ['cp minus cv is R', Math.abs(T.cp - T.cv - T.R) < 1e-9],
    ['the two values of cold cp differ by about 0.1 %', Math.abs(T.cpc / T.cp - 1) < 0.002], ['the cabin’s pressure is below the ground’s and above the outside’s', T.pcab < T.pslk && T.pcab > T.pc], ['the learner’s rounded inputs give the model’s density', Math.abs(T.rhoC * T.A.TSL / T.A.PSL * T.R / T.left - 1) < 0.001]],
  referee: []   // check.mjs's model table has no cruise entries yet (kit change request); test/referee.mjs referees them
};
})();
