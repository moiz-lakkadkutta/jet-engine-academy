# E6 worked solution: how do you promise "almost never"?

Code: [`E6_solution.py`](E6_solution.py) (run `python solutions/E6_solution.py`, add `--plot` for the Weibull plot
and the cost curve). Every number below is printed by it.

## 1. The fault tree

The evaluator is two short recursive functions: `prob` (AND multiplies, OR is 1 − Π(1 − p)) and `cut_sets`
(OR collects its children's sets, AND takes one set from each child and unites them, then non-minimal sets are
dropped). For the page's tree:

| Minimal cut set | Probability per hour | Share |
|---|---|---|
| Fuel metering valve jams | 1.0 × 10⁻⁶ | **89.3%** |
| Both channels lose power | 1.0 × 10⁻⁷ | 8.9% |
| Channel A fails AND channel B fails | 1.0 × 10⁻⁸ | 0.9% |
| Common software fault | 1.0 × 10⁻⁸ | 0.9% |
| **Top event** | **1.12 × 10⁻⁶** (exact and rare-event sum agree to 4 digits) | |

Without the back-up (AND turned into OR) the top event would be 2.0 × 10⁻⁴: the second channel bought a factor of
about 180 on the whole tree. But look where the risk lives now: **a third channel would change the answer by less
than 1%.** The money belongs on the single valve that no back-up covers, and on the shared power supply.

> **Everyday version.** Your house has two smoke alarms (good) and one front door that sticks (the real problem).
> A third smoke alarm doesn't help you get out.

## 2. Back-ups and common cause (λ = 10⁻⁴ per hour)

| Channels | Shared share β | Probability per hour | Once in ... years of non-stop flying |
|---|---|---|---|
| 1 | — | 1.0 × 10⁻⁴ | 1.1 |
| 2 | 0 | 1.0 × 10⁻⁸ | 11,416 |
| 3 | 0 | 1.0 × 10⁻¹² | 114 million |
| 2 | 1% | 1.0098 × 10⁻⁶ | 113 |
| 3 | 1% | 1.0000 × 10⁻⁶ | 114 |
| 3 | 10% | 1.0000 × 10⁻⁵ | 11 |

**Redundancy multiplies the independent part; the shared part just adds.** With 1% common cause, the third channel
bought essentially nothing (1.0098 to 1.0000 × 10⁻⁶). One in a billion per hour is once in 114,155 years, and
demonstrating it by test would need about 3 × 10⁹ failure-free hours: tiny numbers are always arguments built from
parts, never measurements.

## 3. ETOPS: to Hawaii on two engines

| Shutdown rate (per 1,000 h) | Diversion time | P(both engines) per flight hour |
|---|---|---|
| 0.02 | 180 min | 2.4 × 10⁻⁹ |
| 0.01 | 180 min | 6.0 × 10⁻¹⁰ |
| 0.05 | 120 min | 1.0 × 10⁻⁸ |
| 0.002 (typical today) | 180 min | 2.4 × 10⁻¹¹ |

The 4,100 km route first opens at **180 minutes** (165 minutes reaches only 2 × 2,035 = 4,070 km). At today's rate,
a shared cause of 10⁻⁹ per hour is **42 times** bigger than the independent risk: for modern twins, the realistic
ways to lose both engines are the shared ones (fuel, ash, birds, the same maintenance error on both engines). Halving
the shutdown rate quarters the independent risk, because it is squared.

## 4. Weibull from 15 removal records

The data: 10 failures and 5 suspensions (parts removed for other reasons while still working).

| Method | β (shape) | η (scale, cycles) |
|---|---|---|
| **Median-rank regression, Johnson's adjusted ranks** (the answer) | **4.01** | **17,856** (r² 0.958) |
| Suspensions dropped (ignored) | 3.96 | 17,042 |
| Suspensions treated as failures | 3.51 | 15,781 |
| Cross-check: maximum likelihood with censoring | 4.29 | 18,030 |

(The designer's estimate was "β about 3.6, η about 19,000", the values the synthetic records were drawn from. Fifteen
records are a small sample: the fit lands at β ≈ 4.0 and η ≈ 17,900, and the honest statement is that β is somewhere
around 3 to 5. Collect more data before betting a fleet on the second digit.)

**What ignoring censoring does.** A suspension is information: *"this part survived at least 12,950 cycles"*.

- **Drop the suspensions** and you keep only the parts that failed, which are, by selection, the weaker ones: η falls
  by about 800 cycles (5%). Your parts look worse than they are, and you'd replace good parts too early.
- **Count suspensions as failures** and it's worse: η falls by about 2,100 cycles (12%) and β drops, so the part also
  looks less like a wear-out item than it is.
- In real fleets most records are suspensions (parts are removed at shop visits, for upgrades, for other failures),
  so getting this right matters more than any choice of fitting method. The same idea is the "censored lives" quiz
  question of o10: engines pulled before failure still tell you something.

## 5. The best replacement age (planned swap 1, failure in service 5)

| Replace at | Cost per 1,000 cycles |
|---|---|
| 0.3 η | 0.193 |
| **0.54 η = 9,608 cycles (optimum)** | **0.140** |
| 0.7 η | 0.155 |
| 1.0 η | 0.234 |
| Run to failure | 0.309 |

The optimum is at about **half of η** (0.54 η), and it's 55% cheaper than running to failure. The bottom of the curve
is flat: anywhere from about 0.45 η to 0.65 η costs within about 5% of the minimum, which is lucky, given how uncertain β is.

**Contrary check.** With the same costs and β = 1 (random failures) or β = 0.5 (early failures), the cost only falls as
the replacement age grows: every timetable is worse than leaving the part alone (o5's fuel pump and freshly
overhauled engine). Age replacement only pays for wear-out parts, about 11% of items in Nowlan and Heap's study.

## Common mistakes

- Adding probabilities through an AND gate, or multiplying through an OR.
- Listing cut sets that contain other cut sets (not minimal), which double-counts.
- Forgetting that Johnson's ranks only advance at failures; suspensions shift the ranks of the failures after them.
- Fitting y on x instead of x on y: for median-rank regression the convention is to regress ln t on the rank axis
  ("rank regression on X"), because the times are what's measured with scatter.

Further reading: Vesely et al., *Fault Tree Handbook* (NUREG-0492, 1981) and NASA's 2002 aerospace edition; Fleming
(1975), β-factor method; FAA AC 120-42B and EASA AMC 20-6 (ETOPS); Barlow and Proschan (1965) for age replacement;
Nowlan and Heap (1978).
