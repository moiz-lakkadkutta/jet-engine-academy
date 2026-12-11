# Critique 1: Module C "Cycle analysis & engine performance"

Reviewed: `modules/03-cycle-and-performance/index.html` (398.7 KB), `exercises/`, module `README.md`, against the root README quality gate, `spec-c.md` (incl. section 14) and the sister page `knowledge-tree/index.html`.

Evidence: 30+ of the 79 shots in `/tmp/cwork/shots/` at all three widths and both themes, 50 fresh shots in `/tmp/cwork/critique-shots/` (sister page, hero after drag, 17 concept steps at wide and phone, quiz/detective/map flows, hero timeline), DOM measurements (text size, tap targets, overflow, focus order), the teaching copy of c1, c2, c3, c5, c7 in full and c4, c6, c8 to c13 in part (`/tmp/cwork/src/content.js`), and the cycle model run in Node (`models/cycle-model.js`, self-test 0 failed).

Source file names below refer to `/tmp/cwork/src/` (the build inputs).

---

## Overall verdict: NOT ready to ship. Targeted rebuild of the stage, not a total rebuild.

The bones are right and should be kept: one live cycle model behind everything, the energy-budget bar as the through-line, hook / predict / reveal / "wait, what?" pedagogy, the sheet UI (home, acts, level folding, progress sync), accurate and warm copy, and a serious hands-on track. This is a better-taught page than most textbooks.

It fails the gate on the thing the owner cares most about: the 3D engine, which is supposed to be the experience, is the weakest thing on the page. Next to the knowledge tree's glowing chrome cutaway with streamlines, this engine reads as a flat white clay model with square confetti. On a phone it is about 90 px wide and hidden under its own station chips. The fallback draws half an engine over a ghost outline. Several instruments have colliding labels, one signature demo (the slam acceleration) ends in 0.01 s with a runtime error, there is one wrong-physics prediction question, and a detective case that prints its own answer.

So: **rebuild the stage rendering, framing and phone band (P0-1 to P0-3), fix the correctness and broken-demo items (P0-4 to P0-8), then do the P1 polish.** Nothing in the information architecture, model or copy needs rethinking.

---

## Gate verdicts

| # | Question | Verdict | Evidence |
|---|---|---|---|
| 1 | Teaches in 30 s? | **Pass, with a flaw** | Hero works: sentence at 0.6 s, question + budget bar by 2.6 s, slider by 5 s (`critique-shots/hero-t600.png`, `hero-t2600.png`, `shots/wide-dark-hero.png`). One drag gives "Rowing with a big oar", bar moves 29 to 33% push, TSFC 18.9 falling to 16.6. Flaw: at BPR 11 the engine on screen gets *smaller* and at BPR 0.6 *bigger* (`critique-shots/wide-hero-drag11.png`, `phone-hero-drag05.png`), the opposite of "make the fan bigger". Spec leader lines from bar segments to the engine were cut, so the bar and the engine are not visibly tied. |
| 2 | Do, not read? | **Pass** | Every concept has 5 of 7 steps with controls (measured: intuition, engine, maths, try, check all have inputs; hook and go-deeper have none). Predict cards, stepped equations with "use my engine's numbers", toys, quizzes. Weak spots: c13 intuition is three tabs over a bar table; go-deeper is read-only everywhere. |
| 3 | Next step obvious? | **Fail (narrow)** | Normal screens have one orange pill. But after a passed quiz there are three orange Next buttons and two "Learned" toggles on screen, and the "c1 ticked off. Undo" toast sits on top of the nudge card text (`critique-shots/wide-quiz-done.png`). "In the engine" steps also add a second orange button ("See it in the engine") beside the footer Next. |
| 4 | 14-year-old and PhD both stay? | **Pass, borderline at the top** | Essentials folds Maths and Go deeper to dashed rows (measured, c7 and c13); hooks and toys are symbol-free. PhD end is real but thin: go-deeper is 100 to 200 words per concept plus a reference list, references like "Kurzke 1996" and "Hendricks and Gray 2019" are not full citations, and c13's research maths is four captioned lines. The instruments carry the depth; the text does not yet. |
| 5 | Beautiful and calm? | **Fail** | Sheet: yes (type, spacing, serif hooks, pills are on par with the tree). Stage: no. Washed-out white engine with no hot-section colour even with heat mode on, square pixel particles, a flat blue disc through the core (`shots/wide-dark-hero.png`, `wide-light-home.png`). Label collisions in the trade-off carpet (`shots/wide-dark-lab-tradeoffs.png`), T-s ("bypass x5.3" over 13/25, `shots/wide-light-lab-ts.png`), skateboard ("throw 32 N" over "push 32 N", `critique-shots/wide-c1-intuition.png`), Be-the-solver (stray orange bar over the axis title, `critique-shots/wide-c12-intuition.png`). Orange focus rectangle drawn round the H1 on every concept load (`critique-shots/wide-c1-hook.png`). |
| 6 | Perfect on a phone? | **Fail** | Engine is about 90 x 40 px in lessons and covered by three chips (`shots/phone-dark-quiz.png`, `critique-shots/phone-c1-hook.png`); controls take the band instead. c1's skateboard card makes the sheet 594 px wide in a 390 px viewport (measured `#shb.scrollWidth 594`), so the lesson pans sideways and the mode switch is cut off (`critique-shots/phone-c1-toy.png`). Station chips 28 px, desk tabs and prerequisite chips 36 px, detective case buttons 32 to 36 px wide: all under 44. Chips "19" and "9" sit on the budget labels (`shots/phone-dark-home.png`). |
| 7 | Has it been seen? | **Pass on process, fail on outcome** | The 79-shot set exists in both themes. But defects plainly visible in those shots shipped (carpet labels, half-engine fallback, phone engine size), and the build notes list keyboard pass and contrast as not done. |
| 8 | Fully immersive? | **Fail** | Wide: engine is present and reacts to the desk, but the lesson sits beside it, not over it, and in c3 / c7 / c10 the camera crops the engine or points it oddly (`shots/wide-dark-c3-intuition.png`, `wide-dark-c7-engine.png`: nacelle cut off at the left edge, lower half a grey slab). Lab: spec says the stage fills the viewport; the panel covers the right half and the engine and jet run underneath it (`shots/wide-dark-lab-engine.png`). Phone: engine is a thumbnail. Fallback: top half of a cutaway over a wireframe ghost with a stray blue block (`shots/wide-light-fallback.png`), not "still good". |
| 9 | Proud next to the best? | **Fail** | Side by side with the tree (`critique-shots/tree-wide-dark.png` vs `shots/wide-dark-hero.png`; `tree-phone-dark.png` vs `shots/phone-light-hero.png`) the module looks like an earlier, cheaper product. Both use the same three.js r147 toolset (RoomEnvironment, bloom, standard materials), so this is tuning and geometry, not a technology limit. Several toys (stick figure, piston box, roundabout circle) are below the standard of the copy that introduces them. |

Spec section 14 extras:

- Hooks felt with the body, under 25 words, returned to at the end of Maths ("So the oar was right"): **pass**, consistently and charmingly.
- Six surprises preceded by a prediction, kindly worded: **pass** ("Lovely instinct, but no.").
- Equation has plain-words twin and symbol tooltips: **pass**.
- Worked numbers match the stage: **pass** (c1: 39.3 + 12.3 + 10.1 - 35.6 = 26.0 kN matches the HUD; checked against the model).
- Quiz wrong answers teach the misconception: **pass** for wrong answers; correct answers only say "Correct." (missed teaching).
- "About" figures sourced in Go deeper: **fail**. Preset blurbs ("CFM56-7B27: about 121 kN take-off, bypass ratio about 5.1, fan about 1.55 m"), XA100 goals, EGT margin 75 K, 8 s go-around have no source line.
- Model honesty: **pass** (stated in c7 Go deeper, presets end in "-like").
- Kitchen experiments have a number, a prediction and safety first: **pass**.

---

## Physics and copy spot-checks

Checked and correct: test-stand thrust 355 kg/s x 341 m/s = 121 kN; Froude 2/(1+2) = 67%; compressor 90% polytropic at PR 30 = 84.5% isentropic; turbine PR 4, gamma 1.333 = 91.5%; optimum pressure ratio exponent gamma/(2(gamma-1)); ideal Brayton equals Carnot between T3 and T0; HP spool 0.5 x 7 x (2 pi 14,460/60)^2 = 8.0 MJ, about a 30 t lorry at 80 km/h (7.4 MJ); half a kilogram of fuel a second (26.0 kN x 18.87 mg/N s = 0.49 kg/s); T3 - T25 proportional to T4 for two choked throats; CFM56-like sea-level static 122 kN at TSFC 10.9 mg/N s (0.38 lb/lbf h) and cruise 18.9 (0.67), both realistic; LEAP-like 15.6% better.

Problems:

1. **c1 predict question is wrong as worded.** "You are rolling at 5 m/s and throw the balls backward at 5 m/s relative to you. Do you speed up?" Answer given: No. But the paragraph above put the balls in a bucket on the board. Throwing carried mass backward always speeds you up (that is a rocket). The explanation ("You caught them at 5 m/s") silently switches to balls arriving from ahead. A sharp 14-year-old will object and be right.
2. **c1 quiz Q2 is ambiguous.** "In flight, thrust falls mainly because:" with options "ram drag grows with speed" and "the air gets thinner". Both are true in flight; the stem never says "at one altitude, as you fly faster". c8's quiz then asks the altitude version, with the opposite answer.
3. **Slam acceleration surges in one time step.** `MAP.transient({kind:'accel'})` returns a 2-point trace, surged at t = 0.01 s. The worked example in c10 therefore reads "Raw slam from idle: surge after 0.01 s", and the animation is a dot that never moves. The physical story (path climbs the speed line toward surge over a few tenths of a second) is never seen.
4. **Idle T4 = 625 K** in the map model (trace at 62% N2). Real idle turbine entry is roughly 900 to 1,100 K. It is plotted ("T4/1800 K" trace), so a graduate reader will notice.
5. **Map lab vs stage mismatch, unexplained in place.** Map tiles say "T4 about 1,595 K, PR 12.43" while the HUD above says cruise 1,430 K, OPR 30. The one-line note "We look at the core alone" is in c7 but not in the Lab tab.
6. **Detective case 1 gives the answer in the case text:** "Fouled compressor after a dusty season?" (`instr3.js` line 4). Case 4 ("Leading edges look dull") and case 8 ("compressor wash") also leak.
7. Minor: c2's toy caption says "watch the coins"; there are no coins. Toast says "c1 ticked off" (internal id). HUD label "TET" on the desk but "Turbine temperature" elsewhere. Mission tile "20.2 g fuel per seat-km" is on the high side for a 737-800 (trip fuel 15.9 t for 4,500 km; typical is nearer 13 to 14 t), acceptable as "-like" but add "about".

---

## Fix list

### P0: must fix before shipping

**P0-1. Rebuild the 3D engine's look to match the knowledge tree.** (`gl3d.js`, lighting / materials / particles in `stage.js`)
- What: (a) Materials: brushed-metal casing (metalness about 0.9, roughness about 0.35, env map intensity like the tree), darker cut faces, no pure-white albedo; lower exposure so nothing clips to white. (b) Colour language on the metal itself: cold section tinted blue, combustor and turbines emissive orange to red driven by the station temperature from `CYC` (so raising T4 visibly brightens the core), with bloom on. Heat mode off = neutral metal. (c) Fan: 18 to 24 twisted, tapered blades with a spinner, not flat wedges; compressor and turbine as dense blade rows, not dot grids. (d) Flow: replace square `Points` with soft round sprites or short additive streak lines along stream tubes, blue in the bypass, orange in the core, speed proportional to V19 / V9. (e) Remove or restyle the flat translucent blue disc through the core (reads as a rendering bug); if it marks the bypass nozzle plane, draw a thin ring. (f) Jet plumes as soft additive cones whose length and colour follow V9, V19, T9, not a grey tube with rings.
- Why: gate 5, 8, 9. This is the first thing every visitor sees and it is the page's central promise.
- Target: put `wide-dark-hero.png` beside `tree-wide-dark.png` and a stranger cannot tell which page is "the cheap one". Dragging T4 from 1,300 to 1,900 K changes the core glow obviously with labels hidden.

**P0-2. Fix framing so the engine is always whole, large and truthful.** (`stage.js` scene / camera presets, hero)
- What: (a) Hero: keep camera distance fixed while BPR changes so the fan and nacelle visibly grow (core stays the same size); currently auto-fit shrinks the whole engine at BPR 11 and enlarges it at 0.6. (b) Every scene ('budget', 'matching', 'thrust', 'adaptive', 'cycle'): fit the engine's bounding box inside the visible stage rect minus HUD, desk and tool column, with 8% margin; no nacelle cut at the left edge (c7, c10, Lab Map / Detective), no engine pointing out of frame (c3). (c) Lab: compute the fit rect as the area left of the instrument panel so engine and jet are never under the panel; or make the panel a collapsible drawer so "stage at full size" is true. (d) Restore the hero's leader lines from the three bar segments to nacelle, wake and core jet (spec section 3), or tint the wake and tail in the bar's colours as the slider moves.
- Why: gate 1, 8. The hero currently teaches the opposite picture of what the words say.
- Target: at 1280, 820 and 390 px, in all 13 concepts and 6 lab tabs, engine bounding box fully inside the free stage area (assert in the Playwright script). Hero at BPR 11 shows a visibly larger fan than at 5.3.

**P0-3. Rebuild the phone stage band.** (`style.css` phone rules, `stage.js`)
- What: the band is about 390 px tall but the engine gets about 40 px of it. Give the engine at least 170 px of clear height: move HUD numbers into one line over the engine, show one slider at a time below (already tabbed), put the budget bar as a slim 10 px strip with labels only for the segment being changed, and show at most two station chips unless the lesson pins more. Chips must not overlap the engine silhouette centre or the budget labels (offset with leader ticks). Add the spec's drag-down grab strip so the learner can pull the stage to 60dvh. Consider the tree's pattern (engine on top, lesson as a bottom sheet) since it is proven on the sister page.
- Why: gate 6, 8.
- Target: at 390 x 844 the engine is at least 300 px wide and 150 px tall in every lesson, no chip overlaps another chip, a label or the bar.

**P0-4. Fix horizontal overflow on phone in c1 (and audit all toys).** (`toys.js` skateboard, `.seg` in `style.css`)
- What: the three-option switch "Standing still / Now you are already rolling / Throw only as fast as you roll" is 565 px wide and stretches the whole sheet to 594 px. Make `.seg` wrap or scroll inside itself (`max-width:100%; overflow-x:auto`) and shorten labels ("Standing", "Rolling", "Throw = roll speed"). Add `min-width:0` on the card / step flex children and `overflow-x:clip` on `#shb`.
- Target: `#shb.scrollWidth === clientWidth` for all 13 concepts x 7 steps at 360, 390 and 400 px (add to the test script).

**P0-5. Fix the slam-acceleration demo and its runtime error.** (`cyc.js` MAP.transient, `instr2.js` map draw)
- What: (a) ramp the fuel step over about 0.3 s (metering valve slew) and add a small combustor / volume lag so the un-limited slam climbs its speed line for 0.2 to 0.5 s before crossing the surge line; animate that portion in slow motion (about 5x) with the trail. (b) Fix `TypeError: Cannot read properties of undefined (reading 'w')` in the map `draw()` (`tr[k]` undefined on the first animation frame; clamp `k >= 0`). It fires on every slam, limiter on or off, at all widths. (c) Surge toast must not be hidden behind the lab panel (currently "Surge: the compressor let go an..." is cut off by it). (d) Re-check c10's worked example text after the change ("surge after about 0.3 s").
- Why: this is Act IV's signature moment and the build notes claim 0 console errors.
- Target: learner sees the dot arc up to the red line and flash; console clean; with limiter on, the path hugs the dotted limit and reaches 98% in about 6 s (already works).

**P0-6. Correct the c1 prediction and the ambiguous quiz stem.** (`content.js` c1)
- What: rewrite the predict card so the balls come from outside: "Now nobody hands you balls. They are thrown at you from ahead, arriving at 5 m/s relative to you (you roll at 5 m/s through still balls). You catch each one and throw it back at 5 m/s relative to you. Do you speed up?" Keep the answer and explanation. Make the skateboard toy's third mode show the catch explicitly. Quiz Q2 stem: "At one altitude, as the aircraft flies faster, net thrust falls mainly because:".
- Target: no physically defensible objection to any keyed answer in c1.

**P0-7. Remove answer leaks from the detective.** (`instr3.js` CASES)
- What: case 1 text to "After a dusty season." (or "Routine trend report."), case 4 to "Engine 1 seems to need less fuel than its twin.", case 8 keep (the wash is the premise) but do not name the HP compressor before the learner estimates. Move the causal story to the reveal.
- Target: no case text names or implies the module.

**P0-8. Make the flat fallback a complete, good-looking engine.** (`stage.js` 2D view)
- What: draw a full, symmetric half-section-over-half-outside cutaway (or full section), filled, with the temperature ramp along the gas path and the bypass in blue; delete the ghost wireframe and stray blue block below it. Chips must not stack on a 40 px tall core (phone: 0, 2, 3, 4, 9 only, with leader lines). Move "Showing the flat view (3D is not available here)" out from under the budget caption.
- Why: gate 8 says the fallback is a backup, spec 10.1 says "it must still be good". Anyone on an office laptop with WebGL off or a blocked CDN gets this as the whole experience.
- Target: `wide-light-fallback.png` looks like a deliberate blueprint, on par with the tree's 2D mode.

### P1: should fix

**P1-1. One orange action after a pass.** (`render.js` quiz score / nudge / toast) Remove the inline "Learned" + "Next: Brayton" row under the score; show only the nudge card, and put "Undo" inside it instead of a separate toast. Toast text uses the concept name, not "c1". Restyle "See it in the engine" as an outline button so the footer Next is the only orange pill.

**P1-2. De-collide every chart label.** (`instr.js`, `instr2.js`, `toys.js`)
- Trade-off carpet: the T4 lines collapse into one band, so the default view teaches nothing. Default to the "BPR x pressure ratio" carpet or plot at fixed FPR so T4 lines separate; label only BPR 0.5, 1, 2, 5, 8, 11 at line ends with leader ticks; move "1,500 K / 1,700 K" off the preset dots; put preset names on the opposite side of their dots; give the plot 420 px height on wide.
- T-s: move "bypass x5.3" clear of points 13, 25 and the 2 to 3 line; nudge "0" and "2" apart.
- Skateboard: stack "throw" and "push" readouts on separate lines.
- Be the solver: remove the stray orange bar over "fan pressure ratio guess"; move the "turbine minus fan power" title above the plot.
- Compressor map: speed labels off the running-line label.
- Target: an automated overlap test (bounding boxes of all SVG `<text>` in each instrument do not intersect) passes at 390 and 1280.

**P1-3. Raise the toys to the level of the copy.** (`toys.js`) The stick figure, the piston box, the plain circle roundabout and c13's bar table look like placeholders. Redraw each as a small, warm illustration with motion: skateboarder leaning and rolling with a moving ground texture; Brayton parcel with a glowing flame at step 2 and a spinning pinwheel at step 3 (matching the hook), fix "watch the coins"; roundabout with feet that visibly slip and a grip meter that is a dial not the text "grip SLIPPING"; c13 as an animated mission strip (aircraft moving out, dash, loiter, home, fuel gauge draining) rather than six static bars. Same tokens, no new hues.

**P1-4. Tie the engine to the lesson on every step.** Scrolling into Intuition should already change the stage (c3: fan and wake highlighted as the boat's oar changes; c2: the four-moves button lights the matching engine section; c5: HPC highlighted). Today the engine reacts only to its own desk and to the tapped callouts. Also show a one-line explainer the first time N1 / N2 / EGT appear in the HUD under Essentials.

**P1-5. Lessons over the engine on wide.** (`style.css` wide layout) The gate asks for lessons "floating over" the world. Let the stage run full-bleed behind a translucent, blurred sheet edge (as the Lab panel already does), or narrow the sheet to its 520 px minimum by default with a drag handle. Keep text contrast.

**P1-6. Tap targets and focus.** Station chips: 44 px hit area (keep the 28 px disc). Desk tabs, prerequisite chips, detective case numbers, segmented controls: min-height 44 px on phone. Remove the visible focus ring on the programmatically focused H1 (`h1[tabindex="-1"]:focus{outline:none}`), keep it for keyboard focus elsewhere. Do the keyboard-only pass and contrast measurement the build notes skipped.

**P1-7. Teach on correct answers too.** (`content.js` quizzes) Replace bare "Correct." with one reinforcing sentence per question (the "why", e.g. "Yes: 355 x 341 = 121 kN, and no ram drag because nothing is arriving."). 60 short lines.

**P1-8. Source the real-engine figures and deepen Go deeper.** Add a source line under each preset blurb and each "about" fact (EASA / FAA type-certificate data sheets, manufacturer fact sheets, 14 CFR 25.119 / 33.73 for the go-around and acceleration times, AFRL / GE releases for XA100). Give full citations (title, venue, year) for Kurzke 1996, Hendricks and Gray 2019, Gray et al. 2019, Kurzke and Halliwell. For c7, c10, c11, c13 add one interactive or figure in Go deeper (e.g. beta lines on the map, volume dynamics toggle, observability of the 5 x 7 problem as a singular-value bar chart) so the PhD layer is also something you do.

**P1-9. Say where the map lab's numbers come from, in the lab.** Add under the Map tab title: "Core alone, at take-off conditions: T4 1,600 K, pressure ratio 12.5. The fan does the same dance on its own map." Switch the HUD to N2 / T4 / surge margin on this tab. Raise the model's idle T4 to a believable level (add a parasitic / accessory load or an idle efficiency drop) or stop plotting T4 below 70% speed.

### P2: nice to have

- **Bundle headroom.** 398.7 KB against a 400 KB cap leaves no room for the fixes above; raise the cap or split `cycle-model.js` out (it already exists in `models/`) and load it with a script tag.
- **Scroll-spy** lags one section on phone (`shots/phone-light-c7-engine.png` shows "Intuition" underlined and in the bottom bar while "In the engine" is on screen). Use the section whose top is nearest the sticky header.
- **Wording consistency:** "TET" vs "Turbine temperature" on desks; "push / wake / heat" vs "pushes the aircraft / wake / heat out of the tail"; pick one per width.
- **Hook pictures** are 150 px line icons; a larger, slightly animated illustration per hook would lift the first screen of each concept.
- **Mission tab:** add "about" to the tiles; consider 737-800-like trip fuel nearer 13 to 14 t for 4,500 km.
- **Hardening:** use `overflow:clip` rather than `hidden` on the app shell so programmatic scrolls cannot shift the layout.
- **Home phone:** the prerequisite chip text overflows its box by 13 px (`tx 96 > 83`).
- **Real-GPU check:** frame rate has only been seen under swiftshader; measure on a mid phone after P0-1.

---

## Acceptance for critique 2

1. Side-by-side shots, module vs tree, hero and one lesson, wide and phone, dark: visual parity.
2. Engine bounding box inside the free stage area in all 19 views x 3 widths (scripted).
3. No horizontal overflow in the sheet at 360 / 390 / 400 px for every step (scripted).
4. No SVG text overlaps in any instrument at 390 and 1280 (scripted).
5. Zero console warnings or errors across: hero drag, all concepts, all lab tabs, slam accel / decel with and without limiter, detective cases 1 to 10.
6. c1 predict, c1 Q2 and detective case texts reworded; c10 worked example re-read after the transient change.
7. One orange pill per screen, including after a quiz pass.
