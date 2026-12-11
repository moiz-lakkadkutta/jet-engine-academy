# Handoff: Future propulsion module (modules/12-future-propulsion)

- PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/5 (branch `claude/project-thread-4x2ev2`, open, mergeable, no CI)
- Published page: https://claude.ai/artifact/JnizTdShimCq28zgeK7ZJY (v2 polish)

## Done
- `index.html`: one self-contained page (~960 KB). Immersive three.js r147 stage with the lessons floating over it, in the knowledge tree's look (light/dark, phone bottom sheet, 2D fallback, reduced motion).
- Hook "Make the fan bigger": turbofan morphs to geared fan to open fan, with live jet speed, wake loss and fuel.
- All 13 concepts (n1..n13), each with 7 parts (hook, intuition, in the engine, maths, try it, go deeper, quiz) and 5 quiz questions with explanations. Route: n1 n2 n3 n11 n5 n4 n12 n6 n7 n8 n9 n10 n13.
- 7 procedural scenes: A propulsor, B aircraft (power trains, LH2 tank, distributed wing), C detonation ring, D combined cycle, E flames, F motor, G fuel cell.
- Capstone A `#capstone-hybrid` with `exercises/hybrid_trade_study.ipynb`. Capstone B `#capstone-mdo` with `exercises/mdo_bypass_ratio.ipynb`. Kitchen-table experiments are in `exercises/README.md`.
- Progress syncs with the tree through localStorage `jet-tree-learned`. Knowledge tree links work from file: and claude.ai.
- Facts marked "verify" in `DESIGN-SPEC.md` §10 were checked. SR-71 and SABRE figures were corrected.

## How to build and test
- Source is in `source/` (`src/core`, `src/scenes`, `src/concepts`, `src/styles`, `src/template.html`). Build with `node source/build.js`, which writes `../index.html`. Use `--check` for node --check plus the 169 physics self-tests.
- The architecture and the M12.scene / M12.concept API are in `BUILD-NOTES.md`.
- In-page tools: `__m12.selfTest()`, `__m12.go(id, part, step)`, `__m12.report()`. Headless runner: `node source/test/run.js '<plan json>'`.
- For real WebGL in headless Chromium, launch with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, and serve three@0.147.0 locally if jsDelivr is blocked.

## Known issues / next steps
1. Bloom, ACES exposure and the metal look have never been seen on a real GPU. Check them on a real device, especially the scene A open fan and the scene B glass.
2. Two self-test failures remain:
   - n10 hook "Chrome area": 69% wide and 83% phone. The mode label is counted, so either shrink the label or exclude it from the test.
   - "Chrome area (pane)" at 820x900: 45–50% against a 45% limit on long captions (n10, n11, n4–n8). The test and the shell's 55% pane caption cap disagree; pick one.
3. On the wide sheet, the Try-it readout strip cuts off rows of six readouts. Add wrapping or a fade.
4. The intro "twist" (traffic doubles) shows one engine. The spec wanted a "x2 flights" picture on stage.
5. At 820 px, some lower controls need a scroll.
6. Not yet done:
   - Root `README.md` and `modules.json` status for module 12 (left for the coordinator).
   - OpenMDAO path in the MDO notebook (guarded and not executed).
7. The full critique is at `/home/user/work/crit/CRITIQUE.md`. It was not committed and its P1/P2 items were mostly addressed. Re-run a fresh critique against the README quality gate before calling the module final.
