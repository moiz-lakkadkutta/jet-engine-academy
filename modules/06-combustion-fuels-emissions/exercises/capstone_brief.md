# Capstone: Apply it. Design the combustor for a new engine

*Graduate level · about 6 hours · deliverable: a two-page memo (use `capstone_memo_template.md`). Workbook: `08_capstone.ipynb`.*

You are the combustion lead. Three engines need a combustor concept:

| Engine | Use | Overall pressure ratio | T3 | Notes |
|---|---|---|---|---|
| **A** | Twin-aisle | 40 | 900 K | T4 1,870 K at take-off (the module's reference engine) |
| **B** | Small regional | 22 | 760 K | short, cheap, many flights a day |
| **C** | Future engine | 60 | 1,000 K | hotter and higher pressure than anything flying today |

## Part 1. Size the flame zone for engine A

Use only the equations in this module.

1. Choose the number of injectors (and say why).
2. Split the air between dome, primary jets, cooling and dilution.
3. Compute the zone equivalence ratio at take-off and at idle.
4. Estimate the liner volume from a residence time of about 5 ms.
5. Check the pressure-drop and jet-speed budget (about 3 % across the liner).
6. State the drop size (SMD) the injector must deliver so that 99 % of the fuel evaporates in the flame zone.

## Part 2. Choose rich-quench-lean or lean staged for A, B and C

Half a page each, defended with numbers:

- NOx margin to CAEP/8 (the page's **Certify it** tool in b9, or notebook 04);
- idle blowout margin, and what a throttle chop does to it (b7);
- self-ignition time at T3 and P3 from the ignition-delay table (b4, notebook 03); note what happens at 1,000 K and 60 bar;
- thermoacoustic risk and one mitigation (b10);
- contrail and soot implications (b8, b14);
- cost and weight.

## Part 3. One paragraph

What would change if the fuel were 100 % paraffinic SAF (b12, b13)? Think about aromatics and seals, soot and contrail ice crystals, density and energy per litre, and freeze point.

## How it is marked

Open the rubric and the model answers only after you have written your memo.

<details><summary><b>Rubric</b> (five criteria, 0 to 3 each)</summary>

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Correct arithmetic | missing or wrong | some numbers right | most right, units shown | all right, units and assumptions stated |
| Trade-offs named on both sides | one-sided | names a cost | costs and benefits for one engine | both sides for every engine |
| Evidence from at least three concepts | none | one concept | two | three or more, cited by idea (e.g. b4, b7, b10) |
| A risk and a mitigation | none | a risk | a risk with a vague fix | a specific risk with a specific, checkable mitigation |
| Clarity | hard to follow | readable | clear structure | a busy chief engineer could decide from page one |

12 or more: ready for a design review. 8 to 11: good, tighten the numbers. Below 8: revisit b7 to b10.
</details>

<details><summary><b>Model answers</b></summary>

**Part 1 (engine A).** FAR from the energy balance about 0.030 (phi 0.44), fuel about 2.6 kg/s. 18 injectors (about 143 g/s each) give a swirl cup every 20 degrees on a mean radius near 400 mm, which keeps the flames overlapping for light-round. A typical split: dome 20 %, primary jets 20 %, cooling 28 %, dilution 32 %. Flame zone (dome plus half the primary jets, about 30 % of the air): phi about 1.5 at take-off and about 0.55 at idle, comfortably above a lean blowout near 0.45. Liner volume for 5 ms: rho about 7 kg/m3 at 2,000 K and 40 bar, so V = 84.8 × 0.005 / 7 ≈ 0.06 m3 (60 to 70 litres). Jet speed through 3 % pressure drop: U = sqrt(2 × 1.2e5 / 15.5) ≈ 124 m/s. SMD below about 25 to 30 µm so the largest tenth of the drops (about 2.5 times SMD) still evaporates in the 2 ms flame zone: this needs an airblast atomiser.

**Part 2.**
- **A:** either works. Lean staged gives the larger NOx margin (roughly 70 % versus 50 % to CAEP/8) at the cost of staging complexity, a pilot for idle and chop, and a higher thermoacoustic risk (mitigate with Helmholtz dampers and fuel staging that shifts the flame delay). Self-ignition margin at 900 K, 40 bar is about 2.3 times a 0.2 ms premixer: acceptable but not generous.
- **B:** RQL. Robust, cheap, short, tolerant of fast throttle changes; the lower pressure (22) makes NOx easier (the CAEP/8 line is about 39 g/kN there and the NOx rate falls with pressure), and a simple rich front is easy to light and hard to blow out.
- **C:** lean staged is squeezed by self-ignition: the fuse at 1,000 K and 60 bar falls to a few tenths of a millisecond and toward 0.1 ms in hot pockets, so a conventional premixer is not safe. The answer is lean direct injection with very short mixing lengths, or RQL with a very fast quench. Either way NOx is the hard constraint, because flame temperatures and pressure both rise.

**Part 3.** Paraffinic SAF has almost no aromatics: much less soot (fewer, larger contrail ice crystals, so shorter-lived and less warming contrails), but seals that rely on aromatic swelling may leak, so blends are capped at 50 % today. It is slightly less dense (about 757 versus 800 kg/m3), so about 5 % less energy per litre and a few percent more volume for the same mission; higher energy per kilogram; a lower freeze point. Life-cycle CO2 depends on the pathway, from about 10 to about 70 g CO2e/MJ against about 89 for fossil Jet A.
</details>
