# Module S build spec: "Holding it together"
**Mechanical design, structures & rotordynamics** · output `modules/09-structures-and-rotordynamics/index.html` (+ `exercises/`, `README.md` update)

This spec is complete on purpose. Build from it alone. Where a number is given, use that number. Every physics figure here was recomputed with a script before writing (see section 9, acceptance tests); if your code disagrees with a value in section 9, your code is wrong.

Voice everywhere: the best teacher you ever had. Short sentences, "you" and "we", one idea per screen, everyday first, engine second, maths third. No exclamation marks, no emoji, sentence-case headings.

---

## 0. The idea in one paragraph

The whole page is **one spinning machine on a test stand, "the spin rig"**, filling the screen: a shaft, a 24-blade disc inside a cut-away containment ring, a second smaller turbine disc, two bearings in oil-damped housings, a labyrinth seal, a planetary gearbox on the nose. The learner holds **one lever, speed**, for the entire module. Each of the 13 concepts is a **lens** put over the same rig: stress colours, a meshed blade, a vibrating blade, a glowing creeping turbine blade, a bowing whirling shaft, oil flowing, gears turning, a blade letting go, a crack growing. Beside the rig sits **one instrument, "the scope"**, a single reusable live chart that becomes the S-N curve, the Campbell diagram, the Bode plot, the crack-growth curve or the Monte Carlo histogram. Lessons float over the rig as a caption card; maths, research and quizzes slide in on the paper "sheet". Three shared primitives (rig, lever, scope) done superbly beat 13 unrelated widgets: the learner builds one mental machine and looks at it 13 ways.

The through-line the teacher repeats: **"Everything here is trying to leave. Our job is to know exactly how hard, how often, and for how long."** Three questions structure the module: *Will it burst?* (strength) · *Will it tire?* (time) · *Will it shake?* (dynamics).

### 0.1 Non-negotiables
- One self-contained `index.html`, 250–400 KB. Scripts only from `https://cdn.jsdelivr.net/npm/three@0.147.0/` (same nine UMD paths as the tree: `build/three.min.js`, `examples/js/controls/OrbitControls.js`, `examples/js/environments/RoomEnvironment.js`, `examples/js/shaders/CopyShader.js`, `examples/js/shaders/LuminosityHighPassShader.js`, `examples/js/postprocessing/EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `UnrealBloomPass.js`). Fonts from Google Fonts with the same `<link>` as the tree. No other network requests. No `?query` switches; use `#hash` (see 2.8).
- Copy the tree's tokens verbatim (`:root` block of `knowledge-tree/index.html`, lines 13-27: `--stage:#0c0f14`, `--ink:#f4f1ea`, `--accent:#ff4f00`, sheet tokens for light and dark, fonts, easings, timings). Copy its component classes for `.ib`, `.pill`, `.btn-p`, `.btn-o`, `.lnk`, `.ring`, scrims and top bar so the two pages feel like one product.
- All text >= 14 px. Touch targets >= 44 px. Nothing overlaps at 390 x 844, 820 x 900, 1280 x 800, in light and dark.
- Every concept has: a prediction to make, something to drag, a number that changes, and feedback in words.
- Main script wrapped in a block with guarded boot (as the tree does), so one error cannot blank the page. WebGL failure, CDN failure or shader failure drops to the 2D fallback (section 8.4), never to a blank stage.
- `window.__mods` test hook with `selfTest()` implementing section 9, and proof mode `#proof` (Canvas-2D painter of the scene graph) exactly as the tree's `__jet`, because reviewers' browsers may have no WebGL.

---

## 1. The first 30 seconds (before any scrolling or reading a menu)

Stage only. Chrome hidden (`#app.intro`). Skippable by any tap/key; skipped automatically if `jet-mod-s-intro` = 1 (then land on the home state, 2.2).

| Time | What the learner sees | What they learn |
|---|---|---|
| 0-3 s | The rig fades in, already turning slowly, three-quarter front view. Serif line, centre-bottom: *"Everything here is trying to leave."* | The module's one idea. |
| 3-6 s | Camera eases toward the bladed disc. One blade turns orange. A thin orange arrow grows outward from its root. A readout card pops beside it: **"Pull on this one blade"** / big mono number **1.0 tonne** / chip with icon: **"a small car"**. The speed lever slides up from the bottom edge with a pulsing hint: **"Drag me"**. | A spinning blade pulls outward on its root. |
| 6-20 s | The learner drags the lever (if idle 4 s, it auto-ramps to 100% over 6 s, then hands back control). The arrow lengthens, the number climbs live, the comparison chip swaps with a soft tick: **1 t "a small car"** (250 rpm) -> **6 t "an elephant"** (600 rpm) -> **24 t "a loaded lorry"** (1,200 rpm) -> **97 t "a diesel locomotive"** (2,400 rpm). Each time speed doubles relative to the last marker, a small **"speed x2 -> pull x4"** tag flashes on the lever track. Disc and blades shift from grey toward orange with stress. Blade tips streak. | The square law: double the speed, four times the pull. And the scale: about 100 tonnes on one fan blade. |
| at 100% | Line changes to: *"97 tonnes. On one blade. There are 24. And it must hold for 30 years."* Primary button: **"Start: why it doesn't fly apart"** (opens s1 at Hook). Secondary link: **"See the whole route"** (home state). | The obvious first step. |

Numbers for the intro (and s1): blade mass 15 kg, centre of mass 1.00 m from the axis, 100% = 2,400 rpm. `F = m r w^2`, tonnes = F / 9810. Values: 250 rpm 1.0 t, 600 rpm 6.0 t, 1,200 rpm 24.1 t, 2,400 rpm 96.6 t. Lever in the intro runs 0-100% only. Comparison chips change at 0.5 t "a grand piano", 1 t "a small car", 6 t "an elephant", 24 t "a loaded lorry", 60 t "a main battle tank", 90 t "a diesel locomotive".

Reduced motion: no camera move, no streaks; the rig is still, the arrow and number respond to the lever, the auto-ramp is replaced by a **"Show me"** button that steps 25/50/100%.

---

## 2. Information architecture and navigation

### 2.1 Teaching order (respects every prerequisite; level never goes down)

Six chapters, 13 stops. This is the order of the route rail, of Next/Prev, and of "next up". Ids match `tree.json`.

| # | Chapter (question) | Stop | Id | Level | Needs first |
|---|---|---|---|---|---|
| 1 | **Spin** - will it burst? | Centrifugal stress | s1 | 2 Intermediate | f5, x2 |
| 2 | | Finite elements | s2 | 3 Advanced | s1, f8 |
| 3 | **Shake and wear** - will it tire? | Fatigue: LCF and HCF | s3 | 3 | x2 |
| 4 | | Blade vibration and Campbell diagrams | s5 | 3 | f6, s1 |
| 5 | **Support** - what holds the shaft? | Bearings, seals and dampers | s7 | 3 | f6 |
| 6 | | Lubrication and oil system | s8 | 3 | s7 |
| 7 | | Gearboxes | s9 | 3 | s7 |
| 8 | **Years** - will it last? | Creep and lifing | s4 | 4 Graduate | s3, x3 |
| 9 | | Fracture mechanics and damage tolerance | s11 | 4 | s3 |
| 10 | **The whole rotor** - will it shake itself apart? | Rotordynamics | s6 | 4 | f6, s2 |
| 11 | | Containment, bird strike and FOD | s10 | 4 | s2, x8 |
| 12 | **Frontier** | Probabilistic design and lifing | s12 | 5 PhD | s11, f7 |
| 13 | | Mistuning and nonlinear dynamics | s13 | 5 | s5, s6 |

`ORDER = ['s1','s2','s3','s5','s7','s8','s9','s4','s11','s6','s10','s12','s13']`.

External prerequisites (f5, f6, f7, f8, x2, x3, x8) show in a "Builds on" row as links to `../../knowledge-tree/index.html#concept-<id>` (verified in the tree's `routeHash()`: it matches exactly `#concept-s1`, `#module-s`, `#course`, with a dash; `#concept=s1` does **not** open the concept there). Each gets a tick if its id is in `jet-tree-learned`. A missing prerequisite never blocks; it shows a one-line refresher instead ("Not met stress and strain yet? Thirty-second version: stress is force shared over area, in MPa. Strength is the stress a material can take.") Write one refresher per external id (max 30 words each).

### 2.2 App states

`S = { view: 'intro'|'home'|'lesson', concept: id|null, step: 0..6, sheet: null|'maths'|'deeper'|'check'|'route'|'exercises'|'search', speed: 0..1.1, lens: auto, level: 1..5, explode: bool, motion: bool, sound: bool }`

- **home**: rig in overview pose, slowly turning, lever live (the intro's pull readout stays as the home "toy"). Floating card: eyebrow "Module 9 · Structures and rotordynamics", title serif *"Holding it together"*, one line "A washing machine on spin, at 10,000 rpm, for 30 years. Here is how engineers keep it in one piece.", a **Next up** card (first unlearned stop in ORDER: name, everyday line, level chip, "about 12 min") with primary **"Start"/"Continue"**, and "or try" picks: the three crowd-pleasers **"Burst a disc" (s1 Try it)**, **"Whirl a shaft" (s6 Try it)**, **"Let a blade go" (s10 Try it)**. Clicking any rig part jumps to its concept (picking table 4.6).
- **lesson**: one concept, one of seven steps (2.4).

### 2.3 Chrome (all layouts)

- **Top bar** (56 px; 52 on phone): left wordmark link "Jet Engine Academy" -> `../../knowledge-tree/index.html#module-s` (short "JEA" on phone) with a back chevron and tooltip "Back to the knowledge tree"; centre (wide/pane) the sticky **chapter nav**: six pills "Spin · Shake and wear · Support · Years · Whole rotor · Frontier", current one outlined, each opens its first unlearned stop; right: progress pill (ring + "4 / 13"), opens route sheet; level filter button; search (magnifier); controls (explode, lens labels, motion, sound, theme) as icon buttons on wide/pane and one "controls" popover on phone.
- **Route rail** (bottom, 92 px on wide/pane): a horizontal line with 13 nodes grouped into six labelled segments, like a metro map. Node states: learned (filled orange tick), current (orange ring, label always shown), available (hollow), above current level filter (hollow, 50% opacity, small "PhD"/"Grad" tag). Hover/focus shows name + everyday line. The rail is the sticky section nav between concepts. On phone it is a swipeable strip at the top of the bottom sheet showing prev · current · next with chapter name, and the full route lives in the route sheet.
- **Speed lever**: always present in home and lesson. Wide/pane: vertical lever at the right edge of the rail zone (56 x 220 px track, big 48 px orange knob, mono readout above: "62% · 1,490 rpm"). Phone: horizontal slider docked on the top edge of the bottom sheet. Range 0-110%; 100% is a notch ("red line") with light magnetic snap; 100-110% zone hatched red ("overspeed"). Keyboard: arrows 1%, PageUp/Down 10%, Home/End. Each concept defines `rpm100` (what 100% means) and optional bands drawn on the track (e.g. "cruise band", "critical speed"). The lever animates with a critically damped spring (w = 6 s^-1) so the rig "spools". `aria-label="Rotor speed"`, `aria-valuetext="62 percent, 1,490 rpm"`.
- **Level filter**: popover with five chips Beginner · Intermediate · Advanced · Graduate · PhD / research, plus three presets matching the tree's profile switch: "New to this" (levels 1-2), "Student" (1-4), "Researcher" (all). Default from `jet-tree-prof` (`new`/`student`/`researcher`), else "Student". The filter does three things: (a) steps above the level are folded behind "Show the <level> view" rather than hidden; (b) stops above it are dimmed on the rail but still reachable; (c) "next up" skips to stops within level until those are done, then says "You have finished everything at your level. Ready for the graduate stops?".
- **Search** (`/` or magnifier): forgiving search over concept names, summaries, everyday hooks, glossary terms (about 60 terms: hoop stress, burst margin, LCF, HCF, Goodman, Larson-Miller, Campbell, engine order, critical speed, whirl, squeeze film, DN, labyrinth, scavenge, chip detector, star gear, planetary, containment, FOD, Paris law, K_Ic, POD, B0.1, mistuning, nodal diameter...). Reuse the tree's fuzzy scoring (prefix > word > trigram). Results jump to concept + step. Empty state: "Nothing for 'x'. Try a part (disc, bearing), a worry (crack, vibration) or an everyday thing (paperclip, washing machine)."

### 2.4 The lesson: seven steps, one idea per screen

Step strip (sticky at the top of the caption card; this is the "sticky row of section links" within a concept): `Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check`. Each is a tab with a tiny level dot. Done steps get a tick. Arrow keys / swipe move between steps. The primary button always names the next thing: "Next: feel it", "Next: where it lives", "Next: the maths", "Now try it", "Go deeper", "Check yourself", then "Mark as learned".

| Step | Level tag | Where it shows | Rig behaviour |
|---|---|---|---|
| 1 Hook | Beginner | Caption card over stage: small everyday pictogram (inline SVG, 96 px), 1-2 sentences, the **surprise** as a tap-to-reveal prediction ("What do you think?" two or three options) | Hook pose; rig calm |
| 2 Intuition | Beginner | Caption card + one "feel" control (often just the speed lever) | Lens on; direct labels |
| 3 In the engine | Intermediate | Caption card + 3-4 numbered callouts on the rig; "real engine" fact chips with sources | Engine pose; parts labelled |
| 4 The maths | concept level | **Sheet** (paper): derivation in 3-6 numbered steps, each "In words" line then the equation, then a worked example with a real engine | Rig stays visible beside/behind; symbols hover-highlight parts (hover `r` -> radius line on rig) |
| 5 Try it | Beginner controls, advanced fold | Caption card collapses to a control dock; **scope** opens | Fully live |
| 6 Go deeper | Graduate / PhD | Sheet: research view, key equations, reading list | Deep pose or figure |
| 7 Check yourself | mixed (each question tagged) | Sheet: quiz | Rig reacts to right answers (small celebration: one orange pulse along the route node) |

Rules:
- Caption card text <= 70 words per step. Sheets may be longer but use 16/24 type, max 62 ch measure, sub-headings every ~120 words.
- Equations: render as HTML/CSS (no MathJax). Use a small `eq()` helper producing `<span class="eq">` with `<sup>/<sub>`, fraction as inline-flex column, Greek letters as Unicode, variables in Instrument Serif italic, numbers and units in JetBrains Mono. Every symbol has a `title` and a tap-popover meaning.
- **Mark as learned** button (in the Check step and in the caption footer): toggles id in storage, node ticks with a 600 ms ring-draw, then the **nudge** slides in: "Nice. Next up: *Finite elements* - cutting the blade into Lego bricks. [Next] [Back to route]". Passing the quiz (>= 3 of 4 right, retries allowed) pre-selects the button and says "You have earned this one." Learned is never forced by the quiz.
- **Prev/Next concept** arrows always at the card footer: "< Fatigue" · "Bearings >".
- **Link back to the tree**: card overflow menu item and the "Builds on / Unlocks" row: "Open in the knowledge tree" -> `../../knowledge-tree/index.html#concept-s1`.

### 2.5 Three layouts (same breakpoints as the tree)

`W < 600` phone · `600 <= W < 1100` pane (also when `H < 420`) · `W >= 1100` wide. Classes on `#app`: `phone | pane | wide`, plus `short` (H < 520), `narrow` (pane and W < 760).

- **wide**: stage full-bleed. Caption card left: `left:24px; width:400px; bottom: railH + 40px`, glass dark (`--ctl` + blur 10), left side scrim as in the tree. Scope right: `right:96px; width:420px; top:72px; height:min(420px, 46vh)` glass dark panel, appears on Try it (and as a mini preview on Intuition when the concept says so). Lever at far right. Rail along the bottom. Sheet slides in from the right, width `min(560px, 46vw)`, paper/graphite, full height below the top bar; when the sheet is open the rig's safe rectangle shifts left (`setViewOffset`), the scope docks inside the sheet top if the step is Try it.
- **pane**: caption is a band above the rail (two columns: text left, controls right, cap 226 px with fade scroll, like the tree). Scope overlays the upper-right of the stage at 44% width, 40% height. Sheet slides up from the bottom to 62% height with a drag handle; the stage stays visible above.
- **phone**: stage occupies the top (100dvh minus sheet). Bottom sheet with three detents: **peek** 132 px (step strip + title + primary button), **half** 52% (default in lessons), **full** 92%. The lever is docked on the sheet's top edge at every detent. Scope renders inside the sheet above the controls (height 200 px, full width); the rig stays visible in the remaining top area (at half detent the rig has about 400 px; camera refits to that rectangle). Controls: at most three sliders visible at once; others behind "More controls". Chapter nav becomes a horizontally scrollable chip row under the top bar, hidden on scroll-down inside the sheet. Route sheet replaces the rail.

While the user orbits or drags the rig, caption and scope fade to 0 (`#app.dragging`), and return 300 ms after release (tree behaviour).

### 2.6 Route sheet ("two ways in")

Opens from the progress pill or "See the whole route". Paper sheet. Top: progress ring, "4 of 13 learned · about 1 h 50 left". Then the six chapters as a simple step-by-step list (the "tell me what to do" way in): each stop row = tick box, name, everyday line ("Think of it like: bending a paperclip until it snaps"), level chip, hands-on badge, time. Tapping a row opens that lesson. Bottom: "Exercises and experiments" (section 7 list with links to files in `exercises/`), "Glossary", and "Back to the knowledge tree". Never more than 13 + 6 items visible; PhD chapter folded for "New to this".

### 2.7 Storage (localStorage, all guarded with the tree's `storageOK` probe and in-memory fallback)

| Key | Value |
|---|---|
| `jet-mod-s-learned` | JSON array of concept ids, e.g. `["s1","s3"]` (this module's own key) |
| `jet-mod-s-steps` | JSON `{ s1: 4, ... }` furthest step reached per concept |
| `jet-mod-s-quiz` | JSON `{ s1: [1,1,0,1], ... }` per-question correct flags |
| `jet-mod-s-level` | `1..5` |
| `jet-mod-s-last` | last concept id, for "Continue" |
| `jet-mod-s-intro` | `1` once the intro has been seen |
| `jet-mod-s-theme`, `jet-mod-s-sound` | `light|dark|auto`, `0|1` |

Interop with the tree (same origin when served together): on boot, read `jet-tree-learned` and union any `s*` ids into this module's set; on mark/unmark, also add/remove that id in `jet-tree-learned` (parse, modify, write back; wrap in try/catch; never touch non-`s` ids). Read `jet-tree-prof` for the default level. If the coordinator decides against write-through, it is one function (`syncTree()`), make it easy to switch off.

### 2.8 Hash switches (no query strings)

`#concept=s6&step=try` (step names: hook, feel, engine, maths, try, deeper, check), `speed=85`, `theme=dark|light`, `level=3`, `nogl`, `rm` (force reduced motion), `nointro`, `proof`, `debug`, `tier=high|med|low`, `sheet=route`. Parser identical to the tree's `SW` parser, and additionally accept the tree's dash form `#concept-s6` so links from the tree or other modules can use one convention. Update the hash (replaceState) on concept/step change so links are shareable.

---

## 3. Shared primitives (build these first, and build them beautifully)

### 3.1 The rig (three.js). Full scene spec in section 4.

### 3.2 The lever. Spec in 2.3. API: `Lever.set(pct)`, `Lever.onChange(fn)`, `Lever.bands([{from,to,label,tone}])`, `Lever.rpm100`.

### 3.3 The scope (one canvas chart component, used by every Try it)

`Scope.show({ title, x:{label,unit,min,max,log?}, y:{...}, series:[{id,label,fn|points,tone,dash?}], bands:[], markers:[{id,x|y,label,drag?}], points:[{id,x,y,drag:'xy'|'x'|'y',label}], readouts:[{label,value,unit,tone}], note })`

- Canvas 2D at devicePixelRatio (cap 2). Glass panel on stage (dark always, since it floats on the dark stage); when docked in the sheet it uses sheet tokens.
- Axes: 1 px `--line`, tick labels JetBrains Mono 14 px, axis titles Inter Tight 14 px. Log axes with decade ticks (10^3 style using superscripts). Max 6 ticks per axis.
- Series tones use the course colour language only: `cold` #3f9cff, `warm` #ffb14a, `hot` #ff5a3c, `metal` #b8b2a6, `accent` #ff4f00, `ink`. Direct labels at line ends; no legends.
- A **live marker** (orange dot with a vertical hairline and value flag) follows the lever or the active slider. Draggable handles are 14 px orange discs with 44 px hit area, keyboard-operable (focus + arrows), and announce value via `aria-valuetext`.
- Readout row under the plot: up to four big mono numbers with small labels; tone turns `hot` when a limit is exceeded, with a word, never colour alone ("over the limit").
- Curves animate between states over 250 ms (none under reduced motion). Resize-aware. `Scope.snapshot()` returns the series data for tests.

### 3.4 Dials
One slider component (`<input type=range>` restyled: 4 px track, 24 px knob, filled part orange), label left, mono value right, optional everyday comparator chip under it. Segmented control for materials and modes. All controls >= 44 px tall. A "Reset" text button per Try it.

Materials table (single source of truth, `MAT`): room-temperature, typical, labelled "about" in UI; source line "Typical handbook values (MMPDS-style, ASM); real design uses certified minimums at temperature."

| Key | Name | rho kg/m3 | E GPa | Yield MPa | UTS MPa | Tone |
|---|---|---|---|---|---|---|
| ti64 | Ti-6Al-4V (fan and compressor) | 4,430 | 114 | 880 | 950 | cold-grey |
| in718 | Inconel 718 (discs to ~650 C) | 8,190 | 200 | 1,100 | 1,375 | warm-grey |
| steel | High-strength steel (shafts) | 7,850 | 205 | 950 | 1,100 | grey |
| al7075 | Aluminium 7075-T6 | 2,810 | 72 | 505 | 570 | light grey |
| cfrp | Carbon fibre hoop-wound (along fibres) | 1,600 | 140 | - | 1,500 | charcoal |

### 3.5 Predict-then-reveal
Every Hook and every Try it opens with one prediction chip row: a question and 2-3 answers. Tapping an answer does not block anything; it records the guess, then the control that tests it pulses once ("Try it: double the thickness"). When the learner performs the action, a verdict line appears: "You guessed it would halve. It did not move. Here is why..." This is the "counter-intuitive" engine of the page; each concept's predictions are specified in section 5.

### 3.6 Quiz
One question at a time, 4 per concept, each tagged with a level dot. Options as large rows. On choice: correct -> green-free feedback (use a tick + "Yes." + one-line why); wrong -> the option shakes 4 px once (not under reduced motion), shows *that option's own* explanation (specified per option in section 5), and lets the learner try again. Score row "3 of 4 first time". Questions above the level filter are folded: "One graduate-level question hidden. Show it".

### 3.7 Sound (optional, off by default, only after a user gesture)
WebAudio, three uses only: s5 "tap the blade" (decaying sines at the mode frequencies), s6 a soft hum whose loudness follows whirl amplitude, intro comparison ticks. A speaker toggle in controls. Never autoplay.

---

## 4. The rig: 3D scene spec

Schematic, not a specific engine. Axis along +x (front = -x). Units: scene metres (1 unit ~ 1 m at fan scale). Build procedurally; reuse the tree's helpers (lathe shells, lofted NACA blade, instancing, PMREM RoomEnvironment, bloom, ACES + vignette + grain final pass, `setViewOffset` safe-rectangle framing, invisible pick proxies, tier watchdog high -> med -> low -> 2D).

### 4.1 Parts (group names are used by lenses and picking)

| Group | Geometry | Notes |
|---|---|---|
| `gShaft` | Tube, radius 0.09, x from -2.3 to 2.3, 96 segments along x so it can bend. A second, concentric outer stub (HP spool, radius 0.16, x 0.2 to 1.9) appears only in s6 Go deeper and s7 (inter-shaft idea). | Vertex shader displacement for whirl (4.4). Dark steel. One painted orange dot + white line along it ("heavy spot" and key phasor) visible in s6/s7. |
| `gDisc` | Lathe profile of a real disc section at x = -1.0: bore radius 0.18, thick hub ("cob") width 0.34 up to r 0.30, thin web width 0.09 from r 0.30 to 0.50, rim width 0.26 from r 0.50 to 0.58. 96 radial x 8 profile segments, vertex colours. | A second "flat" version (uniform thickness 0.12, bore adjustable 0-0.35) swaps in for s1 Try it (ring/disc modes), morphing over 400 ms. |
| `gBlades` | 24 instanced blades on the disc, root r 0.58, tip r 1.25, chord 0.30 root to 0.22 tip, twist 35 deg, 10 spanwise x 6 chordwise segments, per-instance attributes: `aAmp`, `aPhase`, `aHeat`, `aSel`, `aGone`. | Vertex shader bends each blade in mode shapes (4.4). Blade 0 is "the blade" (selected orange in intro, s1, s5, s10). |
| `gRing` | Containment ring around the blades: inner r 1.30, thickness 0.06 (scaled by s10 slider), width 0.70, with a 100 deg cut-away sector facing the camera and painted cut faces (tree style). Kevlar wrap variant: outer woven-texture band (procedural stripes), r 1.36-1.46. | Visible at 25% opacity everywhere except s10 (100%). |
| `gTurb` | Smaller disc at x = +1.25: rim r 0.55, 40 instanced short blades to r 0.72, shrouded tips. Blade material supports heat colouring and stretch (`uCreep`). | Hero of s4. |
| `gBrgF` | Front bearing at x = -1.9: **ball** bearing: inner race, 14 balls, cage, outer race, inside a "squirrel cage" spring housing (ring with 12 slender bars) and an oil-film gap (translucent amber shell, thickness exaggerated to 0.02) inside a static housing. Sectioned (front quarter cut) so the balls are visible. | Balls orbit at cage speed ~0.4 x shaft speed (true kinematics: about 0.4-0.45). |
| `gBrgR` | Rear bearing at x = +2.0: **roller** bearing, 18 rollers, same damper housing. | Rollers allow axial slide in s7. |
| `gSeal` | Labyrinth seal at x = +0.55: rotating drum with n fins (default 5) against a static honeycomb land; leak flow shown as small blue dashes swirling in each cavity. | n and clearance driven by s7. |
| `gGear` | Planetary gearbox at x = -2.75, outer r 0.55: sun (on input shaft), 5 planets on a carrier, ring gear; output flange to the bladed disc's stub. Teeth are real involute-ish extrusions only on tier high; on med/low use toothed normal-map silhouettes (48-gon with alternating radius). | Hidden (scaled to 0.001, slid forward) except in s9 and home/overview where it sits small on the nose. In s9 the bladed disc is driven by the output member at the computed ratio and direction. |
| `gOil` | Tubes (radius 0.012) from a tank (small cylinder under the rig at x = 0, y = -1.1) through a pump block and filter to both bearings and the gearbox; return tubes; particles flowing (instanced dots, amber for feed, frothy pale for scavenge). | Visible in s8 (100%), s7 (30%). |
| `gStand` | Minimal test-stand: two A-frame pylons under the bearings, floor grid disc fading into the stage glow. | Pylons shake in s6/s10 proportional to transmitted force. |

Triangle budgets: high 380k, med 240k, low 130k. Draw calls <= 70. No shadows.

### 4.2 Materials and colour language

- Metal: warm greys (`#8e8880` Ti-like, `#a49a8a` Ni-like, `#5c5f66` steel), roughness 0.38-0.55, env-mapped.
- Selected / important: `#ff4f00` emissive rim.
- **Stress lens** (s1, s2, s3, s11): scalar 0..1 = stress / yield. Ramp: 0 metal grey `#8e8880` -> 0.5 amber `#ffb14a` -> 0.85 orange `#ff4f00` -> 1.0+ hot red `#ff2a1a` with emissive pulse above 1.0 (bloom picks it up). Never use blue for stress (blue is cold air).
- **Heat lens** (s4, s8): cold-air blue `#3f9cff` (<= 100 C) -> grey -> orange -> red-white (>= 1,100 C), same ramp as the tree's heat view.
- **Vibration lens** (s5, s13): metal stays grey; root strain glows orange proportional to amplitude; ghost trails (two translucent copies at +/- amplitude) show the mode shape.
- **Oil**: amber `#e0a030` feed, pale froth `#e9dcb0` scavenge.
- Direct labels: HTML labels with 1 px leader lines (tree's `#leader` SVG approach), max 5 at once, JetBrains Mono 14 px.

### 4.3 Motion

- Visual spin rate is a mapping, not true rpm: `rev/s_visual = 0.15 + 1.6 * speed^1.2` (speed 0..1.1). Above 60% add a blade-row blur disc (semi-transparent streaked annulus, opacity 0..0.5) so it reads as "fast" without strobing. A **"Strobe"** toggle (s5, s6, s13) freezes rotation in the rotating frame so vibration and bow can be studied; this is also what reduced motion uses by default.
- Camera flights 900-1,400 ms ease-in-out between poses; orbit (drag), zoom (wheel/pinch, limits 0.6x-2.5x of pose distance), double-tap resets to the pose.
- **Explode** (controls button): parts separate along x with labels: gearbox, front bearing + damper, bladed disc, ring, seal, turbine disc, rear bearing. 1.2 s. Available in home and every "In the engine" step.

### 4.4 Deformations (vertex shaders; amplitudes exaggerated and always labelled "movement exaggerated x N")

- **Blade modes** (local blade coords: s = 0 root .. 1 tip spanwise, c = -0.5..0.5 chordwise):
  - 1F (first flap): out-of-plane displacement `w = A * (s^2 * (3 - s) / 2)`.
  - 1T (first torsion): rotation about the span axis `theta = A * sin(pi s / 2)`, so displacement `c * theta`.
  - 2F: `w = A * (s^2) * (1 - 1.38 s) * 2.6` (node near 72% span).
  - Time: `sin(2 pi f_vis t + aPhase)`, with `f_vis` a slow visual frequency (1.5-4 Hz) independent of the true Hz shown on the scope.
- **Shaft whirl**: centreline offset `(y, z) = A(x) * (cos(psi), sin(psi))`, `psi = spin angle - phase lag`. Mode shapes between bearings at xF = -1.9, xR = 2.0 with `xi = (x - xF)/(xR - xF)`:
  - bounce (rigid, soft supports): `A(x) = 1`
  - rock (rigid, conical): `A(x) = 2 xi - 1`
  - 1st bend: `A(x) = sin(pi xi)` (discs ride the bow)
  - 2nd bend: `A(x) = sin(2 pi xi)`
  Discs, blades and bearing inner races follow the centreline (translate + tilt by the slope). Orbit trace: a fading orange circle drawn at the disc centre.
- **Creep** (`uCreep` 0..1 on turbine blades): span stretch up to +6% and slight untwist, tip gap gauge closes.
- **Burst** (s1): disc splits into three 120 deg sectors that fly tangentially in slow motion (time scale 1/200), fade after 2.5 s; "Reset" reassembles. Under reduced motion: sectors separate 0.3 units and stop, with labels.
- **Blade-off** (s10): section 5, s10.

### 4.5 Poses (az/el in degrees about the target, `box` = width x height of world rectangle fitted into the safe rectangle; portrait poses for phone in brackets where different)

| Pose | az | el | target (x,y,z) | box | Used by |
|---|---|---|---|---|---|
| overview | 38 [28] | 12 | (-0.1, 0, 0) | 6.4 x 3.4 [6.2 x 3.6] | home, intro start |
| discFront | 12 | 8 | (-1.0, 0, 0) | 3.0 x 3.0 | intro end, s1, s13 |
| discSection | 78 | 4 | (-1.0, 0.45, 0) | 1.6 x 1.3 | s1 engine/maths (cut face of disc), s11 |
| blade | 30 | 14 | (-1.0, 0.92, 0) | 1.2 x 1.5 | s2, s3, s5 |
| shaftSide | 90 | 10 | (0, 0, 0) | 5.4 x 2.4 [rotate rig: az 60, 5.0 x 3.2] | s6 |
| bearing | 55 | 16 | (-1.9, 0, 0) | 1.3 x 1.2 | s7 |
| seal | 70 | 10 | (0.55, 0.22, 0) | 0.9 x 0.7 | s7 seal tab |
| oil | 48 | 20 | (0, -0.4, 0) | 6.0 x 3.6 | s8 |
| gear | 18 | 10 | (-2.75, 0, 0) | 1.6 x 1.6 | s9 |
| turbine | 40 | 12 | (1.25, 0.45, 0) | 1.2 x 1.3 | s4 |
| ringCatch | 8 | 18 | (-1.0, 0, 0) | 3.4 x 3.2 | s10 |
| bore | 82 | 2 | (-1.0, 0.22, 0) | 0.7 x 0.6 | s11 try |

Self-test must verify every pose's key part is inside the safe rectangle at 390 x 844, 820 x 900, 1280 x 800 (as the tree's "Framing" check).

### 4.6 Picking (home and "In the engine")
Proxies: blades/disc -> s1 (shift-click or second tap offers s5, s13), ring -> s10, shaft -> s6, bearings -> s7, seal -> s7 (seal tab), oil tubes/tank -> s8, gearbox -> s9, turbine disc -> s4. Hover: part brightens, label shows "Bearings, seals and dampers - skateboard bearings at 10,000 rpm". Keyboard: Tab cycles proxies in ORDER, Enter opens.

---

## 5. The 13 concepts

Format for each: **Hook** (caption copy, prediction) · **Intuition** · **In the engine** · **The maths** · **Try it** (controls, equations, defaults, feedback) · **Go deeper** · **Check yourself** (correct option marked [x]; every wrong option has its own explanation) · **Rig state**. Copy in quotes is final copy. "Surprise" lines are the counter-intuitive beats and must appear on the page.

Helper used throughout: `w = rpm * 2 pi / 60` (rad/s); `v = w r` (m/s).

---

### s1 · Centrifugal stress in blades and discs (Intermediate) · chapter Spin
`rpm100`: 2,400 (blade and intro), 15,000 in the Disc and Ring tabs of Try it. Pose discFront -> discSection.

**Hook.** Pictogram: bucket on a rope. "Swing a bucket of water round your head. Feel the rope tug? Now imagine the bucket is a 15 kg fan blade, the rope is a strip of titanium, and you spin it 40 times a second. The tug is about 97 tonnes."
Prediction: "To stop a spinning ring bursting, you make it twice as thick. Its burst speed..." [doubles] [goes up a bit] [does not change]. Reveal: "Does not change. Twice the metal carries twice the load, but it also *is* twice the load. A spinning part is its own cargo." **(Surprise 1.)**

**Intuition.** Lever live; blade 0 orange with the pull arrow; disc in stress lens. Copy: "Every bit of metal wants to go straight. The disc keeps pulling it round in a circle. That pull is stress. It grows with the *square* of speed: the lever's last 10% adds as much stress as its first 44%." Feel-control: the lever, plus a tiny toggle "steel / titanium / carbon": "Heavier metal pulls harder on itself. What matters is not strength. It is strength *per kilogram*."

**In the engine.** Callouts on the sectioned disc: (1) "Blade root: carries the whole blade." (2) "Rim: holds 24 blade roots (dead weight, it adds load but no hoop strength)." (3) "Web: thin on purpose." (4) "Bore: the hole in the middle, where hoop stress is highest. That is why hubs are fat." Fact chips: "CFM56-7B fan: 24 titanium blades, 1.55 m across, 5,175 rpm at 100% N1 -> tips at about 420 m/s, Mach 1.2. The tips are supersonic." · "Its core spins at about 14,460 rpm (100% N2)." · "GE90-115B fan: 3.25 m, 2,355 rpm, tips about 400 m/s." (Source line: FAA/EASA type-certificate data sheets; tip speeds computed pi D N / 60.) **(Surprise 2: big fans turn slowly and small cores turn fast, yet rim speeds all land near 400-470 m/s, because that is where the metal runs out.)**

**The maths** (sheet).
1. In words: a small lump `dm` at radius `r` needs an inward force to stay in its circle. `dF = dm · w^2 r`.
2. Thin ring. Cut the ring in half; the two cut faces hold the half-ring's outward pull. Result: `sigma = rho · w^2 r^2 = rho · v^2`. In words: "Hoop stress in a thin spinning ring is just density times rim speed squared. No thickness. No radius. Only how fast the rim moves and how heavy the metal is."
3. Burst rim speed: `v_burst = sqrt(UTS / rho)`. Table (computed): Ti-6Al-4V 463 m/s · IN718 410 m/s · high-strength steel 374 m/s · aluminium 7075 450 m/s · hoop-wound carbon fibre about 970 m/s. "`UTS / rho` is called specific strength. It is the true currency of rotating parts."
4. Blade as a tapered bar from hub `r_h` to tip `r_t`, area falling linearly to `k = A_tip / A_root`: root stress `sigma_root = rho w^2 L [ r_h (1 + k)/2 + L (1 + 2k)/6 ]`, `L = r_t - r_h`. With `k = 1` it becomes `rho w^2 (r_t^2 - r_h^2)/2`: "no area in it. A fatter blade is not a safer blade. A *tapered* one is." **(Surprise 3.)**
5. Flat disc of uniform thickness, outer radius `b`, `nu = 0.3`. Solid: stress at the centre `sigma = (3 + nu)/8 · rho v^2 = 0.41 rho v^2`. With a small central hole: bore hoop stress `(3 + nu)/4 · rho v^2 = 0.83 rho v^2`. "Drill the tiniest hole through the centre and the stress there doubles." **(Surprise 4.)** General annulus (bore `a`): `sigma_r = (3+nu)/8 · rho w^2 (a^2 + b^2 - a^2 b^2 / r^2 - r^2)`, `sigma_theta = (3+nu)/8 · rho w^2 (a^2 + b^2 + a^2 b^2 / r^2 - (1+3nu)/(3+nu) r^2)`.
6. Burst. Ductile discs burst when the *average* hoop stress across the section reaches about the UTS (Robinson's criterion): `sigma_avg = rho w^2 (a^2 + a b + b^2)/3`. Rules require burst above roughly 120% of the maximum permitted speed (CS-E 840 / FAR 33.27; say "about").
Worked example A (blade): Ti-6Al-4V, `r_h` 0.25 m, `r_t` 0.775 m, 5,175 rpm (CFM56-7B-like). Uniform: 350 MPa. Tapered `k` = 0.3: 207 MPa, against a yield of about 880 MPa. Worked example B (disc): flat IN718 disc, `a` 0.06, `b` 0.25 m, 15,000 rpm: rim speed 393 m/s, bore hoop 1,055 MPa (close to yield 1,100), rim hoop 281 MPa, average hoop 546 MPa, burst at about 23,800 rpm (margin 1.59). "A flat disc wastes metal at the rim and overloads the bore. Hence the cotton-reel shape."

**Try it: "Spin to burst".** Scope + rig. Tabs: **Ring · Disc · Blade**. Material picker (5 materials). Lever = speed.
- *Ring*: slider radius 0.10-1.60 m (default 0.30), thickness 5-80 mm (default 20; proves it does nothing). Readouts: rim speed (m/s, plus "Mach x at sea level"), hoop stress (MPa), % of UTS, burst rpm. Scope: stress vs rim speed parabola for all five materials, each ending at its burst point; live marker. Feedback lines: under 60% "Comfortable." · 60-90% "Working hard. Real discs live here." · 90-100% "Past yield: it is stretching for good." · >= 100% triggers the burst animation and "Burst at {v} m/s rim speed. Change the radius and try again: it bursts at the same rim speed."
- *Disc*: sliders bore radius 0-0.15 m (default 0.06; value 0 = solid), outer radius 0.15-0.45 (default 0.25), blade load at rim 0-200 MPa (default 0). Scope: `sigma_theta(r)` (accent) and `sigma_r(r)` (cold... use `metal`) vs radius, yield and UTS lines, average-hoop line (dashed). Disc on the rig coloured by `sigma_theta(r)/yield`. Rim load adds `sigma_r += s_rim b^2/(b^2-a^2) (1 - a^2/r^2)`, `sigma_theta += s_rim b^2/(b^2-a^2) (1 + a^2/r^2)`, and `sigma_avg += s_rim b/(b - a)`. Readouts: bore stress, average hoop, burst rpm (average hoop = UTS), burst margin vs lever-100%. Special feedback when the bore slider leaves 0: "You just drilled a pinhole. Centre stress went from {x} to {2x} MPa."
- *Blade*: sliders hub radius 0.15-0.60 (0.25), tip radius 0.40-1.70 (0.775), taper k 0.2-1.0 (1.0), "thickness" 50-200% (decorative for stress: readout does not move; verdict line fires). `rpm100` here 5,175. Scope: stress along the span, `sigma(r) = rho w^2 / A(r) · integral_r^rt A r dr` (do it numerically, 100 points), root value flagged.
Predictions: (Ring) the thickness one above. (Disc) "Solid disc or disc with a small hole: which has the lower peak stress?" (Blade) "Which helps more: a blade twice as thick, or one tapered to 30% at the tip?"

**Go deeper** (Graduate). Sub-heads and content:
- *Why real discs are shaped like a cotton reel.* Stodola's "disc of uniform strength": thickness `t(r) = t_0 exp(-rho w^2 r^2 / (2 sigma))` gives equal stress everywhere but allows no bore; real hubs thicken to shield the bore.
- *Burst is plastic.* Elastic peak stress does not predict burst; ductile redistribution means average hoop stress x a burst factor (0.75-1.0, from spin-pit tests) does. Over-speed proof and cold-spin (autofrettage of the bore).
- *What else loads a disc.* Thermal gradients (rim hot, bore cold at take-off; reversed on shutdown) often equal the centrifugal stress; blade fixings (dovetail, fir tree) and their contact stress; bolt holes as stress raisers (leads to s11).
- *Composite fan blades* and why hoop-wound rings (bling) are attractive: the 970 m/s number.
- Reading: Timoshenko and Goodier, *Theory of Elasticity* (rotating discs); Saravanamuttoo et al., *Gas Turbine Theory* (mechanical design chapter); Rolls-Royce, *The Jet Engine* (5th ed., 2005); Robinson, "Bursting tests of steam-turbine disk wheels", Trans. ASME 66 (1944); EASA CS-E 840, FAR 33.27; Mattingly, Heiser and Pratt, *Aircraft Engine Design* (2nd ed., ch. 8 and app. N: rim, web, bore sizing).

**Check yourself.**
1. (Beginner) Spin a rotor twice as fast. Centrifugal stress becomes... [x] four times · twice ("Pull goes with speed squared: double speed, four times.") · eight times ("That is power in a fluid, not stress here.") · unchanged ("Speed is the whole story.")
2. (Intermediate) Two thin rings, same titanium, same rim speed; one is 10 cm across, the other 2 m. Hoop stress? [x] the same · higher in the big one ("At equal rim speed the big one turns more slowly; `rho v^2` is identical.") · higher in the small one ("Same reason: only `v` and `rho` count.") · depends on thickness ("Thickness cancels: more metal carries more but weighs more.")
3. (Intermediate) Which material lets a ring spin fastest before bursting? [x] the highest strength-to-density ratio · the strongest ("Steel is stronger than aluminium but heavier; aluminium wins on rim speed.") · the stiffest ("Stiffness sets stretch, not burst.") · the densest ("Density is the enemy.")
4. (Advanced) Why are disc hubs so much thicker than their webs? [x] hoop stress peaks at the bore, so metal is put there · to balance the rotor ("Balance is done by tiny corrections, not hub shape.") · to carry torque ("Torque stress is small beside hoop stress.") · casting needs it ("Discs are forged, and shape follows stress.")

**Rig state.** Stress lens on disc + blades (stress/yield of the chosen tab's model mapped onto geometry by radius). Ring tab swaps in a plain ring; Disc tab the flat disc; Blade tab isolates blade 0 (others 15% opacity). Label "Hoop stress" with an arrow tangent to the rim and "Radial stress" along a spoke.

---

### s2 · Finite element analysis (Advanced) · chapter Spin
`rpm100` 5,175. Pose blade.

**Hook.** Pictogram: Lego bricks forming a curve. "You can not solve a real disc with a pencil: it has bolt holes, fillets, fir-tree slots. So we cheat. Cut it into thousands of tiny bricks, each simple enough for school algebra, and let a computer do the algebra a million times."
Prediction: "A model with *one* element gets the blade's tip movement..." [badly wrong] [roughly right] [exactly right]. Reveal after Try it: "Exactly right. And its root stress is 41% too low. An FE model can be perfect where you are not looking and wrong where you are." **(Surprise 1.)**

**Intuition.** Blade 0 becomes a chain of n springs and masses (rig shows bricks with node dots). "Each brick is a spring. Each node is where springs shake hands. The computer finds the one set of node movements where every handshake balances." Feel-control: element count 1-2-4-8; bricks recolour (constant stress per brick, a staircase).

**In the engine.** Callouts on the sectioned disc with a mesh overlay (drawn lines, dense at the bore fillet and a bolt hole): "Small elements where stress changes fast" · "Coarse where it is calm" · "Boundary conditions: where it is held, how it is loaded (spin, temperature, blade pull)" · "Cyclic symmetry: model one 15-degree slice of 24, not the whole wheel." Fact chips: "A modern disc model: 1-5 million degrees of freedom; a whole-engine model for blade-off: tens of millions (about)." · "CalculiX, the free solver you will use below, was written by engineers at MTU Aero Engines (Dhondt and Wittig)."

**The maths.**
1. In words: a bar element of length `h`, area `A`, modulus `E` is a spring of stiffness `EA/h`. Element matrix `k_e = (EA/h) [[1,-1],[-1,1]]`.
2. Spin load on an element between `r_1, r_2`: share the body force `rho w^2 r A` to its two nodes with the same shape functions ("consistent" load): `f_1 = rho w^2 A h (2 r_1 + r_2)/6`, `f_2 = rho w^2 A h (r_1 + 2 r_2)/6`.
3. Assemble: add element matrices where they share nodes -> `K u = f`. Fix the root node (`u_0 = 0`). Solve.
4. Stress in each element: `sigma = E (u_2 - u_1)/h`, constant per linear element.
5. Verify. (a) Reactions: root force must equal total load, always, even with one element. (b) Refine and watch the answer stop changing. (c) Compare with a hand sum (s1): `sigma_root,exact = rho w^2 (r_t^2 - r_h^2)/2`.
6. Convergence: linear elements, root-stress error proportional to `h` (halve the element, halve the error); displacement error proportional to `h^2`; quadratic elements, stress error proportional to `h^2`.
Worked example: the s1 blade (Ti, 0.25 -> 0.775 m, 5,175 rpm, uniform). Exact root stress 350.0 MPa; tip stretch 0.944 mm. Linear elements root stress error: n=1 -41.5%, 2 -16.5%, 4 -7.2%, 8 -3.3%, 16 -1.6%, 32 -0.8%. Tip displacement: exact for every n (a 1D quirk: with consistent loads, nodal values are exact for a uniform bar). Quadratic: 8.5%, 2.1%, 0.53%, 0.13%, 0.03%, 0.008%.

**Try it: "Lego blade".** Controls: element count stepper 1·2·4·8·16·32 (default 1); element type segmented Linear | Quadratic; toggle "Tapered blade (k = 0.4)" (then exact root 227.1 MPa and tip displacement is no longer exact: linear tip errors +10.2%, +3.1%, +0.81%, +0.21%, ...; root -26.4%, -8.8%, -3.2%, -1.3%, -0.56%, -0.26%); toggle "Show where FE is most accurate" (marks element mid-points: superconvergent points). Solve live in JS (tridiagonal/banded Gaussian solve; quadratic elements 3x3 with 3-point Gauss).
Scope has two views (tabs on the scope): **Stress along the blade** (exact curve in ink, FE staircase or piecewise-linear in accent, root values flagged with % error) and **Error vs elements** (log-log; points for root stress error and tip displacement error; guide lines of slope -1 and -2 labelled "halves each time" and "quarters each time"). Readouts: root stress FE, exact, error %, reaction check "Root reaction = total spin load: {x} kN = {x} kN" with a tick.
Feedback: n=1 "One brick. Tip movement is spot on. Root stress is {e}% low. The brick can only hold one stress, so it reports its average." · n=8 "Error halves every time you double the bricks. That steady pattern is how you know to trust it." · quadratic "Smarter bricks beat more bricks: 4 quadratic elements match 32 linear ones." · on first refine: verdict on the prediction.
Rig: blade 0 split into n bricks coloured by element stress on the stress lens; node dots; exaggerated stretch x200 labelled.

**Go deeper** (Graduate).
- Weak form and Galerkin in five lines: `integral E A u' v' dr = integral rho w^2 r A v dr` for all test functions `v`; FE picks `u, v` from piecewise polynomials. Why energy-norm error is minimised (Cea's lemma), and why nodal exactness happens in 1D (the Green's function lies in the FE space).
- h- versus p-refinement; a-posteriori error (Zienkiewicz-Zhu stress recovery); superconvergent points.
- **Singularities** (Surprise 2): "At a perfectly sharp re-entrant corner the exact elastic stress is infinite. Refine forever and the number just keeps climbing. If your peak stress never converges, the model is telling you the geometry is wrong, not the mesh. Model the real fillet radius."
- Pitfalls checklist (render as a tick list): units (mm-tonne-s vs SI), rigid-body modes unconstrained, over-constraint that fakes thermal stress, locking in low-order elements (use C3D20R / C3D10), contact at dovetails, cyclic symmetry and nodal diameters for modes, verification versus validation (Roache).
- Reading: Cook, Malkus, Plesha and Witt, *Concepts and Applications of Finite Element Analysis*; Zienkiewicz, Taylor and Zhu, *The Finite Element Method*; Hughes, *The Finite Element Method*; Strang and Fix, *An Analysis of the Finite Element Method*; NAFEMS benchmarks (LE1, LE10); Dhondt, *The Finite Element Method for Three-Dimensional Thermomechanical Applications* (the CalculiX book); Roache, *Verification and Validation in Computational Science and Engineering*.

**Check yourself.**
1. (Intermediate) You refine a mesh and the peak stress changes by 0.5%. What have you learned? [x] the answer has roughly converged for this model · the model matches reality ("Converged only means the maths is solved well; loads and boundary conditions can still be wrong.") · the mesh is too fine ("Nothing says that; it says finer would add little.") · nothing ("A small change on refinement is exactly the evidence we want.")
2. (Advanced) With linear bar elements, which converges faster as the mesh is refined? [x] displacement · stress ("Stress is a slope of displacement; differentiating costs one order of accuracy.") · both equal ("Stress lags by one order.") · neither converges ("Both do, at different rates.")
3. (Advanced) Peak stress at a sharp internal corner doubles each time you halve the mesh. Best response? [x] model the real fillet radius; a sharp corner is a singularity · keep refining ("It will climb forever; the exact answer is infinite.") · use the coarse answer ("That number is an accident of mesh size.") · switch solver ("Every correct solver shows the same thing.")
4. (Graduate) A static model runs but the displacements are astronomically large. Likely cause? [x] an unconstrained rigid-body mode · too many elements ("Size does not cause that.") · wrong density ("That scales the answer; it does not blow it up.") · Poisson's ratio 0.3 ("That is normal.")

---

### s3 · Fatigue: LCF and HCF (Advanced) · chapter Shake and wear
`rpm100` 5,175. Pose blade.

**Hook.** Pictogram: paperclip. "Bend a paperclip once: fine. Bend it back and forth twenty times: snap. No single bend was too much. Metal keeps count."
Prediction: "A blade vibrates gently at 1,200 Hz. Ten million cycles sounds like a lifetime. How long does that take?" [about 3 years] [about 3 months] [about 2 hours]. Reveal: "2 hours 19 minutes. A vibrating blade uses up 'ten million cycles' before lunch. So vibration stress must be low enough to last forever, not just a long time." **(Surprise 1.)**

**Intuition.** Two rhythms shown on the scope as a stress-time trace while the lever is moved: every push of the lever up and back is one big slow cycle ("one flight"), and on top rides a tiny fast ripple ("vibration"). "Engines get tired two ways. **Low-cycle fatigue**: a few big squeezes, one per flight, about 20,000 in a disc's life. **High-cycle fatigue**: billions of tiny shivers from vibration." Feel-control: a button "Fly a flight" (lever auto-cycles 0 -> 100 -> 0 in 3 s; counter "Flights: 1") and a toggle "Add vibration" (blade shivers, ripple appears).

**In the engine.** Callouts: "Disc bore and bolt holes: LCF, counted in flights" · "Blade root and aerofoil: HCF, must be below the endurance limit" · "Blade fixing (dovetail): fretting fatigue, both at once" · "Hot parts add thermal cycles: thermo-mechanical fatigue". Fact chips: "Disc lives are declared in cycles, typically 15,000-30,000 flights (about), and the disc is scrapped at that count whatever it looks like." · "Southwest 1380 (2018): a CFM56-7B fan blade failed from a fatigue crack at its dovetail (NTSB AAR-19/03)."

**The maths.**
1. S-N curve (Basquin 1910): `sigma_a = A · N^b`. In words: "each 10x in life costs a fixed percentage of stress." Illustrative Ti-6Al-4V smooth-bar curve used on this page: `A` = 1,497 MPa, `b` = -0.068 (passes through 800 MPa at 10^4 and 500 MPa at 10^7 cycles, fully reversed). Label it illustrative.
2. Mean stress (Goodman 1899): a steady pull steals fatigue strength. `sigma_a / sigma_e + sigma_m / UTS = 1`. Equivalent fully-reversed stress `sigma_ar = sigma_a / (1 - sigma_m / UTS)`, then `N = (sigma_ar / A)^(1/b)`.
3. Worked example: a blade root with steady centrifugal stress 400 MPa (s1). Allowed vibration stress for 10^7 cycles: `500 (1 - 400/950)` = 289 MPa. At 350 MPa instead: `sigma_ar` = 605 MPa, N = 6.1 x 10^5 cycles = 8.5 minutes at 1,200 Hz. **(Surprise 2: 20% more vibration stress, life from "forever" to minutes.)**
4. LCF is strain-driven (Coffin-Manson): `Delta eps / 2 = (sigma_f' / E)(2N)^b + eps_f' (2N)^c`: elastic part plus plastic part; at a notch the metal yields a little every flight.
5. Adding up mixed cycles (Palmgren-Miner): `D = sum n_i / N_i`; failure near `D = 1`. Count cycles in a real flight with rainflow counting.

**Try it: "Goodman playground".** Material: Ti-6Al-4V (sigma_e 500, UTS 950, yield 880, A 1,497, b -0.068) | IN718 (sigma_e 480, UTS 1,375, yield 1,100, A 1,750, b -0.080; illustrative). Scope left view **Goodman diagram**: x mean stress 0-UTS, y alternating stress 0-800 MPa; Goodman line (ink), yield line `sigma_a + sigma_m = yield` (dashed), shaded "infinite life" region (cold tint), finite-life region above (warm), and constant-life contours for 10^4, 10^5, 10^6. A draggable operating point (default mean 400, alt 150). Scope right view **S-N curve** (log N 10^3-10^9, y `sigma_ar`), live marker at the point's `sigma_ar`. A "cycle rate" segmented control: "1 per flight (4 flights a day)" | "1,200 Hz blade vibration". Readouts: `sigma_ar`, cycles to failure, time to failure in friendly units ("8.5 minutes", "34 years", "practically forever (> 10^9)"), safety factor to the Goodman line.
Lever link: the mean stress follows `400 MPa x (speed)^2` when "Tie mean stress to speed" is on (default on); the learner sees the point slide right and the allowed vibration shrink as speed rises.
Advanced fold "Flight mix (Miner)": three rows (cycle type, `sigma_ar`, cycles per flight): "Full take-off cycle 760 MPa x 1" (about 21,000 flights alone), "Reverse-thrust blip 450 x 1", "Gust/throttle ripple 300 x 30"; editable; output damage per flight and flights to failure, bar showing each row's share. Default result must show the single big cycle dominating.
Feedback lines: in safe region "Below the line: this blade will outlive the aircraft." · above line "Finite life: {t}. In HCF that means redesign, not 'inspect'." · beyond yield "It yields on the first cycle."
Rig: blade 0 on stress lens at the root; shiver amplitude proportional to `sigma_a`; when life < 1 hour a hairline crack decal appears at the root (leads to s11).

**Go deeper** (Graduate).
- Why metals tire: persistent slip bands, crack initiation at surfaces, inclusions and pores; why shot peening (compressive surface stress) and surface finish matter so much.
- Titanium has no true endurance limit; very-high-cycle fatigue (10^9+) and internal initiation. **Surprise 3**: "LCF and HCF multiply each other: a tiny HCF ripple that is harmless alone can halve LCF life once a small crack exists" (HCF/LCF interaction, Nicholas).
- Scatter: identical bars, identical load, lives spread by a factor of 10 (leads to s12).
- Notches: `K_t`, notch sensitivity, Neuber's rule. Fretting at dovetails. Thermo-mechanical fatigue in-phase/out-of-phase.
- The US Air Force HCF programme (1995-2005) and the move from Goodman to threshold-based design.
- Reading: Suresh, *Fatigue of Materials* (2nd ed.); Dowling, *Mechanical Behavior of Materials*; Nicholas, *High Cycle Fatigue: A Mechanics of Materials Perspective* (2006); Cowles, "High cycle fatigue in aircraft gas turbines: an industry perspective", Int. J. Fracture 80 (1996); Basquin (1910); Coffin (1954); Manson (1953); Miner (1945); MMPDS handbook for data.

**Check yourself.**
1. (Beginner) What makes fatigue different from simply overloading a part? [x] the part fails after many loads that were each survivable · it only happens when hot ("That is creep.") · it needs corrosion ("Corrosion makes it worse but is not required.") · it bends first ("Fatigue cracks often give no visible warning.")
2. (Intermediate) For a disc, one "cycle" of low-cycle fatigue is roughly... [x] one flight · one revolution ("Stress from spin is steady within a flight; it cycles when the engine starts and stops.") · one second ("Nothing reverses each second.") · one overhaul ("Far too few.")
3. (Advanced) A blade carries a steady 400 MPa. Compared with the same blade unloaded, the vibration stress it can stand forever is... [x] lower · higher ("A steady pull helps cracks open; it never helps.") · the same ("That ignores the Goodman line.") · zero ("It is reduced, here to about 290 MPa, not removed.")
4. (Advanced) Why is HCF designed for infinite life while LCF is designed for a counted life? [x] HCF cycles accumulate so fast that any finite life is used up in hours · HCF stresses are bigger ("They are smaller; there are just vastly more of them.") · LCF cannot be calculated ("It can; that is what lifing does.") · regulations happen to say so ("The rule follows from the cycle rate.")

---

### s5 · Blade vibration and Campbell diagrams (Advanced) · chapter Shake and wear
`rpm100` 5,000. Pose blade. Lever bands: "cruise band" 3,800-4,600 rpm.

**Hook.** Pictogram: wine glass and a sound wave. "Run a wet finger round a wine glass and it sings one note. Sing that note back loudly and it can shatter. A blade has notes too. And the engine is a choir that sings louder and higher as it speeds up."
Prediction: "A blade resonates dangerously at one engine speed. You make the blade stiffer. Is it safer?" [yes] [no] [depends where the resonance moves]. Reveal in Try it. **(Surprise 1: stiffer can move a resonance out of the start-up range and into cruise.)**

**Intuition.** "Tap the blade" button: blade 0 rings (1F mode visibly, sound if enabled: 110, 320, 410 Hz decaying). Then: "Every turn of the rotor, each blade flies past the same bumps in the airflow: a strut, a patch of slow air. One bump per turn pushes once per turn. Five struts push five times per turn. Engineers call these **engine orders**: 1EO, 2EO, 5EO." Feel-control: lever. A metronome dot flashes at 3 pushes per rev; when `3 x rev/s` equals the blade's note the blade swings wide and the caption says "That is resonance: the pushes arrive in step with the swing." (Swing analogy line: "Like pushing a child on a swing at exactly the right moment.")

**In the engine.** Callouts: "Upstream struts and vanes: the bumps (their count sets the engine order)" · "Blade modes: first flap (1F), first torsion (1T), second flap (2F)" · "Blades stiffen as they spin: centrifugal pull acts like tension in a guitar string" · "Snubbers, shrouds, wide chords and under-platform dampers are all there to move or calm notes". Fact chips: "Certification needs a blade vibration survey across the whole speed range (FAR 33.83 / CS-E 650)." · "Designers keep 1F clear of 1EO-2EO... in the running range and pass through higher crossings quickly."

**The maths.**
1. Cantilever notes (Euler-Bernoulli): `f_n = (lambda_n^2 / 2 pi L^2) sqrt(E I / (rho A))`, `lambda` = 1.875, 4.694, 7.855. For a flat strip: `f_1 = 0.162 (t / L^2) sqrt(E / rho)`. Thickness in, width out. Note `sqrt(E/rho)` is about 5,000 m/s for steel, titanium *and* aluminium: **Surprise 2: "Swap a steel blade for the same shape in titanium and its note barely moves."**
2. Spin stiffening (Southwell): `f^2 = f_0^2 + S · W^2`, `W` in rev/s.
3. Engine order lines: `f = n · W`.
4. Crossing speed: `rpm = 60 f_0 / sqrt(n^2 - S)`.
5. At resonance the amplitude is the static deflection times `Q = 1/(2 zeta)`. Blades have tiny damping (zeta about 0.002-0.01), so Q is 50-250: a feeble push makes a big swing.
Worked example (the rig's blade): 1F `f_0` = 110 Hz, `S` = 2.5. Crossings: 4EO at 1,796 rpm, 3EO at 2,589 rpm, 2EO at 5,389 rpm (7.8% above the 5,000 rpm red line: the margin). At 5,000 rpm the 1F note has risen to 171.6 Hz.

**Try it: "Campbell diagram".** Scope: x rpm 0-5,500, y frequency 0-600 Hz. Mode lines (warm): 1F (`f_0` 110, S 2.5), 1T (320, 0.3), 2F (410, 6.0), each `f = sqrt((s f_0)^2 + S W^2)` where `s` is the stiffness-scale slider. EO lines 1-10 (ink, thin, labelled at the right edge "1EO"... ). Crossings inside 0-5,500 rpm drawn as rings: size by excitation strength. Red-line marker at 5,000, cruise band shaded. Live vertical marker = lever.
Controls: lever; "Blade stiffness" 70-170% (default 100%; scales every `f_0`); "Damping" zeta 0.002-0.02 (default 0.005); excitation preset segmented: "Clean inlet" (EO strengths F_n = [1: 0.2, 2: 0.6, 3: 0.5, 4: 0.3, 5: 0.2, 6-10: 0.1]) | "5 struts upstream" (adds 5EO = 1.0) | "Crosswind distortion" (2EO = 1.0, 3EO = 0.8); "Strobe" toggle; "Run up" button (lever sweeps 0 -> 100% in 8 s and a response trace is drawn under the diagram).
Response model (drives the rig blade and a strip chart under the Campbell plot, "blade tip swing vs rpm"): `X(rpm) = sum over modes m and orders n of  F_n · g_m / sqrt((1 - r^2)^2 + (2 zeta r)^2)`, `r = n W / f_m(W)`, `g = {1F: 1, 1T: 0.4, 2F: 0.3}`; display amplitude `= X / (X + 20)` soft-clipped to 0..1 so resonances read clearly without hiding small ones. The rig blade's `aAmp` uses the dominant term's mode shape.
Readouts: speed, nearest crossing ("3EO x 1F at 2,589 rpm"), margin of 1F/2EO above red line (%), tip swing (relative).
Feedback: passing a crossing "You just flew through 3EO. Passing quickly is fine. Sitting here is not." · stiffness < 93% "2EO now crosses at {rpm}: inside the running range. Too soft." · stiffness > 147% "3EO has climbed into the cruise band. Stiffer made it worse." · sweet spot "Between the lines across the whole cruise band. That is a tuned blade."
Rig: blade 0 vibrates in the excited mode with ghost trails; root strain glow; other blades at 20% amplitude. Strobe freezes rotation.

**Go deeper** (Graduate).
- Bladed discs vibrate as a family: nodal diameters, travelling waves, and why an engine order `n` only excites the `n`-nodal-diameter pattern (aliasing: `n = k N +/- ND`). SAFE/interference diagrams (Singh) versus Campbell.
- Forced response versus **flutter** (self-excited, not on any EO line; reduced frequency, aerodynamic damping) and non-synchronous vibration.
- Measuring it: strain gauges and telemetry, **blade tip timing** with casing probes, laser vibrometry; modal testing and MAC.
- Damping sources: material (tiny), aerodynamic, friction at roots, shrouds and under-platform dampers (leads to s13).
- Reading: Campbell, "Protection of steam turbine disk wheels from axial vibration", Trans. ASME 46 (1924); Srinivasan, "Flutter and resonant vibration characteristics of engine blades", J. Eng. Gas Turbines Power 119 (1997); Ewins, *Modal Testing: Theory, Practice and Application*; Rao, *Turbomachine Blade Vibration*; Armstrong, "Recommended practice for the vibration analysis of turbine and compressor blading" (1967 era Rolls-Royce practice, cited in Ewins); Singh et al., "SAFE diagram" (1988); Rolls-Royce, *The Jet Engine*.

**Check yourself.**
1. (Beginner) Resonance happens when... [x] the pushes arrive at the blade's own natural rhythm · the pushes are very strong ("Strength helps, but timing is what builds the swing.") · the blade is too stiff ("Any blade has notes; stiffness only moves them.") · the engine is at full power ("It can happen at any speed where lines cross.")
2. (Intermediate) Five struts sit upstream of a rotor turning at 3,000 rpm. How often is each blade pushed? [x] 250 times a second · 50 ("That is once per turn; there are five struts.") · 15,000 ("That is per minute.") · 5 ("Per turn, not per second.")
3. (Advanced) Why do blade natural frequencies rise with engine speed? [x] centrifugal tension stiffens the blade · the blade gets hotter ("Heat lowers stiffness and frequency.") · air pushes harder ("Air loading barely changes the note.") · they do not ("They do: that is why mode lines slope upward.")
4. (Advanced) On a Campbell diagram a crossing sits 3% above the red-line speed. A sensible reaction? [x] worry: frequency scatter between blades and temperature can close a 3% gap · relax, it is outside the range ("Blade-to-blade scatter is easily a few percent.") · make the blade heavier at the tip ("That lowers the note and makes it cross sooner.") · remove damping ("Damping is your friend at a crossing.")

---

### s7 · Bearings, seals and dampers (Advanced) · chapter Support
`rpm100` 10,000. Pose bearing. Lever bands: "critical speed (rigid mounts)" at 4,000 rpm.

**Hook.** Pictogram: skateboard wheel. "Flick a skateboard wheel and it spins for ages on a ring of little steel balls. A jet engine shaft rides on the same idea. Except it carries tonnes, turns 250 times a second, and sits next to a furnace."
Prediction: "To make a spinning shaft run smoother, should its bearings be held as rigidly as possible?" [yes, rigid is smooth] [no, let them float on a cushion]. Reveal: "Float them. Engine bearings sit in a thin film of oil, a tenth of a millimetre thick, and are deliberately allowed to wobble. Rigid mounts ring like a bell." **(Surprise 1.)**

**Intuition.** Three tap-to-try toys on the rig, each one sentence:
1. "Push the shaft along its length" (button): the ball bearing holds (balls ride a groove), the roller bearing lets it slide. "One bearing must locate the shaft. The other must let it grow."
2. "Heat the shaft" (button): shaft glows on the heat lens and lengthens (exaggerated); the roller end slides 7 mm (label), nothing jams. "A 1.5 m steel shaft warmed by 400 C grows about 7 mm. Fix both ends and something breaks." **(Surprise 2.)**
3. "Rigid / floating" toggle with the lever near 40%: rigid mount -> pylons shake hard; floating on oil film -> calm.

**In the engine.** Callouts on the cut-away front bearing: "Ball bearing: takes thrust and radial load, locates the rotor" · "Squirrel cage: a ring of slender bars, a soft spring that centres the bearing" · "Squeeze film: oil between two non-rotating rings; the wobble squeezes it and it soaks up energy like a hand pressed into honey" · "Labyrinth seal: fins that never touch; high-pressure air leaks inward and keeps the oil in". Fact chips: "Main-shaft bearings are M50 or M50NiL tool steel, running at DN (bore in mm x rpm) around 2 million; a 150 mm bearing at 15,000 rpm is 2.25 million." · "A typical two-spool engine has about five main bearings in two or three sumps." · "Net axial thrust on a bearing is the small difference between a huge forward pull from the compressor and a huge rearward pull from the turbine; engineers tune air pressures on disc faces to keep the bearing lightly but always loaded."

**The maths.**
1. Bearing life (Lundberg-Palmgren): `L10 = (C / P)^p` million revolutions; `p` = 3 for balls, 10/3 for rollers. `C` = rated load, `P` = actual load. In words: "double the load, one-eighth the life." L10 is the life 90% of bearings exceed: "by definition one in ten fails earlier." **(Surprise 3.)** Example: C 150 kN, P 6 kN -> 15,625 million revs -> 17,400 hours at 15,000 rpm. At 12 kN: 2,170 hours.
2. Thermal growth: `dL = alpha L dT` = 12e-6 x 1.5 m x 400 K = 7.2 mm.
3. Squeeze-film damper (short bearing, half-film, circular centred orbit): `c = pi mu R L^3 / (2 c_l^3 (1 - eps^2)^(3/2))`. Oil viscosity `mu` 0.005 Pa s, radius R 0.08 m, length L 0.03 m, orbit ratio eps 0.3. Clearance `c_l` 0.10 mm -> 19,500 N s/m; 0.15 mm -> 5,800; 0.25 mm -> 1,250. "Clearance is cubed: 25 microns of wear or tolerance changes everything."
4. Rotor on a sprung, damped support. Shaft stiffness `k`, cage stiffness `k_s`, damper `c`: the disc sees `k_eq = k (k_s + i w c) / (k + k_s + i w c)`. Response `X / e = r^2 / | k_eq/k - r^2 + 2 i zeta_0 r |`, `r = w / w_n`. There is a best damping: too little and the cage resonance is sharp; too much and the film locks solid, so you are back on rigid mounts. **(Surprise 4: more damping is not always calmer.)**
5. Labyrinth leak (Martin 1908): `m_dot = K A p_0 / sqrt(R T_0) · sqrt( (1 - (p_n/p_0)^2) / (n - ln(p_n/p_0)) )`, `A = pi D x clearance`, `K` about 0.7. Example D 0.3 m, clearance 0.25 mm, 10 bar to 5 bar, 700 K: 1 fin 0.245 kg/s, 4 fins 0.147, 8 fins 0.108, 16 fins 0.078. "Doubling fins from 4 to 8 saves 27%. Halving the clearance saves 50%."

**Try it: three tabs.**
- **Damper** (default). Model of maths step 4 with m 50 kg, `k` 8.773e6 N/m (rigid-mount critical speed 4,000 rpm), `k_s = 0.5 k`, `zeta_0` 0.02, unbalance offset e 20 microns. Mount segmented: "Rigid" | "Soft cage" | "Cage + oil film". Slider "Film clearance" 0.06-0.30 mm (default 0.25, shown also as resulting damping in N s/m via step 3) enabled in the third mode. Scope: amplitude (microns) vs rpm 0-10,000 for the current mount (accent) with the other two as faint ghosts; live marker = lever; second trace toggle "Force into the casing" (`F = k |k_eq/k| |X|`, in N and "kg of shaking"). Readouts: peak amplitude and its rpm, amplitude now, force now.
  Expected values (tests): Rigid peak 25.0 x e = 500 microns at 4,000 rpm. Soft cage peak 14.4 x e = 289 microns at about 2,310 rpm. Cage + film: best near clearance 0.10 mm (c about 19,500 N s/m), peak 1.85 x e (37 microns) near 3,170 rpm. At 0.25 mm: peak 8.7 x e near 2,320 rpm; at 0.15 mm: 3.65 x e; at 0.08 mm: 2.2 x e near 3,940 rpm; at 0.06 mm: back up to 3.9 x e near 4,030 rpm.
  Feedback: "Rigid: a sharp, tall peak. The engine would have to rush through 4,000 rpm." · "Soft cage: the peak moved down and out of the way, but it is still tall." · best zone "Sweet spot. The film is working: peak cut by 13 times." · too tight "The film is now so stiff the bearing can not move, so it can not absorb anything. You have rebuilt the rigid mount."
- **Bearings.** Slider load P 2-20 kN (default 6), type Ball | Roller, speed from lever. Readouts L10 hours, "1 in 10 fail before this", DN value (bore fixed 150 mm) with a word ("routine" < 1.5 M, "aero main-shaft territory" 1.5-2.5 M, "research" > 3 M). Scope: life vs load on log-log, slope -3. Buttons "Push thrust" and "Heat shaft" as in Intuition.
- **Seals.** SVG cross-section of the labyrinth (also mirrored on rig `gSeal`): sliders fins 1-12 (5), clearance 0.10-1.00 mm (0.25), pressure ratio 1.2-4 (2). Animated dashes show flow tripping into each cavity. Bar: leakage kg/s and "% of a 1.0 mm single fin". Toggle "Brush seal" (bristles touching the rotor): leakage x 0.2 "about a fifth or less (typical published range 10-20%)"; note "but bristles wear and heat".
Rig: pose bearing; shaft whirl with amplitude from the Damper tab model (bounce mode, x400 exaggerated, labelled); pylon shake proportional to force; oil film gap visibly pulsing; heavy-spot dot.

**Go deeper** (Graduate).
- Squeeze-film reality: cavitation and air ingestion, end seals and feed grooves, jump/bistable response when eps > 0.4, why dampers are designed with test data (San Andres). No stiffness from the film itself when centred: that is why the squirrel cage is needed.
- Rolling-element physics: Hertz contact (1-3 GPa), elastohydrodynamic film thinner than a micron, ball skidding and cage dynamics at high DN, hybrid ceramic (Si3N4) balls, life factors beyond Lundberg-Palmgren (Zaretsky; ISO 281 a-factors).
- Seals as a system: labyrinth, brush, carbon face and circumferential seals, buffer air and sump pressurisation, abradable linings and honeycomb; seal rotordynamic forces (cross-coupled stiffness, Alford) and swirl brakes; clearance control.
- Inter-shaft bearings and why they complicate dynamics.
- Reading: Harris and Kotzalas, *Rolling Bearing Analysis* (5th ed.); Vance, Zeidan and Murphy, *Machinery Vibration and Rotordynamics* (2010), SFD chapter; San Andres, *Modern Lubrication Theory* notes 13 (squeeze film dampers), Texas A&M; Chupp, Hendricks, Lattime and Steinetz, "Sealing in turbomachinery", J. Propulsion and Power 22 (2006); Childs, *Turbomachinery Rotordynamics* (1993); Zaretsky, *STLE Life Factors for Rolling Bearings*; Rolls-Royce, *The Jet Engine*.

**Check yourself.**
1. (Beginner) Why does one end of the shaft sit on a roller bearing rather than a second ball bearing? [x] so the shaft can grow in length as it heats · rollers are cheaper ("Cost is not the reason.") · rollers take thrust better ("Plain rollers take almost none; that is the point.") · to save oil ("Unrelated.")
2. (Intermediate) Load on a ball bearing doubles. Its L10 life becomes... [x] one-eighth · half ("Life goes with load cubed.") · one-quarter ("That would be squared.") · unchanged ("Load is the main driver.")
3. (Advanced) A squeeze-film damper's clearance is halved. Its damping coefficient... [x] rises about eight times · doubles ("Clearance is cubed in the formula.") · halves ("Tighter film resists more, not less.") · is unchanged ("It is the most sensitive parameter.")
4. (Advanced) Adding more and more damping at the bearing support eventually makes vibration worse because... [x] the support locks up and stops moving, so it can not dissipate energy · oil overheats ("It may, but that is not the dynamic reason.") · damping adds unbalance ("It does not.") · the critical speed disappears ("It moves back up to the rigid-mount value.")

---

### s8 · Lubrication and oil system (Advanced) · chapter Support
`rpm100` 15,000 (HP shaft drives the pumps). Pose oil.

**Hook.** Pictogram: car dipstick. "Your car's oil lubricates, cools and cleans. In a jet engine the surprise is which job is biggest."
Prediction: "What is the oil mostly for?" [stopping metal touching] [carrying heat away] [keeping dirt out]. Reveal: "Carrying heat away. A film thinner than a hair is enough to lubricate. The other 99% of the flow is a cooling stream, taking around 100 kW out of the bearings and gears." **(Surprise 1.)**

**Intuition.** Oil loop glows on the rig; particles flow tank -> pump -> filter -> cooler -> bearings -> scavenge -> tank. "Follow one drop: pushed out cold and clean, sprayed onto a bearing, flung off hot and frothy with air, sucked back, de-frothed, cooled, filtered, sent round again. About every 20 seconds." Feel-control: lever (pump is geared to the shaft: flow follows speed); heat lens tints the lines.

**In the engine.** Callouts: "Tank (about 10-20 litres)" · "Pressure pump" · "Filter with bypass and a clog warning" · "Fuel-cooled oil cooler: hot oil warms cold fuel" · "Bearing sumps sealed by air" · "Scavenge pumps: one per sump, with a magnetic chip detector on each" · "De-aerator and breather". Fact chips: "Oil: synthetic ester, MIL-PRF-23699, about 5 cSt at 100 C, usable from -40 C to about 200 C." · "Consumption: a few tenths of a litre per hour." · "British Airways 38 (2008): ice from cold fuel clogged the fuel-oil heat exchanger face on a Trent 800; the redesign changed the exchanger (AAIB report 1/2010)." · "Qantas 32 (2010): a fatigue crack in one mis-machined oil feed pipe led to an oil fire and a turbine disc burst on a Trent 900 (ATSB AO-2010-089). The oil system is a structures problem."

**The maths.**
1. Heat carried: `Q = m_dot c_p dT`. 0.6 kg/s of oil (c_p 2,000 J/kg K) warming by 75 C carries 90 kW: "45 kettles, continuously."
2. Where the heat goes: into the fuel. Exchanger effectiveness `e`: `Q = e C_min (T_oil,hot - T_fuel,in)`, `C = m_dot c_p`. So `T_oil,hot = T_fuel,in + Q / (e C_min)`. Fuel leaves warmer by `Q / C_fuel`.
3. Take-off: fuel 1.2 kg/s (c_p 2,100) -> fuel warms 36 C (enough to lift -30 C fuel above freezing: ice melts), oil peaks at `T_f + 100`. Descent at idle: fuel 0.12 kg/s, heat still about 37 kW -> `T_oil,hot = T_f + 196 C` unless an air-cooled cooler helps. **(Surprise 2: the hardest moment for the oil is not take-off. It is idling down from cruise, when there is almost no fuel to dump heat into.)**
4. Scavenge: pumps are sized about 3 times the feed flow because they swallow an oil-air froth. **(Surprise 3.)**
5. Filter: `dP = dP_0 (flow/flow_0) / (1 - clog)^2`; warning at 1.4 bar, bypass opens at 2.0 bar ("dirty oil is better than no oil").

**Try it: "Run the oil system".** Main view is an SVG schematic (in the scope panel on wide/pane; in the sheet on phone), mirrored by the rig. Nodes: Tank -> Pressure pump -> Filter (bypass valve) -> Fuel-oil cooler (fuel line crossing it, blue to warm) -> [optional Air-oil cooler] -> three sumps (Front bearing, Gearbox, Rear bearing) -> three scavenge pumps each with a chip-detector plug -> De-aerator -> Tank; breather vent. Every pipe shows temperature by colour and a mono temperature label; animated dots show flow rate.
Model (steady state, recomputed on every change): speed fraction `n` from lever (0.25-1.1). Flight phase segmented control sets lever and fuel flow: Take-off (n 1.0, fuel 1.2 kg/s) | Cruise (0.9, 0.45) | Descent idle (0.65, 0.12) | Ground idle (0.6, 0.10). Oil flow `m_o = 0.6 n` kg/s. Heat load `Q = 10 + 80 n^2.5` kW. `e` = 0.75. Slider fuel temperature -30..+40 C (default 5). Toggle "Air-oil cooler" (removes 60% of Q before the fuel cooler). Slider "Filter clog" 0-90% (`dP_0` 0.4 bar at n = 1). Outputs: oil hot / cold temperatures, fuel out temperature, filter dP, status words. Limits: oil hot > 160 C "Oil over temperature: it cokes into varnish"; fuel out > 130 C "Fuel too hot: it lacquers the nozzles"; fuel out < 0 C "Ice can survive: filter icing risk"; filter dP >= 1.4 "Impending bypass" and >= 2.0 "Bypass open: unfiltered oil".
Game "Find the failing bearing" (button): one of the three sumps (random) starts shedding steel flakes: dark specks travel its scavenge line and stick to its plug; the other plugs stay clean. Learner taps a plug to "pull and inspect" (zoomed plug image: clean / fuzz / flakes). Then picks the sump. Right: "Caught it. Chip detectors turn a surprise failure into a planned engine change." Wrong: "That sump's plug was clean. Each sump has its own return line, so the dirty plug points at the culprit."
Predictions: "Which phase runs the oil hottest?" (answer Descent idle without air cooler).
Rig: pose oil; `gOil` particles; bearings tinted by oil-out temperature; when over-temperature a faint smoke wisp at the breather (not under reduced motion).

**Go deeper** (Graduate).
- Sump design: oil jets versus under-race feed, windage and churning heat at high DN, air-oil two-phase flow in scavenge, why sump pressurisation air must be cooler than the oil coking limit; oil fires and hidden-oil-fire certification cases.
- Heat management as a system: fuel as the heat sink, fuel thermal stability, variable-flow and recirculation schemes, air-cooled coolers and their drag, geared-fan heat loads (s9).
- Oil condition monitoring: spectrometric analysis, debris counters (inductive online sensors), trending (links to module T health monitoring).
- Tribology: elastohydrodynamic film `h` proportional to `(mu u)^0.67`, lambda ratio, viscosity-temperature and pressure-viscosity.
- Reading: Rolls-Royce, *The Jet Engine* (lubrication chapter); Linke-Diesinger, *Systems of Commercial Turbofan Engines* (2008); Hamrock, Schmid and Jacobson, *Fundamentals of Fluid Film Lubrication*; SAE AIR4246 (contaminants) and AS5780 (oil spec); AAIB Aircraft Accident Report 1/2010; ATSB AO-2010-089.

**Check yourself.**
1. (Beginner) The oil's biggest job by flow rate is... [x] cooling · lubricating ("That needs only a trace of the flow.") · cleaning ("Important, but the filter handles it from the same flow.") · sealing ("Air does the sealing.")
2. (Intermediate) Why are scavenge pumps much bigger than the pressure pump? [x] they pump oil mixed with a lot of air · they pump thicker oil ("Returning oil is hotter and thinner.") · there is more oil coming back than going out ("It is the same oil.") · for redundancy ("Size is about froth.")
3. (Advanced) During an idle descent the oil temperature climbs. Most likely reason? [x] fuel flow is low, so the fuel-cooled cooler has little to dump heat into · the engine is making more heat ("It is making less.") · the oil pump has failed ("Then pressure would drop first.") · outside air is warmer ("At altitude it is far below zero.")
4. (Advanced) Metal flakes appear on one chip detector only. What does that tell you? [x] which sump holds the distressed bearing or gear · that the oil is old ("Old oil does not make steel flakes.") · that the filter has failed ("Detectors sit upstream of the filter, in the returns.") · nothing until the next overhaul ("It is the earliest warning you get.")

---

### s9 · Gearboxes (Advanced) · chapter Support
`rpm100` 10,000 (input/LP turbine shaft). Pose gear.

**Hook.** Pictogram: bicycle gears. "On a bike your legs like one rhythm and the wheel another. Gears let both be happy. A fan likes to turn slowly. A turbine likes to turn fast. For 60 years we bolted them to the same shaft and made both unhappy."
Prediction: "Same gear set, same input. Hold a different part still and the output..." [is identical] [changes speed] [changes speed and direction]. Reveal in Try it. **(Surprise 1.)**

**Intuition.** Gearbox slides forward and opens (explode ring/carrier). Lever turns the sun; planets spin; ring turns the fan the *other way*, three times slower. Copy: "Small sun in the middle, five planets around it, a ring round the outside. Drive the sun. Hold the planets' carrier still. The ring turns backwards at a third of the speed, with three times the twist." Counter on screen: "Turbine 10,000 rpm · Fan 3,265 rpm".

**In the engine.** Callouts: "Fan drive gear system: in the nose, between LP shaft and fan" · "Accessory gearbox: under the engine, driven from the HP shaft by a tower shaft; turns the fuel pump, oil pumps, hydraulic pump, generator, and is how the starter turns the engine" · "Flexible mounts so the gears never feel the engine bend". Fact chips: "PW1100G: star gear, ratio 3.0625 to 1, about 30,000 hp class; lets the LP turbine run fast enough to need 3 stages where the direct-drive LEAP-1A uses 7." · "Rolls-Royce UltraFan power gearbox: planetary, about 4 to 1, tested to 64 MW (87,000 hp) in 2021." · "Efficiency about 99.5%. That lost half percent of 22 MW is 110 kW of heat: 55 kettles inside a box the size of a car wheel. The oil system grew to carry it." **(Surprise 2: the gearbox's hardest problem is heat, not strength.)**

**The maths.**
1. Teeth must fit: `Z_ring = Z_sun + 2 Z_planet`.
2. Willis equation: `(w_sun - w_carrier) / (w_ring - w_carrier) = - Z_ring / Z_sun`.
3. Star (carrier fixed, ring out): `w_ring = - w_sun · Z_sun / Z_ring`; ratio `Z_r / Z_s`, direction reversed. Planetary (ring fixed, carrier out): `w_carrier = w_sun / (1 + Z_r / Z_s)`; same direction. "Same gears: star gives 3.06, planetary gives 4.06."
4. Torque: `T = P / w`. 22 MW at a fan speed of 3,281 rpm is 64 kN m out, 20.9 kN m in.
5. Assembly: N planets fit evenly only if `(Z_s + Z_r) / N` is a whole number; neighbours must not clash: `(Z_s + Z_p) sin(pi/N) > Z_p + 2`.
6. Mesh frequency (star): `f = Z_sun x sun rev/s` = 32 x 167 = 5,358 Hz: the gearbox's note, watched by vibration monitors.
Worked example: Z 32 / 33 / 98, 5 planets: 98 = 32 + 66 (fits); 130/5 = 26 (assembles); star ratio 3.0625.
Why bother: fan tip speed limit (s1) wants about 3,000 rpm for a 2 m fan; turbine work per stage goes with blade speed squared, so a turbine at 10,000 rpm does the job in 3 stages instead of 7.

**Try it: "Build the fan drive".** Controls: preset chips "GTF-like star 3.06" (32/33/98, N 5) | "UltraFan-like planetary 4.0" (30/30/90, N 5); mode segmented Star | Planetary; steppers sun teeth 20-40, planet teeth 20-50 (ring derived and shown), planets 3-7; power slider 5-65 MW (default 22); efficiency 99.0-99.8% (99.5); lever = input rpm.
Outputs: ratio, output rpm and a direction arrow ("fan turns opposite to the turbine" / "same way"), input and output torque, heat (kW and "kettles" at 2 kW each), mesh frequency, fit checks with words: "Fits" / "Ring does not match: needs Z_r = Z_s + 2 Z_p (handled for you)" / "5 planets will not assemble: (Z_s + Z_r)/N must be whole. Try N = {suggest}" / "Planets collide: too many or too big".
Small SVG front view in the scope (accurate pitch circles `r = Z x module/2`, tooth ticks, coloured dot on each gear to show rotation), animated from the same kinematics as the rig: `w_planet (star) = - w_sun Z_s / Z_p`; in planetary mode `w_carrier` as above and planet spin relative to carrier `= -(w_sun - w_carrier) Z_s / Z_p`.
Second scope view "Why gear the fan": two live bars and two fixed fact chips. Bar 1: fan tip speed for a 2.06 m fan at the output rpm, `pi x 2.06 x rpm_out / 60`, against a limit line at 460 m/s (at ratio 1 and 10,000 rpm the bar is far past the line and reads "Fan tips at 1,079 m/s: it would burst (s1)"). Bar 2: "Turbine blade speed versus a direct-drive turbine turning at fan speed" = ratio, with the caption "each turbine stage can do about ratio squared = {x} times the work". Chips: "Direct-drive LEAP-1A: 7 LP turbine stages." "Geared PW1100G: 3." In planetary mode the mesh frequency is `Z_sun x (w_sun - w_carrier) / 2 pi`.
Rig: `gGear` front and centre, ring or carrier coupled to the bladed disc; rotation directions visible via painted marks; stress lens off; in Star mode the bladed disc visibly counter-rotates.

**Go deeper** (Graduate).
- Load sharing between planets and why PW uses journal bearings and flexible ("Stoeckicht-style") mounts; double-helical (herringbone) teeth for axial balance and smoothness; tooth bending (Lewis/AGMA), contact stress (Hertz), scuffing and micropitting; hunting-tooth ratios (why 3.0625 and not 3).
- Planetary versus star trade: ratio range, ring-gear centrifugal effects on planets, oil feed to a rotating carrier.
- Dynamics: mesh stiffness variation, sidebands at carrier frequency, torsional modes of the LP system with a gearbox in it; gearbox as a new source of tones.
- Accessory gearbox: tower-shaft bevel gears, shear necks on accessory drives (deliberate weak links), starter-generator integration, more-electric trends.
- Reading: McCune, "Initial test results of 40,000 horsepower fan drive gear system for advanced ducted propulsion systems", AIAA 93-2146; Kurzke, "Fundamental differences between conventional and geared turbofans", ASME GT2009-59745; Dudley's *Handbook of Practical Gear Design and Manufacture* (Radzevich ed.); AGMA 6123 (epicyclic design); Rolls-Royce UltraFan power gearbox releases (2017-2021); EASA TCDS IM.E.093 (PW1100G).

**Check yourself.**
1. (Beginner) Why put a gearbox between turbine and fan? [x] so the fan can turn slowly while the turbine turns fast · to make the fan spin faster ("The opposite: big fans must turn slowly.") · to reverse thrust ("That is the thrust reverser's job.") · to start the engine ("The accessory gearbox does that, on the other shaft.")
2. (Intermediate) Sun 30 teeth, ring 90 teeth, carrier held still. The ring turns... [x] at one-third of sun speed, backwards · at one-third, same way ("With the carrier fixed the planets act as idlers and reverse the direction.") · at one-quarter ("That is the planetary arrangement, ring held.") · three times faster ("The big gear is the slow one.")
3. (Advanced) A gearbox passes 30 MW at 99.5% efficiency. Heat to remove? [x] 150 kW · 15 kW ("That would be 99.95%.") · 1.5 MW ("That would be 95%.") · none ("Half a percent of a huge number is still large.")
4. (Advanced) You want 5 planets with sun 32 and ring 98. Will they assemble evenly spaced? [x] yes: (32 + 98)/5 = 26, a whole number · no, 98 is not divisible by 5 ("The test is on sun plus ring.") · no, 32 is not divisible by 5 ("Same reason.") · only with 4 planets ("130/4 is 32.5: four would not.")

---

### s4 · Creep and lifing (Graduate) · chapter Years
`rpm100` 12,500 (HP turbine). Pose turbine.

**Hook.** Pictogram: sagging bookshelf. "A shelf full of heavy books is fine today. Come back in ten years and it has sagged. Nothing broke. The wood just slowly flowed. Hot metal does the same, and a turbine blade is very hot metal with a bus hanging off it."
Prediction: "A turbine blade runs 15 C hotter than designed, about 1.5% in absolute terms. Its creep life drops by..." [1.5%] [15%] [half]. Reveal: "Half. Creep is brutally sensitive to temperature." **(Surprise 1.)**

**Intuition.** Time-lapse control: a dial "Years" (0-10) scrubs time; turbine blades glow on the heat lens and lengthen toward the casing; a tip-gap gauge closes. "Below about 40% of its melting temperature (in kelvin) metal behaves like a spring. Above it, atoms can shuffle, and a steady pull makes it stretch a little every hour, forever. Turbine blades run at up to 85-90% of melting." Feel-controls: temperature nudge "-15 C / +15 C" and the lever (stress goes with speed squared).

**In the engine.** Callouts: "HP turbine blade: metal about 950-1,050 C, gas hundreds of degrees hotter (see module H cooling)" · "Tip clearance: creep growth eats it until the blade rubs" · "Single-crystal casting: no grain boundaries for atoms to slide along" · "Discs creep too, at the rim". Fact chips: "A 250 g HP turbine blade at 12,500 rpm pulls about 15 tonnes; Rolls-Royce likes to say each blade carries a double-decker bus." · "Engines usually take off below full rated thrust (derate/flex). A few tens of degrees cooler for two minutes is the cheapest life extension in aviation."

**The maths.**
1. Creep rate (Norton-Arrhenius): `d eps/dt = A sigma^n exp(-Q / R T)`. In words: stress matters by a power; temperature matters exponentially.
2. Larson-Miller (1952): one number combines temperature and time to rupture: `P = T (C + log10 t_r)`, `T` in kelvin, `t_r` in hours, `C` about 20. Each stress has one `P`.
3. Illustrative single-crystal curve used here (fit to typical published CMSX-4-class rupture points 850 C/500 MPa, 982 C/248 MPa, 1,100 C/137 MPa; not for design): `P / 1000 = 46.6 - 7.7 log10(sigma_MPa)`.
4. Worked example, 200 MPa: P = 28,880. At 950 C (1,223 K): `log t = 28,880/1,223 - 20` -> about 4,100 hours. At 965 C: about 2,120 hours (half). At 1,050 C: 67 hours. At 900 C: 41,600 hours. Stress up 10% at 950 C: life down 1.8 times.
5. Mixed missions (Robinson's life-fraction rule): `D = sum t_i / t_r,i`. One flight: 2 minutes of take-off at 1,050 C costs 0.0333/67 = 4.9e-4; 2 hours of cruise at 900 C costs 2/41,600 = 4.8e-5. **(Surprise 2: two minutes of take-off age the blade ten times more than two hours of cruise.)**
6. Lifing: creep damage + fatigue damage (s3) + oxidation, added per flight, with safety factors, give the blade's hours and the disc's cycles.

**Try it: "Larson-Miller life".** Controls: metal temperature 800-1,150 C (default 950), stress 100-500 MPa (default 200; "tie to lever" toggle: `sigma = 200 x speed^2`), nudge buttons -15 C / +15 C. Scope view 1 **Larson-Miller curve**: x `P/1000` 22-33, y stress (log, 80-600 MPa), the fit line, live point; faint iso-life hints. View 2 **Life vs temperature**: x 800-1,150 C, y hours (log 1-10^6) at the current stress, live marker, a band marking "+15 C = half". Readouts: rupture life in hours and friendly units ("171 days", "4.7 years of flying at 8 h a day"), ratio to the 950 C/200 MPa baseline.
Advanced fold **"One flight's damage"**: rows Take-off (minutes 0.5-5, default 2; temperature default 1,050) · Climb (20 min; 980 C) · Cruise (hours 1-14, default 2; 900 C); stress 200 MPa for all (take-off row optionally 220). Stacked bar of damage shares; output "Flights to rupture" and "Hours". Slider "Derate take-off by 0-60 C": watch flights-to-rupture climb. With defaults (2 min/1,050 C, 20 min/980 C, 2 h/900 C, all 200 MPa) the damage per flight is 8.4e-4 (about 1,190 flights): take-off 59%, climb 35%, cruise 6%. Label "toy numbers for the hottest spot of the blade".
Feedback: +15 C press "Half the life gone for 15 degrees. This is why turbine cooling (module H) is worth a whole module." · derate 30 C "About 3 times less take-off damage for 30 degrees."
Rig: turbine blades heat-tinted by the temperature slider; `uCreep` = life fraction used on the "Years" scrub (stretch exaggerated x10, labelled); at fraction 1.0 a blade necks and the tip rubs (sparks, off under reduced motion).

**Go deeper** (Graduate / PhD).
- The three stages (primary, secondary, tertiary) and what happens inside: dislocation climb, diffusion (Nabarro-Herring, Coble) and grain-boundary sliding; deformation-mechanism maps (Frost and Ashby). Why removing grain boundaries (directional solidification, then single crystals) and adding rhenium bought about 30 C per alloy generation; gamma-prime rafting.
- Parametric methods beyond Larson-Miller: Manson-Haferd, Orr-Sherby-Dorn, Monkman-Grant `(d eps/dt)_min x t_r = const`; continuum damage (Kachanov-Rabotnov); theta projection.
- Creep-fatigue interaction and dwell (ASME-style damage diagrams); thermo-mechanical fatigue; oxidation and coating life as co-limiting; stress relaxation in bolts and discs.
- Lifing philosophies in one table: safe-life (cycles to a 0.75 mm crack, 1 in 750, s12), damage tolerance (s11), retirement for cause, on-condition for blades.
- Reading: Reed, *The Superalloys: Fundamentals and Applications* (2006); Larson and Miller, "A time-temperature relationship for rupture and creep stresses", Trans. ASME 74 (1952); Frost and Ashby, *Deformation-Mechanism Maps*; Penny and Marriott, *Design for Creep*; Robinson (1952); Viswanathan, *Damage Mechanisms and Life Assessment of High-Temperature Components*.

**Check yourself.**
1. (Beginner) Creep is... [x] slow, permanent stretching under steady load when hot · cracking from repeated loads ("That is fatigue.") · sudden snapping from overload ("Creep is slow.") · rusting ("That is oxidation.")
2. (Intermediate) Which change costs the most creep life? [x] 15 C hotter · 2% more stress ("Life drops about 12%: real, but nowhere near half.") · 2% more speed ("About 4% more stress, roughly 20% less life: still far from half.") · a longer cruise ("Cruise is the gentle part.")
3. (Graduate) A material lasts 1,000 hours at 1,000 K. Using Larson-Miller with C = 20, at 1,050 K and the same stress it lasts about... [x] 80 hours · 500 hours ("Too gentle: P = 23,000, so log t = 23,000/1,050 - 20 = 1.90.") · 950 hours ("Temperature acts exponentially.") · 8 hours ("Too harsh: check 10^1.90.")
4. (Graduate) Why do airlines take off at reduced thrust when the runway allows? [x] a slightly cooler turbine for those two minutes saves a large share of creep and fatigue damage · it is quieter only ("A bonus, not the main reason.") · the engine can not make full thrust ("It can.") · to save fuel ("Derated take-offs burn slightly more fuel overall.")

---

### s11 · Fracture mechanics and damage tolerance (Graduate) · chapter Years
`rpm100` 15,000. Pose discSection -> bore.

**Hook.** Pictogram: chipped windscreen. "A stone chips your windscreen. You do not replace the car. You watch the chip, and you know roughly how long before it becomes a crack across the glass. Engine makers do exactly this with discs, with rather better maths."
Prediction: "A disc is found to have a tiny crack. It is..." [scrap: any crack is fatal] [possibly safe for thousands more flights, if you know its growth rate]. Reveal: "Possibly safe. Modern rules go further: they *assume* every disc has a crack from day one, just too small to detect, and prove it can not grow to failure between inspections." **(Surprise 1.)**

**Intuition.** Bore view; a small glowing semi-circular crack at a bolt hole. Button "Fly 1,000 flights" repeatedly: crack barely moves... barely moves... then races. A counter shows crack size; "beach marks" (thin rings) are left at each press. "A crack is lazy for most of its life and frantic at the end. If you measured it at half-life you would hardly notice it had moved." **(Surprise 2.)**

**In the engine.** Callouts: "Bolt holes, bore, blade slots: where stress concentrates and cracks start" · "Rare melt defects (hard alpha in titanium) can start a crack inside the metal" · "Inspections: fluorescent penetrant, eddy current (finds about 0.4 mm), ultrasound for buried flaws". Fact chips: "United 232, Sioux City 1989: a titanium fan disc burst from a crack that grew from a melt defect and was missed at inspection (NTSB AAR-90/06). It led to FAA AC 33.14-1, damage tolerance for rotors." · "Delta 1288, Pensacola 1996: a crack from a damaged bolt-hole surface (NTSB AAR-98/01); hence AC 33.70-2 for hole features."

**The maths.**
1. Stress intensity: `K = Y sigma sqrt(pi a)` (MPa root-metre). In words: "how hard the crack tip is being pried open: stress times root of crack size." `Y` about 0.71 for a small semi-circular surface crack, 1.12 for an edge crack.
2. Fast fracture when `K = K_Ic` (toughness). Critical size `a_c = (1/pi) (K_Ic / (Y sigma))^2`. Ti-6Al-4V, `K_Ic` 55, 500 MPa: `a_c` = 7.6 mm. "A crack the size of a pea sets the limit for a disc holding back hundreds of tonnes."
3. Growth per cycle (Paris and Erdogan 1963): `da/dN = C (Delta K)^m`. Representative values used here: Ti-6Al-4V `C` = 1.0e-11, `m` = 3.0 (m/cycle, MPa root-m), threshold `Delta K_th` 4, `K_Ic` 55; IN718 `C` = 4.0e-12, `m` = 3.2, `Delta K_th` 8, `K_Ic` 100.
4. Integrate from the detectable size `a_0` to `a_c`: `N = (a_c^(1-m/2) - a_0^(1-m/2)) / ( C (Y Delta sigma sqrt(pi))^m (1 - m/2) )`.
5. Worked example: Ti, 500 MPa per flight, `a_0` 0.4 mm -> N = 31,000 flights. The crack reaches 1 mm only after 48% of that, 2 mm after 72%. Inspection interval = N/2 = 15,500 flights, so there are two chances to catch it.
6. Sensitivities: 10% more stress -> life x 0.73. Double the toughness (55 -> 110) -> only +15% life. Halve the detectable crack (0.4 -> 0.2 mm) -> +54% life. **(Surprise 3: a better inspection beats a tougher metal.)**
7. Threshold: if `Delta K < Delta K_th` the crack does not grow at all. At 100 MPa a 0.4 mm crack in titanium is below threshold (needs 1.0 mm). "Some cracks are safe forever."

**Try it: "Inspection planner".** Controls: material Ti-6Al-4V | IN718; stress range per flight 100-800 MPa (default 500; "tie to lever": `500 x speed^2`); detectable crack `a_0` 0.1-2.0 mm (0.4); crack shape Surface (Y 0.71) | Edge (Y 1.12); "Safety factor on interval" 2 | 3. Scope: crack size (mm, log axis 0.1-30) vs flights; curve by closed form sampled at 200 points (`a(N)` from inverting step 4); horizontal lines `a_0` "smallest we can find" and `a_c` "fast fracture"; shaded band under `a_0` "invisible"; inspection ticks along the x axis at each interval with small magnifier glyphs; a scrubber "Flights" that drives the rig crack. Readouts: `a_c` (mm), life N, interval, "% of life spent under 1 mm", `Delta K` at `a_0` vs threshold.
Toggle "Miss one inspection": shows the second inspection still before `a_c` (the reason for factor 2). Toggle "Inspector's eyesight" swaps `a_0` between 0.2 / 0.4 / 0.8 mm quickly to feel Surprise 3.
Feedback: below threshold "This crack never grows. Below the threshold the tip is not opened enough to advance." · when N < 5,000 "Too short to be practical: lower the stress (thicker bore) or find smaller cracks." · scrubbing past `a_c`: rig disc bursts (reuse s1) with "Fast fracture: K reached K_Ic."
Rig: bore pose; crack drawn as a glowing semi-ellipse decal growing with `a`, beach-mark rings at each inspection; stress lens shows the hot spot at the hole.

**Go deeper** (Graduate / PhD).
- Where `K` comes from: Griffith's energy balance, Irwin's stress field `sigma ~ K / sqrt(2 pi r)`, plastic zone size, plane strain versus plane stress, why thick parts are less tough.
- Beyond Paris: three regimes, R-ratio effects (Walker, Forman, NASGRO equation), crack closure (Elber), short-crack anomaly, dwell and environment at temperature in nickel alloys, weight functions and 3D crack shapes, residual stress from peening.
- Probability of detection curves (90/95 flaw size), why inspection reliability is a statistics problem (leads to s12). ENSIP (MIL-STD-3024) versus civil AC 33.70-1.
- Elastic-plastic fracture: J-integral, CTOD; and why containment (s10) is the backstop.
- Reading: Anderson, *Fracture Mechanics: Fundamentals and Applications* (4th ed.); Paris and Erdogan, "A critical analysis of crack propagation laws", J. Basic Eng. 85 (1963); Suresh, *Fatigue of Materials*; Elber (1970); NASGRO reference manual; FAA AC 33.14-1 (2001), AC 33.70-1, AC 33.70-2; MIL-STD-3024 (ENSIP); NTSB AAR-90/06 and AAR-98/01.

**Check yourself.**
1. (Intermediate) Damage tolerance means... [x] assuming a crack exists and proving it can not reach critical size between inspections · making parts that never crack ("No such part exists.") · adding extra thickness everywhere ("That is just weight.") · replacing parts at the first sign of wear ("That is on-condition maintenance.")
2. (Graduate) Stress doubles. For the same crack, the stress intensity K... [x] doubles · quadruples ("K is linear in stress; growth rate rises about 8 times, since m is about 3.") · is unchanged ("K is proportional to stress.") · rises by root 2 ("That is what doubling the crack length does.")
3. (Graduate) Which gives the biggest gain in inspection interval? [x] halving the smallest detectable crack · doubling fracture toughness ("The crack spends very little of its life near critical size.") · a 5% thicker rim ("Small stress change, modest effect.") · inspecting twice in the same shop visit ("It does not change the growth time.")
4. (Graduate) A crack's `Delta K` is below the threshold. It will... [x] not grow under that loading · grow slowly ("Below threshold the growth is effectively zero.") · grow fast ("That is near K_Ic.") · heal ("Metals do not heal.")

---

### s6 · Rotordynamics (Graduate) · chapter The whole rotor
`rpm100` 10,000. Pose shaftSide. Lever bands: "critical speed" at 4,000 rpm (a notch with a small bell icon).

**Hook.** Pictogram: washing machine with motion lines. "A washing machine starting its spin: it shudders, bangs, tries to walk across the floor... then, as it gets faster, goes quiet. The towels did not rearrange themselves. So why did it calm down *as it sped up*?"
Prediction: "Spin an unbalanced shaft faster and faster. Its vibration..." [keeps growing] [peaks at one speed, then gets *smaller*] [stays the same]. Reveal on the rig: "It peaks at the critical speed, then calms. Above it, the shaft swings its heavy side inward and spins around its own centre of mass. Engines live up there." **(Surprise 1.)**

**Intuition.** Rig side-on; disc has a visible heavy spot (orange dot, "3 g too heavy here"). Lever live; shaft bows and whirls (exaggerated); an orbit ring is traced; pylons shake. A "Strobe" toggle (default on for this step) rides with the rotor, so the bow looks frozen and the learner can see *where the heavy spot is relative to the bow*: below 4,000 rpm the heavy spot is on the outside of the bow; at 4,000 it leads by a quarter turn and the bow is huge; above, it is on the inside. Copy, three beats tied to lever zones: "Slow: the heavy side pulls outward and the shaft follows it." · "At its natural rhythm: every turn pumps the swing higher. This is the critical speed." · "Fast: the shaft can not keep up, so it gives in and lets the *mass centre* sit still. Smooth." One-gram line: "One gram out of place, 30 cm from the centre, at 15,000 rpm pulls with 740 N: a grown adult, switching direction 250 times a second." **(Surprise 2.)**

**In the engine.** Callouts: "Two (or three) rotors, each with its own critical speeds" · "Soft, damped bearing supports put the first two critical speeds low, to be passed quickly on start-up (s7)" · "The first *bending* critical speed is kept above the red line, typically by 20% or more" · "Every rotor is balanced in stages, to gram-millimetres". Fact chips: "Cockpit vibration gauges show the once-per-rev shake of each spool." · "Bowed-rotor starts: after shutdown, hot air rises inside the engine, the top of the shaft stays hotter and it bows by a fraction of a millimetre. Start too soon and that bow is unbalance. Some engines motor slowly for a minute or two first." **(Surprise 3: a rotor can unbalance itself by sitting still.)**

**The maths.**
1. The Jeffcott rotor (1919): one disc, mass `m`, on a springy massless shaft `k`, damping `c`, mass centre offset `e`. `m r'' + c r' + k r = m e w^2 e^(i w t)`.
2. Critical speed: `w_n = sqrt(k/m)`. Handy: for a disc at mid-span, `k = 48 E I / L^3`; and `N_crit (rpm) = 946 / sqrt(static sag in mm)`. "Measure how far the shaft sags under its disc and you know its critical speed."
3. Steady whirl radius: `A / e = r^2 / sqrt((1 - r^2)^2 + (2 zeta r)^2)`, `r = w / w_n`, `zeta = c / (2 sqrt(k m))`. Phase lag of the bow behind the heavy spot: `phi = atan2(2 zeta r, 1 - r^2)`.
4. Three facts to read off: far below, `A` about `e r^2` (tiny, in phase). At `r = 1`: `A = e / (2 zeta)`, phase exactly 90 degrees. Far above: `A -> e`, phase -> 180 degrees: the disc orbits its own mass centre.
5. Peak is at `r = 1 / sqrt(1 - 2 zeta^2)`, slightly above 1.
6. Unbalance force: `F = m_u r_u w^2`. 1 g at 0.3 m at 15,000 rpm = 740 N.
Worked example: steel shaft 50 mm diameter, 1.0 m between bearings, 20 kg disc at mid-span. `I = pi d^4/64` = 3.07e-7 m^4; `k` = 2.95e6 N/m; sag 0.067 mm; critical speed 3,660 rpm (massless shaft). Adding the shaft's own mass (Dunkerley, with the bare shaft's 5,950 rpm): about 3,120 rpm. Second critical of the bare shaft: 23,800 rpm, and a disc at mid-span does not lower it at all because it sits on that mode's node. (The exercise code reproduces these.)

**Try it: "Whirl".** Model: `m` 50 kg, `k` 8.773e6 N/m (critical 4,000 rpm), unbalance mass slider 0.5-20 g at 0.3 m (default 3.3 g -> `e = m_u x 0.3 / 50` = 20 microns), damping `zeta` 0.01-0.30 (default 0.05). Scope: two stacked plots sharing the rpm axis 0-10,000: **amplitude** (microns; y auto 0..max, with a dashed line at `e` labelled "offset e") and **phase** (0-180 degrees, dashed line at 90). Live marker on both = lever. Readouts: whirl radius, phase, force on bearings (`k A`, in N and kg), and state word: "Subcritical: heavy side out" | "At critical" | "Supercritical: heavy side in, self-centred".
Buttons/toggles: **Strobe** (rotating-frame view) · **Orbit trace** · **Run up** with rate segmented "Slow 200 rpm/s | Brisk 1,000 | Snap 5,000" (integrates the real equation of motion with RK4, `x'' + 2 zeta w_n x' + w_n^2 x = e (W^2 cos th + a sin th)`, `y'' + ... = e (W^2 sin th - a cos th)`, `th'' = a`; draws the transient envelope over the steady curve: the faster the run-up, the lower and later the peak) · **Balance it** (Advanced fold): an unknown unbalance (random angle, 2-8 g); the learner sets a correction weight (grams, angle dial); residual `e` vector shown as an arrow; guidance "Below critical the high spot points at the heavy spot. Put your weight opposite." Success under 0.3 g residual: "Balanced. Real rotors are trimmed to a fraction of a gram-centimetre the same way."
Advanced fold **"A real rotor has several"**: adds two soft-support rigid modes and moves bending up: bounce 2,400 rpm (zeta 0.08), rock 4,200 rpm (zeta 0.08), 1st bend 13,000 rpm (zeta 0.02); response = sum of the three single-mode curves with weights 1, 0.7, 1; rig mode shape blends by each term's share. Caption: "Two soft bumps to hurry through, then a wide quiet road up to the red line. The dangerous bending mode is parked 30% above it."
Feedback lines: at 3,900-4,100 "Critical speed. Whirl radius {A} microns = e / (2 zeta). Do not linger." · above 6,000 "Smoother than at 3,000 rpm, at twice the speed." · zeta = 0.01 "Almost no damping: the peak is 50 times the offset." · after Snap run-up "Racing through cut the peak by {x}%: there was no time for the swing to build."
Rig: shaft whirls in 1st-bend shape, amplitude `A` x 2,000 (labelled "movement exaggerated"), phase from the model (heavy-spot dot versus bow direction is the key visual; draw a thin white line from the axis to the disc's geometric centre and an orange dot for the mass centre); pylon shake proportional to force; hum (if sound on) follows amplitude.

**Go deeper** (Graduate / PhD).
- Real rotors: many discs, flexible supports, two shafts. Methods: transfer matrix (Myklestad-Prohl) and finite-element rotor models (Nelson and McVaugh); critical speed maps (critical speed versus support stiffness); mode shapes: bounce, rock, bending.
- **Gyroscopics**: a spinning disc resists tilting, so natural frequencies split into forward and backward whirl and change with speed. For a disc's wobble mode: `w^2 - (I_p/I_d) W w - w_0^2 = 0`. A thin disc has `I_p/I_d = 2`, so the forward root is always above the 1x line: **Surprise 4: "unbalance can never excite a thin disc's forward wobble mode."** Show a small computed rotor Campbell diagram (forward root rising, backward falling, 1x line).
- **Instability**: vibration that is not at 1x and grows on its own. Damping that rotates with the shaft (shrink fits, splines) is stabilising below the critical speed and *destabilising* above it; threshold `W = w_n (1 + c_external / c_internal)` (Kimball 1924, Newkirk 1924). **Surprise 5: some damping makes things worse.** Also Alford (tip-clearance) forces, seal cross-coupling, oil whirl/whip in fluid-film bearings.
- Blade-loss dynamics, windmilling imbalance, rotor-to-stator rub (bouncing, backward whirl), nonlinear SFD jump, bowed-rotor thermal dynamics, whole-engine models and mounts.
- Reading: Jeffcott, "The lateral vibration of loaded shafts in the neighbourhood of a whirling speed", Phil. Mag. 37 (1919); Childs, *Turbomachinery Rotordynamics* (1993) and *Turbomachinery Rotordynamics with Case Studies* (2013); Vance, Zeidan and Murphy, *Machinery Vibration and Rotordynamics* (2010); Friswell, Penny, Garvey and Lees, *Dynamics of Rotating Machines* (2010); Genta, *Dynamics of Rotating Systems* (2005); Nelson and McVaugh, J. Eng. Industry 98 (1976); Ehrich (ed.), *Handbook of Rotordynamics*; API 684 tutorial.

**Check yourself.**
1. (Beginner) A washing machine calms down at high spin speed because... [x] the drum starts turning about its centre of mass instead of its axle · the clothes spread out evenly ("Sometimes, but it calms even when they do not.") · the motor gets stronger ("Motor strength does not remove unbalance.") · friction rises ("Friction is not what quiets it.")
2. (Intermediate) At exactly the critical speed, the phase between heavy spot and bow is... [x] 90 degrees · 0 ("That is far below critical.") · 180 ("That is far above.") · random ("It is one of the most reliable measurements in the business.")
3. (Graduate) A Jeffcott rotor has offset e = 20 microns and zeta = 0.05. Whirl radius at the critical speed? [x] 200 microns · 20 microns ("That is the value far above critical.") · 1,000 microns ("That would need zeta = 0.01.") · 400 microns ("e / (2 zeta) = 20 / 0.1.")
4. (Graduate) Why keep the first bending critical speed above the maximum running speed? [x] bending whirl flexes the rotor itself, has little damping and can not be calmed by the bearing dampers · it saves weight ("It usually costs weight: stiffer shafts.") · rules forbid any critical speed in the range ("Rigid-body ones are routinely passed.") · bending modes make noise ("The concern is rubs and fatigue.")

---

### s10 · Containment, bird strike and FOD (Graduate) · chapter The whole rotor
`rpm100` 2,400. Pose ringCatch.

**Hook.** Pictogram: hammer throw in its cage. "Watch a hammer thrower. When they let go, the hammer does not fly outward from the circle. It leaves along a straight line, the way it was already going. That is why the cage has its opening where it does. A fan case is that cage, with no opening allowed."
Prediction: "A blade breaks off a spinning fan. Seen from outside, it travels..." [straight out along the radius] [in a straight line along its direction of travel (the tangent)] [in a spiral]. Reveal in slow motion. **(Surprise 1: nothing is "flung outward". The blade just stops being pulled round.)**

**Intuition.** Big button **"Release a blade"** (3-2-1). Slow motion (real 3.3 ms stretched to about 2.5 s; a "x 1/750" tag and a real-time millisecond clock). Blade 0's root glows, lets go; the blade travels along the tangent (a thin dotted line is drawn), tumbling at the rate it was already turning, reaches the ring, the following blade catches it, the ring bulges and the bulge runs round like a wave. Then real-time resumes: the rotor, now missing 15 kg on one side, shakes the whole stand. Copy: "Energy of that one blade: about half a megajoule. A 1.5 tonne car at 90 km/h. Stopped within one metre." Then: "And the wheel it left behind is now a 97 tonne washing-machine wobble."

**In the engine.** Callouts: "Containment ring: thick metal ('hardwall') or a thin shell wrapped in Kevlar that catches like a net ('softwall')" · "Trailing blades: battered, but must not release more" · "Fuse and mounts: sized for the unbalance that follows" · "Spinner and fan blades: must swallow birds". Fact chips: "The blade-off test (FAR 33.94 / CS-E 810): a blade is deliberately released at full speed with an explosive charge; the engine must contain it and not catch fire or break its mounts for at least 15 seconds." · "Bird rules (FAR 33.76): large engines must safely shut down after one bird of up to 3.65 kg, and keep producing thrust after a flock of medium birds." · "Contained is not the same as harmless: on Southwest 1380 (2018) the case held the blade but the inlet cowl ahead of it broke up."

**The maths.**
1. Speed of the blade's centre of mass: `v = w r_cg`. 2,400 rpm, 1.0 m: 251 m/s.
2. Energy: `KE = m v^2 / 2`. 15 kg: 0.47 MJ. It goes with speed squared.
3. Straight-line flight: from `r_cg` to the case radius `R` it covers `sqrt(R^2 - r_cg^2)` = 0.83 m in 3.3 ms, while the wheel turns 48 degrees. The share of energy driving *into* the wall is `1 - (r_cg/R)^2` = 41% here (0.19 MJ); the rest skids round the case and into the following blades.
4. What the case can absorb (toy scaling law after Hagg and Sankey 1974): punching a plug through a metal wall of thickness `t` takes energy proportional to `t^2`: `E_cap = k_mat t^2`. Fabric wraps stretch instead: capacity roughly proportional to wrap thickness. Constants below are **calibrated for illustration only**.
5. Unbalance after release: `F = m r_cg w^2` = 947 kN (97 tonnes), rotating 40 times a second. (s6 tells you what that does.)
6. Birds: at these speeds flesh behaves like water (Wilbeck 1978). The fan slices the bird: slice length `= V / (N_blades x rev/s)`. At 100 m/s flight speed, 24 blades, 40 rev/s: 10 cm slices. Steady splash pressure about `rho v_rel^2 / 2`: with `v_rel` 247 m/s, about 29 MPa. **(Surprise 2: a bird is not a rock, it is a splash. And a faster fan takes thinner slices.)**

**Try it: two tabs.**
- **Blade-off.** Controls: lever (speed, up to 110%); blade mass 5-25 kg (15); case type segmented "Titanium hardwall" | "Aluminium hardwall" | "Kevlar-wrapped softwall"; thickness slider 5-40 mm (default 12: deliberately not enough at 100% for titanium, so the first try fails and teaches). Toy constants: `k_mat` titanium 8.6e-4 MJ/mm^2, aluminium 4.0e-4 MJ/mm^2; softwall = 5 mm aluminium shell (0.01 MJ) + wrap 0.009 MJ per mm of wrap. Demand `E_in = (1/2) m v^2 (1 - (1.0/1.30)^2)`. Contained if `E_cap >= E_in`. Case mass readout `= rho x 5.72 m^2 x t` (rho: Ti 4,430, Al 2,800, Kevlar 1,440 kg/m^3; softwall adds its 5 mm aluminium shell, 80 kg).
  Expected (tests): at 100%, 15 kg: KE 0.474 MJ, E_in 0.193 MJ; titanium contains from t = 15.0 mm (380 kg); aluminium from 22.0 mm (352 kg); softwall from 20.4 mm of wrap (168 + 80 = 248 kg). At 110% speed demand is x 1.21.
  Scope: a simple energy bar pair "Blade brings" versus "Case can take", plus a curve of both versus speed (demand parabola, capacity flat line) with the crossing marked "contained up to {rpm}". Readouts: KE with the car comparison (`speed of a 1.5 t car = sqrt(2 KE / 1500)` in km/h), unbalance force in tonnes, margin %, case mass.
  Button "Release a blade" plays the event with the outcome from the model: **contained** (blade crumples and nests against the ring, bulge wave, debris stays inside, then the shaking run-down: lever is forced to decay to 20% "windmilling" over 4 s) or **not contained** (a fragment exits through the ring leaving a torn hole; stage flashes a calm red outline; copy "Uncontained. In flight this fragment is now heading for the wing or the cabin. Thicken the case or change its material and try again."). Reset button.
  Feedback: softwall "Lighter for the same catch. The wrap shares the blow round the whole hoop instead of taking it on one spot." · 110% "10% overspeed needs 21% more capacity. Containment is why overspeed protection matters."
- **Bird.** Controls: bird mass 0.1-3.65 kg (1.8; chips "starling 0.08", "gull 1.0", "goose 3.65"), flight speed 50-150 m/s (100), lever, blade count 16-36 (24). Model: bird as a 2:1 cylinder of density 950: diameter `D = (2 m / (950 pi))^(1/3)`, length `2 D`; slice length `V / (N x rev/s)`; slices = ceil(length / slice); slice mass; relative speed at 70% span `sqrt(V^2 + (w x 0.9)^2)`; splash pressure `0.5 x 950 x v_rel^2`; force per blade about `m_slice v_rel^2 / D`. A side-view canvas shows the bird cylinder arriving and being cut into coloured slices by passing blades (slow motion). Readouts: slices, grams per blade, relative speed, force "about {x} tonnes for under a millisecond".
  Feedback: "Slow the fan and the slices get thicker: each blade takes more bird." · "A goose at take-off speed still becomes {n} slices. The blade must bend, not break (FAR 33.76)."
Rig: pose ringCatch, ring at 100% opacity, cut-away facing the camera, the event as described; debris as 30-60 instanced shards with simple ballistic motion and wall bounce; reduced motion: three still frames (release, impact, outcome) with a stepper and the dotted tangent path.

**Go deeper** (Graduate / PhD).
- Real analysis: explicit finite elements (LS-DYNA, about 10^7 elements, sub-microsecond steps), strain-rate-dependent plasticity and failure (Johnson-Cook; tabulated MAT_224 from the FAA/NASA/George Washington University programme), composite and fabric models, test pyramid from coupon to gas-gun to full engine.
- Hardwall versus softwall mechanics; trailing-blade interaction; why only blade release has to be contained and **disc burst does not**: no practical case can contain a disc fragment, so discs are designed never to burst (s1, s11, s12) and aircraft are laid out assuming an uncontained fragment (AC 20-128A).
- After the event: fan-blade-off loads on mounts and wing, fuse bearings, windmilling imbalance and cockpit vibration; UA328 (2021, PW4000) and inlet/cowl integrity lessons.
- Birds: Hugoniot shock then steady flow (Wilbeck), SPH/ALE bird models, gelatine substitutes, core ingestion, medium and large flocking bird rules; hail, ice slab, sand and runway debris (FOD) and blade leading-edge blending limits.
- Reading: Hagg and Sankey, "The containment of disk burst fragments by cylindrical shells", J. Eng. Power 96 (1974); Carney, Pereira, Revilock and Matheny, "Jet engine fan blade containment using an alternate geometry", Int. J. Impact Eng. 36 (2009); Sinha and Dorbala, "Dynamic loads in the fan containment structure of a turbofan engine", J. Aerospace Eng. 22 (2009); Wilbeck, "Impact behavior of low strength projectiles", AFML-TR-77-134 (1978); 14 CFR 33.94 and 33.76 with AC 33.76-1; EASA CS-E 800 and CS-E 810 with their AMC; FAA AC 20-128A; NTSB AAR-19/03.

**Check yourself.**
1. (Beginner) A released blade first travels... [x] in a straight line along the tangent · straight outward along the radius ("Nothing pushes it outward; it simply keeps going the way it was moving.") · in a spiral ("Only if something keeps pulling on it.") · backwards ("It keeps its forward speed.")
2. (Intermediate) Speed rises 10%. The energy the case must absorb rises about... [x] 21% · 10% ("Energy goes with speed squared.") · 33% ("That would be cubed.") · 100% ("That needs 41% more speed.")
3. (Graduate) Why is a Kevlar-wrapped case lighter than a metal one for the same blade? [x] the fabric stretches and shares the load round the whole hoop, using far more of its material · Kevlar is harder than titanium ("It is not; it works by stretching, not resisting.") · it lets the blade through gently ("It must not let it through.") · metal cases are thicker by regulation ("Rules set the outcome, not the material.")
4. (Graduate) Engines are certified to contain a released blade but not a burst disc because... [x] a disc fragment carries far too much energy for any practical case, so discs are designed and lifed never to burst · discs never fail ("They have; see Sioux City.") · disc fragments are small ("A third of a disc is enormous.") · nobody has tried ("It has been studied for decades.")

---

### s12 · Probabilistic design and lifing (PhD / research) · chapter Frontier
`rpm100` 15,000. Pose discFront (rig shows a "fleet": the disc with a ghosted stack of copies fading back along x, 12 visible).

**Hook.** Pictogram: a row of light bulbs, one dark. "A box says the bulbs last 10,000 hours. Yours died at 3,000. Nobody lied: 10,000 is the average. For bulbs, the average is fine. For a turbine disc, the only one that matters is the weakest one in the fleet."
Prediction: "A disc design is retired at its declared safe life. A typical disc at that moment has used about how much of its own real life?" [almost all] [about half] [under a third]. Reveal: "Under a third. We throw away 999 healthy discs to be sure of the one that was not." **(Surprise 1.)**

**Intuition.** "Forge 100 discs" button: 100 dots drop into a histogram on the scope (a bean machine), each dot a disc with its own invisible starting flaw, its own metal, its own stress. Lives spread over a factor of 5 or more. Copy: "Same drawing. Same factory. Same engine. Different luck." Then a draggable flag "Retire them here": left of the flag are discs that failed in service. "Slide the flag until fewer than one disc in a thousand is on the wrong side. That is the declared life."

**In the engine.** Callouts: "Each disc carries a serial number and a cycle count for its whole life, tracked across engines and owners" · "Declared life: about 1 in 1,000 chance of a small crack (US 'B0.1'), or 1 in 750 at 95% confidence (UK practice)" · "Then a risk check: chance of a burst below about one in a billion per flight per part (FAA AC 33.14-1 design target risk)". Fact chips: "Titanium melt defects (hard alpha) occur at roughly one per hundred thousand to a million kilograms of metal (order of magnitude): too rare to test for, too dangerous to ignore, so they are handled with probability." · "DARWIN, the FAA-funded code from Southwest Research Institute, does this calculation for real discs."

**The maths.**
1. Each disc's life is the s11 crack-growth life with its own inputs: `N = f(a_0, C, Delta sigma)`.
2. Inputs as distributions (toy values used here): starting flaw `a_0` lognormal, median 0.4 mm, log-sd 0.35; Paris `C` lognormal, median 1.0e-11, log-sd 0.30; stress normal, mean 500 MPa, sd 25 MPa (5%). `m` = 3.0, `Y` = 0.71, `K_Ic` = 55.
3. Monte Carlo: draw inputs, compute `N`, repeat. Sort. The 0.1% point is the B0.1 life.
4. Results with these inputs (200,000 samples): median 31,000 flights; mean 33,600; B10 18,200; **B0.1 about 8,500** (8,400-8,600 between seeds); spread (sd of log10 N) 0.18. Median / B0.1 = 3.6. Using average inputs gives 31,000: "the deterministic answer is the median: half the fleet fails before it." **(Surprise 2.)**
5. How many samples? To see a 1-in-1,000 event about 100 times you need 100,000 samples. To check one in a billion by brute force you would need 10^11. Hence importance sampling and the zone-based integration used in DARWIN.
6. Levers: halving every scatter (log-sds 0.175, 0.15; stress sd 12.5) nearly doubles B0.1 (about 8,500 -> 16,400 flights) without moving the median; a 30% better average metal (C / 1.3) lifts it only 30% (to about 11,000). **(Surprise 3: tightening the worst tail beats improving the average.)**

**Try it: "Fleet in a box".** Controls: three scatter sliders (flaw size scatter 0.05-0.6, default 0.35; material scatter 0.05-0.5, default 0.30; load scatter 1-10%, default 5%); sample size segmented 1,000 | 20,000 | 200,000 (animated dot-drop for 1,000; progressive binned fill for larger, computed in chunks of 5,000 per frame; seeded PRNG mulberry32 + Box-Muller, "Re-roll" button changes the seed); draggable "Declared life" flag (default at B0.1).
Scope: histogram of life on a log axis (10^3-10^6 flights, 60 bins), markers: median (ink), "average inputs" (dashed), B0.1 (accent). Readouts: median, B0.1, median/B0.1, "failures before retirement per 1,000 discs" at the flag, "life used by a typical disc at retirement" = flag / median (%).
Toggles: **"Add inspections"** (Graduate): inspect every `I` = flag/2 flights with probability of detection `POD(a) = 1 / (1 + (0.4 mm / a)^4)`; a detected disc is removed safely; readout "failures per 1,000 with inspection" and "discs scrapped by inspection"; lets the learner push the flag to the right while holding risk ("retirement for cause"). `a(t)` from the inverted closed form of s11. **"Show sampling noise"**: re-runs 1,000 samples 20 times and draws the 20 B0.1 estimates as ticks: with 1,000 samples B0.1 rests on a single disc and jumps between about 7,200 and 10,300; with 200,000 it is steady.
Feedback: flag at median "Half your fleet has burst." · flag at B0.1 "One in a thousand. The typical disc here has used {p}% of its life." · scatter sliders down "You did not make the average disc any better. You made the worst one better. That is what quality control buys."
Rig: fleet of ghost discs; each "Forge" animates discs flying from the stack into the scope; on the hero disc the crack decal from s11 appears with size sampled from the unlucky tail when the flag is right of B0.1.

**Go deeper** (PhD).
- Lognormal versus Weibull life models, weakest-link scaling with stressed volume (why big discs are harder), confidence bounds with small samples, the UK 1-in-750 at 95% confidence method and scatter factors, Bayesian updating from fleet inspection findings.
- Probabilistic fracture mechanics for inherent anomalies: anomaly distribution (exceedance curve per kg), zone-based risk integration, POD curves, inspection scheduling, conditional probability of failure per flight (the hazard rate, not the cumulative).
- Reliability methods: FORM/SORM, importance sampling, subset simulation, response surfaces and Gaussian-process surrogates over FE models, global sensitivity (Sobol indices), aleatory versus epistemic uncertainty.
- Open questions: probabilistics for additive-manufactured parts (porosity populations), digital-twin individual tracking ("fly each disc on its own usage"), dwell-fatigue anomalies in titanium, validating one-in-a-billion claims that can never be tested.
- Reading: Leverant, Millwater, McClung and Enright, "A new tool for design and certification of aircraft turbine rotors", J. Eng. Gas Turbines Power 126 (2004) (DARWIN); FAA AC 33.14-1 and AC 33.70-1; FAA report DOT/FAA/AR-00/64 (turbine rotor material design); Abernethy, *The New Weibull Handbook*; Melchers and Beck, *Structural Reliability Analysis and Prediction*; Boyd-Lee, Harrison and Henderson, "Evaluation of standard life assessment procedures and life extension methodologies for fracture-critical components", Int. J. Fatigue 23 (2001) (the 1-in-750 approach); UK Def Stan 00-971; Saltelli et al., *Global Sensitivity Analysis: The Primer*.

**Check yourself.**
1. (Intermediate) "B0.1 life" means the life by which... [x] 0.1% of parts (1 in 1,000) are expected to have failed · 10% have failed ("That is B10, used for bearings.") · the average part fails ("That is the mean.") · 0.1% of the life is used ("It is a fraction of parts, not of life.")
2. (Graduate) You compute life with every input at its average value. Roughly what share of the fleet fails before that life? [x] about half · almost none ("Average inputs give a middle-of-the-pack disc.") · 0.1% ("That needs the tail, not the middle.") · all ("Half are better than average.")
3. (PhD) You need to show a failure probability of 10^-9 with plain Monte Carlo. Why is that impractical? [x] you need on the order of 10^11 samples to see enough failures to estimate it · random numbers run out ("They do not.") · Monte Carlo is biased ("It is unbiased, just slow for rare events.") · the answer is always zero ("You would get zero failures in a small sample, which is the problem, not the answer.")
4. (PhD) Which change raises B0.1 life the most in the toy model? [x] halving the scatter in flaw size, material and load · raising the average life by 10% ("That lifts B0.1 by 10%.") · running more samples ("That only sharpens the estimate.") · using the median instead ("That hides the tail; it does not move it.")

---

### s13 · Mistuning and nonlinear dynamics (PhD / research) · chapter Frontier
`rpm100` 5,000. Pose discFront, Strobe on by default.

**Hook.** Pictogram: choir with one large mouth. "A choir where everyone sings exactly the same note makes one smooth sound. Now let each singer be a hair flat or sharp, far too little to hear. Strangely, the sound does not just blur. A few voices come out much louder than the rest."
Prediction: "24 blades, made to within 1% of each other. Compared with a perfect set, the worst blade's vibration is..." [about 1% bigger] [about the same] [tens of percent bigger, sometimes double or more]. Reveal: "Tens of percent in this model, and factors of two or more are reported on real rotors. Perfection is fragile." **(Surprise 1.)**

**Intuition.** Disc face-on, strobed; all 24 blades vibrating in a travelling wave (each lags its neighbour): a smooth ripple running round. One slider: "How different are the blades?" 0-5%. At 0%: perfect wave, every blade the same size swing. Nudge to 1%: the wave breaks into lumps; two or three blades swing wide (orange), others nearly still. Copy: "In a perfect wheel, vibration energy travels freely round the ring and is shared. Tiny differences act like potholes: the wave reflects and piles up on a few blades. Physicists call it localisation." Then push to 5%: "Now go further. The worst blade gets *calmer* again. Lots of difference isolates each blade from its neighbours' trouble." **(Surprise 2: a little mistuning is the worst case; designers sometimes add a lot on purpose.)**

**In the engine.** Callouts: "Blisks (one-piece bladed discs): light, but almost no friction damping, so mistuning matters most" · "Under-platform dampers: small loose metal wedges flung against neighbouring blade platforms; they rub and turn vibration into heat" · "Shrouds and snubbers: blades touching their neighbours". Fact chips: "Blade frequencies in one wheel typically scatter by 1-3% from machining and material variation." · "Each blisk is 'fingerprinted' by measuring every blade's frequency; some are deliberately built with an A-B-A-B pattern to stop flutter."

**The maths.**
1. One blade = mass on a spring, joined to neighbours through the disc by a weak spring `k_c`: `m x_j'' + c x_j' + k (1 + d_j) x_j + k_c (2 x_j - x_(j-1) - x_(j+1)) = F cos(w t - 2 pi E j / N)`, `j` = 1..N round the ring, `d_j` = blade j's stiffness error, `E` = engine order.
2. Tuned (`d_j` = 0): the solution is a travelling wave, every blade the same amplitude; only the pattern with `E` nodal diameters responds, at `w_E^2 = (k + 2 k_c (1 - cos(2 pi E / N))) / m`, with peak `F / (c w_E)`.
3. Mistuned: solve the N x N complex system `(K - w^2 M + i w C) x = f` at each frequency. Amplification factor `AF = max over blades and frequency of |x_j| / tuned peak`.
4. Whitehead's limit (1966): `AF <= (1 + sqrt(N)) / 2`. For 24 blades: 2.95.
5. What sets how bad it gets: the ratio of mistuning to coupling, and damping. Weak coupling + light damping + about 1% mistuning is the danger zone.
6. Friction dampers (Griffin 1980), harmonic balance for a spring `k_d` in series with a slider of limit `mu N`: stuck if `X <= X_s = mu N / k_d`; otherwise with `th = arccos(1 - 2 X_s / X)`: `k_eq = (k_d / pi)(th - sin(2 th)/2)`, `c_eq w = (4 mu N / (pi X))(1 - X_s / X)`; solve `X sqrt((k + k_eq - m w^2)^2 + (c w + c_eq w)^2) = F` for `X` at each frequency (bisection on a log scale: the left side is monotonic in `X`).

**Try it: two tabs.**
- **Mistuned wheel.** N = 24, `m` = `k` = 1 (frequency axis shown as % of the blade-alone frequency), `c = 2 zeta`. Controls: mistuning strength `s` 0-5% (default 0; std dev of `d_j`; `d_j = s x p_j` with the fixed unit pattern `P` below; "Re-roll wheel" draws a new zero-mean unit-variance pattern), coupling `k_c` 0.005-0.05 (default 0.01), damping `zeta` 0.001-0.01 (default 0.003), engine order 1-11 (default 3), frequency scrubber (default: auto-park on the worst blade's peak). Sweep 400 frequencies from 0.95 to `sqrt(1 + 4 k_c) + 0.03`; complex Gaussian elimination 24 x 24; debounce 60 ms.
  `P = [0.496, 0.872, 0.149, -0.630, -0.080, -0.758, 0.571, 2.188, -0.127, -0.289, 1.114, 0.946, 0.628, -0.681, 0.458, 1.373, -1.203, -0.083, -1.907, -1.134, -1.832, 0.198, -1.106, 0.837]`
  Scope view 1 **Blade ring**: 24 radial bars on a circle (bar length = each blade's peak amplitude / tuned peak; bars above 1.0 in accent; a dashed circle at 1.0 "perfect wheel" and one at 2.95 "Whitehead's limit"). View 2 **Frequency response**: 24 thin lines (metal tone, worst blade accent) + tuned curve (ink). View 3 (button "Test 50 random wheels") histogram of AF over 50 random patterns at the current settings.
  Readouts: amplification factor, worst blade number, its extra stress ("+45%"), fatigue consequence from s3: "On the Goodman diagram, 45% more vibration stress can turn 'forever' into minutes."
  Expected (tests; tolerance +/- 0.08): with `P`, `k_c` 0.01, `zeta` 0.003, E 3: s = 0 -> AF 1.00 (all 24 identical to 1e-6); 0.5% -> 1.33; 1% -> 1.45; 2% -> 1.45; 5% -> 1.40; and at 8% (outside slider, test only) 1.32. Over random wheels at 1%: mean about 1.40, max about 1.6.
  Feedback: s from 0 to 0.5% "Half a percent of difference: one blade is already working a third harder." · s >= 4% "Past the peak. Strongly different blades stop sharing each other's energy." · raising `k_c` "A stiffer disc couples the blades more tightly and shares the load better."
- **Friction damper.** Single blade, `m = k = 1`, `c` = 0.004, `k_d` = 0.3, `mu` = 0.5, `F` = 1. Control: clamp force `N` 0-200 (log slider, default 0). Scope: response curve for the current `N` (frequency 0.8-1.4) and, beside it, the U-shaped curve of peak amplitude versus `N` (precomputed at 40 points) with the live point. Expected: `N` = 0 peak 250 at 1.000; `N` = 1: 94; `N` = 2: 13; `N` = 5: 12 (near the optimum, at 1.11); `N` = 20: 36; `N` = 80: 134; `N` >= 200: 218 at 1.140 (fully stuck).
  Feedback: "Loose: no rubbing force, no damping." · optimum "It slips on every cycle and turns vibration into heat: 20 times calmer." · stuck "Clamped solid. No slip, no heat, no damping. You have just made a stiffer blade." **(Surprise 3: the same shape of curve as the oil film in s7. The best damper is the one that moves.)**
Rig: 24 blades with `aAmp` = |x_j| (normalised) and `aPhase` = arg(x_j) at the scrubbed frequency, 1F shape, ghost trails; worst blade outlined orange with its number; under-platform damper wedges visible between blade roots in the damper tab (tiny orange glints when slipping).

**Go deeper** (PhD).
- Cyclic symmetry and nodal-diameter families, frequency veering regions (where blade-dominated and disc-dominated families approach) as the place where mistuning sensitivity peaks; localisation as Anderson localisation in a nearly periodic chain (Hodges 1982).
- Reduced-order models that make this tractable on real FE models: component mode synthesis, SNM (subset of nominal modes), FMM (fundamental mistuning model, Feiner and Griffin), CMM (component mode mistuning, Lim et al.); mistuning identification from tests; blade tip timing on running engines.
- Statistics of the worst blade: Monte Carlo over patterns, extreme-value (Weibull) fits, and why the 2.95 bound is rarely approached; **intentional mistuning** and why mistuning *stabilises* flutter while it worsens forced response.
- Nonlinear dynamics: harmonic balance and alternating frequency-time methods, contact models (macro-slip, micro-slip, Jenkins elements, Petrov-Ewins analytical interface elements), multi-harmonic and 3D contact kinematics of dampers and shrouds, nonlinear normal modes, internal resonance, fretting wear changing the dynamics over life; geometric nonlinearity in large fan blades; coupling to aerodynamics (aeroelastic mistuned response).
- Open problems: predicting damper behaviour without tuning to test, uncertainty in contact parameters, mistuning of blisks after blend repairs, digital twins per wheel.
- Reading: Whitehead, "Effect of mistuning on the vibration of turbomachine blades induced by wakes", J. Mech. Eng. Sci. 8 (1966); Ewins, "The effects of detuning upon the forced vibrations of bladed disks", J. Sound Vib. 9 (1969); Hodges, "Confinement of vibration by structural irregularity", J. Sound Vib. 82 (1982); Castanier and Pierre, "Modeling and analysis of mistuned bladed disk vibration: status and emerging directions", J. Propulsion and Power 22 (2006); Feiner and Griffin, "A fundamental model of mistuning for a single family of modes", J. Turbomachinery 124 (2002); Griffin, "Friction damping of resonant stresses in gas turbine engine airfoils", J. Eng. Power 102 (1980); Petrov and Ewins, "Analytical formulation of friction interface elements for analysis of nonlinear multi-harmonic vibrations of bladed disks", J. Turbomachinery 125 (2003); Krack and Gross, *Harmonic Balance for Nonlinear Vibration Problems* (2019).

**Check yourself.**
1. (Intermediate) "Mistuning" means... [x] small unintended differences between nominally identical blades · blades tuned to the wrong note ("They are near the right note; the point is they differ from each other.") · an unbalanced rotor ("That is mass centre offset, a different thing.") · worn bearings ("Unrelated.")
2. (Graduate) In a perfectly tuned wheel under a single engine order, the blades vibrate... [x] with equal amplitude, each lagging its neighbour: a travelling wave · all exactly in step ("Only for engine order zero.") · only one at a time ("That is closer to the mistuned case.") · randomly ("It is perfectly ordered.")
3. (PhD) As mistuning grows from zero, the worst blade's amplification typically... [x] rises quickly to a peak at small mistuning, then falls · rises forever ("Large mistuning decouples the blades and it drops.") · falls steadily ("It rises first.") · does not change ("That is the surprise: it does.")
4. (PhD) A friction damper clamped with a very large normal force gives little damping because... [x] it sticks, and without slip no energy is dissipated · friction disappears at high force ("Friction force is larger, but nothing slides.") · it overheats ("Not the mechanism.") · it adds mass ("Negligible here.")

---

## 6. Concept table of everyday hooks (render this on the route sheet and in `README.md`)

| Id | Concept | Everyday hook | The surprise |
|---|---|---|---|
| s1 | Centrifugal stress | Swinging a bucket of water round your head | A thicker ring is no stronger; a pinhole doubles a disc's centre stress |
| s2 | Finite elements | Building a curve out of Lego bricks | One element gets the tip movement exactly right and the root stress 41% wrong |
| s3 | Fatigue: LCF and HCF | Bending a paperclip until it snaps | Ten million vibration cycles take just over two hours |
| s5 | Blade vibration, Campbell diagrams | A singing wine glass; pushing a swing in rhythm | A stiffer blade can be the more dangerous one |
| s7 | Bearings, seals and dampers | Skateboard wheel bearings; a hand pressed into honey | Bearings are deliberately left to float; too much damping is as bad as too little |
| s8 | Lubrication and oil system | Engine oil in a car | Oil is mostly a coolant; its hardest moment is idling down from cruise |
| s9 | Gearboxes | Bicycle gears | Hold a different part still and the same gears give a different ratio and direction; the hard problem is 55 kettles of heat |
| s4 | Creep and lifing | A bookshelf sagging over the years | 15 C hotter halves the life; two minutes of take-off cost more than two hours of cruise |
| s11 | Fracture and damage tolerance | Watching a chip in a windscreen | A cracked disc can be safe; better eyesight beats tougher metal |
| s6 | Rotordynamics | A washing machine walking, then calming, on spin | Above the critical speed the rotor runs smoother; one gram pulls like a grown adult |
| s10 | Containment, bird strike, FOD | A hammer thrower's cage | The blade leaves along the tangent, not outward; a bird is a splash, not a rock |
| s12 | Probabilistic lifing | Light bulbs that "last 10,000 hours" | 999 of 1,000 retired discs were healthy; average inputs fail half the fleet |
| s13 | Mistuning, nonlinear dynamics | A choir a hair out of tune | 1% differences make one blade work up to half as hard again; a tighter clamp damps less |

---

## 7. Practical exercises (files to create under `modules/09-structures-and-rotordynamics/exercises/`)

Rules: Python 3, **numpy and matplotlib only** (plus the standard library). Every `exNN_*.py` is a scaffold with a docstring (goal, background in five lines, tasks, expected answer ranges for self-checking) and `# TODO` blocks that raise `NotImplementedError`; every solution lives in `solutions/exNN_*_solution.py` and runs end to end, printing the numbers below and saving one PNG to `exercises/out/`. A top-level `exercises/README.md` lists them in route order with level, time, and "open the solution only after you have tried" (solutions are also linked from the page behind a "Show solution" disclosure that first asks "Tried it for ten minutes? Yes, show me"). The page's route sheet links each file. All scripts must pass `python -m py_compile` and the solutions must run headless (`matplotlib.use("Agg")`).

| File | Level | Task | Solution must print (tolerance 1%) |
|---|---|---|---|
| `ex01_centrifugal_stress.py` | 2 | (a) thin ring burst speeds for five materials; (b) tapered-blade root stress by formula and by numerical integration; (c) flat annular disc `sigma_r`, `sigma_theta` profiles, average hoop stress and burst speed; (d) find the taper that brings a CFM56-like blade under 250 MPa | ring burst 463 / 410 / 374 / 450 / 968 m/s; blade 350 MPa uniform, 207 MPa at k = 0.3; disc (IN718, a 0.06, b 0.25, 15,000 rpm) bore 1,055 MPa, rim 281 MPa, average 546 MPa, burst 23,800 rpm; (d) k about 0.51 |
| `ex02_fe_bar_convergence.py` | 3 | assemble and solve the 1D spinning-bar FE model with linear then quadratic elements; plot stress staircase against exact; log-log convergence; repeat tapered | errors as in s2 worked example (-41.5%, -16.5%, -7.2%, -3.3% ...; quadratic 8.5%, 2.1%, 0.53% ...); observed orders 1.0 and 2.0 |
| `ex03_goodman_miner.py` | 3 | S-N life with Goodman correction; Miner sum for a three-block flight; HCF time-to-failure | 289 MPa allowable at 400 MPa mean; 350 MPa -> 6.1e5 cycles = 8.5 min at 1,200 Hz |
| `ex04_campbell_tap_test.py` | 3 | read `data/ruler_tap.csv` (time, signal; generated by `data/make_tap_data.py`, a synthetic 0.5 s tap of a 200 mm steel ruler overhang at 8 kHz with modes 20.4, 127.7, 357.7 Hz plus noise), FFT with a Hann window, pick peaks, compare with beam theory, then build a Campbell diagram with Southwell stiffening and list EO crossings below 5,500 rpm. Second part: do the same on your own phone recording (WAV via the `wave` module) | peaks within 1 Hz of 20.4 / 127.7 / 357.7; for f0 110 Hz, S 2.5: crossings 4EO 1,796, 3EO 2,589, 2EO 5,389 rpm |
| `ex05_jeffcott.py` | 4 | amplitude and phase curves for several zeta; verify `A = e/(2 zeta)` and 90 degrees at resonance; time-integrate a run-up at two acceleration rates (RK4) | zeta 0.05: A/e = 10.0 at r = 1, peak 10.013 at r = 1.0025; run-up with nondimensional acceleration 0.01: peak about 7.8 near r = 1.17 |
| `ex06_transfer_matrix.py` | 4 | Myklestad-Prohl transfer matrix for a simply supported steel shaft (50 mm x 1.0 m, 20 stations) without and with a 20 kg mid-span disc; scan speed for sign changes of the boundary determinant; first two critical speeds; mode shapes | bare shaft 5,950 and 23,800 rpm (analytic 5,947 / 23,788); with disc (point mass, no rotary inertia) first about 3,120-3,130 rpm, second unchanged within 1% |
| `ex07_larson_miller.py` | 4 | life from the page's Larson-Miller fit; "+15 C" rule; mission damage sum; derate study | 4,100 h at 950 C/200 MPa; 2,120 h at 965 C; flight damage 8.4e-4 with shares 59/35/6% |
| `ex08_paris_inspection.py` | 4 | integrate Paris law numerically and by closed form; critical size; inspection interval; sensitivity table | a_c 7.64 mm; N 30,960 (numeric within 0.5%); interval 15,480; +10% stress x 0.73; a_0 0.2 mm x 1.54; K_Ic 110 x 1.15 |
| `ex09_monte_carlo_lifing.py` | 5 | Monte Carlo of ex08 with the three distributions (seeded); histogram; B0.1 with a bootstrap confidence band; effect of halving scatter; optional inspections with POD | median 31,000 (+/- 1%); B0.1 8,500 (+/- 4%); halved scatter B0.1 about 16,400 |
| `ex10_mistuning.py` | 5 | build the 24-blade cyclic chain; tuned response equals `1/(2 zeta w_E)`; amplification factor versus mistuning strength for the page's pattern and for 40 random wheels; compare with Whitehead's limit; optional friction-damper harmonic balance | tuned peak 248.5 at zeta 0.002, k_c 0.02, E 3; AF curve as in s13; Whitehead 2.95; damper peaks 250 / 13 / 12 / 36 / 218 at N = 0 / 2 / 5 / 20 / 200 |
| `calculix/disc.inp` + `calculix/README.md` | 3 | **CalculiX deck outline** (below) and step-by-step instructions | bore hoop stress within 3% and average hoop within 1% of ex01 for the flat disc; then the shaped disc |
| `kitchen-table.md` | 1-2 | four experiments with safety notes (below) | - |

Solutions are in `exercises/solutions/` with the same names plus `_solution`. `exercises/out/` is git-ignored except a `.gitkeep`.

### 7.1 CalculiX deck outline (`calculix/disc.inp`)
Axisymmetric model of the flat IN718 disc (bore 0.06 m, rim 0.25 m, thickness 0.03 m), units SI. The README explains each card in one line, how to mesh by script (`calculix/make_mesh.py`, numpy only, writes nodes and CAX8R elements for an `nr x nz` grid so the learner can refine: 4x1, 8x2, 16x4, 32x8), how to run `ccx disc`, how to view in `cgx` or convert to VTK, and the comparison table to fill in.
```
*HEADING
Flat rotating disc, axisymmetric, IN718
*INCLUDE, INPUT=mesh.inp            ** *NODE, *ELEMENT TYPE=CAX8R ELSET=DISC, NSETs BORE, RIM, ZMID
*MATERIAL, NAME=IN718
*ELASTIC
200.E9, 0.30
*DENSITY
8190.
*SOLID SECTION, ELSET=DISC, MATERIAL=IN718
*BOUNDARY
ZMID, 2, 2, 0.                      ** hold the mid-plane axially; radial is free
*STEP
*STATIC
*DLOAD
DISC, CENTRIF, 2467401., 0.,0.,0., 0.,1.,0.   ** omega^2 for 15,000 rpm = (1570.8)^2; axis = y
*NODE FILE
U
*EL FILE
S
*END STEP
```
Tasks: (1) run four meshes, tabulate bore hoop stress (S33 for CAX elements, "ZZ" = hoop) and plot convergence; (2) compare with the closed form (1,055 MPa bore, 281 MPa rim); (3) add a rim pressure of -80 MPa (`*DLOAD` P on the rim face) for blade pull and compare with the Lame superposition in ex01; (4) replace the profile with the cotton-reel section from the page (hub, web, rim) and see the bore stress fall; (5) stretch goal: `*PLASTIC` with a bilinear curve and ramp speed to find the burst speed, compare with the average-hoop estimate 23,800 rpm; (6) stretch: 3D 15-degree sector with a bolt hole and `*CYCLIC SYMMETRY MODEL`. Note in the README: check the CENTRIF card syntax against the installed CalculiX version's manual (`ccx` 2.17+), and that plane/axisymmetric models must lie in the x-y plane with y as the axis.

### 7.2 Kitchen-table experiments (`kitchen-table.md`; also summarised in each concept's Try it as a "Do it for real" card)
Each has: what you need, steps, what to notice, the link to the engine, **safety**.
1. **Bucket swing** (s1). Half-fill a small plastic bucket; swing it in a vertical circle; then a hanging luggage scale between hand and handle while swinging gently side to side to read the pull; time 10 turns; compare with `m w^2 r + m g`. Notice: the pull at double the pace. *Safety: outdoors, clear 3 m all round, plastic bucket with a sound handle, nobody in the plane of the swing; an adult with younger learners.*
2. **Ruler tap test with a phone** (s5, f6). Clamp a steel ruler to a table with 200 mm overhang; record plucks with a free spectrum or voice-recorder app; find the note; repeat at 150 and 100 mm; plot frequency against 1/L^2 (a straight line); feed the WAV to ex04. Bonus: tape a coin to the tip and hear the note drop. Notice: halving the length quadruples the note. *Safety: clamp firmly, keep eyes away from the tip, do not overbend the ruler; steel rulers have sharp corners.*
3. **Paperclip fatigue** (s3). Bend identical paperclips through +/- 90 degrees, +/- 45 degrees and +/- 20 degrees, counting cycles to break (10 clips each if you can); plot angle against cycles on log paper: your own S-N curve, and your own scatter for s12. Feel the bend getting warm. *Safety: eye protection; the broken ends are sharp and can be hot; bin the pieces.*
4. **Washing machine and a coin** (s6). Easier and safer version first: a ceiling or desk fan with one small coin taped to a blade tip (low speed only), or a salad spinner with a coin taped inside the basket: spin up and feel the shake grow, peak, and fade as speed rises; move the coin inward and feel it fall. Then listen to a washing machine pass through its shudder on spin-up. Balance the salad spinner with a second coin opposite. *Safety: never open, reach into or load a running washing machine; do not tape anything inside one; fans on the lowest speed only, guard on, tape the coin all round, stand out of the blade plane; adult supervision.*
5. **Honey damper** (s7). Press a spoon slowly, then quickly, into honey: slow is easy, fast is stiff. Squeeze honey between two plates and try to slide versus pull apart. That is a squeeze film. *Safety: none beyond sticky hands.*
6. **Bike gears** (s9). Count teeth front and back, turn the pedal one turn, count wheel turns; then find an epicyclic hub or a hand drill's planetary reducer diagram and match sun, planets and ring. *Safety: bike upside down, fingers clear of chain and spokes.*

---

## 8. Visual and motion design

### 8.1 Look
- Stage: `#0c0f14` with the tree's radial glow (`radial-gradient(ellipse 70% 62% at var(--sx) var(--sy), #262d38 0, #161a21 46%, #0c0f14 78%)`), glow centre tracks the camera target. The stage is always dark, in both themes (as in the tree); the theme switch changes the sheet and in-sheet scope only.
- Type: Inter Tight 400/500/600 for UI and body (16/24; captions 18/26 for the hook sentence), Instrument Serif for lesson titles (34/38 wide, 28/32 phone), intro lines and pull-quotes of each surprise (italic), JetBrains Mono 500 for numbers, units, equations' numerals, axis labels. Numbers use tabular figures and thin-space thousands ("15,000 rpm" with a comma is fine; be consistent).
- Colour: only the tokens. Orange `#ff4f00` is reserved for the selected thing, live markers, the primary button and "over the limit". Blue only for cold air/cool oil/fuel. Stress never blue.
- The **surprise** in each concept is styled as a pull-quote: serif italic 22/28, a thin orange rule on the left, small label "Surprise" in JetBrains Mono 14 px, upper case, letter-spacing 0.06em.
- Space: caption padding 24; 16 between blocks; controls rows 52 high; never more than three sliders + one segmented control visible at once on any layout (others in "More controls").
- Level chips: Beginner, Intermediate, Advanced, Graduate, PhD as outlined pills with 1-5 dots; same component in rail, step strip, quiz.

### 8.2 Motion
- Purposeful only: camera flights (900-1,400 ms, ease-in-out), lever spring, scope curve morph 250 ms, sheet 420 ms (`--t-sheet`), node tick ring 600 ms, burst/blade-off set pieces in slow motion with a visible time-scale tag.
- Idle: rig spins at the lever's speed; nothing else moves on its own. No looping attention-seekers except the single "Drag me" hint, which stops after first use forever.
- Frame budget: 60 fps on a mid laptop at tier high; tier watchdog drops quality after 40 slow frames; solve-heavy interactions (s12, s13) run in chunks via `requestAnimationFrame` so the UI never blocks more than 12 ms.

### 8.3 Reduced motion (`prefers-reduced-motion: reduce` or `#rm`)
- No camera flights (cut with a 150 ms cross-fade), no auto-ramp, no shake, no particles, no slow-motion set pieces: these become 3-frame steppers ("Release · Impact · Outcome"; "Before critical · At critical · Above"), each a still with labels.
- Rig does not spin; Strobe view is the default everywhere; whirl and blade modes are shown as static ghost envelopes (three translucent positions) instead of animation.
- All scope charts and readouts still update instantly. Quiz shake removed. Sound off.

### 8.4 2D fallback (no WebGL, CDN blocked, shader compile failure, or `#nogl`)
A complete inline-SVG rig, not an apology: **two linked views**, a side section (shaft, both bearings with damper gaps, bladed disc section in cotton-reel profile, ring, seal, turbine disc, gearbox outline, oil lines) and a front view of the 24-blade disc with ring. Same part ids, same picking, same labels. Lenses map to SVG: stress ramp as per-path fills (disc split into 12 radial bands; blade into 8 span bands), heat ramp likewise, blade vibration as a CSS/JS-animated path bend on the front view, whirl as the shaft path redrawn as a bowed polyline with the heavy-spot dot, oil as animated `stroke-dashoffset`, gears as rotating `<g>`s in the front view, blade-off as a 2D animation of the front view (tangent path, ring bulge), crack as a growing arc on the section, fleet (s12) as stacked outlines. Zoom/pan to each pose's box with a `viewBox` tween. A small dismissible note: "Showing the flat view (3D is not available on this device)." Every Try it, scope, quiz and control works identically. Self-test runs in this mode too.

### 8.5 Phone specifics (390 x 844 is a first-class target)
- Stage height = `100dvh - sheet detent`; poses have portrait boxes (4.5); rig rotates to az 60 for `shaftSide` so the shaft runs diagonally and fits.
- Bottom sheet detents peek 132 / half 52% / full 92%; drag handle 44 px; lever docked on the sheet's top edge (full-width track, 48 px knob, readout right-aligned); scope 200 px tall inside the sheet with tab dots for multi-view scopes (swipe between views); readouts wrap to two rows of two.
- Step strip scrolls horizontally with the current step centred; chapter chips row above the stage hides when the sheet is at full.
- One-thumb rule: every primary action (Next, Release, Run up, Mark as learned) sits in the bottom 120 px of the sheet.
- Orbit with one finger on the stage, pinch to zoom; vertical drags that start on the sheet never orbit. Safe-area insets respected (`viewport-fit=cover`).
- Tables in the Maths sheets become stacked cards under 600 px. Equations wrap at operators; long ones scroll horizontally inside their own box with a fade edge.
- Check at 360 x 640 too: caption uses "More" disclosure when H < 520 (`short`).

### 8.6 Light and dark
Sheet tokens exactly as the tree (`--sheet`, `--surface`, `--tile`, `--s-ink*`, `--s-line`, `--s-accent-text`), following `prefers-color-scheme` with a manual override (`html.theme-light` / `html.theme-dark`). In-sheet scope: light theme uses `--surface` background, `--s-line` axes, series tones darkened for contrast (cold `#1f6fd1`, warm `#c97a00`, hot `#d63a1f`, accent text `#b93a00`). Check AA contrast (4.5:1 text, 3:1 graphics) in both.

### 8.7 Accessibility
- Full keyboard path: top bar -> step strip -> caption -> controls -> scope handles -> lever -> rail. Visible focus (2 px white on stage, `--s-focus` on sheet). `Esc` closes sheets/popovers. Shortcuts: `[` `]` prev/next step, `Shift+[` `Shift+]` prev/next concept, `/` search, `L` mark learned, `S` strobe, `E` explode.
- Live region announces readout changes politely, throttled to one per 800 ms, in words ("Hoop stress 630 megapascals, 66 percent of strength").
- The canvas scope has an off-screen table equivalent (`<table class="sr">`) of its key series (up to 12 rows) and readouts.
- Colour is never the only signal: limits also change a word and an icon.
- The rig canvas has `role="img"` with a per-concept `aria-label` describing the state ("Disc and 24 blades, coloured by stress; bore at 96 percent of yield").

---

## 9. Acceptance tests (`__mods.selfTest()` must check all of 9.1-9.3 numerically; 9.4-9.6 by review)

### 9.1 Physics sanity (tolerance 0.5% unless stated)
| # | Check | Expected |
|---|---|---|
| P1 | Thin ring `sigma = rho v^2`, Ti at 400 m/s | 709 MPa |
| P2 | Ring burst rim speed `sqrt(UTS/rho)`: Ti / IN718 / steel / Al / CFRP | 463 / 410 / 374 / 450 / 968 m/s |
| P3 | Ring result independent of thickness and radius at fixed rim speed | identical to 1e-9 |
| P4 | Blade pull 15 kg, 1.0 m, 2,400 rpm; and at 250 / 600 / 1,200 | 947 kN (96.6 t); 1.0 / 6.0 / 24.1 t |
| P5 | Uniform blade root stress, Ti, 0.25 -> 0.775 m, 5,175 rpm; taper 0.3; taper 0.5 | 350 / 207 / 248 MPa |
| P6 | Solid disc centre coefficient; pinhole bore coefficient (nu 0.3) | 0.4125; 0.825 (ratio exactly 2) |
| P7 | IN718 disc a 0.06, b 0.25, 15,000 rpm: rim speed, bore hoop, rim hoop, average hoop, burst rpm | 393 m/s; 1,055; 281; 546 MPa; 23,800 rpm |
| P8 | Numerical average of `sigma_theta(r)` equals `rho w^2 (a^2 + ab + b^2)/3` | within 0.1% |
| P9 | `sigma_r` is zero at bore and rim (no rim load) | abs < 1e-6 of peak |
| P10 | FE uniform bar: root stress errors n = 1, 2, 4, 8 linear; tip displacement error | -41.5, -16.5, -7.2, -3.3%; < 1e-6% |
| P11 | FE quadratic n = 1, 2, 4; tapered (k 0.4) exact root; linear n = 4 tip error | 8.5, 2.1, 0.53%; 227.1 MPa; +0.81% |
| P12 | FE reaction at root equals total body force | to 1e-9 relative |
| P13 | Goodman allowable at 400 MPa mean (Ti); life at 350 MPa alt; time at 1,200 Hz | 289 MPa; 6.1e5 (+/- 3%); 8.5 min |
| P14 | 1e7 cycles at 1,200 Hz | 2.31 h |
| P15 | Larson-Miller life at 950 C / 200 MPa; 965; 1,050; 900 | 4,100; 2,120; 67; 41,600 h (+/- 1.5%) |
| P16 | Flight damage defaults and shares | 8.4e-4; 59 / 35 / 6% (+/- 1 point) |
| P17 | Campbell crossings, f0 110, S 2.5: 2EO, 3EO, 4EO; 1F at 5,000 rpm | 5,389; 2,589; 1,796 rpm; 171.6 Hz |
| P18 | Stiffness 147% puts 3EO x 1F at about 3,800 rpm; 90% puts 2EO at 4,850 | +/- 15 rpm |
| P19 | Jeffcott: `A/e` at r = 1 for zeta 0.05; phase at r = 1; `A/e` at r = 3; phase at r = 0.2 and r = 3 | 10.0; 90.0 deg; 1.124; < 2.5 deg; > 172 deg |
| P20 | Jeffcott peak location and height, zeta 0.1 | r = 1.0102; 5.025 |
| P21 | Run-up, nondimensional acceleration 0.01, zeta 0.05: peak | 7.8 (+/- 0.2) near r = 1.17; and 10.0 (+/- 0.1) at acceleration 0.0005 |
| P22 | 1 g at 0.3 m at 15,000 rpm | 740 N |
| P23 | Damper model peaks: rigid; soft cage; film clearances 0.25 / 0.15 / 0.10 / 0.06 mm | 25.0 at 4,000 rpm; 14.4 at 2,312; 8.7 / 3.65 / 1.85 / 3.9 (+/- 3%) |
| P24 | SFD coefficient at 0.10 / 0.15 / 0.25 mm; ratio for halved clearance | 19,540 / 5,790 / 1,251 N s/m; exactly 8 |
| P25 | L10: C 150, P 6 kN ball, hours at 15,000 rpm; load doubled | 17,360 h; exactly 1/8 |
| P26 | Martin leakage, example case, fins 1 / 4 / 8 / 16; clearance doubled | 0.245 / 0.147 / 0.108 / 0.078 kg/s; exactly x 2 |
| P27 | Oil: take-off `T_hot - T_fuel`; fuel rise; descent idle without and with air cooler | 100 C; 35.7 C; 197 C; 79 C (+/- 1) |
| P28 | Gear 32/33/98: star and planetary ratios; assembly N = 5 ok, N = 7 not; output 10,047 rpm in | 3.0625; 4.0625; true/false; 3,281 rpm |
| P29 | Gear torque at 22 MW; heat at 99.5%; mesh frequency | 64.0 kN m out, 20.9 in; 110 kW; 5,358 Hz |
| P30 | Star mode output direction opposite to input; planetary same | sign check |
| P31 | Blade-off: v, KE, wall share, demand, flight time, wheel angle, unbalance | 251 m/s; 0.474 MJ; 40.8%; 0.193 MJ; 3.3 ms; 48 deg; 947 kN |
| P32 | Containment thresholds (toy): Ti, Al, Kevlar wrap | 15.0 mm; 22.0 mm; 20.4 mm (+/- 0.2) |
| P33 | Bird: 1.8 kg D and L; slice length at 100 m/s, 24 blades, 2,400 rpm; v_rel; pressure | 0.106 m, 0.213 m; 0.104 m; 247 m/s; 29 MPa |
| P34 | Paris (Ti, 500 MPa, 0.4 mm, Y 0.71): a_c; N; share of life below 1 mm and 2 mm | 7.64 mm; 30,960; 48%; 72% |
| P35 | Paris sensitivities: +10% stress; a_0 0.2; K_Ic 110; IN718 at 500 MPa | x 0.73; 47,600; 35,500; a_c 25.3 mm, N 46,200 |
| P36 | Threshold crack size, Ti at 100 MPa | 1.01 mm |
| P37 | Monte Carlo 200,000 samples: median; B0.1; sd log10; halved-scatter B0.1 | 31,000 (+/- 1.5%); 8,500 (+/- 5%); 0.18; 16,400 (+/- 5%) |
| P38 | Mistuning tuned: all blades equal; peak `1/(2 zeta w_E)`; AF values at s = 0.5 / 1 / 2 / 5% | spread < 1e-6; exact; 1.33 / 1.45 / 1.45 / 1.40 (+/- 0.08) |
| P39 | Whitehead limit, N = 24 | 2.949 |
| P40 | Friction damper peaks at N = 0 / 2 / 5 / 20 / 200 | 250 / 13 / 12 / 36 / 218 (+/- 5%) |
| P41 | Sag rule: 20 kg on k = 2.945e6 N/m | 0.0666 mm; 3,660 rpm |

### 9.2 Behaviour
- B1 First 30 seconds: with storage empty, the intro runs; dragging the lever changes the pull readout within one frame; the "x2 -> x4" tag fires; the Start button opens s1 Hook.
- B2 Every concept has all seven steps; each Hook has a prediction; each Try it has at least one draggable control that changes at least one readout (automated: perturb each control, assert a readout or series changed, except the deliberately inert "thickness" controls which must assert *no* change in stress).
- B3 ORDER respects prerequisites (for every concept, each in-module prerequisite appears earlier) and level is non-decreasing.
- B4 Mark as learned persists across reload; progress pill and rail update; nudge names the correct next stop; write-through to `jet-tree-learned` adds only `s*` ids and preserves all others.
- B5 Level filter: at "New to this", steps above level are folded with a visible "Show" control, never removed from the DOM order; "next up" stays within level until exhausted.
- B6 Hash deep links (`#concept=s6&step=try`) land correctly; back link to the tree is `#concept-<id>` (dash form), and this page accepts both `#concept=s6` and `#concept-s6`.
- B7 Quiz: every question has exactly one correct option and an explanation string for every wrong option (52 questions, 156 wrong-option explanations); wrong choice shows that option's explanation.
- B8 Search finds "washing machine" -> s6, "paperclip" -> s3, "B0.1" -> s12, "kettle" -> s9/s8, typo "labirinth" -> s7; empty state message shows for "zzzz".
- B9 No-WebGL mode: all of B1-B8 pass on the SVG fallback.
- B10 Reduced motion: no element animates continuously; set pieces become steppers.
- B11 With storage blocked (exceptions on `localStorage`), the page still works in memory.

### 9.3 Layout (run at 390 x 844, 360 x 640, 820 x 900, 1280 x 800, 1600 x 900; light and dark)
- No text under 14 px (computed), no horizontal page scroll, no overlapping label boxes (rail labels, rig labels, scope labels: pairwise rectangle test).
- Chrome covers <= 42% of the stage on wide/pane in lesson view without a sheet (<= 56% on phone at half detent); the pose's key part is inside the safe rectangle for all 12 poses.
- Every interactive element >= 44 x 44 px hit area.
- Triangle and draw-call budgets met per tier.

### 9.4 Screenshots to review before shipping (the gate's "has it been seen")
For each of 390 x 844 and 1280 x 800, in dark and light: intro at 100%; home; s1 Try it (Disc tab) with the bore near yield; s5 Try it at a crossing; s6 Try it at critical with Strobe; s10 mid-event; s12 histogram with flag; s13 at 1%; one Maths sheet; one Go deeper sheet; one quiz with a wrong answer open; route sheet; search results; the SVG fallback for s1 and s6; reduced-motion stepper for s10. Fix anything cramped or ambiguous, then re-shoot.

### 9.5 The nine-question gate, applied
1 Teaches in 30 s: the square law and the 97 tonnes. 2 Do, not read: 13 predictions, 13 Try its, 52 questions, 10 code exercises, 6 experiments. 3 Next step obvious: primary button always names it; nudge after learning; next-up card. 4 Age 14 and PhD: Hook + Intuition of all 13 are Beginner-level and stand alone; Go deeper carries the research view; level filter. 5 Beautiful and calm: one rig, one scope, one lever, one accent. 6 Phone: section 8.5. 7 Seen: 9.4. 8 Immersive: the rig fills the screen; lessons float; orbit, zoom, explode, strobe, speed. 9 Proud: if any Try it feels like a form with sliders rather than a machine you are playing with, rebuild that Try it.

### 9.6 Copy checks
Every claim with a number says "about" where typical; every incident names its report; toy models (containment constants, Larson-Miller fit, S-N curves, Paris constants, Monte Carlo distributions) carry the label "illustrative, not for design" on the page next to the control.

---

## 10. Build order, budgets and things to watch

1. **Skeleton** (tokens, layouts, top bar, rail, lever, caption card, sheet, storage, hash, level filter) with the SVG fallback rig first: the page must be fully usable in 2D before any WebGL exists.
2. **Scope** component and the pure-JS physics library `PHYS` (one function per formula in section 5, no DOM), with `selfTest()` section 9.1 passing in Node/jsdom.
3. **Rig** (geometry, lenses, poses, picking, deformations), then set pieces (burst, blade-off).
4. Concepts in ORDER, each fully (all seven steps, copy, quiz) before the next. s1, s6 and s10 are the showpieces: do them first and hold the others to their level.
5. Exercises and solutions; run every solution; paste the printed numbers into `exercises/README.md`.
6. Screenshots (9.4), fix, re-shoot. Update `modules/09-structures-and-rotordynamics/README.md` (status, concept table from section 6, exercise list) and the module's entry in `modules.json` (status only).

Size budget (uncompressed): CSS 30 KB, copy and quiz data 120 KB, physics 25 KB, scope 18 KB, rig and set pieces 90 KB, fallback SVG 35 KB, shell and nav 45 KB: about 360 KB.

Watch out for:
- **Square-law honesty.** Every stress/force readout must come from `PHYS`, never from an animation curve. The lever spring smooths the *displayed speed*; physics reads the smoothed value so the rig and numbers agree.
- **Solid versus pinhole disc** is a genuine discontinuity (bore slider 0 = solid formula; any a > 0 = annulus formula). Do not smooth it; it is the lesson.
- **Exaggeration labels.** Whirl (x 2,000), blade vibration, creep stretch (x 10) and FE stretch (x 200) are exaggerated; a small mono tag on the stage must always say so.
- **Toy models** are labelled (9.6). Do not present the containment constants, the creep fit or the S-N curves as certified data.
- **Phase convention** in s6: the visual must show heavy spot outside the bow below critical, 90 degrees ahead at critical, inside above. Get the sign right (`psi_bow = spin angle - phi`), and test it with the Strobe view.
- **Star gear direction**: output reverses. The bladed disc on the rig must counter-rotate in Star mode.
- **Complex solves** (s7 damper curve, s13 24 x 24) need a tiny complex arithmetic helper; write and unit-test it once (`cdiv`, `cabs`, Gaussian elimination with partial pivoting on `Float64Array` pairs).
- **Performance on phones**: s13 re-solves 400 x 24^3/3 operations per change (fine), s12 at 200,000 samples must be chunked; instanced blades use one draw call; the 2D fallback is the low-end escape hatch.
- **No real WebGL in review tools** is likely (see the tree's build notes): keep proof mode and the `__mods.report()` hooks from day one.
- **Do not let 13 concepts become 13 pages.** If a new widget is tempting, first ask whether the rig, the lever and the scope can already say it.
