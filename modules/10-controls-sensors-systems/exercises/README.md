# Hands-on exercises · Controls, sensors & engine systems

> *You've flown the engine on the page. Now take the controls yourself: size its fuel valve, start it without cooking it, tune its
> governor, stop it surging, settle the aircraft's bill, listen to its fan, build its digital twin, predict when it needs the
> workshop, and wire up a real sensor on your kitchen table.*

Every exercise is a **Jupyter notebook** (`.ipynb`) with a twin **plain Python file** (`.py`, same content, `# %%` cell markers) so you can use
whichever you like: Jupyter, VS Code, Spyder, or just `python ex01_spool_pid.py`. Each one opens with an everyday hook, gives you just enough
theory in plain words, then hands you the controls: cells marked `# TASK n` are yours, and the cell after each task checks your answer with a
✓ or a friendly "Not yet: ..." that points at what to look at.

**Worked solutions are hidden until you ask:** they live in [`solutions/`](solutions/) with the same names, with the teacher's notes after each
task. Stuck for more than 15 minutes? Try `hint(n)` first (every notebook has one for every task), then peek.

## The exercises

| # | Exercise | Level | Time | What you'll do | Files |
|---|---|---|---|---|---|
| 1 | **Tune the idle governor** (k1) | Intermediate | 60 min | Read a time constant; see why P control falls short and integral fixes it; find the gain where the loop swings for ever (by experiment *and* by phase); fix integrator windup in three lines; build a gain schedule from idle to take-off; stretch: Bode margins. | [`ex01_spool_pid.ipynb`](ex01_spool_pid.ipynb) · [`.py`](ex01_spool_pid.py) |
| 2 | **Slam without surge** (k2) | Advanced | 75 min | Draw the fuel/P3 map; write the min-max selector at the heart of every engine control; slam with and without limiters; design a five-point acceleration schedule with linear programming and put a price in seconds on a surge margin; break a plain-kg/s schedule at altitude; build an N-dot controller. | [`ex02_schedules.ipynb`](ex02_schedules.ipynb) · [`.py`](ex02_schedules.py) |
| 3 | **Size the hole** (k4) | Intermediate | 30 min | Size the metering valve with the orifice equation (and check your units); follow the spare fuel round the bypass loop; find where in a flight the fuel is hottest (it isn't take-off); size the pump from its worst day, a windmill relight with a worn pump, and see what that costs for the rest of the flight. | [`ex03_fuel_metering.ipynb`](ex03_fuel_metering.ipynb) · [`.py`](ex03_fuel_metering.py) |
| 4 | **The start window** (k8) | Intermediate | 45 min | Find maximum motoring and self-sustaining speeds from the torque tug of war with a root finder; prove with your own numbers that early fuel is hot fuel (555 °C at 25%, 762 °C at 12%); map the start window and watch it shrink on a hot, high day and with weak air; write the hot / hung / wet abort logic and test it on a tired engine. | [`ex04_start.ipynb`](ex04_start.ipynb) · [`.py`](ex04_start.py) |
| 5 | **Listen to a rotor** (k7) | Graduate | 75 min | FFT, windows and leakage; a tracking filter from a once-per-turn pulse; a run-up spectrogram and Bode plot to find the critical speed (2,900 rpm) and damping (ζ ≈ 0.08); balance the fan with one trial weight; find a hidden bearing fault by envelope analysis; watch aliasing fake a peak. | [`ex05_vibration_fft.ipynb`](ex05_vibration_fft.ipynb) · [`.py`](ex05_vibration_fft.py) |
| 6 | **Build the twin** (k10) | PhD / research | 90 min | Write a Kalman filter in five lines and catch a bird strike's hidden damage; draw the quick-or-steady trade-off; prove with an observability rank and a covariance ellipse why one thermometer can't tell a tired turbine from a lying sensor; check a filter by its innovations; use the twin to isolate a failed sensor; stretch: an extended Kalman filter on the nonlinear engine. | [`ex06_kalman_health.ipynb`](ex06_kalman_health.ipynb) · [`.py`](ex06_kalman_health.py) |
| 7 | **When will this engine need the workshop?** (k7, k10, real data) | Graduate | 120 min | NASA's C-MAPSS run-to-failure data: clean it, build a health index by SVD, smooth it with your Kalman filter, predict remaining useful life with a capped target, score it with RMSE and the PHM08 asymmetric score (and see why late is punished harder); stretch: similarity-based prognosis with an error bar. Runs offline on a synthetic stand-in if you haven't downloaded the data. | [`ex07_cmapss_health.ipynb`](ex07_cmapss_health.ipynb) · [`.py`](ex07_cmapss_health.py) · [`data/README.md`](data/README.md) |
| 8 | **The aircraft's cut** (k9) | Advanced | 30 min | Turn the cabin's fresh-air rule into a bleed fraction and a power; compare bleed with an electric cabin at cruise, including the scoop drag nobody counts (about 2 to 1, not 10 to 1); keep the fuel ledger for a two-hour flight; build an idle surge-margin budget as a waterfall and see why the more-electric aircraft must raise its idle. | [`ex08_bleed_offtake.ipynb`](ex08_bleed_offtake.ipynb) · [`.py`](ex08_bleed_offtake.py) |
| k13 | **The rig: a thermocouple and a pressure sensor on an Arduino** | Intermediate | 2 h build + 45 min | Build it (about £35 / US$45), log it with a live plot, calibrate it against ice and boiling water (corrected for today's pressure), measure its time constants, un-lie it with lead compensation, check the pressure sensor with Boyle's law. No hardware? The logger has a realistic `--simulate` mode and there's a sample log. **Read the safety section first.** | [`rig/README.md`](rig/README.md) · [`rig/analyse.ipynb`](rig/analyse.ipynb) |

Suggested order: follow the flight. 3 → 4 → 1 → 2 → 8 → 6 → 7, with 5 and the rig whenever you like. Short on time? 3 and 4 are the
gentlest way in; 1 and 2 are the heart of engine control; 6 is the hardest, and 7 builds on it.

## Setting up (once)

You need Python 3.9 or newer.

```bash
python -m venv .venv
# Windows:  .venv\Scripts\activate        macOS / Linux:  source .venv/bin/activate
pip install numpy scipy matplotlib        # all the exercises
pip install jupyter                       # optional: to use the .ipynb notebooks
pip install pyserial                      # only for the real Arduino rig
```

Then either `jupyter lab` (or `jupyter notebook`) in this folder and open a notebook, or open the folder in VS Code, or run a file directly:

```bash
python ex01_spool_pid.py
```

Run as a script, a file stops at your first unfinished task with a friendly note (set `K10_KEEP_GOING=1` to carry on past it) and saves its
figures in `figures/`. In a notebook, unfinished tasks just print a note and the rest still runs, so you can skip around. Every file runs in a few
seconds on a laptop.

## How the notebooks are built

- `k10kit.py` is a small helper shared by all of them: the friendly checks, `hint(n)`, and the chart style. Charts use the module's colour
  language: **fuel is lime**, **limits are dashed orange**, estimates and controller signals are purple, hot things are orange, pressures and
  cold air blue.
- `make_synthetic_cmapss.py` writes the offline stand-in for the NASA data (Exercise 7 calls it for you).
- The engine models are the module page's own (illustrative, tuned to behave like a 737/A320-size engine), so the numbers you get match the
  benches on the page: for example 7.0 s to 95% N1 on the slam, 33% overshoot from windup, Ku about 28 at idle (the page says about 27), 3.3 s to catch the bird.

## Safety (the rig)

The rig uses a heat gun or hair dryer, boiling water and a pressurised syringe. A heat gun's air is 300 to 600 °C: it burns skin instantly and
can set things alight. **Under 18, do the heat-gun parts with an adult; start with a hair dryer whatever your age.** Keep mains cables dry and
away from water, never leave a heat source running, and wear eye protection for the syringe test. Full details in
[`rig/README.md`](rig/README.md#safety-first-read-this-before-you-plug-anything-in).
