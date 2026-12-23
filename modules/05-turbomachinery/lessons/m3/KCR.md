# m3 kit change requests

| Id | Where | Request | Workaround in m3 |
|---|---|---|---|
| m3-KCR-1 | `kit/reference/` | Add the HP compressor's work per kg, its inlet temperature and the inlet temperature of each stage to JetRef. | Declared in `calc.js`, compared with the engine model by `test/referee.mjs`. |
| m3-KCR-2 | `kit/lesson/practice.js` `design` | Support two controls and wording other than speed (the same request as m2-KCR-3). | m3 has its own Do flow in `index.html`. |
| m3-KCR-4 | m1 `skills.js` | Give `m1.dh`, `m1.pr` and `m1.cont` a `back` link (the same request as m2-KCR-5). | m3's page sets it after loading. |
| m3-KCR-5 | `docs/lessons/check.mjs` | Its engine model has no stage inlet temperatures or compressor work, so `lesson.js` cannot be compared with them there. | Compared in `test/referee.mjs`. |
| m3-KCR-7 | `kit/lesson/test/stage-page.mjs`, D3/D4/D6 (the list `['13', '700000', '0.001', '88']`) | The check types 13 as a value that is always wrong. m3's first skill asks for a stage count, and 13 was the right answer in 9 of 60 fresh problems. Then the problem is finished, no box is left, and the whole check stops with a timeout. Choose wrong values from the problem on the page (`__practice.P.ans`), or fix the seed. | None: m3's numbers are right as they are. If the check stops there, run it again. |
