"""
E5 · Make the scale tell the truth: test cell corrections, correlation and uncertainty      (concept o1)
Level: Advanced · Time: about 1.5 hours · Needs: numpy

EVERYDAY HOOK
    Two kitchen scales disagree about the same bag of sugar. Which is right? You can't tell by staring at them.
    You weigh something you already KNOW (a 1 kg bag from the shop), and from then on you multiply one scale's
    readings by a correction. That is "correlation", and every engine test cell on Earth does exactly this.
    Then the harder question: once corrected, is a 0.8% fuel saving real, or just a lucky day?

WHAT YOU'LL DO
    0. Warm-up: rebuild the page's "hidden wind" model and see why a cell reads about 3% low.
    1. Derive the cell factor from four runs of a reference engine whose true thrust (120.0 kN) is known.
    2. Correct six raw test points (taken on six different days) to a standard day and apply the cell factor.
    3. Propagate uncertainty in SFC = fuel flow / thrust, by root-sum-square AND by a 10,000-draw Monte Carlo.
    4. Decide how many repeats you need to see a 0.8% SFC improvement: absolute vs back-to-back.

HOW TO RUN
    python E5_test_cell_uncertainty.py      unwritten parts say "your turn" and are skipped
    Worked solution: solutions/E5_solution.py and solutions/E5_solution.md.

THE RULES (page o1)
    theta = (T_C + 273.15) / 288.15        delta = P_kPa / 101.325
    F_corr = F / delta     WF_corr = WF / (delta sqrt(theta))     N_corr = N / sqrt(theta)
    cell factor = true thrust / corrected cell thrust     (then multiply every corrected thrust by it)
    u_rand = sqrt(uF^2 + uW^2) / sqrt(n)        u_SFC = sqrt(u_rand^2 + u_sys^2)        detectable if claim > 2 u_SFC
    back-to-back (same engine, same cell): systematic part cancels, u_diff = sqrt(2) u_rand; detectable if claim > 2 u_diff
"""
import math

import numpy as np

from coach import banner, check, step, todo

# ---------------------------------------------------------------- the data (synthetic, generated from the page's model)
# Six test points on the engine under test: (air temperature C, air pressure kPa, load cell kN, fuel flow kg/s, N1 rpm)
RAW_POINTS = [
    (-2.0, 102.10, 57.77, 0.698, 3725),
    (8.5, 100.40, 68.62, 0.820, 4034),
    (15.0, 101.33, 83.30, 0.982, 4320),
    (22.5, 99.60, 94.20, 1.097, 4570),
    (27.0, 98.70, 102.88, 1.195, 4752),
    (31.0, 97.90, 112.88, 1.293, 4931),
]
# Four correlation runs of the reference engine at full power: (air temperature C, air pressure kPa, load cell kN)
CORRELATION_RUN = [
    (4.0, 101.80, 117.28),
    (12.0, 100.90, 115.75),
    (19.0, 100.10, 115.20),
    (26.0, 99.20, 114.27),
]
REFERENCE_THRUST_KN = 120.0   # the reference engine's standard-day thrust, measured outdoors


def theta_delta(T_C, P_kPa):
    return (T_C + 273.15) / 288.15, P_kPa / 101.325


# ================================================================ TODOs
def hidden_wind(T=30.0, P=98.0, A=64.0, mu=1.0):
    """The page's model. Return a dict with Vcell (m/s), Dmom (kN), Dpres (kN), Fraw (kN), cellFactor.
        W = 350 delta / sqrt(theta)                      kg/s of air
        rho = P 1000 / (287.05 (T + 273.15))            kg/m3
        Vcell = W (1 + mu) / (rho A)                    the breeze the engine makes in its own room
        Dmom = W Vcell / 1000 ;  Dpres = 0.5 rho Vcell^2 6 / 1000 ;  Fraw = 120 delta - Dmom - Dpres
        cellFactor = 120 delta / Fraw"""
    raise todo("Code the five lines in the docstring. Check: Vcell 9.16 m/s, Fraw 112.76 kN, cell factor 1.0293.")


def cell_factor(correlation_run, reference_kN=REFERENCE_THRUST_KN):
    """Return (mean factor, standard error of the mean) from the reference engine's runs."""
    raise todo("For each run: corrected = F / delta; factor = reference / corrected. Average them.")


def correct_point(T, P, F, WF, N1, cf):
    """Return (F_corr kN incl. cell factor, WF_corr kg/s, N1_corr rpm, SFC g/(kN s))."""
    raise todo("Use the correction rules in the module docstring. SFC = 1000 WF_corr / F_corr.")


def sfc_uncertainty(uF=0.5, uW=0.5, draws=10000, seed=1):
    """Return (u_SFC by root-sum-square, u_SFC by Monte Carlo), both in %."""
    raise todo("RSS: hypot(uF, uW). Monte Carlo: draw relative errors eF, eW ~ N(0, u/100) and take the std of (1+eW)/(1+eF).")


def repeats_needed(claim=0.8, uF=0.5, uW=0.5, usys=0.3):
    """Return (n for an absolute comparison, n for a back-to-back comparison): the smallest n that detects `claim` %."""
    raise todo("Loop n = 1, 2, ... and apply the two detectability rules from the docstring at the top.")


# ================================================================ runs
def run0():
    o = hidden_wind()
    check("wind in the cell", o["Vcell"], 9.158, 0.001, " m/s")
    check("load cell reads", o["Fraw"], 112.76, 0.01, " kN")
    check("cell factor (model)", o["cellFactor"], 1.0293, 1e-4)
    print("  Try a bigger cell (A = 100) or more spare air (mu = 1.5). What happens to the factor, and why?")


def run1():
    cf, se = cell_factor(CORRELATION_RUN)
    check("cell factor from the correlation run", cf, 1.029, 0.0005)
    print(f"  standard error of that factor: {se * 100:.2f}%  (it becomes a systematic error for every later test)")
    return cf


def run2():
    cf, _ = cell_factor(CORRELATION_RUN)
    print(f"  {'pt':>2} {'F corr kN':>10} {'WF corr kg/s':>13} {'N1 corr rpm':>12} {'SFC g/(kN s)':>13}")
    for i, p in enumerate(RAW_POINTS, 1):
        Fc, WFc, N1c, sfc = correct_point(*p, cf)
        print(f"  {i:2d} {Fc:10.2f} {WFc:13.4f} {N1c:12.0f} {sfc:13.3f}")
    print("  Plot F_corr against N1_corr: do six different days now fall on one line?")


def run3():
    rss, mc = sfc_uncertainty()
    check("u(SFC), root-sum-square", rss, 0.707, 0.001, " %")
    check("u(SFC), Monte Carlo agrees within 0.02%", mc, rss, 0.02, " %")


def run4():
    n_abs, n_b2b = repeats_needed()
    check("repeats for back-to-back", n_b2b, 7, 0)
    check("repeats for absolute", n_abs, 8, 0)
    print("  Question: what if the systematic term were 0.4% instead of 0.3%?")


if __name__ == "__main__":
    step("0 · Warm-up: the hidden wind", run0)
    step("1 · Correlation: the cell factor", run1)
    step("2 · Six test points to a standard day", run2)
    step("3 · Uncertainty of SFC: RSS and Monte Carlo", run3)
    step("4 · Can we see 0.8%?", run4)
    banner("Done. Compare with solutions/E5_solution.md.")
