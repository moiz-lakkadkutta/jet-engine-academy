# m1 persona panel: merged findings

Panel run 2026-12-13/14 on unit m1 (Euler's equation and velocity triangles). Seven Fable testers, see `personas.md`.
Audio was never judged by ear; narration was judged from the script (owner rule).

## Scores (1–10)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 5 | 7 | 5 | 4 | 6 |
| P2 phone, 16 | 7 | 7 | 5 | 5 | 6 |
| P3 undergraduate | 8 | 4 | 6 | 5 | 6 |
| P4 expert | 8 | 6 | 7 | 6 | 5 |
| P5 accessibility | 7 | 7 | 5 | 4 | 7 |
| P6 teacher | pending | | | | |
| P7 non-native | 6 | 8 | 7 | 7 | 7 |

## Batch 1: fixed (2026-12-14)

| # | Finding | Who | Fix |
|---|---|---|---|
| 1 | Question below the fold / under the control bar; focus 16–30 Tabs away | P1 P2 P5 | Question scrolled above the bar and focus on the first answer control; phone control bar 245 → 125 px; feedback sits right under the answer row |
| 2 | Watch steps 9–10 picture shows β₂ before it is asked | P1 P2 P3 | Picture shows "β₂ = ?" until answered |
| 3 | Design task: 2,270 rpm accepted but the slider shows it stalling | P1 P2 P5 | Ratio shown to 4 places; answer band is [Nmin, first passing 10 rpm + 5]; slider steps 10 rpm with −10/+10 buttons, full width on phones, aria-valuetext and a settled live summary |
| 4 | Tip-only framing and an invented reason for 2,600 rpm | P4 | Brief says it checks the tip only; ending explains hub sections meet the limit first, a later unit |
| 5 | "The vanes turn swirl into pressure" | P4 | Rotor makes most of the pressure rise; vanes straighten and recover a little |
| 6 | de Haller stated as a law | P4 | "Rule of thumb", with the diffusion factor named for transonic blades |
| 7 | 40.5 MW presented as the whole fan | P4 | "Into the bypass air alone" |
| 8 | Isentropic and polytropic efficiency mixed silently | P4 | Explained in step 8's "Explain again" |
| 9 | Unphysical generator ranges (turbine U 681, turbo U 754, axial loading 1.07, tip 938 m/s) | P3 P4 | Blade speed and loading are sampled, rpm derived; turbine ψ 1.5–2.2, axial ψ 0.3–0.5 |
| 10 | Sense checks contradicted the answers; cp shown 1,005 vs 1,004.5; cold cp at 685 K | P2 P3 | Ranges match the generators; cp to 5 figures; compressor inlet ≤ 420 K |
| 11 | Rounding silently cost mastery; no precision stated | P2 | "Give 3 significant figures"; 3 s.f. always accepted; a "Close" answer costs nothing |
| 12 | A slip wiped the streak silently; review miss un-mastered silently | P1 P2 | A hinted or retried answer costs one ●, with a message; review: right-with-help keeps mastery; every grade says what changed |
| 13 | No mastery moment | P1 P2 | "Skill mastered ✓ ●●●" note |
| 14 | Formula box case-sensitive; "omega" rejected; phone auto-capitalises | P2 P7 | Names match without case; omega/theta/delta h typed out work; autocapitalize off |
| 15 | Decimal comma read as thousands (110,6 → 1106) | P7 | 110,6 → 110.6; 1,234 and 1 234,5 read as meant; units after the number ignored |
| 16 | Next skipped an unanswered question | P3 | First press asks for a try; second press skips |
| 17 | Repeats; turbine variant could be missed before mastery | P1 P2 P3 | Variants come round in a shuffled cycle |
| 18 | Unit page forgot completion; "1 day(s)"; "m1" read as "ml"; Check said "All 3 right" after misses | P2 | Done states on tiles and buttons; plural fixed; m1 in mono; Check counts first-time answers |
| 19 | Speech: Greek letters, subscripts, "oh eleven" | P7 | SPEAK entries for Δh₀ ṁ ω θ β α ψ σ ρ, subscripts, m²/s², minus; "zero one one" |
| 20 | Input borders 1.21:1 | P5 | 1.5 px s-ink-3 border (≈ 4.6:1) |
| 21 | Last Watch card had no "Start practising" | P1 | End button: "Next: start practising", focused |
| 22 | Idioms (swallows, shove, spin has a size, sign slip, upside down, motorway) | P7 | Replaced with plain words |

## Batch 2: done (2026-12-14)

| # | Finding | Who | Fix |
|---|---|---|---|
| 23 | Not exam depth: no reaction, φ/ψ, turbine triangle, work-done factor, inverse problems | P3 P4 | Optional part 5 "Going further: exam depth": 4 skills, `m1.stage` (φ, ψ, R), `m1.turb` (turbine rotor β₂, β₃), `m1.inv` (speed for a work, work for a pressure ratio), `m1.exam` (8-step booster rotor exam question with λ; recorded here as about 31 % failing de Haller, which was wrong: P4 measured about 70 %. Corrected in batch 3) |
| 24 | Derive skill too easy, repeats | P3 | 8 derivations in a cycle (adds reaction, turbine work, de Haller ratio); √ and ² keys |
| 25 | Derivation loses a beginner; ṁ and Vθ undefined; torque line leaves the board; "Explain again" repeats | P1 | New step with a picture of spin per kg (r × Vθ) defining Vθ and ṁ; the torque stays on the board as ṁ(r₂Vθ₂ − r₁Vθ₁) × ω; each derivation step has its own slower explanation |
| 26 | No worked example for the formula skill | P1 | First formula item shows a worked derivation of a different formula, then "Now you" |
| 27 | Generic feedback for missing brackets and inlet-vs-exit angle | P1 P3 | Bracket traps in Watch and practice; β₁ trap on the exit-triangle skill |
| 28 | Undefined symbols; mixed notation | P4 P7 | "Symbols and words" key on the unit page (stations, U, ω/N, Cx, Vθ, W, α/β, ṁ, Δh₀, total vs static, cp/γ, η types, FPR, φ ψ R, σ λ, de Haller, N1 HP ISA); practice uses Vθ₁/Vθ₂/Δh₀ like Watch |
| 29 | Step dots small, no aria-current; no skip link or main; hints not announced; Escape doesn't close the calculator; duplicate "Check" names; no transcript; expanded tool loses focus ring | P5 | 24 px dot targets with aria-current; skip link and `<main>` on Watch and unit page; hints aria-live; Escape closes pad/calculator and returns focus; chain Check buttons named per step; full transcript on the end screen; focus ring kept |

Not changed, on purpose: the design task can still be solved by the slider alone (P3). The slider is the model; the learning is in reading the triangles while it moves. Revisit if P6 or the owner disagree.

Still open: P6 (teacher) report.

## Checks after batch 1 and 2

- `node docs/lessons/check.mjs`: 4 lessons, 99 steps, 26 questions, 37 numbers bound, 8 referee checks, 4,200 practice problems (14 skills × 300), 0 failures.
- `node tools/test.mjs`: exit 0.
- Browser (gstack, muted): β₂ hidden; skip guard; phone 390×844 question above the bar with focus in the answer; formula `W(r2v2-r1v1)` accepted; design 2,270 ✗ 0.7193, 2,280 ✓ 0.7209, answers 2,270 low / 2,275 and 2,280 right / 2,290 high; a 2-figure answer gets "Close" and the streak survives; no console errors.
- Batch 2 browser: spin step renders with aria-current on its dot; end screen focuses "Next: start practising" and has a 3,458-character transcript; exam-depth ladder mastered all 4 skills by script; formula skill opens with a worked example; Escape closes the calculator and focus returns to its button; no console errors.

## Round 2 (2026-12-14): 7 personas, scores (hook / lesson / practice / do / overall)

| Persona | Scores |
|---|---|
| P1 | 7 / 7 / 6 / 6 / 6 |
| P2 | 8 / 7 / 6 / 6 / 8 |
| P3 | 8 / 6 / 6 / 6 / 7 |
| P4 | 8 / 8 / 7 / 7 / 7 |
| P5 | 8 / 7 / 6 / 6 / 8 |
| P6 | 8 / 6 / 7 / 7 / 7 |
| P7 | 7 / 8 / 7 / 7 / 6 |

Process note (P6): testers judge narration from the script only; no audio plays. Space no longer starts playback (see batch 3), so a tester pressing Space on a button cannot start audio.

## Batch 3: done (2026-12-14), owner decisions "lock it and move, then fix everything"

| # | Finding | Fix |
|---|---|---|
| 30 | Design slider gives the answer away | Prediction first: the model stays hidden until a typed prediction is locked; after the right answer, a "why does a slower fan fail" choice; done only after both |
| 31 | ψ and reaction overload core skill 3 | Moved into a new depth skill `m1.derive2` (ψ, R, turbine work, Δh₀ = UCx(tan β₁ − tan β₂), ψ = φ(…)); part 5 now 5 skills |
| 32 | Exam fail rate wrong (about 70 %, not 31 %); booster PR unrealistic | Booster re-ranged (U 220–300 m/s, PR 1.14–1.40): rotor passes about 49 %, stator about 74 %; 12 steps, all blank in exam mode, with a verdict |
| 33 | Space bar could start audio from a focused button | Space left to the browser; P plays; keys ignored in inputs, summaries and editable areas |
| 34 | "0,749", "2.280", "1,162" misread | `LP.num(text, expected)` picks the reading closest to the expected answer; formulas accept decimal commas, `x` for times, lowercase vθ, tan β₁ |
| 35 | Close message for answers that were not roundings | "Close" only when the answer is a 1–3 significant-figure rounding or cut-off, and it costs nothing; otherwise "look for a small slip" (Watch and Practice) |
| 36 | Guided stage showed every expression | Guided: step labels only; "Show how" reveals a step and counts as a hint |
| 37 | Intermediate steps had no slip feedback | Every step also checks ×1,000, ÷1,000, ×60, ÷60, sign, ×2, ÷2 |
| 38 | Formula ladder jumped from worked to solo | Formula stages 0 worked example line by line plus first line, 1 first line given, 2 on your own; `/2U` accepted with a bracket tip; ṁ left in gets its own message |
| 39 | Practice gave no way to choose a skill | "Jump to skill" buttons; all-mastered message links to the design task |
| 40 | Review: fixed order, titled items, no summary | Fisher–Yates mix, untitled items, end screen lists held and faded skills, link back |
| 41 | Watch: never marked watched without the end screen; no CTA | Marked on reaching the last step; the last card has "Start practising" |
| 42 | Watch: values not in the questions; wrong choices unexplained | Vθ₂ and β₂ questions state U, Vθ₂ and Cx; each wrong choice says why; "Try once more" |
| 43 | Watch: caption far from controls; tab order; small screens | Caption inside the sticky bar; buttons before the step dots; compact bar under 560 px height; focus kept on Next on steps without a question; focused elements kept clear of the bar |
| 44 | Watch: no transcript or symbols link in the header; `more` text missing from transcript | Header Transcript button and Symbols link (opens the unit's key); transcript includes "Explained again" text |
| 45 | Speech: W₂/W₁, subscripts and slashes read badly | Ratio rules first, spaced subscript digits, "over" for remaining slashes, true minus read as minus |
| 46 | Unit key incomplete; slip factor note unclear | Added ρ, A, D, r, annulus, P; Wθ sign conventions for compressors and turbines; slip factor reworded |
| 47 | Wording: "stalls", idioms, hub remark | "fails the rule", "flow would likely separate"; idioms removed; hub limit is loading, not de Haller |
| 48 | Accessibility: dots read as symbols; focus rings; contrast | Dots hidden from screen readers with text equivalents; link, summary and expanded-tool focus rings; tool borders and `.prec` at 3:1; skip link on the unit page; 44 px −/+ buttons |
| 49 | Ranges: fan tip work and exam unrealistic | Fan variant swirl 0.22–0.35 U; sense text 25–70 kJ/kg; per-machine PR ranges (fan 1.31–1.82, stage 1.14–1.46, turbocharger 2.1–4.4) |

## Checks after batch 3

- `node docs/lessons/check.mjs`: 4 lessons, 99 steps, 26 questions; 41 shown numbers bound, 8 referee checks; 4,500 practice problems; 0 failures.
- `node tools/test.mjs`: exit 0.
- Browser, headless, muted (`?mute=1`), desktop 1280 and phone 390:
  - Design: the model is hidden until a prediction is locked; "2.200" reads as 2,200; 2,270 is low; the right answer opens the why question; the wrong choice explains; done only after the right choice.
  - Ladder: worked → guided with 2 "Show how" buttons; ×1,000 slip named; rounded intermediate accepted.
  - The de Haller verdict follows the number.
  - Exam: 12 blanks, any order, then the verdict.
  - `m1.derive2` worked example shows 3 lines plus the "Start from" line.
  - Watch: Space on a focused button does not play; caption sits in the bar; reaching the last step marks watched; CTA present.
  - No console errors.

## Round 3 (2026-12-14): 7 personas, scores (clarity / depth / engagement / come back / trust)

| Persona | Round 3 | Overall in round 2 |
|---|---|---|
| P1 ADHD beginner | 7 / 8 / 6 / 6 / 8 | 6 |
| P2 A-level, phone | 8 / 7 / 6 / 6 / 7 | 8 |
| P3 undergraduate | 8 / 7 / 7 / 7 / 6 | 7 |
| P4 senior engineer | 8 / 7 / 7 / 7 / 7 | 7 |
| P5 keyboard, 200 % zoom | 7 / 8 / 7 / 6 / 8 | 8 |
| P6 maths teacher | 8 / 7 / 7 / 8 / 6 | 7 |
| P7 non-native engineer | 7 / 8 / 7 / 8 / 7 | 6 |

Process notes: testers' worktrees had no `docs/` (uncommitted at launch), so they read the served files; two testers shared a scratchpad helper and one stray click landed in P3's browser. Next round: give each tester its own scratch folder.

## Batch 4: done (2026-12-14)

| # | Finding | Who | Fix |
|---|---|---|---|
| 50 | **Blocker.** Turbine guided step "relative swirl out" could not be answered (sign accepted either way was applied to every step) | P3 | The signed-or-size rule applies to the final answer only |
| 51 | **Blocker.** Design "why" question invisible (inherited the section's faded `.why` colour, 1.02:1) | P5 | Class renamed `.whyq`, card ink colour |
| 52 | Generic slip messages misfire ("radius" with no radius, "kJ/kg" on tip speed) | P1 P2 P6 P7 | Each step's own slips are checked first; generic ×1,000 only for J, W, N and Pa steps, ×60 and ×2π only where rpm appears, ×2 only where a diameter or radius is given; neutral wording |
| 53 | "43.051" accepted right after "43.05" was named a ÷1,000 slip | P6 | When one reading is right and another is a known slip, the learner is asked to type it without a separator (costs nothing) |
| 54 | Rounded earlier step causes an unexplained miss; ratios near 1 too loose (η left out passed) | P2 P6 | "If you used a rounded value from an earlier step, use its full value"; ratio steps near 1 checked to 4 figures, with η-left-out, divide-by-η and missing-1 slips named |
| 55 | Formula items repeat back to back; worked example differs from "Now you" | P1 P2 P5 P6 | Core formula pool 5 → 10; no item repeats within the last 3; worked example labelled "a different formula, the same method" |
| 56 | Fading fixed, not earned; new machines on the first solo cost the streak | P1 P6 | Guided repeats until one is clean; each machine's first appearance on your own is shown guided and not counted; a single retry keeps the streak |
| 57 | The "exam" was still a scaffold; only the rotor verdict asked | P3 P4 | Exam stage: data in, only β₁, β₂, α₂ and both de Haller numbers, "Mark my answers" together, then rotor and stator verdicts; Δh₀ in kJ/kg |
| 58 | Exam topics missing; derive2 thin and gives answers away | P3 | `m1.stage` adds angle-given (α₁, β₂), free-vortex hub de Haller, Lieblein diffusion factor; `m1.derive2` adds R from its definition, the difference-of-squares step, 50 % reaction, turbine ψ |
| 59 | Triangle picture: Vθ₂ arrow against the blade direction; V₂ and α₂ never drawn; skill 2 has no picture | P1 P2 P4 | Vθ₂ drawn the way the blade moves, V₂ with α₂ added; skill 2 shows a symbol-only sketch of its own triangle |
| 60 | Unrealistic ranges; verdicts near 0.72 hang on rounding | P4 P7 | Tip swirl 0.22–0.33 U with Δh₀ ≤ 70 kJ/kg; axial stage ≤ 45 kJ/kg; problems within 0.006 of 0.72 are drawn again (de Haller, exam rotor and stator, triangle); fan range quoted as 25–70 kJ/kg everywhere |
| 61 | Design prediction blind; same message whichever way it missed; "Right" gave away the why | P1 P2 P3 P4 P6 P7 | Brief states 2,600 rpm, D, U and W₂/W₁ today; predictions above today's speed are queried; "too fast / too slow"; the explanation comes after the why answer; "round up to the next 10 rpm step"; the exact limit is accepted |
| 62 | Watch at 800 px and at 200 % zoom: the bar covers the stage | P1 P5 | Pictures and the board are capped to the room above the bar; steps without a question scroll to the stage, not the page top; captions shown in full |
| 63 | Focus lost or off screen | P5 | Wrong choices use `aria-disabled` and keep focus; focused controls are scrolled to the centre; pad focuses its text box |
| 64 | Voice off: step changes not announced | P5 | Caption is `aria-live="polite"` whenever the voice is off |
| 65 | Calculator on phones opens the keyboard; unlabelled keys; `tan-1(` fails | P2 P5 | `inputmode="none"` on touch, keys keep focus; every key named; `sin-1(`, `tan^-1(` read as inverse; ":" read as ÷; unknown symbols named |
| 66 | Formula entry: "P/m = …" rejected | P1 P7 | The right-hand side of a typed "… =" is checked |
| 67 | "the blade stalls" remains; expert-wince statements | P1–P7 | Watch step 12 and the de Haller sense check reworded; rotor static pressure, diffusion factor, losses and booster-speed statements corrected; exam is an IP compressor |
| 68 | Wording and notation | P6 P7 | Units in narration; "relative swirl Wθ₂" replaces "sideways speed"; Watch answer uses 42.45 kJ/kg; developer text removed from sources; idioms replaced; key adds notation note, V, station 3, ΔVθ, T₀₁, mid-span, section, repeating stage, IP compressor, boundary layer and stall, cold-air values, clean answer |
| 69 | Gate says "mastered earlier" when it never was; review end does not lead back | P2 P6 | Unit mastery recorded once; faded skills come first in the ladder; review end names held and faded skills with a link to practise the faded one |
| 70 | Small targets and names | P2 P5 | Header links, skill buttons, Show how, pad buttons and symbol keys at least 44 px; each Show how names its step; empty submits say so |

Not changed (conductor decision): numbers display with comma thousands separators (course style, `kit/DESIGN.md`); P7 asked for SI thin spaces. Velocity notation keeps Cx with V and Vθ (key now explains it); P7 asked for one family.

## Checks after batch 4

- `node docs/lessons/check.mjs`: 99 steps, 42 shown numbers bound, 8 referee checks; 4,500 practice problems; 0 failures.
- `node tools/test.mjs`: exit 0.
- Browser, headless, muted, 1280×800 and 390×844:
  - turbine guided completes with signed values;
  - why question in card ink with focus kept on a wrong choice;
  - prediction above 2,600 rpm queried;
  - exam marks 5 results together and asks 2 verdicts;
  - 6 formula items in a row, all different;
  - skill 2 sketch drawn;
  - "2.799" for 2,799 asks rather than guesses;
  - new machine shown guided first;
  - Watch stage clear of the bar at 800 px;
  - no console errors.

## Round 4 (2026-12-14): 7 personas, scores (clarity / depth / engagement / come back / trust)

| Persona | Round 4 | Round 3 |
|---|---|---|
| P1 ADHD beginner | 7 / 7 / 6 / 5 / 8 | 7 / 8 / 6 / 6 / 8 |
| P2 A-level, phone | 8 / 7 / 6 / 6 / 8 | 8 / 7 / 6 / 6 / 7 |
| P3 undergraduate | 8 / 7 / 8 / 8 / 7 | 8 / 7 / 7 / 7 / 6 |
| P4 senior engineer | 8 / 8 / 7 / 7 / 6 | 8 / 7 / 7 / 7 / 7 |
| P5 keyboard, 200 % zoom | 7 / 8 / 7 / 7 / 7 | 7 / 8 / 7 / 6 / 8 |
| P6 maths teacher | 8 / 8 / 7 / 8 / 6 | 8 / 7 / 7 / 8 / 6 |
| P7 non-native engineer | 8 / 8 / 7 / 8 / 7 | 7 / 8 / 7 / 8 / 7 |

Process: each tester had its own scratch folder; no cross-tester clicks. Both round-3 blockers confirmed fixed (P3, P5, P6).

## Batch 5: done (2026-12-14)

| # | Finding | Who | Fix |
|---|---|---|---|
| 71 | **Regression from #53.** Correct 3-decimal answers (27.249) refused in a loop as "two ways" | P5 P6 | A point is always a decimal point, "1,234" a thousands comma, "33,7" a decimal comma. Only when the usual reading is a named slip and another reading is right is the learner asked, with the unambiguous form to type |
| 72 | "Close: that is the answer rounded" for 100 when the answer is 173 | P6 | Rounding means 2 or 3 significant figures, or 1 figure within 5 %; cutting off is not rounding |
| 73 | Free-vortex hub physically impossible (hub swirl above blade speed, de Haller above 1) | P3 P4 | r_hub/r_mid 0.80–0.92; drawn again unless hub swirl < hub blade speed, hub reaction ≥ 0.1, hub harder than mid-span and clear of 0.72; hub verdict asked |
| 74 | Stage ranges unrealistic (Cx to 280 m/s, 68 kJ/kg against a 15–45 sense check) | P4 | U 250–360, Cx 130–200, φ 0.4–0.75, Δh₀ ≤ 45 kJ/kg |
| 75 | Exam: stator never fails alone; 11,400 rpm IP spool; λ wording; method stated in the question | P3 P4 | 40 % of stages have high inlet swirl (rotor pass / stator fail now 6 %); N ≤ 9,000 rpm; λ defined by Δh₀ = λUΔVθ; shaft power asked; α₂, β₂ and stator slips named |
| 76 | One early slip in the exam gives "Near…" in every later box | P6 | The first named slip is given; later boxes say "follows from the slip above"; each message also sits under its own box |
| 77 | Diffusion factor limit 0.45 quoted for mid-span; σ means two things | P3 P4 P7 | Limits: about 0.45 at a rotor tip, about 0.6 elsewhere; σ is named "solidity (not the slip factor)" in the problem; the key gives both meanings |
| 78 | derive2 thin, gives the cancellation away | P3 | Two definition-only derivations added (R = (φ/2)(tan β₁ + tan β₂), ψ = 2(1 − R − φ tan α₁)); the difference-of-squares item no longer states the cancel; "repeating stage" stated; tan α₁ typed as tan(a1) |
| 79 | Turbine problems never go from φ, ψ, R to the angles | P3 | New turbine design variant: α₂ and β₃ from φ, ψ and R |
| 80 | Formula entry with "X = …" loses the named slip message | P7 | Slips are matched on the right-hand side too; "dh0" read as Δh₀ |
| 81 | Slip messages hand over the answer | P2 P6 | Sign, bracket and "divided one term" messages name the slip without the formula |
| 82 | Guided steps miss slips the final answer names | P1 P2 P3 P6 | Turbine and axial swirl-change sign, turbocharger mm, ×η on a temperature step, ×3.5 the wrong way, ideal exit temperature for rise, inverted ratios |
| 83 | "New machine: guided first" repeats near-identical problems; "next one is on your own" untrue | P1 P2 | A new method, not a new machine name, is introduced guided (triangle sections, pressure-ratio machines and continuity count as one method); guided items already meet other methods; honest message |
| 84 | Worked example for rearranging shows a substitution | P1 | Formula items tagged by method; the worked example uses the same method |
| 85 | Pressure-ratio skill opens with a dense block, repeated in the question | P1 P2 | Intro in two numbered steps; the question no longer repeats it; ratio shown to 4 decimals (1.1445, not 1.145) |
| 86 | Nothing says when to come back; review link hidden with nothing due | P1 | End card after the design task (skills left, next review, a button); the unit page shows "Next review: tomorrow, 3 skills" |
| 87 | Review: same formula as yesterday; second try listed as "Held"; "with help" after two misses | P1 P6 | Recent items remembered across visits; review end separates "right first time" and "second try, back tomorrow"; two misses or a hint fade the skill |
| 88 | Watch "Explain again" repeats the sentence on the triangle steps; no angle arcs; labels 9 px | P1 P2 P4 P5 | New explanations for steps 7, 8, 10 and 12 (walking in rain, overtaking cars, the diffuser); β₁, β₂ and α₂ drawn as arcs; labels 19 px in a tighter picture |
| 89 | Watch at 640×400: picture under the bar | P5 | Under 520 px high the bar scrolls with the page, and the board and picture sit side by side: picture 20–396 px in a 400 px window, labels 16 px |
| 90 | Watch feedback shown twice; guess can be changed after the reveal | P1 P2 P5 | With the voice off only the feedback box speaks; answered choices lock |
| 91 | 90° − β₂ called α₂ in Watch step 11 | P4 | Its own message: measured from the blade direction |
| 92 | 42.4 against 42.45 kJ/kg | P1 P2 P6 P7 | 42.45 on the board, in the narration and in the design brief |
| 93 | Design "why" answer in the brief; "first 10 rpm step" unclear | P3 P6 P7 | Brief no longer explains it; the question asks why W₂/W₁ falls (reasoning about U − Vθ₂); "the lowest speed, in 10 rpm steps" |
| 94 | iPhone number pad has no minus key | P2 | A ± button beside every box whose answer is negative |
| 95 | Calculator reads "55,6" as 556; "x" rejected | P2 | Decimal comma read as in the answer boxes; "3 x 4" is times |
| 96 | Focus and feedback a screen apart; no confirmation of a right step; inputs lack their question | P5 | Feedback moves beside its box and is linked by aria-describedby; each box is described by its question; a quiet "Step: right" for screen readers; a new item keeps its box on screen |
| 97 | Wrong choices faded with their focus ring; small targets | P5 | Faded by colour and strike-through only, ring whole; chapter buttons, tools, keys, chips and header links 44 px; disabled buttons at higher contrast |
| 98 | Review page: no sketch, skip link or unit link | P1 P2 P5 | The triangle sketch comes from calc.js on any page; skip link and "m1 unit" link added |
| 99 | Wording | P4 P7 | "lags by that swirl", "spin out minus spin in", "it leaves with…", "from 319 K", "diameter D", idioms (flung, sit at, mix-up, counts towards, Lock in, round the axis); worked conversion factors shown as used (4.4482, 2.2046); key adds diffusion, booster, hub-to-tip ratio, rule of thumb, sense check; Watch time "4 min to listen, about 10 with the questions" |

Not changed: a pressure ratio of 1.4 for 1.4036 is accepted, by the course's 3-significant-figure rule (P2). Thousands commas and the Cx/V notation remain an owner decision.

## Checks after batch 5

- `node docs/lessons/check.mjs`: 99 steps, 49 shown numbers bound, 8 referee checks; 4,500 practice problems; 0 failures.
- `node tools/test.mjs`: exit 0.
- Node samples (3,000 each): free-vortex hub never above 1, hub fails 36 %; exam verdicts 52 % both pass, 31 % both fail, 11 % rotor fails alone, 6 % stator fails alone; no shaft speed above 9,000 rpm; stage Cx ≤ 200 m/s, Δh₀ ≤ 44.5 kJ/kg.
- Browser, headless, muted:
  - 27.249-style answers accepted;
  - 100 for 182 is "check each step"; 180 is "close";
  - exam with λ left out names it once and links the later boxes;
  - ± button on signed steps;
  - design why question and end card;
  - review page draws the sketch;
  - a Watch guess locks after the reveal;
  - Watch at 640×400 keeps picture and board on one screen;
  - no console errors.

## Round 5 scores (after batch 5)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 7 | 7 | 8 | 8 |
| P2 phone, 16 | 8 | 7 | 6 | 6 | 7 |
| P3 undergraduate | 8 | 7 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 7 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 8 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

No batch-5 fix failed outright. Reported by four personas: "Next one: on your own" followed by a new guided method.

## Batch 6 (round-5 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 100 | Calculator read "0,074" as 74; "pi x 0,058", "Ans x 0,89" rejected | P1 P2 | A comma after a leading 0 is always decimal; x is times between any two terms |
| 101 | "1,3" for 1.263 called a named slip (no η also rounds to 1.3); a cut-off answer not named | P2 P6 | Rounding and cutting off are checked before slips; "the answer cut off, not rounded" |
| 102 | Number boxes reject "Vθ₂ = 110.6" | P7 | A leading "name =" is dropped, in the Watch and in practice |
| 103 | A wrong method that lands on the right answer is marked right (Cx tan β₂ ≈ U − Cx tan β₂) | P3 | Any draw with a slip within 1.5 × tolerance of the answer is drawn again, same variant |
| 104 | Exam: exit swirl above U, reaction 0.19, 28 mm blades | P4 | Redraw unless Vθ₂ ≤ 0.85U and R ≥ 0.35; mass flow scales with D² |
| 105 | Exam too short; mass flow only for power | P3 | Second exam template: static T, density, blade height (35–120 mm), reaction, diffusion factor with a verdict |
| 106 | "Follows from the slip above" blamed unrelated errors; rotor box repeated the slip | P3 P5 P6 P7 | Only a box whose value is itself a carried slip says it, and says "correct that step, then work this box out again" |
| 107 | Mastery and review repeat one template | P2 P6 | Triangle skill asks β₂, α₂ or Vθ₂ from β₂; pressure ratio from work, from measured temperatures, or exit pressure; every skill avoids recent forms, formulas remember 6; one-line derivations kept out of the on-your-own pool |
| 108 | "Next one: on your own" then "New method: guided first"; a failed new-method intro moved on | P1 P2 P3 P6 P7 | Message says new methods come guided once first; a method counts as met only after a clean guided intro |
| 109 | "Three clean in a row" not in a row | P6 | "The count pauses", "3 clean answers on your own" |
| 110 | Guided steps miss slips (continuity area, ×η, ×3.5, ^(1/3.5), inverted ratios, ratio as hub radius) | P6 P7 | Named on the steps |
| 111 | Turbine "Change in swirl" wants in − out | P2 P7 | Labelled "Swirl given up, Vθ₂ − Vθ₃" |
| 112 | Turbine design asks α₂ and β₃ with one box; DF never fails, no verdict; free-vortex "only 0.54" | P3 P4 | Two boxes; DF drawn at a tip (0.45) or mid-span (0.6) with a pass/fail verdict; "reaction falls from … to …" |
| 113 | derive2: cancellation given; example a different method; slips give the formula | P3 P6 P7 | First line is only the factorisation; methods tagged, new "solve" item; slip messages point to the step, not the formula |
| 114 | Watch revisit shows a dead question; highlight moves after reveal | P1 P5 | Answered state, feedback and Continue restored; highlight locked |
| 115 | Watch step 10: five arrows at once, 273.3 unlabelled | P1 | V₂ and α₂ come in at step 12 (narrated there); Wθ₂ = U − Vθ₂ 273.3 labelled |
| 116 | Diffuser text ignores the supersonic tip; de Haller at Mach 1.27 | P3 P4 | Sentence on the passage shock (Mach from calc); key adds relative tip Mach and shock |
| 117 | Short screens: question, feedback, Next off screen; pictures stack or overflow | P1 P5 | Reveal uses the window bottom when the bar scrolls; caption and Next scrolled into view; pictures capped to the screen |
| 118 | Explain again on question steps repeats the prompt | P1 | Adds the first hint |
| 119 | Design: "2,4" saved as 2 rpm, "2.280" read as 2,280; 33 taps; long right option; dense brief | P1 P2 P6 | Usual reading only, with a "reads as" note; ±100 buttons; even-length options, no answer in the wrong-pick note; brief in four short paragraphs |
| 120 | Phone and keyboard sizes | P2 P5 | ± 44 px; header links 44 px; design picture labels 16 px; skill buttons named; review items are headings |
| 121 | Wording | P1 P7 | "Have a go", "costs nothing", "Held", "Twice too big", "has margin", "the losses jump", step 0 card title, step 7 and 9 "it", "blade direction", 4.4482, "will be ready"; r₁Vθ₁ spoken as a product |

Not changed: step track stays 24 px high (meets the 24 px minimum; 44 px made the bar too tall). m1.inv stays a reverse-chain skill (P3 asked for a combined problem; the exam templates now carry that). Owner decisions still open: thousands commas versus thin spaces; Cx/V notation.

### Checks after batch 6

- `node docs/lessons/check.mjs`: 99 steps, 50 shown numbers bound, 4,500 problems, 0 failures.
- `node tools/test.mjs`: exit 0.
- Node samples, 4,000 draws: exam Vθ₂/U 0.37–0.85, R ≥ 0.35, blade height 35–120 mm, verdicts 43 % both pass, 44 % both fail, 13 % rotor alone; DF 0.32–0.70 with 21 % failing; triangle and pressure-ratio forms evenly spread.
- Browser: step 10 picture, revisit restores the answer, design reads "2,4" as 2.4 rpm and asks, ±100 buttons, 640×400 question in view; no console errors.

## Round 6 scores (after batch 6)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 8 | 7 | 7 | 8 |
| P2 phone, 16 | 8 | 8 | 7 | 7 | 7 |
| P3 undergraduate | 8 | 7 | 7 | 8 | 6 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 7 | 8 |
| P6 maths teacher | 8 | 8 | 7 | 7 | 6 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

Did not work: #106 (P6, P7). Test-run note: testers who ran the browser from the repo root shared one browser; P6 cleared its saved progress mid-run. From round 7 each tester runs the browser from its own scratch folder.

## Batch 7 (round-6 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 122 | "Follows from the mistake above" blamed unrelated mistakes; carried λ mistake on α₂ called "near" | P3 P6 P7 | Said only when the box shows the same mistake carried on (same named mistake); the λ mistake is named on every exam box |
| 123 | Wrong methods pass on non-final exam boxes (T₁ without swirl, stator-frame DF, R without λ) | P3 | Every marked box is redrawn if a known mistake lands inside its tolerance; T₁ to 0.25 K, ρ and h to 0.3 %; stator-frame DF and swirl-less T₁ named |
| 124 | Annulus inlet pressure impossible for its T₀₁; DF verdicts guessable; "W₁ and W₂" in one box | P3 P4 P7 | p₁ at most a sea-level intake's value at that T₀₁, mass flow follows from blade height; solidity drawn from a target DF (fails 27–33 %); W₁ and W₂ boxes |
| 125 | Wrong DF verdict answered with the 0.72 de Haller text; tip-limit reason wrong | P3 P4 | Each verdict carries its own hint ("for DF a larger number is worse"); tip limit explained by tip leakage and the casing wall |
| 126 | Forms repeat; hard derivations arrive cold; method line wrong for substitutions | P3 P6 | Recent window = forms − 1; de Haller (largest work at the limit) and continuity (mass flow) get a third form; formula methods tagged, each new method comes first with its first line given; one method sentence per tag; one-line items marked easy |
| 127 | Triangle sketch marks β₂ = ? whatever is asked; its label speaks the answer; "Who is looking" | P2 P5 P6 | "?" on the asked quantity, given β₂ shown; label has symbols only; "Swirl the stator sees"; sketch labels 22 px; sin and radians mistakes named |
| 128 | Watch at 1280×800: step-12 picture under the bar; helpers under the bar; revisit shows an empty box off screen | P1 P5 | Picture height from the space left below the board, refitted once the caption settles; reveal includes the tools row and follows the bar's height; revisit refills the box and focuses Continue in view |
| 129 | Supersonic note wrong in size; Explain again on choice steps; hint "sideways" | P1 P4 | Note rewritten (most slowing across the shock; de Haller is a subsonic first check); step 13 gets a hint; "up the page"; step 12 reordered |
| 130 | Design at 640 px wider than the window; sticky row covers the box; note example "2,600"; "Yes." wall | P2 P5 | Slider row wraps; not sticky on short windows; inputs clear it; "2600"; why on its own lines |
| 131 | Inlet pressures ignore the machine; fan work above 70 kJ/kg | P4 | Fan 30–105 kPa, turbocharger 95–102, core stage from T₀₁; capped at 70 |
| 132 | Cut-off called on a correct rounding (1.3 for 1.309) | P6 | Any correct rounding is never "cut off" |
| 133 | Wording | P1 P3 P7 | "in a row" removed from unit page, key, footer, dots and course index; "streak" → "count"; "slip" → "mistake"; "power" → "exponent"; derive2 hints no longer give the key line; "Check what you already know"; "A full exam question"; spoken "delta h zero"; Reset link 44 px; Watch header wraps at 640 px; checkbox labels 44 px |

Not changed: stator-only exam fails stay rare (under 1 %); Watch triangle labels shrink to about 13 px when the picture is height-limited; step-10 arrowheads at the Cx tip; practice items have no heading; f1's "v" for tip speed (f1 unit); thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 7

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Node samples, 3,000 draws: annulus p₁ 38–130 kPa (at most 0.86 of the sea-level limit), blade height 35–121 mm, DF fails 33 %; stage DF fails 27 %; exam angles 42 % both pass, 44 % both fail, 13 % rotor alone; de Haller, continuity forms evenly thirds.
- Browser: step-12 picture 206–546 px above the bar at 578; revisit keeps 110.6 and focuses Continue; sketch marks "Vθ₂ = ?" with β₂ 49.5° given; design fits 640 px; no console errors.

## Round 7 scores (after batch 7)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 8 | 7 | 8 |
| P2 phone, 16 | 8 | 8 | 7 | 7 | 8 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 8 | 7 | 8 | 7 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

No batch-7 fix failed outright. Partly: #127 (sketch labels rendered 11–17 px: a page rule overrode them), #128 (Hint row under the bar after a wrong answer), #126 (core derivations untagged; method sentence only in the worked example), #133 ("power", "nought", derive2 hints). Each tester ran its own browser this round.

## Batch 8 (round-7 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 134 | Mastery possible with every clean answer on one form or method | P3 P6 | Mastery also needs one clean answer on each method met; the next problem uses a missing one |
| 135 | Five derivations untagged, so each counted as its own method; new methods arrive with no method sentence | P6 | Tagged `sub`; a new method is labelled "New method: first line given" and shows its method sentence |
| 136 | "1.392" read as 1392 and called a kilo mistake; unitless steps borrowed kPa | P2 P7 | A point is only ever a decimal point; a step with no unit keeps no unit |
| 137 | Calculator: "1,149" → 1149, "1 000" → 0, "1.2.3" → 0.36, 5÷0 → "Use as answer" Infinity | P2 | Ambiguous numbers refused with the two readings named; spaces and second points refused; "Cannot divide by 0"; no answer button on a non-finite result |
| 138 | 3-figure answers called "rounded" (ρ 1.18); 2-figure answers passed | P6 | Exam T₁, ρ, h tolerances accept any 3-figure rounding; an answer right to only 2 figures is "Close: give 3"; 4-figure boxes say so |
| 139 | Solidity back-solved to 0.5–0.75; annulus R mostly below 0.5 unexplained | P4 | σ 0.9–1.6 (tip 1.0–1.4); stage verdict mix (35 % fail) comes from the loading; low R explained by inlet swirl |
| 140 | Reaction from its thermodynamic definition marked wrong without a reason | P3 | Question names the triangle form; R/λ named as a mistake; DF line shows (Vθ₂ − Vθ₁) |
| 141 | λ mistake named as another mistake when two mistakes round alike | P3 | Redraw when two different named mistakes on one exam box round to the same 3 figures; "Mark my answers" hides once the verdict is asked (P6) |
| 142 | Sketch labels 11 px on a phone; "W₂ · β₂" reads as a product; label omits Wθ₂ | P2 P5 P6 P7 | Sketch rule outranks the page rule (22 px, angles 19 px); "W₂ at β₂"; steps 10–11 label lists Wθ₂ and drops V₂ |
| 143 | Watch: Hint row under the bar after "Not yet" and on step 9; step 13 hint only spoken; Explain again empty on step 2; short screens lose the picture top | P1 P5 | Reveal covers the lower of feedback and tools, and reruns after the picture refit; choice steps with hints get a Hint button; Explain again disabled when there is nothing more; on short screens the picture leaves room for the caption and Next |
| 144 | First guided problem a turbine after a fan worked example | P1 | First guided problem uses the worked example's machine |
| 145 | Fan de Haller supersonic with no caveat; limit above 70 kJ/kg; fan p₀₁ independent of T₀₁; mass-flow text says "several hundred" | P4 | Caveat when W₁ is supersonic; limit ≤ 70; fan p₀₁ from T₀₁; "several hundred to about 1,500 kg/s" |
| 146 | Design: feedback below the window; ✓/✗ only | P1 P5 | Feedback scrolled into view; "✓ passes" / "✗ fails" |
| 147 | Wording | P2 P3 P4 P7 | "power" → "exponent"; "nought" → "zero"; derive2 hints name the move, not the line; "dropped/drops" → "left out"; "sideways" → "across the flow"; "too low"; "with help" only after help; "much of the slowing"; "on a mean diameter of" |

Not changed: annulus DF fails 13 % (real solidity limits how often a mid-span blade fails without breaking other checks); exam forms have one worked example between them; phone design row 206 px tall; "1/2" and "1e3" read as 1; review summary focus ring; step dots 41×24; thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 8

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Node samples, 3,000 draws: annulus σ 0.9–1.6, R 0.35–0.57, DF fails 13 %; stage DF σ 0.9–1.6, fails 35 %; de Haller limit 34–70 kJ/kg; fan p₀₁ 0.55–1.0 of the sea-level value; calculator refuses "1,149", "1 000", "1.2.3"; "1.392" reads as 1.392.
- Browser at 1280×800: steps 9 and 13 Hint row ends at 642, bar at 654, also after a wrong answer; step 13 shows "Hint 1 of 1"; Explain again disabled on step 2; practice sketch labels 22 px; a new derivation method shows "New method: first line given" with its method sentence; no console errors.

## Round 8 scores (after batch 8)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 8 | 8 | 9 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 8 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 7 | 8 | 7 | 6 | 8 |
| P6 maths teacher | 8 | 8 | 7 | 8 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 8 |

No batch-8 fix failed outright. Partly: #139 (annulus σ sat on its clamp), #142 (Watch and design labels kept "·"), #143 (640×400 picture), #134 (methods never met were not required), #137 (calculator comma rule differed from the answer boxes). From round 9 the panel does not use the Fable model (owner's decision, 2026-12-17).

## Batch 9 (round-8 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 148 | A named mistake (λ left out) called "rounded"; "needs 4 figures/decimals" then fewer accepted; 37.1 for 37.17 passed | P3 P6 P7 P2 | A mistake nearer the typed value than the answer is named; the figure message gives the decimals the box actually needs, with the rounded answer; a cut-off answer inside the tolerance is "Close" |
| 149 | 3-figure values carried from earlier boxes made a later box "Not yet" | P3 | Within 1.5 % in a chain: "Close: this is what rounded values carried from earlier boxes give", not marked wrong; "Close" is no longer styled as wrong |
| 150 | Mastery without ever meeting a method; unclear message when a right answer does not finish the skill | P6 P7 | Every formula method, and every exam form, needs one clean answer; steering starts at 1 of 3; message says the answer was right and how many types are left |
| 151 | "Follows from the mistake above" only for the first mistake | P6 | Every repeat of any earlier named mistake points back |
| 152 | Annulus σ clamped (64 % at 0.9), DF fails 11 %; never a low-swirl inlet; disc-area trap used the other form's mass flow | P3 P4 | σ drawn 0.9–1.6 either side of the DF limit, about a third fail (34 %); swirl-left-out traps only when Vθ₁ ≥ 60 m/s; trap uses this form's mass flow |
| 153 | Failing stage DF sections overloaded (ψ to 0.75, Δh₀ to 99 kJ/kg) | P4 | ψ ≤ 0.55, Δh₀ ≤ 45 (mid) / 70 (tip), W₂/W₁ > 0.6; fails from lower solidity and more inlet swirl (35 %) |
| 154 | Core de Haller items called supersonic | P4 | Caveat on fan items only |
| 155 | Calculator: "45,701" silent, "1,004.5" refused, "3,492" refused beside "1,15" | P2 P7 | One rule: a line with decimal commas reads d,ddd as a decimal; a line with points reads dd,ddd as thousands; "1,004.5" is thousands; anything else is asked about; "x" alone says what is missing |
| 156 | Watch at 640×400: picture top off screen; labels small | P5 | Short-wide picture capped by the room left for caption and Next, at least 200 px; picture top scrolled back into view; drawings cropped to their content (labels 13–20 px) |
| 157 | Last hint drops keyboard focus; Explain again empty on steps 1 and 14; step 9's explanation lacks the needed equation | P1 P5 | "No more hints" stays focusable; Explain again disabled when there is nothing more; it adds the first hint to the longer explanation |
| 158 | Watch and design labels "W₂ 324.1 · β₂"; "Wθ₂ = U − Vθ₂ 273.3"; "You dropped ω" in Watch | P1 P4 P5 P7 | "at"; "= 273.3"; "left out" |
| 159 | Design: input messages below the window; readout says "fails" after "Right"; picture taller than a short window; verdict 14 px | P1 P2 P5 | Every message scrolled into view; the model moves to the accepted speed; picture ≤ 62 % of a short window; verdict at body size |
| 160 | Wording | P6 P7 | "Your turn"; "the distance of one revolution"; sign message matches "do the same thing to both sides"; "Check each step" without "units" on unitless boxes |

Not changed: step 12 at 640×400 leaves Next 17 px below the window (the picture keeps 12 px labels instead); guided turbine after a non-clean fan answer (P1); step 12 not split (P1); sketch labels collide when the swirl is small (P2); P/ṁ "first line given" gives most of the derivation (P6); a new method has no worked example of its own (P6); design slider row on a phone; the 4-decimal requirement is not shown before typing; thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 9

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Node samples, 3,000 draws: annulus σ 0.9–1.6, DF fails 34 %; stage DF fails 35 %; calculator: "1,149^3.5" asked, "739 ÷ (1,15 × 3,492)" = 184.0, "1,004.5*2" = 2009, "0,749×2" = 1.498.
- Browser 640×400: steps 3, 8, 10 show the whole picture (labels 13–20 px) and Next; step 12 picture whole, Next 17 px below. 1280×800: step-12 picture 206–546 above the bar at 578. Last hint keeps focus. No console errors.

## Round 9 scores (after batch 9; first round without the Fable model)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 7 | 6 | 6 | 7 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 7 |
| P3 undergraduate | 8 | 8 | 7 | 7 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 7 | 8 | 7 | 7 | 7 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 8 |

No batch-9 fix failed outright. Partly: #149 (carried-rounding Close shown on one-box problems; a guess), #150 (steering could not serve a missing method kept out by the recent list, so "the next problem is that type" was broken), #152 (swirl trap still on the T₁ box; disc trap not a real mistake), #155 ("3,100 rpm" in a decimal-comma line read as 3.1), #156 (step 12 Next below the window). The local server stopped once mid-round and was restarted within a minute.

## Batch 10 (round-9 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 161 | "The next problem is that type" not kept; clean answers stopped counting | P1 P6 | Steering draws from the whole skill, recent list or not, until the missing type comes |
| 162 | A hint took a point away; the unit page says help only pauses the count | P1 | Right with help or on a later try keeps the count where it was |
| 163 | Practising a mastered skill again removed its mastery | P3 | Extra practice: the skill stays mastered and its review date does not change |
| 164 | "Carried from earlier boxes" on one-box problems and as a guess | P1 P6 P7 | Only in guided chains, never on the first box, within 1 %, worded "If you used rounded values from the boxes above…"; elsewhere the usual "Not yet" |
| 165 | Close messages: "not marked wrong" unclear; cut-off gives no rounding; exam Close styled as wrong and repeated | P2 P3 P7 | "Not counted as wrong: type it again to go on"; "63.78 rounds to 63.8: round the last figure up when the next one is 5 or more"; exam summary neutral, details only under each box |
| 166 | A mistake named when the typed value was nearer the answer; ratio message reason wrong | P3 P6 | Fallback names a mistake only when nearer than the answer; "small errors in it grow in the next step" |
| 167 | Swirl-left-out trap on T₁ at low swirl; disc-area trap unrealistic | P3 | T₁ trap guarded like ρ and h; h traps are πDh/4 and a disc of diameter h; "area = πDh" (not ≈) |
| 168 | de Haller fails while DF passes, unexplained; stage ψ to 0.55 | P4 | Sense line explains (DF counts turning and solidity; DF is the better guide); ψ ≤ 0.48 |
| 169 | Calculator read "3,100" as 3.1 in a decimal-comma line | P2 | Every d,ddd is asked about (0,ddd stays a decimal; dd,ddd beside a point is thousands) |
| 170 | Watch 640×400: step 12 Next below the window; step 3 equation cut; Explain again buries the hint | P1 P5 | Next always fully on screen after the caption settles (picture top may lose 19 px on step 12); equations shrink to fit their board; the hint comes first |
| 171 | Design: sticky row covers the answer on a phone; "Yes." reply below the window; chosen verdict looks unchosen | P2 P5 | Row not sticky under 600 px wide; reply scrolled into view; chosen option bordered, marked ● and aria-pressed |
| 172 | Wording | P7 | "Keyboard:"; "P/ṁ has no ṁ in it"; step 10 "small turns like this, across the whole fan, add up to the 40.5 megawatts"; "× (or x)" |

Not changed: σ still predicts the annulus verdict (fails mostly at σ 0.9–1.1); angles exam rotors fail de Haller 57 %; formulas already seen can come back in review (P6); Watch step 9 Hint row half under the bar on arrival (P1); "Mastered" moment is quiet; the answer box accepts "180,118" silently as 180.118 when that is the answer; captions 14 px at 50 % (P5); design picture off screen while using the slider at 640×400; thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 10

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples: annulus DF fails 34 %; stage DF fails 36 %; calculator asks about "3,100" and "3,492", reads "0,749" and "1,004.5".
- Browser 640×400: Next on screen on steps 3, 8, 10, 12 (step 12 picture top −19 px); equations fit. derive2 at 2 of 3 with solve missing serves solve ("New method: first line given"). No console errors.

## Round 10 scores (after batch 10)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 8 | 7 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 9 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 7 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 7 | 7 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 9 |

No batch-10 fix failed. Partly: #161 (a new method answered wrong was never asked again, so a skill could be mastered without it; steering could repeat the item just helped with), #164 (the 3 % "Near" fallback still named an earlier step on box 1), #165 ("cut off" called on a 1 % error), #167 (T₁ swirl trap removed instead of guarded), #170 (Explain again pushed Next off screen at 640×400).

## Batch 11 (round-10 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 173 | A new method answered wrong never came back; mastery without it | P1 P3 P7 | Owed methods: kept, served guided again, and required before mastery |
| 174 | Steering served the item just helped with (recall, not method) | P6 | A missing type not in the recent list is preferred; a repeat only when none is left |
| 175 | "Cut off" called on 51.0 for 51.64 | P3 | Cut-off judged at the figures the learner typed, trailing zeros included |
| 176 | "Right, first time" after a Close; mixed "first try / first time" phrases | P1 P6 P7 | "Right. The Close note did not count against you."; one phrase everywhere: "right at the first try" |
| 177 | "Near … earlier step" on box 1; Close "type it again" ambiguous | P3 P6 P7 | Earlier-step wording only from box 2 of a chain; "type the rounded value" (cut-off) or "type a corrected value"; "cut off (truncated)", "the last digit you keep" |
| 178 | A calculation typed into an answer box counted as wrong | P2 | "Type the result, not the sum" and not counted |
| 179 | Calculator refused the problem's own "4,720" | P2 | A d,ddd that matches a given value (and no given decimal) reads as that value; chips show the problem's own figures (1.68, not 1.680) |
| 180 | Slip factor left out gets a generic message | P2 | Named: "That is the tip speed … multiply by the slip factor σ" |
| 181 | T₁ swirl trap removed at low swirl | P3 | Restored; the nearer-than-the-answer rule decides |
| 182 | Annulus W₂/W₁ down to 0.59; "DF is the better guide" oversold; σ predicts verdicts; DF never catches what de Haller misses; ψ band 0.3–0.45 quoted against draws to 0.48; angles exams mostly fail | P4 | W₂/W₁ ≥ 0.65; "DF predicts the loss better, but designers check both, and a ratio this low would worry them"; failing annulus sections explained (too few blades for the loading); stage σ drawn over its full range whatever the verdict; 8 % of stage sections pass de Haller and fail DF, with their own sense line; band quoted as 0.3 to 0.5; angles exams 62 % pass both rows |
| 183 | Explain again pushed the focused control off screen at 640×400; tool row under the bar on steps 5 and 13 at 1280×800 | P1 P5 | Whenever the bar grows, the focused control stays on screen (short windows) and the answer's tool row stays above the bar (sticky bar) |
| 184 | Design: disabled options take focus; end card off screen; focus stays on a crossed-out option; options crowded on a phone | P2 P5 | Unchosen options leave the tab order; focus goes to the end card's link (scrolled into view); gap between options |
| 185 | Wording | P7 | P/ṁ hint rewritten; step 11 "are what put the 40.5 megawatts into the air"; "That was a clean answer"; unit page "does not add to the count"; one "Not counted as wrong" phrase |

Not changed: annulus failures still sit at σ 0.9–1.1 (a failing mid-span section needs low solidity for its loading; the sense line now says so); review "Practise now" link for a faded depth skill opens core practice (P6); formulas seen before can return in review (P6); review says "Right." twice (P5); Watch step 3 Captions row half cut at 640×400; six problems before the first dot in skill 1 (P1); long "Yes." text in the design task (P2); label units on Watch pictures; thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 11

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000): annulus DF fails 24 %, W₂/W₁ ≥ 0.65; stage DF fails 33 %, 8 % pass de Haller and fail DF; angles exams pass both rows 62 %; calculator reads "π × 1.68 × 4,720 ÷ 60" = 415.2 with the givens, still asks about "1,149^3.5".
- Browser: 640×400 Explain again on steps 8 and 12 keeps the focused control and Next at 390; 1280×800 steps 5 and 13 tool row ends at 586 above the bar at 654; an owed turbine method comes back as "New method: guided first"; no console errors.

## Round 11 scores (after batch 11)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 7 | 7 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 8 |
| P3 undergraduate | 8 | 7 | 7 | 7 | 6 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 8 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 7 | 8 |

No batch-11 fix failed outright. Partly: #173 (an owed method came back labelled "New method" and its clean answer was called its "first appearance"; methods that fade in review were not owed), #175 (a trailing zero, 220.0 for 220.998, passed on tolerance), #176 (the count message still said "first-try answers"), #181 (the exam's T₁ swirl trap was still off below 60 m/s), #182 (5.6 % de Haller misses, all marginal; 1 % of annulus draws broke the limits after `tries` ran out), #184 (the option gap did not apply; a crossed-out option kept focus).

## Batch 12 (round-11 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 186 | An owed method returns as "New method" and its clean answer is called its "first appearance" | P1 P6 P7 | Own badge "Method to repeat: guided"; clean: "this method is done, and it no longer stops the skill being mastered"; not clean: it comes back again. Owed is cleared only by a clean answer |
| 187 | A method that fades in review is not needed to master again; relearning starts on an easy item | P6 | On fade the method leaves the clean list and is owed; the first relearning problem is that method |
| 188 | The per-type rule is learned only after "this one does not finish the skill" | P1 | "N types of problem still to do" beside the dots |
| 189 | 220.0 for 220.998 passes; "rounds to 16" for 3 figures | P3 | A longer answer that is the 3-figure cut-off with zeros added is called cut off; the message keeps its figures (16.0) |
| 190 | Feedback for step 2 or 3 lands in step 1's row when Check is pressed (phone) | P2 | The message goes to the form whose Check was pressed, and that box is described by it |
| 191 | Crossed-out options keep focus and stay in the tab order (design task, Watch step 13, verdicts); option gap did not apply; end card link at the bottom edge; ‹ on step 2 drops focus to the page | P1 P2 P5 | Crossed-out options leave the tab order and focus moves to a live one; `.choices.judge` is a grid with a gap; the end card is centred; focus moves to Next when ‹ is disabled |
| 192 | Exam: T₁ swirl mistake passes at low swirl; `tries` returned draws that broke the limits; angles stages failing both rows at η 0.92; de Haller misses rare; ψ below 0.3 called "in range"; DF form R and φ outside the quoted ranges | P3 P4 | Annulus inlet swirl 70–100 m/s so the trap always shows; `tries` draws up to 3,000 times; a stage failing a row has η ≤ 0.88 and a sense line on what a designer would do; 13 % of stage DF tips pass de Haller and fail DF (W₂/W₁ 0.73–0.75: clearer cases do not exist within Δh₀ ≤ 70 kJ/kg and σ ≥ 1); ψ below 0.3 says so; DF form keeps φ 0.4–0.75, R ≥ 0.45; the annulus sense line names de Haller when it fails too |
| 193 | Wording | P3 P6 P7 | "Right on the second try, so the count stays at …"; "Your near answer was not counted as wrong"; "Type the number, not the calculation … Not counted as wrong"; "round the last digit you keep upwards"; unknown symbol names the whole name (Wθ); "substitute"; "loses its swirl"; "from … at the inlet to … at the exit"; "bypass air"; "8.1°"; review no longer promises a fresh problem; Near messages name only "this step" or "the calculation"; Watch step 5 names a missing inlet term |

Not changed: most annulus sections sit at W₂/W₁ 0.65–0.70 (P4 wants mostly 0.70–0.78; raising the floor makes most draws infeasible with this stage's loading, so it needs a redesign of the annulus draw); solidity ≥ 1.2 still never fails at mid-span (P4); formulas can be mastered on remembered items (P6); angles exams pass both rows 65 % (62 % before; the η rule removes failing draws, so fewer passes are forced); Watch step 2 Next partly below a 400 px window on arrival (P5); Captions row at 640×400; a named trap for leaving out the inlet swirl in ΔVθ (P2); thousands commas versus thin spaces and Cx/V notation (owner decisions).

### Checks after batch 12

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000): annulus DF fails 34 %, W₂/W₁ ≥ 0.65 in all, no `tries` run-outs; angles exams pass both rows 65 %, no failing stage above η 0.885; stage DF fails 34 %, 13 % pass de Haller and fail DF.
- Browser: an owed method shows "Method to repeat: guided" with "3 types of problem still to do"; a wrong step 2 answer checked with the Check button puts its message in step 2's row; Watch step 13 wrong pick: the option leaves the tab order and focus moves to "falls"; ‹ from step 2 leaves focus on Next; no console errors.

## Round 12 scores (after batch 12)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 7 | 7 | 6 | 6 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 9 |
| P3 undergraduate | 8 | 9 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 7 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 9 |
| P6 maths teacher | 7 | 8 | 7 | 7 | 6 |
| P7 non-native reader | 7 | 8 | 7 | 7 | 7 |

Did not work: the unknown-symbol part of #193 (Wθ₁ reported as "Wt1", bare Wθ as "θ"). Partly: #186 (the clean "Method to repeat" note said the method was done, but it still had to be done on your own), #188 (the "types still to do" count grew as new types appeared and did not update after an answer), #189 (51.0 for 51.64 was not called cut off; 220.0 showed "221.0 rounds to 221"), #190 (verdict feedback still went to an earlier row), #192 (ψ < 0.295 could not fire; 0.5 % of stage DF draws broke the limits; annulus stators overloaded in 80 % of draws).

## Batch 13 (round-12 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 194 | One rule for a type of problem: a clean owed answer said "done" but was not; a type missed on your own after being clean stayed clean | P1 P6 | Any answer that is not clean makes the type owed and takes it out of the clean list; a clean answer on a new type at its first (guided) appearance completes it; a clean guided answer on an owed type says it comes once more on your own. The relearning problem after a fade carries the "Method to repeat" badge and its own clean note |
| 195 | "N types still to do" grows while you succeed, does not update after an answer, stays after mastery | P1 P7 | "Types of problem done: X of Y" from the first problem, Y = every type the skill has (fixed); updated after every answer, hidden once mastered. Mastery needs every type done clean once (unit page text says so) |
| 196 | Marking: 51.0 / 51.00 for 51.64 not called cut off; "221.0 rounds to 221"; √ and sqrt() get "Type a number first"; a step trap names an upstream mistake the learner did not make; no named trap for exit swirl alone | P1 P2 P3 | Cut off at any 2+ figures with zeros after is called cut off; the message shows the dropped digit ("220.9…, which rounds to 221"); √, sqrt, d², "(d" go to "Type the number, not the calculation"; in a guided chain a trap whose message belongs to an earlier, already-right box is not used; Euler "Change in swirl" gets the exit-swirl-alone trap |
| 197 | Feedback placement and layout: verdict feedback in step 1's row; design "Yes." scrolled off the top at 640×400; locked step box looks usable; design answer row wraps on a phone; current skill marker looks like a focus ring; "All mastered · practise again" leads nowhere | P2 P3 P5 P6 | Verdict messages go under the verdicts; the design feedback and end card are scrolled into view together, top first; locked boxes dashed on a tile background; on a phone the label sits above the box, unit and Check; the current skill is filled; the all-mastered card lists the skills to practise again (and the review steps now include 60 days) |
| 198 | Exam and stage physics: annulus stators overloaded in 80 % (α₂ up to 60°) and never mentioned; failing annulus sections at η 0.92; ψ line unreachable, 0.299 "in range"; 0.5 % of stage DF draws break limits; trailing zeros dropped in sense lines | P3 P4 | Passing annulus sections: Cx 140–190, stator V₃/V₂ ≥ 0.70, α₂ ≤ 52°; failing ones are overloaded stages at η ≤ 0.88 and the sense line names the stator and what a designer would change; the ψ test uses the shown value (< 0.3); the stage DF draw retries until every quoted limit holds; sense lines quote ratios and angles with zeros kept (0.740, 12.0°) |
| 199 | Formula box: "Unknown: Wt1", "Unknown symbol θ" for Wθ; 60U/πD marked wrong with no word on brackets; "both sides" advice on a substitution problem; "Plain letters work too" repeats the list | P7 P6 | Unknown symbols named as typed (Wθ₁, Wθ, Cx); a formula that is right once the denominator is bracketed gets "Put the bottom of the fraction in brackets"; substitution problems get substitution advice; the plain-letters line only when the names differ |
| 200 | Wording | P1 P6 P7 | "on the first try" everywhere; one count shown once ("●○○ 0 of 3", read once by screen readers); no "Right." twice on a second try; "add 1 to the last digit you keep"; "replace each symbol with what it equals, then simplify"; formula skills say "first line given", not "guided"; Watch steps 9 and 11 narration rewritten ("At the inlet the blade overtakes the air by the full blade speed…"; "from W₁, …, to W₂, …") |

Not changed: focus after a wrong pick still moves to the first live option (P2 saw a ring on touch; the ring is `:focus-visible` only, so it shows for keyboard users, and after two wrong picks of three the last option is the answer either way: owner's call on a "Show why" instead, P5); review end card for a second-try answer has no practise link (the type is re-checked next day instead); in the annulus exam a DF failure still always comes with a de Haller failure: at real solidity (σ ≥ 0.9) a healthy mid-span section cannot fail DF, so the DF-catches-what-de-Haller-misses case stays in the stage-shape form (13 %); the practise time on the unit page (30 to 40 min) is not re-measured for the every-type rule; the owner decisions (thousands separators, Cx/V notation).

### Checks after batch 13

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0 (one simulator speed check failed once while the browser was running, then passed).
- Samples (1,000 annulus): DF fails 32 %, all at η ≤ 0.88 with the stator named; passing sections have V₃/V₂ ≥ 0.70 and α₂ ≤ 52°; no `tries` run-outs. Stage DF form: 0 of 1,000 outside its limits; the ψ "below the usual range" line now appears.
- Browser (1280×800): "Types of problem done: 0 of 4" on the first problem; 51.0, 51.00 and 51 for 51.64 called cut off; 220.0 for 220.998 → "220.9…, which rounds to 221"; sqrt() and √ → "Type the number"; a wrong verdict's message sits under the verdicts and the crossed-out option leaves the tab order; no console errors.

## Round 13 scores (after batch 13)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 7 | 6 | 6 | 8 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 7 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 7 |
| P4 senior engineer | 8 | 9 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 7 | 8 |
| P6 maths teacher | 7 | 6 | 7 | 7 | 7 |
| P7 non-native reader | 8 | 7 | 7 | 8 | 7 |

No batch-13 fix failed outright. Partly: #194 (a clean answer on the first guided problem did not complete its type; stage-1 misses were not owed; relearning could reuse the worked example), #196 (rpm and diameter slips named in a later guided box; 52.0 for 51.64 called "rounded… give 3 figures"), #197 (the filled current skill lost its focus ring; the locked box's dashed edge used a dark-theme token and was invisible; the all-mastered card pointed to a passed design task), #198 (sense lines outside the angles exam still dropped zeros; 4 % of passing annulus stators at V₃/V₂ 0.70–0.72), #200 ("Right" still doubled in the notes and in review; "guided" on formula skills).

## Batch 14 (round-13 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 201 | A clean guided answer counts differently from a clean new-type answer; misses at stage 1 not owed | P1 P2 P6 P7 | A clean stage-1 answer completes its type ("Clean, so this type of problem is done"); any answer not clean from stage 1 on makes the type owed |
| 202 | "Right" said twice (clean notes, "does not finish", review second try); "guided" on formula skills; review page says 30 days and "guided practice" | P1 P2 P6 P7 | Notes no longer start with "Right…"; review: "On the second try: still mastered…"; formula skills say "first line given"; review page: 1, 3, 10, 30 and 60 days, "practice with help"; gate text states the every-type rule; the dots are labelled "Clean on your own:" |
| 203 | The proof problem for a type can be the worked example or its "Your turn" problem | P6 P7 | Both are stored; owed, steered and review re-check problems prefer any other problem of that type, then one not seen lately (and not the easy one on your own) |
| 204 | Marking: COMMON rpm/diameter slips named in a guided box that does not use them; 52.0 / 41.0 (a 2-figure rounding padded with a zero) told "give 3 figures"; 54 for 54.04 and 28 for 27.996 accepted silently; worked solution shows "28"; "(341.4)" called a calculation; ×10 slips get a generic message; bracket hint gives the answer away, costs the clean answer, and misses 60*U/pi*D | P1 P2 P3 P6 P7 | In a guided chain the rpm and diameter slips apply only to a step whose working uses them; "52.0 is the answer rounded to 2 figures with a zero added. To 3 significant figures it is 51.6"; fewer than 3 figures always gets "Close: give at least 3 significant figures (here 28.0)"; step values keep zeros; a bracketed lone number is a number; "10 times too big/small: check the decimal point"; the bracket hint is "Put the whole bottom of the fraction in brackets… Not counted as wrong", for juxtaposed and × forms |
| 205 | Layout: the whole-problem note sits under step 2; the current skill has no focus ring; the locked box's dashed edge is invisible; the all-mastered card points to a passed design task; the design feedback repeats the prediction | P1 P2 P5 | The final note goes beside Next; the current skill gets a 3 px outline when focused; the locked edge uses the card's ink token and says "after the box above"; the all-mastered card points to exam depth once the design task is passed; the "Yes." text explains why instead of repeating the prediction |
| 206 | Sense lines drop zeros (ψ 0.32, R 0.6, σ 0.9 vs 1.05, Δh₀ 33); passing annulus stators at 0.70–0.72; low Cx gives the annulus verdict away; passing angles stages at α₂ up to 59°; m1.tri turning 9.41° | P3 P4 | Every sense line quotes figures with zeros kept (σ as in the question); passing annulus stators ≥ 0.72; annulus Cx 120–190 for passing, 135–185 for failing sections; passing angles stages keep α₂ ≤ 52°; turning to 0.1° |
| 207 | Plain-letter alias V2 reads as the absolute speed V₂ | P7 | The help line shows Vt1, Vt2 (accepted, as are Vθ₁ and V1) |

Not changed: focus after a wrong pick (owner's call, logged in batch 13); the verdict hint does not quote the learner's own ratio; "(hence its modest efficiency)" kept; the unit time estimate is not re-measured; in the annulus exam a DF failure still comes with a de Haller failure (see batch 13); the owner decisions (thousands separators, Cx/V notation).

### Checks after batch 14

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus DF fails 31 %, passing stators all ≥ 0.72, no `tries` run-outs; angles pass 64 %, no passing α₂ above 52°. Sense lines across all skills: no "e+3" or padded integers.
- Browser (1280×800): a clean first guided problem → "Clean, so this type of problem is done" and "Types of problem done: 1 of 4"; the final note sits beside Next; 360 for 357.6 → "the answer rounded to 2 figures. To 3 significant figures it is 358"; the locked box reads "after the box above"; no console errors.

## Round 14 (after batch 14)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 6 | 7 | 8 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 8 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 9 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 8 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

No batch-14 fix failed outright. Partly: #202 ("guided" and a second "Right" left in some notes), #204 (problem-level slips still offered in the last guided step; ÷ not read by the bracket hint; the radius/diameter slip lost on blade-speed steps), #205 (locked-box placeholder cut off and faint; the all-mastered link went stale in an open page), #206 (the annulus verdict still readable from efficiency and axial speed).

## Batch 15 (round-14 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 208 | A missed type loops: guided, guided, on your own, guided, on your own (5 turbines in 11 problems) | P1 P6 | One rule: a clean answer of a type completes it, guided or on your own. A type already met that becomes owed comes back on your own ("Type to repeat"), not guided. A second try on a type already done keeps it done. Notes say "every type of problem is now done: N more clean answers master the skill" |
| 209 | The "Close" note gives the 3-figure value, which then counts as clean; "(here …)" shown only sometimes | P1 P3 | No close note states the answer: fewer than 3 figures, padded roundings, cut-offs and decimal-place notes say what to fix, not the value. One message for fewer than 3 figures on both paths. e notation ("2.17e2") gets "type it as an ordinary number", not counted as wrong |
| 210 | Problem-level rpm/diameter slips fire in the last guided step; the radius/diameter slip lost on "2π × 0.29 m" steps | P3 P7 | Slips and traps that name rpm or a diameter/radius are offered only in a step whose label or working uses them (rpm, ÷ 60, π, r, D) |
| 211 | Proof problems: the variant just missed, or the easy item, can complete a type; stage-1 "first line given" can be the easy item | P6 | Missed variants are remembered and kept out of proofs, owed and review problems; the easy item is never a stage-1, owed or steered proof |
| 212 | Formula input: ÷ and × not read by the bracket hint; U−Vt1/Cx gets no hint; U1Vt1 rejected as "Vt1"; Wθ₁ with ω shown as "tan β₁" | P2 P7 | Bracket hint reads ÷ and ×, and also catches the top of a fraction (and both); Vt1 is read after a digit (U1Vt1); Wθ₁, tan β and tan α names not in the problem are reported as typed before ω can take the W |
| 213 | Locked box: placeholder cut off at 390 px and 3.9:1; screen readers not told why it is locked | P2 P5 | Placeholder "after step 1" at ink-2; the box's name says ", opens after step 1" until it opens |
| 214 | Page: all-mastered link stale while open; focus on body after "Back to Practise"/"Next" links; "Design task passed" not announced; two focus-ring styles in Jump to skill | P2 P5 | Link follows the design task live; a link to a part focuses its first live control; the end line is a status region; one ink outline for every skill button |
| 215 | Wording: "guided" and "Fresh numbers and different machines" on formula skills; "Right on a later try" after "Right."; "Clean. Back to problems on your own" before any; "Hint 1 of 2" after the end; whole numbers padded (107.0, 99.00, 610.0); review prints the last line twice; double space | P1 P3 P6 P7 | Formula wording throughout (practise intro, review lede, intro notes); "On a later try, so not clean yet"; "Now on to problems on your own"; hint button hidden at the end; exact whole numbers shown whole; duplicate line and space removed |
| 216 | Exam: efficiency gives the annulus verdict away; angles efficiency tell; reaction above 0.75; annulus R quoted to 2 figures after the box asked for 3; stator check not shown | P3 P4 | Failing annulus sections allowed at η up to 0.90 (was 0.88), inlet swirl 50–100 m/s; angles overloaded stages at η up to 0.90, reaction ≤ 0.75 in both forms, angles pass share 55 %; R to 3 figures; the stator sentence shows V₃/V₂ = √(Cx² + Vθ₁²) ÷ √(Cx² + Vθ₂²) |

Not changed: pressure ratio, solidity and axial speed still predict the annulus verdict for most draws (P4). At mid-span solidity 0.9–1.6 a rotor only fails DF ≈ 0.6 when it is heavily loaded, and a healthy stator then caps the loading; a sampler with every section's stator healthy found no failing draw at limits 0.55–0.6. Making the verdict independent of the givens needs a design decision (a varied DF limit or a lower solidity range), so it is logged for the owner. The "Right." before a near-answer note and the design note is kept (one per message).

### Checks after batch 15

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 35 %, efficiency no longer separates pass from fail; angles pass 55 %, R ≤ 0.75; no passing stator below 0.72 or α₂ above 52°; no `tries` run-outs.
- Formula: U1Vt1 and ω(r₂Vθ₂ − r₁Vθ₁) accepted; Wθ₁ with ω → "Unknown symbol “Wθ₁”"; 60U÷π×D → bottom-bracket hint; U − Vθ₁/Cx → top-bracket hint.
- Browser (1280×800): 60 for 59.66 → no value given; 5.97e1 → ordinary-number note; locked box "after step 1"; r-for-D on a tip-speed step named; 60× and 2× in the last step get no rpm/diameter slip; missed type came back guided once, a clean answer completed it, counter 4 of 4. No console errors.

## Round 15 (after batch 15)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 8 | 9 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 7 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 7 | 8 |
| P6 maths teacher | 8 | 6 | 6 | 7 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

No batch-15 fix failed outright. The loop is gone: skill 1 mastered in 10 problems with two slips (P1). Partly: #209 (two wordings for fewer than 3 figures), #210 (radius forms had no problem-level slips; last-step traps named boxes already right), #211 (worked example and "Your turn" could still prove a type), #212 (bracket traps took precedence over the bracket hint; ωWθ₁ and W₁ misread), #214 ("See your progress" and a passed Do part left focus wrong), #216 (η 0.91+ always passes; "modest efficiency" at η 0.90).

## Batch 16 (round-15 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 217 | Missing brackets forgiven on some formula items, counted wrong on others (items whose traps are the bracket slips) | P2 | The bracket hint comes before a trap that is itself a bracket slip ("Brackets…", "only one term"); the top-of-fraction check also tries the last division (U − Δh₀/U/Cx) |
| 218 | Symbols: ωWθ₁ named "tan β₁"/"t1r1"; W₁ read as ω × 1 and marked wrong; typed V2 named "Vθ₂"; no π key; "Use U D."; √ missing from the allowed list | P2 P7 | Wθ₁, W₁, tan β and tan α names not in the problem are caught even after ω; a capital W with a digit is never ω; V2 is reported as V₂; a π key; "Use U and D, with π (or pi) and numbers"; √ and π in the allowed list |
| 219 | Radius forms (axial, turbine) name no πr or ×60 slip on your own and in review; last guided step names traps for boxes already marked right | P3 | Half-value and ×60 traps at problem level on both radius forms; in a guided chain the last box offers only its own traps (the boxes above are right) |
| 220 | Close notes can be chained to a clean answer; two wordings for fewer than 3 figures; double colon | P1 P2 P3 | A second close note on one problem means the answer is not clean (said at the time, and "after two close notes" in the note); "160 has only 2 significant figures (the zero only fills the place)"; one sentence per note |
| 221 | Ladder: worked example and "Your turn" can prove a type; a clean "Your turn" on a formula skill did not count; "Now on to problems on your own" before a new guided type; the counter drops with no word; one-type skills told about other types; the "until" note reads like a loop | P1 P3 P6 | Stage-1 proofs avoid the worked example, "Your turn" and missed items; a clean formula "Your turn" (first line given) completes its type; notes say "Next: problems on your own; a type you have not met yet comes … once first", "no longer done: it comes back on your own", "comes back guided: answer it clean to finish this type"; one-type skills get a short note |
| 222 | derive2 has 2 solve and 3 alg items, so proofs repeat formulas | P6 | 4 new items: Vθ₁ from R, tan β₂ from ψ and φ, R from φ, tan α₁ and tan β₂, Vθ₂/U from R and ψ |
| 223 | Labels: "Method" vs "type"; "Type to repeat" read as the verb; long "master" sentence; "Worked" heading; Show worked solution and "Give 3 significant figures" left after the end; the worked solution repeats steps already on screen; review repeats the last formula line | P1 P5 P7 | "New type of problem" / "Problem type to repeat"; "After N more clean answers on your own, the skill is mastered"; "Worked solution"; both hidden at the end; a finished chain shows only the sense check; a formula's final line is not repeated when the last working line says it |
| 224 | Page: Do end note stale after the last skill is mastered; "See your progress" and a passed Do part focus the wrong place; Next read with no context; Page keys move the slider 140 rpm | P2 P5 | The Do end line is rebuilt on progress changes; #gate takes focus; a finished part focuses its way on first; Next is described by the verdict; PageUp/PageDown move 10 steps (100 rpm) |
| 225 | Exam: annulus verdict still readable from PR and σ; "modest efficiency" at η 0.90; η ≥ 0.91 always passes; σ printed "1." / "0.9"; annulus R median 0.44; pressure-ratio sense line has no subject | P3 P4 | New key step "Smallest solidity for DF = 0.6", σ_min = ΔVθ ÷ (2W₁(W₂/W₁ − 0.4)), so the verdict comes from two worked numbers; failing draws at any η; "modest efficiency" removed; σ printed with zeros (1.00, 0.90) and the fail sense names σ against σ_min; inlet swirl 40–90 m/s; "makes a pressure ratio of about …" |

Not changed: one focus-ring style for the whole page (the violet ring on page buttons is the kit's; Jump to skill keeps the ink outline that shows on the orange pill); the uneven first lines of solve items (P6, content tuning for a later pass); DF-only failing draws at σ 0.7–0.85 (P4's option b: below the mid-span solidity range the course quotes; the σ_min step is option a). The annulus pressure ratio still predicts most verdicts (physics at σ ≥ 0.9; owner's call, logged in batch 15).

### Checks after batch 16

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 35 %, efficiency no longer separates; R median 0.47 (p5 0.41, p95 0.61); angles pass 57 %; no passing stator below 0.72 or α₂ above 52°; 4 `tries` run-outs in 3,000.
- Formula: ωWθ₁ → "Wθ₁"; ω(r₂Vθ₂ − r₁W₁) → "W₁"; U*V2 → "V₂"; U1Vt1, W(r2V2−r1V1) accepted; U−Δh₀/U/Cx and dh + U1Vt1/U2 → top-bracket hint.
- Browser (1280×800): a finished chain shows only the sense check; "Give 3 significant figures" hidden; Next described by its verdict; help line "Use ω, r₁, r₂, Vθ₁ and Vθ₂, with π (or pi) and numbers"; π key present. No console errors.

## Round 16 (after batch 16)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 6 | 7 | 7 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 8 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 7 | 8 |
| P6 maths teacher | 8 | 8 | 7 | 8 | 9 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 8 |

No batch-16 fix failed outright. P4 now accepts the annulus pressure-ratio tell as physics, since σ_min must be worked out. Partly: #220 (the verdict after two close notes blamed "a later try"; exam "Mark my answers" did not count close notes; two wordings remained), #222 (solve pool still too small after a miss), #225 (σ in the givens printed 0.95; σ_min traps could not fire; "modest efficiency" left in the angles form).

## Batch 17 (round-16 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 226 | After two close notes the verdict says "not counted as wrong" and blames "a later try"; exam "Mark my answers" lets close notes be chained | P1 P3 | Verdict "After two close notes this does not count as clean"; notes name that reason; "Mark my answers" counts close notes the same way |
| 227 | Fewer-than-3-figures wordings: two templates; "the zero" for two zeros; "140.0 has only 2 significant figures" false | P1 P3 P7 | "N gives only k significant figures. Give at least 3…" and "N is the answer rounded to k significant figures, with zeros added" / "the zeros only hold the place" |
| 228 | Formula input: a missing bracket under √ marked wrong; unmatched ")" after √ unexplained; the bracket hint always quotes "a − b/c"; V2 named "Vθ₂" when the answer also has Vθ; V2 silently read as Vθ₂ | P2 P7 | Free hint "Put everything under the root in brackets: √( … )"; "√ covers only what comes right after it"; the hint quotes the learner's sign; V2 named V₂ by its own token; an accepted V2 adds "V₂ was read as Vθ₂ … Vt2 is clearer" |
| 229 | σ_min box names no carried slip (λ, W₂ below); its negative trap never fires; radius forms miss "dropped 2π" and "N as rad/s"; the diameter fan form misses the half value | P3 P5 | σ_min traps for λ left out, W₂ for W₁, and (W₂/W₁ − 0.6); problem-level traps for Δh₀/2π and N read as rad/s on axial and turbine; half value on the fan form |
| 230 | Exam: σ printed 0.95 in the givens; passing sections over-bladed (σ − σ_min median 0.74); pass sense never compares σ with σ_min; inlet swirl really 58–90; R note blames swirl only; "modest efficiency" left in the angles form | P3 P4 | Givens can carry the printed form (σ = 0.950); passing σ within about 0.5 of σ_min (σ no longer predicts the verdict on its own); "inside the usual limit (σ = …, above the … needed)"; inlet swirl 55–90; "because of the inlet swirl and the heavy loading: R = 1 − Vθ₁/U − ΔVθ/(2U)"; clause removed |
| 231 | derive2 solve pool still lets a formula repeat as proof; a "Your turn" not clean leaves its type unmet, so it is called "New type"; solve first lines repeat the question; "a type you have not met yet" when none is left; trap wording | P6 | 2 more solve items (Vθ₂ from tan β₂; U from R and the swirls); a "Your turn" meets its type either way; a solve item whose first line is in the question shows "First step: …" instead; the clause only when a type is left to meet; "ψ/φ is subtracted from tan β₁" |
| 232 | Keyboard: focus falls to the page after the last hint; "Show how" working not read with its box; "Show worked solution" appears unannounced; the counter drops after a worked solution with no word, and the note repeats itself; hints left on screen at the end; old close note kept under a right step | P5 P7 | Focus moves to the last hint; the shown working joins the box's description; "A worked solution is now available below"; "This type of problem is no longer done" and one note; hints hidden at the end; a right step clears its note |
| 233 | Progress and end: Practise end card points only to exam depth once the unit is mastered; #gate focus ring thin; gate rows have no accessible name; the design task is missing from the gate list; one-type skills say "this type"; step 10 narration never names Wθ₂ | P1 P2 P5 P7 | "Unit mastered: see your progress ›" plus "Exam depth (optional) ›" (also live); a 3 px focus ring on #gate; rows read "N of 3 clean answers on your own"; a "Design task: passed ✓ / not yet" row; "This comes back"; "the relative swirl Wθ₂, which is U minus Vθ₂" (same sentence count) |

Not changed: types-done shown as dots (P1, the counter text stays); turbo served several times running (P3: recent-item rules already apply; the repeated D and N looked like chance, kept under watch); DF-only failing draws at low σ (known, owner's call).

### Checks after batch 17

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 35 %, σ no longer separates pass from fail on its own; R median 0.54; no passing stator below 0.72 or α₂ above 52°; no `tries` run-outs.
- Formula: √(Cx²+(U−Vθ₂)²)÷√Cx²+U² → root hint; (Δh₀ + U₁Vθ₁)/U2*V2 → "V₂"; √(Cx²+(U−V2)²) accepted with the V₂ note.
- Browser (1280×800): 58 → "gives only 2 significant figures"; 58.0 → "rounded to 2 significant figures, with a zero added … second close note"; right → "After two close notes this does not count as clean"; focus lands on the last hint; gate lists the design task. No console errors.

## Round 17 (after batch 17)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 8 | 9 |
| P2 phone, 16 | 8 | 7 | 7 | 7 | 7 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 9 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 7 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 7 | 8 |

No batch-17 fix failed outright. Partly:
- #226: the two-close reason was said twice on guided new types.
- #228: `sqrt` without brackets was not covered; a missing or extra ")" with √ got the √ advice; the sign came from the wrong place.
- #229: the swirl-for-ΔVθ slip had no trap; the λ trap sat close to rounding.
- #230: the R note said "heavy loading" when the loading was light.
- #231: derive2 :15 repeated a formula shown elsewhere, and :16 nearly repeated :11.
- #232: the last hint got a thin default ring.

P4's data on DF-only failures: every annulus fail also fails de Haller (rotor 0.650–0.678), and 99 % of fails have R < 0.5. This is for the owner's decision on DF-only fails.

## Batch 18 (round-17 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 234 | Not-clean reasons: the two-close reason was said twice; "Right." gave no reason after a hint or a later try; the second close note mixed "not counted as wrong" and "will not count as clean"; clean-answer notes appeared in the numeric worked example; a "Your turn" right on a later try gave no word; "This comes back" was vague | P1 P6 P7 | Verdict "Right, with a hint." / "Right, on a later try." / "After two close notes…", and the note does not repeat it; second close note: "Type a corrected value to go on; after two close notes this answer will not count as clean"; the worked example says nothing about clean; a Your turn says "You have met this type of problem; it needs one clean answer later"; "A problem like this comes back" |
| 235 | Formula input: `sqrt` without brackets counted as wrong; a missing or extra ")" got the √ advice; the bracket hint quoted the first sign, not the one before the fraction; missing ω brackets counted as wrong while other bracket slips were free; the V note repeated on every answer and named only V₂, with an idiom | P2 P7 | `sqrt` gets the same free root hint as √; bracket counts are named ("A ( is never closed…", "There is one ) more than (…"); the sign just before the fraction is quoted; every "Brackets:" trap is a free nudge; the V note comes once a page, names every bare V and says "next time type Vt2 (or Vθ2)" |
| 236 | Exam: the U row did not name a dropped π or rpm read as rad/s; the σ_min box missed "Vθ₂ used for ΔVθ"; the λ trap was close to rounding; the R note blamed heavy loading at ψ 0.31; the Δh₀ line was not substituted; the pressure ratio was printed "1.2"; the success line said "numbers and verdicts" for one verdict; α₁ was up to 47° on the angles form | P3 P4 | U-row traps for π and rad/s; σ_min trap for Vθ₂/(2W₁(W₂/W₁ − 0.4)); the λ note only when more than 2 tolerances away; "because of the inlet swirl" plus "and the heavy loading" only when ψ > 0.4, with the two terms in numbers; Δh₀ line with cp and T₀₁; ratio printed 1.200; "number and verdict"; angles form α₁ ≤ 40° |
| 237 | Guided and worked-example last boxes ignored the problem's named slips | P3 | The last step checks the problem's slips at every stage |
| 238 | Keyboard and screen reader: thin ring on the focused last hint; "Worked solution below.Read the worked solution." ran together and repeated itself; no reason given when a type is undone by a worked solution; the availability sentence dropped after the second wrong try; "Check each step" on a single box; the progress section had no heading or types count | P5 | Same 3 px ring on anything focused from code; one sentence with a space; "Because you used the worked solution, this type of problem is no longer done"; "A worked solution is available below" on every later wrong try (also in Mark my answers); "Check your working" on a single box; an h3 "Your progress" and "· N of M types" in each row |
| 239 | derive2: :15 (Vθ₂ = U − Cx tan β₂) is shown in other items, so it is recall; :16 repeated :11's steps; the "First step" left one move; no method line on a stage-1 item of a new method; the counter dropped at stage 1 with no word | P2 P6 | :15 is an easy item (worked or Your turn only), and its last line names the operation; :16 is now U from R, ψ and Vθ₁ (three real steps); a first line that only repeats the question gives the method line instead; the method line also shows at stage 1 when the method differs from the worked example's; "This type of problem is no longer done: it needs a clean answer again" |
| 240 | Watch step 12 spoke the first speed without its unit | P7 | "from W₁, … metres per second, to W₂, … metres per second" (same sentence) |

Not changed:
- DF-only failing draws (owner's call; P4's data above).
- The derive formula repeating with one item between (P2). The recency rules already apply; this needs a reproduction.
- The annulus swirl skew (P4: realistic, no fix needed).
- "U minus" being read as "you minus" by some voices.

### Checks after batch 18

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 36 %; no `tries` run-outs.
- Formula: `sqrt(Cx^2+(U-Vt2)^2)/sqrt Cx^2+U^2` gets the free root hint. A missing ")" gets "A ( is never closed". V1 and V2 together get one note naming both.
- Browser (1280×800):
  - Worked example: two close notes and then right reads "Right." with no clean clause.
  - Guided with a hint: "Right, with a hint." then "Not clean yet (the line above says why)".
  - The gate has the heading "Your progress" and rows such as "guided · ○○○ · 0 of 4 types".
  - No console errors.

## Round 18 (after batch 18)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 8 | 8 |
| P2 phone, 16 | 8 | 6 | 6 | 6 | 7 |
| P3 undergraduate | 8 | 8 | 7 | 7 | 7 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 7 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 8 | 7 |

No batch-18 fix failed outright except #237, which did not work. Partly:
- #234: on your own, the note still repeated the verdict's reason, and the second close note read as a warning.
- #235: a missing bracket inside a formula still counted as wrong; the V note was used up by the first V; the root hint mixed "sqrt" and "√"; "never closed" named √ when √ was not the cause.
- #236: the stage on your own did not name U slips, and the pressure ratio was still "1.25" in the givens and ΔT₀.
- #237 (did not work): the fan half value was filtered at the last box, and the last box could name a twin slip.
- #238: the progress heading sat under section 5, "each step" remained on Mark my answers, and the worked solution had no heading.
- #239: "first line given" showed with no first line, an easy item completed a type, and a hint repeated the given line.

P2 reproduced the repeats: in extra practice, derive:3 and :5 were each served twice running.

P4's data: angles form both pass 56 %, both fail 33 %, rotor only 10 %, stator only 0.8 %; every annulus DF fail also fails de Haller.

## Batch 19 (round-18 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 241 | On your own the note repeated the verdict's reason; the second close note read as a future warning; a hint undid a done type while a second try kept it; two wordings for "no longer done" | P1 P7 | The note starts "The count stays at …"; "This is the second close note, so this answer will not count as clean. Type a corrected value to go on."; one hint or one wrong try keeps a done type (one of them, not both); one wording: "This type of problem is no longer done: it comes back, so you can show it clean." |
| 242 | Extra practice served a formula twice running (pickKind's fallback ignored recency) | P2 | The fallback takes a problem not seen recently before any recent one |
| 243 | Formula input: a missing bracket inside (U − Vθ₂^2, 2U*Vθ₂ − Vθ₁, 2*1 − R − …) counted as wrong; the V note was used up by the first V; "sqrt" and "√" mixed in one hint; "never closed" named √ when √'s own bracket was closed | P2 P7 | A search for one pair of brackets that makes the answer right gives a free "A bracket is missing: put U-Vt2 in brackets"; the V note comes once a page for each V; the hint uses the word typed; √ is named only when its own bracket is the open one |
| 244 | Exam: on your own a U slip got only "Check each step"; the last box named a twin slip ("dropped the inlet swirl") when λ was named above; the fan half value was filtered out at the last box; the pressure ratio was printed 1.25 in the givens and ΔT₀; R-note terms did not add up and ψ was not shown; solution lines missing "Vθ₂ =", "DF =" and units | P3 P4 | β₁ box names π left out and N as rad/s ("Check U first"); a slip named above also hides any slip with the same value; the problem's slips reach the last box without the rpm/diameter filter; PR printed with its figures everywhere; terms to 3 decimals and "ψ = Δh₀/U² = …" when heavy; labels and units on every line |
| 245 | Realism: λ 0.95–0.98 is high for a repeating IP stage; relative inlet Mach up to 0.94; inlet static pressure down to 37 kPa | P4 | λ 0.88–0.95; relative inlet Mach at most 0.85; p₁ at least 0.6 of the top value |
| 246 | Ladder: the easy :15 completed the solve type; derive :3 and derive2 :10 are one-move recalls of shown lines; "first line given" with no first line; a hint repeated the given first line; the method line printed twice on the Your turn; :16 missed the 1/U and dropped-loading slips | P2 P4 P6 | An easy item's clean answer meets its type but does not complete it; :3 and :10 are easy; the label says "method shown" when the first line only repeats the question (any method); hints that repeat the given line are not offered; no method line at stage 0; :16 traps for 1/U, V1/(1 − R) and R for 1 − R |
| 247 | Keyboard: "Your progress" sat under section 5 and below the glossary; "each step" on Mark my answers; the worked solution had no heading; the hint ring covered the list number; one-type rows had no types count | P1 P5 | The progress section is a `section` with an h2, above the glossary; "Check your working" when boxes are marked together; the worked solution has an h4 heading and gets focus when asked for; ring offset and padding; "· one type" |
| 248 | The cut-off note was given to 34.5 but 34.4 (farther away) was accepted | P7 | The truncation note only outside the tolerance |

Not changed (owner's calls):
- DF-only failing draws, and about 10 % stator-only failures (P4's data above).
- "U minus" read as "you minus".

### Checks after batch 19

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 32 %; no passing stator below 0.72 or α₂ above 52°; no `tries` run-outs.
- Bracket finder:
  - `sqrt(Cx^2+U-Vt2^2)/…` gives "U-Vt2".
  - `(W1^2-W2^2)/(2U*Vt2-Vt1)` gives "Vt2-Vt1".
  - `2*1-R-phi*ta1` gives "1-R-phi*ta1".
  - All under 10 ms.
- Browser (1280×800), on your own with a wrong try then right: "Right, on a later try." then "The count stays at ○○○ 0 of 3…". The progress section is a `section` with h2 "Your progress", placed before the glossary. No console errors.

## Round 19 (after batch 19)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 7 | 6 |
| P2 phone, 16 | 8 | 6 | 6 | 6 | 9 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 8 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 7 | 8 |
| P7 non-native reader | 8 | 8 | 7 | 7 | 6 |

No batch-19 fix failed outright. Trust fell to 6 for P1 and P7 because of two new bugs:
- an exact 0.24 was called "too few significant figures";
- an emptied hint list showed "Hint 1 of 0", and clicking it still counted as help.

Partly:
- #242: no repeat back to back, but repeats came after one item between, and a cycle formed.
- #243: the never-closed note still said √ after "sqrt".
- #244: the annulus form on your own did not name U slips, and later boxes did not say they followed from the β₁ slip.
- #246: derive2:14's hint still repeated the given line, and derive:1 was a one-move recall that was not marked easy.
- #247: the hint ring still cut into text, and the h2 looked like body text.

## Batch 20 (round-19 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 249 | An exact answer (0.24 = 0.3 × 0.8, stored 0.24000000000000005) was called "too few significant figures"; the padded-rounding note fired inside the tolerance (56.0 for 56.07); typing the same value again counted as a second close note; a rounding note hid a named slip (0.7000 for the λ slip) | P1 P3 P7 | The few-figures note only when the value is not exact at the figures typed; padded-rounding note only outside the tolerance; the same note again is not counted twice; named slips are checked before any rounding note |
| 250 | A hint that only repeated the given line was still offered (derive2:14), the filter removed the useful half of derive:9's hint, and "Hint 1 of 0" counted as help | P6 P7 | Hints are compared by formula, sentence by sentence: only a sentence that repeats the given line is dropped; with no hint left the button is hidden |
| 251 | Repeats in extra practice (8,6,8 and a 6,8,0 cycle): `fresh()` gave up after its tries when the recent and missed lists covered every problem, and served whatever came last | P2 | `fresh()` keeps the best fallback: not recent and not easy, then not recent, then a missed one, never the last draw by chance |
| 252 | Wording: hint plus wrong try said only "with a hint"; one-type skills said "A problem like this comes back" where nothing was lost; "so you can show it clean"; "Problem type to repeat: guided"; notes promised a first line under "method shown"; a clean easy Your turn gave no word on the type; free nudges were drawn as errors; "A ( is never closed"; "A bracket is missing"; √ named after "sqrt"; the symbol list after a bracket slip | P1 P2 P6 P7 | "Right, with a hint and on a later try."; no extra sentence for one-type skills; "so you can solve it cleanly once more"; "Same type again: …"; "with help to start" and "had its method shown"; "That one was a quick check, so its type is still open."; neutral style for every "Not counted as wrong" nudge; "One ( is not closed"; "Brackets are missing"; the typed word; the list only for symbol faults |
| 253 | Exam: on your own, a U slip on the annulus form got "Check your working" everywhere; later angles boxes did not say they followed from β₁; "units included" on degree boxes; the stator line had no "V₃/V₂ ="; units on only one term of Vθ₂; η printed 0.9; the R note's ψ did not match ψ/2 | P3 P4 | R box names π left out and N as rad/s ("Check U first"); boxes after a named slip say "This may follow from the mistake above"; no "units included" for degrees; "V₃/V₂ =" label; units on both terms; η to 2 decimals in question and givens; "so ΔVθ/(2U) = ψ/(2λ)" |
| 254 | The stator verdict followed the rotor's (stator-only fails 2 %); T₀₁ 290–330 K is low for an IP stage | P4 | A 6 % share of angles draws with only the stator overloaded: stator-only fails now 8.3 % (both pass 56 %, both fail 29 %, rotor only 7 %); the stage is now "one of the front stages of a core compressor (the air arrives near ambient conditions)" |
| 255 | Keyboard: the hint ring cut through the marker and hint 1; after the worked solution, Next was behind the focus; "Your progress" h2 at body size; one-type rows unclear; derive:1 a one-move recall; the Watch ω bracket slip counted as a try | P5 P6 P7 | Hint ring is the shared focus ring inside its own margin; a second Next after the worked solution; the progress h2 at the section h2 size; "one type: the clean answers are all it needs"; derive:1 easy; Watch marks a "Brackets:" slip as a free nudge |

Not changed:
- Passing annulus sections over-bladed (σ − σ_min up to 0.9). Both quick fixes were tried: a σ floor of 0.7 let σ predict the verdict at 81 %; requiring σ_min ≥ 0.6 on passes moved fails to 55 %. Reverted; owner's call, together with DF-only fails.
- Free bracket nudges still allow a clean answer (P2's design question for the owner).
- The ÷1,000 slip trap on the worked example (P5).

### Checks after batch 20

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (3,000 exams): annulus fails 33 %; verdict mix above; 0–1 `tries` run-outs.
- Hint filter: derive2:14 keeps "Add them: Vθ₁ cancels."; derive:9 keeps "W₂ uses the relative swirl U − Vθ₂."
- Browser (1280×800):
  - The same close value twice gives the same note, counted once.
  - "Show worked solution" focuses the h4, and a Next follows the solution.
  - The progress h2 is 20 px like the section h2s.
  - No console errors.

## Round 20 (after batch 20)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 7 | 8 |
| P2 phone, 16 | 8 | 7 | 6 | 6 | 8 |
| P3 undergraduate | 8 | 8 | 7 | 7 | 7 |
| P4 senior engineer | 8 | 9 | 7 | 7 | 8 |
| P5 keyboard, 640×400 | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 7 | 6 | 7 | 7 | 6 |
| P7 non-native reader | 8 | 8 | 7 | 7 | 6 |

No batch-20 fix failed outright. Trust is 6 for P6 and P7 because of how mastery was counted:
- an easy problem or the worked example's Your turn was served on your own, and counted (P6);
- "Clean, so this type of problem is done" was shown after an easy relearn while the counter stayed (P7).

## Batch 21 (round-20 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 256 | Picker: on your own, `fresh()` fell back to the worked example, its Your turn and easy problems, and the order ran in a fixed cycle; an easy relearn of an owed type said "done" | P2 P6 P7 | `fresh()` scores each draw: never `w0`/`wx` or an easy one on your own or in review, none of the last three, then at random. `pickKind()` skips easy ones. An easy clean answer never adds to the count and says so ("That was a short problem…"), also for an owed type. |
| 257 | Hints: on your own the filter dropped hints about a first line that was not shown; hints that restate the given line in words still cost "clean" | P6 | The filter runs only at stage 1, where the line is shown. Stage-1 hints (`hints1`) for derive:0 and derive2:3, :7, :8, :9 start after the given line. derive2:9's trap text names both Vθ₁ terms. |
| 258 | The same wrong value twice counted as two tries and could undo a finished type; the Watch unclosed bracket said "Not yet. Missing )" with the symbol list | P1 P7 | The same value (or formula) in the same box again says "Same value as before… Not counted again". `LP.bracketNote` gives one bracket wording for Watch and practice, as a free note; the symbol list shows only for an unknown symbol. |
| 259 | Wording: "Same type again" after a different type; "quick check… still open"; "comes with help to start once first"; "correct that step first, then work this box out again"; "guided again" in a formula skill; "units included" on single-value boxes; the 3 s.f. line vs the accepted 2 s.f. value | P1 P5 P7 | "Back to an earlier type: …"; "This was a short problem, so this type still needs one clean answer later"; "a new type comes once with help first"; "correct that box first, then calculate this one again"; "with help to start again"; "Check this step."; the precision line says a close rounded value is accepted. |
| 260 | Exam: a U slip carried on matched σ_min (4.7 %); "near ambient" with Tt₁ to 330 K and Pt₁ down to 0.6 atm; η 0.91–0.92 meant both pass; hub-to-tip up to 0.92 for a front stage; "heavy loading" at ψ = 0.40; the stator-only advice blamed the stage; 15.70 K then 15.7 K | P3 P4 | σ_min traps for both U slips ("Check U first"); Tt₁ 283–303 K and Pt₁ 0.92–1 atm; η 0.86–0.90; blade height D/9 to D/5 (hub-to-tip about 0.67–0.8); the loading note from ψ > 0.45; stator-only says the low reaction from the inlet swirl puts the diffusion on the stator; ΔTt carried with 4 figures, η to 2 decimals. |
| 261 | Access: three focus rings; a free note set `aria-invalid`; "Tip speed UU" read as one word; the section intro small and light | P5 | One shared ring for `[tabindex=-1]` targets, the skill-nav (with a 2 px surface gap) and the progress gate; `aria-invalid` only on a real miss; a hidden ":" after each step label; the intro at body size in `--ink-2`. |
| 262 | Notation (peer continuity scan): T₀₁/T₀₂ and T₀/p₀ used for totals; stage stations used without the note | peer | Glossary: "Stage stations 1, 2, 3" (not the engine stations), "Tt₁, Tt₂, Pt₁" for totals, T₀/p₀ for the free stream, a textbook bridge line with a `continuity-ok: R1` waiver; FPR is Pt out ÷ Pt in. All 48 uses in skills.js moved to ΔTt, Tt₁, Tt₂, Pt₁, Pt₂. |

Not changed:
- Passing annulus sections over-bladed (owner's call, P4 confirms).
- Free bracket nudges still allow a clean answer (owner's call, P2).
- σ for both slip factor and solidity (the glossary already says "two standard meanings; the problem says which").
- derive has 5 non-easy variants on your own (P6 asks for more two-step rearrangements): new items, next batch if wanted.
- The reverse continuity problem on your own without a guided one (P1): one-type skill, by design.

### Checks after batch 21

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (1,500 per form): annulus fails 32 %; angles both pass 52 %, both fail 32 %, rotor only 8 %, stator only 8 %; 0–1 run-outs.
- Browser (1280×800):
  - The same wrong value twice: "Same value as before… Not counted again", no worked-solution offer.
  - derive on your own, 14 draws: 6 8 5 9 4 6 8 9 4 5 8 9 6 4 — no w0/wx/easy, no repeat within 3.
  - `LP.bracketNote` gives the practice wording for Watch input.
  - No console errors.

## Round 21 (after batch 21)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 7 | 7 | 7 | 8 |
| P2 phone, 16 | 8 | 6 | 6 | 6 | 9 |
| P3 undergraduate | 8 | 8 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 9 | 7 | 8 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 7 |
| P6 maths teacher | 8 | 6 | 7 | 7 | 8 |
| P7 non-native reader | 7 | 8 | 7 | 7 | 7 |

Every Trust score is 7 or higher. No batch-21 fix failed outright. Two batch-21 changes caused new findings:
- the precision line promised that a rounded value is accepted, but the page asks for a retype;
- the hidden ":" after step labels showed as "::" in the exam summary.

## Batch 22 (round-21 findings)

| # | Finding | From | Fix |
|---|---|---|---|
| 263 | The precision line contradicted the 2 s.f. reminder; "::" in the exam summary; "correct that step, then work this box out again" still used for a repeated slip; "Correct those" for one box | P1 P3 P5 P7 | "If you give fewer, you get a free reminder, not a miss."; the summary strips the hidden colon; one cascade wording; "Correct that box and mark again" for one box. |
| 264 | "Back to an earlier type" for the type just done; three names for the same help; "short problem" unexplained; "the line above says why"; the stage-0 note promised a first line when the method was shown | P1 P2 P6 P7 | "Same type again: …" when the type was the one just answered; "with its first step shown" everywhere; "This problem had only one step, so it does not finish this type…"; "the verdict above says why"; "its first step is shown (the first line, or the method)". |
| 265 | Same value with more figures (87.1, 87.09), π vs pi and 72.8 vs 72.80 counted as new tries; `aria-invalid` only on guided steps and never cleared; Watch said "units included" and counted a calculation as a try; the Watch question was a live region around its own feedback; the V note repeated | P1 P2 P5 P7 | A repeat is the same named slip, the same parsed number, or the same formula after normalising ("Same mistake as before…"); `say()` sets `aria-invalid` on a real miss and clears it on a free note or a right answer; Watch: "Check your working on the scratch pad." and a free note for a calculation; no live region on `.ask`; the V note once per session. |
| 266 | Skill 3 on your own: only five non-easy formulas, so mastery came from memory; derive:5 and derive2:7 are one step; a missed problem never came back; stage-1 hints still restated the given line (derive2:16 and others); derive2:9's trap gave the answer away | P2 P6 | Four new two-step items (U = Δh₀/(Vθ₂ − Vθ₁), tan α₂ with inlet swirl, ω for a radial wheel, R from U, Vθ₁ and Δh₀); derive:5 and derive2:7 marked easy; a missed problem is served first once it is out of the last three; `hints1` for derive2:2, 11, 12, 13, 14, 16; derive2:9 asks "how many of them are there?". |
| 267 | Exam: η "0.9" in the annulus Δh₀ line; ψ printed as 0.45 in the "heavy loading" note; the stator-only advice did not say the rotor would then fail; "front stages of a core compressor" with ambient inlet does not fit ESN 011; a V₂ slip inside the W₂ tolerance was marked right (1 in 1,500); stale comment | P3 P4 | `eta.toFixed(2)`; ψ to 3 figures; "…but at this work the rotor would then fail instead: only a higher axial speed, less work per stage or another stage relieves both rows"; "The first stage of a turbojet’s compressor, or of a compressor test rig"; the clash check covers every step with traps; comment fixed. |
| 268 | Glossary: two station entries that disagree for a turbine; Δh₀ keeps the 0 that T₀ gave up; the progress rows small and the ring tight | P4 P5 P7 | One "Stage stations 1, 2, 3" entry with compressor and turbine numbering; "Here the 0 means total: Δh₀ is the one place the course keeps it."; progress rows at body size, padding inside the ring. |

Not changed:
- Two different misses after a type is done still undo it (P1, design).
- The rotor fails de Haller in about 40 % of angles stages (P4 asks for about 20 %): owner's call, with the over-bladed annulus passes.
- The reverse continuity problem on your own without a guided one (P1): one-type skill, by design.
- Free bracket nudges still allow a clean answer (owner's call).

### Checks after batch 22

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (1,500 per form): annulus fails 35 %; angles both pass 53 %, both fail 33 %, rotor only 7 %, stator only 7 %; 0 run-outs.
- Browser (1280×800):
  - The same slip typed with more figures: "Same mistake as before… Not counted again", with `aria-invalid` set.
  - derive on your own with derive:12 missed: 12 is served first, then 11 and 6; no worked example or easy one.
  - No console errors.

## Round 22 (after batch 22, final round)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 8 | 7 | 7 | 8 | 8 |
| P2 phone, 16 | 8 | 7 | 6 | 6 | 8 |
| P3 undergraduate | 8 | 9 | 7 | 8 | 8 |
| P4 senior engineer | 8 | 9 | 7 | 8 | 8 |
| P5 keyboard, 640×400 | 8 | 8 | 7 | 8 | 8 |
| P6 maths teacher | 8 | 7 | 7 | 7 | 7 |
| P7 non-native reader | 8 | 9 | 7 | 8 | 8 |

Verdict asked of each tester: "Is the unit finished?"
- P4 and P7: yes, after small fixes.
- P1, P2, P3, P5, P6: nearly, each naming one or two fixes. All of them are in batch 23.

No tester found a physics error.

## Batch 23 (round-22 findings, final)

| # | Finding | From | Fix |
|---|---|---|---|
| 269 | Repeats still counted: an unnamed slip retyped with more figures (160.3, 160.29); 500 then 500.0 as two close notes; a formula in keyboard symbols vs typed letters; the exam marked again unchanged; Watch counted the same wrong number twice and never set `aria-invalid`; Watch took 2 s.f. as right | P1 P5 P7 | A wrong number within 0.5 % of the last one is "Same value as before"; a close note is counted once per value; formulas are compared after `LP.normFormula` and minus mapping, and the repeat note repeats the reason; "Same answers as before. Not counted again" when the exam is marked unchanged; Watch uses the same repeat rule, sets and clears `aria-invalid`, and gives the 2-s.f. free reminder before the tolerance. |
| 270 | Picker: a missed problem still rarely came back (the "seen" penalty beat the "missed" bonus); extra practice ran in a 7-draw loop and never recorded misses; a missed problem answered right later counted as proof | P2 P6 | No penalty for being in the recent list beyond the last three (random order, no loop); a missed problem scores −10 once out of the last three; extra practice records misses; a missed problem answered clean says "this shows the fix, but it does not add to the count: a fresh one will". |
| 271 | derive2's "sub" type had one non-easy problem, so an owed type was padded with one-step items, and an easy owed problem said "type done"; derive2:2's Your turn hint repeated the shown line; the derive2:9 trap still gave the count away; derive:13 had two identical traps and no assumptions | P2 P4 P6 | Two new derive2 sub items (W₂/W₁ from tan β₁, tan β₂; ψ = φ(tan α₂ − tan α₁)); the intro branch uses the short-problem note for easy items; `hints1` and the given-line filter whenever the first line is shown (stage 0 or 1); "Count the Vθ₁/U terms"; one trap dropped, "Repeating stage, constant Cx" added. |
| 272 | Exam: the D-as-radius U slip was never named on your own; a slip typed to 3 s.f. could land inside a step tolerance (6.6 % of annulus problems); the stator-only text said "only" and "would then fail"; "first stage of a turbojet" with inlet swirl and "repeating"; the inlet density box not asked for in the question; "RgasT₁"; the blade height line missed × 1,000 mm/m; a free note listed among real misses | P3 P4 P7 | "Check U first: U = ω × D/2, not ω × D" on β₁, R and σ_min; the clash check also rejects a trap whose 3-s.f. value is inside a tolerance (forced-fail share 0.08 keeps annulus fails at 31–34 %; up to 150 redraws); "…the rotor would then be near or past its limit: a higher axial or blade speed, less work per stage, or another stage relieves both rows"; "A compressor test-rig stage (… inlet guide vanes give it its swirl), treated as a repeating stage"; the question asks for the inlet density; "R<sub>gas</sub> × T₁"; "× 1,000 mm/m"; free notes listed last. |
| 273 | Wording: "the verdict above says why" pointed at nothing; "only one step" beside a three-line solution; "is with its first step shown"; three names for the same help; "Correct those"; "Check each step" in a one-box step; the Δh₀ glossary note; the guided compressor step had no named slips; progress rows cramped at 640 px | P1 P2 P5 P7 | "Not clean yet: you needed more than one try / used a hint / opened the worked solution / had two close notes"; "This was a short problem"; "has its first step shown"; "first step shown" in every label, note, the section intro and the progress rows; "Correct those boxes"; "Check this step’s calculation."; "Δh₀ is the only symbol where the 0 means total…"; the exit-swirl and J/kg slips on the guided Work per kg step; progress status on its own line below 700 px, a hidden ": " after each skill name, "one type". |
| 274 | Narration (peer picture lanes): step 12 said "grey arrow" for an ink arrow and did not say the gauge numbers; step 13's slowing animation had no cue | peer | Step 12: "The new arrow, V₂ at α₂…" and a sixth sentence "So W₂ over W₁ is 0.77, above the limit of about 0.72" (both from JetRef/calc); step 13's `why` ends "Watch the needle as the shaft slows." |

Left for the owner:
- About 40 % of angles stages fail the rotor check (P4 would aim for about 20 %).
- Passing annulus sections can be over-bladed (σ − σ_min up to 0.6).
- Free bracket nudges still allow a clean answer.
- Two different misses after a type is done undo it (P1, by design).
- A units check for formula answers (P6): a new feature.

### Checks after batch 23

- `node docs/lessons/check.mjs`: 0 failures on 4,500 problems. `node tools/test.mjs`: exit 0.
- Samples (1,500 per form): annulus fails 34 %; angles both pass 52 %, both fail 33 %, rotor only 7 %, stator only 8 %; 1 run-out.
- Browser (1280×800):
  - An unnamed wrong value retyped with more figures: "Same value as before… Not counted again", `aria-invalid` set.
  - A trap formula retyped in keyboard symbols (Vθ₁, ×, −): "Same formula as before", with the reason repeated.
  - Exam 5 marked twice unchanged: "Same answers as before. Not counted again", no worked-solution offer.
  - Progress rows: "first step shown", "one type".
  - No console errors.

## Owner decisions (2026-12-18)

The owner kept the defaults on all five open items:
1. The rotor-fail share stays as it is (about 40 % of angles stages).
2. Over-bladed annulus passes are allowed.
3. Free bracket nudges keep a clean answer.
4. Two different misses on a done type undo it.
5. There is no units check for formula answers.

m1 is accepted after round 22 and batch 23.

## PR #34 code review (2026-12-18)

Both findings fixed:
1. Watch: ‹ or ← on the end screen (also after Transcript) went back one step too far. It now returns to the step you were on.
2. Fan-speed design task: the lowest accepted answer was Math.floor(Nmin), at which W₂/W₁ is 0.71996 and fails. It is now Math.ceil(Nmin) (2275 rpm, W₂/W₁ 0.72012).

Checks: tools/test.mjs green; check.mjs 0 failures; in the browser, from step 4 Transcript then ‹ stays on step 4, and from the end screen ‹ goes to step 14.
