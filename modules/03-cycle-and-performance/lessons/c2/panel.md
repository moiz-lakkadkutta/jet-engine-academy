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
