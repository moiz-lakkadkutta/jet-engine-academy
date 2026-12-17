# Course QA status

Written by `node tools/qa/qa.mjs status` from the latest reports in `/Users/moizp/jet/qa-baselines/reports` (2026-12-13 16:06 UTC). Tier 1: headless SwiftShader, deterministic (tools/qa/README.md). Tier 2: real GPU, 3D pages, conductor only.

Report-only notes (legacy pages are not expected to pass these yet): layout = small text / small controls / views with more than one sheet open.

| Page | Folder | Build | Last tier 1 | Last tier 2 | Report-only notes |
|---|---|---|---|---|---|
| Course hub | `hub` | migrated | pass at 25b2c864, 2026-12-13 | n/a (no 3D) |  |
| Knowledge tree | `knowledge-tree` | migrated | pass at 25b2c864, 2026-12-13 | not run |  |
| Experimental engines lab | `simulator/experimental` | migrated | FAIL (layout) at 25b2c864, 2026-12-13 | not run |  |
| Engine Workshop (sandbox) | `simulator/sandbox` | migrated | FAIL (layout) at 25b2c864, 2026-12-13 | not run |  |
| Foundations: maths, physics & computing | `modules/00-foundations` | legacy | FAIL (pixels) at 25b2c864, 2026-12-13 | not run | layout 0/5/0 |
| How jet engines work: architectures & history | `modules/01-architectures-and-history` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/5/0 |
| Thermofluids: thermodynamics, fluids & gas dynamics | `modules/02-thermofluids` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/23/8; moves under reduced motion |
| Cycle analysis & engine performance | `modules/03-cycle-and-performance` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/25/0 |
| Inlets, nozzles, installation & acoustics | `modules/04-inlets-nozzles-acoustics` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/38/0 |
| Turbomachinery aerodynamics | `modules/05-turbomachinery` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/2/0 |
| Combustion, fuels & emissions | `modules/06-combustion-fuels-emissions` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/10/0 |
| Heat transfer, cooling & secondary air | `modules/07-heat-transfer-and-cooling` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/7/0 |
| Materials & manufacturing | `modules/08-materials-and-manufacturing` | legacy | FAIL (pixels) at 25b2c864, 2026-12-13 | not run | layout 10/12/0; moves under reduced motion |
| Mechanical design, structures & rotordynamics | `modules/09-structures-and-rotordynamics` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/18/0 |
| Controls, sensors & engine systems | `modules/10-controls-sensors-systems` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/5/0; moves under reduced motion |
| Testing, certification, operations & MRO | `modules/11-testing-certification-mro` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/6/0 |
| Future propulsion | `modules/12-future-propulsion` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/40/0 |
| Engine Lab | `simulator/lab` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 41/43/0 |
| Engine Workbench | `simulator/workbench` | migrated | pass at 25b2c864, 2026-12-13 | n/a (no 3D) |  |
| Life Lab | `simulator/life` | legacy | pass at 25b2c864, 2026-12-13 | not run | storage-off fails; layout 0/33/0 |
| Transients lab | `simulator/transients` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 36/30/0; moves under reduced motion |
| Shape Lab | `simulator/shape-lab` | legacy | pass at 25b2c864, 2026-12-13 | not run | layout 0/35/0 |
