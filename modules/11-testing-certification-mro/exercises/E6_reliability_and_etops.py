"""
E6 · How do you promise "almost never"?  Fault trees, common cause, ETOPS and Weibull     (concepts o4, o5)
Level: Graduate · Time: about 2.5 hours · Needs: numpy (matplotlib optional)

EVERYDAY HOOK
    Exam tomorrow at 8 a.m. One alarm clock fails maybe once in a hundred mornings, so you set two: now both must
    fail on the same morning, once in ten thousand. Unless both are plugged into the same socket and there's a
    power cut. Aircraft safety is that thought, done with great care, down to one in a billion.

WHAT YOU'LL BUILD
    1. A fault-tree evaluator in about 30 lines: AND and OR gates, exact probability, and the MINIMAL CUT SETS
       (the smallest groups of failures that cause the top event). Evaluate the page's tree.
    2. The beta-factor model of common cause: why a third channel can buy nothing.
    3. The ETOPS numbers: may a twin fly 4,100 km of ocean to Hawaii?
    4. A Weibull fit by median-rank regression to 15 removal records, 5 of them "suspensions" (removed for another
       reason before failing: censored). Then: what goes wrong if you ignore the suspensions?
    5. The cost-optimal replacement age for that part (planned swap costs 1, a failure costs 5).

HOW TO RUN
    python E6_reliability_and_etops.py      unwritten parts say "your turn" and are skipped
    Worked solution: solutions/E6_solution.py and solutions/E6_solution.md.

FORMULAS (page o4 and o5)
    AND: P = p1 p2 ...         OR: P = 1 - (1-p1)(1-p2)...  (about p1 + p2 + ... when small)
    beta-factor, n >= 2 channels: P = ((1 - beta) lam)^n + beta lam
    ETOPS: P(both engines, per flight hour) = 2 lam^2 t_d,  lam = rate / 1000 per engine hour, t_d in hours;
           route open if 2 x 740 km/h x t_d >= 4,100 km
    Weibull: F(t) = 1 - exp(-(t/eta)^beta).  ln(-ln(1 - F)) = beta ln t - beta ln eta: a straight line.
    Median rank (Benard): F = (rank - 0.3) / (n + 0.4).  With suspensions use Johnson's adjusted rank:
           new rank = previous rank + (n + 1 - previous rank) / (1 + reverse rank),  reverse rank = n - position + 1
    Age replacement: cost per cycle = (1 R(T) + 5 F(T)) / integral_0^T R(t) dt
"""
import math

import numpy as np

from coach import banner, check, step, todo

# ------------------------------------------------------------------ data
# The page's fault tree for "Engine 1 thrust can't be controlled" (per flight hour)
TREE = ("OR", ["valve jams", ("AND", ["channel A fails", "channel B fails"]), "both channels lose power", "common software fault"])
P = {"valve jams": 1e-6, "channel A fails": 1e-4, "channel B fails": 1e-4, "both channels lose power": 1e-7,
     "common software fault": 1e-8}

# 15 removal records of one part number (cycles since new). FAILED False = a suspension: removed for another
# reason, still working. Synthetic, drawn from a Weibull distribution you are about to estimate.
TIMES = [7940, 8490, 8920, 9760, 11880, 12250, 12950, 12980, 14230, 14550, 17560, 19460, 20130, 20570, 22450]
FAILED = [False, False, True, False, True, True, False, True, True, True, True, True, False, True, True]


# ------------------------------------------------------------------ TODOs
def prob(node, p):
    """Exact probability of a node. node is a basic-event name (str) or (gate, [children]) with gate 'AND' or 'OR'."""
    raise todo("Recursion: a string -> p[name]; AND -> product of children; OR -> 1 - product of (1 - child).")


def cut_sets(node):
    """List of MINIMAL cut sets, each a frozenset of basic-event names."""
    raise todo("A string -> [{name}]. OR -> all children's sets together. AND -> one set from each child, united "
               "(itertools.product). Finally drop any set that contains another set.")


def channels(lam, n, beta=0.0):
    raise todo("n == 1 -> lam; otherwise ((1 - beta) lam)^n + beta lam.")


def etops(rate_per_1000, t_d_min):
    """Return (P both engines per flight hour, route open?)."""
    raise todo("lam = rate / 1000; P = 2 lam^2 (t_d_min / 60); open if 2 x 740 x t_d_min/60 >= 4100.")


def weibull_fit(times, failed):
    """Median-rank regression with Johnson's adjusted ranks. Return (beta, eta)."""
    raise todo("Sort by time; for each FAILURE compute the adjusted rank; F = (rank - 0.3)/(n + 0.4); "
               "fit ln t = a + b ln(-ln(1 - F)); beta = 1/b, eta = exp(a).")


def best_replacement_age(beta, eta):
    """Return the age T (cycles) that minimises (1 R(T) + 5 F(T)) / integral_0^T R dt."""
    raise todo("Evaluate the cost on a grid of ages from 0.05 eta to 2 eta (np.trapezoid for the integral) and take the minimum.")


# ------------------------------------------------------------------ runs
def run1():
    top = prob(TREE, P)
    print(f"  exact top-event probability: {top:.4e} per hour")
    mcs = cut_sets(TREE)
    rare = sum(math.prod(P[e] for e in s) for s in mcs)
    check("top event, sum of minimal cut sets (x 1e-6)", rare * 1e6, 1.120, 0.0005)
    for s in sorted(mcs, key=lambda s: -math.prod(P[e] for e in s)):
        q = math.prod(P[e] for e in s)
        print(f"   {' AND '.join(sorted(s)):45s} {q:.1e}  {q / rare:6.1%}")
    print("  Question: where would you spend money to make this safer? On a third channel?")


def run2():
    check("2 channels, beta 1%", channels(1e-4, 2, 0.01) * 1e6, 1.0098, 1e-4, " x 1e-6")
    check("3 channels, beta 1%", channels(1e-4, 3, 0.01) * 1e6, 1.0000, 1e-4, " x 1e-6")
    print("  Question: what did the third channel buy?")


def run3():
    for rate, t, ref in [(0.02, 180, 2.4e-9), (0.01, 180, 6.0e-10), (0.05, 120, 1.0e-8), (0.002, 180, 2.4e-11)]:
        Pb, open_ = etops(rate, t)
        check(f"rate {rate}, {t} min (x 1e-9)", Pb * 1e9, ref * 1e9, ref * 1e3)
    print(f"  165 minutes: route {'open' if etops(0.02, 165)[1] else 'closed'};  180 minutes: "
          f"{'open' if etops(0.02, 180)[1] else 'closed'}")


def run4():
    beta, eta = weibull_fit(TIMES, FAILED)
    print(f"  your fit: beta {beta:.2f}, eta {eta:,.0f} cycles")
    print("  Now refit (a) dropping the 5 suspensions and (b) pretending they failed. Which way does eta move, and why?")
    return beta, eta


def run5():
    beta, eta = weibull_fit(TIMES, FAILED)
    T = best_replacement_age(beta, eta)
    print(f"  best replacement age: {T:,.0f} cycles = {T / eta:.2f} eta")
    print("  Question: what happens to the best age if beta were 1 (random failures)?")


if __name__ == "__main__":
    step("1 · The page's fault tree", run1)
    step("2 · Back-ups and common cause", run2)
    step("3 · ETOPS: to Hawaii on two engines", run3)
    step("4 · Weibull with suspensions", run4)
    step("5 · The best replacement age", run5)
    banner("Done. Compare with solutions/E6_solution.md.")
