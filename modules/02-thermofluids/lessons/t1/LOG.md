# t1 · time log (pilot unit; measured to re-date the plan)

| Step | Start | End | Minutes | Notes |
|---|---|---|---|---|
| Brief: reading the plan, m1, story, DESIGN §13, JetRef, model | 19:07 | 19:12 | 5 | m1 is large (skills.js 111 KB); calc/lesson/pics/test structure copied |
| Build: calc, lesson (13 steps, 405 spoken words), pics (13 pictures, 5 files), skills (5), unit page, own Do flow | 19:10 | 19:27 | 17 | check.mjs green first run after 3 fixes (sentence split, two literals) |
| Gate: referee, cues (27), unit page incl. keyboard-only, frames (29), tools/test.mjs | 19:27 | 19:36 | 9 | fixed picture text styles (player.css specificity) and label overlaps after the first frames |
| Panel round 1: 7 personas in parallel (P1 gate passed) | 19:38 | 19:52 | 14 | 7 High, 24 Medium/Low; slowest tester (P5) about 9 min |
| Round 1 fixes: skills tolerances and generators, new Watch step (full books), Do sense check, physics wording, Do picture on the sheet | 19:52 | 20:04 | 12 | check, referee, cues (28), unit page, frames (33) green |
| Panel round 2: 7 personas (fresh P1 gate passed) | 20:05 | 20:15 | 10 | 4 High (Do sense check, turbine split, step 8 picture) |
| Round 2 fixes: graded Do sense check, step 8 split (full books, nozzle question), tolerances on every cp step, turbine split | 20:15 | 20:24 | 9 | tools/test.mjs exit 0; cues 31, unit page, frames 37 |
| Panel round 3: 7 personas (fresh P1 gate passed) | 20:25 | 20:33 | 8 | 2 High (Do sense check one-sided; nozzle J/kg step tolerance) |
| Round 3 fixes: two-sided hand check in the Do, cp = 1 named on every step, harder nozzle question, larger picture labels | 20:33 | 20:47 | 14 | tools/test.mjs exit 0 (36 ok); cues 31; unit page; frames 37 |
| Targeted re-check (P6, P2) and its fixes | 20:50 | 20:56 | — | rows 66–68 FIXED; rows 89–92 |
| Design score, #48 gate, rebase, owner sign-off and the 650 edit | — | 23:49 | — | qa lessons 390 and 1280: 3 passed each; tools/test.mjs: only check-planted case 5 (P1b) fails |
| 2026-12-21 resume: rebase on main f6bbe01 (#56), unit-page test by file URL + QA_VIEWPORT/QA_ARTIFACTS, own-work design re-score (opus), 1 fix round, final score | — | — | about 60 | scores 8/6/6/8/7 → 7/7/7/8/8; qa lessons 390 and 1280 green; tools/test.mjs: new-unit self-test hard-codes the unit count (kit change request) |

## Opening, missions, 3D and an honest time, 27 December 2026

- **The time: about 50 minutes,** counted the way f1's and f2's were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 1 question from f1 | 2 |
| Watch | 4 min to listen, 7 questions | 11 |
| Practise | 5 skills x 3 right answers = 15 problems, about 2 min each | 30 |
| Do | a prediction, two sums by hand, the model, the reason why | 8 |

- It is an estimate: nobody has been timed on t1, and 2 minutes a problem is an assumption. The page said 35 before, with 25 to 35 for Practise alone. **Not counted:** the opening (half a minute), the fire piston, and practising until it sticks (at least 39 problems: a scripted learner who gets each one right needed 39 in six runs of six).
- **The fire piston's numbers** follow from calc.js (gas constants, 15 °C). Made up, and said on its panel: squeezed 12 to 1, two thirds of the extra heat gone every 2 s, tinder glows from 300 °C. Its panel shows no kJ/kg: trapped air follows cv, the lesson teaches cp.
- **Voice:** all 15 recordings are used unchanged. The opening has its own recording (29.4 s, `fun/open-voice.js`), and the pictures move at its words. The short replies are text only.
