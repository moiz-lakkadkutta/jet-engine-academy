# Module 11 exercises: an engine's life, in your own hands

> **Start with a feeling you already know.** You've stood on two bathroom scales that disagreed. You've watched a
> smartwatch notice your heart rate creeping up before you felt ill. You've changed tyres when the tread looked low,
> and a cam belt at a fixed mileage even though it looked perfect. You've paid a bit more for a phone contract so that
> no month could surprise you.
>
> That's this whole module. Testing, health monitoring, maintenance, economics: the life of a jet engine after it
> leaves the drawing board runs on ideas you've already lived. These seven exercises let you **do** them, with real
> formulas, real (or realistic) data and real code, until you could do them at work.

Every exercise follows the same shape: a task file you work in, and a worked solution in [`solutions/`](solutions/)
that you open **after** you've had a real go. The struggle is where the learning is.

## The seven exercises

| # | Exercise | Concepts | Level | Time | You'll be able to... |
|---|---|---|---|---|---|
| E1 | [`E1_cmapss_trend_and_rul.ipynb`](E1_cmapss_trend_and_rul.ipynb) · *Listening to a fleet* | o8, o10 | Advanced, then PhD | 4 to 5 h | pick the sensors that hear an engine ageing, build a health index, raise a CUSUM alarm, and forecast remaining life three ways on NASA C-MAPSS |
| E2 | [`E2_gas_path_solver.py`](E2_gas_path_solver.py) · *Which part is sick?* | o9 | Graduate | 2 h | diagnose a fault from five gauges, see why two faults can't be told apart, and prove one more sensor fixes it |
| E3 | [`E3_engine_economics.py`](E3_engine_economics.py) + [`E3_economics_template.csv`](E3_economics_template.csv) · *Follow the money* | o5, o7, o12 | Advanced | 2 h | value disc life, plan the cheapest shop visit, price an engine hour, and compare pay-per-visit with power-by-the-hour over 1,000 futures |
| E4 | [`E4_borescope_grading_worksheet.md`](E4_borescope_grading_worksheet.md) + [`E4_borescope_cards.svg`](E4_borescope_cards.svg) · *Keyhole surgery* | o6 | Intermediate | 45 min (+1 h at home) | measure and grade blade damage like an inspector, and do a real borescope inspection on a lawnmower |
| E5 | [`E5_test_cell_uncertainty.py`](E5_test_cell_uncertainty.py) · *Make the scale tell the truth* | o1 | Advanced | 1.5 h | correct test data to a standard day, derive a cell factor, and decide how many repeats it takes to see 0.8% |
| E6 | [`E6_reliability_and_etops.py`](E6_reliability_and_etops.py) · *Promising "almost never"* | o4, o5 | Graduate | 2.5 h | write a fault-tree evaluator, see why a third channel can buy nothing, reproduce ETOPS, fit a Weibull with censored data |
| E7 | [`E7_capstone/`](E7_capstone/E7_capstone.md) · *Run a model turbojet* | o14 | Graduate | 3 h desk, weeks for real | plan, instrument and run a micro-turbojet safely, then calibrate a cycle model to your own log |

**Never done any of this?** Start with **E4** (pencil and ruler), then **E5**, **E3**, **E6**, **E2**, **E1**, and
finish with **E7**. That's roughly easiest to hardest, and it follows the engine's life: tested, licensed, flying,
watched, rebuilt, and finally in your hands.

Worked solutions: `solutions/E1_solution.ipynb` (stored outputs), `E2_solution.py` + `.md`, `E3_solution.py` + `.md`
+ `E3_economics_filled.csv`, `E4_solution.md`, `E5_solution.py` + `.md`, `E6_solution.py` + `.md`,
`calibrate_solution.py` + `E7_solution.md`.

## Set up (once, about 2 minutes)

You need Python 3.10 or newer. In a terminal, inside this `exercises/` folder:

```bash
pip install numpy pandas matplotlib scikit-learn jupyter
```

(or `pip install -r requirements.txt`). scikit-learn is optional; only E1's tree models use it.

## How to run

| What | Command (from this folder) |
|---|---|
| A script exercise (E2, E3, E5, E6) | `python E2_gas_path_solver.py` |
| Its worked solution | `python solutions/E2_solution.py` (add `--plot` for figures where offered) |
| The notebook (E1) | `jupyter lab E1_cmapss_trend_and_rul.ipynb` (or open it in VS Code or Google Colab), then *Run All* |
| The capstone model | `cd E7_capstone && python turbojet_cycle.py && python calibrate.py` |
| Write all synthetic data to CSV (for spreadsheets) | `python engine_data.py` (writes into `data/`) |

**Every file runs from the first minute.** Parts you haven't written yet don't crash: the script says
*"your turn"*, shows a hint, and moves on. In the notebook, each `TODO` holds a deliberately naive stand-in, so you
get a (bad) answer straight away and watch it improve as you replace each one. Your numbers are checked against the
reference values with a friendly `[ ok ]` or `[look]`.

## The data: all made here, nothing downloaded

Everything runs offline. [`engine_data.py`](engine_data.py) makes every data set deterministically (same seed, same
numbers), with the same random-number generator as the module's web page, so page, exercises and solutions agree:

- a **C-MAPSS FD001 look-alike**: 100 training engines run to failure and 100 test engines, 21 sensors, the same file
  format as NASA's, tuned to similar statistics;
- the page's **mini fleet** for the prognostics toy (o10);
- the **gas-path fingerprint matrix** (o9) plus a sixth sensor;
- the **micro-turbojet run log** for the capstone (o14).

**Want the real NASA C-MAPSS data for E1?** Follow [`get_cmapss.md`](get_cmapss.md): download it from the NASA
Prognostics Center of Excellence Data Set Repository and drop three files into `data/CMAPSSData/`. Nothing in the
code changes. Please cite A. Saxena, K. Goebel, D. Simon and N. Eklund, "Damage Propagation Modeling for Aircraft
Engine Run-to-Failure Simulation", PHM08, 2008. (The downloaded files stay out of the repository: `data/` is in
`.gitignore`.)

All numbers in the models are the page's **teaching values**: right in size and direction, honest about being
simplified, and never a substitute for a real engine's manuals, limits or price lists.

## Safety: read before E4's at-home inspection and before E7

**E4 at home (lawnmower or car engine):** engine **cold**; ignition **off and keys out**, or the spark plug lead
pulled off; **never turn the engine over with the camera inside**; no flames near petrol; gloves and eye protection.
If it's unfamiliar, do it with someone who has done it before.

**E7, the micro-turbojet.** Before anything else:

> This is a real engine, not a toy. Its wheels turn 2,500 times a second and its exhaust is about 700 °C at over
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

No engine? The whole analysis works with `E7_capstone/sample_run_log.csv`. The example test plan and risk
assessment in the solution are **examples only**; a real run needs the lab's own, signed by the supervisor.

## How the exercises map to the module

| Concept | Exercise |
|---|---|
| o1 Test cells & correlation | E5 (and the corrections in E7) |
| o4 Reliability & safety analysis | E6 |
| o5 Maintenance philosophy | E3 (a), E6 (Weibull, replacement age) |
| o6 Borescope inspection | E4 |
| o7 Shop visits & overhaul | E3 (b) |
| o8 Engine health monitoring | E1 part 1 |
| o9 Gas path diagnostics | E2 |
| o10 Prognostics & machine learning | E1 part 2 |
| o12 Engine economics | E3 (c), (d) |
| o14 Capstone: run a model turbojet | E7 |

Back to the module page: [`../index.html`](../index.html) · the course map: [`../../../knowledge-tree/index.html`](../../../knowledge-tree/index.html)
