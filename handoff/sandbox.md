# Handoff: Engine Workshop (build-your-own-engine sandbox)

Branch `claude/project-thread-0v5vkp` · PR 17: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/17
Hosted artifact: https://claude.ai/artifact/9NdhoF1ntnjjb75QGbBSXo (slug 43ce5904-7a45-46e0-96f6-751b8c1fb14e)

## Done
- 3D workshop: parts bin (22 built-in parts + 8 experimental-lab parts when present), free wiring of gas, shafts and electric links, inspector, results (T-s, limits, efficiencies, mass), compare, 12 challenges, save, share links (`#d-…`), coach.
- 18 starting engines, from a 1950s turbojet to ramjet, scramjet, hybrid, hydrogen, rotating-detonation and open rotor.
- Physics (`src/sandbox-physics.js`): graph solver, off-design matching (Mattingly method), turbine cooling, limits, mass model. Gas properties come from the shared kit (`kit/physics/gas.js`, JetGas).
- Fly it: live animated flights over 8 missions, on a real aircraft model:
  - drag polar with transonic wave drag and induced drag;
  - ground roll to 1.2× stall speed, energy-method climb, ceiling detection;
  - engine-out climb gradient, fuel and battery burn-off.
  - Flight view: profile chart, HUD, scrubbing, ½×/1×/3× speeds, a faded line of the last flight.
  - Mission builder: route length, hot or cold day, engine failure at lift-off.
- 3D airflow particles move at each part's real gas speed (from its sizing Mach number and temperature) and glow with heat.
- Moved onto the shared kit. Sources are in `simulator/sandbox/src/`, and `simulator/sandbox/index.html` is built by `tools/build.mjs`.
- Kit fix: JetGas 1.2.0 continues cp linearly above 2,000 K, because the polynomial went negative near 2,800 K. The kit thread approved it.

## How to run and test
- Open `simulator/sandbox/index.html` in a browser. It needs the three.js r147 CDN.
- After editing `src/`, run `node tools/build.mjs`, then `node tools/test.mjs`. All five steps pass: kit self-test, 92 kit validation cases, knowledge tree, 93 sandbox checks, and the built-pages check.
- Physics only: `node simulator/sandbox/src/sandbox-physics.js`.
- Browser checks used Playwright with swiftshader WebGL. The scripts lived in /tmp and are not committed. Desktop 1280×800 and phone 390×844 were checked in both themes.

## What's left (next steps)
1. **Merge order with PR 12 (simulator core).**
   - PR 12 also edits `kit/physics/gas.js` (it adds a PR alias to expandDh/expandPR). The two changes don't overlap.
   - Whichever PR merges second should merge main first, keep both changes, and call it JetGas 1.2.0.
2. **After PR 12 is on main, inline the core.**
   - In `src/index.html`, replace the optional `../core/engine-sim.js` loader with `<script src="../../core/engine-sim.js" data-inline>`, then rebuild.
   - Do the same for the experimental lab after PR 14. Its xthermo.js now needs JetGas loaded first; the page already loads JetGas first.
3. **Republish the artifact after those merges.** It currently holds:
   - the built `index.html`;
   - optional `core/engine-sim.js` and `experimental/{components.js, src/xthermo.js, src/models.js}`, copied from the PR 12 and PR 14 branches.
4. **Ideas not done yet:**
   - self-tests for `fly()` (lift-to-drag ratio, take-off roll, fuel ballparks);
   - a vertical lift-off and landing for the helicopter mission (it currently stays at 1,500 m base altitude);
   - payload/range charts;
   - showing the drag polar itself as a chart.

## Known issues
- The hypersonic mission can fly past its route distance while it accelerates (the ramjet template fails to reach Mach 6, which is expected). The chart's x axis then stretches to fit.
- Moving onto JetGas shifted results: thrust by up to 0.5% (scramjet 3.4%), fuel per thrust by 1 to 2.5%.
- In the source page (`src/index.html`) opened directly, the optional core and lab paths don't resolve. Use the built page.
- The old `runMission`/MISSIONS model is still used by the challenges (`evaluateChallenge`). Fly it uses `flyGen`. They could be unified.
- The artifact preview has no WebGL, so the 3D view was only checked locally with swiftshader.
