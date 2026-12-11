"""Generate data/ruler_tap.csv: a synthetic 0.5 s tap of a steel ruler.

A 200 mm overhang of a 1.0 mm thick steel ruler, sampled at 8 kHz. The first
three bending modes (20.4, 127.7 and 357.7 Hz) ring down with light damping;
a little white noise is added. Seeded, so the file is identical every time.

Run:  python make_tap_data.py
"""
import os
import numpy as np

FS = 8000          # samples per second
T = 0.5            # seconds
MODES = [          # (frequency Hz, amplitude, damping ratio)
    (20.4, 1.00, 0.004),
    (127.7, 0.45, 0.003),
    (357.7, 0.22, 0.002),
]
NOISE = 0.02


def make(seed=7):
    rng = np.random.default_rng(seed)
    t = np.arange(int(FS * T)) / FS
    x = np.zeros_like(t)
    for f, a, z in MODES:
        w = 2 * np.pi * f
        x += a * np.exp(-z * w * t) * np.sin(w * np.sqrt(1 - z * z) * t + rng.uniform(0, 2 * np.pi))
    x += NOISE * rng.standard_normal(t.size)
    return t, x


if __name__ == "__main__":
    t, x = make()
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "ruler_tap.csv")
    np.savetxt(path, np.column_stack([t, x]), delimiter=",", header="time_s,signal", comments="", fmt="%.6f")
    print(f"wrote {path}: {t.size} samples at {FS} Hz")
