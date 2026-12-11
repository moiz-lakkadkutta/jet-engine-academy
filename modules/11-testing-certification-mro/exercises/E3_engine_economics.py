"""
E3 · Follow the money: disc life, shop visits and power by the hour       (concepts o5, o7, o12)
Level: Advanced · Time: about 2 hours · Needs: numpy (matplotlib optional)

EVERYDAY HOOK
    A printer is sold cheap and the ink is dear. A phone contract costs a bit more than pay-as-you-go, but no
    month ever surprises you. And nobody re-treads the tyres on a car whose engine will die next year.
    Those three everyday ideas run the multi-billion-dollar business of keeping jet engines flying.

WHAT YOU'LL DO (fill E3_economics_template.csv as you go; this script writes your numbers to E3_my_answers.csv)
    (a) Stub life: what is the good disc life worth that you'd scrap by replacing a disc set early?
    (b) Plan engine 011's shop visit three ways and find the cost per flight of each.
    (c) Cost per engine flight hour against flight length, thrust reduction and dusty or hot air.
    (d) Twelve years of maintenance bills, pay-per-visit against by-the-hour, discounted at 8% a year,
        over 1,000 random futures with unplanned removals. Who carries which risk?

HOW TO RUN
    python E3_engine_economics.py           unwritten parts say "your turn" and are skipped
    Worked solution: solutions/E3_solution.md (and E3_solution.py, E3_economics_filled.csv). Try first!

ALL THE MODEL RULES ARE THE PAGE'S (concepts o7 and o12). They are teaching models with realistic orders of
magnitude, not any real engine's price list. Money in k$ unless stated.
"""
import csv
import math
from pathlib import Path

import numpy as np

from coach import banner, check, step, todo

HERE = Path(__file__).resolve().parent


def bisect(f, lo, hi, n=60):
    """Find x in [lo, hi] with f(x) = 0 (f must change sign). Given; use it to solve the margin equations."""
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        if (f(mid) > 0) == (flo > 0):
            lo, flo = mid, f(mid)
        else:
            hi = mid
    return 0.5 * (lo + hi)


# ----------------------------------------------------------------------------- data from the page
DISCS = {"fan": (900, 30000, 17500), "core": (1600, 20000, 7500), "lpt": (900, 25000, 12500)}  # cost k$, limit, left
MODULES = {  # (light: cost k$, margin back C), (full: cost, margin back)
    "fan": ((150, 1), (450, 4)), "hpc": ((250, 5), (700, 18)), "comb": ((120, 0), (350, 2)),
    "hpt": ((400, 8), (1100, 22)), "lpt": ((150, 1), (500, 6)), "gbx": ((60, 0), (150, 0)),
}
NEW_DISCS = {"fan": 900, "core": 1600, "lpt": 900}
FIXED = 900          # removal, transport, teardown, test, spare-engine lease
ARRIVAL_MARGIN = 6   # C of EGT margin left when it arrives
ALL = ("fan", "hpc", "comb", "hpt", "lpt", "gbx")


# ============================================================================= (a)
def stub_value(cost, limit, left):
    # TODO: the value of the life you throw away = cost x (life left / life limit)
    raise todo("One line: cost * left / limit. For the core set: 1,600 k$ x 7,500 / 20,000.")


# ============================================================================= (b)
def shop_visit(plan, new_discs=()):
    """plan: {"hpc": "full", "comb": "light", ...} (modules not named are left alone); new_discs: e.g. ("core",)
    Return a dict with at least: invoice, margin, N (flights in the next run), limit (name of the clock that ends
    it), waste (k$ of disc life scrapped) and usd_per_flight. The page's rules:
        work    = FIXED + sum of module costs;   invoice = work + new disc costs
        margin  = 6 + sum of margin back
        clocks  = EGT margin: N solving 8(1 - e^(-N/600)) + 5N/1000 = margin       (use bisect)
                  each disc set: life left (or its full limit if renewed)
                  HP turbine hardware: 3,000 if left, 6,000 if light, unlimited if full
                  combustor hardware: 6,000 if left, 10,000 if light, unlimited if full
        N       = the smallest clock;  waste = sum over renewed sets of stub_value
        usd_per_flight = 1000 (work + waste) / N + 146"""
    raise todo("Follow the docstring line by line. Check: all modules 'leave' gives N = 409 and 2,346 $ per flight.")


PLANS = {
    "Matched build: HPC full, combustor light, HPT full, keep old discs": ({"hpc": "full", "comb": "light", "hpt": "full"}, ()),
    "Everything full + new core discs": ({m: "full" for m in ALL}, ("core",)),
    "Everything full + all new discs": ({m: "full" for m in ALL}, ("fan", "core", "lpt")),
}


# ============================================================================= (c)
def cost_per_hour(L=1.8, U=3000, red=10, air=1.0, fuel_price=800):
    """L flight length (h), U flying hours a year, red thrust reduction (%), air 1.0 clean / 1.25 hot / 1.6 sandy.
    Return a dict with r, N, hours, restoration, discs, fuel, owning, total, fee. The page's rules:
        r     = 4.0 air (1 - 0.02 (red - 10)) (0.82 + 0.10 L)        C of margin lost per 1,000 flights
        N     = min(20000, N solving 12 (1 - e^(-N/800)) + r N/1000 = 60)
        hours = N L ;  restoration = 3,200,000 / hours ;  discs = 146 / L ;  fuel = 1.2 price (1 + 0.3 / L)
        owning = 12,000,000 x 0.08 / U ;  total = the four added ;  fee = 1.10 (restoration + discs)"""
    raise todo("Check at the defaults: N 12,000; total 1,669.3 $ per hour; fee 252.2 $ per hour.")


# ============================================================================= (d)
def twelve_years(n_draws=1000, rate=0.08, p_unplanned=0.06, unplanned_cost=1500, seed=12):
    """Return (pv_pay_per_visit array of n_draws, pv_by_the_hour float), both in k$.
    Pay per visit: visits when flights reach N, then every 0.65 N more; the first costs 3,200 k$, later ones 3,800 k$,
    plus the discs used since the last visit (146 $ per flight); plus 1,500 k$ for each unplanned removal
    (6% chance in each year, drawn with np.random.default_rng(seed)). By the hour: fee x 3,000 h every year.
    Payments at the end of each year; discount factor for year y is 1.08^-y. Defaults: 1.8 h flights, 3,000 h/yr."""
    raise todo("Build a 12-element array of planned payments, add a (n_draws x 12) array of random removals, "
               "multiply by the discount factors and sum along the years.")


# ============================================================================= runs
answers = []


def run_a():
    for d, args in DISCS.items():
        v = stub_value(*args)
        print(f"  {d:5s}: {v:,.1f} k$")
        answers.append(("a", f"stub value {d} discs", round(v, 1)))
    check("core discs", stub_value(*DISCS["core"]), 600, 0.01, " k$")


def run_b():
    for (name, (plan, discs)), ref in zip(PLANS.items(), (522.0, 621.0, 718.5)):
        o = shop_visit(plan, discs)
        print(f"  {name}: next run {o['N']:,.0f} flights, ended by {o['limit']}")
        check("    cost per flight", o["usd_per_flight"], ref, 0.06, " $")
        answers.append(("b", name, round(o["usd_per_flight"], 1)))
    print("  Challenge: can you find a plan under 522 $? (The solution brute-forces all 5,832 plans.)")


def run_c():
    for name, kw in [("defaults", {}), ("1-hour flights", {"L": 1.0}), ("6-hour flights", {"L": 6.0}),
                     ("no thrust reduction", {"red": 0}), ("20% thrust reduction", {"red": 20}), ("sandy air", {"air": 1.6}),
                     ("hot air", {"air": 1.25})]:
        c = cost_per_hour(**kw)
        print(f"  {name:22s} N {c['N']:7,.0f}   total {c['total']:7.1f} $/h   fee {c['fee']:6.1f} $/h")
        answers.append(("c", f"{name}: total", round(c["total"], 1)))
    d = cost_per_hour()
    check("defaults total", d["total"], 1669.3, 0.06, " $/h")
    print("  Question: which saves more a year, 1% less fuel or 5% off every shop visit?")


def run_d():
    pv_visit, pv_hour = twelve_years()
    print(f"  pay per visit: mean {np.mean(pv_visit):,.0f} k$, 5th to 95th percentile "
          f"{np.percentile(pv_visit, 5):,.0f} to {np.percentile(pv_visit, 95):,.0f} k$")
    print(f"  by the hour:   {pv_hour:,.0f} k$, the same in every future")
    answers.append(("d", "PV pay per visit, mean", round(float(np.mean(pv_visit)))))
    answers.append(("d", "PV by the hour", round(float(pv_hour))))
    print("  Write a paragraph: who carries which risk, and why might an airline happily pay more on average?")


if __name__ == "__main__":
    step("(a) Stub life (o5)", run_a)
    step("(b) Three shop-visit plans (o7)", run_b)
    step("(c) Cost per engine flight hour (o12)", run_c)
    step("(d) Twelve years, two contracts, 1,000 futures (o12)", run_d)
    if answers:
        with open(HERE / "E3_my_answers.csv", "w", newline="") as f:
            csv.writer(f).writerows([("part", "item", "your_value")] + answers)
        banner("Your numbers are in E3_my_answers.csv. Compare with solutions/E3_economics_filled.csv.")
