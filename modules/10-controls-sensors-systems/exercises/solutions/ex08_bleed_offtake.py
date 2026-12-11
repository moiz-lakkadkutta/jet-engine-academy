# %% [markdown]
# # Exercise 8 · The aircraft's cut · WORKED SOLUTION
# **Module 10 · Advanced · about 30 minutes · concept k9**
#
# The complete version, with **Teacher's notes** after each task. If you haven't tried `../ex08_bleed_offtake.ipynb` yet,
# do that first; this will mean far more afterwards.

# %%
"""Exercise 8: The aircraft's cut (k9).

Goal: put a fuel price on bleed air against electric power over a flight, and build an idle surge-margin budget.
You'll learn: cabin air requirements, the work in compressed air, electric cabin compressors and ram air, scoop drag,
              mission fuel bookkeeping, and why shaft load at idle squeezes surge margin.
Time: about 30 min. Prerequisites: c4 (installation effects; Stop 9 of the module page).
Run: as a notebook, or `python ex08_bleed_offtake.py`. Needs numpy and matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE.parent))

import numpy as np
import matplotlib.pyplot as plt
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "0.55 lb/min per person = 0.55 x LB kg per minute; divide by 60 for kg/s, multiply by the people, divide by ENGINES. "
       "Bleed fraction = cabin air per engine / core airflow. Power = m x CP_AIR x dT (W), / 1000 for kW.",
    2: "Electric compressor power: m * CP_AIR * T_in * (PR**0.2857 - 1) / ETA_C gives watts of air work; divide by ETA_MOTOR "
       "and ETA_GEN to get the shaft power the generator must take. Scoop drag: m * V newtons; as a % of fuel, "
       "100 * drag / thrust (more drag, proportionally more thrust, proportionally more fuel).",
    3: "Loop over MISSION. For each phase get fuel% from bench9(): bleed option -> bench9(ph, bleed%, stage, 0); electric option "
       "-> bench9(ph, 0, 5, kW) plus the scoop drag %. kg per engine = base flow x (1 + fuel%/100) x minutes x 60. x ENGINES.",
    4: "idle_margin: bench9('id', bleed_pct, 9, kw, raise_idle)['sm']. max_shaft_kw: margin is linear in kW at 3 points per "
       "100 kW, so kW_max = (margin with zero kW - MIN_SM) / 3.0 * 100.",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The exchange rates (Bench 9)
#
# The page's bench answers one question for three phases of flight: *if I take this much bleed and this much shaft power, holding
# thrust constant, what happens to fuel, exhaust temperature and surge margin?* Its answers are linear "exchange rates":
#
# | Phase | base fuel (kg/s per engine) | per 1% bleed (stage 9) | per 100 kW of shaft power | surge margin (points) |
# |---|---|---|---|---|
# | Hot-day take-off | 1.20 | +1.2% fuel, +9 °C, **+0.8 pts** | +0.3% fuel, +2 °C, **−0.3 pts** | 18 |
# | Cruise | 0.35 | +1.5% fuel, +10 °C, **+0.8 pts** | +1.0% fuel, +6 °C, **−0.8 pts** | 22 |
# | Idle descent | 0.09 | +2.5% fuel, +12 °C, **+1.0 pts** | +6.0% fuel, +15 °C, **−3.0 pts** | 14 |
#
# Bleed from the cooler, lower-pressure **stage 5** costs 55% of the stage-9 fuel and temperature (it was compressed less).
# At idle there isn't enough pressure at stage 5, so I always use stage 9. "Raise idle" adds 6 points of margin and 25% fuel.
#
# Notice the bold column: **bleed raises surge margin and shaft load lowers it**. (Bleed relieves the compressor: the turbine's
# choked throat has less air to swallow. Shaft load makes the turbine need hotter, bulkier gas, which throttles the compressor.)
#
# `bench9()` below is the page's function. You don't need to change it.

# %%
LB = 0.45359         # kg per lb
CP_AIR = 1005.0      # J/(kg K)
ENGINES = 2
ETA_C, ETA_MOTOR, ETA_GEN = 0.78, 0.93, 0.95    # electric cabin compressor, its motor and drive, the engine's generator
MIN_SM = 8.0         # the least surge margin I'll accept, points

PH9 = {
    "to": dict(name="Hot-day take-off", fuel=1.20, egt=938, lim=950, sm=18, b=(1.2, 9, 0.8), s5=0.55, sh=(0.3, 2, -0.3)),
    "cr": dict(name="Cruise", fuel=0.35, egt=780, lim=925, sm=22, b=(1.5, 10, 0.8), s5=0.55, sh=(1.0, 6, -0.8)),
    "id": dict(name="Idle descent", fuel=0.09, egt=480, lim=925, sm=14, b=(2.5, 12, 1.0), s5=None, sh=(6.0, 15, -3.0)),
}


def bench9(ph, bleed_pct, stage=5, kw=0.0, raise_idle=False):
    """Bench 9's model. Returns fuel (kg/s per engine), fuel_pct, egt (°C), d_egt, sm (points), over (°C above the limit)."""
    P = PH9[ph]
    st = 1.0 if (ph == "id" or stage == 9) else P["s5"]
    k = kw / 100
    fuel_pct = bleed_pct * P["b"][0] * st + k * P["sh"][0]
    egt = P["egt"] + bleed_pct * P["b"][1] * st + k * P["sh"][1]
    sm = P["sm"] + bleed_pct * P["b"][2] + k * P["sh"][2]
    if ph == "id" and raise_idle:
        fuel_pct += 25
        sm += 6
    return dict(fuel=P["fuel"] * (1 + fuel_pct / 100), fuel_pct=fuel_pct, egt=egt, d_egt=egt - P["egt"], sm=sm,
                over=egt - P["lim"])

# %% [markdown]
# ## Task 1 · What does the cabin need, and what did it cost?
#
# *Everyday version: a bicycle pump gets warm when you pump hard. That warmth is work you put into the air. Bleed air leaves the
# engine about 200 °C hotter than it came in, and every one of those degrees was paid for with fuel.*
#
# The rules (14 CFR 25.831) ask for at least **0.55 lb of fresh air per occupant per minute**. Write:
# - `cabin_air_per_engine(people)`: kg/s each engine must supply (two engines share it);
# - `bleed_fraction(m, core_flow)`: that flow as a % of the engine's core airflow;
# - `compression_power_kw(m, dT)`: the compressor work in that air, `ṁ c_p ΔT`, in kW.
#
# Use 180 people, a cruise core flow of 20 kg/s and ΔT = 200 K.

# %%
# TASK 1
def cabin_air_per_engine(people):
    return 0.55 * LB / 60 * people / ENGINES


def bleed_fraction(m, core_flow):
    return 100 * m / core_flow


def compression_power_kw(m, dT):
    return m * CP_AIR * dT / 1000

# %%
with task(1, "the cabin's air bill"):
    m_cab = cabin_air_per_engine(180)
    check(abs(m_cab - 0.374) < 0.003,
          f"{m_cab:.3f} kg/s per engine (the page rounds it to 0.375).",
          f"cabin_air_per_engine(180) = {m_cab:.4g}; expected about 0.374 kg/s. lb to kg, minutes to seconds, two engines.")
    bf, pw = bleed_fraction(m_cab, 20.0), compression_power_kw(m_cab, 200)
    check(abs(bf - 1.87) < 0.03 and abs(pw - 75.2) < 1,
          f"that's {bf:.2f}% of the core air, carrying {pw:.0f} kW of compressor work per engine, given to the cabin.",
          f"bleed fraction {bf:.3g}% (expected about 1.9) and power {pw:.3g} kW (expected about 75).")

# %% [markdown]
# **Teacher's notes.** `0.55 lb/min × 0.4536 / 60 = 4.16 g/s` per person; 180 people make 0.75 kg/s, **0.374 kg/s per engine**.
# Against 20 kg/s of core air at cruise that's **1.9%**, carrying about **75 kW** of compressor work each, the power of a family car
# engine, poured into the cabin and then out through the outflow valve. Most of that work was done to raise the pressure far
# above what the cabin needs, which is the first hint that bleed is a blunt tool: the cabin wants 0.8 bar of air at 20 °C, and
# gets stage-5 air at several bar and a couple of hundred degrees, which a precooler and a pack then throw away as heat.

# %% [markdown]
# ## Task 2 · The electric alternative, honestly
#
# A 787 takes in outside air through scoops and compresses it with **electric compressors** to just what the cabin needs. At cruise
# the outside air is −56 °C and 0.23 bar; but the aircraft is doing Mach 0.78, so ram compression delivers it to the compressor at
# about 243 K and 0.32 bar for free. The cabin supply needs about 0.80 bar, so the compressor's pressure ratio is only about 2.5.
#
# 1. Write `electric_cabin_kw(m, T_in, PR)`: the **shaft power the generator must take** to supply `m` kg/s:
#    air work `ṁ c_p T_in (PR^0.2857 − 1)`, divided by the compressor, motor and generator efficiencies.
# 2. The catch nobody puts on the brochure: scooping `ṁ` of air at flight speed `V` costs **ram drag** `ṁ V`, and the engines must
#    make that much more thrust. Write `scoop_drag_fuel_pct(m, V, thrust)`: that drag as a % of the thrust (and so, near enough,
#    of the fuel).
#
# Predict first: the electric option avoids the 75 kW of wasted compression. Will it cost a tenth, a half, or about the same fuel?

# %%
CRUISE = dict(T_in=243.0, PR=2.49, V=230.0, thrust=22_000.0)     # ram-air temperature (K), PR, speed (m/s), thrust per engine (N)


# TASK 2
def electric_cabin_kw(m, T_in, PR):
    air_work = m * CP_AIR * T_in * (PR ** 0.2857 - 1) / ETA_C
    return air_work / ETA_MOTOR / ETA_GEN / 1000


def scoop_drag_fuel_pct(m, V, thrust):
    return 100 * m * V / thrust

# %%
with task(2, "bleed against electric at cruise"):
    m_cab = cabin_air_per_engine(180)
    kw = electric_cabin_kw(m_cab, CRUISE["T_in"], CRUISE["PR"])
    check(abs(kw - 39.5) < 1.5,
          f"the electric compressors need {kw:.0f} kW of shaft power per engine (against 75 kW of work in the bleed).",
          f"electric_cabin_kw gave {kw:.3g} kW; expected about 40. Divide the air work by all three efficiencies.")
    drag = scoop_drag_fuel_pct(m_cab, CRUISE["V"], CRUISE["thrust"])
    bleed_pct = bench9("cr", bleed_fraction(m_cab, 20.0), 5)["fuel_pct"]
    elec_shaft = bench9("cr", 0, 5, kw)["fuel_pct"]
    check(abs(drag - 0.39) < 0.03,
          f"the scoops' ram drag costs {drag:.2f}% on its own.",
          f"scoop drag came out at {drag:.3g}%; expected about 0.39%. Drag = m x V newtons.")
    elec_pct = elec_shaft + drag
    print(f"  Cruise, per engine: bleed (stage 5) +{bleed_pct:.2f}% fuel; electric +{elec_shaft:.2f}% (shaft) "
          f"+{drag:.2f}% (scoop drag) = +{elec_pct:.2f}%. Bleed costs {bleed_pct / elec_pct:.1f} times as much.")
    fig, ax = plt.subplots(figsize=(9, 3.6))
    ax.barh(1, bleed_pct, color=C.cold, height=0.5)
    ax.barh(0, elec_shaft, color=C.sig, height=0.5)
    ax.barh(0, drag, left=elec_shaft, color=C.ink3, height=0.5)
    ax.text(bleed_pct + 0.03, 1, f"+{bleed_pct:.2f}%", va="center", color=C.ink)
    ax.text(elec_shaft / 2, 0, "shaft", va="center", ha="center", color=C.bg, fontweight="bold")
    ax.text(elec_shaft + drag / 2, 0, "scoop drag", va="center", ha="center", color=C.bg, fontweight="bold")
    ax.text(elec_pct + 0.03, 0, f"+{elec_pct:.2f}%", va="center", color=C.ink)
    ax.set_yticks([0, 1], ["electric cabin", "bleed air (stage 5)"])
    ax.set(xlabel="extra fuel at cruise, per engine (%)", xlim=(0, 2.0), title="The same cabin, paid for two ways")
    show()

# %% [markdown]
# **Teacher's notes.** About **40 kW** of shaft power per engine replaces 75 kW of compression, because the electric machine
# compresses only to what the cabin needs (PR 2.5) and the aircraft's own speed did a third of the job. At Bench 9's cruise rate
# (1% fuel per 100 kW) that's 0.40%. **But the scoop's ram drag is as big again** (0.39%): air brought to rest relative to the aircraft
# costs `ṁV` of thrust, whatever you then do with it. Bleed air pays that drag inside the engine's own intake, where it's
# already counted. Total: bleed about **1.54%**, electric about **0.79%**: bleed costs **about twice** as much, not ten times. A
# fair comparison always asks "where does this air come in, and what did it cost to stop it?" That is installation accounting
# (`c4`), and it's why manufacturer claims for the 787 were "a few percent" overall rather than the far bigger number the
# compression work alone suggests.

# %% [markdown]
# ## Task 3 · The bank statement for a two-hour flight
#
# Now the whole flight, two engines. `MISSION` lists each phase: the Bench 9 phase whose exchange rates apply, its base fuel flow,
# its duration, the core airflow (to turn the cabin's kg/s into a bleed %), the bleed port, and for the electric option the
# compressor inlet temperature, pressure ratio, speed and thrust.
#
# Write `mission_fuel_kg(option)` for `option = "none"` (no cabin at all: the reference), `"bleed"` and `"electric"`, returning the
# total fuel in kg for both engines. In descent, extra drag is welcome (the aircraft is trying to slow down anyway), so the electric
# option's scoop drag counts as zero there.

# %%
#          bench phase, base fuel kg/s, minutes, core kg/s, port, electric: T_in K, PR, V m/s, thrust N (None = drag free)
MISSION = [
    ("climb",   "to", 0.80, 20, 32.0, 5, 274.0, 1.22, 190.0, 60_000.0),
    ("cruise",  "cr", 0.35, 80, 20.0, 5, 243.0, 2.49, 230.0, 22_000.0),
    ("descent", "id", 0.09, 20, 9.0,  9, 274.0, 1.22, 160.0, None),
]


# TASK 3
def mission_fuel_kg(option):
    """Total fuel for both engines (kg) with no cabin ('none'), a bleed cabin ('bleed') or an electric cabin ('electric')."""
    m = cabin_air_per_engine(180)
    total = 0.0
    for _, ph, base, mins, core, port, T_in, PR, V, F in MISSION:
        if option == "bleed":
            pct = bench9(ph, bleed_fraction(m, core), port)["fuel_pct"]
        elif option == "electric":
            pct = bench9(ph, 0, port, electric_cabin_kw(m, T_in, PR))["fuel_pct"]
            pct += scoop_drag_fuel_pct(m, V, F) if F else 0.0
        else:
            pct = 0.0
        total += base * (1 + pct / 100) * mins * 60 * ENGINES
    return total

# %%
with task(3, "the two-hour flight"):
    ref, fb, fe = (mission_fuel_kg(o) for o in ("none", "bleed", "electric"))
    check(abs(ref - 5496) < 5,
          f"reference flight with no cabin load: {ref:,.0f} kg of fuel.",
          f"the reference (option 'none') should be about 5,496 kg; you got {ref:,.0f}.")
    check(fb - ref > 1.5 * (fe - ref) > 0,
          f"bleed cabin +{fb - ref:,.0f} kg; electric cabin +{fe - ref:,.0f} kg. The electric aircraft saves "
          f"{fb - fe:,.0f} kg ({100 * (fb - fe) / fb:.1f}% of the trip fuel).",
          f"bleed should cost clearly more than electric: you got +{fb - ref:,.0f} and +{fe - ref:,.0f} kg.")
    names = [p[0] for p in MISSION]
    fig, ax = plt.subplots(figsize=(9, 4))
    x = np.arange(len(names))
    for j, (opt, col) in enumerate([("bleed", C.cold), ("electric", C.sig)]):
        extra = []
        for _, ph, base, mins, core, port, T_in, PR, V, F in MISSION:
            m = cabin_air_per_engine(180)
            if opt == "bleed":
                pct = bench9(ph, bleed_fraction(m, core), port)["fuel_pct"]
            else:
                pct = bench9(ph, 0, port, electric_cabin_kw(m, T_in, PR))["fuel_pct"] + (scoop_drag_fuel_pct(m, V, F) if F else 0)
            extra.append(base * pct / 100 * mins * 60 * ENGINES)
        ax.bar(x + (j - 0.5) * 0.36, extra, width=0.34, color=col)
        for xi, e in zip(x, extra):
            ax.text(xi + (j - 0.5) * 0.36, e + 2, f"{e:.0f}", ha="center", color=C.ink2, fontsize=10)
    label_end(ax, 1.5, 46, "bleed air", color=C.cold)
    label_end(ax, 1.5, 41, "electric cabin", color=C.sig)
    ax.set_xticks(x, names)
    ax.set(ylabel="extra fuel for the cabin (kg, both engines)", title="Where the cabin's fuel goes, phase by phase")
    show()

# %% [markdown]
# **Teacher's notes.** The reference flight burns about 5,500 kg. The bleed cabin adds about **90 kg**; the electric one about
# **30 kg**: a saving of roughly 60 kg, about **1% of the trip fuel**, and most of it at cruise because that's where the hours are.
# Look at the descent bars: bleed at idle comes from stage 9 at a steep 2.5% per 1%, and the cabin needs over 4% of a small idle
# core flow, so bleed is relatively most expensive exactly where the electric option is cheapest. One percent sounds small until
# you multiply by an airline's fleet and a year: this is the kind of number that decides architectures. And it's not free: the
# electric aircraft carries heavier generators, big power electronics and the scoops' drag, and its bill arrives somewhere else.
# Task 4 finds where.

# %% [markdown]
# ## Task 4 · Idle descent into icing: the margin budget
#
# *Everyday version: a small car with the air conditioning, headlights, wipers and heated rear window all on, idling at the
# lights: the idle speed dips and the engine shudders. Some cars raise their idle automatically when the load comes on. So do I.*
#
# Descending at idle into icing cloud, the wing and engine lips need heat. Two aircraft:
#
# - **Bleed aircraft:** cabin bleed 4.2% plus wing anti-ice bleed 3.0% (both from stage 9), and 90 kW of electrics.
# - **More-electric aircraft:** no bleed. Electric cabin compressors 9 kW, electric wing heating 150 kW and the rest of the
#   aircraft's electrics 200 kW: 359 kW off the core shaft.
#
# Write `idle_margin(bleed_pct, kw, raise_idle)` (one line with `bench9`) and `max_shaft_kw(bleed_pct, raise_idle)`: the largest
# shaft load that keeps at least `MIN_SM` = 8 points. Then read the budget charts.

# %%
BLEED_AC = dict(bleed_pct=7.2, kw=90.0)
ELEC_AC = dict(bleed_pct=0.0, kw=359.0)


# TASK 4
def idle_margin(bleed_pct, kw, raise_idle=False):
    return bench9("id", bleed_pct, 9, kw, raise_idle)["sm"]


def max_shaft_kw(bleed_pct, raise_idle=False):
    return (idle_margin(bleed_pct, 0.0, raise_idle) - MIN_SM) / 3.0 * 100

# %%
with task(4, "the idle surge-margin budget"):
    sb, se, se_r = idle_margin(**BLEED_AC), idle_margin(**ELEC_AC), idle_margin(**ELEC_AC, raise_idle=True)
    check(abs(sb - 18.5) < 0.05 and abs(se - 3.23) < 0.05,
          f"bleed aircraft: {sb:.1f} points. More-electric aircraft: {se:.1f} points, well under the 8-point floor.",
          f"expected about 18.5 and 3.2 points; you got {sb:.2f} and {se:.2f}.")
    kb, ke, ke_r = max_shaft_kw(7.2), max_shaft_kw(0.0), max_shaft_kw(0.0, True)
    check(abs(ke - 200) < 1 and abs(ke_r - 400) < 1,
          f"the shaft can give at most {ke:.0f} kW at normal idle and {ke_r:.0f} kW with idle raised "
          f"(the bleed aircraft, propped up by its own bleed, could take {kb:.0f} kW).",
          f"max_shaft_kw(0) should be 200 and max_shaft_kw(0, True) 400; you got {ke:.0f} and {ke_r:.0f}.")
    fuel_r = bench9("id", 0, 9, 359, True)["fuel"] / bench9("id", 0, 9, 359)["fuel"] - 1
    print(f"  Raised idle: {se_r:.1f} points, and descent fuel up {100 * fuel_r:.0f}%.")

    def waterfall(ax, steps, title):
        level, xs = 0.0, np.arange(len(steps) + 1)
        for i, (lab, d) in enumerate(steps):
            col = C.ink3 if i == 0 else (C.cold if d > 0 else C.hot)
            ax.bar(i, d, bottom=level, color=col, width=0.62)
            ax.text(i, max(level, level + d) + 0.5, (f"{d:+.1f}" if i else f"{d:.0f}").replace("-", "−"), ha="center", color=C.ink2, fontsize=10)
            level += d
        ax.bar(len(steps), level, color=C.ink if level >= MIN_SM else C.accent, width=0.62)
        ax.text(len(steps), level + 0.5, f"{level:.1f}", ha="center", color=C.ink, fontsize=10.5, fontweight="bold")
        limit_line(ax, y=MIN_SM)
        ax.set_xticks(xs, [s[0] for s in steps] + ["left"], rotation=15)
        ax.set(ylim=(0, 26), ylabel="surge margin (points)", title=title)

    fig, (a, b) = plt.subplots(1, 2, figsize=(12.5, 4.8), sharey=True)
    waterfall(a, [("idle", 14.0), ("cabin bleed", 4.2), ("anti-ice bleed", 3.0), ("electrics", -2.7)], "Bleed aircraft")
    waterfall(b, [("idle", 14.0), ("cabin motors", -0.27), ("wing heat", -4.5), ("electrics", -6.0), ("raise idle", 6.0)],
              "More-electric aircraft (idle raised)")
    label_end(a, 0.6, MIN_SM + 0.8, "8-point floor", color=C.accent_text)
    show()

# %% [markdown]
# **Teacher's notes.** The bleed aircraft ends at about **18.5 points**: its own bleed *props up* the margin its electrics take away.
# The more-electric aircraft at the same moment is at about **3.2 points**, far under the floor, because every one of its loads now
# comes off the core shaft at the moment that shaft makes the least power (Stop 9's "same toaster, twenty-five times the burden").
# The shaft can give at most 200 kW at normal idle; raising idle buys 6 points and lifts that to 400 kW, so 359 kW just fits, at
# about 9 points, and **descent fuel goes up by about a fifth** (bench 9's raised idle at 25% on top). So the bill does arrive:
# not at cruise, where the electric aircraft wins, but at idle, where it loses margin. That's why the 787 and other more-electric
# designs raise idle with electrical load, why engine makers look at taking power from the **low-pressure** spool (which has
# margin to spare at idle), and why "turbine electrified energy management" (moving power between spools, or from a battery, during
# transients) is an active research topic. A PhD-level question to take away: with a battery covering the first 30 s of a slam,
# how much lower could idle be?

# %% [markdown]
# ## What you can now do
#
# Turn a cabin's fresh-air rule into a bleed fraction and a power; compare bleed with an electric supply honestly, including
# ram drag; keep a fuel ledger for a flight; and build an idle surge-margin budget and say which design runs out first, and what
# it costs to fix.
#
# **Go deeper.** P. P. Walsh & P. Fletcher, *Gas Turbine Performance* (2nd ed., Blackwell, 2004), ch. 5 to 7 (bleed and power
# offtake); I. Moir & A. Seabridge, *Aircraft Systems* (3rd ed., Wiley), pneumatic and electrical chapters; M. Sinnett, "787 no-bleed
# systems", *Boeing AERO* Q4 2007; NASA Glenn Research Center publications on turbine electrified energy management (2017 onwards).
# Rules: 14 CFR 25.831 (ventilation). Next: **Exercise 2** (what that surge margin is protecting you from).

# %%
summary()
finish()
