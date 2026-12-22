# c2 persona panel

Written by `node tools/panel.mjs --unit c2` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-22 · model: opus · prompt hash: `62a99eccdb74` · cost this run: $17.89
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P2 | Practise skill 5 and Watch step 6, formula box | Lowercase t2, the phone default because auto-capitals are off, is rejected; Practise says Unknown symbol "tan β₂", a symbol not in this unit, and Watch says Unknown symbol "t₄" | Accept lowercase t2, t3, t4, t9 as T₂, T₃, T₄, T₉ when only the capital is in the question, and never name symbols from other units |
| 2 | High | P2 | Practise skill 5 and Watch step 6, symbol keys | The keys offer ω θ α β φ Δh₀ and subscripts 1 to 3 but no T, ₄, ₉, c, n, k or minus, so a phone user keeps switching keyboards | Build the keys from the variables of each question, with whole keys such as T₄ and T₉ plus minus |
| 3 | High | P2 | Do, hand-check steps | No calculator, hint or worked solution although the steps need 40^0.2857 and 2.5^(1 ÷ 0.2857); about ten wrong tries gave no way forward and the live model stays locked | Add the Practise calculator and offer a worked step after two or three misses |
| 4 | High | P4 | Watch step 6, efficiency formula | The correct ideal-cycle answers 1 − T2/T3 and 1 − T9/T4 are marked "Not yet", the second with "Those are two temperatures, not two heats", because the checker samples four independent temperatures | Sample only temperatures with T3/T2 = T4/T9, accept both forms with a note that they are the short form derived next, and delete the 1 − T9/T4 trap |
| 5 | High | P4 | Practise skill 5, back-work share | The standard ideal back-work ratio T3/T4 (and T2/T9) is marked wrong with "Each work is a temperature difference" | Accept T3/T4 and T2/T9 as correct, remove the trap, and mention T3/T4 as the short form in the solution |
| 6 | High | P5 | Watch steps 5, 7 and 8, equation board | The equation's accessible name contains raw markup, e.g. "η = 1 − 1/r<sup>0.2857</sup>" and "q<sub>in</sub>", so a screen reader gets code instead of the unit's key formula | Strip tags in the player's plain() helper and write powers and subscripts as words, e.g. "r to the power 0.2857" |
| 7 | High | P6 | Practise, Rearrange and derive | Correct formulas are marked wrong: T3/T4 for the squeeze's share of expansion work is exactly right in the perfect loop but is coded as a misconception, and c*(T4-T3)*(1-T2/T3) is rejected for net work although another problem in the skill requires it | Test formulas on temperatures that satisfy T3/T2 = T4/T9, or accept these forms with a note that they are true and shorter, and delete the T3/T4 trap |
| 8 | High | P6 | Watch steps 6 and 7, and recap | The learner is told they derive the efficiency, but both heats and the template 1 − (…)/(…) are supplied and the key cancellation is narrated; no Practise problem asks for it, yet the recap says "You derived it" | Remove the template placeholder and add an ask that gives T3/T2 = T4/T9 and has the learner reduce η to two temperatures, in Watch or in the derive skill |
| 9 | High | P3 | Watch step 6 and Practise c2.derive | Correct ideal-loop answers are marked wrong: 1-T9/T4 and 1-T2/T3 for efficiency, T3/T4 for the back-work share, and c*(T4-T3)*(1-T2/T3) for net work, because the checker treats the four temperatures as independent | Draw test values that satisfy T3/T2 = T4/T9, remove the 1-T9/T4 and T3/T4 traps, and accept equivalent forms with a note on why they are equal |
| 10 | High | P3 | Watch step 10 and Practise c2.peak and c2.derive | T3 = √(T2T4) for peak work is asserted from T3 = T9 and never derived, though "show that" is a standard exam question | Add the short derivation (write w in terms of T3 and set dw/dT3 = 0) to Explain again and add it as a derive problem |
| 11 | High | P8 | Watch step 6 and Practise skill 5 (Rearrange and derive) | Correct perfect-loop answers are marked wrong: 1 - T2/T3 and 1 - T9/T4 for efficiency, and T3/T4 for the back-work ratio, the last two with feedback saying the reasoning is wrong | Accept any form equal under T3/T2 = T4/T9 by testing on consistent loop temperatures, remove those two traps, and reply that it is right and here is why it equals the long form |
| 12 | Medium | P1 | Watch step 4 (first calculation) | T₃ = T₂ × r^0.2857 appears with no reason for the power or the number, in the narration or in Explain again; only the folded symbols list gives (γ − 1)/γ | Add a short beat before the question: 40 times the pressure makes the air only 2.87 times hotter, and 0.2857 is a property of air, (γ − 1)/γ |
| 13 | Medium | P1 | Do, hand checks | No calculator, hint or worked solution, although the step needs 2.5^(1 ÷ 0.2857) and the live loop stays locked until each hand step is right | Add the Practise calculator to the task, and offer a worked step after two misses |
| 14 | Medium | P1 | Unit page, Practise | No time or problem count is given; mastering all 5 skills took 37 answers with only two problems missed, so a short-attention learner cannot plan and may quit midway | State the rough number of problems and minutes per skill, and suggest a stopping point such as one or two skills a day |
| 15 | Medium | P1 | Watch step 6 and skill c2.derive, formula keypad | Keypad shows ω θ α β φ Δh₀ but no T, ₄ or ₉, which the answers need; in Watch the Hint button is also hidden below the card's visible area | Show only the symbols this question uses (T₂ T₃ T₄ T₉, c, k, n) and keep Hint in view |
| 16 | Medium | P1 | Watch step 7 (the flame cancels) | The narration says the flame temperature cancels, but the line that proves it, T₉ − T₂ = (T₄ − T₃)/τ, is only in Explain again, slower | Show that one line on screen in the main step before the short formula appears |
| 17 | Medium | P1 | Watch step 4, calculator | Opening the calculator pushes the question, answer box and diagram off screen at 1280×800 | Use a compact calculator beside the question, or keep the question and answer box pinned |
| 18 | Medium | P1 | Unit page on return | With Practise at 4 of 5, the first prominent buttons are Check take it again and Watch; nothing marks the next action and Practise is below the fold | Put one Continue: skill 5 of 5 button at the top and make finished parts' buttons secondary |
| 19 | Medium | P2 | Practise, mastery rules | Skill 1 took 10 problems, and one slip took types done from 3 of 3 back to 2 of 3, which feels like losing progress | Keep a finished type finished and only ask for one more clean answer, or show how many problems are left |
| 20 | Medium | P2 | Watch, captions on a phone | Longer captions fade out after about four lines when muted and paused, with empty space above and no sign that the box scrolls | Let the caption box grow into the empty space or show a clear scroll cue |
| 21 | Medium | P4 | Watch, Practise and Do, the word flame | T4 is called the flame temperature ("flame 1,873 K") but it is the combustor exit total temperature; the flame itself is several hundred kelvin hotter, and the symbols list never explains the usage | Say combustor exit temperature or turbine entry temperature for T4, or define the shorthand once in the Watch and in the symbols list |
| 22 | Medium | P4 | Watch step 10, two curves | The efficiency and work axes have no ticks or units and the peak shows only 26.5, so the 1.5 % work penalty cannot be read | Add a few ticks with % and kJ/kg, and label the peak 695 kJ/kg |
| 23 | Medium | P5 | Do, hand checks | The task asks for 30^0.2857 and (T₃/T₂)^(1 ÷ 0.2857) but offers no calculator, scratch pad or hint, unlike Practise | Add the same Calculator, Scratch pad and Hint buttons to the design task |
| 24 | Medium | P5 | Do, final question and end card | Focus moves to the first choice at y=458 and later to "Back to Practise" at y=487 in a 450 px high window, so the focused control is off-screen at 200% zoom | After moving focus, scroll the focused control fully into view |
| 25 | Medium | P5 | Check and Practise, retry after a wrong answer | The old answer is not selected, so typing a new one appended to it (20 became 20259.2) and counted as another miss; Do selects it | Select the input's text after a wrong answer, as Do does |
| 26 | Medium | P5 | Practise and Do, structure | Questions, "Worked example", "Your turn" and the Do stages are paragraphs, so heading navigation stops at the section title | Use h3 headings for the skill or question, the worked example and each Do stage |
| 27 | Medium | P5 | Watch step 6 and Practise c2.derive, symbol keys | Keys stop at subscript 3 although the Watch formula needs T₄ and T₉, and 17 mostly irrelevant keys sit in the Tab order between Check and the tools | Build the keys from the question's own variables and make the group one Tab stop with arrow keys |
| 28 | Medium | P5 | Watch, captions | Captions are 14 px at half opacity, and on step 10 the fourth line is hidden under a fade with no cue that it scrolls | Use larger, full-contrast captions and let the box grow to fit all lines |
| 29 | Medium | P6 | Watch step 6 | Typing 1-T2/T3, the unit's own final result, gets only "Not yet. Check it line by line on the scratch pad" | Add a specific reply: true for the perfect loop and shorter, now show it from the four temperatures |
| 30 | Medium | P6 | Watch step 9 | The "hotter fire is more efficient" question comes after the narration has said the flame temperature cancels, so it tests recall and never brings out the misconception | Ask it as an unmarked prediction before step 7, then return to it after the cancellation |
| 31 | Medium | P6 | Practise, mastery rule | A skill can be mastered with a problem type done only in guided form: power (books) and peak pressure ratio (peak) were never done alone, yet both skills showed mastered | Require one clean answer on your own for every type, or say plainly that guided answers count |
| 32 | Medium | P6 | Do, hand checks | The exit task prints r = (T₃/T₂)^(1 ÷ 0.2857) for the learner, and a guess of 25 skips the inversion altogether | Ask for the exact ratio from the 60 % target on every path, with the formula only as a hint after a miss |
| 33 | Medium | P6 | Do and Practise, sense checks | The exit level promises units and a sense check, but units are preprinted and every sense check is written for the learner | Add one ask where the learner picks the unit and judges whether an answer is plausible, or finds the error in a worked answer |
| 34 | Medium | P3 | Practise c2.books and c2.squeeze | Loop problems print all four temperatures and always supply the exponent, so nothing resembles a full exam question | Add a multi-part exam problem giving T2, r, T4 and γ and asking for T3, T9, heat in, work, efficiency and back-work share |
| 35 | Medium | P3 | Whole unit, depth | Missing against lecture notes: non-dimensional work against r for several T4/T2, the isentropic origin of T3 = T2 r^k, and a numerical back-work problem; no Going further section was found on the page | Add an optional Going further section with these three items |
| 36 | Medium | P8 | Watch steps 1 and 8, unit page | Bypass ratio and core airflow never appear, so the learner cannot place the core in the whole engine or see that about 106 kg/s times 1,051 kJ/kg gives the 111 MW fire | Add one line saying about a tenth of the 1,060 kg/s goes through the core, and show the check that closes on 111 MW |
| 37 | Medium | P8 | Watch step 8 | The ideal 72.3 MW is followed only by "A real core does worse, because its parts are not perfect", with no size for the gap and no mention of hot-gas properties or cooling air | Give an approximate real figure from the engine model, such as fan power, and name the other causes with a pointer to c5 and c6 |
| 38 | Medium | P8 | Watch, Practise and design task | T4 of 1,873 K is called the flame temperature, but it is the combustor exit temperature and the flame itself is hotter | Call it combustor exit or hottest gas temperature, or define the shorthand once where it first appears |
| 39 | Medium | P8 | Watch step 8 and design task ending | Work is never linked to fan power, jet energy or thrust, so a learner may read 65 % as the efficiency of the whole engine | Add one sentence saying this is the core's ideal thermal efficiency only, and that c3 covers how the work becomes thrust |
| 40 | Medium | novice | Watch step 7 | The four-temperature formula becomes 1 − 1/r^0.2857 with only "So the flame temperature cancels out"; the algebra is hidden behind "Explain again, slower" | Show T₉ = T₄/τ, T₂ = T₃/τ and the cancelling on screen, one line at a time |
| 41 | Medium | novice | Do, prediction and T₃ check | No Calculator, Scratch pad or Hint button, although the first question needs 2.5^(1 ÷ 0.2857) and every earlier number question had them | Add the same Calculator, Scratch pad and Hint buttons to the Do task |
| 42 | Medium | novice | Watch step 6 | Leaving out the outer brackets gives only "Check it line by line on the scratch pad", and the question and typed answer scroll out of view | Detect the missing-brackets answer and say so; keep the question and answer visible with the feedback |
| 43 | Medium | novice | Practise skill 3 | Skill mastered with three solo answers all of the "heat in the exhaust" type; finding a pressure ratio from an efficiency, which Do needs, was only done guided | Require one clean solo answer on the pressure-ratio type before mastery |
| 44 | Medium | novice | Practise skill 2 | 231.7 MW was "Right on the first try" but the next card still showed 2 of 3 clean; full feedback text not captured, so needs reproducing | Check the clean-answer count after a guided return question, and explain on the card if an answer does not count |
| 45 | Medium | novice | Practise skill 5, first problem | The worked example only multiplies two expressions, but the first question needs a square root and an undone power with letters | Use a worked example that undoes a power with letters |
| 46 | Medium | novice | Watch step 10 | At 1280×800 the caption is cut off after "it gives up", so a muted reader loses the end of the sentence | Shorten or split the caption, or let the caption area grow |
| 47 | Low | P1 | Check, result line | After fixing both slips, the summary opens with Right on the first try: 0 of 2, which is discouraging before the lesson starts | Lead with Both right in the end, then offer the refresher links |
| 48 | Low | P2 | Check, end card | The page promises a link for each missed skill, but Work per kilogram from a temperature rise is plain text with no link | Link it to the t1 lesson, or change the promise when no lesson page exists |
| 49 | Low | P2 | Practise skill 2, cp steps | Using cp = 1 gives an answer 0.45 % off and counts as a miss, which feels picky to a school student even though the message explains it | Give a free reminder the first time, as for too few significant figures |
| 50 | Low | P2 | Practise, problem cards on a phone | Every number is in the text and again in up to six stacked chips, which pushes the answer box down the screen | Make the chips compact or put two in a row on narrow screens |
| 51 | Low | P4 | Watch step 6 and Practise skill 5, formula keypad | The keypad offers ω, θ, α, β, φ and Δh₀ but no subscript 4 or 9, which these formulas need | Build the keypad from the variables of the question |
| 52 | Low | P4 | Watch step 5, T–s areas | The label "heat in 1,051 kJ" floats outside the loop and nothing on the picture says it is the whole area down to 0 K including the hatched part | Add a bracket or leader showing heat in = work + thrown away |
| 53 | Low | P4 | Watch step 4, feedback on real T3 | "That extra work ends up as heat in the air" calls a rise in exit enthalpy heat, although no heat is transferred | Say the extra work leaves the air hotter |
| 54 | Low | P5 | Practise, calculator value buttons | The button reads "exponent = 0.286" while the question and the inserted value are 0.2857 | Show the given value exactly as the question does |
| 55 | Low | P5 | Watch to Practise link | Arriving at index.html#practise leaves focus on the page body, and the first Tab lands in the answer box past the question | Move focus to the question or its heading when the page opens at #practise |
| 56 | Low | P6 | Watch step 6 and derive skill, formula keys | The symbol keys offer ω, θ, α, β, φ and Δh₀ but not ₄, ₉, T or η, which this unit needs | Build the keys from each problem's own variables |
| 57 | Low | P6 | Watch steps 4 and 10, laptop | At 1366×768 the question scrolls out of its small panel once feedback appears, and the step 10 caption is cut off after "it gives up" | Let the question panel and caption area grow into the empty space below |
| 58 | Low | P3 | Watch step 6 and Practise c2.derive keypad | The symbol keys offer ω, θ, α, β, φ and Δh₀ but no ₄ or ₉, and on a 1366×768 laptop they push the feedback below the card's fold | Build the keypad from the problem's own variables and keep feedback next to the input |
| 59 | Low | P3 | Watch step 10 caption | When paused, the caption is cut off at "it gives up", hiding the 1.5 percent figure | Let the caption area grow or scroll visibly, or split the step |
| 60 | Low | P8 | Design task explanation | The take-off pressure ratio of 40 is justified by thousands of hours of fuel burn, which happens mostly in cruise at a different operating point | Say that the trade is judged mainly at cruise and that this task uses take-off numbers for simplicity |
| 61 | Low | P8 | Watch step 10, muted on desktop | The caption is cut off after three lines, hiding the conclusion that ESN 011 gives up 1.5 percent of the work | Let the caption box grow, or show a clear scroll cue when the voice is off |
| 62 | Low | P8 | Unit page | There is no Going further part, so an experienced learner has nowhere to go after the design task | Add a short optional extension on real losses, cruise conditions or the link to bypass ratio |
| 63 | Low | novice | Watch step 4 | Opening the calculator fills the stage and pushes the question and answer box out of view at 1280×800 | Use a compact calculator that stays beside the question |
| 64 | Low | novice | Watch step 6 and Practise skill 5 | The symbol keys offer ω, θ, α, β, φ and Δh₀, which are not used, but not ₄, ₉ or η | Show only the symbols the question needs |
| 65 | Low | novice | Watch step 4 | The calculator chip says exponent = 0.286 while the question says 0.2857 | Show 0.2857 on the chip |
| 66 | Low | novice | Watch steps 3 and 4 | Entropy is an axis label and 0.2857 appears in the formula, but the captions explain neither | Add one short plain sentence for each |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Check 1, thrust in lbf \| right \| 100827
  - Check 2, work per kilogram \| wrong \| 517317, in J/kg instead of kJ/kg
  - Watch step 2, guess the best share \| wrong \| nearly all of it
  - Watch step 4, T₃ after the squeeze \| right \| 826.704 K
  - Watch step 6, efficiency formula \| wrong \| left out the outer brackets
  - Watch step 8, efficiency at 40 \| right \| 65.1 %
  - Watch step 9, hotter flame \| right \| it stays the same
  - Skill 1 worked example, T₃ \| right \| 656 K
  - Skill 1 guided, T₃ \| right \| 2.806 then 816.5 K
  - Skill 1 guided, expansion T₉ \| right \| 2.869 then 630.9 K
  - Skill 1 guided, helium pressure ratio \| right \| 1.542 then 2.951
  - Skill 1 solo, pressure ratio \| wrong \| 1.35, raised to the exponent instead of 1 ÷ exponent
  - Skill 1 solo, helium T₃ \| right \| 444.7 K
  - Skill 1 solo, workshop compressor T₃ \| right \| 545.1 K
  - Skill 1 solo, helium pressure ratio \| right \| 2.95
  - Skill 2 worked example, work \| right \| 425.9 kJ/kg
  - Skill 2 guided, work \| right \| 1050.7, 374.7, 676 kJ/kg
  - Skill 2 guided, efficiency \| right \| 723 K, 429 K, 40.7 %
  - Skill 2 guided, power in MW \| wrong \| 233761, in kW instead of MW
  - Skill 2 solo, helium work \| right \| 986.7 kJ/kg
  - Skill 2 guided again, power in kW \| right \| 791.5, 352.6, 439, 2195 kW
  - Skill 2 solo, airliner efficiency \| right \| 63.8 %
  - Skill 2 solo, power station power \| right \| 231.7 MW
  - Skill 2 solo, small generator efficiency \| wrong \| 1, a stray entry from the tester's script and not a learner answer
  - Skill 2 solo, power station efficiency \| right \| 53.4 %
  - Skill 3 worked example, efficiency \| right \| 66.5 %
  - Skill 3 guided, temperature ratio at 46.9 \| wrong \| 1.9, a tester mis-key and not a learner answer
  - Skill 3 guided, helium efficiency \| right \| 1.584, 0.631, 36.9 %
  - Skill 3 guided, heat in the exhaust \| right \| 1.481, 0.675, 1.42 MW
  - Skill 3 solo, heat in the exhaust, power station \| right \| 196.4 MW
  - Skill 3 guided, pressure ratio from work and heat \| right \| 0.628, 2.687, 31.8
  - Skill 3 solo, heat in the exhaust, helicopter \| right \| 5.48 MW
  - Skill 3 solo, heat in the exhaust, generator \| right \| 0.733 MW
  - Skill 4 worked example, T₃ for most work \| right \| 669 K
  - Skill 4 guided, T₃ for most work \| right \| 456300 then 675.5 K
  - Skill 4 guided, most work \| right \| 677.5, 856.3, 379.2, 477.1 kJ/kg
  - Skill 4 solo, T₃ for most work \| right \| 579.5 K
  - Skill 4 guided, pressure ratio for most work \| right \| 705.8, 2.409, 21.7
  - Skill 4 solo, helium most work \| right \| 1163.5 kJ/kg
  - Skill 4 solo, helicopter most work \| right \| 396.9 kJ/kg
  - Skill 5, pressure ratio formula at the peak \| wrong \| (T4/T2)^(1/k), forgot the square root
  - Skill 5, exhaust temperature T₉ \| right \| T4*T2/T3
  - Skill 5, share the squeeze takes \| right \| (T3-T2)/(T4-T9)
  - Skill 5, pressure ratio from efficiency \| wrong \| (1-n)^(1/k), forgot to turn it over
  - Skill 5, flame temperature T₄ \| right \| q/c+T3
  - Skill 5, exhaust temperature T₉ again \| right \| T4*T2/T3
  - Do, predict the pressure ratio \| right \| 25
  - Do, T₃ at 25 \| right \| 722.8 K
  - Do, lowest whole-number pressure ratio \| right \| 25
  - Do, what 40 buys and costs \| right \| bigger share, hotter air at the flame, a little less work per kilogram
- Stuck points:
  - Watch step 6 \| Generic feedback did not say what was wrong; I added the missing outer brackets myself and it passed
  - Practise skill 5, first problem \| Forgot the square root; the feedback and Hint 1 showed the half power, then I got it on the second try

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 7 | 8 | complete | 1 | $2.10 | `f1b984b48709` |
| P2 | 7 | 8 | 6 | 6 | 7 | complete | 1 | $2.47 | `c8483221b7c1` |
| P4 | 8 | 7 | 7 | 7 | 6 | complete | 1 | $1.91 | `5c679a4940a3` |
| P5 | 8 | 8 | 7 | 7 | 7 | complete | 1 | $1.94 | `9211d3506f41` |
| P6 | 8 | 8 | 7 | 7 | 6 | complete | 1 | $2.15 | `6678de0726e4` |
| P3 | 8 | 6 | 7 | 7 | 6 | complete | 1 | $2.16 | `382e0af911f6` |
| P8 | 9 | 7 | 7 | 7 | 6 | complete | 1 | $2.03 | `e817d0b68e87` |
| novice | 7 | 8 | 7 | 8 | 8 | complete | 1 | $3.13 | `88f775156e45` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-22 · model: opus · prompt hash: `7ec90281b7fd` · cost this run: $19.10
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 5 (Rearrange and derive), first problem | The worked example only writes heat in minus heat out, but the learner must then substitute into a fraction inside a fraction and cancel a bracket; it is labelled "the same method" and the single hint mostly repeats the "Start from" line, so a rusty adult is stuck and gives up | Open with a worked example that substitutes and cancels in the same way, or start with an easier formula, and split the cancelling into guided steps with a second hint |
| 2 | High | P6 | Do, Check it by hand | The exit task asks for the ideal efficiency by hand with a sense check, but the learner types only T₃ and the page then prints "So η = 1 − 288.15 ÷ 761 = 62.2 %: more than 60 %"; the learner never produces η or a sense check | Add a graded η box after T₃, then ask whether it meets 60 % and which way to move r, before showing the verdict |
| 3 | Medium | P1 | Practise, skill 1, mastery count | At 2 of 3 a correct first-try answer on my own did not count because "You had missed this problem before", although the numbers were new and that type had been done clean since; it feels like the goal moved | Count it, or say before the problem that it is a repeat of a missed type and will not add to the count |
| 4 | Medium | P1 | Check, result message | After I opened the worked solution and never answered question 1 correctly, the result said "The others were right on a later try", which is untrue | Report separately the questions right on a later try and the questions where the solution was shown |
| 5 | Medium | P1 | Check, result links | The page promises a link to the lesson for each missed question, but "Work per kilogram from a temperature rise" is plain text with no link | Add the back link for the t1.work skill |
| 6 | Medium | P1 | Watch, steps 3 to 6 and 12 | Entropy labels the diagram, cp is in the formula question and T3 = √(T2T4) appears on screen, but the main narration explains none of them; the explanations are only behind "Explain again, slower" | Add one short spoken sentence for each in the main narration, at the moment it appears |
| 7 | Medium | P1 | Practise, after a skill is mastered | The page advises one or two skills a day, but after "Skill mastered" the only main button is "Next problem", which goes straight into skill 2, so there is no finish line | Show a small end card: skill done, good place to stop, back tomorrow, or start skill 2 |
| 8 | Medium | P1 | Watch, step 6 at 1280×800 | The Scratch pad, Calculator and Hint buttons are below the edge of the question card with no sign that it scrolls; they appear only after a wrong answer | Keep the help row visible by shrinking the symbol keys or pinning the row, or add a scroll cue |
| 9 | Medium | P2 | Practise, guided problems (c2.eff target and waste) | Typing the correct final answer (18 for 18.02, 1.69 for 1.690) in the first step box gives "Not yet. Check this step's calculation", counts as a miss and brings the type back guided | Detect the final answer in an earlier step box, say "That is the final answer; this box wants step 1", and do not count it as a miss |
| 10 | Medium | P2 | Practise, c2.books power problems | After a slip, a later problem with new numbers answered right first try says "You had missed this problem before... a fresh one will" and adds nothing to the count; this happened twice | Count a clean answer on fresh numbers, or say "you missed this type before" and explain why one extra is needed |
| 11 | Medium | P2 | Watch, steps 11 and 12 (work per kilogram curve) | The voice says the work peaks then falls, but on a phone the curve looks flat (695 kJ against 685 kJ) and neither chart has a vertical scale | Zoom the work axis or add scale values, and say in the main narration that the top is nearly flat |
| 12 | Medium | P4 | Watch step 8, the flame temperature cancels | The narration says efficiency depends on one thing only, the squeeze, without saying this needs constant cp and gamma as well as no losses; with real air properties and perfect parts r = 40 gives about 61.6 %, not 65.1 % | Say on screen that cp is taken as the same all the way round, and in the step 9 feedback give the perfect-parts real-air figure of about 62 % |
| 13 | Medium | P4 | Do, design task answer and closing explanation | The answer 25 is presented as the ratio that meets 60 %, but with real air properties and perfect parts 25 gives about 56.6 % and about 35 is needed; the closing text mentions losses but not gas properties | Add one closing sentence saying 25 is the cold-air answer and that hot gas alone pushes it to about 35 before any losses |
| 14 | Medium | P4 | Watch step 12, past the peak | "ESN 011 sits past its peak. It gives up 1.5 percent of the work" is stated as fact about the engine, but it is a cold-air result; with variable cp and no losses the peak is near 36 and the penalty is under 0.1 % | Say "in this perfect cold-air loop" and stress the flat top of the curve rather than the 1.5 % figure |
| 15 | Medium | P4 | Practise skills 1 to 4, small generator and helium turbine problems | These machines are modelled as simple cycles at pressure ratios of 1.8 to 8, where real ones normally use a recuperator, and the unit never mentions it or that 1 − 1/r^k then no longer applies | Add "with no heat recovery" to the problem text and one line on recuperators in the sense check or Going further |
| 16 | Medium | P5 | All pages, keyboard focus in contrast themes | The focus ring is box-shadow only with outline none, so with forced colours active the focused control has no visible focus (90-forced.png, 91-forced-watch.png) | Add a transparent 3px outline to every focus-visible rule, or a forced-colors rule with a solid Highlight outline |
| 17 | Medium | P5 | Do, live loop slider | At 200% zoom focus lands on the slider low in the window, so the loop picture and readings are below the screen while the arrow keys move the slider (79-slider.png) | Scroll the slider to the top of the window when the model opens, so the slider and loop show together as in 92-slidertop.png |
| 18 | Medium | P5 | Watch steps 3, 5, 8, 11 and 12, and Practise problems | These steps have no heading in the main area, and the Practise problem, Worked example and Your turn are plain paragraphs, so heading navigation skips them | Give each Watch step a short heading (visually hidden is fine) and make the Practise problem title, Worked example and Your turn real headings |
| 19 | Medium | P5 | Practise skill 1, on your own | Typing the temperature ratio 1.244 instead of the temperature gets only "Not yet. Check your working", while Watch and Do explain this same slip | Add the ratio-only trap message to the Practise compressor problems |
| 20 | Medium | P5 | Unit page, Reset my progress for all units | The first Enter arms the button, it stays armed after tabbing away, and the change is not in a live region, so a later Enter would wipe every unit | Disarm on blur or after a few seconds, announce the change, and move the confirm to a separate button |
| 21 | Medium | P6 | Practise, skill 5 Rearrange and derive | The worked example can be the hard back-work-ratio simplification followed by the easy Q(1 − η), and its method line says "do the same thing to both sides", which the example does not do, because the tag loop has no method text and falls back to solve | Tag these problems sub or alg, and fix a worked example that is matched to the first question and no harder than it |
| 22 | Medium | P6 | Watch step 12 and Practise skill 4 | T₃ = √(T₂T₄) appears on the board with no spoken reason; the derivation is only in Explain again, and the first problem type is just multiply and square root | Add a Watch question where the learner sets the slope to zero or tests T₃ either side of the peak, and add a problem that asks why the peak is there |
| 23 | Medium | P6 | Watch steps 8 to 10 | Step 8 says the flame temperature has cancelled out, then step 10 asks if a hotter flame raises efficiency, so the misconception question tests recall and not belief | Ask for an unmarked prediction about the hotter flame before the derivation, then return to it at step 10 |
| 24 | Medium | P6 | Practise, mastery rule | Skill 2 was mastered with its power type only ever done guided with the plan visible, because a clean guided answer marks a type as done | Require one clean answer on your own for each type before a skill is mastered |
| 25 | Medium | P3 | Practise, c2.books and the unit as a whole | No problem runs the whole cycle: c2.books always prints all four temperatures, c2.squeeze finds one at a time, and the design task needs only T3 and r, so the standard exam question is never practised | Add a multi-part problem type giving only T2, T4, r, gamma, cp and mass flow, and asking for T3, T9, work, efficiency and power |
| 26 | Medium | P3 | Practise, all number skills that use the exponent | The exponent is always given (0.2857 or 0.4) and never worked out from gamma, which is what exams give; the formula box also rejects gamma as an unknown symbol | In some on-your-own problems give gamma instead of the exponent, with a trap for using gamma itself or 1/gamma |
| 27 | Medium | P3 | Practise, c2.derive peak problem | The slope of the work with T3 is given, so the learner only sets it to zero; writing w(T3) and differentiating, the part that earns exam marks, is shown only in Explain again | Add a formula step that asks for w in terms of T2, T3 and T4 only, then one that asks for its slope |
| 28 | Medium | P3 | Watch step 11 and Going further | Only one work curve is drawn, for one flame temperature; the textbook chart of w/(cp T2) against r for several T4/T2 is two sentences of text with no picture or practice | Draw two or three T4/T2 curves with the peak moving right, and add one problem on it |
| 29 | Medium | P8 | Watch step 9 and Do debrief | The 72.3 MW ideal work is never tied to the whole engine: core flow, bypass ratio and fan power appear nowhere, though the brief has ESN 011 asking about bypass ratio | Add a short panel from JetRef: 1,060 kg/s at bypass ratio 9 gives 106 kg/s through the core, times 685 kJ/kg is about 72 MW, most of it to drive the fan; name c3 and c6 as the next steps |
| 30 | Medium | P8 | Watch step 10 feedback | "In a real engine, with losses, a hotter flame does raise the efficiency a little" is true of the core only; at a fixed bypass ratio the faster jet lowers propulsive efficiency and can cancel the gain | Say "a real core" and add that the whole engine gains only if the extra work drives a bigger fan (higher bypass ratio) |
| 31 | Medium | P8 | Watch step 9, Do debrief and unit page assumptions | The standing-still assumption (T2 equals outside air temperature) is only in a calc.js comment; in flight the intake also compresses the air, yet the Do debrief argues from cruise | State on the page that the engine is standing still at take-off, and that in flight the intake adds to the squeeze |
| 32 | Medium | P8 | Watch step 5 slower explanation and Sources | The text says "the turbine meets T4" and never declares turbine cooling air; JetRef has 1,873 K at combustor exit but 1,773 K at the rotor inlet | Add "no cooling air" to the listed simplifications and say that cooling air brings the rotor inlet to about 1,773 K |
| 33 | Medium | novice | Watch step 7 (shorten the formula) | Big algebra jump with no worked line; the feedback says "The fraction is 1/τ" before τ is introduced on screen; I needed both hints and mostly copied the result | Split into two moves: show T₃ = τT₂ and T₄ = τT₉ with the 2.87 numbers, then ask only for the last line; define τ in the feedback |
| 34 | Medium | novice | Watch step 12 and skill 4 (most work) | T₃ = √(T₂T₄) appears with no reason in the narration, and the slower explanation uses a slope (calculus), so skill 4 becomes pressing the square root key | Add a no-calculus reason, such as a small table of work at three pressure ratios, or start from T₉ = T₃ at the peak and derive the root |
| 35 | Medium | novice | Watch step 4, Calculator | Opening the calculator makes the card full width and pushes the picture, question and answer box off screen at 1280×800 | Keep the question and answer box visible while the calculator is open, or use a compact calculator beside the picture |
| 36 | Medium | novice | Practise skill 5, first problem | The worked example promises "the same method" but only flips a fraction, while my turn needs a power undone | Use a worked example that undoes a power, or add a line showing "raise both sides to 1/k" |
| 37 | Low | P1 | Check, first wrong answer | Converting kN to lbf by multiplying without the 1,000 (1345) got only "Not yet. Check your working", while other wrong answers got a specific reply | Add a trap for the inverted factor with the 1,000 missing |
| 38 | Low | P1 | Check, worked solution view | Two buttons do the same job in one card, "Next problem" above the solution and "Next ›" below it | Keep only the one below the solution |
| 39 | Low | P2 | Watch, long captions on a phone (steps 1 and 5) | With the voice off the caption fades out after about three lines and nothing shows that it scrolls, while there is empty space above it | Let the caption grow into the empty space when the voice is off, or add a clear scroll cue |
| 40 | Low | P2 | Practise, significant figures reminder | For 41.96 the learner types 42 and is told it "gives only 2 significant figures", with no hint that 42.0 is wanted | When the third figure is zero, add "a final zero counts: type it" |
| 41 | Low | P2 | Do, live loop on a phone | After the last hand check the slider is at the bottom of the screen and the loop picture is out of view below it | Scroll the "Test it on the live loop" heading to the top when the model opens |
| 42 | Low | P4 | Watch, Practise and Do, the term flame temperature | T₄ is labelled "flame 1,873 K" in pictures and problems although it is the combustor exit temperature; the definition is only in Explain again and the symbols list | Label pictures and problems "T₄, combustor exit" and keep flame for informal narration |
| 43 | Low | P4 | Watch step 5, T–s areas | The baseline is not marked 0 K although the area-is-heat argument depends on it, and "heat in 1,051 kJ" floats above the loop instead of marking the whole area under the burn line | Label the baseline 0 K and add a bracket showing heat in = work + thrown away |
| 44 | Low | P4 | Watch steps 11 and 12 and the Do readout | The two curves have no vertical scale, and specific work is shown in kJ rather than kJ/kg | Add two or three ticks with % and kJ/kg, and use kJ/kg in the labels and the Do readout |
| 45 | Low | P5 | Watch step 4, calculator | At 200% zoom the open calculator fills the window and hides the question and answer box (21-calc.png) | Offer a compact calculator with only the entry line and value keys, and the full keypad on request |
| 46 | Low | P5 | Watch step 4, calculator value keys | The key reads "exponent = 0.286" while the question and formula say 0.2857 | Show the exponent to four decimals on the key |
| 47 | Low | P5 | Watch step 13, end card | Focus goes to "Start practising" and scrolls the card heading and text off the top at 200% zoom (39-s13.png) | Scroll the card heading into view, or focus the heading first |
| 48 | Low | P5 | Watch, captions | Caption sentences not being spoken are 14 px at half-strength white, tiring for a low-vision reader with the sound off | Raise the unspoken sentences to the 72% ink and mark the current one with weight or an underline |
| 49 | Low | P5 | Watch, step buttons | Buttons share names within a chapter, for example Step 5 to Step 9 are all "The books", so a screen-reader user cannot tell them apart by topic | Name each step by its content, for example "Step 7: shorten the formula" |
| 50 | Low | P6 | Do, final why question | The right choice is the longest and only balanced one, and "for free" is an obvious throwaway, so it can be picked without reading the model | Make the choices equal in length and plausible, for example a bigger share with more work per kilogram |
| 51 | Low | P6 | Watch step 6 | Typing the true result 1 − T₂/T₃ is answered "Not yet. That is true, and it is where the next step ends", which marks correct reasoning as a miss | Say "True, and ahead of us" and ask for the four-temperature form without counting a miss |
| 52 | Low | P6 | Watch steps 11 and 12 | The two curves have no numbers on their vertical axes, so the flat peak and the diminishing gain cannot be read off | Add two or three tick values to each vertical axis |
| 53 | Low | P3 | Do, hand checks | A learner who inverts the formula first (predicts 24.7) is asked for 720 K twice and then 24.7 again, and the slider only confirms it | When the prediction is already the exact ratio or the right whole number, skip the repeated steps and ask for something new such as T9 or the work per kilogram |
| 54 | Low | P3 | Watch step 10 at 1440x900 | The third choice is cut off at the bottom edge of the question card, so it is easy to miss without scrolling | Let the card grow upwards or tighten it so all three choices show |
| 55 | Low | P3 | Practise, number answers in kelvin | Typing 84.5 C gets the reply that C is not a unit I can read, not a reminder that the answer must be in kelvin | Recognise C and reply that the question asks for kelvin, add 273.15 |
| 56 | Low | P8 | Watch steps 11 and 12 | Both curves have no vertical scale, so the flatness of the peak cannot be read off the plot | Add two or three tick values to each vertical axis, for example 0, 50 and 100 % and 0, 350 and 700 kJ |
| 57 | Low | P8 | Do debrief | It says the last compressor discs must live in "that hot air" at the ideal 827 K and does not repeat that the real delivery temperature is 899.6 K | Add "about 900 K in the real engine" to the debrief |
| 58 | Low | P8 | Watch step 10 at 1440x900 | After answering, the card scrolls so that most of the question is cut off above the choices and feedback | Keep the question visible or let the card grow into the empty space above it |
| 59 | Low | novice | Unit page, first sentence | "ESN 011" is used with no explanation; a newcomer cannot tell it is an engine | Write "ESN 011, this course's example engine" at first use |
| 60 | Low | novice | Watch step 6 | The hint, calculator and scratch pad buttons sit below the bottom edge of the question card, so I could not see that help existed | Shrink the symbol keys or move the hint button above them |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Check 1, chain unit factors \| right \| 5240 lb/h
  - Check 2, work per kilogram \| wrong \| 90400, left in J/kg instead of kJ/kg
  - Watch step 2, guess \| wrong \| nearly all of it
  - Watch step 4, squeeze temperature \| right \| 827 K
  - Watch step 6, efficiency formula \| wrong \| (T9-T2)/(T4-T3), forgot the 1 minus
  - Watch step 7, shorten the formula \| wrong \| 1-T3/T2, upside down
  - Watch step 9, best share \| right \| 65.1 %
  - Watch step 10, hotter flame \| right \| it stays the same
  - Skill 1 worked example \| right \| 820 K
  - Skill 1 guided, temperature after squeeze \| right \| 2.37 then 678 K
  - Skill 1 own, helium squeeze \| right \| 470 K
  - Skill 1 guided, pressure ratio from temperatures \| right \| 2.39 then 20.9
  - Skill 1 guided, expansion \| right \| 2.65 then 633 K
  - Skill 1 own, turbocharger \| right \| 388 K
  - Skill 1 own, helium pressure ratio \| wrong \| 1.19, used the exponent instead of 1 ÷ exponent
  - Skill 1 own, helium squeeze again \| right \| 460 K
  - Skill 2 worked example \| right \| 611 kJ/kg
  - Skill 2 guided, work \| right \| 830, 285, 544.4 kJ/kg
  - Skill 2 guided, power \| right \| 3199, 2254, 945, then 213 MW
  - Skill 2 guided, efficiency \| right \| 1150, 535, then 53.5 %
  - Skill 2 own, work \| right \| 225 kJ/kg
  - Skill 2 own, efficiency \| right \| 37.6 %
  - Skill 2 own, power \| right \| 269 MW
  - Skill 3 worked example \| right \| 66.5 %
  - Skill 3 guided, efficiency \| right \| 2.66, 0.376, 62.4 %
  - Skill 3 guided, heat thrown away \| right \| 1.47, 0.680, 1.02 MW
  - Skill 3 guided, pressure ratio needed \| right \| 0.428, 1.75, 7.07
  - Skill 3 own, helium efficiency \| right \| 25.4 %
  - Skill 3 own, 1940s jet efficiency \| right \| 29.1 %
  - Skill 3 own, exhaust heat \| wrong \| 3.04 MW, gave the work instead
  - Skill 3 own, pressure ratio needed \| right \| 3.71
  - Skill 4 worked example \| right \| 677 K
  - Skill 4 guided, best temperature \| right \| 453460 then 673 K
  - Skill 4 guided, best pressure ratio \| right \| 665, 2.33, 19.4
  - Skill 4 own, helium best temperature \| right \| 586 K
  - Skill 4 guided, most work \| right \| 599, 2964, 1518, 1446 kJ/kg
  - Skill 4 own, generator best temperature \| right \| 582 K
  - Skill 4 own, most work \| right \| 541 kJ/kg
  - Skill 5 worked first, write r \| right \| (T3/T2)^(1/k)
  - Skill 5 first step shown, net work \| right \| c(T4-T3)-c(T9-T2)
  - Skill 5 own, flame temperature \| wrong \| (q+T3)/c, divided T3 as well
  - Skill 5 own, work from share \| right \| (1-T2/T3)*c(T4-T3)
  - Skill 5 own, pressure ratio at the peak \| right \| (√(T2×T4)÷T2)^(1÷k)
  - Skill 5 own, net work \| right \| c(T4-T3)-c(T9-T2)
  - Do, prediction \| right \| 25
  - Do, temperature at my ratio \| right \| 723 K
  - Do, temperature for 60 % \| wrong \| 480 K, divided by 0.6 instead of 0.4
  - Do, exact pressure ratio \| right \| 24.7
  - Do, lowest whole number \| right \| 25
  - Do, what 40 buys and costs \| right \| bigger share, hotter air, a little less work
- Stuck points:
  - Watch step 7, shorten the formula \| Could not do the algebra and guessed upside down; the feedback and both hints gave me the fraction, then I typed 1-T2/T3

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 7 | 8 | complete | 1 | $2.50 | `726d5b2c2231` |
| P2 | 8 | 8 | 7 | 6 | 9 | complete | 1 | $2.10 | `9e1998baecb5` |
| P4 | 9 | 8 | 7 | 7 | 7 | complete | 1 | $1.90 | `837f772d3e01` |
| P5 | 8 | 8 | 7 | 8 | 9 | complete | 1 | $2.88 | `32df9dc00ca4` |
| P6 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $2.13 | `4fcced66722b` |
| P3 | 9 | 6 | 8 | 7 | 9 | complete | 1 | $2.28 | `a92772542622` |
| P8 | 9 | 7 | 8 | 8 | 8 | complete | 1 | $2.04 | `071678e66ae9` |
| novice | 7 | 9 | 7 | 7 | 9 | complete | 1 | $3.27 | `09a3c6d94a75` |

### What was done about round 2 (before round 3)

- **Both Highs fixed.** Row 1: the formula skill opens with two plain rearrangements, and every formula is tagged by its method, so a worked example and the learner's formula are solved the same way. Row 2: the learner types η and judges it against 60 % before the page says anything.
- **c2's Mediums, fixed:** rows 6, 11, 12, 13, 14, 15, 17, 19, 21, 25, 26, 27, 29, 30, 31, 32, 33, 34, 36. Row 20 is fixed on c2's page only: the reset button disarms when focus leaves it. The other unit pages have the same button.
- **Fixed in part:** row 22: the voice and "Explain again" now give the reason for the peak without calculus, and a practice problem asks for it. There is no new Watch question. Row 28: three curves for T₄/T₂ are drawn in "Going further". No new problem was added: the peak-ratio problems already use T₂ and T₄.
- **The shared player's or template's Mediums, sent to the conductor:** rows 3, 4, 5, 7, 8, 9, 10, 16, 18, 24, 35.
- **Declined, with a reason:** row 23 (ask for the hotter-flame guess before the derivation). The player always shows the answer after a guess, which would give away the result the learner is about to derive. It needs a guess that stays open until later (c2-KCR-9).
- **Lows fixed:** rows 41, 44, 50, 52, 53, 56, 57, 59; row 43 in part (0 K is marked), row 42 in the design task's picture only.

## Round 3 · attempt 1 · FAIL

- Date: 2026-12-22 · model: opus · prompt hash: `7ec90281b7fd` · cost this run: $19.87
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, skill 5 Rearrange and derive | The first solo problem asked for dw/dT₃, a calculus derivative that Watch never teaches; the rule is only in hint 2, which stops the answer counting, and it came up twice in eight problems | Move the slope problem to Going further or make it optional, or teach slope in a guided step before it can appear solo |
| 2 | High | P1 | Practise, progress counters | A correct answer with hints dropped Types of problem done from 1 of 4 to 0 of 4 with the message "no longer done", and seven correct answers in skill 1 still showed no dots | Never lower a counter after a correct answer; queue the type for another go quietly and show a visible count of problems solved |
| 3 | High | P6 | Watch steps 8 and 10, and Practise | The hotter-flame misconception is asked two steps after the narration says "The flame temperature has cancelled out", so it tests recall; Practise never tests it again and efficiency problems never include a flame temperature as a distractor | Ask for an unmarked prediction before the derivation and return to it at step 10; add practice items that give an unneeded T4 or change only T4 |
| 4 | High | novice | Practise, skill 5 (Rearrange and derive) | The third problem asks for the slope dw/dT₃, which is calculus never taught in Watch; the method line and the wrong-answer message give algebra advice that does not fit, and only hint 2 gives the rule | Teach slope with a short worked example first, or make this type optional, and give it its own method line and feedback |
| 5 | Medium | P1 | Practise, skill 1 Temperature from pressure ratio | After a slip, "Same type again: guided" gave γ instead of the exponent and added a new (γ − 1)/γ step, which Watch gives only in Explain again and the symbols list | Keep the retry in the same form, and introduce the γ form with its own worked example and one spoken line in Watch |
| 6 | Medium | P1 | Practise, skill 1, helium problem | Using air's exponent 0.2857 for helium, the most natural slip, got only "Check your working" | Add a trap for the air exponent: that is air's exponent, work out helium's from its γ |
| 7 | Medium | P1 | Watch, step 7 | Opening a hint scrolls the question and the long formula being shortened out of the card at 1280×800 | Pin the formula to shorten above the card or in the equation area so it stays visible with hints open |
| 8 | Medium | P1 | Watch, step 12 | The claim that the sum is least when the two temperatures are equal comes with no reason, and the 2 × 8 against 4 × 4 example is hidden in Explain again | Put the number example in the main narration and split the step in two |
| 9 | Medium | P1 | Unit page on return | The first large button is "Check done ✓ · take it again" while Continue practising is below the fold, so the next action is unclear | Show one Continue where you left off button at the top and make finished parts' buttons secondary |
| 10 | Medium | P1 | Check, end card | The page promises a link for each missed question, but "Work per kilogram from a temperature rise" is plain text because the t1.work skill has no back link | Add the back link to unit t1 for t1.work |
| 11 | Medium | P2 | Practise, all number skills (seen in Efficiency from pressure ratio, guided) | The page promises "a free reminder, not a miss" for too few figures, but correct answers 0.38 (0.380) and 62 (62.0) in one problem gave "this answer will not count as clean" and an extra guided problem | Never remove clean status when the value is right and only trailing zeros are missing, or state the two-reminder limit in the printed rule |
| 12 | Medium | P2 | Practise, Temperature from pressure ratio, on your own | Rounding the exponent to 0.29 gave 572 K against 566 K and was marked a miss with only "look for a small mistake in the calculation" | Add a trap for a 2-figure exponent: "Keep 4 figures in the exponent: 0.2857, not 0.29" |
| 13 | Medium | P2 | Practise, overall length | About 8 problems for each of 5 skills is about 40, slips on new types add guided rounds, and after passing the Do task it still says 5 of 5 skills to master, so an impatient learner stops | Offer a short route, such as one clean problem per skill before the Do task, with full mastery spread over later reviews |
| 14 | Medium | P2 | Watch on a phone, long captions and Explain again (steps 5 and 12) | Muted, the caption is the lesson, but long text sits in a small grey four-line scrolling box under a large empty area | Let the caption box grow into the empty space on phones when paused or when Explain again is open |
| 15 | Medium | P4 | Watch step 12, Explain again | "In real air the peak sits near 36, so ESN 011 gives up even less" holds only for perfect parts; with about 90 % polytropic efficiencies the peak falls to about 23 and ESN 011 gives up about 3 %, more than the 1.5 % quoted | Say the 36 is for perfect parts only and that real losses pull the peak well below 40, or drop the sentence and leave it to c5 |
| 16 | Medium | P4 | Do, final explanation | Marks "less work from each kilogram" correct for 25 to 40, then quotes perfect parts in real air (about 35 for 60 %), a model in which work rises slightly from 25 to 40 (about 775 to 782 kJ/kg) | State that the work comparison is for the cold-air loop, and add that losses in a real engine also make work fall past the peak |
| 17 | Medium | P5 | Unit page, Your progress | Pressing Enter twice on "Reset my progress for all units" wipes every unit's progress with no undo, because the confirmation is the same focused button | Move the confirmation to a separate button with Cancel focused first, ignore repeated key presses, or offer Undo |
| 18 | Medium | P5 | Watch step 6, opened or reloaded directly at 200% zoom | The equation "η = work ÷ heat in" is cut at both ends (318 px wide in a 290 px box), so η is unreadable; it fits when reached from another step | Refit the equation after the web fonts load and on resize, and keep its left edge reachable |
| 19 | Medium | P5 | Watch, all steps at 200% zoom | The title wraps to four lines, the header takes 129 px, the loop picture is only about 287 px of 720 px wide, and formula questions scroll most of the picture off screen | Use a one-line compact header at narrow widths, enlarge the picture, and keep it visible with the question |
| 20 | Medium | P5 | Watch end card to Practise | "Start practising" opens the first problem but focus stays on the page body with no visible ring until Tab is pressed | Move focus to the first answer box or the problem heading when the page opens at #practise |
| 21 | Medium | P5 | Do, final explain question | Feedback says to look at the readings at 25 and at 40, but the slider and readings are off screen above and need 15 slider steps | Show the readings at 25 and 40 side by side next to the question |
| 22 | Medium | P6 | Practise, mastery rule in c2.books, c2.eff and c2.peak | A clean guided answer completes a problem type for good, so I mastered c2.books without solving the full-loop problem alone, c2.eff without a target problem alone and c2.peak without a most-work problem alone | Require one clean unaided answer on the hardest type of each skill, at least the full loop and the target inversion, before showing mastered |
| 23 | Medium | P6 | Practise, c2.derive slope problem dw/dT3 | The scaffold says to put in the definitions then factorise or collect terms, but the problem needs differentiation; it is grouped with easy algebra and has no calculus warning | Give it its own type with a differentiate term by term method line, and mark it as optional or needing calculus |
| 24 | Medium | P6 | Do, hand steps after the prediction | The page splits the inversion into labelled T3 and r boxes and confirms about 24.7, so the learner does arithmetic but not the strategy, and the live loop only confirms rounding up | Ask for the exact ratio in one unaided box first, and open the two-step scaffold only after a miss or on request |
| 25 | Medium | P6 | Watch steps 11 and 12 | The work peak and the equal-temperature argument are the hardest ideas in Watch, but both are narrated with no question | Add one ask, such as predicting what happens to work per kilogram as r keeps rising, or choosing which pair with a fixed product has the smallest sum |
| 26 | Medium | P3 | Practise, skill c2.books | The skill was marked mastered after three solo problems that all gave the four temperatures; the exam-format full cycle (only T2, r, T4, gamma, cp and mass flow given) was met once, guided with every step named, and that counted as the type being done | Require one clean unguided full-cycle problem before c2.books can be mastered, or schedule the cycle type among the three solo problems |
| 27 | Medium | P3 | Practise, skills c2.books and c2.derive | Back-work ratio, a standard part of a Brayton exam question, appears only as one algebra item (T3/T4) and no problem asks for it as a number | Add a numeric problem type or a follow-on part asking what share of the expansion work the squeeze takes, with a sense check |
| 28 | Medium | P3 | Watch step 4 and Going further | The relation T3/T2 = r^k is given without proof; its derivation is one line in a closed section and is never practised, though the rest of the unit depends on it | Add a short derivation from cp dT = v dP with the integration shown, and one formula problem in c2.derive that uses it |
| 29 | Medium | P8 | Do task debrief | "ESN 011 was built to 40" is justified by cruise hours, but 40 is the take-off pressure ratio; the course reference has 32.2 at its cruise point plus about 1.52 from the intake, so the evidence shown is for the wrong operating point | Say 40 is the take-off value and add one line on cruise: about 32 in the engine times about 1.5 from the intake, so the share is still about two thirds and the argument holds |
| 30 | Medium | P8 | Watch step 9 and Going further | The 72.3 MW is never followed to the fan in the main path; core flow and bypass air appear only inside a closed panel, and fan power has no number | After 72.3 MW add one line and a small bar: 106 kg/s times 685 kJ/kg is about 72 MW, most of it for the fan that moves the other 954 kg/s, with a computed fan power and a pointer to c3 and c6 |
| 31 | Medium | novice | Practise, skill 1 (helium with γ given) | The problem gives γ = 1.667 but not how to get the exponent, and in Watch that formula is only in the optional slower explanation; using air's 0.2857 gets only "Check your working" | Show exponent = (γ − 1)/γ in the main Watch step and add feedback for using air's exponent on helium |
| 32 | Medium | novice | Practise, mastery count | A right first-try answer on fresh numbers did not count because I had missed that problem before, and a later miss dropped types done from 3 of 3 to 2 of 3; it feels like going backwards | Count the clean answer, or say before the problem that it is a repair round, and do not visibly take back finished types |
| 33 | Medium | novice | Watch steps 6 and 7 | At 1280×800 the Hint, Scratch pad and Calculator buttons start below the card's edge with no scroll cue, on the two hardest steps | Make the card taller or the keypad smaller so the Hint button shows at once |
| 34 | Medium | novice | Watch step 12 | The fixed product and least sum idea goes by in one dense caption with no picture of the sum and no question; the helpful 2 × 8 and 4 × 4 example is only in the optional text | Put the small number example on screen in the main step |
| 35 | Low | P1 | Do, final feedback | "Design task passed ✓" sits below a seven-sentence paragraph that also says the answer of 25 becomes about 35 in real air | Show the pass message first, keep two sentences of why, and fold the real-air caveat into a More line |
| 36 | Low | P2 | Calculator value buttons, Watch and Practise | The button reads "exponent = 0.286" while the question says 0.2857, and it inserts 0.2857 | Show the given value with the same figures as the question |
| 37 | Low | P2 | Watch step 6, efficiency formula | Typing w/qin returns Unknown symbol "ω", a letter the learner did not type | Echo the symbol as typed and suggest using the four temperatures |
| 38 | Low | P2 | Watch step 7, shorten the formula | 1-1/tau is correct so far but is refused as an unknown symbol, although the question has just introduced tau | Reply "Right so far: now write tau as T3/T2" |
| 39 | Low | P2 | Watch step 4, calculator on a phone | Opening the calculator pushes the question and the diagram off screen | Keep a one-line copy of the question above the calculator |
| 40 | Low | P2 | Do, prediction box | "20 K" is accepted as a pressure ratio with no comment | Say that a pressure ratio has no unit, without counting it as wrong |
| 41 | Low | P4 | Watch step 4 feedback and c2.squeeze sense check | The gap from 827 K to 899.6 K is put down wholly to losses, but perfect compression of real air gives about 802 K, so the loss is understated; "a little hotter" also undersells it | Add that part of the difference is the cold-air cp, and replace "a little hotter" with a typical size |
| 42 | Low | P4 | Do brief | "ESN 011's core takes air in at 288.15 K" is the fan-face temperature; core air has already passed the fan root, which the ratio of 40 includes | Say "Air enters ESN 011 at 288.15 K" and note that the ratio of 40 includes the fan root |
| 43 | Low | P4 | Unit page, Sources | The assumptions list leaves out "fuel mass ignored", which the Watch sources do declare; fuel is about 2.4 % of core flow | Add "the fuel's own mass is ignored" to the unit page's list |
| 44 | Low | P4 | Watch step 5 picture | Heat and work on the T-s diagram are labelled in kJ (1,051, 685, 366) although they are per kilogram | Label them kJ/kg, or add "for 1 kg of air" to the picture |
| 45 | Low | P5 | Practise skill 1, helium problem | Using air's exponent 0.2857 for helium gets only "Check your working" | Add a trap that says 0.2857 is for air and to work out (γ − 1)/γ for this gas |
| 46 | Low | P5 | Do, brief | The formula 1 − 1/r with a superscript 0.2857 has no spoken "to the power", unlike the labelled Watch equations | Give the formula the same spoken label as the Watch equations |
| 47 | Low | P5 | Watch, Explain again | The longer text overflows its caption box, which cannot be reached with Tab or scrolled with the Down arrow | Let the box grow to fit the text, or make it focusable and scrollable by keyboard |
| 48 | Low | P6 | Practise, c2.peak verdict question | "Why is the work most there?" appeared three times with identical choices in the same order, so it can be answered by position | Shuffle the choices and rotate two or three different why questions |
| 49 | Low | P6 | Watch step 4 and Practise c2.squeeze | Typing 554 C or 899 C returns "C is not a unit I can read" instead of explaining that the answer is in Celsius | Recognise C and reply that this is Celsius and the question asks for kelvin |
| 50 | Low | P6 | Watch step 2 guess | Choosing "Nearly all of it" shows only the general explanation, although a specific reply for each wrong choice is written in the lesson | Show the reply for the chosen option before the general explanation |
| 51 | Low | P3 | Do task | The hand steps lead to about 24.7 before the live loop opens, so the loop only confirms rounding up, and the trade-off with work per kilogram is only a final multiple-choice question | Add a second condition the learner must check by hand, such as a minimum work per kilogram or a maximum T3 |
| 52 | Low | P3 | Practise, skill c2.derive | The label says "New type of problem: first step shown" on the r = (T3/T2)^(1/k) problem, but only a generic method line appears and no first step | Show the first step (divide by T2) or change the label when no step is shown |
| 53 | Low | P3 | Watch step 11, curves picture | The efficiency and work curves have a visible corner at low pressure ratio, which looks like coarse plotting | Sample the curves more finely between pressure ratios 1 and 5 |
| 54 | Low | P8 | Watch step 9 feedback | The gap from ideal to real is only "Real parts lose more (unit c5)", so an engineer cannot tell how far 65 % is from a real core | Give one approximate real core efficiency computed from the engine model beside the 65 % and 62 % |
| 55 | Low | P8 | Watch step 4 | Typing 900 K, close to ESN 011's real compressor exit temperature of 899.6 K, gets only "Check your working on the scratch pad" | Add a trap near 899.6 K saying that is the real compressor with losses and the question asks for the perfect squeeze |
| 56 | Low | novice | Practise, skill 3 (pressure ratio from heat and work) | Typing the efficiency as 63.6 instead of 0.636 counts as a miss with only "Check this step's calculation", though other problems ask for a percentage | Accept the percentage or give a free reminder to type a fraction |
| 57 | Low | novice | Watch step 4 | Opening the calculator scrolls the question and picture out of view, and its button says exponent = 0.286 while the question says 0.2857 | Keep the question visible and label the button 0.2857 |
| 58 | Low | novice | Do task, choice questions | The first option, which is wrong both times, gets a thick focus ring and looks already chosen | Put focus on the question text instead of the first option |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Check 1, kN to lbf \| right \| 57000
  - Check 2, work per kilogram \| wrong \| 510286, in J/kg instead of kJ/kg
  - Watch step 2, guess the best share \| wrong \| about a third
  - Watch step 4, T₃ after the squeeze \| wrong \| 3293, multiplied by 0.2857 instead of using it as a power
  - Watch step 6, efficiency formula \| wrong \| (T9-T2)/(T4-T3), the share thrown away
  - Watch step 7, shorter formula \| wrong \| 1-T3/T2, upside down
  - Watch step 9, ESN 011 efficiency \| right \| 65.1 %
  - Watch step 10, hotter flame \| wrong \| it rises
  - Skill 1 worked example, T₃ \| right \| 773 K
  - Skill 1 guided, T₃ \| right \| 2.68 then 745 K
  - Skill 1 guided, pressure ratio from temperatures \| wrong \| ratio 2.784 right, then 1.34 from using the power again
  - Skill 1 on my own, turbocharger T₃ \| right \| 371.5 K
  - Skill 1 guided, helium pressure ratio \| right \| 1.584 then 3.16
  - Skill 1 guided, expansion T₉ \| right \| 2.858 then 588 K
  - Skill 1 on my own, pressure ratio \| right \| 32.9
  - Skill 1 on my own, helium T₃ from γ \| wrong \| 374 K, used air's exponent
  - Skill 1 on my own, workshop compressor T₃ from γ \| right \| 536 K
  - Skill 1 on my own, helium pressure ratio \| right \| 2.40
  - Skill 2 worked example, work \| right \| 678 kJ/kg
  - Skill 2 guided, work \| right \| 959, 330, then 629 kJ/kg
  - Skill 2 guided, efficiency from temperatures \| wrong \| 708 and 455 right, then 64.3 %, the share thrown away
  - Skill 3 worked example, efficiency \| right \| 62.0 %
  - Skill 3 guided, efficiency \| right \| 2.729, 0.366, then 63.4 %
  - Skill 3 on my own, helium efficiency \| right \| 33.1 %
  - Skill 3 guided, pressure ratio from heat and work \| wrong \| 63.6 instead of 0.636 in the first step
  - Skill 3 guided again, pressure ratio from heat and work \| right \| 0.592, 2.452, then 23.1
  - Skill 3 guided, heat thrown away \| right \| 1.715, 0.583, then 0.991 MW
  - Skill 4 worked example, best T₃ \| right \| 673 K
  - Skill 4 worked example, why the work is most there \| wrong \| the exhaust is as cold as it can be
  - Skill 4 guided, best T₃ \| right \| 442430 then 665 K
  - Skill 5, fuel flow formula \| wrong \| W/n*H without brackets; the page did not count it as a miss
  - Skill 5, exhaust temperature formula \| wrong \| T3*T4/T2
  - Skill 5, slope dw/dT₃ \| wrong \| -c, a guess
  - Do, prediction \| right \| 25
  - Do, T₃ at 25 \| right \| 723 K
  - Do, efficiency at 25 \| right \| 60.1 %
  - Do, what the number tells you \| right \| enough, a gentler squeeze might do
  - Do, T₃ needed for 60 % \| wrong \| 480 K, divided by 0.6 instead of 0.4
  - Do, exact pressure ratio \| right \| 24.7
  - Do, lowest whole number \| right \| 25
  - Do, what 40 buys and costs \| right \| bigger share, less work from each kilogram
- Stuck points:
  - Watch step 6 \| Did not know how to start the formula and the Hint button was out of sight; the wrong-answer message and two hints got me through
  - Watch step 7 \| Could not do the cancelling on my own; both hints together nearly give the answer, and I followed them
  - Practise skill 1, helium with γ \| Did not know how γ becomes the exponent; hint 1 gave the formula
  - Practise skill 5, slope dw/dT₃ \| Did not know what a slope of a formula is; guessed, then used both hints to build the answer without really understanding it

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 7 | 6 | 8 | complete | 1 | $2.58 | `726d5b2c2231` |
| P2 | 8 | 8 | 6 | 6 | 8 | complete | 1 | $2.89 | `9e1998baecb5` |
| P4 | 9 | 8 | 8 | 8 | 8 | complete | 1 | $1.96 | `837f772d3e01` |
| P5 | 8 | 8 | 7 | 8 | 8 | complete | 1 | $2.42 | `32df9dc00ca4` |
| P6 | 8 | 9 | 7 | 8 | 8 | complete | 1 | $1.82 | `4fcced66722b` |
| P3 | 8 | 7 | 8 | 8 | 9 | complete | 1 | $2.87 | `a92772542622` |
| P8 | 9 | 8 | 8 | 8 | 8 | complete | 1 | $2.30 | `071678e66ae9` |
| novice | 7 | 9 | 7 | 7 | 9 | complete | 1 | $3.03 | `09a3c6d94a75` |

### What was done about round 3 (no tester has seen these changes)

The unit failed its third and last round. These fixes were made afterwards. A further round needs the owner's OK.

- **Rows 1, 4 (High) and 23:** the dw/dT₃ problem is out of the skill and its mastery count. It is optional reading in "Going further", with the working shown. The peak formula now starts from what the Watch teaches (T₃ × T₉ = T₂ × T₄, and T₃ = T₉).
- **Row 3 (High), in part:** some efficiency problems now carry a flame temperature nobody needs, with a trap for using it, and some ask what happens when only the flame gets hotter. Asking for the guess before the derivation waits for c2-KCR-9.
- **Row 2 (High):** the shared player's: a finished problem type is taken back after a right answer with hints. Sent to the conductor.
- **Rows 15 and 16 (accuracy), checked with a separate cycle calculation:** both testers' points hold. With 90 to 92 % polytropic efficiencies in real air, the most work is at a pressure ratio of about 23 to 26, not 36, and at 40 the loop gives up 2 to 3 % of it. The "peak near 36" claim is gone. The design task's explanation now uses the perfect cold-air loop only; the real-air figures are in "Going further", labelled as perfect parts.
- **Also fixed:** rows 5 and 31 (the exponent (γ − 1)/γ is in the Watch and in the problem text), 6 and 45 (air's exponent used on helium), 8 and 34 (the 2 × 8 and 4 × 4 example is spoken and on the board), 12 (exponent cut to 0.29), 21 (both readings are in the feedback), 29 (take-off and cruise pressure ratios), 42, 43, 48, 53, 55, 56.
- **The shared player's or template's Mediums:** rows 7, 9, 10, 11, 14, 17, 18, 19, 20, 22, 26, 32, 33.
- **Not done, because no tester would see the new content:** rows 25 (a question on the work peak), 27 (back-work ratio as a number), 28 (deriving T₃/T₂ = r^k). Row 30 (fan power) belongs to unit c3.
- **Declined:** row 24 (ask for the exact ratio in one box first): the prediction is that unaided box, and a learner who predicts 24.7 skips the two guided steps. Row 13 (a shorter route to mastery): the number of clean answers is a course rule.

### After round 3: the independent review of 7157b7f (BLOCK), and what was changed

No tester has seen these changes.

- **A right answer was marked wrong.** T₃ and T₉ were printed to whole kelvin, so w = cp(T₄ − T₃)(1 − T₂/T₃) missed the tolerance in 253 of 1,635 work and power problems (the reviewer's count). They are now printed to 0.1 K.
- **Rounding along the way.** Each tolerance is now fitted to the taught routes. Full and 4-figure in-between values are always accepted. 3-figure ones are too, unless a trap would fall inside the wider tolerance; that miss then says to keep 4 figures. `test/routes.mjs` tries this on 8,000 problems in all 36 variants: 96,006 typed answers and 27,274 guided boxes, none wrongly refused. 1,179 of the 32,002 answers from 3-figure values get the keep-4 message.
- **No draw where a wrong method gives the right answer.** Counted on the generators' own output, 6,000 draws a skill. Before: a trap inside the answer's tolerance in 65 draws of c2.eff, and inside a guided box in 313 of c2.books and 11 of c2.eff; none equalled the answer exactly. Now: 0 in all four skills.
- **The unneeded flame temperature** is now in every waste and target problem as well as one share problem, each with its own trap, so it comes up on the learner's own.
- **The referee's two Mediums:** the step 12 board says "at the peak", and cp taken as 1 is refused in every draw.
- **Smaller:** the hook picture says "part becomes work"; whole-loop problems name the 0.29 slip; the sense line gives a size for real losses; "work" stands clear of a thin loop in Do.

### Round 3's layout Mediums on the built page

The panel opened the authored page; learners get the built one. Checked there at 1280 × 800, 390 × 844 and 640 × 400 (200 % zoom).

- **Not on the built page:** 7 (the formula stays in view with the first hint open), 18 (the equation fits after a reload), 20 (focus goes to the Practise heading), 33 (the Hint button is in view on steps 6 and 7).
- **Partly:** 19 (the bar is one line, 52 px; the picture is still small).
- **Still there:** 14 (long captions scroll in a three-line box on a phone), 17 (Enter twice resets everything).
- **Not checked there:** 9 (the page on return) and 21 (the readings beside the last Do question).

### After the re-check of 4b965de (MERGE): the last changes

- **Every box takes 3 figures.** Guided efficiency problems refused 1,000 for 1,002.1 K (186 of 91,690 boxes drawn, all of that one kind). Now 0 of 91,690.
- **The rounded-difference route.** cp[(T₄ − T₃) − (T₉ − T₂)] with its differences kept to 3 figures could be told "Use the cp given" (the reviewer's count: 339 of 50,778 answers). It is now in the fit and in `test/routes.mjs`.
- **Copy review:** 5 Medium and 8 Low, all changed. **Design review:** see LOG.md for both rounds.
- Finding 21 (the readings beside the last Do question) and finding 9 (the page on return) are still not checked on the built page.
