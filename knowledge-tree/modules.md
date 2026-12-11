# Jet engine knowledge tree: modules

Levels: 1 Beginner, 2 Intermediate, 3 Advanced, 4 Graduate, 5 PhD / research. Prerequisite ids refer to concepts in any module.

## Foundations: maths, physics & computing

The toolkit every later module leans on: algebra and units, calculus, linear algebra, ODEs and PDEs, Newtonian mechanics and vibration, probability, numerical methods, optimisation and scientific Python, plus CAD. Taught "just enough, just in time" with jet-engine examples (blade-tip speed, spool inertia, thrust unit conversions), climbing to continuum mechanics and spectral methods needed for PhD-level CFD and structures. Practical: a set of Python notebooks that become the computing backbone for every other module.

- **Algebra, trigonometry & units** (f1, L1): Manipulating equations, angles and SI or imperial units; dimensional analysis catches most engineering mistakes. *Hands-on:* Convert 100,000 lbf of thrust to kN and a fuel flow in lb/h to kg/s, then check each by dimensional analysis.
- **Calculus** (f2, L1) needs f1: Derivatives and integrals: rates of change, areas and the language of every conservation law.
- **Vectors & linear algebra** (f3, L2) needs f2: Vectors, matrices, eigenvalues; needed for velocity triangles, stress tensors and vibration modes.
- **Ordinary differential equations** (f4, L2) needs f2: First and second order ODEs, damping and response; models spool dynamics, heat-up and control loops.
- **Newtonian mechanics & statics** (f5, L1) needs f1: Forces, moments, momentum and free-body diagrams: where thrust comes from.
- **Dynamics & vibration basics** (f6, L2) needs f5, f4: Rigid-body rotation, inertia, natural frequency and resonance of spring-mass systems. *Hands-on:* Measure the natural frequency of a ruler clamped to a desk with a phone accelerometer app and compare with theory.
- **Probability & statistics** (f7, L2) needs f2: Distributions, regression and uncertainty; the basis of reliability, lifing and health monitoring.
- **Numerical methods** (f8, L3) needs f3, f4: Root finding, interpolation, quadrature, ODE integrators and linear solvers. *Hands-on:* Write a Newton-Raphson solver and use it to find the Mach number for a given area ratio.
- **Scientific programming in Python** (f9, L2) needs f2: NumPy, SciPy and Matplotlib; the tool you will use for every calculation in this tree. *Hands-on:* Set up a Jupyter environment and plot the ISA standard atmosphere from 0 to 15 km.
- **Engineering drawing & CAD** (f10, L2) needs f1: Reading drawings, tolerances and 3D modelling in a tool such as FreeCAD or Onshape. *Hands-on:* Model a simple compressor blade and disc in FreeCAD or Onshape from published dimensions.
- **Tensor calculus & continuum mechanics** (f11, L4) needs f3, f4: Stress and strain tensors and the general balance laws that unify fluids and solids.
- **PDEs & spectral methods** (f12, L4) needs f4, f8: Wave, heat and Navier-Stokes type equations, Fourier analysis and their numerical solution.
- **Optimisation methods** (f13, L3) needs f3, f8: Gradient-based and evolutionary optimisation, constraints and adjoints.

## How jet engines work: architectures & history

The orientation module. Thrust from momentum, the five-part gas turbine, station numbering, and every architecture: turbojet, turbofan, turboprop, turboshaft, ramjet and scramjet, APU, multi-spool and geared layouts, afterburning military engines. History from Whittle and von Ohain to the GE9X and geared turbofans, with a comparative tour of today's engine families. Signature 3D model: an explodable turbofan cutaway with animated flow. Practical: identify every module on cutaways and teardown photos.

- **Newton's third law & thrust** (a1, L1) needs f5: An engine pushes air backwards so the air pushes the engine forwards; thrust equals mass flow times velocity change. *Hands-on:* Inflate a balloon, let it go along a string, and estimate its thrust from the travel time.
- **Anatomy of a gas turbine** (a2, L1) needs a1: Inlet, compressor, combustor, turbine and nozzle, and what each does to the air.
- **Engine station numbering** (a3, L2) needs a2: The standard numbering of positions through the engine (SAE ARP755), used in every textbook and data sheet.
- **Turbojet** (a4, L1) needs a2: The simplest jet engine: all air goes through the core and leaves as a fast, hot jet.
- **Turbofan & bypass ratio** (a5, L1) needs a4: Most air bypasses the core and is pushed by a large fan; the key to quiet, efficient airliners.
- **Turboprop & turboshaft** (a6, L1) needs a4: The turbine drives a propeller or a helicopter rotor through a gearbox instead of making jet thrust.
- **Ramjets, scramjets & pulse jets** (a7, L2) needs a4: Engines with no rotating machinery, compressing air by forward speed alone.
- **APUs & industrial derivatives** (a8, L2) needs a6: Auxiliary power units, marine and power-generation gas turbines derived from aero engines.
- **History: Whittle to the high-bypass era** (a9, L1) needs a2: From Frank Whittle and Hans von Ohain in the 1930s through the 747's JT9D to today's giant fans.
- **Engine families compared** (a10, L2) needs a5, a9: GE90 and GE9X, Rolls-Royce Trent, CFM LEAP, Pratt & Whitney GTF, and military F119 and F135. *Hands-on:* Build a comparison table of five engines: thrust, bypass ratio, pressure ratio, fan diameter, weight.
- **Multi-spool & geared architectures** (a11, L2) needs a5: Two and three shafts at different speeds, and gearboxes that let the fan turn slowly.
- **Military engines & afterburning** (a12, L3) needs a11: Low-bypass fans, reheat, variable cycles and the trade-offs of supersonic flight.
- **Cutaway & teardown study** (a13, L2) needs a3: Recognising every part on a real engine or museum cutaway. *Hands-on:* Visit a museum cutaway or use teardown photos to label every station and component, then sketch the gas path.

## Thermofluids: thermodynamics, fluids & gas dynamics

First and second laws, entropy, ideal-gas properties, control-volume conservation, boundary layers and turbulence, then compressible flow: isentropic relations, choking, normal and oblique shocks, Fanno and Rayleigh flow, and finally CFD from finite volumes to LES and DNS. This is the physics language that cycles, turbomachinery, inlets and combustors are written in. 3D: draggable T-s diagrams, shock trains, a growing boundary layer. Practical: SU2 or OpenFOAM nozzle and airfoil cases.

- **First law & thermodynamic properties** (t1, L2) needs f2: Energy conservation, enthalpy, work and heat in open and closed systems.
- **Second law & entropy** (t2, L2) needs t1: Why real processes lose work, and how entropy measures it.
- **Ideal gas & gas properties** (t3, L2) needs t1: Specific heats, gamma, and how they change with temperature and fuel-air ratio. *Hands-on:* Code temperature-dependent cp for air from NASA polynomials and compare constant-cp errors at 1,700 K.
- **Fluid statics & Bernoulli** (t4, L1) needs f5: Pressure, buoyancy and the trade between pressure and velocity in a flow.
- **Control-volume conservation laws** (t5, L2) needs t1, t4, f3: Mass, momentum and energy balances on a box drawn around any component.
- **Viscous flow & boundary layers** (t6, L3) needs t5, f4: Friction near walls, laminar and turbulent layers, separation and adverse pressure gradients.
- **Turbulence & its modelling** (t7, L4) needs t6, f12: Turbulent energy cascade and RANS, LES and DNS approaches to predicting it.
- **Compressible flow & isentropic relations** (t8, L3) needs t3, t5: Mach number, stagnation properties, area-velocity relation and choking. *Hands-on:* Tabulate isentropic flow functions in Python and reproduce a textbook gas table.
- **Shocks & expansion waves** (t9, L3) needs t8: Normal and oblique shocks and Prandtl-Meyer expansions. *Hands-on:* Photograph shock diamonds in a video of an afterburner and estimate the jet Mach number from their spacing.
- **Fanno & Rayleigh flow** (t10, L3) needs t8: Compressible flow with friction and with heat addition: the physics of ducts and combustors.
- **Airfoil & cascade aerodynamics** (t11, L2) needs t4: Lift, drag, incidence and how blades in a row behave like wings.
- **CFD fundamentals** (t12, L3) needs t5, f8, f9: Finite-volume discretisation, meshing, boundary conditions and verifying results. *Hands-on:* Run a 2D convergent-divergent nozzle in SU2 or OpenFOAM and compare the shock position with 1D theory.
- **Exergy & loss accounting** (t13, L4) needs t2: Tracing where useful work is destroyed across an engine, component by component.
- **High-fidelity CFD: LES & DNS** (t14, L5) needs t7, t12: Scale-resolving simulation, high-order schemes and exascale computing for turbomachinery.

## Cycle analysis & engine performance

Thermodynamic design of the whole engine: the thrust equation, Brayton cycle, thermal, propulsive and overall efficiency, specific thrust and TSFC, polytropic efficiency, on-design parametric analysis, off-design matching on component maps, ratings and flat rating, transients, deterioration, mission-based sizing and variable-cycle research. 3D: a live engine whose station temperatures and pressures update as you change bypass ratio, pressure ratio and turbine entry temperature. Practical: write a cycle model in Python, then rebuild it in pyCycle or GasTurb.

- **The thrust equation** (c1, L2) needs a1, t5: Net thrust from momentum change and nozzle pressure terms, minus ram drag. *Hands-on:* Compute thrust for a turbojet given mass flow, jet velocity and flight speed, with and without a pressure term.
- **Ideal Brayton cycle** (c2, L2) needs t2, t3: Compression, heat addition, expansion and rejection; efficiency set by pressure ratio.
- **Thermal, propulsive & overall efficiency** (c3, L2) needs c1, c2: Why a big slow jet beats a small fast one, and how the two efficiencies combine.
- **Specific thrust & TSFC** (c4, L2) needs c3: The two figures of merit every engine is judged by.
- **Component losses & polytropic efficiency** (c5, L3) needs c2, t8: Real compressors and turbines, pressure losses and why polytropic efficiency is used.
- **Parametric on-design cycle analysis** (c6, L3) needs c4, c5: Choosing bypass ratio, pressure ratio and turbine entry temperature for a design point. *Hands-on:* Write a Python turbofan cycle model and plot TSFC against specific thrust for a sweep of bypass ratios.
- **Off-design & component matching** (c7, L4) needs c6, m4: How components on a shaft find a joint operating point away from the design condition.
- **Ratings & performance maps** (c8, L4) needs c7: Take-off, climb and cruise ratings, flat rating and how thrust changes with altitude and speed.
- **Mission analysis & engine sizing** (c9, L4) needs c6: Sizing an engine for a whole aircraft mission, not one point.
- **Transient performance** (c10, L4) needs c7, f4: Accelerations, decelerations, spool inertia, heat soakage and surge margin use.
- **Deterioration & gas path analysis** (c11, L4) needs c7: How wear shifts component efficiencies, and inferring them from measurements.
- **Cycle tools: GasTurb, NPSS, pyCycle** (c12, L3) needs c6, f9: Industry and open-source tools for building full engine performance models. *Hands-on:* Rebuild your Python model in NASA pyCycle and match its design point within one percent.
- **Adaptive cycles & cycle optimisation** (c13, L5) needs c9, f13: Three-stream adaptive engines and optimising cycles with mission and technology uncertainty.

## Inlets, nozzles, installation & acoustics

Everything the air meets before the fan and after the turbine, and the noise it makes: subsonic and supersonic inlets, distortion, nacelles and pylons, convergent and convergent-divergent nozzles, mixers, afterburners, vectoring and thrust reversers, propulsion-airframe integration and boundary-layer ingestion. Acoustics from decibels to Lighthill's analogy, fan tones, acoustic liners and noise certification. 3D: supersonic inlet shock system, cascade reverser deployment. Practical: nozzle CFD and a phone-based noise measurement lab.

- **Subsonic inlets & lip design** (i1, L3) needs t6, t8: Delivering uniform, low-loss air to the fan at take-off, cruise and crosswind.
- **Supersonic inlets** (i2, L4) needs t9, i1: Shock systems, ramps, bleed, buzz and unstart.
- **Inlet distortion & fan coupling** (i3, L4) needs i1, m3: Non-uniform flow into the fan and its effect on stall margin and blade vibration.
- **Nozzles: convergent & C-D** (i4, L3) needs t8: Choking, under- and over-expansion, and nozzle sizing. *Hands-on:* Build a printed or cardboard C-D nozzle on a shop-vac or compressed air line and measure pressures.
- **Mixers, afterburners & vectoring** (i5, L4) needs i4, b3: Mixing core and bypass flows, reheat systems and thrust vectoring nozzles.
- **Thrust reversers** (i6, L3) needs i4: Cascade, target and pivoting-door reversers and their loads.
- **Nacelle & pylon integration** (i7, L3) needs i1, t11: Installed drag, interference and why engine placement matters.
- **Acoustics basics** (i8, L2) needs f2: Sound waves, decibels, spectra and tones versus broadband noise. *Hands-on:* Record take-off noise with a phone at an airport fence and plot its spectrum in Python.
- **Jet noise & Lighthill's analogy** (i9, L4) needs i8, t7: Turbulent mixing as a sound source and how bypass ratio reduces it.
- **Fan noise & acoustic liners** (i10, L4) needs i8, m3: Rotor-stator tones, buzz-saw noise and honeycomb liners that absorb them.
- **Noise certification** (i11, L3) needs i8: ICAO Annex 16 Volume I, EPNdB and the three certification points.
- **Boundary-layer ingestion & PAI** (i12, L5) needs i7, c9: Swallowing the airframe's slow air for efficiency, and propulsion-airframe integration research.

## Turbomachinery aerodynamics

The heart of the engine: Euler's equation, velocity triangles, flow and loading coefficients, reaction, axial fans and compressors, centrifugal compressors, axial turbines, loss mechanisms, stall and surge, meanline and throughflow design, 3D blade shaping with sweep and lean, turbomachinery CFD, and research topics such as stall inception, rotor-stator interaction, flutter and forced response. 3D: a rotating stage with live velocity triangles and a compressor map with a surge line. Practical: a meanline design code and blade-row CFD.

- **Euler equation & velocity triangles** (m1, L2) needs c1, f3: Work done by a rotor equals the change in swirl times blade speed. *Hands-on:* Draw velocity triangles for a fan blade at hub and tip from published dimensions and rpm.
- **Flow coefficient, loading & reaction** (m2, L3) needs m1: Dimensionless parameters and the Smith chart for choosing stage shapes.
- **Axial compressors & fans** (m3, L3) needs m2, t6: Diffusion, stage pressure ratio, transonic fans and multi-stage matching.
- **Compressor maps, stall & surge** (m4, L3) needs m3: Speed lines, working line, rotating stall, surge cycles and margin. *Hands-on:* Use a car turbocharger map to plot the working line of a small engine and find the surge margin.
- **Centrifugal compressors** (m5, L3) needs m2: Impellers, diffusers and their use in small engines and helicopter turboshafts.
- **Axial turbines** (m6, L3) needs m2: Nozzle guide vanes, rotors, high work stages and choking.
- **Loss mechanisms** (m7, L4) needs m3, m6, t9: Profile, secondary, tip-leakage and shock losses and how to predict them.
- **3D blade design** (m8, L4) needs m7, f10: From 2D profiles to stacked 3D blades with sweep, lean and end-wall contouring.
- **Meanline & throughflow design** (m9, L4) needs m2, c6: First-pass design of a multi-stage machine along its mean radius, then across the span. *Hands-on:* Write a meanline code for a 3-stage compressor and check it against a published design.
- **Turbomachinery CFD** (m10, L4) needs m8, t12: Multi-row steady and unsteady RANS with mixing planes. *Hands-on:* Run a single blade-row case (e.g. NASA Rotor 37) and compare the speed line with test data.
- **Stall inception & stability control** (m11, L5) needs m4, t7: Spikes and modal waves, casing treatment and active control.
- **Flutter & forced response** (m12, L5) needs m8, s5: Coupled fluid-structure vibration of blades.
- **Unsteady rotor-stator interaction** (m13, L5) needs m10: Wakes, potential fields, clocking and harmonic-balance methods.

## Combustion, fuels & emissions

Stoichiometry, heating value, flame temperature and equilibrium, chemical kinetics, premixed and diffusion flames, sprays, ignition and blowout, combustor architecture and liner layout, NOx, CO and soot formation, low-emission rich-quench-lean and lean-burn concepts, thermoacoustics and turbulent combustion modelling, plus fuels: Jet A specifications, SAF pathways and contrails. 3D: an annular combustor cutaway with swirling spray and flame zones. Practical: Cantera flame temperature and NOx calculations.

- **Combustion chemistry basics** (b1, L1) needs f1: Fuel plus oxygen gives heat, CO2 and water; stoichiometry and heating value. *Hands-on:* Compute the stoichiometric fuel-air ratio of kerosene and how much air a 777 burns per second at cruise.
- **Flame temperature & equilibrium** (b2, L2) needs b1, t1: Adiabatic flame temperature, dissociation and chemical equilibrium.
- **Combustor architecture** (b3, L2) needs a2: Annular and can combustors, swirlers, primary, intermediate and dilution zones.
- **Chemical kinetics** (b4, L3) needs b2, f4: Reaction rates, mechanisms and ignition delay. *Hands-on:* Use Cantera to compute ignition delay of a kerosene surrogate against temperature.
- **Premixed & diffusion flames** (b5, L3) needs b4, t6: Flame speed, stretch, stabilisation and flammability limits.
- **Atomisation & sprays** (b6, L3) needs t6: Pressure-swirl and airblast atomisers, droplet size and evaporation.
- **Ignition, relight & lean blowout** (b7, L3) needs b5, b6: Starting at altitude and keeping the flame alight.
- **Emissions: NOx, CO, UHC & soot** (b8, L3) needs b4: How each pollutant forms and the trade-offs between them. *Hands-on:* Use Cantera to map thermal NOx against equivalence ratio and residence time.
- **Low-emission combustors** (b9, L4) needs b8, b5: Rich-quench-lean, lean-burn (e.g. TAPS) and lean premixed prevaporised concepts.
- **Thermoacoustic instabilities** (b10, L5) needs b9, i8: Flame-acoustic coupling that can shake a combustor apart, and how to damp it.
- **Turbulent combustion modelling** (b11, L5) needs b5, t7: Flamelet, PDF and LES approaches to reacting flow.
- **Jet fuels & specifications** (b12, L2) needs b1: Jet A, Jet A-1 and JP-8: properties, freezing point and thermal stability.
- **Sustainable aviation fuels** (b13, L3) needs b12: HEFA, Fischer-Tropsch, alcohol-to-jet and e-fuels, blending limits and lifecycle CO2.
- **Contrails & non-CO2 effects** (b14, L4) needs b8: Soot, water vapour and contrail cirrus and their climate impact.

## Heat transfer, cooling & secondary air

How turbine blades survive gas hotter than their own melting point: conduction, convection and radiation, correlations, internal cooling with ribs, pins and impingement, film cooling, thermal barrier coatings, combustor liner cooling, the secondary air system with cavities and rim seals, rotating-disc heat transfer, oil and fuel thermal management, conjugate simulation and experimental methods. 3D: a transparent cooled turbine blade showing internal passages and film rows. Practical: a 1D blade-cooling model and a conjugate heat transfer case.

- **Conduction, convection & radiation** (h1, L2) needs t1, f4: The three modes of heat transfer and simple resistance networks.
- **Convective correlations** (h2, L3) needs h1, t6: Nusselt, Reynolds and Prandtl numbers, and estimating heat transfer coefficients.
- **Internal blade cooling** (h3, L4) needs h2, m6: Serpentine passages, rib turbulators, pin fins and impingement.
- **Film cooling** (h4, L4) needs h2: Blowing a protective layer of cool air over the surface, and its effectiveness.
- **Thermal barrier coatings** (h5, L3) needs h1, x5: Ceramic layers that drop metal temperature by 100 K or more.
- **Secondary air system** (h6, L4) needs h2, s7: Internal flows that cool discs, seal cavities and balance bearing loads.
- **Combustor liner cooling** (h7, L3) needs h2, b3: Effusion, film and tile cooling of the combustor walls.
- **Conjugate heat transfer** (h8, L5) needs h3, t12: Solving fluid and solid temperature together for accurate blade life.
- **Thermal management** (h9, L3) needs h2: Oil and fuel heat exchangers and the growing heat loads of electrified aircraft.
- **Rotating-cavity heat transfer** (h10, L5) needs h6: Buoyancy-driven flow and heat transfer in rotating disc cavities.
- **Experimental heat transfer** (h11, L4) needs h2: Liquid crystals, infrared thermography and transient techniques. *Hands-on:* Measure a heat transfer coefficient on a heated plate in a fan jet with a thermal camera or thermocouples.
- **Blade cooling design model** (h12, L4) needs h3, h4: 1D network models linking coolant flow to metal temperature and life. *Hands-on:* Build a 1D cooled-blade model in Python and find the coolant flow that keeps metal below 1,300 K.

## Materials & manufacturing

From crystal structure to engine metal: mechanical properties, titanium alloys, nickel superalloys and gamma-prime strengthening, single-crystal casting, powder-metallurgy discs, ceramic matrix composites, composite fan blades, coatings, oxidation and corrosion, and manufacturing (forging, investment casting, machining, blisks, additive). Non-destructive testing and alloy design by ICME at the frontier. 3D: zoom from blade to grain to gamma-prime cuboids, and the investment-casting sequence. Practical: tensile data analysis and a materials selection study.

- **Materials science basics** (x1, L1) needs f1: Atoms, crystals, grains and phases: why metals behave as they do.
- **Mechanical properties** (x2, L2) needs x1, f5: Stress-strain curves, strength, ductility, toughness and hardness. *Hands-on:* Analyse a published tensile test data set to extract modulus, yield and ultimate strength.
- **Nickel superalloys** (x3, L3) needs x2: Gamma-prime precipitation strengthening and why these alloys survive in turbines.
- **Single-crystal & DS casting** (x4, L4) needs x3: Removing grain boundaries to beat creep in turbine blades.
- **Coatings** (x5, L3) needs x3: Bond coats, aluminides, thermal and environmental barrier coatings.
- **Titanium alloys** (x6, L3) needs x2: Light, strong alloys for fans and compressors, and titanium fire risk.
- **Ceramic matrix composites** (x7, L4) needs x2: SiC/SiC parts that run hotter than metal with less cooling.
- **Polymer composite fan blades & cases** (x8, L3) needs x2: Carbon-fibre fan blades and Kevlar-wrapped containment cases.
- **Powder-metallurgy discs** (x9, L4) needs x3: Fine-grain nickel discs for the highest-stressed rotating parts.
- **Forging, casting & machining** (x10, L3) needs x2, f10: Investment casting, closed-die forging, blisks and precision machining.
- **Additive manufacturing** (x11, L3) needs x10: 3D-printed fuel nozzles, brackets and repair of blades.
- **Non-destructive testing** (x12, L3) needs x2: Ultrasonic, eddy current, X-ray and fluorescent penetrant inspection. *Hands-on:* Try a dye-penetrant kit on a cracked metal part and document the indication.
- **Oxidation, corrosion & degradation** (x13, L4) needs x3: Hot corrosion, oxidation and rafting of superalloys in service.
- **Alloy design & ICME** (x14, L5) needs x3, x9: Designing new alloys computationally with CALPHAD and multiscale models.

## Mechanical design, structures & rotordynamics

Keeping a 10,000 rpm machine in one piece for tens of thousands of hours: centrifugal stress in blades and discs, finite elements, low- and high-cycle fatigue, creep and lifing, fracture mechanics and damage tolerance, blade vibration and Campbell diagrams, rotordynamics, bearings, seals and squeeze-film dampers, lubrication, gearboxes, containment and bird strike, plus probabilistic lifing and mistuning research. 3D: whirling rotor mode shapes and a blade-off event. Practical: CalculiX disc stress and a critical-speed code.

- **Centrifugal stress in blades & discs** (s1, L2) needs f5, x2: Rotating parts pull themselves apart; hoop and radial stresses in discs. *Hands-on:* Compute the root stress of a fan blade at red-line speed with a simple tapered-beam model.
- **Finite element analysis** (s2, L3) needs s1, f8: Meshing, element types, boundary conditions and verifying results. *Hands-on:* Model a turbine disc in CalculiX and compare burst margin with hand calculation.
- **Fatigue: LCF & HCF** (s3, L3) needs x2: Low-cycle fatigue from flights and high-cycle fatigue from vibration; Goodman diagrams.
- **Creep & lifing** (s4, L4) needs s3, x3: Larson-Miller curves and calculating safe life of hot parts.
- **Blade vibration & Campbell diagrams** (s5, L3) needs f6, s1: Natural frequencies, engine-order excitation and resonance crossings. *Hands-on:* Tap-test a metal ruler or blade, find its modes from a microphone recording, and draw a Campbell diagram.
- **Rotordynamics** (s6, L4) needs f6, s2: Critical speeds, unbalance response, whirl and stability of shafts. *Hands-on:* Write a Jeffcott rotor model and then a transfer-matrix code to find the first two critical speeds.
- **Bearings, seals & dampers** (s7, L3) needs f6: Ball and roller bearings, labyrinth and brush seals, squeeze-film dampers.
- **Lubrication & oil system** (s8, L3) needs s7: Oil pumps, scavenge, filters, chip detectors and oil cooling.
- **Gearboxes** (s9, L3) needs s7: Accessory gearboxes and the fan reduction gear of geared turbofans.
- **Containment, bird strike & FOD** (s10, L4) needs s2, x8: Keeping a released blade inside the case and surviving ingested birds.
- **Fracture mechanics & damage tolerance** (s11, L4) needs s3: Crack growth, Paris law and inspection intervals.
- **Probabilistic design & lifing** (s12, L5) needs s11, f7: Treating material and load scatter statistically to set part lives.
- **Mistuning & nonlinear dynamics** (s13, L5) needs s5, s6: Blade-to-blade variation, friction dampers and localisation of vibration.

## Controls, sensors & engine systems

The engine's nervous system: feedback control, control laws and limiters, FADEC architecture and redundancy, fuel pumps and metering, variable-geometry actuators, starting and ignition, accessories, bleed and electrical power extraction, anti-ice, and sensors for temperature, pressure, speed, vibration and oil debris. Up to certified software (DO-178C) and model-based robust control. 3D: a fuel system with live flows and an animated FADEC loop. Practical: simulate a spool-speed controller and build an Arduino thermocouple rig.

- **Control theory** (k1, L2) needs f4: Feedback, Laplace transforms, stability and PID controllers. *Hands-on:* Simulate a first-order spool model with a PID speed controller in Python and tune it.
- **Engine control laws & limiters** (k2, L3) needs k1, c4: Thrust setting by fan speed or EPR, acceleration schedules and protective limits.
- **FADEC architecture** (k3, L3) needs k2: Dual-channel electronic control, redundancy and fault accommodation.
- **Fuel system** (k4, L2) needs a2: Pumps, metering valves, manifolds and fuel nozzles.
- **Variable geometry & actuators** (k5, L3) needs k4, m4: Variable stator vanes, bleed valves and their scheduling.
- **Engine sensors** (k6, L2) needs f1: Thermocouples, EGT, pressure transducers and speed pickups.
- **Vibration & oil debris monitoring** (k7, L4) needs k6, s6: Accelerometers, tracking filters and magnetic chip detectors.
- **Starting, ignition & accessories** (k8, L2) needs k4: Air and electric starters, igniters and the start sequence.
- **Bleed & electrical power extraction** (k9, L3) needs k8: Customer bleed, generators and their effect on engine performance.
- **Model-based & robust control** (k10, L5) needs k2, f3: On-board engine models, state estimation and robust multivariable control.
- **Certified software & hardware** (k11, L4) needs k3: DO-178C and DO-254 assurance for flight-critical code.
- **Anti-ice & environmental systems** (k12, L3) needs k9: Inlet anti-icing and supplying cabin air.
- **Instrumentation lab** (k13, L2) needs k6, f9: Building and calibrating a small sensor rig. *Hands-on:* Wire a K-type thermocouple and pressure sensor to an Arduino and log a heat-gun test in Python.

## Testing, certification, operations & MRO

An engine's life after design: test cells and correlation, the certification basis (EASA CS-E, FAA Part 33), blade-off, bird, ice and endurance tests, reliability and safety analysis, operations and EGT margin, maintenance philosophy and life-limited parts, borescope inspection, shop visits, engine economics, health monitoring, gas path diagnostics, prognostics with machine learning and digital twins. 3D: a test cell walk-through and a borescope view. Practical: NASA C-MAPSS trend analysis, and the capstone of instrumenting a model turbojet.

- **Test cells & correlation** (o1, L3) needs c4, k6: Indoor and outdoor test beds, measurement uncertainty and cell correlation.
- **Certification basis** (o2, L3) needs a2: EASA CS-E, FAA 14 CFR Part 33 and ICAO environmental annexes.
- **Certification tests** (o3, L4) needs o2, s10: Blade-off, bird ingestion, ice, water, hail and 150-hour endurance tests.
- **Reliability & safety analysis** (o4, L4) needs f7, o2: FMEA, fault trees, ARP4761 and ETOPS in-flight shutdown rates.
- **Maintenance philosophy** (o5, L2) needs a2: On-condition maintenance, life-limited parts and modular design.
- **Borescope inspection** (o6, L2) needs o5: Looking inside an assembled engine to find damage. *Hands-on:* Use a cheap USB borescope inside a car engine or lawnmower and grade what you see.
- **Shop visits & overhaul** (o7, L3) needs o5: Disassembly, repair, part replacement and performance restoration.
- **Engine health monitoring** (o8, L3) needs k6, o5: Trend monitoring of EGT, fuel flow and vibration from flight data. *Hands-on:* Plot EGT margin trends from the NASA C-MAPSS turbofan degradation data set.
- **Gas path diagnostics** (o9, L4) needs o8, c11: Isolating which component has degraded from measured deltas.
- **Prognostics & machine learning** (o10, L5) needs o9, f7: Remaining useful life prediction with physics and data models. *Hands-on:* Train a remaining-useful-life model on C-MAPSS and compare with a physics-informed baseline.
- **Digital twins** (o11, L5) needs o10, c10: Per-engine models that update with fleet data to plan maintenance.
- **Engine economics** (o12, L3) needs o5: Cost of ownership, shop-visit costs and power-by-the-hour contracts.
- **Operations & EGT margin** (o13, L3) needs c4: Derate, flight envelope, hot-and-high operation and EGT margin erosion.
- **Capstone: run a model turbojet** (o14, L4) needs o1, k13, c6: Instrument and run a hobby-class micro turbojet under supervision, then match a cycle model to it. *Hands-on:* With a club or university lab and proper safety, log thrust, EGT, rpm and fuel flow from a micro turbojet and calibrate your cycle model.

## Future propulsion

Where the field is heading: climate targets, ultra-high-bypass geared fans, open fan, hybrid-electric power trains and electric machines, hydrogen combustion and cryogenic tanks, fuel cells, intercooled and recuperated cycles, distributed propulsion, pressure-gain and rotating-detonation combustion, hypersonic combined cycles, and design optimisation under uncertainty. 3D: open fan against turbofan, a rotating detonation wave. Practical: a trade study of a hybrid-electric regional aircraft.

- **Climate targets & roadmaps** (n1, L2) needs b1: Net-zero goals, CORSIA, ICAO CO2 standard and technology roadmaps.
- **Geared & ultra-high-bypass fans** (n2, L3) needs a11, c6: Bigger, slower fans and the gearbox, nacelle and weight challenges.
- **Open rotor & open fan** (n3, L4) needs n2, i10: Unducted fans for a step change in propulsive efficiency, and their noise.
- **Hybrid-electric propulsion** (n4, L4) needs k9, c9: Series, parallel and turboelectric architectures. *Hands-on:* Size a parallel-hybrid power train for a 50-seat regional aircraft and compare fuel burn.
- **Electric machines & power electronics** (n5, L3) needs f4: Motors, generators, inverters and batteries for aircraft.
- **Hydrogen combustion** (n6, L4) needs b9: Fast-burning hydrogen, flashback and micromix combustors.
- **Cryogenic hydrogen systems** (n7, L4) needs h2: Liquid hydrogen tanks, boil-off and fuel heating.
- **Fuel cells** (n8, L4) needs b2, n5: PEM and solid oxide fuel cells as aircraft power sources.
- **Pressure-gain & detonation combustion** (n9, L5) needs b5, t9: Rotating detonation engines and constant-volume combustion.
- **Hypersonic & combined cycles** (n10, L5) needs a7, i2: Scramjets, turbine-based combined cycle and precooled engines.
- **Intercooled & recuperated cycles** (n11, L4) needs c6, h2: Heat exchangers inside the engine to raise efficiency.
- **Distributed propulsion** (n12, L4) needs i7, n4: Many small propulsors spread across the airframe.
- **MDO & uncertainty quantification** (n13, L5) needs f13, c9, f7: Optimising engine and aircraft together under uncertainty. *Hands-on:* Couple your cycle model to an optimiser (e.g. OpenMDAO) and find the minimum-fuel bypass ratio for a mission.

