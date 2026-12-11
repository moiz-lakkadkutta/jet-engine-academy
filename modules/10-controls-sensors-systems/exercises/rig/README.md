# The k13 rig: a thermocouple and a pressure sensor on an Arduino

**Module 10 · Instrumentation lab (concept k13) · Intermediate · about 2 hours to build and run, plus 45 minutes of analysis**

> *A home weather station is a few cheap sensors, a tiny computer and a lot of care about where you put them. So is a jet engine's
> instrumentation. You can build the first on a kitchen table and learn most of what matters about the second.*

Reading about sensors is one thing. Watching your own probe crawl up to the right answer, late, is another. In this lab you'll build
a small version of what sits in an engine test cell: a **K-type thermocouple** (the same kind of sensor as an engine's EGT probes)
and an **absolute pressure sensor** (like the P3 tap the fuel control divides by), logged to your laptop at 10 readings a second.
Then you'll ask the three questions every instrumentation engineer asks before trusting a number:

1. **Is it right when nothing is changing?** (calibration)
2. **How late is it when things change?** (time constant)
3. **How much does it wobble?** (noise)

No hardware yet? Everything after the build also works with the logger's simulator (`--simulate`) and with `sample_log.csv`.

---

## Safety first (read this before you plug anything in)

- **A heat gun's air is 300 to 600 °C at the nozzle.** It burns skin instantly and can ignite paper, cloth, sawdust and many plastics.
  Clamp it; point it away from you and from anything that burns; work on metal, ceramic tile or brick; keep a clear metre around it;
  **never leave it running**; let the nozzle and the probe cool for several minutes before touching them. Have a fire blanket or
  extinguisher within reach.
- **Under 18: do the heat-gun parts with an adult.** A **hair dryer** (about 60 to 90 °C) does every experiment except the highest
  temperature points, and is the recommended way to start, at any age.
- **Mains electricity.** The heat gun and hair dryer plug into the mains: keep their cables and plugs dry and away from the water pans,
  don't use a damaged cable, and unplug them (don't just switch off) when you've finished. The Arduino side is 5 V from USB and is safe to touch;
  the mains side is not.
- **Boiling water scalds.** Use a stable pan on a stable surface, keep the electronics and the laptop away from it and from the steam,
  and keep the probe's cable from trailing where it can pull the pan.
- **Only the thermocouple tip goes into the heat.** Keep the Arduino, breadboard and USB cable out of the hot air stream.
  Thermocouple amplifier boards are **not isolated**: use an insulated (ungrounded) probe, or don't let a bare junction touch earthed metal.
- **The syringe pressure test stays under 2 bar absolute by design** (halving the volume roughly doubles the pressure, so about 2 bar).
  Don't connect the sensor to a compressor, a tyre or anything stronger. **Wear eye protection** when compressing the syringe: a tube
  that pops off flicks.
- **Optional stretch (experiment 7):** the 12 V power resistor gets hot enough to burn even though the voltage is low. Don't touch it while it runs.

---

## Parts (about £35 / US$45 without the heat source; names are examples, any equivalent works)

| Part | Notes |
|---|---|
| Arduino Uno R3 or Nano (5 V) | any 5 V AVR board |
| K-type thermocouple amplifier breakout with a **MAX31855** | SPI; built-in cold-junction correction; 0.25 °C steps; −200 to +1,350 °C for the chip. Breakouts usually include level shifting for 5 V boards. A **MAX6675** board also works (0 to 1,024 °C, 0.25 °C steps, about 4 readings a second): uncomment `USE_MAX6675` in the sketch. |
| K-type thermocouple, glass-fibre insulated bead, about 1 m | fast (bare bead). Optional second probe: 3 mm stainless-sheathed, to compare time constants. |
| Absolute pressure sensor **MPX5700AP** (15 to 700 kPa, 5 V, analogue out) | or any 0 to 5 V ratiometric absolute sensor (change the transfer function in the sketch). A BMP280 breakout is fine for ambient pressure only. |
| 60 ml syringe and 30 cm of silicone tube that fits the sensor's port | for the Boyle's-law test |
| Breadboard, jumper wires, USB cable (a data cable, not charge-only) | |
| 100 nF capacitor | across the pressure sensor's supply, close to it |
| Heat source | hair dryer first; heat gun only with adult supervision |
| Stand or clamp, ceramic tile, ruler, a pan, ice, a kitchen thermometer if you have one | |

## Wiring

![Wiring diagram](wiring.svg)

| From | To |
|---|---|
| MAX31855 Vin | Arduino 5V (3.3 V if your board has no regulator) |
| MAX31855 GND | GND |
| MAX31855 DO | D12 |
| MAX31855 CS | D10 |
| MAX31855 CLK | D13 |
| Thermocouple yellow (+) / red (−) (ANSI colours; IEC is green +, white −) | T+ / T− screw terminals. **If the reading goes down when heated, swap them.** |
| MPX5700AP pin 1 (Vout) | A0 |
| MPX5700AP pin 2 (GND) | GND |
| MPX5700AP pin 3 (Vs) | 5V, with 100 nF to GND |

The same thing in plain text, if the picture doesn't show:

```
                    +--------------------+                 +------------------+
   MPX5700AP        |    Arduino Uno     |                 |  MAX31855 board  |
   pin 3 Vs --+---- | 5V             D13 |---------------- | CLK          T+  |---- yellow (+) --.
   100nF  ===     | |                D12 |---------------- | DO           T-  |---- red (-) -----+--( bead )
   pin 2 GND -+---- | GND            D10 |---------------- | CS               |
   pin 1 Vout ----- | A0                 |   5V ---------- | Vin              |
        |           +--------------------+   GND --------- | GND              |
   [silicone tube]                                         +------------------+
   [60 ml syringe]
```

## Software

1. **Arduino IDE** (free): open `k13_rig/k13_rig.ino`. Install the libraries *Adafruit MAX31855 library* and *Adafruit BusIO*
   (Sketch > Include Library > Manage Libraries). Choose your board and port, press Upload. Open the Serial Monitor at **115200 baud**:
   you should see `ms,tc_C,cj_C,p_kPa` then ten lines a second. Pinch the bead: the temperature should rise. Close the Serial Monitor
   before running the logger (only one program can own the port).
2. **Python logger:**
   ```
   pip install pyserial numpy matplotlib
   python logger.py                                    # lists the ports
   python logger.py --port COM5 --out log.csv          # Windows (Linux: /dev/ttyACM0, macOS: /dev/cu.usbmodem...)
   python logger.py --simulate session --out my.csv    # no hardware: a whole virtual session, in real time
   python logger.py --simulate plunge --fast --no-plot # instantly, no window
   ```
   While logging, **type a note and press Enter** (`ice`, `boil`, `plunge`, `dryer on`, `syringe`...): it goes into the `mark` column, which is
   how `analyse.py` finds each experiment. Ctrl-C stops and closes the file cleanly. The live plot shows the last 120 s.
3. **Analysis:** `analyse.ipynb` (or `python analyse.py log.csv`). With no argument it uses `sample_log.csv`.
   Worked solution: `solutions/analyse_solution.ipynb` / `.py`.

**What the numbers mean.** `tc_C` is the thermocouple temperature (the chip has already added the cold-junction temperature for you),
`cj_C` is the chip's own temperature (the cold junction: where the thermocouple wires meet the copper of the board), `p_kPa` is absolute pressure.
Air pressure at sea level is about 101 kPa; it falls about 1.2 kPa for every 100 m you climb, and changes a few kPa with the weather.

---

## Calibration procedure (do this first; it's experiment 2 below)

A thermocouple of standard grade is only guaranteed to about **±2.2 °C or ±0.75%, whichever is larger**. You'll find your probe's actual
error using two temperatures nature gives you for free.

**Ice point (0.0 °C).**
1. Fill a glass with crushed ice (from filtered or tap water) and top it up with cold water until the ice is just floating. Stir. It should be
   mostly ice: a slush, not ice cubes in water.
2. Push the bead into the middle of the slush, away from the glass wall and bottom. Type `ice` + Enter in the logger.
3. Stir gently and wait until the reading is flat for 30 s (about a minute). Type `out of ice`, lift the probe out.
   The last 30 s are your **ice reading** (true value 0.0 °C).

**Boiling point (with today's correction).**
1. Bring a pan of water to a **steady, rolling boil**. Keep the electronics and the laptop well away from the steam.
2. Hold the bead in the water (not touching the pan, not in the steam above it). Type `boil`. Wait until flat for 30 s; type `out of boil`.
3. **What's the true value?** Water boils at 100.0 °C only at 101.325 kPa. Your rig is measuring the air pressure right now, so use it:

   `T_boil = 1730.63 / (8.07131 − log10(P_kPa × 760 / 101.325)) − 233.426`  (Antoine's equation, °C)

   or the rule of thumb: **about 1 °C lower for every 300 m of altitude** (and about 0.28 °C per kPa of pressure difference near sea level).
   Example: at 600 m, about 98.0 °C. At 99.0 kPa (a low-pressure day at sea level) 99.4 °C.
4. **Fit the line.** With ice reading `R1` (true 0) and boiling reading `R2` (true `T_boil`):
   `a = T_boil / (R2 − R1)`, `b = −a·R1`, and from now on `T_true = a·T_read + b`.
   Worked example: ice reads 1.4, boiling at 600 m reads 97.1: `a = 98.0 / 95.7 = 1.0240`, `b = −1.434`. A reading of 30.0 really means 29.3 °C.

**Pressure.** The sensor's zero and gain are checked by physics in experiment 6 (Boyle's law). For an absolute check of ambient pressure,
compare with a local weather station's **station pressure** (not the sea-level-corrected "QNH" figure the forecast quotes).

---

## The experiments

For each: **write your prediction first**, then do it, then compute it in `analyse.ipynb`.

1. **Noise floor.** Log 60 s in still room air (mark `room`). Predict: how big is the wobble? Compute the mean, standard deviation and a
   histogram: you'll see the converter's 0.25 °C steps. How many samples must you average to resolve 0.1 °C?
2. **Two-point calibration.** The procedure above. Compare your raw error with the stated tolerance.
3. **Time constant.** Plunge the probe from room air into boiling water (mark `plunge`); fit `T_end + (T₀ − T_end)·e^(−t/τ)` with
   `scipy.optimize.curve_fit`. Repeat in the hair-dryer jet (`dryer on`): much slower. Repeat with the sheathed probe: slower still. Try two
   air speeds (the dryer's two settings). Explain it with `τ = m·c / (h·A)`: same mass and heat capacity, but `h` (how well the flow heats the
   surface) is huge in water, big in a jet and small in still air. Typical: bare bead in boiling water about 0.1 to 0.3 s; in a hair-dryer jet
   1 to 3 s; a 3 mm sheath in air 15 to 40 s (these vary a lot).
4. **The EGT rake.** Clamp the hair dryer (then, supervised, the heat gun) 5 cm from the probe. Traverse the probe across the jet in 5 mm steps
   (ruler on the tile), 10 s at each point, marking each position (`x=0`, `x=5`...). Plot the temperature profile. What would an 8-point and a
   3-point rake report as "the" jet temperature? Where's the hot core? (That's why an engine has a ring of EGT probes, not one.)
5. **Lead compensation.** Apply `T + τ·dT/dt` to experiment 3's log. The estimate is faster and noisier; choose a derivative filter.
   This is exactly what an engine control does with its slow EGT probes.
6. **Boyle's law and the pressure sensor.** Syringe at 60 ml connected to the sensor (mark `syringe`). Compress in 5 ml steps to 30 ml, holding
   each for 8 s, then let it back out the same way. Plot `P` against `1/V`; fit the tube's dead volume as an unknown; check the sensor against the
   ideal-gas line. Hold 30 ml for 60 s: does the pressure fall? (A leak, or the air cooling after it was squeezed? Their shapes differ.)
7. **Stretch: close a loop.** A 12 V, 5 W power resistor as a heater and a small 12 V fan, switched by a logic-level MOSFET module from pin D9
   (PWM), thermocouple taped to the resistor. Write a PI controller in the sketch to hold 60 °C; switch the fan on to disturb it; ask for more
   than the heater can give and watch the integrator wind up; then add anti-windup (Exercise 1, task 6, in hardware). Low voltage, low power,
   but the resistor still gets hot enough to burn: don't touch it.

## Files

| File | What it is |
|---|---|
| `k13_rig/k13_rig.ino` | the Arduino sketch (MAX31855 by default, MAX6675 option), 10 Hz CSV over USB |
| `logger.py` | serial logger with live plot, marks, and a `--simulate` mode with realistic physics (no hardware needed) |
| `sample_log.csv` | a recorded-looking session made by the simulator: room, ice, boil, plunge, dryer, syringe |
| `analyse.ipynb` / `analyse.py` | the analysis, with tasks for you |
| `solutions/analyse_solution.ipynb` / `.py` | worked solution and teacher's notes |
| `wiring.svg` | the wiring diagram |

**Read more:** R. S. Figliola & D. E. Beasley, *Theory and Design for Mechanical Measurements*; J. P. Holman, *Experimental Methods for Engineers*;
the MAX31855 and MPX5700 data sheets (check the transfer function `Vout = Vs·(0.0012858·P + 0.04)` against the current MPX5700 data sheet).
