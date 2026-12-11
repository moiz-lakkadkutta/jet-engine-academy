# Exercises · Inlets, nozzles, installation & acoustics

| File | Level | Concepts | What |
|---|---|---|---|
| `01-phone-noise-lab.md` | Intermediate | i8, i9, i10 | Record a fan, bottle or aircraft. Find the tones and work out the fan speed. Worked solutions at the end. |
| `make_demo_wav.py` | | | Writes `demo_flyby.wav` (1,157 Hz plus harmonics, Doppler glide) and `demo_bottle.wav` (200 Hz). |
| `spectrum_of_wav.py` / `spectrum_of_wav_solution.py` | Intermediate | i8, i10 | Welch spectrum, A-weighting, peak finder, harmonic comb, spectrogram, Doppler estimate. |
| `02-build-a-cd-nozzle.md` | Beginner / Advanced | i4 | Tier 1 is a kitchen-table venturi. Tier 2 chokes a printed nozzle with a vacuum cleaner. Drawing, taps, data sheet and expected ratios. |
| `03-size-a-nozzle.md` | Advanced | i4, i5 | Design brief, with the worked solution under "Solution". |
| `04-quasi1d_nozzle.py` / `_solution.py` | Advanced | i4 | Exact quasi-1D solver with a normal shock, Cfg, the classic pressure family, and a MacCormack check. |
| `05-oblique_shock_inlet.py` / `_solution.py` | Graduate | i2 | θ-β-M relation, multi-ramp recovery, optimiser, shock-on-lip placement, off-design capture. |
| `06-lighthill_fit.py` | Graduate (optional) | i9 | Fit the velocity exponent of jet sound power. Run with `--solution` to see the fit. |

Requirements: Python 3 with numpy, scipy and matplotlib. Each solution ends with numeric checks that must pass, for example:
- the demo fundamental is within 6 Hz of 1,157 Hz
- the nozzle regime bounds are 1.100 / 1.739 / 7.82
- the two-ramp recovery at Mach 2 is 0.955

Safety notes for the hands-on work come first in each `.md` file: suction rather than pressure, ear protection, and public places only when recording aircraft.
