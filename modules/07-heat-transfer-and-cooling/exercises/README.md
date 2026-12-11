# Exercises: heat transfer, cooling & secondary air

All Python here is pure standard library (matplotlib is optional, for plots only), so it runs anywhere Python 3 runs, including a phone Python app. Run each script from this folder.

## h11: measure a heat transfer coefficient at home (about 45 minutes, plus analysis)

`h11_heated_plate_worksheet.md` walks you through warming a small black aluminium plate, cooling it in front of a desk fan and logging its temperature every 30 seconds. The slope of ln θ against time gives the time constant, and the time constant gives h. `h11_fit_cooling_curve.py` does the fit and compares your answer with the flat-plate correlation: `python h11_fit_cooling_curve.py h11_sample_data.csv` (or your own CSV of `time_s,temp_C`). Edit the constants at the top to match your plate.

**Safety:** the plate reaches 60–70 °C. Use an oven glove or tongs, warm it only in hot tap water or with a hair dryer (never a hob, flame or microwave), keep water away from the fan and its plug, and keep fingers and hair clear of the fan. Under 16s: do it with an adult.

## h12: build a 1D cooled-blade model (1–2 hours)

Find the smallest coolant flow that keeps an HP turbine blade's metal below 1,300 K, then find out what the coating, the film and the ribs are each worth. Start with `h12_blade_cooling_starter.py`: fill in its three TODOs. `python h12_blade_cooling_starter.py` fails loudly until you do, then runs three checks. `h12_blade_cooling.ipynb` is the same exercise as a notebook, with the equations explained, hidden solution cells and five extensions. `h12_blade_cooling_solution.py` is the worked answer: 22.3 g/s per blade, 3.13% of core flow. The module page's live model uses exactly the same numbers.

## h8: a conjugate-style wall (30 minutes to run and explore; open-ended)

`h8_conjugate_wall.py` solves the temperature field in a 20 mm × 3 mm cooled wall with four cooling holes and a hot streak on the gas side, and compares it with a decoupled 1D estimate. Try moving the holes, changing the alloy, or widening the streak: `python h8_conjugate_wall.py` (a few seconds). The "Solid meets gas" chapter's MetalLab runs the same algorithm. `h8_openfoam_notes.md` explains what a full conjugate CFD case adds, and how to set one up in OpenFOAM.
