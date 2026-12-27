/* t1 · Watch: "Where did the heat come from?". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit and asserts; test/referee.mjs referees the
   work against the engine model. Pictures: pics/*.js (window.T1P); each picture's data-at / data-hi cues name sentences
   of the step that first shows it. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;
const KJ = T.w / 1000, T3hotC = T.T3C + T.dDay;
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: compressor exit temperature T3, mass flow and bypass ratio; cold-air cp',
  'Assumptions: take-off from rest at ISA sea level, so the air reaches the engine at 288.15 K (15 °C)',
  'Checked against the course engine model’s enthalpy rise from the fan face to the compressor exit (test/referee.mjs)',
  'Çengel & Boles, Thermodynamics: An Engineering Approach, ch. 5 (energy analysis of control volumes); Saravanamuttoo et al., Gas Turbine Theory, ch. 2'];

const B = [
{ ch: 0, pic: P.pump, tone: [null, null, 'curious'],
  say: 'Pump up a bicycle tyre fast, and the bottom of the pump gets hot. You never lit anything. So where did the heat come from?',
  more: 'Try it: ten quick strokes on a floor pump, then touch the barrel near the hose. It is warm, sometimes too warm to hold. No flame, no battery, no chemical reaction. Only you, pushing.' },
{ ch: 0, pic: P.engine,
  say: `Now the same puzzle, at the size of our engine. ESN 011 runs at take-off power on the night test stand. A probe sits just behind the last compressor blade. It reads ${f(T.T3C)} degrees Celsius. And the fire is still ahead of this air, in the combustor.`,
  more: `Engineers call the compressor exit station 3, and its temperature T3. At take-off ESN 011’s T3 is ${f(T.T3, 1)} K, which is ${f(T.T3C)} °C. The air arrived at the fan at ${f(T.T2C)} °C. Fuel is only added after station 3, in the combustor.` },
{ ch: 0, pic: P.engine, ask: { guess: true, q: `The air leaving ESN 011’s compressor is at ${f(T.T3C)} °C, and no fuel has burned yet. Where did the heat come from?`, choices: ['Friction: the blades rub the air', 'The work the blades do squeezing the air', 'Heat leaking forward from the combustor'], ans: 1,
  whyNot: ['Friction and other losses add some heat, but only a small share. Even a perfect, loss-free compressor would heat the air almost as much.', '', 'The air flows away from the combustor, fast, and the compressor sits in front of it. Heat cannot swim upstream against a gale.'],
  why: 'The heat comes from the work. The blades push on the air and squeeze it; that work goes into the air as energy, and the air gets hotter. The rest of this lesson is the bookkeeping that proves it, and tells you exactly how much.' },
  tone: 'encouraging', say: 'Guess first. Where did that heat come from?' },

/* the learner says first what a night on the shelf does; the recorded line (and "Explain again") waits for that tap: kit/fun/find.js, fun/quiet.js */
{ ch: 1, pic: P.myth, tone: ['thoughtful'], find: 'Your turn first: one question about a dive tank. Then comes the answer.',
  ask: { q: 'A dive tank is pumped full, to very high pressure. That makes it hot. Then it stands on a shelf all night, still full. How warm is the air inside next morning?', choices: ['Still hot: it is still squeezed', 'As warm as the room', 'Colder than the room'], ans: 1,
    whyNot: ['It is still squeezed, yes. But nobody has squeezed it any further all night. Where can its heat go?', '', 'It did lose heat to the room. But heat only flows from warm to cool. When does that stop?'],
    hints: ['Filling the tank heats the air. After that, no more squeezing is done.', 'Think of a hot cup of tea. How warm is it after a night on the table?'],
    why: 'As warm as the room, and still at high pressure. Being squeezed does not keep air hot.' },
  say: 'Most people guess friction. But friction would warm the barrel where the piston rubs, all along it. The hottest part is the bottom, where the most squeezed air sits at the end of every stroke. And squeezed air does not stay hot: a filled dive tank cools back to room temperature. The heat comes from doing the squeezing, not from being squeezed.',
  more: 'Friction does add a little heat to a pump, but the main effect is compression: at the end of each stroke the hottest, most squeezed air sits at the bottom, so that is where the barrel warms most. The same holds in an engine: even a perfect, loss-free compressor would heat the air almost as much. A dive tank is filled to very high pressure; it gets hot while it fills, then cools down in the water bath, and its pressure falls a little as it cools. High pressure alone is not hot. Pushing the air into a smaller space is what heats it.' },
{ ch: 1, pic: P.books, eq: [['ein|energy in|v', 'eq|=|o', 'eout|energy out|v']],
  eqAt: { 0: [['kg|1 kg|v']], 1: [['ein|energy in|v', 'eq|=|o', 'eout|energy out|v']] },
  say: 'Keep the books for one kilogram of air passing through the compressor. Energy is never made or destroyed, only moved. In comes the energy the air carries, plus the work from the shaft. Out goes the energy the air carries away.',
  more: 'This is the first law of thermodynamics: energy is conserved. Draw a box around the compressor and keep a ledger for each kilogram that passes. No heat crosses the casing worth counting, so the only extra energy coming in is the shaft’s work.' },
{ ch: 1, pic: P.flow, eq: [['h|h|v', 'eq|=|o', 'u|u|v', 'pl|+|o', 'pv|pv|v']],
  eqAt: { 0: [['u|u|v']], 2: [['pv|pv|v']], 3: [['h|h|v', 'eq|=|o', 'u|u|v', 'pl|+|o', 'pv|pv|v']] },
  say: 'The energy the air carries is first its internal energy, u: its molecules jiggling. Flowing air carries one more thing. The air behind pushes each kilogram in, and that push is work: pressure p times volume v. Together they make the enthalpy, h, which is u plus p v.',
  more: 'u is the internal energy per kilogram: the energy of the molecules’ random motion. p is the pressure and v the volume of one kilogram. To push a kilogram into the box, the air behind does work p₁v₁ on it. On the way out, the kilogram does work p₂v₂ pushing the air ahead. The two differ, so the books carry pv along with u. Engineers bundle u and pv into one quantity, the enthalpy h, so a flowing gas needs only one number per kilogram.' },
{ ch: 1, pic: P.dh, eq: [['dh|Δh|v', 'eq|=|o', 'cp|cp|v', 'x|×|o', 'dT|ΔT|v']],
  eqAt: { 0: [['dh|Δh|v', 'eq|=|o', 'cp|cp|v', 'x|×|o', 'dT|ΔT|v']], 1: [['cp|cp|v', 'eq|≈|o', 'k|1|n', 'kj|kJ/(kg·K)|u']], 2: [['k1|1|n', 'kj|kJ/kg|u', 'ar|→|o', 'k2|≈ 1|n', 'kk|K|u']] },
  say: 'Enthalpy rises in step with temperature: delta h is cp times delta T. For air, cp is about one kilojoule per kilogram per kelvin. So every kilojoule of work per kilogram warms the air by about one degree.',
  more: `cp, the specific heat at constant pressure, is the energy one kilogram of air takes to warm by one kelvin as it flows: ${f(T.cp, 1)} J/(kg·K) for cold air. One kilojoule per kilogram therefore warms it by ${f(T.perK, 3)} K: about one degree. A temperature difference is the same in kelvin and in degrees Celsius. Why cp, when the compressor raises the pressure forty-fold? For an ideal gas pv = RT, so h = u + RT, and both u and RT depend on temperature alone. So Δh = (cv + R) ΔT = cp ΔT whatever the pressure does (taking cv as constant).` },
{ ch: 1, pic: P.full, eq: [['h1|h₁|v', 'pl|+|o', 'k1|V₁²/2|v', 'pl1|+|o', 'q|q|v', 'pl2|+|o', 'w|w|v', 'eq|=|o', 'h2|h₂|v', 'pl3|+|o', 'k2|V₂²/2|v']],
  eqAt: { 0: [['h1|h₁|v', 'pl|+|o', 'w|w|v', 'eq|=|o', 'h2|h₂|v']], 1: [['h1|h₁|v', 'pl|+|o', 'q|q|v', 'pl2|+|o', 'w|w|v', 'eq|=|o', 'h2|h₂|v']], 2: [['h1|h₁|v', 'pl|+|o', 'k1|V₁²/2|v', 'pl1|+|o', 'q|q|v', 'pl2|+|o', 'w|w|v', 'eq|=|o', 'h2|h₂|v', 'pl3|+|o', 'k2|V₂²/2|v']] },
  say: 'Two more entries complete the books. Heat, q, can cross the wall, as in a duct heater. And moving air carries kinetic energy: V squared over 2 for each kilogram, in and out. In our compressor no heat crosses, so q is zero, and the two speed terms cancel.',
  more: 'The full books for one kilogram in steady flow: h₁ + V₁²/2 + q + w = h₂ + V₂²/2. A compressor keeps w. A duct heater keeps q. Engineers often fold the speed into the temperature itself: the total temperature, which a probe reads when it brings the air to rest. With total temperatures, w = cp(T₂ − T₁) holds even when the speed changes.' },
{ ch: 1, pic: P.nozzle, eq: [['h1|h₁|v', 'pl|+|o', 'k1|V₁²/2|v', 'eq|=|o', 'h2|h₂|v', 'pl2|+|o', 'k2|V₂²/2|v']],
  eqAt: { 0: [['h1|h₁|v', 'pl|+|o', 'k1|V₁²/2|v', 'eq|=|o', 'h2|h₂|v', 'pl2|+|o', 'k2|V₂²/2|v']] },
  ask: { q: 'The air leaves the nozzle much faster than it came in. Does it leave warmer or colder?', hints: ['Nothing pays for the extra speed from outside: no shaft, no heater. So where in the books can it come from?'], choices: ['Colder: its speed is paid for from its enthalpy', 'Warmer: it is squeezed through the narrow end', 'Just as warm: no work and no heat cross'], ans: 0,
    whyNot: ['', 'Squeezing heats air only when something does work on it. A nozzle has no shaft: the air pays for its own speed.', 'No work and no heat keep the total the same, but more of it is now speed. Less is left as enthalpy, so the temperature falls.'],
    why: 'h₁ + V₁²/2 = h₂ + V₂²/2. The speed is paid for from the enthalpy, so the air leaves colder: speeding up costs warmth. With slow air in, V = √(2 cp (T₁ − T₂)). T₂ here is what a thermometer riding with the air reads, the static temperature. A turbine is the same books with work coming out: the gas cools as it drives the shaft.' },
  tone: 'curious', say: 'Now a nozzle, at the back of the engine. It has no shaft and no heater, so only enthalpy and speed are left in its books. The air leaves much faster than it came in. Does it leave warmer or colder?',
  more: 'In a nozzle the enthalpy the air gives up becomes kinetic energy: V = √(2 cp (T₁ − T₂)). The temperature a thermometer riding with the air reads, the static temperature, falls; the total temperature stays the same. A turbine is a compressor run backwards: the work comes out, and the gas cools. Practise uses all of these.' },

{ ch: 2, pic: P.comp,
  ask: { q: 'No heat crosses the casing, and the air’s speed in and out is about the same. Write the work per kilogram, w, using cp, T₁ (in) and T₂ (out). Here 1 and 2 mean in and out, not the engine’s station numbers.', expr: 'cp*(T2 - T1)', placeholder: 'e.g. cp × (…)', vars: { cp: [900, 1200], T1: [250, 400], T2: [450, 950] },
    hints: ['Energy in = energy out: h₁ + w = h₂. So w = h₂ − h₁.', 'Δh = cp × ΔT, and the rise ΔT is T₂ − T₁.'],
    traps: [['cp*(T1 - T2)', 'Order: the rise is out minus in, T₂ − T₁. In minus out would be negative.'], ['cp*T2', 'You left out what the air brought in: subtract cp × T₁.'], ['cp*T2 - T1', 'Brackets: cp multiplies both temperatures.'], ['(T2 - T1)/cp', 'Multiply by cp, do not divide: cp is energy per kilogram per kelvin.'], ['T2 - T1', 'That is the rise in kelvin, not energy. Multiply by cp, the energy per kilogram per kelvin.'], ['cp*(T2 + T1)', 'Change means out minus in: subtract.']],
    why: 'w = cp(T₂ − T₁). You just wrote the first law for a compressor.' },
  tone: 'encouraging', say: 'Your turn. Energy in equals energy out. Write the work per kilogram from the two temperatures.',
  more: 'h₁ + w = h₂, so w = h₂ − h₁ = cp(T₂ − T₁). Here T₁ and T₂ are the temperatures in and out. Strictly they are total temperatures: what a probe reads when it brings the air to rest. They count the air’s speed too, so the books balance even when the speed changes.' },
{ ch: 2, pic: P.comp2, eq: [['w|w|v', 'eq|=|o', 'cp|cp|v', 'p1|(|o', 'T2|T₂|v', 'mi|−|o', 'T1|T₁|v', 'p2|)|o']], eqDone: [['w|w|v', 'eq|=|o', `n|${f(KJ, 1)}|n`, 'nu|kJ/kg|u']],
  ask: { q: `ESN 011’s core air enters at T₁ = ${f(T.T2, 2)} K (${f(T.T2C)} °C) and leaves the compressor at T₂ = ${f(T.T3, 1)} K (${f(T.T3C)} °C). With cp = ${f(T.cp, 1)} J/(kg·K), how much work does the compression put into each kilogram?`, num: KJ, tol: KJ * 0.002, unit: 'kJ/kg',
    vals: [['cp', T.cp, 'J/(kg·K)'], ['T₁', T.T2, 'K'], ['T₂', T.T3, 'K']],
    hints: ['w = cp × (T₂ − T₁). Find the rise first.', 'The rise is the same in K and in °C. J/kg ÷ 1,000 gives kJ/kg.'],
    traps: [[T.cp * (T.dT + T.K0) / 1000, 'You added 273.15 to the rise. A rise of so many degrees Celsius is the same number of kelvin: no conversion for a difference.'], [T.cp * T.T3 / 1000, 'That is cp × T₂ alone. The work goes with the rise, T₂ − T₁.'], [T.cv * T.dT / 1000, 'That used cv. Flowing air also carries the push pv, so it takes cp.'], [T.cp * T.T3C / 1000, 'You used the exit temperature in °C on its own. The work goes with the rise, T₂ − T₁.'], [T.dT / T.cp * 1000, 'Multiply by cp, do not divide.'], [T.dT, 'That is the rise alone, or the work with cp taken as exactly 1 kJ/(kg·K). Multiply the rise by the cp given, then ÷ 1,000 for kJ/kg.'], [T.w, 'That is in J/kg. Divide by 1,000 for kJ/kg.']],
    why: `w = ${f(T.cp, 1)} J/(kg·K) × (${f(T.T3, 1)} − ${f(T.T2, 2)}) K = ${f(KJ, 1)} kJ/kg. Sense check: a rise of ${f(T.dT)} degrees, about one kilojoule per kilogram per degree.` },
  say: `Now ESN 011. The air enters at ${f(T.T2C)} degrees and leaves the compressor at ${f(T.T3C)}. Work out the work per kilogram.` },

{ ch: 3, pic: P.power, eq: [['P|P|v', 'eq|=|o', 'm|ṁ|v', 'x|×|o', 'w|w|v']], eqDone: [['P|P|v', 'eq|=|o', `n|${f(T.MW, 1)}|n`, 'nu|MW|u']],
  ask: { q: `Of the ${f(T.W)} kg/s entering the fan, ${f(T.mc)} kg/s go through the core. Each kilogram takes ${f(KJ, 1)} kJ of work. How much power does the squeezing take?`, num: T.MW, tol: T.MW * 0.002, unit: 'MW',
    vals: [['core flow', T.mc, 'kg/s'], ['work', KJ, 'kJ/kg']],
    hints: ['Power = mass flow × work per kilogram.', 'kg/s × kJ/kg = kJ/s = kW. Divide by 1,000 for MW.'],
    traps: [[T.mc * KJ, 'That is in kW: kg/s × kJ/kg = kJ/s. Divide by 1,000 for MW.'], [T.W * KJ / 1000, 'That used the whole flow into the fan. Only the core air is squeezed this hard.'], [KJ / T.mc, 'Multiply, do not divide: each of the kilograms per second needs its work.'], [T.mc * T.dT / 1000, 'You multiplied the flow by the rise, not by the work per kilogram. Use the work you just found, in kJ/kg.'], [T.MW * 1e6, 'That is in W. Divide by 10⁶ for MW.']],
    why: `P = ${f(T.mc)} kg/s × ${f(KJ, 1)} kJ/kg = ${f(T.mc * KJ)} kW = ${f(T.MW, 1)} MW.` },
  say: `The bypass ratio is ${f(T.BPR)}: for each kilogram through the core, ${f(T.BPR)} go around it. So ${f(T.mc)} kilograms per second are squeezed this hard. How much power does that take?` },
{ ch: 3, pic: P.cars, tone: ['warmly'],
  say: `That is ${f(T.MW, 1)} megawatts, about ${f(T.cars10)} family car engines at full power. The turbines pay that bill, every second, from the fire behind. The hot air is that work, arriving as temperature.`,
  more: `The power to squeeze the core air comes from the turbines, which take it back out of the hot gas after the combustor. Roughly ${f(T.cars10)} car engines of ${f(T.A.CAR_KW)} kW each, spent only on squeezing ${f(T.mc)} kilograms of air per second. One honest note: hot air takes a little more energy per degree than cold air, so the real work is about 5 % more than this cold-air estimate. A later unit on gas properties puts that in. Who pays: this is the squeeze from the fan face to the last compressor blade. The high-pressure turbine pays most of it, for the high-pressure compressor. The low-pressure turbine pays the rest, for the fan root and the booster, and tens of megawatts more for the fan’s bypass air. And strictly, no heat crossed the casing: the work raised the air’s enthalpy, and with it the temperature. Everyday speech calls that heat.` },
{ ch: 3, pic: P.hotday,
  ask: { q: `A ${f(T.hotC)} °C day instead of ${f(T.T2C)} °C. The compressor puts the same work into each kilogram. The air leaving it is…`, choices: [`about ${f(T.dDay)} degrees hotter`, 'just as hot', `about ${f(T.dDay)} degrees cooler`], ans: 0,
    hints: ['Same work per kilogram means the same rise ΔT = w ÷ cp. What changed is where the rise starts.'],
    whyNot: ['', 'Same work means the same rise, not the same exit. The rise starts from air that is warmer, so it ends warmer.', 'A warmer start cannot give a cooler finish with the same rise.'],
    why: `Same work, same rise of ${f(T.dT)} degrees, on top of a warmer start: the exit is about ${f(T3hotC)} °C. On hot days the compressor exit runs hottest. (A real engine at the same corrected speed puts in even more work on a hot day, so hotter still.) That is your design task.` },
  tone: 'curious', say: 'Now the airport is hot. What happens at the compressor exit?' },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Turbochargers, pipeline compressors, nozzles and heaters, with fresh numbers each time. Then find how hard ESN 011’s compressor may squeeze.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'Work in, temperature up: about one degree for each kilojoule per kilogram. Now practise it on other machines, from heaters to turbines, which are compressors run backwards. Then find how hard ESN 011’s compressor may squeeze on a hot day.' }
];

window.LESSON = {
  id: 't1-watch', v: 2, title: 'Where did the heat come from?', tag: 't1 · Watch · 4 min to listen, about 10 with the questions',
  chapters: [`${f(T.T3C)} °C`, 'The books', 'Your turn', `${f(T.MW)} MW`], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['First law: energy in = energy out. For one kilogram through a compressor, h₁ + w = h₂.', 'Enthalpy h = u + pv: the internal energy plus the push of the flow.', 'Δh = cp ΔT, with cp ≈ 1 kJ/(kg·K): each kJ/kg of work warms air by about 1 K.', 'The full books: h₁ + V₁²/2 + q + w = h₂ + V₂²/2. A compressor keeps w, a heater q, a nozzle the speed.', `ESN 011’s core compression: ${f(KJ, 1)} kJ/kg and ${f(T.MW, 1)} MW, which is why the air leaves at ${f(T.T3C)} °C.`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { T2: T.T2, T3: T.T3, T2C: T.T2C, T3C: T.T3C, dT: T.dT, cp: T.cp, cv: T.cv, KJ, J: T.w, perK: T.perK, W: T.W, BPR: T.BPR, mc: T.mc, kW: T.mc * KJ, MW: T.MW, cars: T.cars, cars10: T.cars10, thLo: T.thLo, thHi: T.thHi, thWarm: T.thWarm, thWarmC: T.thWarm - T.K0, thHiC: T.thHi - T.K0, carKW: T.A.CAR_KW, hotC: T.hotC, dDay: T.dDay, T3hotC, K0: T.K0,
    tr1: T.cp * (T.dT + T.K0) / 1000, tr2: T.cp * T.T3 / 1000, tr3: T.cv * T.dT / 1000, tr4: T.cp * T.T3C / 1000, tr5: T.dT / T.cp * 1000, trJ: T.w, trW: T.MW * 1e6, trR: T.mc * T.dT / 1000 },
  lit: [0, 1, 2, 3, 5, 10, 1000],
  asserts: [['the compressor exit is hotter than 600 °C', T.T3C > 600], ['about one degree per kJ/kg', Math.abs(T.perK - 1) < 0.01], ['the core is one kilogram in ten', Math.abs(T.mc * 10 - T.W) < 1e-9], ['the squeezing takes more than 60 MW', T.MW > 60], ['the hot day sets the design limit', T.wMax < T.wMaxStd]],
  referee: []   // check.mjs's model table has no core-compression entry yet (kit change request); test/referee.mjs referees KJ and MW
};
})();
