# %% [markdown]
# # Exercise 7 · When will this engine need the workshop?
# **Module 10, Controls, sensors & engine systems · Graduate · about 120 minutes · concepts k7, k10 · real data**
#
# > *Your smartwatch notices your resting heart rate creeping up over a few weeks, long before you feel ill. It doesn't know
# > what's wrong; it knows that the trend has changed, and roughly how fast.*
#
# Airlines do this for every engine, every flight: a few numbers at take-off and in cruise, trended over thousands of flights,
# to answer one question that's worth millions: **how many more flights before this engine must come off the wing?**
# That's called **remaining useful life (RUL)**. In this notebook you'll use NASA's famous C-MAPSS data set (100 engines run to failure in a
# simulator) to build the whole chain: sensors → one health index → a smoothed trend → a prediction with an honest score.
#
# **What you'll be able to do by the end**
# - load and look at fleet data, and spot which sensors carry information;
# - squeeze 14 sensors into one **health index** with principal component analysis (the SVD);
# - smooth a trend with the Kalman filter from Exercise 6;
# - build and evaluate an RUL model, with RMSE and the PHM08 challenge's asymmetric score;
# - explain why predicting a failure **late** is punished harder than predicting it early.
#
# **Data.** Put NASA's files `train_FD001.txt`, `test_FD001.txt`, `RUL_FD001.txt` in `exercises/data/` (see `data/README.md`
# for where to get them). If they're not there, this notebook makes a **synthetic stand-in** with the same format
# (`make_synthetic_cmapss.py`) so everything still runs offline, and it tells you which one it's using.
#
# Cells marked `# TASK n` are yours. `hint(n)` prints a hint.
#
# > **Stuck for more than 15 minutes? The worked solution is in `solutions/`. Try the hint first.**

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
sys.path.insert(0, str(_HERE))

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
    # YOUR CODE HERE
    raise NotImplementedError


def sensor(rows, s):
    # YOUR CODE HERE
    raise NotImplementedError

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
# ## Task 2 · Drop the dead sensors and put the rest on one scale
#
# Seven sensors in FD001 never change (1, 5, 6, 10, 16, 18, 19). They carry no information, and dividing by their zero spread would blow up.
# Write `useful_sensors(train)` (find them from the data: tiny standard deviation) and `zscore(X, mu, sd)`.
# **Important:** compute `mu` and `sd` from the **training** data only, then apply them to the test data. (Why? Because in service you
# don't get to see the future engines before you set up your scales.)

# %%
# TASK 2
def useful_sensors(data):
    # YOUR CODE HERE
    raise NotImplementedError


def zscore(X, mu, sd):
    # YOUR CODE HERE
    raise NotImplementedError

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
    # YOUR CODE HERE
    raise NotImplementedError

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
    # YOUR CODE HERE
    raise NotImplementedError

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
    # YOUR CODE HERE
    raise NotImplementedError


def fit_linear(F, y, lam=1e-6):
    # YOUR CODE HERE
    raise NotImplementedError


def predict_linear(w, F):
    # YOUR CODE HERE
    raise NotImplementedError


def phm08_score(pred, true):
    # YOUR CODE HERE
    raise NotImplementedError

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
# ## Task 6 · See it
#
# Write `plot_pred_vs_true(pred, true)`: a scatter of predicted against true RUL for the test engines, the line `predicted = true`, and the
# **late** predictions (predicted > true) picked out in the accent colour. Where is the model worst: young engines or old ones?

# %%
# TASK 6
def plot_pred_vs_true(pred, true):
    # YOUR CODE HERE
    raise NotImplementedError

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
    # YOUR CODE HERE
    raise NotImplementedError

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
# ## What you can now do
#
# Turn raw fleet sensor data into a health index, smooth it, predict remaining life with a capped target, and score the prediction the way
# the prognostics community does, including why being late costs more than being early.

# %%
summary()
finish()
