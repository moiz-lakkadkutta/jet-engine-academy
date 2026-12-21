# t1 · persona panel

Panel run by hand with subagents (opus for P1, P4, P6, P8; sonnet for P2, P5, P13; never Fable), gstack headless browser,
local server, audio never played. Personas: core P1, P2, P4, P5, P6, plus P8 (performance engineer) and P13 (enthusiast).
Learning gate: P1 plays cold and must finish the Do. PASS = no Blocker or High left. Cap: 3 rounds.

## Round 1 · scores (clarity / depth / engagement / come back / trust)

| Persona | Device | Scores | Learning gate |
|---|---|---|---|
| P1 rusty adult, ADHD | laptop 1280 | 7 / 7 / 7 / 6 / 8 | **Passed**: Do finished, 673 kJ/kg, explain right first try. Stuck once (skill 4's √2Δh), unstuck by hint 2. |
| P2 student 16 | phone 390 | 8 / 6 / 6 / 5 / 5 | 12 deliberate slips, 9 named |
| P4 gas-turbine engineer | desktop | 8 / 5 / 6 / 5 / 6 | |
| P5 keyboard, 200 % zoom | 640×400 | 7 / 7 / 6 / 6 / 8 | Whole unit done by keyboard |
| P6 teacher, instructional design | laptop | 8 / 6 / 7 / 7 / 8 | |
| P8 performance engineer | desktop | 8 / 6 / 7 / 6 / 7 | |
| P13 enthusiast | phone 390 | 7 / 6 / 7 / 6 / 8 | |

## Round 2 · scores

| Persona | Scores | Learning gate |
|---|---|---|
| P1 (fresh, cold) | 8 / 7 / 7 / 6 / 8 | **Passed**: prediction 673, sense check, model, answer 673 and explain right first try; stuck only on two unit slips, each fixed by the page's own feedback |
| P2 | 8 / 6 / 6 / 6 / 8 | 14 deliberate slips: 13 named, 1 caught unnamed, **none marked right** |
| P4 | 8 / 6 / 7 / 6 / 8 | |
| P5 | 8 / 7 / 7 / 7 / 8 | |
| P6 | 8 / 7 / 7 / 7 / 9 | |
| P8 | 8 / 7 / 7 / 7 / 7 | |
| P13 | 7 / 6 / 7 / 6 / 8 | |

## Round 3 · scores

| Persona | Scores | Learning gate |
|---|---|---|
| P1 (fresh, cold) | 8 / 7 / 7 / 6 / 9 | **Passed**: prediction 673 from (700 − 30) × 1.0045, sense check 700 °C first try, model, 673, explain right first try; every slip fixed by the page's own feedback, no hints |
| P2 | 8 / 8 / 6 / 6 / 7 | 11 slips; 2 marked right (rows 66, 68) |
| P4 | 8 / 7 / 7 / 6 / 8 | |
| P5 | 8 / 8 / 7 / 7 / 9 | |
| P6 | 8 / 7 / 7 / 7 / 9 | |
| P8 | 8 / 7 / 7 / 7 / 8 | |
| P13 | 8 / 7 / 7 / 6 / 8 | |

## Findings, one row each

Status: **fixed** (in this branch), **kit** (outside the unit folder: a kit change request in the PR), **owner** (a decision for the owner), **kept** (no change, reason given).

| # | Round | Persona | Severity | Where | Finding | Action | Status |
|---|---|---|---|---|---|---|---|
| 1 | 1 | P1, P13, P6, P2 | High | Practise skill 4 (nozzle), derive 3 | V²/2 and q never taught in the Watch; the nozzle problem jumps to √(2 × …) | New Watch step 8 "the full books": h₁ + q + w = h₂ + V²/2 with a picture (heat through the wall, speed term, both crossed out for the compressor, a nozzle). Nozzle worked step now starts from h₁ = h₂ + V²/2 | fixed |
| 2 | 1 | P2 | High | Practise skills 1–3, Watch steps 10–11 | Typing the rise (K) as the work is marked right: cp ≈ 1 kJ/(kg·K) puts it 0.45 % off, inside the 0.6 % tolerance | Tolerance 0.2 % on work, rise, power and exit answers (0.15 % on exits in K); named traps "that is the rise alone", "you added the work’s number", "you left out cp" | fixed |
| 3 | 1 | P4, P5, P8, P6 | High | Practise skill 1 | Only the airliner core is ever served: the ÷cp trap sat 0.9 % from the answer, so the clash check redrew every air machine and pushed index 0 back into the bag | Clash gone with the tighter tolerance; turbo and shop rises set under 100 K so the rise-alone slip stays visible at 3 figures. Checked: 500 draws give 100 of each of the 5 machines; worked-example calls leave the bag empty | fixed |
| 4 | 1 | P4 | High | Practise skill 2, power form | Power and flow drawn independently: 64 % of exits outside the sense line, up to 1,190 °C | Draw the work per kg (420–620 kJ/kg) and set the power from it: exits 432–648 °C, inside the 400–650 °C sense line | fixed |
| 5 | 1 | P6 | High | Exit level L2 | The sense check is shown, never asked; units are pre-printed | Do: after the prediction, a sense-check question (what rise that work gives: ×1,000 slip and +273 slip named) gates the live model. Practice asking a sense check on "on your own" problems needs the runtime | fixed (Do); kit (practice) |
| 6 | 1 | P8, P4 | High | Practise skill 5 item 5 | "Δh₀ − q = cp(T₂ − T₁)" contradicts Δh₀ = total enthalpy rise | Item rewritten: h₁ + w = h₂ + q, write w = cp(T₂ − T₁) + q (the parser shows the variable w as ω, so the work is the answer, not a symbol) | fixed |
| 7 | 1 | P8, P4 | High | Watch step 6, Explain again | "the same is paid back on the way out" is wrong: p₂v₂ ≠ p₁v₁ | "…does work p₁v₁ on it. On the way out, the kilogram does work p₂v₂… The two differ, so the books carry pv along with u." | fixed |
| 8 | 1 | P1, P6, P5 | Medium | Do, live model | Labels black smudges on the light sheet (dark-stage halo); limit label under the tube | Sheet styles for the model (ink on a surface halo), wider picture, limit label left of the tubes | fixed |
| 9 | 1 | P1, P2, P13, P6 | Medium | Watch step 10 (number) | J/kg typed in the kJ/kg box gets a generic "Not yet" | Traps: J/kg, rise alone; step 11: W, flow × rise | fixed |
| 10 | 1 | P4 | Medium | Watch step 7, Explain again | Why cp when the pressure rises 40×? | Added: for an ideal gas h depends on T alone | fixed |
| 11 | 1 | P4 | Medium | Throughout | "Heat" used loosely and technically | Step 12 now "The hot air is that work"; Explain again names it: no heat crossed the casing, the work raised the internal energy | fixed |
| 12 | 1 | P4, P6, P8 | Medium | Glossary vs nozzle problems | Total T in the glossary, static T in the nozzle | Nozzle problem and derive item say "static temperature", sense line says the total stays | fixed |
| 13 | 1 | P8 | Medium | Watch 11–12, skill 3 | 65 MW is not all the turbines pay: the LPT pays ~40 MW of fan bypass work | Skill 3 asks "power the core compression takes"; Explain again says which turbine drives which and that the fan spends tens of MW more | fixed |
| 14 | 1 | P6 | Medium | Watch step 3 (guess) | Friction-specific whyNot never shown for a guess | The loss-free-compressor line moved into step 4’s Explain again. Showing whyNot on guesses is the player’s | fixed; kit |
| 15 | 1 | P6 | Medium | Practise skill 4 cooled, step 1 | w + q gets a generic message | Step trap: "The heat leaves the air: subtract it" | fixed |
| 16 | 1 | P6, P2 | Medium | Do | Prediction feedback only "15 kJ/kg too much"; slider-poking possible | Prediction diagnosed: standard-day answer, cp × limit alone, +273; sense check gates the model | fixed |
| 17 | 1 | P13, P2, P6 | Medium | Unit page | "Next review: ." in the text | The line was hidden (display none); now also left empty when there is no date | fixed |
| 18 | 1 | P1, P2, P13, P6, P5 | Medium | Practise counters | "one type" / "1 of 2 types" / "1 of 3": counters fight; pacing of 5 forms | The counts are the shared runtime’s (m1’s template). Most of the mismatch came from #3 (one machine only) | kit |
| 19 | 1 | P5 | Medium | Practise skill 5 | 17 symbol keys in the tab order | Shared keypad | kit |
| 20 | 1 | P5, P13 | Medium | Watch pictures | Labels 12–15 px at normal zoom | Picture text 18 px base, 15 px small (after the specificity fix in the gate); stage size is the player’s | kit |
| 21 | 1 | P5 | Medium | Watch, motion | books.js loops have no reduce rule | player.css stops every .pic animation under reduced motion; the Δh thermometer now ends full when it does | fixed |
| 22 | 1 | P13, P2 | Medium | Watch on phone | Caption cut mid-sentence; question card under the controls | Player layout | kit |
| 23 | 1 | P13 | Medium | Watch steps 6–7 | Pictures label the maths more than they explain it | Kept for round 2’s eyes; the new full-books picture adds the nozzle | kept |
| 24 | 1 | P8 | Medium | Practise | A mean hot-air cp answer gets a generic message | Kept: no single wrong value to trap; the Watch’s 5 % note covers it | kept |
| 25 | 1 | P4 | Low | Step 4 | "squeezed hardest at the bottom" is loose | "where the most squeezed air sits at the end of every stroke" | fixed |
| 26 | 1 | P4, P8 | Low | Do | Intercooling is not aero practice; "700.0 °C, just under 700" | Alloys, cooled cooling air, flat rating; 699.99 °C | fixed |
| 27 | 1 | P4 | Low | Unit lede | Power called work | "how much power the squeezing takes" | fixed |
| 28 | 1 | P4 | Low | Sense lines | Generators outside their own ranges | Ranges aligned (core 30–90 MW, 750–970 K, stage 20–45) | fixed |
| 29 | 1 | P4, P8 | Low | Watch step 9–10 | T₂ for the compressor exit clashes with station 2 | The question says 1 and 2 mean in and out, not station numbers | fixed |
| 30 | 1 | P2 | Low | Watch hot-day question | Wrong "just as hot" feedback terse | "Same work means the same rise, not the same exit…" | fixed |
| 31 | 1 | P5 | Low | Do slider | Pass/fail not in the live output | Output now reads "674 kJ/kg · ✗ over the limit" | fixed |
| 32 | 1 | P1 | Low | Skill 5 | Method line for substitution on rearranging items | Items 3 and 5 marked as rearranging | fixed |
| 33 | 1 | P1, P4, P6 | Low | Formula keypad | ω θ α β φ π shown | Shared keypad: per-unit symbol set | kit |
| 34 | 1 | P1, P5 | Low | Practise | "In J/kg in J/kg" accessible name; a missed entry not selected | Runtime | kit |
| 35 | 1 | P5 | Low | Watch | Step buttons named by chapter; arrow keys start playback | Player | kit |
| 36 | 1 | P8 | Low | Watch step 2 picture | No fan or bypass drawn | Kept: the picture is about the core; the bypass is said in step 11 | kept |
| 37 | 1 | P8 | Low | Watch | "about 651 cars" is false precision | owner: say "about 650" (calc cars10, rounded to tens) | fixed |
| 38 | 1 | P2 | Low | Watch, Voice off by default | Testers ran muted by rule | Not a finding: voice is the player's default with audio | kept |
| 39 | 1 | P1 | Medium | Do, Check button | Click timed out twice in the headless browser; Enter worked | Not reproduced in Playwright (unit-page test clicks through) | kept |
| 40 | 1 | — | Note | Practise skill 2, turbo exit | Typing inlet + work’s number is within 3-figure rounding of the answer (under 0.7 K) | Cannot be told apart at the 3 figures the page asks for | kept |
| 41 | 2 | P6 | High | Do, sense check | Recognition, not sense: the right choice is always the middle one and repeats the prediction; the standard-day slip passes | Typed and graded: the learner computes the hot-day exit from their own prediction, in °C; rise alone, standard day, kelvin, ×1,000 and cv are named; a prediction whose hot-day exit is over the limit is sent back before the model opens | fixed |
| 42 | 2 | P6 | High | Do | Answer can be found by slider-poking; L2 not graded | The graded sense check above is the L2 item: hand calculation, units, judged against the limit, before the model; the model then tests it | fixed |
| 43 | 2 | P8, P4 | High | Watch step 13 (was 12), Explain again | "the HP turbine drives this compressor": the 65 MW runs from the fan face, so the LP turbine pays the fan root and booster share (~14 %) | "…fan face to the last compressor blade. The high-pressure turbine pays most of it, for the high-pressure compressor. The low-pressure turbine pays the rest, for the fan root and the booster, and tens of megawatts more for the fan’s bypass air." | fixed |
| 44 | 2 | P5 | High | Watch step 8 picture | Strike lines through "heat q" and "+V²/2"; text 9–11 px at 640 px | Redrawn in a 380-wide box (text about 20 % larger), no strikes: the two entries fade, and the reason is written ("compressor: q = 0, speeds cancel") | fixed |
| 45 | 2 | P6, P13, P4, P8 | Medium | Watch step 8 | Four ideas in one step; equation only has V²/2 out but says "speed barely changes" | Split: step 8 the full books h₁ + V₁²/2 + q + w = h₂ + V₂²/2 (entries cancel in the compressor; total temperature in Explain again); step 9 the nozzle, a large picture (slow and warm in, fast and colder out, "speeding up costs warmth") and a question: which entries stay | fixed |
| 46 | 2 | P4 | Medium | Practise: guided steps, heater, cooled, mass flow, turbo exit | The cp ≈ 1 slip still passed: step tolerance 1 %, finals 0.3–0.6 % | Every step on air's cp at 0.2 % (never tighter than 3 figures); heater, cooled and mass-flow finals tightened with named traps; ranges moved so the slip is visible at 3 figures (rig preheater 200–300 kJ/kg, cooled 280–360 kJ/kg, hard-working turbo 170–240 kJ/kg). Sampled: slip caught in 3,438 of 3,440 problems (2 turbo-power draws lose it to 3-figure rounding) | fixed |
| 47 | 2 | P4 | Medium | Practise skill 3, dryer | Answers 0.6–1.0 kW vs sense "1 to 2 kW"; turbo 8–36 vs "10 to 40" | Dryer flow 0.018–0.030 kg/s; sense lines aligned | fixed |
| 48 | 2 | P2 | Medium | Do answer box | 673000 and 700 get no named message | Named: J/kg; "700 °C is the limit, a temperature" | fixed |
| 49 | 2 | P8 | Medium | Watch hot-day question | Same-work assumption without the Do's caveat | Caveat added to the answer | fixed |
| 50 | 2 | P6, P4 | Medium | q sign | Heat in (Watch) vs heat out (cooled items) | Cooled items say "here q counts the heat going out" | fixed |
| 51 | 2 | P5 | Medium | Watch step 11 | cp = 1 answer (611) generic | The rise-alone message now names cp = 1 too | fixed |
| 52 | 2 | P1 | Medium | Unit page, Check | A right answer is not recorded until Next | Shared check flow (practice.js) | kit |
| 53 | 2 | P1, P2, P13 | Medium | Practise pacing | Each new type opens guided: about 5 guided problems before the first on your own | Shared ladder (practice.js); a clean guided first try counting would need a runtime change | kit |
| 54 | 2 | P2, P13, P5 | Medium | Watch on phone / zoom | Answer card under the controls; Next starts playback; caption clipped; tabs clipped | Player layout | kit |
| 55 | 2 | P6 | Medium | Watch hook | The work is computed from the measured rise: circular | Kept: the unit's claim is the bookkeeping, and the referee checks it against the model's independent compressor work (+4.9 %); a predict-T3-from-turbine-power hook would need HP-spool power in JetRef | owner |
| 56 | 2 | P6 | Medium | Derive skill | Bracket error "not counted as wrong" | Runtime rule | kit |
| 57 | 2 | P13 | Medium | Watch steps 5–6 | Pictures still label more than explain (round 1 #23) | Kept for the owner's picture review | owner |
| 58 | 2 | P8, P4 | Low | Do readout | "700.0 °C ✓ under" | Readout rounds down to 0.1 °C (699.9) | fixed |
| 59 | 2 | P8, P4 | Low | Do text | Flat rating loose; power row's flow unnamed | "full thrust is held up to a set hot day, and above that the engine gives less"; "(today’s core flow)" | fixed |
| 60 | 2 | P8 | Low | Practise nozzle | "almost at rest" unflagged | "take its speed there as zero" | fixed |
| 61 | 2 | P4 | Low | Step 7 Explain again | Why cp, thin | h = u + RT, so Δh = (cv + R)ΔT = cp ΔT | fixed |
| 62 | 2 | P5 | Low | Practise nozzle | V²/2 typed as V: generic | Named | fixed |
| 63 | 2 | P5 | Low | Do slider | Which day fails not visible | "✗ the 30 °C day is over the limit" | fixed |
| 64 | 2 | P1 | Low | Do text | Jargon (cooled cooling air, flat rating, corrected speed) | Kept: the end text is for the curious; owner may fold it | owner |
| 65 | 2 | P1, P5 | Low | Do Check click (#39) | gstack click times out; Enter and Playwright clicks work | Not reproduced outside gstack; the button is on top (elementFromPoint) | kept |
| 66 | 3 | P2 | High | Practise skill 4, nozzle step "Enthalpy given up" (J/kg) | cp = 1 (20,000 for 20,090) marked right: the step kept the 1 % default | 0.2 % (never tighter than 3 figures) with a named trap; the mass-flow "Per kg" step too, and its rise capped at 99 K so the slip shows at 3 figures. Sampled 6,000 problems: the slip is inside tolerance only in 4 turbo-power draws (3-figure rounding) | fixed |
| 67 | 3 | P6 | High | Do | The sense check judged one side: a low prediction opened the model, and the most work could be found by sliding | Two graded hand steps before the model: the hot-day exit from the prediction (to 0.6 K), then the most work from the degrees spare or over (±1.5 kJ/kg, named: standard day, wrong direction, cp = 1, cp × limit, degrees not converted). The model only confirms | fixed |
| 68 | 3 | P4, P2 | Medium | Do sense check | cp = 1 (703 for 673) told "under the limit": tolerance ±4 K | ±0.6 K ("to the nearest 0.5 °C") and a named cp = 1 trap | fixed |
| 69 | 3 | P2, P6, P4 | Medium | Practise rise/drop steps | cp = 1 named in some places, vague in others | One message everywhere ("You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given."), on every rise, drop, J/kg and final that uses air's cp; the turbine drop names cp = 1 and cold-air cp | fixed |
| 70 | 3 | P6, P8, P1, P4 | Medium | Watch step 9 | The equation on screen and the stem gave the answer away | Now "warmer or colder?" with three real ideas (paid from enthalpy / squeezed / no work so the same); the equation shows only h₁ + V₁²/2 = h₂ + V₂²/2; the colder exit thermometer appears only after the answer | fixed |
| 71 | 3 | P13, P6 | Medium | Watch, turbine | Turbines practised but never spoken | Step 9's answer and the end card say it: "turbines, which are compressors run backwards" | fixed |
| 72 | 3 | P13 | Medium | Watch step 10 | `T2 − T1` gets a generic message | Named: "That is the rise in kelvin, not energy. Multiply by cp" | fixed |
| 73 | 3 | P5 | Medium | Watch steps 8, 9, 15 pictures | Labels 10–14 px at 200 % zoom; faded entries dim | Labels 22 px UI font in the 380-wide pictures (about 16 px at 640 wide); faded entries at 60 %; end card labels at base size | fixed |
| 74 | 3 | P5 | Medium | Do explain question | After a miss, focus lands on the right option | Focus goes to the feedback | fixed |
| 75 | 3 | P4 | Medium | Practise dryer | Still mostly under 1 kW | Flow 0.022–0.030 kg/s, rise 50–70 K: about 1.1–2.1 kW | fixed |
| 76 | 3 | P4 | Medium | Practise cooled compressor | 250–350 °C exit for a finned air compressor | Now a process compressor whose casing loses heat; sense line says machines that must run cool are cooled harder | fixed |
| 77 | 3 | P5 | Medium | Watch progress segments | 15 tab stops named by chapter | Player | kit |
| 78 | 3 | P1, P6 | Medium | Practise pacing; guided retry repeats the same numbers | Shared ladder | kit |
| 79 | 3 | P4 | Low | Bypass nozzle | Inlet and drop drawn independently (choked cases) | Drop tied to the inlet (9–12 %), inlet 320–340 K: 241–287 m/s | fixed |
| 80 | 3 | P8, P4, P1 | Low | Do readout vs text | 699.9 vs 699.99 vs 701.0; 30 + 670.0 ≠ 699.9 | Every figure floored to 0.01 (rise 669.98, exit 699.98, 674 → 700.98) | fixed |
| 81 | 3 | P8 | Low | Step 13 | "raised the internal energy" vs step 6 | "raised the air’s enthalpy" | fixed |
| 82 | 3 | P8 | Low | Unit lede, glossary | 65.1 MW as fact; "a few per cent" | "about 65.1 MW (a cold-air estimate)"; "more than 10 % at the compressor exit, about 5 % on average" | fixed |
| 83 | 3 | P4, P6 | Low | Steps 7, 8 | cv constant; "these entries cancel" for q | "(taking cv as constant)"; "q drops out, and the two speed terms cancel" | fixed |
| 84 | 3 | P1 | Low | Step 6 | p and v not said aloud | "pressure p times volume v" | fixed |
| 85 | 3 | P1 | Low | Do | "within 5 kJ/kg" for an exact match | "matched exactly" | fixed |
| 86 | 3 | P6, P4 | Low | Check (f1) | Sense line "250 to 300 km/h" vs answers 302–306 | f1’s skill file (docs/lessons/foundations) | kit |
| 87 | 3 | P5 | Low | Unit page Reset | Stays armed after blur | Shared unit-page code from m1’s template; flag for both | kit |
| 88 | 3 | P13 | Low | Unit page Check | Not recorded until Next (row 52) | | kit |

## Round 3 · targeted re-check of rows 66–69 (P6 opus, P2 sonnet)

- Row 67 (Do one-sided): **FIXED** (P6). Low (650) and high (690) predictions both need both hand steps; the model, the slider and the final box cannot be reached first; reload restarts at the prediction.
- Row 66 (nozzle J/kg step): **FIXED** (P2). 37,000 for 37,166.5 is named cp = 1.
- Row 68 (Do sense check cp = 1): **FIXED** (P2). 700 for 697 is named.
- Row 69 (cp = 1 named everywhere): mostly fixed (P2): skill 1, 2 rise, 3, 4 turbine all named.

| # | Round | Persona | Severity | Where | Finding | Change | Status |
|---|---|---|---|---|---|---|---|
| 89 | 3v | P6 | Medium | Do most-work step | Under the limit, subtracting got "over the limit… subtract" | The message depends on the side: "Under the limit there is room for more work: add the spare degrees × cp" | fixed |
| 90 | 3v | P6 | Low | Do most-work step | ±1.5 kJ/kg accepts 674.4 (over the limit); the "Right" message gave away 673.0 | ±1 kJ/kg; "Right." without the number, and the model asks for the most that passes | fixed |
| 91 | 3v | P2 | Medium | Practise skill 2, guided exit step | cp = 1 exit after a named rise slip gets the generic "close" message: the runtime drops a trap whose message was already named upstream | The exit step has its own message: "That adds the work’s number, as if cp were 1. Add the rise from the box above."; both exit steps held to 0.2 % | fixed |
| 92 | 3v | P2 | Low | Practise nozzle speed | The cp = 1 speed (0.22 % low: the root halves the slip) passes | Speed tolerance 0.6 % → 0.2 % (3-figure floor) with a named trap. At 240–290 m/s the slip is about one unit in the 3rd figure, so about half still pass: below the precision asked. The enthalpy step before it catches the slip | kept |

## Design score (fresh opus reviewer on the 37 frames, against kit/DESIGN.md §4 and §13; bar 8 on every axis)

Scope decision (team-lead): t1 stays on m1's template; P2 builds the §13 Stage page for every unit. Scores are given two ways: the page as learners see it, and the unit's own work (counting the shared player and the not-yet-built §13 template as meeting spec).

| Axis | Review 1 (page) | Re-score (page) | Re-score (unit's own work) |
|---|---|---|---|
| Hierarchy | 4 | 4 | 6 |
| Consistency | 3 | 3 | 5 |
| Polish | 4 | 4 | 5 |
| States | 3 | 5 | 7 |
| Motion | 5 | 5 | 7 |

The re-score came after the first round of in-folder fixes. The second round (rows 101–108) followed it and has not been re-scored.

| # | Round | Source | Severity | Where | Finding | Change | Status |
|---|---|---|---|---|---|---|---|
| 93 | D1 | design | High | Unit home | Four equal filled buttons | Only the part up next keeps the primary, marked "Up next" (aria-current="step") | fixed |
| 94 | D1 | design | Medium | Unit home, Do | Accent used for status (done tile, due box, exit-row bars) | ✓ and ink; rows say ✓ under / ✗ over in words | fixed |
| 95 | D1 | design | High | Watch, phone | Picture text under 14 px at 390 | Phone sizes: labels 20–36 px in a 460-wide picture (≥ 15 px on screen) | fixed |
| 96 | D1 | design | Medium | Step 8 | Two labels overlap; orphan speed dashes | 30 px line pitch, dashes removed | fixed |
| 97 | D1 | design | Medium | Step 13 | Turbines box filled with a temperature colour and no number | Metal fill | fixed |
| 98 | D1 | design | Low | Step 6 | Equation repeated in a second font | Picture label says "enthalpy h" | fixed |
| 99 | D1 | design | Low | Do | Native slider and grey steppers, "+10" wraps alone | Kit pill steppers in one row of four on phone, ink slider | fixed |
| 100 | D1 | design | — | All pictures | Shared `.pic svg text` rule could override picture styles | Every picture rule scoped under `svg.t1`, which outranks it whatever the order | fixed |
| 101 | D2 | design | High | Do chart (light) | Labels unreadable: stage ink and halo on the light sheet (the svg.t1 scoping had outranked the Do's sheet rules) | Sheet rules under `.dpic svg.t1`, sheet tokens (`--s-ink*`, `--s-temp-*`) | fixed |
| 102 | D2 | design | High | Pictures | Accent drawn as a fixed colour (work arrows, "probe", "push") | Ink at a heavier weight; the accent comes only from the player's highlight of the part the voice is on | fixed |
| 103 | D2 | design | Medium | Do | No JetTemp legend | Shared `JetTemp.legend` under the chart (0, 400, 800 °C) | fixed |
| 104 | D2 | design | Medium | Steps 6, 13 | Labels jammed under a wall line; "pay for the squeezing" into the turbines box | Moved | fixed |
| 105 | D2 | design | Medium | Watch s9, s11 | Thermometers with no legend or number | The Watch has no legend slot (player) | kit |
| 106 | D2 | design | Low | Step 13 | Car icons about 12 px and crowded | Kept: shapes, not text; the count is in words above them | kept |
| 107 | D1, D2 | design | High | Unit home | Not a §13 Stage home: no course bar, stage and sheet, segmented parts, or single "Start the unit"; light and dark identical because the whole home sits on the always-dark stage | P2 template | kit |
| 108 | D1, D2 | design | High / Medium / Low | Player | Each item below is shared player or build code | See the list | kit |

Row 108 covers these player and build items:
- On phone the question card covers the controls.
- Play and Check are both primaries.
- No still outline under reduced motion.
- No voice-fallback notice.
- Captions clipped mid-line.
- Chapter pills overflow.
- Fonts come from a CDN instead of being embedded.
- The header scrolls away when a question opens.
