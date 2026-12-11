"""Solution: ex08 Paris-law crack growth and inspection intervals (Module S, concept s11).

da/dN = C (dK)^m, dK = Y dsigma sqrt(pi a). Ti-6Al-4V bore: C = 1e-11
(m/cycle, MPa sqrt(m)), m = 3, Y = 0.71, dsigma = 500 MPa per flight,
K_Ic = 55 MPa sqrt(m), starting crack a_0 = 0.4 mm (the smallest a probe
reliably finds). Fast fracture when K_max = K_Ic: a_c = (K_Ic / (Y s))^2 / pi.
Inspection interval = life / 2 (a crack missed once is caught next time).

Run:  python ex08_paris_inspection_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
BASE = dict(C=1e-11, m=3.0, Y=0.71, ds=500.0, a0=0.4e-3, KIc=55.0)


def a_crit(KIc, Y, ds):
    return (KIc / (Y * ds)) ** 2 / np.pi


def life_closed(a0, ac, C, m, Y, ds):
    q = 1 - m / 2
    return (ac ** q - a0 ** q) / (C * (Y * ds * np.sqrt(np.pi)) ** m * q)


def life_numeric(a0, ac, C, m, Y, ds, n=4000):
    """Integrate dN = da / (C dK^m) on a log-spaced grid (trapezoid)."""
    a = np.geomspace(a0, ac, n)
    g = 1 / (C * (Y * ds * np.sqrt(np.pi * a)) ** m)
    return np.sum((g[1:] + g[:-1]) / 2 * np.diff(a))


def life(p):
    ac = a_crit(p["KIc"], p["Y"], p["ds"])
    return life_closed(p["a0"], ac, p["C"], p["m"], p["Y"], p["ds"]), ac


def growth_curve(p, n=400):
    """Crack size against flights, by marching the ODE with RK4 in a."""
    ac = a_crit(p["KIc"], p["Y"], p["ds"])
    N, a, out = 0.0, p["a0"], [(0.0, p["a0"])]
    f = lambda a: p["C"] * (p["Y"] * p["ds"] * np.sqrt(np.pi * a)) ** p["m"]
    dN = life(p)[0] / n
    while a < ac:
        k1 = f(a); k2 = f(a + dN / 2 * k1); k3 = f(a + dN / 2 * k2); k4 = f(a + dN * k3)
        a += dN / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        N += dN
        out.append((N, min(a, ac)))
    return np.array(out)


def main():
    os.makedirs(OUT, exist_ok=True)
    p = BASE
    N, ac = life(p)
    Nn = life_numeric(p["a0"], ac, p["C"], p["m"], p["Y"], p["ds"])
    print(f"Critical crack size a_c = {ac * 1000:.2f} mm")
    print(f"Life from 0.4 mm: closed form {N:,.0f} flights; numerical {Nn:,.0f} ({100 * (Nn / N - 1):+.2f}%)")
    print(f"Inspection interval (life / 2): {N / 2:,.0f} flights")
    n1 = life_closed(p["a0"], 1e-3, p["C"], p["m"], p["Y"], p["ds"])
    print(f"Share of life spent below 1 mm: {100 * n1 / N:.0f}%")

    print("\nSensitivity (life relative to baseline)")
    cases = [("stress +10% (550 MPa)", dict(ds=550.0)), ("a_0 halved (0.2 mm)", dict(a0=0.2e-3)),
             ("K_Ic doubled (110)", dict(KIc=110.0)), ("C doubled", dict(C=2e-11))]
    for name, ch in cases:
        q = dict(p, **ch)
        print(f"    {name:24s} x{life(q)[0] / N:.2f}")

    g = growth_curve(p)
    fig, ax = plt.subplots(figsize=(7, 4.2))
    ax.semilogy(g[:, 0], g[:, 1] * 1000, color="#ff5a14", lw=2)
    ax.axhline(ac * 1000, color="#c0392b", ls="--", lw=1, label="fast fracture")
    ax.axhline(p["a0"] * 1000, color="#2a7fff", ls="--", lw=1, label="smallest crack we can find")
    for k in (1, 2):
        ax.axvline(k * N / 2, color="#888", ls=":", lw=1)
    ax.set_xlabel("Flights")
    ax.set_ylabel("Crack depth (mm)")
    ax.set_title("Paris-law growth, Ti-6Al-4V bore, 500 MPa per flight")
    ax.legend(frameon=False)
    fig.tight_layout()
    path = os.path.join(OUT, "ex08_paris.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
