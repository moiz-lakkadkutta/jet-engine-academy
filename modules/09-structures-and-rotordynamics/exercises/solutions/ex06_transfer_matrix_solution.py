"""Solution: ex06 critical speeds by the transfer-matrix method (Module S, concept s6).

Myklestad-Prohl: the shaft is cut into N massless elastic segments with the
mass lumped at N + 1 stations. The state vector z = [y, theta, M, V] is
carried station to station by field matrices (beam bending) and point
matrices (inertia force m w^2 y). For a simply supported shaft the unknowns
at the left end are theta and V (y = M = 0); the boundary determinant
D(w) = det [[y], [M]] at the right end changes sign at each critical speed.

Shaft: steel, 50 mm diameter, 1.0 m between bearings, 20 segments.
Disc: 20 kg point mass at mid-span (no rotary inertia).

Run:  python ex06_transfer_matrix_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
E, RHO, D, LEN, NSEG = 200e9, 7850.0, 0.050, 1.0, 20
I = np.pi * D ** 4 / 64
A = np.pi * D ** 2 / 4


def station_masses(disc_mass=0.0):
    l = LEN / NSEG
    m = np.full(NSEG + 1, RHO * A * l)
    m[0] = m[-1] = RHO * A * l / 2
    m[NSEG // 2] += disc_mass
    return m


def field(l):
    EI = E * I
    return np.array([[1, l, l * l / (2 * EI), l ** 3 / (6 * EI)],
                     [0, 1, l / EI, l * l / (2 * EI)],
                     [0, 0, 1, l],
                     [0, 0, 0, 1]])


def point(m, w):
    P = np.eye(4)
    P[3, 0] = m * w * w       # shear picks up the centrifugal force m w^2 y of the whirling mass
    return P


def transfer(w, masses):
    l = LEN / NSEG
    T = point(masses[0], w)
    for i in range(1, NSEG + 1):
        T = point(masses[i], w) @ field(l) @ T
    return T


def boundary_det(w, masses):
    T = transfer(w, masses)
    # columns for the unknowns theta (1) and V (3); rows for y (0) and M (2)
    return T[0, 1] * T[2, 3] - T[0, 3] * T[2, 1]


def critical_speeds(masses, rpm_max=30000, count=2, step=20.0):
    out = []
    rpms = np.arange(step, rpm_max, step)
    w = rpms * 2 * np.pi / 60
    d = np.array([boundary_det(x, masses) for x in w])
    for i in np.where(np.sign(d[:-1]) != np.sign(d[1:]))[0]:
        lo, hi = w[i], w[i + 1]
        for _ in range(60):
            mid = 0.5 * (lo + hi)
            if np.sign(boundary_det(mid, masses)) == np.sign(boundary_det(lo, masses)):
                lo = mid
            else:
                hi = mid
        out.append(0.5 * (lo + hi) * 60 / (2 * np.pi))
        if len(out) == count:
            break
    return out


def mode_shape(w, masses):
    """Displacements along the shaft at a critical speed (theta0 = 1, V0 from the y boundary)."""
    l = LEN / NSEG
    T = transfer(w, masses)
    V0 = -T[0, 1] / T[0, 3]
    z = np.array([0.0, 1.0, 0.0, V0])
    ys = [0.0]
    z = point(masses[0], w) @ z
    for i in range(1, NSEG + 1):
        z = point(masses[i], w) @ field(l) @ z
        ys.append(z[0])
    ys = np.array(ys)
    return ys / np.abs(ys).max()


def main():
    os.makedirs(OUT, exist_ok=True)
    analytic = [(n * np.pi / LEN) ** 2 * np.sqrt(E * I / (RHO * A)) * 60 / (2 * np.pi) for n in (1, 2)]
    bare = critical_speeds(station_masses(0.0))
    disc = critical_speeds(station_masses(20.0))
    print(f"Bare shaft critical speeds: {bare[0]:,.0f} and {bare[1]:,.0f} rpm "
          f"(analytic {analytic[0]:,.0f} / {analytic[1]:,.0f})")
    print(f"With a 20 kg mid-span disc: {disc[0]:,.0f} and {disc[1]:,.0f} rpm")
    print(f"    second critical changes by {100 * (disc[1] / bare[1] - 1):+.2f}% "
          "(mid-span is a node of mode 2, so the disc does not move)")

    x = np.linspace(0, LEN, NSEG + 1)
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    rpms = np.linspace(100, 30000, 1500)
    for m, c, lab in ((station_masses(0), "#2a7fff", "bare"), (station_masses(20), "#ff5a14", "with disc")):
        d = np.array([boundary_det(r * np.pi / 30, m) for r in rpms])
        a1.plot(rpms, np.sign(d) * np.log10(1 + np.abs(d) / np.abs(d).max() * 1e6), color=c, lw=1.4, label=lab)
    a1.axhline(0, color="#444", lw=.8)
    a1.set_xlabel("Speed (rpm)")
    a1.set_ylabel("sign(D) log10(1 + |D|)  (scaled)")
    a1.set_title("Boundary determinant")
    a1.legend(frameon=False)
    for rpm, c, lab in ((bare[0], "#2a7fff", "mode 1 bare"), (bare[1], "#2a7fff", "mode 2 bare"), (disc[0], "#ff5a14", "mode 1 with disc")):
        ls = "-" if "1" in lab else "--"
        a2.plot(x, mode_shape(rpm * np.pi / 30, station_masses(20 if "disc" in lab else 0)), ls, color=c, label=f"{lab} ({rpm:,.0f} rpm)")
    a2.set_xlabel("Position along shaft (m)")
    a2.set_ylabel("Normalised deflection")
    a2.legend(frameon=False, fontsize=8)
    a2.set_title("Mode shapes")
    fig.tight_layout()
    path = os.path.join(OUT, "ex06_transfer_matrix.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
