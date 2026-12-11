# Inlets, nozzles, installation & acoustics

Status: **built**. Open `index.html` in any modern browser. It is self-contained; three.js loads from jsDelivr, and the page falls back to a flat SVG view if WebGL or the CDN is unavailable.

## What's in it

- **Hook (`#home`):** "Same push, quieter throw". One slider halves the jet speed at fixed thrust: the nozzle widens and the sound power falls 64-fold (Lighthill).
- **12 concepts (`#i1` … `#i12`)**, each with 7 parts: hook, intuition, in the engine, the maths, try it, go deeper, check yourself.
  - Every "try it" starts with a prediction you commit to first. The controls drive the 3D rig through the real formulas, with goal chips to aim for.
  - Every quiz option explains itself.
- **The 3D rig:** five sets.
  - A: the nacelle, with cutaway, streamtube, separation, reverser, liner, chevrons, plumes, sound rings and duct modes.
  - B: the Mach 2 ramp inlet, with exact oblique shocks, Mach zones and unstart.
  - C: the nozzle lab, with quasi-1D Mach colouring, an internal shock, diamonds, thrust split, petals, reheat and vectoring.
  - D: the airport, with three certification microphones.
  - E: the BLI tail fan, with velocity combs.
- **Apply it:**
  - `#lab`: phone noise lab. Your own recording or a demo sound; FFT, tone finder and rpm from sound.
  - `#build`: C-D nozzle build, with safety notes.
  - `#challenge`: size a nozzle, checked to ±2%.
  - `#python`: four exercises.
  - `#glossary`
- **Progress:** stored in `localStorage` (`jet-mod-I-*`). Learned concepts are also written to `jet-tree-learned` so the knowledge tree lights up.
- **Self-test:** run `window.__modI.selfTest()` in the console. It checks every number in the spec, the content structure, text sizes, hashes, pose framing and the flat view. Debug hashes: `#nogl` (flat view), `#rm` (reduced motion), `#debug` (draws the safe rectangle).
- `exercises/`: worksheets, solutions and the hands-on guides. See `exercises/README.md`.

## Scope

Everything the air meets before the fan and after the turbine, and the noise it makes: subsonic and supersonic inlets, distortion, nacelles and pylons, convergent and convergent-divergent nozzles, mixers, afterburners, vectoring and thrust reversers, propulsion-airframe integration and boundary-layer ingestion. Acoustics from decibels to Lighthill's analogy, fan tones, acoustic liners and noise certification. 3D: supersonic inlet shock system, cascade reverser deployment. Practical: nozzle CFD and a phone-based noise measurement lab.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| i8 | Acoustics basics | Intermediate | f2 | yes |
| i1 | Subsonic inlets & lip design | Advanced | t6, t8 |  |
| i4 | Nozzles: convergent & C-D | Advanced | t8 | yes |
| i6 | Thrust reversers | Advanced | i4 |  |
| i7 | Nacelle & pylon integration | Advanced | i1, t11 |  |
| i11 | Noise certification | Advanced | i8 |  |
| i2 | Supersonic inlets | Graduate | t9, i1 |  |
| i3 | Inlet distortion & fan coupling | Graduate | i1, m3 |  |
| i5 | Mixers, afterburners & vectoring | Graduate | i4, b3 |  |
| i9 | Jet noise & Lighthill's analogy | Graduate | i8, t7 |  |
| i10 | Fan noise & acoustic liners | Graduate | i8, m3 |  |
| i12 | Boundary-layer ingestion & PAI | PhD / research | i7, c9 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
