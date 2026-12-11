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
- Flame temperature is the equilibrium without NO (NO forms far too slowly to reach equilibrium in a flame; including it lowers T_ad at phi 1 by only 15 to 20 K). All spec checkpoints are reproduced within 15 K.
- The self-test checks "hottest phi between 1.0 and 1.1" at combustor pressures (4 bar and above). At 1 bar and below, Cantera puts the peak near phi 1.13 to 1.15, consistent with the spec's own table (900 K, 1 bar: 2,574 K at 1.1 against 2,569 K at 1.2).
- The burner-stability constants in the physics core had a wrong factor; the page uses the corrected form (flashback near 0.9 m/s, blow-off near 4.4 m/s for a 5 mm tube at phi 1).
- Spark strength in the stirred-reactor relight model is 0.75 (relight possible up to about 25,000 ft), a hand-tuned teaching value.
- Zone model: NOx rate multiplier 0.1176 and a small pressure exponent on the prompt term so the baseline lands inside every calibration target (NOx 5.2 / 9.2 / 34.5 / 38.2 g/kg, CO idle 28.5, Dp/Foo 48.3, SN 5.7). Labelled "teaching model" on the page.
- The random-design sweep uses the game's slider ranges with default mixing; with unrealistically good mixing a rich-front "conventional" design behaves like RQL and can pass.
- Laminar flame speed uses a fitted formula (the optional `sl` table was skipped).
- No separate Canvas-2D proof renderer: real WebGL was available through SwiftShader.
- b9 interiors: the 3D liner hole pattern changes when a design is certified; while exploring, RQL and lean are shown by recolouring and the rail, not a geometry morph (allowed simplification).
- The b13 life-cycle bar splits the core value 35 / 55 / 10 (feedstock / conversion / transport) for illustration; the totals are CORSIA default values. The b14 humidity profile is synthetic and labelled so.
- Equations are HTML with an `aria-label`, not MathML.
- The stage stays dark in the light theme (deliberate: the flame needs a dark backdrop); sheets and cards switch.
