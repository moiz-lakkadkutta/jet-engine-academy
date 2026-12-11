"""ex04 - Tap test and Campbell diagram (concept s5, level 3, about 60 min)

Goal: find the natural frequencies of a ruler from a recording, check them against beam theory,
then build a fan blade's Campbell diagram and find where engine orders cross it.

Background (five lines):
  1. A tapped structure rings at its natural frequencies; an FFT of the recording shows them as peaks.
  2. Use a Hann window and zero-padding; refine each peak with a parabola through three bins.
  3. Cantilever beam: f_n = (beta_n L)^2 / (2 pi L^2) sqrt(E t^2 / (12 rho)), beta_n L = 1.875, 4.694, 7.855.
  4. Spinning stiffens a blade (Southwell): f(rpm) = sqrt(f0^2 + S (rpm / 60)^2).
  5. n-th engine order: n rpm / 60. A crossing below max speed is a resonance the engine passes through.

Tasks:
  1. read data/ruler_tap.csv (time_s, signal; made by data/make_tap_data.py), FFT, pick the three peaks;
  2. compare with beam theory for a 200 mm x 1.0 mm steel ruler (E 200 GPa, rho 7,850);
  3. Campbell diagram for f0 = 110 Hz, S = 2.5; list every EO crossing below 5,500 rpm;
  4. do it for your own ruler: record a WAV and read it with the standard `wave` module.

Self-check: peaks within 1 Hz of 20.4 / 127.7 / 357.7 Hz; crossings 4EO 1,796, 3EO 2,589, 2EO 5,389 rpm.
Solution: solutions/ex04_campbell_tap_test_solution.py
"""
import os
import numpy as np

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "ruler_tap.csv")


def spectrum(x, fs, pad=16):
    raise NotImplementedError("TODO: Hann window, zero-padded rfft; return (freqs, magnitudes)")


def pick_peaks(f, X, count=3):
    raise NotImplementedError("TODO: biggest separated local maxima, refined by parabolic interpolation")


def beam_freqs(L=0.200, t=1.0e-3, E=200e9, rho=7850.0):
    raise NotImplementedError("TODO: first three cantilever frequencies")


def crossing_rpm(f0, S, n):
    raise NotImplementedError("TODO: solve n rpm / 60 = sqrt(f0^2 + S (rpm/60)^2)")


if __name__ == "__main__":
    d = np.loadtxt(DATA, delimiter=",", skiprows=1)
    fs = 1 / (d[1, 0] - d[0, 0])
    print(pick_peaks(*spectrum(d[:, 1], fs)), beam_freqs())
    print([round(crossing_rpm(110, 2.5, n)) for n in (2, 3, 4)])
    # TODO: plots (spectrum and Campbell diagram) saved to ../out/; your own WAV
