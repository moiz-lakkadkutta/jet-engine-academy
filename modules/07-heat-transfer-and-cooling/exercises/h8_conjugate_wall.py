"""Jet Engine Academy - module 07, concept h8
A 2D conjugate-style conduction model of a cooled wall with a hot streak.
The gas and coolant are represented by heat transfer coefficients (Robin conditions);
the metal temperature field is solved on a grid. Pure Python 3, no dependencies.
Run:  python h8_conjugate_wall.py
"""
import math

NX, NY, DX = 80, 12, 0.25e-3          # 20 mm x 3 mm of wall, 0.25 mm cells
TG, TC_HOLE, TC_BACK = 1900.0, 900.0, 950.0
HG0, HC_HOLE, HC_BACK = 3000.0, 8000.0, 1500.0   # gas side (film-protected), hole walls, back face
STREAK_X, STREAK_W, STREAK_GAIN = 10e-3, 2.5e-3, 0.8   # a hot streak: local h_g up 80%

def hg(x):
    return HG0 * (1.0 + STREAK_GAIN * math.exp(-((x - STREAK_X) / STREAK_W) ** 2))

def solve(k=22.0, holes=((2.5e-3, 1.25e-3), (7.5e-3, 1.25e-3), (12.5e-3, 1.25e-3), (17.5e-3, 1.25e-3)), r_hole=0.625e-3,
          sweeps=4000, omega=1.85, tol=1e-4):
    """Gauss-Seidel with over-relaxation. Returns (T grid, fluid mask). Row 0 is the hot (gas) side."""
    fluid = [[any(((i + 0.5) * DX - hx) ** 2 + ((j + 0.5) * DX - hy) ** 2 < r_hole ** 2 for hx, hy in holes)
              for i in range(NX)] for j in range(NY)]
    T = [[1300.0] * NX for _ in range(NY)]
    g = k                                   # conductance between neighbouring cells, per metre depth: k*DX/DX
    for it in range(sweeps):
        change = 0.0
        for j in range(NY):
            for i in range(NX):
                if fluid[j][i]:
                    continue
                num = den = 0.0
                for dj, di in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    jj, ii = j + dj, i + di
                    if ii < 0 or ii >= NX:
                        continue            # insulated (symmetry) sides
                    if jj < 0:              # gas side
                        h = hg((i + 0.5) * DX); num += h * DX * TG; den += h * DX
                    elif jj >= NY:          # weakly cooled back face
                        num += HC_BACK * DX * TC_BACK; den += HC_BACK * DX
                    elif fluid[jj][ii]:     # wall of a cooling hole
                        num += HC_HOLE * DX * TC_HOLE; den += HC_HOLE * DX
                    else:
                        num += g * T[jj][ii]; den += g
                new = T[j][i] + omega * (num / den - T[j][i])
                change = max(change, abs(new - T[j][i]))
                T[j][i] = new
        if change < tol:
            break
    return T, fluid

def report(label, T, fluid, k):
    top = T[0]
    tmax = max(top); imax = top.index(tmax)
    grad = max(abs(T[0][i] - T[1][i]) / DX for i in range(NX) if not fluid[1][i]) / 1000.0   # K/mm
    q_holes = 0.0
    for j in range(NY):
        for i in range(NX):
            if fluid[j][i]:
                continue
            for dj, di in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                jj, ii = j + dj, i + di
                if 0 <= jj < NY and 0 <= ii < NX and fluid[jj][ii]:
                    q_holes += HC_HOLE * DX * (T[j][i] - TC_HOLE)
    print(f"{label:34s} peak {tmax:6.0f} K at x = {1000*(imax+0.5)*DX:4.1f} mm | coolest hot-face {min(top):6.0f} K | "
          f"max gradient {grad:5.0f} K/mm | holes remove {q_holes/1000:5.1f} kW per m depth")
    return tmax

def one_d_estimate(x, k, hc_eff=1500.0, tc=950.0, t=NY * DX):
    """What a decoupled, column-by-column estimate would say (no sideways conduction, no holes)."""
    R = 1 / hg(x) + t / k + 1 / hc_eff
    q = (TG - tc) / R
    return TG - q / hg(x)

if __name__ == "__main__":
    T, f = solve(); report("nickel alloy, holes evenly spaced", T, f, 22.0)
    moved = ((2.5e-3, 1.25e-3), (8.25e-3, 1.25e-3), (11.75e-3, 1.25e-3), (17.5e-3, 1.25e-3))
    T2, f2 = solve(holes=moved); report("middle holes moved under the streak", T2, f2, 22.0)
    T3, f3 = solve(k=9.0); report("ceramic composite (k = 9)", T3, f3, 9.0)
    T4, f4 = solve(k=380.0); report("copper (k = 380), for contrast", T4, f4, 380.0)
    print("\nDecoupled 1D estimate with no holes, at the streak:", round(one_d_estimate(STREAK_X, 22.0)), "K;  far from it:", round(one_d_estimate(2e-3, 22.0)), "K")
    # crude isotherm picture of the baseline
    chars = " .:-=+*#%@"
    lo, hi = min(min(r) for r in T), max(max(r) for r in T)
    print("\nBaseline temperature field (hot side on top; O = cooling hole):")
    for j in range(NY):
        print("".join("O" if f[j][i] else chars[min(9, int(10 * (T[j][i] - lo) / (hi - lo + 1e-9)))] for i in range(NX)))
