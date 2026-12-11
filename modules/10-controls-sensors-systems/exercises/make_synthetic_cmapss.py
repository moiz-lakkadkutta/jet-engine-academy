"""Make a synthetic stand-in for NASA's C-MAPSS FD001 data set, so Exercise 7 runs offline.

    python make_synthetic_cmapss.py                 # writes data/synthetic/{train,test,RUL}_FD001.txt
    python make_synthetic_cmapss.py --out somewhere --seed 3

Same file format as the real thing: space-separated, 26 columns per row:
    unit, cycle, setting1, setting2, setting3, sensor1 ... sensor21
100 training engines run to failure (lifetimes 130 to 360 cycles), 100 test engines cut off between 7 and 145
cycles before failure (as in FD001), and RUL_FD001.txt with the true remaining cycles of each test engine.

How it's made (so you know what you're looking at, and what it is NOT):
  * Each engine gets a hidden health index that wears with accelerating speed,
        wear(t) = (exp(a t) - 1) / (exp(a T_fail) - 1),   0 at the start, 1 at failure,
    plus a small random initial wear, as if it arrived with some hours on it.
  * Seven sensors never change (as in FD001: sensors 1, 5, 6, 10, 16, 18, 19).
  * The other fourteen = baseline + sensitivity x wear + noise, with baselines, directions and noise levels
    chosen to look like FD001 (e.g. sensor 4, the LPT outlet temperature, about 1,408 R rising by about 30 R).
  * Sensor 9 (core speed) also gets an engine-to-engine offset, which makes it less useful: like the real one.
This is a teaching stand-in. It has none of the real data's quirks, so numbers you get on it are NOT results
on C-MAPSS. Use the real data (see data/README.md) whenever you can.

Only numpy is needed.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np

CONSTANT = {1: 518.67, 5: 14.62, 6: 21.61, 10: 1.30, 16: 0.03, 18: 2388.0, 19: 100.0}
# sensor: (baseline, change from new to failed, noise std)
VARYING = {
    2: (642.45, +1.6, 0.45),     # T24, LPC outlet temperature (R)
    3: (1588.5, +16.0, 5.5),     # T30, HPC outlet temperature (R)
    4: (1404.5, +32.0, 7.5),     # T50, LPT outlet temperature (R)
    7: (553.8, -3.4, 0.75),      # P30, HPC outlet pressure (psia)
    8: (2388.03, +0.22, 0.06),   # Nf, fan speed (rpm)
    9: (9050.0, +30.0, 9.0),     # Nc, core speed (rpm)
    11: (47.35, +1.10, 0.22),    # Ps30, HPC outlet static pressure (psia)
    12: (521.9, -2.9, 0.62),     # phi, fuel flow / Ps30
    13: (2388.03, +0.22, 0.06),  # corrected fan speed
    14: (8135.0, +30.0, 8.0),    # corrected core speed
    15: (8.415, +0.12, 0.033),   # bypass ratio
    17: (392.2, +4.5, 1.3),      # bleed enthalpy
    20: (38.95, -0.65, 0.16),    # HPT coolant bleed
    21: (23.37, -0.38, 0.095),   # LPT coolant bleed
}


def _engine(rng, life, cut=None):
    a = rng.uniform(0.012, 0.03)                      # how sharply wear accelerates
    t = np.arange(1, life + 1, dtype=float)
    wear = (np.exp(a * t) - 1) / (np.exp(a * life) - 1)
    wear = rng.uniform(0.0, 0.12) + (1 - 0.06) * wear    # some initial wear; reaches about 1 at failure
    n_rows = life if cut is None else cut
    rows = np.zeros((n_rows, 26))
    rows[:, 1] = t[:n_rows]
    rows[:, 2] = rng.normal(0, 0.0022, n_rows).round(4)
    rows[:, 3] = rng.normal(0, 0.0003, n_rows).round(4)
    rows[:, 4] = 100.0
    offset9 = rng.normal(0, 18)
    for s in range(1, 22):
        col = 4 + s
        if s in CONSTANT:
            rows[:, col] = CONSTANT[s]
        else:
            base, delta, sd = VARYING[s]
            extra = offset9 if s in (9, 14) else 0.0
            v = base + extra + delta * wear[:n_rows] + rng.normal(0, sd, n_rows)
            rows[:, col] = v
    return rows


def _write(path: Path, rows: np.ndarray):
    fmt = ["%d", "%d", "%.4f", "%.4f", "%.1f"] + ["%.2f"] * 21
    fmt[5 + 15 - 1] = "%.4f"     # sensor 15 (bypass ratio) keeps 4 decimals
    fmt[5 + 21 - 1] = "%.4f"
    np.savetxt(path, rows, fmt=fmt, delimiter=" ")


def make(out: Path, seed: int = 0, n_train: int = 100, n_test: int = 100) -> Path:
    rng = np.random.default_rng(seed)
    out.mkdir(parents=True, exist_ok=True)
    train = []
    for u in range(1, n_train + 1):
        life = int(rng.integers(130, 361))
        e = _engine(rng, life)
        e[:, 0] = u
        train.append(e)
    test, rul = [], []
    for u in range(1, n_test + 1):
        life = int(rng.integers(130, 361))
        rul_u = int(rng.integers(7, 146))                  # like FD001's test set: 7 to 145 cycles left
        cut = max(31, life - rul_u)                         # and at least 31 cycles seen
        e = _engine(rng, life, cut)
        e[:, 0] = u
        test.append(e)
        rul.append(life - cut)
    _write(out / "train_FD001.txt", np.vstack(train))
    _write(out / "test_FD001.txt", np.vstack(test))
    np.savetxt(out / "RUL_FD001.txt", np.array(rul), fmt="%d")
    return out


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--out", default=str(Path(__file__).resolve().parent / "data" / "synthetic"))
    p.add_argument("--seed", type=int, default=0)
    args = p.parse_args()
    where = make(Path(args.out), args.seed)
    print(f"Synthetic C-MAPSS-style FD001 written to {where} (train_FD001.txt, test_FD001.txt, RUL_FD001.txt).")
    print("Remember: this is a teaching stand-in, not NASA's data.")
