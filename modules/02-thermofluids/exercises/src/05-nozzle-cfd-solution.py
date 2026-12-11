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
    return 1 + 2.2 * (x - 1.5) ** 2

As, p0r = shock_in_nozzle(area(3.0), PB)
def exact_mach(x):
    a = area(x)
    if x <= 1.5:
        return M_from_A(a, False)
    if a < As:
        return M_from_A(a, True)
    return M_from_A(a * p0r, False)

mdot_exact = math.sqrt(g) * (2 / (g + 1)) ** ((g + 1) / (2 * (g - 1)))
x_shock = 1.5 + math.sqrt((As - 1) / 2.2)
print(f'shock at x = {x_shock:.3f} where A/At = {As:.3f}; total pressure kept {p0r:.4f}')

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
    return np.stack([W[..., 0], W[..., 0] * W[..., 1], W[..., 2] / (g - 1) + 0.5 * W[..., 0] * W[..., 1] ** 2], axis=-1)

def prim(U):
    u = U[..., 1] / U[..., 0]
    return np.stack([U[..., 0], u, (g - 1) * (U[..., 2] - 0.5 * U[..., 0] * u * u)], axis=-1)

def flux(W):
    E = W[..., 2] / (g - 1) + 0.5 * W[..., 0] * W[..., 1] ** 2
    return np.stack([W[..., 0] * W[..., 1], W[..., 0] * W[..., 1] ** 2 + W[..., 2], W[..., 1] * (E + W[..., 2])], axis=-1)

def wave_speed(W):
    return np.abs(W[..., 1]) + np.sqrt(g * W[..., 2] / W[..., 0])

def rusanov(Wl, Wr):
    s = np.maximum(wave_speed(Wl), wave_speed(Wr))[..., None]
    return 0.5 * (flux(Wl) + flux(Wr)) - 0.5 * s * (cons(Wr) - cons(Wl))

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
    N = len(W)
    gin, gout = boundary(W, pb)
    G = np.vstack([gin, W, gout])
    l, r = G[:-1].copy(), G[1:].copy()
    if order == 2:  # task 6: MUSCL reconstruction with the van Albada limiter, on interior faces
        l[1:N] = G[1:N] + 0.5 * van_albada(G[1:N] - G[0:N - 1], G[2:N + 1] - G[1:N])
        r[1:N] = G[2:N + 1] - 0.5 * van_albada(G[2:N + 1] - G[1:N], G[3:N + 2] - G[2:N + 1])
    F = rusanov(l, r) * Af[:, None]
    R = -(F[1:] - F[:-1]) / dx
    R[:, 1] += W[:, 2] * (Af[1:] - Af[:-1]) / dx
    return R, F[:, 0]

def solve(N=100, L=3.0, pb=PB, cfl=0.8, order=1, tol=1e-8, maxit=60000):
    dx = L / N
    xc = (np.arange(N) + 0.5) * dx
    Af, Ac = area(np.arange(N + 1) * dx), area(xc)
    p = 1 - (1 - pb) * xc / L
    W = np.stack([p ** (1 / g), np.full(N, 0.1), p], axis=1)
    r0, hist, alive, mdot = None, [], True, None
    for _ in range(maxit):
        R, mdot = rhs(W, Af, dx, pb, order)
        dt = cfl * dx / wave_speed(W)
        U = cons(W)
        Wn = prim(U + dt[:, None] * R / Ac[:, None])
        if order == 2 and np.all(Wn[:, 0] > 0) and np.all(Wn[:, 2] > 0):   # second stage (Heun)
            R1, _ = rhs(Wn, Af, dx, pb, order)
            Wn = prim(0.5 * U + 0.5 * (cons(Wn) + dt[:, None] * R1 / Ac[:, None]))
        rn = math.sqrt(np.mean((R[:, 0] / Ac) ** 2))
        r0 = rn if r0 is None else r0
        hist.append(rn / r0)
        if not (np.all(Wn[:, 0] > 0) and np.all(Wn[:, 2] > 0) and np.all(np.isfinite(Wn))):
            alive = False
            break
        W = Wn
        if hist[-1] < tol:
            break
    M = W[:, 1] / np.sqrt(g * W[:, 2] / W[:, 0])
    return dict(xc=xc, M=M, p=W[:, 2], hist=np.array(hist), mdot=mdot[0], alive=alive, iters=len(hist))

# %% [markdown]
# ## Task 4 · Run it on 50 cells
#
# Run `solve(50)`. Plot the computed Mach number as steps over the exact solution, and the residual history on a log axis. How many iterations did it take? Where is the shock, and how many cells is it smeared over?

# %%
t0 = time.time()
s50 = solve(50)
print(f"50 cells: {s50['iters']} iterations in {time.time() - t0:.2f} s; peak Mach {s50['M'].max():.3f}; mass flow {s50['mdot']:.5f}")
fig, (a1, a2) = plt.subplots(2, 1, figsize=(9, 7))
a1.plot(xs_fine, M_exact, color=METAL, lw=1.5, label='exact')
a1.step(s50['xc'], s50['M'], where='mid', color=ACCENT, lw=2.5, label='50 cells')
a1.set_xlabel('x'); a1.set_ylabel('Mach number'); a1.legend(frameon=False)
a2.semilogy(s50['hist'], color='k', lw=2); a2.set_xlabel('iteration'); a2.set_ylabel('residual, of first')
fig.tight_layout()

# %%
check('mass flow on 50 cells', ans(lambda: s50['mdot']), 0.71034, tol=5e-3)

# %% [markdown]
# **What it means.** On 50 cells the solver converges happily, to eight orders of magnitude, on a flow that peaks around Mach 1.27 and has no shock at all; the exact answer reaches Mach 2.07 and has a strong one. The mass flow is 4% high. Nothing in the residual plot warns you: a converged answer is not a correct answer. Converged means the computer has finished solving *its* equations; whether they are close to *nature's* is the question of the next task.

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
runs = {}
for N in (100, 200, 400):
    t0 = time.time(); runs[N] = solve(N)
    print(f"{N} cells: {runs[N]['iters']} iterations, {time.time() - t0:.1f} s, mass flow {runs[N]['mdot']:.5f}, peak Mach {runs[N]['M'].max():.3f}")
f3, f2, f1 = runs[100]['mdot'], runs[200]['mdot'], runs[400]['mdot']
r = 2
p_obs = math.log((f3 - f2) / (f2 - f1)) / math.log(r)
f_ext = f1 + (f1 - f2) / (r ** p_obs - 1)
gci = 1.25 * abs((f2 - f1) / f1) / (r ** p_obs - 1) * 100
peak100 = runs[100]['M'].max()
print(f'observed order {p_obs:.3f}; extrapolated {f_ext:.5f} (exact {mdot_exact:.5f}); GCI {gci:.2f}%')

fig, (a1, a2) = plt.subplots(1, 2, figsize=(12, 4.5))
a1.plot(xs_fine, M_exact, color=METAL, lw=1.5, label='exact')
for N, c in ((100, COLD), (200, '#2456c8'), (400, ACCENT)):
    a1.step(runs[N]['xc'], runs[N]['M'], where='mid', color=c, lw=2, label=f'{N} cells')
a1.set_xlabel('x'); a1.set_ylabel('Mach number'); a1.legend(frameon=False, fontsize=12)
h = np.array([4, 2, 1]) ** p_obs
a2.plot(h, [f3, f2, f1], 'o--', color='k'); a2.plot(0, f_ext, 'o', color=ACCENT, ms=9)
a2.axhline(mdot_exact, color=METAL, lw=1); a2.text(2.2, mdot_exact + 0.0004, 'exact', color=METAL)
a2.errorbar(1, f1, yerr=gci / 100 * f1, color=ACCENT, capsize=6, lw=2)
a2.set_xlabel('(cell size)^p, finest = 1'); a2.set_ylabel('mass flow')
fig.tight_layout()

# %%
check('mass flow, 100 cells', f3, 0.70003, tol=5e-3)
check('mass flow, 200 cells', f2, 0.69257, tol=5e-3)
check('mass flow, 400 cells', f1, 0.68870, tol=5e-3)
check('observed order p', p_obs, 0.947, tol=0.03)
check('Richardson extrapolation', f_ext, 0.6845, tol=5e-3)
check('GCI on the fine mesh, %', gci, 0.757, tol=0.05)
check('peak Mach on 100 cells', peak100, 1.555, tol=5e-3)

# %% [markdown]
# **What it means.** The fine-mesh answer is $0.6887 \pm 0.76\%$, and the exact answer, 0.6847, sits just inside the bar: the GCI did its job. The extrapolation lands within 0.03% of exact, from three answers that were 0.6% to 2.2% wrong. The observed order, 0.95, is honest about the scheme being first order. But note what the error bar is on: a *mass flow*, which is set at the throat, far from the shock. Do the same study on the shock position or the peak Mach number and the order collapses towards 0.5 and the bar grows, because a smeared shock converges slowly. Always ask what quantity an error bar is for.

# %% [markdown]
# ## Task 6 · Open: break it, then sharpen it
#
# 1. Run 100 cells at CFL 1.0 and 1.3. Exactly how does the solver die: how many iterations, which cell first, what quantity goes negative? Plot the last state before it dies. Why is the limit 1 for this explicit scheme?
# 2. Switch on second order (`order=2`, CFL 0.5, 100 cells): MUSCL reconstruction with the van Albada limiter (supplied above) and a two-stage time step, already wired into `rhs` and `solve` above if you followed the hints, or add them now. Compare the shock with first order on 100 and 400 cells. What did it cost per iteration, and in iterations?

# %%
for c in (1.0, 1.3):
    s = solve(100, cfl=c)
    print(f"CFL {c}: alive {s['alive']}, died after {s['iters']} iterations; last residual {s['hist'][-1]:.2e}")
t0 = time.time(); s2 = solve(100, order=2, cfl=0.5)
print(f"second order, 100 cells, CFL 0.5: {s2['iters']} iterations, {time.time() - t0:.1f} s, mass flow {s2['mdot']:.5f}, peak Mach {s2['M'].max():.3f}")
fig, ax = plt.subplots(figsize=(9, 4.5))
ax.plot(xs_fine, M_exact, color=METAL, lw=1.5, label='exact')
ax.step(runs[100]['xc'], runs[100]['M'], where='mid', color=COLD, lw=2, label='1st order, 100 cells')
ax.step(runs[400]['xc'], runs[400]['M'], where='mid', color='#2456c8', lw=1.5, label='1st order, 400 cells')
ax.step(s2['xc'], s2['M'], where='mid', color=ACCENT, lw=2.5, label='2nd order, 100 cells')
ax.set_xlim(1.4, 3); ax.set_xlabel('x'); ax.set_ylabel('Mach number'); ax.legend(frameon=False, fontsize=12)
fig.tight_layout()

# %% [markdown]
# **What it means.** At CFL 1.0 the solver limps for 260 iterations and then the cell at $x \approx 2.0$, where the shock is trying to form and $|u| + a$ changes fastest, overshoots to negative pressure. At CFL 1.3 it dies after 16 iterations, in the converging inlet ($x \approx 0.4$), long before any shock exists: the instability does not need one. The limit is the Courant-Friedrichs-Lewy condition: in one step a wave must not cross more than one cell, or the update uses information from the wrong place and errors grow instead of shrinking. Second order with 100 cells gives a sharper shock and a higher peak Mach (1.93) than first order with 400 cells (1.90), for about twice the work per iteration and half the CFL: on a 3D mesh, where 4 times the cells per direction is 64 times the cells, that trade is why every production code is at least second order. The limiter is what keeps it from ringing at the shock; take it out (`van_albada` returning `b`) and watch.

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/05-nozzle-cfd-solution.ipynb (try for ten honest minutes first).')

# %%
assert all(RESULTS), 'a check failed'
