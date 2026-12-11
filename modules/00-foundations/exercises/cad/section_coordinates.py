"""Blade section coordinates for the CAD worksheet (teaching dimensions).

Each section is the NACA four-digit thickness shape wrapped around a
circular-arc camber line, then turned to its stagger angle:

    y_t = 5 t (0.2969 sqrt(x) - 0.1260 x - 0.3516 x^2 + 0.2843 x^3 - 0.1036 x^4)

(-0.1036 closes the trailing edge, which lofts cleanly in CAD; the page's
formula, with -0.1015, leaves a hair-thin open edge.)

Run:  python section_coordinates.py
Writes section_hub.csv, section_mid.csv, section_tip.csv (x, y, z in mm,
x along the engine axis, y tangential, z radial) and prints the airfoil
volume the worksheet asks you to check against.
"""
import csv
import math
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
CHORD = 56.0
CAMBER = 0.04           # maximum camber height, fraction of chord
SECTIONS = {            # name: (radius mm, stagger deg, t/c)
    "hub": (176.0, 35.0, 0.10),
    "mid": (214.0, 48.0, 0.075),
    "tip": (252.0, 60.0, 0.05),
}


def thickness(x, tc):
    return 5 * tc * (0.2969 * math.sqrt(x) - 0.1260 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4)


def section(tc, stagger_deg, n=60, chord=CHORD, camber=CAMBER):
    """Closed loop of (axial, tangential) points in mm, leading edge first, upper then lower surface."""
    h = camber                      # in chords
    R = (0.25 + h * h) / (2 * h)    # circular arc through (0,0), (1,0) with height h
    up, lo = [], []
    for i in range(n + 1):
        b = math.pi * i / n
        x = (1 - math.cos(b)) / 2   # cosine spacing: dense at the edges
        yc = math.sqrt(R * R - (x - 0.5) ** 2) - (R - h)
        slope = -(x - 0.5) / math.sqrt(R * R - (x - 0.5) ** 2)
        th = math.atan(slope)
        t = thickness(x, tc)
        up.append((x - t * math.sin(th), yc + t * math.cos(th)))
        lo.append((x + t * math.sin(th), yc - t * math.cos(th)))
    loop = up + lo[::-1][1:-1]
    a = math.radians(stagger_deg)
    out = []
    for s, y in loop:
        X, Y = (s - 0.5) * chord, y * chord      # about mid-chord
        out.append((X * math.cos(a) - Y * math.sin(a), X * math.sin(a) + Y * math.cos(a)))
    return out


def area(pts):
    """Shoelace area of a closed loop (mm^2)."""
    return 0.5 * abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1])))


def airfoil_volume(steps=200):
    """Volume of the airfoil from hub to tip (mm^3), sections lofted with t/c and stagger varying linearly
    between the three defined sections (stagger does not change the area). Simpson's rule."""
    (r0, _, t0), (r1, _, t1), (r2, _, t2) = SECTIONS["hub"], SECTIONS["mid"], SECTIONS["tip"]

    def tc_at(r):
        return t0 + (t1 - t0) * (r - r0) / (r1 - r0) if r <= r1 else t1 + (t2 - t1) * (r - r1) / (r2 - r1)

    h = (r2 - r0) / steps
    total = 0.0
    for k in range(steps + 1):
        w = 1 if k in (0, steps) else (4 if k % 2 else 2)
        r = r0 + k * h
        total += w * area(section(tc_at(r), 0.0, n=120))
    return total * h / 3


if __name__ == "__main__":
    for name, (r, st, tc) in SECTIONS.items():
        pts = section(tc, st)
        with (HERE / f"section_{name}.csv").open("w", newline="") as fh:
            w = csv.writer(fh)
            w.writerow(["x_axial_mm", "y_tangential_mm", "z_radial_mm"])
            for x, y in pts:
                w.writerow([f"{x:.4f}", f"{y:.4f}", f"{r:.1f}"])
        print(f"section_{name}.csv: {len(pts)} points, area {area(pts):.1f} mm^2")
    V = airfoil_volume()
    print(f"airfoil volume (hub to tip, no root or platform): {V / 1000:.2f} cm^3; "
          f"in Ti-6Al-4V (4.43 g/cm^3) that is {V / 1000 * 4.43:.0f} g")
