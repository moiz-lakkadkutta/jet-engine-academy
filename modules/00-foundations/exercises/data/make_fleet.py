"""Make data/fleet_removals.csv: a SYNTHETIC fleet of 120 engines.

Each engine has a true failure time drawn from a Weibull distribution
(shape beta = 2.6, scale eta = 18,000 flights). Each engine has also flown
some number of flights so far (uniform between 2,000 and 30,000). If it
failed before today we record the failure (event = 1) at its failure time;
if not, we record that it is still flying (event = 0) at today's count.
That second kind of record is called "right-censored".

These numbers are invented for teaching. They are not from any real fleet.
Run:  python make_fleet.py
"""
import csv
import pathlib

import numpy as np

BETA, ETA, N, SEED = 2.6, 18000.0, 120, 2026


def make(seed=SEED):
    rng = np.random.default_rng(seed)
    fail = ETA * rng.weibull(BETA, N)
    age = rng.uniform(2000, 30000, N)
    event = (fail <= age).astype(int)
    flights = np.where(event == 1, fail, age).round().astype(int)
    return flights, event


if __name__ == "__main__":
    flights, event = make()
    out = pathlib.Path(__file__).with_name("fleet_removals.csv")
    with out.open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["engine_id", "flights_at_event", "event"])
        for i, (f, e) in enumerate(zip(flights, event), start=1):
            w.writerow([f"ENG{i:03d}", f, e])
    print(f"wrote {out.name}: {len(flights)} engines, {event.sum()} failures, {len(flights) - event.sum()} still flying")
