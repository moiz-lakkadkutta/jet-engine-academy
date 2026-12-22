# c2 · brief: "Squeeze first, then burn"

Unit id `c2` · module `03-cycle-and-performance` · exit level **L2** (knowledge-tree `c2`, prerequisites t2, t3). Topic bank row c2 (narrated-lessons §9): the ideal Brayton cycle; efficiency depends only on pressure ratio.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "What pressure ratio, bypass ratio and turbine temperature should I be built to?" c2 answers for the pressure ratio.
- **Callbacks:** c1 found what thrust is made of. t1 priced the compressor's work. c2 asks how much of the fire can become work at all. Forward: c3 (the jet's share), c5 (real losses).

## Hook

At take-off ESN 011 burns 2.576 kg of fuel every second: a 111 MW fire. Light the same fire in the open air and you get hot air and no work. How much of the 111 MW could even a perfect engine turn into work? The calculation answers it: 1 − 1/40^0.2857 = 65 %, about 72 MW, set by the pressure ratio alone and not by how hot the fire is.

## Watch (≤ 4 min to listen, about 12 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 111 MW | hook, guess | The fire in the open and in the engine; guess the best share (never marked) |
| 1 · The loop | 2 | Squeeze, burn, expand, exhaust on a T–s diagram; the learner computes T3 (number ask) |
| 2 · The books | 4 | Heat in, heat thrown away; the learner derives the efficiency (formula ask); the fire's temperature cancels; ESN 011's 65 % (number ask) |
| 3 · Hotter, or harder? | 3 | The usual misconception, "a hotter fire is more efficient" (choice ask); why not squeeze for ever: work per kilogram peaks; close |

Every number from calc.js (JetRef take-off + declared assumptions: ideal parts, cold-air cp and γ all the way round). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `c2.squeeze` | number | Temperature from pressure ratio | jet compressor, turbocharger, shop compressor, turbine, helium circulator |
| `c2.books` | number | Heat, work and efficiency of a loop | jet core, power-station gas turbine, microturbine, helium turbine |
| `c2.eff` | number | Efficiency from pressure ratio | first jets, power station, microturbine, helium turbine, modern core |
| `c2.peak` | number | Pressure ratio for the most work | jet core, helicopter engine, power station, helium turbine |
| `c2.derive` | formula | Rearrange and derive | loop temperatures, work, efficiency, peak |

## Do: design task "Design the gentlest squeeze"

The lowest whole-number pressure ratio at which ESN 011's ideal core still turns at least 60 % of its heat into work. Predict it by hand (invert η = 1 − 1/r^0.2857), check the compressor exit temperature it gives by hand, then test on a live T–s loop with the efficiency, the work per kilogram and T3. The why: each extra squeeze buys less, makes the air at the flame hotter, and past the peak costs work per kilogram.

**Deck:** none (the Engine Lab runs the real cycle with losses; this task needs the ideal loop).

## Exit level

L2: find the ideal efficiency and the loop's temperatures by hand, with units and a sense check, then use them against one target.

## Review

`f1.units`, `t1.work`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Saravanamuttoo ch. 2 and Cengel's gas power cycles.
- **P8** whole-engine performance engineer: is the ideal cycle flagged honestly against ESN 011's real numbers?

## Pictures

- `hook.js`: the same fire twice, in the open and inside ESN 011's core; the 111 MW bar.
- `loop.js`: the T–s loop to scale, coloured by JetTemp, built with the voice; the same frame from step to step so it morphs.
- `books.js`: heat in, heat out and work as bars to scale; the efficiency and work curves against pressure ratio.
- `do.js`: the live loop with the 60 % target.

**New pics primitives:** none
