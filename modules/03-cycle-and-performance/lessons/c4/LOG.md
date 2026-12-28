# c4 lane log

| Step | Result |
|---|---|
| Skeleton | c205483 |
| First full build: Watch, pictures, skills, design task, unit page | cd6758e |

Decisions beyond the brief:
- The Watch has 13 steps (12 before the panel): the brief's plan plus the trip calculation (in the units step) and a number question on the trade line.
- The fuel limit is 34 t. The exact answer is 84.5 m/s and the task's answer is 84 (33.97 t); 85 gives 34.03 t. Fuel is always shown to 2 decimals, so a miss never reads as 34. c3's task ends near the same fan (about 3.10 m): both use ESN 011's cruise point.
- The fighter-class engine is an example at the same cruise point and thermal efficiency, specific thrust 500 m/s. The page says it is not a named engine.
- Take-off and cruise TSFC are compared once, as the question whose right answer is “nothing about better or worse”. Practice repeats it beside a fair comparison.
- The simple model gives 15.2 where ESN 011 reads 15.36. Step 11's answer, “Going further” and the sources say so and say why.
- TSFC on the unit's boards is in g/(kN·s); the pound unit appears in one Watch step and two practice types.
- There is no “keep 4 figures” message. c4's tolerances take 3-figure working by every taught route, exam depth too, and a draw where they could not is drawn again. `test/routes.mjs` tries the routes; `test/marking.mjs` fails if any problem carries the message.
- Merged lane/p2a 65daa5c (the final player of #67). The player hides unanswered answers itself, so c4 has no rule of its own; Chrome's raw tree holds none of the 7 before the answer and all 7 after it, on the built page at 390 and 1280 (`test/hidden.mjs`).
- Step 3 has its own drawing for a tall phone; every phone under 800 px high gets the short drawings (below).
- Merged lane/p2a 5815e72 (the player moved to `kit/lesson/`); four paths in c4 changed. Gate counts for the final commit are in the build agent's report.

Referee report on e0f34a0 (all numbers match; 5 Medium, 11 Low):
- M1 fixed: step 6's feedback and recap 2 say to compare specific thrust only at the same height and flight speed (289 at take-off, from calc.js `fsTO`); the two standing-still practice notes give about 290 for a large airliner engine.
- M2 fixed: the supersonic airliner's TSFC is high because it flies faster; the line that speed “costs fuel” is gone.
- M3 fixed: step 9's question says simple model, same cruise, same thermal efficiency; the picture says “model TSFC”; the feedback explains 15.2 against 15.36.
- M4 fixed: the design task and step 10 name the losses in the fan's duct, with no figure.
- M5 fixed: the turbojet's second question asks about its air intake. No other item gives a turbojet a fan.
- L1 fixed: the fuel–air ratio is “counted on all the engine's air”.
- L2 fixed: “for the same thrust” added in both places.
- L3 fixed: the sources give the fan rule, the same air flow for each square metre.
- L4 fixed: “on average” in step 7's description; its extra text says why, and names the outside pressure.
- L5 not changed: the reason given does not hold. 338 m/s is ESN 011's jet at Mach 0.80. In faster flight the air arrives with more energy and the jet leaves faster too: a fan with pressure ratio 1.5 at Mach 2 would still give about 667 m/s against a flight speed of 590 (no losses). Drag stays the reason on the page.
- L6 fixed: both jet speeds are “once fully expanded”.
- L7 fixed: “modern airliner engines”.
- L8 fixed: the fighter turbofan's thermal efficiency is 0.36 to 0.42, so its TSFC runs from about 16.5 to 23.4.
- L9 fixed: recap 1 adds a similar throttle setting.
- L10 fixed: one closing sentence in the design task; the answer stays 84.
- L11 fixed: the lorry is on the road; the Breguet line says which unit TSFC needs.

Panel round 1 on 30201f6 (0 Blocker, 4 High, 33 Medium, 24 Low). One line for each finding. KCR = asked for in `KCR.md`, the player's part.
- 1 (High) fixed in part, KCR-9: each number skill has 3 types instead of 4 or 5 (about 6 problems, not 8); the line above Practise says one skill is enough for today and progress is saved.
- 2 (High) fixed, KCR-8: steps 4 and 6 to 12 redrawn, one drawing for every screen but a short phone (below); `test/labels.mjs` finds 0 hidden labels in every step, before and after the answer.
- 3 (High) fixed: part 5, exam depth, optional, `c4.exam` (jet to trip fuel) and `c4.range` (Breguet). It does not count for mastery.
- 4 (High) fixed: step 4 says the number turns grams per kilonewton second into pounds per pound of thrust per hour. By hand: 3,600 × 9.80665 ÷ 1,000,000 = 0.035304. The extra text, key and picture say the same; the referee has a second route.
- 5 KCR-10. 6 fixed: a picture step of the wind left behind (step 10) comes before the formula (step 11). The Watch has 13 steps.
- 7 fixed by the player update (V₀ key, no “Vt0”). 8 fixed: the formula problems use TSFC, Fs, F, and a key of their letters. 9 as 4.
- 10 fixed: the end screen names the win and one small next step.
- 11 fixed, KCR-21: 14.74 and 14.75 are refused with “a limit is rounded down”; 14.7 is right. The lowest propulsive efficiency is rounded up. The trip-limit problems follow the same rule.
- 12 fixed by the player update, but for η (KCR-13). 13 fixed by the player update. 14 KCR-20.
- 15 fixed: the key, recap 1 and “Going further” say that TSFC here is uninstalled.
- 16 fixed after a check: at the same added speed for the aircraft the relative loss of thrust is about 1 ÷ jet speed, so ESN 011's kind (338 m/s) loses about twice as fast as the fighter-class engine (737 m/s). In step 9's reply and extra text.
- 17 fixed: three air lines instead of one dash. 18 fixed in the design task, KCR-11 for the Watch. 19 KCR-12.
- 20 fixed in c4: the design task keeps the prediction and finished steps in the browser tab, and offers “Start again”.
- 21 fixed: the learner writes an explanation first, then chooses, then compares it with the full answer. Step 13 no longer gives the whole answer.
- 22 fixed in part, KCR-19: two unit questions (kg/(N·h); N·s/kg is m/s).
- 23 as 4. 24 fixed: step 4 asks for the tonnes in one hour (4.43 t).
- 25, 26, 27 fixed: SFC = f ÷ Fs, the full thrust equation and Breguet are in “Going further” and practised in part 5.
- 28 KCR-13. 29 KCR-14, and units are written as words in c4's extra texts. 30 fixed in step 6 and the key.
- 31 fixed: units and the engine's name in question and choices. 32 fixed by the player update.
- 33 fixed: every hand step has a Hint button with the formula. 34 as 1. 35 as 6. 36 KCR-15. 37 as 8. 38 fixed by the player update. 39 as 17.
- 40 fixed by the player update (the picture stands still on Review). 41 fixed: 85 gets a free reminder to give 3 figures. 42 KCR-16. 43 as 1. 44 as 28.
- 45 fixed: step 5's reply names the air's temperature and pressure; speed is the larger effect. 46 KCR-20. 47 KCR-17.
- 48 fixed: the runway question is replaced by a lower, slower reading beside another engine's cruise reading.
- 49 fixed: choices of equal weight in steps 5 and 9. 50 fixed in the reply, KCR-18.
- 51 fixed by the player update, but for η. 52 fixed: ÷ and × 1,000 or 3,600 are part of the next box, with their own message; the worked example keeps the box. 53 fixed by the player update.
- 54 KCR-7 (already open). 55 as 45. 56 fixed: the five phrases are gone. 57 as 8. 58 as 54. 59, 60 fixed by the player update.
- 61 not changed: the text belongs to c1's skill, not to c4.
- Decision: the types `pair` and `back` (TSFC), `thrust` (specific thrust), `time` (trip) and `eff` (link) are gone: the first is now a verdict on the TSFC problem, the second is one form of the unit problem, the others repeated a rearrangement that the formula skill has.

Merged main 1b58a89 (the player update, PR #79):
- The keep-4 message, `fair`, `NEVER`, `blamed` and `leaks` are removed. The formula problems use the real ranges of the efficiencies, because the check now draws each letter in its own range.
- The opening picture has one layout for every screen. In a column of 420 px or less its labels are larger, by a container query. Beside Review and Practise it shows only 35 tonnes, 0 h, 8 h and “1 % less = ?”.
- Reduced motion: the fans, the tank levels and the bar have a resting place of their own.
- Every picture has its own SVG ids (`own` in `pics/common.js`).
- The first TSFC problem (worked) and the one after it have no second question, so the first right answer is followed by “Right” and Next problem (Stage check).
- `key: true` stands on the four results of `c4.exam`, the only problem that asks for several.

Merged main 2068ef4 (the exam stage, smaller pages):
- On a short phone the Watch leaves a picture 73 to 88 px beside a board and 113 to 150 px without one. At 375 × 667, 360 × 640 and 320 × 640 that hid, moved or overlapped labels in 11 of 13 steps (123 faults). Steps 1 to 9, 11 and 12 now have a short, wide drawing there (`short` and `phone` in `pics/common.js`), on the same cues and with the same words.
- `test/labels.mjs` now also fails on a label moved from its place and on two labels that overlap. It checks the Watch at 8 sizes, and the home, Review, Practise and Do at 13, down to 320 px and in the narrow desktop columns (900 to 1,366 px).

## Panel round 2 (2026-12-22): each finding

- 1 (High) fixed in part: “about 7 to 10 problems, or more after a few mistakes”, in Practise and on the end card; the live count is KCR-25. 12, 68 as 1.
- 2 (High) fixed: the question asks for the fuel flow in kg/h. The air flow problem and the design task's first step asked “how much air … each second” with kg/s: they ask for the air flow now. No other problem asks for an amount in a time with a different unit.
- 3 (High) fixed: a fifth, optional row on the unit home from the start (KCR-24 asks the player to draw it), a link on the design task's end card and one in “Part 5” of the outcomes. 24 as 3.
- 4 (High) fixed by main 32d15f9 (KCR-22).
- 5 (High) fixed: the design task is worked from the values its brief prints (237.2 m/s, 40.05 kN, 43.1 MJ/kg, 44 %). Its lowest propulsive efficiency is 84.865 %, so 84.87 passes. Checks, replies, worked steps, the live model and the picture use the same values. `test/unit-page.mjs` types every route to 3, 4 and 5 figures in all four steps. `test/routes.mjs` does the same for Practise; it found that 5-figure working of a trip limit could end a hair over the limit, and such numbers are not drawn any more.
- 6, 11, 20, 69 fixed by main 8b2daea (KCR-23).
- 7, 70 fixed: three different unit questions, one for each machine, and the choices in a new order each time.
- 8 not changed: hint 1 and hint 2 already give the two moves one at a time, and a new step would be new content.
- 9, 15, 39 fixed: “Explain again” of step 11 says where the formula comes from. 32 fixed in part: the same text, and 2/(1 + Vj/V₀) in the notation table; the extra formula problem is new content. The link to c3's step waits until c3 is on the base branch: a link to a missing unit fails `check.mjs`. The text names unit c3.
- 10, 23 fixed: each hand step shows its givens.
- 13, 25 fixed: the first two formula problems are plain rearrangements. Two hard ones (Fs from p; p put into TSFC) wait until a substitution and an efficiency formula have been met. 36 fixed in part: that order, and a first hint that adds something. The method line is c4's own since main 32d15f9 (KCR-27).
- 14, 55 KCR-20.
- 16 fixed: the reply gives the real engine's figure, about 34.4 t, over the limit; the end card says “in the simple model”.
- 17 fixed: the chart carries its flight speed and thermal efficiency, and the narration says both are fixed.
- 18 fixed: Pratt & Whitney JT3C-7, 0.909 lb/(lbf·h) = 25.7 g/(kN·s) at maximum cruise, Mach 0.85, 35,000 ft (Wikipedia, “Pratt & Whitney J57”, which cites Flight; the magazine itself was not seen). Practise drew 26.7 to 34.1; it draws 23.8 to 27.4 now, and the exam problem's turbojet about 25 to 28. The Breguet problem's 24 to 27 agrees.
- 19, 54, 60 KCR-29. 21 KCR-12. 22 KCR-28.
- 26 fixed in part: an empty box is refused once, with the reason; then the button says “Continue without writing”. After the choice comes the list to compare with, written or not. A box that must be filled cannot pass the shared `stage-page.mjs`, which leaves it empty and expects the end card. The page can't judge the words.
- 27 fixed: 83 names early rounding, and so does a result moved by it in the last hand step.
- 28 fixed in part: the exact value is no longer printed before the answer (only in “Show me this step”). Choosing the order of the steps would be new content.
- 29 no fault of c4: the rule is approved, a clean guided answer finishes a type. The page says so now, in the same words in all four places.
- 30 not changed: the narration of step 4 gives the same factors, and the step practises the seconds and the change from grams to tonnes. Hiding the row would leave a spoken line without its picture.
- 31, 33 open: a jet-pipe variant and a Breguet derivation are new problems, and only one round is left. Hold them for after the merge.
- 34 fixed: “TSFC × F × 2 × time” on the board (with the word “thrust” the page was 12 px wider than a phone; the question now names F). 35, 50 fixed: η is answered with “Type n for η”, not counted as wrong; reading η itself is KCR-13.
- 37 KCR-25. 38, 43 not changed: the American unit is two sentences and has no question of its own; a new step would move every later step and picture in the last round. The cut caption is KCR-20.
- 40 KCR-33 (c1's problem). 41 fixed: 32.2 has its message in the step's own box, in both trip problems. 42 KCR-10. 44 KCR-9.
- 45, 62 fixed: both limit questions say which way to round.
- 46, 52, 56, 61, 64, 71 fixed by main 32d15f9 (KCR-7). 47 KCR-30. 48 fixed: “The energy left in that wind is wasted.” 49 fixed: “about 615 g”. 51 fixed: “The convergent nozzle is choked”.
- 53 KCR-31. 57 KCR-32. 58 KCR-19.
- 59 fixed: the factor of 1,000 has its message in the first box of TSFC and of specific thrust.
- 63 not changed: a nozzle picture is new content; the ṁ is fixed by main 32d15f9 (KCR-7).
- 65 fixed: “The propulsive efficiency you need”, and the other headings are plain too. 66 fixed: “Rearrange the formula”, “Take 1 ÷ each side”. 67 fixed: “pounds of fuel, for each pound of thrust, in one hour”.

The brief's two extras:
- Opening picture tags: the aircraft and the fuel bar are `data-obj`, its labels are `data-by` the bar.
- `{ diff: true }`: no slip of c4 needs it. Worked with 3-figure values, its slips that subtract miss their own value by at most 4.7 % (e^q − 1 in the range problem), and the coming window is 18 % or more.
- `test/copy.mjs` now also lists every reply of the design task, the labels of the Watch pictures and the note on η: `copy.md` did not have them before, so the owner could not see them there.

## Merged main 32d15f9 (PR #82), 2026-12-23
- The unit page test passed only on a retry now and then. The cause is c4's own and not shared. Run 16 times on its own on the merge commit, it failed 3 times, each time on a right answer marked wrong in Practise: 26 for 26.163 in `c4.link` (twice) and 1.2434 for 1.2326 in the exam problem. A value along the way such as 1,125 ends in an exact 5, so to 3 figures it is 1,120 or 1,130, and the tolerance was worked out with one of them only. The draws are shuffled, so the case came up in some runs only. `fit` in `skills.js` now works every route with both. Before: 4 of 20 runs of `routes` found it; after: 0 of 60 (720,000 problems).
- Watch steps 8, 11 and 12 on short phones: more room between the lines, and between the words and the chart's axis. The chart's upright scale is a little larger there and its marks are 10 and 20.
- The opening picture on a short or turned phone is the tall picture with a smaller aircraft, its labels tagged. On a tall phone each step's picture holds the short drawing too, for when the phone is turned.
- The formula problem “Put p in and simplify” took an answer with p put in but V₀ not cancelled. It now has `unfinished`, a test of the typed text: V₀ three times or more on the side after the last “=”. The player does not read it yet, so nothing changes for the learner until then. Unfinished forms with V₀ only twice, such as V₀/(k × H × 2/(2 + Fs/V₀)), still pass.
- Merged main 8b2daea (PR #83) after that: “Right.” before a second question, and questions clear of the pinned answer row. c4 needed no change for it.

## Copy review and design review, round 1 (2026-12-23)
Copy:
- H1 fixed: the other maker's cruise reading is 0.92 to 0.98 of this engine's own, and never under 14. The fair comparison had the same fault: a second engine now reads 14 to 19 too. `test/unit-page.mjs` checks 6,000 draws.
- M1 fixed in all three trip problems. M2 fixed: 590.28 g/s; the next worked step shows 5 decimals, for the same reason (0.8486 gave 84.86, refused). `test/unit-page.mjs` reads the figures shown in every worked step and types what they give.
- M3, M4, M5, M6, M8, M9 fixed. The “wake” line is one more spoken sentence, so step 10's cues moved by one.
- M7 fixed: thermal 39 to 42 %, specific thrust 400 to 440, air flow 36 to 48 kg/s so that the thrust stays what it was. TSFC 24 to 28. `test/referee.mjs` checks it from energy, against the published 25.7. The turbojet of the exam problem has a thermal efficiency of 43 to 45 % inside its own draw, which is never shown; its TSFC stays as it was.
- L1 to L13 fixed. L3 makes one more spoken sentence, so step 11's cues moved by one.
Design:
- H1, M1, M3, L7 fixed: `view` in `do.js`, after every reply. `test/do-view.mjs` measures 30 replies at six sizes on the built page; the unit page test runs it at both widths.
- M2 fixed: tanks and bar stay full until the bar's cue. A bracket over the bar spans its whole length, so “35 tonnes of fuel” names the whole bar however much is left, on the home too. No new words.
- L1, L3, L4, L5, L6 fixed. L2 fixed in the tall drawing: the factor stands on an arrow between the two units.
- L8 fixed: the tools stand after the current step, and Tab reaches them after its buttons. L9 fixed: “?” before the prediction; the picture's description has a new first sentence.
- Shared: KCR-37 to 40. c4 can set its own stage picture for “Rearrange and derive” (`stage` on the skill) and for exam depth (a picture in the problem). Not built: the lead decides.

## Merged main ab2b08e (PR #85), 2026-12-23
- The player reads `unfinished` now. “Put p in and simplify” with V₀ not cancelled gets the free note, and the worked solution is offered from the third note on. `test/unit-page.mjs` checks both on the page.

## Open changes closed, 2026-12-23
- Each of the 71 findings of round 2 read again against the code: every one marked fixed above is fixed. Left open on purpose, as said above: 8, 30, 38, 43 (not changed), 31, 33 (new problems), and the shared ones in `KCR.md`.
- The unit page test on e25c5e3 (it had never run there): all passed at 390 and 1280, the `unfinished` checks through the page among them.
- “Rearrange and derive” no longer shows the opening picture with “1 % less = ?”. Each formula has the figure of its quantities on the stage, one of the four that the number problems use (`stage` in `skills.js`). No new words. Exam depth still shows the opening picture: KCR-38, shared.
- `test/labels.mjs` checks the figure of all 12 formulas at 13 sizes. It opens 6 sizes at once now, with the same views and waits.
- The shared `layout.mjs` (L10) had not run since the bracket over the fuel bar was added (f506f25). It failed: “35 tonnes of fuel” and “1 % less = ?” stood nearer to the engines than to the bar. The labels are closer to the bar, the bar is lower, and the turned-phone drawing has a slightly smaller aircraft. The bracket stays clear of the “g” in “354 kg”.

## Merged main f8a1f0a9 (PR #87) and the full test run, 2026-12-23
- Watch step 9 on short phones (390x664, 360x640, 360x760): the first choice was below the screen. The question is shorter; what thermal efficiency means now stands in the explanation after the answer.
- The “5” and “›” of the Exam depth row on the home were too pale in the light theme (4.25, needs 4.5). They use the darker ink now.
- The two exam-depth problems had their own link to the authored page. It is gone, so the course list gives the built page's address.
- Not c4's: `links.mjs` at 390 px stops at step 9. It taps every 0.12 s, and the page drops a second tap at the same spot within 0.4 s after Continue. Step 8's Continue and step 9's first choice share that spot. With a pause of 0.45 s after Continue the check passes, 119 of 119. On the shared list.

## Design review, round 2, 2026-12-23
- M1 fixed: steps 1, 7 and 11 on a small upright phone show the tall drawing in the room the new Watch layout gives them (`phone(…, true)`, `LEAN` in `pics/common.js`). Steps with a question and a turned phone keep the low one. `test/labels.mjs` checks it.
- L1, L2 fixed: the lines of steps 4 and 8 have more air in the low drawings. L4 fixed: step 4's second box arrives empty with “Their unit is pounds of fuel”. No new words.
- L3 not changed: the opening picture in exam depth is KCR-38, shared.
- The referee's 5 Medium and 11 Low were closed in round 1's copy review (above).

## The new style, 2026-12-28 (draft, not for main before the owner's yes)
- New: the opening, seven missions, the shorter Practise, the 3D part "Try the trade", step 10 asks before it tells. What each is and where its facts come from: `brief.md`.
- Old faults repaired. Pictures and board of steps 4, 6 and 8 ran one sentence ahead of the voice. Replies of steps 2, 5 and 9 ended below a phone's screen. The Watch's introduction told step 9's answer. The Do said 8 minutes and asks for four sums by hand: now 12.
- `skills.js`: only the order in which a running mission asks its types is new. Without a mission every problem is the same as on main, compared as data with the same seeds.
- A miss costs nothing, an opened solution does not count for a mission, and stored progress keeps its shape.

- **The 3D button lay on a word.** At step 10, once answered, "Try the trade" covered "wind: 101 m/s" at 375x667 and 390x664 (another ant's tip; the gate passed without seeing it). The drawing now starts under the button (`fun/trade3d.js`). `test/trade3d.mjs` has a new part, `clear`: four phones and 1280, steps 10 and 11, with each part of the drawing; its planted fault `covers` is caught.

## The recorded voice (sample/c4-voice, 28 December 2026)

- Hope speaks the opening (28.8 s) and the 13 Watch lines (201.8 s): 22 kbps, 827 kB, page 1.86 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- Captions follow the recording, with figures and short forms on the screen. The opening's times and moves are the recording's, so a visitor without sound sees it at the same pace.
- Replies, hints and "Explain again" are text only; step 10's prompt has its clip of silence. Without the two files the lesson is whole, with the browser's voice.
- After a second wrong answer the reply ended below a phone's screen in steps 5 and 9: both are shorter, and what was cut stands in "Explain again". `test/visitor.mjs`, part `twice`, looks at three phone sizes.
- The brief had the flight speed as 237.35 m/s; the lesson uses 237.2.
