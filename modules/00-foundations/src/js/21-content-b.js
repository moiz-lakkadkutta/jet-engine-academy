/* ------------------------------------------------------------------ f9 */
L.f9 = {
  hook: [
    sy(1, "You have now worked out a tip speed by hand. Good. Now do it for every radius, every rpm and every altitude: ten million sums. You need a calculator that remembers every step and never gets bored. Engineers use Python."),
    pr(1, { id: 'float', ww: true, q: "Ask Python whether 0.1 + 0.2 equals 0.3. What does it say?", o: ['True', 'False'], a: 1, act: 'f9float',
      r: ["False.", "Cell 5 prints «False» and «0.30000000000000004». A computer stores numbers in binary with about 16 digits, and 0.1 has no exact binary form, just as ⅓ has no exact decimal. The sum is wrong in the 17th digit. That is harmless, until a program asks 'are these exactly equal?' Never ask that of decimals. Ask whether they are close."] })
  ],
  intu: [
    sy(1, "Here is a real notebook, the kind engineers keep open all day. Five small cells, one idea each. Every number with a dotted underline is live: drag it and the cell runs again at once, and I ride up the altitude column on the stage. Nothing to install; Copy pastes straight into Jupyter."),
    ['notebook', 1],
    sy(1, "Work down the cells in order. Cell 4 has a blank for you to fill, and cell 5 is the trap from the hook, caught in the act.")
  ],
  eng: [
    sy(2, "The computer bolted to my fan case, the FADEC, runs code hundreds of times a second (in certified languages, not Python). The engineers who designed me used Python and its cousins for nearly everything else: cycle models, test-data analysis, optimisation, plots."),
    fa(2, [['0.31', '', 'air density at 35,000 ft compared with sea level'], ['Mach ' + fmt(VTIP / isa(10668).a, 2), '', 'my fan tip up there, at take-off rpm']]),
    sy(2, "Every exercise in this course builds one small library, «jetlab». You start it in this lesson's notebook. By the last module it can model a whole engine.")
  ],
  maths: [
    ['steps', 1, [
      [1, 'Names', "«x = 3» stores 3 under the name x. It is not an equation; it is an instruction.", '', ''],
      [1, 'Functions', "Inputs in, result out, steps hidden inside. Write it once, trust it everywhere.", '', ''],
      [1, 'Arrays', "One name, many numbers. Sums apply to all of them.", '', ''],
      [1, 'Plots', "A table of 151 numbers is unreadable. A curve is obvious. Always plot.", '', ''],
      [2, 'Floating point', "About 16 significant digits. Compare with «math.isclose» or «np.allclose».", 'ε = 2.2 × 10^{−16}', 'The smallest relative step between two numbers.'],
      [3, 'Vectorising', "A Python loop handles perhaps ten million simple steps a second. The same sum on a NumPy array runs in compiled code, typically 50 to 100 times faster.", '', ''],
      [3, 'Being believed', "Fix your package versions, keep code under version control, and write small tests: «assert abs(isa(0)[2] - 1.225) < 1e-3». A result nobody can reproduce is an anecdote.", '', '']
    ], { title: 'The ideas' }],
    ['worked', 1, 'The atmosphere at 35,000 ft, by hand, to check the code', [
      ['T = 288.15 − 0.0065 × 10,668 = 218.81 K', ''], ['p = 101,325 × (218.81/288.15)^{5.2559} = 23,842 Pa', ''], ['ρ = \\f{23,842}{287.05 × 218.81} = 0.380 kg/m³', ''], ['a = \\r{1.4 × 287.05 × 218.81} = 296.5 m/s', 'The speed of sound up there.']
    ]]
  ],
  tries: [
    { lv: 1, kind: 'cell', q: "Cell 4's blank: choose the line that gives the speed of sound, so the plot makes sense.", read: () => SIM.f9.params.choice, ans: 0,
      right: `Right. Mach ${NUM.mach} at sea level, ${fmt(VTIP / isa(11000).a, 2)} at and above 11 km.`, hints: ["γRT is a speed squared.", "The temperature belongs inside the square root."] },
    { lv: 1, q: "Use cell 2 to find the air density at 5,000 m.", unit: 'kg/m³', ans: 0.736, rel: .01, slips: [[0.601, .02, "That is at 5,000 m with the temperature left at sea level. Let the temperature fall too."]],
      right: "Right. 0.736 kg/m³: 60% of sea level, at the height of a high Alpine pass.", hints: ["Scrub the altitude in cell 2 to 5000.", "The third number printed is the density."] },
    { lv: 1, kind: 'cell', q: "Change cell 1 so it gives the CFM56-7B's tip speed (1.55 m fan, 5,175 rpm).", read: () => SIM.f9.get().v, lo: 412, hi: 428,
      right: "Right. Same code, new engine. That is why we write it down once.", hints: ["Scrub rpm to 5175.", "And the radius is half the diameter: 0.78 (or 0.77)."] }
  ],
  deeper: [
    dp(3, 'A very expensive conversion', "In 1996 the first Ariane 5 rocket, with a payload worth about $370 million, destroyed itself about 40 seconds after lift-off. Software reused from Ariane 4 squeezed a 64-bit decimal into a 16-bit whole number; the new rocket's larger value did not fit. Number types are engineering, not trivia.", ['Goldberg · "What every computer scientist should know about floating-point arithmetic" · *ACM Computing Surveys* 23 (1991)']),
    dp(3, 'Good habits', "Version control, tests, and plots before conclusions.", ['Wilson et al. · "Best practices for scientific computing" · *PLoS Biology* 12 (2014)']),
    dp(4, 'Where the speed comes from', "NumPy hands array work to compiled libraries (BLAS, LAPACK). Large flow solvers add parallel computing across thousands of processors.", ['Harris et al. · "Array programming with NumPy" · *Nature* 585 (2020)', 'Virtanen et al. · "SciPy 1.0" · *Nature Methods* 17 (2020)']),
    dp(5, 'Programs you can differentiate', "New tools run the same code on graphics processors and return its derivatives automatically, which turns whole simulations into things an optimiser can steer (tool 11)."),
    rd(2, 'Also read', ['VanderPlas · *Python Data Science Handbook*', 'Langtangen · *A Primer on Scientific Programming with Python* (5th ed., 2016)'])
  ],
  quiz: [
    { q: "«np.linspace(0, 10, 5)» gives…", o: [['0, 2.5, 5, 7.5, 10', "Right. Five points, ends included."], ['0, 2, 4, 6, 8', "The third argument is how many points, not the step."], ['0, 5, 10', "Count again: five points."]], a: 0, beat: 1 },
    { q: "«x = 3», then «y = x», then «x = 5». What is y?", o: [['3', "Right. y took the value x had at that moment."], ['5', "y was given the value x had at that moment. Names are labels on values, not links between names."], ['an error', "All three lines are fine Python."]], a: 0, beat: 3 },
    { q: "Why should you not test two decimals with «==»?", o: [['Tiny rounding differences can make equal-looking results unequal', "Right. Ask whether they are close."], ['Python cannot compare decimals', "It can; the trouble is the 17th digit."], ['it is slower', "Speed is not the issue; correctness is."]], a: 0, beat: 0 },
    { q: "At 35,000 ft the air is about ___ as dense as at sea level.", o: [['a half', "Thinner than that: 0.31."], ['a third', "Right. 0.380 / 1.225 = 0.31."], ['a tenth', "Not that thin until about 20 km."]], a: 1, beat: 2 },
    { lv: 3, q: "The main reason a NumPy expression beats a Python loop is…", o: [['the loop over elements runs in compiled code', "Right."], ['NumPy uses less accurate numbers', "Same 64-bit numbers."], ['NumPy skips some elements', "Every element is computed."]], a: 0, beat: 3, step: 6 }
  ]
};
/* the five notebook cells (‹›-marked numbers are scrubbable: [default, min, max, step]) */
const NB = [
  { title: 'A calculator that remembers', code: 'import math\nrpm = ‹rpm›        # fan speed\nr_tip = ‹rTip›      # metres\nomega = rpm * 2 * math.pi / 60\nv_tip = omega * r_tip\nprint(f"tip speed = {v_tip:.1f} m/s")', scr: { rpm: [2600, 0, 15000, 25, 0], rTip: [ENG.rTip, .10, 1.70, .01, 2] },
    out: p => `tip speed = ${(p.rpm * 2 * PI / 60 * p.rTip).toFixed(1)} m/s`, note: "A name on the left, a sum on the right. Change a number at the top and everything below follows." },
  { title: 'Teach it a new word', code: 'def isa(h):\n    """Standard atmosphere. h in metres (0 to 20,000). Returns T (K), p (Pa), rho (kg/m3)."""\n    if h <= 11000:\n        T = 288.15 - 0.0065 * h\n        p = 101325 * (T / 288.15) ** 5.2559\n    else:\n        T = 216.65\n        p = 22632 * math.exp(-(h - 11000) / 6341.6)\n    rho = p / (287.05 * T)\n    return T, p, rho\n\nT, p, rho = isa(‹h›)      # altitude in metres\nprint(f"{T - 273.15:.1f} C, {p / 1000:.1f} kPa, {rho:.3f} kg/m3")', scr: { h: [10668, 0, 20000, 100, 0] },
    out: p => { const a = isa(p.h); return `${(a.T - 273.15).toFixed(1)} C, ${(a.p / 1000).toFixed(1)} kPa, ${a.rho.toFixed(3)} kg/m3`; }, note: "A function is a recipe with a name. This one is the standard atmosphere: the agreed 'average day' that every engine figure in the world is quoted against." },
  { title: 'Ten million at once', code: 'import numpy as np\nimport matplotlib.pyplot as plt\n\nh = np.linspace(0, 15000, 151)                 # 151 altitudes at once\nT = np.where(h <= 11000, 288.15 - 0.0065 * h, 216.65)\np = np.where(h <= 11000,\n             101325 * (T / 288.15) ** 5.2559,\n             22632 * np.exp(-(h - 11000) / 6341.6))\nrho = p / (287.05 * T)\n\nplt.plot(rho / rho[0], h / 1000)\nplt.xlabel("density compared with sea level")\nplt.ylabel("altitude (km)")\nplt.show()', plot: 'rho',
    note: "No loop. «h» is 151 numbers and every line works on all of them together. This is an _array_, and it is why Python is fast enough for engineering." },
  { title: 'Your turn', code: `a = ‹?›                      # speed of sound at each altitude, m/s\nmach_tip = ${VTIP.toFixed(1)} / a\nplt.plot(mach_tip, h / 1000)\nplt.xlabel("fan tip Mach number at ${NUM.N1} rpm")\nplt.ylabel("altitude (km)")\nplt.show()`, plot: 'mach',
    choices: ['np.sqrt(1.4 * 287.05 * T)', '1.4 * 287.05 * T', 'np.sqrt(1.4 * 287.05) * T'],
    fb: ["Same blade, same rpm, and its Mach number rises as I climb, because cold air carries sound more slowly. Above 11 km the temperature stops falling and so does the curve.", "That gives a speed of sound of about 116,000 m/s at sea level. Check the units: γRT is a speed squared, so it needs a square root.", "About 5,800 m/s at sea level: far too fast. The temperature belongs inside the square root."] },
  { title: 'Trust, but check', code: 'print(0.1 + 0.2 == 0.3)\nprint(0.1 + 0.2)\nprint(math.isclose(0.1 + 0.2, 0.3))', out: () => 'False\n0.30000000000000004\nTrue' }
];

/* ------------------------------------------------------------------ f10 */
L.f10 = {
  hook: [
    sy(1, "A box of Lego built in Denmark fits a brick made thirty years earlier in another country. Not luck: every brick is made to a drawing, and its moulds hold their sizes to within a few thousandths of a millimetre to about a hundredth, a small fraction of the width of a hair. I have roughly 20,000 parts from factories all over the world, and the first time they meet is on the assembly floor. A drawing is how strangers build the same thing."),
    pr(1, { id: 'cold', ww: true, q: "A compressor blade tip must clear its casing by half a millimetre when I am running at take-off. On the drawing of the cold parts, the gap should be…", o: ['Exactly 0.5 mm', 'Smaller', 'Bigger'], a: 2, act: 'f10cold',
      r: ["Bigger: about 1.25 mm.", "Heat the disc by 500 °C and it grows 2.3 mm in radius. Spin it and it stretches another 0.3 mm. The casing grows too, by 1.8 mm. Nothing in me is the size on the drawing once I am running. The designer draws cold, still parts while thinking in hot, spinning ones."] })
  ],
  intu: [
    sy(1, "First, meet the part. Slide the slice up and down my blade: every cut shows a different section, thick and steeply curved at the root, thin and flat at the tip. Then open the drawing and see the same blade fixed forever in views and numbers."),
    ins(1, 'f10a'),
    ['drawing', 1],
    ins(2, 'f10b'),
    pr(2, { id: 'reslam', ww: true, q: "When is the gap tightest?", o: ['At steady take-off power', 'Just after start-up', 'When the pilot chops the throttle, then slams it open again a minute later'], a: 2, act: 'f10reslam',
      r: ["The re-slam.", "The thin casing has cooled and shrunk in a minute; the massive disc is still hot and large; then the speed comes back. Engines carry rub-tolerant linings for exactly this moment, and every tenth of a millimetre of extra gap kept in reserve costs fuel on every flight."] })
  ],
  eng: [
    fa(2, [['0.25', 'mm', 'of extra turbine tip gap costs about 1% in fuel burn (Lattime & Steinetz, 2004)'], ['about 0.07', 'mm', 'a human hair']]),
    sy(2, `Blades are held by shaped roots (dovetails and 'fir trees') whose contact faces are finished to a few thousandths of a millimetre, because that is where ${fmt(PULL / G0 / 1000)} tonnes passes from blade to disc.`),
    sy(2, "Today the master is a 3D CAD model, not paper. Change one number, the chord, say, and the model rebuilds: the section, the drawing, the mass, the mesh for a flow simulation. That is what lets an optimiser (tool 11) redesign a blade overnight.")
  ],
  maths: [
    ['steps', 1, [
      [1, 'Projection', "Pick an axis. Look along it. Draw what you see without perspective.", '', ''],
      [1, 'Dimensions and tolerances', "«700.00 +0.10 / 0» means any size from 700.00 to 700.10 mm is accepted. No part is ever exact; the drawing says how wrong it may be.", '', ''],
      [2, 'Largest and smallest gap', "Casing bore 700.00 +0.10/0; rotor tip diameter 699.00 0/−0.10.", '\\t{gap}_{min} = \\f{700.00 − 699.00}{2} = 0.50 mm ,  \\t{gap}_{max} = \\f{700.10 − 698.90}{2} = 0.60 mm', ''],
      [2, 'Standard fits', "A 50 mm shaft in a 50 mm hole, called H7/g6: hole +0.025/0, shaft −0.009/−0.025. Clearance between 0.009 and 0.050 mm: it slides, without rattle.", '', ''],
      [2, 'Growth with heat', '', 'Δr = α r ΔT = 13 × 10^{−6} × 350 × 500 = 2.3 mm', ''],
      [3, 'Stacking tolerances', "Five parts in a row, each ± 0.05 mm. Worst case: ± 0.25. But all five at their limit together is rare; independent errors add as squares (tool 7):", '\\r{5 × 0.05^2} = ± 0.11 mm', ''],
      [3, 'A blade section is a formula', "The classic NACA thickness shape, wrapped around a curved centre line:", 'y_t = 5t (0.2969 \\r{x} − 0.1260 x − 0.3516 x^2 + 0.2843 x^3 − 0.1015 x^4)', "Stack sections along the span, turning each to match its velocity triangle (tool 4), and you have the blade on your screen."],
      [4, 'Geometric tolerancing', "Instead of ± on sizes, modern drawings define a zone the real surface must stay inside, measured from named reference faces (datums).", '', '']
    ]],
    ['worked', 1, 'Cold gap for a 0.50 mm running gap', [
      ['Δr_{disc} = 13 × 10^{−6} × 350 × 500 = 2.275 mm', 'The hot disc grows outwards, closing the gap.'],
      ['Δr_{spin} = 0.30 mm', 'Spinning stretches disc and blade a little more.'],
      ['Δr_{casing} = 13 × 10^{−6} × 350 × 400 = 1.82 mm', 'The casing grows too, and that opens the gap.'],
      ['\\t{cold} = 0.50 + 2.275 + 0.30 − 1.82 = 1.255 mm', 'So the drawing says 1.25: two and a half times the gap I actually run with.']]]
  ],
  tries: [
    { lv: 2, q: "After a chop and re-slam the casing is only 100 °C above cold, the disc still 500 °C above, speed 100%, cold gap 1.25 mm. What is the gap?", unit: 'mm', ans: -0.87, lo: -0.95, hi: -0.80,
      slips: [[0.87, .03, "Check the sign: the disc has grown more than the gap."]],
      right: "Right: minus 0.87 mm. The tips touch. Now raise the cold gap until it just clears (about 2.12 mm), and see what steady take-off looks like: 1.37 mm of wasted gap.", hints: ["gap = cold − 0.00455 ΔT_disc − 0.30 + 0.00455 ΔT_casing.", "1.25 − 2.275 − 0.30 + 0.455."],
      how: [['1.25 − 0.00455 × 500 − 0.30 + 0.00455 × 100 = −0.87 mm', '']] },
    { lv: 2, q: "Casing bore 700.00 +0.10/0, tip diameter 699.00 0/−0.10. Largest possible radial gap, in mm?", unit: 'mm', ans: 0.60, abs: .005,
      slips: [[1.20, .01, "That is on diameter. The gap is on radius: halve it."]], right: "Right. Biggest bore, smallest rotor: 0.60 mm.", hints: ["Largest bore, smallest rotor.", "(700.10 − 698.90) / 2."],
      how: [['\\f{700.10 − 698.90}{2} = 0.60 mm', '']] },
    { lv: 1, kind: 'stage', q: "On the stage: slice the blade at mid-span (50%) and read its maximum thickness, in mm.", unit: 'mm', ans: 4.2, rel: .05, read: null,
      right: "Right. 4.2 mm at mid-span: 7.5% of the 56 mm chord.", hints: ["Set Slice to 50% and read the thickness readout.", "It is between 4 and 4.5 mm."] }
  ],
  deeper: [
    dp(3, 'How CAD thinks', "Sketch a profile, constrain it, then extrude, revolve or loft. Every feature remembers its parents, so the model is really a program. Exchange it as a STEP file; mesh it for analysis. The CAD worksheet in the lab takes you through it."),
    dp(4, 'Curves that designers steer', "Blade surfaces are NURBS: smooth curves pulled by a handful of control points, which become the optimiser's design variables.", ['Piegl & Tiller · *The NURBS Book* (2nd ed., 1997)', 'Standards · ASME Y14.5-2018; ISO 1101; ISO 286-1']),
    dp(4, 'Managing the gap', "Active clearance control blows cool fan air onto the casing to shrink it at cruise.", ['Lattime & Steinetz · "High-pressure-turbine clearance control systems: current practices and future directions" · *J. Propulsion and Power* 20 (2004)']),
    dp(5, 'The blade you drew is not the blade you get', "Manufacturing scatter within tolerance measurably changes efficiency and stall margin. Designing shapes that are insensitive to it (robust design) is current research.", ['Garzon & Darmofal · "Impact of geometric variability on axial compressor performance" · *J. Turbomachinery* 125 (2003)']),
    rd(2, 'Also read', ['Simmons, Phelps & Maguire · *Manual of Engineering Drawing* (5th ed., 2020)'])
  ],
  quiz: [
    { q: "A section view shows…", o: [['the face you would see if the part were sliced and you looked at the cut', "Right. Cut, look, hatch."], ['the part from behind', "That is just another view."], ['the part at a larger scale', "That is a detail view."]], a: 0, beat: 1 },
    { q: "A shaft is dimensioned 20.00 ± 0.05 mm. Which measured part passes?", o: [['20.06', "0.06 over: outside the band."], ['19.96', "Right. Inside 19.95 to 20.05."], ['19.94', "0.06 under: outside the band."]], a: 1, beat: 3 },
    { q: "Should every tolerance be as tight as possible?", o: [['No: tight tolerances cost a great deal, so use the loosest that still works', "Right."], ['Yes, tighter is always better', "Tighter costs machining time, scrap and inspection. Use the loosest that still works."], ['Tolerances do not affect cost', "They are one of the biggest drivers of cost."]], a: 0, beat: 3 },
    { q: "Why is the tip gap tightest after a chop and re-slam?", o: [['The disc is still hot and large while the casing has already cooled and shrunk', "Right. Different time constants (tool 5)."], ['The blades get longer when fuel is cut', "They shrink when cooled, if anything."], ['The casing expands when cooled', "Things shrink when cooled."]], a: 0, beat: 1 },
    { lv: 3, q: "Five parts, each ± 0.05 mm, in a row. The realistic (statistical) total is about…", o: [['± 0.05', "Five parts must add up to more than one."], ['± 0.11', "Right. √5 × 0.05."], ['± 0.25 mm', "That is the worst case, which almost never happens."]], a: 1, beat: 3, step: 6 }
  ]
};

/* ------------------------------------------------------------------ f8 */
L.f8 = {
  hook: [
    sy(1, "Tuning a guitar, nobody calculates the peg angle. You pluck, listen, turn a little, pluck again. Each try is closer. Three or four and you are there."),
    sy(1, "Here is my problem. At this point my exhaust duct has twice the area of its narrowest point. How fast is the gas going? The law linking area and Mach number is known exactly, and it cannot be rearranged to give Mach. No algebra will ever do it. So we pluck and listen.")
  ],
  intu: [
    ins(1, 'f8a'),
    sy(1, "The idea: at your guess, pretend the curve is its own tangent line. Slide down the tangent to zero. That is your next guess."),
    pr(1, { id: 'two', ww: true, q: "How many answers does this equation have?", o: ['One', 'Two', 'None, that is the problem'], a: 1, act: 'f8two',
      r: ["Two.", "Mach 0.31 and Mach 2.20 both fit a duct of twice the throat area: a gentle flow, or a supersonic one. The maths offers both. The pressure downstream decides which one I actually get. And Newton's method hands you whichever is nearest your first guess."] }),
    pr(1, { id: 'speed', ww: true, q: "Halving an interval again and again needs about 34 steps to pin the answer to ten digits. Newton, from a decent guess, needs…", o: ['About 30', 'About 17', '4 or 5'], a: 2, act: 'f8speed',
      r: ["Four or five.", "Near the answer, each step roughly doubles the number of correct digits: watch the inked digits in the table go 1, 3, 7, 10."] }),
    ['bad09', 1]
  ],
  eng: [
    sy(2, "Every engine performance program is Newton's method wearing overalls. To find where I settle at a given throttle, it must find speeds and flows at which compressor and turbine agree on flow, power and pressure: five to ten tangled equations, solved by exactly these steps, thousands of times per flight simulation."),
    sy(2, "A flow simulation does the same with a hundred million unknowns. And every table inside my controller is read by interpolation, every fuel total is a numerical integral, every simulated second is an ODE step. Numerical methods are how equations become engines.")
  ],
  maths: [
    ['steps', 2, [
      [2, 'Write the problem as a miss', '', 'g(M) = \\f{A}{A^*}(M) − 2 = 0', ''],
      [2, 'Replace the curve by its tangent', 'Set it to zero:', 'g(M + ΔM) ≈ g(M) + g′(M) ΔM  →  ΔM = −\\f{g}{g′}', ''],
      [2, 'Repeat', '', 'M_{k+1} = M_k − \\f{g(M_k)}{g′(M_k)}', ''],
      [2, 'The slope, by the rules of tool 2', '', 'g′(M) = \\f{A}{A^*} \\f{M^2 − 1}{M (1 + 0.2 M^2)}', "Zero at M = 1. That is the flat spot."],
      [3, 'Why digits double', "Taylor's series says the new error is about a constant times the old error squared. 0.01 becomes 0.0001 becomes 0.00000001.", '', ''],
      [3, 'Making it safe', "Keep the answer bracketed between a too-low and a too-high guess, and shorten any step that leaves the bracket. Production solvers (Brent's method, damped Newton) are Newton with a seat belt.", '', ''],
      [3, 'Many unknowns', "J, the Jacobian, is the table of every miss's slope with respect to every unknown.", 'J Δx = −g', "One linear solve per step."],
      [3, 'The rest of the toolbox, one line each', "Interpolation: join table points with smooth pieces (splines). Integration: add up trapezia (error falls as step²) or Simpson's parabolas (step⁴). ODE stepping: Euler follows the slope (error as step), Runge-Kutta samples it four times per step (step⁴). Linear systems: elimination costs n³, so big problems use iteration.", '', ''],
      [4, 'Two different ways to be wrong', "A problem can be touchy (ill-conditioned): small input changes, big output changes. A method can be shaky (unstable): it amplifies its own rounding. Know which you have.", '', '']
    ]],
    ['worked', 1, 'One Newton step by hand, from M = 2', [
      ['\\f{A}{A^*}(2) = ½ (1.8/1.2)^3 = 1.6875', ''], ['g = 1.6875 − 2 = −0.3125', ''], ['g′ = \\f{1.6875 × 3}{2 × 1.8} = 1.40625', ''], ['ΔM = 0.3125/1.40625 = 0.2222  →  M = 2.2222', 'Next: 2.19755. Next: 2.197198.']
    ]]
  ],
  tries: [
    { lv: 2, q: "Find the slow (subsonic) Mach number for an area ratio of 2, to three decimals.", unit: '', ans: 0.306, abs: .001, slips: [[2.197, .002, "That is the supersonic root. Start left of the striped zone."]],
      right: "Right. 0.306: the gentle flow.", hints: ["Start left of the striped zone.", "From 0.5 it takes eight steps."] },
    { lv: 2, kind: 'basin', q: "On the chart: find a starting guess from which Newton fails, and one from which it lands on the root you did not expect.", read: () => TRY_F8,
      right: "Right. From 1.05 it climbs to 13.5 and walks all the way down to 2.197 after 13 steps; any start from 0.60 to 1.00 throws the guess below zero.", hints: ["Drag the start point between 0.6 and 1.0, then Run.", "Now try a start just above 1, such as 1.05."] },
    { lv: 3, kind: 'codeq', q: "From a start of 0.5, how many steps does «newton» report?", unit: 'steps', ans: 8, abs: .1, right: "Right. Eight, because 0.5 starts further from its root.", hints: ["Scrub the start guess in the cell to 0.5.", "The second number in the tuple."] }
  ],
  deeper: [
    ins(3, 'f8b'),
    ins(3, 'f8c'),
    dp(4, 'Newton at scale', "With 10⁸ unknowns nobody stores the Jacobian. Newton-Krylov methods only ever ask for its effect on a vector.", ['Knoll & Keyes · "Jacobian-free Newton-Krylov methods: a survey of approaches and applications" · *J. Comput. Phys.* 193 (2004)', 'Trefethen & Bau · *Numerical Linear Algebra* (1997)']),
    dp(5, 'A converged wrong answer', "Residuals at 10⁻¹² prove you solved your equations, not that they were the right equations or that the mesh was fine enough. Verification and validation, with stated uncertainty, is a discipline in itself.", ['Roache · *Verification and Validation in Computational Science and Engineering* (1998)', 'Higham · *Accuracy and Stability of Numerical Algorithms* (2nd ed., 2002)']),
    rd(2, 'Also read', ['Press, Teukolsky, Vetterling & Flannery · *Numerical Recipes* (3rd ed., 2007) · chapters 9 (roots), 4 (integration), 17 (ODEs)', 'Anderson · *Modern Compressible Flow* · for the area-Mach relation'])
  ],
  quiz: [
    { q: "At each step Newton's method replaces the curve by…", o: [['its tangent line', "Right."], ['a horizontal line', "A flat line never reaches zero; the tangent does."], ['a parabola through three points', "That is a different method (Muller's)."]], a: 0, beat: 1 },
    { q: "Close to the answer, each Newton step roughly…", o: [['adds one correct digit', "Much better than that: it doubles them."], ['doubles the number of correct digits', "Right. Quadratic convergence."], ['halves the error', "That is interval halving."]], a: 1, beat: 1 },
    { q: "Why does area ratio 2 give two Mach numbers?", o: [['A slow flow and a supersonic flow can both pass through the same area', "Right."], ['The solver made an error', "Both are true solutions of the equation."], ['One of them is the answer in different units', "Both are Mach numbers."]], a: 0, beat: 1 },
    { q: "You shrink the step in a slope estimate from 10⁻⁸ to 10⁻¹⁴. The estimate becomes…", o: [['more accurate', "Rounding error takes over."], ['less accurate', "Right. Rounding error takes over."], ['exactly right', "Rounding error takes over."]], a: 1, beat: 5 },
    { q: "Euler's method with a time step of three time constants, on a system that really settles smoothly, gives…", o: [['numbers that grow without limit', "Right. Above twice τ it explodes."], ['a slightly rough but correct curve', "Above twice τ each step overshoots further than the last."], ['the exact answer', "Only in the limit of tiny steps."]], a: 0, beat: 5 }
  ]
};
let TRY_F8 = { fail: false, surprise: false };
const CODE_F8 = { title: 'Newton in Python', code: 'def area_ratio(M, g=1.4):\n    return (1 / M) * ((2 / (g + 1)) * (1 + (g - 1) / 2 * M**2)) ** ((g + 1) / (2 * (g - 1)))\n\ndef d_area_ratio(M, g=1.4):\n    return area_ratio(M, g) * (M**2 - 1) / (M * (1 + (g - 1) / 2 * M**2))\n\ndef newton(target, M, tol=1e-10, max_steps=50):\n    for k in range(max_steps):\n        step = (area_ratio(M) - target) / d_area_ratio(M)\n        M = M - step\n        if abs(step) < tol:\n            return M, k + 1\n    raise RuntimeError("did not converge")\n\nprint(newton(2.0, ‹M0›))        # start guess', scr: { M0: [2.0, .05, 3.5, .05, 2] },
  out: p => { const r = newtonPy(2, p.M0); return isFinite(r[0]) ? `(${pyFloat(r[0])}, ${r[1]})` : 'RuntimeError: did not converge'; }, file: 'F07_newton_area_mach.ipynb' };

/* ------------------------------------------------------------------ f13 */
L.f13 = {
  hook: [
    sy(1, "You are on a hillside in thick fog and want the lowest point of the valley. You can't see it. You can feel which way the ground slopes under your boots. So you step downhill, and again, and again."),
    ['foggame', 1]
  ],
  intu: [
    ins(1, 'f13'),
    sy(1, "Shapes are illustrative. Real design spaces have hundreds of dimensions.", { small: true }),
    sy(1, "Downhill steps are cheap and can be fooled. The swarm tries designs all over the map, keeps the best, breeds variations, and repeats, as evolution does. It finds the true valley nearly every time and pays for it with ten times as many tests. When one test is a week on a supercomputer, that matters."),
    pr(2, { id: 'zig', ww: true, q: "In the long narrow valley, with a big step size, which path does steepest descent take?", o: ['Straight down the valley floor', 'A zig-zag from wall to wall', 'A spiral'], a: 1, act: 'f13zig',
      r: ["A zig-zag.", "The steepest way down points across a narrow valley, not along it. So the path bounces between the walls and crawls. Steepest is not fastest. Momentum, or methods that sense curvature, fix this."] }),
    pr(2, { id: 'wall', ww: true, q: `With the wing limit on (fan no bigger than ${fmt(F13.WING, 1)} m), where is the best allowed design?`, o: ['In the middle of the allowed region', 'Pressed against the limit', 'At the false bottom'], a: 1, act: 'f13wall',
      r: ["Against the limit.", "The best engine is almost always the one just barely not breaking a rule: a temperature, a stress, a ground clearance. The Boeing 737's engines show it: its LEAP-1B fan is about 1.76 m across where the Airbus A320neo's LEAP-1A is about 1.98 m, because the 737 sits closer to the ground."] })
  ],
  eng: [
    sy(2, `Why does a bigger fan save fuel? Thrust is mass flow times speed change. Push a lot of air gently, or a little air violently: same thrust, but the violent jet carries away far more wasted energy. At cruise my wasted jet power is ${fmt(F13.A, 1)}/D² megawatts. Bigger D, less waste.`),
    sy(2, "Why not make the fan enormous? Weight, drag, and the ground. Optimisation is the honest arithmetic of that argument."),
    fa(2, [[fmt(F13.etaP(F13.WING) * 100) + '%', '', `propulsive efficiency of a ${fmt(F13.WING, 1)} m fan at my cruise thrust`], [fmt(F13.etaP(ENG.D) * 100) + '%', '', `with my ${NUM.D} m`]])
  ],
  maths: [
    ['steps', 2, [
      [2, 'Three words', "The _objective_ is what you want small. The _design variables_ are what you may change. The _constraints_ are the rules.", '', ''],
      [2, 'The waste', `Jet power thrown away is thrust squared over twice the mass flow, and mass flow grows with fan area. At my cruise point, ${NUM.hCr} m and Mach ${NUM.MCr}: F = ${NUM.Fcr} kN, ρ = ${NUM.rhoCr} kg/m³, V₀ = ${NUM.V0cr1} m/s:`, `P_{waste} = \\f{F^2}{2ṁ} ,  ṁ = ρ V_0 \\f{π D^2}{4}  →  P_{waste} = \\f{${fmt(F13.A, 2)}}{D^2} MW`, ''],
      [2, 'The penalty (a toy figure)', `${fmt(F13.k, 2)} MW of extra thrust power per metre of fan diameter for weight and drag.`, `f(D) = \\f{${fmt(F13.A, 2)}}{D^2} + ${fmt(F13.k, 2)} D`, ''],
      [2, 'At the bottom, the slope is zero', '', `f′(D) = −\\f{${fmt(2 * F13.A, 2)}}{D^3} + ${fmt(F13.k, 2)} = 0  →  D = (${fmt(2 * F13.A, 2)}/${fmt(F13.k, 2)})^{1/3} = ${fmt(F13.Dopt, 2)} m`, `And f = ${fmt(F13.fopt, 2)} MW. That is my own fan: my designers sat me at the bottom of this valley.`],
      [2, 'If you could not solve that: step downhill', `With α = 0.2 from 2.0 m: ${F13SEQ.slice(0, 5).map(d => fmt(d, 3)).join(', ')} … ${fmt(F13.Dopt, 2)}.`, 'D_{new} = D − α f′(D)', ''],
      [3, 'Step size', `Too small crawls. Too big overshoots. Beyond α = 2/f″ it diverges; here f″ = ${fmt(F13.d2(ENG.D), 3)} at the optimum, so the limit is ${fmt(F13.alim, 2)}.`, '', ''],
      [3, 'Many variables', "The slope becomes a vector, the _gradient_ ∇f, pointing straight uphill. Curvature becomes a matrix; its eigenvalues are the valley's widths. Quasi-Newton methods (BFGS) estimate that matrix from the steps taken and stop zig-zagging.", '', ''],
      [3, 'Constraints have prices', `Hold the fan at ${fmt(F13.WING, 1)} m. The slope there, f′ = ${fmt(F13.df(F13.WING), 2)} MW per metre, is the price of the rule: each extra centimetre of allowed diameter would save ${fmt(F13.price, 1)} kW. That price is a _Lagrange multiplier_.`, '', ''],
      [4, 'The adjoint trick', "A flow solution u satisfies R(x, u) = 0 for design x. Solve one extra linear system, and every slope follows:", '(∂R/∂u)^T λ = (∂f/∂u)^T ,  \\f{df}{dx} = \\f{∂f}{∂x} − λ^T \\f{∂R}{∂x}', '', { ww: "The cost of that extra solve does not depend on how many design variables there are. Ten or ten million, the whole gradient costs about one more simulation. This is what made shape optimisation of blades practical." }],
      [4, 'When there are several objectives', "Fuel, noise, weight: no single best, only a frontier of trade-offs where improving one worsens another (the Pareto front).", '', '']
    ]],
    ['worked', 1, 'Five downhill steps', [[`f′(2.0) = −${fmt(2 * F13.A, 2)}/8 + ${fmt(F13.k, 2)} = ${fmt(F13.df(2), 3)}`, ''], [`D = 2.0 + 0.2 × ${fmt(-F13.df(2), 3)} = ${fmt(F13SEQ[1], 3)}`, ''], [`f′(${fmt(F13SEQ[1], 3)}) = ${fmt(F13.df(F13SEQ[1]), 3)}  →  D = ${fmt(F13SEQ[2], 3)}`, `Then ${F13SEQ.slice(3, 6).map(d => fmt(d, 3)).join(', ')}.`]]]
  ],
  tries: [
    { lv: 2, kind: 'alpha', q: `Choose a step size α that gets from 2.0 m to within 0.01 m of the best (${fmt(F13.Dopt, 2)} m) in six steps. Slide α and watch the steps land, then Check.`, read: () => TRY_F13.alpha,
      right: `Right. α = 0.6 gets within 0.01 m in ${F13N(.6)} steps, 1.0 in ${F13N(1)}. Bigger steps get there faster, until they get too bold.`, hints: ["α = 0.2 is far too timid.", "Try something between 0.5 and 0.8."] },
    { lv: 2, q: `The wing allows only a ${fmt(F13.WING, 1)} m fan. How much more power is wasted than at the ${NUM.D} m optimum, in kW?`, unit: 'kW', ans: Math.round(F13.cost), lo: Math.round(F13.cost) - 3, hi: Math.round(F13.cost) + 4, slips: [[+F13.f(F13.WING).toFixed(3), .01, `That is f(${fmt(F13.WING, 1)}) itself, in MW. Subtract f at the optimum, ${fmt(F13.fopt, 3)} MW, and give the answer in kW.`]],
      right: `Only ${fmt(F13.cost)} kW out of ${fmt(F13.fopt * 1000)}: ${fmt(F13.cost / F13.fopt / 10, 1)}%. The bottom of a valley is flat. Near an optimum you can move a design a long way for almost nothing, and engineers spend that slack on everything the model left out.`, rightWW: true, hints: [`Work out f(${fmt(F13.WING, 1)}) and f(${NUM.D}).`, `f(${fmt(F13.WING, 1)}) = ${fmt(F13.f(F13.WING), 3)} MW, f(${NUM.D}) = ${fmt(F13.fopt, 3)} MW.`],
      how: [[`f(${fmt(F13.WING, 1)}) − f(${NUM.D}) = ${fmt(F13.f(F13.WING), 3)} − ${fmt(F13.fopt, 3)} = ${fmt(F13.f(F13.WING) - F13.fopt, 3)} MW = ${fmt(F13.cost)} kW`, '']] },
    { lv: 3, kind: 'stage', q: "On the terrain, wing limit on: find the best allowed design (run downhill or the swarm), then Check.", read: () => TRY_F13.wallBest,
      right: `Right. On the wall at D = ${fmt(F13.WING, 1)} m, OPR about 44.5.`, hints: ["Switch on the wing limit, then run.", "The best point slides along the wall."] }
  ],
  deeper: [
    dp(3, 'Methods that feel curvature', "Newton-type methods take the curvature into account and walk straight down long valleys.", ['Nocedal & Wright · *Numerical Optimization* (2nd ed., 2006) · chapters 3 and 6']),
    dp(4, 'Adjoints in aerodynamics', "The adjoint method turned whole-wing and whole-blade shape optimisation from fantasy to routine.", ['Jameson · "Aerodynamic design via control theory" · *J. Scientific Computing* 3 (1988)', 'Giles & Pierce · "An introduction to the adjoint approach to design" · *Flow, Turbulence and Combustion* 65 (2000)']),
    dp(4, 'Whole-system design', "Engine, wing and mission optimised together.", ['Martins & Ning · *Engineering Design Optimization* (2021)', 'Gray et al. · "OpenMDAO: an open-source framework for multidisciplinary design, analysis, and optimization" · *Struct. Multidisc. Optim.* 59 (2019)', 'Deb et al. · "A fast and elitist multiobjective genetic algorithm: NSGA-II" · *IEEE Trans. Evol. Comput.* 6 (2002)']),
    dp(5, 'Where adjoints break', "In chaotic, turbulence-resolving simulations the ordinary adjoint grows without bound, because nearby solutions diverge. Getting useful gradients from chaos, and optimising when inputs are uncertain, are open problems.", ['Wang, Hu & Blonigan · "Least squares shadowing sensitivity analysis of chaotic limit cycle oscillations" · *J. Comput. Phys.* 267 (2014)'])
  ],
  quiz: [
    { q: "The gradient of a function points…", o: [['straight uphill, so we step the opposite way', "Right."], ['towards the lowest point of the whole map', "It only knows the local slope."], ['along the valley floor', "Across the valley, in a narrow one: that is the zig-zag."]], a: 0, beat: 0 },
    { q: "A step size that is too large makes downhill stepping…", o: [['overshoot, and possibly get worse every step', "Right. Beyond 2/f″ it diverges."], ['slower but safe', "That is a step that is too small."], ['stop at once', "It keeps going, badly."]], a: 0, beat: 3, step: 6 },
    { q: "Downhill stepping is guaranteed to find…", o: [['a valley bottom near where it started, not necessarily the best one', "Right. Remember the fog."], ['the best design anywhere', "Only if there is just one valley."], ['nothing useful', "It finds a local best, which is often useful."]], a: 0, beat: 0 },
    { lv: 4, q: "With an adjoint, the gradient with respect to 1,000 shape variables costs about ___ the gradient for 10.", o: [['the same as', "Right. One extra solve either way."], ['100 times', "That is how finite differences would scale."], ['1,000 times', "That is how finite differences scale with variables, not adjoints."]], a: 0, beat: 3, step: 9 },
    { q: "Real engine optima usually sit…", o: [['on one or more limits', "Right."], ['well inside every limit', "If no limit bit, you could keep improving."], ['at a random place', "There is nothing random about it: the limits decide."]], a: 0, beat: 1 }
  ]
};
let TRY_F13 = { alpha: null, wallBest: null };

/* ------------------------------------------------------------------ f11 */
L.f11 = {
  hook: [
    sy(1, "A beach looks like one smooth surface from the dunes, though it is made of grains. Metal and air are made of atoms, but at my scale we may treat them as smooth stuff and ask what any tiny cube of it is feeling. That smoothing is the _continuum_ idea, and it is astonishingly good: even at cruise altitude an air molecule travels only about 0.2 thousandths of a millimetre between collisions."),
    pr(1, { id: 'chalk', ww: true, q: "Twist a stick of chalk until it snaps. What does the break look like?", o: ['Straight across', 'A 45° spiral', 'Split lengthways'], a: 1, act: 'f11chalk', chart: 'chalk',
      r: ["A 45° spiral.", "Twisting is pure shear. But look at the very same material along directions turned by 45° and it is pure tension one way and compression the other. Chalk is weak in tension, so it tears along that line. Whether a stress is 'shear' or 'tension' depends on how you hold your head. We need an object that does not: the stress _tensor_."] })
  ],
  intu: [
    sy(1, "Picture a fan blade with a titanium root, and cut a tiny cube out of it. On each face the neighbouring metal pulls (normal stress) and drags sideways (shear stress). Now turn the cube without changing the metal. The arrows change. The state does not."),
    ins(1, 'f11'),
    sy(1, "Find the angle where the shear arrows vanish. Those faces feel only push or pull. Their directions are the _principal directions_, and the pushes are the _principal stresses_: the eigenvectors and eigenvalues of the stress matrix, straight from tool 4."),
    sy(2, "Under water the circle shrinks to a dot: the same squeeze on every face, no shear at any angle. That is what pressure is. And a fluid is, by definition, stuff that cannot hold a shear while standing still. Try the Deep water preset.", { ww: true }),
    pr(2, { id: 'ring', ww: true, q: "Two rings of the same alloy spin with the same rim speed. One is twice the diameter. Which is more highly stressed?", o: ['The big one', 'The small one', 'Neither'], a: 2, act: 'f11ring',
      r: ["Neither. Size cancels: σ = ρ v².", "The stress in a free spinning ring is density times rim speed squared. At my HP rim speed, 330 m/s, a plain nickel ring would carry 892 MPa, roughly nine-tenths of what the alloy can take at temperature. That is why discs are not rings: the thick hub near the centre, moving slowly, helps carry the rim."] })
  ],
  eng: [
    fa(3, [[fmt(SX11), 'MPa', `pull at a titanium root carrying my fan blade's ${NUM.pullR} kN over 40 cm²`], ['about 900', 'MPa', 'yield strength of a titanium alloy'], ['892', 'MPa', 'a free ring at my HP rim speed']]),
    sy(3, "My own fan blades are carbon fibre with a titanium edge. Carbon fibre comes in layers, each strong along its fibres, so it has no single yield strength. The cube here is worked as if the root were titanium, as in many other engines, carrying the same pull.", { small: true }),
    sy(3, "Real points in me feel everything at once: centrifugal pull, gas bending, twist, thermal squeeze. The tensor adds them honestly, and one number distilled from it (von Mises stress) is compared with the metal's strength."),
    sy(3, "The same object describes my air. Its stress is pressure plus a viscous part proportional to how fast neighbouring layers slide. Put that into the momentum law and the Navier-Stokes equations appear.")
  ],
  maths: [
    ['steps', 3, [
      [3, 'Stress is force per area, but which area?', "The answer depends on the direction of the cut. So stress needs two directions: the face's and the force's.", '', ''],
      [3, "Cauchy's rule", "Give me a cut with unit normal n and I return the force per area on it:", 't = σ n', "A matrix times a vector. The stress tensor is a machine that eats a direction and returns a force."],
      [3, 'It is symmetric', "Otherwise a tiny cube would spin itself up from nothing. Three independent numbers in 2D, six in 3D.", '', ''],
      [3, 'Turning the axes', "With Q a rotation matrix. In 2D this gives the two formulas used by the instrument.", 'σ′ = Q σ Q^T', ''],
      [3, 'Principal stresses', '', 'σ_{1,2} = \\f{σ_x + σ_y}{2} ± \\r{(\\f{σ_x − σ_y}{2})^2 + τ^2}', "Centre plus or minus radius: that is Mohr's circle."],
      [3, 'Why 2θ', "Turn the cube 90° and the x face becomes the y face; on the circle you have gone half-way round. Turn it 180° and nothing physical has changed. A tensor comes back to itself twice per turn.", '', ''],
      [4, 'One number for yielding', "Plane stress:", 'σ_{vM} = \\r{σ_1^2 − σ_1 σ_2 + σ_2^2}', "It measures distortion, ignoring pure squeeze, because pressure alone does not make metals flow."],
      [4, 'Strain', "The symmetric part of how displacement varies. Hooke's law joins the two: σ = C : ε (two constants, E and ν, for ordinary metals; three for my single-crystal turbine blades).", 'ε = ½ (∇u + ∇u^T)', ''],
      [4, 'Index notation', "A repeated index means 'sum over it'. A page of algebra becomes a line.", 't_i = σ_{ij} n_j', ''],
      [4, 'One law for everything', "Mass times acceleration equals the net pull of the surroundings plus body forces. For a solid, σ comes from strain. For a fluid, σ = −p I + 2μ D plus a compression term, and this line becomes Navier-Stokes. Same law. Only the material's rule differs.", 'ρ \\f{Dv}{Dt} = ∇·σ + ρ b', ''],
      [5, 'Large deformation', "When shapes change a lot, 'the' stress splits into several measures, and material laws must not depend on the observer's rotation (objectivity).", '', '']
    ]],
    ['worked', 1, 'A titanium blade root', [
      [`σ_x = ${fmt(SX11, 1)} MPa ,  τ = 60 MPa`, 'Radial pull; twist and gas bending.'], [`\\t{centre} = ${fmt(P11.c, 1)} ,  \\t{radius} = \\r{${fmt(P11.c, 1)}^2 + 60^2} = ${fmt(P11.R, 1)}`, ''], [`σ_1 = ${fmt(P11.s1, 1)} ,  σ_2 = ${fmt(P11.s2, 1)} MPa`, ''], [`θ_p = ½ atan(120/${fmt(SX11, 1)}) = ${fmt(P11.th, 1)}°`, 'The principal angle.'], [`σ_{vM} = \\r{${fmt(SX11, 1)}^2 + 3 × 60^2} = ${fmt(P11.vm, 1)} MPa`, `About ${fmt(P11.vm / 900 * 100)}% of yield.`]
    ]]
  ],
  tries: [
    { lv: 2, kind: 'stage', q: "On the stage, preset 'Blade root': turn the cube until the shear arrows vanish. What angle? Press Check when you are there.", unit: '°', read: () => SIM.f11.params.th, ok: v => (v >= P11.th - 1.17 && v <= P11.th + 1.33) || (v >= P11.th - 91.17 && v <= P11.th - 88.67),
      right: `Right. About ${fmt(P11.th)}°: the principal direction.`, hints: ["Watch the shear readout and aim for zero.", "It is a small positive angle, under 20°."] },
    { lv: 3, kind: 'multi', q: "A bar is pulled with 400 MPa. What is the largest shear stress inside it, and on a plane at what angle?", fields: [['MPa', 200, .02], ['°', 45, .03]],
      right: "Right. Half the pull, on the 45° planes. Ductile metals pulled to failure show exactly those slanted slip lines.", hints: ["Mohr's circle for pure pull has centre 200 and radius 200.", "The top of the circle is at 2θ = 90°."] },
    { lv: 4, q: "A free ring of nickel alloy (8,200 kg/m³) has a rim speed of 330 m/s. Hoop stress, in MPa?", unit: 'MPa', ans: 893, rel: .02, slips: [[2.706, .02, "That is ρv, not ρv²."], [893e6, .02, "That is in pascals. Divide by a million."]],
      right: "Right. About 893 MPa, whatever the ring's size.", hints: ["σ = ρ v².", "8,200 × 330² Pa."], how: [['σ = 8,200 × 330^2 = 893 × 10^6 Pa', '']] }
  ],
  deeper: [
    dp(4, 'When smooth stops being true', "The continuum idea needs the molecules' free path to be tiny compared with the part: the Knudsen number. In me it always is. In the thinnest gas films and at the edge of space it is not."),
    dp(5, 'A tensor we cannot yet predict', "Averaging turbulent flow leaves behind the Reynolds stress, another symmetric tensor, with no exact rule to supply it. Every practical engine simulation models it. Building better models, lately with machine learning constrained by tensor symmetries, is a central open problem.", ['Ling, Kurzawski & Templeton · "Reynolds averaged turbulence modelling using deep neural networks with embedded invariance" · *J. Fluid Mech.* 807 (2016)']),
    rd(3, 'Read', ['Gurtin · *An Introduction to Continuum Mechanics* (1981)', 'Malvern · *Introduction to the Mechanics of a Continuous Medium* (1969)', 'Aris · *Vectors, Tensors and the Basic Equations of Fluid Mechanics* (1962)', 'Batchelor · *An Introduction to Fluid Dynamics* (1967) · chapter 1', 'Holzapfel · *Nonlinear Solid Mechanics* (2000)', 'Timoshenko & Goodier · *Theory of Elasticity*'])
  ],
  quiz: [
    { q: "A bar is in simple tension. A plane cut at 45° through it carries…", o: [['both a pull and a shear, the shear being half the applied stress', "Right."], ['no stress at all', "Turn the cube and the arrows trade, they do not vanish."], ['the full pull and no shear', "That is the cut straight across."]], a: 0, beat: 1 },
    { q: "Mohr's circle for water at rest is…", o: [['a single point', "Right. Pressure: the same on every face, no shear."], ['a circle through the origin', "That would be pure pull."], ['a vertical line', "A circle can shrink to a point, not a line."]], a: 0, beat: 1 },
    { q: "The principal stresses are the ___ of the stress matrix.", o: [['eigenvalues', "Right."], ['diagonal entries', "Only if the axes already happen to be the principal ones."], ['off-diagonal entries', "Those are the shears, which vanish on principal faces."]], a: 0, beat: 3, step: 5 },
    { q: "Same alloy, same rim speed, twice the diameter. The free-ring stress is…", o: [['the same', "Right. σ = ρ v²; size cancels."], ['double', "Size cancels: σ = ρ v²."], ['half', "Size cancels: σ = ρ v²."]], a: 0, beat: 1 },
    { q: "Turn the cube by 30°. The point on Mohr's circle moves round by…", o: [['15°', "Twice, not half."], ['30°', "The circle turns at twice the angle."], ['60°', "Right. 2θ."]], a: 2, beat: 3, step: 6 }
  ]
};

/* ------------------------------------------------------------------ f12 */
L.f12 = {
  hook: [
    sy(1, "Let a drop of ink fall into still water. It does not march outwards; it wanders, blurring as it goes. To describe it you must say how much ink is where, and when: a quantity that depends on place and time together. Equations for such things are _partial differential equations_, and heat in my metal obeys the same one as the ink."),
    pr(1, { id: 'steak', ww: true, q: "Heat takes 4 minutes to reach the centre of a steak 2 cm thick. For a steak 4 cm thick, in the same pan, about how long?", o: ['6 minutes', '8 minutes', '16 minutes'], a: 2, act: 'f12steak',
      r: ["Sixteen.", "Wandering twice as far takes four times as long: diffusion time goes with thickness squared. It is the most useful fact about heat you will ever learn."] })
  ],
  intu: [
    ins(1, 'f12a'),
    sy(1, "My ceramic coating, a fifth of a millimetre thick, knows about a throttle change in a tenth of a second. My discs, a hundred millimetres of nickel, find out over the next ten minutes. Skin fast, bones slow. That mismatch is the re-slam rub from tool 9."),
    sy(2, "Watch the bars. Any shape is a sum of smooth waves, and heat flow shrinks each wave at its own pace: the wave with n humps fades n² times faster. Fine detail dies first. Diffusion is a blur filter."),
    ins(2, 'f12b'),
    pr(2, { id: 'gibbs', ww: true, q: "Keep adding waves to build a perfectly sharp step. The overshoot at the corner…", o: ['Shrinks to nothing', 'Stays about 9% of the jump, for ever', 'Grows'], a: 1, act: 'f12gibbs',
      r: ["It gets narrower, never lower.", "Smooth waves and sharp corners never fully agree. This is the Gibbs effect, and it is why shock waves are so awkward to simulate with smooth functions."] })
  ],
  eng: [
    fa(3, [['0.1', 's', 'coating responds'], ['about 4', 'min', "time constant of a disc's core"], ['about 13', 'min', 'until a disc has settled']]),
    sy(3, "This is why a cold engine is warmed before full power is used for long, why a shut-down engine is cooled gently, and why my tip gaps wander for minutes after every throttle move."),
    sy(3, "The air inside me obeys bigger cousins of the same equation: the Navier-Stokes equations, which carry, spread and squeeze momentum and heat all at once. Nobody can solve them on paper for a real engine. Tools 10 and 13 are how it is done.")
  ],
  maths: [
    ['steps', 3, [
      [3, 'Balance for a thin slice', "Heat stored = heat in − heat out.", 'ρ c \\f{∂T}{∂t} = −\\f{∂q}{∂x}', ''],
      [3, "Fourier's law", "Heat flows down the temperature slope. Together, with α = k/(ρc):", 'q = −k \\f{∂T}{∂x}  →  \\f{∂T}{∂t} = α \\f{∂^2T}{∂x^2}', ''],
      [3, 'Read it in words', "A point warms when its neighbours are, on average, hotter than it is: when the profile curves upwards. Peaks sink, hollows fill, and a straight line stays put.", '', ''],
      [3, 'The answer without solving', "The only way to make a time out of a thickness L and α (m²/s) is", 't ~ \\f{L^2}{α}', "Tool 1's unit trick."],
      [4, 'Separate space from time', "Try T = X(x) G(t). Each side must equal the same constant, which forces sines in space and decaying exponentials in time.", 'T = T_s + \\S b_n sin(nπx/L) e^{−n^2π^2αt/L^2}', ''],
      [4, 'Finding the ingredients', '', 'b_n = \\f{2}{L} \\I (T_0 − T_s) sin(nπx/L) dx', "This is a dot product between functions. The sines are perpendicular to each other, exactly like the axes of tool 4."],
      [4, 'On a grid', "Stable only if αΔt/Δx² ≤ ½. Halve the spacing and you need four times as many time steps.", 'T_i ← T_i + \\f{αΔt}{Δx^2} (T_{i+1} − 2T_i + T_{i−1})', ''],
      [4, 'Three families', "Heat-like equations smooth. Wave-like equations carry. Balance-like equations settle everything at once.", '\\f{∂^2p}{∂t^2} = c^2 \\f{∂^2p}{∂x^2}', '', { ww: "Steady flow switches family at Mach 1: in (1 − M²) φ_xx + φ_yy = 0 the sign of the first term flips. Below Mach 1 a disturbance is felt everywhere, even upstream. Above it, news travels only downstream, inside a cone. Same air, different mathematics. That is why a choked nozzle shields me from whatever happens behind it." }],
      [5, 'Spectral methods', "Represent the solution by a sum of global smooth functions (Fourier modes, or Chebyshev polynomials when the ends are walls) and differentiate each exactly. For smooth solutions the error falls like e^(−cN), not like 1/N²: twenty well-chosen points can beat thousands. The fast Fourier transform makes it affordable. The first trustworthy simulations of turbulence were built this way.", '', '']
    ]],
    ['worked', 1, 'How long must a disc soak?', [['τ_1 = \\f{L^2}{π^2 α} = \\f{0.01}{9.87 × 4 × 10^{−6}} = 253 s', 'Bore width L = 0.10 m, α = 4 × 10⁻⁶ m²/s.'], ['3 τ_1 ≈ 760 s ≈ 13 min', 'Settled to 5%.']]]
  ],
  tries: [
    { lv: 2, q: "A coating is made twice as thick: 0.4 mm instead of 0.2. Its response time is multiplied by…", unit: '×', ans: 4, abs: .01, slips: [[2, .01, "Time goes with thickness squared, not thickness."]], right: "Right. Twice as thick, four times as slow.", hints: ["t ~ L²/α.", "2² = ?"] },
    { lv: 3, q: "A nickel-alloy wall is 3 mm thick (α = 4 mm²/s). Its time constant τ₁, in seconds?", unit: 's', ans: 0.228, rel: .03,
      slips: [[2.25, .02, "You left out π². The slowest sine wave has a half-wavelength L, so τ₁ = L²/(π²α)."]], right: "Right. A quarter of a second.", hints: ["τ₁ = L²/(π² α), in metres and m²/s.", "(0.003)² / (9.87 × 4 × 10⁻⁶)."],
      how: [['τ_1 = \\f{0.003^2}{9.87 × 4 × 10^{−6}} = 0.228 s', '']] },
    { lv: 4, kind: 'choice', q: "Break the solver (cell below): what is the largest stability ratio that stays stable?", o: ['0.25', '0.5', '1.0'], ans: 1,
      right: "Right. Above one half, each grid point overshoots its neighbours' average and the error doubles back on itself every step.", hints: ["Scrub the ratio in the cell and watch the plot.", "It goes wrong somewhere between 0.5 and 0.55."] }
  ],
  deeper: [
    cd(4, 'f12'),
    rd(4, 'Read', ['Strauss · *Partial Differential Equations: An Introduction*', 'Carslaw & Jaeger · *Conduction of Heat in Solids* (2nd ed., 1959)', 'LeVeque · *Finite Difference Methods for Ordinary and Partial Differential Equations* (SIAM, 2007)']),
    dp(5, 'Spectral accuracy in practice', "Thirty lines of code reproduce the e^(−cN) error curve; notebook F10 has them.", ['Trefethen · *Spectral Methods in MATLAB* (SIAM, 2000)', 'Boyd · *Chebyshev and Fourier Spectral Methods* (2nd ed., 2001)', 'Canuto, Hussaini, Quarteroni & Zang · *Spectral Methods: Fundamentals in Single Domains* (2006)']),
    dp(5, 'Turbulence, computed exactly', "Direct numerical simulation resolves every eddy. Its cost grows roughly as Reynolds number cubed, so whole-engine conditions are far out of reach, and choosing what to resolve and what to model is the research frontier.", ['Kim, Moin & Moser · "Turbulence statistics in fully developed channel flow at low Reynolds number" · *J. Fluid Mech.* 177 (1987)', 'Orszag · "On the elimination of aliasing in finite-difference schemes by filtering high-wavenumber components" · *J. Atmos. Sci.* 28 (1971)', 'Cooley & Tukey · "An algorithm for the machine calculation of complex Fourier series" · *Math. Comp.* 19 (1965)'])
  ],
  quiz: [
    { q: "The heat equation says a point gets warmer when…", o: [['its neighbours are, on average, hotter than it is', "Right."], ['it is hotter than its neighbours', "Then it cools."], ['the temperature profile is a straight line', "A straight line stays put."]], a: 0, beat: 3, step: 3 },
    { q: "Make a wall three times thicker. It takes about ___ as long to heat through.", o: [['three times', "Time goes with thickness squared."], ['six times', "Time goes with thickness squared: 3² = 9."], ['nine times', "Right. 3²."]], a: 2, beat: 0 },
    { q: "As heat spreads, which features of a temperature profile vanish first?", o: [['Sharp, fine wiggles', "Right. The n-th wave fades n² times faster."], ['the broad overall hump', "That one lasts longest."], ['all at the same rate', "Each wave fades at its own rate, n²."]], a: 0, beat: 1 },
    { q: "Building a sharp step from more and more sine waves, the overshoot at the corner…", o: [['stays at about 9% of the jump', "Right. Gibbs."], ['shrinks to zero', "It gets narrower, never lower."], ['doubles', "It stays at about 9%."]], a: 0, beat: 1 },
    { lv: 5, q: "For a smooth problem, doubling the number of points in a spectral method makes the error…", o: [['halve', "Spectral methods are far better than first order."], ['fall to a quarter', "That is a second-order finite-difference method."], ['fall by many orders of magnitude', "Right. Exponential convergence."]], a: 2, beat: 3, step: 9 }
  ]
};
const CODE_F12 = { title: 'Break the solver', code: 'import numpy as np\nL, alpha, n = 0.10, 4e-6, 51                 # 100 mm of nickel alloy, 51 grid points\nx = np.linspace(0, L, n); dx = x[1] - x[0]\ndt = ‹r› * dx**2 / alpha                   # stability ratio\nT = np.full(n, 20.0); T[0] = T[-1] = 600.0   # cold disc, hot faces\nt = 0.0\nwhile t < 253:                               # one time constant\n    T[1:-1] += alpha * dt / dx**2 * (T[2:] - 2 * T[1:-1] + T[:-2])\n    t += dt\nprint(f"centre: {T[n // 2]:.0f} C after {t:.0f} s")', scr: { r: [0.4, .10, .80, .05, 2] },
  out: p => { const r = ftcs(p.r); return `centre: ${fmtPy(r.centre)} C after ${Math.round(r.t)} s`; }, plot: 'ftcs', file: 'F10_heat_equation_fft.ipynb' };
const fmtPy = v => { if (!isFinite(v)) return v > 0 ? 'inf' : v < 0 ? '-inf' : 'nan'; const a = Math.abs(v); if (a < 1e21) return (v < 0 ? '-' : '') + Math.round(a).toLocaleString('en-US').replace(/,/g, ''); return (v < 0 ? '-' : '') + BigInt(Math.round(a / Math.pow(10, Math.floor(Math.log10(a)) - 15))).toString() + '0'.repeat(Math.floor(Math.log10(a)) - 15); };
const pyFloat = v => { let s = String(v); if (!/[.e]/.test(s)) s += '.0'; return s; };
