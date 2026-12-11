# %% [markdown]
# # Exercise 1: build a turbofan cycle model (starter)
#
# Worksheet: 01_build_a_turbofan.md. Concepts c1 to c6 on the page.
# Fill in each function marked NotImplementedError, in order, then run this file.
# check() compares your numbers with reference_values.json (the same numbers the page tests)
# and stops at the first mismatch with a hint.
#
# Try each step for 20 minutes before you open solutions/turbofan_cycle_solution.py.
# Needs: numpy and matplotlib (matplotlib only for the carpet cell at the end).

# %%
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))

CPA, GA = 1004.5, 1.4      # air: cp (J/kg K), gamma
CPG, GG = 1148.0, 1.333    # combustion products
R = 287.05                 # J/kg K
LHV = 43.1e6               # J/kg, jet fuel

DEFAULTS = dict(pi_i=0.99, ep_f=0.90, ep_b=0.90, ep_c=0.90, ep_ht=0.89, ep_lt=0.90,
                pi_b=0.955, eta_b=0.995, eta_m=0.99, pi_byp=0.985, pi_jp=0.99, cool=0.0)


# %% Step 2 (given): ISA atmosphere
def isa(h, dT=0.0):
    """Static temperature (K) and pressure (Pa) at altitude h (m) in the ISA, plus a temperature offset dT."""
    if h < 11000:
        T = 288.15 - 0.0065 * h
        p = 101325 * (T / 288.15) ** 5.25588
    else:
        T = 216.65
        p = 22632.06 * math.exp(-(h - 11000) / 6341.62)
    return T + dT, p


# %% Step 3: compressor with polytropic efficiency (c5)
def compressor(Tt_in, pt_in, PR, ep, gamma=GA):
    """Return (Tt_out, pt_out) for pressure ratio PR and polytropic efficiency ep.
    Hint: Tt_out / Tt_in = PR ** ((gamma - 1) / (gamma * ep))."""
    raise NotImplementedError("step 3: compressor")


# %% Step 4: combustor energy balance
def burner(T3, T4, eta_b):
    """Fuel-air ratio f that heats core air from T3 to T4.
    Energy in = energy out: CPA*T3 + f*eta_b*LHV = (1 + f)*CPG*T4. Solve for f."""
    raise NotImplementedError("step 4: burner")


# %% Steps 5 and 6: turbine sized by the work it must deliver
def turbine_from_work(Tt_in, pt_in, work_per_kg, ep, cp=CPG, gamma=GG):
    """Return (Tt_out, pt_out) for a turbine that extracts work_per_kg (J per kg of gas through it).
    Hint: the temperature drop is work/cp; the pressure follows the polytropic law with exponent gamma/((gamma-1) ep)."""
    raise NotImplementedError("steps 5 and 6: turbine_from_work")


# %% Step 7: convergent nozzle with the choking test
def nozzle(pt, Tt, pa, cp, gamma):
    """Return dict(V, ps, Ts, rho, choked).
    If pt/pa >= ((gamma+1)/2)**(gamma/(gamma-1)) the throat is choked: Ts = 2 Tt/(gamma+1), V = sqrt(gamma R Ts),
    ps = pt / that critical ratio. Otherwise expand to pa: Ts = Tt (pa/pt)^((gamma-1)/gamma), V = sqrt(2 cp (Tt - Ts))."""
    raise NotImplementedError("step 7: nozzle")


# %% Step 8: the whole design point
def design_point(inp):
    """inp has M, h, BPR, FPR, LPR, OPR, T4, W (total kg/s), cool, and any loss keys from DEFAULTS.
    Return a dict with at least: T2 T13 T25 T3 T45 T5 (K), p2 p13 p25 p3 p45 p5 (Pa), f, V0 V19 V9, ch9 ch19,
    sp (N s/kg), tsfc (mg/N s), eth, eprop, eo, thrustP, wakeKE, heat, F (N), Wf (kg/s), A9, A19 (m2).

    Order (work per kg of core air):
      ram -> fan (FPR) and booster (LPR) from station 2 -> HP compressor (OPR/LPR)
      -> burner -> cooling air: a fraction `cool` of core air skips the HPT rotor and rejoins at 45
      -> HPT drives the HP compressor -> LPT drives fan (BPR kg) and booster (1 kg)
      -> both nozzles -> thrust = momentum out + pressure terms - ram drag
      -> heat in, kinetic energy added, the three efficiencies and the energy budget."""
    raise NotImplementedError("step 8: design_point")


# %% Step 9 (optional now): off-design, used only by case D
def off_design(d, M, h, T4, dT=0.0):
    """Stretch goal. Leave as is to skip case D in check()."""
    raise NotImplementedError


# %% check(): compare with reference_values.json
def check():
    ref = json.load(open(os.path.join(HERE, "reference_values.json")))
    hints = {
        "T13": "fan exit temperature: did you use FPR ** ((GA-1)/(GA*ep_f))?",
        "T3": "HP compressor: its pressure ratio is OPR/LPR, starting from station 25.",
        "f": "burner: CPG*T4 appears on both sides of the energy balance.",
        "T45": "HPT work per kg of core air is CPA*(T3-T25)/eta_m; divide by the gas that goes through the rotor, (1-cool)(1+f), then mix the cooling air back in at 45.",
        "T5": "LPT drives the fan (BPR kg of air) AND the booster (1 kg of air).",
        "V9": "a choked nozzle runs at Mach 1 at the throat; add the pressure thrust separately.",
        "sp": "thrust per kg/s of TOTAL air: divide by (1 + BPR).",
        "tsfc": "TSFC uses fuel per kg of core air, (1-cool)*f, over thrust per kg of core air; then x 1e6 for mg/N s.",
        "eth": "eth = kinetic energy added / heat released; use the effective jet speed V + (ps - p0)/(rho V).",
    }

    def val(o, k):
        if k.endswith("_kPa"):
            return o[k[:-4]] / 1e3
        if k == "F_kN":
            return o["F"] / 1e3
        return o[k]

    for case in ["A", "B"]:
        r = ref[case]
        o = design_point(r["inputs"])
        for k, v in r["expected"].items():
            got = val(o, k)
            ok = (bool(got) == v) if isinstance(v, bool) else (abs(got - v) <= r["tol_T_abs"] if k.startswith("T") else abs(got - v) <= abs(v) * r["tol"])
            if not ok:
                print(f"case {case}, {k}: you have {got:.4g}, expected {v}.")
                print("hint:", hints.get(k, "check the steps before this one first; errors flow downstream."))
                return False
    for pt in ref["J"]["points"]:
        o = design_point(dict(ref["J"]["inputs"], T4=pt["T4"]))
        if abs(o["tsfc"] - pt["tsfc"]) > pt["tsfc"] * ref["J"]["tol"]:
            print(f"case J at T4 {pt['T4']}: TSFC {o['tsfc']:.2f}, expected {pt['tsfc']}")
            return False
    print("✓ cases A, B and J match the page.")
    try:
        A = design_point(ref["A"]["inputs"])
        for pt in ref["D"]["points"]:
            o = off_design(A, 0.0, 0.0, pt["T4"])
            if abs(o["F"] / 1e3 - pt["F_kN"]) > pt["F_kN"] * ref["D"]["tol"]:
                print(f"case D at T4 {pt['T4']}: F {o['F'] / 1e3:.1f} kN, expected {pt['F_kN']}")
                return False
        print("✓ case D (off-design) matches too.")
    except NotImplementedError:
        print("(case D skipped: off_design not written yet)")
    return True


# %% Run the check
if __name__ == "__main__":
    try:
        check()
    except NotImplementedError as e:
        print("Not written yet:", e)

# %% Step 9: the carpet. Sweep BPR 0.5 to 15 at T4 1300, 1450, 1600 K and plot TSFC against specific thrust.
# Then: for each BPR, find the FPR that gives the lowest TSFC (surprise 1 in c6). Write it here.
