# Handoff: module 07, Heat transfer, cooling & secondary air ("Staying cool")

- **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/18 (branch `claude/project-thread-djfb0v`, open, not merged, no CI configured)
- **Published page:** https://claude.ai/artifact/2wWE2GesKGEQQtqcrdF7yJ (version "Polish pass", matches the `index.html` in the repo)
- **Everything lives in** `modules/07-heat-transfer-and-cooling/`

## Done

- **`index.html`** is the shipped page: one self-contained file of about 490 KB, minified.
  - It loads three r147 from jsDelivr and falls back to a 2D drawing when WebGL is missing.
  - **Hook:** switch the cooling off and watch the blade pass its melting point.
  - **3D world:** a cambered, twisted HPT blade showing its serpentine passages, ribs, pin fins, film holes, thermal barrier coating (TBC) and fir-tree root.
  - **Separate scenes** for the rim-seal and disc-cavity rig, the combustor liner, thermal management, and the wind-tunnel lab.
  - **12 chapters, h1 to h12.** Each one steps through Hook, Feel it, Engine, Maths, Try it, Deeper and Check, with live physics, predict-then-reveal questions and quizzes.
  - **Page controls:** a level filter, a K/°C toggle, light and dark themes, and progress saved under localStorage keys starting `jea-h-`.
- **`src/`** holds the source parts. `index.html` is built from these, so **edit `src/`, never `index.html` directly**.
  - `00_head.html`: CSS and markup
  - `10_phys.js`: the physics models
  - `20_core.js`, `25_shell.js`: the core and the page shell
  - `28_stage.js`: maps each chapter to its 3D state, plus the readouts
  - `30_ch1.js`, `31_data1.js`: Act I (h1, h2, h5, h3, h4, h12)
  - `32_ch2.js`, `33_data2.js`: Acts II and III (h7, h6, h9, h10, h11, h8)
  - `40_two.js`: the 2D fallback
  - `50_gl.js`: the three.js scenes
  - `60_boot.js`: startup
- **`exercises/`**:
  - h12: a 1D cooled-blade model as a starter, a solution and a notebook. About 22 g/s per blade holds the metal at 1,300 K.
  - h8: a conjugate wall script and OpenFOAM notes.
  - h11: a kitchen heated-plate worksheet, a curve-fit script and sample data.
  - All of these were run and reproduce the numbers on the page.
- **`design/`**:
  - `spec.md`: the full design spec
  - `critique-punchlist.md`: the independent critique; most P0 and P1 items are fixed
  - `polish-brief.md`: the brief used for the parallel polish pass

## How to build and test

```bash
cd modules/07-heat-transfer-and-cooling
node tools/build.js            # readable build -> index.html
npm i terser clean-css && node tools/build.js min   # shipped (minified) build
node --check /tmp/h7page.js    # syntax check of the joined script
# Tests need Playwright + Chromium and a local copy of three@0.147.0
# (npm pack three@0.147.0 && tar xzf three-0.147.0.tgz; set THREE_DIR=<path>/package)
THREE_DIR=/path/to/package node tools/selftest.js   # __jeaH.selfTest() in 5 configs; expect 0 failures
THREE_DIR=/path/to/package node tools/shots.js steps.json  # scripted screenshots (format in its header)
```

- **Self-test:** the last run passed 59–60 checks with 0 failures in all five configs (1280×800, 390×844, 820×900, `#nogl`, `#rm`), with no console errors.
- **URL hash options:** `#tier=medium&ch=h4`, `nogl`, `rm`, `theme=light`. Setting localStorage `jea-h-hero=1` skips the intro.
- **Real WebGL in headless Chromium:** launch with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. It runs at about 1 fps, so wait generously.

## Left to do (next steps)

1. **Check on a real phone and GPU.** Every check so far used SwiftShader. Tune the bloom, exposure and frame rate, and confirm the layout and 3D labels on iOS and Android.
2. **Phone 3D framing:**
   - The h10 drum-cavity outer ring runs off the bottom of the stage.
   - The h9 engine looks small.
   - In h6, the "Turbine blade" label sits just under the readout.
3. **2D fallback on phone:** h6 and h9 are cramped.
4. **h4 opening status:** it shows "Short life 1,403 K", because the coating is hidden so you can see the film holes. Either hide the status chip in h4 or explain it.
5. **Readout lag:** the stage "Metal, hottest section" number lags behind coolant-flow changes. Make only the colour lag and update the number at once (request from the Act I polish pass).
6. **Staircase chart:** the defects in `20_core.js` noted in the punch list are not fixed.
7. **Not yet checked by eye:** reduced motion and the 820 px tablet layout (both pass the self-test). The opening hook was only screenshotted with `#rm`, because auto-rotate times out the capture.
8. **Unverified literature constants:** the rotating-cavity constants (spec §12: Bohn, Owen, Metzger, Lefebvre) are labelled "indicative". Check them against the sources.
9. **Page size:** about 490 KB, over the spec's 280 KB target. Possible cuts: lazy-build the chapter DOM, or trim the Deeper text.
10. **Move to the shared kit:** the kit thread's PR 19 (`kit/`, `tools/build.mjs`) plans to migrate this page after PR 18 merges. Use kit gas properties and theme code instead of adding new copies.
11. **After merge:** set this module to "built" in `modules.json` and the root `README.md` table. Other threads must not edit those files in parallel.

## Known bugs

- The ones listed in steps 2–6 above.
