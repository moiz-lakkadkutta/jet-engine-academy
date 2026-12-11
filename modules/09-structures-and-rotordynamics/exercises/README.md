# Module S exercises: structures and rotordynamics

Ten Python exercises in route order, a CalculiX disc, and six kitchen-table experiments.

- Python 3, **numpy and matplotlib only** (plus the standard library).
- Each `exNN_*.py` is a scaffold: a docstring with the goal, five lines of background, the tasks and the
  numbers to check against, and `# TODO` blocks that raise `NotImplementedError` until you fill them in.
- Each solution in `solutions/` runs end to end, prints the numbers below, and saves one PNG in `out/`.
  Solutions run headless (matplotlib's Agg backend).
- **Open a solution only after you have tried.** Ten honest minutes of being stuck is where the learning happens.

```bash
cd exercises
python ex01_centrifugal_stress.py                      # your version (raises NotImplementedError until done)
python solutions/ex01_centrifugal_stress_solution.py   # the worked solution
```

## In route order

| # | File | Concept | Level | Time | The solution prints |
|---|---|---|---|---|---|
| 1 | `ex01_centrifugal_stress.py` | s1 Centrifugal stress | 2 Intermediate | 60 min | ring burst 463 / 410 / 374 / 450 / 968 m/s; blade root 350.1 MPa uniform, 206.6 MPa at k = 0.3; IN718 disc bore 1,055, rim 281, average 546 MPa, burst 23,797 rpm; k = 0.51 for 250 MPa |
| 2 | `ex02_fe_bar_convergence.py` | s2 Finite elements | 3 Advanced | 90 min | linear root errors -41.46, -16.46, -7.16, -3.32, -1.59, -0.78%; quadratic +8.54, +2.13, +0.53, +0.13%; orders 1.03 and 2.00; tapered root 227.1 MPa, tip errors +10.24, +3.06, +0.81, +0.21% |
| 3 | `ex03_goodman_miner.py` | s3 Fatigue | 3 Advanced | 45 min | 289 MPa allowable at 400 MPa mean; 6.18e5 cycles = 8.6 min at 1,200 Hz; Miner 21,346 flights, take-off cycle 99.95% of the damage |
| 4 | `ex04_campbell_tap_test.py` | s5 Blade vibration | 3 Advanced | 60 min | peaks 20.4 / 127.7 / 357.7 Hz (beam theory the same); 1F at 5,000 rpm 171.6 Hz; crossings 4EO 1,796, 3EO 2,589, 2EO 5,389 rpm |
| 5 | `ex07_larson_miller.py` | s4 Creep | 4 Graduate | 40 min | 4,101 h at 950 C; 2,122 h at 965 C (x1.93); damage 8.42e-4 per flight, shares 59 / 35 / 6%; 20 C derate x1.46 |
| 6 | `ex08_paris_inspection.py` | s11 Fracture | 4 Graduate | 60 min | a_c 7.64 mm; 30,957 flights (numeric +0.00%); interval 15,478; 48% of life below 1 mm; x0.73 / x1.54 / x1.15 / x0.50 |
| 7 | `ex05_jeffcott.py` | s6 Rotordynamics | 4 Graduate | 60 min | A/e 10.000 and 90 deg at r = 1; peak 10.013 at r = 1.0025; run-up alpha 0.01 peak 7.78 at r = 1.173; alpha 0.0005 peak 10.00 |
| 8 | `ex06_transfer_matrix.py` | s6 Rotordynamics | 4 Graduate | 90 min | bare shaft 5,946 and 23,786 rpm (analytic the same); with 20 kg disc 3,124 rpm, second unchanged |
| 9 | `ex09_monte_carlo_lifing.py` | s12 Probabilistic lifing | 5 PhD | 90 min | median 30,945; B0.1 8,425 (bootstrap 8,250 to 8,579); halved scatter B0.1 16,310; one inspection cuts failures before 20,000 flights from 14.6% to 0.46% |
| 10 | `ex10_mistuning.py` | s13 Mistuning | 5 PhD | 2 h | tuned peak 248.5; AF 1.19 / 1.33 / 1.45 / 1.45 / 1.40 at 0.25 / 0.5 / 1 / 2 / 5%; 40 random wheels median 1.35; Whitehead 2.95; damper peaks 250 / 13 / 12 / 36 / 218 |

Also:

- `calculix/`: the flat IN718 disc in CalculiX (level 3, 2 h): `make_mesh.py`, `disc.inp` and a README
  with every card explained, six tasks and a table to fill in.
- `kitchen-table.md`: six experiments (bucket swing, ruler tap test, paperclip fatigue, coin on a
  spinner, honey damper, bike gears), each with safety notes. Levels 1-2.
- `data/make_tap_data.py` writes `data/ruler_tap.csv` (a synthetic 0.5 s tap of a 200 mm steel ruler at
  8 kHz, seeded). Run it again any time; the file comes out the same.
- `out/` collects the PNGs the solutions save (kept empty in git apart from `.gitkeep`).

The page's numbers and these scripts come from the same formulas, so if a number on the page and a
number here disagree, one of them has a bug: please report it.
