# c3 · kit change requests

1. **c3-KCR-1 · JetRef lacks the cruise jet speeds** (same as c1-KCR-1). c3 declares the core jet speed (429.4 m/s) and works the bypass jet's effective speed out of the net thrust. Please add the core and bypass effective jet speeds, and the power added, at cruise. `test/referee.mjs` pins the value until then.
2. **c3-KCR-2 · formula box keys.** Done in main (PR #79, db2c8ad): the keys are the question's own variables, V₀ and Vj among them. c3 has no workaround left; the Watch's question names V₀ as it is written.
3. **c3-KCR-3 · formula check draws.** Done in main (d1462eb): test values stay inside each variable's range. The two formulas with a propulsive efficiency now use 0.55 to 0.9 instead of 0.30 to 0.45.
4. **c3-KCR-4 · design task flow** (same as c2-KCR-4). `do.js` is c2's flow with one new setting, `modelHead` (the heading over the live model). Move one copy to the kit.
5. **c3-KCR-5 · the board's width.** On a phone the player lets a long board widen the whole page instead of shrinking it. c3's boards are kept short, and `test/cues.mjs` measures them all.
6. **c3-KCR-6 · a skill's `pic` with sentence cues.** Practise leaves `data-at` parts of a skill's figure invisible. c3 passes a copy without the cues (`C3P.oneStill`). The runtime could show every part.
7. **c3-KCR-7 · hidden answers reach the accessibility tree.** Solved in the shared player (lane/p2a 65daa5c). c3's own rule is gone; `test/cues.mjs` (o) still checks it.
8. **c3-KCR-8 · a trap that is checked after the free notes.** Done in main (d1462eb, a611eba, ccbd39e): the soft flag. c3's own guard (`place`, `lay`, the last box's own message, the boxes' names) is gone.
9. **c3-KCR-9 · labels dodge outlines nobody can see.** The unit page's `inkPoints` counts the edge of a shape whose gradient fades to nothing, so a label moved off its bar in c3's opening picture. c3 made the glow smaller. Skipping gradient fills that end at zero opacity would help every opening picture.
10. **c3-KCR-10 · η in the formula box** (same as c4-KCR-3). V₀ is now named `V0`: done in main (db2c8ad). Still open: `η` and `eta` typed for `n` are "Unknown symbol", although the course writes η everywhere else.
11. **c3-KCR-11 · a wrong choice moves the focus to another choice** in the Watch and in Practise verdicts, so a second Enter answers for the learner. c3's own `do.js` now leaves the focus where it is.
12. **c3-KCR-12 · the check's summary** names a missed skill as plain text unless the skill has a `back` link. Link it to its unit by default.
13. **c3-KCR-13 · opening pictures loop with no pause button**; only reduced motion stops them.
14. **c3-KCR-14 · captions at 200 % zoom and on phones** show two or three lines and need an inner scroll. Better in main (f8405dc: a larger mark shows that there is more), but the scroll is still needed.
15. **c3-KCR-15 · an exam-depth problem's in-between results cannot be checked on request.** The exam stage marks only the asked boxes, so a learner with one early mistake sees several wrong boxes.
