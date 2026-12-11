"""ex07 - Creep life with Larson-Miller (concept s4, level 4, about 40 min)

Goal: see how hard a few degrees bite, and which part of a flight uses up a turbine blade.

Background (five lines):
  1. Larson-Miller parameter P = T_K (C + log10 t_r), C = 20: one number links temperature and life.
  2. The page's fit for a nickel blade alloy: P(sigma) = 1000 (46.6 - 7.7 log10 sigma_MPa).
  3. So t_r = 10^(P / T_K - C) hours.
  4. Robinson's rule: damage per flight D = sum h_i / t_r,i over the flight's phases.
  5. Engines derate take-off thrust because a few tens of degrees at take-off buy a lot of life.

Tasks:
  1. rupture life at 200 MPa for 950, 965, 1,050 and 900 C; the "+15 C halves the life" rule;
  2. damage per flight for 2 min at 1,050 C, 20 min at 980 C, 2 h at 900 C (all 200 MPa) and each share;
  3. derate study: lower the take-off temperature by 10, 20, 30 C;
  4. plot life against temperature for three stresses.

Self-check (1%): 4,100 h at 950 C; 2,120 h at 965 C; damage 8.4e-4 per flight with shares 59 / 35 / 6%.
Solution: solutions/ex07_larson_miller_solution.py
"""
C = 20.0


def lm_parameter(s_mpa):
    raise NotImplementedError("TODO")


def life_hours(T_c, s_mpa):
    raise NotImplementedError("TODO")


def flight_damage(rows):
    """rows: list of (hours, T in C, stress MPa) -> (damage per flight, shares)."""
    raise NotImplementedError("TODO")


if __name__ == "__main__":
    print(life_hours(950, 200), life_hours(965, 200))
    print(flight_damage([(2 / 60, 1050.0, 200.0), (20 / 60, 980.0, 200.0), (2.0, 900.0, 200.0)]))
    # TODO: derate study and plot saved to ../out/
