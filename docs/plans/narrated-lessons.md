# Deep learning units: plan (v2)

Status: rewritten 2026-12-13 after a five-reviewer evaluation (learning science, learner playtest, research on other courses, production and architecture, devil's advocate). The owner approved the new method and the m1 proof.
Proof unit: `modules/05-turbomachinery/lessons/m1/` (Euler's equation and velocity triangles; moved from `docs/lessons/turbo/m1/` in P1a, which now redirects).
v1 episodes, kept as material for re-cutting: `docs/lessons/foundations/f1-1` to `f1-3`.

## 1. The decision

**Lessons explain. Practice is the depth.**

v1 made the narrated lesson the whole product. The reviewers agreed that this alone doesn't build depth:

- In MOOC data, each practice activity was linked to about 6 times more learning than each video watched (Koedinger et al. 2015).
- Mixed practice scored 61% against 38% for blocked practice on a test a month later (Rohrer 2020).
- Courses that build real skill (Math Academy, step-based tutors, textbook problem sets) put the learner's time into solving problems, with review spaced over days.
- v1's three episodes had about 1.5 practice items per idea and no derivations by the learner. They reached school year 9–10, and moved slower than the old module.

So every concept becomes a **unit**. Each unit has four parts and a mastery gate:

| Part | Time | What the learner does |
|---|---|---|
| 1. Review | 3–5 min | Mixed questions from earlier units that are due today (spaced review, §5) |
| 2. Watch | ≤ 4 min | Hook, predict, then a short narrated board that names and refutes the usual misconception. The learner does at least one line of the derivation |
| 3. Practise | 10–15 min | A ladder for each skill. Fresh numbers every time, on many machines, not only ESN 011 |
| 4. Do | 5 min | A goal-set design task on a live model, e.g. "find the lowest fan rpm that still passes de Haller" |

The unit is **mastered** when the learner gets every skill right 3 times in a row with no hints and passes the design task. Mastered skills then come back in review after 1, 3, 10 and 30 days.

## 2. Rules for every unit

**Kept from v1. The reviewers found these work:**

1. **Hook on a stake, and the hook is the calculation.** Gimli works because the learner redoes the fuel sum. A real event that is only decoration gets cut. Real events cite their official report.
2. **Predict before you're told.** A guess is never marked wrong. It is recorded and compared with the answer.
3. **Wrong-answer replies name the mistake.** Every calculation lists its likely slips, e.g. "you converted rpm twice". They are matched to the nearest trap, not the first one in the list. Near misses get "close, be more precise".
4. **Units travel with every number, and every answer gets a sense check** (v1 rule 9, unchanged).

**New:**

5. **The learner produces, not just recognises.** Each Watch has at least one line the learner derives, checked as a formula (§4). Answers are typed, not picked. Multiple choice is for predictions and concept checks only.
6. **Fade the help.** The ladder is: worked example with the last step blank, then the last two steps blank, then the learner works alone. Hint 3 gives the method, not the keystrokes.
7. **Vary the surface.** Practice problems use many machines (fans, compressors, turbochargers, turbines, pumps) so the skill transfers. ESN 011 is the story, not the only example.
8. **One channel per sentence.** Voice plus a diagram. Captions are off by default while the voice plays, with a transcript toggle. Cards carry a headline and a number, never the spoken sentence.
9. **The learner sets the pace.** Next is pressed by the learner. Auto-advance is opt-in. Spoken sentences stay at 20 words or fewer. Lone letters are spoken as names: "the blade speed U".
10. **Every number is computed. No typed digits.** A unit declares `calc` (named values from JetRef and declared assumptions) and `lit` (the few literal numbers it allows). The checker rejects any number in narration, board, card or choices that doesn't come from one of them. Claims such as "the tip is supersonic" are `asserts` that the checker evaluates.
11. **Refereed against the engine model.** Every ESN 011 value a unit computes by the learner's method is checked by `check.mjs` against `knowledge-tree/src/physics-model.js` within a stated tolerance.
12. **Depth is defined by exit tasks, per level:**
    - **L1–2:** calculate the quantity by hand, with units and a sense check.
    - **L3:** a multi-step calculation across components, e.g. a stage from FPR to blade angles.
    - **L4:** derive the relation, and do a design within constraints that needs iteration.
    - **L5:** reproduce a published result on the course's model, then extend it, with a written design note as the deliverable. This replaces the v1 "seminar".

## 3. Building blocks

| Block | Where | What it does |
|---|---|---|
| Watch player | `docs/lessons/player/player.js` | Animated board, pictures, voice. Asks of type choice, guess, number and formula. Captions toggle and learner pacing |
| Skill bank | runtime `docs/lessons/player/skills-runtime.js`; skills per unit in `modules/NN/lessons/<unit>/skills.js` | One generator per skill. Each returns a problem with given values, a solution chain (each step's value, unit and formula), traps and hints. Every unit registers its skills with the runtime, which is what allows mixed review. Skill ids are frozen (`docs/lessons/skill-ids.json`; renames go in `docs/lessons/skill-migrations.json`) |
| Practice engine | `docs/lessons/player/practice.js` | Fading ladder, mastery streak, spaced-review queue, design tasks. State in `localStorage` (`jet-lessons-practice`) |
| Review page | `docs/lessons/review/` | Every due item, mixed across units |
| Checker | `docs/lessons/check.mjs` (in `tools/test.mjs`) | v1 checks plus rule 10 (number binding), asserts, referee (rule 11), and 300 seeded runs of every generator: finite values, chain consistent, traps don't collide with the answer. Every failure has a code; m1's panel failure classes are checks `M1C-01`… (`docs/lessons/check-m1c.mjs`); a unit waives a code for its own skill only in its `check-allow.json`, with a reason |

## 4. Question types

- **Number**, with scratch pad, calculator, value chips, a 3-step hint ladder, traps, and a "close" message.
- **Formula.** The learner types an expression, e.g. `w*(r2*V2 - r1*V1)`. It is checked by evaluating both expressions at 6 random points with the calculator's own parser (never `eval`). Traps can be formulas too, e.g. a sign slip.
- **Choice.** One retry before the explanation.
- **Guess.** Never marked; the answer is revealed.
- **Design task.** A live picture with a slider or input and a target. It is checked against the model.

## 5. Progress and review

- **Per skill:**
  - ladder stage (0 worked, 1 faded, 2 alone)
  - current streak
  - mastered flag
  - review box (1, 3, 10, 30 days)
  - due date
- **Missing a review question** sends the skill back to the faded stage of its ladder.
- **Stays in the lessons area for now.** The progress is local to the lessons area. Joining it to course progress (`kit/course`, `jet-tree-learned`) is a kit change request (§7).

## 6. Production

| Wave | What | Units | Effort |
|---|---|---|---|
| 0 | Platform: player v2, skill bank, practice engine, review page, checker v2 | n/a | done in the m1 proof (prototype quality) |
| 1 | **Proof: m1 Euler and velocity triangles.** Owner plays it, then decides | 1 | done; owner review about 45 min |
| 2 | Platform hardening through the conductor (§7): kit move, build inlining, tests in `tools/test.mjs`, course progress | n/a | 3–4 weeks |
| 3 | **Main story path first.** The 30–40 concepts on the main path (f1–f4, t1–t6, c1–c7, m1–m6, b1–b3, s1, s11), one unit each | 35 | about 5 h per unit, about 4–5 weeks |
| 4 | Remaining L1–L4 concepts | about 115 | about 5 h per unit, 3–4 months |
| 5 | L5 research projects | about 20 | about 1 day each |

**Persona panel (owner rule, 2026-12-13):** every unit, and every change to the player, is played by 7 tester personas before it ships (never on the Fable model: owner, 2026-12-17) (`docs/lessons/testing/personas.md`). Their reports are merged into `docs/lessons/testing/<unit>-panel.md` and fixed by severity.

**Before any unit ships:** the module it sits in uses the JetRef numbers. Module 00 still has its own ESN 011 (fan 3.00 m, 330 kN against JetRef's 2.82 m and 306.6 kN, `modules/00-foundations/index.html:1065`). That is for the module 00 lane to fix.

**Honest cost:** about 150 units at about 5 h each is about 750 h. The v1 plan said about 45 days; the production review's estimate for v1 was 1,400–1,800 h. One unit per concept, with short Watch parts, is what brings it down.

## 7. How it gets built (needs the conductor)

v2 stays in `docs/lessons/` as a prototype until the owner accepts the m1 proof. Then it goes through kit change requests:

1. **Move the code.** Player, skill-bank runtime and practice engine go to `kit/lesson/`. Each unit keeps its skill generators in its own folder: `modules/NN/lessons/<unit>/skills.js` (amended 2026-12-20, plan finish-2026-12-20 lane P1a: one file per unit, not per module, so parallel unit lanes in one module never edit the same file). The runtime (`skills-runtime.js`: `sig`, `sigz`, `pick`, `cycle`, `bags`, `LASTV`, … as a frozen API) stays shared; the v1 `f1.*` skills stay in `docs/lessons/foundations/skills.js` until the f1 re-cut. Until P2, the runtime stays in `docs/lessons/player/`: unit pages reach it only through `kit/lesson/paths.js` (`LESSON_RUNTIME`, `UNIT_BASE`), so P2 re-points one file.
2. **Units go inside their module.** They sit behind each concept's **▶ Start unit** button, inlined by the module build, so each page stays one self-contained file. One track, no separate `docs/` course.
3. **Tests.** `check.mjs` (including the referee) runs in `tools/test.mjs`. Page hashes are recorded. QA tier 1 shots cover one board, one practice item and the review page.
4. **Progress.** Mastery and review join `kit/course` progress, with the same storage and `#jp=` union rules. The hub shows "N to review".
5. **JetRef additions.** The m1 proof needs `esn011.design.fanHubTip` (0.30). It is declared as an assumption until then.

## 8. Voice

The browser voice for now (owner's choice), with captions off and a transcript toggle.

Research: modern neural voices teach about as well as a human voice, while older robotic voices teach worse (Craig & Schroeder 2017/2019). Browser voices vary by device. If the proof shows the browser voice is a problem, generate neural audio per step. That means embedding audio to keep a single file, so it waits for §7.

---

## 9. Hook and topic bank (from v1)

The rows below are the v1 episode list. They are kept as a **bank of hooks and topics**, not as the unit list. When each unit is written, its row is re-cut to the v2 template:

- one Watch of at most 4 minutes
- the skills that go into the skill bank
- an exit task at the level the concept is tagged

Any "your-turn" that only asks the learner to recognise something becomes a calculation or design task. Known overlaps (velocity triangles appear in f1-3, f3 and m1) are taught once, in the earliest unit, and reviewed after that.

Each row: the concept, episode count, the **cold open** (the first 20 seconds), **what you work out**, and the **your-turn** question.
Incidents are named here and get their official report cited when the lesson is written. Numbers in brackets come from JetRef at build time.

### Act I · Foundations (F): "The Engine Asks"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| f1 | Algebra, trigonometry & units | 3 | **1983, Gimli Glider:** a Boeing 767 runs out of fuel at 41,000 ft because someone multiplied by the wrong conversion factor. **1999:** Mars Climate Orbiter is lost to pound-force versus newtons. | Ep1 rearranging (pilot, re-opened on the fan tip); Ep2 unit factors as fractions of 1, the Gimli fuel sum done right and wrong; Ep3 trigonometry: the angle the air meets the blade at | Convert ESN 011's take-off fuel flow from kg/s to lb/h, then find the blade inlet angle |
| f2 | Calculus | 3 | The fuel gauge reads full; 4 hours later it reads half. How much did the engine burn at the moment of take-off? The gauge alone can't tell you. | Ep1 the derivative as the speedometer of any quantity; Ep2 the integral as the odometer: fuel burned over a flight; Ep3 the rules (power, chain) done slowly | Integrate a fuel-flow curve over a climb to get fuel burned |
| f3 | Vectors & linear algebra | 2 | A swimmer aims straight across a river and lands 50 m downstream. A fan blade has the same problem with air. | Ep1 adding arrows; the velocity triangle the blade sees; Ep2 matrices as machines that turn arrows, eigenvalues as their favourite directions | Build the relative velocity at ESN 011's fan tip |
| f4 | Ordinary differential equations | 2 | Push the throttle and the engine takes seconds, not milliseconds, to spool up. Why the delay, and why can't the pilot make it go faster? | Ep1 first order: rate depends on how far from the target (a cooling cup of tea, then spool-up); Ep2 second order: springs, damping, overshoot | Find the spool time constant from a recorded spool-up |
| f5 | Newtonian mechanics & statics | 2 | A 300 kN engine hangs from a pylon on four bolts. Which bolt works hardest at take-off? | Ep1 free-body diagrams and F = ma, thrust as a push from the air; Ep2 moments: why the pylon bolts feel the thrust as a twist | Load on each mount bolt at take-off thrust |
| f6 | Dynamics & vibration basics | 2 | **1940, Tacoma Narrows:** a bridge shaken apart by a steady wind. A fan blade lives in that danger every flight. | Ep1 natural frequency from mass and stiffness; Ep2 resonance and damping: why pushing at the right rhythm builds up | Natural frequency of a clamped ruler, then of a blade (simplified) |
| f7 | Probability & statistics | 2 | Of 1,000 identical discs, how many crack before 20,000 cycles? Nobody can tell you which one, but you can say how many. | Ep1 distributions, mean and spread; Ep2 the Weibull curve engineers use for lifing | Read a B1 life (1% failed) off a Weibull plot |
| f8 | Numerical methods | 2 | Some equations can't be rearranged at all: no algebra gives the Mach number in a nozzle from its area. So how does the engine's computer do it 100 times a second? | Ep1 guess and improve: bisection, then Newton-Raphson, step by step; Ep2 stepping forward in time: Euler's method for spool-up | Solve the area-Mach relation for ESN 011's nozzle |
| f9 | Scientific programming in Python | 2 | A calculation you did by hand in 10 minutes, a computer does a million times in a second, but only if you tell it exactly what to do. | Ep1 variables, loops and functions on the tip-speed formula; Ep2 NumPy arrays and a plot of the standard atmosphere | Write a function for tip speed and plot it against rpm |
| f10 | Engineering drawing & CAD | 1 | Two factories, two countries, one blade drawing. The parts must fit to a hundredth of a millimetre. | Views, dimensions, tolerances, and reading a real blade drawing | Spot the missing tolerance on a drawing |
| f13 | Optimisation methods | 2 | A fan blade has 50 numbers that set its shape. Trying every combination would take longer than the universe has existed. | Ep1 downhill in fog: gradient descent; Ep2 constraints and why adjoints make it cheap | Find the optimum pressure ratio on a 1-D curve |
| f11 | Tensor calculus & continuum mechanics | 2 | One rule unifies water in a pipe and steel in a disc. | Index notation, the stress tensor, the balance laws | Write traction from stress and normal |
| f12 | PDEs & spectral methods | 1 (seminar) | How ink spreads, how heat soaks a blade, how sound leaves a nozzle: one family of equations. | Map of wave, heat and Navier-Stokes types; Fourier modes | n/a |

### Act I · Architectures & history (A): "One Fire"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| a1 | Newton's third law & thrust | 2 | A balloon on a string crosses the room in 2 seconds. A 400-tonne airliner leaves the ground on the same idea. | Thrust = mass flow × velocity change, built from F = ma | ESN 011's take-off thrust from its mass flow and jet speed |
| a2 | Anatomy of a gas turbine | 1 | Suck, squeeze, bang, blow: four jobs, all happening at once. | Follow one breath: what each part does to pressure and temperature | Label the stations on a cutaway |
| a3 | Engine station numbering | 1 | Engineers in Derby, Cincinnati and Toulouse all say "station 4" and mean the same place. | The SAE numbering, and why it matters | Place stations 2, 25, 3, 4, 45, 5 on ESN 011 |
| a4 | Turbojet | 1 | **15 May 1941:** the Gloster E.28/39 flies on Whittle's engine. Loud, thirsty, revolutionary. | The simplest cycle and why it's fast but inefficient | Compare jet speed and flight speed |
| a5 | Turbofan & bypass ratio | 2 | Why does a modern airliner engine look like a giant fan with a small engine hidden inside? | Ep1 moving more air more slowly saves fuel; Ep2 bypass ratio and propulsive efficiency | Propulsive efficiency at two bypass ratios |
| a6 | Turboprop & turboshaft | 1 | A helicopter's engine makes almost no thrust at all. So where does all the power go? | Power out of a shaft instead of a jet | Shaft power from a turbine temperature drop |
| a7 | Ramjets, scramjets & pulse jets | 1 | **1944, the V-1:** a pulse jet you could hear coming. The SR-71's J58 became mostly a ramjet at Mach 3. | No compressor: ram compression and its limits | Ram pressure ratio at Mach 2 and Mach 3 |
| a8 | APUs & industrial derivatives | 1 | The small jet engine in an airliner's tail, and the jet engine generating power for a city. | Same core, different jobs | Match engines to their jobs |
| a9 | History: Whittle to the high-bypass era | 2 | Two men, Whittle and von Ohain, invent the same engine in two countries that are about to go to war. | Ep1 1930 to 1960; Ep2 the high-bypass leap: TF39, JT9D, CF6 | Put six engines on a timeline by bypass ratio |
| a10 | Engine families compared | 1 | Three engines, same thrust, wildly different shapes. Why? | Reading a spec sheet: thrust, bypass, pressure ratio, weight | Pick the right engine for three aircraft |
| a11 | Multi-spool & geared architectures | 2 | The fan wants to turn slowly; the turbine wants to turn fast. One shaft can't please both. | Ep1 two and three spools; Ep2 the gearbox in a geared fan | Gear ratio from fan and turbine speeds |
| a12 | Military engines & afterburning | 1 | Afterburner on: thrust jumps by half, fuel burn roughly triples. Worth it? | Reheat and why fighters accept the cost | Thrust gain against fuel cost |
| a13 | Cutaway & teardown study | 1 | A real engine, opened up, and every part named. | Guided teardown of ESN 011 on the 3D stage | Identify 10 parts from a photo |

### Act II · Thermofluids (T): "One Duct"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| t1 | First law & thermodynamic properties | 2 | Pump a bicycle tyre and the pump gets hot. Where did the heat come from? You never lit anything. | Ep1 energy is conserved: work becomes heat; Ep2 enthalpy, the bookkeeping unit for flowing gas | Temperature rise across ESN 011's compressor from its work |
| t2 | Second law & entropy | 2 | Why can't an engine turn all its fuel into thrust? Not "not yet": never. | Ep1 entropy as the arrow of time; Ep2 why losses always add entropy | Entropy rise in a lossy compression |
| t3 | Ideal gas & gas properties | 1 | A spray can goes cold when you use it. The gas did work on the way out. | pV = mRT and cp, cv, gamma | Density at ESN 011's cruise altitude |
| t4 | Fluid statics & Bernoulli | 2 | An airliner's speed is measured by a little tube on its nose with no moving parts. How? | Ep1 pressure with depth; Ep2 Bernoulli and the pitot tube | Airspeed from a pitot reading |
| t5 | Control-volume conservation laws | 2 | Draw a box around the engine. Count what goes in and comes out, and you know its thrust without seeing inside. | Ep1 mass and momentum balances; Ep2 the energy balance | Thrust from a control volume around ESN 011 |
| t6 | Viscous flow & boundary layers | 2 | A blade's surface is mirror-smooth, yet the air right against it is not moving at all. | Ep1 no-slip and the boundary layer; Ep2 laminar to turbulent, and why it matters for drag | Boundary-layer thickness on a blade chord |
| t8 | Compressible flow & isentropic relations | 3 | Above about Mach 0.3, air stops behaving like water. Squeeze it and it heats up and gets denser. | Ep1 the speed of sound; Ep2 total and static values; Ep3 the area-Mach relation: why a nozzle narrows then widens | Total temperature at the inlet at cruise |
| t9 | Shocks & expansion waves | 2 | **Concorde** flew with shock waves standing still in its intakes. Get them in the wrong place and the engine coughs. | Ep1 the normal shock: sudden jumps; Ep2 oblique shocks and expansion fans | Pressure after a normal shock at Mach 2 |
| t10 | Fanno & Rayleigh flow | 2 | A long pipe can choke from friction alone. A combustor can choke from heating alone. | Ep1 friction; Ep2 heat addition | Maximum heat a duct can take before it chokes |
| t11 | Airfoil & cascade aerodynamics | 2 | A blade row is a ring of wings, each one leaning on its neighbours. | Ep1 lift, angle of attack and stall; Ep2 cascades: turning and loss | Turning angle of a compressor cascade |
| t12 | CFD fundamentals | 2 | Engineers fly a new engine thousands of times on a computer before metal is cut. How does the computer "see" air? | Ep1 cells and fluxes; Ep2 meshes, convergence and errors | Spot the unconverged result |
| t7 | Turbulence & its modelling | 2 | Smoke rises straight, then breaks into chaos. No one can predict the chaos, but we can predict its average. | Reynolds averaging and eddy viscosity | Choose a model for three flows |
| t13 | Exergy & loss accounting | 1 | Where does every percent of fuel energy go? A loss budget for ESN 011. | Exergy and the loss breakdown | Rank the losses |
| t14 | High-fidelity CFD: LES & DNS | seminar | Resolving every eddy would take a computer the size of a city. | LES, DNS and where they stand | n/a |

### Act II · Cycle & performance (C): "Where the fuel goes"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| c1 | The thrust equation | 2 | Two engines make the same thrust; one burns 20% less fuel. Same push, different throw. | Ep1 gross and net thrust; Ep2 the pressure term in the nozzle | ESN 011's net thrust at cruise |
| c2 | Ideal Brayton cycle | 2 | Every gas turbine on Earth runs the same four-step loop. | Ep1 the cycle on a T-s diagram; Ep2 efficiency depends only on pressure ratio | Ideal efficiency at ESN 011's pressure ratio |
| c3 | Thermal, propulsive & overall efficiency | 2 | Why are engines getting bigger, not hotter? | Ep1 the three efficiencies; Ep2 why bypass ratio wins propulsive efficiency | Overall efficiency of ESN 011 at cruise |
| c4 | Specific thrust & TSFC | 1 | Airlines buy engines on one number: fuel per unit thrust per hour. | Specific thrust against TSFC, the trade-off | TSFC from fuel flow and thrust |
| c5 | Component losses & polytropic efficiency | 2 | A perfect compressor doesn't exist. Every stage loses a little. Add them up. | Ep1 isentropic efficiency; Ep2 polytropic efficiency and why stage count matters | Exit temperature with losses |
| c6 | Parametric on-design cycle analysis | 3 | You're the performance engineer: choose ESN 011's pressure ratio, bypass ratio and turbine temperature. | Station by station through the whole engine, then freeze the cycle | Freeze a cycle that beats a target TSFC |
| c7 | Off-design & component matching | 2 | The engine was designed for cruise. Now it's a hot day in Dubai at full power. | Ep1 matching flow, work and speed; Ep2 the operating line on the map | Find the new operating point |
| c8 | Ratings & performance maps | 1 | Take-off, climb, cruise: the same engine, three different contracts. | Ratings, flat-rating and the map | Read a rating from a map |
| c9 | Mission analysis & engine sizing | 2 | A 10-hour flight. Size the engine too big and you carry the weight; too small and you can't climb. | Breguet range and sizing | Fuel burn for a mission segment |
| c10 | Transient performance | 1 | Slam the throttle: the compressor edges toward surge as the engine accelerates. | Spool dynamics and the transient path | Spot the surge risk on a transient |
| c11 | Deterioration & gas path analysis | 1 | After 5,000 flights ESN 011 runs 15 degrees hotter for the same thrust. Which part wore out? | Fingerprints of component wear | Diagnose from three sensor shifts |
| c12 | Cycle tools: GasTurb, NPSS, pyCycle | 1 | The tools real engine makers use, and how they do what you just did. | Tool tour; rebuild ESN 011 in pyCycle | Match a pyCycle result |
| c13 | Adaptive cycles & cycle optimisation | seminar | An engine that changes its bypass ratio in flight. | Adaptive cycles, optimisation | n/a |

### Act III · Turbomachinery (M): "The living stage"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| m1 | Euler equation & velocity triangles | 3 | One equation runs every fan, compressor and turbine on Earth. It fits on a napkin. | Ep1 velocity triangles at the fan; Ep2 Euler's work equation derived; Ep3 ESN 011's fan work | Work per kg at the fan tip |
| m2 | Flow coefficient, loading & reaction | 2 | Three numbers tell an expert at a glance whether a stage will work. | Ep1 flow and loading coefficients; Ep2 reaction | Place a stage on a Smith chart |
| m3 | Axial compressors & fans | 2 | Air does not want to go from low pressure to high. The compressor forces it, 1.2 times per stage. | Ep1 stage pressure rise; Ep2 why many small stages | Number of stages for ESN 011's HPC |
| m4 | Compressor maps, stall & surge | 2 | A bang, flames out of the intake, then silence: compressor surge. | Ep1 reading the map; Ep2 stall, surge and the margin | Surge margin from a map |
| m5 | Centrifugal compressors | 1 | Helicopters and small jets throw the air outwards instead of pushing it back. | Radial work and the impeller | Pressure ratio of one centrifugal stage |
| m6 | Axial turbines | 2 | The turbine pulls the most work out of the least metal in the hottest place. | Ep1 turbine triangles; Ep2 loading and efficiency | Stages needed to drive the fan |
| m7 | Loss mechanisms | 2 | Every percent of efficiency is worth millions. Where does it leak? | Profile, secondary, tip-clearance and shock losses | Rank the losses for a stage |
| m8 | 3D blade design | 1 | Why fan blades are twisted, swept and leaned like sculpture. | Twist, sweep, lean | Spot the swept blade's advantage |
| m9 | Meanline & throughflow design | 1 | Designing a compressor before drawing a single blade. | Meanline then throughflow | Meanline estimate for one stage |
| m10 | Turbomachinery CFD | 1 | A simulation of one blade passage, and what it hides. | Mixing planes, unsteady | Read a CFD loss contour |
| m11 | Stall inception & stability control | 1 | Stall starts as a small cell turning around the annulus, a few rotations before disaster. | Modal and spike inception | Spot the precursor |
| m12 | Flutter & forced response | 2 | **Trent 1000, 2016 to 2019:** compressor blades cracking from vibration grounded fleets of 787s. | Ep1 forced response and Campbell crossings; Ep2 flutter | Find the crossing on a Campbell diagram |
| m13 | Unsteady rotor-stator interaction | seminar | Every blade wake slaps the next row thousands of times a second. | Wakes, potential fields, clocking | n/a |

### Act III · Combustion (B): "Fire in a hurricane"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| b1 | Combustion chemistry basics | 2 | Kerosene plus air makes heat, water and CO2. Get the ratio wrong and you make soot or nothing at all. | Ep1 balancing the equation; Ep2 stoichiometric fuel-air ratio | Stoichiometric FAR for kerosene |
| b2 | Flame temperature & equilibrium | 2 | The flame is hotter than any metal can survive, so how does the turbine stay intact? | Ep1 adiabatic flame temperature; Ep2 dissociation caps it | Flame temperature at ESN 011's FAR |
| b3 | Combustor architecture | 1 | A candle in a 300 km/h wind, kept alight for 20,000 flights. | Primary, secondary and dilution zones | Air split across the zones |
| b4 | Chemical kinetics | 2 | Fire takes time. In a combustor, there are only milliseconds. | Ep1 reaction rates and Arrhenius; Ep2 residence time | Is there enough time to burn? |
| b5 | Premixed & diffusion flames | 1 | A gas cooker's blue flame and a candle's yellow one: two different fires. | Premixed against diffusion | Classify four flames |
| b6 | Atomisation & sprays | 1 | Liquid fuel can't burn. It must be smashed into droplets thinner than a hair. | Droplet size and evaporation | Evaporation time of a droplet |
| b7 | Ignition, relight & lean blowout | 2 | **1982, BA 9:** volcanic ash flames out all four engines over Indonesia. The crew relight them. | Ep1 ignition; Ep2 the relight envelope and lean blowout | Is a relight possible at this altitude? |
| b8 | Emissions: NOx, CO, UHC & soot | 2 | Burn hotter for efficiency and you make more NOx. Burn cooler and you make CO. | Ep1 how each pollutant forms; Ep2 the trade-off | Find the sweet-spot temperature |
| b12 | Jet fuels & specifications | 1 | **2008, BA38:** ice in the fuel starves both engines on final approach to Heathrow. | Jet A-1 spec: freezing point, flash point, energy | Why the spec has a freeze limit |
| b13 | Sustainable aviation fuels | 1 | The same engine, a different fuel, up to 80% less lifecycle CO2. | SAF pathways and blend limits | Lifecycle CO2 of a blend |
| b9 | Low-emission combustors | 1 | Lean-burn combustors cut NOx in half, and risk humming themselves apart. | Rich-quench-lean against lean burn | Pick a combustor for a NOx target |
| b10 | Thermoacoustic instabilities | 1 | A flame and a sound wave feed each other until the combustor shakes itself apart. | The Rayleigh criterion | Predict growth or decay |
| b11 | Turbulent combustion modelling | seminar | A flame wrinkled by turbulence faster than anything can resolve. | Flamelets, PDF methods | n/a |
| b14 | Contrails & non-CO2 effects | 1 | A white line in the sky may warm the planet more than the CO2 from the same flight. | Contrail formation (Schmidt-Appleman) | Will this flight make a contrail? |

### Act III · Inlets, nozzles & acoustics (I): "Same push, quieter throw"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| i1 | Subsonic inlets & lip design | 1 | At take-off the inlet sucks air in from the side; at cruise it must slow air down. One lip shape does both. | Capture area and lip design | Capture ratio at take-off and cruise |
| i4 | Nozzles: convergent & C-D | 2 | Why a fighter's nozzle opens and closes like a flower, and an airliner's doesn't. | Ep1 choking; Ep2 convergent-divergent and expansion | Exit Mach for ESN 011's nozzle |
| i6 | Thrust reversers | 1 | The engine never actually runs backwards. So how does it stop a landing airliner? | Cascades and blocker doors | Reverse thrust fraction |
| i7 | Nacelle & pylon integration | 1 | Bolt a bigger fan on and the wing can lose more drag than the engine saves. | Installation drag | Net benefit of a bigger fan |
| i8 | Acoustics basics | 2 | Double the distance, and the noise drops by 6 dB. Why 6? | Ep1 decibels and the log scale; Ep2 sound waves | Noise level at two distances |
| i11 | Noise certification | 1 | Three microphones decide whether an airliner may fly. | The certification points and EPNdB | Pass or fail at the three points |
| i2 | Supersonic inlets | 2 | **SR-71:** an inlet "unstart" yawed the aircraft so hard the crew hit their helmets on the canopy. | Ep1 shock trains; Ep2 unstart | Pressure recovery of a two-shock inlet |
| i3 | Inlet distortion & fan coupling | 1 | Crosswind at take-off: the fan sees uneven air and edges toward stall. | Distortion and its cost in surge margin | Margin loss from distortion |
| i5 | Mixers, afterburners & vectoring | 1 | Mix hot and cold streams and you get quieter and better thrust. | Mixing and vectoring | Mixed-out jet speed |
| i9 | Jet noise & Lighthill's analogy | 2 | Jet noise rises as the 8th power of jet speed. Halve the speed: 256 times quieter. | Lighthill's U^8 law | Noise change from a slower jet |
| i10 | Fan noise & acoustic liners | 1 | The buzz-saw sound as an airliner climbs is shock waves off the fan tips. | Tones and liners | Liner depth for a target tone |
| i12 | Boundary-layer ingestion & PAI | seminar | Swallow the slow air off the fuselage and save fuel. | BLI and PAI | n/a |

### Act IV · Materials (X): "Zoom in until you can see why"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| x1 | Materials science basics | 2 | A turbine blade glows orange and holds its shape. A steel bar at the same temperature would sag like toffee. | Ep1 atoms, grains and crystals; Ep2 defects and why they matter | Pick the stronger microstructure |
| x2 | Mechanical properties | 2 | Every metal has a stress-strain story, and engineers read it like a biography. | Ep1 stress-strain, yield and ultimate strength; Ep2 toughness and fatigue | Margin from a stress-strain curve |
| x3 | Nickel superalloys | 2 | The metal that gets stronger as it gets hotter, up to a point. | Ep1 gamma and gamma-prime; Ep2 why nickel | Rank alloys for a turbine disc |
| x5 | Coatings | 1 | A ceramic layer thinner than a fingernail keeps the metal 100 °C cooler. | Bond coat, TBC and oxidation | Temperature drop across a coating |
| x6 | Titanium alloys | 1 | **2017, Air France 66:** an A380 fan hub breaks over Greenland from cold dwell fatigue in titanium. | Ti alloys and dwell fatigue | Where titanium can and can't go |
| x8 | Polymer composite fan blades & cases | 1 | A carbon-fibre fan blade, lighter than titanium and tough enough for birds. | Layups and impact | Weight saving per blade |
| x10 | Forging, casting & machining | 1 | From a molten pour to a blade accurate to microns. | The process chain | Order the steps |
| x11 | Additive manufacturing | 1 | A fuel nozzle that was 20 welded parts is now printed as one. | Powder bed, defects, qualification | When to print and when to forge |
| x12 | Non-destructive testing | 1 | **1989, United 232:** the crack was there, hidden from the inspection. | Ultrasonic, eddy current, X-ray | Pick the method for a defect |
| x4 | Single-crystal & DS casting | 1 | A blade that is one single crystal, with no grain boundaries to creep along. | DS and SX casting | Why grain boundaries matter |
| x7 | Ceramic matrix composites | 1 | A ceramic that doesn't shatter, running hotter than any metal. | CMC structure | Cooling air saved by a CMC shroud |
| x9 | Powder-metallurgy discs | 1 | **2023:** contaminated powder metal triggers inspections of hundreds of geared-fan engines. | PM discs and inclusions | Inclusion risk against disc life |
| x13 | Oxidation, corrosion & degradation | 1 | Salty air, sulphur and heat eat turbine blades from the outside in. | Oxidation, hot corrosion | Diagnose degradation from a photo |
| x14 | Alloy design & ICME | seminar | Designing a new alloy on a computer before it's ever melted. | ICME | n/a |

### Act IV · Heat transfer & cooling (H): "One hot wall"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| h1 | Conduction, convection & radiation | 2 | The gas around a turbine blade is hotter than the metal's melting point. The blade survives. Today you find out how. | Ep1 the three ways heat moves; Ep2 thermal resistance in series | Heat flux through a blade wall |
| h2 | Convective correlations | 2 | No one solves the flow round every blade. They use one number, the Nusselt number. | Ep1 Nusselt, Reynolds and Prandtl; Ep2 using a correlation | Heat transfer coefficient on a blade |
| h3 | Internal blade cooling | 2 | Inside the blade: a maze of passages, ribs and pins carrying air from the compressor. | Ep1 channels and ribs; Ep2 impingement | Cooling air for a target metal temperature |
| h4 | Film cooling | 2 | Hundreds of tiny holes wrap the blade in a blanket of cooler air. | Ep1 film effectiveness; Ep2 hole shape | Wall temperature with film cooling |
| h5 | Thermal barrier coatings | 1 | A ceramic coat that buys 100 degrees. | Resistance of the TBC layer | Temperature drop across the TBC |
| h6 | Secondary air system | 2 | About a fifth of the air never reaches the combustor. It's cooling, sealing and balancing. | Ep1 where the air goes; Ep2 the cost in efficiency | Efficiency cost of cooling flow |
| h7 | Combustor liner cooling | 1 | The liner holds the flame and must never touch it. | Liner cooling methods | Liner wall temperature |
| h9 | Thermal management | 1 | Oil, fuel, electronics: the engine is also a heat-exchanger network. | Fuel as a heat sink | Fuel temperature rise |
| h12 | Blade cooling design model | 2 | Design ESN 011's first-stage turbine blade cooling yourself. | Putting h1 to h5 together | Cooling flow for a life target |
| h8 | Conjugate heat transfer | 1 | Solve the gas and the metal together. | CHT | Spot the CHT effect |
| h10 | Rotating-cavity heat transfer | 1 | Air spinning in the gaps between discs behaves strangely. | Rotating cavities | Disc temperature trend |
| h11 | Experimental heat transfer | seminar | Measuring heat on a blade spinning at 10,000 rpm. | Methods | n/a |

### Act IV · Structures & rotordynamics (S): "One lever, one rig"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| s1 | Centrifugal stress in blades & discs | 2 | Each fan blade pulls on its root like two lorries hanging from it. Eighteen of them, all at once. | Ep1 centrifugal force from Ep1 of f1; Ep2 stress at the root and in the disc | Root stress at take-off speed |
| s2 | Finite element analysis | 2 | Cut a disc into ten thousand pieces and solve them all at once. | Ep1 springs in series to elements; Ep2 meshes and errors | Spot the bad mesh |
| s3 | Fatigue: LCF & HCF | 2 | **2018, Southwest 1380:** a fan blade breaks from a fatigue crack. | Ep1 S-N curves; Ep2 low cycle against high cycle | Cycles to failure from an S-N curve |
| s4 | Creep & lifing | 2 | A blade stretches a little every hour it's hot. After years, it touches the casing. | Ep1 creep curves; Ep2 Larson-Miller | Life at a hotter temperature |
| s5 | Blade vibration & Campbell diagrams | 2 | Every blade has notes it must never play. | Ep1 blade modes; Ep2 the Campbell diagram | Find the dangerous crossing |
| s6 | Rotordynamics | 2 | A shaft that's perfectly balanced at rest whirls at certain speeds. | Ep1 critical speeds; Ep2 whirl | First critical speed of a shaft |
| s7 | Bearings, seals & dampers | 1 | A squeeze-film damper: a few hundredths of a millimetre of oil tames a whirling rotor. | Bearings and dampers | Damper effect on whirl |
| s8 | Lubrication & oil system | 1 | **2010, Qantas 32:** an oil leak leads to a turbine disc bursting. | The oil system | Oil flow for a heat load |
| s9 | Gearboxes | 1 | The geared fan's gearbox passes tens of megawatts through a box the size of a barrel. | Planetary gears | Gear ratio and torque |
| s10 | Containment, bird strike & FOD | 1 | **2009, US Airways 1549:** geese into both engines over New York. | Containment and bird ingestion | Kinetic energy of a released blade |
| s11 | Fracture mechanics & damage tolerance | 2 | **United 232:** the crack grew for years before it was critical. | Ep1 stress intensity; Ep2 Paris law crack growth | Inspection interval from crack growth |
| s12 | Probabilistic design & lifing | 1 | Not "will it fail" but "what's the chance". | Probabilistic lifing | Risk per flight |
| s13 | Mistuning & nonlinear dynamics | seminar | Tiny blade-to-blade differences concentrate vibration in one blade. | Mistuning | n/a |

### Act V · Controls (K): "Be the FADEC"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| k1 | Control theory | 3 | Hold a broom upright on your hand. You are a feedback controller. | Ep1 feedback; Ep2 PID one term at a time; Ep3 stability | Tune a PID to settle without overshoot |
| k2 | Engine control laws & limiters | 2 | The pilot asks for thrust; the FADEC decides how much it can safely give. | Ep1 thrust-setting parameters; Ep2 limiters and min/max selection | Which limiter wins on a hot day? |
| k3 | FADEC architecture | 1 | Two computers, each able to fly the engine alone. | Dual channels | What happens when one channel fails |
| k4 | Fuel system | 1 | **2001, Air Transat 236:** a fuel leak, an A330 gliding 120 km to land in the Azores. | Pumps, metering and leak detection | Fuel flow imbalance check |
| k5 | Variable geometry & actuators | 1 | Compressor vanes that turn as the engine speeds up to keep it out of stall. | Variable stator vanes and bleeds | Vane angle schedule |
| k6 | Engine sensors | 1 | The FADEC can't see inside the turbine. It infers. | Sensors and their limits | Infer turbine temperature from EGT |
| k8 | Starting, ignition & accessories | 1 | Starting a jet engine takes a minute and a careful sequence. | The start sequence | Spot the hung start |
| k9 | Bleed & electrical power extraction | 1 | The cabin air you breathe came through the compressor. | Bleed and power offtake costs | Fuel cost of power offtake |
| k12 | Anti-ice & environmental systems | 1 | Ice on the inlet lip can break off into the fan. | Anti-ice systems | Heat needed to keep a lip clear |
| k13 | Instrumentation lab | 1 | Wire up a thermocouple and calibrate it. | Measurement chains | Correct a reading for error |
| k7 | Vibration & oil debris monitoring | 1 | **1989, Kegworth:** a fan blade fails, and the crew shuts down the wrong engine. | Vibration indication | Which engine is vibrating? |
| k10 | Model-based & robust control | 1 | A controller that carries a model of the engine inside it. | Model-based control | Compare to PID |
| k11 | Certified software & hardware | seminar | Software where one bug can bring down an aircraft. | DO-178C | n/a |

### Act VI · Testing, certification & MRO (O): "ESN 011's life"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| o1 | Test cells & correlation | 1 | ESN 011's first run, in a concrete box with a hurricane going through it. | Test cells and correlation factors | Correct a test-cell thrust |
| o2 | Certification basis | 1 | Before an engine flies, it must prove it can survive a bird, a blade off and a downpour. | CS-E and Part 33 | Which rule covers which test |
| o5 | Maintenance philosophy | 1 | Fix it when it breaks, or before? | On-condition maintenance | Choose a strategy |
| o6 | Borescope inspection | 1 | A camera on a snake, peering inside a running engine's hot section. | Reading borescope findings | Serviceable or not? |
| o7 | Shop visits & overhaul | 1 | ESN 011 comes apart for the first time after 20,000 flights. | Shop visit workscope | Plan a workscope |
| o8 | Engine health monitoring | 1 | Every flight, the engine sends home a report card. | Trend monitoring | Spot the trend shift |
| o12 | Engine economics | 1 | Engines are often sold at a loss and earn back on decades of spare parts. | Lifecycle cost | Cost per flight hour |
| o13 | Operations & EGT margin | 2 | EGT margin is the engine's remaining life, measured in degrees. | Ep1 margin and how it erodes; Ep2 derates and washing | Flights left at this erosion rate |
| o3 | Certification tests | 1 | The blade-off test: a blade is released on purpose at full power. | Blade-off, bird, ice, water | Predict what the test must show |
| o4 | Reliability & safety analysis | 1 | 1 in a billion per hour: how do you even prove that? | Fault trees and FMEA | Compute a fault-tree probability |
| o9 | Gas path diagnostics | 1 | Five sensors, ten possible faults. Which one is it? | Fault fingerprints | Diagnose from deltas |
| o10 | Prognostics & machine learning | 1 | Predict the failure before it happens. | Remaining useful life | Read an RUL prediction |
| o11 | Digital twins | 1 | ESN 011's double, living in a computer. | Digital twins | What the twin can and can't tell |
| o14 | Capstone: run a model turbojet | seminar | Run a real small turbojet, safely. | Capstone | n/a |

### Act VII · Future propulsion (N): "Make the fan bigger"

| Id | Concept | Ep | Cold open | What you work out | Your turn |
|---|---|---|---|---|---|
| n1 | Climate targets & roadmaps | 1 | Aviation has promised net zero by 2050. What would it take? | The roadmap levers | Size each lever |
| n2 | Geared & ultra-high-bypass fans | 2 | The fan is already 3 m across. Why not 4? | Ep1 bigger fans; Ep2 the installation limit | Fuel saving against drag |
| n3 | Open rotor & open fan | 1 | Take the casing away and the fan can be as big as you like. | Open rotors | Efficiency against noise |
| n4 | Hybrid-electric propulsion | 1 | Batteries hold about 50 times less energy per kg than kerosene. | Energy density | Range on batteries |
| n5 | Electric machines & power electronics | 1 | A megawatt motor that weighs less than a person. | Power density | Motor mass for a power |
| n6 | Hydrogen combustion | 1 | Hydrogen burns with no CO2, and with its own problems. | H2 flames and NOx | Flame speed comparison |
| n7 | Cryogenic hydrogen systems | 1 | Liquid hydrogen at −253 °C takes four times the volume of kerosene. | Tanks and boil-off | Tank volume for a mission |
| n8 | Fuel cells | 1 | Electricity straight from hydrogen, no flame. | Fuel cell efficiency | Power from a stack |
| n9 | Pressure-gain & detonation combustion | 1 | A combustor that raises pressure instead of losing it. | RDE basics | Cycle gain |
| n10 | Hypersonic & combined cycles | 1 | One engine from standstill to Mach 5. | Combined cycles | Pick the cycle for each speed |
| n11 | Intercooled & recuperated cycles | 1 | Cool the air halfway through the compressor and save work. | Intercooling | Work saved |
| n12 | Distributed propulsion | 1 | Twenty small fans along the wing instead of two big ones. | Distributed propulsion | Efficiency gain |
| n13 | MDO & uncertainty quantification | seminar | Designing the whole aircraft and engine at once, under uncertainty. | MDO | n/a |


## 10. Next steps

1. Owner: play the m1 unit (`docs/lessons/turbo/m1/`, about 30 min) and say whether it is the right depth. Then decide §7, the conductor work.
2. If accepted: raise the kit change requests in §7, and ask the module 00 lane to move to the JetRef numbers.
3. Wave 3: re-cut f1 as one v2 unit (tip speed, rearranging, units, triangles), then the main story path.
