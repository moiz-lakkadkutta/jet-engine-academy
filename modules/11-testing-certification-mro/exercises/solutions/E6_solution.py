"""
E6 worked solution: fault trees, common cause, ETOPS, Weibull and the best replacement age (concepts o4, o5).

Run:  python solutions/E6_solution.py          (add --plot for the Weibull plot and the cost curve)
"""
import itertools
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from coach import banner, check  # noqa: E402
import E6_reliability_and_etops as task  # noqa: E402  (shared data: the tree and the 15 removal records)


# ------------------------------------------------------------------ 1. a 30-line fault-tree evaluator
def prob(node, p):
    """node: a basic-event name, or ("AND"|"OR", [children]). p: dict of basic-event probabilities. Exact,
    assuming independent basic events that each appear once."""
    if isinstance(node, str):
        return p[node]
    gate, kids = node
    ps = [prob(k, p) for k in kids]
    return math.prod(ps) if gate == "AND" else 1 - math.prod(1 - x for x in ps)


def cut_sets(node):
    """All cut sets (MOCUS-style, as frozensets), then reduced to the minimal ones."""
    if isinstance(node, str):
        return [frozenset([node])]
    gate, kids = node
    child_sets = [cut_sets(k) for k in kids]
    if gate == "OR":
        sets = [s for cs in child_sets for s in cs]
    else:
        sets = [frozenset().union(*combo) for combo in itertools.product(*child_sets)]
    return [s for s in sets if not any(o < s for o in sets)]


def rare_event(sets, p):
    return sum(math.prod(p[e] for e in s) for s in sets)


# ------------------------------------------------------------------ 2. beta-factor and ETOPS (page o4)
def channels(lam, n, beta=0.0):
    return lam if n == 1 else ((1 - beta) * lam) ** n + beta * lam


def etops(rate_per_1000, t_d_min, shared=0.0):
    lam = rate_per_1000 / 1000
    radius = 740 * t_d_min / 60
    return 2 * lam ** 2 * (t_d_min / 60) + shared, 2 * radius >= 4100


# ------------------------------------------------------------------ 3. Weibull by median-rank regression, with suspensions
def johnson_ranks(times, failed):
    """Johnson's adjusted ranks: each suspension pushes later failures' ranks up a little."""
    order = np.argsort(times, kind="stable")
    n, prev, ranks = len(times), 0.0, []
    for pos, i in enumerate(order):
        if failed[i]:
            reverse_rank = n - pos
            prev = prev + (n + 1 - prev) / (1 + reverse_rank)
            ranks.append((times[i], prev))
    return ranks


def median_rank_fit(ranks, n):
    """Benard's median rank F = (r - 0.3)/(n + 0.4); regress x = ln t on y = ln(-ln(1 - F)) (rank regression on X)."""
    t = np.array([r[0] for r in ranks])
    F = (np.array([r[1] for r in ranks]) - 0.3) / (n + 0.4)
    y = np.log(-np.log(1 - F))
    x = np.log(t)
    slope, intercept = np.polyfit(y, x, 1)          # x = intercept + slope * y
    beta = 1 / slope
    eta = math.exp(intercept)
    r2 = np.corrcoef(x, y)[0, 1] ** 2
    return beta, eta, r2, t, F


def weibull_mle(times, failed):
    """Maximum likelihood with right-censoring (a cross-check; this is what modern tools default to)."""
    t, d = np.asarray(times, float), np.asarray(failed, bool)

    def eta_of(b):
        return (np.sum(t ** b) / d.sum()) ** (1 / b)

    def score(b):
        return np.sum(t ** b * np.log(t)) / np.sum(t ** b) - 1 / b - np.mean(np.log(t[d]))
    lo, hi = 0.2, 20.0
    for _ in range(100):
        mid = 0.5 * (lo + hi)
        if score(lo) * score(mid) <= 0:
            hi = mid
        else:
            lo = mid
    b = 0.5 * (lo + hi)
    return b, eta_of(b)


# ------------------------------------------------------------------ 4. the best replacement age (page o5 model)
def cost_rate(T, beta, eta, c_planned=1.0, c_failure=5.0, steps=2000):
    t = np.linspace(0, T, steps + 1)
    R = np.exp(-(t / eta) ** beta)
    integral = np.trapezoid(R, t) if hasattr(np, "trapezoid") else np.trapz(R, t)
    RT = R[-1]
    return (c_planned * RT + c_failure * (1 - RT)) / integral


def best_age(beta, eta, **kw):
    ages = np.linspace(0.05 * eta, 2.0 * eta, 800)
    costs = np.array([cost_rate(T, beta, eta, **kw) for T in ages])
    i = int(np.argmin(costs))
    mttf = eta * math.gamma(1 + 1 / beta)
    return ages[i], costs[i], 5.0 / mttf, ages, costs


def main(plot=False):
    banner("1. The page's fault tree: 'Engine 1 thrust can't be controlled'")
    tree, p = task.TREE, task.P
    exact = prob(tree, p)
    mcs = cut_sets(tree)
    approx = rare_event(mcs, p)
    print(f"  top event: exact {exact:.4e},  rare-event sum of minimal cut sets {approx:.4e}")
    check("top event (rare-event)", round(approx * 1e6, 3), 1.120, 0.0005, " x 1e-6")
    for s in sorted(mcs, key=lambda s: -math.prod(p[e] for e in s)):
        q = math.prod(p[e] for e in s)
        print(f"   {' AND '.join(sorted(s)):45s} {q:.1e}   {q / approx:6.1%}")
    no_backup = ("OR", [k if not (isinstance(k, tuple) and k[0] == "AND") else ("OR", k[1]) for k in tree[1]])
    print(f"  ...and if the two channels had no back-up (AND -> OR): {prob(no_backup, p):.2e}")

    banner("2. Back-ups and common cause (beta-factor model, lambda = 1e-4 per hour)")
    for n, beta, ref in [(1, 0, 1e-4), (2, 0, 1e-8), (3, 0, 1e-12), (2, 0.01, 1.0098e-6), (3, 0.01, 1.0000e-6), (3, 0.10, 1.0e-5)]:
        v = channels(1e-4, n, beta)
        yrs = 1 / (v * 8760)
        yrs_txt = f"{yrs:,.0f}" if yrs >= 10 else f"{yrs:.1f}"
        print(f"  {n} channel(s), beta {beta:4.0%}: {v:.4e} per hour  (page {ref:.4e})  "
              f"= once in {yrs_txt} years of non-stop flying")
    print(f"  one in a billion per hour = once in {1 / (1e-9 * 8760):,.0f} years")
    print(f"  hours of failure-free testing to show 1e-9 with 95% confidence: {-math.log(0.05) / 1e-9:.1e}")

    banner("3. ETOPS: may a twin fly California to Hawaii (4,100 km)?")
    for rate, t, ref in [(0.02, 180, 2.4e-9), (0.01, 180, 6.0e-10), (0.05, 120, 1.0e-8), (0.002, 180, 2.4e-11)]:
        P, open_ = etops(rate, t)
        check(f"rate {rate}/1000 h, {t} min: P(both)", P, ref, ref * 1e-6)
        print(f"         route {'open' if open_ else 'closed'}")
    first_open = next(t for t in range(60, 241, 15) if etops(0.02, t)[1])
    print(f"  route first opens at a diversion time of {first_open} min (165 min reaches only {2 * 740 * 165 / 60:,.0f} km)")
    P_ind, _ = etops(0.002, 180)
    print(f"  today's rate 0.002 with a shared cause of 1e-9: shared / independent = {1e-9 / P_ind:.0f}x")

    banner("4. Weibull from 15 removal records (10 failures, 5 suspensions), median-rank regression")
    times, failed = np.array(task.TIMES, float), np.array(task.FAILED, bool)
    ranks = johnson_ranks(times, failed)
    beta, eta, r2, tf, F = median_rank_fit(ranks, len(times))
    print(f"  WITH suspensions (Johnson ranks):  beta {beta:.2f}, eta {eta:,.0f} cycles, r2 {r2:.3f}")
    b_drop, e_drop, *_ = median_rank_fit([(t, i + 1) for i, t in enumerate(np.sort(times[failed]))], int(failed.sum()))
    print(f"  suspensions DROPPED:               beta {b_drop:.2f}, eta {e_drop:,.0f}")
    b_all, e_all, *_ = median_rank_fit([(t, i + 1) for i, t in enumerate(np.sort(times))], len(times))
    print(f"  suspensions treated as FAILURES:   beta {b_all:.2f}, eta {e_all:,.0f}")
    b_mle, e_mle = weibull_mle(times, failed)
    print(f"  cross-check, maximum likelihood:   beta {b_mle:.2f}, eta {e_mle:,.0f}")
    print(f"  (the data were drawn from beta 3.6, eta 19,000; 15 records is a small sample)")

    banner("5. The best replacement age (planned swap costs 1, a failure in service costs 5)")
    T_best, c_best, c_rtf, ages, costs = best_age(beta, eta)
    print(f"  optimum age {T_best:,.0f} cycles = {T_best / eta:.2f} x eta;  cost {c_best * 1000:.3f} per 1,000 cycles "
          f"against {c_rtf * 1000:.3f} if run to failure ({1 - c_best / c_rtf:.0%} cheaper)")
    for frac in (0.3, 0.5, 0.7, 1.0):
        print(f"   replace at {frac:.1f} eta: {cost_rate(frac * eta, beta, eta) * 1000:.3f} per 1,000 cycles")
    for b_try in (1.0, 0.5):
        Tb, cb, crtf, *_ = best_age(b_try, eta)
        print(f"  same costs with beta {b_try}: cheapest 'age' is the end of the search range ({Tb / eta:.1f} eta), "
              f"cost {cb * 1000:.3f} vs run to failure {crtf * 1000:.3f}: no timetable beats leaving it alone")

    if plot:
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 2, figsize=(11, 4))
        yy = np.log(-np.log(1 - F))
        ax[0].plot(np.log(tf), yy, "o", color="#e8742c", label="failures (Johnson ranks)")
        xs = np.linspace(np.log(times.min()) - 0.2, np.log(times.max()) + 0.2, 50)
        ax[0].plot(xs, beta * (xs - math.log(eta)), color="#2b2926", label=f"fit: beta {beta:.2f}, eta {eta:,.0f}")
        for t in times[~failed]:
            ax[0].axvline(math.log(t), color="#3b82c4", alpha=0.4, lw=1)
        ax[0].set(xlabel="ln(cycles)", ylabel="ln(-ln(1 - F))", title="Weibull plot (blue lines: suspensions)")
        ax[0].legend()
        ax[1].plot(ages / eta, costs * 1000, color="#3b82c4")
        ax[1].axhline(c_rtf * 1000, color="#8a8580", ls="--", label="run to failure")
        ax[1].plot(T_best / eta, c_best * 1000, "o", color="#ff4f00", ms=9, label="best age")
        ax[1].set(xlabel="replacement age / eta", ylabel="cost per 1,000 cycles", title="Age replacement: the sweet spot")
        ax[1].legend(); plt.tight_layout(); plt.show()


if __name__ == "__main__":
    main(plot="--plot" in sys.argv)
