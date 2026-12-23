# c4 · kit change requests

The requests in c2's `KCR.md` (formula box, captions, practice, unit page) apply to c4 too. New or repeated with c4's own evidence. Checked again on main 1b58a89 (PR #79): what is done there is marked, the rest is open.

1. **c4-KCR-1 · JetRef.** Add `esn011.cruise.etaThermal` (engine model: 0.4397), `V9e` (429 m/s) and `V19e` (329 m/s). c4 declares 0.44, 429 and 329 in `calc.js`; `test/referee.mjs` pins them to the model.
2. **c4-KCR-2 · design task runtime.** `do.js` is c2's flow with its name changed and the model's heading taken from cfg. It has no unit wording: move it to the kit, one copy for all units (repeats c2-KCR-4).
3. **DONE in 1b58a89, but for η · c4-KCR-3 · formula keys.** The keys are now the question's own letters in its order, with V₀, and `V0`, `v0` and `V₀` are read. Still open: see c4-KCR-13.
4. **DONE in 1b58a89 · c4-KCR-4 · formula check draws.** Each letter is now tested over its own range, so c4's efficiencies have their real ranges.
5. **DONE in part · c4-KCR-5 · rounding code.** The runtime has a soft message for 3-figure working. c4 never needs it, so the message and its guard are gone. `fit` and `again` (the tolerance that takes 3-figure working) are still c4's own code and belong in the skills runtime.
6. **c4-KCR-6 · long boards on phones.** A board of more than about 28 characters makes the whole page wider than a 390 px screen. The player should shrink or wrap it, or `check.mjs` should measure it. c4 keeps its boards short.
7. **DONE in 32d15f9 · c4-KCR-7 · ṁ in the givens.** On the built page the mono font of the given chips draws the dot of ṁ beside the letter (“m˙”). Set that symbol in the text font.
8. **c4-KCR-8 · a label is never dropped (panel #2, High).** `declutter` in `kit/lesson/unit.js` hides a label with no clear place (`u-off`). At 640 × 400 (200 % zoom) that took away an axis title and numbers. An axis title or a number must never go: shrink the picture's other parts, wrap the label or give the picture more height. c4's own pictures are redrawn, and `test/labels.mjs` checks every step at three sizes.
9. **c4-KCR-9 · a short first session (panel #1, #34, #43; repeats m2-KCR-22).** Practise needs one goal for today with a stop point: after one skill, say “That is enough for today”, what is saved, and what comes tomorrow. The two progress counters should be one. c4 can only say it in a line above the start button.
10. **c4-KCR-10 · Review, last question (#5).** Review counts as done only after “Next problem” on the last answer. Mark it done when that answer is accepted.
11. **c4-KCR-11 · focus after a wrong choice (#18).** In Watch the focus jumps to another choice, so a second Enter answers with it. Leave it on the chosen button. c4's `do.js` now does.
12. **c4-KCR-12 · pause for looping pictures (#19; repeats m2-KCR-20).** A picture that moves for more than 5 seconds needs a pause button, or must stop. In 1b58a89 the opening picture stands still on Review, Practise and Do. On the home and in the Watch it still loops without a pause button.
13. **c4-KCR-13 · η typed (#28, #44; adds to c4-KCR-3).** Accept η and eta for `n`. Tried on 1b58a89: η and eta still give “Unknown symbol”.
14. **c4-KCR-14 · spoken forms (#29).** The reader says “Mjoules”, “pounds/(pounds-force·h)”, “g/(kilonewtons·s)” and a bare “g”. It needs MJ, MJ/kg, g, g/(kN·s), lb/(lbf·h) and N·m, and a singular after “each” and “a”. c4 now writes units as words in its extra texts.
15. **c4-KCR-15 · Review, missed skill (#36; repeats c2-KCR-8).** The skill named after a miss should be a link to its lesson. The end note makes a link when the skill has a `back`. c1's skills have none, so c1's need one each (not c4's folder).
16. **c4-KCR-16 · first choice looks selected (#42).** Put the first focus on the question, not on the first choice.
17. **c4-KCR-17 · grey text (#47).** Small grey text on the light theme measures 4.25:1. It needs 4.5:1.
18. **c4-KCR-18 · a guess gets its own reply (#50).** After a wrong guess the player shows the right answer but never the `whyNot` of the choice. c4 puts the comparison in `why`.
19. **c4-KCR-19 · the learner gives the unit (#22).** A problem should be able to hide its unit and ask for it. Today a hidden unit makes the page answer that there is none. c4 asks for units in two choice questions instead.
20. **c4-KCR-20 · captions (#14, #46; repeats c2-KCR-5 and m2-KCR-18).** Captions are cut to two or three lines, and at 200 % zoom the fixed Continue bar covers the answer box. In 1b58a89 the mark for more text is larger and the answer box is not pinned in a short window; the caption itself is still cut to its lines.
21. **c4-KCR-21 · limits (#11).** The runtime always accepts half a unit of the third figure on both sides, so a value above a highest value can be marked right. A problem should be able to say that its answer is a highest or a lowest value. c4 draws its limit problems so that this cannot happen.

From panel round 2 (2026-12-22). “#” is the finding's number in `panel.md`, round 2.

22. **DONE in 32d15f9 · c4-KCR-22 · “2 595” with a space (#4, High).** `kit/lesson/practice.js` lines 208 and 211 count the figures of the first group only, so “2 595” was refused as 1 figure. Tried on the merged page: an answer typed with a space between the thousands is right in Practise. c4’s design task counts figures the same way now.
23. **DONE in 8b2daea (PR #83) · c4-KCR-23 · no “Right” before the second question (#6, #11, #20, #69).** `verdictThen` hid the feedback box after a right number. “Right.” now closes the number before the second question. c4's second questions stay as they are. Their choices now come in a new order each time (#7, #70).
24. **c4-KCR-24 · exam depth on the unit home (#3, High; #24).** The home draws a row for each of its four parts only. c4 adds an optional fifth row from its own page script (`deepRow` in `index.html`, class `c4-deep`, because `stage-page.mjs` counts `.u-prow` against the four parts). `kit/lesson/unit.js` should draw it for every unit that has a part `deep`; then c4's row can go.
25. **c4-KCR-25 · how many problems are left (#1, High; #12, #37).** Show “about N left” beside the three circles, and what a corrected answer has earned. c4 now says 7 to 10 problems, or more after a few mistakes.
26. **WITHDRAWN · c4-KCR-26 (#29).** The rule is approved: a clean guided answer finishes a type of problem. c4's page now says so.
27. **DONE in 32d15f9 · c4-KCR-27 · the skill's own method text (#36).** The line above a guided formula is general. c4 now sends its own `method` and `methodMiss` for the types `sub` and `eff` (`WAY` in `skills.js`).
28. **c4-KCR-28 · calculator buttons (#22).** The buttons of the givens show 0.087 for 0.08729 and 0.035 for 0.0353. Show the digits of the problem.
29. **c4-KCR-29 · scroll and focus under the sticky bars (#19, #54, #60).** The question's first line opens under the tabs, the Continue button covers the end of a long reply, and the answer bar covers the worked first line on a 768 px high screen. Use scroll margins for both bars, and focus the worked example's heading on the first visit.
30. **c4-KCR-30 · symbol keys on a phone (#47).** They start below the bottom of an 844 px screen. Put one row right under the box.
31. **c4-KCR-31 · Escape and the transcript (#53).** After Tab leaves the panel, Escape no longer closes it.
32. **c4-KCR-32 · “Not that verdict.” (#57).** It does not fit a question about units. “Not that one.” fits every question.
33. **c4-KCR-33 · c1's net thrust problem (#40).** A learner who leaves the thrust in kN gets only “Check your working”. The problem is c1's (`c1.net`): it needs a mistake message for kN taken as N, and a hint that names it.
34. **DONE in c4 · c4-KCR-34 · a phone turned with the Watch open.** The player picks a step's drawing only when the step opens. On a tall phone c4's pictures now hold both drawings, and the window's shape shows one of them (`twin` in `pics/common.js`).
35. **c4-KCR-35 · an explanation that must be written (#26).** `stage-page.mjs` presses the first button of the design task's last part without typing. If a unit may ask for a sentence, the test should fill the box.
36. **DONE in a484a2a · c4-KCR-36 · the review page has no link back to c4.** `docs/lessons/review/index.html` loads c4's skills, but its `units: { … }` list has no c4. Once c4 is registered, `kit/course/test.js` fails on “the review page links back to each unit's Practise”. Add `c4: JetLessonPaths.href('modules/03-cycle-and-performance/lessons/c4/index.html#practise')` to that list.

From the design review, round 1 (2026-12-23).

37. **c4-KCR-37 · picture height on short phones.** At 375 × 667, 390 × 664 and 360 × 640 the Watch leaves a picture 73 to 149 px high, and labels sit close to bars and lines. Give the picture more of the screen there. c4 makes no new phone drawings for it.
38. **c4-KCR-38 · the stage in exam depth.** The stage keeps the opening picture, with “1 % less = ?” beside an unrelated question. `skill.stage` is read only on the Practise part (`mirror` in `kit/lesson/unit.js`, `k === 'practise'`). Read it in exam depth too. When neither part has a picture of its own, show the opening picture without its question.
39. **c4-KCR-39 · the pinned answer row covers a long question.** In exam depth it lies over part of the question at 900 × 768 and 390 × 844. Pin it only when the question fits above it. (The Continue button over a long explanation is KCR-29; the “Exam depth” row on the home is KCR-24.)
40. **c4-KCR-40 · replies in view.** `view` in `do.js` brings the first line of each reply of the design task into view under what sticks to the top. c3's `seen` does part of the same. Both belong in the shared design task (KCR-2).

Seen again in round 2, already open: η typed (KCR-13; c4 now answers it with “Type n for η”, #35, #50), ṁ in the chips (KCR-7, now done: #46, #52, #56, #61, #64, #71 and part of #63), captions (KCR-20: #14, #55), pause for moving pictures (KCR-12: #21), Review's last question (KCR-10: #42), a stop point after one skill (KCR-9: #44), the learner gives the unit (KCR-19: #58).
