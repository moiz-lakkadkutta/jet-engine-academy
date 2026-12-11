# Running a real conjugate heat transfer case (pointer notes)

*Jet Engine Academy, module 07, concept h8. These are notes, not a ready-made case: no OpenFOAM files ship with this module.*

## What conjugate CFD adds beyond `h8_conjugate_wall.py`

The script solves heat conduction in the metal properly, but it **replaces** the gas and the coolant with heat transfer coefficients (Robin boundary conditions): `h_g(x)` on the hot face, a fixed `h` on the hole walls and on the back face. In a conjugate (CHT) simulation the gas and the coolant are **solved as well**, and the two sides agree at the interface: the same temperature and the same heat flux on both sides of the wall. That matters because `h` is not a property of the flow alone. It depends on the wall temperature distribution the flow sees, so a hot streak, a cooled patch or a sudden change in wall temperature changes `h` itself. The script cannot show that; a CHT case can.

## Where to start

- **Solver:** OpenFOAM's multi-region conjugate solver, `chtMultiRegionFoam` (openfoam.com releases, and openfoam.org up to version 10; openfoam.org version 11 onwards runs the same kind of case with `foamMultiRun` and the `fluid` and `solid` solver modules).
- **Tutorial to copy first:** the multi-region heater tutorial (`multiRegionHeater`, under the `heatTransfer/chtMultiRegionFoam` or `multiRegion/CHT` tutorial folder depending on your release): heated solid blocks sitting in a channel flow. Run it unchanged, open it in ParaView, and find the interface patches (`..._to_...`) where the regions are coupled.

## A first case that mirrors the script

1. A 2D channel, about 100 mm long and 10 mm high, with air at 600–900 K flowing at 20–50 m/s along it.
2. One wall of the channel is a 3 mm steel plate (a solid region, k about 20 W/mK), 50 mm long.
3. The back face of the plate is cooled with a fixed `h` and temperature (as in the script), so only the gas side is conjugate at first.
4. Mesh: about 40 cells across the channel, graded so the first cell is well inside the viscous sublayer (y+ about 1 if you resolve the wall); 10 to 15 cells through the plate.
5. Run to a steady state (steady or pseudo-transient settings) and check that the heat flux into the plate equals the heat flux out of its back face to within 1%.

## What to compare

- The interface (wall) temperature along the plate against the script's `one_d_estimate()` with the same `h_g`, `k`, thickness and back-face conditions.
- The local `h` the CFD implies, `q / (T_gas - T_wall)`, against the flat-plate correlation from chapter 2, first with a uniform-temperature wall (non-conjugate CFD run) and then with the conjugate wall. The difference between those two runs is the conjugate effect.
- Then add a step: make the first 10 mm of the plate adiabatic. Watch `h` jump just downstream of the step. That is the "unheated starting length" effect, and it is the simplest demonstration of why `h` belongs to the problem, not to the flow.

## The classic validation target

Once the simple case works, the standard test for turbine CHT is the **NASA C3X and Mark II vanes**: Hylton, Mihelc, Turner, Nealy and York, *Analytical and experimental evaluation of the heat transfer distribution over the surfaces of turbine vanes*, NASA CR-168015 (1983). Internally cooled vanes with radial cooling holes, measured surface temperature and heat transfer at several Reynolds and Mach numbers. Many CHT codes report their accuracy against the C3X case, so you can compare your results with published ones.

## Be honest about cost

A 2D plate case runs on a laptop in minutes. A full 3D cooled blade with film holes, internal ribs and a realistic turbulence model needs millions of cells, a workstation or cluster, and days of set-up and running. Transition and turbulence modelling near film holes are still open research questions (see chapter 11), so even a well-converged answer can be 10–20% off in local heat transfer.
