# f2 · build log

Built 2026-12-22 on `unit/f2`; tester rounds 1 and 2 and the second referee's points fixed on 2026-12-23, with `origin/main` merged at `ab2b08e`.

## Checks

Counts from the full run on `3b10deb6` (main at `f8a1f0a9`, #87), 23 December 2026, in a registered copy: 25 gate checks, 23 passed, 2 failed (`exam-stage.mjs` at both widths, see its row); no check needed a retry to pass. After this commit only this file differs.

| Check | Result |
|---|---|
| `stage-page.mjs`, in a registered copy | 132 passed at 390, 128 at 1280, 0 failed |
| `layout.mjs`, in a registered copy | 274 passed, 0 failed |
| `pinned.mjs`, in a registered copy | 192 passed, 0 failed |
| `exam-stage.mjs`, in a registered copy | 2 passed, 1 failed at both widths: a fault of the check (`SHARED-FAULTS.md` row 94). It counts the design task `f2.design` among the skills that must give problems. With the one-line repair: 3 passed, 0 failed. f2 has no problem marked `multi`, so it tests nothing else here |
| `docs/lessons/check.mjs` | 0 failures |
| `test/skills.mjs` | 447,247 passed, 0 failed |
| `test/routes.mjs` (20,000 draws a skill) | 4,950,699 right answers and 1,236,884 wrong ones typed, 53,878 boxes given 3 figures, 0 judged wrongly |
| `test/referee.mjs` | all match |
| `test/sums.mjs` (**new**: every printed sum worked again) | 34 sums, 0 wrong |
| `test/method.mjs` (**new**: the method lines on the built page) | all passed |
| `test/graph.mjs` | 740 passed, 0 failed |
| `test/ladder.mjs` | all passed: 45 or 46 problems, 22 types |
| `test/unit-page.mjs` and `test/keyboard.mjs` (source and built) at 390 and 1280 | all passed |
| `test/cues.mjs` | 137 passed, 0 failed |
| `test/keys.mjs` | 211 passed, 0 failed |
| `test/stage.mjs` | 122 passed at 390, 130 at 1280, 0 failed |
| `test/copy-complete.mjs` | 20 passed, 0 failed |
| `tools/qa/qa.mjs lessons --unit f2` at 390 and 1280 | replaced by `lesson-gate.mjs`, the same checks: `links` 60, `contrast` 7, `progress` 30, `doors` 58, `cues` 392, `unfinished` 231, `golden-journey` 34 passed at each width, `glyphs` 5, 0 failed |
| `tools/lane-diff.mjs --base origin/main --unit f2` | 31 passed, 1 failed: the expected line, `docs/lessons/review/index.html` |
| `tools/test.mjs`, in a registered copy | 47 steps, 0 failed |
| `tools/test.mjs`, on the branch | not run on this commit: f2 is not registered here, so its `new-unit.mjs` self-test fails (seen on `3a8447b`) |

Each test takes its own free port, so they can run side by side. `QA_VIEWPORT=390` or `1280` runs `stage.mjs` at one width.

Watch: 18 steps, 597 spoken words, about 4 min at 150 words a minute (counted, not listened to: no voice was made). With the questions, about 15 min.

## Every skill type against the Watch

"Step" is the Watch step whose voice or picture teaches it. Text in "more" and hints does not count. Unit factors, turning a formula round and rpm come from f1 and are asked in Review.

| Type | What it needs | Step |
|---|---|---|
| `f2.rate` fuel, spool-up, oil (3) | change ÷ time between two readings | 3, 4 |
| `f2.slope` fuel flow | slope of a × t and of c × t² | 8, 9, 10 |
| `f2.slope` average printed | the average is not the rate now | 2, 6, 10 |
| `f2.slope` run-up | slope of t³; a plain number has slope 0 | 9 |
| `f2.slope` graph (**new**) | slope of the line that touches the curve; then L/s × kg/L | 3, 6 (units: 17) |
| `f2.area` falling flow | average height × time | 12 |
| `f2.area` two steady flows | rectangles, added | 11, 16 |
| `f2.area` shut-down | average height, when the line ends at zero | 12 |
| `f2.area` graph (**new**) | a rectangle and a sloping part, added; then L × kg/L | 11, 12, 16 |
| `f2.integ` all four | power rule backwards; later total − earlier total | 14, 15 (**new steps**) |
| `f2.chain` fuel per km | divide so that a unit cancels, then × 1,000 m/km | 17 (unit factor: Review) |
| `f2.chain` cooling, tip speed, growth | multiply so that a unit cancels | 17 (**now spoken, and on the board**) |
| `f2.derive` slopes in t | power rule, term by term | 8, 9, 10 |
| `f2.derive` slopes in V, N, r | the same with another letter | 8, 10; **simplified:** the problem now says which letter plays the part of t |
| `f2.derive` integrals from 0 | power rule backwards | 14 |
| `f2.derive` fuel left, metal temperature | the starting value goes in once | 16 |
| `f2.derive` totals from b to t (3, a type of their own) | later total − earlier total | 15 |
| The Do | area under the flow line, slope between two readings, two rates chained, start minus burned | 4, 11, 12, 16, 17 |

## A right answer is never marked wrong

`test/routes.mjs` works every problem from its printed numbers by every taught route, with in-between values in full, to 4 and to 3 figures, and types the result in full and to 3 figures. It reads the generators before the runtime filters their traps, and covers the step boxes, `f2.derive`, the Watch questions and the Do.

- **Tolerances:** 6 % in the two graph types, 1.5 % in every other number type. 2 % in the three types that subtract two large numbers: `f2.slope` run-up, `f2.integ` falling flow and take-off run. In-between step boxes in `f2.integ`: 1.5 %; other step boxes keep the page's 1 %.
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

The take-off and cruise flows are the reference engine's (JetRef). The climb's line from 2.0 to 0.9 kg/s is an assumption, and the engine model only checks its total. Step 12's "more" says so, and says why the flow steps down after take-off: the crew ask for less thrust.

## The picture rules from #67's design review

1. **The stage resolves.** A question's "?" in the picture becomes the answer. The player can't change a board after an answer, so the board states the relation.
2. **Fewer labels.** Labels leave when the voice moves on (steps 3, 5, 8, 13, 16). At rest a picture has 3 to 12: step 6 has 12 (three averages closing in) and step 14 has 11 (the rule's three cases).
3. **The Do.** ✓ or ✗ stands under the slider and in the picture. A wrong answer moves the model to the flight the feedback is about.
4. **One label size** through the morphs, 14 px at 390. The end card is a cut; its labels are larger.

5. **No line through a word.** `stage.mjs` now measures the ink of each word, not its line box, and counts the width of the line. That found "kg/s" on the step 16 axis, and seven more labels in steps 3 to 7; all moved.
6. **Each reading by its own point** (step 4), and in the Do home is a post, with the true distance printed at the dry point: "dry 205 km from home". **The drawing exaggerates small gaps:** the dry point is never drawn closer than 253 km, so it can't look like home. That affects minutes 233 to 241 (true gaps 6 to 234 km); from 242 on it is to scale.
7. **From the home by clicks.** Every arrowhead is drawn, a hidden answer is not in Chrome's accessibility tree, and the message after a wrong answer is on the screen.
8. **Reduced motion.** Every cued sentence has a drawn part that gets the ring. Step 1's first and step 5's second had none.

The opening picture loops on the unit home by itself: cloud streaks, a gentle ride, fuel running through the pipe. No seam; still and whole under reduced motion.

## Found and fixed earlier

- Review stopped after question 1: the template loads f1's old skills file. The page loads f1's current one.
- Labels hidden or cramped, and arrowheads missing, on the built page at 390.
- No failure in f2 was fixed by merging lane/p2a; all were f2's own.

## Kit change requests

- **f2-KCR-1** `practice.js`, METHOD: lines for differentiating and integrating. **Answered** in the conductor's `013149d`, not on main yet. `f2.derive` now carries `method` and `methodMiss`; until that lands, the page shows the shared "solve" line.
- **f2-KCR-2** `docs/lessons/check.mjs`: fail when a unit page's PRE or SKILLS names a skill that its scripts don't load.
- **f2-KCR-3** `tools/pages.json`: register the f2 unit page (conductor).
- **f2-KCR-4** `player.js`: a board that can change once the step's question is answered.
- **f2-KCR-5** `skills-runtime.js`: `clash()` skips a trap that equals the answer exactly, and `wrap()` then drops it, so the slip is marked right. **Answered** in `6291c2d` (player/judging): the shared runtime redraws. f2 keeps its own check, which is stricter (twice the tolerance).
- **f2-KCR-6** `player.js`, `LP.formulaHelp`: build the keys from the question's variables, with + and − (same as c2-KCR-2). **Answered** in `6291c2d`: the shared player builds the keys, and f2's `formula.js` is gone. `test/keys.mjs` now tests the shared keys. There is no ³ key; `^` and a typed 3 works.

New after tester round 1. Each was checked to come from the kit, not from f2:

- **f2-KCR-7** `player.js`, trap matching: a trap's window is the answer's tolerance, so a tiny slip beside a large answer catches 0 to 10 (#5). **Answered** in `013149d`, not on main yet.
- **f2-KCR-8** `practice.js`: "first step shown" stands over a formula problem that shows no step (#16).
- **f2-KCR-9** `unit.js`: a level-1 heading for each part, and headings for each skill and question (#22).
- **f2-KCR-10** `player.js`, `LP.read`: an answer 1,000 times too small and typed with a point ("1.021") should say that a point is a decimal point (#31).
- **f2-KCR-11** `unit.css`: captions on a phone are cut to three lines (#45, #65).
- **f2-KCR-12** `unit.css`, the pinned prediction row: it covers the end of the task text before it has been read (#47).
- **f2-KCR-13** `practice.js`: the note under the box ("Give 3 significant figures; keep full precision") and the problem's "Keep at least 4 figures" say the same thing in two ways (#49).
- **f2-KCR-14** `unit.css`: at 640 × 400 the two panes stay side by side (#52).
- **f2-KCR-15** `unit.js`: a pause control for a looping opening picture (#53).
- **f2-KCR-16** `player.js`: a formula question in the Watch names its box only "Your formula"; let the step give a label such as "dm/dt =" (#54).
- **f2-KCR-17** `player.js`: Tab never reaches the step dots (#55).
- **f2-KCR-18** `unit.css`: the tab numbers have a contrast of 4.25 : 1 in the light theme (#57).
- **f2-KCR-19** f1's `skills.js`: explain "dripsticks" (#62).
- **f2-KCR-20** `unit.js`, `fitSheet`: on a phone the full-height sheet covers a problem's own picture when its labels are too tight for the small strip. A graph that must be read is then out of sight. f2 shows its graph in the problem whenever the sheet covers the stage, by one rule in `index.html`; other units with a graph need the same.
- **f2-KCR-21** `unit.js`, the Do's submit handler: it brings the task's first `.fb` into view, not the one that belongs to the form. f2 takes `fb` off its hand steps' messages before the slider opens.
- **f2-KCR-22** `docs/lessons/check-m1c.mjs`, M1C-05: two problems whose words are the same but whose graphs differ count as one. f2's graph problems now also give a fuel density in words, so they pass; a graph's readings belong in that key.

New after tester round 2. Each was checked to come from the kit or from f1, not from f2:

- **f2-KCR-23** `player.js`, formula reader: ² is read as a power, ³ is not. A learner who types or pastes kt³/3 is refused. f2 says to type t^3.
- **f2-KCR-24** `practice.js`: a worked example for a formula type met after the first problem (#46). Today it gets its method line and its first step.
- **f2-KCR-25** `player.js` and `practice.js`, focus: on the Watch's end screen it can land below the window (#27); after a "Close" note it leaves the answer box (#28).
- **f2-KCR-26** `practice.js`: the circles stay empty through all the guided problems (#15, #70).
- **f2-KCR-27** `practice.js`: "Next: problems on your own" can be followed by a new guided type (#56).
- **f2-KCR-28** `practice.js`: say that a mastered skill is a good place to stop (#52).
- **f2-KCR-29** `player.js`, SPEAK: spoken forms for dm/dt, Δ, ∫, powers and products of letters, also in "Explain again" (#39).
- **f2-KCR-30** `player.css`: words on the board are 12 px (#61).
- **f2-KCR-31** `player.css`: "Explained again" in the transcript has a contrast of about 4.3 : 1 in the light theme (#63).
- **f2-KCR-32** `player.js`: step buttons are named by chapter; let a step give its own title (#62).
- **f2-KCR-33** f1's `skills.js`, tip speed with N1: the sentence rounds to 3 figures (101 %), the list does not (101.2 %) (#72).
- **f2-KCR-34** `unit.js`: on a phone the unit's blurb fills the space that the caption needs (#22).
- **f2-KCR-35** `player.js`, `calcPanel`: a value's button shows at most 3 decimals, so 0.6153 kg/s reads "0.615" although 0.6153 is inserted. Use the value's own text when a unit gives one (f2 already passes it as the fourth item).
- **f2-KCR-36** (done, agreed by the conductor) `docs/lessons/review/index.html`: f2 adds its own Practise link there, beside its skills file. `kit/course/test.js` asks for it once f2 is in UNITS.

Still open from round 1: f2-KCR-9 (#31), f2-KCR-11 (#13, #22, #44, #48), f2-KCR-13 (#66), f2-KCR-15 (#33). Answered on main `32d15f9`: f2-KCR-1, 5, 6 and 7.

## After tester round 1: decisions

- **Time.** 44 problems is a count: `test/ladder.mjs` plays a learner who gets each one right first time (44 or 45). The time is an estimate, not a measurement: 1.5 to 2.5 minutes a problem gives 66 to 110 minutes. Slips add problems. The page says "about 1 to 2 hours".
- **Which types went:** `f2.rate` metal temperature and climb (the same step as fuel and oil), `f2.slope` turns and runway, `f2.area` braking. Each skill keeps one type that differs in kind.
- **The graph uses `skill.pic`, not `skill.stage`.** The rule for `stage` is "never a value the learner must find", and the review page has no stage. `pic` is drawn inside the problem, as in c2. Its text alternative gives each point to read with its two values and units, and says which points the tangent goes through, not the slope or the area (team-lead agreed, 2026-12-23).
- **Tolerance for a graph: 6 %.** The points to read stand on grid crossings. Any one reading, height or time, a fifth of a square off still passes. Every named slip is at least 12 % away in every draw. Reading two points on the curve instead of the tangent has its own message, and never passes, even with a reading a fifth of a square off. There is no minutes slip: every time axis is in seconds.
- **One graph on the screen.** On the stage where there is room; in the problem when a phone's full sheet or open keyboard covers the stage. `test/graph.mjs` checks it, and that graph and answer box fit together at 390 × 844, also with a 336 px keyboard open.
- **The graphs count litres,** as a fuel meter does, and each problem gives the fuel's density.
- **#36, a second typed formula in step 13: kept.** The exit level is L2 with letters, and choices would let the learner pick by shape. The question now has its own flow, so it is no repeat.
- **#58, the "Why?" question: kept.** The number it asks for, kg per km home, is now the third hand step.
- **#59, computing an average in step 6: not added.** The Watch is at its limit (599 of 600 words, 4 minutes), and step 4 already asks for a rate from two readings.
- **#50:** 214.6 is accepted because it is the exact time; the note says why the answer is 214.

## Tester round 2: what happened, and decisions

- **The testers' page was not a clean commit.** It was built from my uncommitted graph edits (tolerance 6 %, new grids), not from `72363e3`. I also worked during the round, while "hands off" was in force: the message was waiting unread. Those edits are kept, in `5c3249d`. From now on everything is committed before a "ready" report.
- **Step numbers.** The Watch has 18 steps: step 8 was split, so old steps 9 to 17 are now 10 to 18. The notes on tester round 1 keep the old numbers.
- **The Do's fuel counter** is set to zero at minute 30. The total since take-off would let a learner work back to the climb burn and skip the area.
- **Four figures in the Do.** Three figures all the way give 215; four give 214.6. The task says to keep at least 4, and 215 has its own message.
- **Not changed, with reasons:** #11 (a way to skip the algebra), #35 in part, #43. See the outcomes in `panel.md`.

## Second referee, on `4cae913`: 33 rows, 32 pass, 1 fail

No hand step, given or answer in the Do changed after `4cae913`.

1. **The failed sentence is gone.** An entry from 214 up to 215 is still accepted, but 214.9 is no longer called right: the reply gives the limit, about 214.6 min, and says that a later turn lands under the reserve.
2. **Climb graphs** no longer draw a flow that falls to less than a third. In 4,000 draws the largest fall is 2.9 times. The way an answer is worked out is the same; steep graphs no longer come up. `test/skills.mjs` checks the limit and the slip distances.
3. **The turn's cost** now stands in the worked solution: about 74 kg, so minute 213 when it is counted. The simplifications give 213 too.
4. **"The turn must come earlier"** now gives this flight's reason: at minute 240 the way home takes 10,698 kg and 10,103 kg is left.
5. **Rings near the curve: drawing kept.** In 5,000 graphs the curve never touches both rings: one always stands clear on the dashed line alone. The curve is solid and bent. A reading at the middle of a ring gives the right slope, and one from the curve itself has its own message.
6. **The live model's three masses** now add up to 20,200 kg as printed: the way home is shown as the remainder, at most 1 kg from its own rounding. `test/unit-page.mjs` checks every minute.
7. **The calculator button** shows 0.615 and inserts 0.6153: f2-KCR-35.

## Design, wording and second referee review: one batch of fixes

Reports: design and wording on `9f44036c` and `98c4f76a`, referee 27 rows, 27 pass. Everything that is this lesson's own is fixed.

- **Opening picture redrawn** as real gauges: metal rims, glass, a lit needle with its shadow, fuel in a glass pipe, one light from the upper left. Same composition, same words, same six loops. The aircraft is the same drawing, painted. The gauges in later steps keep the simple line style.
- **The Do's picture** writes "cruise: 0.6153" and draws the flat line once hand step 2 is solved, not before.
- **The slider's minute** reads "239 min · 3:59", so it stays on one line and the slider no longer moves under the finger. `test/unit-page.mjs` checks every minute.
- **Formulas in words** on the board use the board's own letters; units stand upright. The larger letters need shorter lines on a phone: step 12 reads "fuel = area under the line", step 15 "between = later − earlier". The voice and the questions say both in full.
- **The Do's last reply**, to a wrong reason, now scrolls into view: on a phone it stood below the screen. `test/stage.mjs` checks it on the built page at 390 by 664.
- **Step 4** writes 2.576 kg/s on the line once it is answered.
- **Wording:** all 18 rows. "Set aside" is gone: it now says "start". The skill's name is "Differentiate and integrate formulas"; its id is the same.
- **One spoken line cut:** step 13's "Its sign is a stretched S, for sum." The new sentence about the slices' height is longer, and the Watch is at its limit. "Explain again" and the symbols list both still say it.
- **0.0009166 is on purpose.** Step 10 prints 2c worked out from the c on the screen, 0.0004583, so that a learner who doubles it gets the same number. The unrounded 2c is 0.00091667.
- **Practise, skill 4:** a printed subtraction that ends exactly on a half is drawn again (13 of 20,000 draws before).
- **Left for the shared player:** labels that touch in answered question pictures on short phones (shared list, row 92). `picNarrow` drawings only if they still touch after that.

## Colours, missions and a shorter Practise (27 December 2026)

- **Two colours, one idea.** An amount of fuel is gold, a flow is green-blue: in every Watch picture, in Practise's graphs and in the Do. The words and shapes still say it without colour.
- **Eight missions.** Each builds a part of ESN 011's fuel system. The Watch builds the tank, the six skills build the gauge, flow meter, line, valve, pump and fuel control, and the Do builds the nozzles. With all eight the engine runs. It is a drawing of the parts, not to scale. A mission is read from the learner's record as it was: nothing new is stored.
- **Three right answers finish a skill's mission,** of three types, easy to harder. A miss costs nothing, and an opened solution does not count. Finished is not mastered: the full practice is behind "Practise more until it sticks", unchanged.
- **The order of types** starts with one the Watch has not just done. It stands with its reasons at the end of `fun/missions.js`.
- **On the source page** (`index.html` opened as a file) there are no missions: Practise is the full practice there.
- **Tests:** `test/missions.mjs` and `test/short.mjs`, each with planted faults, at 390 and 1280.

## The opening, 27 December 2026

`fun/open.js` (words, times, drawings, card) with the general player `kit/fun/open.js`. Facts: `brief.md`, "The opening". Test: `test/open.mjs`, on the built page at 390 and 1280, with a planted fault for each of its 12 letters.

- It lies over the unit's first part, Check, because "Start the unit" goes there.
- The browser's voice sets the pace: the picture waits for a slow sentence and goes on after a quick one. The page stops all speech when it changes parts, so a first sentence that was cut off is read again. Pause stops the voice, and Play reads that sentence from its start.
- No voice was heard by anyone: the tests use a stand-in that keeps a list. How it sounds on a real phone is not tested.
- ESN 011 in the last scene and on the card is the course's own 3D engine, the one of the knowledge tree, drawn once by `fun/engine-picture.mjs` into `fun/engine-picture.js` (WebP, under 100 kB, no ground of its own; no WebGL in the opening). An earlier flat drawing did not look like it. Run the script again when that engine changes: no test compares the two.
- The minutes on the card come from `kit/course/course.js`.
- `kit/lesson/test/stage-page.mjs` knows only f1's opening (`window.F1Open`) and stops at f2's. It needs a two-line change to know `window.JetOpen.page` too; no check gets weaker.

## The three parts together, 27 December 2026

- **Step 8 asks before it tells.** The square has grown by two strips and a corner, and the learner picks the piece that shrinks fastest, on a button below the picture. The explanation, unchanged, is the answer to that tap (`kit/fun/find.js`). Until then the board shows "?" and the picture keeps the result hidden. Why this step: the idea can be found by looking, and no tank button stands there. The board "slope at t = 3 = 2 × 3 = 6" is now a line in the picture.
- **The time: about 80 minutes,** counted the way f1's 30 was: every part once, with three right answers for each skill. A real person finished f1 inside its 30.

| Part | Counted | Minutes |
|---|---|---|
| Check | 3 questions from f1 | 4 |
| Watch | 4 min to listen, 8 questions | 15 |
| Practise | 6 skills × 3 right answers = 18 problems, about 2 min each (this log's own estimate was 1.5 to 2.5) | 36 |
| Do | a prediction, six steps by hand, the model | 25 |

- It is an estimate: nobody has been timed on f2, and 2 minutes a problem is an assumption. **Not counted:** the opening (half a minute), the tank and its leak, and practising until it sticks (at least 45 problems, about 1 to 2 hours).

## Open doubts

- The wording has passed its review (`copy.md` lists it all). The file now lists every wording: the first version missed 16 Practise texts, the given labels and the Do after its first screen. `test/copy-complete.mjs` checks it.
- The Watch is near its limit of 600 words. A new sentence means cutting one.
- The flight is a declared scenario: 20,200 kg, a straight-line climb flow, 25 m/s of wind, a 1,500 kg reserve, constant cruise flow.
- The panel should test the imagined fuel log, and whether steps 14 and 15 go too fast.
