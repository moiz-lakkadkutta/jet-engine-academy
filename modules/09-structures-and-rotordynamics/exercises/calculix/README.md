# CalculiX: a spinning disc, for real (concept s1 and s2, level 3)

You have done the flat disc by hand (ex01) and a 1D bar by finite elements (ex02). Now you can let a
real FE solver do the 2D axisymmetric disc. Then you change the shape and watch the bore stress fall.

You need **CalculiX** (`ccx`, version 2.17 or later; free, on Linux, macOS via Homebrew, and Windows)
and Python with numpy for the mesh script. `cgx` (the CalculiX pre/post-processor) is optional for
viewing the results; ParaView with a `.frd` to `.vtu` converter (for example `ccx2paraview`) also works.

## Files

| File | What it is |
|---|---|
| `make_mesh.py` | writes `mesh.inp`: nodes, CAX8R elements on an `nr x nz` grid, node sets `BORE`, `RIM`, `ZMID`, element set `RIMEL` |
| `disc.inp` | the analysis deck; it includes `mesh.inp` |

## The deck, one line per card

| Card | What it does |
|---|---|
| `*HEADING` | a title that ends up in the results file |
| `*INCLUDE, INPUT=mesh.inp` | pulls in the nodes, elements and sets that `make_mesh.py` wrote |
| `*MATERIAL`, `*ELASTIC`, `*DENSITY` | IN718: E = 200 GPa, Poisson 0.30, 8,190 kg/m^3 |
| `*SOLID SECTION` | gives the elements in `DISC` that material (for axisymmetric elements no thickness is needed) |
| `*BOUNDARY ZMID, 2, 2, 0.` | holds the mid-plane in the axial direction (DOF 2 = y) so the disc cannot fly off along the axis; it can still grow radially |
| `*STEP`, `*STATIC` | one linear static load step |
| `*DLOAD DISC, CENTRIF, ...` | centrifugal body load: omega^2 = 2,467,401 rad^2/s^2 (15,000 rpm), axis through (0, 0, 0) along y |
| `*NODE FILE U`, `*EL FILE S` | displacements and stresses written to `disc.frd` for viewing |
| `*NODE PRINT`, `*EL PRINT` | the same as plain text in `disc.dat`, handy for scripts |
| `*END STEP` | end of the load step |

Axisymmetric models in CalculiX must lie in the **x-y plane with y as the axis of symmetry**; x is the
radius. Stress components then mean: S11 = radial, S22 = axial, **S33 = hoop** (the "ZZ" column in cgx).
Check the `CENTRIF` card syntax against the manual of the `ccx` version you installed; it has been
stable for years, but it is the first thing to check if the run complains.

## Run it

```bash
cd exercises/calculix
python make_mesh.py 8 2        # 8 elements across the radius, 2 through the thickness
ccx disc                       # reads disc.inp, writes disc.frd and disc.dat
cgx disc.frd                   # optional: look at S33 (hoop) and U1 (radial growth)
```

Refine with `4 1`, `8 2`, `16 4`, `32 8` and rerun `ccx disc` each time.

## Tasks

1. **Convergence.** For the four meshes, read the bore hoop stress (S33 at the integration points of the
   innermost elements, or extrapolated to the bore nodes in cgx) and plot it against element size.
2. **Compare with the closed form.** ex01 gives 1,055 MPa at the bore, 281 MPa at the rim and 546 MPa
   average hoop. Your finest mesh should be within 3% at the bore and within 1% for the average.
3. **Blade pull.** Uncomment the `RIMEL, P2, -80.E6` line (a negative pressure on face 2, the rim face,
   is a tension of 80 MPa pulling outwards). Compare with the Lame superposition in ex01:
   add `sigma_rim * b^2 / (b^2 - a^2) * (1 + a^2 / r^2)` to the hoop stress.
4. **Cotton reel.** Change `make_mesh.py` so the thickness varies with radius: a thick hub (bore to
   0.10 m, 0.08 m thick), a thin web (0.012 m), a rim (0.20 to 0.25 m, 0.04 m thick). Keep the same
   bore and rim radii. Watch the bore stress fall and the average hoop stay similar.
5. **Stretch: burst.** Add `*PLASTIC` with a bilinear curve (1,100 MPa yield, 1,375 MPa at 20% strain),
   switch on `NLGEOM`, and ramp the speed in increments until the solution stops converging. Compare
   with the average-hoop estimate of 23,800 rpm.
6. **Stretch: a 3D sector.** A 15 degree sector with a bolt hole in the web, using
   `*CYCLIC SYMMETRY MODEL` and `*TIE` between the two cut faces. Expect the bolt hole to raise the
   local hoop stress two to three times (its stress concentration factor).

## Fill in

| Mesh (nr x nz) | Elements | Bore hoop (MPa) | Error vs 1,055 | Rim hoop (MPa) | Average hoop (MPa) |
|---|---|---|---|---|---|
| 4 x 1 | 4 | | | | |
| 8 x 2 | 16 | | | | |
| 16 x 4 | 64 | | | | |
| 32 x 8 | 256 | | | | |
| cotton reel | | | | | |

The mesh script and deck were checked for structure here (node numbering, sets, element connectivity),
but `ccx` itself was not available in the build environment, so the first run is yours.
