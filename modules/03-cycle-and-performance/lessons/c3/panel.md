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
