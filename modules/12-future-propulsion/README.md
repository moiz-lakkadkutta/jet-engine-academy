# Future propulsion

Status: first version shipped (all 13 concepts, two capstones, two notebooks). Polishing in progress.

**Open [`index.html`](index.html) in a browser to start.** It opens with the hook ("Make the fan bigger"), then follows the route n1, n2, n3, n11, n5, n4, n12, n6, n7, n8, n9, n10, n13. Ticks sync with the knowledge tree.

## Scope

Where the field is heading: climate targets, ultra-high-bypass geared fans, open fan, hybrid-electric power trains and electric machines, hydrogen combustion and cryogenic tanks, fuel cells, intercooled and recuperated cycles, distributed propulsion, pressure-gain and rotating-detonation combustion, hypersonic combined cycles, and design optimisation under uncertainty. 3D: open fan against turbofan, a rotating detonation wave. Practical: a trade study of a hybrid-electric regional aircraft.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| n1 | Climate targets & roadmaps | Intermediate | b1 |  |
| n2 | Geared & ultra-high-bypass fans | Advanced | a11, c6 |  |
| n5 | Electric machines & power electronics | Advanced | f4 |  |
| n3 | Open rotor & open fan | Graduate | n2, i10 |  |
| n4 | Hybrid-electric propulsion | Graduate | k9, c9 | yes |
| n6 | Hydrogen combustion | Graduate | b9 |  |
| n7 | Cryogenic hydrogen systems | Graduate | h2 |  |
| n8 | Fuel cells | Graduate | b2, n5 |  |
| n11 | Intercooled & recuperated cycles | Graduate | c6, h2 |  |
| n12 | Distributed propulsion | Graduate | i7, n4 |  |
| n9 | Pressure-gain & detonation combustion | PhD / research | b5, t9 |  |
| n10 | Hypersonic & combined cycles | PhD / research | a7, i2 |  |
| n13 | MDO & uncertainty quantification | PhD / research | f13, c9, f7 | yes |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser; built from `source/` with `node source/build.js`)
- `source/`: page source (core, scenes, concepts, styles), build script and headless tests; see `BUILD-NOTES.md`
- `DESIGN-SPEC.md`: the full design spec, teaching copy and sources
- `models/`: 3D model scripts or glTF files
- `exercises/`: `hybrid_trade_study.ipynb` (capstone A), `mdo_bypass_ratio.ipynb` (capstone B), kitchen-table experiments in `exercises/README.md`
- `assets/`: images, data files

Follow the course style guide in the root README.
