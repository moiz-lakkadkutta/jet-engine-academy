/* c4 · Watch: "The number airlines buy". Plan v2: at most 4 minutes to listen, the learner computes both numbers and derives
   the line between them; every number computed. Numbers: calc.js (JetRef cruise and take-off + declared assumptions).
   check.mjs enforces calc/lit, asserts and the M1C classes; test/referee.mjs checks the results against the engine model. */
(function () {
'use strict';
const LP = window.LP, C = window.C4, f = LP.f, P = window.C4P, H = C.HERE, X = C.FAST, V = f(C.V0), HRS = f(C.A.HOURS);
const U1 = 'g/(kN·s)', U2 = 'lb/(lbf·h)', KE = v => ((v + 10) ** 2 - v ** 2) / 2;   // J to speed 1 kg up by 10 m/s from v
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), cruise at 35,000 ft and Mach 0.80, and take-off: net thrust, fuel flow, air flow, fan diameter; fuel heating value',
  'Assumptions: two engines, 8 hours at cruise with the thrust held constant, climb and descent not counted; the International Standard Atmosphere; thermal efficiency 44 % (the course engine model)',
  'The simple model of chapter 3: one fully expanded jet of all the air, the fuel’s mass ignored. The fighter-class engine is an example, not a named engine',
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 3 (aircraft propulsion cycles); Cumpsty and Heyes, Jet Propulsion, the chapters on thrust and on the engine for a new aircraft'];

const B = [
{ ch: 0, pic: P.hook, tone: ['warmly', null, null, 'curious'],
  say: `Two engines like ESN 011 carry an airliner through ${HRS} hours of cruise. Together they burn about ${f(C.t)} tonnes of fuel. Make one number 1 percent smaller, and every flight needs less. An airline asks for that number before any other. Which number is it?`,
  more: `${f(C.t)} tonnes is a little more than a large fuel lorry carries on the road, for one flight. A long-range aircraft can fly more than ten thousand flights, so a small saving is repeated many times. This count is for cruise only: climb and descent are not in it. The thrust is held constant too, although a real aircraft needs less as its tanks empty.` },
{ ch: 0, pic: P.hook,
  ask: { guess: true, q: `An engine that needs 1 % less fuel for the same thrust: how much does it save on this ${HRS}-hour flight?`, choices: ['About 35 kg', 'About 350 kg', 'About 3,500 kg'], ans: 1,
    whyNot: ['That is ten times too small: one part in a thousand.', '', 'That is ten times too much: one tenth of all the fuel.'],
    why: `One hundredth of ${f(C.t, 1)} tonnes is ${f(C.save)} kg, about the weight of four passengers. In real life it saves a little more, because the aircraft does not have to carry that fuel.` },
  tone: 'encouraging', say: 'Guess first. How much does 1 percent save on one flight?' },

{ ch: 1, pic: P.rate, picNarrow: P.rateNarrow,
  eq: [['c|TSFC|v', 'e|=|o', 'b|fuel flow ÷ net thrust|v']],
  ask: { q: `At cruise ESN 011 burns ${f(C.Wf, 4)} kg of fuel each second and makes ${f(C.F, 2)} kN of net thrust. How many grams of fuel does each kilonewton cost, every second?`, num: C.tsfc, tol: 0.08, unit: U1,
    vals: [['fuel flow', C.Wf, 'kg/s'], ['net thrust', C.F, 'kN']],
    hints: ['Fuel each second ÷ net thrust.', 'The answer is in grams: 1 kg = 1,000 g.'],
    traps: [[C.Wf / C.F, 'That is in kilograms for each kilonewton. The question asks for grams: × 1,000.'], [C.F / C.Wf, 'Inverted: that is thrust for each kg/s of fuel. Put the fuel on top.'], [C.F / C.Wf / 1000, 'Inverted: put the fuel on top and the thrust below.'], [C.Wf * C.F, 'Divide, do not multiply: share the fuel out over the thrust.'], [C.Wf * C.A.SH / C.F, 'That is kilograms for each kilonewton in an hour. The question asks for grams each second.']],
    why: `${f(C.Wf, 4)} kg/s is ${f(1000 * C.Wf, 1)} g/s. Divided by ${f(C.F, 2)} kN, that is ${f(C.tsfc, 2)} grams for each kilonewton, every second. Engineers write the unit as ${U1}.` },
  more: `Net thrust is the push that is left for the aircraft (unit c1). A bigger engine burns more fuel and makes more thrust. Dividing one by the other takes the size out, so a large engine and a small one can be compared. That is what “specific” means in engineering: for each unit of something.`,
  tone: 'encouraging', say: 'Here is the number. Take the fuel an engine burns each second. Share it out over the net thrust. That is its thrust specific fuel consumption, TSFC. Your turn. What does each kilonewton cost?' },
{ ch: 1, pic: P.units, picNarrow: P.unitsNarrow,
  eq: [['m|fuel|v', 'e|=|o', 'c|TSFC × thrust × 2 × t|v']],
  eqAt: { 0: [['c|TSFC|v', 'e|=|o', `n|${f(C.tsfc, 2)} ${U1}|v`]], 1: [['c|TSFC|v', 'e|=|o', `p|${f(C.tsfcLb, 3)} ${U2}|v`]], 2: [['p|lb/(lbf·h)|v', 'e|=|o', `k|g/(kN·s) × ${f(C.LB, 4)}|v`]], 3: [['m|fuel|v', 'e|=|o', 'c|TSFC × thrust × 2 × t|v']] },
  say: `So each kilonewton costs about ${f(C.tsfc)} grams of fuel every second. American manuals count pounds and hours, so the same engine reads ${f(C.tsfcLb, 3)}. To change grams into pounds here, multiply by ${f(C.LB, 4)}. Now the flight: multiply by the thrust, two engines, and ${HRS} hours in seconds. That is where the ${f(C.t)} tonnes come from.`,
  more: `The flight step by step: ${f(C.tsfc, 2)} g for each kN and second × ${f(C.F, 2)} kN = ${f(1000 * C.Wf, 1)} g each second for one engine. Two engines burn ${f(2000 * C.Wf)} g each second. ${HRS} hours are ${HRS} × ${f(C.A.SH)} = ${f(C.sec)} seconds. Together: ${f(C.t, 1)} tonnes. The other unit, ${U2}, is pounds of fuel, for each pound of thrust, in one hour. The two pounds do not cancel in name, because one is mass and the other is force.` },
{ ch: 1, pic: P.both,
  ask: { q: `At take-off ESN 011’s TSFC is ${f(C.tsfcTO, 1)}. At cruise it is ${f(C.tsfc, 1)}. What does that tell the airline?`, choices: ['The engine is better at take-off than at cruise', 'Nothing about better or worse: the flight speed is different', 'The engine makes less thrust at take-off'], ans: 1,
    hints: ['It is the same engine. What is different about the air that comes in?'],
    whyNot: ['It is easier to push off from still air. That is about the flight speed, not about the engine.', '', `It makes far more thrust at take-off: ${f(C.FTO, 1)} kN against ${f(C.F, 2)} kN.`],
    why: `At take-off the air is still. At cruise it already comes in at ${V} m/s, and making fast air faster takes more energy for the same push. So compare two engines at the same height and the same flight speed.` },
  more: `Take one kilogram of air and make it 10 m/s faster. The push is the same whether the air was still or moving. The energy is not: from still air it takes ${f(KE(0))} joules, from ${V} m/s it takes ${f(KE(C.V0))}. That energy comes from the fuel, so each kilonewton costs more in flight.`,
  tone: 'curious', say: `At cruise, the reading is ${f(C.tsfc, 1)}. At take-off, the same engine reads ${f(C.tsfcTO, 1)}, about half. What does that tell the airline?` },

{ ch: 2, pic: P.air, picNarrow: P.airNarrow,
  eq: [['s|Fs|v', 'e|=|o', 'b|net thrust ÷ air flow|v']],
  ask: { q: `At cruise ESN 011 takes in ${f(C.W2, 1)} kg of air each second and makes ${f(C.F, 2)} kN of net thrust. How many newtons does it get for each kg/s of air? This is Fs, the specific thrust.`, num: C.fs, tol: 0.55, unit: 'N·s/kg',
    vals: [['net thrust', C.F, 'kN'], ['air flow', C.W2, 'kg/s']],
    hints: ['Net thrust ÷ air flow.', 'Change kilonewtons into newtons first: × 1,000.'],
    traps: [[C.F / C.W2, 'That is in kilonewtons. The question asks for newtons: × 1,000.'], [C.W2 / C.F, 'Inverted: put the thrust on top and the air flow below.'], [C.W2 / C.F / 1000, 'Inverted: put the thrust on top and the air flow below.'], [C.F / C.Wf, 'That divides by the fuel. Specific thrust divides by the air.'], [1000 * C.F / C.Wf, 'That divides by the fuel. Specific thrust divides by the air.']],
    why: `${f(1000 * C.F)} N ÷ ${f(C.W2, 1)} kg/s = ${f(C.fs, 1)} N for each kg/s. Books write the unit as N·s/kg. It is the same as m/s, because a newton is a kg·m/s². As with TSFC, compare two engines only at the same height and flight speed: at take-off ESN 011 itself gives ${f(C.fsTO)}.` },
  more: 'Specific thrust is thrust shared out over the air, in the same way that TSFC is fuel shared out over the thrust. If an engine takes in twice the air and makes twice the thrust, its specific thrust does not change. So at one height and flight speed, this number describes the kind of engine, not its size.',
  tone: 'encouraging', say: 'The airline has its number. The engine’s designer needs a second one. Count the air that goes in each second. Then the net thrust. How much thrust does each kilogram a second give? That is the specific thrust.' },
{ ch: 2, pic: P.sizes, picNarrow: P.sizesNarrow,
  eq: [['w|air flow|v', 'e|=|o', 'b|net thrust ÷ Fs|v']],
  eqAt: { 0: [['s|Fs|v', 'e|=|o', 'b|net thrust ÷ air flow|v']], 1: [['s|Fs|v', 'e|=|o', 'j|Vj − V₀|v']], 3: [['w|air flow|v', 'e|=|o', 'b|net thrust ÷ Fs|v']] },
  say: `Specific thrust tells you how big the engine must be. For one jet, it is the speed the engine adds to the air. A fighter’s engine can add ${f(X.x)} metres per second: a little air, thrown hard. For the same thrust, it needs only a fifth of the air. So its fan is small, and ESN 011’s fan is big.`,
  more: `In unit c1 you found the net thrust of one jet: air flow × (jet speed − flight speed). Divide by the air flow, and the speed added is left: Fs = Vj − V₀. That is why the unit can also be written m/s. This holds for a jet at the outside pressure. ESN 011 has two jets, so its ${f(C.fs)} m/s is an average over all its air. For ${f(C.F, 2)} kN, ESN 011 needs ${f(C.W2)} kg/s of air. An engine that adds ${f(X.x)} m/s needs ${f(X.w)} kg/s. If the air fills both fans equally, their diameters are ${f(H.d, 2)} m and ${f(X.d, 2)} m.` },
{ ch: 2, pic: P.link, picNarrow: P.linkNarrow,
  eq: [['l|fuel flow × H × η|v', 'e|=|o', 'r|F × V₀|v']],
  eqAt: { 0: [['l|fuel flow × H|v']], 1: [['l|fuel flow × H × η|v']], 3: [['l|fuel flow × H × η|v', 'e|=|o', 'r|F × V₀|v']] },
  ask: { q: 'Fuel flow × H × η = F × V₀. F is the net thrust, H is the heat in one kilogram of fuel, η is the overall efficiency and V₀ is the flight speed. TSFC is fuel flow ÷ F. Type TSFC using V₀, η and H. Use n for η.', expr: 'V0/(n*H)', placeholder: 'your formula', vars: { V0: [100, 600], n: [0.2, 0.45], H: [40, 50] },
    hints: ['You want fuel flow ÷ thrust alone on one side. First divide both sides by F.', 'Then divide both sides by H and by η, and put both in brackets under V₀.'],
    traps: [['V0/n*H', 'Brackets: divide by both η and H, so write V₀/(n × H).'], ['n*H/V0', 'Inverted: that is thrust ÷ fuel flow.'], ['V0*n/H', 'A better engine needs less fuel: η goes below the line.'], ['V0*n*H', 'Divide by η and by H, do not multiply.'], ['V0/H', 'That is a perfect engine. Only the share η of the heat becomes push: divide by η too.'], ['V0/n', 'Divide by the heat in each kilogram, H, as well.'], ['1/(n*H)', 'Keep the flight speed: the power of the push is thrust × V₀.']],
    why: `TSFC = V₀ ÷ (η × H). For ESN 011: ${f(C.V0, 1)} m/s ÷ (${f(C.etaO, 4)} × ${f(C.LHV, 1)} MJ/kg) = ${f(C.tsfc, 2)} ${U1}. The units work out by themselves: m/s divided by MJ/kg gives grams for each kilonewton and second.` },
  more: `Power is energy each second. A push of ${f(C.F, 2)} kN at ${V} m/s is ${f(C.thrustMW, 1)} MW of useful power. The fuel brings ${f(C.fuelMW, 1)} MW. The overall efficiency is the first divided by the second, ${f(100 * C.etaO, 1)} %. Here is the unit check: 1 MJ is a million N·m, so (m/s) ÷ (MJ/kg) is a millionth of a kg for each newton and second, and that is one gram for each kilonewton and second.`,
  tone: 'encouraging', say: 'What sets the fuel? Fuel brings power: the fuel each second, times the heat in each kilogram. The engine turns a share of it into push: the overall efficiency. Push has power too: thrust times flight speed. Set the two equal, and write TSFC yourself.' },

{ ch: 3, pic: P.swap,
  ask: { q: `These numbers come from a simple model. Both engines fly at ESN 011’s cruise, with the same thrust and the same thermal efficiency. The fighter-class engine burns ${f(X.c, 1)} and ESN 011’s kind burns ${f(H.c, 1)}. Is the lower TSFC the better engine for a fighter too?`, choices: ['Yes: less fuel for the same thrust is always better', 'No: that engine is too big and too heavy for a fighter', 'No: a lower TSFC means less thrust'], ans: 1,
    hints: ['Look at the two fans. Both engines make the same thrust.'],
    whyNot: ['It is better for the fuel bill. But look at what the fighter would have to carry: which engine is bigger?', '', 'Both engines here make the same thrust. TSFC says how much fuel it costs, not how much thrust there is.'],
    why: `The fan would be ${f(H.d, 2)} m across instead of ${f(X.d, 2)} m. A fighter must be light and slim: faster than sound, a wide engine has too much drag. So its designer pays with fuel. TSFC compares engines that do the same job. The model’s ${f(H.c, 1)} is a little under the ${f(C.tsfc, 2)} you found, because it treats all the air as one even jet.` },
  tone: 'curious', say: `The fighter’s engine burns much more fuel for the same thrust. Is the lower number always the better engine?` },
{ ch: 3, pic: P.trade, picNarrow: P.tradeNarrow,
  eq: [['p|propulsive|v', 'e|=|o', 'r|2/(2 + Fs/V₀)|v']],
  eqAt: { 0: [['o|overall|v', 'e|=|o', 't|thermal × propulsive|v']], 1: [['p|propulsive|v', 'e|=|o', 'r|2/(2 + ratio)|v']], 2: [['p|propulsive|v', 'e|=|o', 'r|2/(2 + Fs/V₀)|v']] },
  say: 'Overall efficiency is thermal times propulsive. For one jet, the propulsive part is two, divided by two plus a ratio. The ratio is specific thrust over flight speed. So more specific thrust means less propulsive efficiency, and more fuel. On the left are big fans that need less fuel. On the right are small engines that need more.',
  more: `Thermal efficiency is the share of the fuel’s heat that becomes moving air. Propulsive efficiency is the share of that which pushes the aircraft; the rest is left behind as wind (unit c3). For one jet it is 2/(1 + jet speed/V₀). The jet speed is V₀ + Fs, so it becomes 2/(2 + Fs/V₀). In this picture thermal efficiency stays at ${f(100 * C.A.ETA_TH)} %, and then the trade is a straight line. In a real engine it falls a little on the left, because the losses in the fan’s duct count for more there. So the real line flattens. The line never reaches zero: even an endless fan would still need ${f(C.one(1e-6).c, 1)} ${U1} at this flight speed.` },
{ ch: 3, pic: P.prop, picNarrow: P.propNarrow,
  eq: [['p|propulsive|v', 'e|=|o', 'r|2/(2 + Fs/V₀)|v']],
  ask: { q: `ESN 011’s specific thrust at cruise is ${f(C.fs, 1)} m/s and its flight speed is ${f(C.V0, 1)} m/s. As one jet, what is its propulsive efficiency, in percent?`, num: 100 * H.p, tol: 0.35, unit: '%',
    vals: [['Fs', C.fs, 'm/s'], ['V₀', C.V0, 'm/s']],
    hints: ['First the ratio: specific thrust ÷ flight speed.', 'Then 2 ÷ (2 + ratio), times 100.'],
    traps: [[H.p, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * (1 - H.p), 'That is the share left behind as wind. Take it from 100 %.'], [100 * 2 / (2 + C.V0 / C.fs), 'The ratio is inverted: specific thrust ÷ flight speed.'], [100 * C.fs / C.V0, 'That is only the ratio. Now 2 ÷ (2 + ratio).'], [100 * 2 / (1 + C.fs / C.V0), 'It is 2 + ratio below the line, not 1 + ratio.'], [100 / (1 + C.fs / C.V0), 'Both twos stay: 2 ÷ (2 + ratio).'], [100 * C.A.ETA_TH * H.p, 'That is the overall efficiency. The question asks for the propulsive part only.']],
    why: `${f(C.fs, 1)} ÷ ${f(C.V0, 1)} = ${f(C.fs / C.V0, 3)}, and 2 ÷ ${f(2 + C.fs / C.V0, 3)} is ${f(100 * H.p, 1)} %. With ${f(100 * C.A.ETA_TH)} % thermal efficiency, TSFC is ${f(C.V0, 1)} ÷ (${f(C.A.ETA_TH, 2)} × ${f(H.p, 3)} × ${f(C.LHV, 1)}) = ${f(H.c, 1)}. The real ESN 011 reads ${f(C.tsfc, 2)}. It has two jets at different speeds, and that leaves a little more wind behind than one even jet.` },
  say: 'Try it on ESN 011. Treat all its air as one jet. How much of the moving air’s energy becomes push?' },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then win the contract', body: 'Airliners, business jets, fighters and a supersonic transport, with fresh numbers each time. Then find the smallest engine that meets an airline’s fuel limit.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly',
  say: `TSFC is the number airlines buy: fuel for each unit of thrust. Specific thrust sets the size of the engine. A bigger fan needs less fuel, but it is heavier and has more drag. Now practise, then win an airline with at most ${f(C.A.LIMIT)} tonnes for the flight.` }
];

window.LESSON = {
  id: 'c4-watch', v: 2, title: 'The number airlines buy', tag: 'c4 · Watch · 4 min to listen, about 11 with the questions',
  chapters: [`${f(C.t)} tonnes`, 'Fuel for each thrust', 'Thrust from each kilogram', 'The trade'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: [`TSFC = fuel each second ÷ net thrust: ${f(C.tsfc, 2)} ${U1} for ESN 011 at cruise. Lower means less fuel for the same thrust. Compare it only at the same height and flight speed, and at a similar throttle setting.`,
    `Specific thrust = net thrust ÷ air flow: ${f(C.fs, 1)} N for each kg/s. High means small and light, low means big. Compare it, too, only at the same height and flight speed.`,
    'TSFC = V₀ ÷ (η × H). You wrote it from two powers: the fuel’s and the push’s.',
    'Less specific thrust means better propulsive efficiency, 2/(2 + Fs/V₀), and less fuel, but a bigger, heavier engine. The best choice depends on the job.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { t: C.t, save: C.save, Wf: C.Wf, Wfg: 1000 * C.Wf, Wf2g: 2000 * C.Wf, F: C.F, FN: 1000 * C.F, FTO: C.FTO, W2: C.W2, tsfc: C.tsfc, tsfcTO: C.tsfcTO, tsfcLb: C.tsfcLb, LB: C.LB, sec: C.sec, hours: C.A.HOURS, SH: C.A.SH, engines: C.A.ENGINES, V0: C.V0, fs: C.fs, fsTO: C.fsTO, D: C.D,
    LHV: C.LHV, fuelMW: C.fuelMW, thrustMW: C.thrustMW, etaO: C.etaO, etaOp: 100 * C.etaO, etaTh: C.A.ETA_TH, etaThp: 100 * C.A.ETA_TH, p: H.p, pp: 100 * H.p, ratio: C.fs / C.V0, ratio2: 2 + C.fs / C.V0, cHere: H.c, fsFast: X.x, wFast: X.w, dFast: X.d, cFast: X.c, cMin: C.one(1e-6).c, cMax: C.one(600).c, ke0: KE(0), keV: KE(C.V0), limit: C.A.LIMIT, M0: C.M0 },
  lit: [0, 1, 2, 10, 20, 30, 35, 100, 200, 350, 400, 600, 1000, 3500],   // the guess's choices and axis ticks among them
  asserts: [['the guess: about 350 kg', Math.abs(C.save / 350 - 1) < 0.03], ['about 35 tonnes', Math.abs(C.t / 35 - 1) < 0.02], ['take-off TSFC reads about half', C.tsfcTO / C.tsfc > 0.45 && C.tsfcTO / C.tsfc < 0.6], ['the fighter-class engine needs about a fifth of the air', Math.abs(X.w / C.W2 - 0.2) < 0.01],
    ['TSFC = V0 / (overall efficiency × heating value)', Math.abs(C.V0 / (C.etaO * C.LHV) / C.tsfc - 1) < 1e-9], ['the lb/(lbf·h) value is JetRef’s', Math.abs(C.tsfcLb - LP.ref('esn011.cruise.TSFC_lbh')) < 0.001], ['the simple model reads a little under the real engine', H.c < C.tsfc && H.c > 0.98 * C.tsfc],
    ['the trade is a straight line', Math.abs(C.one(300).c - (C.one(100).c + C.one(500).c) / 2) < 1e-9], ['more specific thrust, more fuel', X.c > H.c], ['skills.js: a large airliner engine standing still gives about 290 N for each kg/s', Math.abs(C.fsTO / 290 - 1) < 0.02], ['the saving is about four passengers of 90 kg', Math.abs(C.save / 4 - 90) < 5]],
  referee: []   // check.mjs referees at take-off only: test/referee.mjs checks the cruise values against the engine model
};
})();
