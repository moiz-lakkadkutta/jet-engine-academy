"""Solution: ex02 finite elements for a spinning bar (Module S, concept s2).

A Ti-6Al-4V blade modelled as a 1D bar from hub r = 0.25 m to tip 0.775 m,
spinning at 5,175 rpm, fixed at the root. Body force per unit length
q(r) = rho w^2 r A(r). Linear (2-node) and quadratic (3-node) elements,
3-point Gauss integration, root stress taken from the first element.

Run:  python ex02_fe_bar_convergence_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
RHO, E = 4430.0, 114e9
RPM, RH, RT = 5175.0, 0.25, 0.775
L = RT - RH
W2 = (RPM * 2 * np.pi / 60) ** 2
GP = [(-np.sqrt(0.6), 5 / 9), (0.0, 8 / 9), (np.sqrt(0.6), 5 / 9)]


def area(r, k):
    return 1 - (1 - k) * (r - RH) / L


def exact_root(k):
    return RHO * W2 * L * (RH * (1 + k) / 2 + L * (1 + 2 * k) / 6)


def exact_sigma(r, k, m=200):
    x = np.linspace(r, RT, m + 1)
    y = area(x, k) * x
    return RHO * W2 * np.sum((y[1:] + y[:-1]) / 2 * np.diff(x)) / area(r, k)


def solve_fe(n, quad=False, k=1.0):
    """Return node radii, displacements, element stress pairs and root stress."""
    p = 2 if quad else 1
    N = n * p + 1
    h = L / n
    K = np.zeros((N, N))
    f = np.zeros(N)
    for e in range(n):
        r1 = RH + e * h
        for xi, wt in GP:
            s = (xi + 1) / 2
            r = r1 + s * h
            J = h / 2
            Ar = area(r, k)
            q = RHO * W2 * r * Ar
            if quad:
                Nf = np.array([2 * (s - .5) * (s - 1), 4 * s * (1 - s), 2 * s * (s - .5)])
                dN = np.array([4 * s - 3, 4 - 8 * s, 4 * s - 1]) / h
            else:
                Nf = np.array([1 - s, s])
                dN = np.array([-1.0, 1.0]) / h
            idx = slice(e * p, e * p + p + 1)
            f[idx] += Nf * q * J * wt
            K[idx, idx] += E * Ar * np.outer(dN, dN) * J * wt
    u = np.zeros(N)
    u[1:] = np.linalg.solve(K[1:, 1:], f[1:])
    pairs = []
    for e in range(n):
        r1 = RH + e * h
        if quad:
            u0, u1, u2 = u[2 * e:2 * e + 3]
            d = lambda s: E * (u0 * (4 * s - 3) + u1 * (4 - 8 * s) + u2 * (4 * s - 1)) / h
            pairs.append(((r1, d(0.0)), (r1 + h, d(1.0))))
        else:
            sig = E * (u[e + 1] - u[e]) / h
            pairs.append(((r1, sig), (r1 + h, sig)))
    return u, pairs, pairs[0][0][1]


def main():
    os.makedirs(OUT, exist_ok=True)
    ns = [1, 2, 4, 8, 16, 32]
    print(f"Exact root stress (uniform): {exact_root(1.0) / 1e6:.1f} MPa")
    res = {}
    for quad in (False, True):
        errs = []
        for n in ns:
            _, _, root = solve_fe(n, quad, 1.0)
            errs.append((root - exact_root(1.0)) / exact_root(1.0) * 100)
        res[quad] = errs
        lab = "quadratic" if quad else "linear"
        print(f"{lab:9s} root error %: " + ", ".join(f"{x:+.2f}" for x in errs))
        order = np.log(abs(errs[-2]) / abs(errs[-1])) / np.log(2)
        print(f"          observed order of convergence (n 16 -> 32): {order:.2f}")

    k = 0.4
    print(f"\nTapered blade k = {k}: exact root {exact_root(k) / 1e6:.1f} MPa")
    tip_exact = np.trapezoid if hasattr(np, "trapezoid") else np.trapz
    rr = np.linspace(RH, RT, 801)
    sig = np.array([exact_sigma(r, k) for r in rr])
    u_tip = tip_exact(sig, rr) / E
    lin = []
    for n in ns:
        u, _, root = solve_fe(n, False, k)
        lin.append(((root / exact_root(k) - 1) * 100, (u[-1] / u_tip - 1) * 100))
    print("linear root error %: " + ", ".join(f"{a:+.2f}" for a, _ in lin))
    print("linear tip error %:  " + ", ".join(f"{b:+.2f}" for _, b in lin))

    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    rr2 = np.linspace(RH, RT, 200)
    a1.plot(rr2, [exact_sigma(r, 1.0) / 1e6 for r in rr2], color="#222", lw=2, label="exact")
    for n, c in ((2, "#ff5a14"), (8, "#2a7fff")):
        _, pairs, _ = solve_fe(n, False, 1.0)
        xs = [p[0] for pr in pairs for p in pr]
        ys = [p[1] / 1e6 for pr in pairs for p in pr]
        a1.plot(xs, ys, color=c, lw=1.5, label=f"{n} linear elements")
    a1.set_xlabel("Radius (m)")
    a1.set_ylabel("Stress (MPa)")
    a1.legend(frameon=False)
    a1.set_title("Stress staircase")
    h = L / np.array(ns)
    a2.loglog(h, np.abs(res[False]), "o-", color="#ff5a14", label="linear (slope 1)")
    a2.loglog(h, np.abs(res[True]), "s-", color="#2a7fff", label="quadratic (slope 2)")
    a2.xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    a2.set_xlabel("Element length h (m)")
    a2.set_ylabel("|root stress error| (%)")
    a2.legend(frameon=False)
    a2.set_title("Convergence")
    fig.tight_layout()
    path = os.path.join(OUT, "ex02_fe_convergence.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
