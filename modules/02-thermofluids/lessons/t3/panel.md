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

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-23 · model: opus · prompt hash: `184be322767e` · cost this run: $20.05
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t3.html (908bfa372a70)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 1 Count the gas in a space | The circles stayed empty through eight finished problems and mastery took eleven, with only two wrong entries; the first three problems were the same workshop tank, and the rule that every type must be done first is cut off behind More, so it feels stuck | Show one progress bar that moves on every finished problem (for example Problem 4 of about 10), say in plain view that the circles start after each type has been tried, and change the machine when a guided type repeats |
| 2 | High | P13 | Unit page, Start the unit | After the crisp-bag hook the main button opens Review, whose first screen is "A take-off speed is 83 m/s. Convert it to km/h", followed by a turbocharger work calculation; the story stops before it starts and a casual learner leaves | Add a clear "Here for the story? Go straight to Watch" link beside Start the unit and at the top of Review, or make Watch the first tap for new visitors |
| 3 | Medium | P1 | Watch, step 10 | The narration says "The story ends here. The rest is the engineer's part." with six steps left, which tells a beginner who wants real understanding to leave | Replace it with an inviting bridge such as "Next: what does it cost to heat this air?" and keep the skip as an optional link |
| 4 | Medium | P1 | Watch, step 12 (gamma) | Gamma is defined and rearranged into cp = γR/(γ − 1) in five short sentences; why it matters and the slow algebra are only in Explain again | Say first that gamma tells how much a gas warms when squeezed, and move the rearrangement to Practise skill 6 or its own step |
| 5 | Medium | P1 | Review, end card | The page promises a link to the lesson for each missed question, but after missing both only Chain unit factors was a link; Work per kilogram from a temperature rise was plain text | Link the t1 skill to its lesson |
| 6 | Medium | P1 | Do, after the prediction and after the hand check | At 1280x800 the hand check needed to pass is below the screen after the prediction, and later the slider above and the answer box below are both out of view when the learner is told to use them | Show a short step line (1 Predict, 2 Check by hand, 3 Find the best) and bring the slider and answer box together when the densities open |
| 7 | Medium | P2 | Practise, skill 1 Count the gas in a space | After 8 finished problems (two of them repeats after slips) the circles still showed 0 of 3, because every new type is guided first and guided answers do not count; a perfect run is about 9 problems per five-type skill and mine took 13, so an impatient learner quits | Let a clean guided answer fill a circle, or skip the guided round after two clean types, and show how many problems are left |
| 8 | Medium | P2 | Watch, steps 4, 6, 10 and 11 on a phone | The caption box shows 3 lines of up to 8 (72 of 192 px), so a muted learner tapping through misses key method such as adding the outside pressure to a gauge reading | Collapse the repeated Watch intro on the phone and give the caption that space, or show the full text when the voice is off |
| 9 | Medium | P4 | Do, brief and pass message | The brief justifies densest air by what the compressor must swallow and marks 3 rows right, but inlet area at a set Mach number goes with √T ÷ p, which is best at 2 rows (0.0797 against 0.0805); this appears only after passing, inside a closed Read more | Say in the brief that the goal is density only, and put the √T ÷ p result (2 rows) in the visible pass message |
| 10 | Medium | P5 | Do, "After row 3 the air gets thinner again" question | After a wrong choice, focus moves to the feedback below the buttons; the next Tab leaves the page content and nothing says to try again, so only Shift+Tab reaches the remaining choices | Move focus to the next open choice as Watch does, or put the feedback before the choices, and add "Try again" |
| 11 | Medium | P5 | Practise, all skills | Focus lands on the problem text with the skill name and method note scrolled off or under the sticky bars at 200% zoom, and "3 · Practise" is the only heading in the problem view, so heading navigation cannot find the skill, method or problem | Make the skill name an h3 and the problem an h4, and land on the skill heading when a skill first opens |
| 12 | Medium | P5 | Unit page and Watch step 1, crisp bag picture | The bag animation loops every 9 seconds forever with no pause control on the page or in the More menu; only the system reduced-motion setting stops it | Add a visible, keyboard-reachable pause button, or stop the loop after one cycle |
| 13 | Medium | P5 | Watch step 8, denser or thinner choice | After a wrong choice, focus moves to the next choice, which is hidden under the sticky top bar while the feedback fills the view, so Enter would pick an unseen answer | Keep the focused choice in view below the sticky bars, or focus the feedback placed just before the remaining choices |
| 14 | Medium | P6 | Practise, mastery rule (seen in skill 2) | Skill 2 showed as mastered after three solo answers although the cold car tyre and the crisp bag were only ever solved as guided problems with the steps named | Let a guided answer unlock a type, but count the type as done only after one clean solo answer |
| 15 | Medium | P6 | Watch step 7, derive density | After the wrong answer RT/p the feedback says "Density is p ÷ (RT). Try again", so the learner copies the formula instead of deriving it | On the first miss say only that it is turned over and ask for its units, and keep the formula for the worked solution |
| 16 | Medium | P6 | Practise skill 2, aircraft tyre after braking | Guided step 2 asks for the hot gauge reading, which the mass let out never uses, so the plan contains an unexplained detour | Remove the step, or ask it as a separate question and say it is not needed for the mass |
| 17 | Medium | P6 | Practise skill 6, first problem | The first task can be cv from γ and R, which needs factorising, while the worked example called "the same method" only substitutes | Start with a pV = mRT rearrangement, and pair each factorising task with a worked example that factorises |
| 18 | Medium | P6 | Watch step 3, guess | Choosing the slower fan gives "Here is what actually happens" followed by a question and "Hold that guess", and the written reply about 84 % of the speed is not shown | Show the reply for the chosen option and drop "Here is what actually happens" when the answer is held back |
| 19 | Medium | P3 | Exam depth, both questions | At 1440x900 the question column is only 331 px wide while the crisp bag picture fills three quarters of the screen, so the question, eight data chips and two answer boxes do not fit together and I scroll between data and answers | Use the wide Practise layout for exam depth and shrink or drop the crisp bag picture there |
| 20 | Medium | P3 | Practise, skill 2 The same gas in a new state | The skill showed as mastered after three solo answers on other types, although I had only met the chained braking tyre problem guided with its four steps named | Require one clean unguided answer on the braking tyre before the skill counts as mastered |
| 21 | Medium | P3 | Practise, all skills | Every skill starts with a worked example and every new type is guided first, so a student who already knows the gas law cannot try problems cold, and skills 2 and 3 took 10 and 9 problems each | Offer a try-it-cold start for each skill that falls back to guided only after a miss |
| 22 | Medium | P3 | Exam depth, question range | Both questions follow the same chain from molar mass to power with the exit temperature given, and there is no question on the isentropic temperature ratio, enthalpy tables or a short derivation, although the notes mention all three | Add one enthalpy-table or show-that question here and link clearly to unit c2 for isentropic exam problems |
| 23 | Medium | P13 | Watch step 10 | The narration says "The story ends here. The rest is the engineer's part." but the step has no link out; the next arrow leads into cp, cv and gamma | Add a card or link at step 10: "Try the cooler (no sums needed)", with the engineer's part as the other choice |
| 24 | Medium | P13 | Watch step 10, caption and picture | When stepped by hand the caption shows 3 lines (90 px of 192 px), so the payoff "the air never left: it is spread out, like the air in your bag" is hidden, and the picture shows only ratio bars | Show the runway and cruise cubes or the bag again with the payoff line, and split the step or shorten its caption so that line is visible |
| 25 | Medium | P13 | Practise, skill 1 | Practise has no story route, unlike the Watch questions and Do; it opens with a dense rules paragraph and a tank calculation | Add one line at the top: "Here for the story? Skip to the cooler" linking to Do |
| 26 | Medium | novice | Practise, skill 1 | Seven problems finished (one a repeat after a slip) before any could fill a circle; the display stayed at three empty circles and said guided answers do not add to the count, which is discouraging | Give clean guided problems a visible reward, such as a bar for the five problem types beside the circles |
| 27 | Medium | novice | Watch step 12 | The picture and caption jump from cp − cp/γ = R to cp = γR/(γ − 1); the missing algebra is only in Explain again, slower | Show the two missing lines on the picture, or split the step in two |
| 28 | Medium | novice | Practise, skill 6 | After R/g the feedback was generic (check it line by line) and the only hint was "Take cv out as a factor", which a rusty adult may not understand | Add a second hint showing γ × cv − 1 × cv = (γ − 1) × cv, and a specific message for R/g |
| 29 | Medium | novice | Watch steps 5 and 9 | The rule to use pascals, cubic metres and kelvin is only in the optional slower explanation, then step 9 gives kPa and invites a 1,000 times error | Put "p in Pa, V in m³, T in K" on the step 5 picture and in its caption |
| 30 | Low | P1 | Practise and Exam depth, left panel | The looping crisp bag keeps moving beside every problem although it has nothing to do with most of them, which pulls attention away | Hold it still after one loop or show a still picture of the current machine |
| 31 | Low | P1 | Practise, skill mastered card | The buttons offer the next skill or the design task but no way to stop, although the page advises one skill per sitting | Add a "Done for today" button that confirms progress is saved and names tomorrow's review |
| 32 | Low | P1 | Do, hand check | The hand answer 2.430 is marked right, then the model shows 2.431 for the same cooler, which looks like a mistake | Compute the shown density from the printed temperature and pressure, or add a note that the last digit differs from rounding |
| 33 | Low | P2 | Do, prediction | At half-sheet height the fixed prediction box covers the facts about half the heat and 6 kPa per row, so a fast guesser predicts without seeing them | Put the two facts above the prediction box in one short line, or open Do at full height |
| 34 | Low | P2 | Practise, calculator on a phone | The equals key sits just below the screen, the tap-to-insert values are further down, and the question has scrolled out of view | Move the given values above the keypad and hide the trigonometry keys by default |
| 35 | Low | P2 | Watch, step 9 exit question | Typing 0.38 is sent back as rounded although it equals 0.380; it is free, but it feels like a trick | Accept 0.38 here with a note that engineers write 0.380 to show 3 figures |
| 36 | Low | P2 | Practise, skill 1 feedback after the first clean guided problem | It says the next problems are on your own, then the next one is labelled New type of problem: guided first | Say that the next type is guided once and that solo problems come after it |
| 37 | Low | P4 | Watch steps 14 and 15, and Exam depth note on mean cp | The core compressors are said to warm the air from 288.15 K, which is the fan face, so 649 kJ/kg includes the fan root; t1 says this but t3 does not, and the Do puts the booster behind the fan | Add that this counts from the fan face and includes the fan root, in Explain again and in the Core compressors symbol entry |
| 38 | Low | P4 | Do, brief | Halving the leftover heat and losing 6 kPa per row are invented, and 6 kPa is about 2.6 % of inlet pressure for one row; only the closed Sources list calls them assumptions | Add to the brief: round numbers chosen for this task |
| 39 | Low | P4 | Practise, cp, cv, R and γ | Burnt-gas problems say "At one temperature, the hot gas behind a burner has cp = 1,226" without giving the temperature, while the carbon dioxide version gives it | State the gas temperature that matches the cp |
| 40 | Low | P4 | Practise, Heating a gas whose cp climbs, turbine type | Says no heat crosses the casing but not that cooling air is left out, at inlet temperatures of 1,480 to 1,650 K | Add "leave out the cooling air" to the problem or its sense line |
| 41 | Low | P4 | Watch steps 5, 8 and 10 | The runway is never called a standard day in the narration, though the 69 degrees, 1.225 kg/m³ and 0.31 all depend on it | Say "on a standard 15 °C day at sea level" once at step 5 |
| 42 | Low | P5 | Practise and Exam depth, rounding advice | The method note says "Keep 4 figures in every step" but the line under the answer says "keep full precision until the last step" | Use one rule in both places |
| 43 | Low | P5 | Watch, long captions such as step 6 | Only three of six caption lines show at 200% zoom, and the scrollable box comes before the player controls, so a keyboard user must go back to it on each long step | Let the caption box grow when zoomed, or add a key that scrolls it from the Next button |
| 44 | Low | P5 | Practise, after a right answer | Focus jumps to "Next problem" but the sense check comes after that button, so keyboard and screen reader users are likely to miss it | Put the sense check before the Next problem button |
| 45 | Low | P6 | Watch step 8, heavier or lighter | All three options mention the low pressure, so the belief that cold air is always denser is corrected before it is tested | Offer plain options first (heavier, lighter, the same), then ask for the reason |
| 46 | Low | P6 | Watch step 12, cp from γ and R | The picture goes from cp − cp/γ = R straight to cp = γR/(γ − 1), and the factorising lines are only in "Explain again" | Add the line cp(γ − 1) = γR to the picture |
| 47 | Low | P6 | Practise, solo problems | A new type is shown guided and then solo with the same story, for example the racing team's nitrogen bottle twice in skill 1, so the solo problem can be matched by memory | Use the other wording for the guided version of a new type |
| 48 | Low | P6 | Review, result line | After a miss it says "look back at: Work per kilogram from a temperature rise" as plain text, although the intro promises a link | Make the skill name a link to unit t1 |
| 49 | Low | P3 | Practise and exam depth, rounding advice | The same screen says keep 4 figures in every step and also keep full precision until the last step | Use one rule everywhere, such as keep at least 4 figures and round only the answer to 3 |
| 50 | Low | P3 | Watch, step 12 | The picture stops at cp − cp/γ = R and the result cp = γR/(γ − 1) appears above it, with the algebra between them only in Explain again | Show the line cp(γ − 1) = γR on the picture before the result |
| 51 | Low | P13 | Watch step 9, exit question | Typing 0.38 gets "Close: that is the answer rounded. Give at least 3 significant figures", though the answer is 0.380; a learner without maths will not guess that a zero is missing | Accept 0.38, or say "Write it as 0.380: the last zero counts as a figure" |
| 52 | Low | novice | Practise, skills 1 to 5 | The same screen says "Keep 4 figures in every step" and "keep full precision until the last step"; skill 5 shows a mean of 1,056 and then uses 1,055.5 | Use one rounding rule everywhere and show the same number in both lines |
| 53 | Low | novice | Do, hand check | 2.430 is accepted as right and then the model shows 2.431 for the same cooler | Add a short note that the difference is rounding of the temperature, or show matching figures |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, kg/s to lb/h \| right \| 20794
  - Review 2, work per kilogram \| wrong \| 611741, left in J instead of kJ
  - Watch step 3, guess \| right \| the air itself is different up there
  - Watch step 7, density formula \| wrong \| p/R*T, brackets missing; the page did not count it as wrong
  - Watch step 8, heavier or lighter \| wrong \| heavier, because cold air is heavy
  - Watch step 9, exit question on cruise density \| wrong \| 0.00038, forgot kPa to Pa
  - Watch step 13, helium gamma \| wrong \| 2.50, divided cp by R
  - Watch step 15, compressor work \| right \| 649
  - Skill 1 worked example, workshop tank \| right \| 2.96
  - Skill 1 guided, workshop tank \| right \| 901.3, 295.15, 3.30
  - Skill 1 guided, spare wheel \| wrong \| 167, forgot litres to cubic metres
  - Skill 1 guided, aircraft cabin \| right \| 296.15, 702
  - Skill 1 guided, nitrogen bottle \| right \| 1941.3, 288.15, 1.02
  - Skill 1 guided, helium blimp \| right \| 302.15, 1209
  - Skill 1 guided again, spare wheel \| right \| 331.3, 286.15, 0.129
  - Skill 1 on own, aircraft cabin \| right \| 136
  - Skill 1 on own, nitrogen bottle \| wrong \| 0.386, forgot the outside pressure
  - Skill 1 on own, helium blimp \| right \| 1193
  - Skill 1 on own, spare wheel \| right \| 0.124, skill mastered
  - Skill 2 worked example, sealed bag \| right \| 1.60
  - Skill 2 guided, sealed bag \| wrong \| 0.793, ratio upside down
  - Skill 2 guided again, sealed bag \| right \| 1.292, 1.55
  - Skill 3 worked example, cruise density \| right \| 0.448, and yes to the sense check
  - Skill 3 guided, cruise density \| right \| 24470, 0.388, and yes to the sense check
  - Skill 3 guided, helium in a pipe \| right \| 293.15, 0.614
  - Skill 6 worked example, cv from gamma and R \| wrong \| R/g
  - Skill 6 first step shown, density ratio \| right \| p2*T1/(p1*T2)
  - Skill 5 worked example, compressor power \| right \| 47.2, after a tester typing error with stale numbers
  - Skill 5 guided, compressor power \| right \| 1052.5, 548.4, 32.9
  - Skill 4 worked example, carbon dioxide gamma \| right \| 1.20, after a tester typing error on an earlier version
  - Do, prediction \| wrong \| 5 rows, the best is 3
  - Do, density by hand \| right \| 2.430
  - Do, sense check ratio \| right \| 1.13
  - Do, best number of rows \| right \| 3
  - Do, why the air gets thinner after row 3 \| right \| each row takes away less heat but costs the same pressure
- Stuck points:
  - Watch step 9 \| Answer was 1,000 times too small; the message said to multiply kPa by 1,000, and that fixed it
  - Watch step 12 \| Could not follow the jump to the cp formula; moved on without fully understanding it
  - Practise, skill 6, cv formula \| R/g was wrong and the feedback was generic; used the only hint, then got R/(g-1)

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 8 | 9 | 7 | 7 | 8 | complete | 1 | $2.43 | `04449520054f` |
| P2 | 8 | 8 | 7 | 6 | 9 | complete | 1 | $3.15 | `51387c833662` |
| P4 | 9 | 8 | 8 | 7 | 9 | complete | 1 | $2.70 | `d977c96dce22` |
| P5 | 8 | 9 | 8 | 8 | 9 | complete | 1 | $2.06 | `7024f717e59a` |
| P6 | 8 | 9 | 8 | 8 | 8 | complete | 1 | $3.05 | `c6ec457b7521` |
| P3 | 8 | 7 | 7 | 7 | 9 | complete | 1 | $2.18 | `fc8a6f872b2e` |
| P13 | 7 | 8 | 7 | 6 | 9 | complete | 1 | $1.64 | `1a54048a8efb` |
| novice | 8 | 9 | 7 | 7 | 9 | complete | 1 | $2.85 | `6b752ee3005d` |

### Status of round 2’s findings

31 fixed · 1 part fixed · 18 shared (LOG.md, “Kit change requests”) · 3 approved rule. The wording still needs the owner.

| # | Status | What was done, or why not |
|---|---|---|
| 1 | part fixed | Each repeated problem tells another story: 3 for the first type of a skill, 2 for the others. The empty circles are the approved rule: three clean answers on your own. The Practise text now says so in its own paragraph. The moving count is the kit’s. Kit request 6. |
| 2 | shared | Kit request 7: whether the story comes first is the owner’s decision. Practise now has a story line (#25). |
| 3 | fixed | “Next: what does it cost to heat this air?” |
| 4 | fixed | Step 12 opens with what gamma tells you. The rearranging is two spoken steps, with its lines on the picture. |
| 5 | shared, solved | Solved on main by #85, not yet merged here. Checked in the browser on a copy merged with bef615d: after two misses, both skill names on the end card are links, to f1-2 and to t1. |
| 6 | fixed | A step line (1 Predict, 2 Check one by hand, 3 Find the best). When the densities open, the slider and the answer box stand together, under the line that says what to do. On a phone the sheet is half high, so the box needs one short scroll. Tested in do.mjs. |
| 7 | approved rule | See 1. |
| 8 | shared | Kit request 9. |
| 9 | fixed | The brief names one goal, the densest air. The pass message says that 2 rows would suit the inlet best, by √T ÷ p. |
| 10 | fixed | The focus goes to the next open choice, and the reply ends in “Try again.” Tested in do.mjs. |
| 11 | shared | Kit request 9. |
| 12 | shared | Kit request 9. |
| 13 | shared | Kit request 9. |
| 14 | approved rule | See 1. |
| 15 | fixed | The first miss asks about units, or about hot gas. The formula stays for the worked solution. |
| 16 | fixed | The hot gauge reading is no longer a step. |
| 17 | fixed | The first problem and its worked example both rearrange pV = mRT. The tasks that factorise come later, with their first line shown and a hint that shows the factorising. The kit shows a worked example only with the first problem. |
| 18 | fixed | The text after the guess answers all three guesses. The player’s own sentence: kit request 10. |
| 19 | shared | Kit request 9. |
| 20 | approved rule | See 1. |
| 21 | shared | Kit request 9. |
| 22 | fixed | A third exam problem: enthalpy table, a row in between, and heat lost through the casing. The notes link to c2. |
| 23 | fixed | See 3. The way out for story readers is the line in Practise (#25). |
| 24 | fixed | The payoff is the first line of the caption, and the two cubic metres are in the picture. |
| 25 | fixed | “Here for the story? Skip to the cooler.” |
| 26 | shared | See 1. Kit request 6. |
| 27 | fixed | cp(γ − 1) = γR is on the picture, before the result. |
| 28 | fixed | R/g has its own reply, and a second hint shows the factorising. |
| 29 | fixed | The units are said in step 5 and stand on its picture. |
| 30 | shared | See 12. |
| 31 | shared | Kit request 9. |
| 32 | fixed | The model now uses the printed temperature, so both say 2.430. 2.430 and 2.431 are both accepted, as before. |
| 33 | fixed | The two facts are in the line of the prediction box itself. |
| 34 | shared | Kit request 9. |
| 35 | shared | Kit request 9. |
| 36 | shared | The text is in practice.js. Kit request 11. |
| 37 | fixed | In “Explain again” of step 15, and in the symbols list. |
| 38 | fixed | “The numbers are round ones, chosen for this task.” |
| 39 | fixed | Burnt gas has its temperature, and cp is the one at that temperature. γ is worked out from it and the course’s R. |
| 40 | fixed | “Leave out the cooling air.” |
| 41 | fixed | “On a standard day” in step 5. “Explain again” says 15 °C at sea level. |
| 42 | fixed | Ours: it now says “Keep full precision, or at least 4 figures, until the last step.” |
| 43 | shared | Kit request 9. |
| 44 | shared | Kit request 9. |
| 45 | fixed | Heavier, lighter, the same. The reasons come in the replies. |
| 46 | fixed | See 27. |
| 47 | fixed | See 1. |
| 48 | shared, solved | See 5. |
| 49 | fixed | See 42. |
| 50 | fixed | See 27. |
| 51 | shared | See 35. |
| 52 | fixed | See 42. The mean is always a whole number now, so both lines show the same. |
| 53 | fixed | See 32. |
