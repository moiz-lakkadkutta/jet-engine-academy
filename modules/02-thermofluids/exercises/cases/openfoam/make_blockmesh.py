#!/usr/bin/env python3
"""Write an OpenFOAM case for the exercise-05 nozzle: a 5-degree axisymmetric wedge, solved with rhoCentralFoam.

Writes system/blockMeshDict (the mesh, from the area law), plus the minimal set of dictionaries the solver needs
(controlDict, fvSchemes, fvSolution, thermophysicalProperties, and the 0/ boundary conditions), so the folder is a
complete case:

    python3 make_blockmesh.py nozzle          # writes the case into ./nozzle (100 x 20 cells; --nx 200 --ny 40 to match SU2)
    cd nozzle && blockMesh && checkMesh && rhoCentralFoam > log.rhoCentralFoam
    python3 ../compare_of.py                  # centreline Mach against the exact quasi-1D answer

Written for and run with OpenFOAM v1912 (the ESI/openfoam.com line, Ubuntu package 'openfoam'). Dictionary keys
drift between versions and between the openfoam.com and openfoam.org lines; if a key is refused, check the
tutorial cases that ship with your version (for example tutorials/compressible/rhoCentralFoam/).

Standard library only.
"""
import argparse, math, os

HEADER = """FoamFile
{{
    version     2.0;
    format      ascii;
    class       {cls};
    object      {obj};
}}
"""


def area(x):
    return 1 + 2.2 * (x - 1.5) ** 2


def write(path, cls, obj, body):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f:
        f.write(HEADER.format(cls=cls, obj=obj))
        f.write(body)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('case', nargs='?', default='nozzle', help='folder to write the case into')
    ap.add_argument('--nx', type=int, default=100, help='cells along the nozzle (default 100: a laptop run of a few minutes)')
    ap.add_argument('--ny', type=int, default=20, help='cells from the axis to the wall')
    ap.add_argument('--rt', type=float, default=0.15, help='throat radius, m (same as the SU2 case)')
    ap.add_argument('--pb', type=float, default=67840.0, help='back pressure, Pa (0.6784 of the 100 kPa supply)')
    ap.add_argument('--end', type=float, default=0.05, help='end time, s (several flow-through times)')
    a = ap.parse_args()
    c, L, half = a.case, 3.0, math.radians(2.5)
    r = lambda x: a.rt * math.sqrt(area(x))
    cs, sn = math.cos(half), math.sin(half)

    # ---- mesh: one block; the axis edge is collapsed (vertices 0=4 and 1=5), the wall follows the area law ----
    pts = [(0, 0, 0), (L, 0, 0), (L, r(L) * cs, -r(L) * sn), (0, r(0) * cs, -r(0) * sn),
           (0, 0, 0), (L, 0, 0), (L, r(L) * cs, r(L) * sn), (0, r(0) * cs, r(0) * sn)]
    xs = [L * k / 60 for k in range(1, 60)]
    back = ' '.join('(%.9f %.9f %.9f)' % (x, r(x) * cs, -r(x) * sn) for x in xs)
    front = ' '.join('(%.9f %.9f %.9f)' % (x, r(x) * cs, r(x) * sn) for x in xs)
    write(f'{c}/system/blockMeshDict', 'dictionary', 'blockMeshDict', f"""
scale 1;

vertices
(
{chr(10).join('    (%.9f %.9f %.9f)' % p for p in pts)}
);

blocks
(
    hex (0 1 2 3 4 5 6 7) ({a.nx} {a.ny} 1) simpleGrading (1 1 1)
);

edges
(
    polyLine 3 2 ({back})
    polyLine 7 6 ({front})
);

boundary
(
    inlet  {{ type patch; faces ((0 4 7 3)); }}
    outlet {{ type patch; faces ((1 2 6 5)); }}
    wall   {{ type wall;  faces ((3 2 6 7)); }}
    front  {{ type wedge; faces ((4 5 6 7)); }}
    back   {{ type wedge; faces ((0 3 2 1)); }}
    axis   {{ type empty; faces ((0 1 5 4)); }}
);

mergePatchPairs ();
""")

    # ---- the gas: air as a perfect gas, inviscid (mu = 0), constant cp ----
    write(f'{c}/constant/thermophysicalProperties', 'dictionary', 'thermophysicalProperties', """
thermoType
{
    type            hePsiThermo;
    mixture         pureMixture;
    transport       const;
    thermo          hConst;
    equationOfState perfectGas;
    specie          specie;
    energy          sensibleInternalEnergy;
}

mixture
{
    specie         { molWeight 28.9644; }          // R = 8314.46 / 28.9644 = 287.06 J/kg K
    thermodynamics { Cp 1004.7; Hf 0; }            // gamma = Cp / (Cp - R) = 1.400
    transport      { mu 0; Pr 0.72; }              // inviscid, like the SU2 Euler case
}
""")
    write(f'{c}/constant/turbulenceProperties', 'dictionary', 'turbulenceProperties', '\nsimulationType laminar;\n')

    # ---- boundary and initial conditions ----
    write(f'{c}/0/p', 'volScalarField', 'p', f"""
dimensions      [1 -1 -2 0 0 0 0];
internalField   uniform 100000;
boundaryField
{{
    inlet  {{ type totalPressure; p0 uniform 100000; gamma 1.4; psi thermo:psi; value uniform 100000; }}
    outlet {{ type fixedValue; value uniform {a.pb}; }}   // subsonic outlet: the back pressure
    wall   {{ type zeroGradient; }}
    front  {{ type wedge; }}
    back   {{ type wedge; }}
    axis   {{ type empty; }}
}}
""")
    write(f'{c}/0/T', 'volScalarField', 'T', """
dimensions      [0 0 0 1 0 0 0];
internalField   uniform 300;
boundaryField
{
    inlet  { type totalTemperature; T0 uniform 300; gamma 1.4; value uniform 300; }
    outlet { type zeroGradient; }
    wall   { type zeroGradient; }
    front  { type wedge; }
    back   { type wedge; }
    axis   { type empty; }
}
""")
    write(f'{c}/0/U', 'volVectorField', 'U', """
dimensions      [0 1 -1 0 0 0 0];
internalField   uniform (0 0 0);
boundaryField
{
    inlet  { type pressureInletOutletVelocity; value uniform (0 0 0); }
    outlet { type zeroGradient; }
    wall   { type slip; }
    front  { type wedge; }
    back   { type wedge; }
    axis   { type empty; }
}
""")

    # ---- numerics: Kurganov-Tadmor central fluxes, van Leer limited reconstruction ----
    write(f'{c}/system/fvSchemes', 'dictionary', 'fvSchemes', """
fluxScheme      Kurganov;
ddtSchemes          { default Euler; }
gradSchemes         { default Gauss linear; }
divSchemes          { default none; div(tauMC) Gauss linear; }
laplacianSchemes    { default Gauss linear corrected; }
interpolationSchemes
{
    default         linear;
    reconstruct(rho) vanLeer;
    reconstruct(U)  vanLeerV;
    reconstruct(T)  vanLeer;
}
snGradSchemes       { default corrected; }
""")
    write(f'{c}/system/fvSolution', 'dictionary', 'fvSolution', """
solvers
{
    "(rho|rhoU|rhoE)" { solver diagonal; }
    U { solver smoothSolver; smoother GaussSeidel; nSweeps 2; tolerance 1e-09; relTol 0.01; }
    e { $U; tolerance 1e-10; relTol 0; }
}
""")
    write(f'{c}/system/controlDict', 'dictionary', 'controlDict', f"""
application     rhoCentralFoam;
startFrom       startTime;
startTime       0;
stopAt          endTime;
endTime         {a.end};
deltaT          1e-7;
writeControl    adjustableRunTime;
writeInterval   {a.end / 5};
purgeWrite      0;
writeFormat     ascii;
writePrecision  8;
timeFormat      general;
timePrecision   6;
runTimeModifiable true;
adjustTimeStep  yes;
maxCo           0.4;
maxDeltaT       1;

// No function objects: the Ubuntu build of v1912 stops with an IOstream "sha1" error when any are listed.
// compare_of.py reads the written fields directly instead.
""")
    print(f'wrote case {c}/ ({a.nx} x {a.ny} cells, 5-degree wedge, back pressure {a.pb:.0f} Pa, end time {a.end} s)')


if __name__ == '__main__':
    main()
