# E5 worked solution: make the scale tell the truth

Code: [`E5_solution.py`](E5_solution.py) (run `python solutions/E5_solution.py`). Every number below is printed by it.

## 0. Warm-up: the hidden wind

At 30 °C and 98 kPa in a 64 m² cell with a cell bypass ratio of 1.0, the page's model gives θ = 1.0521, δ = 0.9672,
an airflow of 330.0 kg/s, a breeze of **9.16 m/s** through the cell, 3.02 kN of inlet momentum the engine never gets
credit for, 0.28 kN of pressure drag, and a load-cell reading of **112.76 kN**. Corrected to a standard day that's
116.58 kN, and the cell factor is **1.0293**. A bigger, airier cell (100 m², μ 1.5) needs only 1.0229; a cramped one
(40 m², μ 0.5) needs 1.0360. The room is part of the instrument.

## 1. Correlation: the cell factor

| Run | Air | Load cell | Corrected (÷δ) | Factor (120.0 ÷ corrected) |
|---|---|---|---|---|
| 1 | 4.0 °C, 101.80 kPa | 117.28 kN | 116.73 kN | 1.0280 |
| 2 | 12.0 °C, 100.90 kPa | 115.75 kN | 116.24 kN | 1.0324 |
| 3 | 19.0 °C, 100.10 kPa | 115.20 kN | 116.61 kN | 1.0291 |
| 4 | 26.0 °C, 99.20 kPa | 114.27 kN | 116.72 kN | 1.0281 |

**Cell factor 1.029** (mean 1.0294). The runs scatter by 0.20%, so the factor itself is uncertain by about 0.10%
(standard error of four). Notice what that becomes: a **systematic** error, the same for every engine tested in this
cell until the next correlation. That's where part of the page's 0.3% systematic term comes from.

## 2. Six test points to a standard day

| Point | Day | F corrected (× 1.029) | WF corrected | N1 corrected | SFC |
|---|---|---|---|---|---|
| 1 | −2.0 °C, 102.10 kPa | 59.02 kN | 0.7141 kg/s | 3,840 rpm | 12.100 g/(kN·s) |
| 2 | 8.5 °C, 100.40 kPa | 71.29 | 0.8370 | 4,080 | 11.742 |
| 3 | 15.0 °C, 101.33 kPa | 85.74 | 0.9820 | 4,320 | 11.452 |
| 4 | 22.5 °C, 99.60 kPa | 98.65 | 1.1018 | 4,512 | 11.169 |
| 5 | 27.0 °C, 98.70 kPa | 108.72 | 1.2020 | 4,656 | 11.056 |
| 6 | 31.0 °C, 97.90 kPa | 120.26 | 1.3026 | 4,800 | 10.831 |

The raw readings came from six different days, from a frosty morning to a hot afternoon. Corrected, they fall on one
smooth line against corrected N1, and at 100% corrected speed the engine makes **120.3 kN**: it meets its 120 kN
rating. Point 6's raw reading (112.9 kN on a hot day in this cell) would have failed it.

> **Everyday version.** Your running pace on a hot, windy day isn't your "real" pace. Coaches convert to still,
> cool conditions before comparing runs. Same idea, with θ and δ.

## 3. Uncertainty of one SFC result

SFC = WF / F, with 0.5% standard uncertainty on each:

- Root-sum-square: √(0.5² + 0.5²) = **0.707%** (so ±1.41% at 95% confidence).
- Monte Carlo, 10,000 draws of both errors: **0.691%**, a difference of 0.016 percentage points, inside the 0.02% the
  exercise asked for. The small gap is the non-linearity of dividing (1 + e_W) by (1 + e_F), plus sampling noise;
  JCGM 101 is the guide that formalises when Monte Carlo is needed instead of RSS.

## 4. Can we see a 0.8% SFC improvement?

| Repeats per configuration n | u_rand | Absolute: 2·u_SFC (with 0.3% systematic) | Back-to-back: 2·√2·u_rand |
|---|---|---|---|
| 1 | 0.707 | 1.54 | 2.00 |
| 4 | 0.354 | 0.93 | 1.00 |
| 6 | 0.289 | 0.83 | 0.82 |
| **7** | 0.267 | 0.80 (not quite) | **0.76: sees it** |
| **8** | 0.250 | **0.78: sees it** | 0.71 |

- **Back-to-back** (same engine, same cell, before and after) needs **7 repeats per configuration**: the systematic
  part is identical in both and cancels in the difference.
- **Absolute** (compare with a brochure) needs **8**, and that answer *rests on an assumed 0.3% systematic term that
  can't be checked from inside one cell*. If it were really 0.4%, no number of repeats would ever do: the floor is
  2 × 0.4 = 0.8%.
- That asymmetry is most of the craft of engine testing: engineers trust differences more than absolute numbers.

Also reproduced: the page's bench values (u_rand 0.707, u_SFC 0.768, back-to-back threshold 2.00 at n = 1; 0.354,
0.464, 1.00 at n = 4; 0.204, 0.363, 0.58 for 0.3%/0.4% at n = 6).

## Common mistakes

- Dividing fuel flow by δ only. Fuel flow corrects with δ·√θ (it carries energy, which scales with temperature too).
- Applying the cell factor to fuel flow. It's a thrust correction: the cell steals push, not fuel.
- Expecting repeats to cure a systematic error. They can't; only a better reference or a back-to-back design can.

Further reading: Walsh and Fletcher, *Gas Turbine Performance* (testing chapter); SAE ARP741 (correlation) and
AIR4869 (cell design); ASME PTC 19.1; JCGM 100:2008 (GUM) and JCGM 101:2008 (Monte Carlo).
