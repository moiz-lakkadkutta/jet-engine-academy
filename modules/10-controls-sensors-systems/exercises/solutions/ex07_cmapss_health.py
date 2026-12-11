# %% [markdown]
# # Exercise 7 · When will this engine need the workshop? · WORKED SOLUTION
# **Module 10 · Graduate · about 120 minutes · concepts k7, k10**
#
# The complete version with **Teacher's notes**. Try `../ex07_cmapss_health.ipynb` first.

# %%
"""Exercise 7: When will this engine need the workshop? (k7, k10)

Goal: predict remaining useful life (RUL) from fleet sensor data (NASA C-MAPSS FD001, or a synthetic stand-in).
You'll learn: data loading and cleaning, z-scores, PCA by SVD, a health index, Kalman smoothing,
              least-squares regression with a capped target, RMSE and the PHM08 score, similarity-based prognosis.
Time: about 120 min. Prerequisites: Exercise 6 (Kalman filter); f3 (linear algebra).
Run: as a notebook, or `python ex07_cmapss_health.py`. Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE.parent))

import numpy as np
import matplotlib.pyplot as plt
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "Columns: 0 unit, 1 cycle, 2-4 settings, 5-25 sensors 1-21. So sensor s is column 4 + s. "
       "For engine u: rows = train[train[:, 0] == u].",
    2: "Keep sensors whose standard deviation over the training set is above 1e-6 relative to their mean "
       "(np.std(col) > 1e-6 * abs(mean)). mu and sd come from TRAIN only; apply the same to test.",
    3: "U, s, Vt = np.linalg.svd(Z, full_matrices=False); the first principal direction is Vt[0]; hi = Z @ Vt[0]. "
       "Fix the sign so the correlation of hi with cycle is positive.",
    4: "x = z[0]; P = 1. For each reading: P = P + q; K = P / (P + r); x = x + K (z - x); P = (1 - K) P. Store x.",
    5: "target = min(life_remaining, 125). Build A = [1, features]; w = solve(A.T A + lam I, A.T y). "
       "d = predicted - true; score = sum(exp(-d/13) - 1 for d < 0) + sum(exp(d/10) - 1 for d >= 0).",
    6: "Scatter true RUL (x) against predicted (y); draw the line y = x; colour the late predictions (d > 0).",
    7: "For each training engine, slide a window of the test engine's last W health-index values along it and find the offset with "
       "the smallest mean squared difference. RUL estimate from that engine = its life - (offset + W). Take the median of the best k.",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## Find the data

# %%
DATA = _HERE / "data"
if not DATA.exists() and (_HERE.parent / "data").exists():
    DATA = _HERE.parent / "data"          # running from solutions/


def find_data():
    """Real FD001 in data/ if present; otherwise the synthetic stand-in (made on first use)."""
    real = DATA / "train_FD001.txt"
    if real.exists() and (DATA / "test_FD001.txt").exists() and (DATA / "RUL_FD001.txt").exists():
        return DATA, "NASA C-MAPSS FD001 (real)"
    syn = DATA / "synthetic"
    if not (syn / "train_FD001.txt").exists():
        sys.path.insert(0, str(DATA.parent))
        import make_synthetic_cmapss
        make_synthetic_cmapss.make(syn, seed=0)
    return syn, "SYNTHETIC stand-in (make_synthetic_cmapss.py). Numbers are NOT C-MAPSS results."


SRC, SOURCE = find_data()
print("Data source:", SOURCE)
print("Folder:     ", SRC)
train = np.loadtxt(SRC / "train_FD001.txt")
test = np.loadtxt(SRC / "test_FD001.txt")
rul_test = np.loadtxt(SRC / "RUL_FD001.txt")
print(f"train: {train.shape[0]} rows, {len(np.unique(train[:, 0]))} engines | test: {test.shape[0]} rows, {len(np.unique(test[:, 0]))} engines")

SENSOR_NAMES = {2: "T24 LPC outlet temp", 3: "T30 HPC outlet temp", 4: "T50 LPT outlet temp", 7: "P30 HPC outlet pressure",
                8: "Nf fan speed", 9: "Nc core speed", 11: "Ps30 HPC static pressure", 12: "phi fuel flow / Ps30",
                13: "corrected fan speed", 14: "corrected core speed", 15: "bypass ratio", 17: "bleed enthalpy",
                20: "HPT coolant bleed", 21: "LPT coolant bleed"}

# %% [markdown]
# ## Task 1 · Look before you model
#
# *Everyday version: before a doctor reads your blood test, she looks at you.*
#
# Write `engine(data, u)` returning the rows of engine `u`, and `sensor(rows, s)` returning sensor `s` (1 to 21) as an array.
# The plotting is done for you: three sensors for five engines against cycle. Which sensors drift, and which way?

# %%
# TASK 1
def engine(data, u):
    return data[data[:, 0] == u]


def sensor(rows, s):
    return rows[:, 4 + s]

# %%
with task(1, "look at the data"):
    e1 = engine(train, 1)
    check(e1.shape[1] == 26 and np.all(np.diff(e1[:, 1]) == 1) and np.allclose(sensor(e1, 1), e1[:, 5]),
          f"engine 1 ran {len(e1)} cycles; sensor 1 is column 5.", "engine(train, 1) should return all of engine 1's rows, in cycle order.")
    fig, axs = plt.subplots(1, 3, figsize=(13, 3.8))
    cols = [C.ink, C.sig, C.cold, C.hot, C.fuel]
    for ax, s in zip(axs, (4, 7, 11)):
        for u, col in zip((1, 2, 3, 4, 5), cols):
            r = engine(train, u)
            ax.plot(r[:, 1], sensor(r, s), color=col, lw=0.9)
        ax.set(xlabel="cycle (flights)", title=f"sensor {s}: {SENSOR_NAMES[s]}")
    axs[0].set_ylabel("reading")
    fig.suptitle("Five engines, run until they fail. Each line ends at a failure.", color=C.ink, fontweight="bold")
    show()

# %% [markdown]
# **Teacher's notes.** Temperatures (sensor 4) and the static pressure (11) climb as the engine wears; the delivery pressure (7) falls.
# The noise is large compared with the drift until the last third of life, and the drift *accelerates* near the end. Every engine fails
# at a different cycle: lives in FD001 run from about 128 to 362 cycles.

# %% [markdown]
# ## Task 2 · Drop the dead sensors and put the rest on one scale
#
# Seven sensors in FD001 never change (1, 5, 6, 10, 16, 18, 19). They carry no information, and dividing by their zero spread would blow up.
# Write `useful_sensors(train)` (find them from the data: tiny standard deviation) and `zscore(X, mu, sd)`.
# **Important:** compute `mu` and `sd` from the **training** data only, then apply them to the test data. (Why? Because in service you
# don't get to see the future engines before you set up your scales.)

# %%
# TASK 2
def useful_sensors(data):
    X = data[:, 5:26]
    keep = np.std(X, axis=0) > 1e-6 * np.abs(np.mean(X, axis=0)) + 1e-9
    return [s for s in range(1, 22) if keep[s - 1]]


def zscore(X, mu, sd):
    return (X - mu) / sd

# %%
with task(2, "clean and scale"):
    SENS = useful_sensors(train)
    dropped = sorted(set(range(1, 22)) - set(SENS))
    check(dropped == [1, 5, 6, 10, 16, 18, 19], f"kept {len(SENS)} sensors; dropped {dropped}.",
          f"you dropped {dropped}; expected [1, 5, 6, 10, 16, 18, 19].")
    cols = [4 + s for s in SENS]
    MU, SD = train[:, cols].mean(axis=0), train[:, cols].std(axis=0)
    Ztr, Zte = zscore(train[:, cols], MU, SD), zscore(test[:, cols], MU, SD)
    print(f"  train z-scores: mean {Ztr.mean():.2e}, std {Ztr.std():.3f}")

# %% [markdown]
# ## Task 3 · One number for health: the first principal component
#
# Fourteen sensors, but really one story: the engine is wearing. **Principal component analysis** finds the single direction in
# 14-dimensional sensor space along which the fleet varies most. With the SVD of the z-scored training matrix, `Z = U S Vᵀ`, that direction is
# the first row of `Vᵀ`, and each row's **health index** is its projection on it.
#
# *Everyday version: a school report with 14 grades; the "overall" grade that best summarises them all.*
#
# Write `health_direction(Z, cycles_frac)`: return the unit vector, sign-fixed so the health index **rises** with wear (positively correlated
# with the fraction of life used, `cycles_frac`). Also return the fraction of variance it explains, `s[0]²/Σs²`.

# %%
life = {u: train[train[:, 0] == u, 1].max() for u in np.unique(train[:, 0])}
frac_tr = train[:, 1] / np.array([life[u] for u in train[:, 0]])     # 0 = new, 1 = failed


# TASK 3
def health_direction(Z, cycles_frac):
    U, s, Vt = np.linalg.svd(Z - Z.mean(axis=0), full_matrices=False)
    v = Vt[0]
    if np.corrcoef(Z @ v, cycles_frac)[0, 1] < 0:
        v = -v
    return v, s[0] ** 2 / np.sum(s ** 2)

# %%
with task(3, "health index by SVD"):
    V1, explained = health_direction(Ztr, frac_tr)
    HI_tr, HI_te = Ztr @ V1, Zte @ V1
    rho = np.corrcoef(HI_tr, frac_tr)[0, 1]
    check(abs(np.linalg.norm(V1) - 1) < 1e-9 and rho > 0.5,
          f"PC1 explains {explained * 100:.0f}% of the variance; it correlates {rho:.2f} with life used.",
          f"correlation with life used is {rho:.2f}; did you fix the sign?")
    order = np.argsort(-np.abs(V1))
    print("  biggest loadings:", ", ".join(f"s{SENS[i]} {V1[i]:+.2f}" for i in order[:5]))
    fig, (a, b) = plt.subplots(1, 2, figsize=(13, 4))
    a.bar([f"s{s}" for s in SENS], V1, color=[C.hot if v > 0 else C.cold for v in V1])
    a.set(ylabel="loading", title="What the health index is made of (orange: rises with wear)")
    for u in range(1, 11):
        sel = train[:, 0] == u
        b.plot(train[sel, 1] - life[u], HI_tr[sel], color=C.ink, lw=0.7, alpha=0.7)
    b.set(xlabel="cycles before failure", ylabel="health index (PC1)", title="Ten engines, lined up at failure")
    show()

# %% [markdown]
# **Teacher's notes.** PC1 explains well over half of the variance on FD001-like data, and loads positively on the temperatures and Ps30,
# negatively on P30, phi and the coolant bleeds: physically sensible, it's the "hot and less efficient" direction. Lined up at failure, the
# engines' health indices fan in to a common ending: the knee near the end is the accelerating wear.

# %% [markdown]
# ## Task 4 · Smooth it with the filter from Exercise 6
#
# The health index is noisy. A **scalar Kalman filter** (random-walk model) smooths it without lagging more than it must.
# `P⁻ = P + q`, `K = P⁻/(P⁻ + r)`, `x = x + K(z − x)`, `P = (1 − K)P⁻`. (Exercise 6's five lines, in one dimension.)
#
# Write `kalman_smooth(z, q, r)`. Then compare `q = 1e-3`, `1e-2` and `1e-1` (with `r` = the index's noise variance on new engines).
# Which one follows the knee at the end of life without chasing every reading?

# %%
# TASK 4
def kalman_smooth(z, q, r):
    out = np.empty(len(z))
    x, P = z[0], r
    for k, zk in enumerate(z):
        P = P + q
        K = P / (P + r)
        x = x + K * (zk - x)
        P = (1 - K) * P
        out[k] = x
    return out

# %%
with task(4, "Kalman smoothing"):
    early = np.concatenate([HI_tr[(train[:, 0] == u)][:30] for u in range(1, 101)])
    R_HI = early.var()
    sel = train[:, 0] == 1
    slow, mid, quick = (kalman_smooth(HI_tr[sel], q, R_HI) for q in (1e-3, 1e-2, 1e-1))
    rough = lambda y: np.std(np.diff(y))
    lag_end = HI_tr[sel][-10:].mean() - slow[-1], HI_tr[sel][-10:].mean() - mid[-1]
    check(rough(slow) < rough(mid) < rough(quick) < rough(HI_tr[sel]),
          f"r = {R_HI:.2f}. Roughness (std of step-to-step change): raw {rough(HI_tr[sel]):.2f}, q 1e-1 {rough(quick):.2f}, "
          f"q 1e-2 {rough(mid):.2f}, q 1e-3 {rough(slow):.3f}. But at failure q 1e-3 lags the data by {lag_end[0]:.1f}; q 1e-2 by {lag_end[1]:.1f}.",
          "the smoothed curves should get rougher as q grows, and all be smoother than the raw index.")
    fig, ax = plt.subplots(figsize=(10, 3.8))
    ax.plot(train[sel, 1], HI_tr[sel], ".", color=C.ink3, ms=3)
    ax.plot(train[sel, 1], quick, color=C.cold, lw=1.0)
    ax.plot(train[sel, 1], slow, color=C.hot, lw=1.6)
    ax.plot(train[sel, 1], mid, color=C.sig, lw=2.2)
    top = HI_tr[sel].max()
    label_end(ax, train[sel, 1][5], top - 0.5, "q = 1e-1: twitchy", color=C.cold)
    label_end(ax, train[sel, 1][5], top - 1.5, "q = 1e-2: calm, and keeps up with the knee", color=C.sig)
    label_end(ax, train[sel, 1][5], top - 2.5, "q = 1e-3: calmest, but falls behind at the end", color=C.hot)
    ax.set(xlabel="cycle", ylabel="health index", title="Engine 1: raw (dots) and Kalman-smoothed health")
    show()

# %% [markdown]
# **Teacher's notes.** Same trade-off as Exercise 6 Task 3: quick or steady. A random-walk filter always lags a trend a little (it doesn't
# know about slopes), and lag at the end of life is the expensive kind: a lagging health index says "still fine" when the engine isn't,
# which turns into **late** predictions. The module page's Tab C adds a slope state for exactly this reason, so it can forecast. For the
# regression below we smooth each sensor with `q = 1e-2` (in z-score units, against the sensor's own noise); try 1e-3 there and watch RMSE rise.

# %% [markdown]
# ## Task 5 · Predict the remaining life, and score it honestly
#
# **Target.** True RUL at each training row, **capped at 125 cycles**: early in life the engine looks healthy whatever its RUL, so asking a
# model to tell 300 from 200 is asking the impossible. (This "piecewise-linear" target is standard for C-MAPSS.)
#
# **Features.** Each useful sensor, z-scored and Kalman-smoothed along each engine with `q = 1e-2` (provided below, using your `kalman_smooth`).
#
# **Model.** Linear regression in closed form: `w = (AᵀA + λI)⁻¹ Aᵀy` with `A = [1, features]` and a tiny `λ` for numerical safety.
#
# **Score on the test set** (one prediction per test engine, at its last cycle): RMSE, and the PHM08 challenge score with `d = predicted − true`:
# `s = Σ (e^(−d/13) − 1)` for early predictions (`d < 0`), `Σ (e^(d/10) − 1)` for late ones. Lower is better.
#
# Write `rul_target`, `fit_linear`, `predict_linear` and `phm08_score`.

# %%
def smooth_by_engine(data, Z, q=1e-2):
    out = np.empty_like(Z)
    for u in np.unique(data[:, 0]):
        sel = data[:, 0] == u
        for j in range(Z.shape[1]):
            out[sel, j] = kalman_smooth(Z[sel, j], q, 1.0)
    return out


def last_rows(data):
    idx = []
    for u in np.unique(data[:, 0]):
        idx.append(np.where(data[:, 0] == u)[0][-1])
    return np.array(idx)


CAP = 125


# TASK 5
def rul_target(data, cap=CAP):
    lives = {u: data[data[:, 0] == u, 1].max() for u in np.unique(data[:, 0])}
    rul = np.array([lives[u] for u in data[:, 0]]) - data[:, 1]
    return np.minimum(rul, cap)


def fit_linear(F, y, lam=1e-6):
    A = np.column_stack([np.ones(len(F)), F])
    return np.linalg.solve(A.T @ A + lam * np.eye(A.shape[1]), A.T @ y)


def predict_linear(w, F):
    return np.column_stack([np.ones(len(F)), F]) @ w


def phm08_score(pred, true):
    d = np.asarray(pred) - np.asarray(true)
    return float(np.sum(np.where(d < 0, np.exp(-d / 13) - 1, np.exp(d / 10) - 1)))

# %%
with task(5, "RUL model and its score"):
    check(abs(phm08_score([10], [0]) - (np.e - 1)) < 1e-9 and abs(phm08_score([0], [13]) - (np.e - 1)) < 1e-9,
          "PHM08 score: 10 cycles late costs as much as 13 cycles early.", "check the two branches of the score: d = pred - true.")
    Str, Ste = smooth_by_engine(train, Ztr), smooth_by_engine(test, Zte)
    y = rul_target(train)
    w = fit_linear(Str, y)
    last = last_rows(test)
    pred = np.clip(predict_linear(w, Ste[last]), 0, None)
    true = rul_test
    rmse = np.sqrt(np.mean((pred - true) ** 2))
    score = phm08_score(pred, true)
    naive = np.full_like(true, y.mean())
    print(f"  test RMSE {rmse:.1f} cycles, PHM08 score {score:.0f}   (a model that always says the average: RMSE "
          f"{np.sqrt(np.mean((naive - true) ** 2)):.1f})")
    print(f"  data: {SOURCE}")
    check(rmse < 30, f"RMSE {rmse:.1f} cycles.", f"RMSE {rmse:.1f} cycles; a linear model should get well under 30. Is the target capped at 125?")
    RESULTS = dict(rmse=rmse, score=score, pred=pred, true=true)

# %% [markdown]
# **Teacher's notes.** On the synthetic stand-in this linear model lands at an RMSE of about 19 cycles. On the real
# FD001, simple linear baselines published in the literature typically land around 18 to 22 cycles (verify when you run it; write your own
# number here). Deep networks reach the low teens. Why is **late** punished harder (`e^(d/10)` against `e^(−d/13)`)? An early removal costs a
# shop visit a little sooner than necessary: money. A late one risks an in-flight shutdown: safety. The score bakes that asymmetry in, and
# a smart model should lean slightly early when it's unsure. The cell below shows what leaning does to the score.

# %%
for shift in (0, 5, 10, 15):
    p_ = np.clip(RESULTS["pred"] - shift, 0, None)
    print(f"predict {shift:2d} cycles earlier: RMSE {np.sqrt(np.mean((p_ - RESULTS['true']) ** 2)):5.1f}, PHM08 score {phm08_score(p_, RESULTS['true']):6.0f}")

# %% [markdown]
# ## Task 6 · See it
#
# Write `plot_pred_vs_true(pred, true)`: a scatter of predicted against true RUL for the test engines, the line `predicted = true`, and the
# **late** predictions (predicted > true) picked out in the accent colour. Where is the model worst: young engines or old ones?

# %%
# TASK 6
def plot_pred_vs_true(pred, true):
    fig, ax = plt.subplots(figsize=(6.4, 6))
    late = pred > true
    ax.plot([0, 200], [0, 200], color=C.ink3, ls="--", lw=1.2)
    ax.axhline(CAP, color=C.ink3, ls=":", lw=1)
    ax.scatter(true[~late], pred[~late], color=C.sig, s=28, label="early (safe side)")
    ax.scatter(true[late], pred[late], color=C.accent, s=28, label="late (risky side)")
    ax.set(xlabel="true remaining life (cycles)", ylabel="predicted (cycles)", xlim=(0, 200), ylim=(0, 200),
           title="Each dot is one test engine")
    ax.legend(loc="upper left")
    return fig

# %%
with task(6, "predicted against true"):
    fig = plot_pred_vs_true(RESULTS["pred"], RESULTS["true"])
    young = RESULTS["true"] > 100
    e_young = np.sqrt(np.mean((RESULTS["pred"][young] - RESULTS["true"][young]) ** 2))
    e_old = np.sqrt(np.mean((RESULTS["pred"][~young] - RESULTS["true"][~young]) ** 2))
    print(f"  RMSE for engines with more than 100 cycles left: {e_young:.1f}; with 100 or fewer: {e_old:.1f}")
    check(fig is not None, "plotted.", "return the figure from plot_pred_vs_true.")
    show(fig)

# %% [markdown]
# **Teacher's notes.** The dots follow the line for engines close to failure and flatten near the 125 cap for young engines: the model honestly
# says "healthy, lots left" and can't say more, because the data can't. Notice how many dots sit on the late (orange) side: a least-squares
# line has no idea that late is worse. That's fine in practice: what matters is being accurate in the last
# 50 or so cycles, when a removal must be planned. Next, the uncertainty: a prediction without an error bar isn't a plan.

# %% [markdown]
# ## Task 7 (stretch) · Similarity-based prognosis
#
# A different idea, no regression at all: *this engine's last 30 flights look most like engine 17's flights 180 to 210, and engine 17 failed
# at 240. So: about 30 left.* Do that against every training engine, keep the best `k`, and take the median.
#
# Write `similarity_rul(test_hi, train_his, train_lives, W=30, k=10)` using Kalman-smoothed health indices. Compare RMSE with Task 5.
# A bonus of this method: the spread of the `k` matches is a ready-made **uncertainty**.

# %%
# TASK 7 (stretch)
def similarity_rul(test_hi, train_his, train_lives, W=30, k=10):
    seg = test_hi[-W:]
    cands = []
    for hi, L in zip(train_his, train_lives):
        if len(hi) < W:
            continue
        windows = np.lib.stride_tricks.sliding_window_view(hi, W)
        err = np.mean((windows - seg) ** 2, axis=1)
        j = int(np.argmin(err))
        cands.append((err[j], L - (j + W)))
    cands.sort(key=lambda c: c[0])
    best = np.array([c[1] for c in cands[:k]], dtype=float)
    return float(np.median(best)), float(np.percentile(best, 10)), float(np.percentile(best, 90))

# %%
with task(7, "stretch: similarity"):
    sm_tr = {u: kalman_smooth(HI_tr[train[:, 0] == u], 1e-3, R_HI) for u in np.unique(train[:, 0])}
    sm_te = {u: kalman_smooth(HI_te[test[:, 0] == u], 1e-3, R_HI) for u in np.unique(test[:, 0])}
    his, lives = list(sm_tr.values()), [life[u] for u in sm_tr]
    res = np.array([similarity_rul(sm_te[u], his, lives) for u in sm_te])
    pred_s = np.minimum(res[:, 0], CAP)
    rmse_s = np.sqrt(np.mean((pred_s - rul_test) ** 2))
    near = rul_test < 60
    cover = np.mean((rul_test[near] >= res[near, 1]) & (rul_test[near] <= res[near, 2]))
    print(f"  similarity RMSE {rmse_s:.1f} (linear: {RESULTS['rmse']:.1f}); PHM08 {phm08_score(pred_s, rul_test):.0f}")
    print(f"  for engines within 60 cycles of failure, the 10-90% band of the matches holds the truth {cover * 100:.0f}% of the time")
    check(rmse_s < 40, f"similarity RMSE {rmse_s:.1f} cycles.", f"similarity RMSE {rmse_s:.1f}; check the window offset arithmetic.")
    fig, ax = plt.subplots(figsize=(10, 3.8))
    o = np.argsort(rul_test)
    ax.fill_between(np.arange(len(o)), np.minimum(res[o, 1], CAP), np.minimum(res[o, 2], CAP), color=C.sig, alpha=0.25, lw=0)
    ax.plot(np.arange(len(o)), pred_s[o], color=C.sig, lw=1.5)
    ax.plot(np.arange(len(o)), np.minimum(rul_test[o], CAP), "o", color=C.ink, ms=3)
    label_end(ax, 3, 110, "dots: truth (capped at 125)   line and band: similarity estimate, 10 to 90%", color=C.ink2)
    ax.set(xlabel="test engines, sorted by true remaining life", ylabel="RUL (cycles)", title="Prognosis with an error bar")
    show()

# %% [markdown]
# **Teacher's notes.** Similarity is usually in the same range as the linear model on FD001-like data and gives you a spread for free.
# Its weakness: it can only predict lives it has seen, and it needs a library of run-to-failure histories, which real fleets rarely have
# (engines are removed before they fail). Research directions: honest uncertainty (Bayesian and conformal methods), physics-informed
# degradation models, transfer between fleets and operating conditions (FD002 and FD004 have six operating conditions), and the decision
# problem on top: when to remove, given a forecast and its error bar.
#
# **Read:** A. Saxena, K. Goebel, D. Simon & N. Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation",
# PHM 2008 (the data set and the score); A. J. Volponi, "Gas turbine engine health management: past, present, and future trends",
# *J. Eng. Gas Turbines Power* 136 (2014).

# %% [markdown]
# ## What you can now do
#
# Turn raw fleet sensor data into a health index, smooth it, predict remaining life with a capped target, and score the prediction the way
# the prognostics community does, including why being late costs more than being early.

# %%
summary()
finish()
