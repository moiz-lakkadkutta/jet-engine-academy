# Module A design spec: "One Fire"

**Module:** How jet engines work: architectures & history (tree key `A`, concepts `a1` to `a13`)
**Output of the build:** `modules/01-architectures-and-history/index.html` (one self-contained file), plus the offline exercise files listed in §9.5.
**Sister product:** `knowledge-tree/index.html` ("One Breath"). This module must feel like the next room in the same building. Where this spec says "as the tree", copy the tree's CSS, tokens, helpers and builders from `knowledge-tree/index.html` and `design/spec.md` (tree spec, cited below as *T§n*) rather than re-inventing them.

How to read this document: §1 is the idea. §2 to §4 are the product (states, layout, look). §5 and §6 are the 3D engine and the physics behind the controls; every table and code block in them was run and checked while writing this spec, so copy them exactly. §7 and §8 are the final teaching copy and data: nothing in them is placeholder. §9 is the capstone and offline work. §10 is how to prove it works. §11 is the honest self-critique and what it changed. §12 lists every number that should keep the word "about". §13, the last thing in the file, is the final critique table.

Writing rules for all copy: British spelling, plain words, short sentences, "you" and "we". No emoji. Numbers use a thin comma for thousands (1,600) and a real minus sign in the UI.

---

## 1. The one big idea

### 1.1 One sentence

> **"Every jet engine is the same fire. The only question is how you spend it."**

A gas turbine core is a machine for making a stream of hot, high-pressure gas. That is all it does. Everything that makes a turbojet different from a turbofan, a turboprop, a helicopter engine, a ship's engine or a power station is a choice about what to do with that gas: throw it straight out of the back, or use it to turn something bigger that throws more air more gently. And if you fly fast enough, the air squeezes itself and you can delete the spinning parts altogether.

So the module is one object and two controls.

- **The object** is a single living, sectioned engine on the night test stand, the same one the learner rode through in One Breath. Its glowing core never changes. The rest of it is clay.
- **The Dial** (the rail along the bottom) is the family line of engines, ordered by how fast they throw air: turboshaft, turboprop, open fan, geared fan, turbofan, low-bypass, turbojet, then a gap, then ramjet and scramjet. Drag along it and the engine continuously re-shapes itself: a bypass duct opens like a sleeve, the fan swells, the nacelle dissolves into an open rotor, the blades thin into a propeller, the propeller shrinks to a bare shaft. Drag the other way and the fan folds back into a first compressor stage, then the compressor and turbine themselves melt away into a ramjet's empty pipe.
- **The Speed lever** (right edge) sets how fast the engine is flying, from parked to Mach 8.

Above the Dial, drawn on the rail itself, is a live curve: **how much push each architecture gets from a kilogram of fuel at the speed you have chosen.** Move the Speed lever and the peak of that curve slides along the family: turboprop at Mach 0.4, big fan at Mach 0.8, low-bypass at Mach 1.4, turbojet at Mach 2, ramjet at Mach 3.5, scramjet at Mach 6. That sliding peak is the PhD-level intuition of the whole module in one picture: **every architecture is the right answer to one flight speed, because thrust comes cheapest when the jet leaves only a little faster than you fly.**

Thirteen lessons hang off this one toy. Each lesson is a pose, a Dial position, a speed, a few sentences from the teacher over the scene, and a challenge the learner completes with the real controls. The full treatment of each concept (maths, graduate view, quiz) is one tap away in a notebook sheet, as the course sheet is in the tree.

### 1.2 Why this beats a scrolling textbook

1. **It replaces a catalogue with a cause.** A textbook chapter on architectures is a list: here is a turbojet, here is a turbofan, here is a turboprop. Lists are forgettable. A continuous morph with live physics shows that they are one machine with one free parameter, and lets the learner discover the reason bypass ratio grew (and why it stops growing) with their own hands. Things discovered are kept.
2. **Prediction before explanation.** Each lesson asks for a guess, then lets the engine answer. The surprises are built in: the slower jet is the efficient one; standing still, every engine's efficiency is exactly zero; a ramjet at the gate makes no thrust at all; at Mach 3 the best compressor is no compressor.
3. **The numbers are honest.** The controls drive a small ideal-cycle model (§6) that lands within about 10 to 15% of published figures for real engines from the Jumo 004 to the GE9X. The learner is not watching an animation of physics; they are running it.
4. **It ends in a decision.** The capstone (§9) hands the learner seven missions and asks them to choose and defend an engine. Being able to do that, and say why, is what "understanding architectures" means.

### 1.3 Art direction

Unchanged from the tree (T§1.2): a sectioned museum engine on a dark stand, enamel-painted cut faces, polished metal, the hot section actually glowing. The stage is always night; reading surfaces follow the system theme. Additions for this module:

- **The core is the constant.** In every Dial position the combustor glow sits at the same place on screen relative to the engine's axis (x = 0.5). The learner's eye learns: that is the fire; everything else is negotiable.
- **Morphing is slow clay, not a cross-fade.** Parts grow out of the parts they evolved from (the fan grows from the front of the compressor; the bypass duct peels away from the core casing). Where a part truly has no ancestor (a gearbox, an afterburner) it fades in over a short Dial range.
- **Air is the second character.** Ribbon count shows how much air each stream carries; ribbon speed and plume length show how fast it leaves; ribbon colour is temperature. When the Dial moves left the scene visibly changes from "a thin, fast, white-hot lance" to "a wide, slow, cool river".

### 1.4 Design principles (tie-breakers)

The tree's six (T§1.3) all apply. Three more:

7. **The engine answers first.** Any question the learner can settle by dragging something is asked on the stage, not in text.
8. **Never two controls for one thing.** The Dial is the only way to change architecture; the lever is the only way to change speed. Lessons may move them for the learner (with animation), but never add a duplicate slider.
9. **A lesson is finished when the learner has done something,** not when they have scrolled past it.

---

## 2. Information architecture, states and navigation

### 2.1 State model

Two layers, as the tree. The **Stage** is always present. The **Notebook** is a sheet over it.

```
Stage
  intro                 first visit, about 12 s, skippable, teaches the central idea (§2.4)
  free                  no lesson; home card; Dial and lever free
  lesson(i), i = 0..13  13 concept lessons + the Studio (i = 13)
  finish                after the Studio, summary card
  modifiers: dial s (0..8), mach M (0..8), reheat, load, core preset, exploded, heat,
             stations overlay, spool tint, swap model (none | whittle | pulsejet), rail mode (family | time)
Notebook (sheet over the stage)
  path                  the 13 lessons + Studio as a path in three acts, progress, depth filter
  lesson(id)            the full seven-part lesson
  compare               engine families explorer (a10)
  studio                the capstone (§9)
Search overlay
Fallback                same states, 2D section instead of WebGL
```

App state (single source of truth, exposed as `__arch.state()`):

```
{ layer: 'stage' | 'notebook',
  stage: 'intro' | 'free' | 'lesson' | 'finish',
  lesson: null | 0..13,  step: 0..n,            // step = sub-step inside a lesson's stage sequence
  s: 0..8, mach: 0..8, reheat: bool, load: 'none'|'rotor'|'generator'|'ship',
  core: 'today'|'1970'|'1958'|'1944'|{opr,T4},  // §6.2
  exploded: bool, heat: bool, stations: bool, spools: bool, swap: null|'whittle'|'pulsejet',
  rail: 'family' | 'time', year: 1930..2030,
  notebook: null | {view:'path'} | {view:'lesson', id, part} | {view:'compare'} | {view:'studio', mission},
  search: bool, depth: 1..5, profile: 'new'|'student'|'research',
  webgl: bool, tier: 'high'|'medium'|'low', reducedMotion: bool }
```

### 2.2 Storage (all access in try/catch, as the tree's `store` helper)

| Key | Value | Notes |
|---|---|---|
| `jet-tree-learned` | JSON array of concept ids, e.g. `["a1","a2","f5"]` | **Shared with the tree.** The tree reads it with `JSON.parse(store.get('jet-tree-learned') \|\| '[]')` and writes `JSON.stringify([...learned])`. This page must read the array, add or remove only its own ids (`a1`..`a13`), and write the whole array back, **preserving every id it does not recognise** (other modules' progress). Never write if the parse failed on a non-empty value. |
| `jet-tree-prof` | `new` / `student` / `research` | Shared. Sets the default depth: new → 2, student → 3, research → 5. |
| `jet-tree-tier` | last tier that held frame rate | Shared. |
| `jet-arch-depth` | `1`..`5` | This module's explicit depth filter, once the learner changes it. |
| `jet-arch-pos` | highest lesson index reached (0..13) or `done` | |
| `jet-arch-try` | JSON array of completed challenge ids, e.g. `["a1","a5"]` | |
| `jet-arch-quiz` | JSON object `{ "a1": [0,2,1,null], ... }`: chosen option per question | |
| `jet-arch-studio` | JSON object `{ missionId: {arch, reason, score} }` | |
| `jet-arch-intro` | `1` once the intro has been seen | |

If storage is unavailable, the page works and the Notebook path shows one line: "Progress can't be saved in this browser, so it will reset when you close the page."

**A concept counts as learned** when the learner presses "Mark as learned" in its lesson (always available), and the button is offered with emphasis (becomes the primary button) once they have finished the challenge and answered every check-yourself question. Marking writes to `jet-tree-learned`, so the tick shows in the knowledge tree immediately.

### 2.3 The learner path

Order respects every prerequisite in `tree.json`. Three acts, shown as three groups in the Notebook path and as the eyebrow of each lesson.

| # | Act | Id | Lesson title (UI) | Level | Dial / speed on arrival | Signature surprise |
|---|---|---|---|---|---|---|
| 1 | I. Meet the fire | a1 | Push air back, go forward | Beginner | turbojet, parked | Two ways to make the same thrust; the gentle way costs half the power |
| 2 | I | a2 | Suck, squeeze, burn, blow | Beginner | turbojet, parked | Over half the turbine's power goes straight back into the compressor |
| 3 | I | a4 | The turbojet: all fire, no finesse | Beginner | turbojet, lever free | Parked with engines roaring, efficiency is exactly zero; it peaks beyond Mach 2 |
| 4 | I | a5 | The turbofan: a bigger, slower push | Beginner | learner drags to turbofan | The fan makes 80 to 90% of the thrust; the core has shrunk since the 1950s |
| 5 | I | a6 | Turboprops and turboshafts | Beginner | turboprop, Mach 0.45 | A propeller beats every jet below Mach 0.6, then falls off a cliff |
| 6 | I | a9 | Ninety years in ninety seconds | Beginner | time rail | The jet engine patent lapsed for want of £5 |
| 7 | II. The family | a3 | Station numbers: the engine's postcode | Intermediate | turbofan, stations on | "T4" is the most guarded number in the industry |
| 8 | II | a11 | Shafts and gears | Intermediate | turbofan → geared | A gear lets three turbine stages do the work of seven |
| 9 | II | a7 | No moving parts: ramjet, scramjet, pulse jet | Intermediate | ramjet, parked | A ramjet at the gate makes nothing; at Mach 3 the best compressor is no compressor |
| 10 | II | a8 | The same fire on the ground | Intermediate | turboshaft + generator | The engine off a 747 runs a warship; add a kettle and it beats 60% efficiency |
| 11 | II | a10 | Engine families compared | Intermediate | compare view | The lightest engine per unit of thrust is not the most efficient one |
| 12 | II | a13 | Read a cutaway like a mechanic | Intermediate | exploded turbofan | You can tell hot from cold by the colour of the metal |
| 13 | III. The edge | a12 | Fighters and afterburners | Advanced | low-bypass, reheat | Reheat: half as much thrust again for about four times the fuel |
| 14 | III | none | The Studio: choose an engine, defend it | all | studio | (capstone, §9) |

**Next-step logic.** `nextLesson()` = the first lesson in this order whose concept is not in `jet-tree-learned` and whose level ≤ max(depth, 1) + 1 (so beginners are led through Act I and II and offered Act III as "stretch"). If all 13 are learned, next = the Studio; if the Studio has all seven missions scored, next = "Back to the knowledge tree" with the tree's own next-up (module F or T).

**Start here / Next / Go deeper, everywhere:**
- *Start here* is the one filled orange button on the home card (§2.5).
- *Next* is the one filled orange button in every lesson caption ("Next: The turbofan"). It is never disabled. If the challenge is not done it still advances, but it is drawn outlined with the label "Skip to: The turbofan", and the challenge line carries the orange instead. Exactly one filled orange element per state (T§1.3 rule 2).
- *Go deeper* is the text link under the challenge: "Open the full lesson: maths, the graduate view, 4 questions" which opens the Notebook at that lesson.
- After each learned tick, a **nudge** (as the tree: a 6 s toast above the rail, `role="status"`): "Learned. Next: {title}" with the title as a link.

**Depth filter.** A five-step segmented control "Depth" in the Notebook header: Beginner, Intermediate, Advanced, Graduate, PhD. Every block of content carries a level (§8 marks them). Blocks above the chosen depth are not removed; they collapse to one row: "Show the Advanced part: {block title}". Blocks at or below it are open. Default from `jet-tree-prof`. The Notebook path dims (does not hide) lessons above the depth and labels them "stretch".

**Back to the knowledge tree.** Top-bar wordmark link and a row at the foot of the Notebook path and of every lesson ("See where this sits in the whole course"). Choose the target at run time:

```js
const IN_REPO = /\/modules\/01-architectures-and-history\//.test(location.pathname);
const TREE_URL = IN_REPO ? '../../knowledge-tree/index.html' : 'https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP';
const treeLink = id => IN_REPO ? TREE_URL + '#concept-' + id : TREE_URL;   // the artifact shell does not pass hashes into its frame
```

Render as a normal `<a href target="_blank" rel="noopener">` (links must leave the sandboxed frame; no script navigation). Each lesson's "Builds on" and "Unlocks" chips for concepts outside this module (`f5`, `c1`, `i3`, `m1`, `n2` and so on) use `treeLink(id)`.

**Hash routes** (plain names only): `#lesson-a5`, `#path`, `#compare`, `#studio`, `#studio-longhaul`, `#free`. Test switches (§10.1) also ride the hash.

**Search.** The tree's search overlay (T§2.11) over this module's own index: 13 lesson titles, summaries and analogies from `tree.json`; the 9 architectures; about 40 glossary terms (§8.15); the 26 engines in the families table; the 16 timeline entries. Typo-tolerant as the tree. Result types: Lesson (opens it), Architecture (moves the Dial), Engine (opens Compare with it selected), Term (opens the lesson part that defines it, with the term highlighted). Empty state: "Nothing for '{q}' in this module. It may live elsewhere in the course: search the knowledge tree" (link).

### 2.4 The first 30 seconds (quality-gate question 1)

No menu, no scroll, no reading required. On first visit:

| t (s) | What happens | Caption (bottom-left on wide, band on pane, sheet on phone) |
|---|---|---|
| 0.0 | Blueprint lines of a turbojet draw in (as the tree's loader), then metal fades up. Camera: whole-engine pose. Engine running at take-off glow, Mach 0.8 on the lever. A thin white-hot plume. | eyebrow "ONE FIRE"; title "This engine throws air backwards at 3,800 km/h." |
| 2.5 | Two readouts count up: **Jet speed 3,840 km/h**, **Fuel for this push 100%**. | body "That's all thrust is: push air back, get pushed forward. But watch what happens when the same fire gets a bigger fan." |
| 5.0 | The Dial handle moves by itself from Turbojet to Turbofan over 4.5 s. The sleeve opens, the fan grows, the plume shortens and cools, cold ribbons multiply. Readouts run down live: jet speed to **1,410 km/h**, fuel to **58%**. Thrust readout (small) holds steady. | (unchanged) |
| 9.5 | Morph ends. A third line fades in under the readouts. | "Same fire. Same push. **42% less fuel**, and a fraction of the noise. The slower jet wins." |
| 11.0 | The Dial handle pulses once (a single 600 ms ring) and the primary button appears. | primary "Why? Start here  →"; text link "Let me play first" (goes to `free`, handle keeps one pulse) |

By second 10 a newcomer has seen and read a real, counter-intuitive idea with numbers. Values come from the model (§6.5 check table): turbojet and turbofan at Mach 0.8 with today's core. "Skip" (text link, top right, appears at t = 1 s) jumps to the 11 s state. Under reduced motion there is no auto-morph: the page opens directly on the 11 s state with the turbofan shown, the same three lines of copy, and a small inline "before / after" pair of 2D silhouettes (turbojet, turbofan) inside the caption so the idea still lands without motion. Returning visitors skip the intro (§2.5).

### 2.5 Home card (`free` state)

| Visitor | Eyebrow | Title | Body | Primary | Link |
|---|---|---|---|---|---|
| First visit, after intro | ONE FIRE | Same fire. Bigger, slower push. 42% less fuel. | Every engine you'll ever meet is this one, reshaped. Drag the dial to reshape it yourself, or let me show you why it works. | Why? Start here → (lesson 1) | Open the lesson list |
| Returning, path unfinished | WELCOME BACK | {next lesson title} | {that concept's analogy from tree.json, serif italic} | Carry on → | Open the lesson list |
| All 13 learned, Studio unfinished | THE STUDIO IS OPEN | Choose an engine. Defend it. | Seven missions, from a rescue helicopter to Mach 6. You know enough now. | Open the Studio → | Play with the engine |
| Everything done | MODULE COMPLETE | You can read any engine now | Next on the map: how air and heat really behave. | Back to the knowledge tree → | Play with the engine |

In `free`, the two readouts are "Jet speed" and "Fuel per push" (relative to a turbojet at the same speed), with the scorecard (§3.5) beneath.

### 2.6 A lesson on the stage

Entering lesson *i*: the camera flies to the lesson's pose, the Dial and lever animate to its arrival values (1,200 ms, the engine morphing as they go), and the caption swaps. Caption elements, top to bottom (wide and pane; phone order identical inside the sheet):

| Element | Content | Style |
|---|---|---|
| Eyebrow | "4 OF 14 · ACT I · BEGINNER" | tree eyebrow |
| Title | lesson title | H1 stage |
| Hook | the everyday hook, one or two sentences, with its 56 px line vignette (§4.4) to the left | Instrument Serif italic 19/26 |
| Readouts | two live numbers chosen per lesson (§8) | tree readout |
| Body | the intuition, 2 to 4 sentences; swaps per step if the lesson has steps | body |
| Challenge | "Try it:" + the task; a live progress line beneath ("Jet speed 2,140 km/h. Keep going."); turns into a tick and one sentence of feedback on success | body-small; the hand-pointer icon; when incomplete this line's icon is `--accent` |
| Deeper link | "Open the full lesson: the maths, the graduate view, 4 questions →" | text link |
| Navigation | Previous (icon button), primary "Next: {title} →" | as §2.3 |

Lessons with steps (a2 has five parts, a9 has sixteen years, a11 has four layouts) show a row of small step dots above the navigation; Next walks the steps first, then leaves the lesson. Arrow keys do the same.

While a lesson is active the Dial and lever stay live. If the learner drags them away from what the lesson needs, nothing breaks: the challenge line simply reflects the current state, and a small text link "Put it back" appears beside it.

### 2.7 The Notebook

The tree's course sheet (T§2.10), re-used with the same motion, widths, shadows and tokens: on `wide` it docks right at 480 px with the engine re-fitted into the remaining space; on `pane` it is a 78%-height bottom sheet; on `phone` it is full screen with a sticky "See the engine" button that drops it to a 132 px peek.

**Path view.** Header: back-to-tree link, title "How jet engines work", progress ring "5/13", Depth control. Then one large "Next up" card (the next lesson: title, analogy, level pill, primary "Open"). Then three groups (Act I, II, III), each a list of rows: tick disc, title, one-line summary from `tree.json`, level pill, a small "hands-on" glyph where `handsOn` is set, and a 44 × 24 px silhouette of the Dial position the lesson uses (drawn by `drawSection`, §5.14). At most 14 rows: within the "about 15 items" rule. Footer rows: "Engine families explorer", "The Studio", "Offline exercises" (§9.5, three download-free rows that expand in place to show the file path in the repo and the exercise summary), "See where this sits in the whole course".

**Lesson view.** Sticky sub-nav of the seven parts as chips: Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check yourself (horizontal scroll on phone; current part highlighted by scroll-spy). Each part is a section with its level pill. Rules:
- *Hook* and *Intuition*: the same copy as the stage caption plus the larger vignette (120 px).
- *In the engine*: a paragraph and a "Show me on the engine" outlined button that closes or shrinks the sheet and flies the camera (as the tree's "See it in the engine").
- *The maths*: numbered steps. Each step is a sentence in words, then the equation set in mono on a `--tile` block, then a sentence saying what it means. Worked example in a bordered card with the engine's name and source. Equations are plain text with Unicode (ṁ, η, ρ, √, ², ·) in JetBrains Mono; no maths library. Long equations wrap at operators; nothing scrolls sideways at 390 px.
- *Try it*: restates the stage challenge with its status, and a button "Do it on the engine". Lessons a1, a8, a10, a11 and a12 also embed a small self-contained widget here (specified per lesson in §8) so the challenge can be done inside the sheet on a phone.
- *Go deeper*: Graduate and PhD blocks, each with a reading list (author, title, where to look). Collapsed below depth 4.
- *Check yourself*: one question at a time, three or four options as full-width buttons. On choosing: the chosen option shows a tick or a cross (icon plus the words "Right" or "Not quite", never colour alone), its explanation appears beneath, and every other option's explanation is revealed in `--s-ink-2`. "Next question" advances. Answers persist. Score line at the end: "3 of 4. The one to revisit: {question stem}" with a link back to the relevant part.
- Sticky footer: Previous, **Mark as learned** (outlined until challenge + quiz are done, then primary), Next.
- Foot of lesson: "Builds on" chips (prerequisites) and "Unlocks" chips (concepts in any module that list this id as a prerequisite; computed from the embedded slice of `tree.json`: embed id, name, level, module key and prerequisites for all 171 concepts, about 9 KB, so links are correct without a fetch).

### 2.8 Edge states

- **No WebGL / CDN blocked / shader failure:** 2D fallback (§5.14) with the full Dial, lever, physics, lessons, Notebook and Studio. One quiet line in the home card: "Showing the flat view: this browser can't draw the 3D engine."
- **Short viewport (H < 620):** caption collapses to eyebrow, title, readouts, navigation with a "More" link (tree rule).
- **Storage blocked:** §2.2.
- **Dial dragged during a camera flight:** flight completes; morph is independent.
- **Swap model showing (Whittle or pulse jet) and the learner touches the Dial:** the swap ends with the blueprint flash (§5.11) and the Dial takes over.

---

## 3. Layout

Layout classes, breakpoints, the no-scroll stage, `100dvh`, and the safe-rectangle method are the tree's (T§2.2). Summary with this module's numbers:

| Class | Condition | Check at |
|---|---|---|
| `phone` | W < 600 | 390 × 844 |
| `pane` | 600 ≤ W < 1100 | 760 × 820 and 820 × 900 |
| `wide` | W ≥ 1100 | 1280 × 800 |

### 3.1 Stage chrome: six pieces

**A. Top bar** (56 px; phone 52). Left: the tree's engine mark + "Jet Engine Academy" as a link to the tree (phone: mark only, `aria-label` "Back to the knowledge tree"), then a 1 px divider and the module name "One Fire" in 15/600 (hidden on phone). Right: Search icon button; **Lessons button** (the tree's Course pill: progress ring, the word "Lessons", count "5/13" in mono; opens the Notebook path).

**B. The Dial rail** (§3.2). Bottom of the stage.

**C. The caption** (§2.5, §2.6). Placement, scrims and phone sheet exactly as the tree's caption (T§2.4): wide = left column 400 px over the left scrim; pane ≥ 760 = two-column band above the rail; pane < 760 = one column, max 44% H; phone = solid bottom sheet (`--stage-raise`), default `min(46% H, 388px)`, drag to 78% or to a 132 px peek, with the rail as its top section.

**D. Instrument column** (right edge, wide and pane), top to bottom, 12 px gaps, vertically centred in the safe rectangle:
1. **Speed lever** (§3.3).
2. Explode (icon button).
3. Heat view (icon button).
4. Stations (icon button, glyph: a pin with "4"); shown from depth ≥ 2 or once lesson a3 has been opened.
5. Reset view (only when the camera is off its home pose).

Phone: a single "Controls" button above the sheet opening the tree's popover, which holds a horizontal Speed slider and labelled switches "Exploded view", "Heat view", "Station numbers", and "Reset view".

**E. Context pill.** At most one small outlined pill floats 12 px above the Dial handle when the current architecture has an option:

| Dial region | Pill | Effect |
|---|---|---|
| s in 4.6 to 5.4 (low-bypass) | "Reheat: off / on" | toggles `reheat` (§5.9, §6.4) |
| s ≤ 0.4 (turboshaft) | "Driving: rotor / generator / ship" (cycles) | sets `load` (§5.10) |
| s in 0.6 to 2.4 (turboprop, open fan) | none (blade pitch follows the lever automatically) | |
| rail = time | "Family line" (returns the rail to family mode) | |

**F. Leader line.** At most one, as the tree (T§4.12), from a rail node or a station pin label to its anchor.

Chrome area limits and the "grab the engine and chrome fades" behaviour: as T§3.5 (≤ 42% at pane, ≤ 56% at phone).

### 3.2 The Dial rail

```
  best at Mach 0.80: Open fan · 39%          <- direct label at the curve's peak
        __
   ___ /  \___                                <- push per kg of fuel at this speed (filled, temperature-coloured)
  /           \____            . . jet 1,410 km/h   <- jet speed, thin dashed line, labelled at the handle
 /                 \__ . . ' '        _
o-----o-----o-----o-----●-----o-----o     o-----o      <- nodes; ● is the handle
Shaft  Prop  Open  Geared Fan   Low   Jet    Ram  Scram
|---------- spinning engines ----------|  |- no moving parts -|
<- more air, gentler push            less air, harder push ->
```

- Geometry: left 24, right 24, bottom 16; total height 96 (chart 44, node line 20, labels 32). Family segment = left 78% holding nodes 0 to 6, evenly spaced, first and last 28 px in from the segment ends. Gap 5%. "No moving parts" segment = right 17% with nodes 7 and 8.
- **Dial value `s`** runs 0 to 8; integer values are the nodes. Position along the rail is piecewise linear through the node positions (the gap between 6 and 7 is traversed like any other interval).
- **Handle:** the active position is a 16 px `--accent` disc with a 4 px 30% halo and a 44 × 44 hit area; it is a `role="slider"` (`aria-valuemin 0`, `aria-valuemax 8`, `aria-valuetext` e.g. "Turbofan, bypass ratio 8.6" or "Between turbofan and low-bypass, bypass ratio 3.4"). Drag anywhere on the node line to move it. Click a node or its label to animate there (900 ms). Keys when focused: ←/→ = ±0.05, Shift+←/→ = previous/next node, Home/End.
- **Detents:** on release the handle eases to the nearest node if within 0.12 of it, and always if the release point lies in 0 to 3 or 6 to 8 (those in-betweens are transitions, not real engines). Between 3 and 6 (the bypass continuum, bypass ratio 12 down to 0) any position is a legitimate engine and the handle stays where it is put.
- **Node labels** (14/500; active 14/600 `--ink`): Shaft, Prop, Open fan, Geared, Turbofan, Low-bypass, Turbojet, Ramjet, Scramjet. On the narrow rail (pane < 760 and phone) labels become the digits 1 to 9 under the nodes, and the full name of the current position is written once, left-aligned above the chart ("Turbofan · bypass 8.6").
- **Chart, filled curve:** a monotone cubic through nine values `y_k = ppf_k(M) / max_k ppf_k(M)` (push per kg of fuel, §6.3) at the node positions, scaled to 88% of chart height. Fill: horizontal gradient whose stops at each node are the temperature-ramp colour of that architecture's mean jet temperature (§6.3 `Tjet`), 28% opacity; stroke 2 px, same gradient, 100%. So the left of the rail is cool blue and the right is orange to white: the colour language says "gentle and cold" to "violent and hot" without a legend. Architectures that cannot produce thrust at the current speed sit at zero and their node circle is drawn dashed.
- **Peak label** (14 px mono, above the peak): `best at Mach {M}: {name} · {ηo}%` where ηo is overall efficiency. At M < 0.15 the label reads `best standing still: {name}` (efficiency is zero for everything at rest; lesson a4 makes a point of this).
- **Dashed line:** jet speed `Vj` at each node (1.5 px, `4 4`, `--ink-2`), scaled so 4,000 km/h = 80% height; one label at the handle, "jet 1,410 km/h". Hidden on the narrow rail.
- **Segment captions** ("Spinning engines", "No moving parts") and the direction line ("more air, gentler push … less air, harder push") in 14 px `--ink-3`, wide only.
- The curve and labels animate with the lever (values eased 250 ms). Exploded: chart at 25% opacity, as the tree.
- The rail is `<nav aria-label="Engine family">`; the nodes are also buttons in an ordered list for screen readers.

**Time mode (lesson a9 and the timeline).** The same element, re-labelled: x = year 1930 to 2030 (linear), 16 nodes at the landmark years of §8.6 (nodes closer than 22 px merge into one hit area that steps through them). Filled curve = bypass ratio of the leading airliner engine of each year (0 to 13 = full height); dashed line = overall pressure ratio (60 = 80% height); direct labels at the selected year: "BPR 5 · OPR 24 · 1,500 K". The handle scrubs years; the engine morphs to that year's architecture and core preset. Narrow rail: years shown as '37, '44 … under the handle only.

### 3.3 The Speed lever

The tree's thrust-lever component (vertical, 6 × 176 px track, 28 × 44 thumb), re-purposed.

- Value = flight Mach number 0 to 8 on a non-linear scale. Track fraction `u` (0 at the bottom, 1 at the top) maps to Mach through this table, linear between columns:

| u (0 = bottom) | 0 | 0.10 | 0.25 | 0.45 | 0.58 | 0.68 | 0.80 | 0.90 | 1.00 |
|---|---|---|---|---|---|---|---|---|---|
| Mach | 0 | 0.25 | 0.45 | 0.80 | 1.6 | 2.0 | 3.2 | 6.0 | 8.0 |
| Detent name | Parked | Take-off | Turboprop cruise | Airliner cruise | Supercruise | Concorde | Blackbird | Hypersonic | |

- Above the lever: the live detent name (nearest row, 14/600) and under it the value in mono: "Mach 0.80 · 850 km/h".
- Altitude is implied (§6.1) and written as a tooltip and in the "More numbers" popover: "about 11 km up".
- Detent ticks at each row; the thumb is magnetic within 0.02 u.
- Response: flight speed changes instantly in the model; the visual air speed, plume and blade pitch follow through the tree's critically damped spring (time constant 0.5 s).
- `role="slider"`, `aria-valuetext` "Mach 0.80, airliner cruise". Keys: ↑/↓ = ±0.01 u, PageUp/PageDown = next/previous detent.

### 3.4 Safe rectangle

As T§2.2, with the rail height 96 and instrument column width 64:

| Class | safe.x | safe.y | right edge | bottom edge |
|---|---|---|---|---|
| wide, notebook closed | 448 | 56 | W − 88 | H − 120 |
| wide, notebook open | 24 | 56 | W − 480 − 24 | H − 120 |
| pane | 24 | 56 | W − 84 | caption top − 16 |
| phone | 8 | 52 | W − 8 | sheet top − 8 |

### 3.5 Readouts and the scorecard

**Readouts:** two per state, the tree's style (value in JetBrains Mono 34/36, phone 26/28; unit 16 px; label 14 px beneath). Never empty; count to new values over 600 ms.

**Scorecard** (new component; `free` state and lessons a4, a5, a6, a7, a12; and the Studio): four thin horizontal meters stacked with 10 px gaps, each a 14 px label left, a 4 px track with a filled portion, and a 14 px mono value right. Width = caption column. No box around it.

| Meter | Value shown | Fill scale | Source (§6) |
|---|---|---|---|
| Push per kg of fuel | "61 kN·s" and, when M ≥ 0.15, "· 34% of the fuel's energy" | 0 to the best architecture at this speed | `ppf`, `etaO` |
| Wasted in the wake | "25%" = 1 − propulsive efficiency | 0 to 100% | `etaP` |
| Take-off noise | "−31 dB vs turbojet" | −40 to +15 dB | `noise` |
| Size of the front | "2.1 m across" | 0 to 5 m | `dia` |

The fill colour is `--ink-2` for all four (colour is reserved for accent and temperature); the best-so-far position on the first meter leaves a 1 px tick so the learner can see whether a drag improved things. On phone the scorecard collapses to the first two meters with "More numbers" opening the rest in the Controls popover. **"More numbers" popover** (depth ≥ 2): thrust (kN), bypass ratio, fan share of thrust, jet speed, jet temperature, compressor exit temperature T3, effective pressure ratio, core preset selector (Today / 1970 / 1958 / 1944, §6.2), altitude.

### 3.6 Phone specifics (390 × 844)

- Stage above the sheet is about 390 × 400. Whole-engine poses use the portrait pose (§5.12). For the turboprop the propeller disc is allowed to run under the top scrim but never under the sheet.
- The rail (72 px: chart 28, nodes 44) is the sheet's top section; the Dial handle's 44 px hit area sits fully inside the sheet so stage orbit and Dial drag never fight.
- Caption content order in the sheet: eyebrow, title, readouts (side by side), hook, body, challenge, deeper link, navigation (sticky at the sheet's bottom edge, 64 px, so Next is always reachable without scrolling).
- Notebook full-screen; quiz options are 56 px tall minimum; the Compare view switches from scatter plot to ranked bars (§8.11); the Studio is a vertical flow (§9.2).
- Nothing scrolls horizontally anywhere. Tables in lesson content that have more than three columns render as stacked cards on phone.

---

## 4. Visual system

### 4.1 Tokens

Copy the tree's `:root` block verbatim (stage tokens, sheet tokens light and dark, fonts, easings, shadows, `--ctl`) including the `prefers-color-scheme` block and the `html.theme-light` / `html.theme-dark` overrides, and the `#theme-light` / `#theme-dark` hash switch. For reference:

| Group | Tokens |
|---|---|
| Stage (fixed) | `--stage #0c0f14`, `--stage-glow #262d38`, `--stage-raise #171b22`, `--ink #f4f1ea`, `--ink-2 #f4f1eab8`, `--ink-3 #f4f1ea80`, `--line #f4f1ea29`, `--accent #ff4f00`, `--accent-hover #ff6a26`, `--accent-text #ff7a3d`, `--on-accent #1a0b03` |
| Sheet light | `--sheet #f7f5f0`, `--surface #fff`, `--tile #efebe3`, `--s-ink #16181d`, `--s-ink-2 #555b66`, `--s-ink-3 #6f7580`, `--s-line #e4e0d8`, `--s-accent-text #b93a00`, `--s-focus #16181d` |
| Sheet dark | `--sheet #14171c`, `--surface #1c2027`, `--tile #242932`, `--s-ink #f4f1ea`, `--s-ink-2 #a9aeb8`, `--s-ink-3 #8a909b`, `--s-line #2b3038`, `--s-accent-text #ff7a3d`, `--s-focus #f4f1ea` |
| Type | Inter Tight 400/500/600 (UI), Instrument Serif italic (hooks and analogies only), JetBrains Mono 500 (numbers, equations); the tree's one Google Fonts request |
| Space | 4, 8, 12, 16, 24, 32, 48; stage margins 24 (phone 12) |
| Radius | pills 999; icon buttons 12; cards 14 to 16; sheets 20; tiles 10 |
| Motion | `--ease-out`, `--ease-io`, 150 / 250 / 420 ms; camera 1,100 ms; morph by Dial drag is immediate, by click 900 ms, by lesson 1,200 ms |

Type scale, buttons, focus rings, icon grid (24 px, 1.75 px stroke, `currentColor`): T§3.2, §3.4, §3.6 unchanged. Minimum text size 14 px everywhere, including chart labels, station pins and the debug readout.

**Temperature ramp:** the tree's (15 °C `#3f9cff` → 250 `#8fd0ff` → 600 `#ffd9a0` → 970 `#ff9a3c` → 1,300 `#ff4f00` → 1,600 `#fff1d6`), extended by one stop for reheat and ramjets: 2,000 °C `#ffffff`. `t = clamp((T°C − 15)/1985, 0, 1)` with the six original stops re-spaced to their true temperatures.

Two extra fixed tints, used only for spool identification (as tree stop 6) and extended for three shafts and a gear: LP `#7fb2ff`, IP `#c9a7ff`, HP `#ffb14a`, gearbox ring `#e9e6df`. These appear only while `spools` is on.

### 4.2 New components (all built from existing tokens)

| Component | Spec |
|---|---|
| Scorecard meter | §3.5 |
| Context pill | outlined button 36 px tall (44 px hit), 14/600, `--ctl` background, 1 px `--line`; sits above the Dial handle; never filled |
| Step dots | 8 px circles, 8 px gap, `--line`; current `--ink`; done `--ink-2`; each a 44 px-tall button |
| Station pin | a 22 px circle, 1.5 px `--ink` stroke, `--stage-raise` fill, the station number in mono 14 px; a 1 px leader to its anchor on the section plane; selected pin filled `--accent` with `--on-accent` text. Pins are HTML elements positioned from projected 3D anchors each frame; overlapping pins are resolved by sliding along the engine axis in screen space (min gap 26 px) |
| Equation block | `--tile` background, radius 10, padding 12 16, JetBrains Mono 15/24 (phone 14/22), wraps at spaces around operators |
| Worked example card | 1 px `--s-line`, radius 14, padding 16; header row: engine name 16/600 + source in 14 px `--s-ink-2` |
| Quiz option | full-width, min-height 52 (phone 56), radius 14, 1 px `--s-line`, 16/24 text, left 24 px status slot (empty, tick, cross); chosen-right: 2 px `--s-ink` border + tick + "Right"; chosen-wrong: 2 px `--s-ink-2` dashed border + cross + "Not quite". No red or green: status is carried by icon, words and border style |
| Verdict row (Studio) | label, three-segment band (poor / fair / strong; filled segments `--s-ink`), one sentence |
| Toast / nudge | the tree's |

### 4.3 Chart rules (Compare view, lesson charts)

One series colour: `--s-ink` marks on the sheet; the selected mark `--accent`; reference lines `--s-line`. Category is carried by mark shape (circle = turbofan, square = turbojet, triangle = military, diamond = turboprop/turboshaft), always with a text label on the selected and hovered marks. Axis labels 14 px `--s-ink-2`, at most five ticks, gridlines only on the value axis. Every chart has a one-line plain-language title that states the finding ("Bigger fans, less fuel"), and a text table alternative behind "Show as a table".

### 4.4 Hook vignettes

Thirteen small line drawings, inline SVG, the icon style scaled up (stroke 1.75 px at 56 px; 2.5 px at 120 px; `currentColor`; no fills except one `--accent` detail each). Each has a 2 to 3 s one-shot animation on first reveal (stroke-dashoffset draw, then one meaningful motion), frozen under reduced motion.

| Id | Drawing | Motion | Accent detail |
|---|---|---|---|
| a1 | a balloon with its neck open, three short air dashes behind | balloon slides right 8 px as dashes stream left | the dashes |
| a2 | a bicycle pump, a match, a pinwheel in a row | pinwheel turns a quarter | the flame |
| a3 | a station platform sign reading "4" | none | the 4 |
| a4 | a garden hose with a thumb over the end, narrow jet | jet lengthens | the jet |
| a5 | a rowing oar and a teaspoon side by side in water | oar sweeps once | the oar blade |
| a6 | a desk fan next to a hair dryer | fan blades turn | fan blades |
| a7 | a hand out of a car window, cupped | air lines compress into the palm | the compressed lines |
| a8 | an aircraft tail cone with a small exhaust and a plug socket | socket spark | the spark |
| a9 | a steam locomotive outline morphing to a bullet-train nose | morph | the nose |
| a10 | three cars of different sizes in a row | none | the middle car |
| a11 | a bicycle chainring, chain and sprocket | both turn at different speeds | the small sprocket |
| a12 | a sprinter and a marathon runner | sprinter leans forward | the sprinter |
| a13 | an old clock with its back off and a screwdriver | one gear turns | that gear |

---

## 5. 3D: one engine, nine shapes

### 5.1 Libraries and the architecture rule

Exactly the tree's nine files from `https://cdn.jsdelivr.net/npm/three@0.147.0/` (T§4.1): `build/three.min.js`, `examples/js/controls/OrbitControls.js`, `examples/js/environments/RoomEnvironment.js`, `examples/js/shaders/CopyShader.js`, `examples/js/shaders/LuminosityHighPassShader.js`, `examples/js/postprocessing/EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `UnrealBloomPass.js`. Deferred; fallback if `window.THREE` is missing after 6 s. No other libraries.

The tree's rule stands: **all geometry, morphing, camera, layout, picking and physics code runs without a `WebGLRenderer`.** Only the renderer, PMREM, composer and shader compilation sit behind the WebGL check. This is what lets `selfTest()` run everywhere and lets the 2D fallback share the same profiles.

### 5.2 What is reused from the tree, unchanged

Copy from `knowledge-tree/index.html` (function names as found there) and T§4: coordinate system (axis X, air −X to +X, Y up, camera on +Z, phi from +Y towards +Z); `smoothLine`, `radiusAt`, `offsetLoop`, `revolveSolid`; the stepped cutaway wedges (`full`, `outer` 150° to 360°, `inner` 105° to 360°); the aerofoil `section`/loft builder and the unit-blade families (compressor rotor and stator, turbine rotor and vane, outlet guide vane, strut); the instancing scheme; every material in T§4.7 including the three cut-face enamels; lighting, backdrop, floor, environment (T§4.9); post-processing (T§4.10); ribbons, flame and plume shaders (T§4.11); leader line (T§4.12); proxy picking (T§4.13); the adaptive tier watchdog (T§4.14); the guarded boot.

One unit is still about 0.75 m of a large airliner engine when the Dial is at Turbofan. **The core keeps this size at every Dial position** (that is the point of the module), so at Turboprop the scene represents a core far larger than any real turboprop's. The copy says so once (lesson a6: "we've kept the fire the same size so you can compare like with like").

### 5.3 The morph

**Key states.** Nine hand-proportioned engines, K0 to K8, one per rail node. The Dial value `s` picks a pair: `i = min(7, floor(s))`, `t = s − i`. Every numeric quantity below is `lerp(K[i], K[i+1], t)` unless a table gives a presence rule.

| Key | Node | Proportioned after (published layouts; see §12 for caveats) |
|---|---|---|
| K0 | Turboshaft | GE T700: front-drive output shaft, axial compressor, 2-stage free power turbine, diffusing exhaust |
| K1 | Turboprop | PW100 / TP400 class: 6-blade propeller, reduction gearbox, annular intake, 3-stage power turbine |
| K2 | Open fan | CFM RISE concept: one rotating row of 12 blades, one row of 10 static vanes, no nacelle, geared |
| K3 | Geared fan | PW1100G / UltraFan: 16 wide blades, bypass about 12, planetary gearbox, 3-stage fast LP turbine |
| K4 | Turbofan | the tree's engine (GE90 / LEAP class): 18 blades, bypass 8.6, 5-stage LP turbine. **Identical to the tree's `PROFILE` and `ROWS`.** |
| K5 | Low-bypass | F100 / EJ200 / Spey class: 3-stage fan, bypass about 0.7, full-length duct, mixer, afterburner, variable nozzle |
| K6 | Turbojet | Avon / J79 / JT3C class: one shaft, 12 compressor stages, 3 turbine stages, bare casings, convergent nozzle |
| K7 | Ramjet | Marquardt RJ43 / Talos class: spike inlet, diffuser, flame holders, convergent-divergent nozzle |
| K8 | Scramjet | axisymmetric research layout (HIFiRE class): sharp forebody cone, thin cowl, isolator, diverging combustor, plug expansion. Real flight scramjets (X-43A, X-51A) are flat-sided and built into the vehicle's belly; ours is round so it can be compared like with like, and lesson a7 says so. |

**Update pipeline** (runs when `|s − sLast| > 0.002`, at most once per frame):

1. `P = profileAt(s)`: lerp every `(x, r)` point of every line in `KEYS` (§5.4) index by index, then `smoothLine` each open line with the tree's corner flags (corner indices are the same in every key).
2. **Shells:** each shell is built once with fixed topology (same vertex count for the life of the page). `shell.update(P)` rewrites its position and normal attributes in place: positions from the smoothed line and its `offsetLoop`; normals analytically (the 2D profile normal rotated by phi; cut-face normals are ±phi-hat), not with `computeVertexNormals`. Then `needsUpdate = true`, and bounding spheres recomputed for the shells only.
3. **Rows:** for each blade row recompute hub and tip from `radiusAt` on the new lines, apply presence scaling (§5.6) and write instance matrices. This is the only time instance matrices are written (spinning is still one matrix per spool).
4. **Hero propulsor:** rebuild the single lofted blade geometry from the lerped blade table (§5.7) and write its instance matrices (count ≤ 24).
5. **Presence:** set group visibility and opacity from §5.5.
6. Pick proxies, ribbon paths (§5.13), station anchors, bounding box (§5.12) and the 2D section all read the same `P`.

Budget: one full update ≤ 4 ms on a mid-range phone at tier low, ≤ 2.5 ms on a laptop at tier medium (measured by `selfTest`, §10.2). During a drag on tier low, steps 2 to 4 may run every second frame.

**Blade counts** change in whole numbers. A row's count switches at `t = 0.5` between keys. Rotors are spinning, so the switch is invisible; if motion is paused or reduced, the row dips to 0.4 opacity for 150 ms across the switch.

### 5.4 Profile tables (single source of truth; do not edit)

Each key holds the tree's nine named lines with the **same number of points per line in every key** (lip 10, fanCaseIn 9, cowlOut 7, spinner 6, fanHub 2, coreCowlOut 12, coreOuter 17, coreInner 15, plug 6). Points are `(x, r)`. K4 is the tree's table verbatim. Lines that a key does not display (see §5.5) still carry values so the lerp is defined. These tables were checked by script for every `s` from 0 to 8 in steps of 0.05: x strictly increasing on every open line, r ≥ 0, core annulus height ≥ 0.07 everywhere, no clash between cowl and casings (s ≤ 5.6), bypass duct height ≥ 0.03 (2.4 ≤ s ≤ 5.75), no clash between fan cowl and fan case (2.4 ≤ s ≤ 4.6). `selfTest` repeats those checks (§10.2).

```js
const KEYS = [
  { // K0 turboshaft
    lip: [[-5,2.2],[-4.96,2.291],[-4.8,2.394],[-4.55,2.474],[-4.25,2.531],[-4.25,2.155],[-4.5,2.098],[-4.7,2.075],[-4.9,2.109],[-4.98,2.155]],
    fanCaseIn: [[-4.25,2.155],[-3.9,2.246],[-3.75,2.28],[-3.2,2.28],[-2.6,2.269],[-1.8,2.246],[-0.8,2.189],[0,2.12],[0.6,2.052]],
    cowlOut: [[-4.25,2.531],[-3.5,2.622],[-2.6,2.622],[-1.5,2.576],[-0.5,2.44],[0.2,2.257],[0.6,2.155]],
    spinner: [[-3.62,0.11],[-3.6,0.16],[-3.52,0.26],[-3.44,0.42],[-3.36,0.58],[-3.32,0.64]],
    fanHub: [[-3.32,0.64],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.6,1.12],[-2,1.21],[-1.2,1.26],[0,1.28],[0.6,1.26],[1.4,1.3],[2.2,1.32],[2.7,1.29],[3,1.28],[3.3,1.29]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,1.04],[2.6,1.12],[2.7,1.13],[3,1.16],[3.3,1.2]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.58],[3.2,0.46],[3.5,0.28],[3.7,0.1],[3.8,0]],
  },
  { // K1 turboprop
    lip: [[-5,2.2],[-4.96,2.291],[-4.8,2.394],[-4.55,2.474],[-4.25,2.531],[-4.25,2.155],[-4.5,2.098],[-4.7,2.075],[-4.9,2.109],[-4.98,2.155]],
    fanCaseIn: [[-4.25,2.155],[-3.9,2.246],[-3.75,2.28],[-3.2,2.28],[-2.6,2.269],[-1.8,2.246],[-0.8,2.189],[0,2.12],[0.6,2.052]],
    cowlOut: [[-4.25,2.531],[-3.5,2.622],[-2.6,2.622],[-1.5,2.576],[-0.5,2.44],[0.2,2.257],[0.6,2.155]],
    spinner: [[-4.85,0],[-4.8,0.12],[-4.62,0.3],[-4.4,0.42],[-4.15,0.5],[-3.95,0.52]],
    fanHub: [[-3.95,0.52],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.6,1.12],[-2,1.21],[-1.2,1.26],[0,1.28],[0.6,1.26],[1.4,1.3],[2.2,1.32],[2.7,1.27],[3,1.15],[3.3,1]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,1.04],[2.6,1.15],[2.7,1.15],[3,1.06],[3.3,0.96]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.6],[3.3,0.52],[3.8,0.32],[4.3,0.1],[4.5,0]],
  },
  { // K2 open fan
    lip: [[-5,2.2],[-4.96,2.291],[-4.8,2.394],[-4.55,2.474],[-4.25,2.531],[-4.25,2.155],[-4.5,2.098],[-4.7,2.075],[-4.9,2.109],[-4.98,2.155]],
    fanCaseIn: [[-4.25,2.155],[-3.9,2.246],[-3.75,2.28],[-3.2,2.28],[-2.6,2.269],[-1.8,2.246],[-0.8,2.189],[0,2.12],[0.6,2.052]],
    cowlOut: [[-4.25,2.531],[-3.5,2.622],[-2.6,2.622],[-1.5,2.576],[-0.5,2.44],[0.2,2.257],[0.6,2.155]],
    spinner: [[-4.45,0],[-4.4,0.1],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
    fanHub: [[-3.78,0.55],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.6,1.12],[-2,1.21],[-1.2,1.26],[0,1.28],[0.6,1.26],[1.4,1.3],[2.2,1.32],[2.7,1.27],[3,1.15],[3.3,1]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,1.04],[2.6,1.15],[2.7,1.15],[3,1.06],[3.3,0.96]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.6],[3.3,0.52],[3.8,0.32],[4.3,0.1],[4.5,0]],
  },
  { // K3 geared fan
    lip: [[-5,2.2],[-4.96,2.291],[-4.8,2.394],[-4.55,2.474],[-4.25,2.531],[-4.25,2.155],[-4.5,2.098],[-4.7,2.075],[-4.9,2.109],[-4.98,2.155]],
    fanCaseIn: [[-4.25,2.155],[-3.9,2.246],[-3.75,2.28],[-3.2,2.28],[-2.6,2.269],[-1.8,2.246],[-0.8,2.189],[0,2.12],[0.6,2.052]],
    cowlOut: [[-4.25,2.531],[-3.5,2.622],[-2.6,2.622],[-1.5,2.576],[-0.5,2.44],[0.2,2.257],[0.6,2.155]],
    spinner: [[-4.45,0],[-4.4,0.1],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
    fanHub: [[-3.78,0.55],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.6,1.12],[-2,1.21],[-1.2,1.26],[0,1.28],[0.6,1.26],[1.4,1.3],[2.2,1.32],[2.7,1.27],[3,1.15],[3.3,1]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,1.04],[2.6,1.15],[2.7,1.15],[3,1.06],[3.3,0.96]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.6],[3.3,0.52],[3.8,0.32],[4.3,0.1],[4.5,0]],
  },
  { // K4 turbofan
    lip: [[-5,1.93],[-4.96,2.01],[-4.8,2.1],[-4.55,2.17],[-4.25,2.22],[-4.25,1.89],[-4.5,1.84],[-4.7,1.82],[-4.9,1.85],[-4.98,1.89]],
    fanCaseIn: [[-4.25,1.89],[-3.9,1.97],[-3.75,2],[-3.2,2],[-2.6,1.99],[-1.8,1.97],[-0.8,1.92],[0,1.86],[0.6,1.8]],
    cowlOut: [[-4.25,2.22],[-3.5,2.3],[-2.6,2.3],[-1.5,2.26],[-0.5,2.14],[0.2,1.98],[0.6,1.89]],
    spinner: [[-4.45,0],[-4.4,0.1],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
    fanHub: [[-3.78,0.55],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.6,1.12],[-2,1.21],[-1.2,1.26],[0,1.28],[0.6,1.26],[1.4,1.3],[2.2,1.32],[2.7,1.27],[3,1.15],[3.3,1]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,1.04],[2.6,1.15],[2.7,1.15],[3,1.06],[3.3,0.96]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.6],[3.3,0.52],[3.8,0.32],[4.3,0.1],[4.5,0]],
  },
  { // K5 low-bypass
    lip: [[-4.5,1.13],[-4.47,1.18],[-4.36,1.22],[-4.2,1.24],[-4,1.25],[-4,1.12],[-4.2,1.1],[-4.34,1.09],[-4.45,1.095],[-4.49,1.11]],
    fanCaseIn: [[-4,1.12],[-3.8,1.12],[-3.6,1.12],[-3,1.12],[-2.4,1.13],[-1.2,1.16],[0,1.22],[1.5,1.24],[3.3,1.24]],
    cowlOut: [[-4,1.25],[-3.4,1.21],[-2.6,1.21],[-1.5,1.25],[0,1.31],[1.5,1.33],[3.3,1.33]],
    spinner: [[-4.2,0],[-4.16,0.09],[-4.05,0.22],[-3.95,0.33],[-3.86,0.41],[-3.82,0.44]],
    fanHub: [[-3.82,0.44],[-3.25,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1],[-2.6,1.01],[-2,0.98],[-1.2,0.95],[0,1.08],[0.6,1.1],[1.4,1.08],[2.2,1.1],[2.7,1.1],[3,1.08],[3.3,1.05]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,0.97],[2.6,0.98],[2.7,0.98],[3,0.98],[3.3,0.97]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.95,0.58],[3.2,0.46],[3.5,0.28],[3.8,0.1],[3.95,0]],
  },
  { // K6 turbojet
    lip: [[-3.5,0.97],[-3.48,1.01],[-3.38,1.03],[-3.2,1.02],[-2.98,1],[-2.98,0.95],[-3.15,0.945],[-3.3,0.945],[-3.44,0.95],[-3.49,0.96]],
    fanCaseIn: [[-3.5,1],[-3.4,1],[-3.3,1],[-2.98,1.02],[-2.4,1.05],[-1.2,0.98],[0,1.11],[1.5,1.12],[3.3,1.08]],
    cowlOut: [[-4,1.25],[-3.4,1.21],[-2.6,1.21],[-1.5,1.25],[0,1.31],[1.5,1.33],[3.3,1.33]],
    spinner: [[-3.75,0],[-3.72,0.14],[-3.62,0.34],[-3.48,0.52],[-3.32,0.64],[-3.25,0.68]],
    fanHub: [[-3.25,0.68],[-3.21,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1],[-2.6,1.01],[-2,0.98],[-1.2,0.95],[0,1.08],[0.6,1.1],[1.4,1.08],[2.2,1.1],[2.7,1.1],[3,1.08],[3.3,1.05]],
    coreOuter: [[-2.98,0.95],[-2.9,0.92],[-2.3,0.88],[-2.1,0.85],[-1.9,0.82],[-1,0.78],[-0.15,0.76],[0.05,0.98],[0.85,0.98],[1,0.88],[1.4,0.92],[1.5,0.94],[2,0.96],[2.6,0.96],[2.7,0.95],[3,0.86],[3.3,0.74]],
    coreInner: [[-3.2,0.7],[-2.9,0.7],[-2.3,0.7],[-2.1,0.62],[-1.9,0.52],[-1.4,0.58],[-0.8,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1,0.62],[1.4,0.62],[1.5,0.62],[2.6,0.6],[2.7,0.6]],
    plug: [[2.7,0.6],[2.85,0.56],[3,0.44],[3.15,0.28],[3.26,0.1],[3.3,0]],
  },
  { // K7 ramjet
    lip: [[-3.34,1.005],[-3.32,1.03],[-3.28,1.045],[-3.24,1.05],[-3.2,1.05],[-3.2,1],[-3.24,1],[-3.28,1],[-3.31,1],[-3.335,1]],
    fanCaseIn: [[-3.5,1],[-3.4,1],[-3.3,1],[-2.98,1.02],[-2.4,1.05],[-1.2,0.98],[0,1.11],[1.5,1.12],[3.3,1.08]],
    cowlOut: [[-4,1.25],[-3.4,1.21],[-2.6,1.21],[-1.5,1.25],[0,1.31],[1.5,1.33],[3.3,1.33]],
    spinner: [[-5.2,0],[-4.9,0.1],[-4.5,0.24],[-4.1,0.38],[-3.7,0.52],[-3.5,0.59]],
    fanHub: [[-3.5,0.59],[-3.21,0.66]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1],[-2.6,1.01],[-2,0.98],[-1.2,0.95],[0,1.08],[0.6,1.1],[1.4,1.08],[2.2,1.1],[2.7,1.1],[3,1.08],[3.3,1.05]],
    coreOuter: [[-3.2,1],[-3,1.01],[-2.4,1.03],[-2.1,1.04],[-1.9,1.05],[-1,1.05],[-0.15,1.05],[0.05,1.05],[0.85,1.05],[1,1.05],[1.4,1.05],[1.5,1.05],[2,1.05],[2.5,0.9],[2.8,0.68],[2.95,0.64],[3.9,0.96]],
    coreInner: [[-3.2,0.66],[-2.9,0.68],[-2.3,0.66],[-2.1,0.64],[-1.9,0.61],[-1.4,0.5],[-0.8,0.34],[-0.15,0.16],[0.05,0.1],[0.85,0.08],[1,0.08],[1.2,0.22],[1.32,0.24],[1.36,0.12],[1.38,0]],
    plug: [[1.38,0],[1.39,0],[1.4,0],[1.41,0],[1.42,0],[1.43,0]],
  },
  { // K8 scramjet
    lip: [[-3.02,0.862],[-3,0.87],[-2.97,0.88],[-2.94,0.89],[-2.9,0.9],[-2.9,0.86],[-2.94,0.86],[-2.97,0.86],[-3,0.86],[-3.015,0.86]],
    fanCaseIn: [[-3.5,1],[-3.4,1],[-3.3,1],[-2.98,1.02],[-2.4,1.05],[-1.2,0.98],[0,1.11],[1.5,1.12],[3.3,1.08]],
    cowlOut: [[-4,1.25],[-3.4,1.21],[-2.6,1.21],[-1.5,1.25],[0,1.31],[1.5,1.33],[3.3,1.33]],
    spinner: [[-6.4,0],[-5.8,0.11],[-5,0.26],[-4.2,0.41],[-3.6,0.52],[-3.3,0.63]],
    fanHub: [[-3.3,0.63],[-2.91,0.7]],
    coreCowlOut: [[-2.98,0.95],[-2.92,1],[-2.6,1.01],[-2,0.98],[-1.2,0.95],[0,1.08],[0.6,1.1],[1.4,1.08],[2.2,1.1],[2.7,1.1],[3,1.08],[3.3,1.05]],
    coreOuter: [[-2.9,0.86],[-2.8,0.855],[-2.4,0.85],[-2.1,0.85],[-1.9,0.85],[-1,0.85],[-0.15,0.86],[0.05,0.87],[0.85,0.92],[1,0.93],[1.4,0.96],[1.5,0.97],[2,1.02],[2.5,1.08],[2.8,1.12],[2.95,1.14],[3.2,1.18]],
    coreInner: [[-2.9,0.7],[-2.7,0.7],[-2.3,0.7],[-2.1,0.7],[-1.9,0.7],[-1.4,0.7],[-0.8,0.7],[-0.15,0.69],[0.05,0.68],[0.85,0.6],[1,0.59],[1.4,0.54],[1.5,0.53],[2.6,0.36],[3.2,0.27]],
    plug: [[3.2,0.27],[3.6,0.21],[4,0.15],[4.4,0.09],[4.8,0.03],[5,0]],
  },
];
```

Liner lines (`linerOuter`, `linerInner`, `linerDome`) and the shaft entries are the tree's and do not morph.

Sanity values `selfTest` must reproduce (by annulus area, bypass measured at x = −2.6 between `fanCaseIn` and `coreCowlOut`, core at x = −2.9 between `coreOuter` and `coreInner`): bypass-to-core area ratio 10.9 ±0.2 at s = 3; 7.6 ±0.2 at s = 4; 3.65 ±0.15 at s = 4.5; 0.70 ±0.05 at s = 5. Fan-case inner radius at x = −3.5: 2.28, 2.00, 1.56, 1.12 at s = 3, 4, 4.5, 5. Ramjet throat-to-inlet annulus area 0.73 ±0.03. Scramjet contraction ratio (capture area over isolator annulus) 3.2 ±0.1. (The UI's "bypass ratio" readout comes from the physics table in §6.2, not from these areas; the two agree to within about 15%, which is true of real engines too, since bypass ratio is a mass-flow ratio.)

### 5.5 Shells, groups and presence

Shell ranges are defined by **point index** into the lerped lines (x moves between keys, indices do not).

| Shell | Line, index range | Thickness, side | Wedge | Material / cut paint | Present at |
|---|---|---|---|---|---|
| `lipRing` | `lip` loop | closed loop | full | polished aluminium | K3 to K8 (at K6 to K8 it is the engine's own intake lip) |
| `fanCase` | `fanCaseIn`, 0 to 8 | 0.05 outward | inner | liner dark inside, titanium outside / blue | K3, K4, K5 |
| `fanCowl` | `cowlOut`, 0 to 6 | 0.035 inward | outer | nacelle paint / blue | K3, K4 |
| `coreCowl` | `coreCowlOut`, 0 to 11 | 0.035 inward | outer | nacelle paint satin / blue to index 5, red beyond | K0 to K5 |
| `splitterFill` | between `coreCowlOut` and `coreOuter`, indices 0 to 2 | solid | outer | titanium / blue | K0 to K5 |
| `boosterCase` | `coreOuter`, 0 to 4 | 0.05 outward (0.04 at K8) | inner | titanium / blue | all |
| `hpcCase` | `coreOuter`, 4 to 6 | 0.05 outward | inner | steel / amber | all |
| `combCaseOuter` | `coreOuter`, 6 to 9 | 0.05 outward | inner | nickel / red | all |
| `combCaseInner` | `coreInner`, 7 to 10 | 0.04 inward | inner | nickel / red | all |
| `liner` | tree liner lines | 0.022 | inner | emissive liner | K0 to K6 |
| `turbineCase` | `coreOuter`, 9 to 14 (split at index 11 for explode) | 0.05 outward | inner | nickel heat-tinted / red | all |
| `coreNozzle` | `coreOuter`, 14 to 16 | 0.035 outward | inner | nickel heat-tinted / red | all |
| `plug` | `plug`, closed to the axis | solid | full | nickel heat-tinted | K0 to K6, K8 |
| `spinner` | `spinner`, closed to the axis (at K0 it starts at r = 0.11: revolve as a ring, the shaft passes through) | solid | full | composite with spiral (spiral map opacity 1 at K1 to K5, 0 elsewhere) | all |
| drums and discs | tree definitions, following `coreInner` | as tree | full | as tree | all (at K7, K8 they are the static centre-body skin) |

**Presence rule.** A shell or group marked for key *k* is fully visible while the Dial is within 0.15 of a key that has it, or between two adjacent keys that both have it. Moving towards a neighbour key that lacks it, its opacity falls linearly to 0 at 0.6 from the last key that has it (material `transparent = true` only while 0 < opacity < 1; `depthWrite` stays true), and it is `visible = false` beyond. Three tighter limits keep geometry honest: `fanCowl` is hidden for s > 4.3; `fanCase`, `coreCowl` and `splitterFill` are hidden for s > 5.75 (between low-bypass and turbojet the bypass sleeve visibly closes onto the core, then fades); the nacelle group (`lipRing`, `fanCase`, `fanCowl`, outlet guide vanes) fades between s = 2.85 and 2.4 (geared fan to open fan: the nacelle dissolves and the blades are left in open air).

Realism details (grooves, bolt flanges, fuel nozzles, acoustic liner texture, FADEC and harness): as the tree, attached to the shells that carry them and following them. FADEC sits on the fan case at K3 to K5 and on the core casing (x = −1.2, phi = 128°, radius from `coreCowlOut` or casing + 0.05) elsewhere; absent at K7, K8.

### 5.6 Blade rows

Row x positions, families, chords and K4 counts are the tree's `ROWS`. Hub and tip follow the lerped lines (`rowRadii`). Each row has a presence `p` ∈ [0, 1] per key; between keys `p` is smoothstepped; the instance scale is `(chord·p, height·p, chord·p)` anchored at the hub, and the row is hidden for p < 0.02.

| Row set | K0 | K1 | K2 | K3 | K4 | K5 | K6 | K7 | K8 | Turns with |
|---|---|---|---|---|---|---|---|---|---|---|
| Booster rotors ×3, stators ×3 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | LP shaft (K0 to K5); core shaft at K6 |
| HP compressor rotors ×9, stators ×9 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | core shaft |
| HP turbine vanes ×2, rotors ×2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | core shaft |
| LP turbine stage 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | LP shaft; core shaft at K6 (it is the turbojet's third turbine stage) |
| LP turbine stage 2 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | LP shaft |
| LP turbine stage 3 | 0 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | LP shaft |
| LP turbine stages 4, 5 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | LP shaft |
| Outlet guide vanes | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 | 0 | static |
| Rear frame struts ×12 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | static |
| Fan stages 2 and 3 (§5.9) | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | LP shaft |
| Open-fan vanes (§5.7) | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | static |
| Spike struts ×4 (§5.11) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | static |

The stage counts carry real lessons and must be countable in the section plane: five LP turbine stages at Turbofan against three at Geared fan (lesson a11), and one shaft at Turbojet.

### 5.7 The propulsor (the hero row)

One lofted blade geometry, instanced `count` times, rebuilt on morph. Parameters per key (lengths in units, angles in degrees, hub / mid / tip where three values are given; quadratic interpolation along the span as the tree's fan):

| | K1 propeller | K2 open fan | K3 geared fan | K4 fan (tree) | K5 fan stage 1 |
|---|---|---|---|---|---|
| Count | 6 | 12 | 16 | 18 | 24 |
| Axial centre x | −4.30 | −3.51 | −3.51 | −3.51 | −3.74 |
| Hub radius | 0.50 | 0.62 | 0.52 | 0.52 | 0.44 |
| Tip radius | 4.00 | 3.30 | 2.265 | 1.985 | 1.105 |
| Chord | 0.34 / 0.40 / 0.14 | 0.42 / 0.52 / 0.26 | 0.52 / 0.68 / 0.58 | 0.46 / 0.58 / 0.50 | 0.20 / 0.22 / 0.20 |
| Stagger at Mach 0 | 40 / 58 / 72 | 32 / 52 / 66 | 16 / 40 / 58 | 18 / 42 / 60 | 20 / 36 / 50 |
| Camber | 20 / 10 / 4 | 26 / 12 / 4 | 36 / 15 / 4 | 38 / 16 / 4 | 30 / 16 / 6 |
| Thickness tc | 0.12 / 0.06 / 0.03 | 0.10 / 0.05 / 0.025 | 0.10 / 0.05 / 0.025 | 0.10 / 0.05 / 0.025 | 0.09 / 0.05 / 0.03 |
| Tip sweep (a offset) | +0.30 | +0.35 | +0.07 | +0.05 | +0.02 |
| Tip lean (b offset) | 0.10 | 0.20 | 0.14 | 0.12 | 0.04 |
| Visual turn rate (rev/s at full throttle) | 0.16 | 0.28 | 0.37 | 0.55 | 0.80 |

- K0 and K6 have no hero row: towards them the whole row scales to zero about the hub between 0.5 and 0.15 from the neighbouring key (K1 → K0: the propeller shrinks into the output shaft; K5 → K6: the fan folds into the first compressor stage). Blades are wrapped onto their cylinder for tip radius ≤ 2.4 (tree rule) and left planar above it.
- Material: titanium satin with the bright leading-edge strip (tree); at K1 and K2 the blades take the dark composite material with a pale tip band (`#e9e6df`, the outer 6% of span), as real propellers carry tip markings.
- **Variable pitch (K1, K2).** Real propellers and open fans coarsen their pitch as flight speed rises. Add `Δstagger = −22° · clamp(M / 0.75, 0, 1)` to all three stagger values (blades turn towards the flight direction). The effect is clearly visible when the lever moves and is called out in lesson a6.
- **Open-fan vanes (K2):** 10 static vanes at x = −2.45, root on `coreCowlOut` (r ≈ 1.14), tip r = 3.05, chord 0.36 / 0.40 / 0.22, stagger −8 to −14, camber 18, same material as the blades. They do not spin; the copy explains that they straighten the swirl so the thrust points backwards.
- **Hub and spinner** follow the `spinner` and `fanHub` lines. At K1 the hub behind the propeller is the static gearbox housing (titanium), and the spinner turns with the propeller.

### 5.8 Shafts, spools and the gearbox

| | K0 | K1 | K2 | K3 | K4 | K5 | K6 |
|---|---|---|---|---|---|---|---|
| LP shaft (tree `lpShaft`) | present, extended forward to x = −4.50 with a 0.22-radius coupling flange | present | present | present | present | present | absent (presence 0) |
| Core shaft (tree `hpShaft`) | present | present | present | present | present | present | present, extended forward to x = −2.90 to carry the front stages |
| Visual LP rate (rev/s at full throttle) | 1.30 | 1.30 | 1.10 | 1.10 | 0.55 | 0.80 | (rows follow core rate) |
| Visual core rate | 1.70 | 1.70 | 1.70 | 1.70 | 1.70 | 1.70 | 1.40 |
| Gearbox | none | yes, scale 1.3 | yes | yes | none | none | none |

All rates multiply the tree's throttle factor `k = 0.22 + 0.78·th` (throttle is fixed at 1 in this module except where a lesson sets it). Rows marked "core shaft at K6" lerp their rate between the LP and core rates across K5 to K6.

**Planetary gearbox (star arrangement, as the PW1000G).** Group `gGear`, centred on the axis, x from −3.22 to −2.98 at K3 (K1: x −3.95 to −3.55). Parts: sun gear r 0.13 (26 teeth) on the LP shaft; 5 star gears r 0.135 (27 teeth) on fixed pins at orbit radius 0.265; ring gear inner r 0.40 (80 teeth), outer 0.46, bolted to the fan hub; a static carrier plate; housing cylinder r 0.52, 0.02 thick, cut with the `inner` wedge so the gears show. Teeth are a simple trapezoid profile extruded 0.16 deep (tier low: plain cylinders with alternating dark and bright vertex-colour stripes standing in for teeth). Motion: sun at the LP rate; stars at −LP·(0.13/0.135) about their own fixed axes; ring and fan at LP·(0.13/0.40) = LP/3.08. The displayed ratio is "about 3 : 1" (K3) and "about 16 : 1" (K1, where the visual propeller rate is set by the table in §5.7, not by the gear radii). Presence: fades in within 0.4 of K3 from the K4 side; continuous K3 to K1; fades out within 0.5 of K1 towards K0. Steel material; bolt-coloured gear teeth.

**Spool tint** (`spools` on; lessons a11, a13): casings, stators, cowls and liner fade to 12% opacity over 400 ms; LP rotor system tinted `#7fb2ff`, core rotor system `#ffb14a`, gearbox ring `#e9e6df`. Three-shaft illustration (lesson a11 step 3, Turbofan only): the three booster rotor rows and LP turbine stage 1 are re-tinted `#c9a7ff` and turn at an intermediate rate 1.0, with a third shaft tube (rOut 0.155, rIn 0.125, x −2.95 to 1.70) shown between the other two. This is a teaching overlay, not a new key.

### 5.9 Low-bypass extras (K5): fan stages, mixer, afterburner, variable nozzle

Group `gAB` and friends fade in within 0.4 of K5 (both sides).

- **Fan stages 2 and 3:** rotors at x = −3.42 (34 blades, chord 0.16) and −3.12 (40 blades, chord 0.14), stators at −3.58 and −3.27 (40 and 46 vanes, chord 0.13); hub from `fanHub`/`coreInner`, tip from `fanCaseIn` − 0.012 (rotors). Compressor-rotor and stator families.
- **Mixer:** the rear edge of `coreCowl` at x = 3.30 gets a 12-lobe scalloped ring (radius varies ±0.05 over 12 periods, length 0.25); tier low: a plain ring.
- **Jet pipe:** revolved shell from the line `[[3.30,1.24],[3.60,1.25],[5.20,1.25],[5.60,1.22]]`, 0.05 outward, `inner` wedge, nickel heat-tinted, red cut face.
- **Afterburner liner:** `[[3.70,1.17],[5.50,1.17]]`, 0.02 thick, `inner` wedge, dark liner material with the acoustic dot texture (screech liner).
- **Flame holders:** two V-gutter rings (V section 0.06 wide, open side downstream) at x = 3.95, r = 0.50 and r = 0.88, joined by 8 radial V struts; 16 spray bars (cylinders r 0.01) at x = 3.75 from r 0.35 to 1.15. Kept sweep of the `inner` wedge plus one in the section plane.
- **Variable nozzle:** two revolved shells with 16 longitudinal seam grooves each (petals): convergent flaps from (5.60, 1.22) to the throat (6.25, r_t), divergent flaps from the throat to the exit (6.85, r_e), plus an outer flap skin from (5.60, 1.30) to (6.85, r_e + 0.04). Dry: r_t = 0.72, r_e = 0.80. Reheat: r_t = 0.86, r_e = 1.10. Change over 500 ms (`--ease-io`), geometry updated like any shell. The throat area grows by 43%, matching the √(temperature ratio) rule taught in lesson a12.
- **Reheat on:** flame volumes anchored on the gutters fill the pipe (emissive, ramp top stop); pipe and nozzle heat tint deepens; plume ×2.2 length, colour to the 2,000 °C stop, with **five shock diamonds** (additive discs, spacing 0.9 × exit diameter, brightness falling 30% each). Light: a third point light `#ffd2a0`, intensity 3.5, at (5.0, 0.3, 0.5). Under reduced motion the diamonds are static.
- With reheat off the pipe is visible but dark and the flame holders are plain metal.

### 5.10 Turboshaft loads and turboprop extras (K0, K1)

- **K0 exhaust:** the diffusing `coreOuter` tail and short plug (§5.4). No plume beyond a faint 0.6-unit heat shimmer: nearly all the energy has left through the shaft, and the scene must show that.
- **Loads** (group `gLoad`, on the coupling flange, x < −4.5; simple, dark-anodised and steel materials; each under 4k triangles). The context pill cycles them; default `rotor`.
  - `rotor`: a right-angle gearbox (rounded box 0.7 × 0.7 × 0.7 centred at x = −5.0), a vertical mast (r 0.08) rising to y = 1.7, and four rotor blades (3.2 × 0.22 × 0.03, slight droop) turning at 0.10 rev/s. A down-wash of 24 slow blue ribbons falls from the disc.
  - `generator`: a cylinder r 0.60, length 1.4, twelve cooling-fin grooves, a terminal box on top, and three short bus bars. A small status light (the tree's FADEC green) when running.
  - `ship`: a reduction gearbox (rounded box 1.0 × 0.8 × 0.8 at x = −5.1) and a propeller shaft continuing to a four-blade marine propeller (r 0.9, broad blades) at x = −6.6, turning at 0.08 rev/s.
  - `none`: bare flange.
- **K1 intake:** the core's own splitter lip is the intake; add a short annular intake fairing ring from (−3.30, 0.98) to (−2.98, 1.04) outer and `coreInner` inner, polished lip material.

### 5.11 Ramjet and scramjet extras; the two swap models

- **Spike struts (K7, K8):** 4 symmetric struts (tc 0.2, no camber) joining centre-body and casing. K7: x = −2.70, chord 0.50. K8: x = −0.60, chord 0.40 (they double as fuel-injector struts; emissive fuel-jet dots on their trailing edges when burning).
- **K7 flame holders:** one V-gutter ring at x = 1.30, r = 0.62, plus 6 radial gutters from r 0.24 to 1.00; a fuel ring (torus, tube r 0.015) at x = 0.60, r = 0.55 with 12 nozzle dots. Flame: emissive cone volumes from the gutters to x = 2.6.
- **K8:** no flame holders. A ring of 12 wall injector dots at x = −0.80 on the cowl; flame is a thin emissive sheet hugging both walls from x = −0.6 to 1.8, widening downstream.
- **Shock cone (K7, K8, and only when Mach ≥ 1.1):** an additive, single-sided conical shell from the spike tip, colour `#8fd0ff`, opacity 0.18, length to x = lip + 0.3. Half-angle `θ = asin(1/M) + δ`, δ = 10.1° (K7) or 6.1° (K8), lerped. This puts the shock exactly on the cowl lip at Mach 3.2 (K7) and Mach 7 (K8), the design points; below them the shock visibly stands off the lip and spills air (a faint second set of ribbons deflects outside the cowl), which lesson a7 uses. At K8 add a four-reflection zig-zag "shock train" drawn as thin additive rings in the isolator, section-plane side only.
- **No thrust state:** if the model returns zero thrust (ramjet parked; turbofan at Mach 3), the flame and plume are off, ribbons drift at flight speed only, and the rail node is dashed. A ramjet at Mach 0 has no ribbons at all: nothing is pushing air in.

**Swap models** are separate small scenes shown in place of the morpher for two moments in the lessons. Transition both ways is the **blueprint flash**: over 350 ms the metal fades to the loader's line drawing of the current section, the lines of the new section draw in (350 ms), and its metal fades up (350 ms). Reduced motion: a 250 ms cross-fade.

*Whittle W.1 (lesson a9, years 1937 to 1941).* Proportions approximate; label it "after the Whittle W.1". Scale: impeller radius 1.0 unit.
- Double-sided centrifugal impeller: disc r 1.0 at x = −0.60, hub thickness 0.50 tapering to 0.06 at the rim, 29 radial vanes per face (thin plates, slight inducer curve at the eye). Aluminium material.
- Compressor casing: a flattened torus (volute) r 1.05 to 1.38 around the impeller, with two annular eye intakes (front and rear faces), `inner` wedge cut. Blue cut face.
- Ten reverse-flow combustion chambers evenly spaced at radius 1.22: each an outer can (capsule r 0.24, x −0.10 to 1.55) holding a flame tube (r 0.16, emissive), fed from the volute by a short elbow, with a U-bend at the rear end returning the gas forward and inward through a discharge elbow to the turbine. Three cans in the cut sector are sectioned to show the flame tube. Red cut faces.
- Turbine: single stage, disc r 0.50, 72 blades to r 0.66, at x = 0.72, with a nozzle ring just upstream at x = 0.62. Nickel, emissive as the tree's HP turbine.
- Jet pipe and exhaust cone: shell r 0.66 → 0.50 from x = 0.80 to 2.60; inner cone to x = 1.5.
- One shaft, two bearings, a wheel-case with a starter on the front.
- Ribbons: in at both impeller eyes, flung outward, through a can (backwards on the outside, forwards through the flame), inward to the turbine, out of the pipe. Budget 30k triangles (high), 12k (low).

*Pulse jet (lesson a7, aside), after the Argus As 014.* A tube: valve head r 0.70 at x = −4.0 with a grid of 9 × 9 sprung flap valves (drawn as slats that open and close), combustion chamber r 0.70 to x = −2.6, taper to a tail pipe r 0.50 at x = −1.2, pipe to x = 4.2; `inner` wedge cut along its length. Cycle animation at 1.8 Hz (a real one fires about 45 times a second; label "slowed about 25 times"): valves open and blue air enters (0.25 of the cycle), valves snap shut and an emissive flame ball lights and runs down the pipe (0.35), the plume puffs (0.2), pause (0.2). Reduced motion: four labelled still frames stepped by Next. Budget 6k triangles.

### 5.12 Camera and poses

Camera, pose formula, `setViewOffset` framing to the safe rectangle and flight interpolation: T§4.3 unchanged (fov 30°).

**Whole-engine pose follows the morph.** Bounding values per key (lerped with s; with `reheat` on or lesson a12 active use the K5 "long" row; with a load showing use the K0 "load" row):

| Key | x min | x max | R max |
|---|---|---|---|
| K0 | −4.50 (load: −6.90) | 3.80 | 1.33 (load `rotor`: 3.3) |
| K1 | −4.85 | 4.50 | 4.00 |
| K2 | −4.45 | 4.50 | 3.30 |
| K3 | −5.00 | 4.50 | 2.62 |
| K4 | −5.00 | 4.50 | 2.30 |
| K5 | −4.50 | 3.95 (long: 6.85) | 1.30 |
| K6 | −3.75 | 3.30 | 1.03 |
| K7 | −5.20 | 3.90 | 1.05 |
| K8 | −6.40 | 5.00 | 1.18 |

`L = xmax − xmin`. Landscape safe rectangle (w/h ≥ 1.1): target `((xmin + xmax)/2 + 0.2, 0, 0)`, az 22°, el 12°, fit box `1.09·L × max(5.2, 2.26·Rmax)`; for s ≤ 2.5 use az 34° so the propeller or open-fan disc reads as a disc. Portrait: target `((xmin + xmax)/2, 0, 0)`, az 30°, el 10°, fit box `0.99·L × max(5.2, 2.26·Rmax)` (the tree's corrected portrait pose). The camera re-fits continuously while the Dial moves (critically damped, 0.35 s), so the engine always fills the safe rectangle: when the propeller grows the camera pulls back and the core shrinks on screen, which is itself the lesson.

**Lesson poses** (target; az; el; fit box). "tree stop n" means the tree's pose table entry.

| Pose | Used by | Definition |
|---|---|---|
| `whole` | a1, a4, a5, a6, a7, a10, free, Studio | above |
| `intake` | a2 step 1 | (−3.3, 0, 0); 58; 8; 3.2 × 3.0 |
| `compressor` | a2 step 2 | tree stop 2 |
| `combustor` | a2 step 3 | tree stop 3 |
| `turbine` | a2 step 4 | tree stop 4 |
| `nozzle` | a2 step 5 | (2.9, 0, 0); −52; 9; 3.4 × 3.0 |
| `section` | a3 | (−0.6, 0.55, 0); 4; 10; 10.6 × 3.4 (upper half of the cut plane; station pins along it) |
| `shafts` | a11 steps 1 to 3 | tree stop 6 |
| `gear` | a11 step 4 | (−3.10, 0.10, 0); 28; 10; 1.9 × 1.5 |
| `spike` | a7 step 2 | (−4.2, 0, 0); 50; 8; 3.4 × 2.8 |
| `load` | a8 | (−4.6, 0.4, 0); 38; 12; 6.0 × 4.2 (rotor: 7.4 × 6.2) |
| `reheat` | a12 | (4.9, 0, 0); −48; 10; 5.4 × 3.6 |
| `exploded` | a13, Explode | target ((xmin + xmax)/2 + 1.2, 0, 0); 24; 14; fit `(1.09·L + 7.4) × max(5.6, 2.26·Rmax)`; portrait az 58, el 10 |

### 5.13 Air, heat, explode, cutaway, stations, labels, picking

**Ribbons** (tree shader and counts per tier: 140 / 90 / 48). Paths are rebuilt on morph from the lerped lines. Allocation by stream follows the physics: `nBypass = round(N · 0.85 · β_vis/(1 + β_vis))` with `β_vis = min(β, 14)`, the rest in the core, never fewer than 8 core ribbons. For K1 and K2 the "bypass" ribbons pass through the open blade disc between hub and tip and contract by 12% in radius behind it (a visible slipstream). Ribbon speed is proportional to local velocity: free stream `V0`, then for bypass or propeller air a smooth rise to `Vj` across the blade row, for core air the tree's profile ending at the core jet speed. Speeds are mapped to screen through `v_vis = 0.35 + 1.65·clamp(V/1,100 m/s, 0, 1)` so that a turboprop slipstream is a slow river and a turbojet's exhaust is a blur. Colour is temperature from the ramp (tree `CORE_KN`, with the turbine-exit and nozzle values taken from §6.3 `Tjet` so the turbojet's exhaust is visibly hotter than the turbofan's).

**Plume.** Core plume length `0.6 + 2.6·clamp(Vj_core/1,100, 0, 1.4)` units, colour from `Tjet`; bypass plume (K3 to K5) as the tree. No plume when thrust is zero.

**Heat view** (tree T§4.13): per-part colours from the ramp; the bypass sleeve stays cold blue in every key, which makes "most of this engine is a cold-air machine" obvious at Turbofan and Geared fan.

**Explode.** The tree's groups and offsets, plus: `gGear` moves with `gFan`; the propulsor group offset is `(−1.6 − Rtip·0.8, 0, 0)` (so a 4-unit propeller clears the intake); `gAB` (jet pipe, liner, flame holders) `(5.4, 0, 0)`; variable nozzle `(6.5, 0, 0)`; `gLoad` `(−2.0, 0, 0)` beyond the propulsor; at K7, K8: spike and centre-body front `(−2.4, 0, 0)`, cowl front 0, combustor section `(1.8, 0, 0)`, nozzle `(3.6, 0, 0)`. Explode is allowed at any Dial position but the Dial is locked (handle drawn hollow, tooltip "Assemble the engine to reshape it") while exploded.

**Cutaway.** Always on, as the tree. The propeller and open-fan blades are never cut.

**Station pins** (`stations` on). HTML pins (§4.2) anchored in the section plane (phi = 0) at mid-annulus radius. Anchor x by key (lerped; a pin is shown only where both neighbouring keys define it, or within 0.15 of a key that does):

| Station | Meaning (shown on select) | K0 | K1 to K4 | K5 | K6 | K7 | K8 |
|---|---|---|---|---|---|---|---|
| 0 | free stream, far ahead | −5.3 | xmin − 1.0 | −5.5 | −4.8 | −6.2 | −7.4 |
| 1 | intake entry | −3.3 | lip leading edge (K1, K2: −3.3) | −4.50 | −3.50 | −3.34 | −3.02 |
| 2 | compressor or fan face | −3.05 | −3.85 | −3.85 | −3.05 | −1.90 | −1.90 |
| 13 | fan exit, bypass side | none | −3.05, r mid-duct (K1, K2: none) | −2.90 | none | none | none |
| 25 | between the compressors | −1.95 | −1.95 | −1.95 | none | none | none |
| 3 | compressor exit | −0.15 | −0.15 | −0.15 | −0.15 | none | −0.80 (isolator exit) |
| 4 | combustor exit, turbine entry | 1.00 | 1.00 | 1.00 | 1.00 | 2.00 | 1.80 |
| 45 | between the turbines | 1.48 | 1.48 | 1.48 | none | none | none |
| 5 | turbine exit | 2.70 | 2.70 | 2.70 | 2.70 | none | none |
| 7 | afterburner exit, nozzle entry | none | none | 5.60 | none | none | none |
| 8 | nozzle throat | none | 3.28 | 6.25 | 3.28 | 2.95 | none |
| 9 | nozzle exit | 3.30 | 3.32 | 6.85 | 3.32 | 3.90 | 3.20 |
| 18 | bypass nozzle | none | 0.60, r mid-duct (K3, K4 only) | none | none | none | none |

Where 8 and 9 would sit closer than 26 px they merge into one pin reading "8·9" (a plain convergent nozzle has its throat at its exit). Selecting a pin highlights it, draws the leader, and shows its name plus total temperature and pressure (§6.6) in the readouts.

**Labels.** Still no floating labels in normal use: names live on the rail and in the caption, with the single leader line. Station pins and the cutaway-game targets (lesson a13) are the only on-model marks, and only in their modes.

**Picking.** Tree proxies, rebuilt on morph, with part ids: `intake`, `propulsor` (fan, propeller or open fan), `gearbox`, `compressor`, `combustor`, `hpTurbine`, `lpTurbine` (shown as "power turbine" at K0, K1), `nozzle`, `bypassDuct`, `afterburner`, `shaftLP`, `shaftCore`, `control`, `load`, `spike`, `flameHolder`. Outside lessons a tap on a part shows its name and one line (from the glossary, §8.15) in the caption's body slot for 6 s, with the leader line; it never navigates.

### 5.14 The 2D section (fallback, silhouettes, vignettes for the path)

The tree's `drawSection(svg, opts)` extended with `s`, so the flat view morphs exactly like the 3D one because it reads the same lerped lines.

- Draw order and colours: T§4.15. Shells from the same `offsetLoop` output, filled with the cut-face enamels; gas paths tinted from the ramp; rows as quadrilaterals with the same presence scaling (stage counts stay countable); the hero propulsor as a side silhouette polygon from its hub, tip and chord table (K1: a tall thin blade pair above and below the hub with a spinner; K2: blade plus the static vane behind it); gearbox as a small rectangle with a sun-star-ring glyph; afterburner pipe, gutters as "<" marks, nozzle flaps as two lines that swing with reheat; loads as simple side icons (rotor: mast and blur disc line; generator: rounded rectangle with the letter G; ship: gearbox and propeller profile); spike and shock as lines (shock drawn as two straight lines at ±θ from the tip).
- View box: fitted to the same bounding values as §5.12 with 8% padding, eased when the Dial moves.
- Motion: dashed flow paths whose dash speed follows `v_vis`; dash count per stream follows the ribbon allocation; rotor shimmer; plume gradient length follows `Vj`; all frozen under reduced motion.
- Lesson poses map to view boxes: `whole` = full; `intake` x −4.2..−2.4; `compressor`, `combustor`, `turbine` = the tree's boxes; `nozzle` 2.2..4.0; `section` = upper half, full length; `shafts` = full with shells at 15% and spools tinted; `gear` x −3.6..−2.6; `spike` x −5.6..−2.6; `load` x −7.2..−2.6; `reheat` x 3.0..7.4; `exploded` = widened, groups translated by the same offsets.
- Station pins, Dial, lever, scorecard, lessons, Notebook and Studio are identical. Hit areas: transparent rects per part with `role="button"` (tree).
- Whittle and pulse jet have their own section drawings built from the dimensions in §5.11 (the W.1 section shows the impeller as a double wedge, two cans top and bottom with the U-turn flow path dashed through them, the turbine and pipe).
- **Silhouette mode** (Notebook path rows, Studio option tiles, search results): strokes only, 44 × 24 or 96 × 48, no motion.

### 5.15 Budgets and quality tiers

Tier selection, DPR caps, adaptive step-down, post settings: T§4.14. Numbers for this module:

| | High | Medium | Low |
|---|---|---|---|
| Triangles at the worst Dial position (target, hard cap) | 360k, 420k | 220k, 260k | 115k, 140k |
| Draw calls (cap), worst case (K5 with reheat) | 84 | 78 | 66 |
| Angular segments | 96 | 64 | 48 |
| Blade loft J, n | 5, 10 (hero 9, 12) | 4, 8 (hero 7, 10) | 3, 6 (hero 5, 8) |
| Static rows | all | all | every second stator and vane |
| Ribbons | 140 | 90 | 48 |
| Gear teeth | modelled | modelled | plain cylinders |
| Post | bloom half-res + final pass, MSAA 4 | bloom quarter-res + final pass | none |
| Morph update (pipeline §5.3) | ≤ 2.5 ms | ≤ 2.5 ms | ≤ 4 ms (may run on alternate frames) |
| Frame target | 60 | 60 | 30 minimum |

Only meshes with opacity > 0 count towards draw calls; hidden groups are `visible = false`. Swap models replace the morpher (never both). Geometry build under 700 ms on a mid laptop, chunked across frames behind the blueprint loader. No per-frame allocations in the render loop or the morph pipeline (pre-allocate scratch arrays). The loop stops when hidden, when the Notebook covers the stage full-screen, and renders on demand under reduced motion.

**Page weight:** `index.html` target ≤ 520 KB, hard cap 600 KB (the tree is 295 KB). Rough split: engine and effects reused from the tree 120 KB; morph, extra parts, swap models 55 KB; physics, Dial, lever, scorecard, Studio logic 45 KB; UI, Notebook, search, quiz 80 KB; lesson copy and data (§7 to §9) 130 KB; SVG vignettes and icons 20 KB; tree concept slice 9 KB. If the cap is threatened, cut in this order: gear teeth detail, pulse-jet 3D model (keep its 2D section), per-option explanations for right answers (keep wrong-answer explanations).

---

## 6. The physics behind the controls (the "napkin model")

### 6.1 What it is and what it is not

A deliberately small model, honest enough to teach with: an ideal Brayton cycle with one lumped loss factor, a compressor-exit temperature limit, an energy split between a hot and a cold stream, and a drag penalty for the engine's own frontal area. It is the calculation an engineer does on a napkin before opening a real cycle code, and it is the same chain of reasoning the lessons teach (a1 thrust, a4 propulsive efficiency, a5 energy split, a7 ram compression). With today's core it reproduces published cruise fuel consumption of real engines to within about 10 to 15% (§6.5), and the crossover speeds between architectures land where the real ones do.

The page must say so wherever numbers from it appear with a unit: the "More numbers" popover and the Notebook's maths parts carry the line "From this page's napkin model: right to about 10 to 15%, and right about which engine wins." It ignores weight (except in the Studio's rule of thumb), installation details, component maps, cooling air and real-gas effects; module C replaces it with the real thing.

One lever sets flight speed and the model supplies a typical altitude for it (sea level when parked, about 11 km at Mach 0.8 to 1.6, then climbing so that the air loads stay roughly constant: about 20 km at Mach 3.2, about 28 km at Mach 6).

### 6.2 The code (tested; copy exactly)

```js
// ===== One Fire napkin model (copy exactly) =====
const CP = 1005, LHV = 43e6, GAM = 1.4, T3MAX = 950;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

// Typical flight path: one lever sets speed, height follows.
function atmos(M) {
  const T = M < 0.8 ? lerp(288, 217, M / 0.8) : 217;                       // K, static
  const p = M <= 0.8 ? Math.exp(lerp(0, Math.log(0.2234), M / 0.8))         // p / sea level
          : M <= 1.6 ? 0.2234 : 0.2234 * Math.pow(1.6 / M, 2);
  const a = Math.sqrt(GAM * 287 * T);
  const altKm = M <= 0.8 ? 11 * M / 0.8 : M <= 1.6 ? 11 : 11 + 12.68 * Math.log(M / 1.6);   // 6.34 km scale height
  return { T, p, a, V0: M * a, altKm };
}
const recovery = M => M <= 1 ? 1 : M < 5 ? 1 - 0.075 * Math.pow(M - 1, 1.35) : 800 / (Math.pow(M, 4) + 935);   // intake pressure recovery (MIL-E-5008B)
const delta = M => { const A = atmos(M), tr = 1 + 0.2 * M * M; return A.p * recovery(M) * Math.pow(tr, 3.5) / Math.sqrt(A.T * tr / 288); };
const coreFlow = M => 50 * delta(M);                                        // kg/s of core air

const CORES = { today: { opr: 40, T4: 1700, k: 0.78 }, 1970: { opr: 24, T4: 1500, k: 0.75 },
                1958: { opr: 12.5, T4: 1150, k: 0.70 }, 1944: { opr: 3.1, T4: 1050, k: 0.62 } };

const KEYS_PHYS = [
  { id: 'turboshaft', name: 'Turboshaft', kind: 'shaft', beta: 0 },
  { id: 'turboprop',  name: 'Turboprop',  kind: 'prop',  beta: 60 },
  { id: 'openfan',    name: 'Open fan',   kind: 'open',  beta: 40 },
  { id: 'geared',     name: 'Geared fan', kind: 'duct',  beta: 12 },
  { id: 'turbofan',   name: 'Turbofan',   kind: 'duct',  beta: 8.6 },
  { id: 'lowbypass',  name: 'Low-bypass', kind: 'duct',  beta: 0.7 },
  { id: 'turbojet',   name: 'Turbojet',   kind: 'duct',  beta: 0 },
  { id: 'ramjet',     name: 'Ramjet',     kind: 'ram',   beta: 0 },
  { id: 'scramjet',   name: 'Scramjet',   kind: 'scram', beta: 0 } ];

// how well shaft power becomes jet power in the cold stream
function transferEff(kind, M) {
  if (kind === 'rotor') return 0.75 * (1 - ramp(M, 0.12, 0.30));
  if (kind === 'prop')  return 0.82 * (1 - 0.75 * ramp(M, 0.50, 0.85));
  if (kind === 'open')  return 0.86 * (1 - 0.75 * ramp(M, 0.78, 1.00));
  return 0.86;
}
// drag of the engine's own frontal area, as a fraction of flight speed per kg of air handled
function dragCoef(kind, beta, M) {
  if (kind === 'ram' || kind === 'scram') return 0.03;
  const base = (kind === 'prop' || kind === 'open' || kind === 'rotor') ? 0.004 : 0.035;
  return base + ramp(M, 0.85, 1.2) * (0.02 + 0.17 * Math.min(1, beta / 2));
}

// one architecture at one speed. o: {beta, core, reheat, load}
function perfKey(K, M, o) {
  o = o || {};
  const core = typeof o.core === 'object' ? o.core : CORES[o.core || 'today'];
  const A = atmos(M), T0 = A.T, V0 = A.V0, tr = 1 + 0.2 * M * M;
  let kind = K.kind, beta = o.beta != null ? o.beta : K.beta;
  if (kind === 'shaft' && o.load === 'rotor') { kind = 'rotor'; beta = 600; }
  let tau, q, kl, T3, oprEff = 1;
  if (kind === 'scram') {                       // air is slowed only to about a third of flight Mach
    const M3 = Math.max(1.2, M / 3); tau = tr / (1 + 0.2 * M3 * M3); T3 = T0 * tau;
    q = Math.min(CP * Math.max(0, 2700 - T3), 2.0e6); kl = 0.55 * ramp(M, 3.5, 5.5);
  } else if (kind === 'ram') {                  // air is slowed to rest: all the squeeze comes from speed
    tau = tr; T3 = T0 * tr;
    q = Math.min(CP * Math.max(0, 2300 - T3), 2.6e6); kl = 0.72 * (1 - 0.5 * ramp(M, 4.5, 7));
  } else {                                      // compressor, held back so its exit never passes T3MAX
    kl = core.k * (1 - 0.35 * ramp(M, 2, 4));
    const tcMax = Math.max(1, T3MAX / (T0 * tr));
    const tc = Math.min(Math.pow(core.opr, (GAM - 1) / GAM), tcMax);
    oprEff = Math.pow(tc, GAM / (GAM - 1)); tau = tr * tc; T3 = T0 * tau;
    q = CP * Math.max(0, core.T4 - T3);
  }
  const eth = kl * (1 - 1 / tau);               // thermal efficiency (ideal Brayton x loss factor)
  const w = eth * q;                            // J per kg of core air available to make jets or turn shafts
  let f = q / LHV;                              // kg fuel per kg core air
  const out = { id: K.id, kind, M, V0, T0, altKm: A.altKm, T3, oprEff, q, eth, w, beta,
                shaftkW: 0.82 * w / 1000, psfc: w > 0 ? f / (0.82 * w / 1000) * 3.6e6 : Infinity };   // kW per kg/s and g/kWh at the output shaft (0.82 = power turbine and gearbox)
  if (kind === 'shaft') return Object.assign(out, { f, Vj: V0, Fs: 0, tsfc: Infinity, etaP: 0, etaO: 0, ppf: 0, share: 0, Tjet: T0 + q * (1 - eth) / CP, Tcore: T0 + q * (1 - eth) / CP });
  const eT = Math.max(transferEff(kind, M), 1e-6);
  let Vj = Math.sqrt(V0 * V0 + 2 * w / (1 + beta / eT));     // both streams leave at one speed (napkin assumption)
  const c = dragCoef(kind, beta, M);
  let Tjet = T0 + q * (1 - eth) / (CP * (1 + beta)), Tcore = T0 + q * (1 - eth) / CP;
  if (o.reheat && kind === 'duct' && beta <= 2) {             // afterburner: reheat the mixed stream to about 2,000 K
    Vj *= 1.45; f += CP * 1100 / LHV * (1 + beta); Tjet = Tcore = 2000;
  }
  const Fs = (1 + beta) * ((Vj - V0) - c * V0);               // N per kg/s of core air, after engine drag
  const ok = Fs > 1;
  return Object.assign(out, { f, Vj, Fs: ok ? Fs : 0, tsfc: ok ? f / Fs : Infinity,
    etaP: V0 > 0 ? 2 / (1 + Vj / V0) : 0, etaO: ok ? Fs * V0 / (f * LHV) : 0,
    ppf: ok ? Fs / f : 0, share: beta / (1 + beta), Tjet, Tcore });
}

// the Dial: s in 0..8
function betaAt(s) { const i = Math.min(7, Math.floor(s)), t = s - i; return Math.exp(lerp(Math.log(1 + KEYS_PHYS[i].beta), Math.log(1 + KEYS_PHYS[i + 1].beta), t)) - 1; }
const BLEND = ['Vj', 'Fs', 'f', 'etaP', 'etaO', 'ppf', 'share', 'Tjet', 'Tcore', 'beta', 'shaftkW', 'eth', 'T3', 'oprEff'];
function perfAt(s, M, o) {
  o = o || {}; const i = Math.min(7, Math.floor(s)), t = s - i;
  if (t < 1e-6) return perfKey(KEYS_PHYS[i], M, o);
  if (s > 3 && s < 6) return perfKey(KEYS_PHYS[4], M, Object.assign({}, o, { beta: betaAt(s) }));   // the bypass continuum is real
  const a = perfKey(KEYS_PHYS[i], M, o), b = perfKey(KEYS_PHYS[i + 1], M, o), r = Object.assign({}, t < 0.5 ? a : b);
  BLEND.forEach(k => { r[k] = lerp(a[k], b[k], t); }); r.tsfc = r.Fs > 1 ? r.f / r.Fs : Infinity; return r;
}
const thrustKN = (s, M, o) => perfAt(s, M, o).Fs * coreFlow(M) / 1000;

// take-off noise relative to a turbojet with the same core, dB (jet-noise rule of thumb + a floor for fan or propeller noise)
function noiseDb(s, o) {
  const p = perfAt(s, 0, Object.assign({ load: 'rotor' }, o)), ref = perfKey(KEYS_PHYS[6], 0, { core: (o || {}).core });
  if (!(p.Fs > 0)) return null;
  const jet = 60 * Math.log10(Math.max(p.Vj, 20) / ref.Vj) + (o && o.reheat ? 12 : 0);
  const floor = s < 0.5 ? -25 : s < 1.5 ? -27 : s < 2.5 ? -30 : -33;
  return 10 * Math.log10(Math.pow(10, jet / 10) + Math.pow(10, floor / 10));
}
// size and weight for a given sea-level core flow mc (kg/s). Rules of thumb, "about".
function diaM(s, mc) { const b = betaAt(s), k = s < 1.5 ? 0.17 : s < 2.5 ? 0.093 : 0.086; return k * Math.sqrt(mc * (1 + b)); }
function weightKg(s, mc) { if (s >= 6.5) return 12 * mc; const b = betaAt(s), k = s < 2.5 ? 2.2 : 6; return mc * (25 + k * Math.pow(1 + b, 0.75)); }
// ===== end of model =====
```

### 6.3 What each UI number is

| UI label | Expression | Format |
|---|---|---|
| Jet speed | `perfAt(s, M, o).Vj × 3.6` | km/h, rounded to 10 |
| Fuel per push (vs turbojet) | `tsfc(s) / tsfc(6)` at the same Mach and core | "58%" and "42% less fuel" |
| Push per kg of fuel | `ppf / 1000` | "61 kN·s" (one kilogram of fuel buys 61 kN of push for one second) |
| Fuel energy turned into flight | `etaO × 100` | "34%"; shown only for M ≥ 0.15 |
| Wasted in the wake | `(1 − etaP) × 100` | "25%" |
| Bypass ratio | `betaAt(s)` for 3 ≤ s ≤ 6; "about 40" at K2, "about 60" at K1 (written "air handled per kg of core air") | one decimal below 10 |
| Fan's share of the thrust | `share × 100` | "90%" |
| Thrust | `thrustKN(s, M, o)` | kN, 3 significant figures |
| Shaft power | `shaftkW × coreFlow(M) / 1000` | MW, one decimal |
| Take-off noise | `noiseDb(s, o)` | "−29 dB vs turbojet"; "not applicable" when null |
| Size of the front | `diaM(s, 50)` | "1.9 m across" (the Studio passes the sized core flow instead of 50) |
| Compressor exit | `T3 − 273` | °C |
| Effective pressure ratio | `oprEff` | "40 : 1"; at high Mach this falls by itself (the model protects the compressor), which lesson a7 points at |
| Jet temperature (ribbon and rail colour) | `Tjet − 273` (mean of both streams), `Tcore − 273` (core plume) | °C |
| Air temperature after ramming | `atmos(M).T × (1 + 0.2 M²) − 273` | °C |

Rail curve: `y_k = perfKey(K_k, M, {core, load: 'rotor'}).ppf` for k = 0..8, normalised by the largest. (The turboshaft is charted with a helicopter rotor on its shaft so that it has a thrust to compare; with any other load its node is dashed and its value zero.)

### 6.4 Behaviours the learner will meet (and lessons rely on)

- Parked (Mach 0): overall efficiency is zero for every engine; the rotor and the propeller give the most push per kg of fuel; ramjet and scramjet give nothing.
- Winners by speed with today's core: Mach 0.25 and 0.45 turboprop; Mach 0.8 open fan, then geared fan, then turbofan; turbofan overtakes turboprop at about Mach 0.61; low-bypass overtakes turbofan at about Mach 1.04; turbojet overtakes low-bypass at about Mach 1.5; ramjet overtakes turbojet at about Mach 3.2; scramjet overtakes ramjet at about Mach 5.7.
- A turbojet's overall efficiency rises with speed to a peak of about 39% near Mach 2.2, then falls as the compressor has less and less it is allowed to do (effective pressure ratio 22 at Mach 2, 3.6 at Mach 3.2, 1.2 at Mach 4).
- Within the ducted family at Mach 0.8, fuel per push keeps falling as bypass rises but with shrinking returns (28.4 mg/N·s at bypass 0; 17.8 at 5; 16.4 at 8.6; 15.8 at 12; 15.3 at 22) while the front grows as √(1 + bypass). Past Mach 0.9 the drag of a fat nacelle takes it all back: the best bypass ratio is about 11 at Mach 0.9, 5 at Mach 1.0, below 1 by Mach 1.2.
- Reheat (low-bypass, parked): thrust × 1.45, fuel flow × 3.1.

### 6.5 Check values

`selfTest` must reproduce every row to ±1% (or ±0.002 for efficiencies). Columns: jet speed, thrust per kg/s of core air, fuel per unit thrust, propulsive and overall efficiency, push per kg of fuel, compressor-exit temperature, mean jet temperature, thrust for the 50 kg/s core.

| s | Mach | options | Vj m/s | Fs N·s/kg | tsfc mg/N·s | etaP | etaO | ppf kN·s/kg | T3 K | Tjet K | thrust kN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6 | 0 | {} | 945 | 945 | 21.62 | 0.000 | 0.000 | 46.3 | 826 | 718 | 47.2 |
| 6 | 0.8 | {} | 1066 | 822 | 28.38 | 0.363 | 0.194 | 35.2 | 702 | 677 | 15.2 |
| 4 | 0 | {} | 285 | 2734 | 7.47 | 0.000 | 0.000 | 133.9 | 826 | 333 | 136.7 |
| 4 | 0.25 | {} | 306 | 2122 | 10.22 | 0.422 | 0.186 | 97.9 | 772 | 313 | 71.8 |
| 4 | 0.8 | {} | 393 | 1421 | 16.41 | 0.751 | 0.335 | 60.9 | 702 | 265 | 26.2 |
| 3 | 0.8 | {} | 358 | 1474 | 15.82 | 0.795 | 0.347 | 63.2 | 702 | 252 | 27.2 |
| 2 | 0.8 | {} | 278 | 1655 | 14.09 | 0.920 | 0.390 | 71.0 | 702 | 228 | 30.6 |
| 1 | 0 | {} | 110 | 6691 | 3.05 | 0.000 | 0.000 | 327.7 | 826 | 295 | 334.5 |
| 1 | 0.45 | {} | 183 | 2492 | 9.00 | 0.873 | 0.367 | 111.1 | 741 | 256 | 65.1 |
| 1 | 0.8 | {} | 247 | 605 | 38.54 | 0.978 | 0.143 | 25.9 | 702 | 225 | 11.2 |
| 5 | 0 | {} | 701 | 1192 | 17.13 | 0.000 | 0.000 | 58.4 | 826 | 541 | 59.6 |
| 5 | 0 | {"reheat":true} | 1017 | 1729 | 37.09 | 0.000 | 0.000 | 27.0 | 826 | 2000 | 86.4 |
| 5 | 1.6 | {} | 853 | 555 | 31.94 | 0.713 | 0.344 | 31.3 | 941 | 395 | 23.8 |
| 5 | 2 | {"reheat":true} | 1336 | 1152 | 53.14 | 0.613 | 0.258 | 18.8 | 950 | 2000 | 51.2 |
| 6 | 2 | {} | 1121 | 498 | 35.22 | 0.690 | 0.390 | 28.4 | 950 | 516 | 22.1 |
| 6 | 3.2 | {} | 1269 | 272 | 64.49 | 0.854 | 0.341 | 15.5 | 950 | 610 | 19.4 |
| 7 | 0 | {} | 0 | 0 | inf | 0.000 | 0.000 | 0.0 | 288 | 2300 | 0.0 |
| 7 | 3.2 | {} | 1577 | 604 | 63.46 | 0.749 | 0.346 | 15.8 | 661 | 1063 | 43.0 |
| 7 | 5 | {} | 1806 | 286 | 81.65 | 0.899 | 0.421 | 12.2 | 1302 | 676 | 41.7 |
| 8 | 5 | {} | 1823 | 302 | 143.95 | 0.895 | 0.239 | 6.9 | 837 | 1511 | 44.2 |
| 8 | 7 | {} | 2383 | 254 | 145.10 | 0.929 | 0.331 | 6.9 | 1122 | 1095 | 51.6 |
| 0 | 0 | {"load":"rotor"} | 33 | 20060 | 1.02 | 0.000 | 0.000 | 982.3 | 826 | 289 | 1003.0 |
| 4.5 | 0.8 | {} | 542 | 1203 | 19.38 | 0.607 | 0.283 | 51.6 | 702 | 331 | 22.2 |
| 5.5 | 0.8 | {} | 924 | 886 | 26.31 | 0.407 | 0.209 | 38.0 | 702 | 570 | 16.4 |
| 3.5 | 0.8 | {} | 374 | 1450 | 16.09 | 0.774 | 0.342 | 62.2 | 702 | 258 | 26.8 |
| 6 | 0.8 | {"core":"1958"} | 757 | 513 | 29.46 | 0.476 | 0.186 | 33.9 | 504 | 606 | 9.5 |
| 4 | 0.8 | {"core":"1970"} | 367 | 1173 | 17.80 | 0.784 | 0.309 | 56.2 | 607 | 265 | 21.7 |
| 6 | 0 | {"core":"1944"} | 474 | 474 | 32.17 | 0.000 | 0.000 | 31.1 | 398 | 828 | 23.7 |
More check values: `betaAt` at s = 3, 3.5, 4, 4.5, 5, 5.5, 6 → 12.00, 10.17, 8.60, 3.04, 0.70, 0.30, 0. `noiseDb` at s = 0..6 → −25.0, −27.0, −30.0, −31.0, −29.0, −7.7, 0.0; low-bypass with reheat +13.9. `delta` at Mach 0, 0.25, 0.45, 0.8, 1.6, 2, 3.2, 6 → 1.000, 0.676, 0.522, 0.369, 0.856, 0.889, 1.426, 3.618. Turboshaft parked, today's core: 366 kW per kg/s, 201 g/kWh (41.7% to the shaft). `diaM(4, 50)` = 1.88 m; `diaM(3, 50)` = 2.19 m; `weightKg(4, 50)` = 2,886 kg; `weightKg(6, 50)` = 1,550 kg.

**How close is the napkin?** Shown in lesson a9 and the Compare view as "our napkin against the real engine". Static = sea level, parked; cruise = Mach 0.8. Units lb/(lbf·h), the unit the published figures use (1 lb/(lbf·h) = 28.33 mg/N·s). Real figures are rounded published values and all carry "about" (§12).

| Era preset (`perfKey(KEYS_PHYS[4], M, {beta, core:{opr, T4, k}})`) | opr | T4 (K) | k | beta | Napkin static | Real static (about) | Napkin cruise | Real cruise (about) |
|---|---|---|---|---|---|---|---|---|
| Jumo 004B, 1944 | 3.1 | 1,050 | 0.62 | 0 | 1.14 | 1.4 | 1.60 | n/a |
| JT3C, 1958 | 12.5 | 1,150 | 0.70 | 0 | 0.72 | 0.77 | 1.04 | 0.9 |
| JT3D, 1961 | 13.5 | 1,200 | 0.72 | 1.4 | 0.49 | 0.53 | 0.84 | 0.8 |
| JT9D, 1970 | 24 | 1,500 | 0.75 | 5 | 0.34 | 0.35 | 0.67 | 0.63 |
| CFM56-5B, 1990s | 30 | 1,600 | 0.77 | 5.7 | 0.32 | 0.34 | 0.63 | 0.60 |
| GE90, 1995 | 40 | 1,700 | 0.78 | 8.4 | 0.27 | 0.30 | 0.58 | 0.55 |
| LEAP-1A, 2016 | 40 | 1,750 | 0.79 | 11 | 0.24 | 0.27 | 0.56 | 0.53 |
| GE9X, 2020 | 60 | 1,850 | 0.80 | 10 | 0.24 | n/a | 0.54 | 0.50 |

### 6.6 Station values for the pins (lesson a3)

Total temperature and total pressure (as a multiple of ambient) shown when a pin is selected, parked at sea level with today's core unless stated. These are rounded teaching values consistent with One Breath's readouts (15, 50, 600, 1,600, 650, 550 °C; 1, 1.5, 40, 38, 1.4, 1 ×); every one is displayed with "about".

| Station | Turbofan (K4), also K1 to K3 core | Turbojet (K6) | Low-bypass (K5), reheat off / on | Ramjet (K7) at Mach 3.2 |
|---|---|---|---|---|
| 0 | 15 °C, 1× | 15 °C, 1× | 15 °C, 1× | −56 °C static; 390 °C total, 49× total |
| 1, 2 | 15 °C, 1× | 15 °C, 1× | 15 °C, 1× | 390 °C, about 38× (the intake's shocks lose about a fifth) |
| 13 | 50 °C, 1.5× | none | 155 °C, 3.5× | none |
| 25 | 105 °C, 2.2× | none | 155 °C, 3.5× | none |
| 3 | 600 °C, 40× | 600 °C, 40× | 600 °C, 40× | none |
| 4 | 1,600 °C, 38× | 1,600 °C, 38× | 1,600 °C, 38× | 2,000 °C, about 36× |
| 45 | 1,170 °C, 12× | none | 1,170 °C, 12× | none |
| 5 | 650 °C, 1.4× (K0, K1: 560 °C, 1.05×) | 1,090 °C, 9× | 900 °C, 3.4× | none |
| 7 | none | none | 600 °C / 1,730 °C, 3.3× / 3.1× | none |
| 8, 9 | 550 °C static at exit, 1× | 510 °C static at exit, 1×, leaving at about 1,000 m/s | 280 °C / 1,100 °C static at exit | about 750 °C static at exit, leaving at about 1,600 m/s |
| 18 | 50 °C, 1.5× → 1× at exit | none | none | none |

The pairing of the turbofan and turbojet columns at stations 4 and 5 is the heart of lesson a5: same fire at station 4, but the turbojet's gas reaches station 5 still at 9 atmospheres and 1,090 °C with nothing left to do but leave fast, whereas the turbofan's low-pressure turbine has taken it down to 1.4 atmospheres and 650 °C and sent the difference forward to the fan.

---

## 7. Teaching content: conventions

### 7.1 Voice and structure

Final copy follows. Use it verbatim (fix only typos). Every lesson has the README's seven parts in order. Level tags on parts drive the Depth filter (§2.3): unless a lesson says otherwise, Hook, Intuition, In the engine and Try it carry the lesson's own level; The maths is one level above it (minimum Intermediate); Go deeper is split into a Graduate block and a PhD block; Check yourself carries the lesson's level, with one question marked "stretch" at the level above.

Stage captions use the Hook and Intuition text. Where the Intuition has more than one paragraph, the stage caption shows the first paragraph and the rest appears in the Notebook.

Numbers quoted with "about" must keep it. Sources are cited inline as short keys, resolved in §7.3.

### 7.2 This module's everyday table (README §2 asks each module for one)

| Concept | Everyday hook |
|---|---|
| a1 Thrust | An untied balloon; throwing a heavy bag off a skateboard |
| a2 Anatomy | A bicycle pump, a match and a pinwheel, joined in a row |
| a3 Station numbers | Platform numbers at a railway station; a postcode |
| a4 Turbojet | A garden hose with your thumb over the end |
| a5 Turbofan | A big oar against a teaspoon; a desk fan against a hair dryer |
| a6 Turboprop, turboshaft | A ceiling fan: huge, slow, quiet, and it moves the whole room |
| a7 Ramjet, scramjet | Your hand out of a car window; lighting a match in a hurricane |
| a8 APU, industrial | The generator in a food truck; the same car engine sold in a van, a boat and a pump |
| a9 History | Steam train to bullet train inside one lifetime |
| a10 Families | Choosing between a city car, an estate and a sports car |
| a11 Spools and gears | Bicycle gears: legs and wheel each at their own best speed |
| a12 Afterburning | A sprinter against a marathon runner; pouring petrol on a barbecue |
| a13 Cutaways | Taking the back off a clock |

### 7.3 Sources (short keys used in the lessons)

| Key | Source |
|---|---|
| RR | Rolls-Royce plc, *The Jet Engine*, 5th ed. (2005; Wiley reprint 2015) |
| Cumpsty | N. Cumpsty and A. Heyes, *Jet Propulsion*, 3rd ed., Cambridge University Press (2015) |
| Kerrebrock | J. L. Kerrebrock, *Aircraft Engines and Gas Turbines*, 2nd ed., MIT Press (1992) |
| SCR | H. Saravanamuttoo, G. Rogers, H. Cohen, P. Straznicky, A. Nix, *Gas Turbine Theory*, 7th ed., Pearson (2017) |
| Mattingly | J. D. Mattingly and K. M. Boyer, *Elements of Propulsion: Gas Turbines and Rockets*, 2nd ed., AIAA (2016) |
| H&P | P. G. Hill and C. R. Peterson, *Mechanics and Thermodynamics of Propulsion*, 2nd ed., Addison-Wesley (1992) |
| Heiser | W. H. Heiser and D. T. Pratt, *Hypersonic Airbreathing Propulsion*, AIAA (1994) |
| Walsh | P. P. Walsh and P. Fletcher, *Gas Turbine Performance*, 2nd ed., Blackwell (2004) |
| Whittle | F. Whittle, *Jet: The Story of a Pioneer*, Frederick Muller (1953); and "The early history of the Whittle jet propulsion gas turbine", Proc. IMechE 152 (1945) |
| Golley | J. Golley, *Whittle: The True Story*, Airlife (1987) |
| Ohain | H. von Ohain, "The evolution and future of aeropropulsion systems", in *The Jet Age: Forty Years of Jet Aviation*, Smithsonian (1979) |
| Conner | M. Conner, *Hans von Ohain: Elegance in Flight*, AIAA (2001) |
| StPeter | J. St. Peter, *The History of Aircraft Gas Turbine Engine Development in the United States*, IGTI/ASME (1999) |
| Gunston | B. Gunston, *The Development of Jet and Turbine Aero Engines*, 4th ed., PSL (2006) |
| Koff | B. L. Koff, "Gas turbine technology evolution: a designer's perspective", J. Propulsion and Power 20(4), 2004 |
| Epstein | A. H. Epstein, "Aeropropulsion for commercial aviation in the twenty-first century and research directions needed", AIAA Journal 52(5), 2014 |
| Guha | A. Guha, "Optimum fan pressure ratio for bypass engines with separate or mixed exhaust streams", J. Propulsion and Power 17(5), 2001 |
| Lighthill | M. J. Lighthill, "On sound generated aerodynamically. I. General theory", Proc. Royal Society A 211 (1952) |
| Kurzke | J. Kurzke and I. Halliwell, *Propulsion and Power: An Exploration of Gas Turbine Performance Modeling*, Springer (2018) |
| ARP755 | SAE Aerospace Recommended Practice ARP755, *Aircraft Propulsion System Performance Station Designation* |
| TCDS | EASA and FAA type-certificate data sheets for the named engine (EASA.E.110 LEAP-1A; EASA.E.093 PW1100G-JM; EASA.E.111 Trent XWB; FAA E00095EN GE9X) |
| Maker | The manufacturer's published product page or fact sheet for the named engine |

---

## 8. The lessons (final copy)

Each lesson lists: **Stage** (what the engine does on arrival), then the seven parts. "Feedback" lines are shown in the challenge slot.

### 8.1 a1 · Push air back, go forward · Beginner

**Stage.** Dial at Turbojet, lever Parked, pose `whole`. Shells at 25% opacity ("ghost") so the air is the subject. A dashed box is drawn around the engine in screen space (SVG overlay, 1 px dashed `--ink-2`) with an arrow in at the front labelled "air in" and an arrow out at the back labelled "air out, faster". Readouts: **Thrust** (kN), **Jet speed** (km/h). The challenge's two sliders appear in the caption under the readouts (wide, pane) or in the sheet (phone).

**Hook.** *Blow up a balloon, don't tie it, and let go. The air rushes out one way and the balloon shoots off the other. It isn't pushing against anything behind it; it would work just as well in space. You have just run a jet engine.*

**Intuition.** Thrust is a trade: you shove air backwards and the air shoves you forwards just as hard. That is Newton's third law, and it is the whole secret.

So an engine has exactly two ways to push harder: grab **more air** each second, or throw it backwards **faster**. Stand on a skateboard and throw a heavy bag gently, or a tennis ball as hard as you can: either way you roll backwards. Every engine in this module is a different answer to one question: lots of air thrown gently, or a little air thrown hard?

**In the engine.** Draw a box around the engine and ignore everything inside it. Air walks in the front at flight speed and leaves the back faster. Nothing else matters for thrust: not the blades, not the fire. A CFM56 on a Boeing 737 swallows about 350 kg of air every second at take-off (roughly a squash court full) and sends it out about 1,200 km/h faster than it came in. That alone lifts 12 tonnes.

**The maths.** (Intermediate)
1. Force is how fast you change momentum. Momentum is mass times velocity.
   `F = d(m·v)/dt`
2. In a steady stream, "mass per second" is the mass flow ṁ (kg/s). Each kilogram arrives at flight speed V0 and leaves at jet speed Vj.
   `F = ṁ · (Vj − V0)`
   Thrust is air per second times how much faster it leaves than it arrived. Parked, V0 = 0 and it is simply ṁ·Vj.
3. The full version adds two small terms: the fuel you added (about 2% more mass) and any leftover pressure pushing on the nozzle exit of area Ae.
   `F = (ṁ + ṁf)·Vj − ṁ·V0 + (pe − p0)·Ae`
   For an airliner nozzle the pressure term is close to zero, so step 2 is nearly the whole truth.
4. Pushing air costs power. The power you put into the jet is the kinetic energy you give it each second.
   `P = ½ · ṁ · (Vj² − V0²)`
   Thrust grows with Vj, but its cost grows with Vj². That one line is why this module exists.

*Worked example: CFM56-7B27 at take-off (Maker; airflow about).* Thrust 121 kN, air about 355 kg/s, parked.
`Vj = F / ṁ = 121,000 / 355 ≈ 340 m/s` (about 1,230 km/h). Power in the jet: `½ × 355 × 340² ≈ 21 MW`.
Now make the same 121 kN the turbojet way, with only 100 kg/s: `Vj = 1,210 m/s`, power `½ × 100 × 1,210² ≈ 73 MW`. Same push, three and a half times the power, and so three and a half times the fuel.
*And the balloon:* a 30 cm party balloon holds about 17 g of air and empties in about a second at roughly 15 m/s. `F ≈ 0.017 × 15 ≈ 0.25 N`, the weight of an AA battery.

**Try it: two ways to make 100 kN.** Two sliders: *Air per second* (20 to 600 kg/s, step 5, start 80) and *Jet speed* (50 to 1,200 m/s, step 10, start 400). Parked. Live outputs: Thrust = ṁ·Vj (kN) in the first readout; "Power in the jet" = ½ṁVj² (MW) as a third small readout. On the stage the ribbon count is `8 + 40·ṁ/600` and ribbon speed follows `Vj`.
- Step 1 goal: thrust between 97 and 103 kN. Progress line: "Thrust {F} kN. Aim for 100." Feedback on success: "100 kN. You are throwing {ṁ} kg of air a second at {Vj·3.6} km/h, and it costs {P} MW."
- Step 2 goal: thrust 97 to 103 kN **and** power below 25 MW (needs about 200 kg/s or more). Progress line: "Now make 100 kN again, but spend less than 25 MW. Currently {P} MW." Feedback on success: "Same push for {P1/P2, one decimal} times less power. You moved more air and moved it gently. Remember this: it is the reason airliner engines are enormous."
- If the learner sits at high jet speed for more than 8 s in step 2, hint: "Thrust is air × speed. Power is air × speed × speed. Which slider is cheaper to turn up?"
- Completion writes `a1` to `jet-arch-try`.

**Go deeper.**
*Graduate.* The thrust equation is the momentum theorem applied to a control volume whose inlet plane is far upstream. Splitting it at the nozzle exit gives gross thrust `Fg = ṁ·Vj + (pe − p0)·Ae` and ram drag `ṁ·V0`; net thrust is the difference of two large numbers at cruise, which is why a 1% error in nozzle coefficient becomes a 3% error in net thrust on a high-bypass engine. The stream tube entering the engine is not the size of the intake: at take-off it is larger (the engine sucks), at cruise smaller (it spills), and the pressure forces on the outside of that stream tube are the "pre-entry" or additive drag that thrust accounting has to book somewhere. Read: H&P ch. 5; Kerrebrock ch. 1; Cumpsty ch. 3; MIDAP Study Group, *Guide to In-Flight Thrust Measurement of Turbojets and Fan Engines*, AGARDograph 237 (1979).
*PhD.* Once the engine is buried in the airframe and swallows its boundary layer, "thrust" and "drag" stop being separable and the bookkeeping has to change from forces to power. Read: M. Drela, "Power balance in aerodynamic flows", AIAA Journal 47(7), 2009; D. K. Hall et al., "Boundary layer ingestion propulsion benefit for transport aircraft", J. Propulsion and Power 33(5), 2017. Open question: a thrust definition that stays useful for distributed and boundary-layer-ingesting propulsors (links to module N).

**Check yourself.**
1. A rocket works in the vacuum of space. What does that tell you about a jet's thrust?
   - A. Jets push against the air behind them, so they are different from rockets. *Not quite: nothing behind the engine is being pushed on. If it were, a rocket could not work in vacuum.*
   - **B. Thrust comes from throwing mass backwards, not from pushing on anything.** *Right: the reaction to accelerating the exhaust is the thrust, wherever you are.*
   - C. Thrust needs air pressure at the nozzle. *Not quite: leftover nozzle pressure is a small extra term, usually near zero for an airliner.*
2. An engine passes 200 kg of air a second and speeds it up by 300 m/s. Thrust?
   - A. 500 N. *Not quite: you added the numbers. Thrust is the product.*
   - **B. 60 kN.** *Right: 200 × 300 = 60,000 N.*
   - C. 9 MW. *Not quite: that is the jet's power when parked (½ × 200 × 300²), not the force.*
3. Two engines make the same thrust parked. A moves 100 kg/s, B moves 400 kg/s. Which burns less fuel?
   - A. A, because it handles less air. *Not quite: A must throw its air four times faster, and the energy cost goes with speed squared.*
   - **B. B, by a factor of about four.** *Right: same ṁ·Vj, but B's ½ṁVj² is a quarter of A's.*
   - C. The same: equal thrust means equal power. *Not quite: force and power are different things. That difference is this whole module.*
4. (stretch) At cruise an engine's gross thrust is 100 kN and its ram drag is 75 kN. A 1% error in measuring gross thrust is what error in net thrust?
   - A. 1%. *Not quite: the error is 1 kN, but it is 1 kN out of a net of only 25.*
   - **B. 4%.** *Right: 1 kN on 25 kN. Net thrust is a small difference of big numbers, which is why in-flight thrust is so hard to measure.*
   - C. 0.25%. *Not quite: dividing the wrong way round.*

### 8.2 a2 · Suck, squeeze, burn, blow · Beginner

**Stage.** Dial at Turbojet, lever Parked, shells solid again. Five steps with step dots labelled Suck, Squeeze, Burn, Turn, Blow; poses `intake`, `compressor`, `combustor`, `turbine`, `nozzle`. Readouts per step: **Air temperature**, **Pressure** (15 °C, 1×; 600 °C, 40×; 1,600 °C, 38×; 1,090 °C, 9×; 510 °C, 1× and "leaving at about 3,600 km/h"), all "about". Before step 1, the ordering game below.

**Hook.** *Pump up a bicycle tyre and the pump gets hot: you have squeezed air. Strike a match in that hot air and it gets far hotter and tries to burst out. Hold a pinwheel in the blast and it spins. Join those three in a row, let the pinwheel drive the pump, and you have built a jet engine.*

**Intuition.** A gas turbine does four things to air, one after another, each in its own place: it sucks it in, squeezes it, burns fuel in it, and lets it blow out. A car engine does the same four things one at a time in one cylinder. The jet does all four at once, continuously, which is why it runs so smoothly and makes so much power for its size.

Here is the clever part. The hot gas rushing out spins a turbine, and the turbine is bolted to the same shaft as the compressor. So the engine squeezes its own air. Whatever energy is left after paying that bill is yours to use.

**In the engine.** Five parts, front to back.
- **Intake.** Slows and smooths the air so the first blades meet it cleanly.
- **Compressor.** Rows of small spinning wings, each row squeezing a little more. Watch the blades get shorter: the same air needs less room as it is packed tighter. By the last row it is at about 40 atmospheres and 600 °C, without a drop of fuel burned.
- **Combustor.** A ring-shaped furnace. Fuel is sprayed in and burns at about 1,600 °C, hotter than the melting point of the metal around it (module H explains how the metal survives).
- **Turbine.** Rows of spinning wings that work in reverse: the gas pushes them. They take out just enough energy to drive the compressor.
- **Nozzle.** A narrowing pipe that turns the leftover pressure into speed. In our turbojet the gas arrives at about 9 atmospheres and leaves at about 3,600 km/h.

**The maths.** (Intermediate)
1. Squeezing air takes work, and the work shows up as temperature rise. For each kilogram, work = heat capacity × temperature rise. Air's heat capacity cp is about 1.0 kJ per kg per degree.
   `w_comp = cp · (T3 − T2)`
2. The combustor adds heat the same way.
   `q = cp · (T4 − T3)`
3. The turbine gives work back as the gas cools through it.
   `w_turb = cp · (T4 − T5)`
4. The turbine and compressor share a shaft, so their work must balance.
   `w_turb = w_comp`
   Here is why anything is left over: for the same pressure ratio, hot gas gives up more work than cold air took. The turbine handles 1,600 °C gas, the compressor 15 °C air, so the turbine can repay the compressor by expanding only part of the way. The rest of the expansion is free to make thrust.

*Worked example: our core (One Breath's numbers; cp about 1.0 for air and 1.15 kJ/kg·K for hot gas).*
Compressor: `1.0 × (600 − 15) ≈ 590 kJ` for every kilogram. At 50 kg/s that is about **29 MW**, or the output of about forty Formula 1 cars, just to squeeze the air.
Combustor: `1.15 × (1,600 − 600) ≈ 1,150 kJ/kg`, about 57 MW of heat.
Turbine: to repay 590 kJ it cools the gas by `590 / 1.15 ≈ 510 °C`, from 1,600 to about 1,090 °C, using up roughly three-quarters of the pressure. What remains, 9 atmospheres at 1,090 °C, is the prize.

**Try it: put the engine in order, then find its heart.**
- Part 1 (before the tour starts): five shuffled chips, "Squeeze", "Blow", "Suck", "Turn the shaft", "Burn". Drag (or tap in order) into five slots drawn along the engine's axis. Wrong placements shake once and return; after two misses on the same chip, its slot pulses. Feedback on completion: "Suck, squeeze, burn, turn, blow. Engineers usually leave out the 'turn', but it's the trick that makes the rest possible."
- Part 2 (after step 4): "Tap the part that powers the compressor." Picking on the model (or the 2D section). Turbine: "Yes. In this engine well over half of everything the turbine makes goes straight back down the shaft to the compressor." Combustor: "That's where the energy enters, but fire can't turn a shaft. Something has to catch the blast." Anything else: "Follow the shaft from the compressor backwards. What's on the other end?"
- Completion writes `a2`.

**Go deeper.**
*Graduate.* This is the Brayton cycle: two constant-pressure legs joined by a compression and an expansion. With ideal components its thermal efficiency depends on pressure ratio alone, `η = 1 − r^(−(γ−1)/γ)`: 40% at r = 6, 51% at 12, 65% at 40. Turbine entry temperature does not appear in that formula, but it sets how much work each kilogram of air delivers (specific work peaks where the compression temperature ratio equals √(T4/T2)) and, with real component losses, it decides whether there is any net work at all: Whittle's first engines ran at a pressure ratio near 4 with compressor efficiency below 80%, on the edge of not self-sustaining. Read: SCR ch. 2 and 3; Kerrebrock ch. 2; Cumpsty ch. 4.
*PhD.* The simple cycle is not the last word: intercooling, recuperation, inter-turbine burning and pressure-gain (constant-volume) combustion all attack the cycle itself rather than the components. Read: Kurzke ch. on cycle variants; F. K. Lu and E. M. Braun, "Rotating detonation wave propulsion: experimental challenges, modeling, and engine concepts", J. Propulsion and Power 30(5), 2014 (and module N) for the open question of whether pressure-gain combustion survives contact with a real turbine.

**Check yourself.**
1. Why do compressor blades get shorter towards the back?
   - A. To save weight. *Not quite: it saves weight, but that isn't why.*
   - **B. The air has been squeezed, so the same mass fits through a smaller passage.** *Right: at 40 atmospheres the air is far denser than at the front.*
   - C. Because the air is slowing down. *Not quite: its speed through the compressor stays roughly constant; that is exactly why the passage must shrink.*
2. What drives the compressor?
   - A. An electric motor. *Not quite: only for a few seconds at start-up, to get things turning.*
   - B. The burning fuel pushing on it directly. *Not quite: the fire is behind the compressor and pushes on nothing; the turbine catches its energy.*
   - **C. The turbine, through the shaft.** *Right: the engine squeezes its own air with part of its own exhaust energy.*
3. Compressor exit air is about 600 °C before any fuel is burned. Where did the heat come from?
   - **A. From the work of squeezing it.** *Right: like the bicycle pump, only forty times over.*
   - B. From the combustor behind it leaking heat forward. *Not quite: the flow sweeps heat backwards; almost none travels upstream.*
   - C. From friction with the blades. *Not quite: friction adds a little, but an ideal frictionless compressor would still deliver air at about 550 °C.*
4. (stretch) Ideal Brayton efficiency depends only on pressure ratio. Why, then, have engineers fought for hotter turbines for 80 years?
   - A. Hotter gas burns fuel more completely. *Not quite: combustion has been over 99% complete for decades.*
   - **B. Temperature sets how much useful work each kilogram of air gives, so a hotter engine is smaller and lighter, and with real losses hotter is also more efficient.** *Right: losses are a roughly fixed toll per kilogram of air; more work per kilogram makes the toll matter less.*
   - C. Hotter gas raises the pressure ratio. *Not quite: the compressor sets the pressure ratio; temperature is chosen separately.*

### 8.3 a4 · The turbojet: all fire, no finesse · Beginner

**Stage.** Dial at Turbojet, lever Parked but pulsing once, pose `whole`. Readouts: **Jet speed**, **Fuel energy turned into flight** (shows "0%" when parked). Scorecard visible.

**Hook.** *Put your thumb over the end of a garden hose. The water comes out thin, fast and far. That is a turbojet: every bit of air goes through the fire and leaves as one narrow, furious jet.*

**Intuition.** The turbojet is the simplest jet engine and the first to fly. All the air goes through the core, and all the leftover energy goes straight out of the nozzle as speed. The result is a jet leaving at more than 3,000 km/h.

That is wonderful if you are flying at 2,000 km/h. It is wasteful if you are doing 800. Think of jumping off a small boat: you go forward, but the boat shoots backwards and takes half your effort with it. A jet that leaves far faster than the aircraft flies is carrying energy away in the wake, energy you paid for in fuel and did not use.

Here is the surprise. Park the engine at the gate and run it flat out: its efficiency at moving the aircraft is exactly zero, because the aircraft is not moving. The faster a turbojet flies, the better it gets, right up to beyond twice the speed of sound.

**In the engine.** One shaft, one compressor, one turbine, one nozzle. Count three turbine stages in ours: all three exist only to turn the compressor. Early turbojets (Whittle's W.1, the Jumo 004 in the Me 262, the Avon, the J79, the JT3C on the first Boeing 707) all look like this. Concorde's Olympus 593 was the last great one, and at Mach 2 it turned about 43% of its fuel's energy into flight, a record for its day.

**The maths.** (Intermediate)
1. Useful power is thrust times flight speed.
   `P_useful = F · V0 = ṁ · (Vj − V0) · V0`
2. The power you gave the jet (lesson a1):
   `P_jet = ½ · ṁ · (Vj² − V0²)`
3. Divide. The mass flow cancels and so does a factor (Vj − V0).
   `η_prop = P_useful / P_jet = 2·V0 / (Vj + V0) = 2 / (1 + Vj/V0)`
   This is **propulsive efficiency**: how much of the jet's energy pushed the aircraft rather than stirring the sky. Only the ratio Vj/V0 matters. Jet twice as fast as the aircraft: 67%. Three times: 50%. Equal speeds: 100%, but then the thrust is zero. Real engines live in between.
4. Overall efficiency is two steps multiplied: fuel to jet power (thermal), then jet power to flight (propulsive).
   `η_overall = η_thermal × η_prop`

*Worked example 1: a Boeing 707's JT3C at cruise (about; StPeter, Gunston).* V0 ≈ 240 m/s (Mach 0.8), Vj ≈ 600 m/s. `η_prop = 2 / (1 + 600/240) = 57%`. With thermal efficiency near 33%, overall is about 19%: four-fifths of the fuel did nothing for the passengers.
*Worked example 2: Concorde's Olympus 593 at Mach 2 (about; Maker, Gunston).* V0 ≈ 590 m/s, Vj ≈ 1,000 m/s. `η_prop = 2 / (1 + 1,000/590) = 74%`. Flying at Mach 2 also rams the air to nearly eight times ambient pressure before the compressor touches it, lifting thermal efficiency to about 58%. Overall: about 43%. Same kind of engine, more than double the efficiency, purely because it flew faster.

**Try it: find the turbojet's favourite speed.** The learner pushes the lever. Progress line: "Fuel energy turned into flight: {etaO}%. Best so far: {max}% at Mach {M}." Goal: hold the lever within Mach 1.9 to 2.6 for 1 s after having visited both below Mach 0.5 and above Mach 3.
- Feedback: "There. Around Mach 2.2 this turbojet turns about 39% of its fuel into flight, better than it ever manages at airliner speeds. Faster than that and ramming alone makes the air so hot that the compressor has to back off. Keep that thought for the ramjet."
- If the lever is parked for more than 6 s: "Parked: 0%. Any engine holding an aircraft still is doing no useful work at all. Push the lever up."
- Completion writes `a4`.

**Go deeper.**
*Graduate.* Specific thrust (`F/ṁ`) and specific fuel consumption trade against each other through Vj: a turbojet maximises thrust per unit of frontal area, which is what a supersonic aircraft needs, at the cost of propulsive efficiency at low speed. Parametric analysis of the ideal turbojet shows an optimum compressor pressure ratio that falls as flight Mach number rises, because ram compression `(1 + 0.2 M²)^3.5` eats into the temperature budget between T2 and T4; by about Mach 3 to 3.5 the optimum compressor pressure ratio is 1, which is a ramjet. Read: Mattingly ch. 5 (ideal cycles) and ch. 7 (real); Kerrebrock ch. 2; H&P ch. 5.
*PhD.* Turbine-based combined cycles try to keep a turbojet useful to Mach 4 and beyond by pre-cooling the intake air (mass injection, or a heat exchanger as in Reaction Engines' SABRE pre-cooler work) or by bypassing the compressor as the J58 did. Read: Heiser ch. 9; R. Varvill and A. Bond, "A comparison of propulsion concepts for SSTO reusable launchers", JBIS 56 (2003).

**Check yourself.**
1. A turbojet is roaring at full power while the aircraft is held on the brakes. Its propulsive efficiency is:
   - **A. Zero.** *Right: useful power is thrust × speed, and speed is zero. All the fuel is going into noise and hot wind.*
   - B. About 50%. *Not quite: that would need the aircraft to move at a third of jet speed.*
   - C. 100%, because no energy is wasted on drag. *Not quite: nothing useful is being done at all.*
2. Jet speed 900 m/s, flight speed 300 m/s. Propulsive efficiency?
   - A. 33%. *Not quite: that's V0/Vj. The formula is 2/(1 + Vj/V0).*
   - **B. 50%.** *Right: 2/(1 + 3) = 0.5.*
   - C. 67%. *Not quite: that is the answer for a jet twice as fast as the aircraft, not three times.*
3. Why did turbojets suit Concorde but not the 747?
   - A. Turbojets are lighter. *Not quite: true, but not the reason.*
   - **B. At Mach 2 the aircraft nearly keeps up with the jet, so little energy is left in the wake; at Mach 0.85 most of it is.** *Right: it is all in Vj/V0.*
   - C. Turbojets cannot run at low altitude. *Not quite: they can; they are simply thirsty there.*
4. (stretch) Why does the best compressor pressure ratio fall as design flight speed rises?
   - A. Compressors stall at supersonic speed. *Not quite: the intake slows the air to subsonic speed before the compressor at any flight speed.*
   - **B. Ramming already squeezes and heats the air; with turbine temperature fixed, extra compression leaves less room to add fuel.** *Right: at Mach 3 the air arrives at about 330 °C and 37 times the outside pressure before any blade touches it.*
   - C. High pressure ratio makes the jet too slow. *Not quite: it changes thermal efficiency and specific work, not directly jet speed.*

### 8.4 a5 · The turbofan: a bigger, slower push · Beginner

**Stage.** Starts at Turbojet, lever at Airliner cruise (Mach 0.8), pose `whole`. The Dial handle pulses. Readouts: **Bypass ratio**, **Fan's share of the thrust**. Scorecard visible. The lesson's first act is the learner's own drag from Turbojet towards Turbofan.

**Hook.** *Row a boat with a teaspoon and you can thrash until you are exhausted. Row it with an oar and a few slow strokes send you gliding. Same arms. The oar simply moves more water, more gently.*

**Intuition.** A turbofan is a turbojet that has learned to share. Instead of blasting all its leftover energy out of the nozzle, it spends most of it turning a big fan at the front. The fan pushes a huge amount of cold air **around** the core. That air never sees the fire; it is simply nudged backwards.

The number that matters is the **bypass ratio**: kilograms of air going around the core for each kilogram going through it. The first turbofans in 1960 managed 0.3. A Boeing 747 in 1970 had 5. Today's engines reach 10 to 12.5.

Three things follow, and you can watch all three on the meters as you drag. The jet gets slower. The fuel needed for the same push drops by a third or more. And the noise falls off a cliff, because jet noise depends savagely on jet speed.

One more surprise: in a modern turbofan the fan makes 80 to 90% of the thrust. The fiery core that looks like "the engine" is really a power station for the fan.

**In the engine.** Look at what changed as you dragged. A second shaft appeared, running through the middle of the first, with the fan on the front and a new low-pressure turbine at the back: five extra turbine stages whose only job is to turn the fan. The hot jet got shorter and cooler, because those stages took its energy. And notice what did not change: the core. In fact, real cores have shrunk. A CFM LEAP makes more than twice the thrust of a 1958 JT3C while passing about half as much air through its core.

**The maths.** (Intermediate)
1. Take a fixed jet power P from the core (lesson a1, parked for simplicity) and spread it over a mass flow ṁ.
   `P = ½ · ṁ · Vj²   so   Vj = √(2P/ṁ)`
2. Thrust is ṁ·Vj. Substitute.
   `F = ṁ · √(2P/ṁ) = √(2 · P · ṁ)`
   **For the same power, thrust grows with the square root of the air you move.** Four times the air: twice the thrust, for free.
3. With bypass ratio B, total air is (1 + B) times the core air, and (if both streams leave at similar speeds) the fan's share of the thrust is
   `share ≈ B / (1 + B)`
   B = 5 gives 83%; B = 10 gives 91%.
4. Jet noise power rises roughly as the eighth power of jet speed (Lighthill). At fixed thrust that works out as about the sixth power, so halving the jet speed cuts jet noise by about 18 decibels: it sounds roughly a quarter as loud.
5. Why not bypass 100? Because the fan and its nacelle must be carried and pushed through the air. Diameter grows as √(1 + B); nacelle drag and weight grow with it; the undercarriage has to get longer. Somewhere the last 1% of fuel saved costs more than 1% in drag and weight.

*Worked example: one 20 MW core, two engines.* As a turbojet moving 50 kg/s: `F = √(2 × 20×10⁶ × 50) ≈ 45 kN`, jet at 890 m/s. As a turbofan moving 480 kg/s (bypass 8.6) with 86% of the power surviving the trip through turbine and fan: `F = √(2 × 17.2×10⁶ × 480) ≈ 128 kN`, jet at 270 m/s. Nearly three times the thrust from the same fire.
*And a real one (Maker; TCDS):* CFM LEAP-1A, bypass ratio 11, take-off thrust up to 143 kN, fan 1.98 m across. At cruise it burns about 15% less fuel than the CFM56 it replaced, which had a bypass ratio between 5 and 6.

**Try it: find the best bypass ratio, twice.**
- Step 1 (lever locked at Mach 0.8): "Drag the dial left from Turbojet. Find the place where a kilogram of fuel buys the most push, but stop at Geared fan: the engines beyond it have no nacelle, and they are the next lesson." Progress line: "Bypass {B}. Fuel per push {x}% of the turbojet's. Jet {Vj} km/h." Goal: handle within 3.0 ≤ s ≤ 3.6 for 1 s. Feedback: "Bypass about {B}: {100−x}% less fuel than the turbojet, {dB} dB quieter, and {share}% of the thrust now comes from cold air that never met the fire. Notice how flat the curve became: going from 8 to 12 saved far less than going from 0 to 5."
- Step 2 (lever animates to Mach 1.6): "Now you are a fighter at Mach 1.6. Find the best bypass ratio again." Goal: 5.2 ≤ s ≤ 6. Feedback: "Almost none. At this speed a fat nacelle costs more in drag than its fan earns in thrust, and the jet no longer needs slowing down: the aircraft has nearly caught it up. Bypass ratio is not 'the bigger the better'. It is matched to speed."
- Completion writes `a5`.

**Go deeper.**
*Graduate.* For a separate-jets turbofan the optimum split of core energy between the streams gives a cold-to-hot jet velocity ratio equal to the transfer efficiency (LP turbine efficiency × fan efficiency), about 0.8; the napkin model's "equal jet speeds" is the tidy version of that result. The designer really chooses **fan pressure ratio**: bypass ratio follows from it and the core's specific work. Lower fan pressure ratio means lower jet speed and higher propulsive efficiency, but also a fan that operates closer to its stall line at take-off (the nozzle unchokes), which is why very low pressure ratio fans need a variable-area nozzle or variable-pitch blades. Read: Cumpsty ch. 7 and 12; Guha; Kerrebrock ch. 2.
*PhD.* Where is the limit? Epstein lays out the remaining propulsive, thermal and transfer efficiency headroom and argues the installation (nacelle weight and drag, wing coupling) sets the practical optimum, which is why open rotors and boundary-layer ingestion keep returning. Fan noise, not jet noise, now dominates at approach. Read: Epstein; Lighthill; D. L. Huff, "Noise reduction technologies for turbofan engines", NASA TM-2007-214495; C. A. Hall and D. Crichton, "Engine design studies for a silent aircraft", J. Turbomachinery 129 (2007).

**Check yourself.**
1. Bypass ratio 9 means:
   - A. Nine-tenths of the fuel is saved. *Not quite: it is a ratio of air flows, not of fuel.*
   - **B. For every kilogram of air through the core, nine go around it.** *Right.*
   - C. The fan is nine times wider than the core. *Not quite: area, and so diameter, grows more slowly than that; about three times wider.*
2. The same core power is given to four times as much air. Parked, the thrust:
   - A. Stays the same. *Not quite: that would be true of power, not thrust.*
   - **B. Doubles.** *Right: F = √(2Pṁ), and √4 = 2.*
   - C. Quadruples. *Not quite: the air is four times as much but leaves at half the speed.*
3. Why are high-bypass engines so much quieter?
   - A. The nacelle blocks the sound. *Not quite: linings help with fan whine, but the big effect is elsewhere.*
   - **B. Their jets are much slower, and jet noise falls extremely steeply with jet speed.** *Right: roughly the eighth power of speed.*
   - C. They burn less fuel, so there is less combustion noise. *Not quite: combustion noise is a minor source.*
4. Why doesn't a fighter use a bypass ratio of 10?
   - **A. At supersonic speed the drag of a wide engine outweighs its benefit, and the jet has to be fast anyway.** *Right: bypass is matched to flight speed.*
   - B. Fans cannot survive high g. *Not quite: they can.*
   - C. High bypass engines cannot have afterburners. *Not quite: awkward, but that is a consequence, not the cause.*
5. (stretch) A designer lowers fan pressure ratio from 1.6 to 1.3 at the same thrust. Which is **not** a consequence?
   - A. The fan gets bigger. *This is a consequence: a gentler push needs more air.*
   - B. Propulsive efficiency rises. *This is a consequence: the jet is slower.*
   - **C. The core's thermal efficiency rises.** *Right, this does not follow: thermal efficiency belongs to the core's pressure ratio and temperature, not to the fan.*

### 8.5 a6 · Turboprops and turboshafts · Beginner

**Stage.** Dial animates from Geared fan through Open fan to Turboprop; lever at Turboprop cruise (Mach 0.45); pose `whole` (az 34). Readouts: **Shaft power** (MW), **Thrust from the propeller** (%; `share`, shown as "about 90%"). Scorecard visible. Step 2 moves the Dial to Turboshaft with the rotor load and pose `load`.

**Hook.** *A ceiling fan turns lazily and you barely hear it, yet it stirs all the air in the room. A hair dryer screams and moves a fraction as much. If the job is moving air cheaply, big and slow wins every time.*

**Intuition.** Keep going down the road the turbofan started. Make the fan even bigger, take its casing off, and slow it right down. You have a propeller, driven by the same kind of core through a gearbox. That is a **turboprop**. The core's turbines now take nearly all the energy out of the gas; the propeller makes about 90% of the thrust and the exhaust adds a small push.

Below about 600 km/h nothing beats it. A turboprop on a short hop burns roughly a third less fuel than a jet of the same size.

So why isn't every airliner a turboprop? Push the speed lever up and watch. A propeller's tips are already moving fast in a circle; add the aircraft's forward speed and the tips go supersonic long before the aircraft does. Shock waves form, the blades stop gripping the air, and the efficiency falls off a cliff around Mach 0.6 to 0.7.

Now take the propeller off altogether and connect the shaft to something else: a helicopter's rotor, a ship's propeller, a generator. That is a **turboshaft**. All fire, no jet. Its only product is a spinning shaft.

**In the engine.** Three things to spot. The **gearbox**: the turbine is happiest near 20,000 rpm and the propeller near 1,200, so a set of gears about the size of a bin lid steps the speed down about sixteen to one while passing a couple of thousand kilowatts. The **free power turbine**: on most of these engines the turbine that drives the propeller is not connected to the core's shaft at all, so the core can idle or race while the propeller holds a steady, quiet speed. And the **blades twisting** as you move the speed lever: the propeller coarsens its pitch as the aircraft speeds up, like changing up through gears. (We have kept the fire the same size across the whole dial so you can compare like with like. A real turboprop's core would fit in a car boot.)

**The maths.** (Intermediate)
1. A propeller is a disc that speeds air up a little. The same thrust and efficiency formulas apply.
   `F = ṁ · Δv        η_prop = 2 / (1 + Vj/V0)`
2. The air through the disc each second is density × disc area × speed through it.
   `ṁ ≈ ρ · A · (V0 + Δv/2)`
3. A turboprop's output is a shaft power, so its fuel use is quoted per kilowatt-hour, and its thrust follows from power, propeller efficiency and speed.
   `F = η_propeller · P_shaft / V0`
   Thrust falls as you go faster even at constant power. A jet's thrust falls much less. That is the other reason turboprops are slow.
4. Tip speed combines rotation and flight: `V_tip = √(V0² + (ω·R)²)`. Keep it below the speed of sound.

*Worked example: ATR 72-600 at cruise (about; Maker for the engine and propeller).* Speed 510 km/h (142 m/s) at 6 km, air density 0.66 kg/m³, propeller 3.93 m across (disc 12.1 m²), thrust about 7 kN per engine.
`ṁ ≈ 0.66 × 12.1 × 145 ≈ 1,160 kg/s`. More than a tonne of air a second through each propeller.
`Δv = F/ṁ = 7,000/1,160 ≈ 6 m/s`. The propeller speeds that air up by a gentle cycling pace.
Ideal `η_prop = 2/(1 + 148/142) ≈ 98%`. Real propellers lose about 10 to 12% to blade drag and swirl, landing near 87%. Compare the turbojet's 57%.
Tips: the propeller turns at 1,200 rpm, so `ω·R = 126 × 1.97 ≈ 247 m/s`; with flight speed, `√(142² + 247²) ≈ 285 m/s`, Mach 0.90 at that height. There is very little room to fly faster.

**Try it: find the cliff, then hover.**
- Step 1: "You are a turboprop at Mach 0.45. Push the speed lever up slowly and watch 'Push per kg of fuel'." A third small readout appears: "Blade-tip speed: Mach {tip}", from `√(V0² + 247²)/a`. Goal: reach Mach ≥ 0.72. Feedback: "There's the cliff. The tips passed the speed of sound near Mach 0.6 and the propeller lost its grip. Look at the rail: by Mach 0.61 the turbofan has overtaken it. This is why props own short, slow routes and fans own everything else."
- Step 2: "Now drag the dial to Shaft, and park." (Dial to 0, lever to 0.) The rotor load is on. Goal: s ≤ 0.1 and M ≤ 0.05. Feedback: "A helicopter rotor is the gentlest push of all: a vast disc of air moving down at about 120 km/h. Per kilogram of fuel it makes about three times the lift a propeller could and twenty times what a turbojet would. Nothing else can afford to hover."
- Completion writes `a6`.

**Go deeper.**
*Graduate.* Actuator-disc (Froude) theory gives the ideal efficiency above and the induced velocity at the disc as half the far-wake value; blade-element theory adds profile drag and swirl. Turboprop cycles favour moderate pressure ratio and a free power turbine; the split of expansion between power turbine and nozzle is optimised so the residual jet leaves at roughly flight speed divided by propeller efficiency. Small cores pay a scale penalty: tip clearances and blade heights do not shrink with the engine, so a 2 MW core cannot reach the pressure ratio or efficiency of a 20 MW one. This is why regional aircraft are not simply shrunken long-haul ones. Read: SCR ch. 3; H&P ch. 5; RR (propeller and turboprop chapters); Mattingly ch. 8.
*PhD.* The propfan work of the 1980s (NASA's Advanced Turboprop Project, the GE36 unducted fan flown in 1986) showed that thin, highly swept blades hold their efficiency to Mach 0.8. What stopped them was noise, blade-off containment and cheap fuel, not aerodynamics; CFM's RISE programme is the same bet with a single rotating row and modern acoustics. Read: R. D. Hager and D. Vrabel, *Advanced Turboprop Project*, NASA SP-495 (1988); D. E. Van Zante, "Progress in open rotor research: a U.S. perspective", ASME GT2015-42203; module N, concept n3.

**Check yourself.**
1. In a turboprop, most of the thrust comes from:
   - A. The hot exhaust. *Not quite: the turbines have taken nearly all its energy; it adds about a tenth.*
   - **B. The propeller.** *Right: about 90%.*
   - C. The gearbox. *Not quite: the gearbox only matches speeds; it makes no thrust.*
2. Why does a turboprop need a gearbox when most turbofans do not?
   - **A. A turbine wants to spin many times faster than a large propeller safely can.** *Right: about 20,000 rpm against about 1,200.*
   - B. To let the propeller turn backwards for braking. *Not quite: reverse thrust is done by twisting the blades.*
   - C. To cool the oil. *Not quite: the gearbox is a reason oil needs cooling, not a cooler.*
3. What stops propeller aircraft cruising at Mach 0.85?
   - A. The engine runs out of power. *Not quite: power is available.*
   - **B. The blade tips, moving both round and forwards, go supersonic and lose efficiency.** *Right.*
   - C. Propellers are not allowed above 8 km. *Not quite: there is no such rule.*
4. What is the "free" in free power turbine?
   - A. It needs no fuel. *Not quite.*
   - **B. It is on its own shaft, not mechanically tied to the core's compressor.** *Right: only gas connects them, so each can turn at its own best speed.*
   - C. It can be removed without tools. *Not quite.*
5. (stretch) Why can't a small turboprop core match a big turbofan core's pressure ratio?
   - A. Regulations limit it. *Not quite.*
   - **B. Gaps and blade heights don't scale down: at 40:1 the last compressor blades of a small core would be a few millimetres tall, with tip leaks ruining them.** *Right: this is the scale effect.*
   - C. Small engines burn a different fuel. *Not quite: same kerosene.*

### 8.6 a9 · Ninety years in ninety seconds · Beginner

**Stage.** The rail switches to time mode (§3.2). The engine becomes whatever was state of the art in the selected year (table below), with the blueprint flash when the Whittle model swaps in or out. Lever at Take-off. Pose `whole`. Readouts: **Pressure ratio**, **Turbine temperature** (K, "about"), plus the rail's own bypass label. The 16 years are the lesson's steps; Next walks them; the handle scrubs freely.

**Hook.** *Your great-grandparents were born into a world of propellers and steam trains. Some of them lived to fly on a 747. In one lifetime the jet engine went from a sketch nobody would fund to a machine that runs for years between overhauls and burns half the fuel. Almost every step was forced by one thing: something got too hot, too heavy, or too thirsty.*

**Intuition.** History here is not a list of dates. It is a chain of problems, each solved by the next idea on the dial you have been dragging.

Engineers have only ever had three big levers. **Squeeze harder** (pressure ratio): 3 to 1 in 1944, 60 to 1 today. **Burn hotter** (turbine temperature): from about 780 °C to about 1,600 °C, which is hotter than the blades' own melting point. **Push more air more gently** (bypass ratio): 0 to 12. Each lever was stuck until someone found a material, a cooling trick or a mechanical layout that freed it. Scrub through the years and watch which lever moves.

**The timeline** (final copy; one card per year: title, body, "Why it changed"). Stage columns: engine shown, core preset passed to the model `{opr, T4, k}`, bypass.

| Year | Card title | Body | Why it changed | Stage |
|---|---|---|---|---|
| 1930 | A patent nobody wanted | Frank Whittle, a 22-year-old RAF pilot, patents a gas turbine that makes thrust with a jet instead of a propeller. The Air Ministry is not interested. In January 1935 the patent lapses because nobody, Whittle included, will pay the £5 renewal fee. | The idea was ahead of the metals: no alloy of the day was thought able to survive in the turbine. | Whittle model, blueprint lines only; {4, 1050, 0.60}; 0 |
| 1937 | It runs | 12 April: Whittle's first engine screams into life at Rugby and nearly runs away. In Germany the same year, Hans von Ohain, a young physicist backed by the aircraft maker Ernst Heinkel, runs a demonstrator on hydrogen. Neither knows of the other. | Private money (Power Jets Ltd, 1936; Heinkel) did what governments would not. | Whittle model; same core; 0 |
| 1939 | First to fly | 27 August: the Heinkel He 178 flies on von Ohain's HeS 3B, about 4.4 kN of thrust. The first jet aircraft, days before the war begins. | Heinkel wanted speed and paid for it himself. | Whittle model (card notes the He 178's engine was similar in layout: a centrifugal compressor and a radial-inflow turbine); 0 |
| 1941 | Britain's turn | 15 May: the Gloster E.28/39 flies for 17 minutes on Whittle's W.1, 3.8 kN (850 lbf), spinning at 17,750 rpm. The drawings go to America, where General Electric builds copies within months. | New nickel-chromium alloys (Rex 78, then Nimonic 80) gave turbine blades that could take the heat. | Whittle model; 0 |
| 1944 | The axial arrives | The Junkers Jumo 004 powers the Messerschmitt Me 262. Its compressor is axial: a slim stack of eight bladed discs rather than one fat spinning plate. 8.8 kN, pressure ratio about 3, and a life of 10 to 25 hours, because Germany had almost no nickel and the blades were hollow steel cooled by air. | Slim engines mean less drag; air-cooled blades were invented out of shortage. Both ideas run every engine today. | Turbojet (s = 6); {3.1, 1050, 0.62}; 0 |
| 1952 | Passengers | 2 May: the de Havilland Comet starts the first jet airline service, on four centrifugal Ghost engines of about 22 kN each. Smooth, fast, above the weather, and brutally thirsty. | Airlines discovered people would pay for speed and smoothness. | Turbojet; {4.6, 1100, 0.64}; 0 |
| 1953 | Two shafts | Pratt & Whitney's J57 splits the compressor in two, each half on its own shaft at its own speed. Pressure ratio jumps to about 12 and thrust to 45 kN. It powers the B-52 and the first fighter to go supersonic in level flight. | One long compressor stalls when you push the pressure ratio past about 7. Two short ones, each at its own speed, do not. (Lesson: shafts and gears.) | Turbojet with spool tint, booster rows on their own shaft; {12, 1150, 0.70}; 0 |
| 1958 | The jet age | October: jets cross the Atlantic in regular service, the Comet 4 and then the Boeing 707 on four JT3C turbojets. The same year the General Electric J79, with stator blades that swivel, takes fighters to Mach 2. | The trip dropped from about 12 hours to under 7. But the fuel bill was enormous, and the noise worse. | Turbojet; {12.5, 1150, 0.70}; 0 |
| 1960 | The first fans | Rolls-Royce's Conway lets a little air bypass the core (bypass ratio 0.3). A year later Pratt & Whitney bolts a fan on the front of the JT3C to make the JT3D: bypass 1.4, and about 15% less fuel. | Lesson a5: slow the jet down. Airlines re-engined their 707s within a few years. | s where bypass = 1.4 (4.80); {13.5, 1200, 0.72}; 1.4 |
| 1970 | The big fan | 22 January: the Boeing 747 enters service on four JT9Ds. Bypass ratio 5, pressure ratio about 24, a fan 2.3 m across, and turbine gas near 1,500 K, hotter than the blades could survive without air blown through and over them. Fuel per seat falls by about a third. | Cooled turbine blades, born in military programmes (the C-5's TF39, bypass 8, ran in 1965), made a core small and hot enough to drive a huge fan. | s where bypass = 5 (4.27); {24, 1500, 0.75}; 5 |
| 1971 | The fan that broke a company | Rolls-Royce bets its RB211 on a third shaft and on fan blades of carbon fibre. The blades shatter in bird-strike tests. On 4 February 1971 Rolls-Royce is bankrupt and is nationalised. The engine, with titanium blades, becomes a classic and the ancestor of every Trent. | Composites were 25 years too early. Three shafts worked, and still do. | Turbofan with the three-shaft overlay; {25, 1500, 0.75}; 5 |
| 1976 | Mach 2, with afterburners | Concorde enters service on four Olympus 593 turbojets with reheat. At Mach 2 they are the most efficient aero engines in the world, about 43% overall. At take-off they are among the loudest. | Lesson a4: a turbojet is superb when the aircraft can keep up with its jet, and miserable otherwise. | Turbojet with jet pipe and reheat; lever at Concorde; {15.5, 1350, 0.74}; 0 |
| 1982 | The engine that almost wasn't | The CFM56, a French-American engine built around the core of a bomber's engine, had no customers for five years and was weeks from cancellation. It enters service re-engining old DC-8s, then lands the Boeing 737. More than 30,000 have been built: the most-produced jet engine in history. | Fuel prices tripled in the 1970s. Suddenly bypass ratio 6 on a small airliner was worth paying for. | s where bypass = 6 (4.18); {30, 1600, 0.77}; 6 |
| 1995 | Plastic blades, at last | The General Electric GE90 for the Boeing 777: a 3.1 m fan with carbon-fibre composite blades (the idea that sank Rolls-Royce, now working), bypass about 8.4, pressure ratio about 40. A later version sets a thrust record of 569 kN in 2002 that stands for 15 years. | Two engines now had to do the work of four, so each had to be enormous, and composites and computer-designed blade shapes made enormous fans light enough. | Turbofan (s = 4); {40, 1700, 0.78}; 8.4 |
| 2016 | The gear | Pratt & Whitney's geared turbofan enters service: a gearbox about half a metre across passes around 30,000 horsepower and lets the fan turn three times slower than its turbine. Bypass 12.5. In the same year the CFM LEAP arrives with a fan woven from carbon fibre and turbine shrouds made of ceramic. Both burn about 15% less fuel than the engines they replace. | Lesson a11: fans want to be slow, turbines want to be fast. Thirty years of gearbox development let each have its way. | Geared fan (s = 3); {45, 1750, 0.79}; 12 |
| 2020s | Where the dial is heading | The GE9X is certified in 2020: pressure ratio 60, a 3.4 m fan, ceramic-composite parts in the hottest section, and a record 597 kN on test. Rolls-Royce runs UltraFan in 2023 with a 3.56 m fan and a 64 MW gearbox. CFM is developing an open fan with no nacelle at all, aiming for 20% less fuel again. | Every lever is near its limit inside a nacelle. The next step is to take the nacelle away (module N). | Open fan (s = 2) after pausing at Geared; {60, 1850, 0.80}; "about 40" |

**In the engine.** Scrub from 1944 to 2016 and pause on the turbine. Its blades went from solid forgings to hollow ones with air blown through them (1960s), to blades grown as one metal crystal (1980s), to blades wearing a ceramic coat (1990s), to parts made of ceramic all the way through (2016). Each step bought roughly 50 to 100 degrees. Then look at the fan: solid titanium with snubbers, hollow titanium wide-chord, carbon composite, and finally a gearbox behind it.

**The maths.** (Intermediate)
1. Pressure ratio buys thermal efficiency (ideal cycle).
   `η_thermal ≈ 1 − r^(−0.286)`: r = 3 gives 27%; 12 gives 51%; 40 gives 65%; 60 gives 69%. Real engines reach about three-quarters of these.
2. Turbine temperature buys work per kilogram of air, so a smaller, lighter core for the same job.
3. Bypass ratio buys propulsive efficiency (lesson a4): at Mach 0.8, about 57% for a 1958 turbojet, about 80% for a bypass-12 fan.
4. Multiply them, and compare fuel used per unit of thrust at cruise:

| Engine | Year | Pressure ratio | Turbine entry (about) | Bypass | Cruise fuel per thrust, lb/(lbf·h) (about) |
|---|---|---|---|---|---|
| Jumo 004B | 1944 | 3.1 | 1,050 K | 0 | (static) 1.4 |
| JT3C | 1958 | 12.5 | 1,150 K | 0 | 0.9 |
| JT3D | 1961 | 13.5 | 1,200 K | 1.4 | 0.8 |
| JT9D | 1970 | 24 | 1,500 K | 5 | 0.63 |
| CFM56-5B | 1990s | 30 | 1,600 K | 5.7 | 0.60 |
| GE90 | 1995 | 40 | 1,700 K | 8.4 | 0.55 |
| LEAP-1A | 2016 | 40 | 1,750 K and above | 11 | 0.53 |
| GE9X | 2020 | 60 | 1,850 K and above | 10 | 0.50 |

*Worked example.* From the JT3C to the GE9X, fuel per unit thrust at cruise fell from about 0.9 to about 0.5: a 45% cut. Using `η_overall = V0 / (fuel per thrust × heating value)` with V0 = 236 m/s and 43 MJ/kg: 0.9 lb/(lbf·h) is 25.5 mg/N·s, giving 21.5%; 0.5 is 14.2 mg/N·s, giving 39%. Roughly half the gain came from the core (pressure ratio and temperature), half from the fan (bypass). In this lesson's Notebook, a small chart plots these eight engines with the napkin model's prediction for each beside the real figure (§6.5) so the learner can see how far three levers explain 75 years.

**Try it: you are the chief engineer.** Four decisions, each offered when the learner first reaches the year before it (the timeline pauses; the card shows the situation and three choices). Choosing reveals what really happened; any choice lets the learner continue.
1. *1950.* "Your new compressor stalls and bangs every time you try to squeeze beyond about 7 to 1. What do you try?" (a) Stronger blades. (b) **Split the compressor onto two shafts.** (c) A bigger combustor. Reveal: "(b), and also swivelling stator blades, which GE chose instead. The front and back of a long compressor want different speeds; give them different shafts (J57) or adjustable blades (J79). Stronger blades don't stop stall: it's the air that gives up, not the metal."
2. *1958.* "Airlines love your turbojet's speed and hate its fuel bill. The jet leaves at 2,200 km/h; the aircraft flies at 900. What do you do?" (a) Burn hotter. (b) Squeeze harder. (c) **Use some of the jet's energy to drive a fan around the outside.** Reveal: "(c). (a) and (b) improve the core but make the jet faster still. The waste was in the wake."
3. *1965.* "A bypass ratio of 5 needs a small core driving a huge fan. That means turbine gas near 1,500 K, and your best alloy softens at 1,250 K. What now?" (a) Wait for a better alloy. (b) **Make the blades hollow and blow compressor air through and over them.** (c) Lower the pressure ratio. Reveal: "(b). About a fifth of the core's air now never burns; it exists to keep the turbine alive. Module H is all about this."
4. *2008.* "Your fan wants to turn at 3,000 rpm to be quiet and efficient. Its turbine wants 10,000 rpm to be small. They share a shaft. What do you do?" (a) Compromise at 4,000 and add turbine stages. (b) **Put a gearbox between them.** (c) Add a third shaft. Reveal: "All three are real engines. (a) is the LEAP: seven turbine stages. (b) is the geared turbofan: three stages, and a gearbox that took 20 years to perfect. (c) is the Rolls-Royce Trent. Engineering rarely has one right answer."
Completion (all four answered) writes `a9`.

**Go deeper.**
*Graduate.* Koff's review is the best single account of how materials, cooling and aerodynamics moved together; St. Peter covers the American programmes engine by engine; Gunston is the readable survey. On the invention itself, read Whittle's own IMechE lecture (1945) and von Ohain's account (Ohain; Conner), and note how differently the two programmes were organised: one starved of money, the other protected by an industrialist. Worth knowing: A. A. Griffith at the Royal Aircraft Establishment had laid out the theory of axial compressor blading as aerofoils in 1926, and his scepticism about Whittle's simpler centrifugal design cost years.
*PhD.* Historians of technology use the turbojet as a case study in "presumptive anomaly": the propeller engine had not failed, but theory said it would at high speed. Read: E. W. Constant, *The Origins of the Turbojet Revolution*, Johns Hopkins University Press (1980); H. Giffard, *Making Jet Engines in World War II: Britain, Germany and the United States*, University of Chicago Press (2016).

**Check yourself.**
1. Why did Whittle's patent lapse in 1935?
   - **A. Nobody paid a £5 renewal fee: the Air Ministry would not and Whittle could not spare it.** *Right. It is hard to think of a costlier saving.*
   - B. Von Ohain challenged it. *Not quite: von Ohain's work started independently later.*
   - C. The engine had been proved impossible. *Not quite: it had been judged impractical with the materials of the day, which is different.*
2. Why did engines move from centrifugal to axial compressors?
   - A. Axial compressors are simpler. *Not quite: they are much harder to design.*
   - **B. An axial compressor is slim and can be extended stage by stage to high pressure ratios.** *Right: a centrifugal impeller is wide and tops out at modest pressure ratio per stage.*
   - C. Centrifugal compressors cannot run on kerosene. *Not quite: the compressor never touches the fuel.*
3. What made the high-bypass engine of 1970 possible?
   - A. Cheaper fuel. *Not quite: fuel was cheap, which is a reason not to bother.*
   - **B. Air-cooled turbine blades, which allowed a small, very hot core.** *Right: the core must be powerful for its size to drive a big fan.*
   - C. Jet airliners getting slower. *Not quite: cruise speeds have barely changed since 1958.*
4. The carbon-fibre fan blade failed in 1970 and succeeded in 1995. What changed?
   - A. Birds got smaller. *Not quite.*
   - **B. Better fibres and resins, a metal leading edge, and computer analysis of impact.** *Right: the idea was sound; the materials were not ready.*
   - C. The rules on bird strike were relaxed. *Not quite: they have only tightened.*

### 8.7 a3 · Station numbers: the engine's postcode · Intermediate

**Stage.** Dial at Turbofan, lever Parked, `stations` on, pose `section`. Readouts: **Total temperature**, **Total pressure** at the selected pin (§6.6). No scorecard.

**Hook.** *"Meet me at platform 4" works in any railway station, whoever built it. Engine people do the same. Say "T4" to a designer in Derby, Cincinnati or Munich and they all picture the same spot: the hottest place in the engine.*

**Intuition.** An engine is a pipe that air flows through, so the natural way to name places is to number them front to back. The numbers are a standard (ARP755), which is why every textbook, test report and data sheet agrees.

The whole scheme fits on one hand. **0** is the open air far ahead. **2** is the compressor face. **3** is the compressor exit. **4** is the combustor exit. **5** is the turbine exit. **9** is where the jet leaves. Anything in between gets a second digit: 2.5 (written 25) is between the two compressors; 4.5 (written 45) is between the two turbines. The bypass stream puts a 1 in front: 13 is just behind the fan in the bypass duct.

Then you can talk in shorthand. "T4" is temperature at station 4. "P3" is pressure at station 3. And the two most quoted numbers in the business are just ratios of stations: overall pressure ratio is P3 over P2.

**In the engine.** Tap the pins. Follow the temperature: flat to station 2, climbing to 600 °C at 3 with no fuel burned, leaping to 1,600 °C at 4, then falling through the turbines to 650 °C at 5. Follow the pressure: 40 atmospheres at station 3, almost the same at 4 (the combustor adds heat, not pressure), then down to barely above outside by 5. Now drag the dial to Turbojet and tap station 5 again: 9 atmospheres. That difference is the fan's wages.

**The maths.** (Advanced)
1. Subscript t means "total": what the temperature or pressure would be if you brought the flow gently to rest. It is the fair way to compare stations where the air moves at different speeds.
2. The headline ratios:
   `OPR = Pt3 / Pt2`      overall pressure ratio
   `FPR = Pt13 / Pt2`     fan pressure ratio
   `EPR = Pt5 / Pt2`      engine pressure ratio, which some cockpits use to set thrust
3. Compression heats. For a real compressor of efficiency η_c:
   `Tt3 = Tt2 · [ 1 + (OPR^0.286 − 1) / η_c ]`
4. In the combustor, the fuel needed per kilogram of air:
   `f ≈ cp · (Tt4 − Tt3) / (heating value)`, about 0.025 to 0.03: forty times more air than fuel.
5. There are two "station 4"s. Tt4 is at the combustor exit. Tt41 is after the first row of vanes, once their cooling air has mixed in, and is what the first rotor blades feel. They differ by 50 to 100 K, and manufacturers do not always say which one they are quoting.

*Worked example: OPR 40 on a standard day (Tt2 = 288 K, η_c = 0.90).*
`Tt3 = 288 × [1 + (40^0.286 − 1)/0.90] = 288 × [1 + 1.87/0.90] ≈ 886 K`, which is 613 °C. And `Pt3 = 40 × 101 kPa ≈ 4.05 MPa`: the weight of about 40 kg pressing on every square centimetre of the casing.
Fuel: `f ≈ 1.15 × (1,873 − 886)/43,000 ≈ 0.026`.

**Try it: where am I?** Six clue cards, one at a time; the learner taps a pin. Right: tick and a one-line reason. Wrong: the pin shakes and the reason for that station is shown ("Station 3 is the highest pressure, but not the hottest. The fire is still to come."). Score shown as "5 of 6 first time".
1. "The hottest gas in the engine is here." → 4. *"Straight out of the fire and into the first turbine vanes."*
2. "The highest pressure in the engine is here." → 3. *"The compressor's last blade. The combustor loses a few per cent."*
3. "A bird sucked into the engine arrives here first." → 2. *"The fan face."*
4. "Cold air that never saw the fire leaves here." → 18 (the bypass nozzle); 13 accepted with "Close: 13 is where it starts its trip down the duct; it leaves at 18."
5. "The pilot's exhaust-temperature gauge is fed from here." → 45 or 5. *"Between or just behind the turbines, where it is cool enough for a thermocouple to live. Nobody measures station 4 directly: it is calculated."*
6. "Air the engine has not touched yet." → 0.
Completion writes `a3`.

**Go deeper.**
*Graduate.* ARP755's logic: single digits for the primary stream's fundamental stations (0 free stream, 1 inlet entry, 2 first compressor face, 3 last compressor exit, 4 burner exit, 5 last turbine exit, 6 mixer or afterburner entry, 7 nozzle entry, 8 nozzle throat, 9 nozzle exit); a leading 1 for the bypass stream; two-digit numbers for intermediate stations, read as decimals (25, 31, 41, 45). Symbols for flows (W), speeds (N1, N2) and the standard-day corrections (θ = Tt2/288.15, δ = Pt2/101.325 kPa) that turn test data from any day into comparable "corrected" values. Manufacturers add house variants (Rolls-Royce's three-shaft engines use 24, 26, 30, 42, 44, 50). Read: ARP755; Walsh ch. 1 and appendix; Kurzke ch. 1.
*PhD.* Station-based "0-D" models are the backbone of performance prediction, and the research is in what happens between and across stations: profiles and distortion (a station is not one number), and "zooming", where a 3-D CFD model of one component is embedded in a 0-D engine model. Read: J. K. Lytle, "The Numerical Propulsion System Simulation: an overview", NASA TM-2000-209915; module C, concepts on off-design matching.

**Check yourself.**
1. "T3" means:
   - A. The third temperature sensor. *Not quite: it is a place, not a sensor.*
   - **B. Temperature at station 3, the compressor exit.** *Right.*
   - C. Temperature of the third turbine stage. *Not quite: turbines live between stations 4 and 5.*
2. An engine has Pt2 = 100 kPa and Pt3 = 4,500 kPa. Its overall pressure ratio is:
   - **A. 45.** *Right: P3 over P2.*
   - B. 4,400. *Not quite: a ratio, not a difference.*
   - C. 0.022. *Not quite: upside down.*
3. Why is exhaust temperature measured at station 45 or 5 rather than at 4?
   - A. Station 4 is not hot enough to be interesting. *Not quite: it is the hottest place there is.*
   - **B. No practical sensor survives at station 4 for long; it is cooler downstream, and T4 is worked out from that.** *Right.*
   - C. The rules forbid sensors in the combustor. *Not quite.*
4. (stretch) Two brochures quote "turbine entry temperature" 80 K apart for similar engines. The likeliest reason:
   - A. One is in Celsius. *Not quite: that would be 273 apart.*
   - **B. One quotes combustor exit (Tt4), the other the temperature after the first vanes' cooling air has mixed in (Tt41).** *Right: always ask which.*
   - C. One engine has better blades. *Not quite: possible, but the definition gap alone explains it.*

### 8.8 a11 · Shafts and gears · Intermediate

**Stage.** Four steps. (1) Turbojet with `spools` on: one colour. (2) Turbofan, two colours, pose `shafts`. (3) Turbofan with the three-shaft overlay (§5.8). (4) Dial animates to Geared fan, pose `gear`, gearbox turning. Readouts: **Fan speed** and **Core speed** in rpm, "about" (step 1: one value, 8,000; step 2: 3,900 and 16,600, LEAP-1A class; step 3: 2,700 / 8,200 / 12,600, Trent XWB, with a third readout; step 4: fan 3,300, its turbine 10,000, core 22,000, PW1100G class).

**Hook.** *Ride a bicycle with one gear. On the flat it is fine. On a hill your legs grind; downhill they flail. Gears let your legs turn at the speed legs like while the wheel turns at the speed the road demands. An engine has the same problem, three times over.*

**Intuition.** Every bladed wheel in an engine has a speed it loves. Small compressor blades at the back want to spin very fast. A big fan must not: its tips would go wildly supersonic, wasting power and howling. A turbine wants to be as fast as possible, because fast blades take more energy out of the gas per row.

Put everything on one shaft and everybody is unhappy. So engineers split the engine. **Two shafts**, one inside the other: the fan and its turbine turn slowly on the inner one; the core's compressor and turbine race on the outer one. Rolls-Royce goes further with **three**. And the newest idea is the bicycle's: put a **gearbox** between the fan and its turbine, so the turbine can spin three times faster than the fan it drives.

The pay-off is something you can count. A direct-drive LEAP needs seven turbine stages to drive its fan. The geared engine on the same aircraft does it with three.

**In the engine.** With the casings faded you can see the shafts are nested like the tubes of a telescope: nothing joins them but the gas. In step 4, look inside the gearbox: a central sun gear on the turbine's shaft, five star gears around it held in a fixed carrier, and a ring gear around those, bolted to the fan. About thirty thousand horsepower goes through a gearbox roughly half a metre across, at better than 99.5% efficiency. The half per cent that is lost is still about 100 kW of heat, four domestic boilers' worth, which is why the gearbox has its own oil cooler.

**The maths.** (Advanced)
1. Blade speed is rotation rate times radius.
   `U = 2π · N/60 · r`     (N in rpm)
2. A fan's tips should stay below roughly Mach 1.2 to 1.4 relative to the air for good efficiency and tolerable noise; for a low-pressure-ratio fan, better near sonic: about 300 to 400 m/s.
3. A turbine or compressor stage can exchange work in proportion to its blade speed squared (Euler's equation, with a loading coefficient ψ of about 1 to 2 for turbines).
   `work per stage ≈ ψ · U²`     so     `stages needed ≈ work required / (ψ · U²)`
   Triple the speed: nine times the work per stage.
4. A gearbox of ratio G lets `N_fan = N_turbine / G`.

*Worked example: two engines for the same aircraft (TCDS, Maker; rounded).*
LEAP-1A, direct drive: fan 1.98 m across at up to about 3,900 rpm. `U_tip = 2π × 3,900/60 × 0.99 ≈ 404 m/s`. Its low-pressure turbine turns at the same 3,900 rpm and needs **7 stages**.
PW1100G, geared about 3 : 1: turbine at up to about 10,000 rpm, fan at 10,000/3.06 ≈ 3,280 rpm, 2.06 m across. `U_tip ≈ 354 m/s`, slower and quieter even though the fan is bigger. The turbine, spinning 2.6 times faster than the LEAP's, gets about 6.6 times the work per stage and needs only **3 stages**.
The price: a gearbox, its oil system, and one more thing that must never fail.

**Try it: make everyone happy.** A widget (in the caption on wide and pane, in the Notebook on phone) with four layout chips and speed sliders. Fixed numbers: fan radius 1.03 m; core compressor tip radius 0.28 m; fan-turbine mean radius 0.45 m; work the fan needs from its turbine 420 kJ per kg of core air; ψ = 1.5.
- Indicators, each a row with a value and a face-free status word ("happy" / "unhappy" in text, with a tick or a cross): **Fan tips** = `2π·N_fan/60 × 1.03` m/s, happy if ≤ 400. **Core compressor tips** = `2π·N_core/60 × 0.28`, happy if ≥ 400. **Fan-turbine stages** = `ceil(420,000 / (1.5 × (2π·N_fan-turbine/60 × 0.45)²))`, drawn as a row of small discs, happy if ≤ 4.
- Layout "One shaft": one slider, 2,000 to 20,000 rpm, drives everything. No setting makes more than one indicator happy. Hint after 6 s: "Slow enough for the fan is hopeless for the compressor. Try another layout."
- "Two shafts": slider A (fan and its turbine, 2,000 to 12,000), slider B (core, 8,000 to 25,000). Best case: fan happy, core happy, turbine about 10 stages: unhappy. Message: "This is a real engine: it works. But count the turbine stages. Real two-shaft engines accept six or seven, and a fan that is a little fast."
- "Three shafts": as two shafts plus a middle slider that only affects a fourth indicator, "Middle compressor tips" (happy 300 to 450 m/s). Message: "The third shaft makes the compressors happier and the engine shorter and stiffer. The fan's turbine is still slow."
- "Two shafts + gear": slider A becomes fan-turbine speed; a gear-ratio stepper (2.5, 3.0, 3.5) sets `N_fan = N_A / ratio`. Goal: all three happy (for example 10,000 rpm, ratio 3: fan tips 359 m/s, 2 stages). Feedback: "Everyone's happy: fan tips {U} m/s, {n} turbine stages instead of {n2}. You have just re-invented the geared turbofan, which took its makers from 1988 to 2016."
- The stage mirrors the chosen layout (one-shaft: the turbofan's fan runs at core speed and its tip readout turns to the word "supersonic"). Completion writes `a11`.

**Go deeper.**
*Graduate.* The original reason for two spools was not the fan but compressor matching. At part speed the front stages of a long compressor are pushed towards stall while the rear stages choke; letting the front half slow down on its own shaft fixes the mismatch without help from the control system. The alternatives are variable stators (J79 onwards, now universal on HP compressors) and handling bleeds. Three shafts give shorter, stiffer rotors each closer to its optimum, at the cost of more bearings and a more complex oil and air system. Read: SCR ch. 5 (axial compressors) and 9 (off-design matching); Cumpsty ch. 12; RR.
*PhD.* Gearbox mechanics at 30 to 60 MW (journal-bearing planets, flexible mounts to isolate gear mesh from fan loads, heat rejection), the coupled rotordynamics of a high-speed LP spool, and what a gear does to the design space: once fan and turbine speeds decouple, fan pressure ratio can fall to about 1.3 and below, which brings variable-pitch or variable-area fans back into play. Read: J. Kurzke, "Fundamental differences between conventional and geared turbofans", ASME GT2009-59745; Rolls-Royce UltraFan programme papers (Maker); module S (gearboxes, rotordynamics) and module N (ultra-high bypass).

**Check yourself.**
1. Why not run the fan on the same shaft as the core compressor?
   - **A. A speed that suits small compressor blades would drive a big fan's tips far beyond the speed of sound.** *Right: same rpm, very different radius.*
   - B. The shaft would be too heavy. *Not quite: one shaft would be lighter than two.*
   - C. The fan would run backwards. *Not quite.*
2. In a two-shaft engine, what connects the shafts?
   - A. A clutch. *Not quite.*
   - B. Gears. *Not quite: that would force a fixed speed ratio, which is exactly what two shafts avoid.*
   - **C. Nothing mechanical: only the gas flowing through both.** *Right: each finds its own speed.*
3. A turbine is made to spin three times faster. The work each stage can take from the gas becomes about:
   - A. Three times. *Not quite: it goes with speed squared.*
   - **B. Nine times.** *Right: ψ·U².*
   - C. The same. *Not quite.*
4. What does the geared turbofan give up in exchange for fewer turbine stages?
   - A. Bypass ratio. *Not quite: it gains bypass ratio.*
   - **B. Simplicity: it adds a highly loaded gearbox with its own cooling and one more critical part.** *Right.*
   - C. The second shaft. *Not quite: it still has two.*
5. (stretch) Historically, the first reason for a second spool was:
   - A. To drive a fan. *Not quite: the J57 was a turbojet.*
   - **B. To stop the front of a high-pressure-ratio compressor stalling at part speed.** *Right: compressor matching.*
   - C. To drive the generator. *Not quite.*

### 8.9 a7 · No moving parts: ramjet, scramjet, pulse jet · Intermediate

**Stage.** Dial animates from Turbojet across the gap to Ramjet: the compressor and turbine rows shrink and vanish, the spike grows. Lever Parked. Pose `whole`, then `spike` for step 2. Readouts: **Air temperature after ramming** (°C), **Thrust** (kN). Scorecard visible. A context pill "Ignite" appears above the handle in step 1. A text link in the caption, "Meet the pulse jet", runs the swap model as an aside.

**Hook.** *Hold your hand flat out of a car window at motorway speed and feel the air shove it back. Cup your hand and the shove doubles: you are catching air and squeezing it, with nothing but speed. Now imagine doing it at the speed of a rifle bullet.*

**Intuition.** A compressor's job is to squeeze air. But fly fast enough and the air squeezes itself: it piles up in the intake like a crowd at a narrowing gate. At Mach 3 this ramming alone multiplies the pressure by about 37, as much as the whole compressor of a modern airliner engine.

So throw the compressor away. And if there is no compressor, you need no turbine to drive it. What is left is almost embarrassingly simple: a shaped pipe. Air rams in the front, fuel burns in the middle, hot gas leaves the back. That is a **ramjet**. No moving parts.

The catch is in the name. No ram, no jet. Parked on the runway a ramjet makes exactly nothing; it has to be carried or rocketed up to speed first.

Go faster still and a new problem appears. Slowing Mach 6 air to a walking pace inside the engine heats it to about 1,500 °C before any fuel is added: there is no room left to burn. The answer sounds mad: do not slow the air down. Let it race through the engine supersonically and burn the fuel in the one thousandth of a second it spends inside. That is a **scramjet**, a supersonic-combustion ramjet. It has been described as lighting a match in a hurricane and keeping it lit.

**In the engine.** Step 2 (`spike`): the pointed centre-body throws a cone-shaped shock wave off its tip. At the design speed that shock lands exactly on the cowl lip, so all the squeezed air goes inside. Move the lever down and watch the shock swing forward off the lip and air spill around the outside. Behind the spike the passage widens to slow the air; the ring of V-shaped gutters gives the flame a sheltered place to hold on; the nozzle narrows and then flares, because the gas leaves faster than sound. Drag on to Scramjet: the spike sharpens, the passage becomes a slim, almost straight slot, and the flame holders vanish (anything poking into a Mach 2 stream would be a wall). Real scramjets such as NASA's X-43A are flat-sided and built into the belly of the aircraft; ours is round so you can compare it with the others.

**The maths.** (Advanced)
1. Bring moving air to rest and its temperature rises. For air (γ = 1.4):
   `Tt / T = 1 + 0.2 · M²`
2. If you do it without losses, pressure rises too:
   `pt / p = (1 + 0.2 · M²)^3.5`

| Flight Mach | 0.85 | 2 | 3 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|
| Temperature ratio | 1.14 | 1.8 | 2.8 | 6.0 | 8.2 | 13.8 |
| Air at −56 °C outside arrives at | −25 °C | 118 °C | 334 °C | 1,029 °C | 1,506 °C | 2,722 °C |
| Ideal pressure ratio | 1.6 | 7.8 | 37 | 529 | 1,580 | 9,760 |

   Real intakes lose a good part of that pressure in shock waves (about a fifth of it by Mach 3; most of it by Mach 6).
3. An ideal ramjet is a Brayton cycle whose "compressor" is the ram. Its thermal efficiency follows directly:
   `η_thermal = 1 − 1/(1 + 0.2·M²)`: 17% at Mach 1, 44% at Mach 2, 64% at Mach 3.
   Feeble at low speed, superb at high speed. That is the whole story of why a ramjet needs a head start.
4. For a compressor engine, the squeeze from ramming multiplies the squeeze from the compressor. With a fixed limit on turbine temperature, the best compressor pressure ratio falls as Mach rises and reaches 1 (no compressor) at about Mach 3 to 3.5.

*Worked example: a ramjet at Mach 3.2 and 20 km (outside air −56 °C, 217 K).*
`Tt = 217 × (1 + 0.2 × 3.2²) = 217 × 3.05 ≈ 661 K` (388 °C). Ideal pressure ratio `3.05^3.5 ≈ 49`; a good intake keeps about 80% of it. Ideal thermal efficiency `1 − 1/3.05 = 67%`. Burn to about 2,300 K and the jet leaves at about 1,600 m/s against a flight speed of 944 m/s: `η_prop = 2/(1 + 1,600/944) ≈ 74%`.
*Scramjet, Mach 7:* stopping the air would give `217 × 10.8 ≈ 2,340 K` before combustion. Slowing it only to Mach 2.3 inside the engine holds it near 1,100 K and leaves room to burn. The air crosses a one-metre combustor in under a millisecond.

**Try it: no ram, no jet.**
- Step 1: "You're parked. Press Ignite." The pill lights the fuel ring: flame flickers at the gutters and a lazy glow drifts out of **both** ends; Thrust reads 0.0 kN. Feedback: "Fuel is burning and nothing is happening. With no ram pressure the hot gas has no reason to choose the back door."
- Step 2: "Push the speed lever until the ramjet beats the turbojet. Watch the rail." Goal: M ≥ 3.2 with s = 7. On the way, at Mach 1.1 the shock cone appears; the progress line narrates: "Mach {M}. Ramming has squeezed the air ×{(1+0.2M²)^3.5, 2 s.f.} and heated it to {T} °C." Feedback: "Mach 3.2: the shock is on the lip, the air arrives at 388 °C and about 40 times the outside pressure with no machinery at all, and on the rail the ramjet has just overtaken the turbojet. The SR-71's engines leaned on this at cruise: part of the compressor's air was piped around the core straight to the afterburner, and the intake and nozzle did most of the pushing."
- Step 3: "Keep going. Watch 'Air temperature after ramming'. When the ramjet starts to fade, drag the dial to Scramjet." Goal: s = 8 and M ≥ 6. Feedback: "At Mach 6 stopping the air would heat it to 1,500 °C before you added a drop of fuel. The scramjet doesn't stop it. NASA's X-43A reached Mach 9.6 this way in 2004, for about ten seconds; the X-51A ran for about three and a half minutes in 2013."
- Completion writes `a7`.

**The pulse jet aside** (card shown with the swap model). Title: "The engine that buzzes". Body: "Before any of this, there was an even simpler idea. A pipe with a set of flap valves at the front. Fuel burns in a burst; the pressure slams the valves shut and the hot gas can only leave by the tail pipe. Its rush out of the pipe drags the pressure inside below the outside air's, the valves flick open, fresh air is sucked in, and the next burst lights from the last. About 45 times a second, which is the drone that gave the V-1 flying bomb of 1944 its nickname. It works standing still, which a ramjet cannot. But it is thirsty, deafening, and shakes its own valves to pieces in under an hour. The idea of burning in bursts to raise pressure has not gone away, though: it is back as the rotating detonation engine (module N)." Button: "Back to the ramjet".

**Go deeper.**
*Graduate.* Supersonic intakes: external, mixed and internal compression; why a normal shock alone is ruinous beyond about Mach 1.6 and oblique shocks are staged ahead of it; the starting problem and the Kantrowitz limit on internal contraction; unstart; the military-specification recovery schedule `1 − 0.075·(M − 1)^1.35` used in the napkin model. Ramjet combustors: flame holding behind bluff bodies and the blow-off correlation with a Damköhler number. Read: H&P ch. 6; Mattingly ch. 10; Heiser ch. 4 to 6; J. Seddon and E. L. Goldsmith, *Intake Aerodynamics*, 2nd ed., Blackwell (1999).
*PhD.* Dual-mode scramjets, where a shock train in the isolator lets one duct run as a ramjet at Mach 4 and a scramjet at Mach 7; mixing-limited combustion with residence times near ignition delay; cooling with the fuel (endothermic hydrocarbons) at heat fluxes that match a rocket's; combined cycles to bridge the gap from the runway to Mach 4. Read: E. T. Curran, W. H. Heiser and D. T. Pratt, "Fluid phenomena in scramjet combustion systems", Annual Review of Fluid Mechanics 28 (1996); F. S. Billig, "Research on supersonic combustion", J. Propulsion and Power 9(4), 1993; J. Urzay, "Supersonic combustion in air-breathing propulsion systems for hypersonic flight", Annual Review of Fluid Mechanics 50 (2018).

**Check yourself.**
1. A ramjet sits on the runway with fuel flowing and lit. It makes:
   - **A. No thrust.** *Right: with no ram pressure, nothing drives the gas out of the back rather than the front.*
   - B. A little thrust, like a weak turbojet. *Not quite: a turbojet has a compressor to make its own pressure; a ramjet has only speed.*
   - C. Full thrust, but inefficiently. *Not quite.*
2. At Mach 3 and −56 °C outside, air brought to rest in the intake is at about:
   - A. −56 °C. *Not quite: stopping fast air converts its motion into heat.*
   - **B. 330 °C.** *Right: 217 K × 2.8.*
   - C. 1,500 °C. *Not quite: that is Mach 6.*
3. Why does a scramjet keep the air supersonic through the combustor?
   - A. Supersonic air burns better. *Not quite: it burns much worse; there is almost no time.*
   - **B. Slowing hypersonic air to rest would make it too hot and lose too much pressure for combustion to add anything useful.** *Right.*
   - C. To avoid needing fuel. *Not quite.*
4. What is the one thing a pulse jet can do that a ramjet cannot?
   - A. Fly supersonically. *Not quite: it is the other way round.*
   - **B. Make thrust while standing still.** *Right: its valves and pressure waves do the job that speed does in a ramjet.*
   - C. Run without fuel. *Not quite.*
5. (stretch) With turbine temperature fixed, why does a turbojet's best compressor pressure ratio drop to 1 near Mach 3 to 3.5?
   - A. The compressor chokes. *Not quite.*
   - **B. Ram compression has already heated the air so much that any further compression leaves almost no temperature rise for the fuel to provide.** *Right: the temperature budget between intake and turbine is spent by the ram.*
   - C. The fuel will not ignite at high pressure. *Not quite: it ignites more easily.*

### 8.10 a8 · The same fire on the ground · Intermediate

**Stage.** Dial at Turboshaft, lever Parked, load `generator`, pose `load`. Readouts: **Shaft power** (MW), **Fuel energy reaching the shaft** (%). The context pill cycles the load (generator, ship, rotor); each change triggers a one-line caption note ("Ship: two of these drive an aircraft carrier.").

**Hook.** *Walk under an airliner's tail at the gate. The big engines are silent, yet the cabin lights are on and cool air is blowing. Look up: there is a small round hole in the very tip of the tail, shimmering with heat. A little jet engine lives in there, and it has never produced a newton of thrust in its life.*

**Intuition.** Take the turboshaft you met two lessons ago and bolt a generator to it instead of a rotor. Put it in the tail of an airliner and you have an **auxiliary power unit**, the APU. It makes electricity and compressed air while the main engines are off, and it has one more vital job: starting them. A big engine needs a blast of air to spin it up to starting speed; the APU supplies it. A battery starts the APU, the APU starts an engine, like lighting a candle with a match and a bonfire with the candle.

Now think bigger. An airliner's core is the most refined heat engine people know how to build. Why leave it on a wing? Take the core of a 747's engine, replace the fan and its turbine with a **power turbine** that drives a shaft, and bolt it to the floor. Now it runs a warship at 30 knots, pumps gas down a pipeline, or lights a city at ten minutes' notice. These are **aeroderivatives**: the same fire, working on the ground.

And on the ground nobody cares about weight, so one more trick opens up. The exhaust is still at about 500 °C. Point it at a boiler, make steam, drive a second turbine. Two engines from one fire, and more than 60% of the fuel's energy becomes electricity: the most efficient heat engines there are.

**In the engine.** No fan, no nozzle. The exhaust duct widens instead of narrowing: there is no point making a fast jet when the product is a turning shaft, so the turbines are allowed to take everything. On most of these machines the power turbine sits on its own shaft, turning at exactly the speed the generator needs (3,000 rpm for 50 Hz mains) while the core runs at whatever speed suits it.

**The maths.** (Advanced)
1. A shaft engine is judged by how much of the fuel's energy reaches the shaft.
   `η_shaft = P_shaft / (ṁ_fuel × heating value)`
2. Shaft power is air flow times the work each kilogram gives.
   `P_shaft = ṁ_air × w`, with w about 300 to 400 kJ/kg for a modern core
3. Add a steam cycle fed by the exhaust. If the gas turbine turns a fraction η₁ of the heat into work, the fraction (1 − η₁) leaves in the exhaust, and a steam plant can turn about a third of that into more work.
   `η_combined = η₁ + (1 − η₁) × η₂`

*Worked example 1: an LM6000-class aeroderivative (about; Maker).* Derived from the CF6-80C2 that powers 747s and 767s. About 125 kg/s of air at about 370 kJ/kg gives about 46 MW, at about 42% efficiency. The napkin model's turboshaft with today's core gives 366 kJ/kg and 41.7%.
*Worked example 2: add the boiler.* `0.42 + (1 − 0.42) × 0.34 = 0.62`. The best combined-cycle plants on heavy frame turbines now exceed 63%.
*Worked example 3: the APU.* An A320's APU delivers about 90 kVA of electricity plus compressed air for the cabin, and burns about 120 kg of fuel an hour. One main engine left idling burns about 380 kg an hour and wears out a far more expensive machine.

**Try it: 45 minutes at the gate, then build a power station.** One widget, two parts.
- Part 1. "An A320 is parked for 45 minutes and needs lights and cool air. Rank these from most fuel burned to least." Three cards to drag into order: "Keep one main engine idling", "Run the APU", "Plug into the airport's power and air". Then "Check". Reveal bars: about 290 kg, about 90 kg, 0 kg at the aircraft. Feedback (correct): "Right. This is why airports install ground power, and why the APU exists at all." Feedback (wrong): "Look at the sizes. The idling main engine is a 120 kN machine doing a 100 kW job."
- Part 2. A slider "Pressure ratio" (4 to 45) and a switch "Send the exhaust through a boiler". Live values: gas-turbine efficiency from `perfKey(KEYS_PHYS[0], 0, {core: {opr, T4: 1500, k: 0.75}})` as `3.6e6 / (psfc × 43)` per cent; with the boiler on, `η + (1 − η) × 0.34`; exhaust temperature `Tcore − 273` °C. Goal: total efficiency ≥ 55%. Progress line: "Electricity from fuel: {η}%. Exhaust leaving at {T} °C." Feedback: "{η}%. Notice the exhaust temperature while the boiler was off: all that heat was going up the chimney. A jet engine in the air cannot carry a boiler. On the ground, it can."
- Completion (both parts) writes `a8`.

**Go deeper.**
*Graduate.* Aeroderivatives against heavy-duty "frame" turbines: light, high pressure ratio, fast-starting, swapped out in a day for overhaul, against massive, lower pressure ratio (which leaves a hotter exhaust, better for the steam cycle), built for 8,000 hours a year. Intercooling (the LMS100 class, about 44 to 46% simple-cycle) and recuperation (the WR-21 naval engine; the Abrams tank's AGT1500) change the cycle rather than the components. APU design choices: a separate load compressor against bleeding the power section; and the "no-bleed" architecture of the Boeing 787, whose APU makes only electricity. Read: SCR ch. 1 to 3; J. H. Horlock, *Advanced Gas Turbine Cycles*, Pergamon (2003); R. Kehlhofer et al., *Combined-Cycle Gas and Steam Turbine Power Plants*, 3rd ed., PennWell (2009).
*PhD.* Gas turbines as the flexible partner of wind and solar: fast ramping, part-load efficiency and emissions; firing hydrogen and ammonia in combustors designed for natural gas (flashback, NOx); supercritical-CO₂ bottoming cycles. These overlap heavily with module B (combustion) and module N.

**Check yourself.**
1. What does an APU produce?
   - A. A small amount of thrust for taxiing. *Not quite: none at all.*
   - **B. Electricity and compressed air, including the air that starts the main engines.** *Right.*
   - C. Hydraulic pressure only. *Not quite: some drive a pump, but that is a side job.*
2. Why does a turboshaft's exhaust duct widen instead of narrowing to a nozzle?
   - **A. Its product is shaft power, so the turbines take as much energy as possible and the gas is let out gently.** *Right: a fast jet would be wasted energy.*
   - B. To make it quieter. *Not quite: a side benefit.*
   - C. Because the gas is supersonic. *Not quite: it is slow.*
3. A gas turbine is 40% efficient and a steam plant recovers 35% of its exhaust heat. Combined efficiency:
   - A. 75%. *Not quite: the steam plant only gets the 60% the gas turbine rejected.*
   - **B. 61%.** *Right: 0.40 + 0.60 × 0.35.*
   - C. 14%. *Not quite: that is the product, which is not what happens.*
4. Why can't an airliner use a combined cycle?
   - A. Steam does not work at altitude. *Not quite.*
   - **B. Boilers, condensers and water are far too heavy to fly.** *Right: on the ground weight is free; in the air it is everything.*
   - C. Jet fuel cannot boil water. *Not quite.*

### 8.11 a10 · Engine families compared · Intermediate

**Stage.** The Notebook opens on the **Compare** view (docked right on wide; the engine stays live). Selecting an engine morphs the stage to its nearest Dial position (`s` from its bypass ratio via the inverse of `betaAt`, or its key for non-ducted types), sets the core preset from its pressure ratio, and stands a **1.8 m human figure** (a plain line silhouette, HTML overlay anchored to the floor beside the intake) scaled so the propulsor diameter on screen is true to the engine's published diameter: `figure height in units = 1.8 × (2 × Rtip) / diameter_m`. Caption under the figure: "Scaled to this engine's real 3.40 m fan." Readouts: **Thrust** and **Thrust-to-weight** of the selected engine (from the table, not the model).

**Hook.** *A city runabout, a family estate and a sports car all have four wheels and burn petrol. Nobody asks which is "best". You ask: best at what? Engines are the same. Every one in this table is somebody's best answer to a different question.*

**Intuition.** You now know the three levers (squeeze, heat, bypass) and the layouts (shafts, gears, reheat). An engine family is one manufacturer's way of pulling those levers for one job.

Airliner engines chase fuel burn: huge fans, pressure ratios of 40 to 60. Fighter engines chase thrust from a small, light package: tiny bypass, reheat, and thrust-to-weight ratios near 9 where an airliner engine manages 5 or 6. Turboprops and turboshafts chase shaft power per kilogram. Look for the pattern, not the numbers: **what you optimise decides what the engine looks like.**

**The data** (embed as an array; "≈" marks values to be displayed with "about"; every row is listed again in §12 if any field is uncertain). Thrust is take-off thrust; for shaft engines the Thrust column holds shaft power in kW. Diameter is fan diameter, or propeller diameter (P), or engine diameter (E). T/W = thrust in newtons ÷ (dry mass × 9.81), with reheat where fitted.

| id | Engine | Maker | Layout | Flies on | Thrust kN (dry / reheat) | Bypass | Pressure ratio | Diameter m | Dry mass kg | First run | In service | Group |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| w1 | W.1 | Power Jets | turbojet, centrifugal, one shaft | Gloster E.28/39 | 3.8 | 0 | ≈4 | ≈1.1 E | ≈250 | 1941 | 1941 (first flight) | Pioneers |
| jumo | Jumo 004B | Junkers | turbojet, axial, one shaft | Me 262 | 8.8 | 0 | 3.1 | 0.81 E | 719 | 1940 | 1944 | Pioneers |
| jt3c | JT3C-6 | Pratt & Whitney | turbojet, two shafts | Boeing 707-120 | ≈60 (with water injection) | 0 | 12.5 | 0.99 E | ≈1,920 | 1950 (as J57) | 1958 | Pioneers |
| conway | Conway RCo.12 | Rolls-Royce | turbofan, two shafts | 707-420, DC-8-40 | 78 | 0.3 | ≈14 | ≈1.07 | ≈2,060 | 1952 | 1960 | Pioneers |
| jt3d | JT3D-3B | Pratt & Whitney | turbofan, two shafts | 707-320B, DC-8-50 | 80 | 1.4 | ≈13.5 | 1.35 | ≈1,970 | 1958 | 1961 | Airliners |
| jt9d | JT9D-3A | Pratt & Whitney | turbofan, two shafts | Boeing 747-100 | 193 | ≈5 | ≈21.5 | 2.34 | ≈3,900 | 1966 | 1970 | Airliners |
| rb211 | RB211-22B | Rolls-Royce | turbofan, three shafts | Lockheed L-1011 | 187 | ≈5 | ≈25 | 2.15 | ≈4,170 | 1968 | 1972 | Airliners |
| oly | Olympus 593 Mk 610 | Rolls-Royce / SNECMA | turbojet with reheat, two shafts | Concorde | 139 / 169 | 0 | 15.5 | 1.21 E | 3,175 | 1966 | 1976 | Airliners |
| cfm56 | CFM56-7B27 | CFM International | turbofan, two shafts | Boeing 737-800 | 121 | 5.1 | ≈32.8 | 1.55 | 2,366 | 1974 (family) | 1997 (this model) | Airliners |
| ge90 | GE90-115B | GE | turbofan, two shafts | Boeing 777-300ER | 513 | ≈9 | 42 | 3.25 | ≈8,760 | 2001 | 2004 | Airliners |
| xwb | Trent XWB-84 | Rolls-Royce | turbofan, three shafts | Airbus A350-900 | 375 | 9.6 | 50 | 3.00 | 7,277 | 2010 | 2015 | Airliners |
| leap | LEAP-1A | CFM International | turbofan, two shafts | Airbus A320neo | 143 | 11 | 40 | 1.98 | ≈3,000 | 2013 | 2016 | Airliners |
| gtf | PW1100G-JM | Pratt & Whitney | geared turbofan, two shafts | Airbus A320neo | 147 | 12.5 | ≈50 | 2.06 | 2,858 | ≈2012 | 2016 | Airliners |
| ge9x | GE9X | GE | turbofan, two shafts | Boeing 777-9 | 470 | 10 | 60 | 3.40 | ≈9,630 | 2016 | certified 2020; airline service expected 2027 | Airliners |
| ultrafan | UltraFan demonstrator | Rolls-Royce | geared turbofan | test bed only | ≈380 | ≈15 | ≈70 | 3.56 | not published | 2023 | demonstrator | Tomorrow |
| rise | RISE open fan | CFM International | open fan, geared | test bed only | not published | maker says above 70 | not published | ≈4 P | not published | tests under way | demonstrator | Tomorrow |
| pt6 | PT6A-42 | Pratt & Whitney Canada | turboprop, free turbine, reverse flow | King Air 200 | 634 kW | n/a | ≈8 | ≈2.4 P | ≈183 | 1960 (family) | 1964 (family) | Props and shafts |
| pw127 | PW127M | Pratt & Whitney Canada | turboprop, three shafts | ATR 72-600 | 2,050 kW | n/a | ≈15 | 3.93 P | 481 | 1981 (family) | 1984 (family) | Props and shafts |
| tp400 | TP400-D6 | Europrop | turboprop, three shafts | Airbus A400M | 8,200 kW | n/a | ≈25 | 5.33 P | ≈1,890 | 2005 | 2013 | Props and shafts |
| t700 | T700-GE-701D | GE | turboshaft, free turbine | UH-60, AH-64 | 1,490 kW | n/a | ≈18 | n/a | ≈207 | 1973 (family) | 1978 (family) | Props and shafts |
| f100 | F100-PW-229 | Pratt & Whitney | low-bypass turbofan with reheat | F-15E, F-16 | 79 / 129 | 0.36 | 32 | 0.88 | ≈1,740 | 1970 (family) | ≈1991 (this model) | Military |
| ej200 | EJ200 | Eurojet | low-bypass turbofan with reheat | Eurofighter Typhoon | 60 / 90 | 0.4 | 26 | 0.74 | ≈990 | 1991 | 2003 | Military |
| f119 | F119-PW-100 | Pratt & Whitney | low-bypass turbofan with reheat, vectoring | F-22 | ≈116 / 156 | 0.30 | ≈26 | not published | ≈1,770 | ≈1990 | 2005 | Military |
| f135 | F135-PW-100 | Pratt & Whitney | low-bypass turbofan with reheat | F-35A | 125 / 191 | 0.57 | 28 | 1.09 | ≈2,900 | 2003 | 2015 | Military |
| j58 | J58 | Pratt & Whitney | turbojet with reheat and compressor bleed bypass | SR-71 | ≈111 / 151 | 0 | ≈8.8 | not published | ≈2,700 | 1958 | 1966 | Military |
| lm2500 | LM2500 | GE | aeroderivative turboshaft (from the TF39 / CF6 core) | warships, power plants | ≈25,000 kW | n/a | ≈18 | n/a | n/a | 1969 | 1969 | Props and shafts |

Sources: TCDS for xwb, leap, gtf, ge9x, cfm56; Maker for all current engines; Gunston and StPeter for the pioneers and 1960s to 1970s engines.

**The Compare view.**
- Header: title "Engine families", group chips (Airliners, Military, Props and shafts, Pioneers, Tomorrow, All; default Airliners), Depth control.
- **Question chips** set both axes: "Are bigger fans newer?" (x year in service, y bypass ratio); "Does pressure ratio keep climbing?" (year, pressure ratio); "Who is lightest for their thrust?" (bypass ratio, thrust-to-weight); "How big is big?" (diameter, thrust). Below them, two plain selects for x and y for free exploration (Year, Bypass ratio, Pressure ratio, Diameter, Thrust, Dry mass, Thrust-to-weight).
- **Chart** (wide, pane): scatter plot per §4.3; marks 12 px with a 44 px hit area; selected mark `--accent` with its name; hover shows name and both values; engines with a missing value for an axis are listed under the chart ("Not plotted: RISE (not published)"). Each question chip has a one-line finding as the chart title: "Bypass ratio: 0 in 1958, 5 in 1970, 12.5 in 2016"; "From 3 to 60 in 75 years"; "Fighter engines push about 9 times their own weight; the most efficient airliner engines about 5"; "Thrust grows with the square of the fan's diameter".
- **Phone:** ranked horizontal bars of the y metric for the chosen group (≤ 12 rows), tap a row to select.
- **Detail card** for the selection: name, maker, "flies on", six stats in a 2 × 3 grid, the sentence "Closest on the dial: {architecture}, bypass {B}", buttons "Show me this engine" (stage morph + human figure) and "Compare with…" (pins a second engine; the card becomes a two-column table with the larger value in each row marked by a small "more" tag).
- **Size line-up** toggle: up to eight selected engines drawn as front-view circles at true relative diameter along a floor line with the 1.8 m figure. This is where the GE9X fan (3.40 m, wider than a Boeing 737's cabin) meets the F135 (1.09 m).
- "Show as a table": the full table, sortable by any column, stacked cards on phone.
- **Your five** (the tree's hands-on for a10): "Pick five engines and build your own comparison." The learner ticks five; the page lays out thrust, bypass, pressure ratio, diameter, mass and thrust-to-weight side by side and asks one question with three options computed from their selection ("Which of your five moves air most gently?"). The offline worksheet (§9.5) takes it further.

**In the engine.** Press "Show me this engine" on the GE9X, then on the F135, and watch the human figure. Then PW127M: the propeller towers over the figure while the real core would reach their knee.

**The maths.** (Advanced)
1. Thrust-to-weight: `T/W = F / (m · g)`. A measure of how hard the structure and materials are working.
2. Specific thrust: `F / ṁ`, in m/s: effectively how much the air is sped up. High for fighters (about 700 to 1,000 m/s with reheat), low for big fans (about 250 to 300 m/s at take-off).
3. Thrust per unit of frontal area: `F / (π D²/4)`. What a supersonic aircraft cares about, because frontal area is drag.

*Worked example (table values).* GE9X: `T/W = 470,000 / (9,630 × 9.81) ≈ 5.0`; thrust per frontal area `470 / (π × 3.40²/4) ≈ 52 kN/m²`. F135 with reheat: `T/W = 191,000 / (2,900 × 9.81) ≈ 6.7`; `191 / (π × 1.09²/4) ≈ 205 kN/m²`. EJ200 with reheat: `T/W = 90,000 / (990 × 9.81) ≈ 9.3`. The fighter engines pack four times the thrust into each square metre of frontal area, and pay for it with roughly three to four times the fuel per unit of thrust when reheat is lit. And the pioneers: W.1 `3,800 / (250 × 9.81) ≈ 1.5`.

**Try it: four questions for the chart.** Each is answered by tapping an engine (any group; the chips and axes are the learner's tools).
1. "Which engine here pushes hardest for its weight?" → `ej200` (9.3) or `f119` (9.0) accepted. Feedback: "A fighter engine, of course: about nine times its own weight. Now look where it sits on bypass ratio: nearly zero. Lightness and thirst go together."
2. "Which airliner engine squeezes hardest?" → `ge9x` (60). `ultrafan` accepted with: "70, on a demonstrator. In certified engines it is the GE9X at 60."
3. "Which engine in airline service today moves its air most gently?" → `gtf` (12.5). Feedback: "The geared turbofan. The gear is what lets a fan that big turn slowly enough."
4. "Whittle's W.1 made 3.8 kN. Find an engine that makes about a hundred times that." → `xwb` (375) or `ultrafan` (≈380). Feedback: "The Trent XWB: about 100 times the thrust, 74 years later, from an engine about 29 times heavier."
Completion writes `a10`.

**Go deeper.**
*Graduate.* Why the families differ. Short-haul engines fly six or more cycles a day, so time on wing and maintenance cost weigh as much as fuel: moderate temperatures, robust margins, two competing answers on the A320neo (LEAP: direct drive, hot, light; geared turbofan: cooler core, slower fan). Long-haul engines burn their own weight in fuel in about an hour and a half of cruise, so fuel is everything: pressure ratio 50 to 60, the hottest materials. Fighter engines are sized by thrust per frontal area and thrust-to-weight, with fuel burn third. Families also share cores: the CFM56's came from the F101 bomber engine; the LM2500's from the TF39. Read: Cumpsty ch. 12 onwards (the engine for a new airliner, and for a fighter); Walsh ch. 1; Epstein; *Jane's Aero-Engines* for data.
*PhD.* Public engine data are sparse, rounded and sometimes strategic, so building your own database is a research skill. The ICAO Aircraft Engine Emissions Databank gives measured fuel flow at four thrust settings for every certified engine above 26.7 kN; type-certificate data sheets give masses, limits and speeds. From these, cycle parameters can be inferred by fitting a model (the notebook in §9.5 starts this). Open questions: how far trend lines can be extrapolated when each lever is near a physical limit, and how to compare architectures fairly when installation effects dominate.

**Check yourself.**
1. A fighter engine has a much higher thrust-to-weight ratio than an airliner engine mainly because:
   - A. It uses stronger fuel. *Not quite: the same kerosene family.*
   - **B. It is designed for thrust from a small, light package (tiny bypass, reheat), accepting far higher fuel burn.** *Right.*
   - C. It has more shafts. *Not quite: usually the same two.*
2. Two engines power the same A320neo: one has 7 low-pressure turbine stages, the other 3. The one with 3 must have:
   - A. A hotter combustor. *Not quite.*
   - **B. A gearbox letting its turbine spin much faster than its fan.** *Right (lesson: shafts and gears).*
   - C. A lower bypass ratio. *Not quite: it is slightly higher.*
3. Which pairing of goal and design feature is wrong?
   - A. Long-haul fuel burn: very high pressure ratio. *This pairing is right.*
   - **B. Supersonic flight: very high bypass ratio.** *Right, this is the wrong pairing: supersonic engines need small frontal area and fast jets.*
   - C. Hovering: a very large rotor driven by a shaft. *This pairing is right.*
4. (stretch) Thrust grows roughly with fan diameter squared. A fan 1.4 times wider gives about:
   - A. 1.4 times the thrust. *Not quite: area, not diameter.*
   - **B. Twice the thrust.** *Right: 1.4² ≈ 2. Compare the LEAP (1.98 m, 143 kN) with the Trent XWB (3.00 m, 375 kN): 1.5 times wider, 2.6 times the thrust.*
   - C. Four times the thrust. *Not quite: that would need twice the diameter.*

### 8.12 a13 · Read a cutaway like a mechanic · Intermediate

**Stage.** Dial at Turbofan, exploded, pose `exploded`, `spools` off. Readouts: **Parts named** ("0 of 12"), **Streak**. The game below runs on the model.

**Hook.** *Take the back off an old clock and at first it is a blur of brass. Then you spot the spring, follow one gear to the next, and in five minutes you can say what every wheel is for. An engine with a slice cut out of it is the same puzzle, and after this module you already know the answer. You just need a way of looking.*

**Intuition.** Every museum cutaway, every poster and every photo of an engine in pieces can be read with the same five questions. Ask them in order and the blur resolves.

1. **Which way does the air go?** Find the biggest opening: that is the front. Blades that get shorter as you go back are a compressor. Blades that get longer are a turbine. The air is being packed, then let go.
2. **Where is the fire?** Between the compressor and the turbine, a short ring with fuel pipes poking into it and no rotating blades at all.
3. **Is there a second way through?** A wide passage around the outside of the core means a turbofan. Compare its height with the core's to guess the bypass ratio.
4. **How many shafts?** Look at the centre line for tubes nested inside each other, and count which wheels are joined to which.
5. **What's bolted on?** A box of gears on the underside driving pumps and a generator; a computer on the fan case; a starter. And at the very back: a plain cone (airliner), or a long pipe with a ring of petals (afterburner).

Colour helps too. Cold-end parts are pale: aluminium, titanium, composite. Hot-end parts are darker nickel alloy, often stained straw-brown and blue by heat.

**In the engine.** An engine is built as a handful of **modules** that unbolt from one another: fan, low-pressure compressor, high-pressure compressor, combustor, high-pressure turbine, low-pressure turbine, and the accessory gearbox. The exploded view here pulls it apart exactly where a workshop would. That is deliberate design: when one module wears out, it can be swapped without scrapping the rest (module O).

**The maths.** (Advanced: how to squeeze numbers out of a picture.)
1. Bypass ratio from a section drawing. Flow is roughly proportional to passage area just behind the fan.
   `bypass ≈ (R_fan² − R_splitter²) / (R_core,outer² − R_core,inner²)`
2. Pressure ratio from how much the compressor passage shrinks. With roughly constant flow speed, area falls as density rises.
   `pressure ratio ≈ (A_in / A_out)^1.4`
3. Or count stages: each compressor stage multiplies pressure by about 1.2 to 1.5.

*Worked example: our engine, measured on the section* (use the Stations pose and read radii from the floor ruler). Fan radius 2.00, splitter 0.97; core passage 0.92 outside, 0.70 inside. `bypass ≈ (4.00 − 0.94)/(0.85 − 0.49) = 8.6`. Now a real compressor: if a photograph shows the exit passage about eight times smaller in area than the inlet, `pressure ratio ≈ 8^1.4 ≈ 18`. (Our model's compressor is drawn with a gentler squeeze than a real one, so that its last blades stay big enough to see.)

**Try it: name that part, then name that engine.**
- **Part A, 12 rounds on the exploded model** (2D section in the fallback). Rounds 1 to 6, prompt "Tap the {name}": fan; low-pressure compressor; high-pressure compressor; combustor; high-pressure turbine; low-pressure turbine. Rounds 7 to 9, a part is lit with the leader line and three names are offered: the gearbox (Dial moves to Geared fan first); the afterburner's flame holders (Low-bypass); the free power turbine (Turboprop). Rounds 10 to 12, "Which shaft does the lit part ride on?" with options "the fan's shaft", "the core's shaft", "neither: it doesn't turn": fan (fan's); high-pressure turbine (core's); combustor (neither). Right: tick, one-line fact, streak +1. Wrong: the correct part pulses and its one-line fact is shown; streak resets; the round repeats at the end. One-line facts: fan "Makes most of the thrust."; low-pressure compressor "Rides behind the fan on the same shaft, giving the core a head start."; high-pressure compressor "Nine stages here; watch the blades shrink."; combustor "The only module with no spinning parts."; high-pressure turbine "The hardest-working metal on Earth: each blade passes about as much power as a racing car's engine."; low-pressure turbine "Many stages, because it turns slowly with the fan."; gearbox "Lets the fan turn three times slower than its turbine."; flame holders "Sheltered spots where the afterburner's flame can hang on."; free power turbine "Joined to the core only by gas."
- **Part B, four mystery sections.** Four unlabelled silhouettes from `drawSection` at s = 6, 3 (with the gearbox glyph), 1 and 5 (with the jet pipe), shown one at a time in random order with four options (Turbojet, Geared turbofan, Turboprop, Low-bypass with afterburner). After each answer the five clues are listed against that silhouette ("No passage around the core; one shaft: turbojet.").
- Completion (12 of 12 named, 4 of 4 answered) writes `a13`. Then the caption offers the offline worksheet: "Now try it on a real engine: the labelling worksheet is in this module's exercises folder, and there is a real one near you in most big science museums."

**Go deeper.**
*Graduate.* What a workshop sees that a cutaway does not: borescope ports for looking inside without dismantling; life-limited parts (discs and shafts retired at a fixed number of flights); typical damage (leading-edge erosion on compressor blades, burnt and cracked first-stage turbine vanes, coating loss); the split of a shop visit's cost (the hot section dominates). Where to see real ones: the Science Museum, London (Whittle's W.1 and the aircraft it flew in); the Deutsches Museum, Munich (Jumo 004); the Smithsonian National Air and Space Museum, Washington (Whittle W.1X, Jumo 004 and later engines); the Rolls-Royce Heritage Trust, Derby. Check opening arrangements before travelling. Read: RR (the chapters on manufacture, maintenance and overhaul); module O.
*PhD.* Working backwards from geometry to performance and weight is a research method in its own right: preliminary-design tools estimate an engine's mass and dimensions from its flow path. Read: E. Onat and G. W. Klees, "A method to estimate weight and dimensions of large and small gas turbine engines", NASA CR-159481 (1979); Kurzke (preliminary design chapters).

**Check yourself.**
1. On a cutaway, blades that get steadily shorter from front to back belong to:
   - **A. A compressor.** *Right: the air is being packed tighter and needs less room.*
   - B. A turbine. *Not quite: turbine blades get longer as the gas expands.*
   - C. The fan. *Not quite: the fan is a single large stage (or three on a fighter engine).*
2. You see a short ring with pipes entering it and no rotating blades, between two bladed sections. It is:
   - A. The gearbox. *Not quite: that hangs outside the casing or sits behind the fan.*
   - **B. The combustor.** *Right.*
   - C. The nozzle. *Not quite: the nozzle is at the very back.*
3. A section drawing shows a fan of radius 1.0 and a core passage from radius 0.30 to 0.45, with the splitter at 0.48. Roughly what bypass ratio?
   - A. About 2. *Not quite: redo the areas: (1.0² − 0.48²) over (0.45² − 0.30²).*
   - **B. About 7.** *Right: 0.77 / 0.11 ≈ 6.8.*
   - C. About 20. *Not quite.*
4. Why are engines built as separable modules?
   - A. To make them lighter. *Not quite: the bolted joints add weight.*
   - **B. So a worn section can be replaced or overhauled without scrapping or stripping the whole engine.** *Right.*
   - C. Because each module is made in a different country. *Not quite: often true, but a result, not the reason.*

### 8.13 a12 · Fighters and afterburners · Advanced

**Stage.** Dial at Low-bypass, lever at Take-off, reheat off, pose `whole` then `reheat`. Readouts: **Thrust** (kN), **Fuel flow** (kg/s = `thrustKN × tsfc`). Scorecard with a fifth meter for this lesson only: "Thrust per square metre of front" = `thrustKN(s, M, o) / (π/4 × diaM(s, 50)²)`. The context pill "Reheat: off / on".

**Hook.** *A marathon runner and a sprinter are both superb athletes. One sips energy for two hours. The other burns through everything in ten seconds and wins by getting there first. A fighter's engine has to be both, and it switches between them with one movement of the pilot's hand.*

**Intuition.** An airliner engine is a marathon runner. A fighter needs something else: huge thrust from a slim engine (a wide one would be all drag at supersonic speed), and the ability to double its effort for a minute or two in a fight or a climb.

Hence three features you can see. **A small fan and little bypass**, 0.3 to about 1: just enough cold air to save fuel when cruising and to cool the outside of the engine. **A long pipe on the back**, the **afterburner** (the British say reheat). The exhaust still has plenty of unburned oxygen, so spray in more fuel and light it, and the jet gets far hotter and faster. Thrust rises by about a half. Fuel flow rises three or four times. It is the most wasteful and the most effective trick in propulsion. And **a nozzle made of moving petals**, because a jet that hot needs a bigger hole to get out of.

The best modern fighters can also fly faster than sound **without** reheat, called supercruise, by having an engine that is very nearly a turbojet.

**In the engine.** Press Reheat. Fuel sprays from the ring of spray bars; the flame anchors behind the V-shaped gutters (in a 1,000 km/h gale, a flame needs a sheltered spot to hold on to); the pipe fills with fire; and the nozzle petals swing open. In the plume you can see **shock diamonds**: the jet is supersonic, and it rings like a bell as it settles to the pressure of the air around it. Look also at the front: three fan stages instead of one, because a fighter's fan has to squeeze more than three times harder than an airliner's.

**The maths.** (Graduate)
1. A jet's speed out of a nozzle goes with the square root of its temperature, for the same pressure ratio.
   `Vj ∝ √Tt7`
   Reheat from about 1,000 K to about 2,000 K: `√2 ≈ 1.4`. About 40 to 50% more thrust when parked; more in flight, because the gain is all net.
2. The nozzle is choked: its throat passes a mass flow proportional to pressure × area ÷ √temperature. To pass the same flow at twice the temperature without raising pressure, the throat must open.
   `A8 ∝ √Tt7`     so the throat area grows by about 40%.
   If it did not, pressure would back up into the fan and stall it. This is why the petals move.
3. The fuel bill. Heating every kilogram of exhaust by 1,000 K takes `cp·ΔT / heating value ≈ 1.2 × 1,000 / 43,000 ≈ 0.028 kg` of fuel. The core used about 0.02 kg per kilogram of its own air. With bypass 0.7, the reheat fuel is `0.028 × 1.7 ≈ 0.048`, on top of 0.020: fuel flow × 3.4.
4. Why it is wasteful. Heat turns into jet energy in proportion to how much the gas can expand afterwards. Burned in the core at 40 atmospheres, ideal efficiency is 65%. Burned in the jet pipe at about 3 atmospheres: `1 − 3.3^(−0.286) ≈ 29%`.

*Worked example: F100-PW-229 (Maker; about).* Dry thrust 79 kN at about 0.76 lb of fuel per lbf per hour. With reheat 129 kN (+64%) at about 1.94. Fuel flow rises by `(129 × 1.94)/(79 × 0.76) ≈ 4.2` times. At that rate a fighter's entire internal fuel lasts a few minutes.
*F135:* 125 kN dry, 191 kN with reheat: +53%.

**Try it: scramble.**
- Step 1: "Light the reheat." (pill) A widget row appears: "Nozzle throat area" slider, 100% to 160%, starting at 100%, with an indicator "Fan: happy / about to stall". With reheat on, the fan is happy only for 135% to 150%; below 135% the indicator reads "about to stall" and the stage shows the fan-face ribbons stuttering (a visual only; reduced motion: text only). Goal: reheat on and slider in 135 to 150 for 1 s. Feedback: "There. The throat is about 43% bigger, which is √2: the same air, twice as hot, needs that much more room. Real engines do this automatically in a fraction of a second."
- Step 2: "You have 3 tonnes of fuel. At Mach 0.9, how long does it last with reheat, and without?" (lever animates to 0.9.) Two values appear as the learner toggles reheat: minutes = `3,000 / (fuel flow × 60)` using this lesson's readouts, and distance = minutes × speed. Goal: both states visited. Feedback: "{t_dry} minutes dry, {t_wet} with reheat. A fighter pilot treats reheat like a sprint: priceless for a minute, ruinous for ten."
- Step 3: "Reheat off. Fly at Mach 1.6. Drag the dial to get the most thrust per square metre of front." Goal: s ≥ 5.4. Feedback: "Bypass ratio about 0.3: the F-22's recipe. An engine that is nearly a turbojet keeps its thrust at supersonic speed without reheat. That is supercruise."
- Completion writes `a12`.

**Go deeper.**
*Graduate.* The mixed-flow turbofan: the two streams must arrive at the mixer at nearly the same static pressure, which ties fan pressure ratio to the core's expansion and leaves bypass ratio as a dependent variable; throttle the engine and its bypass ratio changes by itself. Afterburner design: flame holding (blow-off scales with a Damköhler number based on gutter width and velocity), combustion instabilities ("screech" at kilohertz frequencies, damped by the perforated liner; lower-frequency "rumble"), light-off transients and nozzle scheduling. Intake and engine compatibility at high angle of attack. Signature. Read: Mattingly ch. 7 and 8; J. D. Mattingly, W. H. Heiser and D. T. Pratt, *Aircraft Engine Design*, 2nd ed., AIAA (2002); G. C. Oates (ed.), *Aerothermodynamics of Aircraft Engine Components*, AIAA (1985); Kerrebrock ch. 4.
*PhD.* Variable and adaptive cycles: a third stream of air that can be switched between raising bypass ratio for cruise and feeding the core for combat, and that doubles as a heat sink for the aircraft's electronics. Thermal management, not thrust, is increasingly the limiting constraint. Read: J. E. Johnson, "Variable cycle engine developments at General Electric, 1955 to 1995", in *Developments in High-Speed Vehicle Propulsion Systems*, AIAA Progress in Astronautics and Aeronautics 165 (1996); J. A. Lovett et al., "Development needs for advanced afterburner designs", AIAA 2004-4192; module N.

**Check yourself.**
1. Where does an afterburner burn its fuel?
   - A. In the main combustor, by adding more fuel there. *Not quite: the turbine could not survive it.*
   - **B. In the jet pipe behind the turbine, using oxygen the core did not consume.** *Right: no turbine has to survive the result.*
   - C. In the bypass duct only. *Not quite.*
2. Lighting reheat raises thrust by about half and fuel flow by about:
   - A. Half. *Not quite: that would make reheat as efficient as the core.*
   - **B. Three to four times.** *Right: the heat is added at low pressure, where little of it can be turned into jet energy.*
   - C. Ten times. *Not quite.*
3. Why must the nozzle open when reheat is lit?
   - **A. The same mass of gas, now roughly twice as hot, needs about 40% more throat area, or pressure backs up and stalls the fan.** *Right.*
   - B. To let more air in. *Not quite: air enters at the front.*
   - C. To cool the nozzle. *Not quite.*
4. Why do fighter engines have low bypass ratios?
   - A. Fans are too fragile for combat. *Not quite.*
   - **B. Supersonic flight needs high thrust per frontal area and a fast jet; a wide fan would mostly make drag.** *Right.*
   - C. To make room for the pilot. *Not quite.*
5. (stretch) Throttle back a mixed-flow turbofan and its bypass ratio:
   - A. Stays fixed, set by the hardware. *Not quite: nothing in the hardware fixes it.*
   - **B. Rises: the core swallows less while the bypass duct takes up the difference.** *Right: bypass ratio is a result of matching, not a dial setting.*
   - C. Falls to zero. *Not quite.*

### 8.14 Finish card (after the Studio)

```
[eyebrow]  ONE FIRE
[title]    Same fire. Nine engines. You know why.
[body]     Thrust is air thrown backwards. It is cheapest when the jet leaves only a little faster than you fly.
           So slow aircraft want vast, gentle propulsors; fast ones want slim, fierce ones; and the fastest need
           no machinery at all. Everything else in this module was a consequence.
[primary]  Next: how air and heat behave  →      (tree link to module T; Foundations if not yet started)
[link]     Keep playing with the engine
```

### 8.15 Glossary (search index and one-line part descriptions; final copy)

| Term | One line |
|---|---|
| Thrust | The forward push you get from throwing air backwards. |
| Mass flow | How many kilograms of air pass through each second. |
| Jet speed | How fast the exhaust leaves, measured from the engine. |
| Bypass ratio | Kilograms of air going around the core for each kilogram going through it. |
| Core (gas generator) | Compressor, combustor and the turbine that drives the compressor: the fire. |
| Intake | The shaped mouth that delivers smooth air to the first blades. |
| Fan | The big front stage of a turbofan; it makes most of the thrust. |
| Propeller | An uncased fan with a few long blades, for slower flight. |
| Open fan | A fan with no casing but many swept blades, meant to hold propeller efficiency up to jet speeds. |
| Compressor | Rows of spinning blades that squeeze the air. |
| Combustor | The ring-shaped furnace where fuel burns. |
| Turbine | Rows of blades the hot gas pushes round; it drives the compressor and fan. |
| High-pressure turbine | The first turbine, just behind the fire; it drives the core's compressor. |
| Low-pressure turbine | The later turbine stages; they drive the fan. |
| Power turbine | A turbine whose only job is to turn an output shaft. |
| Nozzle | The exit that turns leftover pressure into jet speed. |
| Bypass duct | The passage that carries the fan's cold air around the core. |
| Spool | One shaft with everything bolted to it. |
| Gearbox (fan drive) | Gears that let the fan turn slower than its turbine. |
| Accessory gearbox | A gear case on the outside, driving pumps and the generator. |
| Afterburner (reheat) | A pipe behind the turbine where extra fuel is burned for a burst of thrust. |
| Flame holder | A V-shaped gutter that gives a flame a sheltered place to burn. |
| Variable nozzle | Moving petals that change the size of the exit. |
| Shock wave | A sudden jump in pressure in air moving faster than sound. |
| Spike | The pointed centre of a supersonic intake; it makes the shock that squeezes the air. |
| Ram compression | The squeeze air gives itself when it is slowed from high speed. |
| Ramjet | An engine with no moving parts that relies on ram compression; it burns with the air slowed below the speed of sound. |
| Scramjet | A ramjet that burns its fuel while the air is still supersonic. |
| Pulse jet | A valved pipe that burns in rapid bursts. |
| Turbojet | All the air goes through the core and out as one fast jet. |
| Turbofan | A core driving a fan that pushes extra air around it. |
| Turboprop | A core driving a propeller through a gearbox. |
| Turboshaft | A core whose only output is a turning shaft. |
| APU | A small turboshaft in the tail that makes electricity and air on the ground. |
| Aeroderivative | An aircraft engine core adapted to drive ships, pumps or generators. |
| Station number | The standard number for a place along the engine (2 compressor face, 3 compressor exit, 4 combustor exit, 5 turbine exit, 9 jet exit). |
| Overall pressure ratio | Pressure at the compressor exit divided by pressure at its face. |
| Turbine entry temperature | Gas temperature leaving the combustor; the hottest in the engine. |
| Propulsive efficiency | The share of the jet's energy that pushed the aircraft rather than stirring the air. |
| Thermal efficiency | The share of the fuel's energy that became jet or shaft power. |
| Specific fuel consumption | Fuel burned per unit of thrust per unit of time; lower is better. |
| Supercruise | Flying faster than sound without reheat. |
| FADEC | The engine's computer (see the knowledge tree's control stop). |


---

## 9. The capstone: the Studio, and the offline work

### 9.1 What it is

The Studio is lesson 14 on the path and the reason the Dial exists. The learner is handed seven jobs. For each one they choose an engine, say why, and then fly the job and see what their choice costs. Nothing is right "because the page says so": every verdict is a number from the napkin model (§6), set beside the same number for the other eight engines, with one paragraph that explains the gap.

Three rules make it a test of understanding and not of patience:

1. **Predict first.** While a mission is being chosen, the Dial's live curve and the scorecard are hidden. The learner commits before they see the numbers. After the verdict, both come back and the learner may try every other engine freely.
2. **A reason is part of the answer.** One point of the three comes from picking the reason that matters most for this job.
3. **Wrong is interesting.** A turbojet on a regional hop is not rejected: it is flown, and the learner watches it burn three times the fuel. Only engines that physically cannot do the job ("no thrust standing still") stop early, and the page says which law stopped them.

Any mission can be opened at any time, in any order. The Studio is listed on the path from the start with the note "Best after Act II"; opening it early is allowed.

### 9.2 Flow and layout

**States** (inside `lesson(13)`): `board` → `brief(m)` → `choose(m)` → `reason(m)` → `fly(m)` → `verdict(m)` → `board`.

| State | Stage | Caption or sheet | Primary button |
|---|---|---|---|
| `board` | engine at the learner's last Dial position, slow turntable, pose `whole` | Mission board (below) | "Start: {first unscored mission}" |
| `brief` | engine dims to 40%; a 2D mission strip is drawn above the Dial: a line profile of the flight (height against time) with the mission's points marked | Brief: eyebrow "MISSION 2 OF 7", title, 2 to 3 sentences, 3 requirement chips | "Choose an engine" |
| `choose` | full brightness; Dial free; lever locked at the mission's first point; curve and scorecard hidden; option switches for this mission appear as context pills | one line: "Drag the dial to the engine you would fit. No numbers yet: decide first." plus the name and one-line description of the current Dial position | "Fit this engine" |
| `reason` | unchanged | "Why this one?" and four option buttons (quiz option component) | none until a reason is tapped; then "Fly the mission" |
| `fly` | lever animates through the mission points (1.6 s per point, 600 ms under reduced motion with no camera move); plume, ribbons and heat follow; a fuel counter runs up; an engine that cannot do a point stops there with the lever shaking once (6 px, 200 ms; none under reduced motion) | one line per point as it is flown: "Take-off: 280 kN needed. Made it." | "Skip" (ghost) |
| `verdict` | engine stays at the chosen position; curve and scorecard return; a ghost outline of the best engine can be toggled ("Show the best fit") | Verdict (below) | "Next mission" (or "Try another engine" if the score is below 3) |

**Mission board.** Seven rows (never a grid, so it reads on a phone): a 96 × 48 silhouette of the aircraft or machine (inline SVG, stroke only), mission title, one-line need, and the best score so far as three small discs (filled `--s-ink` for points earned). Header: "The Studio · 9 of 21 points". Footer link: "How the scoring works" (expands in place: the three rules above in 3 lines).

**Verdict.** In this order:
1. Headline, 26 px: one of "Chief engineer's choice" (3 points), "Sound choice" (2), "It flies, but" (1), "Back to the drawing board" (0).
2. Verdict rows (component in §4.2), at most five: Fuel for the mission; Engine weight; Size of the front; Take-off noise; Moving parts. Each: label, three-segment band, value, one short sentence. Rows that do not apply to a mission are left out (listed per mission below).
3. "All nine engines on this job": ranked horizontal bars of mission fuel, the learner's choice marked `--accent`, engines that cannot do it listed underneath as "Can't: {reason}". Tapping a bar moves the Dial there and re-flies.
4. Feedback paragraph for the chosen engine (final copy below), then the reason feedback.
5. "What flies this for real": one line naming real engines, linking to the Compare view with them selected.

**Layouts.**
- **Wide (≥ 1100):** the caption column (left, 420 px) holds brief, reason and verdict; when the verdict is taller than the safe height it scrolls inside the column under a 24 px fade. The engine keeps the right 60% (safe rectangle as §3.4). The Dial and lever stay in place.
- **Pane (600 to 1100):** the verdict opens as the Notebook sheet at half height (engine visible above it, pose `whole` re-framed into the upper half); dragging the sheet up gives full height.
- **Phone (< 600):** a vertical flow. `brief`, `choose` and `reason` use the bottom caption (max 46% of the height); in `choose` the Dial is the only control shown and the option pills sit directly above it; `verdict` is a full-screen sheet with a 96 px live engine strip pinned at the top (the 2D section, so it costs no second WebGL view), verdict rows stacked, bars below. One primary button fixed at the bottom of the sheet.

**Storage.** `jet-arch-studio[missionId] = {arch: s rounded to 0.05, opts: {...}, reason: index, score: 0..3}`; the best score per mission is kept, the latest choice is shown. Scoring all seven (any score) completes the Studio; 14 points or more changes the finish card's eyebrow to "ONE FIRE · CHIEF ENGINEER".

### 9.3 Sizing and scoring rules (tested; copy exactly)

A mission is a list of points the engine must meet. `F` is thrust per engine in newtons, `h` the hours spent there, `rh:1` marks points where reheat may be used if the learner fitted it.

```js
const MISSIONS = {
  regional: { n:1, pts:[{name:'Take-off',M:0.2,F:35e3,h:0.05},{name:'Cruise',M:0.45,F:9e3,h:1.2}], diaMax:5.0 },
  longhaul: { n:2, pts:[{name:'Take-off',M:0.25,F:280e3,h:0.05},{name:'Cruise',M:0.85,F:65e3,h:15}], diaMax:4.3 },
  heli:     { n:3, pts:[{name:'Hover',M:0,F:45e3,h:2.5}], load:'rotor', diaMax:0.8 },
  apu:      { n:4, shaftKW:340,   hours:0.75, opts:['core'] },
  power:    { n:5, shaftKW:30000, hours:24,   opts:['steam'] },
  fighter:  { n:6, pts:[{name:'Take-off',M:0.2,F:100e3,h:0.02,rh:1},{name:'Patrol',M:0.9,F:20e3,h:1.5},
                        {name:'Supercruise',M:1.6,F:45e3,h:0.25},{name:'Dash',M:2.0,F:80e3,h:0.1,rh:1}],
              diaMax:1.3, opts:['reheat'] },
  hyper:    { n:7, pts:[{name:'Cruise',M:6,F:20e3,h:0.13}], diaMax:1.0, opts:['booster'] }
};

// Thrust missions. Returns null if the engine makes no thrust at any point.
function evalMission(id, s, o) {                 // o = {reheat:bool}
  const ms = MISSIONS[id]; let mc = 0;
  for (const pt of ms.pts) {
    const p = perfAt(s, pt.M, { load: ms.load, reheat: !!(o && o.reheat && pt.rh) });
    if (!(p.Fs > 0)) return { cannot: pt.name };
    mc = Math.max(mc, pt.F / (p.Fs * delta(pt.M)));      // core flow (kg/s at sea level) that meets the hardest point
  }
  let fuel = 0;
  for (const pt of ms.pts) {
    const p = perfAt(s, pt.M, { load: ms.load, reheat: !!(o && o.reheat && pt.rh) });
    fuel += pt.F * p.tsfc * pt.h * 3600;                 // kg
  }
  return { mc, fuelT: fuel / 1000, wt: s < 0.5 ? 60 + 0.12 * mc * 366 : weightKg(s, mc),
           dia: diaM(s, mc), noise: noiseDb(s, { reheat: !!(o && o.reheat) }) };
}

// Shaft missions (apu, power). Only the turboshaft end of the dial can do them.
const APU_SIMPLE = { opr: 8, T4: 1250, k: 0.65 };
function evalShaft(id, o) {                      // o = {core:'simple'|'today', steam:bool}
  const ms = MISSIONS[id], core = (o && o.core === 'simple') ? APU_SIMPLE : CORES.today;
  const p = perfAt(0, 0, { core, load: 'generator' });
  let eta = p.shaftkW * 1000 / (p.f * 43e6);             // shaft work / fuel energy
  if (o && o.steam) eta = eta + (1 - eta) * 0.34;        // steam turbine recovers about a third of the rejected heat (as lesson a8)
  const kgPerH = ms.shaftKW * 3600 / (eta * 43e3);
  return { eta, kgPerH, fuelT: kgPerH * ms.hours / 1000, mc: ms.shaftKW / p.shaftkW,
           wt: 60 + 0.12 * ms.shaftKW, exhaustK: p.Tjet };
}
```

Extra rules the napkin cannot know, applied by the Studio:
- **Ramjet and scramjet need a start.** On every mission whose first point is below Mach 1, they stop at that point: "No ram, no squeeze: it makes no thrust standing still." The napkin's small positive ramjet thrust at Mach 0.2 is ignored here. On `hyper` they need the booster option on.
- **Turbomachines above Mach 3.5** already return no thrust (the T3 limit, §6.2).
- **Shaft missions** accept `s < 0.5` only. `0.5 ≤ s < 1.5` (turboprop) gets the near-miss message. Everything else: "This job needs a turning shaft, not a push."
- **Weights are the roughest numbers in the page** (a rule of thumb, right to about 30%). Every weight in the Studio is shown with "about" and rounded to two figures.

**Verdict bands.** For Fuel and Engine weight: strong if within 15% of the best engine on this mission, fair if within 60%, poor beyond. For Size: strong if `dia ≤ diaMax`, fair up to 1.25 × `diaMax`, poor beyond. For Noise: strong at −20 dB or quieter against the turbojet, fair to −5 dB, poor above. Moving parts is a fixed judgement per architecture: turbojet, ramjet "few"; turbofan, turboprop, turboshaft "moderate"; geared fan, low-bypass with reheat, open fan, scramjet (cooling, fuel as coolant) "many".

**Class and score.** Each mission lists its `best`, `ok` and `cannot` choices below (anything else that flies is `poor`). Engine points: best 2, ok 1, poor 0, cannot 0. Reason point: 1 if the learner picked the reason marked ✓. `selfTest` checks that, on the five thrust missions, every `best` is inside `diaMax` and within 10% of the lowest fuel among choices that fit inside `diaMax`, and that every `cannot` is refused by the rules above.

**Expected numbers** (from the code above; `selfTest` compares fuel to ±1% and weight and diameter to ±3%, since they are rounded here). Fuel in tonnes per engine for the mission, weight in kg, front diameter in m.

| Mission | Turboshaft | Turboprop | Open fan | Geared fan | Turbofan | Low-bypass | Turbojet | Ramjet | Scramjet |
|---|---|---|---|---|---|---|---|---|---|
| regional fuel | cannot | 0.38 | 0.39 | 0.51 | 0.55 | 0.96 | 1.16 | cannot (start) | cannot |
| regional dia | | 4.65 | 2.16 | 1.36 | 1.24 | 0.74 | 0.63 | | |
| longhaul fuel | cannot | 214.6 | 63.2 | 58.4 | 60.2 | 87.6 | 101.5 | cannot (start) | cannot |
| longhaul weight | | 32,500 | 7,900 | 11,600 | 11,300 | 12,800 | 14,300 | | |
| longhaul dia | | 28.0 | 6.81 | 4.11 | 3.72 | 2.18 | 1.85 | | |
| heli fuel (rotor) | 0.41 | 1.24 | 1.47 | 2.60 | 3.02 | 6.94 | 8.75 | cannot | cannot |
| fighter fuel, dry | cannot | cannot | cannot | cannot | cannot | 5.27 | 5.56 | cannot (start) | cannot |
| fighter weight, dry | | | | | | 6,800 | 5,600 | | |
| fighter fuel, reheat | | | | | | 5.81 | 5.87 | | |
| fighter weight, reheat | | | | | | 3,200 | 3,200 | | |
| fighter dia, dry / reheat | | | | | | 1.59 / 1.09 | 1.16 / 0.87 | | |
| hyper fuel (with booster) | cannot | cannot | cannot | cannot | cannot | cannot | cannot | 1.56 | 1.16 |
| hyper weight | | | | | | | | 910 | 205 |

Shaft missions: `apu` simple core 23.9%, 119 kg/h, 89 kg per turnaround; today's core 41.7%, 68 kg/h, 51 kg per turnaround. `power` today's core 41.7%, 6.03 t/h, 145 t a day; with the steam turbine 61.5%, 4.08 t/h, 98 t a day. In the turboshaft column of `heli`, the engine weighs about 160 kg (from `60 + 0.12 × kW`, 805 kW).

Along the dial between the detents the numbers move smoothly; two worth knowing for feedback: on `longhaul` the minimum is near s = 3.25 (bypass about 13); on `fighter` with reheat the minimum is near s = 5.2 to 5.5 (bypass about 0.3 to 0.5, 5.79 t, about 3,000 kg), and a bypass of 2.4 (s = 4.6) needs an engine of about 24 tonnes.

### 9.4 The seven missions (final copy)

For each: brief, requirement chips, options, the four reasons (✓ marks the one that scores; every reason has its feedback line), classes, and feedback by choice. `{…}` are live values.

#### Mission 1 · `regional` · The island hopper

**Brief.** *Seventy seats, forty-minute hops between islands, short runways, twelve flights a day.* The aircraft never climbs high and never goes faster than about 520 km/h (Mach 0.45). Fuel is most of the ticket price. Choose the engine for each wing.

**Chips.** Take-off 35 kN · Cruise Mach 0.45 · 1 h 15 per flight

**Rows shown.** Fuel, Size (limit 5.0 m: the wing is mounted high), Noise, Moving parts.

**Why this one?**
- ✓ "At this speed, the cheapest push comes from moving a lot of air very gently." *Yes. That is a propeller's whole job.*
- "Propellers are older, simpler technology." *Not the reason. A modern turboprop has a gearbox a turbofan does without. It wins on physics, not on simplicity.*
- "Jets cannot use short runways." *They can. The reason is fuel: at Mach 0.45 a fast jet wastes most of its energy in the wake.*
- "It needs to fly high to save fuel." *This aircraft never gets the chance: the hops are too short to climb far.*

**Classes.** best: turboprop. ok: open fan, geared fan, turbofan. cannot: turboshaft (as fitted it turns a shaft and pushes nothing), ramjet, scramjet. poor: low-bypass, turbojet.

**Feedback.**
- Turboprop: "Right engine. About {0.38} t of fuel a flight. A {4.65} m propeller takes a huge bite of air and speeds it up by only about {dV} km/h, so almost nothing is wasted in the wake. This is why the ATR 72 and Dash 8 look the way they do."
- Open fan: "On fuel it ties with the propeller. But its swept, fast-turning blades exist to keep working at Mach 0.8, and this aircraft never passes 0.45. You have bought a sports car for a school run. Workable; a plain propeller is the cheaper answer."
- Geared fan or turbofan: "It works, and passengers would enjoy the quiet. It burns about {x}% more fuel on every one of twelve flights a day, because its jet leaves faster than this slow aircraft can use. Regional jets exist; on hops this short their fuel bill is why turboprops survive."
- Low-bypass or turbojet: "It flies, and burns about {2.5 to 3} times the fuel. At Mach 0.45 a jet leaving at {Vj} km/h throws away about {1 − ηp}% of its energy stirring the air behind. Lesson a1 in one flight."
- Ramjet, scramjet: "It never leaves the gate. With no compressor it needs speed before it can squeeze air at all."
- Turboshaft: "Nearly. A turboshaft only turns a shaft. Give it a gearbox and a propeller and you have the right answer: move one notch right."

**Real engines.** PW127 (ATR 72), PW150 (Dash 8-400).

#### Mission 2 · `longhaul` · Fifteen hours non-stop

**Brief.** *A twin-engined airliner, 350 seats, fifteen hours across an ocean at Mach 0.85.* It will burn more than its passengers weigh several times over, so each percent of fuel is tonnes. It must also be quiet enough to leave a city at night, and the engines hang under the wing with the runway not far below.

**Chips.** Take-off 280 kN · Cruise Mach 0.85 for 15 h · Fits under a wing (4.3 m)

**Rows shown.** Fuel, Engine weight, Size, Noise, Moving parts.

**Why this one?**
- ✓ "The biggest gentle push that still fits under the wing and does not drag too much at Mach 0.85." *Yes. Bypass ratio is a trade, and this mission sits near its sweet spot.*
- "The highest bypass ratio always burns the least." *Not at Mach 0.85: try the turboprop. Past a point, a bigger propulsor costs more in drag and weight than it saves.*
- "A turbofan has the most thrust." *Thrust can be had from any of them by making it bigger. The question is what the thrust costs.*
- "It is the fastest engine." *Speed is set by the mission here. Faster engines exist and would burn far more.*

**Classes.** best: geared fan, turbofan (anything from s = 3 to s = 4.1). ok: open fan. poor: turboprop, low-bypass, turbojet. cannot: turboshaft, ramjet, scramjet.

**Feedback.**
- Turbofan (s 3.6 to 4.1): "Chief engineer's choice. About {60} t of fuel per engine, a {3.7} m front, and {29} dB quieter than a turbojet. This is the GE9X and the Trent XWB. A geared fan would save about 3% more: about {1.9} t a flight, at the price of a bigger nacelle and a gearbox carrying tens of megawatts. Nobody has put one on an aircraft this size yet; Rolls-Royce's UltraFan is the test of whether they should."
- Geared fan (s 3 to 3.6): "The lowest fuel on the board: about {58.4} t. Notice what you paid: a {4.1} m front that only just fits, and a gearbox carrying about {MW} MW that must not fail for fifteen hours over water. Today's big twins chose a direct-drive fan and gave up about 3%. Tomorrow's may choose as you did."
- Open fan: "At Mach 0.8 it would win. At 0.85 its blade tips are well past the speed of sound and the losses climb, so it burns about {8}% more than a geared fan, and a {6.8} m rotor will not fit under any wing. Slow the aircraft down, or mount the engines on the tail, and it becomes a real contender: that is exactly the argument the industry is having."
- Turboprop: "It gets off the ground beautifully, then meets Mach 0.85. A propeller's tips go supersonic long before the aircraft does and the efficiency collapses: about {215} t of fuel and a {28} m propeller. The dial's curve shows the cliff."
- Low-bypass, turbojet: "The 1958 answer. It works: the Boeing 707 crossed oceans on turbojets. It burns about {50 to 75}% more fuel than a modern turbofan and is about {21 to 29} dB louder. That gap is sixty years of history in one bar."
- Ramjet, scramjet: "It never leaves the ground."

**Real engines.** GE9X (777-9), Trent XWB (A350), GE90-115B (777-300ER).

#### Mission 3 · `heli` · The rescue helicopter

**Brief.** *A winch, a cliff, a storm. The aircraft must hang motionless in the air for as long as it takes.* Forward speed is zero. It needs 45 kN of lift, held for two and a half hours.

**Chips.** Hover, speed zero · 45 kN for 2.5 h · Engine must fit on the roof

**Rows shown.** Fuel, Engine weight, Size (of the engine, limit 0.8 m), Moving parts.

**Why this one?**
- ✓ "Standing still, the cheapest lift comes from the largest possible disc of air, moved as slowly as possible." *Yes: a 16 m rotor is the gentlest push of all.*
- "Turboshafts are the most powerful engines." *They are among the smallest. They win by what they drive.*
- "A jet's exhaust would be too hot for the people below." *True, and worth caring about, but the first problem is fuel: the jet would run dry in under an hour.*
- "Helicopters need torque." *They need lift. The rotor turns shaft power into lift very efficiently; that is the point.*

**Classes.** best: turboshaft (with rotor). poor: everything from turboprop to turbojet. cannot: ramjet, scramjet.

**Feedback.**
- Turboshaft: "Right. About {0.41} t of fuel for two and a half hours, from an engine you could lift with a friend: about {160} kg. All its output leaves on a shaft, and a rotor the size of a tennis court moves about {2.4} t of air a second downwards at about 35 km/h, a brisk cycling pace. Almost nothing is wasted."
- Turboprop: "A propeller pointed upwards. It works (tilt-rotor aircraft do roughly this) and burns about three times the fuel, because a 3 m disc has to throw its air much harder than a 16 m rotor to make the same lift."
- Fans and jets: "It can hover: the Harrier did, on a turbofan pointed down. It hovered for about ninety seconds at a time. Your choice burns about {x} t where the rotor burns 0.41, and the downwash would be {Tjet − 273} °C. The smaller and faster the jet, the dearer the lift."
- Ramjet, scramjet: "No speed, no squeeze, no thrust."

**Real engines.** T700 (Black Hawk), Arriel (H145 and many others), RTM322.

#### Mission 4 · `apu` · Lights and air at the gate

**Brief.** *An A320 is parked for 45 minutes between flights. It needs about 340 kW: electricity for the cabin and compressed air for cooling and for starting the main engines.* It will do this eight times a day, then be carried as dead weight for the other twenty hours.

**Chips.** 340 kW of shaft power · 45 minutes, 8 times a day · Carried as dead weight in flight

**Options.** Core: "Simple and tough (pressure ratio 8, 1,250 K)" or "Best available (pressure ratio 40, 1,700 K)".

**Rows shown.** Fuel per turnaround, Engine weight, Moving parts, plus a text row "Can it be built this small?"

**Why this one?**
- ✓ "The job is shaft power, in small amounts, from a machine that must be cheap, light and start every time." *Yes. For this job, simple beats efficient.*
- "The most efficient core always wins." *Not when it runs six hours a day at a tiny size. See what happens to a pressure ratio of 40 when the blades are a few millimetres tall.*
- "It should give some thrust to help the aircraft." *It could not give enough to matter, and its exhaust points out of the tail cone at whatever is parked behind.*
- "It must be the same type as the main engines." *It shares nothing with them but the fuel.*

**Classes.** best: turboshaft with the simple core. ok: turboshaft with the best core; turboprop (near miss). cannot: all thrust engines.

**Feedback.**
- Turboshaft, simple core: "Right. About {89} kg of fuel per turnaround and about {100} kg of engine. It turns only about 24% of its fuel into shaft power, and nobody minds: it is cheap, it starts every time, and the alternative is idling a main engine, which burns about 290 kg for the same job (lesson a8). The real one is the Honeywell 131-9 in the tail cone."
- Turboshaft, best core: "On paper you saved about {38} kg per turnaround. In metal, this engine swallows about {0.9} kg of air a second. Squeeze that 40 times and the last compressor blades would be barely a millimetre tall, thinner than a grain of rice, with the gaps at their tips almost as big as the blades. The leakage eats the gain, and the price multiplies. Real small engines stay near pressure ratio 8 to 12 for this reason. Efficiency does not scale down."
- Turboprop: "Close. Take the propeller off and bolt on a generator, and you have it. One notch left."
- Any thrust engine: "This job needs a turning shaft, not a push. A parked aircraft has no use for thrust."

**Real engines.** Honeywell 131-9A (A320), APS3200 (A320), PW980 (A380).

#### Mission 5 · `power` · Keep the island's lights on

**Brief.** *An island of 40,000 people needs 30 MW of electricity, day and night.* Fuel arrives by ship and is the largest cost. There is no weight limit: the engine sits on concrete.

**Chips.** 30 MW of shaft power · 24 hours a day · Weight does not matter

**Options.** "Add a boiler and steam turbine on the exhaust (combined cycle)": on / off.

**Rows shown.** Fuel per day, Share of the fuel turned into electricity, Moving parts.

**Why this one?**
- ✓ "On the ground, nothing needs pushing: turn every bit of the fire into shaft power, then use the hot exhaust as well." *Yes. Free of weight limits, you can keep harvesting.*
- "A turbojet has the hottest, fastest exhaust, so the most energy." *That fast exhaust is the energy you failed to collect.*
- "Jet engines are too small to make useful electricity." *One core from a wide-body engine makes about 40 to 60 MW: a small town's worth.*
- "It must run on a special fuel." *Most burn natural gas or diesel; the core barely cares.*

**Classes.** best: turboshaft with steam on. ok: turboshaft with steam off; turboprop (near miss). cannot: all thrust engines.

**Feedback.**
- Turboshaft with steam: "Chief engineer's choice. The gas turbine turns about {42}% of the fuel into electricity and its exhaust leaves at about {445} °C. That is hot enough to boil water, so a steam turbine behind it collects about {20} points more: about {62}% in all, and {47} t of fuel saved every day. A plant this small would manage a little less in practice; the largest pass 63%. This is the most efficient heat engine people have built, and its heart is a jet engine."
- Turboshaft, no steam: "Sound. About {145} t of fuel a day at about {42}%. But look at the exhaust: {445} °C, pouring into the sky. On an aircraft you cannot carry a boiler. Here you can. Switch on the steam turbine."
- Turboprop: "Close: you do not need the propeller's gearbox. One notch left."
- Any thrust engine: "A jet in a field pushes against nothing useful. This job needs a shaft."

**Real engines.** LM2500 (from the CF6 core), LM6000, Siemens SGT-A35 (from the RB211).

#### Mission 6 · `fighter` · Scramble

**Brief.** *Take off in 400 metres. Patrol for ninety minutes at Mach 0.9. Then cruise at Mach 1.6 for fifteen minutes without reheat, and sprint to Mach 2 for six.* The engine has to fit inside the fuselage, and every kilogram of engine is a kilogram of fuel or weapons left behind.

**Chips.** Mach 0.2 to 2.0 · Supercruise at Mach 1.6 · Must fit inside the fuselage (1.3 m)

**Options.** "Fit an afterburner (reheat)": on / off.

**Rows shown.** Fuel, Engine weight, Size, Noise, Moving parts.

**Why this one?**
- ✓ "It needs a slim, fast jet for Mach 2, a little bypass for the long patrol, and reheat so the engine can be sized for the patrol and not the sprint." *Yes. Three demands, one compromise.*
- "Fighters need the most powerful engine there is." *The GE9X makes more than twice the thrust of any fighter engine. Fighters need thrust for their weight and frontal area.*
- "Reheat is the efficient way to fly fast." *It is the least efficient thing on this page: about three times the fuel for under half as much thrust again. It earns its place by being light and brief.*
- "Bypass air keeps the engine stealthy." *It does help cool the exhaust, but that is a bonus. The patrol fuel is the reason.*

**Classes.** best: low-bypass with reheat (4.9 ≤ s ≤ 5.8). ok: turbojet with reheat; turbojet without. poor: low-bypass without reheat; ramjet. cannot: everything with bypass above about 2 (s < 4.6), scramjet.

**Feedback.**
- Low-bypass with reheat: "Chief engineer's choice. About {5.8} t of fuel, about {3,200} kg of engine, {1.09} m across. The bypass air earns its keep on the ninety-minute patrol; the slim jet reaches Mach 1.6 dry; and the afterburner covers take-off and the six-minute sprint so the whole engine can be {2.1} times smaller. This is the F119 in the F-22, almost to the number."
- Low-bypass without reheat: "It burned the least fuel: about {5.3} t. But without reheat the engine itself must be big enough for the Mach 2 sprint, and it comes out at about {6,800} kg and {1.59} m across. It does not fit in the aircraft, and it weighs more than the fuel you saved several times over. Reheat is thirsty and brief; that is the right kind of expensive."
- Turbojet with reheat: "The 1960s answer, and a good one: light, slim, quick. It ties on the sprint and loses on the patrol, where a pure jet is too fast for Mach 0.9. If the mission were all sprint (an interceptor), you would be right. This is the J79 in the F-4."
- Turbojet without reheat: "It works, and it supercruises well: a dry turbojet is at its best near Mach 2. But it has to be sized for the sprint, about {5,600} kg, and it is wasteful on patrol. Concorde's answer; not a fighter's."
- Turbofan, geared fan, open fan, turboprop: "It patrols beautifully and never reaches Mach 1.6. A big fan's gentle jet leaves at about {Vj} km/h; you cannot push an aircraft faster than the air you throw backwards. And the nacelle would be a barn door."
- Ramjet: "It would love the sprint. It cannot take off, and at Mach 0.9 it barely breathes."

**Real engines.** F119 (F-22), EJ200 (Typhoon), F135 (F-35), F100 (F-15, F-16).

#### Mission 7 · `hyper` · Mach 6

**Brief.** *A test aircraft must cruise at Mach 6, about 6,500 km/h, for eight minutes.* At that speed the air arriving at the intake is already hotter than a turbine's exhaust.

**Chips.** Mach 6 for 8 minutes · 20 kN · Air arrives at about 1,500 °C once stopped

**Options.** "Rocket booster to carry it to Mach 4.5": on / off.

**Rows shown.** Fuel, Engine weight, Size, Moving parts, plus a text row "How does it get to Mach 6?"

**Why this one?**
- ✓ "At Mach 6 the air squeezes itself, and it must not be slowed all the way down or it gets too hot to burn usefully. So: no compressor, and burn in a supersonic stream." *Yes. That sentence is a scramjet.*
- "It has the most powerful compressor." *It has none. Any compressor blade would melt.*
- "Rockets are the only thing that works this fast." *A rocket works, and carries its own oxygen: about three quarters of its propellant weight. Breathing air saves that.*
- "It is the newest, so the best." *It is worse than every other engine on the dial below Mach 4. Each engine has its speed.*

**Classes.** best: scramjet with booster. ok: ramjet with booster. cannot: scramjet or ramjet without booster; every engine with a compressor.

**Feedback.**
- Scramjet with booster: "Chief engineer's choice. About {1.16} t of fuel and an engine of about {200} kg with no moving parts. The air crosses the combustor in about a thousandth of a second and the fuel must mix and burn in that time: lighting a match in a hurricane, and keeping it lit. The X-43A reached Mach 9.6 this way in 2004; the X-51A burned for about 210 seconds in 2013. Nobody yet flies one routinely."
- Ramjet with booster: "It works on the napkin, and burns about {34}% more. A ramjet slows the air to below the speed of sound before burning, and from Mach 6 that heats it to about {T} °C before any fuel is added: the walls suffer, and some of the fuel's energy goes into pulling air molecules apart and is lost. Ramjets rule from Mach 3 to 5. Above that, let the air keep some of its speed."
- Ramjet or scramjet, no booster: "It cannot start. No moving parts means no way to pull air in at rest. Every ramjet ever flown was carried or boosted to speed first. Switch on the booster."
- Any turbomachine: "It stops near Mach 3.5. By then the air leaving the compressor would be hotter than the compressor can survive ({T3} K against a limit of about 950 K), before a drop of fuel is burned. The SR-71's J58 got to Mach 3.2 by steering much of its air around the compressor."

**Real engines.** X-43A and X-51A (scramjet demonstrators); for ramjets, the Meteor missile and the 1950s Bomarc.

### 9.5 Offline exercises (the engineer writes these files)

Three pieces of work away from the screen, each listed in the Notebook's path view as a row that expands in place (no download, no fetch: the row shows the file's path in the repository and a summary; in the repository build the path is an ordinary relative link, chosen by the same `IN_REPO` rule as the tree link in §2).

| File (under `modules/01-architectures-and-history/exercises/`) | What | Level | Time |
|---|---|---|---|
| `balloon-thrust.md` | Kitchen-table experiment: measure a balloon's thrust | Beginner | 30 min |
| `cutaway-labelling.html` | Printable worksheet: label two cutaways, answer four questions | Beginner to Intermediate | 30 min |
| `napkin-engine.ipynb` | Python notebook: build the napkin model, reproduce the Dial, test it against real engines | Intermediate to Graduate | 2 to 4 h |
| `engines.csv` | The table of §8.11 as data (same ids and columns; "about" values carry `~` in a separate `approx` column listing the uncertain fields) | data for the notebook | |
| `README.md` | Three lines per exercise and how to open each | | |

**(a) `balloon-thrust.md`: the balloon rocket** (the tree's hands-on for a1). Final copy:

> **You need:** a long balloon (or a round one), 5 m of smooth string or fishing line, a drinking straw, sticky tape, a tape measure, a phone that can film in slow motion, kitchen scales if you have them, and a friend.
>
> **Safety first.** Wear glasses or safety specs: balloons burst. Keep balloons and broken pieces away from children under eight and from pets; a piece of balloon can choke. If anyone present has a latex allergy, use foil-free non-latex balloons or skip this. Stretch the string where nobody will walk into it at neck height, and take it down when you finish.
>
> **Set up.** Thread the string through the straw. Tie the string between two chairs, tight and level. Blow up the balloon, pinch the neck (do not tie it), and tape it under the straw with the neck pointing along the string.
>
> **Predict.** Before you let go: will a bigger breath make it go *further*, *faster*, or *both*? Write it down.
>
> **Measure.** Film from the side with the tape measure in view. Let go. From the video, find (1) how long the air took to come out, `t`, and (2) how far the balloon travelled in that time, `d`. Repeat three times.
>
> **Work it out, the way an engineer would.** Thrust is the mass of air thrown out each second times its speed: `F = ṁ × Vj`.
> 1. Mass of air: a balloon blown to 25 cm across holds about 8 litres. Air weighs about 1.2 g per litre, and the stretched rubber squeezes it a little, so call it 10 g, or 0.010 kg.
> 2. Mass flow: `ṁ = 0.010 / t`. If `t` was 1.5 s, that is 0.0067 kg/s.
> 3. Jet speed: the neck is about 1 cm across (area 0.8 cm²). Volume flow = 8 litres / 1.5 s = 5.3 litres/s = 0.0053 m³/s. Speed = 0.0053 / 0.00008 ≈ 67 m/s. (Yes: about 240 km/h, from a party balloon.)
> 4. Thrust: `0.0067 × 67 ≈ 0.45 N`: the weight of a small egg.
>
> **Check it a second way.** Weigh the balloon, straw and tape (about 5 g). From the video, measure how quickly it picked up speed in the first half-second. Force = mass × acceleration. Your two answers will differ, perhaps by a factor of two. List three reasons why (friction on the string; the jet slowing as the balloon empties; the neck flapping). An engineer's first number is always rough; knowing *why* it is rough is the skill.
>
> **Now be a designer.** Tape a short piece of wider straw into the neck to make a bigger nozzle, and then a narrower one. Which goes further? Which accelerates harder? You have just met the trade this whole module is about: a wide, slow jet or a narrow, fast one.
>
> <details><summary>What you should find</summary> Thrust between about 0.2 and 1 N. A narrow nozzle gives a longer, gentler push and usually more distance; a wide one gives a short, hard shove. The same air, spent two ways.</details>

(The on-page worked example in lesson a1 uses a slower, larger-necked balloon and gets about 0.25 N; both are inside the range a learner will measure. The numbers here are rough by nature and are flagged in §12.)

**(b) `cutaway-labelling.html`: read a cutaway.** One self-contained printable page (A4 and Letter, `@media print`, black on white, no scripts needed to print). Page 1: the turbofan half-section (K4) drawn from the same profile tables as the page (§5.4) with 12 numbered leader lines and a word bank of 14 (two decoys: "afterburner", "gearbox"); under it, four questions: "Shade the path of the air that never burns." "Mark the hottest place with an X." "Which turbine drives the fan? Draw the shaft." "Write the station numbers 2, 3, 4, 5 and 9 where they belong." Page 2: the low-bypass fighter engine (K5) with reheat, 10 leaders, and the question "List three things this engine has that the first does not, and three it has less of." Page 3: answers, behind `<details>` on screen and on a separate printed page headed "Answers: fold here". Page 4: "Find a real one": a short list of where sectioned engines are on public display (described as "most national science and air museums", with no claims about specific exhibits), and five things to look for (the size change from compressor front to back; how small the combustor is; the cooling holes in the first turbine blades; the fir-tree blade roots; the one shaft inside another).

**(c) `napkin-engine.ipynb`: build the engine on a napkin.** Python 3 with `numpy` and `matplotlib` only; runs in JupyterLab, VS Code or Colab; no network needed (`engines.csv` sits beside it). Every exercise cell is followed by a markdown cell containing `<details><summary>Show one solution</summary>` with the worked code and the expected numbers, so the solution is hidden until asked for. Outline:

| Part | The learner does | Expected result (in the hidden solution) |
|---|---|---|
| 0. The atmosphere | write `atmos(h)` for the ISA to 20 km; plot it | 216.65 K and 22.6 kPa at 11 km |
| 1. Thrust and its price | code `F = ṁ(Vj − V0)` and jet power; reproduce lesson a1's two engines | same thrust, half the power for the gentle one |
| 2. The ideal cycle | Brayton efficiency against pressure ratio; add a turbine temperature limit and find work per kg | 1 − r^(−0.286); 40:1 gives 65% ideal |
| 3. From ideal to real | port the page's `perfKey` (§6.2 is given in the notebook as pseudocode, not code) and match the page's check table | turbofan, Mach 0.8: TSFC 16.4 mg/N·s, overall efficiency 33.5% |
| 4. The Dial | sweep bypass ratio at Mach 0.25, 0.8 and 1.6; plot push per kg of fuel; find the best bypass at each speed | the optimum falls as speed rises; crossovers near Mach 0.6, 1.0 and 1.5 |
| 5. Speed | sweep Mach 0 to 8 for turbojet, ramjet, scramjet; find the hand-over speeds | about Mach 3.2 and 5.7 |
| 6. Napkin against reality | load `engines.csv`; predict cruise TSFC for five engines from their bypass and pressure ratio; compare with the published figures given in the notebook | within about 15%; discuss which assumption fails most for the JT3C |
| 7. Your five (the tree's hands-on for a10) | choose five engines; plot thrust-to-weight against bypass and pressure ratio against year; write three sentences on what the plot shows | open-ended; the solution shows one example |
| 8. Stretch (Graduate) | add component efficiencies (compressor 0.88, turbine 0.90 polytropic) in place of the single loss factor `k`; find the pressure ratio of best efficiency for T4 = 1,700 K | the optimum becomes finite, near 50 to 60 |
| 9. Stretch (PhD) | fit `k` and T4 for three engines using the fuel-flow-against-thrust points quoted in the notebook from the ICAO emissions databank; say what the fit cannot identify | T4 and component efficiencies trade against each other: the data cannot separate them |

The notebook's first cell states the same honesty line as the page: "This is a napkin model: right to about 10 to 15%, and right about which engine wins."

---

## 10. Proving it works

The tree's lesson stands: nothing is accepted on the strength of the code reading well. The page carries its own test tools, hidden from learners, and the engineer ships only after the checks pass and the screenshots have been looked at.

### 10.1 Test switches

The page lives in a sandboxed frame, so switches ride the hash (never a query string) or a global set before the script runs.

- **Hash:** one plain name made of tokens joined by a double hyphen, each token a name with an optional value after a single hyphen: `#nogl--theme-light--lesson-a5`. Only ASCII letters, digits and hyphens. A hash that is a route (§2.3) may be the first token: `#studio-fighter--theme-dark`. Unknown tokens are ignored.
- **Global:** `window.__ARCH_OPTS = { nogl:true, theme:'light', lesson:'a5' }` (same names). The global wins over the hash.
- **Runtime:** `__arch.set({...})` applies any of them without a reload where that makes sense (not `nogl`, `tier`).

| Token | Effect |
|---|---|
| `nogl` | force the 2D fallback |
| `proof` | the tree's Canvas-2D proof renderer of the real scene graph (only if real WebGL cannot be had; see §10.4) |
| `tier-high`, `tier-medium`, `tier-low` | pin the quality tier and switch off adaptive stepping |
| `theme-light`, `theme-dark` | pin the theme (sets `html.theme-light` / `html.theme-dark`) |
| `rm` | behave as under reduced motion |
| `nointro` | skip the intro; `intro-9` freezes the intro at t = 9 s (any whole second 0 to 11) |
| `lesson-a5` | open that lesson on the stage; `step-2` selects its sub-step; `part-maths` (`hook`, `intuition`, `engine`, `maths`, `try`, `deeper`, `check`) opens the Notebook on that part |
| `s-350` | Dial position × 100 (here 3.50); freezes the morph there |
| `mach-080` | Mach × 100 |
| `reheat`, `explode`, `heat`, `stations`, `spools` | switch that modifier on |
| `load-rotor`, `load-generator`, `load-ship` | turboshaft load |
| `swap-whittle`, `swap-pulsejet` | swap model |
| `year-1958` | Dial rail in time mode at that year |
| `depth-1` … `depth-5` | depth filter |
| `fresh` | ignore stored progress for this load (reads return empty, writes go to memory only) |
| `seed-done` | behave as if all 13 concepts are learned |
| `verdict-geared` (with `#studio-longhaul`) | jump to the verdict for that choice (architecture id from `KEYS_PHYS`; add `reheat`, `booster`, `steam`, `core-simple` as tokens for the options); reason preset to the first option |
| `debug` | the tree's debug block: tier, fps, triangles, draw calls, state, s, Mach, morph update time; outlines the safe rectangle and the projected fit box |
| `still` | fix rotor angles, ribbon phase and plume flicker to constants so screenshots are repeatable |

### 10.2 `window.__arch`

```
state()                       → the app state object of §2.1 (a copy)
set(opts)                     → apply switches (table above)
go(idOrIndexOrNull)           → open a lesson on the stage ('a5', 3, 'studio', or null for free); returns state()
next(), prev()                → as the buttons
dial(s, {animate:false})      → set the Dial; resolves when geometry has settled
mach(M), reheat(b), load(x), core(x), explode(b), heat(b), stations(b), spools(b), swap(x), year(y)
open('path' | 'lesson:a5' | 'lesson:a5:maths' | 'compare' | 'compare:ge9x' | 'studio' | 'studio:fighter'), close()
search(text)                  → array of {type, id, title}
perf(s, M, opts)              → perfAt output (§6.2), for external checks
mission(id, s, opts)          → evalMission / evalShaft output and the class and score (§9.3)
answer(lessonId, q, option)   → answer a check-yourself question; returns {right, explanation}
complete(lessonId)            → finish its challenge programmatically (for state walks)
learned()                     → ids this module has written; markLearned(id, bool)
report()                      → {tier, webgl, triangles, drawCalls, morphMs:{mean,max}, fps, bytes:{html},
                                 parts:[{name, tris, visible, bbox}], poses:[{name, fitBox, safeRect, fill}]}
selfTest()                    → Promise<{pass, passed, failed, skipped, results:[{name, pass, detail}]}>; logs a table
```

**`selfTest()` checks.** Each must pass at tiers high, medium and low and at 390 × 844, 820 × 900 and 1280 × 800. Checks that need WebGL or a layout engine report `skipped` (never `pass`) where those are missing.

| # | Check | Pass condition |
|---|---|---|
| 1 | Profiles valid | for s = 0 to 8 in steps of 0.05: every line has the point count of §5.4; x strictly increasing on open lines; r ≥ 0; every loop closed, no self-intersection; core annulus height ≥ 0.07; bypass duct height ≥ 0.03 for 2.4 ≤ s ≤ 5.75; no cowl and casing clash for s ≤ 5.6; no fan cowl and fan case clash for 2.4 ≤ s ≤ 4.6 |
| 2 | Area sanity | the values in §5.4: bypass-to-core area 10.9 ±0.2 (s = 3), 7.6 ±0.2 (4), 3.65 ±0.15 (4.5), 0.70 ±0.05 (5); fan case radius 2.28, 2.00, 1.56, 1.12 ±0.02; ramjet throat-to-inlet 0.73 ±0.02; scramjet contraction 3.18 ±0.05 |
| 3 | Geometry sane | at s = 0, 0.5, 1, … 8 and for both swap models: no NaN in positions or normals; every visible geometry has triangles; wall thickness ≥ 0.02; morphing does not change any index buffer or vertex count |
| 4 | Blade rows | for every present row at each integer s: hub < tip, height ≥ 0.07, tip clearance 0.005 to 0.03, no vertex outside its casing or inside its hub by more than 0.02; presence table of §5.6 honoured (count and opacity) |
| 5 | Hero propulsor | blade counts, diameters and sweep of §5.7 at each key; open-fan and propeller tips unducted; fan tip ≤ case radius − 0.005 |
| 6 | Gearbox | 5 star gears; sun, star and ring tooth counts mesh (ring = sun + 2 × star); fan-to-LP speed ratio shown equals the tooth ratio ±1%; fan and LP shaft turn in the directions §5.8 gives |
| 7 | Morph cost | 60 consecutive `dial()` updates across 0 to 8: mean ≤ 2.5 ms (tier low ≤ 4 ms); no allocation growth (heap after ≈ heap before ±1 MB, where measurable) |
| 8 | Budget | triangles and draw calls under the hard caps of §5.15 at every integer s, with reheat at s = 5, with each load at s = 0, exploded, and for both swap models |
| 9 | Framing | every pose of §5.12 × every key it is used at × three viewports: projected fit box inside the safe rectangle and filling ≥ 80% of its limiting dimension; with the Notebook at half height on pane, the same for the reduced rectangle |
| 10 | Picking | for each key, rays through the projected anchors of its labelled parts return those parts; in exploded view too |
| 11 | Cutaway | from `whole` and `section`, a ray into the mid compressor annulus on the cut plane hits no shell before the compressor (keys 0 to 6); into the combustor for keys 7 and 8 |
| 12 | Explode | exploded group extents do not overlap pairwise along x (except nacelle with the groups inside it) at keys 1, 3, 4, 5, 6 |
| 13 | Station pins | at keys 4, 5, 6: every station of §5.13 present for that key projects inside the safe rectangle at all three viewports; no two pins closer than 26 px after de-overlap; pin x order matches station order; values equal §6.6 |
| 14 | Physics | every row of the §6.5 check table to ±1% (±0.002 on efficiencies); era table too |
| 15 | Crossovers | best-of curve hands over at Mach 0.61, 1.04, 1.5, 3.2, 5.7 (each ±0.05); turbojet overall efficiency peaks between Mach 2.0 and 2.4; no thrust from any turbomachine above Mach 3.5; winners at the lever detents as §6.4 |
| 16 | Monotonic feel | at Mach 0.8, jet speed falls and propulsive efficiency rises monotonically from s = 6 to s = 3; noise falls monotonically from s = 6 to s = 4; no NaN or negative thrust shown anywhere on a 81 × 81 grid of (s, M): cells with no thrust return the "cannot" state |
| 17 | Intro numbers | the model gives 3,840 km/h and 1,410 km/h (±10) and a fuel ratio of 58% (±1) for the two intro states; the caption strings contain those numbers |
| 18 | Lessons data | 13 lessons, ids a1 to a13, each with all seven parts non-empty; path order equals §2.3; each has 3 to 5 questions; **every option of every question has an explanation**; exactly one right option per question; every `{value}` placeholder resolves; every source key used exists in §7.3 |
| 19 | Tree agreement | each lesson's title, level and prerequisites equal the embedded slice of `tree.json`; every out-of-module chip id exists in that slice |
| 20 | Engines and timeline data | 26 engines with unique ids; numeric fields positive; first run ≤ in service; thrust-to-weight between 2 and 12 for thrust engines; 16 timeline entries in year order; every engine referenced by a lesson or mission exists |
| 21 | Search | "bypas" finds the turbofan lesson; "GE9X" finds the engine; "skateboard" finds a1; "zzzz" returns the empty state with the tree link |
| 22 | Progress round-trip | with `jet-tree-learned` = `["f5","a1","zz9"]`: marking a5 gives a value containing all four ids; unmarking a1 leaves `f5`, `zz9`, `a5`; a corrupt non-empty value is never overwritten; with storage throwing, nothing else throws |
| 23 | Next step | fresh state, profile `new`: Start here is a1; after each mark, `nextLesson()` follows §2.3; all 13 learned gives the Studio; Studio complete gives the tree link |
| 24 | Depth filter | depth 1 shows no part tagged above Beginner outside a closed "Go deeper"; depth 5 opens every part; changing depth never hides a part the learner has open |
| 25 | Tree link | `IN_REPO` true gives `../../knowledge-tree/index.html`; false gives the artifact URL; every tree link has `target="_blank"` and `rel="noopener"` |
| 26 | Studio | every number in the §9.3 table (fuel ±1%, weight and diameter ±3%); class rules (best within 10% of the lowest fitting fuel and inside `diaMax`; every `cannot` refused); for each mission the listed best choice with the ✓ reason scores 3; every reason has feedback; every architecture has feedback on every mission |
| 27 | State machine | scripted walk: intro → Start → a1 challenge → Next through all 13 (using `complete()`), opening the Notebook once per lesson → Studio: each mission's best choice → finish → free. No exception; `state()` matches the expected sequence; exactly one primary button visible in every state |
| 28 | Fallback parity | with `nogl`: checks 14 to 27 pass; the 2D section draws every key and both swap models with no NaN path data |
| 29 | Chrome area | lesson state: chrome covers ≤ 42% of the viewport at 820 × 900 and ≤ 56% at 390 × 844; `free`: ≤ 34% and ≤ 46% |
| 30 | Text and touch | no visible text under 14 px; no interactive element with a hit area under 44 × 44 px; at 390 px wide `document.documentElement.scrollWidth ≤ 390` in every state of the walk, in the Notebook lesson, Compare and Studio verdict |
| 31 | Contrast | body text against its background ≥ 4.5:1 and large text ≥ 3:1 in both sheet themes and on the stage scrim (computed from tokens) |
| 32 | Hygiene | no `fetch`, `XMLHttpRequest`, `alert`, `confirm`, `prompt`, `<iframe>`, `download` attribute or remote image in the document; script and font hosts are only `cdn.jsdelivr.net` and `fonts.googleapis.com` / `fonts.gstatic.com`; every `localStorage` access goes through the guarded `store`; `report().bytes.html ≤ 600,000` |

### 10.3 Screenshots (exact list)

Take every shot with `still` set, at **desktop 1280 × 800** and **phone 390 × 844** (device scale 2), in **light and dark**. The stage is always night, so for stage-only shots the two themes differ only in chrome that follows the theme; take both anyway, because that chrome is exactly what gets missed. Real WebGL first (§10.4). File name: `shots/{nn}-{name}-{desktop|phone}-{light|dark}.png`. That is 14 views × 2 sizes × 2 themes = 56 images, plus 4 pane shots.

| nn | Name | Hash (add `--theme-light` or `--theme-dark`, and `--still`) | What must be true in the picture |
|---|---|---|---|
| 01 | first-screen | `#fresh--intro-11` | turbofan fills the safe rectangle; title, the two readouts, the "42% less fuel" line and one primary button "Why? Start here"; Dial visible with handle on Turbofan; nothing overlaps the engine |
| 02 | intro-mid | `#fresh--intro-7` | the engine is visibly between turbojet and turbofan; readouts mid-count; no torn or inverted surfaces |
| 03 | home-free | `#nointro--free` | home card, Dial with live curve, lever, scorecard (phone: two meters); "Start here" obvious |
| 04 | lesson-stage | `#nointro--lesson-a5--step-1` | caption anatomy of §2.6 (eyebrow, title, analogy in serif italic, challenge with progress line, one primary); engine not covered |
| 05 | deep-section | `#lesson-a3--stations` | pose `section`; station pins 0 to 9 in order, none overlapping, leaders clean; readouts for the selected station |
| 06 | detail-lesson | `#lesson-a5--part-maths` | the open Notebook lesson on The maths: equation blocks do not overflow, worked example card with source, part chips; on desktop the engine is still visible beside or above the sheet |
| 07 | detail-quiz | `#lesson-a1--part-check` (first question answered wrong by `__arch.answer('a1',0,0)`) | chosen-wrong style, explanation shown, right answer revealed with its reason, no red or green |
| 08 | morph-mid | `#nointro--free--s-350--mach-080` | halfway between geared fan and turbofan: continuous surfaces, fan and case concentric, gearbox part-faded as §5.8 says, scorecard values for s = 3.5 |
| 09 | morph-mid-fast | `#nointro--free--s-650--mach-250` | between turbojet and ramjet across the gap: the presence rules give a clean picture (no half-size turbine floating in a duct); the rail shows the gap |
| 10 | exploded | `#lesson-a13--explode` | groups separated in order with labels; nothing off-screen |
| 11 | heat-reheat | `#lesson-a12--reheat--heat--mach-160` | afterburner alight, nozzle petals open, heat colouring from blue to white-hot, shock diamonds in the plume |
| 12 | compare | `#compare` | desktop: scatter with question chips and a selected engine's detail card; phone: ranked bars; "Not plotted" note present where needed |
| 13 | capstone-feedback | `#studio-longhaul--verdict-geared` | headline, five verdict rows, nine-engine bars with the choice in accent, feedback paragraph, one primary button |
| 14 | capstone-feedback-wrong | `#studio-fighter--verdict-turbofan` | the "cannot" path: which point stopped it and why, and "Try another engine" as the primary |

Also, once each (dark only unless stated): `#nogl--nointro--free` and `#nogl--lesson-a3--stations` at both sizes (fallback); `#studio` board at phone size; `#path` at phone size in light; `#year-1958` (time rail) at desktop; `#swap-whittle--lesson-a9` at desktop; pane 820 × 900 for shots 01, 04, 06 and 13 in dark; `#rm--fresh` at phone size (reduced-motion first screen); search overlay with the query "bypas" and with "zzzz" at phone size.

**Review rule.** For each image, answer in writing: Is the engine whole, centred and uncropped? Can every word be read at arm's length? Is exactly one thing asking to be pressed? Does anything overlap, clip or wrap badly? Would this frame look at home beside the tree's first screen? Any "no" is fixed and re-shot before publishing. The first-screen, morph-mid and capstone-feedback shots at both sizes go into the pull request description.

### 10.4 Rendering for the screenshots

Launch headless Chromium with software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`). Real WebGL is available this way and must be used: take the 3D shots at `tier-medium` on desktop and `tier-low` on phone, wait for `__arch.state()` to report the target state and for two animation frames after `dial()` resolves. Software GL is slow, so judge frame rate on a real device, not here; `report().morphMs` is still meaningful. Fall back to `proof` only if no context can be created, and say so in the build notes.

### 10.5 Acceptance checklist

- [ ] `__arch.selfTest()` passes at three viewports × three tiers, and with `nogl`.
- [ ] All screenshots of §10.3 taken, reviewed against the review rule, and fixed.
- [ ] A person who has never seen the page, given a phone and no instructions, reaches the end of lesson a1 and can say in their own words why the slower jet wins. (If no person is available, the engineer walks it cold at 390 px, touching only what the page offers, and writes down every hesitation.)
- [ ] On a mid-range phone: Dial drag stays at 30 frames a second or better at tier low; no jank when the Notebook opens.
- [ ] `index.html` ≤ 600 KB; loads to the first interactive frame in under 3 s on a laptop.
- [ ] Marking a lesson learned shows its tick in the knowledge tree on the same origin (repository build), and the tree's ticks for a1 to a13 show here.
- [ ] Every number that §12 lists still carries "about" in the UI.
- [ ] The nine quality-gate questions (§13) answered again by the engineer, against the built page, with screenshots as evidence.

---

## 11. Honest self-critique, and what it changed

The README's gate says any "no" means a rebuild, not a patch. This design was reviewed against the nine questions three times while it was written. The first two reviews found real failures; they are recorded here so the engineer knows which parts of the spec are load-bearing and must not be simplified away.

### 11.1 First review: the design as first sketched

The first sketch was a gallery: nine engines side by side to pick from, each opening its own 3D model with a lesson beside it, a timeline page, a comparison table and a quiz at the end.

| # | Question | Verdict | Why |
|---|---|---|---|
| 1 | Teaches in 30 s? | **No** | The first screen was a menu of nine thumbnails. A newcomer learned that there are nine kinds of engine, which is a list, not an idea. |
| 2 | Do, not read? | Partly | Each model could be turned and exploded, but turning a model is not thinking. Nothing asked for a prediction. |
| 3 | Next step obvious? | Partly | Nine equal tiles give nine equal next steps. |
| 4 | 14-year-old and PhD? | Partly | Levels were tabs of text. |
| 5 | Beautiful and calm? | No | Nine models, a table and a timeline are three products. |
| 6 | Phone? | No | Nine models is nine times the triangle budget or nine loading screens. |
| 7 | Seen? | n/a | |
| 8 | Immersive? | Partly | Models in cards, lessons beside them: the README's "beside rather than over". |
| 9 | Proud? | **No** | It was a textbook chapter with 3D figures. |

**Rebuilt, not patched.** The gallery was thrown away for the idea in §1: one engine that never leaves the screen and changes shape under the learner's hand, with the core held constant so the eye is drawn to the only thing that differs. That change answered questions 1, 5, 6, 8 and 9 together: the first screen is the argument of the whole module performed in ten seconds; there is one model to budget; and the nine architectures become positions of one control rather than nine pages.

### 11.2 Second review: One Fire, first full draft

| # | Verdict | Failure found | What changed |
|---|---|---|---|
| 1 | Yes, with a risk | The auto-morph taught "turbofans save fuel" but the numbers were hand-picked, and a sceptic could not check them. | Every number on the stage now comes from one small model (§6) that the learner can open, that the notebook exercise rebuilds, and that `selfTest` pins. The intro's 3,840 → 1,410 km/h and 42% are model outputs. |
| 2 | **No** for four lessons | History (a9), families (a10), ground engines (a8) and cutaways (a13) were reading with pictures. | a9 became four "chief engineer" decisions on a time-mode rail, each a prediction before the reveal. a10 became question-led plots, "your five" and a size line-up. a8 became a ranking challenge and a pressure-ratio slider with a boiler switch. a13 became name-twelve-parts on the exploded engine with a timer-free score. |
| 2 | **No** for the Dial itself | Dragging the Dial with no speed control teaches the wrong lesson ("more bypass is always better"). | The Speed lever was added, with the live curve redrawn at each speed. The single most important interaction in the page is now: move the lever, watch the best engine change. |
| 3 | Partly | With Dial, lever, lessons, Notebook and Studio there were five things to touch on the first screen. | One primary button per state, everywhere. In lessons the Dial and lever are limited to what the challenge needs. "Next" is never more than one press from any state, and the Notebook's path has a single "Next up" card. |
| 4 | Partly | The PhD layer was a reading list. | Each lesson's Go deeper now states open research questions in plain words, the model exposes its assumptions so a graduate can attack them, and the notebook's last two parts are real fitting problems. The 14-year-old's layer was tested the other way: every hook must work with the sound off and the maths closed. |
| 5 | Partly | Scorecard, readouts, pills, pins and a curve at once: clutter. | Scorecard cut to four meters with no boxes and no colour; two readouts per state; the curve lives inside the Dial rail and is not a second chart. Colour stays reserved for accent and temperature. |
| 6 | **No** | The morph was specified as rebuilding geometry: far too slow on a phone. The Dial with nine labels did not fit 390 px. | The morph became an index-wise lerp of equal-count profile tables with a fixed vertex count and a measured budget (§5.3, §5.15). On phones the rail shows icons with the current name only, and the lever moves into a popover with detents. |
| 8 | Yes, with a gap | The ramjet and scramjet do not share a core; morphing a turbojet into a pipe looked like melting. | The rail has a visible gap between Turbojet and Ramjet, the presence rules fade the turbomachinery out cleanly inside it, and the copy says the honest thing: here the fire stays and the machinery goes. Engines that are truly different objects (Whittle's W.1, the pulse jet) are swap models, not morphs. |
| 9 | Hesitated | Two claims in the copy were folklore: that the turbojet is "most efficient at Mach 3", and several round numbers. | The model says the peak is near Mach 2.2; the copy was changed to match. Twelve other facts were corrected against sources (listed in the build history; the survivors that remain uncertain are in §12). |

### 11.3 Third review: this document

Read as the engineer would, with the question "could I build this without asking anything?"

- The profile tables were only asserted to be valid. They were then run through a validator for every s in steps of 0.05; it found a fan-cowl and fan-case clash between s = 4.05 and 4.5 and a paper-thin bypass duct near the turbojet. The K5 cowl line was redrawn and the sleeve is hidden above s = 5.75. The validator's rules are now `selfTest` check 1.
- The first napkin model sized a fighter engine at 40 tonnes and never let the ramjet win. The altitude schedule, a compressor-exit temperature limit, intake recovery and a high-Mach loss term were added until the crossovers fell where real aircraft put them (§6.4). The model is still a napkin, and the page says so wherever its numbers appear.
- The Studio first graded by a lookup table of "right answers". That fails question 2: it is a quiz in costume. It now flies the learner's engine through the mission with the same model, shows all nine results, and scores the reason separately. Two missions (APU, power station) were added because without them the turboshaft end of the Dial had no decision attached, and a learner would leave believing efficiency is always the goal: the APU mission exists to break that belief.
- Honest remaining risks, for the engineer and the reviewer:
  1. **Morph quality between keys** is checked for validity, not beauty. Shots 02, 08 and 09 exist to catch an ugly mid-state. If one is ugly, add an intermediate key (same point counts) rather than accept it.
  2. **Page weight.** The copy is long. The 520 KB target is tight; the cut order is in §5.15. Do not cut wrong-answer explanations.
  3. **Weights in the Studio** are a rule of thumb (±30%). They are shown rounded with "about", and no verdict turns on a weight difference smaller than that.
  4. **Time on a phone.** The full path is about three to four hours of learning. The path view shows it as three acts so that it never looks like fourteen chores.

---

## 12. Numbers that must keep "about" (and a few to re-check)

Everything here is displayed with "about", "roughly" or a range. Items marked **re-check** could not be confirmed against a primary source while writing and should be checked by the engineer or reviewer before publishing; if in doubt, keep the softer wording already in the copy.

**From the napkin model (all of them).** Every stage number, scorecard value, crossover Mach number, Studio fuel, weight, diameter and noise figure, and the station values of §6.6. They are right to about 10 to 15% (weights 30%) and are labelled as model output. The claim "turbojet overall efficiency peaks near Mach 2.2 at about 39%" is the model's, not a measured fact.

**Engines table (§8.11).**
- GE9X: dry mass about 9,630 kg; airline service "expected 2027" (**re-check** at publication: this date has moved before).
- GE90-115B: bypass about 9, mass about 8,760 kg.
- PW1100G-JM: overall pressure ratio about 50 (**re-check**; published values vary by rating); first run about 2012; gearbox figures used in a9 and a11 (about half a metre across, around 30,000 hp, ratio about 3:1, losses of well under 1%).
- LEAP-1A: mass about 3,000 kg (the data sheet figure depends on what is counted).
- CFM56-7B: pressure ratio about 32.8, airflow about 355 kg/s; "more than 30,000 built" for the family.
- JT9D-3A: bypass about 5, pressure ratio about 21.5, mass about 3,900 kg. RB211-22B: bypass about 5, pressure ratio about 25, mass about 4,170 kg. JT3C, JT3D, Conway: thrust, pressure ratio and mass are all rounded from secondary sources.
- UltraFan: thrust about 380 kN, bypass about 15, pressure ratio about 70 are design intentions for a demonstrator (**re-check**); the 64 MW gearbox record and the 140-inch fan are the maker's figures.
- CFM RISE: "more than 20% lower fuel burn" is the maker's target; bypass "above 70" and a rotor of about 4 m are **re-check**; show "not published" if they cannot be confirmed.
- F135, F119, F100-229, EJ200, J58: masses, pressure ratios, first-run and service dates are rounded public figures; F119 and J58 diameters are "not published"; F119 dry thrust about 116 kN (**re-check**).
- PT6A-42, PW127M, TP400-D6, T700-701D, LM2500: power, pressure ratio and mass are rounded; propeller diameters depend on the aircraft.
- W.1: pressure ratio about 4, mass about 250 kg, diameter about 1.1 m, design speed about 17,750 rpm. Jumo 004B: life of about 10 to 25 hours between overhauls.

**History (§8.6).** Whittle's patent (filed 16 January 1930, lapsed January 1935 over a £5 fee), Power Jets (March 1936) and first run (12 April 1937) are firm. The month of von Ohain's first HeS 1 run in 1937 and the HeS 3B's thrust (about 4.4 kN) vary between sources: keep "1937" and "about". JT3D "about 15% less fuel" than the JT3C, the 747's fuel per seat "about a third less", and the GE90's thrust record standing "about 15 years" are rounded.

**Lesson numbers.**
- Real cruise fuel consumption figures in the "napkin against the real engine" table: rounded published values, some for slightly different ratings.
- Turbine entry temperatures by era (about 1,050 K in 1944 to about 1,700 to 1,900 K today): makers do not publish exact values.
- Olympus 593: about 43% overall efficiency at Mach 2 and its jet speed are widely quoted secondary figures (**re-check**).
- a8: main engine at ground idle about 380 kg/h and APU about 120 kg/h (so about 290 kg and 90 kg for 45 minutes); LM6000 and LM2500 efficiencies; combined-cycle "about 62%" from the model's recovery factor of 0.34 (generous for a small plant; real 30 to 50 MW combined-cycle plants reach about 52 to 56%), and "above 63%" for the largest plants.
- a6: ATR 72 cruise thrust about 7 kN per engine; "about a third less fuel" than a regional jet on short sectors.
- a7: SR-71 intake and bypass-bleed shares at Mach 3.2; any figure for the V-1's flap-valve life; scramjet residence time "about a thousandth of a second".
- a11: shaft speeds (Trent XWB 2,700 / 8,200 / 12,600 rpm are data-sheet maxima; others rounded); PW1100G low-pressure rotor about 10,000 rpm.
- a1: the balloon figures (17 g, about 15 m/s, about 0.25 N on the page; about 0.45 N in the offline sheet) are order-of-magnitude by nature.
- Studio copy: Harrier hover "about ninety seconds at a time" (limited by cooling water; **re-check** wording), X-43A Mach 9.6 (2004) and X-51A about 210 s (2013) are firm; "air arrives at about 1,500 °C once stopped" at Mach 6 is an ideal-gas estimate (real air is somewhat cooler); rotor downwash 2.4 t/s at about 35 km/h is momentum theory for a 16 m rotor; the APU's "barely a millimetre" last-stage blade height is an estimate from continuity.
- Type-certificate numbers quoted in a10 and a13 belong to specific sub-models; show the sub-model name with the number.

**Geometry.** The nine key shapes are "proportioned after" published layouts (§5.3) and are teaching models: stage counts are thinned for clarity, and the part card for any thinned row must say so ("Simplified: the real engine has more stages here").

---

## 13. Final critique table

The design as specified in this document, against the README's nine questions. "Evidence" names the place an engineer or reviewer can check the claim; "Proved by" names the test or picture that must exist before the built page may claim the same answer.

| # | Question | Answer | Evidence in this spec | Proved by |
|---|---|---|---|---|
| 1 | Does it teach something in the first 30 seconds? | **Yes** | §2.4: by second 10 the learner has watched one engine become another and read "Same fire. Same push. 42% less fuel." No menu, no scroll. Reduced-motion and fallback versions teach the same idea. | Shots 01, 02; selfTest 17 |
| 2 | Is it something you do, not just read? | **Yes** | Every one of the 13 lessons has a stage challenge with a live progress line and feedback (§8, "Try it"); the Dial and lever are the page; history is four decisions; the Studio flies the learner's own choice. Every quiz option explains itself. | selfTest 18, 26, 27; shots 04, 07, 13 |
| 3 | Is the next step always obvious? | **Yes** | One primary button per state (§3.1); Start here on the first screen; Next after every challenge; a nudge after each mark; "Next up" card in the path; Go deeper in every lesson; finish card hands on to the tree. | selfTest 23, 27 (one primary in every state) |
| 4 | Would a 14-year-old and a PhD student both stay? | **Yes** | Hooks and analogies first, in every lesson (§7.2, §8); maths one tap away with worked examples and sources; depth filter 1 to 5 tied to the tree's profile; Go deeper names open research questions; the model is exposed and the notebook asks graduates to break it. | selfTest 24; shot 06; notebook parts 8 and 9 |
| 5 | Is it beautiful and calm? | **Yes** | The tree's tokens and type unchanged (§4.1); stage always night; colour only for accent and temperature; four-meter scorecard without boxes; one engine, never a grid of them; motion only where something is being explained, none under reduced motion. | Review rule of §10.3 on all 60 images; selfTest 29, 31 |
| 6 | Does it work perfectly on a phone? | **Yes** | Phone layout specified for every state (§3.6, §9.2); morph is a fixed-vertex lerp with a 4 ms budget; tier low at 140k triangles; 44 px targets; Compare becomes bars; Studio becomes a vertical flow. | selfTest 7, 8, 9, 30 at 390 × 844; every shot at phone size; device check in §10.5 |
| 7 | Has it been seen? | **Yes, by construction** (a spec cannot be seen; the build must be) | §10.3 fixes 14 views × 2 sizes × 2 themes plus fallback, pane and reduced-motion shots, with a written review rule and a re-shoot loop; real WebGL is required for them. | The images themselves, attached to the pull request |
| 8 | Is it fully immersive? | **Yes** | The engine fills the screen in every stage state; lessons float over it in the safe-rectangle layout; orbit, zoom, explode, cutaway, heat, stations, speed and the Dial all act on the living model; the Notebook is a sheet over the stage, never a page beside it; the 2D fallback is complete and is the backup. | Shots 03 to 05, 08 to 11; selfTest 9 to 13, 28 |
| 9 | Would you be proud to show it next to the best learning products in the world? | **Yes** | The test applied: does it do something no textbook, video or existing interactive does? A learner can drag one engine through every architecture at any flight speed and watch physics pick the winner, then defend a choice against seven real missions with numbers they can rebuild at home. I know of no other treatment of this subject that does that. | A cold walk-through by a newcomer (§10.5); the engineer's own answers to this table against the built page |

No "no" remains on the design. Question 7 can only be closed by the build: the page does not ship until §10.5 is ticked line by line.
