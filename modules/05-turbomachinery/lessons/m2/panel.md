# m2 persona panel

Written by `node tools/panel.mjs --unit m2` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-22 · model: sonnet · prompt hash: `0817cd434a74` · cost this run: $9.54
- Panel: P1 P2 P4 P5 P6 P3 P7, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m2.html (3f48d57cfa40)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch pictures, steps 4, 11 and 13 | Vector arrows render with no heads, so swirl, U and flow have no direction and the chart's efficiency arrow is an unexplained vertical bar (w-arrows.png, s13b.png); the first marker#m2ah is inside the hidden #u-fig | Give each figure a unique marker id or keep the shared marker in an SVG that is never display:none, then check every picture for heads |
| 2 | High | P2 | Practise, phone layout, guided problems | The pinned answer box shows only "kJ/kg Check" with no step label, while the unrelated fan and turbine hook picture fills the top half of 390x844 and leaves little room for the question (25-size.png, 26-handle.png) | Pin the step label with its input and collapse or shrink the hook picture during Review and Practise on phones |
| 3 | High | P4 | Watch, velocity triangles and other arrow pictures | Entering Watch from the unit page, arrowheads do not render, so vectors have no direction (w2-via-unit.png against w2-fresh.png); id m2ah is defined several times and the first copy sits in a hidden SVG | Give each SVG a unique marker id or define one marker that is never hidden |
| 4 | High | P5 | Do, radius slider | With keyboard focus on the slider, the visible summary under the chart stays stale: it read 410 mm, efficiency 90.6 percent, enough, while the slider was at 371 mm and failing. It skips the update while the slider is focused. | Always update the visible summary; debounce or suppress only the screen-reader announcement, using a separate hidden live region. |
| 5 | High | P6 | Practise, skill 4 flow angles (also the vane variants) | The question prints the needed relation even on your own, e.g. "tan β1 = (ψ/2 − R)/φ and tan β2 = (ψ/2 + R)/φ" or "swirl over U is 1 − R + ψ/2", so the learner never produces the angle step of the exit task | Keep the formulas in the worked and guided items only; on your own, ask the learner to pick or type them from a velocity triangle |
| 6 | High | P6 | Do, design task | The prediction text gives the whole recipe, the live readout shows pass or fail, and the feedback says "Come down 1 mm at a time until the efficiency fails", so the task is passed by sliding; φ, R and blade angles are never found by hand as the exit task requires | Before the final check, ask for U, ψ, φ, R and the rotor angles of the chosen design by hand, and replace the 1 mm advice with a prompt to solve ψ = Δh0/U² for r |
| 7 | High | P3 | Unit depth, no Exam depth section | I found no h-s diagram, stage pressure or temperature ratio, efficiency calculation or compressor loading limit (de Haller, diffusion factor), all of which I expect to revise alongside Dixon and Hall ch. 4 and 5 | Add an Exam depth section with the turbine and compressor h-s diagrams, total-to-total and total-to-static efficiency, and compressor loading limits |
| 8 | High | P3 | Watch step 8 and Practise formula skill | The reaction formula is only asserted ("Then R is 1 minus the average swirl") and the formula problems start from it, so I could not derive it in an exam | Derive R from the static enthalpy rise in rotor and stage (relative total enthalpy, repeating stage), in Watch or as a guided derivation |
| 9 | High | P3 | Practise and exit task | Problems test one formula at a time and the angle questions print the formulas in the question, so the exit chain (rpm, radius, work, Cx to phi, psi, R, angles, stage count) is never practised by hand | Add a multi-part exam-style problem with no formulas given, for both a compressor and a turbine |
| 10 | Medium | P1 | Do, prediction and check | The page says a stage reaches 90 % up to a loading of about 1.7, which gives 382 mm by hand, but 382 mm shows 89.9 % too low and the pass starts at 383 mm | Quote the limit precisely enough that the hand calculation lands on a passing radius, or accept 382 mm and say why they differ |
| 11 | Medium | P1 | Do, returning to the task | After a correct stage count and radius, leaving before the why question and reopening showed an empty prediction form, so the work looked lost | Save the prediction and the passed radius and resume at the why question |
| 12 | Medium | P1 | Watch steps 8 and 11, reaction and angle formulas | The reaction formula and tan β1 = (R + ψ/2)/φ are stated without showing where they come from, which leaves a learner who wants real understanding memorising them | Add one short picture step for each that builds the formula from the velocity triangle |
| 13 | Medium | P1 | Watch step 11, flow angles | One step brings in tan β, R + ψ/2, two blade shapes, 8 and 104 degrees, and a long further explanation, which is too much at once | Split into two steps: the fan triangle first, then the turbine compared with it |
| 14 | Medium | P1 | Practise, overall pacing | 6 skills needing three clean answers each are listed as 35 to 50 min, and after several skill 1 problems there was still only one of three dots, with no nearer stopping point to feel finished | Show a small per-skill finish line with an estimate, such as one skill in about 6 min, and suggest a natural stop after it |
| 15 | Medium | P2 | Practise, m2.phi, rpm not converted | Typing 0.0932 (N times r without 2π/60) gets "10 times too small: check the decimal point", but the factor is 9.55 and the cause is rpm | Add a trap for rpm used as rad/s that says to multiply by 2π and divide by 60 |
| 16 | Medium | P2 | Watch, derive ψ formula ask | "vt2-vt1/u" is rejected with "Unknown symbol vt₂" although the help lists Vt1 Vt2 U, while "(v2-v1)/u" is accepted | Accept these symbols in any letter case |
| 17 | Medium | P2 | Do, place the turbine on the chart | The task is solved by guessing and nudging the slider until efficiency fails, and the feedback says to come down 1 mm at a time, so no hand calculation of φ, ψ or angles is needed | Ask for a hand-calculated U and radius before unlocking the slider, or ask for φ, ψ, R and the angles of the final design |
| 18 | Medium | P4 | Do, design task answer | The accepted design (2 stages, 383 mm) has R = 0.16 at mean radius, so hub reaction is about zero or negative, and it is praised with no caveat | Say that mean-radius R must stay well above zero because it is lower at the hub, or add a minimum R limit |
| 19 | Medium | P4 | Do and exit task, two limits | The 480 m/s limit never affects the answer, since the smallest passing radius runs at 421 m/s; only the efficiency limit is active | Change the numbers or the objective so the speed limit binds, or say that it only closes the upper end of the window |
| 20 | Medium | P4 | Watch step 13 and the Do chart | Soderberg lines are nearly flat in phi and miss the measured fall in efficiency at high phi, yet the text says Smith's chart shows the same trend and names only loading; a learner will think phi hardly matters | State that the correlation misses the phi optimum of the measured chart |
| 21 | Medium | P4 | Do, one stage | "One stage never passes" comes from forcing zero exit swirl; single-stage HP turbines exist and leave counter-swirl to keep reaction positive | Add one sentence saying so where 1 stage fails |
| 22 | Medium | P5 | Review and Practise at 200% zoom | Half the width keeps the unrelated 7-times hook picture, and on the first worked example the question shows as one cut line above a pinned answer box with no visible label or unit. | At narrow or zoomed sizes drop or shrink the decorative picture, start each card scrolled to the question, and keep the input label in the pinned bar. |
| 23 | Medium | P5 | Watch captions at 200% zoom | The caption box shows about 3 lines of up to 8, cut mid-word. It is a scroll area with no accessible name that sits before the part tabs in Tab order, far from the Next button. | Let the caption grow or give it more height, give it a name, and place it in the Tab order next to the player controls. |
| 24 | Medium | P5 | Practise and Review headings | Only the part title is a heading; skill names and questions are plain paragraphs, so heading navigation cannot reach the current task. | Make the skill name and each question card title h3 headings. |
| 25 | Medium | P6 | Watch, step 10 reaction question | The stem says "so R = 1 − ψ/2 again" and gives ψ, straight after the same sum was narrated for the fan, so it is pure substitution | Give only "no swirl out" and ask the learner to type R in terms of ψ first, then the number |
| 26 | Medium | P6 | Practise, skills 3 and 4, outcome on what R means for pressure | I saw and read only number questions on R; none in the generators asks which row the pressure changes in or why a turbine tolerates high loading, so the key compressor and turbine misconception is never tested | Add a choice or explain item on rising against falling pressure and on what R = 0 or R = 0.86 means for each row |
| 27 | Medium | P6 | Practise, all skills seen | The left pane keeps the fan tip and turbine hook picture beside angle, swirl and reaction problems, with no velocity triangle to reason from | Show a triangle or stage sketch for the current problem, with swirl directions and angles marked |
| 28 | Medium | P6 | Watch, step 11 flow angles picture | The only formula on screen is tan β1 = (R + ψ/2)/φ, the compressor one, beside a turbine blade where the rotor relations differ; the turbine form is only in the longer text | Label the formula "compressor rotor" and show the turbine pair beside the turbine blade |
| 29 | Medium | P6 | Practise, skill 6 derive | The outcome promises deriving the loading from Euler's equation, but no item in the skill does that, and the only Euler derivation is a one-line substitution in Watch; the guided "Start from" line also does nearly all the work | Add a derive item starting from Euler and the velocity triangle, and give a less complete first line in guided items |
| 30 | Medium | P3 | Practise, Flow angles skill | Numeric angle problems only go from phi, psi and R to angles; the common exam direction (blade or flow angles to psi, R and work) appears only as symbol rearrangement | Add numeric problems that start from the angles and Cx and ask for work, psi and R |
| 31 | Medium | P3 | Watch step 13 and Do chart | Efficiency lines are said to come from Soderberg's correlation, but the loss formula, its simplifications and the total-to-total definition are not shown on the page (only in a calc.js comment), so I cannot reproduce a point | Show the loss coefficient formula and one worked efficiency for the ESN 011 stage, and say total-to-total |
| 32 | Medium | P3 | Watch step 11 picture | The heading tan beta1 = (R + psi/2)/phi sits above both the fan and the turbine blade, but the turbine rotor uses (psi/2 - R)/phi, so I would copy the compressor formula onto a turbine (w11.png) | Show both formulas, each over its own blade |
| 33 | Medium | P3 | Watch step 13 and Do Smith chart | The chart spans only phi 0.4 to 0.7 with nearly flat lines, so it does not look like a textbook Smith chart, and the LP turbine practice values (phi 0.8 to 1.1) fall off it | Widen to about phi 0.4 to 1.2 and say why these computed lines differ from Smith's measured ones |
| 34 | Medium | P7 | Do intro, Watch step 15 "more", Practise hints (skills 1 and 5) | "Turn ψ = Δh₀/U² round" is a British idiom for "rearrange"; skill 5 also uses "round 5.4 up" with a different meaning, so a non-native reader has to reread | Write "Rearrange ψ = Δh₀/U² to get U" everywhere |
| 35 | Medium | P7 | Watch steps 9 and 15, spoken form | The player's text-to-speech conversion gives "psiU²" (step 15) and "V theta 2 /U" (step 9), so the voice would read symbols unclearly or drop "times" and "over" | Write "ψ × U²" in the text and convert a slash after a space or bracket to "over" |
| 36 | Medium | P7 | Watch step 8, reaction | "the rotor's share of the stage's pressure change, measured as static enthalpy" leaves unclear whether R is a share of pressure or of enthalpy | Say "R is the rotor's share of the change in static enthalpy. The pressure changes in the same direction." |
| 37 | Medium | novice | Do task | The task asks only for stage count and radius; φ, ψ and R are shown live and no blade angle is asked, so most of the exit task (find φ, ψ, R by hand, then angles) is never tested | Add a by-hand step for φ, ψ, R and the two rotor angles at the chosen design before passing |
| 38 | Medium | novice | Practise, skills 1 and 4 | The left canvas stays on the opening fan/turbine hook picture, so angle and swirl questions have no velocity triangle and become formula plugging (30-angles.png) | Draw the triangle or blade row for the current problem |
| 39 | Medium | novice | Practise guided problems, 1280x800 | The active answer box sits in a pinned bar with no label, between step 1 and step 2, so it is unclear which step it belongs to (30-angles.png) | Keep the input inside its step or label the pinned bar with the step name |
| 40 | Medium | novice | Watch step 11 | tan β₁ = (R + ψ/2)/φ appears with no spoken derivation, together with two blades, 8° and 104°; too much at once and it has to be taken on trust | Split into two steps and build the R + ψ/2 side of the triangle from R and ψ |
| 41 | Low | P1 | Review question 1 | The review uses Vθ2 and Vθ3 for the turbine rotor, while this unit uses 1 and 2 and explains the difference only at Watch step 8 | Add one short note under the review question that this unit later calls these stations 1 and 2 |
| 42 | Low | P1 | Unit page, Watch card | The card says 4 min but the Watch itself says about 10 min with the questions | Show about 10 min on the card |
| 43 | Low | P2 | Practise overall | Six skills each needing three clean answers plus guided rounds (35 to 50 min) is long for an impatient learner, who is likely to stop after two skills | Offer a short route or show a clear stopping point after each skill |
| 44 | Low | P2 | Watch, captions on phone | The caption box cuts the narration to about three lines, so a muted learner who does not scroll misses the end of a step | Let the caption box grow or show that there is more text more clearly |
| 45 | Low | P4 | Symbols list and turbocharger problem in skill 2 | "psi is also the change in swirl divided by U" holds only when U is the same at inlet and exit, not for the radial wheel used in practice | Limit that statement to axial stages at constant radius |
| 46 | Low | P4 | Skill 3, impulse wheel in a rocket turbopump | The stem assumes a repeating stage whose exit counter-swirl equals its inlet, which is not physical for a turbopump turbine fed from a manifold | Drop the repeating-stage sentence here and state constant axial speed |
| 47 | Low | P4 | Watch step 8 narration | "The rotor's share of the stage's pressure change, measured as static enthalpy" mixes two shares that are not equal | Say the rotor's share of the change in static enthalpy, then that pressure follows it |
| 48 | Low | P5 | Unit page, Review, Practise picture | Infinite flow and spin animations have no pause control; they stop only with the reduced-motion system setting. | Add a pause control or stop the animation after a few seconds. |
| 49 | Low | P6 | Practise, progress line | "Types of problem done: 3 of 3" shows while "Clean on your own" is still empty, which reads against the rule that each type must be done clean once | Rename to "Types seen" or count only clean types |
| 50 | Low | P6 | Watch step 13 and Do chart | The lowest contour has no label and the 92 % label sits close to its line with a heavy outline, so the chart is harder to read | Label every contour on its own line |
| 51 | Low | P3 | Watch step 13 picture | A vertical white line between psi 2 and 3 has no arrowhead or label and reads as a glitch (w13.png) | Draw it as a labelled arrow or remove it |
| 52 | Low | P3 | Do, prediction feedback | The stated "about 1.7" leads to 382 mm, which fails at 89.9 percent (the minimum is 383 mm), and the feedback says only that the prediction was very close | Say in the feedback that 1.7 is rounded and why the minimum is 383 mm |
| 53 | Low | P7 | Watch step 13 | "Our stage lands just inside the 90 percent line" uses "lands" and "inside" for a point below a line | Say "Our stage is just below the 90 percent line, so its efficiency is a little above 90 percent" |
| 54 | Low | P7 | Do result text and skill 2 turbocharger note | Figurative wording ("your window", "paid for with 15 % more disc stress", "fling the air outwards") slows a non-native reader | Use "the allowed range", "but with 15 % more disc stress" and "push the air outwards" |
| 55 | Low | P7 | Do, prediction step | The intro's "about 1.7" leads to 382 mm, which the model then shows as 89.9 %, too low, while the pass value is 383 mm | State the limit as "about 1.69" or say the estimate may be 1 mm short |
| 56 | Low | novice | Watch steps 8 and 10 | "Static enthalpy" is used in the narration without a plain meaning; it is only in "Explain again" and the symbols list | Say "the heat energy that sets the pressure" the first time |
| 57 | Low | novice | Watch step 13 | The "more loading costs efficiency" mark is a bare vertical line with no arrowhead or label, still so after 10 s unplayed (20-w13b.png) | Add an arrowhead and a short label |
| 58 | Low | novice | Watch step 15 | A third curve labelled "more stages" on a loading versus radius sketch is hard to read; it is unclear what it plots (19-w15.png) | Label it "loading with more stages" |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, work from Euler \| wrong \| 259 (used rpm as rad/s), right after hint
  - Review 2, stator angle \| right \| 38.8
  - Review 3, tip speed \| right \| 520
  - Watch 2, guess the cause of 7 times \| wrong \| the gas is much hotter
  - Watch 4, ψ formula \| wrong \| (Vθ2 − Vθ1)/U², fixed after feedback
  - Watch 5, turbine ψ \| right \| 1.47
  - Watch 10, rotor share \| right \| 26.3 %
  - Watch 14, point moves on chart \| right \| down and to the left
  - Practise 1 worked, fan φ \| right \| 0.409
  - Practise 1 guided, fan φ \| right \| 0.480
  - Practise 1 own, pump φ \| right \| 0.331
  - Practise 1 guided, axial speed \| right \| 123
  - Practise 1 own, compressor φ \| right \| 0.610
  - Practise 1 own, turbine φ \| right \| 0.828
  - Practise 2 worked, fan ψ \| right \| 0.300
  - Practise 2 guided, fan ψ \| right \| 0.330
  - Practise 2 guided, ψ from swirl \| right \| 0.399
  - Practise 2 own, turbine ψ \| right \| 1.44
  - Practise 3 worked, reaction \| right \| 0.580
  - Practise 3 guided, compressor reaction \| right \| 0.690
  - Practise 3 guided, turbine reaction \| right \| 0.406
  - Practise 4 worked, turning \| right \| 15.5
  - Practise 4 guided, compressor turning \| right \| 16.1
  - Practise 4 guided, turbine turning \| right \| 99.5
  - Practise 5 worked, stage count \| right \| 6
  - Practise 5 guided, stage count \| right \| 6
  - Practise 5 guided, blade speed \| right \| 350
  - Practise 6 formula, exit swirl \| right \| Vθ1 − ψU
  - Do prediction \| wrong \| 2 stages, 382 mm (radius 1 mm short)
  - Do final answer \| right \| 2 stages, 383 mm
  - Do, why not a much larger radius \| right \| disc stress rises with U²
- Stuck points:
  - Review 1 \| Did not know Euler's equation or the rpm conversion; got through using the feedback and hint 2
  - Watch 4 \| Did not cancel one U; the feedback line got me through

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 7 | 8 | 6 | 7 | complete | 1 | $1.26 | `c6f110595b43` |
| P2 | 7 | 8 | 6 | 6 | 8 | complete | 1 | $1.25 | `d8d36dfc0b2c` |
| P4 | 8 | 7 | 7 | 7 | 7 | complete | 1 | $1.02 | `e720a7ea2738` |
| P5 | 7 | 8 | 7 | 7 | 7 | complete | 1 | $1.09 | `bbc0c68c5b9b` |
| P6 | 8 | 6 | 7 | 6 | 8 | complete | 1 | $1.27 | `43bd73826971` |
| P3 | 8 | 5 | 7 | 6 | 7 | complete | 1 | $1.00 | `a3335264a68f` |
| P7 | 8 | 8 | 7 | 7 | 9 | complete | 1 | $1.28 | `bef1d3b6d564` |
| novice | 7 | 6 | 7 | 7 | 8 | complete | 1 | $1.36 | `26dc822c4606` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-23 · model: opus · prompt hash: `0817cd434a74` · cost this run: $22.99
- Panel: P1 P2 P4 P5 P6 P3 P7, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m2.html (ab2841bcbc35)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch steps 8 and 11 (chapter 3) | Step 8 packs reaction, static enthalpy, repeating stage, average swirl and impulse stage into 78 words; step 11 has 92 words and five angle formulas with no question; both captions overflow the three-line box and "Explain again, slower" is about 200 words of algebra, so a rusty beginner gets lost and quits here | Split each into two short steps with one idea and one easy question each, and make "Explain again" simpler and shorter with an everyday picture |
| 2 | High | P6 | Do, hand steps 1 and 2 | The exit task is to choose a stage count, but the page gives the loading limit 1.69, states that the speed limit rules out one stage, then says "Let two stages share the work equally", so the learner never makes the decision | Ask the learner for the stage count and the reason after step 1, and show the current guided steps only after a miss |
| 3 | High | novice | Watch step 11 | Five angle formulas, two blade pictures and a long caption share one screen with no question after it; the caption is cut off at "The still vanes meet the", hiding the explanation of the vane formula I then got wrong in skill 4 | Split into fan, turbine and vanes, show each caption whole, and add one quick angle question |
| 4 | Medium | P1 | Review, question 1 | The first action in the unit is the hardest check: a turbocharger with radial blades and a slip factor, which feels like failing before starting | Put the tip-speed question first and use a plain axial fan for the Euler question |
| 5 | Medium | P1 | Review, after question 3 | After three right answers I left for Watch and Review got no tick and later restarted at Check 1 of 3, because only a final "Next problem" press completes it | Mark Review done when the third answer is right and rename the last button "Finish the check" |
| 6 | Medium | P1 | Do, hand step 2 | "Let two stages share the work equally" gives away the stage count that the task later asks the learner to choose | Ask how many stages are needed after step 1, then continue with the learner's answer |
| 7 | Medium | P1 | Practise skill 4, vane angle on your own | A wrong angle of 20 degrees got only "Check your working. Try again.", the vane formula is not repeated in the question, and opening a hint costs the clean answer | Have the first miss name the idea, for example the swirl the vanes give is 1 - R + ψ/2, then divide by φ |
| 8 | Medium | P2 | Practise skill 6, formula entry | Typing √dh/psi for √(Δh₀/ψ) is counted as a miss with only "Check it line by line on the scratch pad", while Watch step 4 forgives missing brackets; the √ key inserts √ with no bracket | Add the unbracketed root as a "not counted as wrong: add the brackets" slip and make the √ key insert √( |
| 9 | Medium | P2 | Practise skill 6 on a phone | At 390x500, imitating an open keyboard, Check is cut in half and the φ, ψ and Vθ keys are off screen below it (kb1.png) | Keep the symbol keys and Check directly above the keyboard, or shorten what stands above the box |
| 10 | Medium | P2 | Practise, all skills | About 41 problems are needed even with no mistakes, and one slip made skill 1 take 8, so 35 to 50 min means about a minute each and an impatient learner quits around skill 3 | Skip the guided problem of a new type after a clean run, or offer a short route and state the number of problems |
| 11 | Medium | P2 | Do, six hand calculations | The chart stays empty through all six sums, even after φ when the text says "That is where your design lies across the chart" (d4.png) | Draw the learner's prediction at once and mark ψ and φ on the chart as each is found |
| 12 | Medium | P2 | Watch, stepping without sound | The caption box shows three lines and hides the rest behind a small arrow, so a learner using the next button misses much of most steps, worst at the reaction step | When not playing, show the full caption or make the next button scroll the caption before it changes step |
| 13 | Medium | P4 | Practise skill 3, impulse wheel (also glossary and Watch step 8) | R = 0 is defined by static enthalpy, but the pressure is then marked as falling "In the nozzle vanes only"; with losses, constant enthalpy in the rotor still means a small pressure fall, and a true equal-pressure impulse rotor has slightly negative R | Ask where the static enthalpy falls, or say "without losses", and add one line separating zero reaction from impulse |
| 14 | Medium | P4 | Review question 1 against Watch, Practise and Do | Review calls the turbine's inlet swirl Vθ₂ and its exit swirl Vθ₃, then the unit uses Vθ₂ for the exit; the warning is only in the glossary, the textbook table and "Explain again" | Use one station numbering for turbine rotors in both units, or show a one-line notice on the page between Review and Watch and at the first turbine formula |
| 15 | Medium | P4 | Do, reaction step and final feedback | The only accepted answer is 383 mm with R = 0.155 at mean radius; the step says only that it is positive, and the warning that this is low and may go negative near the root is in a collapsed section | Put the low-reaction warning in the visible feedback, or add a minimum mean-radius reaction as a third limit |
| 16 | Medium | P5 | Watch, captions at 200% zoom | The caption box shows 3 lines and hides up to 168 px more (step 11; 144 px on the reaction step); it is a scroll area with no accessible name, reached by Tab before the part tabs and far from Next | Let the caption grow to its full text at narrow or zoomed sizes, or name it and place it beside the player controls in the Tab order |
| 17 | Medium | P5 | Practise and Review, headings | Only the part title is a heading; the skill name, the stage (worked, guided) and the question are plain paragraphs, so heading navigation cannot reach the current task | Make the skill name and each question an h3 |
| 18 | Medium | P5 | Do, closing why question | After a wrong choice, focus moves to feedback placed after the choices, and the next Tab leaves the page content; the remaining choices need Shift+Tab | Put the feedback before the choices, or move focus to the next available choice and let the live region speak the feedback |
| 19 | Medium | P5 | Do, live model announcements | The picture caption and a hidden live region both announce the same full result, and the caption region also fires while the slider speaks its own value | Keep one live region for the result and silence it while the slider has focus |
| 20 | Medium | P6 | Practise, skill 4 Flow angles | The full chain from rpm, radius, work and axial speed to the angles is one of five solo variants and counts as the same type as the short guided problem, so I mastered the skill without meeting it | Give the chain its own problem type so mastery requires it once, and add a turbine version |
| 21 | Medium | P6 | Watch step 6 | The picture says "faster: 1.4 ×" but the blade is only 1.17 times as fast; 1.4 is the ratio of U², and this is explained only in "Explain again, slower" | Label the width "U²: 1.4 ×" and say in the main narration that the blade is 1.17 times as fast, squared |
| 22 | Medium | P6 | Watch steps 8 and 11 | The two densest steps, reaction and all the flow angles, have captions that overflow the box and ask the learner for nothing; step 11 shows five formulas at once | Split step 11 into rotor and vanes, and add one short question to each step, such as what R is when the average swirl is half of U |
| 23 | Medium | P6 | Practise, skills 2 and 3, turbine swirl problems | The text tests the sign with "swirl against the rotation", but the given chip already prints Vθ₂ with its minus sign, even on your own, so the sign mistake is not really tested | On your own, show the chip as a size with the words "against the rotation" and let the learner supply the sign |
| 24 | Medium | P3 | Practise, skill 4 Flow angles | The skill was marked mastered without ever showing the full compressor chain (rpm, radius, work, Cx to turning), because a guided problem with the tan beta formulas printed had already ticked off that type (p4mastered.png) | Make the full chain its own problem type that must be done clean on your own before mastery |
| 25 | Medium | P3 | Practise, skill 6 Derive | Every reaction problem starts from the given R formula or a result of it, so the static enthalpy derivation is only read in Exam depth and never practised, though an exam would ask for it | Add a stepwise derivation of R from h0 = h + V²/2 and the repeating stage condition |
| 26 | Medium | P3 | Exam depth, optional skills | The full exam question exists only for the middle stage of a three-stage turbine, with no compressor equivalent leading to efficiency and pressure ratio | Add a compressor exam variant from rpm, radius, work and Cx to phi, psi, R, all angles, efficiency and pressure ratio |
| 27 | Medium | P3 | Do, brief and hand work | The brief prints the loading limit of about 1.69, so the radius follows from algebra and the Smith chart is never needed to make the choice | Ask the learner to read the highest loading from the 90 % line first, and reveal 1.69 afterwards |
| 28 | Medium | P3 | Exam depth, h-s diagram | Static pressure before the vanes is labelled p₀ beside Δh₀, where 0 means total, so it reads as stagnation pressure, and the total states are not marked on the path (e2.png) | Rename the static pressure at vane inlet and mark the total states before and after the stage |
| 29 | Medium | P7 | Do hand step 4, and Practise skill 3 (reaction) | Watch step 10 asks for R in % and the glossary says R is often given in percent, but the Do marks 15.5 and "15.5 %" as "Not yet", and the reply to 15.5 explains the average swirl, which was already correct; Practise rejects 68.1 with only "Check this step's calculation" | Accept R as a fraction or in percent, or write "as a number from 0 to 1" beside the box and reply "That is R in percent: type 0.155", not counted as wrong |
| 30 | Medium | P7 | Watch steps 8 and 15, Explain again, spoken form | The speech conversion leaves "(V theta 2 ² minus V theta 1 ²)/2", "U²" and "350²", so the slash after a bracket and the squares are not turned into words | Convert "²" to "squared" and a slash after a bracket to "over" in the conversion list, or write these formulas in words in the narration |
| 31 | Medium | P7 | Practise skill 5 (stage count) | A question with a whole-number answer shows "Give 3 significant figures" under the box; typing 5.755 stages is then marked "Not yet. You cannot build part of a stage" | For stage counts, replace the note with "Give a whole number of stages" |
| 32 | Medium | P7 | Watch step 11 (flow angles) | One step has four rotor formulas, a vane formula, two blades and seven narration sentences, and the caption box shows only three lines, so a muted reader must scroll inside it | Split it into two steps, compressor rotor first and then turbine rotor and vanes |
| 33 | Medium | P7 | Do hand step 4 | "What share does the rotor have?" does not say what is shared, and the step before was about flow coefficient | Write "What share of the stage's fall in static enthalpy happens in the rotor?" |
| 34 | Medium | novice | Watch step 8 | Static enthalpy, repeating stage, average swirl and impulse stage all arrive in one cut-off caption; I could use R afterwards but not explain it | Split into two steps: what R means with a picture, then the formula |
| 35 | Medium | novice | Practise skill 4, loading from two angles | I subtracted the tangents instead of adding them (0.8815) and was told "do not halve it", which was not my mistake | Detect the subtraction and say that the flow crosses the axis, so add the two tangents |
| 36 | Medium | novice | Practise skill 4, inlet angle | Typing the tangent (1.125) instead of the angle gave only "Check this step's calculation" | Detect a tangent typed as an angle and say to take tan⁻¹ in degrees, pointing to the calculator key |
| 37 | Medium | novice | Review question 1 | A cold starter meets Euler's equation first; a wrong-method guess near the answer was called a small calculation mistake, and the hints do not say how to turn rpm into blade speed | Add U = 2πrN/60 to the last hint and soften the near-miss message |
| 38 | Medium | novice | Practise | About 40 problems finished and still 5 of 6 skills unmastered; tiring for a short attention span | Suggest a stopping point after each skill and say the rest can wait for tomorrow |
| 39 | Low | P1 | Do, Test it on the chart | The page says the chart shows my prediction first, but my 500 mm was silently shown as 480 mm | Widen the slider range or say that the prediction is beyond the slider's end |
| 40 | Low | P1 | Practise skill 5, stage count | Whole-stage questions say "Give 3 significant figures" and the solution prints "5.000 stages" | Say "Give a whole number" and print "5 stages" |
| 41 | Low | P2 | Practise skill 3, reaction | Watch asks for R in percent and Practise as a ratio; typing 40 for 0.400 gets only "Check your working" and costs the clean answer | Name the percent slip, as 41.1% already is in skill 1 |
| 42 | Low | P2 | Practise skill 1, guided step 1 | Typing the final φ rounded to 0.40 in the blade speed box counts as a miss, while skill 5 forgives a last-step answer typed early | Apply the "right answer to the last step" reminder to rounded values too |
| 43 | Low | P2 | Practise skill 5, stage count | The line "Give 3 significant figures" stays under a question whose answer is a whole number of stages | Replace it with "Give a whole number" for stage counts |
| 44 | Low | P2 | Watch, progress tick | Jumping to the last step ticks Watch as done with every question unanswered | Tick it only when the questions have been tried, or show how many were skipped |
| 45 | Low | P4 | Practise skill 4, compressor problems | Some stages are too heavily diffused: φ 0.57, ψ 0.44, R 0.61 gives a de Haller number of about 0.69, and 85 of 300 sampled full-chain problems fall below 0.72 with no comment | Redraw compressor problems below 0.72, or mention the limit in the sense check |
| 46 | Low | P4 | Practise skill 2, turbocharger | A "car turbocharger" compressor wheel can have a radius of up to 60 mm, which is a 120 mm truck-size wheel | Limit the radius to about 20 to 40 mm, or call it a truck turbocharger above that |
| 47 | Low | P4 | Watch step 12, Explain again | "In a turbine the layer rolls downhill, and it stays thin" ignores the diffusion on the rear suction surface that limits real turbine loading | Say "mostly downhill" and add that the pressure rises again near the back of the suction side |
| 48 | Low | P4 | Exam depth section 3, source | Soderberg's correlation and its error band are cited only to a Spanish problem sheet, which an expert would not accept as the main source | Cite Soderberg's original work or a standard textbook first and keep the problem sheet as extra reading |
| 49 | Low | P5 | Unit page, opening picture | Eight animations were still running after 9 seconds and no pause control was found on that screen; only the reduced-motion setting stops them | Add a pause button or stop the motion after 5 seconds |
| 50 | Low | P5 | Practise, skill 5 stage count | The note says to give 3 significant figures under a question whose answer is a whole number of stages | Hide the note, or say to give a whole number, when the answer is a count |
| 51 | Low | P5 | Watch, step 5 answer box | The box is named "Your answer in (ratio, no unit)", which reads badly aloud | Name it "Loading ψ, no unit" |
| 52 | Low | P5 | Part tabs, inactive numbers | The numbers on inactive tabs have 4.25 to 1 contrast at 14 px, below 4.5 to 1 | Darken them to the tab label colour |
| 53 | Low | P6 | Do, Test it on the chart | The page says "The chart shows your prediction first", but a prediction of 350 mm was shown as 370 mm, the slider's minimum, with no message | Widen the slider range or say that the prediction lies outside the range shown |
| 54 | Low | P6 | Practise, skill 3 impulse wheel | The question "Where does the pressure fall in this stage?" is answered by the problem text, which says the whole fall in enthalpy happens in the nozzles | Remove that sentence from the text on later problems, or ask what a small positive R would change |
| 55 | Low | P6 | Practise, one-box problems | A wrong answer that matches no listed mistake gets only "Check your working", and a second miss offers only the full worked solution | After the first unrecognised miss, open the step boxes as the runtime already does for some longer problems |
| 56 | Low | P6 | Do, final why question | The correct choice is the longest and most detailed option, and the last Watch step already gave the answer | Make the three options similar in length and add a more tempting wrong option about efficiency |
| 57 | Low | P6 | Practise, skill 4 turbine vane picture | The gas is drawn entering the vane along the axis, but in the repeating stage shown (R 0.3, ψ 1.77) it arrives with some swirl | Tilt the inlet arrow or note that the inlet direction is simplified |
| 58 | Low | P3 | Watch step 11 | The on-screen vane formula tan α = (1 − R + ψ/2)/φ has no station number, although it is α₂ in a compressor and α₁ in a turbine, and the lower-swirl angle is not shown (w11.png) | Label it α₂ for the compressor and α₁ for the turbine, and show the −ψ/2 partner |
| 59 | Low | P3 | Watch step 8 | One step carries the definition of R, the repeating stage, the average swirl and the impulse case, and the caption is cut off and needs scrolling (w8.png) | Split it into two steps so that each caption fits |
| 60 | Low | P7 | Watch step 13 (Smith chart) | "Our stage is just below the 90 percent line, so a little more efficient" can be read as below 90 percent efficiency | Say "Our stage lies inside the 90 percent line, so its efficiency is a little above 90 percent" |
| 61 | Low | P7 | Practise hints and feedback, Watch step 10 hint | "Take it from 1" means subtract, while "Take the square root" and "Take each inverse tangent" mean calculate | Write "Subtract it from 1" everywhere |
| 62 | Low | P7 | Practise skill 1 | "A fan's blade tip is 2.6 m across" says that the tip, not the fan, is 2.6 m wide | Write "A fan is 2.6 m in diameter at the blade tips" |
| 63 | Low | P7 | Do, More about this design | "With a loading above 2, as in your single stage" is shown to a learner whose design has two stages | Write "as in the single stage of hand step 1" |
| 64 | Low | P7 | Unit page, parts list and progress strip | The Do task is "15 min" in the parts list but "12 min" in the strip at the bottom of the page | Use one time in both places |
| 65 | Low | novice | Practise and Do | The page went blank and reloaded twice, so an answer had to be repeated; saved progress survived; cause unknown and may be the test setup | Check whether the unit can reload itself during an answer |
| 66 | Low | novice | Unit page | After leaving Do before its last question, the list showed Do as not started although the work was saved | Show Do as in progress with one question left |
| 67 | Low | novice | Practise skill 5 | Whole stage counts are shown as "7.000 stages" and "4.000 stages" | Show whole numbers for stage counts |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, work from Euler's equation \| wrong \| 19.8, swirl change times radius
  - Review 2, exit velocity triangle \| wrong \| 47.2, used U minus the swirl
  - Review 3, tip speed from rpm \| right \| 422 m/s
  - Watch step 2, guess \| wrong \| the gas is much hotter
  - Watch step 4, loading formula \| wrong \| swirl change over U squared, did not cancel a U
  - Watch step 5, turbine loading \| right \| 1.47
  - Watch step 10, turbine reaction \| right \| 26.3 %
  - Watch step 14, larger radius \| wrong \| straight down, only ψ falls
  - Skill 1 worked example, φ \| right \| 0.370
  - Skill 1 guided, φ of a fan tip \| right \| 366.8 then 0.360
  - Skill 1 guided, axial speed \| right \| 223.8 then 213
  - Skill 1 own, axial speed \| right \| 154
  - Skill 1 own, φ low-pressure turbine \| wrong \| 0.911, ratio inverted
  - Skill 1 own, φ compressor \| right \| 0.509
  - Skill 1 own, axial speed of a fan \| right \| 172
  - Skill 2 worked example, ψ \| right \| 0.290
  - Skill 2 guided, ψ fan tip \| wrong \| 0.00024, used kJ instead of J
  - Skill 2 guided, ψ turbocharger \| right \| 0.820
  - Skill 2 guided, ψ of one of five stages \| right \| 1.72
  - Skill 2 guided, ψ from swirl \| right \| 0.408
  - Skill 2 own, ψ turbine from swirl \| wrong \| 1.00, ignored the negative exit swirl
  - Skill 2 own, ψ of one of eight stages \| right \| 0.320
  - Skill 2 own, ψ of one of six stages \| right \| 2.05
  - Skill 3 worked example, R \| right \| 0.530
  - Skill 3 guided, R compressor \| wrong \| 0.349, forgot to take it from 1
  - Skill 3 guided, R turbine \| right \| 0.371
  - Skill 3 guided, R from ψ and verdict \| right \| 0.315, mostly in the nozzle vanes
  - Skill 3 guided, impulse wheel \| right \| 829 m/s, nozzle vanes only
  - Skill 3 own, R fan tip and verdict \| right \| 0.795, mostly in the rotor
  - Skill 4 worked example, turning \| right \| 21.7
  - Skill 4 guided, compressor turning \| wrong \| 1.125, typed the tangent not the angle, after opening all hints
  - Skill 4 guided, compressor turning again \| right \| 17.3
  - Skill 4 guided, turbine vane angle \| wrong \| 1.16, used R plus ψ/2
  - Skill 4 guided, compressor vane angle \| right \| 54.32
  - Skill 4 guided, ψ from two angles \| wrong \| 0.8815, subtracted the tangents
  - Skill 4 guided, turbine turning \| wrong \| 33.8, subtracted the angles
  - Skill 4 own, turbine vane angle \| right \| 71.2
  - Skill 4 guided, turbine turning again \| right \| 104
  - Skill 4 guided, R from two angles \| right \| 0.481
  - Skill 5 worked example, stages \| right \| 7
  - Skill 5 guided, stages \| right \| 4
  - Skill 5 guided, radius \| wrong \| 11.59, used kJ instead of J
  - Skill 5 guided, blade speed \| right \| 365.8
  - Skill 5 own, blade speed \| right \| 416
  - Skill 5 guided, radius again \| right \| 0.351
  - Skill 6 worked example first, number of stages \| right \| Δh₀/(ψU²), after a free reminder about brackets
  - Skill 6 first step shown, inlet swirl \| wrong \| 2U(1−R)+Vθ₂, lost the sign
  - Skill 6 first step shown, tan β₁ \| right \| (R+ψ/2)/φ
  - Do prediction \| right \| 2 stages, 383 mm
  - Do 1, loading of one stage \| right \| 2.601
  - Do 2, blade speed \| right \| 421.1
  - Do 3, flow coefficient \| right \| 0.5671
  - Do 4, reaction \| right \| 0.155
  - Do 5, angle into the rotor \| wrong \| 60.4, used ψ/2 plus R
  - Do 6, angle out of the rotor \| right \| 60.44
  - Do final design \| right \| 2 stages, 383 mm
  - Do last question, why not a larger radius \| right \| disc stress rises with U squared
- Stuck points:
  - Review question 1 \| Did not know Euler's equation; opened both hints and used the U = ωr entry in the symbols list
  - Review question 2 \| Mixed up what the blade sees and what the still vane sees; the first hint fixed it
  - Watch step 8 \| Too many new terms at once; moved on without really understanding R
  - Watch step 11 \| Overloaded by five formulas; moved on and learned the angles in skill 4 instead
  - Skill 4, compressor turning \| Did not know to take the inverse tangent; opened all three hints and found tan⁻¹ on the calculator
  - Skill 4, turbine vane angle \| Did not remember 1 − R + ψ/2; opened all three hints
  - Skill 4, loading from two angles \| Feedback named the wrong mistake; the third hint said to add the two
  - Skill 6, inlet swirl \| Lost a sign when rearranging; the feedback named it and I also opened two hints
  - Do 5, angle into the rotor \| Used the exit formula; the feedback gave ψ/2 − R and I solved it

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 6 | 9 | 7 | 6 | 9 | complete | 1 | $2.29 | `c6f110595b43` |
| P2 | 8 | 8 | 6 | 6 | 8 | complete | 1 | $2.84 | `d8d36dfc0b2c` |
| P4 | 8 | 9 | 8 | 7 | 8 | complete | 1 | $2.48 | `e720a7ea2738` |
| P5 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $2.69 | `bbc0c68c5b9b` |
| P6 | 7 | 9 | 7 | 8 | 8 | complete | 1 | $3.75 | `43bd73826971` |
| P3 | 8 | 8 | 7 | 8 | 8 | complete | 1 | $3.35 | `a3335264a68f` |
| P7 | 7 | 9 | 7 | 8 | 8 | complete | 1 | $1.89 | `bef1d3b6d564` |
| novice | 7 | 9 | 7 | 7 | 8 | complete | 1 | $3.70 | `26dc822c4606` |
