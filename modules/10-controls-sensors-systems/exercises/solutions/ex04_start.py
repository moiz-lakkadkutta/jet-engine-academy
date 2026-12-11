# %% [markdown]
# # Exercise 4 · The start window · WORKED SOLUTION
# **Module 10 · Intermediate · about 45 minutes · concept k8**
#
# The complete version, with **Teacher's notes** after each task. If you haven't tried `../ex04_start.ipynb` yet,
# do that first; this will mean far more afterwards.

# %%
"""Exercise 4: The start window (k8).

Goal: understand, map and protect an engine start.
You'll learn: torque balance on a spool, maximum motoring and self-sustaining speeds, why early fuel is hot fuel,
              how the start window narrows on bad days, and start-abort logic as a state machine.
Time: about 45 min. Prerequisites: k4 (Exercise 3 helps but isn't needed).
Run: as a notebook, or `python ex04_start.py`. Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE.parent))

import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import brentq
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "brentq(f, a, b) finds where f crosses zero between a and b (f(a) and f(b) must have opposite signs). "
       "Maximum motoring: f(n) = starter_torque(n, scen) + drag_torque(n), between 0.05 and 0.6. "
       "Self-sustaining: f(n) = lit_torque(n, scen), between 0.2 and 0.6.",
    2: "One line: [start(fuel_at=f)['peak'] for f in speeds]. start() returns a dict; 'peak' is the highest EGT in °C.",
    3: "The high end is max_motoring_speed(scen): fuel can't go in at a speed the starter never reaches. For the low end, "
       "brentq(lambda f: start(scen, fuel_at=f)['peak'] - LIMIT, 0.10, hi - 0.003, xtol=1e-4).",
    4: "Check three things in order and return the first that's true. Hot: obs['egt'] > obs['limit']. "
       "Wet: fuel on, not lit, obs['fuel_time'] > 15. Hung: lit, obs['n2'] < 59 and obs['dn2dt'] < 0.05 for 10 s in a row: "
       "add 0.1 to mem['slow'] each call while that holds, set it back to 0 when it doesn't, and return 'hung' at 10.",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The model: a tug of war on one shaft
#
# Speed changes when the torques on the core shaft don't balance: `J dN/dt = T_starter + T_engine`.
#
# - **The starter** is a small air turbine blown by the APU. It's strongest at standstill and fades to nothing at 60% N2:
#   `T_starter = 63.6 · p · (1 − N/0.60)`, with `p` the air supply (1 normal, 0.7 weak).
# - **The unlit engine is a brake**: air churning through a compressor that isn't being paid for. It grows with speed squared:
#   `T_drag = −(8 + 330 N²)`.
# - **The lit engine** adds turbine torque. It's still a net brake at low speed, crosses zero at the **self-sustaining speed**,
#   and is positive above it (a table, as on the page). On a hot, high airfield the thin hot air makes it weaker (`shift = −6`)
#   and every start hotter (+60 °C).
# - **The flame temperature** depends on fuel per kilogram of air. Light it at low speed, with little air, and it's hot:
#   `T_gas = 330 + 330 · (0.25/N)^1.5` (+ the hot-day 60 °C). The EGT probe follows with a 1.2 s lag.
#
# My start sequence in `start()`: starter air on; igniters on at 16% N2; fuel (and igniters) on at `fuel_at`; light-off 2 s after
# fuel meets a spark above 10% N2; starter out at 56% N2 (50% on the tired engine); idle at 59.5%. It also calls your abort logic
# every 0.1 s in Task 4. You don't need to change it. Scenarios: `normal`, `weak` (weak starter air), `hot` (hot and high),
# `tired` (a worn engine that runs out of puff above 33% N2) and `dead` (a dead igniter).

# %%
LIMIT = 725          # start EGT limit, °C (CFM56-7B type certificate)
START_N = np.array([.10, .15, .25, .35, .40, .50, .56, .60, .70])    # lit engine's net torque table: speed (fraction)
START_T = np.array([-36, -30, -14, -2, 4, 14, 18, 20, 22])            # ... and torque (model units)
SCEN = {
    "normal": dict(name="Normal day", p=1.0, shift=0, add=0),
    "weak":   dict(name="Weak starter air", p=0.7, shift=0, add=0),
    "hot":    dict(name="Hot and high airport", p=1.0, shift=-6, add=60),
    "tired":  dict(name="Tired engine", p=1.0, shift=0, add=0, tired=True),
    "dead":   dict(name="Dead igniter", p=1.0, shift=0, add=0, dead=True),
}
J = 1500.0           # spool inertia (model units)


def starter_torque(n, scen="normal"):
    return 63.6 * SCEN[scen]["p"] * np.maximum(0.0, 1 - n / 0.60)


def drag_torque(n):
    return -(8 + 330 * n * n)


def lit_torque(n, scen="normal", phi=1.0):
    return np.interp(n, START_N, START_T) + SCEN[scen]["shift"] + (phi - 1) * 8 * n


def start(scen="normal", fuel_at=0.25, logic=None, T=90.0, dt=0.01, limit=LIMIT):
    """Simulate one start for T seconds. Returns a dict with arrays t (s), n (N2 %), egt (°C) and:
    peak (°C), light_t and idle_t (s or None), events [(name, time)], result ('idle', 'hot', 'hung', 'wet' or None),
    aborted (your logic's verdict or None).
    logic(obs, mem) is your abort logic (Task 4), called every 0.1 s. obs has t, n2 (%), egt (°C), dn2dt (%/s), lit,
    fuel_on, fuel_time (s since fuel on) and limit; mem is a dict you may use to remember things between calls."""
    sc = SCEN[scen]
    n, egt, phi, spike = 0.0, 20.0, 1.0, 0.0
    lit, starter, ign, fuel, cut = False, True, False, False, False
    ign_t = pooled = fuel_t = t = last = 0.0
    cutout = 0.50 if sc.get("tired") else 0.56
    res, light_t, idle_t, mem, events = None, None, None, {}, []
    N = int(round(T / dt))
    H = {k: np.empty(N) for k in ("t", "n", "egt")}
    for k in range(N):
        # my sequence: igniters at 16%, fuel (with igniters) at fuel_at
        if res is None:
            if n >= 0.16 and not ign and not cut:
                ign = True
            if n >= fuel_at and not fuel and not lit:
                fuel = ign = True
                events.append(("fuel on", t))
        # torques
        st = starter_torque(n, scen) if (starter and not cut) else 0.0
        if not lit:
            te = drag_torque(n) if n > 1e-4 else 0.0
        else:
            te = lit_torque(n, scen, phi)
            if sc.get("tired") and n > 0.33:
                te = min(te, -5 + (phi - 1) * 8 * n)        # the tired engine runs out of puff
            if n >= 0.60:
                te = min(te, 0.0)                             # idle governor
            if n < 0.10:
                te = min(te, drag_torque(n))
        n = max(0.0, n + (st + te) / J * dt)
        if starter and not cut and n >= cutout:
            cut = True
            events.append(("starter out", t))
        # fuel, spark, light-off
        if fuel:
            fuel_t += dt
        if fuel and ign and n >= 0.10 and not lit and not sc.get("dead"):
            ign_t += dt
        if fuel and not lit and not (ign and n >= 0.10 and not sc.get("dead")):
            pooled += dt                                      # fuel collecting with no flame
        if not lit and ign_t >= 2.0:
            lit, light_t = True, t
            events.append(("light-off", t))
            if pooled > 6:
                spike = 250                                   # the pooled fuel goes up at once
        if lit and not fuel:
            lit = False
        gas = 330 + sc["add"] + 330 * phi ** 1.5 * (0.25 / max(n, 0.10)) ** 1.5 if lit else 20.0
        egt += (gas - egt) * dt / (1.2 if lit else 6.0)
        if spike > 0:
            spike = max(0.0, spike - spike * dt / 3 - dt)
        acc = (n - last) / dt
        last = n
        if sc.get("tired") and lit and n > 0.33 and acc * 100 < 0.4:
            phi = min(1.6, phi + 0.04 * dt)                   # my schedule adds fuel to make it accelerate
        if lit and idle_t is None and n >= 0.595:
            idle_t = t
            events.append(("idle", t))
        # your abort logic, every 0.1 s
        if logic is not None and res is None and k % 10 == 0:
            obs = dict(t=t, n2=100 * n, egt=egt + spike, dn2dt=100 * acc, lit=lit, fuel_on=fuel,
                       fuel_time=fuel_t, limit=limit)
            verdict = logic(obs, mem)
            if verdict:
                res = verdict
                events.append(("abort: " + verdict, t))
                fuel = ign = lit = False                       # fuel and igniters off ...
                starter, cut, ign_t = True, False, 0.0         # ... and keep motoring to cool it
        H["t"][k], H["n"][k], H["egt"][k] = t, 100 * n, egt + spike
        t += dt
    H.update(peak=float(H["egt"].max()), light_t=light_t, idle_t=idle_t, events=events,
             result=res or ("idle" if idle_t is not None else None), aborted=res)
    return H


def plot_start(ax, r, title, egt_col=None):
    """Speed and EGT against time on one axis, the module's way (EGT orange, N2 x 10 in ink)."""
    ax.plot(r["t"], r["egt"], color=egt_col or C.hot, lw=2)
    ax.plot(r["t"], r["n"] * 10, color=C.ink, lw=1.8)
    limit_line(ax, y=LIMIT)
    groups = []                                   # events closer than 4 s share one label
    for name, t in r["events"]:
        ax.axvline(t, color=C.ink3, lw=0.8, ls=":")
        if groups and t - groups[-1][1] < 4:
            groups[-1][0].append(name)
        else:
            groups.append(([name], t))
    for names, t in groups:
        ax.text(t + 0.6, 960, " · ".join(names), color=C.accent_text if any(n.startswith("abort") for n in names) else C.ink2,
                fontsize=9.5, rotation=90, va="top", bbox=dict(facecolor=C.panel, edgecolor="none", pad=1.5, alpha=0.9))
    label_end(ax, r["t"][-1] + 1, r["egt"][-1], "EGT", color=C.hot)
    label_end(ax, r["t"][-1] + 1, r["n"][-1] * 10, "N2 x 10", color=C.ink)
    ax.set(xlabel="time (s)", ylabel="°C  ·  N2 (%) x 10", ylim=(0, 1000), xlim=(0, r["t"][-1] * 1.14), title=title)

# %% [markdown]
# ## Task 1 · The tug of war
#
# *Everyday version: pushing a child on a swing that's getting heavier the faster it goes. At some speed your push only just
# matches the drag and you can't go faster however long you push. That's the starter's* **maximum motoring speed**.
#
# Use `scipy.optimize.brentq` to find two speeds (as fractions, not %):
# 1. `max_motoring_speed(scen)`: where starter torque equals the unlit drag. Fuel can't go in at a speed you never reach.
# 2. `self_sustaining_speed(scen)`: where the **lit** engine's own torque crosses zero. Below it the starter must keep helping.

# %%
# TASK 1
def max_motoring_speed(scen="normal"):
    return brentq(lambda n: starter_torque(n, scen) + drag_torque(n), 0.05, 0.6)


def self_sustaining_speed(scen="normal"):
    return brentq(lambda n: lit_torque(n, scen), 0.2, 0.6)

# %%
with task(1, "maximum motoring and self-sustaining speeds"):
    mm, mw, ss = max_motoring_speed("normal"), max_motoring_speed("weak"), self_sustaining_speed("normal")
    check(abs(mm - 0.280) < 0.002 and abs(mw - 0.239) < 0.002,
          f"maximum motoring {mm * 100:.1f}% N2 with good air, {mw * 100:.1f}% with weak air (the page: about 28% and 24%).",
          f"you got {mm * 100:.1f}% and {mw * 100:.1f}%; expected about 28% and 24%. Starter + drag = 0 (drag is negative).")
    check(abs(ss - 0.367) < 0.003,
          f"the lit engine carries itself from {ss * 100:.1f}% N2 (the page: about 37%).",
          f"you got {ss * 100:.1f}%; expected about 37%.")
    nn = np.linspace(0, 0.7, 300)
    fig, ax = plt.subplots(figsize=(9.5, 4.8))
    ax.axvspan(0, 16, color=C.accent, alpha=0.07, lw=0)
    ax.text(1, -35, "too early: hot", color=C.accent_text, fontsize=10.5)
    ax.plot(nn * 100, starter_torque(nn), color=C.cold, lw=2.2)
    ax.plot(nn * 100, starter_torque(nn, "weak"), color=C.cold, lw=1.4, ls="--")
    ax.plot(nn * 100, -drag_torque(nn), color=C.ink2, lw=1.8, ls=(0, (4, 3)))
    lt = np.where(nn >= 0.10, lit_torque(nn), np.nan)
    ax.plot(nn * 100, lt, color=C.hot, lw=2.2)
    ax.axhline(0, color=C.ink3, lw=0.8)
    ax.plot([mm * 100, mw * 100], [starter_torque(mm), starter_torque(mw, "weak")], "o", color=C.ink, ms=7)
    label_end(ax, mm * 100 + 1.5, starter_torque(mm) + 4, f"max motoring {mm * 100:.0f}%", color=C.ink)
    label_end(ax, mw * 100 + 1, 8, f"weak air {mw * 100:.0f}%", color=C.ink2)
    ax.plot(ss * 100, 0, "o", color=C.hot, ms=8)
    label_end(ax, ss * 100 + 1.5, -6, f"carries itself from {ss * 100:.0f}%", color=C.hot)
    label_end(ax, 2, 71, "starter", color=C.cold)
    label_end(ax, 48, 101, "drag if unlit (shown positive)", color=C.ink2, ha="right")
    label_end(ax, 61, 24, "lit engine", color=C.hot)
    ax.set(xlabel="core speed N2 (%)", ylabel="torque (model units)", xlim=(0, 72), ylim=(-40, 110),
           title="The tug of war on the core shaft")
    show()

# %% [markdown]
# **Teacher's notes.** Maximum motoring is a quadratic, so you could solve it by hand: `330 N² + (63.6/0.6) N + 8 − 63.6 = 0` gives
# `N = 0.280`. With weak air (`p = 0.7`) it falls to 0.239: no amount of patience gets a weak starter past 24%. The self-sustaining
# speed, 36.7%, is where the lit engine's net torque crosses zero; between light-off and there, the starter and the flame pull
# together. On a hot, high day the lit curve drops by 6 units and the crossing moves to 42%: the starter must help for longer.
# The starter cuts out at 56%, not 37%, because there's a margin to give the engine a brisk, not marginal, acceleration (and by
# 56% the starter's own torque has faded to almost nothing anyway: look at the blue line).

# %% [markdown]
# ## Task 2 · Is earlier fuel a faster start?
#
# Predict first: if I add fuel at 12% N2 instead of 25%, will the start be (a) faster, (b) about as fast but much hotter, or
# (c) cooler?
#
# Write `peak_sweep(speeds)` that runs `start(fuel_at=f)` for each fuel-on speed `f` and returns the list of peak EGTs.

# %%
SPEEDS = [0.12, 0.15, 0.18, 0.22, 0.25]


# TASK 2
def peak_sweep(speeds):
    return [start(fuel_at=f)["peak"] for f in speeds]

# %%
with task(2, "peak EGT against fuel-on speed"):
    peaks = peak_sweep(SPEEDS)
    expect = [762.5, 688.7, 634.8, 583.4, 555.5]
    check(np.allclose(peaks, expect, atol=3),
          "peaks " + ", ".join(f"{f * 100:.0f}% → {p:.0f} °C" for f, p in zip(SPEEDS, peaks)) + ".",
          f"you got {np.round(peaks, 0)}; expected about {expect}.")
    runs = [start(fuel_at=f) for f in (0.12, 0.25)]
    print(f"  Idle reached at {runs[0]['idle_t']:.1f} s (fuel at 12%) and {runs[1]['idle_t']:.1f} s (fuel at 25%).")
    fig, (a, b) = plt.subplots(1, 2, figsize=(12.5, 4.6))
    for r, col, lab, xy in [(runs[0], C.hotter, "fuel at 12%", (11, 805)), (runs[1], C.hot, "fuel at 25%", (20, 640))]:
        a.plot(r["t"], r["egt"], color=col, lw=2)
        a.plot(r["t"], r["n"] * 10, color=col, lw=1.2, ls=":")
        label_end(a, xy[0], xy[1], f"{lab}: peak {r['egt'].max():.0f} °C", color=col)
    limit_line(a, y=LIMIT)
    a.set(xlabel="time (s)", ylabel="EGT (°C)  ·  dotted: N2 (%) x 10", ylim=(0, 900), xlim=(0, 60),
          title="Earlier fuel: barely faster, much hotter")
    b.plot(np.array(SPEEDS) * 100, peaks, "o-", color=C.hot, lw=2, ms=8)
    limit_line(b, y=LIMIT)
    label_end(b, 18.5, LIMIT + 10, "start EGT limit 725 °C", color=C.accent_text)
    b.set(xlabel="fuel-on speed (% N2)", ylabel="peak EGT (°C)", ylim=(500, 800), title="Patience protects the turbine")
    show()

# %% [markdown]
# **Teacher's notes.** Answer to the prediction: (b). Fuel at 12% reaches idle at about 34 s; fuel at 25% at about 37 s. Three
# seconds quicker, and **207 °C hotter** (762 against 555 °C), 37 °C over the limit. Why: at 12% the core passes roughly half the
# air it does at 25%, and the temperature rise of a flame goes with fuel per kilogram of air (`ΔT ≈ f/a × LHV/c_p`, the page's
# worked example). The time barely changes because what sets the time is the torque budget above light-off, not when the
# flame started. On a real engine a hot start is an inspection and, if bad enough, a turbine.

# %% [markdown]
# ## Task 3 · Map the window
#
# The **start window** is the range of fuel-on speeds that gives a start under the limit:
# - its **top** is the maximum motoring speed (you can't add fuel at a speed you never reach);
# - its **bottom** is the fuel-on speed where the peak EGT just touches 725 °C.
#
# Write `start_window(scen)` returning `(bottom, top)` as fractions. Find the bottom with `brentq` on `peak − LIMIT`. Then look
# at the picture: how does the window change on a hot, high day, and with weak starter air?

# %%
# TASK 3
def start_window(scen="normal"):
    hi = max_motoring_speed(scen)
    lo = brentq(lambda f: start(scen, fuel_at=f)["peak"] - LIMIT, 0.10, hi - 0.003, xtol=1e-4)
    return lo, hi

# %%
with task(3, "the start window"):
    W = {sc: start_window(sc) for sc in ("normal", "hot", "weak")}
    check(abs(W["normal"][0] - 0.134) < 0.004 and abs(W["normal"][1] - 0.280) < 0.002,
          f"normal day: fuel between {W['normal'][0] * 100:.1f}% and {W['normal'][1] * 100:.1f}% N2.",
          f"normal-day window should be about 13.4% to 28.0%; you got {np.round(np.array(W['normal']) * 100, 1)}.")
    check(W["hot"][0] > W["normal"][0] + 0.03 and W["weak"][1] < W["normal"][1] - 0.03,
          f"hot and high: {W['hot'][0] * 100:.1f}% to {W['hot'][1] * 100:.1f}%. Weak air: {W['weak'][0] * 100:.1f}% to "
          f"{W['weak'][1] * 100:.1f}%. The window shrinks from both ends.",
          "the hot-day window should start higher and the weak-air window should end lower than the normal one.")
    fig, ax = plt.subplots(figsize=(9.5, 3.8))
    for i, sc in enumerate(("normal", "hot", "weak")):
        lo, hi = W[sc]
        ax.barh(i, (hi - lo) * 100, left=lo * 100, height=0.5, color=C.fuel, alpha=0.85)
        ax.barh(i, (lo - 0.10) * 100, left=10, height=0.5, color=C.accent, alpha=0.25)
        ax.text(lo * 100 - 0.3, i, "too hot", color=C.accent_text, ha="right", va="center", fontsize=10)
        ax.text((lo + hi) * 50, i, f"{lo * 100:.1f} to {hi * 100:.1f}%", color=C.bg, ha="center", va="center",
                fontsize=10.5, fontweight="bold")
        ax.text(hi * 100 + 0.4, i, "starter can't reach", color=C.ink3, va="center", fontsize=10)
    ax.set_yticks(range(3), [SCEN[s]["name"] for s in ("normal", "hot", "weak")])
    ax.invert_yaxis()
    ax.set(xlabel="fuel-on speed (% N2)", xlim=(4, 40), title="The start window: where fuel may go in")
    show()

# %% [markdown]
# **Teacher's notes.** Normal day: **13.4% to 28.0%**. Hot and high: about **17.4% to 28.0%**: the starter is just as strong, but
# every start runs 60 °C hotter, so you must wait for more air. Weak starter air: about **18.3% to 23.9%**: the top falls because
# the starter can't spin as fast, *and* the bottom rises because the engine accelerates more slowly after light-off and spends
# longer at low, hot speeds. A weak air cart on a hot, high airfield can close the window completely; then the only answers are
# more air (another cart, or the other engine's bleed for a cross-bleed start) or accepting the risk. That's why a real start
# schedule isn't a fixed speed: I pick the fuel-on point from the measured air supply and the day's temperature.

# %% [markdown]
# ## Task 4 · Write my abort logic
#
# *Everyday version: a smoke alarm, a timer and a "is the kettle actually heating?" check. Each watches for one way the
# start can go wrong, and the first one to fire stops everything.*
#
# On every start I watch for three failures and, if one happens, cut fuel and igniters and keep the starter turning to blow out
# fuel and cool the engine:
#
# | Verdict | What I see | Rule (ours) |
# |---|---|---|
# | `'hot'` | EGT over the limit | `egt > limit` |
# | `'wet'` | fuel flowing, no flame | fuel on, not lit, for more than 15 s |
# | `'hung'` | lit but not accelerating | lit, below 59% N2, `dn2dt < 0.05` %/s, for 10 s in a row |
#
# Write `abort_logic(obs, mem)`: return `'hot'`, `'wet'` or `'hung'` to abort, or `None` to carry on. It's called every 0.1 s;
# use `mem` (a dict that survives between calls) to time the "10 s in a row". The check runs four starts: a normal one (must
# **not** abort), fuel at 12% (hot), the tired engine (must be caught as hung **before** it overheats) and the dead igniter (wet).

# %%
# TASK 4
def abort_logic(obs, mem):
    if obs["egt"] > obs["limit"]:
        return "hot"
    if obs["fuel_on"] and not obs["lit"] and obs["fuel_time"] > 15:
        return "wet"
    if obs["lit"] and obs["n2"] < 59 and obs["dn2dt"] < 0.05:
        mem["slow"] = mem.get("slow", 0.0) + 0.1
        if mem["slow"] >= 10 - 1e-9:
            return "hung"
    else:
        mem["slow"] = 0.0
    return None

# %%
with task(4, "the abort state machine"):
    cases = [("normal", 0.25, "idle"), ("normal", 0.12, "hot"), ("tired", 0.25, "hung"), ("dead", 0.25, "wet")]
    runs = {(sc, f): start(sc, fuel_at=f, logic=abort_logic, T=100) for sc, f, _ in cases}
    for sc, f, want in cases:
        r = runs[(sc, f)]
        print(f"  {SCEN[sc]['name']:17s} fuel at {f * 100:.0f}%: {str(r['result']):5s} (want {want}), peak {r['peak']:.0f} °C")
    bad = [(sc, f, want, runs[(sc, f)]["result"]) for sc, f, want in cases if runs[(sc, f)]["result"] != want]
    check(not bad, "all four verdicts right.",
          f"{SCEN[bad[0][0]]['name']} with fuel at {bad[0][1] * 100:.0f}% should end '{bad[0][2]}', got '{bad[0][3]}'." if bad else "")
    tired = runs[("tired", 0.25)]
    check(tired["peak"] < LIMIT,
          f"the tired engine was caught at {dict((e, t) for e, t in tired['events'])['abort: hung']:.0f} s, "
          f"with EGT {tired['peak']:.0f} °C at its highest: no damage.",
          f"the tired engine reached {tired['peak']:.0f} °C before you stopped it. Catch the hang sooner.")
    unguarded = start("tired", T=100)
    fig, axs = plt.subplots(2, 2, figsize=(12.5, 7.4))
    for ax, (sc, f, want) in zip(axs.flat, cases):
        plot_start(ax, runs[(sc, f)], f"{SCEN[sc]['name']}, fuel at {f * 100:.0f}% → {runs[(sc, f)]['result']}")
    axs[1, 0].plot(unguarded["t"], unguarded["egt"], color=C.hot, lw=1.2, ls="--", alpha=0.7)
    label_end(axs[1, 0], 70, unguarded["egt"][7000] + 25, "without you", color=C.hot)
    show()

# %% [markdown]
# **Teacher's notes.** The order matters: check *hot* first, because it's the one that costs a turbine. Our hot rule fires at the
# limit, so the peak just touches 725 °C; real controls also watch the *rate* of EGT rise and abort earlier when the trend says the
# limit will be crossed (try adding `egt > 650 and rising faster than 60 °C/s`). The tired engine is the subtle case: it lights,
# accelerates, loses the starter at 50% and then quietly decelerates while my schedule keeps adding fuel. Your 10-second rule
# catches it at about 50 s with EGT around 540 °C, and motoring then cools it; without it (the dashed line) the EGT keeps
# climbing, past 690 °C by 100 s and on towards the limit, while the speed sags. The page's Auto mode uses 20 s, a more conservative choice against false aborts on a slow but healthy start. That's the
# real design trade-off of every abort rule: **too eager and you abort good starts, too patient and you cook a turbine.**
# Real FADECs also count the wet start's pooled fuel, switch to the other igniter after a no-light (the page's "dead igniter"
# scenario does), and enforce a dry-motoring time before the next attempt.

# %% [markdown]
# ## What you can now do
#
# Read a start's torque balance; find the motoring and self-sustaining speeds; explain why early fuel is hot fuel with your own
# numbers; map the start window and say how weather and air supply move it; and write, test and defend a start-abort rule.
#
# **Go deeper.** P. P. Walsh & P. Fletcher, *Gas Turbine Performance* (2nd ed., Blackwell, 2004), ch. 9 "Starting"; U.
# Linke-Diesinger, *Systems of Commercial Turbofan Engines*, ch. on starting and ignition; Rolls-Royce, *The Jet Engine*,
# "Starting and ignition". For bowed-rotor starts on modern high-pressure-ratio engines, look up the motoring phase added to the
# PW1100G and LEAP start sequences. Next: **Exercise 1** (tune the idle governor this start hands over to).

# %%
summary()
finish()
