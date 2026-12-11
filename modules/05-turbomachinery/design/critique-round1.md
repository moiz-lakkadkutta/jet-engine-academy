# Critique: "Spinning blades" (module 05, turbomachinery)

Reviewed build: `/tmp/turbo/build/index.html` (443 KB) against `/tmp/turbo/spec.md` and the quality gate in `/home/user/jet-engine-academy/README.md`.

**Overall verdict: not publishable yet.** The teaching content, copy, physics and quiz feedback are strong. The shell around them is not at the bar: the hero is not beautiful in its default mode, the first screen is cluttered at every width, the 820 px layout is broken, one interaction traps the learner, and the shared chart kit collides labels in almost every chart. Six of nine gate questions fail.

How it was checked: `shot.js` on home, m1, m4, m9, m11, lab, analogies (1280 and 390, dark and light), plus my own Playwright scripts for the ghost drag, stall, mode/view/frame switches, all scenes m2 to m13, 820 x 900, no-WebGL, the newcomer walk through m4 on phone, every widget of m1, m4, m6, m9, m11 and the lab on phone, m2/m4/m12 widgets on desktop, a full quiz run and mark-as-learned. Evidence is in `/tmp/turbo/crit`, `/tmp/turbo/crit2`, `/tmp/turbo/crit3` (file names quoted below).

Caveat: all 3D was rendered by SwiftShader (software). I could judge composition, geometry, labels and layout, not real-GPU frame rate or final material quality. Fonts were fallbacks.

## What is good (keep it)

- `__turbo.selfTest()`: 54 passed, 0 failed, 0 skipped. No console errors on any route tested.
- Physics spot checks against the spec, all correct:
  - Stalled at Vx 109 m/s: gauge 1.28x. Hand check: phi 0.363, psi 0.551, psi_eff 0.303, eta 0.785, PR 1.284.
  - Full flow Vx 250: 46.3 kg/s (density drop included, correct), PR 1.00, insight "Too much air".
  - Turbine widget at psi 1.0, U 450: work 203 kJ/kg, exit swirl 0.0 deg, Soderberg 92.3% (spec 0.923), drives 5.08 compressor stages.
  - Meanline preset 1: U 266.6, psi 0.332, PR 4.15, dT0 164.5 K, stage 1 tip 0.2262 / hub 0.1132, PR 1.280, DF 0.360, M tip 1.16, power 3.31 MW. Matches spec rows 24 and 25.
  - Stadium gate: critical ratio 1.85, plateau about 57 kg/s.
- Copy: hooks, analogy lines and "Wait, what?" boxes are warm, short and correct (m1 rain, m4 bike gear, m5 tea cup, m11 spinning coin, m12 swing and flag).
- Quiz: every option shows its own explanation, wrong answers can be retried, score line and Next up card work, progress ring advances.
- DOM audits (home, m4, 390/820/1280): no text under 14 px, no target under 44 px, no horizontal overflow.

## Verdict per quality-gate question

| # | Question | Verdict | Evidence |
|---|---|---|---|
| 1 | Teaches in the first 30 seconds? | **Pass on desktop, fail on phone and 820** | Desktop: ghost drag runs, gauge goes 1.35 to 1.43, insight line changes (`crit2/desk-ghost.png`). Phone: headline overlaps the model, coach mark covers the slider label, and the reveal card covers the whole stage and gauge at the moment of stall (`crit2/phone-stall.png`). 820: stage is a 60 px thumbnail (`crit2/pane-home.png`). |
| 2 | Something you do, not read? | **Pass, with defects** | Every concept checked has predict-first plus widgets. But on phone the controls sit a full screen below the picture they drive, and the first widget of lesson 1 opens showing "NaN". |
| 3 | Next step always obvious? | **Fail** | Next up, Start, prev/next are good. But the phone part stepper is seven unlabeled dots with a clipped label ("Intuitio", "In the e", "The mat", "Check y"), the current concept chip is dimmed so it looks disabled, and in Fan mode on home the deck covers the mode switch so the learner cannot get out. |
| 4 | 14-year-old and PhD both stay? | **Pass, marginal** | Copy and levels work. For the default "New to this" profile, m4 shows three stacked "(Advanced) ... Show anyway" stubs each with its own header and a "See it in 3D" button: clutter, and the Try-it game is hidden. |
| 5 | Beautiful and calm? | **Fail** | Default compressor hero reads as a grey drum with flat translucent shards. Headline over blades. Chart labels collide in nearly every chart. Turbine arrows fly across the sheet. |
| 6 | Works perfectly on a phone? | **Fail** | Visible 3D is about 20% of the viewport with the insight text over it (spec D7 asks 30%). Widget controls off-screen from their charts. Stepper clipped. Map labels collide. |
| 7 | Has it been seen? | **Fail** | The defects below are visible in the required screenshots; 820 px was evidently never looked at. |
| 8 | Fully immersive? | **Fail on phone and 820, marginal on desktop** | Desktop: stage fills the left, lessons float. Phone: the world is a 170 px strip. 820: 60 px. Several scenes (m7, m9) are unreadable. |
| 9 | Proud next to the world's best? | **Fail** | Not yet. Fan mode and the lesson copy are at the bar; the default hero, phone layout and chart polish are not. |

## Fixes, ordered by impact

### Must-fix (blocking publication)

**1. Rebuild the compressor hero look.** `70-stage3d.js` (compressor mode, materials, `welcome` pose).
Wrong: at the welcome pose the picture is mostly a blank grey hub drum and casing; blades are thin, flat, translucent-looking quads; the 45%-opacity inlet guide vanes sit in front like panes of glass and hide the rotor (`crit/desk-dark.png`, `crit/desk-dark-m4.png`). In m2 (0/0 view), m7 and m9 the blades read as shards (`crit2/MS1.png`, `MS4.png`). Fan mode shows the same engine can look good (`crit2/MS4.png` bottom right).
Fixed means: a stranger says "compressor" within two seconds. Rotor blades visibly cambered and thick enough to catch light (draw t/c about 2x for display, smooth normals, rounded leading edge highlight); rotor clearly brighter than stator; guide vanes either opaque and darker or removed from the welcome pose; hub darker than blades so blades are the subject; blade ring fills at least 60% of the safe rectangle; no blade drawn as a single flat facet in any scene pose.

**2. Home first screen: separate headline, model and controls.** `00-head.html` (`#headline`, `.scrim-top`), `41-hero.js` (welcome pose / safe rectangle).
Wrong: on desktop the serif headline and sub-line sit on top of the blades and the sub-line runs under the 3D "U" label (`crit/desk-dark.png`). On phone the two-line headline lies across the model (`crit/phone-dark.png`). In light theme the same.
Fixed means: headline on a solid or strongly scrimmed area with no geometry behind any glyph; the model's safe rectangle starts below the headline block on phone and to the right of it (or below it) on desktop; contrast of headline at least 7:1 everywhere.

**3. 820 px (pane) layout is broken.** `00-head.html` `.pane` rules, `40-ui.js` layout.
Wrong: the flight deck (about 250 px, not the 120 px row in the spec) plus mode switches cover the whole stage; the model is a 60 px thumbnail behind the buttons and the headline is hidden under the deck (`crit2/pane-home.png`, `crit2/MX.png` middle).
Fixed means: at 820 x 900 the stage shows at least 300 px of unobstructed 3D, the deck is one 120 px row, headline fully readable, mode switch not over the model. Add 820 x 900 to the screenshot set.

**4. Fan mode traps the learner on home.** `#deck`, `#stctl` in `00-head.html`; fan deck in `41-hero.js`.
Wrong: in Fan mode the deck grows (Hub/Mid/Tip row) and covers the Compressor/Fan/Centrifugal/Turbine switch. Playwright could not click "Centrifugal": "`#deck` intercepts pointer events" (`crit2/desk-mode-fan.png`).
Fixed means: `#stctl` is positioned from the deck's live top (or the deck has a fixed height in every mode); every mode button is clickable in every mode at 1280 x 800, 820 and 390.

**5. Turbine mode: arrows off the screen.** `70-stage3d.js` arrow scale, turbine pose.
Wrong: at 500 m/s the fixed 0.5 units per 100 m/s scale makes arrows longer than the view box; they run across the lesson sheet and under the deck, labels are lost, and on home the camera sits inside the blade row with the headline over white blades (`crit2/home-click-turbine.png`, `crit2/MS1.png` bottom right).
Fixed means: arrow scale chosen per mode so both triangles fit inside the safe rectangle with labels; arrows and labels clipped to the stage, never drawn over `#sheet` or `#deck`; on home, a mode switch uses a whole-machine pose.

**6. Velocity labels: V is missing in 3D, collides in 2D.** `70-stage3d.js` line 146 on; `60-stage2d.js`.
Wrong: U is drawn from the tip of W to the tip of V, so the "U" pill lands exactly on the "V₁"/"V₂" pill. In 3D you see only U, W₁, W₂ (every desktop shot); in the unwrapped view it reads "U√₁" (`crit2/MS2.png`). The lesson is about V = W + U and V is unlabeled.
Fixed means: U label at the middle of the U shaft; V and W labels at their tips, offset outward; all six labels visible and non-overlapping at the welcome, m1, m2 and m6 poses in both views.

**7. Reveal card hides the thing it celebrates.** `#reveal` in `10-body.html`, styles in `00-head.html`.
Wrong: on stall the card drops over the centre of the stage on desktop and over the entire stage, gauge and slider on phone (`crit2/desk-stall.png`, `crit2/phone-stall.png`). The learner never sees the stall cell or the gauge fall.
Fixed means: stall visual plays unobstructed for about 1.5 s, then the card appears inside the sheet (top of the sheet body) or as a slim bar that covers neither the blades nor the gauge. Stall cell (red reversed particles) clearly visible in the shot.

**8. Phone: give the world more room and stop writing on it.** `.phone` rules in `00-head.html`.
Wrong: measured at 390 x 844, half snap: top bar 0 to 52, insight text 148 to 224 over the model, deck 223 to 371, sheet from 371. Unobstructed 3D is about 96 px; total 3D strip 170 px (20% of the viewport; spec D7 asks 30%) (`crit/phone-dark-m1.png`, `crit/phone-light-m9.png`).
Fixed means: insight line moved into the deck (one or two lines under the gauge row), nothing but labels drawn over the model, at least 250 px of clear 3D at half snap. The m9 "train" scene must be legible on phone or swapped for a simpler pose.

**9. Phone part stepper.** `#stepper` in `40-ui.js` / `00-head.html`.
Wrong: seven grey dots plus one label that is clipped at the right edge: "Intuitio", "In the e", "The mat", "Check y" (`crit2/phone-m4-new-1.png` to `-5.png`, `crit2/q-390-learned.png`). Dots carry no meaning.
Fixed means: either a scrollable row of seven short text chips (Hook, Idea, Engine, Maths, Try, Deeper, Check) with the current one filled, or "2 of 7 · Intuition" with a progress bar and prev/next arrows. No clipped text at 390 px.

**10. Phone widgets: control and picture must be on one screen.** Widget frame in `40-ui.js`; W4b, W11b, W6b, W4a, meanline.
Wrong: "Stall or surge?" stacks two charts (about 600 px) and puts the throttle slider a full screen below; same for "Soften the fall" and "The stadium gate" (`crit3/M-m4.png`, `M-m11.png`, `M-m6.png`). Dragging the slider, you cannot see what it does. That breaks the point of the widget.
Fixed means: at 390 x 844 with the sheet at full, the primary chart and its primary slider are both fully visible while dragging (shorter charts, tabs between phase plane and time trace, or a sticky control bar at the bottom of the sheet). Verify with a screenshot taken mid-drag for each of these five widgets.

**11. Shared chart kit: labels collide everywhere.** Chart axes helper in `40-ui.js`; each chart widget.
Wrong, all visible on both phone and desktop:
- y-axis title printed on top of the top tick in every chart ("Pressure rise Ψ" over 0.8, "Pressure ratio" over 14, "Total pressure ratio" over 2.3, "Frequency (Hz)" over 9000, "Mass flow" over 80).
- Compressor map: speed-line labels 60/70/85/80% overlap each other and the working line; "SM 22.0%" clipped at the right edge; a stray "10" beside it (`crit2/phone-m4-new-2.png`, `crit3/MD.png`).
- Lab exercise A: "nozzle balance" bar and label drawn over the 70% and 85% lines, "60%" cut off (`crit3/M-lab.png`).
- W4b/W11b: "throttle" label hidden under the annulus ring; Ψ/Φ/J legend jammed on the axis.
- Campbell: "40 vanes" over "plate mode"; "first twist" over "first bend" (`crit3/MD.png`).
- Stage shaper: triangles drawn over the cascade, "Loading ψ" over the 0.6 tick.
Fixed means: axis title sits above the plot area with 8 px clear of the top tick; every label has a collision pass (nudge or leader line); nothing clipped by the widget edge; 85% speed line either labeled at its top end or dropped. Zero overlapping text in screenshots of all 29 widgets at 390 and 1280.

**12. Rain runner opens broken.** `50-widgets-a.js` W1a (`run` used before it is set, line 18).
Wrong: first widget of lesson 1 shows "apparent angle NaN°" and "umbrella wet" while standing still under an upright umbrella, and the "rain (ground)" label is clipped to "rain (gro" (`crit3/M-m1.png`).
Fixed means: `run` and `tilt` initialised to 0; at rest it shows 0.0°, 8.00 m/s, "dry"; label fully inside the widget at 358 px. Add a self-test: no widget chip contains "NaN", "undefined" or "Infinity" on first render.

**13. Meanline calculator on phone.** `54b-lab.js`.
Wrong: nine stacked text boxes, then results two screens further down, while the task says "everything updates as you type" (`crit3/M-m9.png`). You cannot see any result while editing. m9 copy still says "press Run" (`31-content-b.js` line 168).
Fixed means: a sticky summary strip (PR, ΔT₀, red-flag count, tiny annulus) stays visible while inputs are edited; inputs in a two-column grid with steppers or sliders for ψ, R, stages; copy reads "Load the textbook case. Find the one red flag."

**14. Flat (unwrapped) view defects.** `60-stage2d.js`.
Wrong: particles pile into vertical "barcode" columns at fixed x (`crit2/MS2.png`, `MS3.png`); the note "Showing the flat view. Your device could not start 3D." appears and stays even when 3D works and the learner picked Unwrapped or was demoted for speed; on phone no-WebGL home the labels sit on the headline (`crit3/MX.png` right).
Fixed means: particles recycle with random phase so no columns form; note only when 3D truly failed, otherwise "3D was running slowly, so this is the flat view. Try 3D again" with a button; note cleared on return to 3D.

**15. Performance watchdog demotes permanently on one-off hitches.** `70-stage3d.js` line 227 to 229.
Wrong: walking m2, m3, m5, m6, m7, m8 in one session stepped the tier high, medium, low, then flat, and stayed flat for the rest of the session (`crit2/t5.js` output). This was software rendering, so it may not happen on a real GPU, but the logic counts frames during lazy mode builds and camera flights.
Fixed means: ignore frame times for 1.5 s after a mode build, route change or tab becoming visible; require a sustained slow average before dropping to flat; offer the way back (see 14). Test on a real mid-range phone.

**16. Current concept chip looks disabled.** `#rail` chip styles.
Wrong: when the current concept is above the level ceiling, the 60% dimming also applies to the current chip: pale orange with grey text (`crit/desk-light-m4.png`, `crit2/phone-m4-new-0.png`).
Fixed means: current chip always full-strength accent with `--on-accent` text; the level dot alone signals "above your level".

**17. Collapsed parts are cluttered.** `40-ui.js` part rendering.
Wrong: a part above the ceiling shows a full header (chip, title, "See it in 3D") and then a second dashed row "(Advanced) The maths. Show anyway" (`crit2/phone-m4-new-5.png`). Three in a row for a newcomer in m4.
Fixed means: one row per collapsed part as the spec says, no "See it in 3D" until opened, friendlier label ("The maths · Advanced · Show"). For "New to this", Try-it parts whose basic task is level 1 or 2 stay open.

### Should-fix (do in the same pass)

18. **Deck comfort bar changes width with its caption** (380 px at design, about 260 px when the text is longer; `crit/desk-dark.png` vs `crit2/desk-stall.png`). Fix the bar width; put the caption on its own line.
19. **HUD triangle labels**: "Δ swirl" touches V₁/V₂ on desktop; on the phone mini triangle (96 x 72) labels are unreadable and "Δ swirl" is clipped to "Δ swi". Phone mini: draw arrows only, no text, with a visible "tap to enlarge" affordance.
20. **Coach mark covers the Air flow label and value** on desktop, phone and 820. Place it above the slider row with a pointer, or below the track.
21. **"Close the triangle" (W1b)**: the triangle uses about a quarter of the canvas, the V₁ label sits on the dashed line, and sliders are labelled "(keyboard)". Scale the triangle to fill the canvas, enlarge the drag handle to 44 px, rename sliders "Angle of W" and "Length of W".
22. **Fan blade widget (W1c)**: blade outlines run through the "65% span" and "U 126 m/s" text. Give the section its own column.
23. **Turbine widget (W6a)**: three blades per row in a large empty area and triangle glyphs too small to read ("V₂/W₂" collide). Draw five blades, triangles at least 80 px with separated labels.
24. **m7 scene** shows a jumble of plates, no visible tip gap or leakage; **m9 train** reads as a cheese grater. Re-pose m7 on two or three blade tips with the gap and red leakage ribbon obvious; give m9 a casing ghost and fewer, thicker blades.
25. **Stall on the gauge is undramatic**: 1.35 to 1.28 while the text says "Pressure collapses". Keep the numbers (they match the spec) but show the peak: a ghost needle or tick at the pre-stall 1.50 and a "-15%" tag, so the fall is seen.
26. **Sheet translucency on phone at full snap** lets the 3D bleed through the header and rail. Make the sheet opaque at full snap.

### Nice-to-have

27. After a quiz question is answered correctly, the remaining options stay live; disable or mute them.
28. "Learned" toast overlaps the prev/next buttons on phone; move it above the Next up card.
29. Analogies cards show raw ids ("Concept m1"); show "Idea 1 · Triangles" as a link.
30. Home list rows on phone: title wraps to three lines beside the level chip and minutes; put chip and minutes on their own line under the title.
31. `__turbo.setHero({vx})` does not sync the slider thumb or readout (test API only).
32. File is 443 KB against the spec's 150 to 300 KB budget (A6). Accept and update the spec, or trim.
33. The level chip is repeated on the part header and on each quiz card ("Beginner" twice in a row); drop one.

## Suggested order of work

1 to 9 (hero and shell) first, since they decide the first impression at every width. Then 10 to 13 (widgets on phone, chart kit, the NaN, meanline). Then 14 to 17. Re-shoot home, m1 Intuition, m4 map, m6, m9 calculator, a wrong quiz answer and the lab at 1280, 820 and 390 in both themes, and re-run this review.
