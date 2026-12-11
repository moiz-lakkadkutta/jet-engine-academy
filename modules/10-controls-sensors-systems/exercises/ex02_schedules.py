# %% [markdown]
# # Exercise 2 · Slam without surge
# **Module 10, Controls, sensors & engine systems · Advanced · about 75 minutes · concept k2 (needs k1, m4)**
#
# > *Cruise control doesn't floor the pedal when you ask for 70. It speeds up as fast as is sensible, and it will not
# > pass the limit however hard you press. The engine's computer is that, with five limits at once.*
#
# The pilot slams the thrust lever from idle to take-off. If the computer simply obeyed its speed loop, it would throw
# the fuel valve wide open. Extra fuel makes hot, puffy gas that can't squeeze through the turbine fast enough; pressure
# backs up into the compressor; the airflow breaks down and reverses with a bang. That's a **surge**.
#
# So the computer carries a **ceiling** (the most fuel the compressor can stand at each speed) and a **floor** (cutting
# fuel too fast blows the flame out). Every moment it takes **the lowest of the ceilings, then the highest of the floors**.
# That one line is the heart of nearly every engine control ever flown, and you're about to write it.
#
# **What you'll be able to do by the end**
# - read a fuel/P3 map: running line, surge line, flame-out line, the mid-speed "pinch";
# - write the min-max selector and watch which limit is "driving" during a slam;
# - design an acceleration schedule with an optimiser, and put a price (in seconds) on a surge margin;
# - explain why fuel is scheduled **divided by compressor pressure**, by breaking a schedule that isn't;
# - build an N-dot (acceleration) controller and see what it buys and what it costs on a tired engine.
#
# Cells marked `# TASK n` are yours. `hint(n)` prints a hint.
#
# > **Stuck for more than 15 minutes? The worked solution is in `solutions/`. Try the hint first.**

# %%
"""Exercise 2: Slam without surge (k2).

Goal: protect a compressor during a slam acceleration with schedules and a min-max selector.
You'll learn: fuel/P3 maps, min-max selection, schedule optimisation with margins, why ratio units
              work at any altitude, N-dot control.
Time: about 75 min. Prerequisites: k1 (Exercise 1), m4 (compressor maps and surge).
Run: as a notebook, or `python ex02_schedules.py`. Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE))

import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import linprog, minimize
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "Loop (or use a list comprehension) over N2_GRID: ru_ss(n), ru_surge(n, 1.0), ru_surge(n, 0.92), ru_fo(n). "
       "The model functions take one number at a time.",
    2: "One line: max(min(gov, acc, n2max), dec, wmin).",
    3: "run() returns a dict; r['t95'] is the time to 95% N1 (None if never) and r['surged'] says whether it surged. "
       "For the limiter-off run pass limiter=False.",
    4: "Each handle pulls the schedule up only near its own speed: column i of the interpolation matrix A is "
       "np.interp(N2_FINE, PTS, e_i) where e_i is the i-th unit vector. Then 'A @ h <= bound' is linear: linprog "
       "maximising sum(h) (minimise -sum(h)) with bounds 1.0 to 1.6 gets you there.",
    5: "A plain schedule ignores pressure: return 1.38 * wf_ss(c['n2']) (kg/s from a sea-level table).",
    6: "Target acceleration: KA * 0.25 * wf_ss(n2). Feed-forward fuel: delta * (wf_ss(n2) + target / KA). "
       "Add an integral I (kept in c['mem']) of (target - c['ndot']) with gain about 2, and return the smaller of that "
       "and the backup ceiling 1.38 * ru_ss(n2) * c['p3'].",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## Our engine (the module's model, §5)
#
# A simplified model tuned to behave like a 737/A320-size engine. Real engine models have hundreds of terms; this one has
# the handful that matter here. `n2` is core speed as a fraction (0.60 ground idle, 1.00 take-off).
#
# | Quantity | Formula (with `s = (n2 − 0.60)/0.40`) | Idle | Take-off |
# |---|---|---|---|
# | Fuel to hold speed | `wf_ss = 0.11 + 0.25 s + 0.84 s²` kg/s | 0.11 | 1.20 |
# | Compressor delivery pressure | `p3_ss = 4 + 26 s^1.6` bar | 4 | 30 |
# | "Ratio units" (fuel per bar) | `ru_ss = wf_ss / p3_ss` | 0.0275 | 0.0400 |
#
# **Spool dynamics in one sentence:** extra fuel above what holds the speed is what accelerates it:
# `dn2/dt = 0.6 · (wf − wf_ss(n2))`.
#
# **Boundaries** on the map of `ru = wf/P3` against `n2`: surge at `ru_ss·(1.50 − 0.12·exp(−((n2−0.78)/0.08)²))·det`
# (`det` = 1 new, 0.92 worn; the dip at 78% is the mid-speed **pinch**), flame-out at `0.45·ru_ss`.
#
# The simulator is given. Read `run()`'s docstring; you'll call it a lot.

# %%
KA = 0.6


def s_of(n2):
    return (n2 - 0.60) / 0.40


def wf_ss(n2):
    s = s_of(n2)
    return 0.11 + 0.25 * s + 0.84 * s * s


def p3_ss(n2):
    s = max(s_of(n2), 0.0)
    return 4 + 26 * s ** 1.6


def ru_ss(n2):
    return wf_ss(n2) / p3_ss(n2)


def n1_ss(n2):
    s = max(s_of(n2), 0.0)
    return 0.2 + 0.8 * s ** 1.3


def egt_ss(n2):
    return 420 + 480 * s_of(n2)


def ru_surge(n2, det=1.0):
    return ru_ss(n2) * (1.5 - 0.12 * np.exp(-((n2 - 0.78) / 0.08) ** 2)) * det


def ru_fo(n2):
    return 0.45 * ru_ss(n2)


def ratio_schedule(mult):
    """Acceleration ceiling as a multiple of the running line, in ratio units: wf = mult(n2) * ru_ss(n2) * P3.
    mult is one number, or five handles at N2 = 60, 70, 80, 90, 100% (linearly interpolated)."""
    if np.isscalar(mult):
        return lambda c: mult * ru_ss(c["n2"]) * c["p3"]
    pts, m = np.array([0.6, 0.7, 0.8, 0.9, 1.0]), np.asarray(mult, float)
    return lambda c: np.interp(c["n2"], pts, m) * ru_ss(c["n2"]) * c["p3"]


def no_selector(gov, acc, n2max, dec, wmin):
    """Placeholder until you write task 2: obey the speed loop only."""
    return gov


def run(accel=None, selector=None, dec=0.60, det=1.0, need=1.0, delta=1.0, limiter=True,
        n2_0=0.60, target=1.0, T=15.0, dt=0.005):
    """Slam (or chop) from n2_0 to target at t = 0 and simulate T seconds.

    accel    : acceleration-ceiling law, a function of a context dict c (keys: n2, p3, ndot, dt, delta, mem, t, wf)
               returning kg/s. Default: ratio_schedule(1.38).
    selector : f(gov, acc, n2max, dec, wmin) -> fuel command (task 2). Default: your select_fuel if it exists.
    det      : surge-line factor (1 new, 0.92 worn).    need: fuel-need factor (1 new; a tired engine needs more).
    delta    : inlet pressure / sea-level pressure ("altitude"; 0.5 is roughly 18,000 ft).
    limiter  : False = speed loop only, clamped to 0.03..1.6 kg/s.
    Returns a dict of arrays t, n1, n2, wf, egt, ru, p3 and t95 (time to 95% N1, or None), surged, flameout, events.
    """
    accel = accel or ratio_schedule(1.38)
    if selector is None:
        selector = globals().get("select_fuel_ready", no_selector)
    n2 = n2_0; n1 = n1_ss(n2); wf = delta * need * wf_ss(n2); egt = egt_ss(n2); sf = 1.0
    surging, lit, lean, ndot = False, True, 0.0, 0.0
    events, mem = [], {}
    N = int(round(T / dt))
    H = {k: np.empty(N) for k in ("t", "n1", "n2", "wf", "egt", "ru", "p3")}
    for k in range(N):
        t = k * dt
        p3 = delta * p3_ss(n2) * sf
        gov = delta * (wf_ss(target) + 6.0 * (target - n2))            # speed loop: feed-forward + proportional
        c = dict(t=t, n2=n2, p3=p3, dt=dt, ndot=ndot, delta=delta, mem=mem, wf=wf)
        if not lit:
            cmd = 0.0
        elif limiter:
            n2max = delta * (wf_ss(1.05) + 6.0 * (1.05 - n2))           # overspeed governor at 105%
            cmd = selector(gov, accel(c), n2max, dec * ru_ss(n2) * p3, 0.03)
        else:
            cmd = min(max(gov, 0.03), 1.6)
        ru = wf / (delta * p3_ss(n2))                                    # where we sit on the map
        if lit and not surging and ru > ru_surge(n2, det):
            surging, sf = True, 0.45
            events.append(("surge", t))
        if surging and ru < 0.85 * ru_surge(n2, det):
            surging = False
        if not surging:
            sf += (1 - sf) * dt / 0.25
        if lit and ru < ru_fo(n2):
            lean += dt
            if lean > 0.1:
                lit = False
                events.append(("flame-out", t))
        else:
            lean = 0.0
        if lit:
            loss, drag = (0.3, 0.15) if surging else (1.0, 0.0)
            ndot = KA * (wf / delta - need * wf_ss(n2)) * loss - drag
            gas = egt_ss(n2) + 250 * (wf / (delta * need * wf_ss(n2)) - 1) + (150 if surging else 0)
        else:
            ndot, gas = -0.12, 200.0
        tau1 = 1.4 - 0.8 * min(max(s_of(n2), 0.0), 1.0)
        n1 += dt * (n1_ss(n2) - n1) / tau1
        n2 = max(n2 + dt * ndot, 0.45)
        wf += dt * (cmd - wf) / 0.05                                     # metering valve lag 50 ms
        egt += dt * (gas - egt) / (1.5 if lit else 3.0)                  # probe lag 1.5 s
        for key, v in zip(("t", "n1", "n2", "wf", "egt", "ru", "p3"), (t, n1, n2, wf, egt, ru, p3)):
            H[key][k] = v
    i = int(np.argmax(H["n1"] >= 0.95))
    H["t95"] = float(H["t"][i]) if H["n1"][i] >= 0.95 and n2_0 < target else None
    H["events"] = events
    H["surged"] = any(e[0] == "surge" for e in events)
    H["flameout"] = any(e[0] == "flame-out" for e in events)
    return H


N2_GRID = np.linspace(0.55, 1.05, 201)


def draw_map(ax, det_lines=(1.0, 0.92)):
    """The fuel/P3 map, drawn the module's way (ru x 1000 against N2 %)."""
    x = N2_GRID * 100
    ax.plot(x, [ru_ss(n) * 1e3 for n in N2_GRID], color=C.ink3, lw=1.3)
    label_end(ax, 105.5, ru_ss(1.05) * 1e3, "running line", color=C.ink3)
    for det in det_lines:
        y = [ru_surge(n, det) * 1e3 for n in N2_GRID]
        ax.plot(x, y, color=C.accent, ls="-" if det == 1 else (0, (5, 4)), lw=1.6)
        ax.fill_between(x, y, 75, color=C.accent, alpha=0.06 if det == 1 else 0.0, hatch=None)
        label_end(ax, 105.5, y[-1] + (1.5 if det == 1 else -1.5), {1.0: "surge (new)", 0.92: "surge (worn)"}.get(det, "surge (tired)"), color=C.accent_text)
    yfo = [ru_fo(n) * 1e3 for n in N2_GRID]
    ax.plot(x, yfo, color=C.cold, lw=1.5)
    ax.fill_between(x, 0, yfo, color=C.cold, alpha=0.06)
    label_end(ax, 105.5, yfo[-1], "flame-out", color=C.cold)
    ax.set(xlim=(55, 117), ylim=(0, 70), xlabel="core speed N2 (%)", ylabel="fuel / P3  (ratio units x 1000)")


def plot_slam(runs, title):
    """Map on the left, the tape (N1 and fuel against time) on the right. runs = [(result, label, colour), ...]"""
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4.6))
    draw_map(a)
    for r, lab, col in runs:
        a.plot(r["n2"] * 100, r["ru"] * 1e3, color=col, lw=1.8)
        if r["surged"]:
            i = int(np.argmax(r["t"] >= r["events"][0][1]))
            a.plot(r["n2"][i] * 100, min(r["ru"][i] * 1e3, 68), "X", color=C.accent, ms=11)
            label_end(a, r["n2"][i] * 100 + 1.5, 66, "SURGE", color=C.accent_text)
        b.plot(r["t"], r["n1"] * 100, color=col, lw=1.8)
        b.plot(r["t"], r["wf"] * 50, color=col, lw=1.1, ls=":")
        txt = f"{lab}: " + (f"95% N1 at {r['t95']:.1f} s" if r["t95"] else "never reaches 95%") + (" (SURGE)" if r["surged"] else "")
        b.plot([], [], color=col, label=txt)
    limit_line(b, y=95)
    b.set(xlabel="time (s)", ylabel="N1 (%)  ·  dotted: fuel x 50 (kg/s)", ylim=(0, 110))
    b.legend(loc="lower right")
    fig.suptitle(title, color=C.ink, fontsize=13, fontweight="bold")
    return fig

# %% [markdown]
# ## Task 1 · Draw the map
#
# *Everyday version: a cyclist's gears. Too high a gear for the hill (too much fuel for the speed) and your legs stall:
# that's surge. Too low and you spin out and lose the rhythm: that's flame-out. The running line is the gear you'd
# choose to hold a steady speed.*
#
# Fill `map_lines()` so it returns four arrays over `N2_GRID`: the running line, the surge line for a new engine,
# the surge line for a worn engine (`det = 0.92`), and the flame-out line, all in ratio units (kg/s per bar).
# Then find the speed where the new engine's **surge margin** (surge ÷ running − 1) is smallest.

# %%
# TASK 1
def map_lines():
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(1, "the fuel/P3 map"):
    ru_run, ru_new, ru_worn, ru_flame = map_lines()
    margin = ru_new / ru_run - 1
    pinch = N2_GRID[np.argmin(margin)]
    check(abs(pinch - 0.78) < 0.01 and abs(ru_run[np.argmin(abs(N2_GRID - 0.8))] - 0.0354) < 5e-4,
          f"the pinch is at {pinch * 100:.0f}% N2, where the new engine has only {margin.min() * 100:.0f}% margin.",
          "check your four arrays: at N2 = 0.80 the running line should be 0.0354 kg/s per bar.")
    fig, ax = plt.subplots(figsize=(9, 4.8))
    draw_map(ax)
    ax.annotate("the pinch", (78, ru_surge(0.78) * 1e3), xytext=(68, 60), color=C.ink2, fontsize=11,
                arrowprops=dict(arrowstyle="->", color=C.ink3))
    ax.set_title("The map every engine control lives on")
    show()

# %% [markdown]
# ## Task 2 · The min-max selector
#
# Five rules each say how much fuel they would allow:
#
# - **ceilings**: the speed governor `gov`, the acceleration schedule `acc`, the overspeed governor `n2max`;
# - **floors**: the deceleration schedule `dec` and the minimum flow `wmin` (keeps the flame alive).
#
# *Everyday version: five passengers each shouting "no faster than this!", and you obey the most cautious one;
# then two more shouting "no slower than this!", and you obey the most insistent of those.*
#
# Write `select_fuel` in one line.

# %%
# TASK 2
def select_fuel(gov, acc, n2max, dec, wmin):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(2, "the selector"):
    tests = [((2.0, 0.6, 1.5, 0.3, 0.03), 0.6), ((0.5, 0.9, 1.5, 0.3, 0.03), 0.5),
             ((0.05, 0.9, 1.5, 0.3, 0.03), 0.3), ((0.0, 0.0, 0.0, 0.0, 0.03), 0.03)]
    bad = [(a, e, select_fuel(*a)) for a, e in tests if abs(select_fuel(*a) - e) > 1e-12]
    check(not bad, "lowest of the ceilings, highest of the floors.",
          f"for inputs {bad[0][0] if bad else ''} expected {bad[0][1] if bad else ''}, got {bad[0][2] if bad else ''}.")
    select_fuel_ready = select_fuel       # run() now uses your selector

# %% [markdown]
# ## Task 3 · Slam it, with and without me
#
# Run three experiments and return their results from `three_slams()`:
#
# 1. slam from ground idle with the limiters on (defaults);
# 2. the same with `limiter=False`;
# 3. a **chop**: from take-off (`n2_0=1.0`) to idle (`target=0.6`), limiter on.
#
# Predict first. To accelerate fastest, should the control add (a) as much fuel as possible, (b) as much as keeps it
# just clear of the surge line, or (c) a constant amount?

# %%
# TASK 3: return (slam_on, slam_off, chop_on)
def three_slams():
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(3, "slam and chop"):
    select_fuel_ready  # uses your selector from task 2
    slam_on, slam_off, chop_on = three_slams()
    check(slam_on["t95"] is not None and 6.3 < slam_on["t95"] < 7.7 and not slam_on["surged"],
          f"limiters on: no surge, 95% N1 at {slam_on['t95']:.1f} s (the page says 7.0 s).",
          "the limited slam should reach 95% N1 in about 7 s without surging. Did task 2 run first?")
    check(slam_off["surged"] and slam_off["t95"] is None,
          f"limiters off: surge at {slam_off['events'][0][1]:.2f} s, and it hangs at {slam_off['n2'][-1] * 100:.0f}% N2.",
          "with limiter=False the engine should surge and never reach 95% N1.")
    check(not chop_on["flameout"] and abs(chop_on["n2"][-1] - 0.60) < 0.01,
          "chop with limiters: the flame survives and the engine settles at idle.",
          "the chop should end at 60% N2 with no flame-out.")
    chop_off = run(n2_0=1.0, target=0.6, limiter=False)
    print(f"  (and the chop with limiters off: flame-out = {chop_off['flameout']})")
    plot_slam([(slam_on, "limiters on", C.ink), (slam_off, "limiters off", C.hot)], "The slam: with me, and without me")
    show()

# %% [markdown]
# ## Task 4 · Design a schedule that survives wear
#
# The default schedule (1.38 everywhere) surges a worn engine. A flat 1.25 is safe, but slow (about 9.8 s).
# Can you do better with **five handles** at N2 = 60, 70, 80, 90, 100%?
#
# The rule: keep at least **5% margin** below the **worn** engine's surge line at every speed, including between the
# handles (the schedule is interpolated linearly, so a handle pair can cut a corner over the pinch).
#
# The trick: "schedule ≤ bound" is **linear** in the five handles. Write `interp_matrix()` (each column is how much one handle
# contributes at each speed of `N2_FINE`) and `best_schedule(margin)` that maximises the sum of the handles under the bound with
# `scipy.optimize.linprog`. (Higher schedule = more fuel = faster, so "as high as allowed" is the right goal.)

# %%
PTS = np.array([0.6, 0.7, 0.8, 0.9, 1.0])
N2_FINE = np.linspace(0.6, 1.0, 401)


def surge_bound(margin, det=0.92):
    """Highest allowed schedule multiplier at each N2_FINE speed."""
    return (1 - margin) * np.array([ru_surge(n, det) / ru_ss(n) for n in N2_FINE])


# TASK 4
def interp_matrix():
    # YOUR CODE HERE
    raise NotImplementedError


def best_schedule(margin):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(4, "schedule design"):
    select_fuel_ready  # uses your selector from task 2
    h5 = best_schedule(0.05)
    h0 = best_schedule(0.0)
    print("  5% margin handles:", np.round(h5, 3), "\n  0% margin handles:", np.round(h0, 3))
    ok_margin = np.all(np.interp(N2_FINE, PTS, h5) <= surge_bound(0.05) + 1e-9)
    r5w, r5n = run(accel=ratio_schedule(h5), det=0.92), run(accel=ratio_schedule(h5))
    r0w, flat = run(accel=ratio_schedule(h0), det=0.92), run(accel=ratio_schedule(1.25), det=0.92)
    check(ok_margin and not r5w["surged"] and r5w["t95"] < flat["t95"],
          f"5% margin: {r5w['t95']:.2f} s on the worn engine (flat 1.25: {flat['t95']:.2f} s). No surge, new or worn.",
          "your schedule must stay under the 5% bound everywhere and beat the flat 1.25 schedule.")
    print(f"  0% margin: {r0w['t95']:.2f} s. So that 5% of margin costs {r5w['t95'] - r0w['t95']:.1f} s of take-off.")
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4.4))
    a.plot(N2_FINE * 100, surge_bound(0.0), color=C.accent, lw=1.6)
    a.plot(N2_FINE * 100, surge_bound(0.05), color=C.accent, ls=(0, (5, 4)), lw=1.4)
    a.plot(N2_FINE * 100, np.interp(N2_FINE, PTS, h5), color=C.ink)
    a.plot(PTS * 100, h5, "o", color=C.ink, ms=8)
    a.axhline(1.25, color=C.ink3, lw=1.2, ls=":")
    label_end(a, 61, 1.237, "flat 1.25", color=C.ink3)
    label_end(a, 61, surge_bound(0.0)[0] - 0.012, "worn surge line", color=C.accent_text)
    label_end(a, 64, 1.338, "dashed: 5% below it", color=C.accent_text)
    label_end(a, 81, h5[2] - 0.004, "your five handles", color=C.ink)
    a.set_ylim(1.15, 1.40)
    a.set(xlabel="N2 (%)", ylabel="schedule / running line", title="Dip at the pinch, high at both ends")
    for r, lab, col in [(flat, "flat 1.25", C.ink3), (r5w, "optimised, 5% margin", C.ink), (r0w, "optimised, no margin", C.hot)]:
        b.plot(r["t"], r["n1"] * 100, color=col, label=f"{lab}: {r['t95']:.1f} s")
    limit_line(b, y=95)
    b.set(xlabel="time (s)", ylabel="N1 (%)", title="Worn engine, slam from ground idle")
    b.legend(loc="lower right")
    show()

# %% [markdown]
# ## Task 5 · Why divide by P3? Break a schedule that doesn't
#
# Climb to about 18,000 ft and the air is half as dense: P3 halves, and so does the fuel the engine needs at each speed.
# A **plain** schedule written in kg/s at sea level (`1.38 × wf_ss(n2)`) doesn't know that.
#
# *Everyday version: a recipe that says "add 200 g of flour" works for one cake. "Add flour equal to the weight of the eggs"
# works for any size of cake. Fuel/P3 is the second kind of recipe.*
#
# Write `plain_schedule(c)` and run both schedules with `delta=0.5` (inlet pressure halved).

# %%
# TASK 5
def plain_schedule(c):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(5, "plain fuel against fuel/P3 at altitude"):
    select_fuel_ready  # uses your selector from task 2
    plain_sl, plain_alt = run(accel=plain_schedule), run(accel=plain_schedule, delta=0.5)
    ratio_alt = run(delta=0.5)
    check(not plain_sl["surged"] and plain_alt["surged"] and not ratio_alt["surged"],
          f"sea level: both fine. At altitude the plain schedule surges at {plain_alt['events'][0][1]:.2f} s; "
          f"fuel/P3 gives {ratio_alt['t95']:.1f} s, the same as at sea level.",
          "the plain schedule should be fine at sea level, surge at delta=0.5; the ratio schedule should never surge.")
    plot_slam([(ratio_alt, "fuel/P3 at altitude", C.ink), (plain_alt, "plain kg/s at altitude", C.hot)],
              "Half the air: one schedule adapts by itself, the other doesn't")
    show()

# %% [markdown]
# ## Task 6 · N-dot control: promise an acceleration
#
# Many modern controls schedule **the acceleration itself** (`dN2/dt`, "N-dot") and close a loop on it, keeping fuel/P3 as a
# back-up ceiling. Write `ndot_law(c)`:
#
# - target acceleration: `KA · 0.25 · wf_ss(n2)` (what a new engine gets from a 1.25 schedule);
# - fuel = feed-forward `delta·(wf_ss(n2) + target/KA)` plus an integral of `(target − c['ndot'])` (gain about 2, kept in `c['mem']`);
# - never above the back-up ceiling `1.38 · ru_ss(n2) · P3`.
#
# Then compare it with the flat 1.25 ratio schedule on a **new** engine and a **tired** one (needs 3% more fuel to hold each speed,
# `need=1.03`, and has lost 4% of its surge line, `det=0.96`). Compare times **and** the smallest surge margin during the slam.

# %%
def min_surge_margin(r, det):
    """Smallest (surge - operating point) / surge during the acceleration, in %."""
    sm = np.array([ru_surge(n, det) for n in r["n2"]])
    during = (r["n2"] < 0.99) & (r["t"] < (r["t95"] or r["t"][-1]))
    return 100 * np.min((sm - r["ru"])[during] / sm[during])


# TASK 6
def ndot_law(c):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(6, "N-dot control"):
    select_fuel_ready  # uses your selector from task 2
    rows = {}
    for eng, det, need in [("new", 1.0, 1.0), ("tired", 0.96, 1.03)]:
        for law_name, law in [("fuel/P3 1.25", ratio_schedule(1.25)), ("N-dot", ndot_law)]:
            r = run(accel=law, det=det, need=need)
            rows[(eng, law_name)] = r
            print(f"  {eng:5s} engine, {law_name:12s}: 95% N1 at {r['t95']:.2f} s, min surge margin {min_surge_margin(r, det):4.1f}%")
    dt_ratio = rows[("tired", "fuel/P3 1.25")]["t95"] - rows[("new", "fuel/P3 1.25")]["t95"]
    dt_ndot = rows[("tired", "N-dot")]["t95"] - rows[("new", "N-dot")]["t95"]
    m_ratio = min_surge_margin(rows[("tired", "fuel/P3 1.25")], 0.96)
    m_ndot = min_surge_margin(rows[("tired", "N-dot")], 0.96)
    check(abs(dt_ndot) < 0.5 * abs(dt_ratio) and m_ndot < m_ratio,
          f"N-dot keeps the promise (tired engine only {dt_ndot:+.2f} s slower, against {dt_ratio:+.2f} s), "
          f"but its surge margin shrinks from {m_ratio:.1f}% to {m_ndot:.1f}%.",
          "the N-dot law should make the tired engine nearly as quick as the new one. Check the integral's sign.")
    fig, ax = plt.subplots(figsize=(9, 4.8))
    draw_map(ax, det_lines=(0.96,))
    for (eng, law_name), col in [(("tired", "fuel/P3 1.25"), C.ink3), (("tired", "N-dot"), C.sig)]:
        r = rows[(eng, law_name)]
        ax.plot(r["n2"] * 100, r["ru"] * 1e3, color=col, lw=1.8, label=f"tired engine, {law_name}")
    ax.legend(loc="upper left")
    ax.set_title("A promise of acceleration is paid for in surge margin")
    show()

# %% [markdown]
# ## What you can now do
#
# Read a fuel/P3 map, explain each limiter, design a schedule with a stated margin, and predict what a control will do in a
# slam or a chop, at sea level or at altitude.
#
# **Go deeper.** L. C. Jaw & J. D. Mattingly, *Aircraft Engine Controls* (AIAA, 2009), ch. 3 to 5; H. A. Spang III & H. Brown,
# "Control of jet engines", *Control Engineering Practice* 7 (1999); J. Csank et al., "Control design for a generic commercial
# aircraft engine", AIAA 2010-6629; Walsh & Fletcher, *Gas Turbine Performance*, ch. 8. Rules: 14 CFR 33.73 / CS-E 745
# (power response). Next: **Exercise 5** (listen to a rotor) or **Exercise 6** (build the twin).

# %%
summary()
finish()
