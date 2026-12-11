# Module 07 "Staying cool" – critique punch list

Reviewed: `modules/07-heat-transfer-and-cooling/index.html` against the README 9-question gate and `work/h-spec.md`.
Method: real WebGL (SwiftShader) at 1280x800 and 390x844, light and dark; hook played end to end with a wrong prediction; every chapter opened at Hook / Intuition / Try it; sliders, quiz, level filter, view modes, "Solve it for me" exercised; all lesson text dumped (`critique/text.txt`); physics spot-checked through `__jeaH.phys`.
Screenshots: mine are in `work/critique/` (prefix `d-` desktop dark, `l-` desktop light, `p-` phone dark, `pl-` phone light, `c-d-` first load). Older ones are in `work/shots/`.

## Verdict against the gate

| # | Question | Verdict |
|---|---|---|
| 1 | Teaches in 30 s | Partly. The predict-then-flip idea is right, but step 1 auto-advances after 4 s, the melt is tame, and the screen is cluttered. |
| 2 | Do, not read | Partly. Intuition and Try-it are mostly real, but 10 of 12 Hooks and all 12 Go-deeper beats are text only; ch 9 and ch 12 Try-it are redirects. |
| 3 | Next step obvious | Yes. Next-up cards, nudges and prev/next all work. |
| 4 | 14-year-old and PhD | Copy yes (it is the best thing on the page). Units no: kelvin everywhere with no Celsius. |
| 5 | Beautiful and calm | No. The hero blade looks like a CAD placeholder; the stage carries a dock, a readout card, labels and a thermometer at once. |
| 6 | Phone | Works, no horizontal scroll, but the stage is a 300 px strip buried in labels and chips; 30 tap targets under 44 px. |
| 7 | Seen | Yes. |
| 8 | Fully immersive | No. Ch 2, 9, 10 (and 6) show the default blade doing nothing related; ch 5 camera is an orange blur; rig scene is hard to read. |
| 9 | Proud | Not yet. Words and physics are world class, the 3D world is not. |

What must be kept: the lesson copy and analogies, the "Wait, what?" surprises, the PHYS library (selfTest 59 pass, 0 fail), predict cards, quiz explanations, the tug-of-war widget, the level filter, the Python exercises. The rebuild is of the 3D world, the stage chrome and the lesson layout, not the content.

Numbers checked and correct: 22.3 g/s x 80 blades = 3.1% of 57 kg/s; diminishing returns 574 / 152 / 64 K per 20 g/s; no-coating flow 34.2 g/s (a third more); tau = 1.4 s; sigma T^4 = 0.74 MW/m2; 33,536 g; pre-swirl 72 K; Bohn Nu 193 against 2,387; laminar h = 8 W/m2K at 5 m/s; flame emissivity ratio about 30.

---

## P0 – must fix, breaks the bar

### P0-1 The hero blade is not a turbine blade (Q5, Q8, Q9)
Where: Scene A, `GEO` in `build/40_two.js`, `buildA` in `build/50_gl.js`. See `c-d-hook-t3.png`, `d-h3-hook.png`, `d-h2-intu.png`, `d-h5-intu.png`, `l-views-heat.png`, `d-h9-intu.png`.
What is wrong:
- Section is a NACA 4-digit thickness on a shallow sine camber line, twist only 14 degrees root to tip, 10% taper, 48 points round the loop. From the default camera it reads as a flat slab with coloured bars; edge-on (`d-h3-hook.png`) it is a thin plate; in Heat view (`l-views-heat.png`) it is a bent sheet with a knife-sharp nose.
- Cavities are straight-sided boxes that do not follow the wall (`d-h1-hook.png`): large dead gaps between passage and skin, so "wall 1.2 mm" points at something several times thicker.
- Platform is a plain rectangular slab far bigger than the blade; fir-tree is a crude extruded zigzag; in some poses a translucent ghost column hangs under the platform (`d-h3-hook.png`, `d-h2-intu.png`).
- Film holes are flat blue ellipses floating on the skin (`d-h11-intu.png`).
- The blade floats alone in a void: no neighbours, no disc rim, no casing, no sense of gas direction.
What to do:
- Rebuild the section as a real HP turbine rotor profile: about 100 to 110 degrees of turning, thick rounded leading edge (radius about 8 to 10% chord), maximum thickness about 20% chord near 25 to 30% chord, thin trailing edge with a pressure-side cut-back slot, concave pressure side, strongly convex suction side. Define it with two splines (suction, pressure) through a leading-edge circle; use at least 96 points round the loop and 24 span stations.
- Real stacking: stagger about 25 to 30 degrees more at the tip than the root, slight lean, a squealer tip (recessed rim with dust holes).
- Derive every passage by offsetting the outer loop inward by the wall thickness, then splitting with webs, so walls are visibly uniform. Leading-edge passage follows the nose radius.
- Platform as a curved parallelogram (the annulus sector) with fillet into the aerofoil, damper pocket, shank and a three-lobe fir-tree with rounded lobes, mirrored both sides.
- Film holes as real inclined holes (dark elliptical breakouts, fan-shaped where "shaped"), with short cool streaks downstream in Heat view.
- Context: two ghosted neighbour blades and a slice of disc rim and casing at low opacity, fading out; gas streaklines entering at the right angle and turning through the passage. This makes it a world instead of a part.
- PBR materials: brushed nickel for metal, matt cream ceramic for TBC with visible thickness at the slice, emissive ramp driven by temperature, one soft key light and rim light. Add bloom on the high tier so 1,600 K actually glows.

### P0-2 The stage is cluttered and the blade is the smallest thing on it (Q5, Q8)
Where: all blade chapters at 1280x800. See `c-d-hook-t3.png`, `d-h1-hook.png`, `d-h9-intu.png`.
What is wrong: the control dock is about 730 x 200 px, larger than the blade (about 250 x 420 px). Lesson column, dock, readout card, thermometer rail and three to four label pills all compete. In slice poses the dock covers the lower half of the model (`d-h1-hook.png`, `d-h8-try.png`).
What to do:
- Collapse the dock to one 56 px row: cooling switch, flow slider, a view segmented control, and "More". Move TBC / Film / Ribs / Slice / Explode / Motion / Reset into "More" or into per-chapter contextual chips shown only when that chapter uses them.
- Shrink the readout card to status chip + thermometer with three labelled ticks (gas, metal, coolant) and the metal number; put heat flux, effectiveness and coolant out behind a tap.
- Make the safe rectangle exclude the dock, and frame the model to fill at least 70% of the safe height in every pose.
- During the hook, hide the dock completely (the spec says the switch lives there only after the hook). It currently duplicates the lesson's disabled switch with an enabled one (`c-d-hook-t3.png`).

### P0-3 3D labels sit on top of what they name (Q5)
Where: `paintLabels` in `50_gl.js`. See `d-h12-intu.png` ("Leading edge: hottest spot" and "Pin fins" over the passages), `d-h3-hook.png`, `d-h2-intu.png`, `p-h12charts-a.png` (two pills cover a third of the phone stage), `p-h6try.png` (label under the thermometer rail).
What to do: place labels in the margins outside the model's screen-space bounding box (left or right gutter, sorted by y), with a thin leader ending in a dot on the feature. Maximum three at once on desktop, one on phone (the feature the current beat is about). Fade labels while the camera moves. Hide labels for internal features when the view is Solid or Heat (`l-views-heat.png` labels "Ribs" on an opaque blade). Never let a label overlap the readout, dock or thermometer.

### P0-4 Several chapters have no world of their own (Q8)
Where and evidence:
- Ch 9 thermal management (`d-h9-intu.png`, `l-h9-flight.png`): stage shows the small default blade with blade controls while the lesson is about oil and fuel loops.
- Ch 2 (`d-h2-intu.png`): lesson is a flat-plate boundary layer; stage shows the blade with "Ribs" and "Pin fins" labels.
- Ch 10 Measure it (`d-h11-intu.png`): a black blade on a near-black stage, blade cooling controls still shown; the liquid-crystal colour play is barely visible.
- Ch 5 film cooling (`d-h4-try.png`, `l-h4intu-picked.png`, `pl-04-ch5-film.png`): camera is so close the blade is an orange blur with blue blobs; nothing is recognisable.
- Ch 8 and 12 rig (`d-h6-intu.png`, `d-h10-intu.png`, `l-h10-ride.png`): grey untextured blocks, cropped, hard to tell disc from stator from shaft; one or two labels only.
What to do:
- Ch 9: build a simple engine cutaway scene (fan, core, gearbox, oil tank, fuel-oil exchanger, air-oil cooler) with oil and fuel drawn as glowing tubes whose colour is temperature and whose particle speed is flow, driven by the flight-phase slider. Remove blade controls from the dock here.
- Ch 2: reuse the blade but fly to the suction surface and draw the boundary layer as a translucent growing sheet with velocity arrows, laminar to turbulent transition moving with the slider; or a flat plate floating in the gas path. The lesson slider must drive it.
- Ch 10: make the perspex model translucent and lit, in a wind-tunnel box; colour front sweeps over it with the time slider; hide Cooling/TBC/Film/Ribs.
- Ch 5: pull the camera back to show one row of holes across about a third of the span with visible jets (ribbon or volumetric sprites) that lie down at M 0.5 and lift off at M 2, with the wall colour beneath responding. Check the pose at both viewport sizes.
- Rig (ch 8, 12): colour-code rotor (warm metal), stator (cool grey), air cavities (tinted translucent volumes); cut a clean half section; label disc, bore, shroud, rim seal, pre-swirl nozzle, gas path; frame the whole thing inside the safe rectangle.

### P0-5 The same quantity shows different values on one screen (Q2, Q4, Q9)
Evidence:
- Ch 1 Intuition (`d-h1-intu.png`): tug-of-war "Metal temperature 1,400 K" beside stage readout "Hottest metal 1,370 K".
- Ch 1 Try it (`d-h1-try.png`, `p-h1try-coat300.png`): staircase metal 1,375 K, readout 1,373 K; with 300 um coating staircase 1,178 K, readout 1,272 K (phone) or 1,346 K (desktop, mid-lag).
- Hook step 5 (`d-hook-step-5.png`): staircase metal 1,250 K, hook says "metal 1,300 K", readout 1,518 K (still soaking).
- Heat flux: readout 1.2 MW/m2, ch 1 "In the engine" 1.7 MW/m2 ("seventeen hundred suns"), Try it 2.36 MW/m2.
- Coolant-side h: ch 1 worked example 5,700 x 1.2 = 6,840 W/m2K; ch 4 rib lab and the march give 4,499 W/m2K for the same blade.
- "Hottest metal" comes from the 1D span march (peak at 97% span, near the tip) while the 3D label says "Leading edge: hottest spot" and ch 6 text says "near the tip".
- The hottest-metal number is printed up to four times at once in the hook (hook tile, readout, thermometer, status chip).
What to do:
- One source of truth per screen. While a lesson widget is driving the blade, the stage readout must display that widget's own result (same function, same inputs) and be relabelled to match ("Metal, hot face"). No lag on the number, lag only on the colour.
- Make the hook staircase use the hero's parameters (film on, hc = 4,499 x 1.2) so it lands on 1,300 K, and draw the film step.
- Use one coolant-side h (4,500 with ribs, as in the spec table) in every chapter, and recompute the ch 1 worked example and the "1.7 MW/m2 / seventeen hundred suns" line to match whatever the readout shows, or say explicitly "with no film; the film takes it down to 1.2".
- Resolve tip versus leading edge: either give the hero map a chordwise term so the peak sits on the leading edge near the tip and say so, or rename the label "Leading edge: highest heat load".
- In the hook show the metal number once in the lesson card and once on the thermometer; drop the readout card until the hook ends.

### P0-6 The first 30 seconds undersells itself (Q1)
Where: hook steps 1 to 3 (`c-d-hook-t3.png`, `d-hook2-picked-a.png`, `d-hook3-off-6000.png`, `pl-hook2-picked-a.png`).
What is wrong:
- Step 1 ("This blade should not exist.", 40 words) auto-advances after 4 s (`60_boot.js` line 9) and there is no Back button. On first load I never saw it; a learner gets about a third of the way through the sentence.
- After predicting, the feedback reads "You said (a). Here is what happens:" followed by "You said (a). Flip the switch and watch the thermometer." (duplicated line).
- A wrong prediction is never acknowledged; the result card just says "Answer (c)".
- The melt is weak: the blade fades to translucent cream, no glow, no visible sag or droplets, no sound of drama. Readout shows "Heat flux 0.0 MW/m2" while the wall is absorbing heat fastest.
- Kelvin only. "1,900 K" means nothing to a newcomer.
- The stage switch in the dock is live while the lesson switch is locked, so "predict first" can be bypassed.
What to do:
- Never auto-advance text. Keep "Next" as the only way forward and add "Back" on every step. If motion is wanted, let the camera move, not the copy.
- Fix the duplicate line; after the flip say "You guessed (a). Most people do. It is (c): ..." or "You called it."
- Make the failure unforgettable: emissive ramp to white with bloom, thermometer line visibly crossing a labelled "melts here" tick, tip sagging and droplets streaming aft, a brief camera push-in, a counter "1.9 s". Under reduced motion show the before/after stills.
- Show Celsius beside kelvin on first use and offer a K / C toggle remembered in storage ("1,900 K, about 1,630 C: hotter than lava").
- Show transient heat flux honestly, or hide that row while cooling is off.

### P0-7 Hook and Go-deeper beats are walls of text in a narrow scrolling column (Q2, Q5)
Evidence (`critique/text.txt`, beat table): Hook beats have 170 to 330 words and no interactive in 10 of 12 chapters (only ch 1 has tappable pictures). Go-deeper is 150 to 310 words, zero interactives, in all 12. Each chapter is 6,000 to 8,300 px tall inside a 486 px column showing about 700 px, so about ten screens of scrolling per chapter while the 3D world sits idle. The beat tabs are cut off at "Go de" with no scroll hint (`d-h1-hook.png`); the chapter chip strip is cut mid-word ("ays", "Veins in the b").
What to do:
- Turn each beat into a paged card that fits one screen without inner scrolling: one idea, one picture or control, "Next". Use the stage as the picture: each "Wait, what?" should trigger a stage change (for example ch 4 "rough on purpose": ribs appear and coolant particles start tumbling; ch 3 "hotter on the outside": surface colour jumps when the coating toggles).
- Give every Hook one small thing to do within the first screen (a predict card, a two-state toggle, a tap-to-compare).
- Give every Go-deeper at least one manipulable figure for PhD readers (for example fin-efficiency curve with a draggable mL, Biot-number slider, coupling-stability map for ch 11).
- Beat tabs: fit all seven (shorter names or a stepper "3 / 7 The maths" with prev/next), and add edge fades with chevrons to the chapter strip.
- Consider letting the lesson card widen to about 600 px for charts, or let charts pop out over the stage.

### P0-8 Heat view shows nothing (Q4, Q8)
Where: view mode Heat. `l-views-heat.png`, `d-h8-try.png`.
What is wrong: a blue-white-red diverging map from 900 to 1,900 K puts every metal temperature near white, so the blade is a featureless pale sheet and the platform is saturated blue. The one view meant to answer "where is it hot?" has no answer in it.
What to do: use a sequential incandescence or inferno-style map scaled to the metal range (about 1,000 to 1,450 K, with the limit marked on the colour bar), give the hero map visible structure (hot leading edge, hot tip, cool streaks behind film rows, cooler mid-chord over the serpentine), draw isotherms as thin light lines, and add a hover/tap probe that reads the local temperature.

---

## P1 – should fix

1. **Empty first state of "The march" (ch 6 Intuition).** `d-h12-intu.png`: 110 px of blank canvas, grey cells and one dot. Draw the full picture ghosted from the start (the 20 cells outlined on a mini blade, gas profile curve above, coolant token at the root with its first staircase), or auto-run the first three steps then hand over. Also link the stepping to the stage: highlight the current span station on the 3D blade.
2. **Goals already met at load.** Ch 4 rib lab shows "Your best: 22.3 g/s. This design works." before the learner touches anything; ch 6 mission 1 is pre-answered ("22.3 g/s. You have just done the hands-on exercise by hand."); ch 8 rim seal shows a tick at the default 50% (`l-h6try-rim.png`). Start each lab in a failing or wasteful state (as ch 1 does with no coating) so there is something to achieve.
3. **Ch 9 Try it is a redirect** (35 words, one button) and **ch 12 Try it** is a checklist pointing back to the Intuition lab. Give each its own task: ch 9 a full-flight mission with a scored outcome (fuel never above coking limit, oil in limits, least cooler drag); ch 12 a "match the rig data" exercise (fit the Nu-Ra exponent to given points).
4. **Ch 8 Intuition has no predict and "In the engine" is 31 words; ch 6 "In the engine" has no interactive.** Add a predict ("which slice of the air budget is biggest?") and let tapping a slice light that path on the rig.
5. **Staircase chart defects** (`d-h1-try.png`, `d-hook-step-5.png`, `p-03-ch1-try.png`): "1,900" overprints "hot gas"; value labels sit on the line; the coating column keeps full width at 0 um; no film step is ever drawn though the spec's picture is gas, film, coating, metal, coolant; the y-axis has no unit. Fix label placement, collapse zero-thickness layers, add the film step, add "K".
6. **Chart A in ch 6** (`l-h12charts-a.png`): "1,300 K", "limit" and "metal" labels collide at the hot-spot marker. Move the limit label to the axis and the hot-spot value to a callout.
7. **Film widget rendering** (`l-h4intu-picked.png`): side and top views are blocky pixel columns; the "wall feels (T_aw)" strip is almost invisible in light theme. Draw the jet as a smooth filled path with a gradient, and give the wall strip a bordered, labelled colour scale.
8. **Cavity lab field** (`l-h10-ride.png`, `p-h10-lab.png`): stair-stepped edges against the shaft and rim; numbers written "7.1 x 10^12". Clip to circles with anti-aliasing and render at device pixel ratio; use real superscripts.
9. **Rib-feature diagram in ch 4 Intuition** (`d-h3-intu.png`): orange arcs and blue circles with no legend. Label "main flow", "separation bubble", "reattachment: best cooling here".
10. **Status chip wording.** "Short life: creeping and rusting fast" (`d-h1-hook.png`): nickel alloys oxidise, they do not rust. Use "Short life: creeping and oxidising". It also appears on entering ch 1, 3 and 5 before the learner has done anything; add a one-line stage caption explaining why ("coating removed for this chapter").
11. **Level naming.** The level menu offers "Beginner" but the module's lowest chapter is tagged "Intermediate" although it "needs only school physics" (`l-level1.png`). Tag ch 1's Hook and Intuition as Beginner so the filter and the promise agree.
12. **Kelvin only throughout.** Add the K / C toggle from P0-6 to the top bar and apply it to every readout, chart axis and tile.
13. **Phone stage** (`p-01-hook.png`, `pl-hook2-picked-a.png`, `p-h6try.png`, `pl-04-ch5-film.png`): module title truncates to "St..."; blade is about 100 px tall and mostly platform; status chip truncates ("Short life: cree...") and in light theme is orange text over an orange blade; readout chips overlap the rig; seven icon-only buttons with no labels; thermometer rail has no tick labels. Drop the title in favour of the chapter number, frame the aerofoil only (crop the root), keep one status chip on a solid background, put labels under icons or use a labelled overflow sheet, and label the thermometer ticks.
14. **Tap targets under 44 px on phone**: top-bar buttons 40 px, chapter chips and beat tabs 36 px, "Builds on" links 32 px (30 controls in ch 1). Raise all to 44 px.
15. **"Mark as learned" is available without attempting the quiz** (`l-quiz-wrong.png`). Offer it after the last question, or label it "Skip and mark as learned".
16. **Thermometer rail** (`c-d-hook-t3.png`): no scale, no tick labels, "melts here" tick is a faint 1 px dash. Label 900, 1,300 limit, 1,600 melts, 1,900.
17. **Uncooled metal reads above the gas** (model gives 1,932 to 1,941 K against "Gas 1,900 K" because of the span profile). Label the gas row "Gas (mean)" or clamp the display.

## P2 – polish

1. Large empty area under the hook card on desktop (`d-hook3-off-6000.png`); vertically centre the card or let the staircase preview live there.
2. Tile grids orphan one tile (3 + 1) in ch 3 and ch 12 (`d-h5-intu.png`, `l-h10-ride.png`); use 2 x 2.
3. Ch 3 Intuition opens with tiles reading "0 K drop across the coating / 0 K metal benefit" while the paragraph above quotes 125 K and 262 K; start the slider at 150 um or reword.
4. Ch 7 liner tile (`d-h7-intu.png`): "Flame side" is a flat translucent plane; add a volumetric glow and visible radiation rays so "light is a heat source" is seen.
5. "First blades 4%" in the ch 8 air budget against "3.1% of the core's air" in the dock: say "about 3 to 4%" in both.
6. `aria-describedby="hkSwN"` stays on the hook switch after the hint text is emptied.
7. No search on the module page (README section 0 asks for forgiving search); a small "find a term" box over chapters and glossary symbols would help PhD readers return.
8. Light theme: readout card and dock stay dark over the dark stage (by design), but the light lesson sheet against them is a hard edge; add a 1 px inner border and soften the sheet shadow.
9. Explode view (`d-h5-intu.png`) separates layers into flat curtains; explode along the local normal with thickness shown so coating, bond coat and metal read as shells.
10. Add a short "what you can now do" recap with one applied task at the end of each act (for example "estimate the metal temperature of this unfamiliar blade from four numbers").
