<!--
  Unit brief template (plan finish-2026-12-20, "Unit template" step 1; P1b).
  Copy this file to the unit's folder as brief.md, keep every heading and every **bold field**, and replace m1's
  answers with the unit's. `node tools/new-unit.mjs <id> --brief <path>` reads it, refuses it with a coded line per
  missing or bad field (NEW_UNIT_*), and only then writes the unit skeleton.

  What the factory reads, and the rule it checks:
    H1               `# <id> · brief: "<title>"`: the id must be the one on the command line; the title is the Watch's
    **Chapter:**     the design/story.md chapter;           **Act beat:** the act beat the unit serves
    ## Hook          not empty: a moment in ESN 011's story that poses a question the calculation answers
    ## Watch         "≤ N min" in the heading, N at most 4
    ## Skills        a table with Id, Kind and Skill columns; 3 to 6 rows; ids `<id>.<name>`, new (not registered or
                     frozen yet); Kind is number or formula
    ## Do            the design task, its title in quotes; **Deck:** none, or the simulator deck (#deck=…) once K2 lets
                     a brief name one
    ## Exit level    L1 to L4 (narrated-lessons §2 rule 12)
    ## Review        the built skills the unit's Check uses, as `ids` (none: write "none"; the Check part is left out)
    ## Personas      exactly 2 extra personas beyond the core P1, P2, P4, P5 and P6 (docs/lessons/testing/personas.md;
                     a persona not in that table is described here)
    **New pics primitives:**  none, or the JetPics names the unit needs, in backticks. A name the library does not
                     have yet stops the factory: the conductor adds it to kit/lesson/pics.js first (kit/README.md,
                     "Pictures library").
  Everything else (the Watch table, the numbers, the pictures) is for the lane and the reviewers, not the factory.
  The worked example below is m1, the proof unit, written as its brief would have been.
-->
# m1 · brief: "One equation runs every fan"

Unit id `m1` · module `05-turbomachinery` · exit level **L2**. Topic bank row m1 (narrated-lessons §9): Euler equation and velocity triangles.

## Story

- **Chapter:** Ch 5 · Turbomachinery · *The living stage* · role **Blade aerodynamicist** (`design/story.md` §5).
- **Act beat:** Act III. ESN 011 asks: "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?" m1 is the first unit of the chapter: the one equation every later blade unit uses.
- **Callbacks:** Ch 4's cycle hands the fan its pressure ratio; this unit says what the blades must do to deliver it.

## Hook

At take-off, ESN 011's fan puts about 40 MW into the bypass air alone: about 400 family-car engines. Where does it go? The calculation answers it: the blades spin the air, and the work per kilogram is blade speed times the change in swirl.

## Watch (≤ 4 min to listen, about 10 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 40 MW | hook, guess | The fan's power; guess what the blade's push mostly changes (never marked) |
| 1 · Derive it | 5 | Spin per kilogram, torque, power; the learner derives P/ṁ (formula ask); Euler's equation; no inlet swirl |
| 2 · The tip | 4 | The tip laid flat; the swirl the blade must leave (number ask); relative swirl; the exit angle β₂ (number ask) |
| 3 · What the blade feels | 3 | The blade slows the relative flow; de Haller's rule of thumb; spin slower, same work (choice ask) |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `m1.euler` | number | Work from Euler's equation | fan tip, axial stage, turbocharger, turbine |
| `m1.tri` | number | Exit velocity triangle | fan, axial compressor, turbine |
| `m1.derive` | formula | Rearrange and derive | Euler, triangles, continuity |
| `m1.pr` | number | Work to pressure ratio | fan, booster, HP stage |
| `m1.dh` | number | de Haller check | fan tip, hub, axial stage |
| `m1.cont` | number | Axial speed from continuity | fan face, booster, HP compressor |

## Do: design task "Design the slowest fan that works"

Predict, then test on a live model of ESN 011's fan tip: the lowest shaft speed at which the tip still does its work within de Haller's rule of thumb (W₂/W₁ ≥ 0.72). A slider for the speed (10 rpm steps), the triangles, the ratio. The why: a slower fan is quieter, with weaker shocks; the hub sections meet the limit first (a later unit).

**Deck:** none (the Engine Lab does not expose the fan tip's triangles; the Do stays in the unit page).

## Exit level

L2: find the work per kilogram and the triangles by hand, with units and a sense check, then use them against one constraint (de Haller).

## Review

`f1.tip`, `f1.rel`, `f1.units`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Dixon & Hall ch. 5 and Saravanamuttoo ch. 5.
- **P7** engineer who is not a native English speaker: symbols, Greek letters and the spoken form.

## Pictures

- `hook.js`: ESN 011 cut away, the bypass air corkscrewing, the power counter and the cars.
- `cascade.js`: the tip ring laid flat, the triangles, the passage and de Haller's gauge.
- `fan.js`, `side.js`: the fan seen from the front and from the side.

**New pics primitives:** none
