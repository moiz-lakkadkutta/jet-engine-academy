"""Exercise 4 (optional, Graduate, concept i9): Lighthill scaling from data.

The table below is "measured" overall sound power for a cold jet with a
0.5 m nozzle. It was generated from P = K rho0 U^8 D^2 / c0^5 with scatter,
plus what real jets do at high speed. Tasks:
  1. Fit log P = n log U + c to all points. What exponent n do you get?
  2. Fit only U <= 450 m/s. Now?
  3. Plot the residuals. Where and why does the U^8 law fail? (Ffowcs Williams
     1963: at high jet Mach the convection of the sources changes the scaling
     towards U^3, since the acoustic efficiency cannot keep growing as M^5.)
A short worked answer is printed when you run the file with --solution.
"""
import sys
import numpy as np

U = np.array([150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 800, 900], float)
P = np.array([0.757, 6.43, 42.9, 156, 636, 1.62e3, 4.61e3, 8.69e3, 1.91e4, 3.65e4, 5.26e4, 9.53e4, 1.86e5, 3.57e5])


def fit(u, p):
    n, c = np.polyfit(np.log10(u), np.log10(p), 1)
    return n, c


if __name__ == "__main__":
    if "--solution" in sys.argv:
        n_all, _ = fit(U, P)
        m = U <= 450
        n_low, c_low = fit(U[m], P[m])
        print(f"exponent, all points: {n_all:.2f}")
        print(f"exponent, U <= 450 m/s: {n_low:.2f}  (Lighthill: 8)")
        res = np.log10(P) - (n_low * np.log10(U) + c_low)
        for u, r in zip(U, res):
            print(f"  U {u:4.0f} m/s  residual {10 * r:+5.1f} dB")
        print("Above about 550 m/s the points fall further and further below the U^8 line:")
        print("source convection and efficiency limits bend the curve towards U^3.")
        assert 7.6 < n_low < 8.4 and n_all < n_low
    else:
        print("Fit the exponent yourself; run with --solution to compare.")
