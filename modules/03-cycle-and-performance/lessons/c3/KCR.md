# c3 · kit change requests

1. **c3-KCR-1 · JetRef lacks the cruise jet speeds** (same as c1-KCR-1). c3 declares the core jet speed (429.4 m/s) and works the bypass jet's effective speed out of the net thrust. Please add the core and bypass effective jet speeds, and the power added, at cruise. `test/referee.mjs` pins the value until then.
2. **c3-KCR-2 · formula box keys** (same as c2-KCR-2). The keys show turbine angles and subscripts 1 to 3, and no ₀, V₀ or Vj, which is all this unit types. c3 does not load `../c2/formula.js`: it is not on this base. Plain `V0` and `Vj` are accepted, so nothing is blocked. Once c2 is on the base, load its one copy in `index.html` and `watch.html`.
3. **c3-KCR-3 · formula check draws** (same as c2-KCR-1). `sameFormula` draws test values modulo 1, so c3 keeps efficiencies at 0.30 to 0.45 in the formula problems, although a propulsive efficiency is nearer 0.8.
4. **c3-KCR-4 · design task flow** (same as c2-KCR-4). `do.js` is c2's flow with one new setting, `modelHead` (the heading over the live model). Move one copy to the kit.
5. **c3-KCR-5 · the board's width.** On a phone the player lets a long board widen the whole page instead of shrinking it. c3's boards are kept short, and `test/cues.mjs` measures them all.
6. **c3-KCR-6 · a skill's `pic` with sentence cues.** Practise leaves `data-at` parts of a skill's figure invisible. c3 passes a copy without the cues (`C3P.oneStill`). The runtime could show every part.
7. **c3-KCR-7 · hidden answers reach the accessibility tree.** Solved in the shared player (lane/p2a 65daa5c). c3's own rule is gone; `test/cues.mjs` (o) still checks it.
8. **c3-KCR-8 · a trap that is checked after the free notes** (same as c2's KCR 14). The page checks a problem's traps before its free "Close" notes, so a "keep 4 figures" trap can turn a free note into a miss. c3 places each message where it claims only a miss, and gives the last guided box its own. A trap type that is checked last would replace that code (`place` and `lay` in `skills.js`), and tell the few misses that still get the plain message. c2's version leaves the last box without a message; that only works while every 3-figure slip there lands within 1 %.
9. **c3-KCR-9 · labels dodge outlines nobody can see.** The unit page's `inkPoints` counts the edge of a shape whose gradient fades to nothing, so a label moved off its bar in c3's opening picture. c3 made the glow smaller. Skipping gradient fills that end at zero opacity would help every opening picture.
10. **c3-KCR-10 · the formula help names V₀ as `Vt0`.** Show `V0`, and accept η and `eta` typed for `n` (same as c4-KCR-3).
11. **c3-KCR-11 · a wrong choice moves the focus to another choice** in the Watch and in Practise verdicts, so a second Enter answers for the learner. c3's own `do.js` now leaves the focus where it is.
12. **c3-KCR-12 · the check's summary** names a missed skill as plain text. Make it a link to that skill's lesson.
13. **c3-KCR-13 · opening pictures loop with no pause button**; only reduced motion stops them.
14. **c3-KCR-14 · captions at 200 % zoom and on phones** show two or three lines and need an inner scroll.
15. **c3-KCR-15 · an exam-depth problem's in-between results cannot be checked on request.** The exam stage marks only the asked boxes, so a learner with one early mistake sees several wrong boxes.
