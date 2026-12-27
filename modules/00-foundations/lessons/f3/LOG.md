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
| `f3.eig` is this push turned? | the two factors, movement ÷ push in each part; equal means not turned | 11, 12, 13 |
| `f3.eig` find s in [1, s] | try s, see which factor is bigger, push down less or more | 15, 16 |
| `f3.eig` the factor of the second direction | at right angles, because the matrix is symmetric; its factor | 14 |
| `f3.derive` parts, relative speed, rows, factors | the same rules in letters | 3 to 5, 8, 12, 14 |
| The Do by hand | two factors of [1, 1]; the learner's own search for s; the second direction and its factor; the angle from the two parts | 5, 11, 14, 15, 16 |
| The Do on the model | turn the push until the two arrows line up; the biggest factor is the softest direction | 10, 17 |

**Cut, because the Watch has no room to teach it:** engine axes to ground axes (`f3.mat`). The characteristic equation is named and
solved in "Explain again" of step 16; no problem asks for it.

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

## Changes after merging main bef615d

- **The matrix in a problem kept its spoken numbers.** It used the page's own class for hidden words, and the player writes its
  announcements into the first element of that class. After a miss the matrix's numbers were overwritten and nothing was announced.
  The matrix has its own class now (`f3-say`). This was the cause of the exam-stage failures.
- **The Do, step 3:** the learner chooses a first s, works out both of its factors and only then gets the sums done for later tries
  (3a to 3d). A first s of 0.5 is already the answer, so nothing is left to search.
- **f3.eig, "find":** the question no longer lists the values of s. It says that s is a whole number, or 1 divided by one, and asks for
  a decimal. 0.2, 0.333 and 5 have messages of their own too.
- **f3.eig, "turned":** on your own, both factor boxes stay, and the choice comes only when both are right.
- **f3.eig, "other":** the factor asked for goes up to 8 (it was 6), so that the 1-figure check has numbers to work with.
- **exam-stage-allow.json** names "find" only: its answers are exact and right to within 1 %, so the two checks cannot exist for it.
- **Watch steps 15 and 16:** the search table's rows stand further apart, so they stay level on small phones (test/phones.mjs looks at it).

## Changes after f3's first tester round (8 High; every outcome is in panel.md)

- **One method for the direction that is not turned.** Push [1, s] and compare the two factors. Across bigger: push down less. Down
  bigger: push down more. The Watch, skill 5 and the Do all use it. A part of the push that is zero is not divided by.
- **Watch: 14 steps became 18, 592 words (limit 600).** Old step 12 is now steps 11 to 14. Step 11 is a new question. Steps 15 and 16 are the search.
- **f3.eig: 3 types in place of 4** (turned, find, other). The matrices have at most one decimal, so the equal factors are exactly
  equal. In "find", exactly one s fits (routes.mjs checks it).
- **The Do: 5 hand steps in place of 8.** Step 3 is the learner's own search. A try is answered with its two factors and is not called a mistake.
- **Pictures:** each number problem has its own picture (`F3P.problem`, through `skill.stage`), with given numbers only. Matrices stand in brackets inside the question.
- **The sensor claim** is limited to this slow, simplified test. The source (Semenov and Nikhamkin, Springer, 2016) was read as an abstract only.
- **The rig keeps its loop.** Moving once and then holding was tried for finding 27. The Stage check refused it: every opening picture must loop (kit/DESIGN.md §13).

## Changes after f2's first tester round

The Do's steps and the f3.eig types in this list are from before f3's own round.

- **The Do can no longer be passed by moving the slider alone.** After the prediction the learner works by hand, one idea a step:
  (1, 2) the movement for [1, 1] kN, 8 and 5 µm, so it is turned; (3) a test of [3, 1], [2, 1] and [1, 2], with "None of them" as a
  fourth choice, so that the question does not say that one is special; each wrong choice is answered with its own two factors;
  (4) the factor of [2, 1], 7 µm/kN; (5, 6) the movement across and the factor of [1, −2], 2 µm and 2 µm/kN; (7) which is softer;
  (8) its angle, 26.6°. Then the model opens. A worked solution with a sense check always follows. New numbers: `F3.H` in calc.js.
- **Types per skill (then):** add 3, rel 3, dot 4, mat 4, eig 4, plus 15 formulas by 3 methods. "Climb" and "crosswind" were the same maths,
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

- The Do takes about 12 min: a guess, not measured.
- The support's numbers are made up for teaching. The 60 to 80 min for Practise is an estimate from 44 problems, counted when f3.eig had 4 types.
- The title: "sideways" is banned; the owner decides.

## Before tester round 2: shared update 8 and the referee's three findings

- Shared update 8 merged. The questions no longer say how many figures to keep: the line under the answer box says it. "Your progress" shows a ring for each skill. New: `review.json` (what the review page loads) and `test/gate.json` (the lesson's own tests).
- f3.eig, "find s": the question now says that s is positive, because −1/s is not turned either. Someone who types −1/s is told that it is the other direction. It still counts as a miss: the shared player has no free note for one named value.
- f3.eig, "the second factor": the push down can now be −1 too, so the answer is no longer always the first row's number divided by 1.
- f3.eig, "find s": right within 0.5 %, no longer 1 %. The exemption "near" in `test/exam-stage-allow.json` is gone; "one" stays.
- Do: the reply to each reason of the last question comes whole on screen. New check in `phones.mjs`, at 390x664, 390x844 and 1280x800; it failed 9 of 9 before the reply had its margin.
- f3.eig, "find s": named under "cut" in `test/exam-stage-allow.json`, because 0.25, 0.5, 2, 3 and 4 have no figures to cut off.
- On update 8 as merged (269bbb0c): the gate 43 of 43 at 390 and 1280, at the first try; all of the lesson's own tests passed.
- routes.mjs: 1,352,559 right and 846,851 wrong answers typed, 0 judged wrongly.

## After tester round 2: one batch, nothing added

What happened to each finding is in `panel.md`, column Outcome. The main changes:

- **Watch, step 16 is now a question.** The rule of the search is spoken: across bigger, push down less; down bigger, push down more. The learner chooses the next s. Step 15 shows the sums for s = 1. The exact method is in the optional text.
- **Practise, "find s":** the question asks to try values on the scratch pad and to type only the s whose two factors come out equal. The reply to a wrong s gives the rule, not the two factors. A wrong s that is typed still counts as a miss: the shared player has no other way.
- **Numbers that fit the machine:** ropes lie 10° to 13° above the slope, a rubber mount is 20 to 90 mm, engines are dragged at walking pace.
- **The search's support** has the rows 4.5, 2 and 2, 7.5 (it was 4, 2 and 2, 7). Its answer is 8.5, because an 8 also stands in "Step 16 of 18", and the check for leaked answers reads that as a leak.
- **Step 7** has a drawn landing gear leg, **step 5** a small fan. The leg's numbers are examples, declared in `calc.js`. The fan has 18 blades, the GEnx number in the reference data.
- **Step 9** pushes with [4, 10] kN, not [6, 8]: 50, the reading of step 1, is 52 rounded, so that slip could not be named.
- **Do:** after the last question the focus goes to the reply, not to the link far below. The reply compares the prediction with the best and the worst angle.
- **Watch: 589 words (592 before), 18 steps.** At the speed of the voices recorded so far (127 to 144 words a minute) that is about 4.1 to 4.6 minutes, a little over the 4 minutes of the rule. f2 has 605 words and m2 626.
- **Tests that follow these changes:** `stage.mjs` (all 18 steps, and the new question), `cues.mjs` (step 16), `unit-page.mjs` (the kit's reply box, no typed ✓ or ✗; `phones.mjs` looks at the drawn sign), `keyboard.mjs` (the reply first, then the link), `routes.mjs` (the new machines; one allowance: "1/8 is 0.125" may stand in the question, and it is never the answer).

## Colours, missions, an opening and the shaft in 3D (27 December 2026)

- **Two colours, one idea.** A push is gold, a movement is green-blue: in the Watch, in the Do and in 3D. The words and shapes still say it without colour.
- **Eight missions** build ESN 011's shaft test: the Watch builds the fan shaft, the six skills build struts, fan blades, jack, gauges, bearing and test computer, and the Do builds the vibration sensor. It is a drawing of the parts, not to scale. Nothing new is stored: a mission is read from the learner's record.
- **Three right answers finish a skill's mission,** of three types, easy to harder. A miss costs nothing, and an opened solution does not count. The full practice is behind "Practise more until it sticks", unchanged.
- **f3.derive now asks for its types the way the other skills do** (`pv` in skills.js), so the mission can choose its three.
- **At least 43 problems to master all six,** counted in the browser on eight fresh learners: 43 each time, all 20 types. The 44 above was counted when f3.eig had four types.
- **The opening** (`fun/open.js`): seven sentences, about 31 s in silence, about 34 s with a voice at a natural pace. Facts: `brief.md`, "The opening, fact by fact". No voice was heard by anyone: the tests use a stand-in that keeps a list.
- **Step 4 asks before it tells.** Where does the second push end? The learner picks one of three dots; the explanation, unchanged, answers that tap.
- **The shaft in 3D** (`fun/shaft3d.js`) at steps 8, 10, 14, 17 and 18. `test/shaft3d.mjs` works every reading out again from the support's numbers.
- **What failed first:** the soft strut's spring stuck out of the cover and gave the answer away; "Go round" stopped past 90° and counted lines on the way; hidden lines did not lie on whole degrees. All three have a check now.
- **Not tested:** a real phone's speed in 3D, and how the browser's voice sounds.

### The time: about 65 minutes

Counted the way f2's was: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Review | 3 questions | 4 |
| Watch | 4 min to listen, 7 questions | 15 |
| Practise | 6 skills × 3 right answers = 18 problems, about 2 min each | 35 |
| Do | a prediction, the steps by hand, the answer | 12 |

- It is an estimate: nobody has been timed on f3, and 2 minutes a problem is an assumption. **Not counted:** the opening, the shaft in 3D, and practising until it sticks.
