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

Decisions beyond the brief:
- The bypass jet's effective speed is derived, not declared: (net thrust + ram drag − core push) ÷ bypass flow.
- The wake (2.16 MW) and heat (14.86 MW) shown are differences of the shown figures, so the stream adds up on screen. The model's wake is 2.155 MW.
- The early turbojet is one declared jet at 600 m/s.
- The Watch's "why not a giant fan" picture shows 90 % and 95 %, not 85 %: that is the design task's answer.
- The one-jet share of ESN 011's own air (82.4 %) is given in the design brief, beside a note on the real two jets (81.5 %).
- The design task asks for the exact jet speed and air flow of 85 %, not for a limit, so a rounded 321 m/s is a right answer; the answer itself takes only 311 cm.
- Exam depth: `c3.exam` (from the data to three efficiencies, and back from the fuel to the air flow) and `c3.split` (the bypass jet is best at ηt times the core jet's speed). The best split is checked in `test/referee.mjs` by trying every share.
- Leaving out the fuel's mass moves the exam answers by about half a percent, inside or near the tolerance, so no message names that slip.
- A problem is still drawn again where 3-figure working lands on a slip's value, or is right to 3 figures and wrong in full. That is about the numbers drawn, not about where the message goes.
- The opening picture has one low frame for every place; only its label size changes, in a column under 400 px.
- On a phone whose window is under 840 px high, every Watch picture but the last has its own low drawing; steps 6, 7 and 11 use it on every phone. A taller phone keeps the larger picture elsewhere.
- The label check also fails a label moved by more than a third of its height, and looks at Do's live model at both ends of its slider.
