# Transients Lab

Fly a jet engine through time: starts, slams, surges, flameouts, bird strikes and afterburner lights. You can also rewrite its FADEC (the engine's fuel computer) and script your own failures.

Open `index.html` in a browser (serve the repo folder, e.g. `python3 -m http.server`, then go to `/simulator/transients/`). Add `#<lesson-id>` to open a lesson directly, e.g. `#surge-accel`.

![Desktop, dark](screenshots/desktop-dark-first.png)

## What is inside

| File | What it does |
|---|---|
| `engine.js` | Dynamic engine model. It uses inter-component volumes (mass and energy in each volume), compressor flow inertia, analytic compressor maps with stall and surge, a combustor with ignition, lean, rich and water blow-out, and spool inertia. It has an airliner turbofan and a mixed-flow afterburning fighter engine with a supersonic inlet (unstart, buzz) and AoA distortion. Physics step 0.5 ms. |
| `fadec.js` | FADEC: dual-channel sensors with faults and voting, a min/max-select fuel control (N1 governor, idle governor, accel and decel schedules, N1/N2/EGT/P3 limiters), start sequencing with hot, hung and wet start aborts, surge detection, recovery and accel-schedule trim, flameout detection and auto-relight, overspeed and shaft-shear protection, VSV/VBV schedules, afterburner staging and nozzle (A8) control, and an optional fuel law written by the learner in JavaScript. |
| `sim.js` | Runner. It handles the scenario language, live commands, faults, 20 Hz recording, snapshots, seek and replay, and `expect` checks. |
| `scenarios.js` | 25 lessons and challenges. Each one is plain scenario text. |
| `view3d.js` | 3D cut-away test cell (three.js r147). It is driven by the live state. |
| `index.html`, `lab.css`, `ui.js` | The page: cockpit gauges, thrust lever, a coach for the first 30 seconds, live compressor map, strip charts with pin and compare, the FADEC editor, the fault injector and the script editor. |
| `tests.js` | Self-test. |

## Self-test

```
node simulator/transients/tests.js            # everything (about 20 s)
node simulator/transients/tests.js bird       # one scenario
```

The self-test covers physics sanity, every `expect` line of every scenario, challenges (each must fail as given and pass with its solution), parser errors, determinism, seek and replay, the custom fuel law and speed.

## Scenario language

```
engine airliner | fighter
init idle | running | off | windmill
flight alt=7000 mach=0.65 disa=15
at 2  tla 100 over 1            lever, ramped over 1 s (also alt, mach, disa, aoa, beta, water)
at 0  start | stop | airstart | ign on | bleed 10 | antiice on
at 8  fault bird mass=2.5 core=0.3
      fault bladeoff [stage=hpt] | shaftshear | fod | fuelinterrupt dur=2 | fmvstuck
      fault vsvmisrig deg=-12 | vbvstuck open | a8stuck | starterweak factor=0.6
      fault ice | iceshed | hotgas dt=150 | distortion level=0.3 | unstart | leak frac=0.05 | deterioration
at 9  sensor N1 A bias -6       modes: bias, drift, stuck, fail, noise, intermittent, scale, ok
at 0  set accel x1.3            scale a schedule, or set any value: set limits.EGT 900
at 30 end
expect reach Fn > 110 before 6
expect never EGT > 950 | never surge | never flameout
expect at 20 N1 > 90 | max NLPT < 150 | event idle before 40
```

Channels you can check: `N1 N2 NLPT EGT T4 Fn Wf WfAB P3 P2 T2 SMfan SMboost SMhpc W2 W25 FAR vibLP vibHP A8 RU tla N1s N2s EGTs P3s`.

## Scope and honesty

The engines are generic and use open-literature numbers. They are not any manufacturer's engine. The model is built to show the right physics and the right size of effects (for example, idle to 95% thrust in about 4 s, an EGT start peak of about 630 °C, and about +50% thrust from the afterburner). It is not meant for certification-grade accuracy.
