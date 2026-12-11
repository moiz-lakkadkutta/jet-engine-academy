# %% [markdown]
# # 04 · Fanno and Rayleigh: what friction and heat do to a moving gas
#
# **Level:** Advanced · **Time:** about 75 minutes · **Lesson:** [t10 Ducts with friction and heat](../index.html#t10)
#
# A combustor adds heat to air that is already moving, and every bleed pipe, cooling passage and afterburner liner rubs on the gas going through it. Both push the flow towards Mach 1 and both cost total pressure; in the next hour you will write the two classic duct models, find out why a combustor's air is slowed to a crawl before any fuel is burnt, and see the normal shock appear, uninvited, where the two lines cross.
#
# You need Python 3.9+, `numpy` and `matplotlib`. No SciPy.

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

def ans(f):
    """Evaluate f() for a check, or return None if your function is not written yet."""
    try:
        return f()
    except Exception:
        return None

COLD, HOT, METAL, ACCENT = '#3b82f6', '#ff4f00', '#8a8f98', '#ff4f00'

def bisect(f, a, b, n=80):
    """Find a root of f between a and b, where f(a) and f(b) have opposite signs (exercise 02)."""
    fa = f(a)
    for _ in range(n):
        m = 0.5 * (a + b)
        fm = f(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)

# %% [markdown]
# ## Task 1 · Fanno flow: a duct with friction
#
# Gas flows through a constant-area pipe with wall friction and no heat exchange. Total temperature is constant; entropy can only rise; and the Mach number is driven towards 1 from either side. Every state on a Fanno line is measured against the state where Mach would reach 1, marked with a star. Write `fanno(M, g)` returning
#
# $$\frac{4fL^*}{D} = \frac{1-M^2}{\gamma M^2} + \frac{\gamma+1}{2\gamma}\ln\frac{(\gamma+1)M^2}{2+(\gamma-1)M^2},\qquad \frac{T}{T^*} = \frac{\gamma+1}{2+(\gamma-1)M^2},$$
#
# $$\frac{p}{p^*} = \frac{1}{M}\sqrt{\frac{T}{T^*}},\qquad \frac{p_0}{p_0^*} = \frac{1}{M}\left(\frac{2+(\gamma-1)M^2}{\gamma+1}\right)^{\frac{\gamma+1}{2(\gamma-1)}}.$$
#
# $f$ is the Fanning friction factor (a quarter of the Darcy factor used in pipe-flow charts), and $L^*$ is the length of pipe it takes to reach Mach 1: the **choking length**.
#
# Then use it: a bleed pipe 50 mm across with Darcy friction factor 0.02 takes air in at Mach 0.3. How long can it be before it chokes?
#
# <details><summary>Hint</summary>
#
# With the Darcy factor $f_D = 4f$, $L^* = (4fL^*/D)\cdot D / f_D$. At Mach 0.3, $4fL^*/D = 5.299$.
# </details>

# %%
def fanno(M, g=1.4):
    # your code here: return {'fLD': ..., 'T': ..., 'p': ..., 'p0': ...}
    return {'fLD': None, 'T': None, 'p': None, 'p0': None}

L_choke = None   # metres, for the bleed pipe

# %%
check('4fL*/D at Mach 0.2', ans(lambda: fanno(0.2)['fLD']), 14.533)
check('4fL*/D at Mach 0.5', ans(lambda: fanno(0.5)['fLD']), 1.0691)
check('4fL*/D at Mach 2', ans(lambda: fanno(2.0)['fLD']), 0.3050)
check('choking length of the bleed pipe, m', L_choke, 13.25, tol=2e-3)

# %% [markdown]
# ## Task 2 · Rayleigh flow: a duct with heat
#
# Now no friction, but heat added through the wall (or by burning fuel in the stream). Momentum flux $p + \rho u^2$ is constant. Write `rayleigh(M, g)` returning
#
# $$\frac{T_0}{T_0^*} = \frac{2(\gamma+1)M^2\left(1+\tfrac{\gamma-1}{2}M^2\right)}{(1+\gamma M^2)^2},\qquad \frac{T}{T^*} = \left(\frac{(1+\gamma)M}{1+\gamma M^2}\right)^2,$$
#
# $$\frac{p}{p^*} = \frac{1+\gamma}{1+\gamma M^2},\qquad \frac{p_0}{p_0^*} = \frac{1+\gamma}{1+\gamma M^2}\left(\frac{2+(\gamma-1)M^2}{\gamma+1}\right)^{\frac{\gamma}{\gamma-1}}.$$
#
# <details><summary>Hint</summary>
#
# Check $M = 1$: all four must be exactly 1. Then look at $T/T^*$ on the subsonic branch: it has a maximum at $M = 1/\sqrt{\gamma} = 0.845$. Between there and Mach 1, adding heat makes the gas *colder*.
# </details>

# %%
def rayleigh(M, g=1.4):
    # your code here: return {'T0': ..., 'T': ..., 'p': ..., 'p0': ...}
    return {'T0': None, 'T': None, 'p': None, 'p0': None}

# %%
check('Rayleigh T0/T0* at Mach 0.2', ans(lambda: rayleigh(0.2)['T0']), 0.1736)
check('Rayleigh T0/T0* at Mach 0.5', ans(lambda: rayleigh(0.5)['T0']), 0.6914)
check('Rayleigh p0/p0* at Mach 0.2', ans(lambda: rayleigh(0.2)['p0']), 1.2346)

# %% [markdown]
# ## Task 3 · Draw both lines on a T-s chart, and find where they cross
#
# Take a state at Mach 2. Through it pass one Fanno line (same mass flux and total temperature) and one Rayleigh line (same mass flux and momentum flux). Draw both on a temperature-entropy chart, with temperature divided by the starting temperature and entropy measured from the starting state in units of $c_p$.
#
# Use these entropy functions, measured from each line's own star state:
#
# $$\frac{s - s^*}{R}\bigg|_\text{Fanno} = \ln\left[M\left(\frac{\gamma+1}{2+(\gamma-1)M^2}\right)^{\frac{\gamma+1}{2(\gamma-1)}}\right],\qquad \frac{s-s^*}{c_p}\bigg|_\text{Rayleigh} = \ln\left[M^2\left(\frac{\gamma+1}{1+\gamma M^2}\right)^{\frac{\gamma+1}{\gamma}}\right].$$
#
# Both lines pass through the Mach 2 state. They cross once more, on the subsonic side. Find the Mach number there by bisection, and the entropy rise from the Mach 2 state, in units of $c_p$.
#
# <details><summary>Hint</summary>
#
# The crossing state is one physical state, so it has the same Mach number on both lines. Write $T(M)/T_1$ for each line, using the $T/T^*$ ratios: `fanno(M)['T'] / fanno(2)['T']` and `rayleigh(M)['T'] / rayleigh(2)['T']`. Bisect their difference on the subsonic branch, between 0.3 and 0.99. Convert the Fanno entropy to $c_p$ units with $R/c_p = (\gamma-1)/\gamma$.
# </details>

# %%
def s_fanno_R(M, g=1.4):
    # your code here
    return None

def s_rayleigh_cp(M, g=1.4):
    # your code here
    return None

M_cross = None   # your code here
ds_cross = None  # entropy rise from the Mach 2 state, in units of cp

# %%
check('Mach number at the second crossing', M_cross, 0.5774)
check('entropy rise to get there, in cp', ds_cross, 0.0935, tol=2e-3)

# %% [markdown]
# ## Task 4 · How fast can a combustor's air be?
#
# A combustor raises total temperature by a factor of 2.081 (about 900 K in, 1,873 K out). Treat it as Rayleigh flow and compute, for an inlet Mach number $M_1$:
#
# 1. the exit Mach number: find $T_{01}/T_0^*$ from `rayleigh(M1)`, multiply by 2.081, and invert on the subsonic branch;
# 2. the total-pressure loss, $1 - (p_0/p_0^*)_2 / (p_0/p_0^*)_1$, in per cent;
# 3. the highest inlet Mach number before the flow chokes thermally (the exit reaches Mach 1 exactly).
#
# Plot the loss against inlet Mach number from 0.02 to the choking limit, with a log scale on the Mach axis.
#
# <details><summary>Hint</summary>
#
# The flow chokes when $2.081 \times T_{01}/T_0^* = 1$. Invert with `bisect(lambda M: rayleigh(M)['T0'] - target, 1e-4, 1)`.
# </details>

# %%
def combustor(M1, ratio=2.081, g=1.4):
    # your code here: return (exit Mach, loss in per cent), or None if it chokes
    return None

M_choke = None   # your code here

# %%
check('loss at inlet Mach 0.3, %', ans(lambda: combustor(0.3)[1]), 7.78, tol=2e-3)
check('exit Mach from inlet Mach 0.3', ans(lambda: combustor(0.3)[0]), 0.5214, tol=2e-3)
check('loss at inlet Mach 0.05, %', ans(lambda: combustor(0.05)[1]), 0.19, tol=2e-2)
check('thermal choking above inlet Mach', M_choke, 0.373, tol=2e-3)

# %% [markdown]
# ## Task 5 · Open: the afterburner
#
# An afterburner has no room for a big diffuser: it sits behind the turbine, where the gas comes out at about Mach 0.4 to 0.5, and it roughly doubles the total temperature again (say from 1,000 K to 2,000 K, a ratio of 2.0, with γ about 1.3). Find how fast its inlet flow can be before it chokes, and what loss it pays at Mach 0.25, a typical value after the short diffuser that real afterburners do have. What would you change in the design, and what does it cost? Write three sentences.

# %%
# your code and your three sentences here

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/04-fanno-rayleigh-solution.ipynb (try for ten honest minutes first).')
