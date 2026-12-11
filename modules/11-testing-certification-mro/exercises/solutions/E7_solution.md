# E7 worked solution: measure, model, match

Code: [`calibrate_solution.py`](calibrate_solution.py). Run `python solutions/calibrate_solution.py` (or pass your own
log: `python solutions/calibrate_solution.py my_log.csv --plot`). Numbers below are for `sample_run_log.csv`.

## 1. Standard-day corrections

The sample log was "recorded" on a 21 °C, 99.8 kPa day: θ = 294.15/288.15 = 1.0208, δ = 99.8/101.325 = 0.9849.

| Point | Corrected speed | Pressure ratio | EGT | T3 | Thrust | Fuel flow |
|---|---|---|---|---|---|---|
| 1 | 60,000 rpm | 1.285 | 596.6 °C | 42.5 °C | 18.58 N | 2.15 g/s |
| 2 | 90,000 | 1.679 | 563.6 | 74.7 | 36.35 | 2.52 |
| 3 | 120,000 | 2.187 | 586.4 | 113.6 | 59.90 | 3.35 |
| 4 | 140,000 | 2.621 | 638.7 | 141.3 | 84.17 | 4.31 |
| 5 | 152,000 | 2.885 | 705.0 | 153.3 | 103.15 | 5.13 |

The raw top-point thrust was 101.6 N; corrected, 103.2 N. On a hot day at altitude the difference is several percent:
never compare runs from different days without correcting.

## 2. Compressor efficiency by hand, from T3 alone

Inverting T3 = T2·(1 + (π^0.2857 − 1)/η_c) point by point: 0.777, 0.771, 0.733, 0.723, 0.736. The low-speed points
scatter most: the compressor heats the air by only 27 °C at 60,000 rpm, and 1.5 °C of thermocouple noise is then a
5% error on η_c. **Trust the high-speed points for this**, which is what a weighted fit does automatically.

## 3. The calibrated model

Weighted least squares (each residual divided by its sensor's noise: T3 1.5 °C, fuel 0.05 g/s, thrust 0.8 N),
Levenberg-Marquardt from the page's starting knobs (0.80, 0.85, 1.10):

| Knob | Fitted | Truth used to make the sample log |
|---|---|---|
| Compressor efficiency | **0.735 ± 0.007** | 0.74 |
| Turbine efficiency | **0.770 ± 0.010** | 0.76 |
| Turbine throat size | **0.995 ± 0.008** × K₀ (−0.5%) | 1.000 |

χ² = 20.5 for 12 degrees of freedom: a little above 12, consistent with a simple model and noisy data (the low-speed
point, where the fixed-flow turbine assumption is weakest, contributes most). All three knobs land within about one
standard uncertainty of the truth. (The designer's estimate was "0.74 ± 0.01, 0.76 ± 0.02, throat within 2%"; the
fit agrees, with slightly tighter whiskers because the uncertainties here come from the fit alone.)

**Without the T3 sensor** the same fit to fuel flow and thrust is just as good (χ² 11.6 for 7) yet the knobs wander
to compressor efficiency 1.41 ± 1.25 and turbine efficiency 0.42 ± 0.35: impossible values with huge whiskers. Two
charts, three knobs: infinitely many settings explain the data. **This is o9's lesson on your own bench**: sensors,
not algorithms, decide what can be known. Add the sensor.

### Residuals (model minus measurement)

| Corrected speed | T3 | Fuel flow | Thrust |
|---|---|---|---|
| 60,000 | +1.6 °C | −0.050 g/s | −1.4 N |
| 90,000 | +2.9 | +0.087 | 0.0 |
| 120,000 | −0.3 | +0.083 | +0.6 |
| 140,000 | −2.0 | +0.002 | +0.3 |
| 152,000 | +0.3 | −0.085 | −0.3 |

All are within about two noise widths, with no obvious pattern against speed. On a real engine you'll often see a
trend (the model too optimistic at low speed, say): that's the most interesting line in your report, because it tells
you what the model is missing (variable component efficiencies, heat soak, a turbine that isn't choked at idle).

## 4. Uncertainty budget: fuel per unit thrust at the top point

| Source | Standard uncertainty |
|---|---|
| Load cell, dead-weight calibrated | 1.0% |
| Fuel scale and stopwatch | 2.0% |
| Barometer | cancels (δ divides both thrust and fuel flow) |
| Ambient thermocouple (enters fuel flow through √θ) | about 0.1% |
| **Fuel per unit thrust** | **49.0 mg/(N·s) ± 2.2%** |

Engine 011 at take-off: about 10.8 mg/(N·s). Why is the little engine about 4.5 times thirstier? Pressure ratio
2.9 against about 30 (the cycle module: thermal efficiency rises with pressure ratio), component efficiencies in the
70s against the 90s (tip gaps are huge compared with tiny blades), no bypass stream (all the thrust comes from a fast,
hot jet: poor propulsive efficiency), and a turbine inlet temperature hundreds of degrees lower. Every module of the
course is in that gap.

## 5. Example test plan (filled, abbreviated)

> **Example only.** Your supervisor must replace every entry with the lab's own procedures and the maker's manual.

- **Objectives:** five steady points from 60,000 to 152,000 rpm, three repeats; correct to a standard day; calibrate
  the cycle model; report fuel per unit thrust with uncertainty.
- **Instrumentation:** 500 N S-beam load cell on the axis (calibrated with 5, 10, 20, 50 kg over a pulley, loading and
  unloading); K-type thermocouple in the exhaust cone (ice bath and boiling water); the control unit's speed signal
  cross-checked with an optical tachometer; 0 to 4 bar gauge-pressure transducer after the compressor; 5 kg scale under
  the fuel tank (1 g resolution, read every 10 s); optional K-type at the diffuser exit for T3.
- **Steady:** EGT changes by less than 2 °C over 10 s, then log for 30 s and average.
- **Limits:** per the maker's manual (for example maximum speed and maximum EGT as printed there; never the values
  in this course).
- **Abort:** any unusual noise, flame outside the nozzle, any limit reached, fuel smell or leak, anyone entering the
  marked area, loss of the radio or voice link. Operator closes the throttle and the fuel shut-off; fire person
  stands by with CO₂; nobody approaches until the supervisor says so.
- **Roles:** supervisor (in charge, can stop at any time), operator, data logger, safety observer, fire person. No
  one doubles as safety observer.

## 6. Example risk assessment rows (filled, abbreviated)

> **Example only**, to show the level of detail expected. The supervisor completes and signs the real one.

| Hazard | Controls | Who checks |
|---|---|---|
| Rotor burst | Commercial engine within its life; never exceed control unit limits; keep-out wedge ±30° either side of the wheel plane marked on the ground; people forward and to the side behind a polycarbonate or steel shield | Supervisor, at the briefing and before each start |
| Hot exhaust jet | Nothing flammable within 5 m behind; exhaust area roped off; nobody behind the engine | Safety observer, before each start |
| Fire / wet start | CO₂ extinguisher in hand during starts; fuel shut-off within reach of the operator; follow the maker's start procedure | Fire person; operator |
| Fuel | Closed container away from the exhaust; spill kit; refuel only when cold and shut down | Operator |
| Noise | Ear defenders (and plugs) for everyone within 10 m; notify neighbours | Supervisor |
| Ingestion | Area swept; no loose clothing, lanyards or paper near the intake; intake guard if the maker allows | Safety observer |
| Stand failure | Stand rated for several times the maximum thrust; clamps checked with the engine cold | Supervisor |

## Common mistakes

- Logging before the readings settle (the page's "you'll log the past").
- Forgetting kelvin when dividing temperatures by θ.
- Fitting all three knobs at once with no T3, and believing the answer.
- Reporting a number with no uncertainty: it can't be compared with anything.
