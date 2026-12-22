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
- The keep-4-figures message follows the new course rule (`fair`, `NEVER`, as in c2). In c4 no problem needs it today: 22,400 problems, 0 with the message, 0 free notes lost before and after. With the message forced on, the old code lost 306 free notes and the new code 0 (`test/marking.mjs`).
- Hidden answers are out of Chrome's raw accessibility tree until they are given (`test/hidden.mjs`).
