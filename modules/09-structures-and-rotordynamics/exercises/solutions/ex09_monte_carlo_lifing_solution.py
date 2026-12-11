"""Solution: ex09 Monte Carlo lifing (Module S, concept s12).

The ex08 crack model with scatter in its three inputs (all seeded):
  initial flaw a_0 ~ lognormal, median 0.4 mm, sigma_ln 0.35
  Paris C        ~ lognormal, median 1e-11, sigma_ln 0.30
  stress range   ~ normal, mean 500 MPa, 5% standard deviation
Each disc's life is the closed-form Paris integral to a_c(stress).
B0.1 = the life by which 1 disc in 1,000 has failed.

Run:  python ex09_monte_carlo_lifing_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
M, Y, KIC = 3.0, 0.71, 55.0
BASE = dict(a0=0.4e-3, sa=0.35, C=1e-11, sC=0.30, s=500.0, ss=0.05)


def lives(a0, C, s):
    ac = (KIC / (Y * s)) ** 2 / np.pi
    q = 1 - M / 2
    N = (ac ** q - a0 ** q) / (C * (Y * s * np.sqrt(np.pi)) ** M * q)
    return np.where(a0 >= ac, 1.0, N)


def sample(n, p, rng):
    a0 = p["a0"] * np.exp(p["sa"] * rng.standard_normal(n))
    C = p["C"] * np.exp(p["sC"] * rng.standard_normal(n))
    s = p["s"] * (1 + p["ss"] * rng.standard_normal(n))
    return a0, C, s


def pod(a):
    """Probability of detecting a crack of depth a (m): 50% at 0.4 mm, steep logistic."""
    return 1 / (1 + (0.4e-3 / a) ** 4)


def crack_at(N, a0, C, s):
    q = 1 - M / 2
    v = a0 ** q + N * C * (Y * s * np.sqrt(np.pi)) ** M * q
    return np.where(v > 0, np.abs(v) ** (1 / q), np.inf)


def main():
    os.makedirs(OUT, exist_ok=True)
    n = 200_000
    rng = np.random.default_rng(12345)
    a0, C, s = sample(n, BASE, rng)
    L = lives(a0, C, s)
    med, b01 = np.median(L), np.quantile(L, 0.001)
    print(f"{n:,} discs: median life {med:,.0f} flights; B0.1 {b01:,.0f} flights")
    print(f"    scatter: standard deviation of log10(life) = {np.log10(L).std():.3f}")
    boot = np.array([np.quantile(rng.choice(L, n), 0.001) for _ in range(100)])
    lo, hi = np.quantile(boot, [0.05, 0.95])
    print(f"    bootstrap 90% band on B0.1: {lo:,.0f} to {hi:,.0f} flights")
    print(f"    deterministic life with median inputs: {lives(np.array(4e-4), np.array(1e-11), np.array(500.0)):,.0f}")

    half = dict(BASE, sa=BASE["sa"] / 2, sC=BASE["sC"] / 2, ss=BASE["ss"] / 2)
    Lh = lives(*sample(n, half, np.random.default_rng(12345)))
    print(f"Halving every scatter: B0.1 {np.quantile(Lh, 0.001):,.0f} flights (median {np.median(Lh):,.0f})")

    T, horizon = 10_000, 20_000
    fail = L < horizon
    found = (L >= T) & (rng.random(n) < pod(crack_at(T, a0, C, s)))
    fail_insp = fail & ~found
    print(f"\nDiscs failing before {horizon:,} flights: {fail.mean() * 100:.1f}% without inspection, "
          f"{fail_insp.mean() * 100:.2f}% with one inspection at {T:,} flights")

    fig, ax = plt.subplots(figsize=(7, 4.2))
    bins = np.logspace(3, 5.3, 80)
    ax.hist(L, bins=bins, color="#ff5a14", alpha=.75, label="baseline scatter")
    ax.hist(Lh, bins=bins, color="#2a7fff", alpha=.5, label="half the scatter")
    ax.axvline(b01, color="#c0392b", ls="--", lw=1, label=f"B0.1 {b01:,.0f}")
    ax.axvline(med, color="#222", ls=":", lw=1, label=f"median {med:,.0f}")
    ax.set_xscale("log")
    ax.set_xlabel("Life (flights)")
    ax.set_ylabel("Discs")
    ax.set_title("Fleet in a box: 200,000 discs")
    ax.legend(frameon=False)
    fig.tight_layout()
    path = os.path.join(OUT, "ex09_monte_carlo.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
