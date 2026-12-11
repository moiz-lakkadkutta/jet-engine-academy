"""
E2 · Detective work: which part of the engine is sick?        (concept o9, Gas path diagnostics)
Level: Graduate · Time: about 2 hours · Needs: numpy (matplotlib optional for --plot)

EVERYDAY HOOK
    A doctor doesn't open you up to find the sick organ. She reads a blood test: this number up, that one
    down, so it's the liver, not the kidneys. An engine's blood test is its "deltas" (how far EGT, fuel flow,
    core speed N2, compressor-exit temperature T3 and pressure P3 sit above what a healthy engine would read).
    Every sick component leaves its own pattern: its FINGERPRINT.

WHAT YOU'LL BUILD
    1. A fingerprint MATCHER: "which single fault best explains these deltas, and how big is it?"
    2. A SOLVER with a prior: "what mix of all seven faults best explains them?" (one step of a Kalman filter)
    3. An honest test: on thousands of noisy cases, how often does the matcher name the right fault?
    4. The fix for the faults it can't separate: one more sensor (inter-turbine pressure P45, column 6).

HOW TO RUN
    python E2_gas_path_solver.py            # runs every part; unwritten parts say "your turn" and are skipped
    python E2_gas_path_solver.py --plot     # also draws the confusion matrices
    Worked solution: solutions/E2_solution.py and solutions/E2_solution.md. Have a real go first!

THE MATHS YOU NEED (from the page)
    R = diag(noise^2)                                           trust quiet sensors more
    Matcher, for each fault j with fingerprint h_j:
        a_j    = (h_j' R^-1 z) / (h_j' R^-1 h_j)                best-fitting size
        chi2_j = (z - a_j h_j)' R^-1 (z - a_j h_j)              how badly it still fits; pick the smallest
    Solver (H = deltas x faults, P0 = prior_sd^2 * I):
        x_hat = (H' R^-1 H + P0^-1)^-1 H' R^-1 z                covariance = (H' R^-1 H + P0^-1)^-1
"""
import sys

import numpy as np

import engine_data as ed
from coach import banner, check, step, todo

H6 = ed.FINGERPRINTS.to_numpy(float)          # 7 faults (rows) x 6 deltas (columns); see engine_data.FINGERPRINTS
NOISE6 = ed.NOISE.to_numpy(float)             # one standard deviation per delta
SHORT = ["Fan eff", "HPC eff", "HPC flow", "HPT eff", "HPT flow", "LPT eff", "Bleed"]
FIVE = [0, 1, 2, 3, 4]                         # EGT, fuel, N2, T3, P3: the five sensors on the page


# ============================================================ PART 0 · warm-up by hand
def part0_two_by_two():
    """Only EGT and N2 measured; only HPC efficiency (a) and HPC flow (b) can be at fault.
       9a + 3b = dEGT ;  -0.4a + 0.7b = dN2.  Solve for dEGT = 12, dN2 = +0.3 (expect a = b = 1)."""
    # TODO: build the 2x2 matrix and solve it with np.linalg.solve. Return (a, b).
    raise todo("Write the 2x2 system as a matrix A and a right-hand side, then np.linalg.solve(A, rhs).")


# ============================================================ PART 1 · the matcher
def similarity(i, j, cols=FIVE):
    """Cosine of the angle between fingerprints i and j after dividing each delta by its noise."""
    # TODO: a = H6[i, cols] / NOISE6[cols]; same for b; return a.b / (|a| |b|)
    raise todo("Divide each fingerprint by NOISE6[cols], then take the cosine of the angle between them.")


def match(z, cols=FIVE):
    """Return (index of best fault, array of best sizes a_j, array of chi2_j) for measured deltas z."""
    # TODO: loop over the 7 faults, compute a_j and chi2_j with Rinv = 1 / NOISE6[cols]**2
    raise todo("For each fault: a = (h*Rinv)@z / ((h*Rinv)@h); residual r = z - a*h; chi2 = (r*Rinv)@r.")


# ============================================================ PART 2 · the solver
def solve(z, cols=FIVE, prior_sd=1.5):
    """Return (x_hat, whiskers) for all seven faults. whiskers = sqrt(diag(covariance))."""
    # TODO: H = H6[:, cols].T (deltas x faults); Rinv = diag(1/noise^2); info = H'RinvH + I/prior_sd^2
    raise todo("cov = inv(H.T @ Rinv @ H + eye(7)/prior_sd**2); x_hat = cov @ H.T @ Rinv @ z.")


# ============================================================ helpers (given)
def truth(**kw):
    """truth(HPT_eff=2) -> a 7-vector with 2 units of HP turbine efficiency loss."""
    x = np.zeros(7)
    for k, v in kw.items():
        x[SHORT.index(k.replace("_", " "))] = v
    return x


def measure(x, cols=FIVE, r=None):
    """Deltas a fault vector x would produce; add the page's sensor noise if you pass r = ed.rng(seed)."""
    z = H6[:, cols].T @ x
    if r is not None:
        z = z + np.array([ed.randn(r) for _ in cols]) * NOISE6[cols]
    return z


# ============================================================ the runs
def run_part0():
    a, b = part0_two_by_two()
    check("HPC efficiency loss a", a, 1.0, 0.01)
    check("HPC flow loss b", b, 1.0, 0.01)


def run_part1():
    for i, j, ref in [(0, 5, 0.99), (3, 4, 0.91), (1, 3, 0.81), (0, 3, -0.03)]:
        check(f"similarity {SHORT[i]} vs {SHORT[j]}", similarity(i, j), ref, 0.006)
    r = ed.rng(9)
    for name, x, noisy in [("1 HPT eff -2%, no noise", truth(HPT_eff=2), False), ("2 HPC flow -2%", truth(HPC_flow=2), True),
                           ("3 Bleed +1.5%", truth(Bleed=1.5), True), ("4 Fan eff -1.5%", truth(Fan_eff=1.5), True),
                           ("5 HPC eff -1% AND HPT eff -1%", truth(HPC_eff=1, HPT_eff=1), True)]:
        best, sizes, chi2 = match(measure(x, FIVE, r if noisy else None))
        second = np.argsort(chi2)[1]
        print(f"  Round {name:30s} -> {SHORT[best]:8s} (size {sizes[best]:.2f}, chi2 {chi2[best]:5.1f});"
              f"  runner-up {SHORT[second]} (chi2 {chi2[second]:.1f})")
    print("  Questions: why is round 4 the risky one (compare its runner-up)?")
    print("             why is round 5's best chi2 so much bigger than the others?")


def run_part2():
    xh, wh = solve(measure(truth(HPT_eff=2)))
    print("  x_hat   ", np.round(xh, 2), "\n  whiskers", np.round(wh, 2))
    check("HPT efficiency estimate (truth 2)", xh[3], 1.23, 0.006)
    check("HPT efficiency whisker", wh[3], 0.93, 0.006)
    xh3, wh3 = solve(measure(truth(HPT_eff=2), [0, 1, 2]), cols=[0, 1, 2])
    check("HPT efficiency estimate without T3 and P3", xh3[3], 0.84, 0.006)
    print("  Question: why does a pure 2% turbine fault come out as about 1.2, with the rest smeared elsewhere?")


def run_part3():
    """TODO (no hints in code this time, you're ready):
    1. For each of the 7 faults, simulate 2,000 cases with a size drawn uniformly from 1 to 2 units plus noise
       (np.random.default_rng(2024) and g.normal(0, NOISE6[cols])), run match(), and fill a 7x7 confusion matrix.
    2. Do it with FIVE sensors and with all six (cols = range(6)). How often is fan named as LP turbine?
    3. Remove each of the five sensors in turn. Which removal hurts most, and for which pair of faults?
       A good measure: the condition number (sigma_max/sigma_min) of the noise-scaled n x 2 matrix of a pair."""
    raise todo("Write the Monte Carlo loop described in run_part3's docstring. Compare with E2_solution.md.")


if __name__ == "__main__":
    step("Part 0 · two gauges, two faults, by hand", run_part0)
    step("Part 1 · fingerprints and the matcher (the page's five rounds)", run_part1)
    step("Part 2 · the solver with a prior", run_part2)
    step("Part 3 · how often is the matcher right? and the sixth sensor", run_part3)
    banner("Done. Compare your numbers with solutions/E2_solution.md.")
