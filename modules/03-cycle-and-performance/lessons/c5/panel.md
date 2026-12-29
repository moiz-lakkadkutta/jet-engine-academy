# c5 persona panel

Written by `node tools/panel.mjs --unit c5` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `cf52186f3702` · cost this run: $24.63
- Panel: P1 P2 P4 P5 P6 P3 P7, and the learning gate (novice: P1, cold)
- Page: built, modules/03-cycle-and-performance/units/c5.html (3570264c9860)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 5 Rearrange and derive, first problem | The box titled "Worked example: a different formula, the same method" shows the identical question with its full answer directly above the input, and copying it counts as 1 of 3; it happened again after clearing progress | Make the worked example draw a different formula from the one asked, for example the turbine exit or the efficiency itself **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 2 | High | P4 | Watch steps 1 and 9, and Explain again | 853 K perfect and 85.5 K extra are given as ESN 011 values, and the text says the engine model has the same price of the losses; the course's own cp(T) gives 825 K perfect, 900 K real and 74 K extra | Say "with constant cp" at the hook and replace the false sentence with the engine model's 825, 900 and about 74 K **[fixed: the first step says that cp is kept at one value, step 9 no longer claims the same price]** |
| 3 | High | P5 | Practise, skill 5 Rearrange and derive, first problem | The box titled "Worked example: a different formula, the same method" shows the identical question and its full answer T₂ = T₁ + (Ts − T₁)/η directly above the input; copying it scored "Right on the first try. That is 1 of 3" (51.png) | In a mission, make the worked example draw a different variant from the one asked, and add a test that the two questions differ **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 4 | High | P6 | Practise, c5.derive, first problem | The box titled "Worked example: a different formula, the same method" works the very question asked below it, so the answer T₂ = T₁ + (Ts − T₁)/η is copied and counts as right on the first try; seen on 3 of 3 fresh starts (p9.png) | Let the worked example use another variant than the mission's fixed one, for example η from T₁, T₂ and Ts, and add a test that the two differ **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 5 | High | P6 | Practise, missions of c5.exit, c5.meas, c5.poly and c5.turb | A mission finishes after one worked and two guided problems, even with no mistakes before the third; the worked one asks only for the last line and guided labels state the method, so no independent answer is needed before "You can find how hot a real compressor makes the air" | Make the third problem of each mission "On your own" with one answer box, and show the steps only after a miss **[shared: the short Practise of all lessons; LATER.md]** |
| 6 | High | P3 | Practise, c5.derive, first problem | The box titled "WORKED EXAMPLE: A DIFFERENT FORMULA" shows the same question and its full answer, T₂ = T₁ + (Ts − T₁)/η, directly above "Your turn"; copying it counts as right on the first try (derive1b.png) | Make the worked example use a different variant from the question, also while the mission order fixes the type **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 7 | High | P3 | Practise, c5.meas and c5.poly | The standard exam problem, polytropic efficiency from measured T₁, T₂ and PR, is missing, so conversion only goes from e to the whole although the exit task says convert one to the other | Add an Exam depth part or optional problem type with e = k ln(PR) / ln(T₂/T₁), and the route from η of the whole to e **[fixed in part: the rule from a measurement stands in step 8’s "Explain again"; a problem type of its own: LATER.md]** |
| 8 | High | P7 | Watch steps 8, 10, 12 and Practise c5.poly, c5.turb | "Power" means the exponent, but in an engine lesson it reads and sounds like kilowatts: "A real turbine cools the gas less, so the power gets smaller: k × e" and the spoken "the efficiency now multiplies the power"; Review says "exponent" and c5.exit also uses "power" for real power | Say "exponent" everywhere for k, k ÷ e and k × e, in text and voice, and keep "power" for kW **[fixed, in text and voice]** |
| 9 | Medium | P1 | Watch step 8, small steps | The learner must write PR^(k/e) but the narration only says the efficiency changes the power; the reason e goes under k is only in "Explain again, slower" | Say and show before the question that one tiny real step warms the air 1/e times as much, so the same factor lands in the power **[fixed: "each real rise is the perfect rise, divided by that efficiency"]** |
| 10 | Medium | P1 | Watch step 12 and the first turbine problem in Practise skill 2 | One step carries both the turned-over efficiency and the k × e rule; with the arrows the k × e formula never shows on the board, and Practise then asks for a turbine's perfect exit although Watch never showed T₁ ÷ PR^k | Split the turbine into two steps, keep both formulas on the board when stepping, and put the divide rule in the guided label **[fixed: the board keeps the small-step rule, the guided label shows T₁ ÷ PR^k]** |
| 11 | Medium | P1 | Do, explain question | "On a normal day the same metal allows a pressure ratio of 15.2" seems to contradict the 17.31 times and 938 K told all through the unit; the 900 K limit is only called made up after the last question | Say in the brief that 900 K is an invented, stricter limit and that ESN 011 itself runs at 17.31 **[fixed: the limit is 950 K, above the normal 938 K; 18.0 on a normal day, answer 14.5]** |
| 12 | Medium | P1 | Unit page after finishing everything | With all seven missions done the page says "0 of 5 skills mastered" and Practise has no tick, which makes about an hour of work feel uncounted | Lead with "5 of 5 missions finished", tick Practise, and show mastery as an optional next level **[fixed at the end of the Do: finished missions first]** |
| 13 | Medium | P1 | Practise skill 1 two-step problem and Do whole-efficiency step | One box labelled "After the first" hides a power, a subtraction, a division and an addition; the Do efficiency box is just as packed and is not needed for the answer | Split the first box into perfect exit and real exit, split the Do efficiency into two ratios, and say why it is asked **[left: LATER.md]** |
| 14 | Medium | P2 | Practise, c5.derive first problem | The box headed "WORKED EXAMPLE: A DIFFERENT FORMULA, THE SAME METHOD" is word for word the same problem as YOUR TURN and prints its answer; copying it gave "Right on the first try. That is 1 of 3" (53.png, 54.png) | Use a different formula of the same kind as the worked example, such as the turbine exit or the work per kilogram **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 15 | Medium | P2 | Review, check 2 (t1.work, natural gas) | Typing the rise alone, 38, when the answer is 81.3 gives "Close, but 0.45 % off: use the cp given"; that is only true for air, not for cp = 2,140 (10.png) | In t1 skills.js show the 0.45 % wording only when cp is about 1.0045; otherwise say "That is the rise. Multiply it by cp" **[shared: t1’s skills.js; told to the keeper]** |
| 16 | Medium | P2 | Watch step 11, compressors A and B | The learner cannot tell "equally good" from "B is better" with 87.3 % at 4 times and 84.7 % at 17.31 times, so it becomes a guess | Give a way to decide, such as the curve of whole efficiency against pressure ratio for one step efficiency with A and B on it, or a hint that says how to compare **[fixed: a second hint compares both at the same squeeze]** |
| 17 | Medium | P2 | Do, end card | After passing, "Practise one skill" opens the already finished derive problem, whose main button "Next mission: Hot day, same metal" leads back to the task just passed (72.png, 73.png, 82.png) | When Do is passed, open a fresh problem in a skill not yet mastered and drop the Do button there **[fixed in part: the button leads back to Practise as a whole]** |
| 18 | Medium | P4 | Do, Hot day same metal | The page says the compressor squeezes 17.31 times on a normal day, then that the same metal allows only 15.2 on a normal day; the 900 K limit is below the unit's own 938 K take-off exit, and 12.3 ends with "may take off" | Set a limit above 938 K so the normal day passes and recompute the answer, and add a line that a lower pressure ratio costs thrust **[fixed, with row 11; the thrust is named too]** |
| 19 | Medium | P4 | Watch step 3, Explain again and glossary | Perfect is defined only as no friction and no entropy made, and called the least work that could do it; adiabatic is never stated, and an isothermal reversible squeeze needs less work | Add "and no heat gets in or out" to the definition and say "least work without cooling" **[fixed]** |
| 20 | Medium | P4 | Practise, skill 5 Rearrange and derive, first problem | The box titled "a different formula, the same method" shows the identical question with its full solution, then asks for it; reproduced after clearing progress | Make the worked example use another variant when a mission fixes the problem type **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 21 | Medium | P5 | Do, after the last answer | Focus jumps to the "Practise one skill" link at y 790 in a 450 px high window, so the focus ring and the "Design task passed" message are both off screen at 200% zoom (68.png) | Scroll the focused element into view, or move focus to the pass message first **[left: LATER.md]** |
| 22 | Medium | P5 | Do, live model slider | One arrow press updates the slider value text, the live picture caption, the number output and the live summary line, three of them with nearly the same sentence, so a screen reader is likely to repeat itself on each of about 26 presses | Keep the slider value text and silence the other live regions while the slider has focus **[fixed in part: the number is silent; the picture’s caption is shared]** |
| 23 | Medium | P5 | Watch, step 12 (turbine) | Stepping without Play, the board stays at η = real fall ÷ perfect fall and the small-step turbine rule with PR^(k × e) never appears, even after answering, though skill 4 needs it (37.png) | Show the final board formula once the question is answered, whether or not the narration has played **[fixed, with row 10]** |
| 24 | Medium | P6 | Do, hand steps | The task sets out the plan (temperature ratio, pressure ratio, whole) and gives 12.31 as the exact limit, so the final answer is only rounding down and the learner never chooses the method | Ask for the pressure ratio in one box first and open the separate steps only after a miss or on request **[left: LATER.md]** |
| 25 | Medium | P6 | Watch step 8 | The learner must write PR^(k ÷ e) but the reason e goes under k is only in the optional "Explain again", so the formula is guessed from "the power must be larger" | Show one tiny step on the main board first: perfect share k, real share k ÷ e, then add the steps up **[fixed, with row 9]** |
| 26 | Medium | P6 | Watch step 11 | Whose blades are better cannot be decided from 87.3 % at 4 times and 84.7 % at 17.31 times; the needed small-step value appears only in the feedback, so the learner eliminates options | Give e = 0.895 for B and let the learner compute what the same blades would score at 4 times, then compare with A **[fixed, with row 16]** |
| 27 | Medium | P6 | Exit level, explain why the whole differs from its steps | This outcome is tested only by multiple choice in Watch, step 12's stem already says the gas stays hotter, and the written answer in Do is about the hot day and is not marked | Add a short task that orders or completes the cause chain for a compressor and then for a turbine **[left: LATER.md]** |
| 28 | Medium | P3 | Watch step 8 and c5.derive | PR^(k/e) is never derived: "Explain again" gives words only and the worked line just says the power becomes k/e | Add an optional short derivation from dT/T = (k/e) dp/p, integrated to the power law **[fixed: in "Explain again"]** |
| 29 | Medium | P3 | Watch step 12 and c5.turb | The whole efficiency of a turbine from its small-step efficiency is never asked as a number or a formula; the only example is hidden in "Explain again" | Add a turbine conversion problem and the formula (1 − PR^(−k e)) / (1 − PR^(−k)) **[fixed in part: the formula stands in "Explain again"]** |
| 30 | Medium | P3 | Do, final explanation | The task says the metal allows 15.2 on a normal day, but Watch runs the same engine at 17.31 and 938 K on that day, above the 900 K limit | Say in the brief that this is a different, weaker disc than the one in Watch, or choose a limit that fits 17.31 on a normal day **[fixed, with row 11]** |
| 31 | Medium | P7 | Practise c5.derive, first problem | The box titled "Worked example: a different formula, the same method" showed the same formula as the question, so the answer stood above the answer box | Make the worked example use another variant while a mission fixes the type **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 32 | Medium | P7 | Watch step 12 | Without Play the board shows only η = real fall ÷ perfect fall; T₁ ÷ T₂ = PR^(k × e) is shown only during the last spoken sentence, yet mission 4 needs it | Keep both turbine formulas on the final board of step 12 **[fixed, with row 10]** |
| 33 | Medium | P7 | Practise c5.exit, two compressors in a row | Labels "After the first", "Rise in the second", "After the second" stand beside placeholders "after step 1" and "after step 2", which mean calculation steps, while the problem also has two compressor steps | Write "Temperature after compressor step 1" and "Rise in compressor step 2", and change the placeholder to "first fill in box 1" **[fixed]** |
| 34 | Medium | P7 | Practise c5.turb and c5.meas, Review question 2 | A comma marks thousands beside decimal points: one problem shows T₁ = 1,148 K and cp = 1.148, which look equal to a reader who uses decimal commas | Write 1148 K, or use a thin space for thousands **[shared: number style]** |
| 35 | Medium | P7 | Do, hot day task | The task allows 900 K and says a normal day allows 15.2, but Watch had the same engine at 17.31 and 938 K on a normal day; the note that the limit is made up comes only at the end | Say in the task text that the 900 K limit is invented and lower than the engine's normal exit temperature **[fixed, with row 11]** |
| 36 | Medium | novice | Review, check 1 | The first task after the film is a cold helium problem that needs undoing a power; a rusty beginner misses it and ends Review at 0 of 2 | Start with an easier warm-up or a one-line reminder of how to undo a power **[shared: the Review’s problems are those of the earlier units]** |
| 37 | Medium | novice | Watch step 12 and Practise skill 2, turbine problem | Watch gives the turbine rule only in words and hides its number example behind Explain again; the first turbine question comes before the turbine mission, so I multiplied instead of dividing and got 1452 K | Show Ts = T1 ÷ PR^k with one worked number in the main step, before any turbine question **[fixed in part, with row 10]** |
| 38 | Medium | novice | Practise skill 5, first problem | The worked example is headed A different formula, the same method, but it is the same formula and question as Your turn, so the answer can be copied for a first-try right | Use a truly different formula in the worked example **[shared: practice.js, repaired in #163; comes with the merge of main]** |
| 39 | Medium | novice | Practise, missions 1 to 5 | The intro promises on your own, but every mission finished on worked, guided or first-step-shown problems, so the Do task was my first solo efficiency conversion | Make the third problem of a mission an on-your-own one, or say plainly that missions are guided **[shared: the short Practise of all lessons; LATER.md]** |
| 40 | Medium | novice | Do task, explanation | It asks why a hot day allows less squeeze, but never why the whole is worse than its steps, which the exit task requires | Add one short explain question after the 85.4 % answer **[fixed in part: the reply after the whole’s efficiency gives the reason]** |
| 41 | Medium | novice | Practise skill 3, whole from small steps | Feedback says Take 1 from each ratio first but not why, so the step feels like a trick | Add that ratio minus 1 is the rise divided by the inlet temperature **[fixed]** |
| 42 | Low | P1 | Review question 1 | Review uses T₂, T₃, r and exponent, while the lesson minutes later uses T₁, T₂, PR and k for the same things | Use the unit's own symbols in Review or add one line that links the two sets **[shared: Review]** |
| 43 | Low | P2 | Do, live model | The hand step already gives 12.31 as "the exact limit", so 12.3 can be typed without touching the slider | Ask something only the model shows, such as how many kelvin one more tenth costs, or open the model before the exact answer **[left: LATER.md]** |
| 44 | Low | P2 | Practise, turbine worked example | The shown line (1,612 - 1,171) × 0.90 = 397.3 gives 396.9 on a calculator because the displayed 1,171 is rounded (52.png) | Show one more figure in intermediate values, 1,170.6 **[fixed]** |
| 45 | Low | P2 | Watch step 5 | Typing 250 gives "To 3 figures it is 249" and then "makes 249.5 K", which a student rounds to 250 | Skip the 3-figure note when the shown value ends in 5, or show 249.48 **[left: LATER.md]** |
| 46 | Low | P2 | Watch step 6 and Practise c5.meas | Watch accepts 88 for 88.1 %, but Practise stops 87 and wants 87.0 | Use the same rule for significant figures in both parts **[left: LATER.md]** |
| 47 | Low | P2 | Review, check 1 | The question labels inlet and exit T₂ and T₃, while this unit uses T₁ and T₂ for the same things | Use "in" and "out" labels, or T₁ and T₂, when the skill is reviewed here **[shared: Review]** |
| 48 | Low | P2 | Do, first screen on a phone | The fixed answer bar hides the actual question, "What is the highest pressure ratio, with one decimal", until the learner scrolls (60.png) | Put the question before the background text or open the sheet at full height **[shared: the phone’s Do]** |
| 49 | Low | P4 | Symbols and words, turbocharger | It is defined as a small compressor driven by a turbine, but a turbocharger is both, and Practise asks about the turbine of a turbocharger | Define it as a small compressor and turbine on one shaft **[fixed]** |
| 50 | Low | P4 | Notation table, symbol k | k means (γ − 1)/γ here, but many textbooks use k for γ itself, with no warning | Add a line that some books write k for γ **[fixed]** |
| 51 | Low | P4 | Symbols and words, Step | A step is said to be a stage in a real compressor, but the example step has a pressure ratio of 4, far above a normal axial stage | Say the example step is a block of several stages **[fixed]** |
| 52 | Low | P4 | Watch step 8 and skill 5 | The small-step rule is stated as "the power becomes k/e" and never derived, although an outcome promises to derive the formulas | Add an optional short derivation from dT/T = (k/e) dp/p **[fixed, with row 28]** |
| 53 | Low | P4 | Watch step 13 picture | The closing chart of whole turbine and whole compressor has no label for the pressure-ratio axis | Label the horizontal axis "pressure ratio" **[fixed]** |
| 54 | Low | P5 | Practise and Do, mission message | The "You built the first wheel!" message covers the Back link and page title for 6 seconds, even while the Back link has keyboard focus (49.png) | Place it where it covers no control, or let Escape close it **[shared: kit/fun]** |
| 55 | Low | P5 | Do, live model step buttons | At 200% zoom the −0.1 and +0.1 labels break over two lines as "-0." and "1" (64.png) | Stop these labels wrapping and let the buttons share the width evenly **[fixed]** |
| 56 | Low | P5 | Watch and Do text | Numbers separate from their units at line ends, such as "90 / %" and "377.6 / K", which is hard to follow when zoomed (11.png, 60.png) | Use non-breaking spaces between number and unit and around "k =" **[shared: number style]** |
| 57 | Low | P5 | Watch, progress bar buttons | The 13 step buttons are exposed to screen readers with repeated names such as "Step 5: Add the steps up" and "Step 6: Add the steps up", but Tab cannot reach them | Hide them from assistive technology or give them unique names and keyboard access **[shared: player]** |
| 58 | Low | P5 | Opening film | Escape does nothing once Tab has moved focus out of the Pause and Skip buttons to the page body | Listen for Escape on the whole document while the film is open **[shared: kit/fun/open.js]** |
| 59 | Low | P5 | Watch, chapter label over the picture | The grey label "Chapter 2 of 4 · One number for the loss" measures about 4.4 to 1 over the lighter part of the background (14.png) | Raise the label from 50% to about 70% opacity **[shared: player.css]** |
| 60 | Low | P6 | Practise, c5.turb worked example | The shown working (1,615 − 1,165) × 0.91 = 409.7 K gives 409.5 by hand, because Ts is printed rounded to a whole kelvin | Print temperatures above 1,000 K with one decimal in the working, or compute each line from the printed values **[fixed]** |
| 61 | Low | P6 | Unit page introduction and Watch step 7 | The introduction says "the next step pays for it", which gives away the guess in step 2, and the empty graph in step 7 is already marked down to 86 | Move that sentence to after Watch, and hide the lower axis label until the learner has chosen **[fixed: both places on the home page]** |
| 62 | Low | P3 | Watch step 3 | Isentropic efficiency is taught with bars only, with no T–s diagram, which is how lecture notes and exams show it | Add an optional T–s sketch with points 1, 2s and 2 **[left: LATER.md]** |
| 63 | Low | P3 | Watch steps 8 and 13 | The graphs have no axis labels, so the turbine and compressor curves cannot be read as efficiency against pressure ratio (s8more.png, s13.png) | Label the axes and give one value at the end of each curve **[fixed in part: the last picture names its axis]** |
| 64 | Low | P3 | Practise, c5.turb worked example | The printed line (1,655 − 1,124) × 0.91 = 482.9 does not match its own printed numbers, which give 483.2 | Print one more figure in intermediate temperatures above 1,000 K **[fixed]** |
| 65 | Low | P7 | Practise c5.exit and c5.poly | "Raises its pressure 14 times" can mean fourteen separate rises | Write "raises the pressure to 14 times its inlet value" **[fixed]** |
| 66 | Low | P7 | Review question 1 | Review uses T₂ before, T₃ after and r, while this unit uses T₁, T₂ and PR for the same things | Add one line that maps the symbols, or use the unit's symbols **[shared: Review]** |
| 67 | Low | P7 | Watch steps 8, 11, 12 | Idioms are hard for a non-native reader: "e goes under the line", "blade for blade", "a turbine lives on hot gas", and the spoken "take one from each" for subtracting 1 | Use literal words: "divide by e", "compared one blade with one blade", "hot gas can still do work", "subtract 1 from each ratio" **[fixed]** |
| 68 | Low | P7 | Practise c5.turb worked example | The line (1,615 − 1,086) × 0.89 = 471.0 gives 470.8 on a calculator, because the shown 1,086 is rounded | Show 1085.8 in the worked line, or add "calculated with unrounded values" **[fixed]** |
| 69 | Low | novice | Do, final button | Practise one skill opens the already finished skill 5 problem, whose main button leads back to the Do task just passed | Open a fresh problem in the weakest skill **[fixed in part, with row 17]** |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, pressure ratio from temperatures \| wrong \| 1.30, the temperature ratio, after one hint
  - Review 2, work per kilogram \| wrong \| 79858, in J instead of kJ
  - Watch step 2, guess the whole of ten steps \| wrong \| exactly 90 %
  - Watch step 4, real exit temperature \| wrong \| 495.3 K, divided the temperature by η
  - Watch step 5, rise in the second step \| right \| 249.5 K
  - Watch step 6, efficiency of the whole \| right \| 88.1 %
  - Watch step 7, more and smaller steps \| right \| falls a little more, then settles
  - Watch step 8, write the small-step formula \| wrong \| PR^(k×e)
  - Watch step 9, ESN 011 exit temperature \| right \| 938.3 K
  - Watch step 11, does A have better blades \| right \| no, equally good
  - Watch step 12, how good is the whole turbine \| wrong \| worse than its steps, like a compressor
  - Skill 1 worked example \| right \| 725.5 K
  - Skill 1 guided, work \| right \| 683.9 K, 438.2 K, 440.2 kJ/kg
  - Skill 1 guided, two steps \| right \| 467.4 K, 260.7 K, 728.1 K
  - Skill 2 worked example \| right \| 79.9 %
  - Skill 2 guided, extra heat \| right \| 707.5 K, 76.6 K
  - Skill 2 guided, turbine efficiency \| wrong \| 1452 K for the perfect exit, multiplied instead of divided
  - Skill 3 worked example \| right \| 800.2 K
  - Skill 3 guided, small steps to the whole \| wrong \| 90.1 %, did not take 1 from each ratio
  - Skill 3 guided, highest pressure ratio \| right \| 2.322, 3.133, 14.0
  - Skill 4 worked example \| right \| 1237.5 K
  - Skill 4 guided, turbine work \| right \| 751.8 K, 229.9 K, 263.9 kJ/kg
  - Skill 4 guided, small-step turbine exit \| right \| 0.2173, 1.788, 936.7 K
  - Skill 5 formula, real compressor exit \| right \| T1+(Ts-T1)/n, copied from the worked example
  - Skill 5 formula, small-step exit \| right \| T1*PR^(k/e)
  - Skill 5 formula, real turbine exit \| wrong \| T1-(T1-Ts)/n, the compressor rule
  - Do, prediction \| wrong \| 15, a guess that was 2.7 too high
  - Do, highest temperature ratio \| right \| 2.229
  - Do, pressure ratio \| right \| 12.3
  - Do, efficiency of the whole \| right \| 85.4 %
  - Do, live model limit \| right \| 12.3
  - Do, why less on a hot day \| right \| the air starts hotter, and a squeeze multiplies that
- Stuck points:
  - Review 1 \| Did not know how to undo a power; the feedback and hint 2 (raise to 1 ÷ 0.4) got me through
  - Watch step 8, formula \| Put e on top; the feedback and both hints showed that e goes under k
  - Skill 2 guided, turbine efficiency \| No turbine formula shown in Watch; the feedback said divide, and Show how gave the sum
  - Skill 3 guided, small steps to the whole \| Compared ratios instead of rises; the feedback and Show how gave the minus 1 step

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 8 | 8 | 8 | 7 | 7 | complete | 1 | $3.49 | `0d691d1bde86` |
| P2 | 8 | 8 | 7 | 7 | 7 | complete | 1 | $3.02 | `b8f3ed0f5387` |
| P4 | 8 | 7 | 7 | 7 | 6 | complete | 1 | $3.21 | `b961215f5bb5` |
| P5 | 9 | 8 | 8 | 8 | 7 | complete | 1 | $3.27 | `28b86614a43c` |
| P6 | 8 | 7 | 8 | 7 | 7 | complete | 1 | $3.00 | `aad34bc3d214` |
| P3 | 8 | 5 | 7 | 6 | 7 | complete | 1 | $2.23 | `0ad95ca6a236` |
| P7 | 6 | 8 | 8 | 8 | 7 | complete | 1 | $3.28 | `606ef55ec409` |
| novice | 7 | 8 | 8 | 8 | 8 | complete | 1 | $3.12 | `c3114b5fa25f` |
