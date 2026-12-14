# tools/qa: the QA harness

Setup, once: `cd tools/qa && npm ci` (Playwright 1.66.0, pngjs 7.0.0 and pixelmatch 8.0.0, pinned). The browser is Playwright's Chromium build 1259 (Chrome 160.0.8195.19) from `~/Library/Caches/ms-playwright`. `config.json` pins it, and the harness refuses to run on another build. Then fill the CDN cache with `node tools/qa/qa.mjs fetch-vendor`.

## Commands

| Command | What it does |
|---|---|
| `node tools/qa/qa.mjs tier1 --page <id\|all>` | Tier 1 for the page(s), compared against the latest SwiftShader baseline set for this branch (`--against <branch>/<sha>` picks another). `--skip-live` skips the frame-rate passes. |
| `node tools/qa/qa.mjs capture --page <id\|all>` | Writes SwiftShader baselines (shots, inventory, console errors) to `<baselineRoot>/swiftshader/<branch>/<sha>/`, plus `manifest.json` with each file's SHA-256. |
| `node tools/qa/qa.mjs probe --page <id\|all>` | Runs the loop probe on its own. |
| `node tools/qa/qa.mjs probe-proof` | Runs the probe on the fixtures and on module 07 before the fix (`a5d3627^`) and at HEAD. |
| `node tools/qa/qa.mjs sweep --page <id\|all>` | Runs the inventory sweep on its own. |
| `node tools/qa/qa.mjs repeat --page <id> [--view v,..] [--vp desktop] [--scheme light] [--n 3] [--out dir] [--eval js]` | Shoots each view N times in fresh browser contexts and diffs every shot against the first. Use it to find and fix a shot that changes between runs in minutes rather than a full tier 1. `--eval` logs a page expression's value after each shot. |
| `node tools/qa/qa.mjs status` | Writes `STATUS.md`, the course status table, from the latest reports. |
| `node tools/qa/qa.mjs archive --kit <version>` | Writes a tar.gz of the latest baseline set to `/Users/moizp/jet/qa-baselines-archive`. |
| `node tools/qa/qa.mjs tier2 --page <id\|all> --yes` | Tier 2. Conductor only. It opens windows on the screen. |
| `node tools/qa/qa.mjs fetch-vendor` | Fills `vendor-cache/` (gitignored) from the exact CDN URLs pages use. |

`<id>` is the page folder's last segment (`knowledge-tree`, `07-heat-transfer-and-cooling`, `workbench`), a unique prefix of it (`07`), or the folder itself. Reports go to `<baselineRoot>/reports/<branch>/<sha>/`.

Each page's `page.json` holds its `routes` (every concept, step and view) and a `qa` block: `views` (the screenshot views), `selftest`, `routeNav`, `steps` and `masks`. `node tools/qa/routes.mjs --write` regenerates the routes that come from `knowledge-tree/tree.json` and from page step data. `--check` runs in `node tools/test.mjs`.

## Tier 1 (default, every lane; headless Chrome, SwiftShader WebGL)

- **Shots**: each view at 390×844, 820×900 and 1280×800, in light and dark. Time belongs to the harness: `performance.now`, `Date` and timers are frozen, `Math.random` is seeded, smooth scrolling is made instant (it runs on wall-clock time, so a shot would catch it part-way), CSS animations and transitions are finished before the last two stepped frames (they also run on wall-clock time, so a page that draws from layout, such as a leader line to a list item sliding in, would draw from wherever the animation was), and requestAnimationFrame runs only when the harness steps it, at exactly 16.67 ms per frame (`lib/clock.cjs`). Page content is rasterised and composited on the CPU (`--disable-gpu-rasterization`, `--disable-gpu-compositing`; WebGL still runs on SwiftShader): through SwiftShader, raster drew some thin edges and `backdrop-filter` blurs drew text slightly differently under load. Before each shot the harness forces a layout and waits for fonts again, because Google Fonts load a character range (Greek, for example) only when text needing it is laid out. Each stepped frame waits for one real browser frame, so the browser's own rendering work (layout, ResizeObserver) lands after the same stepped frame every run; before this, a page that reacts to a ResizeObserver (shape-lab, module 11) could react a frame earlier or later under load. Each shot is taken after N steps, and the report records N. Pixel ratio is pinned at 1. CDN files come from the vendor cache. Shots are pixel-diffed against the baseline with pixelmatch. 0 differing pixels is allowed unless a page masks a region that still moves.
- **Console errors**: any error not already in the baseline fails.
- **Self-test**: the page's own test, where it has one.
- **Inventory**: every route is visited and its controls are recorded. The sweep fails when the number of routes visited differs from the number listed, or when a route records no controls. A control in the baseline that is missing or now disabled fails.
- **Layout rules**: text at least 14 px, controls at least 44 px, at most one sheet open. Report only for legacy pages.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, the page must be still after it settles. Report only for legacy pages.
- **Storage-disabled pass**: `localStorage` throws `SecurityError`. The page must render with no uncaught error. Report only.
- **Loop probe**: live time, motion allowed, 300 frames per probe route, stopping at the first failure (`lib/probe.cjs`). It fails when the same callback runs twice with one frame timestamp, or when the callbacks per frame grow above the steady count from the first 30 frames. Known offenders are listed in `loop-baseline.json`, which may only shrink.
- **Frame-rate floor**: a page fails when its median frame time is more than 3× that of `fixtures/reference-scene.html` in the same run. Known offenders are listed in `frame-baseline.json`, which may only shrink. Each entry records the factor it was measured at, and a listed page still fails when its factor grows past 1.5× that figure. 3D pages also get a 4× CPU-throttled pass (report only).

## Tier 2 (conductor, merge gate; headed Chrome, real GPU)

3D pages only, at 390×844 and 1280×800. The renderer string is in every report. The 3D look is checked by eye against the real-GPU baselines. It fails below 55 fps median at 1280×800 or 45 fps at 390×844.

## What tier 1 cannot catch

SwiftShader is a software renderer. Tier 1 cannot see GPU-only defects: real-GPU frame rate, driver and shader differences, how bloom and materials look, or a loop that only stalls on hardware. Module 07 ran at 0.3 fps on a real GPU and looked fine in SwiftShader. The loop probe now catches that class of bug, but anything else that only happens on a GPU is tier 2's job.
