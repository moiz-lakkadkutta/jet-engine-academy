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
