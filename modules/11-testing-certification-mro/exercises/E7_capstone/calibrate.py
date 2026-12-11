"""
calibrate.py: make the model agree with your engine.       (E7 capstone, concept o14)

Measure, model, match. You logged five steady points. The cycle model in turbojet_cycle.py has three knobs you
can't measure directly: compressor efficiency, turbine efficiency and the turbine throat size K. Find the knob
settings that make the model reproduce your log. Those numbers ARE your result: you'll have inferred how good
the compressor and turbine really are, the way gas path analysis does on airliners.

Run:   python calibrate.py                    (uses sample_run_log.csv; give your own CSV as an argument)
Worked solution: ../solutions/calibrate_solution.py and ../solutions/E7_solution.md.

Steps (each one unlocks the next; unwritten steps say "your turn"):
  1. to_standard_day: correct the raw log (the test cell's rules, o1)
  2. eta_c_by_hand: T3 alone pins compressor efficiency, invert the T3 formula point by point
  3. mismatch: weighted residuals of model minus log, for T3, fuel flow and thrust
  4. fit: least squares over the three knobs (a coordinate search is fine; Gauss-Newton is better)
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from coach import banner, step, todo  # noqa: E402
from turbojet_cycle import K0, cycle  # noqa: E402

SIGMA = {"T3": 1.5, "fuel": 0.05, "thrust": 0.8}   # sensor noise: C, g/s, N (use your own calibration records!)


def to_standard_day(df):
    """Add columns speed_corr, thrust_corr (N), fuel_corr (g/s), T3_corr_K, EGT_corr_K.
    theta = (T_amb + 273.15)/288.15, delta = P_amb/101.325;  speed/sqrt(theta), thrust/delta,
    fuel/(delta sqrt(theta)), temperatures (in kelvin)/theta. The pressure ratio needs no correction."""
    raise todo("Five new columns, one line each. Temperatures must be in kelvin before dividing by theta.")


def eta_c_by_hand(pi, T3_K):
    """Invert T3 = 288.15 (1 + (pi^0.2857 - 1)/eta_c) for eta_c."""
    raise todo("eta_c = (pi**0.2857 - 1) / (T3_K/288.15 - 1)")


def mismatch(knobs, d):
    """knobs = (eta_c, eta_t, k) with K = k * K0. Return the array of residuals (model - log)/sigma
    for T3 (K), fuel (g/s; the model returns kg/s) and thrust (N), for every point. Feed the model the
    corrected pressure ratio and EGT."""
    raise todo("Loop over rows: o = cycle(pi, EGT_corr_K, eta_c, eta_t, k*K0); append three normalised residuals.")


def fit(d, start=(0.80, 0.85, 1.10)):
    """Return the knobs that minimise sum(mismatch**2). Simplest: coordinate search with step 0.01 on each knob in
    turn until nothing improves, then halve the step a few times (that's the page's 'Fit it for me' button)."""
    raise todo("Coordinate search: for each knob try +step and -step, keep any improvement, repeat; then refine.")


def main(path=None):
    path = Path(path) if path else HERE / "sample_run_log.csv"
    raw = pd.read_csv(path)
    print(f"Run log {path.name}: {len(raw)} points")
    d = step("1 · Correct to a standard day", to_standard_day, raw)
    if d is None:
        return
    print(d.round(2).to_string(index=False))

    def by_hand():
        for _, row in d.iterrows():
            print(f"  {row['speed_corr'] / 1000:6.1f} k rpm: eta_c = {eta_c_by_hand(row['pressure_ratio'], row['T3_corr_K']):.3f}")
        print("  Which points do you trust most for this, and why?")
    step("2 · Compressor efficiency from T3, by hand", by_hand)

    def first_look():
        r = mismatch((0.80, 0.85, 1.10), d)
        print(f"  starting knobs (0.80, 0.85, 1.10): sum of squared normalised residuals = {r @ r:,.0f}")
    step("3 · How wrong is the starting model?", first_look)

    def do_fit():
        x = fit(d)
        r = mismatch(x, d)
        print(f"  compressor efficiency {x[0]:.3f}, turbine efficiency {x[1]:.3f}, throat {x[2]:.3f} x K0")
        print(f"  sum of squared normalised residuals {r @ r:.1f} for {len(r) - 3} degrees of freedom")
        print("  Now: which chart did each knob move most? What would you conclude without the T3 sensor?")
    step("4 · Fit all three knobs", do_fit)
    banner("Compare with ../solutions/E7_solution.md")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
