#!/usr/bin/env python3
"""Centreline Mach number, exit mass flow and thrust from SU2's ASCII restart file, against the exact quasi-1D answer of exercise 05.

    python3 compare.py                       # reads restart_flow.csv, writes centreline.png
    python3 compare.py --file other.csv --png other.png
Needs numpy and matplotlib. Gamma 1.4 and R 287.058, as in nozzle.cfg.
"""
import argparse, csv, math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

G, PB, L = 1.4, 0.6784, 3.0

def area(x): return 1 + 2.2 * (x - 1.5) ** 2
def p_ratio(M): return (1 + 0.5 * (G - 1) * M * M) ** (-G / (G - 1))
def A_Astar(M): return (1 / M) * ((2 / (G + 1)) * (1 + 0.5 * (G - 1) * M * M)) ** ((G + 1) / (2 * (G - 1)))
def bisect(f, a, b):
    fa = f(a)
    for _ in range(100):
        m = 0.5 * (a + b); fm = f(m)
        if (fm > 0) == (fa > 0): a, fa = m, fm
        else: b = m
    return 0.5 * (a + b)
def M_from_A(ar, sup): return 1.0 if ar <= 1 else (bisect(lambda M: A_Astar(M) - ar, 1, 60) if sup else bisect(lambda M: A_Astar(M) - ar, 1e-6, 1))
def shock_p0(M):
    m2 = M * M; p = 1 + 2 * G / (G + 1) * (m2 - 1); r = (G + 1) * m2 / ((G - 1) * m2 + 2)
    return r ** (G / (G - 1)) * (1 / p) ** (1 / (G - 1))

def exact():
    ar = area(3.0)
    K = (2 / (G + 1)) ** ((G + 1) / (G - 1)) / (PB * ar) ** 2
    MeS = math.sqrt(-1 / (G - 1) + math.sqrt(1 / (G - 1) ** 2 + 2 / (G - 1) * K))
    p0r = PB / p_ratio(MeS)
    As = A_Astar(bisect(lambda M: shock_p0(M) - p0r, 1, M_from_A(ar, True)))
    xs = np.linspace(0, 3, 601)
    M = [M_from_A(area(x), False) if x <= 1.5 else (M_from_A(area(x), True) if area(x) < As else M_from_A(area(x) * p0r, False)) for x in xs]
    return xs, np.array(M), 1.5 + math.sqrt((As - 1) / 2.2)

def trap(f, x):
    """Trapezium rule (np.trapz was renamed between NumPy versions, so it is written out)."""
    return float(np.sum(0.5 * (f[1:] + f[:-1]) * np.diff(x)))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--file', default='restart_flow.csv'); ap.add_argument('--png', default='centreline.png')
    ap.add_argument('--length', type=float, default=L)
    ap.add_argument('--rt', type=float, default=0.15, help='throat radius used by make_mesh.py, m')
    ap.add_argument('--p0', type=float, default=1e5); ap.add_argument('--T0', type=float, default=300.0)
    ap.add_argument('--pamb', type=float, default=67840.0, help='ambient pressure for the thrust, Pa')
    a = ap.parse_args()
    rows = list(csv.DictReader(open(a.file), skipinitialspace=True))
    k = {n.strip().strip('"'): n for n in rows[0]}
    x = np.array([float(r[k['x']]) for r in rows]); y = np.array([float(r[k['y']]) for r in rows])
    rho = np.array([float(r[k['Density']]) for r in rows]); mx = np.array([float(r[k['Momentum_x']]) for r in rows])
    my = np.array([float(r[k['Momentum_y']]) for r in rows]); E = np.array([float(r[k['Energy']]) for r in rows])
    u, v = mx / rho, my / rho
    p = (G - 1) * (E - 0.5 * rho * (u * u + v * v))
    M = np.sqrt(u * u + v * v) / np.sqrt(G * p / rho)
    # exit plane: mass flow and thrust of the whole (axisymmetric) nozzle, by the trapezium rule in r
    ex = np.abs(x - x.max()) < 1e-9; o = np.argsort(y[ex]); r_ = y[ex][o]
    mdot = trap(rho[ex][o] * u[ex][o] * 2 * np.pi * r_, r_)
    thrust = trap((rho[ex][o] * u[ex][o] ** 2 + p[ex][o] - a.pamb) * 2 * np.pi * r_, r_)
    mdot_1d = math.pi * a.rt ** 2 * a.p0 / math.sqrt(287.058 * a.T0) * math.sqrt(G) * (2 / (G + 1)) ** ((G + 1) / (2 * (G - 1)))
    print(f'exit plane: mass flow {mdot:.4f} kg/s (quasi-1D {mdot_1d:.4f}); thrust {thrust:.2f} N against {a.pamb:.0f} Pa ambient')
    on = np.abs(y) < 1e-12
    order = np.argsort(x[on]); xa, Ma = x[on][order] * 3.0 / a.length, M[on][order]
    xe, Me, xsh = exact()
    jump = np.argmax(-np.diff(Ma)); xs_su2 = 0.5 * (xa[jump] + xa[jump + 1])
    print(f'SU2 centreline: peak Mach {Ma.max():.3f} (exact quasi-1D {Me.max():.3f}); shock at x = {xs_su2:.3f} (exact {xsh:.3f}); exit Mach {Ma[-1]:.3f} (exact {Me[-1]:.3f})')
    fig, ax = plt.subplots(figsize=(9, 4.5))
    ax.plot(xe, Me, color='#8a8f98', lw=1.5, label='exact quasi-1D')
    ax.plot(xa, Ma, color='#ff4f00', lw=2.5, label='SU2, centreline')
    ax.set_xlabel('x'); ax.set_ylabel('Mach number'); ax.legend(frameon=False)
    fig.tight_layout(); fig.savefig(a.png, dpi=110)
    print('wrote', a.png)

if __name__ == '__main__':
    main()
