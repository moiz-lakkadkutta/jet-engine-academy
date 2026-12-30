#!/usr/bin/env python3
"""Generate the module B notebooks from one source.

Writes two copies of each notebook:
  exercises/NN_name.ipynb            learner copy: no outputs, worked solutions collapsed
  exercises/solutions/NN_name.ipynb  the same cells, to be executed with
                                     jupyter nbconvert --to notebook --execute --inplace exercises/solutions/*.ipynb

Every task follows the same pattern: Predict first, a scaffold to fill, a hint in a
collapsed <details> block, then the worked solution in a code cell whose source is
hidden by default (metadata {"jupyter": {"source_hidden": true}, "tags": ["solution"]}).

Run from anywhere:  python exercises/tools/make_notebooks.py
"""
import os
import nbformat as nbf

HERE = os.path.dirname(os.path.abspath(__file__))
EX = os.path.dirname(HERE)
SOL = os.path.join(EX, 'solutions')


def md(s):
    return nbf.v4.new_markdown_cell(s.strip('\n'))


def code(s, solution=False):
    c = nbf.v4.new_code_cell(s.strip('\n'))
    if solution:
        c.metadata['jupyter'] = {'source_hidden': True}
        c.metadata['tags'] = ['solution']
    return c


def task(n, title, predict, scaffold, hint, solution):
    return [
        md(f'## Task {n}. {title}\n\n**Predict first.** {predict}'),
        code(scaffold),
        md(f'<details><summary><b>Hint</b> (click to open)</summary>\n\n{hint}\n\n</details>'),
        md('**Worked solution** (click the arrow to open)'),
        code(solution, solution=True),
    ]


def notebook(fname, title, level, tools, hook, goals, setup, tasks, outro):
    cells = [md(f'# {title}\n\n*Module B: Combustion, fuels & emissions · {level} · tools: {tools}*\n\n{hook}\n\n'
                '**By the end you will be able to:**\n\n' + '\n'.join(f'- {g}' for g in goals) +
                '\n\nEach task asks you to **predict first**, then gives a scaffold, a hint and a worked solution '
                'that stays folded until you open it. A fully run copy lives in `exercises/solutions/`.')]
    cells.append(code(setup))
    for i, t in enumerate(tasks, 1):
        cells += task(i, *t)
    cells.append(md(outro))
    nb = nbf.v4.new_notebook()
    nb.cells = cells
    nb.metadata['kernelspec'] = {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'}
    nb.metadata['language_info'] = {'name': 'python'}
    return fname, nb


NB = []

# ---------------------------------------------------------------- 01
NB.append(notebook(
    '01_recipe_and_777.ipynb', 'The recipe and the 777', 'Beginner', 'numpy',
    'A Boeing 777 at cruise burns about 2 kg of kerosene every second. Where does it go? Nothing disappears: '
    'every carbon and hydrogen atom comes out the back attached to oxygen. Weigh the invisible and the numbers '
    'are startling: the exhaust is **heavier** than the fuel that went in.',
    ['balance the burning of kerosene (C12H23) by counting atoms', 'compute the stoichiometric fuel-air ratio',
     'find the CO2 and water made per kilogram of fuel', 'scale it up to a 777 at cruise and compare jet fuel with a battery'],
    '''import numpy as np
M = {'C': 12.011, 'H': 1.008, 'O': 15.999, 'N': 14.007}
MW_F = 12 * M['C'] + 23 * M['H']            # C12H23, the usual stand-in for Jet A (g/mol)
MW_AIR = 28.96
print(f'Molar mass of C12H23: {MW_F:.1f} g/mol')''',
    [
        ('Balance the equation with a tiny solver',
         'C12H23 + a (O2 + 3.76 N2) -> b CO2 + c H2O + d N2. Is a nearer 10, 18 or 30?',
         '''# Unknowns x = [a, b, c, d]. Write one row per element (C, H, O, N): atoms in = atoms out.
# A = np.array([...]); rhs = np.array([...]); a, b, c, d = np.linalg.solve(A, rhs)
''',
         'Carbon: 12 = b. Hydrogen: 23 = 2c. Oxygen: 2a = 2b + c. Nitrogen: 2 × 3.76 a = 2d. Move the unknowns to the left.',
         '''A = np.array([[0, 1, 0, 0],        # C:  b = 12
              [0, 0, 2, 0],        # H:  2c = 23
              [2, -2, -1, 0],      # O:  2a - 2b - c = 0
              [7.52, 0, 0, -2]])   # N:  7.52 a - 2d = 0
rhs = np.array([12, 23, 0, 0])
a, b, c, d = np.linalg.solve(A, rhs)
print(f'C12H23 + {a:.2f} (O2 + 3.76 N2) -> {b:.0f} CO2 + {c:.1f} H2O + {d:.2f} N2')'''),
        ('The stoichiometric fuel-air ratio',
         'How many kilograms of air does one kilogram of kerosene need: about 5, 15 or 50?',
         '''# far_st = mass of fuel / mass of air for one mole of fuel
''',
         'One mole of fuel (167.3 g) needs a × 4.76 moles of air, each 28.96 g.',
         '''far_st = MW_F / (a * 4.76 * MW_AIR)
print(f'stoichiometric FAR = {far_st:.4f}  (air-fuel ratio {1/far_st:.1f})')
assert abs(far_st - 0.0684) < 0.0002'''),
        ('What comes out, per kilogram of fuel',
         'Burning 1 kg of fuel makes how much CO2: 0.9 kg, 1.5 kg or 3.2 kg?',
         '''# co2_per_kg = ...; h2o_per_kg = ...
''',
         'b moles of CO2 at 44.01 g/mol come from 167.3 g of fuel. The extra mass is oxygen taken from the air.',
         '''co2_per_kg = b * 44.01 / MW_F
h2o_per_kg = c * 18.015 / MW_F
print(f'CO2: {co2_per_kg:.3f} kg/kg   water: {h2o_per_kg:.3f} kg/kg')
assert abs(co2_per_kg - 3.16) < 0.01 and abs(h2o_per_kg - 1.24) < 0.01'''),
        ('A 777 at cruise',
         'Two engines burn about 2.1 kg/s in total at cruise (about 7.5 tonnes an hour). The engines swallow about 830 kg/s of air. '
         'What share of that air is actually needed to burn the fuel?',
         '''fuel = 2.1        # kg/s, both engines, about
swallowed = 830   # kg/s, both engines, about (most of it is bypass air)
''',
         'Air needed = fuel / FAR_st. CO2 = fuel × 3.16.',
         '''fuel, swallowed = 2.1, 830
need = fuel / far_st
print(f'air needed to burn the fuel: {need:.0f} kg/s, about {100*need/swallowed:.1f} % of what the engines swallow')
print(f'CO2 made: {fuel*co2_per_kg:.1f} kg/s,  water: {fuel*h2o_per_kg:.1f} kg/s')'''),
        ('Fuel against a battery',
         'Jet fuel holds about 43 MJ/kg. A good lithium-ion pack holds about 250 Wh/kg. How many times more energy per kilogram does the fuel carry?',
         '''lhv = 43.1e6      # J/kg
battery = 250 * 3600  # J/kg
''',
         'Divide. Then remember that an engine turns only about 35 to 40 % of the fuel energy into useful work, a motor about 90 %.',
         '''lhv, battery = 43.1e6, 250 * 3600
print(f'ratio of stored energy: {lhv/battery:.0f}x;  ratio of useful work (0.38 vs 0.9): {lhv*0.38/(battery*0.9):.0f}x')'''),
    ],
    '**What you found.** One kilogram of kerosene needs about 14.6 kg of air and makes 3.16 kg of CO2 and 1.24 kg of water. '
    'A 777 needs only about 30 kg/s of its 830 kg/s of air for burning; the rest is thrust and cooling. Back to **b1** on the page.'))

# ---------------------------------------------------------------- 02
NB.append(notebook(
    '02_flame_temperature.ipynb', 'Flame temperature with Cantera', 'Intermediate', 'cantera 3, numpy, matplotlib',
    'Pour all the heat of burning into the products and nothing else: that is the adiabatic flame temperature, '
    'the hottest a flame could possibly get. It is hotter than any turbine blade can survive, and it peaks slightly '
    '**rich**, not at the perfect recipe. Here you find out why.',
    ['compute equilibrium flame temperatures with Cantera', 'see how dissociation steals heat and how pressure wins it back',
     'find the fuel-air ratio that gives a turbine-entry temperature of 1,870 K'],
    '''import numpy as np, cantera as ct, matplotlib.pyplot as plt
AIR = 'O2:1, N2:3.76'
JETA = ct.Species('JetA', {'C': 12, 'H': 23})                    # Jet A, sprayed in as a liquid at 25 C:
JETA.thermo = ct.ConstantCp(200, 6000, ct.one_atm, (298.15, -303.403e6, 0, 0))   # its enthalpy stays -303.4 kJ/mol, however hot the air is
gri = {s.name: s for s in ct.Species.list_from_file('gri30.yaml')}

def gas(products):
    """A gas with Jet A plus the named product species (gri30 thermo)."""
    return ct.Solution(thermo='ideal-gas', species=[JETA] + [gri[n] for n in products])

FULL = ['O2', 'N2', 'CO2', 'H2O', 'CO', 'H2', 'OH', 'O', 'H', 'HO2']
print('ready, Cantera', ct.__version__)''',
    [
        ('Flame temperature against phi',
         'At 300 K and 1 bar, where is the peak: at phi = 0.9, 1.0 or 1.05? Roughly how hot?',
         '''def tad(phi, T3, Pbar, species=FULL):
    g = gas(species)
    # set T, P and the mixture, then equilibrate at constant enthalpy and pressure
    ...
''',
         '`g.TP = T3, Pbar*1e5`, `g.set_equivalence_ratio(phi, "JetA", AIR)`, `g.equilibrate("HP")`, return `g.T`.',
         '''def tad(phi, T3, Pbar, species=FULL):
    g = gas(species)
    g.TP = T3, Pbar * 1e5
    g.set_equivalence_ratio(phi, 'JetA', AIR)
    g.equilibrate('HP')
    return g.T

phis = np.round(np.arange(0.3, 2.01, 0.05), 2)
T1 = [tad(p, 300, 1) for p in phis]
T40 = [tad(p, 900, 40) for p in phis]
plt.plot(phis, T1, label='300 K, 1 bar'); plt.plot(phis, T40, label='900 K, 40 bar (take-off)')
plt.xlabel('equivalence ratio phi'); plt.ylabel('adiabatic flame temperature, K'); plt.legend(); plt.grid(alpha=.3); plt.show()
print(f'peak at 300 K/1 bar: phi = {phis[int(np.argmax(T1))]}, {max(T1):.0f} K')
# checkpoints from NASA CEA (within 5 K)
for phi, T3, P, want in [(1.0, 300, 1, 2277), (0.5, 900, 40, 1973), (1.0, 900, 40, 2662), (1.0, 900, 1, 2509)]:
    print(phi, T3, P, round(tad(phi, T3, P)), 'NASA CEA', want)'''),
        ('Switch dissociation off',
         'Allow only CO2, H2O, O2 and N2 in the products (lean side). Does the flame at phi = 1, 900 K get hotter by 20 K, 150 K or 500 K at 40 bar?',
         '''NODISS = ['O2', 'N2', 'CO2', 'H2O']
# compare tad(1.0, 900, 1, NODISS), tad(1.0, 900, 1), tad(1.0, 900, 40)
''',
         'Same function, smaller species list. Compare 1 bar with 40 bar: pressure pushes the split molecules back together.',
         '''NODISS = ['O2', 'N2', 'CO2', 'H2O']
t_nd, t1, t40 = tad(1.0, 900, 1, NODISS), tad(1.0, 900, 1), tad(1.0, 900, 40)
print(f'no dissociation {t_nd:.0f} K;  equilibrium at 1 bar {t1:.0f} K (-{t_nd-t1:.0f});  at 40 bar {t40:.0f} K (-{t_nd-t40:.0f})')'''),
        ('Find the recipe for the turbine',
         'The turbine can take 1,870 K on average. At take-off (900 K, 40 bar), is the overall phi nearer 0.3, 0.44 or 0.6?',
         '''# bisection on phi between 0.2 and 1.0 so that tad(phi, 900, 40) = 1870
''',
         'Loop 40 times: try the middle; if it is too hot, move the top down.',
         '''lo, hi = 0.2, 1.0
for _ in range(40):
    mid = (lo + hi) / 2
    if tad(mid, 900, 40) > 1870: hi = mid
    else: lo = mid
phi_T4 = (lo + hi) / 2
far_st = 0.0684
print(f'phi = {phi_T4:.3f}, fuel-air ratio = {phi_T4*far_st:.4f}')'''),
        ('What is in the flame at phi = 1',
         'At 900 K and 40 bar with phi = 1, which is more plentiful in the hot gas: CO or OH?',
         '''# equilibrate a FULL gas at phi = 1, then print the mole fractions of every species above 1 ppm
''',
         '`for n, x in zip(g.species_names, g.X): ...`',
         '''g = gas(FULL); g.TP = 900, 40e5; g.set_equivalence_ratio(1.0, 'JetA', AIR); g.equilibrate('HP')
items = sorted([(x, n) for n, x in zip(g.species_names, g.X) if x > 1e-6], reverse=True)
names = [n for x, n in items]; vals = [x for x, n in items]
plt.bar(names, vals); plt.yscale('log'); plt.ylabel('mole fraction'); plt.title(f'Equilibrium at phi = 1, {g.T:.0f} K'); plt.show()
print({n: f'{x:.2e}' for x, n in items})'''),
    ],
    '**What you found.** Flames peak slightly rich (about phi 1.05) because dissociation hurts most where oxygen is plentiful; pressure gives back about 150 K at phi = 1. '
    'Take-off runs at about phi 0.44 overall. Back to **b2**.'))

# ---------------------------------------------------------------- 03
NB.append(notebook(
    '03_ignition_delay.ipynb', 'Ignition delay and the premixer', 'Advanced', 'cantera 3, numpy, matplotlib',
    'Hot fuel and air do not explode at once. There is a fuse: an ignition delay while radicals multiply. '
    'Lean, low-NOx combustors premix fuel and air before the flame, and the fuse must be longer than the trip '
    'through the premixer, or the injector burns.',
    ['run a constant-pressure reactor with a real kerosene-like mechanism', 'map ignition delay against temperature and pressure',
     'find the shelf where hotter lights more slowly', 'fit an activation energy and judge a premixer margin'],
    '''import numpy as np, cantera as ct, matplotlib.pyplot as plt, time
AIR = 'O2:1, N2:3.76'
mech = ('nDodecane_Reitz.yaml', 'nDodecane_IG')   # the default phase of this file is a real-gas model reactors reject

def delay_ms(T0, Pbar, phi=1.0):
    """Time for the gas to rise 400 K above its start (ms)."""
    g = ct.Solution(*mech)
    g.TP = T0, Pbar * 1e5
    g.set_equivalence_ratio(phi, 'c12h26', AIR)
    r = ct.IdealGasConstPressureReactor(g, clone=False)
    net = ct.ReactorNet([r])
    t = 0.0
    while t < 1.0:
        t = net.step()
        if r.T > T0 + 400:
            return t * 1e3
    return np.nan
t0 = time.time(); print(f'900 K, 40 bar: {delay_ms(900, 40):.3f} ms  ({time.time()-t0:.1f} s to compute)')''',
    [
        ('Map the fuse',
         'Between 650 and 1,300 K, does the delay always fall as the gas gets hotter?',
         '''Ts = np.arange(650, 1301, 50)
# compute delay_ms(T, P) for P in 40 and 20 bar (and, if you have a minute, 10 and 1 bar on a coarser grid)
''',
         'Store the results in a dict keyed by pressure and plot log(delay) against 1000/T.',
         '''Ts = np.arange(650, 1301, 50)
res = {P: np.array([delay_ms(T, P) for T in Ts]) for P in (40, 20)}
Tc = np.arange(700, 1301, 100)
res_c = {P: np.array([delay_ms(T, P) for T in Tc]) for P in (10, 1)}
for P, v in res.items(): plt.semilogy(1000 / Ts, v, 'o-', label=f'{P} bar')
for P, v in res_c.items(): plt.semilogy(1000 / Tc, v, 's--', label=f'{P} bar')
plt.xlabel('1000 / T  (1/K)'); plt.ylabel('ignition delay, ms'); plt.legend(); plt.grid(alpha=.3, which='both'); plt.show()
print('40 bar:', dict(zip(Ts, np.round(res[40], 3))))'''),
        ('Find the shelf',
         'At 40 bar, is the delay at 950 K longer or shorter than at 900 K?',
         '''# look for any T where the delay rises with T (the negative-temperature-coefficient shelf)
''',
         '`np.diff(res[40]) > 0` marks where hotter is slower.',
         '''up = Ts[1:][np.diff(res[40]) > 0]
print('hotter but slower at 40 bar for T =', up)
print(f'900 K: {delay_ms(900, 40):.3f} ms;  950 K: {delay_ms(950, 40):.3f} ms')'''),
        ('An activation energy from the hot branch',
         'Fitting tau = A exp(E/RT) above 1,000 K at 40 bar: is E/R nearer 5,000, 16,000 or 40,000 K?',
         '''# fit ln(tau) = ln(A) + (E/R) / T on the points with T >= 1000 K
''',
         '`np.polyfit(1/T, np.log(tau), 1)` returns the slope E/R first.',
         '''m = Ts >= 1000
slope, icpt = np.polyfit(1 / Ts[m], np.log(res[40][m]), 1)
print(f'E/R = {slope:.0f} K  (E = {slope*8.314/1000:.0f} kJ/mol)')'''),
        ('The premixer margin at take-off',
         'Fuel and air spend about 0.2 ms in a lean premixer at take-off (900 K, 40 bar). Is the margin comfortable?',
         '''t_mix = 0.2   # ms in the premixer, about
''',
         'Margin = fuse / trip. Designers want well over 2 because a hot day or a pocket of rich mixture shortens the fuse.',
         '''t_mix = 0.2
tau = delay_ms(900, 40)
print(f'fuse {tau:.2f} ms, trip {t_mix} ms, margin {tau/t_mix:.1f}x')
print(f'a future engine at 1000 K and 40 bar: fuse {delay_ms(1000, 40):.3f} ms')'''),
    ],
    '**What you found.** About 0.46 ms at take-off, a shelf between roughly 800 and 950 K where low-temperature chemistry switches off, '
    'and an apparent activation temperature near 16,000 K on the hot branch. Hotter future engines squeeze the premixer. Back to **b4**.'))

# ---------------------------------------------------------------- 04
NB.append(notebook(
    '04_thermal_nox.ipynb', 'Thermal NOx and quench speed', 'Advanced', 'cantera 3 (gri30), numpy, matplotlib',
    'Air is four-fifths nitrogen, and nitrogen is very hard to break. Only the hottest gas, held for milliseconds, '
    'splits enough of it to make nitric oxide. That is why NOx is a story of **temperature and time**, and why the '
    'way you mix air into a rich flame matters so much.',
    ['estimate thermal NO by hand with the Zeldovich rate', 'build a stirred-reactor plus plug-flow network in Cantera',
     'map NO against phi and residence time and convert to an emission index', 'see how quench speed sets NOx in a rich-quench-lean combustor'],
    '''import numpy as np, cantera as ct, matplotlib.pyplot as plt
AIR = 'O2:1, N2:3.76'
JETA = ct.Species('JetA', {'C': 12, 'H': 23})                    # Jet A, sprayed in as a liquid at 25 C:
JETA.thermo = ct.ConstantCp(200, 6000, ct.one_atm, (298.15, -303.403e6, 0, 0))   # its enthalpy stays -303.4 kJ/mol, however hot the air is
grisp = {s.name: s for s in ct.Species.list_from_file('gri30.yaml')}
EQ = ['O2', 'N2', 'CO2', 'H2O', 'CO', 'H2', 'OH', 'O', 'H', 'HO2']

def burnt(phi, T3=900, Pbar=40):
    """Equilibrium products of Jet A (no nitrogen chemistry), as a gas object."""
    g = ct.Solution(thermo='ideal-gas', species=[JETA] + [grisp[n] for n in EQ])
    g.TP = T3, Pbar * 1e5; g.set_equivalence_ratio(phi, 'JetA', AIR); g.equilibrate('HP')
    return g
print('ready')''',
    [
        ('Zeldovich by hand',
         'At 900 K inlet and 40 bar, how much faster is NO made at phi 0.9 than at phi 0.6: 3 times, 90 times or 3,000 times?',
         '''def zeldovich_ppm_per_ms(g):
    # d[NO]/dt = 2 k1 [O][N2], k1 = 1.8e14 exp(-38370/T) cm3/(mol s); concentrations in mol/cm3
    ...
''',
         'Total concentration c = P / (R T) with R = 82.06 cm3 atm/(mol K). [O] = X_O c. Divide the rate by c to get mole fraction per second, then × 1e6 × 1e-3 for ppm per ms.',
         '''def zeldovich_ppm_per_ms(g):
    c = g.P / 101325 / (82.06 * g.T)
    k1 = 1.8e14 * np.exp(-38370 / g.T)
    rate = 2 * k1 * (g['O'].X[0] * c) * (g['N2'].X[0] * c)
    return rate / c * 1e6 * 1e-3

for phi in (0.6, 0.8, 0.9, 1.0):
    g = burnt(phi)
    print(f'phi {phi}: T = {g.T:.0f} K, Zeldovich {zeldovich_ppm_per_ms(g):8.1f} ppm/ms')'''),
        ('Check the hand formula against full chemistry',
         'Will the detailed mechanism agree with the hand formula within a factor of 2?',
         '''# copy the burnt gas into gri30 (with NO = 0), hold T fixed and integrate 0.05 ms
''',
         'Make `gri = ct.Solution("gri30.yaml")`, set `gri.TPX = g.T, g.P, {name: x for the species gri has}`, use `IdealGasConstPressureReactor(gri, energy="off")`.',
         '''def gri_ppm_per_ms(g, dt=5e-5):
    gri = ct.Solution('gri30.yaml')
    gri.TPX = g.T, g.P, {n: x for n, x in zip(g.species_names, g.X) if n in gri.species_names and x > 0}
    r = ct.IdealGasConstPressureReactor(gri, energy='off', clone=False)
    ct.ReactorNet([r]).advance(dt)
    return r.phase['NO'].X[0] * 1e6 / (dt * 1e3)

for phi in (0.6, 0.9, 1.0):
    g = burnt(phi)
    a, b = zeldovich_ppm_per_ms(g), gri_ppm_per_ms(g)
    print(f'phi {phi}: hand {a:8.1f}, GRI-Mech {b:8.1f} ppm/ms, ratio {b/a:.2f}')'''),
        ('A stirred reactor and a plug-flow tail',
         'In a flame zone held for 0.5 ms then a tail of up to 10 ms, does NO keep growing at phi 0.6?',
         '''# propane stands in for kerosene in gri30 (which has NOx chemistry but no heavy fuel)
# 1) inlet gas at 900 K, 40 bar, phi; 2) an IdealGasReactor filled with burnt gas, fed by a MassFlowController,
#    drained by a PressureController into a reservoir; 3) run to steady state; 4) copy its gas into a
#    constant-pressure reactor and integrate the tail, sampling NO at several times
''',
         'Residence time = mass in the reactor / mass flow. Pick the volume, compute the mass flow from the density of the burnt gas.',
         '''def network(phi, t_psr=0.5e-3, times=(0.5e-3, 1e-3, 2e-3, 5e-3, 10e-3)):
    gas = ct.Solution('gri30.yaml')
    gas.TP = 900, 40e5; gas.set_equivalence_ratio(phi, 'C3H8', AIR)
    inlet = ct.Reservoir(gas)
    gas.equilibrate('HP')
    psr = ct.IdealGasReactor(gas, volume=1e-4)
    exhaust = ct.Reservoir(gas)
    mdot = psr.mass / t_psr
    mfc = ct.MassFlowController(inlet, psr, mdot=mdot)
    ct.PressureController(psr, exhaust, primary=mfc, K=1e-5)
    net = ct.ReactorNet([psr]); net.advance_to_steady_state()
    tail_gas = ct.Solution('gri30.yaml'); tail_gas.TPX = psr.phase.T, psr.phase.P, psr.phase.X
    pfr = ct.IdealGasConstPressureReactor(tail_gas, clone=False); net2 = ct.ReactorNet([pfr])
    out = []
    for t in times:
        net2.advance(t); out.append(pfr.phase['NO'].X[0] * 1e6)
    return psr.phase.T, np.array(out)

phis = [0.5, 0.65, 0.8, 0.95, 1.1, 1.25, 1.4]
times = np.array([0.5, 1, 2, 5, 10])
grid = []
for phi in phis:
    T, no = network(phi); grid.append(no); print(f'phi {phi}: flame {T:.0f} K, NO ppm after tail:', np.round(no, 1))
grid = np.array(grid)
for i, t in enumerate(times): plt.semilogy(phis, np.maximum(grid[:, i], 1e-2), 'o-', label=f'{t} ms')
plt.xlabel('phi'); plt.ylabel('NO, ppm'); plt.legend(title='tail time'); plt.grid(alpha=.3, which='both'); plt.show()'''),
        ('From ppm to an emission index',
         'Our combustor leaves at phi 0.44 overall. If the exit holds 100 ppm NO (as NO2 by mass), is EI nearer 5, 15 or 50 g/kg fuel?',
         '''def ei(ppm, far, mw=46.01):
    ...
''',
         'EI = x (MW / MW_air) (1 + FAR) / FAR × 1000 g/kg.',
         '''def ei(ppm, far, mw=46.01):
    return ppm * 1e-6 * (mw / 28.96) * (1 + far) / far * 1000
print(f'100 ppm at FAR 0.0304 -> {ei(100, 0.0304):.1f} g/kg;  580 ppm -> {ei(580, 0.0304):.1f} g/kg')'''),
        ('Rich, then quench fast or slow',
         'A rich zone at phi 1.6 is diluted to phi 0.5. If the air goes in one gulp, three steps or ten steps, which makes the least NO?',
         '''# start from equilibrium at phi 1.6 (900 K, 40 bar, propane in gri30) and run 1 ms
# then add the air in n equal steps; after each step run 0.3 ms; finish with 2 ms lean
# mix with ct.Quantity: q = ct.Quantity(gas, mass=...); air = ct.Quantity(air_gas, mass=...); q += air (constant H and P)
''',
         'The total air to add: m_air = m_fuel (1/(0.5 FAR_st) - 1/(1.6 FAR_st)). Each slow step parks the gas near phi 1, the hottest mixture.',
         '''def rql(nsteps):
    g = ct.Solution('gri30.yaml'); g.TP = 900, 40e5; g.set_equivalence_ratio(1.6, 'C3H8', AIR)
    fuel_frac = g.mass_fraction_dict()['C3H8']
    g.equilibrate('HP')
    def run(gas, dt):
        r = ct.IdealGasConstPressureReactor(gas, clone=False); ct.ReactorNet([r]).advance(dt); return r.phase
    g = run(g, 1e-3)
    far_st = 1 / 15.6   # propane
    m = 1.0; m_fuel = fuel_frac * m
    m_air = m_fuel * (1 / (0.5 * far_st) - 1 / (1.6 * far_st))
    air = ct.Solution('gri30.yaml'); air.TPX = 900, 40e5, AIR
    for k in range(nsteps):
        q = ct.Quantity(g, mass=m) + ct.Quantity(air, mass=m_air / nsteps)
        m += m_air / nsteps
        g2 = ct.Solution('gri30.yaml'); g2.TPX = q.T, q.P, q.X
        g = run(g2, 0.3e-3)
    g = run(g, 2e-3)
    return g['NO'].X[0] * 1e6, g.T

for n in (1, 3, 10):
    no, T = rql(n); print(f'{n:2d} steps: NO {no:6.1f} ppm at the exit ({T:.0f} K)')'''),
    ],
    '**What you found.** Thermal NO grows about 90 times faster at phi 0.9 than at phi 0.6 and keeps growing with time; the hand formula lands within about a factor of 2 of GRI-Mech. The page\'s own rates are about 20 % lower than these: its table starts from gas that has already made its NO, and so is a little cooler. The ratio is the same. Propane comes in here as a hot gas, not as a cold liquid, so tasks 3 and 5 run up to about 60 K hot: trust the comparison, not the exact ppm. '
    'A slow quench lingers near phi 1 and makes far more NO than a fast one. Back to **b8** and **b9**.'))

# ---------------------------------------------------------------- 05
NB.append(notebook(
    '05_contrails.ipynb', 'Contrails: the Schmidt-Appleman chart', 'Graduate', 'numpy, matplotlib',
    'Breathe out on a cold morning and you make a cloud. A jet does the same thing at 11 km: hot, wet exhaust mixes '
    'with cold air, and if the mixing line touches liquid saturation, droplets form and freeze. If the air is '
    'already saturated over ice, the trail spreads into cirrus that can warm the planet for hours.',
    ['code the saturation curves over water and ice', 'compute the mixing-line slope G and the threshold temperatures',
     'compare kerosene, SAF and hydrogen at two engine efficiencies', 'find contrail and persistence layers in a (synthetic) sounding'],
    '''import numpy as np, matplotlib.pyplot as plt
def e_ice(T):   # Pa, Murphy & Koop (2005)
    return np.exp(9.550426 - 5723.265 / T + 3.53068 * np.log(T) - 0.00728332 * T)
def e_liq(T):   # Pa, Murphy & Koop (2005)
    return np.exp(54.842763 - 6763.22 / T - 4.210 * np.log(T) + 0.000367 * T
                  + np.tanh(0.0415 * (T - 218.8)) * (53.878 - 1331.22 / T - 9.44523 * np.log(T) + 0.014025 * T))
FUELS = {'kerosene': (1.24, 43.1e6), 'paraffinic SAF': (1.36, 44.1e6), 'hydrogen': (8.94, 120e6)}
print(f'e_liq(233 K) = {e_liq(233.15):.2f} Pa, e_ice = {e_ice(233.15):.2f} Pa')''',
    [
        ('The slope of the mixing line',
         'At 250 hPa with an overall efficiency of 0.35, is G nearer 0.5, 1.8 or 5 Pa/K?',
         '''def G(p_pa, eta, fuel='kerosene'):
    # G = EI_H2O * cp * p / (0.622 * Q * (1 - eta)),  cp = 1004 J/(kg K)
    ...
''',
         'EI_H2O and Q are in FUELS. Use p = 25,000 Pa.',
         '''def G(p_pa, eta, fuel='kerosene'):
    ei, q = FUELS[fuel]
    return ei * 1004 * p_pa / (0.622 * q * (1 - eta))
print(f'G = {G(25000, 0.35):.3f} Pa/K')'''),
        ('The threshold temperature',
         'Is the highest temperature at which a contrail can form at 250 hPa (in saturated air) nearer -60, -41 or -20 °C?',
         '''def T_LM(g):
    # the temperature where the slope of e_liq equals G (bisection)
    ...
''',
         'Differentiate numerically: (e_liq(T+0.01) - e_liq(T-0.01)) / 0.02.',
         '''def T_LM(g):
    lo, hi = 180.0, 290.0
    for _ in range(60):
        m = (lo + hi) / 2
        if (e_liq(m + .01) - e_liq(m - .01)) / .02 > g: hi = m
        else: lo = m
    return (lo + hi) / 2
for eta in (0.30, 0.35, 0.40):
    print(f'eta {eta}: G = {G(25000, eta):.2f} Pa/K, T_LM = {T_LM(G(25000, eta)) - 273.15:.1f} C')'''),
        ('Draw the chart and compare fuels',
         'Which fuel makes contrails in the warmest air: kerosene, SAF or hydrogen?',
         '''# plot e_liq and e_ice from -70 to -20 C and the mixing line through (T_LM, e_liq(T_LM)) for each fuel
''',
         'The mixing line touches the liquid curve at T_LM: e = e_liq(T_LM) + G (T - T_LM).',
         '''T = np.linspace(203, 253, 300)
plt.plot(T - 273.15, e_liq(T), 'k', label='saturation over water'); plt.plot(T - 273.15, e_ice(T), 'k--', label='over ice')
for f in FUELS:
    g = G(25000, 0.35, f); t = T_LM(g)
    plt.plot(T - 273.15, e_liq(t) + g * (T - t), label=f'{f}: T_LM {t-273.15:.1f} C')
plt.ylim(0, 60); plt.xlabel('temperature, C'); plt.ylabel('water vapour pressure, Pa'); plt.legend(fontsize=8); plt.grid(alpha=.3); plt.show()'''),
        ('Find the layers in a sounding',
         'In the synthetic profile below, will contrails persist in the whole cold layer or only in part of it?',
         '''# synthetic, illustrative profile (not real weather): ISA temperature and a humid layer near FL 345
z = np.arange(8000, 13001, 250)                     # m
Tz = np.where(z < 11000, 288.15 - 0.0065 * z, 216.65)
pz = np.where(z < 11000, 101325 * (Tz / 288.15) ** 5.2559, 22632 * np.exp(-(z - 11000) / 6341.6))
rhi = 0.6 + 0.55 * np.exp(-((z - 10500) / 500) ** 2)    # relative humidity over ice
# for each level: does a contrail form? does it persist (RHi >= 1)?
''',
         'A contrail forms when the mixing line from the ambient point (T, e) reaches e_liq somewhere warmer; with e = RHi × e_ice(T).',
         '''z = np.arange(8000, 13001, 250)
Tz = np.where(z < 11000, 288.15 - 0.0065 * z, 216.65)
pz = np.where(z < 11000, 101325 * (Tz / 288.15) ** 5.2559, 22632 * np.exp(-(z - 11000) / 6341.6))
rhi = 0.6 + 0.55 * np.exp(-((z - 10500) / 500) ** 2)
def forms(T0, e0, g):
    Ts = np.arange(T0, T0 + 80, 0.25)
    return bool(np.any(e0 + g * (Ts - T0) >= e_liq(Ts)))
for zi, Ti, pi, ri in zip(z, Tz, pz, rhi):
    e0 = ri * e_ice(Ti); f = forms(Ti, e0, G(pi, 0.35))
    print(f'{zi:6.0f} m  FL{zi/30.48:4.0f}  {Ti-273.15:6.1f} C  RHi {ri:4.2f}  ' + ('persistent' if f and ri >= 1 else 'short-lived' if f else 'none'))'''),
    ],
    '**What you found.** G is about 1.79 Pa/K and T_LM about -41 °C at 250 hPa; a more efficient engine and hydrogen both make contrails in warmer air. '
    'Only the ice-supersaturated slice keeps them, which is why flying a few thousand feet higher or lower can avoid most of the warming. Back to **b14**.'))

# ---------------------------------------------------------------- 06
NB.append(notebook(
    '06_droplets_and_sprays.ipynb', 'Droplets, sprays and turn-down', 'Advanced', 'numpy, matplotlib',
    'Liquid does not burn; only vapour does. A combustor has about 5 ms, so every drop must boil away long before the '
    'turbine. Halve a drop and it lives a quarter as long: that is the d² law, and it is why atomisers matter.',
    ['use the d² law for drop lifetimes', 'build a Rosin-Rammler spray and track how much is still liquid',
     'apply two Lefebvre correlations from idle to take-off', 'see why a pressure atomiser fails at idle and an airblast one does not'],
    '''import numpy as np, matplotlib.pyplot as plt
from math import gamma
K = 1.12          # mm^2/s, evaporation constant for kerosene in 2,000 K gas (about)
SIGMA, RHO_L = 0.0275, 800.0   # N/m, kg/m3
print('ready')''',
    [
        ('Lifetimes',
         'A 30 µm drop lives about 0.8 ms. How long does a 100 µm drop live: 2.7 ms, 9 ms or 27 ms?',
         '''def life_ms(d_um, K=K):
    ...
''',
         't = d0² / K with d0 in mm and K in mm²/s, then × 1000 for ms.',
         '''def life_ms(d_um, K=K):
    return (d_um * 1e-3) ** 2 / K * 1e3
for d in (10, 30, 50, 100):
    print(f'{d:4d} um: {life_ms(d):6.2f} ms')'''),
        ('A real spray',
         'A spray with SMD 30 µm (Rosin-Rammler spread 2.5): after 2 ms, is the liquid left nearer 0 %, 5 % or 30 %?',
         '''def rr_sizes(smd, q=2.5, n=400):
    # equal-mass bins of a Rosin-Rammler distribution with the given Sauter mean diameter
    ...
''',
         'The characteristic size X = SMD × Γ(1 - 1/q). Mass fraction below d is 1 - exp(-(d/X)^q); invert it at the bin midpoints.',
         '''def rr_sizes(smd, q=2.5, n=400):
    X = smd * gamma(1 - 1 / q)
    F = (np.arange(n) + 0.5) / n
    return X * (-np.log(1 - F)) ** (1 / q)
def liquid_left(smd, t_ms):
    d = rr_sizes(smd); d2 = np.maximum(d ** 2 - K * 1e6 * t_ms * 1e-3, 0)   # um^2
    return np.mean((np.sqrt(d2) / d) ** 3)
t = np.linspace(0, 6, 121)
for smd in (15, 30, 60, 120):
    plt.plot(t, [100 * liquid_left(smd, x) for x in t], label=f'SMD {smd} um')
plt.axvline(5, color='k', ls=':'); plt.xlabel('time, ms'); plt.ylabel('% of fuel still liquid'); plt.legend(); plt.grid(alpha=.3); plt.show()
print(f'SMD 30 after 2 ms: {100*liquid_left(30, 2):.1f} % liquid')'''),
        ('Two atomisers, idle to take-off',
         'From take-off to idle, the pressure-swirl drop size grows how much: about 2 times, 10 times or 100 times?',
         '''def smd_swirl(mdot, dP, rho_a, mu=1.3e-3):
    # Lefebvre: SMD = 2.25 sigma^0.25 mu^0.25 mdot^0.25 dP^-0.5 rho_a^-0.25 (SI, metres)
    ...
def smd_airblast(U, rho_a, alr, mu=1.3e-3, Dp=0.024, Dh=0.020):
    # SMD/Dh = (1 + 1/ALR) [0.33 (sigma/(rho_a U^2 Dp))^0.6 (rho_L/rho_a)^0.1 + 0.068 (mu^2/(sigma rho_L Dp))^0.5]
    ...
''',
         'Take-off: 0.133 kg/s per injector, 30 bar fuel pressure drop, air 15.5 kg/m3 at 124 m/s, ALR 6.9. Idle: 0.0094 kg/s, 0.15 bar, 3.14 kg/m3, 92.7 m/s, ALR 17.7.',
         '''def smd_swirl(mdot, dP, rho_a, mu=1.3e-3):
    return 2.25 * SIGMA ** .25 * mu ** .25 * mdot ** .25 * dP ** -.5 * rho_a ** -.25 * 1e6
def smd_airblast(U, rho_a, alr, mu=1.3e-3, Dp=0.024, Dh=0.020):
    return Dh * (1 + 1 / alr) * (0.33 * (SIGMA / (rho_a * U * U * Dp)) ** 0.6 * (RHO_L / rho_a) ** 0.1 + 0.068 * np.sqrt(mu ** 2 / (SIGMA * RHO_L * Dp))) * 1e6
print(f'pressure-swirl: take-off {smd_swirl(0.133, 3e6, 15.5):.1f} um, idle {smd_swirl(0.0094, 1.5e4, 3.14):.0f} um')
print(f'airblast:       take-off {smd_airblast(124, 15.5, 6.9):.1f} um, idle {smd_airblast(92.7, 3.14, 17.7):.1f} um')'''),
        ('The turn-down problem',
         'At idle the gas is cooler (say K = 0.5 mm²/s) and the trip is about 8 ms. Which atomiser still gets 99 % evaporated?',
         '''# compare liquid_left for both atomisers' idle SMD, with K = 0.5
''',
         'Temporarily set K = 0.5 inside liquid_left (pass it as an argument).',
         '''def liquid_left_K(smd, t_ms, k):
    d = rr_sizes(smd); d2 = np.maximum(d ** 2 - k * 1e6 * t_ms * 1e-3, 0)
    return np.mean((np.sqrt(d2) / d) ** 3)
for name, smd in [('pressure-swirl', smd_swirl(0.0094, 1.5e4, 3.14)), ('airblast', smd_airblast(92.7, 3.14, 17.7))]:
    print(f'{name:15s} SMD {smd:5.0f} um: {100*(1-liquid_left_K(smd, 8, 0.5)):5.1f} % evaporated in 8 ms')'''),
    ],
    '**What you found.** Drop lifetime goes as the square of size, so a pressure atomiser that makes 30 µm at take-off makes about 330 µm at idle and fails; '
    'an airblast atomiser uses the plentiful air to stay at 10 to 30 µm across the range. Back to **b6**.'))

# ---------------------------------------------------------------- 07
NB.append(notebook(
    '07_rijke_tube.ipynb', 'The singing tube', 'PhD / research', 'numpy, scipy, matplotlib',
    'Put a flame in a pipe at the right place and the pipe howls. Sound shakes the flame, the flame answers a moment '
    'later with a puff of heat, and if that puff arrives while the pressure is high the sound grows. Lord Rayleigh '
    'stated the rule in 1878. In a lean combustor the same loop can crack parts in minutes.',
    ['integrate a delayed oscillator (one acoustic mode driven by a lagging flame)', 'measure growth rates and compare with the exact characteristic root and the first-order formula',
     'draw a stability map', 'add saturation and find the limit-cycle amplitude'],
    '''import numpy as np, matplotlib.pyplot as plt
from scipy.optimize import fsolve
# eta'' + 2 zeta w eta' + w^2 eta = - K w^2 g eta(t - tau)
def simulate(w, zeta, K, g, tau, T=0.2, sat=0.0, x0=1e-3):
    dt = (2 * np.pi / w) / 80; nd = max(1, int(round(tau / dt))); N = int(np.ceil(T / dt))
    eta = np.zeros(N + nd + 2); eta[:nd + 1] = x0 * np.cos(w * (np.arange(nd + 1) - nd) * dt)
    x, v = x0, 0.0
    f = (lambda u: sat * np.tanh(u / sat)) if sat else (lambda u: u)
    acc = lambda xx, vv, xd: -2 * zeta * w * vv - w * w * xx - K * w * w * g * f(xd)
    out = np.empty(N)
    for n in range(N):
        i = n + nd; xd0, xd2 = eta[i - nd], eta[i - nd + 1]; xd1 = 0.5 * (xd0 + xd2)
        k1x, k1v = v, acc(x, v, xd0)
        k2x, k2v = v + .5 * dt * k1v, acc(x + .5 * dt * k1x, v + .5 * dt * k1v, xd1)
        k3x, k3v = v + .5 * dt * k2v, acc(x + .5 * dt * k2x, v + .5 * dt * k2v, xd1)
        k4x, k4v = v + dt * k3v, acc(x + dt * k3x, v + dt * k3v, xd2)
        x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        eta[i + 1] = x; out[n] = x
    return dt, out
w = 2 * np.pi * 340
print('ready')''',
    [
        ('Hear it grow',
         'Worked case: 340 Hz, damping 0.02, gain 0.1, delay 0.75 ms. Does the sound grow or die?',
         '''# dt, x = simulate(w, 0.02, 0.1, 1.0, 0.75e-3); plot x against time
''',
         'Plot `np.arange(len(x)) * dt` against `x`.',
         '''dt, x = simulate(w, 0.02, 0.1, 1.0, 0.75e-3)
t = np.arange(len(x)) * dt
plt.plot(t * 1e3, x); plt.xlabel('time, ms'); plt.ylabel('acoustic amplitude'); plt.show()'''),
        ('Measure the growth rate three ways',
         'Will the first-order formula sigma = w[(K/2) g sin(w tau) - zeta] be high, low or exact?',
         '''def growth_from_sim(dt, x, w):
    # fit a straight line to log(peak amplitude per period) over the last two thirds
    ...
def root(w, zeta, K, g, tau):
    # solve s^2 + 2 zeta w s + w^2 + K w^2 g exp(-s tau) = 0 near s = i w (real and imaginary parts)
    ...
''',
         'For the root, write F(sr, si) returning [Re, Im] and call fsolve from [0, w].',
         '''def growth_from_sim(dt, x, w):
    per = int(round(2 * np.pi / w / dt)); pk = []
    for i in range(0, len(x) - per, per):
        pk.append(((i + per / 2) * dt, np.log(np.max(np.abs(x[i:i + per])))))
    pk = np.array(pk[len(pk) // 3:]); return np.polyfit(pk[:, 0], pk[:, 1], 1)[0]
def root(w, zeta, K, g, tau):
    def F(z):
        s = z[0] + 1j * z[1]; v = s * s + 2 * zeta * w * s + w * w + K * w * w * g * np.exp(-s * tau)
        return [v.real, v.imag]
    return fsolve(F, [0.0, w])[0]
first = lambda w, zeta, K, g, tau: w * ((K / 2) * g * np.sin(w * tau) - zeta)
print(f'simulated {growth_from_sim(dt, x, w):.1f} /s, exact root {root(w, .02, .1, 1, .75e-3):.1f} /s, first-order {first(w, .02, .1, 1, .75e-3):.1f} /s')'''),
        ('A stability map',
         'Sweeping the delay over one period, how many unstable bands do you expect?',
         '''# for delay fractions 0..1 of the period and gains 0..0.3, colour by the sign of the exact root
''',
         'Use the exact root on a 40 × 30 grid; contour the zero line.',
         '''fr = np.linspace(0.01, 0.99, 40); Ks = np.linspace(0.01, 0.3, 30)
S = np.array([[root(w, .02, k, 1, f / 340) for f in fr] for k in Ks])
plt.contourf(fr, Ks, S, levels=[-1e4, 0, 1e4], colors=['#cfe3ff', '#ffc9b0']); plt.contour(fr, Ks, S, levels=[0], colors='k')
plt.xlabel('delay / period'); plt.ylabel('gain K'); plt.title('orange: grows (sings), blue: dies away'); plt.show()'''),
        ('Saturation and the limit cycle',
         'Real flames cannot release unlimited extra heat. With saturation, does the amplitude grow forever, or settle? And with more gain?',
         '''# simulate with sat = 0.01 for K = 0.1, 0.15, 0.2 for 0.4 s; report the final amplitude
''',
         'Take the max of |x| over the last 20 % of the run.',
         '''for K in (0.1, 0.15, 0.2):
    dt, x = simulate(w, .02, K, 1, .75e-3, T=0.4, sat=0.01)
    print(f'K {K}: limit-cycle amplitude {np.max(np.abs(x[int(.8*len(x)):])):.4f}')'''),
    ],
    '**What you found.** The integrated growth (about 59 per second) matches the exact characteristic root; the first-order formula says 64, fine near a quarter-period delay '
    'but poor near neutral. Saturation turns growth into a steady howl whose loudness rises with gain. Back to **b10**.'))

# ---------------------------------------------------------------- 08
NB.append(notebook(
    '08_capstone.ipynb', 'Capstone workbook: design the combustor for a new engine', 'Graduate', 'numpy (cantera optional)',
    'You are the combustion lead. Three engines need a combustor concept. This workbook does the arithmetic; '
    'your memo (see `capstone_brief.md` and `capstone_memo_template.md`) makes the case.',
    ['size a flame zone from first principles', 'test RQL and lean staged concepts against NOx, blowout, self-ignition and sound',
     'say what changes with 100 % paraffinic SAF'],
    '''import json, os, numpy as np
FAR_ST, CP, LHV = 0.0684, 1300.0, 43.1e6
def caep8(pi):   # Dp/Foo limit, g/kN, for engines above 89 kN (ICAO Annex 16 Vol II, CAEP/8)
    return 7.88 + 1.408 * pi if pi <= 30 else (-9.88 + 2 * pi if pi <= 104.7 else 32 + 1.6 * pi)
here = os.getcwd()
data = None
for p in ('../assets/b-data.json', 'assets/b-data.json', '../../assets/b-data.json'):
    if os.path.exists(p): data = json.load(open(p)); break
print('CAEP/8 limits:', {pi: round(caep8(pi), 1) for pi in (22, 40, 60)}, '| ignition table loaded:', data is not None)''',
    [
        ('Engine A: fuel flow and zone recipe',
         'Engine A: 84.8 kg/s through the combustor, T3 900 K, T4 1,873 K. If 20 % of the air enters at the dome, is the dome zone lean, near 1, or rich at take-off?',
         '''ma, T3, T4 = 84.8, 899.6, 1873.2
# far from an energy balance: far * LHV * 0.999 = (1 + far) * CP * (T4 - T3)
# then phi overall, and phi in a zone that gets a fraction f of the air: phi / f
''',
         'Solve the energy balance for far. With 20 % dome air and 20 % primary jets, the flame zone sees about 30 % of the air.',
         '''ma, T3, T4 = 84.8, 899.6, 1873.2
far = CP * (T4 - T3) / (LHV * 0.999 - CP * (T4 - T3))
phi = far / FAR_ST
print(f'FAR {far:.4f}, phi overall {phi:.2f}, fuel {far*ma:.2f} kg/s')
for f in (0.20, 0.30, 0.70):
    print(f'zone with {f:.0%} of the air: phi {phi/f:.2f}')
far_idle = 0.0113; print(f'idle phi in a 30 % zone: {far_idle/FAR_ST/0.30:.2f}')'''),
        ('Engine A: size the liner and check the budgets',
         'For 5 ms residence at take-off, is the liner volume nearer 20, 70 or 200 litres?',
         '''P3 = 40e5
# rho of gas at about 2,000 K; V = mdot * t / rho; jet speed U = sqrt(2 dP / rho_air) for a 3 % liner drop
''',
         'rho = P / (287 T). Air density at 900 K and 40 bar is about 15.5 kg/m3.',
         '''P3 = 40e5
rho_hot = P3 / (287 * 2000); V = ma * 5e-3 / rho_hot
rho_air = P3 / (287 * T3); U = np.sqrt(2 * 0.03 * P3 / rho_air)
print(f'liner volume about {V*1000:.0f} L; jet speed {U:.0f} m/s; 18 injectors carry {far*ma/18*1000:.0f} g/s each')
K = 1.12; t_fz = 2.0  # ms in the flame zone, mm^2/s
d_max = np.sqrt(K * t_fz * 1e-3) * 1e3 * 0.6
print(f'to evaporate 99 % within {t_fz} ms the SMD should be below about {d_max:.0f} um (largest drops ~2.5x SMD)')'''),
        ('Self-ignition for A, B and C',
         'Engine C runs at T3 1,000 K and 60 bar. Is a 0.2 ms premixer still safe?',
         '''# use the module's ignition-delay table (data['tig']) where it covers the point, otherwise extrapolate
# with an Arrhenius fit tau ~ P^-1 exp(Ta/T) from 40 bar
''',
         'The table has T, P, phi and ms (indexed [phi][P][T]). Fit ln tau against 1/T at 40 bar, phi 1, T >= 950 K.',
         '''def tau_ms(T, P):
    # inside the table: interpolate log(delay) in T at the nearest tabulated pressure, scaled as 1/P;
    # hotter than the table's shelf region: extrapolate the hot-branch Arrhenius fit
    if data:
        tg = data['tig']; Ts = np.array(tg['T'], float); Ps = np.array(tg['P']); k = list(tg['phi']).index(1.0)
        j = int(np.argmin(abs(np.log(Ps / P))))
        ms = np.array(tg['ms'][k][j], dtype=float)
        m = Ts >= 1000; slope, icpt = np.polyfit(1 / Ts[m], np.log(ms[m]), 1)
        if T <= Ts[-1] and T < 1000:
            return float(np.exp(np.interp(T, Ts, np.log(ms)))) * Ps[j] / P
        return float(np.exp(icpt + slope / T)) * Ps[j] / P
    return 0.46 * (40 / P) * np.exp(16000 * (1 / T - 1 / 900))
for name, T3x, P3x in [('A', 900, 40), ('B', 760, 22), ('C', 1000, 60)]:
    t = tau_ms(T3x, P3x); print(f'engine {name}: fuse about {t:.3f} ms -> margin over a 0.2 ms premixer {t/0.2:.1f}x')'''),
        ('NOx margins',
         'Engine A emits about 48 g/kN on the LTO cycle with a conventional design. How much margin is that to CAEP/8?',
         '''# margin = 1 - Dp/Foo / limit; try conventional 48, RQL 28, lean staged 15 g/kN (the page's Certify it tool)
''',
         'The limit at pressure ratio 40 is 70.1 g/kN.',
         '''for name, dp in [('conventional', 48), ('RQL', 28), ('lean staged', 15)]:
    print(f'{name:13s}: margin at pi 40 = {1 - dp/caep8(40):.0%}, at pi 60 (same design, NOx up about 1.6x) = {1 - 1.6*dp/caep8(60):.0%}')'''),
    ],
    '**Now write the memo.** Use `capstone_memo_template.md`. The rubric and model answers are in `capstone_brief.md` under folded sections: open them only after you have written yours.'))


def main():
    os.makedirs(SOL, exist_ok=True)
    for fname, nb in NB:
        nbf.validate(nb)
        nbf.write(nb, os.path.join(EX, fname))
        nbf.write(nb, os.path.join(SOL, fname))
        print('wrote', fname)


if __name__ == '__main__':
    main()
