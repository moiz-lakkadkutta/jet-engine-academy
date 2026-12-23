# c3 · kit change requests

1. **c3-KCR-1 · JetRef lacks the cruise jet speeds** (same as c1-KCR-1). c3 declares the core jet speed (429.4 m/s) and works the bypass jet's effective speed out of the net thrust. Please add the core and bypass effective jet speeds, and the power added, at cruise. `test/referee.mjs` pins the value until then.
2. **c3-KCR-2 · formula box keys.** Done in main (PR #79, db2c8ad): the keys are the question's own variables, V₀ and Vj among them. c3 has no workaround left; the Watch's question names V₀ as it is written.
3. **c3-KCR-3 · formula check draws.** Done in main (d1462eb): test values stay inside each variable's range. The two formulas with a propulsive efficiency now use 0.55 to 0.9 instead of 0.30 to 0.45.
4. **c3-KCR-4 · design task flow** (same as c2-KCR-4). `do.js` is c2's flow with one new setting, `modelHead` (the heading over the live model). Move one copy to the kit.
5. **c3-KCR-5 · the board's width.** On a phone the player lets a long board widen the whole page instead of shrinking it. c3's boards are kept short, and `test/cues.mjs` measures them all.
6. **c3-KCR-6 · a skill's `pic` with sentence cues.** Practise leaves `data-at` parts of a skill's figure invisible. c3 passes a copy without the cues (`C3P.oneStill`). The runtime could show every part.
7. **c3-KCR-7 · hidden answers reach the accessibility tree.** Solved in the shared player (lane/p2a 65daa5c). c3's own rule is gone; `test/cues.mjs` (o) still checks it.
8. **c3-KCR-8 · a trap that is checked after the free notes.** Done in main (d1462eb, a611eba, ccbd39e): the soft flag. c3's own guard (`place`, `lay`, the last box's own message, the boxes' names) is gone.
9. **c3-KCR-9 · labels dodge outlines nobody can see.** Done in main (32d15f9) for tagged labels: the player leaves a label with `data-by` where it is drawn. c3's opening picture is tagged.
10. **c3-KCR-10 · η in the formula box** (same as c4-KCR-3). V₀ is now named `V0`: done in main (db2c8ad). Still open: `η` and `eta` typed for `n` are "Unknown symbol", although the course writes η everywhere else.
11. **c3-KCR-11 · a wrong choice moves the focus to another choice** in the Watch and in Practise verdicts, so a second Enter answers for the learner. c3's own `do.js` now leaves the focus where it is.
12. **c3-KCR-12 · the check's summary** names a missed skill as plain text unless the skill has a `back` link. Link it to its unit by default.
13. **c3-KCR-13 · opening pictures loop with no pause button**; only reduced motion stops them.
14. **c3-KCR-14 · captions at 200 % zoom and on phones** show two or three lines and need an inner scroll. Better in main (f8405dc: a larger mark shows that there is more), but the scroll is still needed.
15. **c3-KCR-15 · an exam-depth problem's in-between results cannot be checked on request.** The exam stage marks only the asked boxes, so a learner with one early mistake sees several wrong boxes.

From panel round 1 (2026-12-23, on c06bea2). “#” is the finding's number in `panel.md`. None of these is worked round in c3, except where it says so.

16. **c3-KCR-16 · exam depth on the unit home (#5, #6, #13, #14, #16, #35).** The home draws a row for each of its four parts only (same as c4-KCR-24). c3 adds an optional fifth row from its own page script (`deepRow` in `index.html`, class `c3-deep`, the look of c4's). `kit/lesson/unit.js` should draw it for every unit that has a part `deep`; then c3's row can go. The step bar at the top still has four parts.
17. **CLOSED, in main (8b2daea, PR #83) · c3-KCR-17 · the pinned answer box (#1, #29, #36).** It covers the question or the last step. In P1's picture at 1280 × 800 the whole question of skill 5 is hidden. c3 shortened nothing for it.
18. **WITHDRAWN · c3-KCR-18 (#3).** The rule is approved: a clean guided answer finishes a type of problem. c3's page now says so in the same words in four places.
19. **c3-KCR-19.** Done in main (32d15f9): “2 595” typed with a space is read as one number, and the dot of ṁ stands over the m (#50, #63). A right number now gets its “Right” before the second question too (8b2daea). **CLOSED.**
20. **c3-KCR-20 · a way to be shown the answer (#2).** In Watch, “Show worked solution” appears after the second wrong try, among the tools; P1 stopped after one try and saw only hints. Show it after the first miss, beside the feedback. c3 now splits the step in two, and the last hint says that the worked solution opens after two tries.
21. **c3-KCR-21 · Review and Check are done only after “Next problem” on the last answer (#8;** repeats c4-KCR-10). Mark it done when that answer is accepted.
22. **c3-KCR-22 · captions (#10, #45;** repeats c3-KCR-14). On a phone 72 px of a 216 px narration show, and at 200 % zoom about three lines. Let the box grow on a tap, or show the whole text when the voice is off. c3's longest narrations are shorter now (#9).
23. **c3-KCR-23 · 47 for 46.995 is refused (#11).** The value equals the answer to 3 figures, only the zero of “47.0” is missing. The page answers with a free note, not a miss, but 46.9 is marked right. Accept 47 and say that 47.0 shows the third figure.
24. **c3-KCR-24 · focus under the sticky header (#15), and the header's height at 200 % zoom (#17).** After a wrong choice by keyboard the focus moves to another choice at y = 14 to 77, under the header. The header and the tabs take 120 of 400 px. See also c3-KCR-11.
25. **c3-KCR-25 · headings in Practise (#18).** The skill's name and the problem are plain text. Make them headings.
26. **c3-KCR-26 · progress a learner can see (#27).** Dots for each skill exist at the foot of the home, under “Your progress”, but the Practise row says only “0 of 5 mastered”. Show the best skill's circles in that row, and a short goal for the next visit. c3 now gives one small next step on Do's end card.
27. **c3-KCR-27 · the first choice looks selected (#33;** repeats c4-KCR-16). Put the first focus on the question.
28. **c3-KCR-28 · the check's summary (#37, #61;** repeats c3-KCR-12). “0 of 2. The others were right on a later try” should read “Both were right on a later try”. A skill is a link only if it has a `back`; c1's skills have none.
29. **c3-KCR-29 · “One skill is enough for today” on a phone (#38).** The home and the part page shorten a part's text behind “More”. c3's stop line is already the first sentence. Keep a part's bold first sentence whole.
30. **c3-KCR-30 · the step bar (#44).** Its 12 buttons cannot be reached by Tab and have repeated names (“Step 1: 26.5 MW”, “Step 2: 26.5 MW”). One tab stop, arrow keys, and a name of its own for each step.
31. **For c1 · c3-KCR-31 · c1's net thrust problem (#56).** 122 kg/s at 159 m/s making 81.9 kN needs a jet of 830 m/s. The draw in `c1.net` should keep to a realistic thrust for each kilogram of air.
32. **c3-KCR-32 · a miss on a formula with no named slip (#48).** Done in main (32d15f9): c3.derive has its own `methodMiss`. It sends the learner to a test with easy numbers. The general method lines fit all its problems, so it has no `method` of its own.
33. **WITHDRAWN · c3-KCR-33 · a turned phone.** Solved in c3: both phone drawings are in one picture, and the window's height shows one (`P.phone` in `pics/short.js`).
34. **c3-KCR-34 · `stage-page.mjs` D1 and `<sub>` on an answered board.** The check compares the board's text with the raw `eqDone`, tags included, so ηp with a real subscript fails. It should take the tags out first. c3 no longer needs it: `subs.js` draws the subscript and the text stays “ηp”.
35. **c3-KCR-35 · `new-unit.mjs --self-test` fails while a unit is not registered.** It freezes every new skill id in the tree, c3's too, and then the course test finds ids with no unit. On main alone it passes. With c3 registered in a throwaway copy it passes too. c3 also needs a link in `units: { … }` of `docs/lessons/review/index.html`, which `--steps` does not print.

From panel round 2 (2026-12-23, on 9e4b0f6). “#” is the finding's number in `panel.md`. None is worked round in c3.

36. **c3-KCR-36 · #1 (High), shared: a formula with the right value but not cancelled is accepted.** P6 typed `(Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0))` in Watch (now step 10) and `0.5*(Vj-V0)^2/((Vj-V0)*V0)` on “Wake ÷ thrust power”; both got “Right”. Agreed: an option `unfinished` on an ask or an item, a function of the typed text after `LP.normFormula`. When the value is equal and it returns true, the learner gets a free note and nothing counts. c3's function is ready (`window.C3Unfinished` in `skills.js`) and set on the three questions that say cancel or simplify. It does nothing until the player reads it. The words are the owner's.
37. **c3-KCR-37 · #5, #28: a way to stop.** “One skill is enough for today”, but the mastered screen offers only “Next skill” and “Skip to the design task” (`practice.js` 470). Add “Stop here for today”, which says that progress is saved and what comes back tomorrow.
38. **c3-KCR-38 · #19: mastery by one type.** Three clean answers on your own can all be of one type; the other types count when they were clean once with help. Ask for at least two types on your own.
39. **c3-KCR-39 · #25, #55: an open problem is lost.** A reload, or a change of skill and back, draws a new problem. Keep the open problem, its numbers and its finished boxes.
40. **c3-KCR-40 · #34, #48: “Not that verdict.”** (`practice.js` 280) for a choice such as “It rises”. Say “Not that one.”, as in Do.
41. **c3-KCR-41 · #35: the reason for a wrong choice is dropped on the last try.** `player.js` 869: `finish(false, 'Not quite.')` never shows `whyNot[j]`. c3 has a reason for that choice (V₀ stands inside a sum). c3 also says it in the general answer now.
42. **c3-KCR-42 · #36: the bracket tip names U.** `LP.LOOSE` (`player.js` 265) is a fixed text, “write ÷(2U)”. Use the letters the learner typed.
43. **For c1 · c3-KCR-43 · #42: “V₀ = 0= 0 m/s”.** The working in `c1.net` ends in “V₀ = 0”, and the page adds “= 0 m/s” after it. The same text is in c1's rocket problem.
44. **c3-KCR-44 · #45: inactive tab numbers, 4.25 : 1 in the light theme.** A fix is announced (BRIEF.md 05:25).
45. **c3-KCR-45 · #56: the button “Next skill: …” is cut off at both ends** at 1280 × 800. Let `.go` wrap.

Named again by round 2, still open above: #7, #10 → KCR-26; #9, #33 → KCR-14 and 22; #17 → KCR-24 and 11; #18 → KCR-13; #43 → KCR-28 and 12; #44 → KCR-30; #46, #50, #57 → KCR-23; #54 → KCR-21. New content, left open: #47 and #49.
