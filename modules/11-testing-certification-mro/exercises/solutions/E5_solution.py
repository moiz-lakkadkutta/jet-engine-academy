"""
E5 worked solution: test cell corrections, correlation and uncertainty (concept o1).

Run:  python solutions/E5_solution.py     (prints everything; read the story in E5_solution.md)
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from coach import banner, check  # noqa: E402
import E5_test_cell_uncertainty as task  # noqa: E402  (for the data tables, so task and solution share them)

RAW, CORRELATION, REF_THRUST = task.RAW_POINTS, task.CORRELATION_RUN, task.REFERENCE_THRUST_KN


def theta_delta(T_C, P_kPa):
    return (T_C + 273.15) / 288.15, P_kPa / 101.325


def o1_model(T=30.0, P=98.0, A=64.0, mu=1.0):
    """The page's MODELS.o1: why the cell reads low."""
    th, de = theta_delta(T, P)
    W = 350 * de / math.sqrt(th)
    rho = P * 1000 / (287.05 * (T + 273.15))
    V = W * (1 + mu) / (rho * A)
    Dmom = W * V / 1000
    Dpres = 0.5 * rho * V ** 2 * 6 / 1000
    Fraw = 120 * de - Dmom - Dpres
    return {"theta": th, "delta": de, "W": W, "rho": rho, "Vcell": V, "Dmom": Dmom, "Dpres": Dpres, "Fraw": Fraw,
            "Fstd": Fraw / de, "cellFactor": 120 * de / Fraw}


def main():
    banner("0. Warm-up: the page's hidden wind (T 30 C, P 98 kPa, cell 64 m2, cell bypass ratio 1.0)")
    o = o1_model()
    for k, ref, tol in [("theta", 1.0521, 1e-4), ("delta", 0.9672, 1e-4), ("W", 330.03, 0.01), ("Vcell", 9.158, 0.001),
                        ("Dmom", 3.022, 0.001), ("Dpres", 0.283, 0.001), ("Fraw", 112.76, 0.01), ("Fstd", 116.58, 0.01),
                        ("cellFactor", 1.0293, 1e-4)]:
        check(k, round(o[k], 4), ref, tol)
    for A, mu, ref in [(100, 1.5, 1.0229), (40, 0.5, 1.0360)]:
        check(f"cell factor, A {A} m2, mu {mu}", round(o1_model(15, 101.325, A, mu)["cellFactor"], 4), ref, 1e-4)

    banner("1. Correlation: the cell factor from four runs of the reference engine")
    factors = []
    for T, P, F in CORRELATION:
        th, de = theta_delta(T, P)
        factors.append(REF_THRUST / (F / de))
        print(f"  {T:5.1f} C {P:6.2f} kPa  load cell {F:6.2f} kN -> corrected {F / de:6.2f} kN -> factor {factors[-1]:.4f}")
    cf = float(np.mean(factors))
    se = float(np.std(factors, ddof=1) / math.sqrt(len(factors)))
    check("cell factor (mean of four)", round(cf, 3), 1.029, 0.0005)
    print(f"  scatter between runs {np.std(factors, ddof=1) * 100:.2f}%, standard error of the mean {se * 100:.2f}% "
          f"(a systematic term for every engine tested afterwards)")

    banner("2. Six raw test points corrected to a standard day, then multiplied by the cell factor")
    print(f"  {'pt':>2} {'T C':>5} {'P kPa':>6} {'theta':>6} {'delta':>6} | {'F raw':>6} {'WF raw':>6} {'N1 raw':>6} |"
          f" {'F corr kN':>9} {'WF corr kg/s':>12} {'N1 corr rpm':>11} {'SFC g/(kN s)':>12}")
    table = []
    for i, (T, P, F, WF, N1) in enumerate(RAW, 1):
        th, de = theta_delta(T, P)
        Fc = F / de * cf
        WFc = WF / (de * math.sqrt(th))
        N1c = N1 / math.sqrt(th)
        sfc = WFc / Fc * 1000
        table.append((Fc, WFc, N1c, sfc))
        print(f"  {i:2d} {T:5.1f} {P:6.2f} {th:6.4f} {de:6.4f} | {F:6.2f} {WF:6.3f} {N1:6.0f} |"
              f" {Fc:9.2f} {WFc:12.4f} {N1c:11.0f} {sfc:12.3f}")
    print("  Notice: after correction the six points fall on one smooth line against corrected N1, though they")
    print("  were run on days from -2 C to 31 C. That's the similarity argument doing its job.")

    banner("3. Uncertainty of one SFC result: root-sum-square against a 10,000-draw Monte Carlo")
    uF, uW = 0.5, 0.5
    rss = math.hypot(uF, uW)
    g = np.random.default_rng(1)
    eF, eW = g.normal(0, uF / 100, 10000), g.normal(0, uW / 100, 10000)
    sfc_mc = (1 + eW) / (1 + eF)
    mc = sfc_mc.std(ddof=1) * 100
    check("u(SFC) by root-sum-square", round(rss, 3), 0.707, 0.001, " %")
    print(f"  u(SFC) by Monte Carlo:      {mc:.3f} %   (difference {abs(mc - rss):.3f} percentage points)")
    print(f"  Monte Carlo 95% interval half-width: {(np.percentile(sfc_mc, 97.5) - np.percentile(sfc_mc, 2.5)) / 2 * 100:.2f} %"
          f"  (2 x RSS = {2 * rss:.2f} %)")

    banner("4. Can we see a 0.8% SFC improvement?  (0.5% on thrust, 0.5% on fuel flow, 0.3% systematic)")
    claim, usys = 0.8, 0.30
    n_abs = n_b2b = None
    print(f"  {'n':>3} {'u_rand':>7} {'absolute: 2u_SFC':>17} {'back-to-back: 2u_diff':>22}")
    for n in range(1, 13):
        u_rand = rss / math.sqrt(n)
        two_u_abs = 2 * math.hypot(u_rand, usys)
        two_u_diff = 2 * math.sqrt(2) * u_rand
        flag_a = "sees it" if claim > two_u_abs else ""
        flag_b = "sees it" if claim > two_u_diff else ""
        if n_abs is None and flag_a:
            n_abs = n
        if n_b2b is None and flag_b:
            n_b2b = n
        print(f"  {n:3d} {u_rand:7.3f} {two_u_abs:9.3f} {flag_a:>7s} {two_u_diff:14.3f} {flag_b:>7s}")
    check("repeats needed, back-to-back", n_b2b, 7, 0)
    check("repeats needed, absolute", n_abs, 8, 0)
    print("  And the absolute answer leans on usys = 0.3%, a number you can't check from inside one cell: if it is")
    print(f"  really 0.4%, no number of repeats is enough (floor 2 x 0.4 = 0.8%).")
    # Page reference values for the bench toy
    for (a, b, n), ref in [((0.5, 0.5, 1), (0.707, 0.768, 2.00)), ((0.5, 0.5, 4), (0.354, 0.464, 1.00)),
                           ((0.3, 0.4, 6), (0.204, 0.363, 0.58))]:
        ur = math.hypot(a, b) / math.sqrt(n)
        print(f"  page check ({a}, {b}, n {n}): u_rand {ur:.3f}, u_SFC {math.hypot(ur, usys):.3f}, "
              f"back-to-back threshold {2 * math.sqrt(2) * ur:.2f}   (page: {ref})")


if __name__ == "__main__":
    main()
