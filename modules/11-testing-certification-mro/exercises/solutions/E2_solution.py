"""
E2 worked solution: gas path diagnostics, fingerprint matcher and solver (concept o9).

Run from anywhere:   python solutions/E2_solution.py          (add --plot for the figures)
Read the story of the results in solutions/E2_solution.md.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import engine_data as ed  # noqa: E402
from coach import banner, check  # noqa: E402

H6 = ed.FINGERPRINTS.to_numpy(float)          # 7 faults x 6 deltas (the 6th is inter-turbine pressure P45)
NOISE6 = ed.NOISE.to_numpy(float)
FAULTS = ed.FAULTS
SHORT = ["Fan eff", "HPC eff", "HPC flow", "HPT eff", "HPT flow", "LPT eff", "Bleed"]
FIVE = [0, 1, 2, 3, 4]                         # EGT, fuel, N2, T3, P3: the page's five sensors


# ---------------------------------------------------------------- 1. the matcher (one fault at a time)
def similarity(i, j, cols=FIVE):
    """Cosine of the angle between two fingerprints after dividing each delta by its noise."""
    a, b = H6[i, cols] / NOISE6[cols], H6[j, cols] / NOISE6[cols]
    return float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))


def match(z, cols=FIVE):
    """For each fault j: best size a_j and mismatch chi2_j. Returns (best index, sizes, chi2)."""
    Rinv = 1.0 / NOISE6[cols] ** 2
    sizes, chi2 = [], []
    for j in range(H6.shape[0]):
        h = H6[j, cols]
        a = (h * Rinv) @ z / ((h * Rinv) @ h)
        r = z - a * h
        sizes.append(a)
        chi2.append(float((r * Rinv) @ r))
    return int(np.argmin(chi2)), np.array(sizes), np.array(chi2)


# ---------------------------------------------------------------- 2. the solver (all faults at once, with a prior)
def solve(z, cols=FIVE, prior_sd=1.5):
    """x_hat = (H^T R^-1 H + P0^-1)^-1 H^T R^-1 z ; returns (x_hat, whiskers = sqrt(diag(cov)))."""
    H = H6[:, cols].T                          # deltas x faults
    Rinv = np.diag(1.0 / NOISE6[cols] ** 2)
    info = H.T @ Rinv @ H + np.eye(H.shape[1]) / prior_sd ** 2
    cov = np.linalg.inv(info)
    return cov @ H.T @ Rinv @ z, np.sqrt(np.diag(cov))


def truth_vector(**kw):
    x = np.zeros(7)
    for k, v in kw.items():
        x[SHORT.index(k.replace("_", " "))] = v
    return x


def measure(x, cols, r=None):
    z = H6[:, cols].T @ x
    if r is not None:
        z = z + np.array([ed.randn(r) for _ in cols]) * NOISE6[cols]
    return z


def main(plot=False):
    banner("1. Two gauges, two faults, by hand (the page's worked example)")
    A = np.array([[9, 3], [-0.4, 0.7]])
    ab = np.linalg.solve(A, [12, 0.3])
    print(f"  dEGT 12, dN2 +0.3  ->  HPC efficiency {ab[0]:.2f}, HPC flow {ab[1]:.2f}  (a dirty compressor)")
    ab2 = np.linalg.solve(A, [21, -0.1])
    print(f"  Quiz 4: dEGT 21, dN2 -0.1  ->  a = {ab2[0]:.2f}, b = {ab2[1]:.2f}")

    banner("2. How alike are the fingerprints? (cosine after dividing by noise)")
    for i, j, ref in [(0, 5, 0.99), (3, 4, 0.91), (1, 3, 0.81), (0, 3, -0.03)]:
        check(f"{SHORT[i]} vs {SHORT[j]}, five sensors", round(similarity(i, j), 2), ref, 0.005)
    print(f"  ...and with the sixth sensor (P45), fan vs LPT: {similarity(0, 5, list(range(6))):.2f}")

    banner("3. The page's five rounds, with the matcher")
    r = ed.rng(9)
    rounds = [
        ("1 HPT efficiency -2%, no noise", truth_vector(HPT_eff=2), False),
        ("2 HPC flow -2%", truth_vector(HPC_flow=2), True),
        ("3 Bleed leak +1.5%", truth_vector(Bleed=1.5), True),
        ("4 Fan efficiency -1.5%", truth_vector(Fan_eff=1.5), True),
        ("5 HPC eff -1% and HPT eff -1%", truth_vector(HPC_eff=1, HPT_eff=1), True),
    ]
    for name, x, noisy in rounds:
        z = measure(x, FIVE, r if noisy else None)
        best, sizes, chi2 = match(z)
        order = np.argsort(chi2)
        print(f"  Round {name:34s} -> best: {SHORT[best]:8s} size {sizes[best]:.2f}  chi2 {chi2[best]:6.2f}"
              f"   runner-up: {SHORT[order[1]]} (chi2 {chi2[order[1]]:.2f})")

    banner("4. The solver with a prior (prior sd 1.5) against the page's reference values")
    xh, wh = solve(measure(truth_vector(HPT_eff=2), FIVE))
    print("  truth HPT eff 2, all five sensors:  x_hat", np.round(xh, 2), "\n                                       whiskers", np.round(wh, 2))
    ok = np.allclose(np.round(xh, 2), [0.01, 0.04, -0.19, 1.23, 0.68, 0.47, 0.10], atol=0.011)
    ok &= np.allclose(np.round(wh, 2), [1.07, 0.29, 0.88, 0.93, 0.99, 1.02, 1.00], atol=0.011)
    xh5, _ = solve(measure(truth_vector(HPC_eff=1, HPT_eff=1), FIVE))
    print("  truth round 5:                      x_hat", np.round(xh5, 2))
    ok &= np.allclose(np.round(xh5, 2), [0.05, 0.98, -0.08, 0.64, 0.35, 0.22, 0.03], atol=0.011)
    xh3, wh3 = solve(measure(truth_vector(HPT_eff=2), [0, 1, 2]), cols=[0, 1, 2])
    print("  T3 and P3 switched off:             x_hat", np.round(xh3, 2), "\n                                       whiskers", np.round(wh3, 2))
    ok &= np.allclose(np.round(xh3, 2), [0.12, 0.60, -0.18, 0.84, 0.69, 0.16, 0.25], atol=0.011)
    print("  [ ok ] all page reference values reproduced" if ok else "  [look] a reference value differs")

    banner("5. How often does the matcher name the right fault? (2,000 noisy cases per fault)")
    g = np.random.default_rng(2024)

    def confusion(cols, n=2000):
        C = np.zeros((7, 7), int)
        for i in range(7):
            for _ in range(n):
                x = np.zeros(7)
                x[i] = g.uniform(1.0, 2.0)                # a fault between 1 and 2 units
                z = H6[:, cols].T @ x + g.normal(0, NOISE6[cols])
                C[i, match(z, cols)[0]] += 1
        return C / n

    C5, C6 = confusion(FIVE), confusion(list(range(6)))
    for label, C in (("five sensors", C5), ("six sensors (with P45)", C6)):
        print(f"\n  Confusion, {label}: rows = truth, columns = matcher's answer (fraction of cases)")
        print("  " + " " * 9 + "".join(f"{s:>9s}" for s in SHORT))
        for i in range(7):
            print(f"  {SHORT[i]:9s}" + "".join(f"{v:9.2f}" for v in C[i]))
        print(f"  overall right: {np.trace(C) / 7:.0%}")
    print(f"\n  Fan named as LPT, five sensors: {C5[0, 5]:.0%};  LPT named as fan: {C5[5, 0]:.0%}")
    print(f"  Fan named as LPT, six sensors:  {C6[0, 5]:.0%};  LPT named as fan: {C6[5, 0]:.0%}")

    banner("6. Condition numbers: can this sensor set tell two faults apart?")
    # With 7 unknowns and 5 gauges the full problem is always rank-deficient, so we ask the sharper question
    # the matcher faces: for a PAIR of faults, how well-conditioned is the 2-unknown problem? (sigma_max / sigma_min
    # of the noise-scaled n x 2 matrix; 1 = perfectly distinct, large = nearly the same fingerprint.)

    def cond_pair(cols, i, j):
        M = H6[np.ix_([i, j], cols)].T / NOISE6[cols][:, None]
        s = np.linalg.svd(M, compute_uv=False)
        return s[0] / s[-1]

    names = ["EGT", "fuel", "N2", "T3", "P3", "P45"]
    sets = [("all five", FIVE)] + [(f"without {names[k]}", [c for c in FIVE if c != k]) for k in FIVE]
    sets.append(("six (add P45)", list(range(6))))
    print(f"  {'sensor set':16s} {'fan/LPT':>8s} {'HPT eff/flow':>13s} {'HPC/HPT eff':>12s}   whiskers fan / LPT / HPC eff")
    for label, cols in sets:
        w = solve(np.zeros(len(cols)), cols=cols)[1]
        print(f"  {label:16s} {cond_pair(cols, 0, 5):8.1f} {cond_pair(cols, 3, 4):13.1f} {cond_pair(cols, 1, 3):12.1f}"
              f"   {w[0]:.2f} / {w[5]:.2f} / {w[1]:.2f}")

    if plot:
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 2, figsize=(11, 4.4))
        for a, C, t in ((ax[0], C5, "five sensors"), (ax[1], C6, "six sensors (add P45)")):
            a.imshow(C, cmap="Oranges", vmin=0, vmax=1)
            a.set(xticks=range(7), yticks=range(7), title=f"Matcher's answers, {t}", xlabel="named", ylabel="truth")
            a.set_xticklabels(SHORT, rotation=45, ha="right"); a.set_yticklabels(SHORT)
            for i in range(7):
                for j in range(7):
                    if C[i, j] >= 0.05:
                        a.text(j, i, f"{C[i, j]:.2f}", ha="center", va="center", fontsize=9)
        plt.tight_layout(); plt.show()


if __name__ == "__main__":
    main(plot="--plot" in sys.argv)
