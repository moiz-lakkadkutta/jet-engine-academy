"""Solution: ex07 creep life with Larson-Miller (Module S, concept s4).

Page fit for a nickel turbine-blade alloy: P = T_K (C + log10 t_h), C = 20,
P(sigma) = 1000 (46.6 - 7.7 log10 sigma_MPa). So
    t_h = 10^(P / T_K - C).
Mission damage (Robinson's rule): D = sum h_i / t_i.

Run:  python ex07_larson_miller_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
C = 20.0


def lm_parameter(s_mpa):
    return 1000 * (46.6 - 7.7 * np.log10(s_mpa))


def life_hours(T_c, s_mpa):
    return 10 ** (lm_parameter(s_mpa) / (T_c + 273.15) - C)


def flight_damage(rows):
    """rows: (hours, T in C, stress MPa). Returns damage per flight and shares."""
    d = np.array([h / life_hours(T, s) for h, T, s in rows])
    return d.sum(), d / d.sum()


MISSION = [(2 / 60, 1050.0, 200.0), (20 / 60, 980.0, 200.0), (2.0, 900.0, 200.0)]
NAMES = ["Take-off (2 min, 1,050 C)", "Climb (20 min, 980 C)", "Cruise (2 h, 900 C)"]


def main():
    os.makedirs(OUT, exist_ok=True)
    for T in (950, 965, 1050, 900):
        print(f"Life at {T:5,d} C and 200 MPa: {life_hours(T, 200):10,.0f} h")
    print(f"Rule of thumb: +15 C costs a factor {life_hours(950, 200) / life_hours(965, 200):.2f} (about half)")

    D, sh = flight_damage(MISSION)
    print(f"\nCreep damage per flight: {D:.2e} -> {1 / D:,.0f} flights")
    for n, s in zip(NAMES, sh):
        print(f"    {n:28s} {s * 100:4.0f}%")

    print("\nDerate study: take-off temperature lowered by")
    for dT in (0, 10, 20, 30):
        rows = [(MISSION[0][0], MISSION[0][1] - dT, 200.0)] + MISSION[1:]
        Dd, _ = flight_damage(rows)
        print(f"    {dT:2d} C: {1 / Dd:8,.0f} flights (x{D / Dd:.2f})")

    fig, ax = plt.subplots(figsize=(7, 4.2))
    T = np.linspace(850, 1100, 200)
    for s, c in ((150, "#2a7fff"), (200, "#ff5a14"), (300, "#c0392b")):
        ax.semilogy(T, life_hours(T, s), color=c, lw=2, label=f"{s} MPa")
    ax.set_xlabel("Metal temperature (C)")
    ax.set_ylabel("Rupture life (h)")
    ax.set_title("Larson-Miller: life falls tenfold every 50-60 C")
    ax.legend(frameon=False)
    ax.grid(alpha=.3, which="both")
    fig.tight_layout()
    path = os.path.join(OUT, "ex07_larson_miller.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
