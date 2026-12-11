"""Unit conversions used all over the engine world.

Every function takes a plain number (or a NumPy array) and returns SI.
The constants are exact by definition unless noted.
"""
import math

LBF_TO_N = 4.4482216152605      # one pound-force in newtons (exact)
LB_TO_KG = 0.45359237           # one pound mass in kilograms (exact)
FT_TO_M = 0.3048                # one foot in metres (exact)
KT_TO_MS = 1852 / 3600          # one knot in m/s (exact)


def lbf_to_N(x):
    """Pounds-force to newtons. 100,000 lbf is 444.8 kN."""
    return x * LBF_TO_N


def lbh_to_kgs(x):
    """Pounds per hour (fuel flow) to kilograms per second."""
    return x * LB_TO_KG / 3600.0


def rpm_to_rads(n):
    """Revolutions per minute to radians per second: one turn is 2*pi radians."""
    return n * 2.0 * math.pi / 60.0


def rads_to_rpm(w):
    """Radians per second to revolutions per minute."""
    return w * 60.0 / (2.0 * math.pi)


def ft_to_m(x):
    """Feet to metres. 35,000 ft is 10,668 m."""
    return x * FT_TO_M


def degC_to_K(t):
    """Degrees Celsius to kelvin."""
    return t + 273.15


def kt_to_ms(v):
    """Knots to metres per second."""
    return v * KT_TO_MS


# A tiny dimension checker. Dimensions are dicts of base-unit powers,
# e.g. speed is {"m": 1, "s": -1}.
DIMS = {
    "speed": {"m": 1, "s": -1},
    "force": {"kg": 1, "m": 1, "s": -2},
    "power": {"kg": 1, "m": 2, "s": -3},
    "mass_flow": {"kg": 1, "s": -1},
    "pressure": {"kg": 1, "m": -1, "s": -2},
    "energy_per_mass": {"m": 2, "s": -2},
}


def dims_of(*factors):
    """Multiply dimension dicts: dims_of({"m":1}, {"s":-1}) -> {"m":1,"s":-1}."""
    out = {}
    for f in factors:
        for k, v in f.items():
            out[k] = out.get(k, 0) + v
    return {k: v for k, v in out.items() if v != 0}


def check_units(value_dims, expected):
    """Return True if value_dims matches the expected dimension.

    expected may be a name from DIMS ("force") or a dict.
    Raises ValueError with a readable message when they differ.
    """
    want = DIMS[expected] if isinstance(expected, str) else expected
    got = {k: v for k, v in value_dims.items() if v != 0}
    if got != want:
        raise ValueError(f"units mismatch: got {got}, expected {want}")
    return True
