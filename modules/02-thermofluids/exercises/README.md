# Thermofluids exercises

You have played with the Rig. Now build it. These notebooks walk you from four lines of Python to a working nozzle CFD code, then hand you the real tools the industry uses. Do them in order or jump to the one your lesson pointed at. Every one has a worked solution; try for ten honest minutes before you open it.

## What you need

- Python 3.9 or newer, with `numpy` and `matplotlib`: `pip install numpy matplotlib jupyter`
- Optional, for the marked cells in 01 and 07 only: `pip install cantera`. If it is missing, those cells say so politely and the rest still runs.
- No SciPy anywhere. When a root needs finding you write the bisection yourself (twelve lines); writing it is part of the lesson.
- Exercise 06 runs outside Python: SU2 and OpenFOAM. Its own file explains how to install them.

Open a notebook with `jupyter lab` from this folder (or straight on GitHub, which renders them). Each task ends with a `check(...)` cell that prints **Correct**, or a hint telling you whether you are high or low and by how much.

## The exercises

| # | Exercise | Lessons | Level | Time | What you build |
|---|---|---|---|---|---|
| 00 | [The kitchen table](00-kitchen-table.md) | t4, t5, t1, t2, t11, t9, t6, t7 | Beginner | 40 min | Seven experiments with paper, a spoon, a pump, a rubber band, a tap and a cup of tea. No computer. |
| 01 | [Gas properties](01-gas-properties.ipynb) | t3, t1 | Intermediate | 60 min | NASA polynomials for air, $c_p$ and $\gamma$ from 200 to 2,200 K, enthalpy and entropy by hand, a real-air compressor; then Cantera. |
| 02 | [Isentropic tables](02-isentropic-tables.ipynb) | t8 | Advanced | 60 min | Rebuild NACA 1135, invert the area ratio by bisection, size a turbine nozzle throat with the mass-flow function. |
| 03 | [Shocks and the nozzle](03-shocks-and-nozzle.ipynb) | t9, t8 | Advanced to PhD | 90 min | Normal and oblique shocks, a converging-diverging nozzle solver for any back pressure, supersonic inlet design, shock diamonds. |
| 04 | [Fanno and Rayleigh](04-fanno-rayleigh.ipynb) | t10 | Advanced | 60 min | Ducts with friction and with heat, both lines on a T-s chart, combustor pressure loss, thermal choking. |
| 05 | [Nozzle CFD](05-nozzle-cfd.ipynb) | t12 | Graduate | 90 min | The page's quasi-1D finite-volume solver in NumPy, a grid study, Richardson extrapolation and GCI. |
| 06 | [SU2 and OpenFOAM nozzle](06-su2-openfoam-nozzle.md) | t12, t7, t14 | Graduate to PhD | half a day | The same nozzle in two industrial CFD codes: Euler, then viscous with SST, honest residuals, a three-mesh GCI. |
| 07 | [Exergy audit](07-exergy-audit.ipynb) | t13, t2 | Advanced, PhD open task | 75 min | A turbofan station by station, the loss waterfall from $T_0\Delta s$, sweeps of pressure ratio and turbine temperature, then real air. |
| 08 | [Boundary layer by Thwaites](08-boundary-layer-thwaites.ipynb) | t6, t11 | Graduate | 60 min | Blasius thickness, Thwaites' integral, where a slowing boundary layer separates, and how tripping it saves it. |

Worked solutions are in [solutions/](solutions/), one per notebook. Each repeats the task, shows the code and the plot, and says in a few sentences what the result means.

## For maintainers

- The `.py` files in [src/](src/) are the source of truth, in percent format (`# %%` cells). Edit those, then run `python3 make_notebooks.py` to regenerate the `.ipynb` files (standard library only; `python3 make_notebooks.py 01 07` for just some).
- `python3 check_all.py` runs every solution headless with `TF_CHECK_STRICT=1`, so any check value that drifts from the page's numbers fails loudly. Add `--notebooks` to execute the generated notebooks too (needs `nbclient` and `ipykernel`). It must pass before the module ships.
- `src/_style.py` gives every notebook the page's look (cold `#3b82f6`, hot `#ff4f00`, metal `#8a8f98`, the temperature colormap `breath`, 14 pt text) and the shared `check`, `bisect` and `summary` helpers.
