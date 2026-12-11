"""ex03 - S-N curves, Goodman and Miner (concept s3, level 3, about 45 min)

Goal: turn a stress cycle into a life, with and without a mean stress, and add up a mixed flight.

Background (five lines):
  1. Basquin: fully reversed amplitude sigma_ar = A N^b; for Ti-6Al-4V A = 1,497 MPa, b = -0.068.
  2. Endurance limit 500 MPa (1e7 cycles); UTS 950 MPa; yield 880 MPa.
  3. Goodman: a mean stress sm eats into the allowable, sa_allow = Se (1 - sm / UTS);
     equivalently sigma_ar = sa / (1 - sm / UTS).
  4. Palmgren-Miner: D = sum n_i / N_i per flight; failure when D reaches about 1.
  5. HCF counts fast: a blade vibrating at 1,200 Hz does 4.3 million cycles an hour.

Tasks:
  1. allowable alternating stress at 400 MPa mean;
  2. life of 350 MPa alternating on 400 MPa mean, in cycles and in minutes at 1,200 Hz;
  3. Miner sum for the flight: 760 MPa x 1, 450 MPa x 1, 300 MPa x 30 (sigma_ar); which cycle dominates?
  4. plot the Goodman diagram and the S-N curve.

Self-check: 289 MPa allowable; about 6.1e5 cycles = 8.5 min at 1,200 Hz (within 2%); about 21,000 flights,
the take-off cycle doing more than 99% of the damage.
Solution: solutions/ex03_goodman_miner_solution.py
"""
SE, UTS, YS, A, B = 500.0, 950.0, 880.0, 1497.0, -0.068


def goodman_allowable(sm):
    raise NotImplementedError("TODO: Goodman line")


def equivalent_reversed(sa, sm):
    raise NotImplementedError("TODO: Goodman equivalent fully reversed amplitude")


def cycles_to_failure(sar):
    raise NotImplementedError("TODO: invert Basquin")


def miner(rows):
    """rows: list of (sigma_ar MPa, cycles per flight) -> (damage per flight, shares)."""
    raise NotImplementedError("TODO: Miner sum")


if __name__ == "__main__":
    print(goodman_allowable(400.0))
    N = cycles_to_failure(equivalent_reversed(350.0, 400.0))
    print(f"{N:.2e} cycles, {N / 1200 / 60:.1f} min")
    print(miner([(760.0, 1), (450.0, 1), (300.0, 30)]))
    # TODO: plots saved to ../out/
