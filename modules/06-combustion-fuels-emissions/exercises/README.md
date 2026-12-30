# Exercises: Combustion, fuels & emissions

Hands-on work for module B. Every notebook opens with an everyday hook, then short tasks. Each task asks you to **predict first**, gives a scaffold to fill, a **hint** in a folded block, and a **worked solution** in a code cell that is collapsed until you open it.

| Notebook | Level | Tools | Concept | Answer checkpoints |
|---|---|---|---|---|
| `01_recipe_and_777.ipynb` | Beginner, 45 min | numpy | b1 | FAR 0.0684; 3.16 and 1.24 kg/kg; about 31 kg/s of the 777's 830 kg/s of air needed; 6.6 kg/s CO2 |
| `02_flame_temperature.ipynb` | Intermediate, 60 min | cantera | b2 | 2,663 K at phi 1, 900 K, 40 bar; peak near phi 1.05; phi about 0.445 for T4 1,870 K |
| `03_ignition_delay.ipynb` | Advanced, 90 min | cantera | b4 | 0.46 ms at 900 K, 40 bar; shelf near 950 K; E/R about 15,000 to 16,000 K |
| `04_thermal_nox.ipynb` | Advanced, 2 h | cantera (gri30) | b8, b9 | Zeldovich within a factor of 2 of GRI-Mech; a slow quench makes far more NO |
| `05_contrails.ipynb` | Graduate, 75 min | numpy | b14 | G 1.79 Pa/K, T_LM about -41 °C at 250 hPa, efficiency 0.35 |
| `06_droplets_and_sprays.ipynb` | Advanced, 60 min | numpy | b6 | 30 µm: 0.8 ms; 100 µm: 9 ms; pressure-swirl about 30 µm at take-off, about 330 µm at idle |
| `07_rijke_tube.ipynb` | PhD / research, 2 h | numpy, scipy | b10 | about 59 per second integrated, 64 from the first-order formula |
| `08_capstone.ipynb` | Graduate, 4 h | numpy | capstone | supports `capstone_brief.md` |

**Fully run copies** (all outputs) are in `solutions/`. Open them only to check your work.

## Setup

Python 3.10 or newer:

```
pip install numpy scipy matplotlib cantera jupyter
jupyter lab
```

Cantera 3.x ships the mechanisms used here (`nDodecane_Reitz.yaml`, `gri30.yaml`). In `nDodecane_Reitz.yaml` use the phase `nDodecane_IG`: the file's default phase is a real-gas model that reactors reject. It has no nitrogen chemistry, so the NOx notebook uses `gri30.yaml` with propane standing in for kerosene.

## Regenerating

All notebooks come from one source: `python tools/make_notebooks.py` writes the learner copies here and the copies in `solutions/`; then run

```
jupyter nbconvert --to notebook --execute --inplace solutions/*.ipynb
```

## Also here

- `capstone_brief.md` and `capstone_memo_template.md`: the capstone, with a rubric and model answers folded away.
- `kitchen/kitchen_experiments.md`: five safe kitchen-table experiments. None uses liquid fuel. Flame experiments need an adult present.
