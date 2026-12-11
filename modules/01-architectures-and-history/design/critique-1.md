# Critique 1: "One Fire" as built

Reviewed: `index.html` (548 KB) against `design/spec.md` and the nine quality-gate questions in the course README.

Evidence: the 71 screenshots in `/tmp/arch-shots/` (named below without the `.png`), plus my own in `/tmp/critique/` (scripts `walk.js`, `probe.js`, `inter.js`, `num.js`; shots `L-{lesson}-{desktop|phone}`, `I-*`, `intro-*`). All real WebGL through SwiftShader, 1280 × 800 and 390 × 844.

## Verdict

**Not shippable. 2 of 9 gate questions pass.** The idea, the copy, the physics model and the lesson interactions are strong and should be kept. The 3D rendering, the caption layout and the phone layout are below the bar and need rebuilding, not patching. Three of the failures are faults in my own spec, not in the build; they are marked "spec fault" and the fix overrides the spec.

Not checked: frame rate on a real phone, the web fonts (the test rig blocks Google Fonts, so every shot shows fallback faces), and whether lesson a5's challenge ever shows a success state (see P1-9).

## Quality gate

| # | Question | Result | Evidence |
|---|---|---|---|
| 1 | Teaches in the first 30 seconds? | **Pass, with a P0 flaw** | The intro runs as specified: 3,840 km/h and 100% fall to 1,410 km/h and 58% in about 9 s (`num.js` log). But the morph it shows is a cloud of white speckle (`02-intro-mid-desktop-dark`), and the resting screen pairs the headline "throws air backwards at 3,800 km/h" with a readout of 1,410 km/h (`01-first-screen-desktop-dark`). |
| 2 | Something you do, with instant feedback? | **Fail** | The interactions exist and respond (a1 sliders, a3 pins, a5 dial, a11 sliders all update a live line). But the controls are clipped out of view: the caption is a 504 px scroll box holding 680 to 1,050 px of content, with no scroll cue (`L-a1-desktop`: second slider hidden; `L-a2-desktop`: answer chips hidden). On phone the box is 226 px for up to 965 px (`L-a1-phone`). |
| 3 | Next step always obvious? | **Fail** | First screen passes. In lessons the only forward button is a grey outline reading "Skip to: Fighter" or "Skip to: Fuel" (`L-a5-desktop`, `I-a12-reheat`), which reads as leaving, not continuing. The eyebrow says "4 OF 14" while the pill says "0/13". |
| 4 | A 14-year-old and a PhD both stay? | **Fail** | Copy and depth layering are good (`06-detail-lesson-desktop-dark`). But lesson 1 opens with a nine-engine efficiency chart, "best standing still: Turboshaft", a Mach lever and "kN·s" (`L-a1-desktop`). On phone the dial is labelled 1 to 9 and the everyday hook sits below the challenge, out of sight (`L-a1-phone`). |
| 5 | Beautiful and calm? | **Fail** | Grey block haze behind every engine (`01-first-screen-desktop-dark`, `10-exploded-desktop-dark`); speckle clouds (`L-a11-desktop`, `02-intro-mid-desktop-dark`); the jet drawn as a solid grey pipe running off screen (`L-a1-desktop`); colliding rail labels (`09-morph-mid-fast-desktop-dark`); flat cyan heat view (`11-heat-reheat-desktop-dark`). |
| 6 | Works perfectly on a phone? | **Fail** | 226 px reading window; overlapping tap targets on pins (26 px apart) and dial nodes (33 to 41 px apart) (`05-deep-section-phone-dark`); close button 8 px from the edge with its ring touching it (`12-compare-phone-dark`); Notebook, Compare and Studio hide the engine completely (`13-capstone-feedback-phone-dark`). |
| 7 | Has it been seen? | **Pass** | 71 shots at three widths and two themes, plus fallback and extras. Note that several shipped with defects visible in them, so "seen" did not yet mean "fixed". |
| 8 | Fully immersive? | **Fail** | The camera ends up inside the fan in a11's gear step (`I-a11-gear`); the engine runs off the right edge in a8 (`L-a8-desktop`); exploded view barely separates (`I-a13`); the fire the module is named after is hidden by an uncut core cowl in the hero pose (`01-first-screen-desktop-dark`). |
| 9 | Proud next to the best? | **Fail** | The 2D fallback (`x01-fallback-free-desktop-dark`) currently looks more finished than the 3D. That is the wrong way round. |

## Fix list

Each item gives the change wanted and the shot that proves it. "Re-shoot" means the same name as today; new shot names are given where none exists.

### P0: must fix before anything ships

**P0-1. Remove the grey block haze.** A low-resolution blurred pass (bloom mip or ground-shadow blob) is being upscaled without filtering and shows as stacked grey squares behind every engine.
- Change: bloom threshold to 0.9 or above so only emissive parts bloom; render bloom at half resolution or better with linear filtering; replace the ground blob with one soft radial sprite (512 px texture, max alpha 0.35).
- Proof: `01-first-screen-desktop-dark`, `10-exploded-desktop-dark`, `L-a11-desktop` show a smooth background with no visible squares at 400% zoom.

**P0-2. Remove dither speckle everywhere.** Shell cross-fades use screen-door transparency, which leaves clouds of dots in the intro, mid-morph, spools view and on the turbojet casing.
- Change: no stippled alpha anywhere. Fade shells with true alpha (`transparent`, `depthWrite:false`, sorted) or, better, scale them out of the parent as the spec's "slow clay" asks. In spools view hide casings completely (opacity 0, `visible=false`) and show only rotors.
- Proof: `02-intro-mid-desktop-dark`, `08-morph-mid-desktop-dark`, `09-morph-mid-fast-desktop-dark`, `L-a11-desktop`, `L-a11-phone` show zero isolated dots; also shoot the intro at t = 6, 7, 8 s.

**P0-3. The jet plume must be gas, not a pipe.** At the turbojet the plume is an opaque silver cylinder that runs off the right edge under the speed lever.
- Change: additive, unlit, soft-edged cone; alpha falls from 0.6 at the nozzle to 0 at its end; length capped so it ends at least 24 px inside the safe rectangle; colour from the temperature ramp.
- Proof: `L-a1-desktop`, `L-a4-desktop`, `L-a5-desktop`, `L-a1-phone`.

**P0-4. Fix the framing failures.**
- a11 "Two shafts + gear": the camera is inside the fan and the caption sits on white blades. Use the same side pose as the other three layouts, fitted to the safe rectangle.
- a8: the engine is cut off at the right edge and covers the lever label. Fit engine plus load inside the safe rectangle.
- Extend selfTest 9 to walk every lesson step, not only named poses, and to fail if any mesh bound crosses the caption column.
- Proof: `I-a11-gear`, `L-a8-desktop`, plus phone versions of both.

**P0-5. Rebuild the lesson caption so the Try-it is always in view (spec fault).** I specified hook, readouts, body, challenge, deeper link in one column. It does not fit.
- Wide: the caption shows, without scrolling at 1280 × 800: eyebrow, title, hook (max 3 lines; clamp with "more"), two readouts, the Try-it card *with its controls inside the card*, and the nav row. Body text and the scorecard move behind the existing "Open the full lesson" link. No scroll box on the stage at all.
- Remove the fade-out truncation of half-visible lines.
- Add to selfTest: every challenge control of every lesson is fully inside the viewport on arrival at all three sizes.
- Proof: all 13 `L-{id}-desktop` shots show every slider, chip and button of the challenge.

**P0-6. Rebuild the phone lesson sheet (spec fault).** A 226 px window is not a reading surface.
- Sheet default height `min(52% H, 440px)`; rail shrinks to 56 px.
- Order: eyebrow, title, hook (2 lines, tap to expand), Try-it card with controls, then readouts inline in the card's feedback line. Body moves to the Notebook.
- The Try-it controls must be visible without scrolling the sheet at 390 × 844.
- Proof: all 13 `L-{id}-phone` shots.

**P0-7. Make "next" read as next.** (spec fault in part: "Skip to" was mine.)
- Label is always "Next: {title}". Before the challenge is done it is outlined; after, filled orange. Never "Skip to".
- When a lesson has steps, the button reads "Next step: {name}" and the step dots sit beside it, visible, each 44 px.
- Eyebrow becomes "LESSON 4 OF 13 · ACT I · BEGINNER"; the Studio's becomes "CAPSTONE".
- Proof: `04-lesson-stage-desktop-dark`, `04-lesson-stage-phone-dark`, `L-a5-desktop`.

**P0-8. No placeholders, no contradictions on screen.**
- a3 readouts start on station 2 ("15 °C", "1×"), never "–". Proof: `05-deep-section-desktop-dark`, `05-deep-section-phone-dark`.
- First screen at rest: title becomes "Same fire. Bigger, slower push. 42% less fuel." once the morph ends (the 3,800 line is only true during the first 5 s). Proof: `01-first-screen-desktop-dark`.
- "same push / Thrust" in mono is removed as a readout; replace with a 14 px line under the two readouts: "Thrust: unchanged". Proof: same shot.
- a1: the rail says "jet 3,400 km/h" while the readout says 1,440 km/h. Hide the rail's jet label and curve in a1 and a2 (see P0-9). Proof: `L-a1-desktop`.
- a12: the card says "fan about to stall" while the line under the slider says "Fan: happy". One source of truth. Proof: `I-a12-reheat`.
- Free play: the title "42% less fuel" stays while the readout shows 128% at Mach 2.5. In free play the title becomes the engine name and one line of what it is for. Proof: `09-morph-mid-fast-desktop-dark`.

**P0-9. Progressive disclosure of the chrome (spec fault).** Lesson 1 shows everything.
- a1, a2: rail shows nodes and names only; no chart, no peak label, no jet line; lever hidden; explode and heat hidden.
- a4 introduces the lever; a5 introduces the chart; a13 introduces explode; a12 introduces heat. Each appears with a single 600 ms pulse and a one-line caption.
- Free play and returning learners get everything.
- Proof: `L-a1-desktop`, `L-a2-desktop`, `L-a4-desktop`, `L-a5-desktop`.

**P0-10. Phone tap targets.**
- Station pins: de-overlap to at least 48 px centre to centre on phone and 40 px on desktop, using two rows with leader lines; 4 and 45 must never touch. Update selfTest 13 from 26 px to these values.
- Dial on phone: keep digits out; show three-letter names under alternate nodes or make the rail scroll-snap with the current name large. Nodes 8 and 9 at least 44 px apart.
- Close button: 16 px from the right edge, focus ring fully inside the viewport.
- Proof: `05-deep-section-phone-dark`, `01-first-screen-phone-dark`, `12-compare-phone-dark`.

**P0-11. Bring the engine up to "museum cutaway".** Today it reads as untextured plastic.
- Blades: compressor and turbine rows are real aerofoil instances with thickness and twist, visibly attached to discs. No floating diamonds. Fan blades at least 6% thick at the root, wide chord, with a dark leading-edge strip and a titanium material (metalness 1, roughness 0.35 to 0.45).
- Materials: at least four distinct metals (fan titanium, compressor steel, hot-section nickel with heat tint, painted nacelle with a polished lip). Environment map intensity high enough that curved parts show a horizon line.
- Cut faces: enamel colour by zone as the art direction says, not white rims and a black slab.
- The cutaway must expose the combustor and turbines in the hero pose, with the combustor visibly glowing. This is the "one fire"; it has to be the brightest thing on screen.
- Detail pass on the plain cones: flange rings with bolt circles, struts, an exhaust cone with a seam.
- Proof: `01-first-screen-desktop-dark`, `01-first-screen-phone-dark`, `L-a5-desktop`, `I-a12-reheat` (low-bypass with a visible flame), plus one close-up `hero-closeup-desktop-dark`.

### P1: should fix

**P1-1. Heat view.** Flat unlit cyan loses the form and is nearly one colour. Keep lighting, tint by temperature at 70% mix, and stretch the ramp so the compressor reads teal to yellow, combustor white, turbine orange. Add a small legend, "15 °C to 1,600 °C". Proof: `11-heat-reheat-desktop-dark`, `11-heat-reheat-phone-dark`, `I-heat-turbofan`.

**P1-2. Exploded view.** Modules barely separate and the nacelle stays on. Separate every group by at least 12% of engine length, lift the nacelle halves away, and fit the whole train in the safe rectangle. Proof: `10-exploded-desktop-dark`, `10-exploded-phone-dark`.

**P1-3. Whittle model.** Rebuild with a double-sided centrifugal impeller with curved vanes, ten reverse-flow cans with elbows, and a single-stage turbine; same materials as P0-11. The a9 generator load in a8 needs the same care (it is a ribbed cylinder with three pins). Proof: `x06-whittle-desktop-dark`, `L-a8-desktop`.

**P1-4. Rail label collisions.** "best at…", "jet … km/h" and the context pill overlap each other and the curves. Give the jet label a solid `--stage` plate and place it above the dashed line; when it would come within 8 px of the peak label, move it below the node line. Context pill sits left or right of the peak label, never over it. Proof: `09-morph-mid-fast-desktop-dark`, `11-heat-reheat-desktop-dark`, `01-first-screen-desktop-dark`.

**P1-5. Instructions that describe the interface.** a7's "The pill sits above the dial handle" goes; put an "Ignite" button inside the Try-it card. Same for a12's reheat toggle and a8's load switch. Proof: `L-a7-desktop`, `I-a12-reheat`.

**P1-6. Quiz feedback.** One wrong answer reveals every explanation, including the right one, and the right option gets no mark. Show only the chosen option's explanation; let the learner try again; on the right answer show a tick and the accent border. Proof: `07-detail-quiz-desktop-light`, `07-detail-quiz-phone-dark`.

**P1-7. Phone immersion in Notebook, Compare and Studio.** The engine vanishes. Keep a 160 px live stage strip pinned at the top of these views on phone (the Studio's choice must be seen as an engine, not a 2D thumbnail). Proof: `13-capstone-feedback-phone-dark`, `12-compare-phone-dark`, `06-detail-lesson-phone-light`.

**P1-8. Compare chart.** Points are unlabelled, GE9X's label sits on a marker, and the 2020 point is clipped at the right edge. Label every point (≤ 10 in a group) with leader offsets, pad the x-axis to 2030, and make the selected point drive the stage engine. Proof: `12-compare-desktop-dark`, `12-compare-desktop-light`.

**P1-9. a5 challenge wording and success.** "…but stop at Geared fan: the engines beyond it have no nacelle, and they are the next lesson" is a rule, not a task. New copy: "Drag the dial left from Turbojet. Watch fuel per push fall. How low can a fan in a nacelle take it?" Success at Geared: tick plus "56% of the turbojet's fuel. Further left the nacelle has to go: next lesson." I did not see a success state fire in my run; confirm it does. Proof: new `I-a5-done-desktop`.

**P1-10. Theme decision.** Keep the stage dark in both themes, as the sibling tree and spec §1.3 say; glow and heat need it. But then be consistent: in the light theme the phone sheet is dark while the Notebook is cream (`01-first-screen-phone-light` is pixel-identical to dark). Rule: anything floating on the stage is dark; any full reading surface (Notebook, Compare, Studio, search) follows the theme. Add a 24 px soft shadow where the light Notebook meets the stage. Proof: `06-detail-lesson-desktop-light`, `01-first-screen-phone-light`.

**P1-11. Units.** a1 shows jet speed in km/h in the readout and m/s on the slider. Use km/h in Beginner lessons everywhere; m/s only in the maths part. Replace "kN·s" on the home scorecard with "Push per kg of fuel: 61 (turbojet 34)". Proof: `I-a1-slider`, `03-home-free-desktop-dark`.

**P1-12. Reheat claim.** The path table says "half as much thrust again for about four times the fuel"; §9.4 says "about three times the fuel for under half as much". The page showed 52 to 56 kN across my states. Pick one wording from the model's own dry and wet numbers at take-off and use it in both places. Proof: text check in selfTest 18.

### P2: nice to have

- **P2-1.** Time rail: label every merged tick group with its decade, not only the handle. Proof: `x05-time-rail-desktop-dark`.
- **P2-2.** Studio verdict: the "can't" list is six near-identical grey sentences; group them ("Five fan engines: too fat to go supersonic"). Proof: `14-capstone-feedback-wrong-desktop-dark`.
- **P2-3.** Chip rows in Compare wrap raggedly; make groups a segmented control and questions a 2 × 2 grid. Proof: `12-compare-desktop-dark`.
- **P2-4.** Scramjet and ramjet shells are bare tubes; add the inlet spike detail, fuel struts and a visible shock pattern in the ribbons. Proof: `I-scram`, `L-a7-desktop`.
- **P2-5.** Hook vignettes are 40 px line doodles that add little; either animate them once on arrival or drop them and give the hook the width.
- **P2-6.** Page weight is 548 KB against a 520 KB target; P0-5 and P0-9 remove caption content from the stage, which should pay for the P0-11 geometry.

## What is good and must survive the rebuild

- The opening idea and its numbers: 3,840 to 1,410 km/h, 100% to 58%, in nine seconds.
- The everyday hooks (balloon, teaspoon and oar, platform 4, bicycle gears).
- The napkin model and its 28 check rows; the live feedback lines.
- The Notebook's maths steps and depth chips (`06-detail-lesson-desktop-dark`).
- The Studio's structure and verdict scoring.
- The 2D section drawing (`x01-fallback-free-desktop-dark`): use its clarity as the target for the 3D cut faces.

## Counts

P0: 11. P1: 12. P2: 6.
