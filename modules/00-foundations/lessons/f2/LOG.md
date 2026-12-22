# f2 · build log

Built 2026-12-22 on `unit/f2`. This is the state after the pass that closed the teaching gap, with `origin/main` merged at `1b58a89` (the player update).

## Checks on the final state

| Check | Result |
|---|---|
| Shared Stage check (`stage-page.mjs`) | 123 passed at 390, 119 at 1280, 0 failed |
| `kit/lesson/test/layout.mjs f2`, in a registered copy | 169 passed, 0 failed |
| `docs/lessons/check.mjs` | 0 failures |
| `test/skills.mjs` (3,000 draws a skill, and 3,000 at the corners) | 361,978 passed, 0 failed |
| `test/routes.mjs` (20,000 draws a skill) | 4,362,500 right answers and 1,088,100 wrong ones typed, 52,416 boxes given 3 figures, 0 judged wrongly |
| `test/referee.mjs` | all match |
| `test/unit-page.mjs` at 390 and 1280 | 27 passed, 0 failed each |
| `test/keyboard.mjs` at 390 and 1280 | source pages 51 passed each, `--built` 49 each (it has three start buttons fewer), 0 failed |
| `test/cues.mjs` | 125 passed, 0 failed |
| `test/keys.mjs` (built page, both widths) | 211 passed, 0 failed |
| `test/stage.mjs` (built page, captions on) at 390 and 1280 | 112 passed at 390, 120 at 1280, 0 failed |
| `tools/qa/qa.mjs lessons --unit f2` at 390 and 1280 | 4 passed, 0 failed each (golden journey 33 passed, 0 failed, 2 pending each) |
| `tools/lane-diff.mjs --base origin/main --unit f2` | 24 passed, 1 failed: the expected line, `docs/lessons/review/index.html` |
| `tools/test.mjs` | 43 checks ok, 0 failed |

Each test takes its own free port, so they can run side by side. `QA_VIEWPORT=390` or `1280` runs `stage.mjs` at one width.

Watch: 599 spoken words, about 4.0 min at 150 words a minute (counted, not listened to: no voice was made).

## Every skill type against the Watch

"Step" is the Watch step whose voice or picture teaches it. Text in "more" and hints does not count. Unit factors, turning a formula round and rpm come from f1 and are asked in Review.

| Type | What it needs | Step |
|---|---|---|
| `f2.rate` fuel, spool-up, warming, climb, oil | change ÷ time between two readings | 3, 4 |
| `f2.slope` fuel flow, runway | slope of at and of ct² | 8, 9 |
| `f2.slope` turns | slope of t², then rpm | 8, 9 (rpm: Review) |
| `f2.slope` run-up | slope of t³; a plain number has slope 0 | 8 (picture; **added**) |
| `f2.slope` average printed (**new**) | the average is not the rate now | 2, 6, 9 |
| `f2.area` falling flow, braking | average height × time | 11 (**now spoken**) |
| `f2.area` two steady flows | rectangles, added | 10, 15 |
| `f2.area` shut-down | average height, when the line ends at zero | 11 |
| `f2.integ` all four | power rule backwards; later total − earlier total | 13, 14 (**new steps**) |
| `f2.chain` fuel per km | divide so that a unit cancels | 16 |
| `f2.chain` cooling, tip speed, growth | multiply so that a unit cancels | 16 (**now spoken, and on the board**) |
| `f2.derive` slopes in t | power rule, term by term | 8, 9 |
| `f2.derive` slopes in V, N, r | the same with another letter | 8, 9; **simplified:** the problem now says which letter plays the part of t |
| `f2.derive` integrals from 0 | power rule backwards | 13 |
| `f2.derive` fuel left, metal temperature | the starting value goes in once | 15 |
| `f2.derive` turns from b to t | later total − earlier total | 14 |
| The Do | flow × time, two rates chained, start minus burned | 10, 15, 16 |

## A right answer is never marked wrong

`test/routes.mjs` works every problem from its printed numbers by every taught route, with in-between values in full, to 4 and to 3 figures, and types the result in full and to 3 figures. It reads the generators before the runtime filters their traps, and covers the step boxes, `f2.derive`, the Watch questions and the Do.

- **Tolerances:** 1.5 % in every number skill. 2 % in the three types that subtract two large numbers: `f2.slope` run-up, `f2.integ` falling flow and take-off run. In-between step boxes in `f2.integ`: 1.5 %; other step boxes keep the page's 1 %.
- **No type refuses 3-figure values,** so no type needs a message about it. Every problem with more than one step says to keep at least 4 figures before the first answer.
- **No slip counts as right.** The generator redraws when a trap equals its target or lies within twice the tolerance. Before: 2.7 % (turbocharger turns), 1.7 % (rpm × s) and 0.5 % (fuel per km) of draws.
- **The Do had the same fault:** see the 260 km note in `brief.md`.

- **Three figures are enough in every number box.** The page asks for 3, so the test types each right answer to 3 figures through the page's own reader: Practise finals and steps, the Review's f1 skills, the Watch and the Do. No box needs more, so no label asks for more.

- **Every printed line gives its printed result.** In-between values are printed to 4 figures, or up to 6 where the line needs it (`9,600 kg − 2,642.5 kg = 6,958 kg`; before, `− 2,643 kg` gave 6,957). Answers and tolerances are unchanged.
- **Every range in a sense check covers its draws.** The referee found three that did not; the new test found six more. The changed sentences are at the top of `copy.md`. Some draws were trimmed instead: airliner cruise flow, climb rates, fighter take-off (to 84 m/s), heat growth (0.1 to 4 mm), disc rim, light-aircraft braking, train, helicopter rotor.
- **Pictures size their labels by their own column** (`pics/common.js`, a container query), never by the window: beside Review and Practise on a desktop the opening picture has 284 to 400 px. `test/stage.mjs` 8 checks it.
- **Givens printed their unit twice** ("21,345 kg kg") in the Practise chips. Fixed, with a check in `test/skills.mjs`.
- **The generator sweep had a hole:** its neighbouring seeds nearly always picked each type's first machine. Fixed; it now also draws the corners of every range.

## Which model a number comes from

The take-off and cruise flows are the reference engine's (JetRef). The climb's line from 2.0 to 0.9 kg/s is an assumption, and the engine model only checks its total. Step 11's "more" says so, and says why the flow steps down after take-off: the crew reduce power.

## The picture rules from #67's design review

1. **The stage resolves.** A question's "?" in the picture becomes the answer. The player can't change a board after an answer, so the board states the relation.
2. **Fewer labels.** Labels leave when the voice moves on (steps 3, 5, 8, 12, 15). At rest a picture has 3 to 12: step 6 has 12 (three averages closing in) and step 13 has 11 (the rule's three cases).
3. **The Do.** ✓ or ✗ stands under the slider and in the picture. A wrong answer moves the model to the flight the feedback is about.
4. **One label size** through the morphs, 14 px at 390. The end card is a cut; its labels are larger.

5. **No line through a word.** `stage.mjs` now measures the ink of each word, not its line box, and counts the width of the line. That found "kg/s" on the step 15 axis, and seven more labels in steps 3 to 7; all moved.
6. **Each reading by its own point** (step 4), and in the Do home is a post, with the true distance printed at the dry point: "dry 205 km from home". **The drawing exaggerates small gaps:** the dry point is never drawn closer than 253 km, so it can't look like home. That affects minutes 233 to 241 (true gaps 6 to 234 km); from 242 on it is to scale.
7. **From the home by clicks.** Every arrowhead is drawn, a hidden answer is not in Chrome's accessibility tree, and the message after a wrong answer is on the screen.
8. **Reduced motion.** Every cued sentence has a drawn part that gets the ring. Step 1's first and step 5's second had none.

The opening picture loops on the unit home by itself: cloud streaks, a gentle ride, fuel running through the pipe. No seam; still and whole under reduced motion.

## Found and fixed earlier

- Review stopped after question 1: the template loads f1's old skills file. The page loads f1's current one.
- Labels hidden or cramped, and arrowheads missing, on the built page at 390.
- No failure in f2 was fixed by merging lane/p2a; all were f2's own.

## Kit change requests

- **f2-KCR-1** `practice.js`, METHOD: lines for differentiating and integrating. Today `f2.derive` has to label them `sub` and `alg`.
- **f2-KCR-2** `docs/lessons/check.mjs`: fail when a unit page's PRE or SKILLS names a skill that its scripts don't load.
- **f2-KCR-3** `tools/pages.json`: register the f2 unit page (conductor).
- **f2-KCR-4** `player.js`: a board that can change once the step's question is answered.
- **f2-KCR-5** `skills-runtime.js`: `clash()` skips a trap that equals the answer exactly, and `wrap()` then drops it, so the slip is marked right. **Answered** in `6291c2d` (player/judging): the shared runtime redraws. f2 keeps its own check, which is stricter (twice the tolerance).
- **f2-KCR-6** `player.js`, `LP.formulaHelp`: build the keys from the question's variables, with + and − (same as c2-KCR-2). **Answered** in `6291c2d`: the shared player builds the keys, and f2's `formula.js` is gone. `test/keys.mjs` now tests the shared keys. There is no ³ key; `^` and a typed 3 works.

## Open doubts

- The owner has not signed any wording yet (`copy.md`). The file now lists every wording: the first version missed 16 Practise texts, the given labels and the Do after its first screen. `test/copy-complete.mjs` checks it.
- `index.html` still holds "Click again to wipe all progress", which no learner sees: the shared player asks with its own button. Remove it at the next page change.
- The Watch is at its limit: 599 of 600 words. A new sentence means cutting one.
- The flight is a declared scenario: 20,200 kg, a straight-line climb flow, 25 m/s of wind, a 1,500 kg reserve, constant cruise flow.
- The panel should test the imagined fuel log, and whether steps 13 and 14 go too fast.
