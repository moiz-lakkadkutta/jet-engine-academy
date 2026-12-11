# Models

No model files ship with this module. All three 3D scenes are **generated procedurally** inside `../index.html`, so the page stays one self-contained file. The geometry is small enough to copy into another module (module 08, materials, will want the blade).

## Where the code lives in `index.html`

| Object | Function(s) | Notes |
|---|---|---|
| Blade section maths (shared by 3D and the 2D fallback) | `GEO` (`sec`, `pt`, `ptU`, `loop`, `cavPoly`, `toW`, `at`, `atU`) | pure maths, no three.js |
| Scene A: cooled HP turbine blade | `GL` → `buildA()`, `layerGeo()`, `cavGeo()`, `bladeMat()` | metal, coating and cavity layers; ribs, pins, film holes and crossovers as `InstancedMesh` |
| Coolant and gas particles | `buildCool()`, `buildGas()`, `stepCool()`, `stepGas()` | paths resampled along the cavities and surface |
| Thermal map on the blade | `MAPT` / `MAPL` (48 × 16), `mapAt(u, v)`, `paintMap()` | per-vertex attribute `aT`, coloured in the shader |
| Scene B: disc and cavity rig | `buildB()`, `lathe()`, `capFaces()`, `stepB()` | 270° lathe so the cut face shows |
| Scene C: combustor liner tile | `buildC()`, `stepC()` | three schemes: tile, effusion, slots |
| 2D section fallback (`#nogl`, and the "2D section" view) | `TWO` | SVG, reuses `GEO` |
| Camera poses | `POSES` table in `GL` | `[scene, target, azimuth°, elevation°, [box w, box h]]` |

## Blade geometry parameters (units: 1 unit ≈ 10 mm; span 5 units)

- **Section:** NACA-style thickness 0.22 c, camber line `0.22 c · sin(π t^0.8) · (1 − 0.25 t)`, chord c = 3.5 at the root.
- **Stations:** v = 0…1 root to tip, height 5v; stagger −34° − 14° v; chord scale 1 − 0.10 v.
- **Surface parameter u:** trailing edge → pressure side → leading edge (u = 0.5) → suction side → trailing edge.
- **Wall:** metal 0.12 units thick (inner wall = half-thickness − 0.12); the pin-bank wedge keeps at least 45% of the half-thickness. Coating is an offset shell.
- **Cavities** (fractions of chord t, span v):

| Id | t from–to | v from–to | Role |
|---|---|---|---|
| C1 | 0.045–0.15 | 0.04–0.96 | leading-edge impingement cavity (fed by crossover jets) |
| C2 | 0.17–0.30 | root–0.96 | feed passage |
| C3 | 0.33–0.45 | root–0.94 | serpentine pass 1 |
| C4 | 0.47–0.59 | 0.06–0.94 | serpentine pass 2 |
| C5 | 0.61–0.72 | 0.06–0.95 | serpentine pass 3 |
| PB | 0.74–0.97 | 0.05–0.95 | pin-fin bank and trailing-edge slots (wedge) |

## Disc rig (scene B), as (axial x, radius r) outlines swept 270°

- Disc: bore at r 1.6–2.4, web ±0.22 to r 5.2, rim ±0.6 to r 6.0, pre-swirl receiver ring at r 4.2–4.4.
- Stator well and rim seal: x −2.2 to −0.64, r 3.6–6.0. Shaft r 0.9–1.4.
- Drum cavity: discs at x ≈ −6 and −3 (r 1.8–5.0) closed by a shroud at r 5.0–5.3.
- 80 blades and 40 vanes as instanced boxes on r ≈ 6.5; 16 pre-swirl nozzles.

## Liner tile (scene C)

8 × 5 units: hot skin 0.38 thick over a cold skin 0.24 thick, 60 pedestals, angled effusion holes 16 × 10 and impingement holes 8 × 5.
