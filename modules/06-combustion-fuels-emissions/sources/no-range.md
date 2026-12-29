# Thermal NO: rate at phi 0.9 ÷ rate at phi 0.6 (independent)

29 December 2026. Kerosene as liquid, air 900 K, 40 bar.

**Written before the page’s new value was known to its writer.** The page counts ppm per millisecond, so the range per mole of gas is the one its check uses: 70 to 120.

## Answer
| How the rate is counted | Best value | Range I accept |
|---|---|---|
| per volume of gas (mol/cm³/s) | **77** | 60 to 100 |
| per mole of gas (how fast the ppm rise) | **92** | 70 to 120 |

A page that does not say which of the two it means: 60 to 120. "About 80 to 90 times" is safe in both. Outside 40 to 185 something is wrong, not just uncertain.

## How
Rate = 2 · k · [O] · [N2], the start of thermal NO: O + N2 → NO + N sets the pace, each N makes a second NO, nothing goes backwards yet. O and N2 are at equilibrium in the burnt gas.

- **k = 3.0 × 10⁻¹⁰ exp(−38,400/T) cm³ molecule⁻¹ s⁻¹**, 1,700 to 4,000 K, ± 0.15 in log₁₀ k. Baulch et al., J. Phys. Chem. Ref. Data 34 (2005), preferred value, data sheet for O + N2, https://srd.nist.gov/jpcrdreprint/1.1748524.pdf. Read by me.
- **T, O, N2:** NASA CEA 3.3.4 (NASA's own Python package), constant enthalpy and pressure, Jet-A(L) = C12H23 at 298.15 K, dry air. Stoichiometric fuel/air by mass from C12H23 + 17.75 O2.

| | phi 0.6 | phi 0.9 | ratio |
|---|---|---|---|
| T | 2,137 K | 2,569 K | |
| k | | | × 20.5 |
| O, mole fraction | 7.84 × 10⁻⁵ | 4.34 × 10⁻⁴ | × 5.54 |
| N2, mole fraction | 0.747 | 0.728 | × 0.975 |
| gas density, squared | | | × 0.692 |
| rate, mol/cm³/s | 1.68 × 10⁻⁵ | 1.29 × 10⁻³ | **× 76.8** |

Per mole of gas the density counts once, not squared: **× 92.3**.

**Checked a second way:** log₁₀ Kp of ½ O2 → O from CEA's own mole fractions is −2.748 at 2,137 K and −1.696 at 2,569 K. NIST-JANAF's table for O (https://janaf.nist.gov/tables/O-001.html), read between its lines, gives −2.747 and −1.695.

## What moves it
| Change | per volume | per mole |
|---|---|---|
| another published k (Monat 1979; Thielen and Roth 1984) | 76.6; 76.2 | 92.1; 91.6 |
| exp(−38,000/T), NBS Technical Note 484 | 74.4 | 89.4 |
| no NO in the gas yet when O is counted | 77.4 | 92.9 |
| fuel as gas instead of liquid | 74.7 | 89.8 |
| air 850 K; 950 K | 99.3; 60.0 | 120.1; 71.6 |
| 30 bar; 50 bar | 73.1; 79.6 | 87.6; 95.8 |
| the two flame temperatures wrong by 20 K, in opposite directions | 46 to 128 | |

- My ranges are my judgement: about ± 50 K of air temperature, or a few K in each flame temperature. For exactly 900 K and 40 bar, and this model, I expect 70 to 85 and 84 to 102.
- The ± 0.15 of k is mostly the same at both temperatures, so it mostly cancels. Taken at its worst, opposite at the two ends, it would be a factor of 2 either way (38 to 153 per volume): that is where "something is wrong" starts.

## What it is not
Not the ratio of the NO that comes out of a combustor. That needs the time in the hot gas, NO going backwards, mixing, and the extra O atoms inside the flame (more than equilibrium; I expect them to matter more at phi 0.6, which would lower the ratio). Not calculated by me.

Script: `no-range.py` beside this file; it needs `pip install cea numpy` in a folder of its own.
