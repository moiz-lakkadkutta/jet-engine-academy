"""Exercise 1 (Intermediate, concepts i8 and i10): the spectrum of a WAV file.

Goal: find the blade-passing tone in a recording and work out the fan's speed.
Work through the TODOs. The worked solution is in spectrum_of_wav_solution.py.

Make a test signal first:   python3 make_demo_wav.py
Then run:                   python3 spectrum_of_wav.py demo_flyby.wav 18

Check: on the demo flyby the fundamental is 1,157 Hz (18 blades -> about 3,857 rpm).
Libraries: numpy, scipy, matplotlib only.
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy import signal
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt


def load_mono(path, max_seconds=60):
    """TODO 1: read the file with scipy.io.wavfile.read, convert to float in -1..1,
    average the channels if it is stereo and keep at most max_seconds."""
    raise NotImplementedError


def loudest_window(x, fs, seconds=1.0):
    """TODO 2: return the slice of x (length `seconds`) with the most energy.
    Why? On a flyby the Doppler shift is zero when the aircraft is overhead,
    which is also when it is loudest."""
    raise NotImplementedError


def a_weighting(f):
    """TODO 3: A(f) in dB (IEC 61672): R_A = 12194^2 f^4 / ((f^2+20.6^2) sqrt((f^2+107.7^2)(f^2+737.9^2)) (f^2+12194^2)),
    A = 20 log10(R_A) + 2.00.  Check: -19.1 dB at 100 Hz, 0 at 1 kHz."""
    raise NotImplementedError


def find_tones(f, L, prominence_db=10):
    """TODO 4: estimate a broadband floor (a running median over about +-1/6 octave
    works well), then use scipy.signal.find_peaks on L - floor with the given
    prominence. Return the peak frequencies and levels."""
    raise NotImplementedError


def harmonic_comb(f, excess, fmin=50, fmax=5000):
    """TODO 5: for trial fundamentals f0 in fmin..fmax, add up the tone excess at
    f0, 2 f0, 3 f0 and 4 f0. The best f0 maximises the sum (and must itself be a tone)."""
    raise NotImplementedError


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "demo_flyby.wav"
    blades = int(sys.argv[2]) if len(sys.argv) > 2 else 18
    # TODO 6: load, take the loudest 1 s, Welch PSD (signal.welch, nperseg=8192,
    # Hann window), convert to dB, find tones, find f0, print rpm = 60 f0 / B,
    # and save a spectrum plot and a spectrogram (signal.spectrogram, nperseg=2048).
    # Extensions: 1/3-octave bands; estimate the flyby speed from the Doppler
    # ratio f_approach / f_recede = (1 + M) / (1 - M).
    raise SystemExit("Fill in the TODOs, then run again.")
