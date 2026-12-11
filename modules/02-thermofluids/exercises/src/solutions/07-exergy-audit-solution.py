# %% [markdown]
# # 07 · The exergy audit: where does the fuel go? (worked solution)
#
# **Level:** Advanced, with a PhD-level open task · **Time:** about 75 minutes · **Lessons:** [t13 Exergy & loss accounting](../../index.html#t13) and [t2 Second law & entropy](../../index.html#t2)
#
# This is the fully worked version of [the exercise](../07-exergy-audit.ipynb). Every task is repeated, then answered with code, a plot and a few sentences on what the answer means.

# %%
import sys, math
for p in ("src", "../src", "exercises/src", "../../src", "../exercises/src"):
    sys.path.insert(0, p)
import numpy as np
import matplotlib.pyplot as plt
from _style import style, check, bisect, summary, COLD, HOT, METAL, GOOD, ramp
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
# **Goal:** `flow_exergy(T, p, V=0)` in J/kg. Check: gas at 1,600 K and ambient pressure, at rest.

# %%
def flow_exergy(T, p, V=0.0, Ta=TA, pa=PA):
    ds = CP * math.log(T / Ta) - R * math.log(p / pa)
    return CP * (T - Ta) - Ta * ds + 0.5 * V * V


# %%
check("flow exergy of 1600 K gas at ambient pressure (kJ/kg)", flow_exergy(1600, PA) / 1000, 954.9, tol=0.1)
check("raising the pressure 40 times adds R Ta ln 40 (kJ/kg)", (flow_exergy(1600, 40 * PA) - flow_exergy(1600, PA)) / 1000, 229.5, tol=0.1)

# %% [markdown]
# Of the 1,390 kJ/kg it took to heat that gas from 216.65 K, only 955 kJ/kg could ever come back as work. The other 435 kJ/kg is $T_a \Delta s$: the price of rejecting heat to a cold sky. Notice too that pressure is worth exergy even at fixed temperature; that is what a compressor sells to the turbine.

# %% [markdown]
# ## Task 2 · The engine, station by station
#
# Port the page's `TF.cycle`. Stations: 0 free stream, 2 fan face, 13 fan exit, 3 compressor exit, 4 turbine entry, 5 turbine exit, 9 core nozzle exit, 19 bypass nozzle exit. Both nozzles expand fully to $p_a$. The turbines drive the compressor and the fan (which pushes $1 + \text{BPR}$ kilograms).
#
# Polytropic-ish efficiencies are applied the simple way: $T_{out} = T_{in}\,[1 + (\pi^{k} - 1)/\eta]$ for compression, with $k = (\gamma - 1)/\gamma$.

# %%
def cycle(BPR=10, FPR=1.5, OPR=40, T04=1600, M0=0.8, ef=0.90, ec=0.88, et=0.90, pin=0.99, pb=0.96, Ta=TA, pa=PA):
    V0 = M0 * math.sqrt(G * R * Ta)
    T02 = Ta * (1 + 0.5 * (G - 1) * M0 ** 2)
    p0a = pa * (T02 / Ta) ** (1 / K)
    p02 = pin * p0a
    T013 = T02 * (1 + (FPR ** K - 1) / ef); p013 = p02 * FPR
    T03 = T013 * (1 + ((OPR / FPR) ** K - 1) / ec); p03 = p02 * OPR
    q = CP * (T04 - T03); p04 = p03 * pb
    w = CP * (T03 - T013) + (1 + BPR) * CP * (T013 - T02)
    T05 = T04 - w / CP
    T05s = T04 - (T04 - T05) / et
    p05 = p04 * (T05s / T04) ** (1 / K)
    if not (q > 0 and p05 > pa and p013 > pa):
        return None
    T9 = T05 * (pa / p05) ** K; V9 = math.sqrt(2 * CP * (T05 - T9))
    T19 = T013 * (pa / p013) ** K; V19 = math.sqrt(2 * CP * (T013 - T19))
    F = V9 - V0 + BPR * (V19 - V0)
    return dict(V0=V0, T02=T02, p0a=p0a, p02=p02, T013=T013, p013=p013, T03=T03, p03=p03, T04=T04, p04=p04,
                T05=T05, p05=p05, T9=T9, V9=V9, T19=T19, V19=V19, q=q, F=F, BPR=BPR, Ta=Ta, pa=pa)


st = cycle(**DEFAULTS)
for k in ["T02", "T013", "T03", "T05", "T9", "V9", "V19"]:
    print(f"{k:>5} = {st[k]:9.2f}")
print(f"    q = {st['q'] / 1000:9.2f} kJ/kg   p03 = {st['p03'] / 1000:.1f} kPa   F = {st['F']:.1f} N per kg/s of core air")

# %%
check("compressor exit T03 (K)", st["T03"], 768.6, tol=0.5)
check("heat added q (kJ/kg of core air)", st["q"] / 1000, 835.6, tol=0.5)
check("specific thrust F (N per kg/s core)", st["F"], 1391, tol=2)

# %% [markdown]
# Two things that surprise people. The compressor exit is already 769 K (about 500 °C, hot enough to glow faintly in the dark) before any fuel burns: in the stratosphere's −57 °C air, compression alone does that. And the specific thrust looks huge only because it is per kilogram of *core* air; each core kilogram drags ten bypass kilograms with it, which leave at a gentle 341 m/s against the core's 579 m/s. Per kilogram of total air it is 1391/11 ≈ 126 N per kg/s.

# %% [markdown]
# ## Task 3 · Destruction in each component, and the waterfall
#
# The Gouy–Stodola theorem: exergy destroyed $= T_a \, \Delta s_{gen}$. Each adiabatic component's entropy rise is all generated entropy. The inlet and fan act on $1 + \text{BPR}$ kilograms.
#
# What leaves the engine is not destroyed in the engine, but it is lost to the aircraft: the exhaust is still hot (**exhaust heat**, its flow exergy at rest at $p_a$), and it still moves relative to the air (**jet kinetic energy**, $\tfrac12 (V_j - V_0)^2$). What is left over is the useful **thrust power** $F V_0$.
#
# **Goal:** the eight bars as percentages of the heat added $q$.

# %%
KEYS = ["inlet", "fan", "compressor", "combustor", "turbines", "exhaustHeat", "jetKE", "thrust"]
LABELS = ["Inlet", "Fan", "Compressor", "Combustor", "Turbines", "Exhaust heat", "Jet kinetic energy", "Thrust power"]


def ds(T2, T1, p2, p1):
    return CP * math.log(T2 / T1) - R * math.log(p2 / p1)


def audit(st):
    Ta, B, V0 = st["Ta"], st["BPR"], st["V0"]
    ex = lambda T, m: m * (CP * (T - Ta) - Ta * CP * math.log(T / Ta))
    J = dict(
        inlet=Ta * (1 + B) * ds(st["T02"], st["T02"], st["p02"], st["p0a"]),
        fan=Ta * (1 + B) * ds(st["T013"], st["T02"], st["p013"], st["p02"]),
        compressor=Ta * ds(st["T03"], st["T013"], st["p03"], st["p013"]),
        combustor=Ta * ds(st["T04"], st["T03"], st["p04"], st["p03"]),
        turbines=Ta * ds(st["T05"], st["T04"], st["p05"], st["p04"]),
        exhaustHeat=ex(st["T9"], 1) + ex(st["T19"], B),
        jetKE=0.5 * (st["V9"] - V0) ** 2 + B * 0.5 * (st["V19"] - V0) ** 2,
        thrust=st["F"] * V0,
    )
    return {k: 100 * J[k] / st["q"] for k in KEYS}


pct = audit(st)
for k, l in zip(KEYS, LABELS):
    print(f"{l:>20}: {pct[k]:5.1f} %")

# %%
for k, want in zip(KEYS, [0.8, 3.5, 2.1, 19.4, 3.6, 17.7, 13.6, 39.3]):
    check(f"{k} (% of fuel exergy)", pct[k], want, tol=0.1)


# %%
def waterfall(pct, title="Where the fuel goes", ax=None):
    """Horizontal waterfall in the course style: losses in metal grey, the combustor hot, what is left in blue."""
    if ax is None:
        fig, ax = plt.subplots(figsize=(9, 5))
    left = 100.0
    for i, (k, l) in enumerate(zip(KEYS, LABELS)):
        v = pct[k]
        if k == "thrust":
            ax.barh(i, v, left=0, color=COLD)
        else:
            left -= v
            ax.barh(i, v, left=left, color=HOT if k == "combustor" else METAL)
        ax.text(max(left, 0) + v + 1 if k != "thrust" else v + 1, i, f"{v:.1f}%", va="center")
    ax.set_yticks(range(len(KEYS))); ax.set_yticklabels(LABELS); ax.invert_yaxis()
    ax.set_xlim(0, 110); ax.set_xlabel("% of the fuel's exergy"); ax.set_title(title)
    return ax


waterfall(pct); plt.tight_layout(); plt.show()

# %% [markdown]
# The biggest single loss is not friction in a blade row. It is the **combustor**, about a fifth of everything, simply because burning fuel to heat air from 851 K to 1,600 K is a large, irreversible temperature jump. Fans, compressors and turbines, the parts engineers polish to the last 0.1%, add up to under a tenth. And over 30% walks out of the back as heat and wasted jet speed, which is why the industry keeps raising bypass ratio and pressure ratio.

# %% [markdown]
# ## Task 4 · The books must balance
#
# **Goal:** confirm the eight bars add to 100%. In this model the fuel's exergy is taken as the heat added $q$; the exergy-balance identity then says every joule is either destroyed, carried away or used.

# %%
total = sum(pct.values())
print(f"sum = {total:.12f} %")
check("bars sum to 100 % (to 1e-6)", total, 100.0, tol=1e-6)

# %% [markdown]
# It closes to rounding error, and that is not luck. Add the steady-flow energy equation for every component to $T_a$ times its entropy balance and everything telescopes: what went in as $q$ is exactly what was destroyed plus what left plus what was used. An audit that does not close is a bug.

# %% [markdown]
# ## Task 5 · Sweep pressure ratio and turbine entry temperature
#
# **Goal:** plot the combustor bar and the thrust bar against OPR (10 to 60), and repeat for $T_{04}$ from 1,300 to 2,000 K. Checks: OPR 20 gives combustor 21.2% and thrust 35.4%.

# %%
p20 = audit(cycle(**{**DEFAULTS, "OPR": 20}))
check("OPR 20: combustor (%)", p20["combustor"], 21.2, tol=0.1)
check("OPR 20: thrust (%)", p20["thrust"], 35.4, tol=0.1)

fig, axs = plt.subplots(1, 2, figsize=(11, 4.5), sharey=True)
oprs = np.arange(10, 61, 2)
rows = [audit(cycle(**{**DEFAULTS, "OPR": o})) for o in oprs]
axs[0].plot(oprs, [r["combustor"] for r in rows], color=HOT, label="combustor")
axs[0].plot(oprs, [r["thrust"] for r in rows], color=COLD, label="thrust power")
axs[0].plot(oprs, [r["exhaustHeat"] for r in rows], color=METAL, label="exhaust heat")
axs[0].set_xlabel("overall pressure ratio"); axs[0].set_ylabel("% of fuel exergy"); axs[0].legend()
t4s = np.arange(1300, 2001, 25)
rows = [(t, cycle(**{**DEFAULTS, "T04": t})) for t in t4s]
rows = [(t, audit(s)) for t, s in rows if s]
axs[1].plot([t for t, _ in rows], [r["combustor"] for _, r in rows], color=HOT)
axs[1].plot([t for t, _ in rows], [r["thrust"] for _, r in rows], color=COLD)
axs[1].plot([t for t, _ in rows], [r["exhaustHeat"] for _, r in rows], color=METAL)
axs[1].set_xlabel("turbine entry temperature (K)")
plt.tight_layout(); plt.show()

# %% [markdown]
# Higher pressure ratio heats the air in the compressor (reversibly, nearly) instead of in the flame (irreversibly), so the combustor bar shrinks (23.1% at OPR 10, 18.4% at 60) and thrust grows (31.3% to 41.0%). Hotter turbine entry does something subtler: the combustor bar shrinks (17.0% at 2,000 K), but with the fan pressure ratio fixed the extra energy leaves as a faster core jet (960 m/s), so jet kinetic energy nearly doubles to 25.6% and thrust power *falls* to 33.8%. That is why designers raise temperature and bypass ratio together. And below about 1,390 K the curves stop: the turbine can no longer drive a fan that size and still leave the core jet any pressure to expand, so the engine does not close.

# %% [markdown]
# ## Task 6 · Open (PhD): real air
#
# **Goal:** swap in the variable-property air from exercise 01 and report which bars move and by how much.
#
# Method used here: keep the same pressures, efficiencies and work balances, but replace $c_p \Delta T$ by $\Delta h$ from the NASA polynomials, isentropic temperatures by solving $s^0(T_2) - s^0(T_1) = R \ln \pi$, and entropy changes by $s^0(T_2) - s^0(T_1) - R\ln(p_2/p_1)$. The gas stays air all the way (fuel mass and products' composition neglected: that is a further step you could take with Cantera). Compressor and turbine efficiencies are applied to enthalpy changes.

# %%
SP = {
    "N2": [28.0134, 1000, [3.298677, 1.4082404e-3, -3.963222e-6, 5.641515e-9, -2.444854e-12],
                          [2.92664, 1.4879768e-3, -5.68476e-7, 1.0097038e-10, -6.753351e-15]],
    "O2": [31.9988, 1000, [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12],
                          [3.28253784, 1.48308754e-3, -7.57966669e-7, 2.09470555e-10, -2.16717794e-14]],
    "AR": [39.948, 1000, [2.5, 0, 0, 0, 0], [2.5, 0, 0, 0, 0]],
}
X = {"N2": 0.7808, "O2": 0.2095, "AR": 0.0097}
W = sum(X[s] * SP[s][0] for s in X) / 1000
RV = 8.314462618 / W


def _cpR(s, T):
    a = SP[s][2] if T < SP[s][1] else SP[s][3]
    return a[0] + T * (a[1] + T * (a[2] + T * (a[3] + T * a[4])))


def _hR(s, T):   # integral of cp/R dT, consistent at T_mid by construction of the fits (to 1e-4)
    a = SP[s][2] if T < SP[s][1] else SP[s][3]
    return T * (a[0] + T * (a[1] / 2 + T * (a[2] / 3 + T * (a[3] / 4 + T * a[4] / 5))))


def _sR(s, T):
    a = SP[s][2] if T < SP[s][1] else SP[s][3]
    return a[0] * math.log(T) + T * (a[1] + T * (a[2] / 2 + T * (a[3] / 3 + T * a[4] / 4)))


# Use tabulated integrals (trapezium on a fine grid) so the low/high joins cannot cause a step.
TG = np.linspace(150, 2400, 22501)
CPG = np.array([RV * sum(X[s] * _cpR(s, t) for s in X) for t in TG])
HG = np.concatenate([[0], np.cumsum(0.5 * (CPG[1:] + CPG[:-1]) * np.diff(TG))])
SG = np.concatenate([[0], np.cumsum(0.5 * (CPG[1:] / TG[1:] + CPG[:-1] / TG[:-1]) * np.diff(TG))])
h = lambda T: float(np.interp(T, TG, HG))
s0 = lambda T: float(np.interp(T, TG, SG))
T_of_h = lambda hv: float(np.interp(hv, HG, TG))
T_isen = lambda T1, pr: bisect(lambda T: s0(T) - s0(T1) - RV * math.log(pr), 150, 2400)


def cycle_var(BPR=10, FPR=1.5, OPR=40, T04=1600, M0=0.8, ef=0.90, ec=0.88, et=0.90, pin=0.99, pb=0.96, Ta=TA, pa=PA):
    cpa = float(np.interp(Ta, TG, CPG)); V0 = M0 * math.sqrt(cpa / (cpa - RV) * RV * Ta)
    T02 = T_of_h(h(Ta) + 0.5 * V0 ** 2)
    p0a = pa * math.exp((s0(T02) - s0(Ta)) / RV); p02 = pin * p0a
    T013 = T_of_h(h(T02) + (h(T_isen(T02, FPR)) - h(T02)) / ef); p013 = p02 * FPR
    T03 = T_of_h(h(T013) + (h(T_isen(T013, OPR / FPR)) - h(T013)) / ec); p03 = p02 * OPR
    q = h(T04) - h(T03); p04 = p03 * pb
    w = (h(T03) - h(T013)) + (1 + BPR) * (h(T013) - h(T02))
    T05 = T_of_h(h(T04) - w)
    T05s = T_of_h(h(T04) - w / et)
    p05 = p04 * math.exp((s0(T05s) - s0(T04)) / RV)
    T9 = T_isen(T05, pa / p05); V9 = math.sqrt(2 * (h(T05) - h(T9)))
    T19 = T_isen(T013, pa / p013); V19 = math.sqrt(2 * (h(T013) - h(T19)))
    F = V9 - V0 + BPR * (V19 - V0)
    dsv = lambda T2, T1, p2, p1: s0(T2) - s0(T1) - RV * math.log(p2 / p1)
    ex = lambda T, m: m * ((h(T) - h(Ta)) - Ta * (s0(T) - s0(Ta)))
    J = dict(inlet=Ta * (1 + BPR) * dsv(T02, T02, p02, p0a), fan=Ta * (1 + BPR) * dsv(T013, T02, p013, p02),
             compressor=Ta * dsv(T03, T013, p03, p013), combustor=Ta * dsv(T04, T03, p04, p03),
             turbines=Ta * dsv(T05, T04, p05, p04), exhaustHeat=ex(T9, 1) + ex(T19, BPR),
             jetKE=0.5 * (V9 - V0) ** 2 + BPR * 0.5 * (V19 - V0) ** 2, thrust=F * V0)
    return dict(T03=T03, T05=T05, q=q, F=F, V9=V9, pct={k: 100 * J[k] / q for k in KEYS})


rv = cycle_var(**DEFAULTS)
print(f"variable properties: T03 = {rv['T03']:.1f} K (was {st['T03']:.1f}),  q = {rv['q'] / 1000:.1f} kJ/kg (was {st['q'] / 1000:.1f}),  F = {rv['F']:.0f} (was {st['F']:.0f})")
print(f"{'':>20}  const   real   change")
for k, l in zip(KEYS, LABELS):
    print(f"{l:>20}: {pct[k]:5.1f}  {rv['pct'][k]:5.1f}  {rv['pct'][k] - pct[k]:+5.1f}")
print(f"{'sum':>20}: {sum(pct.values()):5.1f}  {sum(rv['pct'].values()):5.1f}")

fig, ax = plt.subplots(figsize=(9, 4.5))
y = np.arange(len(KEYS))
ax.barh(y - 0.2, [pct[k] for k in KEYS], height=0.4, color=METAL, label="cp = 1005, gamma = 1.4")
ax.barh(y + 0.2, [rv["pct"][k] for k in KEYS], height=0.4, color=HOT, label="NASA-polynomial air")
ax.set_yticks(y); ax.set_yticklabels(LABELS); ax.invert_yaxis(); ax.set_xlabel("% of fuel exergy"); ax.legend()
plt.tight_layout(); plt.show()

# %% [markdown]
# What the real-air audit finds (your numbers will differ a little if you made different modelling choices, which is the point of an open task):
#
# * The books still close to 100%: the identity does not care what $c_p$ is, as long as $h$ and $s$ come from the same $c_p(T)$.
# * Hot air is harder to heat, so reaching the same 1,600 K costs about 18% more heat (988 against 836 kJ/kg), and the compressor exit is 17 K cooler for the same pressure ratio.
# * The **combustor** bar, surprisingly, does not move (19.4% both ways): more heat goes in, but it is added at the same temperatures, so the entropy it generates grows in step.
# * The components' bars shrink a little (turbines 3.6 to 2.5%, fan 3.5 to 2.9%) because they are now a smaller fraction of a bigger $q$.
# * The big movers are what leaves the engine: jet kinetic energy +3.2 points and exhaust heat +1.8, while thrust power drops 2.9 points to 36.4%. With the fan pressure ratio fixed, the extra energy of real hot gas mostly comes out as a faster core jet. The constant-property model flatters the engine by about 3 points, which is why the page labels its audit "cold-air standard" and why real performance codes never use one $c_p$.

# %%
summary()
