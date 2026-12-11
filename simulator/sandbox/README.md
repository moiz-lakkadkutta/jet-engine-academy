# Engine Workshop: build your own jet engine

Open [`index.html`](index.html) in a browser. It works offline except for three.js and fonts from pinned CDNs.

`index.html` is built: edit `src/`, then run `node tools/build.mjs` from the repository root (it inlines the shared kit and the three source files into one self-contained page) and `node tools/test.mjs` before committing.

Learners assemble any engine from parts on a 3D bench, wire gas flows, shafts and electric links freely, tune every dial, and run it:
thrust, fuel per thrust, every temperature and pressure, a T–s diagram, efficiencies, mass and thrust/weight, and every limit broken with a plain-English why.
Then they fly missions, map the flight envelope, sweep throttle, speed, altitude and day temperature, stress-test the design, save it, share it as a link, and compare designs side by side.

- **18 starting engines**: 1950s turbojet, airliner turbofan, geared and wide-body turbofans, turboprop, turboshaft; afterburning fighter turbofan and turbojet, supercruise engine; ramjet, scramjet, hybrid-electric, all-electric fan, hydrogen turbofan, precooled hydrogen engine, rotating-detonation turbojet, recuperated turboshaft, open rotor; or an empty bench.
- **22 parts**: subsonic, supersonic and scramjet intakes; fan, axial and centrifugal compressors; combustor, afterburner, detonation combustor, supersonic combustor, external heat source; turbine (drive or free power); bypass splitter, bleed, duct, mixer; nozzle (convergent, adjustable con-di, fixed bell); propeller/rotor, output shaft, gearbox, electric machine, battery; heat exchanger and hydrogen precooler.
- **12 challenges** from “First light” to “Mach 6”, checked live.
- **Missions**: airliner trip, long-haul, regional, fighter sortie, supercruise, hypersonic cruise, electric commuter hop, helicopter hover.

## Files

| File | What it is |
|---|---|
| `src/index.html` | The authored page: markup and styles. The build inlines the files marked `data-inline`. |
| `src/sandbox-physics.js` | UMD physics on top of the shared kit's gas model (`kit/physics/gas.js`, `JetGas`): parts, free-wiring graph solver, off-design, aircraft aerodynamics and flights, templates, challenges, self-test. `node simulator/sandbox/src/sandbox-physics.js` runs the self-test. |
| `src/sandbox-scene.js` | three.js bench: every diameter is sized from the solved mass flow, pressure and temperature; airflow particles move at each part's real gas speed. |
| `src/sandbox-app.js` | UI: parts bin, drag and drop, wiring view, inspector, results, Fly it and the live flight view, compare, challenges, save/share, coach. |
| `COMPONENTS.md` | How other labs add parts (the experimental-engines lab does). |

## How the physics works, and its limits

- Gas states (mass flow, total temperature and pressure, fuel/air ratio and fuel chemistry) are marched through the wiring in flow order with the shared kit's real-gas model (`JetGas`: Walsh & Fletcher cp(T) for air and kerosene products, validated in `kit/physics/validation.js`). The sandbox adds per-fuel factors on the products term and on the gas constant for hydrogen, methane and ammonia. Loops are iterated until they settle.
- Compressors and turbines use polytropic efficiency; “drive” turbines take exactly their shaft’s power, so shafts always balance. Turbine cooling can be automatic from a blade-metal limit.
- Nozzles handle choking, con-di expansion, fixed bells and over-expansion. Propellers use actuator-disc momentum theory with a blade efficiency.
- Off-design is a fixed-geometry estimate (Mattingly, *Elements of Propulsion*): a choked turbine nozzle fixes flow at Pt4/√Tt4, compressor temperature rise scales with Tt4/Tt2, flat rating holds corrected speed on hot days, and mixed-flow engines rebalance bypass ratio at the mixer. It is a teaching model, not a certification tool. When the course’s map-based simulator core (`../core/engine-sim.js`) is present, standard layouts can be cross-checked against it from the Results tab.
- Mass is a rough component model calibrated to public dry masses (about ±25%).

Self-test: 93 checks, including every template solving with balanced shafts and conserved mass, and ballparks for real engine classes (airliner SLS and cruise TSFC, fighter dry and reheat thrust, turbojet TSFC, turboshaft power and PSFC, airliner trip fuel), plus physics trends (more bypass lowers cruise TSFC; a recuperator lowers PSFC; ramjets make no static thrust).

## Optional neighbours

The page loads two optional files if they sit next to it in the repo, and falls back to copies served beside
`index.html` (for the hosted page):

- `../core/engine-sim.js` (or `core/engine-sim.js`): the course simulator core, used by **Results → Cross-check**. The
  check runs both models at the same turbine temperature (and reheat temperature), so at the design point it
  compares the cycle maths directly. Jets agree within about 5%.
- `../experimental/components.js` with `src/xthermo.js` and `src/models.js` (or `experimental/...`): parts from the
  Experimental engines lab. Lab parts use their own interface (`ports: { gasIn, gasOut, shaft, elec }`,
  `solve(io, params, ctx)`); `register()` wraps them so they plug into this solver unchanged. Lab parts that
  duplicate a built-in part (gearbox, motor, generator, battery, recuperator, inverter, precooler, detonation
  combustor) are skipped.
