# f3 persona panel

Written by `node tools/panel.mjs --unit f3` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-23 · model: sonnet · prompt hash: `56798ca4593c` · cost this run: $10.23
- Panel: P1 P2 P4 P5 P6 P3 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f3.html (c601d8ac5575)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 12 | One long caption introduces a+b, [1, −1], a−b, the factors 7 and 3, eigenvector, eigenvalue and a test for any push; it overflows the caption box and nothing asks me to act, so I stop reading | Split into two or three short steps, show [1, −1] through the matrix, and add one quick question |
| 2 | High | P4 | f3.eig skill and Do task, exit level | No general method finds the unturned direction of a symmetric 2 x 2: Practise uses only [1, 1] and [1, -1] on equal-diagonal tables or hands over the direction, and Do has the learner try three supplied pushes | Teach one method (for example tan 2θ = 2b/(a-d), or the characteristic equation) in Watch and add a Practise type on unequal diagonals |
| 3 | High | P6 | Practise f3.eig | Every item type supplies the direction ([1, 1], [1, −1], a stated push that is "not turned", or 45°), so the skill can be mastered by adding or dividing without ever testing or finding a direction, which the exit task requires | Add item types that ask "is this push turned?" from both factors, and "find the direction" for a symmetric matrix with unequal diagonal, faded like the Do |
| 4 | High | P3 | Practise, f3.eig | All four problem types (same, minus, given, load) supply the direction, so the learner only computes a factor and never finds an eigenvector | Add a type that gives only a symmetric matrix and asks for the unturned direction or its angle |
| 5 | High | P3 | Watch ch. 4 and Do steps 1 to 8 | No general method for finding eigenvectors: Watch covers only equal-diagonal tables, and Do finds [2, 1] by choosing from three offered pushes; no det(A - λI) = 0 | Derive the condition from "movement = factor × push", solve it for 6, 2 / 2, 3, and keep the turning picture as the idea behind it |
| 6 | High | P10 | Watch hook, recap and Do | A practitioner never learns what the sideways movement or soft direction means for a job: no consequence such as vibration pickup position, tip rub, runout or balancing, and the last step only says "Now practise" | Add one concrete shop consequence in the hook and pay it off at the end and in the Do, marked illustrative if needed |
| 7 | High | novice | Watch step 12 | One step packs a+b and a−b factors, the [1,−1] push, eigenvector, eigenvalue and a test method, and the caption is cut off at 1280×800 (w12.png) | Split into three short steps with one idea and one number example each |
| 8 | High | novice | Practise, unit page | "60 to 80 min", and after about 20 problems and a passed Do task the page still says "0 of 6 skills mastered", which would stop me returning | Show a small near win, such as a 10 minute goal for today and progress per problem type |
| 9 | Medium | P1 | Do, steps 1 to 8 and model | Eight typed or picked steps give the answer 26.6° before the model opens, so the slider only repeats it and the task feels like a worksheet | Open the slider right after the prediction and let me hunt for the angle, then confirm it by hand in fewer steps |
| 10 | Medium | P1 | Watch step 5, wind picture | The blade moves "across" the axis but is drawn vertically, after "across" meant horizontal; the tip-to-tip subtraction is never explained and the tangent sentence is not needed for the question | Say "at right angles to the axis", show the blade arrow turned round and added nose to tail, and drop the tangent sentence |
| 11 | Medium | P1 | Watch steps 6 and 7 | Dot product and then force, velocity, kW and drag arrive in two passive steps with no question before the matrix | Add one small dot-product question with whole numbers after step 7 |
| 12 | Medium | P1 | Practise, all problems seen | No picture of the arrows in the problem; the left panel shows the shaft rig even for an engine in a climb or a fan blade, so I have to build the picture in my head | Draw each problem's arrows with the given numbers in the left panel |
| 13 | Medium | P1 | Practise, pacing | 60 to 80 minutes across six skills with three clean answers each and no suggested stopping point or small goal for today, so I am unlikely to finish or return | Split into two sittings and show a clear "good place to stop" after skill 2 or 3 with what comes next |
| 14 | Medium | P1 | Do, steps 3 to 5 | Three candidate pushes are handed over and the right-angle push [1, −2] appears with no reason given, so I test numbers without knowing where they come from | Say why these pushes are tried (turn towards the side the movement leans) and that the second direction is at right angles for this kind of matrix |
| 15 | Medium | P2 | Practise, skills f3.mat, f3.eig, f3.derive | The matrix is only written as prose (3.5, 1.8 in the top row and 1.8, 5.5 in the second row; "a, b over b, a") although Watch draws it with brackets, so on a phone I mix up rows and columns | Draw the 2 × 2 bracket table with the push column in every matrix problem |
| 16 | Medium | P2 | Watch, captions on phone with voice off (worst on step 12) | The caption box shows 72 px of 240 px and must be scrolled inside itself, so tapping next skips the eigenvalue name and the test for a push that is not turned | Let the caption grow or expand on tap, or shorten and split step 12 |
| 17 | Medium | P2 | Do task, hand steps | The live model opens only after 8 hand steps, which is where I would get bored and quit, and step 8 already gives the final angle so the slider adds little | Open the slider after the prediction or after step 3, and ask the final angle before the angle is worked by hand |
| 18 | Medium | P2 | Review check 2, formula feedback | Typing 60P/2piN gave a tip saying to write ÷(2U), but the question has no letter U | Build the tip from the letters the learner typed |
| 19 | Medium | P4 | Watch steps 10 to 12, glossary | Reciprocity and symmetry are never mentioned, right angles between the two directions are not taught before the skill feedback and Do use them, and "a direction the matrix does not turn" ignores matrices with one or no such direction and negative factors | Say the support table is symmetric by reciprocity, that this gives two real directions at right angles, and that other tables need not |
| 20 | Medium | P4 | Watch step 5 (fan wind) and f3.rel | "The blade moves 249.5 m/s across it", but in the unit's [across, down] convention the blade is the down part, and "relative velocity" and "velocity triangle" never appear | Write "at right angles to the axis (the down part in the picture)" and name the relative velocity and velocity triangle |
| 21 | Medium | P4 | Watch step 12, eigenvector test | "Divide each part of the movement by the same part of the push" fails when a part of the push is zero, so an eigendirection along an axis gives 0/0 | Add that if one part of the push is zero, the same part of the movement must also be zero and the other part gives the factor |
| 22 | Medium | P4 | f3.mat panel problems | "A flat panel" and "A sheet of metal" are sheared by up to 0.15, far past yield for metal and at odds with the stated small-movement assumption | Keep large shear for rubber only, or cap metal near 0.003 |
| 23 | Medium | P4 | f3.eig coupled blades problem | The push [1, 1] "comes out in the same direction" for two blade tips, where the two numbers are not across and down, and this is never explained or taught in Watch | State that the first number is blade 1 and the second blade 2, and that same direction means the same ratio between them |
| 24 | Medium | P5 | Watch, captions at 200% zoom | Caption box shows about 3 lines (step 8: 240 px of text in 72 px) and Tab never reached it, so the rest cannot be scrolled by keyboard while paused (14-step8.png) | Let the box grow at high zoom, or give it tabindex 0, a label and a visible focus ring |
| 25 | Medium | P5 | Do, step 6 answer box | After a wrong answer the old text is not selected, so typing -4 then 2 made -42 and drew a second "Not yet" | Select the input's text after a miss, as Watch and Practise do |
| 26 | Medium | P5 | Watch, Practise and Do headings | Each view has one H2 and no visible H1; skill titles, problems and Do steps are not headings, so heading navigation cannot find them | Make the skill title and each Do step group a heading, and give each view a proper heading level order |
| 27 | Medium | P5 | Unit page hook animation | The jack and needle animation loops every 7 s forever with no pause control; only the reduced-motion system setting stops it | Add a pause button or stop after a few loops |
| 28 | Medium | P6 | Watch steps 8 to 10, the matrix | The matrix is taught only as row dot push; the voice never says a column is the movement from 1 kN across or down, although the step 10 picture draws exactly those two arrows | Add one beat and one ask: push 1 kN across only, read the first column, then build any push as a sum of the two |
| 29 | Medium | P6 | Watch steps 11 and 12, directions | The learner types one row (a + b) and is then told the push is not turned and how to test by dividing; the test is never worked with numbers or tried in Watch before the Do relies on it | Add an ask where the learner divides both parts for a turned push and an unturned one and decides |
| 30 | Medium | P6 | Watch step 2, first guess | The wrong belief "it moves the way you push it" is never elicited: the guess asks for a cause after the sideways movement is already shown, is unmarked and has a throwaway option | Before the gauges are revealed, ask which way the shaft will move, then return to that answer at the end |
| 31 | Medium | P6 | Watch step 5 and Practise f3.rel fan type, wind felt | Air + blade and air − blade have the same size at right angles, so the question cannot show whether the learner subtracted, which is the idea being taught | Ask for the signed parts or the direction of the felt wind, or use a case where the two parts share a direction |
| 32 | Medium | P6 | Do, final why question and step 7 | The why question is recognition with two options that contradict the screen (push size is fixed, angle is 27°), and step 7 is a two-way pick between factors 7 and 2 | Have the learner produce the reason (for example complete "movement = ___ × push") and use distractors built on real errors |
| 33 | Medium | P6 | Practise, picture panel | The left picture stays the static shaft rig while the questions are about an engine in the climb, tow ropes and mounts, so there is no diagram of the arrows or angle | Draw the arrows for each problem, or at least for the worked and guided ones |
| 34 | Medium | P3 | Watch steps 10 to 13 and Do feedback | Perpendicular directions and "biggest factor is softest" are stated without saying they rely on a symmetric matrix; "at right angles" is never explained | Add one spoken line naming symmetry as the reason, with a short non-symmetric counter-example such as the shear panel |
| 35 | Medium | P3 | Unit page, Exam depth | No Exam depth section, so there is no route from this unit to a first linear algebra course (characteristic equation, determinant, inverse, matrix times matrix) | Add an optional Exam depth section covering these, with two or three exam-style problems |
| 36 | Medium | P3 | Watch step 5 and Practise f3.rel | The blade wind is not tied to velocity-triangle notation (absolute C, blade U, relative W, flow angle) that turbomachinery notes and exams use | Label the triangle with these letters in "The same thing, written in different ways" and ask for the relative flow angle once |
| 37 | Medium | P3 | Practise, all skills | Problems are mostly single-pass substitution with every given listed and labelled, unlike multi-part exam questions | Add a mixed multi-step item, for example subtract velocities, then get the angle, then the power |
| 38 | Medium | P10 | Watch step 5, fan blade wind | The question says the blade moves "across" the axis but the picture draws the blade arrow downward, while "across" means horizontal everywhere else in the unit (s5wrong.png) | Say "at right angles to the axis" and label the axis direction on the picture |
| 39 | Medium | P10 | Watch step 5, fan blade wind | Only bare arrows are shown: no fan, blade, view direction or N1, so it does not connect to hardware and 249.5 m/s appears from nowhere | Draw a fan face and one blade at mid-span and say the blade speed comes from take-off N1 and radius |
| 40 | Medium | P10 | Practise, left picture panel | The jack and strut rig stays on screen for unrelated problems such as the fan blade wind (p2.png, p5.png), which is noise and a missed chance to show the hardware in the question | Show a picture matching the problem type, or hide the panel |
| 41 | Medium | P10 | Unit hardware coverage | OGVs, borescope, blade damage and flight deck N1 never appear; turbine blades and mounts are named only in bare number problems | Recast some arrow and dot product problems around OGVs turning swirl, N1 to blade speed, or a damaged blade and imbalance |
| 42 | Medium | P10 | Watch hook rig and Do | The bearing held by two struts to the floor does not resemble a fan bearing support or a test stand setup, and "one sensor" never says what sensor or why it reads a static push | State it is a simplified stand-in, say where the real support and fan frame are, and name the sensor |
| 43 | Medium | P10 | Practise, length and skill 6 | 60 to 80 minutes with six skills including algebra with letters is a lot for a practitioner who has not been told what it buys on the job | State the job payoff at the Practise start and offer a shorter core path with letters as extra |
| 44 | Medium | novice | Do step 3 | The candidate pushes are supplied, so the learner passes without knowing how to find a direction that is not turned | Explain how to choose pushes to try, or have the learner narrow down the direction first |
| 45 | Medium | novice | Practise all skills | No diagram of the problem; ropes, rain and turbine blades sit beside the same engine support picture (p2.png) | Draw a small labelled arrow sketch for each problem |
| 46 | Medium | novice | Watch step 5 | "Across" means horizontal in this unit, but the blade moves "across" the axis and is drawn downwards | Say "at right angles to the axis (drawn downwards)" |
| 47 | Medium | novice | Watch steps 3 and 6 | Cosine, sine and the dot product arrive as pictures with words and no worked numbers for a rusty learner | Add one number example to each picture |
| 48 | Medium | novice | Watch step 10 | The ellipse picture has four unlabelled arrows, a circle, two dashed lines and only one "same way" label, and I could not tell which arrow was push and which movement | Build it up one push and movement pair at a time, with labels |
| 49 | Medium | novice | Practise skill 6 worked example | It measures the angle from straight down, so across uses the sine, while the unit measures from straight across | Keep the unit's angle convention, or draw the changed angle |
| 50 | Low | P1 | Watch steps 13 and 14 | The last step says "You can find them with the matrix" but the Watch only showed how to test a given direction | Say "You can test a direction with the matrix", or show one way to find it |
| 51 | Low | P1 | Watch step 3 | Cosine and sine are used with no reminder, and the Review did not check them | Add one line or a small link: cos gives the side next to the angle, sin the side opposite |
| 52 | Low | P2 | Practise, multi-step problems on your own | The question says keep at least 4 figures while the line under the box says give 3 significant figures | Say once: keep 4 figures in working, give 3 in the answer |
| 53 | Low | P2 | Do task, step 6 factor | Typing 4 gave only "Not yet. Check your working on the scratch pad", with no clue which sum was wrong | Say to divide a part of the movement by the same part of the push, here 2 ÷ 1 or −4 ÷ −2 |
| 54 | Low | P2 | Do task, live model legend | The push and movement legend arrows always point right, so at 90° it first looks as if the push points across | Use line-style swatches without arrowheads, or label the arrows on the drawing |
| 55 | Low | P2 | Watch, completion tick | Watch showed as done although I had skipped number questions with a second tap on next | Mark it done only after the questions are answered, or show how many were skipped |
| 56 | Low | P4 | Unit page notation table | "mode" is offered as another name for an eigenvector, but this is a static flexibility table and a mode is a vibration concept | Write "principal direction (mode, when the parts vibrate, later)" |
| 57 | Low | P4 | Unit page and Watch, terminology | The µm/kN table is never called a flexibility or compliance matrix, although stiffness in kN/mm is quoted beside it | Name it the flexibility (compliance) matrix and say stiffness is its inverse |
| 58 | Low | P4 | Do task intro | A single "sensor" is placed from a static push table, while a real bearing vibration pickup is chosen from the running orbit and resonances | Call it a displacement probe for this slow-push test |
| 59 | Low | P5 | Watch, guess feedback at 200% zoom | The sticky Continue button covers the end of the feedback text (11-guess-fb.png) | Add bottom padding or do not pin the button on short viewports |
| 60 | Low | P5 | Watch, small grey text | Some 14 px text measured 4.25:1 contrast, including "Explain again, slower" and the part numbers 3 and 4 | Darken that grey to at least 4.5:1 |
| 61 | Low | P5 | Do, model step buttons | With the -1 and +1 buttons the live status reads only the angle (27°), not the movement or the turn | Put the same sentence as the slider's value text in the live status |
| 62 | Low | P6 | Do, prediction step | The hint "put the push [1, 1] through the matrix" appears beside the prediction box before the learner commits, so the prediction is steered | Show the first-step hint only after the prediction is saved |
| 63 | Low | P6 | Do steps 5 and 6, feedback | An unrecognised wrong value gets only "Check your working on the scratch pad", while the minus-sign message prints the final answer "= 2" | Name the row used in the generic message and leave the last value out of the sign message |
| 64 | Low | P6 | Review question 1 | The heading says "Angles from two sides" but the question asks for a crosswind part from a speed and an angle | Match the heading to the question or draw the matching variant |
| 65 | Low | P3 | Do, closing "why" question | The two wrong choices are obviously false (the push size never changes; the push is not straight down), so the answer needs no thought | Use plausible distractors such as "the two diagonal numbers are equal" or "the off-diagonal terms vanish at this angle for any matrix" |
| 66 | Low | P3 | Watch step 12 at 1440x900 | The long caption is cut off behind a scroll chevron, hiding the test for whether a push is turned (screenshot /tmp/jet-panel/f3/P3/s11.png) | Split the step into two beats or shorten the narration |
| 67 | Low | P10 | Watch step 2 guess | After guessing "The gauge is wrong" the feedback explains the soft strut but not why the gauge or setup is ruled out, which is the first thing an engineer checks | Show one line per wrong guess, such as both gauges verified and jack square |
| 68 | Low | P10 | Symbols and Practise wording | "Part" for component of an arrow ("Part up", "part across") collides with the shop meaning of a part | Say "the up share" or "up component" at least once and link it to "part" |
| 69 | Low | P10 | Watch step 2, skip hint | The "Answer the question to go on" hint sits tight against the first choice button (w3.png) | Add spacing above the choices |
| 70 | Low | novice | Practise number problems | "Keep at least 4 figures until the last step" sits beside "Give 3 significant figures; keep full precision" | Keep one instruction |
| 71 | Low | novice | Practise skill list | Clicking the current skill's name replaced my unanswered problem with a different one | Keep the open problem when its own skill is clicked |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1 speed across a river \| right \| 1.11 m/s
  - Review 2 turn a formula round \| right \| p3/PR
  - Review 3 unit conversion \| right \| 31800 lbf
  - Watch guess why it moves across \| right \| one strut is softer
  - Watch wind at blade \| right \| 304 m/s
  - Watch down gauge \| right \| 52 µm
  - Watch letters top row \| right \| a+b
  - Skill 1 part up worked \| right \| 78.1 kN
  - Skill 1 part up guided \| right \| 50.1 kN
  - Skill 1 two forces \| right \| 65, 115, 132.1 kN
  - Skill 1 two ropes \| right \| 36.80, 52.07, 88.87 kN
  - Skill 1 own two forces \| right \| 45.41 kN
  - Skill 2 wind worked \| right \| 244.1 m/s
  - Skill 2 wind guided \| right \| 248.4 m/s
  - Skill 2 turbine blade \| right \| 113 and 248.2 m/s
  - Skill 3 power worked \| right \| 13.13 kW
  - Skill 3 power guided \| right \| 11.16, 1.932, 13.09 kW
  - Skill 3 blade power \| right \| 1496 kW
  - Skill 4 matrix worked \| right \| 68.9 µm
  - Skill 4 matrix guided \| right \| 13.8, 19.5, 33.3 µm
  - Skill 4 sheared sheet \| right \| 354.6 mm
  - Skill 5 factor worked \| right \| 6.3 µm/kN
  - Skill 5 factor guided \| right \| 7.5 µm/kN
  - Skill 5 gearbox support \| right \| 6.9 and 6.9
  - Skill 6 speed squared in letters \| right \| u^2+(k-v)^2
  - Skill 6 matrix row in letters \| right \| 2a+b
  - Do step 1 \| right \| 8 µm
  - Do step 2 \| right \| 5 µm
  - Do step 3 \| right \| [2, 1]
  - Do step 4 \| right \| 7 µm/kN
  - Do step 5 \| right \| 2 µm
  - Do step 6 \| wrong \| -4, the movement down
  - Do step 7 \| right \| [2, 1]
  - Do step 8 \| right \| 27 degrees
  - Do softest angle \| right \| 27 degrees
  - Do why on one line \| right \| it is an eigenvector
- Stuck points:
  - Do step 6 \| I expected a movement down step and typed -4 as the factor; the message said to divide by the push down, and I entered 2

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 6 | 7 | 6 | 5 | 8 | complete | 1 | $1.30 | `1a1fcde417d9` |
| P2 | 8 | 7 | 6 | 5 | 8 | complete | 1 | $1.54 | `78afe1f71f83` |
| P4 | 8 | 5 | 7 | 6 | 7 | complete | 1 | $1.15 | `e9ee3edef038` |
| P5 | 8 | 8 | 8 | 7 | 8 | complete | 1 | $1.40 | `3d48305568d6` |
| P6 | 8 | 5 | 7 | 6 | 7 | complete | 1 | $1.04 | `981f1a5ad8fc` |
| P3 | 8 | 4 | 7 | 5 | 8 | complete | 1 | $1.34 | `ef58d73ef5b1` |
| P10 | 8 | 5 | 5 | 4 | 6 | complete | 1 | $1.01 | `592a59860c5c` |
| novice | 7 | 7 | 6 | 5 | 8 | complete | 1 | $1.45 | `11e7f887454f` |
