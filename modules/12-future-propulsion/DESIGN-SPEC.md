# Future propulsion (module N): design spec, "The Next Engine"

Target file: `modules/12-future-propulsion/index.html` (one self-contained page), plus two notebooks in `modules/12-future-propulsion/exercises/`.
Written 2026-12-11. Status facts are "as of late 2026" and listed with URLs in §10.

This spec is the only document the builder needs besides the repo. It follows the root `README.md` style guide and the 9-question quality gate, and it reuses the knowledge tree's visual system (`design/spec.md` §3) so the module feels like the same product.

Contents

0. Deliverables and ground rules
1. Page concept and the first 30 seconds
2. Structure, navigation, state
3. Visual system and colour language
4. Layouts, components, accessibility
5. The stage: scenes, models, cameras, fallbacks, performance
6. Shared physics library (constants, functions, test vectors)
7. The 13 concepts (full teaching copy)
8. Capstones (on-page tools and notebooks)
9. Everyday analogies table
10. Facts and sources
11. Self-critique against the quality gate
12. Riskiest parts, build order, acceptance tests

---

## 0. Deliverables and ground rules

| # | Deliverable | Notes |
|---|---|---|
| 1 | `modules/12-future-propulsion/index.html` | One file. Loads only Google Fonts and three.js r147 UMD builds from cdn.jsdelivr.net (same nine paths the tree uses: `three@0.147.0/build/three.min.js`, `examples/js/controls/OrbitControls.js`, `environments/RoomEnvironment.js`, `shaders/CopyShader.js`, `shaders/LuminosityHighPassShader.js`, `postprocessing/EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `UnrealBloomPass.js`). No images, no other libraries, no chart library. All charts are hand-drawn `<canvas>` 2D or inline SVG. |
| 2 | `exercises/hybrid_trade_study.ipynb` | §8.1. Worked solution cells collapsed. |
| 3 | `exercises/mdo_bypass_ratio.ipynb` | §8.2. scipy version runs everywhere; OpenMDAO version is an optional final section. |
| 4 | `README.md` status line updated, `modules.json` status updated | Only when the page passes §12.3. |

Ground rules (from the style guide, restated because they are easy to break):

- No text under 14 px, anywhere, including chart ticks and tooltips.
- Every number shown to a learner comes from §6 or §10. If it is typical rather than exact, the copy says "about".
- Each concept has all seven parts, in the same order, with the same names: Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check yourself.
- The page never shows more than about 15 items in one view. The contents list is grouped into six acts so that no list is longer than 13.
- Motion is purposeful. Under `prefers-reduced-motion: reduce` there is no auto-rotation, no camera flight (cut instead), particles are drawn as static streak lines, and waves are drawn as a still frame with a "Step" button.
- Hash-based switches only (`#...`), never `?query` (sandbox constraint noted in `design/BUILD-NOTES.md`).
- The main script is wrapped in a block with a guarded boot, so one error cannot blank the page. If three.js or WebGL is missing, the 2D fallback (§5.9) runs and every lesson still works.

---

## 1. Page concept and the first 30 seconds

### 1.1 The idea in one line

**One dark hangar, one machine that keeps changing shape.** The learner stands in front of a running engine and changes it with their own hands: first the fan grows until the casing falls away, then the fuel changes, then the fire itself changes. The lessons float over that machine. Nothing is a slide.

The page is organised around the one honest framing of this field: aviation has **three levers** for its carbon, and every technology in this module pulls one of them.

| Lever | Plain words | Concepts |
|---|---|---|
| Burn less | Waste less of each kilogram of fuel | n2 geared fans, n3 open fan, n11 intercooled and recuperated cycles, n12 distributed propulsion, n9 detonation |
| Burn something else | Keep the engine, change what goes in | n1 (SAF), n6 hydrogen combustion, n7 cryogenic hydrogen |
| Don't burn | Make thrust from electrons | n5 electric machines, n4 hybrid-electric, n8 fuel cells |

Two more ideas frame the levers: **the target** (n1, why any of this matters and how big the gap is) and **the whole-system view** (n13, how you choose between levers when everything affects everything). n10 (hypersonics) is the frontier in a different direction: not cleaner, faster.

### 1.2 Why this hook and not the others

Three candidates were considered.

| Candidate | For | Against | Verdict |
|---|---|---|---|
| A. "Carbon budget per passenger" counter | Personal, immediate | It is a number, not a machine. Teaches accounting before engineering. Not immersive. | Used as the second beat, not the first |
| B. "Three levers" menu | Honest map of the module | A menu. Fails gate question 1 (teach in 30 s, not show a menu) | Used as the reveal at the end of the hook |
| C. Drag the fan bigger: turbofan morphs to geared fan to open fan while jet speed falls and efficiency climbs | Something you do in the first five seconds. Teaches the most important idea in propulsion (move more air, more gently). The payoff is visual: the casing comes off. Leads naturally to "and it still isn't enough", which motivates every other concept. | Needs the best model on the page | **Chosen** |

So the opening is C, which hands over to A, which reveals B. Thirty seconds, three beats, one real idea each.

### 1.3 The first 30 seconds, beat by beat

State on load (no intro animation longer than 1.2 s; under reduced motion, none):

- Stage: Scene A (the propulsor, §5.3) at BPR 11, running, seen from the front three-quarter view. Cold blue flow streaks enter the fan; a narrow, fast, pale jet leaves the back.
- Over the stage, lower left (wide) or in the bottom sheet (phone):

> Eyebrow: FUTURE PROPULSION
> H1: **Make the fan bigger.**
> Body: This is today's engine. Drag the handle and watch what happens to the air coming out of the back.
> Control: one large horizontal slider, label "Fan size", with a pulsing orange handle. Left end label "today", right end unlabeled until reached.
> Readouts (mono): `Jet speed 336 m/s` · `Wasted in the wake 19%` · `Fuel 100`

**Beat 1 (0 to 12 s): drag.** As the handle moves (BPR 11 → 75, values from §6.2):

- The fan grows from 1.9 m to about 4 m. Blade count falls from 18 to 12. Fan rotation slows visibly.
- At BPR ≈ 13 a small orange ring lights up between fan and core, labelled "gearbox". At BPR ≈ 25 the nacelle becomes glass, then lifts away and fades (0.8 s). A row of fixed vanes appears behind the fan.
- The exhaust streaks get wider, slower and bluer. "Jet speed" falls 336 → 252 m/s. "Wasted in the wake" falls 19% → 4%. "Fuel" falls 100 → 85.
- A one-line caption follows the handle, changing at three thresholds: "Geared fan (flying since 2016)" at 12.5, "Ultra-high bypass (tested 2023)" at 15, "Open fan (flight test planned by 2030)" at 60.

**Beat 2 (12 to 20 s): the idea, said once.** When the handle passes BPR 45, or after 12 s of no input (auto-advance, cancelled by any touch), the caption changes:

> H1: **Move more air, more gently.**
> Analogy (serif italic): Think of rowing. A big oar pulled slowly beats a spoon splashed fast. Same push, far less wasted splash.
> Body: The air an engine throws backwards carries away energy. Throw twice as much air half as hard and you get the same push for about half the waste. That is the whole trick, and it is worth about 15% of the fuel.
> Button (primary): "So are we done?"

**Beat 3 (20 to 30 s): the twist.** Pressing the button (or 8 s auto-advance) pulls the camera back. A simple bar appears over the stage (canvas, the "budget bar" component in §3.3):

> H1: **Not even close.**
> Body: A flight from London to New York burns about 130 kg of fuel for your seat and leaves about 400 kg of CO2 behind. The best fan on Earth trims that to about 340 kg. Meanwhile the world is on course to fly about twice as much by 2050. 0.85 × 2 = 1.7. The total goes up.
> Bar: three stacked segments animate: "Today 100" → "Best fan 85" → "× 2 flights = 170". The target line "Net zero by 2050" sits at 0.
> Body: So engineers are pulling three levers at once.
> Three buttons (outlined, equal width, each with a small glyph): **Burn less** · **Burn something else** · **Don't burn**
> Primary button: "Start here: the target" (goes to n1). Secondary link: "See all 13 ideas".

Numbers behind beat 3: fuel per seat ≈ 2.4 kg per 100 passenger-km × 5,570 km ≈ 134 kg; CO2 = 3.16 × fuel ≈ 420 kg, shown as "about 400". See §6.1.

Tapping a lever button filters the contents list to that lever and shows its first concept. The hook is replayable from the top bar ("Replay intro") and skippable (`#nointro`, and automatically skipped on return visits when `jet-m12-pos` exists; a returning learner lands on "Continue: <concept>").

What the learner knows after 30 seconds: (1) propulsive efficiency in plain words, (2) roughly how much it is worth, (3) why it is not enough, (4) the map of the module. That passes gate question 1.

---

## 2. Structure, navigation, state

### 2.1 Layers

The page is a fixed-viewport app (like the tree), not a long scrolling document. `html, body { height: 100%; overflow: hidden }`.

| Layer | What it is | Always present? |
|---|---|---|
| Stage | Full-viewport three.js canvas (or SVG fallback). One renderer, one active scene at a time. | Yes |
| Top bar | Back to tree, module title, progress ring, level filter, search, theme, contents | Yes |
| Route rail | The sticky row of section links: six act labels and 13 concept nodes | Yes on `wide` and `pane`; inside the sheet header on `phone` |
| Caption | The teacher's words for the current beat, floating on the stage | Yes |
| Instruments | Live readouts and the one or two sliders that drive the stage for this concept | When a concept is open |
| Lesson sheet | Paper (light) or graphite (dark) panel that slides over part of the stage for the reading-heavy parts: The maths, Try it tools with charts, Go deeper, Check yourself. Also holds Contents, Search results, Analogies table, Sources. | On demand |

### 2.2 The seven parts as seven beats

Each concept is a strip of seven beats. A beat is one screen, one idea.

| Beat | Part | Where it lives | Default level tag |
|---|---|---|---|
| 1 | Hook | Caption on stage | Beginner |
| 2 | Intuition | Caption + instruments on stage (the learner drags the model) | Beginner |
| 3 | In the engine | Caption on stage; camera flies to the real hardware; labels on the model | Intermediate |
| 4 | The maths | Lesson sheet, "Maths" tab; the stage stays live beside or behind it | The concept's level |
| 5 | Try it | Stage or sheet, as specified per concept | Intermediate, with a "Harder" variant at the concept's level |
| 6 | Go deeper | Lesson sheet, "Deeper" tab | Graduate / PhD |
| 7 | Check yourself | Lesson sheet, "Check" tab | Mixed, per question |

A seven-segment progress strip sits above the caption ("Hook · Intuition · In the engine · Maths · Try it · Deeper · Check"). Segments are buttons. The current one is orange; visited ones are filled ink; unvisited are outlined. On `phone` the labels collapse to seven dots plus the current label.

### 2.3 Always-obvious next step (gate question 3)

- One primary (orange, filled) button per screen, bottom of the caption. Its label names the next thing: "Next: feel it" (1→2), "Next: find it in the engine" (2→3), "Next: the maths" (3→4), "Next: try it" (4→5), "Next: go deeper" (5→6), "Next: check yourself" (6→7), and after the quiz "Next idea: <name>".
- A quiet "Back" text button to its left. Arrow keys ← → do the same.
- "Go deeper" is always one tap away: an outlined button "Go deeper" appears from beat 2 onward and jumps to beat 6. For a learner filtered to Beginner it is relabelled "Peek at the hard part".
- "Skip to next idea" appears from beat 3 onward, so beginners never get trapped in a concept.
- After the quiz: a nudge card. If all answers were right first time: "That one's yours. Marked as learned." (auto-tick, undoable). Otherwise: "Mark as learned" button plus "Try the two you missed again". Then two choices: the next concept in the route (primary) and one "or try" from another lever.
- Prev / next concept chevrons sit at the two ends of the route rail and in the sheet footer.
- First screen and every empty state has "Start here".

### 2.4 The route: learning order

Order respects all prerequisites that live in this module (n2→n3, n5→n4, n5→n8, n4→n12) and rises in level inside each act.

| Step | Act | Concept | Level | Needs first (links to the tree) | Scene |
|---|---|---|---|---|---|
| 1 | The target | n1 Climate targets & roadmaps | Intermediate | b1 | B (aircraft in cruise) |
| 2 | Burn less | n2 Geared & ultra-high-bypass fans | Advanced | a11, c6 | A (propulsor) |
| 3 | Burn less | n3 Open rotor & open fan | Graduate | n2, i10 | A |
| 4 | Burn less | n11 Intercooled & recuperated cycles | Graduate | c6, h2 | A (core cutaway) |
| 5 | Add electrons | n5 Electric machines & power electronics | Advanced | f4 | B2 (motor) |
| 6 | Add electrons | n4 Hybrid-electric propulsion | Graduate | k9, c9, (n5) | B (power train) |
| 7 | Add electrons | n12 Distributed propulsion | Graduate | i7, n4 | B (wing) |
| 8 | Change the fuel | n6 Hydrogen combustion | Graduate | b9 | E (flames) |
| 9 | Change the fuel | n7 Cryogenic hydrogen systems | Graduate | h2 | B (tanks) |
| 10 | Change the fuel | n8 Fuel cells | Graduate | b2, n5 | B3 (stack) |
| 11 | Change the fire | n9 Pressure-gain & detonation combustion | PhD | b5, t9 | C (detonation ring) |
| 12 | Change the speed | n10 Hypersonic & combined cycles | PhD | a7, i2 | D (flow path) |
| 13 | Put it together | n13 MDO & uncertainty quantification | PhD | f13, c9, f7 | A + map |

Prerequisites outside the module are shown on each concept's first beat as "Builds on" chips. Each chip links to `../../knowledge-tree/index.html#concept-<id>`. A chip shows a tick if that id is in `jet-tree-learned`. If none of a concept's outside prerequisites are ticked, the hook shows a soft line: "New here? You can still follow along. The first three steps need no maths." Nothing is ever locked.

Names for prerequisite chips: b1 Combustion chemistry basics · a11 Multi-spool & geared architectures · c6 Parametric on-design cycle analysis · i10 Fan noise & acoustic liners · k9 Bleed & electrical power extraction · c9 Mission analysis & engine sizing · f4 ODEs · b9 Low-emission combustors · h2 Convective correlations · b2 Flame temperature & equilibrium · b5 Premixed & diffusion flames · t9 Shocks & expansion waves · a7 Ramjets, scramjets & pulse jets · i2 Supersonic inlets · i7 Nacelle & pylon integration · f13 Optimisation methods · f7 Probability & statistics.

### 2.5 Level filter (gate question 4)

A segmented control in the top bar: **Beginner · Intermediate · Advanced · Graduate · PhD**, meaning "show me material up to this level". Default comes from the tree's profile (`localStorage['jet-tree-prof']`: the tree's beginner profile maps to Beginner, its student profile to Advanced, its researcher profile to PhD; read the keys from `PROFS` in the tree's source; if absent, default Intermediate). Stored in `jet-m12-level`.

Effect of the filter:

- Beats above the chosen level are not removed. They are folded: the progress-strip segment shows a small "+" and the primary button skips them ("Next idea" comes straight after the last visible beat). One tap on the folded segment opens it. This is "rigour one tap away".
- Inside the sheet, blocks tagged above the level are collapsed under "Show the <level> part". For PhD everything is open by default.
- Quiz questions above the level are hidden; at least three always remain (each concept has at least three questions at or below Intermediate, see §7).
- The contents list shows every concept at every level (so a 14-year-old can still open "Detonation"), with a level badge on each.

Every block carries a visible level badge (eyebrow style): BEGINNER, INTERMEDIATE, ADVANCED, GRADUATE, PHD / RESEARCH.

### 2.6 Two ways in

- **Explorer route:** the stage. Tap any labelled part of any model to jump to the concept that owns it. On the overview pose of Scene A, six "act" hotspots float around the engine.
- **List route:** the "Contents" button opens the sheet with a plain numbered list grouped by act (the table in §2.4, as rows with name, one-line meaning, analogy, level badge, tick). Each row expands to show the seven parts as links. A learner can do the whole module from this list.

### 2.7 Search

One field in the top bar ("Search ideas, parts, words"), keyboard shortcut `/`. It searches concept names, one-line meanings, analogies, part labels on the models, glossary terms (§7 defines each term on first use; collect them into a `GLOSSARY` array) and the "Wait, really?" lines. Typo-tolerant (same approach as the tree: lower-case, strip punctuation, Damerau-Levenshtein distance ≤ 2 for words of 5+ letters, prefix match first). Results are grouped: Ideas, Parts, Words. Nothing found: "Nothing for '<query>'. Try a simpler word like 'battery', 'hydrogen' or 'fan'." plus the three most popular entries. Arrow keys move, Enter opens, Esc closes.

### 2.8 Progress

- `localStorage['jet-tree-learned']`: JSON array of concept ids, shared with the tree. Read on load and on the `storage` event (so a tick in the tree in another tab appears here). Write by reading the current array, adding or removing the one id, and writing back (never overwrite with a stale copy). Ids from other modules are preserved untouched.
- `jet-m12-pos`: `{c:'n4', b:3}` last position. `jet-m12-quiz`: `{n4:{q1:true,...}}` first-try results. `jet-m12-level`. `jet-m12-try`: completed Try-it flags. All wrapped in try/catch (private mode).
- Top bar ring: "4 / 13". Route-rail nodes show ticks. The act labels show "2 of 3".
- When all 13 are ticked: a finish card over the stage ("You can now read a propulsion roadmap and argue with it.") with links to both notebooks and back to the tree (`#module-n`).

### 2.9 Hash routes

| Hash | Meaning |
|---|---|
| `#n4` or `#concept-n4` | Open concept n4 at beat 1 (same form the tree uses, so links can be copied across) |
| `#n4-maths`, `-hook`, `-intuition`, `-engine`, `-try`, `-deeper`, `-check` | Open at that beat |
| `#contents`, `#analogies`, `#sources` | Open that sheet page |
| `#capstone-hybrid`, `#capstone-mdo` | Open the capstone tools |
| Debug: `#nogl`, `#rm` (force reduced motion), `#nointro`, `#theme-light`, `#theme-dark`, `#tier-low`, `#proof` | Same meanings as the tree |

Multiple switches are joined with `&` after the first, e.g. `#n9-try&theme-light&nogl`. Links out: "Knowledge tree" → `../../knowledge-tree/index.html#module-n`; "Open in the tree" on each concept → `../../knowledge-tree/index.html#concept-<id>`.

---

## 3. Visual system and colour language

### 3.1 Tokens

Copy the tree's `:root` block exactly (stage tokens, sheet tokens for light and dark, fonts, easings, timings, shadows). Stage is always night (`#0c0f14` with the radial glow `#262d38 → #161a21 → #0c0f14`). The sheet is paper `#f7f5f0` in light and graphite `#14171c` in dark, following `prefers-color-scheme`, overridable by a top-bar toggle that sets `html.theme-light` / `html.theme-dark` (stored in `jet-m12-theme`).

Fonts: Inter Tight 400/500/600 (UI), Instrument Serif italic (the teacher's analogies and hooks only), JetBrains Mono 500 with tabular numerals (every number, readout, axis tick, equation result). Type scale as the tree's §3.2. Minimum 14 px.

### 3.2 The colour language (shared by every model, chart and diagram)

The tree allows two kinds of colour: "act here" (orange) and "this hot" (the temperature ramp). This module has to show three more physical things the tree never needed. They are added as **carrier hues**, each always paired with a motion pattern and a direct label so that nothing depends on colour alone.

| Meaning | Colour | Pattern (so it works without colour) | Used for |
|---|---|---|---|
| Cold air | `#3f9cff` (ramp t = 0) | Long smooth streaks | Inlet flow, bypass flow, fan wake |
| Hot gas | ramp `#ffd9a0 → #ff9a3c → #ff4f00 → #fff1d6` by temperature | Streaks with shimmer | Core flow, flames, detonation products |
| Metal | Warm greys `#8a8f98` (titanium), `#b3aca0` (nickel), `#5b6068` (steel), `#2b2f36` (composite) | None | Structure |
| **Selected / act here** | `#ff4f00` | Solid outline, pulsing handle | The one thing to touch, the selected part, the learner's own design point |
| **Hydrogen** | `#8ff0e0` (pale mint-cyan) | Small round beads, evenly spaced | LH2 tanks and lines, H2 flames' base, fuel-cell anode |
| **Electricity** | `#b79cff` (soft violet) | Short dashes moving fast ("marching ants") | Cables, motors' fields, batteries, bus bars |
| **Kerosene / liquid fuel** | `#e8c26a` (straw) | Slow teardrop beads | Fuel tanks and lines |
| **SAF / biogenic carbon** | `#9bd36a` (leaf green) | Same as kerosene, green | n1 only |
| Water / ice | `#ffffff` at 70% | Tiny dots | Contrails, fuel-cell exhaust |
| Uncertainty | The series colour at 22% opacity | Band | n13, capstones |

Rules:

- Blue vs cyan vs violet are told apart by pattern and label as well as hue. Checked for deuteranopia: beads (hydrogen), dashes (electricity), streaks (air).
- On charts, series are labelled at the line end, not in a legend. Maximum four series per chart.
- The learner's current point is always the orange dot. Reference designs are hollow ink circles with a name.
- In the light sheet, carrier hues darken for contrast: hydrogen `#0f8f7e`, electricity `#6a45d6`, kerosene `#9a7412`, SAF `#3f7d1c`, cold air `#1f6fd1`, hot `#c43c00`.

### 3.3 Components (all new ones follow the tree's radii, borders and blur rules)

| Component | Spec |
|---|---|
| Caption | Stage text block. Eyebrow (level badge + part name), H1 30/34 (phone 24/28), optional serif analogy 19/26, body 16/24 max 62 characters wide, primary button row. No panel behind it; legibility comes from the side or bottom scrim (as the tree). |
| Big slider | Track 6 px, 44 px touch height, handle 28 px orange disc with 2 px `--stage` ring; value bubble in mono above the handle while dragging; up to five named tick marks under the track. Arrow keys step 1%, Shift+arrow 10%, Home/End. `role="slider"` with `aria-valuetext` in words ("bypass ratio 15, ultra-high bypass"). |
| Readout | Mono value 34/36 (phone 26/28) + unit 16 px + label 14 px below. Values tween over 150 ms. A small ▲▼ delta chip appears for 1.2 s after a change ("−12%"). |
| Segmented switch | For modes (series / parallel / turboelectric / fuel cell). 44 px high pills in a track. `role="radiogroup"`. |
| "Wait, really?" card | Tile with a 3 px orange left rule, eyebrow "WAIT, REALLY?", serif italic one-liner, one-sentence proof, optional "Show me" button that sets the stage to demonstrate it. Appears once per concept, at the beat named in §7. |
| Predict-then-reveal | Used in Intuition and Try it. Question, 2 to 4 big answer buttons, then the stage plays the answer and the card says "You said X. Watch." Wrong is never red-flashed; the result is shown and explained. |
| Equation block | Sheet only. One line of words above ("In words: ..."), the equation in mono 17 px on a tile, one line of words below ("So: ..."). Symbols are tappable: tapping one highlights its meaning in a small key under the block and, where possible, highlights the matching thing on the stage. No LaTeX library: equations are HTML with `<sup>`, `<sub>` and a `.frac` flex fraction. |
| Worked example | Numbered steps; each step is collapsed to its question ("Step 2: how fast is the bypass jet?") with a "Show" toggle, so the learner can try before looking. Final answer in a highlighted tile. |
| Quiz card | One question per screen. Options are full-width buttons, min 48 px high, letter chips A to D. On answer: the chosen option gets an outline (green tick `#3fb56b` for right, ink for wrong, never red fill), the explanation for that option appears under it, and the right answer is revealed with its reason. "Why the others are wrong" expands the remaining explanations. Next button. Score dots at the top. |
| Chart canvas | Hand-drawn 2D. Axis labels 14 px, ticks 14 px mono, gridlines `--s-line`, 2 px series lines, direct labels. Pointer: a vertical crosshair with a mono value chip; on touch, drag anywhere. Keyboard: focus the chart, arrows move the crosshair. Every chart has a text summary in an `aria-live="polite"` region ("At 600 km the hybrid burns 4% more fuel than the baseline"). |
| Budget bar | The hook's stacked horizontal bar. Reused in n1. |

---

## 4. Layouts, components, accessibility

Layout classes on `#app`, same breakpoints as the tree: `phone` W < 600; `pane` 600 ≤ W < 1100; `wide` W ≥ 1100. Reference sizes for review: 390 × 844, 820 × 900, 1280 × 800.

### 4.1 `wide` (about 1280)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ‹ Knowledge tree   Future propulsion      [Beg|Int|Adv|Grad|PhD]  ⌕  ◐  ☰ 4/13│  top bar 56
│ THE TARGET  BURN LESS      ADD ELECTRONS   CHANGE THE FUEL  FIRE  SPEED  ALL  │  route rail 44
│    ●─────────●───○───○────────○───○───○───────○───○───○──────○─────○──────○   │
│                                                                              │
│  Hook · Intuition · In the engine · Maths · Try it · Deeper · Check          │
│  ADVANCED · INTUITION                                   ┌──────────────────┐ │
│  Same push, less splash.                                │ Jet speed        │ │
│  "Think of rowing..."                 [ 3D STAGE ]      │ 312 m/s          │ │
│  Body text, max 62 chars.                               │ Propulsive eff.  │ │
│                                                         │ 85.2 %           │ │
│  [slider: Bypass ratio ───●──────]                      │ Fan diameter     │ │
│                                                         │ 2.16 m           │ │
│  Back   [ Next: find it in the engine › ]  Go deeper    └──────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Caption column: left, 24 px margin, width 420, vertically centred between rail and bottom, over a left scrim (`linear-gradient(90deg, #0c0f14e6, #0c0f1400)` 560 px wide).
- Instruments: right, 24 px margin, width 260, top aligned under the rail. Readouts stacked, no panel background, hairline between them. A small canvas chart may sit under the readouts (height ≤ 180).
- Safe rectangle for the model: x from 468 to W − 300, y from 120 to H − 40. Camera is fitted to it with `setViewOffset` exactly as the tree does, and the model must fill at least 80% of the rectangle's limiting dimension in every pose.
- Lesson sheet (beats 4, 6, 7 and sheet-based Try-its): docks right, width `min(600px, 46vw)`, radius 20 on the left corners, slides in over 420 ms. Instruments move into the sheet's header strip (compact, one line of readouts). Caption stays on the left but shortens to title + one line. The safe rectangle becomes x 468 → W − sheetWidth − 24, and the camera re-fits, so the model is still visible and still live while the learner reads the maths. Sliders inside the sheet drive the stage.

### 4.2 `pane` (about 820)

- Route rail keeps nodes but drops act labels to a single line above the active act only.
- Caption becomes a band along the bottom: two columns (text left, slider + two readouts right), max height 42% of H, over a bottom scrim. Model safe rectangle is the area above the band.
- Lesson sheet: bottom sheet, height 62% of H, full width, radius 20 top corners, drag handle; the stage keeps the top 38% and re-fits. Snap points: 62% and 92%.

### 4.3 `phone` (about 390)

```
┌────────────────────────┐
│ ‹  Future propulsion ⌕☰│ top bar 52
│                        │
│      [ 3D STAGE ]      │ stage: top 46% of H
│   label   label        │
│                        │
├─━━━─────────────────────┤ sheet handle
│ ●●●○○○○  INTUITION  2/7│ beat dots
│ Same push, less splash.│
│ "Think of rowing..."   │ caption sheet, internal scroll
│ [slider ─────●───────] │
│ 312 m/s   85.2%  2.16 m│ three readouts in one row
│ Back   [ Next: engine ›]│ pinned footer 64
└────────────────────────┘
```

- The caption lives in a bottom sheet (`--stage-raise` background, so it reads as part of the stage, not paper) with snap points 54% (default), 28% (peek: title, slider and readouts only, so the model is big while dragging) and 92% (reading). While a slider is being dragged the sheet auto-shrinks to the 28% peek and springs back 600 ms after release. This is the single most important phone behaviour: **the thing you drag and the thing that changes are both visible at once.**
- The route rail is replaced by a "3 of 13 · Burn less" chip under the top bar that opens Contents.
- Level filter, theme and "Replay intro" move into a controls popover behind the ☰ button, with stable labels.
- Lesson sheet (paper/graphite) replaces the caption sheet for beats 4, 6, 7: height 78%, stage peeks through the top 22% and keeps animating. A "Show model" button in the sheet header drops it to 28% for a look.
- Charts are full sheet width minus 24, aspect 4:3, minimum 300 × 225. Tables with more than three columns become stacked cards (one card per row, "label: value" lines).
- Orbit: one-finger drag on the stage orbits; two-finger pinch zooms; the page itself never scrolls, so there is no scroll conflict. Double-tap resets the pose.
- Portrait poses are separate from landscape poses (§5). Every scene has a portrait pose that shows the whole subject in the top 46%.

### 4.4 Light and dark

The stage is night in both themes. Theme changes only the paper sheet and its charts. In light theme the stage glow is raised slightly (`--stage-glow: #2c3440`) so the dark stage does not look like a hole next to bright paper, and the sheet gets `box-shadow: -24px 0 64px rgba(0,0,0,.35)`. Chart colours switch to the darker set in §3.2 on paper.

### 4.5 Accessibility

- Keyboard: everything reachable by Tab in visual order (top bar → rail → progress strip → caption controls → instruments → sheet). ← → previous/next beat; ↑ ↓ on a focused slider; `[` `]` previous/next concept; `/` search; `c` contents; `g` go deeper; `Esc` closes the sheet or popover; `?` opens a key list.
- The canvas is focusable (`tabindex=0`, `role="application"`, `aria-label` describing the scene). With focus: arrow keys orbit, `+` `-` zoom, `0` reset, `Tab` cycles the labelled parts (each label is a real `<button>` positioned over the canvas, so parts are reachable without a pointer).
- Every interactive has a text alternative. Each stage state has a one-sentence description in a visually hidden live region that updates when a slider settles ("Bypass ratio 60. The casing is gone. Jet speed 252 metres per second, propulsive efficiency 96 percent.").
- Contrast: body text ≥ 7:1 on stage and sheet; `--ink-3` only for non-essential text ≥ 14 px; orange text uses `--accent-text` on stage and `--s-accent-text` on paper; text on the orange button is `--on-accent` (never white).
- Focus: 2 px outline, offset 2 px; white on stage, `--s-focus` on the sheet. Never removed. Programmatic focus on headings shows no ring.
- Touch targets ≥ 44 × 44, spacing ≥ 8.
- Motion: see §0. Also a visible "Motion" switch in the controls popover that sets the same flag as the OS preference.
- Quizzes do not time out. Colour is never the only signal of right/wrong (tick icon + the word "Correct" or "Not quite").
- `lang="en"`, logical heading order inside the sheet (one `h1` per sheet page), landmarks (`header`, `nav`, `main`, `aside`).

---
## 5. The stage: scenes, models, cameras, fallbacks, performance

### 5.1 Decisions: what is 3D and what is a chart

| Visual (brief's letter) | Form | Why |
|---|---|---|
| (a) Turbofan ↔ geared UHB ↔ open fan morph, gearbox, flow | **3D, Scene A** (hero; built at load) | The spatial change (fan grows, casing leaves) is the lesson |
| (b) Rotating detonation combustor | **3D, Scene C**, with the wave pattern painted on a 2D canvas texture that is also shown flat as the "unwrapped" view | The ring is spatial; the wave structure is best understood unrolled. One painter serves both. |
| (c) LH2 tank vs kerosene volume in an airframe | **3D, Scene B** (glass aircraft) | "Where does the tank go?" is a spatial question |
| (d) Hybrid-electric power-train architectures | **3D, Scene B** (components inside the glass aircraft, animated power beads) **plus** a flat SVG schematic toggle ("Diagram view") | Immersive by default; the schematic is the engineer's view and the fallback |
| (e) Distributed propulsion wing | **3D, Scene B** (wing with N propulsors, optional tail BLI fan) | Reuses the airframe |
| (f) Intercooler / recuperator cycle + T–s | **3D, Scene A** core cutaway with heat exchangers fading in, **plus** a live T–s canvas chart in the instruments | Hardware and cycle side by side |
| (g) Hypersonic combined-cycle flow path | **3D, Scene D** (extruded side-cut with moving flap, shocks, streaks) | Mostly a 2D section given depth; cheap |
| (h) SAF / climate roadmap | **Canvas chart** (wedge chart "the diet plan") over Scene B aircraft in cruise with trails | A roadmap is a chart; the aircraft keeps it grounded |
| Hydrogen vs kerosene flame, micromix | **3D, Scene E** | Small and cheap; flame length and count are spatial |
| Electric motor | **3D, Scene F** (exploded motor, rotating field) | The rotating field needs to be seen |
| Fuel-cell stack | **3D, Scene G** (plates, beads) + polarisation canvas chart | Simple instancing |
| All other plots (Breguet crossover, polarisation curve, T–s, Isp vs Mach, optimiser contour, Monte Carlo histogram, flashback map, motor step response, boil-off) | **Canvas 2D** | Fast, crisp, phone-friendly |

One `WebGLRenderer`, one canvas, one `requestAnimationFrame` loop. Exactly one scene renders at a time.

### 5.2 Engineering architecture

- `SCENES = {A, B, C, D, E, F, G}`. Each is an object `{ build(tier), setState(s), update(dt, t), poses, labels, dispose(), draw2D(svg, s) }`. `build` creates a `THREE.Group`; nothing in `build`, `setState`, the pose code or the label projection may touch the renderer (so it runs under jsdom for `selfTest`, as in the tree).
- Scene A builds during the first frame budget after fonts load. Every other scene builds lazily: when a concept opens, its scene is built if needed (show the previous frame with a 100 ms dip, never a spinner longer than 300 ms; if build takes longer, show the scene's 2D drawing first and cross-fade). While the learner is on a concept, the next concept's scene is pre-built in `requestIdleCallback` chunks.
- Scene switch: canvas opacity dips to 0 over 100 ms, scene swaps, camera cuts to the new pose, fades in over 250 ms. Reduced motion: same, no camera flight afterwards.
- Render on demand. The loop renders only if something is animating (particles on, a tween running, orbit damping, a slider moving). "Motion" off or reduced motion → render only on state change. Loop fully stops when `document.hidden`, when the phone sheet is at 92%, or when the stage is fully covered.
- Tiers as the tree (`high`, `medium`, `low`, then 2D), stored in the shared `jet-tree-tier`. Device pixel ratio caps 2 / 1.5 / 1. A frame-time watchdog (average > 28 ms for 2 s) steps down one tier. Bloom (UnrealBloomPass, strength 0.5, threshold 0.82, radius 0.5) on `high` only; final ACES tone map; no shadows.
- Budgets per scene (triangles high / low; draw calls ≤ 70): A 220k / 100k · B 120k / 60k · C 40k / 20k · D 60k / 30k · E 50k / 25k · F 40k / 20k · G 30k / 15k. Particles: A 600 / 220 streaks; others ≤ 300 / 120.
- Materials: `MeshStandardMaterial` with a PMREM `RoomEnvironment` map (metal look), `transparent` glass shells at opacity 0.10 to 0.16 with `depthWrite:false` drawn last, additive `MeshBasicMaterial` for flames, beads and streaks. No custom shaders are required anywhere (lower risk); vertex colours carry the temperature ramp.
- Labels are real `<button class="lbl">` elements positioned each frame from projected anchor points, with a 1 px leader line in an SVG overlay. Maximum six labels visible at once; labels that would overlap are dropped by priority. On `phone` maximum four.
- Orbit: `OrbitControls` with damping, polar angle clamped per scene, zoom clamped 0.6× to 2.2× of the pose distance, pan disabled. Any orbit hides the caption to 0 opacity on `wide`/`pane` while dragging (as the tree) and shows a "Reset view" chip afterwards.
- Picking: invisible proxy meshes per part; hover shows the label; click selects (orange outline via a slightly scaled back-face copy in `#ff4f00`).
- Camera poses are given as azimuth / elevation (degrees, azimuth 0 = looking along +x from the front, 90 = pure side view) and a "box" (width × height in scene metres that must fit the safe rectangle), plus a target. Fit with `setViewOffset` like the tree.

### 5.3 Scene A: the propulsor (hook, n2, n3, n11, n13)

Units: metres. Engine axis = +x (downstream). Origin at the fan face centre. One state object:

```
A.state = { bpr: 11, installed: true, gearOpen: false, gearType: 'star'|'planetary',
            pitch: 0, flow: true, heat: false, ic: 0..1, recup: 0..1, cut: true, rpmScale: 1 }
```

**Derived geometry from `bpr`** (interpolate linearly in this table; physics in §6.2):

| bpr | FPR | Display fan diameter D (m) | Jet speed (m/s) | η_p | Rotor blades | Nacelle | Gearbox | LPT stages | Era label |
|---|---|---|---|---|---|---|---|---|---|
| 5 | 1.70 | 1.67 | 366 | 0.775 | 22 narrow | full, long | none | 5 | 1980s turbofan |
| 8 | 1.60 | 1.77 | 352 | 0.794 | 22 | full | none | 6 | 2000s |
| 11 | 1.50 | 1.89 | 336 | 0.815 | 18 wide-chord | full | none | 7 | Today (direct drive) |
| 12.5 | 1.42 | 2.03 | 323 | 0.835 | 20 | full, slimmer | appears (star, about 3:1) | 3 | Geared fan |
| 15 | 1.36 | 2.16 | 312 | 0.852 | 18 | short, slim | planetary, about 4:1 | 3 | Ultra-high bypass |
| 20 | 1.28 | 2.40 | 296 | 0.877 | 16 | very short, thin lip | planetary | 3 | Limit of the duct |
| 30 | 1.18 | 2.75 | 279 | 0.907 | 14 | glass, lifting away | planetary | 3 | (transition) |
| 45 | 1.11 | 3.20 | 262 | 0.938 | 12 swept | gone | planetary, about 8:1 | 3 | Open fan |
| 60 | 1.07 | 3.95 | 252 | 0.958 | 12 swept | gone | planetary | 3 | Open fan (RISE-class) |
| 75 | 1.05 | 4.30 | 246 | 0.969 | 12 swept | gone | planetary | 3 | Open fan |

(The physics table in §6.2 gives 2.51 m at bpr 30; the display value is smoothed to 2.75 so the morph has no kink. Readouts use the display value and say "about".)

**Parts and how to build them** (all procedural; counts are for `high`, halve section counts on `low`):

| Part | Build | Notes |
|---|---|---|
| Spinner | `LatheGeometry`, ogive, base radius 0.30·D/2, length 0.45 m | Spiral stripe (vertex colour) so rotation is visible when slow |
| Fan rotor | Three prebuilt `InstancedMesh` sets: `fanT` (18 wide-chord blades: 7 lofted NACA-like sections hub→tip, chord 0.32→0.42 m at D = 1.89, twist 55°→22°), `fanG` (the same loft, 20 then 16 blades, lower twist), `fanO` (12 scimitar blades: thin, strongly swept back 35° at tip, chord 0.45→0.25 m, twist 60°→30°). Radial scale by `D/Dref`. Cross-fade between sets by scaling blades in and out from the hub over a bpr window of ±1 around 12 and 27. | Instance matrix updated only when bpr changes. Rotation is a group rotation. Open-fan `pitch` rotates each blade about its radial axis (−10°…+90°; +90° = feathered, negative = reverse). |
| Fan speed | Shown rpm = 60·U_tip/(π·D), with tip speed U_tip interpolated from: bpr 5 → 450 m/s, 8 → 430, 11 → 404, 12.5 → 353, 15 → 330, 20 → 300, 30 → 270, 45 → 240, 60 → 215, 75 → 205. Visual rotation is slowed by a fixed factor (1/40) and capped so blades never strobe; a mono readout shows the true rpm. | E.g. bpr 11: about 4,100 rpm; bpr 12.5: about 3,300 rpm; bpr 60: about 1,040 rpm. Always shown with "about". |
| Outlet guide vanes | Ducted: 40 thin vanes at x = 0.55 m inside the nacelle. Open: 10 larger fixed vanes at x = 0.9·chord behind the rotor, radius 0.92·D/2, labelled "vanes that do not spin". | The open-fan vanes are the single most important label in n3 |
| Nacelle | `LatheGeometry` from a parametric profile: lip radius r_hi = 0.5·D·1.13, max radius 0.5·D·1.22, length L_n = D·lerp(1.9 @ bpr 5, 1.1 @ bpr 20), thickness 0.5·D·0.09 falling to 0.05. Cutaway: `phiLength = 1.5π` (quarter removed toward the camera) with painted cut faces. | Opacity 1 until bpr 22, glass (0.14) to 26, translate +y 0.6·D and fade to 0 by 30. Pylon stub stays. |
| Core | Fixed size: lathe casing shells from x = 0.5 to 3.4 m, max radius 0.42 m, quarter cutaway. Inside, instanced blade discs: booster 3, HPC 9 (radius shrinking 0.30→0.20), combustor annulus (emissive, ramp colour), HPT 2, LPT n stages (7 → 3 by scaling stages out when the gearbox appears), exhaust plug. | For bpr ≥ 30 the core shrinks uniformly to 0.85 ("compact core") |
| Gearbox | At x = 0.35 m, r ≤ 0.24 m. Sun gear (24 teeth), 5 planets (36 teeth), ring (96 teeth, internal), carrier plate with 5 pins. Gears are `ExtrudeGeometry` of a toothed `Shape` (trapezoid teeth; module 6 mm at scene scale ×1), depth 0.10 m. | Hidden below bpr 12; glows orange once when it first appears. `gearOpen` slides the fan +0.7 m forward and the ring +0.25 m, camera pose `A.gear`. Kinematics in §6.3: star (carrier fixed, ring drives the fan, fan turns opposite to the sun) vs planetary (ring fixed, carrier drives the fan, same direction). Animate true relative speeds, slowed. |
| Bypass / fan stream streaks | `InstancedMesh` of thin boxes (0.006 × 0.006 × length). Each streak has a seed radius r0 ∈ [0.32, 1]·D/2 and angle. Path: x from −2.5 m to +7 m; speed V(x) = V0 + (Vj − V0)·σ(x/0.4) with σ the logistic function; radius r(x) = r0·sqrt(Vref/V(x))·k so the stream tube contracts as it speeds up (mass conservation). Length ∝ V. Colour: cold blue `#3f9cff`, brightening slightly with V. | Streak speed on screen = V/60 m/s so the difference between 366 and 246 m/s is plainly visible. Free-stream reference streaks outside the tube move at V0. |
| Core streaks | Same, seeded inside r < 0.30 m, colour along the temperature ramp (blue → white-hot in the combustor → orange at exit), exit speed V_core from §6.4 (about 450 m/s at bpr 11). | Fewer (15% of streaks) |
| Wake "waste" glow | A soft additive cone behind the nozzle, length 4 m; brightness ∝ (Vj − V0)², normalised to 1 at bpr 5. Label on hover: "Energy left behind in the air". | This is the visual for "wasted in the wake" |
| Intercooler (n11) | Ring of 16 flat finned blocks (boxes with 12 instanced fin plates each) sitting in the bypass stream at x = 1.0 m between booster and HPC, r = 0.46 to 0.62 m. Two pipes per block (TubeGeometry) to and from the core. Fades in with `ic`. | Core air beads go out blue-warm, come back colder (ramp shift) |
| Recuperator (n11) | Ring of 24 tube bundles (instanced thin cylinders, 8 per bundle) inside the exhaust duct at x = 3.0 to 3.5 m. Four return pipes run forward along the core to the combustor. Fades in with `recup`. | Compressor-exit air beads travel aft in the pipes, heat from pale to orange, return to the combustor. Exhaust streak colour cools downstream of the bank. |
| Ground and scale cue | A faint floor grid 1 m squares and a 1.75 m human silhouette (flat card) beside the engine, toggled with "Show scale". | Makes "4 m fan" mean something |

**Poses** (landscape; portrait values in brackets):

| Pose | az / el | Box w × h (m) | Target | Used by |
|---|---|---|---|---|
| `A.hero` | 32 / 12 (28 / 14) | 7.0 × 3.6 (4.6 × 4.6) | (1.6, 0, 0) | Hook, n2 beats 1–2, n13 |
| `A.open` | 38 / 10 (30 / 12) | 9.0 × 5.2 (5.4 × 5.4) | (1.2, 0, 0) | bpr > 30, n3 |
| `A.side` | 90 / 0 | 11 × 4.8 (6 × 5) | (2.5, 0, 0) | Jet-speed comparisons, "Wait, really?" in n2 |
| `A.gear` | 20 / 8 | 1.2 × 0.9 (0.9 × 0.9) | (0.35, 0, 0) | Gearbox open |
| `A.core` | 70 / 14 | 4.4 × 2.0 (3.2 × 2.6) | (2.0, 0, 0) | n11 |
| `A.rear` | 150 / 10 | 8 × 4 | (3, 0, 0) | Wake view |

Pose `A.hero` switches automatically to `A.open` (tweened, 600 ms) when bpr passes 28, so the growing fan never leaves the safe rectangle.

### 5.4 Scene B: the glass aircraft (n1, n4, n7, n12; and the carrier for n5/n8 fly-ins)

A generic high-wing, T-tail regional airliner drawn as an x-ray: you see through the skin to what matters.

| Part | Build |
|---|---|
| Fuselage | `LatheGeometry`: length 27 m, diameter 2.9 m, ogive nose 4 m, tapered tail 7 m. Material: glass (opacity 0.12, `depthWrite:false`, `side: DoubleSide`), plus 18 thin `LineLoop` frames every 1.5 m and four stringer lines in `--ink` at 30% so the shape reads. |
| Wing | Extruded aerofoil shape, span 27 m, root chord 3.0 m, tip 1.6 m, mounted high at x = 11 m. Same glass + rib lines. |
| Tail | T-tail from two extruded aerofoil shapes. |
| Cabin | `InstancedMesh` of 13 rows × 4 seats (small boxes, ink at 40%), rows numbered from the front. Rows can be removed from the back (`rowsRemoved`). |
| Wing fuel | A straw-coloured volume inside the wing box (two boxes), level = fuel fraction. |
| Propulsors | Two nacelles under the wing at y = ±4.1 m, each with a 3.9 m six-blade propeller (instanced blades). In n12 the count N is variable (2 to 16), spaced evenly along the span, propeller diameter = min(3.9, 0.92 × 24/N) m (see §6.11). |
| Power-train components (n4, n8) | Rounded boxes with a direct label each: `turbine` (warm grey cylinder with a small exhaust), `gearbox` (orange ring only when selected), `generator` and `motor` (violet-banded cylinders), `inverter` (flat violet-edged box), `battery` (a bank of flat violet boxes under the cabin floor; the bank's length is battery mass ÷ 400 kg per metre, capped at the cabin length, after which a second layer stacks into the cabin and seat rows are removed), `tank` (straw), `LH2 tank` (cyan capsule), `fuel cell` (stack of plates), `radiator` (finned slab under the nacelle). Positions in the table below. |
| Links | `TubeGeometry` paths between components (radius 0.05 m): fuel lines straw, hydrogen cyan, cables violet, shafts warm grey (drawn as a thicker rod that rotates). Along each link, an `InstancedMesh` of beads moves at a speed and density proportional to the power in that link (beads per metre = 1 + 6·P/Pmax; size by carrier pattern in §3.2). Arrowheads are implied by motion; under reduced motion, draw static chevrons along the link. |
| LH2 tanks (n7) | One or two cyan capsules (cylinder + hemispherical ends) in the aft fuselage, diameter 2.5 m (leaving a 0.2 m insulation shell drawn as a pale outer capsule whose thickness follows the insulation slider), length from the tank calculator. Frost sparkle (static white dots) on the outer shell. A vent line to the tail fin tip with tiny cyan beads when boil-off > 0. |
| Trails (n1) | Behind each engine: a grey translucent ribbon (CO2: wide, long, "stays for centuries") and a white dotted ribbon (contrail: shown only when "Humid, cold air" is on; "lasts minutes to hours"). The aircraft bobs gently; a faint horizon line and three parallax cloud cards give motion. |

Component positions in Scene B (metres; x from the nose toward the tail, y spanwise, z up from the fuselage axis; mirrored left and right where y ≠ 0):

| Component | Position (x, y, z) | Size | Shown in modes |
|---|---|---|---|
| Propeller + gearbox | (9.6, ±4.1, 1.2) | prop 3.9 m | all |
| Turbine (wing) | (10.9, ±4.1, 1.2) | 1.4 long × 0.55 dia | conventional, parallel |
| Motor (wing) | (10.1, ±4.1, 1.2) | 0.45 long × 0.5 dia; scales with motor power^(1/3) | parallel, series, turboelectric, all-electric, fuel cell |
| Inverter | (11.0, ±1.2, 1.3) | 0.6 × 0.4 × 0.15 | every mode with a motor |
| Battery bank | (8 to 14, 0, −0.95) | 1.6 wide × 0.25 high, length by mass | parallel, series, all-electric; small buffer in fuel cell |
| Turbine + generator (tail) | (22.5, 0, 0.2) and (23.6, 0, 0.2) | 1.6 long + 0.6 long | series, turboelectric |
| Wing fuel tanks | (10.6 to 11.8, ±1.5 to ±8, 1.35) | inside the wing box | every kerosene mode |
| LH2 tank | (17.5 to 21, 0, 0) | 2.5 dia, length by fuel | hydrogen modes (n7, n8) |
| Fuel-cell stacks | (10.9, ±4.1, 1.2) | 1.0 × 0.6 × 0.6 | fuel cell |
| Air compressor | (10.2, ±4.1, 0.75) | 0.3 dia | fuel cell |
| Radiator | (11.2, ±4.1, 0.55) | 1.4 × 0.9 × 0.12, area by heat | fuel cell |
| Tail BLI fan | (26.6, 0, 0) | 1.6 dia, 14 blades, short ring duct | n12 toggle |

Links follow the structure: cables run from the battery up the wing-root fairing and along the wing's rear spar to each nacelle; fuel lines run inside the wing; the hydrogen line runs along the cabin ceiling from the aft tank to the wing. In n1, an extra pose `B.plume` (az 120 / el 8, box 8 × 4, target one nacelle's exhaust) is used for "What actually comes out of the back".

Poses: `B.cruise` (az 55 / el 12, box 34 × 14; portrait az 40 / el 16, box 22 × 20), `B.xray` (az 78 / el 22, box 30 × 12, for the power train), `B.tank` (az 100 / el 14, box 20 × 8, target aft fuselage), `B.wing` (az 15 / el 28, box 30 × 12, looking down the span from ahead and above), `B.plan` (el 88, top view, for the diagram-like view).

### 5.5 Scene C: the detonation ring (n9)

Scale: real combustor is about 0.15 m across; build at 20× (ring mean radius 1.5 m scene units, channel width 0.3, height 2.8). Axis = +y (flow goes up, so the ring reads like a pot on a stove).

| Part | Build |
|---|---|
| Inner body | Solid warm-grey cylinder r = 1.35, with a rounded top. |
| Outer wall | Glass cylinder r = 1.65 (opacity 0.10), quarter cut away toward the camera with a painted rim. |
| Injector plate | Annular disc at y = 0 with 72 small holes (dark dots) and 72 tiny cyan + blue bead streams entering (fuel + air). |
| Wave surface | An open `CylinderGeometry` at r = 1.5 (64 × 16 segments), `MeshBasicMaterial` with `map = CanvasTexture(512 × 256)`, additive, double-sided. The texture is repainted every frame by `paintRDE(ctx, state, t)` (§6.9). u = angle, v = height. |
| Front marker | A thin white-hot vertical bar mesh at the wave angle, height = fill height h, with a small point light on `high`. Label "Detonation front, about 1,900 m/s". |
| Exhaust | 200 streaks leaving the top, inclined by the swirl angle the oblique shock leaves, ramp colours. |
| Unwrap morph | Button "Unroll the ring". Tween `unroll` 0→1 over 900 ms: every vertex of the wave surface and walls moves from (r cos θ, y, r sin θ) to (r·θ − πr, y, r), i.e. the cylinder opens into a flat sheet facing the camera. At 1 the classic x–θ picture is flat on screen with labels: fresh mixture, detonation front, oblique shock, burned gas, slip line. Reduced motion: cut. |

State: `{ waves: 1|2|3, inj: 0.5..1.5 (injection pressure ratio), fuel: 'H2'|'kerosene', slow: 20000, unroll: 0..1, paused }`. Wave angular speed on screen: one lap per 2.4 s at 1 wave (true frequency shown in mono, §6.9). Poses: `C.ring` (az 35 / el 28, box 5 × 4.2), `C.flat` (az 0 / el 0, box 10.5 × 3.4), `C.top` (el 80, box 4 × 4).

### 5.6 Scene D: the combined-cycle flow path (n10)

A 2D section given 1.2 m of depth (extruded), seen from the side and slightly below. Length 12 m.

| Part | Build |
|---|---|
| Forebody and ramps | Extruded polygon: nose at (0, 0); ramp 1 rises 6° to x = 3.0; ramp 2 a further 8° to x = 4.4. |
| Cowl | Lower lip starting at x = 4.2, y = −0.9; a thin extruded plate to x = 12. |
| Splitter and flap | A horizontal splitter from x = 5.0 to 8.6 dividing an upper duct (turbine path) and a lower duct (ram path). A hinged flap at x = 4.6 rotates between closing the lower duct (Mach 0) and closing the upper duct (Mach ≥ 3.5). Flap angle from §6.10. |
| Turbojet | A small lathe engine (compressor discs, burner glow, turbine, nozzle) in the upper duct, x = 5.4 to 7.8. Its glow and rotation fade to a "cocooned" dim state above Mach 3.5. Optional precooler: a finned matrix at x = 5.0 in front of it (toggle "Precooler"), with a cyan coolant loop. |
| Ram duct | Isolator x = 5.0 to 6.4, fuel struts at x = 6.4 (three thin plates with cyan beads), combustor 6.4 to 9.0 (flame sheets: additive planes whose length grows with Mach), then a single expansion ramp nozzle to x = 12. |
| Shocks | Thin additive planes (white at 35%) from each ramp corner at the oblique shock angle β(M, δ) (§6.10), ending on the cowl lip at the design Mach (shock-on-lip at Mach 5; they spill in front of the lip below that, and are swallowed above). In ramjet mode a short "shock train" (four crossed planes) sits in the isolator; in scramjet mode it is gone. |
| Streaks | 260 streaks through whichever duct is open; colour = stagnation temperature on the ramp (§6.10), so the flow visibly glows hotter as the Mach slider rises even before any fuel burns. |

State: `{ mach: 0..8, precooler: false, fuel: 'kerosene'|'H2' }`. Mode from Mach (§6.10). Poses: `D.side` (az 90 / el −8, box 13 × 4.2; portrait box 13 × 9 with the model drawn at a 20° screen tilt so it fills the height), `D.inlet` (box 5 × 2.4, target (4, −0.3)), `D.burner` (box 5 × 2, target (7.5, −0.6)).

### 5.7 Scene E: two flames (n6)

A glass combustor can (cylinder r = 0.5 m, length 1.6 m, axis +x) with a swappable dome.

| Part | Build |
|---|---|
| Kerosene dome | One swirl injector in the centre. Flame: a lathe "teardrop" (length 0.9 m, max r 0.28), vertex colours from white-yellow core to orange to sooty dark red tip, additive, with 3 nested copies at decreasing opacity that wobble (scale noise ±4%). 40 droplet beads spraying in a cone at the root. |
| Micromix dome | A plate with 7 rings of holes, 169 holes in all. `InstancedMesh` of 169 small cone flames (length 0.06 m, r 0.012), pale blue `#bfe6ff` at 35% opacity (hydrogen flames are almost invisible), each with a tiny cyan bead entering crosswise into an air jet. |
| Blend | `h2` slider 0→1: the big flame shrinks to 0 length by 0.6 while micro flames scale in from 0.4. Between, both show (a "blend" is not a real micromix combustor; the copy says so). |
| Thermal camera toggle | Recolours both flames with the temperature ramp at full opacity and adds a NOx haze (orange-brown translucent shell) whose size ∝ the NOx index in §6.8. This is how the learner "sees" an invisible flame. |
| Exhaust | Streaks leave the can; water content shown as white dot density ∝ water per unit heat (2.6× more for hydrogen). |

Poses: `E.can` (az 60 / el 10, box 2.4 × 1.4), `E.dome` (az 20 / el 8, box 1.2 × 1.2).

### 5.8 Scenes F and G: motor and fuel-cell stack (n5, n8)

**F, motor.** Axis +x, about 0.35 m long, built at 6× scale.

- Stator: steel ring (lathe, r 0.11 to 0.15), 24 instanced teeth, 24 copper coil blocks (copper colour `#c77b4a`) each with an emissive violet overlay whose intensity = the instantaneous phase current for that slot: `I_k = cos(ωt − p·θ_k)` with p = 4 pole pairs. The eye sees a violet wave rotating around the stator.
- Rotor: cylinder r 0.095 with 8 surface magnets (alternating light and dark violet-grey, labelled N and S), a carbon sleeve (glass), shaft.
- Field arrow: a flat violet arrow floating on the stator's field axis; rotor arrow (orange) on the rotor's magnet axis. The angle between them is the load angle δ; torque ∝ sin δ.
- Housing with a cooling jacket (blue coolant beads spiralling), end bells. Explode slider separates housing, stator, rotor along x.
- Inverter: a flat box beside the motor with six "switch" tiles that blink in sequence, three violet cables to the motor, two from a battery block.
- State `{ freq, load, explode }`. Poses `F.three` (az 35 / el 18, box 3.6 × 2.4), `F.axial` (az 0 / el 0, box 2.2 × 2.2, looking down the shaft: the best view of the rotating field).

**G, fuel-cell stack.** 40 instanced thin plates (0.6 × 0.6 × 0.012 m, alternating dark bipolar plate and pale membrane), end plates, tie rods. `explode` opens one cell in the middle to 0.25 m thick, showing: anode channel (cyan beads flowing down), membrane (pale, with tiny "+" protons crossing as white dots), cathode channel (blue air beads in, white water dots out), and an external violet wire loop from anode to cathode through a small motor icon with dashes moving at a speed ∝ current. A radiator slab sits behind the stack; its size scales with heat (§6.7). Poses `G.stack` (az 40 / el 15, box 2.6 × 1.8), `G.cell` (az 75 / el 5, box 1.2 × 1.0).

### 5.9 The 2D fallback (and reduced-data mode)

Used when WebGL is unavailable, the CDN fails, a shader compile check fails, or `#nogl`. A small note says: "Showing the flat view. 3D needs WebGL." Every lesson, slider, quiz and chart works identically, because all lessons drive the same state objects.

Each scene implements `draw2D(svg, state)` that draws a section in an SVG viewBox in metres with the same colours:

| Scene | 2D drawing |
|---|---|
| A | Side section: spinner, fan as a tall thin rounded rectangle of height D, nacelle outline (dashed, then absent), core blocks (booster, HPC, burner glow, turbines), gearbox circle, jet drawn as a wedge whose length ∝ Vj and opacity ∝ (Vj − V0)², animated dashed streamlines (CSS `stroke-dashoffset`). Heat exchangers as hatched blocks. A separate front view of the gearbox (sun, planets, ring as circles with tick marks) animates the kinematics with CSS transforms. |
| B | Side elevation plus plan view, outline only, with component blocks and animated dashed links (this is also the "Diagram view" for n4/n8), tank capsules, seat rows as ticks. |
| C | The unwrapped canvas (the same `paintRDE`) plus a small top-view ring with a moving dot. |
| D | The natural 2D section; shocks as lines; flap rotates. |
| E | Two flame silhouettes with gradients; micro flames as a dot grid. |
| F | Axial cross-section: stator slots as arcs lit by phase, rotor magnets, two arrows. |
| G | One-cell schematic with moving dots, plus the stack as a row of bars. |

### 5.10 Debug and test hooks

`window.__m12 = { state, go(concept, beat), setScene, selfTest(), report(), physics }` (not visible to users). `selfTest()` checks: physics test vectors (§6.12) within tolerance; all poses frame their subject inside the safe rectangle at 390 × 844, 820 × 900, 1280 × 800; triangle and draw-call budgets per tier; every concept has 7 beats, ≥ 3 quiz questions, 1 "Wait, really?"; all prerequisite links resolve; no text node styled under 14 px; chrome covers ≤ 45% of the viewport on `wide`/`pane` and ≤ 56% on `phone` at the default snap. `#proof` enables the Canvas-2D painter's-algorithm proof renderer used for the tree, so screenshots can be reviewed where WebGL is unavailable.

---

## 6. Shared physics library

All on-page numbers come from these functions. Implement them once in a `PHYS` object; the notebooks implement the same equations in Python so page and notebook agree. Every model here is a teaching model: simple enough to read in one screen, tuned so that outputs land on real-engine values. The page says so wherever a model is used ("a simple model: real design tools add many more effects").

### 6.1 Constants

| Symbol | Value | Meaning |
|---|---|---|
| γ, c_p, R | 1.4, 1005 J/kg·K, 287 J/kg·K | Air (cold) |
| γ_g, c_pg | 1.333, 1148 J/kg·K | Hot gas |
| Cruise | M0 = 0.78 at 35,000 ft: T0 = 218.8 K, p0 = 23.84 kPa, ρ0 = 0.3796 kg/m³, a0 = 296.5 m/s, **V0 = 231.3 m/s**, q0 = 10,150 Pa | Reference flight condition |
| Ram | T_t0 = 245.4 K, p_t0/p0 = 1.4947 | Stagnation values at cruise |
| LHV kerosene | 43.0 MJ/kg = 11,940 Wh/kg; density 800 kg/m³; 34.4 MJ/L | |
| LHV hydrogen | 120 MJ/kg = 33,300 Wh/kg; liquid density 70.85 kg/m³ at 20.3 K (−253 °C); 8.5 MJ/L; latent heat 446 kJ/kg | |
| CO2 per kg kerosene | 3.16 kg (and about 1.24 kg of water) | |
| Water per kg hydrogen | 8.94 kg | |
| Faraday | F = 96,485 C/mol | |
| g | 9.81 m/s² | |
| Seat fuel | about 2.4 kg per 100 passenger-km (≈ 3 L/100 pkm), a typical modern long-haul figure | Hook, n1 |
| Aviation CO2 | about 950 Mt/yr in 2025 (about 2.5% of global CO2); global jet fuel about 300 Mt/yr | n1 |

Temperature ramp for colours: as the tree (§3.1 of `design/spec.md`): `t = clamp((T°C − 15)/1585, 0, 1)` through `#3f9cff, #8fd0ff, #ffd9a0, #ff9a3c, #ff4f00, #fff1d6` at t = 0, 0.15, 0.37, 0.60, 0.82, 1.

### 6.2 Fan stream and propulsive efficiency (hook, n2, n3)

In words: the fan raises the air's stagnation pressure by the fan pressure ratio (FPR); the nozzle turns that pressure into speed.

```
T_t,byp = T_t0 · FPR^((γ−1)/(γ·η_f))                       η_f = 0.92 ducted, 0.90 open
p_t,byp/p0 = 1.4947 · π_in · FPR · π_duct                   π_in = 0.997, π_duct = 0.985 (both 1 for open fan)
V_j = sqrt( 2·c_p·T_t,byp · (1 − (p0/p_t,byp)^((γ−1)/γ)) )
η_p = 2 / (1 + V_j/V0)                                      propulsive efficiency of that stream
wasted fraction = 1 − η_p
```

FPR as a function of bypass ratio for the slider (interpolate): the table in §5.3. Hook "Fuel" index = 100 × η_p(11)/η_p(bpr) (the fan's share only; the copy says a better core adds the rest).

Test vectors (±0.5%): FPR 1.50 → V_j 336.1 m/s, η_p 0.815. FPR 1.36 → 311.9, 0.852. FPR 1.07 open → 251.6, 0.958. FPR 1.70 → 365.7, 0.775.

Actuator-disc (Froude) form used in n3: thrust loading `C_T = T/(q0·A)`, `A = (π/4)·D²·(1 − 0.3²)`, ideal efficiency `η_i = 2/(1 + sqrt(1 + C_T))`. With T = 20.8 kN: D = 2.0 m → C_T 0.717, η_i 0.866; D = 3.0 → 0.319, 0.931; D = 4.0 → 0.179, 0.959.

Helical tip Mach number (n3): `M_tip = sqrt(M0² + (π·D·N/60 / a0)²)`. D = 4.0 m, N = 1,000 rpm → U = 209 m/s, M_tip = 1.05. N = 1,100 → 1.10. Illustrative tone-noise index for the meter (not a certification number; label it "relative loudness, illustrative"): `ΔdB = 55·log10(M_tip/1.0) + 10·log10(B_ref/B)` with B the blade count, clamped −6…+12; a ducted fan with liners is shown as a fixed −8.

### 6.3 Epicyclic gear kinematics (n2)

Teeth: sun Z_s, ring Z_r, planets Z_p = (Z_r − Z_s)/2. Willis equation: `(ω_s − ω_c)/(ω_r − ω_c) = −Z_r/Z_s`.

- Star arrangement (carrier fixed, ring is the output; Pratt & Whitney GTF): ratio `ω_s/ω_r = −Z_r/Z_s` (output turns the opposite way).
- Planetary arrangement (ring fixed, carrier is the output; Rolls-Royce UltraFan): ratio `ω_s/ω_c = 1 + Z_r/Z_s` (same way).

Model teeth: Z_s = 32, Z_r = 98 → star 3.06 : 1 (the GTF is about 3.06 : 1), planetary 4.06 : 1. Gearbox heat: `Q = P·(1 − η_gb)`, η_gb = 0.995: at 22 MW (about 30,000 hp) Q = 110 kW; at 64 MW, 320 kW.

### 6.4 Engine + installation model (n2 Try it, n13, capstone B)

Design variables: bypass ratio B and fan pressure ratio FPR. A fixed core ("gas generator") supplies a fixed energy per kg of core air; the low-pressure turbine takes some of it to drive the fan; what is left becomes the core jet.

Parameters (defaults; the starred ones are uncertain in n13):

| Symbol | Default | Meaning | Uncertainty (n13) |
|---|---|---|---|
| E_gg | 497 kJ/kg | Core energy available per kg of core air (as ideal jet kinetic energy, including ram) | ★ normal, σ = 1.5% |
| f | 0.02055 | Fuel-to-core-air ratio | fixed |
| η_f | 0.92 | Fan efficiency | ★ normal, σ = 0.008, capped at 0.95 |
| η_t | 0.92 | Low-pressure turbine + shaft (+ gearbox) transfer efficiency | fixed |
| π_duct | 0.985 | Bypass duct pressure recovery | ★ normal, σ = 0.004, capped at 0.998 |
| k_n | 110 N/m² | Nacelle drag per fan-diameter squared at cruise (D_nac = k_n·D²) | ★ log-normal, σ_ln = 0.25 |
| m_ref | 3,900 kg | Installed propulsion mass per engine at D_ref = 1.98 m | ★ log-normal, σ_ln = 0.10 |
| w | 1.5 | Mass exponent: m = m_ref·(D/D_ref)^w | fixed |
| L/D | 17 | Airframe lift-to-drag ratio without nacelles | fixed |
| m_mid, m_land | 72,000 kg, 64,000 kg | Mid-cruise and landing mass | fixed |
| R | 3,000 km | Mission range | fixed (in this simple model range scales the fuel but does not move the optimum) |
| G | 77.3 kg/s/m² | Mass flux at the fan face (axial Mach 0.6 at cruise) | fixed |

```
function engine(B, FPR, p, installed):
  (V_b, T_tb) = fan stream from §6.2 with p.η_f, p.π_duct
  e = p.E_gg − B·c_p·(T_tb − T_t0)/p.η_t            # energy left for the core jet, J/kg
  if e ≤ V0²/2: return INFEASIBLE                   # the turbine has taken everything: core jet slower than flight
  V_c = sqrt(2e)
  F_s = (V_c − V0) + B·(V_b − V0)                   # thrust per kg/s of core air
  TSFC = p.f / F_s                                  # kg/N/s
  F0 = p.m_mid·g/p.LD/2 ; F = F0
  repeat 60 times:                                  # bigger fan → more drag and weight → more thrust → bigger fan
     D = sqrt( F/F_s·(1+B) / G / 0.715 )
     if installed: F_new = F0 + p.k_n·(D² − D_ref²) + p.m_ref·((D/D_ref)^p.w − 1)·g/p.LD
     else:         F_new = F0
     F = 0.5·F + 0.5·F_new
  fuel = p.m_land·( exp( p.R·TSFC·2F/(p.m_mid·V0) ) − 1 )      # Breguet with the thrust actually needed
  return { TSFC, D, V_c, V_b, F, fuel }
```

Test vectors (defaults, installed, ±0.5%):

| B | FPR | TSFC (mg/N·s) | D (m) | V_c (m/s) | Fuel (kg) | Uninstalled fuel (kg) |
|---|---|---|---|---|---|---|
| 5 | 1.70 | 17.75 | 1.35 | 717 | 8,534 | 9,095 |
| 11 | 1.50 | 14.98 | 1.80 | 450 | 7,448 | 7,595 |
| 12.5 | 1.42 | 14.86 | 1.91 | 472 | 7,469 | 7,528 |
| **13.25** | **1.44** | **14.65** | **1.95** | 377 | **7,396 (installed optimum)** | 7,419 |
| 15 | 1.36 | 14.56 | 2.07 | 434 | 7,445 | 7,369 |
| 20 | 1.28 | 14.24 | 2.39 | 374 | 7,537 | 7,196 |
| 28.5 | 1.20 | 14.10 | 2.90 | 322 | 7,940 | **7,125 (uninstalled optimum)** |

The lesson is in the last two columns: the engine alone keeps improving out to bypass ratio 28; the engine on an aircraft is best near 13, and the bottom is flat (bypass ratio 11 to 15 are within 0.7% of each other).

Monte Carlo (n13): 400 samples from the starred distributions (seeded generator so results repeat). At the deterministic optimum (13.25, 1.44): mean 7,399 kg, standard deviation about 157 kg, P10 to P90 about 7,205 to 7,592 kg. The design that minimises the P90 fuel is near (12.0, 1.48): P90 about 7,583 kg, standard deviation about 145 kg. At (20, 1.28): mean 7,546, σ about 192 (bigger fans are more exposed to nacelle-drag and weight surprises). Exact values depend on the random numbers; tolerance ±1% on mean and P90, ±10% on σ, and the min-P90 design may land anywhere from bypass ratio 11.5 to 12.75. Use a seeded generator (mulberry32, seed 20261211, Box–Muller for normals) and the **same sample set for every design** (common random numbers). Every Monte Carlo number in the page copy is bound to the live result; the figures printed in this spec are typical values, not strings to hard-code.

### 6.5 Hybrid-electric mission model (n4, capstone A)

Aircraft: a 50-seat regional turboprop. Parameters:

| Symbol | Default | Meaning |
|---|---|---|
| OEW0, MTOW0 | 11,700 kg, 18,600 kg | Baseline empty and maximum take-off mass (ATR 42-class) |
| payload | 4,750 kg (50 × 95 kg) | slider 2,000 to 5,300 |
| L/D | 16 | |
| η_prop | 0.85 | Propeller efficiency |
| PSFC | 0.279 kg/kWh | Turboprop fuel per shaft kWh (about 30% thermal efficiency) |
| η_e | 0.90 | Battery terminals → shaft (inverter × motor × wiring) |
| DoD | 0.80 | Usable fraction of the battery |
| e_b | 250 Wh/kg | Pack-level specific energy; slider 150 to 800 |
| p_m | 5 kW/kg | Motor + inverter + cooling specific power |
| κ | 0.35 | Structural growth: each extra kg of take-off mass adds 0.35 kg of airframe |
| V | 140 m/s | Cruise speed |
| φ | 0.20 | Hybridisation of power: share of cruise shaft power supplied electrically; slider 0 to 1 |
| grid | 250 g CO2/kWh | Carbon intensity of charging electricity; slider 0 to 700; charger efficiency 0.95 |

```
function hybrid(φ, e_b, R_km, payload, grid):
  c = PSFC/3.6e6 (kg/J) ; R = 1000·R_km ; k0 = g·c/(η_prop·LD)
  M = MTOW0
  repeat until |ΔM| < 0.01 kg (max 400, relax 0.5; if M > 60,000 return NO_SOLUTION):
     k    = (1 − φ)·k0
     I    = M·(1 − exp(−k·R))/k      (I = M·R if k ≈ 0)        # ∫ mass dx along the cruise
     fuel = k·I                                               # trip fuel, kg
     E_b  = φ·g/(η_prop·LD)·I/η_e                             # battery energy, J
     m_b  = E_b/3600/(e_b·DoD)                                # battery mass, kg (constant all flight)
     P_cr = M·g·V/(LD·η_prop)/1000                            # cruise shaft power, kW
     m_em = φ·2.2·P_cr/p_m                                    # motors sized for take-off (2.2 × cruise)
     res  = M·(1 − exp(−k0·200e3)) + P_cr·1000·c·2700         # reserve: 200 km diversion + 45 min, fuel only
     M_new = OEW0 + κ·(M − MTOW0) + payload + fuel + res + m_b + m_em
     M = 0.5·M + 0.5·M_new
  CO2 = 3.16·fuel + (E_b/3.6e6)/0.95·grid/1000
  return { MTOW: M, fuel, m_b, m_em, res, E_b_kWh, P_cr, CO2 }
```

The baseline is the same function with φ = 0. Where the derivation comes from: in steady cruise, thrust = weight/(L/D); shaft power = thrust·V/η_prop; fuel burn rate = (1 − φ)·power·c. Dividing by speed gives `dm/dx = −(1 − φ)·m·g·c/(η_prop·L/D)`, which integrates to an exponential (this is the Breguet range equation for a propeller aircraft). The battery supplies the other share of the energy but its mass never leaves.

Optional switch "Right-size the turbine" (default off, labelled as an assumption): PSFC is multiplied by (1 − 0.3·min(φ, 0.5)). This represents the bet behind parallel-hybrid demonstrators: with a motor to help at take-off, the turbine can be smaller and run closer to its best efficiency in cruise.

Test vectors (±0.5%):

| φ | e_b | R (km) | payload | grid | Baseline MTOW / fuel | Hybrid MTOW / fuel / battery | Fuel change | CO2 change |
|---|---|---|---|---|---|---|---|---|
| 0.2 | 250 | 400 | 4,750 | 250 | 16,688 / 369.0 | 19,766 / 350.5 / 1,745 | −5.0% | +2.8% |
| 0.2 | 250 | 600 | 4,750 | 250 | 16,998 / 560.7 | 22,060 / 584.1 / 2,908 | +4.2% | +12.8% |
| 0.2 | 250 | 1,000 | 4,750 | 250 | 17,644 / 959.3 | 28,612 / 1,251 / 6,230 | +30.5% | +41.3% |
| 0.5 | 250 | 400 | 4,750 | 250 | 16,688 / 369.0 | 27,381 / 304.4 / 6,062 | −17.5% | +9.9% |
| 0.2 | 500 | 800 | 4,750 | 250 | 17,317 / 757.4 | 20,443 / 718.5 / 1,788 | −5.1% | +2.7% |
| 0.3 | 400 | 600 | 4,000 | 50 | 15,716 / 518.4 | 20,090 / 466.2 / 2,487 | −10.1% | −7.5% |
| 1.0 | 250 | 300 | 4,750 | 250 | 16,536 / 275.0 | 41,526 / 0 / 13,867 | −100% | −16.0% |
| 1.0 | 250 | 500 | 4,750 | 250 | 16,842 / 464.2 | NO_SOLUTION | | |

Crossover range (where hybrid trip fuel equals baseline fuel) at φ = 0.2: 310 km at 150 Wh/kg, 420 at 200, **520 at 250**, 620 at 300, 830 at 400, 1,030 at 500, 1,240 at 600, 1,650 at 800. In this model the crossover is almost independent of φ (520 km for φ = 0.1, 0.3 and 0.5 at 250 Wh/kg) and close to **2 km per Wh/kg**. That rule of thumb is the capstone's headline result.

### 6.6 Electric machine model (n5)

- Synchronous speed: `N = 120·f/poles` rpm.
- Torque from rotor size: `T = 2·σ·V_rotor`, σ = air-gap shear stress (20 kPa air-cooled, 50 kPa liquid-cooled, 100 kPa research), `V_rotor = (π/4)·d²·l`. Power `P = T·ω`.
- Rotor tip speed `u = ω·d/2`, limit 200 m/s with a carbon sleeve.
- Load angle: `T = T_max·sin δ`; shown δ = asin(load).
- Losses: copper `P_cu = P_cu,rated·(T/T_rated)²`, iron + windage `P_fe = P_fe,rated·(N/N_rated)^1.5`, with rated losses 1.8% and 1.2% of rated power → 97% at the rated point. Heat to remove = sum of losses.
- Step-response ODEs (Try it; explicit Euler, dt = 0.2 ms, 0 to 1.5 s): `L·di/dt = V − R·i − k·ω`, `J·dω/dt = k·i − c·ω²`, with V = 540 V, R = 0.01 Ω, L = 0.1 mH, k = 0.25 V·s/rad, J = 0.5 kg·m², c = 1e−4 N·m·s². Steady state: ω = 2,090 rad/s (19,960 rpm), i = 1,747 A, torque 436.8 N·m, shaft power 913 kW, copper loss 30.5 kW, efficiency 96.8%.
- Energy backpack (specific energy to the shaft): kerosene 11,940 Wh/kg × 0.35 (turbine) = 4,180 Wh/kg; liquid hydrogen 33,300 × 0.35 = 11,650 Wh/kg of fuel, × tank gravimetric efficiency 0.35 = 4,080 Wh/kg of fuel-plus-tank through a turbine (or 33,300 × 0.50 × 0.35 = 5,830 through a fuel cell); battery pack 200 Wh/kg × 0.90 = 180 Wh/kg. Ratio kerosene : battery ≈ 23 : 1.

### 6.7 Fuel-cell model (n8)

Cell voltage against current density i (A/cm²), PEM, about 80 °C:

```
V(i) = 1.229 − 0.030·ln((i + 0.002)/2.5e−6) − 0.16·i − 2.0e−5·exp(4.2·i)
```

(reversible voltage − activation loss − ohmic loss − mass-transport loss). Efficiency on a lower-heating-value basis `η = V/1.254`. Electrical power density `p = V·i` (W/cm²). Heat per unit electrical power `(1.254 − V)/V`. Hydrogen use `ṁ_H2 = P_el/(V·2F)·2.016e−3` kg/s. Test vectors (±1%): i = 0.2 → V 0.858; 0.6 → 0.761, η 0.607, heat/elec 0.65; 1.0 → 0.681, p 0.681, η 0.543, heat/elec 0.84; 1.4 → 0.601, 0.841, 0.479, 1.09; 1.8 → 0.498, 0.896 (peak power), 0.397, 1.52. For 1 MW at 0.70 V: hydrogen 14.9 g/s (53.7 kg/h).

System efficiency = stack η × 0.88 (compressor, pumps and conversion take about 12% at altitude). Radiator: frontal area `A = Q/(h_eff·ΔT)` with h_eff = 2.0 kW/m²·K-equivalent per unit frontal area and ΔT = coolant − air; at 80 °C coolant and 30 °C air on a hot runway ΔT = 50 K, so 1 MW of heat needs about 10 m² of radiator face. The page shows this as a slab beside the stack (Scene G), and compares with a gas turbine that rejects its heat through the exhaust at about 500 °C "for free".

### 6.8 Hydrogen combustion fits (n6)

Laminar flame speed S_L at 300 K, 1 atm (about; interpolate):

| φ (equivalence ratio) | 0.4 | 0.5 | 0.6 | 0.8 | 1.0 | 1.4 | 1.8 | 2.5 |
|---|---|---|---|---|---|---|---|---|
| Hydrogen–air (m/s) | 0.25 | 0.50 | 0.85 | 1.5 | 2.1 | 2.8 | 2.9 | 2.3 |
| Kerosene–air (m/s) | — | — | 0.12 | 0.28 | 0.38 | 0.25 | — | — |

Temperature scaling `S_L(T) = S_L(300)·(T/300)^1.6`. Boundary-layer flashback (Lewis and von Elbe critical-gradient idea, illustrative constants): critical wall gradient `g_c = S_L²/(10·α)`, α = 2.2e−5 m²/s (kerosene–air) or 3.5e−5 (lean hydrogen–air); wall gradient of the flow in a premixer tube of diameter d: `g = 8·U/d`. Flashback if g < g_c. Example, d = 8 mm, U = 60 m/s → g = 60,000 1/s. Hydrogen, φ = 1, 300 K: g_c = 12,600 → safe. Hydrogen, φ = 1, 800 K: S_L = 10.1 m/s, g_c = 291,000 → **flashback**. Kerosene, φ = 1, 800 K: S_L = 1.83 m/s, g_c = 15,200 → safe.

Adiabatic flame temperature (inlet 800 K, about): `T_ad ≈ 800 + ΔT_st·φ` for φ ≤ 1 with ΔT_st = 1,650 K (kerosene) or 1,700 K (hydrogen). NOx index for the haze (illustrative thermal-NOx law): `NOx ∝ τ·exp(−38,000/T_ad)`, residence time τ = 1 for the kerosene flame, 0.15 for micromix flamelets; normalise so that the kerosene flame at φ = 1.0 reads 100, and display the result as "relative NOx".

Fuel swap for the same heat: 1 kg/s kerosene = 43 MW → 0.358 kg/s hydrogen. Water out: 1.24 kg/s vs 3.20 kg/s (2.6× more). CO2: 3.16 kg/s vs 0.

### 6.9 Detonation models (n9)

- Brayton ideal efficiency `η_B = 1 − 1/τ`, τ = T2/T1 = r^((γ−1)/γ).
- Humphrey (constant-volume heat addition) `η_H = 1 − γ·(1/τ)·(λ^(1/γ) − 1)/(λ − 1)`, λ = T3/T2 = 1 + γ·ΔT_p/(τ·T1), with ΔT_p the temperature rise the same heat would give at constant pressure (default 1,200 K), T1 = 288 K. Test: τ = 1.5 (r 4.1) → η_B 0.333, η_H 0.494; τ = 2.0 (r 11.3) → 0.500, 0.604; τ = 2.5 (r 24.7) → 0.600, 0.673; τ = 3.0 (r 46.8) → 0.667, 0.721. The gain shrinks as pressure ratio rises.
- Chapman–Jouguet speed, strong-detonation estimate: `D_CJ ≈ sqrt(2·(γ² − 1)·q)`, q = heat release per kg of mixture. Hydrogen–air stoichiometric: q = 3.4 MJ/kg, γ = 1.2 → about 1,730 m/s; detailed chemistry gives about 1,970 m/s and a pressure jump of about 15× (use the detailed numbers in copy, the formula in the maths). Kerosene–air: about 1,800 m/s.
- Wave frequency `f = n·D/(π·d)`: d = 0.15 m, n = 1, D = 1,970 → 4,180 Hz.
- `paintRDE(ctx, s, t)` on a W × H canvas (x = angle 0…2π, y = height, flow upward): (1) fill burned gas: vertical gradient orange `#ff9a3c` at the bottom to dark `#3a1c10` at the top. (2) For each of n waves at angle θ_w = (ωt + 2πk/n) mod 2π: draw the fresh-mixture wedge that refills behind the wave: a triangle from the wave foot back to the previous wave position, with height growing linearly from 0 just behind the wave to h just ahead of the next wave, h = H·0.32·s.inj/n; fill cyan-blue gradient (`#8ff0e0` → `#3f9cff`). (3) Detonation front: a white-hot vertical line from y = 0 to h at θ_w, 3 px, with a soft glow. (4) Oblique shock: a line from the top of the front going up and backward at about 55° from horizontal, white at 40%. (5) Slip line: a fainter line from the top of the front trailing nearly horizontally back along the top of the next wedge. (6) Just behind the front, a bright band (white → `#ff4f00`) fading over 12% of the spacing: the high-pressure burned gas. Wrap seamlessly at 2π.

### 6.10 High-speed models (n10)

- Stagnation temperature `T_t = T·(1 + 0.2·M²)`, T = 216.65 K above 11 km. Ideal ram pressure ratio `(1 + 0.2·M²)^3.5`. Inlet recovery (MIL-E-5008B): 1 for M ≤ 1; `1 − 0.075·(M − 1)^1.35` for 1 < M < 5; `800/(M⁴ + 935)` for M ≥ 5.

| M | T_t (K) | T_t (°C) | Ideal ram ratio | Recovery | Real ram ratio |
|---|---|---|---|---|---|
| 0.8 | 244 | −29 | 1.5 | 1.00 | 1.5 |
| 2 | 390 | 117 | 7.8 | 0.925 | 7.2 |
| 3 | 607 | 334 | 36.7 | 0.809 | 29.7 |
| 4 | 910 | 637 | 152 | 0.669 | 102 |
| 5 | 1,300 | 1,027 | 529 | 0.513 | 271 |
| 6 | 1,777 | 1,504 | 1,579 | 0.359 | 566 |
| 8 | 2,990 | 2,717 | 9,763 | 0.159 | 1,552 |

- Oblique shock angle β for ramp angle δ at Mach M (θ–β–M, weak solution): solve `tan δ = 2·cot β·(M²·sin²β − 1)/(M²·(γ + cos 2β) + 2)` by bisection for β between asin(1/M) and 65°. If no solution (shock detached), draw a curved bow shock ahead of the ramp.
- Mode from Mach: turbojet M < 2.5; transition 2.5 to 3.5 (flap moving, both ducts flowing, "thrust pinch" warning); ramjet 3.5 to 5.5 (subsonic burning, shock train in the isolator); scramjet above 5.5 (supersonic burning). Flap angle: lower duct open fraction = smoothstep(2.3, 3.5, M).
- Illustrative specific impulse curves for hydrocarbon fuel (seconds; for the chart, labelled "typical, illustrative"): turbojet 3,800 at M 0 falling linearly to 1,800 at M 3.5 (ends); ramjet from 900 at M 1.5 to a peak 1,700 at M 3.5 then 1,300 at M 6; scramjet 1,400 at M 5 falling to 900 at M 10; rocket flat 330. Hydrogen roughly 2.6× higher for the air-breathers.
- Precooler (the SABRE idea): incoming air at M 5 is at about 1,000 °C; the precooler was designed to chill it to about −150 °C in under a twentieth of a second so that ordinary turbomachinery can keep working.

### 6.11 Other small models

- **Aviation "diet plan" (n1):** year y from 2025 to 2050, n = y − 2025. Demand grows g per year (default 3.0%); fleet efficiency improves e per year (default 1.5%); SAF share s(y) rises linearly from 0.8% in 2026 to S in 2050 (default 65%) with lifecycle saving L (default 0.70); hydrogen/electric share z(y) rises linearly from 0 in 2035 to Z in 2050 (default 5%). `E(y) = E0·((1 + g)·(1 − e))^n · (1 − s·L) · (1 − z)`, E0 = 950 Mt. Remaining emissions are the "removals needed" wedge. Checks: g 3%, e 1.5%, no fuels → E(2050) = 1.435·E0 = 1,363 Mt. With S = 65%, L = 0.7, Z = 5%: 1,363 × (1 − 0.455) × 0.95 = 706 Mt still to remove. Traffic multiple (1.03)^25 = 2.09.
- **e-fuel electricity (n1):** about 25 kWh of electricity per kg of e-kerosene (12 kWh/kg in the fuel at roughly 45 to 50% conversion). 500 Mt/yr would need about 12,500 TWh/yr, more than 40% of all electricity generated in the world today (about 30,000 TWh/yr).
- **Simple and recuperated cycle (n11):** states with T1 = 288 K, p1 = 1: split pressure ratio r into r1 = r2 = √r when the intercooler is on (else one compression in two equal halves); compressor `T_out = T_in·(1 + (r_i^0.2857 − 1)/η_c)`, η_c = 0.88; intercooler `T2' = T2 − ε_ic·(T2 − T1)`, pressure ×0.97 if ε_ic > 0; recuperator cold-side pressure ×0.97 and turbine back-pressure 1/0.97 if ε_r > 0; combustor pressure ×0.96; turbine `T5 = T4·(1 − η_t·(1 − (p5/p4)^0.25))`, η_t = 0.90; recuperator `T3' = T3 + ε_r·max(0, T5 − T3)`; `w_net = c_pg·(T4 − T5) − c_p·[(T2 − T1) + (T3 − T2')]`; `q = c_pg·(T4 − T3')`; `η = w_net/q`. Entropy for the T–s plot: `s − s1 = c_p·ln(T/T1) − R·ln(p/p1)`. Test (T4 = 1,700 K): r = 30 simple → η 0.448, w 440 kJ/kg; r = 30 + intercooler 0.7 → 0.424, 537; r = 12 simple → 0.372; r = 12 + recuperator 0.8 → 0.503; r = 12 + both → 0.532, 480; r = 30 + recuperator 0.8 → 0.436 (no gain: the exhaust at 841 K is colder than the compressor exit at 843 K). Ideal-cycle formulas for the maths section: simple `η = 1 − r^(−0.2857)`; ideal recuperated `η = 1 − (T1/T4)·r^0.2857`.
- **LH2 tank (n7):** hydrogen mass `m_H2 = E/120` (E in MJ); volume `m_H2/70.85`; cylinder of inner diameter d_t: length `L = V/(π·d_t²/4)` (ends ignored for length, included for area `A = π·d_t·L + π·d_t²/2`). Heat leak `Q = k·A·(288 − 20)/t`; boil-off `ṁ = Q/446,000`. Tank mass from gravimetric efficiency η_g: `m_tank = m_H2·(1/η_g − 1)`. Example: replace 15 t of kerosene (645 GJ): 5,375 kg of hydrogen, 75.9 m³ (kerosene: 18.75 m³; ratio 4.05), d_t = 3.6 m → L = 7.45 m, A = 105 m². Foam k = 0.02 W/m·K, t = 0.15 m → Q = 3.75 kW, 30 kg/h, 13.5% per day. Vacuum multilayer insulation k_eff = 0.0002, t = 0.05 → 113 W, 0.9 kg/h, 0.4% per day. η_g = 0.35 → tank 9,980 kg (fuel + tank 15,355 kg: as heavy as the kerosene it replaced); η_g = 0.60 → 3,580 kg.
- **Heat sink in the fuel (n7):** warming hydrogen from 20 K liquid to 300 K gas absorbs about 446 + 3,550 ≈ 4,000 kJ/kg (3.3% of its heating value). At 0.3 kg/s that is 1.2 MW of free cooling.
- **Distributed propulsion (n12):** (i) disc loading: N propulsors of diameter d_N = min(3.9, 0.92·b_w/N) (b_w = 24 m of usable span) give total area N·(π/4)·d_N²; Froude efficiency from §6.2 with T_total = 2 × 9.3 kN at cruise (q = 0.5·0.55·140² = 5,390 Pa at 7,000 m). (ii) Blown wing: with the props blowing a fraction of the wing at jet speed V_j during approach, effective lift coefficient `C_L,eff = C_L,max·(1 + f_b·((V_j/V)² − 1))`, f_b = blown span fraction (0.8 when N ≥ 8, scaling N/10 below), V_j/V = 1.6 at approach → C_L,eff up to 2.25× → the wing can be 1/2.25 the area for the same landing speed; cruise wing profile drag falls with area (wing is 35% of cruise drag; the page shows "cruise drag −x%" = 0.35·(1 − S/S0)·0.6). (iii) Boundary-layer ingestion: `P/ṁ = ½·(V_j² − V_in²)`, `F/ṁ = V_j − V_in`. Free stream V_in = V0 = 231 m/s with F/ṁ = 60 → 15,660 W per kg/s. Ingesting a wake at 0.85·V0 = 196.6 → 13,596: 13% less power for the same thrust.

### 6.12 Self-test list

`__m12.selfTest()` runs every "Test" and "Test vectors" line in §6 and reports any value outside its tolerance. The notebooks assert the same numbers.

---
## 7. The 13 concepts: full teaching copy

How to read this section. For each concept: a header line (level, scene, builds-on chips), then the seven parts in order. Text in quotes or block quotes is final copy. "Stage:" lines say what the 3D shows. "Interactive:" lines say exactly what is dragged and what changes. Quiz options are marked ✔ (correct) or ✘ with the explanation shown when that option is chosen. Level tags in brackets, e.g. [Beg], [Int], [Adv], [Grad], [PhD], drive the level filter. Every concept has one "Wait, really?" card; the beat it appears on is stated.

Voice reminders for anyone editing the copy: short sentences; "you" and "we"; define each term the first time; say what an equation means before and after it; one idea per screen.

---

### n1 · Climate targets & roadmaps

Level: Intermediate · Scene B, pose `B.cruise` · Builds on: b1 · One-line meaning: "The numbers aviation has promised to hit, and the plans for hitting them." · Analogy: "A diet plan for aviation's carbon footprint."

**1. Hook [Beg]**

> H1: **Every plan starts with a scale.**
> Analogy: A diet only works if you know three numbers: what you weigh now, what you want to weigh, and by when.
> Body: Aviation's "weight" is about 950 million tonnes of CO2 a year, about 2.5% of what humanity emits. Its promise is net zero by 2050. And its appetite is growing: the world is on course to fly about twice as much by then.

Stage: the glass aircraft in cruise, a long grey ribbon behind each engine. A mono counter under the aircraft ticks up: "CO2 from this flight: 0.0 t …" at 3.16 × fuel flow (about 2 kg of CO2 per second for a narrowbody in cruise).

**2. Intuition [Beg]**

> H1: **Four dials, one target.**
> Body: There are only four ways to shrink the number. Fly less than planned. Burn less per flight. Burn fuel whose carbon came out of the air recently, not out of the ground. Or don't burn carbon at all. Whatever is left, someone has to pull back out of the sky.

Interactive, "the diet plan" (canvas wedge chart in the instruments, 2025 to 2050 on x, Mt CO2 per year on y). Four sliders: "Growth in flying" (0 to 5% a year, default 3), "Efficiency gain" (0 to 3% a year, default 1.5), "Clean-fuel share in 2050" (0 to 100%, default 65; this is sustainable aviation fuel, SAF: jet fuel made from waste, plants or captured CO2), "Hydrogen and electric share in 2050" (0 to 30%, default 5). The chart stacks, from the top: the no-action line; an efficiency wedge (blue); a SAF wedge (green); a hydrogen/electric wedge (cyan-violet hatch); and the remaining emissions (grey) labelled "Still to remove: N Mt". Model: §6.11. Live readouts: "2050 traffic ×2.09", "2050 emissions vs today +43% / −26%…", "SAF needed in 2050: N Mt (today: 2.4 Mt)". On the stage, the grey ribbon's width follows the remaining emissions and the wing tank's fuel turns from straw to green with the SAF share.

Predict-then-reveal before the sliders unlock: "Engines improve about 1.5% a year. Flying grows about 3% a year. With no new fuels, where are emissions in 2050?" Options: "Down by a third" / "About the same" / "Up by about 40%" ✔ / "Double". Reveal animates the top two lines of the chart. "Growth compounds, and it compounds faster than efficiency: 1.03 × 0.985 = 1.0146 a year, and 1.0146 multiplied by itself 25 times is 1.43."

**3. In the engine [Int]**

> H1: **What actually comes out of the back.**
> Body: For every kilogram of kerosene: 3.16 kg of CO2 and 1.24 kg of water. Those two are fixed by chemistry; no clever engine can change them. A few grams of nitrogen oxides (NOx), made when air gets very hot in the combustor. And a pinch of soot, tiny carbon specks.

Stage: camera moves to the engine exhaust (pose `B.plume`). Labels on the plume: "CO2: stays for centuries", "Water + soot → contrail: lasts minutes to hours", "NOx: changes ozone and methane". A switch "Humid, very cold air" turns the white contrail ribbon on; a second control "Fly 600 m lower" turns it off again and adds "+2% fuel on this flight".

"WAIT, REALLY?" card (appears here):

> *The white lines may warm the planet about as much as all the CO2.*
> The best estimate so far (Lee and colleagues, 2021) puts the warming effect of contrail clouds at about 57 units against about 34 for all the CO2 aviation has ever emitted, with large error bars. Only a few percent of flights make most of it. In airline trials in 2023 and 2025, re-routing those flights slightly cut visible contrails by more than half for little or no extra fuel.
> [Show me] toggles the humid-air switch and the altitude change.

Then a compact "Who sets the rules" list (four rows, each expandable):

| Rule | In plain words | Key numbers |
|---|---|---|
| ICAO long-term goal (LTAG), 2022 | The world's governments agreed: international aviation aims for net-zero carbon by 2050 | Aspirational; no country-by-country quotas |
| CORSIA (ICAO) | Airlines buy offsets or cleaner fuel for international emissions above a baseline | Baseline = 85% of 2019 emissions; first phase 2024–2026 (voluntary for states), second phase 2027–2035 |
| ReFuelEU Aviation (EU law) | Fuel suppliers at EU airports must blend in a rising share of SAF | 2% in 2025, 6% in 2030, 20% in 2035, 34% in 2040, 42% in 2045, 70% in 2050; inside that, synthetic e-fuel 1.2% in 2030 rising to 35% in 2050 |
| UK SAF mandate | Same idea | 2% in 2025, 10% in 2030, 22% in 2040, with a cap on fuel from used cooking oil and fats |

**4. The maths [Int]**

Step 1, CO2 from fuel. In words: carbon atoms in the fuel leave as CO2, and each one picks up two oxygen atoms from the air.

`kerosene ≈ C12H23 (167 g/mol) → 12 CO2 (12 × 44 = 528 g)` so `528/167 = 3.16 kg of CO2 per kg of fuel`.

So: the exhaust is heavier than the fuel, because most of it came from the air.

Step 2, your seat. `fuel per seat = 2.4 kg per 100 km × distance`. Worked example, London to New York, 5,570 km: `2.4 × 55.7 = 134 kg of fuel`, `× 3.16 = 423 kg of CO2`. About 400 kg, one way.

Step 3, compounding. `E(y) = E0 · ((1 + g)(1 − e))^n`. With g = 3%, e = 1.5%, n = 25 years: `(1.03 × 0.985)^25 = 1.435`. So: efficiency alone leaves emissions 43% higher, not lower.

Step 4, clean fuel. SAF still makes CO2 when it burns. The saving is over its whole life: the carbon was taken from the air (by a plant, or by a machine) shortly before. `net factor = 1 − s·L`, with s the SAF share and L the life-cycle saving (about 0.7; up to about 0.8 to 0.9 for the best pathways). 65% SAF at L = 0.7 cuts emissions by 45%, not 65%.

Worked example to the end: `950 Mt × 1.435 × (1 − 0.65 × 0.7) × (1 − 0.05) = 706 Mt` still to deal with in 2050. That gap is why this module exists.

**5. Try it [Int]**

On the diet-plan chart, a goal appears: "Get 'Still to remove' under 100 Mt without cutting growth below 2%." Instant feedback text under the chart as sliders move ("You are asking for 480 Mt of SAF. The world made 2.4 Mt in 2026."). Success when the condition holds; the card then shows the learner's recipe in one sentence and the IATA-style recipe for comparison (SAF about 65% of the cut, new technology about 13%, operations about 3%, offsets and removals about 19%). Harder variant [Adv]: a fifth slider, "e-fuel share of SAF", shows the electricity bill (25 kWh per kg): "Your plan needs 9,400 TWh a year, about a third of today's world electricity."

**6. Go deeper [Grad / PhD]**

- Fuel pathways, one line each: HEFA (hydroprocessed fats and oils: today's main route, limited by how much waste oil exists), alcohol-to-jet (ethanol or isobutanol upgraded to kerosene), gasification + Fischer–Tropsch (wastes or residues to syngas to fuel), and power-to-liquid or e-SAF (green hydrogen + captured CO2; nearly unlimited feedstock, very large electricity demand). Most are approved for blends up to 50%; engines have flown on 100% in tests.
- Status, late 2026: production about 1 Mt in 2024, 1.9 Mt in 2025, about 2.4 Mt in 2026 (0.8% of jet fuel), forecast about 3.2 Mt in 2027 (about 1%). The 2050 roadmaps need about 500 Mt. SAF costs about two to five times fossil jet fuel.
- Open problems: how to weigh a short, strong effect (contrails, hours) against a weak, long one (CO2, centuries): the answer changes with the metric (GWP100, GTP, GWP*). How well can contrail regions be forecast a few hours ahead? Lean-burn engines and SAF both cut soot: do fewer, larger ice crystals mean less warming? What do hydrogen engines' soot-free, water-rich plumes do?
- Read: Lee et al., "The contribution of global aviation to anthropogenic climate forcing for 2000 to 2018", Atmospheric Environment (2021). ICAO, "Report on the feasibility of a long-term aspirational goal (LTAG)" (2022). Grewe et al., "Evaluating the climate impact of aviation emission scenarios towards the Paris Agreement including COVID-19 effects", Nature Communications (2021). Dray et al., "Cost and emissions pathways towards net-zero climate impacts in aviation", Nature Climate Change (2022).

**7. Check yourself**

Q1 [Beg]. Burning 1 kg of jet fuel makes about how much CO2?
- A. 0.3 kg ✘ "That would mean most of the carbon vanished. Every carbon atom leaves as CO2."
- B. 1 kg ✘ "Natural guess, but the CO2 also contains oxygen taken from the air, so it outweighs the fuel."
- C. 3.2 kg ✔ "Each carbon atom (12 units) leaves with two oxygen atoms (32 units). The exhaust weighs more than the fuel."
- D. 10 kg ✘ "Too much: fuel is about 86% carbon, and CO2 is 44/12 times heavier than its carbon. 0.86 × 3.67 ≈ 3.2."

Q2 [Beg]. Engines get 1.5% more efficient each year and flying grows 3% each year. After 25 years, total emissions are…
- A. lower ✘ "Efficiency loses the race: 1.03 × 0.985 is still more than 1."
- B. unchanged ✘ "They would only cancel if the two rates were nearly equal."
- C. about 40% higher ✔ "1.0146 compounded 25 times is 1.43."
- D. three times higher ✘ "That is roughly what would happen with 4.5% growth and no efficiency gain at all."

Q3 [Int]. A flight uses 50% SAF with a 70% life-cycle saving. Its net CO2 falls by…
- A. 70% ✘ "Only if all the fuel were SAF."
- B. 50% ✘ "Only if SAF had zero life-cycle emissions."
- C. 35% ✔ "0.5 × 0.7 = 0.35. Share times saving."
- D. 0%, SAF still emits CO2 at the tailpipe ✘ "It does emit CO2, but that carbon was taken out of the air recently, so the net addition is smaller."

Q4 [Adv]. Why can a small change of altitude matter so much for climate?
- A. Engines are far more efficient 600 m lower ✘ "They are slightly less efficient there. The benefit is not about fuel."
- B. Long-lived contrails form only in thin layers of cold, humid air; leaving the layer stops them ✔ "A few percent of flights make most of the contrail warming, so targeted small diversions go a long way."
- C. CO2 dissolves faster at lower altitude ✘ "CO2 mixes through the whole atmosphere wherever it is emitted."
- D. It doesn't; contrails are harmless water ✘ "They are water ice, and at night especially they trap heat like thin cirrus cloud."

Q5 [Grad]. CORSIA's baseline is…
- A. zero emissions from 2027 ✘ "That is the 2050 aspiration, not CORSIA."
- B. 85% of 2019 international emissions; growth above it must be offset ✔ "Set in 2022 and applied from 2024 to 2035."
- C. each airline's own 2010 emissions ✘ "The baseline is sector-wide and tied to 2019."
- D. a fuel-efficiency standard for new aircraft ✘ "That is ICAO's separate CO2 standard for aeroplane types."

Nudge: "You know the size of the gap. Next: the first lever. Burn less, starting with the fan."

---

### n2 · Geared & ultra-high-bypass fans

Level: Advanced · Scene A, pose `A.hero` · Builds on: a11, c6 · One-line meaning: "Bigger, slower fans, and the gearbox that makes them possible." · Analogy: "An even bigger, slower oar for rowing."

**1. Hook [Beg]**

> H1: **Why do new engines look so fat?**
> Analogy: Low gear on a bicycle: your legs spin fast and easy while the wheel turns slowly and strongly. Each is happy at its own speed.
> Body: Park a 1970s jet next to a new one and the first thing you notice is the engines: the old ones are thin pipes, the new ones are barrels almost touching the ground. The fan at the front keeps growing. It is the single biggest reason a new airliner burns a fifth less fuel than the one it replaces.

Stage: Scene A at bpr 5 morphs to 12.5 on its own once (1.5 s), then waits.

**2. Intuition [Beg]**

> H1: **Same push, less splash.**
> Body: Thrust is a trade with the air: you throw air backwards, it pushes you forwards. You can throw a little air very fast, or a lot of air gently. Both give the same push. But the energy you leave behind in the moving air goes with the square of the extra speed. Gentle wins.

Interactive: the big slider "Bypass ratio" (5 to 20 in this beat; bypass ratio = how many kilograms of air go around the core for each kilogram that goes through it). What changes on the stage: fan diameter, blade count, nacelle shape, streak speed and width, the wake-waste glow. Readouts: "Jet speed 336 m/s", "Propulsive efficiency 81.5%" (propulsive efficiency = the share of the jet's energy that actually pushes the aircraft), "Fan diameter about 1.89 m", "Fan speed about 4,100 rpm". Physics: §6.2. A two-bar mini chart under the readouts splits the jet's energy into "pushes the aircraft" and "left in the wake"; the second bar shrinks as the slider moves right.

Then the second idea, with the stage's "gearbox" hotspot pulsing:

> H1: **Two parts that want different speeds.**
> Body: A big fan must turn slowly, or its blade tips go supersonic and waste energy as noise. The turbine that drives it wants to spin fast, because a fast turbine can be small and light. On one shaft, both lose. Put a gearbox between them and each runs at its best speed.

Interactive: tap the gearbox (or the "Open the gearbox" button). The fan slides forward, camera to `A.gear`. A segmented switch "Star / Planetary" and two steppers for sun and ring teeth. Readouts: "Turbine 10,000 rpm", "Fan 3,270 rpm", "Ratio 3.06 : 1", "Heat to remove 110 kW". The gears turn at true relative speeds (slowed). Kinematics: §6.3.

**3. In the engine [Int]**

> H1: **Three engines you can fly on or will.**

Stage: three tick marks on the slider snap to real engines, each with a label card:

- "Pratt & Whitney GTF (in service since 2016): gear ratio about 3 : 1, bypass ratio about 12, fan about 2.06 m, only three low-pressure turbine stages where a direct-drive rival needs seven. About 2,100 aircraft fly with it."
- "Rolls-Royce UltraFan demonstrator (first run 2023): 3.56 m (140 inch) fan, the largest ever built; its gearbox has carried 64 MW (87,000 hp) on test, an aerospace record."
- "CFM RISE (in test): takes the next step and removes the casing. That is the next lesson."

As the slider passes 12, the model's low-pressure turbine visibly loses four stages (they scale out), with a label "The gearbox pays for itself here: fewer, faster turbine stages."

**4. The maths [Adv]**

Step 1, thrust. In words: thrust is how much air you move each second times how much you speed it up. `F = ṁ·(V_j − V0)`. (ṁ, "m-dot": mass flow in kg/s. V_j: jet speed. V0: flight speed.)

Step 2, what it costs. The power you put into the air is the gain in its kinetic energy: `P_jet = ½·ṁ·(V_j² − V0²)`. The useful power is thrust times flight speed: `P_useful = F·V0`.

Step 3, divide. `η_p = P_useful/P_jet = 2/(1 + V_j/V0)`. So: the closer the jet speed is to the flight speed, the closer you get to 100%. But at V_j = V0 the thrust is zero. To keep the thrust while V_j falls, ṁ must rise: a bigger fan.

Step 4, where V_j comes from: the fan pressure ratio (FPR), how hard the fan squeezes. Equations in §6.2, shown here in three lines with words.

Worked example (cruise at Mach 0.78, V0 = 231 m/s):

1. FPR 1.50 → V_j = 336 m/s → η_p = 2/(1 + 336/231) = 0.815.
2. FPR 1.36 → V_j = 312 m/s → η_p = 0.852.
3. Same thrust, 20.8 kN: ṁ = F/(V_j − V0) = 198 kg/s at FPR 1.50, 258 kg/s at 1.36. 30% more air.
4. Fan area scales with ṁ, diameter with its square root: 1.89 m → 2.16 m.
5. Gain: 0.852/0.815 = 4.5% less fuel from the fan alone.

Step 5, the gearbox. Star arrangement: `ratio = Z_ring/Z_sun = 98/32 = 3.06`. Tip speed check: `U_tip = π·D·N/60 = π × 2.06 × 3,270/60 = 353 m/s`. Heat: 99.5% efficient sounds perfect, but `0.005 × 22 MW = 110 kW`: fifty kettles boiling inside the gearbox, all day. That oil-cooling load is a real design problem.

**5. Try it [Int, harder variant Adv]**

"Find the best fan." Sheet tool with one slider (fan pressure ratio 1.20 to 1.70; for each value the tool picks the best bypass ratio from §6.4) and a chart of mission fuel against fan diameter with two curves: "engine alone" (dashed) and "engine on the aircraft" (solid). First, predict: "If a bigger fan is more efficient, the best fan is…" → "as big as will fit" / "somewhere in the middle" ✔ / "the smallest". Then drag to the minimum of the solid curve. Feedback: distance from optimum in kg of fuel ("You are 38 kg from the best. Warmer."). Success within 10 kg of 7,396 kg (bypass ratio about 13, diameter about 1.95 m). Two toggles then unlock: "Ignore nacelle drag" and "Ignore weight"; switching both off slides the optimum out to bypass ratio 28. Harder: free both variables on a small contour map (this is a preview of n13).

"WAIT, REALLY?" card (appears when the learner first drags past the optimum):

> *A better engine can make a worse aircraft.*
> Past bypass ratio 13 or so, this engine keeps getting more efficient, and the aircraft keeps burning more fuel. The bigger casing drags and weighs more than the engine saves. In our model, going from a 1.95 m fan to a 2.9 m fan cuts the engine's own fuel use by 4% and raises the mission fuel by 7%.
> [Show me] sets bpr 28.5 with the installed toggle on, pose `A.side`.

**6. Go deeper [Grad / PhD]**

- Why low FPR needs variable geometry: at take-off the bypass nozzle of a low-FPR fan is unchoked and the fan's operating line drifts toward stall; fixes are a variable-area nozzle or variable-pitch blades (UltraFan dropped the thrust reverser's weight problem by planning variable pitch; CFM's open fan has it by nature).
- Short inlets and thin nacelles: less drag, but the fan now feels crosswind distortion directly, and there is less wall for acoustic liners.
- Reliability lesson: the GTF gearbox has been trouble-free at fleet scale. The fleet's long groundings (an average of about 350 aircraft parked from 2024 to 2026, peaking above 600) came from contaminated powder metal in high-pressure discs, a materials problem, not from the new architecture. The upgraded GTF Advantage was certified in 2025 and enters service in 2026.
- Open problems: gearbox heat rejection at 60+ MW, fan–gearbox–shaft dynamics, fan flutter at low pressure ratio, integration under a low wing (ground clearance), the weight exponent of very large composite fans.
- Read: Kurzke, "Fundamental differences between conventional and geared turbofans", ASME GT2009-59745 (2009). Guynn et al., "Refined exploration of turbofan design options for an advanced single-aisle transport", NASA/TM-2011-216883 (2011). Epstein, "Aeropropulsion for commercial aviation in the twenty-first century and research directions needed", AIAA Journal (2014). Cumpsty and Heyes, Jet Propulsion, 3rd ed. (2015), chapters 7 and 8.

**7. Check yourself**

Q1 [Beg]. Two engines give the same thrust. Engine A moves a lot of air slowly; engine B moves a little air fast. Which wastes less energy?
- A. Engine A ✔ "Wasted energy goes with the square of the extra speed, so gentle and wide wins."
- B. Engine B ✘ "A fast thin jet leaves a lot of kinetic energy behind in the air."
- C. The same; thrust is thrust ✘ "Same thrust, yes; same cost, no. Momentum goes with speed, energy with speed squared."
- D. It depends only on the fuel ✘ "Fuel type sets how much heat you get, not how well thrust is made from the jet."

Q2 [Int]. What does the gearbox in a geared turbofan do?
- A. Lets the fan turn slower than the turbine that drives it ✔ "Each runs at its best speed: slow big fan, fast small turbine."
- B. Makes the fan spin faster than the turbine ✘ "The other way round: it is a reduction gear, about 3 to 1."
- C. Changes gear during flight like a car ✘ "The ratio is fixed. It is one set of gears, always engaged."
- D. Drives the fuel pump ✘ "That is the accessory gearbox, a different and much smaller unit."

Q3 [Int]. Flight speed 231 m/s, jet speed 312 m/s. Propulsive efficiency is…
- A. 74% ✘ "That is V0/V_j. The formula is 2/(1 + V_j/V0)."
- B. 85% ✔ "2/(1 + 312/231) = 2/2.35 = 0.85."
- C. 96% ✘ "You would need a jet only about 8% faster than flight speed: open-fan territory."
- D. 135% ✘ "Efficiency above 100% is a sign the ratio is upside down."

Q4 [Adv]. Why does the mission-fuel curve turn back up for very large ducted fans?
- A. Propulsive efficiency starts falling ✘ "It keeps rising. The engine alone keeps improving."
- B. Nacelle drag and weight grow faster than the efficiency gain ✔ "Both scale with diameter squared or worse, while the efficiency gain flattens."
- C. The gearbox overheats ✘ "Gearbox heat is a design challenge, but it is not what bends this curve."
- D. The fan tips go subsonic ✘ "Slower tips are a benefit, not a penalty."

Q5 [Adv]. A star gearbox has a 32-tooth sun and a 98-tooth ring, carrier fixed. The fan (on the ring) turns…
- A. 3.06 times slower, opposite direction ✔ "Ratio = 98/32; with the carrier fixed the ring reverses."
- B. 3.06 times slower, same direction ✘ "Same direction is the planetary arrangement (ring fixed, carrier output), and its ratio would be 1 + 98/32 = 4.06."
- C. 4.06 times slower ✘ "That is the planetary arrangement with these teeth."
- D. 3.06 times faster ✘ "The small sun drives the big ring, so the output is slower."

Nudge: "The casing is now the problem. So take it off."

---

### n3 · Open rotor & open fan

Level: Graduate · Scene A, pose `A.open` · Builds on: n2, i10 · One-line meaning: "A fan with no casing, so it can be bigger than any casing could be." · Analogy: "Taking the casing off a fan so it can be bigger still."

**1. Hook [Beg]**

> H1: **What if the engine had no walls?**
> Analogy: A desk fan in a cage moves a little air. A ceiling fan with no cage moves the whole room, slowly, on less power.
> Body: The last lesson ended with a wall: make the fan bigger and its casing eats the gain. So engineers are testing the obvious, slightly mad answer. Remove the casing.

Stage: bpr 20. The nacelle turns to glass, lifts away, fades. The fan grows to 4 m. The scale figure appears beside it. Readout: "Bypass ratio about 60 : 1 (today's best: about 12 : 1)".

**2. Intuition [Beg → Int]**

> H1: **Bigger disc, gentler push, same thrust.**
> Body: With no casing to carry, the fan can sweep four times the area. It only needs to nudge the air: speed it up by about 9% instead of 45%. Almost nothing is left behind in the wake.

Interactive A: slider "Fan diameter" 2.0 to 4.5 m. Stage: blades scale, slipstream streaks widen and slow. Readouts: "Air sped up by 9%", "Ideal efficiency 95.9%", "Thrust loading 0.18". Physics: Froude, §6.2.

> H1: **So why isn't everything a propeller?**
> Body: Because of the tips. A blade tip moves forward with the aircraft and round with the fan at the same time. Add those two speeds together and the tip of a big fan at jet cruise speed is supersonic. Supersonic tips make shock waves: lost energy, and a sound like a circular saw.

Interactive B: slider "Fan speed" 700 to 1,400 rpm, with a "Trace one tip" toggle that draws the helix a tip paints through the air (a spiral line behind the rotor; its steepness shows the two speeds adding). Readouts: "Tip speed round 209 m/s", "Tip Mach number through the air 1.05", and a "Relative loudness (illustrative)" meter. A second toggle, "Sweep the blades", swaps straight blades for the scimitar set and drops the meter by one step: "Sweeping the blade back fools the air, just as a swept wing does."

**3. In the engine [Int]**

> H1: **The trick is the row that doesn't move.**
> Body: A spinning fan leaves the air spinning too, and spin is not thrust. Older "open rotor" designs of the 1980s used a second fan turning the other way to straighten the flow. It worked, and it was loud. Today's open fan uses one spinning row and one row of fixed vanes behind it. The vanes take the twist out of the air and turn it into extra push, with half the moving parts.

Stage: labels "Fan: about 12 blades, pitch changes in flight", "Vanes: fixed in place, also adjustable in pitch", "Core: small, hot, geared". A toggle "Show swirl" colours the slipstream streaks by swirl angle: corkscrew between the rows, straight after the vanes. A "Pitch" slider turns the blades: fine for take-off, coarse for cruise, flat/reverse for braking after landing ("no thrust reverser needed").

Status card: "CFM's RISE programme: about 500 test campaigns since 2021; aims for more than 20% lower fuel burn than today's engines; open fan to fly on an Airbus A380 test aircraft by the end of the decade. Not yet a product."

**4. The maths [Grad]**

Step 1, the disc. Treat the fan as a thin disc that adds pressure. Thrust loading compares the thrust with what the oncoming air could give that disc area: `C_T = F/(½·ρ·V0²·A)`.

Step 2, the ideal (Froude) efficiency: `η_i = 2/(1 + √(1 + C_T))`. So: small loading, high efficiency. The only way to lower the loading at a fixed thrust is more area.

Worked example (F = 20.8 kN, cruise q = 10,150 Pa):

1. D = 2.0 m: A = 2.86 m², C_T = 0.717, η_i = 0.866.
2. D = 4.0 m: A = 11.4 m², C_T = 0.179, η_i = 0.959.
3. Gain 0.959/0.866: about 10% less fuel from the disc alone.

Step 3, the tip. `M_tip = √(M0² + (U_tip/a)²)`, U_tip = π·D·N/60. D = 4.0 m at 1,000 rpm: U_tip = 209 m/s, U_tip/a = 0.706, M_tip = √(0.78² + 0.706²) = 1.05. So even a slow open fan has supersonic tips at Mach 0.78; hence thin, swept blades, and hence most of the acoustics work.

Step 4, swirl. A single rotor loses the swirl energy, roughly (swirl speed / axial speed)² of the added energy; the vanes recover most of it. This is why the fixed row matters.

**5. Try it [Int, harder Grad]**

"Design an open fan that fits and passes." Stage + three sliders (diameter, rpm, blade count 8 to 16). Three lights must turn on: "Efficient: ideal efficiency ≥ 95%" (needs D ≥ about 3.6 m), "Quiet enough: tip Mach ≤ 1.08" (limits rpm), "Enough blade: tip speed ≥ 190 m/s" (the blades must do the work; below this they would need impossible lift). A fourth, informational: "Fits under a low wing? No: a 4 m fan with 0.5 m of ground clearance puts the engine centre 2.5 m above the ground. Mount it on a high wing or at the tail." Feedback text names which constraint is binding. Harder: add cruise Mach as a slider (0.70 to 0.82) and see the feasible window close as speed rises: this is why turboprops are slower.

"WAIT, REALLY?" card (appears in Intuition B):

> *The most efficient engine is the one that struggles most to be quiet.*
> A turbofan's casing is also a silencer: its inner wall is lined with sound-absorbing honeycomb. Take the casing off and there is nowhere to put a liner. Every decibel has to be designed out at the source: blade count, sweep, spacing between the rows, tip speed. CFM reports its wind-tunnel acoustics are ahead of target; flight tests later this decade will be the proof.

**6. Go deeper [Grad / PhD]**

- History: NASA's Advanced Turboprop Project and the GE36 Unducted Fan flew in 1986 to 1988 and showed 25 to 30% fuel savings over engines of the day; cheap fuel and noise killed them. Europe's contra-rotating open rotor demonstrator ran on the ground in 2017. The single-rotor-plus-vanes layout is the current bet.
- Certification questions with no precedent at this scale: blade release without a containment ring (shielding the fuselage instead), bird strike on variable-pitch composite blades, cabin noise and vibration, community noise rules.
- Aerodynamic integration: the slipstream washes the wing and pylon; installation changes both the fan's inflow and the wing's lift distribution, so engine and airframe must be designed together (see n13).
- Open problems: tone noise prediction for rotor–vane interaction with installation effects, whirl flutter, pitch-change mechanism reliability, high-speed (Mach 0.8) efficiency.
- Read: Hager and Vrabel, Advanced Turboprop Project, NASA SP-495 (1988). Van Zante, "Progress in open rotor research: a U.S. perspective", ASME GT2015-42203 (2015). Guynn et al., "Initial assessment of open rotor propulsion applied to an advanced single-aisle aircraft", AIAA 2011-7058 (2011). Hanson, "Helicoidal surface theory for harmonic noise of propellers in the far field", AIAA Journal (1980).

**7. Check yourself**

Q1 [Beg]. Why remove the casing from a fan?
- A. So the fan can be much bigger without a huge, heavy, draggy casing ✔ "The casing's drag and weight were what stopped the fan growing."
- B. To let more air cool the engine ✘ "Cooling is not the reason; the gain is in how gently the fan moves the air."
- C. To make the engine quieter ✘ "The opposite problem: the casing held the sound-absorbing liners."
- D. To make the aircraft fly faster ✘ "Open fans are designed to match today's cruise speed, not beat it."

Q2 [Int]. What do the fixed vanes behind an open fan do?
- A. Hold the engine on the wing ✘ "That is the pylon."
- B. Straighten the spinning air and turn the twist into thrust ✔ "Swirl is wasted energy; the vanes recover it without a second spinning row."
- C. Protect the fan from birds ✘ "They sit behind the fan, and they are aerodynamic, not armour."
- D. Slow the fan down ✘ "They do not touch the fan. They act on the air."

Q3 [Int]. A 4 m fan turns at 1,000 rpm on an aircraft at Mach 0.78. Why are its tips supersonic when neither speed alone is?
- A. The air is thinner at altitude ✘ "Thin air does not by itself raise the Mach number."
- B. The tip's speed round the circle and the aircraft's forward speed combine ✔ "Two speeds at right angles: √(0.78² + 0.71²) = 1.05."
- C. The gearbox speeds the tips up ✘ "The gearbox slows the fan."
- D. They are not; Mach 0.78 is subsonic ✘ "The aircraft is subsonic, but the blade also moves round, and the tip sees both."

Q4 [Grad]. Thrust loading C_T falls from 0.72 to 0.18. Ideal efficiency rises from about…
- A. 50% to 75% ✘ "Froude efficiency is already high at these loadings."
- B. 87% to 96% ✔ "2/(1 + √1.72) = 0.87 and 2/(1 + √1.18) = 0.96."
- C. 96% to 99.9% ✘ "0.18 is not small enough for that."
- D. It falls ✘ "Lower loading always raises ideal efficiency."

Q5 [Grad]. The 1980s open rotors proved the fuel saving. What mainly stopped them?
- A. They could not reach cruise speed ✘ "They flew at airliner speeds on test aircraft."
- B. Noise, complexity and cheap fuel ✔ "Two contra-rotating rows were loud and mechanically complex, and the oil price fell."
- C. The blades melted ✘ "The fan blades run cold."
- D. They produced no thrust at take-off ✘ "Variable pitch gives excellent take-off thrust."

Nudge: "The fan is nearly perfect now. So where else is energy leaking? Look inside the core."

---

### n11 · Intercooled & recuperated cycles

Level: Graduate · Scene A, pose `A.core` · Builds on: c6, h2 · One-line meaning: "Heat exchangers inside the engine that recycle heat or save compression work." · Analogy: "Cooling the air between squeezes so the next squeeze takes less effort."

**1. Hook [Beg]**

> H1: **An engine's exhaust is a bonfire you paid for.**
> Analogy: A car heater is free warmth: it borrows heat the engine was throwing away. Could a jet engine borrow its own exhaust heat?
> Body: Gas leaves the back of a jet engine at about 500 °C. That is fuel you bought, leaving as hot air. Two old ideas from power stations try to stop the waste: cool the air halfway through squeezing it, and warm it with exhaust heat before burning.

Stage: `A.core`, heat view on. Exhaust streaks glow orange far behind the engine. Readout: "Heat thrown away in the exhaust: 55% of the fuel".

**2. Intuition [Beg → Int]**

> H1: **Squeeze, rest, squeeze.**
> Body: Pump a bicycle tyre fast and the pump gets hot, and hot air fights back harder. Let it cool halfway and the second half of the squeeze is easier. That is an intercooler: a radiator between two compressors.

Interactive A: slider "Intercooler" 0 to 100% (its effectiveness, ε: how close it gets the air back to the cold-side temperature). Stage: the intercooler ring fades in; beads leave the first compressor warm, pass through the ring in the cold bypass air, come back cooler. Readouts: "Work to compress −18%", "Compressor exit 598 K (was 843 K)" (values at pressure ratio 30, intercooler 70%). The T–s chart (see below) shows the notch.

> H1: **Don't burn fuel to make heat you already have.**
> Body: Now the second trick. The compressed air must be heated to about 1,400 °C. The exhaust is at 500 to 700 °C and going to waste. Route the compressed air through the exhaust first and it arrives at the burner pre-warmed. That is a recuperator.

Interactive B: slider "Recuperator" 0 to 90% and slider "Pressure ratio" 6 to 50. Stage: recuperator bank fades into the exhaust; pipes carry beads aft and back; exhaust streaks downstream of the bank turn cooler. Readouts: "Fuel heat needed −28%", "Thermal efficiency 50.3%", "Exhaust 748 K". Physics: §6.11.

Instrument chart (canvas, always visible in this concept): temperature–entropy diagram (T–s: a map of the cycle; height is temperature, and the enclosed area is the work you get). The simple cycle is drawn in ink; the modified cycle in orange; the heat recovered is shaded as two matching bands (heat leaving the exhaust, same heat entering before the burner).

**3. In the engine [Int]**

> H1: **Beautiful on paper. Awkward in metal.**
> Body: Heat exchangers are big, heavy and they resist the flow. On a ship or in a power station nobody minds. On a wing every kilogram and every pascal counts. That is why no airliner flies with one yet, and why they keep coming back in studies as fuel gets more precious.

Stage: labels "Intercooler: in the cold bypass stream", "Recuperator: in the hot exhaust", "Return pipes: compressor air goes the long way round", and a mass tag "+ about 15 to 20% engine weight (study values)". Hotspot: "Where has this flown? Nowhere yet in airliners. At sea: the Rolls-Royce WR-21 in Royal Navy destroyers, intercooled and recuperated."

**4. The maths [Grad]**

Step 1, the simple cycle. Ideal efficiency depends only on pressure ratio r: `η = 1 − 1/r^((γ−1)/γ)`. r = 30 gives 0.62 on paper; with real component losses about 0.45.

Step 2, the ideal recuperated cycle: `η = 1 − (T1/T4)·r^((γ−1)/γ)`. (T1: inlet temperature; T4: turbine entry temperature.) Read it carefully: **efficiency now falls as pressure ratio rises.**

Step 3, why. Recovery needs the exhaust (T5) to be hotter than the compressor exit (T3). High pressure ratio makes the compressor exit hotter and the exhaust cooler. Past the point where they cross, there is nothing to recover.

Worked example (T1 = 288 K, T4 = 1,700 K, real components from §6.11):

1. r = 30, simple: T3 = 843 K, T5 = 830 K, η = 0.448.
2. r = 30 with an 80% recuperator: T5 is 841 K, T3 is 843 K. Nothing to recover, and the extra pressure loss makes it worse: η = 0.436.
3. r = 12, simple: η = 0.372.
4. r = 12 with the recuperator: T3 = 634 K, T5 = 1,013 K, plenty to recover: η = 0.503.
5. r = 12 with both intercooler and recuperator: η = 0.532, and 480 kJ of work per kg of air.

So: the best recuperated engine is a low-pressure-ratio engine. It turns thirty years of "raise the pressure ratio" upside down.

Step 4, intercooling alone. Compression work for two stages with cooling between is least when the stages share the pressure ratio equally, r1 = r2 = √r. But at fixed r the burner must now reheat colder air: at r = 30, η falls from 0.448 to 0.424 while work per kg rises 22%. Intercooling pays by allowing a higher overall pressure ratio and a smaller, cooler core, not by itself.

**5. Try it [Int, harder Grad]**

"Beat 50%." Sheet tool: three sliders (pressure ratio, intercooler, recuperator), the T–s chart, and an efficiency dial. Predict first: "You add a recuperator to a pressure-ratio-40 engine. Efficiency…" → "jumps" / "barely moves or drops" ✔ / "doubles". Goal: thermal efficiency ≥ 50% with heat-exchanger effectiveness ≤ 80% each. Feedback line explains the current state in words ("Exhaust is 12 K colder than the compressor exit: the recuperator has nothing to give."). Harder: add a weight budget; each 10% of effectiveness adds 2% engine weight, and the tool reports net mission fuel using the §6.4 exchange rate (1% more engine weight ≈ 0.1% more mission fuel), shown as a simple before/after bar.

"WAIT, REALLY?" card (appears at maths step 2):

> *Add a recuperator and the best pressure ratio drops from 50 or more to about 8.*
> For thirty years engines chased higher pressure. A recuperator reverses the rule: a high-pressure engine's exhaust is too cool, and its compressed air too hot, for any heat to be handed over.
> [Show me] sweeps the pressure-ratio slider with the recuperator at 80% and draws both efficiency curves: the simple cycle still climbing at r = 60 (47.7%), the recuperated one peaking at r = 8 (51.0%), the two crossing near r = 28.

**6. Go deeper [Grad / PhD]**

- Why now: liquid hydrogen (n7) is a superb heat sink arriving at −253 °C; it can intercool the compressor, cool the cooling air, and be preheated by the exhaust, a "free" recuperation into the fuel. Hydrogen engines make these cycles more attractive than kerosene ever did.
- Design issues: compact heat-exchanger matrices (surface area per volume above 1,000 m²/m³), thermal fatigue, fouling, pressure-loss budgets (each 1% of loss costs roughly 0.3 to 0.5% of efficiency), off-design matching and variable geometry.
- Related cycles: the water-enhanced turbofan (recover exhaust water, inject steam), inter-turbine reheat, bottoming cycles.
- Read: Saravanamuttoo, Rogers, Cohen, Straznicky and Nix, Gas Turbine Theory, 7th ed. (2017), chapter 2. Wilfert et al., "New environmental friendly aero engine core concepts", ISABE-2007-1120 (2007). Kyprianidis et al., "Assessment of future aero-engine designs with intercooled and intercooled recuperated cores", Journal of Engineering for Gas Turbines and Power (2011). McDonald et al., "Recuperated gas turbine aeroengines, parts I to III", Aircraft Engineering and Aerospace Technology (2008).

**7. Check yourself**

Q1 [Beg]. What does a recuperator do?
- A. Uses hot exhaust to pre-warm the air before the burner ✔ "So less fuel is needed to reach the same temperature."
- B. Cools the turbine blades ✘ "That is cooling air and coatings, a different system."
- C. Burns the exhaust a second time ✘ "That would be an afterburner, which wastes fuel for thrust."
- D. Squeezes the air harder ✘ "It is a heat exchanger; it adds no pressure (it loses a little)."

Q2 [Int]. Why cool the air between two compressors?
- A. Cold air takes less work to compress ✔ "The second squeeze starts from a lower temperature, so it costs less."
- B. To stop the compressor melting ✘ "Compressor temperatures are well within metal limits."
- C. To raise the exhaust temperature ✘ "It does the opposite at the compressor exit."
- D. To make the air lighter ✘ "Cooling makes air denser."

Q3 [Int]. Why do no airliners use these today?
- A. The physics does not work ✘ "It works, and it flies on ships."
- B. Heat exchangers add weight, volume and pressure loss that eat the gain ✔ "On a wing, every kilogram and pascal counts."
- C. They are illegal ✘ "No rule forbids them."
- D. They only work with propellers ✘ "The cycle does not care what the shaft drives."

Q4 [Grad]. With an ideal recuperator, raising the pressure ratio…
- A. raises efficiency, as always ✘ "True for the simple cycle only."
- B. lowers efficiency ✔ "η = 1 − (T1/T4)·r^0.286: the exhaust gets cooler and the compressor exit hotter, so less can be recovered."
- C. has no effect ✘ "The formula contains r."
- D. raises it up to r = 100, then lowers it ✘ "It falls from the start in the ideal case."

Q5 [Grad]. At r = 30 and T4 = 1,700 K, the compressor exit is 843 K and the turbine exit 830 K. A recuperator would…
- A. recover 80% of the exhaust heat ✘ "Heat only flows from hot to cold, and here the exhaust is the cold side."
- B. recover nothing, and its pressure loss would lower efficiency ✔ "No temperature difference in the right direction, only a penalty."
- C. melt ✘ "830 K is easy for nickel alloys."
- D. double the thrust ✘ "It cannot add energy."

Nudge: "That is the hot end squeezed. Now a different lever altogether: electrons."

---
### n5 · Electric machines & power electronics

Level: Advanced · Scene F, pose `F.three` · Builds on: f4 · One-line meaning: "The motors, generators, inverters and batteries that turn electricity into thrust." · Analogy: "The motor and battery in an electric car."

**1. Hook [Beg]**

> H1: **A megawatt in a carry-on bag.**
> Analogy: A kitchen blender and a jet engine's starter do the same job: electricity in, spin out. The aircraft version does it at a thousand times the power.
> Body: The best aircraft motors now make about 1,000 kW, as much as ten family cars flat out, from a machine you could lift into an overhead locker with a friend. The motor is not the problem with electric flight. So what is?

Stage: Scene F, motor closed and spinning, a faint violet wave circling inside. Readout: "1,000 kW · about 100 kg".

**2. Intuition [Beg → Int]**

> H1: **A magnet chasing a magnet it can never catch.**
> Body: Open it up. The outer ring, the stator, is a circle of copper coils. Switch them on one after another and you get a magnetic field that sweeps round the ring. The rotor in the middle carries magnets. They follow the sweeping field, like a dog chasing a ball on a string. The harder the load pulls back, the further the rotor lags behind the field, and the harder the field pulls it forward. That lag is the torque.

Interactive A (pose `F.axial`): slider "Electrical frequency" (0 to 1,400 Hz) and slider "Load" (0 to 100%). Stage: the violet wave rotates around the stator at the set speed; the rotor follows; the angle between the violet field arrow and the orange rotor arrow opens as load rises (δ = asin(load)). At 100% a warning: "Any more and the rotor lets go: this is pull-out." Readouts: "Speed 20,000 rpm" (N = 120·f/poles, 8 poles), "Torque 477 N·m", "Power 1,000 kW", "Heat to remove 31 kW".

> H1: **The box that makes the wave.**
> Body: A battery gives steady, one-way current (DC). The motor needs three waves, each a third of a turn apart (three-phase AC). The inverter makes them by flicking six electronic switches on and off thousands of times a second. Modern switches made of silicon carbide waste only about 1 to 2% as heat.

Interactive B: "Explode" slider separates housing, stator, rotor; the inverter's six switch tiles blink in sequence; a "Slow it down" button shows one electrical cycle step by step.

"WAIT, REALLY?" card (appears after Interactive B, with the Energy backpack below):

> *A battery weighs the same empty as full.*
> A jet burns its fuel and gets lighter all flight; by landing it has shed a quarter of its take-off weight. A battery aircraft carries every kilogram of battery from gate to gate. And per kilogram, today's battery packs hold about one fiftieth of the energy of kerosene.
> [Show me] opens the Energy backpack.

Interactive C, "Energy backpack" (canvas): choose a mission energy at the shaft (slider 100 to 5,000 kWh; 1,700 kWh ≈ a 50-seat aircraft flying 500 km). Three stacks of blocks show the mass you must carry: kerosene (through a 35% efficient turbine), liquid hydrogen with its tank, and batteries (pack 200 Wh/kg, slider 150 to 800). For 1,700 kWh: kerosene about 410 kg, hydrogen + tank about 420 kg, batteries about 9,400 kg. A person icon gives scale. Numbers: §6.6.

**3. In the engine [Int]**

> H1: **Where the electrons go on a real aircraft.**

Stage: the camera pulls out of the motor; Scene F cross-fades to Scene B (`B.xray`) with one power train lit: battery under the floor → cable → inverter in the wing root → motor in the nacelle → propeller. Labels: "Battery: energy store, heavy", "Cable: thick as your wrist at 540 volts", "Inverter: DC to three-phase AC, about 98 to 99% efficient", "Motor: about 95 to 97% efficient", "Cooling loop: every lost percent is kilowatts of heat".

A small "Why high voltage?" hotspot: "Power = voltage × current. Push 1,000 kW at 540 V and you need 1,850 amps: copper cable weighing about 5 kg per metre. At 3,000 V it is 330 amps and about 1 kg per metre. But thin air at altitude is a poor insulator, so high voltage sparks more easily up there. That tension, lighter cables against arcing, shapes every electric aircraft."

Status chips: "NASA's all-electric X-57 never flew: the project ended in 2023 after late-found motor and controller problems. Its lessons on battery safety and silicon-carbide controllers (about 98% efficient) are public." "In August 2026 Heart Aerospace flew its X1 demonstrator, the largest battery-electric aircraft yet."

**4. The maths [Adv]**

Step 1, speed. `N = 120·f/p` (rpm; f electrical frequency in Hz; p number of poles). 8 poles at 1,333 Hz: 20,000 rpm.

Step 2, torque comes from size. The magnetic pull per unit of rotor surface, the shear stress σ, is limited by magnets and cooling: about 20 kPa air-cooled, about 50 kPa liquid-cooled. Torque is that pull times surface area times radius, which works out as `T = 2·σ·V_rotor`. So: **torque is bought with rotor volume**, which is weight.

Step 3, power comes from torque times speed: `P = T·ω`, with ω = 2π·N/60. So: for the same power, spin twice as fast and the motor needs half the torque and half the size. That is why aircraft motors spin fast.

Worked example, a 1 MW motor:

1. At 20,000 rpm: ω = 2,094 rad/s. T = 1,000,000/2,094 = 477 N·m.
2. With σ = 50 kPa: V_rotor = 477/(2 × 50,000) = 0.0048 m³. A rotor 15 cm across and 27 cm long.
3. Tip speed check: 2,094 × 0.075 = 157 m/s. Under the 200 m/s limit of a carbon-fibre retaining sleeve. Fine.
4. Same power at 2,000 rpm: ten times the torque, ten times the rotor.
5. Heat: at 97% efficiency the input is 1,031 kW, so 31 kW becomes heat inside something the size of a suitcase. Cooling, not magnetism, sets the limit.

Step 4, the cable. `I = P/V`. At 540 V: 1,850 A. At 3 A per mm² of copper: 617 mm², which is 5.5 kg per metre. At 3,000 V: 333 A, 111 mm², 1.0 kg per metre.

Step 5 [Grad], dynamics as two coupled ODEs (ordinary differential equations: rules for how fast things change). Electrical: `L·di/dt = V − R·i − k·ω` (voltage pushes current; resistance and the motor's own back-voltage resist). Mechanical: `J·dω/dt = k·i − T_load` (current makes torque; torque minus load spins the rotor up). At steady state both left sides are zero: `i = T_load/k`, `ω = (V − R·i)/k`.

**5. Try it [Int, harder Adv]**

"Spin it up." Sheet tool: sliders for supply voltage (270 to 800 V) and propeller load (c from 0.5e−4 to 2e−4). Press "Switch on": the page integrates the two ODEs (§6.6) and draws speed and current against time on one chart (two axes), while the stage motor accelerates in step. Predict first: "Double the voltage. The final speed…" → "stays the same" / "roughly doubles, a bit less under load" ✔ / "quadruples". Readouts at steady state: speed, current, shaft power, copper loss, efficiency (default: 19,960 rpm, 1,747 A, 913 kW, 30.5 kW, 96.8%). Harder: the learner computes the steady state by hand from the two equations and types speed and current; accepted within 3%; the worked solution is behind "Show solution".

**6. Go deeper [Grad / PhD]**

- Specific power (kW per kg) is the number to watch: megawatt-class machines in test today are around 5 to 10 kW/kg for the motor alone; with inverter and cooling roughly half that. Research targets are 13 kW/kg and above; superconducting machines promise more at the cost of cryogenics (a natural partner for liquid hydrogen, n7).
- Batteries: cells are about 250 to 300 Wh/kg today; a finished aircraft pack keeps about 60 to 80% of that (the X-57 pack: 225 Wh/kg cells, 149 Wh/kg pack). Studies put useful all-electric regional flight at roughly 400 to 500 Wh/kg at pack level or more. Also specific power, cycle life, thermal runaway containment, and cold-soak at altitude.
- Insulation at altitude: Paschen's law. Breakdown voltage depends on pressure × gap; at cruise pressure (about a fifth of sea level) partial discharge starts at much lower voltage, and it erodes insulation slowly rather than failing loudly.
- Fault tolerance: a permanent-magnet rotor cannot be "switched off"; a shorted winding keeps being fed while the rotor turns. Multi-lane windings, fault-tolerant topologies and mechanical disconnects are active research.
- Read: Hendershot and Miller, Design of Brushless Permanent-Magnet Machines (2010). Epstein and O'Flarity, "Considerations for reducing aviation's CO2 with aircraft electric propulsion", Journal of Propulsion and Power (2019). Viswanathan et al., "The challenges and opportunities of battery-powered flight", Nature (2022). Bills et al., "Performance metrics required of next-generation batteries to electrify commercial aircraft", ACS Energy Letters (2020).

**7. Check yourself**

Q1 [Beg]. In a motor, what makes the rotor turn?
- A. A rotating magnetic field made by the coils pulls the rotor's magnets round ✔ "The coils are switched in sequence so the field sweeps round, and the magnets follow."
- B. Burning fuel pushes it ✘ "No combustion in a motor: only magnetic force."
- C. The battery spins ✘ "The battery only supplies current."
- D. Air pressure ✘ "That is a turbine."

Q2 [Beg]. Compared with a full battery, an empty one weighs…
- A. about half ✘ "Nothing leaves the battery; charge just moves from one side to the other."
- B. the same ✔ "Unlike fuel, the 'spent' battery stays on board all flight."
- C. slightly more ✘ "The change is far too small to measure (and not in that direction in any useful sense)."
- D. nothing ✘ "If only."

Q3 [Int]. Why do aircraft motors spin so fast?
- A. Power is torque times speed, and torque needs rotor volume, so speed gives power without weight ✔ "Double the speed, halve the size for the same power."
- B. Fast motors need no cooling ✘ "They need more, because the same heat comes out of a smaller volume."
- C. Propellers like 20,000 rpm ✘ "They want about 1,000 to 2,000, hence a gearbox or a slower, larger motor."
- D. Batteries only work at high speed ✘ "The battery does not care about shaft speed; the inverter sets the frequency."

Q4 [Adv]. A 1 MW motor is 97% efficient. How much heat must be removed?
- A. 3 kW ✘ "That is 3% of 100 kW."
- B. About 31 kW ✔ "Input = 1,000/0.97 = 1,031 kW; the difference is heat."
- C. 300 kW ✘ "That would be 77% efficiency."
- D. None, it becomes thrust ✘ "Losses become heat in copper and iron, inside the machine."

Q5 [Adv]. Raising the bus from 540 V to 3,000 V for the same power mainly…
- A. makes the motor more powerful ✘ "Power is unchanged by assumption."
- B. cuts current and cable weight by about 5.5×, but makes insulation at altitude harder ✔ "I = P/V. Thin air breaks down more easily (Paschen's law)."
- C. removes the need for an inverter ✘ "The motor still needs three-phase AC."
- D. makes batteries lighter ✘ "Battery mass follows energy, not voltage."

Nudge: "You have a motor and a (heavy) battery. Now the question that matters: how much of the job should they do?"

---

### n4 · Hybrid-electric propulsion (capstone A)

Level: Graduate · Scene B, pose `B.xray` · Builds on: k9, c9 (and n5) · One-line meaning: "Sharing the work between a fuel-burning engine and electric motors." · Analogy: "A hybrid car, but flying." · Hands-on: "Size a parallel-hybrid power train for a 50-seat regional aircraft and compare fuel burn."

**1. Hook [Beg]**

> H1: **Your engine is the wrong size for most of the trip.**
> Analogy: A hybrid car's small engine hums along at its happiest speed while the battery handles the sprints.
> Body: An airliner needs full power for about two minutes at take-off. To have it, it carries engines more than twice as big as cruise needs, and then flies for hours with them throttled back. What if a motor and a battery covered the sprint, and the engine could be sized for the marathon?

Stage: glass aircraft, taking off; a power gauge sweeps to 100% then settles at 45% for cruise. Caption on the gauge: "Cruise needs less than half."

**2. Intuition [Beg → Int]**

> H1: **Who does which part of the work?**

Interactive A, "Share the load" (canvas in the instruments, mirrored on the stage): a power-against-time profile of one short flight: take-off 2 min at 100%, climb 15 min at 85%, cruise at 45%, descent at 10%. The learner drags a horizontal line, "Turbine size", from 100% down to 45%. Everything above the line must come from the motor and battery (shaded violet); everything below from fuel (straw). Readouts: "Turbine 70% of the old size", "Motor 1,110 kW", "Battery energy 176 kWh", "Battery mass about 980 kg", "Turbine load in cruise 64% (was 45%)". On the stage the turbine shrinks, the motor grows, the battery bank lengthens under the floor. (Take-off power 3,700 kW; battery mass = energy/0.9/(250 Wh/kg × 0.8).)

> Body: The turbine got smaller and now works closer to its favourite setting in cruise. The price is a tonne of battery that rides along all the way. Is that a good trade? It depends on how far you fly. Hold that thought.

Interactive B, "Four ways to wire it": a segmented switch. The stage redraws the power train inside the glass aircraft and beads flow along the links (colour and pattern per §3.2). A "Diagram view" toggle flattens it to the SVG schematic.

| Mode | What the stage shows | One-line copy |
|---|---|---|
| Parallel | Turbine and motor both on each propeller's gearbox; battery → inverter → motor | "Two sources push the same shaft. Simple, light, the motor helps when needed." |
| Series | One turbine in the tail drives only a generator; cables to motors on the wing; battery as a buffer | "The turbine never touches a propeller. It runs at its best speed all the time, but every watt is converted twice." |
| Turboelectric | As series, no battery | "An electric gearbox the length of the aircraft. No battery weight; the win must come from where you can put the propulsors (next lesson)." |
| All-electric | Battery → inverter → motor only | "Nothing burns. Everything depends on the battery." |

Readout per mode: "Chain efficiency, fuel or battery to shaft": parallel motor path 90%; series 88% of the turbine's output (0.96 generator × 0.98 × 0.98 converters × 0.96 motor × 0.995 cable); turboelectric 88%; all-electric 90%.

**3. In the engine [Int]**

> H1: **Flying testbeds, right now.**

Stage: `B.xray`, parallel mode, with three hotspot cards:

- "RTX hybrid-electric demonstrator: a turboprop engine plus a 1 MW motor on one propeller of a Dash 8-100; aiming for up to 30% better fuel efficiency; flight-standard system in ground test in 2026."
- "GE Aerospace and NASA flew a megawatt-class hybrid-electric power train on a Saab 340B in 2026, at altitude, with the motor both driving the propeller and charging the battery; the longest hybrid flight lasted more than two hours."
- "Heart Aerospace's X1 (first flight August 2026) is the stepping stone to the 30-seat hybrid ES-30."

Labels on the model: "Motor on the gearbox: adds torque at take-off, can also act as a generator", "Battery under the floor: close to the centre of gravity", "The same motor can restart the turbine or windmill-charge on descent".

**4. The maths [Grad]**

Two numbers describe any hybrid. Hybridisation of power, `H_P = P_electric/P_total`: how much of the push is electric. Hybridisation of energy, `H_E = E_battery/E_total`: how much of the trip's energy came from the battery. A car-style "boost" hybrid has high H_P and tiny H_E.

Step 1, power to cruise. Lift equals weight; drag is weight divided by the lift-to-drag ratio; power is drag times speed, divided by propeller efficiency: `P = m·g·V/((L/D)·η_prop)`.

Step 2, fuel burn per metre flown. The turbine supplies the share (1 − φ) of that power and burns c kg of fuel per joule: `dm/dx = −(1 − φ)·m·g·c/((L/D)·η_prop)`. The aircraft gets lighter only through fuel.

Step 3, integrate over the range R: `m_end = m_start·exp(−(1 − φ)·g·c·R/((L/D)·η_prop))`. With φ = 0 this is the Breguet range equation you met in c9.

Step 4, the battery supplies the share φ: `E_b = (φ/η_e)·(g/((L/D)·η_prop))·∫m dx`, and its mass is `m_b = E_b/(e_b·DoD)`. It never gets lighter.

Step 5, close the loop. Battery and motors add mass; more mass needs more structure (κ kg per kg), more power, more fuel, more battery. Repeat until the take-off mass stops changing. If it never stops, the aircraft cannot exist.

Worked example (50 seats, 400 km, φ = 0.20, 250 Wh/kg pack; all parameters in §6.5):

1. Baseline: take-off mass 16,690 kg, cruise shaft power 1,685 kW, trip fuel 369 kg.
2. Hybrid, first pass: 20% of about 1,300 kWh of shaft energy is 260 kWh; at the battery (÷ 0.9) 290 kWh; mass 290,000/(250 × 0.8) = 1,450 kg.
3. That mass makes everything else grow. After the loop converges: battery 1,745 kg (349 kWh), motors 176 kg, take-off mass 19,770 kg (+18%).
4. Trip fuel 350.5 kg: **5% less**, not 20% less. Most of the saving was spent carrying the battery.
5. CO2 including charging on a 250 g/kWh grid: 1,199 kg against 1,166 kg for the baseline: **3% more**. On a 50 g/kWh grid: 3% less.

So: hybridising the cruise with today's batteries is close to break-even at 400 km, and the answer flips with range and with the grid. The Try it finds exactly where.

**5. Try it: the trade study [Int → Grad]** (this is capstone A; full tool spec in §8.1)

Short version on this beat: four sliders (hybridisation of power φ, battery Wh/kg, range, payload), live outputs (fuel vs baseline, take-off mass, battery mass, CO2), and a chart of trip fuel against range for baseline and hybrid with the crossover marked. Guided questions with instant checks:

1. "At 250 Wh/kg and 20% hybrid, at what range does the hybrid stop saving fuel?" (answer: about 520 km; accepted 480 to 560).
2. "Double the battery to 500 Wh/kg. Where is the crossover now?" (about 1,030 km).
3. "Change the hybrid share from 20% to 50%. What happens to the crossover?" (it barely moves) → the "Wait, really?" card.
4. "Find a design that cuts CO2 by at least 10% at 600 km." (needs roughly ≥ 400 Wh/kg and a clean grid, or the right-sizing switch).

"WAIT, REALLY?" card:

> *More electric can mean more fuel.*
> Past the crossover range, adding battery makes the aircraft burn more kerosene than if you had left the battery at home: the fuel spent carrying it outweighs the fuel it replaces. And the crossover hardly depends on how hybrid you go. It depends on the battery: about 2 km of range for every Wh/kg. 250 Wh/kg, about 500 km.

**6. Go deeper [Grad / PhD]**

- Where real programmes look for the win instead: (1) right-sizing the turbine and running it at peak efficiency (parallel "boost" hybrids, the RTX approach); (2) power transfer between engine spools to improve operability and shrink stall margins (tested by GE and NASA on a turbofan in 2025 with no battery at all); (3) taxi, descent and reserves on electricity; (4) new airframe freedoms (n12).
- Sizing theory: the power-loading diagram gains extra axes; components are sized by different flight phases (motor by take-off or one-engine-out, battery by energy or by power, whichever binds).
- Certification: reserves on battery are heavy, so most designs keep fuel for reserves ("reserve-hybrid"); thermal runaway containment; high-voltage safety.
- Open problems: battery ageing in the loop, optimal energy management along the mission (an optimal-control problem), megawatt-class thermal management, the true carbon accounting of charging.
- Read: Brelje and Martins, "Electric, hybrid, and turboelectric fixed-wing aircraft: a review of concepts, models, and design approaches", Progress in Aerospace Sciences (2019). de Vries, Hoogreef and Vos, "Range equation for hybrid-electric aircraft with constant power split", Journal of Aircraft (2020). Voskuijl, van Bogaert and Rao, "Analysis and design of hybrid electric regional turboprop aircraft", CEAS Aeronautical Journal (2018). National Academies, Commercial Aircraft Propulsion and Energy Systems Research: Reducing Global Carbon Emissions (2016).

**7. Check yourself**

Q1 [Beg]. Why might a hybrid aircraft use a smaller fuel-burning engine?
- A. A motor and battery can supply the short burst of extra power for take-off ✔ "Then the engine can be sized for cruise, where it spends most of its life."
- B. Hybrids fly slower ✘ "Speed is a design choice, not a consequence."
- C. Batteries make the aircraft lighter ✘ "They make it heavier. The benefit has to come from elsewhere."
- D. Small engines are always more efficient ✘ "Small turbines are usually less efficient; the gain is running the engine nearer its best point."

Q2 [Int]. In a series hybrid, the propellers are driven by…
- A. the turbine through a gearbox ✘ "That is a conventional turboprop, or the turbine's path in a parallel hybrid."
- B. electric motors only; the turbine drives a generator ✔ "The turbine never touches a propeller."
- C. the battery directly ✘ "A battery supplies current; a motor makes it turn."
- D. both turbine and motor on one shaft ✘ "That is the parallel arrangement."

Q3 [Int]. Why does a series or turboelectric chain start at a disadvantage?
- A. Electricity is slower than a shaft ✘ "Speed of transmission is not the issue."
- B. Each conversion (generator, converters, motor) loses a few percent: about 12% in all ✔ "0.96 × 0.98 × 0.98 × 0.96 ≈ 0.88. A shaft and gearbox lose about 1 to 2%."
- C. Turbines cannot drive generators ✘ "Every power station does it."
- D. It needs two fuels ✘ "One fuel; the electricity is made on board."

Q4 [Grad]. In the worked example, 20% of cruise power came from the battery, yet fuel fell only 5%. Why?
- A. The battery was only 80% charged ✘ "Depth of discharge is already in the sizing."
- B. The battery's mass, plus the structure to carry it, raised the power needed for the whole flight ✔ "Take-off mass rose 18%; most of the saving went into carrying the battery."
- C. Motors are inefficient ✘ "The electric path is about 90% efficient, far better than the turbine."
- D. The turbine cannot be throttled ✘ "It can; that is not the limit here."

Q5 [Grad]. Battery specific energy doubles. In our model the crossover range…
- A. stays the same ✘ "The crossover is set almost entirely by the battery."
- B. roughly doubles ✔ "About 2 km per Wh/kg: 250 → 520 km, 500 → 1,030 km."
- C. quadruples ✘ "The relation is close to linear."
- D. halves ✘ "Better batteries extend, not shrink, the useful range."

Nudge: "Electric power can go anywhere a cable can. So why keep two big propulsors? Spread them out."

---

### n12 · Distributed propulsion

Level: Graduate · Scene B, pose `B.wing` · Builds on: i7, n4 · One-line meaning: "Many small propulsors spread across the airframe instead of two big ones." · Analogy: "Many small fans along the wing instead of two big ones."

**1. Hook [Beg]**

> H1: **What would you build if engines could be any size?**
> Analogy: One big showerhead or a row of small ones along the ceiling: the same water, but now it lands exactly where you want it.
> Body: For a century the engine decided the aeroplane: two or four big lumps, hung where they do least harm. Electric motors change the rules. They are small, simple, and joined only by a cable. Put them anywhere. Put twelve of them along the wing.

Stage: `B.wing`. The two big propellers divide into four, then eight, then twelve small ones along the leading edge.

**2. Intuition [Beg → Int]**

> H1: **Blow on the wing and it thinks it is flying faster.**
> Body: A wing lifts because air moves over it. On landing the aircraft is slow, so the wing has to be big. But if a row of propellers blows fast air over the wing, the wing feels a higher speed than the aircraft has. It lifts more. So it can be smaller. And a smaller wing has less drag for the whole cruise.

Interactive A: slider "Number of propulsors" 2 to 16, toggle "Landing: blow the wing". Stage: propellers along the span; with blowing on, bright slipstream ribbons cover the wing behind each propeller and a "lift" arrow field over the wing grows; the wing's chord then shrinks to keep landing speed the same (animated, with a ghost outline of the original wing). Readouts: "Wing blown 80%", "Lift boost ×2.25", "Wing area 44% of the original", "Cruise drag −12%". Physics: §6.11 (ii). A "Cruise" toggle folds the small propellers flat against their nacelles (as NASA's X-57 design did) and leaves two wingtip propellers running.

> H1: **Swallow your own wake.**
> Body: Second trick. The fuselage drags a layer of slowed-down air along with it and leaves it behind as a wake. That wake is wasted energy. Put a fan at the tail and feed it that slow air: it speeds the wake back up to flight speed and fills the hole. Speeding up slow air is cheaper than speeding up fast air.

Interactive B: toggle "Tail fan" and slider "How slow is the air it swallows" (100% to 75% of flight speed). Stage: camera to the tail; a grey wake behind the fuselage; with the fan on, the wake downstream disappears. Readouts: "Power for the same thrust −13%". Physics: §6.11 (iii).

"WAIT, REALLY?" card (appears after Interactive A):

> *Jet engines could never do this, and the reason is size.*
> Shrink a gas turbine and it gets worse: the gaps around its blades do not shrink with it, the air gets "stickier" at small scale, and efficiency falls. Shrink an electric motor and it stays about as efficient. A 50 kW motor and a 5 MW motor both turn about 95% of their electricity into shaft power. That is why distributed propulsion had to wait for electric drive.

**3. In the engine [Int]**

> H1: **Three places propulsors can earn their keep.**

Stage: three hotspots on the aircraft.

- Wing leading edge: "High-lift propellers. NASA's X-57 design used 12 of them so the wing could be 42% of the original area. The aircraft was cancelled in 2023 before flying, mainly over motor and controller safety problems, not aerodynamics."
- Wingtips: "A propeller turning against the wingtip vortex recovers some of its energy."
- Tail cone: "Boundary-layer-ingesting fan. NASA's STARC-ABL study put an electric fan of about 2.6 MW here, powered by generators on the wing engines."

Also a "One motor fails" button: with 2 propulsors, losing one removes 50% of thrust and yaws the aircraft hard (yaw arrow, large fin highlighted). With 12, losing one removes 8%; the fin can shrink. Readout: "Thrust lost 8% · yaw moment 17 kN·m (was 38)".

**4. The maths [Grad]**

Step 1, does spreading the thrust improve propulsive efficiency? Only if total disc area grows. Froude again: `η_i = 2/(1 + √(1 + C_T))`, `C_T = F/(q·A_total)`.

Worked check (cruise thrust 18.6 kN, q = 5,390 Pa, 24 m of usable span):

1. Two 3.9 m propellers: area 21.7 m², C_T = 0.159, η_i = 0.963.
2. Twelve 1.84 m propellers: area 29.0 m², C_T = 0.119, η_i = 0.972.
3. Sixteen 1.38 m: area 21.8 m², back to 0.963.

So: about 1 point. Propellers were already big. **The gain is not here.** It is in the next two steps, where the propulsors change the airframe.

Step 2, blown lift. Lift goes with speed squared. If a fraction f_b of the wing sits in slipstream moving at V_j while the aircraft flies at V: `C_L,eff = C_L,max·(1 + f_b·((V_j/V)² − 1))`. With f_b = 0.8 and V_j/V = 1.6: ×2.25. Same landing speed with 1/2.25 = 44% of the wing area. Wing friction drag falls in proportion; if the wing is 35% of cruise drag and 60% of that scales with area, cruise drag falls by 0.35 × 0.6 × 0.56 = 12%.

Step 3, boundary-layer ingestion (BLI). Power per kg/s of air: `P/ṁ = ½·(V_j² − V_in²)`. Thrust per kg/s: `F/ṁ = V_j − V_in`. For the same thrust per kg/s (60 m/s):

1. Clean air, V_in = 231 m/s: V_j = 291; P/ṁ = ½(291² − 231²) = 15,660 W.
2. Wake air, V_in = 196.6 m/s (85% of flight speed): V_j = 256.6; P/ṁ = 13,600 W.
3. Saving: 13%.

So: the slower the air you start with, the less energy it takes to add the same momentum. The ideal propulsor leaves no wake and no jet: just still air behind the aircraft.

**5. Try it [Int, harder Grad]**

"Shrink the wing." Stage + three controls: number of propulsors (2 to 16), slipstream speed ratio at landing (1.2 to 2.0), and a "must land at 45 m/s or slower" rule. The learner tries to minimise "cruise drag" while the landing-speed light stays on. Feedback: "With 4 propulsors only 40% of the wing is blown: lift boost ×1.6." Target: cruise drag −10% or better. Then a twist button, "Now a motor fails on approach": lift on one side drops; the tool shows the roll imbalance for N = 4 against N = 12, making the reliability case for many small units. Harder: BLI calculator with a typed answer: "The tail fan swallows air at 80% of flight speed. Same thrust per kg/s. What is the power saving?" (answer: about 18%: V_in = 185 m/s, V_j = 245 m/s, P/ṁ = ½(245² − 185²) = 12,900 W against 15,660 W; accepted 16 to 19).

**6. Go deeper [Grad / PhD]**

- The right bookkeeping for BLI is not thrust and drag (they stop being separable when the engine swallows the airframe's boundary layer) but a power balance: mechanical power in equals dissipation in boundary layers, wakes and jets. Measured in a wind tunnel on the MIT/NASA D8 "double bubble": about 6 to 9% less power.
- The price: the fan lives in permanently distorted inflow, once-per-revolution forcing on every blade, a new aeromechanics and noise problem.
- Turboelectric penalty against aero gain: the 12% chain loss (n4) must be beaten by the BLI and wing gains; whether it is depends on cable and machine weights, which is exactly an n13 question.
- Flown so far: mostly small. EcoPulse (Daher, Safran, Airbus: six electric propellers on a TBM, flown 2023 to 2024), many eVTOL prototypes. No large distributed-propulsion airliner has flown.
- Read: Kim, "Distributed propulsion vehicles", ICAS 2010. Borer et al., "Design and performance of the NASA SCEPTOR distributed electric propulsion flight demonstrator", AIAA 2016-3920 (2016). Drela, "Power balance in aerodynamic flows", AIAA Journal (2009). Hall et al., "Boundary layer ingestion propulsion benefit for transport aircraft", Journal of Propulsion and Power (2017).

**7. Check yourself**

Q1 [Beg]. Why can a wing with propellers blowing over it be smaller?
- A. The wing feels faster air than the aircraft's own speed, so it lifts more ✔ "Lift goes with the square of the air speed over the wing."
- B. Propellers hold the aircraft up directly ✘ "They push forwards. The extra lift comes from the wing in their slipstream."
- C. Small wings are stronger ✘ "Strength is not the point here."
- D. The motors are lighter than fuel ✘ "Irrelevant to lift."

Q2 [Int]. Why did distributed propulsion wait for electric motors?
- A. Jet engines are too loud to put side by side ✘ "Noise matters, but it is not the main reason."
- B. Small gas turbines are inefficient; small electric motors are not ✔ "Scale hurts turbines (clearances, viscous losses) but hardly touches motors."
- C. Regulations forbade more than four engines ✘ "No such rule."
- D. Wings could not carry the weight ✘ "Many small units spread the load rather well."

Q3 [Int]. Splitting the same total propeller disc area into more, smaller propellers changes ideal propulsive efficiency…
- A. a lot: more is always better ✘ "Efficiency depends on total area and thrust, not on the count."
- B. not at all ✔ "Froude efficiency depends only on thrust per total disc area."
- C. it halves ✘ "Nothing in the disc theory does that."
- D. it depends on battery size ✘ "The battery is not in this equation."

Q4 [Grad]. A fan ingests air at 196.6 m/s instead of 231 m/s and adds the same 60 m/s. Power per kg/s falls from 15,660 W to…
- A. 13,600 W ✔ "½(256.6² − 196.6²). Adding momentum to slower air costs less energy."
- B. 15,660 W, unchanged ✘ "Kinetic energy depends on the squares of the speeds, so the starting speed matters."
- C. 7,800 W ✘ "That would need air at about half flight speed."
- D. 18,000 W ✘ "Slower inflow lowers the cost; it does not raise it."

Q5 [Grad]. Why is "thrust minus drag" awkward for a BLI aircraft?
- A. Thrust cannot be measured in flight ✘ "True in practice for any aircraft, but not the conceptual issue."
- B. The propulsor changes the airframe's wake and the airframe changes the propulsor's inflow, so the two cannot be cleanly separated; a power balance is used instead ✔ "Drela's power-balance method books dissipation rather than forces."
- C. BLI aircraft have no drag ✘ "They have plenty; some of its wake is re-energised."
- D. Electric fans produce no thrust ✘ "They do."

Nudge: "That is the electric lever. Third lever: keep burning, but burn something with no carbon in it."

---
### n6 · Hydrogen combustion

Level: Graduate · Scene E, pose `E.can` · Builds on: b9 · One-line meaning: "Burning a fuel with no carbon in it: fast, hot, and keen to burn backwards." · Analogy: "Burning hydrogen: a fast, hot flame that likes to flash backwards."

Safety line shown once on the hook (style guide §6): "Hydrogen is flammable over a very wide range and its flame is hard to see. Nothing on this page is a home experiment."

**1. Hook [Beg]**

> H1: **A fuel whose only exhaust is water.**
> Analogy: Light a gas hob a second too late and it goes "whoomph": the flame races through the gas that got ahead of it. Hydrogen does that about six times faster.
> Body: Kerosene is carbon and hydrogen. Burn it and the carbon leaves as CO2. Hydrogen is just hydrogen. Burn it and you get water, and nothing with carbon in it. Same engine, new fuel, no CO2. It sounds too easy. The catch is in how hydrogen burns.

Stage: Scene E, kerosene dome: one long, bright, sooty orange flame. Slider "Fuel: kerosene → hydrogen" at the left end.

**2. Intuition [Beg → Int]**

> H1: **The flame that outruns the flow.**
> Body: A flame is a thin sheet that eats its way into fresh mixture at its own speed: the flame speed. In a burner, mixture flows one way and the flame eats the other way, and it sits where the two balance. Kerosene's flame speed is a slow walk, about 0.4 m/s. Hydrogen's is about 2 m/s, and far more once the air is hot. If the flame eats faster than the mixture arrives, it runs upstream into the injector. That is flashback, and it melts hardware.

Interactive A, "Flame race" (canvas): two clear tubes, one filled with kerosene–air, one with hydrogen–air. Press "Light". Two flame fronts travel at 0.38 and 2.1 m/s (slowed for viewing). Hydrogen arrives first by a factor of 5.5. A slider for mixture strength (φ, the equivalence ratio: 1 means exactly enough air to burn the fuel, less than 1 means extra air, "lean") lets the learner find hydrogen's fastest mixture (rich, about 1.8) and see that it still burns at φ = 0.4 where kerosene has gone out.

Interactive B, "Hold the flame" (stage in premixer mode + a small map in the instruments): sliders "Flow speed in the injector" (5 to 150 m/s), "Air temperature" (300 to 900 K), "Mixture strength" (0.3 to 1.2), fuel switch. Stage: a premixing tube feeds the can; the flame sits at the tube exit when safe, and visibly creeps up inside the tube (with an orange alarm ring) when the flashback condition g < g_c is met (§6.8). The map plots flow speed against air temperature with the flashback region shaded for the current fuel, and the learner's point in orange. At engine-like conditions (800 K, φ = 1) kerosene is safe at any speed above about 15 m/s; hydrogen flashes back across the whole slider range.

> H1: **So don't give it anywhere to run.**
> Body: The fix is wonderfully simple. Never premix. Inject the hydrogen through hundreds of tiny holes straight into fast air, and let each hole carry its own tiny flame. There is no flammable mixture upstream, so there is nothing for the flame to run back into. And tiny flames are short: the gas spends so little time hot that little NOx can form. This is a micromix combustor.

Interactive C: drag the "Fuel" slider from kerosene to hydrogen. Stage: the single flame shrinks; 169 tiny pale flames appear. Toggle "Thermal camera" (the hydrogen flames are almost invisible without it). Readouts: "Flames 1 → 169", "Flame length 900 mm → 60 mm", "Time spent hot: 100% → 15%", "Relative NOx 100 → about 20", "CO2 3.16 → 0 kg per kg-kerosene-equivalent", "Water ×2.6".

**3. In the engine [Int]**

> H1: **Same engine, three new problems.**

Stage: `E.dome`, micromix plate, labels: "Injector plate: hundreds of 0.3 to 1 mm holes", "Air jets cross the hydrogen jets: mixing in millimetres", "No carbon: no soot, no glow". Then three hotspot cards:

- "It has run for real. In April 2026 Rolls-Royce and easyJet ran a modified Pearl 15 business-jet engine to full take-off power on 100% hydrogen at NASA's Stennis Space Center, through a simulated flight from start to landing. An earlier test in 2022 ran a turboprop engine on hydrogen at idle."
- "The turbine sees wetter gas: 2.6 times the water vapour for the same heat. That changes heat transfer to the blades and how coatings age."
- "The fuel arrives at −253 °C and must be warmed and pumped. That is the next lesson."

"WAIT, REALLY?" card:

> *The carbon-free fuel still makes NOx, because NOx is made from air.*
> Nitrogen oxides form when air itself (four fifths nitrogen) gets hotter than about 1,800 K. Fuel does not need to contain any nitrogen. A stoichiometric hydrogen flame is hotter than a kerosene one, so a badly designed hydrogen burner makes more NOx, not less. A good one, burning lean in tiny short flames, makes much less.

**4. The maths [Grad]**

Step 1, the recipe. `2 H2 + O2 → 2 H2O`. By mass: 4 g of hydrogen take 32 g of oxygen and make 36 g of water. So 1 kg of hydrogen needs 8 kg of oxygen, which is 34.3 kg of air, and makes 9 kg of water. (Kerosene needs 14.7 kg of air per kg.)

Step 2, energy per kilogram of air. Hydrogen: 120 MJ/34.3 kg = 3.50 MJ per kg of air. Kerosene: 43/14.7 = 2.93. So: at the perfect mixture hydrogen releases 19% more heat into each kilogram of air, which is why its hottest flame is hotter.

Step 3, lean burning. Equivalence ratio `φ = (fuel/air)/(fuel/air at the perfect mixture)`. Flame temperature rises roughly in proportion to φ on the lean side. Kerosene flames go out below about φ = 0.5. Hydrogen keeps burning down to about φ = 0.1 to 0.2. So hydrogen can burn much leaner and therefore cooler.

Step 4, NOx. The thermal route's rate goes like `exp(−38,000/T)` times the time spent hot. At 2,400 K versus 1,900 K that is a factor of about 60. So: cut temperature (burn lean) and cut time (tiny flames).

Step 5, flashback. Near a wall the flow speed drops to zero, so the wall is where a flame can sneak upstream. The flame wins if the flow's wall gradient g (speed gained per metre from the wall) is less than a critical value: `g_c ≈ S_L²/(10·α)` (S_L: laminar flame speed; α: thermal diffusivity of the mixture). In a tube, `g ≈ 8·U/d`.

Worked example (8 mm premixer tube, 60 m/s, 800 K air, φ = 1):

1. Flow: g = 8 × 60/0.008 = 60,000 per second.
2. Kerosene: S_L = 0.38 × (800/300)^1.6 = 1.83 m/s; g_c = 1.83²/(10 × 2.2e−5) = 15,200. g > g_c: the flame stays out. Safe.
3. Hydrogen: S_L = 2.1 × 4.80 = 10.1 m/s; g_c = 10.1²/(10 × 3.5e−5) = 291,000. g < g_c: **flashback**. You would need 290 m/s in the tube to hold it out.

Step 6, the fuel swap. Same 43 MW of heat: 1.00 kg/s of kerosene or 0.358 kg/s of hydrogen. Out of the back: 3.16 kg/s of CO2 and 1.24 kg/s of water, or no CO2 and 3.20 kg/s of water.

**5. Try it [Int, harder Grad]**

"Keep the flame out of the injector." Three rounds on the stage with the same sliders as Interactive B. Round 1: kerosene at 800 K: "Find a flow speed that is safe." (anything above about 15 m/s; instant green tick). Round 2: hydrogen at 800 K, φ = 0.5: "Now hydrogen." The safe speed is about 17 m/s (S_L = 2.4 m/s, g_c = 16,500 per second); the tool computes the threshold live and shows the margin as the slider moves. Round 3: hydrogen at 800 K, φ = 1.0: no slider position is safe. The message: "You cannot win this one by flow speed. Change the idea." A new button appears, "Don't premix", which swaps to the micromix plate; the flashback light goes green permanently and the NOx readout drops. Harder: a typed question, "How much water leaves per second if the engine burns 0.5 kg/s of hydrogen?" (4.5 kg/s; accepted 4.4 to 4.6), and "What kerosene flow gives the same heat?" (1.40 kg/s).

(Builder note: Round 2's threshold comes from §6.8 with φ = 0.5: S_L = 0.5 × 4.80 = 2.40 m/s, g_c = 2.40²/(3.5e−4) = 16,460 1/s, so U_safe = g_c·d/8 = 16.5 m/s. Use the computed value; the copy should say "about 17 m/s".)

**6. Go deeper [Grad / PhD]**

- Why hydrogen flames misbehave: hydrogen diffuses much faster than heat (Lewis number well below 1 for lean mixtures), so lean flames wrinkle themselves (thermo-diffusive instability) and burn faster than laminar theory says. Turbulent flame speed correlations built for hydrocarbons under-predict.
- Thermoacoustics: a shorter, more compact flame responds to pressure waves at higher frequencies; combustors tuned for kerosene can sing in new modes.
- Autoignition in premix ducts at high pressure-ratio conditions; flame holding behind any step or wake.
- Emissions that remain: NOx, and water at altitude. More water but no soot may mean fewer, larger ice crystals and shorter-lived contrails; this is unsettled.
- Read: Lefebvre and Ballal, Gas Turbine Combustion, 3rd ed. (2010). Brewer, Hydrogen Aircraft Technology (1991). Lieuwen et al., "Fuel flexibility influences on premixed combustor blowout, flashback, autoignition, and stability", Journal of Engineering for Gas Turbines and Power (2008). Funke et al., "An overview on dry low NOx micromix combustor development for hydrogen-rich gas turbine applications", International Journal of Hydrogen Energy (2019).

**7. Check yourself**

Q1 [Beg]. What comes out when hydrogen burns in air?
- A. Water (and some NOx from the hot air), no CO2 ✔ "No carbon in, no carbon out."
- B. CO2 and water, like kerosene ✘ "CO2 needs carbon, and hydrogen has none."
- C. Nothing at all ✘ "The atoms have to go somewhere: they leave as water."
- D. Pure oxygen ✘ "Oxygen is consumed, not produced."

Q2 [Beg]. What is flashback?
- A. The flame travelling upstream into the injector because it burns faster than the mixture arrives ✔ "Flame speed beats flow speed, usually along the wall."
- B. The engine running backwards ✘ "The shaft keeps turning the same way; it is the flame that moves."
- C. Fuel freezing in the pipes ✘ "Nothing to do with freezing."
- D. A bright flash at ignition ✘ "That is just light-off."

Q3 [Int]. Why does a micromix combustor avoid flashback?
- A. Its holes are too small for hydrogen to pass ✘ "Hydrogen passes easily; it is the smallest molecule."
- B. Fuel and air are not mixed until the point where they burn, so there is no flammable mixture upstream ✔ "Nothing to burn back into."
- C. It burns kerosene instead ✘ "It is a hydrogen design."
- D. It runs cold ✘ "The flames are hot; they are just very short."

Q4 [Grad]. Why can a hydrogen engine still emit NOx?
- A. Hydrogen fuel contains nitrogen ✘ "It is pure H2."
- B. NOx forms from nitrogen and oxygen in the air at high flame temperatures ✔ "It depends on temperature and time, not on the fuel's composition."
- C. From the lubricating oil ✘ "Negligible."
- D. It cannot ✘ "It can, and stoichiometric hydrogen flames are hotter than kerosene ones."

Q5 [Grad]. Same heat release, hydrogen instead of kerosene. The mass of water in the exhaust is about…
- A. the same ✘ "Hydrogen has more hydrogen atoms per joule."
- B. 2.6 times more ✔ "9 kg per 120 MJ against 1.24 kg per 43 MJ."
- C. 9 times more ✘ "9 is the kg of water per kg of hydrogen, not the ratio per unit of heat."
- D. zero ✘ "Water is the main product."

Nudge: "The flame is tamed. Now the hard part: carrying the stuff."

---

### n7 · Cryogenic hydrogen systems

Level: Graduate · Scene B, pose `B.tank` · Builds on: h2 · One-line meaning: "Storing hydrogen as a liquid at −253 °C and getting it to the engine." · Analogy: "A super-cold flask holding liquid hydrogen at −253 °C."

**1. Hook [Beg]**

> H1: **The lightest fuel, and the bulkiest.**
> Analogy: Pack for a trip with a duvet instead of a brick. The duvet weighs almost nothing. It also fills the whole suitcase.
> Body: Per kilogram, hydrogen holds almost three times the energy of jet fuel. Wonderful. Per litre, even as a liquid colder than Pluto, it holds a quarter. So a hydrogen aircraft's fuel is light and enormous, and it must be kept at −253 °C, twenty degrees above absolute zero.

Stage: `B.tank`. Wing tanks glow straw (kerosene). Press "Swap to hydrogen": the wing tanks empty; a frosty cyan capsule grows in the aft cabin, pushing out seat rows one by one. Readouts: "Fuel mass ÷2.8", "Fuel volume ×4".

**2. Intuition [Beg → Int]**

> H1: **Where do you put a tank four times the size?**

Interactive A: slider "How far to fly" (300 to 2,000 km). Stage: for kerosene, the wing fills a little more. For hydrogen, the capsule lengthens and rows disappear. Readouts: "Kerosene 1,530 kg · 1.9 m³", "Hydrogen 548 kg · 7.7 m³", "Tank length 1.6 m (+ ends and insulation)", "Seat rows lost 3 of 13". (Fuel for 1,000 km from §6.5 including reserves; tank inner diameter 2.5 m; rows lost = ceil((L + 2t + 0.6)/0.8), with t the insulation thickness and 0.8 m the seat pitch.)

A toggle "Why not keep it in the wings?" reshapes the same volume into two thin slabs inside the wing: surface area jumps from 22 m² to about 75 m², the frost thickens, and the boil-off readout more than triples. Copy: "A thin flat tank is all skin. Heat gets in through skin. And a flat tank cannot hold pressure. So hydrogen wants a fat, round tank, and the only fat, round space on an aeroplane is the cabin."

> H1: **A flask that must never be left alone.**
> Body: However well you wrap it, some heat leaks in. The liquid answers by boiling. Gas builds up, pressure rises, and eventually you must vent it or use it. In flight the engines drink more than the tank boils. Parked overnight is the problem.

Interactive B: segmented control "Insulation: foam / aerogel / vacuum jacket" and slider "Thickness" (2 to 20 cm). Stage: the outer shell thickens; the vent line at the fin tip shows cyan beads in proportion to boil-off; frost dots fade as insulation improves. Readouts: "Heat leaking in 790 W", "Boil-off 6.4 kg per hour", "Lost per day parked 28%", and "Engines use in cruise about 180 kg per hour". With the vacuum jacket: 24 W, 0.2 kg/h, 0.8% per day. Physics: §6.11.

**3. In the engine [Int]**

> H1: **From −253 °C to flame in ten metres.**

Stage: `B.xray` with the hydrogen fuel system lit: tank → cryogenic pump (in the tank) → insulated line (cyan beads) → heat exchanger at the engine → combustor (or fuel cell, n8). Labels: "Pump: runs submerged in liquid hydrogen", "Vacuum-jacketed line", "Heat exchanger: the fuel is warmed by engine waste heat on its way in", "Vent mast at the fin tip: hydrogen is 14 times lighter than air and leaves upward".

Hotspot, "The fuel is also a fridge": "Warming each kilogram of hydrogen from liquid to room temperature soaks up about 4 MJ. An engine burning 0.3 kg/s has 1.2 MW of free cooling on tap: for oil, electronics, even the compressor air (remember n11)."

Status card: "Airbus's ZEROe programme began in 2020 aiming at a hydrogen airliner in 2035. In 2025 it said the technology and the airport hydrogen supply would not be ready. As of late 2026 the plan is a fuel-cell regional aircraft of about 80 seats and about 1,000 nautical miles, in the 2040s, after a 20-seat test aircraft."

"WAIT, REALLY?" card:

> *With today's tanks, hydrogen's weight advantage disappears.*
> Hydrogen carries 2.8 times the energy of kerosene per kilogram. But a flight-weight cryogenic tank today weighs roughly twice as much as the hydrogen inside it. Fuel plus tank comes out about as heavy as the kerosene you replaced, and four times the size. Rockets do far better (the tank is about a tenth of the fuel mass), but they are used once and emptied in minutes.

**4. The maths [Grad]**

Step 1, how much. Same energy: `m_H2 = m_kerosene × 43/120`. Volume: `V = m_H2/70.85`.

Step 2, the tank's weight. Gravimetric efficiency `η_g = m_H2/(m_H2 + m_tank)`: the share of the full tank's weight that is actually fuel. Today about 0.25 to 0.40 for aircraft concepts; targets 0.5 to 0.7.

Step 3, heat leak. Through insulation of conductivity k and thickness t over area A, with 268 K between outside and inside: `Q = k·A·ΔT/t`.

Step 4, boil-off. Each kilogram of liquid takes 446 kJ to boil: `ṁ = Q/446,000`.

Step 5, why big and round. A sphere's area-to-volume ratio is 6/D. Double the size and each litre has half the skin. Small tanks leak a bigger share. (This is also why hummingbirds eat all day and elephants do not.)

Worked example A, an A320-size mission (15 t of kerosene):

1. m_H2 = 15,000 × 43/120 = 5,375 kg.
2. V = 5,375/70.85 = 75.9 m³. The kerosene took 18.75 m³: ratio 4.05.
3. As a cylinder 3.6 m across: 7.45 m long. About eight seat rows of a single-aisle cabin.
4. Tank at η_g = 0.35: 5,375 × (1/0.35 − 1) = 9,980 kg. Fuel + tank = 15,355 kg: as heavy as the kerosene.
5. At η_g = 0.60: tank 3,580 kg, total 8,955 kg: 40% lighter than kerosene. Tank technology decides everything.

Worked example B, heat (same tank, A = 105 m²):

1. Foam, k = 0.02 W/m·K, 15 cm: Q = 0.02 × 105 × 268/0.15 = 3,750 W. Boil-off 30 kg/h: 13.5% a day.
2. Vacuum jacket with multilayer foil, k_eff = 0.0002, 5 cm: Q = 113 W. Boil-off 0.9 kg/h: 0.4% a day.

**5. Try it [Int, harder Grad]**

"Design the tank." Stage + sliders: range, insulation type and thickness, tank gravimetric efficiency (0.2 to 0.7). Three lights: "Fits: lose no more than 3 seat rows", "Keeps: lose less than 2% a day parked", "Pays: fuel + tank lighter than the kerosene it replaces" (needs η_g above about 0.36, which is 43/120). Feedback names the failing light and why ("At 1,800 km the tank needs 5 rows."). When all three are green: "You have just rediscovered why hydrogen programmes aim at regional aircraft first." Harder: typed calculation of boil-off for a given tank (numbers randomised from a small set; worked solution behind "Show solution").

**6. Go deeper [Grad / PhD]**

- Tank architecture: integral (the tank is fuselage structure) or non-integral; metallic or composite (hydrogen permeation and microcracking in composites at 20 K); foam, vacuum multilayer, or vapour-cooled shields; sloshing and stratification; pressure cycling fatigue.
- Hydrogen embrittlement of metals and seal behaviour at 20 K; leak detection for an odourless, invisible gas with a nearly invisible flame.
- System dynamics: pump cavitation margins in a boiling liquid, two-phase flow in lines during chill-down, heat-exchanger icing on the air side, transient matching of fuel heating to engine throttle.
- Aircraft-level effect: the bigger fuselage adds wetted area and weight; studies find energy use per seat rises about 10 to 30% compared with kerosene at the same technology level, while in-flight CO2 falls to zero. Whether the climate wins depends on how the hydrogen is made.
- Read: Brewer, Hydrogen Aircraft Technology (1991). Mital et al., "Review of current state of the art and key design issues with potential solutions for liquid hydrogen cryogenic storage tank structures for aircraft applications", NASA/TM-2006-214346 (2006). Verstraete, "Long range transport aircraft using hydrogen fuel", International Journal of Hydrogen Energy (2013). Adler and Martins, "Hydrogen-powered aircraft: fundamental concepts, key technologies, and environmental impacts", Progress in Aerospace Sciences (2023).

**7. Check yourself**

Q1 [Beg]. Compared with jet fuel holding the same energy, liquid hydrogen is…
- A. heavier and smaller ✘ "The other way round on both counts."
- B. lighter and much bulkier ✔ "About a third of the mass and four times the volume."
- C. lighter and smaller ✘ "If only. Its density is very low even as a liquid."
- D. the same ✘ "Its energy per kilogram and per litre are both very different."

Q2 [Beg]. Why must liquid hydrogen tanks be so well insulated?
- A. Hydrogen is corrosive ✘ "It is not corrosive in the usual sense."
- B. It boils at −253 °C, so any heat leaking in turns liquid to gas ✔ "Everything around it is at least 250 degrees warmer."
- C. To keep the cabin warm ✘ "The insulation protects the fuel, not the passengers."
- D. To stop it freezing solid ✘ "The problem is boiling, not freezing."

Q3 [Int]. Why not store it in the wings like kerosene?
- A. Wings are too far from the engines ✘ "Wing tanks feed wing engines very conveniently."
- B. Thin, flat tanks have a lot of surface for their volume (more heat leak) and hold pressure badly ✔ "Cryogenic tanks want to be fat and round."
- C. Hydrogen is too heavy for wings ✘ "It is very light."
- D. Regulations forbid fuel in wings ✘ "Kerosene has lived there for a century."

Q4 [Grad]. A tank holds 500 kg of hydrogen and has gravimetric efficiency 0.25. The empty tank weighs…
- A. 125 kg ✘ "That would be efficiency 0.8."
- B. 500 kg ✘ "That would be efficiency 0.5."
- C. 1,500 kg ✔ "500 × (1/0.25 − 1) = 1,500 kg: three times the fuel."
- D. 2,000 kg ✘ "2,000 kg is the full tank: fuel plus tank."

Q5 [Grad]. Heat leak into a tank is 892 W. Boil-off is about…
- A. 0.002 kg/h ✘ "That is kg per second."
- B. 7.2 kg/h ✔ "892/446,000 = 0.002 kg/s = 7.2 kg/h."
- C. 72 kg/h ✘ "Ten times too much."
- D. 400 kg/h ✘ "That would need about 50 kW."

Nudge: "Hydrogen on board. You can burn it. Or you can do something stranger: make electricity from it without any flame at all."

---

### n8 · Fuel cells

Level: Graduate · Scene G, pose `G.stack` · Builds on: b2, n5 · One-line meaning: "Making electricity directly from hydrogen and air, with no flame and no moving parts." · Analogy: "A battery you refuel instead of recharge."

**1. Hook [Beg]**

> H1: **Burning, without the fire.**
> Analogy: Water falling over a cliff makes noise and spray. Send the same water through a water wheel on the way down and it does work. Same drop, different path.
> Body: Hydrogen and oxygen badly want to become water. In a flame they do it in a rush and you get heat. A fuel cell makes them do it through a detour: the electrons have to walk round a wire to get to the other side. Electrons walking round a wire is an electric current. You get electricity directly, quietly, at 80 °C.

Stage: Scene G, the stack closed, a violet wire loop to a small spinning motor, water dots dripping from the outlet.

**2. Intuition [Beg → Int]**

> H1: **One wall, two doors.**
> Body: Open one cell. On the left, hydrogen. In the middle, a plastic sheet thinner than paper, the membrane. It has a peculiar rule: hydrogen's protons may pass, its electrons may not. So each hydrogen atom splits. The proton goes through the wall. The electron takes the long way round, through your motor. On the far side they meet oxygen and become water.

Interactive A: "Explode" opens one cell (pose `G.cell`). A "Step" control walks through four stages with highlights: (1) hydrogen arrives (cyan beads), (2) it splits at the catalyst, (3) protons cross (white dots) while electrons go round the wire (violet dashes), (4) water forms and leaves. A slider "Current drawn" speeds everything up.

> H1: **Ask for more, get less per atom.**
> Body: Each cell gives about 1 volt at best. Draw more current and the voltage sags: the reactions and the membrane cannot keep up. Voltage is efficiency here. So a fuel cell is most efficient when you ask the least of it, exactly the opposite of a jet engine, which is happiest working hard.

Interactive B (canvas + stage): the polarisation curve (cell voltage against current density, §6.7) with a draggable orange point. A second curve, power density, rises to a peak then falls. Readouts: "Cell voltage 0.70 V", "Efficiency 56%", "Power 0.63 W per cm²", "Heat per kW of electricity 0.79 kW". On the stage the radiator slab behind the stack grows with heat; the water dots speed up with current.

**3. In the engine [Int]**

> H1: **The stack is the easy part.**

Stage: Scene B (`B.xray`) in fuel-cell mode: LH2 tank (cyan) → heat exchanger → stacks in the nacelles → inverter → motor → propeller; plus an air compressor on each stack and a large radiator under each nacelle. Labels: "Air compressor: the air at altitude is too thin, so the fuel cell needs its own turbocharger", "Radiator: all the waste heat leaves here", "Humidifier: the membrane must stay damp", "Water out: about 9 kg per kg of hydrogen".

Status cards: "ZeroAvia has flown a 600 kW fuel-cell power train on a 19-seat testbed and in 2026 received FAA special conditions for its electric engine; after halving its workforce it now aims to certify the fuel-cell system in 2027 and the whole power train up to two years later." "Airbus's revised ZEROe concept (2026) is a fuel-cell aircraft of about 80 seats."

"WAIT, REALLY?" card:

> *A fuel cell wastes less heat than a jet engine and is far harder to cool.*
> A turbine throws its waste heat out of the tailpipe at 500 °C, for free. A fuel cell's waste heat sits at 80 °C and must be pushed out through radiators into air that may be 30 °C on a hot runway. A megawatt fuel-cell system needs to reject about 800 kW through something like 8 to 10 m² of radiator face. The radiator's drag and weight can cost as much as the stack.

**4. The maths [Grad]**

Step 1, the ideal voltage. The reaction releases 237.1 kJ of usable (Gibbs) energy per mole of hydrogen, carried by 2 moles of electrons: `E = ΔG/(2F) = 237,100/(2 × 96,485) = 1.229 V`.

Step 2, efficiency is voltage. If all the fuel's heating value (241.8 kJ/mol, lower heating value) became electricity, the cell would show 1.254 V. So `η = V_cell/1.254`.

Step 3, the real curve: `V(i) = 1.229 − activation − ohmic − transport` with the fits in §6.7. Activation: the reaction needs a push (dominant at low current). Ohmic: the membrane resists protons (a straight slope). Transport: at high current oxygen cannot reach the catalyst fast enough (the cliff).

Step 4, hydrogen use, by counting electrons: `ṁ_H2 = P/(V_cell × 2F) × 0.002016 kg/mol`.

Step 5, heat: `Q = P × (1.254 − V_cell)/V_cell`.

Worked example, 1 MW of electricity at 0.70 V per cell:

1. From the curve, 0.70 V happens at about 0.9 A/cm². Power density 0.63 W/cm².
2. Active area: 1,000,000/0.63 = 1.59 million cm² = 159 m² of membrane (about 4,000 cells of 400 cm²).
3. Hydrogen: 1,000,000/(0.70 × 192,970) × 0.002016 = 14.9 g/s = 54 kg per hour.
4. Efficiency: 0.70/1.254 = 56%. Check: 14.9 g/s × 120 MJ/kg = 1.79 MW in, 1 MW out. ✓.
5. Heat: 1 MW × 0.554/0.70 = 0.79 MW, at 80 °C.
6. After the compressor and pumps take their 12%: 880 kW net, system efficiency 49%.

So: better than a small turbine's 30 to 35%, and with no CO2 and no NOx. The bill arrives as radiators, compressors and a tank.

**5. Try it [Int, harder Grad]**

"Pick the operating point." Sheet tool. One slider: design cell voltage (0.55 to 0.85 V). For 1 MW of stack output and a flight time (segmented: 1 h / 2 h / 6 h), the tool computes and stacks four masses in a bar: stack (2.2 kg per m² of active area), cooling system (0.25 kg per kW of heat), hydrogen, and tank (η_g = 0.35). Predict first: "For the lightest system on a 2-hour flight, run the cells at…" → "maximum power (low voltage)" / "somewhere in between" ✔ / "maximum efficiency (high voltage)". The learner drags to the minimum (about 0.69 V and 850 kg for 2 h in this model); then switches to 6 h and finds the optimum has moved to higher voltage (a bigger, more efficient stack pays for itself in fuel and tank). Feedback: "Heavier by 34 kg: your stack is bigger than the fuel it saves." Harder: typed, "How much hydrogen does 2 MW at 0.65 V use per hour?" (115.7 kg; accepted 113 to 118).

**6. Go deeper [Grad / PhD]**

- Types: low-temperature PEM (80 °C: quick to start, needs pure hydrogen and liquid water management), high-temperature PEM (160 to 200 °C: easier cooling because the heat is hotter, lower power density, shorter life so far), solid oxide (600 to 900 °C: can share a cycle with a gas turbine and tolerate other fuels, heavy, slow to start, thermal-cycling limits).
- System design at altitude: compressor work against cathode pressure, water balance, freeze start, hybridising with a buffer battery for take-off peaks, degradation (platinum dissolution, membrane thinning) under load cycling.
- Thermal management: ram-air radiator design using the Meredith effect (a well-ducted radiator can recover part of its drag as thrust), using the liquid-hydrogen heat sink, or raising stack temperature.
- Specific power: stacks around 3 to 5 kW/kg; complete systems around 1 to 2 kW/kg today. The whole chain (tank, stack, cooling, motor) against a turboprop is the n13 question.
- Read: O'Hayre, Cha, Colella and Prinz, Fuel Cell Fundamentals, 3rd ed. (2016). Larminie and Dicks, Fuel Cell Systems Explained, 2nd ed. (2003). Kadyk et al., "Analysis and design of fuel cell systems for aviation", Energies (2018). Adler and Martins, "Hydrogen-powered aircraft: fundamental concepts, key technologies, and environmental impacts", Progress in Aerospace Sciences (2023).

**7. Check yourself**

Q1 [Beg]. What does a fuel cell make?
- A. Electricity, water and heat, directly from hydrogen and oxygen ✔ "No flame, no moving parts in the cell itself."
- B. Hydrogen from water ✘ "That is an electrolyser: a fuel cell run backwards."
- C. Thrust from a hot jet ✘ "It makes electricity; a motor and propeller make the thrust."
- D. Stored charge, like a battery ✘ "It converts fuel continuously; it stores nothing."

Q2 [Beg]. What does the membrane do?
- A. Lets protons through but forces electrons round the outside wire ✔ "That detour is the electric current."
- B. Burns the hydrogen ✘ "Nothing burns."
- C. Filters dust out of the air ✘ "It is an electrolyte, not a filter."
- D. Stores hydrogen ✘ "Storage is the tank's job."

Q3 [Int]. Draw more current from a cell and its efficiency…
- A. rises ✘ "Voltage sags as current rises, and efficiency is voltage."
- B. falls ✔ "Losses grow with current. Peak efficiency is at light load."
- C. stays the same ✘ "The polarisation curve slopes downward."
- D. becomes more than 100% ✘ "Never."

Q4 [Grad]. A cell runs at 0.627 V. Its efficiency (lower heating value) and heat per kW of electricity are about…
- A. 63% and 0.37 kW ✘ "Efficiency is V/1.254, not V/1."
- B. 50% and 1.0 kW ✔ "0.627/1.254 = 0.50; heat = (1.254 − 0.627)/0.627 = 1.0."
- C. 50% and 0.5 kW ✘ "At 50% efficiency, heat equals electrical output."
- D. 80% and 0.25 kW ✘ "That would need about 1.0 V under load."

Q5 [Grad]. Why is cooling harder for a fuel cell than for a gas turbine of the same power?
- A. It makes more waste heat ✘ "It makes less: it is more efficient."
- B. Its waste heat is at low temperature and must leave through radiators, not out of an exhaust ✔ "A small temperature difference to the outside air needs a large radiator."
- C. Hydrogen is a poor coolant ✘ "It is an excellent one."
- D. Fuel cells cannot get warm ✘ "They run at about 80 °C and must be held there."

Nudge: "Three levers, all pulled. Now the frontier: change the fire itself."

---
### n9 · Pressure-gain & detonation combustion

Level: PhD / research · Scene C, pose `C.ring` · Builds on: b5, t9 · One-line meaning: "Burning fuel with a supersonic shock-flame, so that combustion raises the pressure instead of losing it." · Analogy: "A chain of tiny explosions chasing each other round a ring."

**1. Hook [Beg]**

> H1: **A flame that arrives before its own sound.**
> Analogy: A stadium wave. Nobody runs round the stadium, yet the wave does, lap after lap, fed by the people standing up in front of it.
> Body: A candle flame creeps forward at less than a metre a second. There is a second way for fuel to burn. Hit the mixture with a shock wave strong enough to light it, and the burning keeps the shock going. Shock and flame lock together and travel at about two kilometres a second. That is a detonation. Now bend the tube into a ring and let it chase its own tail.

Stage: Scene C, one bright front racing round the ring. Readout: "Slowed down 20,000 times", "Real speed about 1,900 m/s", "Laps per second about 4,200".

**2. Intuition [Beg → Int]**

> H1: **Two ways to burn. One of them squeezes.**

Interactive A, "Slow fire, fast fire" (canvas, two tubes): press "Light". In the top tube a soft orange front (a deflagration: ordinary burning) moves at walking pace; a pressure trace under it stays flat and dips slightly. In the bottom tube a white front (a detonation) crosses instantly; its pressure trace jumps to about 15 times and then falls away. A "Slow motion" button replays the bottom tube showing the two parts glued together: the shock in front (pressure jumps, gas heats up), the flame a hair behind (lit by that heat), and the push from the flame holding the shock up. Copy: "In ordinary burning, the hot gas is free to spread out, so pressure does not rise; in a real engine burner it falls about 5%. In a detonation the gas burns before it has time to move out of the way. It is trapped by its own speed. So the pressure goes up."

> H1: **Feed it from below and it never stops.**

Interactive B (stage): slider "Feed pressure" (how hard fuel and air are pushed in) and stepper "Waves" (1, 2, 3). Stage: fresh mixture (cyan-blue) rises from the injector plate in a wedge behind each wave; the next wave eats it. Higher feed pressure → taller wedge → taller front. More waves → shorter wedges, higher frequency. Button "Unroll the ring" flattens the annulus into the classic picture with five direct labels: "Fresh mixture", "Detonation front", "Burned gas, high pressure", "Trailing shock", "Exhaust leaves upward, spinning". Readouts: "Wave speed 1,970 m/s", "Frequency 4,180 Hz", "Peak pressure about 15× the feed" (hydrogen–air; kerosene–air about 1,800 m/s). Under reduced motion: a still frame, with a "Step 1/8 lap" button.

**3. In the engine [Int]**

> H1: **A burner with no moving parts that acts like a compressor stage.**

Stage: `C.ring` with labels: "Injector plate: must refill in a ten-thousandth of a second", "Outer wall: the hottest, hardest-working wall in propulsion", "No valves, no spark after the first".

Where it could go, three cards:

- "Inside a jet engine, replacing the burner: the pressure gain would let the compressor be smaller or the cycle more efficient. Hardest case: the turbine downstream would see pulsing, swirling, shock-laden flow."
- "In ramjets and missiles: shorter, lighter burners. In 2025 GE Aerospace ran two rotating-detonation ramjets, including a dual-mode ramjet for high-speed aircraft, with three times the airflow of earlier demonstrators; in early 2026 GE and Lockheed Martin ground-tested a liquid-fuelled one."
- "In rockets: NASA ran a 3D-printed rotating detonation rocket combustor for 251 seconds at more than 5,800 lbf (about 26 kN). In May 2025 Venus Aerospace flew one on a small rocket from Spaceport America, the first flight of a high-thrust engine of this kind."

"WAIT, REALLY?" card:

> *An ordinary burner loses pressure. This one makes it, with no blades.*
> Every jet engine today pays a pressure toll in the combustor, about 4 to 6%. A detonation is its own compressor: the shock at its front squeezes the gas before it burns. On paper that is worth 5 to 15% in fuel for a low-pressure-ratio engine. On test stands, the net gain measured after injector losses is still close to zero. Closing that gap is the research.

**4. The maths [PhD]**

Step 1, the ordinary (Brayton) cycle adds heat at constant pressure. Ideal efficiency: `η_B = 1 − 1/τ`, with τ = T2/T1 the temperature ratio of the compression.

Step 2, add the same heat at constant volume instead (the Humphrey cycle, a simple stand-in for detonation). The gas cannot expand while it burns, so its pressure rises with its temperature. `η_H = 1 − γ·(1/τ)·(λ^(1/γ) − 1)/(λ − 1)`, with λ = T3/T2 the temperature ratio across the burn.

In words: the constant-volume cycle expands from a higher pressure, so it throws away cooler exhaust for the same heat in.

Worked example (inlet 288 K; heat that would raise the gas 1,200 K at constant pressure raises it 1.4 × 1,200 = 1,680 K at constant volume):

1. Compressor pressure ratio 11.3 (τ = 2.0): T2 = 576 K. λ = (576 + 1,680)/576 = 3.92.
2. η_B = 1 − 1/2 = 0.500.
3. η_H = 1 − 1.4 × 0.5 × (3.92^0.714 − 1)/(3.92 − 1) = 1 − 0.7 × 1.652/2.917 = 0.604.
4. Ten points better. Now τ = 3.0 (pressure ratio 47): η_B = 0.667, η_H = 0.721. Only five points.

So: **pressure gain helps most where the compressor is weakest**: small engines, ramjets, rockets. A pressure-ratio-50 turbofan gains less and risks more.

Step 3, how fast is the wave? For a strong detonation the Chapman–Jouguet speed is roughly `D ≈ √(2·(γ² − 1)·q)`, q = heat released per kg of mixture. Hydrogen–air: q = 3.4 MJ/kg, γ = 1.2: D ≈ 1,730 m/s (detailed chemistry: about 1,970 m/s). So: wave speed is set by the fuel's energy, not by the engine.

Step 4, frequency. `f = n·D/(π·d)`. One wave in a 15 cm ring at 1,970 m/s: 4,180 Hz. The turbine behind it would feel a hammer 4,000 times a second.

**5. Try it [Int, harder PhD]**

"Where does pressure gain pay?" Sheet tool: slider "Compressor pressure ratio" (1 to 50) with two efficiency curves (constant pressure, constant volume) and the gap between them shaded. Predict first: "Pressure gain helps most in…" → "a big airliner engine with pressure ratio 50" / "a small engine or ramjet with low pressure ratio" ✔ / "the same everywhere". Drag to find where the gap is 10 points (pressure ratio about 11) and where it is 5 (about 47). Then a typed question: "A 10 cm ring runs two waves at 1,800 m/s. What frequency does the wall feel?" (11,460 Hz; accepted 11,000 to 11,900). Harder: a slider "Injector pressure loss" (0 to 40%) subtracts from the gain and shows the break-even: with these numbers, a constant-volume burner behind a pressure-ratio-11 compressor needs injector loss below about 25% of feed pressure to beat a constant-pressure burner with 5% loss (computed by reducing the effective expansion pressure; show the two efficiencies crossing).

(Builder note for the harder variant: model injector loss by multiplying the Humphrey cycle's peak pressure by (1 − loss), i.e. expand from p3·(1 − loss). T4 = T3·(p1/(p3·(1 − loss)))^((γ−1)/γ), η = 1 − c_p·(T4 − T1)/(c_v·(T3 − T2)). Compare with Brayton expanding from p2·0.95. Report the crossing the code finds rather than hard-coding 25%.)

**6. Go deeper [PhD]**

- Real detonations are not flat fronts: they have a cellular structure of transverse waves; the cell size λ_c sets the smallest channel that can hold a wave (roughly, channel width above about a third of λ_c, ring circumference tens of λ_c). Kerosene–air cells are much larger than hydrogen–air cells, which is why liquid-fuelled air-breathing rotating detonation is hard.
- Losses that eat the gain: deflagration of fresh mixture on contact with hot products before the wave arrives ("parasitic combustion"), incomplete mixing, backflow into the injectors, the oblique shock.
- Measuring pressure gain is itself an open problem: the flow is unsteady and non-uniform, so "what single pressure would give the same thrust?" (equivalent available pressure) is used instead of a probe reading.
- Turbine integration: efficiency of a turbine in periodic, supersonic, swirling inflow; diffusers and "detonation-to-turbine" transition ducts; heat loads several times those of conventional liners.
- Wave dynamics: why does the number of waves jump, why do they sometimes counter-rotate, how to lock a mode.
- Read: Kailasanath, "Review of propulsion applications of detonation waves", AIAA Journal (2000). Heiser and Pratt, "Thermodynamic cycle analysis of pulse detonation engines", Journal of Propulsion and Power (2002). Wolański, "Detonative propulsion", Proceedings of the Combustion Institute (2013). Rankin et al., "Overview of performance, application, and analysis of rotating detonation engine technologies", Journal of Propulsion and Power (2017). Anand and Gutmark, "Rotating detonation combustors and their similarities to rocket instabilities", Progress in Energy and Combustion Science (2019).

**7. Check yourself**

Q1 [Beg]. What is a detonation?
- A. A flame locked to a shock wave, travelling faster than sound ✔ "The shock lights the mixture; the burning drives the shock."
- B. A very large ordinary flame ✘ "Size is not the difference. Speed and pressure are."
- C. A flame with no oxygen ✘ "It needs fuel and oxidiser like any flame."
- D. An engine failure ✘ "In these engines it is the intended way to burn."

Q2 [Beg]. In a rotating detonation engine, what goes round the ring?
- A. The wave. The gas mostly flows straight through ✔ "Like a stadium wave: the pattern travels, the people do not."
- B. A spinning rotor ✘ "There are no moving parts."
- C. The fuel injectors ✘ "They are fixed in the base plate."
- D. The whole engine ✘ "It sits still."

Q3 [Int]. Compared with an ordinary jet-engine burner, an ideal detonation burner…
- A. loses more pressure ✘ "The opposite is the whole point."
- B. raises the pressure of the gas instead of losing about 5% ✔ "The gas burns before it can expand out of the way."
- C. needs no fuel ✘ "It burns fuel like any burner."
- D. runs cold ✘ "It is hotter and harsher on its walls."

Q4 [PhD]. Constant-volume heat addition improves ideal efficiency by about 10 points at pressure ratio 11 and about 5 points at pressure ratio 47. Why does the benefit shrink?
- A. Detonations are slower at high pressure ✘ "Wave speed is set mainly by the mixture's energy."
- B. With more pre-compression, the temperature ratio across the burn is smaller, so the extra pressure rise from burning at constant volume is a smaller share of the total ✔ "λ falls as T2 rises; the cycle is already close to its limit."
- C. The compressor consumes the gain ✘ "The comparison is at the same compression."
- D. Fuel runs out ✘ "Heat input is the same in both."

Q5 [PhD]. Why is net pressure gain so hard to demonstrate on a test stand?
- A. Pressure sensors cannot survive ✘ "They are a challenge, but that is not the fundamental issue."
- B. Injectors must drop pressure to block backflow, and some mixture burns slowly before the wave arrives; both cancel the gain ✔ "Feed losses and parasitic deflagration are the two main thieves."
- C. Detonations do not raise pressure ✘ "They do, locally and strongly."
- D. The wave travels the wrong way ✘ "Direction does not matter for the cycle."

Nudge: "From the fastest flame to the fastest flight."

---

### n10 · Hypersonic & combined cycles

Level: PhD / research · Scene D, pose `D.side` · Builds on: a7, i2 · One-line meaning: "Engines for flight so fast that the air compresses itself, and how to switch between engine types on the way there." · Analogy: "Flying so fast that the air does all the squeezing for you."

**1. Hook [Beg]**

> H1: **At Mach 3, the sky is your compressor.**
> Analogy: Hold your hand out of a car window: the air pushes back. Double the speed and it pushes four times as hard.
> Body: A jet engine spends half its length squeezing air before it can burn fuel. But air that hits an inlet at three times the speed of sound has nowhere to go. It piles up and squeezes itself, about 30 times over. That is as much as a whole modern compressor, from a shaped hole with no moving parts.

Stage: Scene D at Mach 0.8, turbojet running. A large slider "Mach number" at 0.8. Readouts: "Ram squeeze ×1.5", "Air arrives at −29 °C".

**2. Intuition [Beg → Int]**

> H1: **One slider, four engines.**

Interactive: drag "Mach number" from 0 to 8. What changes on the stage:

| Mach | Stage | Caption line |
|---|---|---|
| 0 to 2.5 | Flap closes the lower duct. Turbojet spins and glows. Weak shocks appear on the ramps above Mach 1. | "Turbojet. Too slow for the air to squeeze itself, so a compressor does it." |
| 2.5 to 3.5 | Flap swings. Both ducts flow. The incoming streaks turn from blue to pale orange (the air itself is now hot). A warning chip: "Thrust pinch". | "Changeover. The turbojet is running out of temperature margin and the ramjet is only just waking up. The hardest minute of the flight." |
| 3.5 to 5.5 | Upper duct closed, turbojet dark ("cocooned"). Lower duct: shock train in the isolator, long flame. | "Ramjet. No moving parts. The inlet slows the air to subsonic, fuel burns, the nozzle speeds it up again." |
| above 5.5 | Shock train gone. Streaks stay fast through the burner; flame is a thin sheet far downstream. Incoming streaks glow orange-white. | "Scramjet. Slowing the air down would now make it too hot to gain anything by burning. So don't. Burn it while it is still supersonic. It is inside the engine for about a thousandth of a second." |

Readouts (from §6.10): "Ram squeeze ×30 (ideal ×37)", "Air arrives at 334 °C" (Mach 3) … "×271, 1,027 °C" (Mach 5). An instrument chart shows the four specific-impulse curves (specific impulse = seconds of thrust you get from a kilogram of fuel per kilogram of thrust: engine "miles per gallon") with the current Mach as a vertical orange line; the best engine at each Mach is the top curve.

Analogy shown at the scramjet stage (serif): "Like keeping a match alight in a hurricane, with a thousandth of a second to do it."

**3. In the engine [Int]**

> H1: **Two engines sharing one front door.**

Stage: `D.inlet`, labels: "Ramps: shock waves do the first squeeze", "Flap: sends air to the turbojet or past it", "Isolator: a buffer so the burner's pressure cannot push the shocks back out of the inlet (an 'unstart')", "Fuel struts", "The whole underside is the nozzle".

Cards:

- "Turbine-based combined cycle (a turbojet and a ramjet sharing an inlet and nozzle). Hermeus is developing one: its Quarterhorse Mk 2.1 aircraft went supersonic in 2026 and a later aircraft is planned to show the turbojet-to-ramjet handover in flight, around 2028."
- "Precooled engines: chill the incoming air so the turbomachinery survives to Mach 5. Reaction Engines built a precooler designed to take air from about 1,000 °C to about −150 °C in a twentieth of a second. The company went into administration in October 2024 after failing to raise new funding: a reminder that a brilliant component is not yet an engine, and an engine is not yet a business."
- "Rotating-detonation ramjets (n9) are being tested as a way to shorten the burner and start the ramjet at lower Mach, narrowing the thrust pinch."

A toggle "Precooler" on the stage adds the matrix in front of the turbojet; with it on, the turbojet stays alive to Mach 5 in the Try it.

"WAIT, REALLY?" card:

> *At Mach 3.2, the SR-71's engines made less than a fifth of its thrust.*
> By its designers' own account, about 54% of the push came from the inlet, about 28% from the exhaust ejector, and only about 18% from the turbojet in the middle. At high Mach the "engine" is the whole shaped duct. The machinery inside is almost a passenger.

**4. The maths [PhD]**

Step 1, stagnation temperature: the temperature air reaches when you stop it. `T_t = T·(1 + ((γ−1)/2)·M²) = T·(1 + 0.2·M²)`. At 216.65 K outside: Mach 3 → 607 K (334 °C); Mach 5 → 1,300 K; Mach 6 → 1,777 K.

Step 2, ideal ram pressure ratio: `p_t/p = (1 + 0.2·M²)^3.5`. Mach 3 → 36.7. Mach 5 → 529.

Step 3, shocks take a cut. A standard estimate of inlet pressure recovery: `1 − 0.075·(M − 1)^1.35` for Mach 1 to 5. Mach 3 → 0.81, so the real squeeze is 36.7 × 0.81 = 29.7.

Step 4, the ideal ramjet's thermal efficiency is the Brayton formula with ram compression: `η = 1 − T/T_t = 1 − 1/(1 + 0.2·M²)`. Mach 0.8 → 11%. Mach 2 → 44%. Mach 3 → 64%. Mach 5 → 83%. So: a ramjet is useless when slow and superb when fast, and it cannot start itself. Something else must get it to speed. Hence combined cycles.

Step 5, why turbojets fade. Worked example at Mach 3 with a pressure-ratio-10 compressor (efficiency 0.85): compressor exit `T_t3 = 607 × (1 + (10^0.286 − 1)/0.85) = 1,270 K`. If the turbine can take 1,900 K, the burner may add only 630 K, against about 1,150 K at subsonic cruise. Thrust per kg of air falls while drag and heat climb. By Mach 3.5 to 4 there is almost no room left to add fuel.

Step 6, why scramjets burn supersonic. At Mach 6 stopping the air gives 1,777 K before any fuel is added; at Mach 8, 2,990 K, where air starts to fall apart (dissociate) and soaks up the heat you add instead of expanding with it. Keep the flow at, say, Mach 2 to 3 inside the engine and static temperature stays workable.

**5. Try it [Int, harder PhD]**

"Fly the handover." Stage + the specific-impulse chart, now relabelled as thrust margin. The Mach slider is replaced by an "Accelerate" hold-button; Mach rises at a rate proportional to the current mode's thrust margin. The learner controls one thing: the mode switch (Turbojet / Both / Ramjet / Scramjet). Rules, shown as live gauges: the turbojet is allowed while compressor-inlet temperature T_t ≤ 700 K (Mach 3.3), or ≤ 1,300 K with the precooler on; the ramjet makes useful thrust only above Mach 2.3; the scramjet only above Mach 5. Switch too early: "The ramjet cannot make thrust yet. You are decelerating." Too late: "Compressor inlet at 720 K. Turbojet over temperature." Goal: reach Mach 6 without breaking a limit; time shown. Second run with the precooler on shows a far wider, easier handover window. Harder: typed, "At what Mach number does stagnation temperature reach 1,000 K?" (M = √((1,000/216.65 − 1)/0.2) = 4.25; accepted 4.2 to 4.3) and "What is the ideal ramjet efficiency there?" (78%).

**6. Go deeper [PhD]**

- Inlet operability: starting and unstart, shock-on-lip design Mach, boundary-layer bleed, variable geometry, the isolator's shock train length (Billig's correlation).
- Supersonic mixing and flame holding: residence time about 1 ms against ignition delays of the same order; cavities, struts, hydrogen's advantage; dual-mode operation with thermal choking and the ram-to-scram transition.
- Thermal protection and fuel as coolant: endothermic hydrocarbon fuels crack in the walls and absorb heat; the engine's cooling requirement can exceed the fuel flow needed for thrust.
- Airframe–engine integration is total: the forebody is the compressor, the afterbody is the nozzle, and thrust is a small difference between two huge forces. A 1% error in either is a large error in net thrust.
- Flown: X-43A (Mach 9.6, hydrogen, about 10 s of scramjet power, 2004), X-51A (Mach 5.1, hydrocarbon, 210 s, 2013). No air-breathing vehicle has yet done a turbine-to-scramjet flight from a runway.
- Read: Heiser and Pratt, Hypersonic Airbreathing Propulsion (1994). Curran and Murthy (eds.), Scramjet Propulsion (2000). Varvill and Bond, "A comparison of propulsion concepts for SSTO reusable launchers", Journal of the British Interplanetary Society (2003). Urzay, "Supersonic combustion in air-breathing propulsion systems for hypersonic flight", Annual Review of Fluid Mechanics (2018).

**7. Check yourself**

Q1 [Beg]. Why does a ramjet need no compressor?
- A. At high speed the incoming air squeezes itself as the inlet slows it down ✔ "Speed is traded for pressure."
- B. It carries compressed air in tanks ✘ "That would be a rocket-like system."
- C. It does not need pressure to work ✘ "It needs it; it just gets it for free."
- D. It has a hidden electric compressor ✘ "No moving parts at all."

Q2 [Beg]. Why can't a ramjet take off by itself?
- A. Standing still, there is no ram squeeze, so no useful thrust ✔ "Its efficiency is 1 − 1/(1 + 0.2·M²): about zero at low speed."
- B. It is too heavy ✘ "Ramjets are light."
- C. Runways are too short ✘ "The problem is physics, not runway."
- D. It burns the wrong fuel ✘ "It can burn ordinary jet fuel."

Q3 [Int]. What is different about a scramjet?
- A. The air stays supersonic all the way through, including where the fuel burns ✔ "Slowing it to subsonic at Mach 6+ would overheat it."
- B. It uses two fuels ✘ "One fuel."
- C. It has a bigger compressor ✘ "It has none."
- D. It only works in space ✘ "It needs air."

Q4 [PhD]. At Mach 5 and 216.65 K, stagnation temperature is…
- A. 433 K ✘ "That is roughly Mach 2.2."
- B. 1,300 K ✔ "216.65 × (1 + 0.2 × 25) = 216.65 × 6."
- C. 5,416 K ✘ "That is T × M². The formula has a factor 0.2 and a 1."
- D. 216.65 K ✘ "That is the static temperature of the air outside."

Q5 [PhD]. What is the "thrust pinch" in a turbine-based combined cycle?
- A. The nozzle is too narrow ✘ "It is not a geometric throat."
- B. Around Mach 2.5 to 3.5 the turbojet is fading and the ramjet is not yet strong, so spare thrust is smallest just where drag is high ✔ "Bridging it is the central design problem: bigger turbojet, precooling, or a ramjet that starts earlier."
- C. The fuel line is squeezed by heat ✘ "Not the meaning of the term."
- D. Shock waves pinch the airframe ✘ "Shocks are in the inlet by design."

Nudge: "You have met every lever and both frontiers. Last idea: how do engineers choose between them, when everything affects everything?"

---

### n13 · MDO & uncertainty quantification (capstone B)

Level: PhD / research · Scene A (`A.hero`) + contour map · Builds on: f13, c9, f7 · One-line meaning: "Optimising the engine and the aircraft together, and admitting what you don't know while you do it." · Analogy: "Designing the whole car at once instead of each part on its own." · Hands-on: "Couple your cycle model to an optimiser and find the minimum-fuel bypass ratio for a mission." (MDO = multidisciplinary design optimisation. UQ = uncertainty quantification.)

**1. Hook [Beg]**

> H1: **The best parts do not make the best machine.**
> Analogy: Ask five brilliant musicians each to play their best solo, all at once. You do not get the best song.
> Body: Give the fan team a free hand and they build a huge, superb fan. The nacelle team inherits a huge, draggy casing. The wing team has to lift it all. Each part is the best it can be and the aircraft burns more fuel than before. You saw this happen in the geared-fan lesson. The cure is to design everything at once, with one score that everyone shares.

Stage: Scene A; three ghost versions of the engine side by side for two seconds ("best fan", "best nacelle", "best weight"), then they merge into one.

**2. Intuition [Beg → Int]**

> H1: **A landscape with one lowest point. Find it.**

Interactive A (canvas contour map in the instruments, stage engine morphs live): axes bypass ratio (6 to 30) and fan pressure ratio (1.20 to 1.70). Colour = mission fuel from §6.4 (dark = low). The learner drags an orange dot. The stage engine takes that shape; readouts show "Mission fuel 7,448 kg", "vs best +0.7%", "Fan diameter 1.80 m". A hatched region is labelled "No engine here: the fan would take all the core's power". Toggle "Score: engine alone / whole aircraft": the valley slides from bypass ratio about 28 to about 13 before the learner's eyes. Button "Roll downhill": a ball starts at the learner's dot and follows the steepest slope to the minimum, leaving a dotted trail (this is gradient descent, shown not named until the maths).

> H1: **Now admit you might be wrong.**
> Analogy: Leaving for the airport, you do not plan for average traffic. You plan so that you still make the flight on a bad day.
> Body: That landscape was drawn from guesses: how much the nacelle drags, what the engine will weigh, how good the fan turns out. Each guess could be off. Shake them, and the landscape wobbles.

Interactive B: button "Shake the world". 400 small dots rain onto a histogram under the map: each is the mission fuel for the same design in a slightly different possible world (§6.4 distributions). Readouts: "Typical 7,399 kg", "Bad day (9 in 10 are better) 7,592 kg", "Spread ±157 kg". A switch "Design for: typical day / bad day" moves a second marker (hollow) to the design that minimises the bad-day fuel, near bypass ratio 12. Copy: "The cautious design uses a slightly smaller fan. It gives up almost nothing on a typical day and loses less when the drag or weight estimates turn out optimistic."

**3. In the engine [Int]**

> H1: **Everyone's output is someone else's input.**

Stage: Scene A with five translucent "discipline" tags attached to parts: "Cycle (how much fuel for how much power)" on the core, "Aerodynamics (how well the fan works)" on the fan, "Nacelle drag" on the nacelle, "Weight" on the pylon, "Mission (how much fuel for the trip)" floating above. Thin orange arrows run between them and pulse in sequence: bigger fan → more drag and weight → more thrust needed → more airflow → bigger fan. Caption: "This loop is why you cannot optimise one box at a time. Engineers call it a coupled system."

A "Diagram view" toggle shows the same thing as a tidy grid (a design structure matrix): disciplines on the diagonal, arrows as dots off the diagonal.

Card: "Real tools: NASA's open-source OpenMDAO framework and its pyCycle engine model do this with hundreds of variables, using exact derivatives so the optimiser knows which way is downhill in every direction at once. You will use both ideas in the notebook."

**4. The maths [PhD]**

Step 1, say what you want. `minimise f(x)` (mission fuel) `by varying x` (bypass ratio, fan pressure ratio) `subject to g(x) ≤ 0` (limits: the core jet must stay faster than flight speed; the fan must fit under the wing).

Step 2, the coupled analysis inside every evaluation. Fan diameter D depends on thrust F; thrust depends on drag and weight; those depend on D. Solve `F = F0 + k_n·(D(F)² − D_ref²) + m_ref·((D(F)/D_ref)^w − 1)·g/(L/D)` by repeating until F stops changing (fixed-point iteration). This inner loop is a multidisciplinary analysis.

Step 3, find downhill. The gradient ∇f points uphill; step the other way. Cost matters: finite differences need one extra analysis per variable; the adjoint method gets every derivative for about the cost of one more analysis, which is what makes thousand-variable problems possible.

Step 4, uncertainty. Replace the fixed guesses by distributions. Run N samples. `mean μ ≈ (1/N)·Σf_i`, `spread σ ≈ √(Σ(f_i − μ)²/(N − 1))`. The estimate of the mean is itself uncertain by `σ/√N`.

Step 5, robust design. Minimise a cautious score instead of the nominal one: `μ + k·σ`, or a percentile such as P90.

Worked example (numbers from §6.4):

1. Deterministic optimum: bypass ratio 13.25, FPR 1.44: 7,396 kg. Engine-only optimum: 28.5, 1.20; on the aircraft that design burns 7,940 kg, 7% worse.
2. Flatness: every bypass ratio from about 11 to 16.5 (each with its best FPR) is within 0.5% of the best.
3. Monte Carlo at the optimum, N = 400: μ = 7,399 kg, σ = 157 kg, P90 = 7,592 kg.
4. Standard error of that mean: 157/√400 = 8 kg.
5. Robust (min P90) design: about 12.0, 1.48: P90 = 7,583 kg. That is 9 kg better than the nominal design's P90.
6. Notice: 9 kg is about the size of the sampling error. To be sure the cautious design is really better, compare the two designs on the same 400 random worlds (common random numbers), so the noise cancels in the difference.

**5. Try it [Int → PhD]** (this is capstone B; full tool spec in §8.2)

Short version on this beat: (1) "Beat the optimiser": place the dot by hand, then press "Roll downhill" and see how close you were (score = kg above the optimum). (2) "Change the question": flip the score between engine alone and whole aircraft and write down both optima. (3) "Shake the world" at three designs and compare histograms. (4) "Design for a bad day": find the min-P90 design by hand within 5 kg of the tool's.

"WAIT, REALLY?" card (appears after step 1):

> *The best design sits on a plateau, and what you don't know is bigger than the plateau.*
> Any bypass ratio from 11 to 16 is within half a percent of the optimum. Yet a half-percent error in one assumption (the pressure lost in the bypass duct) moves the fuel bill by a full percent. Hunting the exact optimum is pointless. Knowing your uncertainties, and choosing a design that shrugs them off, is the real job.

**6. Go deeper [PhD]**

- Architectures: how to organise the coupled problem (monolithic MDF, IDF and SAND against distributed CO, BLISS, ATC), and why the monolithic ones with coupled adjoints usually win when derivatives are available.
- Derivatives: complex-step differentiation, algorithmic differentiation, the unified derivatives equation that underlies OpenMDAO's total-derivative solver.
- Uncertainty: aleatory (it really varies: weather, manufacturing scatter) against epistemic (we do not know yet: a new fan's efficiency); polynomial chaos and stochastic collocation as cheaper alternatives to Monte Carlo; multi-fidelity estimators; reliability-based design (probability of violating a constraint below a target) against robust design (insensitive objective).
- Global sensitivity (Sobol indices): which uncertainty deserves the next test campaign? In this module's toy model it is nacelle drag and duct loss, which is why open-fan programmes run so many wind-tunnel installation tests.
- Open problems: coupling high-fidelity CFD and structures into engine cycle optimisation at acceptable cost; optimising under uncertainty with hundreds of uncertain inputs; certification by analysis.
- Read: Martins and Ning, Engineering Design Optimization (2021; free online). Sobieszczanski-Sobieski and Haftka, "Multidisciplinary aerospace design optimization: survey of recent developments", Structural Optimization (1997). Gray et al., "OpenMDAO: an open-source framework for multidisciplinary design, analysis, and optimization", Structural and Multidisciplinary Optimization (2019). Hendricks and Gray, "pyCycle: a tool for efficient optimization of gas turbine engine cycles", Aerospace (2019). Yao et al., "Review of uncertainty-based multidisciplinary design optimization methods for aerospace vehicles", Progress in Aerospace Sciences (2011).

**7. Check yourself**

Q1 [Beg]. Why not just make every part as good as it can be on its own?
- A. Parts affect each other, so the best part can make the whole worse ✔ "A superb, huge fan brings a heavy, draggy casing with it."
- B. It would cost too much ✘ "Cost matters, but the physics is the deeper reason."
- C. Parts cannot be improved separately ✘ "They can; it just does not guarantee a better aircraft."
- D. Regulations forbid it ✘ "No."

Q2 [Beg]. "Designing for a bad day" means…
- A. choosing the design that still does well when your guesses turn out wrong ✔ "A slightly cautious design often costs almost nothing on a typical day."
- B. assuming everything will go perfectly ✘ "That is designing for the best day."
- C. flying only in bad weather ✘ "It is about uncertain assumptions, not the weather forecast."
- D. adding as much safety margin as possible ✘ "Margins cost fuel; the aim is the best trade, not the most margin."

Q3 [Int]. The engine-only optimum is at bypass ratio 28; the whole-aircraft optimum is at 13. Why the difference?
- A. The optimiser made an error ✘ "Both are correct answers to different questions."
- B. The engine-only score ignores nacelle drag and weight, which grow with fan size ✔ "Change the score and the valley moves."
- C. Bypass ratio 28 is impossible to build ✘ "Open fans go far beyond it."
- D. Fuel is cheaper at 13 ✘ "Price is not in this model."

Q4 [PhD]. You estimate a mean from 400 Monte Carlo samples with σ = 157 kg. The standard error of the mean is about…
- A. 157 kg ✘ "That is the spread of single samples, not of their average."
- B. 8 kg ✔ "σ/√N = 157/20."
- C. 0.4 kg ✘ "That would be σ/N."
- D. 3,140 kg ✘ "That is σ × √N."

Q5 [PhD]. Two designs' P90 values differ by 9 kg, with a sampling error of about 8 kg each. The best way to decide which is better without more samples is to…
- A. pick the one with the lower number ✘ "The difference is inside the noise."
- B. evaluate both designs on the same random samples and compare the differences ✔ "Common random numbers cancel most of the noise in a comparison."
- C. halve the number of samples ✘ "That increases the noise."
- D. remove the uncertain variables ✘ "Then you are no longer answering the question."

Nudge (finish card if all 13 are learned): "That is the whole map. Open the notebooks and do it for real, or go back to the knowledge tree."

---

## 8. Capstones

### 8.1 Capstone A: hybrid-electric regional aircraft trade study (n4)

**On the page** (opened from n4 beat 5 and from `#capstone-hybrid`). Sheet at its largest snap; stage shows Scene B parallel hybrid, with battery length, motor size and seat rows responding live.

Layout (wide): left column inputs, right column outputs; chart full width below. Phone: inputs, then a sticky one-line result ("Fuel −5.0% · CO2 +2.8% · MTOW +18%"), then the chart, then details.

Inputs:

| Control | Range | Default | Notes |
|---|---|---|---|
| Hybridisation of power φ | 0 to 100%, step 1 | 20% | "Share of cruise shaft power that is electric" |
| Battery pack specific energy | 150 to 800 Wh/kg, step 10 | 250 | Tick marks: "today about 200 to 250", "near-term cells in a pack about 400", "research 600+" |
| Mission range | 100 to 1,500 km, step 10 | 400 | |
| Payload | 2,000 to 5,300 kg, step 50 | 4,750 | Shown also as passengers (÷ 95) |
| Grid carbon intensity | 0 to 700 g/kWh | 250 | Tick marks: "wind/solar/nuclear", "EU average, about", "coal-heavy" |
| Switch: Right-size the turbine | off | | Labelled "assumption" |
| Advanced drawer | L/D 12 to 20; η_e 0.80 to 0.95; structural growth κ 0.2 to 0.5; motor kW/kg 3 to 15 | §6.5 defaults | Collapsed for Beginner/Intermediate |

Outputs (readouts with delta chips against the baseline, which is the same aircraft with φ = 0 at the same range and payload): trip fuel (kg and %), CO2 including charging (kg and %), take-off mass (kg and %), battery mass (kg, and "equal to N passengers"), battery energy (kWh), motor + inverter mass, cruise shaft power. If the model returns NO_SOLUTION: all outputs dim and a message: "This aircraft cannot exist. Every extra kilogram of battery needs more battery to carry it, and the sum never settles. Try a shorter range or a better battery."

Chart 1 (default), "Fuel against range": x = range 100 to 1,500 km; y = trip fuel (kg). Lines: baseline (ink), hybrid at the current settings (orange), with a pale orange band for battery ±50 Wh/kg. The crossover is marked with a vertical dashed line and a label "Crossover: 520 km". Left of it the gap is shaded green-tinted "hybrid saves fuel"; right of it grey "hybrid costs fuel". The current range is a draggable vertical handle (dragging it moves the range slider). Where the hybrid has no solution the orange line ends in a small ✕ labelled "cannot close".

Chart 2 (tab), "Where the weight went": stacked bar for baseline and hybrid: empty mass, structural growth, payload, trip fuel, reserve, battery, motors.

Chart 3 (tab), "What the grid decides": CO2 change (%) against grid intensity for the current design; the zero crossing is labelled (for the default design, "Break-even grid: about 160 g/kWh").

"Show the model" drawer: the equations of §6.5 in the equation-block style, with the derivation in five steps (as n4 maths) and the parameter table.

Guided tasks (ticked automatically, saved in `jet-m12-try`): the four questions in n4 beat 5, then two open ones with a free-text box that is not graded: "Which single assumption would you most want to measure before trusting this result?" and "Sketch a mission where the hybrid clearly wins."

**Notebook `exercises/hybrid_trade_study.ipynb`** (Python 3, numpy, matplotlib, scipy only).

| Section | Content |
|---|---|
| 0. Read me | Goal, time (about 90 minutes), what you should know first (c9 mission analysis and the Breguet range equation, n5, n4). Link back to the page. |
| 1. Baseline | Implement `cruise_power(m)`, the Breguet integration, reserves. Task 1: reproduce baseline trip fuel 369 kg and take-off mass 16,688 kg at 400 km (assert within 0.5%). |
| 2. Add the battery | Derive (markdown, step by step) the hybrid range relation with constant power split. Implement `hybrid(phi, e_b, R_km, payload, grid)`. Task 2: reproduce the eight test rows of §6.5. |
| 3. Closing the loop | Fixed-point iteration, relaxation, divergence. Task 3: plot take-off mass against iteration for a converging and a diverging case; explain the "no solution" physically. Extension: derive the closed-form limit (the denominator `1 − κ − (battery + fuel + motor mass per kg of take-off mass)` going to zero). |
| 4. The crossover | Task 4: use `scipy.optimize.brentq` on `fuel_hybrid − fuel_baseline` to find the crossover range for e_b from 150 to 800 Wh/kg and φ from 0.1 to 0.5. Plot. Discover that it is nearly independent of φ and nearly linear in e_b (about 2 km per Wh/kg). Task 5: explain why with a first-order argument (worked solution: per kg of battery, fuel replaced ∝ e_b·R-independent energy, fuel cost of carrying it ∝ R, so break-even R ∝ e_b). |
| 5. Carbon, honestly | Add grid intensity. Task 6: contour plot of CO2 change over (range, grid intensity) at 250 and 500 Wh/kg. |
| 6. Sizing a parallel hybrid (the tree's hands-on task) | Size motor and turbine from a take-off/climb/cruise power profile (the "Share the load" model: take-off 3,700 kW for 2 min, climb 85% for 15 min, cruise 45%). Task 7: choose turbine size 60 to 100%; compute battery energy and mass for the boost; apply a part-load efficiency curve for the turbine, `PSFC(load) = 0.279·(1 + 0.60·(1 − load)²)` kg/kWh (0.279 at full load, 0.330 at 45% load); find the turbine size that minimises block fuel at 400 km. Compare with the cruise-hybrid result. |
| 7. Sensitivity | Task 8: one-at-a-time tornado chart for L/D, η_e, κ, e_b, PSFC. Which matters most? |
| 8. Reflection | Three short written questions. |
| Solutions | One collapsed cell per task (use `<details>` in markdown plus hidden-input code cells), each with the numbers above. |

### 8.2 Capstone B: find the minimum-fuel bypass ratio, then make it robust (n13)

**On the page** (opened from n13 beat 5 and from `#capstone-mdo`).

Main view: the contour map (canvas). Evaluate §6.4 on a 49 × 51 grid (bypass ratio 6 to 30 in 0.5 steps, FPR 1.20 to 1.70 in 0.01 steps) once at load of this tool and again whenever a toggle or parameter changes (about 2,500 evaluations of a 60-step loop: a few milliseconds; do it in one synchronous pass, or chunked on `low` tier). Draw filled contours with marching squares at +0.25, 0.5, 1, 2, 4, 8% above the minimum, in a single-hue ramp (dark = better), contour labels in mono 14 px, infeasible region hatched with its label.

Controls:

| Control | What it does |
|---|---|
| Orange dot (drag, or arrow keys when focused) | The learner's design. Stage engine morphs to it (bpr → Scene A state; FPR sets jet streak speed). |
| Toggle "Score: engine alone / whole aircraft" | `installed` false/true |
| Two sub-toggles "Nacelle drag", "Weight" | Switch each penalty on or off separately, to see which one moves the valley more |
| "Roll downhill" | Runs projected gradient descent with finite-difference gradients and backtracking line search from the dot; animates each accepted step (max 60 steps, 60 ms per step; reduced motion: draw the whole path at once). A counter shows "Analyses used: 143". |
| "Try a smarter method" [Grad] | Runs Nelder–Mead and shows its triangle walking; compares analyses used. |
| "Shake the world" | 400-sample Monte Carlo at the dot (seeded; same seed for every design = common random numbers). Histogram under the map with μ, P10, P90 marked; a faint cloud of the 400 dots drawn as a vertical strip beside the colour bar. |
| "Design for: typical / bad day" | Shows the min-mean and min-P90 designs (precomputed on a coarse 25 × 21 grid with the same 400 samples, in an idle callback with a progress line "Exploring 525 designs × 400 worlds…"). |
| Uncertainty drawer [PhD] | Sliders for each σ in §6.4; a bar chart of first-order sensitivity (variance of fuel with only that input varying ÷ total variance). |

Readouts: mission fuel, % above best, TSFC, fan diameter, core jet speed, bypass jet speed; after a shake: mean, σ, P90, standard error.

Reference designs drawn as hollow circles with names: "1980s turbofan (5, 1.70)", "Today, direct drive (11, 1.50)", "Geared fan (12.5, 1.42)", "UltraFan-class (15, 1.36)".

Guided tasks: the four in n13 beat 5, then: "Switch off 'Weight'. Where does the optimum go? What does that tell you about where to spend research money?"

**Notebook `exercises/mdo_bypass_ratio.ipynb`** (numpy, scipy, matplotlib; OpenMDAO optional).

| Section | Content |
|---|---|
| 1. The model | Implement `fan_stream`, `engine(B, FPR, p, installed)` exactly as §6.4. Task 1: reproduce the seven test rows. |
| 2. Look before you optimise | Task 2: contour plot of fuel over (B, FPR), installed and uninstalled; mark infeasible points. |
| 3. Optimise | Task 3: `scipy.optimize.minimize` with SLSQP, bounds, and the feasibility constraint `E_gg − B·c_p·ΔT_fan/η_t − V0²/2 ≥ 0`; start from three different points; report optimum (expect about 13.25, 1.44, 7,396 kg) and number of function calls. Compare Nelder–Mead. Discuss why the answers differ in the third decimal (flat valley). |
| 4. The coupled loop | Task 4: replace the hand-written relaxation loop with `scipy.optimize.fsolve` on the residual `F − F_new(F)`; then with Newton using an analytic derivative. Count iterations. |
| 5. Derivatives | Task 5: compare forward differences, central differences and complex step for ∂fuel/∂B at the optimum over step sizes 1e−1 to 1e−12; plot the error. |
| 6. Uncertainty | Task 6: Monte Carlo with the §6.4 distributions, N = 100 to 10,000; plot convergence of the mean with ±σ/√N bars. Task 7: variance-based sensitivity (freeze all but one input). |
| 7. Robust optimum | Task 8: minimise P90 and μ + 2σ using a fixed sample set (common random numbers); show that without common random numbers the optimiser chases noise. Expect a robust design near (12.0, 1.48). |
| 8. OpenMDAO version (optional) | Four `ExplicitComponent`s (FanStream, Core, Installation, Mission) in a `Group` with a `NonlinearBlockGS` solver for the thrust–diameter loop; `declare_partials(method='cs')`; `ScipyOptimizeDriver(optimizer='SLSQP')`; N2 diagram. Task 9: confirm the same optimum; read the N2 diagram and find the feedback loop. |
| 9. Where next | Pointers: swap the toy core for pyCycle's `high_bypass_turbofan` example; add a noise constraint; add an open-fan branch (η_f = 0.90, no duct loss, k_n → 20, weight law with a gearbox term). |
| Solutions | Collapsed, with expected numbers and plots described. |

### 8.3 Away from the screen (kitchen-table experiments)

Each appears as an "Away from the screen" card at the end of the named concept's Try it. Each card has: what you need, what to do, what you should see, why, and a safety line.

| Concept | Experiment | Safety line |
|---|---|---|
| n2 | **Big fan, small fan.** Put a kitchen scale on its side against a wall with a sheet of card on it. Blow at it with a hair dryer on "cool", then with a desk fan, from the same distance. Read the push. Then read the watts on each label. The desk fan pushes about as hard on a fraction of the power: more air, moved gently. | Cool setting only. Keep hair and fingers away from fan blades. |
| n7 | **Why tanks are round and big.** Freeze the same amount of water as one block and as a tray of small cubes. Put both in identical bowls. Time how long each takes to melt. The cubes have several times the surface and lose the race badly. Then wrap a third block in a towel. | None needed beyond wiping up. |
| n11 | **Squeeze, rest, squeeze.** Pump a bicycle tyre with twenty quick strokes and feel the pump barrel. Wait two minutes. Do it again in two bursts of ten with a pause. Which felt hotter, which felt harder? | The barrel can get properly hot: touch briefly. |
| n12 | **Blown lift.** Hold a strip of paper by one end so it droops. Blow along the top. It rises. Now blow harder: lift goes up faster than your effort. | None. |
| n5 | **The simplest motor.** An AA cell, a small disc magnet on its flat end, and a loop of bare copper wire balanced on the top terminal and brushing the magnet. The loop spins. Magnet + current = force. | Adult supervision. The wire and cell get hot within seconds: run for five seconds at a time. Small strong magnets are a choking hazard and must be kept away from young children. |

No experiment involves hydrogen, flames, pressure vessels or mains electricity. The page says so on the n6 and n7 hooks.

---

## 9. Everyday analogies table

Shown on the page at `#analogies` (sheet page, one row per concept, each row links to the concept) and required by the style guide.

| Concept | Everyday hook (first screen) | Second image used inside the lesson |
|---|---|---|
| n1 Climate targets & roadmaps | A diet plan: what you weigh, your target, your deadline | A coat hanger that comes back with two heavy coats on it (carbon picking up oxygen) |
| n2 Geared & ultra-high-bypass fans | Rowing with a big oar, slowly, instead of a spoon, fast | Low gear on a bicycle: legs fast and easy, wheel slow and strong |
| n3 Open rotor & open fan | A ceiling fan with no cage moves the whole room; a desk fan in a cage does not | A swept wing "fools" the air; so does a swept blade |
| n11 Intercooled & recuperated cycles | A car heater: free warmth from heat that was being thrown away | A bicycle pump: let it cool halfway and the rest is easier |
| n5 Electric machines & power electronics | A kitchen blender, at a thousand times the power | A dog chasing a ball on a string (rotor chasing the field); a suitcase that weighs the same on the way home (battery) |
| n4 Hybrid-electric propulsion | A hybrid car: small engine for the cruise, battery for the sprint | A sprinter and a marathon runner sharing one race |
| n12 Distributed propulsion | One big showerhead or a row of small ones: the same water, landing where you want it | Blowing over a strip of paper to make it rise |
| n6 Hydrogen combustion | Lighting a gas hob a second too late: "whoomph" | A flame as a sheet eating its way upstream against the flow, like walking up a down escalator |
| n7 Cryogenic hydrogen systems | Packing a duvet instead of a brick: light, and it fills the suitcase | A vacuum flask; crushed ice melting faster than one block |
| n8 Fuel cells | A water wheel on a waterfall: same drop, but it does work on the way down | A wall with two doors: protons through one, electrons the long way round |
| n9 Pressure-gain & detonation combustion | A stadium wave: nobody runs, yet the wave laps the ground | Thunder: the bang is the air being shoved faster than it can step aside |
| n10 Hypersonic & combined cycles | Your hand out of a car window: double the speed, four times the push | Keeping a match alight in a hurricane (scramjet) |
| n13 MDO & uncertainty quantification | Five musicians each playing their best solo at once is not the best song | Leaving for the airport: plan for a bad traffic day, not the average |

---
## 10. Facts and sources

Every status fact used in the copy, with where it came from. Retrieved 2026-12-11 unless noted. On the page these appear at `#sources` (sheet page) and as small "Source" links on each status card. Wording on the page keeps "about" and "as of late 2026" exactly where shown here.

### 10.1 Climate, policy, fuels (n1)

| Fact as used | Source |
|---|---|
| SAF output about 1 Mt in 2024, 1.9 Mt in 2025, about 2.4 Mt in 2026; SAF costs 2× fossil jet fuel, up to 5× in mandated markets | IATA press release, 9 Dec 2025: https://www.iata.org/en/pressroom/2025-releases/2025-12-09-04/ |
| 2.4 Mt in 2026 is about 0.8% of jet fuel use; SAF could deliver up to 65% of the reduction needed for net zero 2050; about 500 Mt a year needed by 2050 | IATA SAF programme page: https://www.iata.org/en/programs/sustainability/sustainable-aviation-fuel-saf/ |
| Forecast 3.2 Mt in 2027, about 1% of jet fuel | IATA press release, 8 Dec 2026: https://www.iata.org/en/pressroom/2026-releases/12-08-saf-production-grow-below-potential-in-2027/ ; summary: https://biodieselmagazine.com/articles/iata-saf-production-to-grow-in-2027-but-remain-below-potential |
| ReFuelEU: 2% SAF from 2025, rising to 70% by 2050; 6% in 2030 with a 1.2% synthetic sub-mandate | European Commission: https://transport.ec.europa.eu/transport-modes/air/environment/refueleu-aviation_en ; tracker: https://tracker.carbongap.org/policy/refueleu-aviation/ |
| ReFuelEU intermediate steps 20% (2035), 34% (2040), 42% (2045) and synthetic share 35% in 2050 | Regulation (EU) 2023/2405, Annex I. **Verified 2026-12-11** (polish cluster 3): 2% 2025, 6% 2030, 20% 2035, 34% 2040, 42% 2045, 70% 2050; synthetic 1.2% 2030, 2% 2032, 5% 2035, 35% 2050. European Parliament press release: https://www.europarl.europa.eu/news/en/press-room/20230911IPR04913/70-of-jet-fuels-at-eu-airports-will-have-to-be-green-by-2050 |
| UK mandate: 2% in 2025, 10% in 2030, 22% in 2040; HEFA cap | UK government guide: https://www.gov.uk/government/publications/about-the-saf-mandate/the-saf-mandate-an-essential-guide |
| CORSIA baseline 85% of 2019 emissions for 2024–2035; 2019 international aviation CO2 about 607 Mt | ICAO CAEP analysis: https://www.icao.int/sites/default/files/environmental-protection/CORSIA/Documents/CORSIA%20Periodic%20Review/CAEP_Inputs-to-2025-CORSIA-periodic-review-C234.pdf ; https://aviationbenefits.org/other-environmental-challenges/climate-action/market-based-measures/corsia/corsia-explained/ |
| CORSIA mandatory phase from 2027 | https://carbonbetter.com/story/corsia/ (secondary); ICAO CORSIA pages |
| ICAO long-term aspirational goal: net-zero carbon by 2050 (adopted at the 41st Assembly, 2022); ICAO fuel vision: 5% lower carbon intensity of aviation fuel by 2030 (CAAF/3, 2023) | ICAO: https://www.icao.int/sites/default/files/WACAF/Documents/Seminar-ENV-2024/1-HQ-Session-1-Policy-and-Planning_Final.pdf ; https://www.icao.int/sites/default/files/Meetings/CAAF3/Documents/CAAF.3.WP.005.2.en.pdf |
| Contrail cirrus effective radiative forcing about 57 mW/m² against about 34 mW/m² for aviation's cumulative CO2 (2018), with wide uncertainty | Lee et al. (2021), Atmospheric Environment 244, 117834: https://doi.org/10.1016/j.atmosenv.2020.117834 (**verified 2026-12-11**, Table 2: contrail cirrus 57.4 (17–98) mW/m², CO2 34.3 (28–40) mW/m², net aviation ERF 100.9 (55–145) mW/m²: https://pmc.ncbi.nlm.nih.gov/articles/PMC7468346/ ); context: https://pmc.ncbi.nlm.nih.gov/articles/PMC12480469/ |
| Contrail-avoidance trials: 2023 trial about 54% fewer contrails for about 2% more fuel on the flights treated; 2025 North Atlantic trial about 62% fewer with no statistically significant fuel increase | https://www.blue-lines.org/trials ; https://www.greenairnews.com/?p=4800 ; https://www.sciencedirect.com/science/article/pii/S0969699726001250 |
| EU monitoring and reporting of non-CO2 effects since January 2025 | https://www.sciencedirect.com/science/article/pii/S0969699726001250 |
| IATA 2021 net-zero split: SAF 65%, new technology 13%, operations and infrastructure 3%, offsets and capture 19% | IATA AGM resolution press release, 4 Oct 2021 ("a potential scenario": SAF 65%, new propulsion 13%, efficiency 3%, carbon capture 11% + offsets 8% = 19%). **Verified 2026-12-11**: https://www.iata.org/en/pressroom/pressroom-archive/2021-releases/2021-10-04-03/ |
| Aviation about 950 Mt CO2 a year and about 2.5% of global CO2; jet fuel about 300 Mt a year; 2.4 kg of fuel per 100 passenger-km; e-fuel about 25 kWh/kg | Order-of-magnitude figures from standard references (IATA, IEA, Lee et al.). Always shown with "about" |

### 10.2 Fans (n2, n3)

| Fact as used | Source |
|---|---|
| CFM RISE: about 500 test campaigns since 2021, more than 3,000 endurance cycles; targets more than 20% better fuel burn than engines in service; design reviews of open fan and vanes complete; wind-tunnel acoustics ahead of objectives; full-scale front module to be tested at Villaroche; ground and flight tests this decade; not a product for sale | CFM press release, 18 July 2026: https://www.cfmaeroengines.com/press-articles/open-fan-advances-toward-flight-test-demonstration |
| Open fan flight test on an Airbus A380 by the end of the decade | CFM/Airbus, 21 July 2026: https://www.cfmaeroengines.com/press-articles/photo-release----airbus-and-cfm-international-unveil-the-new-a380-flight-lab-livery-for-the-cfm-rise-open-fan-program ; original 2022 announcement: https://www.airbus.com/en/newsroom/press-releases/2022-07-airbus-and-cfm-international-launch-a-flight-test-demonstrator-for |
| Open-fan bypass ratio "above 70:1" (GE) or a target of about 60:1 (reported); LEAP 11:1; flies at today's airliner speeds (up to about Mach 0.8) | https://www.ge.com/news/reports/gaining-altitude-airbus-a380-to-test-cfms-open-fan-architecture-in-flight ; https://aerospaceamerica.aiaa.org/safran-advances-open-fan-engine-tests/ ; https://airinsight.com/the-cfm-rise-program/ . The page says "about 60 : 1" |
| Open fan diameter about 4 m, about 12 blades and about 10 vanes | Widely reported and visible in CFM renderings; no primary number found in this session. The page says "about" and the model is labelled "RISE-class", not "RISE" |
| GTF Advantage: FAA certified February 2025, EASA validation October 2025, entry into service 2026; 4% more take-off thrust at sea level, 8% at high-altitude airports | RTX, 16 Oct 2025: https://www.rtx.com/news/news-center/2025/10/16/type-certification-for-rtxs-pratt-whitney-gtf-advantage-engine-validated-by-e |
| About 2,100 GTF-powered aircraft in service (July 2026); backlog above 8,000 engines | https://leehamnews.com/2026/07/23/rtx-posts-strong-quarter-as-pws-geared-turbofan-saga-continues/ ; https://www.rtx.com/news/news-center/2026/07/22/rtxs-pratt-whitney-gtf-engines-surpass-800-orders-and-commitments-in-2026-ye |
| Powder-metal issue: average of about 350 aircraft grounded 2024–2026, peak 600 to 650 | Reuters, 11 Sept 2023: https://www.reuters.com/business/aerospace-defense/rtx-expects-3-bln-hit-q3-pratt-whitney-gtf-engine-issues-2023-09-11/ |
| UltraFan demonstrator: 140 inch fan, largest in the world; power gearbox reached 64 MW (87,000 hp), an aerospace record | Rolls-Royce: https://www.rolls-royce.com/innovation/ultrafan.aspx ; https://avweb.com/aviation-news/rolls-royce-ultrafan-reaches-next-milestone/ |
| GTF gear ratio about 3.06 : 1, fan about 2.06 m (81 in), bypass ratio about 12, three LPT stages against seven on the LEAP-1A; fan about 3,300 rpm with the LP shaft about 10,000 rpm; UltraFan first run 2023, planetary gearbox | **Verified 2026-12-11**: EASA TCDS IM.E.093 Issue 14 gives fan speed = N1 / 3.0625 and N1 max 10,047 rpm (so fan max about 3,280 rpm); fan-case nominal diameter 2.224 m (the 81 in / 2.06 m figure is the fan-blade tip diameter, manufacturer data); bypass ratio about 12.5 (P&W family data; not in the TCDS); 3-stage LPT. https://www.easa.europa.eu/en/downloads/20016/en ; https://en.wikipedia.org/wiki/Pratt_%26_Whitney_PW1000G . LEAP-1A 7-stage LPT not re-checked. Always "about" |
| GE36 unducted fan flew 1986–88; NASA Advanced Turboprop Project | NASA SP-495 (Hager and Vrabel, 1988) |

### 10.3 Electric and hybrid (n4, n5, n12)

| Fact as used | Source |
|---|---|
| RTX hybrid-electric flight demonstrator: thermal engine plus 1 MW Collins motor on a Dash 8-100, target up to 30% better fuel efficiency; flight-standard system in ground test in 2026 | RTX, 21 July 2026: https://www.rtx.com/news/news-center/2026/07/21/rtxs-pratt-whitney-canada-advances-hybrid-electric-technology-development ; 2023 motor test: https://app.prattwhitney.com/2023-06-19-RTX-advances-hybrid-electric-propulsion-demonstrator-with-1MW-motor-rated-power-milestone-test . First flight not confirmed in sources seen: the page does not claim one |
| GE Aerospace / NASA EPFD: megawatt-class, multi-kilovolt hybrid power train flown on a Saab 340B in 2026; longest hybrid flight more than two hours; motor drove the propeller and charged the battery; described as the first high-altitude hybrid-electric flight | GE Aerospace, 20 July 2026: https://www.geaerospace.com/news/press-releases/ge-aerospace-partners-nasa-beta-technologies-and-boeing-worlds-first-high-altitude |
| GE/NASA 2025 ground test of power transfer and injection on a modified Passport turbofan, no energy storage (HyTEC) | https://www.cfmaeroengines.com/press-articles/ge-aerospace-successfully-demonstrates-narrowbody-hybrid-electric-engine-system-in-ground-test ; https://www.nasa.gov/aeronautics/nasa-ge-hybrid-electric-research-092024/ ; https://ntrs.nasa.gov/citations/20260001809 |
| Safran PHILEAS hybrid ground demonstrator with two electric machines (2026) | CFM press release, 18 July 2026 (above) |
| Heart Aerospace X1: first flight 12 August 2026 at Plattsburgh, New York, 27 minutes; largest battery-electric aircraft flown; ES-30 is a 30-seat hybrid | https://www.heartaerospace.com/newsroom/heart-aerospace-completes-first-flight-of-world-s-largest-electric-aircraft ; https://www.heartaerospace.com/x1 ; date and duration: https://en.wikipedia.org/wiki/Heart_Aerospace |
| NASA X-57: ended in 2023 without flying; battery redesign against thermal runaway, motor-controller problems, parts shortages; SiC controllers about 98% efficient | https://migflug.com/afterburner/nasa-x-57-maxwell-all-electric-x-plane-never-flew/ ; NASA lessons learned: https://ntrs.nasa.gov/api/citations/20240014847/downloads/ACGSC_X57_FlightContLLv2.pdf |
| Li-ion cells about 250 to 300 Wh/kg; X-57 cells 225 Wh/kg, pack 149 Wh/kg (66%); packs keep 60 to 80% of cell specific energy | Review: https://www.sciencedirect.com/science/article/pii/S0306261925010864 ; https://elysianaircraft.com/wp-content/uploads/BatteryPerformanceMetricsForLargeElectricPassengerAircraft_ICAS.pdf |
| Pack-level 400 to 500 Wh/kg as a threshold for useful electric regional aircraft | https://theicct.org/aviation-global-expecting-electric-jul22/ |
| X-57 design: 12 high-lift propellers + 2 cruise propellers, wing 42% of the baseline area; STARC-ABL tail fan about 2.6 MW; EcoPulse six electric propellers, flown 2023–2024; D8 wind-tunnel BLI benefit about 6 to 9% | **Partly verified 2026-12-11**: X-57 14 motors (12 high-lift + 2 cruise), wing reduced to 42% of the P2006T original: https://sacd.larc.nasa.gov/asab/asab-projects-2/x57maxwell/ . STARC-ABL aft fan "a constant 3500 horsepower" (about 2.6 MW), Welstead and Felder 2016: https://ntrs.nasa.gov/api/citations/20160007674/downloads/20160007674.pdf ; NASA concept page (2–3 MW power system, 7–12% fuel burn): https://www.nasa.gov/eap-aircraft-concepts/starc-abl . EcoPulse and D8 figures not re-checked |
| ATR 42-class masses (OEW 11,700 kg, MTOW 18,600 kg), PW127-class PSFC about 0.28 kg/kWh | Manufacturer brochures, from memory. Used as model inputs; shown with "about" and "ATR 42-class" |

### 10.4 Hydrogen and fuel cells (n6, n7, n8)

| Fact as used | Source |
|---|---|
| Rolls-Royce and easyJet: modified Pearl 15 reached full take-off power on 100% gaseous hydrogen at NASA Stennis, April 2026, across a simulated flight cycle; earlier engine test at Boscombe Down in 2022; four-year programme | https://www.greenairnews.com/?p=8947 ; https://www.aerospacetestinginternational.com/news/rolls-royce-hydrogen-fueled-pearl-15-engine-reaches-full-take-off-power-in-ground-tests.html |
| Airbus ZEROe: began 2020 with a 2035 goal; in February 2025 Airbus said the technology and hydrogen ecosystem would not be ready; as of October 2026 the plan is a fuel-cell regional aircraft of about 80 seats and about 1,000 nmi in the 2040s, preceded by a 20-seat test aircraft; joint venture with MTU on a fuel-cell engine; liquid hydrogen needs about four times the volume | Aerospace America, 20 Oct 2026: https://aerospaceamerica.aiaa.org/airbus-scales-back-hydrogen-ambitions-aiming-for-80-seat-aircraft/ ; https://www.france24.com/en/live-news/20250207-airbus-acknowledges-slow-progress-on-hydrogen-plane ; https://ati.mydigitalpublication.co.uk/articles/hydrogen-hiatus |
| ZeroAvia: FAA special conditions for its 600 kW electric engine (2026); workforce roughly halved; fuel-cell system certification targeted 2027, full ZA600 power train up to two years later | https://zeroavia.com/faa-publishes-special-conditions-for-zeroavias-600kw-electric-engine-for-aircraft/ ; https://www.federalregister.gov/documents/2026/03/18/2026-05281/special-conditions-zeroavia-inc-model-za601-electric-engines ; https://runwaygirlnetwork.com/2026/02/zeroavia-details-headwinds-that-are-slowing-its-certification-timeline/ ; https://www.compositesworld.com/news/zeroavia-cuts-down-workforce-delays-za600-h2-powertrain-certification |
| Hydrogen properties (LHV 120 MJ/kg, liquid density 70.85 kg/m³ at 20.3 K, latent heat 446 kJ/kg, flame speeds, flammability, CJ speed about 1,970 m/s) | NIST and standard combustion texts (Lefebvre and Ballal; Glassman). Flame-speed table and flashback constants are teaching fits, labelled "about" / "illustrative" |
| Tank gravimetric efficiency about 0.25 to 0.40 today, targets 0.5 to 0.7; energy use per seat 10 to 30% higher for LH2 aircraft | Ranges across Verstraete (2013), Mital et al. (2006), Adler and Martins (2023). Shown as ranges with "about" |

### 10.5 Detonation and high speed (n9, n10)

| Fact as used | Source |
|---|---|
| GE Aerospace: two rotating-detonation ramjets demonstrated (missile-scale and dual-mode for high-speed aircraft), three times the airflow of earlier flight-tested demonstrators | GE Aerospace, 22 Sept 2025: https://www.geaerospace.com/news/press-releases/ge-aerospace-demonstrates-new-hypersonic-ramjets-rotating-detonation-combustion |
| GE and Lockheed Martin ground-tested a liquid-fuelled rotating detonation ramjet, January 2026 | https://www.aerotime.aero/articles/ge-aerospace-generative-ai-hypersonic-ramjet (secondary) |
| Venus Aerospace: first flight test of a high-thrust rotating detonation rocket engine, 14 May 2025, Spaceport America; $91M Series B in July 2026 | https://www.space.com/technology/venus-aerospace-debuts-potentially-revolutionary-rocket-engine-with-landmark-1st-flight-video ; https://www.prnewswire.com/news-releases/venus-aerospace-raises-91m-to-mature-the-worlds-first-flight-proven-high-thrust-rdre-into-full-propulsion-systems-302820195.html |
| NASA RDRE: 3D-printed combustor fired 251 s at more than 5,800 lbf (autumn 2023) | https://www.nasa.gov/centers-and-facilities/marshall/nasas-3d-printed-rotating-detonation-rocket-engine-test-a-success/ |
| Hermeus: Quarterhorse Mk 2.1 first flight 2 March 2026 at Spaceport America and supersonic later in 2026; Mk 2.2 built 2026 (above Mach 2, precooler validation); Mk 3 scheduled 2028 to demonstrate in-flight turbine-to-ramjet transition | https://www.spaceportamerica.com/hermeus-supersonic-plane-takes-flight/ ; https://www.hermeus.com/aircraft ; https://www.hermeus.com/article/hermeus-flies-newest-supersonic-plane-delivering-its-second-successful-first-flight-in-nine-months ; https://en.wikipedia.org/wiki/Hermeus |
| GE Aerospace and Lockheed Martin: liquid-fuelled rotating detonation ramjet, direct-connect ground tests at Niskayuna, announced 14 Jan 2026 (no flight claimed) | **Verified 2026-12-11**: https://www.geaerospace.com/news/press-releases/ge-aerospace-and-lockheed-martin-demonstrate-rotating-detonation-ramjet-hypersonic |
| Hermeus Quarterhorse Mk 2.1: first supersonic flight (Mach 1.21, F100 engine) announced 26 May 2026; Mk 2.2 in build; Mach 3 targeted 2027; Mk 3 with the Chimera TBCC before 2030 | **Verified 2026-12-11**: https://www.aerospacetestinginternational.com/news/hermeus-hits-mach-1-21-with-quarterhorse-in-first-supersonic-flight-test.html ; https://aiaa.org/2026/05/27/hermeus-reaches-supersonic-speed-in-historic-quarterhorse-test-flight/ |
| Venus Aerospace, 2026: $91M Series B (July), Lockheed Martin collaboration (21 July), CycloRP fuel hot-fires (Sept); no new RDRE flight found in 2026 | https://www.venusaero.com/newsroom/venus-aerospace-raises-91m-series-b ; https://satnews.com/2026/09/01/cyclokinetics-and-venus-aerospace-complete-initial-hot-fire-testing-of-cyclorp-fuel-in-rotating-detonation-rocket-engine/ ; https://www.realcleardefense.com/articles/2026/09/23/little_bang_theory_advanced_propulsion_shows_promise_1207637.html |
| Reaction Engines entered administration (October 2024) after failing to secure about £20M | https://www.aerospacetestinginternational.com/news/reaction-engines-enters-administration.html |
| SABRE precooler: about 1,000 °C to about −150 °C in under a twentieth of a second | **Corrected 2026-12-11**: two different figures had been merged. Design claim: air chilled to about −150 °C in about 0.01 s (BBC, 28 Nov 2012, cited at https://en.wikipedia.org/wiki/SABRE_(rocket_engine) ). 2019 HTX test: airflow above 1,000 °C quenched in under 1/20 s at Mach 5 temperature conditions (ESA, 23 Oct 2019: https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Air-breathing_engine_precooler_achieves_record-breaking_Mach_5_performance ). Page copy (n10 engine card) now states both separately |
| SR-71 at Mach 3.2: about 54% of thrust from the inlet, 28% from the ejector, 18% from the engine | **Corrected 2026-12-11** to inlet 54%, ejector 29%, engine 17% (was 28/18): AEHS, "SR-71 Propulsion System": https://enginehistory.org/Convention/2013/SR-71Propul/SR-71Propul.shtml . Fixed in n10.js and the registry wait copy; shown with "about" |
| X-43A Mach 9.6 (2004), X-51A Mach 5.1 for 210 s (2013) | **Verified 2026-12-11**: X-43A Mach 6.8 (27 Mar 2004) and Mach 9.6 (16 Nov 2004): https://www.nasa.gov/reference/x-43a-hyper-x/ . X-51A Mach 5.1 on 1 May 2013, burning its full "240-second" (about four-minute) fuel supply: https://www.afmc.af.mil/News/Article-Display/Article/153475/x-51a-waverider-achieves-history-in-final ; https://www.space.com/20967-air-force-x-51a-hypersonic-scramjet.html . The "210 s" in n10 deeper was replaced by "about 4 minutes" |

### 10.6 Things the page must not claim

- That any open-fan, hydrogen or hybrid airliner product has been launched. As of late 2026 all are demonstrators or concepts.
- That the RTX hybrid demonstrator has flown (not confirmed in the sources above).
- Exact RISE blade counts or diameter as facts.
- That contrails "cause two thirds of aviation's warming" without "may" and "about": the uncertainty is large and the metric matters.
- Any efficiency, mass or range number from the teaching models presented as a prediction for a real aircraft. Every model panel carries: "A simple model for learning. Real design tools add many more effects."

### 10.7 Note on research coverage

The web research for this spec ran out of search credits before every item could be traced to a primary source. Items marked **verify** above were checked on 2026-12-11 by polish cluster 3 (status noted in each row); any left unmarked are from standard references and memory, are believed correct, and should be checked by the builder or reviewer before the page is published. Nothing marked "verify" is load-bearing for the physics models.

---

## 11. Self-critique against the quality gate

| # | Question | Honest answer | Evidence in this spec | Residual doubt and what to do about it |
|---|---|---|---|---|
| 1 | Teaches something in the first 30 seconds? | Yes | §1.3: one drag teaches propulsive efficiency; the twist teaches why efficiency is not enough; the reveal maps the module | The auto-advance timings need testing with real first-time users. If people do not drag within 5 s, pulse the handle and auto-play a 2 s demonstration drag |
| 2 | Something you do, not just read? | Yes | Every concept has a dragged model in Intuition, a predict-then-reveal, a goal-based Try it with instant feedback, and a quiz. 13 concepts, about 30 distinct interactives | Risk of sameness ("another slider"). Mitigated by varying the verb: drag (n2), design to constraints (n3, n7), race (n6), fly (n10), size (n8), roll downhill and shake (n13), switch wiring (n4). Review the set together before shipping |
| 3 | Next step always obvious? | Yes | One primary button per screen that names the next thing; seven-beat strip; nudge card after each quiz; "Start here"; "Skip to next idea"; route rail | With the level filter folding beats, the button label must always be computed from the next *visible* beat. Covered in §2.5; needs a state-machine test (in `selfTest`) |
| 4 | Would a 14-year-old and a PhD student both stay? | Mostly yes | Every concept's first two beats are Beginner with an everyday image; every concept ends with research-level open problems and 4 or 5 references; filter folds, never removes | The three PhD concepts (n9, n10, n13) are hard to make truly beginner-proof beyond the hook. The stadium wave, the car window and the band analogies carry them; test with a non-engineer. For PhD readers the toy models are simple: the notebooks and "builder note"-level honesty about model limits are what keep them |
| 5 | Beautiful and calm? | Should be | One stage, the tree's tokens, three carrier hues added with patterns, one orange action per screen, serif reserved for the teacher's analogies, max six labels | Scene B with a full power train lit could get busy. Rule: only the active architecture's links animate; everything else is at 30% opacity. Check the n4 "Series" view on phone specifically |
| 6 | Works perfectly on a phone? | Designed for it | §4.3: the sheet auto-shrinks while dragging so cause and effect are both visible; portrait poses for every scene; charts ≥ 300 px with touch crosshair; tables become cards | The contour map (n13) and the flashback map (n6) are the least phone-friendly. Both get a full-width 4:3 canvas and a ± stepper for each axis as an alternative to dragging a small dot |
| 7 | Has it been seen? | Not yet: this is a spec | §12.3 lists the screenshots required before publishing | The tree's build could not see real WebGL output. Same risk here. Use the proof renderer and, if at all possible, one pass on a real GPU |
| 8 | Fully immersive? | Yes for 11 of 13; partly for n1 and n13 | A living model fills the screen in every concept; lessons float; even the maths sheet leaves the model live | n1's real subject is a chart and n13's is a map. Both are tied to a responding 3D model (the aircraft's trails; the morphing engine), but the chart is where the eye goes. Accepted, and stated |
| 9 | Proud to show it next to the best learning products? | If the hero morph and three or four of the scenes are executed to the tree's standard, yes | The spec's strongest moments: the casing lifting off; the unrolling detonation ring; the tank eating the cabin; "more electric can mean more fuel"; the valley sliding when the score changes | The amount of content is large (13 × 7 beats, 65 quiz questions, 7 scenes, 2 capstones). The danger is a wide, shallow build. §12.2 orders the work so that a smaller set shipped to full quality is always available, and §12.1 says what to cut first |

Three weaknesses stated plainly:

1. **The teaching models are toys.** They are tuned to land on real numbers and to bend the right way, and each is labelled as a simple model. A specialist will find effects left out (off-design behaviour, climb fuel, compressibility on the open fan, real gas properties). The notebooks are where rigour grows; the page must not pretend.
2. **Status facts age fast.** Open fan, ZEROe, ZeroAvia, Hermeus and the SAF numbers will all move within a year. All status copy lives in one `STATUS` object with a date per entry and the page footer shows "Status facts checked December 2026".
3. **Scope.** This is the largest module page in the course by interactive count. If time is short, the quality gate says rebuild rather than patch, so cut scope instead of polish (see §12.1).

---

## 12. Riskiest parts, build order, acceptance tests

### 12.1 Riskiest parts (highest first) and their fallbacks

| # | Risk | Why it is risky | Mitigation / fallback |
|---|---|---|---|
| 1 | The Scene A morph (turbofan → geared → open fan) looking cheap or popping | It is the hook and the hero. Blade-set cross-fades, the nacelle lift-off and the growing fan must feel like one continuous machine at any slider speed, on a phone | Build it first, alone, to finished quality. Everything is a pure function of `bpr` (no timeline), so scrubbing is always consistent. If the three blade sets cannot be made to cross-fade cleanly, snap between them inside a 120 ms canvas dip at the two thresholds |
| 2 | Seven scenes in one file within performance and size budgets on a mid-range phone | Memory, shader compile stalls on scene switch, file size (the tree alone is 295 KB) | Lazy build, idle pre-build of the next scene, dispose on `low`, no custom shaders, instancing everywhere, shared materials. Target file size ≤ 600 KB. If a scene misses its budget, ship its 2D drawing as the primary view for that concept on `low` |
| 3 | Phone layout with stage + caption + slider + readouts + chart all needing to be visible | 390 px is small; gate question 6 | The auto-peek sheet (§4.3). Prototype this interaction before any content is written |
| 4 | Physics correctness of thirteen mini-models in JS | A wrong number taught confidently is worse than no number | §6 test vectors, enforced in `selfTest()` and mirrored by asserts in the notebooks. Do not ship a readout whose model has no test vector |
| 5 | The detonation ring reading as "a glowing stripe" rather than a wave with structure | Additive canvas textures can look flat | The unroll morph and its five labels are the teaching moment; make sure the flat view is excellent even if the 3D ring is plain. The same painter is the fallback |
| 6 | Scene B clutter in n4/n8 | Many components, many links, three carrier colours | Dim inactive parts to 30%; max six labels; "Diagram view" toggle; test on phone first |
| 7 | Monte Carlo and contour evaluation janking the UI | 400 × 525 model runs for the robust search | Chunk in idle callbacks with a progress line; cache by parameter hash; coarse grid for the robust search |
| 8 | Volume of copy drifting from the voice, or text overflowing captions | 13 concepts × 7 beats | Captions cap at 62 characters wide and about 55 words; longer body copy from §7 goes into the sheet's "Read more" for that beat. A build-time check lists any caption over the cap |
| 9 | Facts going stale or being wrong | §10.7 | `STATUS` object, dated; "verify" items checked before publishing |
| 10 | Real WebGL appearance never seen by the builder | Same constraint as the tree | Proof renderer for geometry and framing; conservative bloom; test on a real device when possible |

What to cut first if the gate cannot be met on everything (in this order): Scene F's inverter animation; the n12 one-motor-out and wingtip details; the "Try a smarter method" (Nelder–Mead) animation; Scene G's exploded cell (keep the polarisation tool); the precooler toggle. Never cut: the hook, Scene A, the unroll in Scene C, the tank-eats-cabin interaction, both capstone tools, any quiz.

### 12.2 Build order

1. Shell: tokens, fonts, layout classes, safe rectangle, state object, hash routing, storage (including shared `jet-tree-learned`), level filter, beat state machine, `__m12` API. No 3D yet; use 2D drawings.
2. `PHYS` library with all §6 test vectors passing in `selfTest()`.
3. Scene A to finished quality + the hook (§1.3). Review at three sizes, two themes. Stop and fix until it passes gate questions 1, 5, 6, 8.
4. n2 and n3 complete (all seven beats each), proving the full concept template, the sheet, equation blocks, quiz cards, predict-then-reveal.
5. Capstone B tool and n13 (reuses Scene A and §6.4).
6. Scene B and n4 + capstone A tool, then n7, n12, n1 on the same scene.
7. Scenes F and G with n5 and n8.
8. Scene C with n9. Scene D with n10. Scene E with n6. n11 on Scene A.
9. Search, contents, analogies and sources pages, finish card, "Away from the screen" cards.
10. Notebooks, with asserts matching §6.
11. Full review pass (§12.3), then update `README.md` status and `modules.json`.

### 12.3 Acceptance tests before publishing

Automated (`__m12.selfTest()`, in jsdom with stubbed GL at 390 × 844, 820 × 900, 1280 × 800, tiers high and low, and once with no WebGL):

- Physics: every test vector in §6 within tolerance.
- Structure: 13 concepts; each has 7 beats, 1 "Wait, really?", ≥ 3 quiz questions at Beginner/Intermediate, 3 to 5 in total, 4 options each with a non-empty explanation, exactly one correct; 2 to 5 references in Go deeper; all "Builds on" ids resolve to tree ids.
- Navigation: from every beat at every level setting, the primary button leads to a valid next state; no dead ends; hash routes round-trip.
- Storage: ticking a concept adds its id to `jet-tree-learned` without disturbing other ids; a `storage` event updates the UI.
- Framing: every pose keeps its subject inside the safe rectangle and fills ≥ 80% of the limiting dimension, in all three layouts.
- Budgets: triangles and draw calls per scene and tier (§5.2).
- Text: no computed font size under 14 px; no caption over 62 characters wide.
- Chrome area ≤ 45% (`wide`, `pane`) and ≤ 56% (`phone` at default snap).

Seen (screenshots reviewed and fixed, gate question 7), at 1280 × 800, 820 × 900 and 390 × 844, light and dark:

- First screen (hook, before and after the drag).
- A deep section: n4 beat 4 (maths sheet open with the stage live) and n9 with the ring unrolled.
- An open detail view: capstone B with a Monte Carlo histogram; a quiz card after a wrong answer.
- Contents list, search with a misspelt query ("hydrogn"), the analogies table as cards on phone.
- The 2D fallback of the hook and of n9.
- Reduced motion: hook and n9.

Human checks: one person who has never studied engines does the hook and n2 without help and can say in their own words why a bigger fan saves fuel; one engineer checks §7's maths and §10's "verify" items; keyboard-only run through n3 including the Try it; screen-reader spot check of a slider, a chart summary and a quiz.

---

End of spec.
