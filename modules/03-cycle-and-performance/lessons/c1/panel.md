# c1 persona panel

The panel is P1, P2, P4, P5 and P6 (core), plus P8 (whole-engine performance) and P3 (aerospace undergraduate). The learning gate is a fresh P1 novice (N1) who plays cold.

- **Testers:** subagents in gstack's headless browser against the lane worktree. P3, P4 and P8 ran on opus; the rest on sonnet. No tester used Fable.
- **Severity:** a "blocker" from a tester counts as Blocker; a tester's "major" is triaged as High or Medium below; "minor" counts as Low.
- **Runtime findings:** a finding whose cause is in the shared player or practice runtime (`docs/lessons/player/`) can't be fixed in this lane, so it goes to the PR body as a kit change request (KCR). The fix column names the KCR.

## Round 1 (2026-12-20, 20:01–20:15)

**Learning gate (N1): PASS.**
- (a) ESN 011's net thrust at cruise by hand: 40.1 kN against the model's 40.05 kN. Steps 4, 7, 8, 10 and 11 were each right on the first try.
- (b) Design task passed on the first try (339 m/s), with the explain question right first time.

**Scores (clarity, depth, engagement, would come back, trust):**

| Tester | Clarity | Depth | Engagement | Would come back | Trust |
|---|---|---|---|---|---|
| P1 | 7 | 7 | 6 | 5 | 7 |
| P2 | 8 | 7 | 6 | 5 | 8 |
| P3 | 8 | 4 | 6 | 5 | 7 |
| P4 | 8 | 6 | 7 | 6 | 6 |
| P5 | 8 | 7 | 7 | 7 | 6 |
| P6 | 8 | 7 | 7 | 7 | 8 |
| P8 | 8 | 6 | 7 | 6 | 7 |
| N1 | 8 | 7 | 6 | 6 | 9 |

| # | Severity | Persona | Step / skill | Finding | Fix |
|---|---|---|---|---|---|
| 1 | High | P3, P4, P8 | c1.pres (gross, net, term) | ṁ, Vj, Pe and Ae were drawn independently, so ṁ ≠ ρVA by a factor of 2 to 5. Contexts were impossible too: a "small turbojet" at 388 kg/s, a sonic 301 m/s jet at sea level, and fan nozzles choked at sea level. | **Fixed.** Every problem is now one nozzle state: Tt and Pt, then the critical exit state (T\*, p\*, V = a\*), then A = ṁ/(ρV). Fan nozzles choke at cruise only; turbojets are 20–80 kg/s. Continuity holds to 0.3 % (sampled). |
| 2 | High | P4, P8 | Watch 1–2, hook picture, c1.ram sense | Gross thrust and ram drag were described as forces on hardware ("nozzles push the engine forward with 133.8 kN"), and the pylon force was stated with no uninstalled-thrust caveat. | **Fixed.** Step 1: "Each second, its jets carry 133.8 kilonewtons’ worth of momentum out of the back." The `more` names gross thrust and says the 40.1 kN is uninstalled (nacelle drag is booked with the aircraft). The step 2 question says "The jets give 133.8 kN of gross thrust". The picture label reads "jets give (gross)". The c1.ram sense line reads "The gross thrust is N times the net thrust". |
| 3 | High | P4 | Watch 9–10, c1.pres sense | The pressure term was presented as a bonus; under-expansion is a small loss. | **Fixed.** The step 9 `more` now says a fully expanding nozzle would give slightly more in total, and a simple nozzle is accepted for being shorter and lighter. The c1.pres sense line says the same. |
| 4 | High | P3, P5, P2, P1 | Watch 10 (and every numeric ask) | "9.50" is 3 significant figures but gets "Close: give at least 3 significant figures". The player's figure count strips trailing zeros after the decimal point (`player.js:759`). | **Runtime: KCR-A.** Can't be fixed in the unit. |
| 5 | High | P5 | Every numeric ask | After a "Close" answer, focus stays in the input. A second Enter appends text ("9.540.1"), then shows "Type a number first". | **Runtime: KCR-B.** |
| 6 | High | P6 | c1.derive, Watch 4 | A formula that fails to parse and contains m gets the turbomachinery message "Your expression for P/ṁ should not contain ṁ … ω and both r × Vθ terms" (`LP.formulaHint`, global). | **Runtime: KCR-C.** It needs a per-unit (per-ask) formula hint. |
| 7 | High | P6, P2 | c1.net rocket (guided), c1.two (own), c1.pres, Watch 8 | The common slips got generic "Check your working": ram drag on a rocket, ram drag on the bypass air only, Pe − P₀ without the area, fuel in the ram drag, and the mass flow alone for ṁV₀. | **Fixed.** Named traps for each. The rocket step is relabelled "Momentum the propellant brings in each second (ram drag)". |
| 8 | High | N1, P2, P6 | Watch 11 | The board showed "F = 109.3 + 15.0 + 9.5 − 93.7 kN" while the question was open, which gave the answer away. | **Fixed.** The board reads "F = ? kN"; the learner signs and adds the terms from the picture and question. |
| 9 | High | P1 | Watch 12 | The unit's payoff (a gentle jet wastes far less power) only came at the end of the Do task. | **Fixed.** Step 12 now says the core-only jet "would leave 11.5 times as much power in its wake as one gentle jet of all the air. That is why engines have big fans." The ratio is computed (calc `wakeRatio`). |
| 10 | Medium | P3 | Watch 3–4 | No real control-volume derivation: the far-field boundaries at P₀ and the pressure forces on the box are missing. | **Partly fixed.** The step 9 `more` now says the box is drawn where the outside air presses at P₀ on every face, so only a jet leaving above P₀ leaves a pressure force. A full CV derivation step is an **owner question** (the Watch is capped at 4 min). |
| 11 | Medium | P3 | Practise | Not exam-grade: no choked-nozzle chain (check choking, then p\*, T\*, ρ, A, then the pressure thrust), and no specific thrust or TSFC numbers. | **Owner question.** It fits the nozzle unit better. c1's generator already has the physics, so a "choke" type could be added in a later round. |
| 12 | Medium | P1, P2 | Practise mastery | The grind is long (3 clean answers, every type clean once), and the dots and "not clean" labels are opaque. | **Runtime and owner** (this is m1's mastery rule). KCR-D: explain the counting rule next to the dots. |
| 13 | Medium | P6 | c1.two | Fading cliff: the guided stage has 5 boxes; the own stage has 1 box. | **Runtime: KCR-E** (a faded middle stage). |
| 14 | Medium | P5 | Practise, Check | Practise items and check questions have no headings ("Skill 1 of 5" is plain text). | **Runtime: KCR-F.** |
| 15 | Medium | P2, P3, P4, P5, P8 | Formula help | "Plain letters work too: m Vj **Vt0**". The player maps any V + digit to Vθ (`player.js:155`), but in c1 V0 is the flight speed. | **Runtime: KCR-G.** |
| 16 | Low | P3, P4 | Unit page textbook table | Mattingly chapters were wrong: ch. 2 is the thermodynamics review. | **Fixed:** ch. 1 (stated), ch. 4 (control-volume derivation, uninstalled thrust), ch. 3 (compressible flow) and ch. 10 (nozzles). **Owner to verify** against the book. |
| 17 | Low | P3 | Notation crosswalk | Saravanamuttoo's "momentum drag" and "pressure thrust", and Mattingly's form with fuel, were missing. | **Fixed.** Two rows and the Mattingly equation added. |
| 18 | Low | P3 | Do | "A quieter design would throw the air more gently", yet the answer, 339 m/s, is faster than the 303 m/s bypass jet. | **Fixed.** The brief now reads "Throwing air more gently wastes less power and makes less noise", and adds "its speed will sit somewhere between ESN 011’s two jet speeds". |
| 19 | Low | P1, P3, P5 | Unit page | "Next review: . Come back then" appeared with an empty date. The CSS display beats `[hidden]`, and the inner HTML was still set. | **Fixed** in c1. The same line is in m1's index.html (noted for the conductor). |
| 20 | Low | N1, P1 | Watch 7 | "35.0 × 429.4" appeared, but 35.0 was never explained. | **Fixed.** The why now gives 34.4 kg/s of air plus 0.62 kg/s of fuel, 35.0 kg/s in all. |
| 21 | Low | P5 | Watch 6 | "plus 0.62 of fuel" had no unit. | **Fixed:** "0.62 kilograms of fuel". |
| 22 | Low | P1 | Watch 10 | Typing the +3.3 from the picture got a generic message. | **Fixed.** A trap for Ps₁₉ − P₀ alone. |
| 23 | Low | P6, P2 | Watch 2 | A wrong guess was not rebutted. | **Fixed.** The why now says casing drag is real but booked with the aircraft, and exhaust heat is not a backward force. |
| 24 | Low | P4 | c1.net, c1.ram sense lines | Sense checks contradicted the problem shown ("10 to 60 kN" under 9.28 kN; "well over half" under 51.7 %). | **Fixed.** Computed shares are shown instead. |
| 25 | Low | P4, P8 | c1.two | Fuel–air ratio 0.026 was high; airliner V₁₉ was low for an ideal nozzle; "expand fully" sat next to near-sonic jets. | **Fixed.** f is now 0.018–0.022 and airliner V₁₉ 320–360 m/s. The text reads "Take both nozzles as ideal: each expands its jet fully…". |
| 26 | Low | P3 | c1.net hose | V₀ = 0 for the water was not stated. | **Fixed.** The water "creeps along the wide hose so slowly that its incoming speed can be taken as zero". |
| 27 | Low | P3, P8, P6 | Do (runtime design) | "Within 50 m/s: well reasoned" is lax; 338.6 was accepted for a "whole speed"; the status line went stale after Check. | **Runtime: KCR-H** (unit-neutral design wording and tolerance). |
| 28 | Low | P5 | Watch, Practise | Focus order (Play before Next, no skip to the question), the 16-stop symbol palette, caption contrast about 4.7:1, Escape does not close the scratch pad. | **Runtime: KCR-I.** |
| 29 | Low | P2 | Watch | The progress segments are 24 px tall (below tap size); the toolbar "Continue" is confusable with the in-panel Continue (N1). | **Runtime: KCR-I.** |
| 30 | Low | P8 | Unit | SFC and specific thrust of ESN 011 are never computed. | **Deferred** to c3 (propulsive efficiency, SFC). Noted for the owner. |
| 31 | Low | P1 | Check | Check 2 (f1.rel, a relative-flow angle) feels off-topic and needs arctan. | **Owner question:** keep f1.rel as the "ride with the engine" prerequisite, or swap it. |
| 32 | Low | P1, P8 | Watch / Do | 40.1 kN by hand against 40.05 kN from the model. | **No change.** The step 11 why explains it ("the same, to rounding"). |
