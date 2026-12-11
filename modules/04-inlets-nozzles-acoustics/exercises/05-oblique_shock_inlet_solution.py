"""Exercise 3, worked solution: oblique-shock inlet design, Oswatitsch optimum,
shock-on-lip cowl placement and off-design capture.

Run:  python3 05-oblique_shock_inlet_solution.py     (saves inlet_recovery.png)
"""
import numpy as np
from scipy.optimize import brentq, minimize_scalar, minimize
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

G = 1.4
D2R = np.pi / 180


def normal_shock(M1, g=G):
    M2 = np.sqrt((1 + (g - 1) / 2 * M1 ** 2) / (g * M1 ** 2 - (g - 1) / 2))
    p21 = 1 + 2 * g / (g + 1) * (M1 ** 2 - 1)
    pt21 = (((g + 1) / 2 * M1 ** 2) / (1 + (g - 1) / 2 * M1 ** 2)) ** (g / (g - 1)) * p21 ** (-1 / (g - 1))
    return M2, pt21


def theta_beta_mach(M, beta, g=G):
    return np.arctan(2 / np.tan(beta) * (M ** 2 * np.sin(beta) ** 2 - 1) / (M ** 2 * (g + np.cos(2 * beta)) + 2))


def beta_of_max_theta(M, g=G):
    res = minimize_scalar(lambda b: -theta_beta_mach(M, b, g), bounds=(np.arcsin(1 / M) + 1e-6, np.pi / 2), method="bounded", options={"xatol": 1e-10})
    return res.x


def theta_max(M, g=G):
    return theta_beta_mach(M, beta_of_max_theta(M, g), g) / D2R


def oblique(M, theta_deg, g=G):
    th = theta_deg * D2R
    bm = beta_of_max_theta(M, g)
    if theta_beta_mach(M, bm, g) < th:
        return None
    beta = brentq(lambda b: theta_beta_mach(M, b, g) - th, np.arcsin(1 / M) + 1e-9, bm)
    Mn = M * np.sin(beta)
    Mn2, pt = normal_shock(Mn, g)
    return beta / D2R, Mn2 / np.sin(beta - th), pt, Mn


def recovery(M, angles, detail=False):
    pt, out = 1.0, []
    for a in angles:
        if a <= 0:
            continue
        if M <= 1.0001:
            return (0.0, out) if detail else 0.0
        o = oblique(M, a)
        if o is None:
            return (0.0, out) if detail else 0.0
        out.append((a, o[0], o[3], o[2]))
        pt *= o[2]; M = o[1]
    M2, ptn = normal_shock(M) if M > 1 else (M, 1.0)
    out.append(("normal", 90.0, M, ptn))
    return (pt * ptn, out) if detail else pt * ptn


def mil_spec(M):
    return 1 - 0.075 * (M - 1) ** 1.35


def best_angles(M, n):
    x0 = np.full(n, 8.0)
    res = minimize(lambda a: -recovery(M, a) if np.all(a > 0) else 1, x0, method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-9, "maxiter": 4000})
    return res.x, -res.fun


def lip_for_design(M, t1, t2, hinge2_x=1.2):
    """cowl lip where both shocks meet (shock-on-lip) at the design Mach"""
    b1 = oblique(M, t1)[0] * D2R
    M1 = oblique(M, t1)[1]
    b2 = (t1 + oblique(M1, t2)[0]) * D2R
    h2 = np.array([hinge2_x, hinge2_x * np.tan(t1 * D2R)])
    x = (h2[1] - h2[0] * np.tan(b2)) / (np.tan(b1) - np.tan(b2))
    return np.array([x, x * np.tan(b1)])


def capture_ratio(M, t1, t2, lip, hinge2_x=1.2):
    """trace the streamline through the lip back upstream through the shocks"""
    o1 = oblique(M, t1); o2 = oblique(o1[1], t2)
    lines = [(np.array([0, 0]), o1[0] * D2R), (np.array([hinge2_x, hinge2_x * np.tan(t1 * D2R)]), (t1 + o2[0]) * D2R)]
    defl = [0, t1 * D2R, (t1 + t2) * D2R]
    side = lambda p, l: (p[0] - l[0][0]) * np.sin(l[1]) - (p[1] - l[0][1]) * np.cos(l[1])
    zone = sum(1 for l in lines if side(lip, l) > 0)
    p = lip.astype(float)
    for z in range(zone, 0, -1):
        p0, a = lines[z - 1]
        u = -np.array([np.cos(defl[z]), np.sin(defl[z])]); d = np.array([np.cos(a), np.sin(a)])
        cross = lambda a, b: a[0] * b[1] - a[1] * b[0]
        t = cross(p0 - p, d) / cross(u, d)
        p = p + u * t
    return p[1] / lip[1]


if __name__ == "__main__":
    r0, r1, r2 = recovery(2, []), recovery(2, [10]), recovery(2, [10, 10])
    print(f"Mach 2 recovery: pitot {r0:.4f}, one 10 deg ramp {r1:.4f}, two 10 deg ramps {r2:.4f}")
    assert abs(r0 - 0.7209) < 1e-3 and abs(r1 - 0.8662) < 1e-3 and abs(r2 - 0.9549) < 1e-3
    print(f"theta_max: M1.3 {theta_max(1.3):.1f}, M1.5 {theta_max(1.5):.1f}, M2 {theta_max(2):.2f}, M3 {theta_max(3):.1f} deg")
    for M in (2.0, 2.5):
        a, r = best_angles(M, 2)
        rec, det = recovery(M, a, detail=True)
        mn = ", ".join(f"{d[2]:.3f}" for d in det)
        print(f"Best two ramps at Mach {M}: {a[0]:.2f} and {a[1]:.2f} deg, recovery {r:.4f}; normal Mach of each shock: {mn}")
        if M == 2.0:
            assert r > r2
            assert abs(det[0][2] - det[1][2]) < 0.01, "Oswatitsch: equal oblique-shock strengths"
    lip = lip_for_design(2, 10, 10)
    print(f"Cowl lip for shock-on-lip at Mach 2: x = {lip[0]:.3f}, y = {lip[1]:.3f} (page uses 2.085, 1.707)")
    for M in (1.8, 2.0, 2.2, 2.5):
        print(f"  capture ratio at Mach {M}: {capture_ratio(M, 10, 10, lip):.3f}" + ("  (shocks ahead of the lip: spillage)" if M < 2 else "  (shocks inside the cowl)" if M > 2 else "  (design: shock on lip)"))
    Ms = np.linspace(1.3, 3.0, 60)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(Ms, [recovery(m, []) for m in Ms], label="pitot (one normal shock)")
    for n in (1, 2, 3):
        ax.plot(Ms, [best_angles(m, n)[1] for m in Ms], label=f"{n} optimised ramp(s) + normal shock")
    ax.plot(Ms, mil_spec(Ms), "k--", label="MIL-E-5008B")
    ax.set(xlabel="Flight Mach", ylabel="Total-pressure recovery", ylim=(0.4, 1.0)); ax.legend()
    fig.savefig("inlet_recovery.png", dpi=120)
    print("All checks passed. Saved inlet_recovery.png")
