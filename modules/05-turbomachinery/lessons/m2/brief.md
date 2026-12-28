# m2 · brief: "Three numbers judge any stage"

Unit id `m2` · module `05-turbomachinery` · exit level **L3**. Topic bank row m2 (narrated-lessons §9): flow coefficient, loading and reaction; "place a stage on a Smith chart".

## Story

- **Chapter:** Ch 5 · Turbomachinery · *The living stage* · role **Blade aerodynamicist** (`design/story.md` §5).
- **Act beat:** Act III. ESN 011 asks: "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?" m1 gave the work of one blade row. m2 says whether a stage is being asked too much, before any blade is drawn.
- **Callbacks:** m1's fan tip (blade speed, work per kilogram, triangles) comes back as the first stage judged. m3 (why many small compressor stages) and m6 (turbines) build on the three numbers.

## Hook

One turbine stage in ESN 011 takes about 300 kJ out of every kilogram of gas. The fan tip puts about 42 kJ in. That is about 7 times the work per kilogram. Is the turbine blade only moving faster, or is it working harder? The calculation answers it: divide the work by U². Blade speed explains a factor of about 1.4; the other factor of about 5 is loading. The third number, reaction, shows why a turbine blade survives it: the pressure falls through both rows, so the flow stays attached.

## Watch (≤ 4 min to listen, about 15 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 7 times the work | hook, guess | Fan tip and turbine stage side by side; guess what explains the 7 (never marked) |
| 1 · Divide by U | 3 or 4 | Divide the triangle by U: rpm and size disappear. Loading ψ = Δh₀/U² (the learner derives ψ = ΔVθ/U, formula ask); ψ for the fan tip and the turbine stage (number ask); flow coefficient φ = Cx/U |
| 2 · Who shares the pressure change | 3 or 4 | Reaction R = 1 − (Vθ₁ + Vθ₂)/(2U); with one side free of swirl R = 1 − ψ/2, for both machines; number ask; compressor against turbine: rising against falling pressure |
| 3 · One chart | 2 | φ and ψ are an address on the Smith chart; ESN 011's turbine stage lands on it; what moves it |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `m2.phi` | number | Flow coefficient from speed and radius | fan, compressor stage, LP turbine, pump |
| `m2.psi` | number | Loading from work and blade speed | fan, compressor stage, HP and LP turbine, turbocharger |
| `m2.react` | number | Reaction from the swirl in and out | compressor stage, turbine stage, impulse wheel |
| `m2.angles` | number | Blade angles from φ, ψ and R | compressor rotor, turbine rotor |
| `m2.size` | number | Blade speed or stage count for a target loading | HP turbine, LP turbine, compressor |
| `m2.derive` | formula | Derive and rearrange the three numbers | Euler, loading, reaction, angles |

## Do: design task "Place the turbine on the chart"

The learner designs ESN 011's high-pressure turbine: the shaft speed, the total work and the axial speed are fixed. Two controls: the number of stages (1, 2 or 3) and the mean radius (1 mm steps). A live Smith chart moves the point as they change. Predict first. The goal: the fewest stages and then the smallest mean radius, with stage efficiency of at least 90 % on the chart and blade speed of at most 480 m/s (a declared limit for disc stress). One stage never passes, two pass in a window, three pass but cost another disc and more cooling air. ESN 011's own radius sits inside the window. The why: loading falls with U², while disc stress rises with U².

**Deck:** none

## Exit level

L3: from shaft speed, radius, work and axial speed, find φ, ψ and R by hand, get the blade angles from them, and choose a stage count and radius within two limits.

## Review

`m1.euler`, `m1.tri`, `f1.tip`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Dixon & Hall ch. 4 and 5.
- **P7** engineer who is not a native English speaker: Greek letters, "loading" and "reaction" as technical words, the spoken form.

## Pictures

- `hook`: the fan tip and one turbine stage side by side, energy per kilogram drawn to one scale.
- `norm`: the velocity triangle shrinking to blade speed = 1; two machines of different size become the same shape.
- `share`: rotor and stator share of the enthalpy change, for the fan tip and the turbine stage.
- `smith`: the chart with efficiency contours and the moving point (also used in the Do).

**New pics primitives:** none

## Numbers and traps already checked by the track lead

- Fan tip at take-off: U 383.9 m/s, Δh₀ 42.46 kJ/kg, ψ 0.288, φ 0.456, and with no inlet swirl R = 1 − ψ/2 = 0.856. Compute them as m1's calc.js does. Referee against `fan.*`.
- HP turbine at take-off (engine model `triangles()` and `cyc.dhHPT`): Δh₀ total 599.3 kJ/kg of rotor-inlet gas, 2 stages, mean radius 0.41 m, N2 10,500 rpm (JetRef), U 450.8 m/s, ψ 1.474, Cx 238.8 m/s, φ 0.530. None of the turbine work, stage count, radius or Cx is in JetRef: declare them in calc.js as engine-model values and pin each one in `test/referee.mjs` (c1 did this for the nozzle values). File a kit change request to add them to JetRef.
- **Do not compute the turbine work as cp_hot × (T41 − T45).** It gives a different answer: cp_hot is a constant, and T45 is after rotor cooling air mixes in.
- **The model's own turbine triangle implies a reaction near 0.1** (its nozzle exit is fixed at 72° and just above Mach 1). A turbine engineer would object. Use the declared design assumption "each stage's gas leaves without swirl", which gives R = 1 − ψ/2 = 0.263, and say it is an assumption. Report the mismatch as a kit change request.
- Smith chart: compute contours with Soderberg's correlation as `modules/05-turbomachinery/src/20-physics.js` does (`soderberg`), at zero exit swirl. Label it honestly: computed from a correlation, uncooled, no tip clearance; it is not Smith's measured 1965 data. With zero exit swirl, two stages pass 90 % from about 0.385 m; 480 m/s is about 0.436 m. Above ψ = 2 zero exit swirl needs negative reaction: decide how the model treats that and tell the learner.
- Compressor: tan β₁ = (R + ψ/2)/φ, tan β₂ = (R − ψ/2)/φ, tan α₁ = (1 − R − ψ/2)/φ, tan α₂ = (1 − R + ψ/2)/φ. Turbine rotor, inlet 1 and exit 2, swirl positive with rotation: Vθ₁/U = 1 − R + ψ/2, Vθ₂/U = 1 − R − ψ/2. ψ is a positive size for both. Say what Dixon calls the turbine stations (2 and 3) in the textbook map.
- The reaction formula assumes a repeating stage: same Cx, and the same velocity in and out. Say so.
- The module's m2 step (30-content-a.js:97) has the course's existing wording and typical ranges. Stay consistent with it.

## The opening, fact by fact (28 December 2026)

*Turbinia*, the first ship driven by a steam turbine, at the naval review of June 1897. Main source: Charles A. Parsons, *The Steam Turbine*, the Rede Lecture of 1911; page numbers are the lecture's own.

| Said or drawn | Source |
|---|---|
| 1897, the navy's great ships lie in long rows | the review of 26 June 1897: Royal Collection Trust 405260 and Royal Museums Greenwich 12137 show it |
| A tiny boat races past them | Discovery Museum, Newcastle, which keeps the boat: "outpaced every vessel present". She ran between the lines of warships: Institute of Marine Engineering, "Reliving the first turbine-powered destroyers" (5 July 2024) |
| Tiny: 100 ft long, 44½ tons | Parsons 1911, table on p. 37 |
| Steam blows through wheels of blades | Parsons 1911, p. 8: the fall in pressure is split over many turbines in a row |
| First one turbine, now three share the work, each on its own shaft | Parsons 1911, p. 25 to 28 (changed in 1896); Royal Museums Greenwich SLR1253 |

- **Left out on purpose:** her speed, because the sources differ (32¾, 34 and 34½ knots); and why one turbine became three. The main trouble was the propellers, so the opening never says that one turbine was too slow.
- **Never told:** the number of our own turbine's stages (the Do asks for it) and what explains the 7 times the work (step 2 asks). The five wheels in the cut-open turbine stand for "many".
- The drawings are simple shapes, not to scale. No person is named.

**The voice.** Hope (ElevenLabs, voice uYXf8XasLslADfZ2MB4u, eleven_v4) speaks the opening (29.0 s) and the 17 Watch lines (242 s), one clip a step: `fun/open-voice.js` and `voice.js`, both written by a script from the finished recordings, never by hand and never by `build-voice.mjs`. Captions are the recorded words, with figures, φ and ψ on the screen. Step 14's prompt stays silent (`fun/quiet.js`); replies, hints and "Explain again" are text only. If the opening's recording breaks, the opening goes on in silence. If a Watch line's recording breaks, the browser's voice reads that line, and a note says so with a button to try again (kit/lesson/unit.js). Without the two files the browser's voice reads everything. `test/voiced.mjs` gives the tests the page in both states.

## The turbine stage in 3D (fun/stage3d.js)

| Watch step | What the learner does | Numbers |
|---|---|---|
| 7 | moves φ and ψ, sees the moving blades bend; finds our own stage | the lesson's φ and ψ; R is not named here, because step 11 asks for it |
| 9, 10 | moves R; finds the mirror images (R one half) and the impulse stage (R zero) | φ and ψ stay fixed |
| 15, 17 | matches four gold shapes with φ, ψ and R; each try says what to change | the second is our own stage; the other three are made up, and the panel says so |

The blades follow the angles of steps 12 and 13. The stage is drawn with fewer and thicker blades than a real one. Steps that ask a question have no 3D.
