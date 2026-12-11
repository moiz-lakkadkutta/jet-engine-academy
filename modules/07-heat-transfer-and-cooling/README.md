# Heat transfer, cooling & secondary air

Status: **built**. Open `index.html` in any browser (three.js loads from a CDN; without WebGL it falls back to a 2D section).

## Scope

How turbine blades survive gas hotter than their own melting point: conduction, convection and radiation, correlations, internal cooling with ribs, pins and impingement, film cooling, thermal barrier coatings, combustor liner cooling, the secondary air system with cavities and rim seals, rotating-disc heat transfer, oil and fuel thermal management, conjugate simulation and experimental methods. 3D: a transparent cooled turbine blade showing internal passages and film rows. Practical: a 1D blade-cooling model and a conjugate heat transfer case.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| h1 | Conduction, convection & radiation | Intermediate | t1, f4 |  |
| h2 | Convective correlations | Advanced | h1, t6 |  |
| h5 | Thermal barrier coatings | Advanced | h1, x5 |  |
| h7 | Combustor liner cooling | Advanced | h2, b3 |  |
| h9 | Thermal management | Advanced | h2 |  |
| h3 | Internal blade cooling | Graduate | h2, m6 |  |
| h4 | Film cooling | Graduate | h2 |  |
| h6 | Secondary air system | Graduate | h2, s7 |  |
| h11 | Experimental heat transfer | Graduate | h2 | yes |
| h12 | Blade cooling design model | Graduate | h3, h4 | yes |
| h8 | Conjugate heat transfer | PhD / research | h3, t12 |  |
| h10 | Rotating-cavity heat transfer | PhD / research | h6 |  |

## Chapter order on the page

The page teaches the concepts in this order (a story from one hot wall to the whole engine), not in id order. Levels: 1 Beginner, 2 Intermediate, 3 Advanced, 4 Graduate, 5 PhD / research.

| Chapter | Id | Title | Level | Hands-on |
|---|---|---|---|---|
| 1 | h1 | Three ways heat moves | 2 |  |
| 2 | h2 | Putting numbers on a breeze | 3 |  |
| 3 | h5 | The oven glove: thermal barrier coatings | 3 |  |
| 4 | h3 | Veins in the blade: internal cooling | 4 |  |
| 5 | h4 | A blanket of air: film cooling | 4 |  |
| 6 | h12 | Design it: the blade cooling model | 4 | yes |
| 7 | h7 | The flame's walls: combustor liner cooling | 3 |  |
| 8 | h6 | The hidden plumbing: secondary air system | 4 |  |
| 9 | h9 | Where the heat goes: thermal management | 3 |  |
| 10 | h11 | Measure it yourself: experimental heat transfer | 4 | yes |
| 11 | h8 | Solid meets gas: conjugate heat transfer | 5 |  |
| 12 | h10 | The spinning cavity: rotating-cavity heat transfer | 5 |  |

Deep links: `index.html#ch=h7` opens a chapter. Switches for testing: `#nogl` (2D fallback), `#rm` (reduced motion), `#tier=low|medium|high`, `#theme=light|dark`, `#level=1..5`. In the console, `__jeaH.selfTest()` runs the quality gate.

## Exercises (in `exercises/`)

| File | What it is |
|---|---|
| `README.md` | How to run each exercise, time needed, safety note |
| `h11_heated_plate_worksheet.md` | Measure a heat transfer coefficient at home with a plate and a desk fan |
| `h11_fit_cooling_curve.py`, `h11_sample_data.csv` | Fit your cooling curve and extract h; sample readings |
| `h12_blade_cooling_starter.py` | A 1D cooled-blade model with three gaps to fill, and checks |
| `h12_blade_cooling_solution.py` | The worked solution (22.3 g/s per blade) |
| `h12_blade_cooling.ipynb` | The same as a notebook, with hidden solutions and extensions |
| `h8_conjugate_wall.py` | 2D conjugate-style conduction in a cooled wall with a hot streak |
| `h8_openfoam_notes.md` | How to go on to a real conjugate CFD case |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: notes on the procedural geometry (the blade, disc rig and liner are generated inside `index.html`)
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
