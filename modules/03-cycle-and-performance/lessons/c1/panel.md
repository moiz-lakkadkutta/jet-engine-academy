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

## Round 2 (20:20–20:28): P4, P6, P2 re-test the round-1 fixes

**Scores:**

| Tester | Clarity | Depth | Engagement | Would come back | Trust |
|---|---|---|---|---|---|
| P4 | 8 | 7 | 7 | 7 | 8 (up from 6) |
| P6 | 8 | 7 | 7 | 6 | 8 |
| P2 | 8 | 7 | 6 | 5 | 6 |

**Round-1 fixes:**
- **Verified by P4:**
  - #1: ρVA matches ṁ within 0.5 % on 15 sampled problems.
  - #2: the Watch wording.
  - #3, #24, #25.
  - #9: the ratio checks out, 395.1 ÷ 34.4 = 11.48.
- **Verified by P6:**
  - #7 (b–f).
  - #8, #9, #23.
- **Verified by P2:** #8, #23.

| # | Severity | Persona | Step / skill | Finding | Fix |
|---|---|---|---|---|---|
| 33 | High | P4 | Watch 1, hook, unit-page intro | "momentum they carry out each second" was called 133.8 kN, but that figure is gross thrust: 124.3 kN of momentum plus the 9.5 kN pressure term. The unit page still said "nozzles push", and "wing" where the Watch says "pylon". | **Fixed.** "Its jets give 133.8 kilonewtons of gross thrust, mostly from the air they throw out of the back." The `more` adds "plus a small pressure push you meet later". The intro now reads "ESN 011’s jets give 133.8 kN of gross thrust, yet the pylon that holds it feels only 40.1 kN". |
| 34 | High | P6 | c1.net rocket at the own stage | The named rocket ram-drag trap lived only on the guided step, and the rocket can arrive unguided. | **Fixed.** The trap is now also on the final answer. |
| 35 | High | P2 | Every numeric answer | "31.04 N" was marked right for a kN answer: the number reader ignores typed units. | **Runtime: KCR-J.** It needs a unit-aware reader. |
| 36 | High | P2 | Watch 4, c1.derive | "Vo" (the letter o) gets the turbomachinery P/ṁ message. | **Runtime: KCR-C** (as #6). The fix should also add a "use V₀ (zero), not the letter o" message. |
| 37 | Low | P4 | c1.net jet-ski, hose | The jet-ski added up to 323 kW to its water, and the hose reached 1.35 kN (a fixed monitor, not a handline). | **Fixed.** Jet-ski ṁ is 200–350 kg/s, Vj ≤ 35 m/s, V₀ 8–16 m/s, so at most about 200 kW. Hose ṁ ≤ 16 kg/s and Vj ≤ 35 m/s. The sense line no longer claims "a few kN". |
| 38 | Low | P4 | c1.pres | "Small turbojet" was used up to 80 kg/s, and the area was sized from the air alone. | **Fixed:** "A turbojet’s choked nozzle", with A sized from ṁ₀(1 + f). |
| 39 | Low | P4 | Watch 5 `more` | It said "At take-off the aircraft stands still". | **Fixed:** "At the start of the take-off run … (the static rating)". |
| 40 | Low | P4 | Watch 9 picture | The "Mach 1" label sat upstream. | **Fixed:** "Mach 1 at exit" now sits at the exit plane. |
| 41 | Low | P2, P6 | c1.net guided; Watch 8, 10 | Ram drag worked with Vj, ṁ × V₁₉ for the ram drag, and Ps₁₉ alone all got generic feedback. | **Fixed.** Named traps for each. |
| 42 | Low | P2, P6 | Watch 3, 5, 11 pictures | "ṁ at V₀" and "ram drag" collided with the box; "kN, forward is to the left" read as clipped. | **Fixed.** The inflow labels sit below the box; the header reads "Forces in kN (forward is to the left)". |
| 43 | Low | P2 | Do | "every slider position", while the phone shows buttons too. | **Fixed:** "every jet speed you try". |
| 44 | Low | P6, P2 | Watch 2, 11 | The guess's correct option echoes the narration; step 11 is a signed sum of given terms. | **No change.** The guess step is a hook (never marked); step 11 is the deliberate "add with signs" beat after steps 7, 8 and 10. Noted for the owner. |
| 45 | Low | P2 | Phone layout | Empty space under short pictures; the step 2 card sits partly under the control bar; long scrolls. | **Runtime layout: KCR-I.** |
| 46 | Low | P2 | Watch 6 | The station numbers 19 and 9 are unexplained on screen. | **No change.** The step 6 `more` defines them, and so do the unit page's symbols list. |
| 47 | — | P2 | Unit page | "A is not defined" at skills.js:177. | **Not a learner issue.** P2 loaded the page during a 1-minute window while the lane was mid-edit. The error was fixed before the commit, and check.mjs and the unit-page test cover it. |

## Round 3, final (20:30–20:36): P4, P6 verify

**Scores:**

| Tester | Clarity | Depth | Engagement | Would come back | Trust |
|---|---|---|---|---|---|
| P4 | 9 | 8 | 8 | 8 | 9 |
| P6 | 8 | 8 | 7 | 7 | 8 |

**Round-2 fixes:** P4 verified #33, #37, #38, #39 and #40. P6 verified #34, #41 and #42.

**Neither tester reported a blocker or a major.**

| # | Severity | Persona | Step / skill | Finding | Fix |
|---|---|---|---|---|---|
| 48 | Low | P4 | c1.net hose | "Water creeps along the hose so slowly…" is physically wrong: a handline's water moves at 8–10 m/s. 16 kg/s was also too much for a handline. | **Fixed.** The text now gives the firefighters' rule of thumb: the nozzle reaction is ṁVj, ignoring the water already moving in the hose. ṁ is now ≤ 12 kg/s. |
| 49 | Low | P4 | Watch 1 `more` | A "small pressure push" contradicted step 10's "nearly a quarter of the net". | **Fixed:** "small beside the gross thrust, but nearly a quarter of the net". |
| 50 | Low | P4 | Watch 9 picture | The "+3.3" label had no unit. | **Fixed:** "+3.3 kPa". |
| 51 | Nit | P4 | Watch 1 `more` | "the push it feels is the push the aircraft gets" sat next to the nacelle-drag caveat. | **Fixed:** "close to the push the aircraft gets". |
| 52 | Nit | P4 | c1.net turbojet | Vj of up to 900 m/s is high for a dry turbojet. | **Fixed:** capped at 800 m/s. |
| 53 | Low | P6 | Watch 10 | 9.5 typed twice gets "Close" twice, and the learner can't finish. | **Runtime: KCR-A** (as #4). The KCR asks to accept the answer, or show the 3-figure value, after a second rounded answer. |
| 54 | Low | P6 | c1.net rocket | The rocket message gives the answer away and never asks the learner why. | **No change for now.** The learner still has to type ṁVj. A retrieval question is an owner question (it fits the review page). |
| 55 | Low | P6 | Watch 11 picture | P6 thought the arrows were not to scale. | **No change.** They are to scale (one force scale, 1.7 px per kN). The net arrow (40.1 kN) is shorter than the bypass arrow (109.3 kN). |

## Result

**PASS.**
- **Learning gate:** N1 passed both parts on the first try.
- **Unit findings:** after round 3, no Blocker or High finding is left in the unit.
- **Runtime findings:** six High findings are in the shared runtime, not the unit: #4/#53, #5, #6/#36 and #35. They can't be fixed in this lane, so they are kit change requests A, B, C and J. The conductor decides whether the unit ships before they land.

## Design score (kit/DESIGN.md §13, §4; 3 opus reviews on the 58 frames, never Fable)

| Review | A: unit's own work (hier/cons/pol/states/motion → overall) | B: page as learners see it |
|---|---|---|
| 1 | 8/5/7/7/7 → **6.8** | 6/4/6/5/6 → 5.4 |
| 2 | 7/8/6/7/7 → **7.0** | 6/5/6/5/7 → 5.5 |
| 3 | 8/8/7/8/7 → **7.5** | 6/5/6/5/7 → 5.5 |
| 4 (2026-12-21, unit-own only) | 7/7/7/8/8 → **7.4** | not scored (shared) |
| 5 (2026-12-21, unit-own only) | 8/8/7/8/8 → **7.8** | not scored (shared) |

Bar 8: **not reached** on A (7.5) or B (5.5) within the 3-review cap.

Fixed in the unit:
- Picture styles are scoped to `svg.c1.c1` and no longer leak.
- Quantity colours: only `--q-axial` is used, for air speeds. Forces are drawn in ink weights (ram drag dashed), pressure as an ink ramp.
- No accent is baked into a picture.
- The Do bar is a neutral gauge against its threshold. The duplicate verdict is gone, V₀ is labelled, the inflow arrow is drawn to scale, and the picture is capped at 360 px.
- Step 11 uses bars to scale with short connectors.
- Step 12 is a tighter picture; the unexplained bands are gone.
- Labels that collided (steps 1, 4, 11) have been moved.
- The unit home has one primary (the next part not yet done) and no accent for "done".

Review 3's remaining A items were fixed after it, but were not re-scored because of the cap:
- the Do text size and V₀ tick;
- the home's single primary and accent;
- the label collisions;
- the step-12 bands.

Rounds 4 and 5 (2026-12-21; owner cap of 2 more unit-own rounds, opus reviewers on fresh frames, never Fable):
- Before round 4: step 4 got its own box picture (P.boxYou) with data-hi cues, so reduced motion shows the still outline; the
  "4 · Do" indent was main's centred flex column, fixed in the unit (sections and key blocks stretch); "ṁ at V₀" moved clear of the box.
- After round 4 (7.4): the Do's inflow arrow drawn whole to the speed scale, its labels spaced, and the met state solid with an
  outline; one invisible frame for the engine pictures, so the player's crop gives them one viewBox and the engine stays put;
  P.end to scale (square side ∝ √ṁ, each label under its own square, both speeds right of their tips, w 480); cues for the
  runway (step 5) and wake (step 12) sentences; a thin flight-direction arrow; "fuel" points at the core; the net bar taller;
  a zero line for the pressure bars, P₀ in a neutral grey; the home's header and parts strip full width; the Watch pill padded.
- After round 5 (7.8; not re-scored, the cap): the pressure extra drawn as its own segment with a leader, lit at sentence 3;
  labels clear of the zero line; a leader from the core label to the core jet; the jets lit on "each jet gets its own gross
  term"; P.sum's stubs only where clear of a label; the Do's added speed (Vj − V₀) drawn heavier; the net force in the box
  pictures in the net style; P.end's headline larger (its row labels stay 27 px: 23 px fails the 14 px floor at 390); the
  reset link flush with the column.

Bar 8 on every axis: reached on hierarchy, consistency, states and motion in round 5; polish was 7 before the round-5 fixes.
Not fixed, owner or shared: net thrust shown as 40.1 kN (hook) and 40.05 kN (P.end, Do), a wording call; picture labels near
13–15 px at 390 are bound by the frozen label lengths; the unit home has no "up next" tile marker (§13), same as m1's template.

Shared or template (B), filed as KCRs in the PR:
- No voice-fallback notice.
- The theme never flips (player.css paints the body with the stage); P2.
- The question card clips at 1280 and 390.
- Captions are cut mid-line.
- The Do slider and buttons are unstyled browser defaults (practice.js).
- The "NEXT" kicker uses the accent.
- Fonts come from a CDN, and the keypad shows m1's ω/θ/α/β/φ.
