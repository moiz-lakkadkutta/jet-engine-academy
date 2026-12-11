# 3D models for module 11

The page is self-contained, so every model is built in code inside `index.html` (search for `makeWorld3D`). Nothing here is loaded at run time. This file describes the scene so it can be reused or rebuilt.

## Units and axes

- Metres. The engine axis is +X (air flows from -X to +X), +Y is up, the engine centreline is at the origin.
- three.js r147 (UMD build), `MeshStandardMaterial`, colour management on (hex colours are sRGB).
- A person for scale is exactly 1.75 m tall in every set.

## The engine (one model, reused everywhere)

Lathed (revolved) profiles, `[x, radius]` in metres:

| Part | Profile |
|---|---|
| Spinner | [-0.55, 0] → [-0.05, 0.24] |
| Fan | 24 twisted blades, hub 0.24, tip 0.775, axial position 0.07 |
| Fan case / containment ring | inner radius 0.84 from -0.35 to 0.45; ring 0.79 to 0.86 from -0.10 to 0.25 |
| Core casing | [0.25, 0.43] [0.62, 0.42] [0.75, 0.34] [1.35, 0.28] [1.68, 0.33] [1.9, 0.36] [2.4, 0.5] (see-through) |
| Combustor liner | radius 0.26 from 1.38 to 1.68 (glows with throttle) |
| Exhaust plug and nozzle | [2.35, 0.22] → [3.0, 0.01]; nozzle [2.38, 0.5] → [3.0, 0.38] |
| Nacelle | outer lip at -1.2, max radius 1.05 at x = 0.1, trailing edge 1.55 |
| Test-cell bellmouth | [-1.1, 1.25] → [-0.35, 0.80] |

Every mesh carries `userData.part` (fan, containRing, inlet, hpc, comb, hpt, lpt, gearbox, fadec, discs, nozzle, egtProbes, ports …) so parts can be highlighted and labelled.

## Sets

| Set | Used by | Contents |
|---|---|---|
| `cell` | intro, o1, finish | indoor test cell: baffles, thrust frame and load cell, augmentor tube, control-room window, airflow streaks |
| `stand` | o2, o3 | outdoor certification stand at dusk, bird gun, aim reticle, released-blade animation |
| `wing` | o4, o13, o5, o6, o8–o11 | wing and pylon; variants runway, gate and cruise (second engine, datalink pulses, wireframe digital twin) |
| `shop` | o7, o12 | exploded modules with life rings coloured by remaining disc life |
| `benchjet` | o14 | a model turbojet on a bench with blast shield and sensor spots |
| borescope stage | o6 | 36 HP turbine blades (instanced, vertex-coloured), defects D1–D9, a tip light and a fisheye-style camera |

Budgets (measured by `__jetO.report()`): about 70,000 triangles and under 120 draw calls per set.

## Fallback

Without WebGL the page draws a 2D side elevation of the same profiles in SVG (`initWorld2D`), using the same camera framing table (`POSES`).
