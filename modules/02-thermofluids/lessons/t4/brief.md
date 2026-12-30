# t4 · brief: "The tube that feels speed"

Unit id `t4` · module `02-thermofluids` · exit level **L2** · about 60 minutes (to be counted). Bank row t4: fluid statics and Bernoulli.
**State: draft 2, read by ant-19 (brief-review.md), all points taken in. Nothing is built.**

## Story
- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "How fast am I moving, and how much air do I breathe?" t4 gives both from one pressure.
- **Callbacks:** t1 (energy of moving air, V²/2 for each kilogram), t3 (density, "airspeed needs density"), f1 (units). **Forward:** t5 (boxes around moving air), t8 (air that is squeezed as it stops), t11 (blades).

## Hook
ESN 011's aircraft runs down the runway. A dial counts the speed. It hangs on a small tube on the nose, with nothing in it that turns. How can a tube feel speed? The calculation answers: the air that stops in its mouth pushes 3.92 kPa harder than the air around it, and that is 80 m/s.

**Wrong beliefs tested**
1. "A wide tank presses harder at the bottom than a narrow one." Step 4.
2. "Where a duct is narrow the air is crowded, so the pressure is higher." Step 10, asked first; again in Practise, unguided.
3. "Twice the reading is twice the speed." Practise.

## Watch (≤ 4 min to listen; opening and steps together at most 4,000 characters)

| Step | Ch | What happens | Teaches | Asks |
|---|---|---|---|---|
| 1 | 0 · A tube on the nose | The run, the dial, the tube | – | – |
| 2 | 0 | What does the air do at the tube's mouth: flow through, stop, or turn a wheel? | – | guess, never marked |
| 3 | 1 · Still water | Each metre deeper carries one more metre of water: Δp = ρgh. Worked: 10 m gives 98.1 kPa, almost one more atmosphere | ρ, g, h | – |
| 4 | 1 | A wide tank and a thin pipe, equally deep | only depth counts | choice (belief 1) |
| 5 | 1 | A bent tube with water, one end pushed: the step in height is the pressure difference. Worked: 100 mm is 981 Pa | U-tube | number: 400 mm of water → 3.92 kPa |
| 6 | 2 · Moving air | One cubic metre moves from high to low pressure. The drop in pressure pays for its speed: p₁ − p₂ = ½ρ(V₂² − V₁²), so p + ½ρV² stays the same. A pascal is a joule per cubic metre, so this is a sum of energies, as in t1. Said at once: no friction, density unchanged, along one path | Bernoulli, V | – |
| 7 | 2 | In the tube's mouth the air stands still: the pressure there is higher by ½ρV² | stop: V = 0 | formula: V from Δp and ρ |
| 8 | 2 | Back to the river: water 115 mm higher in the bent tube | Δp = ρgh and ½ρV² together | number → 1.50 m/s |
| 9 | 2 | **Exit question:** ESN 011's aircraft, reading 3.92 kPa, air 1.225 kg/m³; "by this rule" | – | number → 80.0 m/s |
| 10 | 3 · The narrow place | A duct gets narrow. Where is the pressure lowest? | **asks first, silent** | choice (belief 2); the step's line is the answer: the same kilograms must get through, so the air is faster there, and speed is paid for with pressure. The hint gives the first half only |
| 11 | 3 | The same kilograms pass everywhere, ṁ = ρAV; with unchanged density A₁V₁ = A₂V₂. Worked: 60 % of the area, 30 becomes 50 m/s. From a still room V₁ is zero, so the whole ½ρV² shows as the drop. Backwards, shown in the reply: V₁ = V₂A₂/A₁, so drop = ½ρV₂²(1 − (A₂/A₁)²) | A | number: the pressure drop → 980 Pa |
| 12 | 3 | Very fast air is squeezed as it stops: 8 % too high at cruise. "Explain again": 0.7 % at 80 m/s; dial against true speed | limits, below | – |
| 13 | end | Recap, Practise, then the Do | – | – |

Step 5's answer is step 9's reading on purpose: the learner sees that 40 cm of water weighs a take-off. The question in 9 gives the reading itself, so a wrong step 5 costs nothing.

## Skills (5)

| Id | Kind | Skill | Machines | Slips named |
|---|---|---|---|---|
| `t4.depth` | number | Pressure below a surface | diver, fuel tank above a pump, water tower, dam gate; belief 1 with a tank width nobody needs | outside air forgotten or added twice; wrong fluid's ρ; g left out; kPa; whole height for depth |
| `t4.column` | number | Read a U-tube, both ways | air filter, blower duct, gas pipe, mercury gauge | mm for m; the gas's ρ for the liquid's; one leg's move for the whole step. Said once: the gas's own weight is left out |
| `t4.speed` | number | Speed from a tube | light aircraft, wind tunnel, boat log, chimney; **chained:** p and T given, density first (t3) | no root; ½ forgotten; sea-level ρ aloft; total pressure used for the difference |
| `t4.throat` | number | The narrow place | water meter, wind-tunnel mouth, fuel line, carburettor; **chained:** drop → speed → kg/s; belief 2 unguided | V₂ − V₁ squared; V₁ left out (never in a room-to-duct problem); area for diameter (only where a diameter is given); sign. Each slip outside the tolerance |
| `t4.derive` | formula | Rearrange | V from h; h from V; V₂ from areas; drop from V₁ and area ratio; depth from Δp | root over one factor only; ratio turned over |

Every gas problem stays under 100 m/s and 5 % density change; every water problem stays above water's vapour pressure. Both are tests, not promises.

## Do: "Measure ESN 011's breath"
No scale can weigh 1,060 kg of air each second. A test stand can lead it through a smooth round duct: small holes in the wall read how far the pressure falls below the still room.
- **Goal:** the narrowest duct, in steps of 0.1 m, in which the air stays at or below 100 m/s. Narrower gives a bigger reading; faster air is squeezed and the rule drifts.
- **By hand first:** speed at the learner's own predicted diameter, then the reading in Pa, then in mm of water. **Whoever predicts 3.3 or 3.4 would work out the answer:** the hand sum then moves to 3.8 m and says why, as in t3. One line before: "the rule is a little off up here; how much comes after". Then the live duct opens, drawn to scale beside the 2.82 m fan.

| Diameter (m) | 3.2 | 3.3 | **3.4** | 3.5 |
|---|---|---|---|---|
| Speed (m/s) | 107.6 | 101.2 | **95.3** | 89.9 |
| Reading by the rule (Pa) | 7,090 | 6,269 | **5,564** | 4,954 |
| Reading, air squeezed (Pa) | 7,720 | 6,751 | **5,936** | 5,245 |
| Flow the rule would report | +4.4 % | +3.8 % | **+3.3 %** | +2.9 % |

- **Said plainly after the pass:** a real stand uses the full gas law (t8) and gets rid of that 3 %. With squeezed air the speed at 3.4 m is 99.5 m/s, at 3.3 m about 106: the answer stays, but it is close and worth a test.
- **Deck:** none (the Engine Lab has no test stand; the Do stays in the unit page).
- c3's Do also looks for a smallest diameter, for another reason (jet speed for an efficiency). No line, picture or number is shared.

## 3D part: "The glass duct"
One lever, the waist. Three water columns show the pressure before, in and after the waist. The flow stays the same.

| To find: the waist takes … the entry's own ½ρV² | Area left |
|---|---|
| once | 71 % |
| three times | 50 % |
| eight times | 33 % |

Opens at step 10 only after its answer, then at 11 (after its answer), 12 and 13. It shows no Pa and no m/s, because 11 and the Do ask for them. No losses: the third column comes back to the first, and the panel says that a real one stays a little lower.

## Missions: build a wind tunnel for ESN 011's blades
Watch: speed tube. depth: water tank. column: pressure gauges. speed: speed dial. throat: narrowing mouth. derive: control computer. Do: air meter. A drawing, not a copy of a real tunnel.

## Numbers
| Value | From |
|---|---|
| Air at sea level 1.225 kg/m³; at cruise 0.3796 kg/m³, 23.84 kPa, 218.8 K | course atmosphere, as in t3 |
| 1,060 kg/s at take-off, fan 2.82 m | JetRef |
| 80 m/s on the runway; river 1.5 m/s; duct of steps 10 and 11; limit 100 m/s | declared assumptions |
| Water 1,000 kg/m³, g = 9.81 m/s² | declared |

**Where the rule stops (step 12), worked out with the gas law (γ = 1.4):**
- At 80 m/s a real tube reads 3,975 Pa, not 3,920. The rule then says 80.6 m/s: 0.7 % too high.
- At cruise it reads 12.52 kPa. The rule says 257 m/s; the aircraft flies 237. 8 % too high, because the air is squeezed as it stops. t8 repairs it.
- The same 3.92 kPa in cruise air would mean 144 m/s. A plain dial assumes sea-level air. So a pilot's dial and the true speed differ.

## The opening: Paris, 1732 (about 34 s)
Henri Pitot measures a river with a glass tube. Two tubes stand in the stream, one straight, one bent to face the current. In the bent one the water climbs. How high, and why? The same idea sits on every airliner. **It asks and doesn't answer:** it says neither "it stops" nor "pressure", so steps 2 and 7 stay open.

| Said or drawn | Source, read 29 Dec 2026 |
|---|---|
| A glass tube with its end bent at right angles, opening upstream, in a river; the water in it rises above the river; speed without clock or yardstick | O. Mayr, "Pitot, Henri", *Complete Dictionary of Scientific Biography*, encyclopedia.com |
| Two tubes side by side, straight and bent, on a post with a scale; Paris, 1732 (the year of the memoir; the volume was printed in 1735, so never "published in 1732") | Pitot's own plate (*Mémoires de l'Académie royale des sciences* 1732), reproduced in B. Delaunay, "Calculer une machine au XVIIIe siècle", *e-Phaïstos* II-1, 2013, p. 67, HAL halshs-02612832 |
| The river is the Seine | J. Lienhard, *Engines of Our Ingenuity* no. 2213, University of Houston |
| Aircraft carry such a tube; it takes total pressure, the dial compares it with static pressure | FAA, *Pilot's Handbook of Aeronautical Knowledge*, ch. 8 |

- **Not read: Pitot's own text.** Gallica and the 1966 reprint (La Houille Blanche) refuse automated reading. So the opening quotes nothing from him, gives no measured value, names no bridge, and doesn't repeat the popular claim about what he found at depth.
- Delaunay writes that the speed goes with the *square* of the height difference. It is the other way round: the height goes with the square of the speed. Not copied.
- Not from a source: the 1.5 m/s and 115 mm of step 8, the clothes, the boat. Step 8 says "suppose".
- First idea dropped: Brisbane 2018, tube covers left on. The investigators' report could not be read (403), so it isn't told.

## Words shared with t5
Pressure above the outside is positive when it is higher (t3's "above the outside air", "gauge reading"). A fall is a "drop", also a positive number. No minus sign for a pressure. t4 gives ṁ = ρAV one line, for air that is not squeezed; t5 takes it on to heated air.

## Left out
Floating bodies, friction losses, surface tension, lift of a wing (t11; no "longer way over the top" anywhere), Mach number by name (t8).

## Exit level

L2: read a pressure by hand from a height, a speed from a pressure and a pressure from a speed, with units and a sense check, and use them against one limit.

## Review

`f1.units`, `t3.rho`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth on Bernoulli and continuity, and on where the rule stops.
- **P13** curious aviation enthusiast (phone): does the tube make sense without the maths.

## Pictures

- `hook.js`: the runway, the nose, the tube, the dial (also stands beside Review, Practise and Do; it gives nothing away).
- `water.js`: depth, the two tanks, the U-tube.
- `tube.js`: a cubic metre on the move, the mouth of the tube, the river.
- `duct.js`: the narrowing duct with its water columns.
- `do.js`: the test-stand duct beside the fan.

**New pics primitives:** none

