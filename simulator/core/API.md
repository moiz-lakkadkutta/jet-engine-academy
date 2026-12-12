# Engine simulator core: API (v0.1 contract)

**Status:** v0.1.0 is on the branch and passes 80 self-tests, including six NASA pyCycle (NPSS-verified) reference cases: design points within 0.7%, off-design within 2.2% (see `Sim.validate()` and `simulator/core/VALIDATION.md`).

**Changes from the first draft of this contract (as built):**
- Single-spool turbojet uses the keys `hpc` / `hpt` (not `comp` / `turb`) and spool `HP`. Turboprop/turboshaft: gas generator `hpc` + `hpt` on `HP`, power turbine `pt` on spool `PT`.
- Compressor and turbine results carry one `eff` (of the type set in the spec, `effType`), plus `WcMap` (map capacity) next to `Wc` (actual).
- Map curves: `engine.mapCurves('fan' | 'lpc' | 'hpc')` returns `{ lines: [{ n, pts: [{ beta, Wc, PR, effRel }] }], surge: [{ n, Wc, PR }], design: { Wc, PR } }`.
- Burner helpers are `Sim.components.farForT(Tin, fin, Tout, eta, LHV)` and `TforFar(Tin, fin, fout, eta, LHV)` (no `burn`).
- Afterburner can be lit by temperature (`op.afterburner = { on: true, T7_K }`) or by fuel (`{ on: true, FARadded }`, fuel per kg of incoming gas).
- Turboprop/turboshaft power-turbine speed can be set per point with `op.ptN_rpm`.
- `engine.transient()` results carry `time` and `limiter` ('accel schedule', 'decel schedule', 'T4 limiter', 'N1 limiter', 'N2 limiter' or null).
- Rating results carry `rating: { binding, label }` naming the limit that set max thrust.
- Three-spool: not supported; `Sim.design({ arch: 'threeSpool' })` throws `Sim.SpecError` with `path: 'arch'`.

- Mixed turbofan design balance: `spec.mixer.balance` = `'none'` (default, as before: the design throws `SpecError` on `fan.PR` if the bypass stream arrives below the core static pressure), `'BPR'` or `'fanPR'` (the design solves that value so bypass Pt = `spec.mixer.PtRatio` (default 1.05) x core Ps at the mixer; the solved value is written back to `engine.spec`).
- Variable bleed valve (auto VBV, `bleed.vbvMax`, default now 0.15): opens at low booster corrected speed and, new, as the booster loads toward surge (beta above 0.6), so boosters keep positive surge margin at flight idle. Flight idle core speed is `control.idleN2` + 0.07 at M0.8 + 0.02 at 11 km (was +0.14 / +0.05), so cruise idle thrust is lower.
- The core now builds on the shared kit: source `simulator/core/src/engine-sim.js` takes its gas properties, atmosphere, flow relations and compression/expansion/burner primitives from `kit/physics/gas.js` (JetGas). The file pages load, `simulator/core/engine-sim.js`, is a self-contained bundle built by `node tools/build.mjs`; edit the source, not the bundle. `Sim.thermo`, `Sim.flow`, `Sim.components` and `Sim.atmosphere` keep their names and numbers (atmosphere now runs to 85 km). Loading the bundle also defines `window.JetGas`.
- `engine.run()` retries once from a clean state (design point, empty rating/idle caches) when a warm-started solve fails.

**Added for the Engine Workbench (additive, nothing renamed):**
- `Sim.variables(arch)`: the complete input registry for one architecture, every spec field the physics reads (about 105 for a turbofan, against about 20 in `schema()`). Each entry is `{ path, group, label, unit, type: 'number' | 'enum' | 'bool', options, min, max, step, default, nullable, special, map, help }`. `unit` is an SI string (`'K'`, `'Pa'`, `'kg/s'`, `'N'`, `'W'`, `'m'`, `'m2'`, `'rpm'`, `'J/kg'`, `'kg m2'`, `'deg'`, `'frac'`, `''`); `special` is a non-numeric value the field also accepts (`nozzle.areaRatio` takes `'ideal'`); `map: true` marks map-shape parameters.
- `Sim.VAR_GROUPS`: ordered `[key, label]` pairs for the `group` field (design, inlet, fan, lpc, hpc, burner, hpt, lpt, pt, secondary, shafts, ducts, mixer, afterburner, nozzle, bypassNozzle, prop, ramjet, control, limits).
- `Sim.healthVariables(arch)`: the health modifiers valid for an architecture (`path` relative to `health`, e.g. `'hpc.dEff'`), with ranges and help. Also now documented: `health.inlet.dRec` and `health.bypassNozzle.dArea`.
- `Sim.checkSpec(spec)`: range check against `variables()`; returns `[{ path, value, min, max, message }]`, empty when every value is inside the supported range. It does not throw; `Sim.design` still throws `SpecError` for specs that cannot be sized.
- Spec fields that already worked and are now listed: compressor map shape (`map.widthSlope`, `flowExp`, `prExp`, `effChokeK`, `effSurgeK`), turbine map shape (`map.q`, `effLoadK`, `effSpeedK`), `burner.RTDF`, `pt.mechEff`, `pt.exitPRoverAmb`, `bleed.bypass`, `bleed.vbv`, `bleed.vbvMax`, `ducts.inlet`, `ducts.fanCore`, `ducts.lpcHpc`, `ducts.hptLpt`, `ducts.jetpipe`, `ducts.bypass`, `ducts.mixed`, `mixer.M6`, `ramjet.burner_dPqP`, `ramjet.T4max_K`, `control.idleN2`, `limits.T2_K`, `limits.fanTipMach`, and the explicit `secondary` flow list.
- The ramjet burner now uses `burner.LHV` (it used the Jet-A default before; identical for the default fuel).

**Added for the simulator standard, kit/sim (step 6; additive, nothing renamed):**
- Every `Sim.variables(arch)` and `Sim.healthVariables(arch)` entry also carries `symbol` (engineering symbol, GLOSSARY notation: `'Tt4'`, `'FPR'`, `'η HPC'`), `station` (the SAE ARP 755 station it belongs to, `'4'`, or the span it acts across, `'25-3'`; `null` for shaft, control and whole-engine fields), `kind` (`'input'` for spec fields, `'health'` for health modifiers), `dim` (the unit kind `kit/sim/units.js` converts by: the SI unit string, or `'dK'` for a temperature difference) and, for numbers, `valid: [lo, hi]`, the range the model is valid over. `valid` can be narrower than the editable `[min, max]`: `burner.T4_K`, `afterburner.T7_K` and `ramjet.T4max_K` are valid to 2,000 K (no dissociation above it, see `Sim.ACCURACY`).
- `Sim.outputs(arch)`: the outputs registry, every `Result` field a page can show for one architecture (about 130 for a turbofan: performance, spools, each component, limits-relevant temperatures, nozzles and every station's Tt, Pt and W). Each entry is `{ id, path, group, label, symbol, unit, dim, station, kind: 'output', type: 'number' | 'text' }`; read it with `Sim.getPath(result, entry.path)`. An entry can be `null` on a given result (no booster means no LPC outputs). Extra unit strings: `'tsfc'` (mg/(N·s) = g/(kN·s)), `'psfc'` (kg/(kW·h)), `'sfn'` (N·s/kg), `'pct'` (a fraction shown as a percentage), `'dB'`, `'g/kg'`.

`simulator/core/engine-sim.js` is one dependency-free UMD file.
Browser: `<script src="../core/engine-sim.js">` gives `window.EngineSim`. Node: `const Sim = require('./engine-sim.js')`.
Self-test and validation: `node simulator/core/engine-sim.js` (prints the reference-case table, exits non-zero on failure).

Units are SI everywhere: K, Pa, kg/s, J/kg, W, N, m, rpm for shaft speed. Helpers in `Sim.units` convert for display.
Nothing in the core touches the DOM. Every function is pure except `Engine` objects, which cache their last solution as the next initial guess.

This file is the contract. Fields marked *(planned)* may land later; everything else is stable from v0.1, and additions will only add fields.

---

## 1. Thirty-second tour

```js
const Sim = EngineSim;
const eng = Sim.design(Sim.presets.highBypassTurbofan);      // size an engine at its design point
const r = eng.run({ alt_m: 10668, mach: 0.8, control: { mode: 'rating' } });   // off-design, max-continuous-style rating
r.Fn_N; r.Wf_kgps; r.TSFC_mgNs; r.stations['4'].Tt; r.spools.HP.N_rpm; r.limits; r.warnings;

// one call, no object (what the shape lab asked for)
Sim.solve(spec, { alt_m: 0, mach: 0, dT_K: 15, control: { mode: 'Fn', value: 120e3 } });
```

---

## 2. Architectures

`spec.arch` is one of:

| arch | What it is | Spools | Unknowns the solver matches |
|---|---|---|---|
| `turbojet` | single-spool turbojet, optional afterburner and con-di nozzle | 1 | compressor beta, turbine PR, N |
| `turbojet2` | two-spool turbojet (LPC on LP, HPC on HP) | 2 | 2 betas, 2 turbine PRs, NL, NH |
| `turbofan` | separate-flow turbofan, optional booster (LPC), optional fan gearbox | 2 | fan, booster, HPC betas; HPT, LPT PR; NL, NH |
| `mixedTurbofan` | low-bypass mixed-flow turbofan (combat), optional afterburner, variable con-di nozzle | 2 | as above + mixer static-pressure balance |
| `turboprop` | gas generator + free power turbine driving a propeller through a gearbox | 2 | HPC beta, HPT PR, PT PR, NH (PT speed is governed) |
| `turboshaft` | same, shaft power out, small residual jet | 2 | same |
| `ramjet` | inlet, burner, con-di nozzle; critical/supercritical/subcritical inlet | 0 | inlet recovery (closed form) |

Three-spool engines are *(planned)*; a 3-spool card is mapped onto 2 spools with a warning.

---

## 3. The spec (what a learner or another lab edits)

Every field has a default; a spec only lists what differs. `Sim.defaults(arch)` returns the full default spec, `Sim.schema(arch)` returns every field with `{ path, label, unit, min, max, step, default, level, help }` so UIs can build sliders without hard-coding.

```js
{
  name: 'My engine', arch: 'turbofan',
  design: { alt_m: 0, mach: 0, dT_K: 0,          // design (sizing) condition
            W_kgps: 400,                          // either a mass flow ...
            Fn_N: null },                         // ... or a thrust target (then W is solved)
  inlet:  { type: 'pitot' | 'external' | 'mixed', recovery: 0.995 },    // supersonic types use MIL-E-5008B x 'recovery'
  fan:    { PR: 1.6, eff: 0.90, effType: 'poly' | 'isen', rootPRfrac: 1.0, N_rpm: 4500, gearRatio: 1, tipDiameter_m: null,
            map: { betaDesign: 0.5, width: 0.10, chokeDrop: 0.5, effSpeedK: 0.6 } },
  BPR: 5,
  lpc:    { PR: 1.7, eff: 0.90, effType: 'poly' },        // booster / LP compressor; PR 1 removes it
  hpc:    { PR: 14, eff: 0.90, effType: 'poly', N_rpm: 14000, map: {...}, vsv: 0 },   // vsv: deg of variable-vane reset (shifts map flow)
  burner: { T4_K: 1600, dPqP: 0.04, eta: 0.999, LHV: 43.1e6 },
  hpt:    { eff: 0.89, effType: 'poly', mechEff: 0.99 },
  lpt:    { eff: 0.91, effType: 'poly', mechEff: 0.99 },
  pt:     { eff: 0.90, N_rpm: 20000 },                      // turboprop / turboshaft power turbine
  cooling:{ mode: 'fixed' | 'auto', ngv: 0.06, rotor: 0.05, lpt: 0.01,    // fractions of HPC exit flow
            metalT_K: 1300, techLevel: 0.6 },                // used when mode = 'auto'
  bleed:  { customer: 0.0, handling: 0.0 },                  // fractions of HPC exit / booster exit flow dumped overboard
  offtake:{ HP_W: 0, LP_W: 0 },                              // shaft power to accessories / generators
  ducts:  { bypass_dPqP: 0.02, core_dPqP: 0.01, jetpipe_dPqP: 0.01 },
  mixer:  { eff: 0.8 },                                      // mixedTurbofan
  afterburner: { present: false, T7_K: 2000, eta: 0.92, dPqP_dry: 0.03, dPqP_wet: 0.06 },
  nozzle: { type: 'conv' | 'cd', areaRatio: 'ideal' | number, variable: true, Cv: 0.985, Cd: 0.98 },
  bypassNozzle: { type: 'conv', Cv: 0.99 },
  prop:   { diameter_m: 2.8, gearRatio: 15, eta: 0.85, figureOfMerit: 0.78 },
  ramjet: { captureArea_m2: 0.05 },
  limits: { T4_K: 1750, T45_K: 1250, N1: 1.05, N2: 1.04, P3_Pa: 4.5e6, T3_K: 950, SMmin: 0.10, Mfan_tip: 1.7 },
  inertia:{ LP: 30, HP: 8, PT: 2 },                          // kg m^2, for transients
  health: { /* see section 6 */ }
}
```

`Sim.presets` (all generic textbook-class engines built from open literature, never a specific manufacturer's data):
`highBypassTurbofan` (about CFM56/LEAP class), `ultraHighBypassGeared` (geared fan, BPR 12), `widebodyTurbofan` (GE90/Trent class, about 400 kN),
`lowBypassAB` (combat mixed-flow turbofan with afterburner, F100/EJ200 class), `turbojetAB` (J79/J85 class), `simpleTurbojet`, `turboprop` (PT6/PW100 class), `turboshaft` (T700 class), `ramjet`,
plus the pyCycle/NPSS reference cases used for validation (`pyc_simpleTurbojet`, `pyc_hbtf`, `pyc_abTurbojet`, `pyc_mixedFlow`, `pyc_turboshaft`).

`Sim.applyCards(spec, cards)` merges component cards from other labs (section 7) and returns a new spec.

---

## 4. Designing and running

### `Sim.design(spec) -> Engine`
Runs the design point by marching the gas path (no maps), solves the turbine pressure ratios from shaft power balance, and sizes the fixed hardware: nozzle throat areas, turbine flow capacities, mixer areas, map scalers (each map's design corrected flow, PR, efficiency and corrected speed land on its design beta). If `design.Fn_N` is given, mass flow is scaled to hit it.
`engine.designPoint` is a full `Result` (section 5). `engine.sized` holds `{ A8, A18, A16, A6, Wc: {...}, ... }`.
Throws `Sim.SpecError` with `{ path, message }` for impossible specs (e.g. turbine cannot drive the compressor at this T4).

### `engine.run(op) -> Result`   (matched steady state, off-design)
```js
op = {
  alt_m, mach, dT_K,                 // flight condition; ISA + dT, standard atmosphere to 32 km
  control: { mode: 'T4' | 'Wf' | 'N1' | 'N2' | 'Fn' | 'EPR' | 'shaftPower' | 'rating' | 'PLA', value },
                                      // 'rating' = max thrust within every limit (flat-rating emerges on hot days)
                                      // 'PLA' value 0..1 = power lever: idle..rating, via the FADEC schedule
  afterburner: { on: false, T7_K },   // reheat; nozzle throat opens to hold the dry match if nozzle.variable
  bleed: { customer, handling },      // override spec bleeds for this point
  offtake: { HP_W, LP_W },
  vsv: 0,                             // deg, variable stator reset
  health: { ... },                    // section 6
  fixed: { NL_rpm, NH_rpm },          // optional: hold spool speeds and DROP the power balances (transient use, section 6)
  guess: 'last' | 'design' | Result   // initial guess; default: last converged solution of this engine
}
```
Newton-Raphson with a finite-difference Jacobian and step limiting; if it fails from the guess it walks the operating condition from the design point in steps (continuation). `Result.converged` is false (and `Result.error` set) if it still fails: never silently wrong.

### `Sim.solve(spec, op) -> Result`
`design(spec).run(op)` with an engine cache keyed on the spec, so calling it every animation frame is cheap.

### `engine.sweep(op, key, values) -> Result[]`
Runs a sweep with continuation (e.g. `key: 'control.value'` for a throttle line, `'alt_m'` for a climb).

### `engine.mission(segments) -> { points: Result[], fuel_kg, time_s, ... }`
`segments = [{ name: 'Take-off', alt_m, mach, dT_K, control, duration_s }, ...]`. Fuel is integrated per segment.

### `engine.transient(opts) -> { t[], results[] }`
Quasi-steady spool dynamics: each step solves the flow matching with spool speeds fixed (`op.fixed`), then integrates `I * w * dw/dt = P_turbine * mechEff - P_compressor - offtake`. Built-in FADEC: N1 (or N2 / shaft power) demand from PLA, PI governor on fuel flow, acceleration and deceleration schedules on `Wf/P3`, T4 and overspeed limiters.
`opts = { t_end, dt: 0.02, op, pla: t => 0..1 | number, wf: t => kg/s (open loop), controller: {...}, onStep }`.
Gas-volume dynamics and heat soak are not modelled (stated in `Sim.ACCURACY`). The transients lab is free to own richer dynamics using `engine.run({ fixed })` directly.

---

## 5. `Result`

```js
{
  converged, iterations, error, residualNorm,
  arch, op,                                       // echo
  ambient: { T, P, rho, a, V0 },
  Fn_N, Fg_N, ramDrag_N, Fprop_N, shaftPower_W,   // Fprop_N: propeller thrust; shaftPower_W: turboprop/turboshaft output
  W2_kgps, Wcore_kgps, BPR, OPR, EPR,
  Wf_kgps, WfAB_kgps, FAR, TSFC_mgNs, TSFC_lbmlbfh, PSFC_kgkWh,
  etaThermal, etaPropulsive, etaOverall, specificThrust,
  stations: { '0','2','13','18','21','24','25','3','31','4','41','44','45','5','6','16','64','7','8','9': {
      Tt, Pt, Ts, Ps, W, FAR, ht, s, M, V, A } },      // only stations that exist for the arch
  components: {
    fan|lpc|hpc|comp: { PR, eff, effIsen, effPoly, Wc, Nc, NcRel, beta, SM, power_W, torque_Nm },
    hpt|lpt|turb|pt:  { PR, eff, Wc, NcRel, power_W, torque_Nm, metalT_K, coolingFrac },
    burner: { T4, dPqP, FAR, Wf, EI_NOx_gkg, heatRelease_W },
    afterburner, mixer, nozzle: { A8, A9, NPR, choked, Cv, V, Ps, regime: 'under' | 'ideal' | 'over' | 'shockInNozzle' },
    bypassNozzle, inlet: { recovery, regime: 'subsonic' | 'critical' | 'supercritical' | 'subcritical', spillage },
    prop: { thrust_N, eta, tipMach }
  },
  spools: { LP: { N_rpm, NRel, power_W, torque_Nm, netPower_W }, HP: {...}, PT: {...} },
  limits: [ { id: 'T4' | 'T45' | 'N1' | 'N2' | 'P3' | 'T3' | 'SM_fan' | 'SM_hpc' | 'surge' | 'fanTipMach' | 'inletBuzz' | 'flameout',
              label, value, max, margin, violated } ],
  warnings: [ { id, message, level: 'info' | 'warn' | 'danger' } ],     // plain-English, learner-facing
  diagram: { Ts: [[s, T, station]...], hs: [[s, h, station]...] },      // paths between stations, polytropic curves interpolated
  geometry: { stations: [{ id, x_m, rHub_m, rTip_m }], stages: { fan:1, lpc:3, hpc:10, hpt:2, lpt:5 }, fanDiameter_m, length_m }  // first-order flowpath for 3D
}
```

---

## 6. Health, degradation and component-level stepping (for the transients and life labs)

`op.health` (or `spec.health`) scales each component's map. Every key is optional; 0 means new.
```js
health: {
  fan:  { dEff: -0.01, dFlow: -0.02 },   // efficiency delta (absolute), flow-capacity delta (fraction)
  lpc:  { dEff, dFlow }, hpc: { dEff, dFlow },
  hpt:  { dEff, dFlow }, lpt: { dEff, dFlow }, pt: { dEff, dFlow },
  burner: { dEta, dPqP },
  cooling: { extra: 0.01 },              // extra cooling / leakage, fraction of HPC exit flow
  nozzle: { dArea: 0 }, sensors: {}      // sensors: reserved for the transients lab
}
```
Typical life-lab question, "new EGT and fuel at fixed thrust after wear":
```js
eng.run({ alt_m: 0, mach: 0.25, dT_K: 15, control: { mode: 'Fn', value: r0.Fn_N }, health: { hpc: { dEff: -0.02 }, hpt: { dEff: -0.015, dFlow: 0.01 } } })
```

Component-level stepping for a dynamic model you own:
```js
const q = eng.run({ alt_m, mach, dT_K, control: { mode: 'Wf', value: Wf }, fixed: { NL_rpm, NH_rpm }, vsv, bleed: { handling }, health });
q.spools.LP.netPower_W, q.spools.HP.netPower_W       // turbine*mechEff - compressors - offtake: drives dN/dt
q.spools.HP.torque_Nm ...                            // net torques too
q.components.hpc.beta, .SM, .Wc, .PR                 // map position
q.stations['45'].Tt                                  // EGT proxy (T45 / T5 by arch)
```
`Sim.maps.compressor(engine, 'hpc').speedLines()` and `.surgeLine()` return map curves for plotting; `Sim.maps.turbine(...)` likewise.

---

## 7. Component cards (shape lab hand-off)

`Sim.applyCards(spec, cards)` accepts plain JSON:
```js
{ kind: 'fan' | 'lpc' | 'hpc' | 'compressor' | 'hpt' | 'lpt' | 'turbine' | 'inlet' | 'combustor' | 'nozzle' | 'architecture',
  spool: 'LP' | 'IP' | 'HP', stages, PR, etaPoly, massFlowCapacity /* corrected kg/s */, stallMargin, tipSpeed /* m/s */, bladeCount,
  pressureRecovery,                         // inlet
  etaB, dPoP, T4max, patternFactor,         // combustor
  type: 'convergent' | 'CD' | 'chevron', Ae_At, Cd, Cv, area,   // nozzle
  spools, bypassRatio, mixed, gearRatio }   // architecture
```
Mapping: `PR`, `etaPoly` set the design PR and polytropic efficiency; `massFlowCapacity` on the fan (or first compressor) sets the design corrected flow; `stallMargin` moves the map's design beta so the design surge margin equals it; `tipSpeed` with the computed tip radius sets design rpm; `T4max` sets `limits.T4_K` and `patternFactor` raises the hot-streak temperature used for turbine metal temperature; `chevron` lowers the jet-noise index and costs 0.25% Cv. Unknown fields are kept in `spec.cards` and ignored by the physics, with an info warning.

---

## 8. Building blocks (all exported)

`Sim.thermo`: `cp(T,f)`, `h(T,f)`, `phi(T,f)`, `gamma(T,f)`, `TofH`, `TofPhi`, `R`, `LHV` (Walsh & Fletcher polynomials for dry air and kerosene products).
`Sim.atmosphere(alt_m, dT_K)` -> `{ T, P, rho, a }` (ISA to 32 km).
`Sim.flow`: `totalFromStatic`, `staticFromTotal(Tt, Pt, W, A)`, `nozzle(...)`, `sonic(...)`, `mfp(...)`.
`Sim.components`: `compress`, `expand`, `burn`, `mix`, `inletRecovery(M, type)`, `propeller(...)`, `coolingFraction(...)`.
`Sim.ACCURACY`: the plain-English list of what is and is not modelled, and the validation table (`Sim.validate()` recomputes it).

---

## 9. Versioning and coordination

- Branch: `claude/project-thread-2gp7k0` in `moiz-lakkadkutta/jet-engine-academy`.
- `Sim.version` is semver. Breaking changes bump the minor while 0.x and are listed at the top of this file.
- Sibling labs (`simulator/shape-lab/`, `simulator/transients/`, `simulator/life/`) only read the core; ask the core thread for changes.
