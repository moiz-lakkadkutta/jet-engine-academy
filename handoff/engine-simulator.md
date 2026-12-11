# Handoff: engine simulator (core, Engine Lab, Engine Workbench)

Branch `claude/project-thread-2gp7k0` · [PR 12](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/12) (open, not merged; main merged in at the time of writing).

Hosted pages (private to Moiz until shared):
- Engine Workbench: https://claude.ai/artifact/63kc4KNd7HxPdoHPzxYweQ
- Engine Lab: https://claude.ai/artifact/W5BTaRt48NCyfRzYyWWVa2

Each hosted page is `index.html` plus `core/engine-sim.js` (the built bundle). After changing the core, republish that file too.

## What is done

- **Physics core** (`simulator/core/`, contract in `API.md`). It covers turbojet (1 and 2 spool), separate and mixed-flow turbofan (booster, gearbox, afterburner), turboprop and turboshaft, and ramjet. It includes generic compressor and turbine maps, Newton matching, every control mode (T4, Wf, N1, N2, Fn, EPR, shaftPower, T45, P3, T3, rating, PLA), limits, secondary air and cooling, health and fault modifiers, missions, quasi-steady transients with a FADEC-style controller, and NOx and noise indices.
  - Validation: 81 self-tests, including 6 NASA pyCycle cases. Design points agree within 0.7% and off-design within 2.2% (see `VALIDATION.md`). A 960-point random fuzz over all engines gives 0 solve failures.
  - The core builds on the shared kit: the source is `simulator/core/src/engine-sim.js` and takes its gas properties, ISA and flow and component primitives from `kit/physics/gas.js` (JetGas). The file pages load, `simulator/core/engine-sim.js`, is a self-contained bundle built by `tools/build.mjs` (a bundle entry in `tools/pages.json`). Edit the source, never the bundle.
  - Recent additions: `Sim.variables(arch)`, `healthVariables`, `checkSpec` and `VAR_GROUPS`; the `mixer.balance` design option ('BPR' or 'fanPR'); a VBV schedule that protects the booster from surge; a lower flight idle; and `run()` retries once from a clean state.
- **Engine Workbench** (`simulator/workbench/index.html`): an engine-maker style performance and test workstation, built by Fable after Moiz rejected the learner UI.
  - Every input is editable (105 on a turbofan) on a station-numbered schematic.
  - Views: Model, Stations, Maps, Studies, Envelope, Sensitivity, Test cell (fault injection, instruments, gas-path diagnosis) and Builds (presets, saved builds, JSON import and export).
  - Also: SI and Imperial units, a Ctrl K palette, light and dark themes, and all CSS classes prefixed `wb-`.
- **Engine Lab** (`simulator/lab/index.html`): the learner page with a 3D cutaway, eight engines, tabs, mission, throttle slam, compare and challenges. Moiz did not like this UI; the Workbench replaces it as the main tool.

## What is left (next steps, in order)

1. Merge PR 12. The sandbox's PR 17 updates `kit/physics/gas.js` to 1.2.0 (cp extended above 2,000 K). Whichever of the two merges second needs main merged in first. Their gas.js changes and the `PR` alias added here don't overlap.
2. After that merge, run `node tools/build.mjs` and `node tools/test.mjs`, then `node simulator/core/gen-validation.js`. Record in `VALIDATION.md` any numbers that move: points above 2,000 K, such as afterburner points and the stoichiometric TforFar check.
3. Tell the shape lab thread when PR 12 merges; it is waiting to move onto the core and the kit.
4. Workbench gaps: add transient and mission views, efficiency contours on compressor maps, and full turbine maps (only a capacity curve today). Speed up envelope maps on the combat engine (several seconds today), and keep the test log across reloads.
5. Engine Lab: move it to `simulator/lab/src/index.html` with `data-inline` and add it to `tools/pages.json`, or retire it in favour of the Workbench.
6. Add `simulator/workbench` to `tools/pages.json` in the same way, so the hosted page needs no second file.

## Known bugs and limits

- Combat preset (`lowBypassAB`): raising design T4 by about 17 K fails the mixer pressure balance unless `mixer.balance` is 'BPR' or 'fanPR'. The Workbench shows the reason and an undo button. Consider defaulting the preset to 'BPR', but tell the sibling pages first.
- The core accepts absurd inputs (for example HPC PR 400); the Workbench only flags them as out of range.
- Ground idle thrust is about 9 to 14% of maximum, which is high against real engines (about 5 to 7%). Tune it per preset with `control.idleN2`.
- Maps are generic scaled shapes and the presets are textbook-style, not models of any named engine. There are no 3-spool engines, Reynolds effects, inlet distortion or heat soak.
- The 3D and screenshot checks used software WebGL (swiftshader), so how the metal looks on a real GPU is unverified.

## How to run and test

- Core self-test and validation: `node simulator/core/src/engine-sim.js` (source) or `node simulator/core/engine-sim.js` (bundle). Both must report 81 passed.
- Everything, including the kit, the bundle run standalone from a temp folder, and a freshness check of built pages: `node tools/test.mjs`.
- Rebuild the bundle and pages: `node tools/build.mjs`.
- Pages: open `simulator/workbench/index.html` or `simulator/lab/index.html` from the repo. They load `../core/engine-sim.js` and fall back to `core/engine-sim.js`.
- Browser checks used Playwright with Chromium args `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, at 1440×900, 1024×768 and 390×844, in light and dark. Those scripts lived in the container's /tmp and are not in the repo.
