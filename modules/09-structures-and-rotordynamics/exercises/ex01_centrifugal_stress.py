"""ex01 - Centrifugal stress in rings, blades and discs (concept s1, level 2, about 60 min)

Goal: compute, from first principles, how hard spinning pulls a ring, a blade
and a disc apart, and why discs are shaped like cotton reels.

Background (five lines):
  1. A thin spinning ring carries hoop stress sigma = rho v^2: size and thickness drop out.
  2. A blade's root carries the pull of everything outboard: sigma_root = rho w^2 / A_root * int A(r) r dr.
  3. Taper (tip area / root area = k < 1) removes mass where it pulls hardest.
  4. A flat disc with a bore (Lame): sigma_r and sigma_theta follow (3 + nu)/8 rho w^2 (...); hoop peaks at the bore.
  5. Burst estimate: the average hoop stress over the section reaches the UTS.

Tasks:
  (a) burst rim speed sqrt(UTS / rho) for the five materials below.
  (b) root stress of the Ti-6Al-4V fan blade (5,175 rpm, hub 0.25 m, tip 0.775 m) for k = 1 and 0.3,
      by the formula and by numerical integration.
  (c) IN718 flat disc (bore 0.06 m, rim 0.25 m, 15,000 rpm): sigma_r, sigma_theta profiles, average hoop,
      burst speed. Plot them.
  (d) the taper k that brings the blade root to 250 MPa (bisection).

Self-check (tolerance 1%): (a) 463 / 410 / 374 / 450 / 968 m/s; (b) 350 MPa uniform, 207 MPa at k = 0.3;
(c) bore 1,055 MPa, rim 281 MPa, average 546 MPa, burst 23,800 rpm; (d) k about 0.51.
Solution: solutions/ex01_centrifugal_stress_solution.py (open it only after you have tried).
"""
import numpy as np

MATERIALS = {  # name: (density kg/m^3, UTS Pa)
    "Ti-6Al-4V": (4430.0, 950e6),
    "Inconel 718": (8190.0, 1375e6),
    "High-strength steel": (7850.0, 1100e6),
    "Aluminium 7075-T6": (2810.0, 570e6),
    "Carbon fibre (hoop)": (1600.0, 1500e6),
}
NU = 0.3


def omega(rpm):
    return rpm * 2.0 * np.pi / 60.0


def ring_burst_speed(uts, rho):
    # TODO: return the rim speed at which rho v^2 reaches the UTS
    raise NotImplementedError("ring_burst_speed")


def blade_root_formula(rho, rpm, rh, rt, k):
    # TODO: closed-form root stress of a linearly tapered blade (integrate A(r) r by hand first)
    raise NotImplementedError("blade_root_formula")


def blade_root_numeric(rho, rpm, rh, rt, k, n=2001):
    # TODO: the same by numerical integration on a grid of n radii
    raise NotImplementedError("blade_root_numeric")


def disc_stresses(rho, w, a, b, r):
    # TODO: return (sigma_r, sigma_theta) arrays for the flat annulus at radii r
    raise NotImplementedError("disc_stresses")


def disc_average_hoop(rho, w, a, b):
    # TODO: average of sigma_theta over a <= r <= b (do the integral, then check numerically)
    raise NotImplementedError("disc_average_hoop")


if __name__ == "__main__":
    for name, (rho, uts) in MATERIALS.items():
        print(f"{name:22s} {ring_burst_speed(uts, rho):6.0f} m/s")
    for k in (1.0, 0.3):
        print(k, blade_root_formula(4430.0, 5175, 0.25, 0.775, k) / 1e6, blade_root_numeric(4430.0, 5175, 0.25, 0.775, k) / 1e6)
    # TODO: (c) disc profiles, average, burst speed and a plot; (d) bisection for k
    raise NotImplementedError("parts (c) and (d)")
