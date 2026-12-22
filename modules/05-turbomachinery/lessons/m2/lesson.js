/* m2 · Watch: "Three numbers judge any stage". Plan v2: at most 4 minutes to listen; the learner derives the loading and
   works out ψ and R of ESN 011's turbine stage. Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces
   calc/lit, asserts and the fan's referee; test/referee.mjs referees the turbine (check.mjs's MODEL has no turbine: m2-KCR-4). */
(function () {
'use strict';
const LP = window.LP, M = window.M2, f = LP.f, P = window.M2P, F = M.fan, H = M.hpt, kJ = v => v / 1000;   // P: the pictures, built in pics/*.js
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: shaft speeds, fan diameter, mass flow and fan pressure ratio',
  'The turbine’s work, stage count, mean radius and axial speed: from the course engine model at take-off',
  'The turbine’s work is for each kilogram of gas that enters the rotor (engine station 41), before the rotor’s cooling air mixes in',
  'Assumptions: a standard sea-level day; both turbine stages share the work equally; the gas leaves each stage without swirl. The course engine model leaves some swirl at the exit, so its own reaction is lower',
  'The chart’s lines are computed with Soderberg’s correlation: no cooling air, no gap at the blade tips. They are not Smith’s measured data of 1965',
  'Dixon & Hall, Fluid Mechanics and Thermodynamics of Turbomachinery, ch. 4 (turbines) and ch. 5 (compressors)'];
const psiDef = ['s|ψ|v', 'e|=|o', LP.fr(['h|Δh₀|v'], ['u|U²|v'])];

const B = [
{ ch: 0, pic: P.hook,
  eq: [[`h|${f(kJ(H.dh))}|n`, 'd|÷|o', `g|${f(kJ(F.dh))}|n`, 'e|≈|o', `r|${f(M.ratio)}|n`]],
  eqAt: { 0: [[`g|${f(kJ(F.dh))}|n`, 'gu|kJ/kg|u']], 1: [[`h|${f(kJ(H.dh))}|n`, 'hu|kJ/kg|u']], 2: [[`h|${f(kJ(H.dh))}|n`, 'd|÷|o', `g|${f(kJ(F.dh))}|n`, 'e|≈|o', `r|${f(M.ratio)}|n`]] },
  tone: ['warmly', null, null, 'curious'],
  say: `At take-off, the tip of ESN 011’s fan puts ${f(kJ(F.dh))} kilojoules into every kilogram of air. One stage of its high-pressure turbine takes ${f(kJ(H.dh))} kilojoules out of every kilogram of gas. That is ${f(M.ratio)} times as much. Is the turbine blade only faster, or is it working harder?`,
  more: `A stage is one row of still vanes and one row of moving blades. The fan is about ${f(2 * F.r, 1)} metres across and turns at ${f(F.N)} rpm. The turbine’s blades sit only ${f(H.r, 2)} metres from the shaft’s centre line, but that shaft turns at ${f(M.N2)} rpm. Both numbers are work per kilogram, as in unit m1: into the air for the fan, out of the gas for the turbine.` },
{ ch: 0, pic: P.hook,
  ask: { guess: true, q: `One turbine stage handles ${f(M.ratio)} times the work per kilogram of the fan tip. What explains most of that?`, choices: ['The turbine blade moves faster', 'The gas is much hotter', 'The turbine blade does more work for its speed'], ans: 2,
    whyNot: ['It does move faster, and that helps. But the calculation shows that speed is the smaller part.', 'Euler’s equation has no temperature in it: work is blade speed times the change in swirl.', ''],
    why: 'Speed gives a part of it, but the smaller part. Heat does not appear in Euler’s equation at all. To separate speed from effort, divide the work by the blade speed squared. You do that next.' },
  tone: 'encouraging', say: 'Guess first. What explains most of it?' },

{ ch: 1, pic: P.norm,
  eq: [[LP.fr(['x|swirl|v'], ['u|U|v']), 'n|and|u', LP.fr(['c|axial|v'], ['u2|U|v'])]],
  eqAt: { 0: [['a|every arrow|v']], 1: [['a|every arrow|v', 'd|÷|o', 'u|U|v']], 3: [[LP.fr(['x|swirl|v'], ['u|U|v']), 'n|and|u', LP.fr(['c|axial|v'], ['u2|U|v'])]] },
  say: 'Here is our fan tip beside a slow test fan, with a quarter of its blade speed. Divide every arrow by the blade speed, U. Now both triangles are the same. Size and rpm are gone, and two numbers are left: the swirl change and the axial speed, in blade speeds.',
  more: `The fan tip moves at ${f(F.U)} m/s and the test fan’s at ${f(F.U * M.A.RIG)} m/s, so its arrows are all a quarter as long. The angles are equal, so the blades can have the same shape. A division like this makes a number without units: metres per second over metres per second. It lets you compare a toy fan with an airliner’s fan, or a compressor with a turbine.` },
{ ch: 1, pic: P.load,
  eq: [psiDef],   // the board can’t change after an answer: it states the definition, and the picture’s “ψ = ?” resolves
  eqAt: { 0: [psiDef], 1: [['w|Δh₀|v', 'e|=|o', 'z|U(Vθ₂ − Vθ₁)|v']], 2: [psiDef] },
  more: 'The rotor is a row of moving blades. Station 1 is just before it and station 2 just after it. Vθ is the swirl: the part of the air’s speed that points the way the blades move. Put Euler’s work into the definition of ψ, and see what cancels.',
  ask: { q: 'The loading is ψ = Δh₀/U². Euler’s equation says Δh₀ = U(Vθ₂ − Vθ₁). Type ψ using only the two swirls and U.', expr: '(V2 - V1)/U', placeholder: 'e.g. (…) ÷ …', vars: { V1: [0, 100], V2: [120, 400], U: [200, 500] },
    hints: ['Put Euler’s work in place of Δh₀.', 'You then have one U above the line and U² below it. One U cancels.'],
    traps: [['U*(V2 - V1)', 'That is the work itself. Now divide it by U².'], ['(V2 - V1)/U^2', 'Euler’s work has a U in it too, so one U cancels.'], ['V2 - V1/U', 'Brackets: the whole change in swirl is divided by U.'], ['(V1 - V2)/U', 'Order: a compressor adds swirl, so it is out minus in.'], ['V2/U', 'That is true only when no swirl comes in. Keep Vθ₁.'], ['(V2 - V1)*U^2', 'Divide by U², do not multiply.']],
    why: 'ψ = (Vθ₂ − Vθ₁)/U. The loading is the change in swirl, counted in blade speeds. For a turbine the swirl falls, so take in minus out: ψ stays positive.' },
  tone: 'encouraging', say: 'The loading, ψ, is the work per kilogram divided by U squared. Euler’s equation gives that work from the swirl before and after the blades. Your turn: type ψ from the two swirls.' },
{ ch: 1, pic: P.area, eq: [['w|work|v', 'e|=|o', 'u|U²|v', 'x|×|o', 's|ψ|v']],
  ask: { q: `The turbine stage takes ${f(H.dh)} J out of each kilogram, at a blade speed of ${f(H.U, 1)} m/s. What is its loading ψ = Δh₀/U²?`, num: H.psi, tol: 0.012, unit: '(ratio, no unit)',
    vals: [['Δh₀', H.dh, 'J/kg'], ['U', +H.U.toFixed(1), 'm/s']],
    hints: [`The fan tip as a pattern: ${f(F.dh)} ÷ ${f(F.U, 1)}² = ${f(F.psi, 2)}.`, 'J/kg is the same as m²/s², so the units cancel. Square U before you divide.'],
    traps: [[H.dh / H.U, 'That divides by U once. The loading divides by U squared.'], [kJ(H.dh) / H.U ** 2, 'Use J/kg, not kJ/kg: 1 kJ is 1,000 J.'], [H.U ** 2 / H.dh, 'Inverted: work on top, U² below.'], [2 * H.dh / H.U ** 2, 'That is twice the loading. Some books define ψ with ½U²; this course uses U².'], [H.dh / (2 * H.U) ** 2, 'U is squared alone, with no factor of 2.']],
    why: `${f(H.dh)} ÷ ${f(H.U, 1)}² = ${f(H.psi, 2)}. The fan tip’s loading is only ${f(F.psi, 2)}.` },
  say: `Read the work as an area: U squared wide, and ψ high. The turbine’s height is missing, so work it out.` },
{ ch: 1, pic: P.split,
  eq: [[`a|${f(M.ratU2, 1)}|n`, 'x|×|o', `b|${f(M.ratPsi)}|n`, 'e|≈|o', `r|${f(M.ratio)}|n`]],
  eqAt: { 0: [[`a|${f(M.ratU2, 1)}|n`, 'l|from speed|u']], 1: [[`b|${f(M.ratPsi)}|n`, 'l|from loading|u']], 2: [[`a|${f(M.ratU2, 1)}|n`, 'x|×|o', `b|${f(M.ratPsi)}|n`, 'e|≈|o', `r|${f(M.ratio)}|n`]] },
  say: `The turbine blade is faster, and that alone gives ${f(M.ratU2, 1)} times the work. But its loading is ${f(M.ratPsi)} times the fan tip’s. Multiply the two, and you have the ${f(M.ratio)}. So the turbine blade mostly works harder.`,
  more: `U is squared, so speed has a double effect: a blade that is ${f(H.U / F.U, 2)} times as fast can do ${f(M.ratU2, 1)} times the work at the same loading. The rest, ${f(H.psi, 2)} against ${f(F.psi, 2)}, is loading. A relaxed compressor stage has a loading of about ${f(0.3, 1)} to ${f(0.4, 1)}. A hard-working turbine stage has about ${f(1.5, 1)} to 2. ESN 011’s two machines sit close to those ranges.` },
{ ch: 1, pic: P.phi,
  eq: [['p|φ|v', 'e|=|o', LP.fr(['c|Cx|v'], ['u|U|v'])]],
  say: `The second number is the flow coefficient, φ: the axial speed divided by the blade speed. It sets how steep these triangles are. At the fan tip it is ${f(F.phi, 2)}. In our turbine stage it is ${f(H.phi, 2)}.`,
  more: `The axial speed, Cx, is the part of the flow’s speed along the shaft. The fan triangle is the air going into the rotor. The turbine triangle is the gas coming out of the rotor. At both places the flow has no swirl, so φ alone sets the slope. W is the flow’s speed as the moving blade sees it. Think of rain on a moving windscreen: the faster you drive, the flatter the rain comes at you. A low φ gives flat triangles and long, narrow passages. A high φ gives steep triangles and a compact machine, but fast flow loses more to friction. In the turbine, ${f(H.Cx, 1)} ÷ ${f(H.U, 1)} = ${f(H.phi, 2)}.` },

{ ch: 2, pic: P.react,
  eq: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['a|Vθ₁ + Vθ₂|v'], ['b|2U|v'])]],
  eqAt: { 0: [['r|R|v', 'e|=|o', 's|rotor’s share|v']], 2: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['a|Vθ₁ + Vθ₂|v'], ['b|2U|v'])]] },
  say: 'The third number is the reaction, R: the rotor’s share of the stage’s pressure change, measured as static enthalpy. Take a stage that repeats: the flow leaves it as fast as it came in. Then R is 1 minus the average swirl, counted in blade speeds.',
  more: 'Static enthalpy is the energy the gas holds in its temperature, without its speed. When it rises, the pressure rises with it; when it falls, the pressure falls. So R says how the pressure change is shared between the moving blades and the still vanes. With R at one half, each row does half, and the two rows are mirror images. The formula needs a repeating stage: the axial speed stays the same, and the flow leaves the whole stage with the velocity it had when it entered. Here 1 and 2 mean just before and just after the rotor, for a turbine too. Unit m1 and many books call them 2 and 3 in a turbine, because they count the still vanes first.' },
{ ch: 2, pic: P.fanR,
  eq: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['s|ψ|v'], ['b|2|n']), 'q|=|o', `n|${f(F.R, 2)}|n`]],
  eqAt: { 0: [['v|Vθ₁|v', 'e|=|o', 'z|0|n']], 1: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['s|ψ|v'], ['b|2|n'])]], 2: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['s|ψ|v'], ['b|2|n']), 'q|=|o', `n|${f(F.R, 2)}|n`]] },
  say: `At the fan tip, no swirl comes in. So the average swirl is half the loading, and R is 1 minus ψ over 2. The rotor makes ${f(F.R * 100)} percent of the rise, and the vanes behind it the rest.`,
  more: `With Vθ₁ = 0, the loading is ψ = Vθ₂/U, so the average swirl over U is ψ/2. For the fan tip: 1 − ${f(F.psi, 3)}/2 = ${f(F.R, 2)}. The vanes behind the fan take the swirl out again. That slows the air down and gives the last ${f((1 - F.R) * 100)} % of the enthalpy rise.` },
{ ch: 2, pic: P.hptR, eq: [['r|R|v', 'e|=|o', 'o|1|n', 'm|−|o', LP.fr(['s|ψ|v'], ['b|2|n'])]],
  ask: { q: `In the turbine stage, the gas leaves without swirl (a design assumption), so R = 1 − ψ/2 again. With ψ = ${f(H.psi, 3)}, what share of the fall in enthalpy happens in the rotor, in %?`, num: H.R * 100, tol: 0.4, unit: '%',
    vals: [['ψ', +H.psi.toFixed(3), '']],
    hints: ['Halve the loading first.', 'Take that from 1. Then multiply by 100 for percent.'],
    traps: [[(1 - H.R) * 100, 'That is the share of the still nozzle vanes. The rotor has the rest.'], [H.R, 'That is the share as a fraction. Multiply by 100 for percent.'], [(1 - H.psi) * 100, 'Halve the loading before you take it from 1.'], [(1 - H.psi) * -100, 'Halve the loading before you take it from 1.'], [50, 'Half each is one choice of design. Here the loading decides: 1 − ψ/2.']],
    why: `1 − ${f(H.psi, 3)}/2 = ${f(H.R, 3)}, so ${f(H.R * 100, 1)} %. The still nozzle vanes make the other ${f((1 - H.R) * 100, 1)} %: they turn pressure into speed before the gas reaches the rotor.` },
  say: 'Now the turbine. Its gas comes in with swirl, and we assume it leaves with none. What is the rotor’s share?',
  more: 'That the gas leaves without swirl is our assumption: it keeps the sum short. Many real turbine stages have a higher reaction: their gas leaves with some swirl against the rotation. The course engine model leaves some swirl the way the blade moves, so its own reaction is lower.' },
{ ch: 2, pic: P.turn,
  eq: [['p|φ, ψ, R|v', 'a|→|o', 'b|every angle|v']],
  tone: [null, null, null, 'curious'],
  say: `Together, φ, ψ and R fix every flow angle, and so the shape of the blade. The fan tip turns its air by only ${f(F.turn)} degrees. The turbine blade turns its gas by ${f(H.turn)} degrees. How can the flow follow such a bend?`,
  more: `The angles are those the moving blade sees, measured from the axial direction. At the fan tip, β₁ is ${f(F.b1, 1)}° and β₂ is ${f(F.b2, 1)}°, both on the same side of the axis: the blade is almost straight. In the turbine, the gas comes in at ${f(H.b1, 1)}° on one side and leaves at ${f(H.b2, 1)}° on the other, so the two add up. In practice you work these angles out from the three numbers.` },
{ ch: 2, pic: P.grad,
  eq: [['p|pressure|v', 'a|↑|o', 'c|or|u', 'b|↓|o']],
  eqAt: { 0: [['p|pressure|v', 'a|↑|o']], 3: [['p|pressure|v', 'b|↓|o']] },
  say: 'In the fan, the pressure rises through both rows. It pushes back on the slow air along the blade’s surface. Ask for too much, and that air stops and breaks away. In the turbine, the pressure falls through both rows. It pushes the gas along, so the flow holds on to a hard-working blade.',
  more: 'A thin layer of slow air covers every blade: the boundary layer. In a compressor it must move towards higher pressure, like a ball rolling uphill. A small loading keeps the hill gentle. In a turbine the layer rolls downhill, and it stays thin. That is why one turbine stage can drive many compressor stages. The picture is not to scale.' },

{ ch: 3, pic: P.smith,
  eq: [['a|(φ, ψ)|v', 'r|→|o', 'e|efficiency|v']],
  say: `Put φ across and ψ up, and every stage has an address on one chart. In 1965, Smith plotted measured turbine stages this way. Our lines are computed: each one joins stages of equal efficiency. In a turbine like ours, more loading costs efficiency. Our stage lands just inside the ${f(M.A.ETA_MIN * 100)} percent line.`,
  more: `Stage efficiency is the work you get, divided by the most the same fall in pressure could give. The lines come from Soderberg’s correlation, a rule for the loss in each blade row from how far it turns the flow. It leaves out cooling air and the leak over the blade tips, so a real cooled stage does worse than the ${f(H.eta * 100, 1)} % shown here. Smith’s chart from measurements shows the same trend: more loading, less efficiency. Our chart is drawn for stages whose gas leaves without swirl. Above a loading of 2, that needs a negative reaction: the pressure would rise through the rotor. Our lines still show the efficiency worked out that way. A real stage there would let the gas leave with some swirl.` },
{ ch: 3, pic: P.move, eq: [['u|U|v', 'e|=|o', 'w|ω|v', 'r|r|v']],
  ask: { q: 'Keep the rpm, the work and the axial speed. Move the turbine blades out to a larger radius. Which way does the point move on the chart?', choices: ['Straight down: only ψ falls', 'Down and to the left: ψ and φ both fall', 'Up and to the right: ψ and φ both rise'], ans: 1,
    whyNot: ['ψ does fall. But U is below the line in φ = Cx/U too, so φ also changes.', '', 'A larger radius makes the blades faster. U is below the line in both formulas, so both numbers fall.'],
    hints: ['At the same rpm, a larger radius means a larger blade speed, U.', 'U is below the line in both formulas.'],
    why: 'A larger radius means a faster blade. ψ falls with U squared and φ falls with U, so the point moves down and to the left. There the efficiency is higher.' },
  say: 'Your turn. The blades move out to a larger radius. Where does the point go?' },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then place the turbine', body: 'Find φ, ψ and R for fans, compressors, turbines, pumps and turbochargers, with fresh numbers each time. Then choose the stages and the radius of ESN 011’s turbine.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'A larger radius lowers the loading. It also raises the stress in the turbine disc, just as quickly. So a designer chooses a radius in between. Practise the three numbers now, then choose that radius yourself.' }
];

window.LESSON = {
  id: 'm2-watch', v: 2, title: 'Three numbers judge any stage', tag: 'm2 · Watch · 4 min to listen, about 10 with the questions',
  chapters: [`${f(M.ratio)} times the work`, 'Divide by U', 'Who shares the pressure change', 'One chart'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Loading ψ = Δh₀/U²: the work per kilogram for the blade’s speed. It is also the change in swirl over U. You derived it.', 'Flow coefficient φ = Cx/U: the axial speed, counted in blade speeds.', 'Reaction R: the rotor’s share of the static enthalpy change. With no swirl on one side, R = 1 − ψ/2.', 'A turbine can carry a much higher loading, because its pressure falls through both rows.', 'φ and ψ place a stage on the Smith chart. A larger radius moves it down and to the left.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { fDh: kJ(F.dh), fDhJ: F.dh, hDh: kJ(H.dh), hDhJ: H.dh, ratio: M.ratio, ratU2: M.ratU2, ratPsi: M.ratPsi, ratU: H.U / F.U, U: F.U, Urig: F.U * M.A.RIG, Uh: H.U, D: 2 * F.r, N1: F.N, N2: M.N2, rh: H.r, Cx: F.Cx, Cxh: H.Cx,
    psi: F.psi, psih: H.psi, phi: F.phi, phih: H.phi, R: F.R, Rp: F.R * 100, Sp: (1 - F.R) * 100, Rh: H.R, Rhp: H.R * 100, Shp: (1 - H.R) * 100, turn: F.turn, turnh: H.turn, b1: F.b1, b2: F.b2, b1h: H.b1, b2h: H.b2, eta: H.eta * 100, etaMin: M.A.ETA_MIN * 100 },
  /* 1965: the year of Smith's paper; 86, 88, 92: the chart's lines; 0.3 to 0.4 and 1.5 to 2: usual loadings (modules/05-turbomachinery/src/30-content-a.js, m2);
     0.4 to 0.7 and 3: axis marks; 50: a wrong answer; 1000: J in a kJ */
  lit: [0, 1, 2, 3, 50, 86, 88, 92, 100, 1000, 1965, 0.3, 0.4, 0.5, 0.6, 0.7, 1.5],
  asserts: [['the turbine stage does about 7 times the work of the fan tip', Math.round(M.ratio) === 7], ['loading explains more of it than speed', M.ratPsi > M.ratU2 * 3], ['speed × loading = the ratio', Math.abs(M.ratU2 * M.ratPsi - M.ratio) < 1e-9],
    ['the rounded factors multiply to the rounded ratio', Math.round(+M.ratU2.toFixed(1) * Math.round(M.ratPsi)) === 7], ['the stage is just inside the 90 percent line', H.eta > 0.90 && H.eta < 0.91],
    ['more loading costs efficiency at this φ, from 1 up', [1, 1.5, 2, 2.5, 3].every((s, i, a) => !i || M.eta(H.phi, s) < M.eta(H.phi, a[i - 1]))], ['a larger radius lowers ψ and φ and raises the efficiency', (a => a.psi < H.psi && a.phi < H.phi && a.eta > H.eta)(M.stage(2, H.r + 0.02))],
    ['the shaded area under the 90 percent line passes everywhere', [0.4, 0.5, 0.6, 0.7].every(p => M.eta(p, 0.5) >= 0.9 && M.eta(p, 1) >= 0.9)], ['the turbine blade turns the gas across the axis', H.b1 > 0 && H.b2 > 0]],
  referee: [['U', 'fan.Utip', 0.001], ['Cx', 'fan.Cx', 0.01], ['psi', 'fan.psi', 0.002], ['phi', 'fan.phi', 0.01], ['b1', 'fan.beta1', 0.005], ['b2', 'fan.beta2', 0.005]]
};
})();
