# Foundations: practical work

Everything here runs on a laptop with Python 3.11 or newer. Every notebook runs top to bottom in a few seconds.

## Set up (once)

```bash
cd modules/00-foundations/exercises
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
jupyter lab
```

**Colab instead?** Upload the `exercises/` folder (or clone the course repository) and open a notebook; the first cell finds the `jetlab` folder by walking up from the notebook's own folder, so keep the layout as it is.

## Order

| # | Notebook | Tools | Level | Time |
|---|---|---|---|---|
| 1 | `F01_units_and_isa.ipynb` | f1, f9 | Beginner | 45 min |
| 2 | `F02_calculus_fuel_and_thrust.ipynb` | f2 | Beginner | 40 min |
| 3 | `F03_vectors_velocity_triangles.ipynb` | f3 | Intermediate | 45 min |
| 4 | `F04_spool_up_ode.ipynb` | f4, f8 | Intermediate | 50 min |
| 5 | `F05_blade_vibration_campbell.ipynb` | f6 | Intermediate | 50 min |
| 6 | `F06_weibull_fleet.ipynb` | f7 | Intermediate | 60 min |
| 7 | `F07_newton_area_mach.ipynb` | f8 | Advanced | 50 min |
| 8 | `F08_optimise_gradient_adjoint.ipynb` | f13 | Advanced | 60 min |
| 9 | `F09_stress_tensor_mohr.ipynb` | f11 | Graduate | 50 min |
| 10 | `F10_heat_equation_fft.ipynb` | f12 | Graduate | 60 min |
| 11 | `F11_capstone_fan_blade_review.ipynb` | all | Intermediate to Advanced | 60 min |

Then the CAD worksheet, `cad/blade_and_disc.md` (f10, about 2 hours), and any of the six kitchen-table experiments in `experiments/kitchen_table.md`.

## How the tasks work

Each task is a code cell that ends with

```python
answer = None   # replace None with your calculation
check("F04.1", answer)
```

`check` prints **Right.** or a specific hint. It recognises the classic slips (diameter for radius, a missing 2π, kPa for MPa, ...) and names them.

**Solutions are hidden twice.** Under every task there is a collapsed **Show a worked solution** block; try first, then open it. The `solutions/` folder has the same notebooks fully worked and run, with all outputs.

## What's inside

```
jetlab/                 the course's own small library; every later module adds to it
  units.py              lbf_to_N, lbh_to_kgs, rpm_to_rads, ft_to_m, degC_to_K, check_units
  atmosphere.py         isa(h) -> T, p, rho, a (0 to 20 km)
  gasdyn.py             speed_of_sound, area_ratio, mach_from_area_ratio
  numerics.py           newton, bisect, euler, rk4, trapz_cumulative, deriv
  checks.py             check("F0x.n", answer)
tests/test_jetlab.py    pytest: the golden numbers the web page uses
data/                   SYNTHETIC teaching data and the scripts that make it
  fleet_removals.csv    120 engines, Weibull(beta 2.6, eta 18,000) with censoring  (make_fleet.py)
  egt_margin.csv        one engine, 400 flights of EGT margin with a wash step     (make_egt.py)
F01 ... F11 .ipynb      the notebooks (clean)
solutions/              the same notebooks, worked and executed
cad/                    blade_and_disc.md, dimensions.csv, section_coordinates.py (+ the section CSVs it writes)
experiments/            kitchen_table.md: six experiments with safety notes
_make_notebooks.py      the single source the notebooks are generated from
```

**About the data.** Both CSV files are invented for teaching by the scripts next to them, with fixed random seeds. They are not from any real fleet or engine. For real run-to-failure data, module O uses NASA's C-MAPSS turbofan degradation set.

## For maintainers

```bash
python _make_notebooks.py --execute    # regenerate every notebook from one source and run them all
python -m pytest -q                    # 137 tests: library, answer checker, data reproducibility
python data/make_fleet.py && python data/make_egt.py
python cad/section_coordinates.py
```

`_make_notebooks.py --execute` stops with an error if any worked solution fails its own `check`.
