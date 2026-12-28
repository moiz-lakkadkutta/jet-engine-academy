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
| Persona panel round 1 (58 findings, `panel.md`) | one batch | see the commits | Watch: each blade with its own formulas, the vanes' angle, zero reaction; chart out to φ 1.2. Do: φ, ψ, R and two angles worked by hand, saved progress, a short brief. Practice: no relation printed on the learner's own problems, a full chain, angles back to ψ and R, sketches. New Exam depth section. The Do's "about 1.7" gave 382 mm by hand; 1.69 gives 383 |
| Exam depth, then the player update (origin/main 1b58a89) | on top of 0342d71 | see the commits | m2.eff and m2.exam, optional. The exam names a pressure ratio missed by 3-figure working. Each picture has an arrowhead of its own. The Do gives a free reminder for too few figures, and its prediction form stays in view. `formula.js` is down to one line. The narration is 633 words (3.96 min at 160 words a minute), from 653, with every idea kept. The opening picture has one layout for every width: its labels are 14.7 px or more in Review’s 284 px picture |
| Persona panel round 1, High 6, and the Exam depth referee (1 High, 2 Medium, 2 Low) | on top of main a63d9ec | see the commits | The Do’s hand work comes before the live model: six numbers, each opening the next, kept when the learner leaves half-way. It never prints the final radius. h-s diagrams on their own surface: on the source page (`index.html`) with the system in light their path was dark on dark (contrast 1.1); the built page never showed it. Soderberg credited to the problem sheet that was read. `test/keys.mjs` takes exactly π as a sign key, nothing else: agreed by the conductor on 2026-12-22 |
| Design review round 2 (2 High, 5 Medium, 9 Low; on a9bc2ec) | same batch | see the commits | N1 to N9 and N11 to N15 fixed, N10 too; N16 (the opening picture’s new style) waits for a commit of its own. New `test/do-view.mjs`: every reply in the Do is whole on the built page’s screen with its box; it failed 5 checks at 390 and 3 at 1280 before the fix. Step 8 has a second bar, the rotor’s work, cut at the same place (`test/routes.mjs` checks the share). `test/keyboard.mjs`: after the closing answer the focus is on the explanation, not on the link after it, as the review asked |
| Main 32d15f9 (player update) and the lead’s look at 03be011 | on top of 03be011 | see the commits | Step 5: “turbine stage” could stay pushed onto the line under it on a slow phone; the answer’s bar no longer swells (m2-KCR-31). `test/labels.mjs` also looks at fixed points of every animation. The exam’s sign slip in R is marked `{ diff: true }`: worked with 3 figures, its message is lost in 22 % of 6,000 draws without the mark (`test/routes.mjs`; the shared list `DIFFS` in `kit/lesson/test/slips.mjs` needs an m2 line). The Do’s last replies have the same box as the others, and the one-stage reply says that its reaction is negative before it says how real ones avoid that |
| Lead: small phones, exam text | with the above | see the commits | The opening picture’s turbine wheel and both titles stand higher, so “300 kJ out” is nearest to its bar (932x430) and the title is clear of the wheel. The exam question gives the list of what to find first and is shorter, with every given value kept. Short phones: a shared fault, m2-KCR-32 |
| Persona panel round 2, section A (the 3 High) | on top of main ae78768 | see the commit | Step 8 is now steps 8 (what R is, with a question) and 9 (the average swirl, R = 0). Step 11 is now steps 12 (the fan’s rotor) and 13 (the turbine’s rotor, the vanes, with a question): 17 steps. The narration is 640 words (4.00 min at 160 words a minute), from 633 (3.96). The Watch’s time on the page is 12 min, from 10: two more questions. The Do asks for the stage count after the first loading; nothing in the Do or the Watch gives it before (`test/unit-page.mjs`, `test/routes.mjs`). `test/routes.mjs` now fails when a Watch question has no worked route: it passed silently on a value that was not a number |
| Persona panel round 2, sections B and C | on top of eb6977e | see the commits | Practise: named replies for the slips the testers made, R in percent, an unbracketed root; the full compressor chain is a type of its own (m2.angles has 5 types, from 4); the learner supplies the sign of the swirl out; no compressor problem with a given axial speed slows the flow below a speed ratio of 0.72; turbocharger wheels 20 to 40 mm; one more formula derives R from the rotor’s share. Watch: step 6 says 1.17 times, squared 1.4 (still 640 words, 4.00 min); stations 1 and 2 are explained where the first turbine formula is asked. Do: the chart shows the prediction and marks what the hand work finds; R in percent is free; one live region; the low reaction is in the visible reply; the parts list says “in progress” and “one question left”. The Do’s time is 15 min in both places. Finding 65: the unit, the player and the shell reload the page only from the two reset buttons; nothing else replaces it while a learner answers |

## Missions, an opening, a short Practise and the stage in 3D (28 December 2026)

- **Eight missions** build the test of one turbine stage: shaft, gas channel, moving blades, still vanes, flow probe, speed sensor, computer, disc. Nothing new is stored: a mission is read from the learner's record. The picture never shows two stages, because the Do asks how many there are.
- **Three right answers finish a skill's mission,** of three types, easy to harder. A miss costs nothing, and an opened solution does not count. The full practice is behind "Practise more until it sticks", unchanged.
- **The opening** (`fun/open.js`): seven sentences, about 30 s. Facts: `brief.md`, "The opening, fact by fact".
- **Step 14 asks before it tells.** Where does the slow air break away first? The learner taps the fan or the turbine; the explanation answers that tap.
- **Captions** follow the words written for the recorded voice. Every step keeps its number of sentences.
- **What failed first:**
  - Step 14's picture swelled as a whole when it answered, so its labels touched. It now fades in.
  - `cues.mjs` and `labels.mjs` stood still at step 14, because it waits for a tap. They tap now. This also showed that "step 5 at 1280" had been measured on step 4, whose question blocks Next; the test now answers it and checks that it arrived.
  - The wheel in 3D was cut off at the edge, and the word "gas" with it.
  - The opening told its story in the wrong order ("now three" before "first one").
  - `visitor.mjs` read hidden labels as visible: Chrome goes on calling an SVG text visible when its group has just been hidden. It now also asks whether the text takes up room.
  - The button of the 3D stage lay on words at steps 7, 9, 10 and 15 on a phone. It stands beside the chapter's name now; at 9 and 10, where that name is long, the equation makes room.
  - `stage3d.mjs` did not see a tilt without limits: the lesson had a second copy of the kit's limit. The copy is gone, and the fault is planted in the kit's own.
  - `phones.mjs` stopped at step 2: a guess is settled by one tap, so the test now taps the right guess on a fresh page.
  - Step 17 at 360x640: "loading" and "disc stress" ran together (on the page before this change too). They stand further apart.
  - The Do on small phones: replies ended up to 114 px below the screen, because the box and its reply had no room under the picture. The sheet now rises for them and falls when the model opens or a control is moved. `do-view.mjs` looked at 390x844 only; it now looks at 390x664 and 360x640 too. Before the repair 8 and 16 of its checks failed there. The first version of the repair also raised the sheet on a tall phone, over the chart; the shared `stage-page.mjs` saw it, and `do-view.mjs` now checks it too.
  - `short.mjs`: the planted fault "kinds that never come up" could slip through by chance; the planted version is now a certain one.
- **Not tested:** a real phone's speed in 3D, how any voice sounds, and how long a learner really takes.

### The time: about 70 minutes

Counted the way f2's and f3's were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Review | 3 questions | 5 |
| Watch | 4 min to listen, 8 questions | 15 |
| Practise | 6 skills × 3 right answers = 18 problems, about 2 min each | 35 |
| Do | a prediction, seven numbers by hand, the answer | 15 |

- It is an estimate: nobody has been timed on m2, and 2 minutes a problem is an assumption. **Not counted:** the opening, the stage in 3D, and practising until it sticks.
