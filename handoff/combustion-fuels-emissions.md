# Handoff: Combustion, fuels & emissions module (key B, concepts b1–b14)

- Branch: `claude/project-thread-ppiqck` · PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/2 (open, not merged)
- Published page (artifact): https://claude.ai/artifact/EnyKccegvZKeFHBHefBduP
- Folder: `modules/06-combustion-fuels-emissions/`

## Done
- `index.html` (~650 KB, self-contained; three.js r147 from cdn.jsdelivr.net, Google Fonts). "Fire in a hurricane": live 3D annular combustor (18 injectors, spray, swirl, flame coloured by T, emission particles), flame-vitals rail, throttle, 30-second intro ("Shelter the flame"), 14 concepts × 7 steps (hook → quiz) each with a signature "Try it", Path / Map / Lab / Practice views, search, level filter, profile switch, progress in localStorage (`jet-mod-B-*`), light/dark, phone/pane/wide layouts, full 2D SVG fallback when WebGL or the CDN fails.
- `DESIGN-SPEC.md`: the full design spec the page was built from (source of truth for intent).
- `BUILD-NOTES.md`: build decisions, deviations, accuracy table (22 figures checked, 7 corrected, sources).
- `assets/b-data.json` + `precompute_tables.py`: Cantera 3.2 tables (flame T, ignition delay, NOx), also inlined in the page.
- `exercises/`: 8 notebooks (learner copies with folded solutions; `solutions/` executed clean), capstone brief + memo template, kitchen experiments with safety notes.
- `models/combustor.js` + `viewer.html`: the procedural combustor standalone.
- Fixes after Moiz's review: blank screen on Lab/Explore freely (view class `lab` clashed with the 3D label CSS; #app view classes are now `v-*`), exploded view rebuilt as a 6-part labelled assembly, phone step-row tabs, rebuilt thermoacoustics bench.

## How to run and test
- Open `index.html` in a browser (needs internet for three.js + fonts; otherwise the 2D fallback).
- Self-test in the browser console: `await window.__mod.selfTest()` → expect 80/80 with WebGL, 74 pass + 6 skipped without. `window.__mod.report()` shows state.
- Headless tests: `cd tools/test && npm i && node pw.js '{"test":true,"w":1280,"h":800}'` (Playwright + Chromium needed; it serves three from local node_modules, uses SwiftShader). `node sweep.js` clicks through every view and toolbar control. `node dbg.js 1280x800 '["text=Lab"]' '#path'` takes step screenshots into `tools/test/out/`. Hashes `#path`, `#lab`, `#b8` etc. skip the intro.
- `index.html` is the editable source. The old build scripts were not committed and are stale; don't regenerate.

## Known issues / next steps
1. Only ever rendered with SwiftShader: check the flame shader, bloom and frame rate on a real GPU and a real phone (the slow-frame watchdog may drop low-end phones to 2D).
2. At ~1030 px (pane layout) the rail labels "Compressor exit" and "Diffuser exit" touch; space or shorten them.
3. Unverified, still marked "about": newest ICAO CORSIA default values edition (used June 2025), ASTM D7566 annex A8 blend limit, turbine entry temperature for a named engine.
4. The b13 life-cycle split and the b14 humidity profile are illustrative/synthetic (labelled on page); the emissions zone model is hand-calibrated for teaching.
5. b9 shows the other two combustor designs by recolouring, not by changing the 3D geometry.
6. Page is ~650 KB unminified (spec target 450 KB); minify if load time matters on phones.
7. The knowledge tree does not link to module pages yet (left to the tree work).
8. Notebook links on the page point to GitHub `main`, so they 404 until PR 2 is merged.
