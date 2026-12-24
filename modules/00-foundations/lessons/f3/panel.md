# f3 persona panel

Written by `node tools/panel.mjs --unit f3` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-23 · model: sonnet · prompt hash: `56798ca4593c` · cost this run: $10.23
- Panel: P1 P2 P4 P5 P6 P3 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f3.html (c601d8ac5575)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix | Outcome |
|---|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 12 | One long caption introduces a+b, [1, −1], a−b, the factors 7 and 3, eigenvector, eigenvalue and a test for any push; it overflows the caption box and nothing asks me to act, so I stop reading | Split into two or three short steps, show [1, −1] through the matrix, and add one quick question | Fixed: the step is now four short steps (11 to 14), one idea each, and step 11 asks the learner to test a push. |
| 2 | High | P4 | f3.eig skill and Do task, exit level | No general method finds the unturned direction of a symmetric 2 x 2: Practise uses only [1, 1] and [1, -1] on equal-diagonal tables or hands over the direction, and Do has the learner try three supplied pushes | Teach one method (for example tan 2θ = 2b/(a-d), or the characteristic equation) in Watch and add a Practise type on unequal diagonals | Fixed: one method is taught. Push [1, s], compare the two factors, change s until they are equal (Watch 15, 16). Skill 5 asks "is this push turned?" and "find s" on unequal diagonals. In the Do the learner searches alone. The characteristic equation is in "Explain again" of step 16. |
| 3 | High | P6 | Practise f3.eig | Every item type supplies the direction ([1, 1], [1, −1], a stated push that is "not turned", or 45°), so the skill can be mastered by adding or dividing without ever testing or finding a direction, which the exit task requires | Add item types that ask "is this push turned?" from both factors, and "find the direction" for a symmetric matrix with unequal diagonal, faded like the Do | Fixed: one method is taught. Push [1, s], compare the two factors, change s until they are equal (Watch 15, 16). Skill 5 asks "is this push turned?" and "find s" on unequal diagonals. In the Do the learner searches alone. The characteristic equation is in "Explain again" of step 16. |
| 4 | High | P3 | Practise, f3.eig | All four problem types (same, minus, given, load) supply the direction, so the learner only computes a factor and never finds an eigenvector | Add a type that gives only a symmetric matrix and asks for the unturned direction or its angle | Fixed: one method is taught. Push [1, s], compare the two factors, change s until they are equal (Watch 15, 16). Skill 5 asks "is this push turned?" and "find s" on unequal diagonals. In the Do the learner searches alone. The characteristic equation is in "Explain again" of step 16. |
| 5 | High | P3 | Watch ch. 4 and Do steps 1 to 8 | No general method for finding eigenvectors: Watch covers only equal-diagonal tables, and Do finds [2, 1] by choosing from three offered pushes; no det(A - λI) = 0 | Derive the condition from "movement = factor × push", solve it for 6, 2 / 2, 3, and keep the turning picture as the idea behind it | Fixed: one method is taught. Push [1, s], compare the two factors, change s until they are equal (Watch 15, 16). Skill 5 asks "is this push turned?" and "find s" on unequal diagonals. In the Do the learner searches alone. The characteristic equation is in "Explain again" of step 16. |
| 6 | High | P10 | Watch hook, recap and Do | A practitioner never learns what the sideways movement or soft direction means for a job: no consequence such as vibration pickup position, tip rub, runout or balancing, and the last step only says "Now practise" | Add one concrete shop consequence in the hook and pay it off at the end and in the Do, marked illustrative if needed | Fixed: the hook says why the angle of a vibration sensor matters, step 17 returns to it, and the Do places the sensor. The claim is limited to this slow test; the source is on the page. |
| 7 | High | novice | Watch step 12 | One step packs a+b and a−b factors, the [1,−1] push, eigenvector, eigenvalue and a test method, and the caption is cut off at 1280×800 (w12.png) | Split into three short steps with one idea and one number example each | Fixed: the step is now four short steps (11 to 14), one idea each, and step 11 asks the learner to test a push. |
| 8 | High | novice | Practise, unit page | "60 to 80 min", and after about 20 problems and a passed Do task the page still says "0 of 6 skills mastered", which would stop me returning | Show a small near win, such as a 10 minute goal for today and progress per problem type | Fixed in f3's own text: a goal for today (skill 1, about 10 min) and a good place to stop (after skill 2). Not changed: three clean answers for mastery is an approved rule. Shared: the empty progress circles. |
| 9 | Medium | P1 | Do, steps 1 to 8 and model | Eight typed or picked steps give the answer 26.6° before the model opens, so the slider only repeats it and the task feels like a worksheet | Open the slider right after the prediction and let me hunt for the angle, then confirm it by hand in fewer steps | Partly: five hand steps in place of eight, and one of them is the learner's own search. Not done: the model stays closed until the hand work is done, because the slider alone could pass the Do. |
| 10 | Medium | P1 | Watch step 5, wind picture | The blade moves "across" the axis but is drawn vertically, after "across" meant horizontal; the tip-to-tip subtraction is never explained and the tangent sentence is not needed for the question | Say "at right angles to the axis", show the blade arrow turned round and added nose to tail, and drop the tangent sentence | Fixed: "at right angles to the axis"; the blade's arrow is drawn, then turned round and added; the tangent sentence moved to "Explain again". |
| 11 | Medium | P1 | Watch steps 6 and 7 | Dot product and then force, velocity, kW and drag arrive in two passive steps with no question before the matrix | Add one small dot-product question with whole numbers after step 7 | Not done: the Watch is at its limit of 4 min and 600 words. Skill 3 asks it at once, with whole steps. |
| 12 | Medium | P1 | Practise, all problems seen | No picture of the arrows in the problem; the left panel shows the shaft rig even for an engine in a climb or a fan blade, so I have to build the picture in my head | Draw each problem's arrows with the given numbers in the left panel | Fixed: every number problem of skills 1 to 5 draws its own arrows, or its own matrix and push, from its given numbers. |
| 13 | Medium | P1 | Practise, pacing | 60 to 80 minutes across six skills with three clean answers each and no suggested stopping point or small goal for today, so I am unlikely to finish or return | Split into two sittings and show a clear "good place to stop" after skill 2 or 3 with what comes next | Fixed: a goal for today and a stopping point after skill 2, with what comes next. |
| 14 | Medium | P1 | Do, steps 3 to 5 | Three candidate pushes are handed over and the right-angle push [1, −2] appears with no reason given, so I test numbers without knowing where they come from | Say why these pushes are tried (turn towards the side the movement leans) and that the second direction is at right angles for this kind of matrix | Fixed: no pushes are handed over. The learner searches for s, and each try says which way to go. The step on the second push says why it is at right angles. |
| 15 | Medium | P2 | Practise, skills f3.mat, f3.eig, f3.derive | The matrix is only written as prose (3.5, 1.8 in the top row and 1.8, 5.5 in the second row; "a, b over b, a") although Watch draws it with brackets, so on a phone I mix up rows and columns | Draw the 2 × 2 bracket table with the push column in every matrix problem | Fixed: the matrix is drawn in brackets in every matrix problem, also in letters and on the review page. The number problems also show the push column. |
| 16 | Medium | P2 | Watch, captions on phone with voice off (worst on step 12) | The caption box shows 72 px of 240 px and must be scrolled inside itself, so tapping next skips the eigenvalue name and the test for a push that is not turned | Let the caption grow or expand on tap, or shorten and split step 12 | Fixed for f3: the long step is split and the texts are shorter. Shared: the height of the caption box and reaching it by keyboard. |
| 17 | Medium | P2 | Do task, hand steps | The live model opens only after 8 hand steps, which is where I would get bored and quit, and step 8 already gives the final angle so the slider adds little | Open the slider after the prediction or after step 3, and ask the final angle before the angle is worked by hand | Partly: five hand steps in place of eight, and one of them is the learner's own search. Not done: the model stays closed until the hand work is done, because the slider alone could pass the Do. |
| 18 | Medium | P2 | Review check 2, formula feedback | Typing 60P/2piN gave a tip saying to write ÷(2U), but the question has no letter U | Build the tip from the letters the learner typed | Shared: the formula reader's message. |
| 19 | Medium | P4 | Watch steps 10 to 12, glossary | Reciprocity and symmetry are never mentioned, right angles between the two directions are not taught before the skill feedback and Do use them, and "a direction the matrix does not turn" ignores matrices with one or no such direction and negative factors | Say the support table is symmetric by reciprocity, that this gives two real directions at right angles, and that other tables need not | Fixed: step 14 says symmetric, at right angles, and that other matrices need not have such directions. Its "Explain again" gives the reason; "What is simplified" names matrices with one or no such direction. |
| 20 | Medium | P4 | Watch step 5 (fan wind) and f3.rel | "The blade moves 249.5 m/s across it", but in the unit's [across, down] convention the blade is the down part, and "relative velocity" and "velocity triangle" never appear | Write "at right angles to the axis (the down part in the picture)" and name the relative velocity and velocity triangle | Fixed: "at right angles to the axis"; relative velocity and velocity triangle are named, with W = C − U in the notation table. Not done: a flow-angle problem, which belongs to the turbomachinery units. |
| 21 | Medium | P4 | Watch step 12, eigenvector test | "Divide each part of the movement by the same part of the push" fails when a part of the push is zero, so an eigendirection along an axis gives 0/0 | Add that if one part of the push is zero, the same part of the movement must also be zero and the other part gives the factor | Fixed: "Explain again" of step 11 says how the test works when one part is zero, and the Do answers s = 0. |
| 22 | Medium | P4 | f3.mat panel problems | "A flat panel" and "A sheet of metal" are sheared by up to 0.15, far past yield for metal and at odds with the stated small-movement assumption | Keep large shear for rubber only, or cap metal near 0.003 | Fixed: only rubber and soft foam are sheared. |
| 23 | Medium | P4 | f3.eig coupled blades problem | The push [1, 1] "comes out in the same direction" for two blade tips, where the two numbers are not across and down, and this is never explained or taught in Watch | State that the first number is blade 1 and the second blade 2, and that same direction means the same ratio between them | Fixed: the problem type is gone. |
| 24 | Medium | P5 | Watch, captions at 200% zoom | Caption box shows about 3 lines (step 8: 240 px of text in 72 px) and Tab never reached it, so the rest cannot be scrolled by keyboard while paused (14-step8.png) | Let the box grow at high zoom, or give it tabindex 0, a label and a visible focus ring | Fixed for f3: the long step is split and the texts are shorter. Shared: the height of the caption box and reaching it by keyboard. |
| 25 | Medium | P5 | Do, step 6 answer box | After a wrong answer the old text is not selected, so typing -4 then 2 made -42 and drew a second "Not yet" | Select the input's text after a miss, as Watch and Practise do | Fixed: the old text is selected after every miss in the Do. keyboard.mjs checks it. |
| 26 | Medium | P5 | Watch, Practise and Do headings | Each view has one H2 and no visible H1; skill titles, problems and Do steps are not headings, so heading navigation cannot find them | Make the skill title and each Do step group a heading, and give each view a proper heading level order | Shared: the headings of the parts and skills come from the player. |
| 27 | Medium | P5 | Unit page hook animation | The jack and needle animation loops every 7 s forever with no pause control; only the reduced-motion system setting stops it | Add a pause button or stop after a few loops | Shared: the owner's rule is that every opening picture loops (kit/DESIGN.md §13), so a pause button belongs to the player. |
| 28 | Medium | P6 | Watch steps 8 to 10, the matrix | The matrix is taught only as row dot push; the voice never says a column is the movement from 1 kN across or down, although the step 10 picture draws exactly those two arrows | Add one beat and one ask: push 1 kN across only, read the first column, then build any push as a sum of the two | Partly: "Explain again" of step 9 reads the two columns. Not done: a question on it, because the Watch is at its limit. |
| 29 | Medium | P6 | Watch steps 11 and 12, directions | The learner types one row (a + b) and is then told the push is not turned and how to test by dividing; the test is never worked with numbers or tried in Watch before the Do relies on it | Add an ask where the learner divides both parts for a turned push and an unturned one and decides | Fixed: Watch step 11 asks it for a turned push, steps 12 and 13 for one that is not turned. |
| 30 | Medium | P6 | Watch step 2, first guess | The wrong belief "it moves the way you push it" is never elicited: the guess asks for a cause after the sideways movement is already shown, is unmarked and has a throwaway option | Before the gauges are revealed, ask which way the shaft will move, then return to that answer at the end | Not done: the hook needs the surprising reading first. The guess asks for its cause, and step 17 gives the push that moves straight. |
| 31 | Medium | P6 | Watch step 5 and Practise f3.rel fan type, wind felt | Air + blade and air − blade have the same size at right angles, so the question cannot show whether the learner subtracted, which is the idea being taught | Ask for the signed parts or the direction of the felt wind, or use a case where the two parts share a direction | Not changed: the turbine blade type has air and blade moving along one line, so adding in place of subtracting gives another size and is named. |
| 32 | Medium | P6 | Do, final why question and step 7 | The why question is recognition with two options that contradict the screen (push size is fixed, angle is 27°), and step 7 is a two-way pick between factors 7 and 2 | Have the learner produce the reason (for example complete "movement = ___ × push") and use distractors built on real errors | Fixed: the wrong reasons are now real errors (equal diagonal numbers; a symmetric matrix never turns a push), and the two-way pick is gone. |
| 33 | Medium | P6 | Practise, picture panel | The left picture stays the static shaft rig while the questions are about an engine in the climb, tow ropes and mounts, so there is no diagram of the arrows or angle | Draw the arrows for each problem, or at least for the worked and guided ones | Fixed: every number problem of skills 1 to 5 draws its own arrows, or its own matrix and push, from its given numbers. |
| 34 | Medium | P3 | Watch steps 10 to 13 and Do feedback | Perpendicular directions and "biggest factor is softest" are stated without saying they rely on a symmetric matrix; "at right angles" is never explained | Add one spoken line naming symmetry as the reason, with a short non-symmetric counter-example such as the shear panel | Fixed: symmetry is spoken in step 14. Not done: a counter-example in the Watch, for lack of time. |
| 35 | Medium | P3 | Unit page, Exam depth | No Exam depth section, so there is no route from this unit to a first linear algebra course (characteristic equation, determinant, inverse, matrix times matrix) | Add an optional Exam depth section covering these, with two or three exam-style problems | Not needed for this unit (lead's decision). |
| 36 | Medium | P3 | Watch step 5 and Practise f3.rel | The blade wind is not tied to velocity-triangle notation (absolute C, blade U, relative W, flow angle) that turbomachinery notes and exams use | Label the triangle with these letters in "The same thing, written in different ways" and ask for the relative flow angle once | Fixed: "at right angles to the axis"; relative velocity and velocity triangle are named, with W = C − U in the notation table. Not done: a flow-angle problem, which belongs to the turbomachinery units. |
| 37 | Medium | P3 | Practise, all skills | Problems are mostly single-pass substitution with every given listed and labelled, unlike multi-part exam questions | Add a mixed multi-step item, for example subtract velocities, then get the angle, then the power | Not done: skills 1 to 5 train one idea each. The Do joins several steps. |
| 38 | Medium | P10 | Watch step 5, fan blade wind | The question says the blade moves "across" the axis but the picture draws the blade arrow downward, while "across" means horizontal everywhere else in the unit (s5wrong.png) | Say "at right angles to the axis" and label the axis direction on the picture | Fixed: "at right angles to the axis". |
| 39 | Medium | P10 | Watch step 5, fan blade wind | Only bare arrows are shown: no fan, blade, view direction or N1, so it does not connect to hardware and 249.5 m/s appears from nowhere | Draw a fan face and one blade at mid-span and say the blade speed comes from take-off N1 and radius | Partly: "Explain again" says that the blade speed comes from take-off N1 and the distance from the shaft. Not done: a drawn fan face, because the step is about the arrows. |
| 40 | Medium | P10 | Practise, left picture panel | The jack and strut rig stays on screen for unrelated problems such as the fan blade wind (p2.png, p5.png), which is noise and a missed chance to show the hardware in the question | Show a picture matching the problem type, or hide the panel | Fixed: the picture now belongs to the problem. In skill 6 one formula has its own picture; the others keep the rig. |
| 41 | Medium | P10 | Unit hardware coverage | OGVs, borescope, blade damage and flight deck N1 never appear; turbine blades and mounts are named only in bare number problems | Recast some arrow and dot product problems around OGVs turning swirl, N1 to blade speed, or a damaged blade and imbalance | Not done: outlet guide vanes, borescopes and blade damage belong to later units. |
| 42 | Medium | P10 | Watch hook rig and Do | The bearing held by two struts to the floor does not resemble a fan bearing support or a test stand setup, and "one sensor" never says what sensor or why it reads a static push | State it is a simplified stand-in, say where the real support and fan frame are, and name the sensor | Fixed: the rig is called simplified, the real support is named, and the sensor is a vibration sensor. "What is simplified" says that a real sensor's angle depends on what it must find. |
| 43 | Medium | P10 | Practise, length and skill 6 | 60 to 80 minutes with six skills including algebra with letters is a lot for a practitioner who has not been told what it buys on the job | State the job payoff at the Practise start and offer a shorter core path with letters as extra | Partly: the page says that skills 3 to 5 lead to the sensor and skill 6 does the same in letters. Not done: making skill 6 optional; that is the lead's and the owner's decision. |
| 44 | Medium | novice | Do step 3 | The candidate pushes are supplied, so the learner passes without knowing how to find a direction that is not turned | Explain how to choose pushes to try, or have the learner narrow down the direction first | Fixed: no pushes are handed over. The learner searches for s, and each try says which way to go. The step on the second push says why it is at right angles. |
| 45 | Medium | novice | Practise all skills | No diagram of the problem; ropes, rain and turbine blades sit beside the same engine support picture (p2.png) | Draw a small labelled arrow sketch for each problem | Fixed: every number problem of skills 1 to 5 draws its own arrows, or its own matrix and push, from its given numbers. |
| 46 | Medium | novice | Watch step 5 | "Across" means horizontal in this unit, but the blade moves "across" the axis and is drawn downwards | Say "at right angles to the axis (drawn downwards)" | Fixed: "at right angles to the axis". |
| 47 | Medium | novice | Watch steps 3 and 6 | Cosine, sine and the dot product arrive as pictures with words and no worked numbers for a rusty learner | Add one number example to each picture | Partly: step 3 has a number example in "Explain again"; step 7 works the dot product with numbers. |
| 48 | Medium | novice | Watch step 10 | The ellipse picture has four unlabelled arrows, a circle, two dashed lines and only one "same way" label, and I could not tell which arrow was push and which movement | Build it up one push and movement pair at a time, with labels | Partly: circle, ellipse and the two lines appear one after another, each with its name. Not done: one pair at a time. |
| 49 | Medium | novice | Practise skill 6 worked example | It measures the angle from straight down, so across uses the sine, while the unit measures from straight across | Keep the unit's angle convention, or draw the changed angle | Fixed: that formula draws its angle from straight down. |
| 50 | Low | P1 | Watch steps 13 and 14 | The last step says "You can find them with the matrix" but the Watch only showed how to test a given direction | Say "You can test a direction with the matrix", or show one way to find it | Fixed: "You can now test a push, and search for one that is not turned." |
| 51 | Low | P1 | Watch step 3 | Cosine and sine are used with no reminder, and the Review did not check them | Add one line or a small link: cos gives the side next to the angle, sin the side opposite | Not done in the voice; "Explain again" of step 3 says which side is cosine and which is sine, with numbers. |
| 52 | Low | P2 | Practise, multi-step problems on your own | The question says keep at least 4 figures while the line under the box says give 3 significant figures | Say once: keep 4 figures in working, give 3 in the answer | Shared: the second line comes from the player. f3's own line is gone from the type that finds s, whose answer is exact. |
| 53 | Low | P2 | Do task, step 6 factor | Typing 4 gave only "Not yet. Check your working on the scratch pad", with no clue which sum was wrong | Say to divide a part of the movement by the same part of the push, here 2 ÷ 1 or −4 ÷ −2 | Fixed: typing −4, 4 or −2 gets its own message with −4 ÷ (−2). Any other miss gets the first hint too. |
| 54 | Low | P2 | Do task, live model legend | The push and movement legend arrows always point right, so at 90° it first looks as if the push points across | Use line-style swatches without arrowheads, or label the arrows on the drawing | Fixed: the legend has a line and a bar, without arrowheads. |
| 55 | Low | P2 | Watch, completion tick | Watch showed as done although I had skipped number questions with a second tap on next | Mark it done only after the questions are answered, or show how many were skipped | Shared: the completion tick. |
| 56 | Low | P4 | Unit page notation table | "mode" is offered as another name for an eigenvector, but this is a static flexibility table and a mode is a vibration concept | Write "principal direction (mode, when the parts vibrate, later)" | Fixed: "principal direction; in vibration, later, a mode". |
| 57 | Low | P4 | Unit page and Watch, terminology | The µm/kN table is never called a flexibility or compliance matrix, although stiffness in kN/mm is quoted beside it | Name it the flexibility (compliance) matrix and say stiffness is its inverse | Fixed: flexibility or compliance matrix, and stiffness as its inverse. |
| 58 | Low | P4 | Do task intro | A single "sensor" is placed from a static push table, while a real bearing vibration pickup is chosen from the running orbit and resonances | Call it a displacement probe for this slow-push test | Fixed: the rig is called simplified, the real support is named, and the sensor is a vibration sensor. "What is simplified" says that a real sensor's angle depends on what it must find. |
| 59 | Low | P5 | Watch, guess feedback at 200% zoom | The sticky Continue button covers the end of the feedback text (11-guess-fb.png) | Add bottom padding or do not pin the button on short viewports | Shared: the player's button, grey and spacing. |
| 60 | Low | P5 | Watch, small grey text | Some 14 px text measured 4.25:1 contrast, including "Explain again, slower" and the part numbers 3 and 4 | Darken that grey to at least 4.5:1 | Shared: the player's button, grey and spacing. |
| 61 | Low | P5 | Do, model step buttons | With the -1 and +1 buttons the live status reads only the angle (27°), not the movement or the turn | Put the same sentence as the slider's value text in the live status | Fixed: the status says the angle, the movement and the turn, and the angle is not announced on its own. |
| 62 | Low | P6 | Do, prediction step | The hint "put the push [1, 1] through the matrix" appears beside the prediction box before the learner commits, so the prediction is steered | Show the first-step hint only after the prediction is saved | Fixed: the hint is gone; [1, 1] appears only after the prediction is saved. |
| 63 | Low | P6 | Do steps 5 and 6, feedback | An unrecognised wrong value gets only "Check your working on the scratch pad", while the minus-sign message prints the final answer "= 2" | Name the row used in the generic message and leave the last value out of the sign message | Fixed: a general miss names the row or part to use; the sign message no longer prints the result. |
| 64 | Low | P6 | Review question 1 | The heading says "Angles from two sides" but the question asks for a crosswind part from a speed and an angle | Match the heading to the question or draw the matching variant | Shared: this is f1's skill. |
| 65 | Low | P3 | Do, closing "why" question | The two wrong choices are obviously false (the push size never changes; the push is not straight down), so the answer needs no thought | Use plausible distractors such as "the two diagonal numbers are equal" or "the off-diagonal terms vanish at this angle for any matrix" | Fixed: the wrong reasons are now real errors (equal diagonal numbers; a symmetric matrix never turns a push), and the two-way pick is gone. |
| 66 | Low | P3 | Watch step 12 at 1440x900 | The long caption is cut off behind a scroll chevron, hiding the test for whether a push is turned (screenshot /tmp/jet-panel/f3/P3/s11.png) | Split the step into two beats or shorten the narration | Fixed: the step is now four short steps (11 to 14), one idea each, and step 11 asks the learner to test a push. |
| 67 | Low | P10 | Watch step 2 guess | After guessing "The gauge is wrong" the feedback explains the soft strut but not why the gauge or setup is ruled out, which is the first thing an engineer checks | Show one line per wrong guess, such as both gauges verified and jack square | Fixed: both wrong guesses are now ruled out by a fact. |
| 68 | Low | P10 | Symbols and Practise wording | "Part" for component of an arrow ("Part up", "part across") collides with the shop meaning of a part | Say "the up share" or "up component" at least once and link it to "part" | Fixed: the notation table says that a part is a component. |
| 69 | Low | P10 | Watch step 2, skip hint | The "Answer the question to go on" hint sits tight against the first choice button (w3.png) | Add spacing above the choices | Shared: the player's button, grey and spacing. |
| 70 | Low | novice | Practise number problems | "Keep at least 4 figures until the last step" sits beside "Give 3 significant figures; keep full precision" | Keep one instruction | Shared: the second line comes from the player. f3's own line is gone from the type that finds s, whose answer is exact. |
| 71 | Low | novice | Practise skill list | Clicking the current skill's name replaced my unanswered problem with a different one | Keep the open problem when its own skill is clicked | Shared: the skill list. |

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

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-24 · model: opus · prompt hash: `4029e6ba658d` · cost this run: $21.72
- Panel: P1 P2 P4 P5 P6 P3 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f3.html (ec4c479c4af0)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix | Outcome |
|---|---|---|---|---|---|---|
| 1 | High | P1 | Practise skill 5, find s | The taught method is to try values of s, but sensible tries (2, then 3, on the way to 4) are marked "Not yet" and a later try is not clean, so the type must be repeated; the Do logs the same tries without calling them wrong | Use the Do's try log here: list each s with its two factors and do not count tries in the search as misses | Fixed as far as the lesson can. The question says to try values on the scratch pad and to type only the s whose two factors come out equal. A wrong s that is typed still counts as a miss: the shared player has no other way. |
| 2 | Medium | P1 | Watch step 11, factor test | The new word "factor" and the test are introduced and asked in the same step, with two rows, two divisions and a decision and no example first | Show one push tested with numbers first, then ask for [2, 1] | Fixed: step 11 first shows a factor worked out, 58 ÷ 10 = 5.8. |
| 3 | Medium | P1 | Watch steps 15 and 16, the search | The table shows factors 6 and 9, then 10 and 7.7, without the sums, and the learner never tries an s in Watch | Show 4 + 2 × 1 = 6 and (2 + 7 × 1) ÷ 1 = 9 on the picture, and let the learner choose the next s | Fixed: step 15 shows the sums, and step 16 asks which s comes next. |
| 4 | Medium | P1 | Watch step 8, the matrix | The 2 in the top row is never linked to the soft strut in the main narration; only the optional text says it would be zero with two equal struts | Say in the main narration that with two equal struts this 2 would be zero | Fixed: step 8 says that with two equal struts this 2 would be zero. |
| 5 | Medium | P1 | Practise, all skills | At least 43 problems with no mistakes, up to five status lines above each problem, and matrix numbers shown three times, so the answer box sits at the bottom of a 1280×800 screen | Fold the status into one line and drop the number chips when the matrix is already shown | Partly shared, row 47 (how many problems). Not changed: the status lines come from the shared player, and the matrix in the picture repeats the one in the question. |
| 6 | Medium | P2 | Practise, all skills, progress counter | "At least N more problems" is wrong after a slip: skill 2 said 3 after problems 4, 5 and 6, and skill 6 went up from 5 to 6 after a finished problem | Count the guided repeats that are owed, so the number falls by one with each clean problem, and explain any rise | Shared, row 103. |
| 7 | Medium | P2 | Practise, all skills, length | The counters start at 7, 7, 8, 8, 7 and 6, so at least 43 problems with no mistakes, and one slip on a new type adds a guided repeat; an impatient student stops after skill 2 | Add a fast track: a first-try clean answer on a new type skips its guided round or counts towards the three | Shared, row 47. |
| 8 | Medium | P2 | Watch, captions on a phone | Stepping with the next button, 13 of 18 captions are cut at three lines; step 11 hides the equal-factors rule that its question needs | Show the full caption when not playing, or shorten the text on question steps so the rule is visible | Shared, row 12: the approved caption box was in the tested page; on phones long texts still open with a button. |
| 9 | Medium | P4 | Practise skill 3, power from parts (truck on a ramp, winch on a slope) | The force points 18 to 28 degrees steeper than the slope, so the rope pulls into the ground; the first problem has force [7.9, 4.6] kN at 30 degrees on a 9 degree ramp | Point the rope along the slope or slightly above it, or use a case where the force really is steeper, such as weight | Fixed: the rope lies 10° to 13° above the slope. |
| 10 | Medium | P4 | Do, One sensor, one place | The task says a sensor reads only the movement along its own line, but the learner only turns the push and never works out a sensor reading; "at right angles it sees only 2" holds only if the push turns too | Add a sensor angle and show its reading as movement dot sensor direction, and state that the push may come from any direction | Partly fixed: the task says that the push turns too, and what the sensor reads. What it reads at a wrong angle is not worked out: that would be a new skill. |
| 11 | Medium | P4 | Watch steps 15 and 16, Practise skill 5, Do step 3 | Directions are found only by trying tidy values of s; the characteristic equation is optional text and the principal-axis formula is absent, so the method does not suit a real support matrix | Add an optional exact route with tan 2θ = 2b/(a − d) and one problem whose s is not a tidy number | Not changed: the exact way stays optional. A required one would be a new skill. |
| 12 | Medium | P5 | Do, hand steps 1 to 5 | Focus jumps to a box named only "1. Its factor across =" while the instruction "Start with the push [1, 1] kN" is not in its label, description or a live region, so a screen-reader user is not told which push is meant | Add each step's lead paragraph to the input's aria-describedby, or name the push in the label | Fixed: each box is read with the sentence that names its push. |
| 13 | Medium | P5 | Practise, skill 5 (matrix pictures) | The picture's text alternative says "The matrix 3.6, 2.1, 2.1, 7.1000000000000005" while the picture shows 7.1, and it does not say which numbers form which row | Format matrix numbers in the text alternative as in the drawing, and use the "top row, second row" wording | Fixed: the numbers are rounded, and the rows are named. |
| 14 | Medium | P5 | Watch, all narrated steps at 200% zoom | When stepping without Play, the caption shows only two lines cut mid-sentence; "Show all the text" is eight Shift+Tabs back from Next and closes again on the next step | Keep the caption open once the learner opens it, and add a keyboard shortcut for it | Shared, row 12. |
| 15 | Medium | P5 | Do, after the final why question | Focus moves to "Back to Practise" about 1,100 px below the visible area, past the worked solution, so no focus ring is visible | Move focus to the "Yes" feedback or the worked solution heading, and let the learner tab on to the link | Fixed: the focus goes to the reply, on screen; one Tab leads on. |
| 16 | Medium | P6 | Do, steps 4 and 5 | The page prints the second direction ("Swap the two parts and change one sign: [0.5, −1]. Twice that is [1, −2]") and says the bigger factor is the softest, so the learner only computes; I passed with 0 of 6 skills mastered | Ask the learner to type the second direction and to choose which factor is softest, and keep the current text as hints | Not changed: the learner works out both factors, and the page only gives the second push. |
| 17 | Medium | P6 | Do, live model | The model opens only after step 5 confirms 26.6°, so the learner types 27 without using the slider and discovers nothing | Open the model after the prediction, or have the learner test their own angle on it before the page confirms the answer | Not changed: the work by hand comes before the model on purpose. |
| 18 | Medium | P6 | Watch, steps 15 and 16 | The [1, s] search, the hardest exit skill, is only shown (s = 1, 3, then 2) with no question, and Practise then starts this type guided with no worked example | Pause after s = 1 or s = 3 and ask whether to push down more or less, or which s to try next | Fixed, as 3: a question in step 16, and the rule is spoken. |
| 19 | Medium | P6 | Practise, f3.eig, find s | After a wrong s on your own, the feedback gives both factors and the direction to move, so a learner can finish by guessing whole numbers without calculating | On the first miss ask the learner to work out the two factors for their own s, and show the values only after a second miss | Mostly fixed: a wrong s no longer gives the factors. All other tries get the same reply. 1/s has its own reply, which still hints a little. |
| 20 | Medium | P6 | Practise, f3.mat, push straight down | Typing 0, the unit's target misconception, gets "Your answer is much too small" before the useful message | Leave a zero answer out of the "much too small" prefix and start with "It does not simply move the way you push it" | Fixed: a typed 0 gets the reply about pushing down, with nothing in front. |
| 21 | Medium | P3 | Practise skill 5 and Watch step 16 | The characteristic equation appears only in optional Explain again text and one notation row; practice finds s by trial, and the question says s is a whole number or 1 divided by one, so guessing works and it does not resemble an exam problem | Add an optional Exam depth section with problems that solve det(A − λI) = 0 for both factors and directions, with answers that are not neat | Not changed, as 11. |
| 22 | Medium | P3 | Practise skill 2, fan and turbine problems | Blade problems ask only for the size of the relative velocity; the angle is asked only for rain, and the flow always comes already split into axial and swirl parts | Ask for the relative flow angle on a fan or turbine blade, and add a type that starts from a speed and a swirl angle | Not changed: it would be a new problem type. |
| 23 | Medium | P3 | Watch step 17 and Do step 5 | The claim that the bigger factor is the direction of most movement is asserted without a reason, although the design task depends on it | Say at the ellipse in Watch step 10 that its long axis is the bigger factor and its short axis the smaller one, and add a short proof in the optional text | Fixed in the optional text of step 17: why no other line gives more. |
| 24 | Medium | P10 | Do, live model | The shaft and sensor from the opening picture disappear and the model shows only a circle, an ellipse and two arrows, so the learner never sees the sensor being placed (d0.png, d2.png, d3.png) | Keep the shaft, struts and a movable sensor in the live model and show what the sensor reads at its angle | Not changed: it would need a new model drawing. |
| 25 | Medium | P10 | Practise skill 4, sheared panel type | A rubber engine mount has a corner at [820, 590] mm and shears by 0.28, about 165 mm sideways, which no engineer would believe | Use a believable mount size of tens of millimetres with a small shear, or keep large sizes for a sheet or panel | Fixed: a rubber mount is 20 to 90 mm and leans by 0.2 at most. |
| 26 | Medium | P10 | Practise skill 3, truck problems | A truck tows an aircraft on a taxiway by a rope 38° off the motion, and an engine stand is pulled down a ramp at 4 m/s (about 14 km/h); both look like bad practice | Use a winch or tug case where an angled rope is normal, and keep engine stand speeds at walking pace or below | Fixed: a barge pulled from the bank, and a crated engine dragged at walking pace. |
| 27 | Medium | P10 | Do, feedback on the prediction | A 0° guess gives 6.32 against 7.00 µm/kN, only about 10% less, but the feedback says just "27° away", so the job value of the calculation is unclear | Say what the predicted angle would give compared with the best and worst angles, and point out that the worst is near 117° | Fixed: the reply gives the movement at the predicted, the best and the worst angle. |
| 28 | Medium | P10 | Watch step 7, power | Force [4, 3] kN times velocity [20, 10] m/s is shown as bare numbers with no machine named or drawn (w6.png) | Name and draw one object, such as a tug pulling an engine stand or gas pushing a turbine blade, with believable numbers | Fixed: a jack pushes a landing gear leg down, drawn. |
| 29 | Medium | P10 | Watch step 5, wind at the blade | Only bare arrows are drawn, with no fan or blade, and the link from N1 to the 249.5 m/s blade speed is only in the optional slower explanation (w4.png) | Add a small fan blade outline at mid-span and say in the main narration that the blade speed comes from N1 and radius | Fixed: a small fan with one blade marked, and where the blade's speed comes from. |
| 30 | Medium | P10 | Practise skills 4 and 5, picture panel | The large panel repeats the matrix and push already in the question instead of showing the support or mount (s4.png, s5.png) | Draw the support with the push arrow and the two gauges beside the matrix | Not changed: it would need a new drawing for each problem. |
| 31 | Medium | novice | Watch steps 15 and 16 | The search for s is only shown (1, 3, then 2) with no question, and the rule for which way to change s is only under Explain again, slower; I then missed the first search in Practise | Ask the learner to choose the next s after s = 1, and put the rule in the main caption | Fixed, as 3. |
| 32 | Medium | novice | Practise skill 5, find s, guided step 3 | The fixed answer bar covers the two factors just worked out in steps 1 and 2, which are needed to choose s (p35b.png) | Scroll so the earlier results stay visible, or repeat both factors inside step 3 | Shared, row 14. |
| 33 | Medium | novice | Practise skill 2, rain angle | The narration never covers this type, and the picture shows only the two speeds, not the angle or the rain as the rider sees it, so I turned the tangent upside down | Draw the seen-rain arrow and mark the angle from straight down on the guided problem | Not changed: it would need a new drawing. Its hints name the angle's two sides. |
| 34 | Medium | novice | Practise, whole part | It took 48 problems to master six skills, which is tiring for a short attention span even with the stopping points | Shorten the route to the Do, for example by making skill 6 optional before the design task | Shared, row 47. |
| 35 | Low | P1 | Practise skill 1, total of two forces | Both arrows are drawn from the same point although Watch teaches nose to tail, and the total is not drawn after a right answer | Draw the arrows nose to tail and show the total arrow after the answer | Fixed: the arrows are drawn nose to tail, with a dashed total. The total is left out when the two arrows are nearly in line. |
| 36 | Low | P1 | Do, steps 1 to 5 | The picture stays still while the learner searches, so the tries for s are never seen as arrows | Draw the push and movement arrows for each s the learner tries | Not changed: the arrows would show which way to search. |
| 37 | Low | P2 | Watch step 4, expanded caption | Opening the full text covers the result label √(4² + 3²) = 5 kN in the picture | Move or shrink the picture when the caption opens, or let the caption grow over the sheet | Shared, row 12: the approved box opens over the picture. |
| 38 | Low | P2 | Practise skills 1 and 6, Watch step 12, feedback | Likely slips get generic replies: −99.9 from a calculator in radians, √(u²+v²) when the square is asked, and 7 typed for a + b | Add traps: check that the calculator is in degrees; that is the size, the question asks for its square; right number, now write it in letters | Fixed: a calculator in radians, the root for its square, and 7 for a + b each have a reply. |
| 39 | Low | P2 | Practise skill 3, significant figures | With data such as 0.19 m/s, 0.63 and 8.3 are sent back for a third figure, which clashes with the A-level habit of matching the data | Accept an exact or correctly rounded 2-figure value in middle steps, or say once why this course always uses 3 | Shared, row 64. |
| 40 | Low | P2 | Watch step 16, Practise skill 5 and Do, search for s | The exact method, setting the two factors equal to get a quadratic, is only in the optional slower explanation, though an A-level student can solve it at once | Add one optional line in the skill 5 hint or the Do worked solution: or set the factors equal and solve the quadratic | Not changed: the optional text now sets the two factors equal, but the hints do not. |
| 41 | Low | P2 | Do, model and final answer | Step 5 already gives 26.6° and the slider prints "hardly turned, and softest", so the last question has nothing left to find | Hide the verdict until the answer is checked, or ask how much a sensor at the predicted angle would miss | Not changed: the slider checks the work done by hand. |
| 42 | Low | P4 | Watch step 17 picture | The caption and arrows say 45 degrees along the soft strut, but the struts are drawn at 50 degrees, so the movement arrow leaves the spring | Draw both struts at 45 degrees in P.fix, with equal across and down lengths | Fixed: both struts are drawn at 45°. |
| 43 | Low | P4 | Do, final angle | Typing 26 is accepted as "Right: 27° to the nearest degree", though the answer is 26.57 degrees | Accept 26 with a rounding note, or ask for the angle within 1 degree | Fixed: 26 passes, and the reply says that the angle is 26.6°, so 27° to the nearest degree. |
| 44 | Low | P4 | Unit page and Watch sources | The Semenov and Nikhamkin paper is cited with two of its four authors and without its subtitle | Cite Semenov, Nikhamkin, Sazhenkov and Semenova with the full title | Fixed: all four authors and the full title. |
| 45 | Low | P5 | Practise, skills 1 to 3 (arrow pictures) | Text alternatives such as "The arrows in this problem: force; velocity." give no direction or angle | Add each arrow's direction or parts to the text alternative | Fixed: the text gives each arrow's parts or direction. |
| 46 | Low | P5 | Watch, step 12 | Typing 7 for a + b, after the caption says a stands for 5 and b for 2, gets only "Check it line by line on the scratch pad" | Add a reply for 7 that says to keep the letters a and b | Fixed: 7 has its own reply. |
| 47 | Low | P6 | Practise, f3.derive, first item | The opening worked example solves a = (g + h)/2, which is also in the skill's own question pool, and it is harder than the question that follows | Use an example that is never asked, and of equal or lower difficulty | Fixed: the first example is a short one of its own, not a question of the skill. |
| 48 | Low | P6 | Watch, step 7 (power) | The voice says only the part of the force along the motion gives power, but the picture shows only a table of sums | Draw the force and velocity arrows with the part along the motion marked beside the sums | Fixed: step 7 shows the force, the motion, and the part of the force along it. |
| 49 | Low | P3 | Practise skill 3 | Negative dot products such as drag power appear only in optional Watch text; every practice answer is positive, so sign errors are never tested | Add a drag or braking type with a negative power and a trap for the lost sign | Not changed: it would be a new problem type. |
| 50 | Low | P3 | Practise skills 4 and 5 | The notation table says stiffness is the inverse of the flexibility matrix, but no problem inverts a 2 × 2 or checks factors with the trace or determinant | Add one optional inverse problem and a trace check in the sense check | Not changed: it would be a new problem type. |
| 51 | Low | P3 | Practise, start of each skill | A revising student must do at least 7 or so problems a skill from a worked example, and in skill 5 the worked and first guided problems both used the push [1, 4] | Offer a test-out route straight to on your own, and vary the push between the worked and guided problems | Partly shared, row 47 (no way to skip ahead). Fixed: the worked and the first guided problem never use the same push. |
| 52 | Low | P10 | Do, sensor description | The vibration sensor is said to read the shaft's movement along its line and is drawn floating beside the shaft, while engine vibration pickups are usually accelerometers bolted to a case or frame | Say which kind of sensor this is and what it is mounted on, and add one line on how a real engine pickup differs | Fixed: a probe fixed to the test stand; "On the job" says how a real engine's sensor differs. |
| 53 | Low | P10 | Watch step 9, down gauge question | Answering 50, the reading from the first jack test, gets "Close: that is the answer rounded" although the answer is 52 | Add a trap for 50 that says this is the reading for 10 kN straight down | Fixed: the push is now [4, 10] kN, and 50 has its own reply. |
| 54 | Low | novice | Practise skill 6, repeated problem | The page said at least 1 more problem, I answered it clean, and it did not count because I had missed that problem before | Do not serve a missed problem as the last one, or say before the answer that it will not count | Shared, row 58. |
| 55 | Low | novice | Do, after hand step 5 | The model appears at 90 degrees with no instruction beside it on what to do | Add one line: turn the push to your angle and see if the two arrows line up | Fixed: one line beside the model says what to do. |
| 56 | Low | novice | Practise, end of skill 6 | With every skill mastered, the main button still says Next problem, and the design task link comes only after pressing it | Make the main button say Next: the design task | Shared, row 104. |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, crosswind \| wrong \| 13.2 m/s, used cos instead of sin
  - Review 2, turn a formula round \| right \| (V-u)/a
  - Review 3, fuel to add \| right \| 35323 L
  - Watch step 2, guess \| right \| one strut is softer
  - Watch step 5, wind at the blade \| right \| 304.3 m/s
  - Watch step 9, down gauge \| right \| 52 µm
  - Watch step 11, two factors \| right \| 6 and 9, turned
  - Watch step 12, letters \| right \| a+b
  - Skill 1, part up, worked example \| right \| 57.58 kN
  - Skill 1, part up, guided \| right \| 72.22 kN
  - Skill 1, two tugs, guided \| right \| 311.5, 218.3, 529.8 kN
  - Skill 1, mount total, guided \| right \| 61, 79, 99.81 kN
  - Skill 1, two winches \| right \| 6.026 kN
  - Skill 1, mount total \| right \| 148.7 kN
  - Skill 1, two trucks \| right \| 72.41 kN
  - Skill 2, wind felt, worked example \| right \| 258.1 m/s
  - Skill 2, wind felt, guided \| right \| 254.6 m/s
  - Skill 2, rain angle, guided \| wrong \| tangent 0.7191, ratio upside down
  - Skill 2, steam on blade, guided \| right \| 175 then 189.6 m/s
  - Skill 2, rain angle again, guided \| right \| 1.443 then 55.27 degrees
  - Skill 2, turbocharger gas \| right \| 195.6 m/s
  - Skill 2, cyclist rain angle \| right \| 31.30 degrees
  - Skill 2, turbocharger gas again \| right \| 263.8 m/s
  - Skill 3, power, worked example \| right \| 23.31 kW
  - Skill 3, power, guided \| right \| 44, 4.134, 48.13 kW
  - Skill 3, weight along path, guided \| right \| 50.38 kN
  - Skill 3, truck pull power, guided \| right \| 29.41 kN then 76.47 kW
  - Skill 3, turbine blade power, guided \| right \| 123.1 kW
  - Skill 3, weight along path \| right \| 56.48 kN
  - Skill 3, truck pull power \| right \| 93.43 kW
  - Skill 3, turbine blade power \| right \| 338.6 kW
  - Skill 4, movement down, worked example \| right \| 86.9 µm
  - Skill 4, movement down, guided \| right \| 35, 36, 71 µm
  - Skill 4, rubber mount, guided \| right \| 193 mm
  - Skill 4, movement across, guided \| right \| 5.95 µm
  - Skill 4, size of movement, guided \| right \| 52.6, 87.65, 102.2 µm
  - Skill 4, rubber mount \| right \| 388.8 mm
  - Skill 4, movement across \| right \| 3.2 µm
  - Skill 4, size of movement \| right \| 27.10 µm
  - Skill 5, is it turned, worked example \| right \| 12.6, not turned
  - Skill 5, is it turned, guided \| right \| 11.3 and 11.3, not turned
  - Skill 5, find s, guided \| wrong \| 15.4 and 7.9 right, then guessed s = 0.5 instead of 0.25
  - Skill 5, second direction, guided \| right \| 1.3 then 1.3
  - Skill 5, find s again, guided \| right \| 3.9, 9.9, s = 4
  - Skill 5, second direction \| right \| 1.6 µm/kN
  - Skill 5, find s \| right \| 0.25
  - Skill 5, second direction with 3 across \| wrong \| 9.6, forgot to divide by 3
  - Skill 5, find s, last one \| right \| 2
  - Skill 6, push across p \| right \| (m-bq)/a, after typing it without brackets first, which was not counted as wrong
  - Skill 6, movement down D \| right \| cp+dq
  - Skill 6, square of total size Q \| wrong \| a^2+c^2+b^2, squared before adding
  - Skill 6, movement across A \| right \| 2a+b
  - Skill 6, blade wind squared Q \| right \| u^2+v^2
  - Skill 6, write b using g and a \| right \| g-a
  - Skill 6, square of total size again \| right \| (a+c)^2+b^2, but it did not count
  - Skill 6, top part T \| right \| a-b
  - Do step 1, factor across \| right \| 8
  - Do step 2, factor down \| right \| 5
  - Do step 3, search for s \| right \| s = 0.5, factors 7 and 7
  - Do step 4, second factor \| right \| 2
  - Do step 5, angle \| right \| 27 degrees
  - Do, softest angle on the model \| right \| 27 degrees
  - Do, why the arrows line up \| right \| the two factors are equal there
- Stuck points:
  - Practise skill 2, rain angle \| Did not know which speed goes on top of the tangent; the wrong-answer message said to swap the numbers, and that fixed it
  - Practise skill 5, first search for s \| Did not know which s to try next and guessed 0.5; the message gave both factors and said use less push down, I opened hint 1, then tried 0.25

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 8 | 9 | complete | 1 | $3.27 | `8d020f946579` |
| P2 | 8 | 8 | 7 | 6 | 9 | complete | 1 | $3.30 | `52d3e5d67b28` |
| P4 | 8 | 6 | 7 | 6 | 7 | complete | 1 | $2.17 | `b6ce7c0c7f7e` |
| P5 | 7 | 8 | 7 | 7 | 8 | complete | 1 | $2.45 | `99116ae719e1` |
| P6 | 8 | 8 | 7 | 7 | 9 | complete | 1 | $2.40 | `b6191e000c4d` |
| P3 | 9 | 6 | 8 | 7 | 9 | complete | 1 | $2.51 | `907883d0f853` |
| P10 | 8 | 6 | 6 | 5 | 6 | complete | 1 | $1.93 | `ffe4abbbf810` |
| novice | 8 | 8 | 7 | 7 | 9 | complete | 1 | $3.70 | `dc4def94d0f2` |
