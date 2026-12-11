# Handoff: Module 04, Inlets, nozzles, installation & acoustics

- **Page:** `modules/04-inlets-nozzles-acoustics/index.html` (about 620 KB, self-contained, three.js r147 from jsDelivr)
- **Live artifact:** https://claude.ai/artifact/L2EhbeD19cd4kZ1iHWvebz
- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/1 (branch `claude/project-thread-j1d6a8`, open, not merged)

## Done
- All 12 concepts (i1–i12) in the 7-part structure, with a Beginner path (i8, i4, i1, i7, i6, i11) and a Show all path.
- Five 3D scenes plus a 2D fallback (`#nogl`):
  - nacelle, pylon and wing (inlet streamtube, reverser, liner, chevrons, duct modes, distortion disc);
  - Mach 2 ramp inlet (shocks, unstart);
  - C-D nozzle (shock diamonds, thrust arrows);
  - airport certification diorama (schematic, not to scale);
  - boundary-layer-ingestion tail fan.
- Interaction:
  - drag handles on the stage, each with a keyboard and slider equivalent (`src/handles.js`);
  - Web Audio engine, off by default;
  - predict-first experiments that play out with a verdict;
  - two-try quizzes;
  - missions;
  - label de-collision.
- Apply it:
  - noise lab (file upload plus demo sounds, FFT, blade-passing tone finder);
  - C-D nozzle build guide;
  - nozzle sizing challenge;
  - Python exercises in `exercises/` with solutions.
- **Accuracy:** all 30 findings in `design/accuracy-review.md` are fixed.
- **Interactivity:** UX P0 items from `design/ux-review.md` are done except the partial ones listed below.
- **Tests:** `window.__modI.selfTest()` passes 100/100 in WebGL at 1280x800 and 390x844, in `#nogl` and in `#rm`, with zero console errors. A real-WebGL sweep covered all 12 concepts × 7 steps.

## How to build and test
- **Sources:** `modules/04-inlets-nozzles-acoustics/src/`
  - `app.js`: UI and router
  - `tries.js`: interactives
  - `physics.js`: formulas
  - `scene.js` / `sceneB.js`: 3D
  - `handles.js`: drag handles
  - `labs.js`: noise lab and challenge
  - `selftest.js`: self-tests
  - `head.html`: CSS and markup
  - Concept copy, maths and quizzes are parsed from `design/i-spec.md`. Edit there, not in the JS.
- **Build:** run `python3 src/build.py` to regenerate `index.html`. A rebuild reproduces the committed file exactly.
- **Test:**
  1. In `tests/`, run `npm i playwright three@0.147.0` (the harness routes the jsDelivr URLs to local three).
  2. Run `node tests/v4final.js` for self-tests in all modes, and `node tests/v4sweep.js` for the screenshot sweep.
  3. Change the hard-coded `/home/user/...` output paths in `v4*.js` first.
  4. For real 3D in headless Chromium, launch with `--use-angle=swiftshader --enable-unsafe-swiftshader`.
- **Hash routes:** `#home`, `#lab`, `#i4`, `#i4-try`, `#i10-check`, etc. Debug routes: `#nogl`, `#rm`.

## Left to do (next steps, in priority order)
1. **Real devices.** Check the sound and vibration on a real phone (iOS Safari and Android Chrome), and check performance on a low-end phone.
2. **Signature interactions that are only partly built:**
   - S3: crosswind grip and "smoke wand" on the inlet.
   - S4: landing HUD with a brakes-only ghost for the reverser.
   - S5: draw the extra engines and coloured rings in the decibel mixer.
   - S6: Doppler listening on the flyover.
   - S7: blade and vane steppers on the model, and a strobe.
   - S2: screech sound.
   - S1: ghost of the old engine.
3. **Remaining UX P0 items:**
   - force arrows on the reverser model;
   - ring spacing that follows tone pitch;
   - a "Show me on the model" button after a quiz miss.
4. **Skipped P1/P2 items from `design/ux-review.md`:**
   - #13 coach marks
   - #17 live mic (blocked in artifact viewer; works only if hosted elsewhere)
   - #18 draggable charts
   - #19 maths linked to the model
   - #20 real-engine presets (fan pressure ratio values need sourcing)
   - #21 inline glossary
   - #22 path finale
   - #23 keyboard orbit
   - #27 the "Later" chip
   - #30 units toggle
5. **Shared kit migration.** The shared-kit thread (PR 19, `kit/physics/gas.js` JetGas, `kit/ui/tokens.css`, `tools/build.mjs`) asked that gas-dynamics code use the kit. It offered to migrate this page after PR 1 merges.
6. Update `modules.json` / root README status for module I. This thread didn't touch shared files.

## Known issues
- The airport scene is schematic: runway distances are compressed and heights stretched 1.5×, so the 3° glide is drawn steeper. The labels carry the true distances. This could be stated in the chart caption.
- At 820x900 the airport view is readable but small.
- The i10 Liner panel's expert toggle was not in the sweep.
- The nozzle lip grip sits at the exit plane even at area ratio 1.0, where there is no divergent cone.
- On phone, first-view grip hints can cover a label until the first drag.
- In i6, i7 and i8, a label's dot sits under its own grip.
- Some models are tuned sketches and are labelled "illustrative" on the page: i1 lip separation constants, the ground-vortex rule, i3 distortion and the i7 nacelle bucket.
- Figures not confirmed by search:
  - V2500 mixer, so it was removed from the list;
  - the ground-vortex constants;
  - the illustrative A320neo-class noise levels;
  - N1 speeds and blade counts for CFM56-7B, LEAP-1A and GE90-115B, which were checked from memory only.
- A read-only `window.__modI.dbg` test getter ships in the page; remove it if unwanted.
