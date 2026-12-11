# %% [markdown]
# # The rig, analysed · WORKED SOLUTION
# Complete analysis of `sample_log.csv` with **Teacher's notes**. Typical values on a real rig: bare bead in boiling water τ about 0.1 to
# 0.3 s; in a hair-dryer jet 1 to 3 s; a 3 mm sheathed probe in air 15 to 40 s (they vary a lot with air speed and probe).

# %%
"""Analyse a k13 rig log: noise floor, two-point calibration, time constants, lead compensation, Boyle's law.

Run: as a notebook, or `python analyse.py [path/to/log.csv]` (default: sample_log.csv). Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
for _p in (_HERE.parent.parent, _HERE.parent, _HERE):
    sys.path.insert(0, str(_p))

import csv
import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "seg = between(log, 'room', 'ice'); T = log['tc'][seg]. n needed so that 2 sigma / sqrt(n) <= 0.1: n = (2 sigma / 0.1)^2.",
    2: "Ice plateau: the last 30 s before 'out of ice'. Boil plateau: the last 30 s before 'out of boil'. Truth: 0 and boiling_point(p). "
       "a = (T2_true - T1_true) / (T2_read - T1_read); b = T1_true - a T1_read.",
    3: "def model(t, T_end, T0, t0, tau): return np.where(t < t0, T0, T_end + (T0 - T_end) * np.exp(-(t - t0) / tau)). "
       "curve_fit(model, t, T, p0=[T[-1], T[0], t[0] + 0.2, guess]).",
    4: "dT/dt over 0.3 s: (T[k] - T[k-3]) / 0.3 (3 samples at 10 Hz). T_est = T + tau dT/dt.",
    5: "For each 8 s step take the median pressure of its last 3 s. Boyle: P (V + Vd) = const, so 1/P = (V + Vd) / const is a straight line "
       "in V: slope m, intercept c, and Vd = c / m.",
}
hint = make_hint(HINTS)

# %%
def load_log(path):
    with open(path) as f:
        rows = list(csv.DictReader(f))
    return {"t": np.array([float(r["t_s"]) for r in rows]), "tc": np.array([float(r["tc_C"]) for r in rows]),
            "cj": np.array([float(r["cj_C"]) for r in rows]), "p": np.array([float(r["p_kPa"]) for r in rows]),
            "mark": [r["mark"] for r in rows]}


def find_log():
    if len(sys.argv) > 1 and sys.argv[1].endswith(".csv"):
        return pathlib.Path(sys.argv[1])
    for p in (_HERE / "sample_log.csv", _HERE.parent / "sample_log.csv"):
        if p.exists():
            return p
    raise FileNotFoundError("sample_log.csv not found next to this file")


def mark_time(log, name):
    i = [k for k, m in enumerate(log["mark"]) if m.strip().lower() == name]
    if not i:
        raise KeyError(f"no mark '{name}' in the log; marks found: {sorted(set(m for m in log['mark'] if m))}")
    return log["t"][i[0]]


def between(log, start, end, trim_end=0.0, last=None):
    """Boolean mask for rows from mark `start` to mark `end` (optionally only the last `last` seconds)."""
    t0, t1 = mark_time(log, start), mark_time(log, end) - trim_end
    m = (log["t"] >= t0) & (log["t"] < t1)
    if last is not None:
        m &= log["t"] >= t1 - last
    return m


LOG_PATH = find_log()
log = load_log(LOG_PATH)
print(f"{LOG_PATH.name}: {len(log['t'])} rows, {log['t'][-1]:.0f} s; marks: {[m for m in log['mark'] if m]}")
fig, (a, b) = plt.subplots(2, 1, figsize=(11, 5), sharex=True)
a.plot(log["t"], log["tc"], color=C.hot, lw=1)
a.set(ylabel="thermocouple (°C)", title="The whole session")
b.plot(log["t"], log["p"], color=C.cold, lw=1)
b.set(xlabel="time (s)", ylabel="pressure (kPa)")
for k, m in enumerate(log["mark"]):
    if m:
        a.axvline(log["t"][k], color=C.ink3, lw=0.8, ls=":")
        a.text(log["t"][k] + 2, a.get_ylim()[1] * 0.92, m, color=C.ink2, fontsize=9.5, rotation=90, va="top")
show()

# %% [markdown]
# ## Task 1 · How much does it wobble? (noise floor)
#
# Use the first segment (`room` to `ice`): 60 s in still room air. Write `noise_stats(T)` returning `(mean, std, n_for_0p1)`, where
# `n_for_0p1` is how many readings you must average so that two standard errors of the mean are 0.1 °C or less. Look at the histogram:
# can you see the converter's 0.25 °C steps?

# %%
# TASK 1
def noise_stats(T):
    m, s = T.mean(), T.std(ddof=1)
    return m, s, int(np.ceil((2 * s / 0.1) ** 2))

# %%
with task(1, "noise floor"):
    T_room = log["tc"][between(log, "room", "ice")]
    m_, s_, n_ = noise_stats(T_room)
    check(0.05 < s_ < 0.6 and n_ >= 1, f"room air: {m_:.2f} °C ± {s_:.2f} (1σ). Average {n_} readings to resolve 0.1 °C.",
          f"got mean {m_}, std {s_}, n {n_}.")
    print(f"  distinct values seen: {np.unique(T_room)[:8]} ...  (steps of 0.25 °C)")
    fig, ax = plt.subplots(figsize=(7, 3.6))
    ax.hist(T_room, bins=np.arange(T_room.min() - 0.125, T_room.max() + 0.25, 0.25), color=C.hot, rwidth=0.85)
    ax.set(xlabel="reading (°C)", ylabel="count", title="60 s of nothing happening")
    show()

# %% [markdown]
# **Teacher's notes.** About ±0.2 °C, and the histogram is a handful of bars exactly 0.25 °C apart: the converter's resolution. Is a 0.3 °C
# rise real? Not from one reading (it's within 2σ). Average 20 readings (2 s at 10 Hz) and it is. Averaging shrinks random noise by √n; it does
# **nothing** for a calibration error, which is next.

# %% [markdown]
# ## Task 2 · Is it right? Two-point calibration
#
# Two things whose temperature you know: a stirred **ice-water slurry** (0.0 °C) and **boiling water**, which is 100 °C only at sea-level pressure.
# Your rig measures today's air pressure, so you can compute the boiling point exactly (Antoine's equation, below). Rule of thumb: about 1 °C lower
# for every 300 m of altitude.
#
# Write `two_point(read1, true1, read2, true2)` returning `(a, b)` for `T_true = a · T_read + b`. Use the last 30 s of each plateau.

# %%
def boiling_point(p_kpa):
    """Antoine equation for water, valid 1 to 100 °C. Pressure in kPa, result in °C."""
    return 1730.63 / (8.07131 - np.log10(p_kpa * 760 / 101.325)) - 233.426


# TASK 2
def two_point(read1, true1, read2, true2):
    a = (true2 - true1) / (read2 - read1)
    return a, true1 - a * read1

# %%
with task(2, "two-point calibration"):
    ice = log["tc"][between(log, "ice", "out of ice", last=30)].mean()
    boil_mask = between(log, "boil", "out of boil", last=30)
    boil = log["tc"][boil_mask].mean()
    p_today = log["p"][boil_mask].mean()
    Tb = boiling_point(p_today)
    a_cal, b_cal = two_point(ice, 0.0, boil, Tb)
    print(f"  ice reads {ice:.2f}; boiling reads {boil:.2f}; air pressure {p_today:.1f} kPa so water boils at {Tb:.2f} °C")
    print(f"  (altitude rule check: {Tb:.1f} °C is what you'd expect at about {(100 - Tb) * 300:.0f} m)")
    check(0.95 < a_cal < 1.05 and abs(b_cal) < 3,
          f"T_true = {a_cal:.4f} x T_read {b_cal:+.2f}. A reading of 30.00 really means {a_cal * 30 + b_cal:.2f} °C.",
          f"a = {a_cal}, b = {b_cal}; expect a close to 1 and b within a couple of degrees.")
    tol = max(2.2, 0.0075 * 100)
    print(f"  worst raw error over 0 to 100 °C: {max(abs(b_cal), abs((a_cal - 1) * 100 + b_cal)):.2f} °C "
          f"(standard-grade type K tolerance: ±{tol:.1f} °C)")

# %% [markdown]
# **Teacher's notes.** The raw error here is about a degree: inside the thermocouple's standard tolerance, so the probe isn't "broken", it's just
# a real sensor. Two knowns, two unknowns: gain and offset. Note the boiling point from **today's** pressure: at 99 kPa water boils at about
# 99.6 °C; on a stormy day at 1,500 m it could be 94.8 °C. Calibrate against 100 °C there and you'd bake a 5 °C error into every reading.

# %% [markdown]
# ## Task 3 · How late is it? Time constants
#
# A first-order sensor answers a step like tea cooling: `T(t) = T_end + (T₀ − T_end)·e^(−(t − t₀)/τ)`. At `t − t₀ = τ` it has done 63% of the step.
#
# Fit `τ` (and `t₀`, because your hand isn't exactly on the mark) with `scipy.optimize.curve_fit` for three steps in the log:
# the **plunge** into boiling water, the probe **cooling in still air** after it, and the **hair-dryer** jet. Write `fit_tau(t, T, guess)`
# returning `tau`.

# %%
def step_model(t, T_end, T0, t0, tau):
    return np.where(t < t0, T0, T_end + (T0 - T_end) * np.exp(-(t - t0) / np.maximum(tau, 1e-3)))


# TASK 3
def fit_tau(t, T, guess):
    p0 = [T[-1], T[0], t[0] + 0.3, guess]
    popt, _ = curve_fit(step_model, t, T, p0=p0, maxfev=20000)
    return popt[3]

# %%
with task(3, "time constants"):
    segs = {"plunge into boiling water": ("plunge", "out", 0.3, 0.0, 6.0),
            "cooling in still air": ("out", "dryer on", 9.0, 0.0, 49.0),
            "hair-dryer jet": ("dryer on", "dryer off", 1.5, 0.0, 20.0)}
    taus = {}
    fig, axs = plt.subplots(1, 3, figsize=(13, 3.6))
    for ax, (name, (m0, m1, guess, pre, span)) in zip(axs, segs.items()):
        t0 = mark_time(log, m0)
        sel = (log["t"] >= t0 - 1.0) & (log["t"] < t0 + span)
        tt, TT = log["t"][sel] - t0, log["tc"][sel]
        taus[name] = fit_tau(tt, TT, guess)
        ax.plot(tt, TT, ".", color=C.hot, ms=4)
        tf = np.linspace(tt[0], tt[-1], 400)
        ax.plot(tf, step_model(tf, *curve_fit(step_model, tt, TT, p0=[TT[-1], TT[0], 0.3, guess], maxfev=20000)[0]), color=C.ink, lw=1.4)
        ax.set(title=f"{name}: τ = {taus[name]:.2f} s", xlabel="time from the mark (s)")
    axs[0].set_ylabel("reading (°C)")
    print("  " + " | ".join(f"{k}: {v:.2f} s" for k, v in taus.items()))
    check(taus["plunge into boiling water"] < taus["hair-dryer jet"] < taus["cooling in still air"],
          "water is fastest, a jet next, still air slowest: τ = m c / (h A), and h is huge in water, big in a jet, small in still air.",
          "the order should be water < jet < still air. Check your fit's starting guess.")
    show()

# %% [markdown]
# **Teacher's notes.** About 0.25 s in water, 1.6 s in the hair-dryer jet, 9 s in still air. Same probe, same mass and heat capacity: only the
# heat-transfer coefficient `h` changes. That's why an EGT probe is quicker at take-off (fast, dense gas) than at idle. Note that at 10 Hz the
# water plunge is only two or three samples: to measure a 0.25 s time constant properly, log faster (the MAX31855 converts in about 0.1 s, so
# for this one a scope on a bare thermocouple amplifier, or a smaller bead, is the next step).

# %% [markdown]
# ## Task 4 · Un-lie the probe: lead compensation
#
# If you know `τ`, you can estimate what the probe *would* read if it were instant: `T_est = T_meas + τ·dT/dt`. The engine's computer does exactly
# this with EGT. Write `lead(T, tau, dt=0.1, span=0.3)`: the derivative over `span` seconds (backward difference), then the formula.
# Apply it to the hair-dryer step. What's the price?

# %%
# TASK 4
def lead(T, tau, dt=0.1, span=0.3):
    k = int(round(span / dt))
    dT = np.zeros_like(T)
    dT[k:] = (T[k:] - T[:-k]) / span
    return T + tau * dT

# %%
with task(4, "lead compensation"):
    t0 = mark_time(log, "dryer on")
    sel = (log["t"] >= t0 - 3) & (log["t"] < t0 + 15)
    tt, TT = log["t"][sel] - t0, log["tc"][sel]
    tau_j = taus["hair-dryer jet"]
    est, over = lead(TT, tau_j), lead(TT, 2 * tau_j)
    t63 = lambda y: tt[np.argmax(y >= TT[0] + 0.63 * (TT[-30:].mean() - TT[0]))]
    quiet = tt < -0.5
    check(t63(est) < t63(TT) and est[quiet].std() > TT[quiet].std(),
          f"63% reached at {t63(TT):.2f} s raw, {t63(est):.2f} s compensated; but the noise grew from ±{TT[quiet].std():.2f} to ±{est[quiet].std():.2f} °C.",
          "the compensated signal should rise sooner and be noisier.")
    fig, ax = plt.subplots(figsize=(10, 3.8))
    ax.plot(tt, TT, color=C.hot, lw=1.4, label="probe reading")
    ax.plot(tt, est, color=C.sig, lw=1.2, label=f"lead-compensated, τ = {tau_j:.1f} s")
    ax.plot(tt, over, color=C.ink3, lw=1, label=f"over-compensated, τ = {2 * tau_j:.1f} s: overshoot")
    ax.set(xlabel="time from 'dryer on' (s)", ylabel="°C", title="Faster, but twitchier: no free lunch, only a trade")
    ax.legend(loc="lower right")
    show()

# %% [markdown]
# **Teacher's notes.** The compensated trace jumps to the new temperature almost at once, and carries several times the noise (the derivative
# amplifies it). Set τ too large and it overshoots. In an engine, a filtered derivative and a well-known probe τ make this worth doing; the price
# is always paid in noise.

# %% [markdown]
# ## Task 5 · Boyle's law, and calibrating the pressure sensor
#
# The syringe (60 ml, sealed to the sensor by a tube) is squeezed from 60 ml to 30 ml in 5 ml steps every 8 s, held, then let back out.
# Boyle: `P (V + V_d) = constant` where `V_d` is the dead volume in the tube and sensor (unknown!). So `1/P` is a straight line in `V`.
#
# Write `boyle_fit(V, P)` returning `(V_dead, const)` from a straight-line fit of `1/P` against `V`.
# Then look at the 30 ml hold: does the pressure fall? Why might it?

# %%
VOLS = [60, 55, 50, 45, 40, 35, 30, 30, 30, 30, 30, 35, 40, 45, 50, 55, 60, 60, 60, 60]


# TASK 5
def boyle_fit(V, P):
    m, c = np.polyfit(V, 1 / P, 1)
    return c / m, 1 / m

# %%
with task(5, "Boyle's law"):
    t0 = mark_time(log, "syringe")
    V, P = [], []
    for k, v in enumerate(VOLS):
        sel = (log["t"] >= t0 + 8 * k + 5) & (log["t"] < t0 + 8 * k + 8)
        V.append(v); P.append(np.median(log["p"][sel]))
    V, P = np.array(V, float), np.array(P)
    Vd, K = boyle_fit(V, P)
    p_amb = np.median(log["p"][between(log, "room", "ice")])
    print(f"  dead volume {Vd:.1f} ml; P(V + Vd) = {K:.0f} kPa.ml; implied starting pressure {K / (60 + Vd):.1f} kPa (room air read {p_amb:.1f} kPa)")
    check(0 < Vd < 15, f"the tube and sensor hide about {Vd:.1f} ml of air.", f"dead volume {Vd:.1f} ml looks wrong; fit 1/P against V.")
    hold = (log["t"] >= t0 + 8 * 6) & (log["t"] < t0 + 8 * 11)
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4))
    a.plot(1 / (V + Vd), P, "o", color=C.cold, ms=7)
    xx = np.linspace(1 / (60 + Vd) * 0.95, 1 / (30 + Vd) * 1.05, 10)
    a.plot(xx, K * xx, color=C.ink3, ls="--", lw=1.2)
    a.set(xlabel="1 / (V + V_dead)  (1/ml)", ylabel="pressure (kPa)", title="Boyle's law: a straight line through the origin")
    b.plot(log["t"][hold] - t0, log["p"][hold], color=C.cold, lw=1)
    b.set(xlabel="time from 'syringe' (s)", ylabel="pressure (kPa)", title="Holding at 30 ml: it sags. Leak, or cooling?")
    show()

# %% [markdown]
# **Teacher's notes.** About 4 ml of dead volume. The fit's line goes through the origin if the sensor's zero is right; its slope checks the
# sensor's gain against physics (Boyle doesn't need calibrating). The implied starting pressure comes out a little under the room reading:
# air that leaked out while squeezed doesn't come back, so the points on the way out sit slightly below the points on the way in. During the hold, the pressure falls a little in the first few seconds (the squeeze
# heated the air, which now cools back to room temperature: a few kPa), then creeps down slowly (a tiny leak at the tube joints). The first has a
# time constant of seconds and stops; the second goes on. Telling them apart by their shape is the same skill as Task 3.

# %% [markdown]
# ## What you can now do
#
# Calibrate a temperature sensor, measure its time constant and noise, compensate its lag (and pay for it in noise), check a pressure sensor
# against Boyle's law, and say how far to trust a reading. That's the daily work of every engine test cell.

# %%
summary()
finish()
