"""Write mesh.inp for calculix/disc.inp: a flat axisymmetric disc in CAX8R elements.

CalculiX axisymmetric elements live in the x-y plane: x is the radius, y is the axis.
Disc: bore a = 0.06 m, rim b = 0.25 m, thickness 0.03 m (y from -0.015 to +0.015).

Usage:  python make_mesh.py NR NZ        e.g. 4 1, 8 2, 16 4, 32 8  (NZ must be >= 1)
Writes: mesh.inp with *NODE, *ELEMENT (TYPE=CAX8R, ELSET=DISC), node sets BORE, RIM, ZMID
        and element set RIMEL (elements touching the rim, for a rim pressure on face 2).
numpy only.
"""
import sys
import numpy as np

A, B, T = 0.06, 0.25, 0.03


def build(nr, nz):
    xs = np.linspace(A, B, 2 * nr + 1)
    ys = np.linspace(-T / 2, T / 2, 2 * nz + 1)
    nid = {}
    nodes = []
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            if i % 2 == 1 and j % 2 == 1:
                continue                      # 8-node quads have no centre node
            nid[(i, j)] = len(nodes) + 1
            nodes.append((nid[(i, j)], x, y))
    elems = []
    for ez in range(nz):
        for er in range(nr):
            i0, j0 = 2 * er, 2 * ez
            corners = [(i0, j0), (i0 + 2, j0), (i0 + 2, j0 + 2), (i0, j0 + 2)]       # counter-clockwise
            mids = [(i0 + 1, j0), (i0 + 2, j0 + 1), (i0 + 1, j0 + 2), (i0, j0 + 1)]
            elems.append([len(elems) + 1] + [nid[c] for c in corners + mids])
    bore = [nid[(0, j)] for j in range(2 * nz + 1) if (0, j) in nid]
    rim = [nid[(2 * nr, j)] for j in range(2 * nz + 1) if (2 * nr, j) in nid]
    zmid = [nid[(i, nz)] for i in range(2 * nr + 1) if (i, nz) in nid]
    rimel = [e[0] for k, e in enumerate(elems) if k % nr == nr - 1]
    return nodes, elems, bore, rim, zmid, rimel


def nset(name, ids, kind="NSET"):
    lines = [f"*{kind}, {kind}={name}"]
    for k in range(0, len(ids), 12):
        lines.append(", ".join(str(i) for i in ids[k:k + 12]))
    return "\n".join(lines)


def main():
    nr = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    nz = int(sys.argv[2]) if len(sys.argv) > 2 else 2
    nodes, elems, bore, rim, zmid, rimel = build(nr, nz)
    out = ["** flat disc, %d x %d CAX8R elements" % (nr, nz), "*NODE, NSET=NALL"]
    out += [f"{i}, {x:.9f}, {y:.9f}" for i, x, y in nodes]
    out.append("*ELEMENT, TYPE=CAX8R, ELSET=DISC")
    out += [", ".join(str(v) for v in e) for e in elems]
    out += [nset("BORE", bore), nset("RIM", rim), nset("ZMID", zmid), nset("RIMEL", rimel, "ELSET")]
    with open("mesh.inp", "w") as f:
        f.write("\n".join(out) + "\n")
    print(f"mesh.inp: {len(nodes)} nodes, {len(elems)} elements ({nr} x {nz})")


if __name__ == "__main__":
    main()
