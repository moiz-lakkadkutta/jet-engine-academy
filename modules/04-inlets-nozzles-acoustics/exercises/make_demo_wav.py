"""Make the demo sound used by the noise lab: a synthetic fan-engine flyby.

Tones at 1,157 Hz (a LEAP-1A-like 18-blade fan at about 3,856 rpm) with
harmonics 2 and 3 (amplitudes 1, 0.5, 0.25), a gentle +/-6% Doppler glide as it
passes overhead at t = 6 s, low-passed "jet" noise below about 800 Hz and a
little white noise. Also makes a 200 Hz "bottle hum".

Run:  python3 make_demo_wav.py      ->  demo_flyby.wav, demo_bottle.wav
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

FS = 44100


def flyby(dur=12.0, f0=1157.0, seed=1):
    rng = np.random.default_rng(seed)
    t = np.arange(int(FS * dur)) / FS
    s = np.tanh((t - dur / 2) / 2.5)            # +1 far away approaching ... -1 receding
    f = f0 * (1 - 0.06 * s)                      # Doppler glide, +6% to -6%
    ph = 2 * np.pi * np.cumsum(f) / FS
    env = 0.35 + 0.65 * np.exp(-((t - dur / 2) / 3.2) ** 2)   # loudest overhead
    tone = np.sin(ph) + 0.5 * np.sin(2 * ph + 0.3) + 0.25 * np.sin(3 * ph + 1.1)
    b, a = butter(2, 800 / (FS / 2))
    jet = lfilter(b, a, rng.standard_normal(t.size))
    x = env * (0.22 * tone + 2.2 * jet / np.std(jet) * 0.18 + 0.03 * rng.standard_normal(t.size))
    return 0.8 * x / np.max(np.abs(x))


def bottle(dur=6.0, f0=200.0, seed=2):
    rng = np.random.default_rng(seed)
    t = np.arange(int(FS * dur)) / FS
    env = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.6)
    ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.003 * np.sin(2 * np.pi * 4 * t))) / FS
    b, a = butter(2, 1500 / (FS / 2))
    breath = lfilter(b, a, rng.standard_normal(t.size))
    x = env * (0.6 * np.sin(ph) + 0.08 * np.sin(2 * ph) + 0.05 * breath)
    return 0.8 * x / np.max(np.abs(x))


if __name__ == "__main__":
    for name, x in (("demo_flyby.wav", flyby()), ("demo_bottle.wav", bottle())):
        wavfile.write(name, FS, (x * 32767).astype(np.int16))
        print("wrote", name, f"{x.size / FS:.1f} s")
