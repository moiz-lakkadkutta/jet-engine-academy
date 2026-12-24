# c4 · brief: "The number airlines buy"

Unit id `c4` · module `03-cycle-and-performance` · exit level **L1**. Topic bank row c4 (narrated-lessons §9): specific thrust and TSFC, the trade-off.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 is offered to an airline. The airline asks one question: how much fuel for each unit of thrust?
- **Callbacks:** c1 (net thrust), c3 (the three efficiencies). Forward: c6 (choose the whole cycle against a TSFC target).

## Hook

Two engines of ESN 011's kind on an 8-hour flight burn about 35 tonnes of fuel at cruise. Cut one number by 1 % and each flight saves about 350 kg. Which number? The calculation answers it: fuel flow ÷ thrust, 0.6153 kg/s ÷ 40.05 kN = 15.36 g/(kN·s), the thrust specific fuel consumption (TSFC).

## Watch (≤ 4 min to listen, about 10 with the questions)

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
- TSFC = V0 ÷ (overall efficiency × heating value): 237.35 ÷ (0.3585 × 43.1) = 15.36 g/(kN·s). Work the units through once for the learner.
- Trade curve and Do: one fully expanded jet, thermal efficiency held at 44.0 %; propulsive = 2/(2 + Fs/V0). That simple model gives 15.2, not 15.36, at ESN 011's specific thrust, because the real engine has two jets. Say so; do not hide the gap.
- Choose the fuel limit so the exact answer is not a whole number and sits clearly below 101 (for example 34 t gives a specific thrust in the mid 80s). Recompute it.
- c3 is being built at the same time and owns the efficiencies: use its words ("thermal", "propulsive", "overall"), and re-teach in one line what you need. Don't edit it.
