# t2 · brief: "Why can't we have it all back?"

Unit id `t2` · module `02-thermofluids` · exit level **L2**. Topic bank row t2 (narrated-lessons §9): second law and entropy.

## Story

- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "What does air do when you squeeze it, push it and heat it?" t1 gave the first word, energy. t2 gives the second, entropy: which way things can go, and what each step costs.
- **Callbacks:** t1 proved that no energy is ever lost. t2 starts from the question that leaves open. Forward links: c-units (cycle efficiency, propulsive losses) and m-units (isentropic efficiency) use this entropy.

## Hook

At cruise, ESN 011 burns fuel worth 26.5 MW. Its thrust does 9.5 MW of work on the aircraft. The first law says the other 17 MW still exist, so why can't the engine have them back? The calculation answers it in two parts. Heat brings entropy in, work carries none out, so at least 3.9 MW must leave as heat, even from a perfect engine. The rest goes to the moving wake and to entropy the engine makes itself, and the learner computes the fan's share.

## Watch (≤ 4 min to listen, about 10 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 17 MW | hook, guess | Fuel power, thrust power, the missing 17 MW. Guess why it cannot all come back (never marked) |
| 1 · One way only | 3 | A film of cooling tea, played backwards: the energy books balance both ways, yet only one happens. Entropy moved = heat ÷ temperature; the same heat counts for more where it is colder. A cooler's air loses entropy: is the law broken? (choice) |
| 2 · The ceiling | 4 | Work carries no entropy, so heat must leave. The learner **derives** 1 − Tc/Th (formula), then computes the least heat ESN 011 must throw away (number). What the ceiling does and does not cover |
| 3 · Your turn | 4 | Entropy of a gas: warming adds, squeezing subtracts. The learner computes the fan's entropy rise (number), compares with a perfect fan (choice), and sees the lost work |
| end | 1 | Practise, then the design task |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

**Misconceptions named and refuted:** "energy gets used up"; "entropy is just disorder"; "better engineering could reach 100 %"; "entropy can never fall anywhere".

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
