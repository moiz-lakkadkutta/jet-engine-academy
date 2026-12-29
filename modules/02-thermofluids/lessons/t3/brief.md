# t3 · brief: "Where did the air go?"

**28 December 2026:** the opening, the missions, the question before step 11 and the glass box came later. They are at the end of this brief; where the Watch table below counts 13 steps, the lesson has 16 (LOG.md).

Unit id `t3` · module `02-thermofluids` · exit level **L2**. Topic bank row t3 (narrated-lessons §9): ideal gas and gas properties.

## Story

- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "What does air do when you squeeze it, push it and heat it?" t1 gave energy, t2 gave entropy. t3 gives the gas itself: how many kilograms are in the space, and how much energy each one takes per degree.
- **Callbacks:** t1 left a debt: "hot air takes a little more energy per degree … A later unit on gas properties puts that in." The learner pays it here. Forward links: t4 (airspeed needs density), t5 (mass flow), c2 (γ sets the squeeze).

## Hook

A sealed bag of crisps swells in the cabin as the aircraft climbs. No air got in. Outside the window, air has done the same, with no bag to stop it. ESN 011's fan took in 1,060 kg every second at take-off. At cruise it takes in 395 kg, 37 % as much, yet the fan is the same size and still turns at 84 % of its take-off speed. Where did the air go? The calculation answers it: each cubic metre out there holds 0.380 kg, 31 % of a runway cubic metre.

**Why not the plan's spray can.** Its gas does little of the cooling: the liquid propellant boils, and boiling takes heat. Explaining that needs evaporation, which this unit does not teach and the exit question does not use. Of the two choices I was given, I take the gas-only case: the bag holds one fixed mass of gas, so it *is* pV = mRT. The module page already uses the football on a frosty pitch, so I don't repeat that. The spray can returns once, on the unit page, as a limit of the law: most of its contents are liquid, so pV = mRT cannot count them.

**The wrong belief the learner tests:** "Cold air is denser, so the air at cruise is denser." The first half is true at equal pressure. At cruise the cold alone would make air 1.32 times denser, but the pressure is only 0.235 of sea level, and pressure wins. It is asked before the lesson gives it away (step 7), and again in Practise with a number the learner doesn't need.

## Watch (4 min to listen, about 15 with the questions)

At most 545 spoken words, at most two new symbols per step.

| Step | Ch | What happens | Method it teaches | New symbols |
|---|---|---|---|---|
| 1 | 0 · A third of the air | The crisp bag swells and settles (moving opening picture) | – | – |
| 2 | 0 | ESN 011: 1,060 kg/s at take-off, 395 kg/s at cruise, same fan | – | – |
| 3 | 0 | Guess where the air went (never marked) | – | – |
| 4 | 1 · Count the gas | Pressure is molecules hitting a wall: more of them, less space or faster ones all raise it | Pressure counted from empty space; a tyre gauge reads only the part above the outside air | p, V |
| 5 | 1 | pV = mRT, with one worked line: a cubic metre on the runway holds 1.225 kg. Then the sealed bag: m and R stay the same, so pV/T stays the same | Mass from p, V and T, in pascals and kelvin; a sealed gas in a new state: p₁V₁/T₁ = p₂V₂/T₂, and at constant temperature V goes up as p goes down | m, R |
| 6 | 1 | The learner **derives** density (formula) | ρ = m/V = p/(RT) | ρ |
| 7 | 2 · Up there | Air at cruise is 69 degrees colder than on the runway. Denser or thinner? (choice) | Compare by ratios: pressure ratio × temperature ratio, turned over | – |
| 8 | 2 | **Exit question:** the density at ESN 011's cruise altitude (number) | ρ = p/(RT) with kPa turned into Pa | – |
| 9 | 2 | Two effects as bars: 0.235 × 1.32 = 0.31. Why the engine gets 37 % and not 31 % | Sense check by ratios | – |
| 10 | 3 · What a degree costs | One kilogram warmed by one degree: in a rigid box, then under a sliding lid that must be pushed up | cv for fixed volume, cp for fixed pressure; the lid's work is R, so cp − cv = R | cv |
| 11 | 3 | γ = cp ÷ cv, one worked line for air, then the learner does helium (number) | γ, cv from cp and R, and the line cp − cp/γ = R, so cp = γR/(γ − 1) | γ |
| 12 | 3 | Hot molecules also vibrate, so cp climbs: 1,003 at 15 °C, 1,121 at 626 °C. The learner redoes t1's work per kilogram (number) | Mean cp = average of the two end values, then t1's cp ΔT | – |
| 13 | end | Recap, Practise, then the cooler | – | – |

If the script runs over 545 words, steps 2 and 3 merge and step 9 gets shorter; γ stays in Watch.

Step 12's "Explain again" says why cp at 15 °C is 1,003 here and 1,005 in t1: here it comes from the course's gas model, there it is the rounded textbook value for cold air.

cp itself, h and cp ΔT come from t1 and get one recalling phrase only. Entropy is not used.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `t3.mass` | number | Count the gas in a space | tyre, workshop air tank, aircraft cabin, airship (helium), nearly empty nitrogen bottle |
| `t3.state` | number | The same gas in a new state | crisp bag, weather balloon, tyre left in the cold, air tank partly emptied, **chained:** aircraft tyre after heavy braking |
| `t3.rho` | number | Density from pressure and temperature | cruise altitude, hot high airport, compressor exit, helium-cooled duct, **wrong belief:** two altitudes compared |
| `t3.gamma` | number | cp, cv, R and γ | air, helium, argon, hot combustion gas, an unknown gas in a sealed heater |
| `t3.meancp` | number | Heating a gas whose cp climbs | compressor, combustor test heater, turbine, recuperator |
| `t3.derive` | formula | Rearrange the gas law | mass, temperature, new pressure, density ratio, cp from γ and R |

**Traps, by skill.** All: °C for kelvin.

- `t3.mass`: gauge pressure used as absolute; kPa or bar for Pa; the wrong gas's R; litres for cubic metres.
- `t3.state`: ratio upside down; gauge ratio; the gauge reading not turned back at the end; fixed volume assumed for a balloon.
- `t3.rho`: sea-level pressure kept; sea-level temperature kept; the cold counted but not the pressure; p × R × T; kPa.
- `t3.gamma`: cv ÷ cp; cp + R; air's R for another gas; cp used in a sealed box.
- `t3.meancp`: the cold cp all the way; the hot-end cp all the way; the mean *temperature* in place of the rise.

**The chained exam problem** (in `t3.state`, no separate exam part). An aircraft main tyre is filled with nitrogen: volume, gauge pressure and temperature given. Find the mass. Hard braking warms it at fixed volume: find the new gauge pressure. Ground crew bleed it back to its first gauge pressure while hot: find the mass let out. The sense line adds the real lesson: it is then under-filled once cold.

The gas pipeline is out: natural gas at line pressure is roughly 10 % off the ideal law. Drawn vessels stay at or below 2 MPa. Those and the compressor exit (over 4 MPa, 900 K) are checked against published compressibility data before any "less than" is written.

## Do: design task "How much cooler is too much?"

A ground version of ESN 011 gets an air cooler between its booster and its high-pressure compressor. The compressor must swallow the same kilograms each second, so the most air in each cubic metre means the fewest cubic metres to swallow. (Its face area at a set inlet Mach number goes with √T ÷ p instead, and is smallest at 2 rows: panel round 1, #3.) Air arrives at 378 K and 233 kPa. Each row of cooling tubes removes half of what is left between the air and the 288.15 K outside air, and costs 6 kPa. **Goal: the number of rows that gives the densest air.**

Two effects fight, the same two as at cruise: colder raises density, lower pressure cuts it.

| Rows | 0 | 1 | 2 | **3** | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Density (kg/m³) | 2.147 | 2.374 | 2.479 | **2.502** | 2.478 | 2.431 | 2.370 |

1. **Predict** the number of rows.
2. **The live model opens at once:** a slider for rows, a thermometer, a pressure gauge and the air. The density reading stays covered.
3. **By hand:** the learner reads both gauges at their own prediction and works out the density. A typed sense check follows: how many times denser than with no cooler? If the prediction is 0 rows (the ratio is 1 by definition) or 3 rows (the hand sum would give the best away), the check moves to another row and says why in plain words. A test runs every possible prediction.
4. The density reading opens. The learner finds the best: 3 rows, 17 % denser. The next best is 0.9 % lower, so there is one clear answer.

The why: past the third row there is little heat left to remove, but each row still costs its 6 kPa. Colder air is denser, unless its pressure falls by more (by a larger share). The top is flat: rows 2, 3 and 4 lie within 1 %, so an engineer might well choose 2 rows and save the weight. The best stays 3.

**Deck:** none (the Engine Lab has no cooler between its compressors; the Do stays in the unit page).

## Exit level

L2: find a density and a mass by hand, with units and a sense check, then use density in one trade-off.

**Exit question:** the air density at ESN 011's cruise altitude, 10,668 m: 23.84 kPa and 218.8 K give 0.380 kg/m³.

## Review

`f1.units`, `t1.work`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: rigour of cp, cv and γ, and whether the chained problem resembles an exam.
- **P13** curious aviation enthusiast (phone): does the crisp bag carry the idea of density without the maths.

## Pictures

- `bag.js`: the crisp bag on the tray table by the window, swelling and settling as the view outside changes (gentle loop; the label changes with it).
- `gas.js`: molecules in a box; the cubic metre on the runway and at cruise; the two effects as bars.
- `heat.js`: rigid box and sliding lid; cp climbing with temperature.
- `do.js`: the cooler, its gauges and the air behind it.

**New pics primitives:** none

## Numbers and honesty

Recomputed on 2026-12-22 with `knowledge-tree/src/physics-model.js`. Gap = the learner's method against the model.

| Value | Learner's method | Engine model | Gap |
|---|---|---|---|
| Outside air at cruise | 218.81 K, 23.84 kPa (standard atmosphere) | 218.81 K, 23.84 kPa | 0.00 % |
| Density at cruise | 0.3796 kg/m³ | 0.3796 | 0.00 % |
| Density at sea level | 1.2250 kg/m³ | 1.2250 | 0.00 % |
| Density ratio | 0.3099 | 0.3099 | 0.00 % |
| cp of air at 288.15 K and 899.6 K | 1,003 and 1,121 J/(kg·K) | given from the model | – |
| Mean cp, average of the two ends | 1,062 J/(kg·K) | 1,053 | +0.8 % |
| Core compression work, take-off | 649 kJ/kg | 644 | +0.8 % |
| The same with cold cp (t1) | 614 kJ/kg | 644 | −4.6 % |

- **Density match:** the model's atmosphere uses the same law, so this gap shows no slip in arithmetic. It is not independent proof. The referee also needs a hand calculation.
- **Correction to the direction:** the fan does not run at the same speed at cruise. JetRef gives N1 2,185 rpm against 2,600, so 84 %.
- **Why 37 % and not 31 %:** flight packs the air together before the fan. Brought to rest at Mach 0.8, it is 42 % as dense as on the runway. Times 84 % speed gives 35 %. The last 2 points are how hard the fan pulls at its new working point. The lesson says "flying fast packs some of it back", and leaves the rest to "Explain again".
- **Averaging the two end values of cp** is at most 0.9 % off for air, tested from 280 to 1,000 K with rises of at least 100 K. Wider ranges and burnt gas get their own test before use.
- **Bag:** at a cabin altitude of 8,000 ft (75.3 kPa) free gas would take 1.35 times the space. A real bag's film goes tight first, so the lesson says "swells", not "grows by 35 %". The pressure outside the bag is the cabin's, not the outside air's. Picture and words both say so.
- **Cooler:** 378 K and 233 kPa are ESN 011's booster exit at take-off, rounded (model: 377.6 K, 233.4 kPa). Halving per row and 6 kPa per row are declared assumptions for the task.
- **Ideal gas:** the law fails near boiling points and at very high pressure.

**Sources:** JetRef (`kit/reference/`); the International Standard Atmosphere; Çengel & Boles, *Thermodynamics: An Engineering Approach* (properties, ideal gases, specific heats). Chapter numbers, the cabin-altitude limit and real tyre pressures are to be checked at their source during the build.

## The opening, fact by fact (28 December 2026)

Phoenix, 20 June 2017. All four pages were read on 28 December 2026.

| Words | Source |
|---|---|
| "This really happened in Phoenix, Arizona. June 2017." "The air is at forty-eight degrees!" | National Weather Service Phoenix, https://www.weather.gov/psr/June2017ClimateData: "119 °F on June 20 Set Record High". 119 °F is 48 °C; NASA Earth Observatory gives both, https://science.nasa.gov/earth/earth-observatory/heat-broils-the-american-southwest-90443/ |
| "Some flights are cancelled. It’s too hot for them to take off." "These planes would need a longer runway. There isn’t one." | NOAA Climate.gov, https://www.climate.gov/news-features/event-tracker/hot-temperatures-roast-western-united-states: "The heat caused multiple canceled flights out of Phoenix International Airport. … the planes would have needed a longer runway, which was not available in Phoenix" |
| Step 7, after the answer: thin air gives wings less lift | The same NOAA page, and the FAA's "Myth-Buster: Extreme Heat and Flying", https://www.faa.gov/summer-travel/summer-slice: "Because hot air is less dense than cold air, it’s harder for an aircraft’s wings to generate lift." |

- **Left out:** airlines also keep to a highest safe temperature for each aircraft (FAA, the same page). NASA says that people in the region died of the heat; the opening speaks only of the airport and makes no joke of the heat. No airline and no aircraft type is named.
- **Not from a source:** the drawings. The airliner is a simple shape, the runway and its missing piece are not to scale, and the board with two of three flights cancelled only stands for "some".
- **It asks and does not answer.** That hot air is thin comes at step 7.
- **The voice.** The opening and the Watch are spoken by Hope (ElevenLabs, voice uYXf8XasLslADfZ2MB4u, eleven_v4), one clip a step: `fun/open-voice.js` and `voice.js`, both written by a script from the finished recordings, never by hand and never by `build-voice.mjs`. Step 11's prompt stays silent (`fun/quiet.js`); replies, hints and "Explain again" are text only. If the opening's recording breaks or is refused, the opening goes on in silence with its captions. If a clip of the Watch breaks, the browser's voice reads that step, and a note says so and offers to try the recording again. Without the two files the browser's voice reads everything.

## The missions

Eight missions build a test room in which ESN 011, on the ground, breathes the thin cold air of cruise. Such rooms exist; this one is a drawing, not a copy of one. Watch: the room. `t3.mass`: air tank. `t3.state`: vacuum pump. `t3.rho`: air gauges. `t3.gamma`: compressor. `t3.meancp`: heater. `t3.derive`: control computer. The Do: air cooler. Three right answers of three types finish a skill's mission; that is not mastery. Each part has a word and a tick as well as a colour.

## The question before step 11

The learner says first which box needs more heat for one degree: locked, or with a sliding lid. The step's own line, unchanged, is the answer. Until the tap, the board, the caption, the picture and its description leave cv, cp and the answer out.

## The glass box in 3D (fun/box3d.js)

- **Step 6, sealed:** heat, cold and pressure change the room, never the dots. It stops at 75 kPa, so it does not reach the air of cruise that step 8 asks about.
- **Step 10, one open cubic metre:** runway, "Phoenix heat" and cruise. Phoenix heat is 48 °C at sea-level pressure: 10 % less air. Phoenix lies higher, so its air was a little thinner still, and the panel says so.
- **Step 11, only after its question:** the bill for one degree, 717.45 J with the lid locked and 1,004.5 J with the lid sliding. Changing the lid after warming brings new air: warm locked air is under more pressure and would push a freed lid up at once.
- Numbers come from `calc.js` (pV = mRT). The lid's rise at step 11 is drawn 30 times too large, and its colour changes too fast; the panel says so. Without WebGL or the 3D library there is no button and the lesson is as before.
