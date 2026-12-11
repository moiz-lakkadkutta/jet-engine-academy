# %% [markdown]
# # Exercise 5 · Listen to a rotor · WORKED SOLUTION
# **Module 10 · Graduate · about 75 minutes · concept k7**
#
# The complete version with **Teacher's notes**. If you haven't wrestled with `../ex05_vibration_fft.ipynb` yet, start there.

# %%
"""Exercise 5: Listen to a rotor (k7).

Goal: extract shaft vibration vectors from a noisy pickup, find a critical speed, balance a fan,
      and detect a bearing fault.
You'll learn: DFT, windows and leakage, synchronous (tracking) filters, Bode plots of a run-up, half-power damping,
              single-plane trial-weight balancing, envelope analysis, aliasing.
Time: about 75 min. Prerequisites: s6 (rotordynamics, the Jeffcott rotor), f9 (complex numbers).
Run: as a notebook, or `python ex05_vibration_fft.py`. Needs numpy, scipy, matplotlib.
"""
import sys
import pathlib
_HERE = pathlib.Path(__file__).resolve().parent if "__file__" in globals() else pathlib.Path.cwd()
sys.path.insert(0, str(_HERE.parent))

import numpy as np
import matplotlib.pyplot as plt
from scipy import signal
from k10kit import C, task, check, make_hint, show, limit_line, label_end, summary, finish

HINTS = {
    1: "np.fft.rfft(x * w) with w = np.ones(N) or np.hanning(N). Amplitude of a sine = 2|X| / sum(w). "
       "Frequencies: np.fft.rfftfreq(N, 1/fs).",
    2: "Between pulse k at t_k and pulse k+1, the angle grows from 2 pi k to 2 pi (k+1) linearly: "
       "np.interp(t, pulse_times, 2 * np.pi * np.arange(len(pulse_times))). Then I = 2 mean(x cos theta), "
       "Q = 2 mean(x sin theta), amplitude = hypot(I, Q), phase = degrees(atan2(Q, I)) mod 360.",
    3: "Critical speed: where the phase has swung 90 degrees from its low-speed value (and the amplitude peaks). "
       "Half-power: the two speeds where amplitude = peak / sqrt(2); zeta ~ (N_b - N_a) / (2 N_c).",
    4: "Work in complex numbers: V = A exp(i phase). alpha = (V1 - V0) / W_trial, W_fix = -V0 / alpha. "
       "W_trial = 30 g x 25 cm at 0 deg = 750 + 0j g.cm. Mass of the fix = |W_fix| / 25, angle = angle(W_fix).",
    5: "signal.butter(4, [2000, 4000], btype='bandpass', fs=FS_HI, output='sos'), signal.sosfiltfilt, "
       "then np.abs(signal.hilbert(...)), subtract its mean, and take the rfft of that.",
    6: "Fold f into 0..fs: f_mod = f % fs; if f_mod > fs/2 the alias is fs - f_mod.",
}
hint = make_hint(HINTS)

# %% [markdown]
# ## The data (synthetic, seeded, generated right here)
#
# Our engine at cruise: fan (N1) at 4,600 rpm, core (N2) at `8,700 + 1.11 × N1` rpm. The fan carries the bird's unbalance,
# 1,200 g·cm. The fan rotor's **critical speed** is 2,900 rpm with damping ratio `ζ = 0.08`. The Jeffcott-rotor answer to an
# unbalance is
#
# `amplitude ∝ u · r² / √((1 − r²)² + (2ζr)²)`, `phase lag = atan2(2ζr, 1 − r²)`, with `r = speed / critical speed`.
#
# Below critical the rotor bulges towards its heavy spot; at critical the response lags by 90°; far above it, by almost 180°:
# the heavy spot hides on the **inside** of the whirl.
#
# The pickup signal is the fan's once-per-turn vibration + the core's (0.3 units) + a fan harmonic (0.15 units) + noise
# (σ = 0.4 units), sampled at `fs = 2,048 Hz`. A once-per-turn tooth on the fan gives a **pulse time** each revolution.

# %%
FS = 2048.0
CRIT_RPM, ZETA = 2900.0, 0.08
U_BIRD = 1200.0                    # g.cm, the unbalance the bird left
_rng = np.random.default_rng(7)
PHI_U = np.deg2rad(_rng.uniform(0, 360))    # where the heavy spot is (secret!)


def rotor_response(rpm):
    """Complex response per g.cm of unbalance: amplitude 0.002 H(r) and phase LAG (rad)."""
    r = rpm / CRIT_RPM
    H = r ** 2 / np.sqrt((1 - r ** 2) ** 2 + (2 * ZETA * r) ** 2)
    lag = np.arctan2(2 * ZETA * r, 1 - r ** 2)
    return 0.002 * H, lag


def pickup(rpm_of_t, T, fs=FS, unbalance=U_BIRD * np.exp(1j * PHI_U), seed=1, noise=0.4):
    """Synthetic pickup signal.

    rpm_of_t  : function t -> fan rpm (constant or a sweep)
    unbalance : complex unbalance in g.cm (size and angle of the heavy spot); add weights to it to balance
    Returns t, x, pulse_times (the once-per-turn tooth), and the fan rpm array.
    The vibration's high spot comes `lag` after the heavy spot: x_fan = A cos(theta - (angle(U) + lag)).
    """
    rng = np.random.default_rng(seed)
    t = np.arange(int(T * fs)) / fs
    rpm1 = rpm_of_t(t) * np.ones_like(t)
    f1 = rpm1 / 60
    f2 = (8700 + 1.11 * rpm1) / 60
    th1 = 2 * np.pi * np.cumsum(f1) / fs
    th2 = 2 * np.pi * np.cumsum(f2) / fs
    gain, lag = rotor_response(rpm1)
    a1 = gain * np.abs(unbalance)
    x = (a1 * np.cos(th1 - (np.angle(unbalance) + lag))
         + 0.3 * np.cos(th2 + 1.1) + 0.15 * np.cos(2 * th1 + 0.4)
         + noise * rng.standard_normal(len(t)))
    k = np.arange(1, int(th1[-1] // (2 * np.pi)) + 1)
    pulse_times = np.interp(2 * np.pi * k, th1, t)        # when the tooth passes the probe
    return t, x, pulse_times, rpm1


t, x, pulses, rpm = pickup(lambda t: 4600.0, T=0.5)
f1, f2 = 4600 / 60, (8700 + 1.11 * 4600) / 60
print(f"fan once-per-turn {f1:.1f} Hz, core once-per-turn {f2:.1f} Hz, {len(pulses)} tooth pulses in 0.5 s")
fig, ax = plt.subplots(figsize=(10, 3.2))
ax.plot(t[:512] * 1000, x[:512], color=C.ink, lw=1)
for p in pulses[pulses < t[511]]:
    ax.axvline(p * 1000, color=C.sig, lw=1, alpha=0.6)
ax.set(xlabel="time (ms)", ylabel="vibration (units)", title="A quarter of a second of the pickup: a mess (purple: the once-per-turn tooth)")
show()

# %% [markdown]
# ## Task 1 · The spectrum, and why we use a window
#
# The discrete Fourier transform splits a block of `N` samples into frequency bins `Δf = fs/N` apart (here 2 Hz).
# The fan's 76.7 Hz falls **between** bins 38 and 39. A plain FFT smears it across many bins: **leakage**.
# A Hann window tapers the block's ends so the smear stays local.
#
# *Everyday version: cutting a song at a random moment makes a click. The click has every frequency in it. A window is a
# fade-in and fade-out, so no click.*
#
# Write `amplitude_spectrum(x, fs, window)` that returns `(freqs, amplitude)` for the first `N = 1024` samples, scaled so a
# sine of amplitude A shows a peak of about A (for `window` = `"rect"` or `"hann"`).

# %%
# TASK 1
def amplitude_spectrum(x, fs, window="hann", N=1024):
    xb = x[:N]
    w = np.hanning(N) if window == "hann" else np.ones(N)
    X = np.fft.rfft(xb * w)
    return np.fft.rfftfreq(N, 1 / fs), 2 * np.abs(X) / w.sum()

# %%
with task(1, "spectrum and leakage"):
    fr, a_rect = amplitude_spectrum(x, FS, "rect")
    _, a_hann = amplitude_spectrum(x, FS, "hann")
    true_a1 = rotor_response(4600)[0] * U_BIRD
    peak = a_hann[np.argmin(abs(fr - f1)) - 1: np.argmin(abs(fr - f1)) + 2].max()
    far = (fr > 100) & (fr < 140)
    check(abs(peak - true_a1) / true_a1 < 0.25 and a_hann[far].mean() < a_rect[far].mean(),
          f"fan peak {peak:.2f} units (true {true_a1:.2f}); Hann keeps the skirt down: {a_hann[far].mean():.3f} vs "
          f"{a_rect[far].mean():.3f} units between 100 and 140 Hz.",
          "check the scaling 2|X|/sum(w) and that you use only the first N samples.")
    fig, ax = plt.subplots(figsize=(10, 4))
    ax.plot(fr, a_rect, color=C.hot, lw=1.2)
    ax.plot(fr, a_hann, color=C.ink, lw=1.6)
    label_end(ax, f1 + 4, peak, f"Fan, once per turn: {f1:.1f} Hz", color=C.ink)
    label_end(ax, f2 + 4, 0.45, f"Core, once per turn: {f2:.0f} Hz", color=C.ink2)
    label_end(ax, 290, 1.2, "orange: no window (leaks)", color=C.hot)
    limit_line(ax, y=4.0)
    label_end(ax, 300, 4.2, "advisory level 4.0", color=C.accent_text)
    ax.set(xlim=(0, 400), xlabel="frequency (Hz)", ylabel="amplitude (units)", title="Spectrum of the pickup (2 Hz bins)")
    show()

# %% [markdown]
# **Teacher's notes.** The Hann peak reads about 3.6 units against a true 3.93: a window costs a little peak accuracy when the tone
# sits between bins ("scalloping", up to 15% for Hann), and gives back a much cleaner floor. The rectangular spectrum's skirt
# is several times higher. That's why the next task doesn't use the FFT at all for the number that matters.

# %% [markdown]
# ## Task 2 · The tracking filter: hear your own name across a noisy room
#
# You know exactly where the fan is in its turn, because the tooth pulses tell you. So multiply the signal by a cosine and a sine
# **locked to the shaft angle** and average: everything that isn't at exactly once-per-turn averages away.
#
# `I = 2·mean(x·cos θ)`, `Q = 2·mean(x·sin θ)`, amplitude `= √(I² + Q²)`, phase `= atan2(Q, I)`.
#
# Write `shaft_angle(t, pulse_times)` (θ in radians, growing by 2π between consecutive pulses; linear in between) and
# `track(x, theta)` returning `(amplitude, phase_deg)` with the phase in 0..360°. Use whole revolutions only (between the first and last pulse).

# %%
# TASK 2
def shaft_angle(t, pulse_times):
    return np.interp(t, pulse_times, 2 * np.pi * np.arange(len(pulse_times)))


def track(x, theta):
    I = 2 * np.mean(x * np.cos(theta))
    Q = 2 * np.mean(x * np.sin(theta))
    return np.hypot(I, Q), np.degrees(np.arctan2(Q, I)) % 360


def measure(unbalance, rpm=4600.0, T=2.0, seed=1):
    """Run the engine at (about) a steady speed for T seconds; return the tracked fan vector (amplitude, phase_deg).
    Like a real ground run, the speed is never quite the same twice (a few rpm of scatter)."""
    rpm = rpm + np.random.default_rng(seed + 100).normal(0, 25)
    t, x, p, _ = pickup(lambda t: rpm, T=T, unbalance=unbalance, seed=seed)
    keep = (t >= p[0]) & (t < p[-1])
    return track(x[keep], shaft_angle(t[keep], p))

# %%
with task(2, "tracking filter"):
    A, ph = measure(U_BIRD * np.exp(1j * PHI_U))
    gain, lag = rotor_response(4600)
    true_ph = np.degrees(PHI_U + lag) % 360
    err_ph = (ph - true_ph + 180) % 360 - 180
    check(abs(A - gain * U_BIRD) < 0.15 and abs(err_ph) < 4,
          f"Fan {A:.2f} units at {ph:.0f}° (truth {gain * U_BIRD:.2f} at {true_ph:.0f}°). Two clean numbers from a mess.",
          f"you measured {A:.2f} at {ph:.0f}°; expected about {gain * U_BIRD:.2f} at {true_ph:.0f}°. Check the angle runs 0, 2pi, 4pi at the pulses.")

# %% [markdown]
# **Teacher's notes.** About 3.9 units, phase within a degree or two of the truth. Two seconds of data is about 150 revolutions;
# the noise (σ = 0.4) averages down by roughly √(number of samples), to about 0.01 units. The core tone and the harmonic vanish
# completely because over whole revolutions of the fan they are orthogonal to the fan's cos and sin. This is the same arithmetic
# a lock-in amplifier uses.

# %% [markdown]
# ## Task 3 · The run-up: find the critical speed
#
# Now sweep the fan from 1,000 to 5,200 rpm in 60 s. Two views:
#
# - a **spectrogram** (frequency against time, brightness = amplitude): the once-per-turn line climbs, and swells as it passes the critical speed;
# - a **Bode plot**: tracked amplitude and phase against speed, one point per 20 revolutions.
#
# Write `bode_points(t, x, pulses, rpm, revs=20)` returning arrays `(rpm_mid, amplitude, phase_deg)`, one per block of `revs`
# revolutions. Then write `critical_and_damping(rpm_b, amp, phase)`: the critical speed (where the phase has swung 90° from
# its low-speed value) and the damping ratio from the **half-power** points.

# %%
t_ru, x_ru, p_ru, rpm_ru = pickup(lambda t: 1000 + 4200 * t / 60, T=60.0, seed=3)


# TASK 3
def bode_points(t, x, pulses, rpm, revs=20):
    theta = shaft_angle(t, pulses)
    out = []
    for k in range(0, len(pulses) - revs, revs):
        sel = (t >= pulses[k]) & (t < pulses[k + revs])
        A, ph = track(x[sel], theta[sel])
        out.append((rpm[sel].mean(), A, ph))
    out = np.array(out)
    return out[:, 0], out[:, 1], np.degrees(np.unwrap(np.radians(out[:, 2])))


def critical_and_damping(rpm_b, amp, phase):
    lagdeg = phase - phase[:5].mean()                # phase lag relative to low speed
    i = np.argmax(lagdeg >= 90)
    n_crit = np.interp(90, lagdeg[i - 1:i + 1], rpm_b[i - 1:i + 1])
    amp_s = np.convolve(amp, np.ones(3) / 3, mode="same")
    k = np.argmax(amp_s)
    half = amp_s[k] / np.sqrt(2)
    ia = np.where(amp_s[:k] < half)[0][-1]
    ib = k + np.where(amp_s[k:] < half)[0][0]
    na = np.interp(half, amp_s[ia:ia + 2], rpm_b[ia:ia + 2])
    nb = np.interp(half, amp_s[ib - 1:ib + 1][::-1], rpm_b[ib - 1:ib + 1][::-1])
    return n_crit, (nb - na) / (2 * n_crit)

# %%
with task(3, "run-up: critical speed and damping"):
    rb, ab, pb = bode_points(t_ru, x_ru, p_ru, rpm_ru)
    n_c, z = critical_and_damping(rb, ab, pb)
    check(abs(n_c - 2900) < 100 and 0.06 < z < 0.10,
          f"critical speed {n_c:.0f} rpm, damping ratio {z:.3f} (designed: 2,900 rpm, 0.08).",
          f"you found {n_c:.0f} rpm and zeta {z:.3f}. Is the phase measured relative to its low-speed value?")
    fig = plt.figure(figsize=(12, 6.4))
    gs = fig.add_gridspec(2, 2, width_ratios=[1.1, 1])
    a0 = fig.add_subplot(gs[:, 0])
    fS, tS, S = signal.spectrogram(x_ru, FS, nperseg=1024, noverlap=768, window="hann", mode="magnitude")
    a0.pcolormesh(tS, fS, 20 * np.log10(S + 1e-4), shading="auto", cmap="magma", vmin=-50)
    a0.set(ylim=(0, 300), xlabel="time (s)  (fan 1,000 to 5,200 rpm)", ylabel="frequency (Hz)", title="Spectrogram of the run-up")
    a0.annotate("fan 1/rev swells\nat the critical speed", (21.4, 48), xytext=(28, 20), color=C.ink, fontsize=10.5,
                arrowprops=dict(arrowstyle="->", color=C.ink))
    a0.annotate("core 1/rev", (40, (8700 + 1.11 * 3800) / 60), xytext=(42, 260), color=C.ink, fontsize=10.5)
    a1 = fig.add_subplot(gs[0, 1]); a2 = fig.add_subplot(gs[1, 1], sharex=a1)
    a1.plot(rb, ab, "o-", color=C.ink, ms=3, lw=1.2)
    a1.axvline(n_c, color=C.sig, lw=1.2)
    label_end(a1, n_c + 80, ab.max() * 0.9, f"critical {n_c:.0f} rpm", color=C.sig)
    a1.set(ylabel="fan 1/rev (units)", title="Bode plot of the run-up")
    a2.plot(rb, pb - pb[:5].mean(), "o-", color=C.cold, ms=3, lw=1.2)
    a2.axhline(90, color=C.ink3, ls=":")
    a2.set(xlabel="fan speed (rpm)", ylabel="phase lag (deg)", yticks=[0, 45, 90, 135, 180])
    show()

# %% [markdown]
# **Teacher's notes.** About 2,900 rpm and ζ ≈ 0.08. Two methods, two strengths: the 90° phase point is sharp and almost
# insensitive to noise; the half-power width depends on how cleanly you read the amplitude curve. (Strictly, the unbalance
# response `r²/√(...)` peaks slightly above r = 1, at `1/√(1 − 2ζ²)`, so the amplitude peak sits about 20 rpm above the 90° point.)
# On the spectrogram, see how the swelling happens as the line crosses about 48 Hz. Real run-ups are plotted exactly like this
# at engine test cells; the polar version (amplitude and phase as one curve) is called a Nyquist or "polar" plot.

# %% [markdown]
# ## Task 4 · Balance it with one trial weight
#
# *Everyday version: a wobbly ceiling fan. Stick a coin on one blade. Better or worse? By how much, and which way did the wobble
# swing? That tells you where the heavy spot really is.*
#
# You can't calculate the fix from one measurement, because you don't know how the engine answers a unit of unbalance (its
# **influence coefficient** `α`, which includes that ~170° lag). So, as complex numbers:
#
# 1. measure `V0` (the bird's unbalance alone);
# 2. fit a trial weight `W_t` = 30 g at 25 cm radius at 0°, measure `V1`;
# 3. `α = (V1 − V0)/W_t`; the fix is `W_c = −V0/α` (and remove the trial weight).
#
# Write `balance(V0, V1, W_t)` returning the complex correction `W_c` in g·cm. Then: before you look, where do you think the heavy spot is?
# Where the arrow points? We'll check.

# %%
R_HOLE = 25.0                      # cm, the spinner's balance-hole radius
U_TRUE = U_BIRD * np.exp(1j * PHI_U)


def as_complex(amp_phase):
    A, ph = amp_phase
    return A * np.exp(1j * np.radians(ph))


# TASK 4
def balance(V0, V1, W_t):
    alpha = (V1 - V0) / W_t
    return -V0 / alpha

# %%
with task(4, "single-plane balancing"):
    W_t = 30 * R_HOLE * np.exp(1j * 0.0)
    V0 = as_complex(measure(U_TRUE, seed=11))
    V1 = as_complex(measure(U_TRUE + W_t, seed=12))
    W_c = balance(V0, V1, W_t)
    mass, ang = abs(W_c) / R_HOLE, np.degrees(np.angle(W_c)) % 360
    V2 = as_complex(measure(U_TRUE + W_c, seed=13))
    print(f"  before: {abs(V0):.2f} units at {np.degrees(np.angle(V0)) % 360:.0f}°  |  fix: {mass:.1f} g at {ang:.0f}°  |  after: {abs(V2):.2f} units")
    print(f"  the heavy spot was at {np.degrees(PHI_U) % 360:.0f}°; the vibration arrow pointed at {np.degrees(np.angle(V0)) % 360:.0f}°: "
          f"{(np.degrees(np.angle(V0)) - np.degrees(PHI_U)) % 360:.0f}° apart.")
    check(abs(V2) < 0.5, f"residual {abs(V2):.2f} units: under 0.5, balanced.",
          f"residual {abs(V2):.2f} units. Check alpha = (V1 - V0)/W_t and W_c = -V0/alpha.")
    fig, ax = plt.subplots(subplot_kw={"projection": "polar"}, figsize=(5.6, 5.6))
    ax.set_facecolor(C.panel); ax.set_theta_zero_location("N"); ax.set_theta_direction(-1)
    for V, col, lab in [(V0, C.hot, "before"), (V1, C.ink3, "with trial weight"), (V2, C.ink, "after the fix")]:
        ax.annotate("", (np.angle(V), abs(V)), (0, 0), arrowprops=dict(arrowstyle="->", color=col, lw=2.2))
        ax.text(np.angle(V), abs(V) + 0.35, lab, color=col, fontsize=10.5, ha="center")
    ax.plot([PHI_U], [4.6], "o", color=C.accent, ms=10)
    ax.text(PHI_U, 5.3, "heavy spot", color=C.accent_text, fontsize=10.5, ha="center")
    ax.set_rmax(5.8); ax.tick_params(colors=C.ink3)
    ax.set_title("The fan seen from the front (0° = the tooth)", pad=18)
    show()

# %% [markdown]
# **Teacher's notes.** The fix comes out close to 48 g opposite the heavy spot (1,200 g·cm / 25 cm), and the residual drops to about 0.1 units:
# what's left comes from the speed being a few rpm different on each run (the response changes with speed), plus noise. The surprise: the arrow points about 170° away from the heavy spot. Above its
# critical speed a rotor spins about its centre of mass, so the heavy side sits on the inside of the whirl. That's why we never guess;
# we add a known weight and watch what changes. On a real fan you'd split the fix between the two nearest of 12 holes
# (two vectors that add up to `W_c`): try it.

# %% [markdown]
# ## Task 5 · A bearing that whispers: envelope analysis
#
# A spall on a bearing race makes a tiny **impact** every time a ball rolls over it. Each impact rings the structure at its own
# high resonance (here about 3 kHz), and the impacts repeat at the **ball-pass frequency** (3.57 × the core speed ≈ 821 Hz),
# give or take a little, because the balls slip.
# In an ordinary spectrum the ringing is buried in the noise and there is nothing at 821 Hz. Trick: band-pass around the resonance, take the
# **envelope** (the outline of the ringing, via the Hilbert transform), and look at the envelope's spectrum.
#
# *Everyday version: you can't hear a dripping tap's pitch, but you can count the drips.*
#
# This part is sampled at 20 kHz. Write `envelope_spectrum(x, fs)` returning `(freqs, amplitude)` of the envelope.

# %%
FS_HI = 20000.0
F2 = (8700 + 1.11 * 4600) / 60
BPF = 3.57 * F2


def bearing_signal(fault=True, T=1.0, seed=5):
    rng = np.random.default_rng(seed)
    t = np.arange(int(T * FS_HI)) / FS_HI
    x = 3.9 * np.cos(2 * np.pi * f1 * t) + 0.3 * np.cos(2 * np.pi * F2 * t) + 0.6 * rng.standard_normal(len(t))
    if fault:
        times = np.arange(0.002, T, 1 / BPF) + rng.normal(0, 0.08 / BPF, size=len(np.arange(0.002, T, 1 / BPF)))
        ring = np.zeros_like(t)
        for t0 in times:
            k = int(t0 * FS_HI)
            tt = t[k:k + 60] - t0
            ring[k:k + 60] += 0.8 * np.exp(-tt / 2.5e-4) * np.sin(2 * np.pi * 3000 * tt)
        x = x + ring
    return t, x


# TASK 5
def envelope_spectrum(x, fs):
    sos = signal.butter(4, [2000, 4000], btype="bandpass", fs=fs, output="sos")
    env = np.abs(signal.hilbert(signal.sosfiltfilt(sos, x)))
    env = env - env.mean()
    w = np.hanning(len(env))
    return np.fft.rfftfreq(len(env), 1 / fs), 2 * np.abs(np.fft.rfft(env * w)) / w.sum()

# %%
with task(5, "envelope analysis"):
    tb, xb = bearing_signal(True)
    _, xh = bearing_signal(False)
    fe, Ef = envelope_spectrum(xb, FS_HI)
    _, Eh = envelope_spectrum(xh, FS_HI)
    near = np.abs(fe - BPF) < 5
    floor = Ef[(fe > 300) & (fe < 700)].mean()
    check(Ef[near].max() > 5 * floor and Eh[near].max() < 2 * Eh[(fe > 300) & (fe < 700)].mean() + 1e-9,
          f"a clear line at {fe[near][np.argmax(Ef[near])]:.0f} Hz (ball pass {BPF:.0f} Hz), {Ef[near].max() / floor:.0f}x the floor; the healthy bearing shows nothing.",
          "no clear ball-pass line. Band-pass 2 to 4 kHz, then |hilbert|, remove the mean, then the spectrum.")
    fr_raw = np.fft.rfftfreq(len(xb), 1 / FS_HI)
    raw = 2 * np.abs(np.fft.rfft(xb * np.hanning(len(xb)))) / np.hanning(len(xb)).sum()
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4))
    a.plot(fr_raw, raw, color=C.ink, lw=0.8)
    a.set(xlim=(0, 5000), ylim=(0, 0.25), xlabel="frequency (Hz)", ylabel="amplitude (units)",
          title="Ordinary spectrum: nothing to see at 821 Hz")
    a.axvline(BPF, color=C.accent, ls=(0, (5, 4)), lw=1.2)
    label_end(a, BPF + 60, 0.22, "ball pass would be here", color=C.accent_text)
    b.plot(fe, Ef, color=C.oil, lw=1.2)
    b.plot(fe, Eh, color=C.ink3, lw=0.8)
    label_end(b, 1500, Ef.max() * 0.8, "orange: damaged bearing\ngrey: healthy", color=C.ink2)
    for k in (1, 2, 3):
        label_end(b, k * BPF + 30, Ef[np.abs(fe - k * BPF) < 5].max(), f"{k} x BPF", color=C.oil)
    b.set(xlim=(0, 3000), xlabel="frequency (Hz)", ylabel="envelope amplitude", title="Envelope spectrum: the drips, counted")
    show()

# %% [markdown]
# **Teacher's notes.** The envelope spectrum shows the ball-pass frequency and its harmonics standing far above the floor, while
# the raw spectrum shows nothing at 821 Hz. Real engines make this hard (long paths to the sensor, loud backgrounds, speed changes),
# which is why the **oil** usually speaks first: magnetic chip detectors and debris counters catch flakes hundreds of hours before
# any vibration pickup does.

# %% [markdown]
# ## Task 6 · Aliasing: a peak that isn't there
#
# The fan has 18 blades, so the blade-passing tone is `18 × 76.7 ≈ 1,380 Hz`, above half our 2,048 Hz sampling rate.
# Sample it without an analogue filter first and it **folds** down to a false frequency.
#
# *Everyday version: wagon wheels in old films turning slowly backwards.*
#
# Write `alias_freq(f, fs)` (where a tone at `f` appears after sampling at `fs`), then compare naive down-sampling
# (`x[::10]`) with `scipy.signal.decimate` (which filters first).

# %%
# TASK 6
def alias_freq(f, fs):
    fm = f % fs
    return fs - fm if fm > fs / 2 else fm

# %%
with task(6, "aliasing"):
    fs_hi = 20480.0
    th = np.arange(int(1.0 * fs_hi)) / fs_hi
    bpf_blade = 18 * f1
    xh_ = 3.9 * np.cos(2 * np.pi * f1 * th) + 1.0 * np.cos(2 * np.pi * bpf_blade * th) + 0.2 * np.random.default_rng(2).standard_normal(len(th))
    naive = xh_[::10]
    good = signal.decimate(xh_, 10, ftype="fir", zero_phase=True)
    fa = alias_freq(bpf_blade, fs_hi / 10)
    check(abs(fa - (2048 - bpf_blade)) < 1e-6,
          f"the {bpf_blade:.0f} Hz blade tone appears at {fa:.0f} Hz after sampling at 2,048 Hz.",
          f"you predicted {fa:.1f} Hz. Fold f into [0, fs) and reflect anything above fs/2.")
    fig, ax = plt.subplots(figsize=(10, 3.8))
    for sig_, col, lab in [(naive, C.hot, "x[::10]: no filter"), (good, C.ink, "decimate(): filter, then sample")]:
        fq, am = amplitude_spectrum(sig_, 2048.0, "hann", N=2048)
        ax.plot(fq, am, color=col, lw=1.3, label=lab)
    ax.axvline(fa, color=C.accent, ls=(0, (5, 4)), lw=1.2)
    label_end(ax, fa + 10, 0.8, f"a false peak at {fa:.0f} Hz", color=C.accent_text)
    ax.set(xlim=(0, 1024), xlabel="frequency (Hz)", ylabel="amplitude (units)", title="Same engine, two ways to sample it")
    ax.legend(loc="upper right")
    show()

# %% [markdown]
# **Teacher's notes.** 2,048 − 1,380 ≈ 668 Hz. Nothing at 668 Hz exists in the engine, yet the unfiltered record shows a strong,
# steady, believable line. Once sampled, it can't be undone: you can't tell a real 668 Hz tone from a folded 1,380 Hz one. Hence the
# rule: filter **before** sampling (an analogue anti-alias filter), and sample at 5 to 10 times the highest frequency you care about.

# %% [markdown]
# ## What you can now do
#
# Read a spectrum, extract a once-per-turn vector, find a critical speed and its damping, balance a rotor with one trial run,
# and spot a bearing defect by its envelope.
#
# **Go deeper.** R. B. Randall, *Vibration-based Condition Monitoring* (Wiley, 2nd ed. 2021); J. M. Vance, F. Y. Zeidan &
# B. Murphy, *Machinery Vibration and Rotordynamics* (Wiley, 2010); A. J. Volponi, "Gas turbine engine health management",
# *J. Eng. Gas Turbines Power* 136 (2014) 051201. Next: **Exercise 7** turns trends into "remaining useful life".

# %%
summary()
finish()
