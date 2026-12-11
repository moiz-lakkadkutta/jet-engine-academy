# Handoff: Module S, Mechanical design, structures & rotordynamics

- **Branch:** `claude/project-thread-g4brt7`
- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/6 (open, not merged)
- **Published page:** https://claude.ai/artifact/EXkSXLgs5eRm79wFm6qi3j (private to the owner)
- **Design spec and review:** `handoff/structures-rotordynamics/spec.md` (authoritative design) and `handoff/structures-rotordynamics/critique.md` (design review; all P0, P1 and P2 items are done except those listed below)

## Done

Everything lives in `modules/09-structures-and-rotordynamics/`.

`index.html` is about 378 KB, minified and self-contained. It loads only three@0.147.0 from jsDelivr and Google Fonts.

- **3D world:** a "spin rig" (shaft, 24-blade disc, containment ring, turbine disc, oil-damped bearings, seal, planetary gearbox) driven by one speed lever.
- **Concepts:** all 13 (s1–s13) in six chapters. Each has 7 steps: hook, intuition, in the engine, maths, try it, go deeper, check.
- **Interactives:**
  - burst speed with a material picker
  - finite-element convergence
  - Goodman diagram and Miner's rule
  - Campbell diagram driving the 3D blade
  - squeeze-film damper
  - oil system game
  - planetary gear builder
  - Larson–Miller creep
  - Paris-law inspection planner
  - Jeffcott whirl
  - blade-off containment
  - Monte Carlo fleet with a 10×10 disc grid
  - 24-blade mistuning ring
- **Rest of the page:** 52 quiz questions, a level filter, progress (also mirrored to the tree's `jet-tree-learned`), wide, pane and phone layouts, light and dark themes, reduced motion, and a full 2D fallback.

Other folders:
- `src/` holds the readable source. Rebuild with `npm i terser clean-css && node src/build.js`. `PLAIN=1` builds without the compressed lesson text.
- `exercises/` has 10 Python exercises with solutions in `solutions/`, tap-test data, a CalculiX deck in `calculix/`, and `kitchen-table.md`.
- `models/README.md` describes the procedural model.

## How to run and test

- Open `index.html` in a browser. Hash `#nointro` skips the intro.
- In the console, `__mods.selfTest()` should give 76/76 with 3D and 75/75 in the 2D fallback.
  - Other helpers: `__mods.go('s6', 4)` (concept, step 0–6), `__mods.report()`, `__mods.home()`.
- Headless check: use Playwright Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader`. If the CDN is blocked, route `cdn.jsdelivr.net/npm/three@0.147.0/**` to a local `three@0.147.0` npm package.
  - Last sweep: all 91 concept steps at 1280×800 (dark) and 390×844 (light), with 0 console errors and no page shift.
- Exercises: `python exercises/solutions/exNN_*.py` (numpy and matplotlib only).

## Left to do (next steps)

1. **Real-device check.** All screenshots used software rendering, so check on a real GPU and a real phone:
   - bloom halo look
   - frame rate
   - web fonts (they were blocked in the sandbox)
   - CSS class collisions with 3D label overlays (none found in the sweep, but not checked on a device)
2. **CalculiX deck.** `exercises/calculix/disc.inp` has never been run because `ccx` wasn't installed. Run it and compare against `ex01`.
3. **"In the engine" text.** Some steps may still be long; the spec caps them at 70 words visible.
4. **Narrow screens.** The step-tab row and the scope's "+2" overflow on phone are functional, but could be refined at 360 px.
5. **Tree links.** Deep links into the knowledge tree use `../../knowledge-tree/index.html#concept-<id>`. They work in the repo but not inside the standalone published page.
6. **Status.** After merging, update root `modules.json` and the README status for module S. Module threads did not edit shared files.

## Known bugs or limits

- Toy model constants (containment, creep fit, S–N, Paris, Monte Carlo distributions) are illustrative. The page labels them that way.
- Mistuning amplification in the model is about 1.3–1.6×, which is modest, and the copy says so.
- The fleet grid animates in over about 1 s, so a screenshot taken too early shows a partial grid.
