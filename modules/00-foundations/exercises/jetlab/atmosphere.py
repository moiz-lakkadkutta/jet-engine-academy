"""The International Standard Atmosphere (ISA), 0 to 20 km.

isa(h) returns temperature (K), pressure (Pa), density (kg/m^3) and the
speed of sound (m/s) at geopotential altitude h in metres.
"""
import numpy as np

R_AIR = 287.05      # J/(kg K), specific gas constant of dry air
GAMMA = 1.4         # ratio of specific heats of air
G0 = 9.80665        # m/s^2
T0, P0 = 288.15, 101325.0
LAPSE = 0.0065      # K/m in the troposphere
H_TROP = 11000.0    # m
T_TROP = T0 - LAPSE * H_TROP          # 216.65 K
P_TROP = P0 * (T_TROP / T0) ** (G0 / (R_AIR * LAPSE))   # about 22,632 Pa


def isa(h):
    """Temperature, pressure, density and speed of sound at altitude h (m).

    Works for a number or a NumPy array, 0 <= h <= 20,000 m.
    >>> T, p, rho, a = isa(10668)   # 35,000 ft
    >>> round(T, 2), round(p), round(rho, 4)
    (218.81, 23842, 0.3796)
    """
    h = np.asarray(h, dtype=float)
    if np.any(h < 0) or np.any(h > 20000):
        raise ValueError("isa() covers 0 to 20,000 m")
    T = np.where(h <= H_TROP, T0 - LAPSE * h, T_TROP)
    p_trop = P0 * (T / T0) ** (G0 / (R_AIR * LAPSE))
    p_strat = P_TROP * np.exp(-G0 * (h - H_TROP) / (R_AIR * T_TROP))
    p = np.where(h <= H_TROP, p_trop, p_strat)
    rho = p / (R_AIR * T)
    a = np.sqrt(GAMMA * R_AIR * T)
    if h.ndim == 0:
        return float(T), float(p), float(rho), float(a)
    return T, p, rho, a


def theta(h):
    """Temperature ratio T/T0, used for corrected speed N/sqrt(theta)."""
    return isa(h)[0] / T0


def delta(h):
    """Pressure ratio p/p0, used for corrected flow."""
    return isa(h)[1] / P0
