"""Exercise 1, worked solution: spectrum of a WAV, tone finder, fan speed.

Run:  python3 make_demo_wav.py && python3 spectrum_of_wav_solution.py demo_flyby.wav 18
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy import signal
from scipy.ndimage import median_filter
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt


def load_mono(path, max_seconds=60):
    fs, x = wavfile.read(path)
    if x.dtype.kind == "i":
        x = x / float(np.iinfo(x.dtype).max)
    elif x.dtype.kind == "u":
        x = (x - 128) / 128.0
    x = np.asarray(x, dtype=float)
    if x.ndim == 2:
        x = x.mean(axis=1)
    return fs, x[: int(max_seconds * fs)]


def loudest_window(x, fs, seconds=1.0):
    """centre the window on the loud part of the clip: the energy-weighted centre
    of the 0.25 s blocks within 3 dB of the loudest (robust to random noise)"""
    n = int(seconds * fs)
    if x.size <= n:
        return x
    b = int(0.25 * fs)
    e = np.array([np.sum(x[i:i + b] ** 2) for i in range(0, x.size - b + 1, b)])
    t = np.arange(e.size) * b + b / 2
    loud = e >= 0.5 * e.max()
    c = int(np.sum(t[loud] * e[loud]) / np.sum(e[loud]))
    i = int(np.clip(c - n // 2, 0, x.size - n))
    return x[i: i + n]


def a_weighting(f):
    f = np.asarray(f, dtype=float)
    f2 = f ** 2
    ra = 12194.0 ** 2 * f2 ** 2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194.0 ** 2))
    with np.errstate(divide="ignore"):
        return 20 * np.log10(ra) + 2.00


def floor_db(f, L):
    """running median over about +-1/6 octave (a constant-width filter on a log grid)"""
    logf = np.log2(np.maximum(f, 1e-3))
    grid = np.arange(logf[1], logf[-1], 1 / 96)          # 96 points per octave
    Lg = np.interp(grid, logf[1:], L[1:])
    fl = median_filter(Lg, size=33, mode="nearest")       # 33/96 octave ~ +-1/6 octave
    return np.interp(logf, grid, fl)


def find_tones(f, L, prominence_db=10):
    excess = L - floor_db(f, L)
    idx, _ = signal.find_peaks(excess, height=prominence_db, distance=3)
    keep = (f[idx] > 30) & (f[idx] < 16000)
    return idx[keep], excess


def harmonic_comb(f, excess, fmin=50, fmax=5000):
    df = f[1] - f[0]
    at = lambda q: excess[max(1, int(round(q / df)) - 2): int(round(q / df)) + 3].max(initial=0)
    best, best_score = None, -1
    for f0 in np.geomspace(fmin, fmax, 4000):
        if at(f0) < 10:
            continue
        score = sum(max(0, at(h * f0)) for h in (1, 2, 3, 4))
        if score > best_score + 0.5:
            best, best_score = f0, score
    if best is None:
        return None, []
    # refine: power-weighted centre of the (Doppler-smeared) peak, +-1.5%
    half = max(0.015 * best, 1.5 * df)
    band = (f > best - half) & (f < best + half)
    wts = 10 ** (excess[band] / 10)
    f0 = float(np.sum(f[band] * wts) / np.sum(wts))
    harmonics = [h for h in range(2, 7) if at(h * f0) >= 10]
    return f0, harmonics


def third_octaves(f, psd):
    centres = 1000 * 2.0 ** (np.arange(-17, 14) / 3)
    out = []
    for fc in centres:
        band = (f >= fc / 2 ** (1 / 6)) & (f < fc * 2 ** (1 / 6))
        out.append(10 * np.log10(psd[band].sum() + 1e-30))
    return centres, np.array(out)


def analyse(path, blades, plot=True):
    fs, x = load_mono(path)
    w = loudest_window(x, fs, 1.0)
    f, psd = signal.welch(w, fs, window="hann", nperseg=8192, noverlap=4096)
    L = 10 * np.log10(psd / psd.max() + 1e-14)
    idx, excess = find_tones(f, L)
    f0, harm = harmonic_comb(f, excess)
    print(f"Analysing the loudest 1 s (overhead, where the Doppler shift is zero).")
    print(f"Tones (>=10 dB above the floor): {', '.join(f'{v:,.0f} Hz' for v in f[idx][:8])}")
    if f0:
        print(f"Fundamental: {f0:,.0f} Hz. Harmonics found: {', '.join(map(str, harm)) or 'none'}.")
        print(f"With {blades} blades: {60 * f0 / blades:,.0f} rpm")
    # Doppler: compare the first and last 2 s (approach and recede)
    n = int(2 * fs)
    fa, pa = signal.welch(x[:n], fs, nperseg=8192)
    fr, pr = signal.welch(x[-n:], fs, nperseg=8192)
    if f0:
        band = (fa > 0.85 * f0) & (fa < 1.15 * f0)
        f_app, f_rec = fa[band][np.argmax(pa[band])], fr[band][np.argmax(pr[band])]
        ratio = f_app / f_rec
        M = (ratio - 1) / (ratio + 1)
        print(f"Doppler: {f_app:,.0f} Hz approaching, {f_rec:,.0f} Hz receding -> M = {M:.3f} ({M * 340:.0f} m/s)")
    if plot:
        fig, ax = plt.subplots(2, 1, figsize=(9, 7))
        ax[0].semilogx(f[1:], L[1:], color="#ff4f00", lw=1)
        ax[0].semilogx(f[1:], floor_db(f, L)[1:], color="0.5", lw=1, ls="--")
        ax[0].semilogx(f[1:], (L + a_weighting(f))[1:], color="#6b55d6", lw=0.8, alpha=0.6)
        for i in idx[:8]:
            ax[0].annotate(f"{f[i]:,.0f}", (f[i], L[i]), textcoords="offset points", xytext=(0, 6), ha="center", fontsize=8)
        ax[0].set(xlim=(20, 20000), ylim=(-90, 5), xlabel="Frequency, Hz", ylabel="dB re loudest (uncalibrated)")
        ff, tt, Sxx = signal.spectrogram(x, fs, nperseg=2048, noverlap=1536)
        ax[1].pcolormesh(tt, ff, 10 * np.log10(Sxx + 1e-14), shading="auto", cmap="magma")
        ax[1].set(ylim=(0, 5000), xlabel="Time, s", ylabel="Frequency, Hz")
        fig.tight_layout()
        fig.savefig("spectrum.png", dpi=120)
        print("saved spectrum.png")
    return f0, harm


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "demo_flyby.wav"
    blades = int(sys.argv[2]) if len(sys.argv) > 2 else 18
    f0, harm = analyse(path, blades, plot="--noplot" not in sys.argv)
    assert abs(a_weighting(100) + 19.1) < 0.1 and abs(a_weighting(1000)) < 0.01
    if path.endswith("demo_flyby.wav"):
        assert f0 is not None and abs(f0 - 1157) <= 6, f0
        print("Check passed: fundamental within 6 Hz of 1,157 Hz.")
