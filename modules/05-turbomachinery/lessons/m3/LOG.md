# m3 build log

- Numbers: every ESN 011 number comes from JetRef or is declared in `calc.js` and compared with the engine model (`test/referee.mjs`). The stage count (11), mean radius (0.34 m), φ (0.55) and reaction (one half) are the lesson's design, and the page says so.
- Mach number limit: 0.90, not the brief's 0.88. With 0.88 and de Haller's 0.72, eleven stages would leave φ only 0.54 to 0.56, the last with 0.0001 to spare. With 0.90 it is 0.54 to 0.58, and ten stages still fail (they need φ 0.58, at Mach 0.908).
- `m3.limit` asks for W₂/W₁ only. The diffusion factor is not taught in the Watch, so it is not tested.
- The Do asks for 10 % more work (610 kJ/kg), because the Watch had already solved the first compressor. The hand steps check the lesson’s own design and come before the model. The stage count is chosen with buttons; only φ is typed. 54 is read as φ = 0.54, and the page says so.
- The routes test found three boxes that refused a right value: W₁ just above 1, a borderline stage pressure ratio, and the temperature ratio in `m3.poly`. The first two got a slightly wider tolerance; the third now asks for 4 decimals.
- 3-figure working: the booster problems of `m3.poly` missed in 47 % of draws, because a temperature ratio near 1.2 loses too much when it is rounded. Their tolerance is now 0.0056 × the inlet temperature (about 2.5 % of the rise; the nearest named mistake is about 11 % away). With 3-figure working a few booster problems still missed (up to 1.6 % of draws on one route, with 20,000 draws a skill), so a booster is now drawn again if a taught route would miss. Now no route misses in 1 % of draws: the worst is 0.6 % with 20,000 draws, and `test/routes.mjs` fails at 1 %. The same 20,000 draws showed a last stage of `m3.stage` that refused 4-figure working (1 in 3,979): it is drawn again too. The misses that are left get the soft "keep at least 4 figures" message.
- Opening picture: in a column up to 360 px wide a container query moves the labels farther from the casing. Before that, the player moved "turbine" 9 px above "compressor".
- Every picture has its own arrowhead id (`m3ah-1`, `m3ah-2` …, `m3ah-do`), set in `pics/common.js`.
- No m3 problem asks for several results, so no step is marked `key: true`.
- After m2's design review: in the Do, every reply is whole on the screen at 390 and 1280 px, the slider is on the screen when the model opens at 1280 × 800, and the closing explanation is read before the way back to Practise. The Do has the calculator and the scratch pad.
- GEnx-1B: "The 10-stage high pressure compressor", EASA type-certificate data sheet IM.E.102, issue 12, 25 February 2026.
- Reviews of 916ff6b (referee, copy, design). Spoken length with every number said in full: 630 words, 3.94 minutes at 160 words a minute. Whole compressors in practice do at most 650 kJ/kg, 500 in a power station. The tolerance of `m3.stage` is at least 0.0075; no named mistake falls inside it on raw draws.
- The Mach number at the blade tips, about 1.1, is an estimate: `tipMach` in `calc.js` assumes that swirl × radius is the same at every radius.
- The phone gives a Watch picture 358 px by 141 to 187 px, so the pictures of steps 3, 4, 5, 6, 10, 12 and 14 are wide (about 2.2 to 1).
- Step 10 shows the turbine's loading as 1.47, while the voice says "about 1.5": 1.5 is also the rounded answer of the next question.
- Design round 2: `m3.count` has its own sketch (`P.many`), because the opening picture's "11 stages" was the answer in 12.9 % of its problems. The sketch says "one stage", not ψU²: on the learner's own problems the relation is only in the hints. In `m3.height`, 11 mm is the answer in 0.9 % of problems; it is a length beside a stage count, so the opening picture stays there. No other skill's answer equals a number in its picture.
- Watch step 4 had 102 words, several ideas and no question. It is now two steps: de Haller's rule, with its own picture (`P.rule`), and the two speeds, with a question. The question uses a loading of 0.5 (`A.TRY`), because this lesson's own 0.37 gives 0.72, the limit the step before has just named. The Watch has 15 steps and one number question more.
- Tester round 1 (Sonnet): 0 Blocker, 11 High, 31 Medium, 20 Low. What became of each finding stands in bold in `panel.md`. The picture of step 12 now shows the real rises, 50 K in the first stage and 45 K in the last (`stages[i].dT`): the rule with cool air's cp gives 50 K for both. The pressure ratios stay as they were, because the referee compares them with the model's real cp and they agree within 0.2 %.
- Tester round 2 (Opus): 0 Blocker, 8 High, 32 Medium, 18 Low. What became of each finding stands in bold in `panel.md`.
- Changed after round 2, so no tester has seen it:
  - The Watch has 16 steps. The two speeds are two questions: step 5 asks for W₁/U, step 6 for W₂/W₁. Notes above that name step 5 or a later step use the old numbers (now one higher).
  - Step 10 asks for the stage count with the choices 10, 11 and 12. The player calls a typed 10 "close" when the answer is 11 (m3-KCR-13).
  - `m3.count` is judged as a whole number. `m3.height` names both slips that give 1,000 times too much. A root that covers only the top of a fraction gets a free bracket note.
  - Do: too few stages gets the limit that fails at the typed φ, no longer φ 0.58; the closing question asks why. The assumptions are folded; the φ buttons read 0.05 and 0.01.
  - Step 13: a note under the bars. "Explain again" of steps 4 and 11: the check is for mid-blade; the turbine's larger radius.
  - The exit level no longer names the first and last stage's pressure ratios: the design task does not ask for them. The symbols list says that unit m4 is about stall and surge.

## An opening, missions, a shorter Practise and 3D (28 December 2026)

- **Built:** `fun/open.js` (seven sentences, about 32 s), `fun/missions.js`, `fun/stack3d.js`, `fun/engine-picture.js` (made by `fun/engine-picture.mjs`, 46 kB), `fun/quiet.js`, `fun/m1-check.js`. What each says and shows, and the sources: `brief.md`.
- **Unchanged:** every step, question, skill, type of problem, control and the Do. `skills.js` has one changed line (`pv`): a running mission says which type comes next.
- **Changed words:** step 3 has a question before its explanation. Step 2's reply tells the end of the opening's story. A few captions are shorter or livelier, so that they can be spoken.
- **Failed first:** the 3D button did not come after step 3's answer, because the picture is not drawn again there. The stack opened with the passage's camera; the test found it. The stack said "about 18 times" with eleven stages of 51 kJ, where the lesson says 17: at step 13 each stage now does the lesson's own 50.4 kJ.
- **Replies on a small phone:** some ended below the screen (step 2 by up to 164 px). The replies of steps 2, 3 and 6 are shorter; step 2's end of the 1938 story also stands in step 3's "explain again". After a missed guess in step 2 the reply is whole, and Continue follows below it, as the kit does for every long reply. For a reply to an answer that is not right yet, and for the Do's saved prediction and last question, the sheet rises, as it does for the calculator (`fun/rise.js`). It first rose for answered questions too; the shared test `visible.mjs` refused that, because it hid the picture. The Do's notes on blade tips and real engines stand folded under the way back.
- **Found by the opening's test:** in the picture of the better machine the blades stood still, because the state "broken" still held there. The pieces that fly out turned about the picture's corner, not about themselves. Two labels were 13 px at 360x640; now they are over 14.
- **Found by the review:** step 2's reply dated the wreck to 1938. The compressor was designed in 1938 and tested later, and the reports give the wreck no date, so the reply now says "The wrecked blades" ("In that machine" stood under ESN 011’s own compressor and read as if its blades had broken). And no test saw the blades break too early (0.4 s instead of 3.5 s, while the voice still says that the first tests go well): `open.mjs` now compares that moment with where its words stand in the sentence, with this fault planted.
- **Not tested:** Safari, a real phone, the frame time of the 3D on a phone. Nobody has heard the captions spoken.

### The time: about 65 minutes

Counted the way f2's and f3's were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 3 questions | 5 |
| Watch | 4 min to listen, 8 questions | 15 |
| Practise | 6 skills × 3 right answers = 18 problems, about 2 min each | 35 |
| Do | a prediction, the steps by hand, the answer | 12 |

- It is an estimate: nobody has been timed on m3, and 2 minutes a problem is an assumption. **Not counted:** the opening, the 3D parts, and practising until it sticks.

## The recorded voice (sample/m3-voice, 28 December 2026)

- Hope speaks the opening (30.4 s) and the 16 Watch lines (221 s): 22 kbps, 906 kB, page 1.90 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- No caption changed: they already were the recorded words. The opening's times and moves are now the recording's, so a visitor without sound sees it at the same pace.
- Replies, hints and "Explain again" are text only; step 3's prompt has its clip of silence. Without the two files the lesson is whole, with the browser's voice.
- **`test/open.mjs`:** each of the nine picture moves is held against its own word and the time the recording says it, and the page's recording against the table; three new planted faults. Letter `s` now holds the frame back 400 ms: with 40 ms its planted fault could be missed on a busy computer.
- **`test/phones.mjs`:** both wrong choices in one visit, in both orders, at 375x667 too, with a planted fault. It found one: in step 3, after choice 3 and then 1, Continue lay just under the screen at 375x667 and 360x640. The reply to choice 1 is a sentence shorter; the explanation after it says the same ("More room, so the air slows down").
