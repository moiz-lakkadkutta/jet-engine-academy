# %% [markdown]
# # Exercise 4 solution: engine detective (gas path analysis)
#
# Worksheet: 04_engine_detective.md. Concept c11; the page's Lab > Detective uses the same idea.
# Run:  python gpa_solution.py      (needs numpy; matplotlib for the plot)
#
# 1. Build the influence matrix H by perturbing the exercise 1 model at the CFM56-7B-like cruise point,
#    holding N1 constant (bisect T4 until N1 matches the baseline).
# 2. Read ../gpa_cases.csv: six engines, each with 20 noisy flights of measurement deltas.
# 3. Estimate the faults with least squares (minimum norm), then with a prior (MAP / ridge).
# 4. Compare with the true faults (listed at the bottom of this file, not in the CSV).

# %%
import csv
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from turbofan_cycle_solution import design_point, off_design, bis, CFM  # noqa: E402

FAULTS = [("Fan efficiency -1 pt", {"ep_f": -0.01}), ("Booster efficiency -1 pt", {"ep_b": -0.01}),
          ("HPC efficiency -1 pt", {"ep_c": -0.01}), ("HPT efficiency -1 pt", {"ep_ht": -0.01}),
          ("LPT efficiency -1 pt", {"ep_lt": -0.01}), ("HPT capacity +1%", {"K4": 0.01}),
          ("LPT capacity +1%", {"K45": 0.01})]
MEAS = ["dEGT_K", "dWf_pct", "dN2_pct", "dT3_K", "dp3_pct"]
SIGMA = np.array([3.0, 0.3, 0.1, 1.5, 0.3])      # one-flight measurement noise, same units as MEAS

D = design_point(CFM)
M, H_ALT = 0.8, 10668


def at_n1(mod=None, n1=1.0):
    """Off-design at cruise with faults `mod`, with T4 bisected so that N1 equals n1."""
    T4 = bis(lambda t: off_design(D, M, H_ALT, t, mod=mod)["N1"] - n1, 1200, 1700, 40)
    return off_design(D, M, H_ALT, T4, mod=mod)


def deltas(o, b):
    return np.array([o["T45"] - b["T45"], (o["Wf"] / b["Wf"] - 1) * 100, (o["N2"] / b["N2"] - 1) * 100,
                     o["T3"] - b["T3"], (o["p3"] / b["p3"] - 1) * 100])


def influence():
    base = at_n1()
    return np.array([deltas(at_n1(m), base) for _, m in FAULTS]).T, base   # 5 x 7


def make_cases(H, path, seed=11):
    """How gpa_cases.csv was made: true fault vector x, measurement = H x + noise, 20 flights each."""
    rng = np.random.default_rng(seed)
    truth = []
    with open(path, "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["case", "flight"] + MEAS)
        for i, (k, size) in enumerate([(2, 1.5), (0, 1.0), (3, 1.2), (6, 1.5), (4, 1.0), (2, 0.8)]):
            x = np.zeros(7)
            x[k] = size
            if i == 5:
                x[3] = 0.6       # case 6: two faults at once
            truth.append(x)
            for fl in range(20):
                y = H @ x + rng.normal(0, SIGMA)
                w.writerow([i + 1, fl + 1] + [f"{v:.3f}" for v in y])
    return truth


def read_cases(path):
    data = {}
    with open(path) as fh:
        for row in csv.DictReader(fh):
            data.setdefault(int(row["case"]), []).append([float(row[m]) for m in MEAS])
    return {k: np.array(v) for k, v in data.items()}


def estimate(H, y, prior=None):
    """Weighted least squares. prior=None: minimum-norm solution. prior=s: MAP with x ~ N(0, s^2)."""
    W = np.diag(1 / SIGMA ** 2)
    if prior is None:
        return np.linalg.pinv(np.sqrt(W) @ H) @ (np.sqrt(W) @ y)
    A = H.T @ W @ H + np.eye(H.shape[1]) / prior ** 2
    return np.linalg.solve(A, H.T @ W @ y)


# The answers (fault sizes in points of efficiency or percent of capacity, in FAULTS order)
TRUE_FAULTS = [np.array(v, dtype=float) for v in [
    [0, 0, 1.5, 0, 0, 0, 0],
    [1.0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1.2, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1.5],
    [0, 0, 0, 0, 1.0, 0, 0],
    [0, 0, 0.8, 0.6, 0, 0, 0],
]]


if __name__ == "__main__":
    H, base = influence()
    np.set_printoptions(precision=2, suppress=True)
    print("Influence matrix at fixed N1 (rows: faults; columns: " + ", ".join(MEAS) + ")")
    for (name, _), col in zip(FAULTS, H.T):
        print(f"  {name:26}" + "".join(f"{v:8.2f}" for v in col))
    path = os.path.join(HERE, "..", "gpa_cases.csv")
    if not os.path.exists(path):
        make_cases(H, path)
    truth = TRUE_FAULTS
    cases = read_cases(path)
    print("\nEstimates from the mean of 20 flights (largest bar in brackets)")
    for k, Y in cases.items():
        y = Y.mean(axis=0)
        x_ls, x_map = estimate(H, y), estimate(H, y, prior=1.0)
        t = truth[k - 1]
        print(f"  case {k}: truth  " + " ".join(f"{v:5.2f}" for v in t) + f"   [{FAULTS[int(np.argmax(np.abs(t)))][0]}]")
        print(f"          min-norm " + " ".join(f"{v:5.2f}" for v in x_ls) + f"   [{FAULTS[int(np.argmax(np.abs(x_ls)))][0]}]")
        print(f"          prior 1  " + " ".join(f"{v:5.2f}" for v in x_map) + f"   [{FAULTS[int(np.argmax(np.abs(x_map)))][0]}]")
    print("\nWhy the estimates smear: 5 measurements, 7 unknowns. Several faults leave nearly the same fingerprint")
    print("(compare the HPT efficiency and HPT capacity rows), so only a prior or more sensors can tell them apart.")
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        Y = cases[1]
        fig, ax = plt.subplots(figsize=(7, 4))
        ax.plot(range(1, 21), Y[:, 0], "o", label="EGT delta, each flight")
        ax.plot(range(1, 21), np.cumsum(Y[:, 0]) / np.arange(1, 21), "-", label="running mean")
        ax.set_xlabel("flight")
        ax.set_ylabel("EGT delta (K)")
        ax.set_title("Case 1: noise shrinks as 1/sqrt(n)")
        ax.legend()
        fig.tight_layout()
        fig.savefig(os.path.join(HERE, "gpa_case1_trend.png"), dpi=120)
        print("wrote gpa_case1_trend.png")
    except ImportError:
        pass

