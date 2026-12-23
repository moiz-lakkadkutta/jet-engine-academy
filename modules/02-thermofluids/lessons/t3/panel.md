# t3 persona panel

Written by `node tools/panel.mjs --unit t3` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-23 · model: sonnet · prompt hash: `184be322767e` · cost this run: $9.51
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t3.html (b16638b0d1da)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 1 (all skills by design) | Six finished problems (worked, guided, four new types guided first) left the dots empty and the unit at 0 of 6 mastered, under a 60 to 90 min total; a learner with ADHD is likely to quit before any reward | Show a moving progress count for every finished problem and mark a clear stop point after the first few |
| 2 | High | P1 | Watch steps 11 to 15 | cv, cp, R, gamma, cp = γR/(γ−1) and a changing cp arrive in a row after the opening question is already answered; the algebra is only in Explain again | Offer chapter 4 as a separate sitting with a stop point after step 10, and show the gamma algebra line by line on screen |
| 3 | High | P4 | Do, cooler task premise | "Denser air needs a smaller compressor for the same kilograms" assumes fixed inlet velocity; at fixed face Mach number area goes as mdot*sqrt(T)/p, so 2 rows (not 3) is smallest and the gain is 4.6 %, not 17 % | Frame the goal as fewest cubic metres per second, and state that compressor face area at fixed Mach number follows sqrt(T)/p and would favour 2 rows |
| 4 | High | P6 | Watch steps 1, 3 and 8 | The cold-air misconception question comes after the answer is given: step 1 says outside air has taken more room, and the step 3 guess feedback says it holds fewer molecules and is less dense | Ask heavier or lighter as a prediction before any reveal (keep steps 1 and 3 neutral), then revisit the learner's choice at step 8 |
| 5 | High | P3 | Unit page, Watch and Practise: gas constant | The universal gas constant and molar mass never appear and R is always given, so I cannot find R for a gas as my lecture notes and exam expect | Add R = Ru/M with one worked line and one problem type that gives only the molar mass |
| 6 | High | P3 | Practise and missing Exam depth | Problems are mostly single-formula substitutions with tidy givens, the longest chain stays inside the gas law, and there is no Exam depth section, so it does not resemble a turbomachinery exam | Add an Exam depth section with chained multi-part problems (inlet state, density, gamma, compressor work and power) with some data left to look up or derive |
| 7 | High | P13 | Unit page, Start the unit and Review | Start the unit opens a Review of a km/h conversion and a turbocharger work sum before any story, and I could not do the second one; the crisp bag hook is lost at once | Open on Watch for first-time learners, or offer "Story first" beside the check |
| 8 | High | P13 | Watch steps 11 to 15, chapter 4 | The air mystery is solved at step 10, then come cv, cp, gamma, cp = γR/(γ − 1) and a mean cp sum with no hook or everyday picture; this is where I would leave | Mark step 10 as the story's ending with a payoff, and introduce chapter 4 as optional or with a concrete reason a passenger would care |
| 9 | Medium | P1 | Watch step 3 and step 8 | The step 3 feedback says the air up there is less dense, so the later heavier-or-lighter test of the cold air belief is already answered | Keep the step 3 feedback open, for example say the reason is in the air itself and leave density to step 8 |
| 10 | Medium | P1 | Watch step 11 picture | The labels read cv = 717.45 J and cp = 1,004.5 J, which are wrong units for a unit that asks learners to carry units | Write J/(kg·K), or say J to warm 1 kg by 1 K |
| 11 | Medium | P1 | Do, hand check after predicting 6 rows | The question is about 5 rows (291.0 K, 203 kPa) while the picture and readout stay at 6 rows (289.6 K, 197 kPa), and the reason for switching is hard to follow | Move the slider to the checked row automatically and state the reason in one short sentence |
| 12 | Medium | P2 | Watch and Practise number answers | Rounded answers such as 0.38, 2.2, 1.7 and 650 are not marked wrong but must be retyped before going on, which repeats often and feels like a wall to an impatient learner | Accept a correct 2-figure answer, show the 3-figure value and let the learner continue, keeping the stricter rule only for mastery credit |
| 13 | Medium | P2 | Watch step 11, rigid box and sliding lid picture | The picture labels read cv = 717.45 J and cp = 1,004.5 J, so a skim reader learns J as the unit of cv and cp (s10.png) | Label them J/(kg·K), or write J for 1 kg and 1 K |
| 14 | Medium | P2 | Watch step 12, gamma shortcut | The narration says cv is cp over gamma, so put that in, without saying into what, and the formula cp = γR/(γ − 1) appears with its working only under Explain again | Show the two lines cp − cv = R and cp − cp/γ = R on the picture before the result |
| 15 | Medium | P2 | Watch captions on phone | Long captions are cut after three lines mid-sentence with only a small chevron, so a skipper misses the second half including the key point (w4.png, w6.png) | Let the caption grow to its full text on phone, or shrink the picture above it |
| 16 | Medium | P2 | Practise skill 6 formula on phone | The pinned answer box covers the Your turn question on first view, so I saw an empty cv = box before the question (f0.png) | Pin the box only after the question has scrolled into view, or repeat the short question above the box |
| 17 | Medium | P4 | Watch step 10 Explain again, fan 37 % | "42 % as dense times 84 % speed gives 35 %" uses mechanical N1 and ignores inlet temperature; corrected speed is about 91 % and corrected flow about 96 % of take-off, so an expert distrusts the decomposition | Label it a rough constant-flow-coefficient estimate, or explain with corrected speed and corrected flow |
| 18 | Medium | P4 | Watch step 11 picture | Shows "cv = 717.45 J" and "cp = 1,004.5 J"; the units are wrong for cv and cp once the "1 kg, 1 degree" header has gone | Write J/(kg·K) on both values |
| 19 | Medium | P5 | Do, live model after densities open | Caption under the picture stayed at "With 3 rows ... 299.4 K ... 2.502 kg/m³" while slider and picture showed 4 then 5 rows (27-do-stale.png) | Update the visible caption and its live announcement on every slider change |
| 20 | Medium | P5 | Watch, caption box at 200% zoom | Only 72 px of a 216 px caption is visible, and the scrollable caption is far back in the tab order from the Next button (w4-cap.png) | Let the caption grow or add an expand control next to the player buttons |
| 21 | Medium | P5 | Practise and Watch, headings | Practise has one visible heading (3 · Practise), with none for skill, worked example or problem, and Watch question cards have none, so heading navigation cannot reach them | Make the skill name, worked example, problem and Watch question real h3 headings |
| 22 | Medium | P6 | Watch step 8 and Do why-question | The learner never produces the pressure-versus-cold explanation; the correct option is the only full pressure-based reason and the distractors are easy to reject | Make all options full reasons built from real errors, or have the learner enter the pressure and temperature ratios and say which is larger |
| 23 | Medium | P6 | Practise, all numeric skills seen | Units are pre-printed and the sense check is shown after answering, so the learner never produces either, though the exit level asks for both | Add an occasional step where the learner picks the unit or judges a plausible size before the sense line appears |
| 24 | Medium | P6 | Practise skill 3, two-altitude problem | The step is labelled The cold's share but its right value is above 1 (for example 1.12), which is not a share | Rename it The cold's factor, and Pressure's factor to match |
| 25 | Medium | P6 | Do, hand check | After predicting 6 rows the task switched the check to 5 rows with "your sum would look much the same", which does not say the same as what or why my own prediction is not checked | Say that rows 5 and 6 have nearly the same temperature as outside air, or simply check the predicted row |
| 26 | Medium | P3 | Watch step 11 and unit page: cp and cv | cv and cp are defined only as energy per degree, internal energy and enthalpy are never defined, and Watch asserts "The extra is exactly R" while the derivation is hidden in a collapsed section on the unit page | Link the derivation from step 11 and add cv = du/dT and cp = dh/dT with h = u + pv |
| 27 | Medium | P3 | Watch step 11 Explain again: compressor work | "cp × ΔT is the work, even when the pressure changes" is stated only in the optional text, with no steady-flow energy equation and no mention of kinetic energy or stagnation temperature | State the steady-flow energy equation and its assumptions in an exam-depth note |
| 28 | Medium | P3 | Watch steps 12 and 13, skill cp cv R and gamma | Gamma gets no degrees-of-freedom explanation and no isentropic relation; "tells you how much a gas warms when you squeeze it" is never shown | Add a short depth note on degrees of freedom and preview T2/T1 for an isentropic squeeze with a pointer to c2 |
| 29 | Medium | P13 | Review end screen | It says "The others were right on a later try" although I never answered the work question correctly and only opened the worked solution | Say "not yet solved" for items finished with the worked solution (kit/lesson/practice.js line 500) |
| 30 | Medium | P13 | Review end screen | The intro promises "If you miss one, you get a link to the lesson that teaches it", but the missed skill shows as plain text with no link | Give t1.work a back link to its lesson |
| 31 | Medium | P13 | Watch step 3 feedback and step 8 | The step 3 feedback already says the air up there "is less dense", so the cold-versus-thin question at step 8 is given away | Keep the step 3 feedback open-ended, for example "Hold that guess, we will test it" |
| 32 | Medium | P13 | Watch captions on phone | The caption box shows about three lines and hides the rest behind a small chevron, so reading with sound off means scrolling a tiny box at most steps | Let the caption grow, or start the sheet lower while the Watch is running |
| 33 | Medium | P13 | Do, story route | The air box that should show density hardly changes size between 3 and 8 rows, so without the numbers I cannot see why 3 rows is best | Exaggerate the box size (labelled not to scale) or add a density bar with its peak visible |
| 34 | Medium | novice | Do, "To pass: check one cooler by hand" | Text says "After 2 rows the air is almost as cold as the outside air... Check 2 rows instead", but the screen shows 310.6 K against 288.15 K outside, and "instead" has nothing clear to refer to (do3.png) | Rewrite in one plain sentence saying which row count to check and why, matching the numbers shown |
| 35 | Medium | novice | Practise, skill 1 Count the gas in a space | Mastery circles stayed empty through 6 problems because each new type is guided first, and mastery took 10 problems, so progress felt invisible | Show a second visible progress bar for types done and say up front that guided problems do not fill the circles |
| 36 | Medium | novice | Watch step 12, cp from gamma and R | Narration says "cv is cp over gamma, so put that in" and the screen jumps to cp = γR/(γ−1) with no working shown, so a rusty learner cannot follow (w12.png) | Show the two or three algebra lines on screen, building one at a time |
| 37 | Low | P1 | Practise skill 1, worked example | Step 2 shows 290.2 K and step 3 then uses 290.15 K, which makes a rusty learner wonder which to type | Show 290.15 K in both lines |
| 38 | Low | P1 | Unit page and Watch step 1 picture | The bag label renders with uneven letter spacing and reads as CR I SPS | Fix the letter spacing of the SVG label |
| 39 | Low | P2 | Review check 1 | 83 m/s answered as 300 km/h is marked Right on the first try although 3 figures are asked and the value is 299, while 600 is refused on check 2 as 1 figure | Treat 300 for 298.8 the same way as other short roundings |
| 40 | Low | P2 | Watch steps 14 and 15 and Review | Unit t1 is referred to as something already done, which a learner who started here has not | Add a half-line recall such as work per kilogram = cp × temperature rise |
| 41 | Low | P2 | Do, hand check after predicting 8 rows | The line After 5 rows the air is almost as cold as the outside air, so your sum would look much the same, is hard to follow, and it asks for 4 figures where the rest of the unit asks for 3 | Say Rows 5 to 8 give nearly the same temperature, so check 5 rows, and explain or drop the 4 figures |
| 42 | Low | P2 | Unit page crisp bag picture | The label on the bag renders as CR I SPS with a visible gap (01-unit.png) | Fix the letter spacing of the bag label |
| 43 | Low | P4 | Watch step 11 Explain again | "In a steady flow of an ideal gas with no heat in or out, cp × ΔT is the work" omits kinetic energy | Say ΔT is the total (stagnation) temperature change, or that the change in speed is neglected |
| 44 | Low | P4 | Watch step 4 and terminology | Main narration says "count it from empty space" and never says "absolute pressure", which appears only in Explain again and Symbols | Add "engineers call this absolute pressure" to the step 4 line |
| 45 | Low | P4 | Do, explore model | With the slider at 3 rows, the caption under the picture still reads "With 2 rows, the air leaves at 310.6 K and 221 kPa" (do3.png) | Update the caption with the slider, or mark it as the hand-check case |
| 46 | Low | P4 | Do, sense-check feedback | "the air got 18 % colder" is a percentage of a temperature, which only means something in kelvin | Say "its temperature in kelvin fell 18 %" |
| 47 | Low | P5 | Unit page, crisp bag picture | The bag animation loops forever with no pause control (reduced-motion setting is respected) | Add a pause button or stop after a few loops |
| 48 | Low | P5 | Section tabs, step numbers | The tab step numbers measure 4.25 to 1 contrast at 14 px | Darken the number colour to at least 4.5 to 1 |
| 49 | Low | P6 | Practise skills 1 and 3 | Own-mode problems reuse the story and wording of the guided problem seen a few questions earlier (airport on a hot afternoon), so recognition can stand in for choosing a method | Vary the wording or machine between the guided and own versions of a type |
| 50 | Low | P6 | Practise skill 1 worked example | The temperature step shows 303.2 K while the next line uses 303.15 K, against the rule to keep 4 figures | Show 303.15 K in both lines |
| 51 | Low | P6 | Watch compressor-work feedback | "Adds about 5 %... nearly 1 % too much, so here you see about 6 %" is hard to follow | State one figure, 6 % by this method, and put the exact-mean caveat in Explain again |
| 52 | Low | P3 | Practise, Heating a gas whose cp climbs | Only the average of the end values of cp is taught, not cp at the mean temperature or enthalpy tables that lecture notes commonly use | Add one line comparing the three methods |
| 53 | Low | P3 | Practise skill 1 worked example | The step shows 22 °C + 273.15 = 295.2 K and the next line uses 295.15 K | Show the same kelvin value in both lines |
| 54 | Low | P3 | Watch step 11 picture | Labels read "cv = 717.45 J" and "cp = 1,004.5 J", without per kilogram per kelvin, which would lose marks in an exam | Label both J/(kg·K) |
| 55 | Low | P3 | Watch step 10 Explain again | The gap from 35 % to 37 % of take-off air is left as "how the fan works at cruise" | Name mass flow = density × speed × area and point to t5 |
| 56 | Low | P13 | Watch step 16, ending | The ending card is three formulas and a short caption, with no return to the crisp bag or the window | End on the bag and the two cubic metres, with formulas below |
| 57 | Low | P13 | Watch step 8 options | The correct option is the only one that carries a full reason ("the pressure is far lower, and that matters more"), so I could pick it without understanding | Make the three options equal in length and detail |
| 58 | Low | P13 | Watch steps 9, 13 and 15 | Only the formula step says "Here for the story? Press › twice"; the number questions give a story learner no such cue until › is pressed once | Repeat the short skip line on every Watch question |
| 59 | Low | novice | Practise skill 1, cabin sense check | "About 130 to 880 kg" is too wide to check an answer of 689 kg and reads as noise (p10-mastered.png) | Use a sense check tied to this cabin's numbers, such as volume times roughly 0.9 kg per cubic metre |
| 60 | Low | novice | Practise skill 1, tyre in litres | A litres slip gets "10 times too big: check the decimal point", which does not name the cause (p06-litres.png) | Say that 1,000 litres make 1 cubic metre, so 43 L is 0.043 m³ |
| 61 | Low | novice | Watch step 10, slower explanation | It adds 42 %, 35 % and "how the fan works at cruise" to the 31 % and 37 % on screen, which overloads a beginner | Keep the slower text to the two effects and one sentence on why the engine gets a bit more |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, unit conversion \| right \| 11400 lb/h
  - Review 2, work from temperature rise \| right \| 131 kJ/kg
  - Watch step 3, where did the air go \| right \| each cubic metre holds less air
  - Watch step 7, density formula \| wrong \| p ÷ R × T, missing brackets, then fixed
  - Watch step 8, heavier or lighter \| right \| lighter, pressure matters more
  - Watch step 9, density at cruise \| wrong \| 0.000380, left pressure in kPa, then 0.380
  - Watch step 13, gamma of helium \| right \| 1.67
  - Watch step 15, compressor work \| right \| 649 kJ/kg
  - Skill 1 worked example, air tank \| right \| 1.59 kg
  - Skill 1 guided, air tank \| right \| 1081.3 kPa, 282.15 K, 6.41 kg
  - Skill 1 guided, airship \| right \| 1220 kg
  - Skill 1 guided, cabin \| right \| 484 kg
  - Skill 1 guided, nitrogen bottle \| right \| 0.812 kg
  - Skill 1 guided, car tyre \| wrong \| 1.54 kg from a litres slip, then 0.154
  - Skill 1 own, airship \| right \| 1290 kg
  - Skill 1 guided, car tyre again \| right \| 0.146 kg
  - Skill 1 own, nitrogen bottle \| right \| 0.534 kg
  - Skill 1 own, cabin \| right \| 689 kg
  - Skill 2 worked example, bag volume \| right \| 1.38 L
  - Skill 3 worked example, density \| right \| 0.461 kg/m³
  - Skill 4 worked example, gamma of carbon dioxide \| right \| 1.26
  - Skill 5 worked example, compressor power \| right \| 53.5 MW
  - Skill 6 first formula, cv \| right \| R/(g-1)
  - Do prediction, best rows \| right \| 3 rows
  - Do, density with 2 rows \| right \| 2.479 kg/m³
  - Do, density ratio \| right \| 1.15
  - Do, best rows \| right \| 3
  - Do, why thinner after row 3 \| right \| little heat left but same pressure cost
- Stuck points:
  - Watch step 7 \| Formula without brackets was rejected, and the feedback told me to add them
  - Watch step 9 \| Forgot kPa to Pa, and the feedback told me to multiply by 1,000
  - Do hand check \| "Check 2 rows instead" confused me, and I got past it by following the slider instruction

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 5 | 8 | complete | 1 | $1.12 | `04449520054f` |
| P2 | 8 | 7 | 6 | 6 | 8 | complete | 1 | $1.03 | `51387c833662` |
| P4 | 9 | 6 | 8 | 6 | 7 | complete | 1 | $1.05 | `d977c96dce22` |
| P5 | 8 | 8 | 8 | 8 | 8 | complete | 1 | $1.16 | `7024f717e59a` |
| P6 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $1.53 | `c6ec457b7521` |
| P3 | 9 | 4 | 7 | 5 | 8 | complete | 1 | $1.39 | `fc8a6f872b2e` |
| P13 | 7 | 7 | 6 | 5 | 7 | complete | 1 | $0.85 | `1a54048a8efb` |
| novice | 8 | 8 | 7 | 7 | 8 | complete | 1 | $1.40 | `6b752ee3005d` |

### Status of round 1’s findings

46 fixed · 1 part fixed · 13 shared (kit or another unit; LOG.md, “Kit change requests”) · 1 for the owner. The wording still needs the owner.

| # | Status | What was done, or why not |
|---|---|---|
| 1 | shared | The guided problems fill no circle: practice.js, a known fault of every unit. The rule itself (three clean answers on your own) is approved. The Practise text now says that only answers on your own fill the circles. Kit request 6. |
| 2 | fixed | Step 10 says that the story ends there and the rest is the engineer’s part. Step 12 shows the algebra in three lines on the picture. Chapter 4 opens with its reason. |
| 3 | fixed | The goal is now the most air in each cubic metre, so the fewest cubic metres to swallow. The size claim is gone from the Do. “Read more” says that inlet area at a set Mach number goes with √T ÷ p, which favours 2 rows. Checked in referee.mjs. |
| 4 | fixed | Step 1 ends in a question. Step 3’s choices and feedback say only that the air is different. Step 8 is the first place that says less dense. |
| 5 | fixed | R = Ru ÷ M is in Symbols, with Ru. Both exam-depth problems start from the molar mass. |
| 6 | fixed | New optional exam depth part: one skill, two problem types, each from molar mass to R, density, cp and power. Not part of mastery. |
| 7 | owner | The shared page opens on Review. Whether the story comes first is the owner’s decision. Kit request 7. |
| 8 | fixed | See 2. Step 11 now says why: the engine squeezes the air next, and that heats it. |
| 9 | fixed | See 4. |
| 10 | fixed | J/(kg·K) under both values. |
| 11 | fixed | The model now starts at the row to be checked, and one sentence gives the reason with its number. |
| 12 | shared | The player asks for 3 figures (LP.fewFigures); it does not count as wrong. |
| 13 | fixed | See 10. |
| 14 | fixed | See 2. |
| 15 | shared | The caption’s height is set in unit.css (--capl). |
| 16 | shared | The answer row on phones is the player’s. The player’s update of 23 December changes it. |
| 17 | fixed | The 42 % and 35 % split is gone. One sentence says that the air piling up gains more than the slower fan loses. Checked in referee.mjs. |
| 18 | fixed | See 10. |
| 19 | fixed | The caption changes with the slider, also while the slider has the focus. Tested in do.mjs. |
| 20 | shared | See 15. |
| 21 | shared | practice.js and player.js make these headings. |
| 22 | fixed | The three options of step 8, and of the Do’s why question, are the same length, and each gives a full reason. |
| 23 | part fixed | Two problems now ask for a judgement after the number: the cold tyre, and the density at cruise. The unit beside the box is shared. |
| 24 | fixed | Pressure’s factor, the cold’s factor. |
| 25 | fixed | See 11. |
| 26 | fixed | du = cv dT, dh = cp dT and h = u + pv are in the exam-depth notes. The derivation stays on the unit page. |
| 27 | fixed | The steady-flow energy equation and total temperature are in the exam-depth notes. Step 11’s slower text points there. |
| 28 | fixed | Degrees of freedom, and T₂/T₁ for a squeeze with no losses, are in the exam-depth notes, with a pointer to c2. |
| 29 | shared | The sentence is in practice.js (check). |
| 30 | shared | Cause: t1’s skills have no `back` field. The conductor fixes it in the shared code. |
| 31 | fixed | See 4. |
| 32 | shared | See 15. |
| 33 | fixed | The change in the box’s size is drawn three times too large, and the picture says so. |
| 34 | fixed | See 11. The message was the wrong one for a prediction of 3 rows. |
| 35 | shared | See 1. |
| 36 | fixed | See 2. |
| 37 | fixed | The same kelvin value in both lines. |
| 38 | fixed | The letters of CRISPS are evenly spaced. |
| 39 | shared | 300 lies within the tolerance of 298.8 and is taken as an answer to 3 figures (player.js). The problem is f1’s. |
| 40 | fixed | Step 14 says it: work per kilogram is cp times the temperature rise. |
| 41 | fixed | See 11. The box says why it wants 4 figures: the next step uses the number. |
| 42 | fixed | See 38. |
| 43 | fixed | Step 11’s slower text says it leaves out any change in speed, and names total temperature. |
| 44 | fixed | Step 4 says absolute pressure aloud. |
| 45 | fixed | See 19. |
| 46 | fixed | “Its temperature in kelvin fell by … %.” |
| 47 | shared | Every unit’s opening picture loops, and the shared home has no pause button. |
| 48 | shared | The number’s colour is set in unit.css (.u-seg). |
| 49 | fixed | Skills 1 and 3 tell another story on your own than guided. Tested in routes.mjs. |
| 50 | fixed | See 37. |
| 51 | fixed | One figure, about 6 %. The exact value is in “Explain again”. |
| 52 | fixed | Three ways to get a mean cp are compared in the exam-depth notes. |
| 53 | fixed | See 37. |
| 54 | fixed | See 10. |
| 55 | fixed | See 17. The text names mass flow = density × speed × area, and unit t5. |
| 56 | fixed | The last picture is the bag and the two cubic metres, with the formulas below. |
| 57 | fixed | See 22. |
| 58 | fixed | Every question that needs an answer has the story line with a link. The guess says that it is not marked. |
| 59 | fixed | The sense check gives a rough mass for this cabin. |
| 60 | fixed | A litres slip of 10, 100 or 1,000 times names the litres. |
| 61 | fixed | See 17. |
