# m2 kit change requests

| Id | Where | Request | Workaround in m2 |
|---|---|---|---|
| m2-KCR-1 | `kit/reference/` | Add the HP turbine's work per kg, stage count, mean radius and axial speed to JetRef. | Declared assumptions in `calc.js`, compared with the engine model by `test/referee.mjs`. |
| m2-KCR-2 | `simulator/core/` | The model's turbine triangle uses a fixed 72° nozzle angle, which implies a reaction near 0.1. m2 assumes no swirl at exit, which gives 0.263. Decide which one the course states. | The no-exit-swirl assumption is stated to the learner. |
| m2-KCR-3 | `JetPractice` `P.design` | Support two controls and wording other than speed. | m2 has its own Do flow in `index.html`. |
| m2-KCR-4 | `docs/lessons/check.mjs` | Its MODEL has no HP turbine keys, so `lesson.js` can only referee the fan. | The turbine is compared in `test/referee.mjs`. |
| m2-KCR-5 | m1 `skills.js` | Give `m1.euler` and `m1.tri` a `back` link. | m2's page sets it after loading. |
| m2-KCR-6 | `tools/new-unit.mjs` | Bring the t1 and c1 page layout into the skeleton, and load earlier units' skills for the check. | Done by hand in m2's `index.html`. |
| m2-KCR-7 | player docs | State that a board's `eq` lists are joined by "=": two lists are two sides of one equation, not two rows. | Each m2 board is one true line. |
| m2-KCR-8 | `docs/lessons/player/player.js` | Let a question step change its board after a right answer (for example `eqDone`), so a board can ask "ψ = ?" and then show the result. | The board states a true relation throughout; the "?" is in the picture, which resolves. |
| m2-KCR-9 | `docs/lessons/player/player.js` | Let a `data-at` part appear without the orange highlight, for flow drawn in a temperature colour. | The gas dots keep their colour; the brief glow around them stays. |
| m2-KCR-10 | `docs/lessons/player/unit.js` | After a miss in the Do, the shell marks and focuses the form's first box. With two boxes, let the unit say which one is wrong. | m2 moves the mark after the shell's timer. |
| m2-KCR-11 | `docs/lessons/player/unit.css` | In the Do's read-out, passing rows get an outline and bold text and failing rows get neither, so the eye goes to what passes. Consider the reverse. | None; seen on the built page. |
| m2-KCR-12 | `docs/lessons/player/unit.css` | `.u-watchstage .board{min-height:0}` drops the board height that `player.css` keeps for the tallest board, so the picture resizes in the middle of a step when the board becomes a fraction. Keep the height of the step's tallest board. | m2's pictures carry a class (`fr`, `row`) that keeps the height for their step (`pics/common.js`). |
| m2-KCR-13 | `docs/lessons/player/unit.css` | Put the Do's verdict above the slider for every unit: below the steppers it is off screen on a phone. | m2 sets the grid itself (`.slider.top`). |
| m2-KCR-14 | `docs/lessons/player/unit.js` | Run `floorText` again after an answer: a label that the answer reveals (`.q1`) is not enlarged to the phone's smallest size, because nothing inside the picture changes. Steps 4 and 5 showed 11 px. | A phone-only font size for those labels (`.ans` in `pics/common.js`). |
| m2-KCR-15 | `docs/lessons/player/player.js` | Build the formula keys from the question's own variables. The shared set has no ψ, U, R, Cx or Vθ, so most of m2's formula questions could not be entered with the keys. Also clean the `<sub>` and `<sup>` markup out of the board's spoken name. Same as c2-KCR-2 and c2-KCR-3. | `formula.js`, taken from c2 without its small-t rule; delete it when the player does this. |
| m2-KCR-16 | `docs/lessons/player/skills-runtime.js` | `clash()` skips a trap that equals the answer exactly, and `wrap()` then drops it, so the mistake is marked right. Redraw on an exact match too, in the step boxes as well. | m2's generators redraw themselves (`problems` in `skills.js`); `test/routes.mjs` checks their raw output. |
