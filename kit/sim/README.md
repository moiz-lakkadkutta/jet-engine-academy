# kit/sim: the simulator standard and the engine deck

Every simulator meets one contract (Phase 2 plan, step 6): a variable registry, every input editable, every station and output inspectable, SI and Imperial, save, load and share as JSON, a searchable all-variables panel, an assumptions and validation view, and nothing loaded from sibling files at run time. The learner's engine travels between pages as an **engine deck** (`docs/designs/engine-deck.md` §2). The messages and states a learner sees are set in `kit/DESIGN.md` §8.

## Files

| File | Global | What |
|---|---|---|
| `units.js` | `JetUnits` | the one SI / Imperial table, keyed by `dim` (from the Workbench's `UN` table). TSFC shows as g/(kN·s) and lb/(lbf·h) |
| `safejson.js` | `JetSafeJSON` | outside JSON read as data only: 8 KB cap before parsing, null-prototype copies, `__proto__` / `constructor` / `prototype` refused by name |
| `registry.js` | `JetSimRegistry` | the model registry (the core registers as `core`) and the deck's fields: core path, unit, precision and range. **Ranges live only here.** |
| `deck-migrate.js` | `JetDeckMigrate` | one function per deck version step |
| `match.js` | `JetMatch` | "Match the real engine": the four ICAO fuel-flow points against GEnx-1B67/P2, the score, the accepted gap (Workbench Engine Lab, `#act=2`) |
| `deck.js` | `JetDeck` | encode, decode, check, load and store the deck; the standard ESN 011 deck from JetRef |
| `return.js` | `JetReturn` | the deck return contract: validates `return=` (a unit page's URL) for the course bar's "Back to unit" link |
| `panel.js`, `panel.css` | `JetSimPanel` | the all-variables panel with search, the units switch, save / load / share JSON, the results states |
| `assumptions.js` | `JetAssumptions` | the assumptions and validation view, from the model's own statement (`Sim.ACCURACY`, `Sim.validate()`) |
| `adapters/workshop.js` | `JetWorkshopAdapter` | the Workshop (`simulator/sandbox`) as a model behind the same interface (owner decision d10a). A module only: the Workshop page is not rewired yet |
| `test/` | | node tests, run by `node tools/test.mjs` |

Load order on a page (all `data-inline`): `simulator/core/engine-sim.js`, `kit/reference/reference.js`, then `units.js`, `safejson.js`, `registry.js`, `deck-migrate.js`, `deck.js`, `panel.js`, `assumptions.js`. The Workshop adapter needs `simulator/sandbox/src/sandbox-physics.js` before it.

## Models

```js
JetSimRegistry.register({ id, version, label, extends: null | 'core',
  variables(ctx), outputs(ctx), stations(ctx), run(inputs), assumptions(), validation() });
JetSimRegistry.get('core')       // the simulator core, built from Sim.variables(), Sim.healthVariables(), Sim.outputs()
JetWorkshopAdapter.register(JetSimRegistry)   // the Workshop
```

Every variable and output entry carries `{ path | id, group, label, symbol, unit, dim, station, kind }` and, for numbers, `min`, `max` and `valid` (the range the model is valid over). The core supplies these fields itself (`simulator/core/API.md`, "Added for the simulator standard"). `run()` never throws: a point that does not solve comes back with `converged: false` and the solver's message, which the results panel shows above the last good result, greyed.

## Save, load and share (JSON)

`{ schema: 'jea.sim/1', model, modelVersion, spec, op, health, units }`. `JetSimPanel.parseSave(text, model)` rejects, naming the field: over 8 KB, not JSON, a prototype key, another schema, another model, a model version with a different major.minor, a non-number in a number field, an enum value outside its options. Out-of-range numbers are clamped and named; unknown fields are dropped and named. Nothing on the page resets when a load fails.

## The engine deck

```
{ v: 1, arch: 'turbofan2s', esn: '011', name: 'ESN 011',
  design: { ...36 fields, frozen in module 03 },
  rated:  { Fn_SLS_N },                          // the engine's own 100 %
  cal:    { dEffFan, dBleedHPT, dPburner, dFlowFan, dAreaBypass } }   // written only by "Lock calibration"
```

- **Link:** `#deck=<base64url of the canonical JSON>.<CRC-32 of the JSON bytes, 8 hex>`, beside progress as `#jp=…&deck=…` (`JetDeck.withDeck(hash, deck)` keeps the other parameters). At most 8 KB (8,192 characters), checked before decoding. The standard ESN 011 deck is 993 characters (999 with `#deck=`).
- **Canonical encoding:** keys in registry order, every number stored at its field's precision. So for an in-range deck `decode(encode(deck))` equals the deck exactly, `encode(decode(s)) === s`, and the decoded deck gives identical core results (tested).
- **Architecture:** only `turbofan2s` (two-spool separate-flow turbofan) in the pilot, which is the core's `turbofan` (`JetSimRegistry.ARCH`). Any other type: "This engine type opens in the Workbench." with a link to `simulator/workbench/index.html#deck=…` carrying the same deck, and the page loads the standard ESN 011.
- **Hosting:** GitHub Pages, one origin, so `#deck=` links and `localStorage` both work across pages.
- **Storage keys:** `jet-deck` (the current engine, stored encoded, the same string as the link) and `jet-deck-previous` (the engine it replaced, the "previous engine").
- **Load order** (`JetDeck.load({ hash, storage })`): the `#deck=` fragment, then the stored deck (`jet-deck`), then the standard ESN 011 deck. A deck taken from the fragment is stored as `jet-deck`, and the stored deck it replaces (if different) moves to `jet-deck-previous`. A rejected fragment loads the standard ESN 011 and changes nothing in storage. Storage that throws (private mode) is ignored.
- **Temporary deck** (the deck return contract, plan K2): a unit's Do opens a simulator with `#deck=<deck>&return=<unit URL, percent-encoded>`. Any `return=` (valid or not) makes the load temporary: the deck loads as above, but neither `jet-deck` nor `jet-deck-previous` is written, `load()` returns `temporary: true`, and `JetDeck.save(storage, deck, { hash: location.hash })` stores nothing. kit/course's `arrive()` does not take a `return=` link's deck either. `JetReturn.validate(ret, location.href)` (kit/sim/return.js) checks the return strictly: one percent-decode, then no `%`, backslash, whitespace or control character and no leading `//`; parsed with `new URL(ret, location.href)`; the same protocol and host as the page (compared one by one, since a file:// page's origin is `null`), http, https or file only, no user name; a pathname with no `.`, `..` or empty segment matching `^/(?:.*/)?modules/[0-9]{2}-[a-z0-9-]+/units/[a-z0-9-]+\.html$`; the query dropped; no hash (the unit opens at the top), `#review` or `#do`, and nothing else (a bare `#` is refused). A valid return puts "‹ Back to unit <id>" first in the course bar (kit/ui/coursebar.js; the page inlines `return.js` before `coursebar.js`). Anything else gives no Back link. When the learner finishes the Do, the page calls `JetCourseBar.complete()`, which records it in kit/course (`JetCourse.complete(unit, pageId)`, storage key `jet-course-done`) and fires `jet:complete` on window with `{ unit, from, at }`; the unit page reads `JetCourse.completed(unit)`. Tests: `kit/sim/test/deck.test.js` (hostile list, storage untouched).
- **Reading, case by case** (each message is one dismissible line at the top of the sheet, `kit/DESIGN.md` §8):

| Case | Result |
|---|---|
| over 8 KB, not `<base64url>.<crc>`, not base64url, bad checksum, not UTF-8 or JSON, a `__proto__` / `constructor` / `prototype` key, not a deck | "This engine link is damaged. Showing the standard ESN 011." |
| `v` newer than 1 | "This engine was made with a newer version of the course. Showing the standard ESN 011." |
| `v` older (0: the draft without `cal`) | migrated, "This engine was made with an older version of the course. These fields got default values: cal.dEffFan, cal.dBleedHPT, cal.dPburner, cal.dFlowFan, cal.dAreaBypass." |
| `arch` not `turbofan2s` | "This engine type opens in the Workbench." with the link |
| a field out of range | clamped, "Design T4 (burner exit) was 2,400 K; set to 2,000 K, the nearest allowed value." (one per field) |
| an unknown field, a non-finite number or a wrong type | dropped, "design.warpDrive was not recognised and was left out." |
| a field missing from a v1 deck (added in the kit, not in DESIGN.md §8) | its default, "This engine was missing some fields. These fields got default values: …". A missing `rated` is computed from the deck's own design on the core, not copied from ESN 011 |
| a bad `name` (over 60 characters, control characters or `<` `>`) or `esn` | dropped and defaulted, as an unknown field |

### Deck fields and core paths

Units are the core's SI units (`frac` is a fraction); `kW` is scaled to the core's W. Ranges are the core's validity ranges from `Sim.variables('turbofan')` (so T4 stops at 2,000 K, the gas model's limit), except OPR (the registry's, since it has no single core path) and the `cal` modifiers (narrower than the core's health ranges, on purpose). Every spec field the deck does not list is the core default for `turbofan` (`Sim.defaults('turbofan')`): polytropic efficiencies, fixed cooling, convergent nozzles, generic maps, the core's T45, T3, P3 and surge-margin limits.

| Deck field | Core path | Unit | Decimals | Range | Standard ESN 011 | Source of the ESN 011 value (JetRef) |
|---|---|---|---|---|---|---|
| `design.alt_m` | `design.alt_m` | m | 0 | 0 to 25,000 | 0 | esn011.takeoff (sea level) |
| `design.mach` | `design.mach` | – | 3 | 0 to 3 | 0 | esn011.takeoff (static) |
| `design.W_kgps` | `design.W_kgps` | kg/s | 1 | 0.2 to 2,500 | 1060 | esn011.takeoff.W2 |
| `design.BPR` | `BPR` | – | 3 | 0.05 to 20 | 9 | esn011.takeoff.BPR |
| `design.FPR` | `fan.PR` | – | 4 | 1.1 to 6 | 1.55 | esn011.takeoff.FPR |
| `design.fanRootPRfrac` | `fan.rootPRfrac` | frac | 4 | 0.5 to 1.2 | 0.6909 | (esn011.takeoff.FPRroot - 1) / (esn011.takeoff.FPR - 1) |
| `design.PRbooster` | `lpc.PR` | – | 4 | 1 to 8 | 1.7 | esn011.takeoff.PRboost |
| `design.OPR` | `hpc.PR` (derived, below) | – | 3 | 2 to 80 | 40 | esn011.takeoff.OPR |
| `design.T4_K` | `burner.T4_K` | K | 1 | 900 to 2,000 | 1873.2 | esn011.takeoff.T4 |
| `design.N1_rpm` | `fan.N_rpm` | rpm | 0 | 800 to 25,000 | 2600 | esn011.takeoff.N1 |
| `design.N2_rpm` | `hpc.N_rpm` | rpm | 0 | 2,000 to 70,000 | 10500 | esn011.takeoff.N2 |
| `design.effFan` | `fan.eff` | frac | 4 | 0.7 to 0.96 | 0.915 | esn011.design.eFan |
| `design.effLPC` | `lpc.eff` | frac | 4 | 0.7 to 0.95 | 0.9 | esn011.design.eBooster |
| `design.effHPC` | `hpc.eff` | frac | 4 | 0.7 to 0.95 | 0.895 | esn011.design.eHPC |
| `design.effHPT` | `hpt.eff` | frac | 4 | 0.7 to 0.96 | 0.87 | esn011.design.eHPT |
| `design.effLPT` | `lpt.eff` | frac | 4 | 0.7 to 0.96 | 0.91 | esn011.design.eLPT |
| `design.recInlet` | `inlet.recovery` | frac | 4 | 0.85 to 1 | 0.997 | esn011.design.piInlet |
| `design.dPfanCore` | `ducts.fanCore` | frac | 4 | 0 to 0.08 | 0 | none: the tree model has no duct between 21 and 24 (0) |
| `design.dPcompDuct` | `ducts.lpcHpc` | frac | 4 | 0 to 0.08 | 0.015 | 1 - esn011.design.piICD |
| `design.dPburner` | `burner.dPqP` | frac | 4 | 0 to 0.15 | 0.05 | 1 - esn011.design.piBurner |
| `design.etaBurner` | `burner.eta` | frac | 4 | 0.9 to 1 | 0.999 | esn011.design.etaBurner |
| `design.dPturbDuct` | `ducts.hptLpt` | frac | 4 | 0 to 0.08 | 0.005 | 1 - esn011.design.piITD |
| `design.dPjetpipe` | `ducts.jetpipe` | frac | 4 | 0 to 0.1 | 0.01 | 1 - esn011.design.piTailpipe |
| `design.dPbypass` | `ducts.bypass` | frac | 4 | 0 to 0.1 | 0.015 | 1 - esn011.design.piBypass |
| `design.bleedCool_NGV` | `cooling.ngv` | frac | 4 | 0 to 0.2 | 0.105 | esn011.design.coolNGV |
| `design.bleedCool_HPT` | `cooling.rotor` | frac | 4 | 0 to 0.15 | 0.095 | esn011.design.coolRotor |
| `design.bleedCool_LPT` | `cooling.lpt` | frac | 4 | 0 to 0.08 | 0 | none: the tree model counts LPT cooling in coolRotor (0) |
| `design.bleedCabin` | `bleed.customer` | frac | 4 | 0 to 0.15 | 0 | esn011.design.bleedCabin |
| `design.offtake_kW` | `offtake.HP_W` (× 1000) | kW | 1 | 0 to 2,000 | 0 | esn011.design.powerOfftake / 1000 |
| `design.mechHP` | `hpt.mechEff` | frac | 4 | 0.9 to 1 | 0.995 | esn011.design.etaMechHP |
| `design.mechLP` | `lpt.mechEff` | frac | 4 | 0.9 to 1 | 0.995 | esn011.design.etaMechLP |
| `design.CvCore` | `nozzle.Cv` | frac | 4 | 0.9 to 1 | 0.995 | esn011.design.cvCore |
| `design.CvBypass` | `bypassNozzle.Cv` | frac | 4 | 0.9 to 1 | 0.995 | esn011.design.cvBypass |
| `design.limT4_K` | `limits.T4_K` | K | 1 | 900 to 2,600 | 1873.2 | esn011.takeoff.T4 |
| `design.limN1` | `limits.N1` | frac | 4 | 0.9 to 1.25 | 1.0852 | genx_1b67_p2.limit.N1max / genx_1b67_p2.limit.N1_100 |
| `design.limN2` | `limits.N2` | frac | 4 | 0.9 to 1.25 | 1.175 | genx_1b67_p2.limit.N2max / genx_1b67_p2.limit.N2_100 |
| `design.limT45_K` | `limits.T45_K` | K | 0 | 600 to 1,700 | 1269 | the core's own T45 at the design take-off point, rounded up (ESN 011's real red line is set in Testing) |
| `rated.Fn_SLS_N` | output `Fn_N` at the SLS rating | N | 0 | 1,000 to 2,000,000 | 307047 | core SLS rating of the frozen design (no cal) |
| `cal.dEffFan` | health `fan.dEff` | frac | 4 | -0.03 to 0.03 | 0 | calibration (0 until locked) |
| `cal.dBleedHPT` | health `cooling.extra` | frac | 4 | 0 to 0.03 | 0 | calibration (0 until locked) |
| `cal.dPburner` | health `burner.dPqP` | frac | 4 | -0.02 to 0.03 | 0 | calibration (0 until locked) |
| `cal.dFlowFan` | health `fan.dFlow` | frac | 4 | -0.05 to 0.05 | 0 | calibration (0 until locked) |
| `cal.dAreaBypass` | health `bypassNozzle.dArea` | frac | 4 | -0.1 to 0.1 | 0 | calibration (0 until locked) |

- **OPR** is derived: `hpc.PR = OPR / ((1 + fanRootPRfrac × (FPR − 1)) × PRbooster × (1 − dPfanCore) × (1 − dPcompDuct))`. The core's design point reproduces the deck's OPR exactly (tested).
- **cal feeds core health** (`op.health`, through `JetSimRegistry.deckHealth(deck)`): `dEffFan` → `health.fan.dEff` (fan efficiency delta), `dBleedHPT` → `health.cooling.extra` (extra HPC-exit air that bypasses the burner and the HPT rotor), `dPburner` → `health.burner.dPqP` (added to the burner dP/P). The design block is never changed by calibration, and `rated` is fixed at freeze time from the uncalibrated design. `health.cooling.extra` cannot be negative in the core, so `dBleedHPT` only adds bleed (range 0 to 0.03).
- **The standard ESN 011 deck** is built from JetRef: the design point is ESN 011's cruise (35,000 ft, Mach 0.80, `esn011.cruise.*`, from the tree model's `CONDS.cruise`); the hardware constants are `esn011.design.*` (the tree model's `BASE`); the limits are take-off over cruise. On the core it gives 40.31 kN and 15.30 g/(kN·s) at cruise (tree model: 40.05 kN, 15.36 g/(kN·s)), and its SLS rating is **257,417 N, limited by core speed (N2)**, against the tree model's 306.6 kN take-off at Tt4 1,873 K. The gap is the core's generic maps: at sea level the HP spool reaches its N2 limit (take-off N2 / cruise N2 = 1.1224) before Tt4 reaches its limit.
- **Rated thrust:** `JetDeck.rate(deck)` is the core's SLS rating (maximum thrust within all limits: `{ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'rating' } }`) of the frozen design, no `cal`. A page that freezes a deck loads the core to compute it.
- **Versions:** `deck-migrate.js` holds one tested function per step. Adding a field means a new version, a new step that defaults it, and a test.

## Tests (`node tools/test.mjs`)

- `test/sim.test.js`: units, safe JSON, the model registry, the deck-field map (every field maps to a core path; ranges equal the core's; no range typed in deck.js), panel search, clamp and every load rejection, the assumptions view model.
- `test/deck.test.js`: the standard deck against JetRef and the core, the exact round trip (fields and core results, 50 random decks), and every hardening case above.
- `test/workshop.test.js`: the Workshop adapter on all 19 templates.
- `test/consumers.test.js`: the Workbench and the Lab have no self-test and need a DOM; this checks that every core member, preset and engine method they use exists in the bundle.

The DOM parts of `panel.js` and `assumptions.js` are not in `tools/test.mjs` (no DOM in node). They were checked once in headless Chromium (Playwright from `tools/qa`) on a scratch page: clamp flag, units switch committing the edited field first, "No variable matches" with its clear button, the greyed last good result with the solver message, the inline load error naming `modelVersion`, the read-only selected share field when the clipboard refuses, and a `#deck=` link stored as `jet-deck` and read back.
