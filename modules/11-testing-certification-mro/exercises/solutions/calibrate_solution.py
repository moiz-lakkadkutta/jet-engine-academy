"""
E7 worked solution: calibrate the micro-turbojet cycle model to a run log (concept o14).

Run:  python solutions/calibrate_solution.py                       (uses E7_capstone/sample_run_log.csv)
      python solutions/calibrate_solution.py my_log.csv --plot     (your own log; --plot draws residuals)

What it does, front to back, the way professionals do it:
  1. Correct every reading to a standard day (15 C, 101.325 kPa), as in the test cell (o1).
  2. Fit three knobs nobody can measure directly (compressor efficiency, turbine efficiency, turbine throat size)
     by weighted least squares: each residual is divided by that sensor's noise, so a 1.5 C error on T3 and a
     0.8 N error on thrust count the same.
  3. Report each knob with a standard uncertainty from the fit (Jacobian), the residuals, and an uncertainty budget.
"""
import math
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "E7_capstone"))
from turbojet_cycle import K0, cycle  # noqa: E402

SIGMA = {"T3": 1.5, "fuel": 0.05, "thrust": 0.8}      # one standard deviation of each logged channel (C, g/s, N)


def to_standard_day(df):
    th = (df["T_amb_C"] + 273.15) / 288.15
    de = df["P_amb_kPa"] / 101.325
    out = df.copy()
    out["speed_corr"] = df["speed_rpm"] / np.sqrt(th)
    out["thrust_corr"] = df["thrust_N"] / de
    out["fuel_corr"] = df["fuel_g_s"] / (de * np.sqrt(th))
    out["T3_corr_K"] = (df["T3_C"] + 273.15) / th
    out["EGT_corr_K"] = (df["EGT_C"] + 273.15) / th
    return out


def residuals(knobs, d, use_T3=True):
    eta_c, eta_t, k = knobs
    r = []
    for _, row in d.iterrows():
        o = cycle(row["pressure_ratio"], row["EGT_corr_K"], eta_c, eta_t, k * K0)
        if use_T3:
            r.append((o["T3"] - row["T3_corr_K"]) / SIGMA["T3"])
        r += [(o["fuel"] * 1000 - row["fuel_corr"]) / SIGMA["fuel"], (o["F"] - row["thrust_corr"]) / SIGMA["thrust"]]
    return np.array(r)


def fit(d, start=(0.80, 0.85, 1.10), iters=50, use_T3=True):
    """Levenberg-Marquardt in plain numpy (no SciPy needed). Returns (knobs, standard uncertainties, chi2)."""
    x = np.array(start, float)
    lam = 1e-2
    r = residuals(x, d, use_T3)
    for _ in range(iters):
        J = np.empty((len(r), 3))
        for j in range(3):
            h = 1e-6 * max(1.0, abs(x[j]))
            xp = x.copy(); xp[j] += h
            J[:, j] = (residuals(xp, d, use_T3) - r) / h
        A = J.T @ J
        step = np.linalg.solve(A + lam * np.diag(np.diag(A)), -J.T @ r)
        r_new = residuals(x + step, d, use_T3)
        if r_new @ r_new < r @ r:
            x, r, lam = x + step, r_new, lam / 3
            if np.linalg.norm(step) < 1e-10:
                break
        else:
            lam *= 5
    cov = np.linalg.pinv(J.T @ J)
    dof = len(r) - 3
    chi2 = float(r @ r)
    # Scale by the reduced chi-square only if the fit is worse than the noise says (conservative)
    scale = max(1.0, chi2 / dof)
    return x, np.sqrt(np.diag(cov) * scale), chi2, dof


def main(path=None, plot=False):
    import pandas as pd
    path = Path(path) if path else ROOT / "E7_capstone" / "sample_run_log.csv"
    raw = pd.read_csv(path)
    d = to_standard_day(raw)
    print(f"Run log: {path.name}  ({len(d)} points, test day {raw.T_amb_C.iloc[0]} C, {raw.P_amb_kPa.iloc[0]} kPa)\n")
    print("1. Corrected to a standard day (15 C, 101.325 kPa)")
    print(d[["point", "speed_corr", "pressure_ratio", "EGT_corr_K", "T3_corr_K", "thrust_corr", "fuel_corr"]]
          .assign(EGT_corr_C=lambda t: t.EGT_corr_K - 273.15, T3_corr_C=lambda t: t.T3_corr_K - 273.15)
          .drop(columns=["EGT_corr_K", "T3_corr_K"]).round(2).to_string(index=False))

    print("\n2. Front to back, by hand first: T3 alone pins compressor efficiency")
    for _, row in d.iterrows():
        pi, T3 = row["pressure_ratio"], row["T3_corr_K"]
        eta_c = (pi ** 0.2857 - 1) / (T3 / 288.15 - 1)
        print(f"   point {int(row['point'])}: eta_c = {eta_c:.3f}")
    print("   (noisy at low speed, where the temperature rise is small compared with 1.5 C of noise)")

    x, u, chi2, dof = fit(d)
    print("\n3. Weighted least-squares fit of all three knobs")
    print(f"   compressor efficiency  {x[0]:.3f} +/- {u[0]:.3f}")
    print(f"   turbine efficiency     {x[1]:.3f} +/- {u[1]:.3f}")
    print(f"   turbine throat size    {x[2]:.3f} +/- {u[2]:.3f} of nominal K0  ({(x[2] - 1) * 100:+.1f}%)")
    print(f"   chi-square {chi2:.1f} for {dof} degrees of freedom (about {dof} expected if the model and noise are right)")

    xn, un, chi2n, dofn = fit(d, use_T3=False)
    print("\n3b. The same fit WITHOUT the T3 sensor (fuel and thrust only)")
    print(f"   compressor efficiency  {xn[0]:.3f} +/- {un[0]:.3f}")
    print(f"   turbine efficiency     {xn[1]:.3f} +/- {un[1]:.3f}")
    print(f"   turbine throat size    {xn[2]:.3f} +/- {un[2]:.3f}")
    print(f"   chi-square {chi2n:.1f} for {dofn} degrees of freedom: it fits the two charts just as well, yet the knobs")
    print("   wander to nonsense (a compressor efficiency above 1 is impossible) with huge whiskers. Two charts,")
    print("   three knobs: many settings explain the data. Only the T3 sensor pins the compressor.")

    print("\n4. Residuals (model minus measurement)")
    rr = residuals(x, d).reshape(-1, 3) * np.array([SIGMA["T3"], SIGMA["fuel"], SIGMA["thrust"]])
    for (_, row), (a, b, c) in zip(d.iterrows(), rr):
        print(f"   {row['speed_corr'] / 1000:6.1f} k rpm:  T3 {a:+5.1f} C   fuel {b:+6.3f} g/s   thrust {c:+5.1f} N")

    top = cycle(d["pressure_ratio"].iloc[-1], d["EGT_corr_K"].iloc[-1], *x[:2], x[2] * K0)
    print("\n5. Uncertainty budget for fuel per unit thrust at the top point (independent, root-sum-square)")
    budget = {"load cell (dead-weight calibrated)": 1.0, "fuel scale and timer": 2.0, "barometer (delta divides both, so it cancels)": 0.0,
              "ambient thermocouple (theta, half-power on fuel)": 0.1}
    for k, v in budget.items():
        print(f"   {k:48s} {v:4.1f} %")
    tot = math.sqrt(sum(v ** 2 for v in budget.values()))
    print(f"   fuel per thrust: {top['fuel'] / top['F'] * 1e6:.1f} mg/(N s) +/- {tot:.1f} %  (engine 011: about 10.8)")

    if plot:
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 3, figsize=(12, 3.4))
        sp = d["speed_corr"] / 1000
        for a, col, lab, (i, s) in zip(ax, ["T3_corr_K", "fuel_corr", "thrust_corr"], ["T3 (K)", "fuel (g/s)", "thrust (N)"],
                                         enumerate(SIGMA.values())):
            a.errorbar(sp, d[col], yerr=s, fmt="o", color="#e8742c", label="log (corrected)")
            model = [cycle(p, t, x[0], x[1], x[2] * K0)[["T3", "fuel", "F"][i]] * (1000 if i == 1 else 1)
                     for p, t in zip(d["pressure_ratio"], d["EGT_corr_K"])]
            a.plot(sp, model, "-", color="#3b82c4", label="calibrated model")
            a.set(xlabel="corrected speed (k rpm)", ylabel=lab)
        ax[0].legend(); plt.tight_layout(); plt.show()
    return x, u


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    main(args[0] if args else None, plot="--plot" in sys.argv)
