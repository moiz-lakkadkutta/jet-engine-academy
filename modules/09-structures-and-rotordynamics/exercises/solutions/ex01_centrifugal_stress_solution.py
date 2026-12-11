"""Solution: ex01 centrifugal stress (Module S, concept s1).

Run:  python ex01_centrifugal_stress_solution.py
Prints the numbers quoted on the page and saves out/ex01_disc_stress.png.
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")

# name: (density kg/m^3, UTS Pa)
MATERIALS = {
    "Ti-6Al-4V": (4430.0, 950e6),
    "Inconel 718": (8190.0, 1375e6),
    "High-strength steel": (7850.0, 1100e6),
    "Aluminium 7075-T6": (2810.0, 570e6),
    "Carbon fibre (hoop)": (1600.0, 1500e6),
}
NU = 0.3
_trapz = getattr(np, "trapezoid", None) or np.trapz  # numpy 2 renamed trapz


def omega(rpm):
    return rpm * 2.0 * np.pi / 60.0


def ring_burst_speed(uts, rho):
    """Thin ring: sigma = rho v^2, so v_burst = sqrt(UTS / rho)."""
    return np.sqrt(uts / rho)


def blade_root_formula(rho, rpm, rh, rt, k):
    """Root stress of a linearly tapered blade, A(r) = A_root (1 - (1-k)(r-rh)/L)."""
    L = rt - rh
    return rho * omega(rpm) ** 2 * L * (rh * (1 + k) / 2 + L * (1 + 2 * k) / 6)


def blade_root_numeric(rho, rpm, rh, rt, k, n=2001):
    """sigma_root = rho w^2 / A(rh) * integral_rh^rt A(r) r dr (trapezoid on a fine grid)."""
    r = np.linspace(rh, rt, n)
    A = 1 - (1 - k) * (r - rh) / (rt - rh)
    return rho * omega(rpm) ** 2 * _trapz(A * r, r)


def disc_stresses(rho, w, a, b, r):
    """Lame solution for a flat rotating annulus with free bore (a) and rim (b)."""
    c = (3 + NU) / 8 * rho * w * w
    sr = c * (a * a + b * b - a * a * b * b / r ** 2 - r * r)
    st = c * (a * a + b * b + a * a * b * b / r ** 2 - (1 + 3 * NU) / (3 + NU) * r * r)
    return sr, st


def disc_average_hoop(rho, w, a, b):
    """Average hoop stress over the section = rho w^2 (a^2 + ab + b^2) / 3."""
    return rho * w * w * (a * a + a * b + b * b) / 3


def main():
    os.makedirs(OUT, exist_ok=True)
    print("(a) Thin-ring burst rim speed, v = sqrt(UTS / rho)")
    for name, (rho, uts) in MATERIALS.items():
        print(f"    {name:22s} {ring_burst_speed(uts, rho):6.0f} m/s")

    rho_ti = MATERIALS["Ti-6Al-4V"][0]
    rpm, rh, rt = 5175.0, 0.25, 0.775
    print("\n(b) Blade root stress, Ti-6Al-4V, 5,175 rpm, hub 0.25 m, tip 0.775 m")
    for k in (1.0, 0.3):
        f = blade_root_formula(rho_ti, rpm, rh, rt, k) / 1e6
        nmc = blade_root_numeric(rho_ti, rpm, rh, rt, k) / 1e6
        print(f"    k = {k:.1f}: formula {f:6.1f} MPa, numerical {nmc:6.1f} MPa")

    rho, uts = MATERIALS["Inconel 718"]
    a, b, rpm_d = 0.06, 0.25, 15000.0
    w = omega(rpm_d)
    r = np.linspace(a, b, 400)
    sr, st = disc_stresses(rho, w, a, b, r)
    avg = disc_average_hoop(rho, w, a, b)
    w_burst = np.sqrt(uts / (rho * (a * a + a * b + b * b) / 3))
    print("\n(c) Flat IN718 disc, bore 0.06 m, rim 0.25 m, 15,000 rpm")
    print(f"    bore hoop {st[0] / 1e6:6.0f} MPa, rim hoop {st[-1] / 1e6:5.0f} MPa, average hoop {avg / 1e6:5.0f} MPa")
    print(f"    radial stress at bore / rim: {sr[0]:.1e} / {sr[-1]:.1e} Pa (free surfaces)")
    print(f"    burst speed (average hoop = UTS): {w_burst * 60 / (2 * np.pi):,.0f} rpm")

    lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if blade_root_formula(rho_ti, rpm, rh, rt, mid) > 250e6:
            hi = mid
        else:
            lo = mid
    print(f"\n(d) Taper ratio that brings the root to 250 MPa: k = {lo:.2f}")

    fig, ax = plt.subplots(figsize=(7, 4.2))
    ax.plot(r * 1000, st / 1e6, color="#ff5a14", lw=2, label="hoop")
    ax.plot(r * 1000, sr / 1e6, color="#8a95a5", lw=2, label="radial")
    ax.axhline(avg / 1e6, ls="--", color="#444", lw=1, label="average hoop")
    ax.axhline(uts / 1e6, ls=":", color="#c0392b", lw=1, label="UTS")
    ax.set_xlabel("Radius (mm)")
    ax.set_ylabel("Stress (MPa)")
    ax.set_title("Flat IN718 disc at 15,000 rpm")
    ax.legend(frameon=False)
    fig.tight_layout()
    path = os.path.join(OUT, "ex01_disc_stress.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
