# %% [markdown]
# # Exercise 1 solution: a two-spool separate-exhaust turbofan, from scratch
#
# Module C, concepts c1 to c6. This is the same model the page runs (models/cycle-model.js),
# with the same names and the same 17 steps as "The whole calculation" in c6.
#
# Run:  python turbofan_cycle_solution.py
# Needs: numpy, matplotlib (only for the two plots).
#
# It prints cases A and B as station tables, case D (off-design to sea-level static),
# checks every case in ../reference_values.json, and writes carpet.png and ts_diagram.png
# next to this file.

# %%
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))

# Gas properties: two constant-property gases (air, and combustion products)
CPA, GA = 1004.5, 1.4      # air
CPG, GG = 1148.0, 1.333    # combustion products
R = 287.05
LHV = 43.1e6               # J/kg, jet fuel

DEFAULTS = dict(pi_i=0.99, ep_f=0.90, ep_b=0.90, ep_c=0.90, ep_ht=0.89, ep_lt=0.90,
                pi_b=0.955, eta_b=0.995, eta_m=0.99, pi_byp=0.985, pi_jp=0.99,
                cool=0.0, ideal=False, fluid="real")
LOSSES = ["pi_i", "ep_f", "ep_b", "ep_c", "ep_ht", "ep_lt", "pi_b", "eta_b", "eta_m", "pi_byp", "pi_jp"]


# %% Step 2: ISA atmosphere
def isa(h, dT=0.0):
    """Static temperature (K) and pressure (Pa) of the ISA atmosphere at altitude h (m)."""
    if h < 11000:
        T = 288.15 - 0.0065 * h
        p = 101325 * (T / 288.15) ** 5.25588
    else:
        T = 216.65
        p = 22632.06 * math.exp(-(h - 11000) / 6341.62)
    return T + dT, p


# %% Step 3: a compressor with polytropic efficiency
def compressor(Tt_in, pt_in, PR, ep, gamma=GA):
    """Return (Tt_out, pt_out). T rises by PR^((g-1)/(g ep))."""
    return Tt_in * PR ** ((gamma - 1) / (gamma * ep)), pt_in * PR


# %% Step 4: combustor energy balance
def burner(T3, T4, eta_b, textbook=False):
    """Fuel-air ratio f that heats core air from T3 to T4."""
    if textbook:
        return CPA * (T4 - T3) / (eta_b * LHV)
    return (CPG * T4 - CPA * T3) / (eta_b * LHV - CPG * T4)


# %% Steps 5 and 6: a turbine sized by the work it must deliver
def turbine_from_work(Tt_in, pt_in, work_per_kg, ep, cp=CPG, gamma=GG):
    """Return (Tt_out, pt_out) for a turbine that extracts work_per_kg (J per kg of its own flow)."""
    Tt_out = Tt_in - work_per_kg / cp
    pt_out = pt_in * (Tt_out / Tt_in) ** (gamma / ((gamma - 1) * ep))
    return Tt_out, pt_out


# %% Step 7: convergent nozzle with the choking test
def nozzle(pt, Tt, pa, cp, gamma, full=False):
    """Exit state of a convergent nozzle. full=True expands fully (C-D or textbook nozzle)."""
    crit = ((gamma + 1) / 2) ** (gamma / (gamma - 1))
    if not full and pt / pa >= crit:
        Ts = Tt * 2 / (gamma + 1)
        ps = pt / crit
        V = math.sqrt(gamma * R * Ts)
        choked = True
    else:
        ps = pa
        Ts = Tt * min(1.0, pa / pt) ** ((gamma - 1) / gamma)
        V = math.sqrt(max(0.0, 2 * cp * (Tt - Ts)))
        choked = False
    rho = ps / (R * Ts)
    return dict(V=V, ps=ps, Ts=Ts, rho=rho, choked=choked)


def lpr_of(c):
    """Booster exit pressure ratio: given, or the page's rule 1.4 x FPR, kept between 1.2 and OPR/8."""
    if c.get("LPR") not in (None, "auto"):
        return c["LPR"]
    return min(max(1.4 * c["FPR"], 1.2), max(1.2, c["OPR"] / 8))


# %% Steps 1 to 17: the design point
def design_point(inp):
    """Design-point cycle. Returns a dict of station values and performance (per unit core flow,
    then absolute if inp['W'], total mass flow in kg/s, is given). Returns {'bad': ...} if invalid."""
    c = dict(DEFAULTS)
    c.update({k: v for k, v in inp.items() if v is not None})
    if c["ideal"]:
        for k in LOSSES:
            c[k] = 1.0
        c["cool"] = 0.0
    tb = c["fluid"] == "textbook"
    cpg, gg = (CPA, GA) if tb else (CPG, GG)
    M, BPR, FPR, OPR, T4 = c["M"], max(0.0, c["BPR"]), c["FPR"], c["OPR"], c["T4"]
    LPR = min(lpr_of(c), OPR)

    T0, p0 = isa(c["h"], c.get("dT", 0.0))                       # 1
    V0 = M * math.sqrt(GA * R * T0)                               # 2
    T2 = T0 * (1 + 0.2 * M * M)                                   # 3 ram
    p2 = p0 * c["pi_i"] * (1 + 0.2 * M * M) ** 3.5
    T13, p13 = compressor(T2, p2, FPR, c["ep_f"])                 # 4 fan
    T25, p25 = compressor(T2, p2, LPR, c["ep_b"])                 # 5 fan root + booster
    T3, p3 = compressor(T25, p25, OPR / LPR, c["ep_c"])           # 6 HP compressor
    p4 = p3 * c["pi_b"]                                           # 7 combustor
    f = burner(T3, T4, c["eta_b"], tb)
    if not f > 0:
        return dict(bad="nofuel")
    e = c["cool"]                                                 # 8 cooling air skips the HPT rotor
    m4 = (1 - e) * (1 if tb else 1 + f)
    T45a, p45 = turbine_from_work(T4, p4, CPA * (T3 - T25) / (c["eta_m"] * m4), c["ep_ht"], cpg, gg)  # 9 HPT
    if not T45a > 0.2 * T4:
        return dict(bad="core")
    m45 = m4 + e                                                  # 10 cooling air rejoins
    T45 = (m4 * cpg * T45a + e * CPA * T3) / (m4 * cpg + e * CPA) if e > 0 else T45a
    w_lpt = (BPR * CPA * (T13 - T2) + CPA * (T25 - T2)) / (c["eta_m"] * m45)   # 11 LPT drives fan + booster
    T5 = T45 - w_lpt / cpg
    if not T5 > 0.2 * T45:
        return dict(bad="core")
    p5 = p45 * (T5 / T45) ** (gg / ((gg - 1) * c["ep_lt"]))
    if p5 * c["pi_jp"] <= 1.02 * p0 or (BPR > 0 and T5 <= T13):
        return dict(bad="core")
    n9 = nozzle(p5 * c["pi_jp"], T5, p0, cpg, gg, tb)             # 12 core nozzle
    Veff9 = n9["V"] + (n9["ps"] - p0) / (n9["rho"] * n9["V"])
    if BPR > 0:
        if p13 * c["pi_byp"] <= p0 * 1.0005:
            return dict(bad="core")
        n19 = nozzle(p13 * c["pi_byp"], T13, p0, CPA, GA, tb)     # 13 bypass nozzle
        Veff19 = n19["V"] + (n19["ps"] - p0) / (n19["rho"] * n19["V"])
    else:
        n19 = dict(V=0.0, ps=p0, Ts=T13, rho=1.0, choked=False)
        Veff19 = 0.0
    mom = m45 * n9["V"] + BPR * n19["V"]                          # 14 thrust per kg/s of core air
    press = (n9["ps"] - p0) * m45 / (n9["rho"] * n9["V"]) + (BPR * (n19["ps"] - p0) / (n19["rho"] * n19["V"]) if BPR > 0 else 0.0)
    ram = (1 + BPR) * V0
    Fs = mom + press - ram
    Qf = (1 - e) * f * LHV                                        # 15 heat released
    dKE = 0.5 * m45 * Veff9 ** 2 + 0.5 * BPR * Veff19 ** 2 - 0.5 * (1 + BPR) * V0 ** 2
    o = dict(T0=T0, p0=p0, V0=V0, T2=T2, p2=p2, T13=T13, p13=p13, T25=T25, p25=p25, T3=T3, p3=p3,
             T4=T4, p4=p4, T45=T45, p45=p45, T5=T5, p5=p5, f=f, BPR=BPR, FPR=FPR, LPR=LPR, OPR=OPR,
             V9=n9["V"], V19=n19["V"], ch9=n9["choked"], ch19=n19["choked"], m4=m4, m45=m45, cpg=cpg, gg=gg, c=c,
             Fs=Fs, sp=Fs / (1 + BPR), bad=None if Fs > 0 else "brake")
    o["tsfc"] = (1 - e) * f / Fs * 1e6 if Fs > 0 else float("inf")   # 16 mg/(N s)
    o["eth"] = dKE / Qf                                               # 17 efficiencies and budget
    o["eprop"] = max(0.0, Fs * V0 / dKE) if dKE > 0 else 0.0
    o["eo"] = Fs * V0 / Qf
    o["thrustP"] = max(0.0, Fs * V0 / Qf)
    o["wakeKE"] = max(0.0, (dKE - max(0.0, Fs * V0)) / Qf)
    o["heat"] = 1 - o["thrustP"] - o["wakeKE"]
    o["fan_share"] = (BPR * Veff19 - BPR * V0) / Fs
    if c.get("W"):
        mc = c["W"] / (1 + BPR)
        o.update(W=c["W"], mc=mc, F=Fs * mc, Wf=(1 - e) * f * mc,
                 A9=m45 * mc / (n9["rho"] * n9["V"]),
                 A19=BPR * mc / (n19["rho"] * n19["V"]) if BPR > 0 else 0.0,
                 K4=m4 * mc * math.sqrt(T4) / p4, K45=m45 * mc * math.sqrt(T45) / p45,
                 Fparts=dict(mom=mom * mc, press=press * mc, ram=ram * mc))
    return o


# %% FPR Auto: the fan pressure ratio that minimises TSFC (scan, then golden section)
def auto_fpr(inp):
    lo, hi, N = 1.15, min(4.8, max(1.2, inp["OPR"] / 4)), 28

    def ev(F):
        r = design_point(dict(inp, FPR=F))
        return float("inf") if r.get("bad") else r["tsfc"]

    xs = [lo + (hi - lo) * i / N for i in range(N + 1)]
    ts = [ev(x) for x in xs]
    bi = min(range(len(ts)), key=lambda i: ts[i])
    a, b = xs[max(0, bi - 1)], xs[min(N, bi + 1)]
    g = (math.sqrt(5) - 1) / 2
    x1, x2 = b - g * (b - a), a + g * (b - a)
    f1, f2 = ev(x1), ev(x2)
    for _ in range(30):
        if f1 < f2:
            b, x2, f2 = x2, x1, f1
            x1 = b - g * (b - a)
            f1 = ev(x1)
        else:
            a, x1, f1 = x1, x2, f2
            x2 = a + g * (b - a)
            f2 = ev(x2)
    return (a + b) / 2


# %% Off-design matching (c7): the frozen engine at another flight condition and T4
def bis(fn, a, b, n=60):
    fa = fn(a)
    for _ in range(n):
        m = 0.5 * (a + b)
        fm = fn(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)


def off_design(d, M, h, T4, dT=0.0, mod=None):
    """Separate-exhaust off-design. Fixed geometry: choked HPT and LPT nozzle guide vanes (K4, K45),
    fixed nozzle areas A9, A19. Unknowns: FPR (outer loop) and the two turbine pressure ratios.
    mod: optional faults, e.g. {"ep_c": -0.01} (one point of HPC efficiency) or {"K45": 0.01} (+1% LPT capacity)."""
    c, K4, K45, A9, A19 = dict(d["c"]), d["K4"], d["K45"], d["A9"], d["A19"]
    for k, v in (mod or {}).items():
        if k == "K4":
            K4 *= 1 + v
        elif k == "K45":
            K45 *= 1 + v
        else:
            c[k] += v
    cpg, gg = d["cpg"], d["gg"]
    kB = (d["T25"] - d["T2"]) / (d["T13"] - d["T2"])
    T0, p0 = isa(h, dT)
    V0 = M * math.sqrt(GA * R * T0)
    pi_i = c["pi_i"] if M > 0.3 else 1.0
    T2 = T0 * (1 + 0.2 * M * M)
    p2 = p0 * pi_i * (1 + 0.2 * M * M) ** 3.5
    ea, eg, e = (GA - 1) / GA, (gg - 1) / gg, c["cool"]
    S = {}

    def flow(pt, Tt, cp, g, A):
        n = nozzle(pt, Tt, p0, cp, g)
        return n["rho"] * n["V"] * A, n

    def residual(FPR):
        T13, p13 = T2 * FPR ** (ea / c["ep_f"]), p2 * FPR
        T25 = T2 + kB * (T13 - T2)
        p25 = p2 * (T25 / T2) ** (c["ep_b"] / ea)
        f = 0.025
        for _ in range(4):
            m4 = (1 - e) * (1 + f)

            def rH(piH):
                T45a = T4 * piH ** (eg * c["ep_ht"])
                T3 = T25 + c["eta_m"] * m4 * cpg * (T4 - T45a) / CPA
                T45 = (m4 * cpg * T45a + e * CPA * T3) / (m4 * cpg + e * CPA) if e > 0 else T45a
                S.update(T45a=T45a, T3=T3, T45=T45)
                return (m4 + e) / m4 * math.sqrt(T45 / T4) / piH - K45 / K4

            piH = bis(rH, 0.05, 0.9)
            rH(piH)
            f = (cpg * T4 - CPA * S["T3"]) / (c["eta_b"] * LHV - cpg * T4)
        T3, T45 = S["T3"], S["T45"]
        HPR = (T3 / T25) ** (c["ep_c"] / ea)
        p3 = p25 * HPR
        p4 = p3 * c["pi_b"]
        p45 = p4 * piH
        mc = K4 * p4 / (m4 * math.sqrt(T4))
        m45 = (m4 + e) * mc
        mb, n19 = flow(p13 * c["pi_byp"], T13, CPA, GA, A19)

        def rL(piL):
            T5, p5 = T45 * piL ** (eg * c["ep_lt"]), p45 * piL
            if p5 * c["pi_jp"] <= p0 * 1.0005:
                return -1
            m9, n9 = flow(p5 * c["pi_jp"], T5, cpg, gg, A9)
            S.update(T5=T5, p5=p5, n9=n9)
            return m9 - m45

        rL(bis(rL, 0.02, 0.999))
        S.update(T13=T13, p13=p13, T25=T25, p25=p25, p3=p3, mc=mc, mb=mb, m45=m45, f=f, n19=n19)
        return m45 * cpg * c["eta_m"] * (T45 - S["T5"]) - (mb * CPA * (T13 - T2) + mc * CPA * (T25 - T2))

    FPR = bis(residual, 1.01, 2.4, 50)
    residual(FPR)
    n9, n19, mc, mb, m45 = S["n9"], S["n19"], S["mc"], S["mb"], S["m45"]
    F = m45 * n9["V"] + mb * n19["V"] - (mc + mb) * V0 + (n9["ps"] - p0) * A9 + (n19["ps"] - p0) * A19
    Wf = (1 - e) * S["f"] * mc
    return dict(F=F, Wf=Wf, tsfc=Wf / F * 1e6, BPR=mb / mc, W=mb + mc, FPR=FPR, OPR=S["p3"] / p2,
                T45=S["T45"], T3=S["T3"], p3=S["p3"], T13=S["T13"], T25=S["T25"], T2=T2, ch9=n9["choked"], ch19=n19["choked"],
                N1=math.sqrt(max(0.0, (S["T13"] - T2) / (d["T13"] - d["T2"]))),
                N2=math.sqrt(max(0.0, (S["T3"] - S["T25"]) / (d["T3"] - d["T25"]))))


# %% Presets (the page's "-like" engines; not manufacturer data)
CRUISE = dict(M=0.8, h=10668, dT=0)
CFM = dict(CRUISE, BPR=5.3, FPR=1.65, LPR=2.3, OPR=30, T4=1430, W=150, cool=0.07,
           ep_f=0.90, ep_b=0.90, ep_c=0.905, ep_ht=0.90, ep_lt=0.90)
LEAP = dict(CRUISE, BPR=10.5, FPR=1.50, LPR=2.6, OPR=42, T4=1620, W=205, cool=0.12,
            ep_f=0.92, ep_b=0.90, ep_c=0.915, ep_ht=0.905, ep_lt=0.915)


def station_table(name, o):
    print(f"\n{name}")
    print("  station   T (K)    p (kPa)")
    for s in ["0", "2", "13", "25", "3", "4", "45", "5"]:
        print(f"  {s:>7} {o['T' + s]:8.1f} {o['p' + s] / 1e3:9.1f}")
    print(f"  f {o['f']:.4f}  V0 {o['V0']:.0f}  V19 {o['V19']:.0f}  V9 {o['V9']:.0f} m/s  "
          f"core nozzle {'choked' if o['ch9'] else 'unchoked'}, bypass {'choked' if o['ch19'] else 'unchoked'}")
    print(f"  specific thrust {o['sp']:.1f} N s/kg   TSFC {o['tsfc']:.2f} mg/N s ({o['tsfc'] * 0.035304:.3f} lb/lbf h)")
    print(f"  eth {o['eth']:.3f}  eprop {o['eprop']:.3f}  eo {o['eo']:.3f}   budget: thrust {o['thrustP']:.3f}, wake {o['wakeKE']:.3f}, heat {o['heat']:.3f}")
    if "F" in o:
        fp = o["Fparts"]
        print(f"  F {o['F'] / 1e3:.1f} kN  Wf {o['Wf']:.3f} kg/s  A9 {o['A9']:.3f} m2  A19 {o['A19']:.3f} m2  "
              f"(momentum {fp['mom'] / 1e3:.1f}, pressure {fp['press'] / 1e3:.1f}, ram drag {fp['ram'] / 1e3:.1f} kN; fan share {o['fan_share']:.2f})")


# %% Check against reference_values.json
def check(verbose=True):
    ref = json.load(open(os.path.join(HERE, "..", "reference_values.json")))
    n_ok = n_bad = 0
    worst = 0.0

    def cmp(case, key, got, exp, tol, absT=None):
        nonlocal n_ok, n_bad, worst
        if isinstance(exp, bool):
            ok = bool(got) == exp
        elif absT is not None and key.startswith("T"):
            ok = abs(got - exp) <= absT
        else:
            ok = abs(got - exp) <= abs(exp) * tol
            worst = max(worst, abs(got - exp) / abs(exp))
        if ok:
            n_ok += 1
        else:
            n_bad += 1
            print(f"  MISMATCH case {case} {key}: got {got:.4g}, expected {exp}")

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
            cmp(case, k, val(o, k), v, r["tol"], r["tol_T_abs"])
    A = design_point(ref["A"]["inputs"])
    for pt in ref["D"]["points"]:
        o = off_design(A, 0.0, 0.0, pt["T4"])
        for k, v in pt.items():
            if k != "T4":
                cmp("D " + str(pt["T4"]), k, val(o, k), v, ref["D"]["tol"])
    for pt in ref["I"]["points"]:
        o = design_point(dict(ref["I"]["inputs"], OPR=pt["OPR"]))
        cmp("I", "eth", o["eth"], pt["eth"], ref["I"]["tol"])
    for pt in ref["J"]["points"]:
        o = design_point(dict(ref["J"]["inputs"], T4=pt["T4"]))
        for k in ["tsfc", "eth", "eprop"]:
            cmp("J " + str(pt["T4"]), k, o[k], pt[k], ref["J"]["tol"])
    for pt in ref["K"]["points"]:
        inp = dict(ref["K"]["inputs"], BPR=pt["BPR"], FPR=1.6, LPR=None)
        F = auto_fpr(inp)
        o = design_point(dict(inp, FPR=F))
        cmp("K", "tsfc", o["tsfc"], pt["tsfc"], ref["K"]["tol"])
        cmp("K", "sp", o["sp"], pt["sp"], ref["K"]["tol"])
        cmp("K", "FPR_opt", F, pt["FPR_opt"], ref["K"]["tol"])
    if verbose:
        print(f"\nReference check: {n_ok} passed, {n_bad} failed; largest relative deviation {worst * 100:.2f}%")
    return n_bad == 0


# %% Run
if __name__ == "__main__":
    A = design_point(CFM)
    B = design_point(LEAP)
    station_table("Case A: CFM56-7B-like, cruise M 0.8, 10,668 m", A)
    station_table("Case B: LEAP-1A-like, same cruise", B)
    print(f"\nLEAP-like TSFC is {(1 - B['tsfc'] / A['tsfc']) * 100:.1f}% lower than CFM56-like (published: about 15%).")
    print("\nCase D: the case A engine at sea-level static, ISA")
    print("  T4 (K)   F (kN)   BPR    W (kg/s)  OPR    TSFC   T45 (K)  core / bypass nozzle")
    for T4 in (1500, 1600, 1700):
        o = off_design(A, 0.0, 0.0, T4)
        print(f"  {T4:6d} {o['F'] / 1e3:8.1f} {o['BPR']:6.2f} {o['W']:9.0f} {o['OPR']:6.1f} {o['tsfc']:7.2f} {o['T45']:8.0f}  "
              f"{'choked' if o['ch9'] else 'unchoked'} / {'choked' if o['ch19'] else 'unchoked'}")
    print("  Real-engine check: the CFM56-7B27 gives about 121 kN at take-off with about 355 kg/s, BPR about 5.1, TSFC about 10.8 mg/N s.")
    check()

    # %% Plots
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        print("matplotlib not installed: skipping plots")
        raise SystemExit
    base = dict(CRUISE, OPR=35, cool=0.08, LPR=None)
    fig, ax = plt.subplots(figsize=(7, 5))
    bprs, t4s = [0.5, 1, 2, 4, 6, 8, 11, 15], [1300, 1450, 1600, 1750, 1900]
    grid = {}
    for b in bprs:
        for t in t4s:
            inp = dict(base, BPR=b, T4=t, FPR=1.6)
            o = design_point(dict(inp, FPR=auto_fpr(inp)))
            grid[b, t] = None if o.get("bad") else (o["sp"], o["tsfc"])
    for t in t4s:
        pts = [grid[b, t] for b in bprs if grid[b, t]]
        ax.plot([p[0] for p in pts], [p[1] for p in pts], "-", color=plt.cm.inferno(0.2 + 0.6 * (t - 1300) / 600), label=f"T4 {t} K")
    for b in bprs:
        pts = [grid[b, t] for t in t4s if grid[b, t]]
        ax.plot([p[0] for p in pts], [p[1] for p in pts], "-", color="0.6", lw=0.8)
        if pts:
            ax.annotate(f"BPR {b:g}", pts[0], textcoords="offset points", xytext=(-8, -12), fontsize=8, ha="right")
    ax.set_xscale("log")
    ax.set_xlabel("specific thrust (N s/kg)")
    ax.set_ylabel("TSFC (mg/N s)")
    ax.set_title("Carpet at M 0.8, 10,668 m, OPR 35, FPR optimised")
    ax.legend(fontsize=8)
    fig.tight_layout()
    fig.savefig(os.path.join(HERE, "carpet.png"), dpi=120)

    # T-s diagram for case A: s - s0 from Gibbs, ds = cp dT/T - R dp/p
    def s_of(T, p, cp):
        return cp * math.log(T / A["T0"]) - R * math.log(p / A["p0"])
    core = [("0", CPA), ("2", CPA), ("25", CPA), ("3", CPA), ("4", CPG), ("45", CPG), ("5", CPG)]
    xs = [s_of(A["T" + k], A["p" + k], cp) for k, cp in core]
    ys = [A["T" + k] for k, _ in core]
    fig, ax = plt.subplots(figsize=(7, 5))
    ax.plot(xs, ys, "o-", color="#ff4f00")
    for k, x, y in zip([k for k, _ in core], xs, ys):
        ax.annotate(k, (x, y), textcoords="offset points", xytext=(6, 4))
    ax.plot([xs[-1], xs[0]], [ys[-1], ys[0]], "--", color="0.5", label="the atmosphere closes the cycle")
    ax.set_xlabel("entropy s - s0 (J/kg K)")
    ax.set_ylabel("total temperature (K)")
    ax.set_title("Case A core cycle on a T-s diagram")
    ax.legend()
    fig.tight_layout()
    fig.savefig(os.path.join(HERE, "ts_diagram.png"), dpi=120)
    print("wrote carpet.png and ts_diagram.png")
