# Life Lab: will this turbine blade survive?

An interactive engine life and thermal simulator. You design a high-pressure turbine (HPT) stage (blade alloy, bond coat, thermal barrier coat, cooling scheme and air, blade and disc shape, rotor supports), choose how the engine is flown (mission, outside air, take-off derate, dusty or salty air, wash interval), then fly 25 years of flights in about 16 seconds. You watch the blade heat up, its coat spall, its tip oxidise, the EGT margin wear away and the shop visits come, and you see what it all costs per flight hour.

Open `index.html` in a browser. It works offline apart from three.js (pinned, jsDelivr) and the fonts. If `../core/engine-sim.js` (the course's engine simulator core) is beside it, every powered flight phase is solved by that thermodynamic model; otherwise a built-in stand-in cycle is used and the page says so.

## What a learner can do

- **Build**: six tabs (Alloy, Coats, Cool, Shape, Disc, Engine). Every choice shows its plain meaning, an everyday analogy and a live "since you moved it" line (metal temperature, first shop visit, fuel, root pull).
- **Fly**: mission (short hops, medium haul, long haul, pilot training circuits), outside air temperature, take-off derate, region (clean, dusty, salty). Press play to fly 25 years; playback pauses at the big moments (TBC spall, first shop visit, a vibration crack) with an explanation and the shop-visit workscope and cost.
- **See**: a live 3D HPT stage with the hero blade standing in a gap, flow and film-cooling particles, and three lenses: Real look (ceramic, oxidised metal, burnt tip), Heat (metal temperature) and Life used. Creep stretch, tip burn, coat spall and root cracks appear on the blade as it ages.
- **Understand**: "Inside the numbers" for each mechanism: heat and cooling (temperature staircase through gas, film, TBC, metal, coolant), creep (Larson-Miller chart), oxidation and TBC (Arrhenius chart), root fatigue, vibration (Campbell and Goodman diagrams), disc (hoop stress and burst margin), rotor whirl (Jeffcott response), EGT margin and money. Equations appear for Student and Researcher profiles.
- **Experiment**: six predict-then-run experiments and five open challenges with live goal checks (survive a Gulf summer, cheapest flight hour, silence the resonance, run it hotter, time machine).
- **Compare and share**: pin a design as A and see deltas; copy a link (the design lives in the URL hash); export and import designs as JSON.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: UI, charts, 3D scene, playback, experiments, challenges. |
| `life-model.js` | The physics, dependency-free UMD (`window.LifeModel` or `require`). No DOM. |
| `tests/run.js` | Node test runner: physics self-test, plus core-mode checks when `../core/engine-sim.js` exists. |

## Tests

```
node simulator/life/life-model.js     # 30 physics checks with the stand-in cycle
node simulator/life/tests/run.js      # the same, plus 6 checks with the simulator core plugged in
```

In the browser, `__life.selfTest()` runs the physics checks plus page checks (every slider is live, no text under 14 px, the life run is fast enough, 3D or the flat fallback is showing). The Engine tab has a "Run self-tests" button, and `#selftest` in the URL opens the results.

The physics checks cover: Larson-Miller round trip and a fit to the creep table in module 08, realistic take-off numbers, heat-flux continuity through every layer, TBC and cooling-air trends, hot-day and derate trends, alloy ranking, centrifugal stress against the closed form, disc bore stress against Lam&eacute;, the strain-life solver, Campbell crossings, damper effect, Jeffcott peak, burst margin, an uncooled blade failing at once, CMAS, spall heating, calibrated baseline lives, shop-visit restoration, block-size independence, determinism, no NaN over 150 random designs, CMC coating rules, every preset, the resonance preset, and rotor critical-speed placement.

## The model in one page

Per flight phase (taxi, take-off, climb, cruise, descent): operating point from the stand-in cycle or the core (anchored to this design's take-off T4) -> blade thermal network at the hot spot (about 55% span) and root -> stresses -> damage rates. The life loop flies blocks of identical flights (adaptive size, at most 2% of any limit per block), applies wear, and opens a shop visit when any limit is reached.

| Mechanism | Law |
|---|---|
| Metal temperature | 1D network: gas film -> TBC -> metal wall -> internal coolant, with film effectiveness and coolant pick-up |
| Creep | Larson-Miller rupture, allowable = 0.3 x rupture time (about 1% strain), Robinson's rule over phases |
| Oxidation | Arrhenius coating life, hot-corrosion window for salty air, erosion for dust |
| TBC spallation | Parabolic oxide growth to a critical thickness, plus a thermal-cycle term; dust (CMAS) and thickness lower it |
| LCF (blade root, disc bore and rim) | Coffin-Manson-Basquin with Morrow mean stress, notch factors, Miner's rule for touch-and-go cycles; certified disc life = mean / 3 |
| HCF | Three blade modes with centrifugal stiffening, forcing from 1-4EO, vane and nozzle counts, single-DOF response over each phase's +-3% dwell band, Goodman margin |
| Disc burst | Average hoop stress vs 0.85 UTS, must exceed 122% speed |
| Rotor | Jeffcott rotor with shaft and bearing stiffness, optional squeeze-film damper, unbalance growing with erosion |
| EGT margin | Seal rub-in, fouling (washable), erosion scaled by take-off temperature and region; wear feeds back into hotter turbine temperatures |
| Money | Round-number shop-visit, blade, disc and fuel costs, per engine flight hour |

`LifeModel.ACCURACY` lists every approximation in plain words, and the page shows it on the Engine tab. All figures are about, for a narrowbody turbofan of roughly CFM56/LEAP class, calibrated to open literature, never a manufacturer's data.

## Using the model from other labs

```js
const LM = LifeModel;                                   // or require('./life-model.js')
LM.useCore(EngineSim);                                  // optional: plug in the simulator core
const r = LM.runLife({ blade: { tbc: 'none' }, engine: { useCore: true } }, { mission: 'short', oatC: 35, region: 'dusty' });
r.firstRun; r.firstReasons; r.summary.items; r.history; r.events; r.totalPerEFH;
const f = LM.flight(LM.normalizeDesign({}), LM.normalizeOps({}), LM.newState(LM.normalizeDesign({})));
f.TO.th.hot;   // temperatures through the wall at take-off
```

`LifeModel.SCHEMA` and `OPS_SCHEMA` list every input with label, unit, range and help text, so another page can build its own controls.

## Course links

Knowledge-tree concepts this lab serves: h3, h4, h5, h12 (cooling and coatings), x3, x4, x5, x9, x13 (materials), s1, s3, s4, s5, s6 (structures), o5, o13 (operations).
