# Jet Engine Academy kit

The shared code every module, simulator and the knowledge tree builds on. When something is used in more than one place, it lives here. A fix then happens in one place and reaches every page at its next build.

The goal is the same as in an engine maker's toolset: one validated thermodynamic base, one station convention, and one set of units. Every model above that base names its assumptions and is checked against published data.

## Layers

| Layer | What | Where | Owner |
|---|---|---|---|
| L0 | Gas properties cp/h/phi(T, FAR), ISA atmosphere (US 1976) to 85 km, real-gas flow relations (total/static, sonic, nozzle, flow through an area), component primitives (polytropic or isentropic compression and expansion, burner energy balance), textbook ideal-gas relations (isentropic, normal shock, Prandtl-Meyer, area-Mach), units | `physics/gas.js` → `JetGas` | shared kit |
| L1 | FlowStation, in the NPSS/pyCycle style: W, Tt, Pt, FAR, ht, s, corrected flow, statics from a Mach number, an area or a static pressure, bleed, enthalpy mixing. Stations use SAE ARP 755 numbering | `physics/flowstation.js` → `JetFlowStation` | shared kit |
| L2 | Engine elements, maps, shafts, Newton matching, ratings, transients, validation against NASA pyCycle cases | `simulator/core/engine-sim.js` → `EngineSim` (PR 12) | simulator core thread |
| L3 | Pages: the knowledge tree, 13 modules and the simulators (Lab, Life, Transients, Sandbox, Experimental, Shape lab) | each page's `src/` | each page |

UI and test layers sit beside these. The rules for using the UI layer are in `DESIGN.md`.

| File | Global | What |
|---|---|---|
| `ui/tokens.css` | | One Breath design tokens: stage colours, ink, accent, the light/dark sheet palette, fonts, motion |
| `ui/theme.js` | `JetTheme` | the one light/dark mechanism (URL `#theme=`, then the saved choice, then the OS), the pre-paint snippet every page inlines, reduced motion |
| `ui/temp.js` | `JetTemp` | the one temperature colour scale (seven anchors, 220–1,873 K): CSS and linear (three.js) colours, AA text variants, GLSL, the shared legend |
| `ui/progress.js` | `JetProgress` | one learner record: concepts learned, profile, theme. It uses the tree's existing keys, so progress isn't lost |
| `ui/test/` | | node checks for the design system: JetTemp anchors, lightness, contrast and colour-vision deficiency; JetTheme precedence and the pre-paint snippet |
| `test/harness.js` | `JetTest` | the one self-test shape (`ok`, `near`, `rel`, `skip`, `done`) used by every page's `__jet.selfTest()` |

## Two levels of physics, on purpose

- **Real gas** (`JetGas.cp`, `compress`, `nozzle`, `FlowStation` …): cp varies with temperature and fuel-air ratio. This is what the simulators and the tree's live numbers use.
- **Textbook** (`JetGas.ideal.*`, `JetGas.COLD`, `JetGas.HOT`): a calorically perfect gas with the gamma you pass in. Modules that teach the closed forms keep showing exactly the equations and numbers on the page.

Both come from one file, and `validation.js` checks that the real gas reduces to the textbook in the cold, low-speed limit.

See `physics/MODELS.md` for every equation, assumption, validity range and source.

## How a page uses the kit

1. Author the page as `<page>/src/index.html`. Link the kit files, and any of the page's own source files, with `data-inline`:
   ```html
   <link rel="stylesheet" href="../../kit/ui/tokens.css" data-inline>
   <script src="../../kit/physics/gas.js" data-inline></script>
   <script src="physics-model.js" data-inline></script>
   ```
   CDN scripts (three.js r147 and its add-ons) and fonts stay as normal tags.
2. Add the page to `tools/pages.json`.
3. Run `node tools/build.mjs`. It writes `<page>/index.html` with everything inlined, so the published page is still one self-contained file that works as a hosted artifact. Page size is not a constraint, so nothing is trimmed.
4. Run `node tools/test.mjs` before committing. It runs the kit self-test, the reference validation and the model tests, and it fails if any built page is out of date with its sources.

The source page also works directly when served from the repository root, which helps while editing.

### JS bundles (a library other pages load as one file)

The engine simulator core is authored at `simulator/core/src/engine-sim.js` and built from the kit, so the file pages load (`simulator/core/engine-sim.js`) still needs nothing beside it. A bundle entry in `tools/pages.json` lists the parts in order:

```json
{ "bundle": ["kit/physics/gas.js", "simulator/core/src/engine-sim.js"], "out": "simulator/core/engine-sim.js" }
```

`node tools/build.mjs` concatenates them. Every part but the last runs in a function scope where `module`, `exports`, `define` and `require` are undefined, so a UMD part takes its browser branch and sets its global (`globalThis.JetGas`) in Node and in the browser alike. The last part is left as written, so the bundle still exports through `module.exports` and runs its own self-test. `--check` covers bundles too, and `tools/test.mjs` runs the bundle from an empty temporary folder (`tools/run-standalone.mjs`) to prove it is self-contained.

## Rules

- **Don't copy kit code into a page.** If a page needs something the kit lacks, add it to the kit with a test, or ask the layer's owner.
- **Never change a kit function's meaning silently.** You may add fields and add functions. Changing a result needs a version bump, a note in `MODELS.md` and the validation re-run.
- **Every new model or primitive needs a reference case** in `physics/validation.js` with a cited source and a tolerance.
- **Migrating a page must not change what a learner sees.** Compare before-and-after screenshots on phone (390×844), tablet (820×900) and desktop (1280×800), in dark and light. The page's self-test must give the same result. Any difference beyond the page's own run-to-run noise blocks the migration.
- **The kit does not impose a lesson shell.** Each module keeps its own teaching design. Only what is the same everywhere is shared.

## Migration status

| Page | Physics | Tokens | Build | Notes |
|---|---|---|---|---|
| Knowledge tree | ✅ kit `JetGas` | ✅ | ✅ | Pilot. All station numbers are identical to 9 significant figures. 24 screenshots match within the page's own run-to-run noise. Self-tests are unchanged. |
| Simulator core (PR 12) | planned: L0/L1 under EngineSim | | | owned by the simulator core thread |
| Life, Sandbox, Experimental, Transients (PRs 13, 17, 14, 16) | planned: on EngineSim / JetGas | | | Sandbox and Experimental load the core from a separate file today, so they break as stand-alone artifacts. The build step fixes this. |
| Modules (PRs 1–11, 15, 18) | planned: textbook mode | | | after each PR merges |
