# Shape Lab physics: API reference

`simulator/shape-lab/physics.js` is a set of reduced-order models that let a learner reshape an engine part by part and see what happens. It is plain JS with no dependencies and pure functions, in SI units. Angles are in **degrees** at the API.

| Where | How |
|---|---|
| Browser | `<script src="cycle-fallback.js"></script><script src="physics.js"></script>` gives `window.ShapeLabPhysics` (and `window.JetPhysics`, the cycle core) |
| Node | `const P = require('./physics.js')` |
| Self-test | `node simulator/shape-lab/physics.js` prints every check and exits 1 on any failure |

## Conventions (every module)

- **One design object in, one result out.** Missing fields are filled from the module's `*_DEFAULTS`, so `bladeRow({ kind: 'fan', sweepDeg: 20 })` is a complete call. The result echoes the merged input as `result.design`.
- **Honesty block.** Every result carries `model: { name, assumptions: [...], valid: { field: [lo, hi] }, warnings: [...] }`.
  - `warnings` are plain-English sentences, ready to show. They cover leaving a validity range, stall, choke, overstress, a thin blow-out margin and similar.
  - `valid` gives the ranges the correlations were fitted for. Grey out or flag a slider when it leaves them.
- **Constants are customisable.** All correlation constants live in `P.CONSTANTS`, grouped as `gas`, `blade`, `map`, `inlet`, `nozzle`, `combustor` and `engine`.
  - Global change: `P.setConstants({ blade: { DFlimit: 0.55 } })`. Undo it with `P.resetConstants()`.
  - Change for one call only: put it in the design object, `design.constants = { blade: { DFlimit: 0.55 } }`. This is deep-merged for that call and leaves the globals alone.
- **Speed.** These are typical warm timings on a laptop. The first call is slower while the JS engine warms up.

  | Call | Time |
  |---|---|
  | Full `engine()` | about 1 ms |
  | `bladeRow` | about 0.05 ms |
  | `nozzle` with a 60-point distribution | about 0.5 ms |

  All of them are safe to call on every slider move.

---

## 1. Gas dynamics (perfect gas, `g` = gamma, default 1.4) [Anderson]

| Function | Returns |
|---|---|
| `isentropic(M, g)` | `{ T_Tt, p_pt, rho_rhot, A_Astar, model }` |
| `T_Tt(M, g)`, `p_pt(M, g)`, `areaRatio(M, g)` | numbers |
| `machFromAreaRatio(AR, supersonic=false, g)` | M on the chosen branch (NaN if AR < 1) |
| `machFromPressureRatio(p_over_pt, g)` | M |
| `massFlowParameter(M, g, R)` | `W sqrt(Tt) / (A pt)` |
| `normalShock(M1, g)` | `{ M2, p2_p1, T2_T1, rho2_rho1, pt2_pt1, model }` |
| `obliqueShock(M1, thetaDeg, g, strong=false)` | `{ beta, M2, Mn1, p2_p1, T2_T1, pt2_pt1, detached, thetaMax, model }`. Weak solution by default. Detached means `beta: 90` (normal-shock values) plus a warning. |
| `maxDeflection(M, g)` | `{ thetaMax, betaAtMax }` (deg) |
| `prandtlMeyer(M, g)`, `machFromPrandtlMeyer(nuDeg, g)` | deg / M |
| `atmosphere(alt_m, dT)` | ISA to 20 km: `{ T, P, rho, a }` |
| `flightState(flight)` | adds `Tt, Pt, V, amb` to a flight object |
| `cpGas(T, far)`, `gammaGas(T, far)`, `hGas(T, far)` | real-gas properties (Walsh & Fletcher fit, 200-2,000 K) |

`flight` is either one of `'takeoff' | 'climb' | 'cruise' | 'supersonic'` (see `P.FLIGHTS`) or `{ alt (m), M, dT (K), T4?, Nc? }`.

---

## 2. Blade rows: `bladeRow(design)` [Dixon & Hall, Saravanamuttoo, Lieblein NASA SP-36]

### Fan or compressor stage (`kind: 'fan' | 'compressor'`): analysis mode

The blade shape sets the work. The learner changes camber, stagger or twist and the pressure ratio follows.

| Input | Default fan / compressor | Unit / meaning |
|---|---|---|
| `rpm` | 2800 / 10500 | rpm |
| `hubR`, `tipR` | 0.423, 1.41 / 0.30, 0.38 | m |
| `axialVelocity` | null | m/s. If null, it comes from `massFlow` by continuity, else from `flowCoefficient` x U_mid |
| `massFlow` | 1060 / null | kg/s (fan default) |
| `flowCoefficient` | null / 0.60 | phi = Cx / U_mid |
| `inletSwirlDeg` | 0 / 23 | absolute inlet angle at mid-span (free-vortex distribution) |
| `exitSwirlDeg` | 0 / null (= repeating stage) | stator exit angle |
| `Tt`, `Pt`, `far` | 288.15, 101325, 0 / 380, 235000, 0 | K, Pa, fuel-air ratio |
| `stagger`, `camber` | null (auto) | deg at mid-span. Null means designed for zero incidence at the design point |
| `staggerDelta`, `camberDelta` | 0 | deg added to the (auto or given) mid geometry. **Slider-friendly.** |
| `psiDesign` / `designPR` | null, 1.55 / 0.38, null | design loading for the auto geometry. `designPR` is the mass-averaged (fan: bypass-side) target |
| `designRpm`, `designAxialVelocity`, `designSwirlDeg` | null (= operating) | the point the auto geometry is designed for. Set these to run the blade off-design |
| `vortexExponent` | -0.6 / -1 | work distribution dCtheta ~ r^n (-1 = free vortex) |
| `twistFactor` | 1 | 1 = ideal twist (the vortex design), 0 = untwisted, above 1 = over-twisted. The mismatch shows up as hub/tip incidence |
| `staggerOffsetHub`, `staggerOffsetTip` | 0 | deg, extra local twist |
| `chord`, `bladeCount` | 0.45, 22 / 0.045, 54 | m, count (these set the solidity) |
| `statorSolidity` | 1.4 / 1.3 | OGV / stator |
| `thicknessRatio` | 0.05 / 0.06 | t/c at mid. The hub is 1.5x and the tip 0.6x |
| `sweepDeg` | 0 | leading-edge sweep: the shock Mach number is Mrel cos(sweep), with a small penalty of about sin^2 |
| `tipClearance` | 0.0015 / 0.0004 | m |
| `material` | 'titanium-hollow' / 'titanium' | see `CONSTANTS.blade.materials` |

**Output.**

`sections[3]` (also `hub`, `mid`, `tip`, at 10/50/90% span) holds the following for each section:

- Speeds: `U, Cx, C1, W1, C2, W2, C3`
- Angles: `alpha1, beta1, beta2, alpha2, alpha3`
- Blade geometry: `metalIn, metalOut, stagger, camber, solidity`
- Flow turning: `incidence, deviation` (Carter), `deflection`
- Loading: `DF` (Lieblein), `deHaller, DFstator, reaction, psi, phi`
- Mach numbers: `M1, Mrel, Mnormal`
- Work and losses: `dh`, `eta`, `PR`, `loss { profile, secondary, incidence, shockPtRatio }`
- Limits: `incidenceRange [neg, pos]`, `chokeMargin` (below 0 means choked)
- Reference: `idealStagger, idealCamber`

`stage` holds the stage-level numbers:

- Speeds and coefficients: `U, Utip, Cx, phi, psi, reaction`
- Work and pressure: `dh, dT, Tt_out, PR`, `eta` (isentropic, after clearance and sweep penalties), `etaPoly`
- Fan split: `PRbypass, PRcore, etaPolyBypass, etaPolyCore`
- Stall and choke indicators:
  - `MrelTip` (at the true tip), `maxDF, minDeHaller`
  - **`stallMargin` (%)** and **`stallRisk` (0-1)**, `stallLimiter` (`'DF' | 'deHaller' | 'incidence'`), `headroom`
  - `chokeMargin`
- Mechanical: `stress { sigma, allow, ratio, AN2, AN2_in2rpm2 }`

`flags` is `{ stall, choke, inletChoke, overstress, supersonicTip, unloaded }`.

`geometry` is `{ stagger, camber, twistFactor, sections[...] }`. Use it to initialise the sliders and to draw blade sections.

**Validity.** phi about 0.35-0.9 (fan to 1.2), mid psi about 0.2-0.55, DF about 0.2-0.65, MrelTip up to about 1.7, solidity 0.5-3.5, sweep 0-35 deg, incidence -12 to +10 deg, gap/span up to 3-4%.

**Stall margin, in words.** It is 100 x 0.8 x the smallest normalised headroom among:

- DF against about 0.6
- de Haller against about 0.6 (the stall value; 0.72 is reported as a design guideline)
- positive incidence against the stalling incidence

The stalling incidence narrows from about +7 deg to about +3.5 deg as Mrel goes from 0.7 to 1.3. The result then loses about 3 points per 1% gap/span. It is an indicator, about +/-5 points, not a map.

### Turbine stage (`kind: 'turbine'`): design mode

The learner picks the loading and the triangles follow. The loss model is Soderberg, scaled to Smith's chart, with Zweifel and aspect-ratio corrections and a clearance penalty.

| Input | Default | Meaning |
|---|---|---|
| `rpm`, `hubR`, `tipR` | 10500, 0.37, 0.45 | |
| `loading` (psi = dh/U^2) or `dh` (J/kg) | 1.5 | `dh` wins if given |
| `flowCoefficient`, `reaction` | 0.60, 0.5 | at mid-span |
| `inletSwirlDeg` | null (= repeating stage) | |
| `Tt`, `Pt`, `far` | 1750, 3.8e6, 0.025 | |
| `chord`, `vaneChord` | 0.040, 0.050 | m |
| `bladeCount`, `vaneCount` | null | null means chosen to put mid-span Zweifel at about 0.8 |
| `tipClearance`, `material` | 0.0004, 'nickel-sx' | |

**Output.** Each section holds:

- Angles: `alpha1..3, beta2, beta3`
- Coefficients: `psi, phi, reaction`
- Turning: `deflectionVane, deflectionRotor`, `deviation`
- Loading: `zweifelVane, zweifelRotor`, `zetaVane, zetaRotor`, solidities
- Mach numbers: `Mvane` (NGV exit), `Mrel`
- `eta`

`stage` holds `psi, phi, reaction, dh, dT, PR, eta` (total-to-total), `etaPoly`, `MvaneExit`, `zweifel*`, `stress`, plus `stallRisk: 0` and `stallMargin: null`.

`flags` is `{ choke (NGV), overstress, overloaded (psi > 2.8), ... }`. `notes` holds non-warning remarks, for example that a choked NGV is normal.

**Validity.** phi 0.3-1.2, psi 0.8-3, reaction 0-0.7, Zweifel 0.5-1.3.

### `centrifugalStage(design)`

Inputs: `{ rpm, tipR, bladeCount, backsweepDeg, flowCoefficient, Tt, Pt, material, etaPoly? }`.

Output: `stage { U, slip (Stanitz), dh, dT, PR, etaPoly (about 0.84), Mtip, stress, stallMargin, stallRisk }`.

### `compressorMap({ stage, nStages, speed=1, centrifugalLast? })`

`stage` is a `bladeRow` design (or result) for a repeating stage. Every stage does the same work, so its PR falls as the air warms. Stage count and loading therefore set the overall pressure ratio.

| Output | Meaning |
|---|---|
| `PR, etaPoly, etaIs, Tt_out, Pt_out` | overall numbers |
| `stages[] { Tin, PR, dT }` | stage by stage |
| `surgeMarginDesign` | % |
| `map.speedLines[] { N, points[] { flow, PR, eta }, surge, choke }` | flow is relative to design. Speeds are 0.7, 0.8, 0.9, 1.0 and 1.05 |
| `map.surgeLine[]` | |
| `map.workingLine[] { N, flow, PR, eta, surgeMargin }` | |
| `map.operatingPoint`, `map.design` | |

The map is a **generic illustrative shape** anchored on the computed design point and stall margin; `model` says so. Long machines lose part-speed surge margin, and a warning suggests VSVs or bleed.

---

## 3. Intakes: `inlet(design, flight)` [Mattingly, MIL-E-5008B]

| Input | Default | Meaning |
|---|---|---|
| `type` | 'pitot' | or 'ramp' |
| `contractionRatio` | 1.25 | highlight / throat area (lip thickness) |
| `diffuserAreaRatio` | 1.15 | |
| `throatMach` | 0.6 | used unless `massFlow` + `throatArea` are given |
| `captureArea`, `throatArea`, `massFlow` | null | m2, m2, kg/s |
| `ramps` | [8, 8] | deg, the added turning of each ramp (1 or 2 ramps) |
| `designMach` | flight M | shock-on-lip Mach |

Output:

- Recovery: `recovery` (= `pressureRecovery`), `piSubsonic, piShocks`, `milSpec`, `vsMilSpec`
- Shocks: `shocks[] { kind, theta, beta, Mbefore, Mafter, ptRatio, detached }`
- Throat and losses: `throatMach, throatChoked, lipLoss, diffuserLoss, ductLoss`
- Flow capture: `massFlowRatio, massFlowRatioMax, spillage, captureStreamArea`
- `Tt, Pt_out`

Validity: M0 0-3.5 for ramps and 0-2 for pitot, contraction ratio 1.05-1.6. There is no bleed and no shock/boundary-layer interaction.

---

## 4. Nozzles: `nozzle(design, NPR, ambient={ p: 101325, T: 288.15 })` [Anderson ch. 5, Mattingly]

| Input | Default | Meaning |
|---|---|---|
| `type` | 'convergent' | or 'cd' |
| `AeAt` | 1.5 | cd only |
| `throatArea` | 0.25 | m2 |
| `inletAreaRatio` | 2.0 | |
| `convergentHalfAngleDeg`, `divergentHalfAngleDeg` | 20, 10 | |
| `Tt` | 800 | K |
| `gamma` | 1.4 | used unless `far` is given (then real-gas gamma) |
| `chevrons` | `{ count: 0, penetrationDeg: 0 }` | |
| `points` | 60 | |

The output starts with the flow regime.

- `regime` is one of `'unchoked' | 'shock-in-divergent' | 'overexpanded' | 'ideal' | 'underexpanded'`. `regimeText` is a plain-English sentence.
- `NPRunchoke`, `NPRshockAtExit` and `designNPR` are the three regime boundaries. `criticalNPR` is about 1.89.

Exit state and thrust:

- `Me, pe, pe_pa, Te, Ve, ptExit_pt, mdot`
- `Fg, Fg_ideal, Videal`, **`Cfg`** (gross thrust / ideal fully expanded thrust), `Cv, divergenceFactor`

Shocks, separation and plume:

- `shock { M1, M2, ptRatio, areaRatio }` when a shock stands inside
- `separation { areaRatio, M }` (Summerfield, p < about 0.4 pa)
- `shockCells { Mj, Dj, spacing }`, with spacing = 1.31 Dj sqrt(Mj^2 - 1)
- `chevrons { thrustPenalty, noiseBenefit_dB }`, typical scaled values of about 0.25% and 2-3 dB, marked approximate

For plotting:

- `distribution[]`: 60 points of `{ x (m), A_At, r, M, p_pt, T_Tt, p_pa, separated }`
- `geometry { length, convergentLength, divergentLength, throatRadius, exitRadius }`

Validity: NPR 1-40, Ae/At 1-4, divergent half-angle up to 20 deg.

---

## 5. Combustor: `combustor(design, state?)` [Lefebvre & Ballal]

`state` takes `{ T3, P3, W3, T4 | far }` and is merged over `design`. You can also put them in `design`.

| Input | Default | Meaning |
|---|---|---|
| `type` | 'annular' | or 'can-annular', 'can' |
| `concept` | 'conventional' | or 'rql', 'lean-premix' |
| `T3, P3, W3` | 900 K, 4.0e6 Pa, 85 kg/s | W3 = air through the liner |
| `T4` or `far` | 1873 K | |
| `linerDpP`, `diffuserDpP` | 0.03, 0.015 | |
| `pressureLossFactor` | by type, about 20 / 28 / 37 | dPL/q_ref |
| `meanDiameter` (annular), `nCans` (cans) | 0.75 m, 10 | |
| `linerLD` | 3.0 | |
| `phiPZ` | by concept: 1.0 / 1.8 / 0.6 | |
| `cooling` | 'film' | or 'effusion' |
| `tbc` | true | |
| `coolingFraction` | null | null means "tell me what is needed" |

Output:

| Field | Meaning |
|---|---|
| `etaB` | Lefebvre theta. About 99.9% at take-off, falling at low P3 |
| `dPoP`, `piBurner` | |
| `far, T4, phiOverall, theta` | |
| `residenceTime` | s, about 2-5 ms |
| `patternFactor` | Lefebvre L/D x dPL/q |
| `EINOx` | g/kg. P3-T3 form with concept factors (RQL about 0.55, lean premix about 0.3, rising with flame temperature); about +/-30% |
| `NOx_gps` | |
| `phiLBO, lboMargin` | |
| `Tprimary, linerWallT, coolingAirFraction, coolingAirNeeded` | |
| `geometry { Aref, Dref, linerLength, linerVolume, Vref, ... }` | |

Validity: P3 0.05-6 MPa, T3 300-1,000 K, liner dP/P 1.5-6%, L/D 1.5-5, phiPZ 0.4-2.2.

---

## 6. Whole engine

### Architecture object (`P.ARCH_DEFAULTS`, presets in `P.PRESETS`)

```js
{
  spools: 1 | 2 | 3, gearedFan: false, gearRatio: 3.0, bypassRatio: 9, mixedExhaust: false,
  W2: 1060 | 'auto',   // kg/s at sea-level-static take-off; 'auto' sizes it from the fan face at faceMach (0.6)
  T4: 1873.15,         // K, take-off rating (also the maximum)
  stages: { fan, booster, hpc, hpt, lpt, ipt },   // booster = IP compressor when spools = 3
  lastStageCentrifugal: false, centrifugal: { tipR, backsweepDeg, ... },
  N2: 10500, ipRpm: null,                          // rpm at take-off
  fan: {bladeRow design}, boosterStage: {...}, hpcStage: {...}, hpt: {...}, lpt: {...}, ipt: {...},
  hptMeanR, lptMeanR, iptMeanR,                    // m
  inlet: {inlet design}, combustor: {combustor design},
  nozzle: { core: {nozzle design}, bypass: {...}, mixed: {...} },
  coolingTech: 1.0,    // scales the cooling-air fraction (lower = better cooling technology)
  cycle: {}            // expert: raw overrides passed to the cycle core
}
```

**Flight conditions.** `W2`, the rpms and `T4` are take-off design values. At any other flight condition the engine runs at the **same corrected point**:

- rpm scales as sqrt(theta)
- W2 scales as delta / sqrt(theta)
- T4 scales as theta

These are capped at 100% physical speed and the take-off T4. Above that "theta break" (for example at Mach 2) the corrected speed falls and a warning says so. `flight.T4` and `flight.Nc` override the automatic values.

### `buildCards(arch, flight)` gives component cards (plain JSON)

| Card | Fields |
|---|---|
| `inlet` | `{ pressureRecovery, massFlowRatio, spillage }` |
| `fan` | `{ stages, rpm, PR, PRcore, etaPoly, etaPolyCore, stallMargin, stallRisk, MrelTip, Utip, flags }` |
| `booster` (or IP compressor) | `{ stages, rpm, PR, etaPoly, stallMargin, surgeMarginMin }` |
| `hpc` | `{ stages, PR, etaPoly, stallMargin, stallRisk, surgeMarginMin, centrifugalLastStage, stagePR[] }` |
| `combustor` | `{ etaB, dPoP, patternFactor, EINOx, lboMargin, residenceTime, linerWallT, coolingAirFraction }` |
| `hpt` / `ipt` / `lpt` | `{ stages, rpm, psi, phi, reaction, etaStage, etaPoly, etaPolyUsed (HPT includes the cooling penalty), dhPerStage, stressRatio, flags }` |
| `nozzle` | `{ mixed, core: { type, Ae_At, Cfg, Cv, NPR, regime }, bypass }` |
| `cycle` | `{ W2, T4, BPR, Nc, theta, coolFrac, etaMechLP, ... }` |
| `warnings` | `[...]` |

Each card also carries its own `warnings`.

**Cards are editable.** A UI can override any number before evaluation, for example `cards.fan.etaPoly -= 0.03`.

### `engineFromCards(cards, flight, core = window.JetPhysics | require('./cycle-fallback.js'))`

This is the adapter, the **only** place that knows the core's parameter names (see `cardsToCycleParams`). To swap in another whole-engine core, pass any object with `design(params, cond)` that returns `{ ok, st, perf, cyc }` in the cycle-fallback shape. Only `cardsToCycleParams` and this function need to change.

The output has these fields:

- Feasibility: `feasible`, `why` (plain English when infeasible)
- Thrust:
  - `thrust_N`: net, with each nozzle's Cfg applied to the ideal gross thrust
  - `thrustCycle_N, Fg, Fg_ideal, ramDrag_N`
- Fuel: `fuelFlow_kgps`, `TSFC` (kg/N/s), `TSFC_gPerkNs`, `TSFC_lbPerLbfh`
- Cycle numbers: `specificThrust`, `BPR, FPR, OPR, W2`
- Temperatures and pressure: `T2, T3, P3, T4, T41, T45, EGT`
- Efficiencies: `etaThermal, etaPropulsive, etaOverall`
- Per nozzle: `nozzles[] { stream, NPR, Cfg, regime, regimeText, designNPR, shockCells }`
- Detail and timing: `stations { '0','2','13','18','21','24','25','3','4','41','44','45','5','8': { T, P, W, far } }`, `params` (what the core was given), `cards`, `warnings`, `evalMs`, `model`

Unworkable cards stop before the core runs, with a specific `why`. Examples are a windmilling compressor, a choked fan face, or a turbine that cannot deliver the work in N stages.

### `engine(arch, flight, core)`

This runs cards, then the cycle, then refines the turbine loading and the combustor inlet state from the cycle's own works and stations, then runs the cycle again. Use it for "evaluate this design"; it takes about 1 ms warm.

**Validity:**

- T4 900-2,100 K, OPR 2-70, BPR 0-20, M0 0-2.5.
- Each evaluation is a **design-point** calculation: the cards are fixed numbers, not maps.
- No afterburner and no installation drag.
- Three-spool and single-spool are mapped onto the two-spool cycle. IP is lumped with LP; a single spool pools all the turbine stages.

---

## 7. Presets: `P.PRESETS`, `P.preset(id)` (returns a deep copy)

These are generic engines, not brand recreations. Take-off numbers below are from the self-test run.

| id | Roughly like | Take-off |
|---|---|---|
| `high-bypass-airliner` | GEnx / Trent 1000 class, BPR 9 | about 313 kN, TSFC about 8.5 g/kN/s, OPR about 38 |
| `three-spool-airliner` | Trent-class layout | about 315 kN |
| `geared-airliner` | 2010s geared turbofan, BPR 12, gear ratio 3, LPT with 3 stages | about 155 kN, OPR about 40 |
| `low-bypass-fighter` | F100 / EJ200 class, dry, mixed exhaust, CD nozzle, ramp intake | about 83 kN |
| `business-jet` | about 40 kN, axial + centrifugal HPC, mixed exhaust | about 40 kN |
| `early-turbojet` | 1950s axial single-spool, uncooled | about 29 kN, TSFC about 1.0 lb/lbf/h |

---

## Known limitations (say these in the UI)

- **Meanline blades.**
  - Three sections with constant axial velocity; there is no radial-equilibrium solve and no blockage.
  - The loss correlations are textbook fits, good for trends and to about +/-2 efficiency points near their fitted range.
- **Stall margin and maps.** The stall margin is an indicator, not a computed stall line. Compressor maps are generic shapes anchored on the computed design point.
- **Turbines.** Turbines are design-mode: the learner sets psi, phi and reaction rather than blade metal angles. Cooling losses are a single penalty that scales with T4.
- **Engine.** Every engine evaluation is a design-point (what-if) calculation at the same corrected operating point. It is not an off-design match of frozen hardware, which `JetPhysics.offDesign` does.
- **Mixed exhaust.** Mixing is ideal. A warning fires when the core/bypass total-pressure ratio is far from 1, but the fan is not rematched automatically.
- **Approximate numbers.** NOx (about +/-30%), chevrons (about 0.25% thrust and 2-3 dB) and pattern factor are typical-value correlations.
