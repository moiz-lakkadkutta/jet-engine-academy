# Handoff: Shape Lab (simulator/shape-lab/)

- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/20 (branch `claude/project-thread-1fevjj`)
- **Hosted page (private artifact):** https://claude.ai/artifact/CRAX3AUW5pi9XymrNzBWsz

## What's done
- A 3D lab where you reshape engine parts and see the whole engine react. It has four workbenches:
  - Blades: fan, compressor and turbine.
  - Inlet & nozzle.
  - Combustor.
  - Engine: spools, geared fan, bypass ratio, stage counts, mixed or separate exhaust, afterburner.
- Around the workbenches:
  - A persistent engine bar showing thrust, fuel per thrust and turbine entry.
  - 16 missions.
  - A/B compare, undo, and a share link (URL hash) that is also saved in localStorage.
  - Model chips that say what is approximate.
  - A 30-second intro, light and dark themes, a phone bottom sheet, and a flat view when WebGL is missing.
- Physics:
  - `physics.js`: meanline blade rows, quasi-1D inlet and nozzle, combustor correlations.
  - `core-bridge.js`: maps component cards into the whole-engine core `simulator/core/engine-sim.js` (PR 12). It falls back to `cycle-fallback.js` when the core is absent.
- Design spec: `DESIGN.md`. Physics API: `PHYSICS-API.md`. Polish round 1 critique: `CRITIQUE-1.md` (all P0 and most P1 items fixed).

## How to run and test
- Serve the repo root (`python3 -m http.server`) and open `/simulator/shape-lab/index.html`. It needs `simulator/core/engine-sim.js` from PR 12 for the matched core; without it the page uses the simple cycle and says so.
- `bash simulator/shape-lab/tests/run-all.sh` runs these suites; all passed at the last run:

  | Suite | Result |
  |---|---|
  | physics | 110 |
  | bridge | 23 |
  | cycle fallback | 82 |
  | numbers | 212 |
  | Playwright UI smoke test | 116 |

  The smoke test needs Playwright plus Chromium. Set `SL_THREE_DIR` to an unpacked three@0.147.0 if jsDelivr is blocked.
- Single-file build for publishing: `node simulator/shape-lab/build.mjs` writes `dist/shape-lab.html`, which is gitignored and inlines the core if it is on disk.
- Customize:
  - Correlation constants: `ShapeLabPhysics.CONSTANTS` / `setConstants()`.
  - Controls, presets, missions and copy: `sl-data.js`.
  - 3D dev harness: `scene-dev.html?w=blade|duct|comb|engine&<design.path>=value`.

## What's left (next steps)
1. Move onto the shared kit (PR 19) once PRs 12 and 19 merge:
   - Author `src/index.html` with `data-inline` tags and add it to `tools/pages.json`.
   - Use `JetGas` and the tokens instead of local copies.
   - Compare before and after screenshots as `kit/README.md` requires.
2. Remaining critique items:
   - The compare table should show stall margin in points, blank tiny deltas, and stop truncating warnings.
   - Cascade pose framing should include the ribbons.
   - Fan blades need a metallic leading-edge strip.
   - The A ghost should show on benches other than Blades.
   - Light theme is checked on the blade bench only.
3. Since core commit 9cea09b fixed idle and the booster surge, re-check the lab's own idle workaround in `core-bridge.js` / the adapter (idle is set where T4 stops falling); it may no longer be needed.
4. Mission E4 was changed from "halve fuel per thrust" to "cut 40 % with no warnings". Moiz has not confirmed this yet.

## Known bugs and limits
- Airliner and geared presets at Mach 2 fall back to the simple cycle (labelled in the page).
- The three-spool architecture is computed on two shafts (labelled).
- Some controls only change the drawing, not the physics: lean, diffuser length, inlet bleed, combustor swirl, fuel type. They carry a "shape only" tag.
- Supersonic preset take-off fuel per thrust is 24.3 g/kN/s, near the top of its test band.
- Bloom shows a blocky haze under software GPU (SwiftShader) only.
