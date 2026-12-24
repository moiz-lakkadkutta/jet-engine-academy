# m3 persona panel

Written by `node tools/panel.mjs --unit m3` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-24 · model: sonnet · prompt hash: `69943b1a7475` · cost this run: $9.05
- Panel: P1 P2 P4 P5 P6 P3 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m3.html (c2fd8d8a8224)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

In bold, added after the round: what became of each finding. The ratings are the testers’ own.

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, all skills | 6 skills, 35 to 50 min, at least 6 problems on skill 1; one rounding slip on a guided problem forced another guided one, and there is no natural stopping point, so I would give up | Offer one-skill sessions with a clear "done for today" point, and let a single rounding slip be fixed without repeating the guided stage **[shared, row 9]** |
| 2 | High | P1 | Review, check 1 | The first task of the unit is a multi-step backwards de Haller problem (most work before the limit); a miss says only "Check your working" and the worked solution appears only after two misses (03-review-miss.png) | Start with a one-step ratio check, or offer the worked solution and a "skip to Watch" link after the first miss **[part fixed: the shortest question now comes first; the reply to a miss is shared, row 46]** |
| 3 | High | P4 | Watch steps 11-12 and Practise m3.stage last stage | The stage rise is work/1004.5 = 50.1 K even at 854.5 K inlet (picture shows +50 K, script says "the same rise"), giving 904.6 K at exit against T3 899.6 K; the model's last-stage rise is 45.1 K, and eleven 50 K rises from 377.6 K give about 929 K | Show the real rear-stage rise (about 45 K) with a local cp, or say on screen that cold cp overstates the rise by about 10 % at the back and that the pressure ratio survives because cp nearly cancels in 3.5ηΔT/T **[fixed]** |
| 4 | High | P6 | Watch step 5 and skill m3.limit | The loading limit of about 0.37, the answer to the unit's hook, is only stated; the learner computes W2/W1 from a given loading and never finds the highest loading, in Watch or Practise | Add an ask after step 5 for the largest loading at phi 0.55 and add that problem type to m3.limit **[fixed: the reply now shows how 0.37 is found; no new question (fix, don’t add)]** |
| 5 | High | P6 | Watch step 12 and exit task | Last-stage inlet 854.5 K appears with no method; the lesson's equal rise gives 377.6 + 10 x 50.15 = 879 K, and Practise supplies the temperature, so the learner cannot find the last-stage ratio from the exit task's data | Show how 854.5 K is obtained (hot-air cp) or say it must be given, and have the learner compute first and last ratios in the Do **[fixed: Watch says the 854.5 K comes from the engine model, and why]** |
| 6 | High | P3 | Watch, Practise, whole unit | No flow or blade angles and no Euler work equation seen; triangles come only from phi and (1 plus or minus psi)/2 at reaction one half, so angle-based exam questions are never practised | Add angle-based velocity triangles and Euler work, with at least one problem type that starts from angles **[scope, for the reviewer; angles named in "Explain again" of step 5]** |
| 7 | High | P3 | Unit page, Practise (no exam depth) | No exam-depth section; diffusion factor is only named, work done factor is left out, and no practice problem combines work, reaction, pressure ratio and diffusion factor as a Dixon and Hall ch. 5 or Saravanamuttoo ch. 5 question would | Add an optional exam-depth set with a multi-part stage problem including diffusion factor, work done factor and a reaction other than one half **[scope, for the reviewer]** |
| 8 | High | P10 | Watch and unit page, shaft speed and stall | Shaft speed is shown as "10,500 rpm" and "N", and I saw no text calling it N2; "stall" appears only in the symbols list and "surge" was not found, so nothing links de Haller to what happens on the flight deck | Say "N2" where 10,500 rpm first appears, and add one spoken line that flow breaking away across stages is compressor stall or surge **[part fixed: N2 is named; the course keeps the word stall to the symbols list, which now has surge too]** |
| 9 | High | P10 | Watch and Practise, link to hardware | No borescope, blade damage, tip clearance, fouling or OGVs found; variable vanes appear only in "Explain again" on step 14, so a practitioner gets no reason to care at the engine | Add a spoken beat on what nicks, erosion, dirt and mis-rigged variable vanes do to the slow layer and stall margin **[part fixed: dirt, nicks and variable stator vanes named in "Explain again"]** |
| 10 | High | P10 | Watch chapter 2, W2 over W1 question (step 5) | A double square-root formula with φ, ψ and reaction arrives within minutes and a number is asked straight away; a non-mathematical learner is likely to skip it | Show one triangle with real numbers first (speed in, speed out, 72 %), then the formula, with the worked case visible rather than hidden in "Explain again" **[part fixed: the loading is explained in the question; for the reviewer]** |
| 11 | High | novice | Review, question 1 | "Start the unit" leads a newcomer straight to a multi-step de Haller problem using swirl and Vθ from unit m1; no skip button on the question, and the worked solution and Next appear only after two misses | Offer "New here? Go to Watch" and a skip on every Review question **[part fixed as 2; the way past is shared, row 7]** |
| 12 | Medium | P1 | Unit page and Review, returning | After Watch and Do were passed, the main button still says "Continue: Review", and Review had restarted at check 1 of 3 with a new problem although I had finished two | Keep Review progress and point the main button at the real next step (Practise skill 1) **[shared, row 7 and 10]** |
| 13 | Medium | P1 | Watch step 5 | A nested square-root formula arrives with "ψ, the loading" before the narration or picture says what loading is; work divided by U² first appears at step 7 (w6.png) | Add one sentence and a picture label saying ψ is stage work divided by U² before the formula **[fixed]** |
| 14 | Medium | P1 | Watch step 11 | η now sits in the exponent (3.5η), while Review (from m1) had just marked me wrong for leaving η off the temperature rise; the reason is only in "Explain again, slower" | Say in the main narration that this is a different efficiency (polytropic) and that it goes in the power **[fixed]** |
| 15 | Medium | P1 | Watch steps 12 to 14 | Three new relations (reverse power rule, temperature rise, blade height with ṁ, ρ, Cx) arrive one after another with nothing to type, and my attention drifted | Add a one-tap prediction or a small number question between them **[left: a new question would add; for the reviewer]** |
| 16 | Medium | P1 | Watch step 8, formula entry | The classic missing-brackets answer "Δh₀ ÷ ψ × U²" got only "Check it line by line on the scratch pad" | Add a trap for this: "Put ψ × U² in brackets" **[fixed]** |
| 17 | Medium | P1 | Do, de Haller Yes/No question | I clicked "No" and the reply began "Yes. The ratio is below 0.72", which reads as if I was told the opposite | Begin the reply with "Right. It does not keep to the rule" **[fixed]** |
| 18 | Medium | P1 | Practise skills 2, 4, 5 and 6 | The left panel shows the opening engine picture ("11 stages, 2 stages") which has nothing to do with the problem and pulls attention away (s4.png, s5.png, s6.png) | Show each problem's own sketch, as skills 1 and 3 do **[shared, row 42]** |
| 19 | Medium | P2 | Watch, captions at 390x844 | Captions are clipped to about three lines mid-sentence behind a small chevron (11-watch1.png, 14-step4.png, 27-step13.png), so a skimming phone user misses the end, including the rule being taught | Give the caption box more height on phones or split long captions into shorter ones **[shared, row 12]** |
| 20 | Medium | P2 | Watch step 8 and formula answers | Typing dh/psi U^2 (bottom not bracketed) only says "Check it line by line on the scratch pad" (22-formula.png) | Detect the order-of-operations slip and say to bracket everything being divided by **[fixed]** |
| 21 | Medium | P2 | Practise, length | "35 to 50 min", six skills and "At least 6 more problems" or more on each, which reads as endless to a bored learner | Offer a short first round, such as one problem per skill, and show progress towards it **[shared, row 9 and 103]** |
| 22 | Medium | P4 | Watch step 5, formula skill, Sources assumptions | Constant axial speed through the rotor and every stage is used by the triangles and blade heights but I found no statement of it, and the formula skill claims "In any compressor stage" the inlet swirl is R + ψ/2 | Add constant axial speed to the listed design assumptions and say it at step 5; replace "In any compressor stage" with "In a repeating stage with constant axial speed and radius" **[fixed]** |
| 23 | Medium | P5 | Watch, chapter label on the picture | "Chapter 1 of 4 · Two stages drive eleven" settles at 0.28 opacity with half-alpha text on black, about 1.4:1, and is unreadable at 200% zoom (/tmp/jet-panel/m3/P5/27-chap.png) | Keep the label at 4.5:1 or better, with no fade below that **[as meant: dimmed only while the card "Pick up where you left off?" is open]** |
| 24 | Medium | P5 | Unit page and Watch pictures, motion | 15 infinite animations run on the unit page with no pause or stop control, although the reduced-motion setting does stop them | Add a visible pause-motion button or stop the loops after 5 seconds **[shared, row 44]** |
| 25 | Medium | P5 | Watch step 1 to 2, focus order | Pressing Enter on "Next step" moves focus to the first guess choice, so a second Enter meant to advance answered "The turbine cannot supply more power" | Move focus to the question text or group, not to an answer button **[shared, row 25]** |
| 26 | Medium | P5 | Watch, Review, Practise and Do, headings | These views have no H1, and Watch questions, the Review question and Practise skill titles are not headings, so heading navigation finds only the section H2 and a Next or Do-step heading | Give each view an H1 and mark each question and skill title as H2 or H3 **[shared, row 15]** |
| 27 | Medium | P5 | Watch captions at 200% zoom | The caption box shows about two of many lines, and "Show all the text" is reached only after the controls and chapter list in Tab order | Put the expand button right after the player controls or let the captions grow at this size **[shared, row 12]** |
| 28 | Medium | P6 | Do, find lowest phi | A wrong 11-stage entry replies that a higher phi only makes the Mach number larger and to give each stage less to do, which answers the final why-question before the learner reasons it | Say only which limit fails and ask what happens to it as phi rises **[fixed]** |
| 29 | Medium | P6 | Do, why can't a higher phi | The explanation is a three-choice pick with obvious distractors after the earlier feedback, so the learner recognises rather than produces it | Ask the learner to say which limit pushes phi up and which down, or to compose the reason in two picks before showing the model answer **[fixed with 28: the reply no longer gives the reason away]** |
| 30 | Medium | P6 | Watch steps 6 and 14 | The phi against Mach trade and the blade-height relation are narrated with no prediction or question, and the worked height and temperature cases are mostly behind Explain again | Add one predict-then-see question for the phi trade and one completion step for blade height **[left, as 15]** |
| 31 | Medium | P6 | Watch step 8 formula ask | The common slip dh/psi*U^2 (missing brackets) gets only the generic Check it line by line | Add a trap that says U squared has ended up on top and to bracket the work of one stage **[fixed]** |
| 32 | Medium | P6 | Review question 1 | A wrong de Haller work answer (58.7) gets only Check your working, while questions 2 and 3 diagnose the slip | Add traps for the usual slips, such as taking 0.72 of blade speed or leaving out the axial speed **[m1’s problem, shared, row 86]** |
| 33 | Medium | P3 | Watch steps 11 and 12, stage pressure ratios | Each stage rises 50.15 K with cold-air cp, yet the last stage starts at 854.5 K (so ends near 904.6 K, not 900 K) and eleven rises from 377.6 K give 929 K, not the 900 K quoted | Say plainly that the constant-cp stage rises do not add to the model exit temperature, or use a cp that matches each stage **[fixed]** |
| 34 | Medium | P10 | Review, question 1 | A wrong answer (48) got only "Not yet. Check your working" and a pointer to m1, on a question needing full velocity-triangle work | Show the first step or a short worked line after a miss **[m1’s problem, shared, row 46]** |
| 35 | Medium | P10 | Do, de Haller yes/no question | After clicking "No" (correct) the reply begins "Yes. The ratio is below 0.72", which reads as if the answer was Yes | Begin the reply with "Right: no." **[fixed]** |
| 36 | Medium | P10 | Watch steps 1 to 4, shop words | A stage is defined only in "Explain again"; vanes are "still vanes" and the inlet guide vanes are "vanes in front of the first rotor", never stator, IGV or VSV | Put the stage definition in the spoken line and give the shop names once **[fixed]** |
| 37 | Medium | P10 | Practise, skill 6 formulas | Mastery requires typing algebra such as blade height from P, T, Rg, Cx and r without density, far from anything a B1 engineer does | Make the hardest rearrangements optional for mastery, or give more scaffolding **[shared, row 47]** |
| 38 | Medium | novice | Do, de Haller yes/no | After clicking No, the feedback starts "Yes. The ratio is below 0.72", which reads as contradicting the answer | Start with "Right: no." **[fixed]** |
| 39 | Medium | novice | Watch step 8, formula entry | Typing Δh₀ ÷ ψ × U² (missing brackets) got only "Check it line by line on the scratch pad" | Detect the missing brackets and say "put ψ × U² in brackets" **[fixed]** |
| 40 | Medium | novice | Watch step 11 and Review question 2 | The pressure ratio power 3.5η is given with little reason; the "more" text refers to unit m1 practice a newcomer never did | Add one plain line on where 3.5 comes from, without relying on m1 **[fixed]** |
| 41 | Medium | novice | Do, hand-check steps | The boxes for stage work, ψ, W₁/U and W₂/U show no formula and no hint button before the first try, so I had to recall them from Watch and Practise | Add a "show formula" link on each step **[left: the task tests what Watch and Practise taught, and the rule comes after a first miss]** |
| 42 | Medium | novice | Unit page and Do end | After a passed design task the page reads 0 of 6 mastered and Practise is 35 to 50 min, with no small stopping point | Show partial progress and suggest one 5 minute goal for tomorrow **[shared, row 9]** |
| 43 | Low | P1 | Review check 1 | A random guess of 70 was answered "70 is the answer rounded to 1 significant figure", which tells me the answer | Do not confirm a 1-figure value as correct-but-short **[shared, as meant: a rounded right answer is a free note]** |
| 44 | Low | P1 | Watch formulas, W₂/W₁ | The large italic W looks crossed out, and I wondered whether it was a different symbol (w5.png) | Use an upright or non-overlapping W in displayed formulas **[shared: the course’s formula font]** |
| 45 | Low | P2 | Practise m3.height, unit slips | "8.66 cm" is explained well, but 8.66 typed without a unit in the metres box only says "Check this step's calculation" (38-cm.png) | Catch answers that are out by 100 or 1000 and name the unit conversion **[fixed]** |
| 46 | Low | P2 | Watch number asks against Do and Review | Watch marks 52 right for 51.7, while Do refuses 55 for 55.45 as too few figures, so the rounding rule feels uneven | Apply the same significant-figure reminder everywhere, or say that Watch is more lenient **[shared: Watch accepts two figures]** |
| 47 | Low | P2 | Practise m3.count worked example | Step 3 prints "12.46 → 13" and then asks me to type the number of stages (30-practise.png), so I just copied it | Hide the result until the learner has typed it, or show it as a finished step **[fixed]** |
| 48 | Low | P2 | Watch step 5 picture | At phone size the label "ψ = 0.5" in that font looks like "φ = 0.5" next to "φ = 0.55"; I had to zoom to tell them apart (15-label.png) | Use a clearer psi glyph or write "loading ψ = 0.5" **[fixed]** |
| 49 | Low | P4 | Do, de Haller yes/no step | After the correct answer "No" the feedback starts with "✓ Yes.", which reads as contradicting the answer (/tmp/jet-panel/m3/P4/do3.png) | Start the reply with "Right." or "Correct, it does not." **[fixed]** |
| 50 | Low | P4 | Watch step 1 explain-again, GEnx ten stages | It promises "The end of this unit says how it can do that", but the explanation appears only after passing the Do task; ten real stages is an expert's first objection | Give one sentence at Watch step 10 (higher blade speed and transonic front stages) **[fixed]** |
| 51 | Low | P4 | Watch velocity triangles | No direction of blade motion and no flow angles or angle convention are shown, so a designer cannot map the picture to β1 and β2 | Add a blade-speed arrow to one triangle and one explain-again line giving β1 and β2 from the axial direction **[part fixed: the angles are in "Explain again" of step 5]** |
| 52 | Low | P4 | Review question 1 worked solution | "slowing a fan down eventually fails de Haller (the design task)" points to unit m1's design task, but inside m3 it reads as m3's compressor task | Say "unit m1's design task" or drop the bracket **[m1’s text]** |
| 53 | Low | P5 | Watch step 8 formula keypad | After a wrong formula the whole entry is selected, so pressing a symbol button by keyboard replaced my formula with a single "+" | Collapse the selection to the end before a keypad button inserts **[shared, new]** |
| 54 | Low | P5 | Practise, Next problem | Focus moves to the new problem paragraph with no visible focus indicator | Show the focus ring on the programmatically focused paragraph **[shared, new]** |
| 55 | Low | P5 | Practise and Watch input labels | Accessible names read oddly, such as "Whole stages, rounded up in stages" and "Your answer in (ratio, no unit)" | Write the labels as "Number of whole stages" and "Your answer, a ratio with no unit" **[shared, row 32]** |
| 56 | Low | P6 | Practise skill m3.count worked example | The final answer is printed beside the empty box, so the learner only copies 8 and is told Right on the first try | Leave the rounding step blank for the learner to fill **[fixed]** |
| 57 | Low | P6 | Practise skill m3.derive worked example | The method line says to do the same to both sides but the example only substitutes one expression into another | Change the method line to match the example or show a rearrangement **[fixed]** |
| 58 | Low | P6 | Review picture | The review questions about a fan section and an annulus show the unit's opening shaft picture, not the problem's triangle or ring | Show a picture of the problem being asked **[shared, row 42]** |
| 59 | Low | P3 | Watch blade height, Practise skill 5 | Constant axial speed through all stages gives the 13.6 cm to 1.9 cm blade heights, and it is not stated as a simplification of real compressors | Add one line saying real designs usually lower axial speed towards the rear, which makes the rear blades taller **[fixed]** |
| 60 | Low | P3 | Do, de Haller yes or no question | After answering No, the reply begins "Yes. The ratio is below 0.72", which reads as a contradiction | Begin the reply with "Right." **[fixed]** |
| 61 | Low | P10 | Watch step 1 "Explain again" and Watch ending | It promises "the end of this unit says how" the GEnx does it in ten stages, but that answer appears only after finishing the Do task | Say the reason in one line at the end of Watch **[fixed]** |
| 62 | Low | novice | Review worked solution at 1280×800 | The sticky Next problem button covers the last solution line until you scroll | Add bottom padding under the solution **[shared, row 14]** |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1 de Haller ratio \| wrong \| 0.417 (Cx divided by U)
  - Review 2 fan pressure ratio \| wrong \| 1.15
  - Review 3 axial speed \| wrong \| 93.7 (used the whole disc)
  - Watch 2 guess the limit \| wrong \| blades would break
  - Watch 5 speed ratio \| right \| 0.650
  - Watch 7 work of one stage \| wrong \| 51698 (J/kg instead of kJ/kg)
  - Watch 8 formula for n \| wrong \| Δh₀ ÷ ψ × U² without brackets
  - Watch 9 stage count \| right \| 11
  - Watch 11 first stage pressure ratio \| right \| 1.48
  - Practise skill 1 worked \| right \| 9
  - Practise skill 1 guided \| right \| 60.52, 7.386, 8
  - Practise skill 1 booster \| right \| 5
  - Practise skill 1 from rpm \| right \| 362.9, 48.72, 12.38, 13
  - Practise skill 2 worked \| right \| 1.49
  - Practise skill 2 guided \| right \| 38.83, 1.1049, 1.37
  - Practise skill 2 ten stages \| right \| 45.5, 45.30, 1.1336, 1.48
  - Practise skill 3 worked \| right \| 0.807
  - Practise skill 3 rule check \| right \| yes
  - Practise skill 3 guided \| right \| 0.9176, 0.7259, 0.791
  - Practise skill 4 worked \| right \| 298
  - Practise skill 5 worked \| right \| 0.0962
  - Practise skill 6 temperature rise formula \| wrong \| gave the exit temperature, forgot to take away T₁
  - Do prediction \| right \| 12
  - Do work of one stage \| right \| 55.45
  - Do loading \| right \| 0.3967
  - Do W₁/U \| right \| 0.8890
  - Do W₂/U \| right \| 0.6273
  - Do speed ratio \| right \| 0.7057
  - Do keeps the rule \| right \| no
  - Do lowest φ design \| right \| 12 stages, 0.54
  - Do why not eleven stages \| right \| air meets the first blades too fast
- Stuck points:
  - Review question 1 \| Did not understand swirl or Euler; used a hint, missed again, then opened the worked solution to get Next problem
  - Watch step 8 \| Formula rejected with a generic message; added brackets by my own guess and it passed

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 5 | 8 | complete | 1 | $1.34 | `10e9ee919c99` |
| P2 | 7 | 8 | 7 | 6 | 9 | complete | 1 | $1.18 | `5e0cfe63fbc2` |
| P4 | 8 | 7 | 8 | 7 | 7 | complete | 1 | $1.09 | `0e8e0ee8edf5` |
| P5 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $1.11 | `6d9c164e9a05` |
| P6 | 7 | 7 | 7 | 7 | 8 | complete | 1 | $1.21 | `5345a01d1303` |
| P3 | 8 | 4 | 7 | 6 | 7 | complete | 1 | $0.92 | `d31b2da700f9` |
| P10 | 6 | 7 | 6 | 5 | 8 | complete | 1 | $0.83 | `c05b50733a75` |
| novice | 6 | 7 | 7 | 6 | 8 | complete | 1 | $1.37 | `04f3a8a2f5ce` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-24 · model: opus · prompt hash: `9eb6ac22161d` · cost this run: $20.91
- Panel: P1 P2 P4 P5 P6 P3 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m3.html (734970e9c07e)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 5 | One screen brings in φ, half of 1 plus or minus ψ, reaction one half, division by U and Pythagoras, then asks for a two-root calculation; where the halves come from is only at the end of Explain again, and a wrong 0.24 got only "Check your working" | Split it into two steps: show where the two sides come from and ask for W₁/U, then ask for W₂/U and the ratio **[fixed: two steps, W₁/U first, then W₂/W₁; the reason for the halves is in "Explain again" of the first]** |
| 2 | High | P2 | Watch step 9, number of whole stages | Typing 10, the tempting rounded-down answer to 10.7, gets "Close: that is the answer rounded. Give at least 3 significant figures" and is not marked wrong, although the answer is 11; only 10.0 reaches the "Round up" reply | Treat this ask as a whole-number answer as Practise does, and check named mistakes before the rounding note so that 10 always gets "Round up" **[fixed: Practise judges a whole number; Watch asks with three choices, and 10 gets "Round up" (m3-KCR-13)]** |
| 3 | High | P4 | Watch step 9 and Practise skill 1 (m3.count) | Typing 10 stages when the answer is 11 or 12 gets "Close: that is the answer rounded. Give at least 3 significant figures", not marked wrong; the prepared "Round up" message never shows, and the practice box asks for 3 significant figures on a stage count | Set whole: true on m3.count and its last step as m2 does, and make the Watch question judge whole numbers exactly so the round-up message appears **[fixed: Practise judges a whole number; Watch asks with three choices, and 10 gets "Round up" (m3-KCR-13)]** |
| 4 | High | P5 | Watch step 9 and Practise m3.count | Rounding 10.7 down to 10 when the answer is 11 gets "Close: that is the answer rounded. Give at least 3 significant figures" instead of the "Round up" reply, and in Practise the problem still counts as clean (w9ten.png, p5ten.png) | Skip the rounding and significant-figure checks for whole-number answers so the round-down trap fires first **[fixed: Practise judges a whole number; Watch asks with three choices, and 10 gets "Round up" (m3-KCR-13)]** |
| 5 | High | P6 | Watch step 9, count the stages | Typing 10, the classic round-down mistake, gets "Close: that is the answer rounded. Give at least 3 significant figures" and is not marked wrong; the authored "Round up" reply appears only for 10.0 | Treat whole-number answers as whole in the Watch, as Practise does, and check named mistakes before the rounding note **[fixed: Practise judges a whole number; Watch asks with three choices, and 10 gets "Round up" (m3-KCR-13)]** |
| 6 | High | P3 | Practise and Do | No exam-length problem: each Practise item asks for one result, the unit has no Exam depth section, and the Do task never asks for the first and last stage pressure ratios named in the exit level | Add an optional Exam depth question on one machine: temperature rise, work, stage count, de Haller check, first and last stage ratios, blade height **[part fixed: the exit level no longer names the two ratios; exam depth is new content, for later]** |
| 7 | High | P10 | Practise, skill 1 (number of stages) | Typing 10 when the answer is 12 (and again when it was 11) gives "Close: 10 is the answer rounded to 1 significant figure... Give at least 3", so a wrong stage count is called close and the round-down mistake is not corrected (p_ten.png) | Turn off the significant-figure check for whole-number answers, use the "Round up" reply, and hide the "Give 3 significant figures" note there **[fixed: Practise judges a whole number; Watch asks with three choices, and 10 gets "Round up" (m3-KCR-13)]** |
| 8 | High | P10 | Watch step 3 and whole unit, link to hardware | Stall and surge are never spoken and appear only in the symbols list; dirt, nicks and variable stator vanes are only in "Explain again"; borescope limits, blending and tip clearance are absent, so a practitioner gets little reason to care | Say in the spoken line of step 3 that engineers call this stall, and surge when the whole flow turns back, and that nicked or dirty blades get there sooner **[part fixed: step 3 says it in plain words, and the symbols list names unit m4, where stall and surge are taught; check M1C-12 keeps the word out of the lesson]** |
| 9 | Medium | P1 | Practise, time estimate | The skill counters add up to at least 39 problems with no slips, many with three or four steps, against a stated 35 to 50 min, so a rusty learner overruns and feels slow | Give an honest range, show time per skill, and suggest one or two skills per sitting at the start **[shared, row 47]** |
| 10 | Medium | P1 | Practise skill 6, second problem | The formula skill jumps from one division to the full pressure ratio (1 + ψU²/(cp T₁))^(3.5η), with only "Work: ψU²" as a start and the 3.5 left to memory | Put the simpler T₁ and ΔT version first, and remind the learner of the 3.5η power in the first-step-shown problem **[left: the order of the problem types; the first line shown is shared, row 53]** |
| 11 | Medium | P1 | Watch steps 12 to 14 | Three steps in a row ask nothing, while two of them bring in new formulas (the backwards pressure rule and blade height), so attention drifts before they are practised | Add one quick question, such as whether the last blades are taller or shorter and why, or a one-line calculation **[left: a new question would add]** |
| 12 | Medium | P1 | Do, opening screen | Eleven sentences of assumptions sit under the prediction box and stay there through every later step | Keep one line and fold the rest under "Assumptions" **[fixed: folded under "What we assume"]** |
| 13 | Medium | P1 | Practise skills 2 and 5 | Pressure ratio and blade height problems show the opening engine picture, which does not help with the problem | Show the temperature bars for skill 2 and the ring with r and blade height for skill 5 **[left: a new picture would add; for the reviewer]** |
| 14 | Medium | P2 | Practise, Blade height from continuity (answer in metres, pressure in kPa) | Typing the correct height in millimetres (87.4 for 0.0874 m) gets "Use Pa for the pressure", which blames a step that may be right | When both slips give the same factor of 1,000, name both: check that the height is in metres and the pressure in Pa **[fixed: the reply names both units]** |
| 15 | Medium | P2 | Practise, Derive and rearrange stage relations | √Δh₀/nψ typed for √(Δh₀/(nψ)) counts as a miss with only "Check it line by line on the scratch pad", while sqrt(dh/n*psi) gets a free bracket note | Recognise a root that should cover the whole fraction and give the same free bracket note **[fixed: a free bracket note]** |
| 16 | Medium | P2 | Watch step 5, W₂/W₁ from φ and ψ | φ, ψ, reaction, the two halves and Pythagoras arrive in one step; the phone caption is cut after three lines, opening it covers the triangle, and the reason for the halves is only in "Explain again, slower" | Split the step in two, build the triangle first and then ask for the ratio, and keep the caption clear of the triangle **[fixed: two steps; the cut caption is shared, row 12]** |
| 17 | Medium | P2 | Practise, all six skills | Three clean answers plus every problem type for six skills feels like a slog on a phone; a slip leaves the count at 0 of 3 and "At least 6 more problems" shows from the start | Offer a short route of one clean answer per skill before the Do task, and leave full mastery for later reviews **[shared, row 47]** |
| 18 | Medium | P4 | Watch step 10 | The 5.5 to 1 stage ratio is explained by loading alone, but 1.47 / 0.36 is only about 4.1; most of the rest is the turbine's larger mean radius (0.41 m against 0.34 m, U² 1.45 times larger), which neither the narration nor Explain again mentions | Add one sentence saying the turbine blades also move faster because they sit at a larger radius, with 4.1 and 1.45 in Explain again **[fixed: in "Explain again" of step 11]** |
| 19 | Medium | P5 | Practise m3.count, answer box | The line under a "how many stages" box says "Give 3 significant figures" and the worked answer reads "8.000 stages" (p1b.png, p2.png) | For count answers show "Give a whole number" and print 8 stages **[fixed]** |
| 20 | Medium | P5 | Watch step 2 and Do choice questions, focus order | Focus jumps onto the first answer button instead of the question, so a second Enter submits a wrong answer; on the last Do question that button is partly below the screen (w2.png, do4.png, do8.png) | Move focus to the question heading and scroll the question and choices into view **[shared, row 24]** |
| 21 | Medium | P5 | Watch captions at 200% zoom | The caption box shows two lines of up to seven, and expanding it covers the W₂/W₁ and Mach rows of the picture (w6cap.png) | Let captions grow below the picture or put the full step text in the right-hand column **[shared, rows 3 and 12]** |
| 22 | Medium | P5 | Do, φ step buttons at 200% zoom | The labels −.05, −.01, +.01 and +.05 break mid-number, showing "−.0" above "5" (do10.png) | Stop the labels wrapping and write 0.05 in full, using two rows of buttons if needed **[fixed]** |
| 23 | Medium | P5 | Unit page picture, motion | Fifteen endless animations run on the unit page and no pause or stop button was found | Add a visible pause-motion button or stop the loops after 5 seconds **[shared, row 44]** |
| 24 | Medium | P6 | Unit page and Watch steps 1 to 9 | The intro says the compressor needs 11 stages and the picture is labelled 11 stages, so the learner can answer the main question without calculating | Hide the count until step 9, for example "many stages" or "? stages" **[left: the opening asks why there are so many, and the count is worked out in step 10]** |
| 25 | Medium | P6 | Watch step 5, de Haller's limit | The learner tests only a loading of 0.5; the feedback then states the key limit of about 0.37, so the number that sets the stage count is never produced by the learner | Ask the learner to try a second loading or choose the highest one that passes before showing 0.37 **[left: a second question would add; the reply shows two more loadings]** |
| 26 | Medium | P6 | Do, feedback on 11 stages | The reply says 11 stages need φ = 0.58 where Mach is already 0.908, which answers the later question on why a higher φ cannot save eleven stages | First ask the learner to raise φ and watch both limits; give the numbers only after a second miss **[fixed: the reply names only the limit that fails at the φ typed]** |
| 27 | Medium | P6 | Do, final design | The hand steps cover only the failing 11-stage design; 12 stages at φ = 0.54 can be found by trial with live ticks, and Mach is never worked by hand | Ask for W₂/W₁ of the chosen design by hand before accepting it, and show how Mach follows from W₁ **[left: new content, for later]** |
| 28 | Medium | P3 | Practise, m3.derive | The skill called Derive is mostly rearranging; no item derives swirl R ± ψ/2 from the velocity triangles or the 3.5η power from the definition of polytropic efficiency, and the Watch only states them | Add two show-that derivations, or put both proofs in Explain again and rename the skill **[left: new content, for later]** |
| 29 | Medium | P3 | Do, Mach limit | The Mach number decides the answer (11 stages fail at 0.908 against 0.90) but the unit gives no static temperature, speed of sound or formula, so it cannot be checked by hand | Show T₁ = Tt₁ − V₁²/(2cp), a = √(γRT₁) and M = W₁/a with this design's numbers, and add one hand step for it **[left: new content, for later]** |
| 30 | Medium | P3 | Watch step 12 | The picture shows +45 K at 854.5 K beside a ratio of 1.20, but 45 K in the rule just taught gives about 1.17; the reason is only in Explain again | Put a short note on the picture that the rule uses 50 K with cool-air cp, or show the rule's own rise **[fixed: the picture says that hot air warms less for the same work; the sum is in "Explain again"]** |
| 31 | Medium | P3 | Watch step 11 and skill m3.poly | Polytropic efficiency is used throughout but never related to the overall isentropic efficiency of the whole compressor, a standard multistage exam question | Add one worked conversion for the pressure ratio of 17.3 and one practice type **[left: new content, for later]** |
| 32 | Medium | P3 | Skill m3.limit | Reaction is one half in every number problem; only one formula item keeps R general, so other reactions are not practised with numbers | Add a problem type with a given R, using R + ψ/2 and R − ψ/2 **[left: new content, for later]** |
| 33 | Medium | P10 | Watch step 5 (W₂/W₁ question) | A double square-root formula in φ and ψ comes one step after the 72 percent rule and a number is asked at once, with the worked case only in "Explain again" (w5.png) | Show one triangle with real speeds in m/s first, then the formula, and offer the worked case beside the question **[fixed: two steps, W₁/U first, then W₂/W₁; the reason for the halves is in "Explain again" of the first]** |
| 34 | Medium | P10 | Practise, all skills | The problems seen and the skill wording are all design-office cases and none starts from a worn, dirty or damaged compressor | Reword one existing problem type around a shop case, such as a measured stage on a worn compressor with lower efficiency **[left: new content, for later]** |
| 35 | Medium | P10 | Practise, skill 6 (derive and rearrange) | Mastering the unit requires typing algebra for four types of formula, far from a maintenance engineer's work | Make the hardest rearrangements optional for mastery or add more scaffolding **[left: new content, for later]** |
| 36 | Medium | P10 | Review, check 3 (de Haller) | A miss on a multi-step velocity-triangle problem says only "Not yet. Check your working" plus a link to m1 | Show the first step or name the likely slip after the first miss **[m1’s problem, shared, row 46]** |
| 37 | Medium | novice | Practise, all six skills | Mastery took 48 problems in one repeated pattern, 12 of them in skill 6, where two correct answers did not raise the count; tiring for a short attention span | Split Practise into two sittings with a clear stop after skill 3, and shorten the formula skill **[shared, row 47]** |
| 38 | Medium | novice | Watch step 5 | One caption brings in φ, ψ, a reaction of one half and Pythagoras, then asks for a two-root calculation; φ and ψ come from unit m2 and nothing points to the slower worked case | Split into two steps, or show the worked case before the question **[fixed: two steps, W₁/U first, then W₂/W₁; the reason for the halves is in "Explain again" of the first]** |
| 39 | Medium | novice | Review, checks 2 and 3 | Hints lean on memory: "as before" and "the swirl the work needs (Euler)" never state swirl = work ÷ blade speed, so a rusty learner cannot start | State the missing rule in words and symbols in the last hint **[m1’s problem, shared, row 46]** |
| 40 | Medium | novice | Do | The design task never asks for the first and last stage pressure ratios, though the exit task includes them | Add two short boxes for the first and last stage pressure ratios of the chosen design **[fixed in the brief: the exit level no longer names the two ratios; Practise asks for both kinds, first and last stage]** |
| 41 | Low | P1 | Review question 3 | Leaving out the axial speed (0.516) got only "Check your working" | Add a named reply: both speeds also have the axial part **[m1’s problem, shared, row 46]** |
| 42 | Low | P1 | Do, live model | The answer box asks for the "Lowest φ that works with 11 stages" although no φ works with 11, and the aim of fewest stages is not repeated beside the controls | Repeat the aim there and word the box as "Lowest φ for my design" **[fixed]** |
| 43 | Low | P1 | Practise skill 1 | A whole-number answer is shown as "9.000 stages" in the solution, and the note under the box asks for 3 significant figures | Show "9 stages" and hide the figures note for whole-number answers **[fixed]** |
| 44 | Low | P2 | Practise, Number of stages from the total work | "Give 3 significant figures" is printed under a box that wants a whole number of stages | Replace it with "Give a whole number" for this skill **[fixed]** |
| 45 | Low | P2 | Do, Check my design with 11 stages | The reply to a wrong φ already says 11 stages need φ = 0.58 where Mach is 0.908, which gives away the final "why can't eleven work" question | Say only which limit fails at the φ typed, and keep the 0.58 and 0.908 for the final explanation **[fixed: the reply names only the limit that fails at the φ typed]** |
| 46 | Low | P4 | Watch step 4 and Do | De Haller's rule is applied only at mean radius without saying so, while the Mach limit has a mid-blade caveat; a free-vortex estimate puts the first stator hub near 0.67, below 0.72 | Say the check is for mid-blade and that the hub and tip need their own check **[fixed: in "Explain again" of step 4 and in the Do]** |
| 47 | Low | P4 | Do | The task raises the work to 610 kJ/kg but never says the pressure ratio and exit temperature rise too (I estimate about 21 and 950 K) | Add one line giving the new pressure ratio and exit temperature from the engine model **[part fixed: the Do says that both rise; no numbers, because the task does not ask for them]** |
| 48 | Low | P4 | Review question 1 | The title says "Axial speed from continuity" but the question asks for mass flow | Rename it to "Mass flow and axial speed from continuity" **[m1’s title]** |
| 49 | Low | P5 | Watch step 15, focus visibility | Focus moves to "Start practising" at y 457 to 501 in a 450 px high window, so the focus ring is off the screen (w15.png) | Scroll the focused button fully into view **[shared, row 60]** |
| 50 | Low | P5 | Unit page, textbook tables at 200% zoom | The Saravanamuttoo column is cut off at the right edge with no sign that the table scrolls (table.png) | Stack the table as a list at this width or show a scroll cue **[shared, row 106]** |
| 51 | Low | P5 | Practise and Watch, input labels | Accessible names read oddly, such as "Number of stages in stages" and "Your answer in (ratio, no unit)" | Use "Number of stages" and "Your answer, a ratio with no unit" **[shared, row 32]** |
| 52 | Low | P6 | Practise skill 1 | "Give 3 significant figures" appears under an answer box that needs a whole number of stages | Replace it with "Give a whole number" when the only box left is a stage count **[fixed]** |
| 53 | Low | P6 | Practise skill 6, first step shown | For the cp × ΔT stage-count problem, "Start from: Total work: cp ΔT" repeats the question, so the support adds nothing | Show the work of one stage, ψU², as the first step **[fixed]** |
| 54 | Low | P3 | Unit page notes and Watch step 4 | The work done factor and diffusion factor are named but have no formula or number, although textbook stage-count problems often include the work done factor | Give one line with each formula and show how a work done factor changes the stage count **[left: new content, for later]** |
| 55 | Low | P3 | Practise, m3.count | The note says to give 3 significant figures for a whole number of stages, and a finished step reads 8.648, rounded up = 9.000 stages | For stage counts, ask for a whole number and print 9 stages **[fixed]** |
| 56 | Low | P10 | Watch step 3 picture | The passage between two blades is drawn as two straight walls, so it does not look like the gap between two aerofoils (w3.png) | Draw or briefly fade in two blade sections around the passage **[left: a new picture would add; the picture says it is drawn straight]** |
| 57 | Low | novice | Practise, skills 2 and 6 | The large picture is the general engine cutaway, not a picture of the problem, unlike the staircase in skill 1 | Reuse the Watch pictures: temperature bars, speed triangle, ring of blades **[left: a new picture would add; for the reviewer]** |
| 58 | Low | novice | Do, opening | A long paragraph of assumptions sits between the prediction and the first hand calculation | Fold it under a "What we assume" link **[fixed: folded under "What we assume"]** |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, axial speed \| wrong \| 152, used the whole disc and forgot the hub
  - Review 2, exit pressure \| right \| 55.6 kPa, after two hints
  - Review 3, de Haller number \| right \| 0.701 and fails, after two hints
  - Watch step 2, guess \| wrong \| the blades would break
  - Watch step 5, W₂/W₁ \| wrong \| 0.422, forgot the square roots
  - Watch step 7, work of one stage \| wrong \| 51699, gave J/kg instead of kJ/kg
  - Watch step 8, formula for n \| wrong \| dh/psi*U^2, missing brackets, not counted as wrong by the page
  - Watch step 9, number of stages \| wrong \| 10.7, did not round up
  - Watch step 11, first stage pressure ratio \| wrong \| 1.55, left out the efficiency
  - Skill 1 problem 1, worked \| right \| 8 stages
  - Skill 1 problem 2, guided \| right \| 47.15, 12.64, 13 stages
  - Skill 1 problem 3, own \| right \| 16 stages
  - Skill 1 problem 4, guided from rpm \| wrong \| blade speed 24542, forgot to divide by 60
  - Skill 1 problem 5, guided from rpm \| right \| 381.1, 53.73, 9.622, 10 stages
  - Skill 1 problem 6, own \| right \| 4 stages
  - Skill 1 problem 7, own \| right \| 17 stages
  - Skill 2 problem 1, worked \| right \| 1.452
  - Skill 2 problem 2, guided \| right \| 36.34, 1.1059, 1.354
  - Skill 2 problem 3, own \| right \| 1.20
  - Skill 2 problem 4, guided shared work \| right \| 43.5, 43.31, 1.1259, 1.441
  - Skill 2 problem 5, guided test rig \| right \| 27, 1.0897, 1.307
  - Skill 2 problem 6, own \| right \| 1.576
  - Skill 2 problem 7, own \| right \| 1.176
  - Skill 3 problem 1, worked \| right \| 0.743, keeps to the rule
  - Skill 3 problem 2, guided \| right \| 0.7836, keeps to the rule
  - Skill 3 problem 3, own \| right \| 0.751, keeps to the rule
  - Skill 3 problem 4, guided from total work \| right \| 0.792, keeps to the rule
  - Skill 3 problem 5, own \| wrong \| 0.697, arithmetic slip, then 0.691
  - Skill 3 problem 6, own \| right \| 0.761, keeps to the rule
  - Skill 3 problem 7, own \| right \| 0.668, breaks the rule
  - Skill 4 problem 1, worked \| right \| 239.9 K
  - Skill 4 problem 2, guided \| right \| 314.2 K
  - Skill 4 problem 3, guided work \| right \| 349.0 kJ/kg
  - Skill 4 problem 4, own \| wrong \| 733, gave the exit temperature, not the rise
  - Skill 4 problem 5, own \| right \| 83.6 K
  - Skill 4 problem 6, guided exit temperature \| right \| 599.1 K
  - Skill 4 problem 7, own \| right \| 211.34 kJ/kg
  - Skill 4 problem 8, own \| right \| 401.47 K
  - Skill 5 problem 1, worked \| right \| 0.0869 m
  - Skill 5 problem 2, guided \| right \| 0.2240 m² and 0.09634 m
  - Skill 5 problem 3, own \| wrong \| 0.01476, gave metres instead of millimetres
  - Skill 5 problem 4, guided from pressure \| right \| 15.11, 0.02781, 12.65 mm
  - Skill 5 problem 5, own \| right \| 0.1422 m
  - Skill 5 problem 6, own \| right \| 15.3 mm
  - Skill 5 problem 7, own \| right \| 15.5 mm
  - Skill 6 problem 1, height without density \| wrong \| put the density upside down
  - Skill 6 problem 2, height \| right \| m/(2πrρCx)
  - Skill 6 problem 3, blade speed \| wrong \| dh/(nψ), forgot the square root
  - Skill 6 problem 4, loading \| right \| dh/(nU²)
  - Skill 6 problem 5, W₂/U \| right \| √(φ² + ((1−ψ)/2)²)
  - Skill 6 problem 6, pressure ratio \| wrong \| left out the 1 +
  - Skill 6 problem 7, blade speed on my own \| right \| √(dh/(nψ))
  - Skill 6 problem 8, pressure ratio from the rise \| right \| (1 + dT/T₁)^(3.5η)
  - Skill 6 problem 9, height on my own \| right \| m/(2πrρCx)
  - Skill 6 problem 10, pressure ratio on my own \| right \| (1 + ψU²/(cpT₁))^(3.5η)
  - Skill 6 problem 11, W₂/U on my own \| right \| √(φ² + ((1−ψ)/2)²)
  - Skill 6 problem 12, blade speed on my own \| right \| √(dh/(nψ))
  - Do, prediction \| right \| 12 stages
  - Do, work of one stage \| right \| 55.45 kJ/kg
  - Do, loading \| wrong \| 0.000397, used kJ instead of J
  - Do, W₁/U \| right \| 0.8890
  - Do, W₂/U \| right \| 0.6273
  - Do, W₂/W₁ \| right \| 0.7056
  - Do, de Haller's rule \| right \| no, below 0.72
  - Do, final design \| right \| 12 stages, lowest φ 0.54
  - Do, why not eleven stages \| right \| the air would meet the first blades too fast
- Stuck points:
  - Review 2 \| Did not know the rule from work to pressure; the first hint said "as before", the second gave the formula and got me through
  - Review 3 \| Did not know how to get the swirl; the hints named Euler but not the rule, so I needed knowledge from outside the hints (swirl = work ÷ blade speed)
  - Watch step 5 \| Too many symbols at once; the feedback "Take the square root of each sum" and hint 1 got me through
  - Skill 6 problem 1 \| Turned the density fraction upside down; the feedback "it goes below the line" and one hint fixed it

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 7 | 7 | 9 | complete | 1 | $2.55 | `4b711299c0d0` |
| P2 | 7 | 8 | 6 | 6 | 6 | complete | 1 | $2.55 | `115bb34d23ec` |
| P4 | 9 | 8 | 8 | 8 | 8 | complete | 1 | $2.78 | `418922e83391` |
| P5 | 7 | 8 | 7 | 7 | 6 | complete | 1 | $2.84 | `528ee3de1c76` |
| P6 | 8 | 8 | 7 | 8 | 7 | complete | 1 | $2.42 | `572dd859fc47` |
| P3 | 8 | 5 | 7 | 6 | 8 | complete | 1 | $2.07 | `e015d88ed9ce` |
| P10 | 6 | 7 | 6 | 5 | 8 | complete | 1 | $1.92 | `bea176ddc285` |
| novice | 7 | 9 | 7 | 7 | 9 | complete | 1 | $3.77 | `faf0bc172c77` |
