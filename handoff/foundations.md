# Handoff: Module 1, Foundations ("The Engine Asks")

- **Branch:** `claude/project-thread-ogonns`
- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/7 (open; merges cleanly; no CI on the repo)
- **Published page:** https://claude.ai/artifact/LnrYqU4kcfEJWEC736LpXL (version 2, the polished build)
- **Folder:** `modules/00-foundations/`

## What's done

- `index.html` (about 611 KB) is generated from `src/` by `python3 build.py`. Always edit `src/`, never `index.html`. The concept data comes from `knowledge-tree/tree.json`.
- **Lessons:** 13 lessons (f1 to f13). Each one has these beats:
  - hook
  - intuition
  - in the engine
  - maths
  - try it
  - go deeper
  - check yourself (the quiz)
- **3D:** a three.js r147 turbofan with lesson props, plus a full 2D SVG fallback for when there's no WebGL.
- **Around the lessons:**
  - level profiles and search
  - progress shared with the knowledge tree (localStorage key `jet-tree-learned`)
  - plain `#name` routes (`#f6`, `#capstone`, `#lab`)
  - a capstone design review for a 3.4 m fan
  - a lab page
- **Exercises (`exercises/`):** 11 notebooks, F01 to F11, plus executed copies in `solutions/`.
  - The `jetlab` helper library, with its tests in `tests/`.
  - Synthetic data and the scripts that make it.
  - A CAD worksheet and kitchen-table experiments.
- **Design documents (`design/`):**
  - `spec.md` (design spec, by Fable)
  - `critique-1.md` (design review, by Fable)
  - `BUILD-NOTES.md` (build notes, including "Rebuild after critique 1")
  - `qa/` (test scripts)
- **History:**
  1. First build.
  2. Design review rejected it, so the 3D engine, lesson panel and home reveal were rebuilt.
  3. Three lesson groups (f1 to f5, f6 to f10, f11 to f13 plus capstone and lab) were polished in parallel and merged.

## How to run and test

- **Open it:** open `modules/00-foundations/index.html` in a browser. The only network dependency is three.js from cdn.jsdelivr.net.
- **Rebuild:** `cd modules/00-foundations && python3 build.py`
- **In-page self-test:** `await window.__jet.selfTest()` in the console. It should give `pass: true`. The API also has `__jet.go('f6', 2)`, `__jet.state()` and `__jet.report()`.
- **Headless checks (Playwright):**
  - First run `npm i three@0.147.0` somewhere and set `THREE_DIR=<that>/node_modules/three/`. The scripts serve three.js locally in place of the CDN.
  - `node design/qa/selftest.js`: the self-test at 1280x800, 820x900 and 390x844, with and without WebGL.
  - `node design/qa/sweep.js`: steps through every route and beat at phone (dark) and desktop (light). It flags:
    - sideways scroll
    - a shifted layout
    - overlapping 3D labels
    - text under 13.5 px
  - Use Chromium args `--use-angle=swiftshader --enable-unsafe-swiftshader` for real WebGL.
- **Notebooks:** `pip install -r exercises/requirements.txt`, then run `pytest exercises/tests`. Execute the notebooks with nbclient.

Last results: self-test passes everywhere and there are zero console errors. The sweep is clean, apart from the x and y subscripts in f11, which are below the size limit on purpose.

## What's left (next steps)

1. **Test on real devices and browsers:** Safari (macOS and iOS), Firefox and a real Android phone. Everything so far was tested only in headless Chromium with software WebGL. Check:
   - 3D look and frame rate
   - the phone sheet snapping
   - the light theme
2. **Make the f6, f7 and f8 3D props richer.** They are still pale and simple next to the engine.
3. **Fix the f11 instrument dock at 820x900.** It scrolls by 14 px, which cuts off "All controls".
4. **Smaller polish items:**
   - Rail tool names show only on hover or for the current tool. A label under each icon collided with the panel.
   - The f13 "In the engine" view could be framed more tightly.
5. **Test the "Run real Python" button.** It is opt-in and loads Pyodide from cdn.jsdelivr.net/pyodide, and it hasn't been tested yet.
6. **Get a human read-through of the copy** (quality-gate items A4 and A9 in the spec), and write the A9 reviewer sentence.
7. **Verify the real-engine facts** the builder couldn't check. See "Facts softened" in `BUILD-NOTES.md`; for example, the GE90 thrust is given as "about 115,000 lbf".
8. **Update the shared files** after merging. These were left alone on purpose because other threads edit them:
   - the root `README.md` status table
   - `modules.json`, where Foundations still says "not started"

## Known bugs and risks

- The page is about 611 KB, a little over the 600 KB target set in the spec. That's fine for hosting, but watch it on phones.
- If cdn.jsdelivr.net is blocked, the page falls back to 2D on purpose.
- The polish pass made the engine spools turn the other way, to match their blade pitch. Every lesson's 3D view shows this.
