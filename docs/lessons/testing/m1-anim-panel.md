# m1 animated Watch lesson: 13-persona panel (2026-12-18/19)

The panel ran on branch `lessons/m1-anim` at 3e7ee9a (after gate-3 fix rounds 1–3). All testers ran on Opus. The voice
was muted (`?mute=1`) and judged from the caption. The raw reports were kept in the session scratchpad. P8–P13 are new
personas (see `personas.md`).

## Scores (1–10)

| Persona | Clarity | Depth | Engagement | Come back | Trust |
|---|---|---|---|---|---|
| P1 ADHD beginner | 6 | 7 | 7 | 6 | 7 |
| P2 phone, 16 | 7 | 7 | 8 | 7 | 8 |
| P3 undergraduate | 8 | 5 | 8 | 7 | 8 |
| P4 turbomachinery expert | 8 | 7 | 8 | 7 | 6 |
| P5 keyboard / low vision | 7 | 7 | 6 | 6 | 7 |
| P6 teacher | 7 | 6 | 8 | 7 | 7 |
| P7 non-native reader | 7 | 7 | 8 | 8 | 7 |
| P8 senior aerospace (systems) | 8 | 6 | 8 | 7 | 7 |
| P9 OEM fan aerodynamicist | 8 | 6 | 8 | 7 | 8 |
| P10 maintenance engineer (B1) | 7 | 6 | 7 | 6 | 7 |
| P11 university lecturer | 8 | 5 | 8 | 7 | 8 |
| P12 airline/MRO training lead | 7 | 7 | 8 | 7 | 7 |
| P13 aviation enthusiast, phone | 6 | 7 | 7 | 6 | 8 |

Every tester who checked the numbers found them all correct (P3 P4 P8 P9 P11).

**Best moment:**
- step 13, the needle falling to the limit: 7 testers
- step 1, the MW counter and the car tiles: 3
- step 8, the frame switch: 2

**Most confusing moment:**
- the 7→8 unroll: 8 testers
- step 12: 4

## Findings, ranked (who reported each)

| # | Finding | Who | Lane |
|---|---|---|---|
| 1 | The 7→8 unroll reverses the blade speed (U up on the ring, down in the row). Gate-3 mismatch | G3 P1 P2 P3 P4 P8 P9 P10 P11 P13 | S2 (reverse the fan's rotation) |
| 2 | The picture is small and changes size with scroll position; the right 40 % is empty on desktop; small on phones. Root cause: `--picroom` depends on scrollY | P2 P3 P5 P6 P7 P9 P10 P11 P12 P13 | S1 |
| 3 | Step 12 is overloaded; the caption clips, scrolls back to the top at the end, and pushes the controls off at 200 % | P1 P2 P5 P6 P7 P8 P9 P10 P11 P12 | S1 (caption), S3 (declutter) |
| 4 | Answers never land in the picture (step 9 "Vθ₂ = ?", step 11 "β₂?") | P1 P2 P3 P6 P8 P9 P10 P12 P13 | S3 |
| 5 | Step 10 board empty; the U bracket spans two opposite arrows | P1 P2 P3 P6 P7 P8 P11 P12 | conductor (done), S3 |
| 6 | Step 5 board gives the answer away | P1 P2 P3 P5 P6 | conductor (done) |
| 7 | The 0.72 limit drawn as a law; step 13 "separates" at the limit | P4 P5 P7 P8 P9 | S3 |
| 8 | The supersonic tip (M_rel ≈ 1.27) is never shown | P4 P9 | S3 |
| 9 | Step 14 has no closing picture and no recap | P1 P6 P8 P11 P12 P13 | S2 (P.end) |
| 10 | The step 7 side view climbs in radius while the voice says "same radius" | P6 P7 P8 | S2 |
| 11 | Player state: Pause label after the narration ends; hash doesn't follow the step; double build on step 1; focus on the end card | P1 P5 P7 P8 P9 P10 P11 P13 | S1 |
| 12 | Reduced motion jumps to the end state (the per-sentence build is lost); alt text gives answers | P5 | S1, S2, S3 |
| 13 | The "one turn = 1 s" clock reads as the fan speed; ṁ green clashes with Cx | P4 P6 P7 P10 P13 | S2 |
| 14 | The tip work applied to the whole bypass flow is never stated; the 40.5 MW bar labelled as torque × ω | P4 P8 P9 | S2 (bar label); narration (owner) |
| 15 | Wording: "Riding with the blades" vs "seen from the blade"; OGV; N1; dot grids unexplained; units | P1 P7 P10 P12 | S3 |
| 16 | The front-view fan reads as a pinwheel | P10 | S2 |

## Needs the owner (narration, answer logic, or scope)
1. Split step 12 into two steps (P1 P6), and have the learner compute W₂/W₁ (P6). This changes the narration and the
   step count; it would come with the Alice re-record.
2. Narration lines the experts asked for:
   - step 6: Euler's assumptions, "steady, adiabatic, one streamline" (P11)
   - step 8: "imagine cutting the tip ring and laying it flat" (P6)
   - step 9 or 1: "tip work treated as the span average" (P8)
   - step 10: "Cx is the same at exit" (P11)
3. A "show me" path for non-maths learners on steps 5 and 11 (P13), and "torque x omega" giving "Unknown symbol" (P13).
   This is answer logic, owned by the "Options for deeper learning" session.
4. Unit page:
   - The blank "Next review: ." line (P11 P12).
   - A "Learning outcomes and sources" block with textbook mapping and a notation crosswalk (P11).
   - Evidence-of-learning recap: first-try results (P12).
5. Hardware hooks for practitioners: N1, OGV, leading-edge erosion and the triangle, tip rub (P10); geared fan versus
   LP turbine stages as the engine-level consequence (P8).

## Gate 3 round 4 (learning): PASS

Run after round 4 merged (S1 player, S2 steps 1–7 and P.end, S3 steps 8–13).

**Round 3's blocker is fixed.** U points down through the whole 7→8 unroll. Rotation, U, Vθ and swirl agree on every step, step 14 included.

**Done since:**
- Step 5: the board holds the formula back until the voice says it.
- Step 14: the gauge uses the same 0.6–1 scale as steps 12–13.

**For the owner (narration; fix before the Alice re-record):**
1. **Step 12, sentence 1:** "shock" and "relative Mach 1.27" are highlighted, but the voice names neither. Either add a clause (for example "…faster than sound, so much of the slowing happens at a shock") or drop the highlight.
2. **Step 14, sentence 1:** the picture prints "Next, a slower fan needs a gearbox or more LP turbine stages" while the voice says something else. Either speak that line or drop the text and keep the dashed LP-turbine marker.

**Minor, left as is:**
- Step 3: "spin per kg" shows at sentence 0 as a goal heading.
- Step 12: "W₁ → W₂" shows at sentence 0 (a board must start non-empty).
- Step 11: the board stays "β₂ = ?" after the answer (the player does not update boards on answer).
- Step 10: W₂ appears before it is named.
- Step 14: the angle arrows are unlabelled.
- Step 1: the "fan" label runs into "bypass air: 9 kg".

## Owner decisions, 2026-12-19

- **Step 12, sentence 1:** the highlight is dropped. "relative Mach 1.27" is no longer lit, and the shock stays drawn.
- **Step 14, sentence 1:** the voice speaks the line "Next, a slower fan needs a gearbox, or more low-pressure turbine stages." It must be in the Alice re-record.
- **Steps 4, 5, 7 (side view):** past the fan the air spirals round the axis. The owner complained "it is not changing direction". The spiral is drawn at 1.5 turns, exaggerated, with the note "turns drawn tighter than real". The owner approved it as is.
