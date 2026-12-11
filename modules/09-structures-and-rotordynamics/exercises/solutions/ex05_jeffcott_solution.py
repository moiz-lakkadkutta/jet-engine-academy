"""Solution: ex05 the Jeffcott rotor (Module S, concept s6).

Steady state: A/e = r^2 / sqrt((1 - r^2)^2 + (2 zeta r)^2), phase
atan2(2 zeta r, 1 - r^2), with r = Omega / omega_n.
Run-up: nondimensional time tau = omega_n t, speed ratio r = alpha * tau
(alpha = nondimensional acceleration), whirl x, y driven by the unbalance:
  x'' + 2 zeta x' + x = r^2 cos(theta) + alpha sin(theta)
  y'' + 2 zeta y' + y = r^2 sin(theta) - alpha cos(theta),  theta' = r
integrated with classical RK4.

Run:  python ex05_jeffcott_solution.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")


def amplitude(r, z):
    return r * r / np.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2)


def phase_deg(r, z):
    return np.degrees(np.arctan2(2 * z * r, 1 - r * r))


def run_up(alpha, z, r0=0.0, r1=2.2, dt=0.02):
    """Return (r history, amplitude history, peak amplitude, r at peak)."""
    s = np.array([0, 0, 0, 0, 0, r0], dtype=float)   # x, x', y, y', theta, r

    def der(s):
        x, vx, y, vy, th, r = s
        c, sn = np.cos(th), np.sin(th)
        return np.array([vx, -2 * z * vx - x + r * r * c + alpha * sn,
                         vy, -2 * z * vy - y + r * r * sn - alpha * c, r, alpha])

    rs, amps = [], []
    peak, r_pk = 0.0, 0.0
    while s[5] < r1:
        k1 = der(s)
        k2 = der(s + dt / 2 * k1)
        k3 = der(s + dt / 2 * k2)
        k4 = der(s + dt * k3)
        s = s + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        A = np.hypot(s[0], s[2])
        rs.append(s[5])
        amps.append(A)
        if A > peak:
            peak, r_pk = A, s[5]
    return np.array(rs), np.array(amps), peak, r_pk


def main():
    os.makedirs(OUT, exist_ok=True)
    z = 0.05
    print(f"zeta {z}: A/e at r = 1 is {amplitude(1.0, z):.3f}, phase {phase_deg(1.0, z):.1f} deg (1/(2 zeta) = {1 / (2 * z):.1f})")
    r_pk = 1 / np.sqrt(1 - 2 * z * z)
    print(f"    true peak {amplitude(r_pk, z):.3f} at r = {r_pk:.4f}")
    r = np.linspace(0, 3, 30001)
    a = amplitude(r, z)
    print(f"    numerical check of the peak: {a.max():.3f} at r = {r[a.argmax()]:.4f}")
    print(f"    well above critical (r = 3): A/e = {amplitude(3.0, z):.3f}, phase {phase_deg(3.0, z):.1f} deg (mass centre inside)")

    print("\nRun-up through the critical (RK4)")
    traces = {}
    for alpha, r0, r1, dt in ((0.01, 0.0, 2.2, 0.02), (0.0005, 0.5, 1.3, 0.05)):
        rs, amps, pk, rp = run_up(alpha, z, r0, r1, dt)
        traces[alpha] = (rs, amps)
        print(f"    alpha {alpha:g}: peak A/e {pk:.2f} at r = {rp:.3f}")
    print("    fast run-ups peak lower and later; slow ones approach the steady 10.0")

    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    rr = np.linspace(0, 3, 600)
    for zz, c in ((0.02, "#c0392b"), (0.05, "#ff5a14"), (0.1, "#2a7fff"), (0.3, "#555")):
        a1.plot(rr, amplitude(rr, zz), color=c, lw=1.6, label=f"zeta {zz}")
    a1.set_ylim(0, 15)
    a1.set_xlabel("Speed ratio r")
    a1.set_ylabel("Whirl / offset A/e")
    a1.legend(frameon=False)
    a1.set_title("Steady whirl")
    a2.plot(rr, amplitude(rr, z), color="#bbb", lw=1, label="steady, zeta 0.05")
    for alpha, c in ((0.01, "#ff5a14"), (0.0005, "#2a7fff")):
        a2.plot(*traces[alpha], color=c, lw=1, label=f"run-up alpha {alpha:g}")
    a2.set_xlim(0, 2.2)
    a2.set_ylim(0, 12)
    a2.set_xlabel("Speed ratio r")
    a2.set_ylabel("A/e")
    a2.legend(frameon=False)
    a2.set_title("Accelerating through the critical")
    fig.tight_layout()
    path = os.path.join(OUT, "ex05_jeffcott.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
