"""Compressible flow helpers (isentropic, perfect gas)."""
import math

from .atmosphere import R_AIR, GAMMA
from .numerics import newton


def speed_of_sound(T, g=GAMMA, R=R_AIR):
    """a = sqrt(gamma R T). At 288.15 K this is 340.3 m/s."""
    return math.sqrt(g * R * T)


def area_ratio(M, g=GAMMA):
    """A/A* for Mach M: the nozzle area needed relative to the throat."""
    k = (g + 1) / (2 * (g - 1))
    return (1.0 / M) * ((1 + (g - 1) / 2 * M * M) / ((g + 1) / 2)) ** k


def d_area_ratio(M, g=GAMMA):
    """Derivative of area_ratio with respect to M (exact)."""
    return area_ratio(M, g) * (M * M - 1) / (M * (1 + (g - 1) / 2 * M * M))


def mach_from_area_ratio(target, branch="subsonic", g=GAMMA, tol=1e-12):
    """Solve area_ratio(M) = target by Newton-Raphson.

    Every area ratio above 1 has two answers: pick branch="subsonic"
    (start at M = 0.5) or branch="supersonic" (start at M = 2.0).
    >>> round(mach_from_area_ratio(2.0), 7), round(mach_from_area_ratio(2.0, "supersonic"), 7)
    (0.3059038, 2.1971981)
    """
    if target < 1:
        raise ValueError("A/A* is never below 1")
    x0 = 0.5 if branch == "subsonic" else 2.0
    M, _ = newton(lambda m: area_ratio(m, g) - target, lambda m: d_area_ratio(m, g), x0, tol=tol)
    return M
