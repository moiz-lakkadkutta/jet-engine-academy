"""Exercise 2 (Advanced, concept i4): a quasi-1D nozzle solver.

Build the solver that runs the "Find the diamonds" lab, then plot the classic
family of wall-pressure distributions. Worked solution: 04-quasi1d_nozzle_solution.py

Geometry (same as the page): throat area At = 1 at x = 0, a cosine contraction
from A = 5.06 at x = -0.7, then a straight cone to Ae/At = 1.6875 at x = 0.6.

Checks your code should pass (gamma = 1.4):
  * regime boundaries for Ae/At = 1.6875: NPR 1.100 (first choking),
    1.739 (normal shock at the exit), 7.82 (perfect expansion)
  * at NPR 1.5 the normal shock stands where A/At = 1.491 (shock Mach 1.846)
  * Cfg = 0.66 at NPR 1.5, 0.916 at 3, 1.000 at 7.82
Libraries: numpy, scipy, matplotlib only.
"""
import numpy as np
from scipy.optimize import brentq
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

G = 1.4


def area_mach(M, g=G):
    """TODO 1: A/A* = (1/M) [ (2/(g+1)) (1 + (g-1)/2 M^2) ]^((g+1)/(2(g-1)))"""
    raise NotImplementedError


def mach_from_area(ratio, supersonic, g=G):
    """TODO 2: invert area_mach with scipy.optimize.brentq on (1e-6, 1) or (1, 50)."""
    raise NotImplementedError


def normal_shock(M1, g=G):
    """TODO 3: return (M2, p2/p1, pt2/pt1)."""
    raise NotImplementedError


def regime_bounds(ar, g=G):
    """TODO 4: the three NPRs that separate the regimes (see the checks above)."""
    raise NotImplementedError


def solve(x, A, NPR, g=G):
    """TODO 5: given stations x, areas A (throat = min(A)) and NPR, return
    M(x), p(x)/pt, the shock position (or None) and Cfg.
    Hint for the shock: bisect on the shock Mach Ms. Behind it pt falls by
    ptr = pt2/pt1, so the exit sits at A_e/A*_2 = (Ae/At) * ptr on the subsonic
    branch; require ptr * p/pt(Me) = 1/NPR."""
    raise NotImplementedError


if __name__ == "__main__":
    # TODO 6: plot p/pt against x for NPR = 1.05, 1.3, 1.5, 1.74, 3, 7.82, 20.
    # Extension (Graduate): a MacCormack time-marching solver of the quasi-1D
    # Euler equations (Anderson, Computational Fluid Dynamics, ch. 7) and a
    # comparison with your exact solution. For full CFD, see SU2's nozzle tutorials.
    raise SystemExit("Fill in the TODOs, then run again.")
