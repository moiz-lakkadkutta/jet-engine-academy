# c3 persona panel

Written by `node tools/panel.mjs --unit c3` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-23 · model: sonnet · prompt hash: `b9863c60d5cc` · cost this run: $10.91
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/03-cycle-and-performance/units/c3.html (fb99df6ef748)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 5 first formula problem and skill 1 worked example, 1280x800 | The pinned answer box covers the panel content: in skill 5 only the heading YOUR TURN and the answer box show while the question is hidden below, and in skill 1 the step 1 result is cut off (sk5.png, p1.png) | Auto-scroll so the question and latest step sit above the pinned box, or do not pin it when content would be covered |
| 2 | High | P1 | Watch step 7, derive propulsive efficiency | A rusty learner must factor a difference of squares and type a formula; the rule was given in one dense paragraph on step 6, and after a wrong answer I saw only hints, with skipping offered only after pressing next | Split into two small choices (what cancels, then what is left) and add a visible Show me button |
| 3 | High | P6 | Practise, type completion and mastery | A clean guided answer, with all step names shown, marks the problem type done ("Clean, so this type of problem is done"; practice.js lines 435-436), so a skill can be mastered with a type never solved unaided | Count a type as done only after one clean on-your-own answer |
| 4 | High | P6 | Do, Size the fan | The diameter is never computed by hand from the required air flow; the learner finds 311 cm by moving the slider until it shows a tick, so the exit task of sizing from a target efficiency is not produced by the learner | Add a graded step D = 282 × √(478/395) before the live fan unlocks, then use the slider to check it |
| 5 | High | P3 | Unit page, Exam depth | The intro says part 5 is optional exam depth, but the parts list stops at 4 and no link to #deep is on the page, even after passing Do; I reached it only by typing the address | Add a visible part 5 Exam depth row to the parts list and the step bar |
| 6 | High | P8 | Unit page, part 5 Exam depth | The intro says "part 5 is optional exam depth" but the parts list shows only 1 to 4, and I found no visible link on the page or in the menu; loading #deep directly works | Add a fifth row "Exam depth (optional)" to the parts list, open before mastery |
| 7 | Medium | P1 | Watch step 4 and Practise skill 1 step 2, wrong-answer feedback | Typing 19 (power divided by fuel flow) gave only Check your working on the scratch pad; typing 6721000 (watts instead of MW) gave only Check this step's calculation | Add traps for dividing by fuel flow and for a factor of 1,000,000, naming the slip |
| 8 | Medium | P1 | Review, last question | Both questions answered correctly, but the unit page still said Review Up next until Next problem was pressed after question 2; returning restarted at question 1 with new numbers | Mark Review done when the last answer is right, and label the last button Finish review |
| 9 | Medium | P1 | Watch steps 3, 6 and 11, narration and captions | Long single-block narration (step 3 includes pressure still to spend and a subtraction with no numbers) overflows the caption box, so I had to scroll or lost the end | Split these steps in two and move the choked-nozzle sentence into Explain again |
| 10 | Medium | P2 | Watch, phone captions | The caption box shows 72 px of a 216 px narration on the two-jobs step, so a muted learner must scroll a tiny box under a small chevron and will skip most of the explanation (cap.png) | Let the caption grow or expand on tap, or show it in full in the sheet when Voice is off |
| 11 | Medium | P2 | Practise, numeric marking | Typing 47 for 46.995 is refused as only 2 significant figures, while the less accurate 46.9 is marked right; 12 for 12.01 is also refused (p5.png, p6.png) | Accept a value that equals the answer at 3 s.f. with trailing zeros dropped, and show a gentle note about writing 47.0 |
| 12 | Medium | P2 | Practise, top picture on phone | A propulsive-efficiency jet diagram (V0, Vj, wake) stays above thermal efficiency problems, using about 170 px and pointing at the wrong formula (p1.png, p7.png) | Show a picture matching the current skill, or collapse the picture in Practise |
| 13 | Medium | P2 | Unit home, exam depth | The intro says part 5 is optional exam depth, but the phone parts list has only four parts; the home view links to it only after the unit is mastered (c3.html line 7657) | Add an optional fifth row to the parts list |
| 14 | Medium | P4 | Unit home, part 5 Exam depth | The intro says part 5 is optional exam depth, but the home lists only four parts and has no visible link to #deep; I reached it by typing the address | Add an optional part 5 row or link on the unit home |
| 15 | Medium | P5 | Watch step 10, wide or narrow choice | After a wrong answer by keyboard at 200% zoom, focus moved to the next choice at y=14-77, hidden under the sticky header, while the view showed only the feedback (focus-hidden.png) | Scroll the focused control clear of the header and tabs (scroll-margin-top), or move focus to the feedback |
| 16 | Medium | P5 | Unit page, part 5 Exam depth | The intro says part 5 is optional exam depth, but the parts list and tabs show only 4 and no link to it appears until all skills and the design task are done | Add a part 5 optional row and link to the parts list |
| 17 | Medium | P5 | All parts at 200% zoom | The sticky header and part tabs take 120 of 400 px, so a question and its answer box often do not fit together (practise-derive.png) | Let the part tabs scroll away on short viewports |
| 18 | Medium | P5 | Practise and Exam depth, headings | The only heading is the part title; skill names and problems are plain text, so heading navigation cannot reach the current problem | Make the skill name an h3 and each problem an h4 |
| 19 | Medium | P6 | Watch, overall efficiency question (step 9 of 12) | The answer is already visible (9.5 MW of 26.5 MW is told at the guess and at thrust power) and the question supplies both efficiencies, leaving one multiplication | Withhold the 9.5 MW until after this question, or ask for thrust power from thrust and speed and then the overall efficiency |
| 20 | Medium | P6 | Watch, chapters 2 and 3 | Power added (11.66 MW) and thrust power (9.5 MW) are both told; the learner never produces either before Practise although following the power by hand is the exit task | Make thrust power a number ask with units, since it is one multiplication with a kN to N trap |
| 21 | Medium | P6 | Watch, two-engine choice question (step 10 of 12) | The faster-jet misconception is asked after step 8 has already said gentler jets waste less, and the option wording signals the right answer, so it diagnoses little | Ask it before the propulsive derivation and revisit it afterwards with neutral option wording |
| 22 | Medium | P3 | Unit content, missing topics | Specific thrust does not appear in the lesson or skills, and fuel consumption is deferred to c4 without its link to overall efficiency, so revision against Saravanamuttoo ch. 3 has a gap | Add a short note or problem on specific thrust and on overall efficiency = V0/(SFC x H) |
| 23 | Medium | P3 | Watch step 3, bypass effective speed | 329 m/s is described in words as whole push divided by flow, but the pressure thrust working with numbers is only in the hidden exam depth, so it cannot be reproduced by hand | Put the one-line calculation with p, p0, A and the nozzle speed in the step's slower explanation |
| 24 | Medium | P8 | Watch and Do | ESN 011's bypass ratio (about 10.5) is never given, though the unit is about why engines get bigger and ESN 011 has two jets | State the bypass ratio where the core and bypass flows are introduced, and show how it changes with the bigger fan |
| 25 | Medium | P8 | Watch step 11 and Do debrief | How the core drives a bigger fan (fan power, low-pressure turbine, transfer efficiency, lower fan pressure ratio) is absent from the main path; the Do result only says "If the core turns the same share" | Add one sentence that the fan's power comes from the core through a turbine with losses, so the gain depends on that holding |
| 26 | Medium | P8 | Do debrief | The fan is sized at cruise only; the 3.1 % saving is before added drag and weight, and take-off and top-of-climb sizing are not mentioned | Call the 3.1 % an uninstalled cruise figure and name the other conditions that set fan and core size |
| 27 | Medium | novice | Practise, all skills and unit page | About 8 problems in each of 5 skills; after several clean answers the unit page still says 0 of 5 mastered, with no partial progress or short goal for tomorrow | Show per-skill dots on the unit page and offer a 5-minute next goal |
| 28 | Medium | novice | Do, "Is that enough?" | After choosing "No: the fan must be wider" the feedback starts "Yes.", which reads as a contradiction | Start the feedback with "Right: it is not enough." |
| 29 | Medium | novice | Practise, skill 1 worked example at 1280x800 | The pinned answer box covers part of step 1, so the first worked example looks cut off (30-practise.png) | Do not pin the box when it hides steps, or scroll so both steps show |
| 30 | Medium | novice | Watch step 3 | Bypass jet and "pressure still to spend" arrive unexplained in a long caption full of new ideas | Say what the bypass and core jets are first and move the pressure caveat to More |
| 31 | Low | P1 | Watch step 4, rounding reminder | Typing 44 was answered with Give at least 3 significant figures, though this question did not ask for that | State the precision next to the box or accept 44 |
| 32 | Low | P1 | Practise, picture panel | The one-jet propulsive diagram stays on screen during the thermal efficiency skill and pulled my attention to the wrong formula | Show the fuel-to-moving-air diagram for skill 1 |
| 33 | Low | P1 | Watch step 2, guess choices | The first choice, which is the correct one, has a focus ring as the question appears and looks preselected | Do not autofocus a choice |
| 34 | Low | P1 | Do, end screen | Right after Design task passed it says Still to master in Practise 5 of 5 skills, with no stopping point for today | Add one line naming the win and a single small next step, such as skill 1 tomorrow |
| 35 | Low | P1 | Unit page, parts list | The intro says part 5 is optional exam depth, but the list shows only parts 1 to 4; I reached it through the #deep address | Add a fifth optional row or remove the mention until it unlocks |
| 36 | Low | P2 | Practise, pinned answer bar | The pinned step and answer box covers earlier working and the worked example until the learner scrolls (p1.png, p11.png) | Make the pinned bar shorter or scroll the current step into view below the working |
| 37 | Low | P2 | Review, result summary | It says "Right on the first try: 0 of 2. The others were right on a later try", and only one of the two skills to refresh is a link | Say "Both were right on a later try" and link both skills |
| 38 | Low | P2 | Practise, length | Five skills of about 8 problems each feels long for an impatient learner, and the "One skill is enough for today" line is cut off behind More on a phone | Keep that stop-point sentence fully visible |
| 39 | Low | P4 | Unit page Going further and notation table | "Effective" and "fully expanded" jet speed are presented as one quantity; the momentum-plus-pressure value differs slightly from the isentropic fully expanded speed | Call it the effective speed and say it is very close to, not identical with, the fully expanded speed |
| 40 | Low | P4 | Do, explanation question feedback | The heat answer is rejected with "heat is lost in the first job, inside the core", while the unit page counts fan and turbine friction in that heat, including the bypass stream's fan | Say the heat belongs to the first job, without "inside the core" |
| 41 | Low | P4 | Watch steps 3 to 9 | Rounded figures 9.5, 2.2 and 14.9 MW sum to 26.6 against 26.5 MW of fuel | Add one "rounded" note or show two decimals where the split is summed |
| 42 | Low | P4 | Do why text and Watch step 11 | Bigger-fan costs list only weight, drag and clearance; no mention of low fan pressure ratio effects such as nozzle and operability or LP turbine speed and gearbox | Add one sentence naming these, pointing to a later unit |
| 43 | Low | P4 | Do, prediction step | The prompt asks "how much wider than 282 cm?" but the box wants the whole diameter | Ask "Predict first: what diameter, compared with 282 cm?" |
| 44 | Low | P5 | Watch, step bar | The 12 step buttons all have tabindex -1 so Tab never reaches them, and their names repeat (Step 1: 26.5 MW, Step 2: 26.5 MW) | Give the step bar one tab stop with arrow keys and unique step names |
| 45 | Low | P5 | Watch, caption box at 200% | The caption box shows about three lines and cuts off mid-sentence, with the rest behind a small chevron | Let the caption box grow when zoomed, or point to Transcript |
| 46 | Low | P5 | Do, live fan controls | The slider has no aria-valuetext with cm, and the button shown as +1 is named "1 higher", which does not contain its visible label | Add aria-valuetext in cm and include +1 and +10 in the button names |
| 47 | Low | P6 | Practise, left-hand picture | The one-jet V0, Vj and wake diagram stays on screen for fuel power, thermal efficiency and formula problems, where fuel and heat do not appear (p1.png, s5.png) | Switch the picture by skill, showing the fuel to added power split for skill 1 |
| 48 | Low | P6 | Watch formula ask and Practise skill 5 | Unlisted wrong formulas such as Vj/V0 get only "Check it line by line on the scratch pad" | Add a units check or a test value, for example what the formula gives when Vj equals V0 |
| 49 | Low | P6 | Do, closing why question | One distractor ("More thrust") contradicts the stated same thrust, so the answer can be picked by elimination | Ask the learner to choose the buy and the cost separately, or use plausible distractors |
| 50 | Low | P6 | Practise, givens chips | The dot of ṁ renders detached from the m in "air flow ṁ" (p3.png) | Use a font with a composed ṁ glyph in the chips |
| 51 | Low | P3 | Do, Size the fan | Air flow and jet speed are graded by hand, but the final diameter can be read off the live slider with no square-root step | Ask for the diameter by hand before unlocking the slider |
| 52 | Low | P3 | Practise, left picture | A thermal efficiency problem still shows the one-jet wake diagram, which does not involve fuel power | Show a fuel-to-air power bar for thermal and overall problems |
| 53 | Low | P8 | Watch step 2, Explain again | Core jet 35.03 kg/s plus bypass 360.7 gives 395.7 kg/s while the engine takes in 395.1; the step does not say the core figure includes fuel | Write "35.03 kg/s (air plus 0.62 kg/s of fuel)" |
| 54 | Low | P8 | Watch step 2 and Going further, effective jet speed | "Here that pressure has finished its work" reads as a physical fact, but the effective speed is a momentum-plus-pressure convention whose kinetic energy idealises the expansion behind the nozzle | Say it is the standard convention and assumes the outside expansion loses nothing |
| 55 | Low | P8 | Going further, What heat holds here | It says heat is everything the fuel gives that does not become air motion, with no mention of power offtake or customer bleed, which a whole engine also supplies | Add that this engine model has no offtake or bleed |
| 56 | Low | P8 | Review question 1 (c1 net thrust) | 122 kg/s at 159 m/s making 81.9 kN needs an 830 m/s jet, which is not a plausible engine of this kind | Constrain the generator to realistic thrust per kg of air |
| 57 | Low | P8 | Unit page, Sources | "until JetRef carries it" is an internal build note shown to learners | Say only that the core jet speed comes from the course engine model |
| 58 | Low | novice | Practise, left picture | The one-jet wake diagram stays on screen during thermal efficiency and fan-diameter problems | Match the picture to the skill or hide it |
| 59 | Low | novice | Practise skill 4 worked example | "Vj / V0 = 2/η − 1" appears without showing how it comes from the Watch formula, which is only derived later in skill 5 | Add one line showing the rearrangement |
| 60 | Low | novice | Watch step 4 | 44 was refused for having two figures, and the question had not asked for three | State "3 figures" in the question or accept 44 |
| 61 | Low | novice | Review summary | The intro promises a link to the lesson for a missed question but "look back at: Net thrust of one jet" is plain text | Make it a link |
| 62 | Low | novice | Do, smallest fan input | "cm" and the Check button wrap onto a second line at 1280x800 | Keep input, unit and button on one row |
| 63 | Low | novice | Practise given-value chips | The dot on ṁ renders beside the m, as "m˙" | Use a font that places the combining dot correctly |

Note on #3: approved rule, not a fault of c3.

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, mass flow \| wrong \| 0.104 kg/s, forgot kN to N, after opening hint 1
  - Review 2, m/s to km/h \| right \| 263
  - Watch 2, guess the share that pushes \| wrong \| about two thirds
  - Watch 4, thermal efficiency \| right \| 44, asked for 3 figures, then 44.0 accepted
  - Watch 7, propulsive efficiency formula \| wrong \| V0/(Vj+V0), lost the half
  - Watch 9, overall efficiency \| right \| 35.9 %
  - Watch 10, which engine burns less \| right \| the wide one
  - Practise skill 1, worked example last step \| right \| 40.2 %
  - Practise skill 1, guided fuel power and efficiency \| right \| 16.9 MW, 48.0 %
  - Practise skill 1, business jet power added \| wrong \| 0.477 MW, squared the difference
  - Practise skill 1, fuel burned in an hour \| right \| 1480 kg
  - Practise skill 1, power leaving as heat \| right \| 13.5 MW
  - Practise skill 1, on own thermal efficiency \| right \| 34.2 %
  - Practise skill 4, worked example jet speed \| right \| 322 m/s
  - Practise skill 4, guided jet speed \| right \| 1.34 and 313 m/s
  - Practise skill 4, new fan diameter \| right \| 2.15 m
  - Practise skill 4, propeller air flow \| right \| 789 kg/s
  - Practise skill 4, on own water jet speed \| right \| 29.9 m/s
  - Practise skill 5, rearrange for Vj \| wrong \| 2V0/n + V0
  - Do, prediction of fan diameter \| wrong \| 300 cm
  - Do, air flow at 300 cm \| wrong \| 420 kg/s, did not square the diameter ratio
  - Do, jet speed for 85 % \| right \| 320.9 m/s
  - Do, air flow for that jet speed \| right \| 478 kg/s
  - Do, is 447 kg/s enough \| right \| no, must be wider
  - Do, smallest fan \| wrong \| 310 cm, then 311
  - Do, what the bigger fan buys and costs \| right \| less wake power for more weight and drag
- Stuck points:
  - Review 1 \| 0.104 was marked wrong; the message said to convert kN to N, then 104 was right
  - Watch 7 \| Lost the factor of 2; the message about dividing by a half fixed it
  - Practise skill 1, power added \| Squared the difference of the speeds; the message said to square each speed first
  - Practise skill 5 \| Sign error when rearranging; the message said V0 moves across with a minus sign
  - Do, smallest fan \| 310 cm gave 84.98 %; the message and live fan showed it must be wider, so 311

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 7 | 9 | complete | 1 | $1.61 | `d0bbc93fe265` |
| P2 | 7 | 8 | 7 | 6 | 8 | complete | 1 | $1.21 | `a483e08a0921` |
| P4 | 9 | 8 | 8 | 8 | 9 | complete | 1 | $1.38 | `6a7d4828eefc` |
| P5 | 8 | 8 | 8 | 8 | 9 | complete | 1 | $1.22 | `d52372c97755` |
| P6 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $1.26 | `0933a51df0e9` |
| P3 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $1.38 | `d09e095d6f27` |
| P8 | 8 | 6 | 7 | 6 | 8 | complete | 1 | $1.32 | `7cdf852f6480` |
| novice | 8 | 8 | 8 | 6 | 9 | complete | 1 | $1.53 | `641e39638b83` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-23 · model: opus · prompt hash: `b9863c60d5cc` · cost this run: $27.73
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/03-cycle-and-performance/units/c3.html (dd20328f6790)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P6 | Watch step 9 and Practise c3.derive | The formula checker accepts uncancelled answers: (Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0)) got "Right" in Watch, and 0.5*(Vj-V0)^2/((Vj-V0)*V0) got "Right on the first try" on a Simplify item, so the derivation can be passed by copying the given line | Check the form as well as the value on cancel and simplify items; reply "Equal, but not finished: what still appears above and below the line?" as a free note and do not count it as clean yet |
| 2 | High | novice | Watch steps 7 to 9 | Five symbols and two formulas appear at once after a gentle start; Explain again, slower adds caveats instead of slowing down; the fraction to cancel is written inline although the caption says above and below the line | Split step 7, work it with numbers first, explain half m V squared in the main narration, and draw a stacked fraction with the cancelled parts struck out |
| 3 | Medium | P1 | Watch step 7 (one jet, propulsive efficiency) | Two new symbolic formulas and ηp arrive together with no numbers and no question, and "Explain again, slower" adds caveats instead of explaining the half and the squares | Run the wide engine's numbers (395 kg/s, 237 to 339 m/s, 11.5 MW added, 9.5 MW pushing) first, then show the symbols, and make the slower version explain each term |
| 4 | Medium | P1 | Practise skill 4, step 1 | Turning the efficiency formula round for a target is never shown in Watch and first appears crammed into one step title, so I can type the number without understanding it | Split the rearrangement into two or three short lines in the worked example, or add a short Watch beat that works back from 85 % |
| 5 | Medium | P1 | Practise, skill mastered screen | The page says one skill is enough for today, but on mastering a skill the only onward buttons are "Next skill" and "Skip to the design task" | Add a "Stop here for today" button that confirms progress is saved and says what comes back tomorrow |
| 6 | Medium | P1 | Practise skill 1, power that leaves as heat, step 2 | Efficiency is given as 34.8 % but the share box has no unit, so 65.2 gets "Not yet" and counts as a miss | Accept 65.2 or treat it as a free reminder, and label the box "as a fraction, 0 to 1" |
| 7 | Medium | P1 | Practise, progress dots | After six finished problems in skill 1 the dots still showed ○○○ because guided successes do not fill one, which feels like no progress | Show one combined progress bar that moves on every clean answer, guided or not |
| 8 | Medium | P1 | Do, final feedback | The closing "Yes." box is about 19 lines on turbine loss, uninstalled fuel burn, top of climb and bypass ratio, and pushes "Design task passed" below it | Show the pass message and two sentences first, and fold the rest under "More" |
| 9 | Medium | P2 | Watch steps 3, 7, 10, 12 and 13 on a phone | Long captions sit in a 72 px box that shows 3 lines (up to 216 px of text), with only a small arrow to show there is more, so a muted learner tapping Next misses most of the explanation, including the setup for the derivation | On phones, let the caption grow or put its full text in the sheet below in place of the repeated intro and settings |
| 10 | Medium | P2 | Practise, skill 1 | Mastery took 12 problems with a few slips and the count still showed no clean answers after 6, because clean guided answers do not add to it, so five skills feel endless | Show progress that moves on every clean answer, or let a clean guided answer shorten the path |
| 11 | Medium | P2 | Do, opening screen on a phone | The fixed prediction bar covers the second half of the brief, so the 85 % target sentence and the smallest-fan question are off screen when the prediction is asked | Put the job in one short line at the top, or keep the bar out of the way until the brief has been scrolled |
| 12 | Medium | P4 | Exam depth and Practise skill 2, two-jet figure | The core jet arrow is drawn shorter than the bypass arrows although the core jet is faster (463 against about 352 m/s in the worked example), and the Watch taught that arrow length shows speed; see /tmp/jet-panel/c3/P4/e1.png | Draw the core arrow clearly longer than the bypass arrows |
| 13 | Medium | P4 | Watch steps 3 and 5 | Step 3 subtracts the power the air arrived with and step 5's slower explanation says the air was still before the aircraft came, but the words "seen from the engine" first appear in step 7 | Say "seen from the engine" in step 3 and "seen from the ground" in step 5 |
| 14 | Medium | P4 | Practise skill 1, turbofan fuel problem | A turbofan sends all its air out at one speed (368 kg/s at 361 m/s) with no word that this is a one-jet simplification, while the unit warns that an average speed does not give the two-jet powers | Add "treat it as one even jet" to turbofan problems that give a single jet speed |
| 15 | Medium | P5 | Do, choice questions (is that enough, and what does it buy and cost) | At 200% zoom a wrong choice is struck through but its explanation appears below the screen (top at y=466 on a 450 px high view), so a sighted keyboard user sees no reason; 80-wrongpick.png and 60.png | Scroll the reply into view after a wrong choice, keeping the focused button visible, as the number steps already do |
| 16 | Medium | P5 | Do, prediction and hand-step number boxes | Accessible names have no unit (ṁ =, D =, fan's diameter =) and the description holds only feedback, so focus skips the step heading and given numbers; Practise boxes do include the unit | Add the unit to each box's name and link the step heading and givens with aria-describedby |
| 17 | Medium | P5 | Watch step 6, two engines question | After a wrong choice, focus moves to the next option, which is mostly hidden under the sticky tabs, and the question has scrolled away; 22-wrong.png | Add scroll padding for the sticky tabs and keep the focused option fully visible with the reply |
| 18 | Medium | P5 | Unit home, engine picture | Air, flame and fan animations loop forever beside the text and no pause control was found; only a system reduced-motion setting is provided for in the code | Add a keyboard-reachable pause button or stop the loops after about 5 seconds |
| 19 | Medium | P6 | Practise c3.propulsive mastery rule | Skill mastered with three solo answers all of the one-formula type 2/(1 + Vj/V0); the two-jet and wake types were each done only once, guided with every step named | Require the solo clean answers to cover different types, or at least one solo two-jet or wake problem before mastery |
| 20 | Medium | P6 | Practise c3.propulsive, On your own | The stage picture still prints the formulas for power added and thrust power on solo problems, so that support never fades and would give away most of a solo wake problem | Hide the formulas in the picture at the solo stage and show them again with a hint or the worked solution |
| 21 | Medium | P6 | Do, hand steps and final box | The task gives every sub-goal in order, so the learner never plans the route; the last box is prefilled with 311 and needs one click; the end card claims "You used the whole unit" although thermal and overall efficiency are not used | Ask the learner to choose or order the steps first, leave the last box empty or drop it, and reword the end card |
| 22 | Medium | P6 | Do, explain question | It asks what the bigger fan buys and what it costs, but all three options end "for more weight and drag", so the cost is never tested | Vary the cost across the options or ask a separate question about the cost |
| 23 | Medium | P3 | Exam depth, Exam 2 best split, worked example | The first line substitutes numbers into a square root that already contains Vb = ηt × Vc, but the solution never states or derives that rule; it is only in Hint 1 and Going further, as a verbal argument | Add opening steps to the worked example: write the hot gas power and the thrust, set the extra thrust per watt equal for both jets, get Vb = ηt × Vc, then solve for Vc; add a formula question that asks for it |
| 24 | Medium | P3 | Exam depth, time estimate and clean rule | The page says about 30 min for two skills, but each needs a worked example, guided problems and three clean solo answers; one slip in a six-box question gave Not clean yet and another full six-part question | Give a time per question and a realistic total, and let a corrected slip in one box cost only that part or need fewer clean repeats in exam depth |
| 25 | Medium | P3 | Practise, reload or return | Reloading replaced the open problem with new numbers and even a different problem type, although the page says progress is saved; the work on the open problem is lost | Save the open problem, its numbers and the boxes already done, and restore them on return |
| 26 | Medium | P8 | Watch step 3 (Fire to moving air) | The main path never says the core drives the fan through a turbine, or that about 80 % of the added power (9.39 of 11.66 MW) goes into the bypass air; the turbine link first appears after the design task is passed | Split the "added to the air" bar into bypass 9.39 MW and core 2.27 MW and add one sentence saying the core's turbine drives the fan |
| 27 | Medium | P8 | Watch step 12 and Do brief | Fan sizing is presented as a cruise-only problem; that take-off and top of climb also set the size, and that the saving is uninstalled, appears only in a dense 14-line paragraph after passing | Add one sentence to the Do brief saying this sizes for cruise only, and break the final explanation into short labelled lines for saving, costs and other sizing points |
| 28 | Medium | novice | Practise, end of each skill | Mastering all five skills took 42 problems, and although the intro says one skill is enough for today, the mastered screen offers only Next skill or Skip to the design task | Add a Stop here for today button that confirms progress is saved and says what comes tomorrow |
| 29 | Medium | novice | Practise skill 5, second problem | After one simple rearrangement the next problem asks for a two-line symbolic fraction to be simplified, a big jump for someone 15 years away from algebra | Put an easier cancelling problem first, or show the first cancellation worked |
| 30 | Medium | novice | Do, final feedback | The last answer brings up a block of over 100 words on uninstalled fuel burn, bypass ratio and top of climb, with Design task passed below it | Put the pass message and the 3.1 % saving first, and fold the rest under a More link |
| 31 | Low | P1 | Watch step 2, bar after the guess | "about a third pushes" is right-aligned above the hatched part, which is the part that does not push | Put the label over the solid part and label the hatched part "does not push" |
| 32 | Low | P1 | Watch step 13, closing board | The board shows 44 % and 82 % but not the 36 % overall answer the unit set out to find | Add a third bar: 44 % × 82 % = 36 % pushes the aircraft |
| 33 | Low | P1 | Watch steps 3 and 7, captions | The caption is cut off at three lines at 1280×800, so a muted learner must scroll to read the end | Let the caption box grow to fit, or split these steps |
| 34 | Low | P1 | Practise skill 2, follow-up question | A wrong choice gets "Not that verdict.", which is odd English | Say "Not that one." as the Do task does |
| 35 | Low | P2 | Watch step 8, what cancels | After a second wrong choice the reply gives the general answer and never says why V₀ cannot cancel, although that reason exists for this choice | Show the reason for the chosen wrong option on the last try too |
| 36 | Low | P2 | Practise, skill 5 formulas | Typing (vj-v0)/2v0 brought the tip "write ÷(2U) with brackets", but the problem has no U | Build the tip from the letters the learner typed, for example ÷(2V₀) |
| 37 | Low | P2 | Do, final answer | The Smallest fan box is already filled with the 311 cm just worked out, so the last check is one press with no thinking | Drop the repeated box, or ask whether 310 cm is enough as the final question |
| 38 | Low | P2 | Do, closing explanation | One long paragraph covers turbine loss, uninstalled fuel burn, take-off sizing, bypass ratio and drag, and a school student skips it | Keep two sentences on what it buys and costs, and fold the rest under More |
| 39 | Low | P4 | Watch step 10, efficiency curve | ESN 011's dot sits at a speed ratio of about 1.43 on a one-jet curve, but its two jets are at 1.39 and 1.81; the slower explanation covers the dot's height, not its sideways position | Say the dot is placed at the ratio for all its air in one jet, or mark both jets |
| 40 | Low | P4 | Watch step 2 and Practise skill 3 | "A modern engine at cruise gets to about a third" undersells the best current large turbofans, which are nearer 40 % (from memory, not looked up) | Say "a third to about 40 %" after checking a source |
| 41 | Low | P4 | Do, last box | After the learner works out 311 cm by hand, the "Smallest fan" box already holds 311 and asks for Check again, so the step tests nothing | Ask for the efficiency at 310 cm instead, or drop the box |
| 42 | Low | P4 | Review question 1, worked solution | The working prints "V₀ = 0= 0 m/s", with the result repeated and no space | Leave out the repeated result when the working already ends in it |
| 43 | Low | P5 | Review, result card | The page promises a link to the lesson after a miss, but a question missed first and then answered right gives only plain text, look back at: Net thrust of one jet, and says The others for one question | Make the skill name a link to its lesson and use singular wording for one question |
| 44 | Low | P5 | Watch, progress step buttons | Buttons in the same chapter share one name, for example Step 5 to Step 10 are all Moving air to push, so a screen-reader user cannot tell them apart by content | Give each step a short title of its own in its label |
| 45 | Low | P5 | Part tabs, light theme | Inactive tab numbers measure 4.25:1 contrast at 14 px, just under 4.5:1 | Darken the inactive tab numbers slightly |
| 46 | Low | P6 | Watch steps 4 and 5, number asks | 9.5 for 9.50 MW and 44 for 44.0 % are sent back as "the answer rounded", which may puzzle a calculator user, although not marked wrong | Accept a value whose only missing figure is a trailing zero, or say "write 9.50 to show three figures" |
| 47 | Low | P6 | Review | The second question was kg/s to lb/h, which c3 never uses, while kinetic energy and the difference of squares, which it needs, are not checked | Use a review item on ½mv² or power units, or add a short algebra warm-up |
| 48 | Low | P6 | Practise c3.propulsive, follow-up choice | A wrong choice gets "Not that verdict", odd wording for "It rises" | Say "Not that one" as the Do task does |
| 49 | Low | P3 | Practise and Exam depth, topic coverage | Specific thrust and fuel per unit thrust, V₀ ÷ (ηo × H), appear only as notes in Going further and are never practised in this unit | Add one optional exam part that asks for specific thrust and fuel per unit thrust from the same data, with a link to c4 |
| 50 | Low | P3 | Watch step 5, thrust power | Typing 9.5 for 9.50 MW is not accepted and gets Close: that is the answer rounded, although it equals the shown answer; it is not marked wrong | Accept a value equal to the 3-figure answer when only a trailing zero is missing |
| 51 | Low | P3 | Watch, Practise and Exam depth, notation | Vj, Vb and Vc are shown without subscripts while V₀ has one, which looks careless beside textbook notation | Set j, b and c as subscripts wherever the text is displayed |
| 52 | Low | P8 | Unit page, Going further (Standing still) | Take-off is described without numbers, although the course reference has 306.6 kN and 2.576 kg/s of fuel, about 111 MW for zero thrust power | Add ESN 011's take-off thrust and fuel power beside the zero-efficiency statement |
| 53 | Low | P8 | Unit page, Going further (Two jets) | It says the best bypass jet is "a little slower" than the core jet, but ESN 011's are 329 and 429 m/s, a ratio of 0.77, and this is never compared with the rule Vb = ηt × Vc | Give ESN 011's ratio and compare it with a typical transfer efficiency |
| 54 | Low | P8 | Review | After two right answers Review still shows "Up next" and the home button says "Continue: Review", because the last "Next problem" was not pressed | Mark Review done when the last answer is accepted |
| 55 | Low | P8 | Exam depth, question 1 | Switching to the other exam skill and back redraws an unfinished question with new numbers, so hand working is lost | Keep the open question and its entered steps until it is finished or skipped |
| 56 | Low | novice | Practise, skill mastered screen | The button Next skill: Propulsive efficiency from the speeds is cut off at both ends at 1280x800 | Let the button text wrap or shorten it to Next skill |
| 57 | Low | novice | Watch step 4 | Typing 44 for 44.0 gives Close: that is the answer rounded, which reads as if the value were off | Say Right value, now write it with 3 figures: 44.0 |
| 58 | Low | novice | Do, jet speed step | The shown inputs give 237.2 x 1.3529 = 320.9 m/s but the page confirms 321.0, and the shown speeds then give 477.9 kg/s where it says 478.3 | Show values consistent with the displayed inputs, or note that unrounded values are used |

### What became of each finding (23 December; ratings above unchanged)

“Row” is the row in the shared faults list.

| # | Result |
|---|---|
| 1 | fixed on main: #85 (`unfinished`), with c3’s own function |
| 2 | fixed: step 7 works in numbers, step 8 has the symbols, the fraction is stacked and struck out |
| 3 | fixed: as 2 |
| 4 | fixed: three short lines in the worked step |
| 5 | shared, row 9 |
| 6 | fixed: the share is asked in percent |
| 7 | shared, row 4 |
| 8 | fixed: two sentences, the rest under More |
| 9 | shared, row 12 |
| 10 | shared, row 4, 47 |
| 11 | fixed: the box label names the 85 % target; on short phones the task text is still cut off |
| 12 | fixed: core arrow drawn longer than the bypass arrows |
| 13 | fixed: “seen from the engine” in step 3, “seen from there” (the ground) in step 5 |
| 14 | fixed: “treat it as one even jet” wherever a turbofan gives one speed |
| 15 | fixed: every reply in Do opens in view (test/replies.mjs) |
| 16 | fixed: unit in each box’s name; heading and givens described |
| 17 | shared, row 14, 24 |
| 18 | shared, row 44 |
| 19 | shared, row 47 |
| 20 | fixed: on your own the figure names the powers without their formulas |
| 21 | partly: the last box is empty and the end card is reworded. Choosing the order of the steps is new content: not added |
| 22 | fixed: the cost differs between the options |
| 23 | fixed: the worked solution derives Vb = ηt × Vc first; no separate formula question |
| 24 | fixed: time for a question and a total (an estimate, not timed); the clean rule is shared, row 47 |
| 25 | shared, row 13 |
| 26 | fixed: one sentence: the core’s turbine drives the fan, so most of the gain is in the bypass jet; the share is in the slower explanation |
| 27 | fixed: “for cruise only” in the brief, short labelled lines after passing |
| 28 | shared, row 9 |
| 29 | fixed: the shortest cancelling formula comes first |
| 30 | fixed: as 8 |
| 31 | fixed: “pushes” over the solid part, “does not push” over the rest |
| 32 | fixed: the end picture shows the overall share too |
| 33 | shared, row 12 |
| 34 | shared, row 28 |
| 35 | shared, row 26 |
| 36 | shared, row 30 |
| 37 | fixed: the last box is empty |
| 38 | fixed: as 8 |
| 39 | fixed: the slower explanation says where the point stands and where both jets are |
| 40 | fixed: “about a third, or a little more”. Source read: IPCC, Aviation and the Global Atmosphere, 7.4.1.2 (30 to 37 % at cruise) |
| 41 | fixed: as 37 |
| 42 | shared, row 66 |
| 43 | fixed on main: #85 (the skill is a link); the wording is row 29 |
| 44 | shared, row 33 |
| 45 | fixed on main: #85 (tab numbers) |
| 46 | shared, row 21 |
| 47 | open: new content |
| 48 | shared, row 28 |
| 49 | open: new content |
| 50 | shared, row 21 |
| 51 | fixed: subs.js |
| 52 | fixed: take-off thrust, fuel and power added |
| 53 | fixed: ESN 011’s ratio beside ηt |
| 54 | shared, row 10 |
| 55 | shared, row 13 |
| 56 | shared, row 61 |
| 57 | shared, row 21 |
| 58 | fixed: the hand values follow from the figures shown |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, net thrust of one jet \| wrong \| 674 m/s, forgot to add the flight speed
  - Review 2, chain unit factors \| right \| 288 km/h
  - Watch step 2, guess the share that pushes \| wrong \| about two thirds
  - Watch step 4, thermal efficiency \| right \| 44, asked to rewrite it as 44.0, not marked wrong
  - Watch step 5, thrust power \| wrong \| 9500, left it in kW
  - Watch step 6, which engine burns less fuel \| wrong \| neither, same thrust needs same fuel
  - Watch step 8, what cancels \| wrong \| also cancelled V0 inside the sum
  - Watch step 9, write the formula \| wrong \| V0/(Vj+V0), lost the 2
  - Watch step 11, overall efficiency \| right \| 35.8 %
  - Skill 1 problem 1, worked example, thermal efficiency \| right \| 47.8 %
  - Skill 1 problem 2, guided, thermal efficiency \| right \| 17.06 MW then 42.4 %
  - Skill 1 problem 3, guided, fuel in an hour \| wrong \| 0.371 MW, squared the difference of the speeds
  - Skill 1 problem 4, guided, efficiency from speeds \| right \| 34.4 %
  - Skill 1 problem 5, guided, fuel in an hour \| right \| 1502 kg
  - Skill 1 problem 6, guided, power left as heat \| right \| 10.36 MW
  - Skill 1 problem 7, own, fuel in an hour \| right \| 274 kg
  - Skill 1 problem 8, own, power left as heat \| right \| 12.9 MW
  - Skill 1 problem 9, own, fuel in an hour \| right \| 1417 kg
  - Skill 2 problem 1, worked example, propulsive efficiency \| right \| 57.2 %
  - Skill 2 problem 2, guided, propulsive efficiency \| right \| 58.8 %
  - Skill 2 problem 3, own, propulsive efficiency and what a faster jet does \| right \| 83.6 %, it falls
  - Skill 2 problem 4, guided, wake power of a boat jet \| right \| 53.8 kW
  - Skill 2 problem 5, guided, two jets \| right \| 72.8 %
  - Skill 2 problem 6, own, wake power \| right \| 1.85 MW
  - Skill 2 problem 7, own, propeller efficiency \| right \| 90.4 %
  - Skill 3 problem 1, worked example, overall efficiency \| right \| 32.6 %
  - Skill 3 problem 2, guided, overall efficiency \| right \| 33.0 %
  - Skill 3 problem 3, guided, thrust from fuel \| wrong \| 0.0178, left it in MN
  - Skill 3 problem 4, own, overall efficiency \| right \| 21.6 %
  - Skill 3 problem 5, guided, fuel in an hour \| right \| 740 kg
  - Skill 3 problem 6, guided, thermal times propulsive \| right \| 36.0 %
  - Skill 3 problem 7, guided, thrust from fuel \| right \| 15.1 kN
  - Skill 3 problem 8, own, overall efficiency \| right \| 30.4 %
  - Skill 3 problem 9, own, fuel in an hour \| right \| 352 kg
  - Skill 4 problem 1, worked example, jet speed for a target \| right \| 339 m/s
  - Skill 4 problem 2, guided, jet speed for a target \| right \| 308 m/s
  - Skill 4 problem 3, own, jet speed for a target \| wrong \| 313 m/s, forgot to take away 1
  - Skill 4 problem 4, guided, air flow for a target \| right \| 663 kg/s
  - Skill 4 problem 5, guided, new diameter \| right \| 3.86 m
  - Skill 4 problem 6, own, new diameter \| right \| 3.58 m
  - Skill 4 problem 7, own, jet speed for a target \| right \| 188 m/s
  - Skill 4 problem 8, own, boat jet speed \| right \| 36.3 m/s
  - Skill 5 problem 1, rearrange for fuel flow \| wrong \| F V0 n / H, multiplied by the efficiency
  - Skill 5 problem 2, wake over thrust power \| wrong \| (Vj-V0)/V0, lost the half
  - Skill 5 problem 3, efficiency using only k \| right \| 2/(k+1)
  - Skill 5 problem 4, own, thrust from fuel \| right \| W H n / V0
  - Skill 5 problem 5, power added from thrust \| right \| half F (Vj+V0)
  - Skill 5 problem 6, own, wake over thrust power again \| right \| (Vj-V0)/(2 V0)
  - Skill 5 problem 7, own, share left in the wake \| right \| (Vj-V0)/(Vj+V0)
  - Skill 5 problem 8, own, air flow from thrust and efficiency \| wrong \| F/(V0(2/n-1)), divided by Vj
  - Skill 5 problem 9, own, wake power \| right \| power added minus thrust power, in symbols
  - Do, prediction of the fan size \| wrong \| 295 cm, 16 cm too narrow
  - Do, air flow of my fan \| wrong \| 413 kg/s, scaled with diameter instead of its square
  - Do, jet speed for 85 % \| right \| 321 m/s
  - Do, air flow needed \| right \| 478 kg/s
  - Do, is my fan enough \| right \| no, it must be wider
  - Do, fan diameter \| right \| 311 cm
  - Do, smallest fan on the live check \| right \| 311 cm
  - Do, what the bigger fan buys and costs \| right \| less wake power, for more weight and drag
- Stuck points:
  - Watch steps 7 to 9 \| Too many symbols at once and the slower explanation did not help; got through on the wrong-answer feedback and one hint
  - Skill 1 problem 3 \| Did not know how to handle the squared speeds; the feedback plus Show how fixed it
  - Skill 5 problem 2 \| The symbolic fraction was a big jump; the feedback Keep the half got me through

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 8 | 8 | 9 | complete | 1 | $2.69 | `d0bbc93fe265` |
| P2 | 8 | 9 | 7 | 7 | 9 | complete | 1 | $4.28 | `a483e08a0921` |
| P4 | 9 | 9 | 7 | 7 | 9 | complete | 2 | $5.09 | `6a7d4828eefc` |
| P5 | 8 | 9 | 8 | 8 | 9 | complete | 1 | $2.66 | `d52372c97755` |
| P6 | 9 | 9 | 8 | 8 | 7 | complete | 1 | $3.65 | `0933a51df0e9` |
| P3 | 9 | 8 | 7 | 8 | 9 | complete | 1 | $2.68 | `d09e095d6f27` |
| P8 | 9 | 8 | 8 | 8 | 9 | complete | 1 | $2.81 | `7cdf852f6480` |
| novice | 7 | 9 | 7 | 7 | 9 | complete | 1 | $3.86 | `641e39638b83` |
