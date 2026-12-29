# t5 · brief: "Count what crosses the line"

Draft 2, 29 December 2026, after ant-18's reading (`brief-review.md`: good to build; its four points and the smaller ones are in here). Nothing is built. Numbers: `numbers.cjs` beside this file (runs the course's engine model).

Unit id `t5` · module `02-thermofluids` · exit level **L2**. Topic bank row t5 (narrated-lessons §9): control-volume conservation laws. Knowledge tree: needs t1, t4, f3.

## Story

- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "Every part of me is a duct. What does air do when you squeeze it, push it and heat it?" t5 answers "push it": draw a line around any part, count what crosses it, and you know the force without looking inside.
- **Callbacks:** t1 kept the energy books for one stream; here several streams cross one line. f3 split arrows into parts; here a jet is split that way. t3 gave kilograms per cubic metre. Forward: c1 (thrust in flight), c3 (where the fuel's power goes), m1 (a blade row turns air).

## Hook

California, 1878. A carpenter, Lester Pelton, tries bucket after bucket on a small water wheel. In one version of the story his wheel slips sideways, so the jet hits only half of each bucket, and the wheel runs *faster*. Same water, same speed. Where does the extra push come from? The calculation answers it: water that splashes off sideways gives ṁV. Water sent back the way it came gives up to 2ṁV.

ESN 011 has the same riddle. After landing it slows the aircraft down, and its fan never changes direction. How? It turns its fan air round.

**The wrong belief the learner tests:** "The push comes from the hit, so once the water has hit, it is over." Asked before the lesson gives it away (step 2, step 7), and again in Practise with a number the learner doesn't need.

## Watch (≤ 4 min to listen, about 15 with the questions)

At most 545 spoken words and 4,000 characters with the opening. 15 steps.

| Step | Ch | What happens | Method it teaches |
|---|---|---|---|
| 1 | 0 · Same water, more push | One jet, two buckets held still: a flat one and a deep round one. The deep one is pushed harder. ESN 011: the same trick stops an aircraft | – |
| 2 | 0 | Guess why (never marked): it catches more water / the water hits it faster / it sends the water back | – |
| 3 | 1 · Draw a line | A dashed line around the bucket: the box. What happens inside does not matter; only what crosses the line counts. Three things to count: kilograms, push, energy | choosing a box |
| 4 | 1 | Kilograms. In steady running nothing piles up: kilograms in each second = kilograms out. ESN 011's core at take-off: 106 kg of air and 2.576 kg of fuel go in. How much leaves? (number) | Σṁ in = Σṁ out |
| 5 | 1 | From t4: A₁V₁ = A₂V₂ holds while the air is not squeezed or heated. The kilograms always hold: ṁ = ρAV, one worked line with water. Now air is heated in a straight pipe, so each cubic metre holds less. Does it leave slower, as fast, or faster? (choice) | ṁ = ρAV; the kilograms stay, the cubic metres don't |
| 6 | 2 · Count the push | Momentum each second is ṁV, along a direction. Push on the bucket = what arrives − what leaves, along the jet. Flat plate: all arrives, none leaves along the jet, so the push is ṁV. Worked line: 10 kg/s at 40 m/s gives 400 N | force on the box = momentum in − out, along one direction |
| 7 | 2 | **Asks first, in silence** (`find`): the water now goes straight back. What is the push? the same / none / twice as much | leaving backwards counts as minus |
| 8 | 2 | Water turned by an angle θ: only its part along the jet counts, V cos θ. The learner **derives** the push (formula): ṁV(1 − cos θ). Then the 3D bucket | F = ṁV(1 − cos θ); θ from straight on: 0° missed, 90° sideways, 180° back |
| 9 | 2 | Pressure crosses the line as a push too. The outside air presses all round and cancels; only the pressure above it counts, times the area | (p − p₀)A on an opening, always pushing into the box |
| 10 | 2 | A fire-hose nozzle screwed to its hose. Do the threads hold it back from flying forwards, or hold it off the hose? (choice, then the worked line: 1,461 N − 376 N = 1,084 N, pulled off the hose) | both terms in one sum |
| 11 | 3 · ESN 011 | The reverser. The air it takes in on the test stand starts at rest, so it brings no momentum: only what leaves counts. The hot core jet still pushes forward, 46.5 kN. The fan air gives 260.1 kN and is turned by 130°. Net push? (number: 120.7 kN backwards) | several streams in one sum; the box around the whole engine |
| 12 | 3 | One short step, no question. Why the 1 is gone: around the bucket alone the jet *arrives* with ṁV; around the whole engine the air arrives at rest. Same air, other line, other sum. (Not the words gross thrust or ram drag: c1's own question asks for them.) Pick the line where you know what crosses | choosing a box again |
| 13 | 3 | Energy. At take-off 111 MW of fuel goes in and no shaft and almost no heat crosses the line. Guess how much warmer the air leaves on average, all of it together: about 60, 400 or 900 degrees (choice, never marked) | – |
| 14 | 3 | 45.4 MW leaves as speed; the rest warms 1,062.6 kg each second. By how much? (number: 61 K) | ṁ_f·LHV = kinetic power out + ṁ cp ΔT |
| 15 | end | Recap, Practise, then the reverser | – |

If it runs over, step 12 becomes step 11's "Explain again", and the reverser type in `t5.turn` gets a hint that says it. Count the characters early: steps 9, 11 and 14 carry two ideas each.

**Said once, plainly.** Step 11 and the Do: at take-off power, standing still, no loss of speed in the turn. A real reverser runs at less power while the aircraft rolls, and loses some of the push. Step 14: cp is the cold-air value; hot air takes more, so the engine model's own average is a little lower, 57 K. The two numbers never stand in one explanation; the second is only in "Explain again", named as the model's.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `t5.mass` | number | Balance the kilograms | compressor with bleed air, combustor, mixing box of a cabin, pipe that narrows, heated duct |
| `t5.turn` | number | Push from a stream that is turned | water-wheel bucket, garden hose on a wall, snow-blower chute, blown wing flap, reverser with two streams |
| `t5.bolts` | number | Force on a part with pressure at its openings | fire-hose nozzle, pipe reducer, 90° water-pipe bend (one direction), test-rig duct |
| `t5.energy` | number | Balance the energy of several streams | engine on a test stand, combustor, mixing hot and cold air, gas burner in a duct (with its fuel, so it is not t1's one-stream heater) |
| `t5.derive` | formula | Rearrange and derive | exit speed from ρAV, push from the angle, angle's cosine from the push, reducer force, mixing temperature. Never ṁ(V₂ − V₁) alone: that is c1's |

**Wrong-belief variants, unguided:** `t5.turn`, "a flat plate catches 12 kg/s; the round bucket is twice as deep" (depth is not needed). `t5.mass`, the heated duct, with the pressure given but not needed.

`t5.bolts` always asks for the force *of the water or air on the part* and always says whether the exit is open to the air. A pressure is "above the outside air" and a positive number, as in t3 and t4; a fall is a "drop", positive too.

**Traps, by skill.**
- `t5.mass`: fuel forgotten; bleed added; density kept the same through a heater; diameter used as radius; diameter in place of area.
- `t5.turn`: 1 + cos θ; sin θ; the angle measured from backwards; only the leaving part counted; the core jet forgotten; the core jet counted as braking.
- `t5.bolts`: the outside pressure not taken off; kPa for Pa; momentum added where it is subtracted; the exit area for the inlet; the pressure at the open exit counted.
- `t5.energy`: kinetic power forgotten (104 K instead of 61 K); only the core's air warmed (601 K); MJ for kJ; °C added to a difference; plain average of two temperatures for unequal streams.

**To measure before building:** draws where θ = 90° makes 1 + cos and 1 − cos agree (never drawn, unless the step is about the plate); `t5.bolts` subtracts two forces, so whether a slip needs `{ diff: true }`; 20,000 draws a skill.

## Do: design task "Turn it round, but not too far"

ESN 011 on the test stand, take-off power, reverser out. Its vanes turn all the fan air by one angle; the core jet goes on pushing forward. The engine must pull backwards with at least 90 kN. Find the smallest turn, in whole degrees. The why: every degree further throws air nearer to the engine's own intake.

1. **Predict** the angle.
2. **By hand, graded:** the backward push the fan air must give (90 + 46.5 = 136.5 kN); its cosine (−0.525); the angle.
3. The live model opens: slider in 1° steps, both jets, the sum on a scale with the 90 kN line.

Exact 121.65°, so **122°** (91.3 kN; 121° gives 87.5 kN). "Round up" is said. Working with 3 figures gives 121.67°, still 122°. A cosine kept to 2 figures (−0.53) gives 122.005°, so 123°: that learner gets their own message ("Keep 3 figures in the cosine"), not a plain miss. Slips, all far off: core forgotten 111°; core counted as braking 100°; all the thrust turned 108°.

The end card compares with a measurement: NASA's model of an engine like this (bypass ratio 9) turned a little over half of the fan's push backwards, about 0.31 of the whole engine's thrust. With that same share ESN 011 gives 0.306. It stands on the end card only: before that it would help to guess the angle.

The 90 kN is a declared assumption, not a requirement from anywhere.

**Deck:** none (the Engine Lab has no reverser; the Do stays in the unit page).

## Exit level

L2: draw a box, balance kilograms, push and energy by hand with units, directions and a sense check, and use the push against one limit.

**Exit question:** step 11, the net push of ESN 011 with its fan air turned.

## Review

`f3.add`, `t1.work`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth on the momentum equation with pressure terms and directions.
- **P8** whole-engine engineer: are the reverser and the energy sum honest, and is the box drawn where the text says?

## Pictures

- `hook.js`: the jet on two held buckets, each on a spring scale. One clear action. The scales have no numbers, and the water's way out is hidden behind a splash guard until step 6, or it answers step 2.
- `box.js`: the dashed line with arrows crossing it, and three counters (kg, push, energy). The same dashed line through the whole lesson.
- `bend.js`: the stream turned by θ, its arrow split along the jet.
- `hose.js`: nozzle, threads, pressure arrows.
- `engine.js`: ESN 011 from the side, vanes open, fan air out at the angle, core jet straight on.
- `do.js`: the same with the scale.

**New pics primitives:** none

## To play with in 3D: "Bend the jet" (after step 8's question)

One jet, one bucket whose lip the learner bends from 0° to 180°. The arriving arrow, the leaving arrow and the push follow. Three things to find: no push at all, the push of a flat plate, the most push there is. Then half a jet each way, as Pelton's bucket does: the sideways pushes cancel. No number of ESN 011's and no angle of the Do's is named. At 0° the water misses and the push is zero.

## The missions

ESN 011 stands on the test stand; each skill opens one part. Watch: the dashed line. `t5.mass`: fuel pipe. `t5.turn`: reverser vanes. `t5.bolts`: nozzle. `t5.energy`: thermometer behind the engine. `t5.derive`: test-stand computer. Do: the reverser runs. Three right answers per skill, as in the other lessons.

## The opening, fact by fact

About 28 s, 8 or 9 lines. Both sources read in full on 29 December 2026.

- **A:** American Society of Mechanical Engineers, *Pelton Waterwheel Collection*, landmark brochure H157, 12 October 1991 (asme.org, landmark 157).
- **B:** L. A. Pelton, *Water-Wheel*, US patent 233,692, 26 October 1880 (patents.google.com/patent/US233692A/en).
- **C, not in the opening, for the Do's end card:** S. C. Asbury and J. A. Yetter, *Static Performance of Six Innovative Thrust Reverser Concepts*, NASA/TM-2000-210300, July 2000 (ntrs.nasa.gov/citations/20000112934).

| Said or drawn | The source | Where |
|---|---|---|
| California, 1878. A carpenter tests water wheels | "a carpenter and a millwright"; "in early 1878 he obtained the necessary equipment" | A, History |
| He tries bucket after bucket, about forty | "thirty to forty different bucket designs" | A, History |
| The used water gets in the wheel's way | "splashing back against the next bucket impeding it"; the same in the patent | A; B |
| "The story goes": a wheel slips, the jet hits half of each bucket, and it runs faster | "became off-centered on the shaft … impinge on one-half of the bucket and deflect to one side. This resulted in increased speed" | A, History |
| His wheel beats the next best by 19 percent | "surpassed the second best by 19 percent", in a contest with four other makers | A, p. on L. A. Pelton |
| C: the fan makes about 80 % of the thrust at bypass ratio 9 (ESN 011: 85 %); most reversers turn only the fan air | "approximately 80 %"; core reversers "are rare" | C, Introduction |
| C: about 0.31 of the whole thrust, about 0.54 of the fan's ideal thrust | conventional cascade, configuration 203 | C, p. 21 |

- **"The story goes" has to be said.** The brochure gives two versions, this one and a friend's about a cow and a garden hose, and says "different stories have been told".
- The brochure gives two birth years (1829 and 1831), so the opening gives no age. The contest has no date there, so the opening gives none.
- **A trap that stays closed:** the opening never says the water turns round, nor that it splashes *back*. Steps 2 and 7 ask for that. The picture hides where the water goes after the half-bucket.
- It asks at the end: how can an engine slow an aircraft down while its fan still turns the same way?

## What it leaves out

- The moving bucket: the most power comes at half the jet's speed. That is work on a moving blade, m1's subject. Every bucket here is held still, and says so.
- Thrust in flight, ram drag and the bypass nozzle's pressure term: c1.
- Unsteady boxes (a tank that fills), and the equations as integrals. "Steady" is said in step 4.
- Friction in the turn. The speed is the same after it as before; said in step 8.
- How pressure and speed are linked: t4. `t5.bolts` always gives the pressure.
- Accidents with reversers: not needed here.

## Numbers and where they come from

| Number | Value | From |
|---|---|---|
| Air, fuel, bypass ratio at take-off | 1,060 kg/s, 2.576 kg/s, 9 | JetRef |
| Fan jet, core jet | 260.1 kN, 46.5 kN; sum 306.6 kN = JetRef's thrust | engine model, take-off; declared in calc.js, pinned by the referee test |
| Turned by 130° | 46.5 + 260.1 cos 130° = −120.7 kN | by hand |
| Fuel's power | 2.576 × 43.1 = 111.0 MW | JetRef |
| Power that leaves as speed | 45.4 MW | engine model (`jetKE`), declared |
| Average warming | (111.0 − 45.4) MW ÷ (1,062.6 × 1.0045) = 61.5 K | by hand, JetRef `cp_cold` |
| Fire hose | 65 mm to 25 mm, 30 m/s out, 14.73 kg/s, 4.438 m/s in, 440.2 kPa above outside | declared; the pressure agrees with Bernoulli for a loss-free nozzle |
| Bucket jet | 10 kg/s at 40 m/s | declared |

## Settled with the reader

Step 12 stays, short. Step 10 stays one step: the choice is the surprise, the sum stands in the reply. c1 repeats only the box itself, which is a callback. `t5.energy` keeps its distance from t1 with two streams or fuel.

Minutes: about 65, counted when built.
