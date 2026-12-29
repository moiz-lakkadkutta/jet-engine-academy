# m3 · brief: "Why a compressor needs so many stages"

Unit id `m3` · module `05-turbomachinery` · exit level **L3**. Topic bank row m3 (narrated-lessons §9): axial compressors and fans; "number of stages for ESN 011's HPC".

## Story

- **Chapter:** Ch 5 · Turbomachinery · *The living stage* · role **Blade aerodynamicist** (`design/story.md` §5).
- **Act beat:** Act III. ESN 011 asks: "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?" m3 is the squeeze: how much one stage can do before the air turns back, and so how many stages the engine needs.
- **Callbacks:** m2's two high-pressure turbine stages and its loading ψ; m1's de Haller rule; Ch 4's cycle set the pressure ratio of 17.3.

## Hook

ESN 011's two high-pressure turbine stages (m2) drive its whole high-pressure compressor. Same shaft, same speed, nearly the same power. Yet the compressor needs eleven stages to use what two turbine stages supply. Why so many? The calculation answers it: the limit on slowing the air caps the loading of a compressor stage at about 0.37, so each stage takes about 52 kJ/kg of the 554 kJ/kg, and 554 ÷ 52 is more than ten.

## Watch (≤ 4 min to listen, about 15 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · Two stages drive eleven | hook, guess | The two turbine stages and the compressor on one shaft; guess what limits a compressor stage (never marked) |
| 1 · Uphill air | 4 | The learner says what a wider passage does to the air (choices), before the step explains it: the air slows, the pressure rises; the slow air at the wall turns back first; de Haller's limit, W₂/W₁ of at least about 0.72, becomes a limit on ψ: the learner works out W₂/W₁ for a loading of 0.5 (number ask, 0.65: too low), and the reply gives the loading the rule allows, about 0.37. The last of the four steps also says what φ does: a faster axial flow slows down by a smaller share, so ψ may be higher, but the air meets the blade closer to the speed of sound. Its "explained again" works one case in full: W₁/U = √(φ² + ((1 + ψ)/2)²), W₂/U = √(φ² + ((1 − ψ)/2)²) at R = 0.5 |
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

# The lesson since December 2026: opening, missions, 3D, a shorter Practise

## The opening, fact by fact (28 December 2026)

The machine is the eight-stage axial-flow compressor of the NACA, designed at Langley in 1938. Sources, all by NASA or the NACA, with the page numbers printed on the page:

- **SP-4305**: J. R. Hansen, *Engineer in Charge: A History of the Langley Aeronautical Laboratory, 1917–1958*, 1987.
- **SP-4306**: V. P. Dawson, *Engines and Innovation: Lewis Laboratory and American Propulsion Technology*, 1991.
- **Report 758**: J. T. Sinnette Jr., O. W. Schey, J. A. King, *Performance of NACA Eight-Stage Axial-Flow Compressor Designed on the Basis of Airfoil Theory*, dated 1 August 1944.

| Said or drawn | The source | Where |
|---|---|---|
| In 1938, two engineers want to squeeze air with spinning blades | designed by two engineers, named there, in 1938 | SP-4305 p. 221; SP-4306 p. 139 |
| They plan eight rows, one behind the other | eight stages | Report 758 p. 1, figures 1 to 3 on p. 3 |
| The first tests go well | the first tests showed that the machine had high potential | SP-4305 p. 222 |
| In one run, the blades are wrecked | the blades were destroyed during a run in which the compressor stalled | SP-4305 p. 222 |
| Too weak? One engineer thinks so, and gives up | he believed, incorrectly, that a weakness of the structure would prevent success, and abandoned the project | SP-4305 p. 222 |
| Others go on, and make the machine better | others went on refining the design (87 percent efficiency at a pressure ratio of 3.42) | SP-4305 p. 222; Report 758 p. 1 |
| What broke those blades? | not answered in the opening. Step 2's reply says it: the air had stopped following the blades. Step 3's "explain again" says how. The source's word, stall, stands in the symbols list only (GLOSSARY.md) | SP-4305 p. 222 |

- **Our own words, not the source's:** "One row isn't enough". It is what this lesson shows. The sources say nothing about anyone being hurt, so the opening says nothing about it either.
- **Drawn, not photographed:** the machine follows figure 2 of Report 758 (the upper half of its casing taken off), simplified and not to scale. The source doesn't say which rows broke: the picture breaks the four in the middle. "Rows" are the moving rows; the still vanes between them are left out of the drawing.
- **What we don't know:** Report 758 describes tests in 1941 and 1942 that a blade failure at 11,000 rpm ended (pp. 2, 6, 13). That may be the same wreck, so the opening does not say that the machine worked after it. The gauge and the whole compressor in that picture stand for the better design, not for one dated test.
- Nobody is named: not in the opening, and not in the Watch.

## The missions (`fun/missions.js`)

Eight missions build ESN 011's high-pressure compressor: drum (Watch), still vanes (`m3.count`), pressure gauge (`m3.stage`), moving blades (`m3.limit`), thermometer (`m3.poly`), casing (`m3.height`), control computer (`m3.derive`), front vanes (the Do). Then the engine runs. Three right answers of three types finish a skill's mission; mastering it is a longer way, as before. The blades' lengths come from `calc.js`, drawn 1.5 times too long.

## The passage and the stack in 3D (`fun/stack3d.js`)

- **Step 3, after its question, and step 4:** air between moving blades. The slider sets by how many degrees the blades turn the air. The inlet angle is the lesson's (φ 0.55, ψ 0.37) and the axial speed stays the same, so W₂/W₁ is cos β₁ ÷ cos β₂. At 21° the air keeps 72 percent of its speed; at 22° it turns back. Step 3 shows no number, because the rule comes in step 4.
- **Step 11:** add stages and set the work of each. One stage can do at most 52.06 kJ/kg (the lesson rounds the loading to 0.37: 51.7). Ten stages at 52 reach 520 kJ/kg; eleven at 51 reach 561.
- **Step 13:** the lesson's own stages, 50.4 kJ/kg each, one after another: 1.48 down to 1.20, together about 17.
- **Assumed for the picture:** where on the blade the slow air starts and how far it lifts, 26 blades in a row, and all stages giving up at the same work. The page says that a real row has more blades.
- It never stands at a step that asks, and never names the Do's 610 kJ/kg or its φ.

## The learner acts first (step 3)

The step asks what the wider passage does to the air. Its explanation, its equation, its picture and its 3D button wait for the answer (`kit/fun/find.js`; `fun/quiet.js` keeps the recorded voice silent there). Step 2's reply no longer says "slow it too much", which was the answer to it.

**The voice.** Hope speaks the opening (30.4 s) and the 16 Watch lines (221 s): `voice.js` and `fun/open-voice.js`. The captions are her words, with figures and symbols on the screen. The opening's pictures move at the word they belong to. Replies, hints and "Explain again" are text only. Where the recording can't play, the browser's voice reads.

**The check's questions** come from `fun/m1-check.js`: three of m1's skills, cut out word for word by `fun/from-m1.mjs`, so that the page need not carry m1's other eight. `test/from-m1.mjs` compares both files, draw by draw.
