# Combustion, fuels & emissions

Status: **built** (first release). Open `index.html` in any current browser; it is self-contained (data and 3D model inlined) and works from `file://`. three.js r147 and the fonts load from CDNs; without them, or without WebGL, the page falls back to a full 2D section view.

**Fire in a hurricane.** You are the flame keeper: keep a flame alight, clean and quiet inside a wind that should blow it out. A living 3D annular combustor with six layers (air paths, spray, flame, temperature slice, emissions, sound), fourteen ideas each in seven parts (Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check), a signature interactive per idea, eight notebooks, five kitchen experiments and a capstone.

## How to run

- Learners: open `index.html`. Hash links work: `#b7`, `#b9-try`, `#path`, `#lab`, `#practice`. Add `&nogl` to force the 2D view, `&rm` for reduced motion, `&nointro` to skip the opening.
- Notebooks: see `exercises/README.md` (`pip install numpy scipy matplotlib cantera jupyter`).
- Self-test: in the browser console, `await __mod.selfTest()` (76 checks: data, physics, stirred reactor, zone model, Rijke model, geometry, content, navigation, layout, accessibility).
- Tables: `python assets/precompute_tables.py` regenerates `assets/b-data.json` with Cantera 3.2 (the page inlines a copy).
- Model check: `python tools/check_inline.py` confirms the inlined model equals `models/combustor.js`.

## Scope

Stoichiometry, heating value, flame temperature and equilibrium, chemical kinetics, premixed and diffusion flames, sprays, ignition and blowout, combustor architecture and liner layout, NOx, CO and soot formation, low-emission rich-quench-lean and lean-burn concepts, thermoacoustics and turbulent combustion modelling, plus fuels: Jet A specifications, SAF pathways and contrails. 3D: an annular combustor cutaway with swirling spray and flame zones. Practical: Cantera flame temperature and NOx calculations.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| b1 | Combustion chemistry basics | Beginner | f1 | yes |
| b2 | Flame temperature & equilibrium | Intermediate | b1, t1 |  |
| b3 | Combustor architecture | Intermediate | a2 |  |
| b12 | Jet fuels & specifications | Intermediate | b1 |  |
| b4 | Chemical kinetics | Advanced | b2, f4 | yes |
| b5 | Premixed & diffusion flames | Advanced | b4, t6 |  |
| b6 | Atomisation & sprays | Advanced | t6 |  |
| b7 | Ignition, relight & lean blowout | Advanced | b5, b6 |  |
| b8 | Emissions: NOx, CO, UHC & soot | Advanced | b4 | yes |
| b13 | Sustainable aviation fuels | Advanced | b12 |  |
| b9 | Low-emission combustors | Graduate | b8, b5 |  |
| b14 | Contrails & non-CO2 effects | Graduate | b8 |  |
| b10 | Thermoacoustic instabilities | PhD / research | b9, i8 |  |
| b11 | Turbulent combustion modelling | PhD / research | b5, t7 |  |

## Files

- `index.html`: the module page (self-contained; inlined data and model)
- `BUILD-NOTES.md`: self-test results, screenshots reviewed, known risks and deviations
- `models/combustor.js`, `models/viewer.html`, `models/README.md`: the procedural combustor (three.js r147), a bare viewer and its documentation
- `assets/precompute_tables.py`, `assets/b-data.json`: Cantera tables (flame temperature, equilibrium species, NO formation rate, ignition delay)
- `exercises/01_…08_*.ipynb`: learner notebooks (solutions collapsed); `exercises/solutions/`: executed copies
- `exercises/capstone_brief.md`, `exercises/capstone_memo_template.md`, `exercises/kitchen/kitchen_experiments.md`, `exercises/tools/make_notebooks.py`
- `tools/check_inline.py`

Follow the course style guide in the root README.
