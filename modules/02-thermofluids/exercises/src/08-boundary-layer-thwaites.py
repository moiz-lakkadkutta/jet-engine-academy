# %% [markdown]
# # 08 · Boundary layers by Thwaites: where does the flow give up?
#
# **Level:** Advanced to Graduate · **Time:** about 60 minutes · **Lessons:** [t6 Boundary layers](../index.html#t6), [t11 Airfoils and cascades](../index.html#t11)
#
# Every compressor blade, every diffuser and every intake lip is a race between a slowing outer flow and the thin layer of air next to the wall that has to climb that pressure hill with almost no momentum. When the layer loses, it separates, and the component stalls. In the next hour you will compute the layer's thickness, find exactly where a laminar layer gives up, and show why tripping it turbulent buys so much extra hill.
#
# You need Python 3.9+, `numpy` and `matplotlib`. This is the same model that runs in the lesson's plate widget, so your numbers can be compared with it.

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
NU_AIR = 1.46e-5   # kinematic viscosity of sea-level air, m^2/s (the course's value)

# %% [markdown]
# ## Task 1 · Blasius: how thick is a laminar layer?
#
# On a flat plate with no pressure gradient, Blasius's exact similarity solution gives the thickness where the speed reaches 99% of the outer flow:
#
# $$\delta_{99} \approx \frac{5.0\,x}{\sqrt{Re_x}},\qquad Re_x = \frac{U x}{\nu},\qquad \theta = \frac{0.664\,x}{\sqrt{Re_x}}\ \text{(momentum thickness)}.$$
#
# Write `blasius(x, U, nu)` returning $\delta_{99}$ and $\theta$. How thick is the layer 10 cm from the leading edge of a plate in a 30 m/s breeze? Then plot $\delta_{99}$ along a 1 m plate at 30 m/s, in millimetres, and mark where $Re_x$ passes $5\times10^5$, the usual point where a natural laminar layer turns turbulent.
#
# <details><summary>Hint</summary>
#
# The layer grows like $\sqrt{x}$: four times further along, twice as thick.
# </details>

# %%
def blasius(x, U, nu=NU_AIR):
    # your code here: return (delta99, theta), in metres
    return (None, None)

# %%
check('Blasius thickness at 30 m/s, 0.1 m, in mm', ans(lambda: blasius(0.1, 30)[0] * 1000), 1.10, tol=0.02)

# %% [markdown]
# ## Task 2 · Thwaites' method: a layer that feels the pressure
#
# When the outer speed $U_e(x)$ changes, there is no exact similarity solution. Thwaites (1949) found that the momentum thickness obeys, to good accuracy,
#
# $$\theta^2(x) = \frac{0.45\,\nu}{U_e^6(x)}\int_0^x U_e^5\,dx',\qquad \lambda = \frac{\theta^2}{\nu}\frac{dU_e}{dx}.$$
#
# $\lambda$ is the pressure-gradient parameter: positive when the flow speeds up (favourable), negative when it slows down (adverse). The shape factor and wall shear follow from $\lambda$ through Thwaites' correlations (given in the hint). **Separation**, where the wall shear falls to zero, happens at $\lambda = -0.09$.
#
# Write `thwaites(xs, Ue, nu)` that integrates with the trapezium rule and returns arrays of $\theta$ and $\lambda$ at every station. Check it on a flat plate: compare $\theta$ at 0.1 m and 30 m/s with Blasius.
#
# <details><summary>Hint</summary>
#
# Keep a running integral: `I += 0.5 * (Ue[i]**5 + Ue[i-1]**5) * (xs[i] - xs[i-1])`. For $dU_e/dx$ use central differences (`np.gradient(Ue, xs)` does it). On a flat plate $\int U^5 dx = U^5 x$, so $\theta = \sqrt{0.45}\,x/\sqrt{Re_x} = 0.671\,x/\sqrt{Re_x}$, within 1% of Blasius's 0.664.
# </details>

# %%
def thwaites(xs, Ue, nu=NU_AIR):
    # your code here: return (theta array, lambda array)
    return (None, None)

# %%
xs = np.linspace(0, 0.1, 2001)
th, lam = ans(lambda: thwaites(xs, np.full_like(xs, 30.0))) or (None, None)
check('Thwaites theta on a flat plate, over Blasius', ans(lambda: th[-1] / blasius(0.1, 30)[1]), 0.671 / 0.664, tol=2e-3)

# %% [markdown]
# ## Task 3 · Howarth's slowing stream: where does it separate?
#
# Howarth's classic test case: the outer flow slows down linearly, $U_e = U_0(1 - x/L)$. Use `thwaites` to find the first station where $\lambda \le -0.09$, and report it as $x/L$. Try two or three values of $U_0$ and $L$. Then do it with pencil and paper: put $U_e$ into Thwaites' integral and show that $\lambda$ depends only on $x/L$.
#
# <details><summary>Hint</summary>
#
# Use at least 2,000 stations; separation comes early. With $\xi = x/L$: $\int_0^\xi (1-\xi')^5 d\xi' = [1 - (1-\xi)^6]/6$, which gives $\lambda = -0.075\left[(1-\xi)^{-6} - 1\right]$.
# </details>

# %%
x_sep_over_L = None   # your code here

# %%
check('Howarth separation x/L (accepted between 0.120 and 0.125)', x_sep_over_L, 0.1225, tol=0.0025, rel=False)

# %% [markdown]
# ## Task 4 · Trip it turbulent, and watch it survive
#
# A turbulent layer mixes fast outer air down to the wall, so it can climb much more pressure hill. Model it with the momentum-integral equation and two 1/7-power-law closures:
#
# $$\frac{d\theta}{dx} = \frac{c_f}{2} - (H + 2)\frac{\theta}{U_e}\frac{dU_e}{dx},\qquad H = 1.4,\qquad c_f = 0.0251\,Re_\theta^{-1/4},\qquad Re_\theta = \frac{U_e\theta}{\nu},$$
#
# and Buri's separation criterion: the layer separates when $\dfrac{\theta}{U_e}\dfrac{dU_e}{dx}\,Re_\theta^{1/4} < -0.06$.
#
# Take the lesson's plate: 1 m long, $U_0 = 20$ m/s, $U_e = U_0(1 - kx/L)$. Write `march(L, U0, k, trip)` that runs Thwaites while laminar and, if `trip=True`, switches to the turbulent equation at $x = 0.02L$ (start $\theta$ from the laminar value there), stepping with explicit Euler. Report where each case separates (or `None`):
#
# 1. $k = 0.4$, laminar: where does it separate?
# 2. $k = 0.4$, tripped: does it reach the end?
# 3. $k = 0.6$, tripped: where does it separate now?
#
# <details><summary>Hint</summary>
#
# 400 stations, as the lesson widget uses, is plenty. Do not let the laminar part separate before the trip: at $x = 0.02L$ it cannot have. The turbulent step is `theta += dx * (cf/2 - 3.4 * theta / Ue[i] * dUdx[i])`.
# </details>

# %%
def march(L, U0, k, trip, nu=NU_AIR, n=400):
    # your code here: return x/L of separation, or None if the layer reaches the end attached
    return 'not written'

# %%
check('k 0.4, laminar: separation x/L', ans(lambda: march(1.0, 20, 0.4, False)), 0.31, tol=0.03)
check('k 0.4, tripped: reaches the end (1 = attached)', ans(lambda: march(1.0, 20, 0.4, True) or 1.0), 1.0, tol=1e-9)
check('k 0.6, tripped: separation x/L', ans(lambda: march(1.0, 20, 0.6, True)), 0.757, tol=0.03)

# %% [markdown]
# ## Task 5 · Open: a compressor blade's suction side
#
# A compressor blade's suction surface accelerates the flow to a peak near 20% chord, then decelerates it to the trailing edge. Build a $U_e(x)$ like that (say, a rise of 15% over the first 20% of a 50 mm chord at 200 m/s, then a fall to 0.75 of the peak), and use your `march` (adapt it to take an arbitrary $U_e$ array). Where does a laminar layer separate? Where must you trip it, at the latest, for it to survive? Relate your answer to the de Haller limit in lesson t11 in three sentences.

# %%
# your code and your three sentences here

# %%
print(f'{sum(RESULTS)} of {len(RESULTS)} checks passed.')
print('Worked solution: solutions/08-boundary-layer-thwaites-solution.ipynb (try for ten honest minutes first).')
