# %% [markdown]
# # 05 · Nozzle CFD: write the page's solver, then put an error bar on it
#
# **Level:** Graduate to PhD · **Time:** about 90 minutes · **Lesson:** [t12 CFD fundamentals](../index.html#t12)
#
# Every CFD code that designs a fan blade or a combustor is, at heart, the loop you are about to write: store the gas in cells, compute what flows across each face, update, repeat until nothing changes. In ninety minutes you will build the quasi-one-dimensional Euler solver that runs live on the lesson page (it is a line-by-line port, so you can compare numbers), watch it capture a shock, and then do what separates engineering from colouring-in: a grid study with an honest error bar.
#
# You need Python 3.9+, `numpy` and `matplotlib`.
#
# **The problem.** Anderson's nozzle: area $A(x) = 1 + 2.2\,(x - 1.5)^2$ on $0 \le x \le 3$, throat at $x = 1.5$, exit area 5.95 times the throat. Fed from a reservoir; the back pressure is $0.6784\,p_0$, which puts a normal shock in the diverging part. Everything is non-dimensional: $p_0 = \rho_0 = 1$ and $R = 1$, so $T_0 = 1$ and the reservoir speed of sound is $\sqrt{\gamma}$.

# %%
import math, os, sys, time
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
g = 1.4          # ratio of specific heats, used everywhere below
PB = 0.6784      # back pressure / reservoir total pressure

# From exercises 02 and 03, condensed: isentropic ratios, the normal shock and the nozzle regimes.
def p_ratio(M):  return (1 + 0.5 * (g - 1) * M * M) ** (-g / (g - 1))
def A_Astar(M):  return (1 / M) * ((2 / (g + 1)) * (1 + 0.5 * (g - 1) * M * M)) ** ((g + 1) / (2 * (g - 1)))
def bisect(f, a, b, n=80):
    fa = f(a)
    for _ in range(n):
        m = 0.5 * (a + b); fm = f(m)
        if (fm > 0) == (fa > 0): a, fa = m, fm
        else: b = m
    return 0.5 * (a + b)
def M_from_A(ar, supersonic):
    if ar <= 1: return 1.0
    return bisect(lambda M: A_Astar(M) - ar, 1, 60) if supersonic else bisect(lambda M: A_Astar(M) - ar, 1e-6, 1)
def shock_p0(M1):
    m2 = M1 * M1; p = 1 + 2 * g / (g + 1) * (m2 - 1); r = (g + 1) * m2 / ((g - 1) * m2 + 2)
    return r ** (g / (g - 1)) * (1 / p) ** (1 / (g - 1))
def shock_in_nozzle(ar, pb):
    """For a back pressure between the 'just choked' and 'shock at exit' values: (A/At at the shock, p0 ratio across it)."""
    K = (2 / (g + 1)) ** ((g + 1) / (g - 1)) / (pb * ar) ** 2
    MeS = math.sqrt(-1 / (g - 1) + math.sqrt(1 / (g - 1) ** 2 + 2 / (g - 1) * K))
    p0r = pb / p_ratio(MeS)
    Ms = bisect(lambda M: shock_p0(M) - p0r, 1.0, M_from_A(ar, True))
    return A_Astar(Ms), p0r

# %% [markdown]
# ## Task 1 · The nozzle and its exact answer
#
# Write `area(x)`, then `exact_mach(x)`: the exact quasi-1D Mach number along the nozzle at back pressure 0.6784. Upstream of the throat the flow is subsonic; between the throat and the shock it is supersonic; behind the shock it is subsonic again, with a lower total pressure, so its sonic area is larger: $A^*_2 = A^*_1 / (p_{02}/p_{01})$.
#
# Also compute the exact mass flow. With the throat choked, $\dot m = \rho^* a^* A_t$, which in these units is $\sqrt{\gamma}\left(\frac{2}{\gamma+1}\right)^{\frac{\gamma+1}{2(\gamma-1)}}$ for a throat of area 1.
#
# <details><summary>Hint</summary>
#
# `As, p0r = shock_in_nozzle(area(3.0), PB)`. Then: $x < 1.5$: `M_from_A(area(x), False)`. Diverging part with `area(x) < As`: `M_from_A(area(x), True)`. Behind the shock: `M_from_A(area(x) * p0r, False)`.
# </details>

# %%
def area(x):
    # your code here
    return None

def exact_mach(x):
    # your code here
    return None

mdot_exact = None   # your code here

# %%
xs_fine = np.linspace(0, 3, 601)
M_exact = ans(lambda: np.array([exact_mach(x) for x in xs_fine]))
check('exact mass flow', mdot_exact, 0.6847)
check('exact peak Mach number', ans(lambda: M_exact.max()), 2.07, tol=5e-3)

# %% [markdown]
# ## Task 2 · Cells, fluxes and the Rusanov flux
#
# Each cell stores the **primitive** state $W = (\rho, u, p)$; the solver advances the **conserved** state $U = (\rho, \rho u, E)$ with $E = p/(\gamma-1) + \tfrac12\rho u^2$. Write, for arrays of shape `(..., 3)`:
#
# - `cons(W)` and `prim(U)`, the two conversions;
# - `flux(W)` $= (\rho u,\ \rho u^2 + p,\ u(E + p))$;
# - `wave_speed(W)` $= |u| + a$ with $a = \sqrt{\gamma p / \rho}$;
# - `rusanov(Wl, Wr)`: the flux through a face with state `Wl` on its left and `Wr` on its right,
#
# $$F = \tfrac12\big(F(W_l) + F(W_r)\big) - \tfrac12\, s_{max}\,\big(U(W_r) - U(W_l)\big),\qquad s_{max} = \max(|u|+a)_{l,r}.$$
#
# The second term is numerical dissipation: it is what lets a first-order scheme capture a shock without wiggles, and what smears it over several cells.
#
# <details><summary>Hint</summary>
#
# Index the last axis: `W[..., 0]` is density for one cell or for a whole array of cells. Build results with `np.stack([...], axis=-1)`. For `rusanov`, `s` needs a trailing axis to broadcast: `s[..., None]`.
# </details>

# %%
def cons(W):
    # your code here
    return None

def prim(U):
    # your code here
    return None

def flux(W):
    # your code here
    return None

def wave_speed(W):
    # your code here
    return None

def rusanov(Wl, Wr):
    # your code here
    return None

# %%
Wt = np.array([[1.0, 0.5, 1.0], [0.8, 0.9, 0.7]])
check('round trip prim(cons(W))', ans(lambda: np.abs(prim(cons(Wt)) - Wt).max()), 0.0, tol=1e-12, rel=False)
check('Rusanov mass flux between the two test states', ans(lambda: rusanov(Wt[0], Wt[1])[0]), 0.81068, tol=1e-4)

# %% [markdown]
# ## Task 3 · The time loop
#
# The boundary conditions are given below, finished, because they are where most home-made solvers go wrong. **Why they look like this.** In subsonic flow information travels both ways: two characteristic waves run downstream ($u$ and $u + a$) and one runs upstream ($u - a$). So at a subsonic **inlet** two quantities may be fixed from outside (here total pressure and total temperature, the reservoir) and one must come from inside (the velocity, extrapolated from the first cell). At a subsonic **outlet** one quantity is fixed from outside (the back pressure) and two come from inside. If the outlet goes supersonic, all three waves leave the domain and nothing may be imposed: the code copies the last cell. Impose too much and the solver fights itself; too little and it drifts.
#
# Write `rhs(W, ...)`: for every face, the Rusanov flux times the face area; then for every cell
#
# $$R_i = -\frac{F_{i+1/2}A_{i+1/2} - F_{i-1/2}A_{i-1/2}}{\Delta x},\qquad R_i^{(\rho u)} \mathrel{+}= p_i\,\frac{A_{i+1/2} - A_{i-1/2}}{\Delta x}.$$
#
# The extra pressure term is the push of the sloping wall: without it a nozzle at rest would start to move. Then write `solve(N, cfl, ...)` that marches with **local time steps** $\Delta t_i = \text{CFL}\,\Delta x / (|u|+a)_i$ (each cell takes its own largest stable step: wrong in time, right at steady state, and far faster), updates $U_i \leftarrow U_i + \Delta t_i R_i / A_i$, and stops when the RMS of the mass residual $R^{(\rho)}_i/A_i$ has fallen by a factor $10^8$ from its first value. Start from $p$ falling linearly from 1 to the back pressure, $\rho = p^{1/\gamma}$, $u = 0.1$. Return the Mach numbers, the residual history and the mass flow at the inlet face.
#
# <details><summary>Hint</summary>
#
# Pad the cells with the two ghost states: `G = np.vstack([gin, W, gout])`; then the left and right states of the $N+1$ faces are `G[:-1]` and `G[1:]`. Compute the residual norm from the same `R` you use for the update. Stop and report if any density or pressure goes negative or anything becomes non-finite: that is how a solver dies.
# </details>

# %%
def boundary(W, pb):
    """Ghost states (inlet, outlet). Inlet: reservoir p0 = T0 = 1, velocity from the first cell.
    Outlet: back pressure if the last cell is subsonic, plain copy if it is supersonic."""
    u1 = max(W[0, 1], 0.0)
    T = 1 - (g - 1) / (2 * g) * u1 * u1
    pin = T ** (g / (g - 1))
    gin = np.array([pin / T, u1, pin])
    e = W[-1]
    gout = e.copy() if e[1] >= math.sqrt(g * e[2] / e[0]) else np.array([e[0], e[1], pb])
    return gin, gout

def van_albada(a, b):
    """Slope limiter for task 6: zero at extrema, smooth elsewhere."""
    return np.where(a * b <= 0, 0.0, a * b * (a + b) / (a * a + b * b + 1e-12))

# %%
def rhs(W, Af, dx, pb, order=1):
    # your code here: return (R with shape (N, 3), mass flux through each face with shape (N+1,))
    return None, None

def solve(N=100, L=3.0, pb=PB, cfl=0.8, order=1, tol=1e-8, maxit=60000):
    # your code here: return dict(xc=..., M=..., hist=..., mdot=..., alive=..., iters=...)
    return None

# %% [markdown]
# ## Task 4 · Run it on 50 cells
#
# Run `solve(50)`. Plot the computed Mach number as steps over the exact solution, and the residual history on a log axis. How many iterations did it take? Where is the shock, and how many cells is it smeared over?

# %%
s50 = None   # your code here

# %%
check('mass flow on 50 cells', ans(lambda: s50['mdot']), 0.71034, tol=5e-3)

# %% [markdown]
# ## Task 5 · Grid study, observed order, and an error bar
#
# Run 100, 200 and 400 cells (refinement ratio $r = 2$). Call the mass flows $f_3, f_2, f_1$ (coarse to fine). Then, following Roache and Celik et al. (2008):
#
# $$p = \frac{\ln\left[(f_3 - f_2)/(f_2 - f_1)\right]}{\ln r},\qquad f_\text{ext} = f_1 + \frac{f_1 - f_2}{r^p - 1},\qquad \text{GCI}_\text{fine} = \frac{1.25\,|(f_2 - f_1)/f_1|}{r^p - 1}.$$
#
# $p$ is the **observed order** (a first-order scheme should give about 1; a shock drags it down); $f_\text{ext}$ is the Richardson extrapolation to zero cell size; the GCI is the error bar you would quote on the fine-mesh answer. Also record the peak Mach number on 100 cells.
#
# <details><summary>Hint</summary>
#
# The 400-cell run takes about 10,000 iterations, a few seconds. If your numbers differ in the fourth decimal, check your stopping rule before anything else.
# </details>

# %%
f3 = f2 = f1 = None   # mass flows on 100, 200, 400 cells
p_obs = f_ext = gci = None
peak100 = None

# %%
check('mass flow, 100 cells', f3, 0.70003, tol=5e-3)
check('mass flow, 200 cells', f2, 0.69257, tol=5e-3)
check('mass flow, 400 cells', f1, 0.68870, tol=5e-3)
check('observed order p', p_obs, 0.947, tol=0.03)
check('Richardson extrapolation', f_ext, 0.6845, tol=5e-3)
check('GCI on the fine mesh, %', gci, 0.757, tol=0.05)
check('peak Mach on 100 cells', peak100, 1.555, tol=5e-3)

# %% [markdown]
# ## Task 6 · Open: break it, then sharpen it
#
# 1. Run 100 cells at CFL 1.0 and 1.3. Exactly how does the solver die: how many iterations, which cell first, what quantity goes negative? Plot the last state before it dies. Why is the limit 1 for this explicit scheme?
# 2. Switch on second order (`order=2`, CFL 0.5, 100 cells): MUSCL reconstruction with the van Albada limiter (supplied above) and a two-stage time step, already wired into `rhs` and `solve` above if you followed the hints, or add them now. Compare the shock with first order on 100 and 400 cells. What did it cost per iteration, and in iterations?

# %%
# your code and your notes here

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/05-nozzle-cfd-solution.ipynb (try for ten honest minutes first).')
