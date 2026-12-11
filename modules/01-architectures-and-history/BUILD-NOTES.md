# Build notes: module 01, "One Fire"

Built from `design/spec.md`, following the course README's quality gate and reusing the knowledge tree's tokens, `store` helper, progress key and look.

## What was built

- **`index.html`** (548,362 bytes; the limit is 600 KB). One self-contained file.
  - Scripts come only from `cdn.jsdelivr.net/npm/three@0.147.0` (UMD build plus `examples/js` add-ons: OrbitControls, RoomEnvironment, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass). Fonts come from Google Fonts.
  - No remote images, `fetch`, iframes, `alert`/`confirm` or downloads.
  - Routing is a plain `#name` hash. Every storage access is in try/catch (`jet-tree-learned` is shared with the tree; the page's own keys are `jet-arch-*`).
  - The whole script is wrapped in `{ }` with a guarded boot. Without WebGL, or without the CDN, the page falls back to a full 2D/SVG section.
- **3D engine:** one procedural model that morphs across nine key shapes (turboshaft to scramjet) on the Dial, with:
  - the Speed lever;
  - cutaway, explode, heat, stations and spools views;
  - reheat;
  - the Whittle and pulse-jet swap models;
  - flow ribbons, bloom and a tone-mapping finish;
  - three quality tiers (high/medium/low), chosen automatically or with `--tier-x`.
- **Napkin model:** §6.2, copied exactly. All 28 rows of the §6.5 check table are reproduced (selfTest 14).
- **Learning content:**
  - 13 lessons in three acts, each with hook, intuition, in the engine, maths, try it, check yourself and go deeper, at four depths;
  - the intro sequence; the Notebook (path, lesson, compare and table views); the time rail; search;
  - the Studio capstone (7 missions, scoring per §9.3); the finish card.
- **Layouts:** wide (≥ 1100), pane (760 to 1099), phone (< 760). Light and dark themes, reduced motion, keyboard control.
- **`window.__arch`:** the API of §10.2, plus a `selfTest()` with 32 checks.
- **`exercises/`:**
  - `balloon-thrust.md`: the §9.5(a) copy.
  - `cutaway-labelling.html`: a printable worksheet. The K4 and K5 sections are drawn from the page's own profile tables.
  - `napkin-engine.ipynb`: parts 0 to 9, each with a self-check and a hidden solution. The solutions were extracted and executed with nbclient, and all 15 checks pass. The student version runs top to bottom without errors.
  - `engines.csv`: the 26 engines of §8.11, with an `approx` column.
  - `README.md`.

## selfTest results (Playwright + Chromium, SwiftShader GL)

| Viewport | Tier | Mode | Result |
|---|---|---|---|
| 1280 × 800 | medium | WebGL | 32/32 |
| 1280 × 800 | high | WebGL | 32/32 (on one earlier run, check 7 "Morph cost" measured 2.54 ms against 2.5 ms; software GL, noisy) |
| 820 × 900 | medium | WebGL | 32/32 |
| 820 × 900 | low | WebGL | 32/32 |
| 390 × 844 | low | WebGL | 32/32 |
| 390 × 844 | high | WebGL | 32/32 |
| 1280 × 800 | – | no WebGL (`nogl`) | 28/28, 4 skipped (3D-only checks) |
| 390 × 844 | – | `nogl` + reduced motion | 28/28, 4 skipped |

- **Console:** no errors in any run. The only messages are SwiftShader "GPU stall due to ReadPixels" warnings.
- **Text and layout (check 30):** no text under 14 px, and no horizontal overflow at 390 px.
- **Triangle budget:** high about 400k, medium about 234k, low about 115k.

## Screenshots reviewed

All of §10.3, desktop 1280 × 800 at tier medium and phone 390 × 844 (×2) at tier low, light and dark, plus extras:

- the pane at 820 × 900;
- the 2D fallback (free and stations);
- the Studio board, the path view and the time rail;
- the Whittle swap model;
- reduced motion;
- search with a typo ("bypas") and with no results.

The files are in `/tmp/arch-shots/` (outside the repository), named `{nn}-{name}-{desktop|phone|pane}-{light|dark}.png`.

Fixes made after review:
- the bloom was too strong;
- the jet pipe was cut off in the intro;
- station pins collided on the phone;
- the context pill overlapped the rail title on the phone;
- the caption covered too much of the screen in the pane layout;
- the lever thumb overlapped the explode button;
- the primary button was hidden in the phone's sticky row.

## Deviations from the spec

1. **Exploded labels in lesson a13** are hidden until the naming game is complete, because they would give away the answers. In free play they show as specified. Screenshot 10 is taken during a13, so it shows no labels.
2. **selfTest 15 (crossovers).** The spec's wording "no turbomachine thrust above Mach 3.5" conflicts with the verbatim model: the turbojet still makes some thrust up to about Mach 4.5. The check tests that no turbomachine *wins* above Mach 3.5.
3. **selfTest 20** excludes the Pioneers group from the thrust-to-weight range check. The W.1 (1.5) and Jumo 004B (1.2) values are real.
4. **The lesson titles in the UI** are the spec's lesson titles, not the tree's concept names (selfTest 19 notes this). The ids and order agree with `tree.json`.
5. **"Simplified: the real engine has more stages here"** is shown in the a13 feedback when the learner taps the low-pressure turbine, the only thinned row. There is no separate part card in free play.
6. **Balloon sheet:** "foil-free non-latex balloons" became "latex-free balloons", because foil balloons are themselves the usual latex-free option.
7. **Notebook part 1:** the spec's outline says "half the power for the gentle one". The lesson a1 figures it reproduces give about 3.5 times less (21 MW against 73 MW), and the notebook follows the lesson.
8. **Notebook part 8:** the optimum pressure ratio for 1,700 K comes out at about 47 at sea-level static (35 at 1,500 K, 65 at 1,900 K) and about 74 at cruise. The text says "about 47, call it 50".
9. **Notebook part 9:** the ICAO databank could not be fetched (no network access to it here, and no figures were invented). The fit instead uses the spec's rounded published static and cruise TSFC values, and the notebook tells the learner how to repeat it with the databank's four points per engine. The conclusion the spec expects still holds: T4 and k trade along a valley and cannot be separated. The best fits for the GE90 and LEAP also come out at unphysical T4, which the notebook explains.
10. **Size** is 548 KB: under the 600 KB limit, but over the 520 KB target.

## Known risks and weaknesses

- **Performance on real phones is untested.** All GL testing used SwiftShader on a CPU. The acceptance item "30 fps Dial drag on a mid-range phone" needs a real device.
- **Visual quality** is good at the key shapes. Mid-morph frames show some dissolve speckle where the shells cross-fade.
- **Weak views:** the Whittle swap model is crude, and the heat view reads mostly blue except around the combustor and in reheat.
- **The time rail** labels only the handle's year, not every tick.
- **Unverified facts:** the §12 "re-check" items (GE9X service date, PW1100G pressure ratio, RISE figures, F119 dry thrust, Harrier hover wording, Olympus efficiency) are displayed with "about" or the spec's softer wording, but have not been checked against primary sources.
- **Not walked cold:** no new user has walked through the page at 390 px yet (§10.5).
- **Tree ticks:** the round-trip through `jet-tree-learned` is tested inside the page (selfTest 22), but not with the tree open on the same origin.

## Round 2 (response to design/critique-1.md)

Everything below was rebuilt or changed against `critique-1.md`. Where the critique and the spec disagree, the critique won. Page: 595,200 bytes (limit 600 KB; the round-1 target of 520 KB in P2-6 was not met, see the end of this section).

### P0

| Item | What was done |
|---|---|
| P0-1 grey haze | The bloom composer is gone (the effect scripts are no longer loaded). The engine is drawn straight to an antialiased canvas with ACES tone mapping. Glow comes from soft additive radial sprites at the combustor and afterburner. The floor shadow is one mipmapped radial sprite, max alpha 0.35. No low-resolution buffer is ever upscaled. |
| P0-2 speckle | Removed the hashed-alpha discard. Each shell batch has two meshes on one geometry: an opaque pass for fully present parts and a sorted, true-alpha pass (`depthWrite:false`) for parts fading in or out. In spools view the casings get opacity 0 and are hidden; only rotors and shafts show. |
| P0-3 plume | Rebuilt as an open, additive, unlit cone. Alpha falls as (1 − t)^1.6 along its length and with view angle at its edge. Core alpha 0.42 to 0.7, bypass 0.10. Length capped at 3.0 units so it ends inside the safe area. |
| P0-4 framing | The a11 geared step uses the same side pose as the other layouts (fitted from the engine bounds). a8 pose fits engine plus load. New selfTest 33 walks every step of every lesson (78 steps). It fails if the engine leaves the safe area or crosses the caption, or if the camera sits inside the engine. |
| P0-5 caption | Rebuilt. Order: eyebrow, title, hook (3 lines with "more"), two readouts, the Try-it card with its controls inside, nav row. The stage caption has no scroll box. `fitCaption()` steps down in five levels if needed: 2-line hook, 1-line hook, compact numbers, smaller title, then the hook and numbers are hidden. Body text lives in the lesson behind the book button. selfTest 33 fails if any Try-it control or the primary button is off screen or clipped, or if the caption scrolls, at every step and size. |
| P0-6 phone sheet | Sheet `min(52% H, 440 px)` in lessons. The rail shrinks to 56 px and shows the current name only. The sheet grows to at most 70% H when a card needs it. After level 5 it shrinks back to the smallest height that still fits. Readouts sit inside the card. Try-it controls are visible without scrolling at 390 × 844 for every lesson step (selfTest 33). |
| P0-7 next | Always "Next: {title}" or "Next step: {name}". It is outlined until the task is done or the step needs nothing, then filled. Never "Skip to". Step dots sit beside it at 44 px. Lessons with more than eight steps (a9, 16 years) show "7 of 16" and a progress bar instead. Eyebrow: "LESSON 4 OF 13 · ACT I · BEGINNER". The Studio's eyebrow is "CAPSTONE". |
| P0-8 placeholders | a3 starts on station 2 (15 °C, 1×). The first screen flips to "Same fire. Bigger, slower push. 42% less fuel." with "Thrust: unchanged" under the readouts. a1 and a2 hide the chart and jet line. a12 has one fan-state line, driven by the same test as success. Free play shows the engine's name and what it is for. Where a turbojet cannot fly (ram, scram), the second readout becomes "Push per kg of fuel (a turbojet: none)". Dashes became words ("no push", "cannot take off"). selfTest 33 checks every lesson step, plus free play at 9 engines × 4 speeds, for dashes, NaN and undefined. |
| P0-9 disclosure | The chrome is introduced by lesson: a4 lever, a5 chart, a3 stations, a13 explode, a12 heat. Each arrives with one 600 ms pulse and a one-line orange tag that clears after 3.6 s. Free play and returning learners get everything. |
| P0-10 tap targets | Pins are at least 48 px apart on a phone and 40 px on a desktop, centre to centre. When one row cannot hold them they alternate between two rows with leader lines (selfTest 13 now checks these values in 2D). On the phone dial the digits are gone and only the current, Shaft and Scramjet names show. The nine nodes are marks on one large drag target (the rail), not nine 38 px buttons. Tap anywhere snaps to the nearest node, and the handle keeps its keyboard slider. Nodes 8 and 9 are about 55 px apart. The close button sits 16 px in, with its focus ring inside. |
| P0-11 museum cutaway | New palette with four metals: titanium fan with a dark leading edge, steel compressor, nickel hot section with a heat tint, painted nacelle with a polished lip. Environment intensity is 1.25. Enamel cut faces by zone. Flange rings with bolt circles at five stations and a seam on the exhaust cone. The combustor glow is the brightest thing on screen. Root-cause fix: the nacelle lip is a closed profile whose band was never filled (stale buffer), which drew the "silver pipe". It is now filled, with an ear-clipped cut cap rewritten as the profile morphs. Close-up: `hero-closeup-desktop-dark` (2× crop of the hero). |

### P1

| Item | What was done |
|---|---|
| P1-1 heat | Lit, 72% tint, a new ramp (compressor teal to yellow, combustor white, turbine orange) and a legend reading "15 °C to 1,600 °C". |
| P1-2 exploded | Groups are spaced by 14% of engine length (at least 0.95 units). The nacelle lifts up, the core cowl drops down and the fan moves forward. The pose is fitted to the whole train's projected width and height. Labels stagger into two rows when they would touch. |
| P1-3 Whittle and generator | Whittle rebuilt: double-sided impeller with 17 curved vanes per side, a cut casing with two intake eyes, scroll, ten delivery pipes running back to ten reverse-flow cans (three cut open with glowing flame tubes), elbows turning forward into a single-stage turbine, and a jet pipe with a tail cone. Generator rebuilt: finned painted frame, end bells, coupling, skid with feet, terminal box with three glands and cables, status lamp. |
| P1-4 rail labels | The peak label sits on a solid plate. The jet label became a fixed "--- jet speed" legend, moved to the left when the best engine is at the right. The context pill steps around the peak label. On the time rail the pill has a fixed home. |
| P1-5 interface words | a7 has an Ignite button in the card, a12 a Reheat off/on control in the card, and a4/a6/a7 an in-card speed slider. |
| P1-6 quiz | A wrong pick shows only its own explanation plus "try another". The right pick gets a tick and the accent border. The first answer is stored. |
| P1-7 phone immersion | Notebook, Compare and Studio on a phone keep a 160 px live stage strip at the top. The Studio's choice shows there as the 3D engine. |
| P1-8 compare | Every point is labelled (greedy placement with leader lines). The year axis runs to 2030. Groups are a segmented control and questions a 2 × 2 grid. Choosing a point drives the stage engine. |
| P1-9 a5 | New wording. Success fires at Geared (tested: hold 1 s at s 3 to 3.6), showing "56% of the turbojet's fuel. Further left the nacelle has to go: next lesson." A part tied to a later step now waits and says "Press Next step: Fighter to start" rather than running early. |
| P1-10 theme | Stage, caption and phone sheet stay dark in both themes (they float on the stage). Notebook, Compare, Studio and search follow the theme, with a soft shadow where the light sheet meets the stage. |
| P1-11 units | km/h on every Beginner slider and readout. The scorecard shows "Push per kg of fuel: 61 (turbojet 35)". |
| P1-12 reheat | From the model at take-off (low-bypass, s = 5): 59.6 → 86.4 kN (×1.45) for ×3.1 fuel flow. One wording everywhere: "about half as much thrust again for about three times the fuel flow". The a12 intuition says "Fuel flow roughly triples", the quiz answer is "About three times", and a10's text uses the same phrase. The F100 worked example keeps its real maker figures (×4.2), labelled as the real engine. selfTest 18 fails on the old phrases and checks the model ratio. |

### P2

- P2-1 done: every decade is labelled on the time rail ('30 … '20 on phone). The handle's own year replaces the nearest one.
- P2-2 done: the Studio's "can't" list is grouped by reason, e.g. "Three engines (Open fan, Geared, Turbofan): a fat fan and nacelle cannot push supersonically". The bar list reads "The engines that can fly it" when some cannot.
- P2-3 done (with P1-8).
- P2-4 **not done**: the ram and scram shells still have no fuel struts or shock pattern in the ribbons. There was no time left after the P0/P1 work. The spike and flame holder are in place.
- P2-5 done: vignettes dropped, and the hook takes the full width.
- P2-6 **not met**: the page is 595 KB, not 520 KB. The removed composer code and caption content paid for the new geometry and checks, but the lesson text (about 230 KB) dominates.

### Pane (820 × 900)

The lesson caption is now two columns: story and numbers on the left, the Try-it card on the right, the nav row full width. The a11 widget was redesigned to fit at every size: one row of four layout buttons, sliders side by side, verdict tiles.

### selfTest, round 2 (33 checks; Playwright + Chromium, SwiftShader)

| Viewport | Tier | Mode | Result |
|---|---|---|---|
| 1280 × 800 | high | WebGL | 33/33 |
| 1280 × 800 | medium | WebGL | 33/33 |
| 820 × 900 | medium | WebGL | 33/33 |
| 390 × 844 | low | WebGL | 33/33 |
| 1280 × 800 | – | 2D fallback | 29/29 (4 GL-only checks skipped) |
| 390 × 844 | – | 2D fallback | 29/29 (4 skipped) |

New or changed checks:
- **13** checks the pin spacing as above.
- **18** checks the reheat wording and the model ratio.
- **29** has a phone limit of 68%, because P0-6 makes the sheet a reading surface (62% measured in free play).
- **33** is the lesson walk described above, plus no overlapping tap targets. The dial handle is allowed over its own node.

Check 7 (morph cost) passes when run alone (1.3 to 2.1 ms). With three browsers running at once on this machine it can exceed 2.5 ms.

### Screenshots (`/tmp/arch-shots-r2/`, 127 files)

- **Standard set:** `{01..14}-{name}-{desktop|phone}-{light|dark}`, plus `pane` for 01, 04, 06, 10, 12 and 13.
- **Lesson walks:** `L-{id}-{desktop|phone|pane}` for all 13 lessons.
- **Named in the critique:** `I-a5-done-desktop-dark`, `I-a11-gear-*`, `I-a12-reheat-*`, `I-a1-slider-phone-dark`, `I-heat-turbofan-*`, `I-scram-desktop-dark`, `x01` fallback, `x05` time rail, `x06` Whittle, and the intro at t = 6 and 8 s (`02b`, `02c`).

All were opened and judged. Every phone shot has scrollWidth 390 and none logged console errors.

Still weak:
- Mid-morph titles in free play ("Between turbojet and ramjet") are generic.
- The orange "New:" tag can briefly cover part of the engine.
- The ramjet and scramjet remain the plainest models.

## Round 3 (polish)

Page: **488,734 bytes** (round 2: 595,200; target 520 KB; limit 600 KB). Sources stay split in `/tmp/arch-src` and are built by `/tmp/arch-tools/build.js` (outside the repository, as in round 2); `index.html` is always rebuilt from them, never hand-edited.

### 1. Ramjet and scramjet (critique P2-4)

- **Shock pattern, drawn like a schlieren photograph.** `shockLayout(s, Mach)` (shared by 3D, ribbons and the 2D section) gives the spike's cone shock plus:
  - **K7:** the cowl lip's reflected oblique shock, one more reflection, then the terminal normal shock (white) that makes the flow subsonic before the burner;
  - **K8:** a four-reflection zig-zag shock train in the isolator; the flow stays supersonic.
  They are glowing lines in the open section plane (one 42-triangle mesh, one draw call). They follow Mach: below the design speed the cone shock stands off the lip and spills, as lesson a7 says.
- **Ribbons show the shocks.** A core streamline runs straight until it meets the cone shock, then turns to follow the spike. Its colour steps up at every shock it crosses, and the normal shock gives the biggest step.
- **Fuel hardware.**
  - K7 has a fuel manifold ring, 12 radial spray bars and two true V-gutter rings (lathed V section, open downstream) joined by six V struts.
  - K8's four spike struts carry fuel jets on their trailing edges, and the 12 wall injectors now squirt angled jets into the stream.
  - The jets (one instanced mesh, orange `#ffb070`, additive) show only while fuel burns. The 2D section draws spray bars, gutters, injector marks and all the shock legs.
- **Budget:**
  - At M 3.2 and M 7 the ram and scram cost 126k/86k/55k triangles and 26 to 34 draw calls (high/medium/low). They are the cheapest shapes on the dial.
  - selfTest 8 now also renders s 7 at M 3.2 and s 8 at M 7. Max stays 259,816 tris at medium (cap 260k).

### 2. "New:" hint tags

`placeNewTag()` scans the viewport on an 8 px grid for the spot nearest the control, scored by weighted overlap:
- engine and station pins ×10⁶;
- the tag's own control ×10⁴;
- caption, rail and other chrome ×10³.

The engine's bounds are `engineScreenRect()`: its outline projected through the camera of the pose it is heading to, including the exploded offsets and the nacelle/cowl lifts (2D: through the section's viewBox). The tag waits for the camera flight to land (up to 2.4 s) and re-lays the pins first. On a phone the tag text is one line ("New in Controls: station numbers."), so it fits the gap between engine and sheet. **selfTest 33** now fires every hint on its lesson and fails if a tag touches the engine bounds or any pin, or leaves the screen. It passes at all three sizes and in 2D. Shots: `10-exploded-hint-*`, `L-a3-hint-phone-dark`.

### 3. Accuracy (spec §12 "re-check" items)

| Item | Page said | Check | Source | Result |
|---|---|---|---|---|
| GE9X airline service | "expected 2027" | Boeing confirmed no 777-9 deliveries before 2027; Emirates targets Q2 2027 | Aviation Week, "Boeing Confirms No 777-9 Deliveries Until At Least 2027"; ch-aviation (Lufthansa, 2Q27); aviationa2z (Apr and Oct 2026) | **Kept** |
| GE9X numbers | 470 kN, BPR 10, OPR 60, 3.40 m, ≈9,630 kg, cert. 2020, 597 kN record | Cert. 25/28 Sep 2020; 134 in fan; record 134,300 lbf, Nov 2017; 21,230 lb | GE Aerospace press release; Wikipedia GE9X (cites FAA TCDS E00095EN, FlightGlobal) | Kept |
| PW1100G-JM pressure ratio | ≈50 | P&W planned "about 50:1, up 11% from 45:1" | FlightGlobal, "P&W on A320neo: more pressure, less cooling" (no TCDS lists OPR) | Kept "≈50" |
| PW1100G-JM other | 147 kN, 2,858 kg, LP ≈10,000 rpm, fan 2.06 m, first run ≈2012 | 147.28 kN (PW1133G), 2,857.6 kg, N1 max 10,047 rpm; first run 1 Nov 2012; 81 in fan | EASA TCDS IM.E.093 issue 14; Wikipedia PW1000G (cites P&W) | Kept |
| UltraFan | ≈380 kN, BPR ≈15, OPR ≈70, 3.56 m, 64 MW, 2023 | 140 in fan; 85,000 lbf (378 kN) on test Nov 2023; gearbox 64 MW on test; BPR 15:1 and OPR 70:1 are design aims | Rolls-Royce UltraFan page; R-R "Advance and UltraFan" (2016) | Kept (marked as demonstrator) |
| CFM RISE | ">20% less fuel", bypass "above 70", rotor ≈4 m | "20% less fuel", "bypass ratio above 70:1", "rotors as large as 13 feet" (3.96 m) | GE Aerospace, RISE launch article (June 2021) | Kept |
| F119 dry thrust | ≈116 kN | 26,000 lbf (116 kN) dry; maker gives only the 35,000 lbf class | P&W F119 fact sheet; Wikipedia F119 | Kept |
| **F119 dry mass** | ≈1,770 kg | 1,769 kg is the **YF119 prototype without its nozzle** (USAF museum); the production engine is about 5,000 lb | Wikipedia F119; National Museum of the USAF YF119 fact sheet | **Corrected → ≈2,300 kg** (page table and `engines.csv`). The a10 question "Which engine pushes hardest for its weight?" now accepts only EJ200 (9.3; F119 now 6.9). |
| **Harrier hover** | "hovered for about ninety seconds at a time" | 90 s is the cooling-water supply at the maximum rate; hovers of 5 minutes and more were flown | aerospaceweb.org Q0123; Wikipedia Pegasus | **Reworded:** "At full hover power the water that kept its engine cool lasted only about ninety seconds, so every hover was rationed." |
| Olympus 593 | about 43% overall at Mach 2 | "about 43%" in supercruise; also OPR 15.5 static, 3,175 kg, 139/169 kN | Wikipedia Olympus 593, citing S. Hooker, *Not Much of an Engineer* (1984) pp. 154-155 | Kept |
| X-43A / X-51A | Mach 9.6 in 2004, about 10 s; about 210 s in 2013 | Firm in spec; consistent | (spec §12) | Kept |

The notebook does not quote any of the changed numbers. Its solution notebook was re-run against the new `engines.csv` (nbclient) and gave no errors. The FireCrawl search tool ran out of credits part-way through, so the remaining checks used the plain web search and fetch tools.

### 4. Size

`build.js` now minifies:
- the script, with terser (wrapped in a function scope so every top-level name can be mangled; two compress passes);
- the stylesheet, with clean-css level 1.

All lesson text is unchanged. `node build.js --plain` still writes the readable page. The selfTest 32 banned-word list is now joined at run time, because terser had folded `'fet' + 'ch('` back into the word.

### 5. Real-device robustness

- **Class collisions:**
  - Overlay classes are prefixed: `ov-lit`, `ov-litb`, `ov-lbl`, and `pin-w` (was the bare `w`).
  - New **selfTest 34** scans every stylesheet rule, media queries included. It fails if a rule that is not scoped to a stage layer can reach a class used in `#ovl`, `#pins`, `#pinlines`, `#leader`, `#fig` or `#sec`, or if a page element outside the stage wears an overlay class.
- **WebGL context loss:**
  - The 2D section takes over at once and keeps following the dial (round 2 showed a stale SVG). Pins switch to 2D projection, and no frame is drawn in the gap before the async lost event.
  - On restore, the environment map is rebuilt and three.js re-sends the buffers.
  - No restore within 4 s, or a third loss, means 2D for good.
  - selfTest 34 loses and restores the context through `WEBGL_lose_context`. The touch script also checks the permanent fallback (`x10`, `x11` shots).
- **DPR:**
  - A pixel budget of 1.4 MP on phones and 4.2 MP elsewhere, on top of the tier caps (never below 1×). A 3× phone at tier low renders at 1.5×.
  - selfTest 34 checks the budget.
- **Touch** (`/tmp/r3/touch.js`): Playwright, `hasTouch` + `isMobile`, 390 × 844 at 3×, real CDP touch events, GL and 2D. All pass:
  - dial drag (s 4 → 0.1);
  - rail tap snaps to Scramjet;
  - Controls → speed slider drag (M 0.8 → 3.2);
  - orbit drag (az 22° → 49.5°);
  - four station-pin taps in a3;
  - no console errors.

### selfTest, round 3 (34 checks)

| Viewport | Tier | Mode | Result |
|---|---|---|---|
| 1280 × 800 | medium | WebGL | 34/34 |
| 1280 × 800 | high | WebGL | 34/34 |
| 820 × 900 | medium | WebGL | 34/34 |
| 390 × 844 | low | WebGL | 34/34 |
| 1280 × 800 | – | 2D fallback | 30/30, 4 skipped |
| 390 × 844 | – | 2D fallback | 30/30, 4 skipped |

Check 7 (morph cost) can still exceed 2.5 ms when several browsers share this machine. Run alone, it measures 1.1 to 1.4 ms.

### Screenshots (`/tmp/arch-shots-r3/`)

- `r1-ramjet-*` and `r2-scramjet-*`: desktop and phone, dark and light.
- `10-exploded-hint-*` and `L-a3-hint-*`: the hint states.
- `01-first-screen-*`.
- `x01-fallback-scramjet-desktop-dark`.
- `x10-context-restored-phone-dark` and `x11-context-lost-fallback-phone-dark`.

### Still weak

- On a phone the scramjet is a slim pipe in a short stage, so its shock train reads as a hairline. It is clear on desktop.
- On desktop, a3's station hint never shows. Its control (`#stBtn`) is hidden there, which was already true in round 2.
- Stage and sheet stay dark in the light theme by design (P1-10), so the "light" ram/scram shots differ only in the sheets.
