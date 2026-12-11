"""Exercise 2, worked solution: quasi-1D nozzle flow with a normal shock, Cfg,
and (extension) a MacCormack time-marching check against the exact solution.

Run:  python3 04-quasi1d_nozzle_solution.py      (saves nozzle_family.png, maccormack.png)
"""
import numpy as np
from scipy.optimize import brentq
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

G = 1.4
R = 287.0


def area_mach(M, g=G):
    return (1 / M) * ((2 / (g + 1)) * (1 + (g - 1) / 2 * M * M)) ** ((g + 1) / (2 * (g - 1)))


def p_pt(M, g=G):
    return (1 + (g - 1) / 2 * M * M) ** (-g / (g - 1))


def mach_from_area(ratio, supersonic, g=G):
    if ratio <= 1 + 1e-12:
        return 1.0
    f = lambda M: area_mach(M, g) - ratio
    return brentq(f, 1 + 1e-9, 50) if supersonic else brentq(f, 1e-9, 1 - 1e-12)


def normal_shock(M1, g=G):
    M2 = np.sqrt((1 + (g - 1) / 2 * M1 ** 2) / (g * M1 ** 2 - (g - 1) / 2))
    p21 = 1 + 2 * g / (g + 1) * (M1 ** 2 - 1)
    pt21 = (((g + 1) / 2 * M1 ** 2) / (1 + (g - 1) / 2 * M1 ** 2)) ** (g / (g - 1)) * p21 ** (-1 / (g - 1))
    return M2, p21, pt21


def regime_bounds(ar, g=G):
    Msub, Msup = mach_from_area(ar, False, g), mach_from_area(ar, True, g)
    n1 = 1 / p_pt(Msub, g)
    nd = 1 / p_pt(Msup, g)
    n2 = 1 / (p_pt(Msup, g) * normal_shock(Msup, g)[1])
    return n1, n2, nd


def geometry(ar=1.6875, n=241):
    """throat at x = 0 with At = 1; contraction from A = 5.06 at x = -0.7; cone to ar at x = 0.6"""
    x = np.linspace(-0.7, 0.6, n)
    r_t, r_in, r_e = 1.0, np.sqrt(5.0625), np.sqrt(ar)
    r = np.where(x < 0, r_t + (r_in - r_t) * 0.5 * (1 - np.cos(np.pi * x / -0.7)), r_t + (r_e - r_t) * x / 0.6)
    return x, r ** 2


def solve(x, A, NPR, g=G):
    At, Ae = A.min(), A[-1]
    ar = Ae / At
    ithroat = int(np.argmin(A))
    pa = 1 / NPR
    n1, n2, nd = regime_bounds(ar, g)
    M = np.empty_like(A)
    shock = None
    if NPR <= n1:                                     # subsonic venturi
        Me = np.sqrt(2 / (g - 1) * (NPR ** ((g - 1) / g) - 1))
        Astar = Ae / area_mach(Me, g)
        M = np.array([mach_from_area(a / Astar, False, g) for a in A])
        p = p_pt(M, g)
        pe = pa
        mdot = None
    else:
        M[: ithroat + 1] = [mach_from_area(a / At, False, g) for a in A[: ithroat + 1]]
        if NPR < n2:                                  # normal shock in the divergent part
            def resid(Ms):
                ptr = normal_shock(Ms, g)[2]
                Me = mach_from_area(ar * ptr, False, g)
                return ptr * p_pt(Me, g) - pa
            Ms = brentq(resid, 1 + 1e-9, mach_from_area(ar, True, g) - 1e-9)
            ptr = normal_shock(Ms, g)[2]
            As = area_mach(Ms, g) * At
            shock = (np.interp(As, A[ithroat:], x[ithroat:]), As / At, Ms)
            p = np.empty_like(A)
            p[: ithroat + 1] = p_pt(M[: ithroat + 1], g)
            for i in range(ithroat + 1, len(A)):
                if A[i] < As:
                    M[i] = mach_from_area(A[i] / At, True, g); p[i] = p_pt(M[i], g)
                else:
                    M[i] = mach_from_area(A[i] / At * ptr, False, g); p[i] = ptr * p_pt(M[i], g)
            pe = pa
        else:                                         # fully supersonic in the divergent part
            M[ithroat + 1:] = [mach_from_area(a / At, True, g) for a in A[ithroat + 1:]]
            p = p_pt(M, g)
            pe = p[-1]
    # gross-thrust coefficient (Tt = 1 K, pt = 1 Pa, At = 1 m^2: everything scales out)
    Me = M[-1]
    Te = 1 / (1 + (g - 1) / 2 * Me ** 2)
    Ve = Me * np.sqrt(g * R * Te)
    if NPR <= n1:
        mdot = np.sqrt(g / R) * Me * (1 + (g - 1) / 2 * Me ** 2) ** (-(g + 1) / (2 * (g - 1))) * Ae
    else:
        mdot = np.sqrt(g / R) * (2 / (g + 1)) ** ((g + 1) / (2 * (g - 1))) * At
    F = mdot * Ve + (pe - pa) * Ae
    cp = g * R / (g - 1)
    Vid = np.sqrt(2 * cp * (1 - pa ** ((g - 1) / g)))
    return M, p, shock, F / (mdot * Vid)


def maccormack(nx=31, steps=1400, C=0.5, g=G):
    """Anderson (CFD, ch. 7.3): isentropic subsonic-supersonic nozzle, non-conservative form,
    A = 1 + 2.2 (x - 1.5)^2 on 0 <= x <= 3, non-dimensional rho, V, T."""
    x = np.linspace(0, 3, nx); dx = x[1] - x[0]
    A = 1 + 2.2 * (x - 1.5) ** 2
    lnA = np.log(A)
    rho = 1 - 0.3146 * x; T = 1 - 0.2314 * x; V = (0.1 + 1.09 * x) * np.sqrt(T)
    for _ in range(steps):
        dt = np.min(C * dx / (V + np.sqrt(T)))
        def rhs(rho, V, T, d):
            # forward (d=+1) or rearward (d=-1) differences on interior points
            def D(q):
                out = np.zeros_like(q)
                if d > 0: out[1:-1] = (q[2:] - q[1:-1]) / dx
                else: out[1:-1] = (q[1:-1] - q[:-2]) / dx
                return out
            dr, dV, dT, dlA = D(rho), D(V), D(T), D(lnA)
            drho = -rho * dV - rho * V * dlA - V * dr
            dVt = -V * dV - (1 / g) * (dT + T / rho * dr)
            dTt = -V * dT - (g - 1) * T * (dV + V * dlA)
            return drho, dVt, dTt
        a1 = rhs(rho, V, T, +1)
        rb, Vb, Tb = rho + a1[0] * dt, V + a1[1] * dt, T + a1[2] * dt
        a2 = rhs(rb, Vb, Tb, -1)
        rho = rho + 0.5 * (a1[0] + a2[0]) * dt; V = V + 0.5 * (a1[1] + a2[1]) * dt; T = T + 0.5 * (a1[2] + a2[2]) * dt
        # boundaries: inflow fixed rho, T; V floats. outflow: extrapolate all
        V[0] = 2 * V[1] - V[2]; rho[0] = 1; T[0] = 1
        rho[-1] = 2 * rho[-2] - rho[-3]; V[-1] = 2 * V[-2] - V[-3]; T[-1] = 2 * T[-2] - T[-3]
    M = V / np.sqrt(T)
    exact = np.array([mach_from_area(a, xi > 1.5, g) for a, xi in zip(A, x)])
    return x, M, exact


if __name__ == "__main__":
    ar = 1.6875
    n1, n2, nd = regime_bounds(ar)
    print(f"Regime bounds for Ae/At {ar}: {n1:.4f}, {n2:.4f}, {nd:.3f}")
    assert abs(n1 - 1.1004) < 0.001 and abs(n2 - 1.7388) < 0.001 and abs(nd - 7.824) < 0.01
    x, A = geometry(ar)
    M, p, shock, cfg = solve(x, A, 1.5)
    print(f"NPR 1.5: shock at A/At = {shock[1]:.3f}, Ms = {shock[2]:.3f}, Cfg = {cfg:.3f}")
    assert abs(shock[1] - 1.491) < 0.005 and abs(shock[2] - 1.846) < 0.005 and abs(cfg - 0.662) < 0.005
    for npr, want in ((3, 0.916), (5, 0.987), (nd, 1.000), (20, 0.975)):
        c = solve(x, A, npr)[3]
        print(f"Cfg at NPR {npr:5.2f}: {c:.3f} (expected {want})")
        assert abs(c - want) < 0.003
    fig, ax = plt.subplots(figsize=(9, 5))
    for npr in (1.05, 1.3, 1.5, 1.74, 3, nd, 20):
        M, p, shock, cfg = solve(x, A, npr)
        ax.plot(x, p, label=f"NPR {npr:.2f}" + (f" (shock at x = {shock[0]:.2f})" if shock else ""))
    ax.axvline(0, color="0.6", lw=0.8)
    ax.set(xlabel="x (throat at 0)", ylabel="p / pt", title=f"Quasi-1D nozzle, Ae/At = {ar}")
    ax.legend(fontsize=8)
    fig.savefig("nozzle_family.png", dpi=120)
    xm, Mm, Me = maccormack()
    err = np.max(np.abs(Mm - Me))
    print(f"MacCormack vs exact (Anderson nozzle, 31 points): max Mach error {err:.3f}, exit M {Mm[-1]:.3f} vs {Me[-1]:.3f}")
    assert err < 0.06
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.plot(xm, Me, "k-", label="exact"); ax.plot(xm, Mm, "o", color="#ff4f00", ms=4, label="MacCormack")
    ax.set(xlabel="x", ylabel="Mach"); ax.legend(); fig.savefig("maccormack.png", dpi=120)
    print("All checks passed. Saved nozzle_family.png and maccormack.png")
