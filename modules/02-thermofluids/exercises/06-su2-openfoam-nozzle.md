# 06 · The same nozzle in SU2 and OpenFOAM

**Level:** Graduate to PhD · **Time:** about 2 hours, most of it waiting for runs · **Lessons:** [t12 CFD fundamentals](../index.html#t12), [t7 Turbulence](../index.html#t7), [t14 High-fidelity CFD](../index.html#t14)

**Versions.** Written for and run with **SU2 v8.3.0** ("Harrier", the Linux binaries from the SU2 GitHub releases page) and **OpenFOAM v1912** (the openfoam.com line, as packaged by Ubuntu 24.04: `apt install openfoam`). Parts B, C, D and E below were run end to end with those versions while this page was written, and every number quoted is from those runs. Config keys and dictionary entries drift between versions, and the openfoam.com and openfoam.org lines differ: if a key is refused, compare with the template or tutorial that ships with your version rather than guessing.

You wrote a nozzle solver in exercise 05. Now you meet the tools the industry uses: SU2 (Stanford's open-source suite, used for aircraft and turbomachinery design) and OpenFOAM (the most widely used open-source CFD toolbox). Same nozzle, same back pressure, two very different codes, and one quasi-1D answer to judge them by. Along the way you will see a famous numerical failure, learn why a stalled residual is information rather than noise, and put an error bar on a thrust.

Files for this exercise are in `cases/`:

```
cases/su2/make_mesh.py          writes the axisymmetric mesh (.su2) straight from the area law, no mesher needed
cases/su2/nozzle.cfg            the Euler case, explained line by line
cases/su2/nozzle_rans.cfg       the same case with viscosity and the SST turbulence model (part C)
cases/su2/compare.py            centreline Mach, exit mass flow and thrust, against the exact quasi-1D answer
cases/openfoam/make_blockmesh.py  writes a complete rhoCentralFoam case (blockMeshDict, boundary conditions, schemes)
cases/openfoam/compare_of.py    centreline Mach from the OpenFOAM fields, against the same exact answer
```

---

## Part A · Install, and a ten-minute smoke test for each

**SU2.** The simplest route is the pre-built binaries: download `SU2-v8.3.0-linux64.zip` (or the macOS or Windows file) from the releases page of `github.com/su2code/SU2`, unzip it (the Linux archive contains a second zip; unzip that too), and put its `bin/` folder on your `PATH`. The Linux binary is static: nothing else to install. Alternatives: `conda install -c conda-forge su2`, or build from source with `meson` for MPI and AVX support.

Smoke test (two minutes):

```bash
SU2_CFD --help                        # prints 'SU2 v8.3.0 "Harrier"' and the options
cd cases/su2 && python3 make_mesh.py --nx 50 --ny 10 --out smoke.su2
sed -e 's/nozzle.su2/smoke.su2/' -e 's/^ITER= .*/ITER= 50/' nozzle.cfg > smoke.cfg && SU2_CFD smoke.cfg
```

You should see a table of iterations with falling residuals and `Exit Success (SU2_CFD)`.

**OpenFOAM.** On Ubuntu or Debian: `sudo apt install openfoam` (this gives v1912, which we used). Newer versions come from openfoam.com (repository packages for Ubuntu, or the Docker image `opencfd/openfoam-default`) or openfoam.org (a different fork with different version numbers). With the Ubuntu package the tools are on the `PATH` already, but they need to find their `etc` folder:

```bash
export WM_PROJECT_DIR=/usr/share/openfoam FOAM_ETC=/usr/share/openfoam/etc
```

Smoke test (five minutes):

```bash
cd cases/openfoam && python3 make_blockmesh.py smoke --nx 50 --ny 10 --end 0.002
cd smoke && blockMesh && checkMesh | tail -2 && rhoCentralFoam | tail -3
```

`checkMesh` must end with `Mesh OK.` and the solver with `End`.

---

## Part B · The nozzle as a 2D axisymmetric Euler case in SU2

**The mesh.** `make_mesh.py` turns the area law of exercise 05, $A(x) = 1 + 2.2(x - 1.5)^2$, into a wall radius $r(x) = r_t\sqrt{A(x)}$ with a throat radius of 0.15 m on a 3 m nozzle, and writes a structured mesh of 200 cells along by 40 from the axis to the wall, directly in SU2's native format. Open the `.su2` file: it is just a list of quadrilaterals (`9 a b c d`), a list of points, and four lists of boundary lines tagged `inlet`, `outlet`, `wall` and `axis`. That is all a mesh is.

```bash
cd cases/su2
python3 make_mesh.py                # nozzle.su2: 8,000 cells
SU2_CFD nozzle.cfg                  # about 1,900 iterations, under a minute on one core
python3 compare.py                  # writes centreline.png
```

**The config, line by line.** Read `nozzle.cfg` with this beside it.

| Key | What it says | Why |
|---|---|---|
| `SOLVER= EULER` | inviscid equations | the same physics as your quasi-1D code, but in 2D |
| `AXISYMMETRIC= YES` | the mesh is a slice through a round nozzle; y is the radius | adds the geometric source terms your code had as the $p\,dA/dx$ term |
| `FLUID_MODEL= STANDARD_AIR` | perfect gas, γ 1.4 | as in exercise 05 |
| `MACH_NUMBER`, `FREESTREAM_*` | the initial guess | the boundaries decide the answer, not this |
| `MARKER_INLET= ( inlet, 300, 100000, 1, 0, 0 )` with `INLET_TYPE= TOTAL_CONDITIONS` | reservoir total temperature and pressure, flow along x | the two quantities a subsonic inlet may fix (exercise 05, task 3) |
| `MARKER_OUTLET= ( outlet, 67840 )` | static back pressure, 0.6784 of supply | the one quantity a subsonic outlet may fix |
| `MARKER_EULER= ( wall )`, `MARKER_SYM= ( axis )` | slip wall; symmetry on the centreline | |
| `CONV_NUM_METHOD_FLOW= ROE` | Roe's approximate Riemann solver | sharper than your Rusanov flux: less dissipation |
| `ENTROPY_FIX_COEFF= 0.2` | adds dissipation where Roe's flux has too little | **essential here**, see below |
| `MUSCL_FLOW= YES`, `SLOPE_LIMITER_FLOW= VENKATAKRISHNAN` | second order with a limiter | the van Albada idea of exercise 05 task 6, in 2D |
| `LIMITER_ITER= 1500` | freeze the limiter after 1,500 iterations | otherwise it flickers on and off near the shock and the residual stalls |
| `TIME_DISCRE_FLOW= EULER_IMPLICIT`, `CFL_NUMBER`, `CFL_ADAPT` | implicit local time stepping, CFL grown from 5 up to 200 | why this converges in 1,900 iterations where your explicit code needed 10,000 |
| `CONV_RESIDUAL_MINVAL= -10` | stop when log10 of the density residual reaches -10 | the same "fallen by $10^8$ or more" rule as yours |

**What we got** (SU2 v8.3.0, 200 x 40 cells): converged to a density residual of $10^{-10}$ in 1,902 iterations. Along the centreline: shock at $x = 2.107$ against 2.099 for the exact quasi-1D answer; peak Mach 2.01 against 2.06; mass flow through the exit 16.45 kg/s against 16.49 kg/s from the quasi-1D formula (0.24% low). Upstream of the shock the two curves lie on top of each other. Behind it the centreline Mach number is higher than the quasi-1D one (0.24 against 0.14 at the exit): in 2D the flow behind a curved shock is not uniform across the nozzle, and the centreline is its fastest streamline. Compare with your exercise-05 result on 400 cells: the 2D code, on half as many cells along the nozzle, gets the shock sharper, because it is second order.

**The famous failure: the carbuncle.** Set `ENTROPY_FIX_COEFF= 0.0` and run again. In our run the residual never got below about $10^{-2.5}$; the shock wandered between $x \approx 1.2$ and 2.8 from one snapshot to the next, and a ring of backward-flowing gas formed behind it. Nothing in the physics changed. Roe's flux, which is admirably sharp, has too little dissipation for a strong shock lying along the grid lines, and a bulge (the "carbuncle", first reported on blunt bodies in the 1980s) grows on the shock and never settles. The first-order version does it too. The cure is a little targeted dissipation (the entropy fix), or a flux that does not suffer from it. OpenFOAM's central Kurganov-Tadmor flux in part D does not, which is why it needed no such switch. **Lesson: a code can fail to converge for numerical reasons that look exactly like physics.** If a residual stalls, look at the flow before you believe it.

---

## Part C · Turn on viscosity and SST

Now the walls are real: no slip, a boundary layer, and a turbulence model (Menter's k-ω SST, the industry's default for internal flows). The mesh needs cells packed against the wall so that the first one sits at $y^+ \approx 1$ (lesson t7, widget "Where does the first mesh point go?").

```bash
python3 make_mesh.py --ny 80 --wall 2e-5 --out rans.su2     # first cell 2e-5 of the local radius: about 3 to 7 µm
SU2_CFD nozzle_rans.cfg
```

What changed in the config: `SOLVER= RANS`, `KIND_TURB_MODEL= SST`, `MARKER_HEATFLUX= ( wall, 0.0 )` (a no-slip adiabatic wall instead of a slip wall), a viscosity model, and a scalar scheme for the turbulence equations.

**The $y^+$ check.** With `VOLUME_OUTPUT` including `PRIMITIVE`, the ParaView file of a viscous run (`flow_rans.vtu`, not the restart CSV, which holds only the solved variables) carries `Y_Plus` and `Skin_Friction_Coefficient` at the wall nodes. `python3 yplus.py flow_rans.vtu` reads them with NumPy alone and prints them along the wall. If it is above about 1 anywhere you care about, the first cell is too tall for a wall-resolved SST run: halve `--wall` and rerun. If it is far below 1, you are paying for cells you do not need.

**What we got here** (SU2 8.3.0, 200 × 80 cells, first cell 2e-5 of the local radius, one core, about 8 minutes):

| | Euler (part B) | RANS SST | quasi-1D |
|---|---|---|---|
| shock position on the axis, x | 2.107 | **1.76** | 2.099 |
| peak centreline Mach | 2.01 | 1.38 | 2.06 |
| centreline exit Mach | 0.24 | **0.73** | 0.14 |
| exit mass flow, kg/s | 16.45 | 16.05 | 16.49 |
| wall $y^+$, max | n/a | 0.95 (at x = 1.47, just upstream of the shock) | n/a |
| wall shear reversed | n/a | from x = 1.74 to the exit | n/a |

The residual fell to $10^{-6.25}$ in the 5,000 iterations allowed and was still falling slowly (about 0.23 decades per 1,000 iterations); the axis Mach curve and the separation point had stopped moving, but treat this as an engineering answer, not a converged one. The $y^+$ check passes everywhere ($\le 0.95$). The big result is physical, not numerical: the shock moved upstream by a third of a metre and the layer separated at its foot and **never reattached**. The core flow behind the shock is a jet at Mach 0.73 that fills only part of the exit, with recirculating air between it and the wall. That is free shock separation, the regime every over-expanded rocket nozzle on the test stand lives in. The exit-plane thrust integral comes out about three times the inviscid value, but do not quote that: the exit plane now cuts through a separated region where $p \ne p_a$ and air flows back in, so the integral is not a clean thrust measure. A proper answer needs the mesh extended into a plume region downstream of the exit (a box several exit radii long and wide, at ambient pressure on its far boundaries), so that the thrust can be integrated where the flow has left the wall.

**What to look for.** (1) A boundary layer growing along the wall, thinnest at the throat, where the flow is accelerating hardest. (2) At the shock foot: the shock meets a layer whose inner part is subsonic, so the pressure rise leaks upstream through it and the shock foot spreads into a "lambda" of two oblique legs. With a strong enough shock the layer separates there (shock-induced separation), and the flow behind the shock forms a jet that no longer fills the nozzle: that is how real over-expanded nozzles behave, and why the quasi-1D answer behind the shock is only a guide.

---

## Part D · The same case in OpenFOAM with rhoCentralFoam

OpenFOAM does axisymmetric problems as a thin wedge, one cell thick, with `wedge` patches on its two faces. `make_blockmesh.py` writes a complete case: the `blockMeshDict` (one block, the wall following the area law as a `polyLine`, the axis edge collapsed), the gas (`thermophysicalProperties`: perfect gas, constant $c_p$, zero viscosity), the boundary conditions in `0/` (`totalPressure` and `totalTemperature` at the inlet, fixed back pressure at the outlet, `slip` walls), and the numerics (Kurganov-Tadmor central fluxes with van Leer limiting).

```bash
cd cases/openfoam
python3 make_blockmesh.py nozzle            # 100 x 20 cells, to t = 0.05 s
cd nozzle && blockMesh && checkMesh && rhoCentralFoam > log.rhoCentralFoam
python3 ../compare_of.py                   # centreline Mach from the last time written
```

`rhoCentralFoam` is a transient solver: it marches in real time, so "converged" means "stopped changing". The run above is about 0.05 s of flow, five flow-through times, and took about four minutes on one core. (`--nx 200 --ny 40` matches the SU2 mesh and takes about eight times longer.)

**What we got** (OpenFOAM v1912, 100 x 20 cells): at $t = 0.05$ s, shock at $x = 2.100$ (exact quasi-1D 2.099), peak Mach 1.98 (2.06), centreline exit Mach 0.26 (0.14, the same 2D effect SU2 shows). Run `compare_of.py --time 0.02`, `0.03`, `0.04` as well: the shock stood at 2.22, 2.01 and 2.07, still swinging as it settled. That is what a transient code's "convergence" looks like.

**Note on this OpenFOAM build.** The Ubuntu v1912 package stops with `IOstream "sha1"` errors as soon as any function object is listed in `controlDict`, so the case has none and `compare_of.py` reads the written fields directly. Newer versions do not have this problem: there you can add a `sets` function object to sample the centreline while the solver runs.

---

## Part E · Reading residuals honestly, and an error bar on thrust

**Residuals.** A residual is how much the discrete equations are *not* satisfied by the current solution. Three things it is not: it is not the error against nature (exercise 05 task 4 converged to $10^{-8}$ on a flow with no shock at all); it is not comparable between codes (each normalises differently); and a stalled residual is not automatically "good enough". In part B, the residual stalled twice for two different reasons: at $10^{-2.5}$ because of the carbuncle (a real defect, visible in the flow), and at $10^{-5}$ because the limiter kept switching (harmless to the answer, cured by freezing it). Learn to tell them apart: watch an integrated quantity you care about (mass flow, thrust) while the residual falls. If it has stopped changing in its fourth significant figure, the residual's stall is probably harmless; if it is still wandering, it is not.

**Three-mesh GCI on thrust.** `compare.py` integrates thrust over the exit plane: $F = \int (\rho u^2 + p - p_a)\,2\pi r\,dr$, with $p_a$ the back pressure. Run three meshes with refinement ratio 2 and apply exercise 05's formulae:

```bash
python3 make_mesh.py --nx 100 --ny 20 --out coarse.su2    # then point nozzle.cfg at each mesh in turn
python3 make_mesh.py --nx 200 --ny 40 --out medium.su2
python3 make_mesh.py --nx 400 --ny 80 --out fine.su2
```

**What we got here** (Euler, `nozzle.cfg`):

| mesh | cells | thrust, N | residual reached |
|---|---|---|---|
| coarse | 100 × 20 | 1013.9 | $10^{-10}$ |
| medium | 200 × 40 | 989.2 | $10^{-10}$ (1,902 iterations) |
| fine | 400 × 80 | 944 to 1072, oscillating (944 at the last iteration) | stalled between $10^{-3.3}$ and $10^{-4.7}$ for 8,000 iterations |

**The fine mesh did not converge, so we do not report a GCI.** This is the honest outcome, and it is the lesson of the first paragraph in action: the residual stalled and the thrust kept wandering by about ±6%, so the stall is *not* harmless. The likely cause is the same one as in part B: on a finer mesh the shock is thinner and the carbuncle comes back; the entropy fix of 0.2 that cured it at 200 × 40 is not enough at 400 × 80. What to try, in order: raise `ENTROPY_FIX_COEFF` to 0.3, switch the fine run to `CONV_NUM_METHOD_FLOW= SLAU2` with the limiter frozen, or restart the fine run from the medium solution interpolated onto it. Only when the fine thrust stops changing in its fourth significant figure does the three-mesh formula from exercise 05 mean anything. Coarse to medium alone changes thrust by 2.5%: an error bar of that size on the medium answer is the best this run supports.

---

## Part F · Reading list for the step to LES, and what would have to change

Everything above is steady (or run until steady) and either inviscid or RANS. To compute the turbulence itself, the way lesson t14 describes, almost everything changes:

1. **3D, always.** Turbulence is three-dimensional; an axisymmetric slice cannot hold an eddy. The wedge becomes a full 360° nozzle or at least a periodic sector wide enough for the largest eddies.
2. **Time-accurate.** No local time steps, no implicit pseudo-time at CFL 200: a physical time step small enough to follow the smallest resolved eddy (dual time stepping in SU2, `pimple`-type loops in OpenFOAM), and averages gathered over many flow-through times after the start-up has washed out.
3. **Mesh by the numbers in t14.** For a wall-resolved LES, near-wall cells about $\Delta x^+ \approx 50$, $\Delta y^+ \approx 1$, $\Delta z^+ \approx 15$ in wall units. For this 0.3 m throat at 1 bar that is hundreds of millions of cells, and a supercomputer. A wall-modelled LES (the cost line t14 shows growing only like $Re$) brings it within reach of a university cluster.
4. **Low-dissipation numerics.** The very dissipation that made part B converge (the entropy fix, the limiter) would damp the eddies you are trying to resolve. LES codes use nearly non-dissipative central schemes with a subgrid-scale model (Smagorinsky, WALE, Vreman) supplying the dissipation that the unresolved eddies would.
5. **Inflow turbulence.** Real engine flows arrive already turbulent; an LES needs synthetic turbulence or a precursor simulation at its inlet.

No laptop will do this, and nothing in this exercise pretends otherwise. Reading list:

- S. B. Pope, *Turbulent Flows* (Cambridge University Press, 2000), chapter 13 on LES.
- H. Choi and P. Moin, "Grid-point requirements for large eddy simulation: Chapman's estimates revisited", *Physics of Fluids* 24 (2012) 011702; and X. I. A. Yang and K. P. Griffin, "Grid-point and time-step requirements for direct numerical simulation and large-eddy simulation", *Physics of Fluids* 33 (2021) 015108, which corrects some of its estimates.
- J. Larsson, S. Kawai, J. Bodart and I. Bermejo-Moreno, "Large eddy simulation with modeled wall-stress: recent progress and future directions", *Mechanical Engineering Reviews* 3 (2016) 15-00418.
- P. G. Tucker, *Unsteady Computational Fluid Dynamics in Aeronautics* (Springer, 2014), for LES of turbomachinery.
- T. D. Economon et al., "SU2: an open-source suite for multiphysics simulation and design", *AIAA Journal* 54 (2016) 828-846.
- C. J. Greenshields and H. G. Weller, *Notes on Computational Fluid Dynamics: General Principles* (CFD Direct, 2022), the clearest short account of how OpenFOAM's finite-volume method works.
- J. J. Quirk, "A contribution to the great Riemann solver debate", *International Journal for Numerical Methods in Fluids* 18 (1994) 555-574, the classic account of the carbuncle you met in part B.
