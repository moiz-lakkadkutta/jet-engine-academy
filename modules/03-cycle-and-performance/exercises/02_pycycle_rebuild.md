# Exercise 2: rebuild your engine in pyCycle

Concept c12 · Level: Advanced · About 3 hours · Needs exercise 1, plus `pip install openmdao om-pycycle`

pyCycle is NASA's open-source cycle code, built on the OpenMDAO framework. It solves the same balances you wrote by hand,
with real gas properties and component maps. Check the pyCycle README for the current install line.

**Tested by the module builder** with om-pycycle 4.4.0, openmdao 3.45.2 and numpy 2.2.6 on Python 3.13.
pyCycle 4.4.0 fails with numpy 2.5 ("setting an array element with a sequence"); `pip install "numpy<2.3"` fixes it.
In that environment the CEA thermo option failed for the same reason, so the starter and solution use pyCycle's
`TABULAR` air and Jet-A tables. Switch `THERMO = "CEA"` if yours works.

Files: `pycycle_turbofan_starter.py` (elements in order, connections to write), `solutions/pycycle_turbofan_solution.py`.

---

## 1. Map your functions to pyCycle elements (the Rosetta table from c12)

| Your exercise 1 | pyCycle |
|---|---|
| `isa()`, flight speed | `FlightConditions` |
| ram, `pi_i` | `Inlet` (`ram_recovery`) |
| `compressor()` | `Compressor` (fan, LPC, HPC); `PR`, `eff` (isentropic), `MN` |
| split by BPR | `Splitter` (`BPR`) |
| `burner()` | `Combustor` (`dPqP`); the fuel-air ratio comes from a balance on T4 |
| `turbine_from_work()` | `Turbine` + `Shaft`; turbine `PR` from a balance: net shaft power = 0 |
| `nozzle()` | `Nozzle(nozzType="CV")`, exhausting to the free-stream static pressure |
| thrust, TSFC | `Performance` |
| your hand-written solve order | OpenMDAO `NewtonSolver` on the whole model |

pyCycle wants **isentropic** efficiencies. Convert your polytropic ones: eta = (PR^((g−1)/g) − 1) / (PR^((g−1)/(g ep)) − 1).

## 2. Set the same design inputs and compare station by station

Use case A: Mach 0.8, 10,668 m, 150 kg/s, FPR 1.65, booster to 2.3 (so the LPC ratio is 2.3 / 1.65), OPR 30, T4 1,430 K,
the same pressure losses, 1% shaft loss. pyCycle's elements here have no cooling flows, so compare with your model at `cool = 0`.

**Predict first.** Will pyCycle need more or less fuel for the same T4?

**What the builder got** (pyCycle against exercise 1 with `cool = 0`):

| | pyCycle | exercise 1 | difference |
|---|---|---|---|
| T3 (K) | 708 | 723 | −2.1% |
| T45 (K) | 1,108 | 1,083 | +2.3% |
| fuel-air ratio | 0.0200 | 0.0222 | −10% |
| F (kN) | 28.1 | 27.4 | +2.4% |
| TSFC (mg/N s) | 16.9 | 19.3 | −12% |

The spec expected 2 to 4% on TSFC; the real gap is larger. That is the lesson.

## 3. Explain the gap

Thrust agrees within a few percent; fuel does not. Look at your burner: `CPG*T4 − CPA*T3`. With a constant cp of 1,148 for the
products, measured from absolute zero, it overstates the enthalpy rise from 723 K to 1,430 K. Real cp grows smoothly with temperature.
pyCycle integrates real properties. The temperatures after the HP compressor and turbines differ for the same reason (gamma changes with T).

**Task.** Give exercise 1 a cp(T) polynomial for air and for products (for example a NASA 7-coefficient fit), use enthalpy and entropy
functions instead of cp·T, and re-run. Aim to bring TSFC within about 1 to 2% of pyCycle, and say what is left.

## 4. Optimise

Wrap the design point in an OpenMDAO `Problem` with a driver (`ScipyOptimizeDriver`, SLSQP). Minimise TSFC over FPR and BPR at fixed
thrust, with T4 ≤ 1,600 K. Compare the optimum with your carpet from exercise 1, step 9.

## 5. GasTurb (if you have a licence)

Build the same design point in GasTurb's two-spool unmixed turbofan. Enter the same polytropic efficiencies and losses. It uses real gas
properties too: you should land closer to pyCycle than to your constant-cp model.

Back to the page: c12 (Cycle tools), then c7 (off-design) where the same balances meet component maps.
