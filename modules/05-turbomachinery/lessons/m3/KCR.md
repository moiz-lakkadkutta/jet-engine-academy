# m3 kit change requests

| Id | Where | Request | Workaround in m3 |
|---|---|---|---|
| m3-KCR-1 | `kit/reference/` | Add the HP compressor's work per kg, its inlet temperature and the inlet temperature of each stage to JetRef. | Declared in `calc.js`, compared with the engine model by `test/referee.mjs`. |
| m3-KCR-2 | `kit/lesson/practice.js` `design` | Support two controls and wording other than speed (the same request as m2-KCR-3). | m3 has its own Do flow in `index.html`. |
| m3-KCR-3 | `kit/lesson/practice.js` symbol keys | Keys for ψ, U, η, ρ, ṁ and cp in formula questions, and show a typed `eta`, `rho`, `dT` as its symbol. | The question says what to type, for example "Type eta for η". `test/keys.mjs` lists the symbols that have no key. |
| m3-KCR-4 | m1 `skills.js` | Give `m1.dh`, `m1.pr` and `m1.cont` a `back` link (the same request as m2-KCR-5). | m3's page sets it after loading. |
| m3-KCR-5 | `docs/lessons/check.mjs` | Its engine model has no stage inlet temperatures or compressor work, so `lesson.js` cannot be compared with them there. | Compared in `test/referee.mjs`. |
