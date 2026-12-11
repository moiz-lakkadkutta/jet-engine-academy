"""
engine_data.py: every data set the Module 11 exercises use, made on your own computer.

Nothing here downloads anything. Every generator is deterministic (same seed, same numbers),
so your results match the worked solutions to the last digit.

What is inside
--------------
rng(seed), randn(r)          the page's random numbers: mulberry32 + Box-Muller, ported from JavaScript
synthetic_cmapss(...)        a C-MAPSS FD001 look-alike: 100 training engines run to failure, 100 test
                             engines cut off early, 21 sensors + 3 settings, same file format as NASA's
load_cmapss(folder)          reads the REAL NASA files if you have downloaded them (see get_cmapss.md)
get_fd001(prefer_real=True)  real FD001 if present in exercises/data/CMAPSSData/, otherwise the synthetic one
teaching_fleet(...)          the 40-engine mini fleet from the page's "Prognostics" toy (o10)
FINGERPRINTS, NOISE          the gas-path fingerprint matrix of the page's o9 toy, plus a sixth sensor
sample_run_log()             the five-point micro-turbojet log used in the capstone (o14, exercise E7)

Run this file on its own to write CSV copies into exercises/data/ (handy for spreadsheets):
    python engine_data.py
"""
from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
DATA = HERE / "data"

# ---------------------------------------------------------------------------------------------
# 1. The page's random numbers (mulberry32 + Box-Muller), so Python and the web page agree
# ---------------------------------------------------------------------------------------------

def rng(seed: int):
    """mulberry32, exactly as in the module page: returns a function giving floats in [0, 1)."""
    state = [seed & 0xFFFFFFFF]

    def next_float() -> float:
        state[0] = (state[0] + 0x6D2B79F5) & 0xFFFFFFFF
        t = state[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0

    return next_float


def randn(r) -> float:
    """Standard normal from two uniforms (Box-Muller)."""
    u1 = max(r(), 1e-12)
    u2 = r()
    return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)


# ---------------------------------------------------------------------------------------------
# 2. C-MAPSS FD001 look-alike
# ---------------------------------------------------------------------------------------------
# Column names in the order NASA uses. The meanings are from Saxena et al. (2008), Table 2.
CMAPSS_COLS = ["unit", "cycle", "setting1", "setting2", "setting3"] + [f"s{i}" for i in range(1, 22)]
SENSOR_NAMES = {
    "s1": "T2   fan inlet temperature (deg R)",
    "s2": "T24  LPC outlet temperature (deg R)",
    "s3": "T30  HPC outlet temperature (deg R)",
    "s4": "T50  LPT outlet temperature (deg R)",
    "s5": "P2   fan inlet pressure (psia)",
    "s6": "P15  bypass-duct pressure (psia)",
    "s7": "P30  HPC outlet pressure (psia)",
    "s8": "Nf   physical fan speed (rpm)",
    "s9": "Nc   physical core speed (rpm)",
    "s10": "epr  engine pressure ratio P50/P2",
    "s11": "Ps30 HPC outlet static pressure (psia)",
    "s12": "phi  fuel flow / Ps30 (pps/psi)",
    "s13": "NRf  corrected fan speed (rpm)",
    "s14": "NRc  corrected core speed (rpm)",
    "s15": "BPR  bypass ratio",
    "s16": "farB burner fuel-air ratio",
    "s17": "htBleed bleed enthalpy",
    "s18": "Nf_dmd demanded fan speed (rpm)",
    "s19": "PCNfR_dmd demanded corrected fan speed (%)",
    "s20": "W31  HPT coolant bleed (lbm/s)",
    "s21": "W32  LPT coolant bleed (lbm/s)",
}

# (healthy level, change at failure, noise sd, engine-to-engine offset sd, decimals)
# Tuned so that the statistics resemble the real FD001 training set.
_SENSOR_MODEL = {
    "s1": (518.67, 0.0, 0.0, 0.0, 2),
    "s2": (642.30, 1.30, 0.30, 0.10, 2),
    "s3": (1586.0, 15.5, 4.0, 1.2, 2),
    "s4": (1401.0, 26.5, 4.0, 2.0, 2),
    "s5": (14.62, 0.0, 0.0, 0.0, 2),
    "s6": (21.605, 0.0, 0.003, 0.0, 2),
    "s7": (554.05, -2.50, 0.41, 0.22, 2),
    "s8": (2388.05, 0.18, 0.03, 0.02, 2),
    "s9": (9056.0, 40.0, 4.2, 14.0, 2),
    "s10": (1.30, 0.0, 0.0, 0.0, 2),
    "s11": (47.32, 0.80, 0.10, 0.06, 2),
    "s12": (521.97, -2.10, 0.30, 0.18, 2),
    "s13": (2388.05, 0.18, 0.03, 0.02, 2),
    "s14": (8137.0, 29.0, 3.1, 14.0, 2),
    "s15": (8.416, 0.104, 0.020, 0.007, 4),
    "s16": (0.03, 0.0, 0.0, 0.0, 2),
    "s17": (392.1, 4.0, 0.95, 0.30, 0),
    "s18": (2388.0, 0.0, 0.0, 0.0, 0),
    "s19": (100.0, 0.0, 0.0, 0.0, 2),
    "s20": (38.95, -0.49, 0.10, 0.04, 2),
    "s21": (23.37, -0.29, 0.06, 0.025, 4),
}


def _health(t: np.ndarray, life: int, tau: float, lin_share: float) -> np.ndarray:
    """0 when new, 1 at failure. A slow straight-line part plus an exponential 'knee' (Saxena 2008 shape)."""
    expo = np.exp(-(life - t) / tau)
    expo0 = math.exp(-(life - 1) / tau)
    expo = (expo - expo0) / (1.0 - expo0)
    return lin_share * (t / life) + (1.0 - lin_share) * expo


def _simulate_engine(g: np.random.Generator, life: int, n_cycles: int) -> pd.DataFrame:
    tau = 45.0 * g.uniform(0.60, 1.60)
    lin_share = g.uniform(0.05, 0.45)
    core_gain = g.uniform(0.0, 2.0)  # core-speed sensors s9 and s14 vary a lot from engine to engine
    amp = g.uniform(0.65, 1.35)  # how far this engine has drifted when it finally fails
    core_drift = g.normal(0, 30.0)  # ...and wander on their own, unrelated to health
    t = np.arange(1, n_cycles + 1, dtype=float)
    h = _health(t, life, tau, lin_share)
    out = {
        "cycle": t.astype(int),
        "setting1": np.round(g.normal(0, 0.0022, n_cycles), 4),
        "setting2": np.round(g.normal(0, 0.0003, n_cycles), 4),
        "setting3": np.full(n_cycles, 100.0),
    }
    fan_noise = g.normal(0, 0.02, n_cycles)  # shared by s8 and s13 (the same shaft, two ways of reading it)
    for s, (base, delta, sd, off_sd, dec) in _SENSOR_MODEL.items():
        offset = g.normal(0, off_sd) if off_sd else 0.0
        gain = core_gain if s in ("s9", "s14") else g.uniform(0.7, 1.3)
        x = base + offset + amp * gain * delta * h
        if s in ("s9", "s14"):
            x = x + core_drift * (t / life)
        if s in ("s8", "s13"):
            x = x + fan_noise + g.normal(0, sd * 0.9, n_cycles)
        elif sd:
            x = x + g.normal(0, sd, n_cycles)
        out[s] = np.round(x, dec)
    return pd.DataFrame(out)


def synthetic_cmapss(seed: int = 2008, n_train: int = 100, n_test: int = 100):
    """Return (train, test, rul_true) shaped exactly like NASA's train_FD001 / test_FD001 / RUL_FD001.

    train: every engine from new to failure (last row = last cycle before failure)
    test:  every engine cut off at a random point; rul_true[i] = cycles it still had left
    """
    g = np.random.default_rng(seed)

    def draw_life() -> int:
        return int(np.clip(round(math.exp(g.normal(math.log(200.0), 0.21))), 128, 362))

    train_parts = []
    for u in range(1, n_train + 1):
        life = draw_life()
        df = _simulate_engine(g, life, life)
        df.insert(0, "unit", u)
        train_parts.append(df)
    test_parts, rul = [], []
    for u in range(1, n_test + 1):
        life = draw_life()
        r = int(g.integers(7, 146))
        r = min(r, life - 31)
        cut = life - r
        df = _simulate_engine(g, life, cut)
        df.insert(0, "unit", u)
        test_parts.append(df)
        rul.append(r)
    train = pd.concat(train_parts, ignore_index=True)[CMAPSS_COLS]
    test = pd.concat(test_parts, ignore_index=True)[CMAPSS_COLS]
    return train, test, np.array(rul)


def load_cmapss(folder: str | os.PathLike, subset: str = "FD001"):
    """Read NASA's real files: train_FD001.txt, test_FD001.txt, RUL_FD001.txt (space separated, no header)."""
    folder = Path(folder)
    read = lambda name: pd.read_csv(folder / name, sep=r"\s+", header=None)
    train = read(f"train_{subset}.txt").iloc[:, :26]
    test = read(f"test_{subset}.txt").iloc[:, :26]
    train.columns = CMAPSS_COLS
    test.columns = CMAPSS_COLS
    rul = read(f"RUL_{subset}.txt").iloc[:, 0].to_numpy()
    return train, test, rul


def get_fd001(prefer_real: bool = True, verbose: bool = True):
    """Real FD001 if you have put it in exercises/data/CMAPSSData/ (or in the folder named by the
    environment variable CMAPSS_DIR), else the synthetic look-alike.

    Returns (train, test, rul_true, source_label)."""
    real = Path(os.environ.get("CMAPSS_DIR", DATA / "CMAPSSData"))
    if prefer_real and (real / "train_FD001.txt").exists():
        if verbose:
            print("Using the REAL NASA C-MAPSS FD001 files from", real)
        return (*load_cmapss(real), "real NASA FD001")
    if verbose:
        print("Real files not found, so using the synthetic FD001 look-alike (seed 2008).")
        print("To use the real data, follow get_cmapss.md; the code below does not change.")
    return (*synthetic_cmapss(), "synthetic FD001 look-alike")


# ---------------------------------------------------------------------------------------------
# 3. The page's mini fleet (o10): one health signal per engine
# ---------------------------------------------------------------------------------------------

def teaching_engine(seed: int):
    """One engine of MODELS.o10.make: life T and a noisy signal s(t), t = 1..T. Fails when the true signal hits 40."""
    r = rng(seed)
    life = int(min(350, max(130, round(210 + 40 * randn(r)))))
    t = np.arange(1, life + 1)
    s = np.array([40.0 * math.exp((k - life) / 45.0) + 2.5 * randn(r) for k in t])
    return life, t, s


def teaching_fleet() -> pd.DataFrame:
    """40 engines: 20 'library' engines (seeds 101..120) and 20 'test' engines (seeds 201..220)."""
    rows = []
    for seed in list(range(101, 121)) + list(range(201, 221)):
        life, t, s = teaching_engine(seed)
        rows.append(pd.DataFrame({"engine": seed, "cycle": t, "signal": np.round(s, 3)}))
    return pd.concat(rows, ignore_index=True)


# ---------------------------------------------------------------------------------------------
# 4. Gas-path fingerprints (o9). Illustrative teaching values, not any real engine's.
# ---------------------------------------------------------------------------------------------
FAULTS = [
    "Fan efficiency -1%",
    "HP compressor efficiency -1%",
    "HP compressor flow -1% (dirty)",
    "HP turbine efficiency -1%",
    "HP turbine flow +1% (eroded)",
    "LP turbine efficiency -1%",
    "Bleed leak +1% of core air",
]
SENSORS = ["dEGT_C", "dFuel_pct", "dN2_pct", "dT3_C", "dP3_pct", "dP45_pct"]
# Rows = faults (one unit each). Columns = deltas. The last column, inter-turbine pressure P45,
# is the "sixth sensor" of exercise E2 (not on the page's five-sensor engine).
FINGERPRINTS = pd.DataFrame(
    [
        [5, 1.0, 0.3, 3, 0.6, 0.9],
        [9, 0.9, -0.4, 5, -0.3, -0.4],
        [3, 0.2, 0.7, 2, -0.2, -0.1],
        [11, 1.2, -0.7, -2, -0.8, -1.0],
        [6, 0.5, -0.9, -4, -1.4, -1.6],
        [7, 1.1, 0.4, 3, 0.7, -0.6],
        [8, 1.0, 0.3, 1, -0.6, -0.5],
    ],
    index=FAULTS,
    columns=SENSORS,
)
NOISE = pd.Series([2.0, 0.3, 0.1, 1.5, 0.3, 0.3], index=SENSORS)  # one standard deviation per sensor


# ---------------------------------------------------------------------------------------------
# 5. Capstone (o14): the five-point micro-turbojet log
# ---------------------------------------------------------------------------------------------
CAPSTONE_TEST_DAY = {"T_amb_C": 21.0, "P_amb_kPa": 99.8}  # the (made-up) day the sample log was "recorded"


def sample_run_log(seed: int = 14) -> pd.DataFrame:
    """Five steady points from the page's cycle model (eta_c 0.74, eta_t 0.76, K0), as RAW readings on a
    21 C, 99.8 kPa day, with the page's sensor noise. Correct them to a standard day before calibrating."""
    import sys

    sys.path.insert(0, str(HERE / "E7_capstone"))
    from turbojet_cycle import K0, cycle  # noqa: E402

    r = rng(seed)
    theta = (CAPSTONE_TEST_DAY["T_amb_C"] + 273.15) / 288.15
    delta = CAPSTONE_TEST_DAY["P_amb_kPa"] / 101.325
    rows = []
    for krpm, egt in [(60, 600), (90, 560), (120, 580), (140, 640), (152, 700)]:
        pi = 1 + 1.9 * (krpm / 152) ** 2
        out = cycle(pi, egt + 273.15, 0.74, 0.76, K0)
        rows.append(
            {
                "point": len(rows) + 1,
                "T_amb_C": CAPSTONE_TEST_DAY["T_amb_C"],
                "P_amb_kPa": CAPSTONE_TEST_DAY["P_amb_kPa"],
                "speed_rpm": round(krpm * 1000 * math.sqrt(theta)),
                "pressure_ratio": round(pi + 0.01 * randn(r), 3),
                "EGT_C": round((egt + 273.15) * theta - 273.15 + 5 * randn(r), 1),
                "T3_C": round((out["T3"]) * theta - 273.15 + 1.5 * randn(r), 1),
                "thrust_N": round(out["F"] * delta + 0.8 * randn(r), 1),
                "fuel_g_s": round(out["fuel"] * 1000 * delta * math.sqrt(theta) + 0.05 * randn(r), 3),
            }
        )
    return pd.DataFrame(rows)


if __name__ == "__main__":
    DATA.mkdir(exist_ok=True)
    tr, te, rul = synthetic_cmapss()
    syn = DATA / "synthetic_CMAPSS"
    syn.mkdir(exist_ok=True)
    tr.to_csv(syn / "train_FD001.txt", sep=" ", header=False, index=False)
    te.to_csv(syn / "test_FD001.txt", sep=" ", header=False, index=False)
    pd.Series(rul).to_csv(syn / "RUL_FD001.txt", header=False, index=False)
    teaching_fleet().to_csv(DATA / "synthetic_fleet.csv", index=False)
    FINGERPRINTS.to_csv(DATA / "fingerprints.csv")
    sample_run_log().to_csv(DATA / "sample_run_log.csv", index=False)
    print("Wrote", syn, "and three CSVs into", DATA)
