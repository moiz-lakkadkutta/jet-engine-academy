# Materials & manufacturing

**Status: built.** Open `index.html` in any modern browser. It works from `file://` and needs no server. The only things it loads from the network are three.js r147 (cdn.jsdelivr.net) and Google Fonts. If WebGL or the CDN is unavailable, the page falls back to a flat 2D stage, and the lessons are the same.

## The idea: "Zoom in until you can see why"

A turbine blade works in gas hotter than its own melting point. The page's stage zooms through six sizes: engine (1 m), blade (10 cm), grains (1 cm), skin (0.1 mm), cubes (1 µm) and atoms (1 nm). At each size you meet one of the tricks that keep the blade alive: cooling, the single crystal, the ceramic coat and the γ′ cubes. A lesson sheet holds all 14 concepts. Each concept has seven steps: Hook, Feel it, In the engine, Maths, Try it, Deeper and Check. The 14 concepts are spread over eight acts: Start, Metals, Hot, Light, Making, Trusting, Use it and Practise.

## What's inside

| Part | What it does |
|---|---|
| Stage | A 3D zoom over six levels, with a scrubbable scale rail and six stop captions. Each level has its own hands-on controls: part families, cooling and coating, grain type, coat thickness, γ′ fraction and rafting, and "Slip it" on the atoms. The flat 2D fallback draws the same six plates. |
| 14 concepts | All the copy and quizzes from the spec. A quiz passes at 2 of 3, or 4 of 5 for x2. Progress is shared with the knowledge tree through `jet-tree-learned`. |
| Sim A | Tensile test machine: eight materials, pin and compare, per-kg view, true stress and Considère, and an "extract the properties" exercise. |
| Sim B | Creep rig and Larson-Miller: three stages of creep, a draggable master curve, a test planner and a 10,000 h challenge. |
| Sim C | Fatigue lab, in three parts. Paperclip (Coffin-Manson, where you can add your own kitchen data). S-N and Goodman. Paris crack growth with beach marks, striations and a three-round reading game. |
| Sim D | γ′ slip-plane model (cutting, looping and lanes; anti-phase boundary (APB), Kear-Wilsdorf locks, Orowan loops), plus the yield-anomaly curve. |
| Sim E | Lost-wax casting in 12 steps, and grain competition on a 160×220 grid. Three modes (equiaxed, directional, single crystal), with a G–v map, stray-grain, freckle and corner defects, and a challenge to cast in under 20 minutes. |
| Sim F | Coating stack: the temperature profile through gas, TBC, TGO, bond coat, metal and coolant. The TBC slider also drives stage level 3. |
| Sim G | Ashby charts with a draggable index line, constraints and three challenges, plus specific strength against temperature. |
| Sim H | NDT game: five parts and four tools (penetrant, eddy current, ultrasound, X-ray) on a time budget. Ends with probability-of-detection (POD) curves, a₉₀/₉₅ and real accident cases. |
| Sim I | Materials map of the engine (lights each part on the stage), plus eight "You choose" rounds. |
| Minis | Crystal cells, the dislocation "ruck in the carpet", the Hall-Petch dial, a recipe card, four slow killers, the TGO clock, "diagnose the blade", CMC crack deflection, titanium microstructures, ply angles, containment energy, three process cards, "route the part", dual-microstructure heat treatment, a powder-bed printer, an AM process map, a CALPHAD free-energy curve and an alloy designer. |
| Use it | Three case files with commit-before-reveal steps: sizing a turbine blade, estimating a disc's life, and planning an inspection. Each has a verdict stamp and a "What a real team would add" note. |
| Practise | Four notebooks and four kitchen-table experiments (below). |
| Threads | An analogy table (27 rows), a thread of 13 surprises, a glossary of about 115 terms (search and tooltips) and a Sources fold. |

### Settings, keys and links

- **Settings and progress:** level filter (Beginner to PhD), light, dark or system theme, and progress. Keys:
  - `/`: search
  - `L`: level
  - `T`: theme
  - `[` and `]`: zoom
  - `Esc`: close
- **Hash switches:**
  - Open a concept: `#x3`, or a step within it: `#x2/try`
  - Zoom stop: `#z=4`
  - Open a simulator lab: `#lab=creep`
  - Open a sheet: `#use`, `#practise`
  - Theme: `#theme=dark`
  - Force the flat 2D stage: `#nogl`
  - Reduced motion: `#rm`
  - Level: `#level=5`

## Folder layout

- `index.html`: the built page, about 370 KB, self-contained (inline CSS and JS).
- `src/`: page source in parts (`00-head.html`, `10-style.css`, `20-body.html`, `40-data.js` course copy and data, `50-core.js`, `60-shell.js`, `70`–`74` simulators, minis and case files, `80-stage3d.js`, `81-flat.js`, `90-boot.js`).
- `build.py`: assembles `src/` and `models/x-sims.js` into `index.html`. Run `python3 build.py`.
  - If `terser` is on your PATH, or set as `$TERSER`, it minifies the JS (about 370 KB).
  - Otherwise, or with `--plain`, it writes a readable build (about 460 KB).
- `models/x-sims.js`: every simulator model as pure functions, with no DOM. `node models/test-x-sims.js` runs 45 checks against the spec's numbers.
- `exercises/`:
  - `01_tensile_analysis`, `02_larson_miller_life`, `03_materials_selection` and `04_crack_growth`. Each comes as a student `.ipynb` and a `_solutions.ipynb`.
  - `make_data.py` writes the seeded datasets to `assets/`.
  - `build_notebooks.py` regenerates the notebooks; add `--run` to execute the solutions as a check.
  - `kitchen/`: four printable experiment worksheets (paperclip fatigue, dye penetrant, growing grains, creep at home), each with safety notes.
- `assets/`: CSV data (`tensile_*.csv`, `creep_cmsx4_like.csv`, `materials.csv`, `materials_hot_strength.csv`).

The notebooks need only numpy, pandas and matplotlib.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| x1 | Materials science basics | Beginner | f1 | minis, kitchen grains |
| x2 | Mechanical properties | Intermediate | x1, f5 | Sims A–C, notebooks 01–02, paperclip and creep at home |
| x3 | Nickel superalloys | Advanced | x2 | Sim D, recipe card |
| x5 | Coatings | Advanced | x3 | Sim F, TGO clock |
| x6 | Titanium alloys | Advanced | x2 | Sim G, notebook 03 |
| x8 | Polymer composite fan blades & cases | Advanced | x2 | plies, containment |
| x10 | Forging, casting & machining | Advanced | x2, f10 | 12 steps, route the part |
| x11 | Additive manufacturing | Advanced | x10 | printer, process map |
| x12 | Non-destructive testing | Advanced | x2 | Sim H, notebook 04, dye penetrant |
| x4 | Single-crystal & DS casting | Graduate | x3 | Sim E |
| x7 | Ceramic matrix composites | Graduate | x2 | crack deflection |
| x9 | Powder-metallurgy discs | Graduate | x3 | dual microstructure |
| x13 | Oxidation, corrosion & degradation | Graduate | x3 | diagnose the blade |
| x14 | Alloy design & ICME | PhD / research | x3, x9 | CALPHAD, alloy designer |

All numbers are typical teaching values or illustrative models, and they are labelled as such on the page. Real design uses certified data. Follow the course style guide in the root README.
