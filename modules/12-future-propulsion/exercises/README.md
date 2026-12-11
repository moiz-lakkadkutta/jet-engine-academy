# Future propulsion: exercises

Two notebooks and a handful of experiments you can do at a kitchen table. The notebooks go with the two capstones on the page (`index.html#capstone-hybrid` and `index.html#capstone-mdo`).

## Notebooks

Both need Python 3 with numpy, scipy and matplotlib (`pip install numpy scipy matplotlib jupyter`). Open them with `jupyter lab` or `jupyter notebook`. Each task is followed by a cell marked **Worked solution**. In JupyterLab its code is collapsed: try the task first, then open it.

| Notebook | Goes with | Time | What you do |
|---|---|---|---|
| `hybrid_trade_study.ipynb` | n4 Hybrid-electric propulsion, capstone A | about 90 min | Build the regional-aircraft mission model, add a battery, close the mass loop, find the range where the battery stops paying for itself, and see what the electricity grid decides. |
| `mdo_bypass_ratio.ipynb` | n13 MDO & uncertainty quantification, capstone B | about 2 h | Implement the engine-plus-installation model, check it against the seven test rows, map the fuel, optimise with SLSQP and Nelder–Mead, solve the coupled thrust–diameter loop with Newton, compare finite differences with the complex step, run Monte Carlo and a sensitivity analysis, and find a robust (bad-day) design with common random numbers. Section 8 repeats it in OpenMDAO if you have it installed (`pip install openmdao`); without it the section is skipped. |

The random numbers in `mdo_bypass_ratio.ipynb` use the same generator and seed as the page (mulberry32, seed 20261211), so its Monte Carlo results match the page.

## Away from the screen

Each experiment also appears as a card at the end of a lesson's "Try it". None of them involves hydrogen, flames, pressure vessels or mains electricity.

| Lesson | Experiment | What to do and see | Safety |
|---|---|---|---|
| n2 Geared & ultra-high-bypass fans | **Big fan, small fan** | Put a kitchen scale on its side against a wall with a sheet of card on it. Blow at it with a hair dryer on "cool", then with a desk fan, from the same distance. Read the push, then read the watts on each label. The desk fan pushes about as hard on a fraction of the power: more air, moved gently. | Cool setting only. Keep hair and fingers away from fan blades. |
| n7 Cryogenic hydrogen systems | **Why tanks are round and big** | Freeze the same amount of water as one block and as a tray of small cubes. Put both in identical bowls and time how long each takes to melt. The cubes have several times the surface and lose the race badly. Then wrap a third block in a towel. | None needed beyond wiping up. |
| n11 Intercooled & recuperated cycles | **Squeeze, rest, squeeze** | Pump a bicycle tyre with twenty quick strokes and feel the pump barrel. Wait two minutes. Do it again in two bursts of ten with a pause. Which felt hotter, which felt harder? | The barrel can get properly hot: touch it only briefly. |
| n12 Distributed propulsion | **Blown lift** | Hold a strip of paper by one end so it droops. Blow along the top. It rises. Blow harder: the lift goes up faster than your effort. | None. |
| n5 Electric machines & power electronics | **The simplest motor** | An AA cell, a small disc magnet on its flat end, and a loop of bare copper wire balanced on the top terminal and brushing the magnet. The loop spins: magnet plus current gives a force. | Adult supervision. The wire and cell get hot within seconds: run it for five seconds at a time. Small strong magnets are a choking hazard: keep them away from young children. |

Three more go with the phase-3 lessons:

| Lesson | Experiment | What to do and see | Safety |
|---|---|---|---|
| n9 Pressure-gain & detonation combustion | **The thunder timer** | During a thunderstorm, count the seconds between a lightning flash and its thunder; divide by three for the distance in kilometres. Sound needs about three seconds per kilometre. A hydrogen detonation would cross the same kilometre in about half a second, because the shock runs ahead of any sound the flame makes. | Do this from inside a building or a car. Never stand in the open, under a tree or near water during a storm. |
| n10 Hypersonic & combined cycles | **Your hand out of a car window** | As a passenger, hold your hand flat, palm forward, just outside the open window at 30 km/h, then at 60 km/h. At twice the speed the push is about four times as hard: the squeeze the air gives you grows with speed squared. At Mach 3 it is a whole compressor's worth. | Passengers only, never the driver. Keep your hand close to the car, below the mirror, and pull it in near anything at the roadside. |
| n13 MDO & uncertainty quantification | **Your own bad day** | For two weeks, write down how long a journey you make often took each time. Sort the times. Compare the average with the ninth-worst out of ten (your P90). If you must not be late, you plan for the P90; engineers design for the bad day in the same way. | Write it down when you arrive, never while driving, cycling or crossing a road. |
