"""Jet Engine Academy - module 07, concept h12
A 1D network model of a cooled high-pressure turbine blade (worked solution).
Pure Python 3, no dependencies. matplotlib is optional (plots only).
Run:  python h12_blade_cooling_solution.py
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
        Taw = Tg - eta * (Tg - Tc)                              # film-cooled driving temperature
        R = 1 / p["hg"] + p["t_tbc"] / p["k_tbc"] + p["t_w"] / p["k_w"] + 1 / (hc * p["AR"])
        q = (Taw - Tc) / R                                      # W/m2
        Ttbc = Taw - q / p["hg"]                                # coating surface
        Tmo = Ttbc - q * p["t_tbc"] / p["k_tbc"]                # metal, hot side
        Tmi = Tmo - q * p["t_w"] / p["k_w"]                     # metal, coolant side
        rows.append(dict(z=z, Tg=Tg, Taw=Taw, Ttbc=Ttbc, Tmo=Tmo, Tmi=Tmi, Tc=Tc, q=q, Re=Re, hc=hc))
        Tc += q * dA / (mdot * cp)                              # coolant warms up
    return rows

def max_metal(mdot, **over):
    return max(r["Tmo"] for r in march(mdot, **over))

def required_flow(limit=1300.0, **over):
    """Bisection: smallest coolant flow [kg/s] that keeps the hottest metal below limit."""
    lo, hi = 1e-4, 0.5
    if max_metal(hi, **over) > limit:
        return float("nan")                 # cannot be done with this design
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if max_metal(mid, **over) > limit:
            lo = mid
        else:
            hi = mid
    return hi

if __name__ == "__main__":
    N_BLADES, CORE_FLOW = 80, 57.0          # blades in the row, engine core flow kg/s
    m = required_flow(1300.0)
    print(f"Coolant needed per blade : {m*1000:5.1f} g/s")
    print(f"For the whole row        : {m*N_BLADES:5.2f} kg/s = {100*m*N_BLADES/CORE_FLOW:4.2f} % of core flow")
    rows = march(m)
    hot = max(rows, key=lambda r: r["Tmo"])
    eps = (hot["Tg"] - hot["Tmo"]) / (hot["Tg"] - BLADE["Tc_in"])
    print(f"Hottest metal            : {hot['Tmo']:6.0f} K at {100*hot['z']:.0f}% span")
    print(f"Coolant leaves at        : {rows[-1]['Tc']:6.0f} K   heat flux there {rows[-1]['q']/1e6:.2f} MW/m2")
    print(f"Cooling effectiveness    : {eps:5.2f}")
    print(f"Film effectiveness       : {film_effectiveness(m, BLADE):5.2f}   Re = {rows[0]['Re']:.0f}   hc = {rows[0]['hc']:.0f} W/m2K")
    print("\n span%   Tgas   Tcoat  Tmetal  Tcool   q[MW/m2]")
    for r in rows[::2]:
        print(f"  {100*r['z']:4.0f}  {r['Tg']:6.0f} {r['Ttbc']:6.0f} {r['Tmo']:6.0f} {r['Tc']:6.0f}   {r['q']/1e6:5.2f}")
    print("\nWhat if ...")
    for label, over in [("baseline", {}), ("no thermal barrier coating", dict(t_tbc=0.0)),
                        ("no film cooling", dict(eta_max=0.0)), ("smooth channels (no ribs)", dict(E_rib=1.0)),
                        ("gas 100 K hotter", dict(Tg_mean=2000.0)), ("coolant 100 K hotter", dict(Tc_in=1000.0)),
                        ("metal limit 1,350 K (better alloy)", dict())]:
        lim = 1350.0 if "1,350" in label else 1300.0
        mm = required_flow(lim, **over)
        print(f"  {label:36s} {mm*1000:6.1f} g/s  {100*mm*N_BLADES/CORE_FLOW:5.2f} % core")
    print("\nDiminishing returns (baseline blade):")
    for g in (5, 10, 20, 30, 40, 60, 100):
        print(f"  {g:4d} g/s -> hottest metal {max_metal(g/1000):6.0f} K")
    try:
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 2, figsize=(11, 4))
        z = [100 * r["z"] for r in rows]
        for key, lab, col in [("Tg", "gas", "#c4472b"), ("Ttbc", "coating surface", "#ff7a2e"),
                              ("Tmo", "metal (hot side)", "#6e6a66"), ("Tc", "coolant", "#3f9cff")]:
            ax[0].plot([r[key] for r in rows], z, label=lab, color=col)
        ax[0].axvline(1300, ls="--", color="k", lw=0.8); ax[0].set_xlabel("temperature [K]"); ax[0].set_ylabel("span [%]"); ax[0].legend()
        gs = [g / 1000 for g in range(4, 101, 2)]
        ax[1].plot([g * 1000 for g in gs], [max_metal(g) for g in gs], color="#ff4f00")
        ax[1].axhline(1300, ls="--", color="k", lw=0.8); ax[1].set_xlabel("coolant per blade [g/s]"); ax[1].set_ylabel("hottest metal [K]")
        plt.tight_layout(); plt.savefig("h12_blade_cooling.png", dpi=140); print("\nSaved h12_blade_cooling.png")
    except ImportError:
        pass
