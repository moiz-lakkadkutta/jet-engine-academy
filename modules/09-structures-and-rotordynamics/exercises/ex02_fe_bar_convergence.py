"""ex02 - Finite elements for a spinning bar (concept s2, level 3, about 90 min)

Goal: write a tiny FE code, watch it converge, and measure its order.

Background (five lines):
  1. Model the blade as a 1D bar, hub 0.25 m to tip 0.775 m, Ti-6Al-4V (E 114 GPa, rho 4,430), 5,175 rpm.
  2. Body force per length q(r) = rho w^2 r A(r); fixed at the root, free at the tip.
  3. Element stiffness k_e = int E A N' N'^T dr, load f_e = int N q dr (3-point Gauss is exact enough).
  4. Linear elements give constant stress per element (a staircase); quadratic give linear stress.
  5. Displacements at nodes are exact for this 1D problem; stresses converge at order 1 (linear) / 2 (quadratic).

Tasks:
  1. assemble and solve with 1, 2, 4, 8, 16, 32 linear elements; plot the staircase against the exact curve;
  2. repeat with quadratic elements; log-log plot of root-stress error against element size; fit the slopes;
  3. repeat with a tapered blade, A(r) = 1 - (1 - k)(r - rh)/L, k = 0.4 (exact root 227.1 MPa).

Self-check (tolerance 1%): linear root errors -41.5%, -16.5%, -7.2%, -3.3% ...; quadratic +8.5%, +2.1%, +0.53% ...;
observed orders 1.0 and 2.0; tapered linear tip errors +10.2%, +3.1%, +0.81%, +0.21%.
Solution: solutions/ex02_fe_bar_convergence_solution.py
"""
import numpy as np

RHO, E = 4430.0, 114e9
RPM, RH, RT = 5175.0, 0.25, 0.775
L = RT - RH
W2 = (RPM * 2 * np.pi / 60) ** 2


def area(r, k):
    return 1 - (1 - k) * (r - RH) / L


def exact_root(k):
    return RHO * W2 * L * (RH * (1 + k) / 2 + L * (1 + 2 * k) / 6)


def solve_fe(n, quad=False, k=1.0):
    """Return (nodal displacements, list of element stress pairs ((r1, s1), (r2, s2)), root stress)."""
    # TODO: element loop with Gauss points, assemble K and f, fix node 0, solve, recover stresses
    raise NotImplementedError("solve_fe")


if __name__ == "__main__":
    for quad in (False, True):
        errs = [(solve_fe(n, quad)[2] / exact_root(1.0) - 1) * 100 for n in (1, 2, 4, 8, 16, 32)]
        print("quadratic" if quad else "linear", ", ".join(f"{e:+.2f}" for e in errs))
    # TODO: observed order, tapered case, plots saved to ../out/
