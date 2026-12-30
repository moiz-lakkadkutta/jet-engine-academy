# m4 kit change requests

| Id | Where | Request | Workaround in m4 |
|---|---|---|---|
| m4-KCR-1 | `kit/reference/` | Add ESN 011's point at 30 % thrust on the test stand to JetRef: thrust 91.99 kN, high-pressure shaft 8,615 rpm, core flow 47.76 kg/s, T₂₅ 321.9 K, P₂₅ 137.5 kPa, compressor pressure ratio 11.00, T₄ 1,317 K. And T₂₅ at take-off, 377.6 K. | Declared in `calc.js`, compared with the engine model by `test/referee.mjs`. |
| m4-KCR-2 | `kit/lesson/player.js`, `PRETTY` and `LP.prettyVar` | Let a lesson name its own symbols. The table always prints `w` as ω, `t1` as tan β₁, and T25 as "T2₅". In m4 (and later m5) w is the corrected flow and T₂₅ a station. Suggested: `ask.pretty` and a skill's `pretty`, an object that goes before the table; and lower every digit at the end of a name, not only the last. | `pics/common.js` replaces `LP.prettyVar` on m4's page, which has no formula of another lesson. `test/keys.mjs` checks that no such key is left. |
| m4-KCR-3 | `kit/lesson/practice.js` `design` | A Do with two sliders and a typed answer (the same request as m2-KCR-3 and m3-KCR-2). | m4 has its own Do flow in `index.html`. |
| m4-KCR-4 | `kit/lesson/unit.js`, `rings()` | With reduced motion, the dashed box is measured before the phone's larger letters are set, so it can cut through a label. Draw it again after `floorText`. Belongs to m3-KCR-12. | None. |
