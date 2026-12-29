# b1 persona panel

Written by `node tools/panel.mjs --unit b1` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `647dce126b97` · cost this run: $22.43
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/06-combustion-fuels-emissions/units/b1.html (059e1bc0fb28)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 5 (b1.derive), first problem | The box headed "Worked example: a different formula, the same method" solves mf = φ × ma/L, and "Your turn" asks for the same mf formula, so the answer is printed above the question (t1.png) | Make the worked example use another variant than the mission's first problem, for example solve for ma and ask for mf |
| 2 | High | P2 | Practise, b1.derive, first mission problem | The worked example is labelled "a different formula" but solves the same one asked under "Your turn" (mf = φ × ma/L), on 5 of 5 reloads, so the answer can be copied (39-derive.png) | Do not fix the problem type while the worked example is drawn, so that it always differs from the learner's problem |
| 3 | High | P2 | Do, hand steps for φ | Correct answers rounded to two figures are marked wrong: 0.44 for 0.443 and 1.8 for 1.77 get "Not yet" and the method just used, while Watch accepts 0.44 and Practise gives a free "Close" (50-do-044.png, 51-do-18.png) | Give a correctly rounded two-figure answer the free "Close, give 3 figures" note in the Do, and use one rounding rule across the unit |
| 4 | High | P4 | Practise, skill b1.air, sense check | It says "For fuels made of carbon and hydrogen it is always between 13 and 17", but methane needs 17.2 kg, as the same mission stated two problems earlier (p3c.png) | Say "for most liquid fuels it is close to 15; methane needs 17.2, and hydrogen alone about 34" |
| 5 | High | P5 | Practise, b1.weigh guided step 2 | The box "CO₂ for each fuel molecule" has no unit and wants the count 8, but Hint 1 says to weigh the CO₂ (44 each), so 352 is marked wrong with only "Check this step's calculation"; oxygen and water use the same label | Label it "Number of CO₂ molecules from one fuel molecule" and add a trap message for the weight (count × 44, 32 or 18) |
| 6 | High | P6 | Practise, skill 5 (b1.derive), first mission problem | The box "Worked example: a different formula, the same method" shows the identical question with its full answer mf = φ × ma/L, and copying it earned "Right on the first try" (p11.png) | In a mission, choose the example from another variant of the same method, such as solving for ma, and test that example and question always differ |
| 7 | High | P6 | Practise, skill 1 (b1.count), stage picture | The atom picture shows CH₄ + one O₂ → one CO₂ + one H₂O, which is unbalanced, while its text description says "the same atoms before and after" (p01.png) | Draw 2 O₂ and 2 H₂O, or use a picture without countable atoms and drop the claim |
| 8 | High | P3 | Practise, b1.derive, first problem | The box "Worked example: a different formula, the same method" shows the same problem as "Your turn", so the answer mf = φ × ma/L is printed above the input (42-derive.png); the mission order pins one variant | Draw the example from another variant of the same method, for example solve for ma when the task asks for mf |
| 9 | High | P3 | Practise, b1.count and b1.derive figures | The count figure draws one CH₄ + one O₂ → one CO₂ + one H₂O, which does not balance, while its alt text says "the same atoms before and after"; the derive figure's code also has no coefficients (33-half-molecule.png) | Draw 2 O₂ and 2 H₂O for methane, and put c + h/4, c and h/2 in the general equation |
| 10 | High | P3 | Whole unit, exam preparation | No Exam depth part; no equation with 3.76 N₂, no excess air in percent, no exhaust composition, no working in moles, and practice is short single calculations with all values listed | Add an Exam depth part with one multi-part problem: balance with N₂, then AFR, φ, excess air and dry exhaust composition |
| 11 | High | P13 | Unit page, link "Here for the story? Go straight to Watch." | With fresh progress the link opens Watch without the 1969 opening film, so the story learner misses the story and step 11's "Back to those black trails" refers to something never seen | Play the opening from this link too when it has not been seen, then go to Watch |
| 12 | High | P13 | Watch steps 2 to 8 | Six of these seven steps ask for a typed number or formula, step 7 asks for c + h/4 beside a nearly bare text picture, and smoke does not return until step 11, so a no-maths learner is likely to leave here | Make step 7 optional or a choice question, and add a short reminder of the smoke mystery in the middle |
| 13 | Medium | P1 | Practise, skill 4 (b1.phi) | Watch teaches φ as fuel you have ÷ fuel the air can burn, but the worked example uses air needed ÷ air there is without a bridge; the link is only in Explain again and the symbols list (w8.png, s1.png) | Say in Watch step 8 and in the first worked example that both ways give the same φ, or use one form throughout |
| 14 | Medium | P1 | Watch step 5 and Practise, skill 3 | The 3.40 kg of oxygen is announced and its sum is only in Explain again, then mission 3 asks for oxygen per kg from atoms and a wrong try gets only "Check this step's calculation" (w5.png, r3-wrong.png) | Show 17.75 × 32 ÷ 167 = 3.40 on the step 5 picture and add a helpful message for that step |
| 15 | Medium | P1 | Unit page after finishing everything | With all seven parts built and the Do passed, the page says "Practise Up next, 0 of 5 skills mastered, 2 of 20 problem types done", which feels like failure after an hour | Lead with "Unit complete: 7 of 7 parts built", then one small dated task for tomorrow, with mastery as a quieter second line |
| 16 | Medium | P1 | Practise, end of each mission | The only buttons are Next mission and Practise more until it sticks; "one mission is enough for today" is hidden behind More (p3-end.png) | Add a visible "Stop here for today, your place is saved" choice after each mission |
| 17 | Medium | P1 | Practise, skill 1 picture | The picture shows CH₄ + one O₂ → CO₂ + one H₂O, so two hydrogens vanish although Watch says fire loses no atoms (p2.png) | Draw two O₂ and two H₂O, or label it as a key to the molecules without plus signs and an arrow |
| 18 | Medium | P1 | Practise, skill 5 (b1.derive), first problem | The first formula problem brings in φ = mf × L/ma with four new letters and "type p for φ" at once, a steep jump for someone 15 years away from algebra | Start with the same formula in words or with the numbers just used, then replace them with letters |
| 19 | Medium | P2 | Practise, b1.air, sense check | It says air per kg is "always between 13 and 17" for fuels of carbon and hydrogen, but methane needs 17.2, as the next problem opened says (35-air-sense.png, 36-phi.png) | Say "between about 13 and 17.2, methane is the highest" |
| 20 | Medium | P2 | Practise, b1.weigh and b1.air, unit and percent slips | Answering in tonnes (0.484 for 484 kg) or multiplying by 23.3 instead of 0.233 gets only "Check this step's calculation", and "0.484 t" gets "t is not a unit I can read" | Add messages for a factor of 1000 and for a percent used as a whole number, and recognise t as tonnes |
| 21 | Medium | P4 | Practise, skill b1.count, stage picture | The picture shows CH₄ + O₂ → CO₂ + H₂O with one of each, so atoms do not balance, right after the lesson taught that no atom is lost (p0.png) | Draw 2 O₂ and 2 H₂O, or remove the plus signs and arrow so it reads as a key to the molecules |
| 22 | Medium | P4 | Watch steps 10 to 12 and Do | Smoke is explained only by a rich front; the unit never says that much of the soot burns away further back, which modern rich-front combustors rely on | Add one sentence to "Explain again" in step 12 and to the notes: smoke is the soot made at the front minus the soot burned later |
| 23 | Medium | P5 | Practise, b1.derive first problem | The worked example headed "A different formula, the same method" was the same problem as "Your turn", with the answer mf = φ × ma/L printed | Make the example picker exclude the current problem, or change the heading when no other formula is available |
| 24 | Medium | P5 | Do and end of Watch, 200% zoom | Focus lands on controls partly or fully below the visible area: the front φ box is cut in half, Start practising is cut off, and after the Do the focused link was at y 814 in a 400 px window | After moving focus, scroll the whole control into view with a bottom margin; at the end of the Do, focus the result text first |
| 25 | Medium | P5 | Practise, Do and Watch, screen reader | Live regions are rewritten too often: the picture caption after each Practise step, a long caption on each slider key press beside the slider's own text, and by code reading the whole Watch caption at each sentence when Voice is off | Update a live caption only when its text changes, silence it while the slider has focus, and announce the Watch caption once per step |
| 26 | Medium | P5 | Practise and Do, 200% zoom | The picture keeps about half the width although it barely changes in Practise, so the text column is about 260 px and sums wrap as "311 × / 4" | At short, narrow sizes shrink or collapse the picture in Practise, and keep short sums on one line |
| 27 | Medium | P6 | Practise, number missions 1 to 4 | Missions run worked, guided, guided, so they finish and award a "You can..." badge before the learner has chosen a method alone, even after a problem with no miss | Make the third problem of a mission "On your own", with the steps coming back after a miss |
| 28 | Medium | P6 | Do, live model | The hand steps stop at φ = 1.77 and the share is never calculated, so pressing −1 until ✗ turns to ✓ gives 36 % (d02.png) | Add a hand step for the share, 0.443 ÷ 1.25 = 35.5 %, before the slider opens, then use the model to check it |
| 29 | Medium | P6 | Watch step 8 and Practise skill 4 | φ is taught as fuel you have ÷ fuel the air can burn, then practised as air needed ÷ air there is, with opposite "put ... on top" corrections, and the link is only in optional text | Show both forms and why they are equal in Watch step 8, or use one form throughout |
| 30 | Medium | P6 | Practise, skill 4 mission "Lean or rich?" | All three mission problems are lean and no lean-or-rich verdict is asked, yet the badge says "You can tell what a flame has too much of" | Put one rich case, such as the 1960s front, in the mission with its verdict question |
| 31 | Medium | P3 | Practise, b1.air sense check | It says air per kg is "always between 13 and 17" for fuels of carbon and hydrogen, but the next problem gives methane as 17.2 (39-13to17.png, 40-phi.png) | Say "between about 13 and 17.2, methane is the highest" |
| 32 | Medium | P3 | Practise, b1.count, O₂ left over | 143 molecules of C₄H₁₀ gave "1,952 − 929.5 = 1,023 molecules": half a molecule, and a printed sum that is wrong because 1,022.5 was rounded (33-half-molecule.png) | Draw only fuel counts that give whole O₂ molecules, and print count results exactly |
| 33 | Medium | P3 | Practise, b1.phi mission "Lean or rich?" | All three mission problems are lean (0.521, 0.410, 0.301) and the fixed order has no rich case, yet the reward says "You can tell what a flame has too much of" | Put the rich 1960s front or the cold-start car into the mission order |
| 34 | Medium | P13 | Opening to Review | Straight after "So why does a fire make smoke?" and "Let's go" the learner must convert 70 m/s to km/h, which has nothing to do with fire | Go from the opening to Watch and offer the check later, or use a check question about fuel or fire |
| 35 | Medium | P13 | Watch step 10 | The surprise that twice the fuel gives less heat is shown only as a bar marked "less"; carbon monoxide and soot are only in the words | Draw the carbons sharing the oxygen: CO₂ becoming CO, and some carbon left as soot |
| 36 | Medium | P13 | Watch captions on a phone, seen on step 5 | Captions are cut after three lines, and opening them covers the CO₂ and water labels of the picture | Show the caption one sentence at a time, or let the picture move up when the text opens |
| 37 | Medium | novice | Watch step 5 and Practise skill 3 | The 3.40 kg of oxygen is stated without working in the main step (it is only in Explain again, slower), then skill 3 asks for oxygen per kg of fuel; I answered 0.107, got only "Check this step's calculation" and needed Show how | Show 17.75 × 32 ÷ 167 = 3.40 on screen in step 5 and add feedback for a forgotten 32 |
| 38 | Medium | novice | Practise skill 5, first problem | "Worked example: a different formula, the same method" shows the same formula and question as Your turn, so the answer can be copied for a first-try right (p13.png) | Always pick a different formula for the worked example |
| 39 | Medium | novice | Watch step 11 | "Back to those black trails" and later "Those old engines" refer to something never shown in Watch; the Do feedback also says "after 1969" without context | Introduce the smoky old jets with one line and picture early in Watch, or reword step 11 |
| 40 | Medium | novice | Practise skill 3, oxygen in the air | Dividing by 0.233 instead of multiplying gets only "Check this step's calculation" | Name the slip: oxygen is only part of the air, so multiply by 0.233 |
| 41 | Medium | novice | Practise skill 4, worked example | φ becomes "air needed ÷ air there is" although the main Watch step only taught fuel you have ÷ fuel the air can burn | Say in Watch step 8 or the worked example that both give the same number |
| 42 | Medium | novice | Do task | It gives 14.6 kg of air and never asks for a count, a weighing or what is left over, and the final share can be found by pressing −1 on the model | Add a short count-and-weigh step and a what-is-left question |
| 43 | Low | P1 | Practise, skill 3 feedback | Dividing 5.5 by 0.233 instead of multiplying gets only "Check this step's calculation", while most other slips get a real explanation | Add a message such as "Oxygen is only part of the air: multiply by 0.233" |
| 44 | Low | P1 | Practise, skill 3 sense check | It says air per kg is "always between 13 and 17" for carbon and hydrogen fuels, but the next problem gives methane 17.2 | Say "between about 13 and 17.2" or "roughly 13 to 17" |
| 45 | Low | P1 | Opening film to Review | After the smoke story and "Let's go", the first task is converting 72 m/s to km/h, which has nothing to do with fire and drops the excitement | Use a units question about fuel or air, or add one line saying why this check comes first |
| 46 | Low | P1 | Review, after the only question | After "Check 1 of 1" the button says "Next problem" although there is none; it opens the summary | Label the last button "See your result" or "Continue: Watch" |
| 47 | Low | P1 | Do, start of the live model | It says "Now give the front more air", but the slider opens at my prediction of 50 %, which already clears the smoke, so I had to go lower (d4.png) | Make the line depend on the prediction, or say "find the smallest share that clears the smoke" |
| 48 | Low | P2 | Watch step 8 against Practise b1.phi and Do | φ is taught as fuel you have ÷ fuel the air can burn, then used as air needed ÷ air there is, and the link is only in optional text | Say in one spoken line or on the picture that both give the same number |
| 49 | Low | P2 | Practise, intro text behind More | "At least 39 problems in all" sounds like homework and puts off an impatient learner | Lead with one mission of three answers and move the mastery count to the progress section |
| 50 | Low | P4 | Do, task brief | The limit of 1.25 is introduced with "In this task", but only the collapsed Sources list says it is made up | Say in the brief that 1.25 is a made-up limit for this task and that real limits differ by engine |
| 51 | Low | P4 | Watch step 4 | The bar under "each CO₂ weighs 12 + 2 × 16 = 44" is drawn for twelve CO₂ (528), three times the bar for 167, so label and length disagree (w04.png) | Label the bar "12 CO₂ weigh 528" |
| 52 | Low | P4 | Do, final question | The reason against sending all the air to the front is only relight; at φ 0.443 the flame is also easier to blow out, and the answer list omits it (d3.png) | Add "and easier to blow out" to the explanation and the answer list |
| 53 | Low | P4 | Watch step 6 | Nitrogen "doesn't burn. It only comes along, and gets hot" is said with no exception, though a little of it forms NOx in a hot flame | Add to "Explain again": a very small part reacts in the hottest places, which a later unit covers |
| 54 | Low | P4 | Practise, camping gas problems | "camping gas, on average C₃H₈" describes pure propane as an average | Name it propane or butane, or use a true mixture average |
| 55 | Low | P4 | Watch step 13, closing card | "weigh: 14.6 kg of air for 1 kg" does not name the fuel, so it reads as a rule for any fuel (w13.png) | Write "14.6 kg of air for 1 kg of kerosene" |
| 56 | Low | P5 | Do, slider buttons at 200% zoom | The labels −10 and +10 break over two lines inside their buttons | Add white-space nowrap and reduce the button padding |
| 57 | Low | P5 | Practise, new problem | Focus moves to the question text but no focus ring shows, so a sighted keyboard user cannot see where they are | Show the normal focus ring or a side bar on the focused question |
| 58 | Low | P5 | All parts, sticky header | When tabbing back up, the links Review, Watch, Practise and Do sit partly under the header, which cuts the top of the focus ring | Add scroll-padding-top equal to the header height plus the ring |
| 59 | Low | P5 | Watch step 8 and Practise b1.phi | Input names read badly aloud: "Your answer in (φ)" and "in (ratio)" | Use "Your answer for φ, a ratio with no unit" |
| 60 | Low | P5 | Watch, step buttons | Several step buttons differ only by number, such as "Step 2: Count" and "Step 3: Count", so they are hard to tell apart in a screen reader's list | Give each step its own short name, such as "Count: methane" and "Count: kerosene" |
| 61 | Low | P6 | Watch step 11 | The picture shows little air at the fuel and most of it further back before the learner answers, and "The nitrogen in the air burns to smoke" is a weak wrong choice | Hide the air arrows until the answer and use a more tempting wrong choice, such as too little air in the whole engine |
| 62 | Low | P6 | Practise, skill 3 sense check | It says fuels of carbon and hydrogen "always" need between 13 and 17 kg of air, but the unit itself gives methane 17.2 | Say "between about 13 and 17.2" |
| 63 | Low | P6 | Watch step 6 | Answering 3.4, the stop-at-oxygen slip, gets only "Check your working on the scratch pad" although Practise has a message for it | Add that slip with "That is the oxygen. Less than a quarter of the air is oxygen, so it takes much more air." |
| 64 | Low | P3 | Practise, b1.weigh, kerosene formula | Watch says the course takes kerosene as C₁₂H₂₃, then a problem says "kerosene, on average C₁₂H₂₄" with no reason on screen | Add "this delivery" to the problem text, or keep C₁₂H₂₃ throughout |
| 65 | Low | P3 | Watch, exam vocabulary | "Stoichiometric" and AFR appear only in "Explain again" and the fold-out notes, though textbooks and exams use them | Show "stoichiometric" and AFR once on screen at the 14.6 kg step |
| 66 | Low | P13 | Practise, skill 1 worked example | Typing 2768 (forgetting to halve the hydrogen) gives only "Check this step's calculation", although the problem has a specific message for that number | Use the problem's own message for that slip in the last step too |
| 67 | Low | P13 | Opening, scene "So why does a fire make smoke?" | The smoke above the flame is dark blue on a dark blue background and hard to see on a phone | Use a lighter smoke or a lighter background in this scene |
| 68 | Low | novice | Practise skill 2 | Kerosene is C₁₂H₂₄ here but C₁₂H₂₃ in Watch, with no note on the page | Add a few words saying this delivery has a different average |
| 69 | Low | novice | Unit page after finishing | "0 of 5 skills mastered" and no tick on Practise right after all missions are finished feels deflating | Show 5 of 5 missions finished first, mastery second |
| 70 | Low | novice | Practise skill 3, Show how | The old "Not yet" message stays on screen after Show how reveals the method | Clear the message when Show how is opened |
| 71 | Low | novice | Review, end message | "All 1 right on the first try" reads oddly | Use a singular wording when there is one question |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review, 80 m/s to km/h \| right \| 288
  - Watch step 1, guess the CO₂ from 1 kg \| wrong \| About 1 kg
  - Watch step 2, O₂ for methane \| wrong \| 4, counted atoms
  - Watch step 3, O₂ for kerosene \| right \| 17.75
  - Watch step 4, CO₂ from 1 kg of fuel \| wrong \| 528, did not divide by 167
  - Watch step 6, air for 1 kg of fuel \| wrong \| 0.792, multiplied by 0.233
  - Watch step 7, O₂ formula \| wrong \| c + h/2
  - Watch step 8, φ at take-off \| wrong \| 0.0304, fuel ÷ air
  - Watch step 10, heat with twice the fuel \| wrong \| It stays the same
  - Watch step 11, why a lean engine smokes \| right \| Not all of the air is where the fuel is
  - Skill 1, water from camping gas \| right \| 468
  - Skill 1, O₂ for petrol \| right \| 8, 4.5, 25
  - Skill 1, O₂ left over \| right \| 5, 140, 42
  - Skill 2, oxygen taken from the air \| right \| 119
  - Skill 2, CO₂ from a tank of petrol \| right \| 74.1, using Show how on one step
  - Skill 2, fuel from the CO₂ made \| wrong \| 2115, multiplied instead of dividing
  - Skill 3, air for a methane turbine \| right \| 363.1
  - Skill 3, most fuel the air can burn \| wrong \| 26.74 for the oxygen, divided by 0.233
  - Skill 3, air for petrol from its formula \| wrong \| 0.107 for oxygen per kg, forgot the 32
  - Skill 4, φ of a gas turbine \| right \| 0.440
  - Skill 4, share of oxygen left \| right \| 46.1 %
  - Skill 4, φ with cooling air \| wrong \| 6.137, gave the cooling air
  - Skill 5, rearrange φ for fuel \| right \| p*ma/L, copied from the worked example
  - Skill 5, CO₂ formula \| wrong \| 44c/12c+h, brackets missing, not counted as wrong by the page
  - Skill 5, φ in the front \| right \| mf*L/(s*ma)
  - Do, prediction of the front's share \| wrong \| 40 %
  - Do, air the fuel needs \| right \| 37.6
  - Do, φ of the whole combustor \| right \| 0.443
  - Do, φ of the front \| wrong \| 0.111, multiplied by the share
  - Do, smallest share \| right \| 36 %, found with the live model
  - Do, why not all the air to the front \| right \| very lean and hard to light again
- Stuck points:
  - Watch step 8 \| Did not see that finding φ takes two steps; the feedback and Hint 1 (84.8 ÷ 14.6) got me through
  - Skill 2, CO₂ for each kg of fuel \| Unsure how to go from 8 CO₂ molecules to kilograms; Show how gave 8 × 44 ÷ 114
  - Skill 3, oxygen for each kg of fuel \| Forgot to weigh the O₂ and the feedback did not say what was wrong; Show how gave the 32

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 6 | 7 | complete | 1 | $3.61 | `349e2bae3522` |
| P2 | 8 | 8 | 7 | 7 | 6 | complete | 1 | $2.82 | `a9ac94836b61` |
| P4 | 9 | 7 | 7 | 7 | 8 | complete | 1 | $2.36 | `0aed9ff96ef0` |
| P5 | 7 | 8 | 8 | 8 | 7 | complete | 1 | $3.26 | `42803ec01962` |
| P6 | 8 | 7 | 8 | 7 | 6 | complete | 1 | $2.77 | `c536643bfad7` |
| P3 | 8 | 5 | 8 | 6 | 6 | complete | 1 | $3.02 | `59539af76b14` |
| P13 | 7 | 8 | 6 | 6 | 8 | complete | 1 | $1.66 | `7e3d58128643` |
| novice | 7 | 8 | 8 | 7 | 7 | complete | 1 | $2.93 | `4e3adcb2b313` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `647dce126b97` · cost this run: $21.68
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/06-combustion-fuels-emissions/units/b1.html (20f542384020)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, mission 5 (b1.derive) | The only worked example rearranges φ = mf × L/ma, then problem 2 asks the learner to build 44c/(12c + h) from nothing but "One fuel molecule weighs 12c + h"; a rusty learner gives up here (p23.png) | Open the mission with a worked CO₂ or oxygen formula that goes from the kerosene numbers to letters, and put rearranging φ later |
| 2 | High | P2 | Watch step 3 (kerosene O₂) | Typing 17.8 on a fresh load is bounced with "Give at least 3 significant figures", although it has 3, while the coarser 18 is accepted with "To 3 figures it is 17.8" | Widen the tolerance from 0.03 to at least 0.05 so 17.8 is right, and check every Watch answer for the same fault |
| 3 | High | P6 | Practise, all five missions | Every mission finished on worked, guided and guided problems (formulas: first step shown each time), even after clean guided answers; after 15 right answers all five skills had 0 clean answers on my own, yet the page says "You can count the oxygen that a fuel needs" and "The combustor is burning" | Make the third answer of each mission unaided (one box, no step labels), with the steps coming back only after a miss; or soften the "You can" claim until one unaided answer is right |
| 4 | High | P3 | Unit page, Exam depth | The unit has no Exam depth section, and the hardest number problem I met was a three-step φ with cooling air removed, well below a multi-part exam question | Add an optional Exam depth section with three or four multi-part problems in exam style |
| 5 | High | P3 | Watch step 6 and Practise, air | The balanced reaction with 3.76 N₂ is never written, and no problem asks for exhaust composition, wet or dry, or excess air, which are standard exam questions | Show the full equation once in the notes and add product mole fraction and excess air problems at exam depth |
| 6 | High | P13 | Unit page, link "Here for the story? Go straight to Watch." | On fresh progress the link opens Watch on a still picture and never plays the 1969 smoke film, so the story learner misses the story (02a.png against 03b.png) | Play the opening from this link too when it has not been seen, then land on Watch step 1 |
| 7 | High | P13 | Watch steps 2 to 8 | Six of seven steps in a row ask for a typed number or formula, and step 7 asks for c + h/4 beside a mostly text picture, so a no-maths viewer is likely to leave before the smoke chapter (v2-s7.png) | Make step 7 optional or a choice question, and offer a visible "just show me" on the number steps |
| 8 | Medium | P1 | Practise, mission 2 (b1.weigh), guided step "CO₂ for each kg of fuel" | Typing 44 ÷ 114 = 0.386 gets only "Check this step's calculation", though Watch step 4 names the same slip (p10.png) | Give this step the Watch message: that is one CO₂, each fuel molecule makes 8 |
| 9 | Medium | P1 | Unit page after everything is finished | With all missions done and the combustor burning, it says "0 of 5 skills mastered, 1 of 20 problem types done", Practise has no tick, and the main button asks for more practice with no teaser for the next unit (u3.png) | Lead with "5 of 5 missions done", show mastery as an optional extra, and add one line and a link for what comes next |
| 10 | Medium | P1 | Practise, end of each mission | Permission to stop ("one mission is enough for today") is hidden behind More, and the mission end pushes "Next mission" as the big button (p07.png) | Add a line at mission end: good place to stop, your place is saved, next mission about 6 min |
| 11 | Medium | P1 | Practise, mission 4 (b1.phi), worked example | Watch defines φ as fuel ÷ fuel on screen, but the first problem brings in air needed ÷ air there is inside a seven-line question (p18.png) | Show both forms of φ side by side in the picture and cut the definition from the question text |
| 12 | Medium | P1 | Watch, step 4 | "So our fuel molecule weighs 167" appears with no sum on screen or in Explain again, while CO₂ gets its full 12 + 2 × 16 = 44 (w05b.png) | Show 12 × 12 + 23 × 1 = 167 in the picture |
| 13 | Medium | P2 | Watch step 8, Practise and Do | The rounding rule is inconsistent: 0.44 for φ is right in Watch but gets "Give 3 figures" in the Do, and Practise refuses 0.36 until 0.360 is typed | Use one rule everywhere, and accept a dropped final zero when the value is within tolerance |
| 14 | Medium | P2 | Unit page after finishing | After all five missions and the Do, the page says "0 of 5 skills mastered · 1 of 20 problem types done", which reads as failure | Lead with what is finished (5 of 5 missions, design task passed) and show mastery as an optional next level |
| 15 | Medium | P2 | Practise, guided problems | Up to four locked boxes per problem even if the learner can do it in one go, and four of five missions ended without any "On your own" problem | Let a learner type the final answer straight away, and make the third problem of a mission "On your own" |
| 16 | Medium | P2 | Watch on a phone, captions | Captions are cut to three lines behind a small arrow, so with the sound off the explanation needed for the question is easily missed | Show the full caption when voice is off, or put the key sentence above the question |
| 17 | Medium | P4 | Practise, b1.phi (left and air types) and b1.air (most type) | Whole-combustor air is said to go "into the flame", even at idle with a wanted φ of 0.27, where a uniform kerosene flame would not burn; the air skill also says "Real flames in gas turbines get more air than this", which contradicts the rich front of step 12 and the Do | Say "into the combustor" and "overall φ" for whole engines, keep "flame" for the front, and change the sense line to "A gas turbine's whole combustor gets more air than this" |
| 18 | Medium | P4 | Watch step 12 and Do explanation | The trade is given as smoke against relight only; leaning the front from φ 1.77 to 1.23 moves it towards the hottest mixture and raises NOx, and many modern combustors keep a rich front without visible smoke by mixing fast | Add one or two sentences in "Explain again" and the Do's closing text: more air there also makes the front hotter and forms more nitrogen oxides, and some modern engines stay rich and mix very fast, in a later unit |
| 19 | Medium | P5 | Do, after the final choice question | Focus jumps to the link "Practise one skill ›" at y=814 in a 450 px high window, so no focus ring is visible while the long explanation is on screen, and Enter would leave the page unread (56-do-end.png) | Move focus to the explanation or its heading, or scroll the focused link into view |
| 20 | Medium | P5 | Practise and Watch at 200% zoom | The picture keeps about 55% of the width, so the question sits in a narrow column and the answer box starts partly or fully below the screen (32-p2.png, 38-weigh3.png) | Below about 900 px wide, shrink the picture to a strip or add a "Hide picture" button that is remembered |
| 21 | Medium | P5 | Watch, caption panel with voice off | The explanation is cut to two lines mid-sentence, the panel is closed again on the next step, and when open it covers half of the before/after picture in step 12 (25-w12.png, 26-caption-open.png) | With voice off, show the full text by default below the picture, or remember that the learner opened it |
| 22 | Medium | P5 | Do, prediction and hand-step boxes | The unit is loose text after the box and is not in the label or description, for example "Air =" then kg/s, while Practise labels say "in kg", so a screen reader user in the box may not hear the unit | Add the unit to each input's accessible name, as Practise does |
| 23 | Medium | P5 | Practise, after a right answer | The fixed "Next" and "Practise more" buttons cut off the sense check at 200% and the question at 640 px, and leave almost no content visible at 320x256 (35-mission.png, 60-640.png, 61-320.png) | Do not fix the buttons to the screen in short windows, and let them follow the text |
| 24 | Medium | P5 | Practise, b1.derive, first problem | The inverted answer p*L/ma for mf gets only "Check it line by line on the scratch pad", although other slips in the unit are named exactly (44-derive-wrong.png) | Add a message for the inverted form: more air can burn more fuel, so ma belongs on top |
| 25 | Medium | P6 | Practise, b1.phi mission "Lean or rich?" | The mission never asks for the verdict; the sense check tells it ("Above 1: rich"), and then the page claims "You can tell what a flame has too much of"; the good question "What leaves this flame?" appears only in extra practice | Ask the verdict question after φ in at least one mission problem, before the sense check shows it |
| 26 | Medium | P6 | Do, last step on the live model | The answer 36 % can be read off by pressing −1 until "no smoke" turns to "smoke"; the key calculation 0.443 ÷ 1.25 is never asked for, although the exit task says by hand | Add a hand step "Which share gives φ = 1.25 in the front?" before the slider opens, and use the slider only to check it |
| 27 | Medium | P6 | Practise, all skills | The brief says the wrong beliefs are asked again in Practise, but no practice problem covers "more fuel, more heat" or smoke with air to spare; each gets one multiple-choice question in Watch | Add a short verdict question on each to b1.phi, for example what happens to the heat when a rich flame gets more fuel |
| 28 | Medium | P3 | Watch step 10 and Practise, φ | Rich burning is only described: the one third heat loss at φ = 2 has no working or heat values, and no problem asks for the CO and CO₂ of a rich flame | Add a worked rich case with the oxygen sharing rule and heat values, then one problem on it |
| 29 | Medium | P3 | Practise, formula skill | The complete air to fuel ratio formula is given in the notes but learners are only asked for its pieces separately | Add one problem that asks for the whole formula in c, h and the oxygen share |
| 30 | Medium | P3 | Practise, count skill | The first problem was 352 × 4, and mastery needs at least 39 problems with no visible way to test out | Offer a short test-out per skill that starts at the hardest problem type |
| 31 | Medium | P13 | Opening to Review | Straight after "So why does a fire make smoke?" the learner must convert 71 m/s to km/h, which has nothing to do with fire (04.png) | Go from the opening to Watch and offer the check later, or use a check about fuel or fire |
| 32 | Medium | P13 | Watch captions on a phone, step 5 | Captions are cut after three lines, and opening them covers the whole "out" bar while the text says 4.4 kg comes out (v2-cap.png) | Show one sentence at a time, or move the picture up when the text opens |
| 33 | Medium | P13 | Practise, skill 5, first problem | The first formula problem brings mf, ma, L and "type p for φ" together, and an upside-down answer gets only "Check it line by line on the scratch pad" (v2-sk5.png) | Start with the same formula in words or numbers, and give the upside-down answer its own message |
| 34 | Medium | novice | Practise skill 3, petrol C₈H₁₆ problem, step 2 | One box asks for "Oxygen for each kg of fuel" but needs four operations, (8 + 16 ÷ 4) × 32 ÷ 112, which Watch only showed; hint 1 just restates the step (p11.png) | Split it into count O₂, weigh O₂, divide by fuel weight, and make hint 1 say how to start |
| 35 | Medium | novice | Practise skill 5, first problem | Rearranging φ = mf × L/ma comes with no practice in Watch, mf reads like m times f, φ must be typed as p, and a wrong answer gets only generic feedback (p15.png) | Start with a number version or a one-step rearrangement, use subscripts, and give feedback for the common wrong shuffles |
| 36 | Medium | novice | Practise tab and unit page after finishing | All five missions and the Do task are done, yet Practise has no tick and the page says "0 of 5 skills mastered" (d10.png, e1.png) | Show "5 of 5 missions done" with a tick first, and mastery as a separate extra goal |
| 37 | Low | P1 | Practise, mission 1, guided oxygen problem | The steps give 8 and 4.500, then the last line uses 2 × 12.5 without showing where 12.5 comes from (p05.png) | Write 2 × (8 + 4.5) and drop the trailing zeros |
| 38 | Low | P1 | Practise, mission 3 (b1.air), worked example | A random draw gave fuel flow 23.3 kg/s beside oxygen 23.3 %, so one number had two meanings (p14.png) | Exclude fuel flows close to 23.3 from the draw |
| 39 | Low | P1 | Practise, mission 5, worked example label | It is headed "A different formula, the same method", but it is the same formula as the question, φ = mf × L/ma (p21.png) | Change the label to "The same formula, solved for something else" |
| 40 | Low | P1 | Do, hand checks | The three hand sums appear one after another with no count, so the end is not visible (d03.png) | Label them Step 1 of 3, 2 of 3 and 3 of 3 |
| 41 | Low | P1 | Do, ending | The combustor lighting up is only a small banner at the top while the panel fills with a long paragraph; the big burning picture is only on the unit page (d07.png) | Show the burning combustor in the main picture when the Do is passed, and shorten the closing text |
| 42 | Low | P2 | Practise skill 3, step "Oxygen for each kg of fuel" | Typing the O₂ count (12.5) or its total weight (400) only gives "Check this step's calculation" | Add named slips: "That counts O₂ molecules: multiply by 32, then divide by the fuel's weight" and "Now divide by the weight of the fuel molecule" |
| 43 | Low | P2 | Do, first screen on a phone | The prediction box is pinned in view while the question "What is the smallest share of the air" is below the fold, so a fast reader guesses blind | Put the question first in the brief, or next to the pinned box |
| 44 | Low | P4 | Practise, b1.phi, share of oxygen left at idle | Feedback says the spare air "keeps the gas cool enough for the turbine", but at idle the turbine is far from its limit and the mix is lean because little fuel is flowing | Give the idle case its own sense line: little fuel is burned at idle, so most of the oxygen is left |
| 45 | Low | P4 | Practise, b1.weigh, rocket stage with hydrogen | The stage is said to burn its hydrogen completely with 8 kg of oxygen per kg; real hydrogen stages run fuel-rich at about 5 to 6 | Use a hydrogen test burner, or add "real rockets carry less oxygen than this, on purpose" |
| 46 | Low | P4 | Watch step 6, air for 1 kg of kerosene | The common textbook value 14.7 is refused with only "Check your working on the scratch pad" | Add a free note for 14.7: some books give this for a slightly different fuel or air; with the numbers here it is 14.6 |
| 47 | Low | P5 | Practise, b1.derive headings | "Worked example" and "Your turn" are not headings, while the whole task text with its symbol list is one very long heading | Make the two labels headings and keep the symbol list outside the heading |
| 48 | Low | P5 | Practise, b1.derive worked example | The label says "a different formula", but the example rearranges the same relation φ = mf × L/ma for another quantity (43-derive.png) | Say "the same formula, solved for another quantity" |
| 49 | Low | P5 | Practise, mission finished message | The "You built..." message covers the back link and the page title for 6 seconds at 200% zoom (36-next.png) | Place it over the picture, or make it smaller in narrow windows |
| 50 | Low | P5 | Practise, b1.weigh picture | Blue and orange parts of the bars show which atoms came from the fuel and which from the air, but neither the picture nor its description says so (36-next.png) | Add a short key and say it in the description |
| 51 | Low | P5 | Review, on arrival | The heading "1 · Check what you already know" has focus but its top is cut off by the fixed header (09-review.png) | Increase the scroll margin so that the heading stops below the header |
| 52 | Low | P6 | Watch step 8, then b1.phi and Do | φ is defined as fuel ÷ fuel the air can burn, then Practise and Do use air needed ÷ air there is; one sentence links them and the learner never shows that they are equal | Have the learner work out φ both ways once, or use one form throughout |
| 53 | Low | P6 | Watch step 11 | The wrong options are weak: "The nitrogen in the air burns to smoke" follows straight after the narration says smoke is mostly carbon, so the right answer is found by elimination | Use options learners really believe, such as "the fuel is dirty" or "the air passes too fast to be used" |
| 54 | Low | P6 | Review | The only question converts kg/s to lb/h, which b1 never uses; the unit needs percentages and dividing by a decimal | Add or swap in a question such as "3.4 is 23.3 % of what?" |
| 55 | Low | P3 | Practise, weigh skill, hydrogen problem | A hydrogen rocket problem is shown beside a bar picture with CO₂ coming out, although hydrogen makes none | Use a water-only picture for hydrogen problems |
| 56 | Low | P13 | Watch step 8 | Phi is shown only as a fraction and a grey bar, so lean and rich stay words and not something seen (v2-s8.png) | Add a small lean flame and a smoky rich flame at the two ends of the bar |
| 57 | Low | novice | Practise skill 4, worked example | The second way to find φ (air needed ÷ air there is) is explained inside an eight-line question (p12.png) | Move it to a short note or picture above the question |
| 58 | Low | novice | Do, live model | The smallest share can be found by clicking the slider until the smoke clears, so the last answer needs no hand calculation (d7.png) | Ask for the share by hand before the slider opens |
| 59 | Low | novice | Practise skill 1 picture | The picture stays on methane with 2 O₂ while the questions are about propane and petrol, so a novice may copy the 2 (p3.png) | Label it "example: methane" or draw the fuel in the question |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review, chain unit factors \| right \| 8968 lb/h
  - Watch step 1, guess the CO₂ \| wrong \| about 1 kg
  - Watch step 2, O₂ for methane \| wrong \| 4, counted atoms not molecules
  - Watch step 3, O₂ for kerosene \| right \| 17.75
  - Watch step 4, CO₂ per kg of fuel \| wrong \| 528, did not divide by 167
  - Watch step 6, air per kg of fuel \| wrong \| 0.79, multiplied by 0.233
  - Watch step 7, O₂ formula \| wrong \| c + h/2
  - Watch step 8, φ at take-off \| right \| 0.443
  - Watch step 10, twice the fuel \| wrong \| heat stays the same
  - Watch step 11, why it still smokes \| right \| not all of the air is where the fuel is
  - Practise skill 1, water from propane \| right \| 484
  - Practise skill 1, O₂ for petrol \| right \| 8, 4.5, 25
  - Practise skill 1, O₂ left over \| right \| 5, 1055, 1372
  - Practise skill 2, oxygen taken from the air \| right \| 99.7 kg
  - Practise skill 2, CO₂ from a tank of petrol \| right \| 114, 8, 3.09, 118 kg
  - Practise skill 2, fuel from CO₂ \| right \| 140, 3.14, 592 kg
  - Practise skill 3, air for methane \| right \| 244 kg/s
  - Practise skill 3, most fuel the air can burn \| wrong \| 25.6 for the oxygen, divided by 0.233 instead of multiplying
  - Practise skill 3, air for petrol C₈H₁₆ \| wrong \| 1.714 for the oxygen, used 16 instead of 32
  - Practise skill 4, oxygen left \| right \| 48, then 47.97 after a free rounding reminder
  - Practise skill 4, φ in a 1960s front \| right \| 1.708, then 1.6 and 1.60 after a free rounding reminder
  - Practise skill 4, φ at cruise with cooling air \| wrong \| 6.33, took the cooling air itself
  - Practise skill 5, rearrange for mf \| wrong \| p*L/ma
  - Practise skill 5, CO₂ formula \| wrong \| 44*c, forgot to divide by the fuel weight
  - Practise skill 5, φ in the front \| right \| mf*L/(s*ma)
  - Do, prediction \| wrong \| 50 %
  - Do, air the fuel needs \| right \| 37.6 kg/s
  - Do, φ of the whole combustor \| right \| 0.443
  - Do, φ of the front \| wrong \| 0.111, multiplied by the share
  - Do, smallest share \| right \| 36 %, found with the slider
  - Do, why not all the air to the front \| right \| very lean, and hard to light again
- Stuck points:
  - Practise skill 3, petrol C₈H₁₆, step 2 \| Did not know how to build the oxygen per kg; hint 1 did not help, and "Show how" gave the sum
  - Practise skill 5, rearrange for mf \| Shuffled the letters wrongly and the feedback was generic; the hint "Multiply both sides by ma, then divide by L" got me through

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 8 | 8 | 8 | 7 | 9 | complete | 1 | $3.02 | `349e2bae3522` |
| P2 | 8 | 8 | 7 | 6 | 8 | complete | 1 | $2.87 | `a9ac94836b61` |
| P4 | 9 | 7 | 8 | 7 | 7 | complete | 1 | $2.37 | `0aed9ff96ef0` |
| P5 | 8 | 7 | 8 | 8 | 9 | complete | 1 | $3.19 | `42803ec01962` |
| P6 | 8 | 7 | 8 | 7 | 7 | complete | 1 | $3.12 | `c536643bfad7` |
| P3 | 9 | 5 | 7 | 6 | 8 | complete | 1 | $2.41 | `59539af76b14` |
| P13 | 7 | 8 | 7 | 6 | 8 | complete | 1 | $2.02 | `7e3d58128643` |
| novice | 8 | 8 | 8 | 7 | 9 | complete | 1 | $2.68 | `4e3adcb2b313` |
