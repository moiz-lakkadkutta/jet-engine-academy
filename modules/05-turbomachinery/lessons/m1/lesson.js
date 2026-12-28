/* m1 · Watch: "One equation runs every fan". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit, asserts and the referee. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P;   // P: the pictures, built in pics/*.js
const MW = M.P / 1e6, KJ = M.dh / 1000;
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: fan diameter, N1, mass flow, bypass ratio, fan pressure ratio and fan efficiency',
  `Assumptions: take-off from rest at ISA sea level (288.15 K, 101,325 Pa); hub-to-tip ratio ${f(M.HT, 2)}, from the course engine model`,
  'Checked against the course engine model’s fan triangles',
  'Dixon & Hall, Fluid Mechanics and Thermodynamics of Turbomachinery, ch. 1 and 5 (Euler’s equation, de Haller)'];


const B = [
{ ch: 0,
  pic: P.hook, picNarrow: P.hookN,
  tone: ['warmly', null, 'curious'], say: `At take-off, our engine's fan puts ${f(MW, 1)} megawatts into the bypass air alone. That is about ${f(M.cars)} car engines at full power. Where does it go?` },
{ ch: 0, pic: P.front, ask: { guess: true, q: 'A fan blade pushes on the air as it sweeps past. What does that push mostly change?', choices: ['The air is thrown backwards faster', 'The air is spun around the axis', 'The air is heated by friction'], ans: 1,
  whyNot: ['Most of the backward speed comes later, when the air expands through the nozzle. The blade moves across the flow, so it pushes across the flow.', '', 'Friction and shock losses heat the air a little, under a tenth of the work. The blade is built to push, not to rub.'],
  why: 'A blade is a wing moving across the flow. It pushes the air the way it moves: around the axis. The fan adds swirl, and the change in swirl measures the work. In the rotor, the static pressure rises as the air slows relative to the blade. The vanes behind it straighten the flow and raise the pressure a little more. Throwing the air backwards faster is mostly the nozzle’s job, later.' },
  tone: 'encouraging', say: 'Guess first. What does the blade’s push mostly change?' },

{ ch: 1, pic: P.spin, eq: [['L|spin per kg|v'], ['r|r|v', 'x|×|o', 'vt|Vθ|v']],
  eqAt: { 0: [['L|spin per kg|v']], 1: [['vt|Vθ|v', 'u1|m/s|u']], 2: [['vt|Vθ|v', 'u1|m/s|u', 'm|ṁ|v', 'u2|kg/s|u']], 3: [['L|spin per kg|v'], ['r|r|v', 'x|×|o', 'vt|Vθ|v']] },
  say: 'Two symbols first. Vθ is the air’s speed around the axis: its swirl. The mass flow, ṁ, is the kilograms of air per second. The spin carried by each kilogram is its radius times its swirl, r times Vθ.',
  more: 'Look along the engine’s axis. A parcel of air sits a distance r from the centre and moves round it at Vθ. Its angular momentum per kilogram is r × Vθ. Further out, or swirling faster, means more spin. Speed along the axis does not count: it carries no spin.' },
{ ch: 1, pic: P.torque,
  eq: [['T|torque|v'], ['m|ṁ|v', 'p1|(|o', 'r2|r₂Vθ₂|v', 'mi|−|o', 'r1|r₁Vθ₁|v', 'p2|)|o']], hl: ['r2', 'r1'],
  eqAt: { 0: [['T|torque|v'], ['d|spin change per second|v']], 1: [['m|ṁ|v', 'u|kg/s|u', 'r1|r₁Vθ₁|v', 'ar|→|o', 'r2|r₂Vθ₂|v']], 2: [['T|torque|v'], ['m|ṁ|v', 'p1|(|o', 'r2|r₂Vθ₂|v', 'mi|−|o', 'r1|r₁Vθ₁|v', 'p2|)|o']] },
  say: 'Torque is the rate at which the blade changes that spin. Each second, ṁ kilograms arrive with r₁Vθ₁ and leave with r₂Vθ₂. So the torque on the air is ṁ times the change in spin: spin out minus spin in.',
  more: 'This is Newton’s second law for turning: torque equals the rate of change of angular momentum. In a steady flow that rate is the mass flow times the change in r × Vθ from inlet, station 1, to exit, station 2.' },
{ ch: 1, pic: P.power,
  eq: [['P|P|v'], ['T|torque|v', 'x|×|o', 'w|ω|v']],
  eqDone: [['pm|P/ṁ|v'], ['w|ω|v', 'p1|(|o', 'r2|r₂Vθ₂|v', 'mi|−|o', 'r1|r₁Vθ₁|v', 'p2|)|o']],
  eqAt: { 0: [['P|P|v']], 1: [['P|P|v'], ['T|torque|v', 'x|×|o', 'w|ω|v']] },   // "Your turn." first; the formula as the voice says it
  more: 'Power is torque times angular speed ω, in radians per second. The torque is the one from the last step. Divide both sides by ṁ to get the power per kilogram of air.',
  ask: { q: 'Power is torque × ω. Write the power per kilogram, P/ṁ, using ω, r₁, r₂, Vθ₁ and Vθ₂.', expr: 'w*(r2*V2 - r1*V1)', placeholder: 'e.g. ω × (…)', vars: { w: [50, 1500], r1: [0.1, 0.6], r2: [0.2, 1.4], V1: [0, 80], V2: [80, 300] },
    hints: ['Substitute the torque into P = torque × ω, then divide by ṁ.', 'ṁ cancels, leaving ω times the bracket.'],
    traps: [['w*(r2*V2 + r1*V1)', 'Change means out minus in: subtract.'], ['w*r2*V2', 'You left out what the air brings in: subtract ω r₁Vθ₁ (the change is out minus in).'], ['w*(r1*V1 - r2*V2)', 'Order: the change is out minus in. In minus out is the torque on the blade, not on the air.'], ['r2*V2 - r1*V1', 'You left out ω. Power is torque times angular speed.'], ['w*r2*V2 - r1*V1', 'Brackets: ω multiplies both terms, not only the first.']],
    why: 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁). You just derived it.' },
  tone: 'encouraging', say: 'Your turn. Power is torque times the angular speed, omega. Type the power per kilogram.' },
{ ch: 1, pic: P.tip,
  eq: [['dh|Δh₀|v'], ['U2|U₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|U₁|v', 'V1|Vθ₁|v']], hl: ['U2', 'U1'],
  eqAt: { 0: [['pm|P/ṁ|v'], ['U2|ωr₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|ωr₁|v', 'V1|Vθ₁|v']], 1: [['dh|Δh₀|v'], ['U2|U₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|U₁|v', 'V1|Vθ₁|v']] },
  say: 'Omega times radius is just the blade speed, U. That is Euler’s equation for the work per kilogram, Δh₀. Work per kilogram is blade speed times swirl, out minus in. Every fan, compressor and turbine obeys it. It holds for steady flow along one streamline, with no heat added.',
  more: 'Euler’s equation needs nothing about the blade’s shape. Only the swirl the air carries in and out, and the blade speed where it happens. The shape decides how efficiently the swirl is made; Euler decides how much work it is.' },
/* the learner finds the part that disappears; the recorded line, unchanged, is the answer to that tap: kit/fun/find.js, fun/quiet.js. Until then
   the board keeps the whole equation (quiet.js holds eqAt back) and the picture strikes nothing out (pics/side.js) */
{ ch: 1, pic: P.noSwirl, find: 'Your turn first: pick an answer below. Then you hear why.',
  eq: [['dh|Δh₀|v'], ['U2|U₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|U₁|v', 'V1|Vθ₁|v']], eqDone: [['dh|Δh₀|v'], ['U2|U|v', 'V2|Vθ₂|v']], st: [],
  ask: { q: 'The air arrives at our fan without swirl. Which part of the equation disappears?', choices: ['U₂Vθ₂, for the air going out', 'U₁Vθ₁, for the air coming in', 'Neither: both parts stay'], ans: 1,
    whyNot: ['That part is for the swirl the blade leaves behind it. Which part belongs to the air in front of the blade?', '', 'One of the two swirls is zero here. What is a blade speed times zero?'],
    hints: ['1 is just before the blade, 2 is just after it.', 'Without swirl, Vθ is zero.'],
    why: 'It is U₁Vθ₁. The air arrives without swirl, so Vθ₁ is zero, and U₁ times zero is zero.' },
  eqAt: { 0: [['dh|Δh₀|v'], ['U2|U₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|U₁|v', 'V1|0|n']], 2: [['dh|Δh₀|v'], ['U2|U|v', 'V2|Vθ₂|v']] },
  say: 'In our fan the air arrives with no swirl. At the tip, the air enters and leaves at the same radius, so U is the same at inlet and exit. So the work is simply U times the swirl the blade leaves in the air.',
  more: 'Why only the exit? The air arrives with no swirl, so the inlet term U₁Vθ₁ is zero. And at one radius U₁ = U₂, so a single U is enough. Whatever swirl the blade leaves in the air, times the blade speed, is the work per kilogram.' },

{ ch: 2, pic: P.cas8, picNarrow: P.cas8n, eq: [['U2|U|v'], [`u|${f(T.U, 1)}|n`, 'ms|m/s|u']],
  say: `Imagine cutting the tip ring and laying it flat: at the tip the blade moves at ${f(T.U, 1)} metres per second. The air comes straight in at ${f(M.Cx, 1)} metres per second; in the Practise part you will work that out from continuity. Seen from the blade, the air arrives at ${f(T.W1, 1)} metres per second, angled ${f(T.b1, 1)} degrees from the axis.`,
  more: `Why does the blade see the air arriving at a slant? Think of walking forward through rain that falls straight down: to you, the rain comes at your face at a slant. Here the air comes straight along the axis at ${f(M.Cx, 1)} m/s, and the blade moves across it, down the page, at ${f(T.U, 1)} m/s. To the blade, the air comes towards it both along the axis and from the side the blade is moving towards. Add the two: that slanted arrow is W₁, and the angle between it and the axis is β₁, ${f(T.b1, 1)} degrees.` },
{ ch: 2, pic: P.cas9, picNarrow: P.cas9n, eq: [['dh|Δh₀|v'], [`k|${f(KJ, 2)}|n`, 'kj|kJ/kg|u']], eqDone: [['vt|Vθ₂|v'], [`k|${f(T.Vt, 1)}|n`, 'ms|m/s|u']],
  ask: { q: `Pressure ratio ${f(M.FPR, 2)} needs ${f(KJ, 2)} kJ/kg at the tip. U at the tip is ${f(T.U, 1)} m/s. How much swirl Vθ₂ must the blade leave in the air?`, num: T.Vt, tol: 0.6, unit: 'm/s',
    vals: [['work', M.dh, 'J/kg'], ['U', T.U, 'm/s']],
    hints: ['Δh₀ = U × Vθ₂. Which one do you want alone?', 'Use the work in J/kg: J/kg is m²/s², so dividing by m/s leaves m/s.'],
    traps: [[KJ / T.U, 'That used kJ/kg. Convert to J/kg first (× 1,000 J/kJ).'], [M.dh * T.U, 'Multiply or divide? Vθ₂ = Δh₀ ÷ U.'], [M.dh / M.Cx, 'Euler uses the blade speed U, not the axial speed.'], [KJ * T.U, 'Multiply or divide? Vθ₂ = Δh₀ ÷ U, with the work in J/kg.']],
    why: `Vθ₂ = ${f(KJ, 2)} kJ/kg × 1,000 J/kJ ÷ ${f(T.U, 1)} m/s = ${f(T.Vt, 1)} m/s. Sense check: less than a third of the blade speed.` },
  say: `Treating the tip as typical of the whole blade, the fan pressure ratio of ${f(M.FPR, 2)} needs ${f(KJ, 2)} kilojoules per kilogram. Work out the swirl.`,
  more: `The work comes from the pressure ratio and the fan’s losses. ESN 011’s fan has a polytropic efficiency of ${f(M.eFan, 3)}, which gives ${f(KJ, 2)} kJ/kg. The Practise problems use isentropic efficiency instead: the same losses, measured over the whole compression rather than step by step.` },
{ ch: 2, pic: P.cas10, picNarrow: P.cas10n,
  eq: [['wt|Wθ₂|v'], ['U2|U|v', 'mi|−|o', 'V2|Vθ₂|v']],
  eqAt: { 0: [['U2|U|v'], [`u|${f(T.U, 1)}|n`, 'ms|m/s|u']], 1: [['wt|Wθ₂|v'], ['U2|U|v', 'mi|−|o', 'V2|Vθ₂|v']] },
  say: `At the inlet the blade overtakes the air by the full blade speed, ${f(T.U, 1)} metres per second. At the exit, with Cx unchanged, the air has picked up swirl, so the blade overtakes it by less: the relative swirl Wθ₂, which is U minus Vθ₂, is ${f(T.Wt, 1)} metres per second.`,
  more: `Relative swirl is what the blade sees. The blade moves round at U, ${f(T.U, 1)} m/s. The air now also moves round, at Vθ₂, ${f(T.Vt, 1)} m/s, in the same direction. So the blade overtakes the air by only U − Vθ₂, ${f(T.Wt, 1)} m/s, which we call Wθ₂. Think of one car overtaking another: the faster the car in front goes, the slower the overtaking car seems to pass it. In the picture, the yellow arrow W₂ is the air as the blade sees it at exit, and β₂ is its angle from the axis.` },
{ ch: 2, pic: P.cas10, picNarrow: P.cas10n, eq: [['b2|β₂|v'], ['q|?|o']], eqDone: [['b2|β₂|v'], [`q|${f(T.b2, 1)}°|n`]],
  ask: { q: `U is ${f(T.U, 1)} m/s, Vθ₂ is ${f(T.Vt, 1)} m/s and Cx is ${f(M.Cx, 1)} m/s. At what angle β₂ from the axis does the air leave the blade, as the blade sees it?`, num: T.b2, tol: 0.3, unit: '°',
    vals: [['relative swirl', T.Wt, 'm/s'], ['Cx', M.Cx, 'm/s']],
    hints: ['Draw the exit triangle: relative swirl up the page, axial speed along the axis.', 'β₂ = tan⁻¹(relative swirl ÷ Cx).'],
    traps: [[90 - T.b2, 'That angle is measured from the direction the blade moves. β₂ is measured from the axis: tan β₂ = relative swirl ÷ Cx.'], [Math.atan(T.Vt / M.Cx) * 180 / Math.PI, 'That is the angle a stationary vane sees, α₂. The blade sees the relative swirl U − Vθ₂.'], [Math.atan(T.Wt / M.Cx), 'That is in radians. Use degrees.'], [T.b1, 'That is the inlet angle β₁.']],
    why: `tan⁻¹(${f(T.Wt, 1)} ÷ ${f(M.Cx, 1)}) = ${f(T.b2, 1)}°. It came in at ${f(T.b1, 1)}°. The blade turns the flow just ${f(T.turn, 1)}°, and small turns like this, made by every blade across the whole fan, are what put the ${f(MW, 1)} megawatts into the bypass air.` },
  say: 'Now the exit angle, as the blade sees it.' },

{ ch: 3, pic: P.cas12, picNarrow: P.cas12n, eq: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])], [`r|${f(T.DH, 2)}|n`]], eqAt: { 0: [['w1|W₁|v', 'ar|→|o', 'w2|W₂|v']], 3: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])]], 5: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])], [`r|${f(T.DH, 2)}|n`]] },
  tone: ['thoughtful'], say: `Most people expect the blade to speed the air up relative to itself. In fact the blade slows the air, as the blade sees it: from W₁, ${f(T.W1, 1)} metres per second, to W₂, ${f(T.W2, 1)} metres per second. Slowing the relative flow is how the rotor raises the static pressure. If the blade slows it too much against that rising pressure, the flow separates from the blade surface. The new arrow, V₂ at α₂, is the same exit air seen from the stator, which stands still. So W₂ over W₁ is ${f(T.DH, 2)}, above the limit of about ${f(M.A.DH_MIN, 2)}.`,
  more: `In the blade’s own view, the passage between two blades is a duct that widens: a diffuser. Air entering a diffuser slows down, and its static pressure rises. If the duct widens too fast, the slow air next to the walls (the boundary layer) stops and turns back: that is separation, and the losses rise sharply. The ratio W₂/W₁, here ${f(T.DH, 2)}, measures how much the blade passage slows the flow. At this tip the relative flow arrives faster than sound (relative Mach number about ${f(T.Mrel, 2)}), so much of the slowing happens suddenly, across a shock wave in the passage. The de Haller rule comes from slower, subsonic blades: at a supersonic tip the shock sets much of the loss, and designers use W₂/W₁ only as a first check.` },
{ ch: 3, pic: P.cas13, eq: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])]],   // no number on the board: the gauge carries it, and it falls after the answer
 
  ask: { q: `de Haller’s rule of thumb: below about W₂/W₁ = ${f(M.A.DH_MIN, 2)} the flow tends to separate. Our tip is at ${f(T.DH, 2)}. Spin the fan slower but demand the same work. The ratio…`, choices: ['rises', 'falls', 'stays the same'], ans: 1, hints: ['Same work, smaller U: Δh₀ = UVθ₂, so what must the swirl Vθ₂ do? And what happens to the gap U − Vθ₂?'],
    whyNot: ['A slower blade needs more swirl for the same work, so more turning and more slow-down, not less.', '', 'The work is the same, but it is now made with a lower U, so the swirl, and the triangle, must change.'],
    why: 'Slower blade, same work: the swirl Δh₀ ÷ U must grow. More turning, more slow-down, a lower W₂/W₁. In the design task you will find how slow it can go. Watch the needle as the shaft slows.' },
  tone: 'curious', say: 'So what happens if we spin slower but ask for the same work?' },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Fans, turbochargers and turbines with fresh numbers each time. Then find the slowest fan that still works.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'One equation set the swirl, the angles and the limit. Next, a slower fan needs a gearbox, or more low-pressure turbine stages. Now practise it on other machines, then design the slowest fan that still works.' }
];

window.LESSON = {
  id: 'm1-watch', v: 2, title: 'One equation runs every fan', tag: 'm1 · Watch · 4 min to listen, about 12 with the questions',
  chapters: [`${f(MW, 1)} MW`, 'Derive it', 'The tip', 'What the blade feels'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Euler: Δh₀ = U₂Vθ₂ − U₁Vθ₁. You derived it from torque × ω.', 'Swirl needed = work ÷ blade speed.', 'Relative swirl = U − Vθ₂ sets the angle the blade sees.', `The blade slows the relative flow; below about W₂/W₁ = ${f(M.A.DH_MIN, 2)} the flow tends to separate (de Haller’s rule of thumb).`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { MW, BPR: M.BPR, N1: M.N1, W: M.W, cars: M.cars, carKW: M.A.CAR_KW, eFan: M.eFan, U: T.U, Cx: M.Cx, W1: T.W1, b1: T.b1, FPR: M.FPR, KJ, Vt: T.Vt, dh: M.dh, Wt: T.Wt, b2: T.b2, turn: T.turn, W2: T.W2, DH: T.DH, DHmin: M.A.DH_MIN, Vt_frac: T.Vt / T.U, Mrel: T.Mrel, a2: Math.atan(T.Vt / M.Cx) * 180 / Math.PI },
  lit: [0, 1, 2, 4, 30, 0.72, 1000],
  asserts: [['less than a third of the blade speed', T.Vt < T.U / 3], ['the tip relative flow is just supersonic', T.Mrel > 1 && T.Mrel < 1.5], ['the blade slows the relative flow', T.W2 < T.W1], ['the tip passes de Haller', T.DH >= M.A.DH_MIN], ['the tip is supersonic relative to the blade', T.Mrel > 1]],
  referee: [['Cx', 'fan.Cx', 0.01], ['U', 'fan.Utip', 0.001], ['Vt', 'fan.dCt', 0.01], ['W1', 'fan.W1', 0.01], ['W2', 'fan.W2', 0.01], ['b1', 'fan.beta1', 0.01], ['b2', 'fan.beta2', 0.01], ['MW', 'powerFanBypassMW', 0.005]]
};
})();
