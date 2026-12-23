# t2 persona panel

Written by `node tools/panel.mjs --unit t2` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-22 · model: sonnet · prompt hash: `a53d7998896f` · cost this run: $10.07
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 11 (fan entropy, exit question) | The card and both hints never give cp or R; they show only inside the Calculator panel or on the unit page's Symbols list, so I was stuck on the key question | Put cp = 1,004.5 and R = 287.05 as given chips on the question card |
| 2 | High | P1 | Practise, skill 1 and overall | After the worked example and several problems the circles were still empty and only 2 of 5 types were done, with 5 more skills ahead; I would give up | Offer a short first-session goal (about 5 minutes) with visible progress for every problem finished |
| 3 | High | P4 | Unit page notation table and glossary, Watch lost-work card, t2.perfect and t2.derive wording | Δs is given as the symbol for entropy made (Çengel sgen) while also defined as out minus in; a cooler has negative Δs; lost work = T0 × Δs and "no entropy made so cp ln = R ln" both need no heat crossing, which the general statements do not say | Use s_made for generation, state that it equals Δs only with no heat transfer, and add "and takes in no heat" to the perfect-machine rule |
| 4 | High | P6 | Practise, skill t2.ds and other multi-step types | The "Exam: every step, on your own" stage still shows labels such as "Cooling takes away", "Falling pressure adds", "Entropy rise", which give the plan and signs, and it counted as a clean answer on my own (own_stage.png) | For clean credit on multi-step types, ask for the final answer only, or unlabelled steps, and show the labelled steps after a miss |
| 5 | High | P3 | Watch, Practise, symbols list | Exam terms are not taught: isentropic appears only in the textbook chapter table, and reversible, adiabatic, T-s diagram, Clausius and Kelvin-Planck statements were not found in the unit page, lesson or skills files | Name "perfect, no heat" as reversible adiabatic (isentropic), add a T-s diagram of the fan, and state the two classical second-law statements in a short further-reading part |
| 6 | High | P13 | Watch steps 3 and 4 | The main narration never says what entropy means, only heat divided by temperature; "Spreading is a better picture" and "We need a second quantity" are only in the extra text, so "So take the heat" follows from nothing | Move one plain sentence on spreading, and the need for a second quantity, into the spoken lines before the division |
| 7 | High | P13 | Watch chapter 4, steps 10 to 12 | The formula with ln, cp and R appears and then must be calculated; the spoken lines never say what these are, so a learner with school maths is likely to give up or skip | Lead with a picture-only version (warming bar minus squeezing bar), name cp, R and ln aloud, and offer a worked line or an explicit skip for the calculation |
| 8 | Medium | P1 | Watch steps 4 and 9, captions | The last sentences are faded out under the control bar with no visible scrollbar, so a muted learner misses the point of the step | Grow the caption area or show a clear more-text cue |
| 9 | Medium | P1 | Watch step 4, first use of entropy | Entropy arrives as heat divided by temperature with no plain meaning in the main narration; "spreading" is only under Explain again or Symbols | Add one plain sentence saying entropy measures how spread out energy is, before the division |
| 10 | Medium | P1 | Practise progress list | Skill 1 showed three empty circles beside "2 of 3 clean", and I could not tell what had counted | Label the two counts differently and say which problems fill a circle |
| 11 | Medium | P1 | Watch step 7 and Practise skill 6, formula keypad | Keys for omega, theta, alpha, beta, phi, delta h zero and a note about pi appear for a Tc/Th formula; it is overload and made me doubt I had the right method | Show only the symbols this question uses, including Th and Tc keys |
| 12 | Medium | P1 | Check, result summary | It leads with "Right on the first try: 0 of 2" although I got both right, and only one of the two refresh topics is a link despite the promise of a lesson link | Lead with what I got right and link both lessons |
| 13 | Medium | P2 | Watch and Practise formula boxes on phone | Keypad shows ω θ α β φ π ₁ ₂ ₃ Δh₀ √ and the note mentions π, but there is no T, ln, minus or slash, so typing a formula means a lot of keyboard switching | Show only this unit's symbols: Th, Tc, T0, cp, R, ln(, minus, slash, brackets |
| 14 | Medium | P2 | Watch page at 390x844 | The bottom control bar takes over a quarter of the screen, covers answer choices and input tools, and cuts captions off mid-sentence | Shrink the bar on phones (fold speed, voice and captions into a menu) and scroll the question fully above it |
| 15 | Medium | P2 | Practise, whole section | Six skills with up to 5 types each and 35 to 50 minutes, plus a repeat guided problem after any slip; an impatient learner is likely to give up early | Offer a short first pass per skill, or show a nearer goal such as one skill per sitting |
| 16 | Medium | P2 | Check 1, rise step | Rounding early (490000 then 488) got only "Check this step's calculation" with no mention of rounding | Detect early-rounding values here as the Watch entropy question already does |
| 17 | Medium | P2 | Practise skill 4, ceiling step | Typing 85% where a bare share was wanted was answered "Not yet" and appeared to count as a miss, although it was a format slip | Treat a percent form of the right share as a free reminder |
| 18 | Medium | P4 | Watch step 9 (ceiling bill) caption and More | "Only a hotter turbine or colder air can shrink the 3.9" and "No clever design changes that" are false at fixed thrust, since 3.9 MW is fuel × Tc/Th and a more efficient engine burns less fuel | Say "for each megawatt of fuel burned, about a seventh must leave; only the temperatures change that share" |
| 19 | Medium | P4 | Watch chapter 4 and compressor problems in Practise | Fan exit 330.42 K and pressure ratio 1.55 are total (stagnation) values, but total or stagnation conditions are never named; only the calc and brief touch on it | Add one line: these are total temperature and pressure, equal to static at the still inlet |
| 20 | Medium | P5 | Unit page, Practise and Do cards | No headings for skill, question or design-task step, so heading navigation stops at "3 · Practise" or "4 · Do" and I must read through long intros to find the current question | Make each practice question and Do step a heading (h3), as Watch questions already are |
| 21 | Medium | P5 | Formula inputs, Watch ceiling step and Practise skill 6 | 17 keypad buttons (ω θ α β φ π ₁ ₂ ₃ Δh₀ and others) sit in the Tab order before Scratch pad and Hint, most are irrelevant to t2, and the note offers "π (or pi)" | Show only the symbols the formula uses, or make the keypad a single Tab stop with arrow-key movement |
| 22 | Medium | P6 | Practise, worked solution on an own-stage problem | With one clean answer (●○○), two wrong tries then Show worked solution reset the count to ○○○, and the note only said the type is "no longer done" | Say that the count resets and why, before the button is pressed, or keep the count |
| 23 | Medium | P6 | Do, final "why is hotter not better" question | The feedback just above already says a hot boiler "catches little heat", then asks me to pick that reason from three choices with two weak distractors, so I never produce the trade-off | Ask the why before revealing it, and have the learner compute or complete the comparison at a hotter and a cooler boiler |
| 24 | Medium | P6 | Practise, skill t2.derive | The worked example is one multiplication and the mixing problem gives both gain and loss, so the answer is just their difference, yet the outcome says "derive these formulas from the two laws" | Start from the physical statement so the learner writes each entropy term, or rename the skill "rearrange" |
| 25 | Medium | P6 | Watch chapter 3, entropy of a gas | The formula Δs = cp ln − R ln is central, but only the temperature term is justified (in the optional "more" text) and the pressure term gets only "less room" | Derive the pressure term, for example from a perfect squeeze or an isothermal case, and let the learner supply one step |
| 26 | Medium | P6 | Unit page, Practise time estimate | "About 35 to 50 min" looks low: 27 problem types each need a clean or guided pass, and skill 1 took about 9 problems without mastery (some errors were deliberate) | Time a real run and state that figure, or cut repeat types |
| 27 | Medium | P3 | Practise, all number skills | Problems are mostly single-formula with substitution steps laid out; none chains perfect exit, actual exit, entropy rise and lost work, and isentropic efficiency is absent with no forward note seen | Add one exam-style multi-part problem with less scaffolding and say which later unit covers isentropic efficiency |
| 28 | Medium | P3 | Watch chapter 4, steps 11 to 13 | The extra 3.8 K is called the mark of the fan's losses, but 954 kg/s x cp x 3.8 K is about 3.6 MW while the next step says 3.2 MW is lost, with no explanation | Add one sentence saying why the lost work is less than the extra shaft work (part of the extra warmth can still be recovered) |
| 29 | Medium | P3 | Watch chapter 4 and Do result | Only the temperature term of the entropy formula is derived, the pressure term rests on a "less room" picture, and the optimum Tb = sqrt(800 x 288.15) is stated without derivation | Add an optional derivation from T ds = dh - v dp and a short differentiation of the boiler work |
| 30 | Medium | P13 | Watch question steps on a phone | Question cards open partly hidden under the fixed control bar, with hint button or choices cut off (pre10.png, q4.png) | Scroll the card into view or shrink the control bar while a question is open |
| 31 | Medium | P13 | Watch captions on a phone | Captions show about 3.5 faded lines in a small scrolling box while much of the screen above is empty (w2.png, w3.png) | Let the caption area grow into the free space on narrow screens |
| 32 | Medium | P13 | Practise and Watch formula keypad | Keypad shows ω θ α β φ π Δh₀ and the help says "with π (or pi)", but there is no ln or minus key although the answers need them | Show keys for this unit only: T, p, cp, R, Q, ln, minus, divide |
| 33 | Medium | P13 | Practise skills 1 and 6 opening | Each opens with a dense block of rules (log identities, sign flips) before the first problem, which reads like a textbook on a phone | Cut to one idea per screen and put the log rules behind a "show the rules" toggle |
| 34 | Medium | P13 | Watch step 4 onwards | Kelvin is used (353 K, 293 K) with only "in kelvin" said; the conversion from everyday degrees is only under Symbols | Say once that 353 K is 80 °C tea and 293 K is a 20 °C room, and show both on the picture |
| 35 | Medium | novice | Watch step 11, fan entropy | The question and both hints give no cp or R; I only found them by opening Symbols and then the Calculator chips | Show cp = 1,004.5 and R = 287.05 on the question card |
| 36 | Medium | novice | Practise skill 1, valve problem, Logarithm step | The step does not say which ratio; following the formula's ln(p2/p1) gives -1.31, marked "wrong sign", and the type comes back to redo | Label it "ln(p in ÷ p out)", or accept the negative value and carry the sign into the next step |
| 37 | Medium | novice | Watch step 12 at 1280x800 | Only the first of three answers shows above the bottom bar, so I had to discover that the page scrolls | Fit the question card above the control bar or scroll it into view |
| 38 | Medium | novice | Watch captions, steps 4 and 9 | When muted and reading, long captions are clipped and fade mid-sentence, hiding the end of the explanation | Let the caption area grow, or split long narration into shorter steps |
| 39 | Medium | novice | Practise and unit progress | Six skills with up to five types each, and after real work and a passed design task it still says 6 of 6 to master with empty circles, which makes me want to quit | Show partial progress visibly and suggest one small stopping point for today |
| 40 | Low | P1 | Do, opening text | Three dense paragraphs come before the first box, and I skimmed | Cut to a picture, one line per fact and the question |
| 41 | Low | P1 | Watch step 13 | "3.2 of its 40.5 megawatts" for "this fan" uses a figure never introduced, and only Explain again says it covers one air stream (954 kg/s) | Say in the narration which air the two power figures are for |
| 42 | Low | P2 | Watch beat 8 and ceiling question | The narration says 3.9 MW, but typing 3.9 in the question before it is held back for having only 2 significant figures, while the design task accepts 68 | Apply one significant-figure rule across the unit, or say "3 figures" next to each box |
| 43 | Low | P2 | Practise skill 4, geothermal problem | The second step is labelled "Most work" but asks for a share in percent | Label it "Largest share that can become work" |
| 44 | Low | P2 | Unit page introduction | "ESN 011" is used without saying it is a jet engine | Write "jet engine ESN 011" the first time |
| 45 | Low | P4 | Do, design task brief and closing text | The exhaust leaves exactly at the boiler temperature, a zero pinch difference that would need infinite area, and only the perfect second engine is declared as a simplification | Add "a real boiler needs a temperature gap (pinch), so it wins less" |
| 46 | Low | P4 | Watch steps 4 and 9 at 1440×900 | Caption box shows about three lines and cuts the rest mid-line; it scrolls but nothing signals that | Grow the caption box on desktop |
| 47 | Low | P4 | Watch step 13 More | "above all burning fuel in cooler air" is unclear as a description of combustion irreversibility, the largest loss | Say "above all combustion: heat released by a flame into much cooler gas makes a lot of entropy" |
| 48 | Low | P4 | Practise skill 1 worked example | Steps show 415.1 and 315.4, then the final line reads "415.1 − 315.36" | Show both terms to the same precision |
| 49 | Low | P4 | Watch formula question keypad | Offers ω θ α β φ π Δh₀ and says "with π (or pi)" for an answer that needs only Th and Tc | Show only the keys this expression needs |
| 50 | Low | P5 | Watch, step 12, pressing right arrow before answering | The message "Answer the question to go on. To skip it, use › in the bar." is crowded under the first option's focus ring and is not in a live region, so it is partly hidden and not announced (19-lost.png) | Add space below the message and give it role=status |
| 51 | Low | P5 | Watch and Check answer boxes | Accessible names such as "Your answer in MW" and "Your answer in J/(kg·K)" do not say which quantity is asked for | Name the quantity, for example "Least heat that must leave, in MW", or link the question with aria-describedby |
| 52 | Low | P5 | Watch captions when not playing | Caption text is at 50% opacity and 16px until spoken, so a muted reader at 200% zoom sees the whole script dimmed | Show captions at full strength when playback is stopped or voice is off |
| 53 | Low | P5 | Watch, opening picture | The flow dashes and swirls loop with no on-page pause; only the reduced-motion setting stops them | Stop the loop after a few seconds or add a pause control |
| 54 | Low | P5 | Do, live model at 200% zoom | The slider row wraps so that "+100" and the "400 K" readout drop to a second line away from the slider (32-model.png) | At narrow widths put the slider on its own row with the four step buttons together below it |
| 55 | Low | P6 | Watch step 4, definition of entropy moved | "So take the heat that moves. Divide it by the temperature" follows from nothing before it, and the tea's temperature is changing | Motivate the division first and say it applies at a steady temperature or for a small amount of heat |
| 56 | Low | P6 | Practise, skill t2.perfect intro | It says T₂ = T₁(p₂/p₁)^(R/cp) is "from the Watch", but the Watch shows it only in the feedback after a three-choice question | Have the learner take that rearranging step in the Watch, or reword as "introduced in the Watch feedback" and show the step |
| 57 | Low | P6 | Formula input keypad in Watch and skill t2.derive | It offers ω, θ, α, β, φ and Δh₀, none used here, and no Th, Tc or ln keys | Show only this unit's symbols |
| 58 | Low | P3 | Watch step 13, "Explain again" text | "above all burning fuel in cooler air" does not explain why combustion makes entropy | Say that combustion turns chemical energy into heat at a temperature that limits how much can become work, and that it is the largest loss |
| 59 | Low | P3 | Watch and Practise formula keypad | The keypad offers omega, theta, alpha, beta, phi and delta h0, none used here, and has no ln key although several answers need ln | Show keys for this unit: ln, Th, Tc, T1, T2, p1, p2 |
| 60 | Low | P3 | Watch captions, 1366x768 laptop | Longer captions are cut off under the controls at steps 4 and 9, so a muted reader loses the last sentences | Give the caption area more height or a visible scroll cue |
| 61 | Low | P13 | Watch step 13 | The spoken line says the fan loses 3.2 of its 40.5 MW, but both numbers are for the bypass air alone, which only the extra text says | Say "for the air that goes round the core" in the spoken line |
| 62 | Low | P13 | Watch chapter tabs on a phone | The active tab "4 · Your turn" stays cut off at the right edge (w9.png) | Scroll the active tab into view |
| 63 | Low | P13 | Design task final explanation | Tb = √(800 × 288.15) appears with no reason why a square root gives the balance point | Say it is a shortcut found with more maths, or drop it and keep the picture |
| 64 | Low | novice | Watch steps 10 and 11 | The ln formula arrives fast for someone 15 years out of maths; the spoken line does not say what ln is or does | Add one plain sentence about the ln key and what it measures before asking for a number |
| 65 | Low | novice | Watch step 7 and Practise skill 6 formula box | The symbol keypad shows ω, θ, α, β, φ, Δh₀ and mentions π, none of which the question needs | Show only the symbols this question uses |
| 66 | Low | novice | Do task | The hand calculations have no calculator button or hint on the task card, unlike Watch and Practise | Add the same Calculator button to the design task |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Check 1, temperature rise \| right \| 58.3 °C
  - Check 2, unit conversion \| right \| 7140 lb/h
  - Watch guess, why not all thrust \| wrong \| engines just not good enough yet
  - Watch, does the cooler break the law \| right \| no, the water gains more
  - Watch, share of heat that becomes work \| wrong \| Tc/Th, then fixed to 1 - Tc/Th
  - Watch, least heat that must leave \| right \| 3.87 MW
  - Watch, fan entropy made (after both hints) \| right \| 11.7 J/(kg·K)
  - Watch, perfect fan cooler or hotter \| right \| a little cooler
  - Practise 1, worked example entropy rise \| right \| 81.6
  - Practise 1, guided compressor, three steps \| right \| 436, 351, 85.2
  - Practise 1, valve logarithm \| wrong \| -1.31
  - Practise 1, valve entropy rise \| right \| 376
  - Practise 2, perfect compressor exit temperature \| right \| 479 K
  - Practise 3, house wall entropy made \| right \| 1.11 W/K
  - Practise 4, most work from the fuel \| right \| 50.1 MW
  - Practise 5, lost power \| right \| 1060 kW
  - Practise 6, derive entropy made \| right \| Q/Tc - Q/Th
  - Do, predicted best boiler temperature \| wrong \| 540 K
  - Do, heat per kilogram at 540 K \| right \| 298 kJ/kg
  - Do, work per kilogram at 540 K \| right \| 139 kJ/kg
  - Do, best boiler temperature using the model \| right \| 480 K
  - Do, why hotter is not better \| right \| a hotter boiler catches less heat
- Stuck points:
  - Watch step 7 \| I gave Tc/Th; the feedback said to take it from 1, and I got it on the second try
  - Watch step 11 \| I had no cp or R; I opened both hints, followed Symbols to the unit page, pressed Back, and also found them in the Calculator
  - Watch step 12 \| Answer choices were hidden under the bottom bar until I scrolled
  - Practise 1 valve problem \| My negative logarithm was rejected; I flipped the sign to 1.31 without being sure why

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 6 | 8 | complete | 1 | $1.74 | `8d5faa771ab5` |
| P2 | 8 | 8 | 7 | 6 | 9 | complete | 1 | $1.02 | `aa7c8e2dcf47` |
| P4 | 8 | 7 | 7 | 6 | 7 | complete | 1 | $1.02 | `105da818b4cc` |
| P5 | 9 | 8 | 8 | 8 | 9 | complete | 1 | $1.39 | `7f1e2587e7fd` |
| P6 | 8 | 7 | 8 | 7 | 8 | complete | 1 | $1.34 | `e001bcdb7292` |
| P3 | 8 | 5 | 8 | 6 | 8 | complete | 1 | $1.07 | `c464b5f38570` |
| P13 | 6 | 8 | 7 | 6 | 8 | complete | 1 | $1.10 | `aca0fd1d402c` |
| novice | 7 | 7 | 8 | 6 | 9 | complete | 1 | $1.40 | `9ce023fb1a70` |

### Status of round 1’s findings

44 fixed · 13 kit change requests (shared code or another unit) · 8 not on the built page · 1 kept. The testers saw the authored page. Shared-page findings were checked again on the built page, at the tester’s own screen size. The wording still needs the owner’s sign-off.

| # | Status | What was done, or why not |
|---|---|---|
| 1 | fixed | Step 11 now gives cp and R in the question. Every other question, and both hand boxes in the Do, also show all their numbers. |
| 2 | kit | The circles are shared code. On our page, Practise now suggests one skill (about 15 min) as a good first sitting. |
| 3 | fixed | Entropy made and Δs are separate in the notation, textbook table, steps 11 to 13, t2.ds, t2.perfect, t2.lost and t2.derive. "Perfect" now means no losses and no heat crossing. |
| 4 | fixed | Neutral labels: "Temperature term", "Pressure term", "Both together". The learner now works out the signs. The exam stage itself: kit. |
| 5 | fixed | Text only. Reversible, adiabatic and isentropic are named in step 12 and in the symbols; Clausius and Kelvin–Planck are in the symbols; isentropic efficiency is named as a later unit. No T-s diagram: the round rule is "fix, don’t add", and the two bars already carry the idea. |
| 6 | fixed | Step 3 says aloud why a second quantity is needed and what entropy measures, before the division in step 4. |
| 7 | fixed | Step 10: the two bars and the words "warming − squeezing" come first. The formula comes in as cp, ln and R are said in plain words; more on them is in "Explain again". |
| 8 | kit | Still there. Built page, 1280×800: step 4 shows whole; steps 9 and 10 hide 1 of 4 lines, with an arrow. |
| 9 | fixed | Same fix as #6. |
| 10 | kit | Progress circles and counts. |
| 11 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 12 | kit | Check summary. |
| 13 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 14 | not on the built page | 390×844: the controls sit in the sheet and cover nothing. Long captions: see #31. |
| 15 | fixed | First sitting suggested, as #2. The ladder itself is shared code. |
| 16 | kit | The t1 skill: for unit t1. |
| 17 | fixed | The box is labelled "between 0 and 1", and 85 has its own message. Typing "85%" meets the shared unit check first: making that a free reminder is a kit request. |
| 18 | fixed | Step 9 and its "Explain again": about a seventh of the heat must leave, and only the temperatures change that share. Better design saves fuel. |
| 19 | fixed | Total values are named in step 11 "Explain again" and in the symbols. |
| 20 | kit | Still there in Practise: no heading for the skill or question. In the Do it was ours, now fixed: each step is a heading. |
| 21 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. 8 to 15 keys now, each needed. |
| 22 | kit | Count after a worked solution. |
| 23 | fixed | The reason is no longer given before it is asked for, also not in the "too hot" replies. New, closer wrong choices. |
| 24 | fixed | Renamed "Rearrange the second-law formulas". The skill id stays. |
| 25 | fixed | Step 10 "Explain again" now builds the pressure term from a gentle squeeze at a fixed temperature. |
| 26 | fixed | Now 60 to 90 min over several days. This is an estimate; nobody has timed it. |
| 27 | kept | Later improvement: one exam-style problem in several parts. No new problems in a fix round. Isentropic efficiency is named as a later unit. |
| 28 | fixed | Step 13 "Explain again": the extra warmth holds more than is lost, and part of it can still do work, because it sits above the outside temperature. |
| 29 | fixed | Pressure term: as #25. The square root is said to come from calculus, where the slope of the work is zero. |
| 30 | not on the built page | 390×844: every answer and box is in view when a question opens, with nothing over it. At step 7 the tools row is just below; the sheet scrolls. |
| 31 | kit | Still there at 390×844: 3 lines show of 7 (step 4), 8 (step 9) and 11 (step 10). An arrow shows there is more, and the box follows the voice. |
| 32 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 33 | fixed | Both openings cut to the one or two rules needed. |
| 34 | fixed | The step 4 picture shows 80 °C and 20 °C beside 353 K and 293 K; "Explain again" says kelvin is degrees Celsius plus 273. |
| 35 | fixed | Same fix as #1. |
| 36 | fixed | The box says "out ÷ in", so −1.31 is right. The turned ratio has its own message. |
| 37 | not on the built page | 1280×800: all three answers and the hint are in view. |
| 38 | kit | As #8: still there at step 9, at 1280×800. |
| 39 | kit | Progress circles. First sitting suggested, as #2. |
| 40 | fixed | The question first, then three short facts. |
| 41 | fixed | Step 13 says the numbers are for the air sent round the core. |
| 42 | fixed | One rule: 3 figures everywhere. Steps 8 and 11 and both hand boxes in the Do say so, and 2 figures get a free reminder in all of them, so 68 is held back like 3.9. |
| 43 | fixed | "Largest share that can become work". |
| 44 | fixed | "The jet engine ESN 011". |
| 45 | fixed | The Do’s ending names the pinch. |
| 46 | not on the built page | 1440×900: steps 4 and 9 show whole. Step 10, longer since this round, hides 1 of 4 lines. |
| 47 | fixed | Combustion is explained as the largest loss, in step 13 "Explain again". |
| 48 | fixed | Both terms show the same number of decimals. |
| 49 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 50 | kit | The note is announced now (role=status). At 1280×800 its second line still touches the first answer’s focus ring. |
| 51 | kit | Names of answer boxes. |
| 52 | not on the built page | Before it is spoken, the caption is drawn at full opacity in light grey, 16 to 18 px. |
| 53 | kit | In the Watch the moving parts stop by themselves within 15 s. On the unit’s home they keep moving, with no pause control. |
| 54 | not on the built page | 640×400 (200 % zoom): the slider has its own row, with the four buttons together below it and the temperature above. |
| 55 | fixed | Step 4 "Explain again" says why we divide, and that it holds at a steady temperature. |
| 56 | fixed | The intro says the Watch showed it after the perfect-fan question. |
| 57 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 58 | fixed | Same fix as #47. |
| 59 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 60 | not on the built page | 1366×768: steps 4 and 9 show whole. Step 10 hides 1 of 4 lines, with an arrow (same kit request as #8). |
| 61 | fixed | Same fix as #41. |
| 62 | not on the built page | 390×844: chapters are a list, and all four names are whole. |
| 63 | fixed | Called a shortcut that takes calculus. |
| 64 | fixed | Same fix as #7: ln is said to be a calculator key. |
| 65 | fixed | The shared keypad now does this (our own keys, formula.js, are removed): this question’s symbols, ln where the question names it, and the usual signs with π, ² and √. |
| 66 | fixed | The player’s own Calculator, with this step’s numbers, now stands under both hand boxes. |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-22 · model: opus · prompt hash: `21e01e9824be` · cost this run: $21.33
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t2.html (5409256259ae)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch steps 10 and 11 (fan entropy, exit question) | One 88-word step introduces Δs, ln, cp, R and the subscripts, the caption box cuts off before ln, cp and R are explained, and step 11 asks for the full two-term calculation with no worked example first (w10.png, w11.png) | Split step 10 into bars in words, then symbols with one short worked line, and keep the meanings of ln, cp and R visible on the step 11 card |
| 2 | High | P1 | Practise skill 1, progress display | After 8 problems, all right in the end, Clean on your own still showed three empty circles, and mastery took 11 problems, so it felt like no progress | Show one progress bar that moves after every finished problem, and say how many problems are left at least |
| 3 | High | P2 | Practise skills 1 and 4, Review Q1, Do heat step | Page promises fewer figures get "a free reminder, not a miss", but correctly rounded -0.23, -0.32 and 0.85 were marked "Not yet" and cost the clean answer, 57 for 57.4 was "Not yet", and 45 for 44.9 was told "You used cp = 1"; -1.1, 96, 33 and 1.2 did get the free reminder | Test for a correctly rounded 2-figure answer before any trap or ROUND message, in every box including guided steps, Review and Do |
| 4 | High | P2 | Practise and Review on a phone | Panel opens at half height under the unrelated 17 MW picture; at iPhone 13 size one line of the question shows above the answer box (k02.png), and at a simulated keyboard-open height none does (k01.png) | Open Review and Practise with the panel at full height on phones, or raise it when an answer box gets focus |
| 5 | High | P5 | Practise, every new problem at 200% zoom | Focus lands in a pinned answer box that covers the question: one line is visible at 640x400 (q3.png) and none at 640x360 (p360.png), while half the screen shows the unrelated 26.5 MW picture | On short viewports unpin the answer box, hide or shrink the picture, and scroll to the start of the question |
| 6 | High | P5 | Practise, guided steps at 200% zoom | The pinned box loses its step name, so the learner sees only an empty box and J/(kg·K) and cannot tell which of three steps it wants (p7.png, g3.png) | Keep the visible step name inside the pinned bar beside the box |
| 7 | High | P5 | Do, boiler temperature slider buttons | The -100, -10, +10 and +100 buttons show no focus indicator because unit.css line 395 sets box-shadow none over the focus ring (d9-mini-focus.png) | Add a focus-visible rule for .slider .mini that restores the focus ring |
| 8 | High | P6 | Practise, multi-step types at the "Exam: every step, on your own" stage | The stage still shows the labelled plan (Temperature term, Pressure term, Both together) with a Check and Show how on each, and a correct final answer of 98.6 did not finish the problem until both terms were filled in, so clean credit never tests choosing the method | Show only the final-answer box at this stage, accept a correct final answer as complete, and bring back the labelled steps after a miss |
| 9 | High | P6 | Practise, Exam stage at 1366x768 | Three sticky answer boxes stack at the bottom of the panel; boxes 2 and 3 have no visible labels and two Check buttons are covered (p6-own2.png) | Make only the focused step sticky, or none, and keep each label attached to its box |
| 10 | High | P3 | Practise, "Exam: every step, on your own" (seen in Entropy change of a gas) | At 1366x768 the three answer rows stick to the bottom of the panel and overlap, hiding the labels "Pressure term" and "Both together" and leaving one visible Check that belongs to the last step; a value put in the wrong box was marked "Not yet" and the problem lost its clean credit (p08.png, p08b.png) | Make only the active step's row sticky, or none when all steps are open, and keep each label attached to its box |
| 11 | High | P3 | Whole unit, no Exam depth part | Practice is mostly one-formula problems with all data given, and "Exam" mode still prints the method as named steps; there is no T-s diagram, no isentropic efficiency and no chained multi-part problem, so it does not resemble a turbomachinery exam | Add an optional Exam depth part with a T-s diagram and two or three multi-part problems without printed steps, ending in isentropic efficiency and lost work |
| 12 | High | P13 | Watch chapter 4, steps 10 and 11 | One step introduces warming, squeezing, friction, ln, cp and R under the full entropy formula, then the next screen asks for a four-figure subtraction; a viewer with school maths is lost and nothing says skipping is fine | Split step 10: first the warming and squeezing bars with no symbols, then the formula; label the calculation as optional for viewers who only want the story |
| 13 | High | P13 | Do, before the model | The slider and area picture stay hidden until two hand calculations are right, with no visible skip or show-me option, so a no-maths learner may never reach the best visual in the unit | Open the model straight after the prediction, or add a show-me route, and keep the hand calculation as the condition for passing |
| 14 | Medium | P1 | Watch step 10, Explain again, slower | The slower version is longer (162 words against 88) and harder, adding up cp ΔT ÷ T and R T Δp ÷ p, so asking for help increases the overload | Make it a simpler retelling with small numbers, and move the derivation to a separate Why this formula link |
| 15 | Medium | P1 | Unit page, Practise row | The row says 6 skills · 15 min, but the Practise intro says 15 min is one skill and all six take 60 to 90 min, and that part is folded behind More | Write 6 skills · about 15 min each on the row |
| 16 | Medium | P1 | Practise, worked example and Exam: every step stages | Answer bars stick to the bottom without their labels, one covers step 2's box in the exam stage, and the first worked example shows a nameless box while its steps are hidden below (32.png, 20-prac.png) | Make only the active step's bar sticky and put the step name inside it |
| 17 | Medium | P1 | Practise, end of skill 1 | The intro says one skill is a good first sitting, but the mastered message offers only Next problem, so there is no satisfying place to stop (34-mastered.png) | Add an end card with Done for today, come back tomorrow, next to Start skill 2 |
| 18 | Medium | P1 | Practise, guided stage, Show how | The guided intro invites you to use Show how if you need it, with no warning by the link that it costs the clean answer, and I then had to repeat the guided problem | Label it Show how (counts as a hint) |
| 19 | Medium | P1 | Practise skill 1, turbine sign feedback | The message Out over in: 2 ÷ 1 reads as the sum two divided by one, not as outlet over inlet | Write T₂ ÷ T₁ = 1,027 ÷ 1,285, below 1, so its ln is negative |
| 20 | Medium | P1 | Review, result | The intro promises a link to the lesson if you miss one, but after my first-try miss the topic was plain text with no link (06-review-end.png) | Link the topic name to its lesson whenever the first try was wrong |
| 21 | Medium | P2 | Practise skill 1 | 13 problems without mastery, first dot on problem 10, against a promised "about 15 min"; one slip on a new type brings the whole type back guided | Let a clean guided type count towards the dots or let learners who are right skip guided rounds, and give an honest problem count and time |
| 22 | Medium | P2 | Practise skill 1, "Exam: every step" problems | Correct final answer 33.1 typed first is accepted and prints both term values, then the learner must still type those values into boxes 1 and 2 with no message saying so (p15.png) | Accept a right final answer as finishing the problem, or say the steps are still needed and hide their values |
| 23 | Medium | P2 | Watch explanation steps with Voice off | Caption box shows 3 lines of 7 or 8 or more, so a silent phone learner who taps next misses most of the explanation (w03.png, w04.png) | With Voice off, show the full step text in the panel under the controls |
| 24 | Medium | P4 | Watch steps 10-11, symbols list, Practise skills 1, 2 and 5 | The entropy formula is given for "a gas" and never says ideal gas; constant cp appears only in Explain again; the valve problem says "No heat or work crosses, so its temperature stays", which is true only for an ideal gas with negligible velocity change | State "ideal gas, constant cp" beside the formula, in the symbols list and in the skill 1 intro, and add "treat the air as an ideal gas" to the valve and pipeline problems |
| 25 | Medium | P4 | Watch step 9, power bar | The 13 MW block is labelled "wake, hot exhaust, entropy", which lists entropy as an amount of energy in MW | Relabel it "wake, hot exhaust, losses" or "work lost to entropy made" |
| 26 | Medium | P4 | Practise, numeric skills | The intro says "Keep 4 figures in every step" while the answer box says "keep full precision until the last step", two conflicting rules in a small difference of large numbers | Use one rule in both places, for example "keep at least 4 figures in every step" |
| 27 | Medium | P5 | Watch step 5, wrong choice | Focus jumps to the first remaining choice, hidden under the header, and it is the correct answer, so a second Enter picks it unseen (w5b.png) | Move focus to the feedback text, as the Do question already does, and keep it in view |
| 28 | Medium | P5 | Watch steps 7 and 8, wrong typed answer | Focus stays in the answer box but the page scrolls it off screen or under the header, so the learner cannot see where they are typing (w7b.png, w8b.png) | Scroll so that both the box and the feedback are visible, or give the box priority |
| 29 | Medium | P5 | Practise, heading structure | The only heading is 3 · Practise; skill name, question, worked example and Your turn are plain text, so heading navigation cannot reach the problem | Make the skill name and each question an h3, as Watch and Do already do |
| 30 | Medium | P5 | Watch captions at 200% zoom | The caption box shows three lines, for example 72 px of 384 px at step 10, so a muted learner must scroll on most steps (w10.png) | Let captions grow into the picture column, or point zoomed readers to the Transcript at the start |
| 31 | Medium | P5 | Review, result screen | The intro promises a link to the lesson if you miss one, but the missed topic Temperature rise from the work is plain text with no link (07-review-end.png) | Add the missing back link for the t1 skill |
| 32 | Medium | P5 | All parts, focus style in Windows high contrast | Focus uses outline none plus box-shadow and the player and unit CSS has no forced-colors rule, so the ring should vanish in high contrast mode; read from the CSS, not tested live | Use a transparent outline with the shadow, or add a forced-colors outline |
| 33 | Medium | P6 | Practise, t2.ds turbine, valve and cooler boxes | The ± button appears only beside boxes that can take a negative value, so its presence gives away the sign that these problems test | Show ± on every signed number box, or on none on a laptop |
| 34 | Medium | P6 | Watch step 2, guess | Choosing "The energy gets used up inside the engine" gets only a restatement of the second law; the rebuttal written in lesson.js is never shown for guesses | Show the chosen option's whyNot text before the general explanation |
| 35 | Medium | P6 | Practise, t2.derive first problem | The example headed "the same method" solves for Th by dividing, but Your turn needs k ln x = ln(x^k) and undoing an ln, which no worked line shows | Pair each problem with an example that uses the same algebra move, with an ln example before an ln problem |
| 36 | Medium | P6 | Watch steps 10 and 11 | ln, cp, R and the full entropy formula arrive in one long scrolling caption, then the learner must do the whole two-term calculation with no worked numbers first | Split step 10 in two and work one term with numbers before asking for the fan |
| 37 | Medium | P6 | Review | It checks temperature rise and unit conversion but not logarithms or powers, which most of the entropy work depends on | Add one short check on ln of a ratio, including a ratio below 1, and on a fractional power |
| 38 | Medium | P6 | Do, after the prediction | The natural midpoint guess of 544 K gets "a wrong method can give the right number by chance. So check a boiler at 564 K", which is confusing, and the page then works out the learner's own 544 K result for them | Keep the learner's own temperature and check the heat and the share separately, or explain the change in plain words |
| 39 | Medium | P6 | Watch step 12, after two wrong choices | The feedback says "Not quite" and gives 326.6 K and 330.4 K but never names "A little cooler" as the answer, and the wrong choice stays highlighted | Start with "The answer is: a little cooler" and highlight that option |
| 40 | Medium | P3 | Watch step 10, entropy of a gas | The derivation of cp ln(T2/T1) - R ln(p2/p1) is only prose in a three-line caption box behind "Explain again, slower", and the reversible-path condition dS = dQ_rev/T is never written | Add a clearly labelled "Where this comes from" panel with the derivation set out line by line and the reversible condition stated |
| 41 | Medium | P3 | Do, explanation after the answer | The optimum is handed over as "takes calculus" and Tb = sqrt(800 x 288.15), with no derivation shown or asked for, although it is the most exam-like step in the task | Add an optional step to derive Tb from dW/dTb = 0, with a worked solution |
| 42 | Medium | P3 | Practise, progression and home page time | Every new problem type is guided first with no way to test out, so seven problems came before the first that could count; the home page says "6 skills · 15 min" but Practise says 60 to 90 min | Offer "try it on my own first" for each type, and show the real total time on the home page |
| 43 | Medium | P3 | Practise, Entropy change of a gas, guided step "Pressure term" | Entering -274.3, meaning -R ln(p2/p1), was marked a miss and forced a repeat of the problem type, because the label does not say which sign is wanted | Label the step "R ln(p2/p1), without the minus sign", or accept the signed term with a free reminder |
| 44 | Medium | P13 | Do, after the last correct answer | Focus jumps to the Back to Practise button and scrolls the roughly 650 px explanation off the screen, so only its last paragraph is seen (d5.png) | Keep the view at the start of the explanation and do not move focus to the end card |
| 45 | Medium | P13 | Watch step 3, tea film | The narration says to play the film backwards but the picture is six small still frames, so the key idea is told and not shown | Animate one larger cup cooling, then run the same animation in reverse |
| 46 | Medium | P13 | Watch step 2, guess | Choosing "The energy gets used up inside the engine" gets only the general second-law answer; the specific reply already written in the lesson data is not shown | Show the matching whyNot text after a wrong guess, before the general explanation |
| 47 | Medium | P13 | Watch captions on a phone, muted | Only three caption lines show; step 10 has 264 px of text in a 72 px window, so reading competes with watching the picture | Split long narration into shorter caption lines timed with the picture, or let the caption box grow |
| 48 | Medium | novice | Unit page, Practise card | Card says "6 skills · 15 min" but Practise itself says all six take about 60 to 90 min, and that line is folded behind More | Say "15 min per skill, 6 skills" on the card |
| 49 | Medium | novice | Watch step 10 | Densest step: the caption is cut off at "ln, a calculator key that", hiding the meanings of ln, cp and R, and step 11 then asks for the full two-term calculation with no worked example | Split the step in two and show one small worked ln example before the question |
| 50 | Medium | novice | Practise, skill 1 | After seven problems, five right first try, the main progress circles still showed zero of three because guided answers do not count | Make types-done the main visible progress until own-work problems start, or fill a circle partly for guided clean answers |
| 51 | Medium | novice | Review, question 1 | The Not yet message is partly covered by a pinned answer box that shows only °C with no step name, so two boxes compete and the first action is unclear | Pin only the current step's box, label it, and scroll feedback into view |
| 52 | Low | P1 | Practise, picture area | The cruise fuel picture stays on most of the screen for valve, cooler and turbine problems, while the work is squeezed into the narrow side panel | Show a simple picture of the current machine with its in and out values |
| 53 | Low | P1 | Watch step 11, calculator | At 1280×800 the calculator opens below the visible area, so only its input line shows and the ln key is hidden (w11calc.png) | Scroll the whole calculator into view when it opens |
| 54 | Low | P1 | Watch step 2, guess feedback | Choosing The energy gets used up gets a general answer that never says that energy is not used up | Add one sentence that answers the chosen guess directly |
| 55 | Low | P2 | Practise skill 6 | A missing closing bracket in a lower-case formula gets "Type temperatures with a capital T", but the same lower-case formula is accepted once the bracket is added | Check brackets first and say "A bracket is not closed" |
| 56 | Low | P2 | Do task on a phone | If the panel is already at full height from Practise, the area picture that explains the trade-off is hidden behind it and nothing mentions it | Drop the panel to half height when the live model opens, or put the picture inside the panel |
| 57 | Low | P2 | Practise skill 1, sign slip in a guided step | Feedback "Out over in: 2 ÷ 1" reads as the numbers 2 and 1 | Write "T₂ ÷ T₁" or "p₂ ÷ p₁" |
| 58 | Low | P2 | Review end | Intro promises a link to the lesson if you miss one, but "Temperature rise from the work" is plain text, and one missed question is called "The others" | Make it a link to t1 and fix the singular |
| 59 | Low | P4 | Watch step 10, warming and squeezing bars | The entropy-made block is drawn at about 37 % of the squeezing bar, while the fan's real figure is about 9 %, and the screen does not say it is enlarged | Add "not to scale" or "extra enlarged" to the picture |
| 60 | Low | P4 | Watch step 12, thermometers | The scale starts at 288 K with no ticks or label, and the blue side bars are unlabelled, so the relative heights mislead | Mark the inlet temperature at the base of the scale and label or remove the side bars |
| 61 | Low | P4 | Watch step 11, fan question | T₁, T₂ and the pressure ratio are total values, but the question does not say so; it is only in Explain again and the symbols list | Add "(total values)" to the question |
| 62 | Low | P4 | Practise skill 4, steam power station | The peak steam temperature is used as the hot side with no caveat, although most heat enters cooler water and steam; the jet version of the problem does carry this caveat | Add "most of the heat goes in at lower temperatures, so the true limit is lower" to the steam sense check |
| 63 | Low | P4 | Watch step 10, narration | "cp is the heat that warms one kilogram by one degree" leaves out constant pressure, the condition that separates cp from cv | Say "at constant pressure" in the narration |
| 64 | Low | P5 | Calculator in Watch at 200% zoom | The keypad spills past its card to the right and the divide and delete keys are squeezed to thin slivers (calc3.png) | Let the key grid shrink evenly or reflow to fewer columns |
| 65 | Low | P5 | Practise skill 6, symbol keys | Fifteen symbol keys sit in the Tab order before Hint, and the unknown-symbol message lists the allowed operators without ln although the task uses it | Make the keypad one Tab stop with arrow keys, and add ln to the message |
| 66 | Low | P5 | Do, slider buttons and ending | -100 and +100 wrap onto two lines, and after the last answer focus jumps to Back to Practise with the start of the long explanation scrolled out of view (d9-mini-focus.png, d11.png) | Stop the labels wrapping, and move focus to the start of the explanation |
| 67 | Low | P5 | Unit page, parts list | Watch says 4 min and Practise says 15 min, but the parts themselves say about 12 min and 60 to 90 min | Show the full time in the list, for example 12 min with questions and 15 min per skill |
| 68 | Low | P6 | Unit page, parts list | The card says Practise is 15 min and Watch is 4 min, while the text says all six skills take 60 to 90 min and Watch takes about 12 min with its questions | Show "15 min per skill" and "about 12 min" on the cards |
| 69 | Low | P6 | Practise, repeat of a missed type | A pipeline problem with new numbers says "You had missed this problem before" and does not count because "a fresh one will", although the numbers were fresh | Say "you missed this type before" and explain why this one does not count |
| 70 | Low | P6 | Practise, stage picture | The fuel and thrust picture fills most of the screen during compressor, valve, cooler and turbine problems and helps with none of them | Show a simple sketch of the current machine with its in and out values |
| 71 | Low | P3 | Practise, Exit temperature of a perfect machine | Cold-air cp is used at a pressure ratio of 12.1 with no comment, although Watch warns that constant cp fails across a whole compressor | State "assume constant cp" in the problem and add one line on the size of the error |
| 72 | Low | P3 | Practise, laptop layout | The 17 MW picture fills about 70 % of the screen during practice and has nothing to do with the problem, which sits in a narrow column | Show a sketch or T-s diagram of the current machine, or widen the problem column |
| 73 | Low | P13 | Practise on a phone | The unrelated 17 MW picture fills the area above the half-height sheet on every problem, leaving little room for the question | Open Practise with the sheet at full height, or show a picture of the machine in the problem |
| 74 | Low | novice | Practise, skill mastered message | Only Next problem is offered, which leads straight into skill 2, although the page advises one skill per sitting | Add a "Good place to stop, see you tomorrow" choice beside Next problem |
| 75 | Low | novice | Review, question 1 | The first task of the unit is a three-step problem labelled Exam, which is a discouraging start for a rusty beginner | Start with the easier unit conversion question |
| 76 | Low | novice | Practise and start of Do | The large left picture stays the 26.5 MW jet engine during valve and cooler problems and the power station task, so most of the screen does not help | Show a simple picture of the machine in the question |
| 77 | Low | novice | Watch step 7 | The answer box placeholder "e.g. 1 - …" gives away the start of the formula the learner is meant to find | Use a neutral placeholder |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, temperature rise from the work \| wrong \| 0.522 J/kg, forgot that MW means a million watts
  - Review 2, unit conversion \| right \| 280.8 km/h
  - Watch 2, guess why not all \| wrong \| today's engines are just not good enough yet
  - Watch 5, has the cooler broken the law \| right \| no, the water gains more
  - Watch 7, share that becomes work \| wrong \| Tc/Th
  - Watch 8, least heat that must leave \| wrong \| 22.6 MW, gave the work instead of the waste heat
  - Watch 11, fan entropy rise (exit question) \| right \| 11.7 J/(kg·K), using the page calculator
  - Watch 12, perfect fan's air \| right \| a little cooler
  - Skill 1, air compressor, worked example \| right \| 92.5
  - Skill 1, air compressor, guided \| right \| 368.6, 285.1, 83.5
  - Skill 1, valve, guided \| wrong \| +0.5555, ratio upside down
  - Skill 1, gas compressor, guided \| right \| 76.1
  - Skill 1, cooler, guided \| right \| falls by 253.9
  - Skill 1, turbine, guided \| wrong \| -752.8, added the two terms
  - Skill 1, valve again, guided \| right \| 416.9
  - Skill 1, gas compressor, on my own \| right \| 96.5
  - Skill 1, turbine again, guided \| right \| 57.7
  - Skill 1, cooler, on my own \| right \| 251.4, typed with a minus sign and accepted
  - Skill 1, valve, on my own \| right \| 303.1, skill mastered
  - Skill 2, perfect compressor, worked example \| right \| 613 K
  - Skill 6, source temperature formula \| wrong \| Tc*(1-W/Qh)
  - Skill 4, jet engine, worked example \| right \| 48.2 MW
  - Skill 4, jet engine, guided \| right \| 0.8429 then 50.2 MW
  - Skill 4, truck exhaust, guided \| wrong \| 0.0411, used °C instead of kelvin
  - Skill 4, steam power station, guided \| right \| 0.641 then 1,147 MW
  - Skill 3, house heat loss, worked example \| right \| 1.31 W/K
  - Do, prediction of best boiler temperature \| wrong \| 700 K, thought hotter was better
  - Do, heat per kilogram \| wrong \| 114800, gave J instead of kJ
  - Do, work per kilogram \| right \| 67.5 kJ/kg
  - Do, best boiler temperature after the model \| right \| 480 K
  - Do, why hotter is not better \| right \| a hotter boiler catches less heat
- Stuck points:
  - Review 1 \| Entered megawatts as watts; the Not yet message named the slip, and I used Show how for the next step
  - Watch 7 \| Gave the share that leaves; the feedback said to take it from 1, and I opened both hints before fixing it
  - Skill 1, turbine \| Lost track of the double minus; the message "You added the two terms" fixed it
  - Skill 6, source temperature formula \| Could not rearrange to get Th; the feedback and the one hint got me to Tc/(1-W/Qh)

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 6 | 8 | 6 | 6 | 8 | complete | 1 | $2.68 | `768b78abb063` |
| P2 | 7 | 8 | 6 | 5 | 7 | complete | 1 | $3.37 | `a2989a05c9e1` |
| P4 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $2.04 | `9c2a1641c5aa` |
| P5 | 7 | 8 | 7 | 6 | 8 | complete | 1 | $2.98 | `ca515c82bc91` |
| P6 | 7 | 8 | 7 | 7 | 8 | complete | 1 | $3.24 | `da948838c191` |
| P3 | 8 | 6 | 7 | 7 | 8 | complete | 1 | $2.84 | `fff466680bb2` |
| P13 | 6 | 8 | 6 | 5 | 9 | complete | 1 | $1.55 | `47c4f1fc6fa6` |
| novice | 7 | 9 | 7 | 7 | 9 | complete | 1 | $2.62 | `a58ace197945` |

### Status of round 2’s findings

33 fixed · 7 gone with the new player · 35 kit change requests (shared code or another unit) · 2 kept. The wording still needs the owner’s sign-off.

| # | Status | Note |
|---|---|---|
| 1 | fixed | Step 10 is now two steps: the bars in words, then the formula with one worked line in round numbers (95 − 75 = 20). The step 12 card says what ln, cp and R are. |
| 2 | gone | Checked with right answers at 390×844, 1366×768 and 640×400 (200 % zoom): “Problems finished” and “Types of problem done” moved after each of the two problems solved. It still does not say how many are left at least. |
| 3 | fixed | In our boxes, as before, now by the player’s own reminder (LP.fewFigures) and its soft rounding message. The Review skill t1.dT: 0 of 6,600 boxes count a right 2-figure answer as a miss (it was 1,494). test/routes.mjs, part (g). |
| 4 | gone | Review and Practise open at full height on a phone; the question is readable, also with the keyboard open (390×460). |
| 5 | gone | At 640×400 and 640×360 no answer row is pinned over the question, and the picture steps back. |
| 6 | gone | The step’s name stays with its box at 640×400 and 640×360. |
| 7 | gone | All four slider buttons show the 3 px focus ring at 390, 1366 and 640 wide. |
| 8 | fixed | With the new player: on your own, only the final answer is asked for; the named steps come back after a miss. The exam depth problems ask for their two results. |
| 9 | gone | At 1366×768 with every step open, no row is pinned: each box has its name and its Check in view. |
| 10 | gone | As #9. |
| 11 | fixed | An optional exam depth part, in its own commit: the skill t2.exam (a compressor, a turbine and a fan test, each from measured values to lost work), a T-s diagram, and a definition of isentropic efficiency. It does not count toward mastery. The unit page says c5 teaches isentropic efficiency in full. The chained problem first added to t2.lost is out again. |
| 12 | fixed | As #1. The step 12 card says it can be skipped. |
| 13 | fixed | The model opens straight after the prediction. The two hand calculations sit under it and are still needed to pass. The page says to skip the numbers if you want only the story. |
| 14 | fixed | "Explain again" is shorter than the step and has no symbols (step 10) or only the worked line (step 11). |
| 15 | fixed | The unit home says "6 skills · 60 to 90 min". It can print only one time, so "15 min per skill" is on the authored page. Kit change request: a "per skill" time on the home. |
| 16 | kit | As #5 and #6. |
| 17 | kit | Message after a mastered skill, practice.js. |
| 18 | kit | Label of Show how, practice.js. |
| 19 | fixed | Says T₂ ÷ T₁ or p₂ ÷ p₁. |
| 20 | kit | The end of Review has no link, practice.js. While the answer is wrong, the link is there. |
| 21 | kit | Progress rules, practice.js. The page gives 60 to 90 min for all six. |
| 22 | kit | practice.js. |
| 23 | kit | Caption box. |
| 24 | fixed | "Ideal gas, constant cp" is in three skill intros, the symbols list, the recap and the valve and pipeline problems. |
| 25 | fixed | The bar says "losses". |
| 26 | kit | Our text now says "4 figures or more", which no longer contradicts it. The other text is shared. |
| 27 | kit | Focus after a wrong choice, player.js. |
| 28 | kit | Scroll after a wrong answer, player.js. |
| 29 | kit | No heading for the question, practice.js. |
| 30 | kit | Caption box. |
| 31 | kit | As #20. |
| 32 | kit | Focus style, player.css and unit.css. |
| 33 | kit | practice.js shows ± only where the answer is negative. |
| 34 | kit | The player does not show the reply to a guess. Our general answer now starts with "Energy is never used up". |
| 35 | fixed | The worked example now uses the same algebra as the problem: the three problems that undo an ln are one family. The valve formula gave way to a perfect turbine for this. |
| 36 | fixed | As #1. |
| 37 | kept | No built skill covers logs or powers, so Review has nothing to draw from. |
| 38 | fixed | Says plainly why the check moves to another boiler, and no longer works out the learner’s own. |
| 39 | kit | Feedback after two wrong choices, player.js. |
| 40 | fixed | Set out line by line on the unit page, under Learning outcomes, with the reversible condition. |
| 41 | fixed | A short closed derivation of Tb after the explanation. |
| 42 | kit | Trying a new type alone first, practice.js. The time on the home is fixed (#15). |
| 43 | fixed | The box is called "Pressure term, before its minus sign". |
| 44 | fixed | It was ours. The focus now goes to the first line of the explanation. |
| 45 | kept | A new moving picture, not a small change. |
| 46 | kit | As #34. |
| 47 | kit | Caption box. Step 10 is split, so its caption is shorter. |
| 48 | fixed | As #15. |
| 49 | fixed | As #1. |
| 50 | kit | As #2. |
| 51 | kit | As #5 and #6. |
| 52 | kit | Practise shows the unit’s own picture. A skill can bring one (skill.stage), but that means new pictures: the lead decides. |
| 53 | kit | Calculator position, player.js. |
| 54 | kit | As #34. |
| 55 | fixed | It was ours: the capital-T note came before the bracket check. Now the bracket is named first. |
| 56 | kit | Sheet height when the model opens, unit.js. |
| 57 | fixed | As #19. |
| 58 | kit | As #20. "The others" is shared text. |
| 59 | fixed | The picture says "not to scale". |
| 60 | fixed | The base of each scale says "in: 288 K". |
| 61 | fixed | The question says "total values". |
| 62 | fixed | Added to the steam problem’s sense check. |
| 63 | fixed | Says "at constant pressure". |
| 64 | kit | Calculator grid. |
| 65 | kit | One Tab stop belongs in the shared keypad. The message that leaves out ln is in practice.js. |
| 66 | fixed | It was ours: the focus as in #44, and the button labels no longer wrap. |
| 67 | fixed | As #15. Watch says 12 min. |
| 68 | fixed | As #15. |
| 69 | kit | practice.js. |
| 70 | kit | As #52. |
| 71 | fixed | The problem says "assume constant cp", and the sense check gives the error: up to about 1.5 %. |
| 72 | kit | As #52. |
| 73 | kit | As #4 and #52. |
| 74 | kit | As #17. |
| 75 | fixed | It was ours: the unit conversion now comes first. |
| 76 | kit | As #52. |
| 77 | fixed | The placeholder is gone. |

## Round 3 · attempt 1 · FAIL

- Date: 2026-12-23 · model: opus · prompt hash: `21e01e9824be` · cost this run: $22.64
- Panel: P1 P2 P4 P5 P6 P3 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t2.html (b825f98fbb18)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 7, the ceiling derivation | After two wrong tries, "Show worked solution" only states W/Qh = 1 − Tc/Th plus commentary; the step Qc/Qh = Tc/Th is missing and sits under a separate "Explain again, slower" link (22-s6sol.png) | Show the solution as three short lines: W/Qh = 1 − Qc/Qh; Qh/Th = Qc/Tc gives Qc/Qh = Tc/Th; substitute |
| 2 | High | P5 | Practise, all skills, worst in skill 6 | Focus and scroll land on the question, so the skill intro and the whole worked example sit above the visible area with no cue; the only heading in Practise is "3 · Practise" | Add headings for the skill, the worked example and "Your turn", and on a new skill put focus on the skill heading |
| 3 | High | P6 | Practise, skill t2.ds mastery rule | All 5 types were marked done from guided problems with named steps; I then missed the cooler on my own and was told "This type of problem stays done", and the skill was mastered without a clean solo cooler or any solo factory compressor | Count a type as done only after a clean answer on your own, and reopen a type when its first solo try is missed |
| 4 | High | P3 | Unit home, Exam depth | The T-s diagram, isentropic efficiency and chained exam problem sit in Exam depth, but the unit home, Practise and Do have no link to it; the only link is on the Unit mastered screen after all six skills, so I had to type #deep | Add Exam depth as a visible optional fifth row on the unit home, open from the start, and link it from the end of the Do |
| 5 | High | P13 | Watch step 7 (derive the ceiling) | Straight after the entropy-dots picture a no-maths viewer must type a formula for W/Qh; the "Only here for the story? Skip this one" line appears only at step 12, after two maths questions, so this is where I would leave | Offer the story route from step 7 with a visible button that reveals the answer and a one-line picture explanation, then continues |
| 6 | Medium | P1 | Watch step 12, fan entropy exit question | The question is 11 lines of bold text mixing data, definitions, rounding rules and the ask, with the skip offer last (28-s11.png) | Put the values in chips as Practise does, keep one bold question sentence, and make the skip offer a separate small line |
| 7 | Medium | P1 | Practise skill 6, Rearrange the formulas | The worked example hides several moves in "Divide by Qh and rearrange" and "Solve for Th", and the first own formula had seven symbols although an easier one exists in the pool (49-derive.png) | Write one algebra move per line and always start with the easy Qc = Qh × Tc/Th form |
| 8 | Medium | P1 | Practise skill 1, progress and pacing | The clean circles stayed empty for seven finished problems and mastery took ten after one slip, so "15 min or so" looks short for a rusty learner | Show one bar for the whole skill that moves on every finished problem, and give a time range based on the real problem count |
| 9 | Medium | P1 | Practise, skill mastered screen | The intro advises one skill per sitting, but at mastery the only buttons are "Next skill" and "Skip to the design task" (47-mastered.png) | Add "Good place to stop: progress saved, next time starts at skill 2" with a "Stop for today" button |
| 10 | Medium | P1 | Do, after finding 480 K | Several dense paragraphs on calculus, the 249.8 kJ/kg limit, multi-pressure boilers and the pinch appear above the two calculations still needed to pass | Keep two sentences, fold the rest under "More", and put the pass step directly below |
| 11 | Medium | P2 | Practise, skill 4 The heat-engine ceiling, guided step 1 | Typing 84% in the box "Ceiling, between 0 and 1" gives "this answer has no unit: type the number alone"; typing 84 is then marked wrong as a percentage, so following the first message causes a second miss and another guided problem | Accept 84% as 0.84, or reply once with "as a plain number that is 84 ÷ 100" and do not count it as a miss |
| 12 | Medium | P2 | Practise, all number skills | A perfect run of skill 2 takes 9 problems and the three clean dots stay empty for the first 6, because every new type is guided first; an impatient student sees no progress and quits | Show one progress bar that moves with every clean answer, and let a learner with clean answers try a new type on their own straight away |
| 13 | Medium | P2 | Watch step 12, the fan question | About ten lines of bold text hold T1, T2, cp, R, the pressure ratio, definitions and rounding rules; after a wrong answer most of the numbers scroll off the phone screen | Put the values in chips as Practise does, cut the question to two short sentences and move the definitions to a hint |
| 14 | Medium | P2 | Do, after the hand check | With 480 K already marked right, finishing the hand check still says "Is there a better temperature? Find the best one with the model above", while the step really left is the unanswered why question higher up | If the best temperature is already found, say "One step left: answer the why question above" and link or scroll to it |
| 15 | Medium | P4 | Watch steps 6 and 9 (The ceiling) | The closed-cycle heat-engine model is applied to ESN 011 without saying so: "It must go out with some heat, into the cold air" and "only heat can carry it through". A jet engine is open and its entropy leaves mainly in the exhaust gas; step 9 also draws the 3.9 MW as separate from the "hot exhaust", and chapter 4 has flowing air carrying entropy | Say that a jet is an open engine whose entropy leaves in the exhaust, that the outside air closes the cycle by cooling it, and that 3.9 MW is the least heat in that step; change "only heat" to "only heat, or the gas itself"; add a line in Sources |
| 16 | Medium | P5 | Watch step 12, the exit question | At 200% zoom focus goes to an answer box at y470 in a 450-high window, so the box and its focus ring are off screen below a long bold question | Shorten the question by moving the cp, R and ln explanations into a values list, and scroll the focused box into view |
| 17 | Medium | P5 | Watch step 12, after a rounded answer | Typing 12 gives the free "Close" note but moves focus from the box to the note, so typing 11.7 does nothing; after "Not yet" focus stays in the box | Keep focus in the answer box with its text selected for soft notes too |
| 18 | Medium | P5 | Watch, returning to the page | The "Pick up where you left off?" card is not announced and sits before the focused heading; Resume is six Shift+Tabs back while Tab goes to Play | Move focus to the card when it appears, or place it after the heading and announce it |
| 19 | Medium | P5 | Unit home and Do page | Neither page has a link to the optional Exam depth part; I reached it only by typing the #deep address found in the source | Add an "Exam depth (optional)" row under the four parts on the unit home |
| 20 | Medium | P5 | Watch step 5, after a wrong choice | Focus jumps to the first choice, which is half hidden under the sticky parts bar | Add enough scroll margin to clear the bar, or move focus to the feedback |
| 21 | Medium | P6 | Watch step 10, entropy of a gas | "Squeezing it, on its own, lowers its entropy" is asserted with no reason in the step or in Explain again; the derivation sits in a closed panel on the unit page | Add one sentence of reasoning, such as squeezing at constant temperature pushes heat out and entropy leaves with it, and link to the derivation |
| 22 | Medium | P6 | Do, finding the best boiler | The slider prints the work at every temperature, so 480 K is found by picking the largest number, and the hand check covers only one boiler, so the learner never calculates the trade-off | Have the learner work out heat, share and work for a second boiler on the other side of the best point and say which factor won before the readout shows it |
| 23 | Medium | P6 | Practise, skill t2.derive, problem solving for Th | The badge says "Formula · first step shown" but only a general method sentence appears and no first step (d2.png) | Show the real first step, W/Qh = 1 − Tc/Th, or change the badge when the first line is left out |
| 24 | Medium | P6 | Watch step 5, cooler question after two wrong choices | The feedback says "Not quite" and explains, but never marks the right option and never answers the second wrong choice, "the law only applies to engines" (w5b.png) | Highlight the correct option, start with "The answer is", and show the reply to the option chosen |
| 25 | Medium | P3 | Watch step 13, skill 2 and notation table | The isentropic relation is only written with the power R/cp; gamma and (gamma-1)/gamma never appear, so it does not match lecture notes or exam formula sheets | Add one line and a notation row saying R/cp = (gamma-1)/gamma, about 0.286 for cold air |
| 26 | Medium | P3 | Practise, progression | Every new problem type is guided first with no way to test out; with two slips I did 8 worked or guided problems in skill 1 before the first one on my own, and guided answers do not count | Offer Try it on my own first for each type, and count a clean answer |
| 27 | Medium | P3 | Practise, Entropy change of a gas, cooler | Only the air's entropy fall is calculated; the claim that the water gains more is never worked out, and no problem combines a changing gas stream with heat crossing to a coolant | Add a cooler problem that finds the total entropy made from the gas term plus Q/T of the coolant |
| 28 | Medium | P3 | Practise, The heat-engine ceiling, truck exhaust | Exhaust is treated as heat at one temperature of 465 °C with no stated assumption, while the Do teaches that exhaust cools as it gives up heat and so has a lower limit | State the constant-temperature assumption in the problem and add a sense-check line pointing to the Do |
| 29 | Medium | P13 | Watch steps 7, 8 and 12, phone | The page says "Press › again to skip it" but the › button is scrolled out of sight above the question card (y = 447, visible area starts near 508), and step 12 says "Skip this one" with no skip button | Put a Skip button inside the question card, next to Check or in the "Try to answer first" note |
| 30 | Medium | P13 | Watch step 7, Show worked solution | The worked solution only states W/Qh = 1 − Tc/Th and comments on it; the two lines that produce it are only in the hints and "Explain again, slower" | Show the working: W = Qh − Qc, then Qc/Qh = Tc/Th, so W/Qh = 1 − Tc/Th |
| 31 | Medium | P13 | Watch steps 11 and 12 | cp, ln, R and Δs all arrive in one narration, followed by a dense calculation; the story payoff (3.2 of 40.5 MW lost) waits until step 14 | Tell story viewers at step 11 that they can jump to the lost-work picture, or tease the 3.2 MW before the formula |
| 32 | Medium | P13 | Watch step 3 (tea film) | The narration says "play the film backwards" but the picture is six small still frames revealed in turn, so the most memorable idea never moves | Animate one large cup cooling, then run the same animation in reverse with a rewind mark |
| 33 | Medium | novice | Do, after the last answer | About 20 lines of explanation (calculus, 249.8 kJ/kg limit, several boilers, the pinch) fill the screen and "Design task passed ✓" sits below them, off screen (d07.png) | Show the pass message first with a two-line reason, and fold the rest under "Read more" |
| 34 | Medium | novice | Practise, skill 1 | Seven problems finished and the dots still read ○○○, because guided answers do not count; the every-type condition is hidden behind "More", and mastery took 10 problems | Give guided types their own visible progress marks and state the expected number of problems at the start |
| 35 | Medium | novice | Watch, step 12 | The exit question is 11 lines of bold text mixing data, definitions, rounding rules and a skip offer, with the question in the middle (w12calc2.png) | Put the question first in bold, the data as chips as in Practise, and rounding and skip in small text |
| 36 | Medium | novice | Practise, skill 6, problem 2 | Labelled "first step shown", but only the starting equation and a general method appear, and undoing an ln is a big jump for someone rusty (p51.png) | Show a real first step, such as ln(p2/p1) = (cp/R) ln(T2/T1) |
| 37 | Low | P1 | Practise skill 1, after a slip | One log-for-ln slip gave the same factory compressor a third time with the same 2.6 pressure ratio, which feels like a repeat | Change the machine or at least the pressure ratio when a type is repeated |
| 38 | Low | P1 | Watch step 13, perfect fan answer | The reply to a simple cooler-or-hotter choice also introduces "A number in front of ln becomes a power inside it" and a new formula, with no example (31-s12done.png) | Keep the reply to the idea and temperatures, and move the ln rule to skill 2 with a number example |
| 39 | Low | P1 | Watch step 14, lost work | The fan shows 40.5 MW at take-off after the lesson used 26.5 MW as all the fuel power at cruise, so it looks impossible at first (32-s13.png) | Add a short on-screen note that take-off burns far more fuel than cruise |
| 40 | Low | P1 | Practise intro | "A good first sitting is one skill: the first" still shows during skill 2 and after all six skills are mastered (50-skill6end.png) | Update or hide the intro once skill 1 is mastered |
| 41 | Low | P1 | Unit mastered page | "Next review: tomorrow, 6 skills" gives no time, so it sounds like another long session (66-progress.png) | Add the expected minutes for the review |
| 42 | Low | P2 | Practise, skill 6 Rearrange, second guided problem | The label says "Formula · first step shown" but the T2 problem shows only a general Method line and no first step | Show the first line, or change the label when it is left out |
| 43 | Low | P2 | Practise, skill 6 Rearrange | Using log instead of ln in the lost-work formula gets only "Check it line by line", although the number skills name this mistake | Add a named message for log in place of ln in formula answers |
| 44 | Low | P2 | Watch step 8, number question | After a right answer the box stays editable, and pressing Enter on a new number changes "Right" to "Not yet" | Lock the box once the answer is right, as Practise does |
| 45 | Low | P2 | Do, final explanation | "That is the middle of the two temperatures" follows a sentence about cooler boilers, so it is unclear that it means the learner's prediction | Write "Your prediction, 550 K, is about the middle of the two temperatures" |
| 46 | Low | P2 | Exam depth | The unit text mentions an optional exam depth part, but no visible link was found on the unit home, Practise or Do; it opened only by typing the #deep address | Add a small optional Exam depth row under the four parts |
| 47 | Low | P2 | Review, worked solution of the temperature-rise question | The dot of the mass-flow symbol drifts to the right of the m in the code-style font | Use a font that places the dot correctly, or draw the symbol separately |
| 48 | Low | P4 | Practise skill 4, geothermal problem | The sense check says a real plant wins less "because every part of it makes entropy", but the hot water also cools as it gives up heat, so 1 − Tc/Th at the inlet temperature is out of reach even with perfect parts; the steam problem and the Do task explain this and this one does not | Add: "The water also cools as it gives up its heat, so the true limit is lower" |
| 49 | Low | P4 | Watch step 14, Explain again | "burning releases the fuel's energy as heat into much cooler gas" gives a doubtful reason for the combustion loss: cooler than what is not stated, and chemical energy has no temperature | Say that burning is an uncontrolled, one-way reaction that turns well-ordered chemical energy into heat at a limited gas temperature |
| 50 | Low | P4 | Watch step 14, picture | The label "fan: 40.5 MW" reads as the whole fan's power, but it is the bypass stream only; only the narration says so | Label it "fan, bypass air: 40.5 MW" |
| 51 | Low | P4 | Do, explanation after a prediction of 544 K | "That is the middle of the two temperatures" follows a sentence about cooler boilers, so "That" has nothing to refer to | Write "Your prediction, 544 K, is the middle of the two temperatures" |
| 52 | Low | P5 | Do, explanation question | After a wrong choice focus goes to the feedback text, but in Watch it goes to a choice, so the keyboard behaviour is not predictable | Use one focus rule after a wrong choice everywhere |
| 53 | Low | P5 | Do, answer boxes | The accessible names leave out the unit, for example "Best boiler temperature Tb =" without K and the heat box without kJ/kg, although Practise boxes include it | Add the unit to each accessible name, as Practise does |
| 54 | Low | P5 | Do, hand calculation done after the best point | With 480 K already marked right, the feedback still says "Is there a better temperature? Find the best one with the model above" | Show that prompt only while the best temperature is unanswered |
| 55 | Low | P5 | Review, check 2 of 2 | The last button says "Next problem" although none is left; I moved on without pressing it and Review stayed "Up next" | Label it "Finish review" and record the result as soon as the last answer is right |
| 56 | Low | P5 | Do, before the prediction | The picture and its description still show ESN 011's fuel and thrust from the hook, not the exhaust and boiler in the task | Show the exhaust and boiler picture from the start |
| 57 | Low | P5 | Parts bar and unit home, light theme | The small part numbers measure 4.25 to 1 at 14 px, just under the 4.5 to 1 minimum | Darken the numbers slightly |
| 58 | Low | P6 | Do, final explanation after a midpoint prediction | "A cooler one gets a poorer share of more heat. That is the middle of the two temperatures." The word "That" has lost its link to my 544 K guess (do3.png) | Write "Your prediction, 544 K, is the middle of the two temperatures" |
| 59 | Low | P6 | Practise, cooler problem | "By how much does each kilogram's entropy fall?" gives away the sign, which is the misconception this problem could test | Ask for Δs with its sign, as the other types do |
| 60 | Low | P6 | Practise, stage picture | The fuel and thrust picture stays beside the compressor, valve, cooler and turbine problems and helps with none of them | Show a simple sketch of the current machine with its inlet and outlet |
| 61 | Low | P3 | Practise and Exam depth, pictures | Practise shows the 17 MW picture for every problem, and Exam depth keeps the compressor T-s diagram for its turbine problem | Show a T-s sketch for the current machine, at least a turbine version in Exam depth |
| 62 | Low | P3 | Do, explanation after the best temperature | After a prediction of 544 K the text reads A cooler one gets a poorer share of more heat. That is the middle of the two temperatures, so That points at nothing | Start the sentence with Your prediction, 544 K, is the middle of the two temperatures |
| 63 | Low | P13 | Practise, skill 1 opening | The first screen is a paragraph of formula rules, five symbol chips and a mastery count, with no route for someone here for the story | Add one line pointing story viewers to the Do model |
| 64 | Low | P13 | Do, before the prediction | The picture is still the 17 MW engine stream while the task asks for a boiler temperature, so a beginner's prediction is a blind guess | Show a simple exhaust, boiler and second engine picture before the prediction |
| 65 | Low | P13 | Watch, end screen | "What you can do now" is a list of formulas and does not return to the 17 MW question that hooked me | Open the recap with one plain sentence: of the 17 MW, 3.9 can never be work and about 13 is what better engines can fight for |
| 66 | Low | novice | Practise, skill 2, temperature ratio step | Entering the pressure ratio without its power gets only "Check this step's calculation" | Add specific feedback: that is the pressure ratio, now raise it to the power R/cp |
| 67 | Low | novice | Do, before the prediction | The picture is still the jet engine stream, so the exhaust, boiler and second engine must be imagined from text (d01.png) | Show a simple exhaust, boiler, engine and outside air sketch before the prediction |
| 68 | Low | novice | Practise, skill 3, worked example | The page shows 10.741 − 9.831 and 0.91 is refused for having 2 significant figures; it is not counted wrong but feels fussy | Accept 0.91 when the exact result ends in a zero |
| 69 | Low | novice | Do, hand check | After I had already found 480 K, the reply still said "Is there a better temperature? Find the best one with the model above" | Drop that sentence when the best temperature is already found |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, unit conversion \| right \| 12060 lb/h
  - Review 2, temperature rise \| wrong \| 574 K, forgot to add the inlet temperature
  - Watch step 2, guess \| wrong \| today's engines are just not good enough yet
  - Watch step 5, cooler \| right \| the water gains more entropy than the air loses
  - Watch step 7, ceiling formula \| wrong \| Tc/Th, the share that leaves
  - Watch step 8, least heat out \| wrong \| 22.6 MW, gave the work instead of the heat
  - Watch step 12, exit question \| right \| 11.7 J/(kg·K)
  - Watch step 13, perfect fan \| right \| a little cooler
  - Skill 1, compressor worked example \| right \| 96.4
  - Skill 1, compressor guided \| right \| 515.1, 405.0, 110.1
  - Skill 1, turbine guided \| wrong \| +412 for the pressure term, wrong sign
  - Skill 1, cooler guided \| right \| -0.3495, then 351
  - Skill 1, valve guided \| right \| -0.9237, then 265
  - Skill 1, natural gas guided \| right \| 452.8, 356.1, 96.7
  - Skill 1, turbine again guided \| right \| -276.7, -324.8, 48.1
  - Skill 1, cooler on my own \| right \| -244.7, sign accepted
  - Skill 1, valve on my own \| right \| 391
  - Skill 1, natural gas on my own \| right \| 87.4, skill mastered
  - Skill 2, compressor worked example \| right \| 437 K
  - Skill 2, compressor guided \| wrong \| 12.4, forgot the power
  - Skill 2, compressor guided again \| right \| 1.556, then 465.3 K
  - Skill 2, turbocharger guided \| wrong \| 364, left it in kelvin
  - Skill 3, house worked example \| right \| 0.91, free reminder, then 0.910
  - Skill 3, house guided \| right \| 9.153, 10.189, 1.04
  - Skill 4, jet engine worked example \| right \| 23.0 MW
  - Skill 4, jet engine guided \| right \| 0.832, then 28.7 MW
  - Skill 4, inventor's claim \| right \| 45.2 %, 38.2 %, cannot be true
  - Skill 4, geothermal plant \| wrong \| 8.57 %, used °C
  - Skill 5, compressor worked example \| right \| 246 kW
  - Skill 6, entropy made formula \| wrong \| Q/Th − Q/Tc, wrong order
  - Skill 6, perfect compressor pressure \| wrong \| p1(T2/T1)^(R/cp), power upside down
  - Do, prediction \| wrong \| 800 K, not accepted, then saved 700 K
  - Do, best boiler temperature \| right \| 480 K, found with the model
  - Do, heat at 700 K \| wrong \| 114800, in J/kg not kJ/kg
  - Do, work at 700 K \| right \| 67.5 kJ/kg
  - Do, why not hotter \| right \| a hotter boiler catches less heat
- Stuck points:
  - Watch step 7, ceiling formula \| Rusty algebra, answered Tc/Th; the feedback said to take it from 1, and hint 1 confirmed it
  - Practise skill 6, problem 2 \| Could not undo the ln correctly and had the power upside down; the feedback said to turn it over to cp/R, and I also opened the only hint

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 7 | 7 | 9 | complete | 1 | $3.05 | `768b78abb063` |
| P2 | 8 | 9 | 7 | 7 | 9 | complete | 1 | $2.97 | `a2989a05c9e1` |
| P4 | 9 | 9 | 8 | 8 | 8 | complete | 1 | $2.01 | `9c2a1641c5aa` |
| P5 | 8 | 9 | 7 | 7 | 9 | complete | 1 | $2.75 | `ca515c82bc91` |
| P6 | 8 | 8 | 7 | 7 | 7 | complete | 1 | $3.52 | `da948838c191` |
| P3 | 9 | 7 | 7 | 7 | 9 | complete | 1 | $3.99 | `fff466680bb2` |
| P13 | 6 | 8 | 6 | 6 | 9 | complete | 1 | $1.54 | `47c4f1fc6fa6` |
| novice | 8 | 9 | 7 | 7 | 9 | complete | 1 | $2.80 | `a58ace197945` |

### Status of round 3’s findings

49 fixed · 14 kit change requests · 4 approved rule, no change · 2 kept. The wording still needs the owner’s sign-off.

| # | Status | Note |
|---|---|---|
| 1 | fixed | The worked solution (and the reply to a right answer) shows the working, one step per line. |
| 2 | kit | Request 1. |
| 3 | rule | Approved rule, no change. The tester’s problem ended right after a retry, so “stays done” is correct. |
| 4 | fixed | The unit’s own text (the home and the Do’s introduction) and the end of the Do link to exam depth. A row on the unit home is shared code: kit request 12. |
| 5 | fixed | Steps 7, 8 and 12 offer the story route inside the question card: the idea in one sentence, and a link that skips on. No kit change was needed. |
| 6 | fixed | One short bold question, the data as chips, the rest in small text. What cp, R and ln are is in the first hint and in step 11. |
| 7 | fixed | One algebra move per line in every worked solution. The easy form comes only while problems are helped: the shared code never picks it on your own. |
| 8 | kit | Testers’ opinion on the approved rule that guided answers do not count: no change. One bar for the whole skill: request 2. Our own text now says about ten problems. |
| 9 | kit | Request 3. |
| 10 | fixed | Two sentences of reason; the rest is folded under “Read more”. |
| 11 | kit | Request 4. |
| 12 | rule | Testers’ opinion on the approved rule that guided answers do not count: no change. The bar: request 2. |
| 13 | fixed | See #6. |
| 14 | fixed | With 480 K found, the reply says “One step left” and has a button to the question. |
| 15 | fixed | Step 6 (Explain again), step 8’s answer, the sources and the unit page now say it: a jet engine is open, its entropy leaves with the exhaust, and the outside air cools that. “Only heat can carry it” is gone. Source: Çengel, ch. 9, air-standard assumptions. |
| 16 | fixed | The question is short now, see #6. How the box is brought into view is shared code: kit request 1. |
| 17 | kit | Request 5. |
| 18 | kit | Request 6. |
| 19 | fixed | See #4. |
| 20 | kit | Request 1. |
| 21 | fixed | One reason added to Explain again in step 10: squeeze at a steady temperature, heat flows out, entropy leaves with it. It points to the derivation. |
| 22 | kept | The slider is a way in for story readers. Passing needs one boiler worked by hand, and its numbers stay hidden until then. A second boiler would lengthen the longest part. |
| 23 | fixed | The first line is now a real first step, so the label is true. Before, it only repeated the question and the page left it out. |
| 24 | kit | Request 7. |
| 25 | fixed | Step 13 (Explain again), the notation table and the key say R/cp = (γ − 1)/γ, about 0.286. |
| 26 | rule | Testers’ opinion on the approved rule that guided answers do not count: no change. |
| 27 | kept | Another problem type, and round 3 adds none. Skill 5 already works out entropy made when heat crosses between two streams at steady temperatures. |
| 28 | fixed | The problem states the steady temperature; its sense check points to the design task. |
| 29 | fixed | See #5. |
| 30 | fixed | See #1. |
| 31 | fixed | Step 12’s link goes straight to the lost-work picture (step 14). Step 11 has no question card, so it has no link. |
| 32 | fixed | One cup cools; the same animation runs backwards beside it. No new code outside the unit. |
| 33 | fixed | The pass message comes first and takes the focus. See #10. |
| 34 | rule | Testers’ opinion on the approved rule that guided answers do not count: no change. Our own text now gives the number of problems for the first skill. |
| 35 | fixed | See #6. |
| 36 | fixed | See #23. |
| 37 | kit | Request 8. Which type comes next is shared; our numbers are drawn fresh, so an equal ratio is chance. |
| 38 | fixed | The reply keeps to the idea and the temperatures. The ln rule moved to skill 2, with 2 ln 3 = ln 9. |
| 39 | fixed | Step 14 now says that take-off burns far more fuel than cruise. Still 545 spoken words. |
| 40 | fixed | Our own text: the sentence goes once the first skill is mastered. |
| 41 | kit | The end of our Do now gives the minutes. The Unit mastered screen is shared: request 9. |
| 42 | fixed | See #23. |
| 43 | fixed | log for ln is named in both formulas that can have it. |
| 44 | kit | Request 10. |
| 45 | fixed | “Your prediction, 544 K, is about the middle of the two temperatures.” |
| 46 | fixed | See #4. |
| 47 | kit | Request 11. A Review question of t1, in the shared font. |
| 48 | fixed | Added to the sense check. |
| 49 | fixed | Now: burning goes only one way, and turns energy that could almost all have been work into heat, which could not. |
| 50 | fixed | The label says “fan, bypass air”. |
| 51 | fixed | See #45. |
| 52 | fixed | Our own code: after a wrong choice the focus goes to the next choice, as in the Watch. |
| 53 | fixed | All four boxes say their unit in their names. |
| 54 | fixed | See #14. |
| 55 | kit | Request 3. |
| 56 | fixed | The exhaust, the boiler, the second engine and the outside air are drawn before the prediction. |
| 57 | kit | Request 13. |
| 58 | fixed | See #45. |
| 59 | fixed | The problem asks for the size, then “Did the air’s entropy rise or fall?”. A signed answer would have needed a waiver of a shared check. |
| 60 | fixed | The kit already lets a skill bring its picture. Skills 1 and 2 show the machine with its inlet and outlet; the other skills keep the opening picture. |
| 61 | fixed | Exam depth shows a turbine sketch for a turbine question. Practise: see #60. |
| 62 | fixed | See #45. |
| 63 | fixed | Our own text: Practise’s introduction links story readers to the design task. |
| 64 | fixed | See #56. |
| 65 | fixed | The recap opens with the 17 MW: at least 3.9 MW can never be work. |
| 66 | fixed | Named in every box that asks for the temperature ratio: raise it to the power R ÷ cp. |
| 67 | fixed | See #56. |
| 68 | fixed | Numbers whose 3-figure answer ends in a zero after the decimal point are no longer drawn. |
| 69 | fixed | See #14. |

### Kit change requests from round 3

1. **Focus and headings in Practise and Watch** (#2, #16, #20). At 720×450 (1440×900 at 200 %): no heading for the skill, the worked example or the question; no cue that an introduction sits above. The jump to the question itself is intended on low windows. In the Watch, the first choice can sit half under the parts bar, and step 12’s box was at y 470 in a 450-high window. The conductor has taken this.
2. **One bar for the whole skill** (#8, #12) that moves with every finished problem. The three dots stay empty for the first 6 or 7 problems.
3. **Ends of parts** (#9, #55). “Good place to stop, progress saved” when a skill is mastered; “Finish review” in place of “Next problem” on Review’s last question (practice.js:142), and Review recorded as soon as that answer is right.
4. **84 % typed for a share between 0 and 1** (#11). player.js:173 says to type the number alone; 84 is then a miss.
5. **A rounded answer in the Watch takes the focus out of the box** (#17). player.js, close() focuses the note.
6. **“Pick up where you left off?”** (#18). The card is not announced and sits before the focused heading (unit.js:490).
7. **A second wrong choice** (#24). player.js:859 says only “Not quite.”: it neither marks the right choice nor answers the one chosen.
8. **The same type after a slip** (#37) can bring the same numbers again: keep the last problem’s numbers and draw others.
9. **Minutes for the next review** (#41) on the Unit mastered screen.
10. **A right answer in the Watch can still be changed** (#44): the number form does not check st.done.
11. **The dot of ṁ** (#47) drifts to the right in the code font.
12. **An “Exam depth (optional)” row on the unit home** (#4, #19, #46). Four testers found the part only by typing #deep.
13. **The small part numbers** (#57) measure 4.25 to 1 in the light theme.
