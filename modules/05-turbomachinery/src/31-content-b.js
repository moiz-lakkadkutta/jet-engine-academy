C.push({id:'m7',name:'Loss mechanisms',short:'Losses',lvl:4,min:14,scene:'m7',builds:['m3','m6','t9 Boundary layers (Thermofluids module)'],
mean:'Where the missing efficiency goes, and the single currency that counts it: entropy.',
like:'leaks in a bucket. Every gap and rough patch loses a bit of energy.',
next:'Next: use the third dimension to plug the leaks.',
parts:[[1,'m7',`!pull Carry a bucket with four small holes across a field. You arrive with nine tenths of the water.

No single hole is the problem. Each loses a little. To arrive with more, you must know which hole is biggest today. A good compressor turns about 90% of its shaft work into useful pressure. This lesson is about the other 10%, hole by hole.

!like leaks in a bucket. Every gap and rough patch loses a bit of energy.`],
[2,'m7',`Energy is never destroyed, so what is "lost"? The ability to do work. Whenever fast and slow air rub and mix, ordered motion becomes random motion (heat), and you cannot get all of it back. The measure of that is **entropy**. In a blade row, entropy is made in four main places:

- **On the blade surfaces.** A thin layer of air is dragged along by the metal (the boundary layer). Friction inside it makes entropy all the time. This is **profile loss**.
- **Behind the trailing edge**, where the two surface layers and the dead air behind the blade's blunt end mix into the main flow.
- **At the ends of the blades.** Where blade meets wall, the slow wall layer gets swept across the passage and rolls up into vortices. This is **end-wall** or **secondary loss**.
- **Through the gap at the tip.** A rotor blade must not touch the casing, so there is a gap, and air squirts through it from the high-pressure side to the low-pressure side. This **tip leakage** jet does no work and makes a mess where it lands.
- And at high speed, **shock waves** (m3).

!w W7as

!wait **Friction on the blades is less than half the story.** In a typical stage, more loss is made at the ends of the blades and in the tip gap than on the whole aerofoil surface. A gap of one millimetre on a blade ten centimetres tall costs about one to two points of efficiency. Much of modern design is about the last few millimetres of the blade.`],
[2,'m7',`Look at the blade tips. The gap you see is exaggerated; in a real HP compressor it is a few tenths of a millimetre, on blades a few centimetres tall. Engines fight for it with abradable liners that the blades cut their own groove into, and with **active clearance control**, which cools the casing in cruise so that it shrinks around the blades.

Everything gets worse with wear. Sand erodes leading edges, dirt roughens surfaces, rubs open the gaps. Airlines wash compressors and track exhaust temperature margin because a point of efficiency lost in the core is about a percent of fuel.`],
[4,'m7',`!sum Use entropy to count loss, because it does not depend on which frame you ride in and it only ever adds up. In a boundary layer, entropy production goes with the cube of the local flow speed, so the fast suction side dominates. Leakage loss goes with the gap as a fraction of blade height. A shock's loss rises very steeply with Mach number.

!eq **Step 1. Efficiency from entropy** (Denton 1993). In words: lost work is temperature times entropy made.
compressor stage:   η ≈ 1 − T Δs~total~ / Δh~0~
loss coefficient of a row:   ζ~s~ = T Δs / (½V~ref~²)

!eq **Step 2. Boundary layers.** In words: each bit of surface makes entropy at a rate set by the cube of the speed just outside the layer.
entropy rate per unit area = C~d~ ρ V~e~³ / T        C~d~ ≈ 0.002 for turbulent layers
!so Ten percent more surface speed, 33% more loss there.

!eq **Step 3.** Lieblein links the wake thickness, and so the profile loss, to the diffusion factor (a curve fit, as used by Aungier 2003):
θ/c = 0.0035 (1 + 3.5 DF + 37 DF⁴)
ω = 2(θ/c) σ / cos β~2~ × (cos β~1~ / cos β~2~)²

!eq **Step 4. Tip leakage rule of thumb.** About 1 to 2 points of stage efficiency for each 1% of blade height of clearance in compressors (Cumpsty; Denton 1993), about 1.5 to 2 for unshrouded turbines.
Δη ≈ (1 to 2) × (gap / blade height in %)

!eq **Step 5. Normal shock** at relative Mach M:
p~02~/p~01~ = [(γ+1)M²/((γ−1)M² + 2)]^γ/(γ−1)^ × [(γ+1)/(2γM² − (γ−1))]^1/(γ−1)^
Δs = −R ln(p~02~/p~01~)

!ex Worked example: the reference stage
1. DF = 0.403, so θ/c = 0.0035 × (1 + 1.409 + 0.972) = [[0.0118]].
2. ω = 2 × 0.0118 × 1.2/cos 31.7° × (cos 50.2°/cos 31.7°)² = [[0.0189]].
3. Rotor profile loss = 0.0189 × 0.5 × 257.7² = [[628 J/kg]]. The stator is the mirror image: another 628.
4. Profile loss as a share of the work: 1,256/28,800 = [[4.4%]].
5. Add end walls (about 3%) and a 1% tip gap (about 2%): total about 9.4%, efficiency about [[0.906]]. The aerofoils made less than half of the loss.
6. If the rotor ran at relative Mach 1.3: shock entropy = −287 × ln 0.9794 = [[6.0 J/kg K]].`],
[3,'m7',`!w W7a`],
[4,'m7',`- **Why entropy, not stagnation pressure loss?** In a rotating frame relative stagnation pressure changes with radius even with no loss; entropy does not care. Denton's 1993 IGTI Scholar Lecture rebuilt loss accounting on this basis.
- **Trailing-edge loss.** For a thin boundary layer and trailing-edge thickness t in a throat width w: ζ ≈ −C~pb~ t/w + 2θ/w + ((δ* + t)/w)², with base pressure coefficient C~pb~ about −0.1 to −0.2. In turbines this is roughly a third of profile loss.
- **Tip leakage physics.** The jet's mass flow is set by the pressure difference across the tip and a discharge coefficient of about 0.8; the loss is made when it mixes with the main flow at a different direction (Denton 1993; Storer & Cumpsty 1994). In compressors the leakage vortex also sets the stall point (m11).
- **Secondary flow** scales with inlet boundary-layer thickness, turning and the inverse of aspect ratio; classic turbine correlations are Dunham & Came (1970), Kacker & Okapuu (1982), Craig & Cox (1971). Compressor corner separation is governed by loading and end-wall boundary layer state (Lei, Spakovszky & Greitzer 2008).
- **Unsteady and mixing losses** between rows (m13) and the hidden mixing loss a mixing-plane CFD model imposes (m10).
- **Reynolds number and roughness**: below a chord Reynolds number of about 2 × 10⁵ losses climb steeply; roughness matters once it pokes through the viscous sublayer (k⁺ above about 5).

!read Denton (1993), "Loss mechanisms in turbomachines", ASME J. Turbomachinery 115. Cumpsty, *Compressor Aerodynamics*. Lieblein (1965) in NASA SP-36, ch. 6. Kacker & Okapuu (1982), ASME J. Eng. Power 104. Storer & Cumpsty (1994), ASME J. Turbomachinery 116.`]],
quiz:[[2,'In what sense is energy "lost" in a compressor?',['It leaves the engine as sound.',0,'Sound carries a negligible share.'],['It stays in the air as heat that can no longer be fully turned into pressure or work.',1,'Entropy has been created.'],['It is destroyed by friction.',0,'Energy is conserved; its quality is what falls.']],
[4,'Entropy production in a boundary layer scales with the local free-stream velocity...',['linearly.',0,'Shear stress alone goes roughly with V², and the rate of working adds another V.'],['squared.',0,'That is the wall shear stress, not the dissipation.'],['cubed.',1,'Cd ρ Ve³/T. This is why the suction surface dominates.']],
[3,'A compressor blade is 40 mm tall. Its tip gap grows from 0.4 to 0.8 mm. Roughly how much stage efficiency is lost?',['About 0.1 point.',0,'Far too small; the gap grew by 1% of the height.'],['About 1 to 2 points.',1,'About 1 to 2 points per 1% of span.'],['About 10 points.',0,'That would be the whole loss of the stage.']],
[4,'Why does Denton prefer entropy to relative stagnation pressure as the measure of loss?',['It is easier to measure.',0,'It is usually harder.'],['It is independent of the frame of reference and sums across blade rows.',1,'One currency for every row.'],['It ignores shocks.',0,'Shock loss is entropy creation and is included.']],
[3,'Doubling a blade\'s aspect ratio (same chord, twice the height) mostly reduces...',['profile loss.',0,'Per unit of flow, the surface area is unchanged.'],['end-wall loss as a share of the total, because the walls are a smaller part of the passage.',1,'The corners matter less on a tall blade.'],['shock loss.',0,'That depends on Mach number.']]]});

C.push({id:'m8',name:'3D blade design',short:'3D blades',lvl:4,min:12,scene:'m8',builds:['m7','f10 Geometry & curves (Foundations module)'],
mean:'Stack 2D sections into a blade that twists, sweeps and leans to suit the flow at every height.',
like:'sculpting a blade like a wing that twists and leans to fit the flow.',
next:'Next: step back and design a whole compressor on one line.',
parts:[[1,'m8',`!pull Look closely at a propeller or a desk fan. The blade is steep at the root and nearly flat at the tip.

Somebody did that on purpose. The tip is moving several times faster than the root, so it must meet the air at a different angle. A blade is not one wing. It is a stack of different wings, one for every height, blended into a single sculpture.

!like sculpting a blade like a wing that twists and leans to fit the flow.`],
[2,'m8',`Three moves turn a flat 2D section into a real blade.

- **Twist.** Each height has its own blade speed, so its own velocity triangle (m1), so its own section. Stack them and the blade twists. Leave the twist out and only one height works: the tip stalls and the root idles.
- **Sweep.** Slide the sections forwards or backwards along the flow, like a swept aircraft wing. A shock only "feels" the part of the Mach number that hits it square on, so sweep weakens the shock at a supersonic fan tip.
- **Lean.** Slide the sections sideways, around the circumference. A leaned blade pushes on the air slightly up or down as well as sideways. Designers use that to move load away from the troubled corners where blade meets wall.

!w LAB8

!wait **Sweeping a fan blade forwards, not backwards, gave the better stall margin.** Aircraft wings sweep back, and early swept fans copied them. Tests by GE and the US Air Force in the 1990s found that a forward-swept rotor had more stall margin and higher efficiency than the aft-swept one, because it keeps the shock inside the passage at the tip and unloads the tip region (Wadia, Szucs & Crall 1998). Modern fan blades do both: forward at mid-height, back again at the very tip.`],
[2,'m8',`Look at a modern fan blade (the LEAP's woven carbon blade, the GE90's composite blade, the Trent's hollow titanium one). You can read all three moves in its shape: about 60° of twist from root to tip, an S-shaped leading edge (sweep), and a gentle bow (lean). Compressor stators are often **bowed** so their ends meet the walls at a slant, which calms the corner separations. Turbine vanes are leaned and their end walls are sculpted with shallow hills and valleys (**end-wall contouring**) to weaken the passage vortices.`],
[4,'m8',`!sum Swirling air must be held in its circle by a pressure that rises towards the casing. That one balance, radial equilibrium, ties together how swirl, axial speed and work may vary up the blade. The simplest solution is the "free vortex": swirl falls with radius, axial speed and work stay uniform. It gives a lot of twist and a low reaction at the hub.

!eq **Step 1. Radial equilibrium.** In words: the pressure gradient supplies the centripetal force.
dp/dr = ρV~θ~²/r

!eq **Step 2.** With uniform work and loss across the span this becomes
d(V~x~²)/dr = −(1/r²) d((rV~θ~)²)/dr

!eq **Step 3. Free vortex**: rV~θ~ = constant makes the right side zero, so V~x~ is uniform. Then at radius r:
tan α(r) = tan α~m~ (r~m~/r)      U(r) = U~m~ (r/r~m~)      tan β(r) = U(r)/V~x~ − tan α(r)
R(r) = 1 − (1 − R~m~)(r~m~/r)²

!eq **Step 4. Constant reaction** ("exponential") design: V~θ1~ = a − b/r′, V~θ2~ = a + b/r′ with r′ = r/r~m~, a = U~m~(1 − R~m~), b = ψU~m~/2. Work is still uniform, but axial speed must vary:
V~x1~² = V~xm~² − 2(a² ln r′ + ab/r′ − ab)
V~x2~² = V~xm~² − 2(a² ln r′ − ab/r′ + ab)

!eq **Step 5. Sweep and shocks**: the Mach number normal to a shock swept by angle λ is
M~n~ = M cos λ

!ex Worked example: reference stage, free vortex
1. Hub (r = 0.24 m): U 240 m/s, β~1~ 34.3°, β~2~ −2.6°, camber 36.9°, reaction [[0.22]].
2. Tip (r = 0.36 m): U 360 m/s, β~1~ 59.0°, β~2~ 49.8°, camber 9.3°, reaction [[0.65]].
3. The leading edge twists by [[24.7°]] from hub to tip, and the hub section is four times as curved as the tip.
4. Built untwisted with the mean section everywhere, the tip would see [[+8.8°]] of incidence (stalling) and the hub [[−15.9°]] (doing almost nothing).
5. Sweep: tip relative Mach 1.37 with 25° of effective sweep: M~n~ = 1.37 × cos 25° = [[1.24]]. Shock stagnation pressure ratio improves from about 0.965 to about [[0.988]].`],
[3,'m8',`!w W8a`],
[4,'m8',`- **Sweep and lean are two views of one thing.** What matters is the angle between the blade surface and the end wall, and whether the stacking line is tilted relative to the flow. Denton & Xu (1999) show how lean changes the radial pressure gradient and that true sweep effects are concentrated near the end walls.
- **Non-axisymmetric end-wall contouring** reduces the cross-passage pressure gradient at the wall. It gave a few tenths of a percent of stage efficiency in the Trent 500 HP and IP turbines (Harvey et al. 2000; Brennan et al. 2003).
- **Custom-tailored sections.** Controlled-diffusion aerofoils shape the suction-side deceleration to keep the boundary layer just attached; leading-edge shape (elliptic, continuous-curvature) controls the spike and transition (Goodhand & Miller 2011).
- **How it is done today.** Parametrise the blade (camber, thickness, stacking: typically 50 to 200 numbers), then optimise with 3D RANS, increasingly with adjoint gradients, under mechanical constraints (stress, frequency, bird strike for fans). Inverse design methods prescribe loading instead of shape (Zangeneh 1991).
- **Limits you cannot design away:** manufacturing tolerances, in-service deformation ("hot" versus "cold" blade shape: a fan blade untwists by several degrees under centrifugal and gas loads), and erosion.

!read Denton & Xu (1999), "The exploitation of three-dimensional flow in turbomachinery design", Proc. IMechE Part C 213. Wadia, Szucs & Crall (1998), "Inner workings of aerodynamic sweep", ASME J. Turbomachinery 120. Gallimore et al. (2002), "The use of sweep and dihedral in multistage axial flow compressor blading", ASME J. Turbomachinery 124. Smith & Yeh (1963), "Sweep and dihedral effects in axial-flow turbomachinery", ASME J. Basic Eng. 85.`]],
quiz:[[1,'Why is the tip of a fan blade set at a flatter angle to the direction of rotation than the root?',['To reduce noise.',0,'Twist is set by the velocity triangle.'],['The tip moves faster, so the air meets it at a steeper angle from the axis, and the section must align with it.',1,'A faster runner in the same rain.'],['Because the tip is thinner.',0,'Thickness and twist are separate choices.']],
[4,'In a free-vortex design, moving from hub to tip...',['swirl velocity rises, axial velocity falls.',0,'Swirl falls as 1/r and axial velocity is uniform.'],['swirl velocity falls as 1/r and axial velocity stays uniform.',1,'rVθ = constant.'],['everything is uniform.',0,'Then rVθ would not be constant.']],
[4,'A free-vortex stage has mean reaction 0.5 and a hub at 60% of the mean radius. Hub reaction?',['0.5',0,'Reaction varies strongly with radius in a free vortex.'],['0.17',0,'You used (rm/r) to the first power.'],['−0.39',1,'1 − 0.5 × (1/0.6)² = −0.39. Negative reaction at the hub: a warning sign.']],
[4,'A shock at Mach 1.4 is swept by 30°. The Mach number that sets its strength is...',['1.4',0,'Only the component normal to the shock counts.'],['about 1.21',1,'1.4 × cos 30°.'],['0.7',0,'That would be the sine component.']]]});

C.push({id:'m9',name:'Meanline & throughflow design',short:'Meanline',lvl:4,min:15,hands:1,scene:'m9',builds:['m2','c6 Component matching (Cycle module)'],
mean:'Design the whole machine along one line first. Then check across the span.',
like:'planning a road trip along the main road before checking every side street.',
next:'Next: hand your design to a virtual wind tunnel.',
parts:[[1,'m9',`!pull Nobody plans a road trip by studying every side street. First you pick the motorway.

A new compressor starts the same way. Before any blade shape or any simulation, an engineer picks one representative path through the machine, half-way up the blades, and decides everything that matters along it: how many stages, how fast, how much each one does. It takes a page of algebra. It decides most of the outcome.

!like planning a road trip along the main road before checking every side street.`],
[2,'m9',`The design ladder has four rungs, each one adding a dimension:

1. **Meanline (1D).** One velocity triangle per blade row at the mean radius. Output: stage count, annulus shape, angles, loading checks. Seconds on a laptop. You will do it below.
2. **Throughflow (2D, hub to tip).** Solve how the flow spreads across the span through every row, with loss and turning from correlations. Output: twist and the hub and casing lines.
3. **Blade-to-blade (2D, around a section).** Shape each aerofoil.
4. **3D CFD** (m10). Check, refine, find what the simple methods missed.

Each rung is 10 to 1,000 times more costly than the one before. So the rule is: be roughly right early.

!wait **The supercomputer cannot rescue a bad page of algebra.** If the meanline picked too few stages or the wrong speed, every blade inherits an impossible job, and no 3D shaping will get the efficiency back. Experienced designers say most of a compressor's performance is locked in before the first CFD run.`],
[2,'m9',`A meanline study answers the questions an engine programme asks first. How many HP compressor stages: 9 or 10? What rim speed, and will the discs stand it? How tall are the last blades (if under about 12 mm, tip leakage will hurt)? Does the first rotor's tip go supersonic? The answers set the engine's length, weight and part count years before it runs.`],
[4,'m9',`!sum March stage by stage. At each stage: Euler gives the temperature rise, efficiency gives the pressure rise, continuity gives the blade height, and the angles give the loading checks. Throughflow adds one more equation, radial equilibrium with all its terms, solved along the span at each station.

!eq **The meanline recipe** (constant mean radius, constant axial velocity):
1. U = 2πr~m~N/60            φ = V~x~/U
2. choose ψ and R for each stage → angles (as in m2)
3. ΔT~0~ = λψU²/c~p~        (λ = work-done factor, 1 unless you model end-wall blockage)
4. PR~stage~ = (T~02~/T~01~)^η~p~γ/(γ−1)^
5. rotor inlet: V~1~ = V~x~/cos α~1~, T~1~ = T~01~ − V~1~²/2c~p~, p~1~ = p~01~(T~1~/T~01~)^γ/(γ−1)^, ρ~1~ = p~1~/(RT~1~)
6. annulus: A = ṁ/(ρ~1~V~x~), h = A/(2πr~m~), r~hub~ = r~m~ − h/2, r~tip~ = r~m~ + h/2
7. checks: de Haller (rotor and stator), DF, tip relative Mach, hub reaction, blade height
8. next stage: T~01~ ← T~02~,  p~01~ ← p~01~ × PR~stage~

!eq **Throughflow**: the full radial equilibrium equation solved on each calculating station (streamline-curvature method), here without the streamline curvature terms:
V~x~ dV~x~/dr = dh~0~/dr − T ds/dr − (V~θ~/r) d(rV~θ~)/dr
!so With h~0~(r) from Euler row by row, s(r) from loss correlations, and blockage reducing the flow area.

!ex Worked example: the lab's check case, a 7-stage, PR 4.15 compressor for 20 kg/s (Saravanamuttoo et al., Gas Turbine Theory, ch. 5)
1. Mean radius 0.1697 m, 250 rev/s, V~x~ 150 m/s, polytropic efficiency 0.90.
2. U = [[266.6 m/s]], φ = 0.563, ψ = 0.332 for equal work, 23.5 K per stage, total [[164.5 K]].
3. First-stage tip radius 0.2262 m and hub 0.1132 m; first rotor tip relative Mach [[1.16]].
4. Stage pressure ratios fall from 1.280 to 1.183; last blade height 47.5 mm; overall pressure ratio [[4.15]].
5. All loading checks pass except one: the last stator, which must remove all the swirl in one row, has [[DF = 0.67]]. Real designs fix that by adding a second straightening row or leaving some swirl in.`],
[3,'m9',`Your job, in three steps (each unlocks the next):

1. "Load the textbook case. Find the one red flag."
2. "Now ask for more: raise the pressure ratio target to 6 by raising the loading only. What breaks first?"
3. "Reach pressure ratio 6 without any red flags."

!w ML9

!go lab|Open in the lab`],
[4,'m9',`- **Loss and deviation models** are the soul of a meanline or throughflow code: Lieblein (profile), Koch & Smith (1976, end-wall and overall), Wright & Miller (1991), Aungier (2003) for compressors; Ainley & Mathieson (1951), Dunham & Came (1970), Kacker & Okapuu (1982), Craig & Cox (1971) for turbines. Each is calibrated on machines of its era.
- **Streamline curvature versus matrix/time-marching throughflow**; the treatment of blockage, spanwise mixing (Adkins & Smith 1982; Gallimore & Cumpsty 1986) and choked rows.
- **The S1/S2 picture** (Wu 1952): blade-to-blade and hub-to-tip surfaces as two coupled 2D problems, the intellectual basis of the design ladder.
- **Off-design** meanline codes need stall and choke models and are used to predict maps (stage stacking, as in m3's widget).
- **Open tools**: see the lab's tooling path (MULTALL, pyCycle/OpenMDAO for cycle and matching, TurboDesign-type meanline codes in the literature).

!read Saravanamuttoo et al., *Gas Turbine Theory*, ch. 5 (the worked 7-stage design). Aungier, *Axial-Flow Compressors: A Strategy for Aerodynamic Design and Analysis* (2003). Denton (1978), "Throughflow calculations for transonic axial flow turbines", ASME J. Eng. Power 100. Koch & Smith (1976), "Loss sources and magnitudes in axial-flow compressors", ASME J. Eng. Power 98. Wu (1952), NACA TN 2604.`]],
quiz:[[2,'What does a meanline design fix first?',['The exact 3D shape of each blade.',0,'That comes three rungs later.'],['Stage count, speed, annulus size and the velocity triangles at mid-height.',1,'The motorway before the side streets.'],['The turbulence model.',0,'That belongs to CFD.']],
[4,'In the meanline recipe, blade height comes from...',['Euler\'s equation.',0,'Euler gives the work.'],['continuity: area = mass flow/(density × axial velocity).',1,'With density from the local static state.'],['the de Haller number.',0,'That is a check on diffusion.']],
[4,'Blades get shorter towards the back of a compressor at constant axial velocity because...',['the rotor slows down.',0,'All stages on a shaft share one rpm.'],['density rises, so less area is needed for the same mass flow.',1,'Continuity again.'],['the air leaks away.',0,'Apart from bleed, mass flow is constant.']],
[4,'Your 7-stage design shows DF = 0.67 on the last stator only. A sensible first fix is...',['raise the rpm.',0,'Stator loading depends on angles, not blade speed.'],['leave some swirl in the exit flow or add a second de-swirl row.',1,'Share the turning.'],['remove the stator.',0,'The combustor needs near-axial, slowed flow.']],
[5,'Why do throughflow codes need a spanwise mixing model in multi-stage compressors?',['To save computing time.',0,'It adds terms.'],['Without it, loss and temperature pile up unrealistically at the end walls from stage to stage.',1,'Turbulent diffusion and secondary flows redistribute them (Adkins & Smith; Gallimore & Cumpsty).'],['Because the flow is incompressible.',0,'It is not, and that is unrelated.']]]});

C.push({id:'m10',name:'Turbomachinery CFD',short:'CFD',lvl:4,min:14,hands:1,scene:'m10',builds:['m8','t12 CFD basics (Thermofluids module)'],
mean:'A virtual wind tunnel for spinning blades, and how far to trust it.',
like:'a virtual wind tunnel for spinning blades.',
next:'Next, the research frontier: catching a stall before it happens.',
parts:[[1,'m10',`!pull A weather forecast is a simulation of air. You trust it for tomorrow, less for next week, and you still look out of the window.

Engineers simulate the air inside compressors and turbines in just the same way, and with the same manners. The computer always gives an answer, in beautiful colours, to six decimal places. It never says "I am not sure". Learning CFD is mostly learning when to believe it.

!like a virtual wind tunnel for spinning blades.`],
[2,'m10',`The recipe:

1. **Chop the air into cells.** One passage between two blades is cut into about a million small boxes. Because every passage in a row is the same, you simulate one and tell the computer its two sides repeat (periodic boundaries).
2. **Balance the books in every cell.** Mass, momentum and energy in must equal out. Repeat until nothing changes.
3. **Cheat on turbulence.** The real flow has eddies far smaller than any cell. So we solve for the average flow and add a **turbulence model**, a formula for what the eddies do on average. This is called RANS. It is the main source of error.
4. **Decide how the rows talk.** The rotor moves, the stator does not. Where their grids meet you must choose: a **mixing plane** (average everything around the circumference: steady, cheap, and the wakes are thrown away); a **frozen rotor** (keep the rows in one fixed relative position: wakes pass through, but the answer depends on the position you happened to choose); or a **sliding mesh** (actually move the rotor grid, step by step in time: the real thing, at 50 to 100 times the cost).

!w W10as

!wait **In 1994 the world's experts simulated the same rotor without seeing the test data. Their answers disagreed with each other by several points of efficiency.** The rotor was NASA Rotor 37. The grids were similar; the scatter came from turbulence models, tip-gap treatment and details nobody had modelled (later traced partly to a small leak at the hub). The lesson that stuck: CFD is far better at saying which of two designs is better than at saying how good either is.`],
[2,'m10',`Every blade in a modern engine has been through thousands of CFD runs: steady multi-row runs for the design loop (minutes to hours each), then unsteady runs for the questions steady flow cannot answer: vibration forcing, noise, hot streaks from the combustor reaching the turbine. And every new engine still goes to a rig and a test bed, because some things (stall margin above all) CFD still predicts poorly.`],
[4,'m10',`!sum Three ideas carry most of practical turbomachinery CFD. Where the first grid cell sits relative to the wall (y-plus). What the mixing plane conserves and what it destroys. And how to show that your answer no longer depends on the grid.

!eq **Step 1. Wall spacing.** In words: y⁺ is the distance from the wall measured in the wall's own viscous units. To resolve the boundary layer the first cell should sit at y⁺ of about 1; wall functions accept about 30 to 100.
y⁺ = y u~τ~/ν      u~τ~ = √(τ~w~/ρ) = V √(C~f~/2)      C~f~ ≈ 0.026 Re^−1/7^  (flat plate)

!eq **Step 2. Mixing plane.** In words: fluxes of mass, momentum and energy are averaged around the pitch and conserved across the interface; the non-uniformity is mixed out instantly, which creates entropy that in reality would be created gradually, or partly recovered, downstream.
flux in (pitch-averaged) = flux out;   circumferential variation → 0

!eq **Step 3. Grid convergence** (Richardson extrapolation and Roache's grid convergence index) from three grids with refinement ratio r, fine to coarse results f~1~, f~2~, f~3~:
observed order   p = ln((f~3~ − f~2~)/(f~2~ − f~1~)) / ln r
extrapolated     f~0~ = f~1~ + (f~1~ − f~2~)/(r^p^ − 1)
GCI (fine grid)  = 1.25 |(f~1~ − f~2~)/f~1~| / (r^p^ − 1)

!ex Worked example 1: wall spacing
1. A compressor blade with 50 mm chord in air at 300 m/s, ν = 1.5e−5 m²/s. Re = 300 × 0.05/1.5e−5 = [[1.0e6]].
2. C~f~ = 0.026/1e6^1/7^ = [[0.0036]]. u~τ~ = 300 × √0.0018 = [[12.8 m/s]].
3. For y⁺ = 1: y = 1.5e−5/12.8 = [[1.2 micrometres]].
4. The first cell is a thousandth of a millimetre thick on a blade the length of your finger. That is why these grids need millions of cells.

!ex Worked example 2: grid convergence
1. Efficiency on coarse, medium and fine grids (each twice as fine in every direction): 0.8610, 0.8690, 0.8720.
2. p = ln(0.0080/0.0030)/ln 2 = [[1.42]].
3. Extrapolated value 0.8720 + 0.0030/(2^1.42^ − 1) = [[0.8738]].
4. GCI = 1.25 × (0.0030/0.8720)/1.667 = [[0.26%]].
5. Report: "0.872, with a grid uncertainty of about 0.3%". The modelling uncertainty is separate, and usually larger.

!note Reference case, NASA Rotor 37 (design values from Reid & Moore 1978, NASA TP-1337; test case in AGARD-AR-355, 1998): 36 blades, design pressure ratio 2.106, design mass flow 20.19 kg/s, 17,188.7 rpm, tip speed 454 m/s, hub/tip ratio 0.70, aspect ratio 1.19, tip clearance 0.356 mm, measured choking mass flow 20.93 kg/s.`],
[3,'m10',`!w W10a

!w W10b

!w W10c

The Rotor 37 exercise itself is in the lab.

!go lab|Go to the lab`],
[4,'m10',`- **Turbulence modelling.** Spalart-Allmaras and k-ω SST dominate. Both tend to over-predict corner separations (the QCR correction helps) and miss transition unless a transition model (γ-Re~θ~) is added, which matters for LP turbines and small compressors.
- **What limits accuracy in practice** (Denton 2010): geometry you did not model (fillets, tip gap shape, leakage paths, cavities, real surface finish), inlet boundary layers and turbulence levels you guessed, the mixing-plane assumption, and steady flow imposed on a flow that is not steady near stall.
- **Rotor 37 lessons** (Denton 1997; Dunham 1998): codes under-predicted the pressure deficit near the hub until hub leakage was modelled (Shabbir et al. 1997); the shock/tip-leakage interaction and its blockage are sensitive to gap gridding and the turbulence model.
- **Beyond RANS.** Scale-resolving simulation (LES, and DNS for LP turbine sections: Michelassi, Sandberg and co-workers) is now used to probe loss mechanisms and to train better models; wall-resolved LES of a whole HP compressor at engine Reynolds numbers is still out of routine reach.
- **Faster unsteady methods**: phase-lag boundaries, time-inclining, and frequency-domain methods (m13). GPU solvers have cut multi-row unsteady run times from weeks to hours.
- **Verification and validation** as a discipline: Roache (1998), and the ASME V&V 20 standard.

!read Denton (2010), "Some limitations of turbomachinery CFD", ASME GT2010-22540. Denton (1997), "Lessons from Rotor 37", J. Thermal Science 6. Dunham (ed.) (1998), AGARD-AR-355. Denton & Dawes (1999), "Computational fluid dynamics for turbomachinery design", Proc. IMechE C 213. Cumpsty (2010), "Some lessons learned", ASME J. Turbomachinery 132.`]],
quiz:[[2,'Why is usually only one blade passage simulated?',['Computers cannot store more.',0,'They can; it is just wasteful when not needed.'],['Every passage in a row sees the same steady flow, so one passage with periodic sides represents them all.',1,'Periodic boundaries do the rest.'],['The other passages have no flow.',0,'They all carry the same flow.']],
[4,'What does a mixing plane throw away?',['Mass.',0,'Mass flux is conserved across it.'],['The circumferential variation, such as wakes, and with it all unsteady interaction between rows.',1,'A striped shirt described as grey.'],['The turbulence model.',0,'That is still active on both sides.']],
[4,'For a wall-resolved RANS grid, the first cell height on a 50 mm compressor blade at 300 m/s and 1 bar should be about...',['1 mm',0,'That is roughly the whole boundary layer thickness.'],['0.1 mm',0,'That is y⁺ of about 80, wall-function territory.'],['1 micrometre',1,'y⁺ = 1 needs about 1.2 micrometres.']],
[4,'Three grids give 0.861, 0.869, 0.872. A fourth, finer grid would most likely give...',['about 0.880',0,'The changes are shrinking, not constant.'],['about 0.873 to 0.874',1,'Richardson extrapolation gives 0.8738.'],['exactly 0.872',0,'It has not fully converged yet.']],
[5,'The main lesson of the Rotor 37 blind test was that...',['CFD is useless.',0,'It transformed design; its strength is ranking designs.'],['absolute levels of efficiency and stall point carry large model uncertainty, while trends and differences are more reliable.',1,'Trust the ranking more than the number.'],['finer grids fix everything.',0,'The scatter was dominated by modelling, not resolution.']]]});

C.push({id:'m11',name:'Stall inception & stability control',short:'Stall inception',lvl:5,min:14,scene:'m11',research:1,builds:['m4','t7 Stability & waves (Thermofluids module)'],
mean:'The faint first wobble before a compressor stalls, and what can be done in the time it gives you.',
like:'spotting the first wobble of a spinning top before it falls.',
next:'Next: blades that shake themselves apart, and how to keep the rhythm off.',
parts:[[1,'m11',`!pull A spinning coin does not just fall. First it wobbles.

If you could feel the first wobble, you could flick the coin and keep it spinning. Compressors wobble before they stall, too. The wobble is tiny, a ripple of a fraction of a percent in the flow, and it may last a hundred turns of the rotor or barely three. Whole research careers have been spent learning to hear it in time.

!like spotting the first wobble of a spinning top before it falls.`],
[2,'m11',`Put a ring of fast pressure sensors in the casing just ahead of the rotor and close the throttle slowly. One of two things shows up.

- **A mode.** A long, gentle wave: the flow is slightly slow on one side of the annulus and slightly fast on the other. The pattern drifts around at about a quarter to a half of the rotor speed and grows smoothly over tens or hundreds of revolutions. It is the whole compression system starting to ring.
- **A spike.** A sharp, narrow disturbance, only a few blade passages wide, near the tips. It appears from nowhere, runs around at about 70% of rotor speed, and grows into a full stall cell within about three to five revolutions. It is a few blades actually stalling.

Which one you get depends on which limit the compressor reaches first: the top of its pressure-rise curve (modes), or the largest incidence the rotor tips will tolerate (spikes).

!w W11aw

!wait **A compressor has been kept running beyond its stall point by feedback control.** In 1993 a team at MIT wiggled the inlet guide vanes of a low-speed compressor in response to the measured waves, a few degrees, in the right phase, and it ran stably at about 20% less flow than its natural stall point (Paduano et al. 1993). No production engine does this yet. The reasons are practical: actuators fast and light enough, sensors that survive, and certification of a system whose failure means a stalled engine.`],
[2,'m11',`What engines do today:

- **Keep margin** (m4), and spend it knowingly.
- **Treat the casing.** Grooves or slots cut into the casing over the rotor tips let the tip flow recirculate and delay stall, usually for a small efficiency cost. Used on some fans and compressors.
- **Control tip clearance**, because the tip leakage flow is where spikes are born.
- **Detect and recover.** The control system spots a surge from the sudden drop in compressor delivery pressure and responds within tens of milliseconds: cut fuel, open bleeds, re-light.
- **Inject air at the tips** from a later stage: demonstrated on research compressors to push the stall point back by several percent of flow for about 1% of the flow injected (Suder et al. 2001; Weigl et al. 1998).`],
[5,'m11',`!sum Treat the compressor as a pressure-rise curve plus the inertia of the air in its blade rows and ducts. Small waves around the annulus grow when the curve's slope turns positive: that is the modal route, and it is linear. The Moore-Greitzer model follows one such wave (its squared amplitude J) together with the mean flow and pressure. Spikes are a different, local, three-dimensional event tied to the tip leakage flow, and need another criterion.

!eq **Step 1. Modal stability** (Moore 1984; Moore & Greitzer 1986). In words: a circumferential wave of harmonic n is damped when the total-to-static characteristic slopes downwards, and grows when it slopes upwards.
growth of mode n ∝ dΨ~ts~/dΦ        neutral at the peak of the characteristic
!so The wave travels at a fraction of rotor speed set by the fluid inertia in rotors versus the whole duct (about 0.2 to 0.5 for the first mode in practice).

!eq **Step 2. The three-state model** (as in m4's widget):
dΨ/dξ = (W/H)/(4B²) (Φ/W − Φ~T~/W)(H/l~c~)
dΦ/dξ = (−(Ψ − ψ~c0~)/H + 1 + 1.5(Φ/W − 1)(1 − J/2) − 0.5(Φ/W − 1)³)(H/l~c~)
dJ/dξ = J(1 − (Φ/W − 1)² − J/4) × 3aH/((1 + ma)W)
!so Read the last line: J grows when (Φ/W − 1)² < 1 − J/4, that is, once the operating point passes the peak at Φ = 2W. In steady rotating stall J = 4(1 − (Φ/W − 1)²).

!eq **Step 3. The spike/mode rule** (Camp & Day 1998). In words: if the rotor tips reach their critical incidence while the characteristic is still falling to the right (negative slope), stall starts with spikes. If the characteristic reaches its peak first, modes appear.
tip incidence critical while dΨ/dΦ < 0  ⇒  spikes;   peak first  ⇒  modes

!eq **Step 4. Where spikes come from** (Vo, Tan & Greitzer 2008; Pullan et al. 2015). In words: the interface between the incoming flow and the tip-leakage flow moves forward as the compressor is throttled. Spikes form when leakage fluid spills ahead of the next blade's leading edge and flows backwards around the trailing-edge tip, or more generally when a leading-edge separation rolls up into a vortex that spans from the suction surface to the casing and travels around the row.
interface at the leading-edge plane + back-flow at the trailing edge  ⇒  spike

!eq **Step 5. Control as bifurcation shaping** (Liaw & Abed 1996). In words: open the throttle a little in proportion to the stall wave's energy, and the sudden jump into deep stall becomes a gentle, reversible slide.
γ~T~ = γ~0~ + kJ

!ex Worked example: model values, B = 0.2
1. Without control, closing the throttle from 0.62 to 0.61 drops the pressure rise from 0.660 to [[0.407]], a 38% collapse, with J jumping from 0 to 2.76.
2. Recovery needs the throttle back at about [[0.66]].
3. With k = 0.25: at 0.61, 0.60, 0.58, 0.55, 0.50 the pressure rise is 0.657, 0.651, 0.639, [[0.622]], 0.595, with J only 0.02, 0.07, 0.16, 0.29, 0.51.
4. No jump, no hysteresis.`],
[2,'m11',`!w W11a

!w W11b`],
[5,'m11',`- **History in four papers.** Emmons et al. (1955) explained rotating stall propagation. Greitzer (1976) separated stall from surge with B. Moore & Greitzer (1986) coupled them and predicted modes, which McDougall, Cumpsty & Hynes (1990) and Garnier, Epstein & Greitzer (1991) then measured. Day (1993) found spikes, which the theory did not contain.
- **High-speed compressors** add compressible (axially structured) modes, and stall can start in any stage; pre-stall signatures vary with speed (Tryfonidis et al. 1995 proposed the travelling-wave energy as a warning measure).
- **Open questions**: a predictive, design-stage criterion for spike onset in multi-stage environments; the role of unsteady tip-leakage "rotating instabilities" as precursors; stall in the presence of inlet distortion and boundary-layer-ingesting installations; reliable RANS/LES prediction of the stall point; certifiable actuation (plasma actuators, synthetic jets, fast bleed, tip injection) and whether stability can be traded into lighter, higher-loaded stages.
- **Casing treatment physics**: slots and grooves remove low-momentum tip fluid and re-inject it with favourable momentum; modern "recirculating" treatments aim for margin with no efficiency penalty (Hathaway 2007 review).

!read Camp & Day (1998), "A study of spike and modal stall phenomena in a low-speed axial compressor", ASME J. Turbomachinery 120. Day (1993), "Stall inception in axial flow compressors", ASME J. Turbomachinery 115. Paduano et al. (1993), "Active control of rotating stall in a low-speed axial compressor", ASME J. Turbomachinery 115. Vo, Tan & Greitzer (2008), "Criteria for spike initiated rotating stall", ASME J. Turbomachinery 130. Pullan et al. (2015), "Origins and structure of spike-type rotating stall", ASME J. Turbomachinery 137. Day (2016), "Stall, surge, and 75 years of research".`]],
quiz:[[2,'Modal stall inception looks like...',['a sudden narrow pulse near the tips.',0,'That is a spike.'],['a smooth wave around the whole annulus that grows over many revolutions.',1,'The whole system starting to ring.'],['a steady drop in pressure at all sensors at once.',0,'That would be a planar (surge-like) disturbance.']],
[5,'According to Camp & Day, spikes appear when...',['the characteristic has already peaked.',0,'That is the condition for modes.'],['critical rotor tip incidence is reached while the characteristic slope is still negative.',1,'The tips give up before the system does.'],['B exceeds 0.8.',0,'B separates surge from rotating stall after inception.']],
[5,'In the Moore-Greitzer model, the stall-wave amplitude J starts to grow when...',['the throttle is fully open.',0,'That is the most stable condition.'],['the mean flow coefficient falls below the peak of the characteristic (Φ < 2W).',1,'There the slope turns positive.'],['B is small.',0,'B affects whether the outcome is surge or stall, not the onset of J\'s growth.']],
[4,'Why is tip clearance so important for stall?',['Larger gaps reduce the blade\'s weight.',0,'Irrelevant to stability.'],['The tip-leakage flow creates the blockage and the leading-edge spillage from which spikes form.',1,'Spikes are born at the tips.'],['Tip gaps cool the casing.',0,'Not their purpose, and not relevant here.']],
[5,'Feedback of the form γT = γ0 + kJ mainly...',['raises the peak pressure rise.',0,'The unstalled characteristic is unchanged.'],['removes the abrupt jump and hysteresis, making the transition into stall gradual and reversible.',1,'A cliff becomes a slope.'],['increases B.',0,'B is fixed by geometry and speed.']]]});

C.push({id:'m12',name:'Flutter & forced response',short:'Flutter',lvl:5,min:14,scene:'m12',research:1,builds:['m8','s5 Blade vibration (Structures module)'],
mean:'Two ways air can shake a blade to pieces: by knocking in rhythm, or by being invited to.',
like:'a flag flapping in the wind. Air and structure feed each other.',
next:'Next: the knocking itself. What one blade row does to the next.',
parts:[[1,'m12',`!pull Push a child on a swing at just the right moment, every time, and small pushes send them sky high.

That is resonance: a rhythm from outside matching the swing's own rhythm. Now picture a flag in a perfectly steady breeze. Nothing is pushing it in rhythm, yet it flaps, because its own movement changes the way the air pushes on it. That is flutter. Blades suffer both.

!like a flag flapping in the wind. Air and structure feed each other.`],
[2,'m12',`Every blade rings like a tuning fork, with its own set of notes (natural frequencies): first bend, first twist, second bend and so on.

**Forced response: the knocking.** A rotor blade flies through the wake of every vane ahead of it. Thirty-seven vanes means thirty-seven knocks per revolution. If knocks-per-second equals one of the blade's notes, the blade resonates. Blades have very little damping, so at resonance the movement can be hundreds of times larger than the same push would cause slowly. Metal fatigue follows (the paperclip bent back and forth).

**Flutter: the invitation.** No knocking is needed. If a blade moves a little, the air forces on it change. Usually they oppose the motion (the air acts as a damper). But in some conditions they lag just enough to push the blade along in the direction it is already moving. Then every cycle adds energy and the vibration grows by itself, exponentially.

!w W12b

!wait **Perfectly identical blades are the worst case for flutter, and slightly mismatched ones are the worst case for resonance.** Small blade-to-blade differences (mistuning) break up the neat travelling wave that flutter needs, so they stabilise it. But the same differences let resonant energy pile up in a few unlucky blades, which can vibrate up to (1 + √N)/2 times more than in a perfect wheel: nearly three times for 24 blades (Whitehead 1966). Designers cannot have it both ways.`],
[2,'m12',`- The tool for the knocking problem is the **Campbell diagram**: blade notes against shaft speed, crossed by straight "engine order" lines. Where a line crosses a note inside the running range, there is a resonance to avoid, damp or prove harmless. You will tune one below.
- Fans meet flutter in a region of the map near the stall line at part speed. It appears as a bite out of the usable map (the "flutter bite") and must be cleared in certification.
- **Damping devices**: small loose metal dampers under the blade platforms that rub and dissipate energy; older fan blades had mid-span "snubbers" that locked the blades into a ring. One-piece bladed discs (blisks) lose the friction of the blade root, so their damping is very low and their design is harder.
- High-cycle fatigue from vibration has historically been one of the leading causes of engine development problems and in-service blade failures.

!note On the stage: the fan blades vibrate in a travelling wave. The amplitude is exaggerated.`],
[5,'m12',`!sum Forced response is bookkeeping: frequencies and where they cross. Flutter is an energy balance: does the air do positive or negative work on the blade over one cycle? Two numbers organise it: the reduced frequency (how many oscillations happen while the air crosses the chord) and the phase between neighbouring blades.

!eq **Step 1.** Excitation frequency of engine order E at N rpm, and stiffening of the blade by rotation:
f~exc~ = E N/60          E = 1, 2, 3 ... from distortion; E = vane count from wakes
f~n~(N)² = f~n0~² + S~n~ (N/60)²       Southwell: centrifugal force stiffens the blade

!eq **Step 2.** Resonant amplification of one mode with damping ratio ζ:
amplitude / static deflection = 1/√((1 − r²)² + (2ζr)²),   r = f~exc~/f~n~;   at resonance Q = 1/(2ζ)
!so With ζ = 0.002 (typical of a blade with little friction), Q = 250.

!eq **Step 3. Flutter as work per cycle.** In words: add up, over the blade surface and one cycle, unsteady pressure times surface velocity.
W~aero~ = ∮ ∫∫ (−p′)(v·n) dA dt
aerodynamic damping ratio   ζ~aero~ = −W~aero~/(2π m ω² a²)
flutter when  ζ~aero~ + ζ~mechanical~ < 0

!eq **Step 4. The two governing parameters:**
reduced frequency        k = ωc/W          (full chord c, relative speed W)
inter-blade phase angle  σ = 2πn/N~b~       (n = nodal diameter, N~b~ blades)
!so Rules of thumb for the full-chord definition: keep k above about 0.3 for first bending and above about 1.6 for first torsion (classical empirical limits; see Srinivasan 1997). Aerodynamic damping must be checked for every nodal diameter; the least stable one decides.

!ex Worked example 1: the Campbell tuner's illustrative blade. Notes at rest: first bend 180 Hz (S = 1.8), first twist 560 Hz (S = 0.3), a plate-like mode 7,800 Hz (S = 0). Running range 9,000 to 15,000 rpm.
1. At 15,000 rpm (250 rev/s) the first bend has risen to √(180² + 1.8 × 250²) = [[381 Hz]].
2. Second engine order crosses first bend where 2n = √(180² + 1.8n²): n = 121 rev/s = [[7,280 rpm]]. Below idle: passed through on start-up only.
3. Third engine order crosses first twist at n = 190 rev/s = [[11,390 rpm]]. Inside the running range. It needs a three-lobed inlet distortion to excite it; a designer would check its strength and add damping.
4. Wakes from 40 vanes cross the 7,800 Hz mode at 7,800/40 = 195 rev/s = [[11,700 rpm]]. Inside the range, and wakes are strong. Change the vane count: 58 vanes move it to 8,069 rpm (10% below idle); 28 vanes move it to 16,714 rpm (11% above the top speed).

!ex Worked example 2: reduced frequency
1. A fan blade with 0.30 m chord at relative speed 350 m/s.
2. First bend at 110 Hz gives k = 2π × 110 × 0.30/350 = [[0.59]] (above 0.3: fine).
3. First twist at 350 Hz gives k = [[1.88]] (above 1.6: fine, with little to spare).`],
[2,'m12',`!w W12a`],
[5,'m12',`- **A flutter bestiary**: subsonic/transonic stalled flutter near the stall line (often first bend, low nodal diameters), supersonic unstalled flutter at high speed, choke flutter at negative incidence, and acoustic flutter where the intake reflects the blade's own pressure waves back in destabilising phase (Vahdati & Cumpsty 2016).
- **Why the energy method works here.** Blades are hundreds of times denser than air, so the air barely changes the mode shapes and frequencies; compute the structure in vacuum, then the unsteady aerodynamics for that prescribed motion (Carta 1967). Wings are different.
- **Travelling waves and influence coefficients.** In a tuned row, aerodynamic damping varies sinusoidally with inter-blade phase angle (the "S-curve"); its Fourier coefficients are the influence of each neighbour on the reference blade.
- **Mistuning**: reduced-order models (Castanier & Pierre 2006), intentional alternate mistuning to buy flutter margin, and probabilistic amplification assessments for blisks.
- **Forced-response prediction chain**: unsteady CFD forcing (m13), modal force, damping (material + friction + aerodynamic), mistuned amplification, then a Goodman or Haigh diagram for fatigue life.
- **Open problems**: non-synchronous vibration and rotating instabilities in front stages; flutter of low-pressure-ratio, low-speed fans with short intakes; friction damper nonlinear dynamics; measurement by blade tip timing.

!read Srinivasan (1997), "Flutter and resonant vibration characteristics of engine blades", ASME J. Eng. Gas Turbines Power 119. Marshall & Imregun (1996), "A review of aeroelasticity methods with emphasis on turbomachinery applications", J. Fluids and Structures 10. Whitehead (1966), "Effect of mistuning on the vibration of turbomachine blades induced by wakes", J. Mech. Eng. Science 8. Carta (1967), "Coupled blade-disk-shroud flutter instabilities in turbojet engine rotors", ASME J. Eng. Power 89. AGARD-AG-298, *Manual on Aeroelasticity in Axial-Flow Turbomachines* (1987/88). Vahdati & Cumpsty (2016), "Aeroelastic instability in transonic fans", ASME J. Eng. Gas Turbines Power 138.`]],
quiz:[[2,'What is the key difference between forced response and flutter?',['Forced response happens only in turbines.',0,'Both occur in all blade rows.'],['Forced response needs a periodic push from outside; flutter is self-excited by the blade\'s own motion.',1,'Knocking versus invitation.'],['Flutter is always at a lower frequency.',0,'Frequency does not define it.']],
[3,'A rotor at 12,000 rpm runs behind 40 vanes. What frequency do the wakes excite?',['300 Hz',0,'You divided the rpm by the vane count.'],['8,000 Hz',1,'40 × 12,000/60.'],['480,000 Hz',0,'Convert rpm to revolutions per second first.']],
[4,'A blade mode has a damping ratio of 0.005. At resonance its amplitude is about how many times the static deflection?',['5',0,'Far too small; that would need 10% damping.'],['100',1,'Q = 1/(2 × 0.005).'],['200',0,'That is 1/ζ; the factor of 2 matters.']],
[5,'Aerodynamic damping is negative for one nodal diameter and positive for all the others. The tuned rotor is...',['stable, because most are positive.',0,'Stability is not a vote.'],['unstable, unless mechanical damping outweighs it: the least stable travelling wave decides.',1,'The weakest link decides.'],['stable if the blades are identical.',0,'Identical blades are the least favourable case for flutter.']],
[5,'Why does mistuning help against flutter but hurt in forced response?',['It raises all natural frequencies.',0,'It scatters them slightly.'],['It disrupts the coherent travelling wave that flutter needs, but localises resonant energy in a few blades.',1,'A choir out of tune cannot shatter the glass, but one voice may crack.'],['It adds friction.',0,'Mistuning is about frequency differences, not damping.']]]});

C.push({id:'m13',name:'Unsteady rotor-stator interaction',short:'Rotor-stator',lvl:5,min:14,scene:'m13',research:1,builds:['m10'],
mean:'No blade row works alone: each one flies through the wakes of the row in front and feels the row behind.',
like:'rowers feeling the wake of the boat in front.',
next:'That is the whole module. Build something in the lab, or go back to the knowledge tree and pick your next branch.',
parts:[[1,'m13',`!pull Cycle close behind a lorry. You feel its wake before you see why.

Rowers feel the churned water of the boat in front. A fish feels the swimmer ahead. Inside an engine, the blade rows sit a finger's width apart, and every blade passes through the wake of a blade in the row ahead thousands of times a second. That beat is the whine you hear when a jet taxis past.

!like rowers feeling the wake of the boat in front.`],
[2,'m13',`Three messages pass between neighbouring rows.

- **Wakes, going downstream.** Behind each blade trails a thin ribbon of slow air. The next row chops these ribbons up. For a moment, each chopped piece changes the angle at which the air meets the blade, so the blade's load flickers. Wakes fade slowly: they are still there several chords downstream.
- **Pressure fields, going both ways.** Each blade carries a pressure pattern around it, like the bow wave of a boat. Neighbours feel it, upstream as well as down. But it fades very fast with distance: at a gap of one blade spacing it is almost gone.
- **Shocks**, in transonic rows, which reach forward or back and strike the next row hard.

Consequences: noise (the blade-passing tone), vibration (m12's knocking), extra heat transfer in turbines, and changes in loss. Not always for the worse.

!w W13aw

!wait **Wakes can make a turbine better.** At cruise altitude the flow over the back of a low-pressure turbine blade is so gentle that it peels off the surface. Passing wakes trip it into turbulence, and behind each turbulent patch comes a "calmed" stretch that resists peeling. With the wakes' help, designers cut the number of blades in LP turbines by about a fifth, using "high-lift" profiles that would fail in steady flow (Hodson & Howell 2005).`],
[2,'m13',`- **Blade counts and noise.** A fan with B blades in front of V outlet vanes makes spinning pressure patterns. Choose V large enough (roughly more than twice B) and the loudest pattern at the blade-passing frequency cannot travel along the duct. It decays inside the engine. This is why you will count many more vanes than fan blades.
- **Gaps.** Wider gaps weaken the interaction (quieter, less vibration) but make the engine longer and heavier. Typical axial gaps are about 20 to 50% of chord in compressors; the fan-to-vane gap is much larger, for noise.
- **Clocking.** Two stator rows with the same vane count can be indexed so that the first row's wakes hit, or miss, the second row's leading edges. Stage efficiency changes by a few tenths of a percent (Huber et al. 1996).
- **Hot streaks** from the combustor's fuel nozzles are steered relative to the turbine vanes for the same reason.`],
[5,'m13',`!sum The beat is the blade-passing frequency. Pressure fields decay exponentially over about one blade spacing; wakes decay slowly. The pattern made by B blades meeting V vanes has m = nB − kV lobes and spins faster than the rotor by the ratio nB/m; it only carries sound away if its tip speed is supersonic. And because all this is periodic, you can compute it with a handful of Fourier harmonics instead of thousands of time steps.

!eq **Step 1. Frequencies.** A stator vane behind a rotor with B blades at N rpm feels
f = nBN/60   (n = 1, 2, 3 ...);   a rotor blade behind V vanes feels  nVN/60

!eq **Step 2. Decay of the pressure (potential) field** with axial distance x for a row of pitch s at Mach number M:
amplitude ∝ exp(−2π √(1 − M²) x/s)          (subsonic)
!so At low Mach number: 15% remains at x = 0.3 s; 0.2% at x = 1.0 s.

!eq **Step 3. Wake decay**: the centre-line velocity deficit falls roughly as
deficit ∝ (x/c)^−1/2^          Slow.

!eq **Step 4. Tyler-Sofrin modes** (1962). In words: B identical blades passing V identical vanes can only make patterns with these lobe counts.
m = nB − kV          k = ..., −1, 0, 1, 2, ...
pattern rotation speed = (nB/m) × shaft speed
propagates ("cut-on") roughly when the pattern's tip Mach number |nB/m| M~tip~ exceeds 1
so the blade-passing tone (n = 1, k = 1) is cut off when  V > B(1 + M~tip~)   (about 2B and a bit)
!so The exact cut-off condition depends on hub/tip ratio and the axial Mach number; this is the standard first estimate.

!eq **Step 5. Harmonic balance** (Hall, Thomas & Clark 2002; the nonlinear harmonic idea of He & Ning 1998). In words: write the flow as a short Fourier series in time, and solve for its coefficients as a set of coupled steady problems.
U(x, t) = Σ~k=−N..N~ U~k~(x) e^ikωt^
cost ≈ (2N + 1) steady solutions, coupled through the time-derivative term

!eq **Step 6, the deep one** (Dean 1959). In an inviscid, adiabatic flow the stagnation enthalpy of a fluid particle changes only if the pressure at a fixed point changes in time:
Dh~0~/Dt = (1/ρ) ∂p/∂t
!so So a machine can only exchange work with a fluid if the flow is unsteady in the frame where you measure it. Turbomachinery is unsteady by necessity, not by accident.

!ex Worked example: a fan with 18 blades, tip speed about 400 m/s at 3,856 rpm; 40 outlet vanes is our illustrative choice
1. Blade-passing frequency at 100%: 18 × 3,856/60 = [[1,157 Hz]]. On approach at about 60% speed: 694 Hz.
2. Lobes at blade-passing frequency: m = 18 − 40 = [[−22]]. The pattern spins backwards at 18/22 = 0.82 of shaft speed.
3. Tip Mach number of the rotor at 100% is about 400/340 = 1.18, so the pattern's is 0.82 × 1.18 = [[0.96]]: cut off, just. At 60% speed: 0.58: well cut off.
4. With only 20 vanes: m = −2, pattern speed 9 × shaft speed, tip Mach number about 10: it propagates, loudly.
5. Second harmonic with 40 vanes: m = 36 − 40 = −4, spins at 9 × shaft speed: cut-on. The second harmonic usually escapes; acoustic liners in the duct are tuned for it.`],
[2,'m13',`!w W13a

!w W13b

!w W13c`],
[5,'m13',`- **Wake kinematics.** Inside the downstream passage a wake behaves as a "negative jet" (Meyer 1958): its slip velocity carries wake fluid across the passage, towards the suction side in turbines and the pressure side in compressors, where it collects. Wakes are also stretched or compressed by the passage's velocity field.
- **Wake recovery.** When a compressor rotor wake is stretched in the stator passage its velocity deficit falls reversibly, so less is lost when it finally mixes (Smith 1966; Van Zante et al. 2002). In turbines the wake is compressed and the opposite holds. A mixing plane gets both wrong.
- **Wake-induced transition** in LP turbines: turbulent strips, becalmed regions, separation-bubble suppression; the basis of high-lift and ultra-high-lift blading (Hodson & Howell 2005; Haselbach et al. 2002).
- **Shock/vane interaction** in transonic HP turbines; hot-streak migration and segregation (Kerrebrock & Mikolajczak 1970 for the analogous wake effect in compressors).
- **Computing it**: phase-lag (Erdos, Alzner & McNally 1977), time-inclining (Giles 1988), shape correction (He 1990), nonlinear harmonic (He & Ning 1998), harmonic balance (Hall, Thomas & Clark 2002); multi-row frequency sets for unequal counts; scale-resolving simulations for wake mixing and transition.
- **Acoustics**: duct mode cut-off with flow and hub/tip ratio, liner design, swept and leaned vanes to de-phase the wake arrival along the span, broadband interaction noise as the new frontier once tones are cut off.

!read Tyler & Sofrin (1962), "Axial flow compressor noise studies", SAE Transactions 70. Hodson & Howell (2005), "Bladerow interactions, transition, and high-lift aerofoils in low-pressure turbines", Annual Review of Fluid Mechanics 37. Hall, Thomas & Clark (2002), "Computation of unsteady nonlinear flows in cascades using a harmonic balance technique", AIAA Journal 40. He & Ning (1998), "Efficient approach for analysis of unsteady viscous flows in turbomachines", AIAA Journal 36. Smith (1966), "Wake dispersion in turbomachines", ASME J. Basic Eng. 88. Dean (1959), "On the necessity of unsteady flow in fluid machines", ASME J. Basic Eng. 81. Greitzer, Tan & Graf, *Internal Flow: Concepts and Applications* (2004), ch. 6.`]],
quiz:[[2,'Which disturbance from a blade row reaches furthest?',['Its pressure field.',0,'It fades within about one blade spacing.'],['Its wakes.',1,'They decay slowly and are carried downstream.'],['Both the same.',0,'Their decay laws are completely different.']],
[3,'A fan has 20 blades and turns at 3,000 rpm. Blade-passing frequency?',['150 Hz',0,'That is the rpm divided by the blade count.'],['1,000 Hz',1,'20 × 3,000/60.'],['60,000 Hz',0,'Convert to revolutions per second.']],
[5,'B = 20 blades, V = 45 vanes, first harmonic. The k = 1 pattern has...',['65 lobes.',0,'That is B + V, the k = −1 pattern, which spins slowly and is also cut off.'],['25 lobes, spinning backwards at 0.8 of shaft speed.',1,'m = 20 − 45 = −25; ratio 20/25.'],['20 lobes at shaft speed.',0,'That is the rotor\'s own field (k = 0).']],
[5,'Why is the harmonic balance method cheaper than time-accurate CFD for blade-row interaction?',['It ignores viscosity.',0,'It solves the same RANS equations.'],['It exploits periodicity: a few harmonics, solved as coupled steady problems, replace thousands of time steps.',1,'A tune described by its few notes.'],['It uses coarser grids.',0,'The grids are the same.']],
[5,'Passing wakes allow fewer blades in an LP turbine because...',['they cool the blades.',0,'Wakes are not coolant.'],['they trigger periodic transition, and the calmed flow behind each turbulent patch resists separation.',1,'Help from the row in front.'],['they raise the Reynolds number.',0,'The Reynolds number is set by the mean flow.']]]});

const GROUPS=[['The one equation',['m1','m2']],['The machines',['m3','m4','m5','m6']],['Designing them well',['m7','m8','m9','m10']],['The frontier',['m11','m12','m13']]];
const ANALOGIES=[['Relative velocity, velocity triangles','Running in the rain: it falls straight but hits you at an angle','m1'],
['Euler\'s work equation','Pushing a roundabout: the push only counts along the way it moves, and counts more the faster it is going','m1'],
['Blade twist','Runners in the outer lane cover more ground per lap, so they meet the rain at a different slant','m1, m8'],
['Flow coefficient, loading, reaction','Bicycle gears: a ratio tells you if your legs spin or strain, whatever the bike','m2'],
['Smith chart','A map of comfortable and uncomfortable gears','m2'],
['Diffusion limit','Pushing water uphill with your hands: gently works, greedily and it slips back past your fingers','m3'],
['Many stages','A relay team: nobody runs the whole race alone','m3'],
['Boundary-layer separation, blade stall','Honey sliding off a tilted spoon; a wing flown too slowly','m3, m4'],
['Front and back stages mismatched at low speed','A marching column where the back rows are held up: the front must slow or stumble','m3'],
['Shock compression at a fan tip','Motorway traffic meeting a jam: fast and sparse becomes slow and dense in a few metres','m3, m7'],
['Compressor map and working line','A hiking map with a marked trail, and a cliff edge drawn in red','m4'],
['Stall','Climbing a hill in too high a gear until your legs lock','m4'],
['Surge','Blowing hard into a thin straw until it coughs back','m4'],
['Greitzer\'s B (stored air behind the compressor)','A balloon on the end of the straw: the bigger the balloon, the bigger the cough','m4'],
['Stall hysteresis','A car stuck in mud: far easier to avoid than to get out of','m4, m11'],
['Centrifugal compression','A salad spinner; tea climbing the wall of a stirred cup','m5'],
['Slip','A dog on a turning roundabout does not quite keep up with the floor','m5'],
['Diffuser','Coasting uphill on a bicycle: speed traded for height','m5'],
['Turbine','A pinwheel in a hurricane of fire','m6'],
['Choked nozzle','A crowd at a stadium gate: past a point, pushing harder gets no more people through','m6'],
['Loss as entropy','A bucket with small holes: every gap and rough patch loses a little','m7'],
['Tip leakage','A door left ajar in winter: a small gap, a big draught','m7'],
['Mixing loss','Stirring milk into tea: easy to do, impossible to undo','m7'],
['Sweep','A knife cutting at a slant slices more easily than one pushed straight down','m8'],
['Lean and bowed vanes','Banking a road on a bend so the push goes where it is needed','m8'],
['Radial equilibrium','Water in a spun bucket presses hardest on the outside','m8'],
['Meanline before 3D','Planning a road trip on the motorway before checking side streets','m9'],
['Design ladder','An artist\'s sketch, then the outline, then the painting','m9'],
['CFD','A weather forecast for the inside of an engine: useful, and you still look out of the window','m10'],
['Mixing plane','Describing a striped shirt to someone as "grey"','m10'],
['Grid convergence','Zooming a photo until more pixels show nothing new','m10'],
['Stall precursors','The wobble of a coin or top before it falls','m11'],
['Modes and spikes','A slow swell on the sea against a sudden breaking wave','m11'],
['Active control','Balancing a broom on your palm: small, quick, well-timed corrections','m11'],
['Forced response, resonance','Pushing a child on a swing at the right moment; a singer and a wine glass','m12'],
['Flutter','A flag flapping in a steady breeze; a venetian blind humming in a draught','m12'],
['Campbell diagram','A train timetable drawn to check that two trains never meet on a single track','m12'],
['Mistuning','A choir slightly out of tune cannot shatter the glass, but one voice may crack','m12'],
['Wakes hitting the next row','Rowers feeling the wake of the boat in front; cycling behind a lorry','m13'],
['Pressure (potential) field','The bow wave of a boat, felt close by and gone a few lengths away','m13'],
['Cut-off modes','A voice that carries down a corridor against a whisper that dies at the door','m13'],
['Harmonic balance','Describing a tune by its few notes instead of recording every instant','m13']];

/* Where each analogy breaks: the line a good teacher adds after the analogy. Keyed by ANALOGIES[i][0].
   Optional: renderAnalogies (40-ui) may show it under the hook as "Where it breaks". */
const ANALOGY_LIMITS={
'Relative velocity, velocity triangles':'Rain does not care about you; air does. The blade also turns the air, so the triangle at the exit differs from the inlet.',
'Euler\'s work equation':'A roundabout is one solid body. In a blade row each bit of air has its own radius and swirl, so the push is counted stream tube by stream tube.',
'Blade twist':'Runners in lanes all move at the same speed; blade sections move faster further out, which is the whole reason for the twist.',
'Flow coefficient, loading, reaction':'Gears change ratio without changing the bike. Changing φ or ψ changes the blade shape itself.',
'Smith chart':'A gear chart has no penalty for any gear; the Smith chart is a map of measured efficiencies from real machines.',
'Diffusion limit':'Water does not compress; air does, and at high Mach number the limit moves.',
'Many stages':'Relay runners hand over a baton; stages hand over air whose pressure, temperature and density have all changed.',
'Boundary-layer separation, blade stall':'Honey is slow and sticky; air separates because of rising pressure, not stickiness alone.',
'Front and back stages mismatched at low speed':'Marchers can see the jam ahead. Stages only feel it through pressure waves that travel at the speed of sound.',
'Shock compression at a fan tip':'A traffic jam takes minutes to form. A shock forms in a fraction of a millimetre and makes entropy that never comes back.',
'Compressor map and working line':'A hiking trail stays put; the working line moves with the nozzle, the bleed and the engine\'s temperature.',
'Stall':'Your legs lock everywhere at once. A compressor stalls in patches that run round the annulus.',
'Surge':'A straw coughs once. An engine can cycle through surge several times a second, with flames at the inlet.',
'Greitzer\'s B (stored air behind the compressor)':'A balloon stretches; the stored air behind a compressor is springy because it is compressible, not because the walls stretch.',
'Stall hysteresis':'Mud gets no worse while you wait. A stall cell keeps itself alive by starving the blades it passes.',
'Centrifugal compression':'A salad spinner throws water out with no pressure rise. An impeller raises pressure because a casing stops the air leaving.',
'Slip':'The dog could run to catch up. Air cannot: slip is set by blade count and shape, not effort.',
'Diffuser':'A bicycle slows smoothly; a diffuser that slows air too fast separates and wastes the speed.',
'Turbine':'A pinwheel takes a tiny share of the wind. A turbine row takes a large share of the gas energy in one passage.',
'Choked nozzle':'A gate passes the same number of people whatever the weather. A choked nozzle passes more mass when the gas is colder or at higher pressure.',
'Loss as entropy':'A bucket loses water. A compressor keeps all its energy and loses its usefulness: the heat is still there, just less able to do work.',
'Tip leakage':'A draught drifts in. A tip jet is fast, crosses the passage and rolls into a vortex that can trigger stall.',
'Mixing loss':'Tea and milk mix slowly. Wakes mix within a few chords and the loss is made where the mixing happens.',
'Sweep':'A knife slices a solid. Sweep changes which component of the air speed the shock feels, and it also moves the shock along the span.',
'Lean and bowed vanes':'A banked road pushes the car sideways. Lean pushes the air along the span, which moves loading towards or away from the walls.',
'Radial equilibrium':'Water in a spun bucket is in solid-body rotation. A free-vortex flow spins faster near the hub, not slower.',
'Meanline before 3D':'Motorways are fixed. A meanline design can be thrown away in a second if the side streets (hub and tip) do not work.',
'Design ladder':'A painter rarely goes back to the sketch. Turbomachine designers loop up and down the ladder many times.',
'CFD':'A weather forecast predicts one future; CFD of a blade predicts a steady average that may never actually happen at any instant.',
'Mixing plane':'Calling a striped shirt grey loses the stripes. The mixing plane also creates loss that would really happen later, or not at all.',
'Grid convergence':'A photo has a true image underneath. A simulation converges to the answer of its model, which can still be wrong.',
'Stall precursors':'A coin always falls. A compressor can sit near stall for hours without stalling if nothing disturbs it.',
'Modes and spikes':'Sea swells are powered by wind far away. Compressor modes come from the whole machine\'s pressure-rise curve; spikes from the blade tips.',
'Active control':'A broom is one object. Stall control has to act on a wave that runs round the annulus at a fraction of rotor speed.',
'Forced response, resonance':'A swing has one natural frequency. A blade has many, and each engine order can hit any of them.',
'Flutter':'A flag flaps at any speed. Blade flutter needs the airflow to feed energy in faster than damping takes it out, which happens only in some regions of the map.',
'Campbell diagram':'Train timetables are fixed. Blade frequencies shift with speed and temperature, so the lines on a Campbell diagram bend.',
'Mistuning':'A choir is out of tune by accident. Engineers can mistune blades on purpose, in a pattern, to kill flutter.',
'Wakes hitting the next row':'A cyclist feels a steady wake. A blade feels wakes as a beat, thousands of times a second.',
'Pressure (potential) field':'A bow wave travels with the boat. A blade\'s pressure field is felt upstream as well as downstream, and both rows feel each other.',
'Cut-off modes':'A whisper fades with distance. A cut-off duct mode decays exponentially, so it is truly gone within a few duct radii.',
'Harmonic balance':'A tune has a few notes because instruments are tuned. Harmonic balance works only because the flow is periodic in time.'};
