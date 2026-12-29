/* ================================================================
   20 content: the thirteen lessons (§7). Copy ships as written.
   Inline markup: _term_ glossary · $eq$ inline maths · «code» · *title* · tool N links
   ================================================================ */
const L = {};
const sy = (lv, t, o) => ['say', lv, t, o || {}];
const fa = (lv, items, note) => ['fact', lv, items, note];
const eqb = (lv, e, note) => ['eq', lv, e, note];
const pr = (lv, o) => ['predict', lv, o];
const ins = (lv, id) => ['inst', lv, id];
const mini = (lv, id) => ['mini', lv, id];
const dp = (lv, title, text, reads, extra) => ['deeper', lv, title, text, reads || [], extra || {}];
const rd = (lv, label, reads) => ['reads', lv, label, reads];
const cd = (lv, id) => ['code', lv, id];

/* ------------------------------------------------------------------ f1 */
L.f1 = {
  hook: [
    sy(1, "In 1983 a brand-new Boeing 767 ran out of fuel at 41,000 feet. Nothing was broken. On the ground, someone had multiplied litres by 1.77, the number of pounds in a litre of fuel, when the new aircraft wanted kilograms: 0.80. The tanks held less than half of what the crew believed. The pilots glided it onto an old airfield at Gimli and everyone walked away."),
    sy(1, "Units are not bookkeeping. A number without its unit is a rumour."),
    ['homeguess', 1]
  ],
  intu: [
    sy(1, "A spinning thing has one spin rate but many speeds. The hub barely moves. The tip flies. Slide the ring along the blade and watch the arrow."),
    ins(1, 'f1'),
    mini(1, 'quest'),
    mini(1, 'wrap'),
    mini(1, 'chain'),
    pr(1, { id: 'core', ww: true, q: "My core spins four times faster than my fan: 10,500 rpm against 2,600. Whose blade tips move faster?", o: ["The core's, by a lot", "The fan's, by a lot", 'About the same'], a: 2, act: 'f1core',
      r: ["About the same.", `The core is small, the fan is huge, and both tips end up near 400 m/s: 440 for my core's first stage, ${NUM.vtip} for my fan. Almost every big engine does. Rpm on its own tells you very little: tip speed is what the metal and the air actually feel.`] })
  ],
  eng: [
    fa(1, [[NUM.vtip, 'm/s', 'fan tip'], [NUM.kmh, 'km/h', 'the same thing'], [NUM.mach, '', 'Mach number at sea level']]),
    sy(1, `At that speed the root of each ${NUM.mBlade} kg blade is being pulled outwards with about ${NUM.pullR} kN. That is nearly two fully loaded 44-tonne lorries hanging from one blade. And there are ${NUM.nFan} blades, all at once.`),
    sy(1, "Real engines live in mixed units: thrust in pounds-force or kilonewtons, fuel in pounds per hour or kilograms per second, pressure in psi or kilopascals. You will convert every day. So will your mistakes, unless you carry the units."),
    sy(2, `Angles matter too. Air arrives along the axis at 170 m/s while the tip crosses it at ${NUM.vtip} m/s. The blade must meet that air at tan⁻¹(${NUM.vtip}/170) = ${NUM.beta}° from the axis. That is trigonometry deciding the shape of metal, and it is the whole of tool 4.`)
  ],
  maths: [
    ['steps', 1, [
      [1, 'Count turns per second', "2,600 turns a minute is 2,600 ÷ 60 turns a second.", 'N/60 = 43.3 rev/s', ''],
      [1, 'Turn revolutions into radians', "Each turn is 2π radians.", 'ω = 2πN/60 = 272.3 rad/s', "ω, omega, is the spin rate. One number for the whole fan."],
      [1, 'Angle times radius is distance', '', `v = ω r = 272.3 × ${NUM.rTip} = ${NUM.vtip1} m/s`, ''],
      [1, 'Check the units', "A radian is a length divided by a length, so it has no unit of its own.", '\\t{rad/s} × \\t{m} = \\t{m/s}', "It came out as a speed. Good."],
      [1, 'Convert', '', `${NUM.vtip1} m/s × 3.6 = ${NUM.kmh} km/h`, `And ${NUM.vtip1} ÷ 340.3 = Mach ${NUM.mach}. 3.6 is just 3,600 seconds per hour over 1,000 metres per kilometre.`],
      [2, 'Turn the formula round', "Suppose the tip must stay under 450 m/s on a 3.4 m fan.", 'N = \\f{60 v}{2π r} = \\f{60 × 450}{2π × 1.70} = 2,528 rpm', "Algebra is doing the same thing to both sides until the thing you want is alone."],
      [3, 'Let the units write the formula', "The blade's pull can only depend on its mass m, spin ω and radius r. The only way to multiply those into a force (kg·m/s²) is", `F = m ω^2 r = ${NUM.mBlade} × 272.3^2 × ${NUM.rCg} = ${NUM.pull1} kN`, "This trick is called _dimensional analysis_. It cannot give you a missing pure number such as ½, but it catches most wrong formulas on sight."]
    ]],
    ['worked', 1, 'Thrust and fuel in SI', [
      ['100,000 lbf × 4.448 \\f{N}{lbf} = 444.8 kN', 'Pounds-force to newtons: lbf cancels lbf, leaving 444,800 N.'],
      ['\\f{19,800 lb}{h} × \\f{0.4536 kg}{lb} × \\f{1 h}{3,600 s}', 'Write every unit as a fraction. lb cancels lb, h cancels h…'], ['= 2.49 kg/s', '…and kg/s is left. A fuel flow, as it should be.']
    ]]
  ],
  tries: [
    { lv: 1, q: "A CFM56-7B fan is about 1.55 m across and turns at about 5,175 rpm flat out. How fast is its tip, in m/s?", unit: 'm/s', ans: 420, lo: 412, hi: 428,
      slips: [[840, .02, "You used the diameter. Speed needs the radius: half of 1.55 m."], [66.8, .03, "That is turns per second times radius. Each turn is 2π radians."], [25200, .03, "That is metres per minute. Divide by 60."]],
      right: "Right. A fan half the size of ours, spinning twice as fast, with almost the same tip speed. Now you know why.",
      hints: ["Find the radius first, then the spin rate in rad/s.", "ω = 2π × 5,175 / 60 = 541.9 rad/s; multiply by the radius, 0.775 m."],
      how: [['r = 1.55 / 2 = 0.775 m', ''], ['ω = 2π × 5,175 / 60 = 541.9 rad/s', ''], ['v = ω r = 541.9 × 0.775 = 420 m/s', '']] },
    { lv: 1, q: "Convert 100,000 lbf of thrust to kN.", unit: 'kN', ans: 444.8, rel: .005,
      slips: [[45359, .01, "You converted pounds of mass to kilograms. Thrust is a force: 1 lbf = 4.448 N."], [45.4, .02, "You converted pounds of mass to kilograms. Thrust is a force: 1 lbf = 4.448 N."]],
      right: "Right. 444.8 kN: about a third more than my take-off thrust.", hints: ["1 lbf = 4.448 N.", "100,000 × 4.448 N, then divide by 1,000 for kN."],
      how: [['100,000 lbf × 4.448 \\f{N}{lbf} = 444.8 kN', '444,800 N, divided by 1,000 for kN.']] },
    { lv: 1, q: "A fuel flow of 20,000 lb/h is how many kg/s?", unit: 'kg/s', ans: 2.52, rel: .02,
      slips: [[9072, .01, "That is kg per hour. There are 3,600 seconds in an hour."]],
      right: "Right. About my take-off fuel flow.", hints: ["Turn pounds into kilograms first: × 0.4536.", "Then hours into seconds: ÷ 3,600."],
      how: [['\\f{20,000 lb}{h} × \\f{0.4536 kg}{lb} × \\f{1 h}{3,600 s}', 'lb cancels lb, h cancels h.'], ['= 2.52 kg/s', '']] }
  ],
  deeper: [
    dp(3, 'Corrected speed: why engine maps work at any altitude', "A compressor does not care about rpm. It cares about tip Mach number, and the speed of sound falls as air gets colder. So engineers plot against corrected speed, N/√θ, where θ is inlet temperature over 288.15 K. At 35,000 ft, θ = 0.759. A fan turning 2,300 rpm there is working as hard as 2,640 rpm would at sea level: harder than at take-off.",
      ["Saravanamuttoo, Rogers, Cohen, Straznicky & Nix · *Gas Turbine Theory* (7th ed., 2017) · the section on dimensionless compressor characteristics"], { eq: 'N_{corr} = \\f{N}{\\r{θ}} = \\f{2,300}{0.871} = 2,640 rpm' }),
    dp(4, "Buckingham's Pi theorem", "If a result depends on n quantities built from k base units, it can be written with n − k dimensionless groups. In 1950 G. I. Taylor used this, and a few published photographs, to estimate the energy of the first atomic test: R = C (E t² / ρ)^(1/5).",
      ['Buckingham · "On physically similar systems" · *Physical Review* 4 (1914)', 'Taylor · "The formation of a blast wave by a very intense explosion. II" · *Proc. R. Soc. A* 201 (1950)']),
    dp(5, 'Incomplete similarity', "A scaled rig can match Mach number or Reynolds number, rarely both. How to correct rig data to engine conditions is still an active question for efficiency claims of a tenth of a percent.",
      ['Barenblatt · *Scaling, Self-similarity, and Intermediate Asymptotics* (1996)']),
    rd(1, 'Also read', ['Stroud & Booth · *Engineering Mathematics* · the best patient refresher', 'BIPM · *The International System of Units* (9th ed., 2019) · the definitions themselves'])
  ],
  quiz: [
    { q: "One full turn is how many radians?", o: [['3.14', "That is π, half a turn."], ['6.28', "Right: 2π. One radius-length of arc fits round the rim about 6.28 times."], ['57.3', "That is how many degrees are in one radian."], ['360', "Degrees, not radians."]], a: 1, beat: 1 },
    { q: "Two fans have the same tip speed. Fan A is twice the diameter of fan B. A's rpm is…", o: [["half of B's", "Right. v = ωr: double the radius, half the spin for the same speed."], ['the same', "Same tip speed, bigger circle: it must turn slower."], ['double', "Other way round."], ['a quarter', "Speed goes with radius, not radius squared."]], a: 0, beat: 3 },
    { q: "Torque τ is in N·m and spin ω in rad/s. Which could be shaft power, in watts?", o: [['τ ω', "Right. N·m × 1/s = N·m/s = J/s = W."], ['τ ÷ ω', "Multiply the units out: you do not get N·m/s."], ['τ ω²', "Multiply the units out: you do not get N·m/s."], ['τ² ω', "Multiply the units out: you do not get N·m/s."]], a: 0, beat: 3, step: 7 },
    { q: "A climb fuel flow reads 8,000 lb/h. Roughly, in kg/s?", o: [['1.0', "Right. 8,000 × 0.4536 ÷ 3,600 = 1.01 kg/s."], ['2.2', "You divided by 3,600 but left it in pounds."], ['3.6', "You converted to kg but left it per hour (in thousands)."], ['17.6', "Dividing by 453.6 turns pounds into something that isn't a flow."]], a: 0, beat: 3 },
    { lv: 3, q: "At cruise the air is at −54 °C. At the same rpm, the tip Mach number is…", o: [['higher', `Right. Cold air carries sound more slowly: ${fmt(VTIP / isa(10668).a, 2)} against ${NUM.mach}.`], ['lower', `Cold air has a lower speed of sound, so the same speed is a bigger Mach number: ${fmt(VTIP / isa(10668).a, 2)} against ${NUM.mach}.`], ['the same', "Speed is the same. Mach is speed divided by the local speed of sound."]], a: 0, beat: 5 }
  ]
};

/* ------------------------------------------------------------------ f2 */
L.f2 = {
  hook: [
    sy(1, "Cover a car's odometer. Could you rebuild it from the speedometer alone? Yes: keep adding up speed × time. Now cover the speedometer. Could you rebuild that from the odometer? Yes: see how fast the distance is growing. Each dial contains the other. That two-way trick is the whole of calculus."),
    sy(1, "I have the same two dials. My fuel-flow gauge says how fast I am drinking, in kilograms per second. My fuel-used counter says how much I have drunk.")
  ],
  intu: [
    ins(1, 'f2'),
    mini(1, 'quest'),
    sy(1, "Top dial to bottom dial: add up the area. Bottom dial to top dial: read the slope. Slope is called the _derivative_. Area is called the _integral_."),
    pr(1, { id: 'share', ww: true, q: `Take-off is my thirstiest moment: ${NUM.mf1} kg every second, more than four times cruise. What share of this whole flight's fuel does the take-off run burn?`, o: ['About half', 'About a fifth', 'Under 2%'], a: 2, act: 'f2share',
      r: [`Under 2%: ${fmt(F2T.to)} kg out of about ${fmt(Math.round(F2T.total / 1000) * 1000)}.`, "Height says how hard. Area says how much. A tall, thin spike holds almost nothing. This is why airlines care far more about cruise efficiency than take-off."] }),
    mini(1, 'zoom')
  ],
  eng: [
    sy(1, `Thrust itself is a derivative. Force is how fast momentum changes. Every second I take ${NUM.mdot} kg of air and send it out ${NUM.vj} m/s faster than it came in.`),
    fa(1, [[NUM.FN, 'N', `${NUM.mdot} kg/s × ${NUM.vj1} m/s: my take-off thrust`]]),
    sy(2, "The work to squeeze air is an integral too: pressure added up over the change in volume, the same sum your arm does on a bicycle pump. And every conservation law you will meet says one thing: what flows in, minus what flows out, is how fast the amount inside changes.")
  ],
  maths: [
    ['steps', 1, [
      [1, 'Average rate', `Fuel used went from 5,000 kg to ${fmt(5000 + Math.round(ENG.mfCr * 900))} kg in 15 minutes.`, `\\f{Δm}{Δt} = \\f{${fmt(Math.round(ENG.mfCr * 900))} kg}{900 s} = ${NUM.mfCr3} kg/s`, ''],
      [1, 'Shrink the interval', "Make Δt smaller and smaller. The value the ratio settles on is the derivative.", 'ṁ = \\f{dm}{dt}', "The dot means per second."],
      [1, 'Go the other way', "Chop the flight into slices. In each, fuel burned is flow × time. Add them up. With ever thinner slices the sum becomes an integral.", 'm(t) = \\I_{0}^{t} ṁ dt', ''],
      [2, 'They undo each other', '', '\\f{d}{dt} \\I_{0}^{t} ṁ dt = ṁ(t)', "This is the fundamental theorem of calculus: slope and area are inverse operations."],
      [2, 'Three rules that cover most of engineering', "Power, exponential and chain:", '\\f{d}{dt} t^n = n t^{n−1} ,  \\f{d}{dt} e^{−t/τ} = −\\f{1}{τ} e^{−t/τ} ,  \\f{d}{dt} f(g(t)) = f′(g) g′(t)', "The exponential is the one function whose slope is a copy of itself. Tool 5 is built on it."],
      [2, 'Thrust from momentum', "For a steady stream, mass flow ṁ changes speed from V₀ to V_j:", `F = ṁ (V_j − V_0) = ${NUM.mdot} × (${NUM.vj1} − 0) = ${NUM.Fkn} kN`, ''],
      [3, 'Following the fluid', "A fixed gauge sees ∂u/∂t. A speck of dust riding the flow feels more, because it also moves to where the speed is different.", '\\f{Du}{Dt} = \\f{∂u}{∂t} + u \\f{∂u}{∂x}', "", { ww: "In a steady nozzle nothing changes at any fixed place, so ∂u/∂t = 0. Yet if the gas speeds up from 150 to 300 m/s over one metre, a particle at the middle feels 225 × 150 = 33,750 m/s², about 3,400 g. Steady does not mean nothing accelerates." }]
    ]],
    ['worked', 1, 'Fuel for the flight (one engine)', [
      [`${NUM.mf} × 120 = ${fmt(F2T.to, 1)} kg`, 'Take-off.'], ['½ (2.0 + 0.9) × 1,200 = 1,740 kg', 'Climb, a trapezium.'], [`${NUM.mfCr} × 25,200 = ${fmt(F2T.cr, 1)} kg`, 'Cruise.'], ['0.20 × 1,500 = 300 kg', 'Descent.'], [`\\t{total} = ${fmt(F2T.total)} kg`, `About ${fmt(F2T.total / 1000)} tonnes.`]
    ]]
  ],
  tries: [
    { lv: 1, q: "Head-winds are kind and the cruise takes 5 hours instead of 7. Everything else is the same. How much fuel does one engine use? Drag the cruise handle, or calculate.", unit: 'kg', ans: Math.round(F2T.five), rel: .01,
      slips: [[Math.round(F2T.to + F2T.cl + ENG.mfCr * 5 + F2T.de), .03, `${NUM.mfCr} kg/s for 5 hours: turn hours into seconds first (× 3,600).`]],
      right: `Right. Two hours less cruise saved ${fmt(ENG.mfCr * 7200 / 1000, 1)} tonnes of fuel on one engine. That is the area you removed.`, hints: [`Only the cruise slab changes: ${NUM.mfCr} kg/s for 5 × 3,600 s.`, `${fmt(F2T.to, 1)} + 1,740 + ${fmt(F2T.cr5, 1)} + 300.`],
      how: [[`${NUM.mfCr} × 18,000 = ${fmt(F2T.cr5, 1)} kg`, 'New cruise.'], [`${fmt(F2T.to, 1)} + 1,740 + ${fmt(F2T.cr5, 1)} + 300`, 'Take-off, climb, cruise, descent.'], [`= ${fmt(F2T.five)} kg`, '']] },
    { lv: 2, q: "During a spool-up, fan speed follows N(t) = 2,600 (1 − e^(−t/1.3)) rpm. How fast is it rising at t = 0, in rpm per second?", unit: 'rpm/s', ans: 2000, rel: .01, slips: [[2600, .01, "That is the target speed, not how fast it rises. Differentiate."]],
      right: "Right. 2,000 rpm every second at first, then ever more gently.", hints: ["Use the exponential rule.", "At t = 0 the exponential is 1, so the slope is 2,600 / 1.3."],
      how: [['\\f{dN}{dt} = \\f{2,600}{1.3} e^{−t/1.3}', ''], ['\\f{dN}{dt}(0) = 2,000 rpm/s', '']] }
  ],
  deeper: [
    dp(3, 'From a lump of fluid to a fixed box', "Newton's laws are written for a lump of stuff. Engines are easier to study as a fixed box that flow passes through. Reynolds' transport theorem converts one into the other, and it is just the product rule applied to a moving boundary.", ['Anderson · *Fundamentals of Aerodynamics* · chapter 2']),
    dp(3, 'Taylor series: why small changes are simple', "Every 'exchange rate' in engine design (1% of fan efficiency is worth so much fuel) is a first derivative used this way. The error is proportional to h².", [], { eq: 'f(x + h) ≈ f(x) + h f′(x)' }),
    dp(4, 'Derivatives of whole programs', "Automatic differentiation applies the chain rule to every line of a code and returns exact derivatives of a simulation with respect to its inputs. The reverse mode is the adjoint method of tool 11.", ['Griewank & Walther · *Evaluating Derivatives* (2nd ed., SIAM, 2008)']),
    rd(1, 'Also read', ['Thompson · *Calculus Made Easy* (1910) · still the kindest start', 'Strang · *Calculus* · free from MIT', 'Kreyszig · *Advanced Engineering Mathematics* · the reference shelf'])
  ],
  quiz: [
    { q: "My fuel-flow gauge is to my fuel-used counter as…", o: [['a speedometer is to an odometer', "Right. Rate on one dial, running total on the other."], ['an odometer is to a speedometer', "Other way round: flow is the rate, like speed."], ['a clock is to a calendar', "Both of those measure time."]], a: 0, beat: 0 },
    { q: "In cruise the fuel-used line is straight and sloping up. Fuel flow is…", o: [['constant', "Right. A straight line has one slope, and slope is flow."], ['rising', "A rising flow would bend the line upwards."], ['falling', "A falling flow would bend the line downwards, flattening."], ['zero', "Zero flow would make the line flat."]], a: 0, beat: 1 },
    { q: "500 kg/s of air is sped up by 200 m/s. Thrust?", o: [['2.5 kN', "You divided. Thrust is mass flow times the change in speed."], ['100 kN', "Right. 500 × 200 = 100,000 N."], ['700 kN', "You added."], ['100 N', "Check the powers of ten: 500 × 200 = 100,000 N."]], a: 1, beat: 2 },
    { q: "Engine A burns 2.5 kg/s for 2 minutes. Engine B burns 0.5 kg/s for 12 minutes. Which burns more?", o: [['A', "Higher is not more. A burns 300 kg, B burns 360 kg. Area, not height."], ['B', "Right. 360 kg against 300 kg: area, not height."], ['the same', "Work out both areas: 300 kg and 360 kg."]], a: 1, beat: 1 },
    { lv: 3, q: "In a steady flow through a narrowing nozzle, a speck of dust…", o: [['accelerates, although no gauge reading changes', "Right. It rides into faster flow."], ['keeps a constant speed, because the flow is steady', "Steady means nothing changes at a fixed point. The speck moves to points where the flow is faster."], ['slows down', "The duct narrows, so the flow speeds up, and the speck with it."]], a: 0, beat: 3, step: 7 }
  ]
};

/* ------------------------------------------------------------------ f5 */
L.f5 = {
  hook: [
    sy(1, "Let go of an untied balloon. It doesn't push on the room behind it; it would fly just as well in space. It throws air one way and gets shoved the other. I do the same, with a tonne of air every second."),
    pr(1, { id: 'where', ww: true, q: `I make ${NUM.Fkn} kN of thrust. Where on me does that forward push actually land?`, o: ['On the nozzle at the back, where the jet leaves', 'On the turbine', 'On the compressor blades and the front of the combustor'], a: 2, act: 'f5where',
      r: ["Not the nozzle.", "The nozzle and the turbine are pushed backwards: they are drag. The forward push lands where pressure is high on surfaces that face rearwards: the compressor blades and the combustor's front wall. In the classic worked example for a turbojet in Rolls-Royce's book *The Jet Engine*, the forward pushes on compressor, diffuser and combustor add up to several times the final thrust, and the turbine and nozzle take most of it away again.", "On a big turbofan like me it is simpler: about four-fifths of the thrust is my fan blades pulling me forward like a propeller."] })
  ],
  intu: [
    sy(1, "To see what a thing feels, cut it free in your mind and draw every force on it. Engineers call the sketch a _free-body diagram_. It is the most useful drawing you will ever learn."),
    ins(1, 'f5'),
    mini(1, 'quest'),
    pr(1, { id: 'front', ww: true, q: "At idle both mounts hold me up. At full thrust, what is the front mount doing?", o: ['Holding up even more', 'Carrying almost nothing', 'Pulling me down'], a: 2, act: 'f5full',
      r: [`Pulling me down, with ${NUM.Aabs} kN: nearly twice my weight.`, `My thrust acts 1.2 m below the mounts, so it tries to tip my nose up, the same way a motorbike's front wheel lifts when the rider opens the throttle. The rear mount carries ${NUM.B} kN. This is a simplified two-mount picture (real pylons add thrust links to tame it), but the nose-up twist is real and it bends an engine's casing slightly at take-off.`] })
  ],
  eng: [
    fa(1, [[NUM.Fkn, 'kN', 'thrust at take-off'], [NUM.W1, 'kN', 'my weight']]),
    sy(1, "I push forward with more than five times my own weight."),
    sy(2, `Moving in a circle needs a force towards the centre. Each fan blade wants to fly off in a straight line; its root says no, with ${NUM.pullR} kN. Newton's first law is the reason engines have containment rings.`),
    sy(2, `At cruise I swallow ${NUM.mdotCr1} kg/s at ${NUM.V0cr1} m/s and blow it out at ${NUM.Vjcr1} m/s. Only the change counts: ${NUM.mdotCr1} × ${NUM.dVcr1} ≈ ${fmt(ENG.Fcr / 1e3)} kN.`)
  ],
  maths: [
    ['steps', 1, [
      [1, "Newton's second law, the grown-up version", '', 'F = \\f{d(m v)}{dt}', "Force is how fast momentum changes."],
      [1, 'For a steady stream', 'Take-off:', `F = ṁ (V_j − V_0) = ${NUM.mdot} × (${NUM.vj1} − 0) = ${NUM.Fkn} kN`, ''],
      [1, "Newton's third law", `I push the air back with ${NUM.Fkn} kN, so the air pushes me forward with ${NUM.Fkn} kN. Same size, opposite direction, on different bodies.`, '', ''],
      [1, 'Cut me free', "Replace the pylon by the forces it puts on me: A (front mount, vertical), B (rear mount, vertical), H (front mount, horizontal).", '', ''],
      [2, 'Nothing is accelerating, so forces balance', 'Along the axis, and vertically:', 'H = T ,   A + B = W', ''],
      [2, 'And nothing is starting to spin, so turning effects balance', "A _moment_ is force × distance from the pivot. About the front mount:", `B L = W a + T h  →  B = \\f{${NUM.W1} × 1.0 + ${NUM.Fkn} × 1.2}{2.5} = ${NUM.B1} kN`, `So A = ${NUM.W1} − ${NUM.B1} = ${NUM.A1} kN. The minus sign is the answer: A points down.`],
      [2, 'Circular motion', '', `F = m ω^2 r = ${NUM.mBlade} × 272.3^2 × ${NUM.rCg} = ${NUM.pull1} kN`, ''],
      [3, 'The full thrust equation', "If the jet leaves at a pressure above the air outside, that pressure pushes on the exit area too.", 'F = ṁ (V_j − V_0) + (p_e − p_0) A_e', '']
    ]],
    ['worked', 1, 'Mount loads at idle and at take-off', [
      [`T = 0:  B = \\f{${NUM.W1} × 1.0}{2.5} = ${NUM.B01} kN`, 'Idle: only my weight turns about the front mount.'], [`A = ${NUM.W1} − ${NUM.B01} = ${NUM.A01} kN`, `Check: A + B = ${NUM.W1} ✓ Both hold me up.`],
      [`T = ${NUM.Fkn}:  B = ${NUM.B1} kN`, 'Take-off: step 6.'], [`A = ${NUM.W1} − ${NUM.B1} = ${NUM.A1} kN`, `Check: A + B = ${NUM.W1} ✓ The front mount now pulls down.`]
    ]]
  ],
  tries: [
    { lv: 1, kind: 'stage', q: "On the stage: slide the thrust until the front mount carries no vertical load at all. What thrust is that? Then press Check.", unit: 'kN', ans: F5Z, lo: +(F5Z - 1.6).toFixed(1), hi: +(F5Z + 1.4).toFixed(1), read: () => SIM.f5.params.T,
      right: `Right. Above about ${fmt(F5Z)} kN, just under a quarter of full thrust, the front mount switches from holding me up to holding me down.`, hints: ["Watch the front mount readout and aim for zero.", "It happens a little above 70 kN."],
      how: [['A = 0 → B = W', 'The rear mount takes all my weight.'], ['T = \\f{W (L − a)}{h}', 'Moments about the front mount: T h + W a = B L.'], [`= \\f{${NUM.W1} × 1.5}{1.2} = ${fmt(F5Z, 1)} kN`, '']] },
    { lv: 1, q: `At cruise, ${NUM.mdotCr1} kg/s enters at ${NUM.V0cr1} m/s and leaves at ${NUM.Vjcr1} m/s. Thrust, in kN?`, unit: 'kN', ans: F5CR, rel: .02,
      slips: [[+(+NUM.mdotCr1 * +NUM.Vjcr1 / 1000).toFixed(1), .02, `That is the push of the jet alone. The air arrived already moving at ${NUM.V0cr1} m/s; only the change in speed counts.`]],
      right: `Right. ${fmt(F5CR)} kN: about an eighth of take-off, because at cruise the air is already rushing in.`, hints: ["Thrust = mass flow × change in speed.", `${NUM.mdotCr1} × (${NUM.Vjcr1} − ${NUM.V0cr1}).`],
      how: [[`F = ${NUM.mdotCr1} × (${NUM.Vjcr1} − ${NUM.V0cr1})`, 'Mass flow times the change in speed.'], [`= ${fmt(F5CR * 1000)} N ≈ ${fmt(F5CR, 1)} kN`, '']] }
  ],
  deeper: [
    dp(3, 'Loads when things go wrong', `A released fan blade leaves an unbalance of ${NUM.pullR} kN turning 43 times a second. The mounts, pylon and wing are sized by that case, not by thrust. A spinning rotor also resists being tilted: pitch the aircraft at 3° per second and the LP spool answers with a gyroscopic moment of J ω Ω = ${NUM.J1} × 272 × 0.052 ≈ ${fmt(ENG.J1 * 272 * .052 / 1000)} kN·m, at right angles to the pitch.`),
    dp(4, 'Energy instead of forces', "Lagrange's method writes kinetic minus potential energy and differentiates. No free-body diagrams, no internal forces. It is how rotor-dynamics models are derived.", ['Goldstein, Poole & Safko · *Classical Mechanics* (3rd ed.)']),
    dp(5, 'Where does thrust end and drag begin?', "When an engine swallows the aircraft's own boundary layer, 'thrust' and 'drag' stop being separable. Power-balance bookkeeping replaces force bookkeeping.", ['Drela · "Power balance in aerodynamic flows" · *AIAA Journal* 47 (2009)']),
    rd(1, 'Also read', ['Meriam, Kraige & Bolton · *Engineering Mechanics: Statics*', 'Mattingly · *Elements of Propulsion: Gas Turbines and Rockets* (2006) · chapter 1', 'Rolls-Royce · *The Jet Engine* (5th ed., 1986) · the chapter on thrust distribution', 'Hill & Peterson · *Mechanics and Thermodynamics of Propulsion* (2nd ed.) · chapter 5', 'Cumpsty & Heyes · *Jet Propulsion* (3rd ed., 2015)'])
  ],
  quiz: [
    { q: "A rocket works in empty space because…", o: [['it throws mass backwards, and that mass pushes it forwards', "Right. Newton's third law needs no air."], ['it pushes against the air behind it', "There is no air in space, and it still works."], ['it pushes against the launch pad', "Only for the first instant."]], a: 0, beat: 0 },
    { q: "Double the airflow and halve the speed increase. Thrust is…", o: [['the same', "Right. Thrust is the product of the two. (The slower jet also wastes less energy: that is the idea behind big fans, and tool 11.)"], ['halved', "Thrust is the product of the two: 2 × ½ = 1."], ['doubled', "Thrust is the product of the two: 2 × ½ = 1."]], a: 0, beat: 3 },
    { q: "In the two-mount picture, more thrust makes the rear mount load…", o: [['bigger', "Right. The nose-up twist grows with thrust, and the rear mount resists it."], ['smaller', "The thrust line is below the mounts, so thrust tries to tip my nose up and my tail down. The rear mount must pull up harder to stop that."], ['no different', "Thrust is off-centre, so it creates a turning effect the mounts must react."]], a: 0, beat: 1 },
    { q: "Halve the rpm. The pull on a fan blade root becomes…", o: [[`${fmt(PULL / 2e3)} kN`, "Force goes with spin squared, not spin."], [`${fmt(PULL / 4e3)} kN`, `Right. (½)² × ${NUM.pull} kN.`], [`${NUM.pull} kN`, "The pull depends strongly on spin: m ω² r."], [`${fmt(PULL / 8e3)} kN`, "One factor of two too many."]], a: 1, beat: 3, step: 7 },
    { q: "Which of these does not belong on my free-body diagram?", o: [['The force I put on the pylon', "Right. A free-body diagram shows only forces acting on the body. My push on the pylon acts on the pylon."], ['my weight', "Gravity acts on me: it belongs."], ["the air's push on me", "That is my thrust: it belongs."], ["the mounts' forces on me", "Those hold me up: they belong."]], a: 0, beat: 1 }
  ]
};

/* ------------------------------------------------------------------ f3 */
L.f3 = {
  hook: [
    sy(1, "Rain is falling straight down. You start to run, and now it hits you in the face. The rain did not change. You did. What you feel is the rain's velocity minus your own, and to subtract velocities you need arrows."),
    pr(1, { id: 'tipmach', ww: true, q: "I'm parked on the runway at full power. Air flows into me at Mach 0.5. What Mach number does the tip of my fan blade feel?", o: ['0.5', NUM.mach1, NUM.mrel1], a: 2, act: 'f3tip',
      r: [`Mach ${NUM.mrel1}: more than either.`, "The air comes in along the axis, the blade crosses it sideways, and the two combine by Pythagoras. The blade lives in its own supersonic wind while the aircraft has not moved a metre."] })
  ],
  intu: [
    sy(1, "A _vector_ is a number with a direction: an arrow. Add arrows nose to tail. Subtract by flipping one. Slide the ring and watch the blade's wind change."),
    ins(1, 'f3'),
    mini(1, 'quest'),
    sy(1, `At the hub the wind comes from ${NUM.betaHub}° off the axis. At the tip, from ${NUM.beta}°. One blade, two winds, so the blade is twisted ${fmt(BETA_TIP - BETA_HUB)}° to face both. Every fan, propeller and wind turbine is twisted for this reason.`),
    mini(2, 'matrix')
  ],
  eng: [
    sy(2, "Here is the most important sum in turbomachinery, and it is one multiplication of two arrows. The work my fan does on each kilogram of air is blade speed times how much swirl it adds."),
    eqb(2, `U Δc_θ = ${NUM.umid1} × ${NUM.dct} = ${NUM.wfan1} \\t{kJ/kg}`, `Work per kilogram at mid-span, r = ${NUM.rMid3} m, half-way between hub and tip. Δcθ is the swirl the blade adds: how much sideways speed it gives the air, like a hand flicking water off a spinning wheel.`),
    fa(2, [[NUM.pfan, 'MW', `fan power (${NUM.mdot} kg/s × ${NUM.wfan1} kJ/kg)`], [NUM.qfan, 'kN·m', 'torque in the LP shaft'], [NUM.fpr, '', 'fan pressure ratio that results']], `Pressure ratio from a ${NUM.dtfan1} K temperature rise at 90% efficiency.`)
  ],
  maths: [
    ['steps', 1, [
      [1, 'Components', "Split each arrow into an along-the-axis part and an around-the-rim part.", `c = (170, 0) ,  U = (0, ${NUM.vtip1}) m/s`, ''],
      [1, 'Subtract', '', `w = c − U = (170, −${NUM.vtip1})`, ''],
      [1, 'Size and angle', '', `|w| = \\r{170^2 + ${NUM.vtip1}^2} = ${NUM.wrel1} m/s ,  β = ${NUM.beta1}°`, `tan β = ${NUM.vtip1} / 170.`],
      [2, 'The dot product', '', 'a · b = a_x b_x + a_y b_y = |a| |b| cos θ', "It measures how much of one arrow lies along the other. Power is force dotted with velocity: only the part of a force along the motion does work."],
      [2, "Euler's work equation", "Blade force around the rim, times blade speed:", 'w_s = U Δc_θ', ''],
      [2, 'The cross product', "It measures turning effect. For the whole fan,", `τ = r × F ,   \\t{torque} = \\f{P}{ω} = \\f{${NUM.pfan1} MW}{272.3} = ${NUM.qfan} kN·m`, ''],
      [2, 'A rotation as a matrix', '', 'R(φ) = \\m{cos φ, −sin φ; sin φ, cos φ}', "Multiply a vector by R to see it from axes turned by φ. This is how we move between the engine's view and the blade's view."],
      [3, 'Eigenvalues', "Found from det(A − λI) = 0.", 'A v = λ v', "For two identical blades joined through a disc, stiffness matrix k [[2, −1], [−1, 2]]: λ = k with v = (1, 1), both swinging together; λ = 3k with v = (1, −1), swinging against each other. Two modes, frequencies in the ratio 1 : √3."],
      [4, 'Any matrix is rotate, stretch, rotate', 'The singular value decomposition:', 'A = U Σ V^T', "Least-squares fitting, data compression and reduced-order flow models all stand on this."]
    ]],
    ['worked', 1, 'The triangle at mid-span', [
      [`U = 272.3 × ${NUM.rMid3} = ${NUM.umid1} m/s`, ''], [`|w| = \\r{170^2 + ${NUM.umid1}^2} = ${fmt(Math.hypot(170, UMID), 1)} m/s`, ''], [`β = atan(${NUM.umid1}/170) = ${fmt(Math.atan2(UMID, 170) / DEG, 1)}°`, ''], [`\\t{relative Mach} = ${fmt(Math.hypot(170, UMID), 1)}/340.3 = ${fmt(Math.hypot(170, UMID) / ENG.a0, 2)}`, 'Still subsonic, half-way up the blade.']
    ]]
  ],
  tries: [
    { lv: 1, q: `Find the angle of the wind at the hub (r = ${NUM.rHub3} m), measured from the axis. Use the ring, or calculate.`, unit: '°', ans: +NUM.betaHub1, abs: 1,
      slips: [[+(90 - NUM.betaHub1).toFixed(1), .01, "That is measured from the plane of the fan. We measure from the axis."], [+BETA_TIP.toFixed(1), .01, "That is the tip."]],
      right: `Right. ${NUM.betaHub1}°: the hub's wind comes in much more head-on.`, hints: [`At the hub, U = 272.3 × ${NUM.rHub3} = ${NUM.uhub1} m/s.`, `β = atan(${NUM.uhub1} / 170).`],
      how: [[`U = 272.3 × ${NUM.rHub3} = ${NUM.uhub1} m/s`, ''], [`β = atan(${NUM.uhub1}/170) = ${NUM.betaHub1}°`, '']] },
    { lv: 1, q: "So how many degrees must the blade twist between hub and tip?", unit: '°', ans: +(BETA_TIP.toFixed(1) - NUM.betaHub1).toFixed(1), abs: 1.5, slips: [[+(+BETA_TIP.toFixed(1) + +NUM.betaHub1).toFixed(1), .01, "You added the angles. Twist is the difference between tip and hub."]],
      right: `Right. About ${fmt(BETA_TIP - BETA_HUB)}° of twist, from the velocity triangles alone.`, hints: ["Tip angle minus hub angle.", `${NUM.beta1}° − ${NUM.betaHub1}°.`], how: [[`${NUM.beta1}° − ${NUM.betaHub1}° = ${fmt(BETA_TIP.toFixed(1) - NUM.betaHub1, 1)}°`, '']] },
    { lv: 3, q: "The matrix [[2, 1], [1, 2]] has an eigenvalue 3. What is the other?", unit: '', ans: 1, abs: .01, slips: [[-3, .01, "Eigenvalues are not negatives of each other. Use the diagonal."]],
      right: "Right. The diagonal sum is 4, so 3 + λ = 4.", hints: ["The eigenvalues of a 2 × 2 matrix add up to the sum of its diagonal.", "2 + 2 = 4, and one of them is 3."], how: [['λ_1 + λ_2 = 2 + 2 = 4 → λ_2 = 1', '']] }
  ],
  deeper: [
    dp(3, 'A million equations at once', "A flow simulation is one giant A x = b with 10⁸ unknowns. Nobody inverts A. Tool 10 shows what is done instead."),
    dp(4, 'Why bladed discs vibrate in travelling waves', "A perfectly repeating ring of N blades gives a _circulant_ matrix, and every circulant matrix has the same eigenvectors: the discrete Fourier modes. That is why engineers count 'nodal diameters'.", ['Strang · *Introduction to Linear Algebra* (5th ed.), and his MIT 18.06 lectures']),
    dp(5, 'When eigenvalues mislead', "For matrices whose eigenvectors are far from perpendicular, every eigenvalue can say 'stable' while a disturbance first grows a hundredfold. This is one route by which smooth flow on a blade turns turbulent.", ['Trefethen, Trefethen, Reddy & Driscoll · "Hydrodynamic stability without eigenvalues" · *Science* 261 (1993)', 'Trefethen & Bau · *Numerical Linear Algebra* (1997)']),
    rd(2, 'Also read', ['Dixon & Hall · *Fluid Mechanics and Thermodynamics of Turbomachinery* (7th ed.) · the chapters on velocity triangles'])
  ],
  quiz: [
    { q: "Rain falls straight down at 8 m/s. You cycle at 6 m/s. How fast does the rain hit you?", o: [['10 m/s', "Right. √(8² + 6²) = 10."], ['14', "Arrows at right angles add by Pythagoras, not by simple addition."], ['2', "Subtracting the sizes only works for arrows along one line."], ['8', "Your own motion adds a sideways part."]], a: 0, beat: 0 },
    { q: "Why are fan blades twisted?", o: [["Blade speed grows with radius but the incoming air speed doesn't, so the wind direction changes along the blade", "Right. Twist follows the velocity triangle."], ['To make them stiffer', "Twist follows the velocity triangle. Stiffness and weight are handled other ways."], ['To reduce weight', "Twist follows the velocity triangle. Stiffness and weight are handled other ways."]], a: 0, beat: 1 },
    { q: "Same rpm, same added swirl, twice the radius. Work per kilogram is…", o: [['doubled', "Right. U doubles; work is U × Δc_θ."], ['the same', "U doubles; work is U × Δc_θ."], ['four times', "U doubles once; work is U × Δc_θ, not U²."]], a: 0, beat: 2 },
    { lv: 3, q: "An eigenvector of a matrix is a direction the matrix…", o: [['only stretches', "Right. It stays on its own line."], ['turns by 90°', "That would be a rotation, which has no real eigenvectors."], ['always shrinks to zero', "Only if its eigenvalue is zero."]], a: 0, beat: 1 },
    { lv: 3, q: "A system's matrix has eigenvalues that are a complex pair. The system…", o: [['oscillates', "Right. Complex eigenvalues are rotation in disguise."], ['cannot exist', "Complex eigenvalues are rotation in disguise."], ['stays perfectly still', "Complex eigenvalues are rotation in disguise."]], a: 0, beat: 1 }
  ]
};

/* ------------------------------------------------------------------ f4 */
L.f4 = {
  hook: [
    pr(1, { id: 'tea', ww: true, q: "You pour tea at 90 °C and will drink it in ten minutes. You want it as hot as possible. When do you add the cold milk?", o: ['Now', 'Just before drinking', 'It makes no difference'], a: 0, act: 'f4tea', chart: 'tea',
      r: ["Now.", "A hotter cup loses heat faster. Cool it early and it leaks less for the whole ten minutes: milk now ends at 56.7 °C, milk later at 56.1 °C."] }),
    sy(1, "How fast it changes depends on where it is now. That one sentence is a _differential equation_, and I obey dozens of them.")
  ],
  intu: [
    sy(1, "Slam my thrust lever forward. My fuel flow can jump in a fraction of a second. My fan and its shaft, about a tonne of spinning metal, cannot. It chases the target. On the last stretch it slows more and more as the gap closes: that is the curve on the chart. In a real slam I start slower than the curve, because my fuel computer holds the fuel back."),
    ins(1, 'f4'),
    mini(1, 'quest'),
    pr(1, { id: 'eighty', ww: true, q: "When my fan reaches 80% of its take-off speed, how much of my take-off thrust do I have?", o: ['About 80%', 'About 60%', 'About 40%'], a: 1, act: 'f4eighty',
      r: ["About 60%: 59%.", "Near full speed my thrust climbs roughly with fan speed to the power 2.4, so most of it arrives in the last stretch. This is why crews keep engines spooled up on the approach: from low idle, the first seconds of a go-around give almost nothing."] })
  ],
  eng: [
    fa(1, [['5', 's', 'the longest an engine may take from flight idle to 95% of take-off thrust (certification rules: 14 CFR 33.73, EASA CS-E 745)']]),
    sy(2, "The same lazy curve is everywhere in me. A thermocouple reads late because its bead must warm up. A turbine disc takes minutes to heat through, so my tip clearances keep changing long after take-off. Different time constants, one equation."),
    sy(2, `What sets my τ? Spare torque and inertia. To speed the fan up by 500 rpm every second needs ${NUM.J1} kg·m² × 52.4 rad/s² = ${fmt(ENG.J1 * 500 * 2 * PI / 60 / 1000, 1)} kN·m of torque over and above the ${NUM.qfan} kN·m it takes just to keep turning.`),
    sy(2, "A real engine is not exactly first order: the controller holds fuel back so the compressor does not stall. So a full slam starts slower than this curve and takes longer. The curve fits the last stretch, and gives the shortest time you could hope for with this time constant.", { small: true })
  ],
  maths: [
    ['steps', 1, [
      [1, 'Write the sentence as an equation', "Rate of change is proportional to the gap.", '\\f{dN}{dt} = \\f{N_{target} − N}{τ}', ''],
      [1, 'Meet τ', "It has units of seconds. It is how long the journey would take if the starting pace were kept up.", '', ''],
      [2, 'Solve it', "We need a function whose slope is a copy of itself: the exponential.", 'N(t) = N_t + (N_0 − N_t) e^{−t/τ}', "Differentiate it and you get back step 1. Try."],
      [2, 'The 63, 86, 95 rule', '', '1 − e^{−1} = 0.632 ,  1 − e^{−2} = 0.865 ,  1 − e^{−3} = 0.950', "One τ: about two-thirds of the way. Three τ: as good as there. Never exactly there."],
      [2, 'Where it came from', '', 'J \\f{dω}{dt} = Q_{turbine} − Q_{compressor}', "Newton's second law for rotation: inertia times angular acceleration equals spare torque."],
      [2, 'Second order', "Add a spring and the system can overshoot and ring.", 'm ẍ + c ẋ + k x = F(t)', "Natural frequency ω_n = √(k/m); damping ratio ζ = c / (2√(km)). Tool 6 lives here."],
      [3, 'Many equations at once', 'Solutions are e^(λt), with λ the eigenvalues of A.', 'ẋ = A x', "Stable if every λ has a negative real part. Complex λ: it oscillates on the way."],
      [3, 'When there is no formula', "My real torque curves are tables, not algebra. Then we step forward in small time steps: tool 10.", '', '']
    ]],
    ['worked', 1, 'Could τ = 1.3 s meet the 5-second rule?', [
      ['N = 0.95^{1/2.4} = 97.9%', 'Fan speed needed for 95% thrust.'], ['\\f{100 − 97.89}{100 − 25} = 0.0282', 'Gap left.'], ['t = −τ ln(0.0282)', 'The gap shrinks as e to the power −t/τ. Undo the exponential with a natural log.'], ['= 1.3 × 3.57 = 4.64 s', 'Yes, on the simple curve. The fuel limit at the start adds time, so a real engine holds a higher idle on the approach.']
    ]]
  ],
  tries: [
    { lv: 1, kind: 'stage', q: "On the stage: on this simple curve, find the slowest time constant that still meets the 5-second rule. Set τ, press Play, then Check.", unit: 's', ans: 1.40, lo: 1.36, hi: 1.42, read: () => SIM.f4.params.tau,
      right: "Right. Anything lazier than about 1.4 seconds misses the rule, even with no fuel limit in the way.", hints: ["Watch the 'time to 95% thrust' readout.", "It must read 5.00 s or just under."],
      how: [['t_{95} = 3.57 τ ≤ 5 s → τ ≤ 1.40 s', '']] },
    { lv: 2, q: "Tea at 90 °C in a 20 °C room, time constant 20 minutes. Its temperature after 20 minutes?", unit: '°C', ans: 45.8, abs: .5,
      slips: [[55, .01, "It does not lose half the gap in one time constant. It loses 63% of it."]],
      right: "Right. One time constant: 63% of the 70-degree gap gone.", hints: ["The gap to the room starts at 70 °C.", "After one τ the gap is 70 × e⁻¹ = 25.8 °C."],
      how: [['T = 20 + 70 e^{−1} = 45.8 °C', '70 × e⁻¹ = 25.8 °C of the gap is left after one τ.']] }
  ],
  deeper: [
    dp(3, 'Stiff systems', "Inside me, chemistry settles in microseconds and discs warm over minutes. An equation with both is called stiff, and simple time-stepping needs absurdly small steps. Implicit methods fix that.", ['Hairer & Wanner · *Solving Ordinary Differential Equations II* (2nd ed., 1996)']),
    dp(4, 'Surge is a limit cycle', "A compressor and the volume behind it form a non-linear oscillator. Below a critical value of one parameter, B, a disturbance becomes rotating stall; above it, the whole flow reverses and refills, over and over.", ['Greitzer · "Surge and rotating stall in axial flow compressors" · *J. Eng. Power* 98 (1976)', 'Moore & Greitzer · "A theory of post-stall transients in axial compression systems" · *J. Eng. Gas Turbines Power* 108 (1986)', 'Strogatz · *Nonlinear Dynamics and Chaos*']),
    dp(5, 'Equations with a memory', "A flame answers a pressure wave after a delay. Delay differential equations have infinitely many eigenvalues, and they are why combustors can 'sing' themselves to destruction. Predicting that reliably is open research."),
    rd(2, 'Also read', ['Boyce & DiPrima · *Elementary Differential Equations and Boundary Value Problems*', 'Walsh & Fletcher · *Gas Turbine Performance* (2nd ed., 2004) · the chapter on transients'])
  ],
  quiz: [
    { q: "After one time constant, a first-order system has covered…", o: [['50%', "That would be a half-life, which is 0.69 τ."], ['63%', "Right. 1 − e⁻¹."], ['95%', "That takes three time constants."], ['100%', "It never quite arrives."]], a: 1, beat: 3, step: 4 },
    { q: "When is a cup of tea cooling fastest?", o: [['Right after pouring', "Right. The rate follows the gap to room temperature, and the gap is biggest at the start."], ['at the end', "The rate follows the gap to room temperature, and the gap is biggest at the start."], ['at a steady rate throughout', "The rate follows the gap, and the gap shrinks."]], a: 0, beat: 0 },
    { q: "Halve τ. The time to reach 95% is…", o: [['halved', "Right. Every time in the solution is measured in units of τ."], ['unchanged', "Every time in the solution is measured in units of τ."], ['quartered', "Time scales with τ, not τ²."]], a: 0, beat: 1 },
    { q: "At 80% of take-off fan speed I make about…", o: [['80%', "Thrust is not proportional to speed: near full speed it goes roughly with speed to the power 2.4."], ['59%', "Right. 0.8^2.4 = 0.59."], ['41%', "That would be speed to the fourth power. It is roughly the power 2.4."]], a: 1, beat: 1 },
    { lv: 3, q: "ẋ = A x settles down if every eigenvalue of A…", o: [['has a negative real part', "Right. Each mode then decays like e^(λt)."], ['is a real number', "Real but positive would grow without limit."], ['is smaller than 1', "That is the test for a step-by-step map, not for a continuous system."]], a: 0, beat: 3, step: 7 }
  ]
};

/* ------------------------------------------------------------------ f6 */
L.f6 = {
  hook: [
    sy(1, "Push a child on a swing with one finger. Push at any old time and nothing much happens. Push once per swing, in step, and soon they are flying. You added almost no force. You added rhythm."),
    sy(1, "My blades are swings. Every strut, vane and gust they pass gives them a small push. If the pushes arrive at the blade's own rhythm, small becomes deadly."),
    pr(1, { id: 'swing', q: "One finger, pushing once per swing for a minute. Compared with a single hard shove, the swing ends up…", o: ['Much lower', 'About the same', 'Much higher'], a: 2, act: 'f6swing',
      r: ["Much higher.", "Every push in step adds a little energy and almost none is lost. The height keeps building until friction eats energy as fast as you add it. That balance, not the size of the push, sets the height."] })
  ],
  intu: [
    sy(1, "Your turn to be the gust. Drag the push rhythm slowly up towards 1, where each push lands exactly in step with my blade's own sway, and watch the tip on the stage. Then keep going, past it."),
    ins(1, 'f6a'),
    sy(1, "Did you see the spike? A bare titanium blade barely damps itself: ζ is about 0.002, so at resonance every push is multiplied by 250. A 100 N flutter of air acts like 25 kN, roughly the weight of two small cars hanging off one blade."),
    pr(1, { id: 'washer', ww: true, q: "A washing machine shudders as it speeds up through one particular speed. If we keep spinning a slightly unbalanced rotor faster and faster, well past that speed, its shaking will…", o: ['Keep getting worse', 'Settle to a small, steady wobble', 'Stay the same as at the bad speed'], a: 1, act: 'f6wash',
      r: ["Settle.", "Far above resonance the rotor stops fighting and simply spins around its own centre of mass. Faster is calmer. Many of my shafts are designed to run above their first critical speed, passing through it quickly with oil-film dampers to help."] }),
    sy(2, "One rhythm is the easy case. I spin at every speed from idle to take-off, and every push speeds up with me. The Campbell diagram puts all of it on one page: drag the fan speed and look for the rings where my blade's note meets a rhythm of pushes."),
    ins(2, 'f6b'),
    sy(2, "Notice the blade's line curves upwards. Spinning pulls the blade taut, like tightening a guitar string, and its note rises from 60 Hz at rest to 80 Hz at take-off. With enough stiffening, the once-per-turn line can never catch it.", { ww: true })
  ],
  eng: [
    fa(2, [['43', 'turns/s', 'my fan at take-off'], [fmt(ENG.nFan * ENG.N1 / 60), 'Hz', `blades passing a fixed point (${NUM.nFan} × 43.3)`], ['250×', '', 'amplification of a bare titanium blade at resonance']]),
    sy(2, "'Engine order k' means k pushes per turn: one from a cross-wind, a handful from struts, dozens from vanes. Designers plot every blade's notes against every order, and make sure no strong crossing sits where I spend my time. The picture is called a Campbell diagram, after Wilfred Campbell, who drew the first in 1924."),
    sy(2, `The LP spool at take-off stores about ${fmt(ELP / 1e6)} MJ, the energy of a 1.5-tonne car at ${fmt(Math.round(Math.sqrt(2 * ELP / 1500) * 3.6 / 10) * 10)} km/h. That is why spinning things are treated with respect.`)
  ],
  maths: [
    ['steps', 1, [
      [1, 'A spring pulls back in proportion to stretch', '', 'm ẍ = −k x', ''],
      [2, 'Its solution is a sine wave', '', 'ω_n = \\r{\\f{k}{m}} ,  f_n = \\f{ω_n}{2π}', "Stiffer: higher note. Heavier: lower note."],
      [2, 'A shortcut you can use at home', "δ is how far the thing sags under its own load.", 'f_n = \\f{1}{2π} \\r{\\f{g}{δ}}', "Sag of 6 cm: 2.0 Hz. No stiffness or mass needed."],
      [2, 'Add damping and a rhythmic push', '', 'm ẍ + c ẋ + k x = F_0 sin ωt ,  ζ = \\f{c}{2\\r{k m}}', ''],
      [2, 'The steady answer', "With r = ω/ω_n:", 'M = \\f{1}{\\r{(1 − r^2)^2 + (2ζr)^2}}', "At r = 1 the first bracket vanishes and only damping is left: M = 1/(2ζ)."],
      [2, 'Timing', "Below resonance the mass moves with the push. At resonance it lags a quarter of a cycle. Far above, it moves opposite, and less than a slow push would move it.", '', ''],
      [3, 'A spinning blade', "Ω in turns per second, S about 1 to 2 for first bending. Pushes arrive at f = kΩ. They meet at Ω = f₀ / √(k² − S).", 'f^2 = f_0^2 + S Ω^2', ''],
      [3, 'A clamped strip', "A ruler, or a blade as a first guess: thickness t, overhang L.", 'f_1 = 0.162 \\f{t}{L^2} \\r{\\f{E}{ρ}}', "Note what is missing: the width."],
      [3, 'Spinning bodies', '', 'Q = J α ,  KE = ½ J ω^2 = ½ × 300 × 272.3^2 = 11.1 MJ', '']
    ]],
    ['worked', 1, 'Is the 2 EO crossing a problem?', [
      ['Ω = \\f{60}{\\r{4 − 1.5}} = 37.9 turns/s = 2,277 rpm', 'Inside the running range, close to climb power. It must be moved or damped.'],
      ['f_0 > 43.3 × \\r{2.5} = 68.5 Hz', 'To push it above 2,600 rpm.']
    ]]
  ],
  tries: [
    { lv: 2, kind: 'stage', q: "On the Campbell diagram: raise the blade's at-rest frequency until the 2-per-turn crossing leaves my running range. Then press Check.", unit: 'Hz', ans: 68.5, lo: 68.5, hi: 72, read: () => SIM.f6.params.f0,
      right: "Right. A stiffer blade moves the crossing above take-off speed. Check what it did to the 3-per-turn crossing, though: solving one resonance can create another. That is real blade design.", hints: ["The crossing must move above 2,600 rpm.", "You need f₀ above about 68.5 Hz, without going too far."],
      how: [['f_0 > 43.3 × \\r{4 − 1.5} = 68.5 Hz', '']] },
    { lv: 2, q: "With ζ = 0.002, a 100 N push at resonance acts like a steady force of how many kN?", unit: 'kN', ans: 25, rel: .02, slips: [[25000, .01, "That is in newtons. The question asks for kN."], [.2, .02, "You multiplied by 2ζ. At resonance the push is divided by 2ζ."]],
      right: "Right. 250 times bigger: 25 kN from a puff.", hints: ["At resonance, M = 1/(2ζ).", "1/(2 × 0.002) = 250."], how: [['M = \\f{1}{2 × 0.002} = 250 → 100 N × 250 = 25 kN', '']] },
    { lv: 3, q: "A steel rule 1.0 mm thick overhangs a desk by 250 mm (E = 200 GPa, ρ = 7,850 kg/m³). Its first natural frequency?", unit: 'Hz', ans: 13.0, rel: .05, slips: [[52.2, .03, "Check L²: 0.25² = 0.0625, and the overhang must be in metres."]],
      right: "Right. About 13 Hz. Now go and measure it: experiment 1 in the lab.", hints: ["Use step 8 with t = 0.001 m and L = 0.25 m.", "√(E/ρ) = 5,048 m/s; t/L² = 0.016 per metre."],
      how: [['f_1 = 0.162 × \\f{0.001}{0.25^2} × \\r{\\f{200 × 10^9}{7,850}} = 13.0 Hz', '']] }
  ],
  deeper: [
    dp(3, 'Many masses, many modes', "A real blade has a family of shapes: first bend, first twist, second bend. Each is an eigenvector of the stiffness and mass matrices, each has its own line on the Campbell diagram.", ['Thomson & Dahleh · *Theory of Vibration with Applications* (5th ed.)', 'Ewins · *Modal Testing* (2nd ed., 2000)']),
    dp(4, 'Rotordynamics', "A flexible shaft with a disc (the Jeffcott rotor) whirls. Gyroscopic effects split each critical speed into a forward and a backward branch.", ['Jeffcott · "The lateral vibration of loaded shafts in the neighbourhood of a whirling speed" · *Phil. Mag.* 37 (1919)', 'Childs · *Turbomachinery Rotordynamics* (1993)']),
    dp(4, 'Flutter: vibration that feeds itself', "No engine order needed. If the air does positive work on a moving blade each cycle, the damping is negative and the motion grows until something gives."),
    dp(5, 'Mistuning', `No two blades are identical. Tiny differences can trap vibration energy in a few blades; a classical bound says the worst blade can see up to (1 + √N)/2 times the tuned amplitude, ${fmt((1 + Math.sqrt(ENG.nFan)) / 2, 1)} times for my ${NUM.nFan}. Predicting and exploiting this is active research.`, ['Whitehead · "Effect of mistuning on the vibration of turbomachine blades induced by wakes" · *J. Mech. Eng. Sci.* 8 (1966)', 'Castanier & Pierre · "Modeling and analysis of mistuned bladed disk vibration" · *J. Propulsion and Power* 22 (2006)']),
    rd(2, 'Also read', ['Den Hartog · *Mechanical Vibrations* (1956)', 'Campbell · "The protection of steam-turbine disk wheels from axial vibration" · *Trans. ASME* 46 (1924)'])
  ],
  quiz: [
    { q: "Resonance happens when…", o: [["the pushes arrive at the object's own natural frequency", "Right. Rhythm, not force."], ['the force is at its largest', "A small push in rhythm beats a big push out of it."], ['there is a lot of damping', "Damping is what limits resonance."]], a: 0, beat: 0 },
    { q: "Make the mass on a spring four times heavier. Its natural frequency…", o: [['halves', "Right. √(1/4) = ½."], ['quarters', "Frequency goes with the square root of 1/mass."], ['doubles', "Heavier means a lower note."]], a: 0, beat: 3, step: 2 },
    { q: "Less damping makes the resonance peak…", o: [['taller and sharper', "Right. Peak height is 1/(2ζ)."], ['lower', "Damping is what holds the peak down; less of it lets it grow."], ['move to a much higher frequency', "Damping barely moves the peak; it sets its height."]], a: 0, beat: 1 },
    { q: "Far above resonance, a pushed mass moves…", o: [['opposite to the push, and only a little', "Right. This is why a washing machine calms down at full spin."], ['more and more', "Above resonance the response falls away."], ['exactly with the push', "That is the slow-push regime, below resonance."]], a: 0, beat: 1 },
    { lv: 3, q: "A blade rings at 60 Hz at rest; S = 1.5. At 2,600 rpm (43.3 turns/s) it rings at about…", o: [['60', "Spinning stiffens the blade and raises its note."], ['80', "Right. √(60² + 1.5 × 43.3²) = 80 Hz."], ['103 Hz', "Frequencies add as squares: √(60² + 1.5 × 43.3²)."]], a: 1, beat: 3, step: 7 }
  ]
};

/* ------------------------------------------------------------------ f7 */
L.f7 = {
  hook: [
    pr(1, { id: 'wald', ww: true, q: "1943. Bombers come back from missions full of bullet holes: wings and fuselage riddled, engines almost untouched. You can add armour to one area. Where?", o: ['Wings and fuselage, where the holes are', 'The engines', 'Evenly, everywhere'], a: 1, act: 'f7wald', chart: 'plane',
      r: ["The engines.", "You were only shown the aircraft that survived. A hole in a wing is survivable; a hole in an engine was not, so those aircraft are missing from the data. The statistician Abraham Wald spotted it. In statistics, always ask what you are not seeing."] }),
    sy(1, "I cannot tell you the day I will fail. Nobody can. But a thousand of us together are surprisingly predictable, and that is enough to keep flying safe.")
  ],
  intu: [
    ins(1, 'f7'),
    sy(1, "Three kinds of trouble, one formula. β below 1: failures come early, then ease off, like a new gadget that either dies in a week or lasts for years. β equal to 1: pure bad luck, no memory. β above 1: parts wear out, and failures bunch around a typical life. On the Weibull plot each is simply a straight line with a different slope."),
    pr(1, { id: 'bayes', ww: true, q: "A vibration monitor catches 99% of real bearing faults. It false-alarms on only 1% of healthy engines. One engine in a thousand has the fault. An alarm sounds. How likely is it that this engine really has the fault?", o: ['99%', 'About 50%', 'About 9%'], a: 2, act: 'f7bayes', chart: 'grid',
      r: ["About 9%.", "Out of 1,000 engines the monitor flags the 1 real fault and about 10 healthy ones. Eleven alarms, one real. When the thing you are hunting is rare, most alarms are false, however good the test. That is why engine health monitoring trusts trends and second opinions, not single alarms."] })
  ],
  eng: [
    sy(2, "My discs are life-limited parts. Each type is retired at a fixed number of flights, chosen so that only about one disc in a thousand would have started a small crack by then. The other 999 are thrown away healthy. That is the price of not knowing which one."),
    fa(2, [['1 to 2', '', 'in-flight shutdowns per million flight hours of a modern engine (about)'], ['under 1 in 10', '', 'chance a pilot sees one in a 20,000-hour career on twins']]),
    sy(2, "Statistics also decides what 'strong' means. No two forgings are equal, so designers use a strength that 99% of parts exceed (the A-basis value, stated with 95% confidence), not the average.")
  ],
  maths: [
    ['steps', 1, [
      [1, 'Probability is a long-run fraction', "From 0 (never) to 1 (always).", '', ''],
      [1, 'Two numbers describe a pile of data', "The _mean_ (its centre) and the _standard deviation_ σ (its spread).", '', ''],
      [2, 'The bell curve', "About 68% of values lie within one σ of the mean, 95% within two, 99.7% within three. A 'minus three sigma' strength is one that roughly 999 parts in 1,000 beat.", '', ''],
      [2, 'Life data', "F(t) is the fraction failed by age t.", 'F(t) = 1 − e^{−(t/η)^β}', "η sets the scale, β the character."],
      [2, 'Turn it round to get a life', '', 't_p = η (−ln(1 − p))^{1/β} ,  B_{10} = 20,000 × 0.1054^{1/3} = 9,446', 'In flights.'],
      [2, 'Make it a straight line', '', 'ln(−ln(1 − F)) = β ln t − β ln η', "Plot the left side against ln t. Slope β. This is why the Weibull plot has those odd axes."],
      [2, "Turning a test result round (Bayes' rule)", '', 'P(\\t{fault} | \\t{alarm}) = \\f{0.99 × 0.001}{0.99 × 0.001 + 0.01 × 0.999} = 0.090', ''],
      [3, 'Fitting a line through noisy points', "Least squares picks the line that makes the squared misses as small as possible. Then it tells you how unsure the slope is. Exhaust-temperature margin falling 4 °C per 1,000 flights from 40 °C says 'workshop at about 10,000 flights', give or take what the scatter allows.", '', ''],
      [3, 'Independent errors add as squares', '', 'σ_{total} = \\r{σ_1^2 + σ_2^2 + …}', ''],
      [4, 'Engines still flying are data too', "An engine at 12,000 flights with no failure tells you its life exceeds 12,000. Maximum-likelihood fitting uses these 'suspensions' properly; ignoring them is Wald's mistake in reverse.", '', '']
    ]],
    ['worked', 1, 'Two lives from one curve (β = 3, η = 20,000)', [
      ['B_{10} = 20,000 × 0.10536^{1/3} = 20,000 × 0.4723 = 9,446', 'Flights.'],
      ['t_{0.001} = 20,000 × 0.0010005^{1/3} = 20,000 × 0.1000 = 2,000', 'Ten percent fail by 9,400 flights, but to keep the risk at one in a thousand you must retire the part at 2,000. Safety is expensive.']
    ]]
  ],
  tries: [
    { lv: 2, q: "For the wear-out fleet (β = 3, η = 20,000), by what age have 1% failed?", unit: 'flights', ans: 4316, rel: .02, slips: [[200, .05, "That forgot the cube root: (0.01005)^(1/3) = 0.2158."]],
      right: "Right. About 4,300 flights.", hints: ["Use step 5 with p = 0.01.", "−ln(0.99) = 0.01005; take its cube root."], how: [['t = 20,000 × 0.01005^{1/3} = 20,000 × 0.2158 = 4,316', '']] },
    { lv: 2, q: "Same monitor, but now one engine in a hundred has the fault. An alarm sounds. Chance it is real, in %?", unit: '%', ans: 50, lo: 49, hi: 51, slips: [[99, .01, "That is the chance the monitor catches a real fault, turned the wrong way round."]],
      right: "Right. Ten times more common, and an alarm is now a coin-flip instead of a 1-in-11 shot. The test did not change. The base rate did.", hints: ["Out of 1,000 engines, 10 have the fault. How many alarms are real, and how many false?", "About 10 real alarms and about 10 false ones."],
      how: [['\\f{0.99 × 0.01}{0.99 × 0.01 + 0.01 × 0.99} = 0.50', '']] },
    { lv: 1, kind: 'choice', q: "On the stage: set β = 0.5 and watch the first 1,000 flights. Then β = 3. Which fleet loses engines sooner?", o: ['β = 0.5', 'β = 3'], ans: 0,
      right: "Right. Teething troubles strike early: a fifth of the β = 0.5 fleet is gone by 1,000 flights, and almost none of the wear-out fleet.", hints: ["Use the chips, then scrub the age to 1,000.", "Count the dimmed engines in each case."] }
  ],
  deeper: [
    dp(3, 'The MTBF trap', "With random failures (β = 1), 63% of engines have failed by the 'mean time between failures'. The mean is not 'when most fail'; it is dragged out by a few very long lives."),
    dp(4, 'Monte Carlo', "When the sums are too hard, roll dice: sample the inputs, run the model, repeat ten thousand times. The catch: error falls only as 1/√N, so one more digit costs a hundred times more runs."),
    dp(4, 'Censored data and maximum likelihood', "Real fleets are mostly engines that have not failed yet. Likelihood methods use them properly.", ['Abernethy · *The New Weibull Handbook* (5th ed.)', 'Meeker & Escobar · *Statistical Methods for Reliability Data* (1998)']),
    dp(5, 'One in a billion', "Certification asks that hazardous engine failures be rarer than about one per ten million engine flight hours, and catastrophic aircraft events about one per billion. Nobody can test to that. After a titanium disc with a hidden melt defect burst in 1989 (United 232), the industry adopted probabilistic damage tolerance: fracture mechanics plus statistics of rare defects (FAA AC 33.14-1). Estimating such tiny probabilities efficiently is live research, as is predicting remaining life from sensor data.", ['Saxena, Goebel, Simon & Eklund · "Damage propagation modeling for aircraft engine run-to-failure simulation" · *Int. Conf. on Prognostics and Health Management* (2008) · the C-MAPSS data set']),
    rd(2, 'Also read', ['Montgomery & Runger · *Applied Statistics and Probability for Engineers*', 'Weibull · "A statistical distribution function of wide applicability" · *J. Appl. Mech.* 18 (1951)', 'Mangel & Samaniego · "Abraham Wald\'s work on aircraft survivability" · *J. Am. Stat. Assoc.* 79 (1984)'])
  ],
  quiz: [
    { q: "An engine type has random failures and a mean time between failures of 30,000 hours. What fraction have failed by 30,000 hours?", o: [['10%', "Far too few: by the mean, most have failed."], ['50%', "That would be the median. For random failures the mean sits later than the median."], ['63%', "Right. 1 − e⁻¹."]], a: 2, beat: 5 },
    { q: "On a Weibull plot the points fall on a line with slope 0.6. These failures are mostly…", o: [['early-life teething troubles', "Right. β below 1."], ['wear-out', "Wear-out gives slopes above 1."], ['exactly on schedule', "A very steep slope would mean that."]], a: 0, beat: 1 },
    { q: "The fault becomes rarer; the monitor stays the same. The chance that an alarm is real…", o: [['falls', "Right. False alarms from the healthy majority swamp the few real ones."], ['rises', "Rarer faults mean fewer real alarms among the false ones."], ['stays the same', "The base rate matters as much as the test."]], a: 0, beat: 1 },
    { q: "A data set of removed engines shows almost none with compressor damage. The safest reading is…", o: [['ask which engines never made it into the data, and why', "Right. Wald's question."], ['compressors never get damaged', "Maybe the damaged ones never came back to the shop."], ['the sample is large, so it must be right', "Size does not fix a biased sample."]], a: 0, beat: 0 },
    { lv: 3, q: "On a 10-hour flight each engine has a 2 in 100,000 chance of shutting down. If the two were truly independent, the chance of losing both is…", o: [['4 in 100,000', "Independent chances multiply: (2 × 10⁻⁵)². In real life the bigger risk is a shared cause, such as fuel, birds or volcanic ash, which is why independence is argued so carefully."], ['4 in 10 billion', "Right. Independent chances multiply: (2 × 10⁻⁵)². In real life the bigger risk is a shared cause, such as fuel, birds or volcanic ash, which is why independence is argued so carefully."], ['2 in 100,000', "Independent chances multiply: (2 × 10⁻⁵)². In real life the bigger risk is a shared cause, such as fuel, birds or volcanic ash, which is why independence is argued so carefully."]], a: 1, beat: 3 }
  ]
};
