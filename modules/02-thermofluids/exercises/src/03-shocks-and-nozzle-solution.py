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
    m2 = M1 * M1
    p = 1 + 2 * g / (g + 1) * (m2 - 1)
    rho = (g + 1) * m2 / ((g - 1) * m2 + 2)
    M2 = math.sqrt((1 + 0.5 * (g - 1) * m2) / (g * m2 - 0.5 * (g - 1)))
    p0 = rho ** (g / (g - 1)) * (1 / p) ** (1 / (g - 1))
    return {'M2': M2, 'p': p, 'rho': rho, 'T': p / rho, 'p0': p0}

M1s = np.linspace(1, 3, 200)
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(M1s, [normal_shock(m)['p0'] for m in M1s], color=HOT, lw=2.5)
ax.axvline(2, color=METAL, ls='--', lw=1)
ax.set_xlabel('Mach number ahead of the shock'); ax.set_ylabel('total pressure kept')
ax.text(2.05, 0.75, 'Mach 2: 72% kept', color=HOT)
fig.tight_layout()

# %%
s = ans(lambda: normal_shock(2.0)) or {}
check('Mach behind a Mach 2 shock', s.get('M2'), 0.5774)
check('static pressure ratio', s.get('p'), 4.5)
check('total pressure ratio', s.get('p0'), 0.7209)

# %% [markdown]
# **What it means.** At Mach 2 the air arrives at 4.5 times the pressure, which sounds like a gift, but it has lost 28% of its total pressure, which is the pressure it could have recovered by slowing down gently. That lost 28% is entropy, and no later component can buy it back. Notice how flat the curve is near Mach 1: a Mach 1.3 shock keeps 98%. That flatness is why transonic fan blades can live with a shock and a Mach 2 inlet cannot.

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
    return math.atan(2 / math.tan(beta) * (M * M * math.sin(beta) ** 2 - 1) / (M * M * (g + math.cos(2 * beta)) + 2))

def theta_max(M, g=1.4):
    lo, hi = math.asin(1 / M), math.pi / 2
    for _ in range(80):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        if theta_of_beta(M, a, g) < theta_of_beta(M, b, g):
            lo = a
        else:
            hi = b
    beta = 0.5 * (lo + hi)
    return theta_of_beta(M, beta, g), beta

def oblique(M1, theta, g=1.4):
    tmax, bmax = theta_max(M1, g)
    if theta > tmax:
        return None                     # detached: no straight shock can do it
    beta = bisect(lambda b: theta_of_beta(M1, b, g) - theta, math.asin(1 / M1) + 1e-9, bmax)
    s = normal_shock(M1 * math.sin(beta), g)
    return {'beta': beta, 'M2': s['M2'] / math.sin(beta - theta), 'p': s['p'], 'p0': s['p0']}

fig, ax = plt.subplots(figsize=(8, 5))
for M, c in ((1.5, COLD), (2.0, 'k'), (3.0, HOT)):
    bs = np.linspace(math.asin(1 / M) + 1e-6, math.pi / 2 - 1e-6, 300)
    ax.plot([theta_of_beta(M, b) / deg for b in bs], bs / deg, color=c, lw=2.5)
    t, b = theta_max(M)
    ax.plot(t / deg, b / deg, 'o', color=c); ax.text(t / deg + 0.6, b / deg, f'M {M}', color=c, va='center')
ax.set_xlabel('wedge angle θ, degrees'); ax.set_ylabel('shock angle β, degrees')
ax.text(34, 24, 'strong branch above each dot,\nweak branch below', color=METAL, ha='right')
fig.tight_layout()

# %%
o = ans(lambda: oblique(2.0, 10 * deg)) or {}
check('shock angle for a 10° wedge at Mach 2, degrees', ans(lambda: o['beta'] / deg), 39.31)
check('Mach behind it', o.get('M2'), 1.641)
check('total pressure kept', o.get('p0'), 0.9846)
check('maximum turning at Mach 2, degrees', ans(lambda: theta_max(2.0)[0] / deg), 22.97)

# %% [markdown]
# **What it means.** Turning the same Mach 2 flow by 10° costs only 1.5% of its total pressure, because the shock is slanted and only the normal component, Mach 1.27, feels it. That is the whole idea of a supersonic inlet: many slanted shocks instead of one square one. Past 22.97° no straight shock can turn the flow; the shock jumps off the nose and stands in front as a curved bow, and behind its centre the loss is back to the full normal-shock value.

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
    Msub, Me = M_from_A(ar, False, g), M_from_A(ar, True, g)
    pb1, pb3 = p_ratio(Msub, g), p_ratio(Me, g)
    pb2 = pb3 * normal_shock(Me, g)['p']
    out = {'pb1': pb1, 'pb2': pb2, 'pb3': pb3, 'As_At': None, 'Mshock': None}
    if pb >= pb1:
        out['regime'] = 'subsonic'
    elif pb > pb2:
        K = (2 / (g + 1)) ** ((g + 1) / (g - 1)) / (pb * ar) ** 2
        MeS = math.sqrt(-1 / (g - 1) + math.sqrt(1 / (g - 1) ** 2 + 2 / (g - 1) * K))
        p0r = pb / p_ratio(MeS, g)
        Ms = bisect(lambda M: normal_shock(M, g)['p0'] - p0r, 1.0, Me)
        out.update(regime='shock inside', As_At=A_Astar(Ms, g), Mshock=Ms, Me=MeS, p0r=p0r)
    elif pb > pb3 * 1.0005:
        out['regime'] = 'overexpanded'
    elif pb >= pb3 * 0.9995:
        out['regime'] = 'design'
    else:
        out['regime'] = 'underexpanded'
    return out

# the picture every textbook draws: pressure along the nozzle for several back pressures
x = np.linspace(0, 1, 300)
area = lambda x: 1 + (2 - 1) * ((x - 0.3) / 0.7) ** 2 if x > 0.3 else 1 + 1.2 * ((0.3 - x) / 0.3) ** 2
fig, ax = plt.subplots(figsize=(9, 5))
for pb, c in ((0.95, COLD), (0.85, '#2456c8'), (0.75, 'k'), (0.6, HOT), (0.3, METAL)):
    st = nozzle(2, pb)
    prof = []
    for xi in x:
        a = area(xi)
        if st['regime'] == 'subsonic':
            Mx = M_from_p(pb); m = M_from_A(a / (2 / A_Astar(Mx)), False); prof.append(p_ratio(m))
        elif xi <= 0.3:
            prof.append(p_ratio(M_from_A(a, False)))
        elif st['regime'] == 'shock inside' and a >= st['As_At']:
            prof.append(st['p0r'] * p_ratio(M_from_A(a * st['p0r'], False)))
        else:
            prof.append(p_ratio(M_from_A(a, True)))
    ax.plot(x, prof, color=c, lw=2.5, label=f'back pressure {pb}')
ax.axvline(0.3, color=METAL, ls=':', lw=1); ax.text(0.31, 0.02, 'throat', color=METAL)
ax.set_xlabel('distance along the nozzle'); ax.set_ylabel('p / p0'); ax.legend(frameon=False, fontsize=12)
fig.tight_layout()

# %%
st = ans(lambda: nozzle(2.0, 0.75)) or {}
check('just choked, pb1/p0', st.get('pb1'), 0.9372)
check('shock at the exit, pb2/p0', st.get('pb2'), 0.5134)
check('design, pb3/p0', st.get('pb3'), 0.0939, tol=1e-3)
check('shock position at pb 0.75, A/At', st.get('As_At'), 1.400, tol=1e-3)
check('Mach just ahead of that shock', st.get('Mshock'), 1.764, tol=1e-3)

# %% [markdown]
# **What it means.** Between 0.937 and 0.513 of supply pressure the nozzle is choked, so the mass flow does not change at all, but the shock walks down the diverging part as you lower the back pressure. At 0.75 it stands where the area is 1.40 times the throat, after a run up to Mach 1.76, and it throws away 17% of the total pressure. Below 0.513 the shock has left the nozzle and lives in the plume as slanted shocks and diamonds, which is where task 5 picks it up. An afterburning nozzle that is not opened in step with the burner lives on exactly this line.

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
    M, r = M0, 1.0
    for t in ramps_deg:
        o = oblique(M, t * deg, g)
        if o is None or o['M2'] <= 1:
            return 0.0
        r *= o['p0']; M = o['M2']
    return r * normal_shock(M, g)['p0']

ts = np.linspace(0, 22, 221)
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(ts, [recovery(2, [t]) if t > 0 else recovery(2, []) for t in ts], color='k', lw=2.5)
ax.set_xlabel('single ramp angle, degrees'); ax.set_ylabel('total pressure recovery')
ax.axhline(recovery(2, []), color=METAL, ls='--', lw=1); ax.text(21.5, 0.73, 'pitot inlet, no ramp', color=METAL, ha='right')
fig.tight_layout()

# %%
check('pitot inlet at Mach 2', ans(lambda: recovery(2, [])), 0.721, tol=2e-3)
check('one ramp of 16.25°', ans(lambda: recovery(2, [16.25])), 0.903, tol=2e-3)
check('two ramps of 10.5° and 11°', ans(lambda: recovery(2, [10.5, 11])), 0.957, tol=2e-3)

# %% [markdown]
# **What it means.** One ramp turns 28% loss into 10%; two ramps into about 4%. The single-ramp curve has a flat optimum: too little turning leaves the closing normal shock strong; too much makes the oblique shock itself strong. Every Mach 2 fighter inlet, from the F-15's variable ramps to Concorde's, is this calculation with moving metal, plus a bleed system to stop the shocks upsetting the boundary layer on the ramps.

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
L_over_D = 1.6    # the bright diamonds repeat every two labelled ticks of 0.8 D
Mj = math.sqrt(1 + (L_over_D / 1.306) ** 2)
NPR = 1 / p_ratio(Mj)
print(f'fully expanded Mach {Mj:.3f}, nozzle pressure ratio {NPR:.2f}')

# %%
check('fully expanded jet Mach number', Mj, 1.58, tol=3e-3)
check('nozzle pressure ratio', NPR, 4.14, tol=3e-3)

# %% [markdown]
# **What it means.** A nozzle pressure ratio of about 4.1 is a fighter engine at full dry power, or a small rocket at sea level. The formula is not exact (real cells shrink downstream as the jet's shear layer eats the core, which you can see as the fading diamonds), but it is good to a few per cent for the first two or three cells. Researchers really do this: the spacing of diamonds in a schlieren photograph or an afterburner's glow is a cheap Mach meter.

# %% [markdown]
# ## Task 6 · Open: find the best two-ramp inlet
#
# Brute-force every pair of ramp angles from 0° to 20° in steps of 0.25° and find the pair with the highest recovery at Mach 2. Plot the recovery as a contour map over the two angles. Then answer in three sentences: is the best pair close to equal angles? Is the optimum sharp or flat, and what does that mean for an inlet that must work at Mach 1.8 and 2.2 too? What would three ramps buy?

# %%
angs = np.arange(0, 20.001, 0.25)
Rmap = np.array([[recovery(2, [a1, a2]) for a2 in angs] for a1 in angs])
i, j = np.unravel_index(np.argmax(Rmap), Rmap.shape)
print(f'best two ramps: {angs[i]:.2f}° then {angs[j]:.2f}°, recovery {Rmap[i, j]:.4f}')
fig, ax = plt.subplots(figsize=(7, 6))
cs = ax.contourf(angs, angs, Rmap, levels=np.linspace(0.70, 0.96, 14), cmap='Blues')
ax.contour(angs, angs, Rmap, levels=[0.9, 0.95], colors='k', linewidths=1)
ax.plot(angs[j], angs[i], 'o', color=HOT, ms=10)
ax.set_xlabel('second ramp, degrees'); ax.set_ylabel('first ramp, degrees')
fig.colorbar(cs, label='recovery'); fig.tight_layout()
best3 = max(((recovery(2, [a, b, c]), a, b, c) for a in np.arange(5, 11, 0.5) for b in np.arange(5, 11, 0.5) for c in np.arange(5, 11, 0.5)))
print(f'three ramps (coarse search): {best3[1]}°, {best3[2]}°, {best3[3]}°, recovery {best3[0]:.4f}')

# %% [markdown]
# **What it means.** The optimum puts the second ramp slightly steeper than the first, close to the classical Oswatitsch result that the best series of shocks has equal *normal Mach numbers*, not equal angles (the second shock sees slower air, so it needs more turn for the same strength). The top is flat: half a degree either way costs a few thousandths, which is good news for an inlet that must work across a Mach range, and is why variable ramps are scheduled with Mach number rather than set to the third decimal. Three ramps buy about two more points (0.977); past that, designers switch to an isentropic spike or ramp that compresses through a continuous fan of weak waves, and fight the boundary layer instead of the shocks.

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/03-shocks-and-nozzle-solution.ipynb (try for ten honest minutes first).')

# %%
assert all(RESULTS), 'a check failed'
