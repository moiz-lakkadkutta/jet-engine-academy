# Shape Lab

Change the shape of one part of a jet engine and watch the whole engine answer. Tilt a fan blade, open a nozzle, move air to the front of the combustor, or redraw the engine itself; thrust, fuel per thrust and turbine temperature update as you drag, and every number says which model produced it and how far to trust it.

Four workbenches: **Blades** (fan, compressor, turbine), **Inlet & nozzle**, **Combustor**, and **Engine**. Sixteen missions, from "make the fan stall" (Beginner) to "beat the preset" (Graduate). Back to the course: [`../../knowledge-tree/index.html`](../../knowledge-tree/index.html).

## Run it

Serve the repository root (so `../core/engine-sim.js` and the course link resolve) and open the page:

```
python3 -m http.server 8000          # from the repository root
open http://localhost:8000/simulator/shape-lab/index.html
```

Or build one file you can open or host anywhere:

```
node simulator/shape-lab/build.mjs   # -> simulator/shape-lab/dist/shape-lab.html
```

three.js (r147) and the fonts come from CDNs. Without WebGL or without the CDN the lab draws a flat view; without `../core/engine-sim.js` it uses the built-in cycle (no part throttle). Everything else works the same.

Test switches, in the query or the hash: `?intro=0` skips the first-visit intro, `?nogl=1` forces the flat view, `?theme=light|dark`, `?rm=1` reduced motion, `?tier=low|mid|high`, `?debug=1`.

## Test it

```
bash simulator/shape-lab/tests/run-all.sh
```

Runs the physics self-tests (`physics.js`, `core-bridge.js`, `cycle-fallback.js`) and the headless UI test `tests/ui-smoke.mjs` (Playwright + Chromium). The UI test serves the repo itself, loads the page, checks for console errors, visits every workbench, part, chart tab, engine preset and part preset, drags the hero slider, runs every mission against a crafted design (including predict-first), round-trips a design through the share link, plays the 30-second intro, checks the phone layout, and checks the flat-view, no-scene and no-core fallbacks. To run it offline, point `SL_THREE_DIR` at an unpacked `three@0.147.0` npm package (`npm pack three@0.147.0` and untar); set `SL_SHOTS=/some/dir` to keep a screenshot per step.

## Customise it

Everything a learner sees is data in **`sl-data.js`**; no UI code needs to change.

| To change | Edit in `sl-data.js` |
|---|---|
| A control's range, step, label, level or popover text | `CONTROLS.<bench>` (one object per control; `min`/`max` may be per part) |
| An engine preset | `ENGINE_PRESETS` (a physics preset id plus overrides and a technology year) |
| A part preset ("Fighter fan", "Two ramps at Mach 2") | `PART_PRESETS.<part>` |
| The readouts per part and their formats | `READOUTS`, `ENGINE_READOUTS` |
| Charts per part, and the level they appear at | `CHARTS` |
| Model cards (what each model is, its valid range, research line) | `MODELS` |
| Missions: goal, live progress, check, hints, predict-first | `MISSIONS` |
| Captions, intro, toasts, warning fixes | `COPY`, `FIXES`, `CHAIN` |
| Technology years (turbine temperature limit, cooling) | `TECH` |
| Flight conditions offered in the pill | `CONDITIONS` |

Physics constants live in `physics.js` (`CONSTANTS`); the mapping from lab controls to physics inputs is `sl-physics-adapter.js` (`archCore`, `bladePart`, `nozzlePart`, ...).

## Files

| File | Owner | What it does |
|---|---|---|
| `index.html` | B | page shell, layout and design tokens, script order |
| `sl-data.js` | B | every control, preset, readout, chart, model card, mission and caption |
| `sl-state.js` | B | `window.ShapeLab`: state, events, undo/redo, share-link codec, storage |
| `sl-physics-adapter.js` | B | maps the lab design onto the physics libraries; caching and scheduling; warnings and model ranges |
| `sl-ui.js` | B | top bar, dock / phone sheet, controls, readouts, engine bar and strip, popovers, missions, compare, intro |
| `sl-charts.js` | B | the canvas charts, their text summaries and tables |
| `sl-scene.js`, `scene-dev.html` | A | the 3D stage and its flat fallback (talks to the rest only through events and `ShapeLab.scene`) |
| `physics.js` | physics | component physics: blade rows, inlet, nozzle, combustor, cycle cards |
| `core-bridge.js` | physics | runs the course's whole-engine core (`../core/engine-sim.js`) on the lab's cards |
| `cycle-fallback.js` | physics | the built-in design-point cycle used when the core is missing |
| `build.mjs` | B | single-file build into `dist/` |
| `tests/` | B | `run-all.sh`, `ui-smoke.mjs` |
| `DESIGN.md`, `PHYSICS-API.md` | | the spec and the physics contract |

## Honest limits

- **Design-point thinking.** Each part is sized at sea-level take-off; other flight conditions and the throttle run the whole-engine core off-design. Part readouts (meanline blade rows, quasi-1D ducts, a zonal combustor) are trends with stated valid ranges; outside them the lab says so and marks the number with "≈".
- **Throttle needs the core.** The built-in fallback cycle cannot part-throttle, so without `engine-sim.js` the engine numbers stay at full rating and the thrust readout is marked as outside the model's range, with the reason.
- **Shape-only controls.** Lean, diffuser length, inlet bleed, combustor swirl, fuel type and the afterburner are drawn but not yet in the physics; they carry a "shape only" tag and never change a number.
- **The nozzle throat** scales the nozzle's own flow; the engine is not re-matched to it.
- **Missions** are checked against the same models, so they teach trends the models capture; they are not certification maths.
