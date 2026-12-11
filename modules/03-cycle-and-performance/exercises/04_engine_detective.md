# Exercise 4: engine detective (gas path analysis)

Concept c11 · Level: Graduate · About 3 hours · Needs exercise 1 (or its solution), `numpy`, `matplotlib`

Airlines watch every engine's temperatures, pressures, speeds and fuel flow on every flight. When a part wears, the numbers drift in a
pattern: its fingerprint. Gas path analysis turns the drifts back into "which part, how much". You will build the fingerprints from your
own cycle model, then solve six cases. The page's Lab > Detective is the same game with buttons.

Files: `gpa_starter.py`, `gpa_cases.csv`, `solutions/gpa_solution.py`. Try each step for 20 minutes before you open the solution.

---

## 1. Hold N1 constant

The pilot sets thrust with N1, the fan speed. So compare a worn engine with a new one **at the same N1**: bisect T4 until N1 matches.
Write `at_n1(mod)`. Faults are small changes to your model: `{"ep_c": -0.01}` is one point of HPC efficiency lost; `{"K45": 0.01}` is the
LPT nozzle guide vanes 1% more open (erosion).

**Predict first.** An HPC that has lost efficiency: does EGT go up or down? Does the fuel flow change much?

## 2. Build the influence matrix

Seven faults, five measurements (EGT, fuel flow, N2, T3, p3). Run each fault, subtract the baseline. Write `influence()`.

**Check** (the page's case L; yours should be within 10%):

| Fault | dEGT, K | dWf, % | dN2, % | dT3, K | dp3, % |
|---|---|---|---|---|---|
| Fan efficiency −1 pt | −2.1 | −0.56 | −0.11 | −0.9 | −0.38 |
| Booster efficiency −1 pt | +3.6 | +0.01 | +0.18 | +1.5 | −0.28 |
| HPC efficiency −1 pt | +11.1 | +0.04 | +0.56 | +4.5 | −0.87 |
| HPT efficiency −1 pt | +8.9 | +0.02 | −0.25 | −2.0 | −0.87 |
| LPT efficiency −1 pt | +5.6 | +1.48 | +0.28 | +2.3 | +1.01 |
| HPT capacity +1% | +2.1 | 0.00 | −0.36 | −2.9 | −1.26 |
| LPT capacity +1% | −2.0 | +1.01 | +0.36 | +2.9 | +1.29 |

Why does a worse fan *lower* the fuel flow? At fixed N1 it also loses about 1% of thrust.

## 3. Solve six cases by least squares

`gpa_cases.csv` has six engines, 20 flights each, with realistic noise (EGT ±3 K, fuel ±0.3%, N2 ±0.1%, T3 ±1.5 K, p3 ±0.3%, one sigma).
Average the flights, then solve y = H x for the seven fault sizes x with weighted least squares. Five equations, seven unknowns:
use the minimum-norm solution (`np.linalg.pinv`).

**Predict first.** Will the answer look like one clean fault?

It will not. The builder's solution gives bars of ±10 to ±90 for faults of size 1 to 1.5: some fingerprints are nearly combinations of
others, and the solver uses them to fit the noise.

## 4. Add a prior

Assume most parts are healthy: a Gaussian prior of one point (or 1%) on each fault. Minimise |W^½ (H x − y)|² + |x|² / s². Write it with
`prior=s` in `estimate()`. With s = 1 the builder's solution names the right module in five of the six cases (case 6 has two faults; the
larger one wins). Case 2, a fan fault, stays hard: its fingerprint is small and looks like a little of everything. Make the prior wider and
narrower, and watch the estimate sharpen or smear, as on the page.

## 5. Real data (optional)

NASA's C-MAPSS turbofan degradation data (Saxena, Goebel and others, "Damage propagation modeling for aircraft engine run-to-failure
simulation", NASA Ames Prognostics Center of Excellence) is free from NASA's Prognostics Data Repository. It is not redistributed here.
Take FD001, pick one engine, and plot its HPC outlet temperature and fuel-flow ratio against cycles. Fit a straight line to the first 50
cycles and say what the slope means in points of efficiency using your influence matrix.

Back to the page: c11 (deterioration and gas path analysis) and Lab > Detective.
