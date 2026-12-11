# Thermofluids: thermodynamics, fluids & gas dynamics

Status: not started. A module thread will build `index.html` here.

## Scope

First and second laws, entropy, ideal-gas properties, control-volume conservation, boundary layers and turbulence, then compressible flow: isentropic relations, choking, normal and oblique shocks, Fanno and Rayleigh flow, and finally CFD from finite volumes to LES and DNS. This is the physics language that cycles, turbomachinery, inlets and combustors are written in. 3D: draggable T-s diagrams, shock trains, a growing boundary layer. Practical: SU2 or OpenFOAM nozzle and airfoil cases.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| t4 | Fluid statics & Bernoulli | Beginner | f5 |  |
| t1 | First law & thermodynamic properties | Intermediate | f2 |  |
| t2 | Second law & entropy | Intermediate | t1 |  |
| t3 | Ideal gas & gas properties | Intermediate | t1 | yes |
| t5 | Control-volume conservation laws | Intermediate | t1, t4, f3 |  |
| t11 | Airfoil & cascade aerodynamics | Intermediate | t4 |  |
| t6 | Viscous flow & boundary layers | Advanced | t5, f4 |  |
| t8 | Compressible flow & isentropic relations | Advanced | t3, t5 | yes |
| t9 | Shocks & expansion waves | Advanced | t8 | yes |
| t10 | Fanno & Rayleigh flow | Advanced | t8 |  |
| t12 | CFD fundamentals | Advanced | t5, f8, f9 | yes |
| t7 | Turbulence & its modelling | Graduate | t6, f12 |  |
| t13 | Exergy & loss accounting | Graduate | t2 |  |
| t14 | High-fidelity CFD: LES & DNS | PhD / research | t7, t12 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
