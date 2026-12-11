# Kit physics: models, assumptions, validation

This is the reference for `gas.js` (`JetGas`) and `flowstation.js` (`JetFlowStation`). Every page that shows a number computed by the kit inherits these assumptions.

## Conventions

- SI units inside: K, Pa, kg/s, J/kg, J/kg/K, m/s, N, W, m. Conversions are for display only (`JetGas.units`).
- Stations are numbered as in SAE ARP 755: 0 free stream, 2 fan face, 13 fan exit (bypass), 21 core inlet, 25 HPC inlet, 3 HPC exit, 4 combustor exit, 41 HPT rotor inlet, 45 LPT inlet, 5 LPT exit, 8 core nozzle throat, 18 bypass nozzle throat.
- Fuel-air ratio `f` (FAR) is kg of fuel per kg of dry air in the stream.

## Gas properties (real gas)

- **Model:** a thermally perfect mixture of dry air and kerosene combustion products. Each is a 9- or 8-term polynomial in z = T/1000, as in Walsh & Fletcher, *Gas Turbine Performance*, ch. 3. The mixture is cp(T, f) = cpA(T) + f/(1+f)·cpB(T).
- **Derived quantities:** enthalpy h and the entropy function φ = ∫cp/T dT are integrated exactly. Isentropic processes satisfy Δφ = R·ln(P2/P1). TofH and TofPhi invert by Newton iteration, to 1e-8 K.
- **R = 287.05 J/kg/K**, held constant. The effect of FAR on R is below 0.1%.
- **Fuel:** Jet A-1, LHV 43.1 MJ/kg referenced at 298.15 K, density 800 kg/m³.
- **Valid range:** 200 to 2,000 K for the fit. Above 2,000 K (since 1.2.0) each species' cp continues as a straight line along its slope at 2,000 K, with h and φ integrated exactly, because the polynomials themselves turn over (air's cp would go negative near 2,800 K). That tracks frozen-composition JANAF air within about 1.5% to 3,000 K. cp is clamped to 150 to 4,000 K. Above 2,000 K, use a species model: the Experimental lab's model covers H2 and scramjets up to 4,000 K.
- **Not modelled:** dissociation (it matters above about 2,200 K), humidity, real-gas (compressibility) effects, and species-resolved products. For hydrogen fuel and scramjet temperatures, the Experimental lab's species model is the planned extension: it will be added here as a second property set, not as a copy.

## Atmosphere

- **Model:** the U.S. Standard Atmosphere 1976, which matches ICAO where both are defined, from −1 to 84.852 km geopotential. There are seven layers, each starting on the standard's tabulated base pressure: −6.5 K/km to 11 km, isothermal to 20 km, +1.0 K/km to 32 km, +2.8 K/km to 47 km, isothermal to 51 km, −2.8 K/km to 71 km, and −2.0 K/km above that. This covers hypersonic corridors up to about 45 km.
- **Hot and cold days:** `dT` shifts temperature at the same pressure (the ISA+dT convention).
- **Speed of sound** uses the real γ(T). ISA tables use γ = 1.4, so the kit reads 0.03 to 0.05% higher.
- **Altitude** is geopotential and clamped to −1 to 84.852 km. Above about 86 km, the 1976 standard's constant-mean-molar-mass assumption breaks down.

## Flow relations (real gas)

- **totalFromStatic:** h_t = h + V²/2, with P_t from the entropy function.
- **expandTo:** isentropic expansion from the totals to a static pressure.
- **sonic:** the state where V = a, solved by Newton iteration.
- **nozzle:** convergent nozzle. It is choked when the sonic static pressure is above ambient. Thrust uses the velocity coefficient `cv`. Reversed flow inside a solver returns a signed negative mass flow, so Newton iteration stays smooth.
- **staticFromTotal:** the static state for flow W through area A, on the subsonic or supersonic branch. Overflow past choking returns the sonic state with a continuous pressure penalty.
- **Stodola's ellipse:** the flow capacity of a multistage turbine as its pressure ratio changes.

## Components

- **compress / expandPR / expandDh:** adiabatic processes, using either polytropic efficiency (`'poly'`, the default) or isentropic efficiency (`'isen'`).
- **farForT / TforFar:** burner energy balance with combustion efficiency η, with fuel enthalpy at 298.15 K.

## Textbook relations (`JetGas.ideal`)

These use a calorically perfect gas with the γ you pass in (default 1.4). Defaults for the two-gas model are cold air at γ 1.4 and cp 1004.5, and hot gas at γ 1.333 and cp 1148, following Saravanamuttoo et al.

The closed forms provided are:
- T0/T, p0/p, ρ0/ρ
- A/A*, and Mach from A/A* on either branch
- normal shock jump conditions
- the Prandtl-Meyer function
- the mass-flow parameter and critical pressure ratio
- isentropic and polytropic temperature ratios
- a convergent or fully expanded nozzle

## FlowStation

- **State:** the totals (W, Tt, Pt, FAR).
- **Statics:** derived on request by `setMach`, `setArea` (choked or not, either branch) or `setStatic`.
- **Corrected flow:** Wc = W·√θ/δ, with θ = Tt/288.15 and δ = Pt/101325.
- **`mix`:** an adiabatic, constant-pressure enthalpy balance that tracks fuel by mass. For momentum mixing (mixed-flow turbofans), use the simulator core's mixer.

## Validation

Run `node kit/physics/validation.js`. Current result: **89 of 89 reference cases within tolerance**.

| Source | What is checked | Tolerance | Worst error |
|---|---|---|---|
| U.S. Standard Atmosphere 1976 / ICAO Doc 7488 | T, P, ρ at 0, 1, 5, 11, 15, 20, 25, 30, 32, 40, 47, 51, 60 and 71 km; a at 0 and 11 km | T 0.001%, P 0.02%, ρ 0.05%, a 0.1% | P 0.003%; a 0.053% (real γ, see above) |
| Air ideal-gas tables (Cengel & Boles A-2b, from NIST/JANAF) | cp at 250 to 1,000 K; γ at 300 and 1,000 K | 0.6% | 0.11% |
| NACA Report 1135 (γ 1.4) | isentropic ratios and A/A* at M 0.5, 1, 2 and 3; normal shock at M 1.5, 2 and 3; Prandtl-Meyer at M 1.5, 2 and 3; inverse area-Mach | 0.05% | 0.014% |
| Limit check | real gas vs textbook at 288 K, M 0.3; real vs ideal critical pressure ratio | 0.02% | 0.006% |
| Walsh & Fletcher | cp of kerosene products, f = 0.02 at 1,000 K | 2% | 0.13% |
| FlowStation | static round trip, Mach from area, energy conservation in mixing | 1e-7 | 0 |

Engine-level validation, against NASA pyCycle (NPSS-verified) design and off-design cases, lives with the simulator core in `simulator/core/VALIDATION.md`. That is where the elements and maps are.
