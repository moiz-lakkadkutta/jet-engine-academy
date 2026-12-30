# f4 · brief: "Why an engine answers slowly"

Unit id `f4` · module `00-foundations` · exit level **L2**. Topic bank row f4 (narrated-lessons §9): ordinary differential equations. Knowledge tree `f4`, prerequisite f2.

## Story

- **Chapter:** Ch 1 · Foundations · *The Engine Asks* · role **Apprentice** (`design/story.md` §5).
- **Act beat:** Act I. ESN 011 asks: "Why can't I answer the throttle at once?" The fourth tool: a rule for how fast something changes, instead of a formula for where it is.
- **Callbacks:** f2 read a rate from a curve. Here only the rate's rule is known, and the curve is what we look for. Forward: m4 (why more fuel too soon makes a compressor surge), c6 and the Transients Lab.

## Hook

The lever goes to take-off in half a second. ESN 011 is on the approach, its fan turning at about half speed. The engine rule gives it 5 seconds to reach 95 % of its thrust, counted from no more than 15 % thrust. It uses nearly all of them. What holds it back? A heavy rotor gains speed only as fast as its spare torque allows, and near the end the spare torque fades away.

## Watch (≤ 4 min to listen, about 12 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · The lever | hook, guess | Lever forward, the fan's needle lags; guess what the first second looks like: a jump, a steady climb, or a slow start (never marked) |
| 1 · Spare torque | 3 | Turbine torque minus what the fan and compressors take is the spare torque; spare torque ÷ inertia = how fast the speed grows (number ask); why not simply more fuel: the compressor can surge and the turbine overheat, so the fuel computer limits the climb |
| 2 · The last stretch | 5 | A cup of tea: how fast it cools depends on how far it still has to go; rate = gap ÷ τ (number ask); after one τ 37 % of the gap is left, after two 14 %; the learner writes the curve (formula ask); the fan does the same near its target |
| 3 · How long? | 3 | Turn the curve round: t = τ ln(gap at start ÷ gap at end) (number ask); the usual wrong belief, "half the gap takes half the time" (choice ask); climb plus last stretch: 4.9 s from 15 % thrust, 6.4 s from 25 % speed (idle on the ground, where the rule does not start); close |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `f4.torque` | number | Spare torque to rate of speed-up | fan rotor, turbocharger, pump, flywheel |
| `f4.rate` | number | Rate from the gap and τ | cooling tea, fan speed, heating blade, oil temperature |
| `f4.after` | number | Value after a given time | tea, fan speed up and down, sensor |
| `f4.wait` | number | Time until a value is reached | tea, spool-up, turbine cool-down |
| `f4.derive` | formula | Write and rearrange rate rules and curves | all of the above |

## Do: design task "How slow may it turn on the approach?"

A pilot breaks off a landing: the thrust must reach 95 % within 5 s of the lever moving. Find the lowest fan speed (whole % of take-off speed) that ESN 011 may hold on the approach. Hand steps, graded: the fan speed for 95 % thrust; the gap at which the climb hands over to the last stretch; the time for the last stretch; what is left for the climb. Then the live model opens and checks. The answer is **47 %**, just under the 47.6 % (15 % thrust) where the engine rule starts counting. The why: faster on the approach means a quicker answer, but also more thrust to hold back and more fuel.

**Deck:** none (the engine deck has no time in it).

## Exit level

L2: read a rate rule, step from it to the curve and the waiting time by hand, with units, and use both against one limit.

## Review

`f2.slope`, `f1.spin`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: first-order ODEs against the maths course.
- **P8** whole-engine performance engineer: is the two-part spool-up an honest simplification?

## Pictures

- `hook.js`: lever, fan and needle; the needle lags. No curve before the guess.
- `torque.js`: two torques on one shaft, the spare one between them.
- `gap.js`: the gap to the target shrinking, tea and fan side by side.
- `do.js`: fan speed against time, with the 5 s line.
- 3D: ESN 011's own fan with a lever to push; the learner feels the lag. Never beside a question.

**New pics primitives:** none

## Numbers, and where each comes from

| Number | Value | From |
|---|---|---|
| Take-off fan speed | 2,600 rpm | JetRef `esn011.takeoff.N1` |
| Inertia of the fan's shaft | 300 kg·m² | JetRef `esn011.design.J_LP` (a convention, no public source) |
| τ in the last stretch | 1.3 s | assumption; module 00's own f4 page and notebook use it |
| Fastest climb the fuel computer allows | 16 % of take-off speed per second | assumption with a reason: about the slowest climb that still meets the 5-second rule from 15 % thrust; equals 13.1 kN·m of spare torque |
| Fan speed at idle on the ground | 25 % | assumption, as in module 00 |
| Fan speed at 95 % and at 15 % thrust | 97.88 % and 47.56 % | ESN 011's engine model, standing on the ground (`knowledge-tree/src/physics-model.js`). NOT speed cubed: near full speed the power is about 2.4 |

- Model: rate = the smaller of 16 %/s and gap ÷ 1.3 s. Handover at a gap of 20.8 %. Last stretch 20.8 → 2.12 %: 2.97 s. From 47.56 %: **4.94 s**. From 25 %: 6.35 s. Lowest start for 5 s: 46.7 %, so **47 %** (4.98 s; 46 % gives 5.04 s).
- The page gives the learner 97.9 % (the hand route then gives 46.9, still 47). Rounded to 98 it gives 47.9, so 48: wrong. Give the value with 3 figures and test that route.

## Traps, already checked

- **The plain curve is wrong for a whole spool-up.** In the course's Transients Lab (a smaller, generic engine) idle to take-off gives N1 21.6, 38.5, 69.9, 91.6, 97.2, 99.0 % at 0, 1, 2, 3, 4, 5 s: a slow start, a fast middle, then an exponential end (τ about 1 s). Module 00 uses the plain curve from 25 % up: it says "fastest at first", and a real engine is slowest at first. The lesson says it in one sentence and uses the curve only for the last stretch. Module 00's page is repaired in its own pull request (SHARED-FAULTS 117, 118).
- **Our own climb is a simplification too:** a real engine starts even slower than 16 %/s at low speed. Say so in the Do.
- 46 % misses by 0.04 s. The hand steps must not turn 46.7 into 46: ask for the exact value first, then for the lowest whole per cent. Test all routes with 3 and 4 figures.
- `ln`, `e`, torque and inertia are all new here: each gets its own step in Watch, and both keys are shown before Practise asks for them. `f4.tau` was dropped for this reason.
- Second order (springs, damping, overshoot) is in the tree's text for f4. **Left out** (ant-25 and the keeper agree): one idea per lesson.
- m4 owns surge and how hot the gas gets when fuel comes too soon. f4 says only that the fuel computer limits the climb.

## The opening: the pilot who changes their mind

A landing is broken off, an everyday, safe manoeuvre. The levers go forward; the thrust is not there yet. Two rules know this, and both count seconds:
- **8 seconds**, 14 CFR 25.119: the climb after a broken-off landing counts only the thrust that is there 8 seconds after the levers start to move.
- **5 seconds**, 14 CFR 33.73(b): from flight idle, or from at most 15 % thrust, to 95 % in not over 5 seconds, the engine standing still.

Both read at ecfr.gov, text of 1 January 2026. The learner gets the lever to play with. No real flight, no accident (the San Francisco story of the first version is out: ant-25 and the keeper).

## Minutes

60 (estimate; counted again when the page stands).

## Read

By ant-25 on 29 December (`review/f4-new/brief.md`); all points taken in here. The keeper agrees.
