# c3 · brief: "Where the fuel goes"

Unit id `c3` · module `03-cycle-and-performance` · exit level **L2**. Topic bank row c3 (narrated-lessons §9): thermal, propulsive and overall efficiency; why engines get bigger.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks how big it should be. c3 answers why a big fan beats a hot, fast jet.
- **Callbacks:** c1 showed that moving more air more gently leaves less wake. c2 found how much of the fire can become work. c3 follows the fuel all the way to the aircraft. Forward: c4 (the airline's number), c5 (real losses).

## Hook

At cruise ESN 011's fuel gives 26.5 MW. Only 9.5 MW ends up pushing the aircraft along. Where do the other 17 MW go? The calculation answers it: 14.9 MW leaves as heat in the exhaust and 2.2 MW is left as moving air behind the aircraft. The engine is two machines, one after the other, so its efficiency is a product: 44 % × 82 % = 36 %.

## Watch (≤ 4 min to listen, about 11 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 26.5 MW | hook, guess | The fuel's power as one bar; guess how much pushes the aircraft (never marked) |
| 1 · Fire to moving air | 2 | Power added to the air; thermal efficiency (number ask) |
| 2 · Moving air to push | 4 | Thrust power = thrust × flight speed; the wake is what is left; the learner derives the propulsive efficiency for one jet, 2/(1 + Vj/V0) (formula ask); two jets compared |
| 3 · Bigger, not faster | 3 | Overall = product (number ask); the usual misconception, "a faster jet is more efficient" (choice ask); why not an endless fan: size, weight, drag; close |

Every number from calc.js (JetRef cruise + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `c3.thermal` | number | Fuel power and thermal efficiency | turbofan, turbojet, small business-jet engine |
| `c3.propulsive` | number | Propulsive efficiency from the speeds | turbojet, turbofan, propeller, boat's water jet |
| `c3.overall` | number | Thrust power and overall efficiency | turbofan, turbojet, turboprop |
| `c3.size` | number | Jet speed and air flow for a target efficiency | turbofan, propeller, water jet |
| `c3.derive` | formula | Rearrange and derive | thrust power, wake, propulsive and overall efficiency |

## Do: design task "Size the fan"

The cruise thrust and flight speed are fixed. Find the smallest fan diameter (whole centimetres) whose single, fully expanded jet reaches a propulsive efficiency of at least 85 %. Hand steps, graded: the jet speed for 85 %, then the air flow for the thrust; then the live model with the fan drawn to scale beside ESN 011's own 2.82 m. The why: what the bigger fan buys, and what it costs in weight, drag and ground clearance.

**Deck:** none (one declared jet, not ESN 011's two streams).

## Exit level

L2: follow the fuel's power to the aircraft by hand, with units, and size an engine from a target efficiency.

## Review

`c1.net`, `f1.units`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Saravanamuttoo ch. 3 and Cumpsty and Heyes.
- **P8** whole-engine performance engineer: are the definitions (jet kinetic energy, pressure thrust, effective jet speed) honest?

## Pictures

- `hook.js`, in the style of `~/jet/swarm/VISUALS.md`: a real-looking engine at cruise. Fuel goes in; hot exhaust and moving air leave behind it. One clear action. The fuel's 26.5 MW is one bar beside it. It must not split before the guess: that would show the answer.
- `wake.js`: an engine passing, with the air left moving behind it; fast thin jet against slow wide jet.
- `eta.js`: propulsive efficiency against jet speed ratio, turbojet and ESN 011 marked.
- `do.js`: the fan to scale, its air flow and jet.

**New pics primitives:** none

## Numbers and traps already checked by the track lead

- Engine model, cruise: thrust 40.05 kN, flight speed 237.35 m/s, fuel 0.6153 kg/s × 43.1 MJ/kg = 26.52 MW, thrust power 9.507 MW, power added to the jets 11.66 MW. Thermal 44.0 %, propulsive 81.5 %, overall 35.8 %. The product of the exact values must equal the overall value.
- **The bypass nozzle is choked**, so its jet still has pressure to spend. Use the fully expanded (effective) jet speeds: bypass (momentum + pressure thrust) ÷ flow = 329.3 m/s, core 429.4 m/s. Using c1's 303.0 m/s for the bypass gives a wrong energy balance. Say this where the learner needs it, in one plain sentence. Compare with the model's own `V19e`, `etaThermal`, `etaProp`, `jetKE`, `wakeKE`, `exhaustHeat`: if a definition differs, state which one the unit uses.
- The formula 2/(1 + Vj/V0) is for ONE jet, all from the outside air, fuel mass ignored. For ESN 011's two streams use the energy balance (81.5 %), not the formula with an average speed (about 82.4 %). Do not mix the two without saying so.
- Do: 85 % needs Vj = V0 × (2/0.85 − 1), about 321 m/s, about 478 kg/s, about 3.10 m if flow per fan area stays ESN 011's (2.82 m for 395.1 kg/s). Declare that scaling.
- c1's design task already asked for the slowest single jet that carries all of ESN 011's air. Do not repeat it.
- Check the exact skill ids of c1 before naming review skills.
