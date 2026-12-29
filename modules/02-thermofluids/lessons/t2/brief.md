# t2 · brief: "Why can't we have it all back?"

Unit id `t2` · module `02-thermofluids` · exit level **L2**. Topic bank row t2 (narrated-lessons §9): second law and entropy.

## Story

- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "What does air do when you squeeze it, push it and heat it?" t1 gave the first word, energy. t2 gives the second, entropy: which way things can go, and what each step costs.
- **Callbacks:** t1 proved that no energy is ever lost. t2 starts from the question that leaves open. Forward links: c-units (cycle efficiency, propulsive losses) and m-units (isentropic efficiency) use this entropy.

## Hook

At cruise, ESN 011 burns fuel worth 26.5 MW. Its thrust does 9.5 MW of work on the aircraft. The first law says the other 17 MW still exist, so why can't the engine have them back? The calculation answers it in two parts. Heat brings entropy in, work carries none out, so at least 3.9 MW must leave as heat, even from a perfect engine. The rest goes to the moving wake and to entropy the engine makes itself, and the learner computes the fan's share.

## Watch (≤ 4 min to listen, about 13 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 17 MW | hook, guess | Fuel power, thrust power, the missing 17 MW. Guess why it cannot all come back (never marked) |
| 1 · One way only | 3 | A film of cooling tea, played backwards. The learner first says which film breaks the first law (choice), then hears it: the energy adds up both ways, yet only one happens. Entropy moved = heat ÷ temperature; the same heat counts for more where it is colder. A cooler's air loses entropy: is the law broken? (choice) |
| 2 · The ceiling | 4 | Work carries no entropy, so heat must leave. The learner **derives** 1 − Tc/Th (formula), then computes the least heat ESN 011 must throw away (number). What the ceiling does and does not cover |
| 3 · Your turn | 4 | Entropy of a gas: warming adds, squeezing subtracts. The learner computes the fan's entropy rise (number), compares with a perfect fan (choice), and sees the lost work |
| end | 1 | Practise, then the design task |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

**Misconceptions named and refuted:** "energy gets used up"; "entropy is just disorder"; "better engineering could reach 100 %"; "entropy can never fall anywhere".

## The lesson as a story you build (28 December 2026)

Nothing of the lesson is gone: every Watch step, skill id, problem type and the Do are the same. The spoken texts say the same in the words of the recording. Two were made clearer before it (steps 3 and 14): step 3 has a short prompt before its question, step 14 says "take the entropy made, and multiply it by the outside temperature".

- **Missions** (`fun/missions.js`): eight parts of a second engine that lives on ESN 011's hot exhaust, the one the Do designs. Watch: exhaust duct. `t2.ds`: gauges. `t2.perfect`: turbine. `t2.heat`: boiler. `t2.ceiling`: cooler. `t2.lost`: generator. `t2.derive`: pump. The Do: thermostat. With all eight it runs and lights a small town.
- **Shorter Practise:** three right answers of three types finish a mission. The full practice stands behind "Practise more".
- **Step 3 asks before it tells:** which film breaks the first law, only the backwards one, neither, or both? Until the right tap the prompt is silent beside a recording (`fun/quiet.js`), and the picture and the screen reader keep the answer back.
- **3D, "Try to keep it all"** (`fun/keep3d.js`, steps 6 and 9): 20 pieces of heat arrive with 5 balls of entropy. Take all 20 as work and the balls stay inside; after two turns the engine stops. A ball leaves only with heat: 3, 2 or 1 pieces, for a mild, cold or icy side. At step 9 the two temperatures are real (ESN 011's), and the least share that must leave follows Tc/Th. The pieces, the balls and the first form's cold sides are made up, and its panel says so.
- **The opening's true story:** Sadi Carnot, Paris 1824. It asks "Is there a limit?" and does not answer: that is the guess of step 2. Source: Carnot, *Réflexions sur la puissance motrice du feu*, Paris (Bachelier) 1824, in R. H. Thurston's English edition, *Reflections on the Motive Power of Heat*, New York (Wiley) 1890.

| In the opening | In the source | Page |
|---|---|---|
| Paris, 1824; steam changes the world | the steam engines "seem destined to produce a great revolution in the civilized world" | 37 (note), 38 |
| they pump water out of mines and push ships across the sea | "works our mines, impels our ships"; the "difficulty of drainage"; "across the arms of the sea" | 38, 39, 40 |
| people make them better almost by chance | "the attempts to improve them are still directed almost by chance" | 42 |
| a young engineer | born 1 June 1796, so 27 or 28 years old; trained for the engineer corps; "his vocation of engineer" | 20, 25, 26 |
| is there a limit? | "whether the possible improvements in steam-engines have an assignable limit" | 42 |
| a thin book, hardly anyone notices | "this small brochure"; it "escaped notice at the time" | 31, 5 |
| the answer holds for every engine that runs on heat | "applicable not only to steam-engines but to all imaginable heat-engines"; the motive power "is fixed solely by the temperatures of the bodies" | 43 to 44, 68 |

Not said, because the source says otherwise: that Carnot was the first to ask ("The question has often been raised", page 42). And one thing the lesson corrects without naming it: Carnot still took heat for a substance that is never used up. That was wrong (page 5); the limit was right.

**The voice:** the opening and the Watch are spoken by Hope (ElevenLabs, voice uYXf8XasLslADfZ2MB4u, eleven_v4), one clip a step: `fun/open-voice.js` and `voice.js`, both written by a script from the finished recordings, never by hand and never by `build-voice.mjs`. Replies, hints and "Explain again" are text only. Without the two files the browser's voice reads everything. If a recording is broken or refused, the opening goes on in silence, and the Watch says so and offers to try again.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `t2.ds` | number | Entropy change of a gas | process compressor, gas pipeline, throttle valve, air cooler, turbine |
| `t2.perfect` | number | Perfect exit temperature | compressor, turbocharger, turbine, nozzle, a real compressor against the perfect one |
| `t2.heat` | number | Entropy made when heat flows from hot to cold | house wall, turbine casing, oil cooler, steam pipe |
| `t2.ceiling` | number | The heat-engine ceiling | jet engine, steam power station, geothermal plant, waste-heat engine, an inventor's claim |
| `t2.lost` | number | Lost work from entropy made | throttle valve, compressor, heat exchanger, mixing streams |
| `t2.derive` | formula | Rearrange the formulas | ceiling, entropy of a gas, heat flow, lost work |

## Do: design task "Win back the exhaust"

A power station runs on an engine built from an aircraft engine. Its exhaust leaves at 800 K. A second heat engine takes heat from that gas with a boiler at one temperature. A hot boiler has a high ceiling but catches little heat; a cool one catches plenty but has a low ceiling. Predict the best boiler temperature, work out by hand what your own prediction gives, then find the optimum on a live model. The second law is the constraint, and it gives one clear best: 480 K.

**Deck:** none (the Engine Lab has no second engine on the exhaust; the Do stays in the unit page).

## Exit level

L2: find an entropy change and a heat-engine ceiling by hand, with units and a sense check, then use the ceiling in one trade-off.

**Exit question:** the entropy rise per kilogram across ESN 011's fan at take-off (Watch chapter 3), 11.7 J/(kg·K).

## Review

`t1.dT`, `f1.units`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: rigour against Çengel & Boles ch. 6 to 8, signs, and when the ceiling applies.
- **P13** curious aviation enthusiast (phone): does the backwards film explain entropy without the maths.

## Pictures

- `hook.js`: ESN 011's power as one bar (fuel, thrust, the missing 17 MW); the tea film forwards and backwards.
- `entropy.js`: the same heat at two temperatures; the cooler; the heat engine with its entropy account; the ceiling.
- `fan.js`: warming against squeezing; the fan; real against perfect; the lost work; the close.
- `do.js`: the exhaust, the boiler and the work, as an area picture.

**New pics primitives:** none

## Numbers and honesty

- **Why the fan and not the whole core compression:** with constant cold cp the core compression's entropy rise comes out near 85 J/(kg·K); the engine model gives about 128. The fan's small temperature rise is safe: 11.7 by both.
- **Why take-off for the fan:** the inlet is still air at 288.15 K, so total and static agree, and the fan's design efficiency applies.
- **The ceiling is generous.** T4 is the average gas temperature at the turbine inlet (the flame is hotter), not a constant-temperature source. ESN 011 is not a Carnot engine. No engine taking in heat at or below T4 can beat it.
- **What it leaves out:** the wake (propulsive loss) is a separate bill, for a later unit. The ceiling applies to heat engines: fuel that is burned first.
- JetRef has no fan exit temperature, so calc.js finds it from FPR and the fan's polytropic efficiency; test/referee.mjs checks it against the model's station 13 (kit change request: `esn011.takeoff.T13`).
