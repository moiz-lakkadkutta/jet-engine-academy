# %% [markdown]
# # 01 · Gas properties: worked solution
#
# **Level:** Intermediate · **Lesson:** [t3](../../index.html#t3), [t1](../../index.html#t1) · Back to the [task notebook](../01-gas-properties.ipynb)
#
# Each task is repeated briefly, then solved, then explained in a few sentences.

# %%
import sys, math, os
for p in ("src", "../src", "../../src", "exercises/src"):
    sys.path.insert(0, p)
import numpy as np
import matplotlib
if os.environ.get("MPLBACKEND", "").lower() == "agg":
    matplotlib.use("Agg")
import matplotlib.pyplot as plt
from _style import style, check, summary, COLD, HOT, METAL, ramp
style()

# %% [markdown]
# ## Task 1 · The polynomials

# %%
SP = {
    "N2": [28.0134, 1000, [3.298677, 1.4082404e-3, -3.963222e-6, 5.641515e-9, -2.444854e-12],
                          [2.92664, 1.4879768e-3, -5.68476e-7, 1.0097038e-10, -6.753351e-15]],
    "O2": [31.9988, 1000, [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12],
                          [3.28253784, 1.48308754e-3, -7.57966669e-7, 2.09470555e-10, -2.16717794e-14]],
    "AR": [39.948, 1000, [2.5, 0, 0, 0, 0], [2.5, 0, 0, 0, 0]],
    # extra species for task 6 (GRI-Mech 3.0)
    "CO2": [44.0095, 1000, [2.35677352, 8.98459677e-3, -7.12356269e-6, 2.45919022e-9, -1.43699548e-13],
                           [3.85746029, 4.41437026e-3, -2.21481404e-6, 5.23490188e-10, -4.72084164e-14]],
    "H2O": [18.01528, 1000, [4.19864056, -2.0364341e-3, 6.52040211e-6, -5.48797062e-9, 1.77197817e-12],
                            [3.03399249, 2.17691804e-3, -1.64072518e-7, -9.7041987e-11, 1.68200992e-14]],
}
R_U = 8.314462618


def cp_R(species, T):
    W, Tmid, lo, hi = SP[species]
    a = lo if T < Tmid else hi
    return a[0] + T * (a[1] + T * (a[2] + T * (a[3] + T * a[4])))


check("N2 cp/R at 300 K", cp_R("N2", 300), 3.4970, rel=1e-3)
check("O2 cp/R at 1700 K", cp_R("O2", 1700), 4.4614, rel=1e-3)

# %% [markdown]
# Nitrogen at room temperature has $c_p/R \approx 3.50 = 7/2$: three ways to fly plus two ways to tumble, each worth $\tfrac12$, plus 1 for the $pv$ toll. Oxygen at 1,700 K has climbed to 4.46: its bond has started to ring.

# %% [markdown]
# ## Task 2 · Air

# %%
X_AIR = {"N2": 0.7808, "O2": 0.2095, "AR": 0.0097}


def molar_mass(X):
    return sum(X[k] * SP[k][0] for k in X)


def air_cp(T, X=X_AIR):
    return R_U / (molar_mass(X) / 1000) * sum(X[k] * cp_R(k, T) for k in X)


def air_gamma(T, X=X_AIR):
    cp = air_cp(T, X)
    return cp / (cp - R_U / (molar_mass(X) / 1000))


for T, want in [(300, 1003.3), (1000, 1142.5), (1700, 1228.5)]:
    check(f"air cp at {T} K", air_cp(T), want, rel=2e-3)
for T, want in [(300, 1.4008), (1000, 1.3356), (1700, 1.3049)]:
    check(f"air gamma at {T} K", air_gamma(T), want, rel=5e-4)

T = np.linspace(200, 2200, 201)
cps = np.array([air_cp(t) for t in T])
gs = np.array([air_gamma(t) for t in T])
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.2))
for i in range(len(T) - 1):
    ax1.plot(T[i:i + 2], cps[i:i + 2], color=ramp(T[i]), lw=4)
    ax2.plot(T[i:i + 2], gs[i:i + 2], color=ramp(T[i]), lw=4)
ax1.axhline(1005, color=METAL, ls="--"); ax1.text(2150, 1015, "school value", ha="right", color=METAL)
ax2.axhline(1.4, color=METAL, ls="--")
ax1.set_xlabel("temperature (K)"); ax1.set_ylabel("cp (J/kg K)")
ax2.set_xlabel("temperature (K)"); ax2.set_ylabel("γ")
fig.suptitle("Air gets harder to heat, and less springy, as it warms")
fig.tight_layout(); plt.show()

# %% [markdown]
# The curve is almost flat up to 400 K, which is why the school value works for weather and wings. By turbine temperature it is 22% higher, and $\gamma$ has dropped from 1.40 to 1.30.

# %% [markdown]
# ## Task 3 · Enthalpy

# %%
def trap(y, x):
    y, x = np.asarray(y, float), np.asarray(x, float)
    return float(np.sum(0.5 * (y[1:] + y[:-1]) * np.diff(x)))


def dh(T1, T2, n=2000):
    t = np.linspace(T1, T2, n + 1)
    return trap([air_cp(x) for x in t], t)


H = dh(288.15, 1700) / 1000
check("enthalpy rise 288.15 K to 1700 K (kJ/kg)", H, 1591.2, rel=1e-3)
check("same with constant cp = 1005 (kJ/kg)", 1005 * (1700 - 288.15) / 1000, 1418.9, rel=1e-3)
print(f"mean cp = {H * 1000 / (1700 - 288.15):.0f} J/(kg K); the constant value is {100 * (1 - 1418.9 / H):.1f}% low")

# %% [markdown]
# A combustor sized with the school value would be designed to burn 10.8% too little fuel to reach 1,700 K. That is the "fuel you would miss" of the lesson.

# %% [markdown]
# ## Task 4 · The compressor with real air

# %%
R_AIR = R_U / (molar_mass(X_AIR) / 1000)


def s0(T, Tref=200.0, n=2000):
    t = np.linspace(Tref, T, n + 1)
    return trap([air_cp(x) / x for x in t], t)


def bisect(f, a, b, n=60):
    fa = f(a)
    for _ in range(n):
        m = 0.5 * (a + b)
        fm = f(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)


T1, PR = 288.15, 40
target = s0(T1) + R_AIR * math.log(PR)
T2_var = bisect(lambda T: s0(T) - target, 300, 1500)
T2_const = T1 * PR ** (0.4 / 1.4)
print(f"gamma = 1.4: {T2_const:.1f} K;  variable properties: {T2_var:.1f} K;  gap {T2_const - T2_var:.1f} K")
check("variable-property T2 is 20 to 50 K below 826.7 K (gap)", T2_const - T2_var, 35, tol=15, want_text="between 20 and 50 K")

# %% [markdown]
# The real air ends about 25 K cooler (801.6 K). The second law fixes the entropy budget, $R\ln 40$, and as the air warms its $c_p$ rises, so each kelvin costs more entropy, $c_p\,dT/T$. The same budget therefore buys fewer kelvin. The work, $\Delta h$, changes much less than the temperature, because the higher $c_p$ multiplies the smaller rise.

# %% [markdown]
# ## Task 5 · Cantera (optional)

# %%
try:
    import cantera as ct
    gas = ct.Solution("gri30.yaml")
    gas.TPX = 1700, ct.one_atm, "N2:0.7808, O2:0.2095, AR:0.0097"
    print(f"Cantera air cp at 1700 K: {gas.cp_mass:.1f} J/(kg K); ours: {air_cp(1700):.1f}")
    check("Cantera agrees with our polynomial", gas.cp_mass, air_cp(1700), rel=1e-4)
    gas.TPX = 1873, ct.one_atm, "N2:0.7602, O2:0.1224, CO2:0.0552, H2O:0.0529, AR:0.0094"
    print(f"lean kerosene products at 1873 K: cp = {gas.cp_mass:.0f} J/(kg K), gamma = {gas.cp_mass / gas.cv_mass:.3f}")
    check("products cp at 1873 K", gas.cp_mass, 1310, rel=5e-3)
    # and a real flame: methane, lean, burnt to equilibrium at constant pressure
    gas.set_equivalence_ratio(0.4, "CH4", "O2:0.2095, N2:0.7808, AR:0.0097")
    gas.TP = 800, 40 * ct.one_atm
    gas.equilibrate("HP")
    print(f"methane at phi 0.4, from 800 K and 40 atm: flame at {gas.T:.0f} K, cp {gas.cp_mass:.0f} J/(kg K)")
except ImportError:
    print("Cantera is not installed here. That is fine: everything above works without it.")

# %% [markdown]
# Cantera reads the same GRI-Mech 3.0 coefficients, so it agrees with our 40 lines to five figures. Burnt gas is harder still to heat (about 1,310 J/(kg K) at turbine-entry temperature) because CO₂ and H₂O are three-atom molecules with more ways to bend and stretch.

# %% [markdown]
# ## Task 6 · What the open questions show

# %%
X_2 = {"N2": 0.79, "O2": 0.21}
print(f"79/21 air: cp(300 K) = {air_cp(300, X_2):.1f} vs {air_cp(300):.1f} J/(kg K), a {100 * (air_cp(300, X_2) / air_cp(300) - 1):.2f}% shift")
fig, ax = plt.subplots()
for sp, col, ls in (("N2", METAL, "-"), ("O2", METAL, "--"), ("CO2", HOT, "-"), ("H2O", HOT, "--")):
    ax.plot(T, [cp_R(sp, t) for t in T], color=col, ls=ls, label=sp)
ax.set_xlabel("temperature (K)"); ax.set_ylabel("cp / R"); ax.legend(); ax.set_title("Three-atom molecules have more ways to ring")
plt.show()
for PR in (40, 60):
    tgt = s0(T1) + R_AIR * math.log(PR)
    tv = bisect(lambda T: s0(T) - tgt, 300, 1800)
    print(f"PR {PR}: gamma 1.4 gives {T1 * PR ** (0.4 / 1.4):.1f} K, real air {tv:.1f} K, gap {T1 * PR ** (0.4 / 1.4) - tv:.1f} K")
summary()

# %% [markdown]
# Dropping the argon moves $c_p$ by about 0.7%, which is bigger than the polynomial's own error: details matter at this level. CO₂ and H₂O climb fastest because their bending and stretching modes switch on at lower temperatures. And the gap in task 4 grows with pressure ratio, because the hotter the air ends up, the further its $c_p$ has climbed above 1,005. That is one reason modern 50:1 engines cannot be designed with the textbook $\gamma$.
