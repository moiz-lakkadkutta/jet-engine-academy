# f4 persona panel

Written by `node tools/panel.mjs --unit f4` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `968e11ccf09e` · cost this run: $25.41
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f4.html (c96a5e0da9fa)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 6 | τ is used in a formula and a question, but its meaning is only under "Explain again, slower" and in Symbols, so I divided without understanding | Say in the main narration that τ is the time the whole change would take at the first rate, and show the dashed line reaching the room at 20 minutes |
| 2 | High | P1 | Watch step 7 | e, a negative power and τ arrive in three sentences and a calculation is asked at once, with no worked example and the meaning of the minus hidden under "Explain again" | Work one example on screen first, with the calculator keys and brackets, then ask with a new time |
| 3 | High | P1 | Watch steps 10 and 11, Practise skill 4 third problem | The 20.8 % handover gap appears without a source, its sum 16 × 1.3 is only under "Explain again", yet mission 4 and the Do start from it; typing 56 gets only "Check this step's calculation" | Show 16 × 1.3 = 20.8 in the main step before it is used, ask it as a small question, and add a reply for 100 minus the start speed |
| 4 | High | P2 | Practise, all number skills, and Do | Two-figure answers well inside the tolerance are stopped again and again (18 for 17.98, 78 for 78.04; 11 times in five missions, twice in the Do), while Watch accepted 62 for 62.46; the long reminder fills much of a phone sheet | Accept a two-figure answer that is inside the tolerance and show the 3-figure value in the reply, or remind once per mission in one short line |
| 5 | High | P4 | Watch steps 4, 5 and 9 | The lag is blamed on the heavy fan alone and the core shaft is never mentioned in Watch; with J = 300 kg·m² and about 180 kN·m of take-off fan-shaft torque (my estimate from the course engine model) the lesson's own explanation gives τ of about 0.3 s, not 1.3 s | Say in Watch that the core must speed up first within its surge and temperature limits and the fan follows, and call 1.3 s a whole-engine time constant |
| 6 | High | P5 | Practise, skill 5 (f4.derive), first problem | The worked example ends with "Divide both sides by r:" and never shows the result τ = G/r, on screen or in the accessibility tree; practice.js:202 prints ex.work without ex.show | Add ex.show as the last line of the worked example box, and test that no worked example ends in a colon |
| 7 | High | P5 | Do, final why question | After the right choice, focus jumps to the link "Practise one skill" at y 862 on a 450 px high screen, so no focus is visible and the long explanation is skipped | When the reply is taller than the screen, focus the reply (tabindex -1) and let Tab lead to the link |
| 8 | High | P6 | Practise, all number missions | A mission finishes after one worked and two guided problems, even with no mistakes; "On your own" appears only after "Practise more until it sticks", although the page promises worked, then guided, then on your own (42-rate3.png, 43-rate-own.png) | Make the third problem of each mission on your own, with the step boxes opened only on request |
| 9 | High | P6 | Do hand steps and Practise skill 4 (climb type) | The learner never plans the two-part problem: Watch step 11 only tells it, Practise and Do both split it into named steps with the inputs supplied, so the exit task "use both against one limit" is not really produced (61-wait3.png, 82-do-turn.png) | In Do, ask first for the limit speed or for a plan in the learner's own order, and open the four steps only after a miss or on request |
| 10 | High | P3 | Watch steps 4 to 9 | τ = 1.3 s is given as an assumption and never linked to the inertia; the step 9 extra text says spare torque is in step with the gap but stops before τ = J/k, so the torque half and the first-order half stay two separate topics | Add one line and one number question: spare torque = k × gap, so τ = J/k, and doubling J doubles τ |
| 11 | High | P3 | Watch steps 7 and 8, skill f4.derive | The exponential solution is stated and checked by slope but never derived; separating variables, integrating and the initial condition appear nowhere, and f4.derive only asks for substitution and rearranging | Add an optional derivation (separate, integrate, apply the gap at t = 0) and a show-that problem |
| 12 | High | P8 | Watch steps 3 to 5 | The delay is explained by fan inertia and spare torque alone; that the core must spool up first, and that the fuel limit mainly protects the core compressor, is never said on the main path, only hinted at in the unit page notes | Add one sentence and a two-shaft picture: the core speeds up first, then feeds the fan's turbine; say this unit models only the fan |
| 13 | Medium | P1 | Practise skill 5 first problem | The worked example stops at "Rate = gap ÷ τ", never writes (H − R)/τ, and shows no rearranging although it is headed "the same method" and my turn needs rearranging | End the example with its final formula and use one that is rearranged line by line |
| 14 | Medium | P1 | Practise skill 1 third problem | Entering 600 rpm unchanged in the rad/s step gives only "Check this step's calculation", though this is the most likely slip | Add the reply "That is still in rpm: × 2π ÷ 60" to this step |
| 15 | Medium | P1 | Practise skill 3, calculator | Leaving out the brackets in 2.718^-34/16 shows 1.074976e-16, and entering a number like that gets a reply about e notation, not about brackets | When the share is tiny, reply that the whole power needs brackets: 2.718^(−34/16) |
| 16 | Medium | P1 | Unit home page after finishing | After 15 right answers and "The engine is running", the page shows "0 of 5 skills mastered, 2 of 15 problem types done", with no tick on Practise and "Up next" again | Show "5 of 5 missions finished" with a tick first, and mastery as a separate optional line with a small goal for tomorrow |
| 17 | Medium | P1 | Practise skills 2 to 4 | Seven of nine problems were a cup of tea, so it became repetitive and the promised fans and blades were mostly missing | Keep tea for the worked example and use a fan, blade or oil in the guided problems |
| 18 | Medium | P2 | Unit page and Practise after all missions | With all seven parts built and the Do passed, the page says "0 of 5 skills mastered, 2 of 15 problem types done" and skill 1 asks for "At least 5 more problems", which feels like starting again | Lead with what is finished, show mastery as an optional second goal, and offer one short next step |
| 19 | Medium | P2 | Watch, captions on a phone | Captions are cut to three lines on most steps, so a muted reader misses key text, such as the rule for the rate on the tea step; the opened caption on step 4 crowds the result in the picture | Show the full caption when voice is off, or keep it open once opened, and make room for it under the picture |
| 20 | Medium | P2 | Practise, f4.derive, first problem | The worked example ends with "Divide both sides by r:" and never shows the result τ = G/r, so it looks broken | Print the final formula as the last line of the worked example |
| 21 | Medium | P4 | Practise skills 2 and 3, Watch step 6 | Physically correct negative answers (−2.90 °C/min for cooling tea, −51.0 °C change) are marked wrong as "wrong sign" and cost the clean answer, while the "without a sign" label is not shown in worked or guided steps | Put "without a sign" in the question text at every stage, or accept the negative value with a free note |
| 22 | Medium | P4 | Practise skill 4, climb type | A power-station gas turbine runs from 52 % to 97 % speed in 15.6 s at 5 %/s, and sampled draws give 12 to 34 s, while large single-shaft sets take minutes | Replace it with a machine that really is this quick, such as an aeroderivative gas generator, or use realistic run-up rates |
| 23 | Medium | P4 | Watch steps 4, 5 and 11 | "Only just in time!" presents 4.96 s as a result, but the 16 %/s climb was chosen to just meet the 5 s rule and the 13.07 kN·m is worked back from it; this is said only in Explain again and Sources | Say in the main narration that the climb rate was chosen so that the engine just meets the rule |
| 24 | Medium | P4 | Do, brief and closing explanation | The task treats fan speed on the approach as a free design choice, but drag and glide path set it; the designer chooses the approach idle floor | Reword as the lowest approach idle speed, and add that the thrust needed on a normal approach is usually above it |
| 25 | Medium | P5 | Do, hand step 2 to step 3 | The newly focused answer box lands at y 437-481 of 450, so only its top edge shows; seen on both runs | After scrolling to the reply, scroll again until the focused input and its Check button are fully visible |
| 26 | Medium | P5 | Watch, captions at 200% zoom | The explanations of τ, inertia and ln are cut to two lines; the expand button is nine Shift+Tabs back from the answer box, and with reduced motion the caption stays at its first two lines | Show the full caption by default at small heights or with reduced motion, or put its text in the sheet above the question |
| 27 | Medium | P5 | Watch, Explain again, slower | The longer explanation appears in the same two-line caption box while focus stays on the button in the other column | Expand the caption automatically when this button is pressed |
| 28 | Medium | P5 | Practise, calculator at 200% zoom | The open calculator fills the screen, so the question and its given values cannot be seen while typing | Repeat the given values at the top of the calculator, or make the keypad collapsible |
| 29 | Medium | P6 | Practise skill 5, formula worked example | The worked example stops at "2. Divide by the inertia:" with no result; the runtime prints work but not show, and six of the nine formula problems end in a colon this way (70-derive1.png) | Print the final line (show) after the work list in the worked box |
| 30 | Medium | P6 | Practise skill 4, climb and last stretch type | The hardest type, four steps, first appears as a guided problem with no worked example; the only full working is behind "Explain again, slower" in Watch step 11 | Show one worked climb-plus-last-stretch example before the first guided one, or make Watch step 11 a number question |
| 31 | Medium | P6 | Practise skill 5, first step shown | For the curve the page prints "Start from: Share left = e^(−t/τ)", so the learner only adds "× G" and does not write the curve (72-derive2.png) | Start from the rule in words, and keep the exponential share for a hint |
| 32 | Medium | P3 | Practise, skill 5 worked example | The first formula worked example ends "2. Divide by the inertia:" with no result after it (p5.png), because kit/lesson/practice.js line 202 prints work but not the final show line | Print the show line as the last line of the worked example |
| 33 | Medium | P3 | Practise, all missions | The missions stay worked or guided with every step named, so all five can be finished without setting up one problem alone; no numeric τ from two readings, no response sketch, no problem joining J and τ | End each mission with one unguided problem and add the missing exam types |
| 34 | Medium | P3 | Unit page | There is no Exam depth part; the dx/dt form and textbook notation sit in a closed panel at the bottom that a reviser would miss | Add an Exam depth part, or link the notation panel from Watch step 8 and from skill 5 |
| 35 | Medium | P8 | Watch step 11 | "4.96 seconds in all. The engine rule allows 5. Only just in time!" sounds like a finding, but the 16 %/s climb was chosen to just meet that rule, which is admitted only in Explain again and the source notes | Say in the caption that the climb rate was chosen so the model just meets the rule |
| 36 | Medium | P8 | Watch step 4 | Spare torque of 13.07 kN·m is given with no scale; the course engine model gives about 184 kN·m on the fan shaft at take-off and about 34 kN·m near 47 % speed | Add one line comparing the spare torque with the take-off shaft torque |
| 37 | Medium | P8 | Watch step 11 and Do chart | The hook and the rule are about thrust but the charts show only % speed; in the course model 79 % speed gives only about 57 % thrust, and this is never said | Add a thrust readout or second curve, or one sentence on thrust at the end of the climb |
| 38 | Medium | P8 | Practise f4.wait climb type | A power-station gas turbine is given a run-up of 3.5 % per second from 48 % speed, 22.6 s in all; the generator allows 2 to 5 % per second, far quicker than a heavy-duty set | Replace it with an aero-derivative or auxiliary power unit, or use realistic rates and times |
| 39 | Medium | P8 | Practise f4.derive worked example | The worked example ends at "2. Divide by the inertia:" and never shows the resulting formula | Print the final line, speed-up = (A − B)/J, in the worked example |
| 40 | Medium | novice | Watch step 11 | The steady climb and last stretch are joined with no working on screen and no question ("about 2 seconds... about 3 more"); the numbers are only in Explain again, and I then forgot to subtract the last-stretch gap in Practise skill 4 and in Do | Mark 47.6, 79.2 and 20.8 % on the chart and ask for the climb time before showing 4.96 s |
| 41 | Medium | novice | Practise skill 5, first worked example | The last line reads "Divide both sides by r:" and stops, so the example never shows its result (42.png) | Show the final line, τ = G/r |
| 42 | Medium | novice | Review question 1 | The first task is a cubic power-rule slope that a rusty learner cannot start and that this unit barely uses, so the unit opens with a failure | Use an easier slope question, or show a one-line reminder of the power rule first |
| 43 | Low | P1 | Watch step 10 | The open calculator covers part of the picture and cuts the caption at "Divide the", just when the method is needed | Keep the full caption visible, or repeat the formula inside the question card |
| 44 | Low | P1 | Watch step 3 | The lower bar shows only "spare" and does not say that its whole length is the turbine's torque | Label the whole bar "turbine drives" |
| 45 | Low | P2 | Practise, f4.rate, f4.after and f4.wait | Five of the first six problems in missions 2 to 4 were a cup of tea, which gets boring in an engine course | Keep tea for the first one and use a blade, fan, oil or sensor in the guided problems |
| 46 | Low | P2 | Watch step 6, tea cooling rate | Typing 3 for 3.5 gets "Close: that is the answer rounded", which is not true | Say that 3 is cut off, not rounded, as Practise already does for 2.6 |
| 47 | Low | P2 | Do, step "Now turn it round" | Typing 47 for the exact limit gets "Give 3 figures", though 47 is the final answer one step later and the label does not ask for 3 figures | Put "to 3 figures" in the label, or reply that 47 is the rounded-up value and ask for the exact one |
| 48 | Low | P2 | Watch step 9, halving the gap | The graph runs from 0 to 100 %, so the gap from 20 to 10 to 5 % is only a sliver on a phone | Start the axis near 75 % and mark the gaps of 20, 10 and 5 % after the answer |
| 49 | Low | P5 | Watch, expanded caption | The opened caption covers the time axis and its numbers on the chart | Move or shrink the picture when the caption is open |
| 50 | Low | P5 | Do, final answer | The same result is in three polite live regions (picture caption, summary, feedback), so a screen reader may read it three times | Keep one live region for the result and make the others silent |
| 51 | Low | P5 | Watch, chapter label on the picture | The 14 px label "Chapter 2 of 4" measures about 4.2:1 against the lit background, below 4.5:1 | Raise the label's opacity from 0.5 to about 0.7 |
| 52 | Low | P5 | Practise, skill 4, climb problem | Typing 1.703 where 18.6 is wanted gives "10 times too small: check the decimal point", although it is the next step's answer | Use the decimal-point message only when the ratio is very close to 10, and recognise answers that belong to other steps |
| 53 | Low | P5 | Watch step 4 | The question gives 13.07 kN·m but the explanation uses 13,069 N·m, which does not match the given value | Write 13,070 N·m in the explanation |
| 54 | Low | P6 | Watch step 6, tea rate | The picture shows "gap 70 °C" during the question, which gives away the subtraction and weakens the check for the 90 ÷ 20 misconception (17-tea.png) | Show the arrow with "gap = ?" until the answer is in |
| 55 | Low | P6 | Practise skill 2, τ from gap and rate | Typing the gap itself (460) gets only "Check your working", while the same slip in Watch gets a named reply | Add the gap as a named slip in the rate and τ problem types |
| 56 | Low | P6 | Review question 1, slope of N | Putting t into the rise formula without taking the slope (4,883) gets only "Check your working", though it is the most likely slip | Add a named slip: that is the rise so far, not how fast it rises now |
| 57 | Low | P3 | Watch steps 5 and 11 | Step 5 draws a slow-start S-curve while step 11 draws a straight climb with no slow start, and the reason is only in the optional text | Say in the step 11 caption that the straight climb simplifies the real curve from step 5 |
| 58 | Low | P8 | Watch step 5 against step 11 | Step 5 draws an S-curve with a slow start and no vertical axis label, step 11 draws a straight climb, and the caption does not say which is real and which is the model | Label the step 5 axis and mark it as a real engine, and mark step 11 as our simple model |
| 59 | Low | novice | Watch step 9 | The caption "So the last part is slow" right before the halving question points to the wrong choice, each halving takes longer | Say that the rate and the gap shrink together, or move that sentence after the question |
| 60 | Low | novice | Watch step 8 | The curve formula from step 7 is gone when I must write it in letters, so I guessed from memory and lost the minus | Keep the word formula on screen, or offer it as the first hint |
| 61 | Low | novice | Watch step 10 caption | The ln key is written as "l n" in the caption, which reads like capital I and n and does not match the calculator key | Show ln in the caption and keep the spaced form for the voice only |
| 62 | Low | novice | Watch step 7 with the calculator open | The caption box is narrowed and its last line, with the question, is cut off (17b.png) | Let the caption box grow or shrink its text when the calculator is open |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, slope with the power rule \| wrong \| 586, average rise from the start instead of the slope
  - Review 2, tip speed to rpm \| right \| 12.0 rpm
  - Watch step 2, guess the waiting time \| right \| about 5 seconds
  - Watch step 4, speed-up from spare torque \| wrong \| 0.0436, forgot kilo in kN·m
  - Watch step 6, tea cooling rate \| right \| 3.5 °C/min
  - Watch step 7, tea after 10 minutes \| wrong \| 42.5, forgot to add the room temperature
  - Watch step 8, gap formula in letters \| wrong \| G*e^(t/T), forgot the minus
  - Watch step 9, second halving \| wrong \| 3.6 s, each halving takes longer
  - Watch step 10, time of the last stretch \| right \| 2.98 s
  - Practise skill 1, problem 1 \| right \| 42.0 rad/s²
  - Practise skill 1, problem 2 \| right \| 15.5 kN·m, then 43.1 rad/s²
  - Practise skill 1, problem 3 \| wrong \| 2889 rad/s for 460 rpm, forgot to divide by 60
  - Practise skill 2, problem 1 \| right \| 2.14 °C/min
  - Practise skill 2, problem 2 \| right \| gap 43, τ 26.1 min
  - Practise skill 2, problem 3 \| right \| gap 64.03, temperature 88.0 °C
  - Practise skill 3, problem 1 \| right \| 6.94 °C
  - Practise skill 3, problem 2 \| right \| 53.5 °C
  - Practise skill 3, problem 3 \| right \| change of 11.4 %
  - Practise skill 4, problem 1 \| right \| 23.6 min
  - Practise skill 4, problem 2 \| right \| 36.8 min
  - Practise skill 4, problem 3, climb then last stretch \| wrong \| climb time 4.0 s, forgot to take the last-stretch gap away
  - Practise skill 5, problem 1 \| right \| (H-R)/T, after a free reminder about brackets that did not count as wrong
  - Practise skill 5, problem 2 \| right \| G*e^(-t/T)
  - Practise skill 5, problem 3 \| right \| T*ln(G/g), but the answer had been seen in __practice.P beforehand
  - Do, gap where the last stretch begins \| right \| 20.8 %
  - Do, time of the last stretch \| right \| 2.98 s
  - Do, whole time from my prediction of 50 % \| right \| 4.81 s
  - Do, fan speed for exactly 5 seconds \| wrong \| 67.7 %, forgot to take the 20.8 % gap away
  - Do, lowest whole-number fan speed \| right \| 47 %
  - Do, why not 70 % on every approach \| right \| it would push too hard, the aircraft must slow down and sink
- Stuck points:
  - Review 1 \| Did not know the power rule at all; the feedback and both hints gave me the slopes of t² and t³, then I got 917
  - Practise skill 4, problem 3 \| Did not see why the climb stops before full speed; the feedback and Show how gave me (100 − 42 − 15.95) ÷ 14.5
  - Do, fan speed for exactly 5 seconds \| Working backwards was new and I left out the 20.8 % gap; the feedback "take that away too" got me to 46.9 %

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 6 | 8 | 8 | 7 | 8 | complete | 1 | $3.21 | `044f1f57ed34` |
| P2 | 8 | 8 | 7 | 6 | 8 | complete | 1 | $3.69 | `6cd4004f355a` |
| P4 | 9 | 7 | 8 | 7 | 7 | complete | 1 | $2.87 | `82bda81359a7` |
| P5 | 7 | 8 | 8 | 8 | 8 | complete | 1 | $3.76 | `8fc3e37174ea` |
| P6 | 8 | 7 | 8 | 7 | 7 | complete | 1 | $2.72 | `c832a3f258d5` |
| P3 | 9 | 5 | 8 | 7 | 8 | complete | 1 | $3.40 | `0e7c5e04d1fd` |
| P8 | 9 | 7 | 7 | 7 | 7 | complete | 1 | $2.65 | `52afc1860f00` |
| novice | 8 | 8 | 8 | 8 | 8 | complete | 1 | $3.10 | `02db3e3543cc` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `968e11ccf09e` · cost this run: $23.91
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f4.html (b6c8cd49baff)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 10 | The handover from climb to last stretch is introduced inside the question text, with two rules and four numbers, while the picture shows only the last stretch; I got 2.98 s by pressing keys without understanding | Show the two-part graph with the meeting point marked before this question, then ask only for the time of the last stretch |
| 2 | High | P2 | Practise, number skills 1 to 4 | Correct two-figure answers inside the tolerance are stopped every time (7.9 for 7.92, 58 for 58.3), 14 times in missions 2 to 4, each with a three-line message, while Watch step 7 accepts 62 for 62.5 | Accept a two-figure answer inside the tolerance and show the 3-figure value as Watch does, or remind once per mission in one short line |
| 3 | High | P6 | Practise, all five missions | The third and last problem of every mission is still "Guided" (all steps named in order) or "first step shown", even after a clean second answer, so a learner finishes all missions and sees "You can work out how long the wait is" without one unaided solution; "On your own" sits behind the secondary button "Practise more until it sticks" | Make the third problem of each mission "On your own" with one answer box and the steps available on request, or soften the "You can" claim until one unaided answer is given |
| 4 | High | P3 | Watch, steps 4 to 9 | Spare torque ÷ J and rate = gap ÷ τ are never joined in symbols; the fan's τ = 1.3 s just appears, so a learner cannot say how τ depends on J | Show spare torque = k × gap, so J dω/dt = k × gap and τ = J/k, and add one question on it |
| 5 | High | P3 | Watch, steps 7 and 8 | The differential equation is never solved: the exponential is stated, and the "write it in letters" question repeats the equation shown large on the step before | Add an optional derivation by separating variables and integrating, and ask for a step of it instead of a copy |
| 6 | Medium | P1 | Watch step 11 | The formula climb = (79.2 − 47.6) ÷ 16 uses 47.6, but neither the caption nor Explain again says that 47.6 % speed is where the engine makes 15 % thrust | Label the start dot "47.6 % speed = 15 % thrust" and say it in the caption |
| 7 | Medium | P1 | Practise skill 5, first problem | The worked example promises the same method but only builds (A − B)/J, while my problem needed r = G/τ rearranged for τ | Pair each rearranging problem with a worked example that really does something to both sides |
| 8 | Medium | P1 | Practise skill 5, second problem | The second problem was already the hardest curve, S − (S − n)e^(−t/T), and the method line and fallback feedback about both sides do not fit building a curve | Serve the plain G e^(−t/T) curve first and give curve problems their own method line: gap, share left, then add to or take from the goal |
| 9 | Medium | P1 | Unit front page after finishing | With all seven missions done, Practise has no tick and reads "0 of 5 skills mastered, 1 of 15 problem types done", which feels like failure after an hour | Lead with "5 of 5 missions finished", tick the part, and show mastery as a separate optional next level |
| 10 | Medium | P1 | Do, step "Now turn it round" | One box needs three operations in a row (5 − 2.98, × 16, 79.2 − 32.3), and the 79.2 % is not among the givens | Split it into time left for the climb, how far it climbs, and start speed, or add 79.2 % to the givens |
| 11 | Medium | P1 | Practise skill 4, climb and last stretch problem | The four-step two-part problem has no graph; the side picture stays on the test stand | Show the small two-part curve from the Do task beside this problem and fill it in step by step |
| 12 | Medium | P2 | Review question 1 and Watch step 6 | The rounding reminder hides real mistakes: 2 (forgot the mass of one litre, answer about 1.67) gets "Close: 2 gives only 1 significant figure" although a named reply for that slip exists, and 3 for 3.5 gets "that is the answer rounded" | Check named slips before the rounding reminder, and do not call a one-figure value rounded when it is more than 5 % off |
| 13 | Medium | P2 | Do, hand step 1 | 21, the correct rounding of 20.8, is marked "Not yet. Gap ÷ τ = climb, so gap = climb × τ" as if the method were wrong, while 3 for 2.98 in the next step is only "Close" and free | Give every correctly rounded value the free "Close, give 3 figures" reply, also when it lies outside the step's tolerance |
| 14 | Medium | P2 | Do, opening screen on a phone | The prediction box is docked at the bottom while the brief is cut off after three lines, so the question "What is the lowest fan speed on the approach" is out of sight and the learner predicts without reading it | Put the question first in the brief, or show it in the docked box above the input |
| 15 | Medium | P2 | Practise skill 5, third problem | T ln G/g counts as a miss and gets only "Check it line by line on the scratch pad", with no word about brackets, while A-B/J gets a free bracket message | Recognise ln G/g without brackets and reply free of charge: put the ratio in brackets, ln(G/g) |
| 16 | Medium | P4 | Practise skills 2 to 4, fan problems | Fan draws break the limit Watch teaches (at most 16 % of take-off speed each second): my worked example was 28 % away with τ 1.1 s, so 25 %/s at the start; about a third of fan draws exceed 16 %/s and the worst reach about 36 %/s | Limit the fan draws so that gap ÷ τ stays at or below 16 %/s, or name another machine with its own limit |
| 17 | Medium | P4 | Watch step 11 | The formula climb = (79.2 − 47.6) ÷ 16 uses 47.6 with no source; neither the narration nor Explain again says that 47.6 % speed is where ESN 011 makes 15 % thrust, so % speed and % thrust are easy to mix up | Say in the main step that at 15 % thrust the fan already turns at 47.6 % speed, and label the start point in the picture |
| 18 | Medium | P5 | Do, hand steps 3 and 4 | At 200% zoom focus moves to an answer box at y 437-481 on a 450 px screen, so only its top edge shows (85-below.png), seen on both runs | After each reply scroll until the focused box and its Check button are fully visible, even if the reply above is partly cut |
| 19 | Medium | P5 | Do, final explanation | Focus jumps to Practise one skill at y 910-954 while the long answer fills the screen, so no focus ring is visible and a screen reader may be pulled off the explanation (87-end.png) | Keep focus on the feedback text and let the learner tab on to the link |
| 20 | Medium | P5 | Watch, captions on all long steps | At 200% zoom only two lines of the text show, the box had closed again by step 3 after I opened it, and its button is 9 Shift+Tabs back from the answer box on step 7 | Remember the open state across steps and put a show text control inside the question card |
| 21 | Medium | P5 | Practise and Watch, calculator | The open calculator fills the zoomed screen, the question scrolls away and the given numbers come after all the keys (55-calc2.png) | Put the given numbers directly under the calculator display, above the keys |
| 22 | Medium | P5 | Practise skill 5 and Watch step 8 | t and T, and G and g, differ only in case and the keys are labelled just t and T, so many screen readers would say them the same way | Give the keys spoken labels such as small t, time and capital T, time constant, and say the same in the Use line |
| 23 | Medium | P6 | Do, steps 1 to 4 | Watch already showed the same engine's gap 20.8 %, last stretch 2.98 s and 4.96 s from 47.6 % speed, so steps 1 and 2 repeat known numbers, the prediction can be read off, and the four headed steps supply the whole plan | Change one input for the Do (another τ, climb rate or time limit), or ask the learner to choose the order of the steps before the boxes appear |
| 24 | Medium | P6 | Practise, skill 5, first problem | The worked example "a different formula, the same method" only builds (A − B)/J, while the stated method is doing the same to both sides and the task is to rearrange r = G/τ, so the method is never modelled; the same method line also sits under build-a-curve tasks where it does not fit | Pair a rearranging task with a rearranging example, and give building tasks their own method line |
| 25 | Medium | P3 | Practise and unit page | No Exam depth part and no problem with torque varying with speed (t = J∫dω/ΔQ) or τ found from data, so practice stops short of a turbomachinery exam | Add an optional Exam depth part with two or three such problems |
| 26 | Medium | P3 | Practise, skill 5 on your own | The slip G-G*t/T (first rate kept for all time) gets only "Check it line by line on the scratch pad", though Watch has a specific message for it | Reuse the Watch slip messages in the skill 5 curve problems |
| 27 | Medium | P8 | Watch steps 2, 4 and 9 | The main path blames the heavy fan for the wait and the last stretch, but ESN 011's own load curve with 300 kg·m² and turbine torque held gives a fan-only τ of about 0.2 s, not 1.3 s; that the core sets the pace is said only under Explain again, slower | Say in the step 9 narration that the core is still speeding up, so τ = 1.3 s belongs to the whole engine, and soften the guess reply about the heavy fan |
| 28 | Medium | P8 | Watch step 4 | Spare torque 13.07 kN·m has no scale, though the engine model gives about 34 kN·m on the shaft at 15 % thrust and 184 kN·m at take-off, and the 2,600 rpm take-off speed is not stated | Add one line comparing the spare torque with the shaft torque at the start and at take-off, and state 2,600 rpm |
| 29 | Medium | novice | Watch steps 10-11 | The point where the climb meets the last stretch first appears inside a question, then step 11 shows (79.2 − 47.6) ÷ 16 with neither number explained in the caption and no question on the climb; the slower explanation adds several extra facts | Mark 79.2 % and the 47.6 % start (15 % thrust) on the curve and ask the learner for the climb time before showing the total |
| 30 | Low | P1 | Do, final explanation | The winning moment is a block of about 20 narrow lines, and it pushes the "Design task passed" message to the bottom edge of the screen | Put the passed message first, keep two sentences, and fold the rest under More |
| 31 | Low | P1 | Watch step 2, guess | After my guess it says "Here is what actually happens", but the picture does not move | Let the thrust needle climb to 95 % over about 5 seconds after the guess |
| 32 | Low | P1 | Watch step 6, tea question | Typing 3 for 3.5 is answered "Close: that is the answer rounded", though 3.5 does not round to 3 | Accept only a correctly rounded value as close |
| 33 | Low | P2 | Practise skill 1 | All three problems of the mission use the same large airliner fan shaft with new numbers, which feels repetitive | Use a different machine for the second and third problem, as skill 2 does |
| 34 | Low | P2 | Review question 1 on a phone | The graph is only about 115 px wide and the learner must read two circles from it | Draw the graph wider on phones or let a tap enlarge it |
| 35 | Low | P2 | Do, final why question | The reply after the right choice is one unbroken paragraph that fills the phone sheet, so it gets skipped | Show two short sentences first and put the rest behind More |
| 36 | Low | P2 | Watch on a phone with the voice off | Captions show only three lines and hide the rest behind an arrow, so a skipping learner misses the instruction, for example "Press ln, and multiply by tau" | Open the full caption by default when the voice is off, or put the instruction sentence first |
| 37 | Low | P4 | Watch step 4 | The spare torque of 13.07 kN·m is given to four figures as if it were engine data, but it is worked back from the assumed 16 %/s climb and the lesson never says so | Add one sentence in Explain again and in Sources: this torque follows from our assumed climb rate |
| 38 | Low | P4 | Watch step 3 picture | The full white bar is the turbine torque but its only label is "spare", so the whole bar reads as spare torque | Label the bar "turbine" and mark only the part past the dashed line as spare, in another tone |
| 39 | Low | P4 | Watch step 6 | The physically correct signed answer −3.5 °C/min is marked wrong with only "Check your working", while Practise accepts −2.06 for the same kind of question | Accept the negative value in Watch too, or ask for the rate without a sign |
| 40 | Low | P4 | Watch step 4 | The 300 kg·m² is called the inertia of "the fan and its shaft", but the reference file defines it as the whole low-pressure spool, with booster and turbine | Say "the fan and everything on its shaft" |
| 41 | Low | P5 | Review | After leaving at 1 of 2 and coming back, the check restarted at question 1 although the unit page says your place is kept | Save the finished review question, or say that Review starts again |
| 42 | Low | P5 | Practise, step boxes | Each box is described by the whole question and the rounding note, so a screen reader may repeat all of it at every step | Describe later boxes only by their own working line |
| 43 | Low | P5 | Practise, mission message | The You built message covers the Foundations link and the page title at the top (57.png) | Place it where it covers no control |
| 44 | Low | P5 | Watch step 9 question | Numbers and units split over lines at zoom, such as 1.3 then s and 10 then % (38-w9.png) | Use a non-breaking space between each number and its unit |
| 45 | Low | P5 | Parts bar in Review, Watch and Practise | When reached by Tab, the top 12 px of the focused part link sits under the top bar, so the focus ring is cut (11-review-tab.png) | Add scroll padding equal to the height of the top bar |
| 46 | Low | P6 | Watch, step 8 of 12 | The formula question asks for the line shown on the step before, with only G and T swapped in, so it tests copying more than understanding | Ask for the temperature of the tea in letters, or for the part of the gap that is gone |
| 47 | Low | P6 | Watch, step 7 of 12 | e and the curve arrive as a recipe; why the curve follows from rate = gap ÷ τ, and the link to the slope in f2, is only in the optional "Explain again, slower" | Put one sentence of the slope check into the main narration, or ask the learner to compare the slope with gap ÷ τ at one point |
| 48 | Low | P3 | Watch step 8 and Practise skill 5 | exp(-t/T) is refused with a request to rewrite it as e^(...), although the unit's own notation table lists exp(−t/τ) | Accept exp(...) as the same as e^(...) |
| 49 | Low | P3 | Practise, skill 5, waiting-time formula | The line under the keys says "Use G, g and T, with π (or pi) and numbers" but the answer needs ln | Add ln to that line when ln is allowed |
| 50 | Low | P3 | Watch, steps 7 and 8 | Exponents are shown as e^(−t/τ) with a caret, even in the large on-screen equation | Show a real superscript and keep the caret form for typing only |
| 51 | Low | P8 | Do, prediction check | It calls 25 % idle on the ground, the slowest this engine runs, but ESN 011's engine model gives 29.7 % at its lowest lever setting, and 25 % is missing from the listed assumptions | Use the model's idle speed, or list 25 % as an assumption under Sources |
| 52 | Low | P8 | Do, closing explanation | 47 % passes by 0.01 s and the text says a real designer leaves a margin, but the only reason given is the slow start | Add one sentence naming bleed air, power offtake, wear and altitude as reasons for margin |
| 53 | Low | P8 | Practise, skill 4 climb problems | A large airliner engine can take up to about 10 s in the generated problems with no word on the 5-second rule just taught | Add a sense-check line saying whether the start is one where the 5-second rule applies |
| 54 | Low | P8 | Watch, 3D lever panel (read from code, not seen) | The clock is labelled to full power but stops at 95 % thrust | Label it to 95 % thrust |
| 55 | Low | novice | Watch step 7 | The worked example stops at the gap left (54.5 °C) but the question asks for the tea's temperature, so copying the pattern gives 42.5 instead of 62.5 | Finish the example with + 20 = 74.5 °C, or ask for the gap first |
| 56 | Low | novice | Watch step 4 | The first calculation gives torque in kN·m and nothing on the step says to change it to N·m before a miss | Add 1 kN·m = 1,000 N·m to the picture or caption |
| 57 | Low | novice | Practise tab | With all five missions built and the engine running, the Practise tab still has no tick while the other three do | Show a missions-done mark, separate from mastery |
| 58 | Low | novice | Do, final feedback | About 24 lines of text come before Design task passed, which lands at the bottom edge of a 1280×800 screen | Put the pass message first and fold the real-engine notes under More |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, slope at an instant \| wrong \| 0.333, left in litres per second
  - Review 2, tip speed and rpm \| right \| 228000 rpm
  - Watch step 2, guess first \| right \| about 5 seconds
  - Watch step 4, speed-up \| wrong \| 0.0436, did not change kN·m to N·m
  - Watch step 6, tea cooling rate \| right \| 3.5 °C/min
  - Watch step 7, tea after 10 minutes \| wrong \| 42.5, gave the gap and not the temperature
  - Watch step 8, gap formula \| right \| G*e^(-t/T)
  - Watch step 9, second halving \| wrong \| 3.6 s, each halving takes longer
  - Watch step 10, last stretch time \| right \| 2.98 s
  - Practise skill 1, worked example \| right \| 36.1 rad/s²
  - Practise skill 1, driving and holding torque \| right \| 9.75 kN·m then 39.0 rad/s²
  - Practise skill 1, time to gain 70 rpm \| wrong \| 1.17 for the speed gained, forgot 2π
  - Practise skill 2, worked example \| right \| 1.71 °C/min
  - Practise skill 2, find τ \| right \| gap 440 then 5.5 s
  - Practise skill 2, speed at a given rate \| right \| gap 10.0 then 72.0 %
  - Practise skill 3, worked example \| right \| 8.36 °C
  - Practise skill 3, blade temperature \| wrong \| 1002, added the gap when it should be subtracted
  - Practise skill 3, change in oil temperature \| right \| 33.6 °C
  - Practise skill 4, worked example \| right \| 2.25 s
  - Practise skill 4, oil cooling time \| right \| 103 min
  - Practise skill 4, climb plus last stretch \| wrong \| 2.76 s for the climb, ran it all the way to 100 %
  - Practise skill 5, speed-up formula \| right \| (A-B)/J, after a free reminder about brackets
  - Practise skill 5, gap formula \| right \| G*e^(-t/T)
  - Practise skill 5, time formula \| right \| T*ln((H-R)/(L-R))
  - Do, prediction \| wrong \| 50 %, 3 too high
  - Do, gap where the last stretch begins \| right \| 20.8 %
  - Do, last stretch time \| right \| 2.98 s
  - Do, whole answer from 50 % \| right \| 4.81 s
  - Do, speed for exactly 5 seconds \| right \| 46.9 %
  - Do, lowest whole-number speed \| right \| 47 %
  - Do, why not 70 % on every approach \| right \| it would push too hard, the aircraft must slow down and sink
- Stuck points:
  - none

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 7 | 9 | complete | 1 | $3.70 | `044f1f57ed34` |
| P2 | 7 | 8 | 7 | 6 | 7 | complete | 1 | $2.62 | `6cd4004f355a` |
| P4 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $3.07 | `82bda81359a7` |
| P5 | 8 | 8 | 8 | 8 | 8 | complete | 1 | $3.54 | `8fc3e37174ea` |
| P6 | 8 | 7 | 8 | 7 | 8 | complete | 1 | $2.46 | `c832a3f258d5` |
| P3 | 9 | 5 | 8 | 7 | 8 | complete | 1 | $2.44 | `0e7c5e04d1fd` |
| P8 | 9 | 8 | 8 | 8 | 8 | complete | 1 | $3.28 | `52afc1860f00` |
| novice | 8 | 9 | 8 | 8 | 9 | complete | 1 | $2.82 | `02db3e3543cc` |
