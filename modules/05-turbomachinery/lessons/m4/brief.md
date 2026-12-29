# m4 · brief: "The line a compressor must never cross"

Unit id `m4` · module `05-turbomachinery` · exit level **L3**. Topic bank row m4 (narrated-lessons §9): compressor maps, stall and surge; "surge margin from a map". Written by ant-22, 29 December 2026, from swarm/briefs/m4.md. For ant-20 to read before anything is built.

## Story

- **Chapter:** Ch 5 · Turbomachinery · *The living stage* · role **Blade aerodynamicist** (`design/story.md` §5).
- **Act beat:** Act III. ESN 011 asks: "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?" m3 set how hard each stage works at one speed. m4 shows what happens when the engine leaves that point.
- **Callbacks:** m3's eleven stages, and its slow layer of air that turns back. Forward: Ch 11, where the engine's computer limits the fuel. f4 (being written now) tells how long the rotor takes to speed up: m4 only says "seconds" and uses no time constant.

## Hook

ESN 011 runs on the test stand at 30 % of its thrust. The test asks for full power, at once. The fuel can rise in a moment, but the heavy rotor needs seconds. How much fuel is too much? The calculation answers it: the choked turbine lets hotter gas through only at a higher pressure, and on this map the compressor gives up at 1,653 K, before the gas reaches its own limit of 1,873 K. (Not a broken-off landing: f4 tells that.)

## The opening (about 27 s): the reserve NASA spent

1. "In the 1980s, NASA flies a jet with a bold idea."
2. "Every jet engine keeps a reserve, for bad moments."
3. "But on a calm flight, most of that reserve lies unused."
4. "So a computer spends some of it, four times a second."
5. "And the engine pushes up to a tenth harder!"
6. "But how far is too far? To be sure, they even push the engine over the edge, on purpose."
7. "With the computer on watch, that never happens by accident."
8. "So where is that edge? Let's find it in our own engine."

| Said | Source, all NASA, all read by me (copies in source/) |
|---|---|
| the 1980s; a jet; NASA | F-15 HIDEC, mode ADECS: engineering from 1983, flights from 1986. NASA fact sheet FS-022 and nasa.gov/reference/f-15-flight-research-facility |
| a reserve | "Substantial stall margin is built into engine control schedules to accommodate the distortion" at extreme angles: Stewart, AIAA-92-4106, p. 3 of the PDF |
| on a calm flight, part isn’t needed | "at times when the inlet distortion is low and the full engine stall margin is not required": *An Overview of Integrated Flight-Propulsion Controls Flight Research on the NASA F-15*, NTRS 19950026589, PDF p. 11. An example with numbers, 22 % in all and 14 % needed: NTRS 19850007420 |
| a computer, four times a second | the same page 11: "computed and sent to the DEECs 4 times per second" |
| up to a tenth harder | fact sheet: 8 % to 10.5 % more thrust, depending on altitude; p. 11: 8 to 10 % at 30,000 ft |
| over the edge, on purpose | p. 11: "Intentional stalls were also conducted to validate the stability audit procedures"; fact sheet: "intentional stalls were induced to validate ADECS methodology" |
| never by accident, in those flights | fact sheet: "No stalls were encountered during even aggressive maneuvering" |

Nobody hurt, nobody named, no living person blamed. "Bold idea", "bad moments", "over the edge" and "on watch" are our words. The opening doesn't say what gives up (NASA: the engine stalls), because step 2 asks it; step 2's reply does. NASA's margin is that of the **fan**, raised by closing the nozzle; ours is the HP compressor, raised by hotter gas. Step 13's "Explain again" says so. No other lesson uses this story. The opening doesn't say "surge margin", which way the point moves, or any of our numbers.

## Watch (≤ 4 min to listen, about 14 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · Full power, now! | 1 hook, 2 guess | Full power at once: guess what gives up first, the turbine's metal, the flame or the air in the compressor (never marked) |
| 1 · Read the map | 4 | **3** Flow across, pressure ratio up. One speed, one line: close the exit, and there is less flow and more pressure, until the air turns back. The ends make the surge line. **4** Corrected flow and speed: what the flow would be on a standard day, so one map fits a hot day and a mountain (number ask: 47.76 kg/s, 321.9 K, 137.5 kPa give 37.2 kg/s). **5** The turbine's nozzles are choked: they fix PR ÷ (corrected flow × √(T₄/T₂₅)). That draws the working line. On the board, worked with numbers: from take-off (17.31; 52.7 kg/s; T₄/T₂₅ 4.961) to 30 % thrust (37.2 kg/s; 4.091) the rule gives 11.1. **6** Surge margin, at the same corrected flow (number ask: working 11.00, surge 12.54 give 14 %). The reply also turns it round: 12.54 ÷ 1.14 = 11.00 is the highest pressure ratio that keeps 14 % |
| 2 · Too much fuel | 4 | **7** More fuel, rotor not yet faster. The turbine now gives more than the compressor takes: the **spare power**, which will speed the rotor up. **8 The learner acts first:** where does the point go: along the line to more flow, up to less flow and more pressure, or nowhere? After the answer, why: hot gas is bulky, the nozzles can't take it, the pressure must rise. **9** Derive T₄ at surge ÷ T₄ now (formula ask). **10** With the end of this speed line, 35.71 kg/s and 11.83: how hot at surge? (number ask: 1,653 K) |
| 3 · Keep away from it | 4 | **11** What happens there: rotating stall (a patch that runs round) or surge (the whole flow turns back, a bang, again and again). **12** The bleed valve: some air leaves before the turbine, so the compressor passes more. The turbine gets the share 1 − b, so T₄ at surge is divided by (1 − b)²: with 5 %, 1,832 K (choice ask: what does the lost air cost?). **13** What the reserve is for: crosswind, worn blades, a fast lever. **14** Close, on to Practise |

At most about 45 spoken words a step, one formula at a time. Total about 540 words, under 4,000 characters with the opening.

**Order of the giveaways:** 1,653 K stands in this brief's hook, not on the page before step 10's answer; the first steps only ask how hot is too hot. Step 3 says that less flow goes with more pressure along the line, but not that hotter gas does it: step 8 asks that. Step 5 says that the nozzles fix the ratio, and shows no moving point. 1,832 K comes only in step 12.

## Skills (5, and 1 in Exam depth)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `m4.corr` | number | Corrected flow or corrected speed | fan on a hot day, HP compressor, turbocharger, test cell |
| `m4.margin` | number | Surge margin, or the highest pressure ratio a margin allows | HP compressor, booster, turbocharger, fan |
| `m4.line` | number | Pressure ratio on the working line at another setting | HP compressors with a choked turbine |
| `m4.fuel` | number | Gas temperature at which the point reaches the end of its speed line, bleed shut or open | acceleration of several engines |
| `m4.derive` | formula | Derive and rearrange map relations | corrected flow, margin, choked turbine |
| `m4.greitzer` | number | Stall or surge: Greitzer's B (exam depth, `depth: true`) | lab rig, core compressor, pipeline compressor |

The wrong belief asked again in Practise, on their own: "the margin is the gap divided by the surge value", and "a faster shaft is what moves the point first". Variants with a number that isn't needed: the shaft speed in `m4.fuel`, the outside pressure in `m4.margin`.

## Do: design task "Full power without the bang"

**The engine is worn now:** after years of service its surge line lies 3.5 % lower: 0.965 × the values shown (invented for the task, and the page says so). Everything else is as in the Watch. So no number the Watch has given is an answer here. The learner sets the first moment of the acceleration, before the rotor has sped up. **Start:** 30 % thrust, 1,317 K. **Goal:** the quickest start of the acceleration, that is the most spare turbine power. **Limits:** at least 4 % surge margin left; gas at most 1,873 K, ESN 011's take-off temperature.

1. Predict: which bleed is best: shut, a little, or as far open as it goes?
2. By hand, before the model opens, each graded with its named slips. Given: surge line at this flow 12.10, end of the speed line 35.71 kg/s and 11.42. Margin now: 10.0 %. T₄ at surge, bleed shut: 1,540 K. With 8 % bleed: 1,820 K (1,819 and 1,819.5 are right too). Can the gas reach 1,873 K with 8 %? No.
3. The live map: gas temperature in steps of 10 K, bleed 0 to 20 % in steps of 1 %. It shows the margin left with one decimal, the two limits and the spare power as a bar.
4. Why not more bleed?

**Answer: 12 % bleed and 1,870 K** (margin left 4.3 %, spare power 22.6 % of what the turbine gave before). With 11 %, 1,870 K leaves 2.8 %: too little, so only 1,830 K (21.3 %). With 13 % the gas can't get hotter, so the lost air only costs power (21.7 %). Shut: 1,450 K and 7.9 %. The same answer with two different shapes of the speed line (numbers/worn.mjs). The page never names a bleed or a temperature first.

**Deck:** none

## Exit level

L3: correct a measured flow, place the point, find the surge margin, find the largest step in gas temperature by hand, then trade bleed against temperature within two limits.

## Review

`m1.pr`, `m3.stage`, `t1.power`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P8** senior whole-engine performance engineer: map definitions, the working line, which surge margin, the transient.
- **P10** licensed aircraft maintenance engineer: what surge sounds like, what it damages, what the crew and the shop see.

## Pictures

- `hook`: the lever forward, fuel up at once, the rotor slow.
- `map`: axes, one speed line, the surge line, the working line, the moving point; also in the Do. No picture beside a problem shows that problem's answer: each skill gets a sketch with its own numbers.
- `stall`: seen from the front, one patch running round, against the whole flow turning back.
- `gate`: the choked nozzles: cold gas fits, hot gas is bulky.

**New pics primitives:** none

## 3D: "The gate behind the compressor" (`fun/gate3d.js`)

Compressor, burner and the turbine's narrow nozzles in one cut duct. Two controls: more or less fire; the bleed valve. Hotter gas swells, the nozzles let less through, air piles up, the pressure bar climbs; too far, and the flow turns back. **To find:** make it surge; then open the valve and make the same fire safe. No kelvin, no percentages, no pressure ratio on it, because the Do asks for them. Offered at step 8 once it is answered (no valve yet), at 11 (make it surge, bring it back) and at 13 (with the valve). Never at a question.

## Missions: ESN 011's surge guard (`fun/missions.js`)

Watch: compressor. `m4.corr`: inlet probe. `m4.margin`: margin gauge. `m4.line`: turbine nozzles. `m4.fuel`: fuel valve. `m4.derive`: engine computer. Do: bleed valve. Then the engine runs. Exam depth stays an extra.

## Numbers: which model each comes from

The page works with the rounded figures it shows: 11.83 and 35.71 give 1,653 K (unrounded: 1,654).

**A. The course engine model** (knowledge-tree/src/physics-model.js, sea level, static), rounded to 4 figures. JetRef has the take-off point's 17.31, 1,873.2 K, 10,500 rpm, 899.6 K. It has **no** point at 30 % thrust: declared in calc.js, pinned in `test/referee.mjs`, kit change request filed.

| | 30 % thrust | take-off |
|---|---|---|
| thrust | 91.99 kN | 306.6 kN |
| N2 | 8,615 rpm | 10,500 rpm |
| flow into the HP compressor | 47.76 kg/s | 106.0 kg/s |
| T₂₅, P₂₅ | 321.9 K, 137.5 kPa | 377.6 K, 233.4 kPa |
| corrected flow, corrected speed | 37.2 kg/s, 8,151 rpm | 52.7 kg/s, 9,173 rpm |
| pressure ratio | 11.00 | 17.31 |
| T₄ | 1,317 K | 1,873 K |

**B. This lesson's own map, not measured data and not a fact about ESN 011.** The course has no map for it. The working line goes through the model's points. Declared: surge margin 14 % at 30 % thrust and 20 % at take-off (surge line PR = 1 + 0.0425 × flow^1.55); each speed line ends at 96 % of its working flow. Both margins say: the reserve is smaller at low power. The module's map says the same with other numbers (22 % and 7.9 %): another machine, don't mix them.

**C. The choked turbine.** PR ÷ (corrected flow × √(T₄/T₂₅)) in the model runs from 0.1453 to 0.1476, idle to take-off: constant within 1.6 %. From take-off, the rule gives 11.11 at 30 % thrust against the model's 11.00: 1 % off, and the page says so.

**D. What the fuel step leaves out, said once in "Explain again":** the added fuel's mass (about 0.7 % more gas), the change of the burner's pressure loss, the air's own inertia. T₂₅ and P₂₅ stay nearly the same, because the fan hasn't changed speed yet. Spare power assumes the same pressure ratio across the turbine (its own exit is choked too) and leaves out the shaft's losses.

## Changes against the draft brief

1. **T₄ at surge is found along the speed line, not at constant flow.** The draft's shortcut, T₄ × (1 + margin)², gives 1,711 K; the real path ends at 1,653 K. The shortcut errs to the dangerous side. The margin keeps the course's definition, at constant corrected flow, and is used only for that. A learner who mixes them gets that message by name.
2. The start is a real point of the model (30 % thrust), not take-off, where the gas is at its limit already.
3. The Do has a cost for bleed, so it has one best answer and isn't "open it all".

## Definitions and signs

SM = (PR surge − PR working) ÷ PR working, at the same corrected flow. "Explain again" names two others: at constant speed, and one that uses the flow too. Reference: 288.15 K, 101.325 kPa. Bleed as a share of the compressor's air. Totals everywhere. "Stall" is what the air does at a blade; "surge" is what the whole flow does. NASA's pages say "stall" for both; we keep them apart.

## Left out

Variable vanes (m3 names them), stability audits in full, hysteresis and hung stall, distortion models, spike and modal inception (m11), the rotor's acceleration in time (f4 and the Transients simulator), measured maps.

## Links

Back: m1 (work to pressure ratio), m3 (separation, stages). Forward: m5 reads this map for a centrifugal compressor and must use the same margin definition; Ch 11 (control); Transients simulator.

## Minutes

Listening 4, with the questions about 14, Practise and Do counted at the end as in the other lessons.

## Sources for the exam depth and step 11 (read by me, copies in source/)

- **Greitzer's B:** MIT OpenCourseWare 16.50 (spring 2012), lecture 25, p. 5: in a single-stage compressor, B below about 0.8 leads to rotating stall, higher values to surge; for many stages the critical value is lower. So 0.8 is used for single-stage rigs only; a problem about another machine states its own critical value. Greitzer's 1976 paper itself: only the abstract was found, so it is not cited for a number.
- **What the crew hears, what it damages:** FAA, *Turbofan Engine Malfunction Recognition and Response*, final report, 17 July 2009, PDF pp. 25, 42, 43, and the training text *Airplane Turbofan Engine Operation and Malfunctions* (SKYbrary 1622), PDF pp. 18 to 20: a very loud bang with yaw and vibration; flames can be seen at the inlet and the tailpipe; a rare event; a single surge and recovery takes fractions of a second; one surge rarely causes severe damage, but repeated surging overheats the turbine and can break compressor blades. These texts use "surge" and "stall" for the same event; we say so once.
- **Margin of real engines:** NASA's 22 % (NTRS 19850007420) is the number we name. Walsh & Fletcher's 15 to 25 % was not read and is left out.

## Read by ant-20, 29 December 2026 (brief-review.md): "go on after repairs 1 to 3"

All done in this version: the opening no longer answers the guess; spare power is taught in step 7; the two rules that Practise turns round have a worked line on the board. 1,653 K depends on the declared 96 % (94 % gives 1,628 K, 98 % gives 1,686 K): every place that names it says "on this map". 12 % bleed holds with four more curve shapes.
