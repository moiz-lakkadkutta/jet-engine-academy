#!/usr/bin/env python3
"""Centreline Mach number from an OpenFOAM run of make_blockmesh.py's case, against the exact quasi-1D answer.

Run from inside the case folder after rhoCentralFoam:   python3 ../compare_of.py [--time 0.05] [--nx 100]
It reads <time>/U and <time>/T (ASCII), takes the first row of cells (the one along the axis: blockMesh numbers
the cells of the single block x-first), and writes centreline.png. Needs numpy and matplotlib.
"""
import argparse, glob, math, os, re, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '..', 'su2'))
from compare import exact   # same exact quasi-1D answer as the SU2 comparison

def read_internal(path):
    txt = open(path).read()
    m = re.search(r'internalField\s+nonuniform\s+List<(\w+)>\s*(\d+)\s*\(', txt)
    if not m:
        raise SystemExit(f'{path}: expected a nonuniform ASCII internalField')
    n, start = int(m.group(2)), m.end()
    body = txt[start:]
    if m.group(1) == 'vector':
        vals = re.findall(r'\(([^()]+)\)', body[:body.index('\n)\n') + 3])[:n]
        return np.array([[float(v) for v in s.split()] for s in vals])
    return np.array([float(v) for v in body[:body.index(')')].split()[:n]])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--time'); ap.add_argument('--nx', type=int, default=100)
    ap.add_argument('--length', type=float, default=3.0); ap.add_argument('--png', default='centreline.png')
    a = ap.parse_args()
    times = sorted((d for d in os.listdir('.') if re.fullmatch(r'[0-9.eE+-]+', d) and d != '0'), key=float)
    t = a.time or times[-1]
    U, T = read_internal(os.path.join(t, 'U')), read_internal(os.path.join(t, 'T'))
    M = np.linalg.norm(U, axis=1) / np.sqrt(1.4 * 287.06 * T)
    Ma = M[:a.nx]
    xa = (np.arange(a.nx) + 0.5) * a.length / a.nx * 3.0 / a.length
    xe, Me, xsh = exact()
    jump = np.argmax(-np.diff(Ma)); xs = 0.5 * (xa[jump] + xa[jump + 1])
    print(f'OpenFOAM at t = {t} s, first row of cells: peak Mach {Ma.max():.3f} (exact quasi-1D {Me.max():.3f}); '
          f'shock at x = {xs:.3f} (exact {xsh:.3f}); exit Mach {Ma[-1]:.3f} (exact {Me[-1]:.3f})')
    fig, ax = plt.subplots(figsize=(9, 4.5))
    ax.plot(xe, Me, color='#8a8f98', lw=1.5, label='exact quasi-1D')
    ax.plot(xa, Ma, color='#3b82f6', lw=2.5, label=f'OpenFOAM, cells on the axis, t = {t} s')
    ax.set_xlabel('x'); ax.set_ylabel('Mach number'); ax.legend(frameon=False)
    fig.tight_layout(); fig.savefig(a.png, dpi=110); print('wrote', a.png)

if __name__ == '__main__':
    main()
