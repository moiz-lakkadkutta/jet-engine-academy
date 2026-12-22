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
