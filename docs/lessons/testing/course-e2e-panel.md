# Whole-course end-to-end persona panel: merged findings

Run 2026-12-14 on `main` 25b2c86. Seven Fable testers (see `personas.md`) each walked the course from the hub as a new learner, each in its own git worktree and gstack browser, for about 15 minutes of wall time. The raw reports are in `/Users/moizp/jet-panel/e2e/<P>/` (screenshots) and the workflow journal.

**Coverage gap:** gstack's headless browser has no WebGL, so every 3D page ran its 2D fallback. The 3D stages were not judged. The only console errors anywhere were these WebGL failures. All 22 pages returned 200. No page text tried to instruct the testers.

## Scores (1–10)

| Persona | Clarity | Depth | Engagement | Come back | Trust | Finding the way |
|---|---|---|---|---|---|---|
| P1 ADHD beginner | 7 | 8 | 8 | 5 | 7 | 3 |
| P2 phone, 16 | 7 | 8 | 8 | 6 | 6 | 3 |
| P3 undergraduate | 8 | 8 | 8 | 8 | 6 | 4 |
| P4 expert | 8 | 8 | 8 | 7 | 6 | 4 |
| P5 keyboard, 200% zoom | 7 | 8 | 7 | 5 | 7 | 3 |
| P6 teacher | 8 | 8 | 9 | 8 | 7 | 4 |
| P7 non-native | 6 | 8 | 8 | 7 | 6 | 4 |

Pages score well one at a time (depth and engagement 7–9). Moving between pages scores 3–4 from every persona, and trust in the numbers scores 6–7.

## Blocker

| # | Finding | Who | Suggested fix |
|---|---|---|---|
| 1 | **The story dead-ends after the first chapter.** Foundations, Architectures, Thermofluids, Turbomachinery, Heat transfer and the Transients Lab have no course bar; their only exit is "Back to the knowledge tree". On the hub, 9 of 13 chapters (including Chapter 1) are plain text, "Not yet in the new course". Testers reached chapters 2–5 only by typing URLs from the README. Controls' bar says "Next: Transients Lab", and that page has no way out. | all 7 | Make every hub row a link now; put the course bar (Hub, Prev, Next) on every page the bar links to |

## Major

| # | Finding | Who | Suggested fix |
|---|---|---|---|
| 2 | **Hub "Continue" goes to the wrong place.** "Continue: Calculus · Chapter 1" opens `knowledge-tree/#c=f2`; no card opens, and the tree suggests a different next step ("Anatomy of a gas turbine", or "Tensor calculus", 12 of 13). Foundations, hub and tree give three different "what next" answers. Foundations' "This tool unlocks (b1)" chips all land on the tree home. | P1 P3 P5 P6 P7 | Continue deep-links into the chapter lesson (`modules/00-foundations/#f2`); one ordering |
| 3 | **Numbering and names disagree.** The tree tour ends "Start module 1: Meet the engine" (Architectures); the hub's Chapter 1 is Foundations, which calls itself "Module 1"; Thermofluids is "MODULE 02 · WAVE 2" holding "five chapters"; Cycle is hub Chapter 4 but "MODULE C · WAVE 3" and "ACT I"; the tree has "six legs", the hub seven acts. Levels use three scales (Beginner…PhD, Essentials/Student/Researcher, A1/F1). "Lesson 1 of 13" and "1 OF 14" on one page. | P1 P2 P3 P6 P7 | One vocabulary from the hub (chapter, act, lesson, level); internal ids out of learner copy |
| 4 | **"Engine Lab" from chapter 4 is the Workbench calibration view.** It shows an internal note, "Known gap, accepted by the owner on 12 December 2026… best reachable score is 2 / 4", so the task can't be won. It's a cliff (about 36 design fields, "HPC SM", "VSV reset") one lesson after the basics. The friendly lab at `/simulator/lab/` is linked from nowhere, and two pages are titled "Engine Lab". | P1 P2 P4 P6 P7 | Send chapter 4 to `/simulator/lab/` first; reword the gap for learners; a guided first task |
| 5 | **"One engine" is four or five engines.** ESN 011 (307 kN) in the tree and Engine Lab; "CFM56-7B-like" 26 kN cruise in Ch 4; an unnamed 117 kN airliner in Transients; "Narrow-body (CFM56/LEAP class)" 114 kN in the Workbench; a 12,000 rpm, 1,900 K blade in Heat transfer. ESN 011 numbers also disagree: Foundations fan radius 1.50 m against JetRef `fanD` 2.82 m; Lab cruise 39.4 kN and 15.73 against JetRef 40.05 and 15.36. | P2 P3 P4 P6 | Load the ESN 011 deck everywhere, or name the engine and condition beside every headline number |
| 6 | **Physics errors an expert would catch.** (a) Heat transfer: with cooling off, metal climbs to 1,939 K in 1,900 K gas. (b) Ch 4 Brayton: "ideal T3 761 K" from 288 K beside "real T3 723 K" from cruise 247 K, so real sits below ideal. (c) Foundations advanced: corrected speed uses static θ 0.759, not fan-face total (≈0.857 at M 0.8). (d) Foundations: "444.8 kN, about a third more than take-off" is 45% more. (e) Lab cruise surge margin −1.4% with no comment; BPR 9 → 11 worsens TSFC without a hint that FPR must fall. | P3 P4 | Fix each; (a) clamp wall to gas temperature, (b) use 247 K |
| 7 | **Ch 3 Cycle c6 shows conflicting numbers for the same dials:** header 26.0 → 27.1 kN; the worked example says T5 776 K and TSFC 18.87 while the live steps say 703.6 K and 18.16; fan size 1.70 m vs 1.52 m; "cooling follows turbine temperature" but reads 7% at both 1,430 and 1,700 K. | P3 | Show FPR; one fan-size definition; the worked example uses live numbers |
| 8 | **Thermofluids opening copy contradicts its readouts:** "Twice as fast… half the area" beside 34 → 53.5 m/s at 64% area, or 34 → 113 m/s. | P1 P2 P6 | Compute the wording from live values |
| 9 | **Ch 5 Turbomachinery lesson tabs do nothing on click.** `#rail` has only a keydown listener; `bindSheetButtons` is bound to `#sin`, which doesn't contain the rail. | P3 | Bind clicks on `#rail` |
| 10 | **Foundations (2D fallback) invisible hotspots hijack taps.** 13 `button.hs` at opacity 0 with pointer events over the lesson stage: tapping the fan tip in "Find it on me" jumped to tool 2 or tool 5; Back didn't return. | P2 | Disable hotspots while a lesson is open |
| 11 | **200% zoom is unreadable** (640×400): Foundations lesson body is a 50 px window onto 685 px; Ch 2 landing text overlaps; tree readouts collide. | P5 | Below about 500 px height, one scrolling column |
| 12 | **Focus drops to the page body after most primary actions** (tree Start/Next, Foundations Lock in, quiz Check, Mark as learned, Ch 2 try-it, Ch 4 predict, every Engine Lab number field). Tab order puts 13 hotspots before the lesson; no skip link on Foundations, Ch 2, Engine Lab. | P5 | Move focus to the new heading or result; hotspots after the lesson |
| 13 | **"Learned" is self-declared and leaks.** 1/4 on the quiz still allows "Mark as learned"; one "Got it" on a three-line tree card marks chapter 2 "1/13" before it's opened. | P2 P6 | Tie learned to the quiz or Try it; keep the tree's self-report separate |
| 14 | **Decimal comma silently misread.** Engine Lab `11,5` became 115 and ran; Foundations `2,52` marked wrong with a misleading hint. | P7 | Accept a comma as a decimal, or reject it clearly; range-check |
| 15 | **Units and symbols change page to page:** TSFC written four ways; K and °C on one page; bar and kPa; Mach three ways; v, V and U for speed; "Η THERMAL" reads as H; numbers touching units ("408.4m/s"). | P4 P7 | One written form per unit, from the glossary |
| 16 | **Wrong feedback text:** Ch 2 "Same push for 1.0 times less power" even at 100 kg/s; tree tour "up 0.5 times" for a 1.5× rise and "up 42 degrees" with no unit; Foundations "249.3 m/s, under a third of the tip" is 59% with CFM56 selected; Ch 4 energy split 33 + 7 + 59 = 99. | P5 P6 P7 | Compute the wording from the numbers |

## Minor (grouped)

- **Foundations:** the unit chain can trap you (all tiles grey, no undo, target unit never stated); quiz Q3 asks about torque and watts before they're taught; task 2 repeats the worked example verbatim; tour numbers read mid-animation (192%, 6.4 L/s).
- **Phone (390 px):** Foundations labels overlap ("1 rad" over "408.4 m/s"), title truncates, two Back buttons, Next under the bottom bar, sheet light while stage dark.
- **Keyboard:** progress code dialog ignores Escape and Enter; Engine Lab focus ring nearly invisible; calibration sliders step 0.0001 with no `aria-valuetext`; quiz radios ignore arrows; 22 px beat dots; heading levels jump.
- **Difficulty spikes:** Ch 4 lesson 1 is Intermediate (TSFC, choked); Ch 5 "New to this" opens on Euler triangles; Thermofluids "8 to 12 hours".
- **Wording:** many idioms ("flat out", "an MOT", "stays put", "Lovely instinct, but no"); "Welcome back" on a first visit; internal ids "(b1)", "T4", "frac", "pts"; "Tap any symbol" assumes touch; Thermofluids "Most people guess that" never says you were wrong.
- **Numbers:** spool-up "seven seconds", "about five", 4.1 s measured; Workbench "Cruise" preset is max rating (N1 104.9%); 100,000 lbf with 19,800 lb/h implies SFC 0.2; Architectures scramjet at M 0.8 shows T3 −80 °C.

## What worked (agreed by several testers)

- **Feedback that names the mistake:** "You used the diameter", "That is kg per hour", "min²? Something is upside down", "the half belongs to kinetic energy". (all 7)
- **Predict first, then play:** the 408 m/s guess, Thermofluids locking the rig until you commit, the knowledge-tree tour. (P1 P2 P6)
- **Progress:** survives reloads and page changes, and the progress code rejects junk with a clear message. (all 7)
- **Arithmetic inside each page holds:** testers hand-checked 408 m/s, 890 kN, 50 MW, the 26.0 kN thrust build-up, the 980 Pa drop and the Ch 5 Euler example. (P3 P4 P5 P7)
- **Good keyboard pages:** Ch 4, Ch 5 and Transients move focus to new headings and announce slider values with units. (P5)

## The one change, per persona

- P1, P2, P3, P5, P6: course bar on every page, and Continue opens the actual next lesson.
- P4: one ESN 011 deck everywhere, or name the engine on screen.
- P5: one scrolling column at 200% zoom, and focus to new content.
- P7: one glossary enforced everywhere, and number inputs that accept a decimal comma.
