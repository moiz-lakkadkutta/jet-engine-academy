# c3 · kit change requests

1. **c3-KCR-1 · JetRef lacks the cruise jet speeds** (same as c1-KCR-1). c3 declares the core jet speed (429.4 m/s) and works the bypass jet's effective speed out of the net thrust. Please add the core and bypass effective jet speeds, and the power added, at cruise. `test/referee.mjs` pins the value until then.
2. **c3-KCR-2 · formula box keys** (same as c2-KCR-2). The keys show turbine angles and subscripts 1 to 3, and no ₀, V₀ or Vj, which is all this unit types. c3 does not load `../c2/formula.js`: it is not on this base. Plain `V0` and `Vj` are accepted, so nothing is blocked. Once c2 is on the base, load its one copy in `index.html` and `watch.html`.
3. **c3-KCR-3 · formula check draws** (same as c2-KCR-1). `sameFormula` draws test values modulo 1, so c3 keeps efficiencies at 0.30 to 0.45 in the formula problems, although a propulsive efficiency is nearer 0.8.
4. **c3-KCR-4 · design task flow** (same as c2-KCR-4). `do.js` is c2's flow with one new setting, `modelHead` (the heading over the live model). Move one copy to the kit.
5. **c3-KCR-5 · the board's width.** On a phone the player lets a long board widen the whole page instead of shrinking it. c3's boards are kept short, and `test/cues.mjs` measures them all.
6. **c3-KCR-6 · a skill's `pic` with sentence cues.** Practise leaves `data-at` parts of a skill's figure invisible. c3 passes a copy without the cues (`C3P.oneStill`). The runtime could show every part.
