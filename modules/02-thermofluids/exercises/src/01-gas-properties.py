# %% [markdown]
# # 01 · Gas properties: NASA polynomials, then Cantera
#
# **Level:** Intermediate · **Time:** about 60 minutes · **Lesson:** [t3 Ideal gas & gas properties](../index.html#t3) and [t1 First law & thermodynamic properties](../index.html#t1)
#
# Why this matters in an engine: a performance code that treats air as having one fixed $c_p$ gets the fuel flow wrong by about 11% and the turbine exit temperature wrong by about 90 K. Every serious engine model uses temperature-dependent properties, and the most common source is the set of NASA polynomials you are about to type in and use.
#
# You will build, in about 40 lines of Python, the same property routine the page uses, and check it against the same numbers.

# %%
import sys, math
for p in ("src", "../src", "exercises/src"):
    sys.path.insert(0, p)
import numpy as np
import matplotlib.pyplot as plt
from _style import style, check, COLD, HOT, METAL, ramp
style()

# %% [markdown]
# ## Task 1 · Type in the polynomials
#
# NASA's seven-coefficient fits give $c_p/R$ for each gas as a polynomial in temperature, with one set of coefficients below 1,000 K and another above:
#
# $$\frac{c_p}{R} = a_1 + a_2 T + a_3 T^2 + a_4 T^3 + a_5 T^4$$
#
# Here are the first five coefficients for nitrogen, oxygen and argon (GRI-Mech 3.0, the same numbers as `TF.nasa` on the page). Argon is the easy one: a single atom can only fly, so its $c_p/R$ is exactly 5/2 at every temperature.
#
# **Goal:** write `cp_R(species, T)` that picks the right range and evaluates the polynomial.

# %%
# [molar mass g/mol, T_mid K, low-range a1..a5, high-range a1..a5]
SP = {
    "N2": [28.0134, 1000, [3.298677, 1.4082404e-3, -3.963222e-6, 5.641515e-9, -2.444854e-12],
                          [2.92664, 1.4879768e-3, -5.68476e-7, 1.0097038e-10, -6.753351e-15]],
    "O2": [31.9988, 1000, [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12],
                          [3.28253784, 1.48308754e-3, -7.57966669e-7, 2.09470555e-10, -2.16717794e-14]],
    "AR": [39.948, 1000, [2.5, 0, 0, 0, 0], [2.5, 0, 0, 0, 0]],
}
R_U = 8.314462618  # J/(mol K)


def cp_R(species, T):
    """Dimensionless cp/R of one species at temperature T (K)."""
    # your code here
    return None


# %%
check("N2 cp/R at 300 K", cp_R("N2", 300), 3.4970, rel=1e-3)
check("O2 cp/R at 1700 K", cp_R("O2", 1700), 4.4614, rel=1e-3)

# %% [markdown]
# <details><summary>Hint</summary>
#
# `a = SP[species][2] if T < SP[species][1] else SP[species][3]`, then Horner's rule: `a[0] + T*(a[1] + T*(a[2] + T*(a[3] + T*a[4])))`.
# </details>

# %% [markdown]
# ## Task 2 · Mix them into air, and plot $c_p$ and $\gamma$
#
# Dry air by mole: 78.08% N₂, 20.95% O₂, 0.97% argon. (Many books round this to 79/21 and drop the argon. Try that afterwards: it moves $c_p$ by about 0.7%, which is more than the polynomial's own error.)
#
# A mixture's molar heat capacity is the mole-weighted sum. To turn it into "per kilogram", divide by the mixture's molar mass:
#
# $$c_{p} = \frac{R_u}{W}\sum_i X_i \left(\frac{c_p}{R}\right)_i, \qquad W = \sum_i X_i W_i, \qquad \gamma = \frac{c_p}{c_p - R}$$
#
# **Goal:** write `air_cp(T)` returning $c_p$ in J/(kg K), and `air_gamma(T)`. Then plot both from 200 K to 2,200 K, the air line coloured by temperature.

# %%
X_AIR = {"N2": 0.7808, "O2": 0.2095, "AR": 0.0097}


def molar_mass(X):
    """Mixture molar mass in g/mol."""
    # your code here
    return None


def air_cp(T, X=X_AIR):
    """cp of the mixture X at T, in J/(kg K)."""
    # your code here
    return None


def air_gamma(T, X=X_AIR):
    # your code here
    return None


# %%
for T, want in [(300, 1003.3), (1000, 1142.5), (1700, 1228.5)]:
    check(f"air cp at {T} K", air_cp(T), want, rel=2e-3)
for T, want in [(300, 1.4008), (1000, 1.3356), (1700, 1.3049)]:
    check(f"air gamma at {T} K", air_gamma(T), want, rel=5e-4)

# %% [markdown]
# <details><summary>Hint</summary>
#
# `W = sum(X[k] * SP[k][0] for k in X)` gives about 28.96 g/mol, so $R = 8314.46/28.96 = 287.06$ J/(kg K). Remember the factor 1000 between g/mol and kg/mol.
# </details>

# %%
# plot (runs once your functions work)
T = np.linspace(200, 2200, 201)
try:
    cps = np.array([air_cp(t) for t in T], dtype=float)
    fig, ax = plt.subplots()
    for i in range(len(T) - 1):
        ax.plot(T[i:i + 2], cps[i:i + 2], color=ramp(T[i]), lw=4)
    ax.axhline(1005, color=METAL, ls="--")
    ax.text(2150, 1012, "the school value", ha="right", color=METAL)
    ax.set_xlabel("temperature (K)"); ax.set_ylabel("cp (J/kg K)"); ax.set_title("Hot air is harder to heat")
    plt.show()
except (TypeError, ValueError):
    print("Fill in air_cp first.")

# %% [markdown]
# ## Task 3 · Enthalpy: how much heat to get from 15 °C to 1,700 K?
#
# Enthalpy is the integral of $c_p$: $\Delta h = \int_{T_1}^{T_2} c_p\,dT$. Write the integral yourself with the trapezium rule (no SciPy: four lines).
#
# **Goal:** `dh(T1, T2)` in J/kg. Compare with the constant-$c_p$ answer $1005\,(T_2 - T_1)$.

# %%
def dh(T1, T2, n=2000):
    """Enthalpy rise of air from T1 to T2 (J/kg), by the trapezium rule."""
    # your code here
    return None


# %%
check("enthalpy rise 288.15 K to 1700 K (kJ/kg)", (dh(288.15, 1700) or float("nan")) / 1000, 1591.2, rel=1e-3)
check("same with constant cp = 1005 (kJ/kg)", 1005 * (1700 - 288.15) / 1000, 1418.9, rel=1e-3)

# %% [markdown]
# <details><summary>Hint</summary>
#
# `t = np.linspace(T1, T2, n + 1); y = np.array([air_cp(x) for x in t]); return float(np.sum(0.5 * (y[1:] + y[:-1]) * np.diff(t)))`
# </details>

# %% [markdown]
# ## Task 4 · The compressor, with real air
#
# For an ideal (isentropic) compression the entropy does not change. With temperature-dependent $c_p$ the entropy of the gas is
#
# $$s(T, p) = s^0(T) - R \ln\frac{p}{p_\text{ref}}, \qquad s^0(T) = \int_{T_\text{ref}}^{T} \frac{c_p}{T}\,dT$$
#
# so an isentropic compression from $T_1$ through a pressure ratio $\pi$ ends where $s^0(T_2) - s^0(T_1) = R \ln \pi$.
#
# **Goal:** write `s0(T)` and your own bisection (about 12 lines, no SciPy), then find $T_2$ for $T_1 = 288.15$ K, $\pi = 40$. With $\gamma = 1.4$ the answer is 826.7 K. The check only asks that your variable-property answer is **lower**, by between 20 and 50 K. Before you run it: which way do you expect it to move, and why?

# %%
R_AIR = None  # J/(kg K): compute it from R_U and molar_mass(X_AIR)


def s0(T, Tref=200.0, n=2000):
    # your code here
    return None


def bisect(f, a, b, n=60):
    # your code here
    return None


T2_var = None  # your code here
T2_const = 288.15 * 40 ** (0.4 / 1.4)
print("gamma = 1.4 answer:", round(T2_const, 1), "K")

# %%
try:
    check("variable-property T2 is 20 to 50 K below 826.7 K (gap)", T2_const - T2_var, 35, tol=15, want_text="between 20 and 50 K")
except TypeError:
    print("Not yet: compute T2_var.")

# %% [markdown]
# <details><summary>Hint</summary>
#
# Solve `f(T) = s0(T) - s0(288.15) - R_AIR * log(40) = 0` between 300 K and 1500 K. Halve the bracket, keep the half where `f` changes sign.
# </details>

# %% [markdown]
# ## Task 5 · Optional: the same with Cantera, then burn something
#
# [Cantera](https://cantera.org) is the open-source tool combustion engineers use for exactly this. Install it with `pip install cantera`. The cell below carries on politely if it is not installed.
#
# **Goal:** load `gri30.yaml`, set the same air at 1,700 K and one atmosphere, and compare `cp_mass` with your `air_cp(1700)`. Then set the composition of lean kerosene products (equivalence ratio 0.4: about 76.0% N₂, 12.2% O₂, 5.5% CO₂, 5.3% H₂O, 0.9% Ar by mole) at 1,873 K and read their $c_p$. The page says about 1,310 J/(kg K).

# %%
try:
    import cantera as ct
    gas = ct.Solution("gri30.yaml")
    # your code here: gas.TPX = 1700, ct.one_atm, "N2:0.7808, O2:0.2095, AR:0.0097"; print(gas.cp_mass)
except ImportError:
    print("Cantera is not installed here. That is fine: everything above works without it.")

# %% [markdown]
# ## Task 6 · Now change something and explain what you see
#
# Pick one and write three sentences:
#
# * Drop the argon and use 79% N₂, 21% O₂. How far does $c_p$ move, and is that bigger or smaller than the difference between the polynomial and the school value at 300 K?
# * Plot $c_p$ of CO₂ and H₂O (look up their coefficients in `gri30.yaml`, or in `TF.nasa` on the page). Why do three-atom molecules climb faster?
# * Repeat task 4 for a pressure ratio of 60. Does the gap between the constant-$\gamma$ and variable-property answers grow or shrink, and why?
#
# When you have tried for ten honest minutes, the worked solution is in [solutions/01-gas-properties-solution.ipynb](solutions/01-gas-properties-solution.ipynb).
