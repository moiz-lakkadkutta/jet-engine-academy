# Handoff: Jet engine knowledge tree ("One Breath")

## Links
- Live page (Claude artifact, private to Moiz): https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP
  (slug `b35fb7e6-61b8-45ff-818a-cdf320ee003c`, latest version `1797013361-5440`)
- Built page in repo: `knowledge-tree/index.html` (same file as the live page)
- Source: `knowledge-tree/source/` (concatenated `src/NN-*.js` + `src/page.html`)
- Design docs: `design/` (spec.md, polish-1*.md, accuracy-exploded*.md, physics*.md, physics-model.js)
- No PRs: all work was committed straight to `main`.

## What's done
1. Knowledge tree data: 13 modules, 171 concepts, 260 prerequisite links, 40 hands-on exercises, an everyday analogy per concept (`knowledge-tree/tree.json`, `modules.md`).
2. "One Breath" 3D page (three.js r147 from jsDelivr): 8-stop guided tour (inlet, fan, compressor, combustor, turbine, nozzle, shafts, control), thrust lever, heat view, rail chart, course sheet with all modules and concepts, search, progress in localStorage (`jet-tree-learned`, `jet-tree-prof`).
3. UI/UX polish pass (design/polish-1.md): analogy-first captions, named controls, pressable "Try it" actions, phone layout, `DIVES` table in `src/01-core.js` (empty) as the hook for module deep dives.
4. Accuracy upgrade + teardown (design/accuracy-exploded.md): truer fan/core geometry, Engineering detail layer (VSVs, bleed valves, gearbox, typed bearings, seals, cooling holes, reverser cascades), "Real vs simplified" note per stop, 3-chapter exploded teardown with 11 labelled parts, part cards, colour by shaft, vertical stack on phone.
5. Physics (design/physics.md): a real two-spool separate-flow turbofan cycle model (`src/01-physics.js`, 82 self-tests) drives every readout; Runway / 35,000 ft switch; per-stop physics cards with level-tagged equations; Physics bench (Cycle T-s/p-v, Thrust, Energy Sankey, Blades velocity triangles, What-if lab with 12 guided experiments). Take-off ~307 kN, cruise TSFC ~15.4 g/kN·s.

## How to build and test
```bash
cd knowledge-tree/source
npm install          # three@0.147.0 (inlined into the test build), jsdom for tests
npm run model        # cycle model self-tests (82)
npm run build        # writes dist/index.html (production, CDN) and dist/test.html (three inlined, Canvas2D proof renderer)
npm test             # jsdom self-test; expect "selfTest pass true ... failed 0"
cp dist/index.html ../index.html   # update the copy in the repo
```
- In-browser self-test: open `dist/test.html` and run `__jet.selfTest()` in the console (see `src/10-test.js`).
- Test build options: `node build.js "<js>"` injects `<js>` before the app (e.g. flags) in test.html.
- Artifact page rules: keep `<meta name="claude:search">`, plain `#hash` routes only (no query strings), scripts only from cdn.jsdelivr.net/npm or unpkg.

## Known bugs / risks
- Never looked at on a real GPU: every check used a headless Canvas2D proof renderer or headless WebGL. Check bloom strength, materials, and frame rate on a low-end phone.
- Real-WebGL selfTest check "Select: 52 not restored" fails (also failed before the physics pass).
- Energy Sankey "round the loop" band reads clunky (black inner rectangle); needs a redesign.
- Pane layout (820x900) chrome area 41.6% vs 42% limit: any extra line in the pane caption will trip the check.
- Medium-tier triangle budget nearly full (278k of 280k with detail on).
- Model idle is optimistic (too cool, too thrifty; no component maps). Thrust drops on any day warmer than ISA (real engines flat-rate to ~ISA+15).
- Light theme: palest cold-end lines on the Cycle chart are low contrast.
- `#...&pcard=1` deep link opens the physics card at load only if the caption has rendered.
- Stop-card mini-figures have a screen-reader label but no "Show as table".
- Test build uses `window.__JET_PROOF`; Playwright `click` steps don't register in the Claude artifact viewer, but JS `.click()` does.

## Next steps
1. Open the live page on a real laptop and phone; tune bloom/materials and performance.
2. Redesign the Energy Sankey loop.
3. Fill `DIVES` in `src/01-core.js` as the module deep dives (in `modules/`) land, so module pages link to them.
4. P2 items still open, listed in design/physics-done.md, accuracy-exploded-done.md and polish-1-done.md (e.g. ISA+15 flat rating, compressor map for idle, reverser deploy animation, cabin bleed/generator switches).
5. Fix the "Select: 52 not restored" WebGL selfTest failure.
6. To republish the artifact: publish `knowledge-tree/index.html` to the slug above (base_version = the latest version).
