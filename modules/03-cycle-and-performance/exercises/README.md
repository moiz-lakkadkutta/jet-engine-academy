# Module C hands-on track

Four exercises that take you from "I can read a T-s diagram" to "I wrote a cycle model, checked it against NASA's code, and used it to find a worn part".

| # | File | Concepts | Level | Time | You need |
|---|---|---|---|---|---|
| 1 | `01_build_a_turbofan.md` + `turbofan_cycle.py` | c1 to c6 | Intermediate to Advanced | 3 to 5 h | Python, numpy, matplotlib |
| 2 | `02_pycycle_rebuild.md` + `pycycle_turbofan_starter.py` | c12 | Advanced | about 3 h | exercise 1, openmdao, om-pycycle |
| 3 | `03_kitchen_table_experiments.md` | c1, c2, c3, c5, c10 | Intermediate | about 1 h each | a balloon, string, a bicycle pump |
| 4 | `04_engine_detective.md` + `gpa_starter.py` + `gpa_cases.csv` | c11 | Graduate | about 3 h | exercise 1 (or its solution) |

Do them in order; exercise 3 fits anywhere.

## Set-up

```
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install numpy matplotlib
pip install openmdao om-pycycle    # exercise 2 only; check the pyCycle README for the current install line
pip install "numpy<2.3"            # pyCycle 4.4.0 does not run with numpy 2.5
```

The `.py` files use the "percent" cell format (`# %%`): run them as scripts, or open them as notebooks in VS Code, Jupyter (with Jupytext) or Colab.

## Checking your work

`reference_values.json` holds validation cases A, B, D, I, J and K from the page's model, with inputs and expected outputs.
The page's own self-test (`index.html#selftest`) checks the same numbers. Run `python turbofan_cycle.py` after each step;
`check()` stops at the first mismatch and gives a hint.

## Solutions

`solutions/` holds a complete answer to each exercise. Try each step for 20 minutes before you open it.

- `turbofan_cycle_solution.py`: matches the page within 0.5% on every case (92 checks); writes `carpet.png` and `ts_diagram.png`.
- `pycycle_turbofan_solution.py`: tested with om-pycycle 4.4.0, openmdao 3.45.2, numpy 2.2.6, TABULAR thermo.
- `gpa_solution.py`: the influence matrix, the six cases solved, and `gpa_case1_trend.png`.

Each worksheet links back to its concepts on the page (`../index.html`).
