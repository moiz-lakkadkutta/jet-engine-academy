"""Solution: ex04 tap test and Campbell diagram (Module S, concept s5).

Part 1: read data/ruler_tap.csv, FFT with a Hann window (zero-padded, with
parabolic peak interpolation), pick the three biggest peaks and compare with
cantilever beam theory for a 200 mm x 1.0 mm steel ruler.
Part 2: Campbell diagram for a fan blade with f0 = 110 Hz and Southwell
coefficient S = 2.5, f(rpm) = sqrt(f0^2 + S (rpm/60)^2); engine-order lines
n * rpm / 60; crossings below 5,500 rpm.
Part 3 (optional): pass a WAV file of your own ruler as the first argument.

Run:  python ex04_campbell_tap_test_solution.py [my_ruler.wav]
"""
import os
import sys
import wave
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "out")
DATA = os.path.join(HERE, "..", "data", "ruler_tap.csv")

E, RHO, THICK, LEN = 200e9, 7850.0, 1.0e-3, 0.200
BETA_L = [1.8751, 4.6941, 7.8548]   # cantilever eigenvalues


def beam_freqs(L=LEN, t=THICK):
    """Cantilever: f_n = (beta_n L)^2 / (2 pi L^2) * sqrt(E I / (rho A)), I/A = t^2/12."""
    c = np.sqrt(E * t * t / (12 * RHO))
    return [bl ** 2 / (2 * np.pi * L * L) * c for bl in BETA_L]


def spectrum(x, fs, pad=16):
    x = (x - x.mean()) * np.hanning(x.size)
    n = x.size * pad
    X = np.abs(np.fft.rfft(x, n))
    f = np.fft.rfftfreq(n, 1 / fs)
    return f, X


def pick_peaks(f, X, count=3, fmin=5.0, guard=8.0):
    """Biggest local maxima at least `guard` Hz apart, refined by a parabola through 3 bins."""
    idx = np.where((X[1:-1] > X[:-2]) & (X[1:-1] >= X[2:]) & (f[1:-1] > fmin))[0] + 1
    idx = idx[np.argsort(X[idx])[::-1]]
    chosen = []
    for i in idx:
        if all(abs(f[i] - f[j]) > guard for j in chosen):
            chosen.append(i)
        if len(chosen) == count:
            break
    out = []
    df = f[1] - f[0]
    for i in sorted(chosen):
        a, b, c = np.log(X[i - 1]), np.log(X[i]), np.log(X[i + 1])
        p = 0.5 * (a - c) / (a - 2 * b + c)
        out.append(f[i] + p * df)
    return out


def campbell_freq(f0, S, rpm):
    return np.sqrt(f0 ** 2 + S * (rpm / 60.0) ** 2)


def crossing_rpm(f0, S, n):
    """Solve n rpm/60 = sqrt(f0^2 + S (rpm/60)^2)."""
    return 60 * f0 / np.sqrt(n * n - S) if n * n > S else np.inf


def read_wav(path):
    with wave.open(path, "rb") as w:
        fs, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    dt = {1: np.uint8, 2: np.int16, 4: np.int32}[sw]
    x = np.frombuffer(raw, dtype=dt).astype(float)
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, fs


def main():
    os.makedirs(OUT, exist_ok=True)
    d = np.loadtxt(DATA, delimiter=",", skiprows=1)
    t, x = d[:, 0], d[:, 1]
    fs = 1 / (t[1] - t[0])
    f, X = spectrum(x, fs)
    peaks = pick_peaks(f, X)
    theory = beam_freqs()
    print(f"Tap test: {x.size} samples at {fs:,.0f} Hz")
    for i, (p, th) in enumerate(zip(peaks, theory)):
        print(f"    mode {i + 1}: measured {p:6.1f} Hz, beam theory {th:6.1f} Hz")
    print(f"    ratios f2/f1 = {peaks[1] / peaks[0]:.2f} (theory 6.27), f3/f1 = {peaks[2] / peaks[0]:.2f} (theory 17.55)")

    f0, S = 110.0, 2.5
    print(f"\nCampbell: f0 {f0:.0f} Hz, Southwell S {S}; 1F at 5,000 rpm = {campbell_freq(f0, S, 5000):.1f} Hz")
    for n in range(10, 0, -1):
        c = crossing_rpm(f0, S, n)
        if c < 5500:
            print(f"    {n}EO crossing at {c:,.0f} rpm")

    if len(sys.argv) > 1:
        y, fsw = read_wav(sys.argv[1])
        fw, Xw = spectrum(y[: int(fsw * 2)], fsw, pad=4)
        print(f"\nYour recording: peaks at " + ", ".join(f"{p:.1f}" for p in pick_peaks(fw, Xw)) + " Hz")

    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
    a1.semilogy(f, X / X.max(), color="#2a7fff", lw=1)
    for p in peaks:
        a1.axvline(p, color="#ff5a14", lw=.8, ls="--")
    a1.set_xlim(0, 500)
    a1.set_xlabel("Frequency (Hz)")
    a1.set_ylabel("Relative amplitude")
    a1.set_title("Ruler tap spectrum")
    rpm = np.linspace(0, 6000, 300)
    a2.plot(rpm, campbell_freq(f0, S, rpm), color="#ff5a14", lw=2, label="1F")
    for n in range(1, 6):
        a2.plot(rpm, n * rpm / 60, color="#888", lw=.8)
        a2.text(rpm[-1], n * rpm[-1] / 60, f" {n}EO", va="center", fontsize=8)
        c = crossing_rpm(f0, S, n)
        if c < 6000:
            a2.plot([c], [n * c / 60], "o", color="#222", ms=4)
    a2.set_ylim(0, 450)
    a2.set_xlabel("Shaft speed (rpm)")
    a2.set_ylabel("Frequency (Hz)")
    a2.set_title("Campbell diagram")
    fig.tight_layout()
    path = os.path.join(OUT, "ex04_campbell.png")
    fig.savefig(path, dpi=120)
    print(f"\nsaved {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
