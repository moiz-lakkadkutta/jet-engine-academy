"""Jet Engine Academy - module 07, concept h12
A 1D network model of a cooled high-pressure turbine blade (starter: three gaps to fill).
Pure Python 3, no dependencies. matplotlib is optional (plots only).
Run:  python h12_blade_cooling_starter.py

Fill in the three TODOs. Run it; the checks at the bottom tell you when you are right.
"""
import math

# ---------- 1. Air properties (good to a few percent, 300-1300 K) ----------
def air(T):
    """Return viscosity [Pa s], cp [J/kg K], conductivity [W/m K] of air at T [K]."""
    mu = 1.716e-5 * (T / 273.15) ** 1.5 * (273.15 + 110.4) / (T + 110.4)  # Sutherland
    cp = 1005.0 + 0.17 * (T - 300.0)                                      # linear fit
    k = mu * cp / 0.70                                                    # Pr = 0.70
    return mu, cp, k

# ---------- 2. The blade (one HP turbine rotor blade, take-off) ----------
BLADE = dict(
    Tg_mean=1900.0,   # K   mean gas temperature the blade feels
    profile=0.06,     # -   radial gas temperature profile strength (hot at mid-span)
    Tc_in=900.0,      # K   coolant at the blade root (compressor delivery air)
    hg=4500.0,        # W/m2K  average gas-side heat transfer coefficient
    t_tbc=150e-6,     # m   thermal barrier coating thickness
    k_tbc=1.0,        # W/mK
    t_w=1.2e-3,       # m   metal wall thickness
    k_w=22.0,         # W/mK  nickel superalloy at about 1,200 K
    span=0.050,       # m
    perim=0.085,      # m   wetted perimeter of the aerofoil
    n_ch=4,           # -   parallel internal channels sharing the coolant
    Dh=3.0e-3,        # m   channel hydraulic diameter
    A_ch=12e-6,       # m2  channel flow area
    E_rib=2.5,        # -   rib enhancement over a smooth channel
    AR=1.2,           # -   internal wetted area / external area
    eta_max=0.45,     # -   best surface-average film effectiveness
    m_ref=0.028,      # kg/s flow scale at which the film is ~63% of its best
)

def film_effectiveness(mdot, p):
    return p["eta_max"] * (1.0 - math.exp(-mdot / p["m_ref"])) if mdot > 0 else 0.0

def march(mdot, N=20, **over):
    """March from root to tip. Returns a list of dict rows, one per element."""
    p = dict(BLADE, **over)
    dA = p["perim"] * p["span"] / N
    eta = film_effectiveness(mdot, p)
    Tc = p["Tc_in"]
    rows = []
    for i in range(N):
        z = (i + 0.5) / N
        Tg = p["Tg_mean"] * (1.0 + p["profile"] * (math.sin(math.pi * z ** 0.9) - 0.64))
        if mdot <= 0:                       # no coolant: metal sits at gas temperature
            rows.append(dict(z=z, Tg=Tg, Taw=Tg, Ttbc=Tg, Tmo=Tg, Tmi=Tg, Tc=Tg, q=0.0, Re=0.0, hc=0.0))
            continue
        mu, cp, k = air(Tc)
        Re = (mdot / p["n_ch"]) * p["Dh"] / (p["A_ch"] * mu)
        Nu = 0.023 * Re ** 0.8 * 0.70 ** 0.4 * p["E_rib"]      # Dittus-Boelter x ribs
        hc = Nu * k / p["Dh"]
        # TODO 1: film-cooled driving temperature, total resistance, heat flux, the three wall temperatures
        # Hints (chapter 1 'Three ways heat moves', chapter 5 'A blanket of air', chapter 6 'Design it'):
        #   * the film mixes coolant into the gas next to the wall: Taw sits between Tg and Tc, set by eta
        #   * four resistances in series per m2: gas film 1/hg, coating t/k, metal t/k, coolant 1/(hc*AR)
        #   * heat flux q = (driving temperature difference) / (total resistance)
        #   * walk down the staircase: each step drops q times that layer's resistance
        #     Ttbc (coating surface), Tmo (metal, hot side), Tmi (metal, coolant side)
        raise NotImplementedError("TODO 1: compute Taw, R, q, Ttbc, Tmo, Tmi")
        rows.append(dict(z=z, Tg=Tg, Taw=Taw, Ttbc=Ttbc, Tmo=Tmo, Tmi=Tmi, Tc=Tc, q=q, Re=Re, hc=hc))
        # TODO 2: let the coolant warm up by the heat it absorbed
        # Hint (chapter 6): energy balance on the coolant, heat in = q * dA = mdot * cp * (rise in Tc)
        raise NotImplementedError("TODO 2: warm the coolant")
    return rows

def max_metal(mdot, **over):
    return max(r["Tmo"] for r in march(mdot, **over))

def required_flow(limit=1300.0, **over):
    """Bisection: smallest coolant flow [kg/s] that keeps the hottest metal below limit."""
    # TODO 3: bisection between 0.0001 and 0.5 kg/s
    # Hint (chapter 6, "Find the flow"): if 0.5 kg/s still cannot hold the limit, return float("nan").
    # Otherwise halve the interval about 60 times: too hot at mid -> raise the lower bound, else lower the upper.
    raise NotImplementedError("TODO 3: find the smallest flow by bisection")


if __name__ == "__main__":
    print("Check 1: hottest metal at 30 g/s ...")
    assert abs(max_metal(0.030) - 1232) < 2, f"expected about 1232 K, got {max_metal(0.030):.0f} K"
    print("  pass: the staircase and the coolant warm-up are right (1,232 K).")
    print("Check 2: smallest flow for a 1,300 K limit ...")
    assert abs(required_flow(1300.0) * 1000 - 22.3) < 0.1, f"expected 22.3 g/s, got {required_flow(1300.0)*1000:.1f}"
    print("  pass: your bisection finds 22.3 g/s per blade.")
    print("Check 3: the same without the thermal barrier coating ...")
    assert abs(required_flow(1300.0, t_tbc=0.0) * 1000 - 34.2) < 0.1, "expected 34.2 g/s without the coating"
    print("  pass: losing the coating costs about 12 g/s per blade.")
    print("All three pass: now open the solution and compare, or try the extensions.")
