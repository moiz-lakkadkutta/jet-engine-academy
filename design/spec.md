# Jet engine knowledge tree: v5 design spec, "One Breath"

Status: design spec for the implementation engineer. Build exactly this. Where a number is given, use it. Where this spec is silent, choose the option with fewer elements on screen.

Inputs: content from `tree.json` (13 modules, 171 concepts), course rules from `repo/README.md`. The v4 file `design/current-template.html` is a source of data wiring only (data embedding, `nextUp`, localStorage keys). None of its layout, styling or 3D code is kept.

---

## 0. Why v4 failed (the designer's own read of the screenshot)

These are the faults this spec is built to remove. Each one maps to a rule later in the document.

| # | Fault in v4 | Rule in v5 |
|---|---|---|
| 1 | The engine is a small tilted object using about a third of the pane. Two panels own the bottom 40%. | The engine is fitted to a computed "safe rectangle" on every layout and must fill at least 80% of that rectangle's limiting dimension (§2.2, §4.3). |
| 2 | Geometry is crude: blades are flat spikes that read as fur, the nacelle is a zero-thickness sheet, no hub, discs, vanes or thick casings. | Every shell is a closed solid with real wall thickness and painted cut faces. Every blade is a lofted aerofoil with twist and taper (§4.4 to §4.6). |
| 3 | Flat white plastic. No reflections, no light direction, no heat. | PBR metals, studio environment map, three-point lighting, HDR emissive hot section, bloom (§4.7 to §4.10). |
| 4 | Eight label pills float on the model and cover it. | No labels on the model. Names live on one rail under the engine. One hairline leader at a time (§4.12). |
| 5 | Three competing calls to action (Course map, Start the tour, skip to the course map), plus Play, Hide, Overview, Put it back together. | One primary button per state. Everything else is an icon or a text link (§2, §3.6). |
| 6 | Gauges show "Start the tour" as a placeholder. | No element is ever shown in a placeholder state. Readouts exist only when they have a value (§2.4). |
| 7 | Generic dark-glass dashboard: boxes with blur over a picture. | No glass panels on the stage. Text sits directly on the scene over a gradient scrim, like film captions. The only solid surface is the course sheet (§3.5). |
| 8 | "Put it back together" wraps to two lines; helper text is under 14 px. | All text 14 px or larger. No label may wrap inside a button (§3.2). |
| 9 | Tour mode and explore mode are two different things with different panels. | One model: the engine has eight stops. A stop is reached by Next, by the rail, or by tapping the part. It is the same state either way (§2.1). |
| 10 | The engineer built the 3D blind and nobody saw it before the learner did. | Geometry comes from one profile table that also draws a 2D section the engineer can see. A Canvas 2D "proof renderer" and a self-test report make the 3D checkable without WebGL (§7.3). |

---

## 1. Design concept and art direction

### 1.1 The one big idea: follow one breath of air

The whole product is one sentence: **"Every second this engine swallows a tonne of air. Follow one breath of it."**

Everything on the first screen serves that sentence. There is one object (a sectioned turbofan), one line under it (the rail, which is at once the navigation, the tour progress and a temperature and pressure chart), and one caption (the teacher talking). The learner presses one button and rides a single packet of air from the inlet lip to the exhaust, watching it get squeezed, burned and spent, with the numbers changing on the rail as it goes. The course of 171 concepts is what you open when a stop makes you ask "but why?".

### 1.2 Art direction: "the sectioned engine on a night test stand"

The reference is the sectioned display engines in aerospace museums and manufacturer lobbies: a real engine with a wedge cut out, the cut faces painted in enamel (blue where the air is cold, amber where it is compressed, red where it is hot), polished metal inside, lit like a product photograph. We place that object on a dark test-stand stage, switch it on, and let the hot section actually glow.

- **Mood:** calm, precise, a little awe. A watchmaker's bench, not a control room.
- **The stage is always night.** The 3D world uses one fixed dark palette in both system themes. Reasons: (a) heat is the story, and emissive metal and bloom only read against dark; (b) metal needs dark surroundings for reflections to have contrast; (c) one palette means one set of 3D screenshots to get right. This is the same choice cinema and Apple's pro hardware pages make.
- **The course follows the system theme.** The course sheet (the only solid surface) is warm paper in light theme and graphite in dark theme. Reading happens there, so the reader's preference wins there.
- **What makes it feel world-class:** a crafted hero object you want to touch (Apple product pages); camera moves that carry meaning, because each one follows the air to its next station (Lusion, Bruno Simon); one idea per screen with an obvious next step (Duolingo); and "do something, see the physics respond" at every stop (Brilliant). The bar is those products. Nothing is copied from them.

### 1.3 Design principles (use these to settle anything the spec does not cover)

1. **The engine is the hero.** Chrome never covers the focused part. If chrome and engine compete, chrome shrinks.
2. **One primary action per state.** It is the only filled orange element on screen.
3. **Nothing is shown empty.** No placeholders, no disabled gauges, no "start the tour" text inside a meter.
4. **Annotate off the object.** Names live on the rail. The model carries at most one leader line.
5. **Everyday first.** The analogy is set in its own typeface and appears before any jargon.
6. **Same teacher everywhere.** Stage captions, course cards and empty states share one voice (README §1).

---

## 2. Information architecture, screens and states

### 2.1 State model

There are two layers. The **Stage** (the 3D engine and its thin chrome) is always present. The **Course** is a sheet that slides over it.

```
Stage
  intro                first visit only, about 5 s, skippable
  overview             stop = null, free orbit, home card
  stop(i), i = 0..7    camera on a part, caption for that part
  finish               after stop 7 Next, summary card
  modifiers (orthogonal): exploded on/off, heat view on/off, throttle 0..1
Course sheet (over the stage)
  course home          next up, six legs, 13 modules
  module(k)            concepts by level
  concept(id)          the concept card
Search overlay         over either layer
Fallback               same states, 2D section instead of WebGL
```

"Tour", "free explore" and "part selected" are not separate modes. Free explore is `overview`. Following the tour is pressing Next through `stop(0)` to `stop(7)`. Tapping a part or a rail node goes to the same `stop(i)`. This is the single biggest UX simplification over v4.

App state object (single source of truth, also exposed for testing, §7.3):

```
{ layer: 'stage' | 'course',
  stage: 'intro' | 'overview' | 'stop' | 'finish',
  stop: null | 0..7,
  exploded: bool, heat: bool, throttle: 0..1,
  course: null | {view:'home'} | {view:'module', k} | {view:'concept', id},
  search: bool, profile: 'new' | 'student' | 'research',
  webgl: bool, tier: 'high' | 'medium' | 'low', reducedMotion: bool }
```

localStorage keys (keep the first two so existing progress survives):

| Key | Value |
|---|---|
| `jet-tree-learned` | JSON array of concept ids |
| `jet-tree-prof` | `new` / `student` / `research` |
| `jet-tree-tour` | highest stop index reached (0..7), or `done` |
| `jet-tree-intro` | `1` once the intro has been seen |
| `jet-tree-tier` | last quality tier that held frame rate |

All access wrapped in try/catch. If storage is unavailable the app works and shows one line in the course home: "Progress can't be saved in this browser, so it will reset when you close the page."

### 2.2 Layout classes and the safe rectangle

Layout is chosen from the iframe viewport width `W` (and height `H`), not the device.

| Class | Condition | Primary case |
|---|---|---|
| `phone` | W < 600 | 390 x 760 |
| `pane` | 600 <= W < 1100 | 820 x 900 (the claude.ai artifact pane; the primary design target) |
| `wide` | W >= 1100 | 1280 x 800 |

The page never scrolls on the stage layer: `html, body { height:100%; overflow:hidden }`. Only the course sheet and the phone caption sheet scroll internally. Use `100dvh` with a `100vh` fallback.

**Safe rectangle.** For every state the layout code computes `safe = {x, y, w, h}` in CSS pixels: the part of the viewport not covered by chrome. The camera is fitted to it (§4.3). Definition:

| Class | safe.x | safe.y | safe right edge | safe bottom edge |
|---|---|---|---|---|
| `wide`, course closed | 24 + 400 + 24 = 448 (right of the caption column); 24 if the caption is hidden | 56 | W - 88 | H - 116 |
| `wide`, course open | 24 | 56 | W - sheetWidth - 24 | H - 116 |
| `pane` | 24 | 56 | W - 84 | top of the caption band - 16 |
| `phone` | 8 | 52 | W - 8 | top of the caption sheet - 8 |

Recompute on resize, on caption height change (ResizeObserver) and on sheet open or close, and re-fit the camera with a 400 ms ease.

### 2.3 Stage chrome (present in overview, stop and finish)

Five pieces, no more.

**A. Top bar.** Transparent, over a top scrim (`linear-gradient(#0c0f14cc, #0c0f1400)`, 96 px tall). Height 56 (phone 52). Padding 0 24 (phone 0 12).
- Left: wordmark. A 20 px inline SVG mark (a circle with six curved fan-blade strokes) and the text "Jet engine knowledge tree", 15 px / 600, colour `--ink`. On `phone` the text is "Jet engine".
- Right, 8 px gap: Search icon button (44 x 44), then the **Course button**: pill, height 44, padding 0 16 0 10, containing a 24 px progress ring (2.5 px stroke, track `--line`, value `--accent`), the word "Course", and the count "0/171" in mono 14 px `--ink-2`. On `phone` the count is hidden. The Course button is an outlined pill, never filled orange. It is the always-available route for students and researchers.

**B. The rail.** Bottom of the stage. The navigation, the tour progress and the chart in one element. See §2.5.

**C. The caption.** The teacher's voice for the current state. See §2.4.

**D. Instrument column.** Right edge (`pane`, `wide`): a vertical stack, right 20, vertically centred in the safe rectangle, 48 px wide, 12 px gaps:
1. **Thrust lever**: a vertical slider, track 6 x 168 px, thumb 28 x 44 px rounded 8 with three grip lines, three detent ticks. Above it the live detent name in 14 px / 600 `--ink` ("Take-off", "Climb", "Cruise", "Idle"); the name is written horizontally and right-aligned to the column. Below it nothing.
2. Explode icon button (44 x 44).
3. Heat view icon button (44 x 44).
4. Reset view icon button (44 x 44), only visible when the camera is not at the state's home pose.

Each icon button has a tooltip on hover or focus (14 px, appears to the left after 400 ms) and an `aria-label`. Pressed toggles show `--accent` icon colour and a 2 px `--accent` ring.
On `phone`: the column collapses to a single "Controls" icon button (44 x 44) at the right edge of the stage, 12 px above the caption sheet. It opens a popover (width W - 24, anchored bottom-right, radius 16, background `--stage-raise`) holding a horizontal thrust slider (full width, 44 px tall hit area) and two labelled toggle rows ("Explode", "Heat view") plus "Reset view".

**E. Leader line.** At most one 1 px hairline from the active rail node (or hovered rail node) up to the part's anchor point on the model, ending in a 6 px ring. See §4.12.

Nothing else is ever placed over the stage: no legends, no help boxes, no floating labels, no drag hints after the first interaction.

### 2.4 The caption, per state

Typography and colours in §3. The caption is text on a scrim, not a box.

**Placement**
- `wide`: a column at left 24, width 400, bottom-aligned to 24 px above the rail. Behind it a left-edge scrim: `linear-gradient(90deg, #0c0f14e6 0, #0c0f14b3 55%, #0c0f1400 100%)`, 560 px wide, full height.
- `pane`, W >= 760: a band above the rail, left 24, right 84, two columns with a 32 px gap. Left column 300 px: eyebrow, title, numbers, navigation. Right column (fills, max 460 px): body, analogy, try it, learn link. Behind it a bottom scrim: `linear-gradient(0deg, #0c0f14f2 0, #0c0f14cc 60%, #0c0f1400 100%)` covering from the bottom of the viewport to 64 px above the caption.
- `pane`, W < 760: the same band in one column, max-height 44% of H, internal scroll with a 24 px fade mask at the bottom edge.
- `phone`: a bottom sheet, full width, radius 20 20 0 0, background `--stage-raise` (solid; the only solid caption surface, because text over a 390 px model is not legible). Default height `min(46% of H, 372px)`. A 36 x 4 px grabber at the top. Drag up to expand to 78% of H, drag down to collapse to a 132 px peek (eyebrow, title, numbers, navigation). Content scrolls inside. The rail is drawn as the top section of this sheet (§2.5).

**Overview (home card).** First-time visitor (`jet-tree-tour` unset):

```
[eyebrow]   TURBOFAN, CUT OPEN
[title]     Follow one breath of air
[body]      Drag to look around. Tap any part. Or let me take you through, front to back, in about two minutes.
[primary]   Start the journey  ->
```

Returning visitor with the tour unfinished (`jet-tree-tour` = n < 7): title "Welcome back", body "You got as far as the {stop n name}. Shall we carry on?", primary "Carry on  ->" (goes to stop n), text link "Start again".

Returning visitor with the tour done: eyebrow "NEXT UP FOR YOU", title = the next-up concept name, body = its analogy (serif italic), primary "Open it  ->" (opens the concept), text link "Take the journey again". If every concept is learned: title "You've learned all 171", body "There's nothing left on my list. Time to write your own research paper.", primary "Browse the course".

**Stop.** Order of elements, top to bottom:

| Element | Content | Style |
|---|---|---|
| Eyebrow | "3 OF 8 · COMPRESSOR" | caps eyebrow |
| Title | the stop title | H1 stage |
| Numbers row | two readouts side by side, 24 px gap: value in display numerals with unit, label under it | see §3.2 "readout" |
| Body | 2 to 3 sentences | body |
| Analogy | small label "Think of it like" then the analogy | label + serif italic |
| Try it | one line starting with a 16 px hand-pointer icon and "Try it:" | body-small, `--ink-2`, the words "Try it:" in `--ink` 600 |
| Learn link | "Go deeper: {module tagline}  ->" (one or two links, §2.9) | text link, `--accent-text` |
| Navigation | Previous (icon button 44 x 44, hidden at stop 0) and the primary button "Next: {next stop name}  ->" | primary |

Readouts for air stops (0 to 5): "Air temperature" and "Pressure". For stop 6 (shafts): "Fan shaft" and "Core shaft" in rpm. For stop 7 (control): "Checks per second" and "Sensors watched". Values in §6.3. Readouts animate numerically (count from old to new over 600 ms, ease-out) when the stop or the throttle changes. They are never empty.

At stop 7 the primary button reads "Finish  ->".

**Finish.** Camera returns to overview, the full curve on the rail is lit, the home-card position shows:

```
[eyebrow]   THAT'S A JET ENGINE
[title]     Suck, squeeze, burn, blow
[body]      You just followed one breath of air from 15 °C to 1,600 °C and out the back. In the real engine that takes less than a tenth of a second. Now let's find out why each part works.
[primary]   Start the course  ->        (opens the first next-up concept)
[link]      Keep exploring the engine
```

### 2.5 The rail

One horizontal element along the bottom. Left 24, right 24, bottom 16 (`pane`, `wide`).

```
 1,600 °C                                   <- direct label at the temperature peak
      ____
     /    \__            ......40x.....     <- temperature = filled gradient area; pressure = thin dashed line
 ___/        \____   ..''              ''.
o-----o-----o-----o-----o-----o        o-----o     <- nodes on a 1 px line
Inlet  Fan  Compressor Combustor Turbine Nozzle    Shafts Control
|------------ the air's path ------------|        |- what runs it -|
```

- Total height 92: chart 44, node line 16, labels 32.
- Two segments. The air segment takes the left 74% and holds nodes 0 to 5, evenly spaced, with the first node 28 px in from the left end and the last 28 px from the segment's right end. A 5% gap. The systems segment takes the right 21% with nodes 6 and 7.
- **Chart (air segment only).** A monotone cubic curve through the temperature at each air stop (values at the current throttle). Area under it filled with a horizontal gradient sampled from the temperature ramp (§3.1) at 28% opacity; the curve itself 2 px, same gradient at 100%. Pressure is a 1.5 px dashed line (`4 4`), colour `--ink-2`, scaled independently so that 40x reaches 80% of chart height. Two direct labels, 14 px mono: the temperature peak value above the combustor node and the pressure peak value above the compressor node, e.g. "1,600 °C" and "40x". No axes, no legend. The curve responds live to the throttle.
- **Nodes.** 10 px circles, 1.5 px stroke `--ink-2`, no fill. Visited nodes (index <= `jet-tree-tour`) filled `--ink-2`. The active node is 14 px, filled `--accent`, with a 4 px `--accent` 30% halo. Hit area per node 44 px tall by the full slot width.
- **Labels.** 14 px / 500, `--ink-2`; active `--ink` 600. Names exactly: Inlet, Fan, Compressor, Combustor, Turbine, Nozzle, Shafts, Control. Segment captions "The air's path" and "What runs it" in 14 px `--ink-3`, shown only on `wide`.
- **Playhead.** In a stop, a 1 px vertical line `--ink` 60% rises from the active node through the chart, with a 6 px dot where it meets the temperature curve.
- **Progress.** The node line is `--line`; the portion from node 0 to the active node is `--ink-2`.
- **Behaviour.** Click or tap a node: go to that stop. Hover a node (pointer devices): the model part highlights and the leader line shows (§4.12). The rail is a `<nav aria-label="Engine stops">` containing an ordered list of buttons. Left and right arrow keys move between nodes when the rail has focus.
- **Narrow rail** (`pane` with W < 760, and `phone`): labels are replaced by the digits 1 to 8 in 14 px mono under each node; the chart keeps the temperature curve and its peak label only. On `phone` the rail is 64 px tall (chart 28, nodes 36) and is the top section of the caption sheet, with 12 px side padding.
- **Exploded state.** The chart fades to 25% opacity (the engine is not running when it is in pieces). Nodes still work.

### 2.6 First load and the intro

**Loading (0 to about 400 ms, while fonts load and geometry builds).** Stage background only, with the 2D section of the engine (the fallback drawing, §4.15) rendered as 1 px `--ink` lines at 22% opacity, centred in the safe rectangle. No spinner, no text. This is the "blueprint". When the WebGL scene is ready the canvas cross-fades in over it (400 ms) and the blueprint fades out. If WebGL is unavailable the blueprint instead fills in and becomes the fallback (§2.12). Build geometry in chunks across frames (one part group per `requestAnimationFrame`) so the main thread never blocks for more than 50 ms.

**Intro (first visit, about 5.2 s).** No chrome is visible. Any pointer, key or touch input skips to the end state with a 300 ms fade.

| Time (s) | Camera | Scene | Caption line (centred, bottom 22% of the viewport, H1 stage style, max-width 640) |
|---|---|---|---|
| 0.0 to 0.6 | Front pose: az 80, el 4, target (-4.2, 0, 0), fit box 5.4 x 5.4 | Canvas fades in. Fan spins up from rest to idle. Throttle value 0.15. | |
| 0.4 to 2.4 | holds, drifting az 80 to 74 | | "Every second, this engine swallows over a tonne of air." |
| 1.6 to 4.4 | arcs to the overview pose (§4.3), ease in-out cubic | at 3.4: air ribbons reveal front to back over 1.2 s. at 3.8: combustor lights (emissive 0 to full over 0.8 s), throttle eases 0.15 to 1.0 | 2.6 to 4.6: "Let's follow one breath of it, all the way through." |
| 4.4 to 5.2 | at overview | | Chrome enters: top bar fades down 12 px, rail draws its curve left to right (600 ms), home card fades up 16 px, instrument column fades in. Caption line fades out. |

End state: `overview` with the home card. Focus moves to the primary button. Set `jet-tree-intro`.

**Repeat visits.** No caption lines. 0.8 s: canvas fades in already at the overview pose, engine running, chrome fades in. The home card shows the returning-visitor content.

**Reduced motion.** No camera move and no caption sequence. Fade straight to the end state in 300 ms.

### 2.7 Overview (free explore)

- Camera at the overview pose, orbit enabled (§5.1). After 6 s without input the camera drifts in azimuth by ±4° on a 24 s sine; any input stops the drift.
- Hover a part (pointer): the part lifts in brightness, the matching rail node highlights, the leader line connects them, cursor becomes a pointer. Click: go to that stop.
- Touch: tap a part goes to that stop directly.
- The home card is the only caption. Explore, heat and throttle all work here.
- First-visit hint: none on screen beyond the home card body. Do not add a "drag to rotate" overlay.

### 2.8 Stop

- The camera flies to the stop pose (§4.3) in 1.1 s. During the flight the "breath" (§4.11) travels along the gas path from the previous stop's station to the new one in the same 1.1 s, so the camera visibly follows the air. Going backwards plays the same in reverse.
- The focused part is at full brightness; every other part is dimmed to 55% (§4.13). On stop 6 and 7 special visibility rules apply (§4.3 table).
- The caption cross-fades (old out 150 ms, new in 250 ms, 8 px rise). Its container is `aria-live="polite"`.
- Orbit is allowed around the stop target. If the camera has moved more than 5° or 10% in distance from the stop pose, the Reset view button appears.
- Leaving: Esc, the wordmark, or the Reset view button pressed twice return to overview. Tapping empty space does nothing (accidental exits were a v4 annoyance).
- `jet-tree-tour` is updated to the highest stop reached.

### 2.9 Engine to course, course to engine

**Engine to course.** Every stop caption ends with one or two "Go deeper" links that open the matching module in the course sheet:

| Stop | Go deeper links (module key) |
|---|---|
| 0 Inlet | "Doorways, exhaust and noise" (I) |
| 1 Fan | "Spinning blades" (M); "Meet the engine" (A) |
| 2 Compressor | "Spinning blades" (M); "How air and heat behave" (T) |
| 3 Combustor | "Fire in a hurricane" (B) |
| 4 Turbine | "Staying cool" (H); "What it's made of" (X) |
| 5 Nozzle | "Doorways, exhaust and noise" (I); "The engine as one system" (C) |
| 6 Shafts | "Holding it together" (S) |
| 7 Control | "The brain and nerves" (K) |

**Course to engine.** Every module has a "home" on the engine. The module header and every concept card carry a "See it in the engine" button. Pressing it closes the sheet (on `wide` the sheet stays docked) and goes to the listed state with the part lit.

| Module | Engine state | 2D silhouette highlight (x range) |
|---|---|---|
| F Foundations | overview | whole engine, outline only |
| A Architectures & history | overview | whole engine |
| T Thermofluids | stop 2 | -2.98 to -0.15 |
| C Cycle & performance | overview with heat view on | whole engine, gradient fill |
| I Inlets, nozzles & acoustics | stop 0 | -5.0 to -3.9 and 2.7 to 4.5 |
| M Turbomachinery | stop 2 | -3.8 to -0.15 |
| B Combustion | stop 3 | -0.15 to 1.0 |
| H Heat transfer & cooling | stop 4 | 1.0 to 2.7 |
| X Materials | stop 4 | 1.0 to 2.7 |
| S Structures & rotordynamics | stop 6 | shafts and discs |
| K Controls & sensors | stop 7 | FADEC box |
| O Testing, certification & MRO | overview with exploded on | whole engine, drawn exploded |
| N Future propulsion | stop 1 | -3.8 to -2.2 |

The "2D silhouette" is the mini section drawing in the module header (§2.10), generated from the same profile table as the 3D model, 100% visible to the engineer without WebGL.

### 2.10 The course sheet

**Container**
- `phone`, `pane`: full-viewport sheet. Slides up from the bottom (420 ms, `--ease-out`). Rendering of the 3D scene pauses while it is fully open. Top-left: a back control. Top-right: a round "engine" button (44 x 44, the wordmark mark, tooltip "Back to the engine") that closes the sheet. Esc closes one level.
- `wide`: docked right, width `min(600px, 46vw)`, full height, radius 20 0 0 20, shadow `--shadow-sheet`. Slides in from the right. The engine stays live on the left: the caption column fades out, the safe rectangle shrinks (§2.2), and the camera re-fits. Opening a module on `wide` automatically puts the engine in that module's engine state (§2.9 table) so the part glows while you read. This is the "lessons floating over a living engine" requirement of the quality gate.
- The sheet is `role="dialog" aria-modal="true"` on `phone` and `pane` (focus trapped); on `wide` it is a non-modal `complementary` region.
- Content column: max-width 680, centred, padding 24 (phone 16). The sheet has a sticky header 56 px: back arrow + breadcrumb ("Course", "Course / Spinning blades", then the concept name truncated), right side: search icon, engine button (`phone`, `pane`) or close "x" (`wide`).

**Course home.** Top to bottom:

1. Title "The course" (H1 sheet) and a line: "171 ideas, from a balloon to a PhD. You've learned {n}." With n = 0: "171 ideas, from a balloon to a PhD. Start anywhere, or let me suggest."
2. **Profile switch**: a three-segment control, full width up to 420 px, 44 px tall: "New to this", "Student", "Researcher". Caption under it, 14 px `--ink-2`, changes with the choice: "I'll assume nothing and keep to the essentials." / "I'll assume school physics and take you to MSc level." / "I'll assume a degree and show everything, including open research questions."
3. **Next up for you**: section label, then one large card and up to two compact rows.
   - Large card (radius 16, padding 20, background `--surface`, 1 px `--line`): level pill, concept name (H2), the analogy (serif italic, 18 px), module tagline in `--ink-2`, primary button "Start here  ->".
   - Compact rows (72 px): "Or try" in `--ink-3`, concept name, module tagline, chevron.
   - Empty (all learned): "You've ticked off everything. Time to write your own research paper."
4. **The route**: section label "The route, in six legs". A vertical line (2 px, `--line`) runs down the left at x = 15 with a 12 px numbered dot per leg. Each leg: a heading row ("1 · Start here") with a one-line purpose in `--ink-2`, then its module rows. A leg whose modules are all complete shows a tick in its dot and the line above it turns `--accent`.
   - **Module row** (min-height 76, radius 14, padding 14 16, background `--surface`, 1 px `--line`, 8 px gap between rows): 40 px glyph tile (radius 10, background `--tile`, 24 px icon, §3.4), then the tagline in 17 px / 600 ("Meet the engine"), the formal name in 14 px `--ink-2` ("How jet engines work: architectures & history"), right side a 28 px progress ring with "3/13" in mono 14 px, chevron. Whole row is one button. Completed module: ring replaced by a tick in `--accent`.
   - Module rows are one column at every width. One layout to get right.

Leg purposes (copy in §6.5).

**Module view.** Top to bottom:

1. Header block: glyph tile 48, tagline as H1 sheet ("Spinning blades"), formal name in `--ink-2`, the hook line in serif italic 18 px ("Hundreds of tiny wings working together in a relay.").
2. **Engine strip**: the 2D silhouette, full column width, height 120 (phone 96), background `--stage` (always dark, radius 14), the module's region filled with the temperature colour of that region at 85% and a soft outer glow, the rest drawn in `--ink` at 30%. Bottom-right inside the strip: button "See it in the engine" (outlined pill on dark, 40 px tall). On `wide` the label is "Show it again" after the first automatic focus.
3. Progress line: "{done} of {total} learned" with a 4 px bar.
4. **Concept trail**: concepts grouped by level, in level order then file order. Each group has a label row: the level name and a five-dot depth meter (§3.4). Groups above the profile's ceiling (new: levels 3 to 5; student: level 5; researcher: none) are collapsed into one disclosure row: "Show Advanced, Graduate and PhD ({n} more)" (names of the hidden levels, joined). Never more than 15 concept rows are visible without the learner asking.
   - **Concept row** (min-height 72): a 28 px status circle on a vertical trail line (empty ring = not learned; filled `--accent` with tick = learned; ring with a small lock-open dot = a prerequisite is missing, tooltip "Builds on: {names}"), then concept name 16 px / 600, then the analogy in 15 px serif italic `--ink-2`, clamped to two lines. Chevron. Whole row is a button. The status circle is a separate 44 px button that toggles learned without opening the card.
5. Footer: "Previous module" and "Next module" in route order, as two text buttons.

Empty and edge states: a module can never be empty (data guarantees 12 to 14 concepts). If the profile hides every unlearned concept, the disclosure row is shown expanded by default.

**Concept card.** Top to bottom, one idea per block, 24 px between blocks:

1. Meta row: level pill, module tagline (link back to the module), position "4 of 13".
2. Name (H1 sheet).
3. **Think of it like** block: the analogy, 22 px serif italic, on a `--tile` panel, radius 16, padding 20, with a 20 px lightbulb icon. This is first and biggest: the everyday hook comes before the definition.
4. **What it means**: the summary, 17 px body.
5. **Try it yourself** (only if `handsOn` is not null): the exercise text with a 20 px hand icon; panel with 1 px dashed `--line` border, radius 16, padding 20. If the text mentions heat, pressure, fuel or spinning parts, the engineer adds nothing; safety wording is already in the content where needed.
6. **Builds on**: prerequisite chips (name; tick if learned; tap opens that concept). If none: "Nothing. You can start right here."
7. **Unlocks**: chips for concepts that list this one as a prerequisite (max 6, then "+{n} more" expands). If none: "This is a summit: nothing further builds on it yet."
8. "See it in the engine" (outlined button) when the module's engine state is not plain overview.
9. Sticky footer bar (72 px, background `--sheet` with top hairline): Previous (icon button), **Mark as learned** (primary, fills the middle), Next (icon button). When learned the primary becomes an outlined button reading "Learned" with an SVG tick before it and "Undo" as a text link after it. Previous and Next move through the module in trail order and are disabled at the ends with `aria-disabled`.

**After marking as learned**: the status animates (tick draws in 300 ms), the Course ring in the top bar advances, and a nudge slides up above the footer for 6 s: "Nice. Next up: {name}" with a button "Go  ->". The next item is the next unlearned concept in the same module at the same or higher level, otherwise the first next-up item. If the module is now complete: "Module complete: {tagline}. Next leg: {module tagline}" with "Go  ->".

### 2.11 Search

- Opened by the search icon or the `/` key. An overlay over whatever is showing: a dim (`#0c0f14` at 60%) and a panel at top centre, width `min(640px, W - 24)`, top 12, radius 16, background `--sheet`, shadow `--shadow-pop`.
- Input 56 px tall, 18 px text, placeholder "Search parts, ideas, everyday things…", search icon left, "Esc" hint right (`pane`, `wide`).
- Before typing: a "Try" row of chips: "bicycle pump", "surge", "film cooling", "why two shafts?", "balloon".
- Results as you type (debounce 80 ms), grouped with small labels, max 8 rows total, each 60 px: **Engine parts** (the eight stops; row = name + one-line title), **Modules** (tagline + formal name), **Ideas** (concept name + analogy, level pill right). Arrow keys move, Enter opens, Esc closes. Opening a part goes to that stop; a module or idea opens the course sheet at that view.
- Matching: lowercase, strip diacritics and punctuation; every query token must match as a prefix of some word in name, summary, analogy, module name or tagline; tokens of five or more letters also match at edit distance 1. Rank: name match, then analogy, then summary; lower level first.
- No results: "Nothing matches "{query}". Try a part (fan, turbine), an everyday thing (balloon, oven glove) or a topic (surge, creep)." The three bracketed examples are tappable.
- `role="dialog"`, input is a combobox with `aria-controls` on the list, results `role="option"`.

### 2.12 Fallback (no WebGL)

Trigger: WebGL context creation fails, the context is lost and cannot be restored, the three.js script fails to load within 6 s, or `?nogl=1`.

The fallback is the same product in 2D, not a different page: same top bar, rail, caption, instrument column, course sheet and search. The stage shows the **2D section** (§4.15) instead of the canvas. Stops zoom the SVG `viewBox` to the stop's 2D box. Throttle, heat view and explode all work on the drawing. One discreet line appears once, under the home card body, 14 px `--ink-3`: "You're seeing the 2D section because this device can't run the 3D engine." No error styling.

### 2.13 Edge states

| Situation | Behaviour |
|---|---|
| Very short viewport (H < 520) | Caption shows eyebrow, title, numbers and navigation only; a "More" text button expands it over the stage. Instrument column hides the lever label. |
| Very narrow (W < 340) | Same as phone; wordmark text hidden. |
| Landscape phone (W >= 600, H < 420) | `pane` layout with the short-viewport rule. |
| Fonts fail | System stack fallback (§3.2); layout must not break (no fixed-width text containers). |
| Frame rate collapse | Tier steps down (§4.14); if the lowest tier still fails, pause spin and ribbons and keep a static lit frame. Never switch to the 2D fallback for performance alone. |
| WebGL context lost mid-session | Show the 2D section immediately, try `restoreContext` once, cross-fade back if it works. |
| Tab hidden / sheet covering stage | Stop the render loop. |
| Unknown concept id in storage | Ignore silently. |


---

## 3. Visual system

### 3.1 Colour

CSS custom properties. Stage tokens are fixed. Sheet tokens switch with `prefers-color-scheme` (and with `?theme=light|dark` for screenshots).

**Stage (always night)**

| Token | Hex | Use |
|---|---|---|
| `--stage` | `#0c0f14` | page and canvas clear colour |
| `--stage-glow` | `#262d38` | centre of the backdrop gradient |
| `--stage-raise` | `#171b22` | phone caption sheet, popovers, tooltips |
| `--ink` | `#f4f1ea` | primary text on stage (warm white) |
| `--ink-2` | `#f4f1eab8` (72%) | secondary text |
| `--ink-3` | `#f4f1ea80` (50%) | tertiary text, min 14 px, never for essential information |
| `--line` | `#f4f1ea29` (16%) | hairlines, outlines |
| `--accent` | `#ff4f00` | the one primary action, the active node, selection |
| `--accent-text` | `#ff7a3d` | orange text links on stage (contrast 7:1 on `--stage`) |
| `--on-accent` | `#1a0b03` | text on an orange button (contrast 6.6:1; white on `#ff4f00` fails AA and is not allowed) |

**Sheet**

| Token | Light | Dark |
|---|---|---|
| `--sheet` | `#f7f5f0` | `#14171c` |
| `--surface` | `#ffffff` | `#1c2027` |
| `--tile` | `#efebe3` | `#242932` |
| `--s-ink` | `#16181d` | `#f4f1ea` |
| `--s-ink-2` | `#555b66` | `#a9aeb8` |
| `--s-ink-3` | `#7a808b` | `#7f8692` |
| `--s-line` | `#e4e0d8` | `#2b3038` |
| `--s-accent-text` | `#b93a00` | `#ff7a3d` |

`--accent` and `--on-accent` are the same in both themes.

**Temperature ramp** (one language for the rail, the air ribbons, the breath, heat view, cut-face paint and the 2D section). `t = clamp((T°C - 15) / 1585, 0, 1)`:

| t | T (°C) | Hex | Name |
|---|---|---|---|
| 0.00 | 15 | `#3f9cff` | cold air blue |
| 0.15 | 250 | `#8fd0ff` | warming |
| 0.37 | 600 | `#ffd9a0` | compressed, hot to touch |
| 0.60 | 970 | `#ff9a3c` | orange |
| 0.82 | 1,300 | `#ff4f00` | red-orange (the course's signature orange) |
| 1.00 | 1,600 | `#fff1d6` | white-hot |

Interpolate linearly in sRGB between rows. Build one 256 x 1 `DataTexture` from it for shaders and one CSS `linear-gradient` for the rail.

There are no per-module colours. Modules are told apart by glyph and name. The only hues in the product are the accent and the temperature ramp, so colour always means either "act here" or "this hot".

### 3.2 Type

Google Fonts, one request, `display=swap`:
`https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap`

| Role | Family | Fallback stack |
|---|---|---|
| UI and body | Inter Tight | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| The teacher's analogies, hooks | Instrument Serif italic | `Georgia, "Times New Roman", serif` |
| Numerals, readouts, counts | JetBrains Mono 500, `font-variant-numeric: tabular-nums` | `ui-monospace, Menlo, Consolas, monospace` |

The serif italic is reserved for analogy and hook text. When the learner sees that typeface, the teacher is saying "think of it like…". Use it nowhere else.

| Style | Size / line-height (px) | Weight | Notes |
|---|---|---|---|
| H1 stage | 30/34 (`phone` 24/28) | 600 | letter-spacing -0.01em |
| H1 sheet | 28/32 (`phone` 24/28) | 600 | |
| H2 | 20/26 | 600 | |
| Body | 16/24 (`phone` 16/23) | 400 | max line length 62 characters |
| Body sheet (summary) | 17/26 | 400 | |
| Body small | 14/20 | 400 or 500 | the minimum size anywhere |
| Eyebrow | 14/16 | 600 | uppercase, letter-spacing 0.08em, `--ink-2` |
| Analogy (stage) | 19/26 | Instrument Serif italic | `--ink` |
| Analogy (concept card) | 22/30 | Instrument Serif italic | |
| Label ("Think of it like") | 14/16 | 600 | `--ink-3` |
| Readout value | 34/36 (`phone` 26/28) | JetBrains Mono 500 | unit in 16 px Inter Tight 500, `--ink-2`, 4 px gap |
| Readout label | 14/16 | 500 | `--ink-2`, under the value |
| Button | 16/20 | 600 | never wraps (`white-space: nowrap`); if it cannot fit, shorten the label, not the font |
| Mono small | 14/16 | 500 | counts, rail digits, peak labels |

No text below 14 px anywhere, including tooltips and the debug readout.

### 3.3 Space, radius, shadow

- Spacing scale: 4, 8, 12, 16, 24, 32, 48. Stage margins 24 (`phone` 12).
- Radii: buttons and pills 999; icon buttons 12; cards and rows 14 to 16; sheets 20; tiles 10.
- Shadows (sheet only; nothing on the stage has a drop shadow):
  - `--shadow-sheet`: `0 0 0 1px rgba(0,0,0,.06), -24px 0 64px rgba(0,0,0,.35)` (wide dock) or `0 -24px 64px rgba(0,0,0,.35)` (bottom sheet).
  - `--shadow-pop`: `0 0 0 1px rgba(0,0,0,.08), 0 16px 48px rgba(0,0,0,.4)`.
- Stage controls (icon buttons, outlined pills, lever track): background `#171b2299`, 1 px `--line` border, `backdrop-filter: blur(10px)`. Blur is allowed only on these small controls, never on a panel.

### 3.4 Iconography

Inline SVG only. No emoji, no icon font, no text glyphs used as icons (arrows in button labels are SVG chevrons placed after the text; the "->" in this spec means that chevron). 24 x 24 grid, 1.75 px stroke, round caps and joins, `currentColor`, no fills except the learned tick disc.

UI icons to draw: search, chevron-right, chevron-left, arrow-left (back), close, explode (three offset rings), heat (thermometer), reset view (target with a dot), controls (two sliders), lightbulb, hand-pointer, tick, lock-open dot, engine mark (circle with six swept blade strokes).

Module glyphs (same grid and stroke), one per module:

| Key | Glyph |
|---|---|
| F | set square and ruler |
| A | engine side silhouette (nacelle outline with a fan line) |
| T | thermometer with a wave |
| C | closed loop with an arrow (the cycle) |
| I | bell-mouth duct in section |
| M | single twisted blade |
| B | flame |
| H | blade outline with three small cooling arrows |
| X | hexagonal crystal lattice |
| S | shaft through a bearing ring |
| K | chip with pins |
| O | clipboard with a tick |
| N | leaf and lightning bolt |

Level depth meter: five 6 px dots in a row, 4 px gap; the first L are `--s-ink`, the rest `--s-line`. Always paired with the level name in text ("Advanced"), never the dots alone.
Level pill: 26 px tall, radius 999, 1 px `--s-line`, 14 px / 500, depth meter + name.

### 3.5 Chrome rules (how the engine stays the hero)

1. No panel, card or glass box on the stage layer at `pane` and `wide`. Captions are text over a gradient scrim.
2. The only filled-colour element on the stage is the one primary button.
3. Stage chrome may cover at most 42% of the viewport area in a stop state at `pane` and at most 56% at `phone` (measure the bounding boxes of top bar, caption, rail and instrument column).
4. The focused part's projected bounding box must lie fully inside the safe rectangle (checked by the self-test, §7.3).
5. (Priority P2.) On `pane` and `wide`, while the user has been dragging the model for more than 600 ms the caption and instrument column fade to 0 opacity and the rail to 40%, returning 300 ms after release. When you grab the engine, it is all you see.

### 3.6 Buttons

| Kind | Look | Use |
|---|---|---|
| Primary | height 48, padding 0 22, radius 999, background `--accent`, text `--on-accent`, chevron after the label; hover: background `#ff6a26`; active: scale 0.98 | exactly one per state |
| Outlined | height 44, 1 px `--line` (or `--s-line`), transparent, text `--ink` | Course button, "See it in the engine", learned state |
| Text link | no box, `--accent-text`, underline on hover and focus, 44 px tall hit area | "Go deeper", "Start again", "Keep exploring the engine" |
| Icon | 44 x 44, radius 12, stage-control background | search, explode, heat, reset, previous |

Focus: `outline: 2px solid #ffffff; outline-offset: 2px` on the stage; `outline: 2px solid var(--accent)` on the sheet (use `#16181d` on the primary button in light theme). Always visible for keyboard focus (`:focus-visible`).

### 3.7 Motion

| Token | Value |
|---|---|
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` |
| `--t-fast` | 150 ms (hover, press, fades out) |
| `--t-med` | 250 ms (fades in, caption swap) |
| `--t-sheet` | 420 ms (sheet, search panel) |
| Camera flight | 1,100 ms between stops, 1,400 ms to or from overview or exploded, ease in-out cubic on a 0..1 parameter |
| Explode | 1,200 ms, per-group stagger 60 ms front to back, `--ease-in-out` |
| Throttle response | spin, glow and ribbon speed follow the lever through a critically damped spring, time constant 0.5 s (engines spool up; they do not snap) |
| Readout count | 600 ms ease-out |

Motion carries meaning: the camera only ever moves along the air's path or back to the whole engine. No decorative parallax, no bouncing, no looping UI animation. Under `prefers-reduced-motion: reduce` see §5.5.

---

## 4. 3D art direction and construction guide

### 4.1 Libraries

Load in this order, all from `https://cdn.jsdelivr.net/npm/three@0.147.0/`:

```
build/three.min.js
examples/js/controls/OrbitControls.js
examples/js/environments/RoomEnvironment.js
examples/js/shaders/CopyShader.js
examples/js/shaders/LuminosityHighPassShader.js
examples/js/postprocessing/EffectComposer.js
examples/js/postprocessing/RenderPass.js
examples/js/postprocessing/ShaderPass.js
examples/js/postprocessing/UnrealBloomPass.js
```

Before building, fetch each URL once and confirm it returns 200. Scripts are `defer`red; the app starts on `DOMContentLoaded` and runs the fallback if `window.THREE` is missing after 6 s. No other libraries. Tweens, springs, search and routing are hand-written (each is under 40 lines).

Architecture rule that makes blind testing possible: **all geometry, scene-graph, camera, layout and picking code must run without a `WebGLRenderer`.** Only `renderer`, PMREM, composer and shader compilation are behind the WebGL check. three.js maths, `BufferGeometry`, `Object3D`, `PerspectiveCamera` and `Raycaster` all work with no GL context.

### 4.2 Coordinate system and units

- Engine axis along **X**. Air flows from -X to +X. Inlet lip at x = -5.0, plug tip at x = +4.5. Y is up. The default camera sits on the **+Z** side.
- 1 unit is about 0.75 m of a large airliner engine. Fan tip radius 2.0, nacelle maximum radius 2.30.
- Angle around the axis, **phi**, is measured from +Y towards +Z: a point at radius r is `(x, r·cos(phi), r·sin(phi))`. phi = 0° is straight up; phi = 90° points at the default camera.
- The cut wedge always starts at phi = 0° (the vertical plane through the axis, upper half) so that the upper cut face is a textbook longitudinal section facing the camera.

### 4.3 Camera, framing and poses

`PerspectiveCamera`, vertical fov 30° (a long lens: product-shot perspective, little distortion), near 0.1, far 200.

A pose is `{target, az, el, fitW, fitH}`. Camera position:

```
dir = ( -sin(az)·cos(el),  sin(el),  cos(az)·cos(el) )     // az > 0 swings the camera towards the inlet
pos = target + dist · dir
dist = max( fitH · H / (2 · safe.h · tan(15°)),
            fitW · H / (2 · safe.w · tan(15°)) )            // H = viewport height in CSS px
```

Then shift the principal point so the target lands in the centre of the safe rectangle:

```
cx = safe.x + safe.w/2;  cy = safe.y + safe.h/2
camera.setViewOffset(W, H, W/2 - cx, H/2 - cy, W, H)
```

(`Raycaster.setFromCamera` and `Vector3.project` both honour the view offset because they use the projection matrix.) The fit box `fitW x fitH` is the world-space width and height that must be visible around the target; the formula guarantees the framed subject fills the safe rectangle's limiting dimension. This is what fixes "small engine, odd angle".

**Poses** (degrees; lengths in engine units):

| State | target (x, y, z) | az | el | fitW x fitH | Visibility rules |
|---|---|---|---|---|---|
| Overview, safe.w/safe.h >= 1.1 | (-0.25, 0, 0) | 22 | 12 | 10.4 x 5.2 | all |
| Overview, safe.w/safe.h < 1.1 (portrait) | (-0.6, 0, 0) | 64 | 9 | 7.6 x 5.2 | all |
| Intro start | (-4.2, 0, 0) | 80 | 4 | 5.4 x 5.4 | all |
| 0 Inlet | (-4.3, 0, 0) | 60 | 8 | 5.4 x 5.0 | all |
| 1 Fan | (-3.0, 0.35, 0) | 30 | 12 | 4.8 x 4.6 | all |
| 2 Compressor | (-1.45, 0.62, 0) | 8 | 15 | 3.7 x 1.7 | all |
| 3 Combustor | (0.45, 0.68, 0) | -4 | 15 | 2.3 x 1.5 | all |
| 4 Turbine | (1.85, 0.78, 0) | -12 | 14 | 3.1 x 1.9 | all |
| 5 Nozzle | (3.3, 0, 0) | -56 | 9 | 5.2 x 4.4 | all; plume at 1.5x opacity |
| 6 Shafts | (-0.5, 0, 0) | 4 | 16 | 8.2 x 3.2 | static shells, stators, liner, cowls and FADEC fade out (400 ms) and become invisible; only rotors, shafts and bearings remain. LP spool tinted `#7fb2ff`, HP spool tinted `#ffb14a` (§4.13). Ribbons hidden. |
| 7 Control | (-2.6, -1.25, 1.55) | 14 | -6 | 2.6 x 2.0 | all; FADEC status light pulses; harness tubes emissive |
| Exploded overview | (0.95, 0, 0) | 24 | 14 | 16.8 x 5.6 | exploded offsets (§4.8) |
| Exploded, portrait | (0.95, 0, 0) | 58 | 10 | 11.5 x 5.2 | |

When exploded and at a stop, the stop target is shifted by that stop's group offset.

For stops 2, 3 and 4 the target has y > 0 and z = 0: the camera looks straight at the upper half of the vertical cut plane, where the casings are sectioned and the blades are exposed. That view is the "textbook cross-section come alive" and is the money shot of the product.

Flight between poses: interpolate target linearly, interpolate az, el and log(dist) with the same eased parameter (so the camera arcs around the engine instead of cutting through it). OrbitControls is disabled during a flight and re-synced at the end (`controls.target.copy(target); controls.update()`).

### 4.4 The profile table (single source of truth)

All revolved geometry, the 2D fallback, the loading blueprint, the module silhouettes, the pick proxies and the gas-path annulus used by blades, ribbons and the breath come from this one table. Points are `(x, r)`. Do not edit these numbers; they have been drawn and checked for proportion.

```js
const PROFILE = {
  // closed loop, revolved 360°: the polished inlet lip ring
  lip: [[-5.00,1.93],[-4.96,2.01],[-4.80,2.10],[-4.55,2.17],[-4.25,2.22],
        [-4.25,1.89],[-4.50,1.84],[-4.70,1.82],[-4.90,1.85],[-4.98,1.89]],
  // inner wall of the fan case and bypass duct (outer boundary of the bypass air)
  fanCaseIn: [[-4.25,1.89],[-3.90,1.97],[-3.75,2.00],[-3.20,2.00],[-2.60,1.99],
              [-1.80,1.97],[-0.80,1.92],[0.00,1.86],[0.60,1.80]],
  // outer skin of the nacelle (fan cowl)
  cowlOut: [[-4.25,2.22],[-3.50,2.30],[-2.60,2.30],[-1.50,2.26],[-0.50,2.14],
            [0.20,1.98],[0.60,1.89]],
  spinner: [[-4.45,0.00],[-4.40,0.10],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
  fanHub:  [[-3.78,0.55],[-3.25,0.70]],
  // outer skin of the core cowl = inner boundary of the bypass air, then the afterbody
  coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.60,1.12],[-2.00,1.21],[-1.20,1.26],[0.00,1.28],
                [0.60,1.26],[1.40,1.30],[2.20,1.32],[2.70,1.27],[3.00,1.15],[3.30,1.00]],
  // outer boundary of the core gas path (inner surface of the core casings)
  coreOuter: [[-2.98,0.95],[-2.90,0.92],[-2.30,0.88],[-2.10,0.85],[-1.90,0.82],[-1.00,0.78],
              [-0.15,0.76],[0.05,0.98],[0.85,0.98],[1.00,0.88],[1.40,0.92],[1.50,0.94],
              [2.00,1.04],[2.60,1.15],[2.70,1.15],[3.00,1.06],[3.30,0.96]],
  // inner boundary of the core gas path (hub)
  coreInner: [[-3.20,0.70],[-2.90,0.70],[-2.30,0.70],[-2.10,0.62],[-1.90,0.52],[-1.40,0.58],
              [-0.80,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1.00,0.62],[1.40,0.62],
              [1.50,0.62],[2.60,0.60],[2.70,0.60]],
  plug: [[2.70,0.60],[2.95,0.60],[3.30,0.52],[3.80,0.32],[4.30,0.10],[4.50,0.00]],
  linerOuter: [[0.14,0.82],[0.22,0.90],[0.75,0.90],[0.98,0.87]],
  linerInner: [[0.14,0.62],[0.22,0.54],[0.75,0.54],[0.98,0.63]],
  linerDome:  [[0.14,0.62],[0.14,0.82]],
  lpShaft: { x0:-3.60, x1:2.62, rOut:0.11, rIn:0.07 },
  hpShaft: { x0:-1.90, x1:1.40, rOut:0.20, rIn:0.16 }
};
```

Before revolving, smooth each open line with a centripetal Catmull-Rom spline sampled at 6 points per segment, except at marked corners (the two ends of the combustor step at x = -0.15, 0.05, 0.85, 1.00 on `coreOuter` and `coreInner`, and the lip joints at x = -4.25), which stay sharp. `radiusAt(line, x)` = linear interpolation on the smoothed line; it is used everywhere a hub or tip radius is needed.

Sanity values the self-test must reproduce: bypass ratio by annulus area at the splitter `(2.00² - 0.97²) / (0.92² - 0.70²)` = 8.6; high-pressure compressor annulus area ratio inlet to exit = 3.5; bypass nozzle to fan annulus area = 0.54.

### 4.5 Shells: solid, thick, sectioned

**Builder.** `revolveSolid(loop, phi0, phi1, segs)` takes a closed loop of `(x, r)` points (counter-clockwise in the x-r plane) and returns one `BufferGeometry` with two material groups:
- Group 0, the swept surface: for each loop edge, a strip of `segs` quads from `phi0` to `phi1`. Vertex normals are averaged between neighbouring edges where the corner angle is under 40°, and split (hard edge) otherwise.
- Group 1, the two cut faces: the loop triangulated with `THREE.ShapeUtils.triangulateShape`, placed in the planes phi = phi0 and phi = phi1, normals facing out of the solid. Omitted when the sweep is a full 360°.

A shell loop is made from a profile line and a thickness: `offsetLoop(line, thickness, side)` walks the line, offsets it along its 2D normal by `thickness` to `side` (outward = larger r, inward = smaller r), and joins the two lines at both ends. Angular segments: 96 per 360° (tier high), 64 (medium), 48 (low).

Zero-thickness surfaces are forbidden anywhere in the model. All materials are `side: THREE.FrontSide` on closed solids.

**Stepped cutaway.** Outer shells are cut wider than inner ones, as on real sectioned display engines, so that each layer is revealed behind the one in front:

| Wedge name | Removed phi range | Kept sweep |
|---|---|---|
| `full` | none | 0° to 360° |
| `outer` | 0° to 150° | 150° to 360° |
| `inner` | 0° to 105° | 105° to 360° |

**Shell list**

| Id | Part group | Source line, x range | Thickness, side | Wedge | Surface material | Cut-face paint |
|---|---|---|---|---|---|---|
| `lipRing` | inlet | `lip` loop | (closed loop) | full | polished aluminium | none |
| `fanCase` | inlet (x < -3.9), fan (rest) | `fanCaseIn`, all | 0.05 outward | inner | acoustic liner dark on the gas side, titanium outside | cold blue |
| `fanCowl` | fan | `cowlOut`, all | 0.035 inward | outer | nacelle paint | cold blue |
| `coreCowl` | compressor (x < -0.15), combustor, turbine (to 2.7), nozzle (rest) | `coreCowlOut`, all | 0.035 inward | outer | nacelle paint, satin | cold blue for x < -0.15, red beyond |
| `boosterCase` | compressor | `coreOuter`, -2.98 to -1.90 | 0.05 outward | inner | titanium | cold blue |
| `hpcCase` | compressor | `coreOuter`, -1.90 to -0.15 | 0.05 outward | inner | steel | amber |
| `combCaseOuter` | combustor | `coreOuter`, -0.15 to 1.00 | 0.05 outward | inner | nickel | red |
| `combCaseInner` | combustor | `coreInner`, -0.15 to 1.00 | 0.04 inward | inner | nickel | red |
| `liner` | combustor | `linerOuter`, `linerInner`, `linerDome` | 0.022 (outer: outward; inner: inward; dome: towards -x) | inner | liner (emissive) | none (emissive section) |
| `turbineCase` | turbine | `coreOuter`, 1.00 to 2.70 | 0.05 outward | inner | nickel, heat-tinted | red |
| `coreNozzle` | nozzle | `coreOuter`, 2.70 to 3.30 | 0.035 outward | inner | nickel, heat-tinted | red |
| `plug` | nozzle | `plug`, closed to the axis | (solid of revolution) | full | nickel, heat-tinted | none |
| `splitterFill` | compressor | closed loop between `coreCowlOut` and `coreOuter` for x in -2.98 to -2.60 | (solid) | outer | titanium | cold blue |

Because `fanCowl` and `coreCowl` are cut to 150° and the casings to 105°, a 45° band of bare casing is visible below the rotor view. The FADEC box and its harness live in that band on the fan case (§4.6), which is where a real engine carries them.

Details that sell realism (all cheap, all required at tiers high and medium):
- A 0.012-deep, 0.02-wide groove ring (a slightly darker thin torus-section solid) on `fanCowl` at x = -4.25 (lip joint) and x = -2.2 (cowl door split), and on `coreCowl` at x = 0.6.
- Bolt flanges: a 0.05 x 0.03 ring of rectangular section on the outside of the casings at x = -1.90, -0.15, 1.00, 1.45 and 2.70 (kept sweep of the `inner` wedge only), each carrying 40 instanced hexagonal bolt heads (radius 0.012) within the kept sweep.
- 18 fuel nozzles: small cylinders (radius 0.018, length 0.16) through the outer combustor case into the dome at x = 0.10 to 0.16, r = 0.72 to 1.03, tilted 20° downstream, instanced around the kept sweep plus one exactly in the phi = 0° cut plane so the section shows fuel entering the flame.
- Acoustic liner: the gas-side surface of `fanCase` between x = -4.2 and -3.8 and between -3.1 and -0.2 uses a tiling procedural dot texture (canvas, 64 x 64, dark dots on darker grey) as `map` and `roughnessMap`.

### 4.6 Blades, vanes and rotors

**Aerofoil section.** `section(chord, staggerDeg, camberDeg, tc, n)` returns a closed loop of 2n points in the blade's (axial a, tangential b) plane:

```
u_k = (1 - cos(pi·k/n)) / 2,  k = 0..n                     // cosine spacing, dense at both edges
m   = 0.5 · tan(camber/4)                                   // max camber of a circular arc, as a fraction of chord
yc  = 4·m·u·(1-u)                                           // camber line
yt  = 5·tc·(0.2969·sqrt(u) - 0.1260·u - 0.3516·u² + 0.2843·u³ - 0.1036·u⁴)   // NACA 4-digit thickness, closed edge
upper = (u, yc + yt), lower = (u, yc - yt)
loop  = upper from leading to trailing edge, then lower back (drop the duplicated end points)
centre on u = 0.5, scale by chord, rotate by stagger:  a = c·(x'·cos s - y'·sin s),  b = c·(x'·sin s + y'·cos s)
```

**Loft.** A blade is `J` sections stacked along the span. Section parameters are quadratic interpolations of hub, mid and tip values. Add the stacking offsets (sweep along a, lean along b). Connect consecutive loops with quads, cap the tip with a triangle fan (and the root too), call `computeVertexNormals()`. Local frame: a = +X, span = +Y from 0 (root) to 1 (tip), b = +Z.

**Wrapping.** For the fan and the outlet guide vanes (large blades), wrap each vertex onto its cylinder: a point at span radius r with tangential offset b becomes `(x, r·cos(b/r), r·sin(b/r))`, so tips follow the casing instead of poking through it. Small blades skip this.

**Fan blade** (the hero; individual geometry, not unit-scaled). 18 blades. J = 9 (high), 7 (medium), 5 (low); n = 12 / 10 / 8.

| | Hub | Mid | Tip |
|---|---|---|---|
| Radius | 0.52 (sunk 0.06 into the hub platform) | 1.25 | 1.985 |
| Chord | 0.46 | 0.58 | 0.50 |
| Stagger | 18° | 42° | 60° |
| Camber | 38° | 16° | 4° |
| Thickness tc | 0.10 | 0.05 | 0.025 |
| Sweep (a offset) | 0 | -0.04 | +0.05 |
| Lean (b offset) | 0 | 0.05 | 0.12 |

Axial centre of the blade x = -3.51. Material: titanium satin; the first 8% of chord at the leading edge takes a brighter vertex colour (the metal leading-edge strip of a real composite blade). The wide chord, the twist from nearly axial at the root to nearly flat at the tip, and the scimitar sweep are what make the front view instantly read as a modern turbofan. Check them in the proof render.

**Unit blades** (chord 1, span 0 to 1; scaled per instance to `(chord, height, chord)`). J = 5 / 4 / 3; n = 10 / 8 / 6.

| Family | Stagger hub to tip | Camber hub to tip | tc hub to tip | Notes |
|---|---|---|---|---|
| Compressor rotor | 30° to 52° | 30° to 12° | 0.08 to 0.04 | |
| Compressor stator | -22° to -34° | 34° to 26° | 0.07 to 0.06 | opposite hand |
| Turbine rotor | -26° to -44° | 85° to 60° | 0.18 to 0.12 | thick, strongly curved; opposite hand to compressor rotors |
| Turbine vane | 36° to 40° | 70° to 62° | 0.16 to 0.14 | |
| Outlet guide vane | -10° to -14° | 34° | 0.07 | not unit-scaled: built at size, chord 0.30, wrapped, lean 0.10 at tip |

**Rows.** For each row, hub radius = `radiusAt(coreInner, x) - 0.012` (root sunk into the drum), tip radius = `radiusAt(coreOuter, x) - 0.012` for rotors (tip clearance) and `+ 0.0` for stators and vanes (they meet the casing; their root stops 0.012 short of the hub). Height = tip - hub. Instance matrix = `RotX(phi_i) · Translate(x, hub, 0) · Scale(chord, height, chord)`.

| Row set | Spool | x positions | Count per row | Chord |
|---|---|---|---|---|
| Booster rotors (3) | LP | -2.82, -2.62, -2.42 | 58, 62, 66 | 0.085 |
| Booster stators (3) | static | -2.72, -2.52, -2.32 | 70, 74, 78 | 0.070 |
| HP compressor rotors (9) | HP | -1.82 + 0.185·i, i = 0..8 | 28, 34, 40, 46, 52, 58, 64, 68, 72 | 0.085 down to 0.055, linear |
| HP compressor stators (9) | static | rotor x + 0.0925 | 36, 42, 48, 54, 60, 66, 72, 76, 80 | 0.065 down to 0.045 |
| HP turbine vanes (2) | static | 1.04, 1.24 | 40, 44 | 0.100 |
| HP turbine rotors (2) | HP | 1.13, 1.33 | 64, 68 | 0.085 |
| LP turbine vanes (5) | static | 1.55 + 0.225·i, i = 0..4 | 70, 74, 78, 82, 86 | 0.105 |
| LP turbine rotors (5) | LP | 1.66 + 0.225·i | 84, 88, 92, 96, 100 | 0.110 |
| Outlet guide vanes (1) | static | centre x = -2.40, from `radiusAt(coreCowlOut)` to `radiusAt(fanCaseIn)` | 44 | 0.30 |
| Rear frame struts (1) | static | x = 2.82, from `coreInner`/plug to `coreOuter` | 12 | 0.22, symmetric section tc 0.2, no camber |

Rotor rows are complete rings (they spin, so they must be whole). Static rows (stators, vanes, outlet guide vanes, struts) create instances only where phi lies in the kept sweep of the `inner` wedge (105° to 360°), plus one instance exactly at phi = 0° so each static row appears in the section plane. The visible shrinking of the compressor blades from 0.30 tall to 0.08 tall across nine stages is the single best picture of "squeezing"; it must be clearly visible from the stop 2 pose.

**Instancing.** One `InstancedMesh` per (family, spin group): booster rotors, HP compressor rotors, HP turbine rotors, LP turbine rotors, compressor stators (booster + HP), turbine vanes, outlet guide vanes, struts, fan blades. Nine blade draw calls in total. Per-instance colour (`setColorAt`) is white normally and carries the heat-view colour per row (§4.13). Rotor instanced meshes are children of their spin group, so spinning costs one matrix per spool per frame.

**Rotor bodies** (all `full` sweep, built with `revolveSolid`):

| Id | Spool | Geometry |
|---|---|---|
| `spinner` | LP | `spinner` line closed to the axis. Material: dark satin composite with the white spiral (a canvas texture: one Archimedean spiral stroke, 1.5 turns, on a transparent ground, applied as `map`). The spiral makes the rotation readable at any speed. |
| `fanDisc` | LP | loop: `fanHub` line down to r = 0.11, x from -3.78 to -3.25 |
| `boosterDrum` | LP | `coreInner` from -2.90 to -2.30, thickness 0.05 inward, plus a cone from (-2.30, 0.65) to (-2.05, 0.11) thickness 0.03 joining the LP shaft |
| `hpcDrum` | HP | `coreInner` from -1.90 to -0.15, thickness 0.05 inward, plus 9 disc webs: at each rotor x, a ring of rectangular section 0.03 wide from r = 0.20 to the drum |
| `hptDiscs` | HP | 2 discs at x = 1.13, 1.33: section 0.07 wide at the rim (r = 0.61), narrowing to 0.035 at mid-radius, thickening to 0.09 at the bore (r = 0.24): the classic disc shape |
| `lptDrum` | LP | `coreInner` from 1.50 to 2.60, thickness 0.04 inward, plus a cone from (1.60, 0.56) to (1.45, 0.11) joining the LP shaft |
| `lpShaft`, `hpShaft` | LP, HP | tubes from the `PROFILE` entries |
| Bearings | static | 4 bearings at x = -3.05 (r 0.20), -2.00 (r 0.26), 1.45 (r 0.22), 2.75 (r 0.18): an outer race ring (section 0.03 x 0.05) and 14 instanced spheres (radius 0.022) each. Visible mainly at stop 6. |

**FADEC and harness** (part `control`): a rounded box 0.62 (x) x 0.16 (radial) x 0.46 (tangential), built from an `ExtrudeGeometry` of a rounded rectangle, sitting on the outside of the fan case at x = -2.6, phi = 128°, base radius 2.05 (so the box centre is near (-2.6, -1.31, 1.68)). Dark anodised material, a 0.03 status light (emissive green `#6cffb0`, the only green in the product) and four connector cylinders on its rear face. Two harness tubes (`TubeGeometry`, radius 0.014, 48 segments) run from the connectors along the fan case at phi = 128° to x = -2.40, then down an outlet guide vane line to the core cowl. Tubes sit 0.02 above the surface they follow.

**Spin.** Visual speeds are slowed so the eye can read blades: `LP angle += 2π · 0.55 · k · dt`, `HP angle += 2π · 1.7 · k · dt`, where `k = 0.22 + 0.78 · throttleSmoothed`. Both spools turn the same way (clockwise seen from the front). Readouts show the real speeds (§6.3).

### 4.7 Materials

All `MeshStandardMaterial` unless noted. `scene.environment` supplies reflections (§4.9). Colours are sRGB hex; set `material.color.set(hex)` and let three convert.

| Name | Colour | Metalness | Roughness | Other |
|---|---|---|---|---|
| Nacelle paint | `#e9e6df` | 0.0 | 0.42 | `MeshPhysicalMaterial`, clearcoat 0.6, clearcoatRoughness 0.25. Warm white: reads as a real airliner nacelle and gives the dark stage a bright hero silhouette. |
| Polished aluminium (lip) | `#dfe3e8` | 1.0 | 0.12 | the mirror-bright lip is the first thing a real engine shows you |
| Titanium (fan blades, fan case outside, booster) | `#8f969e` | 1.0 | 0.34 | envMapIntensity 1.1 |
| Fan leading-edge strip | `#c9ced4` | 1.0 | 0.22 | via vertex colours |
| Steel (HP compressor, shafts) | `#7c838b` | 1.0 | 0.40 | |
| Nickel alloy (combustor cases, turbine) | `#6e6a66` | 1.0 | 0.48 | warm grey |
| Heat tint | lerp nickel towards `#8a6a4c` then `#5b5f7a` (straw to blue temper colours) along x from 1.0 to 3.3 | | | applied as vertex colour on `turbineCase`, `coreNozzle`, `plug` |
| Acoustic liner | `#2a2e34` | 0.0 | 0.85 | dot texture |
| Composite (spinner) | `#22262c` | 0.0 | 0.50 | spiral map |
| Combustor liner | `#3a2a22` | 0.6 | 0.6 | emissive `#ff5a1f`, emissiveIntensity `2.6 · glow` |
| Turbine rotor and vane blades | nickel | | | emissive `#ff3d00`; intensity per row via instance colour is not available for emissive, so use two materials: HP turbine emissiveIntensity `0.9 · glow`, LP turbine `0.18 · glow` |
| Cut-face enamel, cold | `#3c6ea8` | 0.0 | 0.6 | |
| Cut-face enamel, amber | `#c9963a` | 0.0 | 0.6 | |
| Cut-face enamel, red | `#c4472b` | 0.0 | 0.6 | |
| FADEC body | `#1d2126` | 0.3 | 0.55 | |
| Bolt, bearing ball | `#b9bec5` | 1.0 | 0.25 | |

`glow = 0.12 + 0.88 · throttleSmoothed²`. Emissive intensities above 1 are intended: they drive bloom (§4.10).

The painted cut faces do three jobs at once: they make every shell read as a solid, they are the museum-cutaway signature of the art direction, and they are a built-in legend (blue = cold, amber = squeezed, red = hot) with no legend box.

### 4.8 Explode

Part groups are `Object3D` containers; exploding tweens their positions. Offsets `(dx, dy, dz)`:

| Group | Contents | Offset |
|---|---|---|
| `gFan` | fan blades, spinner, fan disc | (-3.2, 0, 0): the fan comes out through the inlet, as it does in a real shop |
| `gNacelle` | lip ring, fan case, outlet guide vanes, FADEC, harness | (0, 0, 0) |
| `gCowls` | fan cowl, core cowl | no offset: fade out over 300 ms and set invisible (the cowls come off first) |
| `gBooster` | booster rotors, stators, case, drum, splitter | (0, 0, 0) |
| `gHPC` | HP compressor rotors, stators, case, drum, HP shaft | (0.9, 0, 0) |
| `gComb` | combustor cases, liner, fuel nozzles | (1.8, 0, 0) |
| `gHPT` | HP turbine vanes, rotors, discs, front of turbine case (x < 1.45) | (2.5, 0, 0) |
| `gLPT` | LP turbine vanes, rotors, drum, rear of turbine case | (3.3, 0, 0) |
| `gNozzle` | core nozzle, plug, rear frame struts | (4.3, 0, 0) |
| `gShaft` | LP shaft, bearings | (0, 0, 0): the shaft stays, threading every module, which is itself the lesson of stop 6 |

Split `turbineCase` into two solids at x = 1.45 for this. While exploded: ribbons, breath, plume and flame are hidden; `glow` is forced to 0.12; spin drops to 15%; rail chart dims. Toggle button tooltip and label: "Explode" / "Assemble" (one word each).

### 4.9 Stage, lighting, environment

- **Renderer:** `antialias: true` (when no composer), `alpha: false`, `powerPreference: 'high-performance'`, `outputEncoding = sRGBEncoding`, `physicallyCorrectLights = false`, clear colour `--stage`.
- **Environment:** `pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture` as `scene.environment`. Not used as background. Global `envMapIntensity` 0.9 (set per material).
- **Backdrop:** a large sphere (radius 60, `BackSide`, unlit `ShaderMaterial`) with a radial gradient centred behind the engine: `--stage-glow` at the centre falling to `--stage` at 55% of the radius, plus a faint horizon: 6% lighter band at y = -2.9. It gives the dark stage depth and silhouettes the engine. No stars, no grid, no particles in the air.
- **Floor:** a 30 x 30 plane at y = -2.9, unlit, with a canvas texture: (a) a soft contact shadow, an ellipse 11 x 3.4 units, black at 55% opacity in the centre, Gaussian falloff; (b) a 1 px station ruler line along x from -5 to 4.5 with ticks at each stop's x and tiny station labels in mono ("0", "2", "3", "4", "5", "9": real engine station numbers) at 22% opacity. Tier low: shadow only.
- **Lights** (legacy intensity units):

| Light | Type | Colour | Intensity | Position | Purpose |
|---|---|---|---|---|---|
| Key | Directional | `#fff4e6` | 2.2 | (-6, 8, 7) | modelling light from front, above, camera side; casts shadows at tier high (map 2048, bias -0.0004, frustum fitted to the engine box) |
| Rim | Directional | `#a9c8ff` | 1.5 | (6, 4, -8) | cool edge light from behind; separates the nacelle from the backdrop |
| Fill | Hemisphere | sky `#cfd8e6`, ground `#1a1410` | 0.35 | | lifts the interior |
| Flame | Point | `#ff7a2e` | `3.2 · glow` | (0.5, 0.72·cos(40°), 0.72·sin(40°)), distance 3.2, decay 2 | throws firelight on the last compressor stages and the first turbine vanes; the most convincing cue that the combustor is alight |
| Flame 2 | Point | `#ff7a2e` | `2.0 · glow` | (0.5, 0.72, 0.05) | same, in the section plane |

### 4.10 Post-processing

Tiers high and medium use `EffectComposer` on a `WebGLRenderTarget` of type `HalfFloatType` (fall back to `UnsignedByteType` if `EXT_color_buffer_half_float`/WebGL2 is missing) with `samples: 4` when WebGL2 is available. With the composer active set `renderer.toneMapping = NoToneMapping` and do tone mapping in the final pass.

1. `RenderPass(scene, camera)`.
2. `UnrealBloomPass(resolution = half canvas size, strength 0.55, radius 0.65, threshold 0.92)`. Only the emissive hot section, the flame, the breath and specular hits exceed the threshold. Bloom must stay subtle: a glow you notice when the throttle moves, not a haze. Tier medium: strength 0.45, quarter resolution.
3. `ShaderPass(FinalShader)`: one custom fragment shader that does, in order: exposure x1.05; ACES filmic tone map (Narkowicz fit: `(x(2.51x+0.03))/(x(2.43x+0.59)+0.14)`); vignette (darken by up to 22% at the corners, smoothstep from 0.55 to 1.05 of the half-diagonal, centred on the safe rectangle centre); film grain (±1.2% luminance, hashed from pixel coordinates and a frame counter; off under reduced motion); linear to sRGB.

Tier low: no composer. `renderer.toneMapping = ACESFilmicToneMapping`, exposure 1.05, `antialias: true`. Emissive materials still glow; they just do not bleed.

### 4.11 Airflow: ribbons, the breath, flame and plume

v4's point particles read as dust. v5 shows air as **ribbons** and the learner's packet of air as **the breath**.

**Ribbons.** About 140 streamlines (high), 90 (medium), 48 (low), in one `BufferGeometry`, one draw call.
- Paths: polyline in (x, r) sampled at 72 points from x = -6.4 to x = 7.0.
  - Bypass ribbons (60%): r = lerp(`radiusAt(coreCowlOut, x)`, `radiusAt(fanCaseIn, x)`, f) with f in {0.2, 0.4, 0.6, 0.8}; ahead of the lip use the streamtube converging from 1.25x radius at x = -6.4; behind x = 0.6 continue straight at the exit radius, spreading 3% per unit.
  - Core ribbons (40%): r = lerp(`radiusAt(coreInner, x)`, `radiusAt(coreOuter, x)`, f), f in {0.3, 0.5, 0.7}; ahead of x = -3.2 start from r = 0.55 to 0.95 at the fan face and the same streamtube; in the combustor follow the liner mid-line; behind x = 3.3 follow the plug surface then the axis at r = 0.3 to 0.9.
- phi placement: 65% of ribbons inside the open wedge (phi from 6° to 144° for bypass, 6° to 99° for core) where they are visible; the rest spread around the kept sweep, visible ahead of the inlet and behind the nozzles. Core ribbons gain swirl: phi advances by 10° across each compressor or turbine region.
- Each ribbon is a strip 0.022 wide (bypass) or 0.014 (core), the width vector being `cross(tangent, radial)`.
- `ShaderMaterial`, additive blending, `depthWrite: false`, `depthTest: true`. Per-vertex attributes: `u` (0..1 along the path), `seed`, `xPos`. Fragment: `colour = rampTexture(tempAt(xPos, isCore))`; `alpha = comet(fract(u·3.0 - time·speed + seed)) · edgeFade(u) · 0.55 · reveal`, where `comet(p) = smoothstep(0, 0.85, p) · (1 - smoothstep(0.92, 1.0, p))` gives a bright head and a long tail moving downstream. `speed = 0.10 + 0.32 · throttleSmoothed`, core ribbons 1.5x faster after the combustor.
- `tempAt` for core air uses the stop temperatures of §6.3 at the current throttle, interpolated along x (15 at x <= -3.8; 50 at -3.0; 600 at -0.15; 1,600 at 0.6; 650 at 2.7; 550 at 3.3 and beyond). Bypass air: 15 before the fan, 50 after. So the learner sees blue ribbons wrap a core that runs blue, pale gold, white-hot, orange: the temperature story with no gauge.
- Under reduced motion `time` is frozen: ribbons become static coloured streaks.

**The breath.** One annular disc that marks "your" air. A unit quad facing +X at `x = breathX`, sized to radius 2.1, with a shader that draws a soft ring between `rIn` and `rOut` (the gas-path annulus at that x, feathered 0.02), coloured by the ramp at the local temperature, alpha 0.5, additive, depth-tested. A second ring draws the bypass annulus for x between -3.2 and 0.6 (the breath splits at the splitter: nine-tenths goes around).
- In a stop, `breathX` rests at the stop's station x (§6.3) and breathes: scale along x ±0 (it is flat), alpha 0.4 to 0.6 on a 2.4 s sine.
- Between stops it travels with the camera flight. Its annulus visibly shrinks through the compressor and swells through the turbine: compression made visible as area.
- Hidden in overview, in stops 6 and 7, and when exploded.

**Flame.** 18 flame bodies inside the liner, one behind each fuel nozzle within the kept sweep and one in the section plane: a teardrop solid of revolution (length 0.55, max radius 0.11) along +x from x = 0.2 at r = 0.72. `ShaderMaterial`, additive, no depth write: colour from `#fff1d6` at the core to `#ff7a2e` to transparent at the rim (by view-angle fresnel and by length), a slow 2-octave value-noise flicker (frozen under reduced motion), intensity `2.5 · glow` in HDR. Tier low: 6 flames.

**Plume.** Two nested open cones behind the nozzles, additive, no depth write, alpha fading along length: core plume from x = 3.3 (r 0.95) to x = 8.5 (r 1.5), colour `#ff7a2e`, peak alpha `0.16 · glow`; bypass plume from x = 0.6 (r 1.26 to 1.80, as a hollow cone) to x = 6.0, colour `#3f9cff`, peak alpha 0.05. Faint. It should be felt more than seen, except at stop 5 where it is 1.5x.

### 4.12 Annotation: one leader, no labels

- The model carries **no text**. Part names are the rail labels.
- **Leader.** When a rail node is hovered or active, or a part is hovered: an SVG overlay (full-viewport, `pointer-events: none`) draws one polyline from the top centre of that rail node straight up to a point level with the part's anchor (or to 24 px above the caption if the anchor is higher), then to the anchor's projected screen position. 1 px, `--ink` at 55%, ending in a 6 px ring (1.5 px stroke, `--ink`). Updated every frame while visible. If the anchor is off screen or behind the camera the leader is hidden. On `phone` the leader is drawn only for the active stop, from the top edge of the caption sheet.
- Anchors (world space; all in or near the section plane so they sit on something visible):

| Stop | Anchor |
|---|---|
| 0 Inlet | (-4.75, 2.00, 0.0) |
| 1 Fan | (-3.50, 1.50, 0.05) |
| 2 Compressor | (-1.00, 0.80, 0.0) |
| 3 Combustor | (0.50, 0.92, 0.0) |
| 4 Turbine | (2.00, 1.06, 0.0) |
| 5 Nozzle | (3.80, 0.34, 0.0) |
| 6 Shafts | (0.20, 0.11, 0.0) |
| 7 Control | (-2.60, -1.36, 1.74) |

- **In-scene callouts (priority P2, max two per stop).** A stop may attach up to two short facts to the model, each with its own 1 px leader and a mono 14 px label: "9 stages" at the compressor, "18 fuel nozzles" at the combustor, "2 shafts" at stop 6. Plain counts only, no jargon, no dimensions. If in doubt, leave them out.

### 4.13 Interaction affordances in 3D

**Parts.** Eight pickable parts, matching the eight stops: `inlet`, `fan`, `compressor`, `combustor`, `turbine`, `nozzle`, `shafts`, `control`. Every mesh belongs to exactly one part (the "Part group" column in §4.5 and the row tables: fan blades, spinner, disc, outlet guide vanes and the bypass section of the cases are `fan`; booster and HP compressor are `compressor`; both turbines are `turbine`; both shafts and bearings are `shafts`).

**Picking** uses invisible proxy meshes, not the render meshes: per part one or two simple revolved shapes built from the profile table over that part's x range, with the same wedge as the real shells (so you can click through the cut to the core), plus a full cylinder for rotors. Proxies:

| Part | Proxy |
|---|---|
| inlet | lip ring loop (full); fan case shell for x < -3.9 (`inner` wedge) |
| fan | solid of revolution from the hub to r = 1.99, x -3.8 to -3.2 (full); fan case and cowl for x -3.9 to 0.6 (their wedges) |
| compressor | core solid r <= `coreOuter` for x -2.98 to -0.15 (full); core cowl x < -0.15 (`outer` wedge) |
| combustor | core solid x -0.15 to 1.0 (full); core cowl over that range (`outer`) |
| turbine | core solid x 1.0 to 2.7 (full); core cowl over that range (`outer`) |
| nozzle | plug (full); nozzle and cowl x > 2.7 (their wedges) |
| shafts | cylinder r 0.22, x -3.6 to 2.6. Lowest pick priority: chosen only if the ray hits nothing else first (it is reachable from the rail and at stop 6, where the other proxies are disabled). |
| control | box 0.7 x 0.26 x 0.56 around the FADEC. Highest priority. |

Raycast on pointer move (throttled to once per frame, pointer devices only) and on click or tap. A drag of more than 6 px is an orbit, not a click.

**Hover highlight:** the part's materials add emissive `#ff4f00` at intensity 0.10 (lerp 120 ms) and the cursor is `pointer`. No outline pass.

**Focus (in a stop):** the focused part at normal brightness; all other parts' material colours multiplied by 0.55 and their `envMapIntensity` by 0.5 (lerp 400 ms). Emissive hot parts keep glowing. In overview nothing is dimmed.

**Spool tint (stop 6):** LP spool meshes lerp colour to `#7fb2ff` and HP spool meshes to `#ffb14a`, each with emissive of the same hue at 0.25.

**Heat view** (toggle): every part lerps (500 ms) to a thermal-camera look: base colour `#14171c`, metalness 0, roughness 0.8, emissive = ramp colour at the local gas temperature at intensity 0.9. Shells take the temperature at their mid x (bypass-side shells take the bypass temperature). Blade rows take it per row: in heat view each blade `InstancedMesh` swaps to a `MeshBasicMaterial` (colour white, `toneMapped: true`) and its instance colours are set to the ramp colour of the row; leaving heat view restores the metal material and white instance colours. Bloom makes the hot section bleed. The rail chart thickens to 3 px to show it is the same data. Tooltip: "Heat view". One sentence appears under the stop body while it is on, in `--ink-2`: "Colour now shows how hot the air is at each point."

### 4.14 Performance budget and quality tiers

| | High | Medium | Low |
|---|---|---|---|
| Chosen when | fine pointer and (hardwareConcurrency >= 8 or unknown) | default for everything else | coarse pointer and (deviceMemory <= 4 or hardwareConcurrency <= 4), or W < 600 |
| Device pixel ratio cap | 2.0 | 1.5 | 1.5 (1.25 if canvas area > 400k CSS px) |
| Triangles (target, hard cap) | 380k, 450k | 240k, 280k | 120k, 150k |
| Draw calls (cap) | 70 | 60 | 45 |
| Blade loft J, n | 5, 10 (fan 9, 12) | 4, 8 (fan 7, 10) | 3, 6 (fan 5, 8) |
| Angular segments | 96 | 64 | 48 |
| Static rows | all | all | every second stator and vane instance |
| Ribbons | 140 | 90 | 48 |
| Shadows | key light, 2048 | off | off |
| Post | bloom half-res + final pass, MSAA 4 | bloom quarter-res + final pass | none (renderer tone mapping) |
| Details (bolts, grooves, floor ruler) | yes | yes | no |
| Frame target | 60 fps | 60 fps | 30 fps minimum, 60 typical |

Adaptive step-down: average frame time over the first 90 rendered frames after the intro, and again over any 120-frame window; if the average exceeds 24 ms, drop one tier (rebuild only what the tier changes: swap blade geometries, dispose the composer) and store the tier. Never step up within a session. `?tier=` overrides.

Other rules: geometry build under 600 ms total on a mid laptop, chunked (§2.6). No per-frame allocations in the render loop. No per-frame instance-matrix updates. The loop stops when the document is hidden, when the full-screen course sheet covers the stage, and (reduced motion or tier-low fallback) renders on demand only. Total script payload from the CDN about 700 kB uncompressed; the page's own HTML under 400 kB including data.

### 4.15 The 2D section (fallback, blueprint and silhouettes)

One function, `drawSection(svg, options)`, generates an SVG side elevation from `PROFILE` and the row tables. It is used four ways: the loading blueprint (lines only), the no-WebGL stage, the module engine strip, and the engineer's visual check of the engine's proportions.

- Mapping: x to SVG x, r to ±y (upper and lower half mirrored about the axis). ViewBox for the whole engine: x from -5.6 to 5.4, y from -2.7 to 2.7 (aspect about 2:1).
- Drawing order: plume gradients; bypass and core gas-path fills (the region between the boundary lines, filled with a horizontal gradient from the temperature ramp at 22% opacity; heat view raises this to 70%); shells as filled closed loops from the same `offsetLoop` output (fill = the cut-face enamel colours of §4.7, since a section is all cut face); blade rows as quadrilaterals between hub and tip radius at each row x (rotors `#a9b4c0`, stators `#5f6b78`, turbine rotors tinted by the ramp at 60%); fan blade as its side silhouette (the four-point polygon hub -3.78/0.55, -3.25/0.70, tip -3.30/1.985, -3.72/1.985 with a curved leading edge); spinner, discs, shafts, plug in metal greys; liner with a radial glow gradient; FADEC as a small box on top of the fan case at x = -2.6 with its status dot.
- Motion: flow shown as dashed paths along the ribbon mid-lines (`stroke-dasharray: 10 14`, `stroke-dashoffset` animated by JS at the ribbon speed); rotor rows shimmer by alternating two opacity states at the spin rate (a 2D stand-in for rotation); glow opacity follows `glow`. All frozen under reduced motion.
- Stops: animate the `viewBox` to the stop's box (1.1 s, same easing): 0: x -5.4..-3.4; 1: -4.6..-1.8; 2: -3.2..0.1, upper half only; 3: -0.5..1.4, upper half; 4: 0.7..3.1, upper half; 5: 2.2..5.4; 6: whole engine with shells at 15% opacity and the spools tinted; 7: -3.3..-1.9, y from 1.7 to 2.6. Each box is padded to the safe rectangle's aspect ratio.
- Explode: translate the same groups by the same dx as §4.8 and widen the viewBox to x -9.0..10.2.
- Hit areas: one transparent rect per part over its x and r range, `role="button"`, `tabindex="0"`, `aria-label="{name}: stop {n} of 8"`.
- The breath is a vertical bar spanning the gas-path annulus at `breathX`, same colours.
- Silhouette mode (module strip): no motion, strokes only at 30% plus the highlighted region filled (§2.9).


---

## 5. Interaction and UX details

### 5.1 Pointer and touch on the stage

| Input | Result |
|---|---|
| Drag (one finger or left mouse) | Orbit around the current target. Damping 0.08, rotate speed 0.6. |
| Wheel, pinch | Zoom between 0.5x and 1.6x of the pose distance. Zoom is towards the target, not the cursor. |
| Two-finger drag, right mouse | Nothing. Panning is disabled so the engine can never be lost off screen. |
| Polar limits | 38° to 122° from +Y (you cannot go under the floor or look straight down). |
| Hover a part | Highlight + leader + rail node highlight. |
| Click or tap a part | Go to that part's stop. |
| Double click or double tap empty space | Reset to the state's home pose. |
| Idle 6 s in overview | Gentle azimuth drift (§2.7). |

`touch-action: none` on the canvas. The wheel never scrolls the page (there is nothing to scroll). `OrbitControls.enablePan = false`, `enableDamping = true`. Listen to the controls' `start` event to cancel drift and flights.

### 5.2 Thrust lever

- A native `<input type="range" min="0" max="100" step="1">`, restyled; vertical on `pane` and `wide` (`writing-mode: vertical-lr; direction: rtl`, with a transform fallback), horizontal on `phone`. `aria-label="Thrust"`, `aria-valuetext` = the detent name and percentage ("Take-off, 100 percent").
- Detents at 0 (Idle), 60 (Cruise), 85 (Climb), 100 (Take-off): the thumb snaps when released within 4 of a detent. Default 100.
- Name shown: Take-off at >= 95, Climb at >= 75, Cruise at >= 40, otherwise Idle.
- Effects, all through the 0.5 s spring: spin speed, ribbon speed, `glow` (liner, turbine, flame, point lights, plume), bloom, readouts, rail curve.
- Keyboard when focused: Up/Down or Left/Right change by 5; Home and End jump to idle and take-off.

### 5.3 Keyboard map

| Key | Action |
|---|---|
| Tab / Shift+Tab | Move through controls in this order: wordmark (home), search, Course, caption links and navigation, rail nodes, thrust lever, explode, heat, reset |
| Right arrow / Left arrow | Next / previous stop (when focus is not in a text field, slider or the sheet) |
| Enter or Space on the canvas | Start the journey (overview) |
| Esc | Close search; else close one level of the course sheet; else return to overview |
| `/` | Open search |
| `c` | Open or close the course |
| `e` | Explode / assemble |
| `h` | Heat view |
| `0` | Reset view |
| `+` / `-` | Zoom |
| Shift + arrows | Orbit by 10° steps (canvas focused) |

The canvas is focusable (`tabindex="0"`, `role="img"`, `aria-label` describing the current state, e.g. "3D cutaway of a turbofan engine, showing the compressor. Use the stop list below to move through the engine."). Everything the canvas can do is also reachable from DOM controls: the rail reaches every part, the buttons reach every modifier.

### 5.4 Focus and screen readers

- On state change, focus moves predictably: Start the journey moves focus to the stop caption's Next button; Next keeps focus on Next; opening the sheet focuses its heading (`tabindex="-1"`); closing it returns focus to the control that opened it.
- The caption container is `aria-live="polite"`, `aria-atomic="true"`. Readout changes from the throttle are not announced live (the slider's `aria-valuetext` covers it).
- Rail buttons: `aria-current="step"` on the active one; label "Compressor, stop 3 of 8, visited".
- Toggle buttons use `aria-pressed`.
- Progress ring: `role="img"`, `aria-label="12 of 171 ideas learned"`.
- Every icon-only button has an `aria-label` and a visible tooltip.
- Contrast: all text at least 4.5:1 against its actual background. Over the 3D scene this is guaranteed by the scrims in §2.4, which must be present under every piece of stage text. `--ink-3` is only used at 14 px 500 or larger and only for non-essential text.
- Touch targets at least 44 x 44 with 8 px between them.

### 5.5 Reduced motion

Under `prefers-reduced-motion: reduce`:
- No intro flight, no camera flights: stops change by a 200 ms cross-fade through `--stage` (fade the canvas to 0.0, jump the camera, fade back).
- Rotors do not spin, ribbons and flame do not animate (static streaks, static flame), no drift, no grain, no breath pulsing, no explode animation (parts jump with the same cross-fade).
- The canvas renders on demand only (on state change, throttle change, orbit).
- Sheets and captions fade (150 ms) instead of sliding.
- A "Play motion" toggle row is added to the instrument column (fourth button, play icon; in the Controls popover on `phone`). It turns spin and flow on at the learner's request. Off by default.

### 5.6 The journey panel's behaviour, in one place

- Next is always the one filled button and always names where it goes ("Next: Combustor").
- The caption never covers the focused part: the camera is re-fitted whenever the caption's height changes.
- Body text never scrolls on `wide`, or on `pane` at W >= 760 and H >= 720 (copy lengths in §6 are written to fit). It may scroll inside the caption on smaller viewports.
- Stop changes by any route (Next, rail, part tap, keyboard, search, "See it in the engine") run the same transition.
- The caption has no close or hide button. To see the engine with less chrome, drag it (§3.5 rule 5) or go to overview.
- There is no auto-play.

### 5.7 Reaching the course and coming back

- Into the course: the Course button (always visible), a "Go deeper" link in any stop, the finish card's "Start the course", the home card's next-up button, a search result, or `c`.
- Back to the engine: the engine button in the sheet header, Esc at the course home, "See it in the engine" (returns to a specific stop), or on `wide` simply interacting with the engine, which is still live beside the sheet.
- The sheet remembers its view and scroll position for the session. Reopening the Course button returns to where the learner was.
- Transitions: sheet slide 420 ms. Inside the sheet, drilling in (home to module to concept) slides the new view in from the right by 24 px with a fade (250 ms); going back reverses it. Previous and Next concept cross-fade the card body (150 ms out, 250 ms in) and keep the footer still.
- When the sheet closes on `phone` or `pane`, the render loop resumes and the camera re-fits to the restored safe rectangle before the sheet has finished sliding (start both together).

### 5.8 "Next up" logic

Keep v4's rule, stated here so it can be unit-tested:

```
assumedLevel = { new: 0, student: 2, research: 3 }[profile]
ceiling      = { new: 2, student: 4, research: 5 }[profile]
known(id)    = learned.has(id) || level(id) <= assumedLevel
candidates   = concepts where !known(id) && every prerequisite p: known(p) || level(p) === 1
sort by: leg index of its module, then level, then module order within the leg, then file order
prefer candidates with level <= ceiling; if none remain, use the rest
nextUp(n)    = first n, with at most 2 from the same module
```

Leg order of modules: A, F | T, X | C, M, B | H, S | I, K | O, N. Module A is listed before F so that a brand-new learner's first suggestion is "Newton's third law & thrust" (the balloon), not units algebra. With nothing learned and profile `new`, `nextUp(1)` must return `a1` or, if its prerequisite rule excludes it, the first level-1 concept of module A; the self-test asserts the first suggestion belongs to module A or F and has level 1.

### 5.9 Data

Embed the content of `tree.json` in the page as a compact JS literal (as v4's `mkdata.js` does). Fields used: module key, name, tagline, hook; concept id, name, level, prerequisites, summary, analogy, handsOn. Derive "unlocks" by inverting prerequisites at load. Do not change any content text.

---

## 6. Copy

Voice: the best teacher you ever had. Warm, direct, "you" and "we", short sentences, plain words, a term explained the first time it appears. Use "about" for typical figures. No exclamation marks. No dashes as punctuation; use commas, colons or full stops.

### 6.1 Intro and home

| Where | Text |
|---|---|
| Intro line 1 | Every second, this engine swallows over a tonne of air. |
| Intro line 2 | Let's follow one breath of it, all the way through. |
| Home eyebrow | TURBOFAN, CUT OPEN |
| Home title | Follow one breath of air |
| Home body | Drag to look around. Tap any part. Or let me take you through, front to back, in about two minutes. |
| Home primary | Start the journey |
| Returning, unfinished: title / body / primary / link | Welcome back / You got as far as the {stop}. Shall we carry on? / Carry on / Start again |
| Returning, finished: eyebrow / primary / link | NEXT UP FOR YOU / Open it / Take the journey again |
| All learned: title / body / primary | You've learned all 171 / There's nothing left on my list. Time to write your own research paper. / Browse the course |

### 6.2 Controls

| Control | Label or tooltip |
|---|---|
| Course button | Course |
| Search | Search |
| Thrust lever names | Idle, Cruise, Climb, Take-off |
| Thrust lever tooltip | Thrust |
| Explode toggle | Explode / Assemble |
| Heat toggle | Heat view |
| Reset | Reset view |
| Phone controls button | Controls |
| Reduced-motion toggle | Play motion / Pause motion |
| Previous stop | Previous (aria-label "Previous: {name}") |
| Next stop | Next: {name} |
| Last stop | Finish |
| Sheet back | Back |
| Sheet engine button | Back to the engine |
| Module and concept | See it in the engine |
| Concept primary | Mark as learned |
| Concept learned | Learned (with tick), Undo |

### 6.3 The eight stops

Numbers are at take-off. With the lever at `th` (0 to 1): `T = 15 + (T_to - 15) · (0.5 + 0.5·th)`, `P = 1 + (P_to - 1) · (0.1 + 0.9·th)`, rounded to the nearest 10 °C above 100 °C and to one decimal below 10x. Readouts show a leading "~" and the unit. A pressure of 1.0 shows as "1x" with the label "Pressure, same as outside".

**Stop 1 of 8 · Inlet** (id `inlet`, breath at x = -4.7, T 15 °C, P 1x)
- Title: The engine takes a breath
- Body: At take-off this engine swallows more than a tonne of air every second. The smooth, rounded lip is there to guide that air in gently, so the fan behind it meets a calm, even flow and not a gusty mess.
- Think of it like: The flared bell of a trumpet. Shape the opening well and the air slips in smoothly.
- Try it: Drag round to the front and look straight down the intake. That spiral on the nose tells ground crew the fan is turning.
- Footnote (this stop only, 14 px `--ink-3`): Numbers are typical for a large airliner engine on a test stand, rounded.
- Go deeper: Doorways, exhaust and noise

**Stop 2 of 8 · Fan** (id `fan`, breath at x = -3.0, T 50 °C, P 1.5x)
- Title: The fan does most of the pushing
- Body: Here is the surprise. About nine-tenths of the air never goes near the fire. The fan pushes it straight down the outer duct and out the back, and that gentle shove on a huge amount of air makes most of the thrust. Only the inner tenth carries on into the core.
- Think of it like: Rowing with a big oar beats splashing with a spoon. Move lots of air gently.
- Try it: Turn on Heat view. See how the outer stream stays blue all the way to the exit.
- Go deeper: Spinning blades · Meet the engine

**Stop 3 of 8 · Compressor** (id `compressor`, breath at x = -0.2, T 600 °C, P 40x)
- Title: Squeezed forty times over
- Body: Row after row of small spinning blades each squeeze the air a little more. Look how the blades shrink towards the back: the same air now fits in a fraction of the space. Squeezing alone heats it to about 600 °C, and we haven't burned a drop of fuel yet.
- Think of it like: A bicycle pump getting hot in your hand as you pump.
- Try it: Pull the thrust lever down to Idle and watch the pressure fall away. Then push it back.
- Go deeper: Spinning blades · How air and heat behave

**Stop 4 of 8 · Combustor** (id `combustor`, breath at x = 0.6, T 1,600 °C, P 38x)
- Title: Fire in a hurricane
- Body: Now we add fuel, as a fine mist, and burn it. The gas reaches about 1,600 °C, hotter than the melting point of the metal around it. Notice that the pressure hardly changes: the fire's job is to add energy, not squeeze.
- Think of it like: Keeping a candle lit in a hurricane, by sheltering the flame and feeding in air a little at a time.
- Try it: Push the lever to Take-off and watch the flame brighten. That is a few litres of fuel every second.
- Go deeper: Fire in a hurricane

**Stop 5 of 8 · Turbine** (id `turbine`, breath at x = 2.65, T 650 °C, P 1.4x)
- Title: The turbine takes its share
- Body: The hot gas rushes through the turbine and spins it, like wind through a windmill. That spin is what drives the fan and compressor at the front. The first blades sit in gas hotter than their own melting point, and survive because cool air flows inside them and out through tiny holes.
- Think of it like: A windmill in a hurricane of fire, wearing an oven glove and blowing on itself to stay cool.
- Try it: Compare the numbers with the last stop. The gas has given up about 1,000 °C and nearly all its pressure. That energy went into the shafts.
- Go deeper: Staying cool · What it's made of

**Stop 6 of 8 · Nozzle** (id `nozzle`, breath at x = 3.4, T 550 °C, P 1x)
- Title: Out the back, and that's the push
- Body: What is left of the hot gas leaves through the nozzle at about 400 metres a second, wrapped in the cooler stream from the fan. Throwing all that air backwards is what pushes the aircraft forwards. That is all thrust is.
- Think of it like: Let go of an untied balloon. Air rushes out one way and the balloon flies the other.
- Try it: Orbit round to look up the tailpipe at the turbine you just left.
- Go deeper: Doorways, exhaust and noise · The engine as one system

**Stop 7 of 8 · Shafts** (id `shafts`, no breath; readouts: Fan shaft `~2,600 rpm` · (0.25 + 0.75·th), Core shaft `~10,500 rpm` · (0.6 + 0.4·th), rounded to 100)
- Title: Two shafts, one inside the other
- Body: I've hidden the casings so you can see the backbone. The blue set is the fan and the turbine that drives it. The amber set is the compressor and its own turbine, spinning about four times faster on a hollow shaft around the first. Nothing else connects them: each turbine simply drives whatever is on its shaft.
- Think of it like: A washing machine on its spin cycle, except it must run smoothly at ten thousand turns a minute for years.
- Try it: Move the lever and watch both speeds change. The core shaft always leads.
- Go deeper: Holding it together

**Stop 8 of 8 · Control** (id `control`, no breath; readouts: Thrust setting `{round(100·th)} %`, Fuel flow `~{(0.25 + 2.75·th^1.3).toFixed(1)} L/s`)
- Title: The brain on the side
- Body: This box is the engine's computer, called a FADEC. You ask for thrust with the lever, and it decides exactly how much fuel to send, many times a second, while watching dozens of sensors so that nothing gets too hot or spins too fast. It sits out here on the fan case because this is the coolest place on the engine.
- Think of it like: Cruise control in a car. You say how fast, and it works the pedal, smoothly and never past the limits.
- Try it: Move the thrust lever. You have just done the FADEC's job request: watch the fuel flow follow.
- Go deeper: The brain and nerves

Line while heat view is on (under the body, every stop): Colour now shows how hot the air is at each point.

### 6.4 Finish

| Element | Text |
|---|---|
| Eyebrow | THAT'S A JET ENGINE |
| Title | Suck, squeeze, burn, blow |
| Body | You just followed one breath of air from 15 °C to 1,600 °C and out the back. In the real engine that takes less than a tenth of a second. Now let's find out why each part works. |
| Primary | Start the course |
| Link | Keep exploring the engine |

### 6.5 Course

| Where | Text |
|---|---|
| Course title | The course |
| Subtitle, n = 0 | 171 ideas, from a balloon to a PhD. Start anywhere, or let me suggest. |
| Subtitle, n > 0 | 171 ideas, from a balloon to a PhD. You've learned {n}. |
| Profile options | New to this · Student · Researcher |
| Profile captions | I'll assume nothing and keep to the essentials. / I'll assume school physics and take you to MSc level. / I'll assume a degree and show everything, including open research questions. |
| Next up heading | Next up for you |
| Large card button | Start here |
| Compact row lead | Or try |
| Route heading | The route, in six legs |
| Leg 1 | Start here: what an engine is, and the tools you'll need |
| Leg 2 | Core science: how air, heat and metal behave |
| Leg 3 | Engine core: the cycle, the blades and the fire |
| Leg 4 | Hot section and structure: staying cool and staying in one piece |
| Leg 5 | Integration: the doorways and the brain |
| Leg 6 | Life and future: keeping engines healthy, and what comes next |
| Module progress | {done} of {total} learned |
| Collapsed levels | Show {level names} ({n} more) |
| Missing prerequisite tooltip | Builds on: {names} |
| Concept blocks | Think of it like · What it means · Try it yourself · Builds on · Unlocks |
| No prerequisites | Nothing. You can start right here. |
| Nothing unlocked | This is a summit. Nothing further builds on it yet. |
| After learning | Nice. Next up: {name} · Go |
| Module complete | Module complete: {tagline}. Next: {next module tagline} · Go |
| Everything learned | You've ticked off everything. Time to write your own research paper. |
| Storage unavailable | Progress can't be saved in this browser, so it will reset when you close the page. |

### 6.6 Search and fallback

| Where | Text |
|---|---|
| Placeholder | Search parts, ideas, everyday things… |
| Try chips | bicycle pump · surge · film cooling · two shafts · balloon |
| Group labels | Engine parts · Modules · Ideas |
| No results | Nothing matches "{query}". Try a part (fan, turbine), an everyday thing (balloon, oven glove) or a topic (surge, creep). |
| Fallback note | You're seeing the 2D section because this device can't run the 3D engine. |
| Canvas aria-label, overview | 3D cutaway of a turbofan engine. Use the stop list below to move through it. |

Page `<title>`: "Jet engine knowledge tree". Keep a `<meta name="claude:search">` description, rewritten: "Follow one breath of air through a cut-open 3D turbofan: eight stops from inlet to nozzle with live temperature and pressure, a thrust lever, heat view and exploded view. Then a guided course of 171 ideas in 13 modules, from first principles to PhD research, each with an everyday analogy."

---

## 7. Build order, verification and acceptance

### 7.1 Prioritised build checklist

**P0: the skeleton that everything hangs on (build and verify before any 3D)**
1. Tokens, fonts, layout classes, safe-rectangle calculation, state object, localStorage, `window.__jet` debug API (§7.3).
2. `PROFILE`, row tables, `radiusAt`, `offsetLoop`; `drawSection` (2D). Screenshot the 2D section and compare with the checks in §7.4 A. This is the first moment anyone sees the engine's proportions; do not continue until it looks like a turbofan.
3. Stage chrome on the 2D fallback: top bar, rail with live curve, captions for home, all eight stops and finish, instrument column, leader line. The whole journey must work end to end in 2D.
4. Course sheet: home, module, concept card, next-up, mark as learned, nudge; search.

**P1: the 3D engine**
5. `revolveSolid` with cut faces; all shells; pick proxies. Proof-render the overview.
6. Aerofoil `section` + loft; fan; unit blades; all rows instanced; rotor bodies; FADEC. Proof-render stops 1, 2, 4.
7. Camera poses, fit-to-safe-rectangle, flights, orbit limits, picking, hover, focus dimming, leader projection.
8. Materials, environment, lights, emissive hot section, throttle spring.
9. Ribbons, breath, flame, plume.
10. Composer: bloom + final pass. Tiers and adaptive step-down.
11. Explode. Heat view. Stop 6 visibility and spool tint. Stop 7.
12. Intro sequence; loading blueprint cross-fade; repeat-visit path.
13. Reduced motion; keyboard map; focus management; aria.

**P2: polish (only after everything above passes acceptance)**
14. Key-light shadows (tier high). Bolts, grooves, acoustic liner texture, floor station ruler, heat tint vertex colours, harness tubes.
15. Chrome fade while dragging. In-scene count callouts. Idle drift.

Cut order if time runs out: drop P2 from the bottom up. Never ship a P1 item half done; a missing P2 detail is invisible, a broken blade is not.

### 7.2 URL switches (for testing; all optional)

| Switch | Effect |
|---|---|
| `?nogl=1` | force the 2D fallback |
| `?proof=1` | Canvas 2D proof renderer in place of WebGL (§7.3) |
| `?debug=1` | on-screen debug readout and outlines |
| `?tier=high\|medium\|low` | force a tier |
| `?intro=0` | skip the intro |
| `?stop=0..7`, `?explode=1`, `?heat=1`, `?th=0..100` | start in that state |
| `?view=course`, `?m=M`, `?c=m4` | start with the sheet open at that view |
| `?theme=light\|dark` | force the sheet theme |
| `?rm=1` | force reduced motion |

Read switches from `location.search` and, if empty, from `location.hash` (the artifact viewer may not pass a query string).

### 7.3 Verifying 3D without WebGL

The engineer's preview has no WebGL. Three tools make the 3D checkable anyway. All three are part of the deliverable and stay in the shipped file (inert unless switched on).

**First, try real WebGL.** Launch the headless browser with software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, or `--use-gl=swiftshader` on older builds). If a WebGL context can be created, take all 3D acceptance screenshots from the real renderer at tier low and tier medium and skip nothing below. If not, the next three tools are mandatory.

**Tool 1: the proof renderer (`?proof=1`).** A Canvas 2D painter's-algorithm renderer, about 120 lines, that draws the real scene graph with the real camera:
- Walk the scene. For each visible `Mesh` and each instance of each `InstancedMesh`, transform vertices by `matrixWorld` (times the instance matrix), then by the camera's view-projection (which includes the view offset).
- Discard triangles with any vertex behind the near plane; cull back faces; collect the rest with centroid depth.
- Sort far to near; fill each triangle with `material.color` (times instance colour) shaded by `0.30 + 0.70 · max(0, n · L)` with L pointing from the key light, plus `material.emissive · emissiveIntensity`, clamped. Use the group's second material for cut faces.
- Additive effects (ribbons, breath, flame, plume) are drawn last as simple coloured lines or rings with `globalCompositeOperation = 'lighter'`.
- Renders one still frame per state change (it may take a second or two at tier low geometry; that is fine). Rotor angles are fixed at a constant so screenshots are deterministic.

It is not pretty and has no reflections, but it shows the truth about everything that failed in v4: silhouette, proportions, blade shape and twist, wall thickness, the cutaway, camera framing against the safe rectangle, explode offsets, dimming and heat colours.

**Tool 2: the self-test (`__jet.selfTest()`).** Returns `{pass: bool, results: [{name, pass, detail}]}` and logs a table. It must include at least:

| Check | Pass condition |
|---|---|
| Profiles valid | every loop closed, no self-intersection, all r >= 0, x monotonic on open lines |
| Area ratios | bypass ratio 8.6 ±0.1; HP compressor area ratio 3.5 ±0.1; bypass nozzle ratio 0.54 ±0.02 |
| Geometry sane | no NaN in any position or normal attribute; every geometry has > 0 triangles; every solid's swept surface is closed (each edge shared by exactly two triangles, except at cut faces which close it) |
| Wall thickness | minimum distance between a shell's inner and outer line >= 0.02 |
| Blade rows | for every row: hub radius < tip radius; height >= 0.07; rotor tip clearance to the casing between 0.005 and 0.03; no blade vertex outside the casing radius or inside the hub radius by more than 0.02 |
| Fan | 18 blades; tip radius <= 1.99; tip stagger - hub stagger >= 35°; no vertex beyond r = 2.0 |
| Compressor squeeze | first HP compressor rotor height >= 3 x last rotor height |
| Budget | triangles and draw calls under the tier's hard caps (count from geometries; `renderer.info` when WebGL exists) |
| Framing | for the overview and each stop, at 390 x 760, 820 x 900 and 1280 x 800: the projected fit box lies inside the safe rectangle, and fills >= 80% of its limiting dimension; the stop's anchor projects inside the safe rectangle |
| Picking | for each stop, a ray through the projected anchor (from that stop's pose) returns that stop's part; from the overview pose, rays through the projected anchors of stops 0 to 5 and 7 return the right part |
| Cutaway | from the overview pose, a ray towards (-1.0, 0.65, 0) (mid compressor annulus in the section plane) hits no shell proxy before reaching the compressor proxy |
| Explode | after explode, the x-extents of groups gFan, gBooster, gHPC, gComb, gHPT, gLPT, gNozzle do not overlap pairwise, except gBooster with gNacelle |
| Readouts | at th = 1: 15, 50, 600, 1600, 650, 550 °C and 1, 1.5, 40, 38, 1.4, 1 x; at th = 0 every value is lower than at th = 1 (except inlet) and none is NaN |
| Next up | fresh state, profile `new`: first suggestion is level 1 in module A or F; marking it learned changes the suggestion; with all 171 learned the list is empty |
| Data | 13 modules, 171 concepts, every prerequisite id exists, every concept has an analogy |
| Chrome area | stop state at 820 x 900: chrome bounding boxes cover <= 42% of the viewport; at 390 x 760: <= 56% |
| Text size | no element with visible text has a computed font-size under 14 px |
| State machine | scripted walk: overview, Next x 8, Finish, course home, module M, concept m1, mark learned, back to engine: no exceptions, `__jet.state()` matches the expected sequence |

**Tool 3: the debug readout (`?debug=1`).** A small fixed block, top-left under the bar, mono 14 px on `--stage-raise`: tier, fps, triangles, draw calls, state, stop, camera position, target, distance, throttle. It also outlines the safe rectangle (1 px dashed `--accent`) and the projected fit box (1 px solid green) so framing can be checked by eye in any renderer, including the proof renderer and the 2D fallback.

`window.__jet` API: `state()`, `go(stopIndexOrNull)`, `next()`, `prev()`, `explode(bool)`, `heat(bool)`, `throttle(0..1)`, `open('course' | 'm:M' | 'c:m4')`, `close()`, `search(text)`, `report()` (triangles, draw calls, bounding boxes and instance counts per part, per-pose camera data), `selfTest()`.

### 7.4 Acceptance checklist (screenshot each item; fix and re-shoot until every line is true)

Viewports: **phone 390 x 760**, **pane 820 x 900**, **wide 1280 x 800**. Sheet screenshots in both `?theme=light` and `?theme=dark`. For stage screenshots use real WebGL if available, otherwise take each one twice: `?proof=1` and `?nogl=1`.

**A. The engine itself** (2D section + proof render or WebGL)
- [ ] A1. The 2D section is instantly recognisable as a high-bypass turbofan: big fan in a short nacelle, slim core, compressor blades shrinking front to back, combustor ring, turbine growing towards the rear, pointed plug.
- [ ] A2. Overview: the engine spans at least 80% of the safe rectangle's width (`pane`, `wide`) and is centred in it. No part is cropped. Nothing overlaps it except the leader line.
- [ ] A3. Every shell shows visible wall thickness and a painted cut face. No surface looks like a sheet of paper from any acceptance pose.
- [ ] A4. The fan reads as 18 wide, twisted, swept blades with a spinner and spiral. From the stop 1 pose you can see blade twist (root nearly edge-on, tip nearly flat).
- [ ] A5. Stop 2: nine rotor rows are countable, each blade is an aerofoil and not a spike, and the last row is clearly much shorter than the first.
- [ ] A6. Stop 3: the liner sits inside its casing with a gap all round, a fuel nozzle enters the dome in the section plane, and the flame is inside the liner.
- [ ] A7. Stop 4: turbine blades are visibly thicker and more curved than compressor blades; the HP turbine glows more than the LP turbine.
- [ ] A8. The cut reveals layers in steps: cowl cut back further than the casings, with the FADEC visible on the fan case in the band between.
- [ ] A9. Exploded: seven separate modules along one shaft, the fan out in front of the inlet, no interpenetration, everything inside the safe rectangle.
- [ ] A10. (WebGL only) Metal shows soft reflections; the lip is mirror-bright; the combustor and first turbine stage glow and bloom softly; bloom does not wash out the scene at take-off; ribbons run blue outside and blue to white-hot to orange through the core.

**B. First screen and journey**
- [ ] B1. First load ends on the overview with exactly one filled orange button ("Start the journey") and no placeholder text anywhere.
- [ ] B2. Within 30 seconds of pressing it a newcomer has read one real idea (the inlet stop) with a number and an analogy.
- [ ] B3. Each of the eight stops: title, body, analogy in the serif italic, two live readouts, a Try it line, Go deeper link(s), and a Next button naming the next stop. No text clipped, no button label wrapped, nothing under 14 px.
- [ ] B4. The focused part is fully visible inside the safe rectangle at all three viewports for all eight stops, and the caption does not cover it.
- [ ] B5. The rail shows the active node, visited nodes, the temperature curve with its peak label and (on `pane` >= 760 and `wide`) the pressure line with its label. Moving the thrust lever reshapes the curve and changes the readouts.
- [ ] B6. Stop 7 shows rpm readouts and two tinted spools with casings hidden; stop 8 shows thrust setting and fuel flow and frames the FADEC.
- [ ] B7. Finish card appears after stop 8 and its primary button opens a concept card.
- [ ] B8. Returning visitor (tour done): the home card shows "Next up for you" with a real concept.
- [ ] B9. The only labels on the model are the single leader line and ring. Zero floating pills.
- [ ] B10. Phone: the caption sheet's default height leaves the focused part visible above it; the Controls popover works; the rail digits are tappable.

**C. Course**
- [ ] C1. Course home (light and dark, all three viewports): profile switch, one large next-up card, six legs, 13 module rows, nothing cramped or overlapping.
- [ ] C2. Module view: header, engine strip with the right region lit, concept trail grouped by level, higher levels collapsed for "New to this" and open for "Researcher".
- [ ] C3. Concept card: analogy block first, summary, hands-on (when present), builds on, unlocks, sticky footer with Mark as learned between Previous and Next.
- [ ] C4. Marking as learned updates the row tick, the module progress, the Course ring and shows the nudge; reload keeps it.
- [ ] C5. "See it in the engine" from modules T, B, S, K and O lands on the right stop or state with the part lit.
- [ ] C6. `wide`: the sheet docks right, the engine stays live and re-fits into the remaining space with the module's part in focus.
- [ ] C7. A "Go deeper" link from a stop opens the right module.

**D. Search and edge states**
- [ ] D1. "pump" finds the bicycle-pump analogy; "fan" lists the Fan part first; "compresor" (typo) still finds the compressor; "zzzz" shows the helpful empty state with tappable suggestions.
- [ ] D2. `?nogl=1`: the whole journey, throttle, heat view, explode and the course work on the 2D section; the note appears once.
- [ ] D3. `?rm=1`: no automatic motion anywhere; stops change by cross-fade; "Play motion" toggle present.
- [ ] D4. Keyboard only: Tab reaches every control with a visible focus ring; arrows step through stops; Esc backs out level by level; focus is never lost.
- [ ] D5. H = 500 and W = 320 do not break the layout.

**E. Quality gate (from the README; answer each honestly, any "no" means rebuild, not patch)**
- [ ] E1. Teaches something in the first 30 seconds.
- [ ] E2. Every stop has something to do, and it responds.
- [ ] E3. The next step is obvious on every screen: one orange button.
- [ ] E4. A 14-year-old and a PhD student both have a way in: the journey, and the Course button with a profile.
- [ ] E5. Beautiful and calm: one accent, one temperature ramp, no boxes on the stage.
- [ ] E6. Works at 390 px as carefully as on a laptop.
- [ ] E7. Has been seen: every item above has a screenshot.
- [ ] E8. Fully immersive: the engine fills the screen and the lessons sit over it.
- [ ] E9. `__jet.selfTest().pass === true` at all three viewports.
- [ ] E10. You would be proud to show it next to the best learning products in the world. If you hesitate, find the weakest screenshot and rebuild that part first.

When reporting back, state plainly which stage screenshots came from real WebGL and which from the proof renderer, so the learner knows what has and has not been seen by a human eye.
