# Handoff: Life Lab (engine life & thermal simulator)

- Branch: `claude/project-thread-gsj7sz`
- PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/13 (open, merges cleanly onto main as of 2026-12-11)
- Hosted page (artifact): https://claude.ai/artifact/Vo2K8vSdUZakAUh9uCm36D
- Code: `simulator/life/` — `index.html` (page + 3D), `life-model.js` (all physics, UMD `LifeModel`), `tests/run.js`, `README.md`

## What is done

- Physics model (`life-model.js`), every approximation labelled in `ACCURACY`:
  - 1D thermal network (gas film, TBC, metal, coolant) with film effectiveness
  - Larson–Miller creep with Robinson's rule
  - Arrhenius coating life; TGO growth and TBC spallation
  - Coffin–Manson–Basquin LCF with Morrow mean stress and Miner's rule
  - Campbell diagram and HCF with a Goodman check
  - Lamé disc stress, disc burst margin
  - Jeffcott rotor
  - EGT-margin deterioration, shop-visit policy, cost per engine flight hour
  - Presets: baseline, seventies, noTBC, desert, cmc, resonance
- Plugs into the simulator core (`simulator/core/engine-sim.js`, PR 12) when it is present. The core is anchored at the take-off T4, and a worn engine is solved at fixed thrust. Without the core, the page falls back to a built-in stand-in cycle.
- The page:
  - 3D blade and disc (three.js r147) with Real look, Heat and Life used lenses
  - 25-year fast-forward with playback that pauses at the first spall, the first shop visit and a grounding
  - Detail drawer with charts and equations shown by profile level
  - 6 experiments and 5 challenges
  - Share link (`#design=`), JSON export (uses the artifact `downloads` capability when hosted) and JSON import
- Layout after Moiz's "too overcrowded" feedback:
  - Wide screens: 3D stage, one right-hand panel with Build / Fly / Results / Learn tabs, a slim timeline bar and one verdict card.
  - Phones: stacked layout with sticky tabs.
- Hosted copy: `index.html` loads `../core/engine-sim.js` and falls back to `core/engine-sim.js`. The artifact is published with three files: index.html, life-model.js and core/engine-sim.js.

## How to run and test

- Physics self-test: `node simulator/life/life-model.js` (30 tests, about 11 s).
- Full tests: `node simulator/life/tests/run.js`. These are the 30 physics tests plus 6 core-mode checks, which run only if `simulator/core/engine-sim.js` exists.
- In the browser:
  - Serve the repo root (`python3 -m http.server`) and open `simulator/life/index.html`.
  - `#nointro` skips the intro, and `#selftest` shows the in-page self-test, which should pass 35 of 35.
  - `window.__life` exposes `selfTest`, `play`, `setLens`, `setCursor`, `applyPreset` and `openDetail`.
- WebGL check that was used: Playwright Chromium with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, at 1440×900, 1500×1000, 390×844 and 820×1180, in dark and light. jsDelivr was blocked in the cloud sandbox, so three@0.147.0 was served from a local npm pack through route interception.

## What is left (next steps)

1. **Move onto the shared kit once PR 12 (the core) merges.** PR 19, the kit, is already on main. See `kit/README.md`.
   - Move the page to `simulator/life/src/index.html`.
   - Mark `life-model.js` and `../../core/engine-sim.js` with `data-inline`, and use `kit/ui/tokens.css` where it matches.
   - Replace `isa()` in `life-model.js` with `JetGas.atmosphere` (load `kit/physics/gas.js`), and add no other gas code.
   - Add the page to `tools/pages.json`, run `node tools/build.mjs`, then `node tools/test.mjs`.
   - Compare before and after screenshots on phone (390×844), tablet (820×900) and desktop (1280×800) in both themes. The self-test must still give 35 of 35.
   - Republish the artifact as a single built file.
2. **3D polish.**
   - The platform and shank are plain boxes.
   - The neighbouring blades in the foreground of the blade camera look like a comb.
   - The real-look TBC is still close to white.
   - A light bloom would help the heat view.
3. **Calibration check.** With the newer core, cruise runs about 45 K hotter than in the stand-in cycle. The default blade's first shop visit is about 7,900 flights in core mode against about 12,900 in the stand-in. The core-mode test range was widened to 5k–60k cycles. Decide whether to anchor cruise T4 as well.

## Known bugs and limits

- In the hosted artifact, the "Course" link and the knowledge-tree concept links point to `../../knowledge-tree/index.html`, which doesn't exist there. They need absolute URLs, or hiding in hosted mode.
- The Share link copies the frame URL when hosted. The `#design=` hash may not pass through claude.ai.
- Import uses a plain file input. It hasn't been tested inside the artifact sandbox.
- `__life.setStab` and `__life.setLens` are test helpers. Calling them doesn't always move focus.
