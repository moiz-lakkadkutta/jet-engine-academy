# Shape Lab v1: design critique 1

Reviewed the current build at 1280 x 800 and 390 x 844, dark and light, about 130 fresh screenshots plus numeric sweeps through `ShapeLab.set`. Evidence files are in `/tmp/critique/` (names below are relative to it; `ph*.png` are three-up phone sheets).

## Verdict

**Not through the gate yet.** The skeleton is right and some of it is good: the 30-second intro works end to end with a real drag (tilt, stall, "Thrust fell 52 %", Fix it, Next: twist), the phone layout is calm and thumb-reachable, readout popovers have analogy + real-engine range + maths, no DOM text is under 14 px, and there were no console errors in any state.

Three things fail it:

1. **Honesty.** An engine expert finds a wrong or self-contradicting number within a minute: propulsive efficiency 129.7 % at cruise, an "Olympus-class" turbojet with overall pressure ratio 3.2 (1.9 at Mach 2), an afterburner switch that changes nothing, a pressure-ratio slider that says 37.5 while the engine reports 42.1, default presets that open with "Model unsure".
2. **3D craft.** Only the combustor and the Mach 2 inlet read as crafted objects. The whole-engine bench is overexposed to white, the compressor and turbine benches are a blank disc with a fringe of teeth, shock diamonds are blobs, and stall looks like broken glass. The physics does not yet "visibly show".
3. **The engine strip.** The one element meant to carry "the whole engine answers" is a 45 px sliver nobody can read as an engine.

Fix P0 before anyone outside the team sees it.

---

## P0: breaks trust or the gate

**1. Propulsive efficiency over 100 %, thermal efficiency backwards.**
Evidence: `allnums-d-dark.png`, `ph4.png` (airliner, cruise): thermal 26.3 %, propulsive 129.7 %, overall 34.1 %. Fighter at Mach 2: propulsive 191 %. At take-off thermal is 43.4 %, so it appears to *fall* at cruise; it also swings 24 % to 43 % with bypass ratio alone (BPR 2 to 9, same core).
Fix: compute thermal = jet kinetic power gain / fuel power, with the gain as sum of 0.5 m (Vj² - V0²) per stream, and propulsive = F V0 / that gain. Clamp nothing; assert 0 <= each <= 1 in the self-test. At static conditions do not show "0 %": hide propulsive and overall and say "Needs flight speed".

**2. Bypass ratio 0 collapses the compressor silently; the supersonic turbojet preset is not an engine.**
Evidence: `num-supersonic-to.png`, `num-supersonic-su.png`, `inletM2-d-dark.png`. "Supersonic turbojet, about like an Olympus 593": slider says pressure ratio 13.0, the result is 3.2 at take-off and 1.85 at Mach 2; compressor exit 141 °C; fuel per thrust 55.8 g/(kN s) static (Olympus dry is about 20); turbine entry falls to 830 °C at its own design cruise. Dragging the airliner's bypass slider to 0 does the same: OPR 2.5, 856 kN, 53 g/(kN s), `ok: true`, no warning.
Fix: the turbojet path in the adapter/bridge drops the compressor pressure ratio when there is no fan; map `arch.opr` onto the booster + HPC for BPR 0. Acceptance for the preset: OPR 12 to 16, static dry TSFC 18 to 24, T4 at Mach 2 cruise within 100 °C of the set value. Add a self-test that every preset's reported OPR is within 5 % of its slider.

**3. Afterburner switch does nothing.**
Evidence: `ab-d-dark.png`; sweep: off 72.3 kN / 17.80, on 72.3 kN / 17.80, on at 1,900 °C 72.3 kN / 17.80. The 3D is identical too.
Fix: wire `arch.afterburner` and `arch.abT` to the core's afterburner (the core supports it). Expect roughly +50 to 70 % thrust and TSFC about 50 to 60 g/(kN s) for the fighter. Light the jet in 3D (long orange plume, open nozzle petals). Until wired, remove the control; a dead switch is worse than a missing one.

**4. Slider value and reported value disagree for the same quantity.**
Evidence: `engine-d-dark.png` + `allnums-d-dark.png`: "Pressure ratio 37.5" vs "Overall pressure ratio 42.1" (51.3 at cruise); 55 on the slider gives 61.7. `num-fighter-to.png`: "Bypass ratio 0.7" vs 1.35 reported. At cruise the slider reads "Turbine entry temperature 1,600 °C" while the readout says 1,479 °C.
Fix: make `arch.opr` the true design-point overall pressure ratio (fan root x booster x HPC) so the two match at the design condition. Rename the three sliders' sub-label to "at design point (take-off)" and, whenever the live value differs by more than 1 %, show it on the row in mono 14 px: "now 51.3 at cruise". Same for bypass ratio and turbine entry.

**5. Default presets open already flagged "Model unsure".**
Evidence: `num-fighter-to.png` (two notices: "Bypass ratio rematched", "Mixer total-pressure ratio core/bypass = 1.40"), `engEarly-d-dark.png`, `num-supersonic-su.png`, `combRql-d-dark.png`.
Fix: every preset must be self-consistent at its own default condition: zero warnings, zero notices. For the fighter raise fan pressure ratio until the mixer balances at BPR 0.7 (or state the real matched BPR in the description). Add a test: for each preset at its default `cond`, `warnings.length === 0`.

**6. Bypass jet speed is frozen; core jet speed goes to 0 without a word.**
Evidence: sweep: bypass jet 275 m/s at every throttle from 100 % to 20 % and identical for airliner and three-spool. `designspace-d-dark.png`: "Jet speed 77 m/s" at BPR 12; `compare-d-dark.png`: "Jet speed 552 -> 0, -100.0 %" at BPR 12 / OPR 50; thrust still 266 kN.
Fix: read the bypass nozzle velocity from the live result, not the design point. When the core nozzle pressure ratio falls below about 1.05, raise a physical warning ("The turbines take everything; the core jet has almost no push left") instead of printing 0 or 77. The tile should say "Core jet speed".

**7. "Three spools" is cosmetic.**
Evidence: `threeSpool` sweep: spools = 3 returns shafts HP and LP only, same rpm as the two-spool, thrust 319.1 vs 318.6. The core's own header says 3-spool is not modelled. The preset is sold as "Three spools ... Trent-class".
Fix: either model the IP spool or say so on the row: "Drawn with three shafts; the numbers use a two-shaft model." Put the same line in the model card's "What it leaves out" and show two shaft speeds labelled honestly.

**8. Model chip does not say which model is answering.**
Evidence: `num-airliner-su.png`: `result.source === 'fallback'` (the matched core gave up at Mach 2) and the chip still reads "Model: 0-D cycle", same as when the core answers; numbers jump to 13.3 kN and 129 g/(kN s) with "1 warning" on the chip while the result carries four. The model card (`modelcard-d-dark.png`) says "Design-point numbers are exact for the stated inputs", which item 4 contradicts, and "validated against NASA pyCycle" with no figure.
Fix: chip text "Model: matched 0-D cycle" when the core answers; "Model: simple design-point cycle" in `--warn` with a dot when the fallback answers, plus a one-line reason beside it ("The matched model found no steady point here"). Remove "exact"; state the validation as a number and a case, or drop it. Warning chip count must equal the list length on both layouts (`stalled-d-dark.png` says 4, `stalled-p-light.png` says 6; failed says 3 vs 7).

**9. Engine strip is unreadable.**
Evidence: `strips.png` (enlarged crop), every desktop shot, `ph1.png`. A flat wedge of hairlines about 45 px tall (30 px on phone); fan, compressor, combustor and turbine cannot be told apart; the fighter, turbojet and airliner look nearly alike; no zone names; the orange underline floats under nothing recognisable. The spec's "local and global on screen together" rests on this.
Fix: redraw it from the flat fallback drawing (`nogl-p-dark.png` is already a clear half-section). Height 72 px desktop / 56 px phone, true radial proportions (fan tall, core small), filled zones tinted by the temperature ramp, 14 px zone names under it on desktop ("Inlet  Fan  Compressor  Combustor  Turbine  Nozzle"), icons only on phone. Selected zone: 2 px `#ff4f00` underline plus a brighter fill. Keep the pulse.

**10. Whole-engine 3D is blown out and each engine is not recognisable.**
Evidence: `engine-d-dark.png`, `num-fighter-to.png`, `engEarly-d-dark.png`, `ph2.png` (right panel). Nacelle and casing clip to pure white, bloom spreads a grey box-shaped halo over the night stage, hot-section emissive washes detail out. The 1940s turbojet is a drum with a giant cream cone (no impeller, no cans to see). The fighter has a yellow cone filling the jet pipe and no visible afterburner. Cut faces are saturated cyan / cream slabs that read as UI panels.
Fix: tone-map (ACES, exposure about 0.8), cap bloom threshold above 1.0 so only flame and hot metal bloom, drop casing albedo to mid grey (#8a9099) with a soft key and rim light, remove the rectangular halo. Cut faces: one neutral dark section colour (#2a3038) with a 1 px light edge; temperature colour belongs to the gas, not the metal. Rebuild the early turbojet (double-sided impeller, nine separate cans, single turbine wheel, plain jet pipe) and the fighter's rear end (flame holders, long pipe, petal nozzle).

**11. Stall does not look like stall; blades benches for compressor and turbine are not objects.**
Evidence: `fancmp.png`, `introAfter-d-dark.png`: separation is a scatter of white specks, like broken glass, and the same specks appear at 30° (too flat). `comp-d-dark.png`, `turb-d-dark.png`: a large featureless disc with a thin ring of tiny blades, a grey bloom rectangle behind it, cut faces in yellow / orange. The turbine blades are painted orange-red, colliding with the "selected" orange.
Fix: stall = ribbons that leave the suction surface at a visible separation point, curl back into a slow recirculation bubble and turn grey-violet (low-energy air), with one damped shudder. Too flat = ribbons pass straight through, attached, barely turned. Compressor and turbine: frame a 3 to 5 blade cascade close-up as the default pose (blade span at least 40 % of stage height) with the wheel as a secondary pose. Hot metal: dull dark-red glow, not #ff4f00.

**12. Failed and extreme states print absurd or empty numbers.**
Evidence: `failed-d-dark.png`, `ph4.png`: opening a failed design from a link shows "LAST RUNNING DESIGN  - kN  - g/(kN s)  - °C" (dashes are banned by acceptance 6), and the 3D engine still glows as if running. `introAfter-d-dark.png`: "Stall margin ≈ -104 %", "Efficiency 23.1 %".
Fix: when there is no last running result, evaluate the preset and label it "Preset (your design will not run)". In 3D, a failed engine goes dark: ribbons stop, glow fades over 600 ms. Past stall, show the tile as "Stalled" with the small line "about 100 % past the limit", and efficiency as "≈ 23 %" greyed with the outside-range dot; never a precise decimal on a guess.

---

## P1: should fix before calling it polished

**13. Fan map tile and chart disagree.** `map-d-dark.png`: tile "Pressure ratio 1.54", chart caption "pressure ratio 1.71" and the dot is plotted at 1.71. One source for both.

**14. Throttle is not monotonic and not explained.** Sweep (airliner, sea level): turbine entry 1,129 °C at 40 %, 1,179 °C at 20 %; 80 % throttle gives 62 % thrust; cruise at 20 % throttle still gives 83 % of full cruise thrust (`blowout-d-dark.png`). Fix the low-end schedule; popover copy: "Throttle sets the power lever, not a share of thrust."

**15. "Flame blown out" while the engine still makes 75 kN.** `num-airliner-idle` sweep at 30 % throttle: warning says blown out, readouts carry on. If the combustor is out the engine is in the failed state; otherwise word it "Close to blow-out".

**16. Caption next-step link ignores where you are.** `comp-d-dark.png`, `turb-d-dark.png` offer "Try a mission: Make the fan stall" on Compressor and Turbine; `inlet-d-dark.png` offers the nozzle mission "Choke it" on Inlet. Offer the first unfinished mission for the current part; if none, "Next: <the next part>".

**17. 3D geometry runs under the caption link and mission buttons.** `inlet-d-dark.png` (blue slab through "Try a mission: Choke it."), `exitpose-d-dark.png` (fuel stem touching the link), `ph10.png` right (predict buttons "Go down" / "Stay about the same" drawn over the fan). Enforce the safe rectangle: model top edge at least 16 px below the caption block's measured bottom; on phone give predict chips a solid `--surface` background.

**18. Expanded "More" controls lose their padding.** `moreopen-d-dark.png`: rows start flush at the dock's left edge, the info icons are clipped on the right, a stray "I" follows "Fan drive" and "Exhaust", and "Fewer controls" is followed by a second header "MORE". Restore 16 px side padding, remove the stray glyph (a level marker rendering as text) and the duplicate header.

**19. "Why did this change?" is a list of symptoms, not a cause chain.** `ph8.png` right (bypass 9 -> 5): "1. The exhaust is 145 °C hotter 2. the nozzle keeps 1.3 points less ... 3. fuel flow rose 67 % 4. fuel per thrust rose 38 %". It never mentions the fan or jet speed. Lead with the edited control and join causally: "Smaller fan -> less air pushed gently, more pushed hard -> jet speed up 7 % -> fuel per thrust up 38 %." Sentence case on every line.

**20. Shock diamonds and the jet.** `nozzleCd-d-dark.png`, `ph1.png` right, `num-airliner-su.png`: diamonds are opaque cream lozenges sitting below the ribbon centreline on desktop and white spheres on phone; the hot fighter jet is drawn in cold blue. Draw diamonds as additive, soft-edged, alternating bright/dim cells centred on the jet axis, spacing from the model, fading over 4 to 6 cells; colour the jet by exhaust temperature (orange-red core, cooler edges).

**21. Inlet unstart barely shows.** `unstart-d-dark.png` vs `inletM2-d-dark.png`: "Outside, spilling", 60 % captured, 4.5 kN spill drag, and the picture is the same. Stand a bowed normal shock off the lip, bend the outer ribbons around the cowl, and pulse it once. Also: the supersonic *turbojet* inlet shows a big-bladed fan face; draw the compressor face of the selected engine.

**22. Jargon in beginner warnings; truncated titles.** `warn-d-dark.png`, `ph5.png`: titles "Mixer total-pressure ratio core/bypass = 0.637", "Ram heating (inlet total temperature 390 K)..." (cut with an ellipsis), body "theta break". Each warning needs a plain title of at most 5 words ("Air too hot at the front"), one plain sentence, then the engineering line under "Detail". "Go to the engine" must not appear when already on the Engine bench.

**23. Compare drawer.** `compare-d-dark.png`, `compare-d-light.png`, `ph3.png` middle: the "A pinned" pill is cut off behind the drawer; on phone it pushes the More button off-screen; the "Pinned as A" toast sits on top of the table; warnings are cut mid-sentence ("is over its..."); unchanged rows show "+0.0 %"; "Thermal efficiency -1.2 %" does not say percent or points; no ghost of A is visible in the scene. Fix: pill shrinks to an "A" badge under 480 px and when the drawer is open; toast goes above the engine bar and never over a sheet; full warning titles; blank change cell under 0.1 %; "-0.5 pts" for percentages; make the A ghost visible (20 % white outline).

**24. Mission list on phone.** `ph5.png` right: the level chip takes half the row, so titles wrap to three lines ("Make the fan / stall."). Put the chip on its own line under the description, title on one line, done-tick at right; row height 72 px minimum.

**25. "Along the engine" chart.** `charts-d-dark.png`: the "1,600 °C" callout overlaps the word "temperature"; pressure (bar) and temperature (°C) share one unlabelled axis headed "°C"; ticks read "1.5k". Two labelled axes (left °C in the warm colour, right bar in blue), callouts offset with a leader, ticks "1,500". The third chart tab is cut off at "Where the"; make the tab row scroll with a fade or shorten to "Along", "Design space", "Losses".

**26. Design space chart.** `designspace-d-dark.png`: the axis label "less fuel per thrust" is overprinted by points, and the y scale grows downward with no cue. Put the label outside the plot, add a "better" arrow in the top-right corner, and keep failed or out-of-range designs as hollow grey marks.

**27. Velocity triangles are tiny.** `chartsBlade-d-dark.png`, `ph7.png`: three triangles about 40 px wide in a 110 px cell, all reading "0.0° good". Scale to fill the cell, draw the blade camber line under each so "incidence" has something to be relative to, and show the allowed band (for example "good between -4° and +6°").

**28. Tile wording.** `nozzle-d-dark.png`: "Jet noise 0.0 dB" reads as silence; make it "+0.0 dB vs this engine's standard nozzle". "Exit Mach 0.98 / Not choked" at full take-off power on an airliner core nozzle needs the popover to say why. `nozzleCd-d-dark.png`: "Under-expanded" wraps and makes its tile taller than its neighbour; allow two lines in all four tiles or shorten to "Under-expanded" at 16 px.

**29. Engine bar wraps to a third row when a warning appears.** `num-fighter-to.png`, `stalled-d-dark.png`: the model chip drops beside "All engine numbers" and the row jumps. Reserve the layout: chips in one fixed row (warning, condition, model), "All engine numbers" always on the line below, no reflow.

**30. Engine bench caption never changes.** Every engine shot says "Combine the parts ... Rowing ..." whichever engine is loaded. Use the preset's own line as the body ("Geared fan: the fan turns slowly, the turbine fast") and keep the rowing analogy for the airliner.

**31. Phone engine bar abbreviations.** `ph1.png`: "Fuel/thrust", "T entry". Use "Fuel use" and "Turbine" with the full name in the popover; or two-line labels at 14 px.

**32. Model card and long popovers have no scroll cue.** `detail-d-dark.png`, `modelcard-d-dark.png`: content is cut mid-line at the bottom edge. Add a 24 px bottom fade and keep the close button pinned.

---

## P2: polish

**33. One orange per state.** `mission-d-dark.png`, `compare-d-dark.png`: orange hero thumb + orange "Hint" / mission link + orange "All engine numbers" + orange "Why did this change?" + orange focus ring + orange 3D handle. Make secondary links `--ink` with an underline or chevron; keep #ff4f00 for the hero thumb, the one primary button and the selected zone.

**34. Focus ring shows on load.** `allnums-d-dark.png`, `ph4.png`, `ph5.png`: the first item or close button carries a heavy orange ring after a pointer open. Use `:focus-visible` only.

**35. Light theme slider tracks.** `failedLive-d-light.png`, `engineLight-d-light.png`: the unfilled track is pale pink and the non-hero thumbs are solid black, heavier than the hero. Track `#d9d4c8`, non-hero thumb white with a 1.5 px `--ink` border.

**36. Intro dimming.** `intro-d-dark.png`: the 40 % rows are fine, but the part tabs and "More (10)" dim to near-unreadable on the light dock (`intro-d-light.png`). Hold dimmed text at 55 % minimum.

**37. Phone peek shows one slider and no hint that more exists.** `blade-p-dark.png`: add a 14 px line under the grabber on first visit, "Pull up for more controls", removed after the first pull.

**38. View buttons have no labels.** Two or three icon-only buttons at the stage's right edge (`exitpose-d-dark.png`); add 14 px labels on hover/focus and always-on labels at desktop width ("Turn", "Cut away", "Exit view").

**39. Spinner and fan proportions.** `blade-d-dark.png`, `inletM2-d-dark.png`: the spinner has a white painted band that clips to pure white; the fan casing is a thick matte ring with visible facets. Smooth the casing (64+ segments), add the acoustic liner and a thin metallic leading-edge strip on each blade; these are the cheap details that make it read as a real fan.

**40. Flat fallback is better than it is credited for.** `nogl-d-dark.png`, `ph9.png` middle: clean and legible. Reuse its drawing code for the strip (item 9) and for the compare ghost.

---

## What to keep

- The intro script and copy (`introAfter-d-dark.png`, `ph10.png`).
- Readout popovers: plain meaning, analogy, real-engine range, maths, model (`readout-d-dark.png`).
- The combustor bench and its exit view (`comb-d-dark.png`, `exitpose-d-dark.png`).
- The Mach 2 inlet with ramps and shocks, and its "Along the duct" chart (`inletM2-d-dark.png`).
- The fan map with the hatched stall region (`map-d-dark.png`).
- Phone sheet structure: Shape / Results / Learn, peek and half (`ph7.png`, `ph8.png`).
- Numbers that are right and worth protecting with tests: airliner 319 kN / 8.66 static and 16.1 g/(kN s) at cruise; geared 159 kN / 7.65; 1940s turbojet 13.9 kN / 28.5 / OPR 4.0 / 810 °C.
