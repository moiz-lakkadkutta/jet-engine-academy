# Handoff: shared kit (thread "Share common parts across modules and simulators")

Branch `claude/project-thread-td8m72` · [PR 19](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/19) (merged to main). This handoff is on its own branch because PR 19 had already merged.

## What is done
- `kit/physics/gas.js` (JetGas 1.1.0 on main) holds the real-gas cp/h/phi(T, FAR) model, the US Standard Atmosphere 1976 to 85 km, real-gas flow relations, component primitives, the textbook ideal-gas relations (`JetGas.ideal`) and units.
- `kit/physics/flowstation.js` is an NPSS/pyCycle-style FlowStation.
- `kit/physics/validation.js` holds 89 reference cases (ISA 1976, NACA 1135, NIST/JANAF air, Walsh & Fletcher), and all of them pass. Every model, assumption and limit is written up in `kit/physics/MODELS.md`.
- `kit/ui/tokens.css`, `theme.js` (JetTheme) and `progress.js` (JetProgress, which uses the tree's `jet-tree-learned` and `jet-tree-prof` keys), plus `kit/test/harness.js` (JetTest).
- `tools/build.mjs` inlines `data-inline` files so each page stays one file. Pages are listed in `tools/pages.json`. `tools/test.mjs` runs every check.
- The knowledge tree is built from `knowledge-tree/src/`, and its physics model now lives in `knowledge-tree/src/physics-model.js` on top of JetGas. Its numbers match the old version to 9 significant figures, its screenshots match within run-to-run noise, and its self-tests are unchanged.

## In flight in other PRs (not on main yet)
- **PR 12 (core)** moves engine-sim.js onto JetGas, with the source in `simulator/core/src/` and a "bundle" entry type in build.mjs. It also adds a `PR` alias to `expandDh` and `expandPR` in gas.js. I reviewed this and it's OK.
- **PR 17 (Sandbox)** brings gas.js 1.2.0. It fixes a real bug: the cp polynomials go negative above about 2,200 K, so cp now continues linearly above 2,000 K and h and phi are integrated exactly. It also adds 3 JANAF cases. I reviewed this and it's OK.
- **The gas.js clash:** PR 12 and PR 17 both edit gas.js, though not the same lines. Whichever merges second must merge main in first, keep both changes as 1.2.0, rebuild with `node tools/build.mjs`, and run `node tools/test.mjs`. The core's above-2,000 K checks, such as stoichiometric TforFar, will move.
- **PR 14 (Experimental)** is migrated: xthermo takes its ISA and air side from JetGas.
- **Waiting on PR 12:** PR 13 (Life) will migrate in one pass after PR 12 merges. PR 14 and PR 17 will also switch engine-sim.js to `data-inline` after PR 12 merges.

## What is left
1. Merge PRs 12 and 17, resolving the gas.js clash as described above.
2. Migrate the remaining pages onto the kit, one at a time, after each PR merges:
   - **Transients (PR 16):** `engine.js` has its own `isa()` and two-gas constants. Switch them to `JetGas.atmosphere`, `JetGas.COLD` and `JetGas.HOT`.
   - **Cycle module (PR 15):** `models/cycle-model.js` has its own isa, nozzle and constants. Switch them to JetGas and `JetGas.ideal.nozzle`.
   - **Modules 1, 2, 4–11 and 18:** move each to `src/index.html` plus `tools/pages.json`, link `kit/ui/tokens.css`, and replace local ISA and gas-dynamics helpers with `JetGas` or `JetGas.ideal`. Use the textbook mode wherever the page teaches constant-property equations.
   - **Controls (PR 3, already merged):** same as the modules.
   - **Shape Lab (PR 20):** check it against the kit.
3. Next shared layer, `kit/3d/`. Several modules copy the tree's three.js setup and engine geometry word for word (for example PR 3 copies `revolveSolid`, `bladeGeo`, `makeRenderer`, `setupComposer` and `smoothLine`). Extract these from `knowledge-tree/src/index.html` sections 02, 04 and 05. This is the riskiest step for visuals, so screenshot-check every page.
4. Keep the "Migration status" table in `kit/README.md` up to date.

## The gate for every migration
Run before-and-after screenshots at 390×844, 820×900 and 1280×800, in dark and light. Seed `Math.random` and use `#nointro,rm` for the tree. The page's self-test result must be the same. Differences are only allowed within the page's own run-to-run noise. My Playwright scripts are not in the repo: they routed `cdn.jsdelivr.net/npm/three@0.147.0` to a local `npm i three@0.147.0` and blocked Google Fonts for deterministic output, then used pixelmatch to compare.

## Known bugs and limits
- On main, gas.js 1.1.0 gives wrong cp, h and phi above about 2,200 K. PR 17 fixes this.
- Shared progress only syncs between pages on the same origin. Hosted artifacts may be separate origins.
- There is no dissociation model. For H2, scramjets and anything above 2,000 K, the species model in `simulator/experimental/src/xthermo.js` is the extension.

## How to run and test
```
node tools/test.mjs              # all checks, plus a stale-build check
node kit/physics/validation.js   # the reference table
node tools/build.mjs             # rebuild every page in tools/pages.json
```
