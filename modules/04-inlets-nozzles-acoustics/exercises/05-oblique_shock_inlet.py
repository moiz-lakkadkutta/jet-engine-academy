"""Exercise 3 (Graduate, concept i2): design an oblique-shock inlet.

Worked solution: 05-oblique_shock_inlet_solution.py
Checks at Mach 2 (gamma = 1.4): pitot recovery 0.721; one 10 deg ramp 0.866;
two 10 deg ramps 0.955. Your optimiser should beat 0.955 slightly, with
unequal angles that give equal normal Mach numbers (Oswatitsch, 1944).
Libraries: numpy, scipy, matplotlib only.
"""
import numpy as np
from scipy.optimize import brentq, minimize
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

G = 1.4


def theta_beta_mach(M, beta, g=G):
    """TODO 1: tan(theta) = 2 cot(beta) (M^2 sin^2 beta - 1) / (M^2 (g + cos 2 beta) + 2)"""
    raise NotImplementedError


def oblique(M, theta_deg, g=G):
    """TODO 2: weak-shock beta (brentq between the Mach angle and the beta of
    maximum theta), then the normal-shock relations on Mn = M sin(beta).
    Return (beta_deg, M2, pt2/pt1), or None if theta > theta_max (detached)."""
    raise NotImplementedError


def recovery(M, angles):
    """TODO 3: total-pressure recovery through the oblique shocks of `angles`,
    then a terminal normal shock."""
    raise NotImplementedError


if __name__ == "__main__":
    # TODO 4: recovery against Mach (1.5 to 3) for 1, 2, 3 ramps, against the
    # MIL-E-5008B line 1 - 0.075 (M - 1)^1.35.
    # TODO 5: optimise the angles at Mach 2 and 2.5 with scipy.optimize.minimize;
    # print the normal Mach number of each shock.
    # TODO 6: place the cowl lip so both shocks meet on it at the design Mach,
    # then compute the capture ratio off design.
    raise SystemExit("Fill in the TODOs, then run again.")
