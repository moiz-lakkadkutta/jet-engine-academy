# Glossary, notation and reference numbers

One set of words, symbols, stations and units for every page. It settles the nine findings of the continuity audit (`kit/reference/CONTINUITY-AUDIT-WIP.md`; evidence in `qa-work/reports/reference.md`). The numbers live in `kit/reference/reference-engine.json` and reach pages through `JetRef` (`kit/reference/reference.js`). `node tools/continuity.mjs` checks pages against this file.

## The reference engine: ESN 011

ESN 011 is the knowledge tree's engine (owner gate g5a): a two-spool, separate-flow, high-bypass turbofan of about 307 kN, GEnx-class. Its take-off and cruise tables are computed by `knowledge-tree/src/physics-model.js` (owner gate g3a). Read them from JetRef; never type them into a page.

| | Take-off (sea level, static, ISA) | Cruise (35,000 ft, Mach 0.80, ISA) | JetRef key |
|---|---|---|---|
| Net thrust | 306.6 kN | 40.05 kN | `esn011.<cond>.Fn` |
| TSFC | 8.401 g/(kN·s) [0.297 lb/(lbf·h)] | 15.36 g/(kN·s) [0.542 lb/(lbf·h)] | `TSFC`, `TSFC_lbh` |
| BPR | 9.000 | 10.48 | `BPR` |
| FPR (bypass) | 1.550 | 1.439 | `FPR` |
| OPR (Pt3/Pt2) | 40.00 | 32.16 | `OPR` |
| Tt4 | 1,873.2 K (1,600 °C) | 1,500 K (1,227 °C) | `T4` |
| N1 / N2 | 2,600 / 10,500 rpm | 2,185 / 9,355 rpm | `N1`, `N2` |

BPR 9, FPR 1.55, OPR 40 and 2,600 / 10,500 rpm are **take-off** values. Cruise has its own column. "Cruise" in the model is the lever at its Cruise detent (Tt4 = 1,500 K), not a thrust-matched cruise.

### ESN 011's hardware: masses, inertia, blades {#esn011-conventions}
Module 00 needs a few hardware numbers the tree model does not compute. Two have public sources for the GEnx-1B, the same class and fan size as ESN 011 (kind `cited`). Three have none, so they are conventions defined here (kind `convention`); each JetRef entry carries a `note` with its derivation.

| Key | Value | Kind | How |
|---|---|---|---|
| `esn011.design.mass` | 6,147.1 kg | cited | GEnx-1B dry weight, EASA TCDS IM.E.102 Issue 12, p. 8 |
| `esn011.design.fanBlades` | 18 | cited | GE Aerospace GEnx page: "from 22 to 18 fan blades" |
| `esn011.design.fanBladeMass` | 12 kg | convention | a carbon-fibre blade of ESN 011's size, about 10 kg, plus a titanium leading-edge guard |
| `esn011.design.fanBladeRcg` | 0.92 m | convention | mid-span, (r_hub + r_tip) / 2 = 0.917 m, rounded |
| `esn011.design.J_LP` | 300 kg·m² | convention | 18 blades about 199 kg·m², plus disc, spinner, booster, LP turbine and shaft |

The fan hub radius is not stored: it is `esn011.design.fanHubTip` × the tip radius (0.30 × 1.41 = 0.423 m).

Named comparators, each with cited sources in JetRef:

- **GEnx-1B67/P2**: the same class as ESN 011 (EASA TCDS IM.E.102; ICAO emissions databank UID 07P27GE233). Its EGT red line is the comparable type-certificate limit.
- **CFM56-7B**: the narrowbody comparator (EASA TCDS E.004).

A page that shows a different engine names it ("a CFM56-7B", "a turbojet") and says why.

## Notation

### Totals and statics {#totals}
- **Tt, Pt** are total (stagnation) temperature and pressure; **Ts, Ps** (or plain T, P with "static") are static. Station number follows as a subscript: Tt4, Pt3.
- **T0, P0 are free-stream static** (station 0, ambient). Never use T0 for a stagnation value.
- *Bridge note for textbook notation* (modules 02 and 05): many textbooks write stagnation values as T0 with a station digit (T03, T04, p02). In this course that is Tt3, Tt4, Pt2. A page that teaches from such a textbook says so once, in one line, and then uses Tt.

### Spool speeds {#spools}
- On screen: **N1** (low-pressure spool: fan, booster, LP turbine) and **N2** (high-pressure spool). rpm, or % of the 100 % reference speed.
- **NL / NH** are aliases of N1 / N2 (used in some manuals and in the simulator core's API). They appear in this glossary only, never on screen.

### Stations (SAE ARP 755) {#stations}
| Station | Where |
|---|---|
| 0 | free stream (static) |
| 2 | fan face |
| 13 | fan exit, bypass side |
| 21 | fan root exit, core side; 24 booster exit; 25 HP compressor face |
| 3 | HP compressor exit |
| 4 | combustor exit |
| 41 | HP turbine rotor inlet, after vane cooling air has mixed in |
| 44 / 45 | HP turbine exit / LP turbine inlet |
| 5 | LP turbine exit |
| 8 / 18 | core / bypass nozzle **throat** |
| 9 / 19 | core / bypass nozzle **exit** |

- **8/18 throat, 9/19 exit.** For a convergent nozzle they coincide (8 = 9, 18 = 19); say "8 throat (= 9 exit for a convergent nozzle)".
- **Stage stations are local.** In a single compressor or turbine stage, 1, 2, 3 mean rotor inlet, rotor exit (stator inlet), stator exit. They are not engine stations 2 and 3. A page that uses them says "stage stations" once, next to the first use.

### EGT {#egt}
- EGT (exhaust gas temperature) is measured **in or after the LP turbine**; the station depends on the engine: 45 (LP turbine inlet), 49 or 49.5 (between LP turbine stages; CFM56-7B: T49.5, GEnx-1B: T49), or 5 (LP turbine exit).
- **ESN 011 uses Tt45** (the tree model's `perf.egt`). A page uses one station for EGT and names it.
- A red line from a type certificate belongs to that engine and its station. Comparing it with ESN 011's Tt45 needs a note.

### TSFC {#tsfc}
- Display unit: **g/(kN·s)**, optionally followed by **[x lb/(lbf·h)]** in brackets. mg/(N·s) is the same number; prefer g/(kN·s) on screen.
- lb/(lbf·h) = g/(kN·s) × 0.035304 (× 3600 × 9.80665 / 10⁶).
- Spell it exactly `g/(kN·s)`: not g/kN/s, g/kN·s or g/(kN s).

### Fuel heating value {#lhv}
- **LHV 43.1 MJ/kg** for Jet A-1 (`JetGas.LHV`, `const.LHV`). Use another value only where the page says why (for example a NASA validation case at 44.665 MJ/kg, an HHV, or another fuel: SAF, hydrogen, methane, ammonia).

### Turbine temperatures {#t4}
- One statement for the course: **take-off Tt4 ≈ 1,870 K (1,600 °C), Tt41 ≈ 1,770 K, cruise Tt4 ≈ 1,500 K; the newest engines reach about 1,900–2,000 K.**
- Always say K or °C. "1,600" without a unit is ambiguous: 1,600 °C is 1,873 K.
- A different value is fine for a named engine ("a CFM56-7B-class engine, about 1,560 K") or a named case (a flame, a melting point).

### Constants {#constants}
From `kit/physics/gas.js` (JetGas), as JetRef `const.*`:

| Key | Value | What |
|---|---|---|
| `const.R` | 287.05 J/(kg·K) | gas constant of air |
| `const.cp_cold`, `const.gamma_cold` | 1004.5 J/(kg·K), 1.4 | textbook cold-section gas |
| `const.cp_hot`, `const.gamma_hot` | 1148 J/(kg·K), 1.333 | textbook hot-section gas |
| `const.LHV` | 43.1 MJ/kg | Jet A-1 lower heating value |
| `const.rho_fuel` | 800 kg/m³ | Jet A-1 density |

## Terminology {#terms}
- **Combustor** in prose, not "burner" (code names may keep `burner`).
- **NGV**: nozzle guide vane, the stator row in front of a turbine rotor.
- **HPT / LPT**: high-pressure / low-pressure turbine; **HPC**: high-pressure compressor; **LPC** or booster.
- **Take-off**, **top of climb**, **cruise**: name the condition with every performance number.

## Lesson unit ids and modules {#unit-modules}
A lesson unit's id is its act letter and number (`m1`, `t1`, `f12`). The letter names the module folder its unit lives in, `modules/<folder>/lessons/<id>/`. `tools/new-unit.mjs` reads this table; `--module` overrides it.

| Prefix | Act (narrated-lessons §9) | Module folder |
|---|---|---|
| `f` | Act I · Foundations | `00-foundations` |
| `a` | Act I · Architectures & history | `01-architectures-and-history` |
| `t` | Act II · Thermofluids | `02-thermofluids` |
| `c` | Act II · Cycle & performance | `03-cycle-and-performance` |
| `i` | Act III · Inlets, nozzles & acoustics | `04-inlets-nozzles-acoustics` |
| `m` | Act III · Turbomachinery | `05-turbomachinery` |
| `b` | Act III · Combustion | `06-combustion-fuels-emissions` |
| `h` | Act IV · Heat transfer & cooling | `07-heat-transfer-and-cooling` |
| `x` | Act IV · Materials | `08-materials-and-manufacturing` |
| `s` | Act IV · Structures & rotordynamics | `09-structures-and-rotordynamics` |
| `k` | Act V · Controls | `10-controls-sensors-systems` |
| `o` | Act VI · Testing, certification & MRO | `11-testing-certification-mro` |
| `n` | Act VII · Future propulsion | `12-future-propulsion` |

## Provenance kinds {#provenance}
- `model`: computed by the named file and function (`ref` says which field).
- `cited`: from the named document (`doc`) and page or row (`ref`). A value still waiting for a document is `null` with a ref starting `PENDING:`.
- `convention`: defined here.
