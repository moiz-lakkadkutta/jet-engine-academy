# E2 worked solution: gas path diagnostics

Code: [`E2_solution.py`](E2_solution.py). Run `python solutions/E2_solution.py` (add `--plot` for the confusion
matrices). Every number below is printed by that script; nothing here is an estimate.

> **The one-line lesson.** An algorithm can only tell faults apart if the *sensors* can. When two fingerprints point
> the same way, no cleverness fixes it; another sensor does.

---

## Part 0: two gauges, two faults, by hand

```
 9·a + 3·b    = 12          ->  a = 1.00  (HPC efficiency down 1%)
−0.4·a + 0.7·b = 0.3         ->  b = 1.00  (HPC flow down 1%: it's dirty, wash it)
```
The page's quiz 4 (ΔEGT +21, ΔN2 −0.1) gives a = 2, b = 1.

## Part 1: fingerprints and the matcher

**Similarity** (cosine after dividing each delta by its sensor noise), five sensors:

| Pair | Similarity | What it means |
|---|---|---|
| Fan efficiency vs LP turbine efficiency | 0.99 | Almost the same arrow. Both make the low-pressure shaft work harder for the same thrust. |
| HP turbine efficiency vs HP turbine flow | 0.91 | Close cousins; the size of the N2 and P3 drops separates them, just. |
| HP compressor efficiency vs HP turbine efficiency | 0.81 | Both "run hot"; the T3 sign (up for the compressor, down for the turbine) splits them. |
| Fan efficiency vs HP turbine efficiency | −0.03 | Unrelated patterns: easy. |

Adding the sixth sensor (inter-turbine pressure P45, +0.9 for fan, −0.6 for LP turbine) drops fan vs LP turbine
from 0.99 to **0.73**.

> **Why does one more gauge split them?** Think of the LP shaft as a bicycle chain between the LP turbine (the legs)
> and the fan (the wheel). From the front of the bike (EGT, fuel, N2, T3, P3) a tired wheel and tired legs look the
> same: the rider works harder for the same speed. Put a gauge *on the chain*, between the core and the LP turbine,
> and you can see which end is struggling. In this teaching matrix the fan fault raises P45 (the core must hand over
> gas at higher pressure to turn a harder fan) while the LP turbine fault lowers it. Real signs and sizes come from
> the maker's engine model and depend on how the engine is controlled; what matters is that the two arrows now
> differ in one direction.

**The page's five rounds** (noise from `rng(9)`):

| Round | Truth | Matcher's answer | Best χ² | Runner-up (χ²) |
|---|---|---|---|---|
| 1 | HPT efficiency −2%, no noise | HPT efficiency, size 2.00 | 0.0 | HPT flow (73) |
| 2 | HPC flow −2% | HPC flow, 2.05 | 5.7 | Bleed (102) |
| 3 | Bleed leak +1.5% | Bleed, 1.48 | 3.9 | LPT efficiency (33) |
| 4 | Fan efficiency −1.5% | Fan efficiency, 1.44 | 6.6 | **LPT efficiency (10.0)** |
| 5 | HPC eff −1% and HPT eff −1% | HPT efficiency, 1.56 | **22** | HPC efficiency (36) |

- **Round 4** came out right on this seed, but look at the runner-up: χ² of 6.6 against 10.0 is a gap a different noise
  draw easily reverses (see Part 3). That's the page's "honestly, nobody can tell".
- **Round 5**: with five sensors and pure noise you'd expect a best χ² of about 4 (five residuals, one fitted size).
  A best of 22 is the data saying *"no single card fits"*. That χ² is your **two-faults detector**: time for the solver.

## Part 2: the solver with a prior (prior standard deviation 1.5 units)

Reproduces every reference value on the page:

| Case | x̂ (fan, HPC eff, HPC flow, HPT eff, HPT flow, LPT eff, bleed) | Whiskers |
|---|---|---|
| Truth HPT eff 2, five sensors | 0.01, 0.04, −0.19, **1.23**, 0.68, 0.47, 0.10 | 1.07, 0.29, 0.88, 0.93, 0.99, 1.02, 1.00 |
| Truth round 5 | 0.05, **0.98**, −0.08, **0.64**, 0.35, 0.22, 0.03 | (same as above) |
| Truth HPT eff 2, T3 and P3 off | 0.12, 0.60, −0.18, 0.84, 0.69, 0.16, 0.25 | 1.09, 1.28, 0.93, 1.14, 1.18, 1.22, 1.28 |

**Why a pure 2% turbine fault comes out as 1.23.** Seven unknowns, five equations: infinitely many exact answers.
The prior says "I prefer small faults", so the solver picks the *smallest* combination that explains the data, and
spreading the blame over look-alike columns (HPT flow, LPT efficiency) is "smaller" than one big fault. That's
**smearing**, the classic weakness of the weighted-least-squares/Kalman approach on an under-determined problem.
The cure the industry uses: run the single-fault matcher first (faults are usually one at a time), and use the
χ² to decide when to switch to the multi-fault solver.

Only HPC efficiency has a short whisker (0.29): it's the one health parameter that T3 pins down almost alone.

## Part 3: how often is the matcher right? (2,000 noisy cases per fault, size uniform 1 to 2 units)

**Five sensors:** overall 92% right. Every fault is identified essentially every time, **except the fan / LP turbine
pair**: a fan fault is named "LP turbine" in **30%** of cases, and an LP turbine fault is named "fan" in **26%**.
(The page's designer guessed "about half"; the measured rate is a bit under a third for faults of 1 to 2 units.
Smaller faults, closer to the noise, push it towards a coin toss.)

**Six sensors (add P45):** fan and LP turbine confusion falls to **0%** both ways; overall 100% (bleed 99%).

### Condition numbers: which sensor matters for which question

With 7 unknowns and 5 gauges the full problem is always rank-deficient, so "the" condition number of H isn't a
useful number. The sharp question is the matcher's: *for a pair of faults, how well-conditioned is the two-unknown
problem?* (σmax/σmin of the noise-scaled n × 2 matrix; 1 = perfectly distinct, large = nearly the same arrow.)

| Sensor set | fan / LPT | HPT eff / HPT flow | HPC eff / HPT eff | Whiskers fan / LPT / HPC eff |
|---|---|---|---|---|
| all five | 17.6 | 4.6 | 3.3 | 1.07 / 1.02 / 0.29 |
| without EGT | 19.7 | 5.8 | 2.7 | 1.20 / 1.08 / 0.29 |
| without fuel | 18.3 | 5.4 | 3.0 | 1.27 / 1.04 / 0.33 |
| without N2 | 16.9 | 3.3 | 2.6 | 1.08 / 1.03 / 0.80 |
| **without T3** | 20.3 | 4.6 | **10.7** | 1.09 / 1.11 / **1.10** |
| without P3 | 16.8 | 4.6 | 3.3 | 1.08 / 1.22 / 0.35 |
| **six (add P45)** | **2.6** | 4.7 | 3.4 | **0.73 / 0.30** / 0.28 |

- **T3 is the compressor's sensor.** Remove it and the compressor-vs-turbine pair goes from 3.3 to 10.7, and the HPC
  efficiency whisker from 0.29 to 1.10. (The same lesson as the capstone, o14: T3 pins compressor efficiency.)
- **P45 is the LP shaft's sensor.** Adding it takes fan vs LPT from 17.6 to 2.6 and shrinks the LPT whisker from 1.02
  to 0.30.
- **Contrary surprise:** removing N2 makes two pairs *better* conditioned in this toy. A sensor that adds noise in a
  direction you don't care about can hurt a particular comparison. "More sensors" is right on average, not always.
  What a sensor is *worth* depends on the question you're asking.

## Common mistakes

- Comparing raw deltas without dividing by noise. A 5 °C EGT change and a 0.5% P3 change are not "5 and 0.5": the
  first is 2.5 noise-widths, the second 1.7.
- Treating the solver's estimates as truth without looking at the whiskers.
- Blaming the algorithm for a confusion that lives in the physics (and the sensor set).

## Going further

- Make it *non-linear*: generate fingerprints from a cycle model (module 3) at two fault sizes and see how much the
  columns bend.
- Make it *track*: run the solver every flight with the previous estimate as the prior: that's a Kalman filter
  (Simon and Simon 2010; Simon and Garg 2009 on choosing "tuners" for under-determined problems).
- Add a sensor fault as an eighth column (a pure ΔEGT = 1 fingerprint) and see what the χ² and the solver do on the
  page's "faulty probe" case from o8.

References: L. A. Urban, *J. Aircraft* 10(7), 1973; D. Doel, *J. Eng. Gas Turbines Power* 116, 1994; Y. G. Li,
*Proc. IMechE Part A* 216(5), 2002; A. Volponi, *J. Eng. Gas Turbines Power* 136(5), 2014.
