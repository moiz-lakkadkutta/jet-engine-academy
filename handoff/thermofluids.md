# Handoff: Thermofluids module (02)

- **Branch:** `claude/project-thread-r47man`
- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/9 (mergeable, no CI configured, no review comments)
- **Published page:** https://claude.ai/artifact/S96onssiNqAKM4zzNomJji (v3, matches commit `bdc60bd`)
- **Folder:** `modules/02-thermofluids/` (only this folder plus this file were touched)

## Done
- `DESIGN.md`: full design spec ("One Duct"): 5 chapters, 14 concepts (t1 to t14) with final copy, widgets, quizzes, physics reference values and acceptance tests.
- `index.html`: built page (859 KB raw, 276 KB gzipped).
  - three.js 0.160 stage with a flat 2D fallback.
  - Lessons as full-screen beats.
  - 34 widgets, quizzes, levels, and progress shared with the knowledge tree (`jet-tree-learned`).
  - Daylight and night themes.
  - Rebuilt engine cutaway with an exergy ribbon.
- `exercises/`: kitchen-table experiments (with safety notes), notebooks 01 to 05, 07 and 08 with hidden solutions, and `06-su2-openfoam-nozzle.md` with `cases/su2` and `cases/openfoam` (both actually run: shock within 0.4% of 1D theory).
- `BUILD-NOTES.md`: per-builder notes, deviations from the spec, and the three polish passes.

## How to build and test
```
cd modules/02-thermofluids
(cd tools && npm install)            # katex + esbuild (pinned)
python3 build.py                      # src/ -> index.html (minified; --no-minify to debug)
node tools/selftest.js                # expect 266 passed, 0 failed
node tools/shots.js --interact        # Playwright interaction asserts
node tools/shots.js --routes "#t13,#t9" --sizes 1280x800,390x844 --themes dark,light
python3 exercises/check_all.py --notebooks
```
- Screenshots need three@0.160.0 unpacked at `/tmp/tf/package` (`npm pack three@0.160.0 && tar xzf ...`), or set `THREE_DIR`.
- For real WebGL in headless Chromium, use `--use-angle=swiftshader --enable-unsafe-swiftshader` (already in `shots.js`).
- `--cdn blocked` tests the offline flat stage.

## Known bugs and rough edges
- **Phone free explore:** the hidden-lesson card is cramped at 390 px.
- **t11:** the top cascade blade is cut off at the edge.
- **t14-cost:** the "DNS" and "largest supercomputers" labels crowd each other.
- **t6-bl:** the "turns turbulent" label sits close to its marker.
- **t1-pump:** shows "Pressure ratio 1.00 ×" at rest.
- **820 px (tablet):** the rig is small above the dock.
- **Station toggle:** there is no dock control to show engine station numbers; only lesson beats turn them on.
- **Speed:** frame rate was only measured in SwiftShader (13 to 16 fps); not checked on a real GPU or phone.
- **Long widgets:** several widgets are taller than one screen and scroll inside their beat.
- **Exercise 06:** the fine SU2 RANS mesh (400x80) never converged, so there is no three-mesh GCI. The exercise says so.
- **t14:** the DNS cost prefactor is unconfirmed and labelled order of magnitude. The exponent follows Choi & Moin 2012.

## Next steps
1. Look at the page on a real phone and laptop GPU (motion, frame rate, sheet dragging) and tune bloom and particle counts.
2. Fix the small label and layout issues above (t11, t14-cost, t6-bl, t1-pump, phone free-explore card, tablet rig size).
3. Add a dock toggle for engine station numbers.
4. Split the widgets that are taller than a screen into two beats.
5. After merge, update the root `README.md` and `modules.json` status for Thermofluids. These were deliberately left alone because other module threads edit them.
