# f3 · build log

Started 2026-12-22 on `unit/f3`, from origin/main 61c2dd2.

## Every problem type against the Watch (written before the skills)

"Step" is the Watch step whose voice or picture must teach it. Text in "more", hints and the key does not count.
From f1, asked in Review: angles from two sides, turning a formula round, units.

| Type | What it needs | Step |
|---|---|---|
| `f3.add` engine thrust in a climb | parts of an arrow: size × cos, size × sin | 3 |
| `f3.add` mount forces, two tow ropes | add part to part, then the size from the two parts | 3, 4 |
| `f3.add` wind on a landing aircraft | the part along the runway and the part across it | 3 |
| `f3.rel` fan at mid-span, propeller, wind turbine, turbine blade | wind seen = air − blade, then the size | 4, 5 |
| `f3.rel` cyclist in rain | the same subtraction, then the angle (f1) | 5 |
| `f3.dot` power from force and velocity, in parts | across × across + down × down | 6, 7 |
| `f3.dot` weight along the flight path | the part along: size × cos | 6 |
| `f3.dot` power of a pull at an angle, power of a blade | the part along the motion × the speed | 6, 7 |
| `f3.mat` bearing support, sheared panel, size of the movement | each row is a dot product with the push; the size from the two parts | 4, 8, 9 |
| `f3.mat` "it moves the way you push it" (wrong belief) | the row for the other gauge is not zero | 2, 8 |
| `f3.eig` equal-diagonal table: support, two coupled blades, stretched panel | (1, 1) gives a + b, (1, −1) gives a − b | 11, 12 |
| `f3.eig` a direction is given: find its factor | movement ÷ push, the same in both parts | 10, 12 |
| `f3.derive` parts, relative speed, rows, factors | the same rules in letters | 3 to 5, 8, 11, 12 |
| The Do by hand | a push through the matrix; movement ÷ push in both parts; the larger factor; the angle from the two parts | 5, 8, 9, 12, 13 |
| The Do on the model | turn the push until the two arrows line up; the biggest factor is the softest direction | 10, 12, 13 |

**Cut, because the Watch has no room to teach it:** engine axes to ground axes (`f3.mat`); finding the factors of a table with
unequal diagonals by the characteristic equation (`f3.eig`). The Do's table has unequal diagonals, but the learner finds its
direction with the model, not by a formula.

## The brief's numbers, checked in node

All right: 10 kN down gives 20 µm across and 50 µm down; factors 7 and 3 (143 and 333 kN/mm); the Do's factors 7 and 2, at
26.57°, so 27° in whole degrees.

- **26° and 27° can't be told apart by the movement** (6.9997 and 6.9998 µm per kN). The Do accepts answers within 1° of 26.57°,
  and the same line pushed the other way (207°).
- **The brief calls the dot product "how much of one arrow lies along another". That is wrong** and was in the Watch until the lead
  found it. The part of a along b is a × cos; the dot product is that times the size of b. The Watch, skill, key and recap now say so.
- **The support's numbers are illustrative.** The unit says so.

## Title

The brief's title, "Push it down, it moves sideways", fails check M1C-12: "sideways" is a banned word. The check stays as it is, so
the unit needs another title. Working title: "Push it down, it moves to the side". The owner decides.

## Changes after f2's first tester round

- **The Do can no longer be passed by moving the slider alone.** After the prediction the learner works by hand, one idea a step:
  (1, 2) the movement for [1, 1] kN, 8 and 5 µm, so it is turned; (3) a test of [3, 1], [2, 1] and [1, 2], with "None of them" as a
  fourth choice, so that the question does not say that one is special; each wrong choice is answered with its own two factors;
  (4) the factor of [2, 1], 7 µm/kN; (5, 6) the movement across and the factor of [1, −2], 2 µm and 2 µm/kN; (7) which is softer;
  (8) its angle, 26.6°. Then the model opens. A worked solution with a sense check always follows. New numbers: `F3.H` in calc.js.
- **Types per skill:** add 3, rel 3, dot 4, mat 4, eig 4, plus 15 formulas by 3 methods. "Climb" and "crosswind" were the same maths,
  as were "fan" and "propeller": each pair is now one type with more machines. "Two coupled blades" left f3.mat (it is still in f3.eig).
- **Time:** a run without mistakes is 44 problems (counted in the browser). At about 1.5 min each, an estimate, that is 60 to 80 min.
- **Tolerance:** 0.6 % in place of 1.5 % (rain angle: 0.5° before). A draw is used only if 3-figure working passes by every taught route.
- **Small slips:** where the tolerance is more than a tenth of a slip's own value, its message says "It may be ...", because other small answers get it too.
- **Times:** the unit card reads the first "About N min" of each part. It now shows Watch 10, Practise 60 to 80 and Do 15 min. The Do's time is a guess.
- **Printed sums:** test/do.mjs `sums()` works every printed sum again from the numbers on screen: in the Do (unit-page.mjs), in the Watch
  and its pictures (routes.mjs). routes.mjs already did it for each Practise line.
- **Watch step 10:** "push: circle" stood beside the ellipse. Both names now have a line to their own curve.
- **Wording:** "favourite direction", "stubborn", "machine for arrows" and "gives more" are gone. "Matrix" is said before the first matrix question.

## Kit change requests

Open, for the PR:

1. `stage-page.mjs` reads "137 kN × sin 18°" as 137 × 18. It should work out sin and cos. f3 writes sin(18°), which the check skips as "no plain sum".
2. The formula reader takes a typed `x` as × and shows `w` as ω, so neither can be a letter in a problem.
3. The unit template loads f1's old skills file and names `f1.units`, which does not exist.
4. `layout.mjs` L9 looks for overlapping labels 0.6 s after the page opens. f3's labels fade in later, with the jack, so it looked at a
   picture without labels and passed. In Watch at 360x640, 375x667 and 390x664, two labels lay on the drawing. It should wait until the
   labels show, or stop the motion. f3 has its own check, test/phones.mjs, and its own phone picture for Watch step 1 (`P.hookN`).

5. `node tools/new-unit.mjs --self-test` (so also tools/test.mjs) fails on any branch with a unit that is not registered yet: it freezes
   all skill ids, f3's too, but registers only its own sample unit. It passes in a copy with f3 registered. It should leave out other new units.

6. The lessons gate runs `pinned.mjs` only for registered units and says nothing when it leaves it out. It should print a NOTE. For f3 it was
   run in a throwaway copy with f3 registered.

7. `progress.mjs` types two wrong answers into the final box on the review page. When a unit's first skill has several steps, the first
   miss brings the steps back and hides that box, so the check stops after 30 s. f3.add is such a skill: 9 of 14 draws. A learner is not
   stuck: a second miss in a step, then the solution, then Next. It will fail the lessons gate once f3 is registered.
8. `exam-stage.mjs` can pick a "near" value that is a true rounding, such as 220 for 221.55. The player rightly answers that differently, so
   the check fails in rare draws: 1 of 4,250 sampled. It should leave such values out.

f3's skeleton is from before `new-unit.mjs` wrote the review page's link back to Practise, so the link was missing. It is there now.

Settled on main 8b2daea: the pinned answer row over long questions, "Right." before a second question, the clipping of nested svgs.
Settled on main 32d15f9: `method` and `methodMiss` (f3.derive gives one pair for each of its 3 methods); `exam-stage.mjs` passing with 0 checks.

## Shared faults (the player and its checks; being fixed for all units, not worked around here)

- The progress circles stay empty during guided problems.
- Exam depth has no row on the unit's home page (f3 has no exam depth).
- `stage-page.mjs`: how it drives hand steps, the value 13 typed as "always wrong", and "the same picture is still", which sometimes fails.

## Final checks (on 9e9f316, with main 8b2daea; only this log changed after it)

| Check | Result |
|---|---|
| check.mjs | 0 failures |
| lessons gate, 390 and 1280, f3 not registered | 4 of 4 each |
| lessons gate, 390 and 1280, copy with f3 registered | 9 passed, 1 failed each: progress.mjs (request 7) |
| progress.mjs, registered copy with the hub rebuilt | 10 passed, 1 failed (request 7); c1 passes 30 of 30 |
| Stage check (stage-page) | 131 at 390, 126 at 1280, 0 failed |
| exam stage | 739 passed, 1 failed (request 8); 740 of 740 in two more runs |
| layout, slips, pinned | 221, 35, 168 passed |
| stage.mjs, cues.mjs, keys.mjs, phones.mjs | 150, 100, 198, 24 passed |
| unit page, keyboard, 390 and 1280 | 124 and 52 passed, each width |
| routes.mjs | 1,202,559 right and 808,305 wrong answers, 0 judged wrongly |
| referee.mjs, copy-check.mjs | all match; 427 texts, 0 missing |
| psuite | 49 jobs, 1 failed: new-unit.mjs self-test (request 5) |
| tools/test.mjs | 1 failed: the same self-test, 44 of 45; registered copy 45 of 45 |
| lane-diff | 25 passed, 1 failed: the review page, which new-unit.mjs edits |

## Doubts

- The Do takes about 15 min: a guess, not measured.
- The support's numbers are made up for teaching. The 60 to 80 min for Practise is an estimate from 44 problems.
- The title: "sideways" is banned; the owner decides.
