# c1 · The thrust equation: unit brief (v2)

Unit id `c1` · module `03-cycle-and-performance` · level **L2** (knowledge-tree `c1`, prerequisites a1, t5).
Re-cut from narrated-lessons §9 row c1 ("Two engines make the same thrust… Same push, different throw"; Ep1 gross and net thrust, Ep2 the pressure term; your turn: ESN 011's net thrust at cruise).

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*: "the whole engine as one cycle". c1 is the first unit of the chapter: before choosing pressure ratio, bypass ratio and turbine temperature ("ESN 011 asks"), the performance engineer must be able to say what one number, thrust, is made of. It sets up the chapter's closer ("predict thrust and fuel burn for any engine, anywhere in the sky").

## Hook (the question the calculation answers)

ESN 011 at cruise, 35,000 ft, Mach 0.8. Its two nozzles throw air backwards and push on the engine with **134 kN** (gross thrust). Yet the wing pylon feels only **40 kN**. Where did the other **94 kN** go?

The calculation answers it: the engine must take 395 kg of air on board every second at flight speed, and that costs ṁV₀ = 94 kN of ram drag. Net thrust = what you throw out − what you take in (+ a pressure push the choked bypass nozzle adds: 9.5 kN, nearly a quarter of the net).

Style: 3Blue1Brown. One picture of ESN 011 in cruise, two big arrows (gross out, ram in) whose lengths are to scale; the difference is the small net arrow. Each term grows out of the picture as the voice names it.

All numbers above are computed in `calc.js` (JetRef cruise: M, alt, W2, BPR, Wf, Fn; nozzle exit values from the engine model's cruise point, declared, refereed by `test/referee.mjs`).

## Watch: "What you throw, minus what you swallow" (≈ 3.5 min of voice, 12 steps, 4 chapters)

| Ch | Steps | Learner produces |
|---|---|---|
| 0 · 134 kN out, 40 kN felt | hook; **guess** where the 94 kN goes (choice, never marked) | a prediction |
| 1 · Derive it | momentum in a box (fire-hose); **derive** `F = ṁ(Vj − V₀)` (formula ask); name gross thrust and ram drag | the formula |
| 2 · ESN 011's two jets | bypass and core streams, fuel adds mass; **number**: bypass momentum thrust; **number**: ram drag | 2 numbers |
| 3 · The pressure term | choked bypass nozzle: the jet leaves at the speed of sound, above outside pressure; **number**: (p₁₉ − p₀)A₁₉; **number**: ESN 011's net thrust at cruise (sum) | 2 numbers |
| end | recap card → Practise | |

At most 20 words per spoken sentence; `data-at` / `data-hi` cues on every picture; speed control is the player's.

## Skills (5)

| Id | Kind | What | Surfaces (rule 7) |
|---|---|---|---|
| `c1.net` | number | single-stream net thrust ṁ(Vj − V₀); find F, Vj or ṁ | turbojet, fire hose, jet-ski pump, ducted fan, drone at hover, rocket (no intake) |
| `c1.ram` | number | gross vs ram drag vs net; take-off (V₀ = 0) has no ram drag | turbojet, turbofan, ramjet |
| `c1.two` | number | two-stream turbofan net thrust, fuel mass added to the core | turbofans of different BPR, with fuel-air ratio |
| `c1.pres` | number | pressure term (pₑ − p₀)Aₑ for a choked nozzle; kPa × m² → kN | convergent nozzles, turbojet, bypass nozzle |
| `c1.derive` | formula | rearrange and extend: Vj from F, ṁ from F, F with fuel ratio f, F with pressure term | — |

## Design task (Do, in page): "Same push, different throw"

ESN 011 makes its cruise net thrust (JetRef `esn011.cruise.Fn`) with two jets plus a pressure term. Suppose it threw **all** its air (W2) as one fully expanded jet, at the same flight speed (fuel ignored). Slider: **jet speed**, 1 m/s steps (with −10/−1/+1/+10 buttons). The live model shows the speed added Vj − V₀, the net thrust ṁ(Vj − V₀) against the needed line, and the kinetic power left in the wake (½ṁ(Vj − V₀)²). Predict first, then find the **slowest whole jet speed** that still makes the thrust (`C1.Vfirst`, 339 m/s). Explain-why (choice): why is the gentlest jet that does the job the best one? (Forward link: c3, propulsive efficiency.)

*Changed in build:* the brief first had a mass-flow slider ("smallest mass flow under a jet-speed cap"). The shared design runtime's feedback words are written for a speed answer ("within 50 m/s", "too fast/too slow", "N m/s slower"), so the slider became jet speed with the same physics and the same lesson; a unit-neutral `design()` is a kit change request.

**Simulator deck:** K2 has merged, but its return contract only accepts `modules/NN/units/<id>.html`, which exists after P2. So the Do stays in the page now (plan unit template step 1: "until then the Do stays inside the unit page"). Kit change request: after P2, add an optional "Fly it in the Engine Lab" link, `simulator/lab/#deck=<standard ESN 011 at cruise>&return=../../modules/03-cycle-and-performance/units/c1.html#do`, if the Engine Lab shows gross thrust, ram drag and the pressure term.

## Exit level and exit task

- **L2:** calculate the quantity by hand, with units and a sense check.
- **Exit task (learning gate):** ESN 011's net thrust at cruise, by hand, from the stream data (two momentum terms, pressure term, ram drag), within 1 %, plus the design task passed. Unit mastered = 5 skills mastered + design task passed (m1's rule).

## Review (Check what you already know)

3 questions from the prerequisite units on the main path that exist today: the f1 skills (`f1.units`, `f1.rel`, …) as in m1. (a1/t5 have no units yet; the check uses f1 skills only, no dead links.)

## Panel

Core P1, P2, P4, P5, P6, plus:
- **P8** whole-engine performance engineer: ESN 011's numbers in context (gross/ram/net split, choked bypass nozzle, pressure term size, cruise vs take-off).
- **P3** second-year aerospace undergraduate: rigour and exam fit against Saravanamuttoo ch. 3 / Mattingly ch. 1–2 (control volume, sign of the pressure term, fuel mass).

## Pics primitives

Built in `c1/pics/` for now; requested for the shared library (kit change request, P1b): **engine side view with streams** (inlet, bypass and core jets with to-scale speed arrows), **control-volume box** (dashed box with momentum in/out arrows), **nozzle exit pressure** (exit plane with p₁₉ vs p₀ pressure arrows). No temperature fills, so no JetTemp use.

## Numbers that are not yet in JetRef (kit change request)

The cruise nozzle exit values V₉, V₁₉, p₁₉ (static) and A₁₉ come from the engine model (`physics-model.js run(design(), CONDS.cruise, 0.6)`), declared in `calc.js` as assumptions (as m1 did with `fanHubTip` before JetRef had it) and pinned by `test/referee.mjs`. Request: add `esn011.cruise.V9`, `V19`, `Ps19`, `A19`, `Fg`, `ramDrag` to JetRef, and cruise keys to check.mjs's `MODEL` so `lesson.referee` can carry them.

# The lesson since December 2026: opening, missions, 3D, a shorter Practise

**One idea, three arrows.** What the engine throws is orange (gross thrust). What it swallows is blue and dashed (ram drag). What is left is cream (net thrust). The Watch, the 3D part and the missions use the same three (`fun/look.css`). Words, dashes and directions say it without colour. Speeds of air keep the course's green.

## The opening (`fun/open.js`): fact by fact

Both sources are NASA pages, read in full on 27 December 2026.

| In the opening | In the source | Source |
|---|---|---|
| 1920. A scientist writes: a rocket could reach the Moon | "Toward the end of his 1920 report, Goddard outlined the possibility of a rocket reaching the moon" (published in January 1920) | [1] |
| People make fun of the idea; newspapers slide in | "The press picked up Goddard's scientific proposal about a rocket flight to the moon … The resulting ridicule …" | [1] |
| He proved it: a rocket needs no air to push on | "Proved that a rocket will work in a vacuum, that it needs no air to push against" | [1] |
| In 1969, three people ride a rocket to the Moon | Apollo 11: launched 16 July 1969, three astronauts | [2] |
| They come home safe. All three came home | Splashdown 24 July 1969 | [2] |

[1] nasa.gov/dr-robert-h-goddard-american-rocketry-pioneer · [2] nasa.gov/mission/apollo-11

- "Out there is no air. What would a rocket push against?" is the lesson's own question. It is not given as anybody's words.
- The source gives no date for the proof, so the opening gives none.
- A New York newspaper's mockery of 1920 and its correction of 1969 are often told with this story. We could not read either at the newspaper itself, so the opening uses neither.
- The opening names no newspaper and no scientist. It asks where the push comes from and does not answer: that is the Watch's step 4. The rocket is the first problem in Practise, because the Watch never says that a rocket swallows nothing.
- Picture of ESN 011: the course's 3D engine, the same picture as f2's, written by `fun/engine-picture.mjs`. It was first loaded from f2's folder; a lesson has to stand on its own files (`check-planted` copies only the lesson).
- Hope reads it: a recording of 25.8 s in `fun/open-voice.js`, and the pictures move at its words. Where it can't play, the browser's voice reads.

## The step that asks before it tells

Step 5 used to say at once that the runway has no ram drag. Now the learner first picks the arrow that is gone when the aircraft stands still. The recorded line is unchanged and answers the tap (`kit/fun/find.js`). Before the tap the prompt has a clip of silence, so the lesson keeps one voice (`fun/quiet.js`), and the picture shows the two arrows without their names.

## The missions (`fun/missions.js`)

ESN 011 hangs on its wing. Watch: the pylon. `c1.net`: core nozzle. `c1.ram`: intake. `c1.two`: fan. `c1.pres`: bypass nozzle. `c1.derive`: thrust computer. Do: wing. With all seven it flies. Three right answers of three types finish a skill's mission; mastery is unchanged and is said apart.

## To play with: "Throw and swallow" (`fun/throw3d.js`, on `kit/fun/view3d.js`)

ESN 011 in flight, in 3D. The learner sets the flight speed and the jet speed and follows one kilogram of air each second: it throws, it swallows, and what is left pushes. Three things to find: swallow nothing, lose half the push, lose all of it. Then a rocket, which carries what it throws, so its push does not fade.

- **Where:** step 5 once its question is answered, and step 6, which has no question. Never at a question, at the end card or in the Do.
- **No later answer shows.** All forces are per kilogram each second (1 kg/s × 1 m/s = 1 N), so none of ESN 011's forces in kN appears, and not the Do's speed.
- **It stays true at the edges.** At equal speeds nothing is left. A jet slower than the flight brakes: the push is negative, and the arrow turns round.
- **Simplified, and said so in the panel:** the two jets are one, only the push from speed counts, and the rocket throws no faster than the engine so that the two can be compared.
- Buttons and keys do everything. With reduced motion nothing moves by itself.
