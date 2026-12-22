# m2 · time log

| Step | Start | End | Notes |
|---|---|---|---|
| Reading and first full build: calc, 15 steps, pictures, 6 skills, page, Do | 13:17 | 13:38 | from the two commit times; check.mjs first run had 23 failures, all fixed in the unit |
| Frames, fixes, page and keyboard tests, practice audit | 13:38 | 14:01 | false "=" boards in steps 3, 4, 12 and 14; chart labels on lines; step 1 text 13.3 px on a phone; two sense ranges too narrow |
| Logs, copy table, first gate runs | 14:01 | 14:24 | boards in steps 4 and 14 kept a “?” after the answer |
| Lead's rules from #67's design review | 14:25 | see the commit | fewer labels in steps 3, 12, 13, 14; the Do's picture follows the answer being discussed |
| Referee's 7 findings | after 14:29 | see the commit | signed slips named; no exit swirl stated in the Do; loading above 2 explained; 92 % line's lower side drawn; φ step's words match its triangles; station 41 in the sources |
| Opening picture's loop | after the findings | see the commit | both wheels and both flows are slowed by one factor, 350 (the turbine turns once in 2 s, the fan in 8.1 s), so radius, rpm and axial speed keep their true ratios. The colours are the kit's for outside air and turbine inlet gas; no temperature is read from them, so there is no legend |
| Merge of lane/p2a (0811388) and the built page | after the loop | see the commit | t1's read-out fix applied; on the built page: units broke letter by letter at 1280, the third stage button wrapped, and the wrong box was marked after a miss |
| Copy and design review, round 1 (on 932e120) | one batch | see the commit | 4 High and 12 Medium fixed, with the Lows named in the report. New `test/labels.mjs` reads the built page; on 932e120 it reports all six steps the reviewer named, plus six steps whose picture resized |
| Teaching gaps before the panel (lead) | three additions | see the commit | Step 11: where a flow angle comes from, with the fan tip worked in full. Step 15: splitting the work between stages, and n = total work ÷ (ψU²). m2.psi: two turbine problems list a gas temperature that is not needed |
| Practice fixes (lead) | on top of f7fb5a7 | see the commit | Tolerances widened so that 3-figure working passes; problems drawn again when a mistake gives the right number; 4-figure line in every problem; a temperature in both swirl variants; no 4-stage turbine; formula keys from each question's symbols. New `test/routes.mjs` and `test/keys.mjs`. The turning angle above 100° refused some 3-figure answers: found by typing each route's result to 3 figures |
