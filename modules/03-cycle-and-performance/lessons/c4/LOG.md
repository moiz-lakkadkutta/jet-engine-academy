# c4 lane log

| Step | Result |
|---|---|
| Skeleton | c205483 |
| First full build: Watch, pictures, skills, design task, unit page | cd6758e |

Decisions beyond the brief:
- The Watch has 12 steps: the brief's plan plus the trip calculation (in the units step) and a number question on the trade line.
- The fuel limit is 34 t. The exact answer is 84.5 m/s and the task's answer is 84 (33.97 t); 85 gives 34.03 t. Fuel is always shown to 2 decimals, so a miss never reads as 34. c3's task ends near the same fan (about 3.10 m): both use ESN 011's cruise point.
- The fighter-class engine is an example at the same cruise point and thermal efficiency, specific thrust 500 m/s. The page says it is not a named engine.
- Take-off and cruise TSFC are compared once, as the question whose right answer is “nothing about better or worse”. Practice repeats it beside a fair comparison.
- The simple model gives 15.2 where ESN 011 reads 15.36. Step 11's answer, “Going further” and the sources say so and say why.
- TSFC on the unit's boards is in g/(kN·s); the pound unit appears in one Watch step and two practice types.
- The keep-4-figures message follows the new course rule (`fair`, `NEVER`, `blamed`, the same code as c2). No c4 problem needs the message today: 22,400 problems, 0 with it, 0 free notes lost before and after. With the message forced on for every problem, the old code lost 306 free notes; the new code loses 0, blames 0 on a slip, and of 173 3-figure misses tells 142 and leaves 31 untold (`test/marking.mjs`).
- Merged lane/p2a 65daa5c (the final player of #67). The player hides unanswered answers itself, so c4 has no rule of its own; Chrome's raw tree holds none of the 7 before the answer and all 7 after it, on the built page at 390 and 1280 (`test/hidden.mjs`).
- Phone drawings (`picNarrow`) for steps 3, 4, 6, 7, 8, 10 and 11. Their words are the wide drawings' words, except that step 11 leaves out the TSFC on the line.
- Merged lane/p2a 5815e72 (the player moved to `kit/lesson/`); four paths in c4 changed. Gate counts for the final commit are in the build agent's report.

Referee report on e0f34a0 (all numbers match; 5 Medium, 11 Low):
- M1 fixed: step 6's feedback and recap 2 say to compare specific thrust only at the same height and flight speed (289 at take-off, from calc.js `fsTO`); the two standing-still practice notes give about 290 for a large airliner engine.
- M2 fixed: the supersonic airliner's TSFC is high because it flies faster; the line that speed “costs fuel” is gone.
- M3 fixed: step 9's question says simple model, same cruise, same thermal efficiency; the picture says “model TSFC”; the feedback explains 15.2 against 15.36.
- M4 fixed: the design task and step 10 name the losses in the fan's duct, with no figure.
- M5 fixed: the turbojet's second question asks about its air intake. No other item gives a turbojet a fan.
- L1 fixed: the fuel–air ratio is “counted on all the engine's air”.
- L2 fixed: “for the same thrust” added in both places.
- L3 fixed: the sources give the fan rule, the same air flow for each square metre.
- L4 fixed: “on average” in step 7's description; its extra text says why, and names the outside pressure.
- L5 not changed: the reason given does not hold. 338 m/s is ESN 011's jet at Mach 0.80. In faster flight the air arrives with more energy and the jet leaves faster too: a fan with pressure ratio 1.5 at Mach 2 would still give about 667 m/s against a flight speed of 590 (no losses). Drag stays the reason on the page.
- L6 fixed: both jet speeds are “once fully expanded”.
- L7 fixed: “modern airliner engines”.
- L8 fixed: the fighter turbofan's thermal efficiency is 0.36 to 0.42, so its TSFC runs from about 16.5 to 23.4.
- L9 fixed: recap 1 adds a similar throttle setting.
- L10 fixed: one closing sentence in the design task; the answer stays 84.
- L11 fixed: the lorry is on the road; the Breguet line says which unit TSFC needs.
