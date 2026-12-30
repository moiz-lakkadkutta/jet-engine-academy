# b1 · brief: "The recipe for fire"

Unit id `b1` · module `06-combustion-fuels-emissions` (its first lesson) · exit level **L1**. The title is a working title.
Written by ant-23, 29 Dec 2026. Read by ant-21 before the build (`review/b1-brief/reviewer.md`); the five changes are in.

**One idea:** a fire has a recipe. Count the atoms, weigh them, and you know how much air a fuel needs, what comes out, and what is left over.

## Story

- **Chapter:** Ch 6 · Combustion · *Fire in a hurricane* · role: flame keeper (`design/story.md` §5).
- **Act beat:** Act III, *Follow the breath*: squeezed by blades, burned in the combustor. ESN 011 asks: "Can you keep a flame alive, clean and quiet in a wind that should blow it out?" b1 is the first unit of the chapter: what a flame needs.
- **Callbacks:** f1 (units), c3 (the heating value of the fuel). Forward: b2, b3.

## Hook

At take-off ESN 011 burns 2.576 kg of kerosene every second. How much air does that fire need, and how much does it get? The calculation answers it: 14.6 kg of air for each kg of fuel, so 37.6 kg/s, and 84.8 kg/s go into the combustor.

## The opening (about 30 s)
1969. Jet airliners take off, and black trails hang behind them. People near the airports are fed up, and a state takes seven airlines to court. Engineers put new combustors in, and the smoke goes. Engineers change the combustor, not the fuel. So why does a fire make smoke? It asks and doesn't answer (the answer is step 11).

| In the opening | Source, read by me (files in `sources/`) |
|---|---|
| Trails of smoke at take-off and landing; growing public concern; New Jersey sued seven airlines at Newark, 12 August 1969 | Congressional Record, Senate, 10 Dec 1969, p. 38210 (Senator Muskie's speech, Bates College archive). It is a speech for a law, so I take only these facts from it |
| New combustors made the smoke go below what the eye sees | NASA TM X-68000 (H. Butze, Lewis, meeting of Nov/Dec 1971), pdf p. 6 |
| The aircraft: Boeing 727, 737, DC-9 (JT8D engine) | same |

Left out: health claims, cost, the maker's and airlines' names. "Not the fuel" holds for this repair: the smoke went "by leaning out the primary zone".

## Which number comes from where
| Number | Value | From |
|---|---|---|
| Kerosene as one average molecule | C₁₂H₂₃ | NASA CEA `thermo.inp`, entry Jet-A; module 06 uses the same |
| Weights of the atoms | C 12, H 1, O 16 | rounded, said in the lesson |
| Oxygen in air | 21 % by count, 23.3 % by mass | dry air as O₂ and N₂ only, declared |
| Air per kg of kerosene | 14.6 kg; ratio 0.0685 | worked out: 3.401 ÷ 0.233 |
| CO₂ per kg of kerosene | 3.16 kg | 528 ÷ 167; ICAO's factor is 3.16 too (UK SI 2021/534, art. 41C) |
| Water per kg | 1.24 kg | 207 ÷ 167 |
| Fuel flow | 2.576 kg/s take-off, 0.6153 kg/s cruise | JetRef |
| Air into the combustor | 84.8 kg/s take-off, 27.5 cruise | JetRef: W2 ÷ (1 + BPR), minus coolNGV + coolRotor = 20 % |
| Equivalence ratio φ of ESN 011 | 0.443 take-off, 0.326 cruise (full values: 0.4434; boxes take 0.444 too) | from the two rows above |

**Differences to know** (all in `module06-phi.md`): module 06's page says φ = 0.42 and 34 kg of air per kg of fuel at take-off; its flame table gives that, probably because the fuel goes in as hot vapour. ESN 011's model gives 0.443 and 32.9 (0.444 with exact atomic weights), and NASA's gas data gives 0.446. simulator/core warns "too rich" from 0.0676, which fits kerosene as CH₂. **The lesson says that it takes kerosene as C₁₂H₂₃.** Decided by the keeper, 29 Dec 11:43: b1 uses 0.443 and may say in one sentence that the module's older table reads a little lower; the page is its own job, `module06-phi`, before b2 goes live; the core stays.

## Skills (5)

Three right answers finish a mission.

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `b1.count` | number | Count what a fuel needs and makes | methane, propane, octane, kerosene, hydrogen |
| `b1.weigh` | number | Weigh what goes in and comes out | jet engine, car, gas cooker, rocket stage with hydrogen |
| `b1.air` | number | Air for each kilogram of fuel | airliner engine, gas cooker, car engine, power station turbine |
| `b1.phi` | number | Lean or rich, and what is left | ESN 011 at take-off and cruise, business jet, old combustor's front, gas turbine |
| `b1.derive` | formula | Write the recipe for any fuel | fuels, engines, burners |

## Skills in detail

| Skill | The learner finds | Slips that get their own message |
|---|---|---|
| count | CO₂, H₂O and O₂ for one fuel molecule | H not halved for H₂O; H ÷ 2 instead of ÷ 4 for O₂; O atoms given for O₂ molecules |
| weigh | kg of CO₂, water or oxygen for each kg of fuel; CO₂ of a flight | molecules compared instead of weights; carbon counted without its oxygen; 32 against 16 |
| air | kg of air per kg of fuel, fuel-air ratio, air needed each second | stops at oxygen; × 0.233; 21 % instead of 23.3 %; ratio upside down |
| phi | φ from fuel and air; the share of oxygen left (1 − φ, only when lean); air from φ | ratio upside down; φ taken as the share left; air of the whole core instead of the combustor |
| derive | O₂ = c + h/4; air per kg from x and y; φ from flows | as above |

Hydrogen has no carbon: 0 kg of CO₂ is a true answer, so it is asked only for water, oxygen and air. No "mole" anywhere: we count molecules and use their weights. It is said once that chemists count in moles.

## Wrong beliefs, asked before the lesson answers, again in Practise
1. "Burned fuel is gone, or weighs less." 1 kg of fuel gives 3.16 kg of CO₂.
2. "More fuel, more heat, always." With all the oxygen in use, more fuel gives LESS heat.
3. "Smoke means the engine gets too little air." It gets more than twice what it needs; the air is not where the fuel is.
4. "φ = 0.44 means 44 % of the oxygen is left." 44 % is used, 56 % is left.

## Watch (≤ 4 min to listen, about 14 with the questions)

13 steps.

| # | Says | Asks |
|---|---|---|
| 1 | Burn 1 kg of jet fuel. What goes out at the back? | guess: kg of CO₂: 0.3, 1 or 3 |
| 2 | Atoms are only regrouped: methane, CH₄, each C takes two O, each two H take one | O₂ for one CH₄: 2 |
| 3 | Kerosene is hundreds of molecules; the average is C₁₂H₂₃, so halves are fine | O₂: 17.75 |
| 4 | Weights 12, 1, 16. Fuel 167, CO₂ 44 | kg CO₂ per kg fuel: 3.16 |
| 5 | The rest of the sum: 1 + 3.40 oxygen = 3.16 + 1.24 water. Nothing is lost (answers step 1) | none |
| 6 | Oxygen is 23.3 % of the air's mass; nitrogen only comes along and gets hot | kg of air: 14.6 |
| 7 | Turn it over: the perfect fuel-air ratio, 0.0685, for any fuel | formula: O₂ = c + h/4 (the full formula for air is in Practise: too much for P13 here) |
| 8 | Compare any fire with it: φ. Below 1 lean, above 1 rich | φ of ESN 011 at take-off: 0.443 |
| 9 | Lean: 56 % of the oxygen leaves the combustor unused. That is on purpose: it keeps the gas cool enough for the turbine (b2) | none |
| 10 | **Asks first:** same air, twice the fuel. What happens to the heat? Then: the oxygen is shared, much of the carbon gets one O instead of two (CO). In a real flame the mixing is uneven, and some carbon gets no oxygen at all: soot | double / the same / less |
| 11 | So why did those engines smoke, with air to spare? | choice: too little air in all / the fuel meets too little air at the flame / the flame is too cold |
| 12 | φ is an average. In the front of the old combustors the mix was rich on purpose, to relight high up. More air to the front: no smoke, harder to relight | none |
| 13 | Close: the recipe in one line; next, how hot the flame gets | none |

- Step 10's number: with a simple sharing rule (carbon to CO first, then water, then CO₂; heats of formation, fuel from the CEA file) φ = 2 gives 67 % of the heat of φ = 1, φ = 1.25 gives 90 %. The lesson says "about a third less" once and names it a simple model. It falls from the start (98 % at 1.05).
- Step 11: NASA's words: smoke "is the result of rich fuel-air mixtures in the primary zone". I don't claim an excess-air number for the JT8D: "more than twice" is said of ESN 011 only.
- Smoke is said to be mostly carbon (NASA: about 96 %).

## Do: design task "Clear the smoke"

About 12 minutes. **Deck:** none (two parts of one combustor, declared numbers).

ESN 011's combustor at take-off, imagined with an old-style front. Air 84.8 kg/s, fuel 2.576 kg/s. All the fuel goes in at the front, with only part of the air; the rest joins later.
1. Predict: more air to the front makes relighting high up easier or harder?
2. By hand: air the fuel needs (37.6 kg/s); φ of the whole combustor (0.443); φ of the front with 25 % of the air (1.77).
3. Then the model: choose the front's share in whole percent. Two demands that pull against each other: no smoke, front φ at most 1.25; and as rich as that allows, so it relights. Answer **36 %** (φ 1.232; 35 % gives 1.267). By hand 35.5 %, so round up; whoever types 35.5 gets a free note, "whole percent, and no smoke: round up".
4. Why not simply all the air at the front?
**Declared:** 1.25 is a limit made up for this task; mixing in the front is perfect; ESN 011's real front is b3's subject. b3 keeps the full split (front, middle, cooling, dilution): here there are only two parts.

## 3D: "Feed the flame" (`fun/`, on kit/fun/view3d.js)
One burner with two valves, fuel and air. The flame goes clear blue, yellow, then smokes; beside it stand the balls that are left: oxygen or carbon. **Methane only,** so no kerosene answer shows. Neither the 3D part nor the Do's end card shows φ of ESN 011 before it is asked. To find: nothing left over; half of the oxygen left; smoke.
Shown from step 12 on, never at a question; it shows no φ number and no heat. Said on the panel: colours are a picture, a real flame's colour depends on mixing too. Buttons and keys do everything; reduced motion; no WebGL: drawings stay.

## Missions: ESN 011's combustor is built
Watch: the casing. count: fuel nozzle. weigh: liner. air: swirler. phi: air holes. derive: control unit. Do: igniter. With all seven it lights. It doesn't say "you signed line 6": that belongs to the whole chapter.

## Links
- **Back:** f1 (units, kg per kg), c3 (heating value 43.1 MJ/kg). The check asks f1's units only, as the knowledge tree does; c3's heating value is taught again in one line.
- **Forward:** b2 takes 14.6, φ and "lean keeps it cool"; b3 takes "the front" and the relight trade; b8 takes CO and soot. c1, c3 and c4 use fuel flow only: nothing there contradicts this.
- **Left out:** flame temperature (b2), zones and cooling (b3), speed of reactions (b4), NOx, contrails, sulphur, humidity, dissociation, moles.

## Minutes (estimate, counted as for c4; nobody timed)
Check 3 · Watch 14 (8 questions, 1 guess) · Practise 5 × 3 × 2 = 30 · Do 12 · together **about 60**.

## Exit level

L1: count, weigh and compare by hand, with units, and say what is left over.

## Review

`f1.units`

## Personas

Core P1, P2, P4 (here as a combustion engineer), P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth.
- **P13** curious enthusiast, no maths beyond school: chemistry for the first time.

## Pictures

- `atoms.js`: molecules taken apart and put together (steps 2 to 5), always the same colours for C, H, O and N, with their letters.
- `scale.js`: a balance with fuel, oxygen, air and what comes out (steps 1, 4, 5, 6).
- `phi.js`: one bar, lean to rich, with ESN 011 on it (steps 8 to 10).
- `front.js`: the combustor cut open, a rich front and a lean front (steps 11, 12), and the Do.

**New pics primitives:** none

## Needed from others
No change to kit, core or JetRef so far.

## The recorded voice (29 December 2026)
Hope speaks the opening and the 13 steps: 14 clips, one take each, 3,901 characters, 22 kbps, level −16 LUFS. The Watch lasts 223 s, the opening 27.6 s. Replies, hints and "Explain again" stay text. The step that asks first has 3 s of silence instead of a spoken prompt (`fun/quiet.js`). If the opening's recording breaks, it goes on in silence; a broken clip in the Watch is read by the browser's voice, with a note and "Try the recording again". Without any recording the browser's voice reads everything.
