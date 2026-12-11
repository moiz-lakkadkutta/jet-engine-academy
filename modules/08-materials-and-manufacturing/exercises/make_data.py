#!/usr/bin/env python3
"""Generate the practice datasets for module X (Materials & manufacturing).

Run from anywhere:  python3 exercises/make_data.py
Writes CSV files into ../assets/ (relative to this script). Seeded, so the
output is identical every run. Models mirror models/x-sims.js (Sims A, B, G).
All numbers are typical teaching values [approx], not certified design data.
"""
import csv, math, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'assets'
OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(20240611)

# ---------------------------------------------------------------- tensile (Sim A)
D0, L0 = 10.0, 50.0                      # mm: specimen diameter, extensometer gauge length
A0 = math.pi * D0 ** 2 / 4               # 78.54 mm^2
COMPLIANCE = 2e-8 * 1e3                  # machine compliance 2e-8 m/N -> mm/N
TOE = 0.02                               # mm of grip seating at the start
TENS = {
    'ti64':   dict(E=114e3, sy=880,  uts=950,  eu=0.08, ef=0.14,  k='d'),
    'in718':  dict(E=200e3, sy=1100, uts=1375, eu=0.12, ef=0.18,  k='d'),
    'al2024': dict(E=73e3,  sy=345,  uts=483,  eu=0.13, ef=0.18,  k='d'),
    'cfrp':   dict(E=160e3, uts=2600, ef=0.016, k='b'),
}

def tensile_curve(m, n_pts=575):
    """Engineering strain and stress (MPa), same model as XS.tensileCurve."""
    if m['k'] == 'b':
        e = np.linspace(0, m['uts'] / m['E'], n_pts)
        return e, m['E'] * e
    n = math.log(m['eu'] / 0.002) / math.log(m['uts'] / m['sy'])
    s_up = np.linspace(0, m['uts'], 4000)
    e_up = s_up / m['E'] + 0.002 * (s_up / m['sy']) ** n
    eU = e_up[-1]
    e1 = 1.6 * (m['sy'] / m['E'] + 0.002)          # sample the elastic-plastic knee densely, as a real logger would
    e = np.concatenate([np.linspace(0, e1, 220, endpoint=False), np.linspace(e1, m['ef'], n_pts - 220)])
    s = np.where(e <= eU, np.interp(e, e_up, s_up), 0)
    u = np.clip((e - eU) / (m['ef'] - eU), 0, 1)
    s = np.where(e > eU, m['uts'] - 0.2 * m['uts'] * u ** 2, s)
    return e, s

def write_tensile(key, m):
    e, s = tensile_curve(m)
    F = s * A0                                   # N
    ext = e * L0                                 # true gauge extension, mm
    n_toe = 25                                   # grip seating: force builds slowly over the first 0.02 mm
    toe_x = np.linspace(0, TOE, n_toe, endpoint=False)
    toe_F = F[1] * (toe_x / TOE) ** 2 * 0.5
    F_all = np.concatenate([toe_F, F])
    x_all = np.concatenate([toe_x, ext + TOE])
    e_all = np.concatenate([np.zeros(n_toe), e])
    # extensometer removed at 5 % strain: afterwards the column is crosshead displacement
    off = e_all > 0.05
    x_all = np.where(off, x_all + F_all * COMPLIANCE, x_all)
    F_full = 100e3 if F.max() < 100e3 else 250e3
    F_meas = F_all + rng.normal(0, 0.0015 * F_full, F_all.size)
    x_meas = x_all + rng.normal(0, 1e-3, x_all.size)
    t = np.linspace(0, len(F_all) * 0.5, len(F_all))      # s, 2 readings a second
    path = OUT / f'tensile_{key}.csv'
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['time_s', 'force_N', 'extension_mm'])
        for row in zip(t, F_meas, x_meas):
            w.writerow([f'{row[0]:.1f}', f'{row[1]:.1f}', f'{row[2]:.5f}'])
    return path

# ---------------------------------------------------------------- creep (Sim B, CMSX-4-like)
SX = dict(A=2.394, B=0.120, P0=28.18)
def lm_P(s):            # Larson-Miller parameter (C = 20) for stress s (MPa)
    return 1000 * (SX['P0'] + (SX['A'] - math.log10(s)) / SX['B'])
def rupture_h(Tc, s):
    return 10 ** (lm_P(s) / (Tc + 273.15) - 20)

def write_creep():
    rows = []
    temps = [850, 900, 950, 1000, 1050, 1100]
    i = 0
    for Tc in temps:
        # pick four stresses per temperature that give lives from ~10 h to ~20,000 h
        cands = [s for s in range(120, 560, 10) if 8 <= rupture_h(Tc, s) <= 25000]
        picks = np.linspace(0, len(cands) - 1, 4).round().astype(int)
        for k in picks:
            s = cands[k]
            tr = rupture_h(Tc, s) * 10 ** rng.normal(0, 0.12)
            rate = 0.05 / tr * 10 ** rng.normal(0, 0.08)        # minimum creep rate, 1/h (Monkman-Grant-like)
            i += 1
            rows.append([f'C{i:02d}', Tc, s, f'{tr:.1f}', f'{rate:.3e}'])
    path = OUT / 'creep_cmsx4_like.csv'
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['test', 'temperature_C', 'stress_MPa', 'rupture_h', 'min_creep_rate_per_h'])
        w.writerows(rows)
    return path

# ---------------------------------------------------------------- materials (spec §6.1)
MATS = [
    # id, name, family, rho Mg/m3, E GPa, strength MPa, K_Ic MPa sqrt(m), Tmax C, relative cost, burns
    ('al', 'Aluminium 2024/7075', 'Aluminium', 2.8, 72, 450, 28, 150, 1, 0, [(20, 450), (150, 380), (250, 150)]),
    ('cfrp', 'Carbon/epoxy laminate', 'Composite', 1.6, 60, 600, 20, 150, 6, 1, [(20, 600), (120, 520), (180, 250)]),
    ('aramid', 'Aramid (Kevlar) wrap', 'Composite', 1.44, 30, 500, '', 160, 4, 1, []),
    ('ti64', 'Ti-6Al-4V', 'Titanium', 4.43, 114, 880, 65, 350, 5, 0, [(20, 880), (300, 620), (400, 570), (500, 480)]),
    ('ti6242', 'Ti-6Al-2Sn-4Zr-2Mo', 'Titanium', 4.54, 114, 950, 60, 540, 6, 0, [(20, 950), (400, 650), (540, 560)]),
    ('tial', 'gamma-TiAl', 'Titanium', 3.97, 160, 400, 20, 750, 12, 0, [(20, 400), (700, 380), (800, 330)]),
    ('steel', 'High-strength steel', 'Steel', 7.9, 205, 1500, 80, 400, 2, 0, [(20, 1500), (400, 1200), (550, 700)]),
    ('in718', 'Inconel 718', 'Nickel', 8.19, 200, 1100, 100, 650, 6, 0, [(20, 1100), (650, 950), (760, 740), (850, 350)]),
    ('pm', 'Powder nickel disc alloy', 'Nickel', 8.3, 215, 1150, 100, 730, 15, 0, [(20, 1150), (650, 1050), (760, 950), (850, 600)]),
    ('in738', 'Cast nickel (IN738 class)', 'Nickel', 8.1, 200, 900, 60, 950, 10, 0, [(20, 900), (760, 800), (900, 550), (1000, 300)]),
    ('sx', 'Single-crystal nickel (CMSX-4)', 'Nickel', 8.7, 127, 900, 60, 1100, 40, 0, [(20, 900), (400, 880), (600, 900), (760, 980), (850, 960), (950, 720), (1050, 480), (1150, 280)]),
    ('co', 'Cobalt sheet alloy (Haynes 188)', 'Cobalt', 8.98, 232, 480, '', 1100, 12, 0, [(20, 480), (800, 290), (1000, 130)]),
    ('cmc', 'SiC/SiC CMC', 'Ceramic', 2.8, 285, 165, 25, 1300, 60, 0, [(20, 320), (1200, 300), (1300, 250)]),
    ('sic', 'Monolithic SiC', 'Ceramic', 3.2, 410, 300, 4, 1400, 8, 0, [(20, 300), (1300, 300)]),
]

def write_materials():
    p1, p2 = OUT / 'materials.csv', OUT / 'materials_hot_strength.csv'
    with open(p1, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'name', 'family', 'density_Mg_m3', 'E_GPa', 'strength_MPa', 'KIc_MPa_sqrt_m', 'Tmax_C', 'relative_cost', 'burns'])
        for m in MATS: w.writerow(m[:10])
    with open(p2, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'temperature_C', 'strength_MPa'])
        for m in MATS:
            for T, s in m[10]: w.writerow([m[0], T, s])
    return p1, p2

if __name__ == '__main__':
    paths = [write_tensile(k, m) for k, m in TENS.items()]
    paths.append(write_creep())
    paths.extend(write_materials())
    for p in paths: print('wrote', p.relative_to(HERE.parent))
