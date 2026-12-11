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
    # your code here
    return None

def p_ratio(M, g=1.4):
    # your code here
    return None

def rho_ratio(M, g=1.4):
    # your code here
    return None

def A_Astar(M, g=1.4):
    # your code here
    return None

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
# your code here: print the table, then plot

# %%
check('NACA line M=0.5, p/p0', p_ratio(0.5), 0.84302, tol=2e-5)
check('NACA line M=1, rho/rho0', rho_ratio(1.0), 0.63394, tol=2e-5)
check('NACA line M=2, A/A*', A_Astar(2.0), 1.6875, tol=2e-5)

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
    # your code here
    return None

def M_from_A(ar, supersonic, g=1.4):
    # your code here
    return None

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
    # your code here
    return None

A_throat = None  # your code here

# %%
check('flow function at Mach 1, air', flow_fn(1, 1.4, 287), 0.04041)
check('flow function at Mach 1, hot gas', flow_fn(1, 1.333, 287), 0.03974)
check('turbine throat area, m^2', A_throat, 0.0335, tol=5e-3)

# %% [markdown]
# ## Task 5 · Open: hot gas
#
# Redo tasks 1 to 4 with γ = 1.33 (combustion products). Plot the air and hot-gas curves for $A/A^*$ and $p/p_0$ on the same axes. What changes, by how much, and why does it matter for the turbine and the nozzle? Write three sentences.

# %%
# your code and your three sentences here

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/02-isentropic-tables-solution.ipynb (try for ten honest minutes first).')
