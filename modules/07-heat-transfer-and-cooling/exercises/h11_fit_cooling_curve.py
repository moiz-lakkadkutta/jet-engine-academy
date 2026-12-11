"""Jet Engine Academy - module 07, concept h11
Fit a cooling curve from the heated-plate experiment and extract h.
Pure Python 3.  Run:  python h11_fit_cooling_curve.py h11_sample_data.csv
CSV format: time_s,temp_C  (one reading per line; a header line is fine)
"""
import csv, math, sys

# ---- describe your experiment here ----
T_AIR = 21.5            # deg C, air temperature near the plate
THICKNESS = 0.003       # m
RHO_C = 2700 * 900      # J/m3K  aluminium (steel 3.6e6, copper 3.45e6)
FACES = 1               # 1 = back insulated, 2 = both faces in the air stream
EMISSIVITY = 0.95       # matt black paint or tape; bare shiny aluminium is about 0.05
FAN_SPEED = 4.0         # m/s, if you know it (0 = unknown)
LENGTH = 0.10           # m, plate length along the flow

def read(path):
    rows = []
    with open(path, newline="") as f:
        for line in csv.reader(f):
            try:
                rows.append((float(line[0]), float(line[1])))
            except (ValueError, IndexError):
                pass                                   # skips the header
    return rows

def fit(rows):
    t0, T0 = rows[0]
    pts = [(t - t0, math.log((T - T_AIR) / (T0 - T_AIR))) for t, T in rows
           if 0.15 < (T - T_AIR) / (T0 - T_AIR) <= 1.0]
    n = len(pts)
    sx = sum(p[0] for p in pts); sy = sum(p[1] for p in pts)
    sxx = sum(p[0] ** 2 for p in pts); sxy = sum(p[0] * p[1] for p in pts)
    slope = (n * sxy - sx * sy) / (n * sxx - sx ** 2)
    icpt = (sy - slope * sx) / n
    resid = [y - (icpt + slope * x) for x, y in pts]
    s2 = sum(r * r for r in resid) / max(1, n - 2)
    se = math.sqrt(s2 * n / (n * sxx - sx ** 2))
    return slope, se, n

if __name__ == "__main__":
    rows = read(sys.argv[1] if len(sys.argv) > 1 else "h11_sample_data.csv")
    slope, se, n = fit(rows)
    tau = -1.0 / slope
    h = RHO_C * THICKNESS / (FACES * tau)
    dh = h * 2 * se / abs(slope)                       # about 95%
    T_mean = 273.15 + 0.5 * (rows[0][1] + T_AIR)
    h_rad = 4 * EMISSIVITY * 5.67e-8 * T_mean ** 3
    print(f"{n} points used.  time constant = {tau:.0f} s")
    print(f"h (total)      = {h:.1f} +/- {dh:.1f} W/m2K")
    print(f"h (radiation)  = {h_rad:.1f} W/m2K")
    print(f"h (convection) = {h - h_rad:.1f} W/m2K")
    print(f"Biot number    = {h * THICKNESS / 200:.4f}  (must be well under 0.1 for this method)")
    if FAN_SPEED > 0:
        Re = FAN_SPEED * LENGTH / 1.6e-5
        Nu = 0.664 * Re ** 0.5 * 0.71 ** (1 / 3)
        print(f"Flat-plate prediction: Re = {Re:.0f}, Nu = {Nu:.0f}, h = {Nu * 0.026 / LENGTH:.1f} W/m2K")
