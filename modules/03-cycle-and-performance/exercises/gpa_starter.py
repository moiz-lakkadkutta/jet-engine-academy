# %% [markdown]
# # Exercise 4 starter: engine detective (gas path analysis)
#
# Worksheet: 04_engine_detective.md. Concept c11.
# You need your exercise 1 model with off_design(d, M, h, T4, mod=...) working. If you have not built
# off-design, use the solution's: it is imported below as a fallback.
# Solution: solutions/gpa_solution.py (try for 20 minutes first).

# %%
import csv
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    from turbofan_cycle import design_point, off_design, CFM, bis  # your own, if complete
    design_point({"M": 0.8, "h": 10668, "BPR": 5.3, "FPR": 1.65, "LPR": 2.3, "OPR": 30, "T4": 1430, "W": 150})
except Exception:
    sys.path.insert(0, os.path.join(HERE, "solutions"))
    from turbofan_cycle_solution import design_point, off_design, CFM, bis  # noqa: F401

FAULTS = [("Fan efficiency -1 pt", {"ep_f": -0.01}), ("Booster efficiency -1 pt", {"ep_b": -0.01}),
          ("HPC efficiency -1 pt", {"ep_c": -0.01}), ("HPT efficiency -1 pt", {"ep_ht": -0.01}),
          ("LPT efficiency -1 pt", {"ep_lt": -0.01}), ("HPT capacity +1%", {"K4": 0.01}),
          ("LPT capacity +1%", {"K45": 0.01})]
MEAS = ["dEGT_K", "dWf_pct", "dN2_pct", "dT3_K", "dp3_pct"]
SIGMA = np.array([3.0, 0.3, 0.1, 1.5, 0.3])   # one-flight noise of each measurement

D = design_point(CFM)


# %% Step 1: hold N1 constant
def at_n1(mod=None, n1=1.0):
    """Run off_design at M 0.8, 10,668 m with faults `mod`, choosing T4 (bisect between 1200 and 1700 K)
    so that the returned N1 equals n1. That is what the pilot's thrust lever does: it sets N1."""
    raise NotImplementedError


# %% Step 2: the influence matrix
def influence():
    """Return H (5 x 7): column j = measurement deltas (EGT K, fuel %, N2 %, T3 K, p3 %) for fault j.
    Expected (spec case L): the HPC column is about +11.1 K, +0.04 %, +0.56 %, +4.5 K, -0.87 %."""
    raise NotImplementedError


# %% Step 3: read the cases
def read_cases(path=os.path.join(HERE, "gpa_cases.csv")):
    data = {}
    with open(path) as fh:
        for row in csv.DictReader(fh):
            data.setdefault(int(row["case"]), []).append([float(row[m]) for m in MEAS])
    return {k: np.array(v) for k, v in data.items()}


# %% Step 4: estimate
def estimate(H, y, prior=None):
    """Weighted least squares with weights 1/SIGMA^2. prior=None: minimum-norm (np.linalg.pinv).
    prior=s: add the penalty |x|^2 / s^2 (a Gaussian prior). Return the 7 fault sizes."""
    raise NotImplementedError


if __name__ == "__main__":
    try:
        H = influence()
        for k, Y in read_cases().items():
            print(k, np.round(estimate(H, Y.mean(axis=0), prior=1.0), 2))
    except NotImplementedError:
        print("Start with at_n1(), then influence(), then estimate().")
