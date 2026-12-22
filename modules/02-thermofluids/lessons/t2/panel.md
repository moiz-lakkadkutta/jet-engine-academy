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
| 11 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 12 | kit | Check summary. |
| 13 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 14 | not on the built page | 390×844: the controls sit in the sheet and cover nothing. Long captions: see #31. |
| 15 | fixed | First sitting suggested, as #2. The ladder itself is shared code. |
| 16 | kit | The t1 skill: for unit t1. |
| 17 | fixed | The box is labelled "between 0 and 1", and 85 has its own message. Typing "85%" meets the shared unit check first: making that a free reminder is a kit request. |
| 18 | fixed | Step 9 and its "Explain again": about a seventh of the heat must leave, and only the temperatures change that share. Better design saves fuel. |
| 19 | fixed | Total values are named in step 11 "Explain again" and in the symbols. |
| 20 | kit | Still there in Practise: no heading for the skill or question. In the Do it was ours, now fixed: each step is a heading. |
| 21 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. 8 to 15 keys now, each needed. |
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
| 32 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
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
| 49 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 50 | kit | The note is announced now (role=status). At 1280×800 its second line still touches the first answer’s focus ring. |
| 51 | kit | Names of answer boxes. |
| 52 | not on the built page | Before it is spoken, the caption is drawn at full opacity in light grey, 16 to 18 px. |
| 53 | kit | In the Watch the moving parts stop by themselves within 15 s. On the unit’s home they keep moving, with no pause control. |
| 54 | not on the built page | 640×400 (200 % zoom): the slider has its own row, with the four buttons together below it and the temperature above. |
| 55 | fixed | Step 4 "Explain again" says why we divide, and that it holds at a steady temperature. |
| 56 | fixed | The intro says the Watch showed it after the perfect-fan question. |
| 57 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 58 | fixed | Same fix as #47. |
| 59 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 60 | not on the built page | 1366×768: steps 4 and 9 show whole. Step 10 hides 1 of 4 lines, with an arrow (same kit request as #8). |
| 61 | fixed | Same fix as #41. |
| 62 | not on the built page | 390×844: chapters are a list, and all four names are whole. |
| 63 | fixed | Called a shortcut that takes calculus. |
| 64 | fixed | Same fix as #7: ln is said to be a calculator key. |
| 65 | fixed | Our own keys (formula.js), a workaround until the shared keypad lands: only this question’s symbols and signs, with ln( where the formula has a gas in it. Kit change request stays open. |
| 66 | fixed | The player’s own Calculator, with this step’s numbers, now stands under both hand boxes. |
