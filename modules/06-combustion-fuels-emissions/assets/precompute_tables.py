"""Precompute the data tables used by the combustion module page (b-data.json).

Run with Cantera 3.x:  python precompute_tables.py   (about 5 to 15 minutes on 4 cores)

Tables (see module spec section 8.1):
  eq       adiabatic equilibrium (constant H, P): T_ad, mole fractions, and T_nodiss
  no_rate  initial thermal-NO formation rate in the equilibrium products (gri30), ppm/ms, plus NO_eq
  tig      ignition delay (time to +400 K), constant-pressure reactor, nDodecane_IG, ms

Fuel: n-dodecane (c12h26) from Cantera's shipped nDodecane_Reitz.yaml (phase nDodecane_IG)
as a stand-in for Jet A (flame temperatures within about 20 K).
"""
import json, math, sys, time
from multiprocessing import Pool
import numpy as np
import cantera as ct

PHI = [round(0.20 + 0.05 * i, 2) for i in range(37)]          # 0.20 .. 2.00
T3S = [300, 500, 700, 900, 1000]                                # K
PS = [0.45, 1.0, 4.5, 14.0, 40.0]                               # bar
EQ_SP = ['CO2', 'H2O', 'O2', 'CO', 'H2', 'OH', 'O', 'NO']
TIG_T = list(range(650, 1301, 25))
TIG_P = [1.0, 4.5, 14.0, 20.0, 40.0]
TIG_PHI = [0.5, 1.0, 2.0]
AIR = 'O2:1, N2:3.76'


def eq_phase(nitrogen=True):
    reitz = ct.Solution('nDodecane_Reitz.yaml', 'nDodecane_IG')
    gri = {s.name: s for s in ct.Species.list_from_file('gri30.yaml')}
    names = ['O2', 'N2', 'CO2', 'H2O', 'CO', 'H2', 'OH', 'O', 'H', 'HO2']
    if nitrogen:
        names += ['NO', 'N', 'NO2', 'N2O']
    sp = [reitz.species('c12h26')] + [gri[n] for n in names]
    return ct.Solution(thermo='ideal-gas', species=sp)


def gas_subset(names):
    gri = {s.name: s for s in ct.Species.list_from_file('gri30.yaml')}
    return ct.Solution(thermo='ideal-gas', species=[gri[n] for n in names])


def r4(x, sig=4):
    if not math.isfinite(x) or abs(x) < 1e-9:
        return 0
    return float(f'{x:.{sig}g}')


def r3(x):
    # mole fractions stored in ppm, 3 significant figures; below 0.01 ppm stored as 0
    v = x * 1e6
    if v < 0.01:
        return 0
    v = float(f'{v:.3g}')
    return int(v) if v >= 100 else v


def eq_point(args):
    phi, T3, P = args
    g = eq_phase(False)
    g.TP = T3, P * 1e5
    g.set_equivalence_ratio(phi, 'c12h26', AIR)
    h = g.enthalpy_mass
    Y = g.mass_fraction_dict()
    gf = eq_phase(True)
    gf.TPY = T3, P * 1e5, Y
    gf.equilibrate('HP')
    no_full = gf['NO'].X[0]
    # Flame temperature: NO formation is far too slow to reach equilibrium inside a flame
    # (milliseconds), so T_ad is taken from the equilibrium WITHOUT nitrogen oxides.
    # (Including NO at equilibrium lowers T_ad at phi = 1 by only about 15 to 20 K.)
    g = eq_phase(False)
    g.TPY = T3, P * 1e5, Y
    g.equilibrate('HP')
    Tad = g.T
    X = [(g[n].X[0] if n != 'NO' else no_full) for n in EQ_SP]
    # elemental amounts per kg of mixture
    nC = g.elemental_mole_fraction('C'); nH = g.elemental_mole_fraction('H')
    nO = g.elemental_mole_fraction('O'); nN = g.elemental_mole_fraction('N')
    # no dissociation: lean -> CO2,H2O,O2,N2 ; rich -> CO2,H2O,CO,H2,N2 (water-gas shift equilibrium)
    if phi <= 1.0:
        p = gas_subset(['CO2', 'H2O', 'O2', 'N2'])
        comp = {'CO2': nC, 'H2O': nH / 2, 'O2': max(nO - 2 * nC - nH / 2, 0) / 2, 'N2': nN / 2}
        if phi == 1.0:
            comp['O2'] = max(comp['O2'], 1e-12)
    else:
        p = gas_subset(['CO2', 'H2O', 'CO', 'H2', 'N2'])
        co = nC; remO = nO - nC
        h2o = min(remO, nH / 2); remO -= h2o
        co2 = min(remO, co); co -= co2
        comp = {'CO': co + 1e-12, 'CO2': co2 + 1e-12, 'H2O': h2o, 'H2': nH / 2 - h2o + 1e-12, 'N2': nN / 2}
    p.TPX = 2000, P * 1e5, comp
    p.HP = h, P * 1e5
    p.equilibrate('HP')
    Tnd = p.T
    return (phi, T3, P, Tad, X, Tnd, g.T, g.P, g.X.copy(), g.species_names)


def no_point(args):
    phi, T3, P = args
    g = eq_phase()
    g.TP = T3, P * 1e5
    g.set_equivalence_ratio(phi, 'c12h26', AIR)
    g.equilibrate('HP')
    no_eq = g['NO'].X[0] * 1e6
    gri = ct.Solution('gri30.yaml')
    comp = {}
    for n, x in zip(g.species_names, g.X):
        if n in ('NO', 'N', 'NO2', 'N2O', 'c12h26'):
            continue
        if n in gri.species_names and x > 0:
            comp[n] = x
    gri.TPX = g.T, g.P, comp
    r = ct.IdealGasConstPressureReactor(gri, energy='off', clone=False)
    net = ct.ReactorNet([r])
    net.advance(5e-5)
    no = r.phase['NO'].X[0] * 1e6
    return (phi, T3, P, no / 0.05, no_eq, g.T)


def tig_point(args):
    T0, P, phi = args
    g = ct.Solution('nDodecane_Reitz.yaml', 'nDodecane_IG')
    g.TP = T0, P * 1e5
    g.set_equivalence_ratio(phi, 'c12h26', AIR)
    r = ct.IdealGasConstPressureReactor(g, clone=False)
    net = ct.ReactorNet([r])
    net.max_time_step = 1e-2
    t = 0.0
    while t < 2.0:
        t = net.step()
        if r.T > T0 + 400:
            return (T0, P, phi, t * 1e3)
    return (T0, P, phi, 2000.0)


def main():
    t0 = time.time()
    out = {'meta': {
        'generated': time.strftime('%Y-%m-%d'),
        'cantera': ct.__version__,
        'fuel': 'n-dodecane (c12h26) from nDodecane_Reitz.yaml, nDodecane_IG phase; products thermo from gri30',
        'units': {'T': 'K', 'P': 'bar', 'X': 'mole fraction in ppm (1e4 ppm = 1 %)', 'no_rate': 'ppm/ms (initial, from 0.05 ms in gri30, NO started at zero)', 'no_eq': 'ppm', 'tig': 'ms (time to +400 K)'},
        'layout': 'eq.T[iT3][iP][iphi]; X[species][iT3][iP][iphi]; no_rate/no_eq [iT3][iP][iphi<=1.5]; tig[iphi][iP][iT]'}}
    grid = [(phi, T3, P) for T3 in T3S for P in PS for phi in PHI]
    with Pool(4) as pool:
        eqr = pool.map(eq_point, grid, chunksize=8)
    print('eq done', time.time() - t0, flush=True)
    def cube():
        return [[[None] * len(PHI) for _ in PS] for _ in T3S]
    Tad = cube(); Tnd = cube(); X = {n: cube() for n in EQ_SP}
    for phi, T3, P, ta, xs, tnd, *_ in eqr:
        i, j, k = T3S.index(T3), PS.index(P), PHI.index(phi)
        Tad[i][j][k] = round(ta, 1); Tnd[i][j][k] = round(tnd, 1)
        for n, x in zip(EQ_SP, xs):
            X[n][i][j][k] = r3(x)
    out['eq'] = {'phi': PHI, 'T3': T3S, 'P': PS, 'T': Tad, 'T_nodiss': Tnd, 'X': X}
    PHN = [p for p in PHI if p <= 1.5 + 1e-9]
    grid2 = [(phi, T3, P) for T3 in T3S for P in PS for phi in PHN]
    with Pool(4) as pool:
        nor = pool.map(no_point, grid2, chunksize=8)
    print('no done', time.time() - t0, flush=True)
    rate = [[[None] * len(PHN) for _ in PS] for _ in T3S]
    noeq = [[[None] * len(PHN) for _ in PS] for _ in T3S]
    for phi, T3, P, rt, ne, T in nor:
        i, j, k = T3S.index(T3), PS.index(P), PHN.index(phi)
        rate[i][j][k] = r4(rt); noeq[i][j][k] = r4(ne)
    out['no_rate'] = {'phi': PHN, 'T3': T3S, 'P': PS, 'rate': rate, 'no_eq': noeq}
    grid3 = [(T, P, phi) for phi in TIG_PHI for P in TIG_P for T in TIG_T]
    with Pool(4) as pool:
        tr = pool.map(tig_point, grid3, chunksize=4)
    print('tig done', time.time() - t0, flush=True)
    tig = [[[None] * len(TIG_T) for _ in TIG_P] for _ in TIG_PHI]
    for T, P, phi, ms in tr:
        tig[TIG_PHI.index(phi)][TIG_P.index(P)][TIG_T.index(T)] = r4(ms)
    out['tig'] = {'T': TIG_T, 'P': TIG_P, 'phi': TIG_PHI, 'ms': tig}
    s = json.dumps(out, separators=(',', ':'))
    with open(sys.argv[1] if len(sys.argv) > 1 else 'b-data.json', 'w') as f:
        f.write(s)
    print('written', len(s), 'bytes in', round(time.time() - t0), 's')


if __name__ == '__main__':
    main()
