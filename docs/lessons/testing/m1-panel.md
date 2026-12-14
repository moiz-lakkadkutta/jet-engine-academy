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
