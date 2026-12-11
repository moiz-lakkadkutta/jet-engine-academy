# Handoff: Module 03, Cycle analysis & engine performance

- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/15 (branch `claude/project-thread-pd8jut`, mergeable, no CI configured)
- **Published page:** https://claude.ai/artifact/3DEc4zrjNwAyy2EdhU9vhh (knowledge-tree links point to the tree artifact in the published copy)
- **Files:** everything lives in `modules/03-cycle-and-performance/`

## What's done
- `index.html` (about 484 KB, self-contained; three.js r147 from jsDelivr, 2D fallback without WebGL or CDN). It has:
  - 13 concepts c1 to c13 × 7 steps (hook, intuition toy, in the engine, maths, try it, go deeper, quiz);
  - a live parametric 3D turbofan with station chips, an energy budget, heat and force toggles, and an exploded view;
  - a Lab with six tabs: Engine, T-s, Trade-offs carpet, compressor Map (slam, surge, limiter, bleed, stators, hot day), Mission (Breguet, sizing), Detective (gas path analysis);
  - level filter, light/dark, phone and landscape-phone layouts, progress synced via `jet-tree-learned`.
- `models/cycle-model.js`: the two-spool turbofan model. `CYC.selfTest()` gives 212 passed, 0 failed (validation cases A to L in the spec).
- `exercises/`: build-a-turbofan in Python, pyCycle rebuild, engine detective, kitchen-table experiments, with solutions in `solutions/`.
- Three review rounds were done (design critiques are in `_build/design/critique-*.md`). The last suite run in real WebGL (SwiftShader) gave:
  - 0 console errors;
  - 0 scrolled frames in an in-order view walk at 5 sizes;
  - no overflow at 360 to 400 px;
  - no text under 14 px;
  - class-collision check clean.

## How to build and test
- **Sources:** `_build/src/` holds the HTML shell, CSS and JS modules. `_build/src/cyc.js` must stay identical to `models/cycle-model.js`.
- **Build:**
  ```
  cd _build && npm i && python3 build.py
  ```
  This writes `../index.html` and runs `classcheck.py`. A rebuild reproduces the committed file byte for byte.
- **Tests:** Playwright scripts are in `_build/tests/`, mainly:
  - `suite.js`: full suite;
  - `seq.js`: in-order scroll and state walk;
  - `h.js`: multi-size harness;
  - `shots2.js`: screenshots.

  Several of them still hard-code `/tmp/cwork/...` paths. Repoint them to `_build/` and `_build/node_modules/three` before running. They intercept jsDelivr and Google Fonts and serve three from local `node_modules`. Launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- **Quick model check:**
  ```
  node -e "const C=require('./models/cycle-model.js');console.log(C.selfTest?C.selfTest():C)"
  ```
  Or open `index.html#selftest`.
- **Design docs:**
  - `_build/design/spec-c.md`: the full design spec;
  - `_build/design/BUILD-NOTES-c.md`: revisions 1 to 3, deviations, risks.

  Python prototypes are in `_build/proto/`.

## What's left (next steps)
1. **Test on a real GPU and phone.** The 3D has only been seen under SwiftShader. Check:
   - bloom, exposure and nacelle brightness;
   - frame rate on a mid-range phone;
   - the exploded view on device.
2. **Hero engine size at 1280 px.** It is only about 250 px wide. The fix is to make the hero dock compact, or float the insight card beside the slider, so the free stage area grows. Also enlarge the short-screen hero engine (about 145×96 at 844×390).
3. **Leftover layout flags:**
   - the slam `#msg` briefly covers the engine top at 820/390/844×390;
   - the "Pressure ratio" chooser chip runs under the slider value at 667×375 (`stage.css`, `.short #desk .chooser`);
   - "OPR 60" and "F135 →" carpet labels sit close at the right edge;
   - the engine can slip under the readout line after the user zooms;
   - the c3 engine at 844×390 is 224×132 (target 260×130).
4. **Flaky check:** in one `seq.js` run at 820, lab-map did not open on a 20 ms deep-link-then-Lab switch. It did not reproduce, but it is unexplained.
5. **Shared kit migration** (from the shared-kit thread, PR 19): take ISA, nozzle, constants, Breguet and units from `kit/physics/gas.js` (JetGas). Keep this module's cycle, map, mission and GPA logic. Re-run selfTest after the migration.
6. **Model fidelity:** the page and exercise 1 use constant cp, so TSFC is about 12% higher than pyCycle's (taught in worksheet 02). An optional upgrade is variable cp(T) in the model; it needs the selfTest targets re-baselined. The 737-800-like 4,500 km trip fuel is about 15.9 t and could be retuned. Idle T4 is hidden below 70% speed rather than fixed in the model.
7. **Not re-checked since revision 2:** keyboard-only pass, flat `#nogl` fallback visuals, lesson copy. Citations were partly written from memory and should be verified.
8. **Polish:** the hook pictures are small line icons; illustrate them.
