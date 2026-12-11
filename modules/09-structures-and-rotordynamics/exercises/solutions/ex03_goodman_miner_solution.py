"""Solution: ex03 Goodman, S-N and Miner (Module S, concept s3).

Ti-6Al-4V fit used on the page: Basquin sigma_ar = A N^b with A = 1,497 MPa,
b = -0.068; endurance limit 500 MPa (fully reversed, 1e7 cycles); UTS 950 MPa.

Run:  python ex03_goodman_miner_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
SE, UTS, YS, A, B = 500.0, 950.0, 880.0, 1497.0, -0.068


def goodman_allowable(sm):
    """Allowable alternating stress at mean stress sm (endurance-limit line)."""
    return SE * (1 - sm / UTS)


def equivalent_reversed(sa, sm):
    """Goodman: the fully reversed amplitude that does the same damage."""
    return sa / (1 - sm / UTS)


def cycles_to_failure(sar):
    """Invert Basquin: N = (sigma_ar / A)^(1/b)."""
    return (sar / A) ** (1 / B)


def miner(rows):
    """rows: list of (sigma_ar MPa, cycles per flight). Returns damage per flight and shares."""
    d = np.array([n / cycles_to_failure(s) for s, n in rows])
    return d.sum(), d / d.sum()


def main():
    os.makedirs(OUT, exist_ok=True)
    sm, sa, f_hz = 400.0, 350.0, 1200.0
    print(f"Goodman allowable alternating stress at {sm:.0f} MPa mean: {goodman_allowable(sm):.0f} MPa")
    sar = equivalent_reversed(sa, sm)
    N = cycles_to_failure(sar)
    print(f"{sa:.0f} MPa alternating on {sm:.0f} MPa mean -> equivalent reversed {sar:.0f} MPa")
    print(f"    life {N:.2e} cycles = {N / f_hz / 60:.1f} minutes at {f_hz:,.0f} Hz")
    print(f"    10 million cycles at {f_hz:,.0f} Hz take {1e7 / f_hz / 3600:.2f} hours")

    rows = [(760.0, 1), (450.0, 1), (300.0, 30)]
    names = ["Full take-off cycle", "Reverse-thrust blip", "Gust / throttle ripple"]
    D, share = miner(rows)
    print("\nMiner sum for a three-block flight")
    for nm, (s, n), sh in zip(names, rows, share):
        print(f"    {nm:24s} {s:4.0f} MPa x {n:2d}: N = {cycles_to_failure(s):.3g}, share {sh * 100:7.3f}%")
    print(f"    damage per flight {D:.3e} -> about {1 / D:,.0f} flights")
    print(f"    the take-off cycle alone: {cycles_to_failure(760):,.0f} flights")

    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    m = np.linspace(0, UTS, 50)
    a1.plot(m, goodman_allowable(m), color="#ff5a14", lw=2, label="Goodman line (endurance)")
    a1.plot([0, YS], [YS, 0], ls="--", color="#888", lw=1, label="yield line")
    a1.plot([sm], [sa], "o", color="#222", label=f"({sm:.0f}, {sa:.0f}) MPa")
    a1.set_xlabel("Mean stress (MPa)")
    a1.set_ylabel("Alternating stress (MPa)")
    a1.legend(frameon=False)
    a1.set_title("Goodman diagram, Ti-6Al-4V")
    n = np.logspace(3, 8, 100)
    a2.semilogx(n, np.maximum(A * n ** B, SE), color="#2a7fff", lw=2)
    a2.semilogx([N], [sar], "o", color="#ff5a14")
    a2.set_xlabel("Cycles to failure")
    a2.set_ylabel("Fully reversed amplitude (MPa)")
    a2.set_title("S-N curve (Basquin)")
    fig.tight_layout()
    path = os.path.join(OUT, "ex03_goodman_sn.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
