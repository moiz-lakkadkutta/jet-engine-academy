"""ex05 - The Jeffcott rotor (concept s6, level 4, about 60 min)

Goal: see why a rotor whirls hardest at its critical speed, why the phase flips, and why
accelerating quickly through the critical helps.

Background (five lines):
  1. A disc with mass-centre offset e on a massless shaft of stiffness k, damping ratio zeta.
  2. Steady whirl: A/e = r^2 / sqrt((1 - r^2)^2 + (2 zeta r)^2), r = Omega / omega_n.
  3. Phase of the whirl behind the heavy spot: atan2(2 zeta r, 1 - r^2); 90 degrees at r = 1.
  4. Above the critical the disc spins about its mass centre (A/e -> 1, phase -> 180).
  5. Run-up in time tau = omega_n t with r = alpha tau:
     x'' + 2 zeta x' + x = r^2 cos(theta) + alpha sin(theta), y'' ... = r^2 sin(theta) - alpha cos(theta), theta' = r.

Tasks:
  1. plot amplitude and phase for zeta = 0.02, 0.05, 0.1, 0.3;
  2. check A/e = 1/(2 zeta) and 90 degrees at r = 1; find the true peak (r = 1/sqrt(1 - 2 zeta^2));
  3. integrate the run-up with your own RK4 for alpha = 0.01 (0 -> 2.2, dt 0.02) and alpha = 0.0005.

Self-check: zeta 0.05: A/e = 10.0 at r = 1, peak 10.013 at r = 1.0025; alpha 0.01 peak about 7.8 near r = 1.17;
alpha 0.0005 peak about 10.0.
Solution: solutions/ex05_jeffcott_solution.py
"""
import numpy as np


def amplitude(r, z):
    raise NotImplementedError("TODO")


def phase_deg(r, z):
    raise NotImplementedError("TODO")


def run_up(alpha, z, r0=0.0, r1=2.2, dt=0.02):
    """Return (r history, amplitude history, peak, r at peak)."""
    raise NotImplementedError("TODO: RK4 on the state [x, x', y, y', theta, r]")


if __name__ == "__main__":
    print(amplitude(1.0, 0.05), phase_deg(1.0, 0.05))
    print(run_up(0.01, 0.05)[2:])
    # TODO: plots saved to ../out/
