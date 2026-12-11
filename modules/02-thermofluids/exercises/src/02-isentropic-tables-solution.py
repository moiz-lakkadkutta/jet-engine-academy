# %% [markdown]
# # 02 · Isentropic tables: rebuild NACA 1135, then size a turbine throat
#
# **Level:** Advanced · **Time:** about 60 minutes · **Lesson:** [t8 Compressible flow & isentropic relations](../index.html#t8)
#
# Every nozzle, inlet and blade passage in an engine is sized with four ratios that depend only on the Mach number. In 1953 NACA printed them as tables for a generation of engineers; in the next hour you will write them yourself, invert them, and use them to find the size of the gate that sets how much air an entire engine core can swallow.
#
# You need Python 3.9+, `numpy` and `matplotlib`. No SciPy: root-finding is written by hand, because writing it is part of the lesson.

# %%
import math, os, sys
import numpy as np
import matplotlib.pyplot as plt

try:
    _here = os.path.dirname(os.path.abspath(__file__))
except NameError:
    _here = os.getcwd()
for _p in (_here, os.path.join(_here, 'src'), os.path.join(_here, '..', 'src')):
    if os.path.exists(os.path.join(_p, '_style.py')) and _p not in sys.path:
        sys.path.insert(0, _p)
try:
    from _style import style
    style()
except Exception:  # the course style is optional; plain Matplotlib works too
    plt.rcParams.update({'font.size': 14, 'axes.spines.top': False, 'axes.spines.right': False})

RESULTS = []
def check(name, got, want, tol=5e-4, rel=True):
    """Compare your answer with the course's reference value and say which way it is off."""
    try:
        got = float(got)
    except (TypeError, ValueError):
        print(f'{name}: not done yet (the answer is close to {want})')
        RESULTS.append(False)
        return False
    err = abs(got - want) / (abs(want) if rel and want else 1.0)
    ok = err <= tol
    print(f'{name}: ' + ('Correct' if ok else f'not yet: {got:.6g} is too {"high" if got > want else "low"} (want {want})'))
    RESULTS.append(ok)
    return ok

COLD, HOT, METAL, ACCENT = '#3b82f6', '#ff4f00', '#8a8f98', '#ff4f00'

# %% [markdown]
# ## Task 1 · The four ratios
#
# Write the static-to-total ratios for temperature, pressure and density, and the area ratio $A/A^*$, as functions of Mach number $M$ and $\gamma$:
#
# $$\frac{T}{T_0} = \left(1 + \tfrac{\gamma-1}{2}M^2\right)^{-1},\quad \frac{p}{p_0} = \left(\frac{T}{T_0}\right)^{\gamma/(\gamma-1)},\quad \frac{\rho}{\rho_0} = \left(\frac{T}{T_0}\right)^{1/(\gamma-1)},\quad \frac{A}{A^*} = \frac{1}{M}\left[\frac{2}{\gamma+1}\left(1+\tfrac{\gamma-1}{2}M^2\right)\right]^{\frac{\gamma+1}{2(\gamma-1)}}$$
#
# Make them work on NumPy arrays as well as single numbers.
#
# <details><summary>Hint</summary>
#
# Write `T_ratio` first and build the next two from it. For $A/A^*$, the exponent is 3 for air.
# </details>

# %%
def T_ratio(M, g=1.4):
    return 1.0 / (1.0 + 0.5 * (g - 1) * np.asarray(M, dtype=float) ** 2)

def p_ratio(M, g=1.4):
    return T_ratio(M, g) ** (g / (g - 1))

def rho_ratio(M, g=1.4):
    return T_ratio(M, g) ** (1 / (g - 1))

def A_Astar(M, g=1.4):
    M = np.asarray(M, dtype=float)
    return (1 / M) * ((2 / (g + 1)) * (1 + 0.5 * (g - 1) * M ** 2)) ** ((g + 1) / (2 * (g - 1)))

# %%
check('T/T0 at Mach 2', T_ratio(2), 0.5556)
check('p/p0 at Mach 2', p_ratio(2), 0.1278)
check('A/A* at Mach 2', A_Astar(2), 1.6875)

# %% [markdown]
# ## Task 2 · Print the table, and check it against NACA
#
# Print a table from Mach 0 to 5 in steps of 0.25 with columns M, T/T0, p/p0, ρ/ρ0, A/A*. Then compare with three lines quoted from NACA Report 1135 (γ = 1.4):
#
# | M | T/T0 | p/p0 | ρ/ρ0 | A/A* |
# |---|---|---|---|---|
# | 0.50 | 0.95238 | 0.84302 | 0.88517 | 1.3398 |
# | 1.00 | 0.83333 | 0.52828 | 0.63394 | 1.0000 |
# | 2.00 | 0.55556 | 0.12780 | 0.23005 | 1.6875 |
#
# Then plot all four against Mach number.
#
# <details><summary>Hint</summary>
#
# `A_Astar(0)` divides by zero: start the area column at a small Mach number such as 0.05, or print `inf`.
# </details>

# %%
Ms = np.arange(0, 5.0001, 0.25)
print(f"{'M':>5} {'T/T0':>8} {'p/p0':>8} {'rho/rho0':>9} {'A/A*':>8}")
for M in Ms:
    a = A_Astar(M) if M > 0 else float('inf')
    print(f'{M:5.2f} {float(T_ratio(M)):8.5f} {float(p_ratio(M)):8.5f} {float(rho_ratio(M)):9.5f} {a:8.4f}')

M = np.linspace(0.05, 3, 300)
fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 7), sharex=True)
ax1.plot(M, A_Astar(M), color='k', lw=2.5)
ax1.axvline(1, color=METAL, ls='--', lw=1)
ax1.set_ylim(0, 5); ax1.set_ylabel('A/A*')
ax1.text(0.5, 4.3, 'squeeze to speed up', color=COLD, ha='center'); ax1.text(2.0, 4.3, 'widen to speed up', color=HOT, ha='center')
for f, lab, c in ((T_ratio, 'T/T0', HOT), (rho_ratio, 'ρ/ρ0', METAL), (p_ratio, 'p/p0', COLD)):
    ax2.plot(M, f(M), color=c, lw=2.5); ax2.text(3.02, float(f(3)), lab, color=c, va='center')
ax2.set_xlabel('Mach number'); ax2.set_ylabel('static / total')
fig.tight_layout()

# %%
check('NACA line M=0.5, p/p0', p_ratio(0.5), 0.84302, tol=2e-5)
check('NACA line M=1, rho/rho0', rho_ratio(1.0), 0.63394, tol=2e-5)
check('NACA line M=2, A/A*', A_Astar(2.0), 1.6875, tol=2e-5)

# %% [markdown]
# **What it means.** The pressure ratio collapses much faster than the temperature ratio (exponent 3.5 against 1), which is why a nozzle can turn most of a gas's pressure into speed while the gas still feels warm. And the area curve is flat at its bottom: near Mach 1, a fraction of a per cent of area changes the Mach number by tenths. Every transonic designer has been bitten by that flatness.

# %% [markdown]
# ## Task 3 · Invert the area ratio
#
# Given an area ratio $A/A^* > 1$ there are two Mach numbers, one subsonic and one supersonic. Write a bisection solver (about 12 lines) and use it to write `M_from_A(ar, supersonic)`.
#
# <details><summary>Hint</summary>
#
# On the subsonic branch search between 1e-6 and 1; on the supersonic branch between 1 and 50. `A_Astar(M) - ar` changes sign once in each interval. Keep halving the interval on the side where the sign changes; 60 halvings is plenty.
# </details>

# %%
def bisect(f, a, b, n=80):
    fa = f(a)
    for _ in range(n):
        m = 0.5 * (a + b)
        fm = f(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)

def M_from_A(ar, supersonic, g=1.4):
    if ar <= 1:
        return 1.0
    f = lambda M: float(A_Astar(M, g)) - ar
    return bisect(f, 1.0, 50.0) if supersonic else bisect(f, 1e-6, 1.0)

# %%
check('A/A* = 2, subsonic branch', M_from_A(2, False), 0.3059)
check('A/A* = 2, supersonic branch', M_from_A(2, True), 2.1972)

# %% [markdown]
# ## Task 4 · The mass-flow function, and the engine's gate
#
# Mass flow per unit area is $\dot m / A = \dfrac{p_0}{\sqrt{T_0}}\,F(M)$ with
# $$F(M) = \sqrt{\frac{\gamma}{R}}\;M\left(1+\tfrac{\gamma-1}{2}M^2\right)^{-\frac{\gamma+1}{2(\gamma-1)}}.$$
#
# 1. Write `flow_fn(M, g, R)` and evaluate it at Mach 1 for air (γ 1.4, R 287) and for hot gas (γ 1.333, R 287).
# 2. The core of the course engine passes about 120 kg/s at 3.9 MPa and 1,873 K into its first turbine vanes, whose throats are choked. What total throat area do they need? Answer in square metres.
#
# <details><summary>Hint</summary>
#
# At a choked throat $M = 1$, so $A^* = \dot m \sqrt{T_0} / (p_0 F(1))$. Use the hot-gas value.
# </details>

# %%
def flow_fn(M, g=1.4, R=287.0):
    M = np.asarray(M, dtype=float)
    return math.sqrt(g / R) * M * (1 + 0.5 * (g - 1) * M ** 2) ** (-(g + 1) / (2 * (g - 1)))

A_throat = 120 * math.sqrt(1873) / (3.9e6 * float(flow_fn(1, 1.333, 287)))
print(f'Turbine throat area: {A_throat:.4f} m^2 = {A_throat * 1e4:.0f} cm^2')

M = np.linspace(0.01, 3, 300)
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(M, flow_fn(M) / float(flow_fn(1)) * 100, color='k', lw=2.5)
ax.axvline(1, color=ACCENT, lw=1.5)
ax.set_xlabel('Mach number'); ax.set_ylabel('flow per area, % of choked')
fig.tight_layout()

# %%
check('flow function at Mach 1, air', flow_fn(1, 1.4, 287), 0.04041)
check('flow function at Mach 1, hot gas', flow_fn(1, 1.333, 287), 0.03974)
check('turbine throat area, m^2', A_throat, 0.0335, tol=5e-3)

# %% [markdown]
# **What it means.** The whole core of a 1,200 kg/s turbofan is metered by about 335 cm² of throat, about half a sheet of A4. Because that throat is choked, the engine's core flow is fixed by $p_0$, $T_0$ and this one area; that is why turbine designers guard their throat area to a fraction of a per cent, and why a damaged or eroded vane ring changes the whole engine's matching.

# %% [markdown]
# ## Task 5 · Open: hot gas
#
# Redo tasks 1 to 4 with γ = 1.33 (combustion products). Plot the air and hot-gas curves for $A/A^*$ and $p/p_0$ on the same axes. What changes, by how much, and why does it matter for the turbine and the nozzle? Write three sentences.

# %%
M = np.linspace(0.2, 3, 200)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
for g, c, lab in ((1.4, COLD, 'γ 1.40 air'), (1.33, HOT, 'γ 1.33 hot gas')):
    a1.plot(M, A_Astar(M, g), color=c, lw=2.5, label=lab)
    a2.plot(M, p_ratio(M, g), color=c, lw=2.5, label=lab)
a1.set_ylim(0, 5); a1.set_xlabel('Mach'); a1.set_ylabel('A/A*'); a1.legend(frameon=False)
a2.set_xlabel('Mach'); a2.set_ylabel('p/p0')
fig.tight_layout()
print('Critical pressure ratio p*/p0: air %.4f, hot gas %.4f' % (float(p_ratio(1, 1.4)), float(p_ratio(1, 1.33))))
print('Area ratio for Mach 2: air %.4f, hot gas %.4f' % (float(A_Astar(2, 1.4)), float(A_Astar(2, 1.33))))

# %% [markdown]
# **What it means.** With a lower γ the gas is "softer": the critical pressure ratio rises from 0.528 to about 0.540, and reaching a given supersonic Mach number needs a bigger exit (A/A* at Mach 2 rises from 1.69 to about 1.72). The choked flow per unit area also drops by about 1.7%, which is why sizing a turbine throat with cold-air numbers would make it too small. Real expansions sit between "frozen" and "equilibrium" γ, so serious nozzle design integrates with variable properties, as exercise 01 begins to do.

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/02-isentropic-tables-solution.ipynb (try for ten honest minutes first).')

# %%
assert all(RESULTS), 'a check failed'
