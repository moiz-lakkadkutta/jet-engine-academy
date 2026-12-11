# Cycle analysis & engine performance

Status: not started. A module thread will build `index.html` here.

## Scope

Thermodynamic design of the whole engine: the thrust equation, Brayton cycle, thermal, propulsive and overall efficiency, specific thrust and TSFC, polytropic efficiency, on-design parametric analysis, off-design matching on component maps, ratings and flat rating, transients, deterioration, mission-based sizing and variable-cycle research. 3D: a live engine whose station temperatures and pressures update as you change bypass ratio, pressure ratio and turbine entry temperature. Practical: write a cycle model in Python, then rebuild it in pyCycle or GasTurb.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| c1 | The thrust equation | Intermediate | a1, t5 | yes |
| c2 | Ideal Brayton cycle | Intermediate | t2, t3 |  |
| c3 | Thermal, propulsive & overall efficiency | Intermediate | c1, c2 |  |
| c4 | Specific thrust & TSFC | Intermediate | c3 |  |
| c5 | Component losses & polytropic efficiency | Advanced | c2, t8 |  |
| c6 | Parametric on-design cycle analysis | Advanced | c4, c5 | yes |
| c12 | Cycle tools: GasTurb, NPSS, pyCycle | Advanced | c6, f9 | yes |
| c7 | Off-design & component matching | Graduate | c6, m4 |  |
| c8 | Ratings & performance maps | Graduate | c7 |  |
| c9 | Mission analysis & engine sizing | Graduate | c6 |  |
| c10 | Transient performance | Graduate | c7, f4 |  |
| c11 | Deterioration & gas path analysis | Graduate | c7 |  |
| c13 | Adaptive cycles & cycle optimisation | PhD / research | c9, f13 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
