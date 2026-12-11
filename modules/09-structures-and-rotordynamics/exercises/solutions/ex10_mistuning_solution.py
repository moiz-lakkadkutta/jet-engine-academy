"""Solution: ex10 mistuned bladed disc (Module S, concept s13).

24 blades, each a unit mass-spring (stiffness 1 + s p_j), coupled to its
neighbours by springs k_c through the disc, light viscous damping 2 zeta,
forced by engine order E: F_j = exp(-i 2 pi E j / N). Steady response:
  [(1 + s p_j + 2 k_c - w^2 + i 2 zeta w) X_j - k_c (X_{j+1} + X_{j-1})] = F_j.
Tuned (s = 0): every blade peaks at w_E = sqrt(1 + 2 k_c (1 - cos(2 pi E / N)))
with amplitude 1 / (2 zeta w_E). Amplification factor AF = worst mistuned
blade peak / tuned peak. Whitehead's limit (1 + sqrt(N)) / 2.
Friction damper: single-harmonic balance of a Coulomb contact (stiffness k_d,
slip force mu N) on a unit oscillator with c = 0.004.

Run:  python ex10_mistuning_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
N = 24
PAT = np.array([0.496, 0.872, 0.149, -0.630, -0.080, -0.758, 0.571, 2.188, -0.127, -0.289, 1.114, 0.946,
                0.628, -0.681, 0.458, 1.373, -1.203, -0.083, -1.907, -1.134, -1.832, 0.198, -1.106, 0.837])


def w_engine_order(kc, E):
    return np.sqrt(1 + 2 * kc * (1 - np.cos(2 * np.pi * E / N)))


def response(w, kc, zeta, E, s, pattern):
    """Blade amplitudes |X_j| at each frequency in w (array) -> shape (len(w), N)."""
    j = np.arange(N)
    F = np.exp(-1j * 2 * np.pi * E * j / N)
    K = np.diag(1 + s * pattern + 2 * kc + 0j)
    K[j, (j + 1) % N] -= kc
    K[j, (j - 1) % N] -= kc
    A = K[None, :, :] - (w ** 2 - 1j * 2 * zeta * w)[:, None, None] * np.eye(N)[None]
    X = np.linalg.solve(A, np.broadcast_to(F, (w.size, N))[..., None])[..., 0]
    return np.abs(X)


def amplification(kc, zeta, E, s, pattern, nf=400):
    w = np.linspace(0.95, np.sqrt(1 + 4 * kc) + 0.03, nf)
    tuned = 1 / (2 * zeta * w_engine_order(kc, E))
    X = response(w, kc, zeta, E, s, pattern)
    return X.max() / tuned, X, w, tuned


def whitehead(n=N):
    return (1 + np.sqrt(n)) / 2


def damper_amplitude(w, Nn, m=1.0, k=1.0, c=0.004, kd=0.3, mu=0.5, F=1.0):
    """Harmonic balance: find X with X |k + k_eq(X) - m w^2 + i (c w + c_eq(X) w)| = F (bisection in log X)."""
    Xs = mu * Nn / kd

    def g(X):
        keq, cw = 0.0, 0.0
        if Nn > 0:
            if X <= Xs:
                keq = kd
            else:
                th = np.arccos(1 - 2 * Xs / X)
                keq = kd / np.pi * (th - np.sin(2 * th) / 2)
                cw = 4 * mu * Nn / (np.pi * X) * (1 - Xs / X)
        return X * np.hypot(k + keq - m * w * w, c * w + cw)

    lo, hi = 1e-6, 1e4
    for _ in range(80):
        mid = np.sqrt(lo * hi)
        if g(mid) > F:
            hi = mid
        else:
            lo = mid
    return np.sqrt(lo * hi)


def damper_peak(Nn):
    ws = np.linspace(0.8, 1.4, 1201)
    x = np.array([damper_amplitude(w, Nn) for w in ws])
    return x.max(), ws[x.argmax()]


def main():
    os.makedirs(OUT, exist_ok=True)
    kc, zeta, E = 0.02, 0.002, 3
    wE = w_engine_order(kc, E)
    X = response(np.array([wE]), kc, zeta, E, 0.0, PAT)[0]
    print(f"Tuned wheel (k_c {kc}, zeta {zeta}, E {E}): w_E = {wE:.5f}, every blade {X.min():.1f} to {X.max():.1f}; "
          f"1/(2 zeta w_E) = {1 / (2 * zeta * wE):.1f}")

    kc, zeta = 0.01, 0.003
    ss = [0.0, 0.0025, 0.005, 0.01, 0.02, 0.03, 0.05, 0.08]
    print(f"\nAmplification factor, page pattern (k_c {kc}, zeta {zeta}, E 3)")
    af = []
    for s in ss:
        a = amplification(kc, zeta, 3, s, PAT, nf=300)[0]
        af.append(a)
        print(f"    mistuning {s * 100:4.2f}%: AF {a:.2f}")

    rng = np.random.default_rng(2024)
    wheels = []
    for _ in range(40):
        p = rng.standard_normal(N)
        p = (p - p.mean()) / p.std()
        wheels.append([amplification(kc, zeta, 3, s, p, nf=150)[0] for s in ss])
    wheels = np.array(wheels)
    print(f"40 random wheels at 1%: median AF {np.median(wheels[:, 3]):.2f}, worst {wheels[:, 3].max():.2f}")
    print(f"Whitehead's limit for 24 blades: {whitehead():.2f}")

    print("\nFriction damper peak amplitude against normal load")
    for Nn in (0, 2, 5, 20, 200):
        pk, w = damper_peak(Nn)
        print(f"    N = {Nn:3d}: peak {pk:6.1f} at w = {w:.3f}")

    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    x = np.array(ss) * 100
    for row in wheels:
        a1.plot(x, row, color="#bbb", lw=.7)
    a1.plot(x, af, "o-", color="#ff5a14", lw=2, label="page pattern")
    a1.axhline(whitehead(), color="#c0392b", ls="--", lw=1, label="Whitehead limit")
    a1.set_xlabel("Mistuning strength (% of blade stiffness)")
    a1.set_ylabel("Amplification factor")
    a1.legend(frameon=False)
    a1.set_title("Worst blade vs a perfect wheel")
    _, Xc, wc, tuned = amplification(kc, zeta, 3, 0.01, PAT)
    for j in range(N):
        a2.plot(wc, Xc[:, j] / tuned, lw=.8)
    a2.set_xlabel("Forcing frequency / blade frequency")
    a2.set_ylabel("Blade amplitude / tuned peak")
    a2.set_title("24 blades at 1% mistuning")
    fig.tight_layout()
    path = os.path.join(OUT, "ex10_mistuning.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
