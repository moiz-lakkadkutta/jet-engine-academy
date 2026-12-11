# Experimental engines lab

An interactive lab where learners fly fourteen engine ideas, from today's turbofan to a hydrogen scramjet, change
every knob, and see the physics answer back in real time. Open `index.html` in a browser (it is one self-contained
file; three.js loads from jsDelivr, and the lab falls back to a 2D drawing without WebGL).

## What is in it

| Engine | Status | What the learner discovers |
|---|---|---|
| Today's turbofan | flying | the reference every experiment is measured against |
| Geared ultra-high-bypass | flying | a bigger fan helps until nacelle drag and weight eat the gain |
| Open rotor (open fan) | ground-tested | removing the nacelle, contra-rotation, helical tip Mach limit |
| Adaptive three-stream | ground-tested | trading thrust for efficiency in flight with a third stream |
| Hybrid-electric turbofan | ground-tested | battery mass versus boost power |
| Turboelectric distributed fans | ground-tested | many small fans, electrical losses, ingesting slow air |
| Boundary-layer ingestion | ground-tested | re-energising the fuselage wake |
| Hydrogen turbofan | ground-tested | 2.8x energy per kg, 4x volume, cryogenic fuel as a heat sink |
| Intercooled & recuperated | ground-tested | cooling between compressors, recovering exhaust heat |
| Detonation core (RDE / PDE) | ground-tested | pressure-gain combustion (Humphrey cycle) |
| Ramjet | flying | no moving parts; the speed window where it works |
| Scramjet | flight-tested | supersonic combustion, thermal choking, hydrogen versus hydrocarbon |
| Turbine-based combined cycle | flying (SR-71 class) | hand-over from turbojet to ramjet |
| Precooled hydrogen air-breather (SABRE-type) | concept | cooling the intake air with liquid hydrogen |

Every engine has a Learn tab (hook, analogy, how it works, honest model note, sources), a Tune tab (main and
expert knobs, flight condition), Numbers (thrust, fuel use, efficiency product, where the energy goes, temperatures
and pressures along the engine, an Explore chart sweeping any knob) and Goals (challenges that tick themselves off).
The home screen is the Mach ladder: drag through Mach 0 to 15 and watch which engine wins.

On the 3D stage every engine can be flown: a **power lever** spools the engine up and down with a realistic lag
(blades, flow particles, combustor glow and the exhaust plume all follow it), **cockpit-style gauges** show fan speed,
exhaust gas temperature, thrust and fuel flow live, **hotspots** inside the cutaway show the temperature and pressure
at each station (tap one for what happens there), an optional synthesised **engine sound** follows the spool, and
**focus mode** (button or the F key) hides the panels. **Fly a flight** takes the engine through take-off, climb,
cruise and descent with an autothrottle moving the lever, and races today's turbofan on fuel burned (energy for
hydrogen); engines are sized at top of climb with 25 % thrust margin and flown at fixed size. Part power is approximate: the engine keeps the size it was
designed at, corrected spool speed falls with the lever, pressure ratios fall with its square and corrected mass flow
with it, so the same engine gives about four times its cruise thrust at take-off.

## How the models work

* `src/xthermo.js`: builds on the shared kit (`kit/physics/gas.js`, JetGas): the atmosphere is the kit's US Standard
  Atmosphere 1976 to 85 km, and self-tests hold this file's air within 0.2 % and kerosene products within 0.5 % of
  JetGas's cp. On top of that it is the kit's named extension for hydrogen and very hot gas: a variable-cp gas model for N2, O2, Ar, CO2, H2O and H2 (JANAF-style tables, 200 to 4000 K),
  polytropic compression and expansion, burners for Jet-A, hydrogen and methane with real product composition,
  convergent and con-di nozzles, MIL-E-5007D intake recovery, actuator-disk propellers.
* `src/models.js`: design-point "rubber engine" cycles. Each engine is resized to give the requested thrust after
  paying for its own nacelle drag and weight (where that applies), so comparisons are at the same delivered thrust.
  An engine whose turbines cannot drive its fans is reported as impossible rather than given numbers.
* `src/catalog.js`: the learner-facing catalogue (text, knobs, challenges, sources, status labels).
* Models are first-order and labelled as approximate wherever they are; concept engines say so in the UI.
  Only open literature is used (Heiser & Pratt, Kurzke & Halliwell, NASA technical reports, manufacturer overviews).

## Tests

```
node simulator/experimental/test/run.js
```

53 physics checks (energy conservation, gas properties, nozzle choking, momentum theory, known trends and published
ranges for every engine, part-power trends). Two more cross-check against the core simulator (`simulator/core/engine-sim.js`) when it is
present. In the browser, `window.__xlab.selfTest()` runs the same checks plus UI checks (3D builds, no text under
14 px, panels inside the viewport).

## Parts for "Build your own engine"

`components.js` exposes 16 parts (propfan, gearbox, third stream, motor, generator, power electronics, battery,
hydrogen burner, intercooler, recuperator, pressure-gain combustor, ram burner, scramjet combustor, precooler, BLI
intake, ducted-fan array). In the browser they register into `window.SandboxComponents` (load `kit/physics/gas.js` first); in Node,
`require('./components.js')` returns `{ parts, registerAll }`. The interface is documented at the top of the file.

## Building and checking

```
node tools/build.mjs                        # inlines the shared kit and src/ into index.html (from src/index.html)
node tools/test.mjs                         # every kit and model check, and a stale-build check
PW=<path to playwright> THREE_DIR=<path to three@0.147 npm package> \
  node simulator/experimental/tools/shots.js /tmp/shots "home|home=1|1440x900|dark|" "gtf-test|engine=gtf|390x844|light|"
```

`tools/shots.js` takes screenshots; jobs whose name contains `test` also run the in-page self-test.
URL hash options: `engine=<id>`, `tab=learn|tune|numbers|goals`, `theme=light|dark`, `home=1`, `M=<mach>`, `nogl=1`, `rm=1`.
