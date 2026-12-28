# c2 · brief: "Squeeze first, then burn"

Unit id `c2` · module `03-cycle-and-performance` · exit level **L2** (knowledge-tree `c2`, prerequisites t2, t3). Topic bank row c2 (narrated-lessons §9): the ideal Brayton cycle; efficiency depends only on pressure ratio.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. ESN 011 asks: "What pressure ratio, bypass ratio and turbine temperature should I be built to?" c2 answers for the pressure ratio.
- **Callbacks:** c1 found what thrust is made of. t1 priced the compressor's work. c2 asks how much of the fire can become work at all. Forward: c3 (the jet's share), c5 (real losses).

## Hook

At take-off ESN 011 burns 2.576 kg of fuel every second: a 111 MW fire. Light the same fire in the open air and you get hot air and no work. How much of the 111 MW could even a perfect engine turn into work? The calculation answers it: 1 − 1/40^0.2857 = 65 %, about 72 MW, set by the pressure ratio alone and not by how hot the fire is.

## Watch (about 3 min to listen, about 14 with the questions)

| Ch | Steps | What happens |
|---|---|---|
| 0 · 111 MW | hook, guess | The fire in the open and in the engine; guess the best share (never marked) |
| 1 · The loop | 2 | Squeeze, burn, expand, exhaust on a T–s diagram; the learner computes T3 (number ask) |
| 2 · The books | 4 | Heat in, heat thrown away; the learner derives the efficiency (formula ask); the fire's temperature cancels; ESN 011's 65 % (number ask) |
| 3 · Hotter, or harder? | 3 | The usual misconception, "a hotter fire is more efficient" (choice ask); why not squeeze for ever: the learner says first what happens to the work (choice ask), then the line tells: it peaks; close |

Every number from calc.js (JetRef take-off + declared assumptions: ideal parts, cold-air cp and γ all the way round). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

## Skills (5)

| Id | Kind | Skill | Machines (rule 7) |
|---|---|---|---|
| `c2.squeeze` | number | Temperature from pressure ratio | jet compressor, turbocharger, shop compressor, turbine, helium circulator |
| `c2.books` | number | Heat, work and efficiency of a loop | jet core, power-station gas turbine, microturbine, helium turbine |
| `c2.eff` | number | Efficiency from pressure ratio | first jets, power station, microturbine, helium turbine, modern core |
| `c2.peak` | number | Pressure ratio for the most work | jet core, helicopter engine, power station, helium turbine |
| `c2.derive` | formula | Rearrange and derive | loop temperatures, work, efficiency, peak |

## Do: design task "Design the gentlest squeeze"

The lowest whole-number pressure ratio at which ESN 011's ideal core still turns at least 60 % of its heat into work. Predict it by hand (invert η = 1 − 1/r^0.2857), check the compressor exit temperature it gives by hand, then test on a live T–s loop with the efficiency, the work per kilogram and T3. The why: each extra squeeze buys less, makes the air at the flame hotter, and past the peak costs work per kilogram.

**Deck:** none (the Engine Lab runs the real cycle with losses; this task needs the ideal loop).

## Exit level

L2: find the ideal efficiency and the loop's temperatures by hand, with units and a sense check, then use them against one target.

## Review

`f1.units`, `t1.work`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Saravanamuttoo ch. 2 and Cengel's gas power cycles.
- **P8** whole-engine performance engineer: is the ideal cycle flagged honestly against ESN 011's real numbers?

## Pictures

- `hook.js`: the same fire twice, in the open and inside ESN 011's core; the 111 MW bar.
- `loop.js`: the T–s loop to scale, coloured by JetTemp, built with the voice; the same frame from step to step so it morphs.
- `books.js`: heat in, heat out and work as bars to scale; the efficiency and work curves against pressure ratio.
- `do.js`: the live loop with the 60 % target.

**New pics primitives:** none

## The opening, fact by fact (28 December 2026)

The power station of Neuchatel, Switzerland. Source: the ASME brochure for International Historic Mechanical Engineering Landmark no. 135, "The World's First Industrial Gas Turbine Set at Neuchatel", https://asme.org/wwwasmeorg/media/ResourceFiles/AboutASME/Who%20We%20Are/Engineering%20History/Landmarks/135-Neuchatel-Gas-Turbine.pdf. Pages are the pages of the PDF.

| The opening says or shows | The brochure | Page |
|---|---|---|
| Switzerland, 1939; a town gets a new kind of machine to make electricity | ordered by the Municipal Power Station of Neuchatel; "goes into operation" 1939 | 4, 5 |
| It squeezes air... burns fuel in it... and the hot gas pushes a turbine round | layout drawing: compressor, one combustor above, gas turbine, generator on one shaft | 3 |
| Most of that push goes straight back into the squeeze! | the turbine gives 15,400 kW; the compressor takes 11,400 of them (74 %); 4,000 kW are left | 4 |
| Only about a sixth of the heat becomes electricity | efficiency 17.4 %; the drawing's band is 17.4 % of the stream | 4 |
| It stays in service for 63 years; in service until 2002 | a standby unit; 63 years in service, shut down on 18 August 2002 | 2, 4 |
| a lit door in the rock beside the town | the plant stands in a bomb-proof cavern | 4 |

- **Not said, because it is not so or not known:** never "the first gas turbine" (earlier ones existed; this was the first for commercial electric power), never "it lights the town every night" (it was a standby set), and "fuel", not which fuel. No person is named.
- **Drawn, not true to life:** the town, the lake and the mountains are a simple picture of the place, not a view of it. The machine shows the arrangement, not the shapes or the size.
- **The missions** build the same arrangement. The control desk and the power line are there for the story.
- **The voice.** The opening and the Watch are spoken by Hope (ElevenLabs, voice uYXf8XasLslADfZ2MB4u, eleven_v4), one clip a step: `fun/open-voice.js` and `voice.js`, both written by a script from the finished recordings, never by hand and never by `build-voice.mjs`. Replies, hints and "Explain again" are text only. Without the two files the browser's voice reads everything. If a recording is broken or refused, the opening goes on in silence.

## Step 11 asks first

Before the tap the page shows and says only the short prompt. The work curve, its peak and the picture's description wait too (`fun/quiet.js`, `.told` in `pics/curves.js`). With a recording, the prompt has a clip of silence, so there is one voice. If the recording of a Watch line will not play, the browser's voice reads that line, and a note says so with a button to try again (kit/lesson/unit.js).

## Split the heat, in 3D (fun/split3d.js)

A gas turbine and, under it, the heat of one kilogram as a stream that splits into work and heat thrown away. Two levers: squeeze and flame.

| Shown | From |
|---|---|
| widths of the stream | `C2.loop(r, T4)`: heat in, work, heat out, to one scale |
| share | a bar and a word, never a number |
| work from the kilogram | a bar; full length is the most work at 2,100 K |
| colour of the air | temperatures of the same loop on the course's temperature scale |

- **Where:** step 11 after its question is answered, and step 12. Not at other steps, not in Practise or the Do.
- **It gives no answer away.** The squeeze lever's stops leave out the Do's answer, and the share has no number.
- **"The most work"** means within a thousandth of the peak, because the top is flat. A test makes sure a stop reaches it at every flame temperature.
- **Not true to life:** the machine is not to scale (the panel says so), one kilogram is drawn as many dots, and the shaft's speed only shows more or less work.
