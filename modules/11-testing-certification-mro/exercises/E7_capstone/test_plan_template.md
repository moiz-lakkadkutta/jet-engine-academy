# Test plan: micro-turbojet performance run

> Template. Fill every field. Your supervisor reviews and signs it before the run. Anything you can't fill in is a
> question to ask, not a field to skip.

| Field | Entry |
|---|---|
| Test title | |
| Engine (maker, model, serial) | |
| Organisation (club / lab) | |
| Test site and keep-out area (sketch attached?) | |
| Date(s) planned | |
| Plan version and author | |
| Supervisor (name, signature, date) | |

## 1. Objectives
What will this test show? Be specific and measurable.
1. Measure thrust, fuel flow, EGT, compressor pressure ratio (and T3 if fitted) at ___ steady speeds, three repeats.
2. Correct the results to a standard day with stated uncertainties.
3. Calibrate the cycle model (`turbojet_cycle.py`) and report compressor efficiency, turbine efficiency and throat size.
4. (Your own objective):

## 2. Instrumentation list
| Channel | Sensor (make, range) | Location | Calibration method and date | Expected uncertainty | Logged how, how often |
|---|---|---|---|---|---|
| Thrust | | carriage to fixed post, on the axis | | | |
| EGT | | exhaust cone, behind turbine | | | |
| Speed | | | | | |
| Compressor delivery pressure | | casing after compressor | | | |
| Fuel mass | | scale under tank | | | |
| T3 (optional) | | | | | |
| Ambient temperature | | shaded, away from exhaust | | | |
| Barometric pressure | | | | | |

## 3. Test points
| Point | Target speed (rpm) | Hold time after "steady" (s) | Readings to log | Repeats |
|---|---|---|---|---|
| 1 | | | all channels | 3 |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

How you'll decide a point is "steady" (for example: EGT changes by less than 2 °C in 10 s):

## 4. Limits (from the maker's manual; quote the page)
| Quantity | Normal range | Limit | Source |
|---|---|---|---|
| Maximum speed | | | |
| Maximum EGT | | | |
| Start EGT limit | | | |
| Vibration (if monitored) | | | |
| Fuel and oil mix (if applicable) | | | |

## 5. Abort criteria (anyone may call "STOP")
List them, and agree them out loud before starting. Examples to adapt:
- any unusual noise or vibration;
- flame from anywhere except the nozzle;
- any reading over a limit, or a reading that suddenly makes no sense;
- a fuel leak or smell of fuel near the engine;
- anyone or anything entering the keep-out area;
- loss of communication with the operator.

STOP procedure (who does what, in which order):

## 6. Roles
| Role | Name | Responsibilities |
|---|---|---|
| Supervisor (in charge, can stop the test at any time) | | |
| Engine operator (throttle, start and shut-down, control unit) | | |
| Data logger | | |
| Safety observer (watches the engine and the area, nothing else) | | |
| Fire extinguisher | | |

## 7. Sequence
1. Briefing: roles, abort criteria, keep-out area, STOP procedure.
2. Pre-run checks (from the maker's manual and the risk assessment).
3. Instrument zero readings (engine off).
4. Start, warm-up as per manual.
5. Test points 1 to 5, steady, logged.
6. Shut-down and cool-down as per manual.
7. Post-run zero readings, inspection, data backup.
8. Debrief: what went wrong, what to change next time.

## 8. Data handling
File names, where they're stored, who checks them, how raw data is kept unchanged:
