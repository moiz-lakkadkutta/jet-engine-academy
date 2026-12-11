# Turbomachinery aerodynamics

Status: first version shipped. Open [`index.html`](index.html) in a browser.

**What's inside:** a living 3D compressor stage (also fan, centrifugal impeller and turbine modes) with Shaft speed and Air flow sliders, a live pressure gauge, live velocity triangles and a stage you can stall. 13 lessons from Beginner to PhD, each with Hook, Intuition, In the engine, The maths, Try it, Go deeper and Check yourself (61 quiz questions), about 28 interactive widgets (Smith chart stage shaper, compressor map with surge margin, Moore-Greitzer stall/surge simulator, Campbell diagram, Tyler-Sofrin cut-off and more), a hands-on lab with an in-page meanline calculator, Python starter code and a Rotor 37 CFD path, and an analogies table. Self-test: `window.__turbo.selfTest()` in the browser console.

**Rebuild the page:** `python3 src/build.py` concatenates `src/` into `index.html`. The design spec is in `design/spec.md`; physics checks are in `exercises/physics-checks/`; the worked meanline solution is `exercises/meanline_solution.py`.

## Scope

The heart of the engine: Euler's equation, velocity triangles, flow and loading coefficients, reaction, axial fans and compressors, centrifugal compressors, axial turbines, loss mechanisms, stall and surge, meanline and throughflow design, 3D blade shaping with sweep and lean, turbomachinery CFD, and research topics such as stall inception, rotor-stator interaction, flutter and forced response. 3D: a rotating stage with live velocity triangles and a compressor map with a surge line. Practical: a meanline design code and blade-row CFD.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| m1 | Euler equation & velocity triangles | Intermediate | c1, f3 | yes |
| m2 | Flow coefficient, loading & reaction | Advanced | m1 |  |
| m3 | Axial compressors & fans | Advanced | m2, t6 |  |
| m4 | Compressor maps, stall & surge | Advanced | m3 | yes |
| m5 | Centrifugal compressors | Advanced | m2 |  |
| m6 | Axial turbines | Advanced | m2 |  |
| m7 | Loss mechanisms | Graduate | m3, m6, t9 |  |
| m8 | 3D blade design | Graduate | m7, f10 |  |
| m9 | Meanline & throughflow design | Graduate | m2, c6 | yes |
| m10 | Turbomachinery CFD | Graduate | m8, t12 | yes |
| m11 | Stall inception & stability control | PhD / research | m4, t7 |  |
| m12 | Flutter & forced response | PhD / research | m8, s5 |  |
| m13 | Unsteady rotor-stator interaction | PhD / research | m10 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
