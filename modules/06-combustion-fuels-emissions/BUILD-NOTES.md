# Build notes: Module B, Combustion, fuels & emissions

First release, built to the module spec (build order 8.4, all "never cut" items delivered: intro, 14 signature interactives, twists, quizzes, phone layout, 2D fallback).

## Self-test (`await __mod.selfTest()`)

Run headless in Chromium (Playwright) with real WebGL through SwiftShader, three.js r147 served locally in place of the CDN.

| Configuration | Stage | Passed | Failed | Skipped |
|---|---|---|---|---|
| 1280 × 800 dark | WebGL (medium tier, bloom) | 76 | 0 | 0 |
| 1280 × 800 light | WebGL | 76 | 0 | 0 |
| 1280 × 800, `&tier=low` | WebGL (no composer) | 76 | 0 | 0 |
| 820 × 900 (pane) | WebGL | 76 | 0 | 0 |
| 390 × 844 (phone) | WebGL (low) | 76 | 0 | 0 |
| 360 × 740 | WebGL (low) | 76 | 0 | 0 |
| 1280 × 800, WebGL disabled | 2D fallback | 70 | 0 | 6 (3D geometry checks need WebGL) |
| 390 × 844, WebGL disabled | 2D fallback | 70 | 0 | 6 |
| 390 × 844, reduced motion | WebGL, then 2D after the frame-time watchdog stepped down | 76 | 0 | 0 |

No console errors in any configuration (the CDN-blocked run logs only the expected failed script loads, then shows the 2D view). `tools/check_inline.py` passes.

## Screenshots reviewed (renderer noted)

All captured at 1280 × 800 and 390 × 844, reviewed, fixed and re-captured. Real WebGL (SwiftShader) unless noted.

- Core matrix, desktop dark and light, phone dark and light: intro at "Shelter the flame"; home after the intro; path with the level filter; b8 Thread the needle mid-interaction; b10 singing with the ring view; b3 Take one part away (cooling removed, liner glowing); b2 maths with the worked example open; b5 twist revealed; b9 quiz with wrong-answer feedback; practice with notebook cards open.
- Single checks: pane 820 × 900 home and b6; explore mode; exploded view (W, P); each layer alone (air, spray, temperature slice, emissions, sound); b7 flame out (P); b9 with RQL and lean; b14 (P light); b11 (P); analogy table (P light); search with no match; the "This part failed to load" state; 360 × 740 home; reduced-motion intro stills (P); 2D fallback home, b3, b8 at W and P; CDN blocked (2D).

Fixed after review: camera stops (close-ups now look square-on at the cut face from downstream, so injector feed arms no longer block the view); over-bright metals (environment intensity lowered); flame shells (were white blobs; now softer and coloured by mixture); hot-streak field overshooting the flame temperature on the rail; rail end labels clipped; home card height; light-theme home card text; phone lesson header compacted after the Hook so the body shows; stage controls mis-placed during the phone stage-height transition; chart ticks rounded to duplicates; a 2D emissions-mark path bug; b3 Try it crashing (it has no page-level prediction); nudge notebook link; 44 px throttle target.

## Known risks

- WebGL was seen only through SwiftShader. Flame, bloom and emission marks need one tuning pass on a real GPU (spec open item 12.1).
- The page is about 600 KB, above the 450 KB target: about 67 KB of data, 57 KB of model and a large unminified script and lesson text. Minifying would bring it well under 450 KB.
- The b10 scope chart is cramped at bench width; labels sit close to the trace.

## Deviations from the spec, with reasons

- `assets/b-data.json` is 67 KB (target 60 KB): kept the full ignition-delay grid.
- Flame temperature is the equilibrium without NO (NO forms far too slowly to reach equilibrium in a flame; including it lowers T_ad at phi 1 by only 15 to 20 K). All spec checkpoints are reproduced within 5 K. The fuel is liquid Jet A (C12H23) at 25 °C; the checkpoints come from NASA CEA (`sources/cea66.py`), not from our own table script.
- The self-test checks "hottest phi between 1.0 and 1.1" at combustor pressures (4 bar and above). At 1 bar and below, Cantera puts the peak near phi 1.13 to 1.15, consistent with the spec's own table (900 K, 1 bar: 2,574 K at 1.1 against 2,569 K at 1.2).
- The burner-stability constants in the physics core had a wrong factor; the page uses the corrected form (flashback near 0.9 m/s, blow-off near 4.4 m/s for a 5 mm tube at phi 1).
- Spark strength in the stirred-reactor relight model is 0.75 (relight possible up to about 25,000 ft), a hand-tuned teaching value.
- Zone model: NOx rate multiplier 0.188, second-zone share 0.4, mixing time 0.75 ms, 12,000 ppm CO entering the first zone, and a small pressure exponent on the prompt term so the baseline lands inside every calibration target (NOx 5.2 / 9.7 / 30.5 / 37.3 g/kg, CO idle 25.4, Dp/Foo 47.7, SN 6.3). These constants are tuned to those targets, so the targets are put in, not predicted. Labelled "teaching model" on the page.
- The random-design sweep uses the game's slider ranges with default mixing; with unrealistically good mixing a rich-front "conventional" design behaves like RQL and can pass.
- Laminar flame speed uses a fitted formula (the optional `sl` table was skipped).
- No separate Canvas-2D proof renderer: real WebGL was available through SwiftShader.
- b9 interiors: the 3D liner hole pattern changes when a design is certified; while exploring, RQL and lean are shown by recolouring and the rail, not a geometry morph (allowed simplification).
- The b13 life-cycle bar splits the core value 35 / 55 / 10 (feedstock / conversion / transport) for illustration; the totals are CORSIA default values. The b14 humidity profile is synthetic and labelled so.
- Equations are HTML with an `aria-label`, not MathML.
- The stage stays dark in the light theme (deliberate: the flame needs a dark backdrop); sheets and cards switch.

## Polish pass (December 2026)

- **Lesson step row.** The scrolling tab row is gone. The seven parts are now a step row: one icon dot per part on a progress line, done parts filled, the next part ringed in a dashed accent, the current part an accent pill with its name. The row picks the richest layout that fits with no clipping: all seven labels under their icons; else icons plus the current label; else the label without its icon; else a short label ("Engine", "Deeper"). Arrow keys, Home and End move between parts; each tab is named "Step n of 7: …". On phones the lesson header also folds away (eyebrow and Mark-as-learned row) once the body scrolls, so the work area grows.
- **b10 "Make the fire sing" rebuilt.** Status pill (Quiet / Growing / Singing), slow-mo and fast speed switch (the old loop ran at about 0.5 cycles a second, so the growth took over a minute), scope with the newest cycle at the right and an HTML legend instead of in-chart labels, a loudness strip with "× the first kick", and the stability map or growth-rate curve in its own card with its own legend. Charts are 190 to 300 px tall depending on width, all text 14 px or more, all controls 44 px.
- **Charts, everywhere.** The y-axis title now sits above the axis instead of inside the plot (it collided with data in b6, b9, b11, b14), and lines are clipped to the plot area (the b14 mixing line ran out of the card).
- **Fixes found in the 390 px sweep:** b14 readout said "threshold — °C" (the threshold function returns an object; now reads its field); b14 layer label sat under the flight-level handle; b9 dashboard values wrapped mid-number, now value on one line and the detail below; phone rail "peak" label overlapped the curve; desktop throttle "T/O" was clipped; on phones the home card kept the dark glass style in the light theme (the glass style now applies only where the card floats over the stage).
- **Wide Try it: the lesson card tucks into a spine.** With the lesson card and the bench both open, the stage had only 22 % of a 1280 × 800 screen (the self-test minimum is 34 %; earlier runs only tested the home view). Once the bench is live, the card folds to a 76 px vertical step row with an arrow to bring it back; the choice is remembered. `B.freeRect` uses the target width so the camera does not frame against a card mid-transition.
- **Accessibility fixes found by testing inside lessons rather than on home:** every bench slider now has an `aria-label`; phone "Mark as learned" is 44 px; collapsed stage-label dots no longer carry 0 px text; the part pop-up's "Learn this" button is 44 px. On the 820 px pane the lesson header folds like the phone one (it left about 40 px for the body).
- **Build sources.** These edits were made in `index.html` directly. `/home/user/work/bsrc` is now behind; port the changes before rebuilding with `build.py`, or they will be lost.

### Figures checked against sources

| Claim | Old value | New value | Source |
|---|---|---|---|
| CORSIA default, FT forestry residues | 8.3 g/MJ | unchanged | ICAO Doc 06, June 2025 (https://www.icao.int/sites/default/files/environmental-protection/CORSIA/Documents/CORSIA%20Eligible%20Fuels/ICAO-document-06-Default-Life-Cycle-Emissions-June-2025.pdf) |
| CORSIA, FT municipal waste (0 % fossil carbon), spec only | 5.2 | unchanged | same |
| CORSIA, HEFA used cooking oil | 13.9 | unchanged | same |
| CORSIA, HEFA tallow | 22.5 | unchanged | same |
| CORSIA, HEFA soybean (USA) | 40.4 + 24.5 ILUC | 40.4 + **22.5** (24.5 is the older value, allowed only to end-2029) | same |
| CORSIA, alcohol-to-jet sugarcane | 24.0 + 7.3 | **24.1 + 8.7**, ethanol, integrated plant, Brazil (24.0 + 7.3 was the isobutanol pathway with the time-limited ILUC) | same |
| CORSIA, HEFA palm closed pond / ATJ corn (spec only, not on the page) | 37.4 + 39.1 / 55.8 + 22.1 | current: 37.4 + 36.6 / 54.1 + 18.3 | same |
| Fossil jet baseline | 89 g/MJ | unchanged | same (co-processing equation) |
| ASTM D7566 annexes | 8 annexes, A8 = ATJ-SKA | unchanged (A1 FT-SPK, A2 HEFA, A3 SIP, A4 SPK/A, A5 ATJ, A6 CHJ, A7 HC-HEFA, A8 ATJ-SKA) | https://store.astm.org/d7566-26a.html |
| Blend limits | most 50 %, SIP and HC-HEFA 10 % | unchanged | https://altjetfuels.illinois.edu/fuel_types ; IATA SAF technical certifications |
| Blend minimum aromatics, density | ≥ 8 %, 775–840 kg/m³ | unchanged | IATA, SAF blending considerations (2025) |
| CAEP/8 NOx, > 89 kN | 7.88 + 1.408π (π ≤ 30); −9.88 + 2π (to 104.7); 32 + 1.6π | unchanged; CAEP/2, /4, /6 lines also match | 40 CFR 1031.60 (https://www.law.cornell.edu/cfr/text/40/1031.60) |
| Emission indices, large engines | NOx 4–5 / 10–12 / 25–35 / 35–45; CO 15–30 idle; UHC 1–4 idle | **NOx 4–6 / 9–17 / 17–41 / 21–58; CO 12–40, 0.5–3, <1, <1; UHC 0.1–5, ≤0.5, ≤0.2, ≤0.2** (11 engines), with CFM56-7B26 and GE90-115B named | ICAO Engine Emissions Databank values as tabulated in Hong Kong EPD EIA appendix 5.3.1-2 (https://www.epd.gov.hk/eia/register/report/eiareport/eia_2232014/html/Appendix%205.3.1-2%20(a+b).pdf) |
| Jet A / Jet A-1 limits | freeze −40 / −47 °C, flash ≥ 38 °C, 775–840 kg/m³, LHV ≥ 42.8 MJ/kg, aromatics ≤ 25 %, JFTOT 260 °C 2.5 h | unchanged | ASTM D1655 Table 1 (sample of D1655-01, https://cdn.standards.iteh.ai/samples/3462/d3ff3a617a6d4b6fbe10efcfa1eab45b/ASTM-D1655-01.pdf); these limits are unchanged in current editions |
| Schmidt–Appleman at 250 hPa, η 0.35, kerosene | G 1.78 Pa/K, T_LM −41 °C | unchanged (Schumann's fit gives −41.1 °C at G 1.78) | Schumann, Meteorol. Z. 5 (1996) |
| Aviation ERF 2018 | 57 / 34 / 18 mW/m²; "factor of about three either way" | values unchanged; uncertainty now the paper's 5–95 % range, 17 to 98 | Lee et al. 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7468346) |
| SAF production | ≈ 1 Mt in 2024, 0.3 % | **≈ 1.9 Mt in 2025, 0.6 %** | IATA, 9 Dec 2025 (https://www.iata.org/en/pressroom/2025-releases/2025-12-09-04/) |
| Contrail-avoidance trial | 70 flights, "about half", about 2 % fuel | 70 flights over six months, **54 %** fewer contrails, 2 % more fuel | https://blog.google/technology/ai/ai-airlines-contrails-climate-change/ |
| T3 at take-off, π = 40 | about 900 K | unchanged (isentropic estimate with 90 % polytropic efficiency gives about 920 K) | own calculation |
| T4 at take-off | about 1,870 K (1,600 °C) | unchanged, kept as "about" | energy balance in the spec; no primary engine figure found |

Not verified, left as stated: ICAO has a November 2026 edition of Doc 06, but icao.int is blocked from this environment, so the values above are from the June 2025 edition. The ATJ-SKA (Annex A8) blend limit is not checked; the page only says "most allow up to 50 %". T4 for a named engine was not found in an open source. Moore et al. (2017) "50 to 70 % fewer soot particles" was not re-fetched.

### Self-test after the polish pass (`await __mod.selfTest()`)

| Configuration | View tested | Result (pass / fail / skip) |
|---|---|---|
| 1280 × 800 dark | home | 76 / 0 / 0 |
| 1280 × 800 light | b10 Try it, bench live | 76 / 0 / 0 |
| 1280 × 800 `&tier=low` | b2 maths | 76 / 0 / 0 |
| 820 × 900 | b10 Try it; b7 maths | 76 / 0 / 0 |
| 390 × 844 dark | b10 Try it | 76 / 0 / 0 |
| 390 × 844 light | b2 maths | 76 / 0 / 0 |
| 360 × 740 light | b10 Try it | 76 / 0 / 0 |
| 1280 × 800, WebGL off | b8 Try it; home | 70 / 0 / 6 |
| 390 × 844, WebGL off | b10 Try it | 70 / 0 / 6 |
| 390 × 844, reduced motion | b10 Try it | 76 / 0 / 0 |

No console errors in any run. The inline script passes `node --check`, and `tools/check_inline.py` passes. Screenshots are in `/home/user/work/shots2/` (F_* are the final set).

## Fixes from real-device reports (December 2026)

- **Lab / Explore turned the screen blank.** The view class `lab` on `#app` matched the 3D label rule `.lab { position:absolute; transform:translate(-50%,-100%) }` and threw the whole app off screen. View classes on `#app` are now prefixed (`v-lab`, `v-explore`, `v-exploded`); `.nudging .lfoot` became `#app.nudging .lfoot`. The self-test now scans every stylesheet for any class seen on `#app` that also styles a component.
- **Exploded view rebuilt.** Six parts in assembly order on one axis: diffuser (now its own geometry, split from the casing walls at the dump), outer and inner casings with igniters, fuel manifold and injectors, swirlers with dome and cowl, liner, nozzle guide vanes. Shifts are computed in screen space with even gaps after perspective; the camera frames the whole assembly inside the free area (clear of the lesson card, bench, header, labels and toolbar). Wide stages lay it across with labels alternating above and below; tall stages (pane, phone) stack it top to bottom with a label column. Numbered labels carry a name and a plain role; leaders run out to a bus line and slant to their label, keeping order, so they never cross. Tap a part or label to highlight it (the rest dim) and read a one-line explanation with a lesson link. Parts spread as the camera pulls back and close up before it moves in; instant under reduced motion. On phones and panes taking it apart opens the stage full screen and Assemble returns. Lesson pins are hidden while exploded (they were the orphan dots). The 2D fallback uses the same parts, labels and leaders.
- Model 1.1.0: `explode(k, offsets)` and `groupPoints(name)`; `models/combustor.js` and the hash updated.
- Also: OrbitControls max distance 160 (it clamped the framing), a ResizeObserver keeps the camera in step while the phone stage animates its height, a stage swap keeps the exploded view, the cooling-films picking anchor moved onto the inner liner (it failed at 390 and 1030 wide).
- **Self-test, new `sweep` group:** app on screen in every view (27 routes, search, menu) with a pixel probe that the stage is drawn; every stage action, layer, describe and five throttle points; the exploded view in path, b3 and lab (no part overlap, all six labels visible and clear of parts, header and each other, leaders not crossing or passing through labels, one dot per part on the part, no stray markers, picking explains, reassembles). Results: 80/80 with WebGL at 1280 × 800, 1030 × 1260, 820 × 900, 390 × 844 (`tier=low`); 74 + 6 skipped without WebGL at all four. A Playwright click-through (`sweep.js`, real clicks on nav, menu, search, all 14 concepts and their 7 steps, every toolbar and layers-pop button twice, keyboard shortcuts, picking each part, throttle) ran clean at 1280 and 390 with no console errors.
