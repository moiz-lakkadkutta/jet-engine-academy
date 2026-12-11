# 03 · Design challenge: size a nozzle (Advanced)

From concepts i4 and i5. The page version at `index.html#challenge` checks each answer to ±2% and morphs the 3D nozzle to your design.

## Brief

Your engine delivers **100 kg/s at 1,000 K and 300 kPa** to the nozzle (γ 1.33, R 287).

1. Find the throat area.
2. For sea-level static (pa = 101.325 kPa), find:
   - the exit area for perfect expansion
   - the exit Mach number
   - the jet velocity
   - the gross thrust
3. How much thrust would a plain convergent nozzle lose?
4. At 11 km and Mach 0.9, with the same corrected conditions (pt 105 kPa, 35 kg/s, pa 22.6 kPa), what exit area is ideal now?
5. Light the afterburner: 2,000 K, 285 kPa, 104 kg/s, γ 1.30. What are the new throat area and thrust?
6. Sketch the petal schedule: A8 and A9 against flight condition.

Hints:
- Use total temperature and total pressure in the choked-flow formula, `ṁ = Γ(γ)·pt·A*/√(R·Tt)` with `Γ = √γ·(2/(γ+1))^((γ+1)/(2(γ−1)))` (0.6726 for γ 1.33).
- For perfect expansion, `pe = pa`. Get Me from `pt/pa`, then Ae/A* from the area-Mach relation.

## Solution

1. **Throat:** A8 = ṁ·√(R·Tt)/(Γ·pt) = 100·√(287·1000)/(0.6726·300,000) = **0.2655 m²** (D8 = 0.581 m).
2. **Sea-level static:**
   - NPR = 300/101.325 = **2.96**, so **Me = 1.37**.
   - Ae/At = **1.103**, so Ae = **0.293 m²**.
   - Te = 1000·(1 + 0.165·1.37²)⁻¹, Ve = Me·√(γ·R·Te) = **739 m/s**.
   - F = ṁ·Ve = **73.9 kN**.
3. **Convergent nozzle:** the exit is choked at M 1, with pe = pt/1.85 > pa.
   - F = ṁ·V* + (pe − pa)·A8 = **73.4 kN**.
   - Loss = **0.7%**. This is why airliners skip the divergent section.
4. **11 km, Mach 0.9:**
   - NPR = 105/22.6 = **4.64**, so **Me = 1.68**, Ae/At = **1.335**.
   - The throat is unchanged (same corrected flow), so Ae = **0.354 m²**, and Ve = 856 m/s.
   - The exit must open about 21% wider than at sea level.
5. **Afterburner:** A8 = 104·√(287·2000)/(Γ(1.30)·285,000) = **0.414 m²**, ×1.56 the dry throat.
   - NPR 2.81, Me 1.34, Ae/At **1.090**.
   - Ve = **1,028 m/s**, F = **106.9 kN** (+45%).
6. **Model answer (petal schedule):**
   - The throat (A8) opens with reheat, about 1.5 to 1.6 times dry, to keep the fan and core match unchanged as Tt doubles. It is otherwise nearly constant.
   - The exit (A9) follows the NPR:
     - small Ae/At (1.0 to 1.1) at take-off and subsonic cruise
     - large Ae/At (1.3 to 1.8) at high altitude and supersonic flight, where NPR reaches 5 to 15
   - A mechanical link often ties A9 to A8. A fully variable A9 adds weight but recovers the last few percent of gross thrust.
