"""ex06 - Critical speeds by transfer matrices (concept s6, level 4, about 90 min)

Goal: write a Myklestad-Prohl code and find a shaft's critical speeds, then add a disc.

Background (five lines):
  1. Cut the shaft into N massless beam segments; lump the mass at the N + 1 stations (half at the ends).
  2. State vector z = [y, theta, M, V]; a field matrix carries it along a segment of length l (Euler-Bernoulli):
     y += l theta + l^2 M / (2EI) + l^3 V / (6EI); theta += l M / EI + l^2 V / (2EI); M += l V.
  3. A point matrix adds the whirling mass's centrifugal force to the shear: V += m w^2 y.
  4. Simply supported: y = M = 0 at both ends; unknowns at the left are theta and V.
  5. The 2x2 boundary determinant changes sign at each critical speed: scan, then bisect.

Tasks:
  1. steel shaft, 50 mm diameter, 1.0 m between bearings, 20 segments (E 200 GPa, rho 7,850);
  2. first two critical speeds; compare with (n pi / L)^2 sqrt(EI / (rho A));
  3. add a 20 kg disc at mid-span (point mass, no rotary inertia) and repeat; explain the second mode;
  4. plot the mode shapes.

Self-check: bare shaft 5,950 and 23,800 rpm (analytic 5,947 / 23,788); with the disc the first is about
3,120-3,130 rpm and the second is unchanged within 1%.
Solution: solutions/ex06_transfer_matrix_solution.py
"""
import numpy as np

E, RHO, D, LEN, NSEG = 200e9, 7850.0, 0.050, 1.0, 20


def station_masses(disc_mass=0.0):
    raise NotImplementedError("TODO: lumped masses, disc at the middle station")


def field(l):
    raise NotImplementedError("TODO: 4x4 field matrix")


def point(m, w):
    raise NotImplementedError("TODO: 4x4 point matrix")


def boundary_det(w, masses):
    raise NotImplementedError("TODO: multiply through, take the 2x2 determinant")


def critical_speeds(masses, rpm_max=30000, count=2):
    raise NotImplementedError("TODO: scan for sign changes, bisect")


if __name__ == "__main__":
    print(critical_speeds(station_masses(0.0)))
    print(critical_speeds(station_masses(20.0)))
    # TODO: mode shapes and plot saved to ../out/
