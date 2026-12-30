# t5 persona panel

Written by `node tools/panel.mjs --unit t5` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `d0dea7b0f846` · cost this run: $26.79
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t5.html (e9c819e4d51d)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, Rearrange and derive, nozzle force formula | The question uses V₁ and V₂, but the keys show Vθ₁ and Vθ₂, and a correct answer gets the note "V₁ and V₂ were read as Vθ₁ and Vθ₂, the swirl… next time type Vt1 and Vt2", which is wrong for a hose nozzle | Let the unit set its own display names, so V1 and V2 show as V₁ and V₂ with no swirl note; check the heated-duct formula too |
| 2 | High | P1 | Practise, Rearrange and derive, first problem | "Worked example: a different formula, the same method" shows the identical question with its answer V = ṁ ÷ (ρA) above the empty box, also after a reload | Make the example draw skip the mission's fixed order, so it always picks another formula of the same method |
| 3 | High | P1 | Practise, Force on a part with pressure at its openings, third problem (pipe cone) | Seven givens, no sketch, a new exit pressure that Watch and the mission's rule do not cover, and a first step that hides both the area and kPa to Pa | Add a sketch with p₁, p₂ and the dashed line, state the rule with p₂A₂, and split off the area step |
| 4 | High | P2 | Practise, skill 5 Rearrange and derive, nozzle force | The question uses V₁ and V₂ but the keypad and help text say Vθ₁ and Vθ₂, in a unit where θ is the turning angle | Label the keys and help V₁ and V₂ in this unit |
| 5 | High | P2 | Watch step 8 and Practise skill 5, push formula | The answer needs cos but the phone keypad has no cos key, and the unknown-symbol message lists the allowed symbols without cos | Add a cos key, name cos in the help and error text, and accept a typed θ as th |
| 6 | High | P4 | Practise, t5.bolts air duct type | 415 of 1,000 draws from the page's own generator have air leaving faster than a loss-free expansion allows, e.g. 19.5 kPa above outside and 24.7 m/s in, 260 m/s out, ideal about 176 m/s | Compute V2 from p1, V1 and density with a small loss, or redraw when V2 exceeds the ideal speed |
| 7 | High | P4 | Do, end card | "Yours reaches 0.30, because this model loses no speed in the turn" explains a value below NASA's measured 0.31 by the absence of losses, which is backwards | Say 0.30 comes from stopping at the smallest turn that gives 90 kN, and that a real reverser with losses must turn its air further for the same pull |
| 8 | High | P6 | Practise, all five missions | Every mission finishes without one independent answer: a worked example, then two guided or first-step-shown problems, even after a clean second answer, yet the banner says "You can balance what goes in and what comes out"; the heated-duct misconception problem comes with a "Density ratio" step label that defuses it | Make the third problem of each mission on your own with no step labels, and after a miss give a guided repeat and then a new solo try |
| 9 | High | P6 | Practise, t5.derive, first problem | The box "Worked example: a different formula, the same method" shows the same question as "Your turn" with its answer V = ṁ ÷ (ρA) printed above the input, on all six openings, so copying counts as right on the first try | When a mission fixes the problem type, draw the worked example from another formula with the same method, and add a test that the two differ |
| 10 | High | P6 | Practise, t5.derive, nozzle force | The question uses V₁ and V₂ but the keys read Vθ₁ and Vθ₂, and a correct answer gets the note that they "were read as Vθ₁ and Vθ₂, the swirl… next time type Vt1 and Vt2"; from the code the heated-duct formula is affected too | Let a unit declare V1 and V2 as plain speeds, so keys, help line and note show V₁ and V₂ |
| 11 | High | P6 | Do, end card | "Yours reaches 0.30, because this model loses no speed in the turn" is backwards: NASA's real reverser gave 0.31, and a model without losses should give more, not less | Say that yours is 0.30 because you stopped at the 90 kN limit, and that a real reverser loses speed and so must turn its air further for the same pull |
| 12 | High | P3 | Practise, t5.derive nozzle force | Keys for the question's V₁ and V₂ read Vθ₁ and Vθ₂, and a right answer gets the note "V₁ and V₂ were read as Vθ₁ and Vθ₂, the swirl", which is false for a straight nozzle (p09.png) | Show V₁ and V₂ on the keys and turn off the swirl alias and note in questions that have no swirl |
| 13 | High | P3 | Practise, t5.bolts and missing Exam depth | Bends ask only for the force along the inlet; no problem asks for both components, the resultant and its angle, or combines an angle with pressure at both openings, which is the standard exam question | Add an optional Exam depth skill: bend at any angle, pressure at both ends, find Fx, Fy, resultant and direction |
| 14 | High | P8 | Do, end card | It says "Yours reaches 0.30, because this model loses no speed in the turn" right after NASA's 0.31, but a loss-free model should beat hardware; it is 0.30 only because the task stops at the smallest angle that meets 90 kN | Say that yours reaches 0.30 because you stopped at 122°, just enough for 90 kN; at 130° this loss-free model would give 0.39, and a real reverser loses some of that |
| 15 | High | P8 | Practise, t5.bolts, wind-tunnel and test-rig air nozzle | Inlet pressure and exit speed are drawn independently, so 572 of 1,500 sampled problems need total pressure to rise through a passive nozzle; seen live with 23.5 kPa and 43.1 m/s in, 225 m/s out, where about 203 m/s is the loss-free limit | Derive the inlet pressure from the two speeds with a small loss, as the water nozzle does, or redraw when exit total pressure exceeds inlet total pressure, and add that check to the referee test |
| 16 | High | novice | Practise skill 5, nozzle force formula | Question uses V₁ and V₂ but the keypad and help line show Vθ₁ and Vθ₂; the correct answer p A + m V1 - m V2 is accepted with a note that it was read as "the swirl" and to type Vt1 and Vt2 next time, which contradicts the question and uses an idea never taught here | Show V₁ and V₂ on the keypad and help line and remove the swirl note in this unit |
| 17 | Medium | P1 | Practise, all number skills | Problems have no picture; the left third of the screen shows only mission progress, and the learner never draws or places the line although the exit task says "draw a box" | Show a small sketch with the dashed line for each problem type, and let the learner place the line at least once |
| 18 | Medium | P1 | Watch step 11, Practise reverser problem and Do | The stage formula gives −120.7 but typing it gets "Not yet"; in Practise −160.5 counts as a miss although the solved line prints −160.5; the Do's cosine step then requires a minus | Accept the signed value, or give a free reminder that is not a miss, and keep one sign rule throughout |
| 19 | Medium | P1 | Watch step 10, fire hose | The narration only asks which way; the sum F = pA + ṁV₁ − ṁV₂ appears only on the stage and in a dense reply, and is never spoken | Speak the two pushes one at a time after the answer, with one number each |
| 20 | Medium | P1 | Unit page after all missions and the Do | After seven finished missions Practise has no tick and says "0 of 5 skills mastered", and the next screen says "At least 6 more problems" for one skill | Show "5 of 5 missions finished" with a tick first, then offer mastery as one short task for tomorrow |
| 21 | Medium | P2 | Practise, skill 5, first problem | The box titled "Worked example: a different formula, the same method" solves the identical question, so the answer can be copied for 1 of 3 | Make the mission's example draw a different formula from the one asked |
| 22 | Medium | P2 | Practise skill 2 reverser problem and the Do | "Straight back" means a 180° turn for the bucket but a 0° turn for the engine ("turned by 136° from straight back") | Say "from straight out of the back of the engine" or "from straight on" and keep "straight back" for 180° |
| 23 | Medium | P2 | Practise, skill 4, fuel burning in a duct | Typing 517200, correct in watts, gets "The fuel is in grams. Divide by 1,000 for kilograms" | Say that the size fits watts and kW is wanted, and mention grams only as a second possibility |
| 24 | Medium | P2 | Practise, skill 2, jet area step | Standard form such as 1.33x10^-4 is refused as a calculation, so tiny areas must be typed as 0.000133 | Accept a×10^n as a number, or ask for the area in cm² or mm² |
| 25 | Medium | P2 | Watch step 4 | The "Here for the story?" line under the answer box gives the answer away before a try ("fuel included") | Hide the idea until the learner taps the story link or has answered |
| 26 | Medium | P2 | Practise, end of missions | A mission finishes after one worked and two guided problems and says "You can balance what goes in and what comes out" with no solo problem done | Make the third problem one on your own, or soften the claim |
| 27 | Medium | P4 | Practise, t5.derive first problem | The worked example headed "a different formula, the same method" is the same problem as "Your turn" and shows its answer; it happened again after a reload | Make the mission order skip the current variant when it picks the worked example |
| 28 | Medium | P4 | Watch step 11, exit question | The equation on screen gives -120.7 kN, but typing -120.7 is marked "Not yet" | Accept -120.7 with a note on the sign, or treat it as a free reminder that is not counted as wrong |
| 29 | Medium | P4 | Practise, t5.mass small jet engine type | Fuel-air ratio reaches 0.075, above stoichiometric, and about a quarter of draws exceed 0.035 | Draw fuel as 0.015 to 0.03 of the air flow and update the "1 to 8 %" sense check |
| 30 | Medium | P4 | Watch step 9, pressure | "It always pushes inwards" is wrong for pressure below ambient, such as at an engine intake | Say pressure above the outside air pushes inwards, and add in Explain again that below it the sign turns round |
| 31 | Medium | P5 | Practise, skill 5 (Rearrange and derive), first problem | The box titled "Worked example: a different formula, the same method" solves exactly the question then asked under "Your turn" (V = ṁ ÷ (ρA)), so copying it scores "Right on the first try"; repeated after a reload | Make the worked example skip the formula being asked, also while a mission fixes the problem order |
| 32 | Medium | P5 | Do, after the last question | Focus jumps to "Practise one skill" at y=782 in a 450 px high window, so the focus ring is off screen and the "Design task passed" card is almost all below the fold | Scroll the end card and its focused button into view, or focus the card's heading first |
| 33 | Medium | P5 | Watch step 8, formula keypad | The answer needs cos(th), but the keypad has no cos key and the help line lists only m, V, th, π and numbers | Add a cos key labelled "cosine" and add "cos(th)" to the help line |
| 34 | Medium | P5 | Do, brief | "0° is straight back, 180° is straight forwards" clashes with Watch and the symbol list, where 180° is "straight back"; heard aloud, the scale seems reversed | Say "0° is straight on, out of the rear; 180° is fully turned round, towards the front" |
| 35 | Medium | P6 | Watch, step 11 (exit question) | The stage shows "net = fan jet × cos θ + core jet" while the question is open, so the exit question is substitution and not setting up a balance | Show "net = ?" until the learner answers, and keep the equation for the second hint |
| 36 | Medium | P6 | Watch step 11 and Practise reverser | The displayed equation gives −120.7 kN but typing that is marked "Not yet"; in Practise a right-size negative value also counts as a miss and costs the clean answer | Accept the negative value, or treat the sign as a free reminder that is not counted as wrong |
| 37 | Medium | P6 | Unit page and Watch steps 1 and 2 | The two push dials turn exactly a quarter and a half circle, so the picture already shows "twice as hard" before step 7 asks for it | Draw the round bucket's needle clearly further but not at double the angle, or remove the zero mark |
| 38 | Medium | P6 | Watch, step 10 (fire hose) | The learner must say which of pressure and momentum wins, but no numbers are given before the answer, so it can only be guessed, although a wrong choice is marked "Not yet" | Give the two sizes or the data first, or make it an unmarked guess followed by a short calculation |
| 39 | Medium | P6 | Do, hand steps and end card | The task splits the plan into three labelled steps with the givens restated, and uses only the push, yet the end card says "You used the whole unit in one design" | Ask for a plan or one unlabelled attempt before the steps open, and correct the claim or add a kilogram or energy check |
| 40 | Medium | P3 | Practise, all five missions | Each mission is one worked example and two problems with steps or a first line shown, so all can be finished without one unaided problem | Make the third mission problem unaided, or say clearly that exam-style problems start under Practise more |
| 41 | Medium | P3 | Practise, t5.derive first problem | The box headed "A different formula, the same method" solves V = ṁ ÷ (ρA), then Your turn asks for exactly that formula (p07.png) | Make the mission order draw a different formula for the worked example |
| 42 | Medium | P3 | Watch step 11 and Practise t5.turn reverser | The displayed equation gives −120.7, but typing it gets "Not yet"; in Practise −120.4 was refused and cost a clean answer although the solution prints −120.4 | Accept the signed value with a note on direction, or do not count it as a miss |
| 43 | Medium | P3 | Watch step 12 | The text puts the line far in front where air is at rest, but the picture draws it just ahead of the intake with the still air outside, and the turned fan arrows stop inside the line (w12.png) | Draw the front of the line far upstream through the still air and let all jet arrows cross it |
| 44 | Medium | P3 | Practise, t5.energy | No problem has shaft power crossing the line or asks for ½ṁV² from given speeds; the power that leaves as speed is always given | Add a steady-flow energy problem with shaft power and inlet and exit speeds |
| 45 | Medium | P3 | Do, end card | "Yours reaches 0.30, because this model loses no speed in the turn" reasons backwards: no loss should give more than NASA's 0.31, not less | Say that 0.30 comes from choosing the smallest angle that meets 90 kN, and state the no-loss assumption separately |
| 46 | Medium | P8 | Watch, steps 11 and 12 | The caveat names only what a rolling reverser loses, not that arriving air then adds to the braking (about 64 kN at 60 m/s and this airflow); step 12 mentions arriving air only in flight | Add one sentence to Explain again: while the aircraft rolls, the air arrives with speed and stopping it adds to the braking; unit c1 counts it |
| 47 | Medium | P8 | Watch, step 12 picture | The turned fan jets end inside the dashed line and only the core jet crosses it, although the lesson is to count what crosses the line | Lengthen the fan-jet arrows or shrink the box so that both fan jets visibly cross the line |
| 48 | Medium | novice | Watch step 8 and Practise skill 5, push formula | The answer needs cos but the keypad has no cos button and the help line says to use only m, V, th, π and numbers, so cosine looks forbidden | Add a cos button and name cos(th) in the help line |
| 49 | Medium | novice | Watch step 11, exit question | The formula on screen gives −120.7 but typing −121 is marked "Not yet. Right size", so a correct calculation counts as a miss | Accept the minus sign with a note, or treat it as a free reminder |
| 50 | Medium | novice | Watch steps 8 to 12 and Practise skill 2 reverser | The rule changes from ṁV(1 − cos θ) to fan jet × cos θ with no reason until step 12, after the question; I then used 1 − cos θ in Practise | Explain that the air starts at rest before asking step 11 |
| 51 | Medium | novice | Practise skill 5, first problem | The box headed "A different formula, the same method" shows the same question and its full answer, so I only copied it | Use a truly different formula in the worked example |
| 52 | Medium | novice | Practise skill 1, drying tunnel | The step "Density ratio" does not say which density goes on top, so 0.675 is marked wrong although it is a density ratio | Label it "Density in ÷ density out" |
| 53 | Medium | novice | Practise skill 3, bend and cone | Up to seven number chips and four steps with no picture of the part; the big left panel only shows the test stand | Show a small labelled sketch of the pipe, bend or cone with the box |
| 54 | Low | P1 | Watch step 8 and Practise formula problems | The answer needs cos, but the symbol keys have no cos and the help line says only "Use m, V and th, with π (or pi) and numbers" | Add a cos key and name cos in the help line |
| 55 | Low | P1 | Practise, Balance the energy of several streams, intro | "Fuel brings ṁ × 43.1 MJ for each kilogram" mixes the total with the amount for one kilogram | Say "Each kilogram of fuel brings 43.1 MJ, so the fuel brings ṁ × 43.1 MJ each second" |
| 56 | Low | P1 | Do, end card | "Yours reaches 0.30, because this model loses no speed in the turn" sounds backwards, since the real one reaches 0.31 with losses | Say that the real one turns its air further or differently, and that 0.30 follows from the 90 kN asked for |
| 57 | Low | P2 | Practise, "Practise more until it sticks" | "At least 7 more problems" for one skill puts a bored student off | Show the next small goal instead of the whole count |
| 58 | Low | P2 | Practise, sense checks | Ranges such as "About 24 to 720 N" and "About 10 to 53 m/s" are too wide to check an answer | Give a check tied to the problem's own numbers |
| 59 | Low | P4 | Watch step 15, closing picture | The line is drawn tight around the intake and the fan jet is missing, which contradicts step 12's line far out where the air is at rest | Reuse step 12's large box and show both jets |
| 60 | Low | P4 | Practise, t5.mass heated duct type | "Warm air to a hall" at 0.55 to 0.85 kg/m3 and about 1 bar is roughly 137 to 386 degrees C | Use 0.95 to 1.1 kg/m3 for the hall, or change the story to a furnace or dryer |
| 61 | Low | P4 | Watch step 9, Explain again | "Water or slow air" leaves at outside pressure, yet the unit applies this to jets at about 270 m/s | Say any jet slower than sound |
| 62 | Low | P4 | Practise, t5.energy intro | "Fuel brings ṁ × 43.1 MJ for each kilogram" is garbled, and "streams carry heat" is loose for enthalpy | Write "each kilogram of fuel brings 43.1 MJ, so the fuel's power is ṁ × 43.1 MJ/kg" and name enthalpy once |
| 63 | Low | P5 | Do, live model readout | The hand step says "Backwards counts as minus", but the readout shows the backward fan pull as plus and the forward core jet as −46.5 kN | Keep one sign rule, or label the rows "backwards" and "forwards" without signs |
| 64 | Low | P5 | Practise, skill 1, compressor problem | A given is labelled only "and = 3.7 kg/s", which means nothing when read by itself | Label the two givens "led away to pipe 1" and "led away to pipe 2" |
| 65 | Low | P5 | Practise and Do, "You built…" message | The message covers the Thermofluids back link and the page title at 200% zoom | Place it below the header or at the bottom of the window |
| 66 | Low | P5 | Practise, skill 4, introduction | "Fuel brings ṁ × 43.1 MJ for each kilogram" mixes a rate with a per-kilogram value and is hard to follow by ear | Write "Each kilogram of fuel brings 43.1 MJ, so the fuel brings ṁ × 43.1 MJ each second" |
| 67 | Low | P6 | Watch step 8 and Practise derive, push formula | Typing 2ṁV, the natural carry-over from step 7, gets only "Check it line by line on the scratch pad" | Add a trap: that is the push at 180°, so what should it give at 90° |
| 68 | Low | P6 | Practise, t5.derive, push and nozzle formulas | The method line says to do the same thing to both sides until the quantity stands alone, which is for rearranging and does not fit building a push balance | Use a method line for balances: write what arrives, write what leaves, subtract |
| 69 | Low | P3 | Practise, t5.bolts 90° bend, street-pipe version | It never mentions the exit pressure or says why it does not matter along the inlet direction | Add one line: the exit pressure pushes at right angles to this direction, so it adds nothing here |
| 70 | Low | P8 | Watch, step 13 | The turbines are said to drive the fan inside the line, but no size of the fan's power is given and no later unit is named for it | Add ESN 011's fan power from the engine model to Explain again, or name the unit that covers it |
| 71 | Low | novice | Do, closing NASA note | It says the real engine reached 0.31 and mine 0.30 "because this model loses no speed", but no loss should give more, not less | Rewrite the comparison or give the true reason |
| 72 | Low | novice | Do, live model | Fan air is shown as +137.8 and core jet as −46.5, the opposite signs to Watch step 11 and to the cosine step just before | Keep one sign rule or label the values backwards and forwards |
| 73 | Low | novice | Do, end of the task | The running reverser, the promised reward, is only a small toast here; the full picture is on the unit page, which nothing points to | Show the running reverser on the Do page when the task is passed |
| 74 | Low | novice | Do, calculator | The calculator chip says fan jet = 260.13 kN while the page says 260.1 kN | Show the same number in both places |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, size of total force \| wrong \| 68.5, added across and down
  - Review 2, work per kilogram \| wrong \| 596673, in J/kg instead of kJ/kg
  - Watch step 2, guess (not marked) \| wrong \| It catches more of the water
  - Watch step 4, kilograms out \| right \| 108.6 kg/s
  - Watch step 5, heated pipe \| right \| Faster than it came
  - Watch step 7, round bucket \| right \| Twice as hard
  - Watch step 8, push formula \| wrong \| m V cos th, only what leaves
  - Watch step 10, nozzle direction \| wrong \| Backwards, onto the hose
  - Watch step 11, net pull (exit question) \| wrong \| -121, right size but typed with a minus
  - Watch step 13, guess (not marked) \| wrong \| About 400 degrees
  - Watch step 14, temperature rise \| wrong \| 0.0615, megawatt slip
  - Practise skill 1, hose \| right \| 47.5 kg/s
  - Practise skill 1, compressor \| right \| 77.6 kg/s then 134 m/s
  - Practise skill 1, drying tunnel \| wrong \| density ratio 0.675, upside down
  - Practise skill 2, bucket at 150° \| right \| 780 N
  - Practise skill 2, flat plate \| right \| 0 then 150 N
  - Practise skill 2, reverser \| wrong \| 263 kN, used 1 − cos θ
  - Practise skill 3, fire hose nozzle \| right \| 545 N
  - Practise skill 3, pipe bend \| wrong \| momentum 54.5, gave ṁ instead of ṁV
  - Practise skill 3, cone \| right \| 2670 N
  - Practise skill 4, mixing \| right \| 30.3 °C
  - Practise skill 4, duct burner \| right \| 775.8 kW, 45.4 K, 56.4 °C
  - Practise skill 4, whole engine \| right \| 119.4 MW, 75.2 MW, 113 K
  - Practise skill 5, speed formula \| right \| m/(rho A), copied from the example
  - Practise skill 5, push formula \| right \| m V (1 - cos th)
  - Practise skill 5, nozzle force formula \| right \| p A + m V1 - m V2
  - Do, prediction (not marked) \| wrong \| 120°
  - Do, fan air's pull \| right \| 136.5 kN
  - Do, cosine \| right \| -0.525
  - Do, angle \| right \| 121.7°, after opening the hint
  - Do, smallest whole degree \| right \| 122°
  - Do, what happens at 90° \| right \| It still pushes forwards, with 46.5 kN
- Stuck points:
  - Watch step 8 \| No cos button and I gave only what leaves; the feedback and two hints got me to m V - m V cos(th)
  - Practise skill 2, reverser \| Did not know why the 1 goes away; the feedback "the air arrives from rest, leave out the 1" got me unstuck
  - Do, the angle \| Did not know how to get an angle from a cosine; the hint said to use cos⁻¹ on the calculator

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 9 | 8 | 7 | 6 | complete | 1 | $3.75 | `ed435ab6fd10` |
| P2 | 7 | 8 | 7 | 6 | 7 | complete | 1 | $3.19 | `aabf962f1791` |
| P4 | 9 | 7 | 8 | 7 | 7 | complete | 2 | $5.42 | `4a9d05d8b858` |
| P5 | 8 | 8 | 8 | 8 | 8 | complete | 1 | $2.84 | `25830bd450a2` |
| P6 | 8 | 7 | 8 | 7 | 5 | complete | 1 | $3.28 | `4926a1f559cf` |
| P3 | 8 | 6 | 8 | 7 | 6 | complete | 1 | $3.11 | `986997bd3353` |
| P8 | 9 | 7 | 8 | 7 | 6 | complete | 1 | $2.07 | `6a7dc70e7fd5` |
| novice | 7 | 8 | 8 | 7 | 6 | complete | 1 | $3.14 | `a5b3f607dfb9` |

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `d0dea7b0f846` · cost this run: $24.24
- Panel: P1 P2 P4 P5 P6 P3 P8, and the learning gate (novice: P1, cold)
- Page: built, modules/02-thermofluids/units/t5.html (8aa6b7eccce3)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 11 (exit question) | Ignoring the angle gives 260.1 − 46.5 = 213.6, but the reply is for 167.2 + 46.5 = 213.7 and says to subtract the core jet, which the learner already did | Add a reply for fan jet minus core jet (first take the fan air's part along the engine, × cos 130°), or word the shared reply to cover both slips |
| 2 | High | P1 | Review question 2 (t1.work) | For natural gas with cp 2,240, typing the rise 57 instead of 127.7 gets "Close, but 0.45 % off", which is false: it is 55 % off | Use the 0.45 % message only for air; for other gases say "That is the rise alone: multiply by the cp given" |
| 3 | High | P2 | Do, hand step 2 (cosine) | The step only accepts a negative number (-0.525), but the field uses inputmode decimal, and the kit's own comment says iOS number pads have no minus key; the Do has no ± button, and the only way out is the calculator's "Use as answer", which nothing points to | Add the kit's ± button beside this box, as practice.js does for negative answers |
| 4 | High | P2 | Do, hand step 1 (fan air's pull) | 137 (136.5 to 3 figures) and -136.5 are both marked "Not yet" with "The core jet still pushes forwards. The fan air must make up for that", which the learner has already done; the step does not say how many figures it wants | Accept 137 and -136.5, or give a free note about figures or sign instead of the core-jet message |
| 5 | High | P6 | Practise, t5.turn guided reverser, step 1 | Typing -87.5 is marked "Not yet. Right size, wrong sign" although Show how on the same line prints 126 × cos 134° = −87.53 and Watch step 11 taught that signed method; the next step accepts either sign, and the miss costs a clean answer | Accept either sign in this step as the final step does, or give a free note that the label already says backwards |
| 6 | High | P6 | Practise, missions for the four number skills | A mission finishes after worked, guided, guided, so the badge "You can balance what goes in and what comes out" comes with no independent problem, and the Do also names every sub-step | Make the third problem of each number mission on your own, or do not count the worked example as one of the three |
| 7 | High | P6 | Watch step 11, the exit question | Core and fan arrows show air while the same-style answer arrow shows force, so adding the drawn arrows gives the opposite direction; nothing says that air leaving backwards pushes the engine forwards, and the rule changes from arrives − leaves without explanation | Draw force arrows in a second style and add one sentence: air thrown backwards pushes the engine forwards, 0 − (−260.1) |
| 8 | High | P3 | Unit page, after Do | There is no Exam depth part, although t2, t3 and m1 have one, and the page does not say where exam-level control-volume problems are | Add an optional Exam depth part with 3 or 4 full exam questions, such as a bend with both components, a reducing bend with pressure at both ends, and a moving vane |
| 9 | High | P3 | Practise, t5.bolts and t5.turn | Every force is asked along one direction only; the 90° bend stops at the force along the pipe that leads in, and no skill asks for Fy, the resultant or its angle | Add a bend problem that asks for Fx, Fy, the resultant and its angle, or say plainly that the second direction is left out |
| 10 | High | novice | Watch steps 11 and 14, Practise skills 1 and 5 | After a wrong answer the Hint button opens the calculator and the hint list stays empty; on step 14 the hint worked when pressed before any wrong answer | Make Hint show the hint text after a miss, and test every help button after a wrong answer |
| 11 | High | novice | Do, hand steps | After a wrong answer Calculator and Scratch pad do nothing until the page is reloaded, just when the next hint says to use cos⁻¹ on the calculator | Keep both buttons working after a miss, and test them after a wrong answer |
| 12 | Medium | P1 | Watch step 11 and Do live model | Fan-air arrows point forwards while the text says "−167.2 kN, so backwards" and "Fan air, backwards"; nothing says that air thrown forwards pushes the engine backwards | Add that sentence in step 11 and rename the Do row to "Push from the fan air, backwards" |
| 13 | Medium | P1 | Watch step 8 | The learner must type a formula with cos θ straight after the 180° case, with no turn between 90° and 180° worked in numbers | Work one turn in numbers first, for example 10 kg/s at 40 m/s turned by 120° gives 600 N, then ask for the formula |
| 14 | Medium | P1 | Watch step 10 reply | "440.2 kPa × 0.003318 m² = 1,460.6 N" gives 1.46 on a calculator because the × 1,000 is missing | Write 440.2 × 1,000 Pa × 0.003318 m², as Practise does |
| 15 | Medium | P1 | Practise t5.energy and t5.derive | Mixing two streams is never shown in Watch, and the worked example's intro talks about fuel instead | Give the mixing problem its own one-line intro: heat in from both streams = heat out in the mix, so cp cancels |
| 16 | Medium | P1 | Practise t5.bolts | Bend and cone problems depend on directions but have no sketch, while the stage shows only the test stand | Show a small sketch of the part with its line and arrows |
| 17 | Medium | P1 | Unit page after all seven missions | It shows "0 of 5 skills mastered" and "5 of 21 problem types done", Practise has no tick, and no day to come back is named | Lead with "5 of 5 missions finished" and name one small task for tomorrow |
| 18 | Medium | P2 | Practise, t5.turn, reverser problem, step 1 | -62.3 is a miss ("Right size, wrong sign") although the worked line shows "106 × cos 126° = −62.31, so backwards", Watch counts backwards as minus, and step 2 accepts -36.9 | Accept either sign in step 1, as the final step does |
| 19 | Medium | P2 | Practise, t5.turn, typed units | "3.49kN" is physically right but is marked "Not yet. That is in kN, but the answer is in N", so it costs the clean answer | Convert a correct value typed with its own unit, or make it a free reminder |
| 20 | Medium | P2 | Review, check 1 (f3.add) | After one wrong guess the correct final answer 84.2 is not accepted; the learner must fill in all three step boxes | Accept a correct final answer after a miss and count it as a later try |
| 21 | Medium | P2 | Practise, after the missions | All five missions finish on worked or guided problems only, then "Practise more" on skill 1 shows "At least 6 more problems", which feels endless to an impatient learner | Make the third mission problem an unguided one, and show the extra practice in smaller goals |
| 22 | Medium | P4 | Practise, t5.mass, small jet engine problem (burner type) | Every draw breaks the unit's own energy balance: fuel at 2 to 3.2 % of the air with exit density 0.40 to 0.60 kg/m³ at 250 to 420 m/s, while the fuel's heat allows only about 0.22 to 0.37 at outside pressure (example: 54 kg/s air, 1.46 kg/s fuel, 0.58 kg/m³, 405 m/s means about 610 K instead of 1,200 K or more) | Compute the exit density from the fuel, exit speed and outside pressure, or draw it from about 0.22 to 0.37 to match the fuel fraction |
| 23 | Medium | P4 | Watch steps 11 and 12, Do picture | The text says vanes turn all the fan air, but the duct behind the vanes is drawn open to the rear and blocker doors are neither drawn nor mentioned, so the air could go straight out of the back | Draw doors closing the fan duct behind the vanes and add a few words such as: doors shut the duct, and vanes turn the air |
| 24 | Medium | P5 | Do, after the last question | Focus jumps to "Practise one skill" at y=878 in a 450 px high window, so the focus ring is off screen and the "Design task passed" card is cut off at the bottom edge (76-do-end.png) | Focus the end card's heading and scroll it to the top of the panel, or scroll until the focused button is visible |
| 25 | Medium | P5 | Unit page, after all missions are finished | The finished engine runs 36 endless animations beside the reading text and there is no pause control on the page; only the system reduced-motion setting stops them | Add a labelled pause button for the picture, or stop the motion after about 5 seconds |
| 26 | Medium | P5 | Practise, worked examples of skills 1 to 4 | Focus lands on the question, below the paragraph that teaches the rule, so a screen reader starts after the method and the learner may never hear it | Move focus to the rule paragraph or a heading above it on the first problem of each skill, as skill 5 already does with its worked example title |
| 27 | Medium | P6 | Practise, t5.energy engine on a test stand | The sense check says "Tens of degrees, not hundreds" under a correct answer of 127.2 K; a simulation of the draw ranges gives 100 K or more in about 42 % of draws | Narrow the fuel range so the rise stays below 100 K, or write "About 60 to 140 degrees, far less than the core's gas" |
| 28 | Medium | P6 | Whole unit, exit level L2 | The learner never draws or chooses a box, never has to state a direction (the reverser asks for the pull backwards and accepts either sign) and never makes a sense check, yet the exit level claims all three and the Do says "You drew one line around an engine" | Add a question to step 12 on which line to choose, ask forwards or backwards in the reverser problems, and ask for one estimate before the sense check is shown |
| 29 | Medium | P3 | Watch step 10 and Practise t5.bolts mission | Watch gives the force only for an open exit, and the fixed mission order skips the reducer, so the nozzle mission finishes without a problem that uses p₂A₂ | Put the reducer in the mission order, and show the p₂A₂ term once in Watch or its Explain again |
| 30 | Medium | P3 | Unit page, More about these ideas | The page says unit m1 counts the moving bucket and its best speed of half the jet's, but a text search of m1 finds no bucket, water wheel or half-jet-speed result | Add the moving bucket to Exam depth here, or correct the pointer to say what m1 really teaches |
| 31 | Medium | P3 | Watch step 6 and the notation table | The textbook form ΣF = Σ(ṁV) out − Σ(ṁV) in and the sign flip between force on the fluid and force on the part appear only in a notation table on the unit page | Add the textbook form and the sign flip to Explain again in step 6, and to the t5.bolts intro |
| 32 | Medium | P8 | Watch step 11 and Do | The reverser runs at take-off power although the hook says after landing; that a real one runs at lower power is said only in Explain again, and the Do never says it, so 120.7 kN reads as a landing figure | Add one visible sentence to step 11 and to the Do brief or end card: a real reverser runs at lower power and loses some speed in the turn, so its pull is smaller |
| 33 | Medium | P8 | Watch step 11 | The exit question on the control-volume method shows no dashed line; Explain again says the box is drawn around the whole engine, but it first appears in step 12, after the answer | Draw the dashed line around the whole engine in step 11's picture from the start |
| 34 | Medium | P8 | Watch steps 11 and 12 | The rule changes from push = arrives − leaves to net = fan jet × cos θ + core jet, with leaving jets as plus, and the change of sign is never explained | Add one line: nothing arrives, so push = 0 − what leaves; a jet leaving rearwards therefore pushes forwards, which we count as plus |
| 35 | Medium | P8 | Watch step 14 | The energy sum ends at the temperature rise; it does not say what share of the fuel's power becomes jet power, never mentions fan power, and does not point to the later unit on it | Add to the reply or Explain again: about 41 % of the fuel's power leaves as speed, and a later unit follows the fan's share |
| 36 | Medium | novice | Watch step 11 | The bucket rule with the 1 has just been taught, so I used it and got 381; step 12 explains only afterwards that the arriving air is at rest | Show the still air crossing the line before asking, or say aloud that this line is a new one |
| 37 | Medium | novice | Watch step 10 | The formula F = pA + ṁV₁ − ṁV₂ appears with no spoken build-up, so I guessed the direction | Build the formula one term at a time before the question |
| 38 | Medium | novice | Practise skill 1, drying tunnel, speed out | Dividing by the density ratio instead of multiplying gave only "Check this step's calculation" | Name the mistake: lighter air must leave faster, so multiply |
| 39 | Low | P1 | Practise t5.derive, push formula | The method line "do the same thing to both sides" does not fit building push = arrives − leaves | Show a method line that suits deriving a formula |
| 40 | Low | P2 | Watch step 8 and Practise t5.derive | Entering θ gives "Unknown symbol" (not counted as wrong) although the page writes θ everywhere | Read θ as th and ρ as rho |
| 41 | Low | P2 | Practise, unit-slip message | A force typed 1,000 times too small gets "check the k (kilo) prefixes, for example kJ against J" in a problem about newtons | Use the problem's own unit in the example, kN against N |
| 42 | Low | P2 | Watch, captions on a phone | With the voice off, longer captions show only three lines and must be scrolled to reach the rest | Open the full caption by default when the voice is off |
| 43 | Low | P4 | Watch step 11 | The picture and question say turned 130° with no arc or zero line, while reverser engineers often quote the angle from the forward axis (50° here) | Draw the θ arc from straight out of the rear and repeat "counted from straight on" in the question |
| 44 | Low | P4 | Watch step 12 | The words say far in front of the engine, but the dashed line stands about half an engine length ahead of the intake, where the air is already moving | Move the line much further out, or add a break mark and the label "far in front" |
| 45 | Low | P4 | Watch step 14 | The equation reads fuel = speed + ṁ cp ΔT, which sets a power equal to a speed | Label the terms fuel's power and power that leaves as speed |
| 46 | Low | P4 | Practise, t5.turn, wing flap story | Air from an engine blows over a flap at only 14 to 40 m/s, far too slow for an engine-blown flap | Give the flap story its own speed range of about 100 to 200 m/s, or call it a wind-tunnel flap |
| 47 | Low | P4 | Watch step 9 | Both openings carry the same label pA, although pressure and area differ at the two ends in the Practise cone problem | Label them p₁A₁ and p₂A₂ |
| 48 | Low | P5 | Watch, caption at 200% zoom | The caption shows only two lines, and "Show all the text" sits before the parts menu in the focus order, several Shift+Tabs back from "Next step" | Show the full caption when there is room or sound is off, or put the button next to Play and Next in the focus order |
| 49 | Low | P5 | Practise and Do, "You built..." message | The message covers the Thermofluids back link and the page title at 200% zoom (45-m1done.png) | Place it below the header or at the bottom of the window |
| 50 | Low | P5 | Practise skill 5 and Watch step 8, formula keys | The formula keys add 13 or more Tab stops between Check and the hint or scratch pad for a learner who types | Make the keypad one Tab stop with arrow keys inside it |
| 51 | Low | P5 | Do, reply to the angle step | "121.7° gives exactly 90 kN" is not exact: 121.7° gives about 90.2 kN and the exact angle is 121.65° | Say "About 121.7° gives 90 kN" |
| 52 | Low | P5 | Do, slider buttons | The buttons are named only "1 higher" and "10 higher", which says nothing about what changes when heard alone | Name them "Turn 1 degree further" and "Turn 10 degrees further" |
| 53 | Low | P6 | Watch steps 1 and 7 | The opening dials show exactly a quarter and a half turn, which gives away "Twice as hard" before step 7 asks | Make the needle ratio clearly not 2, or hide the scale's zero mark |
| 54 | Low | P6 | Watch steps 13 and 14 | The guess reveals "Only about 60" just before the learner must calculate 61.5, so the number is no longer a discovery | Reveal the guess's answer after the calculation in step 14 |
| 55 | Low | P6 | Practise, t5.mass guided compressor, step 1 | Typing all the air (86), so forgetting both side pipes, gets only "Check this step's calculation" | Add a named reply for the inlet flow: two pipes take air out before the end |
| 56 | Low | P3 | Practise, t5.turn and t5.bolts | Problems have no sketch and never ask the learner to choose the box or the positive direction, which exam questions expect | Add a small sketch, and one problem type that asks where to draw the box or which terms cross it |
| 57 | Low | P8 | Watch step 9 | The narration says pressure always pushes inwards, but Explain again says that below outside pressure, as in an intake, it pulls | Say that pressure above the outside air pushes inwards |
| 58 | Low | P8 | Watch step 14 | The 61.5 K answer uses cold-air cp; that the engine model gives about 57 K is only in Explain again | Add to the visible reply that hot air takes more heat, so the true average is a little lower |
| 59 | Low | P8 | Watch step 12 | The text says far in front of the engine, but the line is drawn about half an engine length ahead, where air is already moving towards the intake | Move the line further out or add a break mark labelled far in front |
| 60 | Low | novice | Practise skill 4, worked example | The intro talks about fuel and 43.1 MJ but the first problem mixes hot and cold air | Start the intro with the mixing rule and bring in fuel at the next problem |
| 61 | Low | novice | Unit page after finishing | After all seven missions it says 0 of 5 skills mastered and 6 of 21 problem types done, which feels deflating | Lead with what is finished and show mastery as an optional extra |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, size of the total force \| wrong \| 303, added across and down
  - Review 2, work per kilogram \| wrong \| 113420, left in J/kg
  - Watch step 2, unmarked guess \| wrong \| it catches more of the water
  - Watch step 4, kilograms out of the core \| right \| 108.6 kg/s
  - Watch step 5, heated air in a straight pipe \| right \| faster than it came
  - Watch step 7, round bucket \| right \| twice as hard
  - Watch step 8, write the push \| wrong \| m*V*cos(th), only what leaves
  - Watch step 10, push on the hose nozzle \| wrong \| backwards, onto the hose
  - Watch step 11, exit question, net push of ESN 011 \| wrong \| 381 kN, used 1 − cos θ; then 121 kN was right
  - Watch step 13, unmarked guess \| wrong \| about 400 degrees
  - Watch step 14, average warming \| right \| 61.5 K, with the first hint opened
  - Practise skill 1, fire hose \| right \| 31.17 kg/s
  - Practise skill 1, compressor exit speed \| right \| 72.1 kg/s then 121 m/s
  - Practise skill 1, drying tunnel \| wrong \| 12.2 m/s, divided instead of multiplied
  - Practise skill 2, wheel bucket \| right \| 1878 N
  - Practise skill 2, flat plate \| right \| 0 then 490 N
  - Practise skill 2, reverser net pull \| wrong \| -122.2 for the fan air's pull, wrong sign
  - Practise skill 3, fire hose nozzle \| right \| 1086 N
  - Practise skill 3, pipe bend \| wrong \| 2842 N, subtracted instead of adding
  - Practise skill 3, wind tunnel end \| right \| 7.95 kN
  - Practise skill 4, cabin air mix \| right \| 26.1 °C
  - Practise skill 4, duct warmed by fuel \| wrong \| 0.560, in MW instead of kW
  - Practise skill 4, whole engine \| right \| 87.3 K
  - Practise skill 5, speed from mass flow \| right \| m/(rho*A), after a free reminder about brackets
  - Practise skill 5, push on a bucket \| right \| m*V*(1-cos(th))
  - Practise skill 5, force on a nozzle \| wrong \| p*A + m*(Vout-Vin), sign the wrong way round
  - Do, prediction of the turn \| wrong \| 120°
  - Do, pull the fan air must give \| wrong \| 43.5 kN, subtracted the core jet
  - Do, cosine \| right \| -0.525
  - Do, angle \| wrong \| 58.3°, dropped the minus
  - Do, smallest whole turn \| right \| 122°
  - Do, engine at 90° \| right \| still pushes forwards with 46.5 kN
- Stuck points:
  - Watch step 11 \| Answered 381, pressed Hint and got a calculator with no hint; got unstuck from the feedback line "Leave out the 1"
  - Practise skill 1, drying tunnel \| Generic feedback, and Hint opened the calculator; got unstuck by multiplying by the ratio instead
  - Do, angle step \| Forgot inverse cosine; the hint named it but Calculator would not open; got unstuck by reloading the page, which kept my place

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $4.34 | `ed435ab6fd10` |
| P2 | 8 | 8 | 7 | 7 | 7 | complete | 1 | $3.42 | `aabf962f1791` |
| P4 | 9 | 8 | 8 | 8 | 8 | complete | 1 | $1.94 | `4a9d05d8b858` |
| P5 | 8 | 8 | 8 | 8 | 8 | complete | 1 | $3.69 | `25830bd450a2` |
| P6 | 8 | 8 | 8 | 8 | 7 | complete | 1 | $2.92 | `4926a1f559cf` |
| P3 | 9 | 5 | 7 | 7 | 8 | complete | 1 | $2.11 | `986997bd3353` |
| P8 | 8 | 7 | 7 | 7 | 8 | complete | 1 | $2.11 | `6a7dc70e7fd5` |
| novice | 7 | 8 | 8 | 7 | 6 | complete | 1 | $3.71 | `a5b3f607dfb9` |
