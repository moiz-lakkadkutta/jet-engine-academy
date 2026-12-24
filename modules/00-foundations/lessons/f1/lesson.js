/* f1 · Watch: "Every number carries its unit". Plan v2: at most 4 minutes; the learner redoes the Flight 143 fuel sum,
   converts ESN 011's fuel flow, turns the tip-speed formula round and finds the tip's inlet angle. Every number computed.
   Numbers: calc.js (JetRef, the cited 1983 report and declared assumptions). check.mjs enforces calc/lit, asserts and
   the referee. */
(function () {
'use strict';
const LP = window.LP, F = window.F1, G = F.G, f = LP.f, fr = LP.fr, P = window.F1P;
const LB = F.A.LB_PER_KG;
const REPORT = 'Final Report of the Board of Inquiry into Air Canada Flight 143, Boeing 767 C-GAUN, Gimli, Manitoba, 23 July 1983 (G. H. Lockwood, 1985)';
const SRC = [REPORT,
  'Mars Climate Orbiter Mishap Investigation Board, Phase I Report, NASA, 10 November 1999',
  'ESN 011 numbers: JetRef (kit/reference/), fan diameter, take-off N1, mass flow, hub-to-tip ratio and take-off fuel flow',
  'Assumptions: ISA sea level, standing still (288.15 K, 101,325 Pa); the axial speed by continuity, as in unit m1, the same at hub and tip',
  'Unit factors: 1 lb = 0.45359237 kg and 1 lbf = 4.4482216 N exactly, shown rounded',
  'Checked against the course engine model’s fan triangles'];

const B = [
{ ch: 0, pic: P.hook, picNarrow: P.hookN,   say: `Meet our jet engine, ESN 011, on its test stand. Its fuel meter reads kilograms per second. The fuel truck counts litres. And many pilots think in pounds. In ${G.year}, a Boeing ${G.type} ran dry, high in the sky. First one engine stopped... then the other. All from one mixed-up unit.`,
  moves: [0, 2, 4, 5, 6],
  more: `Air Canada Flight ${G.flight} was a new Boeing ${G.type}, flying from Montreal to Edmonton by way of Ottawa, with ${G.people} people on board. Over northern Ontario, at ${f(G.alt)} feet, a warning showed low fuel pressure, and the captain started down towards Winnipeg. Within minutes the left engine stopped, then the right: by then they were at ${f(G.altOut)} feet. The tanks had run dry. The fuel had been loaded carefully. The mistake was in one conversion factor, worked out on the ramp at Montreal before take-off.` },
{ ch: 0, pic: P.dip,
  ask: { guess: true, q: `On board: ${f(G.onL)} L. The plan needs ${f(G.needKg)} kg. About how many litres should the truck add?`, choices: [`About ${f(5000)} L`, `About ${f(15000)} L`, `About ${f(20000)} L`], ans: 2,
    whyNot: [`${f(5000)} L is close to what the crew added in ${G.year}: too little.`, `${f(15000)} L is ${f(G.needKg)} − ${f(G.onL)}: kilograms minus litres, which does not work.`, ''],
    why: `About ${f(20000)} L. ${f(15000)} L comes from ${f(G.needKg)} − ${f(G.onL)}: kilograms minus litres, which does not work. ${f(5000)} L is close to what the crew added in ${G.year}. Next you work out the exact number, with units on every line.` },
  say: `How much fuel was in there? The gauges had failed, so they measured by hand, with dripsticks... ${f(G.onL)} litres. The flight plan needed ${f(G.needKg)} kilograms. Guess... how many litres should the truck add?`,
  moves: [0, 3, 4] },

{ ch: 1, pic: P.letters,
  eq: [['a|unit|u'], ['b|letter|u']],
  say: 'A secret. A unit behaves like a letter in algebra. Three litres plus two litres? Five litres. Just like 3x plus 2x. And litres divided by litres... they cancel. Like x over x.',
  moves: [0, 2, 5],
  more: 'Write the unit beside every number and treat it as part of the number. Like units add: 3 L + 2 L = 5 L. Unlike units do not: 3 kg + 2 L is like 3x + 2y, and it does not simplify. A unit divided by the same unit is 1, so it disappears. That one fact is the whole trick of converting.' },
{ ch: 1, pic: P.balance,
  eq: [['kg|1 kg|n'], [`lb|${f(LB, 4)} lb|n`]],
  say: `One kilogram, and ${f(LB, 4)} pounds... same lump of fuel! So those pounds over that kilogram equal exactly... one. And multiplying by one? It changes the unit. Never the amount.`,
  more: `A pound is defined as exactly 0.45359237 kg, so one kilogram is ${f(LB, 4)} lb to five figures. Because top and bottom are the same mass, the fraction is 1, and multiplying by 1 is always allowed. Write it either way up: ${f(LB, 4)} lb over 1 kg, or 1 kg over ${f(LB, 4)} lb. Choose the way that puts the unit you want to lose on the bottom.` },
{ ch: 1, pic: P.right,
  eq: [['add|to add|u'], ['q|? L|n']], eqDone: [['add|to add|u'], [`q|${f(G.addL)} L|n`]],
  ask: { q: `On board: ${f(G.onKg)} kg. The plan needs ${f(G.needKg)} kg. The fuel is ${f(G.rho, 3)} kg/L. How many litres must the truck add?`, num: G.addL, tol: 0.003 * G.addL, unit: 'L', placeholder: 'e.g. 12000',
    vals: [['on board', G.onKg, 'kg'], ['needed', G.needKg, 'kg'], ['density', G.rho, 'kg/L']],
    hints: [`First the kilograms still needed: ${f(G.needKg)} kg − ${f(G.onKg)} kg.`, `Then turn kilograms into litres. kg ÷ (kg/L): kilograms cancel, litres are left.`],
    traps: [[G.moreKg, 'That is in kilograms. The truck counts litres: divide by the density.'], [G.moreKg * G.rho, 'Multiply or divide? kg × kg/L leaves kg²/L. Divide by the density, so kilograms cancel.'], [G.needKg / G.rho, 'That would fill the plan from empty. Take off what is already on board first.'], [(G.needKg - G.onL) / G.rho, 'You took litres away from kilograms. Turn the dipstick litres into kilograms first: units must match before you subtract.'], [G.needKg - G.onL, 'Kilograms minus litres: the units do not match, so the subtraction means nothing. Turn the litres into kilograms first.'], [G.onKg, 'That is what is already on board, in kilograms. Now the kilograms still needed, then turn them into litres.']],
    why: `${f(G.onL)} L × ${f(G.rho, 3)} kg/L = ${f(G.onKg, 1)} kg on board. ${f(G.needKg)} kg − ${f(G.onKg, 1)} kg = ${f(G.moreKg, 1)} kg still needed. ${f(G.moreKg, 1)} kg ÷ ${f(G.rho, 3)} kg/L = ${f(G.addL, 1)} L, about ${f(G.addL)} L. Sense check: fuel is lighter than water, so there are more litres than kilograms.` },
  say: `Okay, that sum again, with a unit on every line. The dripsticks gave litres. The density turns them into kilograms. Litres cancel litres... so ${f(G.onKg)} kilograms are on board. How many litres must the truck add?`,
  moves: [0, 1, 3, 4] },
/* the learner finds the wrong line first; what is said (and "Explain again") waits for that tap: fun/find.js */
{ ch: 1, pic: P.wrong, find: 'Your turn first: tap a line. Then comes the answer.',
  eq: [['a|litres added|u'], [`n|${f(G.wAddL)} L|n`]], eqDone: [['w|1983 factor|u'], [`f|${f(G.wrong, 2)} lb/L|n`]],
  ask: { q: `This is the ${G.year} sum. Tap the first line that is wrong.`, lines: true, ans: 0,
    choices: [`${f(G.onL)} L × ${f(G.wrong, 2)} kg/L = ${f(G.wOnKg)} kg on board`, `${f(G.needKg)} kg − ${f(G.wOnKg)} kg = ${f(G.wMoreKg)} kg to add`, `${f(G.wMoreKg)} kg ÷ ${f(G.wrong, 2)} kg/L = ${f(G.wAddL)} L to add`],
    whyNot: ['', `Kilograms minus kilograms: this line is sound. But is ${f(G.wOnKg)} kg right?`, `Kilograms ÷ (kg/L) does leave litres. But this ${f(G.wrong, 2)} was used once before.`],
    hints: ['Hold each line against your own sum in the step before.', `In your sum, one litre of this fuel had a mass of ${f(G.rho, 3)} kg.`],
    why: `One litre of this fuel is ${f(G.rho, 3)} kg. ${f(G.wrong, 2)} is the same litre in pounds: lb/L, read as kg/L.` },
  say: `Now the sum from ${G.year}. Their factor was ${f(G.wrong, 2)}. That's pounds per litre... not kilograms. Write the units, and you see it: pounds, where kilograms should be. They took off with ${f(G.loadedKg)} kilograms. Less than half the plan. But the captain glided it to an old airbase, at Gimli. And everyone survived.`,
  moves: [0, 1, 3, 4, 6],
  more: `The ${G.type} was one of the first aircraft in its airline to use metric units. The fuel gauges had been deferred as unserviceable, so the load was worked out by hand, and the factor everyone used, 1.77, was the familiar pounds-per-litre one. ${f(G.onL)} L × ${f(G.wrong, 2)} gave ${f(G.wOnKg)}, which really was pounds. Read as kilograms, it made the tanks look more than half full, so they added only ${f(G.wAddL)} L. Every step after that line was done carefully, and every step was wrong. In 1999, NASA lost the Mars Climate Orbiter the same way: one team's software gave pound-force seconds, and the other read them as newton seconds.` },
{ ch: 1, pic: P.esn,
  eq: [['WfL|fuel flow|u'], ['q|? lb/h|n']], eqDone: [['WfL|fuel flow|u'], [`q|${f(F.WfLb)} lb/h|n`]],
  ask: { q: `ESN 011 burns ${f(F.Wf, 3)} kg/s at take-off. How many pounds per hour (lb/h) is that?`, num: F.WfLb, tol: 0.004 * F.WfLb, unit: 'lb/h', placeholder: 'e.g. 5000',
    vals: [['fuel flow', F.Wf, 'kg/s'], ['1 h', F.A.S_PER_H, 's'], ['1 kg', LB, 'lb']],
    hints: ['Write each factor as a fraction equal to one. Which units must cancel?', `kg/s × (${f(F.A.S_PER_H)} s / 1 h) × (${f(LB, 4)} lb / 1 kg).`],
    traps: [[F.WfH, `That is in kg/h. One more factor: × ${f(LB, 4)} lb/kg.`], [F.WfH / LB, 'The pounds factor is the wrong way up: kilograms must cancel, so kg goes underneath.'], [F.Wf * LB, `Far too small for a whole hour. Did you stop at pounds per second, or turn the hours factor the wrong way up? It is ${f(F.A.S_PER_H)} s over 1 h, so the number grows.`], [F.Wf * F.A.S_PER_MIN * LB, `You used ${F.A.S_PER_MIN} seconds: that is per minute. An hour is ${f(F.A.S_PER_H)} seconds.`]],
    why: `${f(F.Wf, 3)} kg/s × ${f(F.A.S_PER_H)} s/h × ${f(LB, 4)} lb/kg = ${f(F.WfLb)} lb/h. Seconds and kilograms cancel. Sense check: an hour holds many seconds, and a kilogram is more than two pounds, so the number grows a lot.` },
  say: `Our own engine is thirsty. At take-off it burns ${f(F.Wf, 3)} kilograms of fuel... every second. A flight planner wants pounds per hour. So chain two factors, each equal to one. The units you don't want cancel. Your turn.`,
  moves: [0, 1, 2, 3, 5] },

{ ch: 2, pic: P.fan,
  eq: [['v|v|v'], [fr(['pi|π|v', 'D|D|v', 'N|N|v'], ['60|60|n'])]],
  eqAt: { 0: [['v|v|v'], ['q|?|o']], 1: [['lap|one lap|u'], ['pi|π|v', 'D|D|v']], 2: [['n|laps a second|u'], [fr(['N|N|v'], ['60|60|n'])]], 3: [['v|v|v'], [fr(['pi|π|v', 'D|D|v', 'N|N|v'], ['60|60|n'])]] },
  say: "Now a formula the wrong way round. In one turn, the blade's tip goes once round its circle: π times D. N turns per minute is N over 60 turns each second. So the tip speed, v, is π D N, over 60.",
  more: `Speed is distance per time. The distance is one lap, the circle's circumference, π × D: for ESN 011, π × ${f(F.D, 2)} m = ${f(F.lap, 2)} m. The rate is laps per second: N is counted per minute, so divide it by ${F.A.S_PER_MIN} seconds per minute. Distance per lap times laps per second gives metres per second. On the flight deck, N1 shows as a percentage of a reference speed, not in rpm: for the GEnx-1B, ESN 011's class, 100 % is ${f(F.N100)} rpm, so ${f(F.N1)} rpm reads about ${f(F.N1pct)} %. ESN 011's fan has ${F.blades} blades.` },
/* a shorter formula of the same shape is worked on the board while the rule is said: × 5, then ÷ 3 */
{ ch: 2, pic: P.rearr,
  eq: [[fr(['5|5|n', 'x|x|v'], ['3|3|n'])], ['N|N|v']], hl: ['N'],
  eqAt: { 0: [['v|v|v'], [fr(['pi|π|v', 'D|D|v', 'N|N|v'], ['60|60|n'])]], 2: [['x|x|v'], [fr(['3|3|n', 'N|N|v'], ['5|5|n'])]], 3: [['5|5|n', 'x|x|v'], ['3|3|n', 'N|N|v']], 4: [[fr(['5|5|n', 'x|x|v'], ['3|3|n'])], ['N|N|v']] },
  say: "Say a blade maker sets a limit on tip speed. How fast may the fan turn? That's N. An equation is a balance: do the same to both sides, and it stays level. So undo what was done to N, in reverse order... last thing first.",
  more: 'To build the right-hand side from N, N was multiplied by π and by D, then divided by 60. Undo it like taking off shoes and socks: the last thing done comes off first. Look at what was done to N, in which order, then undo it last-first, on both sides. The short formula on the board shows it: x is 3N ÷ 5. The ÷ 5 came last, so × 5 on both sides goes first. Then ÷ 3 on both sides, and N stands alone.' },
{ ch: 2, pic: P.rearr,
  eq: [['N|N|v'], ['q|?|o']], eqDone: [['N|N|v'], [fr(['60|60|n', 'v|v|v'], ['pi|π|v', 'D|D|v'])]],
  ask: { q: 'Turn v = πDN ÷ 60 round. Write N using v and D (type pi for π).', expr: '60*v/(pi*D)', placeholder: 'e.g. v*D/2', vars: { v: [100, 500], D: [0.05, 3] },
    hints: ['N was multiplied by π and D, then divided by 60. Undo the ÷ 60 first: multiply both sides by 60.', 'Then divide both sides by πD.'],
    traps: [['v/(pi*D)', 'That is turns per second. Multiply by 60 for turns per minute.'], ['60*v*pi*D', 'N was multiplied by πD, so divide by πD to undo it.'], ['pi*D/(60*v)', 'Wrong way up: v goes on top.'], ['60*v/(2*pi*D)', 'With the diameter, one lap is πD. The 2π goes with the radius.'], ['60*v/pi*D', 'Brackets: divide by the whole of πD, so write 60*v/(pi*D).'], ['v*pi*D/60', 'That multiplies by πD again. Divide by it instead.']],
    why: 'N = 60v ÷ (πD). Multiply both sides by 60, then divide both sides by πD.' },
  pic: P.rearr2, say: 'You try. Get N on its own.' },
{ ch: 2, pic: P.units,
  eq: [['N|N|v'], [fr(['60|60|n', 'v|v|v'], ['pi|π|v', 'D|D|v'])]],
  eqAt: { 0: [['N|N|v'], [fr(['60|60|n', 'v|v|v'], ['pi|π|v', 'D|D|v'])]], 3: [['U|v|v'], [`u|${f(F.U, 1)} m/s|n`]] },
  say: `Is it right? Ask the units. Sixty is seconds per minute, v is metres per second, D is metres. Seconds cancel, metres cancel... and per minute is left. Now our fan! ${f(F.N1)} rpm puts the tip at ${f(F.U, 1)} metres per second. Faster than sound travels in the still air outside!`,
  moves: [0, 2, 3, 5, 6],
  more: `A units check catches most mistakes. Forget the 60 and the units catch it: per second is left, not per minute. But use 2πD in place of πD and the units still pass, while the size is twice too small: so do both checks, units and size. ESN 011's tip at ${f(F.U, 1)} m/s is faster than sound in the still air outside, ${f(F.a0, 1)} m/s at 288.15 K. As the blade sees it, the air is faster still, ${f(F.W1, 1)} m/s, and at the fan face the air is colder, so sound is slower there: the blade tips run supersonic, and their shock waves are the buzz-saw sound of a big fan at take-off.` },

{ ch: 3, pic: P.tri,
  say: `Hop on that blade tip! You sweep across the air at ${f(F.U, 1)} metres per second. The air flows in along the axis, at ${f(F.Cx, 1)} metres per second. So to you, it arrives at a slant: the long side of a right triangle. From here on, the tip speed is called U.`,
  moves: [0, 2, 3, 4],
  more: 'Unit m1 works out that axial speed, and builds the full velocity triangles. Walk forward through rain that falls straight down: to you, it comes at your face at a slant. Here the air comes straight along the axis, and the blade moves across it. So the blade also feels a wind against its own movement, as fast as it moves: W₁ is the air’s velocity minus the blade’s. In the picture it is the slanted arrow, the long side. Its angle from the axis is β.' },
{ ch: 3, pic: P.tri2,
  eq: [['tb|tan β|v'], [fr(['o|opposite|u'], ['a|adjacent|u'])]],
  eqAt: { 0: [['tb|tan β|v'], [fr(['o|opposite|u'], ['a|adjacent|u'])]], 1: [['tb|tan β|v'], [fr(['o|U|v'], ['a|Cx|v'])]], 4: [['b|β|v'], ['t|tan⁻¹(U ÷ Cx)|v']] },
  eqDone: [['b|β|v'], [`q|${f(F.b1, 1)}°|n`]],
  ask: { q: `U is ${f(F.U, 1)} m/s and Cx is ${f(F.Cx, 1)} m/s. At what angle β from the axis does the air meet the tip, as the blade sees it?`, num: F.b1, tol: 0.3, unit: '°', placeholder: 'e.g. 40',
    vals: [['U', F.U, 'm/s'], ['Cx', F.Cx, 'm/s']],
    hints: ['tan β = opposite ÷ adjacent = U ÷ Cx.', 'β = tan⁻¹(U ÷ Cx). On the calculator that is atan, in degrees.'],
    traps: [[90 - F.b1, 'That angle is measured from the way the blade moves. β is measured from the axis, so the opposite side is U.'], [Math.atan(F.ratio), 'That is in radians. Use degrees.'], [F.ratio, `That is tan β, the ratio. Undo the tangent: β = tan⁻¹(${f(F.ratio, 3)}).`]],
    why: `tan β = ${f(F.U, 1)} ÷ ${f(F.Cx, 1)} = ${f(F.ratio, 3)}, so β = tan⁻¹(${f(F.ratio, 3)}) = ${f(F.b1, 1)}°. Sense check: U is bigger than Cx, so the slant is steeper than ${45}°.` },
  say: "How steep is that slant? In a right triangle, the ratio of two sides fixes the angle. Opposite β is U. Next to it is Cx. Opposite over adjacent... that's the tangent. Metres per second over metres per second: the units cancel to a pure number. Your turn. Find β.",
  moves: [0, 2, 4, 5, 6] },
{ ch: 3, pic: P.end,
  card: { kick: 'Next', title: 'Practise, then refuel a 767 right', body: 'Fresh numbers on many machines each time. Then a live model: put the right fuel in the tanks.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  say: `Why do fan blades twist? Near the hub, the blade moves slower. The axial speed is the same, so the air meets it at only ${f(F.bh, 1)} degrees. Every slice needs its own angle... so it twists. Now practise these tools. Then refuel a ${G.type}. Right, this time.`,
  moves: [0, 2, 3, 4] }
];

/* Hope's texts (24 Dec 2026) have more and shorter sentences than the ones the pictures were drawn for. moves[n] is the sentence at which a picture's or
   a board's old move n happens now, so no drawing had to change. Without moves the numbers are the same. */
const moved = (pic, m) => typeof pic === 'string' ? pic.replace(/(data-[a-z]+=")(\d+)(")/g, (_, a, n, z) => { if (m[n] === undefined) throw Error(`f1: no place for move ${n}`); return a + m[n] + z; }) : pic;
B.forEach(b => { if (!b.moves) return; b.drawn = b.pic;   // the picture as drawn: fun/fan3d.js knows its steps by it
  for (const k of ['pic', 'picNarrow']) if (b[k]) b[k] = moved(b[k], b.moves); if (b.eqAt) b.eqAt = Object.fromEntries(Object.entries(b.eqAt).map(([n, e]) => [b.moves[n], e])); });

window.LESSON = {
  id: 'f1-watch', v: 2, title: 'Every number carries its unit', tag: 'f1 · Watch · about 4 min to listen, about 10 with the questions',
  chapters: [`${f(G.alt)} ft`, 'Units are letters', 'Turn it round', 'The angle'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Write the unit beside every number: units cancel like letters.', 'A conversion multiplies by a fraction equal to one, with the unit to lose on the bottom.', 'Turn a formula round by undoing, in reverse order, on both sides; check the result by its units.', 'In a right triangle, tan β = opposite ÷ adjacent, so β = tan⁻¹(opposite ÷ adjacent).'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { Wf: F.Wf, WfH: F.WfH, WfLb: F.WfLb, LB, S_H: F.A.S_PER_H, S_MIN: F.A.S_PER_MIN, year: G.year, flight: G.flight, type: G.type, alt: G.alt, altOut: G.altOut, people: G.people, N100: F.N100, N1pct: F.N1pct, blades: F.blades,
    onL: G.onL, needKg: G.needKg, rho: G.rho, wrong: G.wrong, onKg: G.onKg, moreKg: G.moreKg, addL: G.addL, wOnKg: G.wOnKg, wMoreKg: G.wMoreKg, wAddL: G.wAddL, loadedKg: G.loadedKg,
    D: F.D, N1: F.N1, lap: F.lap, nps: F.nps, U: F.U, Cx: F.Cx, a0: F.a0, T0: F.A.T0, P0: F.A.P0, ratio: F.ratio, b1: F.b1, W1: F.W1, Uh: F.Uh, bh: F.bh, lbExact: 0.45359237, lbfExact: 4.4482216 },
  lit: [0, 1, 2, 3, 5, 45, 100, 1999, 5000, 15000, 20000, 10, 23],
  asserts: [['less than half the plan', G.loadedKg < G.needKg / 2], ['fuel is lighter than water: more litres than kilograms', G.addL > G.moreKg], ['the tip is faster than sound in the still air outside', F.U > F.a0],
    ['U is bigger than Cx, so β is steeper than 45°', F.U > F.Cx && F.b1 > 45], ['the hub meets the air at a smaller angle', F.bh < F.b1], ['the 1983 sum gives the uplift the report records', Math.round(G.wAddL) === 4917]],
  referee: [['U', 'fan.Utip', 0.001], ['Cx', 'fan.Cx', 0.01], ['b1', 'fan.beta1', 0.01], ['W1', 'fan.W1', 0.01]]
};
})();
