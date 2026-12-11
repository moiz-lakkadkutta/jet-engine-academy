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

## Rendering pipeline

Matches the knowledge tree's engine page:

- Image-based lighting: `PMREMGenerator` over `RoomEnvironment` (sigma 0.04) as `scene.environment`; each set scales `envMapIntensity` (cell 0.7, stand 0.55, wing 0.4 to 0.6 by variant, shop 0.7, bench 0.6).
- Light rig: warm key `0xfff4e6`, cool rim `0xa9c8ff`, hemisphere fill, orange point lights in the combustor that follow the throttle. Each set stores its own `userData = { bg, fog, env, key, rim, hemi }`.
- Post: `EffectComposer` → `RenderPass` → `UnrealBloomPass` (strength 0.42 medium / 0.5 high, radius 0.5, threshold 1.25) → a final `ShaderPass` with ACES filmic tone mapping, sRGB output, vignette, film grain, and a barrel distortion inside the borescope circle. Half-float targets. The `low` tier skips the composer and uses `ACESFilmicToneMapping` on the renderer.
- Scripts: only the pinned three@0.147.0 UMD files from jsDelivr (`build/three.min.js`, `examples/js/controls/OrbitControls.js`, `environments/RoomEnvironment.js`, `shaders/CopyShader.js`, `shaders/LuminosityHighPassShader.js`, `postprocessing/EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `UnrealBloomPass.js`).

## Materials and textures

All textures are drawn on canvases at start-up (no image files): poured concrete, perforated acoustic wall, apron and asphalt, epoxy shop floor, pegboard, wood, cloud sprites, oxide tint, and a 1024 x 512 thermal-barrier-coating map with cooling holes, soot streaks and a matching bump map for the turbine blades. Metals use `MeshStandardMaterial` (metalness 0.6 to 1, roughness 0.25 to 0.55); painted parts use `MeshPhysicalMaterial` with a light clearcoat; emissive strips and windows are bright enough to bloom.

## People

`person()` builds a low-poly figure exactly 1.75 m tall: legs, lathed torso, hi-vis vest with a reflective band, arms, head, hard hat with brim, and a soft contact shadow. A dark-silhouette option is used behind the control-room glass. `__jetO.selfTest()` measures it.

## Sets

| Set | Used by | Contents |
|---|---|---|
| `cell` | intro, o1, finish | indoor test cell: concrete floor and acoustic walls, inlet baffles with daylight behind, strip lights, thrust frame with orange load cell, bellmouth, augmentor tube, lit control-room window with figures and light spill, a technician, airflow streaks, reference-engine ghost (o1) |
| `stand` | o2, o3 | outdoor certification stand at dusk: sky dome and horizon, apron, yellow trestle, bird gun with breech and mount on one diagonal with the inlet, high-speed cameras on tripods, floodlight towers with light cones, fence, people; bird with trail, impact flash and debris, struck fan blades tinted, released blade (o3) |
| `wing` | o4, o13, o5, o6, o8–o11 | swept, tapered wing with winglet and flap fairings, pylon, fuselage with lit window row. Variants: `cruise` (night sky, stars, cloud deck, second engine, datalink pulses to a satellite, wireframe twin), `runway` (dusk, runway with edge lights, mountains, heat shimmer), `gate` (night apron, terminal, jet bridge, floodlight masts, access stand, technician, borescope cart with cable to the port, cowl open), `fleet` (o10: 18 engines on stands) |
| `shop` | o7, o12 | epoxy floor, lit doorway, trusses and strip lights, exploded modules on yellow stands with disc life rings, parts table with blades, blade rack, balancer, two technicians, cost bars rising from the floor (o12) |
| `benchjet` | o14 | pegboard workshop: wooden bench, micro turbojet (intake bell, red ring, straps, heat-tinted turbine), thrust rails and load cell, fuel tank and line, a drinks can for scale, laptop and ECU, blast shield, desk lamp, technician standing forward and to the side, extinguisher, danger zones, sensor spots |
| borescope stage | o6 | 36 HP turbine blades: cambered, thick aerofoils with root fillets, UV-mapped TBC texture and cooling holes, per-blade colour variation, platform ring; defects D1–D9 as geometry and decals; a lamp at the probe tip; fisheye barrel distortion in the final pass |

Budgets (measured by `__jetO.report()`, visible objects only): at most 300,000 triangles (150,000 on the `low` tier) and 250 draw calls per set; currently about 100,000 to 130,000 triangles.

## Fallback

Without WebGL the page draws a 2D side elevation of the same profiles in SVG (`initWorld2D`), with its own framing table (`F2` inside `initWorld2D`) so the drawing fills about 70% of the free area, including a side view of the bench turbojet for o14.
