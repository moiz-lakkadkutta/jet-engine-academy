# t1 · brief: "Where did the heat come from?"

Unit t1, First law & thermodynamic properties (narrated-lessons §9, Act II · Thermofluids row t1), re-cut to the v2 unit template (plan finish-2026-12-20, "Unit template").

## Story

- **Chapter:** Ch 3 · Thermofluids · *One Duct* · role **Flow physicist** (`design/story.md` §3, §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "Every part of me is a duct. What does air do when you squeeze it, push it and heat it?" t1 is the first word of that language: **squeeze it**. It is the first unit of the act, so it opens the duct the rest of Act II works in (t3 gas properties, t5 control volumes, t8 total temperature).
- **Callbacks:** the prologue's *breath* (one parcel of air) is the kilogram the energy books are kept for. Forward link: Ch 4 (cycle) uses exactly this bookkeeping for every component; Ch 5 m1 uses Δh₀ = UΔVθ, the same Δh this unit defines.

## Hook (Kurzgesagt / 3Blue1Brown style)

1. A bicycle pump, drawn simply. Ten fast strokes. The bottom of the barrel glows warm on a thermal-camera tint (JetTemp colours). "You never lit anything. Where did the heat come from?"
2. Cut to ESN 011 on the night test stand at take-off power. A probe behind the last compressor blade, station 3, reads **626 °C** (JetRef `esn011.takeoff.T3`, 899.6 K). The fire is still ahead of this air, in the combustor. Same question, at engine scale.
3. The calculation answers it: the shaft's work went into the air. Every kilojoule of work per kilogram warms air by about one degree (cp ≈ 1 kJ/(kg·K)). ESN 011's core compression puts in **614 kJ/kg**, and with 106 kg/s through the core that is **65 MW**, about 650 family-car engines, spent only on squeezing.

## Watch (≤ 4 min to listen, about 10 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 626 °C | hook, guess | Pump, then ESN 011's T3. Guess (never marked): friction / the squeezing work / heat leaking forward from the fire |
| 1 · The books | 4 | Misconception named and refuted: it is not friction (the hot end of the pump is where the air is squeezed, not where the piston rubs) and not "high pressure is hot" (a full dive tank cools back to room temperature). Energy bookkeeping for one kilogram passing through a box: work in, energy carried in, energy carried out. Flow work: the air behind pushes each kilogram in, so a flowing gas's bookkeeping unit is enthalpy h = u + pv, and Δh = cp ΔT |
| 2 · Your turn | 2 | Learner **derives** w = cp(T_out − T_in) (formula ask), then computes ESN 011's work per kg (number ask, 614 kJ/kg, trap: adding 273 to a difference) |
| 3 · The engine scale | 3 | Power = ṁ × w = 65 MW (number ask); sense check against the cars; kinetic-energy term small (why totals); honest flag: real air's cp rises with temperature, so the cold-air estimate is about 5 % low (t3 fixes it) |
| end | 1 | Card: Practise, then the Do |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (5)

| Id | Skill | Kind | Machines (rule 7) |
|---|---|---|---|
| `t1.work` | Work per kilogram from a temperature rise, w = cp ΔT | number | bike pump, turbocharger, HP compressor, gas-pipeline compressor, dive-tank compressor, fan |
| `t1.dT` | **Temperature rise (and exit temperature) from the work** (the exit skill) | number | as above, given work per kg or power and mass flow |
| `t1.power` | Shaft power from ṁ cp ΔT, or mass flow from power | number | compressors, a hair dryer heater, an engine-test cell |
| `t1.sfee` | The steady-flow energy equation: keep the right terms (heat, work, kinetic energy) | number | a duct heater, a nozzle (exit speed from ΔT), a cooled compressor |
| `t1.derive` | Rearrange the energy equation | formula | T_out from w; ṁ from P; nozzle V₂ from ΔT |

Review part (`#review`, "Check what you already know"): `f1.units` (unit chains), the only built skill this unit leans on.

## Do: design task (in-page)

**"How much more squeeze?"** A future ESN 011 version needs more pressure, so its compressor must put more work into each kilogram. The last compressor disc's alloy allows air up to 700 °C (973.15 K, declared assumption). The engine must pass on a standard day (288.15 K) **and** on a 30 °C hot day (303.15 K, ISA + 15, declared). Predict, then test on a live model: a slider for the work per kg (1 kJ/kg steps), two thermometers (JetTemp scale) showing T3 on both days, the shaft power. **Goal: the most work per kg that keeps both days under the limit** (673 kJ/kg; the hot day binds). The why: T3 is one of the limits on overall pressure ratio; hot days bind; designers answer with better disc alloys or cooled cooling air. Exit level **L2**: temperature rise from work, by hand, with units and a sense check, then used against a constraint.

Not a simulator deck: the Engine Lab does not expose compressor work per kilogram as a control, and the learner's task is the hand calculation. The Do stays in the unit page.

## Exit level

L2 (narrated-lessons §2 rule 12): calculate the quantity by hand (ΔT from work, w from ΔT, power), with units and a sense check, and use it against one constraint.

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P8 senior whole-engine performance engineer**: T3, core flow, 65 MW, cold-air cp honesty, how this sits in the cycle.
- **P13 curious aviation enthusiast (phone)**: the hook is the unit's main promise (a pump and a glowing compressor); does the first minute grip, do the pictures explain without the maths.

## Pictures (pics/, local to the unit)

- `hook.js`: the pump (piston, air dots crowding, warm bottom) and ESN 011's core cut-away with a JetTemp-coloured flow from T2 to T3 and a probe reading.
- `books.js`: the control-volume box: work arrow in, enthalpy in, enthalpy out, the flow-work "push" piston; the dive tank that cools back.
- `scale.js`: ṁ × w, the 65 MW, the car row; the small kinetic-energy bar.
- `do.js`: the two-thermometer design model.

**New pics primitives (kit change request, not blocking):** a JetTemp thermometer and a control-volume box would serve t2–t13 too. Built locally in t1 for now; offered to the conductor for the shared library.

## Numbers (calc.js)

JetRef: `esn011.takeoff.T3` (899.6 K), `esn011.takeoff.W2` (1,060 kg/s), `esn011.takeoff.BPR` (9), `const.cp_cold` (1,004.5 J/(kg·K)), `const.gamma_cold`, `const.R`.
Declared assumptions: ISA sea level 288.15 K (take-off from rest: inlet total = ambient), the car engine 100 kW (as m1), the disc-air limit 973.15 K and the hot day 303.15 K (Do only).
Referee: the core-compression work against the engine model's enthalpy rise (variable cp): cold-air cp is about 4.6 % low; stated and asserted in the lesson. check.mjs's MODEL has no core-compression key yet, so the referee runs in `test/referee.mjs` (kit change request: add `core.dh` and `st.3.T` to check.mjs's MODEL).

## The lesson as a story you build (27 December 2026)

Nothing of the lesson is gone: every Watch step, skill id, problem type and the Do are the same, and every recorded line stays word for word.

- **Missions** (`fun/missions.js`): seven parts of ESN 011's hot core. Watch: core casing. `t1.work`: compressor. `t1.dT`: heat probe. `t1.power`: shaft. `t1.sfee`: turbine. `t1.derive`: nozzle. The Do: last compressor disc. With all seven the engine runs.
- **Shorter Practise:** three right answers of three types finish a mission. The full practice stands behind "Practise more".
- **Step 4 asks before it tells:** a full dive tank after a night on the shelf. Still hot, as warm as the room, or colder? The recorded explanation is the answer to that tap. Until then the prompt is silent (`fun/quiet.js`).
- **The opening's true story:** the fire piston. Source: Henry Balfour, "The Fire-Piston", in *Anthropological Essays presented to E. B. Tylor*, Oxford 1907 (archive.org/details/anthropologicale00thomuoft).

| In the opening | In the source | Page |
|---|---|---|
| a tube, a stick, tinder, one hard push | a "small piece of tinder" on the point of the piston, "a sudden stroke of the right hand", "the tinder is found to be lighted" | 28 |
| people in South-East Asia lit fires like this | "repeatedly availed of by the Malays of the Straits" (John Cameron, 1865) | 28 |
| scientists in Paris heard about it in 1802, and doubted it | told to the Institute of France on 29 December 1802; the French scientists "were inclined to discredit" the facts | 18 |

We do not say who found it first: the source leaves that open. The lesson gives no building instructions.
