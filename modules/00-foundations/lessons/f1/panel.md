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
