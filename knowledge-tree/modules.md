# Jet engine knowledge tree: modules

Levels: 1 Beginner, 2 Intermediate, 3 Advanced, 4 Graduate, 5 PhD / research. Prerequisite ids refer to concepts in any module.

## Foundations: maths, physics & computing

*Like learning your way round a kitchen before you cook: scales, timers, knives.*

The toolkit every later module leans on: algebra and units, calculus, linear algebra, ODEs and PDEs, Newtonian mechanics and vibration, probability, numerical methods, optimisation and scientific Python, plus CAD. Taught "just enough, just in time" with jet-engine examples (blade-tip speed, spool inertia, thrust unit conversions), climbing to continuum mechanics and spectral methods needed for PhD-level CFD and structures. Practical: a set of Python notebooks that become the computing backbone for every other module.

- **Algebra, trigonometry & units** (f1, L1): Manipulating equations, angles and SI or imperial units; dimensional analysis catches most engineering mistakes. *Think of it like:* Like a recipe that mixes cups and grams: get the units wrong and the cake, or the engine, fails. *Hands-on:* Convert 100,000 lbf of thrust to kN and a fuel flow in lb/h to kg/s, then check each by dimensional analysis.
- **Calculus** (f2, L1), needs f1: Derivatives and integrals: rates of change, areas and the language of every conservation law. *Think of it like:* A car's speedometer is a derivative and its odometer is an integral.
- **Vectors & linear algebra** (f3, L2), needs f2: Vectors, matrices, eigenvalues; needed for velocity triangles, stress tensors and vibration modes. *Think of it like:* Swimming across a river: your direction and the current's add up like arrows.
- **Ordinary differential equations** (f4, L2), needs f2: First and second order ODEs, damping and response; models spool dynamics, heat-up and control loops. *Think of it like:* A cup of tea cooling: how fast it cools depends on how hot it still is.
- **Newtonian mechanics & statics** (f5, L1), needs f1: Forces, moments, momentum and free-body diagrams: where thrust comes from. *Think of it like:* Push a shopping trolley and it pushes back on your hands just as hard.
- **Dynamics & vibration basics** (f6, L2), needs f5, f4: Rigid-body rotation, inertia, natural frequency and resonance of spring-mass systems. *Think of it like:* A child on a swing goes highest when you push at just the right rhythm. *Hands-on:* Measure the natural frequency of a ruler clamped to a desk with a phone accelerometer app and compare with theory.
- **Probability & statistics** (f7, L2), needs f2: Distributions, regression and uncertainty; the basis of reliability, lifing and health monitoring. *Think of it like:* A weather forecast is never certain, but you can still plan around a 70% chance of rain.
- **Numerical methods** (f8, L3), needs f3, f4: Root finding, interpolation, quadrature, ODE integrators and linear solvers. *Think of it like:* Guess and improve, like tuning a guitar string closer and closer to the note. *Hands-on:* Write a Newton-Raphson solver and use it to find the Mach number for a given area ratio.
- **Scientific programming in Python** (f9, L2), needs f2: NumPy, SciPy and Matplotlib; the tool you will use for every calculation in this tree. *Think of it like:* A calculator that remembers every step and can repeat it a million times. *Hands-on:* Set up a Jupyter environment and plot the ISA standard atmosphere from 0 to 15 km.
- **Engineering drawing & CAD** (f10, L2), needs f1: Reading drawings, tolerances and 3D modelling in a tool such as FreeCAD or Onshape. *Think of it like:* Lego instructions for real parts: everyone builds the same thing from the drawing. *Hands-on:* Model a simple compressor blade and disc in FreeCAD or Onshape from published dimensions.
- **Tensor calculus & continuum mechanics** (f11, L4), needs f3, f4: Stress and strain tensors and the general balance laws that unify fluids and solids. *Think of it like:* Treating sand on a beach as one smooth surface, even though it is made of grains.
- **PDEs & spectral methods** (f12, L4), needs f4, f8: Wave, heat and Navier-Stokes type equations, Fourier analysis and their numerical solution. *Think of it like:* How a drop of ink spreads through water, in space and time at once.
- **Optimisation methods** (f13, L3), needs f3, f8: Gradient-based and evolutionary optimisation, constraints and adjoints. *Think of it like:* Finding the lowest point of a foggy valley by always stepping downhill.

## How jet engines work: architectures & history

*Suck, squeeze, bang, blow: the whole idea fits on a napkin.*

The orientation module. Thrust from momentum, the five-part gas turbine, station numbering, and every architecture: turbojet, turbofan, turboprop, turboshaft, ramjet and scramjet, APU, multi-spool and geared layouts, afterburning military engines. History from Whittle and von Ohain to the GE9X and geared turbofans, with a comparative tour of today's engine families. Signature 3D model: an explodable turbofan cutaway with animated flow. Practical: identify every module on cutaways and teardown photos.

- **Newton's third law & thrust** (a1, L1), needs f5: An engine pushes air backwards so the air pushes the engine forwards; thrust equals mass flow times velocity change. *Think of it like:* Let go of an untied balloon: air rushes out one way and the balloon flies the other. *Hands-on:* Inflate a balloon, let it go along a string, and estimate its thrust from the travel time.
- **Anatomy of a gas turbine** (a2, L1), needs a1: Inlet, compressor, combustor, turbine and nozzle, and what each does to the air. *Think of it like:* Suck, squeeze, bang, blow: a car engine's four strokes, happening all at once in different places.
- **Engine station numbering** (a3, L2), needs a2: The standard numbering of positions through the engine (SAE ARP755), used in every textbook and data sheet. *Think of it like:* Like platform numbers at a station, so everyone knows exactly where "station 4" is.
- **Turbojet** (a4, L1), needs a2: The simplest jet engine: all air goes through the core and leaves as a fast, hot jet. *Think of it like:* A garden hose with your thumb over the end: a narrow, very fast jet.
- **Turbofan & bypass ratio** (a5, L1), needs a4: Most air bypasses the core and is pushed by a large fan; the key to quiet, efficient airliners. *Think of it like:* Rowing with a big oar beats splashing with a spoon: move lots of air gently.
- **Turboprop & turboshaft** (a6, L1), needs a4: The turbine drives a propeller or a helicopter rotor through a gearbox instead of making jet thrust. *Think of it like:* A hairdryer motor driving a propeller, except the motor is a jet engine core.
- **Ramjets, scramjets & pulse jets** (a7, L2), needs a4: Engines with no rotating machinery, compressing air by forward speed alone. *Think of it like:* A funnel pushed through the air so fast that the air squeezes itself.
- **APUs & industrial derivatives** (a8, L2), needs a6: Auxiliary power units, marine and power-generation gas turbines derived from aero engines. *Think of it like:* The small engine in the tail that keeps the lights and air conditioning on at the gate.
- **History: Whittle to the high-bypass era** (a9, L1), needs a2: From Frank Whittle and Hans von Ohain in the 1930s through the 747's JT9D to today's giant fans. *Think of it like:* Like the jump from steam trains to bullet trains, inside one lifetime.
- **Engine families compared** (a10, L2), needs a5, a9: GE90 and GE9X, Rolls-Royce Trent, CFM LEAP, Pratt & Whitney GTF, and military F119 and F135. *Think of it like:* Comparing car models: same physics, different trade-offs in size, power and fuel use. *Hands-on:* Build a comparison table of five engines: thrust, bypass ratio, pressure ratio, fan diameter, weight.
- **Multi-spool & geared architectures** (a11, L2), needs a5: Two and three shafts at different speeds, and gearboxes that let the fan turn slowly. *Think of it like:* Bicycle gears letting your legs and the wheel each turn at a comfortable speed.
- **Military engines & afterburning** (a12, L3), needs a11: Low-bypass fans, reheat, variable cycles and the trade-offs of supersonic flight. *Think of it like:* A sprinter versus a marathon runner: fighters trade fuel economy for bursts of power.
- **Cutaway & teardown study** (a13, L2), needs a3: Recognising every part on a real engine or museum cutaway. *Think of it like:* Taking apart an old clock to see how every gear fits together. *Hands-on:* Visit a museum cutaway or use teardown photos to label every station and component, then sketch the gas path.

## Thermofluids: thermodynamics, fluids & gas dynamics

*Why a bicycle pump gets hot and a spray can gets cold.*

First and second laws, entropy, ideal-gas properties, control-volume conservation, boundary layers and turbulence, then compressible flow: isentropic relations, choking, normal and oblique shocks, Fanno and Rayleigh flow, and finally CFD from finite volumes to LES and DNS. This is the physics language that cycles, turbomachinery, inlets and combustors are written in. 3D: draggable T-s diagrams, shock trains, a growing boundary layer. Practical: SU2 or OpenFOAM nozzle and airfoil cases.

- **First law & thermodynamic properties** (t1, L2), needs f2: Energy conservation, enthalpy, work and heat in open and closed systems. *Think of it like:* A bank account for energy: whatever comes in as heat or work must show up somewhere.
- **Second law & entropy** (t2, L2), needs t1: Why real processes lose work, and how entropy measures it. *Think of it like:* A room never tidies itself; mess spreads, and entropy keeps the score.
- **Ideal gas & gas properties** (t3, L2), needs t1: Specific heats, gamma, and how they change with temperature and fuel-air ratio. *Think of it like:* Air is a springy crowd of molecules, and how springy it is changes as it heats up. *Hands-on:* Code temperature-dependent cp for air from NASA polynomials and compare constant-cp errors at 1,700 K.
- **Fluid statics & Bernoulli** (t4, L1), needs f5: Pressure, buoyancy and the trade between pressure and velocity in a flow. *Think of it like:* Hold your hand out of a car window: faster air means lower pressure, and your hand lifts.
- **Control-volume conservation laws** (t5, L2), needs t1, t4, f3: Mass, momentum and energy balances on a box drawn around any component. *Think of it like:* Counting people walking in and out of a shop to know how many are inside.
- **Viscous flow & boundary layers** (t6, L3), needs t5, f4: Friction near walls, laminar and turbulent layers, separation and adverse pressure gradients. *Think of it like:* Honey on a spoon: the layer touching the metal barely moves.
- **Turbulence & its modelling** (t7, L4), needs t6, f12: Turbulent energy cascade and RANS, LES and DNS approaches to predicting it. *Think of it like:* Smoke rising from a candle: smooth at first, then breaking into swirls.
- **Compressible flow & isentropic relations** (t8, L3), needs t3, t5: Mach number, stagnation properties, area-velocity relation and choking. *Think of it like:* Pinch a hose and the water speeds up, until in air you hit the speed of sound and can't go faster. *Hands-on:* Tabulate isentropic flow functions in Python and reproduce a textbook gas table.
- **Shocks & expansion waves** (t9, L3), needs t8: Normal and oblique shocks and Prandtl-Meyer expansions. *Think of it like:* A traffic jam that appears suddenly on a motorway: the flow changes in an instant. *Hands-on:* Photograph shock diamonds in a video of an afterburner and estimate the jet Mach number from their spacing.
- **Fanno & Rayleigh flow** (t10, L3), needs t8: Compressible flow with friction and with heat addition: the physics of ducts and combustors. *Think of it like:* Water slowing in a long rough pipe, or changing as you heat the pipe.
- **Airfoil & cascade aerodynamics** (t11, L2), needs t4: Lift, drag, incidence and how blades in a row behave like wings. *Think of it like:* Tilt your hand out of a car window and you feel it lift: every blade is a little wing.
- **CFD fundamentals** (t12, L3), needs t5, f8, f9: Finite-volume discretisation, meshing, boundary conditions and verifying results. *Think of it like:* Weather forecasting for a tiny world: chop the air into boxes and solve each one. *Hands-on:* Run a 2D convergent-divergent nozzle in SU2 or OpenFOAM and compare the shock position with 1D theory.
- **Exergy & loss accounting** (t13, L4), needs t2: Tracing where useful work is destroyed across an engine, component by component. *Think of it like:* Tracking where your salary goes each month, but for useful energy.
- **High-fidelity CFD: LES & DNS** (t14, L5), needs t7, t12: Scale-resolving simulation, high-order schemes and exascale computing for turbomachinery. *Think of it like:* Filming turbulence frame by frame in ultra-high definition instead of a blurry average.

## Cycle analysis & engine performance

*A budget for energy: where every bit of fuel ends up.*

Thermodynamic design of the whole engine: the thrust equation, Brayton cycle, thermal, propulsive and overall efficiency, specific thrust and TSFC, polytropic efficiency, on-design parametric analysis, off-design matching on component maps, ratings and flat rating, transients, deterioration, mission-based sizing and variable-cycle research. 3D: a live engine whose station temperatures and pressures update as you change bypass ratio, pressure ratio and turbine entry temperature. Practical: write a cycle model in Python, then rebuild it in pyCycle or GasTurb.

- **The thrust equation** (c1, L2), needs a1, t5: Net thrust from momentum change and nozzle pressure terms, minus ram drag. *Think of it like:* The kick of a fire hose: thrust is how much air you throw back, and how fast. *Hands-on:* Compute thrust for a turbojet given mass flow, jet velocity and flight speed, with and without a pressure term.
- **Ideal Brayton cycle** (c2, L2), needs t2, t3: Compression, heat addition, expansion and rejection; efficiency set by pressure ratio. *Think of it like:* A pressure cooker joined to a pinwheel: squeeze, heat, then let it spin something.
- **Thermal, propulsive & overall efficiency** (c3, L2), needs c1, c2: Why a big slow jet beats a small fast one, and how the two efficiencies combine. *Think of it like:* A car's fuel economy, split into how well the engine burns fuel and how well the wheels push.
- **Specific thrust & TSFC** (c4, L2), needs c3: The two figures of merit every engine is judged by. *Think of it like:* Miles per gallon and power per kilo: the two numbers every engine brags about.
- **Component losses & polytropic efficiency** (c5, L3), needs c2, t8: Real compressors and turbines, pressure losses and why polytropic efficiency is used. *Think of it like:* Friction in a bike chain: every real part loses a little energy.
- **Parametric on-design cycle analysis** (c6, L3), needs c4, c5: Choosing bypass ratio, pressure ratio and turbine entry temperature for a design point. *Think of it like:* Designing a recipe for one exact occasion before you ever cook it. *Hands-on:* Write a Python turbofan cycle model and plot TSFC against specific thrust for a sweep of bypass ratios.
- **Off-design & component matching** (c7, L4), needs c6, m4: How components on a shaft find a joint operating point away from the design condition. *Think of it like:* A team of rowers who must keep the same pace even when some of them tire.
- **Ratings & performance maps** (c8, L4), needs c7: Take-off, climb and cruise ratings, flat rating and how thrust changes with altitude and speed. *Think of it like:* A car feels weaker on a hot mountain road; engines are rated with that in mind.
- **Mission analysis & engine sizing** (c9, L4), needs c6: Sizing an engine for a whole aircraft mission, not one point. *Think of it like:* Choosing a car for your actual daily commute, not for its top speed.
- **Transient performance** (c10, L4), needs c7, f4: Accelerations, decelerations, spool inertia, heat soakage and surge margin use. *Think of it like:* Stamp on a car's accelerator and the engine needs a moment to spin up.
- **Deterioration & gas path analysis** (c11, L4), needs c7: How wear shifts component efficiencies, and inferring them from measurements. *Think of it like:* A runner slowing with age, and a coach working out which muscle is weak.
- **Cycle tools: GasTurb, NPSS, pyCycle** (c12, L3), needs c6, f9: Industry and open-source tools for building full engine performance models. *Think of it like:* A professional spreadsheet built just for engines. *Hands-on:* Rebuild your Python model in NASA pyCycle and match its design point within one percent.
- **Adaptive cycles & cycle optimisation** (c13, L5), needs c9, f13: Three-stream adaptive engines and optimising cycles with mission and technology uncertainty. *Think of it like:* A car that can switch between sport and eco mode mid-journey.

## Inlets, nozzles, installation & acoustics

*The engine's mouth, its exhaust pipe and its voice.*

Everything the air meets before the fan and after the turbine, and the noise it makes: subsonic and supersonic inlets, distortion, nacelles and pylons, convergent and convergent-divergent nozzles, mixers, afterburners, vectoring and thrust reversers, propulsion-airframe integration and boundary-layer ingestion. Acoustics from decibels to Lighthill's analogy, fan tones, acoustic liners and noise certification. 3D: supersonic inlet shock system, cascade reverser deployment. Practical: nozzle CFD and a phone-based noise measurement lab.

- **Subsonic inlets & lip design** (i1, L3), needs t6, t8: Delivering uniform, low-loss air to the fan at take-off, cruise and crosswind. *Think of it like:* A trumpet's mouthpiece: shape the opening so air enters smoothly.
- **Supersonic inlets** (i2, L4), needs t9, i1: Shock systems, ramps, bleed, buzz and unstart. *Think of it like:* A snowplough's angle: slow fast air with gentle shocks instead of one big slam.
- **Inlet distortion & fan coupling** (i3, L4), needs i1, m3: Non-uniform flow into the fan and its effect on stall margin and blade vibration. *Think of it like:* Wind gusting unevenly onto a pinwheel makes it wobble.
- **Nozzles: convergent & C-D** (i4, L3), needs t8: Choking, under- and over-expansion, and nozzle sizing. *Think of it like:* A garden hose nozzle: shape the exit and you choose the speed. *Hands-on:* Build a printed or cardboard C-D nozzle on a shop-vac or compressed air line and measure pressures.
- **Mixers, afterburners & vectoring** (i5, L4), needs i4, b3: Mixing core and bypass flows, reheat systems and thrust vectoring nozzles. *Think of it like:* Throwing extra fuel on a campfire: afterburners burn fuel after the turbine for a big boost.
- **Thrust reversers** (i6, L3), needs i4: Cascade, target and pivoting-door reversers and their loads. *Think of it like:* Cupping your hand over a hose so the water sprays forwards and pushes you back.
- **Nacelle & pylon integration** (i7, L3), needs i1, t11: Installed drag, interference and why engine placement matters. *Think of it like:* A roof box adds drag to a car; where the engine hangs on the wing matters the same way.
- **Acoustics basics** (i8, L2), needs f2: Sound waves, decibels, spectra and tones versus broadband noise. *Think of it like:* Ripples spreading on a pond, measured in decibels. *Hands-on:* Record take-off noise with a phone at an airport fence and plot its spectrum in Python.
- **Jet noise & Lighthill's analogy** (i9, L4), needs i8, t7: Turbulent mixing as a sound source and how bypass ratio reduces it. *Think of it like:* Wind howling round a building: the turbulence itself makes the sound.
- **Fan noise & acoustic liners** (i10, L4), needs i8, m3: Rotor-stator tones, buzz-saw noise and honeycomb liners that absorb them. *Think of it like:* A siren's steady tone: blades passing vanes chop the air at a fixed pitch.
- **Noise certification** (i11, L3), needs i8: ICAO Annex 16 Volume I, EPNdB and the three certification points. *Think of it like:* A driving test for noise, measured at three set points around the airport.
- **Boundary-layer ingestion & PAI** (i12, L5), needs i7, c9: Swallowing the airframe's slow air for efficiency, and propulsion-airframe integration research. *Think of it like:* A cyclist drafting behind a truck, reusing slow air to save effort.

## Turbomachinery aerodynamics

*Hundreds of tiny wings working together in a relay.*

The heart of the engine: Euler's equation, velocity triangles, flow and loading coefficients, reaction, axial fans and compressors, centrifugal compressors, axial turbines, loss mechanisms, stall and surge, meanline and throughflow design, 3D blade shaping with sweep and lean, turbomachinery CFD, and research topics such as stall inception, rotor-stator interaction, flutter and forced response. 3D: a rotating stage with live velocity triangles and a compressor map with a surge line. Practical: a meanline design code and blade-row CFD.

- **Euler equation & velocity triangles** (m1, L2), needs c1, f3: Work done by a rotor equals the change in swirl times blade speed. *Think of it like:* Running in the rain: the rain falls straight down but hits you at an angle. *Hands-on:* Draw velocity triangles for a fan blade at hub and tip from published dimensions and rpm.
- **Flow coefficient, loading & reaction** (m2, L3), needs m1: Dimensionless parameters and the Smith chart for choosing stage shapes. *Think of it like:* Gear ratios for blades: a few numbers tell you whether a stage is relaxed or strained.
- **Axial compressors & fans** (m3, L3), needs m2, t6: Diffusion, stage pressure ratio, transonic fans and multi-stage matching. *Think of it like:* A relay team of tiny wings, each squeezing the air a little more.
- **Compressor maps, stall & surge** (m4, L3), needs m3: Speed lines, working line, rotating stall, surge cycles and margin. *Think of it like:* Blow too hard into a thin straw and the flow suddenly chokes and coughs back. *Hands-on:* Use a car turbocharger map to plot the working line of a small engine and find the surge margin.
- **Centrifugal compressors** (m5, L3), needs m2: Impellers, diffusers and their use in small engines and helicopter turboshafts. *Think of it like:* A salad spinner flinging air outwards.
- **Axial turbines** (m6, L3), needs m2: Nozzle guide vanes, rotors, high work stages and choking. *Think of it like:* A windmill in a hurricane of hot gas, taking energy out to turn the shaft.
- **Loss mechanisms** (m7, L4), needs m3, m6, t9: Profile, secondary, tip-leakage and shock losses and how to predict them. *Think of it like:* Leaks in a bucket: every gap and rough patch loses a bit of energy.
- **3D blade design** (m8, L4), needs m7, f10: From 2D profiles to stacked 3D blades with sweep, lean and end-wall contouring. *Think of it like:* Sculpting a blade like a wing that twists and leans to fit the flow.
- **Meanline & throughflow design** (m9, L4), needs m2, c6: First-pass design of a multi-stage machine along its mean radius, then across the span. *Think of it like:* Planning a road trip along the main road before checking every side street. *Hands-on:* Write a meanline code for a 3-stage compressor and check it against a published design.
- **Turbomachinery CFD** (m10, L4), needs m8, t12: Multi-row steady and unsteady RANS with mixing planes. *Think of it like:* A virtual wind tunnel for spinning blades. *Hands-on:* Run a single blade-row case (e.g. NASA Rotor 37) and compare the speed line with test data.
- **Stall inception & stability control** (m11, L5), needs m4, t7: Spikes and modal waves, casing treatment and active control. *Think of it like:* Spotting the first wobble of a spinning top before it falls.
- **Flutter & forced response** (m12, L5), needs m8, s5: Coupled fluid-structure vibration of blades. *Think of it like:* A flag flapping in the wind: air and structure feeding each other.
- **Unsteady rotor-stator interaction** (m13, L5), needs m10: Wakes, potential fields, clocking and harmonic-balance methods. *Think of it like:* Rowers feeling the wake of the boat in front.

## Combustion, fuels & emissions

*Keeping a candle lit in a 300 km/h wind.*

Stoichiometry, heating value, flame temperature and equilibrium, chemical kinetics, premixed and diffusion flames, sprays, ignition and blowout, combustor architecture and liner layout, NOx, CO and soot formation, low-emission rich-quench-lean and lean-burn concepts, thermoacoustics and turbulent combustion modelling, plus fuels: Jet A specifications, SAF pathways and contrails. 3D: an annular combustor cutaway with swirling spray and flame zones. Practical: Cantera flame temperature and NOx calculations.

- **Combustion chemistry basics** (b1, L1), needs f1: Fuel plus oxygen gives heat, CO2 and water; stoichiometry and heating value. *Think of it like:* A cake recipe: get the ratio of fuel to oxygen wrong and it goes badly. *Hands-on:* Compute the stoichiometric fuel-air ratio of kerosene and how much air a 777 burns per second at cruise.
- **Flame temperature & equilibrium** (b2, L2), needs b1, t1: Adiabatic flame temperature, dissociation and chemical equilibrium. *Think of it like:* The hottest a campfire could ever get, if no heat escaped.
- **Combustor architecture** (b3, L2), needs a2: Annular and can combustors, swirlers, primary, intermediate and dilution zones. *Think of it like:* A fireplace with a chimney: a fire zone first, then extra air to cool the gases.
- **Chemical kinetics** (b4, L3), needs b2, f4: Reaction rates, mechanisms and ignition delay. *Think of it like:* Some reactions are slow rust, others a lightning flash; kinetics is the timing. *Hands-on:* Use Cantera to compute ignition delay of a kerosene surrogate against temperature.
- **Premixed & diffusion flames** (b5, L3), needs b4, t6: Flame speed, stretch, stabilisation and flammability limits. *Think of it like:* A gas-stove flame versus a candle flame: premixed versus diffusion.
- **Atomisation & sprays** (b6, L3), needs t6: Pressure-swirl and airblast atomisers, droplet size and evaporation. *Think of it like:* Perfume spray versus pouring from the bottle: tiny drops burn fast.
- **Ignition, relight & lean blowout** (b7, L3), needs b5, b6: Starting at altitude and keeping the flame alight. *Think of it like:* Lighting a match in a strong wind, and keeping it lit.
- **Emissions: NOx, CO, UHC & soot** (b8, L3), needs b4: How each pollutant forms and the trade-offs between them. *Think of it like:* A car's exhaust test: everything that comes out besides CO2 and water. *Hands-on:* Use Cantera to map thermal NOx against equivalence ratio and residence time.
- **Low-emission combustors** (b9, L4), needs b8, b5: Rich-quench-lean, lean-burn (e.g. TAPS) and lean premixed prevaporised concepts. *Think of it like:* Burning lean, like a gas stove's clean blue flame, to make less NOx.
- **Thermoacoustic instabilities** (b10, L5), needs b9, i8: Flame-acoustic coupling that can shake a combustor apart, and how to damp it. *Think of it like:* Microphone feedback squeal, but with fire.
- **Turbulent combustion modelling** (b11, L5), needs b5, t7: Flamelet, PDF and LES approaches to reacting flow. *Think of it like:* Forecasting where every flicker of a bonfire will go.
- **Jet fuels & specifications** (b12, L2), needs b1: Jet A, Jet A-1 and JP-8: properties, freezing point and thermal stability. *Think of it like:* Diesel versus petrol at the pump: jet fuel has its own strict recipe.
- **Sustainable aviation fuels** (b13, L3), needs b12: HEFA, Fischer-Tropsch, alcohol-to-jet and e-fuels, blending limits and lifecycle CO2. *Think of it like:* Used cooking oil and farm waste turned into jet fuel.
- **Contrails & non-CO2 effects** (b14, L4), needs b8: Soot, water vapour and contrail cirrus and their climate impact. *Think of it like:* The white trails behind planes, which can warm the planet more than you'd think.

## Heat transfer, cooling & secondary air

*Blowing on hot soup, done with extreme engineering.*

How turbine blades survive gas hotter than their own melting point: conduction, convection and radiation, correlations, internal cooling with ribs, pins and impingement, film cooling, thermal barrier coatings, combustor liner cooling, the secondary air system with cavities and rim seals, rotating-disc heat transfer, oil and fuel thermal management, conjugate simulation and experimental methods. 3D: a transparent cooled turbine blade showing internal passages and film rows. Practical: a 1D blade-cooling model and a conjugate heat transfer case.

- **Conduction, convection & radiation** (h1, L2), needs t1, f4: The three modes of heat transfer and simple resistance networks. *Think of it like:* A spoon in hot soup (conduction), wind on your face (convection), sun on your skin (radiation).
- **Convective correlations** (h2, L3), needs h1, t6: Nusselt, Reynolds and Prandtl numbers, and estimating heat transfer coefficients. *Think of it like:* Why a breeze cools you faster than still air, put into numbers.
- **Internal blade cooling** (h3, L4), needs h2, m6: Serpentine passages, rib turbulators, pin fins and impingement. *Think of it like:* Cool air running through channels inside the blade, like veins carrying blood.
- **Film cooling** (h4, L4), needs h2: Blowing a protective layer of cool air over the surface, and its effectiveness. *Think of it like:* Blowing on hot soup: a thin layer of cool air shields the surface.
- **Thermal barrier coatings** (h5, L3), needs h1, x5: Ceramic layers that drop metal temperature by 100 K or more. *Think of it like:* An oven glove for turbine blades.
- **Secondary air system** (h6, L4), needs h2, s7: Internal flows that cool discs, seal cavities and balance bearing loads. *Think of it like:* A building's hidden ventilation system, inside the engine.
- **Combustor liner cooling** (h7, L3), needs h2, b3: Effusion, film and tile cooling of the combustor walls. *Think of it like:* A double-walled pan that keeps its outer wall cool.
- **Conjugate heat transfer** (h8, L5), needs h3, t12: Solving fluid and solid temperature together for accurate blade life. *Think of it like:* Working out how hot the soup and the bowl get, together.
- **Thermal management** (h9, L3), needs h2: Oil and fuel heat exchangers and the growing heat loads of electrified aircraft. *Think of it like:* A car radiator: oil and fuel swap heat to stay in the right range.
- **Rotating-cavity heat transfer** (h10, L5), needs h6: Buoyancy-driven flow and heat transfer in rotating disc cavities. *Think of it like:* Air swirling inside a spinning salad bowl that is warm at the rim.
- **Experimental heat transfer** (h11, L4), needs h2: Liquid crystals, infrared thermography and transient techniques. *Think of it like:* A thermal camera turning heat into a colour picture. *Hands-on:* Measure a heat transfer coefficient on a heated plate in a fan jet with a thermal camera or thermocouples.
- **Blade cooling design model** (h12, L4), needs h3, h4: 1D network models linking coolant flow to metal temperature and life. *Think of it like:* Working out how much cooling a pot needs so it never boils over. *Hands-on:* Build a 1D cooled-blade model in Python and find the coolant flow that keeps metal below 1,300 K.

## Materials & manufacturing

*Metals that stay strong while glowing red hot.*

From crystal structure to engine metal: mechanical properties, titanium alloys, nickel superalloys and gamma-prime strengthening, single-crystal casting, powder-metallurgy discs, ceramic matrix composites, composite fan blades, coatings, oxidation and corrosion, and manufacturing (forging, investment casting, machining, blisks, additive). Non-destructive testing and alloy design by ICME at the frontier. 3D: zoom from blade to grain to gamma-prime cuboids, and the investment-casting sequence. Practical: tensile data analysis and a materials selection study.

- **Materials science basics** (x1, L1), needs f1: Atoms, crystals, grains and phases: why metals behave as they do. *Think of it like:* Metals are oranges stacked in a crate; how they stack decides how strong they are.
- **Mechanical properties** (x2, L2), needs x1, f5: Stress-strain curves, strength, ductility, toughness and hardness. *Think of it like:* A rubber band versus chewing gum: strength, stiffness and toughness are different things. *Hands-on:* Analyse a published tensile test data set to extract modulus, yield and ultimate strength.
- **Nickel superalloys** (x3, L3), needs x2: Gamma-prime precipitation strengthening and why these alloys survive in turbines. *Think of it like:* Reinforced concrete at the atomic scale: tiny cubes block slipping and cracks.
- **Single-crystal & DS casting** (x4, L4), needs x3: Removing grain boundaries to beat creep in turbine blades. *Think of it like:* One giant crystal, like a single block of ice with no cracks between grains.
- **Coatings** (x5, L3), needs x3: Bond coats, aluminides, thermal and environmental barrier coatings. *Think of it like:* Sunscreen and paint for metal.
- **Titanium alloys** (x6, L3), needs x2: Light, strong alloys for fans and compressors, and titanium fire risk. *Think of it like:* As strong as steel at about half the weight, like a bike frame upgrade.
- **Ceramic matrix composites** (x7, L4), needs x2: SiC/SiC parts that run hotter than metal with less cooling. *Think of it like:* Pottery that doesn't shatter: ceramic fibres woven inside ceramic.
- **Polymer composite fan blades & cases** (x8, L3), needs x2: Carbon-fibre fan blades and Kevlar-wrapped containment cases. *Think of it like:* A carbon-fibre bicycle or tennis racket, shaped into a fan blade.
- **Powder-metallurgy discs** (x9, L4), needs x3: Fine-grain nickel discs for the highest-stressed rotating parts. *Think of it like:* Pressing metal powder like a cake mix so every bit is identical.
- **Forging, casting & machining** (x10, L3), needs x2, f10: Investment casting, closed-die forging, blisks and precision machining. *Think of it like:* A blacksmith's hammer, a chocolate mould and a precision lathe.
- **Additive manufacturing** (x11, L3), needs x10: 3D-printed fuel nozzles, brackets and repair of blades. *Think of it like:* A 3D printer that prints metal.
- **Non-destructive testing** (x12, L3), needs x2: Ultrasonic, eddy current, X-ray and fluorescent penetrant inspection. *Think of it like:* An X-ray at the doctor's, for metal parts. *Hands-on:* Try a dye-penetrant kit on a cracked metal part and document the indication.
- **Oxidation, corrosion & degradation** (x13, L4), needs x3: Hot corrosion, oxidation and rafting of superalloys in service. *Think of it like:* Rust, but at 1,000 °C and much sneakier.
- **Alloy design & ICME** (x14, L5), needs x3, x9: Designing new alloys computationally with CALPHAD and multiscale models. *Think of it like:* Inventing a new recipe on a computer before baking it.

## Mechanical design, structures & rotordynamics

*A washing machine on spin, at 10,000 rpm, for 30 years.*

Keeping a 10,000 rpm machine in one piece for tens of thousands of hours: centrifugal stress in blades and discs, finite elements, low- and high-cycle fatigue, creep and lifing, fracture mechanics and damage tolerance, blade vibration and Campbell diagrams, rotordynamics, bearings, seals and squeeze-film dampers, lubrication, gearboxes, containment and bird strike, plus probabilistic lifing and mistuning research. 3D: whirling rotor mode shapes and a blade-off event. Practical: CalculiX disc stress and a critical-speed code.

- **Centrifugal stress in blades & discs** (s1, L2), needs f5, x2: Rotating parts pull themselves apart; hoop and radial stresses in discs. *Think of it like:* Swing a bucket of water round your head and feel it pull outwards. *Hands-on:* Compute the root stress of a fan blade at red-line speed with a simple tapered-beam model.
- **Finite element analysis** (s2, L3), needs s1, f8: Meshing, element types, boundary conditions and verifying results. *Think of it like:* Cutting a part into thousands of tiny Lego bricks and solving each one. *Hands-on:* Model a turbine disc in CalculiX and compare burst margin with hand calculation.
- **Fatigue: LCF & HCF** (s3, L3), needs x2: Low-cycle fatigue from flights and high-cycle fatigue from vibration; Goodman diagrams. *Think of it like:* Bend a paperclip back and forth and it eventually snaps.
- **Creep & lifing** (s4, L4), needs s3, x3: Larson-Miller curves and calculating safe life of hot parts. *Think of it like:* A bookshelf slowly sagging over the years under heavy books.
- **Blade vibration & Campbell diagrams** (s5, L3), needs f6, s1: Natural frequencies, engine-order excitation and resonance crossings. *Think of it like:* A wine glass shattering when a singer hits its exact note. *Hands-on:* Tap-test a metal ruler or blade, find its modes from a microphone recording, and draw a Campbell diagram.
- **Rotordynamics** (s6, L4), needs f6, s2: Critical speeds, unbalance response, whirl and stability of shafts. *Think of it like:* A washing machine walking across the floor on its spin cycle. *Hands-on:* Write a Jeffcott rotor model and then a transfer-matrix code to find the first two critical speeds.
- **Bearings, seals & dampers** (s7, L3), needs f6: Ball and roller bearings, labyrinth and brush seals, squeeze-film dampers. *Think of it like:* Skateboard wheel bearings, for a shaft spinning at 10,000 rpm.
- **Lubrication & oil system** (s8, L3), needs s7: Oil pumps, scavenge, filters, chip detectors and oil cooling. *Think of it like:* Engine oil in a car: it cools, cleans and lubricates.
- **Gearboxes** (s9, L3), needs s7: Accessory gearboxes and the fan reduction gear of geared turbofans. *Think of it like:* Bicycle gears built to carry tens of thousands of horsepower.
- **Containment, bird strike & FOD** (s10, L4), needs s2, x8: Keeping a released blade inside the case and surviving ingested birds. *Think of it like:* A safety cage that catches a flying blade.
- **Fracture mechanics & damage tolerance** (s11, L4), needs s3: Crack growth, Paris law and inspection intervals. *Think of it like:* A chip in a windscreen: know how fast it grows and inspect before it spreads.
- **Probabilistic design & lifing** (s12, L5), needs s11, f7: Treating material and load scatter statistically to set part lives. *Think of it like:* Planning for the weakest part in the batch, not the average one.
- **Mistuning & nonlinear dynamics** (s13, L5), needs s5, s6: Blade-to-blade variation, friction dampers and localisation of vibration. *Think of it like:* A choir slightly out of tune, where small differences make some voices much louder.

## Controls, sensors & engine systems

*Cruise control and a dashboard full of senses.*

The engine's nervous system: feedback control, control laws and limiters, FADEC architecture and redundancy, fuel pumps and metering, variable-geometry actuators, starting and ignition, accessories, bleed and electrical power extraction, anti-ice, and sensors for temperature, pressure, speed, vibration and oil debris. Up to certified software (DO-178C) and model-based robust control. 3D: a fuel system with live flows and an animated FADEC loop. Practical: simulate a spool-speed controller and build an Arduino thermocouple rig.

- **Control theory** (k1, L2), needs f4: Feedback, Laplace transforms, stability and PID controllers. *Think of it like:* Adjusting a shower by hand until it is just the right temperature. *Hands-on:* Simulate a first-order spool model with a PID speed controller in Python and tune it.
- **Engine control laws & limiters** (k2, L3), needs k1, c4: Thrust setting by fan speed or EPR, acceleration schedules and protective limits. *Think of it like:* Cruise control rules: accelerate smoothly and never exceed the limits.
- **FADEC architecture** (k3, L3), needs k2: Dual-channel electronic control, redundancy and fault accommodation. *Think of it like:* Two pilots instead of one: if one computer fails, the other takes over.
- **Fuel system** (k4, L2), needs a2: Pumps, metering valves, manifolds and fuel nozzles. *Think of it like:* A heart pumping exactly the right amount of blood.
- **Variable geometry & actuators** (k5, L3), needs k4, m4: Variable stator vanes, bleed valves and their scheduling. *Think of it like:* Venetian blinds that open and close to manage the airflow.
- **Engine sensors** (k6, L2), needs f1: Thermocouples, EGT, pressure transducers and speed pickups. *Think of it like:* A meat thermometer and a tyre pressure gauge.
- **Vibration & oil debris monitoring** (k7, L4), needs k6, s6: Accelerometers, tracking filters and magnetic chip detectors. *Think of it like:* A doctor's stethoscope listening to the engine.
- **Starting, ignition & accessories** (k8, L2), needs k4: Air and electric starters, igniters and the start sequence. *Think of it like:* Starting a lawnmower: spin it up first, then light it.
- **Bleed & electrical power extraction** (k9, L3), needs k8: Customer bleed, generators and their effect on engine performance. *Think of it like:* Borrowing a little engine power to run the plane's electrics and cabin air.
- **Model-based & robust control** (k10, L5), needs k2, f3: On-board engine models, state estimation and robust multivariable control. *Think of it like:* A smart thermostat that predicts how the house will warm up.
- **Certified software & hardware** (k11, L4), needs k3: DO-178C and DO-254 assurance for flight-critical code. *Think of it like:* The strictest homework checking in the world, for software.
- **Anti-ice & environmental systems** (k12, L3), needs k9: Inlet anti-icing and supplying cabin air. *Think of it like:* A car's heated windscreen, for the engine's inlet.
- **Instrumentation lab** (k13, L2), needs k6, f9: Building and calibrating a small sensor rig. *Think of it like:* Building your own little weather station. *Hands-on:* Wire a K-type thermocouple and pressure sensor to an Arduino and log a heat-gun test in Python.

## Testing, certification, operations & MRO

*An MOT, a crash test and a doctor's check-up, for engines.*

An engine's life after design: test cells and correlation, the certification basis (EASA CS-E, FAA Part 33), blade-off, bird, ice and endurance tests, reliability and safety analysis, operations and EGT margin, maintenance philosophy and life-limited parts, borescope inspection, shop visits, engine economics, health monitoring, gas path diagnostics, prognostics with machine learning and digital twins. 3D: a test cell walk-through and a borescope view. Practical: NASA C-MAPSS trend analysis, and the capstone of instrumenting a model turbojet.

- **Test cells & correlation** (o1, L3), needs c4, k6: Indoor and outdoor test beds, measurement uncertainty and cell correlation. *Think of it like:* A treadmill fitness test for engines.
- **Certification basis** (o2, L3), needs a2: EASA CS-E, FAA 14 CFR Part 33 and ICAO environmental annexes. *Think of it like:* A driving licence for engines.
- **Certification tests** (o3, L4), needs o2, s10: Blade-off, bird ingestion, ice, water, hail and 150-hour endurance tests. *Think of it like:* Car crash tests, but firing birds, ice and hail at the engine.
- **Reliability & safety analysis** (o4, L4), needs f7, o2: FMEA, fault trees, ARP4761 and ETOPS in-flight shutdown rates. *Think of it like:* Checking every way a bridge could fail before opening it.
- **Maintenance philosophy** (o5, L2), needs a2: On-condition maintenance, life-limited parts and modular design. *Think of it like:* Servicing a car by its condition, not just the calendar.
- **Borescope inspection** (o6, L2), needs o5: Looking inside an assembled engine to find damage. *Think of it like:* An endoscope camera, peeking inside without taking anything apart. *Hands-on:* Use a cheap USB borescope inside a car engine or lawnmower and grade what you see.
- **Shop visits & overhaul** (o7, L3), needs o5: Disassembly, repair, part replacement and performance restoration. *Think of it like:* A full car restoration in a workshop.
- **Engine health monitoring** (o8, L3), needs k6, o5: Trend monitoring of EGT, fuel flow and vibration from flight data. *Think of it like:* A smartwatch noticing your resting heart rate creeping up. *Hands-on:* Plot EGT margin trends from the NASA C-MAPSS turbofan degradation data set.
- **Gas path diagnostics** (o9, L4), needs o8, c11: Isolating which component has degraded from measured deltas. *Think of it like:* A doctor using test results to work out which organ is the problem.
- **Prognostics & machine learning** (o10, L5), needs o9, f7: Remaining useful life prediction with physics and data models. *Think of it like:* Predicting when your tyres will wear out from how you drive. *Hands-on:* Train a remaining-useful-life model on C-MAPSS and compare with a physics-informed baseline.
- **Digital twins** (o11, L5), needs o10, c10: Per-engine models that update with fleet data to plan maintenance. *Think of it like:* A virtual copy of your engine that ages alongside the real one.
- **Engine economics** (o12, L3), needs o5: Cost of ownership, shop-visit costs and power-by-the-hour contracts. *Think of it like:* Leasing versus buying a car, but for engines.
- **Operations & EGT margin** (o13, L3), needs c4: Derate, flight envelope, hot-and-high operation and EGT margin erosion. *Think of it like:* Not flooring the accelerator every time, so the car lasts longer.
- **Capstone: run a model turbojet** (o14, L4), needs o1, k13, c6: Instrument and run a hobby-class micro turbojet under supervision, then match a cycle model to it. *Think of it like:* Building and test-firing a model engine, like a rocketry club. *Hands-on:* With a club or university lab and proper safety, log thrust, EGT, rpm and fuel flow from a micro turbojet and calibrate your cycle model.

## Future propulsion

*Electric, hydrogen and open fans: the next 30 years.*

Where the field is heading: climate targets, ultra-high-bypass geared fans, open fan, hybrid-electric power trains and electric machines, hydrogen combustion and cryogenic tanks, fuel cells, intercooled and recuperated cycles, distributed propulsion, pressure-gain and rotating-detonation combustion, hypersonic combined cycles, and design optimisation under uncertainty. 3D: open fan against turbofan, a rotating detonation wave. Practical: a trade study of a hybrid-electric regional aircraft.

- **Climate targets & roadmaps** (n1, L2), needs b1: Net-zero goals, CORSIA, ICAO CO2 standard and technology roadmaps. *Think of it like:* A diet plan for aviation's carbon footprint.
- **Geared & ultra-high-bypass fans** (n2, L3), needs a11, c6: Bigger, slower fans and the gearbox, nacelle and weight challenges. *Think of it like:* An even bigger, slower oar for rowing.
- **Open rotor & open fan** (n3, L4), needs n2, i10: Unducted fans for a step change in propulsive efficiency, and their noise. *Think of it like:* Taking the casing off a fan so it can be bigger still.
- **Hybrid-electric propulsion** (n4, L4), needs k9, c9: Series, parallel and turboelectric architectures. *Think of it like:* A hybrid car, but flying. *Hands-on:* Size a parallel-hybrid power train for a 50-seat regional aircraft and compare fuel burn.
- **Electric machines & power electronics** (n5, L3), needs f4: Motors, generators, inverters and batteries for aircraft. *Think of it like:* The motor and battery in an electric car.
- **Hydrogen combustion** (n6, L4), needs b9: Fast-burning hydrogen, flashback and micromix combustors. *Think of it like:* Burning hydrogen: a fast, hot flame that likes to flash backwards.
- **Cryogenic hydrogen systems** (n7, L4), needs h2: Liquid hydrogen tanks, boil-off and fuel heating. *Think of it like:* A super-cold flask holding liquid hydrogen at -253 °C.
- **Fuel cells** (n8, L4), needs b2, n5: PEM and solid oxide fuel cells as aircraft power sources. *Think of it like:* A battery you refuel instead of recharge.
- **Pressure-gain & detonation combustion** (n9, L5), needs b5, t9: Rotating detonation engines and constant-volume combustion. *Think of it like:* A chain of tiny explosions chasing each other round a ring.
- **Hypersonic & combined cycles** (n10, L5), needs a7, i2: Scramjets, turbine-based combined cycle and precooled engines. *Think of it like:* Flying so fast that the air does all the squeezing for you.
- **Intercooled & recuperated cycles** (n11, L4), needs c6, h2: Heat exchangers inside the engine to raise efficiency. *Think of it like:* Cooling the air between squeezes so the next squeeze takes less effort.
- **Distributed propulsion** (n12, L4), needs i7, n4: Many small propulsors spread across the airframe. *Think of it like:* Many small fans along the wing instead of two big ones.
- **MDO & uncertainty quantification** (n13, L5), needs f13, c9, f7: Optimising engine and aircraft together under uncertainty. *Think of it like:* Designing the whole car at once instead of each part on its own. *Hands-on:* Couple your cycle model to an optimiser (e.g. OpenMDAO) and find the minimum-fuel bypass ratio for a mission.

