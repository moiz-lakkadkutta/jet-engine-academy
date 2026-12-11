# %% [markdown]
# # Exercise 3 · Size the hole · WORKED SOLUTION
# **Module 10 · Intermediate · about 30 minutes · concept k4**
#
# The complete version, with **Teacher's notes** after each task. If you haven't tried `../ex03_fuel_metering.ipynb` yet,
# do that first; this will mean far more afterwards.

# %%
"""Exercise 3: Size the hole (k4).

Goal: size a fuel metering valve and a fuel pump, and follow the fuel's flow and heat through a flight.
You'll learn: the orifice equation, why a constant pressure drop makes flow proportional to area, the bypass loop,
              recirculation and oil heat in the fuel, and why the windmill relight sizes the pump.
Time: about 30 min. Prerequisites: f1 (units and the orifice equation).
Run: as a notebook, or `python ex03_fuel_metering.py`. Needs numpy and matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE.parent))

import numpy as np
import matplotlib.pyplot as plt
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "Rearrange m_dot = Cd * A * sqrt(2 * rho * dp) for A. Work in SI throughout (kg/s, kg/m^3, Pa, m^2) and convert "
       "to mm^2 only at the very end: 1 m^2 = 1e6 mm^2. Remember 1 bar = 1e5 Pa.",
    2: "pump = 2.0 * n2 * eta_v (kg/s). bypass = pump - SERVO - engine flow (never below 0). The spill heat in watts is "
       "bypass * (p_hp - p_lp) / RHO with pressures in Pa; divide by 1000 for kW. fuel_state() already gives you p_hp and p_lp in bar.",
    3: "Energy balance: the fuel's temperature rise is the heat it picks up divided by (flow x CP_FUEL). "
       "Use fuel_state(n2, m_eng)['q_oil'] + ['q_spill'] (kW), and max(m_eng, 0.02) for the flow, exactly like the page.",
    4: "At the relight point the pump must deliver the engine's 0.09 kg/s plus the servo's 0.05 kg/s. Pump flow is "
       "K * n2 * eta_v, so K = (0.09 + 0.05) / (0.15 * 0.45). Displacement D = K / (RHO * N_PUMP_REV_S) in m^3 per rev "
       "(x 1e6 for cm^3).",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The fuel system in one picture
#
# ```
#  tank ──▶ boost pump ──▶ fuel/oil heat exchanger ──▶ gear pump ──▶ METERING VALVE ──▶ flow meter ──▶ nozzles
#                                                        ▲               │
#                                                        └── bypass loop ┘   (everything the engine doesn't take)
# ```
#
# - The **gear pump** is geared to the engine: it moves a fixed volume per turn, so its flow follows core speed N2, not
#   what the engine wants. In our model: `pump = 2.0 · N2 · η_v` kg/s, with `η_v` the fraction that doesn't leak back
#   inside the pump (1.0 new; it falls as the pump wears).
# - The **pressure-drop regulator** spills fuel back round the **bypass loop** until the pressure drop across the
#   metering valve is exactly **3.5 bar**. Then the flow through the valve depends only on its open area.
# - A small steady flow (0.05 kg/s) is used as hydraulic fluid by the **servos** that move vanes and valves.
#
# **The orifice equation.** Flow through a sharp-edged hole of area `A` with a pressure drop `Δp`:
#
# $$\dot m = C_d\,A\,\sqrt{2\,\rho\,\Delta p}$$
#
# with `C_d ≈ 0.7` (the jet narrows as it leaves the hole) and `ρ = 800 kg/m³` for jet fuel.
# *Everyday version: blowing through a straw. Blow twice as hard and you don't get twice the air, only about 1.4 times
# (that's the square root). Use a straw twice as wide in area and you do get twice the air.*
#
# The functions below are the page's Bench 2 model, line for line. You don't need to change them.

# %%
RHO = 800.0          # jet fuel density, kg/m^3
CD = 0.7             # discharge coefficient of the metering port
DP_REG = 3.5e5       # pressure drop the regulator holds across the valve, Pa (3.5 bar)
SERVO = 0.05         # fuel used as hydraulic fluid by the servos, kg/s
CP_FUEL = 2.0        # specific heat of jet fuel, kJ/(kg K)
BAR = 1e5            # Pa per bar
MM2 = 1e-6           # m^2 per mm^2

# The flight you'll follow (the engine flows are what the page uses: ICAO databank-like, CFM56-7B size).
# name, core speed N2 (fraction), fuel flow to the engine (kg/s), fuel tank temperature (deg C), minutes
FLIGHT = [
    ("taxi (ground idle)", 0.60, 0.11, 15, 10),
    ("take-off",           1.00, 1.20, 15, 2),
    ("climb",              0.97, 0.95, 5, 20),
    ("cruise",             0.93, 0.35, -15, 70),
    ("idle descent",       0.65, 0.09, -10, 20),
    ("approach",           0.75, 0.25, 0, 8),
]


def s_of(n2):
    return (n2 - 0.60) / 0.40


def p3_ss(n2):
    """Compressor delivery pressure on the running line (bar). Below idle: a gentle ramp, as on the page."""
    if n2 >= 0.6:
        return 4 + 26 * max(s_of(n2), 0.0) ** 1.6
    return max(1.0, 1 + 3 * (n2 - 0.15) / 0.45)


def wf_ss(n2):
    """Fuel flow that holds a steady speed (kg/s), sea level."""
    s = s_of(n2)
    return 0.11 + 0.25 * s + 0.84 * s * s


def fuel_state(n2, m_eng, eta_v=1.0, t_tank=15.0):
    """Where every kilogram goes, and the pressures along the way, at core speed n2 with m_eng kg/s to the engine.

    Returns a dict: pump, bypass (kg/s); p_lp, p_hp, p_nozzle (bar); q_oil (kW of oil heat into the fuel);
    q_spill (kW of recirculation heat, filled in by your task 2 function if it exists); t_fuel (deg C, task 3)."""
    pump = 2.0 * n2 * eta_v
    byp = max(0.0, pump - SERVO - m_eng)
    p_lp = 2.5 + 8 * n2 * n2
    p_nozzle = p3_ss(n2) + 30 * (m_eng / 1.2) ** 2
    p_hp = max(p_nozzle + DP_REG / BAR + 2, 22.0)
    q_oil = 8 + 72 * min(max(s_of(n2), 0.0), 1.0)
    out = dict(pump=pump, bypass=byp, p_lp=p_lp, p_hp=p_hp, p_nozzle=p_nozzle, q_oil=q_oil)
    f2, f3 = globals().get("spill_heat_kw"), globals().get("fuel_temp_rise")
    try:
        out["q_spill"] = f2(byp, p_hp, p_lp) if f2 else float("nan")
        out["t_fuel"] = t_tank + f3(q_oil + out["q_spill"], m_eng) if f3 else float("nan")
    except NotImplementedError:
        out["q_spill"], out["t_fuel"] = float("nan"), float("nan")
    return out

# %% [markdown]
# ## Task 1 · Size the hole
#
# *Everyday version: how big must the nozzle on a garden hose be to fill a 10-litre bucket in a minute, if the mains gives
# you a fixed push? Same question, with jet fuel and a 3.5 bar push.*
#
# Write `valve_area(m_dot)` that returns the metering area **in m²** for a flow in kg/s, with the regulator holding
# `DP_REG`. Then fill in the three areas, **in mm²**, for idle (0.11 kg/s), cruise (0.35 kg/s) and take-off (1.20 kg/s).
#
# Predict first: take-off needs about 11 times the fuel of idle. Does it need 11 times the area, √11 ≈ 3.3 times, or 121 times?

# %%
# TASK 1
def valve_area(m_dot):
    """Metering area in m^2 for m_dot kg/s with DP_REG across the valve."""
    return m_dot / (CD * np.sqrt(2 * RHO * DP_REG))


areas_mm2 = {name: valve_area(m) / MM2 for name, m in [("idle", 0.11), ("cruise", 0.35), ("take-off", 1.20)]}

# %%
with task(1, "the orifice equation"):
    a_to = valve_area(1.20)
    # a units check: an answer in mm^2 would be about 72; in m^2 it is about 7.2e-5
    check(1e-6 < a_to < 1e-3,
          "valve_area() returns square metres.",
          f"valve_area(1.2) = {a_to:.3g}. It should be in m^2 (about 7e-5). Did you mix bar and Pa, or return mm^2?")
    check(abs(areas_mm2["take-off"] - 72.4) < 1 and abs(areas_mm2["idle"] - 6.64) < 0.1,
          f"idle {areas_mm2['idle']:.1f} mm², cruise {areas_mm2['cruise']:.1f} mm², take-off {areas_mm2['take-off']:.1f} mm². "
          "The page's worked example says 6.6 and 72.",
          f"your areas are {areas_mm2}. Take-off should be about 72 mm² and idle about 6.6 mm².")
    ratio = areas_mm2["take-off"] / areas_mm2["idle"]
    print(f"  Take-off needs {1.20 / 0.11:.1f}x the fuel and {ratio:.1f}x the area: flow is proportional to area.")
    m = np.linspace(0, 1.3, 200)
    fig, ax = plt.subplots(figsize=(8.5, 4.2))
    ax.plot(m, valve_area(m) / MM2, color=C.fuel, lw=2.4)
    for name, mm in [("idle", 0.11), ("cruise", 0.35), ("take-off", 1.20)]:
        ax.plot(mm, valve_area(mm) / MM2, "o", color=C.fuel, ms=8)
        label_end(ax, mm + 0.03, valve_area(mm) / MM2 - 3, f"{name}: {valve_area(mm) / MM2:.1f} mm²", color=C.ink2)
    ax.set(xlabel="fuel flow to the engine (kg/s)", ylabel="metering area (mm²)", xlim=(0, 1.45), ylim=(0, 85),
           title="Constant Δp: the valve is a straight line from flow to area")
    show()

# %% [markdown]
# **Teacher's notes.** `√(2 × 800 × 3.5×10⁵) = 23,664`, so `A = ṁ / (0.7 × 23,664) = ṁ × 6.04×10⁻⁵ m²` per kg/s: about
# **6.6 mm² at idle, 21 mm² at cruise and 72 mm² at take-off.** Take-off needs 11 times the area for 11 times the fuel, because
# area sits *outside* the square root. That is the whole point of the regulator: it turns a square-root law into a straight
# line, so the computer can command flow by commanding position. Idle is the hard end: 6.6 mm² is a grain of rice, and holding
# idle flow to 1% means placing the valve to a few hundredths of a millimetre. Units: carrying Pa and m² all the way through and
# converting once at the end is the habit that avoids the classic slip (bar in the square root gives an area 316 times too big).

# %% [markdown]
# ## Task 2 · Where does the rest go?
#
# *Everyday version: a dog walker whose dogs pull at whatever speed they like. You can't slow the dogs, so you let some of the
# lead out round a post and back. The engine's pump is the dogs; the bypass loop is the post.*
#
# The pump is geared to the engine, so at every speed it delivers what it delivers. Whatever the engine and servos don't take
# goes back round the bypass loop, dropping from the pump's high pressure `p_hp` to its inlet pressure `p_lp`. The pressure
# energy it loses turns into heat in the fuel:
#
# $$Q_{spill} = \dot m_{bypass}\;\frac{p_{hp} - p_{lp}}{\rho}$$
#
# Write `spill_heat_kw(m_bypass, p_hp_bar, p_lp_bar)`. Then `fuel_state()` uses it, and the cell below tabulates the flight.
# Look at the "spare" column: what fraction of the pump's flow goes back round at cruise?

# %%
# TASK 2
def spill_heat_kw(m_bypass, p_hp_bar, p_lp_bar):
    """Recirculation heat in kW."""
    return m_bypass * (p_hp_bar - p_lp_bar) * BAR / RHO / 1000

# %%
with task(2, "the bypass loop"):
    q = spill_heat_kw(1.04, 22.0, 5.38)
    check(abs(q - 2.16) < 0.05,
          f"at ground idle 1.04 kg/s goes round the loop and adds {q:.2f} kW of heat.",
          f"spill_heat_kw(1.04, 22.0, 5.38) gave {q:.3g}; it should be about 2.2 kW. Bar to Pa, then W to kW.")
    print(f"  {'phase':20s} {'pump':>6s} {'engine':>7s} {'bypass':>7s} {'spare':>6s} {'spill kW':>9s} {'oil kW':>7s}")
    for name, n2, m, tt, mins in FLIGHT:
        f = fuel_state(n2, m, t_tank=tt)
        print(f"  {name:20s} {f['pump']:6.2f} {m:7.2f} {f['bypass']:7.2f} {f['bypass'] / f['pump']:6.0%} "
              f"{f['q_spill']:9.2f} {f['q_oil']:7.1f}")
    n2s = np.linspace(0.6, 1.0, 81)
    states = [fuel_state(n, wf_ss(n)) for n in n2s]
    fig, ax = plt.subplots(figsize=(9, 4.4))
    ax.fill_between(n2s * 100, 0, wf_ss(n2s), color=C.fuel, alpha=0.35, lw=0)
    ax.fill_between(n2s * 100, wf_ss(n2s), wf_ss(n2s) + SERVO, color=C.sig, alpha=0.35, lw=0)
    ax.plot(n2s * 100, [s["pump"] for s in states], color=C.ink, lw=2.2)
    label_end(ax, 100.5, 2.0, "pump delivers", color=C.ink)
    label_end(ax, 62, 0.06, "burned", color=C.fuel)
    label_end(ax, 70, 0.9, "goes round the loop", color=C.ink2)
    label_end(ax, 100.5, wf_ss(1.0) + 0.05, "servos", color=C.sig)
    ax.set(xlabel="core speed N2 (%)", ylabel="fuel flow (kg/s)", xlim=(60, 112), ylim=(0, 2.2),
           title="The pump always brings too much; the regulator sends the rest home")
    show()

# %% [markdown]
# **Teacher's notes.** At ground idle the pump delivers 1.20 kg/s and the engine burns 0.11: **87% goes round the loop**. At cruise
# it's still about 80%. Only at take-off does the engine take most of it (1.20 of 2.00 kg/s). In our model the spill heat is a few
# kW (about 2 at idle, 4 at cruise), small next to the oil's 17 to 80 kW. Real engines with higher pump pressures spill tens of
# kW, which is why variable-displacement and electric pumps are attractive: they deliver only what's burned. Hold on to the
# "spare" column: Task 4 shows where all that waste comes from.

# %% [markdown]
# ## Task 3 · When is the fuel hottest?
#
# Fuel is the engine's main heat sink: the fuel/oil heat exchanger dumps the oil's heat (bearings, gearbox, generator) into it,
# and the bypass loop adds its spill heat. The burned flow carries all of it to the nozzles. The fuel's temperature rise is
#
# $$\Delta T = \frac{Q_{oil} + Q_{spill}}{\dot m_{engine}\; c_p}, \qquad c_p \approx 2.0\ \mathrm{kJ/(kg\,K)}$$
#
# Predict first: is the fuel hottest at take-off (most heat), cruise (longest), or idle descent (least fuel)?
#
# Write `fuel_temp_rise(q_kw, m_eng)` (use `max(m_eng, 0.02)` so a nearly shut valve doesn't divide by zero, as the page does),
# then return the name of the phase where `t_fuel` peaks from `hottest_phase()`.

# %%
# TASK 3
def fuel_temp_rise(q_kw, m_eng):
    """Temperature rise of the burned fuel, K."""
    return q_kw / (max(m_eng, 0.02) * CP_FUEL)


def hottest_phase():
    """Name of the FLIGHT phase where the fuel reaching the nozzles is hottest."""
    temps = {name: fuel_state(n2, m, t_tank=tt)["t_fuel"] for name, n2, m, tt, _ in FLIGHT}
    return max(temps, key=temps.get)

# %%
with task(3, "the hottest moment"):
    if np.isnan(fuel_state(0.6, 0.11)["q_spill"]):
        raise NameError("spill_heat_kw (task 2)")
    t_to = fuel_state(1.0, 1.20, t_tank=15)["t_fuel"]
    check(abs(t_to - 50.4) < 1,
          f"take-off: {t_to:.0f} °C at the nozzles. Lots of heat, but lots of fuel to carry it.",
          f"at take-off the fuel should reach about 50 °C; you got {t_to:.1f}.")
    hot = hottest_phase()
    check(hot == "idle descent",
          f"the fuel is hottest in the {hot}.",
          f"hottest_phase() says '{hot}'. Compute t_fuel for every phase and take the largest.")
    names = [f[0] for f in FLIGHT]
    temps = [fuel_state(n2, m, t_tank=tt)["t_fuel"] for _, n2, m, tt, _ in FLIGHT]
    tanks = [f[3] for f in FLIGHT]
    fig, ax = plt.subplots(figsize=(9.5, 4.4))
    x = np.arange(len(names))
    ax.bar(x, np.array(temps) - np.array(tanks), bottom=tanks, color=[C.hot if n == hot else C.ink3 for n in names], width=0.6)
    ax.plot(x, tanks, "_", color=C.cold, ms=30, mew=3)
    for i, t in enumerate(temps):
        ax.text(i, t + 3, f"{t:.0f} °C", ha="center", color=C.ink, fontsize=10.5)
    limit_line(ax, y=120)
    label_end(ax, -0.45, 125, "gums and lacquer start to form above about 120 to 150 °C", color=C.accent_text)
    ax.set_xticks(x, names, rotation=12)
    ax.set(ylabel="fuel temperature (°C)", ylim=(-25, 150),
           title="Blue: the tank. Bar: heat picked up on the way to the nozzles")
    show()

# %% [markdown]
# **Teacher's notes.** Take-off brings the most heat (about 85 kW) but 1.2 kg/s of fuel carries it away: only about +35 K.
# In idle descent the oil still brings about 17 kW, the bypass loop adds about 2, and only **0.09 kg/s** is left to carry it:
# about **+107 K, so roughly 97 °C at the nozzles from a −10 °C tank.** The prediction most people make (take-off, because it's
# the most heat) is the "opposite of what you'd think" lesson: temperature is heat *divided by the flow that carries it*.
# That's why the top of descent is one of the fuel system's hottest moments, why some engines raise idle or switch the oil
# cooling to an air cooler at low power, and why the same fuel that cools everything in the climb starts to coke nozzles if
# you idle too long on a hot day.

# %% [markdown]
# ## Task 4 · The day that sizes the pump
#
# *Everyday version: a fire brigade's pump isn't sized for watering the station's geraniums. It's sized for the worst fire
# on the worst day, and for the rest of its life it is far too big.*
#
# The engine has flamed out at altitude. It is **windmilling at 15% N2** in the airflow, and to relight it needs
# **0.09 kg/s** to the nozzles plus the servos' 0.05 kg/s. The pump is near the end of its life: **η_v = 0.45**.
#
# 1. Write `pump_coefficient_needed(n2, eta_v, m_needed)`: the `K` in `pump = K · N2 · η_v` that *just* delivers `m_needed`.
#    Is the page's pump (`K = 2.0`) big enough?
# 2. Turn `K` into a **displacement** in cm³ per revolution. The pump turns at `N_PUMP_REV_S` revolutions per second at
#    100% N2, and a gear pump moves `ρ · D · N · η_v` kilograms per second.
# 3. Then the price: with the bigger pump, how much fuel goes round the loop at cruise?

# %%
N_PUMP_REV_S = 100.0      # pump speed at 100% N2: 6,000 rpm (illustrative)
RELIGHT_N2, RELIGHT_ETA, RELIGHT_FLOW = 0.15, 0.45, 0.09


# TASK 4
def pump_coefficient_needed(n2, eta_v, m_needed):
    """K (kg/s at 100% N2 for a new pump) that delivers m_needed to the engine plus SERVO."""
    return (m_needed + SERVO) / (n2 * eta_v)


def displacement_cc(K):
    """Pump displacement in cm^3 per revolution for a pump coefficient K."""
    return K / (RHO * N_PUMP_REV_S) * 1e6

# %%
with task(4, "the relight sizes the pump"):
    K = pump_coefficient_needed(RELIGHT_N2, RELIGHT_ETA, RELIGHT_FLOW)
    check(abs(K - 2.074) < 0.01,
          f"K = {K:.2f} kg/s at 100% N2. The page's pump (2.0) falls just short on this day: "
          f"it gives {2.0 * RELIGHT_N2 * RELIGHT_ETA - SERVO:.3f} kg/s, the bench's 'below 0.09' moment.",
          f"K should be about 2.07; you got {K:.3f}. Did you include the servo flow?")
    D = displacement_cc(K)
    check(abs(D - 25.9) < 0.3,
          f"displacement {D:.1f} cm³ per turn (a shot glass of fuel every revolution).",
          f"displacement should be about 26 cm³/rev; you got {D:.3g}. K / (RHO x N) is in m^3; x 1e6 for cm^3.")
    pump_cr = K * 0.93
    print(f"  The price: at cruise this pump delivers {pump_cr:.2f} kg/s, the engine burns 0.35, "
          f"so {(pump_cr - SERVO - 0.35) / pump_cr:.0%} goes round the loop for the whole flight.")
    eta = np.linspace(0.35, 1.0, 200)
    fig, ax = plt.subplots(figsize=(9, 4.2))
    for k_, col, lab in [(2.0, C.ink3, "page's pump, K = 2.0"), (K, C.fuel, f"sized for the relight, K = {K:.2f}")]:
        ax.plot(eta * 100, k_ * RELIGHT_N2 * eta - SERVO, color=col, lw=2.2)
        label_end(ax, 101, k_ * RELIGHT_N2 - SERVO + (0.008 if k_ > 2.0 else -0.008), lab, color=col)
    limit_line(ax, y=RELIGHT_FLOW)
    label_end(ax, 70, RELIGHT_FLOW - 0.012, "relight needs 0.09 kg/s", color=C.accent_text)
    ax.axvline(45, color=C.ink3, lw=1, ls=":")
    label_end(ax, 45.5, 0.02, "end-of-life pump", color=C.ink3)
    ax.set(xlabel="pump volumetric efficiency η_v (%)", ylabel="flow to the nozzles at 15% N2 (kg/s)", xlim=(35, 150),
           ylim=(0, 0.30), title="Windmilling at 15% N2: the worst day decides the pump")
    show()

# %% [markdown]
# **Teacher's notes.** `K = (0.09 + 0.05) / (0.15 × 0.45) = 2.07`: the page's pump (2.0) delivers 0.085 kg/s, just short, which is
# exactly the bench's "wear it to 45%" moment. In displacement, about **26 cm³ per revolution**. And the price: at cruise that
# pump delivers about 1.93 kg/s for an engine that burns 0.35, so **about 80% of everything it lifts goes straight back round
# the loop, for the whole flight**, heating the fuel and wasting shaft power. One rare, short, worst-case moment sets the size
# of a part for its whole life. Engineers meet this pattern everywhere (a bridge for the heaviest lorry, a heart for the
# sprint, not the stroll), and the fuel pump is a clean example. It's also why variable-displacement pumps and electric pumps
# that can run fast when the engine is slow are active research for more-electric engines.

# %% [markdown]
# ## What you can now do
#
# Size a metering valve for any flow and check the units; explain why flow is proportional to area when the pressure drop
# is held; follow the spare fuel round the loop and the heat into the fuel; and say which case sizes the pump and what it
# costs for the rest of the flight.
#
# **Go deeper.** U. Linke-Diesinger, *Systems of Commercial Turbofan Engines* (Springer, 2008), ch. 3 "Engine Fuel Distribution
# System"; R. Langton, C. Clark, M. Hewitt & L. Richards, *Aircraft Fuel Systems* (Wiley, 2009); I. Moir & A. Seabridge, *Aircraft
# Systems* (3rd ed., Wiley); UK AAIB Report 1/2010 (G-YMMM, the BA38 fuel-ice accident: the valves were open and the fuel couldn't
# get there). Next: **Exercise 4** (the start window), where this fuel meets its first flame.

# %%
summary()
finish()
