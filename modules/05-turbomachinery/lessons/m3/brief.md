# m3 · brief: "Why a compressor needs so many stages"

Unit id `m3` · module `05-turbomachinery` · exit level **L3**. Topic bank row m3 (narrated-lessons §9): axial compressors and fans; "number of stages for ESN 011's HPC".

## Story

- **Chapter:** Ch 5 · Turbomachinery · *The living stage* · role **Blade aerodynamicist** (`design/story.md` §5).
- **Act beat:** Act III. ESN 011 asks: "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?" m3 is the squeeze: how much one stage can do before the air turns back, and so how many stages the engine needs.
- **Callbacks:** m2's two high-pressure turbine stages and its loading ψ; m1's de Haller rule; Ch 4's cycle set the pressure ratio of 17.3.

## Hook

ESN 011's two high-pressure turbine stages (m2) drive its whole high-pressure compressor. Same shaft, same speed, nearly the same power. Yet the compressor needs eleven stages to use what two turbine stages supply. Why so many? The calculation answers it: the limit on slowing the air caps the loading of a compressor stage at about 0.37, so each stage takes about 52 kJ/kg of the 554 kJ/kg, and 554 ÷ 52 is more than ten.

## Watch (≤ 4 min to listen, about 10 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · Two stages drive eleven | hook, guess | The two turbine stages and the compressor on one shaft; guess what limits a compressor stage (never marked) |
| 1 · Uphill air | 4 | The passage widens, the air slows, the pressure rises; the slow air at the wall turns back first; de Haller's limit, W₂/W₁ of at least about 0.72, becomes a limit on ψ: the learner works out W₂/W₁ for a loading of 0.5 (number ask, 0.65: too low), and the reply gives the loading the rule allows, about 0.37. The last of the four steps also says what φ does: a faster axial flow slows down by a smaller share, so ψ may be higher, but the air meets the blade closer to the speed of sound. Its "explained again" works one case in full: W₁/U = √(φ² + ((1 + ψ)/2)²), W₂/U = √(φ² + ((1 − ψ)/2)²) at R = 0.5 |
| 2 · Count the stages | 4 | Work per stage ψU² (number ask); stages = total work ÷ stage work (the learner derives n, formula ask; then number ask, rounded up) |
| 3 · Same work, less squeeze | 3 | Stage pressure ratio from the work and the inlet temperature (number ask, first stage); the last stage does the same work on hotter air and gets a smaller ratio; ratios multiply to 17.3. Two things the practice asks for are said here, each with a worked case in "explained again": the temperature rise of a whole compressor from its pressure ratio and efficiency, and why blades get shorter towards the back (denser air, the same mass flow, so less area) |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `m3.count` | number | Number of stages from the total work | HP compressor, booster, industrial gas turbine |
| `m3.stage` | number | Stage pressure ratio from its work | first and last stages, fan, lab rig |
| `m3.limit` | number | Highest loading a flow coefficient allows (de Haller), or W₂/W₁ from φ and ψ | HP compressor, booster, industrial gas turbine |
| `m3.poly` | number | Temperature rise from the pressure ratio | whole compressors of several sizes |
| `m3.height` | number | Blade height from continuity | front and rear stages |
| `m3.derive` | formula | Derive and rearrange stage relations | stage count, pressure ratio, W₂/W₁ |

## Do: design task "A compressor for 10 % more work"

A later version of the engine needs 10 % more work from its high-pressure compressor: 610 kJ/kg, not 554.1. The growth is invented for this task and the page says so. Shaft speed, mean radius and inlet air stay the same. The learner:

1. predicts the fewest stages (the tempting answer is 11);
2. works the lesson's own design by hand with the new work, before the model opens: one stage's work (55.45 kJ/kg), ψ (0.3968), W₁/U (0.8890), W₂/U (0.6273), W₂/W₁ (0.7056), and whether it keeps to de Haller's limit (it does not). After two misses a step can be shown. No hand step prints the final answer;
3. gets the live model, with two controls (the number of stages and φ), and finds the fewest stages, then the lowest φ that keeps to both limits, in steps of 0.01;
4. says why a higher φ cannot make eleven stages enough.

Limits: W₂/W₁ of at least 0.72, and a relative Mach number of at most 0.90 at the first rotor's mean radius. **Answer: 12 stages at φ = 0.54** (W₂/W₁ 0.7206, Mach 0.867). Eleven stages need φ = 0.58, where the Mach number is 0.908. Twelve pass from 0.54 to 0.58. By hand at 4 figures, 0.54 gives 0.7204 or more and 0.53 gives 0.7181 or less. Work left half-way is kept in the browser.

**Deck:** none

## Exit level

L3: from the total work, shaft speed, radius and loading, find the number of stages by hand, then check a design by hand and trade φ against stage count within two limits. (The first and last stage pressure ratios are practised in `m3.stage`, one at a time; the design task does not ask for them.)

## Review

`m1.dh`, `m1.pr`, `m1.cont`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Dixon & Hall ch. 5 and Saravanamuttoo ch. 5.
- **P10** licensed aircraft maintenance engineer: does it connect to the compressor they borescope (stage count, blade size, variable vanes)?

## Pictures

- `hook`: the high-pressure shaft from the side: eleven compressor stages, two turbine stages.
- `passage`: the widening passage with the slow layer at the wall, attached and then separated.
- `relay`: the stages as a row, each adding equal work, with pressure ratio falling and blade height shrinking from front to back.

**New pics primitives:** none

## Numbers and traps already checked by the track lead

- Engine model at take-off: compressor work `dhHPC` 554.1 kJ/kg; T25 377.6 K; T3 899.6 K and PRhpc 17.31 (JetRef); eHPC 0.895 (JetRef); N2 10,500 rpm (JetRef). dhHPC and T25 are not in JetRef: declare them, pin them in `test/referee.mjs`, and file a kit change request.
- Declared assumptions for this unit: mean radius 0.34 m (constant), so U 373.8 m/s; φ 0.55; reaction 0.5. With those, de Haller's 0.72 gives ψ of at most 0.372. With ψ = 0.37 each stage takes 51.7 kJ/kg, and n = 10.7, so 11. With constant cp and T3 − T25 instead, n = 10.1, also 11. Nothing in the course fixes ESN 011's stage count or this radius: say in the unit that they are this lesson's design.
- **Do not find T3 from the pressure ratio with constant cp:** it gives 938 K against the model's 899.6 K. Air at these temperatures has a higher cp. Say so once, in "explain again".
- m2 found 599 kJ/kg per kilogram of turbine gas; the compressor needs 554 kJ/kg of air. The powers balance (58.7 MW) because the flows differ (98.5 and 106 kg/s) and the shaft loses 0.5 %. Don't say the works per kilogram are equal.
- Do: ψ = 610 kJ/kg ÷ (n U²). `test/referee.mjs` finds the window again from first principles; `test/routes.mjs` works both sides of the answer by hand. `m3.limit` asks for W₂/W₁; the Mach limit is 0.90 (approved by the track lead).
- Annulus: about 0.15 m high at the front and about 0.022 m at the rear, at this mean radius. m5 uses this: small blades at the back are why small engines end in a centrifugal stage.
- Diffusion factor: DF = 1 − W₂/W₁ + ΔWθ/(2σW₁), limit about 0.6, design about 0.45.
- The module's m3 step (30-content-a.js:175) has the course's wording. Its worked example (11 stages for a pressure ratio of 10) is another machine: don't mix them up.
- Fans: cover them in "explain again" or one practice surface (the tip is supersonic and works partly by shock), not as a second lesson.
- **Taught before tested** (c2's lesson): `m3.limit` in Watch chapter 1, `m3.count` in chapter 2, `m3.stage`, `m3.poly` and `m3.height` in chapter 3. The Do's φ trade is chapter 1. The diffusion factor is not a skill here: m1's optional exam depth already practises it. Name it once in "explain again" as the measure designers use next to de Haller.
- **Checked by hand:** at φ 0.55, ψ 0.37 and R 0.5, W₁/U = 0.8785 and W₂/U = 0.6338, so W₂/W₁ = 0.721: just inside the limit.
- **From m2's panel:** the Do must ask for hand-worked values, not only a slider position. The formulas are not printed in problems the learner does alone. A practice picture shows this problem's own triangle, not the opening picture.
