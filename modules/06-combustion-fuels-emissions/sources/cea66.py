"""The 66 flame temperatures that the page's self-test compares its table with, from NASA's program CEA.

  python -m venv v && v/bin/pip install cea numpy && v/bin/python cea66.py > cea66.txt      (about a second)

Input: Jet-A(L), CEA's own entry (C12H23, liquid at 298.15 K); O2 + 3.76 N2 at T3; constant enthalpy and pressure.
NO and every other nitrogen oxide are left out, as in the page's table: they form far too slowly inside a flame.
Nothing here comes from the page's table or from Cantera. The page's table is read only at the end, to compare.
"""
import json, os
import cea
import numpy as np

COLS = [[300, 1], [500, 4], [750, 13], [900, 1], [900, 40]]          # T3 in K, pressure in bar; sixth column: the fifth without dissociation
PHI = {0.3: 6, 0.4: 6, 0.5: 6, 0.6: 6, 0.8: 6, 1.0: 6, 1.05: 5, 1.1: 5, 1.2: 5, 1.4: 5, 1.6: 5, 2.0: 5}   # phi: how many columns
NOX = ["NO", "NO2", "N2O", "HNO", "HNO2", "HNO3", "N", "NO3", "N2O3", "N2O4", "N2O5", "NH", "NH2", "NH3", "NH2OH", "HCN", "HNCO", "CN", "NCO"]
M_FUEL = 12 * 12.0107 + 23 * 1.00794
OX = [31.9988, 3.76 * 28.0134]


def flame(phi, T3, p, fuel="Jet-A(L)", T_fuel=298.15, nox=False, diss=True):
    if not diss and phi == 1:
        phi = 0.9999            # at exactly 1 no O2 is left and CEA finds no answer; this moves the value by about 0.2 K
    f = phi * M_FUEL / (17.75 * sum(OX))
    names = ["O2", "N2", fuel]
    w = np.array([x / sum(OX) / (1 + f) for x in OX] + [f / (1 + f)])
    r = cea.Mixture(names)
    if diss:
        pr = cea.Mixture(names, products_from_reactants=True, omit=["H2O(L)", "H2O(s)"] + ([] if nox else NOX))
    else:
        pr = cea.Mixture(["CO2", "H2O", "O2", "N2"] if phi <= 1 else ["CO2", "H2O", "CO", "H2", "N2"])
    s = cea.EqSolver(pr, reactants=r, trace=1e-15)
    o = cea.EqSolution(s)
    s.solve(o, cea.HP, r.calc_property(cea.ENTHALPY, w, np.array([T3, T3, T_fuel])) / cea.R, p, w)
    if not o.converged:
        raise SystemExit(f"CEA found no answer: phi {phi}, {T3} K, {p} bar")
    return float(o.T)


def page(E, phi, T3, p, diss):
    """the page's own reading of its table: straight lines in phi and T3, straight in the logarithm of the pressure"""
    A = np.array(E["T" if diss else "T_nodiss"])
    A = np.array([[np.interp(T3, E["T3"], A[:, j, k]) for k in range(A.shape[2])] for j in range(A.shape[1])])
    return float(np.interp(phi, E["phi"], [np.interp(np.log(p), np.log(E["P"]), A[:, k]) for k in range(A.shape[1])]))


if __name__ == "__main__":
    print("NASA CEA, Python package", getattr(cea, "__version__", "?"), "| columns T3 in K, bar:", COLS, "+ the last one without dissociation")
    worst = {}
    E = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "b-data.json")))["eq"]
    for phi, n in PHI.items():
        row = []
        for j in range(n):
            c, d = COLS[min(j, 4)], j != 5
            a = flame(phi, *c, diss=d)
            row.append(round(a))
            other = {"the page's table": page(E, phi, *c, d), "fuel as vapour, as hot as the air": flame(phi, *c, fuel="Jet-A(g)", T_fuel=c[0], diss=d)}
            if d:
                other["nitrogen oxides left in"] = flame(phi, *c, nox=True)
            for k, x in other.items():
                if abs(x - a) >= abs(worst.get(k, (0,))[0]):
                    worst[k] = (round(x - a, 1), phi, j)
        print(f"{phi}: {row},")
    print("\nThe old fault, for tools/test/reference.mjs: the fuel as vapour, as hot as the air")
    for phi, n in PHI.items():
        print(f"vapour {phi}: {[round(flame(phi, *COLS[min(j, 4)], fuel='Jet-A(g)', T_fuel=COLS[min(j, 4)][0], diss=j != 5)) for j in range(n)]}")
    print("\nlargest difference from the values above, K (at phi, column):")
    for k, v in worst.items():
        print(f"  {k}: {v[0]:+} ({v[1]}, {v[2]})")
