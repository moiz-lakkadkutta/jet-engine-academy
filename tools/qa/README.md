# tools/qa: the QA harness

Setup, once: `cd tools/qa && npm ci` (Playwright 1.66.0, pngjs 7.0.0 and pixelmatch 8.0.0, pinned). The browser is Playwright's Chromium build 1259 (Chrome 160.0.8195.19) from `~/Library/Caches/ms-playwright`. `config.json` pins it, and the harness refuses to run on another build. Then fill the CDN cache with `node tools/qa/qa.mjs fetch-vendor`.

## Browser environment

The conductor's machine, where baselines are captured and tier 2 runs:

| What | Value |
|---|---|
| Machine | Apple M4 Pro (20-core GPU, Metal 4), macOS 26.2, arm64 |
| Node | 22.19.0 |
| npm packages | `tools/qa/node_modules`, from `npm ci` (versions above) |
| Tier 1 browser | `~/Library/Caches/ms-playwright/chromium_headless_shell-1259` (headless shell, SwiftShader WebGL) |
| Tier 2 browser | `~/Library/Caches/ms-playwright/chromium-1259` (Chrome for Testing, headed, real GPU) |
| CDN cache | `tools/qa/vendor-cache/` (gitignored, about 70 files) |
| Baselines and reports | `/Users/moizp/jet/qa-baselines` (`baselineRoot` in `config.json`) |

**Bootstrap** (a new clone or a new machine), from the repo root:

1. `cd tools/qa && npm ci && npx playwright install chromium-headless-shell chromium && cd ../..` installs the packages and Chromium build 1259 (both the headless shell and Chrome for Testing).
2. `node tools/qa/qa.mjs fetch-vendor` fills `vendor-cache/` from the CDN. This is the only command that uses the network. It is safe to run again: files already cached are kept (`--refresh` fetches them again).

**A git worktree** shares the browsers (they live in `~/Library/Caches`) but not `node_modules` or `vendor-cache`, which are gitignored. Link both from the main checkout instead of installing again, and remove the links before the worktree is removed:

```
ln -s /Users/moizp/jet/jet-engine-academy/tools/qa/node_modules tools/qa/node_modules
ln -s /Users/moizp/jet/jet-engine-academy/tools/qa/vendor-cache tools/qa/vendor-cache
```

**No browser is an error, never a pass.** Every browser command (`fetch-vendor`, `capture`, `tier1`, `probe`, `probe-proof`, `sweep`, `repeat`, `tier2 --yes`) first starts the pinned browser and closes it. If that fails, the command stops before it serves a page or writes a report. It exits with code 3, and the first stderr line is:

```
QA_NO_BROWSER: <cause>. Fix: cd tools/qa && npm ci && npx playwright install chromium-headless-shell chromium
```

The cause is one of: Playwright not installed in `tools/qa/node_modules`, a Playwright version other than the pin, the pinned Chromium build not installed, Chromium not starting, or a Chromium version other than the pin. A merge gate must treat exit code 3 as a failure. The `lessons` job (`tools/qa/lessons.mjs`) follows the same contract: it still runs its node checks, but a missing browser makes it print the same first line and exit 3. Both take the line and the fix from `lib/no-browser.mjs`. `node tools/test.mjs` checks this (QA harness units). `status` and `archive` do not need the browser.

## Lesson pages

The lesson pages are listed in `lessons.json` (plan D18): the m1 unit page and Watch (`modules/05-turbomachinery/lessons/m1/`) and the Review page (`docs/lessons/review/`). They are not page folders, so they are not in `tools/pages.json`. Their ids are `lesson-m1`, `lesson-m1-watch` and `lesson-review`, and `--page lessons` selects all three. When a unit moves, change its entry in `paths` and nothing else: the ids, views and baselines stay the same. Each named view is a screenshot view and a sweep route. A page's `qa` block takes the same keys as a page.json `qa` block. `lesson-m1` and `lesson-m1-watch` currently report layout without gating it; the `why` field gives the reason.

## Commands

| Command | What it does |
|---|---|
| `node tools/qa/qa.mjs tier1 --page <id\|all>` | Tier 1 for the page(s), compared against the latest SwiftShader baseline set for this branch (`--against <branch>/<sha>` picks another). `--skip-live` skips the frame-rate passes. |
| `node tools/qa/qa.mjs capture --page <id\|all>` | Writes SwiftShader baselines (shots, inventory, console errors) to `<baselineRoot>/swiftshader/<branch>/<sha>/`, plus `manifest.json` with each file's SHA-256. |
| `node tools/qa/qa.mjs probe --page <id\|all>` | Runs the loop probe on its own. |
| `node tools/qa/qa.mjs probe-proof` | Runs the probe on the fixtures and on module 07 before the fix (`a5d3627^`) and at HEAD. |
| `node tools/qa/qa.mjs sweep --page <id\|all>` | Runs the inventory sweep on its own. |
| `node tools/qa/qa.mjs repeat --page <id> [--view v,..] [--vp desktop] [--scheme light] [--n 3] [--out dir] [--eval js]` | Shoots each view N times in fresh browser contexts and diffs every shot against the first. Use it to find and fix a shot that changes between runs in minutes rather than a full tier 1. `--eval` logs a page expression's value after each shot. |
| `node tools/qa/qa.mjs status [--branch main]` | Writes `STATUS.md`, the course status table, from the latest reports (with `--branch`, only that branch's). |
| `node tools/qa/qa.mjs archive --kit <version>` | Writes a tar.gz of the latest baseline set to `/Users/moizp/jet/qa-baselines-archive`. |
| `node tools/qa/qa.mjs tier2 --page <id\|all> --yes` | Tier 2. Conductor only. It opens windows on the screen. |
| `node tools/qa/qa.mjs lessons --unit <id\|all> [--viewport 390\|1280]` | The lessons job (`lessons.mjs`): `docs/lessons/check.mjs`, the unit's SVG goldens, the player cue test, the unit-page test and every test in the unit's `test/gate.json` (`lib/own-tests.mjs`), then the manual steps. Last line `lessons: N passed, M failed`. |
| `node tools/qa/gates.mjs --units <id,id\|all> [--viewports 390,1280] [--jobs 4] [--own] [--list]` | The lessons job of several units at once, side by side. It takes its tests from `lessons.mjs`. A test runs once for each unit and viewport it can see, so shared tests are not repeated. A test that runs once for both sizes gets no size, and fails if it asks for one. `--own` runs only the lessons' own tests, a part of the gate. `--list` shows what would run and what it covers. Each test takes its own slot in `~/jet/swarm/slot.sh` where that exists. `--reuse` skips a test that passed before, at the first try, with exactly the same inputs. Only a test whose every way of reading is on the lists in `lib/reads.mjs` is ever skipped; one that does anything else runs every time, and its line says why. The skipped tests are listed at the end with the reason. A test that passes only on the retry counts as not passed. Last line `gates: N tests for M gate entries, P passed, F failed, S s`. |
| `node tools/test.mjs [--jobs 2] [--reuse]` | The whole suite (`lib/suite.mjs` runs the list in `tools/test.mjs`). Without options every step runs, one after the other. `--jobs N` runs N at a time, the planted defects in 4 parts; together the parts must have run every case, or the suite fails. `--reuse` leaves out a step whose inputs have not changed since it passed, by the same record as `gates.mjs --reuse`, and lists each with the reason. A step that starts git, uses `vm` or writes into the project runs every time, and its line says so. Each step takes its own slot in `~/jet/swarm/slot.sh` where that exists. |
| `node tools/qa/qa.mjs fetch-vendor` | Fills `vendor-cache/` (gitignored) from the exact CDN URLs pages use. |
| `--as <branch>` (any command) | The one place `--as` is described. It applies to every command that files a baseline set or a report (`capture`, `tier1`, `probe`, `probe-proof`, `tier2`, `archive`): they file under `<branch>` at this checkout's merge base with `origin/<branch>`, instead of this checkout's branch and SHA. It is checked before the command starts, and it refuses when `tools/qa` has any uncommitted or untracked change, when an untracked file exists outside `tools/qa`, or when anything outside `tools/qa` differs from that commit. Every set and report records `harness`, the commit whose `tools/qa` ran, and `STATUS.md` shows it when it differs from the pages' commit. A QA lane uses it to capture main with its own committed harness. |

`<id>` is the page folder's last segment (`knowledge-tree`, `07-heat-transfer-and-cooling`, `workbench`), a unique prefix of it (`07`), or the folder itself. Reports go to `<baselineRoot>/reports/<branch>/<sha>/`.

Each page's `page.json` holds its `routes` (every concept, step and view) and a `qa` block: `views` (the screenshot views), `selftest`, `routeNav`, `steps` and `masks`. `node tools/qa/routes.mjs --write` regenerates the routes that come from `knowledge-tree/tree.json` and from page step data. `--check` runs in `node tools/test.mjs`.

## Tier 1 (default, every lane; headless Chrome, SwiftShader WebGL)

- **Shots**: each view at 390×844, 820×900 and 1280×800, in light and dark. Time belongs to the harness: `performance.now`, `Date` and timers are frozen, `Math.random` is seeded, smooth scrolling is made instant (it runs on wall-clock time, so a shot would catch it part-way), SVG SMIL animations (`<animate>`, `<animateTransform>`, which also run on wall-clock time) are paused and set to the harness clock's time before the shot, CSS animations and transitions are finished before the last two stepped frames (they also run on wall-clock time, so a page that draws from layout, such as a leader line to a list item sliding in, would draw from wherever the animation was), and requestAnimationFrame runs only when the harness steps it, at exactly 16.67 ms per frame (`lib/clock.cjs`). Page content is rasterised on the CPU (`--disable-gpu-rasterization`; WebGL still runs on SwiftShader): GPU raster through SwiftShader drew some thin edges slightly differently under load. Before each shot the harness forces a layout and waits for fonts again, because Google Fonts load a character range (Greek, for example) only when text needing it is laid out. Each stepped frame waits for one real browser frame, so the browser's own rendering work (layout, ResizeObserver) lands after the same stepped frame every run; before this, a page that reacts to a ResizeObserver (shape-lab, module 11) could react a frame earlier or later under load. Each shot is taken after N steps, and the report records N. Pixel ratio is pinned at 1. CDN files come from the vendor cache. Shots are pixel-diffed against the baseline with pixelmatch. 0 differing pixels is allowed unless a page masks a region that still moves.
- **Console errors**: any error not already in the baseline fails.
- **Self-test**: the page's own test, where it has one.
- **Inventory**: every route is visited and its controls are recorded. The sweep fails when the number of routes visited differs from the number listed, or when a route records no controls. A control in the baseline that is missing or now disabled fails.
- **Layout rules**: text at least 14 px, controls at least 44 px, at most one sheet open. Report only for legacy pages.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, the page must be still after it settles. Report only for legacy pages.
- **Storage-disabled pass**: `localStorage` throws `SecurityError`. The page must render with no uncaught error. Report only.
- **Loop probe**: live time, motion allowed, 300 frames per probe route, stopping at the first failure (`lib/probe.cjs`). It fails when the same callback runs while a second request of it is still pending (a loop queued twice; one chain whose frames share a timestamp passes), or when the callbacks per frame grow above the steady count from the first 30 frames. Known offenders are listed in `loop-baseline.json`, which may only shrink.
- **Frame-rate floor**: a page fails when its median frame time is more than 3× that of `fixtures/reference-scene.html` in the same run. Known offenders are listed in `frame-baseline.json`, which may only shrink. Each entry records the factor it was measured at, and a listed page still fails when its factor grows past 1.5× that figure. 3D pages also get a 4× CPU-throttled pass (report only).

## Tier 2 (conductor, merge gate; headed Chrome, real GPU)

3D pages only, at 390×844 and 1280×800. The renderer string is in every report. The 3D look is checked by eye against the real-GPU baselines. It fails below 55 fps median at 1280×800 or 45 fps at 390×844.

## What tier 1 cannot catch

SwiftShader is a software renderer. Tier 1 cannot see GPU-only defects: real-GPU frame rate, driver and shader differences, how bloom and materials look, or a loop that only stalls on hardware. Module 07 ran at 0.3 fps on a real GPU and looked fine in SwiftShader. The loop probe now catches that class of bug, but anything else that only happens on a GPU is tier 2's job.

## The golden journey (tier 1, lane P2b)

`node tools/qa/qa.mjs journey [--viewport 390|1280]` runs `tools/qa/golden-journey.mjs` at 1280 and 390 (one retry on a failure). One learner's path: hub → module → ▶ Start unit → Watch step 1 → one Practise answer → the review queue, plus the prototype-key migration, progress kept after a reload mid-unit, Back from the unit to its module, "N to review" changing after the answer and in a second tab, the review sheet, and storage off. Pages are served over http from the repository root, so every page shares one origin and the storage event reaches the other tab. Fixtures: `kit/course/fixtures/progress.js`.

Where the unit lives is one constant, `UNIT` in `tools/qa/golden-journey-config.mjs`. It points at m1's authored page until lane P2a builds `modules/NN/units/<unit>.html`; then it is switched in one commit. The journey is in the gate (`IN_GATE`, run by `qa.mjs lessons`). A step whose hook is not in the course yet prints `PENDING [JOURNEY_HOOK_MISSING] …` and the journey goes on by URL; only the steps named in `PENDING_OK` (with the lane that owns each hook) may be pending, and they gate nothing. Any other missing hook is a FAIL, so removing the concept card's "Start unit" fails. P2 is done when `PENDING_OK` is empty. Exit codes: 0 passed, 1 a failure, 3 no browser.
