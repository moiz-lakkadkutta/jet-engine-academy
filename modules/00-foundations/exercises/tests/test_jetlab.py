"""pytest: jetlab must reproduce the golden numbers the web page uses.

Run from the exercises folder:  python -m pytest -q
"""
import math
import pathlib
import sys

import numpy as np
import pytest

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

from jetlab import atmosphere, gasdyn, numerics, units  # noqa: E402
from jetlab.checks import ANSWERS, check  # noqa: E402


def test_tip_speed():
    assert units.rpm_to_rads(2600) * 1.41 == pytest.approx(383.90, abs=0.01)


def test_unit_conversions():
    assert units.lbf_to_N(100_000) / 1e3 == pytest.approx(444.82, abs=0.01)
    assert units.lbh_to_kgs(9000) == pytest.approx(1.134, abs=1e-3)
    assert units.ft_to_m(35_000) == pytest.approx(10_668)
    assert units.rads_to_rpm(units.rpm_to_rads(1234.5)) == pytest.approx(1234.5)


def test_check_units():
    speed = units.dims_of({"m": 1}, {"s": -1})
    assert units.check_units(speed, "speed")
    with pytest.raises(ValueError):
        units.check_units(speed, "force")


def test_isa_cruise():
    T, p, rho, a = atmosphere.isa(10668)
    assert T == pytest.approx(218.81, abs=0.01)
    assert p == pytest.approx(23842, abs=2)
    assert rho == pytest.approx(0.3796, abs=1e-4)
    assert a == pytest.approx(296.5, abs=0.1)


def test_isa_sea_level_and_stratosphere():
    T, p, rho, a = atmosphere.isa(0)
    assert (T, p) == (288.15, 101325.0)
    assert rho == pytest.approx(1.225, abs=1e-3)
    assert a == pytest.approx(340.3, abs=0.1)
    T, p, _, _ = atmosphere.isa(15000)
    assert T == pytest.approx(216.65)
    assert p == pytest.approx(12045, rel=2e-3)
    with pytest.raises(ValueError):
        atmosphere.isa(25_000)


def test_isa_array():
    T, p, rho, a = atmosphere.isa(np.array([0.0, 11000.0, 20000.0]))
    assert T.shape == (3,)
    assert np.all(np.diff(p) < 0)


def test_area_mach_roots():
    assert gasdyn.mach_from_area_ratio(2.0) == pytest.approx(0.3059038342, abs=1e-9)
    assert gasdyn.mach_from_area_ratio(2.0, "supersonic") == pytest.approx(2.1971981217, abs=1e-9)
    assert gasdyn.area_ratio(1.0) == pytest.approx(1.0)


def test_newton_steps_from_two():
    _, hist = numerics.newton(lambda m: gasdyn.area_ratio(m) - 2, gasdyn.d_area_ratio, 2.0)
    assert len(hist) - 1 == 5


def test_bisect_matches_newton():
    m = numerics.bisect(lambda m: gasdyn.area_ratio(m) - 2, 0.05, 1.0)
    assert m == pytest.approx(0.3059038, abs=1e-7)


def test_rk4_beats_euler_on_spool_up():
    tau = 1.3
    f = lambda t, n: (100 - n) / tau  # noqa: E731
    t = np.linspace(0, 5, 51)
    exact = 100 - 75 * np.exp(-t / tau)
    e = abs(numerics.euler(f, 25.0, t)[-1] - exact[-1])
    r = abs(numerics.rk4(f, 25.0, t)[-1] - exact[-1])
    assert r < e / 100


def test_spool_t95():
    n95 = 100 * 0.95 ** (1 / 2.4)
    t95 = -1.3 * math.log((100 - n95) / 75)
    assert t95 == pytest.approx(4.639, abs=1e-3)


def test_trapz_cumulative_fuel():
    t = np.array([0, 120, 1320, 26520, 28020.0])
    # piecewise-linear part only (climb) is exact with trapezia
    y = np.array([2.0, 2.0, 0.9, 0.9, 0.9])
    assert numerics.trapz_cumulative(y, t)[2] == pytest.approx(240 + 0.5 * 2.9 * 1200)


def test_deriv():
    assert numerics.deriv(math.sin, 0.3) == pytest.approx(math.cos(0.3), abs=1e-9)


@pytest.mark.parametrize("task", sorted(ANSWERS))
def test_every_answer_checks_itself(task):
    assert check(task, ANSWERS[task][0], quiet=True)


@pytest.mark.parametrize("task", sorted(ANSWERS))
def test_slips_are_caught(task):
    for v, _, _ in ANSWERS[task][3]:
        assert not check(task, v, quiet=True)


def test_none_is_not_right(capsys):
    assert not check("F01.1", None)
    assert "None" in capsys.readouterr().out


def test_data_files_reproduce():
    sys.path.insert(0, str(HERE.parent / "data"))
    import make_egt
    import make_fleet
    import pandas as pd

    flights, event = make_fleet.make()
    d = pd.read_csv(HERE.parent / "data" / "fleet_removals.csv")
    assert len(d) == 120
    assert np.array_equal(d.flights_at_event.values, flights)
    assert np.array_equal(d.event.values, event)
    _, margin = make_egt.make()
    g = pd.read_csv(HERE.parent / "data" / "egt_margin.csv")
    assert np.allclose(g.egt_margin_C.values, margin)
