"""ex08 - Paris-law crack growth and inspection intervals (concept s11, level 4, about 60 min)

Goal: compute how many flights a small crack takes to become dangerous, and set an inspection interval.

Background (five lines):
  1. Stress intensity dK = Y dsigma sqrt(pi a); Paris: da/dN = C dK^m.
  2. Ti-6Al-4V: C = 1e-11 (m/cycle, MPa sqrt(m)), m = 3, Y = 0.71, K_Ic = 55 MPa sqrt(m).
  3. Fast fracture at a_c = (K_Ic / (Y sigma))^2 / pi.
  4. For m != 2 the integral has a closed form: N = (a_c^q - a_0^q) / (C (Y s sqrt(pi))^m q), q = 1 - m/2.
  5. Damage tolerance: inspect every half-life from the smallest crack you can reliably find (0.4 mm).

Tasks:
  1. a_c and the life from 0.4 mm at 500 MPa, closed form and by numerical integration;
  2. inspection interval; share of life spent below 1 mm;
  3. sensitivity table: +10% stress, a_0 halved, K_Ic doubled, C doubled;
  4. plot crack size against flights (log scale) with the inspection marks.

Self-check: a_c 7.64 mm; N 30,960 (numeric within 0.5%); interval 15,480; +10% stress x0.73; a_0 0.2 mm x1.54;
K_Ic 110 x1.15.
Solution: solutions/ex08_paris_inspection_solution.py
"""
import numpy as np

BASE = dict(C=1e-11, m=3.0, Y=0.71, ds=500.0, a0=0.4e-3, KIc=55.0)


def a_crit(KIc, Y, ds):
    raise NotImplementedError("TODO")


def life_closed(a0, ac, C, m, Y, ds):
    raise NotImplementedError("TODO")


def life_numeric(a0, ac, C, m, Y, ds, n=4000):
    raise NotImplementedError("TODO: integrate da / (C dK^m), log-spaced grid")


if __name__ == "__main__":
    p = BASE
    ac = a_crit(p["KIc"], p["Y"], p["ds"])
    print(ac, life_closed(p["a0"], ac, p["C"], p["m"], p["Y"], p["ds"]))
    # TODO: numeric check, interval, sensitivity table, plot saved to ../out/
