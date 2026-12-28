# t2 · time log

| Step | Start | End | Notes |
|---|---|---|---|
| Brief and skeleton | 13:19 | not recorded | Reading began before 13:19. Physics checked against the engine model before any copy was written. |
| Build: calc, 6 skills, 14 steps, 14 pictures, unit page with its own design-task flow | not recorded | 13:52 | One session with the brief; the split was not timed. |
| Unit checks and frame review | 13:52 | 13:54 | Fixed after looking at the frames: arrowhead over the hatched stream, a dot outside its band, the step 11 equation at the screen edge, the closing picture's small text. |
| #67 picture rules, checked on the built page | 14:10 or later | 14:31 | The built page showed faults the authored page hid: a "?" left after the guess, parts missing after an early answer, labels inside shapes, label sizes changing between steps. New test/stage.mjs holds the four rules. |
| Referee’s ten findings, moving opening picture, merge of lane/p2a | not recorded | 15:26 | Sources read before citing: EnBW (46 %), the Çengel contents list; two unsupported claims removed. New test/hand.mjs and test/loop.mjs. |
| Panel round 1: fixes, rounding rule, generator redraws | not recorded | not recorded | 66 findings, statuses in panel.md. New test/routes.mjs: every correct route in every box, and the generator’s raw output. |
| Formula keys, 3-figure rule, shared findings checked on the built page | not recorded | not recorded | formula.js, our own keypad, was removed when the shared player brought its own. test/keys.mjs now checks the shared keys on our questions. |
| Script cut from 599 to 545 spoken words | not recorded | not recorded | The lead estimates the recorded voice at about 138 words a minute, so just under 4 minutes. Not measured for this unit. |
| Panel round 2: step 10 split in two, model first in the Do, 2-figure answers | not recorded | not recorded | 77 findings, statuses in panel.md. 545 spoken words at most. Constant cp makes the perfect exit temperature up to about 1.5 % too high (largest 1.44 %), by the course’s own model, knowledge-tree/src/physics-model.js (phi, TofPhi): test/cp.mjs. |
| Exam depth, optional: t2.exam, the T-s diagram, isentropic efficiency | not recorded | not recorded | Three chained tests. The constant-cp errors in the sense lines come from the same model (phi, h, TofPhi), for air, and for burnt gas with 1.56 to 2.5 kg of fuel in 100 kg of air in the turbine: test/cp.mjs. The first turbine range, 1,120 to 1,240 K, did not suit cp = 1,148 J/(kg·K) (entropy made up to 58 % off), so the inlet is now 900 to 970 K. After the referee’s report: the fan’s inlet follows from Mach 0.78 to 0.86, its efficiency is 80 to 90 %, and the boxes accept at most 2 % (efficiency) and 3 % (entropy, lost work). With 3 figures on the way, 33 to 64 % of the correct chains pass, by both ways to Δs, and the rest are told to keep 4 figures or get a free note. |

Referee L5 (ΔT ÷ mean temperature accepted in place of ln in many t2.ds problems) stays as it is, as the lead ruled: it is a close approximation, not a wrong idea, and the first step’s 0.2 % tolerance checks the logarithm itself.

Practice time (60 to 90 min) and the first sitting (about 15 min) are estimates. Nobody has timed them.

## Where each practised method is taught (16:05 rule: never test what Watch hasn't taught)

"Intro" is the text above the skill's worked example, the first thing a learner meets in that skill.

| Method | Used in | Taught on screen in |
|---|---|---|
| Δs = cp ln(T₂/T₁) − R ln(p₂/p₁) | t2.ds: both compressors, turbine | Watch step 11, with a worked line, then step 12 |
| Constant temperature: only R ln(p₁/p₂) | t2.ds valve, t2.lost valve | t2.ds intro |
| Constant pressure: only cp ln(T₂/T₁) | t2.ds cooler, t2.lost mixing, t2.derive | t2.ds and t2.lost intros |
| T₂ = T₁ × (p₂/p₁)^(R/cp) | t2.perfect (all), t2.derive | Watch step 13, on the board and in the answer; the recap |
| The same, for a gas that expands | t2.perfect turbine, nozzle | t2.perfect intro |
| Entropy made = Q/Tc − Q/Th | t2.heat (all), t2.lost exchanger, t2.derive | Watch step 4 |
| Most work 1 − Tc/Th; least heat Tc/Th | t2.ceiling (all), t2.derive | Watch steps 7 and 8 |
| Is a claim above the ceiling? | t2.ceiling claim | Watch steps 7 and 9 |
| Isentropic efficiency, compressor and turbine | t2.exam (optional) | the exam depth part, before its first problem, and the t2.exam intro |
| Lost work = T₀ × entropy made | t2.lost (all), t2.derive | Watch step 14 |
| Mixing: gain of the cold kilogram − loss of the hot one | t2.lost mixing, t2.derive | t2.lost intro (the adding-up is Watch step 4); the t2.derive problem states both terms |
| Log rules: ln 1, turning over, power, undoing | t2.derive | Power and undoing: t2.derive intro, the power rule also in Watch step 13. ln 1 = 0: t2.ds intro. Turning over: never needed (both forms are accepted); shown in the hint |
| Heat caught = cp × (T exhaust − Tb) | Do | The Do's own brief; unit t1 |
| Share of that heat kept, 1 − T₀/Tb | Do | Watch step 7 |

Simplified: the nozzle problem asked for a "static temperature", a word this unit never teaches; it now asks for the temperature.

The gate results are in the report to the lead, not here.

Tolerances: each one above 1 % was compared with the worst right answer from 3-figure working (~/jet/swarm/track-b/t2-tolerance.mjs). The casing problem (t2.heat:1) was wider than it needed and is now 1 %. The others stay, up to about 6 % on some final answers: they follow from the rule that 3-figure working passes. The referee found no named slip accepted inside them.

Round 3 (FAIL, 5 High): the fixes and the reasons are in panel.md, “Status of round 3’s findings”. Two choices worth knowing: no problem is drawn whose 3-figure answer ends in a zero after the decimal point (0.910), and the exam problems now draw the efficiency to 0.1 %, because whole percents always ended that way (85.0).

Merged main 32d15f9 (the player update). Changed for it:
- The opening picture's labels stand clear of the engine, and the tea film's rewind mark is drawn, because ◀ is not in the page's fonts.
- "That used air's cp and R" is marked { diff: true }: worked with 3 figures it is named in 60 % of 4,000 problems with the mark and in 31 % without. It is a small difference of two large numbers. It needs a line in DIFFS (kit/lesson/test/slips.mjs).
- test/exam-stage-allow.json: 21 names, those that a fresh run asks for.
- Not used: `method` for skill 6. The built-in line fits, and it would be new wording.
- Steps 1, 2, 3, 4, 10, 11 and 14 have a phone drawing (picNarrow). At 360 x 640 with captions a picture gets 73 to 113 px of height, and the labels, kept at 14 px, lay on the shapes. No shared check catches a label on a shape that is not tagged.
- Steps 1 and 2 share one phone picture with two arrangements (tall: the home's; short: labels above the streams). CSS picks one by the window's height, so a turned phone changes at once; choosing it in JavaScript kept the old one until the next step (layout L9).

## Last referee and copy review (on 003ed50)

- Referee: 1 High, 1 Medium, 6 Low. Copy review: 1 High, 16 Medium, 18 Low. All fixed, except referee L2 (the owner's approved sentence) and copy row 16 (t1 has the same sentence: the owner decides for both). The 8 "Lines for the owner" are unchanged.
- test/traps.mjs now checks every "A to B" range in a sense line, also per kilogram, per pair of kilograms and as a share of the heat. The old texts fail it: mixing 7 to 47 kJ (real 8 to 109) and valve 48 to 122 kJ (real 47 to 120). A range that nothing can work out is a failure.
- Spoken words: 550. At about 138 words a minute that is just under 4 minutes; estimated, not measured. The review's longer spoken lines were shortened, and words were cut in steps 3, 7, 8, 9, 11, 12 and 15 to make room.
- copy.md now also lists the progress, review and finished states of the unit page, the names a screen reader reads, and every picture description.

## Design review 1 (on 7b87d58), all 15 rows
- Opening picture (7): ESN 011 cut open (the kit's engine, as in c1 and m1), its fuel, thrust and warm air as streams, to scale where they meet the engine. The first draft drew the thrust leaving at the back; now its arrow pushes the engine forward from the mount, as c1 teaches, and the fuel falls through a funnel into the burner (v2's soft stream looked like smoke). The 17 MW stays visible to the edge of the stage. Phones: two drawings, one for a short stage and one with the home's arrangement for a taller one; lesson.js picks one when it draws the step.
- Each answer stands once on the stage: on the board in steps 7, 8 and 12, in the picture in step 13 (1, 10, 12). Step 13 draws how far each fan warms the air, to one scale, with a level line and the extra hatched (8). Its power is a real superscript (13).
- Do: the hand steps draw the boiler they ask about, with its numbers hidden (2); a short verdict beside the temperature (3); the prediction is outlined and labelled "yours" (4); 12 px between the buttons (14); padding inside the focus rings (15).
- Loops: the dots of step 6 cross their whole band, fade at both ends and never stop (5); the cups of step 3 fade out and in at the restart (6). Practise machines have a shaft with a work arrow, the nozzle has none (9). Step 9's leader line is shorter (11).
- Tests changed with the drawings. stage.mjs now gives a wrong answer first in steps 7, 8, 12 and 13, and asks for the answer exactly once (before: on the board and in the picture). cues.mjs reads the hidden answer from the board. loop.mjs measures all three widths at the engine (before: two), that every drop stays in its stream through its whole loop, that each loop starts and ends at nothing, that the thrust points forward clear of the inlet, and that no label lies on a stream. It also checks that the 17 MW is still visible at the edge, and looks at 360x640 too. Planted faults: all caught. referee.mjs checks the new sentence "About a sixth of the 17 MW leaves in the fan's air": 2.94 MW in the course model, and 14.01 MW in the core's air; together 16.95 of the 17.02 MW. Since 23 Dec it also closes the rest: shaft friction 0.141, unburnt fuel 0.027, less 0.085 (the heating value is defined at 298.15 K, the outside air is at 218.8 K) and 0.017 (the fuel's own motion) make 17.013 MW, within 0.1 % of the unit and 0.01 % of the model. Planted faults: each small item left out or with the wrong sign is caught.
- copy.md: only the lines that changed. Its practice problems are examples of random draws, so they were not drawn again.
- Fan blades missing for a frame (23 Dec): a real fault, not the capture fault I first reported. My 1,160 busy and 960 quiet photos had 1 bad frame, but a screenshot hits it rarely: in the browser's own frames the fan was missing in 30 of 1,540 (t2) and 21 of 1,005 (m1), always at the point of the loop where one blade passes through scaleY(0) (the lead's count, ~/jet/swarm/track-b/fan-flicker/README.md). Repaired in the kit (bef615d, #86).

## Merged main f8a1f0a (PR #87), 2026-12-23
- No conflicts. The new Watch layout gives a step without a question more room on a small upright phone (`.u-lean`). Step 1 still took the low arrangement there, a thin strip in 280 to 420 px. It takes the taller one now; step 2 (a question) and a phone on its side keep the low one. `test/stage.mjs` point 5 checks it at five sizes; on the version before, four of them failed.
- Full run on 229413f: the shared layout check found two faults of t2's own. (1) On short phones the answer box of steps 7, 8 and 12 was under the fold: the small print ("Here for the story?", "Keep 4 figures") now stands below the box, over the tools, at every size (`pics/common.js`). No sentence is lost; step 12's box says "3 figures" (new, for the wording page). The question's heading is now the question alone. (2) "thrust power" stood nearer to the fuel than to its arrow in side columns: the engine is further right in a slightly wider picture (466 units, was 420), the arrow a little higher; the phone arrangement had the same fault, which the shared check does not visit, and got the same change. `test/unit-page.mjs` finds the story link in its new place.
- Not t2's: `doors.mjs` fills a final box that a multi-step problem removes after a miss; `exam-stage.mjs`'s wrong value is the right final answer in 1.1 % of t2.lost:3 draws. Both sent to the keeper.

## Design review 2 (on f5e42b2b), all 5 rows, 2026-12-23

1. Do: the line under the picture follows the slider at once. While the slider has the focus it is not announced: the slider says its own value.
2. Do: the slider card uses the four-column grid at every width.
3. Step 13 on phones: a drawing of its own (`P.perfectNarrow`), the two columns lying down, each name beside its bar.
4. Do, passed: "passed" first (it takes the focus), then the reason, then the buttons that leave.
5. Do: the verdict line fits one line at 360 px. Its words are unchanged; the letters and spaces stand slightly closer.

`test/stage.mjs` checks 1 to 4, and 5 at 390 and 1280; on the page before these fixes it fails 7 times.

## Opening, missions, 3D and an honest time, 28 December 2026

- **The time: about 60 minutes,** counted the way f1's, f2's and t1's were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 2 questions from f1 and t1 | 4 |
| Watch | 4 min to listen, 7 questions | 13 |
| Practise | 6 skills x 3 right answers = 18 problems, about 2 min each | 36 |
| Do | a prediction, one boiler by hand, the model | 8 |

- The sum is 61; the page says "about 60". It is an estimate: nobody has been timed on t2, and 2 minutes a problem is an assumption. The page said 90 before, for mastering all six skills. **Not counted:** the opening (half a minute), the 3D engine, and practising until it sticks (at least 49 problems: a scripted learner who gets each one right needed 49 in six runs of six).
- **Repaired on the way:** the Watch asked nothing before it told the answer of step 3; the picture of step 3 told a screen reader the end before the question. In step 14 "the entropy made by the outside temperature" could be heard as if the temperature made it.
- **A fault of this work, found by test/short.mjs:** a sentence taken out of Practise was still looked up by the page's script, and Practise stopped. No photo had shown it.
- **Voice:** t2 has no recording. The page is ready for one (fun/quiet.js, fun/open-voice.js); the browser's voice reads meanwhile.
- **Tests changed because step 3 asks:** cues, keys, home and stage answer step 3 first, then check everything they checked before; none asks for less.
- **Repaired after the first runs at 1280 and a full run of the opening:** the longer second sentence of the opening lay on the bright water of the mine on phones (contrast 3.5); the water now fades out above the words. On a phone on its side the sunset behind the first sentence is darker. test/missions.mjs asked for a problem picture beside t2.derive, which never has one; it now checks all six skills, both ways, with a planted fault.
- **A test that failed on a busy computer:** in test/open.mjs the stand-in voice counted a sentence from the request, not from its start. The start comes about 0.3 s later while the page opens; over 0.37 s the page takes the sentence for cut off and reads it once more, as it should. The stand-in now counts from the start. The check is the same.
- **Replies that ended below the screen on small phones** (steps 2 and 7, old): shorter. What step 7 lost stands in its “Explain again”. test/replies.mjs checks every choice, every named slip and the right answer of all seven questions on three phones, with planted faults.
- **Found by the shared design check:** after the right tap in step 3 the picture showed no answer until the fourth sentence. “energy: ✓” now stands under both films at once; “real” and “never” still wait for their sentence.
- **The 3D button lay on the chapter's name on small phones** (step 9 at 360, both at 320). Shorter names: “Keep it all?” and “Hot and cold”. test/keep3d.mjs now looks at 320 and 360 too.
- **The Do on small phones (older than this work):** the reason after a wrong choice in the last question stood 12 to 181 px below the screen, and “Prediction saved” and the first “Right” were cut at the top. The page now brings each of them up. “Only here for the story?” moved from the prediction's reply to the calculations it speaks of, so that reply and slider fit together at 360x640. test/replies.mjs walks the Do in both orders and measures every reply and the box with the focus, with three planted faults.
- **A planted fault that could escape by chance** in test/short.mjs is now a certain one; the check is unchanged. test/keep3d.mjs looks at 375 too.
- **test/unit-page.mjs** read the boiler from the first paragraph above the calculations; “Only here for the story?” stands there now. It takes the paragraph that names the boiler; what it checks is unchanged.
- **A planted fault in test/open.mjs that a busy computer could hide** (Play after Pause): each frame now says it began 400 ms ago, not 40. The check is unchanged and has more to withstand.
- **Two wrong taps in one visit** (steps 5 and 13, older than this work): the second reply holds the reason and the whole explanation, and ended 8 to 70 px below the screen on three phones. Both are shorter now; “tea, coolers, engines, you” (step 5) and “no entropy made, and no heat crossing” (step 13) stand in “Explain again”. The earlier line here, that test/replies.mjs checks every choice, was true only for a first tap: it loaded the page again before each. It now also taps both wrong choices in one visit, in both orders; on the old words it fails 12 times.
- **test/open.mjs** also checks that a move in the opening never comes before its word can be read, with the ship moved from 2 s to 0.1 s as the planted fault. Three later vehicles, the rising weight, the thin book and the gas run through their whole sentence and are not in that check.
- **3D, step 6:** before the first turn the word “work” lay on the wheel's rim; it stays above it. Seen in pictures at 390, 360 and 1280, no test.

## The recorded voice (sample/t2-voice, 28 December 2026)

- Hope speaks the opening (34.4 s) and the 15 Watch lines (220 s): 22 kbps, 911 kB, page 1.92 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- Captions follow the recording, with figures and short forms on the screen. Step 11's third sentence starts with "Ln": the player finds a new sentence by its capital letter. No reply, hint or "Explain again" changed.
- The opening's times and moves are the recording's, so a visitor without sound sees it at the same pace. Each move comes at its word. Two words were chosen again: the weight rises at "work", not at the first word, so that it is seen to start; the last question mark comes at "our own engine", because at "go" it would stand for 0.4 s.
- Step 1's caption says "megawatts" once and then "MW", as the picture does. With the word three times it took a third line at 1280 px, and the picture above it shrank: `test/stage.mjs` saw it.
- Step 13 now names all three choices: "cooler, hotter, or just as warm".
- **test/open.mjs, two checks changed because there is a recording:** a move was held against a guess of when a quick reader gets to its word (17.5 letters a second), for seven moves. It is now held against the moment the word is spoken, for all thirteen; the ship moved to 0.1 s is still the planted fault. The length was "28 to 34 s, planned about 30"; it is now the recording's 34.4 s, and never more than 36; an end at 36.5 s is a new planted fault.
