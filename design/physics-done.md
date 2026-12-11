# Physics pass: what was done

Spec: `design/physics.md`, with the reference model `knowledge-tree/src/physics-model.js` (was `design/physics-model.js`; gas properties now in `kit/physics/gas.js`). Engine size stays at the ~300 kN design (D2 as decided).
Source: `/home/user/v5/src`. Backup of the source before this pass: `/tmp/v5-backup-pre-physics`. Nothing was published.

## Tests (final run)

| Run | Result |
|---|---|
| `node src/01-physics.js` (the model, verbatim) | 82 passed, 0 failed |
| `node test/run.js` 1280x800, 820x900, 390x844 | selfTest pass, 46 passed, 6 skipped (layout-only checks), 0 failed, errors [] at each size. The run now also runs the model's own test first and exits non-zero on any failure |
| `TIER=low` and `TIER=high`, 1280x800 and 390x844; `proof` mode 820x900 | all pass, 0 failed |
| In-browser selfTest in the look viewer, dark and light, 1280x752 / 820x852 / 390x796 | 52 / 51 / 51 passed, 0 failed, errors [] in both themes. Chrome area: 37.9% wide (limit 42), 41.6% pane (limit 42), 58.5% phone (limit 60). Caption fits: pass |
| Real WebGL (SwiftShader, `__JET_PROOF=false`) | 51 passed, 1 failed: "Select: 52 not restored". The backup build fails the same check in the same harness, so it is not from this pass |

The look viewer is the reference for layout checks. In my own direct Chromium harness the fonts measure slightly differently: the backup build itself fails "Caption fits" there by 6 px, while this build passes.

### New "Physics: ..." checks in `selfTest()` (spec section 6)

| Check | What it asserts |
|---|---|
| Physics: model | The model's 82 checks run inside the page |
| Physics: one source | At 5 levers x 2 conditions: the readouts, the rail's six points and the 10 core knots all equal `view(PH.at(lever))`. It also opens a stop and checks the numbers drawn on screen equal the model, for both conditions |
| Physics: interpolation | 25 levers per condition against exact solves. Worst error 0.074%, limit 0.2%. Thrust is measured against the larger of the point's thrust or 10% of full thrust, so near-zero idle thrust does not inflate the error |
| Physics: monotonic | On the runway, lever 0 to 100: compressor pressure, combustor temperature, both rpm, fuel and thrust never fall |
| Physics: balance on screen | Turbine "power taken out" as displayed, x 0.995, equals compressor plus fan and booster within 0.38 MW (limit 0.5) |
| Physics: core leads | At idle, LP is at 30% and HP at 58% of full speed |
| Physics: cruise page state | Inlet −26 °C and "1.5×, pressure, from speed alone"; Control 40 kN, "13% of take-off"; lever 100 is held by fan speed |
| Physics: flight switch | Lever moves to the right stop (0.6 / 1.0), the choice is stored, `aria-pressed` follows |
| Physics: card | Chip and card at all 8 stops; the surprise follows the lever; Esc closes it; it is never open together with the note |
| Physics: bench | Thrust bars sum to net within 0.5 kN in both conditions; nozzle lamps on at cruise and off on the runway; energy exits sum to fuel; chips satisfy thermal x propulsive ≈ overall as displayed; "Pushing the aircraft" reads 0 on the runway; cycle dots equal the rail; triangles close to 0.00 px; the supersonic lamp is on at the tip at take-off and off at idle |
| Physics: what if | Baseline tiles read 0%; E1 to E3 text contains the numbers in spec 2.5; BPR 16 with manual FPR is infeasible and shows the note, never NaN; 500-state fuzz gives no NaN and no errors |
| Physics: experiments | Options appear before any answer; a wrong pick gets "Most people say that"; completion persists in `jet-tree-exp` |

## Items

### P0: the page tells the truth

| # | Item | Status | Notes |
|---|---|---|---|
| 1 | Model and `PH` | Done | `src/01-physics.js` is the model, verbatim. `src/01-physlink.js` holds `PH`, the formatters, `signature()`, `turbinePower()` and the shaft chips. Tables are built per condition; the cruise table is built in `requestIdleCallback` |
| 2 | Rewire every readout, rail, heat colours, GLSL knots, spin, ribbons, glow, plume | Done | `uKn[10]` and `uBy[3]` uniforms are written only when a knot moves more than 1 °C. Plume length follows jet speed |
| 3 | Flight-condition switch, lever behaviour, toast | Done | `#condBtn` sits under the lever; there is a row in the phone Controls popover and one in the bench header. Hash `cond=cruise`. Key `f`. Changes blend over 400 ms (a cut under reduced motion and in proof mode) |
| 4 | Third (signature) readout per stop | Done | Wide: a compact readout line, with the chip moved into the try row. Pane: in the right column. Phone: an extra line with the chip |
| 5 | Copy changes of 3.1 | Done | Every row of the table checked in the source |
| 6 | Physics card at all 8 stops (surprise, likeness, L1 to L3, live mini-figure) | Done | Wide: a 400 px popover beside the caption column, with a close button. Pane: above the caption band. Phone: inline in the caption sheet. Every number is live. Opening the note closes the card and the reverse |

### P1

| # | Item | Status | Notes |
|---|---|---|---|
| 7 | Bench shell, three layouts, Cycle / Thrust / Energy | Done | Wide: right dock, 520 px. Pane: bottom dock with a drag handle (52% / 72% / close) and a stop stepper. Phone: full sheet with a live 2D strip, a thrust slider and the flight switch pinned above the tabs. Tablist supports arrow keys |
| 8 | What if: best FPR, tiles, curve, silhouette, infeasible | Done | The baseline is `asDesign(cruise 0.6)`. Tiles compare against the same auto setting, so the baseline reads 0%. The curve has 40 points, a 120 ms debounce, is built in two halves, and leaves gaps for infeasible designs |
| 9 | Experiments E1 to E6, E8, E10, E11 | Done | Predict (a radio group), then do, then explain. A wrong pick gets "Most people say that"; completion is stored |
| 10 | Blades tab | Done | Fan with a span slider and mini disc; first turbine blade. Triangles to a fixed scale per row, plus a cascade of blades. Honest footer |
| 11 | L4 and L5 reveals everywhere; engineer units | Done | Engineer units default on for the research profile. Hash `units=eng` |
| 12 | Shock diamonds on choked nozzles; cruise backdrop cue | Done | `uChoke` in the plume shader; the backdrop cools at altitude |
| 13 | Show-as-table; keys; announcements | Done (partial for the card) | Every bench chart has a table twin. The card mini-figures carry a live `aria-label` but no table. Keys: `p`, `f`, `1` to `5`, plus a Physics section in the keys sheet. Announcements go through `#say`, on settle (300 ms, at most one per 1.5 s) |

### P2

| # | Item | Status | Notes |
|---|---|---|---|
| 14 | Outside-temperature control (E7 live), E9, E12 | Done | The day slider is on the Control card (runway only). E12 is gated by profile level 5 |
| 14b | Move the rating corner to ISA +15 | Skipped | Kept at ISA as the model has it. The L4 note says real engines corner near ISA +15 |
| 15 | Ideal-cycle ghost | Done | "Ideal loop" checkbox on the Cycle tab |
| 15b | Design-for-take-off switch in What if | Skipped | The lab designs for cruise only, and its header says so |
| 15c | Cooling air that scales with T4 | Skipped | Model unchanged (verbatim port) |
| 16 | Cabin bleed and generator load switches | Skipped | Not in the model |
| 17 | Compressor map sketch | Skipped | Needs a map; out of scope for the 0-D model |

### Other

- **Search.** The 8 card surprises and the 12 experiments are indexed as type `physics`. Choosing a card result goes to the stop and opens the card once the caption is ready; choosing an experiment opens the bench on that experiment.
- **Reduced motion.** There are no flowing Sankey dashes and no travelling marker round the loop at any setting, so nothing moves to switch off. The charts jump to each new state and the flight switch cuts.
- **Performance** (measured in Chromium):
  - First bench open: 17 ms.
  - Tick per tab: Cycle 0.54 ms, Thrust 0.31 ms, Energy 0.16 ms, Blades 0.40 ms, What if 2.8 ms. The What if figure is two best-FPR cases, and the tick runs only when its inputs change.
  - At most 30 Hz.
  - No new draw calls or triangles; the existing budget checks pass.

## Deviations and decisions worth a look

1. **"Cruise is a seventh" became "an eighth"** (experiment E5's title and option). Cruise thrust is 40 / 307 = 13.0%, and 1/8 (12.5%) is closer than 1/7 (14.3%). The Thrust tab's surprise works out the fraction from the live numbers and also says "about an eighth". If you want "a seventh" back, it is one line in `src/07-phys-c.js`.
2. **Energy Sankey scale is per condition.**
   - Bands are to scale against full thrust *in the current condition*: 111 MW on the runway, 43.7 MW at 35,000 ft. On one shared scale the cruise Sankey was a few pixels tall.
   - A line under the chart states the scale and the fuel power it represents.
   - The loop is drawn as an outlined band with chevrons. Its "compressor" and "turbine" labels hide when the chart is narrow (phone).
3. **Caption column on wide** grew from 380 to 404 px, and the engine safe rectangle's x moved from 448 to 464, so the third readout fits without the caption scrolling. `#condBtn` sits under the lever (absolutely positioned) and now counts in the chrome-area check.
4. **Pane top bar.** Detail and Physics are icon-only buttons with `aria-label`s at the mid width, so the bar does not overflow.
5. **Teardown.**
   - The Physics pill is disabled on wide and pane, with the tooltip "Physics needs a running engine".
   - On phone the Σ button is hidden in the teardown so it does not cover the teardown title.
   - The bench closes when the teardown opens.
6. **Opening the note closes the Physics card** (and the reverse), so the two are never open together.

## Screenshots

All are in `design/physics-shots/`, taken in the look viewer except the one WebGL shot.

- **Spec list.** File names are `{wide|pane|phone}-{dark|light}-{name}.png`, with these names:
  - `stop3`, `stop3-card`, `stop5-card`
  - `bench-cycle-takeoff`, `bench-thrust-cruise`
  - `bench-energy-cruise`, `bench-energy-runway`
  - `bench-blades-tip`
  - `whatif-baseline`, `whatif-E1`, `whatif-infeasible`
  - `stop1-cruise` (flight switch at 35,000 ft)
- **Regression shots:** `regress-{wide|phone}-dark-{home,stop4-idle-card,teardown,course}.png`.
- **Real WebGL:** `webgl-wide-dark-energy-cruise.png`.
- **Numbers checked on screen against the model:**
  - Take-off readouts: 630 °C / 40×, 1,600 °C / 38×, 610 °C / 1.5×, 2,600 and 10,500 rpm, 307 kN, 3.2 L/s.
  - Cruise: −26 °C, 1.5×, 40 kN at 13%.
  - Energy at cruise: 26.5 / 9.5 / 2.2 / 14.9 MW; efficiencies 44 / 82 / 36%.
  - Runway: 111 MW in, 0 MW pushing.
  - Loop: 58.7 MW; turbines 109 MW.
  - Thrust at cruise: 134 kN gross, 94 kN ram drag, fan pressure 9.5 kN.
  - Blades: tip Mach 1.27, Mach 0.53 in; U 303, W 350, air 175 at 70% span.
  - E1: 179 to 91 N·s/kg, 16.7 to 15.1, 2.13 m to 2.98 m, FPR 1.97 to 1.41.

## Risks

- **No real GPU in the test environment.**
  - Shader changes are checked numerically (uniforms against the model) and in the Canvas2D proof renderer.
  - The SwiftShader WebGL run renders correctly but is slow, so the lever spring is visibly mid-travel in screenshots.
- **Pane chrome area is at 41.6% against the 42% limit.** Any new line in the pane caption will trip it.
- **Light theme.** The palest ramp colours (cold-end legs on the Cycle tab) are light on the light sheet. They are drawn with a halo and stay readable, but are the weakest contrast in the bench.
- **Deep links.** `#...&pcard=1` opens the card at boot only if the caption is already rendered when the switches run. The search path waits for the chip; the boot path was not changed.
- **Model idle is optimistic** (spec risk 2): idle thermal efficiency is 3.3%, so the Cycle tab says it "wastes 97% of its fuel". This is unchanged from the model.
