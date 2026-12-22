# Shape Lab: design spec v1

A 3D playground where a learner reshapes jet-engine parts, recombines them, and watches the physics answer, in the part and in the whole engine.

This spec is for two engineers building in parallel: **A** (3D scene and geometry) and **B** (UI shell, controls, charts, readouts). The physics library is separate; §11.3 states what the UI expects from it. House rules come from `README.md` (style guide and quality gate) and `design/spec.md` §1 to §4 (art direction, tokens, 3D construction). Where this document is silent, those two decide.

Priorities: **P0** = first shippable version, **P1** = needed to pass the quality gate, **P2** = polish. Ship P0 end to end across all four workbenches before starting P1 anywhere.

---

## 1. The one big idea

**"Change one shape. Watch the whole engine answer."**

One engine sits on the night test stand, always running. The learner grabs one part of it, changes its shape, and two things happen at once: the part reacts where they are looking (air peels off a blade, a shock moves, a hot streak grows), and a pulse runs down a small picture of the whole engine to the three numbers that matter: thrust, fuel per thrust, turbine temperature. Every screen in the lab is that sentence with a different part in the learner's hand.

Three consequences for the design:

1. **Local and global are always on screen together.** The part is the hero in 3D; the whole engine is a thin strip and three numbers that never leave. No mode hides one from the other.
2. **Every design is a valid, running engine.** The lab never starts empty and never asks the learner to "build" before something works. They always edit a working engine, so every change has a consequence to read.
3. **Breaking it is allowed and rewarded.** Stall, unstart, blowout and over-temperature are things to find on purpose. The lab names what happened, says why in one sentence, and offers Undo.

### 1.1 The first 30 seconds

First load opens the Blades workbench on the "Airliner fan" preset. The fan wheel fills the stage, turning slowly, cold blue ribbons passing between the blades. One blade (top, in the cut wedge) carries an orange ring handle. There is one control on screen.

| Time | What the learner sees and does | What they learn |
|---|---|---|
| 0 to 5 s | Caption: **"Tilt one blade. The whole engine answers."** Under it, in the serif: *"Think of it like: your hand out of a car window. Tilt it a little and it lifts. Tilt it too far and it just shudders."* Below: one slider, "Blade angle", orange thumb. Bottom: the engine strip and `Thrust 121 kN`. | A fan blade is a wing. |
| 5 to 15 s | They drag the slider (or the ring handle). Every blade on the wheel tilts live. An arrow pair on the top blade shows the air's direction and the blade's direction opening apart. Ribbons start lifting off the blade backs. | The air has to be able to follow the blade. |
| 15 to 22 s | Past the stall angle the ribbons break up, the wheel shudders once, a pulse runs down the engine strip from the fan to the nozzle, and thrust counts down to about 84 kN with a chip: `Fan stalled`. | Stall is local. Its cost is global. |
| 22 to 30 s | Caption swaps: **"That shudder is a stall."** "The air could not follow the blade, so the fan stopped pushing. Thrust fell 31 %." Primary button: **Fix it**. After Fix it: "There is a best angle, and it is narrow. Next: why the tip is tilted more than the root." Primary: **Next: twist**. | There is an optimum; the lab is how you find it. |

Rules for the intro state:
- The numbers quoted in captions are read from the physics result, never hard-coded. The copy uses templates (`{dropPct}`).
- If the learner drags the other way (flatter): "Too flat and the blade barely pushes. Thrust fell {dropPct} %. Now try the other way." No dead end.
- If they do nothing for 8 s the ring handle and slider thumb pulse once (not under reduced motion). No auto-play.
- The dock (desktop) shows the full Blades controls from the start but at 40 % opacity except the Blade angle row, and becomes fully live on first release of the slider. On phone the sheet is at peek with only that slider. Nothing is locked; touching any dimmed control ends the intro.
- `intro` is skipped when a design arrives in the URL hash, when `?intro=0`, or when `prefs.introDone` is set (then the lab restores the last design).

---

## 2. Information architecture

### 2.1 The four workbenches

| Id | Name (same on every screen size) | What is on the bench | Part selector |
|---|---|---|---|
| `blade` | **Blades** | one blade row on its wheel | Fan / Compressor / Turbine |
| `duct` | **Inlet & nozzle** | the two ends of the engine | Inlet / Nozzle |
| `comb` | **Combustor** | one combustor | none |
| `engine` | **Engine** | the whole engine as building blocks | the block tapped (in 3D or on the strip) |

All four edit **one shared design object** (§11.2). The component benches edit one part of it; the Engine bench edits how parts are combined. There is no "export to engine" step.

Two ways in, always both available:
- **Tabs** in the top bar: Blades, Inlet & nozzle, Combustor, Engine.
- **The engine strip** (§2.3): tap the fan, compressor or turbine zone to open Blades on that row; tap inlet or nozzle to open Inlet & nozzle on that end; tap the combustor zone for Combustor; tap the "Engine" end cap for the Engine bench.

Switching workbench is a camera flight along the engine axis to the new part (1,100 ms; cross-fade under reduced motion). The whole-engine readout does not move or blink.

### 2.2 Page states

`intro` -> `explore` (default) with optional overlays: `mission` (a mission card replaces the caption), `compare` (A is pinned), `detail` (an info popover or model card is open), `failed` (physics has no steady answer, §9.2). Only one of mission / detail captions is visible at a time. State lives in `ShapeLab.state.ui` (§11.2).

### 2.3 The engine bar (persistent whole-engine readout)

Bottom of the stage on every workbench. Text over a bottom scrim (`linear-gradient(#0c0f1400, #0c0f14e6)`), no box. Two rows.

**Row 1: the engine strip** (`#sl-strip`, SVG). A side half-section silhouette of the current engine, redrawn from the design: inlet shape (round lip or ramp wedge), fan height (grows with bypass ratio), a gearbox lozenge when geared, one tick per compressor stage, combustor, one tick per turbine stage, nozzle shape (convergent or bell), afterburner tube when fitted. Spools are drawn as 2 px lines under the gas path (1, 2 or 3 lines; LP `#7fb2ff`, IP `#c9ced4`, HP `#ffb14a`, the house spool tints). The gas-path centre line is stroked with the temperature ramp using the live station temperatures. Zones are buttons (min 44 px hit height, invisible padding). The zone being edited has a 2 px `--accent` underline; that is the only orange on the strip.

**Row 2: the readouts** (`#sl-engine-readout`). Always three, in this order:

| Readout | Label | Unit | Plain meaning (info popover) |
|---|---|---|---|
| Thrust | "Thrust" | kN | How hard the engine pushes. |
| TSFC | "Fuel per thrust" | g/(kN s) | Fuel burned each second for each kilonewton. Lower is better. |
| T4 | "Turbine entry" | °C | How hot the gas is when it hits the first turbine blades. |

Then, right-aligned on the same row: the **warnings chip** (`#sl-warn`, hidden when there are none, never shown as "0 warnings"), the **flight condition pill** (`#sl-cond`: "Take-off, sea level" / "Cruise, Mach 0.8, 11 km" / "Supersonic, Mach 2.0, 15 km" / "Custom") and, at desktop width only, a text link **"All engine numbers"** opening the engine numbers card (overall pressure ratio, compressor exit temperature, exhaust temperature, airflow, fuel flow, jet velocities, thermal and propulsive efficiency, shaft speeds).

The flight condition pill opens a popover with three preset chips and three sliders: Altitude 0 to 20 km (step 0.5), Flight speed Mach 0 to 3.0 (step 0.05), Throttle 20 to 100 % (step 1). These are `design.cond`.

Each readout shows value, unit, and a **delta chip**: "+2.1 %" / "-31 %" in mono 14 px. The delta is measured against pinned design A when one is pinned, otherwise against the design as it was when the current drag began (cleared 4 s after release). A delta smaller than 0.1 % is not shown. The chip carries an up or down chevron icon and words in `aria-label` ("down 31 percent"); better/worse is never encoded by colour alone, and thrust up is not always "good", so deltas are `--ink` text, not red and green.

### 2.4 The ripple: how a local change shows up in the whole engine

On every committed `result` (§11.4) where an engine readout moved by 0.1 % or more:

1. **Pulse.** A 2 px warm-white dash runs along the strip's gas-path line from the edited zone to the nozzle (600 ms, `--ease-in-out`). If the edited part is downstream and changes something upstream (a nozzle throat area moving the fan operating point), a second pulse runs upstream first. Under reduced motion: the affected zones' underlines fade in for 1 s instead.
2. **Zone deltas.** Above up to three zones whose own key output changed most, a mono 14 px delta appears for 2.5 s: "PR -0.12", "+38 °C", "-4 % flow". Never more than three; never overlapping (if two neighbours qualify, keep the larger).
3. **Count.** The three readouts count to their new values (600 ms ease-out while not dragging; instant while dragging).
4. **In 3D.** Ribbon temperature colours and hot-section glow downstream of the edited part follow the new station temperatures, so a worse compressor visibly runs a hotter turbine.
5. **Why.** A text link **"Why did this change?"** appears next to the readouts for 8 s after a release. It opens the chain card: at most four lines in gas-path order built from the largest station deltas, in words: "Fan efficiency fell 2.1 points -> the turbine must give 1.8 % more work -> less pressure is left for the nozzle -> thrust fell 1.9 %." Templates live in `sl-data.js`; if `result.chain` is supplied by the physics library it is used verbatim.

While a slider is being dragged the local readouts update every frame. Engine readouts update every frame if the engine evaluation takes under 16 ms; otherwise they dim to 60 % with the word "updating" and refresh 120 ms after the last input. They are never silently stale.

### 2.5 Global actions (top bar)

| Action | Element | Behaviour |
|---|---|---|
| Back to course | `#sl-back` | link to `../../knowledge-tree/index.html` |
| Missions | `#sl-missions-btn` | opens the mission list (§6) |
| Compare | `#sl-compare-btn` | "Pin as A" when nothing is pinned; opens the compare drawer when A exists (§7) |
| Undo / Redo | `#sl-undo`, `#sl-redo` | 50-step history of committed changes; Ctrl/Cmd+Z, Shift+Ctrl/Cmd+Z |
| Share | `#sl-share` | copies the URL with the design in the hash; toast "Link copied. Anyone who opens it gets this exact engine." |
| More | `#sl-more` | menu: Save design, My designs, Level, Reset this part, Reset everything, Play motion (reduced motion only) |

On phone, Undo sits in the sheet header and Compare, Share, Redo move into More.

---

## 3. Layout

Two layout classes, chosen from viewport width `W`: **`dock`** (W >= 900) and **`sheet`** (W < 900). The page never scrolls: `html, body { height: 100dvh; overflow: hidden }`. Only the dock's control list and the sheet body scroll.

The stage (canvas and everything over it) uses the fixed night tokens in both themes. The dock, the sheet, popovers, cards and drawers are **course surfaces** and follow the light/dark theme (sheet tokens, §10.1).

### 3.1 Desktop, 1280 x 800 (`dock`)

```
0                                                    920                 1280
+----------------------------------------------------+-------------------+ 0
| back  Shape Lab   [Blades][Inlet & nozzle][Combustor][Engine]  M C U R S ...| 56  #sl-topbar
+----------------------------------------------------+-------------------+
| #sl-caption (x24 y72 w400)                      |v| | #sl-dock-head  64 |
|                                                 |i| +-------------------+
|                                                 |e| | #sl-controls      |
|            3D stage  #sl-canvas                 |w| | (scrolls)    300+ |
|            safe rect 812 x 488                  | | |                   |
|                                                 |c| +-------------------+
|                                                 |o| | #sl-local    144  |
|                                                 |l| | 2 x 2 readouts    |
+-------------------------------------------------+ | | + model chip      |
| #sl-strip                                 48      | +-------------------+
| Thrust   Fuel per thrust   Turbine entry  68 warn cond | #sl-chart   236 |
+----------------------------------------------------+-------------------+ 800
```

| Region | Id | Position and size | Notes |
|---|---|---|---|
| Top bar | `#sl-topbar` | 0, 0, 1280 x 56 | transparent over a top scrim on the stage side; over the dock it takes `--sheet`. Tabs centred on the stage area. Padding 0 24. |
| Canvas | `#sl-canvas` | 0, 0, 920 x 800 | width is `W - dockW`. `dockW = clamp(320, 28vw, 360)`. |
| Caption | `#sl-caption` | x 24, y 72, max width 400 | intro and mission states: up to 200 px tall. In `explore` it collapses to eyebrow + one line (64 px). |
| View column | `#sl-view` | x 852 to 896, vertically centred in the safe rect | 44 x 44 icon buttons, 12 px gap (§4.6). |
| Engine bar | `#sl-engine` | x 24 to 896, bottom 16, height 128 | strip 48, gap 12, readouts 68. |
| Dock | `#sl-dock` | x 920, y 56, 360 x 744 | solid `--sheet`, 1 px `--s-line` left border, `--shadow-sheet`. |
| Dock head | `#sl-dock-head` | 64 tall | part selector (segmented), preset menu. |
| Controls | `#sl-controls` | flexible, min 280 | basic rows, then "More"; scrolls inside; rows are 56 tall. |
| Local readouts | `#sl-local` | 144 tall, pinned | eyebrow "This part" + model chip (32), 2 x 2 readouts (112). |
| Chart | `#sl-chart` | 236 tall, pinned | chart tabs 36, canvas 328 x 200. Tap the expand icon for a 720 x 480 chart card over the stage. |

Safe rectangle (what the camera fits to, house §2.2): x 24 to 836, y `72 + captionHeight + 16` to 640. With the collapsed caption that is 812 x 488. Recompute on resize, caption height change and dock width change; re-fit the camera over 400 ms.

Reading order in the dock is top to bottom, cause then effect: what I changed, what the part did, the chart that explains it. The whole-engine effect is at the bottom of the stage on the same baseline as the chart, so the eye sweeps one line.

### 3.2 Phone, 390 x 844 (`sheet`)

```
+--------------------------------------+ 0
| <  Shape Lab            missions ... | 48   #sl-topbar
| [Blades][Inlet & nozzle][Combustor][Engine] 44   #sl-tabs
+--------------------------------------+ 92
| caption, 2 lines max           56    |
|                                      |
|        3D stage (safe 366 x 440)     |
|                                  [v] |      #sl-view: one icon button
| strip                          24    |
| Thrust   Fuel/thrust   T entry 52    | 696   #sl-engine (84)
+--------------------------------------+
| ---   grabber                  20    |      #sl-dock as bottom sheet
| Blade angle        38°  ====o==  64  |      hero control (peek)
| [Shape] [Results] [Learn]   undo 44  |
+--------------------------------------+ 844
```

- **Tabs** (`#sl-tabs`): four equal-priority tabs, 44 px tall, 14 px / 600, horizontal padding 8, 4 px gaps, edge margin 12. The four labels must fit 366 px on one line without scrolling (measured width about 336 px in Inter Tight). If a fallback font makes them overflow, reduce padding to 6; never shrink the type, never wrap, never rename.
- **Sheet detents** (`#sl-dock[data-detent]`):

| Detent | Sheet height | Shows | Stage safe rect |
|---|---|---|---|
| `peek` (default) | 164 (148 until the 44 px slider and value targets, D2 2026-12) | grabber, the workbench's hero control, the sheet tabs | 366 x 424 (y 164 to 588) |
| `half` | 440 | the active sheet tab's content, scrolling | 366 x 236 (y 100 to 336); caption hidden, engine bar shows readouts only (52) |
| `full` | 752 (top edge at y 92) | same, more of it | stage hidden; the render loop pauses |

  Drag the grabber, or tap a sheet tab to go from peek to half. Swipe down on the sheet header to step down. The sheet never covers the engine readouts at peek or half.
- **Sheet tabs**: **Shape** (controls: basic, then More), **Results** (the 2 x 2 local readouts with model chip, then the chart with its chart tabs), **Learn** (analogy, level pill, the current mission or the mission list, "Go deeper" links).
- **Focus drag (P1).** While a slider in the sheet is being dragged at `half`, every other row fades to 0 and the sheet background to 35 % opacity over 150 ms, so the model is visible through the sheet; it returns 300 ms after release. The dragged row shows the hero local readout next to its value ("Stall margin 12 %").
- **Engine bar on phone**: values at 22 px mono, labels 14 px ("Thrust", "Fuel/thrust", "T entry"). The warnings chip becomes a 44 x 44 icon button with a count at the right end of the strip row. The flight condition pill moves to the top of the Shape tab.
- **View column** collapses to one "View" icon button (44 x 44) at the right edge of the stage, 8 px above the engine bar; it opens a popover with the same options as labelled rows.
- Widths 600 to 899 use this same layout with the sheet capped at 560 px wide and centred.

### 3.3 Chrome budget

Stage chrome (top bar, caption, view column, engine bar) may cover at most 42 % of the stage area on `dock` and 56 % on `sheet` at peek. The focused part's projected bounding box must lie inside the safe rectangle (assert in `?debug=1`).

---

## 4. The 3D stage, per workbench (engineer A)

Shared rules, all from `design/spec.md` §4: Three.js r147 global build and the listed example scripts from jsDelivr; engine axis along X, air flows -X to +X, Y up, camera on the +Z side; `PerspectiveCamera` fov 30; poses are `{target, az, el, fitW, fitH}` fitted to the safe rectangle with `setViewOffset`; materials, lights, backdrop, floor contact shadow, bloom and tiers as in §4.7 to §4.14 of that spec. Reuse the knowledge tree's material and post code (`knowledge-tree/index.html`) rather than re-deriving it. All geometry and layout code must run without a WebGL context.

**No text on the model.** Names and numbers live in the dock, the caption and the chart. The model carries at most one leader line (from a hovered readout or chart point to its place on the part) and at most one orange thing: the handle of the hero control.

**Rebuild budget.** A slider tick rebuilds only the geometry it touches, in under 6 ms on a mid phone: one blade `BufferGeometry` (re-used by an `InstancedMesh`), one lathe profile, or one canvas texture. No allocations per frame; reuse typed arrays.

### 4.1 Blades

**Geometry.** A full rotor wheel: hub disc and spinner (fan) or drum segment (compressor, turbine), `count` instanced blades, and a casing ring with a 120° wedge cut away from phi = 0° so the top blade is exposed. Tip radius is always 1.0 scene unit (the real diameter is a number in the dock), so framing is stable. Turbine rows add the upstream vane ring (fixed, 0.6 x blade count) and use nickel alloy with emissive glow from the row's gas temperature; fan uses titanium; compressor steel.

Blade loft: 5 span stations (tier low: 3) x 10 chordwise points per side. At each station the section is a circular-arc camber line of turning `camber(span)` with a NACA-65-style thickness of maximum `tc` (hub 1.6 x, tip 0.7 x the mid value), chord `chord x lerp(1, taper, span)`, set at `stagger + twist x (span - 0.5)`. Sections stack on a radial line through mid-chord, offset axially by `tan(sweep) x (r - r_mid)` and tangentially by `tan(lean) x (r - r_mid)`. Hub radius = `hubTip`. Turbine sections use the same recipe with thicker (`tc` x 1.8) rounded-nose profiles.

**Poses.**

| Pose | target | az | el | fitW x fitH | Use |
|---|---|---|---|---|---|
| `wheel` (home) | (0, 0, 0) | 38 | 10 | 2.5 x 2.5 | whole rotor; portrait: az 52 |
| `blade` | (0, (hubTip+1)/2, 0) | 58 | 6 | 1.3 x (1 - hubTip + 0.3) | the top blade, side on |
| `cascade` | (0, r_sel, 0) | 0 | 82 | 1.4 x 0.9 | looking down the blade from the tip: sections and triangles true to shape |

**Overlays.**
- **Ribbons** through the passages near the top blade (24 high / 12 low), coloured by the temperature ramp. Attached flow hugs the suction side. As `incidence` or `diffusion factor` approach their limits, `sepStart` (from physics, 0 to 1 of chord) moves forward and the ribbons leave the surface there, widen and lose 50 % alpha with a noise wobble. Stalled: ribbons break into short pale segments and the wheel gets one 250 ms shudder (2° rock). No red: separation reads as disorder, not as a new colour.
- **Velocity triangle in 3D** at the selected span station (hub, mid or tip; selected in the chart). Three flat arrows lying in the blade-to-blade plane just ahead of the leading edge: air arriving (`#8fd0ff`), blade speed (`#c9ced4`), what the blade feels (`--ink`, warm white), plus a thin arc showing incidence between "what the blade feels" and the blade's nose direction. A second triangle at the trailing edge appears in the `cascade` pose only. Arrow lengths are true to scale against each other. The same colours key the 2D chart, so no legend is needed on the model.
- **Section rings**: three thin rings on the top blade at hub, mid, tip (1 px, `--line`); the selected one is `--ink`.
- **Shock** (when `mrelTip > 1`): a thin additive warm-white sheet standing ahead of the outer part of the passage from the radius where relative Mach passes 1 to the tip; its brightness scales with shock loss.
- **Stress view** (view column toggle, Advanced level): the top blade is vertex-coloured by centrifugal stress over allowable using the temperature ramp (cold blue = lightly loaded, white-hot = at the limit).
- **Handle (P1)**: an orange ring at the top blade's tip trailing edge. Dragging it tangentially changes Blade angle; in `intro` it is the only handle. With More open, a second ring at the hub changes Twist (outlined in `--ink`, turning orange while held).

### 4.2 Inlet & nozzle

**Geometry.** Sectioned on the vertical plane through the axis, upper cut face toward the camera (the house "textbook section come alive"). 240° of the body is kept.
- Inlet, pitot: lathe of a lip profile (lip thickness from `lip`), throat, diffuser of length `ld`, ending at a fan-face ring with a static spinner. Inlet, ramp: a rectangular duct (not a lathe): 1 or 2 hinged ramp plates on the lower wall at `ramp1`, `ramp2`, a cowl lip on the upper wall, a subsonic diffuser to a round fan face; bleed slot at the throat when `bleed > 0`.
- Nozzle, convergent: lathe from a turbine-exit ring through a tail cone to a throat of radius `sqrt(throat)`. Con-di: adds a bell from the throat to exit radius `sqrt(ar) x throat radius` at half-angle `half`. Chevrons: the exit lip is cut into `chev` triangular teeth of depth `chevDepth`, bent 8° into the flow.

**Poses.** Inlet home: target (0, 0.15, 0), az 14, el 9, fit 4.4 x 2.2. Nozzle home: target (1.6, 0, 0), az -14, el 8, fit 6.4 x 2.4 (includes four nozzle diameters of plume). Portrait: az 58 and az -58, fit by height.

**Overlays.**
- **Flow field on the cut plane**: one textured quad per duct (and one for the plume) whose 256 x 64 canvas texture is painted from the quasi-1D `profile` (value along x, constant across the duct, faded at the walls). Field toggle in the view column: **Temperature** (default, house ramp), **Mach** (the Mach ramp, §10.1, with a 1 px white line at Mach 1), **Pressure** (Mach ramp reversed). The field name is shown next to the toggle in text; the chart carries the scale.
- **Shocks**: oblique shocks from each ramp corner and the cowl lip as thin additive warm-white planes at the physics angles; the normal shock as a brighter plane (pitot: a disc) at `shockX`. It slides as engine demand changes: ahead of the lip (spilling), at the throat, swallowed. A shock inside the nozzle bell is drawn the same way.
- **Plume**: a chain of `diamonds.count` additive cells (max 8) behind the exit, spacing and brightness from physics, alternating bright diamond and dim barrel. Under-expanded: the plume boundary bulges outward at the lip. Over-expanded: it pinches inward and the first cell starts at the lip. Perfectly expanded: a straight, even plume with no cells; this state is visibly calm, which is the reward for mission N2. Subsonic jet: a plain fading cone.
- **Ribbons** entering the inlet; spilled ribbons bend around the lip when the mass flow ratio is below 1.
- **Handle (P1)**: nozzle: an orange ring on the exit lip; drag radially to change area ratio. Inlet: an orange ring on the first ramp's hinge end; drag to change ramp angle (pitot: none; the hero is the Flight speed slider).

### 4.3 Combustor

**Geometry.** A 90° sector of the combustor between compressor-exit and turbine-entry rings, sectioned on the vertical plane. Outer and inner cases, diffuser, liner with dome, swirlers and fuel nozzles (`nozzles` instances), primary holes, dilution holes, cooling-slot lines. Annular: one continuous liner. Can-annular: `nozzles` separate cans with transition ducts. Can: a single can on the axis with a reverse-flow casing (the 1940s layout). Liner length scales with `length`. Lean premixed: a wider dome with staged double swirlers and no primary holes. RQL: a waist (necked liner) with a ring of quench jets.

**Poses.** `section` (home): target (0.3, 0.7, 0), az -8, el 14, fit 2.6 x 1.6. `exit`: target (1.1, 0.7, 0), az -72, el 6, fit 2.2 x 2.2 (looking upstream at the exit plane). Portrait: az -40.

**Overlays.**
- **Zones on the cut plane**: the liner interior is painted by gas temperature from the zone model (canvas texture, temperature ramp): rich primary zone, quench or dilution, exit. Flame bodies (house §4.11) sit behind each fuel nozzle, length and brightness from the zone temperatures. Blowout: flames shrink, flicker and go out, and the texture cools to compressor-exit colour.
- **Air split arrows**: three flat ribbons from the diffuser into the dome, the primary or quench holes, and the dilution holes, with width proportional to each air share.
- **Exit plane and hot streaks**: an annular sector disc at the combustor exit textured from `exitPattern` (temperature ramp). One hot lobe behind each fuel nozzle; lobe contrast grows with pattern factor. The first turbine vane ring behind it glows unevenly to match. This is the picture for "pattern factor".
- **NOx hint**: none in 3D (no new colour, no particles). NOx lives in the chart and readout.
- **Handle (P1)**: an orange ring on the liner's aft end; drag axially to change Length.

### 4.4 Engine

**Geometry.** The whole engine, sectioned with the house 144° wedge, assembled from parametric blocks along X: inlet (pitot nacelle lip or ramp box), fan (tip radius from bypass ratio and airflow), gearbox (a ring-gear drum behind the fan when geared), booster / IP compressor / HP compressor (one disc-and-blade row per stage; "centrifugal" swaps the HP compressor for one impeller and a radial diffuser), combustor (layout from the Combustor bench), HP / IP / LP turbines (one row per stage), mixer (lobed, when exhaust is mixed), afterburner tube, nozzle (from the nozzle bench). Bypass duct and nacelle wrap the core when bypass ratio > 0. Blade rows here reuse the Blades bench geometry at tier-low loft with the row's current shape, so a swept fan stays swept in the whole engine. A block's length and radii come from a small table in `sl-scene.js` driven by stage counts and area ratios; exactness is not required, monotonic and believable is.

**Poses.** Home: target at the bounding-box centre, az 22, el 12, fit = bbox length x 1.08 by bbox height x 1.15 (portrait: az 64, el 9). `shafts`: az 4, el 16, static parts fade out, spools tinted with the house spool colours (plus `#c9ced4` for the IP spool); the gearbox is the hero when geared, and fan and LP turbine visibly turn at different speeds (ratio = gear ratio).

**Overlays.** House ribbons (bypass blue, core by temperature), flame, plume with shock cells when the nozzle result has them. A changed block briefly (600 ms) cross-fades from its old geometry. Tapping a block selects it: 2 px `--accent` outline on its strip zone, a single leader line to it, and the dock shows that block's controls with a text link "Open in Blades" (or the matching bench). Warning states show on the block: a stalled compressor's ribbons break up there; an over-temperature turbine blooms white-hot.

### 4.5 Ghost of design A (compare)

When A is pinned, the scene draws A's version of the focused part as a ghost: same geometry, `MeshBasicMaterial` `#f4f1ea` at 14 % opacity plus a 1 px edge outline at 40 %, no depth write. Only parts that differ from B are ghosted. In the Engine bench only blocks whose envelope changed are ghosted.

### 4.6 View column

Icon buttons, top to bottom: **Pose** (cycles the workbench's poses; tooltip names the next one: "Look down the blade"), **Field / overlay** (Blades: Flow, Stress. Inlet & nozzle: Temperature, Mach, Pressure. Combustor: Section, Exit plane. Engine: Flow, Shafts), **Whole engine** (flies out to the Engine pose without leaving the workbench; press again to return), **Reset view** (only when off the home pose). Orbit: drag; zoom: wheel or pinch, clamped to 0.6x to 3x of the pose distance; no pan.

### 4.7 Fallback without WebGL

`?nogl=1`, or no WebGL: `sl-scene.js` swaps in a Canvas2D drawing behind the same API (§11.5): Blades shows the cascade view (three sections, triangles, separation as broken streaklines); Inlet & nozzle and Combustor show the section with the field texture and shocks; Engine shows the strip drawn large. Everything else (controls, charts, readouts, missions) is unchanged. A one-line note in the caption says "Showing the flat view on this device." P0 is the 2D section for each bench; it doubles as the visual test bed.

---

## 5. Controls, readouts and charts per workbench (engineer B)

Controls are generated from data in `sl-data.js` (§11.6); the tables below are that data. Every control row has: label, live value with unit (tap the value to type an exact number), the slider, and an info button opening its detail popover (§8.2). The one-line meaning is the row's `title` and the first line of the popover; it is not printed under every slider (too noisy). **Basic** controls are always visible (at most 6 per part). **More** reveals the rest in named groups, one group open at a time, so no more than about 15 items are in view. Level filter: Beginner shows only controls marked B.

Segmented choices are radio groups. Ranges are the UI limits; the physics model's trusted range may be narrower and is enforced by the honesty system (§8), not by clamping the slider.

### 5.1 Blades

Part selector: Fan / Compressor / Turbine (`ui.part`). Defaults are given as fan / compressor / turbine where they differ.

| Control (path under `rows.<part>`) | Range | Default | Step | Meaning | Group | Level |
|---|---|---|---|---|---|---|
| Blade angle (`stagger`), hero | 10 to 70° | 46 / 38 / 52 | 1 | How far the blade is tilted away from straight ahead. | Basic | B |
| Blade bend (`camber`) | 0 to 60° (turbine 40 to 120°) | 24 / 30 / 88 | 1 | How much the blade curves, so how hard it turns the air. | Basic | B |
| Twist, root to tip (`twist`) | 0 to 55° | 34 / 18 / 22 | 1 | How much more the tip is tilted than the root. | Basic | B |
| Number of blades (`count`) | 12 to 40 / 20 to 90 / 30 to 110 | 20 / 56 / 68 | 1 | More blades share the work, but block and rub more air. | Basic | B |
| Speed (`rig.speed`) | 40 to 115 % | 100 | 1 | How fast the wheel spins. Shown with rpm and tip speed in m/s. | Basic, "Test rig" | B |
| Airflow (`rig.flow`) | 60 to 110 % | 100 | 1 | How much air is let through. Less air at the same speed means a steeper bite. | Basic, "Test rig" | I |
| Blade width (`chord`) | 20 to 80 % of span | 45 / 60 / 70 | 1 | Chord: how long the blade is front to back. | More: Shape | I |
| Taper (`taper`) | 0.6 to 1.4 | 0.9 | 0.05 | Tip width compared with root width. | More: Shape | A |
| Thickness (`tc`) | 3 to 14 % | 5 / 7 / 12 | 0.5 | How fat the blade section is. | More: Shape | I |
| Sweep (`sweep`) | -20 to 35° | 12 / 0 / 0 | 1 | Leaning the blade back like a jet's wing, to soften shocks. | More: Shape | A |
| Lean (`lean`) | -15 to 15° | 0 | 1 | Tilting the blade sideways, to steer flow off the walls. | More: Shape | G |
| Hub size (`hubTip`) | 0.25 to 0.85 | 0.30 / 0.70 / 0.82 | 0.01 | Hub radius divided by tip radius. | More: Wheel | I |
| Tip gap (`clearance`) | 0.2 to 3 % of span | 0.8 | 0.1 | The leak path over the blade tip. | More: Wheel | A |
| Design tip speed (`tipSpeed`) | 250 to 520 m/s | 440 / 380 / 420 | 5 | How fast the tip moves at 100 % speed. | More: Wheel | A |
| Material (`material`) | Titanium / Nickel alloy / Composite / Aluminium | Ti / Ti / Ni | | What the blade is made of (sets the stress limit). | More: Wheel | I |

Test rig behaviour: Speed and Airflow start **linked** to the engine's operating point at the current flight condition. Moving either unlinks them (a link icon button "Back to the engine's operating point" appears in the group header). While unlinked the local readouts follow the rig; the engine bar keeps showing the blade as installed and says so in one line under the strip: "Rig test. Engine numbers show this blade at the engine's own operating point."

Local readouts (2 x 2): **Pressure ratio**, **Efficiency** (%), **Stall margin** (%), **Tip Mach** (relative). Turbine: Work (loading), Efficiency, Exit swirl, Blade stress margin.

Charts (tabs):
1. **Triangles** (default). Three velocity triangles side by side for hub, mid, tip; tap one to select the span station (drives the 3D arrows). Colours as in §4.1. Under each: incidence in degrees with a 3-state word (good / steep / stalled). Beginner label for the tab: "What the blade feels".
2. **Along the blade**. Span (y) against incidence, diffusion factor and relative Mach (x, three small-multiple columns), each with its limit drawn as a hatched band. Level I and up.
3. **Map**. Pressure ratio against airflow: speed lines, the stall line, the engine's working line, the current point as an orange dot, A as a hollow dot. Dragging Airflow slides the dot along its speed line toward the stall line.
4. **Stress** (level A and up). Centrifugal root stress as a bar against the material's allowable at temperature; a second bar for the tip-speed limit.

"All numbers" (text link under the chart) opens a table: flow coefficient, loading coefficient, reaction, de Haller number, diffusion factor at three stations, solidity, aspect ratio, shock loss, tip loss, each with its model state (§8).

### 5.2 Inlet & nozzle

Part selector: Inlet / Nozzle. Flight speed and Throttle are `design.cond` (the same values as the flight condition pill), surfaced here because they drive everything on this bench.

**Inlet** (path under `inlet`)

| Control | Range | Default | Step | Meaning | Group | Level |
|---|---|---|---|---|---|---|
| Type (`type`) | Pitot / One ramp / Two ramps | Pitot | | An open mouth, or wedges that slow supersonic air in steps. | Basic | B |
| Flight speed (`cond.M`), hero | Mach 0 to 3.0 | 0.8 | 0.05 | How fast the aircraft flies, as a multiple of the speed of sound. | Basic | B |
| Ramp angle (`ramp1`) | 0 to 25° | 10 | 0.5 | How sharply the first wedge turns the air. Ramp types only. | Basic | I |
| Throat size (`throat`) | 60 to 100 % of the mouth | 80 | 1 | How hard the inlet squeezes the air before the engine. | Basic | I |
| Engine demand (`demand`) | 60 to 110 % | 100 | 1 | How much air the engine is asking for. Moves the shock. | Basic | I |
| Second ramp angle (`ramp2`) | 0 to 20° | 12 | 0.5 | The second wedge. Two ramps only. | More: Shape | A |
| Lip (`lip`) | 1 (sharp) to 8 % (blunt) | 3 | 0.5 | Sharp lips suit supersonic flight; blunt lips suit take-off. | More: Shape | A |
| Diffuser length (`ld`) | 0.5 to 4 diameters | 1.5 | 0.1 | Room to slow the air gently before the fan. | More: Shape | A |
| Bleed (`bleed`) | 0 to 8 % | 0 | 0.5 | Air thrown away at the throat to keep the shock steady. | More: Shape | G |

Local readouts: **Pressure kept** (recovery, %), **Air captured** (mass flow ratio, %), **Shock** (word: "Outside, spilling" / "At the throat" / "Swallowed" / "None"), **Spill drag** (kN). Charts: **Along the duct** (Mach and total pressure against x, shocks as vertical steps, default); **Recovery against flight Mach** (this inlet's curve, the military-standard reference curve dashed, current point); **Shock angles** (level A: turning angle against shock angle for the current Mach, ramp points marked, detachment limit hatched).

**Nozzle** (path under `nozzle`)

| Control | Range | Default | Step | Meaning | Group | Level |
|---|---|---|---|---|---|---|
| Type (`type`) | Convergent / Con-di | Convergent | | A simple squeeze, or squeeze then flare (convergent-divergent). | Basic | B |
| Exit size (`ar`), hero | 1.00 to 6.00 x throat | 1.6 (con-di) | 0.02 | Exit area divided by throat area. Con-di only. | Basic | B |
| Throttle (`cond.throttle`) | 20 to 100 % | 100 | 1 | Sets the pressure pushing gas through the nozzle. | Basic | B |
| Flight speed (`cond.M`) | Mach 0 to 3.0 | 0.8 | 0.05 | With altitude, sets the outside pressure the jet meets. | Basic | B |
| Altitude (`cond.alt`) | 0 to 20 km | 11 | 0.5 | Higher means thinner air outside the jet. | Basic | B |
| Throat size (`throat`) | 70 to 130 % of design | 100 | 1 | The narrowest point. It sets how much gas the engine can pass. | Basic | I |
| Flare angle (`half`) | 2 to 25° | 10 | 1 | How fast the bell opens. Steep is short and light but wastes thrust sideways. | More: Shape | A |
| Chevrons (`chev`) | 0 to 24 | 0 | 2 | Saw teeth on the lip that mix the jet sooner and quieten it. | More: Noise | I |
| Chevron depth (`chevDepth`) | 0 to 20 % | 10 | 1 | How far the teeth dip into the jet. | More: Noise | A |

Local readouts: **Exit Mach**, **Thrust coefficient** (% of ideal), **Expansion** (word: "Over-expanded" / "Perfectly expanded" / "Under-expanded" / "Shock inside" / "Not choked"), **Jet noise** (dB relative to the preset, labelled "hint"). Charts: **Along the nozzle** (Mach and pressure against x with the outside pressure as a horizontal line; the exit pressure meeting that line is "perfectly expanded"; default); **Thrust against exit size** (thrust coefficient against area ratio at the current pressure ratio, current point, peak marked: the learner sees they are hunting a summit); **Area rule** (level A: A/A* against Mach, both branches).

### 5.3 Combustor

Path under `comb`.

| Control | Range | Default | Step | Meaning | Group | Level |
|---|---|---|---|---|---|---|
| Layout (`layout`) | Annular / Can-annular / Can | Annular | | One ring of flame, a ring of separate cans, or a single can. | Basic | B |
| Burn strategy (`strategy`) | Conventional / Rich-quench-lean / Lean premixed | Conventional | | Where and how the fuel meets its air. | Basic | I |
| Front air share (`primaryAir`), hero | 15 to 60 % | 30 | 1 | How much of the air goes in at the front with the fuel. Sets rich or lean. | Basic | B |
| Length (`length`) | 1.5 to 5 x dome height | 2.5 | 0.1 | Longer gives time to finish burning, and more wall to cool. | Basic | B |
| Liner pressure drop (`dp`) | 2 to 8 % | 4.5 | 0.1 | The pressure spent on stirring air into the flame. | Basic | I |
| Fuel nozzles (`nozzles`) | 8 to 30 (cans: 6 to 14; Can: 1) | 18 | 1 | How many points the fuel is sprayed from. | Basic | B |
| Wall cooling air (`coolAir`) | 10 to 45 % | 30 | 1 | Air kept back to protect the liner. | More: Air | I |
| Swirl (`swirl`) | 0.4 to 1.2 | 0.8 | 0.05 | How hard the incoming air spins. Spin anchors the flame. | More: Air | A |
| Fuel (`fuel`) | Jet A / 50 % SAF blend / Hydrogen | Jet A | | What is burned. | More: Fuel | I |
| Test rig: inlet pressure (`rig.p3`) | 3 to 50 bar | linked | 0.5 | Unlinks from the engine to test this combustor alone. | More: Test rig | A |
| Test rig: inlet temperature (`rig.t3`) | 150 to 700 °C | linked | 5 | As above. | More: Test rig | A |
| Test rig: fuel-air ratio (`rig.far`) | 0.005 to 0.035 | linked | 0.0005 | As above. Low values find lean blowout. | More: Test rig | A |

Local readouts: **Burned** (combustion efficiency, %), **Hot streaks** (pattern factor), **NOx** (g per kg fuel), **Blowout margin** (%). Charts: **Flame map** (default): gas temperature (y) against mixture strength (equivalence ratio, x; Beginner axis ends read "lean" and "rich"), hatched bands for the soot region (rich, cooler), the NOx region (hot, near the chemically exact mixture) and the blowout limit (lean), with one dot per zone (front, quench, dilution, exit) joined by the path the gas takes. The learner steers the path around the NOx peak. **Exit pattern**: the unrolled exit plane (angle around the engine against height) as a heat map with the pattern factor and the peak marked; A dashed. **Stability loop** (level A): mixture strength against loading, the stable loop, the current point.

### 5.4 Engine

Path under `arch` (and whole-part swaps under `inlet.type`, `nozzle.type`).

| Control | Range | Default | Step | Meaning | Group | Level |
|---|---|---|---|---|---|---|
| Starting point (`preset`) | preset menu (§5.5) | Airliner turbofan | | A known engine to change. | Basic | B |
| Bypass ratio (`bpr`), hero | 0 to 15 | 5.5 | 0.1 | Air going around the core for each part going through it. 0 is a turbojet. | Basic | B |
| Pressure ratio (`opr`) | 5 to 60 | 30 | 0.5 | How hard the compressors squeeze the air in total. | Basic | B |
| Turbine entry temperature (`t4`) | 900 to 1,750 °C | 1,400 | 10 | How hot the gas is allowed to be leaving the combustor. | Basic | B |
| Spools (`spools`) | 1 / 2 / 3 | 2 | | How many independent shafts. | Basic | B |
| Fan drive (`geared`, `gearRatio`) | Direct / Geared; ratio 2.0 to 4.5 | Direct; 3.0 | 0.1 | A gearbox lets the fan turn slowly while its turbine turns fast. | Basic | I |
| Exhaust (`exhaust`) | Separate / Mixed | Separate | | Two jets, or core and bypass blended into one. | Basic | I |
| Fan pressure ratio (`fpr`, `fprAuto`) | 1.2 to 4.0; "Best for this bypass" toggle on | auto | 0.01 | How hard the fan squeezes the bypass air. | More: Compressors | I |
| Booster stages (`stages.lpc`) | 0 to 6 | 3 | 1 | Low-pressure compressor stages behind the fan. | More: Compressors | I |
| IP compressor stages (`stages.ipc`) | 0 to 8 (3 spools only) | 0 | 1 | Middle-shaft compressor stages. | More: Compressors | A |
| HP compressor (`hpcType`, `stages.hpc`) | Axial 3 to 14 stages / Centrifugal | Axial, 9 | 1 | Many small steps, or one big fling outward. | More: Compressors | I |
| HP / IP / LP turbine stages (`stages.hpt`, `.ipt`, `.lpt`) | 1 to 2 / 0 to 2 / 1 to 7 | 1 / 0 / 4 | 1 | Stages sharing each turbine's work. | More: Turbines | I |
| Cooling air (`cooling`) | 0 to 30 % | 18 | 1 | Compressor air diverted to keep the turbine alive. | More: Turbines | A |
| Inlet (`inlet.type`) | Pitot / One ramp / Two ramps | Pitot | | Swap the front end. | More: Ends | I |
| Nozzle (`nozzle.type`) | Convergent / Con-di | Convergent | | Swap the back end. | More: Ends | I |
| Afterburner (`afterburner`, `abT`) | Off / On; 1,300 to 1,900 °C | Off | 20 | Burn more fuel in the exhaust for a burst of thrust. | More: Ends | I |
| Size (`flow`) | 20 to 1,500 kg/s | 400 | 5 | Air swallowed each second at take-off. | More: Size & technology | I |
| Technology year (`tech`) | 1945 / 1970 / 2000 / 2025 | 2000 | | Sets component efficiencies and how hot the metal may run. | More: Size & technology | B |

Combination rules (enforced by disabling with a reason, never silently): 3 spools enables IP rows and sets `ipt` to at least 1; Geared needs a fan (bypass > 0); Mixed needs bypass > 0; Afterburner forces a con-di or variable nozzle suggestion ("An afterburner needs a bigger throat. Open the nozzle?" as an inline action, not automatic); bypass 0 hides fan controls and draws a turbojet. Any type can take any inlet and nozzle: a ramp inlet and con-di nozzle on a bypass-8 turbofan is allowed, and the result tells the story.

Local readouts: with nothing selected, **Overall efficiency** (%), **Jet speed** (m/s), **Airflow** (kg/s), **Fan diameter** (m). With a block selected: that block's four readouts from its own bench.

Charts: **Along the engine** (default): temperature and pressure against station, the house rail chart, A dashed. **Design space**: thrust (x) against fuel per thrust (y, lower is better, axis inverted so "better" is up and right); every committed design this session is a faint dot (max 200), the current one orange, A hollow, presets as labelled grey rings. The learner sees their own search path. Tap a past dot to restore it (with Undo). **Where the fuel goes**: one stacked bar of fuel power split into thrust work, wasted jet motion, and wasted heat. **T-s diagram** (level A).

### 5.5 Presets

Generic names only. Real engines appear only in the description line as "about like a ...-class".

| Engine preset | Description line |
|---|---|
| Airliner turbofan | Two spools, bypass 5.5. About like a CFM56-class engine. |
| Geared airliner turbofan | Geared fan, bypass 12. About like a PW1100G-class engine. |
| Big twin three-spool | Three spools, bypass 9, very high pressure ratio. About like a Trent-class engine. |
| Business-jet turbofan | Small two-spool, bypass 4, centrifugal last stage. |
| Fighter turbofan with afterburner | Bypass 0.4, mixed exhaust, con-di nozzle. About like an F100-class engine. |
| Supersonic turbojet | No bypass, two-ramp inlet, con-di nozzle, cruise at Mach 2. About like an Olympus 593-class engine. |
| 1940s centrifugal turbojet | One spool, one impeller, separate cans, 1945 technology. About like a Derwent-class engine. |

Component presets (in each bench's dock head): Blades: Airliner fan, Fighter fan, Geared slow fan, HP compressor stage, HP turbine stage, 1940s-style blade (untwisted, thick). Inlet: Airliner pitot, Mach 2 two-ramp. Nozzle: Airliner convergent, Fighter con-di, Chevron nozzle. Combustor: Modern annular rich-quench-lean, Lean premixed, 1940s can.

Applying a preset is one undoable change and triggers the ripple.

---

## 6. Missions

Missions are how the lab says "next". Each is a goal with a live check, not a quiz. The mission card replaces the caption (desktop) or sits at the top of the Learn tab with a one-line strip over the stage (phone).

Card anatomy: level pill, title, one-sentence goal, a **live progress line** (the checked quantity with a bar toward the target, updating as they drag), a "Hint" text link (reveals up to two hints, one at a time), and on success: a tick, the lesson in one or two sentences, the analogy line, a "Go deeper" link to the knowledge-tree concept, and the primary button **Next mission**. Success is detected on a committed result that holds for 600 ms; the design at success is saved as "Mission: {title}". No timers, no scores, no failure state; missions can be left at any time.

**Predict first (P1).** Missions marked P ask one question before unlocking the controls: "Before you move it: will thrust go up, go down, or stay about the same?" (three outlined buttons). After the learner's first change the card says whether the prediction held and why. Wrong predictions are where the learning is; the copy says so kindly.

| Id | Bench | Level | Title and goal | Check (on `result`) | Lesson on success |
|---|---|---|---|---|---|
| B1 | Blades | B | **Make the fan stall.** Then bring it back. | `parts.fan.stalled` true, then false again | Stall is the air refusing to follow the blade. |
| B2 | Blades | B, P | **Why blades twist.** Set Twist to 0, read hub and tip, then find the twist where all three stations are "good". | incidence within ±3° at hub, mid, tip | The tip moves faster than the root, so it meets the air at a different angle. |
| B3 | Blades | I | **Fewer blades, same push.** Cut the blade count by 20 % and keep pressure ratio within 2 % and stall margin above 10 %. | count <= 0.8 x start, PR and margin as stated | Solidity trades weight and drag against loading. |
| B4 | Blades | A | **Tame the tip shock.** Bring the tip Mach's shock loss under 2 % at 100 % speed without losing more than 1 % airflow. | `shockLoss < 0.02`, flow | Sweep and thin tips, the same trick as a swept wing. |
| N1 | Inlet & nozzle | B, P | **Choke it.** Raise Throttle until the Mach number at the throat stops rising. | nozzle `choked` true | A crowd at a gate: past a point, pushing harder does not get more through. |
| N2 | Inlet & nozzle | I | **Perfect expansion at Mach 2.** Find the exit size where the shock diamonds vanish. | flight Mach 2 ± 0.05, `|pe_pa - 1| < 0.03` | The best nozzle lets the jet leave at exactly outside pressure. |
| N3 | Inlet & nozzle | I | **Swallow the shock.** At Mach 2 with a pitot inlet, read the pressure kept. Now beat it by 15 points. | recovery >= pitot value + 0.15 | Several weak shocks waste less than one strong one. |
| N4 | Inlet & nozzle | A | **Quieter for free?** Cut jet noise by 3 dB and lose less than 0.5 % thrust. | noise delta, thrust delta | Chevrons trade a sliver of thrust for mixing. |
| C1 | Combustor | B | **Blow it out.** Lean the flame until it goes out, then find the margin that keeps it lit. | `blownOut` true, then margin >= 20 % | A flame needs its recipe within limits, like any fire. |
| C2 | Combustor | I, P | **Cut NOx by 30 %** without dropping efficiency below 99.5 %. | NOx <= 0.7 x start, eta | NOx is made where it is hottest and longest. Avoid the middle of the flame map. |
| C3 | Combustor | A | **Smooth the hot streaks.** Get the pattern factor under 0.25 with no more than 5 % pressure drop. | `pf < 0.25`, `dp <= 5` | Mixing costs pressure; the turbine pays for streaks in life. |
| E1 | Engine | B, P | **The big-fan effect.** Take bypass ratio from 1 to 10 at fixed thrust-class and watch fuel per thrust. | `bpr >= 10`, TSFC down >= 15 % vs start | Rowing: many slow strokes with a big oar beat frantic splashing. |
| E2 | Engine | I | **Why gear the fan.** At bypass 12, compare Direct and Geared: get the LP turbine under 4 stages. | geared, `stages.lpt <= 3`, no LP loading warning | The fan wants slow, the turbine wants fast. A gearbox lets both win. |
| E3 | Engine | I | **Go supersonic.** Make an engine that gives positive net thrust at Mach 2 and 15 km with no warnings. | cond, `thrust > 0`, warnings empty | Why fast engines have low bypass, ramp inlets and con-di nozzles. |
| E4 | Engine | A | **1945 to 2025.** Start from the 1940s turbojet; halve fuel per thrust changing at most five controls. | TSFC <= 0.5 x start, changed paths <= 5 | Eighty years of progress is mostly pressure ratio, temperature and bypass. |
| E5 | Engine | G | **Beat the preset.** Lower cruise fuel per thrust of the Airliner turbofan by 5 % with every warning clear. | TSFC, warnings | Every gain costs margin somewhere. Find where. |

Order of suggestion ("next up"): the first incomplete mission of the current bench at or below the learner's level, else the next bench in tab order. After the last one: "You have run out of our missions. Set your own: pin a design and try to beat it." Completed ids persist (§7.3).

---

## 7. Compare, save, share, reset

### 7.1 A/B compare

- **Pin as A** stores a deep copy of the current design and its result as `state.pinned`. A pill "A pinned" appears in the top bar with a close icon.
- While pinned: every readout's delta chip is "vs A" (sticky, not timed); charts draw A dashed or hollow; the scene ghosts A (§4.5); a changed control shows a small tick on its track at A's value (tap it to return that control to A).
- **Compare drawer** (`#sl-compare`): desktop: slides over the dock, same width; phone: full sheet. Contents: two columns A and B with a "Swap" icon button; **What changed** (only the controls that differ, in plain labels, A value and B value); **What it did** (engine readouts, then the current part's readouts, each with A, B, delta); the warnings each has; and three actions: "Keep B" (clears A), "Go back to A" (restores A, undoable), "Pin B as the new A".
- Pinned A survives workbench switches and reloads (stored), and is not part of the share link unless "Include A" is ticked in the share popover (then both are encoded).

### 7.2 URL hash

Human-readable, diff-from-preset, order-independent:

```
#w=blade&part=fan&p=airliner&d=rows.fan.stagger:52,rows.fan.count:18,arch.bpr:8.5&cond=11000,0.8,0,1&m=B2
```

`w` workbench, `part` part selector, `p` engine preset id, `d` comma list of `path:value` for every leaf that differs from the preset (numbers trimmed to their step precision; enums as ids), `cond` = altitude m, Mach, ISA offset K, throttle 0 to 1, `m` active mission, `a` (optional) the same `p` + `d` syntax for pinned A, URL-encoded. Unknown paths are ignored; out-of-range values are clamped and a toast says "This link was made for a newer or different lab; {n} settings were adjusted." The hash is rewritten with `history.replaceState` 400 ms after each commit. Test switches from `design/spec.md` §7.2 (`nogl`, `tier`, `theme`, `rm`, `debug`, `intro`) are honoured from `location.search` or the hash.

### 7.3 localStorage

Prefix `jea.shapeLab.v1.`:

| Key | Value |
|---|---|
| `current` | `{design, ui: {workbench, part}, pinned}` written 400 ms after each commit |
| `saved` | array (max 30) of `{id, name, when, hash, thrust, tsfc}`; "My designs" lists them with name, bench glyph, the two numbers, Open and Delete |
| `missions` | `{done: [ids], predicted: {id: choice}}` |
| `prefs` | `{level, introDone, hintsSeen: [], motion}` |

Storage failures are silent for `current` and show "Could not save on this device. Use Share to keep the link." for explicit saves.

### 7.4 Reset

- **Reset this part**: returns the current part's sub-object to the active preset's values.
- **Reset everything**: returns to the active preset, default flight condition, clears A.
- No confirmation dialog. Both are one undoable step and show a toast for 6 s: "Reset. Undo".

---

## 8. The honesty system

The lab runs fast reduced-order models. The learner must always be able to find out what a number is worth, and must be told when they have pushed a model past what it knows, without a page of caveats.

### 8.1 Four layers, quietest first

1. **Honest formatting, always.** Correlation outputs are shown to at most 3 significant figures; efficiencies to 0.1 point; NOx, noise and stress to 2 figures. Noise is labelled "hint" and given only as a change in dB, never an absolute level. Nothing implies more precision than the model has.
2. **The model chip.** One per readout group: in the "This part" header and at the end of the engine readout row. An outlined pill, 26 px tall, 14 px text: "Model: meanline". It opens the **model card** (§8.3). It is the only always-visible honesty element.
3. **Range states per number.** The physics result marks each output `ok`, `edge` or `out` (§11.3).
   - `ok`: plain.
   - `edge`: the value gets a dotted underline and the group's model chip gains a small amber dot. Tapping the value's info shows the reason in one sentence ("Tip Mach 1.52 is near the top of the range this loss model was fitted on.").
   - `out`: the value is prefixed with "≈", drawn in `--s-ink-2`, and the chip reads "Model: outside range" with the amber dot. One line appears under the readouts: "Past what this model can trust: {reason}. Treat the trend as a guess." Charts hatch the untrusted region. The number is still shown; hiding it would teach less.
4. **Warnings.** The warnings chip in the engine bar opens a list. Two kinds, with different icons and never mixed up:
   - **The engine says no** (triangle icon): a physical limit. Stall or surge, turbine over temperature, blade stress over the material limit, inlet unstart or buzz, flame blowout, nozzle shock inside the bell, turbine cannot drive its compressor. Each has a title, one sentence of why, the part (tapping jumps to its bench) and one suggested fix ("Try: more twist, or less Airflow restriction").
   - **The model is unsure** (dashed circle icon): an `out` range state promoted to the list so it is not missed.
   Amber `--warn` is used for both icons and the dot; the meaning is in the icon and words. At most the top 5 are listed, physical first, then "and {n} more".

### 8.2 Detail popover (rigour one tap away)

Every control and every readout has an info button (44 px hit area). The popover (desktop: 360 px wide, anchored; phone: half sheet) has this fixed order, each block hidden when above the learner's level unless "Show the maths" is tapped:

1. Plain meaning (one line). 2. *Think of it like:* (serif). 3. **In a real engine**: a typical number with "about" ("An airliner fan has about 18 to 24 blades."). 4. **The maths** (level I and up): the definition or equation with each symbol named in words. 5. **How the lab works it out**: which model, and this number's range state and reason. 6. **Go deeper**: links to knowledge-tree concepts (for example `m1`, `m4`, `i4`, `b8`, `a11`).

### 8.3 Model cards

One card per model, opened from the chip. Fixed structure: **What it is** (one sentence), **What it assumes** (3 bullets max), **What it leaves out** (3 bullets max), **Trust it for** / **Do not trust it for** (one line each), **Valid range** (small table of inputs with the trusted range and the current value, out-of-range rows marked), **Go deeper** links. Text comes from `result.models[...]` when the physics library provides it, else from these defaults in `sl-data.js`:

| Chip | What it is | Leaves out | Trust it for |
|---|---|---|---|
| Model: meanline (Blades) | Velocity triangles at three radii with standard loss and stall correlations. | 3D flow and secondary flows; unsteady stall; real shock structure. | Trends with angle, count, speed. Efficiency within about 2 points near design. |
| Model: quasi-1D (Inlet & nozzle) | Flow that varies only along the duct, with ideal-gas shock relations. | Boundary layers and separation; 3D shock structure; real plume mixing. Noise is a scaling-law hint. | Shock positions, expansion state, thrust coefficient within about 1 to 2 %. |
| Model: zones + correlations (Combustor) | A few stirred zones with fitted emissions and stability correlations. | Detailed chemistry, sprays, turbulence, acoustics. | Directions and rough size of change. NOx within about a factor of 1.5. |
| Model: 0-D cycle (Engine bar, Engine) | Energy and mass balance station by station, matched to fixed nozzles and turbines. | Component maps (unless supplied by the benches), transients, installation drag, weight. | Thrust and fuel trends; absolute values within about 5 %. |

---

## 9. States and edge cases

### 9.1 Nothing is shown empty

- Every bench opens on a working preset with all four local readouts, the default chart and the engine bar populated on the first frame after physics returns. Until then (target under 300 ms) the stage shows the model untextured-by-results and readouts show the preset's stored numbers, not dashes.
- A control that does not apply (Ramp angle on a pitot inlet) is removed from the list, not disabled. A control disabled by a combination rule stays visible with its reason as the row's second line.
- A chart that does not apply to the current part is not in the tab list.
- The warnings chip, delta chips, the A pill, "Why did this change?" and the rig note exist only when they have content.
- If the physics library lacks a field, its readout row or chart is not rendered (the adapter reports capabilities, §11.3); a 2 x 2 group may become 1 x 3. Never "n/a".

### 9.2 Failed (no steady answer)

When `result.ok` is false (for example the turbine cannot drive the compressor, or the solver did not converge):
- The stage: rotors spin down over 1.5 s, flame goes out, ribbons slow and turn cold. Under reduced motion: one cross-fade.
- Engine readouts keep the last good values at 60 % opacity under the heading "Last running design". The caption becomes: **"This engine will not run."** + `result.fail.text` in one sentence ("The turbines cannot take enough energy from 950 °C gas to drive a 45:1 compressor.") + primary button **Undo last change** and a text link "Show me what to fix" (opens the warnings list).
- Controls stay live; any change that produces a running engine leaves the state.
- If physics throws, treat it the same with the text "The model could not find a steady answer here." and log to console; never a blank panel.

### 9.3 Other edge states

| Case | Behaviour |
|---|---|
| Typed value out of range | clamps, row shakes 4 px once (not under reduced motion), helper line "Between {min} and {max}". |
| Very wide or tall designs (bypass 15, 14 stages) | camera re-fits to the bounding box; strip rescales; fan never clips the safe rect. |
| Phone landscape (H < 500) | `sheet` layout with the sheet docked right at 300 px wide, full height; tabs stay on top. |
| Slow device | scene steps down a tier (house §4.14); ribbons and plume cells halve; charts redraw at most 30 fps. |
| Reduced motion | house §5.5: no flights, spins, ribbons motion, pulses or shudder; ripple by fade; render on demand; "Play motion" in More. |
| Tab hidden or sheet at full | render loop stops. |
| Fonts or CDN late | system fallbacks; if `THREE` is missing after 6 s, the 2D fallback (§4.7). |
| Hash from an unknown version | load what parses, toast as in §7.2. |

---

## 10. Visual system

### 10.1 Colour

Reuse `design/spec.md` §3.1 tokens unchanged: stage tokens (`--stage`, `--stage-glow`, `--stage-raise`, `--ink`, `--ink-2`, `--ink-3`, `--line`, `--accent` `#ff4f00`, `--accent-text`, `--on-accent`), sheet tokens for light and dark (`--sheet`, `--surface`, `--tile`, `--s-ink`, `--s-ink-2`, `--s-ink-3`, `--s-line`, `--s-accent-text`), and the temperature ramp (cold air `#3f9cff` to white-hot `#fff1d6`) as a 256 x 1 texture and a canvas gradient.

Additions for the lab (three, and no more):

| Token | Value | Use |
|---|---|---|
| `--warn` | `#ffb14a` on the stage and dark sheet; `#a45a00` on the light sheet | warning icons, the amber dot, hatched limit bands. Always with an icon or words. |
| Mach ramp | `#16222e` (M 0) -> `#3f7f8f` (M 1) -> `#9fd6dc` (M 2) -> `#f4f1ea` (M 3+) | the Mach and Pressure fields only; Mach 1 marked by a 1 px white line |
| `--ghost` | `#f4f1ea` at 14 % fill, 40 % line | design A in 3D and charts (dashed, hollow) |

Colour meanings, lab-wide: orange = the thing in your hand or the one primary action; temperature ramp = how hot; warm white = flow direction arrows, shocks, and B's chart lines; ghost = A; amber = attention. Chart series are told apart by line style and direct labels at the line ends, not by extra hues. On the light sheet, chart ink is `--s-ink`, grid `--s-line`, the current point `--accent` with a 2 px `--surface` halo.

Contrast: all text meets 4.5:1 on its surface (the house tokens already do; `--warn` light value is 5.3:1 on `--sheet`). Non-text marks (slider track fill, chart lines, focus rings) meet 3:1.

### 10.2 Type

House families and sizes (`design/spec.md` §3.2): Inter Tight for UI, Instrument Serif italic only for analogies and hooks, JetBrains Mono tabular for every number. Lab-specific sizes:

| Element | Size / line | Notes |
|---|---|---|
| Caption H1 | 30/34 (phone 24/28), 600 | |
| Engine readout value | 34/36 (phone 22/26) mono | unit 16 px (phone 14) `--ink-2` |
| Local readout value | 26/28 mono | on the sheet surface, `--s-ink` |
| Control label, value | 15/20, 500; value in mono 15/20 | |
| Chart axis and direct labels | 14/16 | never smaller; drop tick labels before shrinking them |
| Chips, pills, delta | 14/16 mono or 500 | |

Nothing under 14 px anywhere, including chart ticks, tooltips, the strip's zone deltas and the debug readout.

### 10.3 Components

- **Slider row** (56 tall; 64 in the phone peek): line 1 label left, value + unit right (the value is a button that turns into a number input), info button far right; line 2 a native `input[type=range]`, track 4 px `--s-line`, filled part `--s-ink`, thumb 24 px (28 on coarse pointers) `--s-ink` with a 2 px `--surface` ring. The hero control's thumb is `--accent`: the single filled orange element in `explore`. When A is pinned, a 2 x 10 px tick marks A's value. A trusted-range band (when narrower than the slider) is a slightly darker track segment; outside it the filled part is hatched.
- **Segmented control**: 44 tall, radius 12, `--tile` track, selected segment `--surface` with `--s-ink` text 600; labels never wrap; three options max per row, else a menu.
- **Readout cell**: value, unit, label under it, optional delta chip, range state styling (§8.1). The whole cell is a button opening its detail popover.
- **Buttons, icons, focus rings, radii, spacing, shadows**: house §3.3 to §3.6. One primary (filled orange) button per state: `intro` "Fix it" / "Next: twist"; mission success "Next mission"; `failed` "Undo last change". In plain `explore` there is no filled button; the hero thumb is the orange.
- **Toast**: bottom centre above the engine bar (phone: above the sheet), `--stage-raise`, 14 px radius, one line and at most one text action, 6 s, `role="status"`.

### 10.4 Motion

House tokens (`--ease-out`, `--ease-in-out`, `--t-fast` 150, `--t-med` 250, `--t-sheet` 420; camera flight 1,100 ms; readout count 600 ms; spool response as a critically damped spring, 0.5 s). Lab additions: ripple pulse 600 ms; zone delta visible 2.5 s; geometry follows sliders with no easing (direct manipulation must feel rigid); preset or undo changes morph geometry over 400 ms; the stall shudder is one 250 ms rock. Motion always means cause leading to effect; nothing loops in the UI.

---

## 11. Build contract (who owns what)

### 11.1 Files

| File | Owner | Contents |
|---|---|---|
| `simulator/shape-lab/index.html` | B | markup skeleton (all ids below), CSS tokens and layout, script tags in order |
| `sl-state.js` | B (A reviews) | `window.ShapeLab`: state, event bus, history, hash and storage codecs |
| `sl-data.js` | B | control definitions, presets, missions, copy, analogy and model-card text. Data only. |
| `sl-physics-adapter.js` | B | wraps the physics library into `ShapeLab.physics.evaluate` (§11.3). `cycle-fallback.js` (`window.JetPhysics`) is the 0-D cycle fallback when the full library is absent. |
| `sl-ui.js` | B | top bar, dock / sheet, controls, readouts, engine bar and strip, popovers, missions, compare, toasts |
| `sl-charts.js` | B | Canvas2D charts; pure `draw(ctx, w, h, data, theme)` functions per chart |
| `sl-scene.js` | A | everything inside `#sl-canvas`: geometry, materials, camera, overlays, picking, handles, tiers, 2D fallback |

Script order: three.js and example scripts, physics library, `sl-state`, `sl-data`, `sl-physics-adapter`, `sl-scene`, `sl-charts`, `sl-ui`. All `defer`. Neither engineer edits the other's files; changes to §11.2 to §11.5 are agreed in this document first.

### 11.2 State

```js
ShapeLab.state = {
  design: {
    v: 1,
    preset: 'airliner',
    cond:  { alt: 0, M: 0, dT: 0, throttle: 1 },                 // m, Mach, K, 0..1
    arch:  { spools: 2, bpr: 5.5, opr: 30, t4: 1400, fpr: 1.6, fprAuto: true,
             geared: false, gearRatio: 3, exhaust: 'separate', hpcType: 'axial',
             stages: { lpc: 3, ipc: 0, hpc: 9, hpt: 1, ipt: 0, lpt: 4 },
             cooling: 18, afterburner: false, abT: 1700, flow: 400, tech: 2000 },
    inlet: { type: 'pitot', ramp1: 10, ramp2: 12, throat: 80, demand: 100, lip: 3, ld: 1.5, bleed: 0 },
    rows:  { fan:  { stagger, camber, twist, count, chord, taper, tc, sweep, lean,
                     hubTip, clearance, tipSpeed, material },
             comp: { /* same keys */ }, turb: { /* same keys */ } },
    comb:  { layout: 'annular', strategy: 'conventional', primaryAir: 30, length: 2.5, dp: 4.5,
             nozzles: 18, coolAir: 30, swirl: 0.8, fuel: 'jetA' },
    nozzle:{ type: 'conv', ar: 1.0, throat: 100, half: 10, chev: 0, chevDepth: 10 },
    rig:   { blade: { linked: true, speed: 100, flow: 100 },
             comb:  { linked: true, p3: null, t3: null, far: null } }
  },
  result: null,            // last committed physics result (§11.3)
  resultLive: null,        // result during a drag (may lack engine block if deferred)
  pinned: null,            // { design, result } or null
  ui: { workbench: 'blade', part: 'fan', span: 'mid', pose: 'wheel', overlay: 'flow',
        field: 'temperature', selectedBlock: null, mode: 'intro', mission: null,
        level: 1, detent: 'peek', layout: 'dock', theme: 'dark', reducedMotion: false },
  caps: {}                 // which outputs the physics library provides
};
```

Units in `design` are the units the learner sees (degrees, %, °C, km in the UI but metres in `cond.alt`); the adapter converts to SI. `design` must stay JSON-serialisable and flat enough for `path:value` diffs. Only `ShapeLab.set(path, value, opts)` and `ShapeLab.apply(patch, opts)` may write it.

### 11.3 What the UI expects from physics

```js
ShapeLab.physics.evaluate(design, { scope: 'all' | 'part', part }) -> {
  ok: true, fail: null,                         // or ok:false, fail:{ id, text, part }
  engine: { thrust, tsfc, fuelFlow, t3, t4, egt, opr, bpr, airflow, fanDia, n: [..per spool],
            vjCore, vjBypass, etaThermal, etaPropulsive, etaOverall,
            stations: [{ id, x, T, P, W, M }] },                   // x in 0..1 along the strip
  parts: {
    fan | comp | turb: { pr, eta, stallMargin, stalled, mrelTip, shockLoss, sepStart, work,
            stress, stressAllow, flow,
            span: [{ at: 'hub'|'mid'|'tip', r, U, cx, w1, beta1, c2, alpha2, w2, beta2,
                     incidence, incState, df, mrel, psi, phi, reaction, deHaller }],
            map: { speedLines: [[{flow, pr}]], stallLine: [...], workingLine: [...], op: {flow, pr} } },
    inlet:  { recovery, mfr, shock: { mode, x, angles: [] }, spillDrag, unstarted, buzz,
              profile: [{ x, A, M, p, pt, T }] },
    comb:   { eta, pf, nox, co, blowoutMargin, blownOut, linerT, tRes,
              zones: [{ id, phi, T, share }], exitPattern: { nTheta, nR, T: Float32Array },
              loop: { stable: [...], op: {...} } },
    nozzle: { choked, me, cfg, pe_pa, regime, npr, nprDesign, shockX, vj, noise,
              diamonds: { count, spacing, strength }, profile: [{ x, A, M, p, T }],
              cfgCurve: [{ ar, cfg }] }
  },
  range:    { 'parts.fan.eta': { state: 'edge'|'out', why: '...' } },   // absent means ok
  warnings: [{ id, kind: 'physics'|'model', part, title, text, fix }],
  models:   { blade: {...}, duct: {...}, comb: {...}, cycle: {...} },   // model-card text, optional
  chain:    [ '...' ],                                                  // optional, §2.4
  ms: 3.1
}
ShapeLab.physics.caps() -> { 'parts.fan.map': true, 'parts.nozzle.noise': false, ... }
```

Budget: `scope:'part'` under 4 ms, `scope:'all'` under 16 ms on a mid phone. If `all` is slower, the adapter returns the part block immediately and the engine block asynchronously (a second `result` event). The adapter owns unit conversion, caching by design hash, and try/catch. The UI and scene read only this shape, never the physics library directly, so the library can change underneath.

### 11.4 Events

`ShapeLab.on(name, fn)`, `ShapeLab.off`, `ShapeLab.emit` (a 20-line emitter; with `?debug=1` every event is logged). Handlers must not write state synchronously inside `result`.

| Event | Payload | Emitted by | Listeners do |
|---|---|---|---|
| `design-change` | `{ paths: [...], source: 'control'|'handle'|'preset'|'undo'|'hash'|'mission', transient: bool }` | state (via `set` / `apply`) | adapter evaluates; scene rebuilds touched geometry. `transient: true` during a drag (no history, no hash write); the final event of a drag has `transient: false`. |
| `result` | `{ result, prev, transient, scope }` | adapter | UI updates readouts, charts, warnings, mission check; scene updates overlays; on committed results the ripple runs. |
| `workbench-change` | `{ workbench, part, from }` | UI | scene flies; UI swaps dock content. |
| `select` | `{ span }` or `{ block }` | UI (chart, strip) or scene (pick) | the other side highlights. |
| `view-change` | `{ pose, overlay, field }` | UI | scene applies. |
| `compare-change` | `{ pinned }` | UI | scene ghosts; UI shows deltas. |
| `safe-rect` | `{ x, y, w, h, layout }` | UI (ResizeObserver) | scene re-fits the camera. |
| `handle-drag` | `{ path, value, phase: 'start'|'move'|'end' }` | scene | UI calls `ShapeLab.set` (the scene never writes the design itself). |
| `scene-pick` | `{ block }` / `scene-hover` | scene | UI selects, shows the leader. |
| `mode-change` | `{ mode, mission }` | UI | scene shows or hides the intro handle. |
| `quality-change` | `{ tier }` | scene | UI lowers the chart frame rate at tier low. |

### 11.5 Scene API (A provides, B calls)

```js
ShapeLab.scene = {
  init(canvas, { tier, reducedMotion, webgl }) -> Promise,
  project(anchorId) -> { x, y, visible },   // CSS px; anchors: 'blade.tip', 'blade.hub', 'span.mid',
                                            // 'nozzle.exit', 'inlet.shock', 'comb.exit', 'block.<id>' ...
  setPaused(bool), resize(), snapshot() -> dataURL,   // snapshot for saved-design thumbnails (P2)
  selfTest() -> [{ name, pass, detail }]              // runs without WebGL: bbox inside safe rect, tri counts
};
```

Everything else reaches the scene through events. The scene keeps no design state of its own beyond caches keyed by design paths.

### 11.6 Control definition (data-driven UI)

```js
{ id: 'fan.stagger', path: 'rows.{part}.stagger', label: 'Blade angle', unit: '°',
  min: 10, max: 70, step: 1, def: { fan: 46, comp: 38, turb: 52 },
  group: 'basic', section: 'Shape', level: 1, hero: true,
  meaning: 'How far the blade is tilted away from straight ahead.',
  analogy: 'Your hand out of a car window: flat slices through, tilted catches the wind.',
  real: 'About 30° at the root and 60° at the tip of an airliner fan.',
  maths: '...', deeper: ['m1'], when: d => true, ariaText: v => `${v} degrees` }
```

### 11.7 DOM ids

B owns every element; A owns only the inside of `#sl-canvas` and may read `#sl-stage`'s size.

| Id | What |
|---|---|
| `#sl-app` | root; carries `data-layout`, `data-workbench`, `data-mode`, `data-theme`, `data-level` |
| `#sl-stage`, `#sl-canvas`, `#sl-overlay` | stage wrapper, the WebGL or 2D canvas, a full-stage SVG for the leader line and zone deltas (`pointer-events: none`) |
| `#sl-topbar`, `#sl-back`, `#sl-tabs`, `#sl-tab-blade`, `#sl-tab-duct`, `#sl-tab-comb`, `#sl-tab-engine` | top bar and workbench tabs (`role="tablist"`) |
| `#sl-missions-btn`, `#sl-compare-btn`, `#sl-undo`, `#sl-redo`, `#sl-share`, `#sl-more` | global actions |
| `#sl-caption`, `#sl-caption-eyebrow`, `#sl-caption-title`, `#sl-caption-analogy`, `#sl-caption-action`, `#sl-mission` | teacher caption and mission card |
| `#sl-view` | view column |
| `#sl-engine`, `#sl-strip`, `#sl-engine-readout`, `#sl-r-thrust`, `#sl-r-tsfc`, `#sl-r-t4`, `#sl-warn`, `#sl-cond`, `#sl-why`, `#sl-model-engine` | engine bar |
| `#sl-dock`, `#sl-dock-head`, `#sl-part`, `#sl-preset`, `#sl-sheet-tabs`, `#sl-controls`, `#sl-more-controls`, `#sl-local`, `#sl-model-part`, `#sl-chart`, `#sl-chart-tabs`, `#sl-chart-canvas`, `#sl-chart-table`, `#sl-learn` | dock / sheet |
| `#sl-compare`, `#sl-popover`, `#sl-card`, `#sl-toast`, `#sl-live` | compare drawer, detail popover, model / chain / numbers card, toast, polite live region |

Control rows are `#sl-c-<control id>`; local readout cells `#sl-l-<key>`.

---

## 12. Teaching layer

### 12.1 Everyday analogies

Shown in the caption when a bench opens, in the Learn tab, and as line 2 of every detail popover. Serif italic, always introduced by the label "Think of it like".

| Bench | Concept | Everyday hook |
|---|---|---|
| Blades | Blade angle and stall | Your hand out of a car window: tilt it a little and it lifts, too far and it shudders |
| Blades | Velocity triangles | Rain falls straight down but hits you at an angle when you run |
| Blades | Twist | A playground roundabout: the child at the rim moves far faster than the one at the centre |
| Blades | Blade count (solidity) | Oars on a boat: more share the work, but each gets in the next one's wash |
| Blades | Tip shocks and sweep | A boat's bow wave; a swept wing meeting it at a slant |
| Blades | Stall margin | Cycling uphill in too high a gear: it works until, suddenly, it does not |
| Blades | Blade stress | Swinging a bucket on a rope: spin faster and the rope pulls much harder |
| Inlet & nozzle | Choked throat | A crowd at a stadium gate: past a point, pushing harder gets no more people through |
| Inlet & nozzle | Con-di nozzle | A thumb over a garden hose, then a funnel that lets the jet keep speeding up |
| Inlet & nozzle | Shocks in an inlet | A motorway traffic jam: fast cars pile into slow ones along a sharp line |
| Inlet & nozzle | Several weak shocks | Coming down stairs instead of jumping off the landing |
| Inlet & nozzle | Under and over-expansion | A fizzy bottle opened too soon sprays; a balloon let go too late just sighs |
| Inlet & nozzle | Chevrons | Stirring cream into coffee with a fork instead of a spoon: it blends sooner and quieter |
| Combustor | Mixture strength | A recipe: too much flour or too little egg ruins the cake |
| Combustor | Blowout | Blowing on a candle: a little air feeds it, too much puts it out |
| Combustor | Rich-quench-lean | Searing a steak, then straight off the heat: skip the temperature that burns it |
| Combustor | Hot streaks (pattern factor) | An oven with hot spots: the tray's average is fine, one corner is burnt |
| Combustor | Liner pressure drop | Whisking takes effort: no effort, no mixing |
| Engine | Bypass ratio | Rowing: many slow strokes with a big oar beat frantic splashing with a spoon |
| Engine | Spools | Runners in a relay each running at their own best pace, not tied together |
| Engine | Geared fan | Bicycle gears letting your legs and wheels turn at different speeds |
| Engine | Pressure ratio | A bicycle pump: squeeze harder and the air gets hotter before you even burn anything |
| Engine | Turbine entry temperature | A pan on the hob: hotter cooks faster until the pan itself gives up |
| Engine | Afterburner | Throwing petrol on a bonfire: a huge burst, and a terrible use of fuel |

### 12.2 Levels

The house five: Beginner, Intermediate, Advanced, Graduate, PhD / research (B, I, A, G in the tables; level 5 content is links out). The level pill in the caption (dots + name, house §3.4) opens a five-option menu; the choice is stored. It filters, never locks:

- **Controls**: Beginner sees the B rows (3 to 5 per part); each level adds its rows. "More" always reveals every row with its level pill beside it.
- **Readouts and charts**: Beginner labels are plain ("Pressure kept", "What the blade feels"); from Intermediate the technical name follows in `--s-ink-2` ("Pressure kept · recovery"). Chart tabs marked A appear from Advanced.
- **Missions**: suggested at or below the level; all are listed, each with its pill.
- **Popovers**: blocks 4 and 5 (maths, model) are folded for Beginner behind "Show the maths" and open from Intermediate.
- **PhD / research**: each model card ends with "Where this model breaks, and what researchers use instead" and links to the tree's frontier concepts (for example `m11`, `c13`, `i3`).

### 12.3 Voice

README §1: warm, direct, "you" and "we", short sentences, each technical term introduced once with a one-line meaning. Captions are at most two sentences. Warnings say what happened, why, and what to try, in that order. Never "Error". Never "Invalid".

---

## 13. Accessibility

- **Keyboard**: everything is reachable in DOM order: top bar, tabs, caption action, view column, engine bar, dock. Tabs and segmented controls follow the roving-tabindex pattern (arrow keys move, Home / End). Sliders are native range inputs: arrows step, Page Up / Down 10 steps, Home / End to limits. Shortcuts: `1` to `4` workbench, `[` and `]` previous and next part, `M` missions, `A` pin or open compare, `Ctrl/Cmd+Z` undo, `R` reset view, `?` shortcut list, `Esc` closes the top-most popover, card, drawer or sheet (focus returns to its opener). Shortcuts are disabled while a text or number input has focus.
- **3D is never the only way.** Every handle has a slider; every pick has a strip zone or tab; every pose has a view-column button. `#sl-canvas` has `role="img"` and an `aria-label` rewritten on commit: "Fan wheel, 20 blades, blade angle 46 degrees. Flow attached."
- **Announcements**: `#sl-live` (`aria-live="polite"`) reads a one-sentence consequence at most once per second and only on commit: "Stall margin 4 percent, low. Thrust down 3 percent." Warnings are announced when they first appear.
- **Labels**: every control has a visible label tied to its input; `aria-valuetext` gives value and unit in words; readout buttons read "Thrust, 121 kilonewtons, down 2 percent versus A, more information".
- **Charts**: each has a one-sentence text summary under it (also its `aria-label`) and a "Show as table" toggle (`#sl-chart-table`).
- **Not colour alone**: range states use underline and the "≈" sign; warnings use icons and words; A against B uses dashed against solid; deltas use chevrons and signs.
- **Targets and focus**: 44 x 44 minimum on every hit area; visible focus rings (white on the stage, `--accent` on the sheet); popovers and drawers trap focus while open.
- **Zoom and text**: the dock and sheet reflow at 200 % text zoom (controls stack label over value); nothing is clipped.

---

## 14. Build order and QA

### 14.1 Build order

**P0 (first version, all four benches end to end)**
1. B: `sl-state` (state, events, set / apply, history), `index.html` skeleton and both layouts with every region and id in place, engine bar with live numbers from `cycle-fallback.js`.
2. A: stage, lighting, camera fit to `safe-rect`, the Blades wheel with live loft from `rows.fan`, ribbons (attached / separated / stalled), the 2D fallback for Blades.
3. B: data-driven controls (basic + More), local readouts, model chip and model card, default chart per bench, undo, reset, hash and storage.
4. A: nozzle and inlet sections with field texture, shocks and plume cells; combustor sector with zones and exit plane; the Engine block assembly; workbench flights.
5. B: intro state (§1.1), warnings list, range states, failed state, ripple (pulse, zone deltas, count).
6. Both: screenshot pass (§14.2), fix, re-shoot.

**P1** missions with live check and predict-first; A/B compare with ghost; the remaining charts; 3D velocity-triangle arrows and section rings; handles; "Why did this change?"; detail popovers with all six blocks; level filter; focus drag on phone; chart tables; shortcut list.

**P2** saved-design thumbnails; design-space dot restore; stress view; shafts view with gearbox; geometry morph on preset change; fade chrome while orbiting (house §3.5 rule 5).

### 14.2 Screenshot checklist

Shoot every row at **1280 x 800** and **390 x 844**, in **light** and **dark** (`?theme=`), so four images per row. The stage is night in both; the dock, sheet, popovers and cards must visibly change with the theme. Fix and re-shoot until every acceptance line is true.

| # | State | How to reach it |
|---|---|---|
| 1 | First screen (intro, untouched) | fresh storage, no hash |
| 2 | Intro after the stall | drag Blade angle to maximum |
| 3 | Blades, explore, More open, Triangles chart, tip selected | `#w=blade` |
| 4 | Blades deep state: Map chart with the point near the stall line, a warning showing, the warnings list open | Airflow to 70 % |
| 5 | Open detail: the "Stall margin" popover with the maths block open | tap the readout |
| 6 | Model card open with one row out of range | tip speed to maximum |
| 7 | Nozzle, con-di, under-expanded with shock diamonds, Mach field on | `#w=duct&part=nozzle` |
| 8 | Nozzle, perfectly expanded at Mach 2, mission N2 success card | |
| 9 | Inlet, two ramps at Mach 2, shock swallowed, "Along the duct" chart | |
| 10 | Combustor, rich-quench-lean, Flame map chart; and the Exit plane pose with hot streaks | |
| 11 | Engine, geared turbofan, a block selected, "Along the engine" chart | |
| 12 | Engine, Design space chart after 20 or more changes, A pinned, compare drawer open | |
| 13 | Failed state ("This engine will not run") | pressure ratio 60, turbine entry 900 °C |
| 14 | Phone only: sheet at peek, half (Shape, Results, Learn tabs each) and full | |
| 15 | Reduced motion (`?rm=1`) first screen; 2D fallback (`?nogl=1`) for each bench | |
| 16 | My designs list with three saved designs; mission list | |

### 14.3 Acceptance (each line must be true in every screenshot it applies to)

1. In 30 seconds from a cold open, with one control, a newcomer has stalled a fan and seen thrust fall, and the caption has named both.
2. Thrust, fuel per thrust and turbine entry are visible in every state except the phone sheet at full.
3. Every committed change that moves an engine number by 0.1 % or more produces the ripple, and "Why did this change?" produces a chain that reads correctly.
4. No text under 14 px; no label overlaps another; no label is drawn on the 3D model; chart tick labels do not collide at 328 px wide.
5. Exactly one filled orange element per state (the hero thumb or the one primary button); the 3D scene shows at most one orange handle.
6. No region, readout, chart or list is ever empty or shows "n/a", a dash or a spinner for longer than 300 ms.
7. At most about 15 controls are in view at once; Beginner sees at most 5 per part.
8. Every readout group has a model chip; pushing any slider to its extreme produces either a physical warning or an "outside range" state with a reason, never a silent absurd number.
9. Every control can be operated by keyboard and by typing an exact value; every 3D interaction has a non-3D equivalent.
10. The phone tabs fit on one line; the sheet never covers the engine readouts at peek or half; thumb reach: hero control and sheet tabs sit in the bottom 150 px.
11. The focused part's bounding box is inside the safe rectangle in every pose at both sizes; chrome covers no more than 42 % (desktop) or 56 % (phone, peek) of the stage.
12. A shared link reproduces the same design, bench, part and numbers on another device; Undo restores any reset or preset change.
13. Slider drag holds 60 fps on a laptop and 30 fps or better on a mid phone; `scope:'part'` evaluation plus geometry rebuild stays under 10 ms.
14. Under reduced motion nothing moves on its own, and every state is still reachable and legible.
15. Light and dark course surfaces both pass contrast; the stage looks identical in both.
16. Quality gate question 9: placed next to the best interactive learning products, nobody on the team hesitates.
