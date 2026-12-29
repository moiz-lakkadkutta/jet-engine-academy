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
