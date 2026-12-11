# Module S (09 structures and rotordynamics): design and physics critique

Reviewed: all 64 builder screenshots in `shots/`, plus my own Playwright runs with real WebGL (SwiftShader, three r147 served locally) at 1280x800, 390x844, 820x900, 1024x700, 1600x900, 360x640 and 844x390. I walked the true first-run path (intro, then Start, then all seven steps of s1), every concept's Intuition, In the engine and Try it, the quiz, mark-learned nudge, level filter, search, route sheet, and the 2D fallback. My screenshots and montages (`m-*.png`) are in `critique/`; the per-step layout audit is `critique/audit.jsonl`.

## Verdict: fix, then ship. Not a rebuild.

The concept is right and most of the hard work is good. The physics engine is sound: every number I spot-checked by hand is correct except the two listed under P0-4 and P1-13. The copy is the best thing here: the hooks, surprises and wrong-answer explanations are what a great teacher would say. The Campbell, whirl, Goodman, Larson-Miller, inspection-planner and fleet scopes are real instruments. At 1600x900 the page looks like a product you would show next to the best.

It does not pass the gate today, on four questions:

| Gate question | Result | Why |
|---|---|---|
| 1. Teaches in 30 s | Pass, with flaws | The square law lands. Then the intro leaves a frozen "97 tonnes" card over every later screen (P0-1). |
| 2. Do, not read | Pass | Every concept has a real interactive. |
| 3. Next step obvious | Pass, with flaws | Primary button always names the next thing. Check footer has two near-identical buttons and one is off-screen on phone (P0-5). |
| 4. 14-year-old and PhD | Pass | Level fold works by hand, but the page's own self-test B5 fails (P1-17). |
| 5. Beautiful and calm | **Fail at 1280 and phone** | Rig runs under cards, rail and lever with no scrim; truncation in four places; brassy hub. |
| 6. Perfect on a phone | **Fail** | Chart scrolls away while you drag its slider; rig gets 245 px; landscape unusable. |
| 7. Has it been seen | Partly | The builder's shots load each scene fresh by hash, so they never show the first-run path where P0-1 lives. |
| 8. Fully immersive | **Fail at 1280 in Try it** | Rig gets a 272 px column, or a 175 px strip for s6. |
| 9. Proud next to the best | Not yet | Yes at 1600 wide. No at 1280 or on a phone. |

Self-test result on my run: 69 of 71 pass. Failing: `B5 Level filter folds steps above level` ("not folded") and `L1 No text under 14 px` (class `n`, 13 px). Both must be green before shipping.

---

## P0: must fix before shipping

### P0-1. Intro leftovers stay on screen for the whole session
- **Where:** `src/core.js` `endIntro()`, `introTick()`, `hideHint()`.
- **Wrong:** `endIntro()` never removes `.on` from `#pull`, and `introTick` stops updating it. After the real first-run path (intro, Start), the "PULL ON THIS ONE BLADE / 97 tonnes / a diesel locomotive" card stays frozen over every lesson. It sits under the scope in Try it, is sliced by the sheet ("PULL C / 97 / a"), and still says 97 tonnes while the lever reads 15,000 rpm. See `critique/m-s1-wide-a.png`, `m-s1-wide-b.png`. The "Drag me" pill has the same problem: `hideHint()` only runs on a user drag, so after the auto-ramp it stays on through every lesson, covering scope readouts on wide and the rig on phone (`m-s1-phone.png`).
- **Should be:** In `endIntro()`: `$('#pull').classList.remove('on')` and call `hideHint()`. Show `#pull` again only in `goHome()` (the spec's home "toy"), driven by a live update from the lever, and hide it in `openConcept()`. Home loaded with `#nointro` should show it too, for consistency. Add a self-test: after intro then `openConcept('s1')`, `#pull` and `#lvHint` have opacity 0.

### P0-2. Try it gives the rig a sliver on wide, pane and landscape
- **Where:** `src/core.js` `computeSafe()` (wide branch: `left = 448`, `right = W - 104 - 456`), `placeScope()`, `.wide #scope`, `.wide #cap` in `style.css`.
- **Wrong:** At 1280x800 the Try-it safe rectangle is 272 x 596 px (`audit.jsonl`), and for s6 `bestSafe()` picks 728 x 175 under the scope. The rig, which is the subject, becomes a thumbnail between two panels (`shots/s1disc-wide-dark.png`, `shots/s6try-wide-dark.png`, `critique/m-s6.png`, `m-s10.png`, `m-s12.png`). At 820x900 the rig is a 150 px strip cut off by the top bar (`m-pane.png`); at 1024x700 the same (`m-land.png`). Gate question 8 fails here.
- **Should be:** One rule: in Try it the rig's safe rectangle is at least 55% of stage width and at least 420 px high on any layout 1100 px or wider. To get there for `W < 1480`:
  1. Collapse the caption card to its header only (eyebrow, title, step strip), about 96 px tall, top-left. This is what the spec's "caption card collapses to a control dock" asked for.
  2. Move the controls into a dock directly under the scope, in the same right-hand column (width 400, scope height `min(300px, 36vh)`, dock scrolls internally, primary button pinned at the dock's bottom).
  3. Safe rectangle becomes `x:24, w: W - 104 - 400 - 48` (about 700 px at 1280), full height between top bar and rail.
  At `W >= 1480` keep today's three-column layout (it works; see `m-big.png`).
  Pane (600-1099): scope and controls share the bottom band in two columns (scope left 55%, controls right 45%), band capped at 46% of height; rig gets the rest. Add layout self-tests: Try-it safe rect at least 640 x 420 at 1280x800 and at least 55% of stage area above the band at 820x900.

### P0-3. On a phone the chart scrolls away while you drag its slider
- **Where:** `placeScope()` puts `#scope` inside `#cbin` with `position: relative`; `.phone #scope` in `style.css`.
- **Wrong:** At 390x844, half detent, Try it opens showing only the chart; every control is below the fold. Scroll to the slider and the scope is gone (measured: scope bottom at y = 106 when the s6 unbalance slider is at y = 420; `critique/ph-s6try-1-scrolled.png`). The learner cannot see cause and effect together, which is the whole point of Try it. The rig itself only gets 245 px of height (`safe.h` in `audit.jsonl`), against the spec's "about 400 px".
- **Should be:**
  - Make the scope sticky at the top of the sheet's scroll area in Try it (`position: sticky; top: 0; z-index: 2`, solid `--sheet` background), at a compact height of 168 px with readouts as one row of two (the two the concept marks as primary; the rest behind a "More numbers" disclosure).
  - Put the single most important control directly under the scope so it is visible without scrolling at half detent. Move "Predict first" to a one-line collapsed prompt above it once answered (see P1-9).
  - Hide the chapter chip row in lessons on phone (the sheet header already has prev/next arrows) and make the lesson default detent 46%. That returns roughly 100 px to the rig.
  - Add a layout self-test: at 390x844 in Try it, `#scope`, the first range input and at least 300 px of rig are all inside the viewport at once.

### P0-4. Finite elements shows a physically absurd number
- **Where:** `src/conceptsA.js` line 201 (`Root reaction` readout and note), `src/phys.js` `fe()` (comment "unit root area").
- **Wrong:** s2 Try it reads "Root reaction = total spin load: 171,526.4 kN = 171,526.4 kN". That is 17,500 tonnes on one blade, in a module whose opening fact is 97 tonnes. The FE bar uses a root area of 1 m^2 and the value is printed as if it were a real blade. It also overflows its readout cell ("171,526....").
- **Should be:** Give the FE blade a real root area (add `A0: 6e-4` m^2 to `FEB`, a 6 cm^2 root) and multiply `reaction` and `total` by it for display. At 70% speed that reads about 103 kN, or "10.5 tonnes", which a learner can sanity-check against the intro. Show one decimal at most ("103 kN"). Keep the equilibrium tick. Update self-test P12 to use the scaled values.

### P0-5. Check step: two "mark learned" buttons, and the primary is cut off on phone
- **Where:** `src/core.js` `renderSheetFoot()` (`#mkBtn2` plus `#shNext`), `cardFoot()` (`#mkBtn` plus `#primary`); `#sft` in `style.css`.
- **Wrong:** The Check footer shows "Go deeper", a ghost "Mark learned" and a primary "Mark as learned" side by side. On phone the primary runs off the right edge and reads "Mark as l" (`critique/m-ph-b.png`, all four frames). Two buttons that do the same thing make the final action of every concept ambiguous, and on phone the one that matters is clipped.
- **Should be:** One button. Delete `#mkBtn2` from the sheet footer. Footer is `‹ Go deeper` (text button, may shrink to the chevron alone under 360 px) and one primary, `flex: 1; min-width: 0`, label "Mark as learned" then "Next: Finite elements" once learned. On the caption card, show the "Mark learned" pill only on the Check step; on steps 1-6 the footer is just prev and next concept (this also fixes P1-8).

### P0-6. The rig runs under the card, rail and lever with nothing to separate them
- **Where:** `src/core.js` `computeSafe()` and `bestSafe()`; pose boxes (`POSE2` and the 3D pose table in `src/rig3d.js`); `#rail`, `#lever`, `#lvRo`, `#cap` in `style.css`.
- **Wrong:** In the close-up poses (s2, s3, s5, s7, s9, s4, s11 Intuition, In the engine and Try it) the model is scaled well past the safe rectangle. Bright blades sit behind the rail labels ("Years", "Whole rotor", "Frontier" in `critique/m-s9.png`), behind the lever readout ("70% 3,622 rpm" in `m-s2.png`, `m-s3.png`, `m-s5.png`) and behind the caption card. Text over lit metal fails contrast, and the frame reads as cropped by accident. On phone the lever readout sits directly on the fan in most lessons.
- **Should be:** Keep the dramatic scale, but make the chrome legible and the crop deliberate:
  1. Add the spec's scrims as fixed overlay gradients above the canvas, below the chrome: left `linear-gradient(90deg, #0c0f14 0, #0c0f14cc 420px, transparent 560px)` on wide; bottom `linear-gradient(0deg, #0c0f14 0, #0c0f14e6 96px, transparent 170px)` behind the rail; right 120 px behind the lever.
  2. Give the lever readout its own backing (`#lvRo`: `background: #0c0f14d9; border-radius: 10px; padding: 4px 8px`) on all layouts.
  3. Fit rule: the pose's focus box (the blade, the bearing, the cut face) must sit fully inside the safe rectangle with 24 px of margin; only non-focus geometry may bleed out. Add a self-test that projects each pose's focus box and checks it is inside `LAY.safe` at 1280x800 and 390x844.

---

## P1: should fix

### P1-7. Step tabs scroll sideways with half-cut neighbours
- **Where:** `.steps`, `.st` in `style.css`; `renderHeadSteps()`, `centerStep()`.
- **Wrong:** Seven text tabs do not fit a 400 px card. Every lesson screen shows clipped fragments at both ends ("engine | The maths | Try it | Go deeper | Ch"). It looks broken on the most-seen component in the page and hides that there are seven steps.
- **Should be:** A seven-segment stepper that always fits: seven equal 28 px dots or ticks (done = tick, current = filled orange, above-level = hollow dim), with only the current step's name written out beside the row, plus "5 of 7". Each dot keeps its `aria-label` and a tooltip with the step name. No horizontal scroll. On `W >= 1480` the full text tabs fit and may stay.

### P1-8. Footer prev/next names truncate
- **Where:** `cardFoot()` in `core.js`; `.ftsub .nv`.
- **Wrong:** "‹ Fractur...", "Containm... ›", "Fati... ›", "‹ Gear...", "Mist... ›" (`audit.jsonl` lists 100+ truncations from this row).
- **Should be:** After P0-5 removes the middle pill on steps 1-6, give prev and next 50% each and use the short names from `data.js` (add a `short` field where needed: "Fracture", "Containment", "Probabilistic lifing", "Mistuning", "Vibration", "Bearings"). No ellipsis allowed; add the row to self-test L-checks (`scrollWidth <= clientWidth`).

### P1-9. Predictions push the lesson off the card
- **Where:** `predHTML()`, `renderBody()`; `.cardbody` max-height.
- **Wrong:** On s1 Hook at 1280x800 the first prediction option sits at y = 532 and the footer starts at y = 544: the "What do you think?" choices, the hook's one interaction, are hidden under the footer until you scroll inside the card (`m-s1-wide-a.png`). In Try it, "Predict first" takes the top 200-250 px and after answering it grows ("You guessed..." plus the surprise), so sliders stay below the fold (`critique/x-s6-pred-answered.png`).
- **Should be:** Hook: lay the pictogram above the text at 56 px (not beside it at 96), so text plus all options fit in 330 px without scrolling at 1280x800 and at phone half detent. Try it: once answered, collapse the block to one line ("You said: keeps growing. See what happens ›", tap to reopen), and show the right/wrong mark on the chosen option before collapsing. Self-test: on every Hook, all prediction options are inside the card's visible area at 1280x800 and 390x844.

### P1-10. Scope readouts truncate their values
- **Where:** `src/scope.js` readout row (`#scR`), `style.css`.
- **Wrong:** Four cells across 420 px cut real values: "practica..." (s3), "30,957flig..." and "15,478flig..." (s11), "32,210flig..." (s12), "71.1 / 2..." (s9), "10,000flig..." (s12 Intuition). A readout you cannot read is worse than none.
- **Should be:** Values never ellipsise. Use a 2 x 2 grid whenever the scope is under 520 px wide; put the unit on the label line when value plus unit exceeds the cell ("Life, flights" / "30,957"); auto-shrink value type from 22 to 18 px before wrapping. Replace "practically forever" with "> 100 years". Add `#scR .v` to the truncation self-test.

### P1-11. Scope titles and in-chart labels collide
- **Where:** `scope.js` label placement (`labelAt`), `#scT`.
- **Wrong:** Titles truncate next to the view switch ("Lego blade: FE against the exact ans...", "Larso...", "Goodman playgro..."). Series labels overprint: "steady" on the whirl curve is struck through by the dashed "offset e" line; "FE linear" and "case can take" are struck through by their own lines; "Steel" hides behind the live tag in s1; "blade brings" is clipped at the plot edge in s10.
- **Should be:** Title on its own line above the view switch when it does not fit. Labels get a 2 px `--surface` halo and are offset 8 px off their line (never centred on it); run a simple collision pass against the live tag and other labels and nudge vertically.

### P1-12. s10 chart and readout disagree without saying why
- **Where:** `src/conceptsC.js` lines 113-116.
- **Wrong:** The "blade brings" curve plots `Ein` (the 41% of kinetic energy that reaches the case, 0.157 MJ at 90%) while the readout "Blade energy" shows total `KE` (0.384 MJ). The live dot sits at 0.155 on an axis next to a number saying 0.384. The y-axis also stops at 0.3 and clamps the dot.
- **Should be:** Rename the series "reaches the case (41%)" and add a faint second curve "blade's total energy". Readouts: "Blade energy 0.384 MJ" and "Reaches the case 0.157 MJ". Set y max to `ceil(KE(110%) * 10) / 10` (0.6) and remove the clamp.

### P1-13. s13 at zero mistuning names a "worst blade"
- **Where:** `src/conceptsC.js` s13 feel and scope (line 267 area); blade colouring in `rig3d.js` line 156 (`V.per`).
- **Wrong:** With the slider at 0.0% the card says "Perfect wave: every blade the same size swing", yet it also shows "Worst blade #20", prints "+-0 %" and the rig paints a cluster of blades orange around #20 (`critique/m-s13.png`). That contradicts the sentence beside it. Blade numbering also differs across the module: "B1" in the intro, "Blade 0" in s1/s2/s5 labels, "Blade #20" here.
- **Should be:** At zero mistuning: readouts "+0 %" and "Worst blade: none", all 24 blades the same colour. Use the real plus-minus sign or drop the sign. Number blades 1-24 everywhere and use one format, "Blade 7".

### P1-14. Hub looks like brass
- **Where:** `rig3d.js` `mat()` (metalness 0.62, `envMapIntensity` 0.75), `dmat` (line 64), warm rim light `0xffb070`, `STRESS_RAMP` mid stop `#ffb14a` at 0.5 (`rig2d.js` line 15).
- **Wrong:** A saturated amber on a 62% metallic, env-mapped surface with a warm rim light renders as polished gold (intro at 100%, s1 everywhere). It reads as "the hub is made of brass", not "the hub is at half its strength", and it is already tan at 0 rpm.
- **Should be:** Painted (vertex-coloured) parts are a heat map, so render them like one: when a lens is active set `dmat` and the blade material to `metalness 0.15, roughness 0.6, envMapIntensity 0.3`, and add a small emissive term proportional to the scalar so high stress glows without specular gold. Change the rim light to neutral `0xdfe6f0`. Re-space the ramp so low stress stays metal: `0 #8e8880, 0.35 #8e8880, 0.6 #e8a25a, 0.85 #ff4f00, 1.0 #ff2a1a`. At 0 rpm the hub must be the same grey as the home view.

### P1-15. Intro details
- **Where:** `placePull()`, `introTick()` in `core.js`; label for `bladeMid0` in `rig.js` line 16; `#introLine`.
- **Wrong:** (a) The blade label is hidden behind the pull card on wide, showing only "B" (all intro shots). (b) The spec's orange arrow growing from the blade root is missing, and the chosen blade is barely tinted, so "this one blade" is not identifiable. (c) The closing line is set over the brightest blades and is hard to read at 1280. (d) On phone at 100% the number card is replaced by the Start card, so the "97" the headline refers to is gone.
- **Should be:** (a) Drop the separate label; anchor the pull card's leader line to the blade. (b) Selected blade solid `#ff4f00` with an arrow from root outward whose length scales with pull. (c) Put the line on a bottom scrim (`linear-gradient(0deg, #0c0f14f2 0, transparent 100%)`, 220 px) or move it above the rig on wide as on phone. (d) Keep a compact one-line readout ("97 t · a diesel locomotive") above the Start button on phone.

### P1-16. Level filter rail tags are wrong and collide
- **Where:** `renderRail()` in `core.js` line 267.
- **Wrong:** With "New to this" selected, tags print on top of each other ("GradGrad", "Grad PhD") and Advanced stops are tagged "Grad" (`critique/m-w-a.png`). Dimmed stops look the same as available ones.
- **Should be:** Tag from the stop's own level ("Adv", "Grad", "PhD"). Show a tag only on the first stop of a run of same-level dimmed stops, or stack alternate tags on two rows. Dim to 45% opacity as specified.

### P1-17. Make the self-test green
- **Where:** `boot.js` `selfTest()`; `.n` in `style.css`.
- **Wrong:** B5 (level fold) and L1 (13 px text in class `n`, plus 11.7-13.3 px sub/superscripts) fail.
- **Should be:** Fix or correct B5 so it passes in a clean session. Raise `.n` to 14 px. Sub/superscripts may be exempt if their parent is 16 px or more; encode that exemption in L1 rather than leaving it red.

### P1-18. Mark-learned nudge lands on top of content
- **Where:** `#nudge` in `style.css`; `showNudge()`.
- **Wrong:** On phone the nudge covers the quiz question; on wide it floats over the rail and the sheet's edge. It offers "Next" while the sheet footer offers "Next concept" (`critique/m-nudge.png`).
- **Should be:** Put the nudge inside the sheet, replacing the footer for its lifetime: "Nice. Next up: Finite elements, building a curve out of Lego bricks." with one primary "Next" and a text "Back to route". One next button on screen at a time.

### P1-19. Phone landscape is unusable; small landscape tablets are cramped
- **Where:** `computeLayout()` (`H < 420` gives `pane`), `.pane.short` rules.
- **Wrong:** At 844x390 the card covers the stage, body text is clipped to a sliver and the lever collides with the controls button (`critique/m-landphone.png`). At 1024x700 home, the rig is a small figure behind four overlapping labels.
- **Should be:** For `H < 480`: two columns, rig left 45% (full height), card right 55% (scrolls), lever horizontal under the rig, no rail (route button in the top bar). Add 844x390 to the layout self-test set.

### P1-20. 2D fallback note and labels overlap the top bar
- **Where:** `#note2d` (`style.css` line 63), "Front view" / "Side section" labels in `rig2d.js`.
- **Wrong:** "Showing the flat view (3D is not available on this device)" is drawn on top of the wordmark and chapter nav on wide and phone (`critique/m-fb-a.png`, `m-fb-c.png`). In s5 on phone the "Front view" caption scales with the zoom into a huge stray "view" under the chips. In s6 the front view is half hidden under the lever.
- **Should be:** Note sits bottom-left of the stage (above the rail on wide, above the lever dock on phone), auto-dismisses after 6 s. View captions are HTML overlays at fixed 14 px, not SVG text inside the zoomed group. Keep both views inside the safe rectangle.

### P1-21. Lever state on entering Try it
- **Where:** `tryEnter()` in `conceptsA.js` (lines 118, 175), `conceptsB.js`.
- **Wrong:** `tryEnter` only sets a speed when the lever is low. Arriving from the intro at 100%, s1 Try it opens with the ring already burst (104% of strength, blades scattered) before the learner has touched anything (`m-s1-wide-b.png`).
- **Should be:** On first entry to a concept's Try it in a session, always set the concept's teaching start speed (s1: 68%). Remember the learner's own setting after that.

---

## P2: polish

### P2-22. s11 cut-disc close-up is busy
- **Where:** s11 pose and clip planes in `rig3d.js`; `m-s11.png`.
- **Wrong:** The cut face competes with a fan of bright blade shards behind it, and the crack label points into clutter.
- **Should be:** In this pose fade non-focus parts (blades, ring, far half of disc) to 12% opacity ghost, light the cut face flat, and draw the crack as a 2 px orange line with beach marks on the section. Same treatment for s1 "In the engine".

### P2-23. Bloom shows blocky steps around the rig
- **Where:** `rig3d.js` `setupComposer()` (`UnrealBloomPass` at half or quarter resolution).
- **Wrong:** A stepped rectangular halo surrounds the rig in every GL screenshot (contrast-boosted in `critique/crop-halo2.png`). It is the bloom mip chain sampled without linear filtering. It may be smooth on real GPUs; in SwiftShader and on devices without float-linear filtering it is not.
- **Should be:** Check `OES_texture_float_linear` / `EXT_color_buffer_half_float`; without them skip bloom (plain ACES render). Also confirm on a real GPU. Bloom strength 0.5 with threshold 0.9 is right; only the filtering is at fault.

### P2-24. s12 rig is idle; phone home labels cover the rig
- **Where:** s12 lens in `conceptsC.js` / `rig3d.js`; home labels in `rig.js`.
- **Wrong:** In s12 the rig is a plain spinning fan that nothing in the lesson touches, and the scope covers it. On phone home four labels cover most of a 200 px rig (`m-ph-c.png`).
- **Should be:** s12: instance the disc as a 10 x 10 "fleet" grid when "Forge 100 discs" is pressed, each disc tinted by its sampled life, the retired ones dropping out as the flag is dragged. Phone home: show labels one at a time on tap, or two at most.

### P2-25. Small copy and number checks
- s8 Try it shows oil supply at 39 C with fuel leaving the cooler at 80 C. Possible only for an idealised counter-flow cooler and far below real supply temperatures (about 80-120 C). Either raise the cooler model's floor or add "(idealised cooler)" to the readout. Also reconcile "43 kW heat carried" on Intuition with the Try-it temperatures.
- s1 ring readout "Rim speed · Mach 1.39": Mach number of a metal rim means nothing here; drop it or say "faster than sound in air".
- s6 Intuition: "Fast. the shaft can not keep up" should read "Fast: the shaft cannot keep up".
- Card "In the engine" steps run 120-200 words against the spec's 70-word cap; move the fact chips behind a "Real engine facts" disclosure.
- Card footer prev label on the first concept says "Start"; say "Route" and make it open the route.
- Fonts are blocked in this sandbox, so I could not judge Inter Tight / Instrument Serif rendering; confirm on a networked machine.

---

## What I checked and found correct (no action)

Intro pull (15 kg, 1 m, 2,400 rpm gives 96.6 t; 279 rpm gives 1.3 t; 836 rpm gives 11.7 t). s1 flat-disc bore hoop 1,055 MPa, mean hoop 546 MPa, burst 23,797 rpm, margin 1.59; "last 10% adds as much as the first 44%"; burst rim speeds 463 and 410 m/s. s3 Goodman equivalent 189 MPa, safety factor 2.65; "ten million cycles in just over two hours". s4 "+15 C halves life", 4,101 h is 1.4 years at 8 h/day, 250 g blade pulling about 15 t. s5 175 Hz at 3 per rev and 3,500 rpm. s6 one gram at 30 cm and 15,000 rpm gives 740 N; N_crit = 946 / sqrt(sag in mm); amplitude and phase behaviour through the critical speed. s7 7 mm growth of a 1.5 m steel shaft over 400 C. s9 98/32 = 3.0625, ring = sun + 2 planets, 2,939 rpm, 4,800 Hz mesh, 110 kW is 55 kettles. s10 0.47 MJ equals a 1.5 t car at 90 km/h; 78 t unbalance at 90%. s11 critical crack 7.64 mm, delta-K 12.6 MPa root-m, interval is half the life. s12 B0.1, 1-in-750 and AC 33.14-1 statements. s13 Whitehead limit 2.95 for 24 blades. Quiz explanations are accurate.
