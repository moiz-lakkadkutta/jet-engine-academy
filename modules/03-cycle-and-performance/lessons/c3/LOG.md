# c3 lane log

| Step | Time | Result |
|---|---|---|
| Reading list, physics check against the engine model | not timed | effective bypass speed worked out from the net thrust; balance matches the model within 0.1 % |
| calc.js, pictures, lesson, skills, design task, page, first run of the tests | 18 min | check.mjs 0 failed; 4 rounding cases and wide phone boards found |
| Fixes from the frames and tests | 6 min | boards shortened, Practise figure made visible, the guess's picture now resolves |
| Gates, copy table, built page | about 35 min, mostly waiting for a browser slot | one glyph outside the embedded fonts and unreadable Practise labels in light mode found and fixed; all gates pass |
| Marking fix, hidden answers, player merges (65daa5c, 5815e72), phone pictures | about 80 min, mostly waiting | free notes lost 6,664 → 0; hidden answers out of Chrome's accessibility tree; phone versions of 4 pictures |
| Last guided box (44297c6 failed the lessons gate, 3 variants) | about 25 min | c3 subtracts two rounded numbers there, so 3-figure slips land 2 to 4 % off; the box now has its own message. Guided-box misses not told why: 792 → 0 |
| Referee's 3 Medium and 7 Low, c4's panel points, exam depth (part 5), label check | not timed; much of it waiting for a slot | all 10 findings fixed; `c3.exam` and `c3.split` added; the last box now uses the answer's tolerance, as the page does; 2 labels hidden and 1 overlap at 640 × 400 → see `test/labels.mjs` |
| Player update (PR #79): soft keep-4 message, formula keys, opening picture by its column, own picture ids | not timed | the same 28,800 problems, with and without the message: named slips hidden by it 5,055 → 0, free notes 0 → 0; answer alone, 3-figure misses not told why 188 → 0. The message needs no placement code any more |
| Short phones (375 × 667, 360 × 640, 320 × 640), merge of main at a63d9ec, exam stage | not timed; much of it waiting for a slot | before: 118 of 156 views had a label hidden, moved or overlapping, all on the short phones → low drawings in `pics/short.js`, labels pinned |
| Panel round 1 (on c06bea2, FAIL: 0 Blocker, 6 High, 24 Medium, 33 Low) | not timed | Watch reordered to 13 steps, the size worked by hand in Do, exam depth on the home, a figure for each skill; shared findings → KCR-16 to KCR-32 |
| Panel round 2 (on 9e4b0f6, FAIL: 0 Blocker, 2 High, 28 Medium, 28 Low) | not timed; much of it waiting for a slot | Watch step 7 in numbers, then step 8 in symbols (14 steps now); a stacked fraction struck out after the answer; Do's brief, last box and last reply; subscripts; `unfinished`; shared findings → KCR-36 to KCR-45 |
| Independent review (on e70ecd25, rejected for one fault, 2 Low) | not timed | `c3.split` thrust and `c3.exam` back say why, before the numbers; the wake share says what cancels; two Do replies say ηp. No answer changed |

Decisions beyond the brief:
- The bypass jet's effective speed is derived, not declared: (net thrust + ram drag − core push) ÷ bypass flow.
- The wake (2.16 MW) and heat (14.86 MW) shown are differences of the shown figures, so the stream adds up on screen. The model's wake is 2.155 MW.
- The early turbojet is one declared jet at 600 m/s.
- The Watch's "why not a giant fan" picture shows 90 % and 95 %, not 85 %: that is the design task's answer.
- The one-jet share of ESN 011's own air (82.4 %) is given in the design brief, beside a note on the real two jets (81.5 %).
- The design task asks for the exact jet speed and air flow of 85 %, not for a limit, so a rounded 321 m/s is a right answer. The size is worked out by hand before the live fan opens. The size before rounding gets a free note, and the task takes only 311 cm. That number, and the verdict before it, are judged on the figures shown (one decimal).
- Exam depth: `c3.exam` (from the data to three efficiencies, and back from the fuel to the air flow) and `c3.split` (the bypass jet is best at ηt times the core jet's speed). The best split is checked in `test/referee.mjs` by trying every share.
- Leaving out the fuel's mass moves the exam answers by about half a percent, inside or near the tolerance, so no message names that slip.
- A problem is still drawn again where 3-figure working lands on a slip's value, or is right to 3 figures and wrong in full. That is about the numbers drawn, not about where the message goes.
- The opening picture has one low frame for every place; only its label size changes, in a column under 400 px.
- On a phone whose window is under 840 px high, every Watch picture but the last has its own low drawing; the one-jet and giant-fan steps (7 to 10 and 13) use it on every phone. A taller phone keeps the larger picture elsewhere.
- The label check also fails a label moved by more than a third of its height, and looks at Do's live model at both ends of its slider.
- Watch, after the panel: the thrust power is the learner's own number (it was told), and 9.5 MW is no longer given at the guess. The usual belief (a fast jet pushes harder) is asked before the derivation. The derivation is two small steps: what cancels, then what is left. The whole Watch has two more questions, and the narration is no longer than before.
- Step 3's slower explanation works out the effective speed from the nozzle's numbers. These are c1's declared values; the referee checks that both routes agree to 0.1 %.
- The live fan starts at the size found by hand. The last box is empty (round 2): the shared stage test needs the box there, not a number in it.
- The “6 to 10 problems” for each skill was measured on the real ladder: 6 to 8 with no mistakes, mostly 6 to 11 with one answer in five missed at first.
- No slip of c3 needs `{ diff: true }`: `slips.mjs` passes with no mark, and every slip whose tolerance is wide against it is a unit or percent slip, not a small difference.

Panel round 1, findings marked shared (the ratings in `panel.md` stay as they are; not worked round in c3):

- Shared, BRIEF.md 03:40: #1, #29, #36 (the pinned answer row hides the end of a question); #5, #6, #13, #14, #16, #35 (no Exam depth row on the home: c3's own row, the same as c4's, goes when the shared row lands); #27 in part (the progress circles stay empty during guided problems).
- Shared, in KCR.md: #8, #10, #11, #15, #17, #18, #33, #37, #38, #44, #45, #50, #61, #63. #56 is c1's.
- #3: approved rule.
- Looked at by hand on 390 × 664, 375 × 667 and 360 × 640: home, Watch and Review, light and dark.
- After the merge of 32d15f9: a phone that is turned gets the drawing for its new shape (`P.phone`, both drawings in one picture). The opening picture has a line from the fuel label to its pipe. c3.derive has its own line after an unnamed miss.

Panel round 2, decisions:

- `unfinished` does not count letters or powers. It works the typed formula out at Vj = V₀ and at Vj = −V₀, and a 0 ÷ 0 there means that something with Vj still cancels. So a finished form with a power, or with Vj two or three times, passes. Let through on purpose: only V₀ or a lone Vj cancels, for example `2*V0^2/(V0*(Vj+V0))`. All forms are in `test/unit-page.mjs`. Main (ab2b08e) has the player's option, so the same test also types them on the page.
- Do's hand steps now follow from the figures on the page: 237.2 → 320.9 m/s → 478.5 kg/s → 310.3 cm. From unrounded values it is 321.0 and 478.3, and the same 310.3 cm and 311 cm. `test/referee.mjs` checks both.
- `subs.js` draws Vj, Vb, Vc, ṁc, ηp … with subscripts, in one place for the page and the lesson. The words stay plain, so names for screen readers and typed answers are not touched. The formula box's own keys and names keep plain letters.
- The easiest cancelling formula (2V₀/(Vj + V₀) with Vj = kV₀) comes first after the opening rearrangements. The other formulas follow in random order.
- #40: the reply now says “about a third, or a little more”. Read: IPCC, Aviation and the Global Atmosphere, 7.4.1.2, “about 30 to 37% at cruise”. Search excerpts of a newer National Academies report say about 40 %; that page could not be opened, so the number is not used.
- #21: only partly done. The last box is empty and the end card is reworded; planning the order of the steps would be new content.
- #6: the share is now asked in percent, so `test/routes.mjs` divides that box by 100 (one line, the same limits). It is the question's unit that changed, not the check.
- #24: the exam-depth time is an estimate from a count, not from a person: 6 questions a skill with no mistakes, at 5 to 10 minutes each.
- #11: the prediction's label names the target, so it can be read on a short phone where the task text is cut.
- #8: after the last question the reply stays at the top. On a short phone the next button is below it; it has the focus.
- After main ab2b08e. Do's replies: measured by hand on the built page at six sizes, 46 opened with the start out of view (hints, a free note, right answers mostly on phones). Now one function, `into`, places every reply; `test/replies.mjs` checks each at six sizes. On a short phone the next box can be below the reply: it has the focus.
- Worked steps for the wake and the two-jet power showed a sum in watts and asked for MW or kW. They now show the division too.
- The two buttons on Do's end card touched when they wrapped; 8 px between them now.
- “wake” was hidden in Watch steps 8 and 9 at 360 × 640 and 320 × 640: Vj moved left to make room.
- After main f8a1f0a9 (#87), whose small-phone layout gives a step that asks nothing most of the screen: steps 1, 3, 7, 8, 11 and 13 show their larger drawing there (242 px and more at 360 × 640), not the low one made for 70 px. Taller phones and the steps with a question are as before.
- The number and the arrow of the “Exam depth” row on the home list were too pale (contrast 4.25); they use the darker grey of the rows above now.
- After the last design, wording and number reviews (on 3555cd39): step 3 shows the two jets while the voice names them, and step 7 shows why twice the speed means four times the energy; both parts leave when the powers come. Steps 7, 8 and 13 use their larger picture on every upright phone. Step 11's names and values stand together. Steps 3 and 7 are one sentence shorter; the sentence is in “Explain again, slower”. In the problems each efficiency has its own letter (ηth, ηp, ηo). Do's Scratch pad and Calculator follow the current step. Left as it is: the ≈ on a hint in Do, which c2 and c4 have too.

## Opening, missions, 3D and a shorter Practise, 28 December 2026

- **The Watch:** all 14 steps and their words are as before. Step 11 asks before it explains (`find:` in `lesson.js`); its old words answer the tap. Its chart stands empty until then.
- **Missions** (`fun/missions.js`): seven, one for the Watch, each skill and the Do. Exam depth is not a mission.
- **Practise:** three right answers of three kinds finish a mission. Finished is not mastered: the old ladder goes on behind it, unchanged.
- **`skills.js`:** `pv` and `c3.derive` ask `kit/fun/short.js` first which type comes next. Only this lesson and the review page load the file; the review page has no missions, so nothing changes there.
- **What pushes is gold and what stays in the wake is green-blue** in the pictures (`pu`, `wk`). The solid and the hatched bar still say it without colour.
- **What failed first:** the lines of the wake lay on a spiral (one number set both place and angle); the lower burner of the drawing ran into the shaft; the 3D button covered the chapter's name at 360 px, so its name is shorter now; the opening put "never again" before NASA's return to the propeller, but it was said after it.
- **What its own test found in the opening:** the clouds turned round after 16 s, so the aeroplane seemed to fly backwards; they drift one way now. The engine's description for a screen reader said "big", a hint at step 6's answer; the word is gone. The opening was 32.6 s by its table, over the 32 s it may last; it is 31.8 s now.
- **Seen in the pictures, not by a test:** at 360 px the 3D button covered the end of step 11's formula once it was answered. The formula moves to the left there, as in c1; `wake3d.mjs` looks after the answer too now, with a fault planted for it.
- **The reply to the first guess ended below the screen** (step 2, up to 44 px at 360 × 640, on main as well). It said "about a third" twice; it says it once now, and all of it is on the screen. `replies.mjs` checks it.
- **A planted fault that chance could hide:** in `short.mjs`, "kinds that never come up" let the draw behind "Practise more" through, and with luck that one showed the last kind: caught 15 times of 16. It holds for every draw now: 16 of 16. The check itself is unchanged.
- **Found by the review:** the home's row said 4 min for the Watch, because the home shows the first number of minutes in the part's text, and that was the time to listen. The text says "About 14 min" first now. `visitor.mjs` compares the home's rows with the parts, with the old text planted.
- **Two misses in one visit (step 6):** the second reply joins that choice's words and the whole explanation, and ended up to 70 px below a small phone's screen (on main as well). Shorter words, the same numbers and reasons: whole at 390 x 664, 375 x 667 and 360 x 640, in both orders. `replies.mjs` taps both wrong choices of every such question (steps 6, 9, 11), with a longer explanation planted; on the old page it failed 6 times.
- **Not tested:** a real phone's speed in 3D, and how the browser's voice sounds.

### The time: about 55 minutes (it said 35)

Counted the way f1, f2, f3 and c1 were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 2 questions from c1 and f1 | 3 |
| Watch | 4 min to listen, 8 questions | 14 |
| Practise | 5 skills × 3 right answers = 15 problems, about 2 min each | 30 |
| Do | a prediction, the steps by hand, the answer | 10 |

- The parts add up to 57; the whole is rounded to five minutes, as in every lesson. It is an estimate: nobody has been timed on c3, and 2 minutes a problem is an assumption. **Not counted:** the opening, the fan in 3D, exam depth, and practising until it sticks.

## The recorded voice (sample/c3-voice, 28 December 2026)

- Hope speaks the opening (25.8 s) and the 14 Watch lines (202.7 s): 22 kbps, 822 kB, page 1.86 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- Captions follow the recording, with figures and short forms on the screen. Step 1 says "our engine, ESN 011", step 11 "our engine's jets … 82 percent pushes". The opening's times and moves are the recording's, so a visitor without sound sees it at the same pace.
- Replies, hints and "Explain again" are text only; step 11's prompt has its clip of silence. Without the two files the lesson is whole, with the browser's voice.
- **`test/open.mjs`, stricter in two places.** Each move of the opening is held against the second its word is heard in the recording, not only against the page's own table (planted: "a fifth less" 0.8 s before "a fifth"). The frames of letter `s` begin 400 ms early, not 40, so its planted fault shows on a busy computer too.
- **`test/wake3d.mjs` failed once at 360 x 640 and passed on the retry:** "82 % pushes" under the 3D button in step 6. Measured frame by frame: the words spring into place when the answer comes, pass behind the button for less than a second, and end clear of it, on the page before the recording too. The test looked in the moment before they began to move. It waits for 30 still frames in a row now; what it checks is unchanged.
- **Not tested:** the sound by ear, a real phone, Safari, a screen reader.
