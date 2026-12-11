# Handoff: Controls, sensors & engine systems (module 10, "Be the FADEC")

Status: **first full version shipped and merged** (PR #3, squash-merged to `main` on 2026-12-11).

## Links
- Module folder: [`modules/10-controls-sensors-systems/`](../modules/10-controls-sensors-systems/)
- Page: `modules/10-controls-sensors-systems/index.html` (self-contained, ~579 KB; published as a claude.ai artifact: https://claude.ai/artifact/3iN5itgege2BHZd3eG6B69)
- Design spec: `modules/10-controls-sensors-systems/DESIGN.md`
- Quality-gate critique and the fix plan that was applied: `modules/10-controls-sensors-systems/CRITIQUE.md`
- Exercises: `modules/10-controls-sensors-systems/exercises/README.md`
- Merged PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/3

## What's done
- **Page.** One flight from gate to gate. The 13 concepts are 13 stops, in order: k6, k4, k8, k1, k13, k2, k5, k3, k9, k12, k7, k11, k10.
  - The stops sit over a live three.js engine with its fuel system, a dual-channel FADEC and its wiring harness.
  - Each stop has seven parts: hook, intuition, in the engine, maths, try it, go deeper, check yourself.
  - There are 13 interactive benches, built on a shared bench kit (sticky stage, tabs, HUD, feedback, "More to try").
  - Every stop's 3D scene reacts to its bench.
  - Also included: a 2D schematic view, a no-WebGL fallback, light and dark themes, a phone bottom sheet, a depth filter, progress tracking, search, shuffled quizzes and a finish-screen flight log.
- **Exercises.** 8 Python notebooks, each with a `.py` twin and worked solutions in `solutions/`: ex01 spool PID, ex02 schedules, ex03 fuel metering, ex04 start, ex05 vibration FFT, ex06 Kalman health, ex07 C-MAPSS, ex08 bleed offtake. All of them execute with nbconvert.
- **Arduino rig** in `exercises/rig/`: K-type thermocouple plus pressure sensor, wiring, sketch, a Python logger with `--simulate`, calibration and safety notes.
- **Checks.** The built-in `__k10.selfTest()` passes with real WebGL (ANGLE SwiftShader) at 1280×800 and 390×844, light and dark. There are zero console errors and no layout shift at any stop.

## How to work on it
- Edit `src/*.js`, `src/style.css` and `src/shell.html`, then run `node tools/build.js`. That rebuilds `index.html`. Run `npm i` in `tools/min/` once for the minifiers, or add `--raw` to skip them.
- Tests are in `test/` and use Playwright.
  - `test/pw.js` routes the three@0.147.0 CDN to a local copy. Set `THREE_DIR` to a `node_modules/three/` folder, and `OUT` to the built page.
  - `test/final.js` walks all 13 stops in 4 modes and runs the self-test. Its screenshot output path is hard-coded to the old work folder, so change it locally.

## What's left / known gaps
1. **Arduino sketch was never compiled.** No toolchain was available. Compile `exercises/rig/k13_rig/k13_rig.ino` in the Arduino IDE (MAX31855 default, `USE_MAX6675` option) and test it on hardware.
2. **Not checked on real devices.** All testing ran in headless Chromium with software WebGL. Try the page on a real phone and laptop, especially 3D performance, bloom quality and the phone bottom sheet.
3. **Shared kit migration.** The page copies the knowledge tree's `revolveSolid`, `bladeGeo`, `makeRenderer` and `setupComposer`. The shared-kit thread (PR #19, `kit/`) plans to move these into the kit after this merge. Any new physics, atmosphere or theme code should use `kit/`.
4. **Spec numbers flagged as uncertain** (DESIGN.md §10.3). These are worded cautiously on the page but not verified against primary sources:
   - FADEC frame rate, N1 tooth count, pump pressure and metering Δp, starter power
   - TLD intervals, LOTC target, vibration advisory level, ice-shedding procedure
   - some SAE document numbers and NASA citations
   - C-MAPSS URL and baseline RMSE, MPX5700 details
5. **C-MAPSS links not verified.** The NASA site was unreachable from the build machine. `exercises/data/README.md` gives a search phrase. ex07's reported RMSE comes from synthetic data.
6. **Minor leftovers from the critique** (P2 items, see CRITIQUE.md):
   - no FXAA pass
   - the k10 and k13 3D reactions are only moderate
   - the PhD extra in the certification bench is a toggle, not a tab
   - some possibly unused CSS selectors (card6, chans, chc, cn, fgrid, note, nt, row2, sigt, sigwrap, sumline)
   - lesson.js still renders long chip names, relabelled by a MutationObserver
7. **Size.** The page is about 579 KB (about 200 KB gzipped). Moiz said a big page is fine. `tools/build.js` prints "OVER BUDGET", which is informational only.
8. **Knowledge tree integration.** The module's status in the root `README.md` / `modules.json` was left as "not started", because module threads were told not to edit shared files. Update it.
