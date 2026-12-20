# Foundations: design critique 1

> **History note (2026-12-20):** this file is kept as a record. ESN 011's numbers on the page and in the notebooks have since moved to JetRef (`kit/reference/`) in Lanes 2a and 2b, so figures quoted here (for example the 3.0 m fan, 2.5 kg/s take-off fuel and the 20.27/D² + 1.5 D cost) may no longer match. JetRef and the built page are the source of truth.

Reviewed in headless Chromium (SwiftShader WebGL) at 1280×800 and 390×844, OS light and dark: home, f1 (all seven beats), f3, f5, f6, f9, f10, f11, f13, a Try-it, a quiz, the capstone, lab, search, map, view and depth. Not checked: motion (stills only), real GPUs, f2/f4/f7/f8/f12 visuals (copy only). Screenshots are in `/tmp/f-review/`; names below are relative to it.

**Verdict: not at the bar.** The copy, numbers and simulations are good and should be kept. The 3D, the lesson-panel layout and the home first-run flow should be rebuilt, not patched. The builder's own `selfTest()` also fails "Chrome area" at 1280×800 (49 to 54% against a 46% budget).

## P0: must fix

**1. Rebuild the 3D engine and props.** `01-home-desk-dark.png`, `10-f1-b0-desk-dark.png`, `20-f3-b1-desk-light.png`, `20-f6-b1-desk-light.png`, `20-f10-b1-desk-light.png`, `20-f9-b1-desk-light.png`
- Compressor and turbine rows are radial sticks, the fan blades are flat untwisted planks, the pylon is a box, the wing is a slab, the combustor is an orange torus, and nothing has contact shadow or reflection. The f6 prop is a white plank on a grey cube, f10 is unreadable white blobs on a slab, and f9 is dots plus a cylinder.
- The model contradicts the teaching: f3 says the blade is twisted 32°, and the blade on screen has no twist.
- Fix: one authored engine, built to be looked at.
  - Fan: 18 wide-chord blades lofted from five sections, stagger 36° at the hub to 67° at the tip, with camber and a thin leading edge.
  - Compressor and turbine: lofted aerofoil rows on visible discs and drums, with stators attached to the casing.
  - Nacelle: a real lip and wall thickness, with one flat accent-tinted cut face.
  - Pylon: a swept aerofoil fairing with a faired wing underside. Remove the floor grid under the engine.
  - Materials: titanium (metalness 0.9, roughness 0.35), composite fan case (0.1, 0.6), hot section a warm nickel colour.
  - Lighting: RoomEnvironment intensity about 1.0, one key light with soft shadows on a ground disc, ACES tone mapping at exposure 1.0.
- f6, f10 and f11 must reuse that fan blade (rooted in its disc slot), not separate primitives.

**2. Rebuild the lesson panel: content sits in a keyhole.** `10-f1-b1-desk-dark.png`, `20-f6-b4-desk-light.png`, `38-f10-drawing-desk-dark.png`, `sheet-phone-0.png`
- On desktop the body is 432×454 px while the content is up to 1,260 px tall. The header (pill, two-line 30 px title, eyebrow, tabs) takes 190 px on every beat.
- The Campbell diagram, the A3 drawing and "Wrap the radius" are all cut off at first sight. On phone the body is about 230 px of 844.
- Fix:
  - After the Hook, collapse the header to one 48 px row: glyph, question at 16 px/600 on one line with ellipsis, beat tabs on the right. Move the level pill and "test me" into an overflow menu.
  - Panel width 480 px (wide). Body at least 600 px tall.
  - Split each beat into steps of one screen each, paged with Next. One idea, one interaction per step, no inner scroll at 1280×800.
  - Big instruments (Campbell, the drawing, the notebook) open as a "focus" view: 880 px wide on desktop, full sheet on phone, with the stage dimmed behind.
  - Phone: half snap at 58%, and the same one-row header.

**3. Home first run is broken at the moment that matters.** `01-home-phone-dark.png`, `04-home-reveal-desk-dark.png`, `05-home-reveal-bottom-desk-dark.png`
- Phone: the slider ticks and the "Lock in" button are below the fold.
- Desktop: the reveal is appended under the old slider and buttons, below the fold, with no auto-scroll.
- The hero number renders as 14 px "408" with "m/s" on its own line.
- The spec's same-card swap, count-up and tip arc are missing.
- Fix:
  - Reveal replaces the slider and buttons in the same card (250 ms).
  - "408 m/s" in mono 56 px counting up over 900 ms, with the guess shown as a ghost marker ("you: 210").
  - Camera pushes to the fan and draws the tip arc.
  - Phone: drop the lede and set the H1 to 22 px so the question, slider and button fit at half snap.

**4. Home guess scale.** `01-home-desk-dark.png`
- Labels sit on two staggered rows that read as collisions, "sprinter 10" was dropped, and there is dead space under the card.
- Fix:
  - Put the landmarks on the track as 20 px icon chips (runner, car, F1 car, airliner, sound-wave), each with its value under it, on one row.
  - As the thumb passes a landmark, the readout names it ("faster than an airliner").
  - Vertically centre the panel block in the safe area.

**5. Readouts are invisible when the OS is in light mode.** `20-f3-b1-desk-light.png`, `20-f5-b1-desk-light.png`, `20-f10-b1-desk-light.png`, `sheet-phone-3.png`
- The dock's main number ("67.4°", "25.7 kN", "4.2 mm") is dark ink on the dark dock. The View popover's "Reset the view" is white on white.
- Fix: scope `#dock`, `#panel.float`, the labels and tooltips to the dark token set permanently. Scope `#view` to one theme. Add a self-test check for contrast of at least 4.5 on every `.big` readout in both themes.

**6. Stage labels leak between routes and collide.** `33-map-desk-dark.png`, `36-capstone-desk-dark.png`, `20-f3-b1-desk-light.png`, `sheet-phone-1.png`
- "faster than sound" and "2,600 rpm" stay up on f6 and on the capstone, where the data plate says 2,300 rpm.
- f3's three labels overlap. On f5 phone, four labels hide the engine.
- Engine fragments drift under the top bar and title (f6, f13).
- Fix: clear labels on every route change. At most two labels on phone, with the rest moved into the dock. Hide the engine entirely on prop routes.

**7. Feedback components look unfinished.** `13-f1-quiz-wrong-desk-light.png`, `11-f1-try-slip-desk-light.png`, `44-capstone-card1-desk-dark.png`
- The feedback icon is an empty dashed circle.
- Quiz copy doubles up: "Right answer: 6.28. Right: 2π."
- "Check" stays active after answering.
- "Mark as learned" is primary before any question has been attempted.
- Fix:
  - Solid tick or cross icon with a tinted 1 px border.
  - One sentence for why the chosen option is wrong, and one for the right one.
  - Replace "Check" with "Next question".
  - Keep "Mark as learned" secondary until every question has been attempted.

## P1

**8. Instrument dock.** `43-f13-play-desk-dark.png`, `20-f11-b1-desk-light.png`, `20-f6-b1-desk-light.png`
- "All controls" on f13 does not expand the dock. It scrolls inside 280 px and cuts the chart.
- Mohr's *circle* is drawn as an ellipse. Lock both axes to equal scale.
- Chart labels overlap ("τmax" on the axis title, "β 67.4°" on "blade, U", "thickness" on the hatch). The f10 section has no outline.
- The Campbell readout is a sentence ("2 EO at 2,277, 3 EO…"). Use three chips instead.
- Fix: the dock grows to fit its content (maximum 420 px), or the instrument opens in the focus view from item 2.

**9. The stage is idle for most beats.** `20-f6-b4-desk-light.png`, `20-f13-b4-desk-light.png`
- In Maths, Try it and Check the 3D does nothing while taking 60% of the screen.
- Fix: every worked-example step and task drives the stage (highlight the radius, draw the arc, show the learner's answer as a ghost arrow beside the true one). If a step has nothing to show, widen the panel to 640 px.

**10. Interpolation banding on the f13 landscape.** `20-f13-b1-desk-light.png`
- The surface is covered in stripes.
- Fix: a 128×128 mesh with smooth normals and a fragment-shader colour ramp, plus thin iso-lines.

**11. Controls that hide what they do.** `31-depth-pop-desk-dark.png`, `sheet-phone-3.png`
- The footer "•••••" button is unlabelled, and its popover covers the Next button.
- It says "Now: Intermediate" while the profile is "New to this".
- Tooltips ("How deep?", "Previous") stick on touch.
- "The Tip speed is on the stage, bottom right." is ungrammatical filler.
- Fix: a labelled segmented control, "Depth: Essentials / Student / Researcher", in the collapsed header's menu. Suppress tooltips on touch. Delete the pointer line and draw a 600 ms leader from the paragraph to the dock on first show.

**12. Hotspots.** `40-home-hotspot-hover-desk-dark.png`
- Rings 4 and 11 overlap, and ring 1 sits on the nacelle, not on a blade tip.
- Fix: enforce 36 px minimum separation in screen space. Anchor 1 at a blade tip. Hover dims the engine and highlights the asking part.

**13. Search.** `sheet-phone-3.png` (second frame)
- "washing" returns one truncated "surprise" and not the Vibration lesson. The input shows a raw orange focus rectangle.
- Fix: always list the parent lesson first, wrap result text to two lines, and use the standard 2 px focus ring on the whole field.

**14. Capstone.** `36-capstone-desk-dark.png`, `44-capstone-card1-desk-dark.png`
- Content scrolls visibly under the header with no divider.
- The engine is not the 3.4 m variant, and the two flagged items are not highlighted (builder's deviation 6).
- Fix: build it. It is the payoff of the module.

## Accuracy

The numbers I recomputed all hold: 408 m/s, 890 kN, 32.7 kJ/kg, 39 MW, 144 kN·m, fan pressure ratio 1.40, ISA at 10,668 m, the Mohr values, 20.3/D² MW, propulsive efficiency 84 and 86%, 11 MJ, and the 14 CFR 33.73 five-second rule. Problems found:

- **f6 contradiction.** The text says ζ ≈ 0.002 and "×250". The instrument defaults to ζ = 0.020, which peaks at ×25. Default the instrument to 0.002, with the y-axis to 1,000, or change the copy.
- **f11 rounding.** The stage label says "223 MPa". The dock and worked example say 222.5. Show 222.5 everywhere.
- **f11 typography.** "σx" and "θp" are set without subscripts. `20-f11-b3-desk-light.png`
- **f4 example.** "Speed the fan up by 2,000 rpm every second" is implausible for a 2,600 rpm fan with τ = 1.5 s. Use 500 rpm/s, which gives 300 × 52.4 = 15.7 kN·m.
- **f10 Lego.** "A few hundredths of a millimetre" is too loose. The commonly quoted figure is about 0.01 mm; check it against a source and cite it.
- **f7 strength.** "A strength that 99.9% of parts exceed" should be "99% (the A-basis value)", or be attributed to minus-3σ practice.

## P2

- The rail glyphs are cryptic at 28 px. Show the tool name under the current one and when the bar is hovered.
- The drawing sheet's text is too faint on the white sheet when the page is in dark mode. Use `--ink` on paper. `38-f10-drawing-desk-dark.png`
- The f9 stage (atmosphere dots) has no legend. Add an altitude scale and labels for the aircraft and the tropopause.
