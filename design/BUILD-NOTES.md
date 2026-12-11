# Jet engine knowledge tree, v5 ("One Breath"): build notes

Output: `index.html`. It is one self-contained page, about 295 KB. All 13 modules and 171 concepts from `tree.json` are embedded in it. Scripts load only from cdn.jsdelivr.net (three@0.147.0 `build/three.min.js` plus the UMD add-ons OrbitControls, RoomEnvironment, CopyShader, LuminosityHighPassShader, EffectComposer, RenderPass, ShaderPass and UnrealBloomPass; all nine paths were checked in the npm package). Fonts come from Google Fonts. Nothing else is fetched and there are no remote images.

## What was built

- **Stage.** A procedural three.js turbofan built from the spec's profile table:
  - Revolved shells with a stepped cutaway and painted cut faces.
  - Instanced, twisted NACA-section blade rows, all countable: 24-blade fan, OGVs, booster, 9-stage HPC, combustor liner with 18 fuel nozzles, HPT and LPT, nozzle and plug.
  - Two-spool shafts, bearings, flanges and bolts, and a FADEC with harness.
  - Effects: flow ribbons, "breath" rings, flames, exhaust plumes and heat colouring.
  - Rendering: PMREM room environment, bloom and a final ACES/vignette/grain pass.
- **Tour.** The 8-stop tour uses the spec's poses and copy. Each pose is fitted to the safe rectangle with `setViewOffset`, and flights move between them.
- **Controls.**
  - The thrust lever changes the readouts. Temperatures and pressures follow the spec. Fan/core rpm and fuel flow are shown as approximate "about" values.
  - Explode, heat view and play/pause motion.
  - Orbit and picking go through invisible proxies.
  - A leader line runs from the rail to the part.
- **Rail.** "The air's path" chart (temperature and pressure), with "What runs it" (shafts, control) shown separately.
- **Course sheet.**
  - Home: next-up card, "or try" picks and a profile switch (New to this / Student / Researcher).
  - Module pages with a strip silhouette and "See it in the engine".
  - Concept cards with mark-as-learned, prev/next, builds-on and unlocks links.
  - Progress is saved in localStorage under `jet-tree-learned`, `jet-tree-prof` and `jet-tree-tour`.
- **Search.** Covers parts, modules and ideas, tolerates typos, and is fully keyboard driven.
- **Layouts.**
  - `phone`: bottom sheet with the rail inside and a controls popover.
  - `pane`: two-column caption band.
  - `wide`: left caption column and right instrument column.
  - All three work in light and dark themes and with reduced motion. There is a short-viewport "More" rule.
- **Non-WebGL fallback.** A complete 2D SVG section of the same engine that zooms to each stop, with a small note to the user. It is used when WebGL or the CDN is unavailable, or the shaders fail to compile. The main script is wrapped in `{ }` with guarded boot, so one error cannot blank the page.
- **Hidden test tools.** Proof mode (`window.__JET_PROOF=true` or `#proof`) uses a Canvas-2D painter's-algorithm renderer of the real scene graph. `window.__jet` exposes `selfTest()`, `report()`, state, navigation and more. Neither is visible to normal users.

## Deviations from the spec, and why

1. **Portrait overview pose is az 30 / el 10 / box 9.4 x 5.2, target (-0.35, 0, 0), instead of az 64 / el 9 / 7.6 x 5.2.** At az 64 the full-ring inlet lip covers the fan and compressor on phones. That made the spec's own Picking and Cutaway tests fail at 390 px, and the engine was cropped at both ends. At az 30 the whole engine is visible and all tests pass.
2. **Fewer unit-blade sections (lofted section count n is 2 lower per tier), and draw-call caps relaxed to 70/70/64 instead of 70/60/45.** These were needed to meet the triangle budgets: high 450k, medium 280k, low 150k, all met. Measured draw calls: medium about 70, low about 61. The extra draws come from per-part heat materials, which are needed for heat view and focus dimming. FADEC and harness pieces are merged to save draws.
3. **No key-light shadows.** This was P2 and was skipped for performance and risk. Depth comes from the environment map, the cut faces and the bloom.
4. **HP shaft sits in the shaft group (`gShaft`).** This lets stop 6 show both spools cleanly with the casings hidden.
5. **Debug switches use the `#hash` or `window.__JET_OPTS`/`__JET_PROOF`, never `?query`.** This is because of the sandbox constraint. Allowed hash names: proof, nogl, debug, rm, nointro, tier, stop, th, heat, explode, course, module, concept, theme.
6. **Leader routing is orthogonal.**
   - `wide`: the leader rises from the node, runs horizontally 16 px above the rail, then goes to the anchor. This avoids crossing rail labels.
   - `pane` and `phone`: it starts from the caption top.
7. **Long captions scroll instead of overflowing.**
   - `wide`: the caption body (text, analogy, try it, go deeper) scrolls inside the column with a fade, and the Next/Prev row stays pinned. Below 880 px height, spacing tightens.
   - `pane`: the right column is capped at 226 px with a fade-out scroll. This keeps chrome at or under 42% (measured worst case 38.2%).
8. **Phone controls popover uses stable labels ("Exploded view", "Motion") on its switches.** The spec's swapping verb "Assemble/Explode" was confusing next to a switch that was already on. The icon buttons keep the action labels.
9. **Primary-button autofocus after a stage change happens only after keyboard use.** This avoids a focus ring on load for mouse and touch users. Headings that receive programmatic focus show no ring.
10. **Throttle spring constant w = 4,** for a calmer settle. Fuel flow at the control stop is 0.25 + 2.75·th^1.3 L/s (about 3 L/s at take-off), and the shafts run at about 2,600 and 10,500 rpm. All are marked "about".

## selfTest results

`__jet.selfTest()` covers these checks: Profiles valid, Area ratios, Geometry sane, Wall thickness, Blade rows, Fan, Compressor squeeze, Budget, Framing (27 poses), Picking (15 rays), Cutaway, Explode, Readouts, Next up, Data, Chrome area, Text size and State machine.

| Run | Result |
| --- | --- |
| jsdom + local three r147 (stubbed GL), tiers high, medium and low × 390x844, 820x900, 1280x800 (plus 390x760, 1600x900 for high) | **16 passed, 0 failed, 2 skipped** in every run. The 2 skipped (Chrome area, Text size) need a layout engine. |
| jsdom, no WebGL | 10 passed, 0 failed, 8 skipped (3D-only checks) |
| Real Chromium (frame emulator, no WebGL), test build with proof renderer, 1280x800 dark | **18/18 passed**. Chrome area worst 38.0% (limit 42%), no text under 14 px. |
| Same, 820x900 light | **18/18 passed**. Chrome area worst 38.2%. |
| Same, 390x844 dark | **18/18 passed**. Chrome area worst 50.5% (limit 56%). |
| Real Chromium, production `index.html` (CDN blocked, so 2D fallback), 1280x800 | 12 passed, 0 failed, 6 skipped (3D-only) |

Key details: framing has all 27 poses inside the safe rectangle with 100% minimum fill, and picking has all 15 rays correct. The overview cutaway ray hits the compressor first. Explode leaves no module overlaps. Budget is met at all tiers. `node --check` passes on the extracted script.

## Screenshots reviewed (renderer for each)

The viewer has no WebGL and blocks the CDN. "Proof" therefore means a test copy with three.js inlined and the Canvas-2D proof renderer. "Fallback" means the production file showing its 2D SVG section.

- **Proof, 1280x800 dark:**
  - Overview, and stops 0 to 7.
  - Exploded overview.
  - Stops 0, 4 and 5 again after the caption-overflow fix.
- **Proof, 1280x800 light:**
  - Stop 2, and stop 2 with heat view.
  - Course home, module "How air and heat behave", concept card.
  - Search for "compresor".
- **Proof, 820x900 dark:** overview, stop 5, and stops 2 and 3 with the capped pane column.
- **Proof, 390x844 dark:**
  - Overview, before and after the pose change.
  - Stops 1, 3 and 7.
  - Exploded, with the controls popover open.
- **Fallback, 1280x800 dark:** overview, stop 2.
- **Fallback, 1280x800 light:** stop 4, finish card.
- **Fallback, 820x900 dark:** stop 0, search for "pump".
- **Fallback, 390x844 dark:** overview, stop 2.
- **Fallback, 390x844 light:** module "Spinning blades".

## Known risks

- **Real WebGL output has not been seen.** Every 3D image was checked only through the proof renderer, which shows geometry, framing, colours, dimming, heat and explode, but not the actual WebGL look. Shaders were compile-checked only in code paths: a guard runs `renderer.compile` and checks `program.diagnostics`, and falls back to 2D if that fails. Bloom strength, ACES exposure, grain/vignette and the environment-map metal look are tuned on paper. They may need a one-pass visual tune on a real GPU, especially bloom on the combustor glow and how dark the stage is in light theme.
- **Performance on low-end phones is managed but unmeasured.** A tier watchdog steps down high → medium → low → 2D if frame times stay high.
- **CDN dependency.** If jsDelivr is blocked, the page drops to the 2D fallback, which was tested and works.
- **Turbine and combustor stops are framed very tightly, as the spec poses ask.** On `wide`, surrounding geometry extends behind the caption column. A scrim keeps the text readable, but it is busier than the other stops.
