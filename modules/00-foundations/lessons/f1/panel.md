# f1 persona panel

Unit f1, "Every number carries its unit". Panel run by hand on 2026-12-20, with subagents on sonnet (P4 on opus), never Fable.
Personas: P1 (also the learning gate), P2, P4, P5, P6, plus the unit's extras: P10, a B1 engine-shop engineer, and P13, an aviation enthusiast on a phone.
Testers used gstack's headless browse with `watch.html?mute=1` and never played audio; narration was judged from the script.
PASS means no Blocker or High finding left open.

## Round 1: scores (1–10)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner (gate) | 8 | 6 | 7 / 5 | 6 | 7 |
| P2 phone, 16 | 7 | 6 | 6 | 6 | 8 |
| P4 senior engineer | n/a | n/a | n/a | n/a | sound, after fixes 1–3 |
| P5 keyboard, low vision | 8 | 7 | 7 | 8 | 8 |
| P6 maths teacher | 7 | 6 | 8 | 7 | 6 |
| P10 B1 engine shop | 8 | 5 | 7 | 5 | 7 |
| P13 enthusiast, phone | 7 | 5 | 6 | 6 | 7 |

**Learning gate (P1, cold): passed.**
- Watch: step 7 (20,445 lb/h) and step 13 (65.6°) right on the first try.
- Do: 20,090 L, right.

P1 also found that the Watch handed over too much before answering (row 6).

## Round 1: findings

Severity: B = Blocker, H = High, M = Medium, L = Low. Steps are Watch steps unless the row names Practise (Pr) or Do.

| # | Sev | Persona | Step | Finding | Fix |
|---|---|---|---|---|---|
| 1 | B | P6 | Pr skill 2 | The one-step type held only "short" problems (P = Tω, M = V/a). The runtime never lets a short problem finish a type, so skill 2 could never be mastered. | Two longer one-step problems were added (U = ωr for r; SFC = Wf/F for F). `test/skills.mjs` now fails on any type that has only short problems. It fails on the old code and passes on the new. |
| 2 | H | P6 | Do | The Do reused the Watch's 1983 numbers, so the "prediction" was recall. | The Do is now a 767 at Montreal today, with fresh numbers (`F.Q`): dripsticks read 6,240 L, the plan needs 21,800 kg, and the delivery note gives 0.795 kg/L. The slider starts where the 1983 method would put it today. |
| 3 | H | P13 | 1 | The hook picture did not hook: small boxes and a tiny plane, with the label overprinted. | Bigger plane with its engine lit. At "Nobody forgot the fuel" the engine goes out and the glide path appears. The label no longer overlaps. |
| 4 | H | P13 | 6 | No picture for the Gimli payoff: the "what the sum said" bar looked empty. | That bar is now hatched and reads "the sum said: full, 22,300 'kg'". The real 10,117 kg bar sits below it, and a glide arrow leads to "Gimli". |
| 5 | H | P10 | 8, 11 | Nothing linked the lesson to the hardware: rpm only, and the drawn fan had 6 blades. | Step 8's "Explain again" now says N1 shows as a % on the flight deck, with 100 % = 2,560 rpm for the GEnx-1B (JetRef), so 2,600 rpm reads about 102 %. The fan is drawn with ESN 011's 18 blades (JetRef). |
| 6 | M | P1 P2 | 2, 5, 7, 10, 13 | The Watch showed the answer or the working before the learner committed. | Step 2's reveal no longer gives step 5's number. Step 7's factor numbers, step 10's undo steps and step 13's tan value now show only after an answer (`.rev`); before that they read "?". |
| 7 | M | P6 P10 | 7 | Trap messages fired too widely and named the wrong lesson ("60 turns per second"). | The two tiny traps are merged into one message that is true for any small value. The ×60 trap now reads "You used 60 seconds: that is per minute". The runtime's trap window, max(tol, 1 %), stays wide: that is kit change request 3. |
| 8 | M | P1 P10 | 5 | "16,131 ÷ 0.803 = 20,089" does not check: from the rounded numbers it gives 20,088.4. | Every line is now shown to 0.1 (6,168.6, 16,131.4, 20,088.9), then "about 20,089 L". |
| 9 | M | P6 | 2, 5 | Common slips fell through to generic messages. | Step 5 now traps 22,300 − 7,682 (kg minus L) and 6,169 (the kg on board). Step 2's reveal names why 15,000 (kg minus L) and 5,000 (the 1983 uplift) are wrong. The Practise uplift step now traps an answer left in kg. |
| 10 | M | P4 | 11 | "Faster than sound, which is why a big fan buzzes" compared U with a₀. | The buzz is now tied to the relative speed: W₁ = 421.6 m/s against colder air at the fan face, so the tips run supersonic and make the buzz-saw sound. |
| 11 | M | P4 | Pr skill 4 | At exactly 45° the sense lines said "more" or "less than 45°" at random, and the crosswind problem could be exactly 45°. | Equal sides now say "exactly 45°". The crosswind angles exclude 45°. Both are checked in `test/skills.mjs`. |
| 12 | M | P4 | Do | The Do placed the dipstick at Gimli. | The Do is set at Montreal; step 1's "Explain again" says "by way of Ottawa", with the refuel at Montreal. |
| 13 | M | P2 | Pr skill 4 | The guided tan box wanted 4 decimals while the page says 3 s.f. (2.18 was refused). | The tan step now accepts 0.5 %. |
| 14 | M | P2 | Do | The right answer to the "why" question was the longest option. | All three options are now about the same length. |
| 15 | M | P1 P2 P6 P10 | unit page | "Next review: . Come back then" appeared with a blank date. | The element was hidden, but its text stayed in the DOM. It is now emptied when hidden. |
| 16 | M | P4 | Pr skills 1, 4 | Some generator ranges were unrealistic: business jet up to 0.4 kg/s, turboprop up to 0.3 kg/s, light aircraft at 130 m/s, 12° climbs, 30 m/s crosswinds. | Business jet 0.06–0.2 kg/s, turboprop 0.09–0.15 kg/s, light aircraft 40–75 m/s, crosswind 5–20 m/s, climb 3–8°. |
| 17 | M | P1 P6 | Pr skill 1 | Problems repeated (148.5 kN twice; the same fuel problem came back). | The thrust step is finer (0.1 kN). The first problem is now the Watch-like airliner one, as documented. |
| 18 | M | P5 | all Watch questions | Arrow keys do nothing silently on a question step; nothing says "answer first". | The runtime owns this: kit change request 1. |
| 19 | M | P5 P13 P2 | phone 2, 5, 7 | The question card covers part of the picture on narrow screens. | The runtime layout owns this: kit change request 2. Step 7's board was already shortened. |
| 20 | M | P6 | Watch | Three topics in one 4-minute Watch may be too much. | Open question for the owner (see the PR). |
| 21 | L | P1 P2 P4 P6 P10 P13 | 6 | "In 1,999" had a thousands comma in the year. | Now reads "In 1999". |
| 22 | L | P2 P4 P10 P13 | 12 | W₁ was labelled with no unit. | Now labelled "m/s". |
| 23 | L | P4 | 14 | The hub angle relies on an unstated assumption. | The voice says "with the same axial speed", and the picture adds "same axial speed, hub and tip". |
| 24 | L | P4 P10 | Do, Pr | "Fuel weighs 0.803 kg/L" calls a density a weight; the trade word is "dripsticks". | Now "the delivery note gives the fuel a density of …", and "dripsticks". |
| 25 | L | P4 | 6 more | The note credited the 1.77 factor to the crew's paperwork. | Now: the gauges were deferred, the load was worked by hand, and 1.77 was the factor everyone used. |
| 26 | L | P10 | 10 | The placeholder "e.g. 60*v/(…)" gave the answer away. | Now "e.g. v*D/2". |
| 27 | L | P5 | Pr | Labels read "In newtons in N" and "On board, in kg in kg". | Now "Thrust", "On board", "To add" and "Pounds per hour". |
| 28 | L | P2 P10 | Do | The slider said it "starts at 4,917" but showed 4,920. | Now says where it starts, rounded to its 10 L steps. |
| 29 | L | P2 | Pr skill 3 | The worked example called a 2.16 m fan "like ESN 011's", but ESN 011's is 2.82 m. | Now "an airliner fan". |
| 30 | L | P5 | Watch | 14 step dots are 14 Tab stops; Transcript has no aria-expanded; a deep link after finishing shows the end. | Runtime: kit change request 1. |
| 31 | L | P2 P1 | Pr | The bracket tip then counted "clean"; the results line counts guided answers; mastery wording is confusing. | Runtime (practice.js): kit change request 4. |
| 32 | L | P10 P6 | Pr skill 2 | The keypad shows ω θ α β φ Δh₀ on every formula. | Runtime: kit change request 4. |
| 33 | L | P6 | Pr skill 4 | The outcomes promise sin, cos and Pythagoras, while the Watch uses only tan. | sin and Pythagoras are practised (the "side" and "hyp" types). Left as it is, with the outcomes unchanged. |

## Round 2: scores (1–10)

Round 2 used P1 (a fresh learning gate), P2, P6, P10 and P13.
These were the personas with Blocker or High findings in round 1, plus P2, who had flagged the answers shown early.

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 (fresh gate) | 8 | 6 | 7 | 6 | 8 |
| P2 | 7 | 6 | 6 | 6 | 7 |
| P6 | 8 | 6 | 7 | 7 | 7 |
| P10 | 8 | 6 | 7 | 6 | 8 |
| P13 | 7 | 6 | 6 | 5 | 8 |

**Learning gate (a fresh P1, cold): passed.**
- Step 7: 20,445 lb/h, right on the first try.
- Step 13: 65.6°, right on the first try.
- Do: predicted 21,181 L, then 21,190 L, right.
- Skill 2 reached mastery (P1, P2, P6 and P10 each mastered it), so round 1's Blocker is closed.

## Round 2: findings

| # | Sev | Persona | Step | Finding | Fix |
|---|---|---|---|---|---|
| 34 | H | P6 (P2 M) | Pr skill 2 | The pool was 8 formulas, so items repeated word for word and mastery turned into recall. | Now 14 formulas across the three types: p2 = p3/PR, A = ṁ/(ρV), T = 60P/(2πN), ρ = 2q/V², t = (m0 − m)/Wf and t = (V − u)/a. |
| 35 | H | P2 (P6 M) | Do | 21,181 L gave "would hold 21,800 kg, short of the plan's 21,800 kg". | The mass now shows to 0.1 kg when within 1 kg, followed by the shortfall to 0.1 kg. Just short of the answer, it says to round up to the next 10 L step. |
| 36 | M | P6 | 11 more | "Forget the 60 and the units would still pass" is false (per second is left over). | Now: the units catch a missing 60, but not 2πD in place of πD. |
| 37 | M | P6 | 9 → 10 | Step 9's picture showed the exact undo steps that step 10 then asks for. | Step 9 now shows the rule only ("undo in reverse order: the last thing done comes off first"), and its "Explain again" no longer names the steps. |
| 38 | M | P1 | 12 | The tip speed was called v up to step 11 and U from step 12, with no bridge. | Step 12 says "From here on, the tip speed is called U." |
| 39 | M | P1 | 6 | The step from 13,597 to "full" was not shown. | The bar now reads "the sum said: 13,597 + uplift = 22,300 'kg'". |
| 40 | M | P6 P10 P13 | Do | A wrong prediction was never diagnosed. | Kilograms minus litres and filling from empty are now named. |
| 41 | M | P6 | Pr skill 2 | Common slips got only a generic reply. | Traps added for 60v/π, v/(πN·60) and (F − A·dp)·m. |
| 42 | M | P10 | 8, Pr skill 3 | N1 % was only in "Explain again". | The step 8 picture now shows "flight deck: N1 ≈ 102 %". Skill 3 has an N1 % → rpm → tip speed problem on airliner fans. |
| 43 | M | P10 | 8 | The fan looked like a bicycle wheel. | Thick blades and a filled spinner. A full wide-chord drawing is still open (low). |
| 44 | M | P10 | Pr skill 2 | "dp" in F = ṁV + A·dp was not explained. | The context now explains it. |
| 45 | M | P13 | 1 | The hook picture is still not cinematic on a phone. | Accepted as Medium. Animating the engines and the glide needs a timing cue the runtime lacks: kit change request 5. |
| 46 | M | P13 | 10, Pr skill 2 | On the phone, the symbol keypad sits partly behind the caption bar. | Runtime layout: kit change request 2. |
| 47 | M | P2 | Do | The final box accepts a typed answer without moving the slider. | Left open (Low in effect): the prediction is already saved, and the slider then jumps to the answer to show it. |
| 48 | M | P6 P2 | Pr skill 2 | "First step shown" displays the generic method line. | That is the runtime's rule (practice.js: a first line that only restates the question is replaced by the method line): kit change request 4. |
| 49 | L | P1 | Do | "In 1983 it was 45 %" was cryptic. | Now "much as in 1983, when the tanks held 45 %". |
| 50 | L | P6 | Do | The wrong-reason reply said "the value you used". | Reworded. |
| 51 | L | P1 P2 P13 | Watch | Step 14 still shows "Pause"; the chapter pills cut off on the phone; the card overlaps for about 2 s; Next skips a worked example. | Runtime: kit change requests 1 and 2. |

## Round 3 (final): P6 and P2 checked the two round-2 Highs

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P2 | 8 | 7 | 7 | 7 | 8 |
| P6 | 8 | 6 | 7 | 7 | 8 |

**PASS: no Blocker or High left.**
- Both mastered skill 2 on varied formulas: P2 met 8 different formulas in 8 problems.
- The Do's just-short message is right: "21,799.7 kg: 0.3 kg short … round up to the next 10 L".

| # | Sev | Persona | Step | Finding | Fix |
|---|---|---|---|---|---|
| 52 | M (P6: "medium-high") | P6 | Pr skill 2 | After a miss the same formula comes back. In a slip-prone run, the three counted clean answers used only 2 formulas, so mastery rested on recall. With no slips there were no repeats. | The scheduler is shared runtime (practice.js): kit change request 4. It should re-serve an owed type with a different formula and require distinct formulas for the count. The unit's pool is 14 formulas. |
| 53 | M | P6 | Pr skill 2 | "First step shown" shows the method line, not the first step. | Kit change request 4 (as row 48). |
| 54 | M | P6 | Pr skill 2 | After a miss, "Types of problem done" can go backwards with no explanation. | Kit change request 4. |
| 55 | L | P6 | Pr skill 2 | Generic replies for q·V²/2 and 2q/V. | Traps added. |
| 56 | L | P6 | Do | 27,430 L (filled from empty) got only "less will do". | Now also says "That fills the plan from empty: the tanks already hold 6,240 L". |
| 57 | L | P2 | Do | The prediction is saved with no word on whether it is marked. | Now says "It is not marked: you compare it with the answer at the end". |
| 58 | L | P2 | 5 | A near miss gets no too-high or too-low hint; "same value as before" shows after a changed entry. | Runtime (player.js): kit change request 1. |
| 59 | L | P6 | Pr skill 2 | Every formula isolates a letter that appears once; there are no squares or roots. | Left as it is for f1 (L1–2). Squares appear only as V·V. |

## Design review (D1 rubric, opus, a fresh reviewer each time; bar 8)

Six reviews, each by a new opus agent that had not seen the earlier reports. From review 2 on, each gave two scores: (a) the unit's own work (pictures, words, unit page and Do), and (b) the page as a learner sees it, including the m1 template and the shared player.

| Review | Frames | (a) H / C / P / S / M | (b) H / C / P / S / M |
|---|---|---|---|
| 1 | 62, fonts stubbed | 6 / 5 / 5 / 4 / 7 (one score) | n/a |
| 2 | 67, fonts stubbed | 7 / 6 / 6 / 8 / 7 | 6 / 4 / 6 / 5 / 7 |
| 3 | 67, real fonts | 8 / 7 / 7 / 7 / 8 | 6 / 4 / 6 / 5 / 7 |
| 4 | 67 | 8 / 8 / 6 / 8 / 8 | 6 / 4 / 5 / 5 / 6 |
| 5 | 67 | 8 / 7 / 7 / 8 / 8 | 7 / 5 / 5 / 5 / 6 |
| 6 | 67 | 7 / 7 / 7 / 8 / 7 | 6 / 5 / 6 / 5 / 7 |

**Not at the bar.** The unit's own work sits at 7 to 8 on every axis. It has not held 8 on all five in any one review: each fresh reviewer finds a new layout nit and scores a little differently. Every unit-side defect named in reviews 1 to 6 is fixed, and the frames are reshot after each fix (commits e1dadac, 7c880d5, 992ce39, 9d6d4f6, ff7e363 and the last one). Review 6's own list was fixed after it scored: the step-6 layout, "dripstick" in the picture, the β label, and the reveal fade now uses `--t-med` and stops under reduced motion. No review 7 was run. The (b) scores stay at 4 to 7 because of the template and the player, listed below.

**The biggest find (review 2):** player.css's `.pic svg text{font-family:var(--f-ui);font-size:15px;fill:var(--ink)}` outranks a unit's own `<style>` inside the SVG. Every picture style f1 set (mono numbers, sizes, quantity colours) was being dropped. f1's picture CSS is now scoped as `.pic svg …`, so it wins. Other units built on the m1 template likely have the same problem: see kit change request 9.

**Review 1 fixes:**

Fixed in the unit:
- Picture text is held to 18 px in the viewBox (about 14 px at 390 px wide).
- Mono numbers and units are drawn at their measured width (`textLength`), so gaps and cancel strokes hold in any font. Meter readings are single text runs.
- The accent is taken off the fan rim and the β arc; the rim is highlighted at its sentence.
- W₁ is drawn with a real subscript.
- The step-2 arrow no longer crosses its label.
- The tip-dot spin stops under reduced motion.
- The unit page's lede is cut to 2 sentences, and the disclosures have ▸/▾ markers.
- State frames added: playing, reduced-motion playing, Watch done, Do passed, storage blocked.

**Later fixes (reviews 2 to 6):**
- Units are drawn in ink, not the accent. Fuel bars are neutral, not `--q-axial`. The plane is ink, not `--q-blade`. The accent marks only the group the voice is on (`data-hi`).
- Picture text has a phone floor: 22 px in the viewBox under 600 px wide, so it renders at 14 px or more. The text halo is removed.
- Layouts fixed on steps 1, 5, 6, 7, 11, 12, 13 and 14. The board no longer repeats the picture's equation (steps 3, 4 and 6), and word labels on the board are set in the unit face.
- Unit page: the ✓ on done parts is ink, not accent, and the section buttons are left-aligned. The storage-off notice uses §13's wording and can be dismissed.
- Frames are now shot with real fonts (the stub is opt-in, `F1_NOFONTS=1`).

Template and runtime (kit change requests):
- The template has no light theme, so the light and dark frames are identical: request 8.
- No Stage-and-sheet layout (§13): built by P2.
- Phone question card and keypad under the caption: request 2.
- The no-voice state: Play stays "▶ Play" and there is no fallback line: request 1.
- Keypad set and serif guess options: request 4.
- End-card accent kicker and overlap: request 2.
- The reduced-motion highlight is a filled glow, not §13's still dashed ring, and the reveal under the end card shrinks step 14's picture below 14 px: request 2.
- The keypad offers ω θ α β Δh₀ on N = 60v/πD, and guess options are in the serif: request 4.
- player.css's `.pic svg text` rule overrides unit picture styles: request 9.

Not counted here: on 24 Dec 2026 the owner allowed one extra round with 8 testers on the "fun to learn" sample of this unit (commit f6d6b6a3). It judged the sample and not the live unit, so its report is kept with the sample's plan.
