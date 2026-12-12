# Jet Engine Academy · story bible: "One Engine"

The single narrative spine for the knowledge tree, all 13 modules and the seven simulators. Every page keeps its own hook and teaching design. This document says how they join into one journey, so a learner who finishes one chapter always knows why the next one is next.

Owner: the "Weave all modules into one story" thread. The data and copy in this file are mirrored, word for word, in `kit/story/story.js` (the component pages use to show chapter openers and closers). Change both together; `node kit/story/test.js` checks they agree with `knowledge-tree/tree.json`.

---

## 1. The through-line in one sentence

> **You join the team that builds one jet engine, serial number ESN 011. You follow one breath of air through it, then work every job on it, from the first sum to its last overhaul, and finish by designing an engine of your own.**

Three things make it one story rather than thirteen:

1. **One engine.** Every module's 3D stage is, in story terms, ESN 011 or one part of it: the turbofan on the night test stand. When a module shows a different machine (a turbojet in One Fire, a combat engine in the Transients Lab), the copy says so and why, and comes back to ESN 011.
2. **One learner with a growing job title.** Each chapter gives you a role on the team (apprentice, flow physicist, flame keeper, the FADEC itself …). The roles climb, and the last one is *chief engineer of your own engine*.
3. **One document that travels with the engine: the traveller.** Real engines move through the factory with a build card, the traveller, that every station signs. ESN 011 has one. Each chapter you finish signs one line of it. The hub shows the traveller as your progress; each chapter's closer shows the line you just signed.

## 2. The cast

There are no invented human characters. That is deliberate: it keeps the voice of the one teacher (style guide §1) and keeps continuity cheap.

| Who | What they are | How they appear |
|---|---|---|
| **ESN 011** | The course's reference engine: a two-spool, high-bypass airliner turbofan. Its numbers are the canonical reference table kept by the "Check continuity across all content" thread; story copy never invents new figures for it. Known facts already on pages: cruise Mach 0.80 (One Fire, tree), take-off EGT 995 °C at station 45 (tree model, JetRef `esn011.takeoff.T45`). Its EGT red line and margin are set in Testing, when module 11 moves onto JetRef. | The engine on the night test stand. It *asks* questions (Foundations' device, adopted course-wide as the opener of every chapter: "ESN 011 asks: …"). |
| **The breath** | One parcel of air, about a lungful, followed through the engine in the prologue. | Comes back as the unit of Act III ("follow the breath fan to nozzle") and in Thermofluids' duct. |
| **You** | The learner. Second person throughout. | A role per chapter (§4). |
| **The teacher** | The voice of every page. Warm, curious, direct. | Never named. "We" when working together. |
| **The traveller** | ESN 011's build card: 13 lines, one per chapter, plus a final line for your own engine. | Hub progress; chapter closer ("You signed line 6: Combustor lit."). |

## 3. The shape: a prologue, seven acts and a finale

The order follows the story first and the prerequisite graph second. Checked against `tree.json`: only four Graduate/PhD prerequisites point forward. They are shown as forward links ("you will meet this properly in …"), never as locks:

| Concept | Needs | Treated as |
|---|---|---|
| c7 Off-design & component matching | m4 Compressor maps (Turbomachinery) | Cycle teaches the map shape it needs; forward link to Turbomachinery |
| m12 Forced response & flutter | s5 Blade vibration (Structures) | forward link to Structures |
| b10 Combustion dynamics | i8 Acoustics (Inlets & nozzles) | forward link to Inlets, nozzles & acoustics |
| h6 Secondary air system | s7 Seals & bearings (Structures) | forward link to Structures |

| # | Act | Chapter (folder) | Page's own hook | Your role | Traveller line | Proving ground after it |
|---|---|---|---|---|---|---|
| 0 | Prologue | Knowledge tree (`knowledge-tree`) | One Breath | Visitor | (opens the traveller) | |
| 1 | I · Meet the engine | Foundations (`modules/00-foundations`) | The Engine Asks | Apprentice | 1 · Toolkit issued | |
| 2 | I · Meet the engine | Architectures & history (`modules/01-architectures-and-history`) | One Fire | Architect | 2 · Layout chosen | |
| 3 | II · Learn its language | Thermofluids (`modules/02-thermofluids`) | One Duct | Flow physicist | 3 · Gas laws signed | |
| 4 | II · Learn its language | Cycle & performance (`modules/03-cycle-and-performance`) | Where the fuel goes | Performance engineer | 4 · Cycle frozen | **Engine Lab** (`simulator/lab`) |
| 5 | III · Follow the breath | Turbomachinery (`modules/05-turbomachinery`) | The living stage | Blade aerodynamicist | 5 · Blades shaped | |
| 6 | III · Follow the breath | Combustion (`modules/06-combustion-fuels-emissions`) | Fire in a hurricane | Flame keeper | 6 · Combustor lit | |
| 7 | III · Follow the breath | Inlets, nozzles & acoustics (`modules/04-inlets-nozzles-acoustics`) | Same push, quieter throw | Integration engineer | 7 · Doorways fitted | **Shape Lab** (`simulator/shape-lab`) |
| 8 | IV · Survive the fire | Materials (`modules/08-materials-and-manufacturing`) | Zoom in until you can see why | Metallurgist | 8 · Metal chosen | |
| 9 | IV · Survive the fire | Heat transfer (`modules/07-heat-transfer-and-cooling`) | One hot wall | Thermal engineer | 9 · Cooling proven | |
| 10 | IV · Survive the fire | Structures (`modules/09-structures-and-rotordynamics`) | One lever, one rig | Stress engineer | 10 · Rotor cleared to spin | **Life Lab** (`simulator/life`) |
| 11 | V · Give it a brain | Controls (`modules/10-controls-sensors-systems`) | Be the FADEC | The FADEC | 11 · Software flown | **Transients Lab** (`simulator/transients`) |
| 12 | VI · Live a life | Testing, certification & MRO (`modules/11-testing-certification-mro`) | ESN 011's life | Test and fleet engineer | 12 · Certified, flown, overhauled | **Engine Workbench** (`simulator/workbench`) |
| 13 | VII · What comes next | Future propulsion (`modules/12-future-propulsion`) | Make the fan bigger | Futurist | 13 · Successor sketched | **Experimental Lab** (`simulator/experimental`) |
| ★ | Finale · Your engine | Engine Workshop (`simulator/sandbox`) | Build your own | Chief engineer | ★ · Your engine, ESN 001 | |

Why this order, in story terms:

- **Act I, Meet the engine.** Before anything else you need tools (Foundations) and a reason this engine has this shape (One Fire ends on the turbofan we will build).
- **Act II, Learn its language.** Gas laws in one duct, then the whole engine as one cycle. The act ends by *freezing the cycle*: the design numbers ESN 011 is built to. The Engine Lab is where you first run that cycle as a whole engine.
- **Act III, Follow the breath.** The prologue's breath again, now as an engineer: squeezed by blades, burned in the combustor, expanded through the turbine, thrown out of the nozzle and heard on the ground. Inlets move here, after combustion, because the breath enters and leaves through the "doorways" and noise is what the airport hears last. The Shape Lab lets you reshape every part you just met.
- **Act IV, Survive the fire.** The breath leaves the combustor hotter than the turbine metal can stand. Materials first (what it is made of), then cooling (how it survives the heat), then structures (how it survives the spin). The Life Lab flies 25 years of that blade in 16 seconds.
- **Act V, Give it a brain.** The engine is built; now it must be flown safely by a computer. You *are* that computer for one flight. The Transients Lab lets you rewrite it and break things.
- **Act VI, Live a life.** ESN 011 is real now: first run in the test cell, certified, 20,000 flights, borescope, shop visit. The Workbench is the engine maker's own test deck.
- **Act VII, What comes next.** ESN 011 will be replaced. What by? The Experimental Lab flies fourteen candidates.
- **Finale.** You stop working on someone else's engine. The Workshop's empty bench is yours; the engine you build is ESN 001 of a new family, and it signs the traveller's last line.

## 4. The bridge pattern

Every chapter page gets two story moments. They are short and they never replace a page's own hook. The page's hook still owns the first 30 seconds (quality gate rule 1).

**Opener** (shown once, before or just under the page's own hook, dismissible, and always reachable from the page's menu):

- Kicker: `Chapter 6 of 13 · Act III · Follow the breath`
- **Last time:** one sentence recalling the previous chapter *by what you did*, not by its title.
- **ESN 011 asks:** the question this chapter answers (one line, in the engine's voice).
- **Your job here:** the role.
- A 13-segment traveller strip: signed lines filled.

**Closer** (at the end of the page's last lesson or capstone, and in the page's "finished" state):

- **You signed line N:** the traveller line.
- **What you now hold:** one sentence on the capability the learner leaves with.
- **Next:** the handoff, one or two sentences that turn this chapter's last idea into the next chapter's first question, and a primary button to the next chapter.
- At the end of an act: a **Proving ground** card for that act's simulator, offered *before* the next chapter ("Before Act IV, take everything you shaped into the Shape Lab"), with "Skip to next chapter" as the secondary action.

Each simulator gets the same pair in its own form: a one-line "You arrive from …" banner and a "Back on the path: next chapter …" link.

Rules for bridge copy:

- Recall by action ("Last time you held the FADEC's lever for one flight"), not by title.
- One idea per line; each line under about 30 words.
- No numbers that are not already in the continuity reference table.
- Forward links (§3) use "you will meet this properly in Chapter N" and link there.

## 5. The copy

Final copy. It ships as written; tighten only with this file and `kit/story/story.js` changed together.

### Prologue · Knowledge tree · One Breath
- **Closer → Ch 1:** "You just followed one breath of air through ESN 011. Every number you saw on the way has a tool behind it. Let's pick those tools up, one question at a time."

### Ch 1 · Foundations · The Engine Asks · Apprentice
- **Last time:** "You followed one breath through ESN 011 on the night test stand."
- **ESN 011 asks:** "Thirteen questions about me. Can you pick up the tool for each?"
- **You signed:** "1 · Toolkit issued."
- **What you now hold:** "The maths, physics and code every later chapter leans on, each learned because the engine asked for it."
- **Next → Ch 2:** "You can now measure the engine. But why is it shaped like this at all? Ninety years of engineers asked the same thing. Next, one fire becomes nine engines."

### Ch 2 · Architectures & history · One Fire · Architect
- **Last time:** "You picked up thirteen tools, each because ESN 011 asked a question."
- **ESN 011 asks:** "Why am I a turbofan, and not a turbojet, a turboprop or a ramjet?"
- **You signed:** "2 · Layout chosen: two-spool high-bypass turbofan."
- **What you now hold:** "Every jet engine family, why each one wins its mission, and the story of how we got here."
- **Next → Ch 3:** "You know which shape wins. To know why, you need the language the air speaks. Next, we take one glass duct and squeeze it, push it and heat it."

### Ch 3 · Thermofluids · One Duct · Flow physicist
- **Last time:** "You turned one fire into nine engines and chose the turbofan for ESN 011."
- **ESN 011 asks:** "Every part of me is a duct. What does air do when you squeeze it, push it and heat it?"
- **You signed:** "3 · Gas laws signed."
- **What you now hold:** "Energy, entropy, shocks and choking: the grammar every engine part is written in."
- **Next → Ch 4:** "One duct is a sentence. Join the ducts and you get the whole engine as one cycle. Next, follow where every kilogram of fuel goes."

### Ch 4 · Cycle & performance · Where the fuel goes · Performance engineer
- **Last time:** "You squeezed, pushed and heated one duct until the air had no secrets."
- **ESN 011 asks:** "What pressure ratio, bypass ratio and turbine temperature should I be built to?"
- **You signed:** "4 · Cycle frozen."
- **What you now hold:** "ESN 011's design point, and the skill to predict thrust and fuel burn for any engine, anywhere in the sky."
- **Proving ground:** "Before Act III, fly the cycle you just froze in the Engine Lab: change any design number and watch thrust, fuel and every limit answer."
- **Next → Ch 5:** "The cycle says the compressor must squeeze the air, and by how much. It does not say how. Next, the blades that do it."

### Ch 5 · Turbomachinery · The living stage · Blade aerodynamicist
- **Last time:** "You froze ESN 011's cycle: the numbers every part must now deliver."
- **ESN 011 asks:** "How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?"
- **You signed:** "5 · Blades shaped."
- **What you now hold:** "Velocity triangles, compressor maps and the stall line: you can shape a stage and know where it will fail."
- **Next → Ch 6:** "Your compressor hands the breath on squeezed and hot. Between the compressor and the turbine there is a fire in a hurricane. Next, keep it lit."

### Ch 6 · Combustion · Fire in a hurricane · Flame keeper
- **Last time:** "You shaped the blades that squeeze the breath and pull its work back out."
- **ESN 011 asks:** "Can you keep a flame alive, clean and quiet in a wind that should blow it out?"
- **You signed:** "6 · Combustor lit."
- **What you now hold:** "How a flame holds in fast air, what it emits and why it can hum."
- **Next → Ch 7:** "The breath now leaves the turbine and must go somewhere, fast and, ideally, quietly. Next, the engine's doorways: the inlet it breathes through and the nozzle it throws through."

### Ch 7 · Inlets, nozzles & acoustics · Same push, quieter throw · Integration engineer
- **Last time:** "You kept a flame lit inside a hurricane and kept it clean."
- **ESN 011 asks:** "How do I swallow air cleanly at any speed, throw it out efficiently, and not deafen the airport?"
- **You signed:** "7 · Doorways fitted."
- **What you now hold:** "The whole path of the breath, from inlet lip to nozzle exit, and the noise it leaves behind."
- **Proving ground:** "Before Act IV, take everything you shaped into the Shape Lab: tilt a fan blade, open the nozzle, move the fire, and watch the whole engine answer."
- **Next → Ch 8:** "You followed the breath from lip to nozzle. One problem was waiting all along: the gas leaving the combustor is hotter than the turbine's metal can stand. Next, what that metal is."

### Ch 8 · Materials & manufacturing · Zoom in until you can see why · Metallurgist
- **Last time:** "You followed the breath out of the nozzle and heard it on the ground."
- **ESN 011 asks:** "My turbine blades sit in gas hotter than their own melting point. What are they made of?"
- **You signed:** "8 · Metal chosen."
- **What you now hold:** "Why single crystals, ceramic coats and γ′ cubes keep a blade alive, and how such parts are made."
- **Next → Ch 9:** "The best metal still melts in that gas on its own. It survives because air is always cooling it. Next, how heat moves, and how we fight it."

### Ch 9 · Heat transfer & cooling · One hot wall · Thermal engineer
- **Last time:** "You zoomed down to the atoms that let a blade survive its fire."
- **ESN 011 asks:** "How do you keep my blades hundreds of degrees cooler than the gas around them?"
- **You signed:** "9 · Cooling proven."
- **What you now hold:** "Conduction to film cooling to the secondary air system: one hot wall, then the whole engine's thermal plan."
- **Next → Ch 10:** "Cool is not enough. Those blades also pull like a locomotive at full speed, for tens of thousands of hours. Next, hold it all together."

### Ch 10 · Structures & rotordynamics · One lever, one rig · Stress engineer
- **Last time:** "You kept ESN 011's blades cool inside gas that would melt them."
- **ESN 011 asks:** "Spinning this fast, for this long, why don't I fly apart, shake apart or crack?"
- **You signed:** "10 · Rotor cleared to spin."
- **What you now hold:** "Stress, vibration, fatigue and creep: you can say how long a spinning part will live."
- **Proving ground:** "Before Act V, put it all together in the Life Lab: design one turbine blade, then fly 25 years of flights in 16 seconds."
- **Next → Ch 11:** "ESN 011 is designed, made and cleared to spin. Nobody can fly it by hand. Next, you become the computer that does."

### Ch 11 · Controls, sensors & systems · Be the FADEC · The FADEC
- **Last time:** "You cleared ESN 011's rotor to spin for tens of thousands of hours."
- **ESN 011 asks:** "Who keeps me inside every limit, every second of a flight?"
- **You signed:** "11 · Software flown."
- **What you now hold:** "Sensors, control laws and fuel systems: one flight, gate to gate, flown safely."
- **Proving ground:** "Before Act VI, open the Transients Lab: rewrite the FADEC, then throw starts, slams, surges and bird strikes at it."
- **Next → Ch 12:** "You have flown one flight. ESN 011 has twenty thousand ahead of it. Next, its whole life: test cell, certification, years on the wing, the shop."

### Ch 12 · Testing, certification & MRO · ESN 011's life · Test and fleet engineer
- **Last time:** "You were ESN 011's computer for one flight, gate to gate."
- **ESN 011 asks:** "Prove I'm safe, then keep me healthy for twenty thousand flights."
- **You signed:** "12 · Certified, flown, overhauled."
- **What you now hold:** "How an engine is proven, flown, watched and repaired, and what every hour of its life costs."
- **Proving ground:** "Before Act VII, sit at the Engine Workbench: the engine maker's own performance and test deck. Test ESN 011 inside out."
- **Next → Ch 13:** "ESN 011 will retire one day. Its successor has to burn far less carbon. Next, what comes after."

### Ch 13 · Future propulsion · Make the fan bigger · Futurist
- **Last time:** "You saw ESN 011 through its whole life, from the test cell to the shop."
- **ESN 011 asks:** "What replaces me?"
- **You signed:** "13 · Successor sketched."
- **What you now hold:** "Bigger fans, open rotors, hybrid-electric, hydrogen and detonation: how to judge which idea can really fly."
- **Proving ground:** "Before the finale, fly fourteen candidate engines in the Experimental Lab and see which survive the physics."
- **Next → Finale:** "You have worked every job on ESN 011. The bench is empty now, and it's yours. Build your own engine."

### Simulators (banners)

| Simulator | "You arrive from" | "Back on the path" |
|---|---|---|
| Engine Lab | "You just froze ESN 011's cycle. Here it runs as a whole engine." | "Next: Chapter 5, the blades that squeeze the breath." |
| Shape Lab | "You just followed the breath from fan to nozzle. Now reshape any part of it." | "Next: Chapter 8, what the hottest parts are made of." |
| Life Lab | "You just chose the metal, the cooling and the structure. Now see how long it all lives." | "Next: Chapter 11, become the engine's computer." |
| Transients Lab | "You just flew one flight as the FADEC. Now rewrite it and break things." | "Next: Chapter 12, ESN 011's whole life." |
| Engine Workbench | "You just followed ESN 011 through its life. Now test it the way its maker does." | "Next: Chapter 13, what comes after ESN 011." |
| Experimental Lab | "You just met the candidates for ESN 011's successor. Now fly them." | "Next: the finale, build your own engine." |
| Engine Workshop | "You have worked every job on ESN 011. This bench is yours." | "Your engine is ESN 001. Sign the last line of the traveller." |

## 6. How pages use it

The kit component `kit/story/story.js` (global `JetStory`) holds the order, roles, traveller lines and all copy above, and renders the opener and closer in the One Breath tokens. A page adds:

```html
<link rel="stylesheet" href="../../kit/story/story.css" data-inline>
<script src="../../kit/story/story.js" data-inline></script>
```

then:

```js
JetStory.opener(el, 'B')   // chapter key from tree.json: F A T C M B I X H S K O N, or 'tree', or a simulator key
JetStory.closer(el, 'B')
```

`JetStory.chapter(key)` returns the data if a page wants to render the copy in its own shell instead (the kit does not impose a lesson shell). Links are computed relative to the page's folder, so they work from `file://`, from the repository root and from the hub.

A chapter's traveller line counts as signed when every concept of that module is in `jet-tree-learned`. Simulators sign nothing; the finale line is signed by the Workshop when the learner saves their first engine (`jet-story-own-engine` key).

Progress also travels in links: every course link carries the learner's learned concepts and engine (`#jp=…&deck=…`), and the page that opens merges them into `jet-tree-learned` as a union, so progress never shrinks.
