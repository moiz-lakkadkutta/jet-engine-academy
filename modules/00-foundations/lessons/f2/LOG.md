# f2 · build log

Built 2026-12-22, started about 13:17, on `unit/f2` (from `origin/lane/p2a`).

## Checks on the final state

Run again after merging `origin/lane/p2a` (0811388); results from before the merge are replaced.

| Check | Result |
|---|---|
| `docs/lessons/check.mjs` | 0 failures |
| `test/skills.mjs` | 194,335 passed, 0 failed |
| `test/referee.mjs` | all match: the flight flown second by second lands with 1,579.6 kg at minute 214 and 1,497.1 kg at 215; climb fuel 1,740 kg against the engine model's 1,701 kg |
| `test/unit-page.mjs` at 390 and 1280 | all passed |
| `test/keyboard.mjs` at 390 and 1280 | all passed: Watch, Review, one Practise problem, the Do |
| `test/cues.mjs` | 109 passed, 0 failed |
| `test/frames.mjs` | no page errors; Watch steps, unit page and Do looked at, 390 and 1280 |
| `test/stage.mjs` (the built look, 390 and 1280, captions on) | 134 passed, 0 failed |
| `tools/build-units.mjs f2` | 1 built, 0 failed; its Watch and Do looked at, 390 and 1280 |
| `tools/qa/qa.mjs lessons --unit f2` at 390 | 4 passed, 0 failed (golden journey 33 passed, 2 pending) |
| the same at 1280 | 4 passed, 0 failed (golden journey 33 passed, 2 pending) |
| `tools/lane-diff.mjs --base origin/lane/p2a --unit f2` | 20 passed, 1 failed: the expected line, `docs/lessons/review/index.html` |
| `tools/test.mjs` | 30 checks ok, 0 failed |

Watch: 566 spoken words, about 3.8 min at 150 words a minute (counted, not listened to: no voice was made).

## Found and fixed

- **Review stopped after question 1.** The template loads f1's old skills file, which has no `f1.solve` or `f1.factor`. The page now loads f1's current file. The keyboard test runs the whole Review, and the unit-page test checks that every skill named is loaded.
- On the built page at 390, labels in five pictures were hidden or pushed together. The pictures are now shorter and wider.
- Arrowheads were missing on the built page: several pictures shared one marker id. Each picture now has its own.

## The picture rules from #67's design review

1. **The stage resolves.** Question steps have no "= ?" on the board: the player can't change a board after an answer, so it states the relation. The "?" in the picture becomes the answer. The opening picture keeps its "?", because the whole unit answers it.
2. **Fewer labels.** Labels leave when the voice moves on (steps 3, 5, 8, 12). At rest a picture has 3 to 10 labels; the 15, 5 and 1 min table in step 6 has 12, because its three averages closing in are the point.
3. **The Do.** ✓ or ✗ stands under the slider and in the picture. A wrong answer moves the model to the flight the feedback is about.
4. **One label size.** 14 px at 390 from the first frame, through steps 10 to 12. The end card is a cut, not a morph; its labels are larger.

The opening picture loops: cloud streaks, a gentle ride, fuel running through the pipe. No seam; still and whole under reduced motion.

**Fixed by the merge:** no f2 failure was a player bug; all f2 checks passed before it. **f2's own, found by the new test and fixed:** table numbers jumped from 12.8 to 14 px on opening step 12; steps 2 and 15 had larger labels; the end picture fell to 11.1 px on the source page after a first try at that.

## Kit change requests

- **f2-KCR-1** `practice.js`, METHOD: lines for differentiating and integrating. Today it has solve, substitute and algebra only, so `f2.derive` labels them `sub` and `alg`.
- **f2-KCR-2** `docs/lessons/check.mjs`: fail when a unit page's PRE or SKILLS names a skill that its scripts don't load. The check passed while Review was broken.
- **f2-KCR-3** `tools/pages.json`: register the f2 unit page (conductor).
- **f2-KCR-4** `player.js`: a board that can change once the step's question is answered (`eqDone`, say), so "rate = ?" can become "rate = 2.576 kg/s".

## Open doubts

- The owner has not signed any wording yet (`copy.md`).
- The flight is a declared scenario: 20,200 kg, a straight-line climb flow, 25 m/s of wind, a 1,500 kg reserve, constant cruise flow.
- A learner may ask why the lesson needs a perfect fuel log. The page answers it, but the persona panel should test it.
