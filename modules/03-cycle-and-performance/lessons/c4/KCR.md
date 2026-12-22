# c4 · kit change requests

The requests in c2's `KCR.md` (formula box, captions, practice, unit page) apply to c4 too. New or repeated with c4's own evidence. Checked again on main 1b58a89 (PR #79): what is done there is marked, the rest is open.

1. **c4-KCR-1 · JetRef.** Add `esn011.cruise.etaThermal` (engine model: 0.4397), `V9e` (429 m/s) and `V19e` (329 m/s). c4 declares 0.44, 429 and 329 in `calc.js`; `test/referee.mjs` pins them to the model.
2. **c4-KCR-2 · design task runtime.** `do.js` is c2's flow with its name changed and the model's heading taken from cfg. It has no unit wording: move it to the kit, one copy for all units (repeats c2-KCR-4).
3. **DONE in 1b58a89, but for η · c4-KCR-3 · formula keys.** The keys are now the question's own letters in its order, with V₀, and `V0`, `v0` and `V₀` are read. Still open: see c4-KCR-13.
4. **DONE in 1b58a89 · c4-KCR-4 · formula check draws.** Each letter is now tested over its own range, so c4's efficiencies have their real ranges.
5. **DONE in part · c4-KCR-5 · rounding code.** The runtime has a soft message for 3-figure working. c4 never needs it, so the message and its guard are gone. `fit` and `again` (the tolerance that takes 3-figure working) are still c4's own code and belong in the skills runtime.
6. **c4-KCR-6 · long boards on phones.** A board of more than about 28 characters makes the whole page wider than a 390 px screen. The player should shrink or wrap it, or `check.mjs` should measure it. c4 keeps its boards short.
7. **c4-KCR-7 · ṁ in the givens.** On the built page the mono font of the given chips draws the dot of ṁ beside the letter (“m˙”). Set that symbol in the text font.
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
