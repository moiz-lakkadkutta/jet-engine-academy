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
