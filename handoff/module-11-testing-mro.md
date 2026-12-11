# Handoff: Module 11 (Testing, certification, operations & MRO)

- PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/10 (branch `claude/project-thread-bkhnmv`, open, not merged)
- Published page: https://claude.ai/artifact/Jr7P1iMm8wqWZkEAu7TKjE

## Done
- `modules/11-testing-certification-mro/index.html`: "One Engine, One Life". You follow engine ESN 011 from its test cell, through the certification stand, the wing, a borescope, the shop and a micro turbojet. There are 14 stops (o1 to o14). Each stop has four beats (hook, intuition, in the engine, try it) and a notebook (maths, go deeper, quiz). The bottom rail is the EGT-margin life line. The page also has:
  - progress, a level filter, search and deep links (`#concept=o6&beat=2`)
  - a 2D fallback without WebGL
  - light and dark themes, and reduced motion
- 3D is three r147 from jsDelivr, with the same pinned files as the knowledge tree. It uses RoomEnvironment, ACES and bloom. The page is about 504 KB, compacted.
- Readable source: `src/index.src.html`. Rebuild the page with `node src/min.js src/index.src.html index.html`. min.js needs `acorn`: change the require path on line 3, or `npm i acorn`.
- `exercises/`: E1 to E7, all offline, with solutions in `exercises/solutions/`.
  - E1: C-MAPSS trend and remaining-useful-life notebook, using a synthetic generator in `engine_data.py`. The real data is described in `get_cmapss.md`.
  - E2: gas path solver.
  - E3: economics.
  - E4: borescope grading.
  - E5: test cell uncertainty.
  - E6: reliability and ETOPS.
  - E7: capstone plan and safety.
- Rounds so far:
  1. Fable spec.
  2. Opus build.
  3. Fable critique, which failed the build with 8 P0s. The critique is in `src/test/critique-round1.md`.
  4. Opus rebuild, which fixed all P0s and most P1s.
  5. Two parallel polish clusters:
     - o3 now plays bird, blade-off and ice/rain in slow motion in 3D, with a pass/fail verdict.
     - o4, o10 and o12 now react in the 3D world.

## Test results at handoff
In real WebGL (headless Chromium with SwiftShader), `__jetO.selfTest()` passed:
- 31/31 at 1280x800 and at 390x844
- 24/24 with `#nogl`

Walking all 14 stops × 4 beats found:
- no panels pushed off-screen
- no horizontal scroll
- no page errors, apart from blocked font requests in the sandbox

## How to test locally
- Open `index.html` in a browser. The 3D needs internet for jsDelivr.
- Run `__jetO.selfTest()` in the console. Other hooks: `__jetO.go('o9',3)`, `__jetO.open('contents')`, `__jetO.state()`.
- Playwright scripts are in `src/test/`:
  - `st.js` runs selfTest at both sizes.
  - `check.js` walks every stop and beat in light and dark, checks for off-screen panels and saves shots.
  - Both have hard-coded paths: the page path, and `/home/user/tools/node_modules/three` for serving three locally. Adjust them or drop the `page.route` lines if the CDN is reachable.
- Launch Chromium with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

## Known issues / next steps
1. The "More below" pill covers the end of a control row on some Try-it beats (o5, o6, o10, o12 on desktop). Move it into the flow, or offset it.
2. o12 phone: the 3D cost-board column labels sit partly under the top bar. Reframe the o12 phone camera pose.
3. o3 phone: the bench inset title is hidden to avoid ugly wrapping. Give it a short title instead.
4. Not yet checked on a real phone or GPU. Watch for the Combustion module's bug, where a CSS class was shared between 3D label overlays and page views. In this module, 3D labels are built in JS; grep `label(` and make sure no class name collides with a view or sheet class.
5. Fact check: the spec wrote CS-E and 14 CFR 33 paragraph numbers and paper citations from memory. The builder hedged and corrected obvious errors, but a pass against primary sources is still due: CS-E 790/800/810/840, §33.76/33.77/33.78/33.87/33.94, Saxena 2008.
6. Cut P2 items: bird slow-motion from more angles, drag-to-place sensors (o8 uses a tap list), sound, completion certificate, cutaway cut faces.
7. The module README status says "first version shipped". The root README and modules.json were not touched (they are owned by the coordinator).
