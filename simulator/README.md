# Engine simulator

An end-to-end jet engine simulator: a documented physics core, the learner-facing **Engine Lab**, and the engineering-facing **Engine Workbench**.

- **Engine Lab:** open [`lab/index.html`](lab/index.html) in a browser. Pick an engine (airliner turbofan, geared fan, wide-body, combat afterburning turbofan, turbojet, turboprop, helicopter turboshaft, ramjet), change every design number, then fly it: throttle, altitude, Mach and hot or cold days. You see a live 3D cutaway coloured by gas temperature, thrust and fuel burn, every limit (turbine temperature, shaft speeds, surge margins), T-s and h-s cycle diagrams, compressor maps with the operating line, a station table, a two-hour mission, and an idle-to-full throttle slam with the engine control in the loop. Pin up to three designs to compare them, and work through ten guided challenges.
- **Engine Workbench:** open [`workbench/index.html`](workbench/index.html). A performance and test workstation in the style of an engine maker's performance deck, for testing an engine inside out. See [Engine Workbench](#engine-workbench) below.
- **Physics core:** [`core/engine-sim.js`](core/engine-sim.js), one dependency-free file for browser or Node. The contract is [`core/API.md`](core/API.md). Other simulator pages in this folder build on it.
- **Validation:** `node simulator/core/engine-sim.js` runs 80 self-tests, including six NASA pyCycle reference cases. Results are in [`core/VALIDATION.md`](core/VALIDATION.md).

## How it works

Gas properties vary with temperature and fuel-air ratio (Walsh and Fletcher polynomials). Each design is sized at its design point, then off-design points are found the way industry codes such as NPSS and pyCycle do it: generic compressor and turbine maps, and a Newton solver that matches flow, shaft power and nozzle area across all components. Engine control picks the fuel flow: max thrust stops at the first limit reached, idle follows a minimum core speed schedule, and transients use acceleration and deceleration fuel schedules with limiters.

## Accuracy limits

- Against pyCycle's published cases the design points agree within 0.7% and off-design points within 2.2% (with a fuel heating value calibrated for pyCycle's equilibrium chemistry; raw, fuel flow differs by up to 6.5%).
- The maps are generic, scaled shapes, not data from any real engine. Presets are textbook-style engines with public-domain numbers, not models of a named engine. Expect trends to be right and absolute numbers within roughly 5 to 10% of a real engine of that class.
- Not modelled: three-spool engines, inlet distortion, Reynolds-number effects, heat soak in transients, detailed combustion chemistry, and installation losses beyond simple inlet recovery. Emissions and noise figures are indicative correlations only.

## Engine Workbench

`workbench/index.html` is one self-contained page (no build step, no 3D, no external scripts) that loads `../core/engine-sim.js`, or `core/engine-sim.js` when hosted with the core beside it. It exposes every input the core reads and every output it produces.

The operating point (altitude, Mach, ISA deviation, control mode, reheat, bleed and offtake overrides) stays on the left with live limit margins; the key results stay on top with deltas against a reference build. Eight views, keys `1` to `8`:

| View | What it is for |
|---|---|
| Model | Station-numbered schematic. Click a component to edit all of its inputs (design values, map shape, losses, health modifiers) and read all of its outputs. Filter with `/`, step numbers with the arrow keys, undo with Ctrl Z. Every row shows the reference value and the difference. |
| Stations | Every property at every station, turbomachinery, spools and secondary flows, with T-s and h-s diagrams. Values or deltas against the reference. |
| Maps | Compressor and turbine maps with speed lines, surge line, the idle-to-max running line, and the operating, design and reference points. |
| Studies | Sweep any input (flight condition, control target, fault, or design variable) against any output, with a second parameter for families and carpet plots. Presets: throttle hook, altitude and Mach lapse, flat rating, design carpet, wear against EGT margin. |
| Envelope | Altitude and Mach map of any output, the binding limit, or the smallest limit margin. Click a cell to fly there. |
| Sensitivity | Influence coefficients of the built hardware and design exchange rates, at whatever is held by the current control mode (constant thrust, speed, temperature or rating). |
| Test cell | Inject wear and faults into the hardware, read a simulated instrument set against the model of a new engine, log test points, run a power calibration, and estimate component health from the measurements (linear gas-path analysis). |
| Builds | The twelve presets from airliner to combat to ramjet, blank builds of every architecture, saved builds, side-by-side comparison, and JSON import and export. |

Ctrl K finds any variable, output, engine or command. `U` switches SI and Imperial display, `B` sets the reference build, `?` lists the shortcuts. CSV and JSON leave through the clipboard (with a select-and-copy fallback), because downloads are blocked where the page is hosted. State and saved builds are kept in the browser's local storage. URL hash options: `#preset=lowBypassAB`, `#view=cell`, `#units=imp`.

The same accuracy limits as above apply: the workbench is a faithful front end to a generic-map cycle model, not a model of any real engine.

