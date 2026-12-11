# Engine simulator

An end-to-end jet engine simulator for learners: a documented physics core plus the **Engine Lab** page built on it.

- **Engine Lab:** open [`lab/index.html`](lab/index.html) in a browser. Pick an engine (airliner turbofan, geared fan, wide-body, combat afterburning turbofan, turbojet, turboprop, helicopter turboshaft, ramjet), change every design number, then fly it: throttle, altitude, Mach and hot or cold days. You see a live 3D cutaway coloured by gas temperature, thrust and fuel burn, every limit (turbine temperature, shaft speeds, surge margins), T-s and h-s cycle diagrams, compressor maps with the operating line, a station table, a two-hour mission, and an idle-to-full throttle slam with the engine control in the loop. Pin up to three designs to compare them, and work through ten guided challenges.
- **Physics core:** [`core/engine-sim.js`](core/engine-sim.js), one dependency-free file for browser or Node. The contract is [`core/API.md`](core/API.md). Other simulator pages in this folder build on it.
- **Validation:** `node simulator/core/engine-sim.js` runs 75 self-tests, including six NASA pyCycle reference cases. Results are in [`core/VALIDATION.md`](core/VALIDATION.md).

## How it works

Gas properties vary with temperature and fuel-air ratio (Walsh and Fletcher polynomials). Each design is sized at its design point, then off-design points are found the way industry codes such as NPSS and pyCycle do it: generic compressor and turbine maps, and a Newton solver that matches flow, shaft power and nozzle area across all components. Engine control picks the fuel flow: max thrust stops at the first limit reached, idle follows a minimum core speed schedule, and transients use acceleration and deceleration fuel schedules with limiters.

## Accuracy limits

- Against pyCycle's published cases the design points agree within 0.7% and off-design points within 2.2% (with a fuel heating value calibrated for pyCycle's equilibrium chemistry; raw, fuel flow differs by up to 6.5%).
- The maps are generic, scaled shapes, not data from any real engine. Presets are textbook-style engines with public-domain numbers, not models of a named engine. Expect trends to be right and absolute numbers within roughly 5 to 10% of a real engine of that class.
- Not modelled: three-spool engines, inlet distortion, Reynolds-number effects, heat soak in transients, detailed combustion chemistry, and installation losses beyond simple inlet recovery. Emissions and noise figures are indicative correlations only.
