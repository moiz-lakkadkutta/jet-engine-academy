# f2 · brief: "Two dials, one tank"

Unit id `f2` · module `00-foundations` · exit level **L2**. Re-cut of the topic bank row f2 (narrated-lessons §9): Calculus. Knowledge tree `f2`, prerequisite f1.

## Story

- **Chapter:** Ch 1 · Foundations · *The Engine Asks* · role **Apprentice** (`design/story.md` §5).
- **Act beat:** Act I, the second of ESN 011's thirteen questions: "My tank gauge says how much is left. How fast am I drinking right now?" The second tool in the kit after f1's units.
- **Callbacks:** f1 ended with every number carrying its unit. Here the units do the work: kg per s is a slope, and kg/s × s is an area. The module's own f2 page uses the same flight (take-off 120 s, a climb of 1,200 s with the flow falling from 2.0 to 0.9 kg/s, then cruise), so the numbers agree.

## Hook

ESN 011 leaves the runway with 20,200 kg of fuel set aside for it. Four hours later its gauge reads half. How fast was it drinking at the moment of take-off? The gauge's two readings give only the average, about 0.70 kg/s. The true take-off flow is 2.576 kg/s, more than three times that. The calculation answers it: the flow is the slope of the gauge's curve at that moment. Then it runs backwards: the area under the flow curve gives back the half tank.

## Watch (≤ 4 min to listen, about 15 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · Half a tank | hook, guess | The gauge over four hours; guess the flow at take-off (never marked) |
| 1 · The slope | 4 | Two readings give an average (number ask, over a short interval at take-off); shrink the interval in the climb, where the flow keeps changing; the chord settles on the tangent; the learner derives the slope of m = at − ct² (formula ask); the power rule |
| 2 · The area | 6 | Flow × time is an area; take-off is a rectangle, the climb a trapezium (number ask: climb fuel); thin slices, the integral; add the cruise and the gauge reads half again: the loop closes |
| 3 · Chain the rates | 2 | kg per second ÷ metres per second = kg per metre (number ask: kg per km in cruise); recap, Practise and the turn-back problem |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (6)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `f2.rate` | number | Average rate from two readings | fuel tanks, oil tank, spool-up rpm |
| `f2.slope` | number | Slope at an instant with the power rule | fuel burned in a climb, runway distance to speed, rpm run-up, a fuel graph with its tangent |
| `f2.area` | number | Add up a rate as an area | fuel-flow traces (rectangle, triangle, trapezium), a rotor's turns, a flow graph |
| `f2.integ` | number | Integrate a curve between two times | flow curves, spool-up revolutions, a pump running up |
| `f2.chain` | number | Chain two rates | kg/s and m/s to kg/km, climb rate and lapse rate to K/min, rpm and tip speed |
| `f2.derive` | formula | Differentiate and integrate formulas | power rule both ways, constants of integration |

## Do: design task "The last safe turn-back"

Predict, then test on a live model: the latest minute of the flight at which ESN 011's aircraft can still turn round, fly home and land with its reserve (1,500 kg for this engine). There is a 25 m/s tailwind on the way out, so it is a headwind on the way home. A slider for the turn-back time (1 min steps), the fuel-against-time picture (burned going out, needed going home, reserve), and the fuel left on landing. The answer is about 3 h 34 min: before the gauge reads half. The why: home costs more fuel per kilometre, because the same kg per second covers fewer kilometres per second over the ground. This is a real planning number, the point of safe return.

**Deck:** none (no simulator flies a route with wind).

## Exit level

L2: find a rate from a curve and a total from a rate, by hand, with units and a sense check, then use both against one constraint (the reserve).

## Review

`f1.factor`, `f1.solve`, `f1.spin` (changed: the old `f1.units` asks the same as `f1.factor`; f2 needs rpm and tip speed)

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P7** engineer who is not a native English speaker: symbols (dm/dt, ∫), the spoken form of the notation.
- **P13** aviation enthusiast on a phone, no maths beyond school: does the gauge story carry the first minute, and does the turn-back problem grip?

## Numbers (declared assumptions, beyond JetRef's take-off and cruise Wf)

- Flight profile: take-off flow for 120 s; climb 1,200 s, flow falling in a straight line from 2.0 to 0.9 kg/s; cruise at `esn011.cruise.Wf` after that. Module 00's f2 page uses the same profile. The engine model's climb detent gives 1.88 kg/s at Mach 0.25 near the ground and 1.01 kg/s at cruise height, so the line is a fair fit: a unit test pins the climb total to the model within a stated tolerance.
- Fuel loaded for ESN 011 20,200 kg; reserve 1,500 kg; wind 25 m/s; ground covered by the end of the climb 260 km.
- Simplifications to state on the page: the cruise flow is held constant (in reality it falls as the aircraft gets lighter); the way home is flown at cruise flow all the way (the descent burns less, so this is on the safe side); real planning also covers engine failure and loss of cabin pressure.
- Checked in the brief: 4 h burn 10,097 kg, 50.0 % left; average 0.701 kg/s; cruise 237.2 m/s and 2.594 kg/km; last safe whole minute 214; the exact time is 214.6 min, so rounding on the way can't move it to 215.

## Pictures

- `dials.js`: ESN 011's tank gauge and flow gauge side by side, with the aircraft small above them.
- `curve.js`: fuel against time, the chord shrinking onto the tangent.
- `area.js`: flow against time, the rectangle, the trapezium, the slices, the running total filling the tank gauge.
- `route.js`: the route out and home with the wind, for the Do.
- The practice graphs are drawn in `skills.js`, because the shared review page loads only that file.

**New pics primitives:** none

## Design changes made while building

- **The chord** starts 5 min into the climb and reaches forward 15, 5, then 1 min: 1.313, 1.588, 1.698, tangent 1.725 kg/s. A lens then moves ten times closer (± 15 min, then ± 90 s): the bend is gone.
- **The take-off flow** comes from two readings of an imagined perfect fuel log (20 s and 60 s), because a real gauge can't show 100 kg in 20,000. The narration and the simplifications say it is imagined.
- **The slices** (step 13) cut an imagined flow that falls in a curve from 2.0 to 0.9 kg/s: 4, 12 and 60 give 1,699, 1,577 and 1,531 kg, against 1,520 kg exactly.
- **Skills:** oil use in `f2.rate`, heat growth in `f2.chain`, 15 formulas in `f2.derive`, three of them between two times.
- **The Do** lists its facts in the text. After the prediction the learner works it by hand in six steps: burned by minute 22 (2,049 kg, an area), cruise flow (0.6153 kg/s, a slope between two counter readings), 2.347 kg/km out, 2.900 kg/km home, 15,897 kg free to burn, minute 214.6, so 214. Then the model opens and checks the minute.
- **The opening picture** has its own loop: the aircraft rides gently, cloud streaks drift past, and fuel runs through a pipe from the tank to a flow meter with no needle, so the loop gives no flow away. The dials carry fewer words after step 1.
- **The board never asks "= ?" on a question step:** the player can't change a board after an answer, so it states the relation, and the picture's "?" turns into the answer.
- **Step 16's table** has two parts, 2,049 kg and 8,048 kg, as the voice says them.
- **The power rule has two steps** (8 and 9): the growing square with t = 3, then the rule with a number in front.
- **Two new steps before the tank comes back** (the c2 mistake: Practise asked for what Watch had not taught). Step 14 teaches the power rule backwards, and the learner integrates a rising flow, b + kt. Step 15 takes the total to the later time minus the total to the earlier, and asks for one. Step 16 puts the starting value in once: set aside minus burned.
- **Also moved from "more" or a hint into the Watch:** the slopes of t, t³ and a plain number (step 9), the average height (step 12), and multiplying two rates (step 17).
- **The climb ends 260 km from home,** not 250. At 250 the exact answer was 214.96, and a right method with 4-figure values gave 215.00.
- **The average again:** one type of `f2.slope` prints the average so far, which the learner doesn't need.
- **Printed working adds up,** and every range in a sense check covers its machines' draws. `test/skills.mjs` checks both.
- **One rounding rule:** tolerance 1.5 % (6 % for values read from a graph), and 2 % where two large numbers are subtracted. 3-figure values along the way pass.
- **Formula keys** come from the shared player, made from the question's own letters.

## The opening (`fun/open.js`): the flight, fact by fact

About 29 s before the lesson: two dials that disagree. The player is `kit/fun/open.js`. The flight is Air Transat 236, 24 August 2001, Toronto to Lisbon. Source for every row: *Accident Investigation Final Report, All Engines-out Landing Due to Fuel Exhaustion, Air Transat Airbus A330-243, Lajes, Azores, Portugal, 24 August 2001*, 22/ACCID/2001. Page = the number printed at the head of the page ("Pag N of 103"; its table of contents counts one more in places). Times are UTC.

| In the opening | In the report | Page | Time |
|---|---|---|---|
| The middle of the night | Take-off 00:52; "clear of cloud, in dark, night-time conditions". So the picture has stars, no moon and no cloud. At 33°55' W the sun's time is about 2 h 16 min behind UTC: the leak began at about 02:20 there | 6, 20, 31 | 00:52, 04:38 |
| High over the Atlantic, 39,000 ft | Cruise at FL 390 | 7, 31 | cruise; 06:13 |
| 306 people on board | 13 crew and 293 passengers; table "Injuries to Persons", total 306 | 6, 10 | |
| The engines are drinking, same as always; the flow dial "as always" | "Fuel-flow parameters and other engine indications were normal"; no "abnormally high fuel flow indications"; a review of engines and fuel flow found nothing (2.3.2, 2.4.2) | 57, 74, 78 | after 05:33 |
| The tank is emptying, far too fast: 23.7 tonnes, 55 minutes later 12.3 tonnes | Fuel on board 23.7 t when the leak starts, 12.3 t at the imbalance message. The crew saw "an unbelievable fuel loss rate" | 20, 57 | 04:38, 05:33 |
| The line of the tank | Fuel on board 26.2, 23.7, 21.8, 21.4, 18.7, 13.2, 12.3 t | 20 | 04:08, 04:38, 04:56, 04:58, 05:11, 05:30, 05:33 |
| Everyone lived. All 306 people lived. | Fatal: 0. 16 passengers and 2 cabin crew were hurt in the evacuation, two of them seriously, so the opening never says "unharmed" | 7, 10 | after 06:45 |
| Both engines silent; "stopped" twice | Right engine 06:13, left engine 06:26 | 7, 20 | 06:13, 06:26 |
| The plane glided to an island | Engines-out descent to Lajes, Terceira Island, Azores; on the runway at 06:45 | 7 | 06:26 to 06:45 |
| The lights of the island and the runway | The crew saw lights on the ground towards Terceira; the runway lights were flashed for them | 7, 31 | 06:26 to 06:45 |

- The fuel on board is the report's own calculation from the recorded weight, not a reading of the gauge: the recorder kept only the trim tank (page 20). The opening shows it as the tank dial.
- The flow dial has no number, because the report gives none for it. The aircraft drawings are simple shapes, not to scale.
- The opening does not name the airline, the crew or a cause. "How can two dials disagree?" stays open: the lesson answers it.
- These are the other aircraft's numbers. No sum in the lesson uses them, and no number of ESN 011's stands beside them.
- ESN 011 is shown as the knowledge tree's 3D engine at take-off thrust, cut open, with its 18 fan blades: blue is cold air, orange is hot (`fun/engine-picture.mjs`).
- **The recording:** Hope reads the opening and the 18 Watch lines (20 kbps; the opening in `fun/open-voice.js`, the Watch in `voice.js`). Without the two files' contents the browser's own voice reads, sentence by sentence. `fun/quiet.js` keeps step 8's prompt silent until the tap.

## The tank to play with (`fun/tank3d.js`, on `kit/fun/view3d.js`)

A panel over the Watch, opened by a button on the stage. Without WebGL or three.js there is no button and the drawings stay as they are. It never shows at a step that asks a question (2, 4, 8, 10, 12, 14, 15, 17).

| Steps | What the learner does |
|---|---|
| 5, 6, 7 | Pushes the throttle lever. The tank's line falls as steeply as the flow dial says; a dashed line shows the slope at this moment. The area is not shown: it is not taught yet. |
| 11, 13 | The same, and the area under the flow fills in. The area and the fuel gone from the tank are one number. |
| 16, 18 | A leak starts at a hidden time in a hidden place, before the flow meter. The learner says when the two graphs stop agreeing, then turns the tank and finds it. Pressing too early costs nothing. |

- **From calc.js:** 20,200 kg at the start, the take-off flow at the end of the lever, the cruise flow.
- **Assumed here, and said on the panel:** the clock runs 120 times faster than life; the leak is made up (1.4, 1.9 or 2.4 kg/s, starting between minute 18 and minute 48). Also assumed: the flow follows the lever at once. The scene is not to scale, but the level falls in step with the fuel left.
- **The engine in it is ESN 011** as the knowledge tree shows it: the tree's lines and fan (`kit/fun/esn011.js`), 18 blades from the course reference. Drawn small; its glow and jet follow the lever. The test compares the lines with the tree's.
- **No numbers from any real flight** are in it.
