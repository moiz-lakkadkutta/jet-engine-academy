# c4 · brief: "The number airlines buy"

Unit id `c4` · module `03-cycle-and-performance` · exit level **L1**. Topic bank row c4 (narrated-lessons §9): specific thrust and TSFC, the trade-off.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 is offered to an airline. The airline asks one question: how much fuel for each unit of thrust?
- **Callbacks:** c1 (net thrust), c3 (the three efficiencies). Forward: c6 (choose the whole cycle against a TSFC target).

## Hook

Two engines of ESN 011's kind on an 8-hour flight burn about 35 tonnes of fuel at cruise. Cut one number by 1 % and each flight saves about 350 kg. Which number? The calculation answers it: fuel flow ÷ thrust, 0.6153 kg/s ÷ 40.05 kN = 15.36 g/(kN·s), the thrust specific fuel consumption (TSFC).

## Watch (≤ 4 min to listen, about 14 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 35 tonnes | hook, guess | A flight's fuel to scale; guess what a 1 % better engine saves (never marked) |
| 1 · Fuel for each thrust | 3 | TSFC from fuel flow and thrust (number ask); its units, g/(kN·s) and lb/(lbf·h); the same engine at take-off reads about half, and why the two must not be compared |
| 2 · Thrust from each kilogram | 3 | Specific thrust = net thrust ÷ air flow (number ask); high means small and light, low means big and thrifty; the learner writes TSFC from efficiency and flight speed (formula ask) |
| 3 · The trade | 3 | The misconception "a lower TSFC always means a better engine" (choice ask: fighter against airliner); the trade-off curve; close |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `c4.tsfc` | number | TSFC from fuel flow and thrust | airliner turbofan, business jet, fighter turbofan, old turbojet |
| `c4.specific` | number | Specific thrust and air flow | airliner turbofan, fighter turbofan, turbojet |
| `c4.trip` | number | Fuel for a flight | long-haul twin, short-haul twin, business jet, four-engine aircraft |
| `c4.link` | number | TSFC, flight speed and overall efficiency | airliner turbofan, turbojet, supersonic transport |
| `c4.derive` | formula | Rearrange and derive | TSFC, specific thrust, trip fuel, efficiency |

## Do: design task "Win the airline's contract"

The airline allows at most a stated mass of cruise fuel for an 8-hour flight with two engines. Thrust per engine, flight speed and thermal efficiency are fixed at ESN 011's cruise values. Find the highest whole-number specific thrust, so the smallest engine, that still meets it. Hand steps, graded: the TSFC the limit allows, then the propulsive efficiency that needs; then the live model (fuel for the flight, TSFC, air flow, fan size). The why: what a lower specific thrust costs.

**Deck:** none (one declared jet, thermal efficiency held fixed).

## Exit level

L1: compute TSFC, specific thrust and trip fuel by hand, with units, and explain the trade between them.

## Review

`c1.net`, `f1.units`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: units and exam depth against Saravanamuttoo ch. 3.
- **P7** engineer who is not a native English speaker: long unit names, "specific" as a technical word, the spoken form.

## Pictures

- `hook.js`, in the style of `~/jet/swarm/VISUALS.md`: a real-looking wing tank or fuel truck with the flight's 35 tonnes. One clear action: the fuel level falls as the flight goes on, then a loop without a jump. The 1 % slice appears only after the guess.
- `rate.js`: fuel flow in, thrust out, for one engine; the same picture at take-off and at cruise.
- `trade.js`: TSFC against specific thrust at ESN 011's flight speed, with ESN 011 marked.
- `do.js`: the fan to scale, and the flight's fuel against the limit.

**New pics primitives:** none

## Numbers and traps already checked by the track lead

- JetRef cruise: 40.05 kN, 0.6153 kg/s, 395.1 kg/s, TSFC 15.36 g/(kN·s) = 0.542 lb/(lbf·h). Specific thrust 101.4 N for each kg/s (the same as m/s). Take-off TSFC 8.401 because the engine stands still, not because it is better.
- Trip: 2 × 0.6153 kg/s × 28,800 s = 35.4 t. Fuel for climb and descent is not in it, thrust is held constant though the aircraft gets lighter: say both.
- TSFC = V0 ÷ (overall efficiency × heating value): 237.2 ÷ (0.3585 × 43.1) = 15.36 g/(kN·s). Work the units through once for the learner.
- Trade curve and Do: one fully expanded jet, thermal efficiency held at 44.0 %; propulsive = 2/(2 + Fs/V0). That simple model gives 15.2, not 15.36, at ESN 011's specific thrust, because the real engine has two jets. Say so; do not hide the gap.
- Choose the fuel limit so the exact answer is not a whole number and sits clearly below 101 (for example 34 t gives a specific thrust in the mid 80s). Recompute it.
- c3 is being built at the same time and owns the efficiencies: use its words ("thermal", "propulsive", "overall"), and re-teach in one line what you need. Don't edit it.

# The lesson since December 2026: opening, missions, 3D, a shorter Practise

**One idea, two numbers that pull against each other:** the fuel for each push, and the size of the engine. Fuel has one warm colour, air one cool colour, in the Watch's pictures, the 3D part and the missions (`fun/look.css`). Words and shapes say it without colour.

## The opening (`fun/open.js`): fact by fact

One source, read in full on 28 December 2026: Smithsonian National Air and Space Museum, "Rutan Voyager", airandspace.si.edu/collection-objects/rutan-voyager/nasm_A19880548000.

| In the opening | In the source |
|---|---|
| 1986, a runway in California | "lifted off from Edwards Air Force Base, California, at 8:01:44 a.m. … on December 14, 1986" |
| Almost three quarters of its weight... is fuel! | "3,181 kilograms (7,011 pounds) of fuel aboard at takeoff amounted to 72.3 percent of its gross takeoff weight" |
| Around the world without one stop | "the first nonstop, non-refueled flight around the world" |
| Nine days later it lands where it began | "Nine days later it returned"; "they landed a few hours later at Edwards Air Force Base" |
| Both pilots are safe | "both were in remarkably good condition at the end of the flight" |
| Only 48 kilograms are left | "At the end of the flight only 48 kilograms (106 pounds) of fuel remained" |

- Left out: both winglets were damaged at take-off, a storm, and the rear engine stopped for four minutes on the last morning. The opening doesn't say that the flight was easy.
- Nobody is named. Voyager's engines drove propellers, so its numbers are never set beside ESN 011's.
- It asks how much fuel a push costs and doesn't answer: that is the Watch. It doesn't hint that the lowest number isn't always best (step 9).
- Picture of ESN 011: the course's 3D engine, the lesson's own copy of the picture made for t1 (`fun/engine-picture.js`).
- The opening and the Watch are spoken by Hope (ElevenLabs, voice uYXf8XasLslADfZ2MB4u, eleven_v4), one clip a step: `fun/open-voice.js` and `voice.js`, both written by a script from the finished recordings, never by hand and never by `build-voice.mjs`. Replies, hints and "Explain again" are text only. Without the two files the browser's voice reads everything. If a recording is broken or refused, the opening goes on in silence.

## The step that asks before it tells

Step 10 used to say at once where the extra fuel goes. Now the learner says it first. The line is unchanged and answers the tap (`kit/fun/find.js`). Before the tap the picture shows two engines and no wind. With a recording the prompt gets a clip of silence, so the lesson keeps one voice (`fun/quiet.js`).

The Watch's introduction on the unit page used to say that the engine that burns least isn't always the best. That is step 9's answer, so it now says what the learner will do.

Replies of steps 2, 5 and 9 ended below a phone's screen. They are shorter; steps 5 and 9 say the rest in "Explain again".

## The missions (`fun/missions.js`)

An airliner is made ready, with ESN 011 under its wing. Watch: the fuselage. `c4.tsfc`: fuel meter. `c4.specific`: fan. `c4.trip`: wing tank. `c4.link`: burner. `c4.derive`: flight computer. Do: tail. With all seven it flies. Three right answers of three types finish a skill's mission. Mastery is unchanged and is said apart. In `c4.link` the first problem is the easier one that gives the overall efficiency.

## To play with: "Try the trade" (`fun/trade3d.js`, on `kit/fun/view3d.js`)

One thrust all the time, ESN 011's at cruise. The learner sets the engine, from big and gentle to small and fierce, and the hours of flight. The fan and a tank with the fuel stand side by side, to one scale. Three things to find: a fan under 1.5 m, 8 hours on 40 tonnes or less, and how far the small fan flies on 40 tonnes. No setting does the first two at once.

- **Where:** step 10 once its question is answered, and step 11, which has no question. Never at a question.
- **No later answer shows.** The panel tells no efficiency (step 12 asks) and no TSFC. The engine moves in steps of 50 m/s, too coarse for the Do.
- **Assumed, and said on the panel:** one jet from each engine, cruise only, 800 kg of fuel in a cubic metre, ESN 011's shape at every size. The limits 1.5 m and 40 t are made up for the game.
- Buttons and keys do everything. With reduced motion nothing moves by itself. Without WebGL there is no button and the drawings stay.

## The time: about 60 minutes (it said 35)

Counted as for f1, f2 and c1: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 2 questions from c1 and f1 | 3 |
| Watch | 4 min to listen, 9 questions | 14 |
| Practise | 5 skills × 3 right answers = 15 problems, about 2 min each | 30 |
| Do | a prediction, 4 sums by hand at about 2 min each, the model, one reason | 12 |

Together 59, said as 60. The Do said 8 before; nobody had counted its sums. It is an estimate: nobody has been timed on c4. **Not counted:** the opening (about 30 seconds), the 3D part, exam depth, and practising until it sticks.
