# f3 · brief: "Push it down, it moves sideways"

Unit id `f3` · module `00-foundations` · exit level **L2**. Re-cut of the topic bank row f3 (narrated-lessons §9): Vectors & linear algebra. Knowledge tree `f3`, prerequisite f2.

## Story

- **Chapter:** Ch 1 · Foundations · *The Engine Asks* · role **Apprentice** (`design/story.md` §5).
- **Act beat:** Act I, one of ESN 011's thirteen questions: "Push me straight down and I also move sideways. Why, and is there a way to push so that I move straight?" The third tool: arrows, and the machines that turn them.
- **Callbacks:** f1 found the size and angle of the wind at the fan tip from two sides of a triangle. Here the same wind comes from subtracting two arrows, at mid-span. Forward link: Structures (Ch 10) uses the same favourite directions for a spinning shaft and a vibrating blade.

## Hook

ESN 011 is on the stand, not running. A jack pushes its fan shaft straight down with 10 kN, and two dial gauges read the movement: 50 µm down, and 20 µm sideways. Nothing pushed it sideways. Where did that come from, and which way must the jack push so that the shaft moves exactly the way it is pushed? The calculation answers it: the support turns the push arrow into the movement arrow like a machine, a 2 × 2 matrix, and that machine has two directions it does not turn.

## Watch (≤ 4 min to listen, about 10 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · The stubborn shaft | hook, guess | Jack, shaft, two dial gauges; guess where the sideways movement comes from (never marked) |
| 1 · Arrows | 3 | An arrow is its parts; adding is nose to tail; the wind a blade feels = air − blade, at mid-span (number ask) |
| 2 · A machine for arrows | 4 | How much of one arrow lies along another (the dot product, power as force · velocity); the support as a 2 × 2 table, one row per gauge, each row a dot product; push down and sideways together (number ask) |
| 3 · Favourite directions | 3 | Turn the push right round the circle: the movement traces an ellipse and lines up with the push twice; the learner shows that (1, 1) comes out as (a + b) times itself (formula ask); eigenvector and eigenvalue get their names; recap |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `f3.add` | number | Split arrows into parts and add them | engine thrust in a climb, mount forces, crosswind landing, two tow ropes |
| `f3.rel` | number | Velocity seen from a moving part | fan at mid-span, propeller, wind turbine, cyclist in rain, turbine blade |
| `f3.dot` | number | How much of one arrow lies along another | power from force and velocity, drag along the flight path, blade force along its motion |
| `f3.mat` | number | Put an arrow through a 2 × 2 matrix | bearing support, engine axes to ground axes, a sheared panel |
| `f3.eig` | number | Favourite directions and their factors | bearing support, two coupled blades, a stretched panel |
| `f3.derive` | formula | Work with arrows in letters | components, relative speed, matrix rows, factors of a symmetric 2 × 2 |

### Taught before tested

Each skill uses only what the Watch voice or picture teaches (optional text doesn't count). Two places need care:

- **f3.eig:** the Watch shows (1, 1) on a table with equal numbers on the diagonal. So the skill keeps to such tables, where the favourite directions are (1, 1) and (1, −1), or gives a direction and asks for its factor. No characteristic equation unless the Watch teaches it. The Do's 6, 2 / 2, 3 table is found by turning the push, not by algebra; the feedback checks the answer by putting (2, 1) through the table: (14, 7), 7 times itself.
- **f3.mat, engine axes to ground axes:** only if the Watch shows that turning an arrow is also a table. Otherwise drop that machine.

Wrong belief to ask for first and test again in Practise: "it moves the way you push it". The Practise case also gives a number the learner doesn't need.

## Do: design task "One sensor, one place"

Predict, then test on a live model: a second engine's shaft support has the table 6, 2 / 2, 3 µm per kN, which is not the same both ways. You may fit one vibration sensor on the casing. At which angle does the shaft move most for the same push? A slider for the push direction (1° steps), the push arrow, the movement arrow and the ellipse it traces, the movement per kN, and the angle between the two arrows. The answer is 27° from horizontal, where push and movement line up (the factor is 7). The why: along a favourite direction the support doesn't turn the push, and the one with the biggest factor is the softest.

**Deck:** none (no simulator shows a support's stiffness as a table).

## Exit level

L2: split, add and subtract arrows by hand, put an arrow through a 2 × 2 matrix, and find the direction that a symmetric matrix does not turn, with units and a sense check.

## Review

`f1.angle`, `f1.solve`, `f1.units`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: rigour against a first linear algebra course (Strang), and whether eigenvectors come from an idea and not a recipe.
- **P10** licensed aircraft maintenance engineer: do the jack, the dial gauges and the sensor look like a shop, and is it worth the maths?

## Numbers (declared assumptions, beyond JetRef)

- Support flexibility 5, 2 / 2, 5 µm per kN: two struts at 45° to the axes, one softer than the other. Its favourite directions are the two struts, with factors 7 and 3 µm per kN (stiffness 143 and 333 kN/mm, the usual size for a large fan's bearing support; the builder finds a source or says "illustrative").
- Mid-span wind: blade speed from JetRef (fanD, fanHubTip, N1) and the same fan-face axial speed as f1's calc.
- Simplifications to state on the page: slow pushes only (no spinning, no vibration yet), small movements, and a flat two-direction picture of the support. Sensor places on a real engine are also set by access, heat and cables.

## Pictures

- `rig.js` (hook): the shaft end in its support with two struts, the jack, the two dial gauges. Its loop: the jack presses slowly and lets go; the shaft slides down and sideways and both needles follow (the movement is drawn much larger than life, and says so).
- `arrows.js`: arrows nose to tail; the wind at the blade.
- `machine.js`: the table as two dials fed by one arrow; the push circle and the movement ellipse.

**New pics primitives:** none

## The opening, fact by fact (27 December 2026)

The landing is Hamburg, 1 March 2008. Source: the final report 5X003-0/08 of the German Federal Bureau of Aircraft Accident Investigation (BFU), https://www.bfu-web.de/EN/Publications/FinalReports/2008/Report_08_5X003_A320_Hamburg-Crosswindlanding.pdf?__blob=publicationFile&v=2. Pages are the "Seite" numbers printed at their foot. The opening names no airline, no crew and no cause.

| Said or drawn | The report | Page |
|---|---|---|
| A storm in Hamburg, an airliner comes in to land | storm "Emma", approach to Runway 23, 1 March 2008 | 3 |
| Its nose points one way, it flies another way; the wind comes from the front right | wind from 300° at 33 knots, gusts to 47, on a runway that points to about 230°; the crew flew with the nose turned into the wind | 3, 4 |
| One wingtip touches the runway, the left one | the left wing came down and its tip touched the ground; page 22 adds: the runway's tarmac | 3, 22 |
| The crew climbs away | go-around | 3, 5 |
| They land on another runway | second approach, landed at 13:52 on Runway 33 | 3, 5 |
| Nobody was hurt | no one on board was injured | 3, 5 |

**The voice.** The captions are written to be spoken by a recorded voice, 3.8 minutes for the Watch. The page has a recording; without one the browser's voice reads the captions. `voice.js` and `fun/open-voice.js` hold it, step 4's prompt stays silent (`fun/quiet.js`) and replies are text only. `test/voiced.mjs` gives the tests the page in both states.

- **Drawn larger than it was:** the angle between nose and flight path (24° in the picture). The airliner is a simple shape, not to scale. The left wheels touched and lifted off again before the wingtip did; the opening leaves that out.
- **The shaft in the last picture** moves as `calc.js` works it out: pushed straight down, 20 across for 50 down. The movement is drawn far larger than life.
- "Nobody was hurt." stands on the screen from the wingtip on.

## The shaft test in 3D (fun/shaft3d.js)

| Watch step | What the learner does | Numbers |
|---|---|---|
| 8 | pushes down or across, 1 to 10 kN, and reads both gauges | the lesson's support 5, 2 / 2, 5 µm for each kN |
| 10 | turns the push until both arrows point the same way | the same; lines at 45° and 135° |
| 14 | the same with the struts covered | made-up supports: lines at 18°, 34°, 56° or 72°, and the line at right angles; factors 8 and 3 |
| 17, 18 | the same, with the two factors to compare | the same |

- No hidden line is the answer of the Do (27°), of step 16 (63°) or of the lesson (45°). The factors do not show at step 10, because steps 11 and 12 ask for them.
- Steps with a question have no 3D button. The movement is drawn far larger than life, and the panel says so.
