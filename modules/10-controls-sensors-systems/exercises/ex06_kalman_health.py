# %% [markdown]
# # Exercise 6 · Build the twin
# **Module 10, Controls, sensors & engine systems · PhD / research · about 90 minutes · concept k10 (needs f3, k2)**
#
# > *A good thermostat learns your house. It knows that on a cold morning the heating must start 40 minutes early, and if the
# > house warms slower than expected, it suspects an open window. It has a picture of the house in its head, and keeps checking
# > the picture against reality.*
#
# The things an engine's computer cares about most (thrust, surge margin, turbine entry temperature) can't be measured in flight.
# So it carries a small model of **this** engine and runs it in step with the real one. When the readings drift from the model's,
# a **Kalman filter** nudges the model's "health" knobs until the two agree again. The whole character of that filter is one balance:
# *how much do I trust my model, against how much do I trust my sensors?* (Think of deciding how far to trust the sat-nav against your own eyes.)
#
# **What you'll be able to do by the end**
# - write a Kalman filter in five lines and use it to estimate a hidden turbine-efficiency loss;
# - tune it, and draw the trade-off between catching a change quickly and holding a steady estimate;
# - test **observability** and see, in a picture, why one thermometer can't tell a tired turbine from a lying thermometer;
# - check a filter's health from its innovations, and use the twin to catch (and blame correctly) a failed sensor;
# - (stretch) write an extended Kalman filter on the nonlinear engine model.
#
# Cells marked `# TASK n` are yours. `hint(n)` prints a hint.
#
# > **Stuck for more than 15 minutes? The worked solution is in `solutions/`. Try the hint first.**

# %%
"""Exercise 6: Build the twin (k10).

Goal: estimate engine health with a Kalman filter, and understand what it can and can't see.
You'll learn: state-space models, the Kalman filter, tuning (process noise), observability, covariance ellipses,
              innovation whiteness, analytical redundancy (sensor fault detection), the extended Kalman filter.
Time: about 90 min. Prerequisites: f3 (linear algebra, probability), k2 (Exercise 2).
Run: as a notebook, or `python ex06_kalman_health.py`. Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE))

import numpy as np
import matplotlib.pyplot as plt
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "Inside the loop, in this order: measure (n_meas = n + noise, egt_meas = 12u - 3n - 9h + b + noise), "
       "controller (e = r - n_meas; u = 3e + I; then I += 3 e dt), record, then move the truth: n += dt/TAU (-n + u + 0.8 h).",
    2: "y = z - (H @ x + D * u); S = H @ P @ H.T + R; K = P @ H.T @ np.linalg.inv(S); x = x + K @ y; "
       "P = (I - K @ H) @ P. Record. Then x = F @ x + B * u; P = F @ P @ F.T + Q.",
    3: "For each q_h: run the filter on the bird scenario, detection = first time after 20 s with |h_hat - h| < 0.3, "
       "jitter = std of h_hat over the last 20 s.",
    4: "O = np.vstack([H, H @ F, H @ F @ F]); np.linalg.matrix_rank(O, tol=1e-6). For the ellipse: eigen-decompose the 2x2 "
       "block of P for (h, b); semi-axes are 2 sqrt(eigenvalue) along the eigenvectors.",
    5: "Normalise the EGT innovation by sqrt(S[1,1]); autocorrelation at lag k = mean(e[:-k] e[k:]) / mean(e^2). "
       "White noise stays inside +/- 1.96/sqrt(N) at almost every lag.",
    6: "b_hat = X[:, 2], sd = np.sqrt(P[:, 2, 2]); find the first index where |b_hat| > min_bias and |b_hat| > k sd; return T at it.",
    7: "State [n2, need]. f = n2 + dt KA (wf - need wf_ss(n2)). Jacobian F = [[1 - dt KA need wf_ss'(n2), -dt KA wf_ss(n2)], [0, 1]]. "
       "Measurement n2 only: H = [[1, 0]].",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The engine and its sensors (the module's Bench 13)
#
# Everything is a small **deviation** from a reference point, sampled every `dt = 0.1 s`:
#
# - `n`: core speed deviation (%); `u`: fuel deviation (units); `h`: turbine efficiency change (%), **hidden**;
#   `b`: EGT sensor bias (°C), hidden.
# - Spool: `n[k+1] = n[k] + (dt/τ)(−n[k] + u[k] + 0.8 h[k])`, τ = 1 s. A worse turbine (h < 0) slows the spool.
# - EGT: `egt = 12u − 3n − 9h + b`. More fuel, hotter; a worse turbine, hotter.
# - A speed loop holds the core: `u = 3e + I`, `I += 3e·dt`, `e = 0 − n_meas`. So when the turbine loses efficiency, the
#   loop quietly adds fuel to keep the speed, and the EGT rises. That rise is the clue.
# - Sensors: `n_meas = n + N(0, 0.1²)`, `egt_meas = egt + N(0, 3²)`.
#
# **Scenarios:** *bird* (h steps from 0 to −2% at 20 s) and *slow wear* (h ramps to −2.4% over 120 s).

# %%
DT, TAU, T_END = 0.1, 1.0, 120.0
T = np.arange(int(round(T_END / DT))) * DT


def h_scenario(name):
    if name == "bird":
        return np.where(T >= 20, -2.0, 0.0)
    if name == "wear":
        return -2.4 * T / T_END
    raise ValueError(name)

# %% [markdown]
# ## Task 1 · Simulate the truth
#
# Write `simulate(h, b=None, seed=0, r=None)`: the true engine with its speed loop. Inputs: arrays `h` (and optionally `b`, the bias,
# and `r`, a speed target) over `T`. Return a dict with arrays `n, u, n_meas, egt_meas` (and pass `h`, `b` through).
# Order inside each step: measure → control → record → move the truth.

# %%
# TASK 1
def simulate(h, b=None, seed=0, r=None):
    rng = np.random.default_rng(seed)
    b = np.zeros_like(T) if b is None else b
    r = np.zeros_like(T) if r is None else r
    out = {k: np.zeros_like(T) for k in ("n", "u", "n_meas", "egt_meas")}
    n, I = 0.0, 0.0
    for k in range(len(T)):
        # YOUR CODE HERE
        raise NotImplementedError
    out.update(h=h, b=b)
    return out

# %%
with task(1, "the truth"):
    d = simulate(h_scenario("bird"), seed=1)
    du = d["u"][T > 60].mean()
    degt = d["egt_meas"][T > 60].mean() - d["egt_meas"][(T > 5) & (T < 19)].mean()
    check(abs(du - 1.6) < 0.15 and abs(degt - 37) < 4,
          f"after the bird the loop adds {du:.2f} units of fuel and EGT rises {degt:.0f} °C (paper: 1.6 and 37).",
          f"fuel rise {du:.2f} (expect 1.6), EGT rise {degt:.1f} (expect 37). Check the order: measure, control, record, move.")
    fig, (a, b_) = plt.subplots(2, 1, figsize=(10, 5), sharex=True)
    a.plot(T, d["n_meas"], ".", color=C.ink3, ms=2)
    a.plot(T, d["n"], color=C.ink, lw=1.4)
    a.set(ylabel="core speed dev. (%)", title="The bird at 20 s: speed barely notices, EGT does")
    b_.plot(T, d["egt_meas"], ".", color=C.hot, ms=2)
    b_.plot(T, d["u"] * 10, color=C.fuel, lw=0.8, alpha=0.9)
    label_end(b_, 2, 52, "orange dots: EGT reading    green: fuel x 10", color=C.ink2)
    b_.set_ylim(-15, 60)
    b_.set(xlabel="time (s)", ylabel="EGT dev. (°C)")
    show()

# %% [markdown]
# ## Task 2 · The Kalman filter, in five lines
#
# State `x = [n, h]` (h modelled as a random walk), `x[k+1] = F x + B u + w`, `z = H x + D u + v`:
#
# `F = [[1 − dt/τ, 0.8 dt/τ], [0, 1]]`, `B = [dt/τ, 0]`, `H = [[1, 0], [−3, −9]]`, `D = [0, 12]`, `Q = diag(1e-4, q_h)`,
# `R = diag(0.1², 3²)·scale`.
#
# **Predict, then correct.** *Update:* `y = z − (H x + D u)` (the surprise, or **innovation**); `S = H P Hᵀ + R`; `K = P Hᵀ S⁻¹`;
# `x = x + K y`; `P = (I − K H) P`. *Predict:* `x = F x + B u`; `P = F P Fᵀ + Q`. Start from `x = 0`, `P = I`.
#
# `K` is a dial between 0 (ignore the sensors) and "believe the sensors completely". The filter sets it from the two uncertainties.
#
# Write `kalman(model, Z, U)`; `model` is a dict with F, B, H, D, Q, R. Return the estimates `X` (N × nx), covariances `P` (N × nx × nx),
# innovations `Y` (N × nz) and their covariances `S` (N × nz × nz), each recorded **after** the update.

# %%
def model_nh(q_h=1e-4, scale=1.0):
    a = DT / TAU
    return dict(F=np.array([[1 - a, 0.8 * a], [0, 1]]), B=np.array([a, 0.0]),
                H=np.array([[1.0, 0], [-3, -9]]), D=np.array([0.0, 12]),
                Q=np.diag([1e-4, q_h]), R=np.diag([0.1 ** 2, 3.0 ** 2]) * scale)


def measurements(d, speed=True):
    Z = np.column_stack([d["n_meas"], d["egt_meas"]])
    return Z if speed else Z[:, 1:]


# TASK 2
def kalman(model, Z, U):
    F, B, H, D, Q, R = (model[k] for k in ("F", "B", "H", "D", "Q", "R"))
    nx, N = F.shape[0], len(U)
    x, P = np.zeros(nx), np.eye(nx)
    X, Ps = np.zeros((N, nx)), np.zeros((N, nx, nx))
    Y, Ss = np.zeros((N, H.shape[0])), np.zeros((N, H.shape[0], H.shape[0]))
    for k in range(N):
        # YOUR CODE HERE
        raise NotImplementedError
    return X, Ps, Y, Ss


def catch_time(h_true, h_hat, t0=20.0, tol=0.3):
    idx = np.where((T >= t0) & (np.abs(h_hat - h_true) < tol))[0]
    return T[idx[0]] - t0 if len(idx) else np.inf


def jitter(h_hat):
    return h_hat[T >= T_END - 20].std()

# %%
with task(2, "the filter"):
    d = simulate(h_scenario("bird"), seed=1)
    X, P, Y, S = kalman(model_nh(1e-4), measurements(d), d["u"])
    tc, jt = catch_time(d["h"], X[:, 1]), jitter(X[:, 1])
    check(1.5 < tc < 6 and jt < 0.04 and abs(X[-200:, 1].mean() + 2) < 0.1,
          f"q_h = 1e-4: caught the change in {tc:.1f} s, jitter ±{jt:.3f}% (page: 3.3 s, ±0.02%).",
          f"catch time {tc:.1f} s, jitter {jt:.3f}, final h_hat {X[-1, 1]:.2f}. Check the update uses x before the predict.")
    sd = 2 * np.sqrt(P[:, 1, 1])
    fig, (a, b_) = plt.subplots(2, 1, figsize=(10, 5.4), sharex=True, height_ratios=[2.2, 1])
    a.fill_between(T, X[:, 1] - sd, X[:, 1] + sd, color=C.sig, alpha=0.25, lw=0)
    a.plot(T, d["h"], color=C.ink3, ls="--", lw=1.4)
    a.plot(T, X[:, 1], color=C.sig)
    label_end(a, 60, -1.6, "true h (known only because this is a simulation)", color=C.ink3)
    label_end(a, 60, -2.5, "the twin's estimate, ±2σ", color=C.sig)
    a.set(ylabel="turbine efficiency change (%)", title="The twin catches the bird")
    b_.plot(T, Y[:, 1], color=C.hot, lw=0.8)
    b_.set(xlabel="time (s)", ylabel="EGT surprise (°C)")
    show()

# %% [markdown]
# ## Task 3 · Quick or steady? Draw the trade-off
#
# `q_h` says how fast you believe the engine **can** change. Big `q_h`: you trust new readings, react fast, and jitter. Small: smooth and slow.
#
# Write `tradeoff(q_values, seeds)` returning two arrays (mean catch time, mean jitter) over the seeds for the bird scenario.
# The page's challenge: catch the change within 4 s with jitter under ±0.03%. Which `q_h` passes?

# %%
Q_VALUES = np.logspace(-6, -2, 9)


# TASK 3
def tradeoff(q_values, seeds=range(5)):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(3, "the trade-off curve"):
    tcs, jts = tradeoff(Q_VALUES)
    for q, a, b_ in zip(Q_VALUES, tcs, jts):
        flag = "  <- passes (< 4 s, < ±0.03%)" if a < 4 and b_ < 0.03 else ""
        print(f"  q_h = {q:7.0e}: catch {a:5.1f} s, jitter ±{b_:.3f}%{flag}")
    i4 = np.argmin(abs(Q_VALUES - 1e-4))
    check(20 < tcs[0] < 36 and abs(tcs[i4] - 3.3) < 0.7,
          "1e-6 is far too slow (about 28 s); 1e-4 is the sweet spot; 1e-2 jumps at every reading.",
          f"at q_h = 1e-6 you get {tcs[0]:.1f} s (expect about 28) and at 1e-4 {tcs[i4]:.1f} s (expect 3.3).")
    fig, ax = plt.subplots(figsize=(8, 4.6))
    ax.plot(jts, tcs, "-", color=C.ink3, lw=1)
    sc = ax.scatter(jts, tcs, c=np.log10(Q_VALUES), cmap="plasma", s=70, zorder=3)
    for q, a, b_ in zip(Q_VALUES[::2], tcs[::2], jts[::2]):
        label_end(ax, b_ * 1.1, a, f"q_h = {q:.0e}", color=C.ink2)
    ax.add_patch(plt.Rectangle((1e-3, 0), 0.03 - 1e-3, 4, color=C.fuel, alpha=0.12))
    label_end(ax, 0.0045, 2.6, "the target box", color=C.fuel)
    ax.set(xscale="log", yscale="log", xlabel="jitter (std of h estimate, %)", ylabel="time to catch the bird (s)",
           title="You can have quick, or steady; tuning picks the point")
    show()

# %% [markdown]
# ## Task 4 · Tired turbine, or lying thermometer?
#
# *Everyday version: you can't tell from the bathroom scale alone whether you gained weight or the scale drifted.*
#
# Add a third state, the EGT sensor's bias `b` (random walk, `q_b = 1e-4`). Truth: `b` steps to +15 °C at 40 s, `h` to −1.5% at 70 s.
# Run the filter **with** and **without** the speed sensor.
#
# Write `model_nhb(speed=True)` and `obs_rank(model)`: the rank of `O = [H; HF; HF²]` (`np.linalg.matrix_rank`, tol 1e-6).
# Then write `ellipse(P2, k=2)` returning the x, y points of the 2σ ellipse of a 2 × 2 covariance (for the (h, b) block).

# %%
# TASK 4
def model_nhb(speed=True, q_h=1e-4, q_b=1e-4):
    # YOUR CODE HERE
    raise NotImplementedError


def obs_rank(model):
    # YOUR CODE HERE
    raise NotImplementedError


def ellipse(P2, k=2.0, n=100):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(4, "observability"):
    hB = np.where(T >= 70, -1.5, 0.0); bB = np.where(T >= 40, 15.0, 0.0)
    dB = simulate(hB, b=bB, seed=1)
    runs = {}
    for sp in (True, False):
        m = model_nhb(speed=sp)
        Xb, Pb, *_ = kalman(m, measurements(dB, speed=sp), dB["u"])
        runs[sp] = (Xb, Pb, obs_rank(m))
        print(f"  speed sensor {'on ' if sp else 'off'}: rank {runs[sp][2]} of 3; final h = {Xb[-1, 1]:+.2f}%, b = {Xb[-1, 2]:+.1f} °C")
    (Xon, Pon, ron), (Xoff, Poff, roff) = runs[True], runs[False]
    check(ron == 3 and roff == 2 and abs(Xon[-1, 1] + 1.5) < 0.2 and abs(Xon[-1, 2] - 14) < 2.5 and Xoff[-1, 1] < -2.3,
          "with the speed sensor: both found (about -1.5% and +14 °C). Without: rank 2, and a confident wrong split.",
          "expect rank 3 with the speed sensor and 2 without; and estimates near (-1.5, +14) with it.")
    dW = simulate(hB, b=bB, seed=1, r=np.where((T >= 50) & (T < 60), np.where(np.floor(T) % 2 == 0, 1.0, -1.0), 0.0))
    Xw, *_ = kalman(model_nhb(speed=False), measurements(dW, speed=False), dW["u"])
    print(f"  'wiggle the lever' without the speed sensor: h = {Xw[-1, 1]:+.2f}%, b = {Xw[-1, 2]:+.1f} °C  (still stuck)")
    fig, (a, b_) = plt.subplots(1, 2, figsize=(12, 4.6))
    for Xr, col, lab in [(Xon, C.sig, "with speed sensor"), (Xoff, C.hot, "EGT only")]:
        a.plot(T, Xr[:, 1], color=col, lw=1.6)
        a.plot(T, Xr[:, 2] / 10, color=col, lw=1.6, ls=":")
    a.plot(T, hB, color=C.ink3, ls="--", lw=1.2); a.plot(T, bB / 10, color=C.ink3, ls="--", lw=1.2)
    label_end(a, 2, 1.25, "dotted: bias b / 10 (°C)   solid: h (%)", color=C.ink2)
    label_end(a, 75, -2.55, "EGT only: wrong split", color=C.hot)
    label_end(a, 75, -1.25, "with speed: right", color=C.sig)
    a.set(xlabel="time (s)", ylabel="estimate", title="Who's to blame for the hot EGT?")
    for Pr, col in [(Pon, C.sig), (Poff, C.hot)]:
        ex, ey = ellipse(Pr[-1][1:, 1:])
        b_.plot(ex, ey, color=col, lw=2)
    hh = np.linspace(-1, 1, 10)
    b_.plot(hh, 9 * hh, color=C.ink3, ls=":", lw=1)
    label_end(b_, 0.15, 5.5, "-9h + b = constant", color=C.ink3)
    label_end(b_, -0.95, -7.5, "orange: EGT only, stretched along the line\npurple: with speed, small and round-ish", color=C.ink2)
    b_.set(xlim=(-1, 1), ylim=(-10, 10), xlabel="h error (%)", ylabel="b error (°C)",
           title="2σ uncertainty in (h, b) at the end")
    show()

# %% [markdown]
# ## Task 5 · Is my filter healthy? Listen to its surprises
#
# If the model and the tuning are right, the innovations are **white**: today's surprise tells you nothing about tomorrow's.
# If they're wrong, surprises come in runs. Test it: write `autocorr(e, max_lag)` (normalised autocorrelation, lags 1..max_lag).
#
# Compare two filters on the **slow wear** scenario: a well-tuned one (`q_h = 1e-4`) and an over-confident one (`q_h = 1e-8`,
# which believes the engine never changes). Count how many of the first 30 lags fall outside `±1.96/√N`.

# %%
# TASK 5
def autocorr(e, max_lag=30):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(5, "innovation whiteness"):
    dWr = simulate(h_scenario("wear"), seed=4)
    out = {}
    for q in (1e-4, 1e-8):
        _, _, Yw, Sw = kalman(model_nh(q), measurements(dWr), dWr["u"])
        nu = Yw[:, 1] / np.sqrt(Sw[:, 1, 1])
        ac = autocorr(nu[100:], 30)
        out[q] = (ac, int(np.sum(np.abs(ac) > 1.96 / np.sqrt(len(nu) - 100))), nu)
        print(f"  q_h = {q:.0e}: {out[q][1]} of 30 lags outside the white-noise band")
    check(out[1e-4][1] <= 4 and out[1e-8][1] >= 10,
          "well tuned: white. Over-confident: its surprises come in long runs. The filter is telling you it's wrong.",
          "expect at most a few lags outside the band for 1e-4 and many for 1e-8. Did you remove the mean and normalise?")
    fig, (a, b_) = plt.subplots(1, 2, figsize=(12, 3.8))
    lags = np.arange(1, 31); band = 1.96 / np.sqrt(len(T) - 100)
    for q, col, off in [(1e-4, C.sig, -0.18), (1e-8, C.hot, 0.18)]:
        a.bar(lags + off, out[q][0], width=0.36, color=col, label=f"q_h = {q:.0e}")
    a.axhspan(-band, band, color=C.ink, alpha=0.08)
    a.set(xlabel="lag (samples)", ylabel="autocorrelation", title="Surprises: random, or in runs?")
    a.legend(loc="center right")
    b_.plot(T, out[1e-8][2], color=C.hot, lw=0.8); b_.plot(T, out[1e-4][2], color=C.sig, lw=0.8)
    b_.set(xlabel="time (s)", ylabel="normalised EGT innovation", title="Slow wear: the over-confident filter drifts")
    show()

# %% [markdown]
# ## Task 6 · The twin as a spare sensor: engine or thermometer?
#
# At 90 s the EGT thermocouple's junction cracks and the reading jumps by +25 °C. **Detecting** that something happened is easy: any
# big surprise will do. But the bird at 20 s is also a big surprise! The hard part is **isolating** it: did the engine change, or the
# sensor? Task 4 told you the answer: with the speed sensor, wear and bias are separately observable. So run the three-state twin
# and watch its bias estimate. That's **analytical redundancy**: a model standing in as a second opinion on the sensor.
#
# Write `detect_fault(X, P, k=4.0, min_bias=8.0)`: return the first time the estimated bias `b̂` is both larger than `min_bias` °C and
# larger than `k` standard deviations (`√P[2,2]`), or `None`. Check: **no false alarms** on five runs where only the bird happens, and a
# prompt alarm when the sensor fails.

# %%
# TASK 6
def detect_fault(X, P, k=4.0, min_bias=8.0):
    # YOUR CODE HERE
    raise NotImplementedError

# %%
with task(6, "sensor fault isolation"):
    m3 = model_nhb(speed=True)
    alarms_clean = []
    for s in range(5):
        d_ = simulate(h_scenario("bird"), seed=s)
        Xc, Pc, *_ = kalman(m3, measurements(d_), d_["u"])
        alarms_clean.append(detect_fault(Xc, Pc))
    dF = simulate(h_scenario("bird"), b=np.where(T >= 90, 25.0, 0.0), seed=2)
    XF, PF, YF, SF = kalman(m3, measurements(dF), dF["u"])
    t_alarm = detect_fault(XF, PF)
    check(all(a is None for a in alarms_clean) and t_alarm is not None and 90 <= t_alarm < 112,
          f"no false alarms on 5 bird-strike runs; the failed sensor is isolated at {t_alarm:.1f} s "
          f"({t_alarm - 90:.1f} s after it cracked), while the bird is correctly blamed on the turbine.",
          f"false alarms: {alarms_clean}; fault flagged at {t_alarm}. Use the bias state X[:, 2] and its sd sqrt(P[:, 2, 2]).")
    nuF = YF[:, 1] / np.sqrt(SF[:, 1, 1])
    fig, (a, b_) = plt.subplots(2, 1, figsize=(10, 5.4), sharex=True)
    a.plot(T, nuF, color=C.hot, lw=0.9)
    a.set(ylabel="normalised EGT surprise", title="Two big surprises. Which one is the sensor?")
    label_end(a, 22, nuF[T > 19].max() * 0.8, "the bird", color=C.ink2)
    label_end(a, 92, nuF[T > 89].max() * 0.8, "the crack", color=C.ink2)
    b_.plot(T, XF[:, 1] * 10, color=C.sig, lw=1.5)
    b_.plot(T, XF[:, 2], color=C.oil, lw=1.5)
    limit_line(b_, y=8.0)
    b_.axvline(t_alarm, color=C.accent, lw=2)
    label_end(b_, t_alarm + 1, 20, "EGT sensor: FAIL", color=C.accent_text)
    label_end(b_, 30, -24, "h estimate x 10 (%)", color=C.sig)
    label_end(b_, 30, 4, "bias estimate (°C)", color=C.oil)
    b_.set(xlabel="time (s)", ylabel="twin's estimates", ylim=(-30, 32))
    show()

# %% [markdown]
# ## Task 7 (stretch) · An extended Kalman filter on the nonlinear engine
#
# Now the real (§5) spool model from Exercise 2: `dn2/dt = 0.6 (wf − need · wf_ss(n2))`, where `need` is a **fuel-need multiplier**
# (1.00 new; a deteriorated engine needs more fuel to hold each speed). A governor holds 85% N2 and later steps to 92%. `need` creeps
# from 1.00 to 1.05. Measure only `n2` (noise 0.002). Estimate `need`.
#
# The EKF is your Task 2 filter with the model linearised around the current estimate at each step:
# `F = ∂f/∂x = [[1 − dt·0.6·need·wf_ss'(n2), −dt·0.6·wf_ss(n2)], [0, 1]]`. Write `ekf_need(n2_meas, wf)` returning the estimated `need` over time.

# %%
KA = 0.6


def wf_ss(n2):
    s = (n2 - 0.6) / 0.4
    return 0.11 + 0.25 * s + 0.84 * s * s


def dwf_ss(n2):
    s = (n2 - 0.6) / 0.4
    return (0.25 + 1.68 * s) / 0.4


def engine_run(seed=0, dt=0.02, T_run=120.0):
    rng = np.random.default_rng(seed)
    t = np.arange(int(T_run / dt)) * dt
    need = 1.0 + 0.05 * np.clip((t - 20) / 60, 0, 1)
    target = np.where(t < 70, 0.85, 0.92)
    n2, I = 0.85, 0.0
    n2m, wf = np.zeros_like(t), np.zeros_like(t)
    for k in range(len(t)):
        m = n2 + rng.normal(0, 0.002)
        e = target[k] - m
        w = wf_ss(target[k]) + 6.0 * e + I
        I += 4.0 * e * dt
        n2m[k], wf[k] = m, w
        n2 += dt * KA * (w - need[k] * wf_ss(n2))
    return t, n2m, wf, need, dt


# TASK 7 (stretch)
def ekf_need(n2_meas, wf, dt, q_need=1e-7):
    x = np.array([n2_meas[0], 1.0]); P = np.diag([1e-4, 1e-2])
    Q = np.diag([1e-8, q_need]); R = np.array([[0.002 ** 2]]); H = np.array([[1.0, 0.0]])
    est = np.zeros(len(wf))
    for k in range(len(wf)):
        # YOUR CODE HERE
        raise NotImplementedError
    return est

# %%
with task(7, "stretch: extended Kalman filter"):
    te, n2m, wfe, need_true, dte = engine_run(seed=3)
    need_hat = ekf_need(n2m, wfe, dte)
    err = np.abs(need_hat - need_true)[te > 90].mean()
    check(err < 0.004, f"the EKF tracks the fuel-need multiplier to within {err:.4f} (it ends at {need_hat[-1]:.3f}, truth 1.050).",
          f"mean error after 90 s is {err:.4f}; expect under 0.004. Check the Jacobian's signs.")
    fig, ax = plt.subplots(figsize=(10, 3.8))
    ax.plot(te, need_true, color=C.ink3, ls="--", lw=1.4)
    ax.plot(te, need_hat, color=C.sig, lw=1.4)
    ax.axvline(70, color=C.ink3, lw=0.8, ls=":")
    label_end(ax, 71, 1.005, "lever moved: 85 to 92% N2", color=C.ink3)
    ax.set(xlabel="time (s)", ylabel="fuel-need multiplier", ylim=(0.98, 1.07), title="The twin learns how thirsty this engine has become")
    show()

# %% [markdown]
# ## What you can now do
#
# Write and tune a Kalman filter for a health parameter, test observability, check a filter's health from its innovations, use a
# twin to vote on a sensor, and explain what model-based control buys and what makes it hard to certify.
#
# Next: **Exercise 7** takes this to real fleet data: when will this engine need the workshop?

# %%
summary()
finish()
