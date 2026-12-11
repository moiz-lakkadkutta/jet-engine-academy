# Jet engine knowledge tree: the physics pass

Design spec for putting a real cycle model behind "One Breath", and for letting the learner see and feel it.

- Reference model: `knowledge-tree/src/physics-model.js` (moved from `design/`; gas properties, atmosphere and flow relations now come from the shared `kit/physics/gas.js`) (plain JS, pure functions, 82 self-tests pass: `node physics-model.js`).
- Source read for this spec: `/home/user/v5/src` as of the accuracy and teardown pass. Nothing in the source was edited.
- Priorities are marked **P0** (the page is wrong without it), **P1** (what makes it the best in the world), **P2** (after that).

---

## 0. The decisions, in one place

| # | Decision | Why |
|---|---|---|
| D1 | **One model drives every number, colour and speed on the page.** `tempAtStop`, `presAtStop`, `CORE_KN`, the rpm and fuel formulas all become reads of one solved operating point. | Today a learner who compares two readouts can catch the page out. After this pass they cannot: mass, energy and shaft power balance to 1 part in a million. |
| D2 | **Engine size stays at about 300 kN, not 130 kN.** The brief asked for a 130 kN class design point, but the page's copy describes a GEnx-size engine: a fan about 3 m across, more than a tonne of air a second, 2,600 and 10,500 rpm, 3 litres of fuel a second. Those four facts are only true together at about 300 kN. The model's size is one constant (`W2`). Setting `W2: 449` gives 130 kN with every temperature, pressure, speed and efficiency unchanged; section 3.3 lists the copy that would then have to change. **Owner to confirm.** | Keeping the copy true costs nothing. Shrinking the engine means rewriting the inlet, fan, shafts and control copy, and the fan would no longer be supersonic at 2,600 rpm. |
| D3 | **Take-off combustor exit temperature is 1,873 K (1,600 °C)**, not 1,850 K. | The page already says 1,600 °C in five places and on the rail. 1,873 K is inside "about 1,850 K" and makes the live readout agree with the prose exactly. |
| D4 | **Off-design is solved, not interpolated.** The nozzle areas and turbine flow capacities are frozen at the design point and the model finds the operating point that fits them (4 equations, Newton). No component maps. | It is the smallest method that gets the counter-intuitive behaviour right for the right reason: bypass ratio rises when you throttle back, the core shaft holds its speed while the fan shaft drops, the bypass nozzle chokes at cruise and not on the runway. |
| D5 | **The lever asks for a rating (a combustor exit temperature); the FADEC trims it at two limits**: gas temperature and corrected fan speed. | It is what the Control stop already claims, and it produces flat rating on cold days and thrust loss on hot days for free. |
| D6 | **Two places for physics, and only two.** A small **Physics card** at every stop (one figure, one surprise, the equation behind it), and one **Physics bench** opened from a top-bar pill (Cycle, Thrust, Energy, Blades, What if). Nothing new floats over the engine. | Spec section 1.3 and 3.5: the engine stays the hero. |
| D7 | **A flight-condition switch, "Runway" or "35,000 ft", lives with the thrust lever.** | Half of the surprises (cruise thrust is a seventh of take-off, the engine is 0% efficient standing still, ram drag) need it. |
| D8 | **What-if is a design lab, not a throttle.** Its sliders design a new engine at cruise with a fresh design-point calculation, compared against the baseline. | Design-point maths always converges, runs in 0.01 ms, and is how real engines are actually traded. An infeasible design is itself a lesson ("the core runs out of energy"). |

---

## 1. The physics model

### 1.1 What it is

A 0-D (station by station) thermodynamic model of a separate-flow, two-spool turbofan. Gas properties vary with temperature and with fuel-air ratio. It runs in two modes that share one function (`pass`):

- **Design**: pressure ratios, bypass ratio, mass flow and T4 are given. One pass, no iteration. Output includes the hardware: nozzle areas `A8`, `A18` and turbine capacities `Q41`, `Q45`.
- **Off-design**: the hardware is fixed. Given a flight condition and T4, Newton finds fan pressure ratio, bypass ratio, HP compressor pressure ratio and mass flow.

### 1.2 Stations

| Station | Where | Page stop that shows it |
|---|---|---|
| 0 | Outside air, static | Inlet ("outside") |
| 2 | Fan face (after ram and inlet loss) | 1 Inlet |
| 13 / 18 | Fan exit, bypass side / bypass nozzle exit plane | 2 Fan |
| 21 / 24 / 25 | Fan root exit / booster exit / HP compressor face | Rail knot between Fan and Compressor |
| 3 | HP compressor exit | 3 Compressor |
| 4 | Combustor exit | 4 Combustor |
| 41 | HP turbine rotor inlet, after vane cooling air has mixed in | Physics card, Turbine |
| 44 / 45 | HP turbine exit / LP turbine inlet, after blade and disc cooling air | Rail knot inside Turbine; FADEC "EGT" |
| 5 | LP turbine exit | 5 Turbine |
| 8 (9) | Core nozzle exit plane (fully expanded jet) | 6 Nozzle |

### 1.3 Gas model

```
R = 287.05 J/kg/K (held constant; it moves < 0.1% with fuel-air ratio)
z = T / 1000
cpA(z) = sum A_i z^i   (dry air)            A = 0.992313, 0.236688, -1.852148, 6.083152, -8.893933, 7.097112, -3.234725, 0.794571, -0.081873
cpB(z) = sum B_i z^i   (kerosene products)  B = -0.718874, 8.747481, -15.863157, 17.254096, -10.233795, 3.081778, -0.361112, -0.003919
cp(T, f)  = 1000 * [cpA + f/(1+f) * cpB]                    J/kg/K   (f = fuel-air ratio of the gas)
h(T, f)   = 1e6  * [int cpA dz + f/(1+f) * int cpB dz]      J/kg     (term by term: A_i z^(i+1)/(i+1))
phi(T, f) = 1000 * [A_0 ln z + sum_{i>=1} A_i z^i / i + f/(1+f) * (same with B)]    J/kg/K
gamma = cp / (cp - R)
T from h, and T from phi: Newton, T -= (h(T) - h*)/cp   and   T -= (phi(T) - phi*) T/cp
```

Polynomials are Walsh and Fletcher's, valid 200 to 2,000 K. Checked: cp(air, 288 K) = 1,003; cp(air, 1,000 K) = 1,141; gamma(products, 1,700 K) = 1.286.

`phi` is the entropy function: `ds = d(phi) - R d(ln P)`. Every compression and expansion uses it, so there is no "cold gamma, hot gamma" switch anywhere.

Fuel: LHV = 43.1 MJ/kg at 298.15 K, density 0.80 kg/L.

### 1.4 Component equations (this is `pass()`)

```
ATMOSPHERE (ISA + dT)       alt <= 11 km: T = 288.15 - 0.0065 alt,  P = 101325 (T/288.15)^5.2559
                            above:        T = 216.65,               P = 22632 exp(-g (alt - 11000) / (R 216.65))
FLIGHT       V0 = M0 sqrt(gamma R T0);  h(Tt0) = h(T0) + V0^2/2;  Pt0 = P0 exp[(phi(Tt0) - phi(T0)) / R]
INLET        T2 = Tt0;  P2 = piInlet * Pt0
SPLIT        W13 = W2 * BPR/(1+BPR);  W21 = W2 - W13

COMPRESS(T1, P1, pr, e)     phi(T2) = phi(T1) + R ln(pr) / e;   dh = h(T2) - h(T1)         (e = polytropic efficiency)
  fan, bypass side          2 -> 13   pr = FPR,      e = eFan
  bypass duct               P18 = piBypass * P13
  fan root                  2 -> 21   pr = FPRroot,  e = eFanRoot
  booster                   21 -> 24  pr = BoostPR,  e = eBooster;   P25 = piICD * P24
  HP compressor             25 -> 3   pr = piHPC,    e = eHPC
  off-design only: the core side of the LP shaft does work in fixed ratio to the bypass side
     dh(root) = kRoot * dh(fan),  dh(booster) = kBoost * dh(fan),  then  P_out = P_in exp[e (phi(T_out) - phi(T_in)) / R]

BLEEDS at station 3         Wngv = coolNGV * W21;  Wrot = coolRotor * W21;  Wcab = bleedCabin * W21
                            W31 = W21 - Wngv - Wrot - Wcab          (air through the flame tube)

COMBUSTOR    energy balance, enthalpies referenced to 298.15 K (hA = air, hB = the B polynomial's integral)
             f4 = [hA(T4) - hA(T3)] / [etaBurner * LHV - hA(T4) - hB(T4)]
             Wf = f4 * W31;  W4 = W31 + Wf;  P4 = piBurner * P3

MIX (vane cooling)          W41 = W4 + Wngv;  f41 = Wf / (W41 - Wf);  h(T41, f41) = [W4 h(T4, f4) + Wngv h(T3)] / W41;  P41 = P4
HP TURBINE   power balance  dhHPT = (W21 * dhHPC + powerOfftake) / (etaMechHP * W41)
EXPAND(T1, P1, dh, e, f)    h(T2) = h(T1) - dh;   P2 = P1 exp[(phi(T2) - phi(T1)) / (e R)]
             41 -> 44 with e = eHPT
MIX (blade, disc cooling)   W45 = W41 + Wrot;  h(T45, f45) = [W41 h(T44, f41) + Wrot h(T3)] / W45;  P45 = piITD * P44
LP TURBINE   power balance  dhLPT = [W13 dh(fan) + W21 (dh(root) + dh(booster))] / (etaMechLP * W45)
             45 -> 5 with e = eLPT;   P8 = piTailpipe * P5,  T8 = T5

NOZZLE(Tt, Pt, p0, f)       sonic state: solve 2 [h(Tt) - h(Ts)] = gamma(Ts) R Ts;   p* = Pt exp[(phi(Ts) - phi(Tt)) / R]
             if p* > p0: CHOKED.   exit M = 1, p_exit = p*, V = sqrt(gamma R Ts)
             else:                 phi(Ts) = phi(Tt) - R ln(Pt/p0),  p_exit = p0,  V = sqrt(2 [h(Tt) - h(Ts)])
             rho = p_exit / (R Ts);   flow per area = rho V;   jet speed used for thrust = Cv * V

THRUST       F = [W8 V9 + A8 (p9 - p0)] + [W18 V19 + A18 (p19 - p0)] - (W2) V0
                  core momentum   core pressure   bypass momentum   bypass pressure     ram drag
             (ram drag is charged to air only: W8 - Wf for the core, W18 for the bypass)
FUEL, TSFC   TSFC = Wf / F           reported in g/(kN s)
ENERGY       V9e = (core gross thrust)/W8,  V19e likewise              (fully expanded equivalent speeds)
             jet power  Pj = 1/2 W8 V9e^2 + 1/2 W18 V19e^2 - 1/2 W2 V0^2
             thermal efficiency    = Pj / (Wf LHV)
             propulsive efficiency = F V0 / Pj
             overall efficiency    = F V0 / (Wf LHV)   = thermal x propulsive (tested to 1e-9)
SPEEDS       N1 = N1des sqrt(dh(fan)/dh(fan)_design);  N2 = N2des sqrt(dhHPC/dhHPC_design)
             corrected: n1c = n1 / sqrt(T2/T2_design);  n2c = n2 / sqrt(T25/T25_design)
```

### 1.5 Off-design (this is `offDesign()`)

```
Frozen from the design point:  A8, A18, Q41 = W41 sqrt(T41)/P41, Q45 = W45 sqrt(T45)/P45, prLPT_design, kRoot, kBoost
Given:     flight condition, T4
Unknowns:  u = ln [FPR - 1, BPR, piHPC, W2]
Residuals: r1 = ln( W41 sqrt(T41)/P41 / Q41 )                                    HP turbine vanes stay choked
           r2 = ln( W45 sqrt(T45)/P45 / [Q45 * S(prLPT)/S(prLPT_design)] )        S(pr) = sqrt(1 - 1/pr^2), Stodola's ellipse
           r3 = 1 - A8  * (rho V)_core   / W8                                     core nozzle passes its flow
           r4 = 1 - A18 * (rho V)_bypass / W18                                    bypass nozzle passes its flow
Newton:    4x4 Jacobian by forward differences (step 1e-6), Gaussian elimination, step capped at 0.25 in any
           log-variable, halve the step until the residual does not grow. Converged at max|r| < 1e-9.
           If a nozzle's total pressure falls below ambient during the search, its flow is returned negative
           (the same formula run backwards), so the residual stays smooth and signed and Newton climbs out.
Outer:     efficiency droop needs the speeds, the speeds need the solution: repeat (at most 6 times, usually 2)
           until n1c and n2c move by less than 2e-5.
Droop:     e = e_design * (1 - 0.5 (1 - nc)^2), LP components with n1c, HP compressor with n2c. The one empirical term.
```

Continuation makes it robust: `buildTable(engine, condition)` first walks from the design condition to the new flight condition in 8 steps at constant T4/T2, then sweeps T4 from the top rating down to idle in 48 steps, each starting from its neighbour (2 to 4 Newton steps each, 25 ms for the whole table). Every row of every table tested converges.

### 1.6 The lever and the FADEC (`leverT4`, `run`)

| Lever | Detent | Request |
|---|---|---|
| 0 | Idle | T4 = 3.0 x T2 (864 K on the runway) |
| 60 | Cruise | T4 = 1,500 K |
| 85 | Climb | T4 = 1,720 K |
| 100 | Take-off | T4 = 1,873 K |

Linear in T4 between detents. Then two limits, as a real FADEC applies them:

1. **Gas temperature**: T4 never above 1,873 K.
2. **Fan speed**: corrected fan speed n1c never above 106% of design. This is what caps the engine at altitude (lever 100 at cruise gives 1,721 K, "limited by fan speed") and on cold days.

`run()` returns the point plus `limit: 'gas temperature' | 'fan speed' | null`. The Control stop shows it.

### 1.7 Baseline engine

Design point: sea level, standing still, ISA (15 °C), take-off rating.

| Parameter | Value | Parameter | Value |
|---|---|---|---|
| Air mass flow W2 | 1,060 kg/s | Polytropic efficiency: fan (bypass) | 0.915 |
| Bypass ratio | 9.0 | fan root, booster | 0.90, 0.90 |
| Fan pressure ratio (bypass side) | 1.55 | HP compressor | 0.895 |
| Fan root x booster | 1.38 x 1.70 | HP turbine (cooled) | 0.87 |
| HP compressor pressure ratio | 17.31 (falls out of OPR) | LP turbine | 0.91 |
| Overall pressure ratio P3/P2 | 40 | Pressure kept: inlet, bypass duct | 0.997, 0.985 |
| Combustor exit T4 | 1,873 K (1,600 °C) | duct to HPC, combustor | 0.985, 0.95 |
| Vane cooling air | 10.5% of core flow | between turbines, tailpipe | 0.995, 0.99 |
| Blade and disc cooling air | 9.5% of core flow | Combustion efficiency | 0.999 |
| Cabin bleed, power offtake | 0, 0 (test stand) | Mechanical efficiency, each shaft | 0.995 |
| N1, N2 at design | 2,600, 10,500 rpm | Nozzle velocity coefficients | 0.995 |
| Fan tip radius, hub/tip | 1.41 m, 0.30 | Fan-speed limit n1c | 1.06 |

Hardware the design implies: core nozzle 0.573 m², bypass nozzle 2.890 m².

### 1.8 Validated station tables (output of `node physics-model.js`)

**Take-off: sea level, standing still, ISA, lever 100**

| Stn | T (K) | T (°C) | P (kPa) | P / outside | W (kg/s) | Fuel-air |
|---|---|---|---|---|---|---|
| 0 | 288.1 | 15 | 101.33 | 1.00 | 1,060.0 | 0 |
| 2 | 288.1 | 15 | 101.02 | 1.00 | 1,060.0 | 0 |
| 13 | 330.4 | 57 | 156.58 | 1.55 | 954.0 | 0 |
| 18 | 330.4 | 57 | 154.23 | 1.52 | 954.0 | 0 |
| 21 | 319.2 | 46 | 139.41 | 1.38 | 106.0 | 0 |
| 25 | 377.6 | 104 | 233.44 | 2.30 | 106.0 | 0 |
| 3 | 899.6 | 626 | 4,040.8 | 39.88 | 106.0 | 0 |
| 4 | 1,873.2 | 1,600 | 3,838.8 | 37.89 | 87.4 | 0.0304 |
| 41 | 1,772.6 | 1,499 | 3,838.8 | 37.89 | 98.5 | 0.0269 |
| 45 | 1,267.9 | 995 | 793.7 | 7.83 | 108.6 | 0.0243 |
| 5 | 881.9 | 609 | 150.2 | 1.48 | 108.6 | 0.0243 |
| 8 | 881.9 | 609 | 148.7 | 1.47 | 108.6 | 0.0243 |

Thrust 306.6 kN (bypass 85%, core 15%). Fuel 2.576 kg/s (3.22 L/s). TSFC 8.40 g/kN·s. Specific thrust 289 N·s/kg. Core jet 428 m/s at 528 °C, bypass jet 273 m/s at 20 °C. Neither nozzle choked (pressure ratios 1.47 and 1.52, critical 1.87 and 1.89). LP shaft 50.0 MW, HP shaft 58.7 MW, fuel 111.0 MW. Jet power 45.4 MW (thermal efficiency 40.9%), propulsive efficiency 0.

**Cruise: 35,000 ft, Mach 0.8, ISA, lever at the Cruise detent**

| Stn | T (K) | T (°C) | P (kPa) | P / outside | W (kg/s) | Fuel-air |
|---|---|---|---|---|---|---|
| 0 | 218.8 | -54 | 23.84 | 1.00 | 395.1 | 0 |
| 2 | 246.9 | -26 | 36.25 | 1.52 | 395.1 | 0 |
| 13 | 276.8 | 4 | 52.15 | 2.19 | 360.7 | 0 |
| 18 | 276.8 | 4 | 51.37 | 2.15 | 360.7 | 0 |
| 21 | 268.9 | -4 | 47.32 | 1.98 | 34.4 | 0 |
| 25 | 310.3 | 37 | 73.01 | 3.06 | 34.4 | 0 |
| 3 | 734.4 | 461 | 1,165.7 | 48.89 | 34.4 | 0 |
| 4 | 1,500.0 | 1,227 | 1,107.4 | 46.45 | 28.1 | 0.0224 |
| 41 | 1,419.5 | 1,146 | 1,107.4 | 46.45 | 31.8 | 0.0198 |
| 45 | 1,000.4 | 727 | 226.9 | 9.52 | 35.0 | 0.0179 |
| 5 | 672.0 | 399 | 40.36 | 1.69 | 35.0 | 0.0179 |
| 8 | 672.0 | 399 | 39.96 | 1.68 | 35.0 | 0.0179 |

Thrust 40.1 kN = gross 133.8 kN minus ram drag 93.8 kN (bypass 83%, core 17%). Bypass nozzle choked: 9.5 kN of its thrust is pressure, not momentum. Fuel 0.615 kg/s. **TSFC 15.36 g/kN·s.** BPR 10.48, FPR 1.439, OPR 32.2. N1 2,185 rpm (84%), N2 9,355 rpm (89%). Jets 429 and 303 m/s against a flight speed of 237 m/s. Thermal 44.0%, propulsive 81.5%, overall 35.8%. Fuel power 26.5 MW: 9.5 MW pushes the aircraft, 2.2 MW is left in the wake, 14.9 MW leaves as heat.

**Two more points the UI uses**

| Point | Thrust | T4 | OPR | BPR | FPR | N1 | N2 | Fuel | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Top of climb (35,000 ft, M 0.8, lever 100) | 65.7 kN | 1,721 K | 46.5 | 8.66 | 1.628 | 98% | 96% | 1.015 kg/s | Limited by fan speed. Both nozzles choked. TSFC 15.46. Compressor exit is 70.6x outside pressure. |
| Ground idle (lever 0) | 8.4 kN (2.7%) | 864 K | 4.4 | 9.4 | 1.031 | 30% (772 rpm) | 58% (6,079 rpm) | 0.137 kg/s (0.17 L/s) | T3 206 °C, turbine exit 308 °C. |

**Lever sweep, runway**

| Lever | T4 (K) | Thrust (kN) | % | N1 (rpm) | N2 (rpm) | Fuel (L/s) | T3 (°C) | OPR | T5 (°C) | Core jet (m/s) | Bypass jet (m/s) | Air (kg/s) | BPR |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 864 | 8 | 3 | 772 | 6,079 | 0.17 | 206 | 4.4 | 308 | 50 | 46 | 180 | 9.4 |
| 20 | 1,076 | 38 | 12 | 1,161 | 7,534 | 0.41 | 312 | 8.7 | 355 | 96 | 100 | 383 | 11.4 |
| 40 | 1,288 | 84 | 28 | 1,545 | 8,500 | 0.79 | 399 | 14.1 | 413 | 153 | 148 | 566 | 11.4 |
| 60 | 1,500 | 149 | 49 | 1,930 | 9,295 | 1.39 | 482 | 21.3 | 475 | 230 | 195 | 749 | 10.8 |
| 85 | 1,720 | 236 | 77 | 2,332 | 10,027 | 2.33 | 567 | 31.4 | 548 | 337 | 243 | 937 | 9.8 |
| 100 | 1,873 | 307 | 100 | 2,600 | 10,500 | 3.22 | 627 | 40.0 | 609 | 428 | 273 | 1,060 | 9.0 |

**Outside temperature, runway, lever 100**

| Day | Limit that bites | T4 (K) | Thrust (kN) |
|---|---|---|---|
| ISA -30 | fan speed | 1,785 | 352 |
| ISA -20 | fan speed | 1,847 | 352 |
| ISA -10 | gas temperature | 1,873 | 335 |
| ISA | gas temperature | 1,873 | 307 |
| ISA +15 | gas temperature | 1,873 | 268 |
| ISA +25 | gas temperature | 1,873 | 245 |
| ISA +35 | gas temperature | 1,873 | 224 |

### 1.9 Validation targets (the model must stay inside these)

| Quantity | Target (public figures for engines of this class) | Model | Test window |
|---|---|---|---|
| Cruise TSFC | 15 to 16 g/kN·s | 15.36 | 14.5 to 16.2 |
| Take-off TSFC | 7.5 to 8.5 g/kN·s | 8.40 | 7.3 to 8.6 |
| Take-off thrust | about 300 kN at 1,060 kg/s | 306.6 kN | 295 to 330 |
| Cruise thrust / take-off thrust | 0.13 to 0.20 | 0.131 | 0.12 to 0.20 |
| Bypass share of take-off thrust | 80 to 87% | 85% | 75 to 90% |
| Take-off fuel | about 3 L/s | 3.22 | 2.7 to 3.4 |
| Compressor exit, take-off | 620 to 680 °C | 626 °C | 610 to 680 |
| Turbine entry to exit drop | about 1,000 °C | 991 °C | (via T5) |
| Jets at take-off | core about 400 m/s, bypass under 300 | 428, 273 | 360 to 450, 230 to 300 |
| Cruise efficiencies | thermal 44 to 50%, propulsive 75 to 82%, overall 34 to 38% | 44.0, 81.5, 35.8 | see tests |
| Idle | N1 20 to 30%, N2 about 60%, fuel 5 to 10% of take-off | 30%, 58%, 5.3% | 18 to 35, 55 to 72, 4 to 12 |
| Fan tip relative Mach, take-off | 1.2 to 1.4 | 1.27 | 1.15 to 1.45 |

### 1.10 Unit tests (all in `selfTest()`, 82 checks)

| Group | Checks | Tolerance |
|---|---|---|
| Gas model | cp and gamma at four states; `TofH`, `TofPhi` round trips; ISA at 35,000 ft (218.81 K, 23,842 Pa) | cp ±3 J/kg/K; round trip 1e-4 K |
| Design = off-design | The solver run at the design condition returns the design thrust | 1e-6 relative |
| Take-off point | 11 checks from 1.9, plus "neither nozzle choked", "propulsive efficiency is 0" | windows above |
| Cruise point | TSFC, thrust ratio, T4, BPR above design, OPR, bypass choked, three efficiencies, overall = thermal x propulsive, mass-flow ratio, top of climb limited by fan speed | windows above; identity 1e-9 |
| Conservation, at take-off, cruise, idle and lever 60 | core mass balance; HP shaft power balance; LP shaft power balance; whole-engine first law (fuel heat in = enthalpy out, referenced to 298 K); solver converged | 1e-6 kg/s; 1e-6; 1e-6; 2e-4; flag |
| Behaviour | idle thrust, N1, N2, fuel; thrust, N1 and OPR rise monotonically with T4 across the table; N2% is never below N1% | windows; exact |
| What-if truths | 12 checks: see section 2.6 experiments, each asserted with its direction and size | windows |
| Views | entropy rises on every compress, burn and expand leg; energy flow sums to fuel power; fan Mach numbers; turbine loading; `view()` shape and the 1,600 °C readout | exact or windows |
| Ambient | ISA +25 loses 20% thrust; ISA -20 is held by the fan-speed limit | 0.72 to 0.92; flag |
| Speed | one lever evaluation under 2 ms (measured 0.25); one table under 120 ms (measured 25) | budget |

### 1.11 What is approximated, said honestly (this text feeds the "Real vs simplified" notes, section 3.2)

- **No compressor or turbine maps.** Efficiencies are constant along the working line apart from one droop term. Real efficiencies sag more at low power, so the model's idle is too cool (combustor exit 591 °C against a real 750 or so) and too thrifty. Above about 40% lever it is within a few per cent.
- **No variable vanes or bleed valves.** The real engine needs both to get to idle without stalling. The model reaches idle because it has no stall.
- **Shaft speed is inferred** from "work goes as blade speed squared". It is a good rule on the working line and not a measurement.
- **The LP turbine's capacity follows an ellipse**, the HP turbine's vanes are assumed choked at every power.
- **Cooling air** is a fixed 20% of core flow, all taken from the compressor exit, returned in two places. Real engines take it from several stages.
- **The rating corner is at ISA.** Real engines hold full thrust up to about ISA +15. Ours loses thrust on any day warmer than 15 °C. (P2: move the corner.)
- **No installation effects**: no nacelle drag, no cabin bleed, no generator load (both are parameters, set to zero).
- **Steady state only.** The lever's half-second ease is animation, not spool inertia.

### 1.12 API (as exported by `physics-model.js`)

```js
JetPhysics.design(params?, cond?)            // -> engine { p, cond, hw, x, st, perf, cyc, ok }
JetPhysics.buildTable(engine, cond, n = 49)  // -> { rows: [point...], T2, T4min, T4maxSolved }   25 ms
JetPhysics.run(engine, cond, lever, table)   // -> point + { lever, limit }                        0.25 ms
JetPhysics.offDesign(engine, cond, T4, guess?)
JetPhysics.view(point)       // { stops[6]: {T °C, P x outside, V}, coreKnots[10] °C, bypassKnots[3] °C, outsideC }
JetPhysics.diagram(point)    // T-s and p-v: { nodes, legs[{from,to,kind,pts[{T,P,s,v}]}], bypass, bypassNodes }
JetPhysics.energyFlow(point) // fuel, shaftHP, shaftLP, fanToBypass, jetKE, thrustPower, wakeKE, exhaustHeat, keCore, keByp
JetPhysics.triangles(point, span = 0.7)   // { fan: {U, Cx, W1, beta1, W2, beta2, dCt, Mrel, MrelTip, phi, psi}, hpt: {...} }
JetPhysics.whatIf(params, cond, autoFPR)  // design-point engine + { feasible, why }
JetPhysics.asDesign(point)   // parameters that make a design calculation reproduce a solved point (the what-if baseline)
JetPhysics.bestFPR(params, cond)          // golden-section search for minimum TSFC, 0.75 ms
JetPhysics.CONDS.takeoff | .cruise ;  JetPhysics.BASE ;  JetPhysics.selfTest(verbose)
point.perf: F, Fg, ram, core{mom,pres,ram,gross,net}, byp{...}, V0, V9, V19, Wf, fuelLps, far, tsfc, specThrust,
            bpr, fpr, opr, W2, T4, T41, T45, etaThermal, etaProp, etaOverall, N1, N2, n1, n2, n1c, n2c,
            coreChoked, bypChoked, nprCore, nprByp, M9, M19, Ts9, Ts19, powerLP, powerHP, fuelPower, velRatio
```

---

## 2. How learners see and feel it

### 2.1 Principles for this pass

1. **Every number on the page is a read of the same solved point.** No constant survives in the UI that the model also computes.
2. **Feel first, name second, equation last.** Each idea is offered as something to do (move the lever, drag a slider), then a sentence with a live number, then an everyday likeness, then the equation for those who want it.
3. **Surprise is the hook.** Each stop and each bench tab leads with the one thing most people get wrong.
4. **The engine stays the hero.** Physics lives in two containers (D6). Nothing new is placed over the model.
5. **Levels, not modes.** Equation reveals carry the existing level tags (`LV`: Beginner, Intermediate, Advanced, Graduate, PhD). The profile (`new`, `student`, `research`) decides which are open by default. Nothing is hidden from anyone.

### 2.2 P0: wire the model into what already exists

State added to `S`: `cond: 'takeoff' | 'cruise'` (persist `jet-tree-cond`), `phys: null | 'cycle' | 'thrust' | 'energy' | 'blades' | 'whatif'`, `pcard: boolean`, `units: 'plain' | 'eng'`.

One object, `PH`, owns the engine, one table per flight condition (built lazily, cached) and the current point:

```js
PH.at(lever)   // interpolates the cached table in T4 after applying the two limits. No solve, no allocation. Used every frame.
PH.pt          // PH.at(APP.thS): the eased point everything draws from
PH.ref         // the take-off point of the baseline (for "% of take-off")
```

| What exists today | Becomes | Notes |
|---|---|---|
| `tempAtStop(i, th)`, `presAtStop(i, th)` (01-core) | `PH.at(th).stops[i].T` and `.P` (from `view()`) | Same signatures, so the rail, deltas, colours and announcements keep working. Stop 6 (nozzle) shows the core jet's static temperature and exit-plane pressure. |
| Readouts, stops 1 to 6: two numbers | Two numbers plus one **signature number** per stop (table below) | Wide and pane show three. Phone shows the first two in the line; the third leads the Physics card. |
| Readouts, Shafts: `2600 * (0.25 + 0.75 th)` | `perf.N1`, `perf.N2`, rounded to 50 rpm | Idle becomes about 750 and 6,100. |
| Readouts, Control: "Thrust setting %", fuel `0.25 + 2.75 th^1.3` | Thrust in kN with "% of take-off"; fuel in L/s (`perf.fuelLps`); a third line: "Held by: gas temperature" or "fan speed", or blank | |
| `CORE_KN` constants and `15 + (T - 15) * k` (02-geom, GLSL in 04-build) | `view().coreKnots` and `bypassKnots` | The x positions stay. The ten temperatures become a uniform `uKn[10]` and `uBy[3]`, written when the point changes by more than 1 °C. `U.k` is retired. The bypass stream now cools as it leaves (57 °C to 20 °C at take-off), which heat view shows for free. |
| Temperature ramp `tOfT` | Unchanged | Below 15 °C clamps to cold blue. At cruise the inlet air is -26 °C, the bypass jet -43 °C. |
| Rail curve (06-ui `updateRail`): `T/1600`, `(P - 1)/39` | Same shapes from the model. Pressure axis top is 40 on the runway, 72 at altitude; the switch animates over 400 ms | Peak labels become live: "40x pressure", "1,600 °C". |
| Rotor spin: `(.22 + .78 th)` on both | LP: `0.55 * perf.n1` rev/s. HP: `1.7 * perf.n2` rev/s | At idle the fan turns at 30% while the core holds 58%: "the core shaft always leads" becomes visible. Spin stays slowed for the eye and the ratio stays 3.1 to 1, not the true 4.0 (say so in the Shafts note). |
| Ribbon speed: `0.10 + 0.32 * uTh` | Three uniforms: `uVin = Cx/430`, `uVby = V19/430`, `uVco = V9/430`; speed = `0.10 + 0.42 * u` blended along x | At cruise the inflow visibly rushes (237 m/s flight speed). At idle everything crawls. |
| Flame and liner glow: `.12 + .88 th^2` | `.12 + .88 * sqrt(Wf / Wf_takeoff)`; flame colour from the ramp at T4 | Idle 0.32, cruise detent on the runway 0.70. |
| Plume length and opacity | Core plume length scales with `V9/430`, bypass with `V19/430`. When a nozzle is choked, add two faint shock-diamond bands to that plume (P1) | Choking becomes something you can see. |
| Lever `aria-valuetext` "Take-off, 100 percent" | "Take-off, 100 percent, 307 kilonewtons" | |
| Lever announcement (09-main `say`) | Unchanged wording, model numbers | |
| 2D fallback section (03-section) | Same `PH` reads for colours and readouts | The model has no WebGL dependency. |
| XPARTS facts ("About 10,500 rpm", "Core jet about 400 m/s") | Read from `PH.ref` and rounded | Keeps the teardown and the tour consistent for any future retune. |

**Signature number per stop**

| Stop | Third readout | Take-off | Idle | Cruise |
|---|---|---|---|---|
| Inlet | Air swallowed | 1,060 kg/s | 180 | 395 |
| Fan | Share of thrust from the fan stream | 85% | 90% | 83% |
| Compressor | Power to drive it | 59 MW | 3 MW | 15 MW |
| Combustor | Fuel | 3.2 L/s | 0.17 | 0.77 |
| Turbine | Power taken out (both turbines) | 109 MW | 4 MW | 28 MW |
| Nozzle | Jet speed, core / fan stream | 428 / 273 m/s | 50 / 46 | 429 / 303 |

**Flight condition switch (P0).** A text button under the thrust lever, right-aligned to the instrument column like the detent name: "Runway" or "35,000 ft". On phone it is a two-option row in the Controls popover. `aria-pressed` pair, labels "On the runway, standing still" and "Cruising at 35,000 feet, Mach 0.8".

- Switching to 35,000 ft moves the lever to the Cruise detent; switching back moves it to Take-off. The lever stays free afterwards.
- A toast states the outside world once per switch: "35,000 ft, Mach 0.8. Outside it is -54 °C and the air is a quarter as dense." / "Back on the runway. 15 °C, standing still."
- Stage cue (P1): the backdrop gradient cools by 8% and thin streaks pass at flight speed. No new objects.
- At altitude the inlet readout says "1.5x pressure, from speed alone" in place of "same as outside".
- Thrust at or below zero (flight idle gives -1 kN): show "about 0 kN" and hide TSFC.
- Heat view, teardown and detail work unchanged in both conditions.

### 2.3 P0/P1: the Physics card (one per stop)

A second chip in the caption's eyebrow, beside "Real vs simplified": **"The physics"** (icon: a small sigma in a circle). It opens the same way as the note: a popover on wide and pane (`#pnote`, 400 px wide, anchored to the chip), an inline block in the caption sheet on phone. Only one of the two can be open. `Esc` closes it; focus returns to the chip.

Every card has the same four parts, in this order:

1. **The surprise**: one sentence with live numbers.
2. **A live mini-figure**: one SVG, 368 x 150, driven by `PH.pt`. It moves with the lever.
3. **Like...**: the everyday likeness (serif italic, as the stop's own likeness).
4. **The equation behind it**: a row of level-tagged disclosures. Each opens to the equation in real text, the live numbers substituted into it, and one line on what it assumes.

A footer link, "Open in the Physics bench", jumps to the relevant bench tab.

| Stop | Surprise (take-off numbers shown; all live) | Mini-figure | Like | Equations (level) | Bench tab |
|---|---|---|---|---|---|
| Inlet | "Standing still, the engine has to suck its air in. At cruise the aircraft's own speed squeezes the air 1.5 times before the fan touches it, and that free squeeze has a price: 94 kN of drag just for scooping the air up." | Two bars, runway and cruise: gross thrust, ram drag, what is left | Holding your hand out of a car window: the air pushes back hard | L2 continuity `W = rho A V`. L3 ram `Tt/T = 1 + (gamma-1)/2 M²`. L4 ram drag `W V0` | Thrust |
| Fan | "The fan stream leaves at only 273 m/s, yet it makes 85% of the thrust, because there is 9 times more of it." | Two arrows to scale: mass flow as width, jet speed as length, area = thrust | An oar against a spoon | L1 `thrust = mass per second x speed gained`. L3 `F = W (Vj - V0)` against `power = 1/2 W (Vj² - V0²)`. L4 Euler `dh = U dC_theta` | Thrust, Blades |
| Compressor | "Squeezing alone heats the air to 626 °C. That takes 59 MW, about what a town of 60,000 homes uses, and all of it comes back from the turbine." | Mini p-v curve, 2 to 3, with the live point and the area under it shaded as work | A bicycle pump getting hot | L2 `T2/T1 = (P2/P1)^((gamma-1)/gamma)`. L3 with efficiency: exponent divided by `e`. L5 `phi(T2) = phi(T1) + R ln(pr)/e` and why polytropic, not isentropic, efficiency | Cycle |
| Combustor | "Only one part fuel to about 40 parts of the core's air, and the flame still adds 111 MW. Pressure falls 5%: a jet engine burns at constant pressure, not in an explosion." | A bar of 41 air blocks and 1 fuel block; a thermometer from T3 to T4 | A blowtorch, not a firework | L2 `Q = Wf x LHV`. L3 `f = cp (T4 - T3) / LHV`. L4 the full enthalpy balance of 1.4 | Energy |
| Turbine | "The turbines take out 109 MW. The fuel only supplies 111 MW. Both are true, because 59 MW goes round in a loop: turbine to compressor to hot gas and back." Second line: "The gas arrives at 1,600 °C. The blade alloy softens near 1,100 °C. A fifth of the compressor's air, itself at 626 °C, is spent keeping the blades alive." | A loop diagram: the 59 MW circle and the two exits (fan 50 MW, jet) | A windmill driving the fan that makes its own wind, kept going only by the fire in between | L2 `power = W cp (T_in - T_out)`. L3 shaft balance `turbine power x 0.995 = compressor power`. L4 cooling mix, T4 against T41. L5 relative total temperature: the blade, running away from the gas, feels it 177 K cooler | Energy, Blades |
| Nozzle | "On the runway neither jet reaches the speed of sound. At cruise the fan stream does: it 'chokes', cannot go faster, and leaves with pressure to spare, which pushes for another 9.5 kN." | A dial per nozzle: pressure ratio against the critical 1.89, with a "choked" lamp | A crowd at a doorway: past a point, pushing harder at the back does not move people through faster | L2 `V = sqrt(2 dh)`. L3 critical ratio `((gamma+1)/2)^(gamma/(gamma-1))`. L4 `F = W V + A (p - p0)` | Thrust |
| Shafts | "Pull back to idle: the fan falls to 30% of its speed but the core only to 58%. Nothing links them except the gas." | Two speed bars with the live ratio | A fast swimmer and a slow one sharing one current | L3 power balance on each shaft. L4 why the core speed tracks `sqrt(T4)`: choked turbines fix the HP turbine's temperature ratio. L5 the four matching equations of 1.5 | Cycle |
| Control | "You asked for a temperature. The computer refuses you twice: never past 1,600 °C at the combustor, never past 106% fan speed. On a cold day it is the fan limit that bites, on a hot day the temperature." | The thrust against outside-temperature curve of 1.8, with today's point (P2: a temperature slider) | Cruise control with a rev limiter | L3 corrected speed `N / sqrt(T2)`. L4 flat rating and the corner point | What if |

### 2.4 P1: the Physics bench

Opened by a fourth top-bar pill, **"Physics"** (after Detail). Closed by the pill, by `Esc`, or by its own close button. Not available in the teardown (pill disabled, tooltip "Physics needs a running engine", as Heat view does today). Opening the bench closes the course sheet and the Physics card.

The engine, the lever and the flight switch stay live and visible beside or above the bench at every size. That is the point of it: move the lever, watch the cycle breathe.

**Five tabs** (`role="tablist"`, arrow keys move, 44 px tall):

#### Cycle

- A **T-s diagram** by default, with a "p-v" switch. Core loop drawn from `diagram().legs`; the bypass loop is the small loop near the origin, drawn in the cold blue.
- Line colour follows the temperature ramp. Leg kinds are also told apart by stroke: compression solid, burning thick, expansion solid, cooling-air mixing dotted, jet dashed.
- The six air stops are dots on the loop. Selecting a stop on the rail lights its dot and the reverse. The breath marker (the travelling pulse on the engine) also travels round the loop when a stop changes.
- A ghost of the take-off loop stays in outline so the live loop is always seen against something.
- A dashed "ideal" loop (all efficiencies 1, no losses) can be toggled: the gap is the cost of real machinery (P2).
- Below the chart, three live sentences: "Heat in: 111 MW. Turned into moving air: 45 MW. Thermal efficiency 41%."
- Surprise line: "The loop's area is the work. Pull the lever back and the loop shrinks and gets less efficient: an engine at idle wastes 97% of its fuel."
- Likeness: "Squeeze, heat, let go. The same loop as a diesel, but running continuously in different places instead of one cylinder at different times."
- Equations: L2 Brayton `eta = 1 - 1/OPR^((gamma-1)/gamma)` with the live ideal value against the live real one. L3 why real is lower. L4 `ds = cp dT/T - R dP/P`. L5 the entropy function and why the mixing legs lean left (entropy per kg falls because colder mass is added, not because anything ran backwards).
- Engineer units (toggle, default on for `research`): axes in K and J/kg/K, station numbers on the dots.

#### Thrust

- A **waterfall**: bypass momentum, bypass pressure, core momentum, core pressure, minus ram drag, equals net thrust. Bars in kN, to scale, with the take-off total as a faint reference line.
- Beside it, the **two jets to scale**: rectangles whose width is mass flow and length is speed gained (`Vj - V0`), so area is thrust.
- Live sentence: "307 kN: 85% from the fan stream. Pressure thrust: 0."
- Surprises: "At cruise this engine makes 134 kN and gives 94 kN straight back as the cost of catching the air. What is left, 40 kN, is a seventh of take-off thrust." and "Push to the top of climb: both nozzles choke and 24 kN of thrust is now pressure."
- Likeness: "Standing on a skateboard throwing balls. Thrust is how much you throw each second times how much faster it leaves than it arrived."
- Equations: L1 words. L3 the thrust equation of 1.4. L4 choking. L5 why fully expanded equivalent speed is used for the energy accounts.

#### Energy

- A **Sankey** of fuel power, left to right: Fuel, then a split into "Moving the air" (jet power) and "Hot exhaust"; jet power splits into "Pushing the aircraft" (thrust power) and "Left behind in the wake". Above it, the **loop**: a band leaving the turbine, passing through the compressor and rejoining the gas, labelled with its MW.
- Band widths are MW to scale. Numbers on every band. Three efficiency chips under it: thermal, propulsive, overall, each a tap target that highlights the bands it is the ratio of.
- Live at cruise: "26.5 MW of fuel. 9.5 MW pushes the aircraft (36%). 2.2 MW is left as moving air behind. 14.9 MW leaves as heat."
- Surprises: "On the runway, holding the brakes at full power: 111 MW in, and exactly 0% of it does useful work. Efficiency needs motion." and "The turbines handle 109 MW, almost as much as the fuel supplies. 59 MW of it never leaves: it goes round the loop."
- Likeness: "A swimmer pushing water back. Shove a little water hard and most of your effort is left swirling behind you. Shove a lot of water gently and more of it moves you."
- Equations: L2 the three definitions. L3 `eta_p = 2 / (1 + Vj/V0)` for one jet, with the live two-jet value beside it. L5 the best split of energy between the two jets, `V19/V9 = eFan x eLPT`, live value 0.85.

#### Blades

- **Velocity triangles**, drawn to scale in m/s, for a choice of two rows (segmented control): "Fan blade" (with a span slider, root to tip) and "First turbine blade". From `triangles()`.
- The blade section is drawn under the triangle at its real stagger; the three vectors (blade speed U in blue, air speed C in white, what the blade feels W in accent orange) are labelled in words first, symbols in engineer units.
- A mini fan disc shows where on the span you are. The tip's relative Mach number is live with a "supersonic" lamp above 1.
- Surprises: "At the tip the blade meets the air at Mach 1.27, though the air itself comes in at only Mach 0.53: the blade's own speed does the rest. That is why the blade is twisted: the root and the tip see the air from very different directions." and "Pull back to idle: the air slows more than the blade does, so it arrives at a steeper angle (60° from the axis becomes 74°). Too steep and the flow breaks away. This is a stall, and it is why real engines open bleed valves at low power." and, for the turbine, "The blade feels gas 177 °C cooler than the fixed vane in front of it, simply because it is running away."
- Likeness: "Running in rain. The rain falls straight down, but you feel it coming at your face: what matters to the blade is the wind it feels, not the wind there is."
- Equations: L3 `W = C - U` (vectors). L4 Euler `dh = U (C_theta2 - C_theta1)`, with live numbers. L5 flow and loading coefficients `phi = Cx/U`, `psi = dh/U²` (0.58 and 0.46 for the fan at 70% span; 1.47 for the turbine), and relative total temperature.
- Honest footer: "Blade speeds and air speeds come from the cycle and the engine's size. Angles between rows are typical values, not this engine's design."

#### What if

A design lab. Left (or top on narrow layouts): sliders. Right (or below): results against the baseline.

- **Sliders** (native ranges, each with a reset dot at the baseline): Bypass ratio 1 to 20. Overall pressure ratio 10 to 70. Combustor exit temperature 1,200 to 1,900 K at cruise (shown in °C in plain units). Fan efficiency, compressor efficiency, turbine efficiency 0.80 to 0.95. A checkbox, on by default: "Pick the best fan pressure ratio for me" (`bestFPR`); off reveals a Fan pressure ratio slider 1.1 to 2.2.
- Fixed header: "Designing for cruise: 35,000 ft, Mach 0.8." (P2: a switch to design for take-off.)
- **Results**: four tiles with the change against baseline as a signed percentage and a bar: Fuel burn for the same thrust (TSFC), Thrust per kg of air (specific thrust), Fan diameter needed for the same thrust (`D = D0 sqrt(specThrust0 / specThrust)`), and the three efficiencies. An engine silhouette redraws with the new fan diameter and core size beside the baseline's outline.
- A **curve**: TSFC against the slider last touched, 40 points, the current value marked, the baseline marked (auto-FPR curves are debounced 120 ms).
- **Infeasible designs** are not errors. The tiles grey out and one sentence explains: "The core has run out of energy. Its turbine cannot drive a fan this big at this pressure ratio. Lower the fan pressure ratio, or make the core hotter."
- The baseline is `asDesign(cruise point)`, so the lab's "0%" is the same engine the rest of the page shows (reproduces off-design TSFC to 0.3%).

### 2.5 P1: guided experiments

A list at the top of the What if tab, and offered one at a time from the matching stop's "Try it". Each is three steps: **predict** (two or three buttons; the learner commits before seeing), **do** (the page sets or asks for a control change, and the relevant view animates), **explain** (the sentence, the likeness, the equation). Completion is stored (`jet-tree-exp`) and shown as ticks. Predicting wrong is celebrated: "Most people say that. Here is what happens."

All outcomes below are asserted in `selfTest()`.

| # | Experiment | Predict | Do | What the model shows | The truth |
|---|---|---|---|---|---|
| E1 | The big fan paradox | "A bigger fan for the same core: more thrust per kg of air, or less?" | Bypass ratio 5 to 12, best fan pressure ratio | Thrust per kg of air falls 49% (179 to 91 N·s/kg). Fuel burn falls 9.5% (16.7 to 15.1). Fan for the same thrust grows from 2.13 m to 2.98 m. Best FPR falls 1.97 to 1.41. | Thrust is momentum (`m V`), cost is energy (`1/2 m V²`). Move more air more gently. The price is size. |
| E2 | Hotter is not thriftier, by itself | "Raise the flame 200 °C. Fuel per unit thrust: better or worse?" | T4 +200 K alone, then add BPR 15 and OPR 50 | Alone: thrust per kg +22%, fuel burn 6.9% **worse**. With the bigger fan and more squeeze: 7.5% better. | Heat gives a more powerful core. It only pays if you spend that power on a bigger fan. |
| E3 | Too much squeeze | "Pressure ratio 60 instead of 32: better?" | OPR 20, 32, 60 at cruise T4; repeat at 1,700 K | 20 to 32: 5.7% better. 32 to 60: 3.7% **worse**. At 1,700 K, 60 wins again. | Squeeze too hard for your flame temperature and the compressor's own heat leaves no room to add fuel. Pressure ratio and temperature rise together. |
| E4 | 0% efficient at full power | "On the runway at full power, brakes on. How much of the fuel's energy does useful work?" | Switch Runway and 35,000 ft with the Energy tab open | Runway: 111 MW in, 0 MW of thrust power. Cruise: 26.5 MW in, 9.5 MW out, 36%. | Work is force times distance. No motion, no work. |
| E5 | Cruise is a seventh | "Thrust at cruise as a share of take-off?" (half, a third, a seventh) | Switch to 35,000 ft | 307 kN to 40 kN (13%). Air swallowed falls to 37%. Gross 134 kN, ram drag 94 kN. | Thin air, and most of the gross thrust is spent catching it. |
| E6 | Hotter than it can survive | "The first turbine blade's alloy softens near 1,100 °C. How hot is the gas reaching it?" | Turbine stop, heat view on | 1,600 °C at the combustor exit, 1,499 °C after the vanes' cooling air, and the moving blade feels 177 °C less again. 20% of core air is spent on cooling, and that air is itself at 626 °C. | Film cooling, a ceramic coat, and the trick of running away. |
| E7 | Why hot airports are hard | "A 40 °C day against a 15 °C day: thrust?" | Outside temperature +25 (P2 control; P1 shows the curve) | 307 kN to 245 kN, -20%. On a -5 °C day the fan-speed limit holds it at 352 kN with the flame 26 °C cooler. | Hot air is thin, and the flame is already at its limit. |
| E8 | The small jet does the work, the big one the pushing | "Which stream makes most of the thrust?" | Fan stop, Thrust tab | Bypass 85% of thrust from air that never burned. All of its 40 MW came from the core through the shaft. | The core is a power station. The fan is the propeller. |
| E9 | A nozzle can be full | "Raise the pressure behind a nozzle without limit. Does the jet keep speeding up?" | Lever up at 35,000 ft, Thrust tab | Bypass pressure ratio passes 1.89: exit Mach sticks at 1, pressure thrust appears (9.5 kN at cruise, 20 kN at top of climb). | Choking. |
| E10 | The loop | "Turbine power as a share of fuel power?" (a third, two thirds, nearly all) | Energy tab, take-off | 109 MW against 111 MW. | 59 MW circulates. Efficiency is what leaves the loop, not what goes round it. |
| E11 | Idle is not off | "At 3% thrust, how fast is the core turning?" | Lever to idle, Shafts stop | Fan 30%, core 58%, fuel 5%. | The core must keep its own compressor alive. |
| E12 (L5) | The best split | "Should both jets leave at the same speed?" | FPR slider with auto off, watch TSFC and the ratio | Minimum TSFC where `V19/V9 = 0.85`, the product of fan and LP turbine efficiency. | Passing energy to the bypass costs the transfer losses, so the bypass jet should be slower by exactly that factor. |

### 2.6 Layouts

All sizes: 14 px text floor, 44 px targets, stage tokens on stage chrome, sheet tokens inside the bench (it follows the light or dark theme like the course sheet).

**Wide, 1280 x 800**

- Physics card: popover 400 px, anchored under the eyebrow chip, in the caption column. Max height `safe.h`; scrolls inside.
- Bench: docks right, 520 px wide, from y = 56 to the bottom, over the instrument column's old place. The instrument column (lever, flight switch, heat) moves to sit left of the bench (right edge at W - 520 - 20). The caption column hides while the bench is open; the eyebrow and title remain as one line at top left ("3 of 8 · Compressor"). Safe rectangle: x 24, right edge W - 520 - 88, bottom H - 116. The camera re-fits with the usual 400 ms ease. The rail shortens to end 24 px before the bench (the same rule as "wide, course open").
- Bench interior: tabs 48 px, chart area 472 x 300, live sentences, surprise, likeness, equations. What if: sliders in a 472 px column above results, results as a 2 x 2 tile grid.

**Pane, 820 x 900**

- Physics card: popover 400 px, anchored to the chip, above the caption band.
- Bench: docks bottom, full width, height 470 (52%), with a drag handle to 72% or to closed. The stage keeps the top 430 px: the engine re-fits there; the instrument column stays at the right of the stage; the caption band and the rail hide while the bench is open (a 44 px stop stepper, "‹ Compressor ›", sits in the bench header so stops stay reachable). Chart area 772 x 250. What if: sliders left (360), results right (388).

**Phone, 390 x 844**

- Physics card: an inline block in the caption sheet, under the readouts, as the note does today.
- Bench: a full-height sheet from y = 52. Pinned at its top, 132 px: a live strip of the 2D section (96 px tall, heat-coloured from `PH.pt`, the current stop outlined), and under it the horizontal thrust slider with the flight switch at its right. Then the tab row (scrolls sideways, the active tab centred). Content scrolls under the pinned strip. Charts 366 x 240. What if: sliders stacked; the four result tiles become a pinned 2 x 2 strip of 64 px rows at the bottom so results stay in view while dragging.
- The Controls popover gains the "Runway / 35,000 ft" row.

### 2.7 Accessibility

- Every chart is an inline SVG with `role="img"` and an `aria-label` rebuilt from the live sentences ("Thrust breakdown. Net 307 kilonewtons. Bypass 260, core 47, ram drag 0."). Under each, a "Show as table" disclosure with a real `<table>` of the same numbers.
- Nothing is told by colour alone: stroke styles for leg kinds, words on every band, a glyph beside each vector.
- Sliders are native `<input type="range">` with `aria-valuetext` in units ("Bypass ratio 12"). Arrow keys step, Page keys step by ten, Home returns to the baseline.
- Live announcements through the existing `#say` region, on settle only (300 ms after the last change, at most one per 1.5 s): "Fuel burn down 9 percent. Fan 3.0 metres."
- Equations are real text with `<var>`, `<sub>`, `<sup>`, each with an `aria-label` in words ("thrust equals mass flow times the gain in speed"). No images of equations.
- Predict buttons are a radio group. The reveal moves focus to the result heading.
- Focus order in the bench: close, tabs, chart toggles, chart, table disclosure, text, equations. `Esc` closes one layer at a time, in the existing order, with the Physics card and bench added before the course sheet.
- Keys: `p` opens or closes the bench, `1` to `5` pick its tabs while it is open, `f` flips the flight condition. Add a "Physics" section to the keys sheet.
- Reduced motion: no flowing dashes in the Sankey, no travelling marker on the loop, charts jump to the new state, the flight switch cuts.
- Contrast: chart ink on `--surface` at least 4.5:1 for text, 3:1 for lines. The cold-blue and accent strokes pass on both themes at 2 px; ramp colours that fail on light (`#ffd9a0`, `#fff1d6`) get a 1 px `--s-ink-3` outline.

### 2.8 Performance

- Model: `PH.at()` is a table interpolation over pre-flattened `Float64Array` rows: no solve, no allocation, under 5 µs. Tables build once per flight condition (25 ms; do it in `requestIdleCallback` after first paint, and synchronously only if needed sooner).
- Bench and card SVGs update only while visible, at most 30 Hz during lever motion, by setting attributes on existing nodes (no `innerHTML` in the frame loop). Hidden tabs do no work.
- What if: a design calculation is 0.01 ms; with best FPR 0.75 ms; a 40-point curve with best FPR is 30 ms, debounced to 120 ms after the last input and computed in two halves across frames.
- Shader: 13 floats of uniforms, written only when a knot moves by more than 1 °C. No new draw calls, no new triangles (the medium budget is at 278k of 280k).
- Bundle: the model is 30 kB unminified. No dependencies.
- Budget check: with the bench open on wide, frame time must stay within 1 ms of bench closed at the same camera.

---

## 3. Copy

### 3.1 Numbers and sentences that must change

| Where (file, object) | Now | Change to | Why |
|---|---|---|---|
| `STOPS[1]` fan, `T`, `P` fields | 50, 1.5 | removed: read from the model (57 °C, 1.5x) | D1 |
| `STOPS[2].body` | "heats it to about 650 °C" | "heats it to more than 600 °C" | Model: 626 °C at take-off. A threshold survives retuning. |
| `STOPS[2].title` | "Squeezed forty times over" | keep | 39.9x |
| `STOPS[3].body` | "about 1,600 °C" | keep | D3 makes it exact |
| `STOPS[4].tryIt` | "given up about 1,000 °C and nearly all its pressure" | keep | 991 °C |
| `REAL[4].yes[1]` | "leaves about 950 °C cooler" | "leaves about 1,000 °C cooler" | Agree with the try-it line and the model |
| `STOPS[5].body`, `REAL[5].yes[0]`, `XPARTS` nozzle fact | "about 400 metres a second", "about 400 m/s" | "more than 400 metres a second" | 428 m/s |
| `REAL[5].yes[0]` | "fan stream at under 300 m/s" | keep | 273 m/s |
| `REAL[5].simp[1]` | '"1x pressure" means the gas has expanded all the way back to outside pressure.' | add: "At cruise the fan stream leaves at the speed of sound with pressure to spare. Engineers call that a choked nozzle." | New behaviour is visible |
| `STOPS[0].foot`, `NOTE_FOOT` | "Numbers are typical for a large airliner engine on a test stand, rounded." | "Numbers come from a live calculation of a generic large engine, rounded." | They are now computed |
| `REAL[2].simp[2]` | "The lever scales temperature and pressure in a straight line. A real engine follows a curve." | "The lever now follows a real cycle calculation, with one shortcut: every part keeps nearly the same efficiency at all powers. A real engine loses more at idle, and moves its vanes and valves to cope." | The old line is no longer true |
| `REAL[6].simp`, add | | "The shafts are drawn turning far slower than life, and the core is drawn three times faster than the fan. The true ratio is four." | Honest about the spin |
| `REAL[7].simp[1]` | "about 3 litres a second at take-off and a quarter of a litre at idle" | "about 3 litres a second at take-off and under a fifth of a litre at idle. The idle figure is optimistic: see the compressor's note." | Model: 3.2 and 0.17 |
| `REAL[7].yes`, add | | "It holds the engine inside limits. Here there are two: gas temperature and fan speed." | D5 |
| `readouts()` stop 7 label | "Thrust setting" (lever %) | "Thrust" (kN, with "% of take-off" beneath) | Lever 60 is 49% thrust, not 60% |
| `readouts()` stop 6 idle values | 650 and 6,300 rpm (formula) | about 750 and 6,100 rpm (model) | |
| `CORE_KN` | fixed list (HP turbine exit 1,050 °C) | model knots (995 °C) | D1 |
| `STOPS[6].tryIt` | "Move the lever and watch both speeds change. The core shaft always leads." | "Pull the lever to idle. The fan drops to under a third of its speed. The core keeps more than half." | Now visibly true, and it is the surprise |
| `STOPS[2].tryIt` | "watch the pressure fall away" | "watch the pressure fall from 40 times to about 4" | A real number to look for |
| `STOPS[1].tryIt` | "See how the outer stream stays blue all the way to the exit." | keep | Still true (57 °C, then 20 °C) |
| Lever `aria-valuetext` | "Take-off, 100 percent" | "Take-off, 100 percent, 307 kilonewtons" | |

Unchanged and verified against the model: "more than a tonne of air every second" (1,060 kg/s), "about nine-tenths of the air" and "about 9 to 1" (BPR 9.0), "the tips travel faster than sound" (blade speed 384 m/s, relative Mach 1.27), "Pressure falls by only about 5 per cent", "about 2,600 rpm" and "about 10,500", "about four times faster" (4.04), "a few litres of fuel every second" (3.2).

### 3.2 New copy

The surprise, likeness and equation text in 2.3, 2.4 and 2.5 is final copy unless marked otherwise. House rules from the main spec apply: plain words first, numbers rounded as readouts round them, one idea per sentence, no exclamation marks.

Level tag text: "Beginner", "Intermediate", "Advanced", "Graduate", "PhD" (existing `LV`).

### 3.3 If the owner chooses 130 kN instead (D2)

Set `W2: 449`, `N1des: 4000`, `N2des: 16200`, `fanTipR: 0.92`. Then: thrust 130 kN, fuel 1.09 kg/s (1.4 L/s). Copy to change: Inlet "more than a tonne" to "nearly half a tonne"; "a fan about 3 m across" to "about 1.8 m"; every "2,600" and "10,500"; "about 3 litres a second" to "about a litre and a half"; the 60,000-homes comparison to 25,000. All temperatures, pressures, jet speeds, ratios and efficiencies are unchanged.

---

## 4. Priorities

**P0: the page tells the truth**
1. Add the model and `PH` (1.12, 2.2). Model self-test runs inside the page's `selfTest`.
2. Rewire every existing readout, the rail, heat colours, GLSL knots, spin, ribbons, glow, plume (2.2 table).
3. Flight-condition switch with its lever behaviour and toast.
4. Third (signature) readout per stop.
5. Copy changes of 3.1.
6. Physics card at all eight stops with the surprise, the likeness and the L1 to L3 equations (mini-figures may be the simplest static-layout SVGs at this stage, but live).

**P1: the best in the world**
7. Physics bench shell, layouts at three sizes, and the Cycle, Thrust and Energy tabs.
8. What if tab with best-FPR, tiles, curve, silhouette, infeasible state.
9. Guided experiments E1 to E6, E8, E10, E11 with predict, do, explain.
10. Blades tab.
11. L4 and L5 equation reveals everywhere. Engineer units toggle.
12. Choked-nozzle shock diamonds; cruise backdrop cue.
13. "Show as table" for every chart; keys; announcements.

**P2**
14. Outside-temperature control (E7 live), E9, E12; move the rating corner to ISA +15.
15. Ideal-cycle ghost on the Cycle tab; design-for-take-off switch in What if; cooling air that scales with T4.
16. Cabin bleed and generator load switches ("what the aircraft takes").
17. A compressor map sketch with the working line and the live point (needs a map; out of scope for the 0-D model, state as illustrative if built).

---

## 5. Code map

Files are concatenated in name order by `build.js`, so new files slot in by name.

| File | Change |
|---|---|
| `src/01-physics.js` **new** | `design/physics-model.js`, verbatim. It attaches `JetPhysics` to the global object and does nothing else at load. |
| `src/01-physlink.js` **new** | `PH`: builds the baseline engine; lazy cached tables per condition, flattened to typed arrays; `PH.at(lever)`, `PH.pt`, `PH.ref`, `PH.setCond()`; formatters (`fmtKN`, `fmtMW`, rounding rules matching `roundT`, `roundP`); `signature(i, pt)` for the third readout. |
| `src/01-core.js` | Remove `T`, `P` from `STOPS`. `tempAtStop`, `presAtStop` delegate to `PH.at(th)`. `readouts()` for stops 0 to 5 add the signature number; stops 6 and 7 read `perf`. `roDeltas` unchanged. Add `S.cond`, `S.phys`, `S.pcard`, `S.units`. Copy edits of 3.1. `PHYS_CARDS[8]` (surprise, like, equations with level, bench tab). `EXPERIMENTS[]`. |
| `src/02-geom.js` | `coreTempAt(x, th)` and `bypassTempAt(x, th)` interpolate `view().coreKnots` and `bypassKnots` over the existing x positions (`CORE_X`, the first column of today's `CORE_KN`). Bypass gains a third knot at the nozzle exit. |
| `src/04-build.js` | GLSL: replace the baked `CORE_KN` chain and `uK` with `uniform float uKn[10]; uniform float uBy[3];`. Ribbon speed from `uVin`, `uVby`, `uVco`. Plume length uniforms. P1: shock-diamond term in the plume fragment shader, gated by `uChoke` (0, 1) per plume. |
| `src/05-scene.js` | The CPU-side ribbon colouring (line 424) already calls `coreTempAt`: no change beyond 02-geom. |
| `src/03-section.js` | 2D colours through the same functions. A compact strip mode (`o.strip`) for the phone bench header. |
| `src/09-main.js` | Frame loop: compute `PH.pt = PH.at(APP.thS)` once per frame when `thS` or `cond` changed; write uniforms; spin from `perf.n1`, `perf.n2`; glow from fuel. `setCond()`, `setPhys()`, `setPCard()`; `Esc` order; keys `p`, `f`, `1` to `5`; URL switches `?cond=cruise`, `?phys=cycle|thrust|energy|blades|whatif`, `?pcard=1`, `?units=eng`; lever `aria-valuetext`; toasts. Heat-style guard: bench off in the teardown. |
| `src/06-ui.js` | `computeSafe()` gains the bench cases of 2.6. `capHTML` adds the "The physics" chip and, on phone, the inline card. `updateRail()` pressure axis per condition. Instrument column: flight switch. |
| `src/07-physics-ui.js` **new** | The Physics card renderer and its eight mini-figures. The bench: shell, tabs, and one module per tab (`pxCycle`, `pxThrust`, `pxEnergy`, `pxBlades`, `pxWhatIf`), each with `build(el)` and `update(pt)`. Experiments runner. Table disclosures. All SVG, no canvas. |
| `src/page.html` | Top-bar "Physics" pill (`#physBtn`), bench container (`#bench`), card popover (`#pnote`), flight switch (`#condBtn`, and `#cond2` in the phone popover), CSS for all of it using existing tokens. |
| `src/08-search.js` | Index the Physics cards' surprises and the experiment titles (type `physics`), opening the card or the bench tab. |
| `src/10-test.js` | New checks, section 6. |
| `test/run.js` | Also run `node design/physics-model.js` and fail on any failed check. |

---

## 6. Acceptance checks

**Model (already true of the reference file)**
- [ ] `node physics-model.js` prints "82 passed, 0 failed".
- [ ] The two station tables in 1.8 are reproduced to the printed precision.

**Wiring (add to `selfTest` as "Physics: ...")**
- [ ] *One source*: for lever 0, 30, 60, 85, 100 in both conditions, every readout, the rail's six points, the ten GLSL knots and the 2D section colours equal `view(PH.at(lever))` after rounding. No file but `01-physics.js` contains 1600, 650, 2600 or 10500 as a number used in a calculation.
- [ ] *Interpolation*: `PH.at(lever)` differs from an exact `run()` by less than 0.2% in thrust, fuel, T3, T5, N1, N2 at 25 random lever positions per condition (measured in scratch: worst 0.06%). Any exact solve must start from the nearest table row: Newton from a distant guess can fail at low power.
- [ ] *Monotonic*: sweeping the lever 0 to 100 on the runway, the compressor pressure, combustor temperature, both rpm, fuel and thrust readouts never decrease.
- [ ] *Balance on screen*: at any lever, turbine "power taken out" x 0.995 equals compressor power + fan and booster power within 0.5 MW as displayed.
- [ ] *Core leads*: at lever 0 the LP spin rate is under 35% and the HP over 55% of their full rates.
- [ ] *Take-off page state* matches the prose: Compressor reads ~630 °C and ~40x; Combustor ~1,600 °C and ~38x; Turbine ~610 °C and ~1.5x; Nozzle "1x"; Shafts ~2,600 and ~10,500 rpm; Control ~3.2 L/s, 307 kN, "Held by: gas temperature".
- [ ] *Cruise page state*: Inlet reads -26 °C and "1.5x pressure, from speed alone"; Control reads 40 kN, 13% of take-off; lever at 100 reads "Held by: fan speed".
- [ ] *Flight switch*: toggles `S.cond`, moves the lever to the right detent, announces once, survives reload, works in the 2D fallback.
- [ ] *No regressions*: all existing checks pass at 1280x800, 820x900, 390x844 and on tiers low and high. Triangle and draw counts unchanged.

**Physics card**
- [ ] Present at all eight stops at all three sizes; opens, closes on `Esc`, returns focus; never open together with the note.
- [ ] Every number in a surprise sentence changes when the lever moves and equals the model.
- [ ] On pane the chrome area stays under the 42% limit with the card closed (the new chip must not add a line to the eyebrow at 820 px; if it would, the two chips share one "More" menu).
- [ ] Equation disclosures are labelled with their level; the profile opens the right ones by default.

**Bench**
- [ ] At each of the three sizes the engine (or, on phone, the live strip), the lever and the flight switch are visible and usable with the bench open. The fan case is at least 120 px tall on wide and pane with the bench open.
- [ ] Cycle: the loop's six stop dots match the rail's readouts; entropy never decreases along solid legs; the take-off ghost is visible when the live loop differs.
- [ ] Thrust: bars sum to the net thrust shown, within 0.5 kN. At cruise the bypass pressure bar is non-zero and the "choked" lamp is lit; on the runway both are off.
- [ ] Energy: the three exits sum to fuel power within 0.1 MW; the efficiency chips equal thermal x propulsive = overall as displayed. On the runway, "Pushing the aircraft" is exactly 0.
- [ ] Blades: vectors close (U + W = C) to a pixel; the supersonic lamp is on at take-off at the tip and off at idle.
- [ ] What if: at the baseline every tile reads 0%. E1, E2, E3 reproduce the numbers in 2.5 as displayed. BPR 16 with auto-FPR off shows the infeasible state, not NaN. No slider position produces NaN, Infinity or a console error (fuzz 500 random slider states).
- [ ] Experiments: predict cannot be skipped; a wrong prediction gets the "most people say that" line; completion persists.
- [ ] Accessibility: every chart has a table twin with the same numbers; keyboard reaches every control; announcements are rate-limited; text is at least 14 px; axe finds no violations in the bench at the three sizes and both themes.
- [ ] Performance: lever drag with the bench open holds the frame time within 1 ms of bench closed; first open of the bench under 100 ms; What if curve under 150 ms after the last input.
- [ ] Reduced motion: no moving dashes or travelling markers; states still update.

**Screenshots to take** (into `design/physics-shots/`, both themes where the bench is shown): wide, pane and phone for each of: stop 3 with card open; stop 5 with card open; bench Cycle at take-off; bench Thrust at cruise; bench Energy on the runway and at cruise; bench Blades at the fan tip; What if at baseline, at E1's end state and infeasible; flight switch at 35,000 ft on stop 1.

---

## 7. Risks and open questions

1. **Engine size (D2).** The owner's brief said 130 kN; the page's copy says about 300 kN. This spec keeps the copy. One constant flips it (3.3).
2. **Idle is optimistic.** Without maps the model's idle is too cool and too efficient. It is flagged in the notes. If idle realism matters, the cheapest fix is a steeper droop below 60% corrected speed, tuned to a 750 °C idle combustor exit; the conservation tests still hold.
3. **Rating corner at ISA.** Any day above 15 °C loses thrust. True in kind, early in degree. P2 item 14.
4. **No GPU in the test environment.** The shader changes (uniform arrays in place of baked constants) can only be checked numerically and in the Canvas2D proof renderer, as before. Keep the "Core temperature" check and extend it to compare the uniform values with `view().coreKnots`.
5. **Pane chrome budget** is at 41.7% of 42%. The new chip and third readout must not add a line; the acceptance check covers it.
6. **Cruise T4 of 1,500 K gives OPR 32 and thermal efficiency 44%**, at the low end for the newest engines (which cruise nearer 1,550 to 1,600 K). TSFC is on target. Raising `T4cruise` to 1,560 K gives OPR 35.7, thermal efficiency 45.7%, TSFC 15.27 and a cruise thrust of 46.5 kN, if the owner prefers (checked with the model).
