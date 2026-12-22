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
