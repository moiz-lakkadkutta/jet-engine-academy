# Future propulsion module: build notes (phase 1 of 3)

## Build and output

```
cd /home/user/work/fp
node build.js          # writes dist/index.html (one self-contained file, ~400 KB)
node build.js --check  # also runs node --check on every script and the physics self-tests (169 checks)
```

`build.js` inlines `src/template.html`, every `src/styles/*.css` (in name order), `src/physics.js`,
`src/core/*.js`, `src/scenes/*.js`, `src/concepts/*.js` (each file in its own `<script>`, in name order).
The only external requests are pinned three@0.147.0 UMD files from cdn.jsdelivr.net (same URLs the
knowledge tree uses) and Google Fonts. If three fails to load, the page runs on the 2D fallback.

## Architecture

| File | Job |
|---|---|
| `src/physics.js` | `window.PHYS`: pure functions (propulsor, fanStream, froude, tipMach, toneNoise, gear, gearSpeeds, gearHeat, engine, bestB, dietPlan, cycle, cycleIdeal, BPR_TAB...). `PHYS.selfTest()`; also run by `test/physics.test.js`. |
| `core/00-util` | DOM helpers, fmt, tween, icons. |
| `core/10-registry` | Route (13 concepts, spec copy for every one so stubs need no file), acts, levers, prerequisites, glossary, sources, and the public API `M12.scene / M12.concept / M12.special / M12.glossary`. |
| `core/20-state` | App state `S`, hash routes, progress in localStorage `jet-tree-learned` (same key and shape as the tree), level, theme. |
| `core/30-layout` | Three layouts: wide (>1100), pane (~820), phone (<600). Computes the stage safe rectangle and phone sheet snaps. |
| `core/40-ui`, `42-quiz`, `45-chart` | Widget kit: slider (ticks, big, pulse), stepper, seg, toggle, readouts (with deltas), minibars, status card, wait card, predict, refs, folds by level, quiz with per-option feedback, SVG line/area charts. |
| `core/50-stage` | three.js renderer, tiers (high/medium/low + watchdog), render on demand (FRAME registry: callbacks return true to keep drawing), camera poses fitted to the safe rectangle with `setViewOffset`, pose flights, projected DOM labels, 2D canvas fallback using each scene's `draw2D`. |
| `core/60-shell` | Beat state machine: 7 parts (hook, intuition, engine, maths, try, deeper, check), steps inside parts, stage parts vs sheet parts, caption/instruments placement per layout, prev/next, route rail. |
| `core/65-pages` | Contents, search, stub pages ("being built"), level filter, sheet pages. |
| `core/70-debug` | `window.__m12` (see Tests). |
| `core/90-boot` | Start-up order, error capture. |
| `scenes/sceneA.js` | Turbofan / geared / UHB / open fan (morphs continuously with `bpr`), gearbox, heat view, swirl, tip helix, person for scale. |
| `scenes/sceneB.js` | Glass regional airliner, CO2 ribbons, contrail, wing fuel (minimal; phase 2 extends). |
| `concepts/00-hook.js` | The module hook (special page `hook`). |
| `concepts/n1, n2, n3, n11` | Finished concepts. |

## Adding a scene

Create `src/scenes/sceneX.js`:

```js
M12.scene('E', {
  defaults: { ... },                 // state reset when a concept using this scene opens
  build(ctx, st) {},                 // create meshes once; ctx = { T3, tier, tk, rm, mats, stage, cam, renderer }
  apply(st, prev, ctx) {},           // state changed (STAGE.set merges and calls this)
  update(dt, t, st, ctx) { return animating; },  // per frame; return true to keep rendering
  poses: { name: { az, el, w, h, t:[x,y,z], p:{...portrait overrides} } },  // w/h = world box to fit in safe rect
  poseFor(name, st) {},              // optional: adjust a pose for state
  labels(st) { return [{ id, text, at:[x,y,z], prio, side }] },
  describe(st) { return 'screen-reader sentence' },
  box2D(st, pose), draw2D(G, st, info),          // 2D fallback (required)
  parts: [['Part name', 'conceptId', 'part'], ...] // search entries
});
```

Then set `scene: 'E'` on the concept's entry in `ROUTE` (registry). Tier budgets: read `ctx.tk` (1 high, lower for medium/low) for instance counts.

## Adding a concept

Create `src/concepts/nX.js`. The route entry already holds title, level, scene, hook and wait copy;
registering a concept replaces its stub.

```js
M12.concept('n5', {
  scene: 'F', pose: 'hero', wait: true, refs: 4, nudge: 'Text shown on the last beat',
  parts: {
    hook: { h1, like, body, state, pose, labels, instr(ctx, host){}, mount(ctx, host){}, enter(ctx){} },
    intuition: { steps: [ { h1, like, body, state: obj | ctx => obj, pose, labels, instr, mount, enter, next } ] },
    engine: {...}, maths: { where: 'sheet', mount }, try: {...}, deeper: {...}
  },
  quiz: [ { level, q, opts: [[text, correct, feedback], ...] } ]   // check part is built from this
});
```

`ctx` gives: `mem` (per-concept memory that survives beat changes), `P` (physics), `ui`, `chart`,
`stage` (`set`, `pose`, `state`), `frame(f)`, `after`, `every`, `onLeave` (all auto-cleaned),
`next / back / goPart / nextStep / setStep / go(concept, part) / sheet`, `markTry(id)` (records the
try-it success), `live(text)` (aria-live), `setPrimary(label, fn)`, `refresh`, `wide() / phone()`.
Maths, deeper and check open in the sheet by default; any part can set `where: 'sheet'`.
Helpers on `M12`: `el, h, esc, fmt, fmtInt, tween, clamp, lerp, sec(host, label, ...kids), sheetSnap, ico`.
`M12.special(id, def)` registers a non-route page (hook, capstones) with the same shape;
phase 2 capstone A should be `M12.special('capstone-hybrid', ...)` (ids already referenced from ROUTE).

## Done in phase 1

- Framework: three layouts, light and dark, reduced motion (no autoplay, cuts instead of flights),
  level filter, route rail and prev/next, hash routes (`#n2-try`, `#hook`, `#contents`), progress,
  search (concepts, parts, glossary, scene parts), phone bottom sheet with three snaps and peek-on-drag,
  quizzes, shared physics library with self-tests, 2D fallback, debug hooks.
- Module hook: fan-size slider morphs turbofan to geared to UHB to open fan, era line, live jet speed /
  wasted energy / fuel, idle autoplay, then the twist (budget bar, three levers) and returning-learner home.
- Finished concepts n1, n2, n3, n11 with all 7 parts, analogies, a counter-intuitive "wait" each,
  try-it goals with feedback, graduate/PhD folds, 4 references each, 5-question quizzes.
- Scene A at hook polish; Scene B minimal for n1.
- n5, n4, n12, n6, n7, n8, n9, n10, n13 are "being built" stubs with spec hook, analogy and wait copy.

## Deviations from the spec, and why

- Hook slider runs 11 to 60, not 75: the copy and era thresholds (geared 12.5, UHB 15, open fan 28) stop at 60; past it nothing new happens.
- No 8 s auto-advance from hook beat 2: the text needed more reading time; it waits for the button.
- Fixed blade counts (turbofan 18, geared 16, open fan 12, plus a straight-blade set for the sweep toggle), cross-faded by chord rather than counted, so the morph never pops.
- Gearbox: sun 32, ring 98, planets 33 teeth. Opening the gearbox flies the fan forward and away so the gearbox is visible.
- n2 engine slider ticks: GTF 12.5, UltraFan about 16.5, RISE 30. n2 try slider is reversed (right = bigger fan) because learners expect "more" on the right.
- Pylon removed in Scene A (it hid the morph in the hero pose).
- n1 CO2 counter counts kilograms (tonnes made the counter look frozen).
- Stage stays night in light theme (as in the tree); the paper, caption and sheet change.
- In wide layout with a sheet open, the safe rectangle shrinks to the strip below the caption.
- No separate proof renderer: proofs render as plain HTML equations in the sheet.
- The tier watchdog lowers quality but never drops to 2D on its own.
- Empty chrome containers are pointer-transparent so the stage can be dragged around them.

## Known issues

- n3 swirl colouring and the open-fan vanes are subtle; side-view lighting is dull.
- n3 try-it blade-count slider changes the physics, not the number of blades drawn.
- n11 T-s chart uses one cp for air and gas throughout (qualitative shape only).
- SwiftShader (headless) runs at tier low; bloom and shadows were not visually checked on a GPU.
- Scene B lacks phase-2 content (hybrid, distributed, hydrogen tanks).
- Phone n3 hook framing reads 60% mid-tween (passes once settled).

## Tests

```
node build.js --check                         # syntax + physics self-tests
node test/run.js '<plan json>'                # headless Chromium, real WebGL (SwiftShader)
#  plan: {"w":390,"h":844,"theme":"light","hash":"n2-try","wait":2500,
#         "steps":[{"shot":"name"},{"drag":[x0,y0,x1,y1],"hold":true},{"up":true},{"click":"#sel"},{"eval":"js","after":200}]}
#  screenshots go to shots/; console errors and __m12.errors() are printed at the end.
```

In the page: `__m12.selfTest()` (physics, 13 concepts registered, framing, text >= 14 px, chrome area,
no runtime errors), `__m12.go('n2', 4, step)`, `__m12.set({...})`, `__m12.pose('gear')`,
`__m12.report()`, `__m12.errors()`, `__m12.search('gear')`, `__m12.level(3)`.
Last run: all beats of n1, n2, n3, n11 pass selfTest at 1280x800 and 820x900; at 390x844 only the
n3 hook framing note above.

## Phase 3 (builder 2): n9, n10, n13, scenes C and D, capstone B

### Done

- **Scene C** (`src/scenes/sceneC.js`): rotating detonation ring. Painted canvas texture (fresh-mixture wedge refilling behind each front, ember-glow burned gas, oblique trailing shock, slip line, glowing front), injector plate with 72 holes and fuel/air beads gated by the refill, exhaust streaks, 1 to 3 waves, hydrogen or kerosene, reduced-motion stepping, and an "unroll" morph to a flat sheet drawn in the wave's frame. Poses ring, low, top, flat.
- **Scene D** (`src/scenes/sceneD.js`): combined-cycle flow path. Two-ramp inlet designed for shock-on-lip at Mach 5 (oblique shocks computed live; spill / on-lip / swallowed), flap switching the turbojet duct, cocooned turbojet, precooler, fuel struts, isolator shock train, subsonic and supersonic flames, 260 temperature-coloured streaks, SVG 2D fallback. Phone portrait tilt. Poses side, inlet, burner, three.
- **Shared phase-3 library** (`src/scenes/0p3-lib.js`, `window.P3`): detonation and cycle helpers, oblique-shock chain, the illustrative thrust/drag handover model, the MDO toolkit (fuel grid, best, projected gradient descent with Armijo backtracking, Nelder–Mead, Monte Carlo with common random numbers, first-order sensitivity, chunked robust search with a shared cache), marching squares, a DPR-aware canvas helper.
- **n9, n10, n13**: all seven parts, glossary entries, Try-its, charts, 5-question quizzes, "Wait, really?" cards, references, away-from-the-screen cards.
  - n9: hook "Light the ring"; two-tube deflagration/detonation race with predict and slow-motion anatomy; feed pressure, wave count, fuel and unroll on the ring with a live wall-pressure probe; engine cards; p–v chart and CJ/frequency maths; Try it "where does pressure gain pay" (10-point and 5-point targets, typed frequency question, PhD injector-loss break-even).
  - n10: hook Mach slider on the inlet close-up; "one slider, four engines" with specific-impulse chart and predict (Mach 6 air ≈ 1,500 °C); engine cards and precooler toggle, SR-71 wait card; stagnation-temperature chart; Try it "Fly the handover" (hold-to-accelerate, mode switch, live limits, timer, precooler run, typed PhD questions).
  - n13: hook "three teams" morph with live fuel; intuition map in the instruments with "Roll downhill" and score switch, then "Shake the world" with the dot-histogram and typical/bad-day designs; engine discipline tags round the model with a pulsing coupling loop plus a design-structure-matrix view; maths with a live 1/√N convergence chart and a worked example computed live (robust design filled in when the search finishes).
- **Capstone B** (`src/concepts/cap-mdo.js`): `P3.mdoTool` (contour map 97 × 101 with banded fill, isolines at +0.25 to +8%, hatched infeasible region, reference designs, draggable/keyboard dot, ± steppers; score and drag/weight switches; gradient descent and Nelder–Mead animations with analysis counts; Monte Carlo with up to three histograms compared; typical/bad-day designs from a 525-design × 400-world search with a progress bar; PhD σ sliders and live sensitivity bars; five guided tasks). Used in n13 Try it and registered as `M12.special('capstone-mdo', { page })`, so `#capstone-mdo` opens it (the `SPECIALS` hook in `PAGES.capstone` was already there).
- **Notebook** `exercises/mdo_bypass_ratio.ipynb` (38 cells, executed, about 190 KB): sections 1 to 9 as §8.2, worked solutions marked and collapsed, the page's own random generator (results match the page), OpenMDAO section guarded (skipped when not installed). **`exercises/README.md`** lists both notebooks and all kitchen-table experiments with safety lines.
- Styles in `src/styles/51-phase3.css` only.

### Phase 3 shared changes

- None. No shared core, style, physics or other-builder file was edited.

### Deviations from the spec, and why

- n9 "slowed down" factor is about 10,000× (2.4 s screen lap for a 15 cm ring at 1,970 m/s), not 20,000×.
- n9 Try it: the 10-point gap is at pressure ratio about 12 and the 5-point gap at about 47 to 56 in the §6.9 model; targets are accepted within ±0.6 points. The ideal injector-loss break-even at pressure ratio 11.3 is about 44% (copy is bound to the live value), not 25%.
- n13 hook: instead of three ghost engines side by side, the single engine morphs through the three teams' picks (fan team = engine-only optimum, nacelle/weight team = bypass 6 at FPR 1.70, then the joint optimum), with live fuel. Ghost copies would have tripled Scene A's draw budget.
- n13 sensitivity copy: in the §6.4 model, at the optimum the spread comes mostly from core energy (~65%) and duct loss (~21%); nacelle drag is ~0% because the optimum fan is close to the 1.98 m reference. The page and notebook therefore say "core energy and duct loss near the reference size; drag and weight doubts grow as you extrapolate", and the capstone note is bound to the live result, instead of the spec's "nacelle drag and duct loss".
- Live Monte Carlo values differ slightly from the spec's typical values (σ 145 not 157 kg; min-P90 design about 12.5 / 1.455 with P90 7,561): within the spec's stated tolerances, and all copy is bound to the live result.
- Scene C unrolled view is drawn in the wave's frame (the pattern stands still, the gas flows through), which reads far better than a moving front on a flat strip.
- Scene D geometry was adjusted so the two ramp shocks meet the cowl lip exactly at Mach 5; the portrait tilt is applied on phone only.
- n10 hook uses the inlet close-up pose (the hook is about the inlet's squeeze); on wide screens its Mach slider sits in the instruments so it is never below the fold.
- n10 "Fly the handover": Mach holds when the button is released (no coasting deceleration); the thrust/drag curves are illustrative and labelled so.
- Capstone map: the stage engine follows bypass ratio only (fan pressure ratio is not shown on the stage). Extra fill bands at +16% and +32% (no isolines) so the far field is not a flat colour.

### Known issues

- Phone "Chrome area" self-test reads 56.1 to 56.2% against a 56% limit on n9, n10 and n13 beats. Most of the difference is the wider act-name chip ("Change the fire", "Change the speed", "Put it together" against "Burn less"); n2 and n11 read 55.6%. Not fixable inside the concept files.
- n13 intuition at 390 × 844: framing reads exactly 60% (threshold) because the map shares the caption.
- At 1280 × 800 the long, thin Scene D is small between the caption and instruments (about 470 px wide); it fills larger screens and the phone tilt.
- On phone and pane, instruments sit in the caption below the controls (shell behaviour), so n10's spare-thrust chart and n9's wall-pressure probe need a scroll; the n10 timer line also shows the Mach number for this reason.
- The robust search takes about 1 to 2 s on a desktop (longer on low tier); it runs chunked with a progress bar and is cached per σ setting.
- OpenMDAO section of the notebook was not executed here (OpenMDAO not installed); it is written against the current `openmdao.api`.
- Hold-to-accelerate needs press-and-hold; keyboard users hold Space or Enter.

## Phase 2 (builder 1): n4, n5, n6, n7, n8, n12, scenes B, E, F, G, capstone A

### Done

- **Phase-2 teaching models** (`src/scenes/00-p2phys.js`, `window.P2`): power profile and load sharing, drive-chain efficiencies, motor transient (§6.6), cable mass against voltage, energy "backpack", distributed propulsion (span, blown fraction, Froude efficiency, landing speed, BLI), flame-holding limit `Ucrit`, LH2 tank (insulation table, boil-off, seat rows, gravimetric mass), fuel-cell polarisation and system sizing. 47 self-checks; `node test/p2phys.test.js` passes 47/47 (core physics still 169/169).
- **Phase-2 widget kit** (`src/scenes/01-p2kit.js`, `window.P2K`): typed answers, stacked mass bars, animated schematics, power-profile chart, chips, flame race, status cards, references.
- **Scenes.** B is extended: parallel/series/turboelectric/fuel-cell layouts, battery and seat rows that respond live, violet electrical links, new `pt` pose. E: motor and inverter, exploding, with field and current animation. F: combustor tube (premix, flashback, micromix, thermal camera). G: fuel-cell stack with an exploded single cell and proton/electron/water beads.
- **n5, n4, n12, n6, n7, n8.** Each has all seven parts, everyday analogies ("suitcase", "a strip of paper", "a duvet instead of a brick", "a wall with two doors"), "Wait, really?" cards, Try-its with lights, typed harder tasks, charts (motor surge, polarisation, flame-holding map, fuel against range), away-from-the-screen cards, glossary and 5-question quizzes (at least 3 at levels 1–2).
- **Capstone A** (`src/concepts/n4-capstone.js`, `M12.special('capstone-hybrid', { page })`, `#capstone-hybrid`).
  - Inputs, advanced drawer, sticky one-line result, Baseline/Hybrid/Change table, NO_SOLUTION state.
  - Three chart tabs: fuel against range with a ±50 Wh/kg band, shaded saves/costs areas, crossover line, draggable range handle and "cannot close" ✕; where the weight went; what the grid decides (break-even about 160 g/kWh).
  - Four auto-checked tasks and two open textareas, the model drawer, and Scene B responding live. A compact version is embedded in n4 Try it.
- **Notebook** `exercises/hybrid_trade_study.ipynb` (32 cells, nbformat 4, stored without outputs).
  - Sections 0–8 as in §8.1. Solution cells are tagged `solution`, input hidden, with a `<details>` note.
  - Asserts reproduce all eight §6.5 rows and the crossovers 515/1028 km (spec 520/1030, inside the 3% the physics test allows). Break-even grid is 160 g/kWh.
  - It runs cleanly with `jupyter nbconvert --execute --to notebook`.
- **Styles** in `src/styles/50-phase2.css` only.
- **Screenshots** `shots/p2-wide-*`, `p2-phone-*`, `p2-tab820-*`, `p2-light-*`. All six concepts at 1280 × 800 and 390 × 844; four samples each at 820 × 900 and in the light theme.
- **Tooling.** Private build and shot tooling is in `/tmp/p2` (build to `dist-p2.html`, beat-shot helper).

### Phase 2 shared changes

- `src/core/65-pages.js`, `PAGES.capstone`: one additive line at the top, `if (SPECIALS[pg.id] && SPECIALS[pg.id].page) return SPECIALS[pg.id].page(pg, shh, col, hdr);`. It lets a capstone render its own full page. Capstone B (phase 3) uses the same hook. Nothing else in shared core, styles or physics.js was edited.

### Deviations from the spec, and why

- **Crossover.** The page shows 510 km at φ = 0.2 and 250 Wh/kg (10 km sweep with linear refine); the spec says about 520, and `brentq` gives 515. All are within the physics test's 3%.
- **LH2 tank.** Aerogel conductivity k = 0.006 W/m·K is assumed (the spec gives only foam and vacuum MLI). Seat rows lost are rounded to the nearest row.
- **n5.** "Rated" load is 70% for the pull-out demo. The motor inrush current is left uncapped, as §6.6 states, so the chart uses an 80 kA scale with a "surge" label rather than clipping.
- **n12.** The Froude model uses hub fraction 0.3. The blown-span fraction at N = 4 is 0.32 with the teaching span model.
- **Notebook §6** ("Sizing a parallel hybrid").
  - Battery and motor mass feed back on power needed through a first-order mass scaling, with κ growth.
  - Turbine saving is 0.25 kg/kW.
  - Unconstrained minimum fuel runs to the smallest turbine (60%, 3 t of battery, over MTOW), so the task adds the certified-MTOW constraint. The result is a 76% turbine and −5.4% block fuel. This is a deliberate lesson ("an optimiser exploits what you forgot to constrain").
- **Phone Try-its** for n6, n7 and n12 put the success lights in a compact two-up row above the controls, with short labels, so the control and its effect stay together.

### Known issues

- **Phone "Chrome area".** The self-test reads 56.1% against the 56% limit on every stage beat in the "Change the fuel" act (n6, n7). The cause is the shared act-name chip (`#phChip`), not concept content. Same cause as in phase 3.
- **Sheet layout at 820 × 900.** The caption is capped at 46% height, so the lower controls and charts need a scroll (shell behaviour).
- **Stage at the extremes.** The n8 exploded cell is small on phone. The n6 micromix view whites out the flame core under SwiftShader tone mapping (fine on GPU).
- **Light theme.** It applies to sheets and chrome; the 3D stage stays dark by design.
- **Model fidelity.** The capstone is a teaching model (constant power split, all-fuel reserves). The page and notebook both say so.
