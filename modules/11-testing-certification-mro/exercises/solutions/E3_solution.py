"""
E3 worked solution: engine economics (concepts o5, o7, o12).

Run:  python solutions/E3_solution.py            prints everything and writes solutions/E3_economics_filled.csv
      python solutions/E3_solution.py --plot     also draws the twelve-year cash-flow fan chart
All money in k$ unless a line says $.
"""
import csv
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from coach import banner, check  # noqa: E402

HERE = Path(__file__).resolve().parent


def bisect(f, lo, hi, n=60):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


# ===================================================================== (a) stub life (o5)
DISCS = {"fan": (900, 30000, 17500), "core": (1600, 20000, 7500), "lpt": (900, 25000, 12500)}  # cost k$, limit, left


def stub_value(cost, limit, left):
    """Value of the disc life you'd throw away by replacing the set now."""
    return cost * left / limit


# ===================================================================== (b) the shop visit planner (o7)
MODULES = {  # light (cost, margin), full (cost, margin)
    "fan": ((150, 1), (450, 4)),
    "hpc": ((250, 5), (700, 18)),
    "comb": ((120, 0), (350, 2)),
    "hpt": ((400, 8), (1100, 22)),
    "lpt": ((150, 1), (500, 6)),
    "gbx": ((60, 0), (150, 0)),
}
NEW_DISCS = {"fan": 900, "core": 1600, "lpt": 900}
FIXED = 900


def shop_visit(plan, new_discs=()):
    """plan: dict module -> 'leave' | 'light' | 'full'. new_discs: subset of {'fan','core','lpt'}.
    Returns dict with invoice, margin, N, limiting clock, waste and $ per flight (the page's MODELS.o7)."""
    work, margin = FIXED, 6.0
    for m, level in plan.items():
        if level == "light":
            work += MODULES[m][0][0]; margin += MODULES[m][0][1]
        elif level == "full":
            work += MODULES[m][1][0]; margin += MODULES[m][1][1]
    invoice = work + sum(NEW_DISCS[d] for d in new_discs)
    n_margin = bisect(lambda N: 8 * (1 - math.exp(-N / 600)) + 5 * N / 1000 - margin, 0, 100000)
    clocks = {"EGT margin": n_margin}
    for d, (cost, limit, left) in DISCS.items():
        clocks[f"{d} discs"] = limit if d in new_discs else left
    clocks["HPT hardware"] = {"leave": 3000, "light": 6000, "full": math.inf}[plan.get("hpt", "leave")]
    clocks["combustor hardware"] = {"leave": 6000, "light": 10000, "full": math.inf}[plan.get("comb", "leave")]
    limiting = min(clocks, key=clocks.get)
    N = clocks[limiting]
    waste = sum(DISCS[d][0] * DISCS[d][2] / DISCS[d][1] for d in new_discs)
    per_flight = 1000 * (work + waste) / N + 146
    return {"invoice": invoice, "margin": margin, "N": N, "limit": limiting, "waste": waste, "usd_per_flight": per_flight}


ALL = ("fan", "hpc", "comb", "hpt", "lpt", "gbx")
PLANS = {
    "Matched build: HPC full, combustor light, HPT full, keep old discs": ({"hpc": "full", "comb": "light", "hpt": "full"}, ()),
    "Everything full + new core discs": ({m: "full" for m in ALL}, ("core",)),
    "Everything full + all new discs": ({m: "full" for m in ALL}, ("fan", "core", "lpt")),
}


# ===================================================================== (c) cost per flight hour (o12)
def cost_per_hour(L=1.8, U=3000, red=10, air=1.0, fuel_price=800):
    r = 4.0 * air * (1 - 0.02 * (red - 10)) * (0.82 + 0.10 * L)
    n_margin = bisect(lambda N: 12 * (1 - math.exp(-N / 800)) + r * N / 1000 - 60, 0, 200000)
    N = min(20000, n_margin)
    hours = N * L
    out = {"r": r, "N": N, "ended_by": "core discs" if n_margin > 20000 else "EGT margin", "hours": hours, "years": hours / U,
           "restoration": 3_200_000 / hours, "discs": 146 / L, "fuel": 1.2 * fuel_price * (1 + 0.3 / L),
           "owning": 12_000_000 * 0.08 / U}
    out["total"] = out["restoration"] + out["discs"] + out["fuel"] + out["owning"]
    out["fee"] = 1.10 * (out["restoration"] + out["discs"])
    return out


CASES_C = [("defaults (1.8 h, 3,000 h/yr, 10%, clean, 800 $/t)", {}), ("1-hour flights", {"L": 1.0}),
           ("6-hour flights", {"L": 6.0}), ("no thrust reduction", {"red": 0}), ("20% thrust reduction", {"red": 20}),
           ("sandy air", {"air": 1.6}), ("hot air", {"air": 1.25})]


# ===================================================================== (d) twelve years, two contracts, Monte Carlo
def cash_flows(n_draws=1000, years=12, rate=0.08, p_unplanned=0.06, unplanned_cost=1500, seed=12, true_up=False, **kw):
    """Present value (k$, discounted at `rate`, end-of-year payments) of each contract, for n_draws random futures.
    Pay per shop visit: the airline pays each visit (3.2 M$ first, 3.8 M$ later, every 0.65 N flights), the discs it
    has used up (146 $/flight, settled at each visit) and every unplanned removal (1.5 M$, 6% chance a year).
    By the hour: the airline pays fee x hours every year; the provider pays for everything above.
    true_up=True adds, at the end of year 12, the value already used up since the last visit (a fair end-of-term
    settlement, as lessors do with maintenance reserves)."""
    c = cost_per_hour(**kw)
    L, U, N = kw.get("L", 1.8), kw.get("U", 3000), c["N"]
    flights_per_year = U / L
    # Planned visits: (year index 1..12 in which the visit falls, cost, discs used since last visit)
    visits, f_visit, first, last_f = [], N, True, 0.0
    while f_visit <= flights_per_year * years + 1e-9:
        cost = 3200 if first else 3800
        visits.append((math.ceil(f_visit / flights_per_year - 1e-12), cost, 0.146 * (f_visit - last_f)))
        last_f, first = f_visit, False
        f_visit += 0.65 * N
    planned = np.zeros(years)
    for y, cost, discs in visits:
        planned[y - 1] += cost + discs
    if true_up:
        f_end = flights_per_year * years
        next_cost = 3200 if not visits else 3800
        run = N if not visits else 0.65 * N
        planned[-1] += next_cost * (f_end - last_f) / run + 0.146 * (f_end - last_f)
    disc = (1 + rate) ** -np.arange(1, years + 1)
    g = np.random.default_rng(seed)
    unplanned = (g.random((n_draws, years)) < p_unplanned) * unplanned_cost
    pv_visit = (planned + unplanned) @ disc
    fee_per_year = c["fee"] * U / 1000
    pv_hour = np.full(n_draws, fee_per_year * disc.sum())
    pv_provider = (unplanned @ disc)                    # what bad luck costs whoever carries it
    return {"visits": visits, "planned": planned, "fee_per_year": fee_per_year, "pv_visit": pv_visit, "pv_hour": pv_hour,
            "pv_unplanned": pv_provider, "unplanned_any": (unplanned.sum(1) > 0).mean()}


def summary(x):
    return float(np.mean(x)), float(np.percentile(x, 5)), float(np.percentile(x, 95))


def main(plot=False):
    rows = []  # for the filled CSV: section, item, value, unit

    banner("(a) Stub-life value: what would replacing each disc set NOW throw away?")
    for d, (cost, limit, left) in DISCS.items():
        v = stub_value(cost, limit, left)
        print(f"  {d:5s} {cost:5d} k$ x {left:6,d}/{limit:6,d} = {v:6.1f} k$")
        rows.append(("a", f"stub value {d} discs", round(v, 1), "k$"))
    check("core discs (the page's example)", stub_value(*DISCS["core"]), 600, 0.01, " k$")
    print("  Next run expected 9,000 flights: only the core set (7,500 left) can't make it, so 600 k$ is the price of renewing it.")

    banner("(b) Three shop-visit plans for engine 011 (the page's o7 model)")
    refs = [522.0, 621.0, 718.5]
    for (name, (plan, discs)), ref in zip(PLANS.items(), refs):
        o = shop_visit(plan, discs)
        print(f"  {name}\n     invoice {o['invoice']:,.0f} k$, margin {o['margin']:.0f} C, next run {o['N']:,.0f} flights "
              f"(ended by {o['limit']}), disc life thrown away {o['waste']:,.0f} k$")
        check("     cost per flight", round(o["usd_per_flight"], 1), ref, 0.06, " $")
        rows.append(("b", name, round(o["usd_per_flight"], 1), "$ per flight"))
    o = shop_visit({m: "leave" for m in ALL})
    print(f"  For contrast, 'leave everything': {o['N']:.0f} flights, {o['usd_per_flight']:,.0f} $ per flight.")
    rows.append(("b", "Leave everything (contrast)", round(o["usd_per_flight"], 1), "$ per flight"))

    # Bonus: brute-force all 3^6 x 2^3 plans to confirm the optimum
    import itertools
    best = None
    for levels in itertools.product(("leave", "light", "full"), repeat=6):
        plan = dict(zip(ALL, levels))
        for k in range(4):
            for discs in itertools.combinations(("fan", "core", "lpt"), k):
                if "core" in discs and not (plan["hpc"] == "full" and plan["hpt"] == "full"):
                    continue
                if "lpt" in discs and plan["lpt"] != "full":
                    continue
                c = shop_visit(plan, discs)["usd_per_flight"]
                if best is None or c < best[0]:
                    best = (c, plan, discs)
    print(f"  Brute force over all {3 ** 6 * 8:,} plans: cheapest {best[0]:.1f} $ per flight with "
          f"{ {k: v for k, v in best[1].items() if v != 'leave'} }, new discs {best[2] or 'none'}")

    banner("(c) Cost per engine flight hour (the page's o12 model)")
    print(f"  {'case':50s} {'N':>7s} {'ended by':>11s} {'shop':>7s} {'discs':>7s} {'fuel':>7s} {'own':>6s} {'total':>8s} {'fee':>7s}")
    for name, kw in CASES_C:
        c = cost_per_hour(**kw)
        print(f"  {name:50s} {c['N']:7,.0f} {c['ended_by']:>11s} {c['restoration']:7.1f} {c['discs']:7.1f} "
              f"{c['fuel']:7.1f} {c['owning']:6.1f} {c['total']:8.1f} {c['fee']:7.1f}")
        rows.append(("c", f"{name}: total", round(c["total"], 1), "$ per flight hour"))
        rows.append(("c", f"{name}: flights on wing", round(c["N"]), "flights"))
    d = cost_per_hour()
    check("defaults total", round(d["total"], 1), 1669.3, 0.06, " $/h")
    check("defaults by-the-hour fee", round(d["fee"], 1), 252.2, 0.06, " $/h")  # page rounds 252.19 to 252.1
    print(f"  1% less fuel saves {0.01 * d['fuel'] * 3000:,.0f} $/yr; 5% off every shop visit saves "
          f"{0.05 * d['restoration'] * 3000:,.0f} $/yr")

    banner("(d) Twelve years: pay per shop visit against pay by the hour (1,000 draws, 8% discount)")
    for true_up in (False, True):
        cf = cash_flows(true_up=true_up)
        if not true_up:
            for y, cost, discs in cf["visits"]:
                print(f"  planned visit in year {y:2d}: {cost:,.0f} k$ work + {discs:,.0f} k$ of discs used since the last one")
            print(f"  by-the-hour fee: {cf['fee_per_year']:,.0f} k$ every year;  "
                  f"chance of at least one unplanned removal in 12 years: {cf['unplanned_any']:.0%}")
        label = "with end-of-term true-up" if true_up else "cash only, no true-up   "
        m, lo, hi = summary(cf["pv_visit"])
        mh = cf["pv_hour"][0]
        print(f"  {label}: pay per visit PV mean {m:,.0f} k$ (5th to 95th percentile {lo:,.0f} to {hi:,.0f});"
              f"  by the hour {mh:,.0f} k$ (no spread)")
        tag = " (true-up)" if true_up else ""
        rows += [("d", f"PV pay per visit, mean{tag}", round(m), "k$"), ("d", f"PV pay per visit, 5th pct{tag}", round(lo), "k$"),
                 ("d", f"PV pay per visit, 95th pct{tag}", round(hi), "k$"), ("d", f"PV by the hour{tag}", round(mh), "k$")]
    mu, lo, hi = summary(cf["pv_unplanned"])
    print(f"  Bad luck alone (unplanned removals, PV): mean {mu:,.0f} k$, 95th percentile {hi:,.0f} k$, "
          f"and it lands on whoever holds the risk.")
    rows.append(("d", "PV of unplanned removals, mean", round(mu), "k$"))
    rows.append(("d", "PV of unplanned removals, 95th pct", round(hi), "k$"))

    out = HERE / "E3_economics_filled.csv"
    with open(out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["part", "item", "value", "unit"])
        w.writerows(rows)
    print(f"\n  Wrote {out.name}")

    if plot:
        import matplotlib.pyplot as plt
        cf = cash_flows(true_up=True)
        fig, ax = plt.subplots(figsize=(8, 3.6))
        ax.hist(cf["pv_visit"], bins=30, color="#8a8580", edgecolor="white", label="pay per shop visit (1,000 futures)")
        ax.axvline(cf["pv_hour"][0], color="#ff4f00", lw=3, label="pay by the hour (one number)")
        ax.set(xlabel="present value of 12 years of maintenance (k$)", ylabel="futures", title="Who carries the luck?")
        ax.legend(); plt.tight_layout(); plt.show()


if __name__ == "__main__":
    main(plot="--plot" in sys.argv)
