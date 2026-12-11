# Exercise 1: build a turbofan, from scratch

Concepts c1 to c6 · Level: Intermediate to Advanced · About 3 to 5 hours · Needs Python 3 with `numpy` and `matplotlib`

You will write the same 17-step model the page runs, one function at a time, and check every number against the page.
The starter is `turbofan_cycle.py`. Run it after each step: `check()` stops at the first mismatch and gives a hint.
The answers are in `solutions/turbofan_cycle_solution.py`. Try each step for 20 minutes before you open it.

The engine is the page's CFM56-7B-like preset at cruise: Mach 0.8, 10,668 m, ISA, 150 kg/s total air, bypass ratio 5.3,
fan pressure ratio 1.65, booster exit 2.3, overall pressure ratio 30, turbine entry 1,430 K, 7% cooling air.
All the losses are in `DEFAULTS` and in the preset (`ep_c 0.905`, `ep_ht 0.90`). Gases: air with cp 1,004.5 J/kg K and gamma 1.4;
combustion products with cp 1,148 J/kg K and gamma 1.333; fuel 43.1 MJ/kg.

---

## Step 1. Thrust from mass flow and speeds (c1)

**Idea.** Thrust is the momentum you add to the air each second. Air arrives at flight speed and leaves at jet speed.

**Equation.** F = m_dot (V_jet − V0) for one stream; add a pressure term (p_exit − p0) A_exit if the nozzle is choked.

**Predict first.** On a test stand, 355 kg/s leaves at an average of 341 m/s. How much thrust? (Not 60 kN.)

**Check.** 121 kN. Then: in flight at 237 m/s with the same jet, how much is left?

## Step 2. ISA atmosphere and ram (given)

**Idea.** The air at 10,668 m is cold and thin; slowing it down in the intake heats and compresses it for free.

**Equation.** T2 = T0 (1 + 0.2 M²); p2 = p0 · pi_i · (1 + 0.2 M²)^3.5. `isa()` is written for you.

**Predict first.** Is T2 above or below freezing?

**Check.** T0 218.8 K, p0 23.8 kPa, V0 237 m/s, T2 247 K, p2 36.0 kPa.

## Step 3. Compressors with polytropic efficiency (c5)

**Idea.** A real compressor heats the air more than an ideal one. Polytropic efficiency is the efficiency of each small stage, and does not depend on pressure ratio.

**Equation.** T_out / T_in = PR^((gamma − 1) / (gamma · ep)); p_out = p_in · PR. Write `compressor()`.

**Predict first.** The fan, the booster (2 → 25, ratio 2.3) and the HP compressor (ratio 30 / 2.3): which adds the most temperature?

**Check.** T13 289 K (p13 59.4 kPa); T25 322 K (82.8 kPa); T3 723 K (1,079 kPa).

## Step 4. Combustor energy balance

**Idea.** Fuel energy heats the core air from T3 to T4. The products have a higher cp than air.

**Equation.** CPA · T3 + f · eta_b · LHV = (1 + f) · CPG · T4. Solve for f in `burner()`. The combustor loses 4.5% of pressure.

**Predict first.** About how many grams of fuel per kilogram of core air: 2, 20 or 200?

**Check.** f = 0.0222.

## Step 5. HP turbine from the work balance

**Idea.** The HP turbine must give exactly the work the HP compressor takes (less 1% shaft loss). The cooling air (7% of core air) skips the HPT rotor and mixes back in at station 45.

**Equation.** Work per kg of core air = CPA (T3 − T25) / eta_m. Through the rotor flows (1 − cool)(1 + f) kg. Temperature drop = work / (that flow · CPG). Pressure from the polytropic law with exponent gamma / ((gamma − 1) ep). Write `turbine_from_work()`.

**Predict first.** Will the mixing of cooling air raise or lower T45?

**Check.** T45 = 1,036 K, p45 = 268 kPa.

## Step 6. LP turbine drives the fan and the booster

**Idea.** The LP turbine turns the fan, which pushes 5.3 kg of bypass air for every kilogram of core air, and the booster.

**Equation.** Work = [BPR · CPA (T13 − T2) + CPA (T25 − T2)] / eta_m, per kg of core air.

**Predict first.** Does the LP turbine take out more or less temperature than the HP turbine?

**Check.** T5 = 776 K, p5 = 74.2 kPa.

## Step 7. Nozzles and the choking test

**Idea.** A convergent nozzle cannot go faster than sound at its throat. If the pressure ratio is above about 1.85 (1.89 for air) it chokes, and the leftover pressure pushes on the exit area.

**Equation.** Choked: T* = 2 T_t / (gamma + 1), V = sqrt(gamma R T*), p* = p_t / critical ratio. Unchoked: expand to p0. Write `nozzle()`.

**Predict first.** Are the core and bypass nozzles choked at cruise?

**Check.** Both choked. V19 = 311 m/s, V9 = 505 m/s.

## Step 8. Thrust, TSFC, the three efficiencies and the energy budget (c3, c4)

**Idea.** Put it together in `design_point()`. Use the effective jet speed V + (p − p0)/(ρ V) for kinetic energy.

**Equations.** Specific thrust = F / total air. TSFC = fuel flow / thrust. Thermal efficiency = kinetic energy added / heat released. Propulsive efficiency = F V0 / kinetic energy added. Overall = their product. Budget: thrust power, wake energy, and heat out of the tail, as shares of the fuel's energy.

**Predict first.** Of every 100 units of fuel energy, how many push the aircraft?

**Check.** Specific thrust 173.6 N s/kg; TSFC 18.87 mg/N s; eth 0.438, eprop 0.666, eo 0.292; budget 0.292, 0.146, 0.562; F 26.0 kN; fuel 0.491 kg/s; A9 0.232 m², A19 0.908 m². Then case B (the LEAP-1A-like preset in `reference_values.json`) should give TSFC 15.93: 15.6% lower.

## Step 9. Sweeps: the carpet, surprise 1, and the best fan pressure ratio (c6)

**Idea.** Run your model over a grid. Plot TSFC against specific thrust for BPR 0.5 to 15 at T4 1,300, 1,450 and 1,600 K.

**Predict first.** At fixed bypass ratio, does a hotter turbine lower the TSFC? (Case J: T4 1,300 → 1,800 K at BPR 5.3 gives TSFC 18.73 → 21.86. The thermal efficiency rises, the propulsive efficiency falls faster.)

**Then.** For each BPR find the FPR with the lowest TSFC (golden-section search). Case K: at T4 1,600 K, OPR 35, BPR 5, 8, 11, 15 give optimum FPR 2.30, 1.82, 1.59, 1.42 and TSFC 18.33, 16.93, 16.24, 15.79.

**Check.** Your carpet should look like `solutions/carpet.png` and the page's Lab > Trade-offs.

---

## Stretch

1. **Off-design (c7).** Freeze the engine (turbine throat capacities K4, K45 and nozzle areas A9, A19) and solve it at sea level static. Case D: T4 1,600 K gives 122.2 kN, BPR 5.43, 372 kg/s, TSFC 10.86. `check()` tests this if you write `off_design()`.
2. **Mixed nozzle.** Mix core and bypass before one nozzle; compare with the F135-like preset.
3. **Variable cp(T).** Replace the two constant-cp gases with a cp(T) polynomial. Exercise 2 shows why this matters.

Back to the page: concepts c1 to c6, and Lab > Engine for the live numbers.
