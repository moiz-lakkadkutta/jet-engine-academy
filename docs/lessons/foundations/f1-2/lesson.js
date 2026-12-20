/* f1 · Episode 2 · The aircraft that ran out of fuel (units as factors equal to one).
   Event numbers: Final Report of the Board of Inquiry into Air Canada Boeing 767 C-GAUN, 1985 (Lockwood).
   ESN 011 numbers: JetRef. Conversion factors: exact definitions (1 lb = 0.45359237 kg, 1 lbf = 4.4482216 N). */
(function () {
const LP = window.LP, f = LP.f, fr = LP.fr;
// the 1983 event (cited)
const ONBOARD_L = 7682, NEED_KG = 22300, RHO = 0.803, WRONG = 1.77;
const onKg = ONBOARD_L * RHO, needKg = NEED_KG - onKg, addL = needKg / RHO;
const wrongOn = ONBOARD_L * WRONG, wrongNeed = NEED_KG - wrongOn, wrongAdd = wrongNeed / WRONG;
const loadedKg = (ONBOARD_L + wrongAdd) * RHO;
// exact unit definitions
const LB_PER_KG = 1 / 0.45359237, N_PER_LBF = 4.4482216152605;
// ESN 011
const WF = LP.ref('esn011.takeoff.Wf'), FN = LP.ref('esn011.takeoff.Fn');
const wfLbh = WF * 3600 * LB_PER_KG, fnLbf = FN * 1000 / N_PER_LBF;

const CH = ['41,000 feet', 'Units are things', 'Factors equal to one', 'The sum, done twice', 'ESN 011', 'Your turn'];
const SRC = 'Final Report of the Board of Inquiry into the Air Canada Boeing 767 C-GAUN accident, Gimli, 23 July 1983 (1985)';
const B = [
  // 0 · cold open
  { ch: 0, card: { kick: '23 July 1983 · Air Canada Flight 143', title: 'Both engines stop at 41,000 feet', body: 'A new Boeing 767, Montreal to Edmonton via Ottawa, 69 people on board. Over northern Ontario the left engine stops. Then the right. The tanks are empty. Nobody forgot to fuel the aircraft. Somebody did a sum with the wrong units.', src: SRC },
    say: 'July 1983. A brand new Boeing 767 is cruising at 41,000 feet, Montreal to Edmonton via Ottawa, with 69 people on board. Over northern Ontario the left engine stops. Then the right. The tanks are empty. Nobody forgot to fuel the aircraft. Somebody did a sum with the wrong units.' },
  { ch: 0, card: { kick: 'The problem on the ground', title: 'Litres in the tank, kilograms on the plan', body: `The fuel gauges had failed, so the crew measured the tanks with a dipstick, in litres: ${f(ONBOARD_L)} L. The flight plan needed ${f(NEED_KG)} kg.`, src: SRC },
    say: `The fuel gauges had failed, so the tanks were measured the old way, with a dipstick. The answer came out in litres: ${f(ONBOARD_L)} L. But the flight plan said the trip needed ${f(NEED_KG)} kg.` },
  { ch: 0, card: { kick: 'Guess first', title: `Is ${f(ONBOARD_L)} L more or less than ${f(NEED_KG)} kg?` },
    say: `So, was ${f(ONBOARD_L)} L of fuel more or less than the ${f(NEED_KG)} kg they needed? Guess.`,
    ask: { q: `The tanks hold ${f(ONBOARD_L)} L. The trip needs ${f(NEED_KG)} kg. Is that enough?`, choices: ['Yes, more than enough', 'No, not enough', 'You can’t tell yet'], ans: 2,
      why: 'You can’t tell yet. Litres measure space, kilograms measure mass. To compare them you need the fuel’s density: how many kilograms one litre weighs. Getting that one step wrong is what emptied the tanks.' } },

  // 1 · units are things
  { ch: 1, eq: [['a|3', 'u1|L|u', 'p|+|o', 'b|2', 'u2|L|u'], ['c|5', 'u3|L|u']],
    say: 'Here is the rule that would have saved that flight. A unit is not a label you can drop. It is part of the number, and it behaves like a letter in algebra. 3 litres plus 2 litres makes 5 litres, just as 3x plus 2x makes 5x.' },
  { ch: 1, eq: [['a|3', 'u1|kg|u', 'p|+|o', 'b|2', 'u2|L|u'], ['q|?|o']], hl: ['u1', 'u2'],
    say: 'But 3 kilograms plus 2 litres? Like 3x plus 2y, it does not simplify. Different units cannot be added or subtracted until you convert one into the other.' },
  { ch: 1, eq: [[fr(['u6|L|u'], ['u7|L|u'])], ['one|1']], st: ['u6', 'u7'],
    say: 'And a unit divided by itself cancels, exactly like x over x. Litres over litres is just 1. That one fact is the whole trick of converting units.' },

  // 2 · factors equal to one
  { ch: 2, eq: [['k1|1', 'kg|kg|u'], ['k2|2.205', 'lb|lb|u']],
    say: 'One kilogram is the same mass as about 2.205 pounds. Same lump of stuff, two names.' },
  { ch: 2, eq: [[fr(['k2|2.205', 'lb|lb|u'], ['k1|1', 'kg|kg|u'])], ['one|1']],
    say: 'So 2.205 pounds over 1 kilogram is a fraction whose top and bottom are the same mass. It equals exactly 1. Multiplying by 1 never changes anything, so you may multiply by it whenever you like. That is a conversion factor.',
    more: 'Think of a conversion factor as a fraction that is secretly 1. 2.205 pounds and 1 kilogram are the same mass, so the fraction is 1, in the same way that 100 pence over 1 pound is 1. Multiplying any quantity by 1 leaves it the same quantity. All that changes is the name of the unit it is measured in. You choose which way up the fraction goes so that the unit you want to get rid of cancels.' },
  { ch: 2, eq: [['m|22,300', 'kgA|kg|u', 'x|×|o', fr(['k2|?', 'lb|?|u'], ['k1|?', 'kgB|?|u'])], ['r|?', 'lbR|lb|u']],
    say: 'To turn 22,300 kilograms into pounds, which way up should the fraction go?',
    ask: { q: 'To turn kilograms into pounds, which way up does the factor go?', choices: ['2.205 lb ÷ 1 kg', '1 kg ÷ 2.205 lb'], ans: 0,
      why: 'Kilograms must cancel, so kilograms go on the bottom. Then pounds are what is left. Put the unit you want to get rid of underneath.' } },
  { ch: 2, eq: [['m|22,300', 'kgA|kg|u', 'x|×|o', fr(['k2|2.205', 'lb|lb|u'], ['k1|1', 'kgB|kg|u'])], ['r|?', 'lbR|lb|u']], st: ['kgA', 'kgB'],
    say: 'Kilograms on top, kilograms underneath. They cancel.' },
  { ch: 2, eq: [['m|22,300', 'kgA|kg|u'], [`r|${f(NEED_KG * LB_PER_KG)}`, 'lbR|lb|u']],
    say: `22,300 kilograms is about ${f(NEED_KG * LB_PER_KG)} pounds. Remember that number. A density works the same way. Jet fuel that day weighed ${RHO} kilograms per litre. That is not a fraction equal to 1, it is a fact about the fuel, but its units cancel in exactly the same way.` },

  // 3 · the sum, done twice
  { ch: 3, card: { kick: 'The sum that had to be done', title: 'How many litres to add?', body: `On board: ${f(ONBOARD_L)} L. Needed: ${f(NEED_KG)} kg. Fuel density: ${RHO} kg/L.` },
    say: `Here is the sum that had to be done. On board, ${f(ONBOARD_L)} L. Needed, ${f(NEED_KG)} kg. Density, ${RHO} kilograms per litre. How many litres should the fuel truck add? First, turn the fuel on board into kilograms.` },
  { ch: 3, eq: [['fob|on board|u'], ['a|7,682', 'uL|L|u', 'x|×|o', fr(['d|0.803', 'ukg|kg|u'], ['one|1', 'uL2|L|u'])]], st: ['uL', 'uL2'],
    say: 'Litres times kilograms per litre. Litres cancel litres, and kilograms are left.' },
  { ch: 3, eq: [['fob|on board|u'], [`r1|${f(onKg)}`, 'ukg|kg|u']],
    say: `${f(onKg)} kilograms already on board. Now your turn: how many more kilograms are needed?`,
    ask: { q: `${f(onKg)} kg on board, ${f(NEED_KG)} kg needed. How many more kilograms?`, num: needKg, tol: 2, unit: 'kg', placeholder: 'e.g. 12000',
      vals: [['needed', NEED_KG, 'kg'], ['on board', Math.round(onKg), 'kg']],
      hints: ['Needed minus what is already there.', `${f(NEED_KG)} − ${f(onKg)}`, `In the calculator: ${NEED_KG}-${Math.round(onKg)}`],
      traps: [[NEED_KG + onKg, 'You added. The fuel already on board counts towards the total, so subtract it.']],
      why: `${f(NEED_KG)} − ${f(onKg)} = ${f(needKg)} kg still needed.` } },
  { ch: 3, eq: [['add|to add|u'], [`r2|${f(needKg)}`, 'k3|kg|u', 'x|×|o', fr(['d1|?', 'u8|?|u'], ['d2|?', 'u9|?|u'])]],
    say: 'The fuel truck measures in litres. So turn those kilograms back into litres. Which way up does the density go this time? Work it out.',
    ask: { q: `How many litres is ${f(needKg)} kg of fuel at ${RHO} kg/L?`, num: addL, tol: 5, unit: 'L', placeholder: 'e.g. 15000',
      vals: [['still needed', Math.round(needKg), 'kg'], ['density', RHO, 'kg/L']],
      hints: ['Kilograms must cancel, so kilograms go on the bottom of the factor: 1 L ÷ 0.803 kg.', `So divide: ${f(needKg)} ÷ ${RHO}.`, `In the calculator: ${Math.round(needKg)}/${RHO}`],
      traps: [[needKg * RHO, 'You multiplied by the density. That leaves kg² per litre. Kilograms must cancel, so divide by 0.803.']],
      why: `${f(needKg)} kg × (1 L ÷ ${RHO} kg) = ${f(addL)} L. Sense check: fuel is lighter than water, so there should be more litres than kilograms. There are.` } },
  { ch: 3, card: { kick: 'What actually happened', title: `They used ${WRONG}`, body: `${WRONG} is the density in pounds per litre. It was used as if it gave kilograms. Every step after that was done carefully, and every step was wrong.`, src: SRC },
    say: `What actually happened? The number used was ${WRONG}. That is the density of jet fuel in pounds per litre. It was used as if it gave kilograms. Every step after that was done carefully. Every step was wrong.` },
  { ch: 3, card: { kick: 'Spot the mistake', title: 'Their working, line by line' },
    say: 'Here is their working, line by line. One line is where it all went wrong. Find it.',
    ask: { q: 'Which line is wrong?', lines: true, choices: [`${f(ONBOARD_L)} L × ${WRONG} = ${f(wrongOn)} kg on board`, `${f(NEED_KG)} kg − ${f(wrongOn)} kg = ${f(wrongNeed)} kg needed`, `${f(wrongNeed)} kg ÷ ${WRONG} = ${f(wrongAdd)} L to add`], ans: 0,
      why: `Line 1. Written with its units, it reads litres times pounds per litre, which gives pounds: ${f(wrongOn)} lb, only about ${f(wrongOn / LB_PER_KG)} kg. Calling it kilograms more than doubled the fuel they thought they had, and every later line inherited the mistake.` } },
  { ch: 3, card: { kick: 'The result', title: 'Less than half the fuel', big: `≈ ${f(Math.round(loadedKg / 100) * 100)} kg`, body: `They took off with about ${f(Math.round(loadedKg / 100) * 100)} kg instead of ${f(NEED_KG)} kg. When the engines stopped, the captain, an experienced glider pilot, glided the 767 to the runway of a former air force base at Gimli, Manitoba. Everyone on board survived.`, src: SRC },
    say: `They took off with about ${f(Math.round(loadedKg / 100) * 100)} kg, less than half of what they needed. When both engines stopped, the captain, who was an experienced glider pilot, glided the 767 to the runway of a former air force base at Gimli, Manitoba. Everyone on board survived. If the units had been written on every line, line 1 would have said pounds, and someone would have stopped.` },

  // 4 · ESN 011
  { ch: 4, card: { kick: 'ESN 011 · take-off', title: 'How hungry is it?', big: `${f(WF, 3)} kg/s`, body: 'At full take-off power ESN 011 burns this much fuel every second. Many fuel planners think in pounds per hour.' },
    say: `Back to our engine. At full take-off power, ESN 011 burns ${f(WF, 3)} kilograms of fuel every second. Many fuel planners think in pounds per hour. Two conversions in a row: seconds to hours, and kilograms to pounds.` },
  { ch: 4, eq: [[`w|${f(WF, 3)}`, 'u1|kg/s|u', 'x1|×|o', fr(['h1|3,600', 'us|s|u'], ['h2|1', 'uh|h|u']), 'x2|×|o', fr(['p1|2.205', 'ulb|lb|u'], ['p2|1', 'ukg|kg|u'])]],
    say: 'Chain the factors. 3,600 seconds per hour, written so that seconds cancel. 2.205 pounds per kilogram, written so that kilograms cancel. Now you do the sum.',
    ask: { q: `Convert ESN 011’s take-off fuel flow, ${f(WF, 3)} kg/s, to lb/h.`, num: wfLbh, tol: wfLbh * 0.003, unit: 'lb/h', placeholder: 'e.g. 15000',
      vals: [['fuel flow', WF, 'kg/s'], ['1 h', 3600, 's'], ['1 kg', 2.205, 'lb']],
      hints: ['Multiply by 3,600 s/h, then by 2.205 lb/kg.', `${f(WF, 3)} × 3,600 × 2.205`, `In the calculator: ${WF}*3600*2.205`],
      traps: [[WF * 3600, 'That is kilograms per hour. Now turn kilograms into pounds as well.'], [WF * LB_PER_KG, 'That is pounds per second. An hour has 3,600 seconds: multiply by 3,600 s/h.'], [WF * 3600 / LB_PER_KG, 'You divided by 2.205. Kilograms must cancel, so it is × 2.205 lb/kg.'], [WF * 60 * LB_PER_KG, 'That is per minute. An hour is 3,600 seconds, not 60.']],
      why: `${f(WF, 3)} kg/s × 3,600 s/h × 2.205 lb/kg ≈ ${f(Math.round(wfLbh / 10) * 10)} lb/h. Sense check: that is about ${f(WF * 3.6, 1)} tonnes an hour, at the engine’s hungriest moment. Big, but believable for a 300 kN engine.` } },

  // 5 · your turn
  { ch: 5, card: { kick: 'Your turn', title: 'Thrust in pounds', big: `${f(FN, 1)} kN`, body: 'ESN 011’s take-off thrust. Engine makers in the US quote thrust in pounds-force, lbf. 1 lbf = 4.448 N.' },
    say: `Last one. ESN 011 makes ${f(FN, 1)} kN of thrust at take-off. Engine makers in the US quote thrust in pounds-force. One pound-force is 4.448 newtons. Watch the k in kilonewtons.`,
    ask: { q: `What is ${f(FN, 1)} kN in lbf? (1 lbf = 4.448 N, 1 kN = 1,000 N)`, num: fnLbf, tol: fnLbf * 0.003, unit: 'lbf', placeholder: 'e.g. 50000',
      vals: [['thrust', FN, 'kN'], ['1 kN', 1000, 'N'], ['1 lbf', 4.448, 'N']],
      hints: ['Two factors: kN to N, then N to lbf. Newtons must cancel.', `${f(FN, 1)} kN × (1,000 N ÷ 1 kN) × (1 lbf ÷ 4.448 N)`, `In the calculator: ${FN}*1000/4.448`],
      traps: [[FN / N_PER_LBF, 'Close, but you forgot the k: 1 kN is 1,000 N.'], [FN * 1000 * N_PER_LBF, 'You multiplied by 4.448. Newtons must cancel, so newtons go on the bottom: divide by 4.448.'], [FN * N_PER_LBF, 'Two slips: the factor is upside down, and the k in kN is missing.']],
      why: `${f(FN, 1)} × 1,000 ÷ 4.448 ≈ ${f(Math.round(fnLbf / 10) * 10)} lbf. Sense check: engines in this class are sold as "about 70,000 pound" engines, so this is the right size.` } },
  { ch: 5, eq: [['q|number|n', 'uq|old unit|u', 'x|×|o', fr(['nw|new unit|u'], ['od|old unit|u'])], ['res|number|n', 'un|new unit|u']], st: ['uq', 'od'],
    say: 'That is the whole method. Write the unit on every number. Turn every conversion into a fraction equal to 1. Put the unit you want to get rid of on the bottom. Check that only the unit you want is left. Then ask whether the size makes sense. Next time: the speedometer and the fuel gauge, and the maths of change.' }
];

window.LESSON = {
  id: 'f1-2', title: 'The aircraft that ran out of fuel', tag: 'Foundations · f1 Algebra, trigonometry & units · Episode 2 of 3',
  chapters: CH, steps: B,
  recap: ['Treat units like letters in algebra: they multiply, divide and cancel.', 'Turn any conversion into a fraction equal to 1, with the unit you want to get rid of on the bottom.', 'Chain factors for two-step conversions such as kg/s to lb/h.', 'Spot a units mistake by writing the unit on every line.'],
  sources: [SRC, 'Unit definitions: 1 lb = 0.45359237 kg, 1 lbf = 4.4482216 N (exact)', 'ESN 011 fuel flow and thrust: JetRef'],
  next: { title: 'Episode 3: The fan tip that breaks the sound barrier', href: '../f1-3/index.html' },
  back: '../../index.html'
};
})();
