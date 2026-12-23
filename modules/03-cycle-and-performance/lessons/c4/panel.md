# c4 persona panel

Written by `node tools/panel.mjs --unit c4` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-22 · model: sonnet · prompt hash: `88db14028879` · cost this run: $9.92
- Panel: P1 P2 P4 P5 P6 P3 P7, and the learning gate (novice: P1, cold)
- Page: built, modules/03-cycle-and-performance/units/c4.html (dbec15c5852a)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, all 5 skills | About 8 problems per skill (about 40), two progress counters, and one slip in a guided step brings "Same type again: guided"; as P1 I would give up before mastering one skill | Offer a short daily set with a clear stop point, show one simple progress bar, and say what to do tomorrow |
| 2 | High | P5 | Watch steps 7, 8, 10, 11 at 200% zoom | Picture labels are hidden (class u-off): "adds 500 m/s", "395 kg/s of air", "fuel each second × H", the chart x-axis title "specific thrust, N for each kg/s", and step 11's efficiency and TSFC result. Step 7 then reads as 101 m/s against 80 kg/s, and the trade chart has an unnamed x-axis | Wrap, restack or enlarge the picture at narrow sizes instead of dropping labels, and always keep axis titles |
| 3 | High | P3 | Practise and Exam depth | Number problems are plug-in arithmetic on given values, derivations are mostly one or two lines, and there is no Exam depth section, so revision does not reach exam level | Add optional exam-depth problems that go from flight and jet or cycle data to Fs, fuel-air ratio, SFC and trip fuel in several unscaffolded steps |
| 4 | High | P7 | Watch step 4 narration | "To change grams into pounds here, multiply by 0.0353" is false as a mass conversion (1 g is 0.0022 lb); 0.0353 converts g/(kN·s) to lb/(lbf·h) | Say "To change grams per kilonewton second into pounds per pound-force hour, multiply by 0.0353" |
| 5 | Medium | P1 | Review, end of check | Both questions answered but the last "Next problem" not pressed; after reload the unit page said "Continue: Review" with new questions, even with Watch and Do done | Mark Review done when the second answer is accepted, or label the last button "Finish check" |
| 6 | Medium | P1 | Watch step 10, the trade | Thermal and propulsive efficiency, the formula 2/(2 + Fs/V0) and the trade line arrive in one step, and Review does not refresh c3 | Split into two steps and show one plain picture of propulsive efficiency before the formula |
| 7 | Medium | P1 | Watch step 8 and Practise skill 5, formula box | Hint reads "Plain letters work too: Vt0" although the symbol is V0, the flight speed | Show V0 in the plain-letters line (player maps V plus a digit to a whirl-speed name) |
| 8 | Medium | P1 | Practise skill 5, formulas | TSFC, fuel flow and specific thrust become C, B and S, which is more to hold in working memory | Show a small symbol key beside each formula problem, or use the names taught in Watch |
| 9 | Medium | P1 | Watch step 4 narration | "To change grams into pounds here, multiply by 0.0353" reads as a grams-to-pounds factor | Say "To turn g/(kN·s) into lb/(lbf·h), multiply by 0.0353" |
| 10 | Medium | P1 | Do, final screen | After the win the only message about what is left is "Still to master in Practise: 5 of 5 skills", with one button back to Practise; it felt deflating and gave no reason to return tomorrow | Celebrate the win and offer one small next step for tomorrow, such as 3 problems of skill 1 |
| 11 | Medium | P2 | Do, highest TSFC step | 14.75 was marked "Right" although the maximum is 14.739, and the live model shows 14.75 burns 34.03 t, over the 34 t limit | Reject values above the maximum and explain that a limit must be rounded down |
| 12 | Medium | P2 | Watch step 8, formula help and symbol keys | Help says "Plain letters work too: Vt0 n H", and the keys show ω θ α β φ Δh₀ but no V₀ or η | Show V0 in the help and offer only the keys this formula needs, including V₀ and η |
| 13 | Medium | P2 | Practise, phone layout | The diagram fills the top half and the pinned answer box invites typing while the worked example lines are below the fold | Shrink the diagram in Practise on phones or open the sheet at full height |
| 14 | Medium | P2 | Watch captions, phone | Captions are clipped to about three lines, so step 1 stops at "Make one number 1" and later steps need a small inner scroll | Let the caption box grow or split long captions so the whole sentence shows when muted |
| 15 | Medium | P4 | Watch, unit page, Do | TSFC is never labelled uninstalled or installed, yet it is called the number airlines buy, and an expert would ask which one a guarantee means | Say once that these are uninstalled values and that nacelle drag and installation losses raise the fuel an airline actually sees, most for big fans |
| 16 | Medium | P4 | Watch step 9 (fighter trade) | The only reasons given against the big fan are size, weight and drag; the loss of thrust at high flight speed for a low specific thrust engine is missing | Add one line: a jet that adds only 101 m/s loses thrust quickly as flight speed rises, so a fast aircraft needs a high specific thrust |
| 17 | Medium | P4 | Watch step 12 (closing picture) | The air-flow dash before the value makes it read as minus 101 m/s for specific thrust | Remove the dash, or use an air icon of several strokes that cannot be read as a minus sign |
| 18 | Medium | P5 | Watch and Do choice questions | After a wrong choice, focus moves by itself to another choice, so a second Enter submits an answer the learner did not pick | Leave focus on the chosen button or move it to the feedback |
| 19 | Medium | P5 | Unit page opening picture | The 12 s fuel animation and spinning fans loop for ever with no pause control; only the reduced-motion setting stops them | Add a pause button or stop after one or two loops |
| 20 | Medium | P5 | Do task | Reloading or returning mid-task loses the prediction and all the hand steps, although Practise says progress saves | Save Do step state and restore it |
| 21 | Medium | P6 | Watch step 12 and Do why-question | The exit task says explain the trade, but the learner only ever picks from options, and Watch states the answer (bigger fan, heavier, more drag) just before Do asks it | Add a write-it-yourself explanation with a model answer and self-check before the multiple choice, and do not state the full answer first |
| 22 | Medium | P6 | Practise and Do, units | The exit task says by hand with units, but each answer box I used prints the unit, so the learner never chooses or writes one | In some on-your-own items make the learner type or pick the unit, including distractors such as kg/(kN·s) and lb/(lbf·h) |
| 23 | Medium | P6 | Watch step 4 narration | "To change grams into pounds here, multiply by 0.0353" is false as a statement about grams and invites a unit misconception | Say "To change g/(kN·s) into lb/(lbf·h), multiply by 0.0353" |
| 24 | Medium | P6 | Watch step 4, trip fuel | Trip fuel, one of the three exit calculations, is only demonstrated in Watch; the learner produces nothing until Practise skill 3 | Turn the 35-tonne calculation into an ask, or ask for its last step |
| 25 | Medium | P3 | Practise, Rearrange and derive | The standard exam relation SFC = f/Fs appears only as a one-line formula item (C × S) with no numbers or units practice | Name it f/Fs, state it in Watch or the unit page, and add a numeric problem with fuel-air ratio and its units |
| 26 | Medium | P3 | Unit page and Watch, net thrust model | Fuel mass is ignored and the jet is fully expanded, but the unit never says how Fs and SFC change with fuel mass or a choked nozzle with pressure thrust, both common in textbook problems | Add a short Going further note with the full thrust equation and what this unit drops |
| 27 | Medium | P3 | Unit page, Going further, Breguet | The Breguet range equation is stated but never practised or derived | Add one optional derive or number problem using it, with TSFC converted to kg/(N·s) |
| 28 | Medium | P7 | Watch step 8 formula ask | The question shows η but typing V0/(η·H) returns "Unknown symbol “η”", and the symbol buttons offer ω θ α β φ but no η | Accept η as n, or add an η button and remove the unused ones |
| 29 | Medium | P7 | Watch "Explain again, slower" speech text | Spoken forms come out as "Mjoules per kilogram", "pounds/(pounds-force·h)", "g/(kilonewtons·s)", "for each kilonewtons and second", "a millionth of a kilograms", and bare "g", "m", "MJ", "N·m" | Add spoken forms for MJ/kg, lb/(lbf·h), g/(kN·s), g, m, MJ and N·m, and keep the singular after "each" and "a" |
| 30 | Medium | P7 | Watch step 6 and Symbols table | "How much thrust does each kilogram a second give?" and "for each kilogram a second of air" are very hard to parse for a non-native reader, and this is the definition of specific thrust | Say "For each kilogram of air that enters every second, how many newtons of thrust?" |
| 31 | Medium | P7 | Watch step 9 question | "burns 25.7 and ESN 011's kind burns 15.2" has no unit, "burns" is used for a ratio, and in the right choice "that engine is too big" can mean either engine | Write "has a TSFC of 25.7 g/(kN·s)" and name the engine in the choice: "the engine with the lower TSFC is too big" |
| 32 | Medium | P7 | Formula inputs, help line | "Plain letters work too: Vt0 n H" shows an unexplained "Vt0" for V₀, which reads like a typing error or a total-condition symbol | Show "V0 n H" |
| 33 | Medium | novice | Do, propulsive efficiency and specific thrust steps | Both need formulas from Watch steps 8 to 11 that are not on screen, and no Hint button was visible; I missed both on the first try and relied on error messages | Add a Hint button or a small formula card to each Do step |
| 34 | Medium | novice | Practise, all skills | About 8 problems per skill (about 40) with repeated "New type of problem: guided first" made me bored and jump ahead; the unit still reads 0 of 5 mastered after passing Do | Offer a short first-session goal with a visible stopping point, such as one skill today |
| 35 | Medium | novice | Watch step 10 | Thermal efficiency, propulsive efficiency and the ratio Fs/V0 arrive in one caption, leaning on unit c3 which a novice may not have done | Split into two steps and show one picture of the wind left behind before the formula |
| 36 | Medium | novice | Review, end summary | The page promises a link to the lesson for a missed question, but "look back at: Net thrust of one jet" is plain text with no link | Make the skill name a link to its lesson |
| 37 | Medium | novice | Practise, Rearrange and derive | Names used all unit change to C, B, S and m, so I had to translate before starting the algebra | Keep the same names, or show a key beside the question |
| 38 | Low | P1 | Watch and Practise formula keypad | Keys for omega, theta, alpha, beta, phi, subscripts 1 to 3 and delta h0 appear although none is needed here | Show only the keys this unit's formulas use |
| 39 | Low | P1 | Watch step 12, end card | The small line drawn before "101 m/s" looks like a minus sign, so it reads as -101 m/s | Remove the line or replace it with a clear air arrow |
| 40 | Low | P1 | Review page picture | The looping 35-tonne fuel animation plays beside jet-ski and rocket questions and pulls attention away | Keep the picture still on Review or match it to the question |
| 41 | Low | P2 | Do, propulsive efficiency step | "85" (2 significant figures) was accepted as Right although Watch and Practise ask for at least 3 | Apply the same free reminder in Do |
| 42 | Low | P2 | Watch multiple-choice questions | The first option gets an automatic focus ring and looks already selected | Focus the question card instead of the first option |
| 43 | Low | P2 | Practise overview | About 8 problems for each of 5 skills is a lot for an impatient learner | Show a short first goal, such as one skill today, with visible progress toward it |
| 44 | Low | P4 | Watch step 8 and formula boxes | Typing η or eta is rejected as an unknown symbol although the screen shows η | Accept η and eta as aliases for n, or add an η key to the keypad |
| 45 | Low | P4 | Watch step 5 | The take-off against cruise TSFC gap is explained by flight speed alone, although ambient temperature and pressure also differ | Add a short clause that height changes the air temperature too, and that speed is the larger effect |
| 46 | Low | P5 | Watch at 200% zoom | The caption box shows about two lines and must be scrolled, and the sticky Continue bar covers the answer box and feedback | Let the caption grow and shrink the sticky bar at short heights |
| 47 | Low | P5 | Unit page, light theme | Small grey text (step numbers, skill status such as "worked example · ○○○") measures 4.25:1 contrast | Darken it to at least 4.5:1 |
| 48 | Low | P6 | Practise skill 1 judge question | The runway question repeats Watch step 5 with the same three options, so it tests recall of the wording | Use a new situation, such as two heights or two flight speeds, with new option wording |
| 49 | Low | P6 | Watch steps 5 and 9 choice questions | The correct option stands out, being the hedged one in step 5 and the only concrete reason in step 9 | Make distractors as specific and plausible as the right answer, or ask for a reason after the choice |
| 50 | Low | P6 | Watch step 2 guess | A guess of 35 kg gets only the right figure; the written reply about being ten times too small is not shown | Show the matching whyNot line after an unmarked guess |
| 51 | Low | P6 | Watch step 8 formula keypad | The keys offer omega, theta, alpha, beta and delta h0 but no eta or V0, and the help says plain letters are "Vt0 n H" | Show only this question's symbols and write the plain form as V0 |
| 52 | Low | P6 | Practise guided steps | Boxes such as kN times 1,000 or hours times 3,600 add clicks without practising the choice of method, and a slip there can get only "Check this step's calculation" | Fold trivial conversions into the next box and give a specific message |
| 53 | Low | P3 | Formula input help, Watch step 8 and Practise skill 5 | The help text reads "Plain letters work too: Vt0 n H" instead of V0 | Fix the plain-letter rendering of the V0 variable |
| 54 | Low | P3 | Review and Practise given-value chips | The dot on m-dot is displaced to the right of the m in the monospace chips | Use a font or markup that places the combining dot over the m |
| 55 | Low | P3 | Watch step 5, take-off against cruise | The correct choice names only flight speed although height also differs, and only the feedback on a later step mentions height | Say that height and flight speed are both different |
| 56 | Low | P7 | Watch and Do wording | Figurative phrases slow a careful non-native reader: "takes the size out", "a little air, thrown hard", "Push has power too", "win an airline", "takes back part of the saving" | Use literal phrases, for example "win the airline's contract" and "cancels part of the saving" |
| 57 | Low | P7 | Formula problems notation | C means TSFC and m means air flow, while the unit's own textbook table says C with subscript a is flight speed and m is also the metre on screen | Use TSFC and ṁ (typed mdot) or add a one-line warning beside the problem |
| 58 | Low | P7 | Practise given-value chips | "air flow ṁ" renders with the dot beside the m instead of above it (/tmp/jet-panel/c4/P7/practise.png) | Use a font with a correct combining dot for the chip |
| 59 | Low | novice | Watch step 8, formula entry help text | It reads "Plain letters work too: Vt0 n H", which is a confusing thing to be told to type | Change it to V0 |
| 60 | Low | novice | Watch step 8, formula keypad | Shows omega, theta, alpha, beta, phi, subscripts and delta h0 that the question never uses | Show only the symbols the question needs |
| 61 | Low | novice | Review, question 1 feedback | Uses "ram drag" without explaining it | Say "drag from swallowing air (ram drag)" |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1 rocket thrust \| wrong \| 417 kN, subtracted climb speed
  - Review 2 m/s to km/h \| right \| 292
  - Watch step 2 saving from 1 percent \| right \| about 350 kg
  - Watch step 3 TSFC \| right \| 15.4
  - Watch step 5 take-off versus cruise \| wrong \| engine is better at take-off
  - Watch step 6 specific thrust \| right \| 101
  - Watch step 8 TSFC formula \| wrong \| V0/n*H, missing brackets (page did not count it as wrong)
  - Watch step 9 is lower TSFC always better \| right \| no, too big and heavy for a fighter
  - Watch step 11 propulsive efficiency \| right \| 82.4
  - Practise TSFC worked example \| right \| 16.6
  - Practise TSFC guided \| right \| 549.4 then 16.2
  - Practise fuel per hour \| right \| 118 then 426
  - Practise TSFC with runway concept part \| right \| 424, 16.7, flight speed differs
  - Practise TSFC in American units \| right \| 17.7 then 0.625
  - Practise specific thrust worked example \| right \| 124
  - Practise specific thrust guided \| right \| 49740 then 118
  - Practise jet speed \| right \| 484.45 then 722
  - Practise specific thrust on own \| right \| 628
  - Practise trip fuel worked example \| right \| 70.9
  - Practise trip fuel guided \| right \| 2.03, 41400, 83.9
  - Practise highest TSFC from fuel limit \| right \| 851 then 15.5
  - Practise TSFC from overall efficiency \| right \| 15.8
  - Practise rearrange F from C = B/F \| right \| B/C
  - Do prediction of specific thrust \| wrong \| 80 (answer 84)
  - Do air flow \| right \| 501
  - Do highest TSFC \| right \| 14.7
  - Do propulsive efficiency \| wrong \| 37.3, gave overall efficiency
  - Do specific thrust from efficiency \| wrong \| 35.9
  - Do highest whole-number specific thrust \| right \| 84
  - Do cost of the saving \| right \| bigger, heavier fan with more drag
- Stuck points:
  - Do, propulsive efficiency \| Did not remember to divide by thermal efficiency; the error message told me how
  - Do, specific thrust from efficiency \| Could not rearrange from memory; got through on the third retry using two error messages

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 8 | 8 | 7 | 6 | 8 | complete | 1 | $1.38 | `52fd6c9b9b1d` |
| P2 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $1.10 | `f8d6a13e0b94` |
| P4 | 9 | 7 | 7 | 7 | 8 | complete | 1 | $0.95 | `e24dc22efc15` |
| P5 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $1.25 | `8180a9bdbf1c` |
| P6 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $1.62 | `0cf4b6fe44ec` |
| P3 | 8 | 4 | 7 | 5 | 8 | complete | 1 | $1.17 | `93825f80f1f0` |
| P7 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $0.98 | `6d8df04013e8` |
| novice | 8 | 8 | 8 | 6 | 8 | complete | 1 | $1.46 | `40e72b99ee43` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-22 · model: opus · prompt hash: `88db14028879` · cost this run: $21.29
- Panel: P1 P2 P4 P5 P6 P3 P7, and the learning gate (novice: P1, cold)
- Page: built, modules/03-cycle-and-performance/units/c4.html (06ee56e0ca72)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 1 (c4.tsfc) | The page promises "about 6 problems" per skill, but mastery took 10 with two slips, and I still had 0 of 3 clean answers after 6; by the stated rules a perfect run looks like 7 | State an honest range such as "7 to 10 problems" and show a live "about N left" beside the circles |
| 2 | High | P2 | Practise, c4.tsfc fuel-in-one-hour problems | The question asks "How many kilograms of fuel does it burn in one hour?" but the correct answer typed as "1454 kg" is marked "Not yet. That is in kg, but the answer is in kg/h" and costs the clean answer; seen on two problems | Accept kg as well as kg/h for this problem, or ask for the fuel flow in kg/h |
| 3 | High | P3 | Unit home and Do end card, Exam depth | Exam depth has no link on the unit home, before or after passing Do; the only mention is unlinked text "Part 5 (optional)" in a closed fold, and links appear only after all five skills are mastered, so an undergraduate would not find it | Add an optional fifth row "Exam depth, for engineering students" on the unit home from the start, and link it from the Do end card and the Part 5 text |
| 4 | High | P7 | Practise skill 1 (fuel in one hour) and Review question 2 | Correct answers typed with a space as thousands separator are refused: "2 595 gives only 1 significant figure"; a second try, "2 594,7", then removes the clean credit | In practice.js strip spaces between digits before counting figures, as LP.sigFigs in player.js already does |
| 5 | High | novice | Do, lowest propulsive efficiency | Entered 84.87 % and was told the flight then burns more than 34 tonnes, but with the numbers shown the minimum is 84.865 % and 84.87 % burns 33.998 t; the worked step also prints 0.3735 where the shown numbers give 0.3734 | Compute the check, feedback and worked step from the displayed values, and accept 84.87 |
| 6 | Medium | P1 | Practise, problems with a follow-up question (p9.png) | After a correct number (21.4) there is no visible "Right", the box and Check button stay active and a new question appears, so it looks as if the answer failed | Show "Right: 21.37. One more question" at once and lock the number box before the follow-up appears |
| 7 | Medium | P1 | Practise, skill 1 follow-up question | The same question, "Which unit does fuel ÷ thrust have then?", came four times in one skill with the same choices in the same order, so I clicked without reading | Ask it once per skill, then rotate other follow-ups and shuffle the choices |
| 8 | Medium | P1 | Watch, step 8 (w8.png) | The step jumps from plain division to rearranging an equation with five symbols, "use n for η" and a formula keypad, which is where a rusty learner would skip | Split it into two small moves, first divide both sides by F, then by η and H, with the first one shown or offered as a choice |
| 9 | Medium | P1 | Watch, step 11 | Propulsive efficiency = 2/(2 + Fs/V₀) is stated with no reason, and "Explain again, slower" does not explain it either | Add two lines on where it comes from (useful power against energy left in the wind) or a direct link to the step in c3 that derives it |
| 10 | Medium | P1 | Do, propulsive efficiency step (do4.png) | Flight speed, thermal efficiency and fuel heat have scrolled out of view and the hint names them without values, so the learner must scroll and remember three numbers | Repeat the needed givens as chips beside each hand step |
| 11 | Medium | P2 | Practise, c4.tsfc problems with a second question | A correct number (30.8) gets no "Right" or tick and Check still looks live; a surprise multiple choice appears, and missing it loses the clean answer for a correct calculation | Show "Right: 30.8. One more question" at once, lock the number box, and say before the start that the problem has two parts |
| 12 | Medium | P2 | Practise, length of a skill | The page promises "about 6 problems" a skill, but after 8 finished problems with a few slips the count was 1 of 3 clean, which feels endless | Say "6 if you make no slips, often 10 or more", or show how many are left |
| 13 | Medium | P2 | Practise, c4.derive | After switching between skills and getting the easy F = mf/TSFC on a later try, the next problem was the hard substitution giving (V₀ + Fs/2)/(k × H); not tested without switching skills | Keep the second problem a plain rearrangement even after a miss or a return to the skill, and put the hardest item last |
| 14 | Medium | P2 | Watch, captions on a phone | With sound off the caption box shows three lines and most steps need scrolling inside it; the definition of TSFC is cut at "thrust specific fuel" | When the voice is off, show the whole caption or put the text in the sheet below |
| 15 | Medium | P2 | Watch step 11, the trade | Propulsive efficiency = 2/(2 + Fs/V₀) appears with no reason, and "Explain again" does not derive it | Add a two-line derivation to "Explain again" or a direct link to the c3 step that derives it |
| 16 | Medium | P4 | Do, final answer and win message | 84 m/s passes with 33.97 t against 34 t, but the unit's own two-jet gap (15.2 model against 15.36 real, about 1 %) puts a real engine at about 34.3 to 34.4 t, over the limit, while the page says only "a little more" and "You won the contract" | State that the real engine would miss the limit by about 0.3 to 0.4 t and add a margin step, or call it a win in the simple model only |
| 17 | Medium | P4 | Watch step 11, trade chart | The straight TSFC line has no conditions on the chart or in the narration; fixed 44 % thermal efficiency is only in "Explain again, slower", so it looks like a general law | Add a chart label such as "one jet, 237 m/s, thermal efficiency fixed at 44 %" and say it in the narration |
| 18 | Medium | P4 | Practise and Exam depth, 1950s airliner turbojet | Cruise TSFC draws run 27.3 to 33.6 g/(kN·s) (0.96 to 1.19 lb/(lbf·h)), high against about 25 to 26 recalled for JT3C-class engines and inconsistent with 24 to 27 used for turbojets in the unit's Breguet problems | Check against published engine data and retune thermal efficiency and specific thrust so both sets agree |
| 19 | Medium | P5 | Practise, skill 5 (Rearrange and derive) | On opening, focus goes to a question whose first line is hidden under the sticky tab bar (question top y=100, tabs end y=121); on the first visit the whole worked example is above the view and is skipped by focus (43.png, 46.png) | Scroll with a margin for the sticky tabs, and on the first visit focus the worked example's heading instead of the question |
| 20 | Medium | P5 | Practise, problems with a second question (seen in c4.tsfc) | A correct number is accepted silently: no Right message is shown or announced, focus jumps to the next question and the number box still looks open (38.png) | Show and announce "Right: 17.59 g/(kN·s). One more question." before moving focus, and mark the number box as done |
| 21 | Medium | P5 | Unit page opening picture and Watch pictures | Fans, fuel level and air dashes loop for ever with no pause control; in Watch they run even while the player is paused | Add a visible pause button, stop the loops after one or two cycles, and stop them when the player is paused |
| 22 | Medium | P5 | Calculator in Practise | Buttons for the givens show rounded values that differ from the problem (0.087 for 0.08729, 0.035 for 0.0353), although the fuel-flow button inserts the full value | Show the same digits as the problem statement on the buttons |
| 23 | Medium | P5 | Do, hand steps at 200% zoom | The brief with flight speed, thermal efficiency and heating value scrolls out of view, and the calculator that repeats them sits above the steps, so the learner must go backwards for each step (53.png) | Repeat the needed givens as chips in each hand step, or put the tools after the current step |
| 24 | Medium | P5 | Unit page and end of Do, exam depth | The outcomes mention "Part 5 (optional)" but the parts list has only 4 parts and no visible link to exam depth was found on the unit page or after passing Do | Add an optional fifth row for exam depth to the parts list |
| 25 | Medium | P5 | Practise, skill 5, second problem | After one plain rearrangement the next problem was the hardest derivation, TSFC = (V₀ + Fs/2)/(k × H), a steep jump | Order the types so that plain rearrangements come first, then substitution, then the efficiency derivations |
| 26 | Medium | P6 | Do, own-words explanation | The exit task asks the learner to explain the trade, but an empty box plus Continue and one multiple-choice pick gives "Design task passed" | Require a non-empty sentence before the choices appear, then show a short checklist (same thrust, less speed added, more air, bigger fan, less waste) for self-marking |
| 27 | Medium | P6 | Do, hand steps to final answer | Entering 14.7, 85.1 and 83.1 is marked Right at every step, but the resulting whole number 83 is refused with "Go higher" and the rounding is never named as the cause | Ask for 4 figures through the chain, or detect 83 and explain that early rounding moved the result from 84.5 to 83.1 |
| 28 | Medium | P6 | Do, structure | Step headings supply the whole solution plan and the last hand step prints "About 84.5 m/s" just before the model opens, so the slider has nothing left to discover | Let the learner choose the order of steps first, and do not print the exact value until the whole-number answer is given |
| 29 | Medium | P6 | Practise, mastery rule in c4.tsfc and c4.specific | Both skills were mastered although fuel flow from TSFC and jet speed had only been done guided, never alone | Require each listed problem type to be clean once on your own before the skill is called mastered |
| 30 | Medium | P6 | Watch step 4 | Before the answer the stage shows the full formula and "× 40.05 kN × 2 engines × 3,600 s", so the learner only does the arithmetic and grams to tonnes | Hide the factor row until the answer or the first hint |
| 31 | Medium | P3 | Exam depth, skill c4.exam | The exam question gives jet speed, jet pressure, nozzle area and fuel flow, so it is substitution; a real paper gives jet-pipe temperature and pressure and expects a choking test first | Add a variant that starts from jet-pipe total temperature and pressure and asks for the choking check, jet speed, jet pressure and area before Fs and SFC |
| 32 | Medium | P3 | Watch step 11 and skill c4.link | Propulsive efficiency 2/(2 + Fs/V0) is stated without derivation and never linked to the textbook form 2/(1 + Vj/V0); it relies on unit c3, whose lesson folder is not in this build | Add a two-line derivation in the "more" text, put 2/(1 + Vj/V0) in the notation table, and add it as a derive item |
| 33 | Medium | P3 | Exam depth, skill c4.range | The Breguet equation is printed in every question and never derived, though deriving it is a standard exam part | Add a short derivation from dW/dt = -g x TSFC x D with L = W, and one formula item that asks for a step of it |
| 34 | Medium | P7 | Watch step 4 (fuel in one hour) | The board formula "fuel = TSFC × thrust × 2 × t" uses t for time while the answer box beside it uses t for tonnes | Write "time" in the board formula, or "tonnes" beside the box |
| 35 | Medium | P7 | Watch step 8 (write TSFC) | The board and question show η, but typing V0/(η·H) returns "Unknown symbol η. Use only V₀, n, H" without saying that n stands for η | Accept η as n, or add "type n for η" to the message |
| 36 | Medium | novice | Practise skill 5, second and third problems | Big jump from an easy rearrangement to inverting p = 2/(2 + Fs/V0); the promised first step was only a general method, and hint 1 on the next problem repeated a line already shown | Show the real first line, add an easier problem between, and make hint 1 add something new |
| 37 | Medium | novice | Practise skill 5, mastery count | Two clean answers on my own did not count because I had missed those problems before, so the count was 0 of 3 after 7 problems | Give visible partial credit for a fixed problem, or serve a fresh one sooner |
| 38 | Medium | novice | Watch step 4 | American unit conversion and trip fuel are taught in one step, the question covers only the fuel, and the caption is cut off and must be scrolled | Split it into two steps or move the American unit to Practise |
| 39 | Medium | novice | Watch step 11 | The propulsive efficiency formula 2/(2 + Fs/V0) appears with no reason or derivation | Add one line on where it comes from, or a link to the unit that derives it |
| 40 | Medium | novice | Review question 1 | Forgetting that kN is 1,000 N gave only a generic check your working message, and neither hint mentions kN | Detect the kN slip and say to change kN into N first |
| 41 | Low | P1 | Practise, skill 3 worked example | Forgetting the 3,600 (32.2 instead of 116) gives only "Check this step's calculation", although the full problem has a specific message for this slip | Add the hours-to-seconds message to that step's own box |
| 42 | Low | P1 | Review, last question | Both questions were answered, but leaving without pressing a final "Next problem" kept Review unticked and restarted it with new questions | Save completion when the last answer is checked and label the last button "Finish review" |
| 43 | Low | P1 | Watch, step 4 (w4b.png) | American units and the trip fuel calculation share one step, and the caption overflows its box at 1280×800 | Move the American unit into its own short step or into "Explain again" |
| 44 | Low | P1 | Practise, skill mastered screen (p10.png) | The page says one skill is enough for today, but the mastery screen offers only "Next skill" and "Skip to the design task" | Add a "Stop here for today" button that confirms progress is saved and names tomorrow's review |
| 45 | Low | P2 | Do, highest TSFC step | 14.74 is marked "Not yet" because a limit is rounded down, but the question does not say so beforehand | Add "round down, so that you stay within the limit" to the question, or make this reply a free reminder |
| 46 | Low | P2 | Practise and Review, value chips | The air flow symbol ṁ shows as "m˙" with the dot beside the letter in the monospace chips | Use a font that has the combined character, or draw the dot above |
| 47 | Low | P2 | Practise, formula problems on a phone | The symbol keys start below the bottom of the 844 px screen, so they are easy to miss | Put one row of keys directly under the input |
| 48 | Low | P4 | Watch step 10 narration | "That wind took energy from the fuel, and it pushes nothing" is loose, because the momentum of that air is the reaction to the thrust and only its leftover kinetic energy is wasted | Say "the energy left in that wind is wasted" |
| 49 | Low | P4 | Watch step 4 feedback | "15.36 × 40.05 is 615.3" does not follow from the printed numbers, which give 615.2 | Print 615.2 or write "about 615" |
| 50 | Low | P4 | Watch step 8 formula box | Typing η returns "Unknown symbol" although the question and equation show η | Accept η as an alias for n |
| 51 | Low | P4 | Exam depth, jet to trip fuel | The jet is at 56.7 kPa in 24.3 kPa air but the question never says that the convergent nozzle is choked | Add "the convergent nozzle is choked" to the question |
| 52 | Low | P4 | Practise value chips | The dot of ṁ is drawn beside the m in the monospace font | Set that symbol in the text font |
| 53 | Low | P5 | Watch, transcript panel | After Tab moves focus out of the panel, Escape no longer closes it and it keeps covering the lesson controls (24.png) | Let Escape close the open panel wherever focus is |
| 54 | Low | P5 | Watch, feedback and choices at 200% zoom | The sticky Continue button covers the last lines of a long explanation (13.png), and after a wrong choice the newly focused choice is partly cut off by the tab bar (11.png) | Add scroll margins above and below for the sticky bars |
| 55 | Low | P5 | Watch captions at 200% zoom | The caption box shows only three lines, so long narration is cut in mid-sentence when it is not playing, and it comes late in the tab order (06.png) | Let the caption box grow at high zoom, or place it before the question in the tab order |
| 56 | Low | P5 | Practise and Review, givens | The dot of ṁ is drawn beside the m in the monospace chips, so it reads as "m˙=" (30.png) | Use a font with the combined character, or write "air flow m" |
| 57 | Low | P5 | Practise, unit question | A wrong unit choice is answered with "Not that verdict.", which does not fit a question about units (39.png) | Use "Not that one." as in the Do task |
| 58 | Low | P6 | Watch, Practise and Do number boxes | The exit task says "with units" but the unit is always printed beside the box, so the learner rarely has to supply one | On some on-your-own problems, let the learner choose or type the unit |
| 59 | Low | P6 | Practise, guided step 1 of c4.tsfc | Typing 0.8357 where 835.7 g/s is wanted gives only "Check this step's calculation" while final answers get exact diagnoses | Add traps for the factor of 1,000 to the intermediate steps |
| 60 | Low | P6 | Practise, first worked example at 1366 x 768 | The answer bar covers the worked first line, so the learner is asked for step 2 without seeing step 1 | Scroll the worked steps into view or let the bar take less height on short screens |
| 61 | Low | P6 | Practise, value chips | The dot of the air flow symbol is drawn beside the m instead of above it | Use a font with a proper combined glyph for this symbol in the chips |
| 62 | Low | P3 | Do, highest TSFC step | Normal rounding to 14.74 is answered "Not yet. That is just over the limit", but the question does not mention rounding, unlike the matching Practise question | Add "give figures that keep within the limit" to the question, or make the first such answer a free reminder |
| 63 | Low | P3 | Exam depth pages | The stage keeps the airliner fuel-tank picture during nozzle and pressure-thrust problems, and the dot of m-dot prints beside the m in the data list | Show a labelled nozzle sketch with pj, p0, A, Vj and V0, and fix the m-dot glyph in the data list font |
| 64 | Low | P7 | Review and Practise value chips | The dot of ṁ is drawn beside the m instead of above it, so it reads "m˙=" | Use a font with a correct combining dot in the chips, or write only "air flow" |
| 65 | Low | P7 | Do, second efficiency step heading | "What must the engine turn into push?" does not match the question below it, which asks for the lowest propulsive efficiency | Use a literal heading such as "The propulsive efficiency you need" |
| 66 | Low | P7 | Practise hints, skills 3 and 5, and Do hint | "Turn it round" and "Turn both sides over" are figurative for a non-native reader | Say "Rearrange the formula" and "Take 1 ÷ each side" |
| 67 | Low | P7 | Watch step 4 narration | "pounds per pound of thrust per hour" has two "per" in a row and is hard to parse by ear | Say "pounds of fuel, for each pound of thrust, in one hour", as the slower explanation already does |
| 68 | Low | novice | Practise intro | It says about 6 problems per skill, but I needed 7 to 10 per skill and 42 in total | Say 6 to 10 problems |
| 69 | Low | novice | Practise, two-part problems | A right number gets no response until the second question is answered | Confirm the number as soon as it is checked |
| 70 | Low | novice | Practise skill 1, unit follow-up | The same unit question came back with the same options in the same order | Vary the unit or shuffle the options |
| 71 | Low | novice | Review and Practise number boxes | The dot of m-dot is drawn beside the m instead of above it | Use a font that places the combining dot correctly |

Note on #29: approved rule, not a fault of c4.

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, net thrust of one jet \| wrong \| 212.3 m/s, forgot kN to N, with hint 1 open
  - Review 2, kN to lbf \| right \| 90,100 lbf
  - Watch step 2, guess the 1 percent saving \| right \| about 350 kg
  - Watch step 3, TSFC \| wrong \| 0.0154, left it in kilograms
  - Watch step 4, fuel in one hour \| wrong \| 4429, kilograms instead of tonnes
  - Watch step 5, take-off against cruise TSFC \| wrong \| it is better at take-off
  - Watch step 6, specific thrust \| right \| 101.4 N·s/kg
  - Watch step 8, write the TSFC formula \| wrong \| H*n/V0, upside down
  - Watch step 9, better engine for a fighter \| right \| no, its fan is too big and heavy
  - Watch step 12, propulsive efficiency \| right \| 82.4 %
  - Practise skill 1, worked example \| right \| 15.5 g/(kN·s)
  - Practise skill 1, guided TSFC \| right \| 709.6 g/s then 16.03
  - Practise skill 1, own TSFC and unit \| right \| 34.58 and kg/(N·h)
  - Practise skill 1, guided American units \| wrong \| second step 0.0303, multiplied by 0.0353 instead of dividing
  - Practise skill 1, guided American units again \| right \| 19.066 then 0.673
  - Practise skill 1, guided fuel in an hour \| right \| 454.5 g/s then 1636 kg/h
  - Practise skill 1, own TSFC and unit again \| right \| 34.67 and kg/(N·h)
  - Practise skill 1, own American units \| right \| 25.2 g/(kN·s)
  - Practise skill 2, worked example \| right \| 110 N·s/kg
  - Practise skill 2, guided specific thrust \| right \| 28,910 N then 92.5
  - Practise skill 2, guided air flow and fan size \| right \| 90.5 kg/s, fan gets bigger
  - Practise skill 2, own air flow and fan size \| right \| 395 kg/s, fan gets smaller
  - Practise skill 2, guided jet speed \| right \| 504.9 then 739.9 m/s
  - Practise skill 2, own specific thrust \| right \| 466 N·s/kg
  - Practise skill 2, own air flow and fan size again \| right \| 173 kg/s, fan gets smaller
  - Practise skill 3, worked example \| right \| 78.67 t
  - Practise skill 3, guided trip fuel \| wrong \| 2310, grams instead of kilograms each second
  - Practise skill 3, guided trip fuel again \| right \| 0.7725 kg/s then 6.95 t
  - Practise skill 3, guided fuel saving \| right \| 1.4744 kg/s, 39,809 kg, 995 kg
  - Practise skill 3, own trip fuel \| right \| 2.93 t
  - Practise skill 3, guided TSFC from a fuel limit \| wrong \| 864.4 g/s, both engines instead of one
  - Practise skill 3, guided TSFC from a fuel limit again \| right \| 750 g/s then 16.1
  - Practise skill 3, own fuel saving \| right \| 3046 kg
  - Practise skill 3, own TSFC from a fuel limit \| right \| 16.3 g/(kN·s)
  - Practise skill 4, worked example \| right \| 16.4 g/(kN·s)
  - Practise skill 4, guided TSFC from efficiency \| right \| 16.007 MJ/kg then 14.99
  - Practise skill 4, own TSFC from efficiency \| right \| 29.1 g/(kN·s)
  - Practise skill 4, guided four-step chain \| right \| 0.9057, 0.6883, 0.2753, 20.66
  - Practise skill 4, guided propulsive efficiency for a target \| right \| 0.3023 then 75.6 %
  - Practise skill 4, own chain \| wrong \| 7.06, left out the thermal efficiency
  - Practise skill 4, own chain again \| right \| 15.78 g/(kN·s)
  - Practise skill 4, own TSFC from efficiency again \| right \| 20.14 g/(kN·s)
  - Practise skill 5, F from TSFC \| wrong \| TSFC*mf
  - Practise skill 5, Fs from p \| wrong \| V0*2/p-2, missing brackets, not counted as wrong by the page
  - Practise skill 5, put p into TSFC \| wrong \| V0*(2*V0+Fs)/(2*k*H), V0 not cancelled
  - Practise skill 5, p from TSFC \| right \| V0/(k*H*TSFC)
  - Practise skill 5, fuel for a distance \| right \| 2*d*F/(n*H)
  - Practise skill 5, Fs from p on my own \| right \| V0*(2/p-2)
  - Practise skill 5, put p into TSFC on my own \| right \| (2*V0+Fs)/(2*k*H)
  - Practise skill 5, n from TSFC \| right \| V0/(TSFC*H)
  - Practise skill 5, TSFC from mf, Fs and m \| wrong \| mf/Fs*m, missing brackets, not counted as wrong by the page
  - Practise skill 5, TSFC from a fuel limit \| right \| M/(2*F*t)
  - Do, prediction of specific thrust \| wrong \| 98 m/s, the answer is 84
  - Do, air flow \| right \| 408.7 kg/s
  - Do, highest TSFC \| right \| 14.7 g/(kN·s)
  - Do, lowest propulsive efficiency \| wrong \| 37.3 %, gave the overall efficiency
  - Do, specific thrust from efficiency \| right \| 84.5 m/s
  - Do, highest whole-number specific thrust \| right \| 84 m/s, after testing it on the slider
  - Do, what the saving costs \| right \| a bigger, heavier fan with more drag
- Stuck points:
  - Review question 1 \| Did not know the formula and forgot the kN conversion; the feedback was generic, so I used both hints and noticed the kN myself
  - Watch step 8, write the TSFC formula \| Had the fraction upside down and was unsure how to rearrange; the inverted message and both hints got me through
  - Practise skill 5, Fs from p \| Did not know how to get Fs out of the bottom of the fraction; used both hints
  - Practise skill 5, put p into TSFC \| Did not see that V0 cancels; hint 1 only repeated the given line, so I redid the fractions and then got it
  - Do, lowest propulsive efficiency \| 84.87 was rejected although it meets the limit with the numbers shown; read window.__practice.P (no help), checked it with a calculation, then pressed Show me this step and typed 84.88

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 6 | 8 | complete | 1 | $2.38 | `52fd6c9b9b1d` |
| P2 | 8 | 8 | 7 | 6 | 7 | complete | 1 | $2.76 | `f8d6a13e0b94` |
| P4 | 9 | 8 | 7 | 7 | 8 | complete | 1 | $2.16 | `e24dc22efc15` |
| P5 | 8 | 8 | 8 | 8 | 9 | complete | 1 | $2.97 | `8180a9bdbf1c` |
| P6 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $2.30 | `0cf4b6fe44ec` |
| P3 | 9 | 6 | 7 | 7 | 8 | complete | 1 | $2.61 | `93825f80f1f0` |
| P7 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $2.01 | `6d8df04013e8` |
| novice | 7 | 9 | 7 | 7 | 6 | complete | 1 | $4.10 | `40e72b99ee43` |
