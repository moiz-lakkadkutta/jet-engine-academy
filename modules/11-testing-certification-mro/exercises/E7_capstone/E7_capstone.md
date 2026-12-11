# E7 · Capstone: run a model turbojet, then make a model agree with it

**Level:** Graduate · **Concept:** o14 · **Time:** two to three weeks of a club or lab's schedule for the real
thing (planning, calibration, at least three runs, report); about 3 hours for the desk version with the sample log.

> ## Before anything else
>
> **This is a real engine, not a toy.** Its wheels turn 2,500 times a second and its exhaust is about 700 °C at over
> 1,500 km/h.
>
> - Only run one **with a club or university lab that does this regularly**, under an experienced supervisor,
>   following the maker's manual. Never alone, never indoors.
> - Use a commercially made engine with its own electronic control unit. Never override its speed or temperature
>   limits, and never modify the engine.
> - Stand **forward and to the side, behind a shield**. Never level with the spinning wheels (if a wheel breaks,
>   pieces fly straight out sideways), never behind the exhaust, never in front of the intake.
> - Ear and eye protection for everyone. A CO₂ fire extinguisher within reach. Fuel shut-off within reach. Clear the
>   ground of anything that could be sucked in.
> - Clamp the engine to a stand that can take several times its thrust. Keep fuel in a closed container away from
>   the exhaust.
> - Agree beforehand what makes you stop: any unusual noise, flame from the wrong place, a reading over limits,
>   anyone stepping inside the marked area.
>
> **No engine? No problem.** Everything below except the run itself works with `sample_run_log.csv`, a five-point log
> made by the page's model (with realistic noise, on a 21 °C, 99.8 kPa day). That's the desk version, and it teaches
> all of the analysis.

---

## The everyday hook

A model rocketry club: a small real engine, a proper checklist, and people who've done it before. Nobody there
lights a motor because the internet said so. They have a plan, a range, a countdown and a person whose only job is to
say "stop". You'll do engine testing the same way, and the same way the professionals in a 50-million-dollar test
cell do it (concept o1): **measure, model, match.**

## What you'll be able to do

- Write a test plan and a risk assessment a supervisor would sign.
- Instrument an engine with five sensors, calibrate them, and log steady points correctly.
- Correct your data to a standard day and put an honest uncertainty on it.
- Calibrate a cycle model to your log, and *infer* two numbers nobody can measure directly: how efficient your
  compressor and turbine really are.

## What's in this folder

| File | What it is | When |
|---|---|---|
| `test_plan_template.md` | Objectives, instrumentation, test points, limits, abort criteria, roles | Week 1, before anything |
| `risk_assessment_template.md` | Hazards (rotor burst, hot jet, fire, fuel, noise, ingestion), controls, who checks | Week 1, signed by the supervisor |
| `run_log_template.csv` | One row per steady point, with units | On the day |
| `sample_run_log.csv` | A five-point log from the page's model, for the desk version | Any time |
| `turbojet_cycle.py` | The page's cycle model; run it to check it against the page | Week 2 |
| `calibrate.py` | Skeleton: correct the log, then fit the three knobs | Week 2 |

Worked solution: `../solutions/E7_solution.md` and `../solutions/calibrate_solution.py`, including a filled example
test plan and risk assessment. Those are **examples only**: your supervisor must replace them with the lab's own.

## Steps

### 1. Plan (with your supervisor)
Fill `test_plan_template.md` and `risk_assessment_template.md`. The supervisor signs the risk assessment before any
fuel goes near the engine. Agree the abort criteria out loud with everyone present.

### 2. Instrument and calibrate
| Sensor | Where | Calibrate with |
|---|---|---|
| Load cell | between the sliding carriage and a fixed post, **on the engine's axis** | known weights hung over a pulley (3 or more loads, up and down) |
| Thermocouple (EGT) | in the exhaust cone, just behind the turbine | ice bath (0 °C) and boiling water (about 100 °C, corrected for your altitude) |
| Speed pick-up | at the compressor nut, by the intake (often the engine's own sensor via its control unit) | the control unit's reading, cross-checked with an optical tachometer |
| Pressure tap | on the casing just after the compressor | a reference gauge or manometer |
| Scale | under the fuel tank | known masses; time the tank's mass with a stopwatch: the slope is the fuel flow |
| (optional) Thermocouple T3 | on the compressor casing / diffuser exit | as EGT |

T3 is optional on most rigs, but it's the key to the compressor's efficiency. You'll see why in step 5.

### 3. Run
Five steady points (for a 150,000 rpm class engine: about 60, 90, 120, 140 and 152 thousand rpm, or as your plan
says). At each one, **wait until the readings settle** (thermocouples lag by seconds; the engine's metal by longer),
then log. Repeat the whole run at least three times. Note the air temperature and barometric pressure.

### 4. Correct to a standard day
Same rules as the big test cell (o1), with θ = T_amb/288.15 K and δ = P_amb/101.325 kPa:
thrust ÷ δ, speed ÷ √θ, fuel flow ÷ (δ·√θ), temperatures (in kelvin) ÷ θ. Pressure ratio needs no correction.

### 5. Calibrate the model
Open `calibrate.py` and work through its four steps. Calibrate **front to back**:
- **Compressor efficiency** first: T3 alone pins it (the T3 formula has only that one unknown).
- **Throat size** next: it scales the airflow, so fuel flow and thrust move together.
- **Turbine efficiency** last: it changes how much pressure is left for the nozzle, so thrust moves, fuel barely does.

### 6. Report
Objectives; rig and instrumentation with calibration records; the corrected data with uncertainties; the calibrated
knobs with uncertainties; residual plots; and, most valuable of all, **what the model can't explain**. Then compare
your fuel per unit thrust (about 49 mg/(N·s) for the sample log) with a big airliner engine's (about 10.8) and
explain the gap using what you learned across the whole course.

## Uncertainty, in one line
If your thrust is good to 1% and your fuel flow to 2% (independent), your fuel per unit thrust is good to
√(1² + 2²) = 2.2%. Calibrate, repeat, and write the number down.

References: the engine maker's manual (it overrides everything here); your club's or lab's safety rules; Walsh and
Fletcher, *Gas Turbine Performance*; Saravanamuttoo et al., *Gas Turbine Theory*; ASME PTC 19.1.
