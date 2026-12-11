# Handoff: Materials & manufacturing module (module 08)

- **Branch:** `claude/project-thread-cpqw13`
- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/4 (open, no CI configured)
- **Published page:** https://claude.ai/artifact/HsWv83utqVzMenfGYkkaTB (private to the owner; it matches `index.html` on the branch)
- **Folder:** `modules/08-materials-and-manufacturing/`. The module's README there explains its layout.

## Done

- **`index.html`** (about 483 KB minified, self-contained; three.js r147 from jsDelivr):
  - Hero is a 3D "powers of ten" zoom with six levels: engine → blade → grains → coated skin → γ′ cubes → atoms. It has a scale rail, a breadcrumb back up, and a flat 2D fallback.
  - All 14 concepts (x1–x14) in the 7-step format, with level filter, quizzes, progress (shared `jet-tree-learned` key), search, and light and dark themes.
  - Nine labs: tensile, creep/Larson-Miller, fatigue (paperclip, S-N/Goodman, Paris), γ′/yield anomaly, casting (lost-wax story plus single-crystal grain selector), coating stack, Ashby chart, NDT game, materials map.
  - Also 18 minis, three "Use it" case files, an analogy table and a surprises thread.
- **Stage extras:**
  - "Colour by process" on the engine.
  - 3D single-crystal casting scene on the blade.
  - Glow-only bloom, with a software-renderer tier (`#fx=hi` or `#fx=lo` forces one).
  - Phone performance work: pixel-ratio caps, pausing when hidden, lighter geometry.
- **`exercises/`:** four notebooks (tensile, Larson-Miller, selection, crack growth), each with a `_solutions.ipynb`. Also four kitchen experiments with safety notes, and `assets/*.csv` data.
- **Design docs:** the design spec and critique were written in the cloud session's `/home/user/work/` and are not in the repo. The critique's items 1–19 and 21 are done.

## How to run and test

- **Open the page:** open `modules/08-materials-and-manufacturing/index.html` in a browser, or serve the repo with `python3 -m http.server`.
- **Rebuild after editing `src/`:**
  - Run `cd modules/08-materials-and-manufacturing && python3 build.py`.
  - With terser on PATH or `$TERSER`, the build is minified. `--plain` gives a readable build, and `--out PATH` writes elsewhere.
  - Commit the built `index.html`.
- **Model tests:** `node models/test-x-sims.js` (51/51 pass).
- **Notebooks:** `python3 exercises/build_notebooks.py --run` regenerates them and runs the solutions.
- **Useful hashes:** `#z=0`…`#z=5` (zoom level), `#x2/try` (concept step), `#use`, `#nogl` (force flat fallback), `#fx=lo`.

## Known issues and caveats

- **Software rendering only.** 3D was only checked in headless Chromium with SwiftShader; it has not been seen on a real GPU or phone. Check first:
  - bloom strength;
  - frame rate on a phone;
  - the intro on a phone.
- **Illustrative constants.** Most creep, fatigue, Paris, POD and casting-window constants are teaching models (the page says so). Only the CMSX-4 anchor (982 °C / 248 MPa ≈ 280 h) is a real data point.
- **Unverified facts from the spec:** NTSB report numbers, the "9× creep life" figure, service-entry dates, blade mass and "100,000 nozzles". The NASA report number cited in x9 (Gabb et al., TM-2004-213123) could not be confirmed.
- **Phone:**
  - The casting furnace slides under the top bar at the end of each cycle.
  - While the blade's casting scene is on, its "Try" line still talks about cooling.
- **Sim I (materials map) in full-screen lab mode is bare,** because it relies on the 3D stage.
- **"Diagnose the blade" mini:** the thumbnails are plain grey.
- **Flat 2D fallback drawings are basic.**
- **Page size:** about 483 KB, over the original ~450 KB goal. The biggest saving would be simplifying the 12-scene casting story, about 9 KB.

## Next steps

1. **Review on a real device:** desktop Chrome and a phone, in light and dark. Tune the bloom threshold in `src/80-stage3d.js` if the glow is weak or hazy.
2. **Fix the two phone casting-scene issues** above (`src/83-l1-blade.js`, `src/60-shell.js`).
3. **Give Sim I its own lab view** (`src/71-sims-dfgi.js`).
4. **Verify or soften the unverified facts** in `src/40-data.js`.
5. **Optional:** sound and haptics for the dramatic moments (critique item 20).
6. **Mark the module "built"** in the root `modules.json` and `README.md` table. This thread deliberately didn't edit those shared files.
7. **Merge PR 4.**
