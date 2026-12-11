#!/usr/bin/env python3
"""Write a structured 2D axisymmetric mesh of the exercise-05 nozzle in SU2's native format (.su2).

The nozzle is Anderson's: area A(x) = 1 + 2.2 (x - 1.5)^2 on 0 <= x <= 3 (in units of the throat area),
so the wall radius is r(x) = r_throat * sqrt(A(x)). The lower edge of the mesh is the axis of symmetry.
No external mesher is needed: this script is the mesher.

    python3 make_mesh.py                                   # Euler mesh: 200 x 40 cells, uniform, nozzle.su2
    python3 make_mesh.py --nx 400 --ny 80 --out fine.su2   # finer mesh for a grid study
    python3 make_mesh.py --ny 80 --wall 2e-6 --out rans.su2   # cells packed at the wall for viscous (SST) runs

Markers: inlet (x = 0), outlet (x = L), wall (the nozzle wall), axis (the centreline).
Standard library only. Written for and tested with SU2 v8.3.0.
"""
import argparse, math


def area(x):
    return 1 + 2.2 * (x - 1.5) ** 2


def wall_fractions(ny, first):
    """Fractions 0..1 across the radius. Uniform if first is None; otherwise geometric growth away from the wall,
    with the cell next to the wall 'first' (as a fraction of the local radius)."""
    if not first:
        return [j / ny for j in range(ny + 1)]
    # find the growth ratio q so that first * (q^ny - 1) / (q - 1) = 1, by bisection
    lo, hi = 1.0 + 1e-9, 2.0
    for _ in range(200):
        q = 0.5 * (lo + hi)
        if first * (q ** ny - 1) / (q - 1) > 1:
            hi = q
        else:
            lo = q
    q = 0.5 * (lo + hi)
    sizes = [first * q ** k for k in range(ny)]          # sizes from the wall inwards
    s, out = 0.0, [1.0]
    for d in sizes:
        s += d
        out.append(max(0.0, 1.0 - s))
    out = out[::-1]                                       # from the axis (0) to the wall (1)
    out[0] = 0.0
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--nx', type=int, default=200, help='cells along the nozzle')
    ap.add_argument('--ny', type=int, default=40, help='cells from the axis to the wall')
    ap.add_argument('--length', type=float, default=3.0, help='nozzle length in metres (default 3)')
    ap.add_argument('--rt', type=float, default=0.15, help='throat radius in metres (default 0.15)')
    ap.add_argument('--wall', type=float, default=None, help='first cell height at the wall as a fraction of the local radius (viscous meshes)')
    ap.add_argument('--out', default='nozzle.su2')
    a = ap.parse_args()

    nx, ny, L = a.nx, a.ny, a.length
    fr = wall_fractions(ny, a.wall)
    pid = lambda i, j: j * (nx + 1) + i
    pts = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = L * i / nx
            r = a.rt * math.sqrt(area(x * 3.0 / L))
            pts.append((x, r * fr[j]))
    with open(a.out, 'w') as f:
        f.write('%% Anderson nozzle, axisymmetric, %d x %d cells, written by make_mesh.py\n' % (nx, ny))
        f.write('NDIME= 2\n')
        f.write('NELEM= %d\n' % (nx * ny))
        k = 0
        for j in range(ny):
            for i in range(nx):
                # 9 = quadrilateral; nodes counter-clockwise
                f.write('9 %d %d %d %d %d\n' % (pid(i, j), pid(i + 1, j), pid(i + 1, j + 1), pid(i, j + 1), k))
                k += 1
        f.write('NPOIN= %d\n' % len(pts))
        for n, (x, y) in enumerate(pts):
            f.write('%.12e %.12e %d\n' % (x, y, n))
        marks = {
            'inlet': [(pid(0, j + 1), pid(0, j)) for j in range(ny)],
            'outlet': [(pid(nx, j), pid(nx, j + 1)) for j in range(ny)],
            'wall': [(pid(i + 1, ny), pid(i, ny)) for i in range(nx)],
            'axis': [(pid(i, 0), pid(i + 1, 0)) for i in range(nx)],
        }
        f.write('NMARK= %d\n' % len(marks))
        for tag, lines in marks.items():
            f.write('MARKER_TAG= %s\nMARKER_ELEMS= %d\n' % (tag, len(lines)))
            for p, q in lines:
                f.write('3 %d %d\n' % (p, q))     # 3 = line
    print('wrote %s: %d cells, %d points; first cell at the wall %.3g of the radius' % (a.out, nx * ny, len(pts), fr[-1] - fr[-2]))


if __name__ == '__main__':
    main()
