"""ex10 - Mistuning and a friction damper (concept s13, level 5, about 2 h)

Goal: show that tiny blade-to-blade differences make one blade vibrate much harder than in a perfect
wheel, and that a friction damper has a best normal load.

Background (five lines):
  1. 24 unit blades (stiffness 1 + s p_j) coupled to neighbours by k_c, damping 2 zeta, forced by engine order E:
     F_j = exp(-i 2 pi E j / N).
  2. Row j of the dynamic stiffness: (1 + s p_j + 2 k_c - w^2 + i 2 zeta w) X_j - k_c (X_{j+1} + X_{j-1}) = F_j.
  3. Tuned peak 1 / (2 zeta w_E) at w_E = sqrt(1 + 2 k_c (1 - cos(2 pi E / N))). AF = worst mistuned peak / tuned.
  4. Whitehead's upper bound: AF <= (1 + sqrt(N)) / 2.
  5. Friction damper: harmonic balance of a stick-slip contact (k_d 0.3, mu 0.5, normal load N) on a unit
     oscillator with c = 0.004: equivalent stiffness and damping depend on amplitude.

Tasks:
  1. build the 24-blade chain and check the tuned response at k_c 0.02, zeta 0.002, E 3;
  2. AF against mistuning strength 0-8% for the page's pattern PAT (k_c 0.01, zeta 0.003, E 3);
  3. the same for 40 random wheels (normalised patterns); compare with Whitehead;
  4. optional: friction damper peak amplitude for N = 0, 2, 5, 20, 200.

Self-check: tuned peak 248.5; AF for PAT about 1.33 / 1.45 / 1.45 / 1.40 at 0.5 / 1 / 2 / 5%; Whitehead 2.95;
damper peaks 250 / 13 / 12 / 36 / 218.
Solution: solutions/ex10_mistuning_solution.py
"""
import numpy as np

N = 24
PAT = np.array([0.496, 0.872, 0.149, -0.630, -0.080, -0.758, 0.571, 2.188, -0.127, -0.289, 1.114, 0.946,
                0.628, -0.681, 0.458, 1.373, -1.203, -0.083, -1.907, -1.134, -1.832, 0.198, -1.106, 0.837])


def response(w, kc, zeta, E, s, pattern):
    """|X_j| for each frequency in the array w -> shape (len(w), N)."""
    raise NotImplementedError("TODO: build the complex matrix and solve (np.linalg.solve broadcasts)")


def amplification(kc, zeta, E, s, pattern, nf=400):
    raise NotImplementedError("TODO: sweep w around the blade frequency, worst blade peak / tuned peak")


def damper_amplitude(w, Nn):
    raise NotImplementedError("TODO (optional): harmonic balance, bisection on the amplitude")


if __name__ == "__main__":
    print(amplification(0.01, 0.003, 3, 0.01, PAT))
    # TODO: tuned check, AF curve, random wheels, Whitehead, damper, plot saved to ../out/
