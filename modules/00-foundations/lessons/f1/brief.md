# f1 · Every number carries its unit · unit brief

Unit **f1**, concept "Algebra, trigonometry & units" (module 00, concept `#f1`). Re-cut of the v1 episodes
`docs/lessons/foundations/f1-1` (rearranging, tip speed), `f1-2` (units, Gimli) and `f1-3` (triangles) into one v2 unit.

## Story

- **Chapter:** Ch 1 · Foundations · "The Engine Asks" · Act I "Meet the engine". Your role: **Apprentice**.
- **Act beat:** the first of ESN 011's thirteen questions, the first tool handed to the apprentice
  (traveller line 1, "Toolkit issued"). The device is "ESN 011 asks: …".
- **Hook (the stake, and the hook is the calculation):** on ESN 011's test stand the fuel meter reads kilograms per
  second, the fuel truck counts litres and many pilots think in pounds. In 1983 such a mix stopped both engines of
  Air Canada Flight 143, a new Boeing 767, minutes after it started down from 41,000 ft (report, pp. 27 and 28): the crew turned litres into "kilograms" with a pounds-per-litre
  factor. The learner guesses the litres to add, then **redoes the fuel sum** with units written on every line, and sees
  the one line where the 1983 sum went wrong. Source: Final Report of the Board of Inquiry into Air Canada Flight 143,
  Boeing 767 C-GAUN, Gimli, 23 July 1983 (Lockwood, 1985). The Mars Climate Orbiter (1999) is cut from the narration:
  the learner does no sum on it, so it would be decoration (plan rule 1). It stays as one line in "Explain again".
- **The idea made visible:** a unit is a letter. The board shows the unit tokens travel with every number and strike
  through as they cancel, so a conversion is multiplying by a fraction equal to 1, a formula is checked by what is left,
  and an angle comes from a ratio whose units cancel to a pure number.

## Watch (at most 4 min to listen): "Every number carries its unit"

| Ch | Steps | What happens | The learner produces |
|---|---|---|---|
| 0 · 41,000 ft | 2 | ESN 011's three meters, three units; Flight 143's dipstick (7,682 L) and plan (22,300 kg) | **guess** the litres to add |
| 1 · Units are letters | 5 | a unit cancels like x/x; 1 kg = 2.2046 lb as a fraction equal to 1 (a level balance); the Gimli sum right; the 1.77 lb/L line, which the learner finds before it is explained; ESN 011's take-off fuel flow | **number**: litres to add; **number**: ESN 011's 2.576 kg/s in lb/h (exit task, part 1) |
| 2 · Turn it round | 4 | tip speed v = πDN/60 from one lap; the blade maker's limit wants N; undo in reverse order on both sides; the units check leaves "per minute" | **formula**: solve v = πDN/60 for N |
| 3 · The angle | 3 | at the tip, the blade crosses the air at U while it flows in at Cx; tan = opposite ÷ adjacent, the units cancel; why blades twist; link to m1 for the full velocity triangles (taught there, not here) | **number**: the tip inlet angle β₁ (exit task, part 2) |

ESN 011 numbers from JetRef: fan diameter, take-off N1, mass flow, hub-to-tip ratio, take-off fuel flow. Cx is computed
by continuity exactly as m1's calc does; U, Cx and β₁ are refereed against the engine model's fan triangles.

## Skills (4, new ids; the v1 ids f1.tip, f1.rpm, f1.units and f1.rel stay in docs/lessons/foundations/skills.js untouched)

| Id | Title | Kind | Types (each done clean once) | Surfaces |
|---|---|---|---|---|
| `f1.factor` | Convert with unit factors | number | fuel flow kg/s → lb/h; thrust kN → lbf; volume ↔ mass with a density (the Gimli type) | engines, a turboprop, a fuel truck, a car |
| `f1.solve` | Turn a formula round | formula | solve for a letter in a product/quotient; a two-step one (undo + then ×); with a constant to clear | tip speed, thrust = ṁΔV, ideal gas, power = torque × ω |
| `f1.spin` | Tip speed and rpm, both ways | number | tip speed from rpm; highest rpm for a tip limit; diameter for a target tip speed | fans, turbocharger wheels, wind turbines, grinding wheels |
| `f1.angle` | Angles from two sides | number | angle from two perpendicular speeds (tan⁻¹); one side from an angle (sin/cos); the long side (Pythagoras) | fan tip, crosswind on a runway, a swimmer in a river, a climb |

In the sample (24 Dec 2026) each angle problem has its own labelled triangle, and a short example stands before the first
problem that needs sin or Pythagoras (`pics/practise.js`). The worked example and the first guided problem are never of one type.

## Do (in-page): "Refuel Flight 143 right"

A live model of the 767's tanks: a slider for litres to add (10 L steps). It shows the litres on board, their mass at
0.803 kg/L, the plan's 22,300 kg, and a ghost bar of what the 1983 sum (× 1.77) claimed. Predict by hand first, then find
the **least fuel that meets the plan** (20,090 L in 10 L steps). The explain question: why the 1.77 sum looked fine.
In the sample a prediction within 0.5 % opens the model at once; any other is followed by the sum in three typed lines first.
A simulator deck does not fit: no simulator shows a refuel or a unit conversion, so the Do stays in the unit page.

## Exit level

**L1–2**: calculate by hand, with units and a sense check. The exit task (§9's "your turn"): convert ESN 011's
take-off fuel flow from kg/s to lb/h, then find the fan tip's inlet angle; plus the Do. Mastery: the four skills
(three clean answers on your own each, every type clean once) and the Do. In the sample a mission is finished after three right answers in its skill, of three types (`fun/short.js`); mastery keeps this rule and is the extra.

## Unit page

m1's template: lede, parts, outcomes (with the skill names), textbook map, notation crosswalk, results, Symbols.
There is no "Check what you already know" part: f1 is the course's first unit and builds on none. The review-due link
stays. Back goes to module 00's concept `#f1`.

## Panel

Core P1, P2, P4, P5, P6, plus:
- **P10, licensed aircraft maintenance engineer.** A fuel uplift in litres, kilograms and pounds is part of their work,
  and Gimli is a case study they know.
- **P13, curious aviation enthusiast on a phone.** Is the Gimli minute gripping, and do the pictures carry the idea
  without the maths?

## Pics

All unit-local in `pics/` (m1's pattern: `common.js` plus one file per scene, every number from calc, `data-at` /
`data-hi` cues per sentence, reduced-motion stills). No new shared primitive is needed.
