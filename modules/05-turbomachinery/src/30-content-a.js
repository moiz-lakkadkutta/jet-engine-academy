/* ================= content (copy of spec section 6) ================= */
const PARTS=['Hook','Intuition','In the engine','The maths','Try it','Go deeper','Check yourself'];
const PSHORT=['Hook','Intuition','Engine','Maths','Try it','Deeper','Check'];
const LEVELS=['','Beginner','Intermediate','Advanced','Graduate','PhD / research'];
const C=[];
C.push({id:'m1',name:'Euler equation & velocity triangles',short:'Triangles',lvl:2,min:12,hands:1,scene:'m1',
builds:['c1 Thrust & momentum (Cycle module)','f3 Vectors (Foundations module)'],
mean:'The work a rotor does equals blade speed times the change in swirl.',
like:'running in the rain. The rain falls straight down, but it hits you at an angle.',
next:'Next: three numbers that describe any stage. They are just this triangle, with the units taken out.',
parts:[[1,'m1',`!pull The rain falls straight down. So why does it hit you in the face when you run?

Because you are moving. The rain has not changed. Your point of view has. A spinning blade is a runner in a storm of air, and the whole of turbomachinery starts with that one change of viewpoint.

!like running in the rain. The rain falls straight down, but it hits you at an angle.`],
[1,'m1',`Stand still and the rain comes straight down at about 8 m/s. Start running at 4 m/s and it seems to come from ahead, tilted about 27° from vertical. Nothing happened to the rain. You subtracted your own speed from it.

!w W1a

Now swap the words. Rain becomes air. You become a blade. Your running speed becomes the blade speed, U.

- What a person standing next to the engine sees is the **absolute** velocity, V.
- What the blade feels is the **relative** velocity, W.
- They always differ by exactly the blade speed: **V = W + U**.

Draw those three arrows tip to tail and they close into a triangle. That is the velocity triangle. It is not a new law. It is the rain, drawn carefully.

Now press **Riding the rotor** on the stage. Same air, same machine. From the ground, the air leaves the rotor faster and swirling. From the blade, the same air has slowed down and straightened. Both views are true.

!frame

!wait **A compressor rotor slows the air down and speeds it up at the same time.** Riding on the blade you see the air slow from about 258 to 194 m/s, like air in a widening pipe, so its pressure rises. From the ground the very same air speeds up from about 194 to 258 m/s, because the blade has flung it sideways. The rotor adds energy (ground view) and raises pressure (blade view) in one move. The stator then cashes in the extra speed for more pressure.`],
[2,'m1',`You are looking at one stage: a spinning ring (the rotor) followed by a fixed ring (the stator). The arrows at the blade row are the live triangles. Orange is what the blade feels. Blue is what the casing sees.

Follow one parcel of air:

1. It arrives with a little swirl (31.7° from straight) at about 194 m/s.
2. The rotor blade, moving at 300 m/s, feels it arriving at 50.2°, at about 258 m/s. The blade is curved to meet it head-on.
3. The blade bends the flow towards straight (as the blade sees it). From the ground the air now swirls more, 50.2°, and moves faster. It has gained energy.
4. The stator turns it back to 31.7° and slows it down, turning speed into pressure, ready for the next stage.

!scene fan|See the fan in 3D
The same rule shapes the biggest blade in the engine. A CFM56-7B fan is about 1.55 m across and turns at about 5,175 rpm at 100% speed. Its tip moves at about 420 m/s, faster than sound. Its root moves at only about 126 m/s. So the tip feels the air arriving at about 68° and the root at about 37°. That is why a fan blade is twisted: every height along the blade is a different runner in the same rain.`],
[2,'m1',`!sum Push on something that is moving and you do work. A blade pushes the air sideways (it changes the air's swirl) while moving sideways itself. So the work per kilogram of air is the blade speed times the change in swirl speed. Nothing else. Not the blade's shape, not the pressure, not whether the flow is smooth.

!eq **Step 1. The triangle.** In words: the air's swirl seen from the ground equals its swirl seen from the blade plus the blade speed.
V = W + U        components:  V~θ~ = W~θ~ + U,   V~x~ shared
tan α = V~θ~ / V~x~      tan β = W~θ~ / V~x~
!so We quote β as a positive angle, measured against the rotation.

!eq **Step 2. Newton for rotation.** In words: torque equals the rate at which angular momentum leaves minus the rate at which it enters.
Torque = ṁ (r~2~V~θ2~ − r~1~V~θ1~)

!eq **Step 3.** Power is torque times angular speed, and ωr is the blade speed U.
Power = ṁ (U~2~V~θ2~ − U~1~V~θ1~)

!eq **Step 4.** Divide by mass flow and use the energy equation (work per kg = rise in stagnation enthalpy h~0~ = c~p~T~0~).
Δh~0~ = c~p~(T~02~ − T~01~) = U~2~V~θ2~ − U~1~V~θ1~      Euler's turbomachinery equation
at one radius (U~1~ = U~2~):   Δh~0~ = U (V~θ2~ − V~θ1~) = U × (change in swirl)
!so So: this one line runs every fan, compressor, turbine, pump, propeller and wind turbine on Earth. If the swirl goes up, the machine is a compressor and the shaft puts work in. If it goes down, the machine is a turbine and work comes out.

!ex Worked example: the stage on screen
1. Blade speed at the mean radius: U = ωr = 1000 rad/s × 0.30 m = [[300 m/s]] (about 9,550 rpm).
2. Swirl in: V~θ1~ = V~x~ tan α~1~ = 165 × tan 31.72° = [[102 m/s]].
3. Swirl out: V~θ2~ = 165 × tan 50.19° = [[198 m/s]].
4. Work: Δh~0~ = 300 × (198 − 102) = 300 × 96 = [[28,800 J/kg]].
5. Temperature rise: ΔT~0~ = 28,800 / 1005 = [[28.7 K]].
6. Pressure ratio with 90% efficiency from 288 K: (1 + 0.90 × 28.7/288.15)^3.5^ = [[1.35]].
7. Power for 38.7 kg/s: 38.7 × 28.8 kJ/kg = about [[1.1 MW]], roughly 1,500 horsepower, into a ring of blades you could lift with two hands.

!chk tan α~1~ = 0.6182, tan α~2~ = 1.2000, V~θ2~ − V~θ1~ = 165 × 0.5818 = 96.0 m/s. Units: (m/s) × (m/s) = m²/s² = J/kg.`],
[2,'m1',`!h Task A
!w W1b

!h Task B
!w W1c`],
[4,'m1',`- **Rothalpy.** In the rotating frame, energy is not conserved along a streamline, but I = h + W²/2 − U²/2 is (for adiabatic flow with no work other than the blade's). When the radius changes, the U²/2 term gives a pressure rise for free. It is small in axial machines and it is the whole story in centrifugal ones (m5).
- **Euler's equation does not care about loss.** It gives the work the air receives. How much of that becomes pressure is a separate question (efficiency, m7). A stalled blade still obeys Euler; it just delivers the wrong swirl.
- **Deviation.** Air does not leave exactly along the blade's trailing edge; it under-turns by a few degrees (Carter's rule is a classic estimate: deviation = m × camber × √(pitch/chord), m about 0.2 to 0.3 for compressor cascades). Real design triangles use flow angles, and the metal is set from them.
- **Sign conventions** differ between books (Dixon & Hall measure relative angles so that compressor β values are positive; some CFD codes use signed angles). Always sketch the triangle.

!read Dixon & Hall, *Fluid Mechanics and Thermodynamics of Turbomachinery* (7th ed., 2014), ch. 1 and 5. Cumpsty, *Jet Propulsion* (2nd ed., 2003), ch. 9. Saravanamuttoo, Rogers, Cohen, Straznicky, *Gas Turbine Theory*, ch. 5.`]],
quiz:[[1,'A blade moves up at 300 m/s. Seen from the ground, the air\'s sideways (swirl) speed is 100 m/s in the same direction. What sideways speed does the blade feel?',
 ['400 m/s, coming from ahead.',0,'You added. The blade is moving the same way as the swirl, so they partly cancel.'],['200 m/s, coming from ahead.',1,'W = V − U = 100 − 300 = −200. The minus sign means the air comes at the blade from the front, like rain at a runner.'],['100 m/s, unchanged.',0,'That would only be true for a blade standing still (a stator).']],
[2,'A rotor at 350 m/s raises the air\'s swirl from 50 to 170 m/s. How much work per kilogram?',['59,500 J/kg.',0,'That is U times the final swirl. Euler uses the change in swirl.'],['42,000 J/kg.',1,'350 × (170 − 50) = 42,000 J/kg, about a 42 K temperature rise.'],['14,400 J/kg.',0,'That is the swirl change squared. The blade speed must be in it.']],
[2,'Why is a fan blade twisted from root to tip?',['To make it stiffer.',0,'Twist follows aerodynamics; stiffness is handled by thickness, material and chord.'],['Because blade speed grows with radius, so the air meets the blade at a steeper angle further out.',1,'U = ωr. The tip is a faster runner in the same rain.'],['Because the air is faster at the tip.',0,'The axial air speed is nearly the same across the fan face. It is the blade that is faster.']],
[2,'Seen from the rotor of a compressor, the air slows down. Seen from the ground it speeds up. Which statement is right?',['Only the ground view is real.',0,'Both are real; pressure rise in the rotor is explained in the blade\'s frame.'],['Only the blade view is real.',0,'The energy added to the air is measured in the ground frame.'],['Both are correct. The frames differ by the blade speed.',1,'V = W + U. The rotor diffuses the relative flow (pressure up) and adds absolute swirl (energy up).']],
[3,'The stage on screen loses flow at constant rpm. Using the triangle, what happens to the work per kg?',['It falls, because less air goes through.',0,'Less air per second, but each kilogram gets more swirl change.'],['It rises, because the outlet relative angle is fixed, so a smaller Vx leaves more swirl in the absolute frame.',1,'ψ = 1 − φ(tan α₁ + tan β₂). Lower φ, higher ψ.'],['It stays the same, because U is the same.',0,'U is only half of Euler. The swirl change grows.']]]});

C.push({id:'m2',name:'Flow coefficient, loading & reaction',short:'Stage numbers',lvl:3,min:12,scene:'m2',builds:['m1'],
mean:'Three numbers, with no units, that tell you the shape of any stage.',
like:'gear ratios for blades. A few numbers tell you whether a stage is relaxed or strained.',
next:'Next: use these numbers to see why compressors need so many stages.',
parts:[[1,'m2',`!pull A cyclist never asks how fast the pedals turn. They ask: which gear?

Gears are ratios. They tell you if your legs will spin easily or strain, whatever the bike. Blades have gears too. Three ratios tell an engineer whether a stage is relaxed or strained, before a single blade is drawn.

!like gear ratios for blades. A few numbers tell you whether a stage is relaxed or strained.`],
[2,'m2',`Take the velocity triangle and divide every arrow by the blade speed U. The size of the machine and its rpm disappear. What is left is pure shape, described by three numbers.

- **Flow coefficient, φ = V~x~ / U.** How fast the air comes through compared with how fast the blades go round. It is the tilt of the rain. Low φ: flat triangles, long thin passages, big annulus. High φ: steep triangles, a compact machine with fast, lossy flow.
- **Loading, ψ = work / U².** How much each blade is asked to do for its speed. It is the gear. A relaxed compressor stage is about 0.3 to 0.4. A hard-working turbine stage is about 1.5 to 2.
- **Reaction, R.** How the pressure change is shared between the rotor and the stator. R = 0.5 means half each, and the rotor and stator blades become mirror images.

Drag the sliders. The blades bend to match.

!w W2s

!wait **A toy fan and a GE90 fan with the same three numbers have the same blade shapes.** Size and speed set how much air and power. φ, ψ and R set the angles. That is why one chart can guide the design of every stage ever built.`],
[2,'m2',`Typical values, all "about" (Dixon & Hall; Cumpsty; Saravanamuttoo):

| Machine | φ | ψ | R | What you see |
|---|---|---|---|---|
| Core compressor stage | 0.4 to 0.7 | 0.3 to 0.45 | 0.5 to 0.8 | thin, gently curved blades, many stages |
| Fan (tip to hub varies a lot) | 0.5 to 0.7 | 0.3 to 0.5 at mid-span | high | big twisted blades |
| HP turbine | 0.4 to 0.6 | 1.5 to 2.2 | 0.3 to 0.5 | thick, strongly curved blades, one or two stages |
| LP turbine | 0.8 to 1.1 | 1.8 to 2.5+ | about 0.5 | many thin, highly curved blades |

A turbine blade does about five times the work of a compressor blade at the same speed. Hold that thought; m3 explains why it is allowed to.`],
[3,'m2',`!sum Divide Euler's equation by U squared and it becomes "loading = change in swirl, measured in blade speeds". Add how fast the air goes through and how the job is shared, and every angle in the stage is fixed.

!eq **Step 1. Loading from Euler.** In words: the work, in units of U², is the swirl change in units of U.
ψ = Δh~0~/U² = (V~θ2~ − V~θ1~)/U = φ (tan α~2~ − tan α~1~)        (compressor)

!eq **Step 2. Reaction.** In words: the share of the static enthalpy rise that happens in the rotor. For a repeating stage with constant V~x~:
R = 1 − (V~θ1~ + V~θ2~)/(2U) = 1 − (φ/2)(tan α~1~ + tan α~2~)

!eq **Step 3.** Solve the two for the angles (compressor, angles as positive magnitudes):
tan α~1~ = (1 − R − ψ/2)/φ        tan β~1~ = (R + ψ/2)/φ
tan α~2~ = (1 − R + ψ/2)/φ        tan β~2~ = (R − ψ/2)/φ

!eq **Step 4.** The same for a turbine (station 2 = rotor inlet, 3 = rotor outlet, swirl positive with rotation):
V~θ2~/U = 1 − R + ψ/2        V~θ3~/U = 1 − R − ψ/2
zero swirl at exit when  ψ = 2(1 − R)    (R = 0.5: ψ = 1.  R = 0, an impulse stage: ψ = 2)
!so So: pick φ, ψ, R and you have picked the blade shapes.

!ex Worked example 1: the reference compressor stage (φ 0.55, ψ 0.32, R 0.5)
1. tan α~1~ = (0.5 − 0.16)/0.55 = 0.618, so [[α~1~ = 31.7°]].
2. tan β~1~ = (0.5 + 0.16)/0.55 = 1.2, so [[β~1~ = 50.2°]].
3. By symmetry α~2~ = 50.2°, β~2~ = 31.7°.
4. The rotor turns the relative flow by [[18.5°]] and slows it to cos 50.2° / cos 31.7° = [[0.75]] of its inlet speed.

!ex Worked example 2: an HP turbine like the CFM56-7B's (estimated)
1. The HP compressor absorbs about 430 kJ/kg (pressure ratio about 11 from about 380 K at 87% efficiency).
2. The single-stage HP turbine must supply it at a mean blade speed of about 500 m/s (about 14,460 rpm at about 0.33 m).
3. So ψ = 430,000 / 500² = about [[1.7]].
4. With φ = 0.6 and R = 0.5: nozzle exit angle [[66.3°]], rotor turns the relative flow from +31.3° to −66.3°, a total of [[97.6°]]. Compare the compressor's 18.5°.
5. Mean radius is our estimate from published cross-sections, so every number here is "about".`],
[3,'m2',`!w W2`],
[4,'m2',`- **Why 50% reaction is popular, and why engines often go higher.** With R = 0.5 the rotor and stator share the diffusion equally, which minimises the worst de Haller number for a given ψ. But front stages often have no inlet swirl (R = 1 − ψ/2, about 0.8), which raises the rotor's relative Mach number and its loading. Designers trade this against the weight of inlet guide vanes.
- **Smith chart caveats.** Smith's efficiencies were corrected to zero tip clearance, for stages of the 1950s and 60s. Modern 3D design moves the levels up by a few points, not the shape. Cooling flows in HP turbines change the picture again.
- **Compressor "Smith charts"** exist too (e.g. Casey 1987; Dickens & Day 2011 on highly loaded stages). They show an optimum near φ of about 0.5 to 0.6, ψ about 0.3 to 0.4.
- **Reaction off the mean line.** With free-vortex blading, R(r) = 1 − (1 − R~mean~)(r~mean~/r)². Our reference stage goes from 0.22 at the hub to 0.65 at the tip. Low hub/tip ratio stages can reach negative hub reaction, which is why other vortex designs exist (m8).

!read Smith, S. F. (1965), "A simple correlation of turbine efficiency", J. Royal Aeronautical Society 69. Dixon & Hall ch. 4 and 5. Lewis, *Turbomachinery Performance Analysis* (1996) for stage-shape charts.`]],
quiz:[[2,'φ = 0.5 means...',['the stage is 50% efficient.',0,'φ is a ratio of speeds, not an efficiency.'],['the air\'s axial speed is half the blade speed.',1,'φ = Vx/U.'],['half the pressure rise is in the rotor.',0,'That is reaction, R.']],
[3,'A compressor stage has φ = 0.5, ψ = 0.4, R = 0.5. What is tan β₁?',['0.6',0,'That is (R − ψ/2)/φ, the outlet angle β₂.'],['1.4',1,'(R + ψ/2)/φ = (0.5 + 0.2)/0.5 = 1.4, so β₁ is about 54.5°.'],['0.8',0,'That is ψ/φ, the difference between the two tangents, not either one.']],
[3,'A turbine stage with R = 0.5 has no swirl left at its exit. What is its loading?',['ψ = 0.5',0,'That would leave swirl in the direction of rotation.'],['ψ = 1',1,'Zero exit swirl needs ψ = 2(1 − R) = 1.'],['ψ = 2',0,'That is the zero-swirl loading for an impulse stage (R = 0).']],
[3,'On a Smith chart, the highest efficiencies are found at...',['high φ and high ψ.',0,'High velocities and high turning both raise loss.'],['low φ and low ψ.',1,'Slow, gently turned flow loses least. The price is more stages and more weight.'],['high φ and low ψ.',0,'High φ means high through-flow speed, and loss grows with speed squared.']]]});

C.push({id:'m3',name:'Axial compressors & fans',short:'Compressors',lvl:3,min:15,scene:'m3',builds:['m2','t6 Compressible flow (Thermofluids module)'],
mean:'A relay of small wings, each allowed to squeeze the air only a little.',
like:'a relay team of tiny wings, each squeezing the air a little more. Nobody runs the whole race alone.',
next:'Next: put a whole compressor on one chart, and find the cliff edge.',
parts:[[1,'m3',`!pull Water runs downhill by itself. Try pushing it uphill with your hands.

A turbine lets gas run downhill, from high pressure to low. Easy. A compressor pushes air uphill, into higher pressure. The air does not want to go, and if you push too greedily it slides back past your fingers.

!like a relay team of tiny wings, each squeezing the air a little more. Nobody runs the whole race alone.`],
[1,'m3',`Look at the gap between two compressor blades. Because the blades curve, the gap gets wider towards the back. A widening passage is a **diffuser**: the air slows down and its pressure rises. That is all a compressor blade row is. Thirty or so small diffusers in a ring.

Here is the catch. The air right next to the blade surface is already slow and tired (the boundary layer). Ask it to climb too steep a pressure hill and it gives up, stops, and peels away from the surface. The blade has stalled. So each row may only slow the air a little: to about three quarters of its entry speed, no less.

!w W3a

That one limit explains the look of every jet engine. One turbine stage can drive five or more compressor stages, because going downhill has no such limit.

!wait **A compressor blade that turns the air 20° is working harder than a turbine blade that turns it 100°.** Turning is not the difficulty. Slowing down is. The turbine blade speeds the flow up, which keeps its boundary layer thin and stuck on.`],
[2,'m3fan',`A core compressor is a relay. The CFM56-7B's high-pressure compressor has 9 stages and a pressure ratio of about 11, so each stage multiplies pressure by about 1.3. The GE9X does about 27 in 11 stages, about 1.35 each. The blades shrink as you go back because the air is denser and needs less room.

The fan is the first runner and the odd one out. Its tips move at about 400 to 450 m/s, so the outer part of the blade meets the air faster than sound. There, the pressure rise comes mostly from a **shock wave** standing in each passage: the air slams from supersonic to subsonic in a fraction of a millimetre. Fan tip sections are thin and almost flat for that reason. They are shock holders, not wings.

Three tricks keep a long compressor happy away from its design speed (you will see why in the Try it):

- **variable stator vanes** on the front stages, which re-aim the air as the engine slows;
- **bleed valves** part-way along, which let air escape;
- **two or three shafts**, so front and back can turn at different speeds.`],
[3,'m3',`!sum Two numbers police the diffusion in a blade row. The de Haller number is simply exit speed over entry speed. The diffusion factor adds a term for how hard the turning loads the suction surface. Stage pressure ratio then follows from the work and the efficiency. And the same work gives less pressure ratio in hotter air, so later stages look "weaker" even when they work just as hard.

!eq In words: two speed checks, then the pressure ratio from work and efficiency.
de Haller:   W~2~/W~1~ ≥ about 0.72
Lieblein:    DF = 1 − W~2~/W~1~ + ΔW~θ~/(2σW~1~)  ≤ about 0.6 at the limit, about 0.45 for design
stage:       PR = (1 + η ΔT~0~/T~01~)^γ/(γ−1)^,    ΔT~0~ = ψU²/c~p~
whole machine, polytropic efficiency η~p~:   T~02~/T~01~ = PR^(γ−1)/(γη~p~)^

!ex Worked example 1: how many stages?
1. Target pressure ratio 10 from 288 K with η~p~ = 0.90, using our reference stage (28.7 K per stage).
2. Temperature ratio = 10^0.2857/0.90^ = 10^0.3175^ = [[2.077]].
3. Temperature rise = 288.15 × 1.077 = [[310 K]].
4. Stages = 310 / 28.7 = 10.8. Build [[11]].

!ex Worked example 2: why later stages give less pressure ratio
1. The first stage of the lab's 7-stage design raises 288 K air by 23.5 K and gets [[PR 1.28]].
2. The seventh raises 429 K air by the same 23.5 K and gets only [[1.18]].
3. Same work, hotter air, smaller ratio.

!ex Worked example 3: the fan tip as a shock compressor
1. At the CFM56-7B fan tip the relative Mach number is about 1.37.
2. A normal shock at Mach 1.3 raises static pressure by a factor of [[1.805]] and keeps [[97.9%]] of the stagnation pressure. As a compressor, that shock is about [[96%]] efficient.
3. At Mach 1.5 the numbers are 2.46, 93.0% and about 92%.
4. Weak shocks are superb compressors. Strong ones are wasteful.`],
[3,'m3',`!w W3b

!w W3c`],
[4,'m3',`- **Transonic fan aerodynamics.** The passage shock sits near the leading edge at peak efficiency and moves forward and strengthens towards stall; precompression aerofoils (a slightly concave front suction surface) weaken it. Tip relative Mach numbers are kept to about 1.3 to 1.5. Reference machines: NASA Rotor 67 (22 blades, pressure ratio 1.63, 33.25 kg/s, 16,043 rpm, tip speed 429 m/s) and Rotor 37 (m10).
- **End-wall blockage and the work-done factor.** Boundary layers on hub and casing thicken through a multi-stage machine and reduce the effective flow area. British practice applies a "work-done factor" falling from about 0.98 to about 0.83 over the first stages (Saravanamuttoo et al.); modern throughflow codes model blockage explicitly.
- **Multi-stage matching** is the real art. A 1% error in the flow capacity of stage 1 is a much larger incidence error by stage 10. See Cumpsty, *Compressor Aerodynamics*, ch. 2 and the stage-stacking method.
- **Reynolds number and roughness** move the loss and the stall point; small-engine compressors lose several points of efficiency for this reason.

!read Cumpsty, *Compressor Aerodynamics* (1989/2004). Lieblein, Schwenk & Broderick (1953), NACA RM E53D01 (the diffusion factor). de Haller (1953). Strazisar et al. (1989), NASA TP-2879 (Rotor 67 laser measurements).`]],
quiz:[[1,'Why does a jet engine have many more compressor stages than turbine stages?',['Compressor blades are smaller.',0,'Size is a result, not the cause.'],['Slowing air against rising pressure can only be done a little at a time, or the flow separates.',1,'Diffusion is limited; expansion is not.'],['Turbines spin faster.',0,'The HP turbine and HP compressor share a shaft and turn at the same speed.']],
[3,'A rotor has β₁ = 55° and β₂ = 35°. What is its de Haller number, and is it acceptable?',['0.64, acceptable.',0,'That is the ratio of the angles, which means nothing here.'],['0.70, slightly too much diffusion.',1,'cos 55°/cos 35° = 0.574/0.819 = 0.70, just under the 0.72 guide.'],['1.43, fine.',0,'That is the inverse. The relative flow slows down, so the ratio is below 1.']],
[3,'At low speed, the front stages of a fixed-geometry compressor tend to...',['choke.',0,'It is the rear that chokes, because the air arrives there less compressed and bulkier.'],['stall, because the rear cannot pass the flow, so axial speed at the front drops and incidence rises.',1,'Exactly the matching problem of the Try it.'],['run exactly at design incidence.',0,'Only at one speed can all stages be matched at once.']],
[3,'The same stage temperature rise gives a lower pressure ratio in a rear stage because...',['rear blades are less efficient.',0,'The effect exists even at equal efficiency.'],['pressure ratio depends on ΔT₀/T₀, and T₀ is higher at the back.',1,'PR = (1 + η ΔT₀/T₀)^3.5.'],['the air is denser.',0,'Density changes the blade height, not the ratio.']],
[4,'A normal shock at relative Mach 1.3 is...',['a disaster for efficiency.',0,'It loses only about 2% of stagnation pressure.'],['an efficient way to raise pressure: about 1.8 times the static pressure for about 2% stagnation loss.',1,'This is why transonic fans work.'],['impossible inside a blade passage.',0,'Every modern fan tip runs with one.']]]});

C.push({id:'m4',name:'Compressor maps, stall & surge',short:'Maps & surge',lvl:3,min:15,hands:1,scene:'m4',builds:['m3'],
mean:'One chart shows everything a compressor can do, and the line it must never cross.',
like:'blowing too hard into a thin straw. The flow suddenly chokes and coughs back.',
next:'Next: a compressor with no diffusion limit worries at all. It flings the air outwards.',
parts:[[1,'m4',`!pull Climb a hill in too high a gear. The bike slows, your legs lock, and you stop dead.

Your legs had power. They just could not deliver it at that speed and that load. A compressor can be asked for too much pressure at too little flow in exactly the same way. When it gives up, it does so in milliseconds, with a bang you can hear across an airfield and flames from both ends of the engine.

!like blowing too hard into a thin straw. The flow suddenly chokes and coughs back.`],
[1,'m4',`A compressor map is the compressor's whole personality on one chart. Across: how much air goes through. Up: how much it is squeezed.

- Each curved **speed line** is one rpm. Slide along it by opening or closing a valve downstream.
- Close the valve and you climb the line: less air, more pressure. Until the blades stall. The ends of all the speed lines join up into the **surge line**. Beyond it the compressor cannot hold the pressure it has built.
- The engine does not wander all over the map. Whatever sits downstream (the combustor and turbine) ties it to one path, the **working line**.
- The gap between working line and surge line is the **surge margin**. It is the engine's safety buffer for bad days: crosswinds, worn blades, slammed throttles.

!w W4ae

Two different things can happen at the line. In **rotating stall**, a patch of stalled flow runs around the annulus at about half the rotor speed, and the compressor limps on at much lower pressure. In **surge**, the whole flow breaks down and reverses, then recovers, then breaks down again, a few times a second.

!wait **Slamming the throttle open pushes the engine towards surge, not away from it.** More fuel heats the gas at once, but the heavy rotor needs seconds to speed up. Hotter gas is bulkier and the turbine nozzle is already choked, so the compressor is suddenly blowing into a tighter exit at the same rpm. The operating point jumps up its speed line towards the surge line. Engine controls limit fuel during acceleration for exactly this reason.`],
[2,'m4',`Every compressor in the engine has its own map: fan, booster, HP compressor. The control system (the FADEC) knows them and protects the margin with the tools from the last lesson: variable stator vanes, bleed valves, and limits on how fast fuel may rise.

What surge looks like from the cabin: one or more loud bangs, a jolt, sometimes a flash at the inlet or exhaust. It usually clears itself in a fraction of a second when the control cuts fuel. It is rare, engines are certified to survive it, and pilots train for it. What it does to the blades (large reversing loads) is why designers pay several points of efficiency to keep margin.

Typical design surge margins are about 15 to 25% for core compressors, defined at constant corrected flow (Walsh & Fletcher, *Gas Turbine Performance*).`],
[3,'m4',`!sum The map uses "corrected" flow and speed so that one chart works on a hot day, a cold day and at altitude. The working line comes from the choked turbine downstream. Surge margin is the fractional gap in pressure ratio between the two lines. Whether a compressor stalls quietly or surges violently depends on one number, Greitzer's B, which compares the blade speed with the "springiness" of the air stored downstream.

!eq **Step 1. Corrected quantities.** In words: they are Mach numbers in disguise.
corrected flow  = ṁ √(T~01~/288.15) / (p~01~/101325)
corrected speed = N / √(T~01~/288.15)

!eq **Step 2. The working line.** In words: the turbine nozzle is choked, so the flow it accepts is fixed by the pressure and temperature in front of it.
ṁ √T~04~ / p~04~ = constant   ⇒   corrected flow ∝ PR / √(T~04~/T~02~)
!so So at a fixed temperature ratio T~04~/T~02~ the working line is nearly a straight line through the map. Raise T~04~/T~02~ (more fuel) and the line swings towards surge.

!eq **Step 3. Surge margin**, at constant corrected flow:
SM = (PR~surge~ − PR~working~) / PR~working~

!eq **Step 4. Stall or surge?** Greitzer's B parameter (Greitzer 1976):
B = U/(2a) × √(V~p~/(A~c~L~c~))      Helmholtz frequency  ω~H~ = a √(A~c~/(V~p~L~c~))
!so U blade speed, a speed of sound, V~p~ volume stored downstream (plenum), A~c~ duct area, L~c~ effective duct length. Above a critical B (about 0.8 for Greitzer's rig; it depends on the compressor) the system surges. Below it, it settles into rotating stall.

!ex Worked example 1: the map on screen
1. At 100% speed the working point is at 100% flow, PR 10.0. The surge line at the same flow is at PR 12.2.
2. SM = (12.2 − 10.0)/10.0 = [[22%]].
3. At 70% speed: working PR 4.44, surge 4.79, SM = [[7.9%]]. The margin has nearly gone.
4. Open the bleed valve and it returns to about [[18%]].

!ex Worked example 2: a lab rig
1. U = 100 m/s, a = 340 m/s, plenum 1 m³, duct area 0.1 m², duct length 1 m.
2. B = 100/680 × √(1/(0.1 × 1)) = 0.147 × 3.16 = [[0.47]]: rotating stall.
3. Triple the speed to 300 m/s: B = [[1.40]]: surge. Same rig, same blades. Only the speed changed.
4. Helmholtz frequency: 340 × √0.1 = 107.5 rad/s, about [[17 Hz]]; surge cycles run several times slower than this.`],
[3,'m4',`!w W4a

!w W4b`],
[4,'m4',`- **Other surge margin definitions** (constant speed; constant corrected flow; "stability stack-up" audits where margin is spent on inlet distortion, transients, tip clearance growth, deterioration and control tolerances). Always ask which definition a number uses.
- **Inlet distortion** lowers the surge line; the parallel-compressor model treats the distorted sector as a separate compressor sharing the same exit pressure.
- **Recoverability.** High-pressure-ratio, high-speed multi-stage compressors can fall into non-recoverable "hung" rotating stall; design and control aim for surge that clears itself instead. See Day, Greitzer & Cumpsty (1978) and Day (1994) for axial compressor stall and surge behaviour at high speed.
- **Beyond B.** The lumped model ignores compressibility within a long compressor; high-speed machines need stage-by-stage dynamic models.

!read Greitzer (1976), "Surge and rotating stall in axial flow compressors, Parts I and II", ASME J. Eng. Power 98. Moore & Greitzer (1986), "A theory of post-stall transients in axial compression systems", ASME J. Eng. Gas Turbines Power 108. Day (2016), "Stall, surge, and 75 years of research", ASME J. Turbomachinery 138. Walsh & Fletcher, *Gas Turbine Performance* (2nd ed., 2004), ch. 5.`]],
quiz:[[1,'On a compressor map, moving up a speed line towards the surge line means...',['more air and more pressure.',0,'Along one speed line, flow falls as pressure rises.'],['less air and more pressure, at the same rpm.',1,'The exit is being throttled.'],['the rotor is speeding up.',0,'A speed line is one rpm.']],
[3,'Working PR is 8.0 and the surge line at the same corrected flow is at 9.6. Surge margin?',['16.7%',0,'You divided by the surge value. The definition divides by the working value.'],['20%',1,'(9.6 − 8.0)/8.0.'],['1.6',0,'That is the gap in pressure ratio, not the fractional margin.']],
[3,'Why does a rapid acceleration reduce surge margin?',['The rotor overspeeds.',0,'The rotor lags; that is the problem.'],['Fuel raises turbine inlet temperature before the rotor can speed up, so the choked turbine passes less corrected flow and the compressor is throttled.',1,'The working line swings towards surge.'],['Cold air enters the inlet.',0,'Inlet conditions do not change in the first half second.']],
[4,'A rig stalls quietly at low speed but surges at high speed. Greitzer\'s B explains this because...',['B falls with speed.',0,'B is proportional to blade speed.'],['B rises with blade speed, and above a critical value the stored air drives a surge cycle.',1,'Same rig, faster blades, bigger B.'],['B depends only on the blade shape.',0,'It contains the plenum volume and duct size. It is a system number.']],
[4,'After a compressor drops into rotating stall, reopening the throttle to where it stalled...',['always recovers it at once.',0,'The model and real machines show hysteresis.'],['usually is not enough; it must be opened further.',1,'The stalled characteristic sits well below the unstalled one.'],['makes it surge.',0,'Opening the throttle moves away from instability.']]]});

C.push({id:'m5',name:'Centrifugal compressors',short:'Centrifugal',lvl:3,min:10,scene:'m5',builds:['m2'],
mean:'Fling the air outwards and the spin itself does half the squeezing.',
like:'a salad spinner flinging air outwards.',
next:'Next: run the film backwards. Let hot gas push the blades.',
parts:[[1,'m5',`!pull Stir your tea hard. The surface climbs the wall of the cup.

Nothing pushed the tea up the wall. It was whirled, and whirled liquid piles up at the outside. A salad spinner does the same to water. A centrifugal compressor does it to air, at 500 metres per second.

!like a salad spinner flinging air outwards.`],
[1,'m5',`Air enters near the centre, along the axis. The spinning wheel (the **impeller**) catches it, turns it through a right angle and throws it out at the rim. Two things happen on the way:

- **The whirl squeezes it.** Air at the rim is pressed outwards by all the spinning air inside it. This part of the pressure rise needs no clever aerodynamics. It cannot stall.
- **It leaves very fast.** At the rim the air is moving at close to the speed of sound. Half its energy is still speed. A ring of widening passages (the **diffuser**) slows it down and turns that speed into more pressure.

One wheel can do the work of five or six axial stages.

!w W5s

!wait **Designers curve the blade tips backwards, on purpose giving away work.** A wheel with straight radial blades does the most work for its speed. Sweeping the tips back by 30° throws away about a fifth of it. In return the air leaves slower (an easier job for the diffuser), the pressure rises as flow falls (a stable machine), and efficiency goes up. Nearly every modern impeller is backswept.`],
[2,'m5',`You find centrifugal compressors where the air flow is small:

- the last stage of small turboprops and helicopter engines, behind a few axial stages (PT6: 3 axial + 1 centrifugal. T700: 5 axial + 1 centrifugal. HTF7000 business-jet core: 4 axial + 1 centrifugal);
- two in a row in the PW100 turboprop family;
- auxiliary power units in the tail of every airliner;
- every car and truck turbocharger;
- the very first jet engines (Whittle's W.1 used one double-sided impeller).

Why at the back of a small engine? By the last stage the air is so dense that axial blades would be the height of a fingernail, and the gap at their tips would leak a large share of the flow. A centrifugal wheel does not mind being small.

Why not in big engines? For the same frontal area an axial compressor swallows several times more air, and a chain of axial stages is more efficient. Big engines need the air flow.`],
[3,'m5',`!sum Euler's equation again, but now the blade speed at exit is much bigger than at entry, and the air starts with no swirl. So the work is just (blade speed at the rim) times (swirl at the rim). With radial blades the swirl would equal the rim speed, except that the air "slips" a little. Backsweep takes a further slice.

!eq In words: work is rim speed times rim swirl; slip and backsweep trim the swirl.
Δh~0~ = U~2~V~θ2~ − U~1~V~θ1~ = U~2~V~θ2~           (no inlet swirl)
V~θ2~ = σU~2~ − V~r2~ tan β~2b~          σ = slip factor, β~2b~ = backsweep from radial
ψ = Δh~0~/U~2~² = σ − φ~2~ tan β~2b~      φ~2~ = V~r2~/U~2~
slip (Wiesner 1967):  σ = 1 − √(cos β~2b~) / Z^0.7^     Z = number of blades at exit
PR = (1 + η ψ U~2~²/(c~p~T~01~))^γ/(γ−1)^

!eq Where the pressure rise comes from (rothalpy, m1 Go deeper): the static enthalpy rise in the impeller is
h~2~ − h~1~ = (U~2~² − U~1~²)/2  +  (W~1~² − W~2~²)/2
             centrifugal          slowing of the relative flow

!ex Worked example: rim speed 500 m/s, 20 blades, 30° backsweep, φ~2~ = 0.30, η 0.80, inlet 288 K
1. Slip: σ = 1 − √(cos 30°)/20^0.7^ = 1 − 0.9306/8.14 = [[0.886]].
2. Loading: ψ = 0.886 − 0.30 × tan 30° = [[0.713]].
3. Work: 0.713 × 500² = [[178 kJ/kg]], a rise of 177 K.
4. Pressure ratio: (1 + 0.80 × 177.3/288.15)^3.5^ = [[4.06]].
5. With radial blades (σ = 0.877, no backsweep term): ψ = 0.877, pressure ratio about 5.2 at the same efficiency. Backsweep cost about a fifth of the work.
6. Energy split (inlet mean blade speed half the rim speed, inlet air speed 150 m/s): centrifugal (500² − 250²)/2 = 93.8 kJ/kg ([[53%]]); slowing of the relative flow 20.9 kJ/kg ([[12%]]); still kinetic at the rim, for the diffuser to recover, 63.5 kJ/kg ([[36%]]).
7. Exit Mach number: speed 387 m/s at a static temperature of 391 K: [[Mach 0.98]].`],
[3,'m5',`!w W5`],
[4,'m5',`- **Jet and wake.** The flow leaving an impeller is not uniform: a low-momentum "wake" gathers near the shroud suction-side corner (Dean & Senoo 1960; Eckardt's 1976 laser measurements). It mixes out in the vaneless space at a cost.
- **Diffusers.** Vaneless (wide range, lower recovery), vaned or wedge (higher recovery, narrow range), pipe diffusers in aero engines (PW). The vaned diffuser throat often sets both choke and surge.
- **Specific speed** organises the choice of machine: low flow and high head per stage favours radial wheels; high flow favours axial.
- **Limits.** Titanium impellers reach rim speeds of about 600 to 650 m/s; exit temperature and stress, not aerodynamics, cap the pressure ratio at about 8 to 10 in one stage.
- **Slip models** (Stodola, Busemann, Stanitz: σ = 1 − 0.63π/Z for radial blades, Wiesner, and Qiu et al. 2011 for unified treatment). They are correlations; CFD and tests replace them late in design.

!read Dixon & Hall ch. 7. Japikse, *Centrifugal Compressor Design and Performance* (1996). Wiesner (1967), "A review of slip factors for centrifugal impellers", ASME J. Eng. Power 89. Cumpsty, *Compressor Aerodynamics*, ch. 6 and 7. Krain (1988) on backswept impeller flow.`]],
quiz:[[1,'Which part of a centrifugal compressor\'s pressure rise cannot stall?',['The diffuser\'s.',0,'The diffuser is a classic place for separation.'],['The part caused by whirling the air to a larger radius.',1,'It is a centrifugal effect, not diffusion.'],['None of it; all compressors can stall everywhere.',0,'The whirl term needs no boundary layer to behave.']],
[3,'Rim speed 400 m/s, slip factor 0.9, radial blades, no inlet swirl. Work per kg?',['160 kJ/kg',0,'That is U₂² with no slip.'],['144 kJ/kg',1,'0.9 × 400².'],['72 kJ/kg',0,'There is no factor of one half in Euler\'s equation.']],
[3,'Why are impellers backswept even though it reduces work?',['It makes them easier to machine.',0,'It makes little difference to machining.'],['Lower exit speed and a characteristic that rises as flow falls: better efficiency and stability.',1,'A stable machine with an easier diffuser job.'],['It removes slip.',0,'Slip remains (it even changes slightly with backsweep).']],
[2,'Why do small turboshaft engines use a centrifugal last stage?',['Centrifugal stages are always more efficient.',0,'At large size, axial stages win.'],['Axial blades at that point would be tiny, and tip leakage would ruin them.',1,'A centrifugal wheel does not mind being small.'],['They need less power.',0,'The work comes from Euler either way.']]]});

C.push({id:'m6',name:'Axial turbines',short:'Turbines',lvl:3,min:12,scene:'m6',builds:['m2'],
mean:'Hot gas runs downhill through curved blades and pays for everything in front.',
like:'a windmill in a hurricane of hot gas, taking energy out to turn the shaft.',
next:'Next: where does the missing 10% go? Follow the losses.',
parts:[[1,'m6',`!pull Hold a pinwheel out of a car window. Now imagine the wind is hotter than lava and faster than a bullet.

A turbine is a windmill in a hurricane of fire. In the latest engines the gas arriving at the first blades is at about 1,500 °C or more, hotter than the melting point of the metal they are made from. Each blade, smaller than a playing card, passes about 400 horsepower to the shaft: a sports car's engine.

!like a windmill in a hurricane of hot gas, taking energy out to turn the shaft.`],
[1,'m6',`A turbine stage is a compressor stage run backwards, with one difference that changes everything: the gas is going **downhill**, from high pressure to low.

1. **The nozzle guide vanes** (fixed) squeeze the passage. The gas speeds up to about the speed of sound and is thrown sideways, in the direction the rotor turns.
2. **The rotor blades** catch that swirl and turn the gas back the other way. Changing the gas's swirl pushes the blades round. That push, times blade speed, is the power.

Downhill flow sticks to the blades. There is no diffusion limit. So turbine blades can turn the gas through 100° or more, where a compressor blade dares 20°. Result: one turbine stage can drive about nine compressor stages.

!w W6as

!wait **The turbine decides how much air the whole engine breathes.** The gaps between the first vanes are the narrowest point in the engine, and the gas goes through them at the speed of sound. They are choked: pushing harder from upstream does not get more through, like a crowd at a stadium gate. In a CFM56-size engine, all the core air passes through a total gap area of roughly two postcards.`],
[2,'m6',`Behind the combustor you meet two turbines.

- **High-pressure turbine**: one or two stages, short thick blades, spinning at about 500 m/s at mid-height. It drives the HP compressor. Its blades are hollow, fed with cooling air, and coated in ceramic (see the heat transfer module).
- **Low-pressure turbine**: four to seven stages of longer, thinner, uncooled blades. It drives the fan through the long inner shaft. It turns slowly because the fan must, so each stage has less U² to work with and many stages are needed. That is the problem a geared fan solves.

Numbers to hold on to (all "about"): loading ψ of 1.5 to 2.2, gas turned about 100° in the rotor, nozzle exit Mach number 0.9 to 1.1, stage efficiency around 90% before cooling penalties.`],
[3,'m6',`!sum Euler again, with the swirl going down instead of up. The work per stage is ψU², and ψ can be about 2 because acceleration is easy. The flow through the choked vanes depends only on the pressure and temperature in front of them and the throat area. A simple spacing rule (Zweifel) says how many blades you need.

!eq In words: work out, expansion needed, how much gas the choked vanes pass, and how far apart to space the blades.
work out:        Δh~0~ = U(V~θ2~ − V~θ3~) = ψU²            (2 rotor inlet, 3 rotor outlet)
expansion ratio: p~04~/p~05~ = (1 − ΔT~0~/(ηT~04~))^−γg/(γg−1)^
choked nozzle:   ṁ√T~04~/(A p~04~) = √(γ~g~/R)(2/(γ~g~+1))^(γg+1)/(2(γg−1))^
                 = 0.0397 for γ~g~ = 1.333  (0.0404 for 1.4), SI units
                 chokes when p~04~/p~throat~ exceeds ((γ~g~+1)/2)^γg/(γg−1)^ = 1.85
Zweifel:         Z = 2(s/b) cos²a~out~ (tan|a~in~| + tan|a~out~|),  aim for about 0.8

!ex Worked example: a CFM56-class HP turbine (round "about" inputs; the mean radius is our estimate)
1. Work needed by the HP compressor: about 430 kJ/kg of air.
2. Blade speed: 14,460 rpm at about 0.33 m: U = 1,514 rad/s × 0.33 = [[500 m/s]].
3. Loading: ψ = 430,000/500² = [[1.72]].
4. Temperature drop: 430,000/1,148 = [[375 K]]. From 1,600 K the gas leaves at about 1,225 K.
5. Expansion ratio at 90% efficiency: (1 − 375/(0.90 × 1,600))^−4.0^ = 0.740^−4.0^ = [[3.3]].
6. Throat area for 57 kg/s at 28 bar and 1,600 K: A = 57 × 40 / (0.0397 × 2.8e6) = [[0.0205 m²]], about 205 cm². Two postcards.
7. Blade count from Zweifel: with φ 0.6, R 0.5 the rotor relative angles are +31.3° and −66.3°. For Z = 0.8, s/b = 0.8/(2 × cos²66.3° × (tan 31.3° + tan 66.3°)) = 0.857. With a 30 mm axial chord at 0.33 m radius: pitch 25.7 mm, so about [[81 blades]]. (The real engine has about 80.)

!note Steps 1 to 5 ignore the added fuel mass, cooling air and mechanical losses. They shift the numbers by a few percent, not the picture.`],
[3,'m6',`!w W6a

!w W6b`],
[4,'m6',`- **Cooling changes the aerodynamics.** In a modern engine about 20% or more of the core air bypasses the combustor to cool and seal the turbine. Film holes thicken boundary layers, coolant mixing creates entropy, and trailing edges must be thick enough to hold cooling slots. Turbine "efficiency" needs a careful definition once coolant is involved (Young & Horlock 2006).
- **Transonic vanes.** Exit Mach numbers near 1 bring trailing-edge shock systems that strike the next blade row (m13).
- **Secondary flow.** With 100° of turning, the end-wall boundary layers roll up into strong passage vortices; in low-aspect-ratio HP turbines secondary loss can be about a third to a half of the total (m7).
- **High-lift LP turbines.** Zweifel numbers above 1 cut blade count and weight; they rely on wake-induced transition to control suction-side separation bubbles at the low Reynolds numbers of cruise (m13; Hodson & Howell 2005).
- **Tip leakage** over unshrouded HP blades costs about 1.5 to 2 points of stage efficiency per 1% of span; LP blades usually carry shrouds with sealing fins. Active clearance control shrinks the casing in cruise.

!read Dixon & Hall ch. 4. Saravanamuttoo et al. ch. 7. Zweifel (1945), "The spacing of turbo-machine blading, especially with large angular deflection", Brown Boveri Review 32. Denton (1993), section on turbines. Coull & Hodson (2013) on high-lift LP turbine design limits.`]],
quiz:[[1,'Why can a turbine blade turn the gas through 100° when a compressor blade manages about 20°?',['Turbine blades are made of stronger metal.',0,'Strength is not what stops the flow separating.'],['The gas is accelerating towards lower pressure, which keeps the boundary layer attached.',1,'Downhill flow sticks.'],['Hot gas is stickier.',0,'Viscosity is not the reason; the pressure gradient is.']],
[3,'A turbine stage has U = 400 m/s and ψ = 1.8. Work per kg?',['720 kJ/kg',0,'That is ψ × U × 1000. Square the blade speed.'],['288 kJ/kg',1,'1.8 × 400² = 288,000 J/kg.'],['144 kJ/kg',0,'There is no one half.']],
[3,'The HP turbine nozzle is choked. The pressure downstream of it falls. The mass flow...',['rises.',0,'Information about the lower pressure cannot travel upstream through sonic flow.'],['does not change.',1,'It depends only on upstream pressure, temperature and throat area.'],['falls.',0,'Nothing reduces it either.']],
[3,'Raising the Zweifel coefficient from 0.8 to 1.0 means...',['more blades, each doing less.',0,'It is the other way round.'],['fewer blades, each carrying more load.',1,'Pitch grows by a quarter. Weight and cost fall; the risk of suction-side separation rises.'],['thicker blades.',0,'Zweifel is about spacing, not thickness.']]]});
