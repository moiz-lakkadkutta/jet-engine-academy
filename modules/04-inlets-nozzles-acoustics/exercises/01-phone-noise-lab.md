# 01 · Phone noise lab (Intermediate)

From concepts i8 (acoustics basics), i9 (jet noise) and i10 (fan noise). The same lab runs in the page at `index.html#lab`, which works on a recorded file or on a built-in demo sound. Nothing leaves your device.

**Goal:** record a sound, see its spectrum, find the blade-passing tones and work out a fan's speed from the sound alone.

**Kit:** a phone voice-memo app (or any recorder), a desk fan, a glass bottle, a ruler and a measuring jug. Optional: Python 3 with numpy, scipy and matplotlib.

**Time:** 45 minutes.

## Safety first

- Record aircraft only from public places, such as a viewing area or a public road. Never cross an airport fence, and never fly a drone near an airport.
- Keep fingers, hair and cables away from any fan.
- Hearing: short exposures at a distance are fine. If you have to raise your voice to talk, step back or wear earplugs.

## How the analysis works

1. Record 10 to 20 s with the voice-memo app, then choose the file in the page (WAV, M4A or MP3). The page analyses up to 60 s, mixed to mono.
2. **Spectrum:** Welch average with a Hann window, N = 8,192 and 50% overlap. Levels are in dB relative to the loudest bin. They are uncalibrated, because phones apply automatic gain. You can toggle A-weighting and 1/3-octave bars.
3. **Spectrogram:** N = 2,048, hop 512. Tap it to analyse the 1 s window you tapped.
4. **Tone finder:** the broadband floor is a running median over ±1/6 octave. Any peak 10 dB or more above it counts as a tone. A harmonic comb then searches 50 to 5,000 Hz for the f0 whose f0, 2f0, 3f0 and 4f0 carry the most prominence.
5. **Fan speed:** enter the blade count B and the page shows `rpm = 60·f0/B`.

Offline, the same steps are in `spectrum_of_wav.py` (worksheet) and `spectrum_of_wav_solution.py`. `make_demo_wav.py` writes the two demo sounds:
- `demo_flyby.wav`: 1,157 Hz plus harmonics 2 and 3, a ±6% Doppler glide, and jet-like noise.
- `demo_bottle.wav`: 200 Hz.

## Guided tasks

a. **Desk or PC fan.** Count the blades and predict the BPF from the rated rpm. Measure it. Change the speed setting and watch the tone move.
b. **Bottle.** Blow across the neck and measure the note. Compare it with the Helmholtz formula from i10, `f = (c/2π)·√(A/(V·L_eff))` with `L_eff = L + 1.46·r` (0.85·r for the inner end, which opens into the bottle like a flange, plus 0.61·r for the free outer end). Measure the volume with water and the neck with a ruler. Then add water and predict the new note.
c. **A passing aircraft.** Find the tones and watch the Doppler slide on the spectrogram. For a near-overhead pass, estimate the speed from `f_approach/f_recede = (1+M)/(1−M)`.
d. **Two identical sources.** Play two different noise clips on two phones (or the same clip started at different moments) and confirm that the level rises by about +3 dB. Two phones playing the same clip in step are correlated: their sum swings between 0 and +6 dB with pitch and position.

## What you should see

On the demo flyby, the page reports "Fundamental: about 1,157 Hz. Harmonics found: 2, 3". With 18 blades, that is 60·1157/18 ≈ **3,857 rpm**. The spectrogram shows the tone sliding down by about 12% as the source passes.

## Solution

- **(a)** A 7-blade desk fan at 1,300 rpm has a BPF of 7·1300/60 = **152 Hz**, with harmonics at 303 and 455 Hz. Expect a few percent difference from the rated speed: fans slow down under load.
- **(b)** Take a 750 mL bottle with a 19 mm bore neck (r = 9.5 mm, L = 50 mm, so L_eff = 50 + 1.46 × 9.5 ≈ 63.9 mm). With A = 2.84e-4 m², f = (343/2π)·√(2.84e-4/(7.5e-4·0.0639)) ≈ **133 Hz**.
  - Add 250 mL of water: V = 5.0e-4 m³, so f ≈ **163 Hz** (f ∝ 1/√V).
  - A 330 mL bottle with a 50 mm neck gives 200 Hz, the same as the demo.
- **(c)** A tone goes from 1,250 Hz on approach to 1,000 Hz going away. The ratio is 1.25 = (1+M)/(1−M), so M = 0.25/2.25 = **0.111**, about 38 m/s (a landing light aircraft or a slow approach).
- **(d)** Two equal incoherent sources give 10·log10(2) = **+3.0 dB**. Expect 2 to 4 dB in a real room, because of reflections and slightly unequal phones.
