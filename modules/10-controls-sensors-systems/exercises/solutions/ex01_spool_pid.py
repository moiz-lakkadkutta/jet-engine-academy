# %% [markdown]
# # Exercise 1 · Tune the idle governor · WORKED SOLUTION
# **Module 10 · Intermediate · about 60 minutes · concept k1**
#
# This is the complete version, with the teacher's notes after each task (look for **Teacher's notes**).
# If you came here before trying, go back to `../ex01_spool_pid.ipynb` and give it 15 honest minutes first:
# the struggle is where the learning happens.

# %%
"""Exercise 1: Tune the idle governor (k1).

Goal: tune a PI speed loop for a jet engine's core by reasoning, not luck.
You'll learn: time constants, leftover error, ultimate gain and phase, Ziegler-Nichols,
              windup and anti-windup, gain scheduling.
Time: about 60 min. Prerequisites: f4 (differential equations), f9 (complex numbers / phasors).
Run: as a notebook (Jupyter / VS Code), or `python ex01_spool_pid.py` (stops at the first unfinished task).
Needs: numpy, scipy, matplotlib.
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
    1: "Find the first time the measured speed m reaches 0.632 x its final value. "
       "np.argmax(m >= 0.632 * m[-1]) gives the index of the first sample that does.",
    2: "For each Kp call simulate(PIController(Kp, 0), r=10, T=8) and take r - mean(n over the last second), "
       "divided by r. Compare with 1/(1+Kp): plant gain K = 1 here.",
    3: "Simulation: a gain is 'too much' if the swing in the last quarter of a long run is bigger than in the "
       "quarter before. Bisect between a gain that settles and one that grows. Paper: brentq(lambda w: phase(w) + np.pi, 0.1, 100) "
       "then Ku = 1/|G(j w180)| with |G| = 1/sqrt(1+(w tau)^2) for each lag (the delay has |.| = 1).",
    4: "Ki = Kp / tau. With Kp = 5 at idle that is 2 per second. Then run simulate() and metrics().",
    5: "Kp = 0.45 Ku, Ki = 1.2 Kp / Pu. Use the Ku and Pu from task 3 (simulation values).",
    6: "In update(): compute v = Kp e + I, clamp to u. Only add Ki e Ts to I if NOT (v != u and e has the same sign as (v - u)). "
       "That sign test means 'the error is pushing further into the limit we're already stuck on'.",
    7: "At take-off tau is 0.35 s. Ki = Kp/tau keeps the cancellation trick. Pick Kp so the loop gain stays well below "
       "Ku (about 5.5): Kp near 1 to 1.5 is calm. Then np.interp(N2, [60, 75, 100], [Kp_idle, Kp_cruise, Kp_to]).",
    8: "L(jw) = C(jw) G(jw). Gain margin: 1/|L| where angle(L) = -180 deg. Phase margin: 180 + angle(L) where |L| = 1. "
       "Use np.unwrap on the phase.",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The loop you're about to fly
#
# Think of the loop as a relay race with five runners. Each one is a little late:
#
# | Leg | What it is | Lateness |
# |---|---|---|
# | **Controller** (me, the FADEC) | recomputes the fuel demand every frame | frame time `Ts` = 20 ms |
# | **Actuator** | the metering valve's torque motor and servo | first-order lag 0.08 s |
# | **Burning** | fuel travels and burns | pure delay 0.06 s |
# | **Spool** | the heavy core shaft | first-order lag `τ` = 2.5 s at idle, 0.35 s at take-off |
# | **Sensor** | the speed probe and its filtering | first-order lag 0.05 s |
#
# Everything is in **percent of N2 away from where we started**, with a plant gain of 1:
# one unit of extra fuel demand eventually gives one percent of extra speed.
#
# A first-order lag is just *tea cooling*: the gap to the final value closes at a rate proportional to the gap.
# In symbols, `τ dn/dt = -n + u`. After one `τ`, 63% of the gap has closed; after `3τ`, 95%.
#
# The fuel demand is clamped between -20 and +55 units: the valve has stops. Remember that; it matters in task 6.
#
# The model is written for you below. Read it once; you don't need to change it.

# %%
U_MIN, U_MAX = -20.0, 55.0          # the metering valve's stops, in our units
TAU_ACT, T_DELAY, TAU_SENSE = 0.08, 0.06, 0.05


class PIController:
    """PI(D) controller, called once per frame. No anti-windup (yet)."""

    def __init__(self, Kp, Ki, Kd=0.0, u_min=U_MIN, u_max=U_MAX):
        self.Kp, self.Ki, self.Kd = Kp, Ki, Kd
        self.u_min, self.u_max = u_min, u_max
        self.I = 0.0
        self.e_prev = None

    def raw(self, e, Ts):
        """Unclamped demand v = Kp e + I + Kd de/dt."""
        de = 0.0 if self.e_prev is None else (e - self.e_prev) / Ts
        self.e_prev = e
        return self.Kp * e + self.I + self.Kd * de

    def update(self, e, Ts):
        v = self.raw(e, Ts)
        u = min(max(v, self.u_min), self.u_max)
        self.I += self.Ki * e * Ts                # integrates no matter what: this is the bug you'll fix
        return u


def simulate(controller=None, tau=2.5, r=10.0, T=6.0, Ts=0.02, load=None, open_loop_u=None, dt=0.002):
    """Simulate the speed loop. Returns a dict of arrays: t, n (true speed), m (measured), u (demand).

    controller : an object with update(e, Ts) -> u. Ignored if open_loop_u is given.
    tau        : spool time constant in s (2.5 idle, 0.8 cruise, 0.35 take-off)
    r          : the speed step we ask for, % (applied at t = 0)
    load       : optional function load(t) -> disturbance (a generator switching on is about -3)
    open_loop_u: if given, no controller: the fuel demand simply steps to this value at t = 0
    """
    N = int(round(T / dt))
    every = max(1, int(round(Ts / dt)))
    nd = int(round(T_DELAY / dt))
    pipe = np.zeros(nd + 1)                       # the fuel "in flight" between valve and flame
    k_pipe = 0
    n = ua = m = u = 0.0
    out = {k: np.empty(N) for k in ("t", "n", "m", "u")}
    for k in range(N):
        t = k * dt
        if k % every == 0:                        # the controller's frame
            u = open_loop_u if open_loop_u is not None else controller.update(r - m, Ts)
        u_delayed = pipe[k_pipe]
        pipe[k_pipe] = ua
        k_pipe = (k_pipe + 1) % len(pipe)
        d = load(t) if load else 0.0
        n += dt / tau * (-n + u_delayed + d)      # spool
        ua += dt / TAU_ACT * (u - ua)             # actuator
        m += dt / TAU_SENSE * (n - m)             # sensor
        out["t"][k], out["n"][k], out["m"][k], out["u"][k] = t, n, m, u
    return out


def metrics(res, r):
    """Overshoot (% of the step), 2% settling time (s), leftover error (fraction of the step)."""
    t, n = res["t"], res["n"]
    overshoot = max(0.0, (n.max() - r) / abs(r) * 100) if r > 0 else max(0.0, (r - n.min()) / abs(r) * 100)
    outside = np.where(np.abs(n - r) > 0.02 * abs(r))[0]
    settle = t[outside[-1]] if len(outside) and outside[-1] < len(t) - 1 else (0.0 if not len(outside) else np.inf)
    tail = n[t > t[-1] - 1.0]
    leftover = (r - tail.mean()) / r
    return overshoot, settle, leftover


def plot_response(res, r, title, ax=None, color=C.ink, label=None, show_u=True):
    """The bench look: target dashed, speed solid, fuel demand below with its limits dashed in accent."""
    if ax is None:
        fig, (ax, ax2) = plt.subplots(2, 1, figsize=(9, 5), sharex=True, height_ratios=[3, 1.3])
    else:
        ax2 = None
    ax.plot(res["t"], np.full_like(res["t"], r), color=C.ink3, ls="--", lw=1.4)
    ax.plot(res["t"], res["n"], color=color, label=label)
    ax.set_ylabel("N2 change (%)")
    ax.set_title(title)
    if ax2 is not None and show_u:
        ax2.plot(res["t"], res["u"], color=C.fuel, lw=1.6)
        limit_line(ax2, y=U_MAX)
        limit_line(ax2, y=U_MIN)
        ax2.set_ylabel("fuel demand")
        ax2.set_xlabel("time (s)")
    return ax


# A first look: P control, Kp = 5, at idle.
res = simulate(PIController(5, 0), r=10)
ax = plot_response(res, 10, "P only, Kp = 5, idle: quick, calm... and short of the target")
label_end(ax, res["t"][-1], res["n"][-1] - 0.9, f"stops at {res['n'][-1]:.2f}%, not 10%", ha="right", color=C.ink2)
show()

# %% [markdown]
# ## Task 1 · How slow is the engine? (open loop)
#
# *Everyday version: you turn the shower to hot and count how long until it's mostly there.*
#
# Step the fuel demand by 10 units with **no controller** (`simulate(open_loop_u=10, r=0, T=15)`) and
# find the time at which the **measured** speed `m` first reaches 63.2% of its final value.
#
# Write `time_constant_63(res)` that returns that time in seconds. You'll get a bit more than the spool's 2.5 s.
# Before you run it, predict: by how much more, and why?

# %%
# TASK 1: return the time (s) at which res["m"] first reaches 63.2% of its final value.
def time_constant_63(res):
    m, t = res["m"], res["t"]
    final = m[-1]
    i = np.argmax(m >= 0.632 * final)
    return t[i]

# %%
with task(1, "read the time constant"):
    ol = simulate(open_loop_u=10, r=0, T=15)
    tau63 = time_constant_63(ol)
    check(2.5 < tau63 < 2.9,
          f"63% point at {tau63:.2f} s. The spool is 2.5 s; the extra {tau63 - 2.5:.2f} s is the valve, the burn delay and the sensor.",
          f"you got {tau63}. Look for the 63.2% point of the measured speed m, in seconds (it should be a little over 2.5).")
    fig, ax = plt.subplots()
    ax.plot(ol["t"], ol["m"], color=C.ink)
    ax.axhline(0.632 * ol["m"][-1], color=C.ink3, ls=":", lw=1)
    ax.axvline(tau63, color=C.sig, lw=1.2)
    label_end(ax, tau63 + 0.2, 0.632 * ol["m"][-1] - 0.8, f"63% at {tau63:.2f} s", color=C.sig)
    ax.set(xlabel="time (s)", ylabel="measured N2 change (%)", title="Open loop: 10 units of extra fuel, no controller")
    show()

# %% [markdown]
# **Teacher's notes.** About 2.69 s. For a chain of lags and delays, the times roughly add:
# 2.5 + 0.08 + 0.06 + 0.05 = 2.69 s. The spool dominates at idle. At take-off (`τ` = 0.35 s) the
# little lags would be more than half the total: that's the whole story of this exercise in one sentence.

# %% [markdown]
# ## Task 2 · Proportional control and the leftover error
#
# *Everyday version: a cruise control that only presses the pedal "in proportion to how slow you are"
# can never sit exactly on 70 mph uphill. If it were exactly on 70 it would press nothing, and then it would slow down.*
#
# At rest, `n = K·Kp·(r − n)`, so the fraction you **don't** get is `1/(1 + K·Kp)`.
#
# Write `leftover_sweep(kps)`: for each Kp, simulate P control (Ki = 0) at idle with `r=10, T=8`, and return an
# array of leftover errors as a fraction of the step (use the mean of the last second of `n`).

# %%
KPS = np.array([0.5, 1, 2, 3, 5, 8, 12])


# TASK 2: return np.array of leftover errors (fraction of the step), one per Kp in kps.
def leftover_sweep(kps):
    out = []
    for kp in kps:
        res = simulate(PIController(kp, 0), r=10, T=8)
        out.append(metrics(res, 10)[2])
    return np.array(out)

# %%
with task(2, "leftover error against gain"):
    left = leftover_sweep(KPS)
    theory = 1 / (1 + KPS)
    worst = np.max(np.abs(left - theory))
    check(worst < 0.01,
          f"matches 1/(1+Kp) to within {worst * 100:.2f} points. Kp = 5 leaves {left[KPS == 5][0] * 100:.0f}% of the step undone.",
          f"your leftovers differ from 1/(1+Kp) by up to {worst:.3f}. Did you divide by the step (10)?")
    fig, ax = plt.subplots()
    kk = np.linspace(0.3, 13, 200)
    ax.plot(kk, 100 / (1 + kk), color=C.ink3, ls="--", lw=1.4)
    label_end(ax, 6.5, 100 / 7.5 + 4, "theory 1/(1+Kp)", color=C.ink3)
    ax.plot(KPS, left * 100, "o", color=C.sig, ms=8)
    label_end(ax, 8.3, left[KPS == 8][0] * 100 + 3, "simulated", color=C.sig)
    ax.set(xlabel="proportional gain Kp", ylabel="leftover error (% of step)",
           title="P control always falls short; more gain, less shortfall")
    show()

# %% [markdown]
# **Teacher's notes.** The dots sit on the curve. So why not just turn Kp up to 100 and make the leftover 1%?
# Task 3 answers that: the delays put a ceiling on gain.

# %% [markdown]
# ## Task 3 · The ultimate gain: where trying harder makes it worse
#
# Turn the gain up and the loop gets quicker... then it overshoots... then it swings for ever... then each
# swing is bigger than the last. The gain where it *just* swings for ever is the **ultimate gain** `Ku`,
# and the period of that swing is `Pu`.
#
# **(a) By experiment.** Write `ultimate_gain_sim(tau)`: bisect on Kp (P only, no valve limits, so pass a
# `PIController(Kp, 0, u_min=-np.inf, u_max=np.inf)`), using a long run (`T=30`, `r=1`). Call a gain unstable if the
# peak-to-peak of `n` over the last quarter of the run is larger than over the quarter before (watch for `nan`).
# Return `(Ku, Pu)`. Get `Pu` from the spacing of the peaks at `Ku`.
#
# **(b) On paper.** Every lag adds phase shift; the delay adds `ωT`. Correction arrives exactly upside down when
# the total reaches 180°:
#
# `φ(ω) = −atan(ωτ) − atan(ωτa) − atan(ωτs) − ωTd = −π`.
#
# Write `ultimate_gain_phase(tau)`: solve for `ω180` with `scipy.optimize.brentq`, then `Ku = 1/|G(jω180)|`, `Pu = 2π/ω180`.
#
# Predict first: which will give the **lower** Ku, and why? (Clue: the simulation has something the paper version doesn't.)

# %%
# TASK 3: two functions, each returning (Ku, Pu).
def is_growing(Kp, tau):
    """True if P control with this gain gives a swing that grows."""
    res = simulate(PIController(Kp, 0, u_min=-np.inf, u_max=np.inf), tau=tau, r=1, T=30)
    n = res["n"]
    if not np.all(np.isfinite(n)):
        return True
    q = len(n) // 4
    return np.ptp(n[-q:]) > np.ptp(n[-2 * q:-q])


def ultimate_gain_sim(tau):
    lo, hi = 0.5, 100.0
    for _ in range(22):
        mid = 0.5 * (lo + hi)
        if is_growing(mid, tau):
            hi = mid
        else:
            lo = mid
    Ku = 0.5 * (lo + hi)
    res = simulate(PIController(Ku, 0, u_min=-np.inf, u_max=np.inf), tau=tau, r=1, T=30)
    t, n = res["t"], res["n"]
    half = t > 15
    x = n[half] - n[half].mean()
    up = np.where((x[:-1] < 0) & (x[1:] >= 0))[0]          # upward zero crossings
    Pu = np.mean(np.diff(t[half][up]))
    return Ku, Pu


def ultimate_gain_phase(tau):
    def phase(w):
        return -np.arctan(w * tau) - np.arctan(w * TAU_ACT) - np.arctan(w * TAU_SENSE) - w * T_DELAY
    w180 = brentq(lambda w: phase(w) + np.pi, 0.1, 200)
    mag = 1 / np.sqrt((1 + (w180 * tau) ** 2) * (1 + (w180 * TAU_ACT) ** 2) * (1 + (w180 * TAU_SENSE) ** 2))
    return 1 / mag, 2 * np.pi / w180

# %%
with task(3, "ultimate gain, two ways"):
    Ku_sim, Pu_sim = ultimate_gain_sim(2.5)
    Ku_pap, Pu_pap = ultimate_gain_phase(2.5)
    print(f"  idle (tau 2.5 s): simulation Ku = {Ku_sim:5.1f}, Pu = {Pu_sim:.2f} s | paper Ku = {Ku_pap:5.1f}, Pu = {Pu_pap:.2f} s")
    check(22 < Ku_sim < 34,
          f"simulated ultimate gain {Ku_sim:.1f} (the page says 'about 27').",
          f"your simulated Ku is {Ku_sim:.1f}; expect 25 to 32. Check the growing test and the bisection direction.")
    check(Ku_pap > Ku_sim and 0.4 < Pu_pap < 1.0,
          f"paper Ku {Ku_pap:.1f} is higher than the simulation's. The 20 ms frame adds about half a frame of delay the paper ignores.",
          f"paper Ku = {Ku_pap:.1f}, Pu = {Pu_pap:.2f}. Solve phase(w) = -pi with brentq; Ku = 1/|G|, delay magnitude is 1.")
    res = simulate(PIController(Ku_sim, 0, u_min=-np.inf, u_max=np.inf), r=1, T=6)
    fig, ax = plt.subplots()
    ax.plot(res["t"], res["n"], color=C.ink)
    ax.set(xlabel="time (s)", ylabel="N2 change (%)", title=f"At Kp = Ku = {Ku_sim:.1f}: it never settles (period {Pu_sim:.2f} s)")
    show()

# %% [markdown]
# **Teacher's notes.** Expect simulation `Ku` about 29 and `Pu` about 0.6 s; the paper version gives about 33.
# The gap is the frame: a controller that holds its output for 20 ms acts, on average, 10 ms late, and 10 ms of
# extra delay at ω ≈ 10 rad/s is about 6° more phase lag. Small delays matter because they cost phase in proportion to frequency.

# %% [markdown]
# ## Task 4 · Add integral action, the neat way
#
# *Integral is the part of you that says "I've been wrong for a while now, so push a bit more".*
#
# A neat choice: **`Ki = Kp/τ`**. The controller's zero then cancels the spool's lag, and the closed loop becomes a
# clean first-order response with time constant `τc = τ/(K·Kp)`.
#
# Write `pi_cancel(Kp, tau)` that returns a `PIController` with that choice. At idle with `Kp = 5`, what `τc` do you expect?

# %%
# TASK 4
def pi_cancel(Kp, tau):
    return PIController(Kp, Kp / tau)

# %%
with task(4, "PI with Ki = Kp / tau"):
    ctl = pi_cancel(5, 2.5)
    check(abs(ctl.Ki - 2.0) < 1e-9, "Ki = 2 per second.", f"Ki should be Kp/tau = 2; you have {ctl.Ki}.")
    res_pi = simulate(ctl, r=10)
    os_, ts_, lo_ = metrics(res_pi, 10)
    check(os_ < 3 and ts_ < 2.0 and abs(lo_) < 0.005,
          f"overshoot {os_:.1f}%, settles in {ts_:.2f} s, leftover {lo_ * 100:.2f}%. Clean.",
          f"overshoot {os_:.1f}%, settling {ts_:.2f} s. Expect under 1% and about 1 s.")
    ax = plot_response(res_pi, 10, f"PI, Kp 5, Ki 2: the leftover is gone (overshoot {os_:.1f}%, settles {ts_:.2f} s)")
    tc = 2.5 / 5
    ax.plot(res_pi["t"], 10 * (1 - np.exp(-res_pi["t"] / tc)), color=C.sig, ls=":", lw=1.6)
    label_end(ax, 2.2, 7.5, "ideal first order, tau_c = 0.5 s", color=C.sig)
    show()

# %% [markdown]
# **Teacher's notes.** `τc = 2.5/5 = 0.5 s`. A pure first-order response needs about 4 τc = 2 s to get within 2%.
# The simulated loop gets there in about 1.0 s. Why faster? The three small lags make the real loop slightly second-order:
# it starts a touch later than the purple curve, then catches up and arrives with a whisper of overshoot (about 0.6%),
# which lets it enter the ±2% band early. The page's worked example says "2 s on paper; the bench shows about 1 s to 2 s": this is why.

# %% [markdown]
# ## Task 5 · Ziegler and Nichols (1942)
#
# Two engineers at a valve company found a rule of thumb that still gets used every day:
# from `Ku` and `Pu`, set **`Kp = 0.45 Ku`, `Ki = 1.2 Kp / Pu`**.
#
# Write `zn_pi(Ku, Pu)` returning a `PIController`. Then compare it with your task 4 design. Which would you fly?

# %%
# TASK 5
def zn_pi(Ku, Pu):
    Kp = 0.45 * Ku
    return PIController(Kp, 1.2 * Kp / Pu)

# %%
with task(5, "Ziegler-Nichols PI"):
    zn = zn_pi(Ku_sim, Pu_sim)
    res_zn = simulate(zn, r=10)
    os_zn, ts_zn, _ = metrics(res_zn, 10)
    print(f"  Z-N gains: Kp = {zn.Kp:.1f}, Ki = {zn.Ki:.1f} per s")
    check(os_zn > 10, f"Z-N overshoot {os_zn:.0f}%, settles in {ts_zn:.2f} s.",
          f"overshoot only {os_zn:.1f}%: check Kp = 0.45 Ku and Ki = 1.2 Kp / Pu.")
    fig, ax = plt.subplots()
    ax.plot(res_pi["t"], np.full_like(res_pi["t"], 10), color=C.ink3, ls="--", lw=1.4)
    ax.plot(res_pi["t"], res_pi["n"], color=C.ink)
    ax.plot(res_zn["t"], res_zn["n"], color=C.hot)
    label_end(ax, 1.2, 8.3, "Ki = Kp/tau (task 4)", color=C.ink)
    label_end(ax, 0.55, res_zn["n"].max() + 0.3, f"Ziegler-Nichols: {os_zn:.0f}% overshoot", color=C.hot)
    ax.set(xlabel="time (s)", ylabel="N2 change (%)", title="Aggressive rule of thumb versus the cancellation trick")
    show()

# %% [markdown]
# **Teacher's notes.** Z-N gives about Kp 13, Ki 26/s: fast, but with a large overshoot (about 65% here) and a long ring.
# Ziegler and Nichols aimed for a "quarter-amplitude decay", which is fine for a chemical plant and far too lively for
# an engine, where overshoot means over-temperature. It's a starting point, never the answer.

# %% [markdown]
# ## Task 6 · The big step, and windup
#
# Now ask for **+40%** with `Kp = 4, Ki = 6`. The demand hits the valve's stop at 55 and stays there for a while.
#
# *Everyday version: you're pushing a car that's stuck against a kerb, and someone keeps a tally of "how far it should
# have moved by now". When the car finally rolls free, the tally is huge, and you shove it straight past where you wanted it.*
#
# While the fuel is pinned at its limit, the integral keeps counting an error it can do nothing about.
# **Fix it:** write `PIAntiWindup.update`. Same as `PIController.update`, but **don't** integrate when the output is clamped
# **and** the error has the sign that pushes further into the limit. (That's "clamping" anti-windup.)

# %%
# TASK 6: write update() with clamping anti-windup.
class PIAntiWindup(PIController):
    def update(self, e, Ts):
        v = self.raw(e, Ts)
        u = min(max(v, self.u_min), self.u_max)
        pushing_further = (v != u) and (np.sign(e) == np.sign(v - u))
        if not pushing_further:
            self.I += self.Ki * e * Ts
        return u

# %%
with task(6, "windup and anti-windup"):
    wound = simulate(PIController(4, 6), r=40, T=15)
    fixed = simulate(PIAntiWindup(4, 6), r=40, T=15)
    os_w, ts_w, _ = metrics(wound, 40)
    os_f, ts_f, _ = metrics(fixed, 40)
    print(f"  without anti-windup: overshoot {os_w:.1f}%, settles {ts_w:.1f} s")
    print(f"  with anti-windup:    overshoot {os_f:.1f}%, settles {ts_f:.1f} s")
    check(os_f < 6, "anti-windup works: the overshoot collapsed.",
          f"your overshoot is {os_f:.0f}%; look at the condition for skipping the integration.")
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(9, 5.2), sharex=True, height_ratios=[3, 1.4])
    a1.plot(wound["t"], np.full_like(wound["t"], 40), color=C.ink3, ls="--", lw=1.4)
    a1.plot(wound["t"], wound["n"], color=C.hot)
    a1.plot(fixed["t"], fixed["n"], color=C.ink)
    label_end(a1, wound["t"][np.argmax(wound["n"])], wound["n"].max() + 3, f"windup: {os_w:.0f}% overshoot", color=C.hot, ha="center")
    label_end(a1, 14.8, 36, f"anti-windup: {os_f:.1f}%", color=C.ink, ha="right")
    a1.set_ylim(top=wound["n"].max() + 7)
    a1.set(ylabel="N2 change (%)", title="Big step +40%, Kp 4, Ki 6")
    a2.plot(wound["t"], wound["u"], color=C.hot, lw=1.4)
    a2.plot(fixed["t"], fixed["u"], color=C.fuel, lw=1.6)
    limit_line(a2, y=U_MAX)
    a2.set(xlabel="time (s)", ylabel="fuel demand")
    show()

# %% [markdown]
# **Teacher's notes.** About 33% overshoot without, about 2.5% with: the page's numbers exactly. The fuel trace shows why:
# without anti-windup the demand stays pinned at 55 long after the speed has passed 40, because the integral has to
# "unwind" everything it stored. The same idea, called **bumpless transfer**, is how six limit loops share one fuel valve in Exercise 2.

# %% [markdown]
# ## Task 7 · One set of gains can't fly the whole flight
#
# At take-off the spool's time constant drops to **0.35 s**: the engine is seven times livelier. The small lags haven't changed.
#
# **(a)** Find `Ku` at take-off with your task 3 function. Compare it with the idle gains you liked (Kp 5).
#
# **(b)** Design take-off gains `(Kp_to, Ki_to)` with overshoot under 10% and settling under 2 s, and cruise gains
# `(Kp_cr, Ki_cr)` for `τ = 0.8 s`. Put them in `GAINS` below.
#
# **(c)** Write `scheduled_gains(N2)`: interpolate Kp and Ki linearly between N2 = 60% (idle), 75% (cruise-like) and 100% (take-off).
# The sequence simulator below steps the target from 60 to 100% in 10% steps, and the engine's time constant changes with
# speed exactly as in the module's engine model: `τ = 1 / (0.6 · dwf_ss/dN2)`.

# %%
def tau_of_N2(N2pct):
    """Local spool time constant from the module's engine model (§5): 1 / (KA * dwfSS/dn2)."""
    s = (N2pct / 100 - 0.60) / 0.40
    return 1.0 / (0.6 * (0.25 + 1.68 * s) / 0.40)


def simulate_sequence(gains_at, steps=(60, 70, 80, 90, 100), hold=4.0, Ts=0.02, dt=0.002, anti_windup=True):
    """Idle to take-off in steps. gains_at(N2pct) -> (Kp, Ki), looked up every frame from the measured speed."""
    T = hold * len(steps)
    N = int(round(T / dt)); every = int(round(Ts / dt)); nd = int(round(T_DELAY / dt))
    pipe = np.zeros(nd + 1); kp_ = 0
    N2 = float(steps[0]); ua = 0.0; m = N2; I = 0.0; u = 0.0
    out = {k: np.empty(N) for k in ("t", "N2", "r")}
    for k in range(N):
        t = k * dt
        r = steps[min(int(t // hold), len(steps) - 1)]
        if k % every == 0:
            Kp, Ki = gains_at(m)
            e = r - m
            v = Kp * e + I
            u = min(max(v, U_MIN), U_MAX)
            if not (anti_windup and v != u and np.sign(e) == np.sign(v - u)):
                I += Ki * e * Ts
        ud = pipe[kp_]; pipe[kp_] = ua; kp_ = (kp_ + 1) % len(pipe)
        tau = tau_of_N2(min(max(N2, 60), 105))
        N2 += dt / tau * (-(N2 - steps[0]) + ud)     # deviation model around idle, gain 1
        ua += dt / TAU_ACT * (u - ua)
        m += dt / TAU_SENSE * (N2 - m)
        out["t"][k], out["N2"][k], out["r"][k] = t, N2, r
    return out


print(f"tau at 60, 75, 100% N2: {tau_of_N2(60):.2f}, {tau_of_N2(75):.2f}, {tau_of_N2(100):.2f} s")

# %%
# TASK 7: fill in cruise and take-off gains, and write scheduled_gains(N2).
GAINS = {
    "idle": (5.0, 2.0),      # from task 4
    "cruise": (2.5, 2.5 / 0.8),
    "takeoff": (1.0, 2.9),
}


def scheduled_gains(N2):
    pts = [60, 75, 100]
    kps = [GAINS["idle"][0], GAINS["cruise"][0], GAINS["takeoff"][0]]
    kis = [GAINS["idle"][1], GAINS["cruise"][1], GAINS["takeoff"][1]]
    return np.interp(N2, pts, kps), np.interp(N2, pts, kis)

# %%
with task(7, "gain scheduling"):
    Ku_to, Pu_to = ultimate_gain_sim(0.35)
    Ku_cr, _ = ultimate_gain_sim(0.8)
    print(f"  ultimate gain: idle {Ku_sim:.1f} | cruise {Ku_cr:.1f} | take-off {Ku_to:.1f}")
    check(4 < Ku_to < 7, f"take-off Ku = {Ku_to:.1f}: the idle Kp of 5 is right at the edge.",
          f"take-off Ku = {Ku_to:.1f}; expect about 5.5.")
    to = simulate(PIAntiWindup(*GAINS["takeoff"]), tau=0.35, r=10)
    os_to, ts_to, _ = metrics(to, 10)
    check(os_to < 10 and ts_to < 2, f"take-off gains: overshoot {os_to:.1f}%, settles {ts_to:.2f} s.",
          f"take-off: overshoot {os_to:.1f}%, settling {ts_to:.2f} s; aim for < 10% and < 2 s (try Kp near 1).")
    fixed_idle = simulate_sequence(lambda N2: GAINS["idle"])
    sched = simulate_sequence(scheduled_gains)
    tail = fixed_idle["t"] > 18                     # the last 2 s, after the final step has had time to settle
    swing_fixed = np.ptp(fixed_idle["N2"][tail]); swing_sched = np.ptp(sched["N2"][tail])
    check(swing_sched < 0.2 * swing_fixed,
          f"2 s after the last step: idle gains still swing {swing_fixed:.1f} points; the schedule, {swing_sched:.2f}.",
          f"scheduled swing {swing_sched:.1f} is not much better than fixed ({swing_fixed:.1f}). Check scheduled_gains().")
    fig, ax = plt.subplots(figsize=(10, 4.4))
    ax.plot(sched["t"], sched["r"], color=C.ink3, ls="--", lw=1.4)
    ax.plot(fixed_idle["t"], fixed_idle["N2"], color=C.hot, lw=1.6)
    ax.plot(sched["t"], sched["N2"], color=C.ink)
    label_end(ax, 15.8, 107, "idle gains everywhere: calm at idle, shaking at take-off", color=C.hot, ha="right")
    label_end(ax, 8.3, 72, "gain schedule", color=C.ink)
    ax.set(xlabel="time (s)", ylabel="N2 (%)", ylim=(55, 112), title="Idle to take-off in 10% steps")
    show()

# %% [markdown]
# **Teacher's notes.** Take-off `Ku` comes out about 5.3 (paper: 5.7). With the idle gains the take-off step rings on and on,
# exactly as the page warns. `Kp = 1, Ki = 2.9` gives about 9% overshoot and 1.3 s settling at take-off; cruise
# `Kp = 2.5, Ki = Kp/0.8` is calm. Real FADECs hold tables of gains against corrected speed (and often altitude and Mach),
# interpolated every frame. Notice we interpolate on the **measured** speed: the schedule itself is part of the loop.

# %% [markdown]
# ## Task 8 (stretch) · Bode plot and margins
#
# Designers want a **gain margin** of about 6 dB (you could double the gain before instability) and a **phase margin**
# of 45 to 60° at every flight condition. Compute the loop's frequency response `L(jω) = C(jω)·G(jω)` with
# `C = Kp + Ki/(jω)` and `G = e^(−jωTd) / ((1 + jωτ)(1 + jωτa)(1 + jωτs))`. Read both margins for the idle PI design (Kp 5, Ki 2)
# and for the idle gains at take-off. (`scipy.signal.freqs` can do the rational part; the delay is just a phase.)

# %%
# TASK 8 (stretch): return (gain_margin_dB, phase_margin_deg) for PI gains on a spool with time constant tau.
def margins(Kp, Ki, tau, Ts=0.02):
    w = np.logspace(-2, 3, 20000)
    from scipy import signal
    num = np.polymul([Kp, Ki], [1.0])                              # C(s) = (Kp s + Ki)/s
    den = np.polymul([1, 0], np.polymul([tau, 1], np.polymul([TAU_ACT, 1], [TAU_SENSE, 1])))
    _, L = signal.freqs(num, den, worN=w)
    L = L * np.exp(-1j * w * (T_DELAY + Ts / 2))                  # delay, plus half a frame for the hold
    mag, ph = np.abs(L), np.unwrap(np.angle(L))
    i180 = np.argmax(ph <= -np.pi)
    gm_db = -20 * np.log10(mag[i180])
    ic = np.argmax(mag <= 1.0)
    pm = 180 + np.degrees(ph[ic])
    return gm_db, pm

# %%
with task(8, "stretch: margins"):
    gm_i, pm_i = margins(5, 2, 2.5)
    gm_t, pm_t = margins(5, 2, 0.35)
    gm_s, pm_s = margins(*GAINS["takeoff"], 0.35)
    print(f"  idle gains at idle:     GM {gm_i:5.1f} dB, PM {pm_i:5.1f} deg")
    print(f"  idle gains at take-off: GM {gm_t:5.1f} dB, PM {pm_t:5.1f} deg")
    print(f"  take-off gains:         GM {gm_s:5.1f} dB, PM {pm_s:5.1f} deg")
    check(gm_i > 12 and gm_t < 3, "idle is comfortable; the same gains at take-off have almost no gain margin left.",
          f"GM idle {gm_i:.1f} dB, take-off {gm_t:.1f} dB. Expect roughly 15 dB and 1 dB.")

# %% [markdown]
# **Teacher's notes.** Idle gains at idle: about 15 dB of gain margin and 67° of phase margin: very safe. The same gains at take-off:
# about 0 dB and 1°: right on the edge, exactly what the simulation showed (it rings for ever). The take-off gains (Kp 1, Ki 2.9):
# about 12 dB and 58°, inside the designer's comfort zone. Notice the half-frame delay (`Ts/2`) we added for the
# controller's hold: leave it out and every margin looks a little rosier than the truth.
#
# ### Summary table (what the solution prints below)

# %%
rows = []
for name, ctl, tau_, r_ in [
    ("Idle, P only, Kp 5", PIController(5, 0), 2.5, 10),
    ("Idle, Kp 5, Ki 2 (Ki = Kp/tau)", PIController(5, 2), 2.5, 10),
    ("Idle, Ziegler-Nichols", zn_pi(Ku_sim, Pu_sim), 2.5, 10),
    ("Idle, Kp 4 Ki 6, big step, no anti-windup", PIController(4, 6), 2.5, 40),
    ("Idle, Kp 4 Ki 6, big step, anti-windup", PIAntiWindup(4, 6), 2.5, 40),
    ("Take-off, idle gains (Kp 5, Ki 2)", PIController(5, 2), 0.35, 10),
    ("Take-off, Kp 1, Ki 2.9", PIController(1, 2.9), 0.35, 10),
]:
    res_ = simulate(ctl, tau=tau_, r=r_, T=15)
    o, s, l = metrics(res_, r_)
    ringing = np.ptp(res_["n"][res_["t"] > 13]) > 0.02 * r_
    rows.append((name, o, "rings" if ringing else ("never" if abs(l) > 0.02 else f"{s:6.2f} s"), l))
print(f"{'design':46s} {'overshoot':>10s} {'settle':>8s} {'leftover':>9s}")
for name, o, st, l in rows:
    print(f"{name:46s} {o:9.1f}% {st:>8s} {l * 100:8.2f}%")
print("\nPage values (Stop 4): P-only leftover 17%; Kp5/Ki2 overshoot < 1%, ~1.0 s; Ku idle ~27, cruise ~9.5, take-off ~5.5;"
      "\ntake-off Kp1/Ki2.9 ~8% and ~1.3 s; big step 33% without anti-windup, ~2.5% with.")

# %% [markdown]
# ## What you can now do
#
# Tune a PI speed loop by reasoning; explain the leftover error and the ceiling on gain; recognise windup and fix it;
# and explain why one set of gains can't serve the whole flight.
#
# **Go deeper.** K. J. Åström & R. M. Murray, *Feedback Systems* (free online), ch. 10 to 11; K. J. Åström & T. Hägglund,
# *Advanced PID Control* (ISA, 2006) for anti-windup; J. G. Ziegler & N. B. Nichols, "Optimum settings for automatic controllers",
# *Trans. ASME* 64 (1942). Next: **Exercise 2**, where six limit loops compete for the same fuel valve.

# %%
summary()
finish()
