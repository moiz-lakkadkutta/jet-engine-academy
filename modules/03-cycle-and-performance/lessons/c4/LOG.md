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
