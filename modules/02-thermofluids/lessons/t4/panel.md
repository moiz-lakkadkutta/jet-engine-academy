# t4 persona panel

Written by `node tools/panel.mjs --unit t4` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `7339e6dbb6b8` · cost this run: $27.98
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t4.html (6a82d5693ae2)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | Blocker | P4 | Do, brief and closing explanation | Says the air in the duct is "squeezed" above 100 m/s and "squeezed a little" at 3.4 m, but air accelerating from a still hall expands (about 1.173 against 1.225 kg/m3), so the stated cause of the 3.3 % error is backwards | Say the air spreads out and gets thinner as it speeds up, so the rule reports too much flow; keep "squeezed" only for air that stops in the tube's mouth |
| 2 | Blocker | P6 | Practise, t4.derive, fall in pressure (third problem of the last mission) | The keys show Vθ₁ and Vθ₂ for plain speeds V₁ and V₂, and a correct answer typed with V1 and V2 gets the note "V₁ and V₂ were read as Vθ₁ and Vθ₂, the swirl... next time type Vt1 and Vt2", which is wrong for a straight duct | Let the unit set its own symbol names so keys, help line and note say V₁ and V₂, and drop the swirl note where the question has no swirl |
| 3 | Blocker | P3 | Practise, Rearrange the pressure rules (fall in pressure) | Keypad and help line show Vθ₁ and Vθ₂ although the problem uses V1 and V2, and a correct answer typed with V1 and V2 gets the note that they were read as the swirl and to type Vt1 and Vt2 next time, which is wrong physics for Bernoulli | Let a unit override the shared labels (kit/lesson/player.js:263 and the vTip note at line 302) so t4 shows V₁ and V₂ and never gives the swirl note |
| 4 | High | P1 | Practise, t4.derive (V1 and V2 problems) | Keys and help say Vθ₁, Vθ₂ and Vt1, Vt2 while the question and picture say V₁, V₂; the correct answer 0.5*r*(V2^2-V1^2) gets "V₁ and V₂ were read as Vθ₁ and Vθ₂, the swirl… next time type Vt1 and Vt2" | Let a unit switch off the swirl naming, so keys, help and replies here say V₁ and V₂ and the note never shows |
| 5 | High | P1 | Watch, steps 5 and 8 | Both sums need g = 9.81, but the value is not in the question, picture, caption or either hint; it is only in Explain again, Symbols or the worked solution | Show g = 9.81 m/s² in step 3's picture and add it to the question text of steps 5 and 8 |
| 6 | High | P2 | Practise, t4.derive, fall in pressure from V1 and V2 | The symbol keys and help line show Vθ₁ and Vθ₂ and suggest typing Vt1 Vt2, while the question uses V1 and V2; these swirl symbols are never taught in this unit | Let a unit override the shared name map in kit/lesson/player.js line 263 so V1 and V2 print as V₁ and V₂ here |
| 7 | High | P4 | Practise, Rearrange the pressure rules, fall in pressure p1 - p2 | The correct answer r*(V2^2 - V1^2)/2 gets the note "V1 and V2 were read as Vθ1 and Vθ2, the swirl... next time type Vt1 and Vt2", which is false here and contradicts the question's own symbols | Make LP.vTip in kit/lesson/player.js fire only where the question really has a swirl speed, and add a t4 test for it |
| 8 | High | P5 | Do, live model slider | After a wrong answer of 3.3 m, moving the slider by arrow keys to 3.6 m left the live stage caption at "3.3 m: The air runs at 101.2 metres per second, over 100" while the picture and slider said 85.0 m/s (91-stale.png) | Update the stage caption from the current slider value on every change, and keep it out of the live region while the slider has focus so it is not spoken twice |
| 9 | High | P6 | Practise, all five missions | Every mission finishes without one unaided problem: the first leaves only the last step, the next two name every step or give the starting equation, even for a learner who makes no mistakes | Make the third problem of each mission "on your own", and do not count the worked example as 1 of 3 |
| 10 | High | P6 | Practise, mission problem order | The "twice the reading is twice the speed" problem and the unguided narrow-place pressure problem are left out of the missions and appear only in extra practice, so most learners never face these target misconceptions there | Put the twice problem in the speed mission and the gauge problem in the narrow-place mission |
| 11 | High | P3 | Unit page, Exam depth | t4 has no Exam depth part although t2 has one; no two-fluid manometer, ρgz problem, discharge coefficient calculation or compressible correction | Add an optional Exam depth part with a Venturi and differential manometer, Bernoulli with height, a discharge coefficient and the first compressible correction |
| 12 | High | P13 | Unit page, "Here for the story? Go straight to Watch" | The story link skips the Paris 1732 opening, which only "Start the unit" plays; the story seeker lands on a grey line drawing, and step 8 then mentions "Pitot's two tubes" without any introduction (story-link.png) | Play the opening on this link too, then go to Watch step 1 |
| 13 | High | P13 | Review, first question after the opening | Straight after the film the learner must convert 195 kN to pounds-force, which has nothing to do with the river or the tube; a casual viewer leaves here (check1.png) | Send "Let's go" to Watch first, or offer a clear "Skip to Watch" button above the check |
| 14 | High | novice | Practise skill 5, fall in pressure formula (third problem) | The question and picture use V1 and V2, but the keypad offers only Vθ₁ and Vθ₂, and a right answer typed with V1 and V2 is told they "were read as Vθ₁ and Vθ₂, the swirl... next time type Vt1 and Vt2"; swirl is never mentioned in this unit (p19a.png, p20.png) | Use V₁ and V₂ on the keypad, in the helper line and in the feedback for this unit, and remove the swirl note |
| 15 | Medium | P1 | Do, hand step 3 (fall in pressure) | After "Right. 122.4 m/s" the given speed is "122.0 m/s", and the worked line prints ½ × 1.225 × 122.0² = 9,180 Pa, which is really 9,116 Pa | Carry 122.4 m/s into the given and the worked line, so the printed sum is true |
| 16 | Medium | P1 | Practise, guided steps in t4.speed (aloft) and t4.throat (meter) | Using sea-level density, or leaving out V₁, gets only "Check this step's calculation", though named messages for both slips exist on the final answer | Add the same named traps to the V² step and to the narrow-part speed step |
| 17 | Medium | P1 | Practise, t4.throat third problem (air meter) | The first step is labelled only "1 − (A₂ ÷ A₁)²" with no reason; Watch shows this formula only in the reply after step 11, so a rusty learner copies without understanding | Name the step in words, add one line on why the 1 and the square appear, or move this type out of the first three |
| 18 | Medium | P1 | Unit page after finishing everything | With all seven parts built and the Do passed, Practise has no tick and reads "0 of 5 skills mastered, 3 of 22 problem types done", which feels like failure | Lead with "5 of 5 missions done" and a tick, and show mastery as a separate optional goal |
| 19 | Medium | P2 | Practise t4.derive and Watch step 7 | √2D/r, the natural phone entry with the √ key, is counted wrong with only a generic scratch pad message, while D/rg gets a free bracket note | Detect a root over only the first factor and reply that everything under the root needs brackets, not counted as wrong |
| 20 | Medium | P2 | Practise, guided problems | The right final answer typed in the first box is recognised but every step must still be typed; the same answer to 2 figures (0.94 on the boat problem) counts as a miss | Accept a correct final answer and fill in the steps, and recognise it at 2 figures too |
| 21 | Medium | P2 | Practise t4.speed, helicopter problem | Using sea-level density, the slip this problem is built to catch, gets only a generic check-this-step reply because the named trap sits on the last step | Add the sea-level density trap to the V² step |
| 22 | Medium | P2 | Practise, sense checks in all number skills | The sense check gives the range of all random versions, such as About 65 to 4,950 Pa after an answer of 963 Pa, so it reads as nonsense and checks nothing | Compare with the learner's own number, or label the range as typical for this kind of machine |
| 23 | Medium | P2 | Watch step 10 on a phone | With the voice off the reply says only Listen to the reason, the caption box shows three lines, and Continue sits right there, so the key idea is easy to skip | Put the one-line reason in the reply itself: same kilograms, so faster, so lower pressure |
| 24 | Medium | P2 | Practise t4.throat, paint booth problem | The first box asks for a bare 1 − (A₂ ÷ A₁)² with no reason; Watch gives it only at the end of one reply and the skill intro leaves it out | Add one line above the box saying V₁ is replaced by V₂A₂/A₁, and name the step share of ½ρV₂² that shows as the fall |
| 25 | Medium | P4 | Do, live model | "Air flow, from the reading" shows exactly 1,060 kg/s at every diameter, even at 122.4 m/s marked as over the limit, because it converts the ideal fall straight back, so the rule never appears to drift | Compute the reading with the full gas law and show the flow the simple rule would report, or remove the row |
| 26 | Medium | P4 | Practise, Read a U-tube, mercury problems | Oil-pressure and steam-engine gauges ignore the oil or condensed water above the mercury; with filled lines the marked answer is 6 to 7 % too high against a 1 % tolerance, and the intro excuses only the weight of a gas | Use a gas-pressure story, or state that the lines hold only gas |
| 27 | Medium | P4 | Unit page notation table and Practise, Pressure below a surface | Absolute and gauge pressure are never named; the unit says only "counted from empty space" and "above the outside air", and D is not linked to Δp | Add absolute pressure, gauge pressure and D = Δp to the notation table and name the terms once in the skill intro |
| 28 | Medium | P5 | Practise, guided problems | Focus starts on the question and the first Tab stop is "Show how", so Tab, type, Enter opened the help and two answers were marked "Right, with a hint" (71-col2.png) | Put the answer box before "Show how" in the tab order in every layout, or apply the existing skip in practice.js line 150 to the open-at-the-question path too |
| 29 | Medium | P5 | Do, hand checks and final answer | Accessible names leave out the unit ("Speed =", "Fall =", "Narrowest duct ="), unlike Watch and Practise, and I answered the pressure in kPa instead of Pa | Add the unit to each input's accessible name, for example "Speed in m/s", and link the givens with aria-describedby |
| 30 | Medium | P5 | Do, slider step buttons at 200% zoom | The labels wrap in the middle of the number: "−0." over "5" and "+0." over "1" (83-model.png) | Stop these labels wrapping and let the row of buttons wrap or widen instead |
| 31 | Medium | P5 | Watch, steps 5 and 11 | Answering before the narration ends freezes the picture, so step 5 stays an empty U-tube while the reply talks about four times the step (30-step5-right.png, 48-step11.png) | When an answer is given, jump the picture to its finished state, as reduced motion already does |
| 32 | Medium | P6 | Practise, mission badges and t4.speed | Badges claim "and the depth" and "into a speed, and back", but the depth mission never asks for a depth and no speed problem type asks for a pressure from a speed, which the exit task requires | Add a speed-to-pressure problem type and use the water tower in the depth mission, or reword the badges |
| 33 | Medium | P6 | Practise, t4.speed, guided high-altitude problem | Using sea-level density, the mistake the problem is built to catch, gets "Check this step's calculation" because the named message exists only on the final answer | Add the wrong-density message to the V² step, and check other guided steps for the same gap |
| 34 | Medium | P6 | Watch, steps 9 and 11 | The solved formula stands in large type above the question, so the exit question only tests putting numbers in | Hide the formula until the learner answers or asks for a hint |
| 35 | Medium | P6 | Do, live model | After fully named hand steps the slider shows a tick or cross at each size, so the answer can be found by dragging, without working back from 100 m/s to a diameter | Ask for the diameter at 100 m/s by hand before the model opens, then use the model to confirm it |
| 36 | Medium | P6 | Practise, sense checks | The sense check is a range shown after the answer, so the learner never makes one although the exit task asks for it | Before some answers, ask for a quick estimate or which of three sizes is reasonable |
| 37 | Medium | P3 | Watch step 6 and the notes on the unit page | The conditions for Bernoulli leave out steady flow; only no friction, one path and air not squeezed are given | Add steady flow to the narration, the recap and the notes |
| 38 | Medium | P3 | Practise, all five missions | Every mission finishes on worked, guided or first-step-shown problems, so all parts are built with no unguided problem; the first one in The narrow place was problem 6 | Make the third problem of each mission unguided, or offer a direct route to on-your-own problems |
| 39 | Medium | P3 | Practise, Speed from a tube (high-altitude problem, guided) | Using sea-level density in the V² step gives only the generic reply to check this step's calculation, though this is the mistake the problem is built around | Add the sea-level density slip to the V² step, not only to the final answer |
| 40 | Medium | P3 | Do, The fall in pressure | The task confirms 122.4 m/s, then gives speed = 122.0 m/s for the next step and accepts 9,180 Pa, while 122.0 gives 9,116 Pa | Carry 122.4 m/s forward as the given |
| 41 | Medium | P13 | Watch step 7, the formula for V | A learner with school maths only must type a rearranged square-root formula in the middle of the story, and the way to skip shows only after trying to leave (w07.png) | Show a visible "Just show me" button from the start, with a plain sentence such as "four times the push is twice the speed" |
| 42 | Medium | P13 | Watch step 2, guess at the tube's mouth | The answer is a paragraph and the picture does not change, so the central idea that the air stops is not shown until step 7 (w02b.png) | After the guess, animate air filling the tube and stopping at the mouth |
| 43 | Medium | P13 | Do, reopening the page | Reopening after the four hand sums and the correct duct size, before the closing question, lost everything and asked for the prediction again | Save each finished hand step and restore it on return |
| 44 | Medium | novice | Practise skill 4, paint booth problem | Step 1 is the bare expression 1 − (A₂ ÷ A₁)² with no reason, the worked example never shows it, and leaving it out of step 2 gives only "Check this step's calculation" (p14b.png) | Add a line saying where the factor comes from, and a specific message for the answer that leaves it out |
| 45 | Medium | novice | Watch step 7, write the speed V | Rusty learners must rearrange a formula with a square and a half before any worked rearranging, and sqrt(D/2r) gets only "Check it line by line on the scratch pad" (w6b.png) | Show the first line (2D = ρV²) before asking, and give the same brackets reminder that Practise gives |
| 46 | Medium | novice | Unit page after finishing | After all missions and the design task the page says "0 of 5 skills mastered, 6 of 22 problem types done", which feels like having achieved nothing (e2.png) | Lead with 7 of 7 missions done and show mastery as an optional extra with one small goal for tomorrow |
| 47 | Medium | novice | Practise skill 3, Turn a push into a speed | The badge says "You can turn a pressure difference into a speed, and back", but all three problems I got went from pressure to speed only; the first tube-style pressure from a speed was in the Do task | Include one speed to pressure problem in the first three |
| 48 | Low | P1 | Opening into Review | "Let's go" jumps from Paris 1732 to a kN to pounds-force conversion, and two misses end with "Right on the first try: 0 of 2" | Add one bridging line on why these two skills matter here, and say what was got right in the end |
| 49 | Low | P1 | Practise, sense checks | They give a range for all versions of a problem, such as "About 9 to 40 kPa", so they don't check the learner's own number | Give a quick estimate from the learner's own values, such as 1.4 m × about 8 kPa per metre |
| 50 | Low | P2 | Watch and Practise, rounding | Watch accepts 3.9 for 3.92 and 1.5 for 1.50, but Practise refuses 0.94 for 0.9396 and asks for 0.940 | Use one rule in both, and accept a value within tolerance when only a final zero is missing |
| 51 | Low | P2 | Do, hand steps | The reply says 122.4 m/s but the next step lists the speed as 122.0 m/s | Carry 122.4 forward, or show 122 and say it is rounded to 3 figures |
| 52 | Low | P2 | Practise t4.throat, hints | Opened hints are numbered 1 and 2 directly above steps also numbered 1 and 2, so two different lists look like one | Label them Hint 1 and Hint 2 |
| 53 | Low | P4 | Do, final explanation | "5 mm wrong is 3.0 % of the step, not 0.9 %" stops at the pressure reading, though the flow error is only half that because flow goes with the square root | Add that the error in the kilograms is about half, 1.5 % against 0.45 % |
| 54 | Low | P4 | Practise, The narrow place and Speed from a tube | Some stories do not fit their number ranges: a "small jet engine" with a duct up to 2.4 m2 and 270 kg/s, and a racing bicycle in air at up to 96 m/s | Limit the ranges for each story or change the machine |
| 55 | Low | P5 | Watch, step 10 | "Right. In the narrow part." is put in the live region and then removed at once by the replay, so a screen reader may cut it off or miss it | Keep the reply in the live region until it has been read, or put it at the start of the caption |
| 56 | Low | P5 | Practise, step answer boxes | The accessible name repeats the unit: "Pressure in kPa in kPa", "Pressure in pascals in Pa" | Leave out the added unit when the step's label already names it |
| 57 | Low | P5 | Review, on opening | The focused heading "1 · Check what you already know" sits half under the top bar (07-opening-card.png) | Add scroll margin to part headings equal to the height of the top bar |
| 58 | Low | P5 | Watch, chapter label on the picture | "Chapter 1 of 4 · A tube on the nose" is 14 px text at half opacity on dark blue and is hard to read with low vision (20-watch.png) | Use the brighter secondary ink already used for the picture labels |
| 59 | Low | P6 | Do, hand step 3 | The page confirms 122.4 m/s and then gives the speed for the next step as "122.0 m/s", which looks like an error and shows a false digit | Carry 122.4 forward, or print 122 |
| 60 | Low | P3 | Watch and Practise wording | Static, dynamic and stagnation pressure, manometer and Venturi appear only in the fold on the unit page | Name each term once in Watch or in the skill introductions |
| 61 | Low | P13 | Do, hand sum 3 | The page confirms "140.5 m/s" and then gives "speed = 141.0 m/s" for the next sum, which looks like a mistake (d2.png) | Carry 140.5 forward, or write 141 with a note that it is rounded |
| 62 | Low | P13 | Practise, introduction | The rules on missions, clean answers, guided problems and mastery come as one long paragraph behind "More" | Keep "three right answers build a part" and move the mastery rules to the progress section |
| 63 | Low | novice | Practise skill 3, helicopter problem | Watch accepted 80 and 1.5, but Practise sent back 90 as only 2 significant figures and wanted 90.0; not counted as wrong but it broke the flow | Accept a whole number whose missing figure is a zero, or use the same rule in Watch |
| 64 | Low | novice | Do, speed and fall steps | It says "Right. 122.4 m/s", then lists speed = 122.0 m/s, then answers my 9,120 with "Right. 9,180 Pa", so I wondered which number was correct (d3.png) | Carry one value through the steps, or say that rounding explains the gap |
| 65 | Low | novice | Practise sense checks | Ranges are very wide, such as "About 29 to 390 kPa" for one diver at 18.7 m, so they do not help me check my own answer | Give a quick estimate for the numbers in this problem |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, m/s to km/h \| right \| 288
  - Review 2, density from pressure and temperature \| wrong \| 0.000383 after one hint, forgot kPa to Pa
  - Review 2, sense check \| right \| yes, well under half
  - Watch step 2, guess what the air does \| wrong \| flows in and out at the back
  - Watch step 4, wide or thin tank \| wrong \| bottom of the wide tank
  - Watch step 5, U-tube 400 mm \| wrong \| 3924, in Pa not kPa
  - Watch step 7, write V \| wrong \| sqrt(D/2r)
  - Watch step 8, river speed \| wrong \| 1.06, forgot the half
  - Watch step 9, aircraft speed \| right \| 80
  - Watch step 10, where pressure is lowest \| wrong \| in the wide part
  - Watch step 11, fall in pressure \| wrong \| 245, subtracted before squaring
  - Practise skill 1, diver in sea water \| right \| 188 kPa
  - Practise skill 1, jet fuel tank \| right \| 25365 Pa then 25.4 kPa
  - Practise skill 1, diver's computer \| wrong \| 261927 in the kPa box
  - Practise skill 2, air filter \| right \| 610 Pa
  - Practise skill 2, test rig step \| wrong \| 0.000465 m, forgot kPa to Pa
  - Practise skill 2, mercury gauge \| right \| 14074 Pa then 14.1 kPa
  - Practise skill 3, wind tunnel speed \| right \| 55.1 m/s
  - Practise skill 3, boat speed \| wrong \| V² = 6.867, forgot the half
  - Practise skill 3, helicopter \| right \| 8099 then 90, asked to write 90.0, not counted as wrong
  - Practise skill 4, fan and duct flow \| right \| 25.2 kg/s
  - Practise skill 4, wind tunnel fall \| wrong \| 2383 Pa, left out V₁
  - Practise skill 4, paint booth flow \| wrong \| 71.5 m/s, left out the 0.84 factor
  - Practise skill 5, depth h \| right \| D/rg, asked for brackets without penalty, then D/(rg)
  - Practise skill 5, speed V \| right \| sqrt(2D/r), remembered from Watch
  - Practise skill 5, fall in pressure \| right \| 1/2*r*(V2^2-V1^2)
  - Do, prediction of the duct \| wrong \| 3.0 m, a guess
  - Do, duct area \| wrong \| 28.3, used the diameter as the radius
  - Do, speed in the duct \| wrong \| 150, left out the density
  - Do, fall in pressure \| right \| 9120 Pa
  - Do, step of water \| right \| 936 mm
  - Do, narrowest duct \| right \| 3.4 m, using the live model
  - Do, why not a wider duct \| right \| the reading would be small
- Stuck points:
  - Review 2, density \| Did not know the formula; hint 1 gave it, then the feedback pointed out the kPa slip
  - Watch step 7, write V \| Could not rearrange the formula and the feedback did not say what was wrong; used both hints and the worked solution
  - Practise skill 2, test rig step \| Going backwards from pressure to height; the kPa message and Show how got me through
  - Practise skill 4, paint booth flow \| Did not understand the 1 − (A₂ ÷ A₁)² factor and got a vague message; hint 1 and Show how gave the line, which I copied without fully understanding
  - Do, duct area \| Did not remember the area of a circle; the feedback and the hint gave π × diameter² ÷ 4

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 7 | 6 | complete | 1 | $3.76 | `fdf5a078cdc3` |
| P2 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $3.23 | `9136a637eae2` |
| P4 | 9 | 7 | 8 | 7 | 6 | complete | 2 | $5.22 | `669f7543388a` |
| P5 | 8 | 8 | 8 | 8 | 7 | complete | 1 | $3.38 | `8a05278e19fa` |
| P6 | 8 | 7 | 8 | 7 | 5 | complete | 1 | $3.40 | `76e4432876ef` |
| P3 | 8 | 5 | 8 | 6 | 6 | complete | 1 | $3.43 | `bc8c4f7d4d9e` |
| P13 | 7 | 8 | 6 | 6 | 8 | complete | 1 | $2.56 | `c35d440b434e` |
| novice | 7 | 8 | 8 | 8 | 7 | complete | 1 | $3.00 | `02674b15ab70` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `7339e6dbb6b8` · cost this run: $25.05
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t4.html (f752bdc3db02)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, t4.throat intro | The mission opens with a dense paragraph (two rules, a substitution, ½ρV₂² × (1 − (A₂ ÷ A₁)²), Venturi) that its first problem, air from a still room, does not need; the panel also opens scrolled mid-paragraph with the title and count hidden (p09.png) | Cut the intro to two short lines, show the area-ratio formula only with the meter problem, and open the panel at the skill title |
| 2 | High | P4 | Do, live model table | At 3.4 m it shows a fall of 5,564 Pa and 567 mm beside "Air flow our rule would report (true: 1,060) 1,095 kg/s", but 5,564 Pa in the rule gives 1,060; the 1,095 comes from the real fall of 5,936 Pa, which is shown only in a fold after the pass | Show two labelled columns, by our rule and real with air squeezed, each with speed, fall and water step, or add the real fall next to the 1,095 |
| 3 | High | P6 | Practise, all five missions | A mission finishes without one unaided problem: a mistake-free U-tube run went worked, guided, guided, then "Mission finished", and the first of the three right answers can be only a division by 1,000, although the page promises "then on your own" and the home then says "You can..." beside "0 of 5 skills mastered" | Make the third problem of each mission on your own, with one answer box and no step labels, and do not count the worked example as 1 of 3 |
| 4 | High | P6 | Do, live model and final answer | The narrowest duct is found by moving the slider until it prints "✓ 100 or less" (one press of +0.5 from 2.9 m gave the answer 3.4 m), so the learner never turns the 100 m/s limit into an area and a diameter, and never goes from a water step to kg/s although the end card claims it | Before the model opens, ask for the smallest area and diameter at 100 m/s by hand, use the model only to confirm, and add one step from a given water step to kg/s |
| 5 | High | P3 | Unit page, Exam depth | The unit has no exam-depth part although t3 has one; Bernoulli with height, two-liquid or sloping manometers, a discharge coefficient in a sum and the 1 + M²/4 correction are never practised | Add an optional exam-depth part with three multi-step questions on these topics |
| 6 | High | P13 | Unit page, "Here for the story? Go straight to Watch." | The link for story seekers skips the Pitot opening, and Watch step 8 then mentions "Pitot's two tubes" to someone who never met Pitot | Play the opening when this link is tapped, and introduce Pitot in a few words at step 8 |
| 7 | Medium | P1 | Unit page and Practise after all missions | Right after "The wind tunnel is running" the page says "0 of 5 skills mastered, 1 of 23 problem types done", and the main button leads to "Types of problem done: 0 of 5, At least 7 more problems", so 15 finished problems feel worth nothing (e01.png) | Lead with what was finished, call mastery an optional second round, and offer one small dated step such as "Tomorrow: 1 skill, 5 min" |
| 8 | Medium | P1 | Do, live model | At 3.4 m it shows a fall of 5,564 Pa and "Air flow our rule would report 1,095 (true: 1,060)", but 5,564 Pa put into the rule gives 1,060; the real fall of 5,936 Pa is named only in a closed fold after the pass | Show the real reading beside the rule's reading in that row, or move the row into the explanation after the pass |
| 9 | Medium | P1 | Practise, sense checks in number skills | The sense check gives the range of all possible problems, for example "About 135 to 398 kPa" for an answer of 206 kPa, so it does not teach how to check your own number although the exit task asks for it | Use a quick estimate from the problem's own numbers, for example "11 m of water is about 110 kPa, plus about 100 for the air" |
| 10 | Medium | P1 | Watch, step 11 | One step carries mass flow, areas, air from rest and air already moving, then a sum; the answer box is ready while the picture shows only "kg each second", and the Right reply adds a new area-ratio formula without steps (w11.png, w11b.png) | Split the step in two, show the fall formula when the question opens, and move the backwards formula to Explain again |
| 11 | Medium | P1 | Practise, t4.depth water tower step 1 | Answering 9,810 in the kPa box gives "check the k (kilo) prefixes, for example kJ against J", an energy example in a pressure problem | Add a trap for this step: "That is in pascals. Divide by 1,000 for kPa." |
| 12 | Medium | P2 | Practise, all number missions | Every mission problem is pre-split into steps, so a mission can finish with no solo problem; the correct final answer 37.8 typed in step 1 was refused, and on skill 3 the first unsplit problem was the eighth | Make the third mission problem a solo one with a single answer box, and bring the steps back only after a miss |
| 13 | Medium | P2 | Watch step 6 and other long steps, phone with sound off | The caption shows three lines and cuts the key Bernoulli sentence and its conditions; opening it covers the picture | Show the caption sentence by sentence, or put the key sentence and conditions in the first three lines |
| 14 | Medium | P2 | Practise, Read a U-tube, guided steps | Forgetting mm to m gives "check the k (kilo) prefixes, for example kJ against J", and using water's density for mercury gives only "Check this step's calculation", though better messages exist on the final answer | Copy the final-answer slip messages onto the matching guided steps and let them win over the generic 1,000 times message |
| 15 | Medium | P2 | Practise, after a finished mission | Extra practice on skill 3 opens with 0 of 6 types done and "At least 8 more problems" after three right answers, which feels like starting again | Show the mission as credit first and give a small next goal, such as one clean problem today |
| 16 | Medium | P4 | Do, closing answer | The limit of 100 m/s is checked with the constant-density speed of 95.3 m/s; with the full gas law the air at 3.4 m runs at 99.5 m/s, so the answer holds by only 0.5 m/s and the page never says so | Add one sentence to the closing text: the real speed is 99.5 m/s, still under 100 but close |
| 17 | Medium | P4 | Watch step 12, Explain again and recap | "Up to about 100 metres per second you can trust it" gives no accuracy; a speed tube is about 1 % high there, but the same rule as a flow meter is already 3.3 % high at 95 m/s | State the accuracy for each use and say that the flow error is larger because the density in the duct falls |
| 18 | Medium | P4 | Watch step 4 and Practise t4.depth width problem | "Each square metre carries only the water straight above it" is true only for straight walls and fails for a wide tank on a thin pipe, such as the water tower in Practise | Limit the reason to straight-sided tanks and add that water at one level in connected still water has one pressure, whatever the shape |
| 19 | Medium | P4 | Watch steps 6, 10 and 11, pressure bars | Bars drawn from a baseline show the pressure falling by about half, while the 980 Pa of step 11 is about 1 % of atmospheric pressure; no scale note is shown | Add "not to scale" or a broken bar, or label the bars as pressure above a chosen level |
| 20 | Medium | P5 | Watch, steps 1 and 3-13 at 200% zoom | The lesson text is cut to two lines (step 6 needs nine); "Show all the text" is ten more Shift+Tabs back from the step 11 answer box, covers part of the picture and closes again at every step | Show the full text at this size, or remember that it was opened, and place the button next to the step controls in focus order |
| 21 | Medium | P5 | Do, after the last question | Focus jumps to "Practise one skill" at y=440-484 in a 450-high window, so only about 10 px of the focused button shows, and it skips past "The full answer" | Scroll the focused link fully into view, or put focus on the reply so the full answer comes next |
| 22 | Medium | P6 | Practise, t4.throat third mission problem (pressure in the narrow place) | The check of the belief "narrow means higher pressure" labels its first box "How far it falls", which gives the direction away; the brief calls this problem unguided | Ask it without step labels, or use a neutral label such as "Change in pressure" and ask first whether it is higher or lower |
| 23 | Medium | P6 | Do, live model readings | At 2.9 m the model shows a fall of 10,512 Pa and "Air flow our rule would report: 1,135 kg/s", but our rule applied to 10,512 Pa gives 1,060 kg/s; the flow uses a different compressible fall that is not shown until a fold after the task | Show the real fall beside the reported flow with one line on why they differ, or move that row to the closing explanation |
| 24 | Medium | P6 | Watch, steps 8 and 9 | The harder two-stage river sum (mm to Pa to speed) comes before the one-step aircraft sum, and no speed from a pressure is worked with numbers before either | Work one short speed example in step 7's reply, or ask the aircraft sum before the river sum |
| 25 | Medium | P6 | Watch, step 12, and Do | The limit of the rule is only told: step 12 asks nothing, and in the Do the model's tick or cross applies the limit for the learner, although the exit task includes using one limit | Add one quick question at step 12, such as which of three speeds the rule can be trusted for, or whether the rule reads too high or too low at cruise |
| 26 | Medium | P3 | Practise, t4.throat | The mission finished without the Venturi meter problem (two areas and a pressure fall to kg/s), the most exam-like type; it came only after reopening the finished skill | Make the Venturi meter the third problem of the mission, or say at the finish that this type is still waiting |
| 27 | Medium | P3 | Practise, t4.derive | The page promises to derive the formulas, but the problems state the law and guided ones print the starting line, so it is only rearranging; no type asks for the Venturi mass flow with both areas | Add one derivation from Bernoulli and continuity to the mass flow, with the assumptions chosen by the learner |
| 28 | Medium | P3 | Watch, step 10 | Three dashed streams enter the duct but only the middle one crosses the narrow part, which contradicts the answer that the same kilograms must get through | Draw all three streams through the narrow part, closer together and with longer dashes |
| 29 | Medium | P3 | Do, prediction and hand sums | A learner who solves for the diameter directly and predicts 3.4 m is told only that it is close to the limit and is sent to sums at 3.8 m; the inverse sum is never asked for or credited | Offer a hand step that finds the smallest area and diameter from the flow and 100 m/s, or credit it after the pass |
| 30 | Medium | P13 | Opening to Review | Right after "So how can a tube feel speed?" the main path asks for a kg/s to lb/h conversion and a gas-law density, so the mood breaks and a casual learner leaves | Lead from the opening into Watch, or offer "Watch first" beside the check |
| 31 | Medium | P13 | Watch step 2 | After the guess, the text says the air stops but the picture stays the same runway drawing, so the key idea is told and not shown until step 7 | After the guess, animate air filling the tube and stopping at its mouth |
| 32 | Medium | P13 | Watch step 7 | A no-maths viewer must type a square-root formula with brackets, and nothing says it can be skipped | Add a visible "Show me and go on" choice, or let the learner pick the formula from three |
| 33 | Medium | P13 | Practise skill 4, The narrow place | The intro is about ten dense sentences with the area-ratio formula, but the first problem needs only the still-room case | Show only the still-room rule first and bring in the area-ratio formula when a problem needs it |
| 34 | Medium | novice | Watch steps 6 and 7 | Step 6 packs energy per cubic metre, pascal as joule, the rule and four conditions into one caption, then step 7 asks for V from D = ½ρV² with no rearranging example; I got it wrong | Split step 6 in two and show one short rearranging example before step 7 |
| 35 | Medium | novice | Practise skill 4, The narrow place | The opening paragraph gives two rules, a substitution, the area-ratio formula and the word Venturi before a first problem that does not need the area ratio | Show only the still-room rule first and bring in the area-ratio formula when a problem needs it |
| 36 | Medium | novice | Do, area of the duct | The task needs the area of a circle, which this unit never recalls; I used the diameter as the radius and needed the feedback and Hint | Add a one-line reminder of area from diameter, or a circle-area question in Review |
| 37 | Medium | novice | Do, whole task | The story says you get the speed from the reading, but every hand step goes from speed to pressure to water step, and the final duct can be found by clicking +0.1 until the tick shows | Add one hand step that gives a water step and asks for the speed and the kg/s |
| 38 | Low | P1 | Practise, t4.derive speed | Typing sqrt(D/2r) gets only "Check it line by line on the scratch pad", though the slip of putting the 2 below has its own reply when typed as sqrt(D/(2*r)) | Catch D/2r with the same bracket reminder or the same named reply |
| 39 | Low | P1 | Review, question 1 (f1 units) | Multiplying by 4.4482 instead of dividing gives only "Check your working", a cold start on the first question of the unit | Name the slip: "One lbf is more than one newton, so the number must get smaller: divide." |
| 40 | Low | P2 | End of the Do, Practise one skill | The button opens an already finished formula problem whose main button is "Next mission: Measure ESN 011's breath", the task just passed | Open a fresh problem in the weakest skill and hide the Do button once the Do is passed |
| 41 | Low | P2 | Practise against Watch, rounding | Watch accepts 1.5 for 1.50 and 3.9 for 3.92, but Practise stops 2.7 and asks for 2.70 | Accept a dropped trailing zero when the value is right to 3 figures |
| 42 | Low | P2 | Formula keypad, Watch step 7 and skill 5 | The keypad has no digits although the answer needs a 2, and the root key adds no bracket, which invites the root-over-one-factor slip | Add a 2 key and make the root key insert an opening bracket |
| 43 | Low | P2 | Review question 2 and unit home | After "Right." I skipped the "Can that be right?" tap, and with every mission done the home page still says "Continue: Review" | Count the check as done once both answers are right, or say that one tap is left |
| 44 | Low | P4 | Practise t4.speed, thin-air problem | The mountain rescue helicopter can be drawn with air of 0.62 kg/m³ (about 6,600 m) and speeds up to 98 m/s, which is not believable for a helicopter | Use a turboprop aircraft, or limit the helicopter to about 0.9 kg/m³ and 70 m/s |
| 45 | Low | P4 | Do, prediction message | The code says "The model starts at 2.8 m: a narrower duct would be smaller than the fan", but 2.8 m is already smaller than the 2.82 m fan | Start the slider at 2.9 m or reword the message |
| 46 | Low | P4 | Watch step 1 drawing | The dashed line to the dial starts beside the tube and does not touch it, so the pressure line looks disconnected | Join the dashed line to the top of the tube |
| 47 | Low | P5 | All parts, part links at the top | The Review, Watch, Practise and Do links start at y=40 under a bar that ends at about y=52, so the focus ring loses its top edge | Move the links below the bar or add scroll padding equal to its height |
| 48 | Low | P5 | Watch, chapter line on the picture | "Chapter 3 of 4 · Moving air" is 14 px text at 50% opacity, calculated at about 3.4:1 to 4.8:1 on the gradient | Raise the opacity to about 0.72, as the captions use |
| 49 | Low | P5 | Practise, t4.column air-filter problem | Leaving the step in mm gives "check the k (kilo) prefixes, for example kJ against J" instead of the millimetre advice | Add the existing millimetre trap to the second step of the filter problem |
| 50 | Low | P5 | Watch, step 10 | "Right." enters the live region but the region is empty when checked afterwards, and the caption changes 4 ms later, so a screen reader may never say the verdict; not confirmed with a real one | Keep the reply in a live region that survives the replay |
| 51 | Low | P5 | Practise, t4.depth first problem | The answer field is announced as "Pressure in kPa in kPa" | Leave out the added unit when the label already names it |
| 52 | Low | P6 | Practise, t4.depth tower problem | Typing 9,810 for kPa gives "check the k (kilo) prefixes, for example kJ against J" in a pressure problem, and the fire-hose version replies about "the tap" | Use kPa against Pa in the example, and say "at the hose" in the fire-hose version |
| 53 | Low | P3 | Unit page, textbook table | The entries name chapters only by topic, with no chapter or section numbers, so they are slow to look up | Give chapter and section numbers with the edition |
| 54 | Low | P3 | Practise, duct figure | The duct widens again through an almost vertical wall, where real flow would separate; a Venturi has a long gentle exit | Redraw the figure with a longer, gentler widening part |
| 55 | Low | P13 | Practise, sense checks | A range such as "About 18 to 53 m" appears after an answer of 37.16 m without saying what it covers | Say "Problems like this give 18 to 53 m", or compare with the learner's own answer |
| 56 | Low | P13 | Practise skill 1, guided problem | A kPa slip gets the hint "for example kJ against J", a unit that is not in the problem | Use "kPa against Pa" in pressure problems |
| 57 | Low | novice | Watch step 7 | √(D÷2r) got only a general message, while √(D÷(2r)) got the useful one about the ½ going on top | Give the same targeted message for the version without inner brackets |
| 58 | Low | novice | Practise skill 5 | The page writes ½ everywhere but rejects a typed ½ and asks for 0.5; it was not counted as wrong | Accept ½ as 0.5 |
| 59 | Low | novice | Unit page after finishing | After the whole unit it says 0 of 5 skills mastered and 6 of 23 problem types done, which feels deflating | Lead with 7 of 7 missions finished and show mastery as an optional next goal |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, Chain unit factors \| right \| 50100 lbf
  - Review 2, Density from pressure and temperature \| wrong \| 7.26, used °C instead of kelvin
  - Watch step 2, air at the tube opening (guess) \| wrong \| flows in and out again at the back
  - Watch step 4, two tanks \| wrong \| the wide tank
  - Watch step 5, second U-tube \| right \| 3.92 kPa
  - Watch step 7, write V \| wrong \| √(D÷2r)
  - Watch step 8, river speed \| right \| 1.5 m/s
  - Watch step 9, aircraft speed \| wrong \| 2.53, left the pressure in kPa
  - Watch step 10, lowest pressure in the duct \| wrong \| the wide part before it narrows
  - Watch step 11, fall in pressure \| wrong \| 245 Pa, squared the difference of the speeds
  - Skill 1, diver, worked example \| right \| 154 kPa
  - Skill 1, fire hose tank height \| wrong \| 9810 in the first box, Pa instead of kPa
  - Skill 1, diver's computer \| right \| 65.73 then 162 kPa
  - Skill 2, air filter, worked example \| right \| 824 Pa
  - Skill 2, test rig step \| right \| 0.4271 m then 427 mm
  - Skill 2, mercury gauge \| right \| 59750 Pa then 59.7 kPa
  - Skill 3, wind tunnel, worked example \| right \| 21.9 m/s
  - Skill 3, small aircraft \| wrong \| 1656 Pa, forgot the ½
  - Skill 3, new reading to new speed \| wrong \| 81.6 m/s, scaled without the square root
  - Skill 4, fan and duct, worked example \| right \| 15.5 kg/s
  - Skill 4, wind tunnel test part \| wrong \| 1422 Pa, left out the first speed
  - Skill 4, cooling air duct \| right \| 1.368 then 10.0 kPa
  - Skill 5, write h \| wrong \| D/r*g without brackets; the page did not count it and credited D/(r*g) as a first try
  - Skill 5, write V \| wrong \| √(2D)÷r, density outside the root
  - Skill 5, write p1 − p2 \| right \| ½r(V2²−V1²), retyped with 0.5 after a free reminder
  - Do, predict the duct \| wrong \| 2.5 m was refused as smaller than the fan, then 3.0 m; the answer is 3.4 m
  - Do, area of the duct \| wrong \| 28.3 m², used the diameter as the radius
  - Do, speed in the duct \| right \| 122.4 m/s
  - Do, fall in pressure \| right \| 9180 Pa
  - Do, step of water \| right \| 936 mm
  - Do, narrowest duct \| right \| 3.4 m, found by stepping the live model
  - Do, why not a much wider duct \| right \| the reading would be small, so harder to read exactly
- Stuck points:
  - Watch step 7, write V \| the first message only said to check line by line; Hint 1 (multiply by 2, divide by r) got me to √(2D÷r) after a second wrong try
  - Do, area of the duct \| did not remember how to get a circle's area from its diameter; the feedback and the Hint gave π × diameter² ÷ 4

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 8 | 6 | 8 | complete | 1 | $3.29 | `fdf5a078cdc3` |
| P2 | 8 | 8 | 8 | 7 | 9 | complete | 1 | $3.17 | `9136a637eae2` |
| P4 | 9 | 8 | 7 | 7 | 8 | complete | 1 | $2.61 | `669f7543388a` |
| P5 | 8 | 8 | 7 | 8 | 9 | complete | 1 | $3.88 | `8a05278e19fa` |
| P6 | 8 | 7 | 8 | 7 | 7 | complete | 1 | $3.32 | `76e4432876ef` |
| P3 | 9 | 5 | 8 | 6 | 8 | complete | 1 | $3.08 | `bc8c4f7d4d9e` |
| P13 | 7 | 9 | 7 | 7 | 9 | complete | 1 | $2.65 | `c35d440b434e` |
| novice | 8 | 9 | 8 | 7 | 9 | complete | 1 | $3.05 | `02674b15ab70` |
