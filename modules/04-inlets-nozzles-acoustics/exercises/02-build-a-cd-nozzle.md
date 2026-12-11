# 02 · Build a C-D nozzle (Beginner tier and Advanced tier)

From concept i4 (nozzles). The page version, with live expected tap ratios, is at `index.html#build`.

## Safety first

- Use **suction, not pressure.** The rig runs on a household or shop vacuum, so nothing is ever above atmospheric pressure.
- Do not connect printed or cardboard parts to compressed air. They can burst, and an air jet can injure eyes and skin. Compressed-air tests belong in a supervised lab with a regulator, guards, and eye and ear protection.
- Wear ear protection near a shop vac with a whistling nozzle.
- An adult should supervise younger learners.
- Don't block a vacuum's airflow for more than a minute at a time. The motor needs the air to cool.

## Tier 1 · kitchen table (Beginner): the venturi

1. Roll a cardboard or printed tube that narrows from 30 mm to a 12 mm waist, then widens again at about 5° half-angle.
2. Make three small side holes (inlet, waist and exit). Join each one with clear tubing to a U-tube of coloured water taped against a ruler.
3. Blow through it with a hair dryer on **cool**, or suck with the vacuum.
4. **What you see:** the water moves most at the waist. The narrowest point has the *lowest* pressure.
5. **Calculate:** `V = √(2·Δp/ρ)`, with `Δp = ρ_water·g·h`. For example, 100 mm of water = 981 Pa → **40 m/s**. Bernoulli is valid here because the flow is far below Mach 0.3.

## Tier 2 · supervised (Advanced): choke a nozzle with a vacuum cleaner

**Drawing**

- Material and finish: PLA, 0.1 mm layers, sanded bore.
- Inlet: bell-mouth, inlet diameter 16 mm (A/At = 4).
- Throat diameter **8.0 mm**.
- Exit diameter **10.4 mm** (Ae/At = 1.69).
- Divergent half-angle 4 to 5°, length about 15 mm.

**Pressure taps** (1 mm holes drilled square to the wall, deburred):

| Tap | Position | Diameter | A/At |
|---|---|---|---|
| T1 | inlet bell, 5 mm before the contraction | 16 mm | 4.00 |
| T2 | throat | 8.0 mm | 1.00 |
| T3 | mid-cone, about 7 mm after the throat | 9.2 mm | 1.32 |
| T4 | exit, 1 mm before the lip | 10.4 mm | 1.69 |

**Connection:** an adaptor to the vacuum hose, with an adjustable bleed hole to vary the suction.

**Sensors:** one absolute pressure sensor per tap (for example a BMP280 or MPX5100 on a microcontroller). A water column is not enough. Choking needs 47.8 kPa of suction at the throat, which is 4.9 m of water.

**Prediction:** this nozzle chokes once the back pressure falls below **0.909** of ambient. That is only about 9 kPa of suction, and a shop vac manages 15 to 20 kPa. So you can reach Mach 1 with a vacuum cleaner, if the diffuser is good.

**Measure:** close the bleed step by step and log `p/p_atm` at each tap.
- The throat ratio should fall to **0.528** and then stop falling, however hard the vacuum pulls. That plateau is choking.
- Mass flow at choke: `ṁ = 0.6847·p_atm·A*/√(R·T)` = **0.0120 kg/s** for an 8 mm throat at 20 °C (about 10 L/s).
- With more suction, the mid-cone tap drops below 0.528 (supersonic) and then recovers through a shock. Find which taps the shock sits between, and compare with the i4 solver in the page at your measured back-pressure ratio.

## Data sheet

| p_back / p_atm | Regime | T1 inlet | T2 throat | T3 mid-cone | T4 exit | Shock radius (mm) |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |

## Solution

**Expected ideal tap ratios** (p/p_atm, from the quasi-1D solver with γ 1.4):

| p_back / p_atm | Regime | T1 | T2 | T3 | T4 | Shock at r (mm) |
|---|---|---|---|---|---|---|
| 0.95 | subsonic venturi | 0.991 | 0.836 | 0.915 | 0.950 | none |
| 0.909 | just choked | 0.985 | 0.528 | 0.838 | 0.909 | 4.0 (at the throat) |
| 0.90 | shock in the cone | 0.985 | 0.528 | 0.828 | 0.900 | 4.07 |
| 0.85 | shock in the cone | 0.985 | 0.528 | 0.771 | 0.850 | 4.27 |
| 0.80 | shock in the cone | 0.985 | 0.528 | 0.712 | 0.800 | 4.44 |
| 0.60 | shock past T3 | 0.985 | 0.528 | 0.208 | 0.600 | 5.11 |

The shock reaches the mid-cone tap (r 4.6 mm) at a back-pressure ratio of about 0.72. The nozzle flows full and shock-free only below 0.574 (NPR 1.740). It is perfectly expanded at 0.127 (NPR 7.85), which a vacuum cleaner cannot reach.

**Sample measured data** (illustrative, shop vac, 21 °C):

| p_back / p_atm | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| 0.95 | 0.992 | 0.85 | 0.92 | 0.95 |
| 0.90 | 0.987 | 0.55 | 0.83 | 0.90 |
| 0.85 | 0.987 | 0.545 | 0.78 | 0.85 |
| 0.80 | 0.986 | 0.545 | 0.73 | 0.80 |

**Why the real plateau sits at 0.54 to 0.56 instead of 0.528:**
- A 1 mm tap averages over a finite length of a steep pressure gradient.
- The boundary layer narrows the effective throat and makes the sonic line curved.
- Print roughness adds losses.
- Sensor uncertainty is about ±0.1 kPa (±0.1%).

Compare shapes and trends, not the third decimal.
