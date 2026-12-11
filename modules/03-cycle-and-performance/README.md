# Cycle analysis & engine performance

Status: built, revision 2. All 13 concepts, the Lab (Engine, T-s, Trade-offs, Map, Mission, Detective) and the four hands-on exercises are in place. The model passes its 212-check self-test (`index.html#selftest`).

Revision 2 changes:

- The 3D stage now uses the knowledge tree's renderer, and the engine stays in frame at every width.
- The flat fallback is a full blueprint section.
- Every lesson step moves the engine to the part it talks about.
- New Go-deeper interactives in c7, c10, c11 and c13.
- Sources are given for the real-engine figures.

## How to use

- Open `index.html` in any modern browser. No install and no server needed. It loads three.js r147 from jsDelivr for the 3D engine. Without network or WebGL it falls back to a 2D blueprint section, and everything else still works.
- Start with the intro (drag the bypass ratio), then follow Act I to IV. The level button (top right) sets how deep each lesson goes; Hook and Intuition always show.
- Ticking "Mark as learned" writes to the knowledge tree's progress (`jet-tree-learned`), so ticks show in both places. "Knowledge tree" goes back to `../../knowledge-tree/index.html#module-C`.
- Deep links: `#c1` to `#c13`, `#c7-maths` (a step), `#lab`, `#lab-ts`, `#lab-tradeoffs`, `#lab-map`, `#lab-mission`, `#lab-detective`, `#handson`.
- Test switches: `#nogl` (2D view), `#rm` (reduced motion), `#theme-light`, `#theme-dark`, `#selftest` (model validation table).
- Hands-on: see `exercises/README.md`.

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

- `index.html`: the module's learning page (one self-contained file, about 460 KB). The 3D engine is generated in code from the cycle numbers; there are no model files to load.
- `models/cycle-model.js`: the page's cycle library as a standalone file (CYC design and off-design, MAP compressor map and transients, MIS mission and sizing, GPA estimator). Runs in Node: `node -e "console.log(require('./models/cycle-model.js').CYC.selfTest().failed)"`.
- `exercises/`: worksheets, starters and solutions:
  - `README.md`
  - `01_build_a_turbofan.md`, `turbofan_cycle.py`, `reference_values.json`
  - `02_pycycle_rebuild.md`, `pycycle_turbofan_starter.py`
  - `03_kitchen_table_experiments.md`
  - `04_engine_detective.md`, `gpa_starter.py`, `gpa_cases.csv`
  - `solutions/`: `turbofan_cycle_solution.py` (plus `carpet.png`, `ts_diagram.png`), `pycycle_turbofan_solution.py`, `gpa_solution.py` (plus `gpa_case1_trend.png`)
- `assets/`: empty for now.

Follow the course style guide in the root README.
