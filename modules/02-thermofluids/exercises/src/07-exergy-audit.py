# %% [markdown]
# # 07 · The exergy audit: where does the fuel go?
#
# **Level:** Advanced, with a PhD-level open task · **Time:** about 75 minutes · **Lessons:** [t13 Exergy & loss accounting](../index.html#t13) and [t2 Second law & entropy](../index.html#t2)
#
# Why this matters in an engine: an energy balance says a turbofan wastes almost nothing, because every joule of fuel comes out somewhere. An exergy balance says where the *usefulness* was thrown away, component by component, and it is the only honest way to decide whether the next million should go on a better compressor, a hotter turbine or a bigger fan.
#
# You will rebuild the page's audit from about 60 lines of Python and get the same eight bars.

# %%
import sys, math
for p in ("src", "../src", "exercises/src"):
    sys.path.insert(0, p)
import numpy as np
import matplotlib.pyplot as plt
from _style import style, check, bisect, summary, COLD, HOT, METAL, ramp
style()

# %% [markdown]
# ## The engine and the dead state
#
# A modern high-bypass turbofan in cruise, the same one as the page's audit: 11 km altitude ($T_a$ = 216.65 K, $p_a$ = 22,632 Pa), Mach 0.8, bypass ratio 10, fan pressure ratio 1.5, overall pressure ratio 40, turbine entry 1,600 K. Air is a perfect gas with $c_p$ = 1005 J/(kg K) and $\gamma$ = 1.4 ("cold-air standard"). Everything is per kilogram of **core** air; the bypass carries BPR kilograms alongside it.
#
# The dead state is the air the engine flies through: nothing can be extracted from air that is already at $T_a$, $p_a$ and at rest relative to the atmosphere.

# %%
CP, G = 1005.0, 1.4
R = CP * (G - 1) / G          # 287.14 J/(kg K), consistent with cp and gamma
K = (G - 1) / G
TA, PA = 216.65, 22632.0
DEFAULTS = dict(BPR=10, FPR=1.5, OPR=40, T04=1600, M0=0.8, ef=0.90, ec=0.88, et=0.90, pin=0.99, pb=0.96)

# %% [markdown]
# ## Task 1 · Flow exergy
#
# The most work you could ever get from one kilogram of flowing gas, by bringing it reversibly to the dead state:
#
# $$\psi = (h - h_a) - T_a (s - s_a) + \tfrac12 V^2, \qquad s - s_a = c_p \ln\frac{T}{T_a} - R\ln\frac{p}{p_a}$$
#
# **Goal:** `flow_exergy(T, p, V=0)` in J/kg. Before you run the check: heating air from 216.65 K to 1,600 K takes 1,390 kJ/kg. How much of that do you guess could ever come back as work?

# %%
def flow_exergy(T, p, V=0.0, Ta=TA, pa=PA):
    # your code here
    return None


# %%
check("flow exergy of 1600 K gas at ambient pressure (kJ/kg)", (flow_exergy(1600, PA) or float("nan")) / 1000, 954.9, tol=0.1)
check("raising the pressure 40 times adds R Ta ln 40 (kJ/kg)", ((flow_exergy(1600, 40 * PA) or 0) - (flow_exergy(1600, PA) or 0)) / 1000, 229.5, tol=0.1)

# %% [markdown]
# <details><summary>Hint</summary>
#
# `ds = CP * math.log(T / Ta) - R * math.log(p / pa)`, then `CP * (T - Ta) - Ta * ds + 0.5 * V * V`. Enthalpy differences are $c_p \Delta T$ for a perfect gas.
# </details>

# %% [markdown]
# ## Task 2 · The engine, station by station
#
# Stations: 0 free stream, 2 fan face, 13 fan exit, 3 compressor exit, 4 turbine entry, 5 turbine exit, 9 core nozzle exit, 19 bypass nozzle exit. Both nozzles expand fully to $p_a$. The turbines drive the compressor and the fan (which pushes $1 + \text{BPR}$ kilograms).
#
# * Inlet: $T_{02} = T_a(1 + \tfrac{\gamma-1}{2}M_0^2)$, ideal $p_{0a} = p_a (T_{02}/T_a)^{1/k}$ with $k = (\gamma-1)/\gamma$, then $p_{02} = \pi_{in}\,p_{0a}$.
# * Fan and compressor: $T_{out} = T_{in}\,[1 + (\pi^{k} - 1)/\eta]$, with $\pi_c = \text{OPR}/\text{FPR}$ for the compressor and $p_{03} = p_{02}\,\text{OPR}$.
# * Combustor: $q = c_p (T_{04} - T_{03})$, $p_{04} = \pi_b\, p_{03}$.
# * Turbines: work $w = c_p(T_{03} - T_{013}) + (1+\text{BPR})\,c_p(T_{013} - T_{02})$, so $T_{05} = T_{04} - w/c_p$; the ideal temperature $T_{05s} = T_{04} - (T_{04} - T_{05})/\eta_t$ sets $p_{05} = p_{04}(T_{05s}/T_{04})^{1/k}$.
# * Nozzles: $T_9 = T_{05}(p_a/p_{05})^k$, $V_9 = \sqrt{2 c_p (T_{05} - T_9)}$, and the same from station 13 for the bypass. Specific thrust $F = V_9 - V_0 + \text{BPR}\,(V_{19} - V_0)$.
#
# **Goal:** `cycle(...)` returning a dict with every station's `T` and `p`, plus `q`, `F`, `V0`, `V9`, `V19`, `BPR`, `Ta`, `pa`. Return `None` if the engine does not close ($q \le 0$, or $p_{05}$ or $p_{013}$ below $p_a$).

# %%
def cycle(BPR=10, FPR=1.5, OPR=40, T04=1600, M0=0.8, ef=0.90, ec=0.88, et=0.90, pin=0.99, pb=0.96, Ta=TA, pa=PA):
    # your code here
    return None


st = cycle(**DEFAULTS)

# %%
if st:
    check("compressor exit T03 (K)", st["T03"], 768.6, tol=0.5)
    check("heat added q (kJ/kg of core air)", st["q"] / 1000, 835.6, tol=0.5)
    check("specific thrust F (N per kg/s core)", st["F"], 1391, tol=2)
else:
    print("Not yet: cycle() returned None.")

# %% [markdown]
# <details><summary>Hint</summary>
#
# Use exactly these keys so the later tasks work: `V0, T02, p0a, p02, T013, p013, T03, p03, T04, p04, T05, p05, T9, V9, T19, V19, q, F, BPR, Ta, pa`. $V_0 = M_0\sqrt{\gamma R T_a}$ is about 236 m/s.
# </details>

# %% [markdown]
# ## Task 3 · Destruction in each component, and the waterfall
#
# The Gouy–Stodola theorem: exergy destroyed $= T_a \, \Delta s_{gen}$. Each adiabatic component's entropy rise is all generated entropy. The inlet and fan act on $1 + \text{BPR}$ kilograms. (The combustor is not adiabatic, but in the cold-air model its fuel exergy is taken as $q$ and its destruction as $T_a$ times the gas's entropy rise.)
#
# What leaves the engine is not destroyed in the engine, but it is lost to the aircraft: the exhaust is still hot (**exhaust heat**: the flow exergy of the core and bypass jets brought to rest at $p_a$), and it still moves relative to the air (**jet kinetic energy**, $\tfrac12 (V_j - V_0)^2$ per kilogram). What is left is the useful **thrust power** $F V_0$.
#
# **Goal:** `audit(st)` returning the eight bars as percentages of the heat added $q$. Predict first: which bar is biggest? Most people say the compressor or the turbines.

# %%
KEYS = ["inlet", "fan", "compressor", "combustor", "turbines", "exhaustHeat", "jetKE", "thrust"]
LABELS = ["Inlet", "Fan", "Compressor", "Combustor", "Turbines", "Exhaust heat", "Jet kinetic energy", "Thrust power"]


def ds(T2, T1, p2, p1):
    return CP * math.log(T2 / T1) - R * math.log(p2 / p1)


def audit(st):
    # your code here: a dict {key: percent of q} for every key in KEYS
    return None


pct = audit(st) if st else None

# %%
for k, want in zip(KEYS, [0.8, 3.5, 2.1, 19.4, 3.6, 17.7, 13.6, 39.3]):
    check(f"{k} (% of fuel exergy)", (pct or {}).get(k), want, tol=0.1)

# %% [markdown]
# <details><summary>Hint</summary>
#
# The inlet: `Ta * (1 + B) * ds(T02, T02, p02, p0a)` (same temperature, lost pressure). Exhaust heat of a stream at $T$ and $p_a$, per kilogram: `CP * (T - Ta) - Ta * CP * math.log(T / Ta)`; add the core's and BPR times the bypass's.
# </details>

# %% [markdown]
# Now draw the waterfall in the course style: losses in metal grey stepping down from 100%, the combustor in hot orange, the thrust bar in cold blue starting from zero. Label each bar with its value.

# %%
def waterfall(pct, title="Where the fuel goes", ax=None):
    # your code here
    pass


if pct:
    waterfall(pct); plt.show()

# %% [markdown]
# ## Task 4 · The books must balance
#
# **Goal:** confirm the eight bars add to 100%. Then write one sentence on *why* they must, without looking it up.

# %%
check("bars sum to 100 % (to 1e-6)", sum(pct.values()) if pct else None, 100.0, tol=1e-6)

# %% [markdown]
# <details><summary>Hint</summary>
#
# Add each component's steady-flow energy equation to $T_a$ times its entropy balance. What telescopes?
# </details>

# %% [markdown]
# ## Task 5 · Sweep pressure ratio and turbine entry temperature
#
# **Goal:** plot the combustor, exhaust-heat and thrust bars against OPR from 10 to 60, then against $T_{04}$ from 1,300 to 2,000 K (skip any point where `cycle` returns `None`, and say why it does). Before you plot: does a hotter turbine entry raise or lower the thrust bar?

# %%
p20 = audit(cycle(**{**DEFAULTS, "OPR": 20}) or {}) if st else None
check("OPR 20: combustor (%)", (p20 or {}).get("combustor"), 21.2, tol=0.1)
check("OPR 20: thrust (%)", (p20 or {}).get("thrust"), 35.4, tol=0.1)

# your plots here

# %% [markdown]
# ## Task 6 · Open (PhD): real air
#
# Swap in the variable-property air from [exercise 01](01-gas-properties.ipynb): replace $c_p\Delta T$ by $\Delta h$ from the NASA polynomials, isentropic temperatures by solving $s^0(T_2) - s^0(T_1) = R\ln\pi$, and entropy changes by $s^0(T_2) - s^0(T_1) - R\ln(p_2/p_1)$. Apply the component efficiencies to enthalpy changes.
#
# **Report:** which bars move, by how much, and why. Does the sum still close? Which bar would you have guessed moves most, and were you right? There is no check number here; the solution reports what it found.
#
# When you have tried for ten honest minutes, the worked solution is in [solutions/07-exergy-audit-solution.ipynb](solutions/07-exergy-audit-solution.ipynb).

# %%
summary()
