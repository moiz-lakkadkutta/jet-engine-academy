# %% [markdown]
# # 03 · Shocks and the nozzle: where supersonic flow pays its bills
#
# **Level:** Advanced to PhD · **Time:** about 90 minutes · **Lessons:** [t9 Shocks & expansion waves](../index.html#t9), [t8 Compressible flow](../index.html#t8)
#
# Every supersonic inlet, every afterburning nozzle and every transonic fan tip has shocks in it, and every shock quietly destroys total pressure, which is the currency an engine pays its thrust with. In the next ninety minutes you will write the shock relations yourself, then use them to decide where a shock stands in a nozzle, how to design an inlet that loses 4% instead of 28%, and how to read a jet's Mach number from a photograph of its shock diamonds.
#
# You need Python 3.9+, `numpy` and `matplotlib`. No SciPy: you will write the root-finding yourself.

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
deg = math.pi / 180

# These four are exercise 02 in one line each. They are given so this notebook stands on its own.
def T_ratio(M, g=1.4):   return 1 / (1 + 0.5 * (g - 1) * M * M)
def p_ratio(M, g=1.4):   return T_ratio(M, g) ** (g / (g - 1))
def A_Astar(M, g=1.4):   return (1 / M) * ((2 / (g + 1)) * (1 + 0.5 * (g - 1) * M * M)) ** ((g + 1) / (2 * (g - 1)))
def M_from_p(pr, g=1.4): return math.sqrt((2 / (g - 1)) * (pr ** (-(g - 1) / g) - 1))

def bisect(f, a, b, n=80):
    """Find a root of f between a and b, where f(a) and f(b) have opposite signs."""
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
    f = lambda M: A_Astar(M, g) - ar
    return bisect(f, 1.0, 60.0) if supersonic else bisect(f, 1e-6, 1.0)

# %% [markdown]
# ## Task 1 · The normal shock
#
# A normal shock takes a supersonic flow at Mach $M_1$ to a subsonic one in a layer a few molecular collisions thick. Mass, momentum and energy are conserved across it; entropy is not. Write `normal_shock(M1, g)` returning a dictionary with the downstream Mach number and the ratios of static pressure, density, static temperature and total pressure:
#
# $$M_2^2 = \frac{1 + \tfrac{\gamma-1}{2}M_1^2}{\gamma M_1^2 - \tfrac{\gamma-1}{2}},\qquad \frac{p_2}{p_1} = 1 + \frac{2\gamma}{\gamma+1}\left(M_1^2-1\right),\qquad \frac{\rho_2}{\rho_1} = \frac{(\gamma+1)M_1^2}{(\gamma-1)M_1^2+2}$$
#
# $$\frac{T_2}{T_1} = \frac{p_2/p_1}{\rho_2/\rho_1},\qquad \frac{p_{02}}{p_{01}} = \left(\frac{\rho_2}{\rho_1}\right)^{\frac{\gamma}{\gamma-1}}\left(\frac{p_1}{p_2}\right)^{\frac{1}{\gamma-1}}$$
#
# <details><summary>Hint</summary>
#
# The last formula comes from the entropy jump: $\Delta s / R = -\ln(p_{02}/p_{01})$, and $\Delta s$ written in terms of the static jumps. Check it at $M_1 = 1$: every ratio must be exactly 1.
# </details>

# %%
def normal_shock(M1, g=1.4):
    # your code here: return {'M2': ..., 'p': ..., 'rho': ..., 'T': ..., 'p0': ...}
    return {'M2': None, 'p': None, 'rho': None, 'T': None, 'p0': None}

# %%
s = ans(lambda: normal_shock(2.0)) or {}
check('Mach behind a Mach 2 shock', s.get('M2'), 0.5774)
check('static pressure ratio', s.get('p'), 4.5)
check('total pressure ratio', s.get('p0'), 0.7209)

# %% [markdown]
# ## Task 2 · The oblique shock, and the most a wedge can turn the flow
#
# A wedge of half-angle $\theta$ in a Mach $M$ stream makes a straight shock at angle $\beta$. The two are tied by the θ-β-M relation
#
# $$\tan\theta = \frac{2}{\tan\beta}\,\frac{M^2\sin^2\beta - 1}{M^2(\gamma + \cos 2\beta) + 2}.$$
#
# 1. Write `theta_of_beta(M, beta)`.
# 2. Write `theta_max(M)` that returns the largest $\theta$ and the $\beta$ where it happens. The function rises from zero at the Mach angle $\mu = \arcsin(1/M)$ to a peak, then falls to zero at 90°. Find the peak by ternary search (or golden section).
# 3. Write `oblique(M1, theta)` for the **weak** branch: bisect for $\beta$ between $\mu$ and $\beta_{max}$, then apply `normal_shock` to the normal component $M_1\sin\beta$. The downstream Mach number is $M_2 = M_{n2} / \sin(\beta - \theta)$.
#
# <details><summary>Hint</summary>
#
# Ternary search: keep an interval $[a, b]$; compare $\theta$ at $a + (b-a)/3$ and $b - (b-a)/3$; throw away the third on the lower side. Eighty rounds is plenty. Work in radians and convert at the end.
# </details>

# %%
def theta_of_beta(M, beta, g=1.4):
    # your code here
    return None

def theta_max(M, g=1.4):
    # your code here: return (theta_max, beta_at_max), both in radians
    return (None, None)

def oblique(M1, theta, g=1.4):
    # your code here: return {'beta': ..., 'M2': ..., 'p': ..., 'p0': ...} for the weak shock
    return {'beta': None, 'M2': None, 'p': None, 'p0': None}

# %%
o = ans(lambda: oblique(2.0, 10 * deg)) or {}
check('shock angle for a 10° wedge at Mach 2, degrees', ans(lambda: o['beta'] / deg), 39.31)
check('Mach behind it', o.get('M2'), 1.641)
check('total pressure kept', o.get('p0'), 0.9846)
check('maximum turning at Mach 2, degrees', ans(lambda: theta_max(2.0)[0] / deg), 22.97)

# %% [markdown]
# ## Task 3 · Where does the shock stand in a nozzle?
#
# A converging-diverging nozzle with exit area twice its throat area ($A_e/A_t = 2$) is fed from a tank at total pressure $p_0$. As the back pressure $p_b$ is lowered there are three special values:
#
# - $p_{b1}$: the throat just reaches Mach 1, the rest stays subsonic (subsonic exit at $A/A^* = 2$);
# - $p_{b2}$: a normal shock sits exactly at the exit (supersonic exit pressure times the shock's pressure jump);
# - $p_{b3}$: the design point, isentropic supersonic all the way, exit pressure equals back pressure.
#
# Between $p_{b1}$ and $p_{b2}$ a normal shock stands inside the diverging part. To find it, use the fact that mass flow is fixed by the throat, so at the exit $p_e A_e\,\cdot$ (a function of $M_e$) $= p_0 A_t\,\cdot$ (the same function at Mach 1). With $p_e = p_b$ this gives a quadratic for $M_e^2$:
#
# $$M_e^2 = -\frac{1}{\gamma-1} + \sqrt{\frac{1}{(\gamma-1)^2} + \frac{2}{\gamma-1}\left(\frac{2}{\gamma+1}\right)^{\frac{\gamma+1}{\gamma-1}}\left(\frac{1}{p_b/p_0 \cdot A_e/A_t}\right)^2}$$
#
# Then the total pressure behind the shock is $p_b / (p/p_0)(M_e)$, and you bisect `normal_shock(M)['p0']` for the shock's Mach number $M_s$. Its area ratio is `A_Astar(Ms)`.
#
# Write `nozzle(ar, pb)` returning the three critical pressures, the regime (`'subsonic'`, `'shock inside'`, `'overexpanded'`, `'design'`, `'underexpanded'`) and, for a shock inside, its area ratio and Mach number.
#
# <details><summary>Hint</summary>
#
# $p_{b1}$ = `p_ratio(M_from_A(2, False))`; $p_{b3}$ = `p_ratio(M_from_A(2, True))`; $p_{b2} = p_{b3}\times$ `normal_shock(Me)['p']`. The bisection for $M_s$ runs between 1 and the design exit Mach number, where the total-pressure ratio falls from 1 monotonically.
# </details>

# %%
def nozzle(ar, pb, g=1.4):
    # your code here: return a dict with keys pb1, pb2, pb3, regime, and As_At, Mshock when the shock is inside
    return {'pb1': None, 'pb2': None, 'pb3': None, 'regime': None, 'As_At': None, 'Mshock': None}

# %%
st = ans(lambda: nozzle(2.0, 0.75)) or {}
check('just choked, pb1/p0', st.get('pb1'), 0.9372)
check('shock at the exit, pb2/p0', st.get('pb2'), 0.5134)
check('design, pb3/p0', st.get('pb3'), 0.0939, tol=1e-3)
check('shock position at pb 0.75, A/At', st.get('As_At'), 1.400, tol=1e-3)
check('Mach just ahead of that shock', st.get('Mshock'), 1.764, tol=1e-3)

# %% [markdown]
# ## Task 4 · Design an inlet for Mach 2
#
# A supersonic inlet must slow Mach 2 air to subsonic before the fan. Total-pressure recovery is the product of the $p_0$ ratios of every shock the air passes through. Compute it for:
#
# 1. a **pitot** inlet: one normal shock at Mach 2;
# 2. **one ramp** of 16.25°: one oblique shock, then a normal shock at the new, lower Mach number;
# 3. **two ramps** of 10.5° then 11°: two oblique shocks in series (the second one sees the first one's downstream Mach number), then a normal shock.
#
# Write `recovery(M0, ramps_deg)` that does all three.
#
# <details><summary>Hint</summary>
#
# Loop over the ramp angles: `o = oblique(M, theta)`; multiply `r *= o['p0']`; set `M = o['M2']`. Finish with `r *= normal_shock(M)['p0']`. If any `oblique` returns `None` the ramp is too steep: return 0.
# </details>

# %%
def recovery(M0, ramps_deg, g=1.4):
    # your code here
    return None

# %%
check('pitot inlet at Mach 2', ans(lambda: recovery(2, [])), 0.721, tol=2e-3)
check('one ramp of 16.25°', ans(lambda: recovery(2, [16.25])), 0.903, tol=2e-3)
check('two ramps of 10.5° and 11°', ans(lambda: recovery(2, [10.5, 11])), 0.957, tol=2e-3)

# %% [markdown]
# ## Task 5 · Read a jet's Mach number from its shock diamonds
#
# The cell below draws a schematic of an imperfectly expanded jet seen from the side, with a scale in nozzle exit diameters $D$. Measure the diamond spacing $L$ from the picture (it is a whole-number-of-tenths multiple of $D$). Prandtl's estimate, refined by Pack, is
#
# $$L \approx 1.306\, D \sqrt{M_j^2 - 1},$$
#
# where $M_j$ is the jet's **fully expanded** Mach number: the Mach number it would have if it expanded isentropically to room pressure. Find $M_j$, then the nozzle pressure ratio $p_0/p_\text{room}$ that produces it.
#
# <details><summary>Hint</summary>
#
# $M_j = \sqrt{1 + (L/1.306D)^2}$, and the nozzle pressure ratio is $1/$`p_ratio(Mj)`.
# </details>

# %%
def draw_jet(spacing_D=1.6, n=5):
    """A schematic, not a photograph: the shock cells of a slightly overexpanded jet."""
    fig, ax = plt.subplots(figsize=(10, 3.2))
    ax.set_facecolor('#0f1115')
    xs = np.linspace(0, n * spacing_D, 600)
    half = 0.5 + 0.035 * np.sin(2 * np.pi * xs / spacing_D)          # the jet boundary breathes once per cell
    ax.fill_between(xs, -half, half, color='#3f9cff', alpha=0.18, lw=0)
    for k in range(n):
        x0, x1 = k * spacing_D, (k + 1) * spacing_D
        xm = 0.5 * (x0 + x1)
        ax.fill([x0, xm, x1, xm], [0, 0.42, 0, -0.42], color='#ffd9a0', alpha=0.55 - 0.08 * k, lw=0)
        ax.plot([x0, xm, x1], [0.46, 0, 0.46], color='#ff9a3c', lw=1.2, alpha=0.9 - 0.12 * k)
        ax.plot([x0, xm, x1], [-0.46, 0, -0.46], color='#ff9a3c', lw=1.2, alpha=0.9 - 0.12 * k)
    ax.fill([-0.6, 0, 0, -0.6], [0.75, 0.52, -0.52, -0.75], color='#8a8f98')
    ax.set_xticks(np.arange(0, n * spacing_D + 0.01, 0.4), minor=True)
    ax.set_xticks(np.arange(0, n * spacing_D + 0.01, 0.8))
    ax.set_xlim(-0.7, n * spacing_D + 0.2); ax.set_ylim(-1, 1); ax.set_yticks([])
    ax.set_xlabel('distance from the nozzle exit, in exit diameters D')
    ax.grid(axis='x', which='both', color='#ffffff', alpha=0.15)
    fig.tight_layout()
    return fig

draw_jet();

# %%
L_over_D = None   # your measurement
Mj = None         # your code here
NPR = None        # your code here

# %%
check('fully expanded jet Mach number', Mj, 1.58, tol=3e-3)
check('nozzle pressure ratio', NPR, 4.14, tol=3e-3)

# %% [markdown]
# ## Task 6 · Open: find the best two-ramp inlet
#
# Brute-force every pair of ramp angles from 0° to 20° in steps of 0.25° and find the pair with the highest recovery at Mach 2. Plot the recovery as a contour map over the two angles. Then answer in three sentences: is the best pair close to equal angles? Is the optimum sharp or flat, and what does that mean for an inlet that must work at Mach 1.8 and 2.2 too? What would three ramps buy?

# %%
# your code and your three sentences here

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/03-shocks-and-nozzle-solution.ipynb (try for ten honest minutes first).')
