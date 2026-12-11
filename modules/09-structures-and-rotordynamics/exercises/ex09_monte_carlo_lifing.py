"""ex09 - Monte Carlo lifing (concept s12, level 5, about 90 min)

Goal: replace "the" life with a distribution of lives, and find the 1-in-1,000 life.

Background (five lines):
  1. Use ex08's crack model, but the inputs scatter from disc to disc.
  2. Initial flaw a_0 ~ lognormal (median 0.4 mm, sigma_ln 0.35); Paris C ~ lognormal (median 1e-11, sigma_ln 0.30);
     stress range ~ normal (500 MPa, 5% standard deviation). Seed your generator.
  3. Sample 200,000 discs and compute each life in closed form (vectorise with numpy).
  4. B0.1 = 0.1% quantile; bootstrap it (resample with replacement) for a confidence band.
  5. Inspections: a crack of depth a is found with POD(a) = 1 / (1 + (0.4 mm / a)^4).

Tasks:
  1. median and B0.1, histogram on a log axis;
  2. bootstrap 90% band on B0.1;
  3. halve every scatter: what happens to the median and to B0.1?
  4. optional: one inspection at 10,000 flights; fraction failing before 20,000 flights with and without.

Self-check: median 31,000 (+/- 1%); B0.1 8,500 (+/- 4%); halved scatter B0.1 about 16,400.
Solution: solutions/ex09_monte_carlo_lifing_solution.py
"""
import numpy as np

M, Y, KIC = 3.0, 0.71, 55.0
BASE = dict(a0=0.4e-3, sa=0.35, C=1e-11, sC=0.30, s=500.0, ss=0.05)


def lives(a0, C, s):
    raise NotImplementedError("TODO: vectorised closed-form Paris life for arrays a0, C, s")


def sample(n, p, rng):
    raise NotImplementedError("TODO: return arrays (a0, C, s)")


if __name__ == "__main__":
    rng = np.random.default_rng(12345)
    L = lives(*sample(200_000, BASE, rng))
    print(np.median(L), np.quantile(L, 0.001))
    # TODO: bootstrap, halved scatter, inspections, histogram saved to ../out/
