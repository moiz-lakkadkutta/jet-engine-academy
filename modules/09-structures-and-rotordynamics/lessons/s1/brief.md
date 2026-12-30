# s1 · brief: "The pull on a spinning blade" (working title)

Unit id `s1` · module `09-structures-and-rotordynamics` · exit level **L2** · about 55 minutes (counted again at the end). Knowledge tree `s1`, centrifugal stress in blades and discs.

## In one line
A spinning blade pulls on its own root. A thicker blade does not help. A lighter one, one that is slimmer towards the tip, or a slower one does.

## Story
- **Chapter:** Ch 10 · Structures & rotordynamics · *One lever, one rig* · role **Stress engineer** (`design/story.md` §5).
- **Act beat:** Act IV. ESN 011 asks: "Spinning this fast, for this long, why don't I fly apart, shake apart or crack?" s1 answers the first part only: fly apart.
- **Callbacks:** f1 (tip speed, units, turning a formula round), m1 (blade speed U). **Forward:** s11 (a crack in a disc), later s3, s4, s5. No links to lessons that do not exist yet.
- It is the first lesson of module 09, so it teaches ω, σ and the pull itself from nothing.

## Hook
At take-off one of ESN 011's 18 fan blades weighs 12 kg and pulls on its root with 818 kN: as much as 83 tonnes hanging from it. The learner guesses first (never marked): 80 kg, 800 kg, 8 tonnes, 80 tonnes.

## The opening, fact by fact
**The year is 1995.** A new engine for a big airliner. Its fan blades are not metal: they are made of carbon fibre. One of its rules: what holds the blade must hold twice the pull.

| Said or drawn | The source says | Where |
|---|---|---|
| 1995, a new engine for a big airliner with two engines | certified February 1995; an early model of the 777 | B |
| 22 blades | "22 lightweight composite fan blades" | C |
| Its fan blades are not metal but carbon fibre | "lightweight composite fan blades" | C |
| One of its rules: disc and blade fixing must hold two times the highest pull | "The disk and fan blade retention system can withstand without failure a centrifugal load equal to two times the maximum load which the engine could experience within approved operating limitations" | A, p. 7115, (a)(2)(i) |

- **A:** FAA, final special conditions SC-33-ANE-08, Federal Register 60 (25), 7 February 1995, FR Doc. 95-2928, https://www.govinfo.gov/content/pkg/FR-1995-02-07/pdf/95-2928.pdf (copy in `sources/`).
- **B:** GE Aerospace, "GE's Composite Fan Blade Revolution Turns 20 Years Old", geaerospace.com, press release.
- **C:** GE Aerospace, "Thirty Years and 300 Million Flight Hours Later", 17 March 2026, geaerospace.com.
- All three read by me on 29 December. **"First" is never said:** GE claims it, but carbon fan blades flew in the Conways of BOAC's VC10s in 1968 (reader's find, Wikipedia citing *Flight* 1968). Not used: "a third of the weight, twice the strength" (Wikipedia only); any weight for the 1995 blade (GE's "less than 50 pounds" is the later 115B blade).
- **Traps that stay closed.** The opening does not say that twice the pull needs only 1.41 times the speed (step 7 asks it), and it does not say why lighter helps, or anything about thickness (step 5 asks it). It asks: how hard can one blade pull?
- To play with: one blade on a hub, one lever for the speed, a spring scale at the root. The scale shows a growing bar, no number.
- No accident in this lesson. s11 has United 232, s3 has Southwest 1380.

## Watch (≤ 4 min to listen, about 13 with the questions)
| Ch | Step | What happens | The learner |
|---|---|---|---|
| 0 · One blade | 1 | ESN 011's blade, 12 kg, 2,600 rpm. How hard does it pull? | guess |
| 1 · The pull | 2 | Everything that moves wants to go straight on. The root pulls the blade round, inwards; the blade pulls on the root just as hard, outwards. | |
| | 3 | ω: the angle turned each second, in rad/s. One turn is 2π. 2,600 rpm = 272.3 rad/s. | number |
| | 4 | F = m × r × ω², r to the blade's centre of mass. 12 × 0.92 × 272.3² = 818 kN, 83 tonnes. | number |
| 2 · Stress | 5 | Stress = pull ÷ area: 818 kN on the root's 40 cm² is 205 MPa. **The wrong belief:** make the blade twice as thick; what happens to the stress at the root? | choice |
| | 6 | Why nothing: twice the area, twice the mass, twice the pull. A straight blade: σ = ρω² × L × r of its middle. The area is gone. | formula |
| | 7 | The rule of 1995 again: twice the pull. How much faster must you spin a test rig? | choice (2 / 1.41 / 4) |
| 3 · What helps | 8 | **Asks first, with silence:** move the metal. Slim the tip and watch the root. | tap |
| | 9 | Slimmer tip: less mass, and less of it far out. Same root area, so less stress. A real titanium blade as proof. | |
| | 10 | Lighter metal: carbon laminate against titanium, same straight shape: 107 against 297 MPa. | number |
| 4 · Who holds it | 11 | 18 blades pull on one ring. Cut the ring in half: two cut faces hold half the blades. T = N × F ÷ (2π) = 2,345 kN on each face. | number |
| | 12 | The ring pulls on itself too: σ = ρv². A real disc is not a ring: say so. The pull is taken as spread evenly round the ring: say it once. Close. | |

Every spoken sentence at most 20 words. One clip a step, step 0 is the opening.

## Skills (5)

Three right answers finish a mission.

| Id | Kind | Skill | Types | Machines (rule 7) |
|---|---|---|---|---|
| `s1.pull` | number | The pull of a spinning part | F from mass, radius and rpm; the same in tonnes hanging; the radius or mass for a given pull | fan blade, turbine blade, helicopter blade, washing drum |
| `s1.root` | number | Stress at the root | straight blade from ρ, ω, L and mean radius; tapered blade from its mass, centre and root area; which of two materials, by how much | fan, compressor, wind turbine |
| `s1.speed` | number | Speed and pull | new pull at another speed; speed for a given multiple of the pull; highest rpm for a stress limit | fan, test rig, turbocharger |
| `s1.ring` | number | The ring that holds the blades | force on each cut face; ring's stress from its blades; the ring's own stress ρv², and both together | fan, turbine, flywheel |
| `s1.derive` | formula | Derive and turn round | σ for a straight blade; ω from a stress limit; T from half a ring | |

**Wrong beliefs, each asked before it is answered and again in Practise with a number nobody needs:**
1. A thicker blade has less stress at its root (`s1.root`: the thickness is given and not needed).
2. Twice the speed is twice the pull (`s1.speed`).
3. The pull acts at the tip (`s1.pull`: the tip radius is given beside the centre's).
4. The half ring carries N × F ÷ 2 (`s1.ring`: about a third of that pull points across and cancels, and two faces share the rest: ÷ (2π)).
**Slips with their own message:** rpm not turned into rad/s; ω not squared; mm for m; kN for N; diameter for radius; tip or hub radius for the middle; tonnes and kN.

## Do: design task "Slim the blade"
A titanium fan blade for ESN 011's fan. The rule: at **twice** the take-off pull, the root may carry at most 400 MPa. The blade gets thinner evenly from root to tip. Find the **largest** tip area (whole % of the root's) that still passes, that is this task's rule (a very thin tip is hard to make and easy to damage; no source is claimed).
1. By hand, graded: the straight blade's stress at take-off (297 MPa), then at twice the pull (594 MPa).
2. By hand, graded: how much of that may stay (400 ÷ 594 = 0.673).
3. Then the model opens: slider for the tip's area; the blade drawn to scale with 60 cm² at its root, its mass and its centre of mass, pass or fail beside the slider. Answer: **44 %** (397.9 MPa; 45 % gives 401.4 and fails).
4. By hand, graded: the found blade weighs 18.9 kg with its centre at 0.8525 m. Pull at take-off 1,194 kN, ÷ 60 cm² = 198.9 MPa, twice = 397.9 MPa: the model is right.
5. Why: what a slimmer tip saves at the disc, and what it costs.

**Deck:** none (no simulator shows a fan blade's root stress against its taper).

The slider alone cannot pass: steps 1 and 2 come first and are marked. The model's formula for the slimmer blade is shown, not asked: Watch teaches why, not that formula. The root is 60 cm², not 40: with 40 the blade would weigh 12.6 kg and be mistaken for ESN 011's 12 kg.

## Numbers: which model each one comes from
| Number | Value | From |
|---|---|---|
| Blades, blade mass, centre of mass | 18, 12 kg, 0.92 m | JetRef `fanBlades`, `fanBladeMass`, `fanBladeRcg` (the last two are the course's own conventions) |
| Fan diameter, hub/tip; so tip 1.41 m, hub 0.423 m, length 0.987 m, middle 0.9165 m | | JetRef `fanD`, `fanHubTip` |
| Speed at take-off, cruise | 2,600 and 2,185 rpm | JetRef `N1` |
| ω; pull at take-off; at cruise | 272.27 rad/s; 818.4 kN (83.5 t at g = 9.80665); 578.0 kN | calculated |
| Titanium Ti-6Al-4V 4,430 kg/m³; carbon laminate 1,600 kg/m³ | | declared, the same as module 09's page. NASA's report D prints 4,456 and 1,661: within 4 % |
| Straight blade at take-off | titanium 297.1, carbon 107.3 MPa | ρω²L × middle radius |
| Root area of ESN 011's blade; its stress | 40 cm²; 204.6 MPa | module 00's page (tool f11) already uses this area: the two pages must agree |
| Force on each cut face of the ring | 2,345 kN | 18 × 818.4 ÷ (2π) |
| Ring's size, for its stress | mean radius 0.35 m, section 0.020 m², titanium 4,430 kg/m³ | **declared here**, no source: blades 117 MPa + own 40 MPa = 157 MPa |
| Limit in the Do | 400 MPa at twice the pull | **declared here**. Far below titanium's strength because bending, notches and vibration also need room |

**Two blades that must not be mixed:** ESN 011's own blade is carbon and 12 kg (hook, steps 1 to 4, ring). The straight bars of steps 6 and 10 and the Do's titanium blade have only its length and speed. Each is named and drawn differently.

**A real blade as a check, steps 8 and 9.** NASA CR-159594 (General Electric, 1979, https://ntrs.nasa.gov/api/citations/19790022124/downloads/19790022124.pdf), Table I, a titanium fan blade: 4,080 rpm, tip radius 1.079 m, length 0.762 m, root force 458,166 N, root area 1.806 × 10⁻³ m², root stress 255.1 MPa.
- Force ÷ area = 253.7 MPa: agrees with its own stress.
- The same blade, straight: 430 MPa, with the lesson's own density of 4,430 kg/m³. The real, tapered one has 41 % less.
- The Do's formula gives 254 MPa at a tip of 30 %. That is not the blade's true shape. Table I gives it: thickness 14.5 mm at the root and 6.2 mm at the tip, chord 0.163 m and 0.249 m, 3.67 kg for the blade alone (about 60 % of a straight one).

## Exit level

L2: find the pull, the root stress and the ring's force by hand, with units, and use them against one limit.

## What it leaves out, and says so
Bending by the air, notches at the root, vibration, heat and creep, cracks. A real disc: its stress is highest at the bore; the ring is only a first picture. The concept page of module 09 has the disc's formula. Carbon is strong only along its fibres, so 107 MPa is a load, not a verdict.

## 3D view (`fun/pull3d.js`)
One lever, the speed. Hub, one blade; the colour along the blade shows the pull carried at each place, darkest at the root. To find: the speed where the root carries half of take-off's pull (71 %), then a quarter (50 %). It gives percentages of speed only, no MPa and no rpm. Shown from step 7 on, once it is answered; never beside an open question.

## Pictures
`hook.js` blade and scale · `turn.js` straight on against round · `root.js` thin and thick bar, twice the metal, twice the pull · `taper.js` metal moved inwards · `ring.js` half a ring, arrows, sideways parts cancel · `do.js` the blade to scale. Pull arrows always point outwards on the root, inwards on the blade.

**New pics primitives:** none

## Personas
Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth.
- **P9** fan specialist at an engine maker: is the "straight bar" an honest first picture?

## Review
`f1.spin`, `f1.solve`.

## Read before building

ant-21, 29 December: build it, with changes (`review/s1-brief/reviewer.md`). All are taken in here. If four minutes don't hold, step 12's ρv² goes first, and its type leaves `s1.ring` too.
