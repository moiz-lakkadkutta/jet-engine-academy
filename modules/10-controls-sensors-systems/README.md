# Controls, sensors & engine systems

Status: first version shipped. Open [`index.html`](index.html) in a browser.

**Be the FADEC.** You are the engine's computer for one flight, gate to gate. The 13 concepts are 13 moments of that flight: on the ground (sensors, fuel system, start, control theory, instrumentation lab), take-off and climb (control laws, variable geometry, FADEC architecture, bleed and power, anti-ice), cruise and descent (vibration and oil debris, certified software) and after shutdown (model-based control). Every stop has hook, intuition, in the engine, the maths, try it, go deeper and check yourself, over a live 3D engine with its fuel system, FADEC and harness. Twelve interactive benches include a spool-speed PI loop with windup, a slam-the-lever acceleration schedule, the fuel system with its bypass loop, a dual-channel FADEC fault panel, a start simulator (hot, hung, wet, bowed-rotor starts), sensor benches, vibration FFT and trial-weight balancing, and a Kalman health estimator.

- Hands-on work: [`exercises/`](exercises/README.md) (Python notebooks with worked solutions, NASA C-MAPSS health monitoring, Arduino thermocouple rig in [`exercises/rig/`](exercises/rig/README.md)).
- Design spec: [`DESIGN.md`](DESIGN.md).
- Source: `src/` is built into `index.html` with `node tools/build.js` (run `npm i` in `tools/min/` once for the minifiers, or pass `--raw`). Playwright checks live in `test/`.

## Scope

The engine's nervous system: feedback control, control laws and limiters, FADEC architecture and redundancy, fuel pumps and metering, variable-geometry actuators, starting and ignition, accessories, bleed and electrical power extraction, anti-ice, and sensors for temperature, pressure, speed, vibration and oil debris. Up to certified software (DO-178C) and model-based robust control. 3D: a fuel system with live flows and an animated FADEC loop. Practical: simulate a spool-speed controller and build an Arduino thermocouple rig.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| k1 | Control theory | Intermediate | f4 | yes |
| k4 | Fuel system | Intermediate | a2 |  |
| k6 | Engine sensors | Intermediate | f1 |  |
| k8 | Starting, ignition & accessories | Intermediate | k4 |  |
| k13 | Instrumentation lab | Intermediate | k6, f9 | yes |
| k2 | Engine control laws & limiters | Advanced | k1, c4 |  |
| k3 | FADEC architecture | Advanced | k2 |  |
| k5 | Variable geometry & actuators | Advanced | k4, m4 |  |
| k9 | Bleed & electrical power extraction | Advanced | k8 |  |
| k12 | Anti-ice & environmental systems | Advanced | k9 |  |
| k7 | Vibration & oil debris monitoring | Graduate | k6, s6 |  |
| k11 | Certified software & hardware | Graduate | k3 |  |
| k10 | Model-based & robust control | PhD / research | k2, f3 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
