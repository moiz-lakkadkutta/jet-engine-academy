# Foundations: 3D models

The module's 3D scene is **procedural and inline**: every model is built from three.js primitives by code inside `index.html` (source: `src/js/70-stage3d.js`). There are no glTF or image files to load, which keeps the page self-contained and lets the models respond to the lessons' numbers live.

| Model | Built by | Used in | What drives it |
|---|---|---|---|
| Turbofan, cutaway (`ENGINE`) | `buildEngine()` | home, f1, f2, f3, f4, f5, f7, f8, capstone | spool speeds, thrust, explode, part highlights; instanced fan (18 blades), compressor and turbine rows, combustor glow, shafts, nozzle, pylon and wing |
| Fuel tank (`tank`) | `buildTank()` | f2 | fuel used (level) |
| Cantilever blade (`blade6`) | `buildBlade6()` | f6 | live vertex bending at the resonance instrument's amplitude |
| Rotor sector on a surface plate (`rotor`) | `buildRotor()` | f10 | slice (clipping plane and orange section loop), explode, hot/cold tip gap |
| Stress cube (`cube`) | `buildCube()` | f11 | face arrows from the rotated stress state |
| Design landscape (`terrain`) | `buildTerrain()` | f13 | the same formula as notebook F08; ball, wing-limit wall, engine size |
| Fleet of 100 engines (`fleet`) | `buildFleet()` | f7 | instance colours from the Weibull simulation |
| Nozzle (`nozzle`) | `buildNozzle()` | f8 | area ratio and Mach |
| Turbine wall section (`turb`) | `buildTurb()` | f12 | temperature field from the heat solver |
| Atmosphere column (`atmos`) | `buildAtmos()` | f9 | altitude of the engine marker |

**Geometry notes.** Blades use the NACA four-digit thickness shape on a cambered line (`bladeGeom()`), stacked from hub to tip with stagger changing along the span, as in the CAD worksheet (`exercises/cad/`). Revolved parts use one `lathe()` helper (profile in axial-radius coordinates, rotated so the engine axis is x). Sizes are in metres, scaled for clarity where noted (the f10 rotor is shown at 4x).

**Budget.** About 26,000 triangles and 34 draw calls on the medium tier (self-test "Budget"); the low tier halves terrain resolution and pixel ratio.

**When WebGL is unavailable** (or the three.js CDN is blocked), every route draws an SVG side elevation or diagram instead (`src/js/60-stage2d.js`); the lessons, instruments and checks all keep working.

To change a model: edit `src/js/70-stage3d.js`, then `python build.py` in the module folder.
