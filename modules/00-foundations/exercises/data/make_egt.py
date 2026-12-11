"""Make data/egt_margin.csv: SYNTHETIC exhaust-gas-temperature margin for one engine.

EGT margin is how far below its red-line temperature an engine runs at
take-off. It shrinks as the engine wears. Here: it starts at 40 degC and
falls 4 degC every 1,000 flights, with measurement noise (sigma 1.5 degC),
and a compressor wash at flight 250 gives back 6 degC in one step.

These numbers are invented for teaching. They are not from any real engine.
Run:  python make_egt.py
"""
import csv
import pathlib

import numpy as np

N, START, SLOPE, SIGMA, WASH_AT, WASH_GAIN, SEED = 400, 40.0, -4.0 / 1000, 1.5, 250, 6.0, 7


def make(seed=SEED):
    rng = np.random.default_rng(seed)
    flight = np.arange(1, N + 1)
    margin = START + SLOPE * flight * 1.0 + rng.normal(0, SIGMA, N)
    margin[flight >= WASH_AT] += WASH_GAIN
    return flight, margin.round(2)


if __name__ == "__main__":
    flight, margin = make()
    out = pathlib.Path(__file__).with_name("egt_margin.csv")
    with out.open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["flight", "egt_margin_C", "note"])
        for f, m in zip(flight, margin):
            w.writerow([f, m, "compressor wash" if f == WASH_AT else ""])
    print(f"wrote {out.name}: {len(flight)} flights")
