# s1 persona panel

Written by `node tools/panel.mjs --unit s1` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `44e5650192d4` · cost this run: $25.14
- Panel: P1 P2 P4 P5 P6 P3 P9, and the learning gate (novice: P1, cold)
- Page: built, modules/09-structures-and-rotordynamics/units/s1.html (332530df1487)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | Blocker | P9 | Watch step 11 and Practise s1.ring | Feedback on N × F ÷ 2 says "Most of it points across and cancels", which is false: 64% (2/π) of half the blades' summed pull survives and only about 36% cancels, then two faces share the rest | Say "About a third of it points across and cancels, and two cut faces share the rest: ÷ 2π" in lesson.js and in all three places in skills.js |
| 2 | High | P2 | Watch step 11 and Practise skill 4 (ring) | The page writes N × F ÷ 2π, but typing 20×740÷2π into the site's own calculator gives 23,248 instead of 2,355, and the resulting wrong answer gets only a generic "Check this step's calculation" or "Check your working on the scratch pad" | Write ÷ (2π) everywhere and add a trap for the value multiplied by π instead of divided, with the message "Put 2π in brackets" |
| 3 | High | P4 | Watch step 11 and Practise s1.ring | Entering N × F ÷ 2 returns "Most of it points across and cancels: ÷ 2π", which is false: 2/π (64 %) of the half ring's pull survives, only 36 % cancels, and the rest of the drop comes from two faces sharing it | Say "About a third of it points across and cancels, and two cut faces share the rest: ÷ 2π" in every copy of this message, including the whole-stress type and the brief |
| 4 | High | P4 | Watch steps 5, 10 and 13 | ESN 011's carbon blade carries 205 MPa on 40 cm² while a straight carbon bar of the same length and speed carries 107 MPa; 12 kg implies an average section of about 76 cm², nearly twice the root, and its centre of mass is at mid-span, yet step 13 says "Their tips are thin"; at twice the pull it reaches 409 MPa, over the Do's 400 limit | Give the blade a root area that fits 12 kg and a tapered shape so its stress is below the straight bar's, and change module 00's 40 cm² to match, or explain the difference openly |
| 5 | High | P4 | Unit page "More about these ideas" and Watch step 9 | The page says the NASA report "does not say how it gets thinner" and infers a tip of about 30 % of the root, but Table I of CR-159594 gives root and tip chord and thickness (chord × thickness ratio about 66 %, for which the unit's formula gives about 342 MPa, not 254), and the blade is a CF6 blade with a midspan shroud that the unit never mentions | Remove the 30 % check and the false statement, quote the Table I sizes, and say the blade has a midspan shroud so it is not a plain even taper |
| 6 | High | P6 | Practise, missions s1.pull, s1.root, s1.speed, s1.ring | The page promises worked, then guided, then on your own, but all three right answers came as Worked, Guided, Guided, even with every ring answer right first time; the page then claims "You can find the pull of anything that spins" with no independent problem done | Make the third problem of each mission On your own with no step labels, or add a fourth, and only then show the "You can" claim |
| 7 | High | P6 | Practise, guided steps in s1.root and s1.speed | Step labels print the idea being tested: "Stress σ = ρ × ω² × L × r" beside an unneeded thickness, and "Speed ratio = √(pull ratio)" for the twice-the-pull problem, so the wrong beliefs can hardly show | Use neutral labels such as "Stress at the root" and "Speed ratio", and keep the formula behind Show how |
| 8 | High | P3 | Unit page, Exam depth | There is no Exam depth part: no integral of ρω²A(r)r dr, no stress at a general radius, AN² only in a collapsed notation table, and the taper formula given without derivation or practice | Add an optional Exam depth part that derives the stress along the blade by integration, then AN² and the linear-taper result, with practice on each |
| 9 | High | P3 | Practise, s1.derive | The skill is called Derive but mostly rearranges given formulas; the straight-blade item even shows F = d × A × L × r × ω² as its start, and T = N × F ÷ 2π and ρv² are never derived by the learner | Add items that build the half-ring force balance and ρv² from a small element, and stop giving the substituted line, or rename the skill |
| 10 | High | P9 | Watch steps 4, 5, 10 and 13 | ESN 011's blade is said to have thin tips, but its centre of mass (0.92 m) is at mid-span, its 12 kg implies a mean section of about 76 cm² against a 40 cm² root, and it carries 205 MPa while the straight carbon bar carries 107 MPa | Make mass, centre of mass and root area consistent with a tapered blade, or say that its chord widens outwards so its mass is not tapered and explain 205 against 107 |
| 11 | Medium | P1 | Review, questions 1 and 2 | Right after the opening asks how hard a blade pulls, the learner gets a cold formula question from another unit, a wrong answer gets only "Check your working", and the part ends on "Right on the first try: 0 of 2" | Send "Let's go" to Watch and offer Review as an optional warm-up, add mistake-specific feedback, and end on an encouraging line instead of 0 of 2 |
| 12 | Medium | P1 | Watch step 5, stress | 818 kN over 40 cm² becomes 205 MPa in one spoken sentence, with no conversion shown and no number for the learner to work out before Practise | Show 818,000 N ÷ 4,000 mm² = 205 MPa on the picture, or ask the learner to compute it |
| 13 | Medium | P1 | Watch step 6, derive the stress formula | Density, area, length, stress and an algebra substitution arrive together, plus "Type d for the density ρ", which overloads someone long out of school | Split it: first show m = ρ × A × L placed into the stress formula, then ask only what cancels, and accept ρ from a key |
| 14 | Medium | P1 | Watch steps 5, 10 and 13 | ESN 011's own carbon blade carries 205 MPa, but a straight carbon blade of the same length carries 107 MPa, although the lesson says thin tips lower the stress, and nothing explains the difference | Explain in one line why the real blade's root carries more than the straight bar, or make the assumed root area and mass consistent |
| 15 | Medium | P1 | Do, end card | It says "You used the whole unit in one design", but the ring's force, which is part of the exit task, is never used in the Do task | Add a short hand step for the ring's force with the slimmed blade, or correct the sentence |
| 16 | Medium | P1 | Unit page after finishing all seven missions | The page shows "0 of 5 skills mastered" and "4 of 18 problem types done", the main button asks for more practice, and no done-for-today button or return date was seen | Lead with what was achieved, add "Done for today", and name one small task and a day to come back |
| 17 | Medium | P2 | Watch step 6 and Practise skill 5 (formula boxes) | Typing w2 for ω², as in F/(rw2) or dw2Lr, counts as a miss with "Check it line by line on the scratch pad" although the algebra is right | Detect a letter followed by 2 and ask "Did you mean w^2?" without counting it as wrong |
| 18 | Medium | P2 | Practise and finished unit page | After all five missions and 15 right answers the page says "0 of 5 skills mastered · 3 of 18 problem types done" and Practise stays unticked, while each mission was one worked and two guided problems and its banner claims "You can find the pull of anything that spins" | Make the third problem of each mission on your own, tick Practise when the missions are done, and show mastery as a separate extra |
| 19 | Medium | P2 | Do, end card | It says "You used the whole unit in one design", but the ring's force, which is part of the exit task, and a change of speed are never asked | Add one graded step for the ring's force with the slimmed blades, or change the sentence |
| 20 | Medium | P4 | Do brief and Watch step 7 | The 1995 rule is twice the maximum load within approved operating limits, but the Do applies twice the take-off pull at 2,600 rpm without saying whether take-off is the highest permitted speed | State that this task takes take-off speed as the highest allowed speed, or give a redline speed and use it |
| 21 | Medium | P5 | Do, hand-offs after a right answer (step 2, first proof step, end link) | At 200% zoom (640x400) focus moves to a control below the visible area (y=407, 447 and 622 in a 400 px window), so no focus ring is seen and the task seems to have stopped | After each right answer scroll until the newly focused control is fully visible, even if the Right message moves up |
| 22 | Medium | P5 | Do, hand and proof steps | Focus jumps to the answer box, whose aria-describedby holds only the feedback line, so a screen reader skips the given values (density, omega, L, r, mass) | Add the ids of the givens list and the step heading to the box's aria-describedby, as Practise does with its question |
| 23 | Medium | P5 | Unit page picture (turning fan, finished test rig) | The animations loop for ever and the page has no pause control; only the system reduced-motion setting stops them | Add a visible keyboard-reachable pause button for the picture, or stop the motion after 5 seconds |
| 24 | Medium | P6 | Do, slider and prediction | After finding share 0.673 the natural prediction is a 67 % tip, which gives 478.5 MPa; the reply is only "slim the tip more" and "You predicted 67 %", and the 0.673 is never used again | Add a reply for answers near 67 %: the metal near the root stays, so the stress falls more slowly than the tip area; show 0.673 as the target beside the slider |
| 25 | Medium | P6 | Do, coverage of the exit task | The exit task includes the ring's force, but the Do never asks for it and still ends "You used the whole unit in one design" | Add one graded step: the force on each cut face of the ring with the slimmed blades against the straight ones |
| 26 | Medium | P6 | Watch step 11, the ring | The narration and formula give N × F ÷ 2π before the learner answers, so it is substitution; the belief that half the blades' pull counts is never asked first, and the reason for 2π is only in Explain again | Ask first whether the two faces together hold half of all the pulls, less or more, then show the sideways parts cancelling and why 2π appears |
| 27 | Medium | P6 | Watch step 12, the ring's own stress | σ = ρ × v² is stated with no reason, so learners can only memorise it, and the "No half here" reply has nothing to refer back to | Add one or two sentences in Explain again that get ρ × v² from the ring's own mass and the same half-ring cut |
| 28 | Medium | P3 | Practise, all number skills | Most problems are one to three steps with one answer, and guided labels such as "Speed ratio = √(pull ratio)" give the method away; the four-step ring problem came only after the mission was finished | Add one multi-part problem without step labels, from blade data to root stress, ring stress and highest speed |
| 29 | Medium | P3 | Do, Prove it steps | "Now prove it without the model's own sum" hands over the model's own mass 18.89 kg and centre of mass 0.8525 m, so the proof is partly circular and the 44 % comes only from the slider | Let the learner find the mass and centre of mass of the tapered blade, or solve for the tip share from the formula, at least as an optional step |
| 30 | Medium | P9 | Watch step 8 and Do explanation | Thin tips are explained by stress only and their cost by bending and manufacture only; the supersonic tip (about 384 m/s, relative Mach about 1.3) that needs thin sections to limit shock losses is never mentioned | Add one or two sentences: the tip meets the air faster than sound, so thin sections also cut shock losses, while flutter and bird strike limit how thin it can be |
| 31 | Medium | P9 | Watch step 13 closing line | "A thicker blade alone does not help" drops the condition of even thickening; thickening only the root does help, because that is taper | Say "Making the whole blade thicker does not help" |
| 32 | Medium | novice | Do, whole task | The exit task includes the ring's force by hand, but no Do step asks for it, and the end text says "You used the whole unit in one design" | Add one ring-force step using the slimmed blade's 1,194 kN, or correct the end text and the exit task |
| 33 | Medium | novice | Watch step 11 | The main narration states "divided by two pi" with no reason; the reason is only behind "Explain again, slower", so I copied the rule without understanding it | Put a one-sentence reason or a short picture for 2π in the main step |
| 34 | Medium | novice | Watch step 12 | Answering 40234 (1,000 times too big, Pa to MPa slip) gives only "Check your working on the scratch pad" | Add specific feedback: 1 MPa is 1,000,000 Pa, so divide by 1,000,000 |
| 35 | Medium | novice | Practise skill 4, worked example | Typing 13,600 ÷ 2 × π (21363) gives only "Check this step's calculation" | Detect this slip and say to put 2π in brackets |
| 36 | Low | P1 | Practise, skill 2 mission | The mission never asks for pull and then stress from a mass and a root area together, yet the proof in the Do task needs exactly that chain | Put the slimmer-blade problem type into the three-question mission |
| 37 | Low | P1 | Practise, skill 5 | The formulas use d and s where Watch taught ρ and σ, so the learner has to translate symbols while doing algebra | Show ρ and σ in the text and on the keys, and accept d and s as typed shortcuts |
| 38 | Low | P1 | Do, live model answer | Answering 67 % after finding a share of 0.673 gets only "slim the tip more", so the mix-up between share of stress and share of tip area is not explained | Add a message for 67 %: that is the share of the stress that may stay, not the share of the tip's area |
| 39 | Low | P2 | Do, hand step 2 | The share 0.673 is worked out and then never used in the model or the proof | Show the share beside the slider as the target, or drop the step |
| 40 | Low | P2 | Review question 2 against Watch step 6 and Practise skill 5 | Review tells the learner to type rho for ρ, later parts say to type d, and rho is then refused with a free reminder | Accept both rho and d in every formula box |
| 41 | Low | P2 | Practise, guided problems | A correct final answer typed first is recognised, but every step box must still be filled in | Offer to skip the remaining steps once the final answer is right |
| 42 | Low | P2 | Watch, captions on a phone | With the voice off only three caption lines show and they stop mid-sentence, so a learner who skips text misses the rest unless they tap the arrow | Show the full caption when the voice is off, or end the preview at a full sentence |
| 43 | Low | P4 | Practise s1.pull sense check | "The pull is thousands of times the part's own weight" also follows the washing-machine towel, where it is only about 200 to 600 times | Use a separate sense line for the washing machine, such as "hundreds of times" |
| 44 | Low | P4 | Watch recap | "Three things help the root" lists slimmer tip, lighter material and lower speed but omits a shorter blade or smaller radius, although L and r are in the formula just derived | Add that a shorter blade closer to the axis also helps, but the fan needs its size to move air |
| 45 | Low | P5 | Practise, Calculator | At 200% zoom the open calculator fills the screen and hides the question, and the given values come after about 30 keys in the Tab order | Put the given values first in the panel, right under the expression box |
| 46 | Low | P5 | Practise, after a right answer | The Sense check text is skipped because focus moves past it to Next problem and it is not in the live feedback | Add the sense check to the live message or to the description of the Next problem button |
| 47 | Low | P5 | Watch step 3, omega | Typing the given 2600 rpm as the answer gets only the generic reply Check your working on the scratch pad | Add a trap for the rpm value: That is still in rpm, divide by 60 and multiply by 2π |
| 48 | Low | P6 | Do, Prove it steps | "Now prove it without the model's own sum" uses the mass and centre of mass that the model supplies, so it checks consistency and does not prove the model | Say "Check the model's stress by hand from its mass and centre of mass", or let the learner find the mass from the average area |
| 49 | Low | P6 | Watch step 5, stress | 205 MPa is stated and never worked out by the learner, so the kN and cm² to MPa conversion is first met in Practise | Ask for the 205 MPa as a short number question before the thickness question, or show the conversion on screen |
| 50 | Low | P3 | Watch, step 7 | "Remember the rule from 1995?" refers to something I had not seen when moving with the step arrows without pressing Play; the opening may cover it | Restate the rule in one full sentence at step 7 without "Remember" |
| 51 | Low | P3 | Practise, s1.pull worked example | Typing the pull in newtons instead of kN got only "Check this step's calculation", although the same slip has its own message elsewhere | Use the problem's own slip messages on the last step of worked examples too |
| 52 | Low | P9 | Unit page and Watch steps 1 and 13, fan picture | The 18-blade fan is drawn with wide gaps, nearly constant chord and no visible twist, so it does not look like a modern wide-chord fan | Widen the blades towards the tip so the front view is nearly closed, and hint at the twist from hub to tip |
| 53 | Low | novice | Watch step 5 | The intro line "find out why a thicker blade does not help" stays visible beside the question and gives away the answer | Reword or hide the intro line until step 5 is answered |
| 54 | Low | novice | Unit page and tabs after finishing | With all five missions and the Do task done, Practise has no tick and reads "0 of 5 skills mastered" | Show "5 of 5 missions finished" with a tick first, and mastery as a separate extra |
| 55 | Low | novice | Do, share step | "What share of the straight blade's stress may be left?" was hard to read, and I compared the limit with the take-off stress | Ask first for the straight blade's stress at twice the pull, then for the share |
| 56 | Low | novice | Watch step 12 | "blades 117" appears in the picture before the 200 cm² ring section behind it is mentioned | Show 2,345 kN ÷ 200 cm² = 117 MPa beside the bar |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, tip speed \| wrong \| 26900 m/s, forgot to divide by 60
  - Review 2, turn a formula round \| right \| p/(rho*R), after a free reminder about brackets
  - Watch step 1, guess the pull \| wrong \| 800 kg
  - Watch step 3, omega \| right \| 272 rad/s
  - Watch step 4, pull \| wrong \| 818600, in newtons and not kN
  - Watch step 5, thicker blade \| right \| It stays the same, helped by the intro line
  - Watch step 6, stress formula \| right \| d*L*r*w^2, after opening one hint
  - Watch step 7, twice the pull \| wrong \| 2 times as fast
  - Watch step 8, where to take metal away \| right \| At the tip
  - Watch step 10, carbon fibre \| right \| 107 MPa
  - Watch step 11, force on each face \| right \| 2345 kN
  - Watch step 12, ring's own stress \| wrong \| 40234, divided by 1,000 only
  - Practise skill 1, problem 1 \| right \| 1174 kN
  - Practise skill 1, problem 2 \| right \| 256.6 rad/s and 396 kN
  - Practise skill 1, problem 3 \| right \| 286.9 rad/s, 764.2 kN and 77.9 t
  - Practise skill 2, problem 1 \| right \| 140 MPa
  - Practise skill 2, problem 2 \| right \| 346.6 rad/s and 260.3 MPa
  - Practise skill 2, problem 3 \| right \| 2.769 and 174 MPa
  - Practise skill 3, problem 1 \| right \| 434 kN
  - Practise skill 3, problem 2 \| right \| 1.304 and 3220 rpm
  - Practise skill 3, problem 3 \| wrong \| 1.711 right, then 4690 rpm, forgot the square root
  - Practise skill 4, problem 1 \| wrong \| 21363 kN, divided by 2 and multiplied by π
  - Practise skill 4, problem 2 \| right \| 2106 kN and 160 MPa
  - Practise skill 4, problem 3 \| right \| 253.4 rad/s, 103.9 m/s and 84.7 MPa
  - Practise skill 5, problem 1 \| right \| F/(r*w^2)
  - Practise skill 5, problem 2 \| right \| d*L*r*w^2
  - Practise skill 5, problem 3 \| wrong \| s/(d*L*r), forgot the square root
  - Do, prediction \| wrong \| 50 % (the answer is 44 %)
  - Do, straight blade stress \| right \| 297 MPa
  - Do, share that may be left \| wrong \| 0.743, take-off stress divided by the limit
  - Do, largest tip area \| right \| 44 %, found with the slider
  - Do, prove the pull \| right \| 1194 kN
  - Do, prove the stress \| wrong \| 199 MPa, forgot twice the pull
  - Do, why a slimmer tip helps \| right \| It takes away mass where each kilogram pulls hardest
- Stuck points:
  - Watch step 6 \| Did not know how to start removing m and A; hint 1 (put ρ × A × L in the place of m) got me going
  - Watch step 12 \| Vague feedback after 40234; worked out alone that Pa to MPa is a million
  - Practise skill 4, problem 1 \| Vague feedback after 21363; redid the sum with 2π in brackets
  - Do, share step \| Unsure what the question compared; the feedback "First the straight blade's stress at twice the pull" got me to 0.673

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 8 | 8 | 8 | 7 | 7 | complete | 1 | $3.01 | `fff9a5000c76` |
| P2 | 8 | 8 | 7 | 6 | 8 | complete | 1 | $3.52 | `ea16b2ab63aa` |
| P4 | 9 | 7 | 8 | 7 | 6 | complete | 1 | $4.37 | `b66991f05a57` |
| P5 | 9 | 8 | 8 | 8 | 9 | complete | 1 | $3.74 | `7bce88660948` |
| P6 | 8 | 7 | 8 | 7 | 8 | complete | 1 | $2.56 | `42d9b0997bd9` |
| P3 | 9 | 5 | 7 | 6 | 8 | complete | 1 | $2.39 | `4a3a47d20f45` |
| P9 | 9 | 7 | 8 | 7 | 6 | complete | 1 | $2.73 | `a7374ab68e97` |
| novice | 8 | 8 | 9 | 8 | 9 | complete | 1 | $2.82 | `c72aa35bc1dc` |
