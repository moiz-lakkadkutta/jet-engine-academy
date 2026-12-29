/* ================================================================
   22 meta content: find-it tasks, breaths, tool cards, glossary, sources,
   everyday hooks, lab, capstone
   ================================================================ */
/* §6.10 find it on me: [prompt, right parts, hint for a wrong tap] */
const FIND = {
  f1: ["Tap the place on my fan that moves fastest.", ['fantip'], "That turns just as often, but on a smaller circle."],
  f2: ["Tap the part whose reading is a total, not a rate.", ['tank'], "That carries a rate: kilograms per second. Where does the total sit?"],
  f5: ["Tap a part of me that is pushed backwards.", ['turbine', 'nozzle'], "That one is pushed forwards. Look further back."],
  f3: ["Tap where a fan blade meets its wind at the steepest angle.", ['fantip'], "Blade speed is lower there, so the wind comes more head-on."],
  f4: ["Fuel flow, core speed, fan speed. Tap the one that answers a throttle slam last.", ['fan', 'fantip', 'lpshaft'], "That responds sooner. Think biggest and heaviest."],
  f6: ["Tap something that pushes on my fan blades every turn.", ['ogv', 'pylon', 'lip'], "That turns with the blades, so they never pass it."],
  f7: ["Tap a part that is retired at a fixed number of flights, however healthy it looks.", ['disc', 'turbine'], "That is repaired or replaced on condition. Look for the parts that would be catastrophic to lose."],
  f9: ["Tap my computer.", ['fadec'], "Look on the outside of the fan case."],
  f10: ["Tap a place where half a millimetre matters.", ['fantip', 'compressor', 'turbine'], "Closer to where spinning metal passes still metal."],
  f8: ["Tap the narrowest point of my exhaust path.", ['nozzle'], "Follow the hot gas to where the duct is tightest."],
  f13: ["Tap the part of me whose size is limited by the ground.", ['nacelle', 'lip'], "Think of the biggest circle I have."],
  f11: ["Tap where a fan blade is pulled hardest by its own spin.", ['fan'], "Everything outboard of a section hangs from it. Which section carries the most?"],
  f12: ["Tap the part of me that takes longest to warm through.", ['disc', 'turbine'], "That is thin. Thick metal takes far longer."]
};
const PARTNAMES = { fantip: 'a fan-blade tip', fan: 'the fan blades near the root', tank: 'the fuel tank', pipe: 'the fuel pipe', turbine: 'the turbine', nozzle: 'the nozzle', compressor: 'the compressor', combustor: 'the combustor', lpshaft: 'the LP shaft', ogv: 'the outlet guide vanes', pylon: 'the pylon', lip: 'the inlet lip', nacelle: 'the nacelle', fadec: 'the FADEC computer', disc: 'a turbine disc', spinner: 'the spinner', core: 'the core casing' };
/* §6.11 */
const BREATH = {
  f1: "Spin rate times radius is speed. Carry the units through every sum and they will catch your mistakes for you.",
  f2: "Slope tells you how fast. Area tells you how much. Each undoes the other.",
  f5: "If a thing is not speeding up, the forces on it add to zero and so do their turning effects. Thrust is mass flow times change of speed.",
  f3: "Split each arrow into parts, add or subtract the parts, and use Pythagoras for the size.",
  f4: "When the rate of change is proportional to the gap, the gap dies away by 63% every time constant.",
  f6: "Everything has a favourite frequency: the square root of stiffness over mass. Push at it, and only damping limits the response.",
  f7: "Count how often things happen, describe the pattern with a couple of numbers, and use the pattern to price a risk.",
  f9: "Give numbers names, wrap steps in functions, work on whole arrays at once, and always plot.",
  f10: "A drawing fixes a shape with views and numbers, and says how far each number may be off.",
  f8: "Guess. Measure the miss and the slope. Slide down the tangent. Repeat.",
  f13: "At the best point the slope is zero. If you cannot solve for it, walk downhill in steps.",
  f11: "The force on a cut depends on which way the cut faces. A small table of numbers answers for every direction at once.",
  f12: "A point warms when its neighbours are hotter on average. So bumps flatten, and a wall twice as thick takes four times as long."
};
/* §6.12 tool cards: use it when, key lines (eq or "quote") */
const CARDS = {
  f1: ['you meet any number with a unit, or anything that spins', ['ω = 2πN/60', 'v = ω r', '"units cancel like numbers"']],
  f2: ['you have a rate and want a total, or a total and want a rate', ['\\t{rate} = \\f{d(\\t{total})}{dt}', '\\t{total} = \\I \\t{rate} dt', 'F = ṁ (V_j − V_0)']],
  f5: ['you need the load on any part', ['"cut it free, draw every force"', 'ΣF = 0 ,  ΣM = 0', 'F = m ω^2 r']],
  f3: ['two motions or forces combine at an angle', ['w = c − U', '|w| = \\r{c^2 + U^2}', '\\t{work} = U Δc_θ']],
  f4: ['something chases a target', ['τ \\f{dN}{dt} = N_{target} − N', '"63% per τ, 95% at 3τ"']],
  f6: ['anything is pushed rhythmically', ['f_n = \\f{1}{2π} \\r{k/m}', '\\t{peak} = \\f{1}{2ζ}', '\\t{crossing}: kΩ = f']],
  f7: ['you must decide without certainty', ['F(t) = 1 − e^{−(t/η)^β}', '"ask what is missing from the data"', '"rare faults: most alarms are false"']],
  f9: ['the sum must be done more than twice', ['"def, arrays, plt.plot"', '"never == on decimals"']],
  f10: ['a part must fit another', ['"views, sections, tolerances"', 'Δr = α r ΔT', '\\t{stack} = \\r{Σ t^2}']],
  f8: ['the equation will not rearrange', ['x ← x − g/g′', '"bracket the root"', '"the method has a speed limit"']],
  f13: ['there are choices and a measure of better', ['x ← x − α ∇f', '"check for other valleys"', '"expect the answer on a limit"']],
  f11: ['you need what a point inside feels', ['t = σ n', 'σ_{1,2} = \\t{centre} ± \\t{radius}', 'σ_{ring} = ρ v^2']],
  f12: ['something varies in place and time', ['\\f{∂T}{∂t} = α \\f{∂^2T}{∂x^2}', 't ~ L^2/α', 'αΔt/Δx^2 ≤ ½']]
};
/* sources popover (§6.13) */
const SRC_BASE = "Our engine's numbers are a typical large twin-aisle turbofan invented for this course (the data plate).";
const SOURCES = {
  f1: ["CFM56-7B: 100% N1 = 5,175 rpm (UK CAA / EASA type-certificate data sheet, max N1 5,382 rpm = 104%); fan about 1.55 m (61 in), maker's data.", "GE90-115B: 100% N1 = 2,355 rpm; take-off thrust 115,540 lbf, about 514 kN (EASA TCDS IM.E.002); fan about 3.25 m, maker's data.", "Gimli Glider: Air Canada Flight 143, 23 July 1983."],
  f2: ["Fuel flows are our engine's, rounded; real values depend on aircraft weight and route."],
  f5: ["Rolls-Royce, The Jet Engine (5th ed., 1986), chapter on thrust distribution.", "Mount geometry is a simplified two-mount teaching model."],
  f3: ["Velocity triangles: Dixon & Hall, Fluid Mechanics and Thermodynamics of Turbomachinery."],
  f4: ["14 CFR 33.73(b): from minimum flight idle, 95% of rated take-off thrust in no more than 5 s. EASA CS-E 745 sets the equivalent acceleration requirement."],
  f6: ["Titanium damping ζ ≈ 0.002 is a typical value for an uncoated blade; Campbell (1924)."],
  f7: ["In-flight shutdown rates are typical published ETOPS-era figures (about). Wald: Mangel & Samaniego (1984)."],
  f9: ["ISA: ISO 2533 / ICAO standard atmosphere."],
  f10: ["Lattime & Steinetz (2004) for clearance and fuel burn.", "Rotor dimensions are teaching values in the spirit of NASA Rotor 37 (Reid & Moore, NASA TP-1337, 1978)."],
  f8: ["Area-Mach relation: Anderson, Modern Compressible Flow."],
  f13: ["LEAP-1A fan 78 in (about 1.98 m), LEAP-1B fan 69 in (about 1.76 m): CFM International."],
  f11: ["Ti-6Al-4V yield about 900 MPa at room temperature (typical handbook value)."],
  f12: ["Thermal diffusivities are typical values for nickel superalloys and zirconia coatings."]
};
/* §7.14 */
const HOOKS = [['f1', 'A recipe that mixes cups and grams', 'Fan and core spin at very different rpm, yet their tips move at about the same speed'], ['f2', 'Speedometer and odometer', 'Take-off, the thirstiest moment, burns under 2% of the fuel'], ['f5', 'A shopping trolley pushing back; a balloon let go', 'The nozzle is pushed backwards; at full thrust the front mount pulls the engine down'], ['f3', 'Rain hitting your face when you run', `A parked engine's blade tips feel Mach ${NUM.mrel1}`], ['f4', 'A cup of tea cooling', 'Add the milk now for hotter tea later; 80% fan speed is only about 59% of the thrust'], ['f6', 'A child on a swing', 'Spin faster, past resonance, and the shaking calms down'], ['f7', 'A weather forecast', 'Armour the places with no bullet holes; a 99% accurate alarm is wrong 10 times in 11'], ['f9', 'A calculator that remembers every step', '0.1 + 0.2 is not 0.3'], ['f10', 'Lego instructions', 'The tightest gap comes after a throttle chop and re-slam, not at full power'], ['f8', 'Tuning a guitar', 'Two right answers; a smaller step can give a worse derivative'], ['f13', 'Walking downhill in fog', 'Steepest is not fastest; the best design sits on a limit; ten million gradients for the price of one'], ['f11', 'Sand that looks smooth from afar', 'Twisted chalk breaks in a 45° spiral; ring stress ignores size'], ['f12', 'Ink spreading in water', 'Twice as thick takes four times as long; the 9% overshoot never goes away']];

/* §6.7 glossary: one line each, for a 14-year-old */
const GLOSS = {
  'radian': "The angle where the arc is as long as the radius; a full turn is 2π of them, about 6.28.",
  'dimensional analysis': "Checking a formula by its units: if both sides do not come out in the same units, it is wrong.",
  'derivative': "How fast something is changing at one instant: the slope of its graph.",
  'integral': "A running total built by adding up thin slices: the area under a graph.",
  'free-body diagram': "A sketch of one object, cut free, with every force acting on it drawn as an arrow.",
  'moment': "The turning effect of a force: force times its distance from the pivot.",
  'vector': "A quantity with both a size and a direction, drawn as an arrow.",
  'eigenvectors': "The special directions a matrix only stretches, without turning.",
  'eigenvalue': "How much a matrix stretches its special direction.",
  'differential equation': "An equation that says how fast something changes, given where it is now.",
  'B10 life': "The age by which 10% have failed.",
  'mean': "The average: add them all up and divide by how many.",
  'standard deviation': "How spread out a set of numbers is around its average.",
  'array': "One name holding many numbers, so one line of code works on all of them.",
  'section view': "A drawing of what you would see if the part were sliced and you looked at the cut.",
  'orthographic view': "A view straight along one axis, with no perspective, as if from very far away.",
  'objective': "The number you are trying to make as small (or as large) as possible.",
  'design variables': "The choices you are allowed to change.",
  'constraints': "The rules a design must not break.",
  'gradient': "An arrow pointing straight uphill, as long as the slope is steep.",
  'Lagrange multiplier': "The price of a rule: how much better you could do if the rule were relaxed a little.",
  'continuum': "Treating matter made of atoms as smooth stuff, which works when the atoms are tiny compared with the part.",
  'tensor': "A small table of numbers that answers a question for every direction at once, such as 'what force acts on a cut facing this way?'.",
  'principal directions': "The directions in which a material feels only push or pull, with no sliding.",
  'principal stresses': "The pushes or pulls along the principal directions: the biggest and smallest normal stresses.",
  'partial differential equations': "Equations for quantities that change in place and time together.",
  'circulant': "A matrix in which every row is the row above shifted round by one, like a ring of identical blades."
};
const GLOSS_EXTRA = {
  'rpm': "Revolutions per minute: how many full turns in a minute.", 'Mach number': "Speed divided by the local speed of sound.", 'torque': "A twisting force, in newton-metres.",
  'momentum': "Mass times velocity: how hard something is to stop.", 'thrust': "The forward push an engine makes.", 'resonance': "A big response when pushes arrive at an object's own natural rhythm.",
  'damping': "Anything that soaks up the energy of a vibration, such as friction.", 'natural frequency': "The rhythm at which something vibrates when you tap it and let go.", 'time constant': "τ: how long a lagging system takes to cover 63% of the gap to its target.",
  'Weibull plot': "A graph whose odd axes turn life data into a straight line, slope β.", 'Newton\'s method': "Guess, then slide down the tangent line to zero, and repeat.", 'Jacobian': "The table of every output's slope with respect to every input.",
  'tolerance': "How far a size on a drawing may be from its stated value.", 'CAD': "Computer-aided design: drawing parts as 3D models on a computer.", 'FADEC': "Full Authority Digital Engine Control: the engine's own computer.",
  'ISA': "International Standard Atmosphere: the agreed average day.", 'floating point': "The way computers store decimals, with about 16 significant digits.", 'von Mises stress': "One number made from all the stresses at a point, compared with the metal's strength.",
  'Mohr\'s circle': "A circle that shows all the stresses a point feels as you turn your viewpoint.", 'Campbell diagram': "A chart of blade frequencies against engine speed, with lines for the pushes each turn.", 'engine order': "How many pushes a blade feels per turn.",
  'velocity triangle': "The triangle of arrows: air speed, blade speed and the wind the blade feels.", 'Fourier series': "Building any shape by adding smooth waves.", 'Gibbs effect': "The 9% overshoot that stays when waves try to build a sharp step.",
  'spectral method': "Solving equations with a few smooth global waves instead of many grid points.", 'adjoint': "A trick that gives every slope of a simulation for the cost of one extra run.", 'Pareto front': "The set of best trade-offs where nothing can improve without something else getting worse.",
  'corrected speed': "Engine speed adjusted for inlet temperature, so maps work at any altitude.", 'stall': "When air stops flowing smoothly over a blade and the blade stops working well."
};

/* the lab (§9) */
const NOTEBOOKS = [
  ['F01_units_and_isa', 'f1 f9', 1, 45, 'Units, f-strings, your first jetlab functions, and the standard atmosphere plotted from 0 to 15 km.', 'import math\nfrom jetlab.units import lbf_to_N, lbh_to_kgs\nprint(lbf_to_N(100_000) / 1000, "kN")'],
  ['F02_calculus_fuel_and_thrust', 'f2', 1, 40, 'Slope and area with NumPy; fuel for the flight three ways and the error of each; thrust from momentum.', `import numpy as np\nt = np.array([0, 120, 120, 1320, 1320, 26520, 26520, 28020])\nflow = np.array([${NUM.mf}, ${NUM.mf}, 2.0, 0.9, ${NUM.mfCr}, ${NUM.mfCr}, 0.2, 0.2])\nprint(np.trapezoid(flow, t), "kg")`],
  ['F03_vectors_velocity_triangles', 'f3', 2, 45, 'Velocity triangles from hub to tip, twist, Euler work, and eigenvectors of two coupled blades.', `import numpy as np\nr = np.linspace(${NUM.rHub3}, ${NUM.rTip}, 8)\nU = ${ENG.N1} * 2 * np.pi / 60 * r\nprint(np.degrees(np.arctan2(U, 170)).round(1))`],
  ['F04_spool_up_ode', 'f4 f8', 2, 50, 'Euler and RK4 by hand, the spool-up, the stability limit, solve_ivp, the 5-second rule, tea and milk.', 'import numpy as np\ntau = 1.3\nN95 = 0.95 ** (1 / 2.4) * 100\nprint(-tau * np.log((100 - N95) / 75), "s")'],
  ['F05_blade_vibration_campbell', 'f6', 2, 50, 'Resonance curves, cantilever frequencies, a Campbell diagram with its crossings, and your own ruler data.', 'import numpy as np\nr = np.linspace(0, 3, 301)\nz = 0.02\nM = 1 / np.sqrt((1 - r**2)**2 + (2 * z * r)**2)\nprint(M.max().round(1))'],
  ['F06_weibull_fleet', 'f7', 2, 60, 'A synthetic fleet: median ranks, a Weibull plot, least squares and maximum likelihood with censoring, Bayes, EGT trend.', 'import numpy as np\nbeta, eta = 3, 20000\nprint(eta * (-np.log(0.9)) ** (1 / beta), "flights (B10)")'],
  ['F07_newton_area_mach', 'f8', 3, 50, 'Newton-Raphson for the area-Mach relation, both branches, basins, the step-size V-curve, brentq, a 2-unknown Newton.', 'def area_ratio(M, g=1.4):\n    return (1 / M) * ((2 / (g + 1)) * (1 + (g - 1) / 2 * M**2)) ** ((g + 1) / (2 * (g - 1)))\nprint(area_ratio(2.0))'],
  ['F08_optimise_gradient_adjoint', 'f13', 3, 60, 'Gradient descent, momentum, BFGS with a bound, an evolutionary loop, and an adjoint checked against finite differences.', `f = lambda D: ${fmt(F13.A, 2)} / D**2 + ${fmt(F13.k, 4)} * D\ndf = lambda D: -${fmt(2 * F13.A, 2)} / D**3 + ${fmt(F13.k, 4)}\nD = 2.0\nfor k in range(6):\n    D -= 0.6 * df(D)\nprint(round(D, 3))`],
  ['F09_stress_tensor_mohr', 'f11', 4, 50, "Stress matrices, rotation with Q σ Qᵀ and einsum, principal stresses by eigh, Mohr's circle, von Mises, spinning rings.", `import numpy as np\ns = np.array([[${fmt(SX11, 1)}, 60.0], [60.0, 0.0]])\nprint(np.linalg.eigvalsh(s).round(1))`],
  ['F10_heat_equation_fft', 'f12', 4, 60, 'Explicit finite differences, breaking them, the Fourier series, FFT filtering, Gibbs, and spectral accuracy.', 'import numpy as np\nL, alpha = 0.10, 4e-6\nprint(L**2 / (np.pi**2 * alpha), "s")'],
  ['F11_capstone_fan_blade_review', 'all', 3, 60, 'The nine checks of the design review in code, producing the same sign-off sheet as text.', 'import math\nw = 2300 * 2 * math.pi / 60\nprint(round(w * 1.70, 1), "m/s tip speed")']
];
const EXPERIMENTS = [
  { t: "The ruler's note", f: 'f6', need: 'A 30 cm ruler (steel or plastic), a desk and a clamp or heavy book, a phone with slow-motion video or a sound-spectrum app (for example phyphox).', steps: 'Clamp the ruler with 25 cm overhanging. Twang it. Count the swings in slow motion, or read the peak in the spectrum app. Repeat at 20 and 15 cm and plot f against 1/L². Method B: tape the phone to the end of a metre rule with 80 cm overhanging, measure the sag δ, and record with an accelerometer app.', rec: 'Frequency at each overhang; the sag δ.', th: 'f = 0.162 (t/L²) √(E/ρ): steel 1 mm thick at 25 cm, about 13 Hz; plastic 2.5 mm, about 10 Hz. Method B: f = (1/2π)√(g/δ), 6 cm of sag gives 2.0 Hz.', why: "The same equation sets the first note of my fan blades, and the Campbell diagram starts from it.", safe: 'Clamp firmly. Tape the phone well and work over a cushion or carpet. Keep faces away from the springing end.' },
  { t: 'Tea and milk', f: 'f4', need: 'Two identical mugs, a kitchen thermometer, a timer, milk.', steps: 'Pour equal tea into both. Add milk to one now. Log both temperatures every minute for ten minutes. Add milk to the other at the end.', rec: 'Temperature every minute; the final temperatures.', th: 'T = T_room + (T₀ − T_room) e^(−t/τ). Fit τ from the log.', why: "My spools, thermocouples and discs all follow the same lag.", safe: 'Hot water scalds. Adult help for pouring; keep mugs away from the table edge.' },
  { t: 'Weigh a jet', f: 'f5', need: 'A hair-dryer, a kitchen scale.', steps: 'Stand the hair-dryer on the scale, nozzle up, on its cool setting. Note the reading off and on.', rec: 'The change in reading (expect roughly 20 to 60 g).', th: 'Thrust = change × 9.81 m/s². Then exit speed from thrust = mass flow × speed.', why: "It is my thrust equation, on a kitchen table.", safe: 'Cool setting only. Keep it dry and do not block the air intake. Switch off after 30 seconds.' },
  { t: 'Paperclip lives', f: 'f7', need: '20 identical paperclips.', steps: 'Bend each back and forth through 90° each way and count the bends to break.', rec: 'Bends to failure for every clip.', th: 'Draw the Weibull plot in notebook F06 and read off β.', why: "Fatigue lives scatter exactly like this; it is how my discs are lifed.", safe: 'The bend gets hot and the broken ends are sharp. Wear glasses or safety specs.' },
  { t: 'Chalk in torsion', f: 'f11', need: 'Two sticks of chalk, a tray.', steps: 'Twist one stick to failure; snap the other by bending. Compare the fracture surfaces.', rec: 'A photo of each break.', th: 'Torsion: a 45° helix (the tension direction). Bending: flat across.', why: "Principal stresses decide where metal cracks too.", safe: 'Small fragments fly: wear glasses, and do it over a tray.' },
  { t: 'Ink in still water', f: 'f12', need: 'Two glasses (one cold, one warm water), food colouring, a phone camera.', steps: 'One drop in each. Photograph from the side every 30 seconds. Measure the blob width.', rec: 'Width against time for both glasses.', th: 'Does width² grow in proportion to time? Notice how convection (the warm glass) beats diffusion.', why: "Heat soaks into my discs by the same rule: time goes with thickness squared.", safe: 'Food colouring stains. Warm, not boiling, water.' }
];

/* the capstone (§8) */
const CAPCARDS = [
  { f: 'f1', pose: 'f1', q: "Tip speed at take-off, in m/s, and as a Mach number at sea level.", fields: [['m/s', () => CAP.U, .01, [[() => CAP.U * 2, .02, "That is the diameter's speed. Use the radius: 1.70 m."]]], ['Mach', () => CAP.mach, 0, [], .02]],
    verdict: 0, line: v => `Tip speed ${fmt(v[0])} m/s, against ${NUM.vtip} m/s on today's engine.`, py: 'import math\nw = 2300 * 2 * math.pi / 60\nv = w * 1.70\nprint(v, v / 340.3)', how: 'ω = 2π × 2,300/60 = 240.9 rad/s; v = 240.9 × 1.70 = 409.5 m/s; Mach = 409.5/340.3 = 1.20.' },
  { f: 'f3', pose: 'f3', q: "The speed the tip feels, as a Mach number, and the angle of that wind from the axis.", fields: [['Mach', () => CAP.wm, 0, [[() => CAP.mach, .01, "That is the blade speed alone. Combine it with the 175 m/s inflow by Pythagoras."]], .02], ['°', () => CAP.beta, 0, [[() => 90 - CAP.beta, .02, "That is measured from the plane of the fan. Measure from the axis."]], 1]],
    verdict: 0, line: v => `Relative tip Mach ${fmt(v[0], 2)} at ${fmt(v[1])}°.`, py: 'import math\nU, c = 409.45, 175\nprint(math.hypot(U, c) / 340.3, math.degrees(math.atan2(U, c)))', how: '|w| = √(409.5² + 175²) = 445.3 m/s → Mach 1.31; β = atan(409.5/175) = 66.9°.' },
  { f: 'f5', pose: 'f3', q: "The pull of one blade on its root, in kN.", fields: [['kN', () => CAP.F, .015, [[() => CAP.F / (VAR.N1 * 2 * PI / 60), .03, "You forgot to square ω: F = m ω² r."]]]],
    verdict: 0, line: () => 'Root load 1,000 kN per blade, about 100 tonnes.', py: 'import math\nw = 2300 * 2 * math.pi / 60\nprint(15 * w**2 * 1.15 / 1000, "kN")', how: 'F = m ω² r = 15 × 240.9² × 1.15 = 1,001 kN.' },
  { f: 'f11', pose: 'f11', q: "Root pull stress in MPa (the drawing gives a root area of 45 cm²), then the von Mises stress with the 50 MPa shear. The limit is 300 MPa.", fields: [['MPa', () => CAP.sx, .02, [[() => CAP.sx * 1000, .02, "That is in kPa. Give MPa."], [() => CAP.sx * 1e6, .02, "That is in pascals. Give MPa."]]], ['MPa', () => CAP.vm, .02, []]],
    verdict: 0, line: v => `Von Mises ${fmt(v[1])} MPa against a 300 MPa limit.`, py: 'import math\nsx = 1000.7e3 / 45e-4 / 1e6\nprint(sx, math.sqrt(sx**2 + 3 * 50**2))', how: 'σ = 1,000.7 kN / 0.0045 m² = 222 MPa; σ_vM = √(222² + 3 × 50²) = 239 MPa.' },
  { f: 'f6', pose: 'f6', q: "At what rpm does the blade's note meet the 2-per-turn line? The running range ends at 2,300 rpm. Then: what at-rest frequency puts that crossing 10% above the range?", fields: [['rpm', () => CAP.N2, .01, [[() => CAP.N2 / 60, .02, "That is in turns per second. Multiply by 60 for rpm."]]], ['Hz', () => CAP.f0need, .01, []]],
    verdict: 1, action: true, line: () => '2-per-turn resonance at 1,973 rpm is inside the running range. Stiffen the blade to at least 67 Hz at rest.', py: 'import math\nN = 60 * 52 / math.sqrt(4 - 1.5)\nf0 = 1.1 * 2300 / 60 * math.sqrt(4 - 1.5)\nprint(N, f0)', how: 'N = 60 × 52/√(4 − 1.5) = 1,973 rpm; f₀ = 1.1 × 38.33 × √2.5 = 66.7 Hz.' },
  { f: 'f4', pose: 'f4', q: "With a 1.5 s time constant, how long from 25% fan speed to 95% thrust? Use the simple curve, and thrust as fan speed to the power 2.4. The rule is 5 s. Then: what idle fan speed would make it pass, in %?", fields: [['s', () => CAP.t95, .01, []], ['%', () => CAP.idle, 0, [], 1]],
    verdict: 1, action: true, line: () => '5.4 s from normal idle. Hold approach idle at 41% fan speed or more (about a tenth of the thrust).', note: 'Real engines do exactly this: a higher idle on approach.', py: 'import math\nN95 = 0.95 ** (1 / 2.4) * 100\nprint(-1.5 * math.log((100 - N95) / 75))\nprint(100 - (100 - N95) / math.exp(-5 / 1.5))', how: 'N = 100 × 0.95^(1/2.4) = 97.89%. t = −1.5 ln(2.11/75) = 5.35 s. For 5 s: 100 − 2.11/e^(−5/1.5) = 40.7%.' },
  { f: 'f7', pose: 'f7', q: "At how many flights must the blade be retired to keep the chance of failure at 1 in 1,000?", fields: [['flights', () => CAP.life, .02, [[() => wT(.1, 3, 30000), .02, "That is the B10 life. You want the 1-in-1,000 life."]]]],
    verdict: 2, line: () => 'Life limit 3,000 flights; inspect to extend.', py: 'import math\nprint(30000 * (-math.log(1 - 0.001)) ** (1 / 3))', how: 't = 30,000 × (0.0010005)^(1/3) = 3,000 flights.' },
  { f: 'f13', pose: 'f13', q: `Cruise wasted jet power is ${fmt(CAPA, 2)}/D² MW and the size penalty is ${fmt(F13.k, 2)} MW per metre, the same as tool 11. What diameter is best, and how many kW does choosing ${fmt(VAR.D, 1)} m cost?`, fields: [['m', () => CAP.Dopt, 0, [], .02], ['kW', () => CAP.cost, 0, [], 0, Math.round(CAP.cost) - 5, Math.round(CAP.cost) + 3]],
    verdict: 0, line: () => `${fmt(VAR.D, 1)} m costs ${fmt(CAP.costPct, 1)}% more than the optimum: within 1%.`, py: `f = lambda D: ${fmt(CAPA, 2)} / D**2 + ${fmt(F13.k, 2)} * D\nD = (2 * ${fmt(CAPA, 2)} / ${fmt(F13.k, 2)}) ** (1 / 3)\nprint(D, (f(${fmt(VAR.D, 1)}) - f(D)) * 1000)`, how: `D = (${fmt(2 * CAPA, 1)}/${fmt(F13.k, 2)})^(1/3) = ${fmt(CAP.Dopt, 2)} m; f(${fmt(VAR.D, 1)}) − f(${fmt(CAP.Dopt, 2)}) = ${fmt(CAP.cost / 1000, 3)} MW = ${fmt(CAP.cost)} kW.` },
  { f: 'f12', pose: 'f12', q: "The titanium fan disc's bore is 120 mm wide (α = 2.9 mm²/s). Its thermal time constant in seconds, and the minutes until it has settled (three time constants)?", fields: [['s', () => CAP.tau, .03, [[() => .0144 / 2.9e-6, .02, "You left out π²: τ₁ = L²/(π²α)."]]], ['min', () => CAP.soak, 0, [], 1]],
    verdict: 2, line: () => 'Allow 25 minutes of thermal soak before clearance checks.', py: 'import math\ntau = 0.120**2 / (math.pi**2 * 2.9e-6)\nprint(tau, 3 * tau / 60)', how: 'τ₁ = 0.0144/(9.87 × 2.9 × 10⁻⁶) = 503 s; 3τ₁ = 1,509 s = 25 min.' }
];
const VERDICTS = ['Pass', 'Fail', 'Pass with action'];
