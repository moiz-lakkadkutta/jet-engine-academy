# Thermofluids module: design spec, "One Duct"

Module 02 of the Jet Engine Academy: **Thermofluids: thermodynamics, fluids & gas dynamics** (knowledge-tree module key `T`, concepts `t1` to `t14`).

This is the complete build contract for `modules/02-thermofluids/index.html`. Three builders work from it in parallel and should not need to ask each other anything. Where the spec is silent, settle it with the root `README.md` style guide and the principles in section 1.4.

- All copy in section 7 is **final copy**. Builders may fix typos and tighten a sentence, but may not replace it with placeholders or change a number without re-deriving it.
- All numbers in this spec were recomputed with a script while writing it (perfect gas, γ = 1.4, R = 287 J/kg·K unless stated). Section 9.2 lists the values the built page must reproduce.
- Equations are written in TeX between `\(` `\)` (inline) and `\[` `\]` (display). Section 5.6 says how they are rendered.
- "Rig" always means the 3D stage of this module. "Sheet" means the lesson panel floating over it.

Contents: 1 Experience concept · 2 Layout and navigation · 3 Visual system · 4 The stage (3D and flat) · 5 Code architecture contract · 6 Shared physics library · 7 The 14 concepts (copy and widgets) · 8 Exercises · 9 Acceptance tests · 10 Builder split and order of work

---

## 1. Experience concept

### 1.1 The one big idea: one duct, fourteen ways

The knowledge tree is "One Breath": you follow a breath of air through a whole engine. This module takes that same breath and puts it in **one glass duct on the same night test stand**. A jet engine is, physically, a series of ducts: an inlet is a duct, a blade passage is a duct, a combustor is a duct with a fire in it, a nozzle is a duct that ends. So the learner gets one duct, **the Rig**, and three things to do to it:

- **Squeeze** it (change its shape and area),
- **Push** it (change the pressure driving the flow, or the pressure it exhausts into),
- **Heat** it or **rub** it (add heat, add friction).

Every one of the 14 concepts is a re-staging of the Rig. Close one end and add a piston and it is a bicycle pump (first law). Pinch the middle and it is a venturi (Bernoulli), then a choked throat, then a rocket-style nozzle with a shock standing in it. Lay a plate on its floor and a boundary layer grows. Stand blades in it and it is a compressor cascade. Chop it into boxes and it is a CFD mesh. The learner never has to learn a new picture; they watch the same air do something new.

The air itself is the teacher's chalk. One visual language, used everywhere (stage, widgets, exercises' plots):

| What you see | What it means |
|---|---|
| Colour of the air | Temperature, on the course's one temperature ramp (cold air blue through orange to white-hot) |
| How crowded the streaks are | Density (and so, at a given temperature, pressure) |
| How long each streak is | Speed |
| A thin white-hot sheet | A shock |
| Orange `#ff4f00` | The thing you can grab, or the thing being talked about |

Because crowding is density and colour is temperature, a learner can *see* the ideal gas law, see a shock compress and heat the air in one step, and see a supersonic expansion go cold and thin. Nothing on the stage is decoration.

### 1.2 The first 30 seconds

Gate question 1: a newcomer learns a real idea before scrolling. The page opens on the Rig, full screen, with air drifting through a straight glass duct.

1. **0 to 2 s.** Stage fades in. One line in the stage H1 style: **"Squeeze the air. What does it do?"** Two large chips under it: `Speeds up` and `Slows down`.
2. **Learner taps a guess.** The duct's throat handle (an orange grip on the top wall at mid-length) pulses once. Caption: "Now drag the orange grip down and see." If the learner does nothing for 4 s, or under reduced motion, a `Show me` button does the squeeze for them in one 900 ms move.
3. **The squeeze.** As the throat narrows the streaks lengthen through it (speed up), and a small pressure gauge on the wall at the throat falls. Caption, replacing the question: **"Faster through the squeeze, and the pressure drops. That is Bernoulli's principle, and every nozzle on Earth uses it."** If the guess was right: "You called it." If wrong: "Most people guess that. Watch the streaks."
4. **The twist** (button `Now go supersonic`). The inlet air switches to Mach 2 (streaks long and sparse). The same squeeze is replayed. This time the streaks shorten and crowd in the throat. Caption: **"Same duct. Opposite answer. Faster than sound, squeezing slows air down, and widening speeds it up. By the end of this module that will feel obvious."**
5. **Call to action.** Primary button `Start here: why fast air has low pressure` (goes to `t4`). Secondary link `See the whole route` (opens the home sheet).

Total: under 30 seconds, two real ideas (the pressure and speed trade, and that the speed of sound flips the rules), one prediction, one drag. Returning learners (any `jet-tree-learned` id in this module, or `jet-tf-pos` set) skip the intro and land on the home sheet with `Continue: <next concept>` as the primary button. The intro can be replayed from the home sheet ("Replay the opening").

### 1.3 The route: five chapters, fourteen concepts

Order respects every prerequisite inside the module (`t1` before `t2`, `t3`; `t1`, `t4` before `t5`; `t5` before `t6`, `t12`; `t3`, `t5` before `t8`; `t8` before `t9`, `t10`; `t2` before `t13`; `t6` before `t7`; `t7`, `t12` before `t14`) and rises from Beginner to PhD.

| Ch. | Chapter title | Rig scene | Concepts in order | Everyday hook |
|---|---|---|---|---|
| 1 | **The rules of the game** | duct, then piston | `t4` Fluid statics & Bernoulli (Beginner) | A hand out of a car window; a thumb over a hose |
| | | | `t1` First law & properties (Intermediate) | A bicycle pump getting hot |
| | | | `t2` Second law & entropy (Intermediate) | Coffee never reheats itself; a room never tidies itself |
| | | | `t3` Ideal gas & gas properties (Intermediate) | A springy crowd; why a pan of water takes so long to boil |
| 2 | **Air meets metal** | duct with box, cascade, plate | `t5` Control-volume laws (Intermediate) | Counting people in and out of a shop; a garden hose kicking back |
| | | | `t11` Airfoil & cascade aerodynamics (Intermediate) | A tilted hand out of the window; rain hitting you at an angle when you run |
| | | | `t6` Viscous flow & boundary layers (Advanced) | Honey on a spoon; dust that stays on a fan blade |
| 3 | **Faster than sound** | duct (nozzle), wedge | `t8` Compressible flow & isentropic relations (Advanced) | A crowd at a stadium gate |
| | | | `t9` Shocks & expansion waves (Advanced) | A traffic jam appearing from nowhere |
| | | | `t10` Fanno & Rayleigh flow (Advanced) | A long drinking straw; a crowd in a corridor that keeps getting more people |
| 4 | **Keeping score** | engine | `t13` Exergy & loss accounting (Graduate) | Where your salary goes each month |
| 5 | **The duct in the computer** | duct as boxes, plate with eddies | `t12` CFD fundamentals (Advanced) | A weather forecast for a tiny world |
| | | | `t7` Turbulence & its modelling (Graduate) | Smoke from a candle; cream in coffee |
| | | | `t14` High-fidelity CFD: LES & DNS (PhD / research) | Ultra-high-definition film versus a long-exposure photo |

Route order as a flat list (this is the prev/next order and the build order of the concept array): `t4, t1, t2, t3, t5, t11, t6, t8, t9, t10, t13, t12, t7, t14`.

Chapter 4 is a deliberate one-concept interlude: after three chapters of meeting losses one at a time (friction, shocks, heating), the learner adds up the bill for a whole engine. Chapter 5 then turns to predicting all of it, and ends at the research frontier.

Each concept page ends by pointing outward to the modules that use it (ids from the knowledge tree): `t5` to `c1` (the thrust equation); `t11` to `m1`, `m3`; `t6` to `m7`, `h2`; `t8` to `i4`, `c2`; `t9` to `i2`, `i4`; `t10` to module 06 (combustion); `t13` to `c5`, `m7`; `t12`, `t14` to `m10`.

### 1.4 Principles (use these to settle anything the spec does not cover)

1. **Predict, then see.** Before a reveal, ask the learner to commit to a guess. Every concept has at least one prediction. Wrong guesses are welcomed by name ("Most people say that").
2. **The surprise is the lesson.** Each concept has one counter-intuitive fact, shown in a `Surprise` callout and made visible on the Rig or in a widget, never only stated.
3. **Hands before symbols.** No equation appears before the learner has moved something that the equation describes.
4. **Words on both sides of every equation.** One sentence before (what we are about to say) and one after (what it just told us).
5. **One idea per screen.** A section fits in roughly one sheet-height. If it does not, split it or fold the advanced half.
6. **The Rig is the hero.** Chrome never covers more than 46% of the stage on `wide`, and the Rig is always responding to what is being read.
7. **Honest numbers.** Real engine figures carry "about". Every illustrative model is labelled as one.
8. **Calm.** Motion only when it carries physics. No idle animation loops in widgets; the stage's air is the only thing that moves on its own.

---

## 2. Layout and navigation

### 2.1 Layout classes

Same thresholds as the knowledge tree, chosen from the viewport size, set as a class on `#app`:

| Class | Condition | Design target |
|---|---|---|
| `phone` | W < 600 | 390 x 844 |
| `pane` | 600 <= W < 1100 | 820 x 900 |
| `wide` | W >= 1100 (and H >= 420) | 1280 x 800 |

### 2.2 Regions (all classes)

| Region | id | What it is |
|---|---|---|
| Stage | `#stage` | Fixed, fills the viewport. Holds the flat canvas `#st2d` and the WebGL canvas `#gl`. Always night (`--stage`), in both themes. |
| Top bar | `#top` | Back link, module name, level filter, search, theme, progress. |
| Sheet | `#sheet` | The lesson: home view or one concept. Uses sheet tokens, so it is paper in light theme and graphite in dark. |
| Stage dock | `#dock` | The scene's live controls (1 to 3 sliders or toggles supplied by the current concept), a readout strip (Mach, pressure, temperature at the probe), and view buttons. |
| Route rail | `#rail` | The 14 concepts as stations on a line, grouped in 5 chapters. |
| Focus layer | `#focus` | A widget opened large, over a dimmed stage. |
| Toasts | `#toast` | "Marked as learned. Next: ..." nudges. |

### 2.3 `wide` (1280 x 800)

```
+--------------------------------------------------------------------------------+
| <- Jet Engine Academy / Thermofluids        [Level: Intermediate v] [S] [T] (3/14) |  56
|                                                   +--------------------------+ |
|   STAGE: the Rig, framed in the free area         | Ch 3 · Advanced · t8     | |
|   (safe rectangle = viewport minus sheet,         | Compressible flow        | |
|    top bar, dock and rail)                        | [Hook][Intuition][Engine]| |
|                                                   | [Maths][Try it][Deeper]..| |
|   [probe readouts: M 0.62  p 77 kPa  T 268 K]     |--------------------------| |
|                                                   |  lesson scrolls here     | |
|  +--------------------------------------+         |  widgets inline          | |
|  | Back pressure  ====o=======  0.62 p0 |  dock   |                          | |
|  | [Reset view] [Flat] [Pause] [Hide]   |         | [< Prev]        [Next >] | |
|  +--------------------------------------+         +--------------------------+ |
|  o--o--o--o | o--o--o | (o)--o--o | o | o--o--o     route rail              72 |
+--------------------------------------------------------------------------------+
```

- **Sheet**: docked right, 16 px from the right edge, top 72 px, bottom `16 + railH + 12` px. Width `clamp(480px, 44vw, 620px)`. Radius 20. `--shadow-sheet`. It scrolls internally. Its header (eyebrow, title, section tabs, learned tick) is sticky inside it; its footer (prev / next) is sticky at the bottom.
- **Stage safe rectangle**: from x = 24 to the sheet's left edge minus 24; from y = 72 to the dock's top minus 16. The camera is framed to this rectangle with `camera.setViewOffset` (3D) or a translate/scale (flat). When the sheet is hidden the safe rectangle widens to the full width and the camera eases over 600 ms.
- **Dock**: bottom left, above the rail, max width 520 px, stage-control styling (background `#171b2299`, 1 px `--line`, blur 10 px). Controls row first, view buttons second.
- **Rail**: bottom, 24 px side margins, 72 px high. Fourteen stations on a hairline, with small gaps between chapters and the chapter title (14 px, `--ink-2`) above each group. Station states: upcoming (hollow ring), current (filled `--accent`, 14 px), learned (ring with tick), above the level filter (ring at 50% opacity, still clickable). Hover or focus shows the concept title and its everyday hook in a tooltip above the rail. This is the page's sticky row of section links.
- **Hide lesson** (dock button, key `H`): the sheet slides right and leaves a 56 px tab ("Lesson"). A compact caption (400 px, bottom left above the dock, stage text styles) shows the concept title, its one-line meaning and the current stage challenge. This is free-explore mode: orbit, zoom, drag the Rig's grips.

### 2.4 `pane` (820 x 900)

- Stage occupies the top; the sheet is a bottom sheet with a drag handle and three snaps: **peek** (sheet 30% of H), **read** (58%, default) and **full** (92%). Stage safe rectangle is the area above the sheet and below the top bar.
- Dock sits at the bottom edge of the stage area, just above the sheet, full width minus 48 px, controls in one row.
- Rail is replaced by a chapter chip row inside the sheet header (five chips; the current chapter expanded to show its stations) plus the prev / next footer.

### 2.5 `phone` (390 x 844)

```
+------------------------------+
| <-  Thermofluids   [Lv] (3/14)|  52
+------------------------------+
|                              |
|   STAGE band (34dvh default) |   side view of the Rig, flat-tier 3D or 2D
|   [M 0.62] [77 kPa] [268 K]  |
+----------====----------------+   drag handle: 3 snaps
| Back pressure ===o===  0.62  |   dock: one control visible, more behind [...]
+------------------------------+
| Ch 3 · Advanced              |
| Compressible flow            |
| [Hook][Intuition][Engine]->  |   section tabs scroll sideways
|                              |
|  lesson scrolls here         |
|                              |
+------------------------------+
| [<]   8 of 14 · Route   [>]  |  56 fixed
+------------------------------+
```

- The stage band is fixed under the top bar. Handle snaps: **read** (band 0, a 44 px strip showing the three probe readouts; for maths and quizzes), **learn** (34dvh, min 236 px; default) and **explore** (62dvh).
- The dock shows the concept's primary control always; other controls and view buttons are behind a `...` popover (stable labels, as in the tree).
- The bottom bar has prev, next and a centre button `8 of 14 · Route` which opens the route as a full-height list sheet: five chapter headings, fourteen rows (tick, title, level, everyday hook in serif italic). This list is the "simple step-by-step" way in; the rail on wider screens is the visual way in.
- Widgets are full sheet width (content width 366 px at 390). Every widget has an `Expand` button that opens it in the focus layer at full screen with its controls pinned at the bottom in thumb reach.
- Nothing scrolls sideways except the section tab row and tables wrapped in `.tscroll`.

### 2.6 Top bar

Left to right:

1. **Back link**: chevron-left icon + "Knowledge tree" (`phone`: icon only, `aria-label="Back to the knowledge tree"`). `href="../../knowledge-tree/index.html#module-t"`.
2. **Module name**: "Thermofluids" (600, 15 px); on `wide` followed by the tagline "How air and heat behave" in `--ink-2`. Clicking it opens the home sheet.
3. **Level filter** (pill): "Level: Intermediate" + chevron. Opens a five-row menu: Beginner, Intermediate, Advanced, Graduate, PhD / research, each with the "roughly" line from the root README. See 2.9.
4. **Search** (icon button, `wide` and `pane`; on `phone` it lives in the route sheet). See 2.10.
5. **Theme** (icon button): cycles Auto, Light, Dark. Stored in `jet-tf-theme`.
6. **Progress pill**: ring + "3/14" (mono). Opens the home sheet.

### 2.7 The sheet: home view

Shown at `#home`, after the intro, and from the module name or progress pill.

- Eyebrow: `MODULE 02 · WAVE 2: CORE SCIENCE`
- H1: **Thermofluids**
- Hook (serif italic): *Why a bicycle pump gets hot and a spray can gets cold.*
- Body: "This is the physics that every other part of the course is written in. You get one glass duct and three things to do to it: squeeze it, push it, heat it. Fourteen ideas later you will read a nozzle, a blade row and a CFD result the way a musician reads a score."
- Primary button: `Start here` (new) or `Continue: <title>` (returning). Under it a 14 px line: "About 8 to 12 hours in total. Your progress is saved in this browser and shows up in the knowledge tree."
- **The route**: five chapter cards. Each has the chapter number and title, a one-line promise (below), and its concept rows. A row is: learned tick, title, level tag, minutes, and the everyday hook in serif italic. Rows above the level filter are folded under "Show 2 more (Graduate and above)".
- Chapter promises: 1 "Pressure, energy and the one-way street called entropy." 2 "What happens where air touches a wall, a wing or a blade." 3 "The rules flip at the speed of sound. Nozzles, shocks, and why you cannot just burn faster." 4 "Add up where the fuel's work actually goes." 5 "Chop the duct into boxes and let a computer breathe for you."
- **You already know this** (the module's everyday table, required by the style guide): rendered from the concept metadata as two columns, "You have felt" and "So you already half-know".
- Footer links: `Exercises and notebooks` (opens `exercises/README.md`), `Replay the opening`, `Back to the knowledge tree`.

### 2.8 The sheet: concept view

Header (sticky):

- Eyebrow: `CHAPTER 3 · ADVANCED · t8` (level name from the tree's level list).
- H1: concept title.
- One-line meaning (17/26) and, in serif italic, the "Think of it like" analogy.
- Learned control: a 44 px round tick button, `aria-pressed`, label "Mark as learned".
- **Section tabs**: seven chips in README order: `Hook`, `Intuition`, `In the engine`, `The maths`, `Try it`, `Go deeper`, `Check yourself`. They are scroll-spy links inside the sheet; the current one is underlined in `--accent`. A chip whose section is entirely above the level filter shows a small level dot and stays clickable.

Body: the seven sections in order, each starting with an H2 and a level tag. After `Check yourself` comes the **next-step card**: "Next: <title>" with its everyday hook, a primary `Next` button, and up to two `Where this is used` links into other modules (they open the knowledge tree at `#concept-<id>`). If the quiz was passed and the concept is not yet ticked, the card's primary action becomes `Mark as learned and go on`.

Footer (sticky): `Previous` (outlined) and `Next` (primary) with the neighbour's short title.

**Reading drives the Rig.** Each section can carry a stage beat (scene, pose, parameters). When a section's heading crosses the top third of the sheet, the stage eases to that beat (camera 1,100 ms; parameters through the same 0.5 s spring the tree's throttle uses). Typical pattern: Hook and Intuition use the concept's own scene with live dock controls; In the engine flies to the engine scene and lights the relevant part; The maths and Try it return to the Rig with a preset that matches the worked example; Go deeper and Check yourself hold a calm wide pose with air speed halved so nothing competes with reading.

### 2.9 Levels

- The filter value is 1 to 5, stored in `jet-tf-level`. First-visit default comes from the tree's profile key `jet-tree-prof`: `new` gives 2, `student` gives 4, `researcher` gives 5; no key gives 2.
- Nothing is ever removed. Content tagged above the learner's level is **folded** behind a disclosure row: "Show the Graduate view (3 parts)". Opening one stays open for that concept in this session.
- Every block of concept content can carry `data-lv="1..5"`. Section defaults when a block has no tag: Hook 1, Intuition 1, In the engine 2, The maths = the concept's level (minimum 2), Try it 2, Go deeper = concept level + 1 (minimum 4, maximum 5), quiz questions carry their own level.
- So a Beginner on `t9` reads the hook, the traffic-jam intuition, plays the nozzle, and sees "The maths (Advanced)" folded with a one-line summary of what is inside. A researcher sees everything open.
- The rail and route list never hide concepts; those above the filter get a `Later` tag.

### 2.10 Search (P1)

A panel under the top bar (sheet tokens). Searches concept titles, one-line meanings, analogies, section headings and the glossary (terms marked with `<dfn>` in content). Lower-cased, punctuation stripped; match by prefix, substring, then edit distance <= 2 for words of 5+ letters ("bernouli", "entrophy"). Results grouped Concepts / Sections / Terms, keyboard driven (up, down, Enter, Esc). Empty state: "Nothing matches that yet. Try a simpler word, like *shock*, *friction* or *pump*."

### 2.11 Progress and storage

All access goes through `TF.store` (try/catch around `localStorage`, in-memory fallback).

| Key | Value | Notes |
|---|---|---|
| `jet-tree-learned` | JSON array of concept ids, e.g. `["f1","t4","t8"]` | **Shared with the knowledge tree.** Read the array, add or remove only this module's id, write the whole array back. Never drop ids you do not recognise. |
| `jet-tree-prof` | `new` / `student` / `researcher` | Read only. |
| `jet-tf-level` | `1`..`5` | |
| `jet-tf-pos` | last concept id | For "Continue". |
| `jet-tf-quiz` | JSON `{ "t8": {"best":3,"of":4} }` | |
| `jet-tf-theme` | `auto` / `light` / `dark` | |
| `jet-tf-intro` | `1` once the opening has been seen | |
| `jet-tf-tier` | `high` / `medium` / `low` / `flat` | Stage quality, set by the watchdog. |
| `jet-tf-w-<widgetId>` | small JSON | Optional per-widget state via `ctx.store`. |

"Next up" is the first concept in route order that is not learned and whose in-module prerequisites are learned; if none, the first not learned.

### 2.12 Routing and debug switches

Hash only, never `?query` (same sandbox constraint as the tree). Form: `#<view>[/<section>][&flag[=value]]...`

- Views: `#home`, `#t4` ... `#t14`. Sections: `hook`, `intuition`, `engine`, `maths`, `tryit`, `deeper`, `quiz`. Example: `#t9/tryit`.
- Flags: `theme=light|dark`, `level=1..5`, `nogl` (force the flat stage), `rm` (force reduced motion), `nointro`, `tier=high|medium|low`, `focus=<widgetId>` (open that widget in the focus layer), `hide` (sheet hidden), `debug`.
- The knowledge tree can link straight to a concept with `modules/02-thermofluids/index.html#t8`.
- `history.replaceState` on section change, `pushState` on concept change, so Back steps through concepts.

### 2.13 Keyboard, focus, screen readers

- `[` and `]` or `Alt+Left/Right`: previous and next concept. `1` to `7`: jump to a section. `H`: hide or show the lesson. `F` on a focused widget: focus layer. `/`: search. `Esc`: close the focus layer, menu or search.
- All sliders are native `input[type=range]` (arrow keys work). Every draggable plot handle is also a focusable element moved by arrow keys (Shift for 10x steps) with an `aria-valuetext`.
- The stage canvas has `role="img"` and an `aria-label` that the current beat sets in plain words ("A converging-diverging duct. Air accelerates to Mach 1 at the throat; a shock stands two thirds of the way down the diverging part."). Readouts are an `aria-live="polite"` region, throttled to one update per second.
- Focus rings: 2 px, `--s-focus` on the sheet, white on the stage. Touch targets 44 px minimum. No text under 14 px anywhere, including axis labels drawn on canvas.

### 2.14 Reduced motion

Under `prefers-reduced-motion: reduce` or the `rm` flag: the stage draws a still frame of streaks (long-exposure look) and redraws only when a parameter changes; camera moves are cuts with a 150 ms fade; widgets show end states without tweening; the intro uses `Show me` steps; the live CFD widget advances only on `Step` / `Run 200` buttons. Nothing is lost except motion.

### 2.15 No WebGL: the flat stage

The Rig is, by construction, a side view of a duct, so the flat version is a faithful drawing, not a consolation. **Both renderers draw the same simulation state** (section 4.2). The flat renderer (`#st2d`, Canvas 2D) starts first on every device, so there is never an empty stage; the 3D renderer cross-fades in over 400 ms when three.js has loaded and its shaders compile. The flat stage is used permanently when WebGL is missing, when the CDN is unreachable, when shader compilation fails, under `#nogl`, or when the watchdog steps down past `low`. In that case a one-time 14 px note appears in the dock: "Showing the flat view of the rig. Everything still works." All dock controls, grips, probes and beats behave identically.

---

## 3. Visual system

Use the knowledge tree's tokens verbatim. Copy this `:root` block into `styles.css` unchanged, then add only the module tokens listed under it.

```css
:root{
  --stage:#0c0f14;--stage-glow:#262d38;--stage-raise:#171b22;
  --ink:#f4f1ea;--ink-2:#f4f1eab8;--ink-3:#f4f1ea80;--line:#f4f1ea29;
  --accent:#ff4f00;--accent-hover:#ff6a26;--accent-text:#ff7a3d;--on-accent:#1a0b03;
  --sheet:#f7f5f0;--surface:#fff;--tile:#efebe3;--s-ink:#16181d;--s-ink-2:#555b66;--s-ink-3:#6f7580;--s-line:#e4e0d8;--s-accent-text:#b93a00;--s-focus:#16181d;
  --ctl:#171b2299;
  --f-ui:"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --f-serif:"Instrument Serif",Georgia,"Times New Roman",serif;
  --f-mono:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;
  --ease-out:cubic-bezier(.16,1,.3,1);--ease-io:cubic-bezier(.65,0,.35,1);
  --t-fast:150ms;--t-med:250ms;--t-sheet:420ms;
  --shadow-pop:0 0 0 1px rgba(0,0,0,.08),0 16px 48px rgba(0,0,0,.4);
}
@media (prefers-color-scheme:dark){:root{--sheet:#14171c;--surface:#1c2027;--tile:#242932;--s-ink:#f4f1ea;--s-ink-2:#a9aeb8;--s-ink-3:#8a909b;--s-line:#2b3038;--s-accent-text:#ff7a3d;--s-focus:#f4f1ea}}
html.theme-light{ /* light sheet values again */ color-scheme:light }
html.theme-dark{ /* dark sheet values again */ color-scheme:dark }
```

Module additions (the only new tokens):

| Token | Light | Dark | Use |
|---|---|---|---|
| `--cold` | `#1f6fd6` | `#3f9cff` | Cold-air series in plots on the sheet (the light value is darkened for contrast on paper) |
| `--hot` | `#d8420a` | `#ff7a2e` | Hot-gas series |
| `--metal` | `#7c838b` | `#b9bec5` | Walls, blades, hardware in diagrams |
| `--good` | `#1a7f4b` | `#6cffb0` | Correct answer, "attached", "converged" (always paired with an icon or word) |
| `--warn` | `#b93a00` | `#ff7a3d` | Wrong answer, "separated", "choked", "diverged" (same) |
| `--plot-grid` | `#16181d14` | `#f4f1ea14` | Plot grid lines |
| `--shadow-sheet` | `0 0 0 1px rgba(0,0,0,.06), -24px 0 64px rgba(0,0,0,.35)` (wide) / `0 -24px 64px rgba(0,0,0,.35)` (bottom sheet) | same | |

**Fonts**: one request, identical to the tree: `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap`. Instrument Serif italic is reserved for hooks and analogies (the teacher saying "think of it like"). JetBrains Mono for every number that changes, with `tabular-nums`.

**Type scale** (same as the tree): H1 stage 30/34 (phone 24/28) 600; H1 sheet 28/32 (phone 24/28) 600; H2 20/26 600; body 16/24, max 62 characters per line; sheet summary 17/26; small 14/20; eyebrow 14/16 600 uppercase 0.08em; analogy 22/30 serif italic on the sheet, 19/26 on the stage; readout value 34/36 mono (phone 26/28); mono small 14/16. **Minimum 14 px everywhere.**

**Temperature ramp** (identical stops to the tree, plus one cold extension for expanding flows). Input is temperature in kelvin; `t = (T - 288.15) / 1585`:

| t | T | Hex |
|---|---|---|
| -0.10 and below | 130 K and below | `#2456c8` (frost blue; the only added stop) |
| 0.00 | 288 K (15 °C) | `#3f9cff` |
| 0.15 | 523 K | `#8fd0ff` |
| 0.37 | 873 K | `#ffd9a0` |
| 0.60 | 1,243 K | `#ff9a3c` |
| 0.82 | 1,573 K | `#ff4f00` |
| 1.00 | 1,873 K | `#fff1d6` |

Linear in sRGB between rows. `TF.ramp(T_K)` returns a CSS colour; `TF.rampRGB(T_K)` returns `[r,g,b]`. On the light sheet, plot lines coloured by temperature are drawn 2.5 px with a 1 px `--s-ink` 20% outline so the pale middle of the ramp stays visible.

**Hues allowed**: the accent, the temperature ramp, `--cold` / `--hot` (which are the two ends of the ramp), metal greys, and `--good` / `--warn` for feedback states. No per-chapter colours.

**Space, radius, shadow**: spacing 4, 8, 12, 16, 24, 32, 48. Radii: pills 999, icon buttons 12, cards and widgets 16, sheet 20, tiles 10. Shadows on the sheet and focus layer only.

**Icons**: inline SVG, 24 px grid, 1.75 px stroke, round caps, `currentColor`. No emoji, no icon fonts, no text glyphs as icons.

**Motion**: `--ease-out` for things arriving, `--ease-io` for camera and morphs. Camera flight 1,100 ms. Duct shape morph 700 ms. Sheet 420 ms. Parameter changes from sliders are immediate in the physics and reach the stage through a critically damped spring (time constant 0.25 s for dock sliders so they feel direct; 0.5 s for beat changes). No bounces, no parallax.

### 3.1 Lesson components (shared classes, defined by Builder A, used by B and C)

| Class | Renders as |
|---|---|
| `.lv-tag` | Small level tag ("Advanced") beside a heading; generated by core from `data-lv`. |
| `p` | Body text. |
| `.like` | Analogy block: 14 px label "Think of it like" in `--s-ink-3`, then the text in 22/30 serif italic. |
| `.hookline` | The section-opening hook sentence, 22/30 serif italic, no label. |
| `.surprise` | The counter-intuitive callout: tile background, 3 px `--accent` left rule, eyebrow "SURPRISE", body 17/26. One per concept, in Intuition. |
| `.keyidea` | One-sentence takeaway, 600 weight, tile background. At most one per section. |
| `.step` | A maths step: `.before` (words), `.eq` (display equation, horizontally scrollable if wider than the sheet), `.after` (words). Steps are numbered by CSS counter. |
| `.worked` | Worked example card: title, given values, then `<details>` "Show the working" with the steps and the answer in a `.answer` row (mono, boxed). |
| `.engine-facts` | A definition list of real-engine figures; each value in mono with "about" where typical. |
| `.widget` | Widget frame: title row (title, level tag, `Expand` button), body, optional `.widget-notice` ("What to notice" list), caption. Surface background, 16 px radius, 1 px `--s-line`. |
| `.predict` | Predict-then-reveal block (see 5.5). |
| `.refs` | Go-deeper reference list: author, title in italics, venue, year, and a one-line "read this for". |
| `.fold` | The level fold disclosure row. Generated by core. |
| `.tscroll` | Wrapper that lets a table scroll sideways on phone. |
| `.num` | Inline number in mono. |
| `dfn[data-term]` | Glossary term: dotted underline; tap or focus shows the one-line meaning from its `title` attribute in a popover. |
| `a[data-go]` | Link to another concept in this module (`data-go="t8"` or `"t8/maths"`). |
| `a[data-tree]` | Link to a knowledge-tree concept in another module (`data-tree="m4"`); core sets `href="../../knowledge-tree/index.html#concept-m4"`. |

---

## 4. The stage: the Rig in 3D and flat

### 4.1 Library and loading

three.js **0.160.0**, ES modules, from jsDelivr through an import map. Nothing else is fetched for the stage.

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
} }
</script>
```

Add-ons imported by `stage3d.js` (paths inside the `three@0.160.0` npm package):

```
examples/jsm/controls/OrbitControls.js
examples/jsm/postprocessing/EffectComposer.js
examples/jsm/postprocessing/RenderPass.js
examples/jsm/postprocessing/UnrealBloomPass.js
examples/jsm/postprocessing/OutputPass.js
```

(`EffectComposer`, `UnrealBloomPass` and `OutputPass` pull in `postprocessing/Pass.js`, `ShaderPass.js`, `MaskPass.js`, `shaders/CopyShader.js`, `shaders/LuminosityHighPassShader.js` and `shaders/OutputShader.js` by relative import; all are in the package.)

> **Check before building.** jsDelivr was not reachable from the session that wrote this spec, so these URLs are from the package layout of r160, not from a live fetch. Builder A must request each URL once and confirm a 200 (or record that the host is blocked in the build notes). If the builder's sandbox blocks the CDN, the page will show the flat stage there; that path is fully specified and is what reviewers will mostly see, so it must be excellent.

Loading rules:

- `stage3d.js` is the only `<script type="module">`. It uses **dynamic** `import('three')` inside `try/catch` so a blocked CDN is a handled case, not a console error storm.
- The classic scripts (core, concepts, flat stage) never wait for it. The flat stage is drawing within the first frame.
- If the module has not called `TF.stage.attachGL()` within 6 s, the page stays flat for the session.
- `renderer.compile(scene, camera)` then check `renderer.info.programs` diagnostics; on failure dispose and stay flat.

### 4.2 Architecture: one simulation, two renderers

```
concept beat / dock control / widget
        |  TF.stage.apply({scene, pose, params}) / TF.stage.set({...})
        v
  StageSim (stage-sim.js, no rendering)       <-- uses TF.gas (section 6)
   - current scene definition
   - params (springed towards targets)
   - field: geometry functions + flow state arrays
   - particles: Float32Array pool (x, y, z, eta, age, T, speed)
        |                         |
        v                         v
  Stage2D (stage2d.js)       StageGL (stage3d.js, optional)
  Canvas 2D side view        three.js scene
```

**Rule that makes blind testing possible** (as in the tree): scene definitions, fields, particles, grips, probes, layout and camera-pose maths must run with no renderer at all. `TF.stage.selfTest()` (section 9.3) exercises them in Node or jsdom.

A **scene definition** is a plain object registered by Builder A with `TF.stage.defineScene(def)`:

```js
{
  id: 'duct',
  defaults: { /* every param with its default */ },
  // Called when params change (after springing). Must be cheap (< 2 ms): it runs while a slider moves.
  field(params) -> {
    xMin, xMax,                         // rig-unit extent of the flow
    wallTop(x), wallBot(x),             // duct walls (y) at x; used by both renderers
    solids: [ {kind:'plate'|'blade'|'wedge'|'piston'|'box'|'heater', ...} ],
    sample(x, y) -> { u, v, T, rho, M, p },   // u, v in units of a0; T in K; rho, p relative to stagnation
    shocks: [ {x0,y0,x1,y1, strength} ], fans: [ {x,y,a0,a1} ],   // lines to draw
    label: 'plain-words description for aria-label',
    timeScale                           // rig units per second for u = 1
  },
  grips: [ {id, at(params)->[x,y], drag(params, x, y)->partialParams, label} ],   // orange handles on the Rig
  probes: true|false,                   // can the learner drag a probe along the flow?
  poses: { side, threeQuarter, ... }    // section 4.5
}
```

Particles are advected by `sample()`; they do not know which scene they are in. In the `duct` family a particle keeps a fixed fractional height `eta` in [-1, 1] and its y is `mid(x) + eta·half(x)`, which is exact for quasi-one-dimensional flow and makes crowding proportional to density with a constant seeding rate at the inlet. In other scenes particles integrate `dx = u·dt`, `dy = v·dt` (midpoint rule).

### 4.3 Coordinates and the hardware

- Flow runs from -X to +X. Y is up. The default camera is on +Z. The duct lives on x in [-5, 5]; inlet half-height 1.0; depth (z) 1.2. One rig unit is "about a hand span" and is never given a physical length on screen; physical numbers come from the readouts.
- **The night test stand**: same radial backdrop as the tree (`radial-gradient(ellipse 70% 62% at var(--sx) var(--sy), #262d38 0, #161a21 46%, #0c0f14 78%)`), a faint floor grid (lines `#f4f1ea0f`, 1 unit pitch) fading at 8 units, and two warm-grey support stands under the duct at x = -3.5 and 3.5.
- **The duct**: top and bottom walls are 0.06-thick warm-grey metal strips (`#8f969e`, roughness 0.45, metalness 0.9) following `wallTop(x)` and `wallBot(x)`; side walls are glass (see 4.6). Flanged inlet bellmouth at x = -5 and an open exit at x = 5 (or an end cap for the piston scene). Wall shape changes morph over 700 ms by interpolating the sampled wall arrays (96 stations).
- **Hardware inside**: plate, blades, wedge, piston, heater coil, roughness strips, control-volume box and mesh lines are simple extrusions in the same metal, or `--accent` outlines for things being talked about.

### 4.4 Scenes and their parameters

Builder A implements six scenes. Concept builders only ever pass parameters from these tables. Unknown keys are ignored with a console warning under `#debug`.

**`duct`** (used by `t4`, `t5`, `t8`, `t9`, `t10`, `t12`, intro)

| Param | Range, default | Meaning |
|---|---|---|
| `shape` | `straight` / `venturi` / `converging` / `cd` / `diffuser`; `straight` | Wall family. `venturi` and `cd` have the throat at x = 0. Shapes are cosine blends between inlet, throat and exit half-heights. |
| `throat` | 0.30 to 1.00; 1.00 | Throat area / inlet area. |
| `exitRatio` | 1.0 to 4.0; 1.0 | Exit area / throat area (`cd`, `diffuser`). |
| `mode` | `incompressible` / `compressible`; `compressible` | Incompressible uses continuity and Bernoulli with constant density and temperature. |
| `Min` | 0.05 to 3.0; 0.2 | Inlet Mach number for `straight` / `venturi` / `diffuser` when not driven by `pb`. Values above 1 give supersonic entry (the intro's twist). |
| `pb` | 0.02 to 1.00; null | Back pressure / inlet total pressure. When set (shapes `converging`, `cd`), the flow is solved by `TF.gas.nozzleProfile`, including a normal shock inside and the plume state outside. |
| `T0` | 250 to 2,000 K; 600 | Inlet total temperature. Sets the colours. |
| `p0` | kPa; 200 | Inlet total pressure, for readouts only. |
| `heat` | 0 to 1; 0 | Rayleigh heater between x = -1 and 1: total temperature rises linearly across it to `T0·(1 + heat·(T0max/T0 - 1))` where `T0max` is the thermal-choking value for the inlet Mach number; the flow is solved by `TF.gas.rayleigh`. A coil glows on the ramp colour. |
| `rough` | 0 to 1; 0 | Fanno friction over the whole straight duct: `4fL/D = rough·(4fL*/D at Min)`; solved by `TF.gas.fanno`. Wall roughness strips appear. |
| `overlay` | `none` / `gauges` / `cv` / `mesh` / `stations`; `none` | `gauges`: three wall pressure gauges (needle dials) at inlet, throat, exit. `cv`: an orange control-volume box between `cvX0` and `cvX1` with flux arrows on its faces. `mesh`: the duct drawn as `cells` finite-volume boxes, each filled with its own (piecewise constant) temperature colour. `stations`: numbered station rings. |
| `cells` | 8 to 200; 40 | For `overlay: 'mesh'`. |
| `cvX0`, `cvX1` | -5 to 5 | Control-volume faces. |
| `plume` | bool; true for `cd` and `converging` with `pb` | Draw the jet outside the exit: over-expanded oblique shocks, under-expanded fans, and shock diamonds with cell length `1.306·He·sqrt(Mj² - 1)` (He = exit height, Mj = fully expanded jet Mach number), fading over 5 cells. |

Grips: `throat` (drag vertically at x = 0), `exit` (drag vertically at x = 5, `cd` / `diffuser`), `cv0`, `cv1` (drag horizontally). Probe: yes.

**`piston`** (`t1`, `t2`, `t3`)

| Param | Range, default | Meaning |
|---|---|---|
| `V` | 0.15 to 1.00; 1.00 | Volume / full volume. The piston face is at x = -4 + 8·V; the far end (x = -4) is capped. |
| `T` | 150 to 1,200 K; 293 | Gas temperature (set by the widget's own thermodynamics; the stage does not compute it). |
| `p` | relative; 1 | For the gauge readout. |
| `insulated` | bool; true | Draws lagging around the barrel when true; when false, wavy heat arrows leave through the wall, scaled by `q` (-1 to 1). |
| `valve` | 0 to 1; 0 | Opens a nozzle in the end cap; a jet leaves, coloured by the tank temperature expanded to ambient. |

Particles here do not flow: they jitter with speed proportional to `sqrt(T)` and bounce inside the closed volume, so the crowding and the "springy crowd" are visible. Count is fixed, so halving `V` doubles the crowding. Grip: `piston` (drag horizontally).

**`plate`** (`t6`, `t7`, `t14`)

| Param | Range, default | Meaning |
|---|---|---|
| `U` | 1 to 100 m/s; 20 | Free-stream speed. |
| `L` | m; 1.0 | Plate length shown. Reynolds number at the end is `U·L/ν`. |
| `nu` | m²/s; 1.46e-5 | |
| `dpdx` | -1 to 1; 0 | Pressure-gradient knob: 0 flat plate; positive tilts the top wall open (adverse: the free stream slows linearly to `U·(1 - 0.6·dpdx)` at the end); negative closes it (favourable). |
| `trip` | `auto` / `laminar` / `turbulent`; `auto` | `auto` uses transition at `Re_x = 5e5`. |
| `yScale` | 1 to 200; 40 | Vertical exaggeration of the layer (always shown in a corner tag: "layer height x40"). |
| `overlay` | `none` / `profiles` / `eddies` / `mesh` / `yplus`; `profiles` | `profiles`: velocity-arrow combs at 5 stations. `eddies`: turbulent part gets rolling eddy glyphs sized from δ down to a cut-off. `mesh`: wall-normal mesh lines with first-cell height. |
| `resolve` | `rans` / `les` / `dns`; `dns` | For `overlay: 'eddies'`: `rans` shows only the mean profile (no eddies, smooth particles); `les` shows eddies larger than `cut`; `dns` shows all down to the Kolmogorov size. |
| `cut` | 0.02 to 1 (fraction of δ); 0.2 | LES cut-off size. |

Field from `TF.bl` (section 6.2). Laminar: Pohlhausen-type profile with thickness from Thwaites; separation where the Thwaites parameter reaches -0.09 (a recirculation bubble is drawn after it and particles there drift backwards). Turbulent: 1/7 power-law profile with `δ = 0.37 x / Re_x^0.2` from a virtual origin, plus random-walk jitter of particles inside δ. Turbulent separation uses Buri's criterion (section 6.2); it is a one-line engineering estimate, and the scene's corner tag says "turbulent separation: simple estimate". The whole layer comes from `TF.bl.march`, so the stage and the `t6-bl` widget always agree. Grip: `tilt` (drag the top wall's end, sets `dpdx`). Probe: yes (reports u, y, y+).

**`cascade`** (`t11`, `t5`)

| Param | Range, default | Meaning |
|---|---|---|
| `mode` | `single` / `row`; `single` | One airfoil in the duct, or a row of five (blade pitch stacked in y, duct walls removed). |
| `incidence` | -10° to 25°; 4° | Angle of attack (`single`) or incidence on the design inlet angle (`row`). |
| `camber` | `single`: Joukowski camber parameter k, 0 to 0.15; 0.05 (with thickness parameter `thick`, 0.03 to 0.15; 0.08). `row`: camber angle 0° to 50°; 30° | |
| `stagger` | 0° to 60°; 35° | `row` only. |
| `solidity` | 0.6 to 2.0; 1.2 | Chord / pitch, `row` only. |
| `kind` | `compressor` / `turbine`; `compressor` | `turbine` accelerates and turns the other way (camber 60° to 110° allowed). |
| `moving` | bool; false | Slides the row upwards at blade speed and switches the particle trails to the blade's frame of reference: the "rain when you run" view. |
| `overlay` | `none` / `pressure` / `triangles`; `pressure` | `pressure`: blade surfaces coloured by pressure coefficient (the ramp is not used here: suction side drawn with outward orange normals whose length is -Cp, pressure side inward blue). `triangles`: velocity triangles at inlet and exit. |

`single` uses the exact Joukowski solution (section 6.3) for streamlines and surface pressure up to stall; past the stall angle (`TF.foil.alphaStall`, an illustrative model: the section stalls when its inviscid lift coefficient passes 1.4 + 3k) the suction-side flow leaves the surface at 30% chord and a wake of slow, jittering particles fills behind it. `row` uses the guided-turning model in section 6.3 and reports the diffusion factor; stall when DF > 0.6. Grip: `pitch` (rotate the blade about its quarter-chord).

**`wedge`** (`t9`)

| Param | Range, default | Meaning |
|---|---|---|
| `M1` | 1.05 to 5.0; 2.0 | Upstream Mach number. |
| `theta` | -30° to 40°; 10° | Floor turns into the flow (positive: wedge, oblique shock) or away (negative: expansion corner, Prandtl-Meyer fan). |
| `strong` | bool; false | Show the strong-shock solution. |
| `T1` | K; 300 | For colours. |

Exact piecewise field: uniform upstream; for `theta > 0` a shock at wave angle β (or a detached bow shock drawn as a curved stand-off line with subsonic pocket when `theta > thetaMax`, flagged "detached"); for `theta < 0` a fan between Mach angles `μ1` and `μ2 - |theta|` with particles turning smoothly through it. Mach lines (faint) can be toggled. Grip: `corner` (drag to set `theta`).

**`engine`** (the "In the engine" beats, `t13`)

| Param | Range, default | Meaning |
|---|---|---|
| `focus` | `all` / `inlet` / `fan` / `bypass` / `compressor` / `diffuser` / `combustor` / `hpt` / `lpt` / `nozzle` / `fan-nozzle`; `all` | The focused zone keeps full colour and gets an `--accent` outline; the rest dims to 42%. |
| `flow` | bool; true | Particles through core and bypass, coloured with the tree's station temperatures at take-off (15, 50, 600, 1,600, 650, 550 °C) and crowded by pressure. |
| `stations` | bool; false | Station numbers 0, 2, 13, 25, 3, 4, 45, 5, 9, 19 as small mono labels. |
| `ghost` | `none` / `duct`; `none` | When `duct`, a miniature of the Rig's current shape is drawn beside the focused zone with a connecting leader: "your duct is this part". |
| `bars` | array or null | For `t13`: per-zone bars (exergy destroyed) standing on the engine. |

Geometry: revolve the tree's profile table (`design/spec.md` section 4.4: `lip`, `fanCaseIn`, `cowlOut`, `spinner`, `coreCowlOut`, `coreOuter`, `coreInner`, `plug`, liner lines) with a 180° cutaway facing the camera. Blade rows are **not** individually modelled: each row (fan, booster, 9 HPC rotor/stator pairs drawn as 5 bands, HPT, LPT) is a translucent warm-grey disc band with radial tick lines. Budget 40k triangles. This is a ghost for orientation, not the tree's hero model. In the flat renderer it is the tree's 2D section silhouette built from the same table. Position: the engine sits at 1/3 scale above the duct's stand; the camera flies up to it.

### 4.5 Camera poses

Perspective camera, FOV 28° (phone 34°). Poses are (azimuth from +Z about Y, elevation, target, fit box w x h in rig units); the camera distance is solved so the fit box fills the safe rectangle, then `setViewOffset` centres the target in the safe rectangle.

| Pose | az | el | target | fit box | Used for |
|---|---|---|---|---|---|
| `side` | 0° | 2° | (0, 0, 0) | 11 x 3.4 | Default on `phone` and for anything read against a plot (maths, try it). The flat renderer is always this pose. |
| `threeQuarter` | -28° | 14° | (0, 0, 0) | 11 x 4.2 | Default hook and intuition pose on `wide` and `pane`. |
| `throat` | -18° | 10° | (0.4, 0, 0) | 5 x 2.6 | Close on the throat and shock. |
| `exit` | 24° | 10° | (5.6, 0, 0) | 6 x 3.2 | The plume and shock diamonds. |
| `downPipe` | -72° | 6° | (-1, 0, 0) | 7 x 3.2 | Looking down the duct from the inlet; boundary layer and cascade drama. |
| `wall` | -12° | 6° | (1, -0.8, 0) | 5 x 1.8 | Close on the floor: boundary layer. |
| `engine` | -24° | 12° | engine centre | engine box 11 x 5 scaled | The engine scene. |
| `calm` | -20° | 18° | (0, 0, 0) | 14 x 5.5 | Go deeper and quiz. Air at half speed. |

Orbit (OrbitControls): azimuth ±80° from the pose, elevation -5° to 50°, zoom 0.6x to 2.2x, damping 0.08, no panning. A `Reset view` button returns to the pose. On `phone`, one finger drags grips and the probe; two fingers orbit and zoom, so the page's own scroll is never trapped (`touch-action: pan-y` on the stage band outside grips).

### 4.6 Air, glass and light

- **Particles**: one `InstancedMesh` of camera-facing quads stretched along the local velocity (a "streak"), custom `ShaderMaterial`, additive blending, depth write off. Length = `clamp(speed·0.18, 0.04, 0.9)` rig units; width 0.022 (phone 0.03); colour = ramp colour of the particle's temperature; alpha 0.75 fading in over the first 0.2 s of life and near the walls. Under reduced motion: static streaks 1.6 times longer, alpha 0.6.
- **Counts**: high 6,000, medium 3,000, low 1,200, flat renderer 900 (phone flat 500).
- **Glass side walls**: `MeshStandardMaterial`, colour `#c9ced4`, opacity 0.07, roughness 0.1, plus edge lines `#f4f1ea38`. No transmission or refraction (too costly, and it would bend the streaks, which carry meaning).
- **Shock sheet**: a quad at the shock, colour `#fff1d6`, additive, alpha 0.5 + 0.3·strength, with 0.03 thickness; bloom makes it glow. Oblique shocks and fan boundaries use the same sheet at their angles; fans at alpha 0.15.
- **Lights**: hemisphere (sky `#aeb8c8`, ground `#1a1410`, 0.55) and one key directional (`#fff1e0`, 1.1) from (4, 6, 5). No shadows. No environment map (the metal is matte enough to live without PMREM, which keeps start-up fast).
- **Post** (high and medium only): `RenderPass`, `UnrealBloomPass` (strength 0.55, radius 0.6, threshold 0.82; half resolution on medium), `OutputPass` (ACES tone mapping, sRGB). Low tier: renderer tone mapping only.
- **Grips**: 0.16-radius discs in `--accent` with a 44 px invisible hit proxy in screen space; on hover or focus they show their label ("Drag to squeeze the throat"). Dragging a grip writes params through the same path as a dock slider, and the matching dock slider moves with it.
- **Probe**: a thin vertical line with a 0.12 disc that the learner drags along x (and y in `plate`). The dock's readout strip shows Mach number, pressure, temperature (and speed in m/s) at the probe from `field.sample`. Default probe position is set by the beat.
- **Labels**: at most three direct labels on the Rig per beat (mono 14 px, `--ink-2`, with a 1 px leader), supplied by the beat as `labels: [{x, y, text}]`. No legends on the stage; the legend for the colour language lives in the home sheet and in a `?` popover on the dock.

### 4.7 The flat renderer

Canvas 2D, device pixel ratio capped at 2. Draws, back to front: backdrop gradient; floor line; plume and jet; duct interior fill (very dark, `#0c0f14` at 60% so the streaks read); particles as short `lineTo` strokes with round caps coloured by the ramp (`globalCompositeOperation = 'lighter'`); shocks and fans; hardware (walls, plate, blades, wedge, piston) in metal greys with a 1 px lighter top edge; overlays (gauges, control-volume box with flux arrows, mesh cells, velocity combs); grips; probe; labels. Same safe-rectangle fitting as the 3D camera, always the `side` pose. The engine scene uses the profile table's upper and lower section, filled with metal greys and the gas path tinted by the ramp, exactly like the tree's 2D section.

The flat renderer is the reference for correctness: anything the 3D renderer shows must be derivable from the same `field`.

### 4.8 Performance budgets and tiers

| | High | Medium | Low | Flat |
|---|---|---|---|---|
| Chosen when | fine pointer and hardwareConcurrency >= 8 (or unknown) | everything else | coarse pointer and (deviceMemory <= 4 or cores <= 4), or W < 600 | no WebGL, CDN blocked, `#nogl`, or stepped down |
| Pixel ratio cap | 2.0 | 1.5 | 1.25 | 2.0 (canvas 2D) |
| Triangles (cap) | 120k | 80k | 50k | n/a |
| Draw calls (cap) | 40 | 32 | 24 | n/a |
| Particles | 6,000 | 3,000 | 1,200 | 900 (phone 500) |
| Post | bloom + output | half-res bloom + output | none | none |
| Frame target | 60 fps | 60 fps | 30 fps minimum | 60 fps (30 on phone) |

- Watchdog: average frame time over the first 90 frames and over any 120-frame window; above 24 ms, step down one tier (high, medium, low, flat), store it in `jet-tf-tier`, never step up within a session.
- Simulation step: fixed 1/60 s, at most 2 sub-steps per frame. `field()` rebuild under 2 ms; solving a nozzle profile at 96 stations with bisection is well inside this.
- No per-frame allocation. Particle buffers are preallocated typed arrays; the instance matrix/attribute buffer is updated in place with `needsUpdate`.
- The render loop stops when the document is hidden, when the focus layer covers the stage, when the phone stage band is at the `read` snap, and under reduced motion (render on demand).
- Whole-page budgets: `index.html` target 550 KB, hard cap 700 KB uncompressed (no minification needed). Time to first stage frame under 1.5 s on a mid laptop from a warm cache. Idle main-thread work with the sheet at rest: stage only.

### 4.9 Stage API (what concept builders call)

```js
TF.stage.apply({ scene, pose, params, controls, labels, probeAt, speed })  // go to a beat; core calls this from section beats
TF.stage.set(partialParams)            // change params of the current scene (springed)
TF.stage.get()                         // { scene, params } (targets, not springed values)
TF.stage.sample(x, y)                  // field sample at a point, plus dimensional p [kPa], T [K], V [m/s]
TF.stage.on('change', fn) / .off(...)  // fires when params change from any source (dock, grip, widget, beat)
TF.stage.pulse(gripId)                 // one attention pulse on a grip
TF.stage.flash(text)                   // 2.4 s caption on the stage (aria-live), for widget-to-stage feedback
TF.stage.mode                          // 'gl' | 'flat'
```

`controls` in a beat defines the dock: `[{ key:'pb', label:'Back pressure', min:0.02, max:1, step:0.005, value:0.6, fmt: v => (v).toFixed(2) + ' p0', log:false }]` (sliders), or `{ key:'insulated', type:'toggle', label:'Insulated barrel' }`, or `{ key:'shape', type:'segmented', options:[['venturi','Venturi'],['cd','Nozzle']] }`. At most three controls per beat. A widget and the dock can drive the same param; both stay in sync through `change`.

---

## 5. Code architecture contract

### 5.1 Files and owners

```
modules/02-thermofluids/
  DESIGN.md                    this spec (nobody edits during the build; deviations go in BUILD-NOTES.md)
  index.html                   BUILT FILE. Never hand-edited. Produced by build.py.        (A runs the build)
  build.py                     assembles src/ into index.html                                  A
  BUILD-NOTES.md               deviations, test results, screenshots reviewed                  A (B, C append their sections)
  tools/
    prerender-math.js          Node script: TeX -> KaTeX HTML+MathML, used by build.py         A
    package.json               { "dependencies": { "katex": "0.16.11" } }  (node_modules not committed)  A
    selftest.js                Node runner for TF selfTests                                    A
  src/
    shell.html                 document skeleton with slots (5.2)                              A
    styles.css                 tokens, layout, chrome, lesson components, widget frame, controls   A
    styles-b.css               only rules under .t1- .t2- .t3- .t4- .t5- .t11- .t13- prefixes      B
    styles-c.css               only rules under .t6- .t7- .t8- .t9- .t10- .t12- .t14- prefixes     C
    core.js                    TF namespace, registry, store, router, levels, sheet rendering, quiz engine, search, boot   A
    gas.js                     TF.gas, TF.atm, TF.mu, TF.nasa, TF.bl, TF.foil (section 6; normative code given)            A
    ui.js                      TF.ui: slider, toggle, segmented, readout, predict, stepper, button                         A
    plot.js                    TF.plot: canvas plot helper with draggable handles                                          A
    stage-sim.js               StageSim, scenes, particles, grips, probe                                                   A
    stage2d.js                 flat renderer                                                                               A
    stage3d.js                 three.js renderer (ES module)                                                               A
    math-cache.json            TeX -> rendered HTML cache written by prerender-math.js (committed)                         A (generated)
    concepts/
      _shared-b.js             helpers shared by B's concepts (e.g. the state-diagram widget base)   B
      _shared-c.js             helpers shared by C's concepts (e.g. the synthetic turbulence field)  C
      t4.js t1.js t2.js t3.js t5.js t11.js t13.js                                                    B
      t6.js t8.js t9.js t10.js t12.js t7.js t14.js                                                   C
  exercises/                   section 8                                                             B and C
  models/README.md             one paragraph: the Rig is procedural and lives in src/stage-*.js      A
  assets/                      empty unless a builder needs a data file (none required)
```

**Nobody edits a file they do not own.** If B or C needs something from core, they write the request at the top of their `BUILD-NOTES.md` section and work around it locally in `_shared-*.js` meanwhile.

### 5.2 `shell.html` slots and the build

`shell.html` is a complete HTML document containing these literal slot comments, each replaced once by `build.py`:

```
<!--@STYLES-->      <style> styles.css + styles-b.css + styles-c.css </style>
<!--@IMPORTMAP-->   the import map from 4.1
<!--@CLASSIC-->     one classic <script> with, in order: core.js, gas.js, ui.js, plot.js, stage-sim.js, stage2d.js,
                    concepts/_shared-b.js, concepts/_shared-c.js,
                    concepts/t4.js, t1.js, t2.js, t3.js, t5.js, t11.js, t6.js, t8.js, t9.js, t10.js, t13.js, t12.js, t7.js, t14.js,
                    then the line  TF.boot();
<!--@MODULE-->      <script type="module"> stage3d.js </script>
```

`build.py` (Python 3, standard library only) does this:

1. Reads every source file as UTF-8. Fails with a clear message if one is missing, unless `--allow-missing` is given, in which case a missing concept file is replaced by a stub that registers the concept with its metadata from the table in 5.8 and a "This concept is being built" section, so A can build and screenshot before B and C finish.
2. **Wraps each classic file** as `/* ==== src/<path> ==== */ try{(function(TF){ ... })(window.TF=window.TF||{})}catch(e){(window.TF&&TF.fail)?TF.fail("<path>",e):console.error(e)}` so one file's error cannot blank the page. `core.js` is wrapped without the `try` (if core fails, the static fallback in the shell shows: module title, a sentence, and the back link).
3. **Math** (5.6): replaces every `\( ... \)` and `\[ ... \]` found in `src/concepts/*.js` with pre-rendered markup from `tools/prerender-math.js`, using and updating `src/math-cache.json`.
4. **Checks**, failing the build on any error: `node --check` on each wrapped classic file and on `stage3d.js` (as a module); no `</script` inside any source; no `font-size` or canvas font under 14 px in CSS (regex over `font(-size)?:\s*(\d+)px` and `font:\s*\d+ (\d+)px`); `styles-b.css` and `styles-c.css` contain only selectors starting with their allowed prefixes; every id in the route appears in a `TF.registerConcept({ id: '...'` call; no `localStorage` outside `core.js`; no `?` query usage of `location.search`.
5. Writes `index.html`, and `build-report.json` with byte sizes per source file, total size, math mode used, and the check results. Prints a one-line summary.
6. `python3 build.py --test` additionally runs `node tools/selftest.js` (section 9.3).

### 5.3 Namespaces and naming

- One global: `window.TF`. Concept files receive it as the wrapper argument and must not create other globals.
- Concept `tN` owns: DOM ids starting `tN-`, CSS classes starting `.tN-`, widget ids starting `tN-`, store keys through `ctx.store` only.
- Shared helpers from a builder's `_shared-*.js` hang off `TF.B` or `TF.C`.
- Content HTML is written with the raw template tag: `const html = TF.html;` then ``html`<p>...</p>` `` (it is `String.raw`, so backslashes in TeX survive). Do not use `${...}` inside content that contains equations; build such strings from separate pieces.
- Widgets draw with theme colours from `TF.theme()` (returns `{ink, ink2, ink3, line, surface, tile, accent, cold, hot, metal, good, warn, grid, fontUI, fontMono}` for the current theme) and must redraw on `ctx.onTheme`.
- Units in the UI: SI, temperatures in K with °C in brackets where an everyday feel helps, pressures in kPa or as ratios, Mach numbers to two or three decimals. Thousands separators with a comma (1,600 K). Decimal point, not comma.

### 5.4 The concept API

```js
TF.registerConcept({
  id: 't8',                               // required, matches the tree
  chapter: 3,                             // 1..5
  level: 3,                               // 1..5, from the tree
  title: 'Compressible flow & isentropic relations',   // exactly the tree's name
  short: 'Fast air',                      // <= 16 characters, for prev/next and the rail tooltip
  oneLine: 'Mach number, stagnation properties, the area rule and choking.',
  analogy: 'A crowd at a stadium gate: past a point, pushing harder gets no more people through.',
  everyday: { felt: 'Pinching a hose; a crowd at a gate', know: 'Flow through a hole has a top speed' },
  minutes: 45,
  prereqs: ['t3', 't5'], uses: ['i4', 'c2'],           // ids, any module
  stage: { scene: 'duct', pose: 'threeQuarter', params: { ... }, controls: [ ... ], labels: [ ... ], probeAt: 0 },
  beats: {                                // optional per-section overrides, merged over `stage`
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'nozzle', ghost: 'duct' } },
    maths:  { pose: 'side', params: { ... } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {                             // HTML strings; all seven keys required except quiz (see below)
    hook: html`...`, intuition: html`...`, engine: html`...`, maths: html`...`, tryit: html`...`, deeper: html`...`
  },
  quiz: [                                 // 3 to 5 questions
    { q: 'Question text', lv: 2,
      options: [ { t: 'Option text', ok: true, why: 'Shown when chosen: why it is right.' },
                 { t: 'Option text', why: 'Shown when chosen: why it is wrong.' } ] },
    { q: '...', lv: 3, numeric: { answer: 1.6875, tol: 0.01, unit: '' }, why: 'Worked reasoning shown after an attempt.' }
  ],
  widgets: {                              // keyed by widget id
    't8-mach': {
      title: 'The Mach dial', lv: 2, height: { wide: 420, phone: 520 },     // reserved height to avoid layout shift
      notice: ['One line per thing to notice', '...'],
      mount(el, ctx) { /* build DOM inside el; return the handle below */
        return { unmount() {}, resize(w, h) {}, onLevel(lv) {} };          // unmount is required
      }
    }
  },
  selfTest() { return [ { name: 'A/A* at M=2', got: TF.gas.A_Astar(2), want: 1.6875, tol: 1e-4 } ]; }   // optional
});
```

Rules:

- **Placing widgets**: in section HTML write `<div data-widget="t8-mach"></div>`. Core replaces it with the `.widget` frame and mounts lazily when it comes within 300 px of the sheet's viewport; it unmounts all of a concept's widgets when the learner leaves the concept. `mount` must be synchronous and take under 50 ms; heavy precomputation goes in the first animation frame.
- **Placing predictions**: `<div data-predict="t8-p1"></div>` with a matching entry in an optional `predicts: { 't8-p1': { prompt, options:[{t, ok, why}], reveal: html\`...\`, gate: 't8-gate' } }`. `gate` (optional) names a widget that stays blurred with a "Make your prediction first" cover until the learner answers.
- **`ctx`** passed to `mount`: `{ stage: TF.stage, gas: TF.gas, ui: TF.ui, plot: TF.plot, theme: TF.theme, level: <1..5>, reducedMotion: <bool>, layout: 'phone'|'pane'|'wide', focus: <bool, true when in the focus layer>, onTheme(fn), onResize(fn), anim(fn) -> stop, store: { get(k), set(k, v) }, flash(text) }`.
- **`ctx.anim(fn)`** runs `fn(dt, t)` on animation frames only while the widget is on screen, the tab is visible and motion is allowed; under reduced motion it calls `fn(0, 0)` once and returns. Widgets must not call `requestAnimationFrame` or `setInterval` directly.
- A widget must work from 320 px to 1,100 px wide and must not assume the stage is 3D.
- The quiz section is rendered by core from `quiz`; do not write it in `sections`.
- Levels inside sections: wrap advanced parts as `<div data-lv="4"> ... </div>`.

### 5.5 Shared helpers (Builder A provides; signatures are binding)

```js
TF.html                                   // String.raw
TF.fmt(x, sig = 3)                        // number -> string with sig figures, thousands commas, no exponent between 1e-3 and 1e6
TF.clamp, TF.lerp, TF.ramp(TK), TF.rampRGB(TK), TF.theme()
TF.el(tag, attrs, ...children)            // tiny DOM builder; attrs.class, attrs.on{Event}, attrs.style object

TF.ui.slider(parent, { label, min, max, step, value, unit, fmt, log, marks:[{v,label}], onInput }) -> { el, get(), set(v, silent) }
TF.ui.toggle(parent, { label, value, onChange }) -> { el, get(), set(v) }
TF.ui.segmented(parent, { label, options:[[value,label],...], value, onChange }) -> { el, get(), set(v) }
TF.ui.button(parent, { label, kind:'primary'|'outline'|'link', icon, onClick }) -> el
TF.ui.readout(parent, { label, unit, big }) -> { el, set(valueString, tone) }      // tone: null|'good'|'warn'
TF.ui.row(parent, ...) / TF.ui.grid(parent, cols)                                  // layout helpers for control areas
TF.ui.predict(parent, { prompt, options:[{t, ok, why}], onReveal }) -> { el, answered }   // the predict-then-reveal block
TF.ui.stepper(parent, { steps:[{ title, html, onEnter }], onStep }) -> { el, go(i) }      // "Step 2 of 5" walk-through with Back / Next
TF.ui.note(parent, text, tone)            // one-line feedback under a control

TF.plot(parent, {
  height, aspect,                         // one of these
  x: { min, max, label, log, ticks, fmt }, y: { ... }, y2: { ... } (optional right axis),
  series: [ { id, kind:'line'|'area'|'points'|'steps'|'bars', data:[[x,y],...] | fn(x), color, width, dash, label, axis:'y'|'y2', colorBy: fn(x,y)->css } ],
  bands: [ { x0, x1, color, label } ], lines: [ { x | y, color, dash, label } ], notes: [ { x, y, text, anchor } ],
  handles: [ { id, x, y, label, constrain(x,y)->[x,y], onDrag(x,y), onEnd } ],        // draggable, keyboard accessible
  hover: fn(x) -> [{ label, value }]      // crosshair readout
}) -> { el, set(partialOpts), redraw(), toPx(x,y), fromPx(px,py), destroy() }
```

`TF.plot` draws on a canvas at device pixel ratio, labels series directly at their right-hand end (no legend box unless more than four series), uses mono 14 px for ticks, re-reads `TF.theme()` on theme change, and redraws only when `set` or `redraw` is called or a handle moves.

**Predict-then-reveal** (`.predict`): a tile with the prompt (17/26, 600), option chips (44 px), and after a choice: the chosen chip turns `--good` or `--warn` with a tick or cross icon, the `why` text appears, a "Most people pick ..." line may follow if the option has `common: true`, and the gated widget or reveal content unblurs with a 250 ms fade. Answers are not stored; predictions are for thinking, not scoring.

**Quiz engine**: one question visible at a time with a "Question 2 of 4" progress row; options as full-width 48 px rows; on choosing, lock the question, show tick or cross, the `why` for the chosen option, and (if wrong) highlight the right one with its `why`; `Next question`. Numeric questions take a text input (decimal point or comma accepted), show "within 1%" style tolerance, allow three attempts then show the working. End card: score, a sentence ("3 of 4. The one you missed was about choking: here is the section again." with a link), `Try again`, and the next-step card. Pass mark 60%. Best score stored in `jet-tf-quiz`.

### 5.6 Maths rendering

Decision: **KaTeX 0.16.11, pre-rendered at build time**, so the page needs no maths JavaScript at run time and still reads correctly with the CDN blocked.

- Authors write TeX in concept files between `\(` `\)` and `\[` `\]`. Only static equations; numbers that change live are plain text in mono, not TeX.
- `tools/prerender-math.js` (Node, `katex@0.16.11` from npm, installed with `npm install` in `tools/`) renders each expression with `katex.renderToString(tex, { displayMode, output: 'htmlAndMathml', throwOnError: true, strict: 'warn' })`, strips the `<annotation>` element, and writes the result to `src/math-cache.json` keyed by display mode + TeX. `build.py` substitutes from the cache. A TeX error fails the build with the file and expression.
- `shell.html` loads the stylesheet `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css` with `onload="document.documentElement.classList.add('katex-ok')"`. KaTeX's CSS pulls its fonts from the same pinned path.
- **Fallback with the CDN blocked**: `styles.css` contains `html:not(.katex-ok) .katex-html{display:none}` so only the MathML half shows, rendered natively by the browser (MathML Core: Chromium 109+, Firefox, Safari), styled `math{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",var(--f-serif);font-size:1.12em}`. When `katex-ok` is set, KaTeX's own CSS hides the MathML half visually and keeps it for screen readers.
- **If Node or the katex package is unavailable to the builder**: `build.py --math=runtime` leaves the TeX in place wrapped as `<span class="tex" data-tex="...">` and the shell loads `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js` (deferred) and renders on mount; with the CDN also blocked the TeX source shows in mono inside the `.eq` block, which is still readable next to its before and after sentences. This mode is a last resort and must be recorded in `BUILD-NOTES.md`.
- TeX conventions: stagnation (total) quantities with subscript 0 (`T_0`, `p_0`); stations as subscripts 1, 2; `\gamma`, `c_p`, `c_v`, `R`; Mach number `M`; `\dot m` for mass flow; multiplication by thin space, not `\cdot`, except between numbers; units upright with `\,\text{kJ/kg}`.

### 5.7 CSS conventions

- Layout classes on `#app`: `phone`, `pane`, `wide`; theme classes on `html`: `theme-light`, `theme-dark` (absent = follow the system); state classes on `#app`: `intro`, `sheet-hidden`, `focus-open`, `flat`, `rm`.
- BEM-ish, short: `.sheet`, `.sheet-hd`, `.tabs`, `.tab`, `.sec`, `.sec-hd`, `.widget`, `.widget-hd`, `.widget-bd`, `.ctl` (a control row), `.ctl-label`, `.ctl-val`, `.rd` (readout), `.rd-v`, `.rd-l`, `.chip`, `.btn-p`, `.btn-o`, `.lnk`, `.ib` (icon button), `.pill` (as in the tree).
- Widgets lay out with two shared patterns so they all feel alike: `.w-split` (plot or canvas left, controls right, 60/40; stacks under 560 px of widget width with the canvas on top) and `.w-stack` (canvas on top, controls below in a 2-column grid; 1 column under 420 px). Controls always sit in a `.w-controls` block; live numbers in a `.w-readouts` row of `.rd`.
- Concept-specific CSS should be rare. Reach for the shared classes first.

### 5.8 Concept metadata table (used by the stub generator and as a cross-check)

| id | ch | lv | short | min | scene | prereqs | uses | Builder |
|---|---|---|---|---|---|---|---|---|
| t4 | 1 | 1 | Bernoulli | 35 | duct (venturi, incompressible) | f5 | t5, t11, i1 | B |
| t1 | 1 | 2 | First law | 40 | piston | f2 | t2, t3, c2 | B |
| t2 | 1 | 2 | Entropy | 45 | piston | t1 | t13, c5 | B |
| t3 | 1 | 2 | Gas properties | 35 | piston | t1 | t8, c6 | B |
| t5 | 2 | 2 | Control volumes | 40 | duct (cv overlay) | t1, t4, f3 | c1, t6, t8 | B |
| t11 | 2 | 2 | Airfoils & cascades | 45 | cascade | t4 | m1, m3 | B |
| t6 | 2 | 3 | Boundary layers | 50 | plate | t5, f4 | t7, m7, h2 | C |
| t8 | 3 | 3 | Fast air | 50 | duct (cd) | t3, t5 | t9, t10, i4 | C |
| t9 | 3 | 3 | Shocks | 55 | duct (cd), wedge | t8 | i2, i4 | C |
| t10 | 3 | 3 | Friction & heat | 45 | duct (straight, rough/heat) | t8 | i5, a7 | C |
| t13 | 4 | 4 | Exergy | 45 | engine | t2 | c5, m7 | B |
| t12 | 5 | 3 | CFD | 55 | duct (mesh overlay) | t5, f8, f9 | t14, m10 | C |
| t7 | 5 | 4 | Turbulence | 55 | plate (eddies) | t6, f12 | t14, m10 | C |
| t14 | 5 | 5 | LES & DNS | 50 | plate (eddies, resolve) | t7, t12 | m10, m13 | C |

---

## 6. Shared physics library (`src/gas.js`)

This code is **normative**. It was run under Node while writing this spec and produced the reference values in section 9.2. Builder A copies both blocks into `src/gas.js` unchanged (formatting may be tidied; behaviour may not change). Builders B and C call these functions and do not re-implement them, so the stage, the widgets and the exercises agree to the last digit.

### 6.1 Perfect-gas dynamics, atmosphere, NASA polynomials

```js
/* TF.gas — normative reference implementation (perfect gas, default gamma 1.4). Angles in radians. */
(function (TF) {
  const G = 1.4, sq = Math.sqrt, ln = Math.log, pow = Math.pow;
  function bisect(f, a, b, n) { let fa = f(a); for (let i = 0; i < (n || 80); i++) { const m = 0.5 * (a + b), fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return 0.5 * (a + b); }
  const gas = {
    G, R: 287.05, bisect,
    a: (T, g = G, R = 287.05) => sq(g * R * T),
    // isentropic ratios (static/total)
    T_T0: (M, g = G) => 1 / (1 + 0.5 * (g - 1) * M * M),
    p_p0: (M, g = G) => pow(1 + 0.5 * (g - 1) * M * M, -g / (g - 1)),
    rho_rho0: (M, g = G) => pow(1 + 0.5 * (g - 1) * M * M, -1 / (g - 1)),
    A_Astar: (M, g = G) => (1 / M) * pow((2 / (g + 1)) * (1 + 0.5 * (g - 1) * M * M), (g + 1) / (2 * (g - 1))),
    M_from_A: (ar, supersonic, g = G) => ar <= 1 ? 1 : supersonic ? bisect(M => gas.A_Astar(M, g) - ar, 1, 60) : bisect(M => gas.A_Astar(M, g) - ar, 1e-6, 1),
    M_from_p: (p_p0, g = G) => sq((2 / (g - 1)) * (pow(p_p0, -(g - 1) / g) - 1)),
    // mass flow per unit area: mdot/A = p0/sqrt(T0) * flowFn(M)   [SI, R in J/kg/K]
    flowFn: (M, g = G, R = 287.05) => sq(g / R) * M * pow(1 + 0.5 * (g - 1) * M * M, -(g + 1) / (2 * (g - 1))),
    // normal shock
    shock(M1, g = G) {
      const m2 = M1 * M1, p = 1 + (2 * g / (g + 1)) * (m2 - 1), r = (g + 1) * m2 / ((g - 1) * m2 + 2);
      return { M2: sq((1 + 0.5 * (g - 1) * m2) / (g * m2 - 0.5 * (g - 1))), p: p, rho: r, T: p / r, p0: pow(r, g / (g - 1)) * pow(1 / p, 1 / (g - 1)), ds_R: -ln(pow(r, g / (g - 1)) * pow(1 / p, 1 / (g - 1))) };
    },
    // oblique shock
    theta: (M, beta, g = G) => Math.atan(2 / Math.tan(beta) * (M * M * Math.sin(beta) ** 2 - 1) / (M * M * (g + Math.cos(2 * beta)) + 2)),
    thetaMax(M, g = G) { const mu = Math.asin(1 / M); let lo = mu, hi = Math.PI / 2; for (let i = 0; i < 80; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (gas.theta(M, a, g) < gas.theta(M, b, g)) lo = a; else hi = b; } const beta = 0.5 * (lo + hi); return { theta: gas.theta(M, beta, g), beta }; },
    beta(M, theta, strong, g = G) { const mx = gas.thetaMax(M, g); if (theta > mx.theta) return NaN; const mu = Math.asin(1 / M); return strong ? bisect(b => gas.theta(M, b, g) - theta, mx.beta, Math.PI / 2) : bisect(b => gas.theta(M, b, g) - theta, mu + 1e-9, mx.beta); },
    oblique(M1, theta, strong, g = G) { const beta = gas.beta(M1, theta, strong, g); if (isNaN(beta)) return null; const s = gas.shock(M1 * Math.sin(beta), g); return { beta, Mn1: M1 * Math.sin(beta), M2: s.M2 / Math.sin(beta - theta), p: s.p, rho: s.rho, T: s.T, p0: s.p0 }; },
    // Prandtl-Meyer
    nu: (M, g = G) => sq((g + 1) / (g - 1)) * Math.atan(sq((g - 1) / (g + 1) * (M * M - 1))) - Math.atan(sq(M * M - 1)),
    M_from_nu: (nu, g = G) => bisect(M => gas.nu(M, g) - nu, 1, 50),
    // Fanno (f = Fanning friction factor; 4fL*/D)
    fanno(M, g = G) { const m2 = M * M, k = 2 + (g - 1) * m2; return { fLD: (1 - m2) / (g * m2) + (g + 1) / (2 * g) * ln((g + 1) * m2 / k), T: (g + 1) / k, p: (1 / M) * sq((g + 1) / k), p0: (1 / M) * pow(k / (g + 1), (g + 1) / (2 * (g - 1))), s_R: ln(M * pow((g + 1) / k, (g + 1) / (2 * (g - 1)))) }; },
    M_from_fLD: (fLD, supersonic, g = G) => supersonic ? bisect(M => gas.fanno(M, g).fLD - fLD, 1, 60) : bisect(M => gas.fanno(M, g).fLD - fLD, 1e-3, 1),
    // Rayleigh
    rayleigh(M, g = G) { const m2 = M * M, d = 1 + g * m2; return { T0: 2 * (g + 1) * m2 * (1 + 0.5 * (g - 1) * m2) / (d * d), T: pow((1 + g) * M / d, 2), p: (1 + g) / d, p0: (1 + g) / d * pow((2 + (g - 1) * m2) / (g + 1), g / (g - 1)), s_cp: ln(m2 * pow((g + 1) / d, (g + 1) / g)) }; },
    M_from_T0(T0r, supersonic, g = G) { return T0r >= 1 ? 1 : supersonic ? bisect(M => gas.rayleigh(M, g).T0 - T0r, 1, 60) : bisect(M => gas.rayleigh(M, g).T0 - T0r, 1e-4, 1); },
    // C-D nozzle: ar = Ae/At, pb = back pressure / upstream total pressure
    nozzle(ar, pb, g = G) {
      const Msub = gas.M_from_A(ar, false, g), Me = gas.M_from_A(ar, true, g);
      const pb1 = gas.p_p0(Msub, g), pb3 = gas.p_p0(Me, g), pb2 = pb3 * gas.shock(Me, g).p;
      const out = { pb1, pb2, pb3, Me_design: Me, choked: pb < pb1 };
      if (pb >= pb1) { // fully subsonic (venturi)
        const Mx = gas.M_from_p(Math.min(pb, 1), g); out.regime = 'subsonic'; out.Me = Mx; out.Astar_At = 1 / (gas.A_Astar(Math.max(Mx, 1e-9), g) / ar); out.mdot = out.Astar_At; return out;
      }
      out.mdot = 1; out.Astar_At = 1;
      if (pb > pb2) { // normal shock inside the diverging part
        const K = pow(2 / (g + 1), (g + 1) / (g - 1)) / (pb * ar * pb * ar);
        const MeS = sq(-1 / (g - 1) + sq(1 / ((g - 1) * (g - 1)) + 2 / (g - 1) * K));
        const p0r = pb / gas.p_p0(MeS, g), M1 = bisect(M => gas.shock(M, g).p0 - p0r, 1, Me);
        out.regime = 'shock-inside'; out.Me = MeS; out.p0r = p0r; out.Mshock = M1; out.As_At = gas.A_Astar(M1, g); return out;
      }
      out.Me = Me; out.pe = pb3;
      if (pb > pb3 * 1.0005) { out.regime = 'overexpanded'; const Mn = sq(1 + (g + 1) / (2 * g) * (pb / pb3 - 1)); out.beta = Math.asin(Math.min(1, Mn / Me)); out.Mj = gas.M_from_p(pb, g); return out; }
      if (pb >= pb3 * 0.9995) { out.regime = 'design'; out.Mj = Me; return out; }
      out.regime = 'underexpanded'; out.Mj = gas.M_from_p(pb, g); out.turn = gas.nu(out.Mj, g) - gas.nu(Me, g); return out;
    },
    // distribution along a nozzle: areaFn(x) gives A/At on [x0,x1], throat at xt. Returns arrays M, p (p/p01), T (T/T0).
    nozzleProfile(areaFn, xs, xt, pb, g = G) {
      const ar = areaFn(xs[xs.length - 1]), st = gas.nozzle(ar, pb, g), M = [], p = [], T = [];
      xs.forEach(x => {
        const a = areaFn(x); let m, p0 = 1;
        if (st.regime === 'subsonic') m = gas.M_from_A(a / st.Astar_At, false, g);
        else if (x <= xt) m = gas.M_from_A(a, false, g);
        else if (st.regime === 'shock-inside') { if (a < st.As_At) m = gas.M_from_A(a, true, g); else { p0 = st.p0r; m = gas.M_from_A(a * st.p0r, false, g); } }
        else m = gas.M_from_A(a, true, g);
        M.push(m); p.push(p0 * gas.p_p0(m, g)); T.push(gas.T_T0(m, g));
      });
      return { M, p, T, state: st };
    }
  };
  // ISA atmosphere to 20 km: returns {T [K], p [Pa], rho, a}
  TF.atm = h => { const T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * pow(T / 288.15, 5.25588) : 22632.1 * Math.exp(-(h - 11000) / 6341.62); return { T, p, rho: p / (287.05 * T), a: sq(1.4 * 287.05 * T) }; };
  TF.mu = T => 1.458e-6 * pow(T, 1.5) / (T + 110.4); // Sutherland, air, Pa s
  // NASA 7-coefficient polynomials (GRI-Mech 3.0 thermo data): [W g/mol, Tmid, low[5], high[5]]
  const SP = {
    N2: [28.0134, 1000, [3.298677, 1.4082404e-3, -3.963222e-6, 5.641515e-9, -2.444854e-12], [2.92664, 1.4879768e-3, -5.68476e-7, 1.0097038e-10, -6.753351e-15]],
    O2: [31.9988, 1000, [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12], [3.28253784, 1.48308754e-3, -7.57966669e-7, 2.09470555e-10, -2.16717794e-14]],
    AR: [39.948, 1000, [2.5, 0, 0, 0, 0], [2.5, 0, 0, 0, 0]],
    CO2: [44.0095, 1000, [2.35677352, 8.98459677e-3, -7.12356269e-6, 2.45919022e-9, -1.43699548e-13], [3.85746029, 4.41437026e-3, -2.21481404e-6, 5.23490188e-10, -4.72084164e-14]],
    H2O: [18.01528, 1000, [4.19864056, -2.0364341e-3, 6.52040211e-6, -5.48797062e-9, 1.77197817e-12], [3.03399249, 2.17691804e-3, -1.64072518e-7, -9.7041987e-11, 1.68200992e-14]]
  };
  const RU = 8.314462618;
  TF.nasa = {
    SP, AIR: { N2: 0.7808, O2: 0.2095, AR: 0.0097 },
    cpR: (sp, T) => { const s = SP[sp], a = T < s[1] ? s[2] : s[3]; return a[0] + T * (a[1] + T * (a[2] + T * (a[3] + T * a[4]))); },
    // mole fractions X -> {cp, R [J/kg/K], gamma, W}
    mix(X, T) { let W = 0, c = 0; for (const k in X) { W += X[k] * SP[k][0]; c += X[k] * TF.nasa.cpR(k, T); } const R = RU / W * 1000, cp = c * RU / W * 1000; return { cp, R, gamma: cp / (cp - R), W }; },
    // lean kerosene (C12H23) products at equivalence ratio phi <= 1, complete combustion: {X, far}
    products(phi) { const o = 17.75 / phi, n = o * 0.7808 / 0.2095, ar = o * 0.0097 / 0.2095, m = { CO2: 12, H2O: 11.5, O2: o - 17.75, N2: n, AR: ar }; let t = 0; for (const k in m) t += m[k]; const X = {}; for (const k in m) X[k] = m[k] / t; return { X, far: 167.315 / (o * 31.9988 + n * 28.0134 + ar * 39.948) }; },
    dh(X, T1, T2, n = 400) { let s = 0; const d = (T2 - T1) / n; for (let i = 0; i < n; i++) s += TF.nasa.mix(X, T1 + (i + 0.5) * d).cp * d; return s; }
  };
  TF.gas = gas;
})(typeof window !== 'undefined' ? (window.TF = window.TF || {}) : (globalThis.TF = globalThis.TF || {}));
```

Notes for users of `TF.gas`:

- Ratios are static over total (`p_p0`) or downstream over upstream (`shock().p`, `shock().p0`). Fanno and Rayleigh functions return ratios to the sonic (starred) state.
- `fanno().fLD` is `4 f L*/D` with the **Fanning** friction factor `f`. The Darcy (Moody-chart) factor is four times larger, so with a Darcy factor `f_D` the same group is `f_D L*/D`.
- `nozzle(ar, pb)` returns the three critical back-pressure ratios (`pb1` first choking, `pb2` normal shock at the exit, `pb3` design) and the regime: `subsonic`, `shock-inside` (with `As_At`, the area ratio where the shock stands, and `Mshock`), `overexpanded` (with the oblique shock angle `beta` at the lip), `design`, or `underexpanded` (with the Prandtl-Meyer turning `turn` at the lip). `Mj` is the fully expanded jet Mach number used for the shock-diamond spacing.
- NASA polynomial coefficients are the GRI-Mech 3.0 thermodynamic data (seven-coefficient form, two temperature ranges split at 1,000 K), checked digit for digit against Cantera's `gri30.yaml`. `cp/R = a1 + a2 T + a3 T² + a4 T³ + a5 T⁴`. Valid from 300 K (200 K for O2, CO2, H2O) to 3,500 K or more. Dry air is taken as 78.08% N2, 20.95% O2, 0.97% Ar by mole.

### 6.2 Boundary layers, airfoil, cascade, the live CFD solver and the exergy cycle

```js
/* TF.bl, TF.foil, TF.cascade, TF.q1d, TF.cycle — normative reference implementations. */
(function (TF) {
  const sq = Math.sqrt, ln = Math.log, pow = Math.pow, PI = Math.PI;
  // ---------- boundary layers ----------
  TF.bl = {
    lam: (x, U, nu) => { const r = sq(U * x / nu); return { Re: r * r, d99: 5.0 * x / r, dstar: 1.7208 * x / r, theta: 0.664 * x / r, cf: 0.664 / r, H: 2.59 }; },
    turb: (x, U, nu) => { const Re = U * x / nu, d = 0.37 * x / pow(Re, 0.2); return { Re, d99: d, dstar: d / 8, theta: 7 * d / 72, cf: 0.0592 / pow(Re, 0.2), H: 9 / 7 }; },
    // Thwaites' method. xs: stations (m), Ue: edge speed at each (m/s). Returns arrays and the separation index (or -1).
    thwaites(xs, Ue, nu) {
      const n = xs.length, theta = [0], lam = [0], H = [2.61], cf = [0]; let I = 0, sep = -1;
      for (let i = 1; i < n; i++) {
        const dx = xs[i] - xs[i - 1]; I += 0.5 * (pow(Ue[i], 5) + pow(Ue[i - 1], 5)) * dx;
        const t2 = 0.45 * nu * I / pow(Ue[i], 6), dU = (Ue[Math.min(i + 1, n - 1)] - Ue[i - 1]) / (xs[Math.min(i + 1, n - 1)] - xs[i - 1]);
        const l = Math.max(-0.1, Math.min(0.1, t2 * dU / nu));
        theta.push(sq(t2)); lam.push(l);
        H.push(l >= 0 ? 2.61 - 3.75 * l + 5.24 * l * l : 2.088 + 0.0731 / (l + 0.14));
        const S = l >= 0 ? 0.22 + 1.57 * l - 1.8 * l * l : 0.22 + 1.402 * l + 0.018 * l / (l + 0.107);
        cf.push(2 * nu * S / (Ue[i] * sq(t2)));
        if (sep < 0 && l <= -0.09) sep = i;
      }
      return { theta, lam, H, cf, sep };
    },
    // March a boundary layer along a wall. xs (m), Ue (m/s) arrays; opts.trip = 'auto' | 'laminar' | 'turbulent' | x position (m).
    // Laminar by Thwaites; transition at Re_x = 5e5 ('auto'); turbulent by the momentum-integral equation with H = 1.4 and
    // cf = 0.0251 Re_theta^-1/4 (the 1/7-power law); turbulent separation by Buri's criterion (theta/Ue)(dUe/dx) Re_theta^1/4 < -0.06.
    // Returns per-station arrays: state (0 laminar, 1 turbulent, 2 separated), theta, delta, H, cf, lam, plus xTrans and xSep (or null).
    march(xs, Ue, nu, opts = {}) {
      const n = xs.length, L = TF.bl.thwaites(xs, Ue, nu), trip = opts.trip === undefined ? 'auto' : opts.trip;
      const out = { state: [], theta: [], delta: [], H: [], cf: [], lam: L.lam, xTrans: null, xSep: null }; let turb = false, sep = false, th = 0;
      for (let i = 0; i < n; i++) {
        const dU = i === 0 ? 0 : (Ue[Math.min(i + 1, n - 1)] - Ue[i - 1]) / (xs[Math.min(i + 1, n - 1)] - xs[i - 1]);
        if (!turb && !sep && i > 0) {
          const want = trip === 'turbulent' ? xs[i] > 0.02 * xs[n - 1] : trip === 'laminar' ? false : trip === 'auto' ? Ue[i] * xs[i] / nu > 5e5 : xs[i] >= trip;
          if (want) { turb = true; th = L.theta[i]; out.xTrans = xs[i]; }
          else if (L.sep >= 0 && i >= L.sep) { sep = true; out.xSep = xs[i]; }
        }
        if (sep) { const j = out.theta.length - 1; out.state.push(2); out.theta.push(out.theta[j]); out.delta.push(out.delta[j] + 0.25 * (xs[i] - xs[i - 1])); out.H.push(4); out.cf.push(0); continue; }
        if (!turb) { out.state.push(0); out.theta.push(L.theta[i]); out.delta.push(L.theta[i] * 7.53); out.H.push(L.H[i]); out.cf.push(L.cf[i]); continue; }
        const dx = xs[i] - xs[i - 1], Rt = Math.max(Ue[i] * th / nu, 1), cf = 0.0251 / pow(Rt, 0.25);
        if (out.xTrans !== xs[i]) th += dx * (cf / 2 - 3.4 * th / Ue[i] * dU);
        if (th / Ue[i] * dU * pow(Rt, 0.25) < -0.06) { sep = true; out.xSep = xs[i]; }
        out.state.push(sep ? 2 : 1); out.theta.push(th); out.delta.push(th * 72 / 7); out.H.push(sep ? 2.8 : 1.4); out.cf.push(sep ? 0 : cf);
      }
      return out;
    },
    // laminar profile shape u/U at eta = y/delta, from Thwaites lambda (Pohlhausen quartic, Lambda scaled so that lambda = -0.09 gives zero wall shear)
    lamProfile: (eta, lam) => { if (eta >= 1) return 1; const L = Math.max(-12, Math.min(12, lam / 0.09 * 12)); return 2 * eta - 2 * pow(eta, 3) + pow(eta, 4) + L / 6 * eta * pow(1 - eta, 3); },
    turbProfile: eta => eta >= 1 ? 1 : pow(Math.max(eta, 0), 1 / 7),
    // law of the wall (Spalding's single formula, kappa = 0.41, B = 5.0): returns u+ for a given y+
    uplus(yp) { const k = 0.41, B = 5.0, f = u => u + Math.exp(-k * B) * (Math.exp(k * u) - 1 - k * u - pow(k * u, 2) / 2 - pow(k * u, 3) / 6) - yp; return TF.gas.bisect(f, 0, Math.max(30, yp)); }
  };
  // ---------- Joukowski airfoil (exact potential flow) ----------
  // e: thickness parameter (0.02..0.15), k: camber parameter (0..0.2), alpha in radians. Unit free-stream speed.
  TF.foil = {
    setup(e, k) { const cx = -e, cy = k, a = Math.hypot(1 + e, k), beta = Math.asin(k / a); return { cx, cy, a, beta }; },
    // complex velocity (u, v) at a point zeta=(X,Y) of the circle plane, mapped to the airfoil plane
    vel(f, alpha, X, Y) {
      const G = 4 * PI * f.a * Math.sin(alpha + f.beta), dx = X - f.cx, dy = Y - f.cy, r2 = dx * dx + dy * dy;
      // W = e^{-i al} - e^{i al} a^2/(d^2) + i G/(2 pi d)
      const ca = Math.cos(alpha), sa = Math.sin(alpha), d2r = dx * dx - dy * dy, d2i = 2 * dx * dy, m4 = r2 * r2, a2 = f.a * f.a;
      let wr = ca - a2 * (ca * d2r + sa * d2i) / m4 + (G / (2 * PI)) * dy / r2;
      let wi = -sa - a2 * (sa * d2r - ca * d2i) / m4 + (G / (2 * PI)) * dx / r2;
      // divide by dz/dzeta = 1 - 1/zeta^2
      const z2r = X * X - Y * Y, z2i = 2 * X * Y, zm = z2r * z2r + z2i * z2i, qr = 1 - z2r / zm, qi = z2i / zm, qm = qr * qr + qi * qi;
      const ur = (wr * qr + wi * qi) / qm, ui = (wi * qr - wr * qi) / qm;
      return { u: ur, v: -ui };            // W = u - i v
    },
    map: (X, Y) => { const m = X * X + Y * Y; return [X + X / m, Y - Y / m]; },
    // illustrative stall model shared by the stage and the widget: the section stalls when the inviscid lift coefficient passes clMax
    clMax: k => 1.4 + 3 * k,
    alphaStall(e, k) { const f = TF.foil.setup(e, k), chord = TF.foil.surface(e, k, 0, 90).chord; return Math.asin(Math.min(1, TF.foil.clMax(k) * chord / (8 * PI * f.a))) - f.beta; },
    // surface: n points round the circle from the trailing edge. Returns x, y (airfoil plane), cp, and chord-normalised xc.
    surface(e, k, alpha, n = 180) {
      const f = TF.foil.setup(e, k), pts = []; let xmin = 1e9, xmax = -1e9;
      for (let i = 0; i < n; i++) {
        const th = -f.beta + 2 * PI * (i + 0.5) / n, X = f.cx + f.a * Math.cos(th), Y = f.cy + f.a * Math.sin(th), z = TF.foil.map(X, Y), w = TF.foil.vel(f, alpha, X, Y);
        pts.push({ x: z[0], y: z[1], cp: 1 - (w.u * w.u + w.v * w.v), upper: i < n / 2 }); xmin = Math.min(xmin, z[0]); xmax = Math.max(xmax, z[0]);
      }
      const chord = xmax - xmin; pts.forEach(p => p.xc = (p.x - xmin) / chord);
      return { pts, chord, cl: 8 * PI * f.a * Math.sin(alpha + f.beta) / chord, f };
    }
  };
  // ---------- compressor cascade, mean-line (angles in degrees from axial, incompressible, constant axial velocity) ----------
  TF.cascade = function ({ stagger = 35, camber = 30, solidity = 1.2, incidence = 0 }) {
    const r = PI / 180, k1 = stagger + camber / 2, k2 = stagger - camber / 2, a1 = k1 + incidence;
    const a2 = (k2 + 0.23 * camber / sq(solidity)) / (1 - 0.002 * camber / sq(solidity));      // Carter's rule, circular-arc camber
    const dH = Math.cos(a1 * r) / Math.cos(a2 * r), DF = 1 - dH + Math.cos(a1 * r) * (Math.tan(a1 * r) - Math.tan(a2 * r)) / (2 * solidity);
    const omega = 0.02 + 0.15 * pow(incidence / 8, 2) + 0.6 * Math.max(0, DF - 0.6);       // illustrative loss bucket
    return { a1, a2, turning: a1 - a2, deviation: a2 - k2, deHaller: dH, Cp: 1 - dH * dH - omega, CpIdeal: 1 - dH * dH, DF, omega, stalled: DF > 0.6 };
  };
  // ---------- quasi-1D Euler nozzle solver (finite volume, Rusanov flux, local time stepping) ----------
  // Non-dimensional: p0 = rho0 = 1, R = 1, so T0 = 1 and a0 = sqrt(g). area(x) on [0, L].
  TF.q1d = function ({ N = 100, L = 3, area = x => 1 + 2.2 * (x - 1.5) * (x - 1.5), pb = 0.6784, cfl = 0.8, order = 1, g = 1.4 }) {
    const dx = L / N, xc = [], Af = [], Ac = []; for (let i = 0; i <= N; i++) Af.push(area(i * dx)); for (let i = 0; i < N; i++) { xc.push((i + 0.5) * dx); Ac.push(area((i + 0.5) * dx)); }
    let W = []; for (let i = 0; i < N; i++) { const p = 1 - (1 - pb) * xc[i] / L; W.push([pow(p, 1 / g), 0.1, p]); }   // [rho, u, p]
    const cons = w => [w[0], w[0] * w[1], w[2] / (g - 1) + 0.5 * w[0] * w[1] * w[1]];
    const prim = U => { const u = U[1] / U[0]; return [U[0], u, (g - 1) * (U[2] - 0.5 * U[0] * u * u)]; };
    const flux = w => { const E = w[2] / (g - 1) + 0.5 * w[0] * w[1] * w[1]; return [w[0] * w[1], w[0] * w[1] * w[1] + w[2], w[1] * (E + w[2])]; };
    const sp = w => Math.abs(w[1]) + sq(g * w[2] / w[0]);
    const rus = (l, r) => { const fl = flux(l), fr = flux(r), ul = cons(l), ur = cons(r), s = Math.max(sp(l), sp(r)); return [0, 1, 2].map(k => 0.5 * (fl[k] + fr[k]) - 0.5 * s * (ur[k] - ul[k])); };
    const lim = (a, b) => a * b <= 0 ? 0 : a * b * (a + b) / (a * a + b * b + 1e-12);        // van Albada
    let faceMdot = [];
    function rhs(W) {
      const u1 = Math.max(W[0][1], 0), T = 1 - (g - 1) / (2 * g) * u1 * u1, pin = pow(T, g / (g - 1)), gin = [pin / T, u1, pin];   // inlet: p0, T0 fixed, u extrapolated
      const e = W[N - 1], gout = e[1] >= sq(g * e[2] / e[0]) ? e.slice() : [e[0], e[1], pb];                                 // outlet: fix p if subsonic
      const G = [gin].concat(W, [gout]), F = [];
      for (let f = 0; f <= N; f++) {
        let l = G[f], r = G[f + 1];
        if (order === 2 && f >= 1 && f <= N - 1) { l = [0, 1, 2].map(k => G[f][k] + 0.5 * lim(G[f][k] - G[f - 1][k], G[f + 1][k] - G[f][k])); r = [0, 1, 2].map(k => G[f + 1][k] - 0.5 * lim(G[f + 1][k] - G[f][k], G[f + 2][k] - G[f + 1][k])); }
        F.push(rus(l, r).map(v => v * Af[f]));
      }
      faceMdot = F.map(f => f[0]);
      return W.map((w, i) => { const R = [0, 1, 2].map(k => -(F[i + 1][k] - F[i][k]) / dx); R[1] += w[2] * (Af[i + 1] - Af[i]) / dx; return R; });
    }
    let r0 = null, it = 0, res = 1, alive = true;
    function step() {
      if (!alive) return false;
      const R = rhs(W), dt = W.map(w => cfl * dx / sp(w)), U = W.map(cons), adv = (U0, Rr) => U0.map((u, i) => prim(u.map((v, k) => v + dt[i] * Rr[i][k] / Ac[i])));
      let Wn = adv(U, R);
      if (order === 2 && Wn.every(w => w[0] > 0 && w[2] > 0)) { const R1 = rhs(Wn), U1 = Wn.map(cons); Wn = U.map((u, i) => prim(u.map((v, k) => 0.5 * v + 0.5 * (U1[i][k] + dt[i] * R1[i][k] / Ac[i])))); }
      const rn = sq(R.reduce((s, r, i) => s + pow(r[0] / Ac[i], 2), 0) / N); if (r0 === null) r0 = rn; res = rn / r0; it++;
      if (!Wn.every(w => w[0] > 0 && w[2] > 0 && isFinite(w[1]))) { alive = false; return false; }
      W = Wn; return true;
    }
    return {
      step, xc, Ac,
      get iter() { return it; }, get residual() { return res; }, get alive() { return alive; },
      mach: () => W.map(w => w[1] / sq(g * w[2] / w[0])), pressure: () => W.map(w => w[2]), density: () => W.map(w => w[0]),
      temperature: () => W.map(w => w[2] / w[0]), mdot: () => faceMdot.slice(),
      shockX() { const M = this.mach(); let j = 1, best = 0; for (let i = 1; i < N; i++) if (M[i - 1] - M[i] > best) { best = M[i - 1] - M[i]; j = i; } return best > 0.05 ? 0.5 * (xc[j] + xc[j - 1]) : null; },
      setPb(v) { pb = v; r0 = null; }, setCfl(v) { cfl = v; }
    };
  };
  // ---------- cold-air-standard turbofan with an exergy audit (per kg/s of core air) ----------
  TF.cycle = function ({ BPR = 10, FPR = 1.5, OPR = 40, T04 = 1600, M0 = 0.8, Ta = 216.65, pa = 22632, ef = 0.90, ec = 0.88, et = 0.90, pin = 0.99, pb = 0.96, LHV = 43.1e6, cp = 1005, g = 1.4 }) {
    const R = cp * (g - 1) / g, k = (g - 1) / g, V0 = M0 * sq(g * R * Ta), s = (T2, T1, p2, p1) => cp * ln(T2 / T1) - R * ln(p2 / p1);
    const T02 = Ta * (1 + 0.5 * (g - 1) * M0 * M0), p0a = pa * pow(T02 / Ta, 1 / k), p02 = pin * p0a;
    const T013 = T02 * (1 + (pow(FPR, k) - 1) / ef), p013 = p02 * FPR;
    const T03 = T013 * (1 + (pow(OPR / FPR, k) - 1) / ec), p03 = p02 * OPR;
    const q = cp * (T04 - T03), p04 = p03 * pb;
    const w = cp * (T03 - T013) + (1 + BPR) * cp * (T013 - T02), T05 = T04 - w / cp, p05 = p04 * pow((T04 - (T04 - T05) / et) / T04, 1 / k);
    if (!(q > 0) || !(p05 > pa) || !(p013 > pa)) return { ok: false };
    const T9 = T05 * pow(pa / p05, k), V9 = sq(2 * cp * (T05 - T9)), T19 = T013 * pow(pa / p013, k), V19 = sq(2 * cp * (T013 - T19));
    const F = V9 - V0 + BPR * (V19 - V0), exh = (T, m) => m * (cp * (T - Ta) - Ta * cp * ln(T / Ta));
    const J = {   // joules per kg of core air
      inlet: Ta * (1 + BPR) * s(T02, T02, p02, p0a), fan: Ta * (1 + BPR) * s(T013, T02, p013, p02), compressor: Ta * s(T03, T013, p03, p013),
      combustor: Ta * s(T04, T03, p04, p03), turbines: Ta * s(T05, T04, p05, p04),
      exhaustHeat: exh(T9, 1) + exh(T19, BPR), jetKE: 0.5 * (V9 - V0) * (V9 - V0) + BPR * 0.5 * (V19 - V0) * (V19 - V0), thrust: F * V0
    };
    const pct = {}; let sum = 0; for (const key in J) { pct[key] = 100 * J[key] / q; sum += pct[key]; }
    return { ok: true, pct, sum, q, f: q / LHV, V0, V9, V19, T02, T013, T03, p03, T05, p05, T9, T19, specificThrust: F / (1 + BPR), tsfc: q / LHV / F, etaOverall: F * V0 / q,
      etaThermal: (0.5 * V9 * V9 + BPR * 0.5 * V19 * V19 - (1 + BPR) * 0.5 * V0 * V0) / q, etaPropulsive: F * V0 / (0.5 * V9 * V9 + BPR * 0.5 * V19 * V19 - (1 + BPR) * 0.5 * V0 * V0) };
  };
})(typeof window !== 'undefined' ? window.TF : globalThis.TF);
```

Notes:

- `TF.bl.march` is the one boundary-layer model used by both the `plate` scene and the `t6-bl` widget. Checks: a flat plate at 100 m/s in sea-level air gives transition at x = 0.075 m and a turbulent layer about 15 mm thick at 1 m; with the free stream slowing linearly by 40% over the plate at 20 m/s, a laminar layer separates at 31% of the length while a tripped turbulent one stays attached.
- `TF.bl.thwaites` reproduces the classic check: for the linearly decelerating stream `U = U0 (1 - x/L)` it predicts laminar separation at `x/L = 0.123` (exact numerical solution: 0.120).
- `TF.foil` is exact inviscid flow, so it has no stall and no drag. Wherever it is shown, the widget adds the stall model described in `t11` and labels it.
- `TF.cascade` is a mean-line model with Carter's deviation rule. Its loss term `omega` is an illustrative bucket, labelled as such in the widget.
- `TF.q1d` is a first-order (or second-order MUSCL with the van Albada limiter and two-stage Runge-Kutta) finite-volume solver. With explicit time stepping and the area source term it is stable up to a CFL number of about 0.95 and diverges at 1.0 and above; that is a feature the `t12` widget teaches. Use `order: 2` only with `cfl <= 0.5` and `N <= 120`.
- `TF.cycle` is a **cold-air-standard** turbofan (one perfect gas, heat added in place of fuel, both nozzles fully expanded). It is chosen because its exergy ledger closes exactly (`sum` is 100.000). It overstates efficiency by a few points compared with a real engine; the `t13` copy says so and exercise 07 redoes it with variable properties.

---

## 7. The fourteen concepts: copy and widgets

### 7.0 How to read this section

- Concepts are in route order. Each has the same blocks: Stage, Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check yourself.
- Plain text is **the copy to ship**. Text in `[Build: ...]` is an instruction to the builder. `Like:` marks the analogy block (`.like`). `Surprise:` marks the surprise callout (`.surprise`). `Key idea:` marks `.keyidea`.
- Maths steps are written as *before / equation / after*. Each becomes one `.step`.
- Quiz answers: the option marked ✓ is correct; the text after each option is its `why`. (The ticks are spec notation; the page uses SVG icons.)
- Widget priority: **P0** must ship; **P1** ships unless the builder is out of time, and is listed in the build notes if cut. Every concept has at least one P0 widget.
- "Our course engine" means the large turbofan of the knowledge tree's tour: about 1,200 kg/s of air at take-off, nine tenths of it bypass, squeezed 40 times, about 600 °C at compressor exit and 1,600 °C at combustor exit. Using it everywhere keeps the numbers familiar.
- Everyday table for the home sheet ("You have felt" / "So you already half-know") is assembled from each concept's `everyday` field, given at the top of each concept below.

---

### 7.1 `t4` · Fluid statics & Bernoulli

Chapter 1 · Beginner · Builder B · 35 min · `everyday: { felt: 'Your hand pushed back out of a car window', know: 'Moving air carries a pressure you can trade for speed' }`

**Stage.** Scene `duct`, `{ shape:'venturi', mode:'incompressible', throat:0.6, Min:0.12, T0:288, overlay:'gauges' }`, pose `threeQuarter`. Dock: `Squeeze` (throat 0.35 to 1.0) and `Air speed in` (10 to 80 m/s, mapped to `Min`). Beats: `hook` starts with `throat:1.0`; `engine` is `{ scene:'engine', params:{ focus:'inlet', ghost:'duct' } }`; `maths` is pose `side`, `throat:0.5`, speed 30 m/s (the worked example).

**Hook.** Hold your hand flat out of a car window at 100 km/h and the air pushes it back with about 7 newtons, like holding a full water bottle. That push has a name, dynamic pressure. A jet engine's inlet collects it by the tonne.

**Intuition.**

Start with air that is standing still. Air and water have weight, and pressure is simply the weight of everything above you, shared over an area. Dive 10 metres and the water above adds one whole extra atmosphere. Climb to 11 kilometres, where airliners cruise, and three quarters of the atmosphere is beneath you: the pressure is about 22.6 kPa, less than a quarter of sea level.

Now let it move. A blob of air only speeds up if the pressure behind it is higher than the pressure in front. So in a steady flow, wherever the air is going faster it must have slid from higher pressure into lower pressure to get there. "Fast means low pressure" is not a mystery. It is Newton's second law for a blob of fluid.

Like: A cyclist freewheeling through a dip. Rolling down, height turns into speed. Climbing out, speed turns back into height. For a fluid, pressure plays the part of height.

[Build: predict block `t4-p1` here, gating `t4-venturi`. Prompt: "Air flows through a pipe with a narrow waist. Where is the pressure lowest?" Options: "In the waist" (ok: "Yes. The air is fastest there, so it has traded the most pressure for speed."); "Just before the waist, where it piles up" (common: "It feels like the air should bunch up and press harder. But below the speed of sound, air gets out of its own way: it speeds up instead, and pays for the speed with pressure."); "At the exit" ("By the exit the pipe has widened again, the air has slowed, and nearly all the pressure has come back.")]

Surprise: A hairdryer's jet is fast, yet its pressure is the same as the room's, not lower. Bernoulli's trade applies along one stream that keeps the same total energy. The hairdryer's fan added energy, so its jet has extra speed without paying for it in pressure. Half the "Bernoulli" party tricks on the internet are explained wrongly for exactly this reason.

Key idea: Static pressure is what the air presses sideways with. Dynamic pressure is what its motion is worth. Their sum, total pressure, stays fixed along a smooth flow that nobody adds energy to or takes energy from.

**In the engine.**

- **Take-off, standing on the runway: the inlet is a nozzle.** The engine pulls still air in and speeds it up to about Mach 0.5, roughly 165 m/s, by the time it reaches the fan. The pressure at the fan face is about 85 kPa, 15% below the air outside. The engine really does suck.
- **Cruise: the same inlet is a diffuser.** The aircraft meets the air at Mach 0.8 but the fan wants about Mach 0.6. The inlet's gently widening duct slows the air, and its pressure rises before a single blade has touched it.
- **After the compressor** the air is doing about 150 m/s, far too fast to hold a flame. A short widening duct, the pre-diffuser, slows it to a few tens of metres per second and turns that speed back into pressure. A widening pipe raises pressure with no moving parts.
- **Probes.** Small forward-facing tubes (pitot probes) at the fan face and behind the turbine bring the flow to rest and read total pressure. The ratio of the two is the engine pressure ratio, EPR, which many engines use as their thrust gauge.
- **The limit.** This simple trade assumes the air's density does not change. That is good to about Mach 0.3, where density has changed by 4%. Above that, air squashes, and chapter 3 takes over.

**The maths.**

1. *Before:* In a fluid at rest, each layer carries the weight of the layers above. / \[ \frac{dp}{dz} = -\rho g \] / *After:* Pressure falls as you go up, faster in a denser fluid. For water (constant density) this gives \( p = p_\text{surface} + \rho g h \): at 10 m, 1000 x 9.81 x 10 = 98 kPa, one more atmosphere.
2. *Before:* Steady flow in a pipe: what goes in must come out. / \[ \rho A_1 V_1 = \rho A_2 V_2 \] / *After:* Halve the area and the speed doubles (as long as the density stays put).
3. *Before:* Apply force = mass x acceleration to a blob moving along its path, with pressure the only force. / \[ \rho V\,dV = -dp \quad\Rightarrow\quad p + \tfrac12 \rho V^2 = p_0 \] / *After:* This is Bernoulli's equation. The first term is static pressure, the second is dynamic pressure, and the constant \(p_0\) is the total pressure: the pressure you would measure if you brought the flow gently to rest.
4. *Before:* Turn it round to measure speed from two pressures. / \[ V = \sqrt{\frac{2\,(p_0 - p)}{\rho}} \] / *After:* This is how a pitot tube works, on an aircraft and in an engine test cell.

Worked example (venturi). Sea-level air, \(\rho = 1.225\ \text{kg/m}^3\), enters at 30 m/s. The pipe narrows to half its area. Find the pressure drop. Working: continuity gives 60 m/s in the waist. Bernoulli: \( p_1 - p_2 = \tfrac12 \rho (V_2^2 - V_1^2) = 0.5 \times 1.225 \times (3600 - 900) \). **Answer: 1,654 Pa, about 1.6% of an atmosphere.**

Worked example (Intermediate: where Bernoulli starts to fail). Our engine on the runway speeds sea-level air to 166 m/s at the fan face. Bernoulli says the pressure there is \(101.3 - \tfrac12 (1.225)(166)^2/1000 = 84.4\) kPa. The exact compressible answer (chapter 3) is 85.4 kPa. **Answer: Bernoulli is already 1 kPa out at Mach 0.5**, because the air has thinned by about 12% on the way in.

**Try it.**

`t4-venturi` (P0) **The squeeze.** Layout `.w-stack`.
- Shows: a side view of the venturi with a row of 9 liquid-column gauges hanging under it (classic glass tubes, liquid height proportional to static pressure). Under that, a stacked-area plot along the pipe: static pressure (blue), dynamic pressure (orange) stacked on top, and their sum, total pressure, as a flat line across the top.
- Controls: drag the waist (handle on the plot and on the Rig; they are the same parameter); `Air speed in` 5 to 80 m/s; fluid `Air` / `Water`; toggle `Add a fan here` (a station at 70% length that raises total pressure by a set 500 Pa: the hairdryer); toggle `Open out too fast` (Advanced).
- Physics: \(V(x) = V_1 A_1/A(x)\); \(p(x) = p_1 + \tfrac12\rho(V_1^2 - V(x)^2)\); gauge heights \(h = (p - p_\text{ref})/(\rho_w g)\) with water as gauge fluid. Air density 1.225, water 1000. With `Open out too fast` on, the half-angle of the widening part becomes a slider (2° to 20°); pressure recovery is multiplied by an efficiency of 0.90 up to 4°, falling linearly to 0.30 at 15° and beyond (labelled "illustrative: real diffusers stall when they open too quickly; see boundary layers"), and total pressure visibly drops in the diffuser.
- Guard: if the waist Mach number exceeds 0.3 a note appears: "Mach 0.32 in the waist. The air is starting to squash; Bernoulli is drifting. Chapter 3 fixes this." Cap the waist Mach number at 0.8 by limiting the squeeze.
- Notice: the flat total-pressure line; the lowest gauge is at the waist; the pressure comes back at the exit; with the fan on, total pressure steps up and the exit is faster at the same static pressure.
- Readouts: speed in waist, pressure drop to waist (Pa), Mach number in waist.
- After reveal, second prediction inline: "The pipe widens back to its starting size. Does the pressure come back?" ("Nearly all of it" is right; "None of it" gets: "It feels as if the squeeze should cost something. In a smooth, gentle pipe it costs almost nothing. The cost appears only when the flow tears away from the wall.")

`t4-column` (P1) **The weight of everything above you.** Layout `.w-split`.
- Shows: a tall column from 40 m under the sea to 20 km up, with a draggable marker. Beside it, pressure as a horizontal bar in atmospheres and three readouts (pressure in kPa, density, temperature). Landmarks: scuba diver at 10 m (2 atm), Mount Everest 8,849 m (about 31 kPa), cruise at 11 km (22.6 kPa).
- Physics: below the surface \(p = 101.325 + 9.81 h\) kPa (h in m of sea water taken as 1000 kg/m³); above, `TF.atm(h)`.
- Notice: under water the pressure climbs in a straight line; in air it curves, because air is squashed by its own weight, so most of it sits near the ground.

**Go deeper.** `data-lv="3"` and above.

- *Advanced.* Bernoulli is an energy statement along a streamline. It holds across streamlines too only if the flow has no vorticity (Crocco's theorem). Behind a propeller, a fan or a flame, different streamlines carry different total pressures.
- *Advanced.* With friction, total pressure falls along the flow. That drop is the engineer's everyday measure of loss; `t2` and `t13` show that it is entropy in disguise.
- *Graduate.* Unsteady Bernoulli adds \( \rho\,\partial\phi/\partial t \); it is why a fan blade passing a strut feels a pressure pulse. In a rotating blade row the conserved quantity is not total enthalpy but rothalpy (see `m1`).
- References: F. M. White, *Fluid Mechanics*, ch. 2 and 3 (start here). P. K. Kundu, I. M. Cohen and D. R. Dowling, *Fluid Mechanics*, ch. 4. E. M. Greitzer, C. S. Tan and M. B. Graf, *Internal Flow: Concepts and Applications* (2004), ch. 1 and 2 (the engine view). H. Babinsky, "How do wings work?", *Physics Education* 38 (2003): a short, careful paper on what Bernoulli does and does not explain.

**Check yourself.**

1. (Beginner) Water flows steadily through a pipe that narrows to half its area. The speed in the narrow part is: **double** ✓ "Same amount per second through half the gap needs twice the speed." / the same "Then less would leave than entered, and water would pile up." / half "That is the common slip: narrower feels like 'more blocked'. Steady flow has to speed up." / four times "That would be for half the diameter, which is a quarter of the area."
2. (Beginner) You dive 20 m down in a lake. The total pressure on you is about: 1 atmosphere "That is the air alone." / 2 atmospheres "That is 10 m down." / **3 atmospheres** ✓ "One from the air, plus one for each 10 m of water." / 20 atmospheres "Each 10 m, not each metre, adds an atmosphere."
3. (Intermediate) Compared with the still air in the room, the static pressure inside a hairdryer's jet is: lower, because it is fast "Bernoulli compares points with the same total pressure. The fan raised the jet's total pressure." / **about the same** ✓ "A free jet sits at the pressure of its surroundings. Its extra speed came from the fan." / much higher "It would burst sideways until it matched the room."
4. (Intermediate, numeric) A pitot probe at sea level (ρ = 1.225 kg/m³) reads total minus static pressure = 2,450 Pa. What is the air speed in m/s? **63.2** (tol 1.0). Working: \(V = \sqrt{2 \times 2450 / 1.225} = \sqrt{4000}\).
5. (Advanced) Why do engineers stop trusting incompressible Bernoulli above about Mach 0.3? Because friction takes over "Friction matters at every speed." / **Because the density change passes about 5% and grows with Mach number squared** ✓ "At Mach 0.3 density has changed 4%; at Mach 0.5, 12%." / Because shock waves form "Not until the flow somewhere reaches Mach 1."

---

### 7.2 `t1` · First law & thermodynamic properties

Chapter 1 · Intermediate · Builder B · 40 min · `everyday: { felt: 'A bicycle pump getting hot in your hand', know: 'Work you put into a gas shows up as temperature' }`

**Stage.** Scene `piston`, `{ V:1, T:293, insulated:true }`, pose `threeQuarter`. Dock: `Squeeze` (V 0.15 to 1) and toggle `Insulated barrel`. The widget `t1-pump` owns the thermodynamics and writes `T`, `p`, `q` to the stage; the dock slider and the stage's piston grip write `V` to the widget. Beats: `engine` is `{ scene:'engine', params:{ focus:'compressor', stations:true } }`; `maths` returns to the piston at `V:0.37` (the 4:1 pressure of the worked example).

**Hook.** Pump up a bicycle tyre and the bottom of the pump gets too hot to hold. Nothing is burning. Your arm did that.

**Intuition.**

Energy is never made and never lost. It only moves. Think of a gas as having an energy account: its internal energy, which is how hard its molecules are jiggling, and which you feel as temperature. There are exactly two ways to pay in or draw out. **Heat** is energy that flows because one thing is hotter than another. **Work** is energy moved by pushing something through a distance, like a piston.

Push the piston of an insulated pump and your work has nowhere to go but into the air's account. The air gets hot. Let the air push the piston back out and it spends from its own account. It gets cold.

Like: A bank account for energy. Whatever comes in as heat or work must show up in the balance. No overdraft, no interest, no fees.

For gas flowing through a machine there is one extra item. To get each kilogram into the machine you must shove it in against the pressure there, and on the way out it shoves its way out. Engineers fold that entry-and-exit toll into the balance and call the total **enthalpy**, written h. For anything gas flows through, a compressor, a combustor, a turbine, a nozzle, enthalpy is the number that the books balance on.

[Build: predict block `t1-p1`, gating `t1-pump`. Prompt: "You push the piston in fast until the air has half its volume. The pressure will be:" Options: "Exactly double" (common: "That is what happens if you go slowly and let the heat leak away. Go fast and the air also heats up, which pushes the pressure higher still."); "More than double" (ok: "Yes: about 2.6 times. Half the room, and hotter as well."); "Less than double" ("Squeezing never cools a gas.")]

Surprise: Let the air out of a tyre and the valve feels icy. Yet an ideal gas squeezing through a valve does not cool at all: nobody takes work or heat from it, so its enthalpy, and with it its temperature, comes out unchanged (real air drops by only about a quarter of a degree per bar). What goes cold is the air still inside the tyre, which is doing work shoving its neighbours out of the door. A spray can gets colder still for another reason: the liquid inside is boiling, and boiling drinks heat.

**In the engine.** One law, four machines. [Build: `.engine-facts` as a four-row table: Component / Work / Heat / What the first law says.]

| Component | Work | Heat | What happens |
|---|---|---|---|
| Compressor | In: about 615 kJ for every kilogram | Almost none | Air goes from 15 °C to about 600 °C by squeezing alone |
| Combustor | None | In: about 1,250 kJ/kg from the fuel | About 600 °C to about 1,600 °C at nearly constant pressure |
| Turbine | Out: enough to drive the compressor and fan | Almost none | The gas gives up about 1,000 °C |
| Inlet and nozzle | None | None | Total enthalpy is constant: temperature is traded for speed, or speed for temperature |

Compressing the core flow of our engine at take-off (about 120 kg/s) takes about 74 MW, the full-throttle power of roughly 500 family cars, delivered down one shaft.

**The maths.**

1. *Before:* The energy account of a fixed lump of gas. Q is heat in, W is work done by the gas. / \[ \Delta U = Q - W, \qquad du = \delta q - p\,dv \] / *After:* Compress it (dv negative) with no heat flow and u must rise.
2. *Before:* For an ideal gas the account depends on temperature only. / \[ u = c_v T, \qquad h \equiv u + pv = c_p T, \qquad c_p - c_v = R \] / *After:* \(c_p\) is bigger than \(c_v\) by exactly the toll \(pv = RT\). For air near room temperature \(c_p \approx 1005\), \(c_v \approx 718\), \(R = 287\) J/kg·K.
3. *Before:* Squeeze with no heat flow and no friction. Put step 2 into step 1 and integrate. / \[ p\,v^{\gamma} = \text{constant}, \qquad \frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{(\gamma-1)/\gamma}, \qquad \gamma = \frac{c_p}{c_v} = 1.4 \] / *After:* This one line is the bicycle pump, the compressor and the turbine. Remember the exponent: 0.286 for air.
4. *Before:* Now a steady flow through a machine. Add kinetic energy to the account and use enthalpy for the toll. / \[ q - w_s = \left(h_2 + \tfrac12 V_2^2\right) - \left(h_1 + \tfrac12 V_1^2\right) = h_{02} - h_{01} \] / *After:* Heat in minus shaft work out equals the rise in total (stagnation) enthalpy \(h_0\). Every row of the table above is this equation with one or two terms set to zero.

Worked example (the pump). Air at 20 °C and 1 bar is squeezed quickly to 4 bar (a tyre at 3 bar on the gauge). Working: \(T_2 = 293.15 \times 4^{0.2857} = 435.6\) K. **Answer: about 162 °C.** A real pump runs cooler only because the barrel carries heat away between strokes.

Worked example (the compressor). Sea-level air at 288.15 K is compressed 40:1 with an isentropic efficiency of 0.88 (`t2` explains that number). Working: ideal exit \(T_{02s} = 288.15 \times 40^{0.2857} = 826.7\) K, an ideal rise of 538.6 K; the real rise is 538.6 / 0.88 = 612 K, so \(T_{02} = 900\) K. Work \(= c_p \Delta T_0 = 1005 \times 612\). **Answer: 615 kJ per kilogram; at 120 kg/s, 74 MW.** (With the true, temperature-dependent \(c_p\) of `t3` the exit is nearer 870 K, the "about 600 °C" of our course engine.)

**Try it.**

`t1-pump` (P0) **The pump and the can.** Layout `.w-split`: left, a drawn pump (barrel, piston, handle) whose handle you drag; right, a live p-v plot; under both, the energy ledger: three horizontal bars, `Work you put in` (orange), `Heat that leaked out` (blue), `Now in the air` (the internal-energy change), which always satisfy bar 1 - bar 2 = bar 3.
- State: 0.2 litres of air at 100 kPa and 293 K (mass 2.38e-4 kg). Each frame: \( m c_v\,dT = -p\,dV - UA\,(T - 293)\,dt \), \( p = mRT/V \). `UA` from the `Barrel` slider: `Insulated` 0 to `Bare metal` 2 W/K (default 0.15).
- Controls: drag the handle (V from 0.03 to 0.2 L); buttons `Squeeze fast` (0.3 s stroke), `Squeeze slowly` (20 s stroke, shown time-lapsed), `Release`, `Reset` (these also serve reduced motion and keyboard users); `Barrel` slider.
- The plot draws two faint guide curves from the start state, labelled directly: "no heat escapes" \(pV^{1.4}\) and "slow enough to stay cool" \(pV\). The live trace is coloured by gas temperature on the ramp. The area under the trace is shaded and its value shown as work in joules.
- Notice: fast strokes ride the steep curve and the gas glows orange; slow strokes hug the shallow one; squeeze fast then hold, and the trace sinks straight down as heat leaks out (the pump cooling in your hand); squeeze, wait, release, and you end colder than you started: you did not get your work back.
- Second mode, tab `Tyre and spray can`: a fixed 1 litre tank at 8 bar and 293 K with a valve slider. Mass leaves through the valve at \( \dot m = C_d A\,p\,\texttt{flowFn}(M)/\sqrt{T} \) with M from the pressure ratio, capped at 1 (`TF.gas`); the gas left behind follows \( T/T_0 = (m/m_0)^{\gamma - 1} \). Three thermometers: `Air left in the tank` (falls: 240 K by the time the pressure has halved), `Jet, right at the valve` (colder still while it is moving fast), `Jet, once it has slowed down in the room` (equal to the tank temperature: the valve itself changed nothing). Caption repeats the surprise.

`t1-pv` (P0) **Four ways to squeeze.** Layout `.w-split`. The draggable p-v diagram.
- 1 kg of air (\(c_v = 718\), R = 287). State 1 fixed at 100 kPa, 0.84 m³/kg (293 K). Learner drags state 2 on the p-v plane. A segmented control picks the path: `Constant pressure`, `Constant volume`, `Constant temperature`, `No heat (adiabatic)`, `Free` (a polytropic path through the dragged point, \(n = \ln(p_1/p_2)/\ln(v_2/v_1)\), with n displayed and named when it is near 0, 1, 1.4 or very large).
- Shows: the path, the shaded area under it (work, signed), isotherms as faint ramp-coloured lines so temperature can be read off the plane, and the ledger bars \(W\), \(Q\), \(\Delta U\).
- Formulas: isobaric \(W = p(v_2 - v_1)\); isochoric 0; isothermal \(RT\ln(v_2/v_1)\); adiabatic or polytropic \((p_1 v_1 - p_2 v_2)/(n - 1)\); \(\Delta U = c_v(T_2 - T_1)\); \(Q = \Delta U + W\).
- Button `Close the loop` (Advanced): add up to three more legs to return to state 1; the enclosed area is the net work of the cycle, shown with its sign and the sentence "Clockwise loops give work out. That is an engine."
- Notice: the same two end states can be joined by many paths with different work and heat, but always the same \(\Delta U\). Work and heat belong to the journey; internal energy belongs to the place.

**Go deeper.**

- *Advanced.* Fill an empty, insulated bottle from the atmosphere and the air inside ends up at \(\gamma T_\text{ambient}\), about 410 K (137 °C), because the atmosphere does flow work pushing the air in and nothing takes it out again. Unsteady filling and emptying matter for engine starting, bleed systems and test rigs.
- *Advanced.* With temperature-dependent \(c_p\), \(h\) is an integral, not a product. `t3` and exercise 01 do it properly.
- *Graduate.* For reacting flow, enthalpy includes the chemical energy of formation; the combustor's "heat in" is then simply conservation of total enthalpy across a change of composition (module 06).
- References: Y. A. Çengel and M. A. Boles, *Thermodynamics: An Engineering Approach*, ch. 4 and 5 (the clearest first read). M. J. Moran and H. N. Shapiro, *Fundamentals of Engineering Thermodynamics*, ch. 2 to 4. H. I. H. Saravanamuttoo, G. F. C. Rogers, H. Cohen, P. V. Straznicky and A. C. Nix, *Gas Turbine Theory*, 7th ed. (2017), ch. 2. N. Cumpsty and A. Heyes, *Jet Propulsion*, 3rd ed. (2015), ch. 1 to 4. J. L. Kerrebrock, *Aircraft Engines and Gas Turbines*, 2nd ed. (1992), ch. 1.

**Check yourself.**

1. (Beginner) A bicycle pump gets hot mainly because: the piston seal rubs on the barrel "That adds a little, but an oiled, frictionless pump would still get hot." / **the work your arm does on the air raises its internal energy** ✓ "Work in, no time for heat to leave: temperature must rise." / air reacts chemically when squeezed "Nothing is burning."
2. (Intermediate, numeric) An insulated compressor takes air in at 300 K and delivers it at 600 K (total temperatures). With \(c_p = 1005\) J/kg·K, how much shaft work does each kilogram need, in kJ? **301.5** (tol 2%). Working: \(w = c_p \Delta T_0 = 1005 \times 300\).
3. (Intermediate) Ideal-gas air leaks slowly through an insulated valve from 10 bar to 1 bar. Once it has slowed down again, its temperature is: much lower "That is the air left behind in the tank doing work, not the valve." / **unchanged** ✓ "No work, no heat, so the same enthalpy, and for an ideal gas the same temperature." / higher "Nothing put energy in."
4. (Advanced, numeric) Gas with \(c_p = 1005\) J/kg·K enters a nozzle slowly at 900 K and leaves at a static temperature of 750 K. Exit speed in m/s? **549** (tol 2%). Working: \(V = \sqrt{2 c_p (T_0 - T)} = \sqrt{2 \times 1005 \times 150}\).
5. (Intermediate) Why do engineers use enthalpy rather than internal energy for flow machines? Enthalpy is easier to measure "Neither is measured directly." / **It already includes the work of pushing the gas in and out** ✓ "h = u + pv; the pv part is that toll." / Internal energy is not conserved "Energy is always conserved; the question is only how you book it."

---

### 7.3 `t2` · Second law & entropy

Chapter 1 · Intermediate · Builder B · 45 min · `everyday: { felt: 'Hot coffee always cools; a room never tidies itself', know: 'Some changes only run one way' }`

**Stage.** Scene `piston`, `{ V:1, T:293, insulated:false }`, pose `threeQuarter`. The intuition beat runs a scripted loop the learner triggers with a dock button `Squeeze, wait, release`: fast squeeze (gas turns orange), a pause while heat arrows leak out through the wall (gas fades to blue), release (gas goes colder than it started). The dock shows `Work put in` and `Work got back` as two readouts; the second is always smaller. Beats: `engine` is `{ scene:'engine', params:{ focus:'all', stations:true } }`; `maths` holds pose `side`.

**Hook.** Leave a hot coffee on the desk and it cools to room temperature, every time. In the whole history of the universe no cup has ever warmed itself back up by cooling the room, even though energy would be perfectly conserved if it did.

**Intuition.**

The first law is an accountant: it counts energy and does not care which way anything goes. The second law is the one-way sign. It says energy has **quality**. Energy concentrated in a hot gas or a spinning shaft can do work. The same energy spread thinly through lukewarm air cannot. Left alone, energy always spreads out.

**Entropy** is the score of how spread out the energy has become. Three rules cover almost everything in this course:

1. In anything left to itself, entropy never goes down.
2. A perfect, frictionless, infinitely gentle process leaves it unchanged. We call that process reversible, or for a flow, *isentropic*.
3. Every real process pushes it up, and each rise is work you could have had and did not get.

Like: A room never tidies itself. Mess spreads on its own; tidying takes effort from outside. Entropy keeps the score.

What makes entropy inside an engine? Friction in the thin layers of air on every surface. Fast and slow streams mixing. Heat crossing a big temperature gap. Shock waves. Leaks over blade tips. And the flame itself.

[Build: predict block `t2-p1`, gating `t2-blocks`. Prompt: "Two identical metal blocks, one at 600 K and one at 300 K, are pressed together. Where do they end up?" Options: "Both at 450 K" (ok: "Energy is conserved and shared equally. Now watch what happened to the entropy."); "Both at 300 K" ("That would lose energy."); "They stay as they are" ("Heat always flows from hot to cold when it can.")]

Surprise: A compressor heats air from 15 °C to about 600 °C, and a perfect one would do nearly all of that with **zero** entropy rise. Getting hot is not a loss. Getting *hotter than the perfect machine would* is the loss. For our engine the perfect exit temperature is 827 K and the real one is 900 K; only those extra 73 K are the fingerprint of imperfection.

Key idea: On a temperature-entropy chart, a perfect compressor or turbine moves straight up or down. Every real one leans to the right. How far it leans is how much work it wasted.

**In the engine.**

- **Efficiencies are entropy in disguise.** A modern compressor has an isentropic efficiency of about 0.88 to 0.92, a turbine about 0.90 to 0.93. Each is the ratio of ideal to real work (or real to ideal for a turbine), and each is less than one only because entropy was made.
- **Total pressure is the workshop's entropy meter.** In a duct with no work and no heat, entropy made and total pressure lost are the same thing: \( \Delta s = -R \ln(p_{02}/p_{01}) \). The combustor's 4% pressure loss is 11.7 J/kg·K. An inlet that loses 1% makes 2.9 J/kg·K.
- **Why the engine runs so hot and so squeezed.** Carnot's limit says no engine working between a hot temperature and a cold one can beat \(1 - T_\text{cold}/T_\text{hot}\). Every decade of engine development has pushed turbine temperature and pressure ratio up to stretch that limit.

**The maths.**

1. *Before:* Entropy is defined by how much heat a perfect (reversible) process would need, weighted by the temperature it arrives at. / \[ ds = \frac{\delta q_\text{rev}}{T}, \qquad \Delta S_\text{isolated} \ge 0 \] / *After:* A joule of heat arriving at low temperature raises entropy more than a joule arriving hot. That is why heat falling down a temperature gap makes entropy.
2. *Before:* Combine this with the first law for an ideal gas and integrate between two states. / \[ s_2 - s_1 = c_p \ln\frac{T_2}{T_1} - R \ln\frac{p_2}{p_1} \] / *After:* Heating raises entropy; squeezing lowers it. In a perfect compressor the two cancel exactly.
3. *Before:* Set the change to zero. / \[ \frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{(\gamma-1)/\gamma} \] / *After:* The pump formula from `t1` again. "No heat, no friction" and "constant entropy" are the same statement.
4. *Before:* Score a real machine against the perfect one between the same pressures. / \[ \eta_c = \frac{h_{02s} - h_{01}}{h_{02} - h_{01}}, \qquad \eta_t = \frac{h_{03} - h_{04}}{h_{03} - h_{04s}} \] / *After:* Subscript s is the isentropic end state. A compressor needs more work than ideal; a turbine gives less.
5. *Before:* Turn entropy into money. \(T_0\) is the temperature of the surroundings. / \[ W_\text{lost} = T_0\, S_\text{gen} \] / *After:* The Gouy-Stodola theorem: every unit of entropy made costs \(T_0\) units of work, forever.
6. *Before:* The ceiling for any heat engine. / \[ \eta_\text{Carnot} = 1 - \frac{T_\text{cold}}{T_\text{hot}} \] / *After:* Between 1,873 K and 288 K the ceiling is 85%. Real engines reach about half of that as shaft or jet power.

Worked example (how much did the compressor waste?). Same compressor as `t1`: 288.15 K to 900.1 K at 40:1. Working: \( \Delta s = 1005 \ln(900.1/288.15) - 287 \ln 40 = 1144.8 - 1058.7 \). **Answer: 86 J/kg·K; lost work \(T_0 \Delta s = 288.15 \times 86.1 = 24.8\) kJ/kg.** *Graduate note:* the compressor took 73.8 kJ/kg more than the ideal one, yet only 24.8 kJ/kg counts as lost. The rest left as extra-hot air, which the rest of the cycle can still partly use.

Worked example (two blocks). 1,000 J of heat flows from a block at 600 K to one at 300 K. Working: \( S_\text{gen} = 1000\,(1/300 - 1/600) = 1.67\) J/K; lost work \(= 300 \times 1.67\). **Answer: 500 J lost, which is exactly the work a perfect engine placed between the blocks would have produced, \(1000 \times (1 - 300/600)\).**

**Try it.**

`t2-blocks` (P0) **The one-way street.** Layout `.w-stack`.
- Shows: two blocks drawn in ramp colours with draggable temperatures (250 to 900 K; each has heat capacity 1 kJ/K), a gap between them, and three meters: `Energy` (two stacked bars whose total never changes), `Entropy` (two bars and a running total that only ever rises), and `Work you could have had`.
- Controls: `Let them touch` (heat flows at a rate proportional to the temperature difference, over about 4 s); toggle `Put a perfect engine between them` (heat then passes through a small turbine icon, work accumulates in a battery, total entropy stays flat); `Run the film backwards`; `Reset`.
- Physics: direct contact ends at \((T_1 + T_2)/2\) with \(S_\text{gen} = C \ln\!\big(T_f^2/(T_1 T_2)\big)\). With the perfect engine it ends at \(\sqrt{T_1 T_2}\) and delivers \(W = C\,(T_1 + T_2 - 2\sqrt{T_1 T_2})\). Defaults 600 K and 300 K: direct contact 450 K and 118 J/K made; with the engine 424 K and 51.5 kJ of work.
- `Run the film backwards` plays the contact in reverse for 2 s, then stops with a stamp across it: "Energy conserved: yes. Entropy: would fall by 118 J/K. Never observed." 
- Inline prediction before the engine toggle: "Now we take work out through a perfect engine as the heat crosses. The final temperature will be:" higher / the same / **lower** ("Yes, 424 K. The work you took out is energy the blocks no longer have.")
- Notice: energy bars shuffle but their sum is frozen; the entropy total only climbs; the hotter the gap, the more work is thrown away by simply letting them touch.

`t2-ts` (P0) **Draw the engine on a T-s chart.** Layout `.w-split`. The draggable T-s diagram.
- Shows: temperature (200 to 2,100 K) against entropy for the core of a gas turbine, on a background of constant-pressure lines (isobars) at 1, 2, 5, 10, 20, 40, 60 atmospheres, drawn faint and labelled at their upper ends. The cycle 1-2-3-4 is drawn with the ideal legs dashed (vertical) and the real legs solid, coloured by temperature. Below the ambient-temperature line, shaded rectangles under each real leg show the lost work \(T_0 \Delta s\) for the compressor, combustor and turbine.
- Handles: point 2 slides to set the pressure ratio (2 to 60, it rides its isobar); point 3 drags up and down to set turbine-entry temperature (1,100 to 2,000 K). Sliders: compressor efficiency and turbine efficiency (0.70 to 1.00, default 0.88 and 0.90); toggle `Combustor pressure loss 4%`.
- Physics (cold-air standard, \(c_p = 1005\), \(\gamma = 1.4\), \(k = 0.2857\), state 1 at 288.15 K, 1 atm, \(s_1 = 0\)): isobars \(T = 288.15\,\exp\!\big((s + R\ln(p/p_1))/c_p\big)\); \(T_2 = T_1\big(1 + (\pi^k - 1)/\eta_c\big)\); \(p_3 = 0.96\,p_2\) if the loss is on; \(T_{4s} = T_3 (p_1/p_3)^k\); \(T_4 = T_3 - \eta_t (T_3 - T_{4s})\); entropies from step 2 of the maths. Readouts: compressor work, turbine work, net work, heat in (all kJ/kg), thermal efficiency, and entropy made in each component.
- Check value: pressure ratio 40, both efficiencies 1, no loss gives thermal efficiency 65.1%.
- Inline prediction: "Make the compressor worse, 0.90 down to 0.80, at the same pressure ratio. The air leaving it will be:" cooler / the same / **hotter** ("Yes. Wasted work ends up as extra heat in the air. Point 2 slides up and to the right along the same isobar.")
- Notice: ideal legs are vertical; lower efficiency leans them right; the area inside the loop is the net work; raising the pressure ratio makes the loop tall and thin, and with poor components the net work collapses to nothing.

**Go deeper.**

- *Advanced.* Polytropic (small-stage) efficiency removes the pressure-ratio dependence of isentropic efficiency; it is the fair way to compare a fan with a 40:1 compressor (see `c5`).
- *Graduate.* Why only a third of the extra compressor work was "lost": entropy made at high temperature costs less, because the later stages of the cycle can recover part of it (the reheat effect). `t13` makes this exact with exergy.
- *Graduate.* Local entropy production in a viscous, conducting flow: \( \dot S''' = \Phi/T + k\,|\nabla T|^2/T^2 \). The first term is friction, the second is heat crossing a temperature gradient. Denton builds a whole theory of turbomachinery loss on it.
- *Graduate.* Boltzmann: \(S = k_B \ln W\), where W counts the microscopic arrangements. Entropy rises because there are overwhelmingly more spread-out arrangements than tidy ones.
- References: Çengel and Boles, ch. 6 and 7. J. D. Denton, "Loss mechanisms in turbomachines", *ASME Journal of Turbomachinery* 115 (1993) 621-656 (read the first six pages now; the rest after chapter 2). Greitzer, Tan and Graf, *Internal Flow*, ch. 5. A. Bejan, *Advanced Engineering Thermodynamics*, ch. 2 and 3. N. A. Cumpsty, *Compressor Aerodynamics*, ch. 1 (efficiency definitions).

**Check yourself.**

1. (Beginner) Which of these never happens on its own? All of a moving object's energy turning into heat by friction "That happens every time you brake." / Heat flowing from a hot thing to a cold thing "That is the normal direction." / **Heat flowing from a cold thing to a hot thing, with nothing else changing** ✓ "Energy would be conserved, but entropy would fall. A fridge manages it only by doing work and dumping even more heat out of the back."
2. (Intermediate) A perfect (isentropic) compressor heats air from 288 K to 827 K. Its entropy change is: large and positive, because it got hot "Heating alone would raise it, but the pressure rise lowers it by exactly as much." / **zero** ✓ "That is what isentropic means." / negative, because it was squeezed "Squeezing alone would lower it, but the temperature rise cancels that."
3. (Intermediate, numeric) An insulated duct with no moving parts loses 5% of the flow's total pressure. How much entropy is made, in J/kg·K? (R = 287) **14.7** (tol 3%). Working: \( -287 \ln 0.95 \).
4. (Advanced, numeric) A process in an engine makes 50 J/kg·K of entropy. The surroundings are at 300 K. How much work is lost per kilogram, in kJ? **15** (tol 2%). Working: \(T_0 S_\text{gen} = 300 \times 50\) J.
5. (Advanced) On a T-s chart, a real turbine expansion ends, compared with the ideal one to the same exit pressure: cooler and to the left "Entropy cannot fall in an insulated machine." / at the same point "Only if it were perfect." / **hotter and to the right** ✓ "Less work came out, so more energy is left in the gas, on the same isobar."

---

### 7.4 `t3` · Ideal gas & gas properties

Chapter 1 · Intermediate · Builder B · 35 min · `everyday: { felt: 'A football going soft on a frosty day', know: 'Gas pressure is molecules hitting the walls, harder when hot' }`

**Stage.** Scene `piston`, `{ V:0.6, T:293, insulated:true }`, pose `threeQuarter`. Dock: `Heat` (T 200 to 1,900 K) and `Squeeze` (V). A wall gauge shows pressure computed as \(p \propto T/V\). The particles' jitter and colour follow T. Beats: `engine` is `{ scene:'engine', params:{ focus:'all', stations:true, flow:true } }`.

**Hook.** A football pumped up in a warm house goes soft on a frosty pitch. No air escaped. The molecules inside are simply hitting the skin less hard.

**Intuition.**

A gas is a crowd of molecules flying about and bouncing off everything. Pressure is the drumming of those bounces. Two things make the drumming stronger: more molecules in the space (density), and faster molecules (temperature). That is the whole ideal gas law: **pressure = density x a constant x temperature**. For air the constant, R, is 287 J/kg·K.

Like: Air is a springy crowd of molecules. Push it into a smaller room and it pushes back. And how springy it is changes as it heats up.

That last part is the subtle one. To warm a kilogram of air by one degree at constant pressure takes about 1,005 joules. (Water needs four times as much, which is why a pan takes so long to boil.) That number, \(c_p\), measures how many ways the molecules have to store energy. Cold nitrogen and oxygen molecules can fly (three directions) and tumble (two axes). Heat them past about 600 K and a third way opens up: the two atoms start to vibrate against each other like balls on a spring. More storage means more joules per degree.

[Build: predict block `t3-p1`, gating `t3-cp`. Prompt: "Between room temperature and turbine temperature (about 1,700 K), the energy needed to warm air by one more degree:" Options: "Stays about the same" (common: "That is the school assumption, and it is fine up to a few hundred degrees."); "Rises by about a fifth" (ok: "Yes: from about 1,005 to 1,229 J/kg·K."); "Doubles" ("Not that much. Vibration adds one more storage mode to five existing ones.")]

Surprise: Hot air is harder to heat than cold air. At turbine temperature a kilogram of air needs 22% more energy per degree than at the inlet, because its molecules have started to ring. Use the school value all the way from 15 °C to 1,700 K and you will come up 11% short on the fuel.

And one more: the speed of sound depends on temperature and nothing else (for a given gas). It is 340 m/s at sea level, 295 m/s at cruise altitude, and about 800 m/s in the gas entering the turbine. Mach 1 at the turbine is nearly three times as fast as Mach 1 at the fan.

**In the engine.** [Build: `.engine-facts` table; values from `TF.nasa`, shown with "about".]

| Where (take-off) | Temperature | \(c_p\) J/kg·K | \(\gamma\) | Speed of sound |
|---|---|---|---|---|
| Inlet air | 288 K | 1,002 | 1.40 | 340 m/s |
| Compressor exit air | about 873 K | 1,115 | 1.35 | 580 m/s |
| Combustor exit gas | about 1,873 K | 1,310 | 1.28 | 830 m/s |
| Turbine exit gas | about 920 K | 1,175 | 1.32 | 590 m/s |

- Burnt gas is still mostly air: at this fuel flow it is about 5.5% CO2 and 5.3% water vapour by volume. Those three-atom molecules have even more ways to store energy, so \(c_p\) goes up a few per cent more. The gas constant R hardly moves (287.0 against 287.1).
- The classic hand-calculation shortcut is two gases: "cold" air with \(\gamma = 1.40\), \(c_p = 1005\); "hot" gas with \(\gamma = 1.333\), \(c_p = 1148\). It is good to a few per cent. Performance codes use the polynomials you are about to meet.

**The maths.**

1. *Before:* The ideal gas law, in the form engineers use. / \[ p = \rho R T, \qquad R = \frac{R_u}{W} = \frac{8.314}{0.02896} = 287\ \text{J/kg·K} \] / *After:* \(R_u\) is universal; dividing by the molar mass W makes it per kilogram of air.
2. *Before:* Two specific heats and their ratio. / \[ c_p - c_v = R, \qquad \gamma = \frac{c_p}{c_v}, \qquad c_p = \frac{\gamma R}{\gamma - 1} \] / *After:* \(\gamma\) is the springiness. It sets how much temperature you get for a given squeeze, and the speed of sound \(a = \sqrt{\gamma R T}\).
3. *Before:* Real \(c_p\) varies with temperature. NASA fits it, for each gas, with a polynomial. / \[ \frac{c_p}{R} = a_1 + a_2 T + a_3 T^2 + a_4 T^3 + a_5 T^4 \] / *After:* Five numbers per gas per temperature range (one set below 1,000 K, one above). Two more, \(a_6\) and \(a_7\), give enthalpy and entropy by integrating: \( h/RT = a_1 + a_2 T/2 + a_3 T^2/3 + a_4 T^3/4 + a_5 T^4/5 + a_6/T \).
4. *Before:* A mixture's \(c_p\) is the mole-weighted sum, turned back into per-kilogram. / \[ c_{p,\text{mix}} = \frac{\sum_i X_i\, \bar c_{p,i}}{\sum_i X_i W_i} \] / *After:* Air is 78.08% N2, 20.95% O2 and 0.97% argon by mole. Burnt gas swaps some O2 for CO2 and H2O.
5. *Advanced. Before:* Where the curve comes from: each way of storing energy holds \(\tfrac12 R\) per mole, and vibration switches on gradually. / \[ \frac{c_v}{R} = \frac32 + 1 + \frac{(\theta/T)^2 e^{\theta/T}}{\left(e^{\theta/T} - 1\right)^2}, \qquad \theta_{N_2} = 3{,}390\ \text{K},\ \theta_{O_2} = 2{,}270\ \text{K} \] / *After:* Flying, tumbling, ringing. At room temperature the last term is nearly zero; by 1,700 K it is 0.7 for nitrogen. This simple model lands within 2% of the NASA fit.

Worked example (the fuel you would miss). Heat 1 kg of air from 288.15 K to 1,700 K. Working: with constant \(c_p = 1005\): \(1005 \times 1411.85 = 1{,}419\) kJ. Integrating the NASA polynomial for air: 1,591 kJ (a mean \(c_p\) of 1,127). **Answer: the constant value is 10.8% low.**

Worked example (the exhaust temperature you would get wrong). Gas at 1,700 K expands ideally through a pressure ratio of 4. With \(\gamma = 1.40\): \(T = 1700 \times 4^{-0.2857} = 1{,}144\) K. With \(\gamma = 1.30\): \(1700 \times 4^{-0.2308} = 1{,}235\) K. **Answer: 90 K apart.** The work is less sensitive, because the hot gas's higher \(c_p\) nearly cancels its smaller temperature drop (558 kJ/kg with the cold-air pair \(\gamma = 1.40\), \(c_p = 1005\); 578 kJ/kg with \(\gamma = 1.30\), \(c_p = 1244\)). But a 90 K error in turbine exit temperature is the difference between a healthy engine and a scrapped one.

**Try it.**

`t3-cp` (P0) **How hard is it to heat?** Layout `.w-split`. The NASA polynomial plot.
- Shows: \(c_p\) against temperature, 200 to 2,500 K, from `TF.nasa`. Always-on series: dry air (thick, coloured by the ramp). Chips add N2, O2, Ar, CO2, H2O (thin, labelled at their ends). A `Burnt gas` slider (equivalence ratio 0 to 1; 0 is air) adds the products curve from `TF.nasa.products`. A dashed line at 1,005 marks "the school value"; the gap between it and the air curve is lightly shaded.
- Y-axis switch: `cp` / `γ` / `speed of sound`.
- Handles: two draggable temperature markers A and B (defaults 288 K and 1,700 K). Readouts at B: \(c_p\), \(c_v\), \(\gamma\), speed of sound. Between A and B: `Energy to heat 1 kg` by the polynomial (`TF.nasa.dh`) and by the school value, and the percentage error.
- Check values the widget must show: air \(c_p\) 1,003 at 300 K, 1,142 at 1,000 K, 1,229 at 1,700 K; \(\gamma\) 1.401, 1.336, 1.305; A to B default 1,591 kJ against 1,419 kJ, "school value 10.8% low".
- Notice: argon is a flat line (a single atom cannot tumble or ring); CO2 and H2O sit far above air and climb fastest; the air curve is nearly flat to 400 K, which is why the school value works for weather and wings but not for turbines.

`t3-modes` (P1) **Fly, tumble, ring.** Layout `.w-split`.
- Shows: one nitrogen molecule drawn large as two balls on a spring, animated (subject to `ctx.anim`): drifting, rotating, and vibrating with amplitude proportional to the vibration term. Beside it, three jars labelled `Flying 3/2`, `Tumbling 1`, `Ringing 0 to 1`, filled to their share of \(c_v/R\), and a bar for the total with \(\gamma = (c_v + R)/c_v\).
- Controls: temperature slider 100 to 3,000 K; gas `N2` / `O2` / `Argon` (argon shows a single ball and only the first jar).
- Physics: step 5 of the maths. A dot on a small inset plot compares the model with the NASA value at the same temperature.
- Notice: the third jar is empty until about 500 K, then fills slowly; oxygen starts ringing earlier than nitrogen because its bond is softer.

**Go deeper.**

- *Advanced.* How ideal is the ideal gas? At compressor exit (about 40 bar, 900 K) the compressibility factor of air is within about 1% of one. The ideal gas law is not the weak link; constant \(c_p\) is.
- *Advanced.* Humid air: water vapour raises R by about 0.6% per 1% of water by mass. Test-bed results are corrected for it.
- *Graduate.* Above about 2,000 K the products begin to dissociate (CO2 into CO and O2, H2O into OH and H2), which soaks up more energy; equilibrium codes such as Cantera or NASA CEA handle it (module 06). "Frozen" and "equilibrium" values of \(\gamma\) then differ, and so do nozzle predictions.
- *Graduate.* Modern data use nine coefficients and three ranges (NASA Glenn). The seven-coefficient set here is the one bundled with most combustion mechanisms.
- Tool: in Python, `import cantera as ct; g = ct.Solution('air.yaml'); g.TP = 1700, ct.one_atm; g.cp_mass` returns the same number as the widget to four figures. Exercise 01 builds it from the raw coefficients first.
- References: B. J. McBride, S. Gordon and M. A. Reno, *Coefficients for Calculating Thermodynamic and Transport Properties of Individual Species*, NASA TM-4513 (1993). B. J. McBride, M. J. Zehe and S. Gordon, *NASA Glenn Coefficients for Calculating Thermodynamic Properties of Individual Species*, NASA/TP-2002-211556 (2002). G. P. Smith et al., GRI-Mech 3.0 (the data set used here). P. P. Walsh and P. Fletcher, *Gas Turbine Performance*, 2nd ed. (2004), ch. 3. W. G. Vincenti and C. H. Kruger, *Introduction to Physical Gas Dynamics* (1965), ch. 4 (where vibration comes from).

**Check yourself.**

1. (Beginner) A sealed football is taken from a warm room into the cold and goes soft. Why? Air leaked out through the skin "Not in a few minutes." / **The molecules slowed down, so they hit the skin less hard** ✓ "Same crowd, less jiggle: pressure falls in step with absolute temperature, about 7% from 20 °C to 0 °C." / The molecules shrank "Molecules do not change size with temperature."
2. (Intermediate, numeric) Air leaves a compressor at 4.0 MPa and 900 K. What is its density in kg/m³? (R = 287) **15.5** (tol 2%). Working: \(\rho = p/(RT) = 4.0 \times 10^6 / (287 \times 900)\). That is nearly 13 times denser than the air you are breathing.
3. (Intermediate) Why does the \(c_p\) of air rise as it gets hot? The air gets denser "Density does not enter \(c_p\) for an ideal gas." / **The molecules start to vibrate, which is one more place to store energy** ✓ "Flying and tumbling are always on; ringing switches on above about 600 K." / The molecules break apart "That happens too, but only above about 2,000 K."
4. (Advanced, numeric) What is the speed of sound in gas at 1,700 K with \(\gamma = 1.305\) and R = 287 J/kg·K, in m/s? **798** (tol 1%). Working: \(\sqrt{1.305 \times 287 \times 1700}\).
5. (Advanced) You predict a turbine's exit temperature using \(\gamma = 1.4\) instead of the true 1.30. Your predicted exit temperature is: **too low** ✓ "A springier gas would cool more for the same expansion. The real gas is less springy, so it leaves about 90 K hotter than you predicted." / too high "The other way round." / unaffected "The exponent \((\gamma - 1)/\gamma\) changes from 0.286 to 0.231, which matters a great deal."

---

### 7.5 `t5` · Control-volume conservation laws

Chapter 2 · Intermediate · Builder B · 40 min · `everyday: { felt: 'A garden hose kicking back in your hand', know: 'Throwing stuff one way pushes you the other' }`

**Stage.** Scene `duct`, `{ shape:'converging', throat:0.5, pb:0.75, T0:600, overlay:'cv', cvX0:-3, cvX1:5 }`, pose `threeQuarter`. The control-volume box is drawn in `--accent` outline with flux arrows on its two faces whose lengths are the momentum flow, and a single force arrow on the duct wall inside the box. Dock: none (the two box faces are grips). Beats: `engine` is `{ scene:'engine', params:{ focus:'all', stations:true } }` with the whole engine outlined as one box; `maths` puts the box round the converging part only.

**Hook.** A fire hose at full flow takes two firefighters to hold. The water goes in slowly and comes out fast, so the nozzle must be pushing the water forwards. And so the water pushes the nozzle, and the firefighters, back.

**Intuition.**

Here is one of the most useful tricks in engineering. You do not need to know what goes on inside a machine. Draw an imaginary box around it, stand at the walls of the box, and count what crosses. The box is called a **control volume**.

Like: Counting people in and out of a shop doorway. You never look inside, yet you always know how many are in there, and whether the shop is filling or emptying.

Count three things:

1. **Mass.** In steady running, kilograms per second in equals kilograms per second out.
2. **Momentum.** If the flow leaves with more momentum than it came in with, something inside the box pushed it. That push, and the equal push back on the machine, is the force.
3. **Energy.** Heat in minus work out equals the rise in total enthalpy carried by the flow (`t1`).

A jet engine has around thirty thousand parts. Its thrust comes from two numbers measured at the walls of the box: how much air per second, and how much faster it leaves than it arrived.

[Build: predict block `t5-p1`, gating `t5-box`. Prompt: "A jet engine pushes the aircraft forwards. Which part of the engine does most of the pushing?" Options: "The propelling nozzle at the back" (common: "It is where the jet comes out, so it feels right. But the nozzle is actually dragged backwards by the gas."); "The turbine" ("The gas pushes the turbine backwards, hard."); "The combustion chamber" (ok: "Yes. The hot gas presses on the forward-facing walls of the combustor and on the compressor blades. Open the widget and add it up.")]

Surprise: The nozzle does not push the engine forwards. It pulls it back. In Rolls-Royce's classic worked example of a single-shaft turbojet, the compressor, diffuser, combustion chamber and jet pipe together push forwards with about 257 kN, while the turbine and the propelling nozzle pull backwards with about 208 kN. The 49 kN left over is the thrust on the test stand. A box drawn round the whole engine gets the same 49 kN from two numbers.

**In the engine.**

- **The thrust equation** is nothing more than a box around the engine: thrust = mass flow x (jet speed - flight speed), plus a small pressure term if the jet leaves above ambient pressure.
- **Our course engine on the runway**: about 1,200 kg/s leaving at an average of about 300 m/s gives about 360 kN.
- **At cruise** the same engine swallows far less (the air is thin) and each kilogram arrives already doing 236 m/s, so it gains only about 100 to 350 m/s. Cruise thrust is a fraction of take-off thrust. That is not a fault; it is the box doing its sums.
- **Every station number** on an engine drawing (0, 2, 3, 4, 5, 9) is a wall of somebody's control volume.
- **CFD** (`t12`) is this same idea applied to millions of tiny boxes at once.

**The maths.**

1. *Before:* Mass in equals mass out, for steady flow through a box with one inlet and one outlet. / \[ \dot m = \rho_1 V_1 A_1 = \rho_2 V_2 A_2 \] / *After:* Unlike in `t4`, density may now change.
2. *Before:* Newton's second law for the fluid in the box: the sum of forces on it equals momentum flow out minus momentum flow in. / \[ \sum F_x = \dot m\,(V_2 - V_1) \] / *After:* The forces are pressure on the two open faces and whatever the walls and blades inside exert.
3. *Before:* Collect, at each face, the pressure force and the momentum flow into one number, using pressure measured above ambient. / \[ I = (p - p_a)\,A + \dot m V \] / *After:* I is called stream thrust or impulse function. The forward force on any piece of hardware is simply \( I_\text{out} - I_\text{in} \) across it.
4. *Before:* Put the box round the whole engine, flying at speed \(V_0\) through air at pressure \(p_a\). / \[ F = \dot m\,(V_e - V_0) + (p_e - p_a)\,A_e \] / *After:* The thrust equation. Module 03 (`c1`) starts from here.
5. *Before:* And energy, from `t1`. / \[ \dot Q - \dot W_s = \dot m\,(h_{02} - h_{01}) \] / *After:* Three counts, three equations. Everything else in this module is these three plus the gas law and the second law.

Worked example (the nozzle pulls backwards). Rolls-Royce's turbojet, 69.4 kg/s. Jet pipe exit: area 0.420 m², 144.8 kPa above ambient, 196 m/s. Nozzle exit: 0.2142 m², 41.4 kPa above ambient, 584 m/s. Working: \(I_\text{in} = 144.8\times10^3 \times 0.420 + 69.4 \times 196.0 = 74.4\) kN; \(I_\text{out} = 41.4\times10^3 \times 0.2142 + 69.4 \times 584.3 = 49.4\) kN. **Answer: force on the nozzle = 49.4 - 74.4 = -25.0 kN. Rearwards.** The gas speeds up through the nozzle, but the pressure pushing forward on the fluid from behind drops by even more; the converging walls take the difference.

Worked example (the whole engine). Our course engine, static: \(F = 1200 \times (300 - 0)\). **Answer: 360 kN.**

**Try it.**

`t5-box` (P0) **Draw the box.** Layout `.w-stack`.
- Shows: a side silhouette of a single-shaft turbojet (inlet, compressor, diffuser, combustion chamber, turbine, jet pipe, propelling nozzle), drawn in metal greys with the gas path tinted by temperature. Over it, an orange control-volume box with two draggable faces that snap to the seven station lines. On each face, three stacked arrows with numbers: mass flow (identical on both), momentum flow \(\dot m V\), pressure force \((p - p_a)A\), and their sum I. On the hardware inside the box, one bold arrow: the net force on the metal, forwards (accent) or backwards (cold blue), in kN.
- Below: a waterfall chart of the six component forces building up, left to right, to the net thrust. The components inside the current box are highlighted. Chips select a single component or `Whole engine`.
- Data (from Rolls-Royce, *The Jet Engine*, converted to SI; static test, so stream thrust at the intake is zero; mass flow 69.4 kg/s):

| Station (exit of) | Area m² | Pressure above ambient kPa | Velocity m/s | I kN | Force on this component kN |
|---|---|---|---|---|---|
| Compressor | 0.1174 | 648.1 | 123.7 | 84.7 | +84.7 |
| Diffuser | 0.1323 | 655.0 | 112.2 | 94.4 | +9.7 |
| Combustion chamber | 0.3742 | 641.2 | 94.2 | 246.5 | +152.1 |
| Turbine | 0.3097 | 144.8 | 270.7 | 63.6 | -182.9 |
| Jet pipe | 0.4200 | 144.8 | 196.0 | 74.4 | +10.8 |
| Propelling nozzle | 0.2142 | 41.4 | 584.3 | 49.4 | -25.0 |

  The widget computes I and the forces from the first four columns; the last two are the values it must reproduce (net 49.4 kN; forwards total 257.3, rearwards total 207.9).
- Notice: the box round the whole engine needs only the last row; the combustion chamber is the biggest forward pusher because it has a large forward-facing area at high pressure; the turbine is the biggest backward puller; wherever the box is drawn, the forces inside always add up to the difference of I across it.

`t5-jet` (P1) **Same thrust, two ways.** Layout `.w-split`.
- Controls: `Mass flow` 50 to 1,500 kg/s, `Jet speed` 150 to 1,200 m/s, `Flight speed` 0 to 300 m/s. A `Hold thrust` lock makes the mass-flow slider drive jet speed (and the reverse) along a line of constant thrust.
- Shows: a simple engine pod with an inlet arrow and a jet arrow (length is speed, thickness is mass flow), and three readouts: thrust \(F = \dot m (V_j - V_0)\), power left behind in the wake \( \tfrac12 \dot m (V_j - V_0)^2 \), and propulsive efficiency \( 2/(1 + V_j/V_0) \).
- Notice: with thrust held, a big slow jet wastes far less energy than a small fast one. This is the rowing analogy from the knowledge tree, and the reason for the big fan.

**Go deeper.**

- *Advanced.* The general statement is the Reynolds transport theorem: rate of change of anything inside the box = what flows in - what flows out + what is created inside. Moving and accelerating boxes add terms.
- *Advanced.* Count angular momentum instead of linear and you get Euler's turbomachinery equation, torque = \(\dot m\,(r_2 V_{\theta 2} - r_1 V_{\theta 1})\), the one equation that runs every fan on Earth (`m1`).
- *Graduate.* Shrink the box to a point and the three counts become the Navier-Stokes equations (`t6`, `t12`). Keep the box finite, and tile space with boxes, and you have the finite-volume method.
- *Graduate.* Real thrust bookkeeping (gross thrust, ram drag, the pre-entry streamtube, spillage and nacelle drag) is a careful choice of where to draw the box (`i7`).
- References: F. M. White, *Fluid Mechanics*, ch. 3. Rolls-Royce plc, *The Jet Engine*, 5th ed. (1996), the chapter on thrust distribution (the source of the worked example). P. G. Hill and C. R. Peterson, *Mechanics and Thermodynamics of Propulsion*, 2nd ed. (1992), ch. 2 and 5. Greitzer, Tan and Graf, *Internal Flow*, ch. 1. Cumpsty and Heyes, *Jet Propulsion*, ch. 3.

**Check yourself.**

1. (Beginner) Air flows steadily into a box at 10 kg/s through one door and leaves through two others. One of them passes 4 kg/s. The other passes: 4 kg/s "Then 2 kg/s would be piling up inside every second." / **6 kg/s** ✓ "Steady means nothing piles up: in equals out." / 14 kg/s "That would empty the box."
2. (Intermediate, numeric) An engine on a test stand passes 500 kg/s and its jet leaves at 280 m/s at ambient pressure. Thrust in kN? **140** (tol 1%). Working: \(500 \times (280 - 0)\).
3. (Intermediate) The same engine, same mass flow and jet speed, now flies at 200 m/s. Its thrust is: 140 kN "The air now arrives with 200 m/s of momentum already; you only get credit for the change." / **40 kN** ✓ "\(500 \times (280 - 200)\)." / 240 kN "Flight speed subtracts; it does not add."
4. (Advanced) The gas pushes a converging propelling nozzle rearwards because: of friction on its walls "Friction is small here." / **the gas pressure acts on walls that face forwards into the flow, and that outweighs the momentum the gas gains** ✓ "Across the nozzle, stream thrust I falls: the pressure term drops more than the momentum term rises." / the gas is hot "Temperature does not enter the force balance directly."
5. (Advanced) To find an engine's thrust with a box drawn round the whole engine, which of these do you NOT need? Mass flow "Needed." / Jet velocity "Needed." / **The shape of the turbine blades** ✓ "That is the point of the box: the inside does not matter, only what crosses the walls." / Exit pressure and area "Needed for the pressure term."

---

### 7.6 `t11` · Airfoil & cascade aerodynamics

Chapter 2 · Intermediate · Builder B · 45 min · `everyday: { felt: 'Your tilted hand lifting out of the car window', know: 'Tilt a surface in a flow and it is pushed sideways' }`

**Stage.** Scene `cascade`, `{ mode:'single', incidence:4, camber:0.05, thick:0.08, overlay:'pressure' }`, pose `threeQuarter`. Dock: `Tilt` (incidence -5° to 20°) and a segmented `One wing` / `A row of blades`; in row mode a toggle `Ride with the blades` (`moving`). Beats: `intuition` second half switches to `{ mode:'row', camber:30, stagger:35, solidity:1.2 }`; `engine` is `{ scene:'engine', params:{ focus:'fan' } }` then `compressor`; `maths` shows `overlay:'triangles'`, pose `side`.

**Hook.** Tilt your flat hand a little out of the car window and it leaps upwards. Every blade in a jet engine is that hand. A big turbofan has a few thousand of them.

**Intuition.**

A wing works by turning air. Tilt it, and the air leaving the back is heading slightly downwards. The wing pushed the air down; the air pushes the wing up. That is all lift is.

How does the air push? Through pressure. Over the curved top the air speeds up and its pressure falls (`t4`); underneath it slows a little and the pressure rises. The low pressure on top does about two thirds of the lifting: wings are sucked up more than they are pushed up.

Tilt more and you get more lift, in proportion, up to a point. Past roughly 12° to 15° the air can no longer follow the curve of the top surface. It breaks away, the suction collapses, and the wing **stalls**.

[Build: predict block `t11-p1`, gating `t11-foil`. Prompt: "Two puffs of smoke reach the front of a lifting wing together. One goes over the top, one underneath. Which reaches the back first?" Options: "They arrive together" (common: "Many school books say this. It is not true, and nothing in physics requires it."); "The one underneath" ("It has the shorter path but it is also slowed down."); "The one over the top" (ok: "Yes, and by a wide margin. Press 'Race' in the widget.")]

Surprise: The air over the top of a wing does not have to "catch up" with the air underneath, and it does not. It gets to the back first, well ahead. The famous "equal transit time" explanation is simply wrong. The top air is fast because the flow is bending downwards there, and bending a flow needs low pressure on the inside of the bend.

Now put blades in a row and spin the row.

Like: Rain falls straight down, but when you run it hits your face at an angle. A spinning blade is running. The air it meets comes at an angle set by the blade's own speed.

Seen from the blade, a **compressor** row is a set of passages that get wider from front to back. Wider means slower means higher pressure: every compressor passage is a little diffuser. A **turbine** row is the opposite: passages that narrow, speed the gas up and drop its pressure, like a ring of nozzles.

Key idea: A compressor asks air to flow uphill, from low pressure to high. It will do so only if you ask gently, a little per row. A turbine lets gas run downhill, and gas is happy to do that all at once.

**In the engine.**

- **Fans**: CFM56-7B has 24 fan blades on a 1.55 m fan; LEAP-1A has 18 on 1.98 m; GE90-115B has 22 on 3.25 m; Trent XWB has 22 on 3.00 m. At take-off their tips move at about 400 to 420 m/s, faster than sound.
- **Uphill is slow going.** LEAP-1A uses 1 fan stage, 3 booster stages and 10 high-pressure stages, 14 rows of rotating blades, to squeeze the air about 40 times. Each stage manages a pressure ratio of only about 1.2 to 1.5.
- **Downhill is easy.** Two high-pressure turbine stages drive that entire 10-stage compressor. A turbine blade can turn the gas through 100° or more; a compressor blade dares only 20° to 35°.
- **Rules of thumb for compressor rows**: do not slow the relative flow to less than about 72% of its entry speed (de Haller), and keep the diffusion factor under about 0.6 (Lieblein). Go past them and the row stalls (`m4`).

**The maths.**

1. *Before:* Lift scales with dynamic pressure (`t4`) and area. Everything else is packed into one coefficient. / \[ L = \tfrac12 \rho V^2\, S\, C_L, \qquad C_L \approx 2\pi\,(\alpha - \alpha_0) \] / *After:* For a thin wing, with the angle in radians: about 0.11 per degree. \(\alpha_0\) is the (negative) angle at which a cambered wing gives no lift.
2. *Before:* The local pressure on the surface, made dimensionless. / \[ C_p = \frac{p - p_\infty}{\tfrac12 \rho V_\infty^2} = 1 - \left(\frac{V}{V_\infty}\right)^2 \] / *After:* \(C_p = 1\) where the flow stops (the stagnation point). Negative means suction. Plots put negative upwards so the top surface is on top.
3. *Before:* Lift per unit span is tied to the net swirl of the flow around the section, the circulation \(\Gamma\). / \[ L' = \rho V \Gamma \] / *After:* The Kutta-Joukowski theorem. A wing lifts because the flow goes round it faster on top than below.
4. *Before:* For a blade moving at speed U, subtract the blade's velocity from the air's. / \[ \vec W = \vec V - \vec U \] / *After:* W is what the blade sees: the rain in your face. Drawing V, U and W as a triangle is the daily bread of turbomachinery (`m1`).
5. *Before:* Across a compressor row, with the through-flow (axial) speed unchanged, the flow turns from angle \(\alpha_1\) to \(\alpha_2\) (measured from the axis). / \[ \frac{V_2}{V_1} = \frac{\cos\alpha_1}{\cos\alpha_2}, \qquad \frac{\Delta p}{\tfrac12\rho V_1^2} = 1 - \left(\frac{V_2}{V_1}\right)^2 \] / *After:* Turning the flow towards the axis slows it, and Bernoulli turns the lost speed into pressure. The first ratio is the de Haller number.
6. *Before:* Lieblein's measure of how hard the suction surface is being asked to diffuse; \(\sigma\) is chord divided by blade spacing. / \[ DF = 1 - \frac{V_2}{V_1} + \frac{\Delta V_\theta}{2\,\sigma\,V_1} \] / *After:* Below about 0.45 the row is comfortable; near 0.6 losses climb steeply and it stalls.

Worked example (a healthy compressor row). Flow enters at 50° and leaves at 27.8°; solidity 1.2. Working: \(V_2/V_1 = \cos 50°/\cos 27.8° = 0.727\); ideal pressure rise coefficient \(1 - 0.727^2 = 0.47\); \(\Delta V_\theta/V_1 = \cos 50°(\tan 50° - \tan 27.8°) = 0.427\), so \(DF = 1 - 0.727 + 0.427/2.4\). **Answer: de Haller 0.73 (just legal), DF 0.45 (comfortable).**

Worked example (your hand). Flat hand, 0.015 m², at 5° in a 100 km/h airstream (dynamic pressure 473 Pa). Working: \(C_L \approx 2\pi \times 5\pi/180 = 0.55\). **Answer: lift about 3.9 N, enough to hold up a 400 g tin of beans.** (A real hand is a poor wing; this is the right size of answer, not a precise one.)

**Try it.**

`t11-foil` (P0) **The wing in the tunnel.** Layout `.w-stack`.
- Shows, top: a Joukowski airfoil in a uniform stream with about 40 streamlines (drawn as faint lines) and moving tracer dashes. Surface pressure is drawn as arrows normal to the surface (outward orange for suction, inward blue for pressure, length proportional to \(|C_p|\)). A lift arrow at the quarter-chord scales with \(C_L\). Bottom: the \(C_p\) plot against x/c, negative up, upper surface in `--hot`, lower in `--cold`.
- Controls: `Tilt` -5° to 20°; `Curve` (camber parameter k, 0 to 0.15); `Thickness` (e, 0.03 to 0.15); button `Race` (releases two marked tracers from just above and just below the stagnation streamline and shows a stopwatch for each); toggle `Real air (allow stall)` (on by default).
- Physics: `TF.foil` (exact). Tracers are advanced in the circle plane with \( d\zeta/dt = \overline{W(\zeta)}\,/\,|dz/d\zeta|^2 \) and mapped to the airfoil plane with \( z = \zeta + 1/\zeta \), so they move at the true local velocity. Streamlines are contours of the stream function \( \psi = \operatorname{Im}\!\big[(\zeta - c)e^{-i\alpha} + a^2 e^{i\alpha}/(\zeta - c) + \tfrac{i\Gamma}{2\pi}\ln(\zeta - c)\big] \) with \(\Gamma = 4\pi a \sin(\alpha + \beta)\).
- Stall (illustrative, labelled): when the inviscid \(C_L\) exceeds `TF.foil.clMax(k)`, the upper-surface \(C_p\) from 30% chord to the trailing edge is replaced by a plateau at -0.6, displayed \(C_L\) becomes \(C_{L\max}\,(1 - 0.35\,\min(1, (\alpha - \alpha_s)/6°))\), the tracers over the top detach into a slow jittering wake, and a `--warn` tag reads "Stalled: the flow has left the top surface".
- Readouts: \(C_L\), minimum \(C_p\), the speed at the suction peak as a multiple of the free stream, and the race times.
- Check values: e = 0.08, k = 0.05, 5° gives \(C_L = 0.90\); e = 0.10, k = 0, 8° gives \(C_L = 0.95\); stall angle for e = 0.08, k = 0.05 is 10.6°.
- Notice: the suction peak near the nose grows fast with tilt; that tall thin peak is followed by a long climb back to free-stream pressure, which is exactly the "uphill" that causes stall (`t6`); the top tracer always wins the race; a symmetric section at 0° lifts nothing.

`t11-cascade` (P0) **A row of blades.** Layout `.w-split`.
- Shows: four blades of a compressor row drawn from circular-arc camber lines (stagger, camber, solidity), with flow lines through the passages, the inlet and exit velocity triangles, and two orange gauge lines across one passage marking its inlet width \(s\cos\alpha_1\) and exit width \(s\cos\alpha_2\) with the ratio printed ("this passage is 1.38 times wider at exit: a diffuser").
- Controls: `Incidence` -10° to +15°; `Camber` 10° to 50°; `Stagger` 10° to 55°; `Solidity` 0.6 to 2.0; toggle `Ride with the blades` (animates the row sliding and redraws the triangles in the moving frame); Advanced toggle `Turbine` (P1: flips the camber so the passages converge; inputs become inlet angle 0° to 30° and exit angle 55° to 75°; reports \(V_2/V_1\) greater than one and the Zweifel loading \(Z = 2\,(s/c_x)\cos^2\alpha_2\,(\tan\alpha_1 + \tan\alpha_2)\) with the comfortable band 0.8 to 1.0 marked).
- Physics: `TF.cascade` (Carter's deviation rule; incompressible; constant axial velocity).
- Readouts: turning, deviation, de Haller number, pressure-rise coefficient, and a diffusion-factor gauge with three bands: comfortable (under 0.45, `--good`), working hard (0.45 to 0.6), stalled (over 0.6, `--warn`; the suction-side flow lines detach and the pressure rise readout falls).
- Check values: stagger 35°, camber 30°, solidity 1.2, incidence 0° gives inlet 50°, exit 27.8°, de Haller 0.727, DF 0.451; raising incidence to 8° gives DF 0.64, stalled.
- Inline prediction: "You want more pressure from this row, so you add camber to turn the flow more. The pressure rise will:" keep rising / **rise, then collapse** ("Yes. Past a diffusion factor of about 0.6 the flow gives up. This is why compressors need many gentle rows.") / fall straight away.
- Notice: the flow never quite follows the blade's exit angle (deviation); more blades (higher solidity) guide the flow better but add wetted area; the exit passage is always wider than the inlet for a compressor.

**Go deeper.**

- *Advanced.* Thin-airfoil theory gives \(C_L = 2\pi(\alpha - \alpha_0)\) from a sheet of vortices on the camber line. The Joukowski map in the widget is the exact version for one family of shapes.
- *Advanced.* Compressibility raises every pressure coefficient by about \(1/\sqrt{1 - M^2}\) (Prandtl-Glauert) until the flow over the top goes locally supersonic. Modern compressor sections ("controlled diffusion" aerofoils) are shaped to bring that supersonic patch back to subsonic without a strong shock.
- *Graduate.* Real blade rows are three-dimensional: boundary layers on the hub and casing roll up into secondary flows, and leakage over the rotor tips makes a vortex that sets the stall margin (`m7`, `m8`, `m11`).
- *Graduate.* Panel methods coupled to integral boundary-layer solvers (XFOIL, and MISES for cascades) remain the design workhorses below full CFD.
- References: J. D. Anderson, *Fundamentals of Aerodynamics*, 6th ed. (2017), ch. 3 and 4. D. McLean, *Understanding Aerodynamics: Arguing from the Real Physics* (2012), ch. 7 (what lift really is). H. Babinsky, "How do wings work?", *Physics Education* 38 (2003). N. A. Cumpsty, *Compressor Aerodynamics* (1989, reprinted 2004), ch. 4. S. L. Dixon and C. A. Hall, *Fluid Mechanics and Thermodynamics of Turbomachinery*, 7th ed. (2014), ch. 3. S. Lieblein, F. C. Schwenk and R. L. Broderick, *Diffusion Factor for Estimating Losses and Limiting Blade Loadings in Axial-Flow-Compressor Blade Elements*, NACA RM E53D01 (1953). M. Drela, "XFOIL: an analysis and design system for low Reynolds number airfoils" (1989).

**Check yourself.**

1. (Beginner) You tilt your hand a little more into the wind (still a small angle). The lift: stays the same "Lift depends directly on the angle." / **grows roughly in proportion to the angle** ✓ "About 0.11 of lift coefficient per degree, until stall." / drops "Only past the stall angle."
2. (Intermediate) Compared with the air passing underneath, the air passing over the top of a lifting wing reaches the trailing edge: at the same moment "The equal-transit-time myth." / later "It has further to go, but it is much faster." / **earlier** ✓ "It is accelerated so strongly that it wins easily."
3. (Intermediate) Seen from the blade, the passage between two compressor blades acts as: a nozzle "That is a turbine passage." / **a diffuser** ✓ "It widens, the relative flow slows, pressure rises." / a plain pipe "Then it would do nothing to the pressure."
4. (Advanced, numeric) Flow enters a compressor row at 50° to the axis and leaves at 30°, with unchanged axial speed. What is \(V_2/V_1\)? **0.742** (tol 0.01). Working: \(\cos 50°/\cos 30°\). Just above the de Haller limit of 0.72.
5. (Advanced) Why does an engine need many more compressor stages than turbine stages? Compressor blades are smaller "Size is a result, not the cause." / **Air flowing into rising pressure separates easily, so each row can only diffuse a little** ✓ "Uphill must be gentle; downhill can be steep." / Turbines spin faster "On one shaft they spin at the same speed."

---

### 7.7 `t6` · Viscous flow & boundary layers

Chapter 2 · Advanced · Builder C · 50 min · `everyday: { felt: 'Dust that stays on a spinning fan blade; honey on a spoon', know: 'Fluid touching a surface is stuck to it' }`

**Stage.** Scene `plate`, `{ U:20, L:1, dpdx:0, trip:'auto', yScale:40, overlay:'profiles' }`, pose `wall`. Dock: `Air speed` (1 to 100 m/s), `Open the roof` (`dpdx`, -1 to 1, labelled "speeding up" at the left end and "slowing down" at the right), segmented `Smooth start` / `Tripped` (`trip`). Probe on, reporting local speed, height and state. Beats: `hook` uses `downPipe`; `engine` is `{ scene:'engine', params:{ focus:'lpt' } }`; `maths` sets `U:30, L:0.1` then `U:100, L:1` for the two worked examples.

**Hook.** Leave a desk fan running for a month and its blades grow a fur of dust, on the very surfaces that are sweeping through the air at tens of kilometres an hour. Why is it not blown off? Because the air actually touching a surface is not moving over it at all.

**Intuition.**

Every fluid sticks to every solid surface. Right at the wall the flow speed is zero. A little way out it is at full speed. The thin zone in between, where the speed climbs from nothing to everything, is the **boundary layer**. On a fan blade it is about as thick as a few sheets of paper. Nearly all of the friction, and most of the loss in an engine, is born inside it.

Like: Honey on a spoon. The layer touching the metal barely moves; each layer above slides a little faster over the one below.

How the layer behaves depends on one number, the **Reynolds number**: how much momentum the flow has compared with how sticky the fluid is. When it is low the layer is **laminar**: smooth sheets sliding over each other, low friction, but fragile. When it is high the layer goes **turbulent**: it churns, and the churning carries fast air down towards the wall. That means several times more friction, but also a layer with far more fight in it.

Why does fight matter? Because the air in a boundary layer is slow and tired. Ask it to flow into rising pressure, as in a diffuser or over the back half of a wing, and it is like asking a cyclist with no run-up to climb a hill. It slows, stops, and then flows backwards. The main flow lifts off the wall. That is **separation**, and it is the thing compressor designers fear most.

[Build: predict block `t6-p1`, gating `t6-bl`. Prompt: "A golf ball with dimples and a perfectly smooth one are hit equally hard. Which flies further?" Options: "The smooth one: less friction" (common: "It does have less friction. And it flies about half as far."); "The dimpled one" (ok: "Yes. Now find out why: trip the layer in the widget and watch where it separates."); "No difference" ("The difference is roughly a factor of two.")]

Surprise: More friction can mean less drag. Dimples make a golf ball's boundary layer turbulent. A turbulent layer rubs harder, but it clings on much further round the back of the ball before it separates, so the wake behind is narrower and the total drag is roughly halved. Engine designers use the same trick: where a layer is about to separate, they would rather it were turbulent.

Key idea: Pressure falling along a wall (nozzles, turbines) is forgiving. Pressure rising along a wall (diffusers, compressors, inlets) is where boundary layers separate.

**In the engine.**

- **Fan blade at cruise**: chord about 0.3 m, relative speed about 350 m/s, thin cold air: Reynolds number about 2.7 million. Turbulent over most of the blade.
- **Low-pressure turbine at cruise**: Reynolds number only about 100,000. The layer on the back of each blade is laminar and separates into a bubble. What saves it is the row in front: each passing wake trips the layer for a moment. Modern "high-lift" turbine blades are designed around that rhythm.
- **Rear of the compressor**: blades only about 20 to 30 mm tall, with boundary layers on hub and casing and a tip gap of a few tenths of a millimetre. The slow layers take up real room, "blockage", and the core flow has to squeeze through what is left.
- **Where the loss goes**: as a rule of thumb from Denton, blade-surface boundary layers, end-wall flows and tip leakage each account for roughly a third of the loss in a typical stage.
- **Inlets in a crosswind** and **diffusers that open too fast** separate, and the fan or combustor behind them suffers (`i3`).

**The maths.**

1. *Before:* Friction in a fluid: the shear stress is proportional to how fast the speed changes with height. / \[ \tau = \mu \frac{du}{dy} \] / *After:* \(\mu\) is viscosity: \(1.79 \times 10^{-5}\) Pa·s for air at 15 °C. Unlike a liquid's, a gas's viscosity rises with temperature.
2. *Before:* The one number that sets the character of the flow. / \[ Re_x = \frac{\rho U x}{\mu} = \frac{U x}{\nu} \] / *After:* Momentum over stickiness, at distance x from the leading edge. For sea-level air \(\nu = 1.46 \times 10^{-5}\) m²/s.
3. *Before:* A laminar layer on a flat plate, solved exactly by Blasius in 1908. / \[ \delta \approx \frac{5.0\,x}{\sqrt{Re_x}}, \qquad c_f = \frac{\tau_w}{\tfrac12 \rho U^2} = \frac{0.664}{\sqrt{Re_x}} \] / *After:* Thickness grows like the square root of distance. Go four times as far and it is twice as thick.
4. *Before:* A turbulent layer, from measurements (the one-seventh power law). / \[ \delta \approx \frac{0.37\,x}{Re_x^{1/5}}, \qquad c_f \approx \frac{0.0592}{Re_x^{1/5}} \] / *After:* Thicker, faster-growing, with several times the friction. On a smooth plate in quiet air the change-over happens near \(Re_x = 5 \times 10^5\); in the disturbed flow inside an engine, much earlier.
5. *Before:* Two better measures of thickness: how far the layer pushes the outer flow away, and how much momentum it has lost. / \[ \delta^* = \int_0^\infty \left(1 - \frac{u}{U}\right) dy, \qquad \theta = \int_0^\infty \frac{u}{U}\left(1 - \frac{u}{U}\right) dy, \qquad H = \frac{\delta^*}{\theta} \] / *After:* The shape factor H tells you the layer's health: 2.6 for a laminar flat plate, about 1.4 for a turbulent one, and it climbs towards 3.5 (laminar) as separation approaches.
6. *Before:* Put a control volume (`t5`) round a slice of the layer. / \[ \frac{d\theta}{dx} + (2 + H)\,\frac{\theta}{U}\frac{dU}{dx} = \frac{c_f}{2} \] / *After:* Von Kármán's momentum-integral equation. When the outer flow slows (\(dU/dx < 0\)) the second term makes \(\theta\) grow fast. That is the uphill cyclist in one line.
7. *Graduate. Before:* Thwaites turned that into a formula for any laminar layer. / \[ \theta^2 = \frac{0.45\,\nu}{U^6}\int_0^x U^5\,dx, \qquad \lambda = \frac{\theta^2}{\nu}\frac{dU}{dx}, \qquad \text{separation at } \lambda \approx -0.09 \] / *After:* One integral and you know where a laminar layer separates.

Worked example (laminar). Sea-level air at 30 m/s, 0.1 m from the leading edge. Working: \(Re_x = 30 \times 0.1 / 1.46\times10^{-5} = 2.05 \times 10^5\), laminar. \(\delta = 5.0 \times 0.1/\sqrt{2.05\times10^5}\). **Answer: 1.1 mm thick, \(c_f = 0.0015\).**

Worked example (turbulent). Same air at 100 m/s, 1 m from the leading edge. Working: \(Re_x = 6.85 \times 10^6\); transition happened back at x = 73 mm. \(\delta = 0.37 \times 1/(6.85\times10^6)^{0.2}\). **Answer: about 16 mm thick, \(c_f = 0.0025\).** Had it stayed laminar it would be only 1.9 mm thick with a tenth of the friction.

Worked example (Graduate: how little uphill a laminar layer can take). Outer flow slowing linearly, \(U = U_0 (1 - x/L)\). Thwaites' integral reaches \(\lambda = -0.09\) at **x/L = 0.123** (the exact numerical solution gives 0.120). The layer separates after the outer flow has lost just 12% of its speed.

**Try it.**

`t6-bl` (P0) **Grow a boundary layer.** Layout `.w-stack`.
- Shows, top: a plate seen from the side with the layer drawn above it, height exaggerated (the factor is printed, and adjusts so the layer fills about a third of the view). The layer is filled with a wash whose opacity follows \(1 - u/U\) (slow air is visible, fast air is clear); laminar part smooth, turbulent part with a ragged, slowly shifting edge and small eddy curls; a separated region shows reversed arrows and a dividing streamline lifting off the wall. A draggable station marker carries a velocity-profile comb. Bottom: a plot of thickness \(\delta\) (left axis, mm) and friction coefficient \(c_f\) (right axis) along the plate, with the transition and separation points marked.
- Controls: `Speed` 1 to 100 m/s (log); `Fluid` air / water (\(\nu = 1.46\times10^{-5}\) / \(1.0\times10^{-6}\)); `Plate length` 0.1 to 3 m; `Outer flow` slider from "speeding up" (k = -0.5) through "steady" to "slowing down" (k = +0.6) with \(U_e(x) = U\,(1 - k\,x/L)\); `Trip` segmented: `Natural` / `Stay laminar` / `Trip wire` (a wire you can drag along the plate).
- Physics: `TF.bl.march` on 400 stations. Profile combs from `TF.bl.lamProfile(eta, lam)` or `TF.bl.turbProfile(eta)`.
- Readouts at the marker: \(Re_x\), state (Laminar / Turbulent / Separated, with icon), \(\delta\) in mm, shape factor H, \(c_f\), wall shear stress in Pa; and for the whole plate, friction drag per metre of width, \( \int \tau_w\,dx \).
- Check values: section 6.2 notes.
- Inline predictions: "Double the speed. The layer at this spot gets:" thicker / **thinner** ("Yes: faster flow has less time to feel the wall before it reaches this point.") / unchanged. And, with `Outer flow` at 0.4: "Now trip the layer turbulent near the front. Separation will happen:" sooner / **later, or not at all** ("Yes. More friction, but the layer survives. That is the golf ball.") / at the same place.
- Notice: \(c_f\) jumps several-fold at transition; a laminar layer separates after a small slow-down of the outer flow while a turbulent one rides out much more; speeding the outer flow up thins the layer and makes it nearly impossible to separate.

`t6-re` (P1) **Where things live on the Reynolds scale.** Layout `.w-stack`.
- Shows: a horizontal log ruler from \(10^{-5}\) to \(10^{9}\) with landmark chips placed on it: a swimming bacterium (\(10^{-5}\)), honey off a spoon (about 1), a low-pressure turbine blade at cruise (\(10^5\)), a golf ball (\(10^5\)), a fan blade (\(3\times10^6\)), an airliner wing (\(5\times10^7\)). Bands: "syrupy, always laminar", "laminar but fragile", "turbulent".
- Controls: a small calculator: speed, length, fluid (air sea level, air at 11 km, water, honey \(\nu \approx 7\times10^{-3}\)) giving Re and placing a marker on the ruler.
- Notice: the low-pressure turbine and the golf ball sit together in the fragile band; that is why both care so much about transition.

**Go deeper.**

- *Advanced.* Prandtl's 1904 insight: at high Reynolds number, viscosity matters only in a thin layer, where the full equations simplify. Blasius and Falkner-Skan solutions follow from that.
- *Graduate.* Transition in turbomachinery is rarely the textbook slow growth of instability waves. Free-stream turbulence above about 1% triggers "bypass" transition; wakes from upstream rows trigger it periodically; separated laminar layers go turbulent in mid-air and often reattach as a bubble. Mayle's 1991 paper is the map.
- *Graduate.* Strong acceleration can turn a turbulent layer back to laminar (when \(K = (\nu/U^2)\,dU/dx\) exceeds about \(3\times10^{-6}\)), which happens on turbine vanes and changes their heat load (`h2`).
- *Graduate.* Loss as entropy: the rate of entropy production in a boundary layer per unit surface is about \(C_d\,\rho U^3/T\) with \(C_d \approx 0.002\) for turbulent layers (Denton). The cube of velocity is why the fast suction surface dominates profile loss.
- *PhD.* Shock and boundary-layer interaction, roughness from in-service wear, and unsteady transition are all active research; none is predicted reliably by standard RANS models (`t7`, `t14`).
- References: H. Schlichting and K. Gersten, *Boundary-Layer Theory*, 9th ed. (2017). F. M. White, *Viscous Fluid Flow*, 3rd ed. (2006), ch. 4 and 6. B. Thwaites, "Approximate calculation of the laminar boundary layer", *Aeronautical Quarterly* 1 (1949) 245-280. R. E. Mayle, "The role of laminar-turbulent transition in gas turbine engines", *ASME J. Turbomachinery* 113 (1991) 509-537. H. P. Hodson and R. J. Howell, "Bladerow interactions, transition, and high-lift aerofoils in low-pressure turbines", *Annual Review of Fluid Mechanics* 37 (2005) 71-98. J. D. Denton, "Loss mechanisms in turbomachines" (1993), sections on boundary-layer loss.

**Check yourself.**

1. (Beginner) A fan blade tip moves through the air at 400 m/s. How fast is the air right at the blade's surface moving, relative to the blade? 400 m/s "That is the air far from the surface." / About 200 m/s "It is not an average." / **Zero** ✓ "The no-slip condition: fluid touching a solid moves with it."
2. (Intermediate) A laminar boundary layer is 1 mm thick at some point on a flat plate. Four times as far from the leading edge it is about: 4 mm "That would be growth in proportion to distance." / **2 mm** ✓ "Laminar thickness grows like the square root of distance." / 1 mm "It always grows along a flat plate."
3. (Intermediate, numeric) A fan blade of 0.3 m chord meets air at 350 m/s at cruise, where \(\nu = 3.9\times10^{-5}\) m²/s. What is the Reynolds number, in millions? **2.7** (tol 4%). Working: \(350 \times 0.3 / 3.9\times10^{-5} = 2.69\times10^6\).
4. (Advanced) A dimpled golf ball has less drag than a smooth one because: dimples reduce skin friction "They increase it." / **its turbulent boundary layer separates later, so the wake is smaller** ✓ "Most of a ball's drag is the low-pressure wake, not friction." / it is lighter "Mass does not change drag."
5. (Advanced) In which of these is the boundary layer most likely to separate? A nozzle "Falling pressure helps the layer along." / A straight pipe "No pressure rise to fight." / **A diffuser that widens quickly** ✓ "Rising pressure stops the slow air near the wall."

---

### 7.8 `t8` · Compressible flow & isentropic relations

Chapter 3 · Advanced · Builder C · 50 min · `everyday: { felt: 'A crowd squeezing through a stadium gate', know: 'A gap can only pass so much, however hard you push' }`

**Stage.** Scene `duct`, `{ shape:'converging', throat:0.5, pb:0.9, T0:600, p0:200, overlay:'gauges' }`, pose `threeQuarter`. Dock: `Back pressure` (1.00 down to 0.05 of the supply pressure) and segmented `Converging` / `Converging-diverging` (`shape`; the second sets `exitRatio:1.6875`). A mass-flow dial sits beside the readouts (it is the reading the learner should watch freeze). Beats: `intuition` second half switches to `cd` with `pb:0.1278` (the design point, Mach 2 at exit); `engine` is `{ scene:'engine', params:{ focus:'hpt', ghost:'duct' } }`; `maths` is `cd`, pose `side`, `overlay:'stations'`.

**Hook.** Ten thousand people leave a stadium through one gate. At first, pushing from behind gets more people through each minute. Then the gate is full: people are passing as fast as people can pass. Push as hard as you like; the count does not change. Air does exactly this at every throat in a jet engine, and "as fast as it can pass" is the speed of sound.

**Intuition.**

Sound is how news of a pressure change travels through air: molecules nudging their neighbours, at about 340 m/s on a mild day. The **Mach number** is simply flow speed divided by that speed of news.

Below about Mach 0.3, air behaves like water: squeeze the pipe and it speeds up (`t4`). But air is squashy. As it speeds up, its pressure drops and so its density drops: it thins out. At low speed the thinning is tiny. Near Mach 1, each 1% gain in speed costs 1% of density. Above Mach 1, the density falls faster than the speed rises.

Now think about what a pipe must do to make a flow faster. It has to carry the same kilograms per second. If the air thins faster than it speeds up, the pipe must get **wider** to let it through. So:

- **Slower than sound**: to speed up, squeeze the pipe.
- **Faster than sound**: to speed up, widen the pipe.
- **Exactly Mach 1** can only happen at the narrowest point, the **throat**.

That is why a rocket nozzle has its famous hourglass shape: squeeze to reach Mach 1, then open out to go beyond.

Like: The stadium gate. Once the crowd in the gate is moving as fast as it can, nothing that happens outside can be felt inside. People further back simply do not get the news.

That is **choking**. Once the throat reaches Mach 1, lowering the pressure downstream changes nothing upstream, because the news would have to travel upstream at the speed of sound through a flow that is itself moving at the speed of sound. The mass flow is frozen. Only three things can change it: the supply pressure, the supply temperature, and the size of the throat.

[Build: predict block `t8-p1`, gating `t8-gate`. Prompt: "A tank at 3 atmospheres empties through a small hole into the room (1 atmosphere). We now connect the hole to a vacuum instead. The mass flow through the hole:" Options: "Rises a lot: far more pressure difference" (common: "For water it would. Air is different."); "Rises a little" ("Not even a little."); "Does not change" (ok: "The hole was already choked. Any tank above about 1.9 times the outside pressure is.")]

Surprise: To make a supersonic flow go faster, you make the pipe wider. And once a throat is choked, you can connect it to the vacuum of space and not one extra gram per second will go through.

Key idea: Total temperature and total pressure are what the flow would have if you stopped it gently. They are the flow's "bank balance": with no heat, work or loss they stay fixed while static temperature, pressure and speed trade against each other.

**In the engine.**

- **The turbine's first vanes are the engine's gate.** The nozzle guide vanes are choked for nearly the whole flight. All of the core's air, about 120 kg/s at take-off at about 3.9 MPa and 1,873 K, passes through throats that add up to about 330 cm², roughly half a sheet of A4 paper. Their area sets how much air the core can swallow.
- **Free squeeze from flight speed.** At Mach 0.8 and 11 km the air arrives with a total temperature of 244 K (28 K above the outside air) and a total pressure of 34.5 kPa, 52% above ambient, before the fan has done anything.
- **The fan nozzle at cruise is choked.** Its pressure ratio is about 1.52 (ram) x 0.99 (inlet) x 1.5 (fan) = 2.3, above the critical 1.89. On the runway it is only 1.5: not choked.
- **The fan face runs near capacity.** At Mach 0.6 the inlet is passing 84% of the most its area could ever pass.
- **A nose thermometer reads high.** A supersonic airliner at Mach 2 in air at -57 °C sees a total temperature of 390 K: 117 °C on its nose.

**The maths.**

1. *Before:* Speed of sound, and Mach number. / \[ a = \sqrt{\gamma R T}, \qquad M = \frac{V}{a} \] / *After:* Sound is faster in hot gas (`t3`). The same 300 m/s is Mach 1.0 at altitude and Mach 0.36 in the turbine.
2. *Before:* Energy conservation with no heat or work (`t1`): \(c_p T_0 = c_p T + \tfrac12 V^2\). Divide by \(c_p T\). / \[ \frac{T_0}{T} = 1 + \frac{\gamma - 1}{2} M^2 \] / *After:* For air, \(1 + 0.2 M^2\). True even with friction, as long as no heat or work crosses.
3. *Before:* If also nothing is lost (isentropic, `t2`), pressure and density follow. / \[ \frac{p_0}{p} = \left(1 + \frac{\gamma - 1}{2} M^2\right)^{\gamma/(\gamma - 1)}, \qquad \frac{\rho_0}{\rho} = \left(1 + \frac{\gamma - 1}{2} M^2\right)^{1/(\gamma - 1)} \] / *After:* Exponents 3.5 and 2.5 for air. This is the grown-up Bernoulli.
4. *Before:* Combine mass and momentum conservation for a duct whose area changes slowly. / \[ \frac{dA}{A} = \left(M^2 - 1\right)\frac{dV}{V} \] / *After:* The whole intuition in one line. The bracket changes sign at Mach 1, so the same area change does opposite things on either side.
5. *Before:* Integrate from the throat, where M = 1 and the area is \(A^*\). / \[ \frac{A}{A^*} = \frac{1}{M}\left[\frac{2}{\gamma + 1}\left(1 + \frac{\gamma - 1}{2} M^2\right)\right]^{\frac{\gamma + 1}{2(\gamma - 1)}} \] / *After:* Each area ratio has two answers: one subsonic, one supersonic. Which one you get depends on the pressure downstream (`t9`).
6. *Before:* The most a throat can pass. / \[ \dot m_\text{max} = \frac{A^* p_0}{\sqrt{T_0}}\,\sqrt{\frac{\gamma}{R}}\left(\frac{2}{\gamma + 1}\right)^{\frac{\gamma + 1}{2(\gamma - 1)}} = 0.0404\,\frac{A^* p_0}{\sqrt{T_0}}\ \text{(air, SI units)} \] / *After:* Proportional to supply pressure, inversely to the square root of supply temperature, and that is all. It happens when \(p/p_0\) at the throat falls to \((2/(\gamma + 1))^{\gamma/(\gamma - 1)} = 0.528\).

Worked example (what the engine meets at cruise). Mach 0.8 at 11 km: 216.65 K, 22.63 kPa. Working: \(T_0 = 216.65 \times (1 + 0.2 \times 0.64) = 216.65 \times 1.128\); \(p_0 = 22.63 \times 1.128^{3.5}\). **Answer: 244.4 K and 34.5 kPa.**

Worked example (a Mach 2 nozzle). Working: \(A/A^* = \tfrac12\,[\tfrac{2}{2.4}(1.8)]^{3} = \tfrac12 \times 1.5^3\); \(T/T_0 = 1/1.8\); \(p/p_0 = 1.8^{-3.5}\). **Answer: the exit is 1.6875 times the throat; the gas leaves at 55.6% of its total temperature and 12.8% of its total pressure.**

Worked example (the turbine gate). 120 kg/s at 3.9 MPa and 1,873 K with \(\gamma = 1.333\) (coefficient 0.0397). Working: \(A^* = \dot m \sqrt{T_0}/(0.0397\,p_0) = 120 \times 43.3/(0.0397 \times 3.9\times10^6)\). **Answer: 0.0335 m², about 335 cm².**

**Try it.**

`t8-mach` (P0) **The Mach dial.** Layout `.w-split`.
- Shows, left: two stacked plots sharing a Mach axis from 0 to 3. Top: \(A/A^*\) (the U-shaped curve, minimum 1 at Mach 1), with the current point as a draggable handle that rides the curve. Bottom: \(T/T_0\), \(p/p_0\), \(\rho/\rho_0\). Right: a small duct drawing whose height at "your station" follows \(A/A^*\), with streaks at the current speed and colour; and a pair of bars labelled "for 1% more speed": `speed +1%` and `density` \(-M^2\)%, so the learner sees the density bar overtake the speed bar at Mach 1.
- Controls: Mach number (slider and handle); \(\gamma\) segmented `1.40 cold air` / `1.33 hot gas`; total temperature and pressure inputs (so the readouts are in kelvin, kPa and m/s).
- Physics: `TF.gas.T_T0`, `p_p0`, `rho_rho0`, `A_Astar`.
- Readouts: static temperature, pressure, density, speed, \(A/A^*\), and mass flow per unit area as a percentage of the choked maximum (\(= A^*/A\)).
- Check values: section 9.2.
- Inline prediction: "You are at Mach 2 and want Mach 2.5. The duct must:" narrow / **widen** / stay the same.
- Notice: the mass-flow-per-area readout peaks at exactly Mach 1; the area curve is flat near Mach 1 (tiny area changes make big Mach changes there, which is why transonic flow is so touchy).

`t8-gate` (P0) **The stadium gate.** Layout `.w-split`.
- Shows, left: a tank feeding a converging nozzle that exhausts into a chamber whose pressure you set; streaks through the nozzle; exit Mach number printed at the exit. Right: mass flow (per cm² of throat) against back-pressure ratio \(p_b/p_0\) from 1 to 0, traced as the learner drags; the curve rises from zero at 1.0 and goes dead flat below 0.528, with the flat part labelled "choked".
- Controls: `Back pressure`; `Supply pressure` 100 to 1,000 kPa; `Supply temperature` 250 to 1,900 K; `Throat area` 1 to 20 cm².
- Physics: exit Mach from `TF.gas.M_from_p(pb/p0)` capped at 1; \( \dot m = A\,p_0\,\texttt{flowFn}(M)/\sqrt{T_0} \).
- Readouts: mass flow (kg/s), exit Mach number, exit static pressure (which stops following the back pressure once choked: show both numbers side by side), and "corrected flow" \( \dot m\sqrt{T_0}/p_0 \), which the learner sees stay constant when choked no matter what they do to the supply.
- Notice: below 0.528 the back-pressure slider does nothing; doubling supply pressure doubles the flow; doubling supply temperature cuts it to 71%.

`t8-nose` (P1) **The thermometer that reads high.** Layout `.w-stack`. Sliders for flight Mach number (0 to 3.5) and altitude (0 to 20 km, `TF.atm`). Shows outside temperature and pressure, total temperature and pressure, and the "free squeeze" ratio \(p_0/p\). Landmark chips: airliner (Mach 0.85, 10.7 km: 250 K, 38 kPa), supersonic airliner (Mach 2.0, 17 km: 390 K), Mach 3.2 at 24 km shown as "about 660 K: hot enough to need a titanium airframe". [Build: clamp altitude to 20 km in the model; the last chip uses 216.65 K ambient.]

**Go deeper.**

- *Advanced.* Performance engineers remove the day's weather from every measurement with corrected (non-dimensional) flow \( \dot m\sqrt{T_0}/p_0 \) and corrected speed \(N/\sqrt{T_0}\). Compressor and turbine maps are drawn in these variables (`c8`, `m4`).
- *Graduate.* Real throats pass slightly less than the ideal (a discharge coefficient of about 0.98 to 0.995) because the sonic line is curved and boundary layers take up room. Nozzle contours are designed with the method of characteristics so the flow leaves parallel and shock-free.
- *Graduate.* With \(\gamma\) varying along the expansion, the closed forms above become integrals; "frozen" and "equilibrium" expansions bracket the truth (`t3`).
- References: J. D. Anderson, *Modern Compressible Flow*, 3rd ed. (2003), ch. 3 and 5 (start here). A. H. Shapiro, *The Dynamics and Thermodynamics of Compressible Fluid Flow*, vol. 1 (1953), ch. 4. H. W. Liepmann and A. Roshko, *Elements of Gasdynamics* (1957), ch. 2 and 5. Ames Research Staff, *Equations, Tables, and Charts for Compressible Flow*, NACA Report 1135 (1953) (the tables your Python will reproduce in exercise 02). Greitzer, Tan and Graf, *Internal Flow*, ch. 2.

**Check yourself.**

1. (Beginner) "Mach 0.5" means the flow is moving at: half a kilometre per second "Mach number has no units." / **half the local speed of sound** ✓ "Speed divided by the speed of sound at that place and temperature." / half the speed of the aircraft "It is compared with sound, not with anything else."
2. (Intermediate) A supersonic flow enters a duct that gets wider. The flow: slows down and its pressure rises "That is what subsonic flow does." / **speeds up and its pressure falls** ✓ "Above Mach 1 the density drops faster than speed rises, so more room means more speed." / is unchanged "Area always matters."
3. (Advanced, numeric) An aircraft flies at Mach 0.85 where the air is at 218.8 K. What is the total temperature, in K? **250.4** (tol 0.5%). Working: \(218.8 \times (1 + 0.2 \times 0.85^2)\).
4. (Advanced, numeric) What area ratio \(A/A^*\) gives Mach 2 in air (\(\gamma = 1.4\))? **1.6875** (tol 0.01). Working: \(\tfrac12 \times 1.5^3\).
5. (Advanced) A nozzle is choked. You halve the pressure it exhausts into. The mass flow: doubles "The flow cannot feel the change." / rises by 41% "Nothing downstream can change a choked flow, by any amount." / **stays exactly the same** ✓ "News of the lower pressure cannot travel upstream through sonic flow."

---

### 7.9 `t9` · Shocks & expansion waves

Chapter 3 · Advanced · Builder C · 55 min · `everyday: { felt: 'A traffic jam that appears from nowhere', know: 'Flow that cannot be warned changes all at once' }`

**Stage.** Scene `duct`, `{ shape:'cd', throat:0.5, exitRatio:2, pb:0.75, T0:900, p0:300, plume:true }`, pose `throat`. Dock: `Back pressure` (1.00 down to 0.03, with five tick marks at the regime boundaries that the current nozzle gives) and `Exit size` (`exitRatio` 1.2 to 4). A banner under the readouts names the regime in words. Beats: `hook` at `pb:0.95`; `intuition` second half switches to `{ scene:'wedge', pose:'side', params:{ M1:2, theta:10 } }` with dock `Turn the wall` (-30° to 40°) and `Mach number`; `engine` is `{ scene:'engine', params:{ focus:'fan' } }`; `tryit` uses pose `exit` so the plume fills the view.

**Hook.** Motorway traffic is flowing at full speed. Somewhere ahead, one driver brakes. Seconds later there is a wall of nearly stopped cars, and the wall creeps backwards up the road although no car ever reverses. Drivers arriving get no warning: they are in free flow, then they are in the jam. Supersonic air cannot be warned either. So when it has to change, it changes all at once, in a jump a few ten-thousandths of a millimetre thick. That jump is a shock wave.

**Intuition.**

Flow slower than sound hears what is coming. Pressure news runs ahead and the air adjusts smoothly. Flow faster than sound outruns its own news. When something downstream demands a change, an obstacle or simply a higher pressure, the adjustment piles up into a **shock**: a surface almost without thickness, across which pressure, density and temperature jump up and speed drops.

- A **normal shock** stands square across the flow. The flow goes in supersonic and comes out subsonic, always.
- An **oblique shock** stands at an angle, made by a wedge or a turning wall. It is weaker, turns the flow, and usually leaves it still supersonic. A boat's bow wave is its water cousin.
- An **expansion fan** is the opposite and gentler thing. Where the wall turns away from a supersonic flow, the flow turns to follow it, speeds up, cools and thins, smoothly and with no loss.

Why is squeezing sudden and stretching gradual? Compression waves each warm the gas a little, so each travels faster than the one before and they catch up into a single steep front. Expansion waves each cool the gas, fall behind one another, and spread out into a fan.

Like: The traffic jam. Cars pile in at the back faster than word can pass along the queue, so the edge of the jam stays sharp.

[Build: predict block `t9-p1`, gating `t9-cd`. Prompt: "The nozzle is choked and the widening part is running supersonic, at low pressure. But the room it exhausts into is at a much higher pressure. How does the flow get back up to room pressure?" Options: "It slows down smoothly through the widening part" (common: "A subsonic flow would. But supersonic flow speeds up in a widening duct. It is going the wrong way and cannot hear the room."); "It cannot: the room pressure drops to match" ("The room is very large."); "With a sudden jump: a shock" (ok: "Yes. Drag the back pressure and watch where it stands.")]

Surprise: A shock raises the pressure, yet leaves the flow poorer. The static pressure jumps (4.5 times at Mach 2), but the total pressure, the pressure you could have had by slowing the flow gently, falls by 28%. Entropy has been made in a millionth of a second, and that loss can never be recovered.

And the useful twist: weak shocks are almost free. At Mach 1.1 a normal shock loses 0.1% of total pressure. At Mach 1.4, 4%. At Mach 2, 28%. At Mach 3, 67%. So if you must slow a supersonic flow, do it with several weak shocks, not one strong one.

**Walking the nozzle.** [Build: a six-step `TF.ui.stepper`; each step's `onEnter` sets `pb` on the stage for a nozzle with exit ratio 2, and the step text is below.]

1. *Back pressure 0.97.* Subsonic everywhere: a venturi. Speeds up to the throat, slows down after.
2. *0.937.* The throat just reaches Mach 1. From here on the mass flow is frozen.
3. *0.75.* Supersonic after the throat, then a normal shock standing in the widening part, then subsonic to the exit. Lower the pressure and the shock moves downstream.
4. *0.513.* The shock is exactly at the exit.
5. *0.3.* The nozzle is now supersonic all the way, but the jet comes out at lower pressure than the room. The room squeezes it through slanted shocks: **over-expanded**. Diamonds appear.
6. *0.094.* Jet pressure equals room pressure. No waves. This is the **design point**. Any lower and the jet comes out at higher pressure than the room and bursts outwards through expansion fans: **under-expanded**. Diamonds again.

**In the engine.**

- **Fan tips are supersonic.** At take-off the tip of the fan blade meets the air at about Mach 1.3 to 1.4, so a shock stands in each passage near the tip. At Mach 1.4 a normal shock more than doubles the pressure (2.12 times) for a 4% loss in total pressure. Designers sweep and shape the blade to keep the Mach number just ahead of the shock nearer 1.3, where the loss is 2%.
- **The buzz-saw.** That rasp you hear from a big turbofan at take-off is the fan-tip shocks, one per blade, spiralling forward out of the inlet.
- **Cruise.** The fan nozzle is choked and slightly under-expanded (pressure ratio about 2.3), so the jet carries a train of weak shock cells, a source of cabin noise at the back of the aircraft.
- **Afterburners.** Fighters use a converging-diverging nozzle with moving petals to match the exit area to the pressure ratio. The row of bright diamonds in the exhaust at take-off is the shock pattern of step 5, lit up where each shock reheats unburnt fuel.
- **Supersonic inlets** slow the air with two or three weak oblique shocks and then one weak normal shock, keeping 90% to 95% of the total pressure at Mach 2, where a single normal shock would keep 72% (`i2`).

**The maths.**

1. *Before:* Draw a thin control volume (`t5`) around a normal shock and apply mass, momentum and energy conservation. Three equations give the state behind from the Mach number in front. / \[ M_2^2 = \frac{1 + \frac{\gamma - 1}{2} M_1^2}{\gamma M_1^2 - \frac{\gamma - 1}{2}}, \qquad \frac{p_2}{p_1} = 1 + \frac{2\gamma}{\gamma + 1}\left(M_1^2 - 1\right), \qquad \frac{\rho_2}{\rho_1} = \frac{(\gamma + 1) M_1^2}{(\gamma - 1) M_1^2 + 2} \] / *After:* Temperature follows from the gas law, \(T_2/T_1 = (p_2/p_1)/(\rho_2/\rho_1)\). Total temperature does not change: no heat, no work.
2. *Before:* The price. / \[ \frac{p_{02}}{p_{01}} = \left(\frac{\rho_2}{\rho_1}\right)^{\gamma/(\gamma - 1)} \left(\frac{p_1}{p_2}\right)^{1/(\gamma - 1)}, \qquad \Delta s = -R \ln\frac{p_{02}}{p_{01}} \] / *After:* The same equations allow a jump the other way, from subsonic to supersonic, but that one would lower entropy. The second law is what forbids it. For weak shocks the loss grows like the cube of \((M_1^2 - 1)\), which is why they are nearly free.
3. *Before:* An oblique shock is a normal shock for the part of the velocity that crosses it; the part along it is untouched. With wave angle \(\beta\) and turning angle \(\theta\): / \[ \tan\theta = 2\cot\beta\,\frac{M_1^2 \sin^2\beta - 1}{M_1^2(\gamma + \cos 2\beta) + 2} \] / *After:* Use \(M_1 \sin\beta\) in the normal-shock formulas. For each turn there are two solutions, weak and strong; nature usually picks the weak one. Past a maximum turn (23° at Mach 2) there is no solution and the shock detaches and stands off as a bow wave.
4. *Before:* For smooth turning away from the flow, the Prandtl-Meyer function gives the total angle a flow has turned through to reach Mach M from Mach 1. / \[ \nu(M) = \sqrt{\frac{\gamma + 1}{\gamma - 1}}\,\tan^{-1}\!\sqrt{\frac{\gamma - 1}{\gamma + 1}\left(M^2 - 1\right)} - \tan^{-1}\!\sqrt{M^2 - 1} \] / *After:* Turn a further angle \(\theta\) and \(\nu(M_2) = \nu(M_1) + \theta\). No loss: total pressure is unchanged.
5. *Before:* Shock diamonds repeat with a spacing set by the jet's fully expanded Mach number \(M_j\) and its width D (Prandtl's formula, refined by Pack). / \[ L \approx 1.306\, D \sqrt{M_j^2 - 1} \] / *After:* Count diamonds in a photo and you can estimate the jet's Mach number. Exercise 03 does exactly that.

Worked example (normal shock at Mach 2). **Answer: \(M_2 = 0.577\); pressure x 4.5; density x 2.667; temperature x 1.6875; total pressure x 0.721.**

Worked example (the same job done gently). Mach 2 flow meets a 10° wedge. Working: the weak solution is \(\beta = 39.3°\), so the normal component is \(2 \sin 39.3° = 1.267\); pressure x 1.707, total pressure x 0.985, and \(M_2 = 1.64\). Follow it with a normal shock at Mach 1.64: total pressure x 0.880. **Answer: 0.985 x 0.880 = 0.866 of the total pressure kept, against 0.721 for the single normal shock.**

Worked example (expansion). Mach 2 flow turns 10° away round a corner. Working: \(\nu(2) = 26.38°\), so \(\nu(M_2) = 36.38°\), giving \(M_2 = 2.385\). **Answer: Mach 2.385, pressure x 0.548, temperature x 0.842, total pressure unchanged.**

Worked example (where the shock stands). Nozzle with exit area twice the throat. Working: the three critical back-pressure ratios are 0.937 (just choked), 0.513 (shock at exit), 0.0939 (design). At 0.75 the shock is inside: `TF.gas.nozzle(2, 0.75)` gives it at the station where the area is 1.40 times the throat, where the Mach number is 1.76; total pressure x 0.829; exit Mach 0.38. **Answer: shock at A/A_throat = 1.40.**

**Try it.**

`t9-cd` (P0) **Throttle the nozzle.** Layout `.w-stack`.
- Shows, top: the converging-diverging nozzle in section, filled with colour by Mach number on a two-ended scale (cold blue subsonic through white at Mach 1 to hot orange supersonic; this one widget uses the ramp for Mach number and says so in its caption), the shock as a white line where it stands, and the jet beyond the exit: slanted shocks from the lips when over-expanded, fans when under-expanded, then up to five diamond cells fading out, spaced by the Prandtl-Pack formula. Bottom: pressure \(p/p_0\) along the nozzle, showing the current solution boldly and the family of earlier ones as faint traces, with the three critical levels as horizontal lines.
- Controls: `Back pressure` (\(p_b/p_0\) from 1.00 to 0.01; logarithmic below 0.2); `Exit size` (area ratio 1.2 to 4.0); \(\gamma\) `1.40` / `1.33`. Presets: `Sea level, fighter at full reheat` (ratio 1.6, \(p_b/p_0 = 0.25\)), `Design point`, `Vacuum`.
- Physics: `TF.gas.nozzleProfile` on 120 stations with a cosine-blend area law; regime from `TF.gas.nozzle`. Thrust coefficient \(C_F = F/(p_0 A_t) = \gamma (p_e/p_0) M_e^2 (A_e/A_t) + (p_e/p_0 - p_b/p_0)(A_e/A_t)\) using the true exit state (for a shock inside, the subsonic exit state at \(p_e = p_b\) and total pressure \(p_{02}\)).
- Readouts: regime banner (the six names from the walk above), mass flow as a percentage of choked, exit Mach number, shock position and Mach number when inside, total-pressure loss, \(C_F\).
- Advanced panel: \(C_F\) against exit area ratio for the current back pressure, with the current nozzle marked. Its peak is where the nozzle is perfectly expanded.
- Check values: area ratio 2 gives \(p_{b1} = 0.937\), \(p_{b2} = 0.513\), \(p_{b3} = 0.0939\); at 0.75 the shock is at area ratio 1.40 and Mach 1.76; at the design point \(C_F = 1.27\).
- Caption: "Wave positions and diamond spacing are computed. The curved shapes of the jet boundary are sketched."
- Notice: the mass-flow readout freezes as soon as the throat chokes; the shock walks down the nozzle as back pressure falls; diamonds appear on both sides of the design point but for opposite reasons; a nozzle that is perfect at altitude is over-expanded at sea level, which is why fighter nozzles move.

`t9-wedge` (P0) **Turn a supersonic flow.** Layout `.w-split`.
- Shows, left: a supersonic stream over a wall that turns at a corner. Turning into the flow draws the oblique shock at its true angle with streamlines kinking through it; turning away draws the expansion fan between its first and last Mach lines with streamlines curving through. Regions are coloured by temperature. Right: the \(\theta\)-\(\beta\)-M chart: turning angle against wave angle, with curves for Mach 1.5, 2, 3 and 5 faint, the current Mach number bold, the weak and strong branches distinguished (solid and dashed), the maximum-turn point marked, and the current solution as a draggable handle on the curve.
- Controls: `Mach number` 1.05 to 5; `Turn` -30° to +40°; toggle `Strong solution`.
- Physics: `TF.gas.oblique`, `thetaMax`, `nu`, `M_from_nu`. Fan limits: Mach angles \(\mu = \sin^{-1}(1/M)\) before and after, the second measured from the turned wall.
- Readouts: wave angle (or fan angles), Mach number after, pressure ratio, temperature ratio, total-pressure ratio (shown to four decimals so "1.0000" is visible for the fan). If the turn exceeds the maximum: a `--warn` tag "Detached: no attached shock can turn the flow this much" and a sketched bow shock standing off the corner.
- Check values: Mach 2, +10°: \(\beta = 39.31°\), \(M_2 = 1.641\), pressure x 1.707, total pressure x 0.9846. Mach 2, -10°: \(M_2 = 2.385\), pressure x 0.548. Mach 2 maximum turn 22.97° at \(\beta = 64.67°\).
- Advanced challenge panel `Design an inlet for Mach 2`: two ramp-angle sliders (0° to 20° each) followed by a normal shock; a recovery readout (product of the three total-pressure ratios) and a target: "Beat 0.90. The best possible with two ramps is about 0.957." (Best single ramp: 0.903 at 16°. Best pair: about 10.5° and 11°.)
- Notice: the same 10° turn costs 1.5% of total pressure as a compression and nothing as an expansion; shocks get steeper and stronger as the turn grows; near Mach 1 almost any turn detaches the shock.

`t9-jam` (P1) **Make a traffic jam.** Layout `.w-stack`. A ring road of 30 cars (dots) following the optimal-velocity rule \( \dot v_i = a\,[V(h_i) - v_i] \), \(V(h) = \tanh(h - 2) + \tanh 2\), a = 1, mean headway 2 (the classic Bando model, which is unstable at this density). Button `Tap the brakes` slows one car for a second. Below, a plot of car density round the ring. Notice: the jam's edges are sharp; the jam travels backwards while every car moves forwards; cars enter it fast and leave it slowly. Caption: "This is an analogy, not gas dynamics. But the mathematics of the sharp front is the same family."

**Go deeper.**

- *Advanced.* The jump conditions are the Rankine-Hugoniot relations. Plot them as pressure against volume (the Hugoniot curve) beside an isentrope and you can see the entropy rise as the gap between the curves.
- *Graduate.* Inside a shock, viscosity and heat conduction smear the jump over a few mean free paths (about 0.07 micrometres each at sea level). That is where the entropy is made; the jump conditions do not care how.
- *Graduate.* When a shock meets a boundary layer its pressure rise travels upstream through the slow air near the wall. A turbulent layer separates under a pressure ratio of about 1.4 to 1.5, which a normal shock reaches near Mach 1.3. That is the real reason fan designers work so hard to hold the pre-shock Mach number down.
- *Graduate.* Shock reflections (regular and Mach), shock polars, conical shocks on spike inlets (Taylor-Maccoll), inlet buzz and unstart: all in Anderson and in Seddon and Goldsmith.
- *PhD.* Shock-cell noise, shock and turbulence interaction, and unsteady shock motion in transonic fans (flutter, `m12`) are open research areas.
- References: J. D. Anderson, *Modern Compressible Flow*, 3rd ed., ch. 3, 4, 5 and 9. Liepmann and Roshko, *Elements of Gasdynamics*, ch. 2 to 4. NACA Report 1135 (charts of the \(\theta\)-\(\beta\)-M relation). H. Babinsky and J. K. Harvey (eds.), *Shock Wave-Boundary-Layer Interactions* (2011). C. K. W. Tam, "Supersonic jet noise", *Annual Review of Fluid Mechanics* 27 (1995) 17-43. D. C. Pack, "A note on Prandtl's formula for the wave-length of a supersonic gas jet", *Quarterly Journal of Mechanics and Applied Mathematics* 3 (1950) 173-181. J. Seddon and E. L. Goldsmith, *Intake Aerodynamics*, 2nd ed. (1999). N. A. Cumpsty, *Compressor Aerodynamics*, ch. 5 (transonic fans).

**Check yourself.**

1. (Beginner) Just behind a normal shock the flow is always: still supersonic "Only oblique shocks can leave it supersonic." / **subsonic** ✓ "A normal shock always takes supersonic flow to subsonic." / stopped "It slows, but not to rest."
2. (Intermediate) Which of these is the same on both sides of a shock? Static pressure "It jumps up." / Total pressure "It falls: that is the loss." / **Total temperature** ✓ "No heat or work crosses a shock, so the energy per kilogram is unchanged." / Entropy "It rises."
3. (Advanced, numeric) Air at Mach 2 passes through a normal shock. By what factor does the static pressure rise? **4.5** (tol 0.05). Working: \(1 + \tfrac{2.8}{2.4}(4 - 1)\).
4. (Advanced) Why do supersonic inlets use several oblique shocks and not one normal shock? Oblique shocks are lighter "Shocks weigh nothing." / **Loss rises so steeply with shock strength that several weak shocks lose far less than one strong one** ✓ "At Mach 2: about 4% to 13% lost against 28%." / A normal shock cannot slow the flow enough "It slows it to subsonic in one go; that is not the problem."
5. (Advanced) A nozzle is "over-expanded" when: its exit is too small "That gives under-expansion." / **the jet leaves at a pressure below the surrounding air, which then squeezes it through shocks** ✓ "The nozzle expanded the gas too far for this altitude." / the flow inside is subsonic "Over-expansion describes a supersonic jet."

---

### 7.10 `t10` · Fanno & Rayleigh flow

Chapter 3 · Advanced · Builder C · 45 min · `everyday: { felt: 'A packed corridor where people keep joining from side doors', know: 'To get more through the same gap, everyone must move faster' }`

**Stage.** Scene `duct`, `{ shape:'straight', Min:0.3, T0:600, rough:0, heat:0 }`, pose `threeQuarter`. Dock: `Rub` (`rough`, 0 to 1: "smooth pipe" to "choked by friction"), `Heat` (`heat`, 0 to 1: "no flame" to "choked by heat"), `Speed in` (segmented Mach 0.3 / 0.6 / 2.0). With `rough` up, roughness strips appear and the streaks lengthen along the pipe; with `heat` up, a coil glows across the middle third and the air changes colour through it. A banner appears at either slider's right end: "Choked: the exit has reached Mach 1." Beats: `engine` is `{ scene:'engine', params:{ focus:'combustor', ghost:'duct' } }`.

**Hook.** A corridor is already full of people walking steadily. Now more people keep stepping in from side doors. The corridor cannot get wider, so the only way everyone still gets out is to walk faster and faster towards the exit. When the people at the exit are running flat out, the corridor is full. Heating a gas in a pipe does the same thing: hot gas takes up more room.

**Intuition.**

Chapter 3 so far changed the pipe's area. Now keep the area fixed and do the two other things that happen in real ducts: **rub** the flow (wall friction) and **heat** it (a flame). Each has a name: **Fanno flow** for friction, **Rayleigh flow** for heat. They share one astonishing habit: both push the Mach number towards 1, from whichever side it starts.

*Friction, subsonic.* Friction eats pressure. Lower pressure means lower density. The same mass flow at lower density in the same pipe must go faster. So the gas accelerates, paying for its extra speed out of its own temperature.

*Heat, subsonic.* Heating thins the gas, and again the same mass flow needs more speed. Its pressure falls as it accelerates.

*Either one, supersonic.* The opposite: the flow slows down, towards Mach 1.

*And at Mach 1?* The pipe is choked. Add more friction (a longer pipe) or more heat, and the flow upstream has to change: less gets in.

Like: The crowded corridor. Stickier floor or more people from the side doors, the answer is the same: faster at the exit, until the exit is saturated.

[Build: predict block `t10-p1`, gating `t10-lines`. Prompt: "Air flows at Mach 0.3 into a long, rough, insulated pipe. What does friction do to its speed along the pipe?" Options: "Slows it down" (common: "Friction slows a sliding book, and it slows water in a hose. A gas is different because it can expand."); "Speeds it up" (ok: "Yes. Pressure falls, the gas thins, and it must go faster to carry the same mass."); "Nothing: the speed stays the same" ("That is true for water in a pipe of constant size, not for a gas.")]

Surprise: Friction makes a subsonic gas go faster. Heating it makes it go faster too. And between Mach 0.85 and Mach 1, adding heat makes the gas **colder**: the flow speeds up so hard that it converts more thermal energy into motion than the heat you supplied.

And the one that costs money: heating a moving gas lowers its total pressure, even with no friction at all. The faster it is moving when you heat it, the more you lose. That is the whole reason a combustor has a diffuser in front of it.

**In the engine.**

- **Why you cannot just burn at compressor-exit speed.** Air leaves the compressor at about Mach 0.3. The combustor roughly doubles its total temperature (about 900 K to 1,873 K, a ratio of 2.08). Burn at Mach 0.3 and the flow would leave at Mach 0.52 having lost 7.8% of its total pressure to heat addition alone. Start at Mach 0.37 and the pipe would choke before the fuel was all burnt.
- **So the diffuser slows it first.** In the flame zone the Mach number is about 0.05 to 0.1, and the unavoidable "hot loss" is only about 0.2% to 0.8%. (A real combustor loses about 4% in total; most of that is deliberate, spent driving air through the liner holes to mix and cool. See module 06.)
- **Afterburner.** Gas enters at about Mach 0.25 and its total temperature is roughly doubled. The hot loss is about 5%, and the nozzle must open wide or the hotter, thinner gas would choke the pipe and stall the fan.
- **Ramjets and scramjets** live on the supersonic branch: heat slows the flow towards Mach 1, and "thermal choking" sets how much fuel can be burnt (`a7`).
- **Bleed pipes, cooling holes and seals** are Fanno flows: long thin passages whose exit runs at Mach 1 and whose length sets how much they pass.

**The maths.**

1. *Before:* Friction, no heat, constant area. Total temperature is constant. Integrating the momentum equation from Mach M to the point where the flow would reach Mach 1 gives the length still available, \(L^*\). / \[ \frac{4 f L^*}{D} = \frac{1 - M^2}{\gamma M^2} + \frac{\gamma + 1}{2\gamma}\,\ln\!\frac{(\gamma + 1) M^2}{2 + (\gamma - 1) M^2} \] / *After:* f is the Fanning friction factor (the Moody-chart Darcy factor is four times this, so with Darcy's f the left side is \(f L^*/D\)). The right side is 5.30 at Mach 0.3 and 1.07 at Mach 0.5: the slower the flow, the longer the pipe it can survive.
2. *Before:* Fanno property ratios, relative to their values at Mach 1 (starred). / \[ \frac{T}{T^*} = \frac{\gamma + 1}{2 + (\gamma - 1) M^2}, \qquad \frac{p}{p^*} = \frac{1}{M}\sqrt{\frac{\gamma + 1}{2 + (\gamma - 1) M^2}}, \qquad \frac{p_0}{p_0^*} = \frac{1}{M}\left[\frac{2 + (\gamma - 1) M^2}{\gamma + 1}\right]^{\frac{\gamma + 1}{2(\gamma - 1)}} \] / *After:* Total pressure always falls towards the choking point: friction is pure loss.
3. *Before:* Heat, no friction, constant area. Now momentum (\(p + \rho V^2\)) is conserved and total temperature changes with the heat added, \(q = c_p (T_{02} - T_{01})\). / \[ \frac{T_0}{T_0^*} = \frac{2(\gamma + 1) M^2 \left(1 + \frac{\gamma - 1}{2} M^2\right)}{\left(1 + \gamma M^2\right)^2}, \qquad \frac{p}{p^*} = \frac{1 + \gamma}{1 + \gamma M^2}, \qquad \frac{T}{T^*} = \left[\frac{(1 + \gamma) M}{1 + \gamma M^2}\right]^2 \] / *After:* The first ratio is 0.347 at Mach 0.3, so the most you can multiply the total temperature by before choking is 1/0.347 = 2.88. Static temperature peaks at \(M = 1/\sqrt{\gamma} = 0.845\).
4. *Before:* The total-pressure cost of heating. / \[ \frac{p_0}{p_0^*} = \frac{1 + \gamma}{1 + \gamma M^2}\left[\frac{2 + (\gamma - 1) M^2}{\gamma + 1}\right]^{\gamma/(\gamma - 1)}, \qquad \frac{\Delta p_0}{p_{01}} \approx \frac{\gamma}{2}\,M_1^2\left(\frac{T_{02}}{T_{01}} - 1\right)\ \ (\text{low Mach}) \] / *After:* The loss goes with the square of the Mach number at which you burn. Halve the speed, quarter the loss.
5. *Graduate. Before:* On a temperature-entropy chart each process is a curve. Along the Fanno line (in units of R) and the Rayleigh line (in units of \(c_p\)): / \[ \frac{s - s^*}{R} = \ln\!\left[M\left(\frac{\gamma + 1}{2 + (\gamma - 1) M^2}\right)^{\frac{\gamma + 1}{2(\gamma - 1)}}\right], \qquad \frac{s - s^*}{c_p} = \ln\!\left[M^2\left(\frac{\gamma + 1}{1 + \gamma M^2}\right)^{\frac{\gamma + 1}{\gamma}}\right] \] / *After:* Both have their maximum entropy exactly at Mach 1. To pass through Mach 1 the entropy would have to fall, which is why the flow chokes there.

Worked example (how long can a bleed pipe be?). Pipe 50 mm in diameter, Darcy friction factor 0.02, air entering at Mach 0.3. Working: \(f L^*/D = 5.299\), so \(L^* = 5.299 \times 0.05/0.02\). To reach Mach 0.5: \((5.299 - 1.069) \times 0.05/0.02\). **Answer: it chokes at 13.2 m; it reaches Mach 0.5 after 10.6 m, by which point it has lost 34% of its total pressure.** The last 2.7 m take it from Mach 0.5 to Mach 1.

Worked example (the price of burning fast). Total temperature ratio 2.08. Working, at Mach 0.3: \(T_0/T_0^* = 0.347 \times 2.08 = 0.722\), which is Mach 0.52; the total-pressure ratio is \(1.114/1.199\). At Mach 0.05 the low-Mach formula gives \(0.7 \times 0.0025 \times 1.08\). **Answer: 7.8% lost at Mach 0.3; 0.19% lost at Mach 0.05. Forty times less.**

**Try it.**

`t10-lines` (P0) **Rub it and heat it.** Layout `.w-split`. Fanno and Rayleigh lines on a T-s chart with live controls.
- Shows, left: the straight pipe with streaks, coloured by temperature, with roughness strips or a glowing coil according to what is being applied, and Mach number printed at inlet and exit. Right: the temperature-entropy chart. Through the current inlet state pass two curves: the **Fanno line** (labelled "rub") and the **Rayleigh line** (labelled "heat"), each with its Mach 1 point marked at its right-most tip and its subsonic branch above, supersonic below. The current exit state is a handle on whichever line is in use.
- Controls: `Start at Mach` 0.2 to 3.0; segmented `Rub` / `Heat`; then one slider: `Pipe length` (as a fraction of the choking length) or `Heat added` (as a fraction of the choking heat; can be dragged negative to cool). Toggle `Show the shock` (Graduate).
- Physics: for an inlet Mach \(M_a\), points on the Fanno line at Mach M are \(T/T_{0} = 1/(1 + \tfrac{\gamma - 1}{2} M^2)\) and \((s - s_a)/c_p = \tfrac{\gamma - 1}{\gamma}\,[\texttt{fanno}(M).s\_R - \texttt{fanno}(M_a).s\_R]\); on the Rayleigh line, \(T/T_a = \texttt{rayleigh}(M).T/\texttt{rayleigh}(M_a).T\) and \((s - s_a)/c_p = \texttt{rayleigh}(M).s\_cp - \texttt{rayleigh}(M_a).s\_cp\). Exit Mach from `M_from_fLD` or `M_from_T0`.
- `Show the shock`: for a supersonic start, the two lines cross again at a subsonic point. A dashed jump joins the two crossings, labelled with both Mach numbers. Caption: "Both lines keep mass flow fixed. The Fanno line also keeps energy; the Rayleigh line also keeps momentum. The only other state that keeps all three is the far side of a normal shock." Check: start at Mach 2, the second crossing is at Mach 0.577, entropy higher by \(0.0935\,c_p\).
- Readouts: exit Mach number, static temperature, static pressure, total temperature, total pressure (each as a ratio to the inlet), and a "room left before choking" bar.
- Inline prediction (before first use of `Heat` near Mach 0.9): "The flow is at Mach 0.9. Add a little heat. Its static temperature will:" rise / **fall** / stay the same.
- Notice: both lines bend back at Mach 1; on the Rayleigh line the highest temperature is not at the tip but a little before it (Mach 0.845); rubbing always moves right (entropy up); cooling moves left along the Rayleigh line, which is allowed because entropy is leaving with the heat.

`t10-burner` (P0, small) **The price of burning fast.** Layout `.w-stack`. Sliders: `Mach number where you burn` 0.02 to 0.5 (log) and `Total temperature ratio` 1 to 3. Readouts: exit Mach number, total pressure lost (exact, from `TF.gas.rayleigh`, and by the low-Mach formula), and "largest temperature ratio before choking". A small plot of loss against burn Mach number for the chosen ratio, with the current point. Preset chips: `Main combustor (Mach 0.05, x2.08)` gives 0.19%; `Burn straight out of the compressor (Mach 0.3, x2.08)` gives 7.8%; `Afterburner (Mach 0.25, x2.0)` gives about 4.7%; `Too fast (Mach 0.4, x2.08)` shows the `--warn` state "Chokes: the flow cannot accept this much heat".

**Go deeper.**

- *Advanced.* Long gas pipelines run closer to constant temperature than to adiabatic; isothermal pipe flow chokes at \(M = 1/\sqrt{\gamma}\), not 1.
- *Graduate.* Shapiro's influence coefficients put every effect of this chapter in one table: how \(dM/M\), \(dp/p\), \(dT/T\) respond to small changes in area, total temperature, friction and added mass. Every entry has \((1 - M^2)\) underneath, which is why Mach 1 is special for all of them at once.
- *Graduate.* In a real supersonic duct the deceleration happens through a "shock train" spread over many diameters, coupled to the boundary layers; scramjet isolators are designed around it.
- *Graduate.* Unsteady heat release coupled to duct acoustics gives combustion instability (the Rayleigh criterion, same Rayleigh): module 06.
- References: A. H. Shapiro, *The Dynamics and Thermodynamics of Compressible Fluid Flow*, vol. 1, ch. 6 to 8 (the classic, including the influence-coefficient table). J. D. Anderson, *Modern Compressible Flow*, ch. 3. Greitzer, Tan and Graf, *Internal Flow*, ch. 10 and 11. A. H. Lefebvre and D. R. Ballal, *Gas Turbine Combustion*, 3rd ed. (2010), ch. 3 and 4 (hot and cold pressure loss). W. H. Heiser and D. T. Pratt, *Hypersonic Airbreathing Propulsion* (1994), ch. 6. K. Matsuo, Y. Miyazato and H.-D. Kim, "Shock train and pseudo-shock phenomena in internal gas flows", *Progress in Aerospace Sciences* 35 (1999) 33-100.

**Check yourself.**

1. (Intermediate) Subsonic air flows down a long, rough, insulated pipe of constant size. Along the pipe its Mach number: falls towards zero "That is the everyday instinct, and it is right for a sliding block, not for a gas." / stays constant "Only without friction." / **rises towards 1** ✓ "Pressure and density fall, so the speed must rise to carry the same mass."
2. (Intermediate) In that pipe (friction, no heat), which stays constant? Total pressure "It falls: friction is loss." / **Total temperature** ✓ "No heat and no work means the energy per kilogram is fixed." / Static temperature "It falls as the gas speeds up."
3. (Advanced) Heat is added to a subsonic flow in a constant-area duct with no friction. Its total pressure: rises, because energy was added "Energy rises; the ability to do work with pressure does not." / is unchanged, because there is no friction "Heat addition to a moving gas has its own loss." / **falls** ✓ "And by more, the faster the gas is moving when heated."
4. (Advanced, numeric) Estimate the percentage loss of total pressure when the total temperature is doubled at Mach 0.1 (\(\gamma = 1.4\)). **0.7** (tol 0.05). Working: \(0.7 \times 0.1^2 \times (2 - 1) = 0.007\).
5. (Graduate) Why can friction alone never take a constant-area flow through Mach 1? The pipe would melt "Not the reason." / **Entropy on the Fanno line is greatest at Mach 1; going past would need entropy to fall** ✓ "The second law closes the road. The flow chokes." / Friction vanishes at Mach 1 "It does not."

---

### 7.11 `t13` · Exergy & loss accounting

Chapter 4 · Graduate · Builder B · 45 min · `everyday: { felt: 'Working out where your salary went this month', know: 'Money in equals money out, but not all of it bought something' }`

**Stage.** Scene `engine`, `{ focus:'all', flow:true, stations:true, bars:[...] }`, pose `engine`. The `bars` param carries the eight ledger entries from `TF.cycle`; the stage stands a bar on each zone (inlet, fan, compressor, combustor, turbines) for exergy destroyed there, draws two tapering streams leaving the back for exhaust heat and leftover jet speed, and one bold `--accent` arrow pointing forwards for thrust power. Dock: `Pressure ratio` (10 to 60), `Turbine temperature` (1,200 to 2,000 K), `Bypass ratio` (1 to 14). The dock, the stage bars and the widget `t13-audit` share one state. Beats: `hook` shows the engine with no bars and a single "100% fuel" arrow into the combustor.

**Hook.** Your salary lands. Rent, food, travel, a subscription you forgot about: by the end of the month you can say where every pound went. A jet engine burns fuel worth 43 megajoules a kilogram, and only about a third of that pushes the aircraft. Where does the rest go? The first law cannot tell you. According to the first law, no energy was lost at all.

**Intuition.**

Energy is always conserved, so "energy loss" means nothing. Every joule of the fuel still exists after the flight, as very slightly warmer sky. What has been used up is the **ability to do work**. That ability has a name: **exergy**.

The exergy of anything is the most work you could possibly get from it by letting it come into balance with its surroundings. Hot, squeezed, fast-moving gas is rich in it. Lukewarm, slow gas at ambient pressure has almost none, even if it holds plenty of energy.

Like: Tracking where your salary goes each month. Some buys what you wanted. Some is spent on things that turned out to be useless. Some you simply dropped in the street.

So the audit of an engine has three columns:

1. **Destroyed inside.** Wherever entropy is made (`t2`), exergy is destroyed, at the fixed exchange rate "ambient temperature times entropy made". Each component has its own bill.
2. **Thrown overboard.** The exhaust leaves still hot, and still moving relative to the air. Both could have done work. Nobody collected it.
3. **Used.** Thrust times flight speed: the work actually done on the aircraft.

They add up to exactly 100% of the fuel's exergy, every time. That is what makes exergy the honest currency for comparing a leaky tip seal with a cool exhaust with a shock on the fan.

[Build: predict block `t13-p1`, gating `t13-audit`. Prompt: "Which single component destroys the most of the fuel's ability to do work?" Options: "The compressor: it takes the most power" (common: "It handles enormous power, but it is about 90% efficient at it."); "The turbine: it is the hottest moving part" ("Also very efficient."); "The combustor" (ok: "Yes, and by a wide margin, even though it loses almost no energy and only 4% of the pressure."); "The fan" ("It destroys a few per cent.")]

Surprise: The combustor releases 99.9% of the fuel's energy and loses only about 4% of the air's pressure. It is also, by a wide margin, the biggest destroyer in the engine: about a fifth of the fuel's work potential dies in the flame. That is about twice as much as the fan, compressor and turbines put together. Burning is the act of turning perfectly ordered chemical energy into the random jiggling of gas at a finite temperature, and that is irreversible however well you engineer it.

And the insight that follows: squeeze the air harder before burning and it enters the combustor hotter, so the heat is added at a higher average temperature and less is destroyed. *That* is the deep reason high pressure ratio makes an engine efficient.

Key idea: You can only reduce three things: entropy made in the components, heat thrown out of the back, and speed left in the jet. Better blades fix the first. Higher pressure ratio fixes the second. A bigger, slower fan fixes the third.

**In the engine.** The audit of a modern high-bypass turbofan at cruise (Mach 0.8, 11 km; pressure ratio 40, turbine temperature 1,600 K, bypass ratio 10, fan pressure ratio 1.5; component efficiencies about 0.90; simple air-standard model from `TF.cycle`). [Build: `.engine-facts` as a two-column ledger with a small horizontal bar per row.]

| Where the fuel's work potential went | Share |
|---|---|
| **Thrust power** (useful) | about 39% |
| Destroyed in the combustor | about 19% |
| Thrown away as exhaust heat | about 18% |
| Thrown away as leftover jet speed | about 14% |
| Destroyed in the turbines | about 4% |
| Destroyed in the fan | about 3% |
| Destroyed in the compressor | about 2% |
| Destroyed in the inlet | about 1% |

The model is deliberately simple and a little generous: it treats the gas as cold air throughout and ignores cooling air, leakage and bleed. Real engines of this class turn about 35% to 40% of the fuel's energy into thrust power at cruise. The ranking of the entries is right, and it is the ranking that guides design.

- Give this model perfect components (every efficiency 1) and thrust power rises only from 39% to 43%, while the speed left in the jet nearly doubles to 26%. Perfect blades do not help much unless the fan grows to use what they save.
- Inside a blade row, designers do the same audit on a finer scale: so much entropy from the blade-surface boundary layers, so much from the wake mixing out, so much from tip leakage, so much from shocks. Denton's 1993 paper is that audit.

**The maths.**

1. *Before:* The exergy of a flowing stream, per kilogram, relative to surroundings at \(T_0\), \(p_0\) and at rest. / \[ \psi = (h - h_0) - T_0\,(s - s_0) + \tfrac12 V^2 \] / *After:* Enthalpy above ambient, minus the part that the second law says can never become work, plus kinetic energy (which is all work).
2. *Before:* Heat is worth less than work, by Carnot's factor (`t2`). / \[ \psi_Q = Q\left(1 - \frac{T_0}{T}\right) \] / *After:* A megajoule of heat at 1,500 K with surroundings at 300 K holds 0.8 MJ of exergy. At 400 K it holds only 0.25 MJ.
3. *Before:* The exergy balance for any steady component. / \[ \sum \dot m\,\psi_\text{in} + \dot X_\text{fuel} = \sum \dot m\,\psi_\text{out} + \dot W + \dot X_\text{destroyed}, \qquad \dot X_\text{destroyed} = T_0\,\dot S_\text{gen} \ge 0 \] / *After:* Unlike energy, exergy is not conserved. The destroyed term is the Gouy-Stodola theorem from `t2`.
4. *Before:* For the combustor treated as heat added to air between \(T_{03}\) and \(T_{04}\), the fraction of the fuel's exergy destroyed by the heating itself is one minus the average Carnot factor. / \[ \frac{\dot X_\text{destroyed}}{\dot X_\text{fuel}} \approx \frac{T_0 \ln(T_{04}/T_{03})}{T_{04} - T_{03}} \] / *After:* The only way to shrink it is to raise the temperatures at which the heat goes in.
5. *Before:* What the jet throws away, per kilogram, when it leaves at \(V_j\) from an aircraft flying at \(V_0\). / \[ \tfrac12\,(V_j - V_0)^2 \] / *After:* The air behind the aircraft is left moving. That is the propulsive loss, and it is why bypass ratio keeps rising.
6. *Before:* For one blade row, loss is quoted as an entropy loss coefficient. / \[ \zeta = \frac{T_2\,\Delta s}{\tfrac12 V_2^2} \] / *After:* Entropy made, scaled by the exit kinetic energy (for a compressor row the inlet value is used). Unlike a total-pressure loss coefficient, it means the same thing in a rotating row as in a stationary one.

Worked example (the combustor's bill). Cruise, \(T_0 = 216.65\) K; air enters the combustor at 768.6 K and leaves at 1,600 K. Working: \(216.65 \times \ln(1600/768.6)/(1600 - 768.6) = 216.65 \times 0.7333/831.4 = 0.191\). The 4% pressure loss adds \(T_0 R \ln(1/0.96)/q = 0.3\%\). **Answer: 19.4% of the fuel's exergy destroyed in the combustor.**

Worked example (why pressure ratio pays). Same engine at pressure ratio 20: combustor inlet 623.7 K. Working: \(216.65 \times \ln(1600/623.7)/976.3 = 0.209\). **Answer: 20.9% destroyed by heating, against 19.1% at pressure ratio 40. Thrust power falls from 39% to 35% of the fuel.**

**Try it.**

`t13-audit` (P0) **Follow the fuel's work.** Layout `.w-stack`.
- Shows: a waterfall chart, left to right. First bar: `Fuel` at 100%. Then five falling steps in `--metal` grey with a hatch, labelled `Destroyed`: inlet, fan, compressor, combustor, turbines. Then two falling steps in ramp colours, labelled `Thrown away`: exhaust heat, leftover jet speed. Last bar, in `--accent`: `Thrust power`. Each step carries its percentage. Above the chart a one-line verdict updates: "39.3% of the fuel's work reaches the aircraft."
- Controls: `Pressure ratio` 10 to 60; `Turbine temperature` 1,200 to 2,000 K; `Bypass ratio` 1 to 14; `Fan pressure ratio` 1.2 to 1.9. Advanced panel: `Fan`, `Compressor`, `Turbine` efficiency 0.80 to 1.00 each, button `Perfect components`, and `Flight Mach number` 0.3 to 0.9.
- Physics: `TF.cycle`. If it returns `ok:false`, the chart greys out with the note: "This turbine cannot drive this fan. Raise the turbine temperature or lower the bypass ratio."
- Readouts: overall efficiency, thermal efficiency, propulsive efficiency, fuel burn per unit thrust (mg/N·s), core jet speed, bypass jet speed.
- View switch `Waterfall` / `On the engine` (P1): the second view is a Sankey drawing over an engine silhouette: a band of width 100 enters at the combustor, grey bands peel off downwards at each component and fade out, two bands leave the back, and one orange band turns forward into a thrust arrow.
- Check values (defaults): inlet 0.8, fan 3.5, compressor 2.1, combustor 19.4, turbines 3.6, exhaust heat 17.7, jet speed 13.6, thrust 39.3; sum 100.0. Pressure ratio 20: combustor 21.2, thrust 35.4. `Perfect components`: thrust 43.0, jet speed 26.1, exhaust heat 11.0, combustor 19.9.
- Inline prediction: "Make every compressor and turbine perfect. Thrust power's share will go up by:" **about 4 points** / about 10 points / about 20 points. ("The destroyed work reappears as a faster jet. Now raise the bypass ratio and watch it turn into thrust.")
- Notice: the combustor bar barely moves whatever you do to component efficiencies; pressure ratio shrinks exhaust heat; bypass ratio shrinks leftover jet speed; turbine temperature on its own makes the jet faster and can lower the thrust share.

`t13-meter` (P1) **What does a loss cost?** Layout `.w-split`. Sliders: `Total pressure lost` 0.1% to 30% (log), `Mass flow` 1 to 1,500 kg/s, `Ambient temperature` 216 to 300 K. Readouts: entropy made \( -R\ln(1 - \text{loss}) \) in J/kg·K, work potential destroyed \(T_0\,\dot m\,\Delta s\) in kW, and the same in "family cars at full throttle" (150 kW each). Presets: `Combustor, 4%, 120 kg/s` (about 405 kW at sea level), `Inlet, 1%, 1,200 kg/s` (about 1 MW), `Shock at Mach 1.4 on a fifth of the fan flow` (4.2%, 240 kg/s).

**Go deeper.**

- *Graduate.* The chemical exergy of jet fuel is about 4% to 7% above its lower heating value; rigorous audits use it, and treat the products' composition too.
- *Graduate.* Kinetic exergy depends on the frame you stand in. The audit above stands on the ground (still air), which is the frame in which thrust power is the product.
- *Graduate.* Not all thermal exergy is recoverable by a turbine. R. J. Miller's "mechanical work potential" separates the part a turbomachine can actually use, which changes how cooled-turbine losses are ranked.
- *PhD.* Entropy-generation maps from CFD (`t12`, `t14`) show where in a passage the work is being destroyed; they are only as good as the turbulence model's dissipation. Whole-aircraft exergy accounting, including thermal management, is an active field.
- References: T. J. Kotas, *The Exergy Method of Thermal Plant Analysis* (1985). A. Bejan, *Advanced Engineering Thermodynamics*, ch. 3, and *Entropy Generation Minimization* (1996). J. M. Clarke and J. H. Horlock, "Availability and propulsion", *J. Mechanical Engineering Science* 17 (1975) 223-232. J. H. Horlock, *Advanced Gas Turbine Cycles* (2003), ch. 2 and 3. J. D. Denton, "Loss mechanisms in turbomachines" (1993). R. J. Miller, "Mechanical work potential", ASME Turbo Expo paper GT2013-95488 (2013). J. B. Young and J. H. Horlock, "Defining the efficiency of a cooled turbine", *ASME J. Turbomachinery* 128 (2006) 658-667. D. Hayes, M. Lone, J. F. Whidborne, J. Camberos and E. Coetzee, "Adopting exergy analysis for use in aerospace", *Progress in Aerospace Sciences* 93 (2017) 73-94.

**Check yourself.**

1. (Intermediate) After a flight, where is the energy from the fuel that was burnt? It has been used up "Energy is never used up." / **All of it still exists, mostly as very slightly warmer air** ✓ "What was used up was its ability to do work." / Stored in the engine "The engine ends the flight as it began."
2. (Advanced, numeric) 1,000 kJ of heat is available at 1,500 K. The surroundings are at 300 K. How much work could a perfect engine get from it, in kJ? **800** (tol 1%). Working: \(1000 \times (1 - 300/1500)\).
3. (Graduate) Which component of a turbofan destroys the most exergy? The compressor "About 2%." / **The combustor** ✓ "About 19%: the flame itself." / The turbines "About 4%." / The nozzle "Nearly none inside it; the waste is in what leaves it."
4. (Graduate) Raising the overall pressure ratio reduces the exergy destroyed in the combustor because: less fuel is burnt "A result, not the reason." / **the heat is added to air that is already hotter, so at a higher average temperature** ✓ "Smaller temperature gap between flame and air, less entropy made per joule." / the combustor loses less pressure "The pressure loss is a small part of the bill."
5. (Graduate, numeric) A jet leaves at 400 m/s from an aircraft flying at 250 m/s. How much kinetic energy per kilogram of jet is left behind in the air, in kJ? **11.25** (tol 2%). Working: \(\tfrac12 (400 - 250)^2\) J.

---

### 7.12 `t12` · CFD fundamentals

Chapter 5 · Advanced · Builder C · 55 min · `everyday: { felt: 'Tomorrow\'s weather forecast', know: 'Chop the air into boxes and work out each one' }`

**Stage.** Scene `duct`, `{ shape:'cd', throat:0.3, exitRatio:3.3, pb:0.68, T0:600, overlay:'mesh', cells:20 }`, pose `threeQuarter`. With the mesh overlay each cell is one flat colour (its own average temperature), so with few cells the duct looks like a mosaic and the shock is a staircase. Dock: `Boxes` (8 to 200, log). Beats: `hook` starts at 8 cells and counts up to 200 over 4 s when the learner presses `Refine`; `engine` is `{ scene:'engine', params:{ focus:'compressor' } }`.

**Hook.** Tomorrow's weather forecast was made by chopping the whole atmosphere into about a billion boxes and asking the same question of every box, over and over: what flows in, what flows out? We are going to do exactly that to our duct, with a hundred boxes, live, on this page.

**Intuition.**

Computational fluid dynamics, CFD, is the control volume of `t5` used millions of times. Cover the flow with small boxes, called **cells**. For each cell, demand the three counts: mass, momentum and energy flowing in through its faces must equal what flows out (plus whatever is building up inside). Neighbouring cells share a face, so whatever leaves one enters the next. Nothing can leak between the cracks. That is the **finite-volume method**, and nearly every engine CFD code uses it.

The only real question is: what is flowing through a face? The computer knows only the average in each cell. Guessing the face value from the cells on either side is the **scheme**, and it is where the craft lies.

Then the computer iterates. It starts from a rough guess and nudges every cell towards balance, thousands of times. The leftover imbalance is the **residual**. When it has fallen by several powers of ten, the solution is **converged**.

Like: A weather forecast for a tiny world. Chop the air into boxes and solve each one. And like a photograph, the picture can only be as sharp as its pixels.

A CFD answer can be wrong in three different ways, and it is vital to keep them apart:

1. **Not converged.** You stopped iterating too soon.
2. **Cells too big.** The boxes blur the flow. Halve them and see if the answer moves. Keep going until it does not: that is **grid independence**.
3. **Wrong physics.** The equations, the turbulence model (`t7`) or the conditions at the boundaries do not match reality.

Checking the first two is called **verification**: are we solving the equations right? Checking the third against experiment is **validation**: are we solving the right equations?

[Build: predict block `t12-p1`, gating `t12-nozzle`. Prompt: "We solve our nozzle on just 25 cells and iterate until the residual has fallen by ten powers of ten: perfectly converged. The answer will be:" Options: "Right, just a bit blurry" (common: "That is what everyone hopes."); "Wrong in kind" (ok: "The true flow reaches Mach 2 and has a shock. The 25-cell answer never even goes supersonic. Run it and see."); "It will not converge on so few cells" ("It converges beautifully. That is the trap.")]

Surprise: A perfectly converged, beautifully coloured CFD result can be wrong in kind. On 25 cells our live solver settles, to ten decimal places, on a flow that never exceeds Mach 0.96. The real flow in that nozzle reaches Mach 2.07 and then passes through a shock. Convergence tells you the sums are done. It does not tell you the sums were the right ones.

Two more, which you will trigger yourself below: a time step that is too big makes the solution explode, and a "safer" smaller time step can make a simple scheme *blurrier*, not sharper.

**In the engine.**

- **Every blade in a modern engine was shaped with CFD.** A routine design calculation of one blade passage uses about 1 to 5 million cells and takes minutes to hours. A whole multi-stage compressor takes tens to hundreds of millions. Research simulations of several components together run to billions (`t14`).
- **The boundary conditions are the ones on our toy**: total pressure, total temperature and flow direction at the inlet; static pressure at the outlet. Choked flow sets its own mass flow, as in `t8`.
- **Walls** need cells fine enough to see the boundary layer: a first cell height of a few micrometres (\(y^+ \approx 1\), `t7`) on a compressor blade.
- **Rows that move past each other** are joined by a "mixing plane" (average the flow round the ring and pass it on) for steady design work, or by sliding meshes for unsteady work (`m10`).
- **Free tools you can run today**: SU2 and OpenFOAM. Exercise 06 runs this chapter's nozzle in both.

**The maths.**

1. *Before:* Any conservation law has the same shape: rate of change of the amount, plus the divergence of its flux, equals sources. / \[ \frac{\partial U}{\partial t} + \frac{\partial F(U)}{\partial x} = S \] / *After:* For our nozzle \(U = [\rho A,\ \rho u A,\ E A]\), \(F = [\rho u A,\ (\rho u^2 + p) A,\ u (E + p) A]\) and \(S = [0,\ p\,dA/dx,\ 0]\): mass, momentum, energy (`t5`).
2. *Before:* Integrate over cell i, of width \(\Delta x\). / \[ \frac{dU_i}{dt} = -\frac{F_{i+1/2} - F_{i-1/2}}{\Delta x} + S_i \] / *After:* The finite-volume method. The flux at face \(i + \tfrac12\) appears with opposite signs in cells i and i+1, so summed over the mesh everything cancels except the boundaries. Conservation is exact, whatever the cell size.
3. *Before:* The simplest face flux for something carried along at speed \(u > 0\): take the value from the cell upstream. / \[ F_{i+1/2} = u\,U_i \] / *After:* "Upwind": information comes from where the flow comes from. It is robust and only first-order accurate: its error behaves like an added diffusion of size \(\tfrac12 u\,\Delta x\,(1 - C)\), which smears sharp features.
4. *Before:* For gas dynamics, information travels both ways at speeds \(u \pm a\). The Rusanov flux averages left and right and adds just enough upwinding to cover the fastest wave. / \[ F_{i+1/2} = \tfrac12\left(F_L + F_R\right) - \tfrac12\,\lambda_\text{max}\left(U_R - U_L\right), \qquad \lambda_\text{max} = \max(|u| + a) \] / *After:* This is the scheme in the live solver. Fancier fluxes (Roe, HLLC, AUSM) add less smearing; the idea is the same.
5. *Before:* An explicit time step must not let information skip a cell. / \[ C = \frac{(|u| + a)\,\Delta t}{\Delta x} \le 1 \] / *After:* The Courant-Friedrichs-Lewy (CFL) condition. Break it and errors grow without limit.
6. *Before:* Run three meshes, each r times finer than the last, giving results \(f_3\) (coarse), \(f_2\), \(f_1\) (fine). The observed order of accuracy, the extrapolated answer and the grid convergence index are: / \[ p = \frac{\ln\!\big[(f_3 - f_2)/(f_2 - f_1)\big]}{\ln r}, \qquad f_\text{exact} \approx f_1 + \frac{f_1 - f_2}{r^p - 1}, \qquad \text{GCI} = \frac{1.25\,\left|(f_1 - f_2)/f_1\right|}{r^p - 1} \] / *After:* Richardson extrapolation and Roache's GCI: an error bar for your fine-mesh answer. A CFD number without one is an anecdote.

Worked example (a grid study on this page's solver). Mass flow through the nozzle on 100, 200 and 400 cells with the first-order scheme: 0.70003, 0.69257, 0.68870 (non-dimensional mass flow, as the widget reports it). Working: \(p = \ln(0.00746/0.00387)/\ln 2 = 0.95\) (first order, as designed). Extrapolated: \(0.68870 - 0.00387/(2^{0.95} - 1) = 0.6845\). GCI \(= 1.25 \times 0.00562/0.928 = 0.76\%\). **Answer: 0.6845 ± 0.76%. The exact value is 0.6847.** The fine-mesh answer itself was 0.58% out, safely inside its error bar.

Worked example (the time step). Cells 1 mm long; fastest wave 700 m/s. **Answer: the time step must be under 1.4 microseconds. Simulating 10 milliseconds takes about 7,000 steps.**

**Try it.**

`t12-advect` (P0) **Carry a pulse round the track.** Layout `.w-stack`.
- Shows: a periodic 1D domain from 0 to 1 with a pulse being carried to the right at unit speed. The exact solution is a thin line; the computed one is drawn as steps (one flat value per cell). Runs for one lap, then stops and reports the error.
- Controls: `Scheme` segmented: `Upwind`, `Central`, `Lax-Wendroff`, `Limited`; `Cells` 20 to 400; `CFL` 0.1 to 1.5; `Shape` square / smooth bump; `Run one lap`, `Step`, `Reset`.
- Physics, with \(C\) the CFL number: upwind \(u_i \leftarrow u_i - C(u_i - u_{i-1})\); central \(u_i \leftarrow u_i - \tfrac{C}{2}(u_{i+1} - u_{i-1})\); Lax-Wendroff adds \(+\tfrac{C^2}{2}(u_{i+1} - 2u_i + u_{i-1})\) to central; limited uses face value \(u_i + \tfrac12 (1 - C)\,\phi(r)\,(u_{i+1} - u_i)\) with \(\phi = \max(0, \min(1, r))\), \(r = (u_i - u_{i-1})/(u_{i+1} - u_i)\).
- Readouts: laps, peak value (starts at 1), error (mean absolute difference from exact), and a status tag: `Stable`, `Wiggles`, or `Blown up` (when any value exceeds 10; the run stops and the plot holds the last frame in `--warn`).
- Inline prediction: "With Upwind at CFL 0.8 the pulse is smeared. To be safer you halve the time step (CFL 0.4). The pulse after one lap will be:" sharper / the same / **more smeared** ("The scheme's built-in smearing is proportional to (1 - CFL). At CFL exactly 1, upwind carries the pulse perfectly.")
- Notice: upwind smears; central blows up at any CFL (it takes information from downstream, where there is none); Lax-Wendroff keeps the pulse sharp but rings; the limiter keeps it sharp without ringing; anything above CFL 1 blows up.

`t12-nozzle` (P0) **A live CFD solver.** Layout `.w-stack`.
- Shows, top: the nozzle \(A(x) = 1 + 2.2\,(x - 1.5)^2\), \(0 \le x \le 3\) (the nozzle of Anderson's CFD textbook), drawn as N cells, each filled with its current Mach number on the same two-ended scale as `t9-cd`. Middle: Mach number along the nozzle, solver as steps, exact solution (`TF.gas.nozzleProfile` with this area law) as a thin line. Bottom: residual against iteration on a log axis.
- Controls: `Cells` segmented 25 / 50 / 100 / 200; `Back pressure` 0.30 to 0.95 (default 0.6784, Anderson's case, exact shock at x = 2.10); `CFL` 0.2 to 1.4 (default 0.8); `Scheme` `First order` / `Second order` (second order clamps CFL to 0.5 and cells to 100, with a note saying why); `Run` / `Pause`, `Step`, `Reset`.
- Physics: `TF.q1d`. 40 iterations per animation frame (under reduced motion, a `Run 200 iterations` button). Converged when the residual is below \(10^{-6}\) of its first value.
- Readouts, each as "solver / exact": peak Mach number, shock position, mass flow (use `mdot()[0]`); iteration count; residual; status tag `Iterating`, `Converged`, or `Diverged`.
- Divergence: when `alive` goes false the cells flash `--warn` once and a note explains: "Diverged at iteration 17. At CFL 1.3 information jumps more than one cell per step. Lower the CFL and reset."
- A `Grid study` table under the widget records one row per converged run (cells, scheme, peak Mach, shock position, mass flow) and a `Send to the calculator` link fills `t12-gci`.
- Check values (first order, CFL 0.8, back pressure 0.6784; exact peak Mach 2.07, shock 2.10, mass flow 0.6847):

| Cells | Peak Mach | Shock x | Mass flow | Iterations to \(10^{-8}\) |
|---|---|---|---|---|
| 25 | 0.96 (no shock at all) | none | 0.7029 | about 900 |
| 50 | 1.27 | 2.04 | 0.7103 | about 1,100 |
| 100 | 1.56 | 2.04 | 0.7000 | about 2,200 |
| 200 | 1.77 | 2.07 | 0.6926 | about 4,800 |
| 100, second order, CFL 0.5 | 1.93 | 2.10 | 0.6861 | about 4,000 |

  CFL 1.3 diverges within about 20 iterations; CFL 1.0 within about 300.
- Notice: the residual falls in a straight line on the log plot once the shock has settled; coarse meshes smear the shock over several cells and clip the peak; the second-order scheme on 100 cells beats the first-order scheme on 200; mass flow converges from above.

`t12-gci` (P1) **Put an error bar on it.** Layout `.w-split`. Three number inputs (coarse, medium, fine), refinement ratio (default 2). Outputs: observed order p, extrapolated value, GCI as a percentage, and a small plot of the three results against \(h^p\) with the straight line extended to zero cell size. Prefilled with the worked example. Warns when the three results do not converge monotonically ("These results do not approach a limit steadily; Richardson extrapolation does not apply").

**Go deeper.**

- *Graduate.* Godunov's theorem: no linear scheme better than first order can avoid wiggles at a discontinuity. Hence nonlinear limiters, and the whole zoo of high-resolution schemes.
- *Graduate.* Practical solvers march implicitly, with multigrid and preconditioning, so that convergence does not crawl at low Mach number; pressure-based methods (SIMPLE and its relatives) come from the incompressible world and meet density-based ones in the middle.
- *Graduate.* Turbomachinery adds its own approximations: mixing planes, harmonic-balance methods for unsteadiness, and the adjoint method for getting the sensitivity of efficiency to every surface point in one extra solve.
- *Graduate.* Read Denton's "Some limitations of turbomachinery CFD" before believing any contour plot, including your own.
- References: J. D. Anderson, *Computational Fluid Dynamics: The Basics with Applications* (1995), ch. 7 (this nozzle, by hand). J. H. Ferziger, M. Perić and R. L. Street, *Computational Methods for Fluid Dynamics*, 4th ed. (2020). R. J. LeVeque, *Finite Volume Methods for Hyperbolic Problems* (2002). E. F. Toro, *Riemann Solvers and Numerical Methods for Fluid Dynamics*, 3rd ed. (2009). P. J. Roache, "Perspective: a method for uniform reporting of grid refinement studies", *ASME J. Fluids Engineering* 116 (1994) 405-413. I. B. Celik et al., "Procedure for estimation and reporting of uncertainty due to discretization in CFD applications", *ASME J. Fluids Engineering* 130 (2008) 078001. W. L. Oberkampf and C. J. Roy, *Verification and Validation in Scientific Computing* (2010). T. D. Economon et al., "SU2: an open-source suite for multiphysics simulation and design", *AIAA Journal* 54 (2016) 828-846. J. D. Denton, "Some limitations of turbomachinery CFD", ASME Turbo Expo paper GT2010-22540 (2010).

**Check yourself.**

1. (Beginner) In the finite-volume method, the flow region is divided into: points where the equations are sampled "That describes finite differences." / **small cells, each of which must balance what flows in and out** ✓ "The control volume of `t5`, many times over." / streamlines "Streamlines are a result, not the mesh."
2. (Advanced) The residual of a simulation has dropped by eight powers of ten. This shows that: the answer matches reality "It says nothing about reality." / the mesh is fine enough "It says nothing about the mesh either." / **the discrete equations on this mesh have been solved accurately** ✓ "Only iteration error has been dealt with. Mesh error and physics error remain."
3. (Advanced, numeric) Cells are 2 mm long and the fastest wave travels at 500 m/s. What is the largest explicit time step allowed by CFL = 1, in microseconds? **4** (tol 2%). Working: \(0.002/500\) s.
4. (Advanced) You halve the cell size with a first-order scheme. The discretisation error should roughly: stay the same "Then refinement would be pointless." / **halve** ✓ "First order: error proportional to cell size." / fall to a quarter "That is second order."
5. (Graduate, numeric) Three meshes, each twice as fine, give 0.7000, 0.6926 and 0.6887. What is the observed order of accuracy? **0.92** (tol 0.05). Working: \(\ln(0.0074/0.0039)/\ln 2\).

---

### 7.13 `t7` · Turbulence & its modelling

Chapter 5 · Graduate · Builder C · 55 min · `everyday: { felt: 'Smoke curling up from a blown-out candle; milk stirred into tea', know: 'Smooth flow breaks into swirls, and swirls mix things fast' }`

**Stage.** Scene `plate`, `{ U:40, L:1, trip:'turbulent', yScale:30, overlay:'eddies', resolve:'dns' }`, pose `wall`. Dock: `Speed` (5 to 100 m/s; the dock shows the Reynolds number and the eddy glyphs gain finer and finer members as it rises) and segmented `Every eddy` / `Only the average` (`resolve` `dns` / `rans`). Beats: `hook` uses `{ trip:'auto', U:8 }` so the layer is laminar at first and breaks up half-way along, like the candle smoke; `engine` is `{ scene:'engine', params:{ focus:'combustor' } }`.

**Hook.** Blow out a candle and watch the smoke. For a hand's width it rises as a smooth, straight thread. Then, quite suddenly, it breaks into curls within curls within curls. Nobody on Earth can predict where each curl will go. And yet we design engines whose every surface is bathed in exactly that chaos.

**Intuition.**

Turbulence is eddies of many sizes, all at once. The biggest are as large as the thing that made them: the width of the duct, the thickness of the boundary layer. They draw their energy from the main flow. They are unstable, and break into smaller eddies, which break into smaller ones still. Energy is handed down the sizes like a bucket chain, the **energy cascade**, until the eddies are so small that viscosity can finally grip them and rub their motion out as heat.

The meteorologist Lewis Fry Richardson put it in a rhyme in 1922: "Big whirls have little whirls that feed on their velocity, and little whirls have lesser whirls, and so on to viscosity."

Like: Smoke rising from a candle: smooth at first, then breaking into swirls.

Two things follow. First, turbulence mixes. Left to molecules alone, milk would take about a month to spread through a cup of tea. One stir and it takes three seconds. Combustors depend on that, and so do boundary layers that must not separate (`t6`). Second, the range of eddy sizes grows with the Reynolds number: at engine conditions the smallest eddies are a thousand times smaller than the largest.

Computing every one of them is out of reach for design work (`t14`). So engineers do something humbler. They split the velocity at each point into its long-time **average** and a **fluctuation**, and solve only for the average. This is the Reynolds-averaged Navier-Stokes approach, **RANS**. The catch: averaging does not make the eddies' effect go away. It leaves behind extra terms, the **Reynolds stresses**, which are the momentum carried about by the eddies, and nothing in the averaged equations says what they are. Something has to be assumed. That assumption is a **turbulence model**.

The commonest assumption is that eddies behave like extra viscosity, an **eddy viscosity** hundreds or thousands of times the real one, which the model computes from one or two extra equations.

[Build: predict block `t7-p1`, gating `t7-cascade`. Prompt: "A stirred tank of fluid is turbulent. We swap the fluid for one with half the viscosity and stir just the same. The rate at which the turbulence turns motion into heat:" Options: "Halves: less friction" (common: "It seems obvious. Viscosity is what makes the heat, after all."); "Stays about the same" (ok: "Yes. The big eddies set how fast energy is fed down the cascade. With less viscosity the cascade simply runs further, to smaller eddies, before it is stopped."); "Doubles" ("No.")]

Surprise: The rate at which turbulence turns motion into heat does not depend on viscosity. Halve the viscosity and the cascade just continues to smaller eddies before it ends; the drain runs at the same rate, set by the big eddies alone.

And a warning that every CFD user should carry: a turbulence model is not derived from the laws of physics. Its constants were tuned on a handful of simple flows: a flat plate, a mixing layer, turbulence decaying behind a grid. In flows that resemble those it does well. In separation, strong curvature, rotation or transition, it can be confidently wrong.

**In the engine.**

- **Scales in a compressor passage.** Near the back of the compressor (about 800 K, 30 bar) with fluctuations of about 10 m/s and large eddies about 3 mm across, the smallest eddies are about 3 micrometres across, a thirtieth of the width of a hair, and live for about 3 microseconds.
- **Turbulence levels.** A few per cent of the mean speed in compressors. Ten to twenty per cent and more leaving the combustor, which is what mixes fuel and air in a few milliseconds, and what then makes life hard for the first turbine vanes by raising their heat load.
- **What industry uses.** For daily design: the one-equation Spalart-Allmaras model and the two-equation k-omega SST model. Both are eddy-viscosity models from the early 1990s.
- **What goes wrong.** Corner separations in compressors, transition on low-pressure turbine blades, tip-leakage mixing, film-cooling jets: all places where the loss prediction depends heavily on the model.

**The maths.**

1. *Before:* Split each quantity into a mean and a fluctuation. / \[ u = \bar u + u', \qquad \overline{u'} = 0 \quad\text{but}\quad \overline{u'v'} \ne 0 \] / *After:* Fluctuations average to zero. Their products do not. That is the whole difficulty.
2. *Before:* Average the momentum equation. / \[ \rho\,\bar u_j \frac{\partial \bar u_i}{\partial x_j} = -\frac{\partial \bar p}{\partial x_i} + \frac{\partial}{\partial x_j}\!\left(\mu \frac{\partial \bar u_i}{\partial x_j} - \rho\,\overline{u_i' u_j'}\right) \] / *After:* The last term is the Reynolds stress: six new unknowns and no new equations. This is the closure problem.
3. *Before:* The eddy-viscosity assumption (Boussinesq), written for a simple shear flow, and how the k-epsilon model builds the eddy viscosity. / \[ -\rho\,\overline{u'v'} = \mu_t \frac{\partial \bar u}{\partial y}, \qquad \mu_t = \rho\,C_\mu \frac{k^2}{\varepsilon}, \quad C_\mu = 0.09 \] / *After:* k is the kinetic energy of the fluctuations per kilogram, \(\varepsilon\) the rate at which it is being turned into heat. The model carries a transport equation for each.
4. *Before:* The rate of the energy drain is set by the large eddies: their energy \(u'^2\) divided by their turnover time \(L/u'\). / \[ \varepsilon \approx \frac{u'^3}{L} \] / *After:* No viscosity in it. That is the surprise, in symbols.
5. *Before:* The smallest eddies are those for which viscosity acts within one turnover. Only \(\nu\) and \(\varepsilon\) can matter (Kolmogorov, 1941). / \[ \eta = \left(\frac{\nu^3}{\varepsilon}\right)^{1/4}, \qquad \tau_\eta = \left(\frac{\nu}{\varepsilon}\right)^{1/2}, \qquad \frac{L}{\eta} \approx Re_L^{3/4} \] / *After:* The ratio of largest to smallest grows as the three-quarter power of the Reynolds number \(Re_L = u' L/\nu\).
6. *Before:* Between the large and the small, the energy at each wavenumber \(\kappa\) (one over size) follows a universal law. / \[ E(\kappa) = C\,\varepsilon^{2/3}\,\kappa^{-5/3}, \qquad C \approx 1.5 \] / *After:* Kolmogorov's five-thirds law, confirmed in tidal channels, wind tunnels and jet engines alike.
7. *Before:* Close to a wall, speeds scale with the friction velocity \(u_\tau = \sqrt{\tau_w/\rho}\) and distances with \(\nu/u_\tau\). In those "plus" units every turbulent boundary layer looks the same. / \[ u^+ = y^+ \ \ (y^+ < 5), \qquad u^+ = \frac{1}{\kappa}\ln y^+ + B \ \ (y^+ > 30), \qquad \kappa \approx 0.41,\ B \approx 5.0 \] / *After:* The law of the wall. It tells a CFD user where the first mesh point must sit: at \(y^+ \approx 1\) to resolve the layer, or at 30 to 300 to bridge it with a wall function.

Worked example (the smallest eddy in a compressor). \(T = 800\) K, \(p = 3\) MPa, so \(\nu = 2.8\times10^{-6}\) m²/s; \(u' = 10\) m/s, \(L = 3\) mm. Working: \(\varepsilon = 10^3/0.003 = 3.3\times10^5\) W/kg; \(\eta = (\nu^3/\varepsilon)^{1/4}\); \(Re_L = 10 \times 0.003/2.8\times10^{-6} = 10{,}800\). **Answer: \(\eta = 2.8\) micrometres, lifetime 2.9 microseconds, \(L/\eta \approx 1{,}060\).** Resolving every eddy in one blade passage (about 2,000 such cubes) would need of order \(10^{12}\) cells.

Worked example (where to put the first mesh point). Sea-level air at 100 m/s over a plate, \(c_f = 0.00254\) (from `t6`). Working: \(u_\tau = 100\sqrt{0.00254/2} = 3.56\) m/s; one wall unit is \(\nu/u_\tau = 1.46\times10^{-5}/3.56\). **Answer: \(y^+ = 1\) is 4.1 micrometres from the wall.**

**Try it.**

`t7-cascade` (P0) **The energy cascade.** Layout `.w-stack`.
- Shows, top: a square "window on the turbulence": a slowly churning field of eddies (from `TF.C.turbField`, see below) containing every size from the window width down to the current smallest eddy. Bottom: the energy spectrum on log-log axes, \(E(\kappa)\) against \(\kappa L\), with three labelled regions: "big eddies: energy goes in here", "cascade: slope -5/3" (a reference line of that slope is drawn), "viscosity wins: energy leaves as heat".
- Controls: `Reynolds number` \(Re_L\) from \(10^2\) to \(10^6\) (log); button `Halve the viscosity` (doubles \(Re_L\) and flashes the dissipation readout, which does not change); a draggable `cut-off` handle on the wavenumber axis (Advanced): everything to its right is hatched "modelled", the field above is low-pass filtered at that scale, and a readout gives the percentage of energy to its left.
- Physics: Pope's model spectrum, non-dimensional with \(L = 1\), \(\varepsilon = 1\), \(\eta = Re_L^{-3/4}\): \(E(\kappa) = C\,\kappa^{-5/3} f_L(\kappa)\,f_\eta(\kappa\eta)\), \(f_L = \big(\kappa/\sqrt{\kappa^2 + c_L}\big)^{5/3 + 2}\), \(f_\eta = \exp\!\big(-\beta\,\{[(\kappa\eta)^4 + c_\eta^4]^{1/4} - c_\eta\}\big)\), with \(C = 1.5\), \(c_L = 6.78\), \(c_\eta = 0.40\), \(\beta = 5.2\). Energy fractions by numerical integration on a log grid (2,000 points from \(10^{-2}\) to \(10^{8}\)).
- `TF.C.turbField(canvas, { kMin, kMax, slope, seed })` (in `_shared-c.js`, also used by `t14`): a 192 x 192 scalar field built once as the sum of 6 to 9 octaves of smooth value noise, octave j having wavenumber \(2^j k_\text{min}\) and amplitude proportional to \((2^j)^{-1/3}\) (velocity amplitudes for a -5/3 energy spectrum), each octave drifting at its own velocity so the picture churns; octaves above `kMax` are omitted. Drawn with a blue-to-white-to-orange map. Redrawn at 20 frames per second at most, through `ctx.anim`.
- Readouts: \(L/\eta = Re_L^{3/4}\); "sizes in the cascade" (octaves, \(\log_2(L/\eta)\)); dissipation rate (always 1.00 in these units); energy to the left of the cut-off; cells to resolve everything, \((L/\eta)^3\).
- Check values: at \(Re_L = 10^5\), 80% of the energy lies below \(\kappa L \approx 35\) and 90% below about 92; \(L/\eta = 5{,}623\).
- Notice: raising the Reynolds number does not change the left of the spectrum at all, it only extends the right; most of the energy is in the largest few sizes; most of the cost of resolving everything is in the smallest.

`t7-wall` (P1) **Where does the first mesh point go?** Layout `.w-split`. A semi-log plot of \(u^+\) against \(y^+\) from 0.1 to 10,000 using `TF.bl.uplus` (Spalding's formula), with the two asymptotes dashed and three bands shaded and named: viscous sublayer (under 5), buffer layer (5 to 30), log layer (over 30). A draggable "first cell" marker reports: "wall-resolved" (\(y^+ \le 1\), `--good`), "wall function" (30 to 300, `--good`), or "no-man's-land: neither approach is valid here" (`--warn`). Inputs: free-stream speed, \(c_f\), fluid; output: the physical height of the marker in micrometres. Check: 100 m/s, \(c_f\) 0.00254, sea-level air, \(y^+ = 1\) gives 4.1 micrometres; `uplus(1000)` = 21.85.

`t7-signal` (P1) **Average a turbulent signal.** Layout `.w-stack`. A synthetic hot-wire trace \(u(t)\) (mean plus 40 sinusoids with random phases and amplitudes following the five-thirds law) and a second trace \(v(t)\) partly anti-correlated with it. Slider: averaging window. Shows the running mean settling, and a scatter plot of \(u'\) against \(v'\) whose tilt is the Reynolds shear stress; toggle `Shear off` removes the correlation and the cloud becomes round. Readout: \(\overline{u'v'}\).

**Go deeper.**

- *Graduate.* The Spalart-Allmaras model carries one equation for a modified eddy viscosity; k-omega SST blends k-omega near walls with k-epsilon outside and limits the shear stress in adverse pressure gradients. Reynolds-stress models carry all six stresses and handle curvature and rotation better, at a price in robustness.
- *Graduate.* Transition models (for example the gamma-Re-theta model of Langtry and Menter) bolt an intermittency equation onto SST; they are correlations, not physics.
- *PhD.* Kolmogorov's 1941 picture is not exact: dissipation is spotty (intermittency), and the exponents drift from the simple predictions. Whether a universal small-scale state exists is still argued about.
- *PhD.* Machine-learnt corrections to RANS closures, trained on DNS and LES data, are a fast-moving field; so are the questions of whether they generalise.
- References: S. B. Pope, *Turbulent Flows* (2000), ch. 3 to 7, 10 and 11. H. Tennekes and J. L. Lumley, *A First Course in Turbulence* (1972) (the best book on the scaling arguments used above). P. A. Davidson, *Turbulence: An Introduction for Scientists and Engineers*, 2nd ed. (2015). D. C. Wilcox, *Turbulence Modeling for CFD*, 3rd ed. (2006). P. R. Spalart and S. R. Allmaras, "A one-equation turbulence model for aerodynamic flows", AIAA Paper 92-0439 (1992). F. R. Menter, "Two-equation eddy-viscosity turbulence models for engineering applications", *AIAA Journal* 32 (1994) 1598-1605. B. E. Launder and D. B. Spalding, "The numerical computation of turbulent flows", *Computer Methods in Applied Mechanics and Engineering* 3 (1974) 269-289. P. R. Spalart, "Strategies for turbulence modelling and simulations", *Int. J. Heat and Fluid Flow* 21 (2000) 252-263. P. G. Tucker, "Trends in turbomachinery turbulence treatments", *Progress in Aerospace Sciences* 63 (2013) 1-32. K. Duraisamy, G. Iaccarino and H. Xiao, "Turbulence modeling in the age of data", *Annual Review of Fluid Mechanics* 51 (2019) 357-377.

**Check yourself.**

1. (Beginner) In turbulence, energy mostly travels: from small eddies up to big ones "In three-dimensional turbulence it goes the other way." / **from big eddies down to small ones, and finally into heat** ✓ "The cascade." / straight from the main flow into heat "Viscosity can only grip the smallest eddies."
2. (Advanced) Averaging the flow equations leaves extra unknown terms because: computers round off numbers "Nothing to do with it." / **the average of a product of fluctuations is not zero** ✓ "\(\overline{u'v'}\) survives the averaging and has no equation of its own." / viscosity changes with temperature "True, but not the source of the closure problem."
3. (Graduate, numeric) For a turbulent flow with \(Re_L = 10{,}000\), roughly how many times larger are the biggest eddies than the smallest? **1000** (tol 5%). Working: \(Re_L^{3/4} = 10^{3}\).
4. (Graduate, numeric) Air (\(\nu = 1.5\times10^{-5}\) m²/s) is turbulent with a dissipation rate of 100 W/kg. What is the Kolmogorov length, in millimetres? **0.076** (tol 5%). Working: \((\nu^3/\varepsilon)^{1/4} = (3.375\times10^{-17})^{1/4}\) m.
5. (Graduate) Where is an eddy-viscosity RANS model most trustworthy? **An attached boundary layer on a smooth blade near its design point** ✓ "That is the kind of flow it was tuned on." / A large separated corner flow in a compressor near stall "Separation is where these models are weakest." / Laminar-to-turbulent transition on a low-pressure turbine blade "A plain turbulence model has no transition physics at all."

---

### 7.14 `t14` · High-fidelity CFD: LES & DNS

Chapter 5 · PhD / research · Builder C · 50 min · `everyday: { felt: 'A long-exposure photo of a waterfall against a slow-motion film of it', know: 'The same thing can be captured as an average blur or frame by frame' }`

**Stage.** Scene `plate`, `{ U:40, L:1, trip:'turbulent', yScale:30, overlay:'eddies', resolve:'les', cut:0.2 }`, pose `wall`. Dock: segmented `RANS` / `LES` / `DNS` (`resolve`), `Filter size` (`cut`, 0.02 to 1 of the layer thickness; enabled for LES) and toggle `Show the mesh` (`overlay:'mesh'` superimposed: the mesh lines are spaced by the filter size, and bunch towards the wall for DNS and wall-resolved LES). A cost readout in the dock shows grid points relative to DNS. Beats: `engine` is `{ scene:'engine', params:{ focus:'lpt' } }`.

**Hook.** Photograph a waterfall with a long exposure and you get a smooth silk veil. Film it on a phone and you see surging sheets of water. Film it at ten thousand frames a second and you see every droplet. Same waterfall, three pictures, and three very different amounts of film. In CFD those three pictures are called RANS, LES and DNS.

**Intuition.**

- **DNS**, direct numerical simulation: make the mesh and the time step fine enough to capture the smallest eddy (`t7`), and simply solve the equations of motion. No turbulence model at all. The cost explodes with Reynolds number.
- **LES**, large-eddy simulation: capture the large eddies, which carry most of the energy, do most of the mixing and depend on the shape of the machine. Model only the small ones, which are more alike from flow to flow and so easier to model. A mathematical **filter** of width \(\Delta\) (in practice, the mesh) draws the line.
- **RANS**: model all of the turbulence; compute only the average (`t7`).

Like: Filming turbulence frame by frame in ultra-high definition, where RANS gives you a blurry average.

The trouble is the wall. In the middle of a flow the big eddies are big. Close to a wall, the eddies that carry the energy are themselves tiny, because their size is set by their distance from the wall. So an LES that truly resolves the near-wall eddies ("wall-resolved") costs almost as much as DNS at flight Reynolds numbers. The way out is to model the thin inner layer and resolve only the outer part ("wall-modelled LES"), or to hand the whole boundary layer to RANS and use LES only away from walls (hybrid methods such as detached-eddy simulation).

[Build: predict block `t14-p1`, gating `t14-cost`. Prompt: "An engine part runs at ten times the Reynolds number of the one you just simulated by DNS. The number of grid points you need goes up by about:" Options: "10 times" ("If only."); "100 times" (common: "A natural guess, and still far too kind."); "More than 400 times" (ok: "About 440 for a boundary layer, and the number of time steps rises too. The work goes up by a factor in the thousands.")]

Surprise: DNS contains no turbulence model, no tuning and no empirical constants. It is Newton's second law on a fine enough mesh. We have had the exact equations since 1845. The whole of turbulence modelling exists only because we cannot afford the arithmetic.

A second one: the first engine component to get the full DNS treatment was not the violent, glowing high-pressure turbine. It was the low-pressure turbine at the back, the coolest and gentlest stage, because its Reynolds number (about 100,000) is low enough to afford, and because the transition and separation that happen there are exactly what RANS cannot predict.

And a third, to remember whenever someone shows you a mesh-refined RANS result: refining a RANS mesh converges to the turbulence model's answer, not to reality. Refining an LES converges to DNS.

**In the engine: the state of the art.**

- **Cost exponents.** For turbulence away from walls, grid points for DNS scale as \(Re^{9/4}\) and total work as about \(Re^3\). For a boundary layer (Choi and Moin, 2012): DNS \(\propto Re^{37/14}\), wall-resolved LES \(\propto Re^{13/7}\), wall-modelled LES \(\propto Re\).
- **Where each is used today.** RANS: every design iteration. LES: combustors (routinely, because the mixing is dominated by large eddies), jet noise, and increasingly turbine cooling and off-design compressors. DNS: single low-pressure turbine blades and high-pressure turbine vanes at reduced Reynolds number, with hundreds of millions to billions of points, as numerical experiments that teach us what the models get wrong.
- **The frontier.** Simulations of a fan, compressor and combustor together by LES have been demonstrated on a small engine with about two billion cells. NASA's *CFD Vision 2030* study names wall-modelled LES of a complete engine as a grand challenge.
- **A sobering sum.** Resolving just the boundary layers of one fan blade at cruise by wall-resolved LES needs about four billion cells (worked below).

**The maths.**

1. *Before:* DNS must span from the largest eddy L to the Kolmogorov size \(\eta\) in each direction, and its time step must follow the smallest eddies. / \[ N_\text{points} \approx \left(\frac{L}{\eta}\right)^3 = Re_L^{9/4}, \qquad \text{work} \propto Re_L^{3} \] / *After:* Ten times the Reynolds number: 178 times the points and about a thousand times the work.
2. *Before:* LES solves for a filtered velocity. Filtering the momentum equation leaves a term for the effect of the eddies smaller than the filter. / \[ \tilde u_i = \int G(\mathbf{x} - \mathbf{x}'; \Delta)\,u_i(\mathbf{x}')\,d\mathbf{x}', \qquad \tau_{ij}^\text{sgs} = \widetilde{u_i u_j} - \tilde u_i \tilde u_j \] / *After:* The same closure problem as RANS, but for a much smaller, more universal part of the motion.
3. *Before:* The oldest subgrid model (Smagorinsky, 1963, invented for weather prediction) is an eddy viscosity built from the filter width and the resolved strain rate. / \[ \nu_\text{sgs} = (C_s \Delta)^2\,|\tilde S|, \qquad C_s \approx 0.1 \text{ to } 0.2 \] / *After:* Its job is to drain energy from the smallest resolved eddies at the right rate. The dynamic procedure (Germano, 1991) computes \(C_s\) from the resolved field itself; the WALE model fixes its behaviour near walls.
4. *Before:* Mesh spacing rules, in wall units (`t7`): streamwise, spanwise, and first point off the wall. / \[ \text{DNS: } \Delta x^+ \approx 10,\ \Delta z^+ \approx 5,\ y_1^+ < 1 \qquad \text{wall-resolved LES: } \Delta x^+ \approx 50\text{-}100,\ \Delta z^+ \approx 15\text{-}30,\ y_1^+ < 1 \] / *After:* Wall-modelled LES instead uses about 20 to 50 cells across the boundary-layer thickness, whatever the Reynolds number. That independence is what makes it affordable.
5. *Before:* A quality check (Pope): an LES should resolve most of the turbulent kinetic energy. / \[ \frac{k_\text{resolved}}{k_\text{resolved} + k_\text{sgs}} \ge 0.8 \] / *After:* Below that, the model is doing the work, and you have an expensive RANS.

Worked example (ten times the Reynolds number). Working: \(10^{9/4} = 178\) for free turbulence; \(10^{37/14} = 439\) for a boundary layer; \(10^{13/7} = 72\) for wall-resolved LES; 10 for wall-modelled LES. **Answer: 178, 439, 72 and 10.**

Worked example (one fan blade). Cruise: chord 0.3 m, span 0.7 m, 350 m/s, \(\nu = 3.9\times10^{-5}\) m²/s, \(c_f \approx 0.003\). Working: \(u_\tau = 350\sqrt{0.0015} = 13.6\) m/s; one wall unit is \(\nu/u_\tau = 2.9\) micrometres. Wall-resolved LES at \(\Delta x^+ = 60\), \(\Delta z^+ = 20\): cells 0.17 mm by 0.058 mm on the surface, so \((0.3/0.00017) \times (0.7/0.000058) = 21\) million surface cells per side; two sides; about 100 layers through the boundary layer. **Answer: about 4 billion cells, for one blade.**

**Try it.**

`t14-res` (P0) **Three cameras on one flow.** Layout `.w-stack`.
- Shows: three panes side by side, labelled `RANS: the long exposure`, `LES: the phone video`, `DNS: every droplet` (on `phone`, one pane at a time behind a segmented switch, with the other two as thumbnails). Each shows the same turbulent mixing layer from `TF.C.turbField` superimposed on a smooth mean profile: DNS with every octave up to the Kolmogorov cut-off for the chosen Reynolds number; LES with octaves up to the filter cut-off; RANS with none (the smooth mean only, steady). Toggle `Show the mesh` overlays a square grid on each pane at its own resolution (RANS coarse and stretched; LES at the filter size; DNS at the Kolmogorov size, drawn as a fine tint when the lines would be closer than 2 px, with the label "mesh too fine to draw").
- Under the panes: a `probe` the learner drags to a point in the flow. Three short time traces of velocity at that point, one per method, on a shared axis: RANS a flat line, LES the large swings, DNS the swings plus fine fuzz. Beside them the spectrum from `t7-cascade` with the part each method resolves shaded.
- Controls: `Reynolds number` \(10^3\) to \(10^5\) (log); `LES filter size` (\(\Delta/L\) from 0.01 to 0.5, log); probe position.
- Physics: energy resolved by the LES from the model spectrum of `t7` integrated up to \(\kappa_c = \pi/\Delta\); relative grid points (DNS = 1): \((\kappa_c\,\eta)^3\) with \(\eta = L\,Re_L^{-3/4}\) (capped at 1); relative work: \((\kappa_c\,\eta)^4\).
- Readouts per pane: fraction of turbulent energy captured (RANS 0%, DNS 100%), grid points and work relative to DNS, and for LES a quality tag from Pope's criterion: `Good LES` (80% or more, `--good`), or `Under-resolved: the model is doing the work` (`--warn`).
- Inline prediction: "At a Reynolds number of 100,000, an LES that captures 80% of the energy costs, compared with DNS:" about half / about a hundredth / **less than a millionth** ("Away from walls, most of the energy is in the big eddies and most of the cost is in the small ones. This is the whole case for LES.")
- Check values: \(Re_L = 10^5\), 80% resolved needs \(\kappa_c L \approx 35\), against \(1/\eta = 5{,}623\): relative work about \(1.5\times10^{-9}\).
- Notice: all three share the same mean, and the RANS line passes through the middle of the other two traces; the LES trace misses only the fuzz; shrinking the filter adds cost far faster than it adds energy.
- Caption: "The pictures are synthetic turbulence with the correct spectrum, not a simulation. The cost and energy numbers are computed from the spectrum. Near walls the saving is much smaller: see the next widget."

`t14-cost` (P0) **What can we afford?** Layout `.w-split`.
- Shows: a log-log plot of grid points against Reynolds number (\(10^4\) to \(10^9\)) for a boundary layer, with four lines labelled at their ends: `DNS` (slope 37/14), `Wall-resolved LES` (13/7), `Wall-modelled LES` (about 1), `RANS` (nearly flat). Horizontal bands for what machines can hold: `laptop` (\(10^7\) points), `university cluster` (\(10^9\)), `largest supercomputers` (\(10^{11}\) to \(10^{12}\)). Landmark chips on the Reynolds axis: low-pressure turbine blade (\(10^5\)), compressor blade and high-pressure turbine vane (\(10^6\)), fan blade (\(3\times10^6\)), airliner wing (\(5\times10^7\)). A draggable marker reads off the four point counts at any Reynolds number.
- Physics (Choi and Moin's flat-plate estimates, spanwise extent equal to length, transition at \(Re_{x0} = 5\times10^5\)): \(N_\text{DNS} = 1.53\times10^{-4}\,Re^{37/14}\,[1 - (Re_{x0}/Re)^{23/14}]\); \(N_\text{wr} = 0.021\,Re^{13/7}\,[1 - (Re_{x0}/Re)^{6/7}]\); \(N_\text{wm} = 54.7\,n\,Re^{2/7}\,[(Re/Re_{x0})^{6/7} - 1]\) with \(n = 2{,}500\) points per boundary-layer-thickness cube; below \(Re = 6\times10^5\) hold each line at its value there, drawn dashed. RANS: \(N = 10^6\,(1 + 0.3\log_{10}(Re/10^5))\), labelled "typical practice". [Build: the exponents are the established result and must be exact. The coefficients were written from memory of the paper; check them against Choi and Moin (2012) if you can reach it, and in any case label the plot "order of magnitude". Anchor values to reproduce: at \(Re = 10^6\): DNS about \(7\times10^{11}\), wall-resolved about \(1.3\times10^{9}\), wall-modelled about \(6\times10^{6}\). At \(10^7\): about \(5\times10^{14}\), \(2\times10^{11}\), \(1.6\times10^{8}\).]
- Readouts at the marker: the four counts, and for each the smallest machine band that can hold it.
- Notice: the low-pressure turbine sits where DNS just fits on the largest machines of the last decade, which is why it came first; at fan-blade Reynolds numbers only wall-modelled LES is within reach; each line's slope is its future, since machines grow by a fixed factor per decade.

**Go deeper.** (All PhD level.)

- **Numerics matter more than the subgrid model.** LES needs schemes that do not damp the resolved eddies: high-order, low-dissipation, kinetic-energy-preserving. Much current work uses discontinuous Galerkin, flux reconstruction or compact finite differences on GPUs, and "implicit LES" lets the scheme's own dissipation stand in for the model.
- **Inflow.** A scale-resolving simulation must be fed realistic unsteady turbulence at its inlet (synthetic-eddy methods, recycling, or an upstream precursor). In a turbine the wakes and combustor turbulence at inlet change the answer as much as the model does.
- **Wall models** assume an equilibrium inner layer; they struggle with separation and transition, which are precisely why one wanted LES. Non-equilibrium wall models are an open problem.
- **Statistics.** A DNS is an experiment: its averages need long sampling times and carry statistical uncertainty that must be reported.
- **Open questions for a thesis**: transition under realistic disturbances; roughness from in-service damage; film-cooling mixing; combustor and turbine interaction; tip-leakage and corner separation near stall; using DNS data to repair RANS closures.
- References: S. B. Pope, *Turbulent Flows*, ch. 9 and 13; and "Ten questions concerning the large-eddy simulation of turbulent flows", *New Journal of Physics* 6 (2004) 35. P. Sagaut, *Large Eddy Simulation for Incompressible Flows*, 3rd ed. (2006). P. Moin and K. Mahesh, "Direct numerical simulation: a tool in turbulence research", *Annual Review of Fluid Mechanics* 30 (1998) 539-578. H. Choi and P. Moin, "Grid-point requirements for large eddy simulation: Chapman's estimates revisited", *Physics of Fluids* 24 (2012) 011702. D. R. Chapman, "Computational aerodynamics development and outlook", *AIAA Journal* 17 (1979) 1293-1313. J. Smagorinsky, "General circulation experiments with the primitive equations", *Monthly Weather Review* 91 (1963) 99-164. M. Germano, U. Piomelli, P. Moin and W. H. Cabot, "A dynamic subgrid-scale eddy viscosity model", *Physics of Fluids A* 3 (1991) 1760-1765. F. Nicoud and F. Ducros, "Subgrid-scale stress modelling based on the square of the velocity gradient tensor", *Flow, Turbulence and Combustion* 62 (1999) 183-200. P. R. Spalart, "Detached-eddy simulation", *Annual Review of Fluid Mechanics* 41 (2009) 181-202. J. Larsson, S. Kawai, J. Bodart and I. Bermejo-Moreno, "Large eddy simulation with modeled wall-stress: recent progress and future directions", *Mechanical Engineering Reviews* 3 (2016). J. C. Tyacke and P. G. Tucker, "Future use of large eddy simulation in aero-engines", *ASME J. Turbomachinery* 137 (2015) 081005. R. D. Sandberg, V. Michelassi, R. Pichler, L. Chen and R. Johnstone, "Compressible direct numerical simulation of low-pressure turbines, Part I: methodology", *ASME J. Turbomachinery* 137 (2015) 051011. A. P. S. Wheeler, R. D. Sandberg, N. D. Sandham, R. Pichler, V. Michelassi and G. Laskowski, "Direct numerical simulations of a high-pressure turbine vane", *ASME J. Turbomachinery* 138 (2016) 071003. R. D. Sandberg and V. Michelassi, "Fluid dynamics of axial turbomachinery: blade- and stage-level simulations and models", *Annual Review of Fluid Mechanics* 54 (2022) 255-285. J. Slotnick et al., *CFD Vision 2030 Study: A Path to Revolutionary Computational Aerosciences*, NASA/CR-2014-218178 (2014). C. Pérez Arroyo et al., "Towards the large-eddy simulation of a full engine: integration of a 360 azimuthal degrees fan, compressor and combustion chamber", *Journal of the Global Power and Propulsion Society* (2021).

**Check yourself.**

1. (Advanced) Which approach uses no turbulence model at all? RANS "It models all of the turbulence." / LES "It models the eddies smaller than the filter." / **DNS** ✓ "Everything is resolved; nothing is left to model."
2. (Graduate) In an LES, the part of the turbulence that is modelled is: the largest eddies "Those are computed; they depend on the geometry." / **the eddies smaller than the filter (roughly, the mesh)** ✓ "They are more universal, so a simple model serves." / all of it "That is RANS."
3. (PhD, numeric) For turbulence away from walls, by what factor does the number of DNS grid points grow when the Reynolds number rises tenfold? **178** (tol 3%). Working: \(10^{9/4}\).
4. (PhD) Why does wall-resolved LES cost nearly as much as DNS at high Reynolds number? Subgrid models are slow to evaluate "They are cheap." / **Near a wall the energy-carrying eddies are themselves tiny, scaling with the viscous length** ✓ "Resolving them means a mesh that is almost DNS-fine near every surface." / Walls need smaller time steps only "The mesh count is the main cost."
5. (PhD) You refine a RANS mesh again and again until the answer stops changing. That answer is: the true flow "Only if the turbulence model happens to be right for this flow." / **the turbulence model's prediction, free of mesh error** ✓ "Verification, not validation. An LES refined the same way would approach DNS." / a DNS "RANS never resolves eddies, however fine the mesh."


---

## 8. Exercises

The page teaches intuition; the exercises make the learner build the tools. Everything here lives in `modules/02-thermofluids/exercises/`. The lesson copy already points at these by number, so **the numbers and file names below are binding**.

### 8.1 Files, owners, formats

```
exercises/
  README.md                         index: what each exercise is, time, level, what to install      B
  make_notebooks.py                 turns src/*.py (percent format) into .ipynb, stdlib only        B
  check_all.py                      runs every solution script headless and asserts its check values  B
  src/                              the source of truth, plain Python with "# %%" cell markers
  00-kitchen-table.md               seven experiments, no computer                                  B
  01-gas-properties.ipynb           t3, t1      NASA polynomials, then Cantera                      B
  02-isentropic-tables.ipynb        t8          rebuild NACA 1135, choking, mass-flow function      C
  03-shocks-and-nozzle.ipynb        t9, t8      normal/oblique shock, C-D nozzle solver, shock diamonds   C
  04-fanno-rayleigh.ipynb           t10         duct with friction, duct with heat, combustor loss  C
  05-nozzle-cfd.ipynb               t12         the page's quasi-1D solver in NumPy, grid study, GCI     C
  06-su2-openfoam-nozzle.md         t12, t7, t14  guided case in real CFD codes                     C
  07-exergy-audit.ipynb             t13, t2     the loss waterfall, then with variable properties   B
  08-boundary-layer-thwaites.ipynb  t6, t11     Blasius, Thwaites, where separation starts (P1)     C
  solutions/NN-*-solution.ipynb     one per notebook, fully worked                                  same owner
  cases/su2/  cases/openfoam/       config and mesh-generation scripts for exercise 06              C
```

Rules for every notebook:

1. **Dependencies:** Python 3.9+, `numpy`, `matplotlib`. Cantera is used only in clearly marked optional cells in 01 and 07 (`pip install cantera`), and each such cell prints a friendly message and carries on if the import fails. No SciPy: root-finding is written by hand (bisection, 12 lines) because writing it is part of the lesson.
2. **Shape of an exercise:** a two-sentence "why this matters in an engine", then 4 to 7 tasks. Each task has: a plain-words goal, a code cell with a function signature and `# your code here`, a `check(...)` cell that compares against a stated number and prints `Correct` or a hint that says which way the answer is off, and a folded `<details><summary>Hint</summary>` block. The last task is always open-ended ("now change X and explain what you see").
3. **Solutions are hidden until asked** (root README rule): the task notebooks contain no answers beyond the check numbers. Each ends with a link to its file in `solutions/`. The solution notebook repeats the task, then shows the code, the plot and three or four sentences in the teacher's voice on what the result means.
4. **Same look as the page.** `exercises/src/_style.py` (B writes, C imports) sets Matplotlib to the course palette: cold `#3b82f6`, hot `#ff4f00`, metal `#8a8f98`, the temperature ramp from section 3 as a colormap named `breath`, 14 pt minimum text, no top or right spines. It offers `style(dark=False)`.
5. **Same numbers as the page.** Every check value below is also in section 9.2, so page and notebooks cannot drift apart. `check_all.py` must pass before the module ships.
6. Each notebook's first cell says the level (Intermediate to PhD) and the time (30 to 90 minutes), and links back to the concept: `../index.html#t8`.

`exercises/README.md` copy (opening lines, final): "You have played with the Rig. Now build it. These notebooks walk you from four lines of Python to a working nozzle CFD code, then hand you the real tools the industry uses. Do them in order or jump to the one your lesson pointed at. Every one has a worked solution; try for ten honest minutes before you open it."

### 8.2 `00-kitchen-table.md` (owner B)

Seven experiments, each with: what you need, what to do, **predict first**, what you should see, why, and the concept link. Final copy for the "why" lines:

| # | Experiment | Predict | Why (final copy) | Concept |
|---|---|---|---|---|
| 1 | Hold two sheets of paper a hand-width apart and blow between them. | Do they fly apart or come together? | "They come together. The fast air between them has lower pressure than the still air outside, and the room pushes them in." | t4 |
| 2 | Hang a spoon by its handle and bring its curved back into a stream of tap water. | Is it pushed away or pulled in? | "Pulled in, hard. The water follows the curve and is turned; turning the water one way pushes the spoon the other. That is lift, and it is how every blade in an engine works." | t11, t5 |
| 3 | Pump a bicycle tyre fast and feel the pump's base. Then let air out of the valve onto your hand. | Which is warm, which is cold? | "You did work on the air and it warmed. The escaping air did work pushing the room aside and it cooled. Same law, both directions." | t1 |
| 4 | Stretch a wide rubber band quickly and touch it to your lip. Hold it stretched for ten seconds, let it relax quickly, touch again. | Warm or cool each time? | "Warm when stretched, cool when released. Stretching lines the rubber's chain molecules up, which lowers their entropy, and the heat has to go somewhere." | t2 |
| 5 | Run a tap onto a flat plate or the bottom of the sink. | Where does the thin fast sheet end? | "The smooth disc of thin, fast water ends in a sudden ring where the water jumps up and slows. That ring is water's version of a shock wave: fast and shallow cannot become slow and deep gently." | t9 |
| 6 | Open a tap slowly from a dribble to full. | When does the glassy stream turn rough? | "The glassy stream is laminar. The rough white one is turbulent. Nothing changed but speed: you crossed a Reynolds number." | t6, t7 |
| 7 | Put one drop of milk in still tea and watch for 30 seconds. Then one drop in tea you have just stirred. | How long to mix in each? | "Still: minutes. Stirred: about one second. Molecules alone mix slowly; eddies stretch the milk into thin sheets first. A combustor has about five thousandths of a second to do this with fuel." | t7 |

Safety notes (must appear at the top of the file): use a hand pump only, never an air compressor line; do not point any pressurised can at skin or eyes or empty one indoors; keep water away from sockets; an adult should be present for younger learners. No experiment uses flame, and none may be added that does.

### 8.3 Notebooks: tasks and check values

**01 Gas properties (B; t3, t1).** Tasks: (1) type in the seven NASA coefficients for N2 and O2 (given in the notebook, the same GRI-Mech 3.0 values as `TF.nasa`) and write `cp_R(T)`; (2) mix to air (mole fractions 0.79, 0.21, molar mass 28.85) and plot cp and γ from 200 to 2200 K; (3) integrate to get `h(T)` and compare the enthalpy rise from 288.15 K to 1700 K with the constant-cp answer; (4) write `s0(T)` and find the temperature after an ideal compression of pressure ratio 40 from 288.15 K by solving \(s^0(T_2) - s^0(T_1) = R \ln 40\), compared with the γ = 1.4 answer; (5) optional Cantera: reproduce task 2 with `ct.Solution('gri30.yaml')`, then burn kerosene surrogate lean and read the products' cp. Checks: cp 1003.3, 1142.5, 1228.5 J/kg·K at 300, 1000, 1700 K (tol 0.2%); γ 1.4008, 1.3356, 1.3049; enthalpy rise 1591.2 kJ/kg against 1418.9 kJ/kg (10.8% low). For task 4 the notebook states the γ = 1.4 value 826.7 K and asks only that the variable-property answer be lower, by between 20 and 50 K; the solution prints the number and explains why (cp rises, so the same entropy budget buys less temperature).

**02 Isentropic tables (C; t8).** Tasks: (1) write `T_ratio`, `p_ratio`, `rho_ratio`, `A_Astar`; (2) print the table from Mach 0 to 5 and compare against three lines of NACA 1135 quoted in the notebook; (3) invert `A_Astar` for both branches by bisection; (4) the mass-flow function, and size a turbine nozzle throat; (5) open: redo for γ = 1.33 and say what changes for hot gas. Checks: at Mach 2, T/T0 0.5556, p/p0 0.1278, A/A* 1.6875; area ratio 2 gives Mach 0.3059 and 2.1972; flow function at Mach 1 is 0.04041 for air and 0.03974 for γ 1.333, R 287.

**03 Shocks and the nozzle (C; t9, t8).** Tasks: (1) normal-shock relations; (2) θ-β-M solved for the weak branch, and the maximum turning angle; (3) the three critical back pressures of a nozzle and a function that, for any back pressure, returns the regime and the shock position; (4) inlet design: total-pressure recovery at Mach 2 for a pitot inlet, one ramp, two ramps; (5) shock diamonds: a supplied drawing of a jet has diamond spacing 1.6 exit diameters; estimate the jet Mach number and the nozzle pressure ratio; (6) open: find the best two-ramp angles by brute force. Checks: Mach 2 normal shock gives M2 0.5774, pressure x 4.5, total pressure x 0.7209; 10° wedge gives β 39.31°, M2 1.641, total pressure x 0.9846; maximum turn 22.97°; area ratio 2 critical pressures 0.9372, 0.5134, 0.0939; back pressure 0.75 puts the shock at area ratio 1.400 where Mach is 1.764; recovery 0.721 (pitot), 0.903 (one ramp at 16.25°), 0.957 (two ramps, 10.5° and 11°); diamonds give Mach 1.58 and pressure ratio 4.14. The diamond drawing is generated by the notebook itself (a Matplotlib schematic), so no photograph or licence is needed.

**04 Fanno and Rayleigh (C; t10).** Tasks: (1) Fanno functions and the choking length; (2) Rayleigh functions; (3) draw both lines on T-s through the same Mach 2 state and find where they cross again; (4) combustor pressure loss for a total-temperature ratio of 2.081 against inlet Mach number; (5) open: how fast can the afterburner's inlet flow be? Checks: 4fL*/D is 14.533, 1.0691, 0.3050 at Mach 0.2, 0.5, 2; Rayleigh T0/T0* is 0.1736 at Mach 0.2 and 0.6914 at 0.5; the second crossing is at Mach 0.5774 (the normal-shock state, and the solution makes a moment of it); loss is 7.78% at inlet Mach 0.3 and 0.19% at 0.05; the flow chokes thermally above inlet Mach 0.373.

**05 Nozzle CFD (C; t12).** The learner writes the page's solver. Tasks: (1) the nozzle area function and the exact solution from exercise 03; (2) conserved variables, the flux, the Rusanov interface flux; (3) the time loop with local time steps and the pressure source term; boundary conditions are given as a finished function with a paragraph explaining characteristics; (4) run 50 cells and overlay the exact solution; (5) grid study on 100, 200, 400 cells, observed order, Richardson extrapolation, GCI; (6) open: push the CFL number past 1 and describe exactly how it dies; then add van Albada reconstruction (signature supplied). Checks (first order, CFL 0.8, back pressure 0.6784): mass flow 0.70003, 0.69257, 0.68870; observed order 0.95; extrapolated 0.6845; GCI 0.76%; exact 0.6847; peak Mach on 100 cells 1.555 against the exact 2.07. Tolerance on solver outputs 0.5%, because a learner's convergence threshold may differ. The NumPy code in the solution must be a line-by-line port of `TF.q1d` so the two can be compared.

**06 SU2 and OpenFOAM nozzle (C; t12, t7, t14).** A guided markdown walk-through, not a notebook, because it runs outside Python. Parts: (A) install: SU2 binaries or `conda`, OpenFOAM from openfoam.com or the Docker image, with a "ten-minute smoke test" for each; (B) the same nozzle as exercise 05 as a 2D axisymmetric Euler case in SU2: `cases/su2/make_mesh.py` writes the `.su2` mesh directly from the area function (structured, 200 x 40, no external mesher), `nozzle.cfg` is supplied and explained line by line; compare the centreline Mach number with the learner's own 1D code; (C) turn on viscosity and SST: what changes at the wall and at the shock foot, and the y+ check; (D) the same case in OpenFOAM with `rhoCentralFoam` and a `blockMeshDict` written by `cases/openfoam/make_blockmesh.py`; (E) reading residuals honestly, and a three-mesh GCI on thrust; (F) reading list for the step to LES: what would have to change (3D, time-accurate, mesh by the numbers in `t14`), with no pretence that a laptop will do it. The file must say plainly which SU2 and OpenFOAM versions it was written against and that config keys drift between versions. **C must run parts B and D if the tools can be installed in the build environment; if not, the file's first lines must say "written from the documentation, not yet run end to end" and BUILD-NOTES.md must record it.** No untested claim of results.

**07 Exergy audit (B; t13, t2).** Tasks: (1) flow exergy function; (2) the cold-air-standard turbofan of `TF.cycle` station by station; (3) destruction in each component as \(T_0 \Delta s\) and the waterfall chart in the course style; (4) confirm the bars sum to the fuel exergy; (5) sweep pressure ratio and turbine entry temperature; (6) open, PhD: swap in the variable-property air from exercise 01 and report which bars move and by how much. Checks: defaults give inlet 0.8, fan 3.5, compressor 2.1, combustor 19.4, turbines 3.6, exhaust heat 17.7, jet 13.6, thrust 39.3 (each tol 0.1 absolute; sum 100.0 to 1e-6); pressure ratio 20 gives combustor 21.2 and thrust 35.4. Task 6 has no check number: the solution reports what it finds.

**08 Boundary layer by Thwaites (C; P1).** Tasks: Blasius thickness; Thwaites' integral for a linearly slowing free stream; find separation; trip it turbulent and see it survive. Checks: 1.10 mm at 30 m/s and 0.1 m; Howarth separation at x/L 0.1235 (accept 0.120 to 0.125; the classical exact value is 0.120).

### 8.4 Links from the page

Each concept may carry one more field in `TF.registerConcept`, an addition to 5.4: `exercise: [{ file, title, minutes }]` (an array, since some concepts point at two). Core renders it as the "Now build it" card at the end of the lesson: title, one line, time, and two buttons, `Open the notebook` (relative link to the `.ipynb`; on GitHub this renders) and `Download`. Mapping: t3 and t1 → 01; t8 → 02; t9 → 03; t10 → 04; t12 → 05 and 06; t7 and t14 → 06 (parts C and F); t13 and t2 → 07; t6 and t11 → 08; t4 and t5 → 00.

---

## 9. Acceptance tests

Nothing ships on "it should work". The build is accepted when 9.1 to 9.5 all pass and the evidence is in `BUILD-NOTES.md`.

### 9.1 Seen: the screenshot run

Two small additions to the contracts above exist only for testing, and A implements both: `TF.ready` (set to `true` by `TF.boot` once the sheet has rendered and the first stage frame has been drawn in either renderer) and `TF.stage.stats()` (returns `{ mode, tier, fps, frameMs, particles }`). Widget ids in the routes below are examples: use the ids section 7 assigns.

`tools/shots.py` (owner A; Playwright for Python, Chromium, headless; SwiftShader gives WebGL in most containers, and the `nogl` switch covers the flat stage either way). It serves the module folder on localhost, visits each route below, waits for `window.TF.ready === true` and two animation frames, saves a PNG to `shots/`, and **collects console errors and failed requests; any console error fails the run.** CDN requests (fonts, KaTeX CSS, three.js) may be blocked in the build container: the run records them as warnings, and the page must still be fully usable in that state (system fonts, MathML or pre-rendered maths without KaTeX CSS, flat stage). That blocked-CDN state is itself one of the required shots.

Viewports: `1280x800`, `820x900`, `390x844` (device scale factor 2 on the phone). Themes: dark and light (`&theme=`). Matrix (each row at 1280 and 390 in both themes; rows marked + also at 820 dark):

| # | Route | What the reviewer checks |
|---|---|---|
| 1 + | `#` first visit (`jet-tf-intro` cleared) | The question, the duct, one obvious action. Nothing else competes. |
| 2 | `#` after the opening (home) | Five chapters, 14 concepts, progress ring, "Start here" or "Continue". At most 15 items in view. |
| 3 + | `#t4` | Hook and analogy visible without scrolling at 1280; stage visible behind or above the sheet at 390. |
| 4 | `#t8/tryit` | Nozzle widget and stage agree (same Mach colours, same shock position). |
| 5 | `#t9/maths` | Maths renders, no overflow; long equations scroll inside their own box on the phone. |
| 6 | `#t2/quiz` with one wrong answer given | The why-wrong text shows; colours are not the only signal. |
| 7 | `#t12/tryit` after 300 iterations | Residual plot is falling; solution overlay present. |
| 8 | `#t13/tryit` | Waterfall labels do not collide at 390 (they switch to the list form). |
| 9 | `#t7/tryit`, `#t14/tryit` | Cascade toy and the cost chart are legible; log axes labelled in words. |
| 10 | `#t6&nogl`, `#t11&nogl` | Flat stage teaches the same thing. |
| 11 | `#t1&rm` | Reduced motion: no drifting particles, state changes cut, everything still operable. |
| 12 | Focus layer open on one widget (`#t10/tryit&focus=t10-lines`) | Widget fills the screen, close button reachable by thumb. |
| 13 | Each remaining concept at `#tN` (phone, dark) | One shot each so all 14 have been seen. |
| 14 | Level set to Beginner on `#t14`, PhD on `#t4` | Folding works both ways; nothing hidden without a "Show more". |

The reviewer (each builder for their concepts, A for the whole) **opens every image** and fixes: text under 14 px, clipped or overlapping labels, a control under 44 px on the phone, low contrast in light theme (orange on cream needs the darker accent token), a sheet that covers the grabbable part of the stage, anything that looks like a different product from the knowledge tree. The list of images reviewed and fixes made goes in `BUILD-NOTES.md`.

Interaction script (same tool, `--interact`): on `#t4` drag the throat grip by pointer and assert the speed readout changes; on `#t8/tryit` set back pressure to 0.75 and assert the readout "shock at area ratio" is within 0.01 of 1.400; press `Next` 13 times from `#t4` and assert the route order of 1.3; tick "I've got this" on `t4`, reload, assert it is still ticked and that `localStorage['jet-tree-learned']` is a JSON array containing `"t4"` **and still containing a foreign id seeded before the test** (`["f1","zz9"]`); tab through `#t4` and assert focus never lands on an invisible element; at 390 px assert `document.documentElement.scrollWidth <= 390` on every route.

### 9.2 Right: physics reference values

These were computed while writing the spec. `tools/selftest.js` asserts all of them against `src/gas.js`; widgets and exercises must show the same numbers. Relative tolerance 5e-4 unless stated.

| Group | Input | Expected |
|---|---|---|
| Isentropic | M 2 | T/T0 0.5556, p/p0 0.1278, A/A* 1.6875, ν 26.380° |
| Isentropic | A/A* 2 | M 0.3059 and 2.1972 |
| Flow function | M 1 | 0.04041 (γ 1.4), 0.03974 (γ 1.333), R 287 |
| Normal shock | M1 2 | M2 0.5774, p x 4.5, ρ x 2.6667, T x 1.6875, p0 x 0.7209 |
| Oblique | M 2, θ 10° | β 39.31°, M2 1.6405, p x 1.7066, p0 x 0.9846 |
| Oblique | M 2 | θmax 22.97° at β 64.67° |
| Prandtl-Meyer | M 2, turn 10° | M 2.385, p x 0.548, T x 0.842; νmax 130.45° |
| Inlets at M 2 | pitot; 1 ramp 16.25°; ramps 10.5° + 11° | recovery 0.7209; 0.903; 0.957 (tol 2e-3) |
| Nozzle AR 2 | critical back pressures | 0.9372, 0.5134, 0.0939 |
| Nozzle AR 2 | pb/p0 0.75 | shock at A/At 1.4003, M 1.7635 ahead, p0 x 0.8287, exit M 0.3803 |
| Nozzle AR 1.6875 | critical back pressures | 0.9088, 0.5751, 0.1278 |
| Fanno | 4fL*/D at M 0.2, 0.3, 0.5, 2, 3 | 14.533, 5.2993, 1.0691, 0.3050, 0.5222 |
| Rayleigh | T0/T0* at M 0.2, 0.25, 0.3, 0.5 | 0.1736, 0.2568, 0.3469, 0.6914; p0/p0* 1.2346 at 0.2 |
| Combustor | T0 x 2.081 | from M 0.3: exit M 0.52, p0 loss 7.78%; from M 0.05: 0.19%; chokes from M 0.373 |
| Fanno ∩ Rayleigh | through M 2 | second crossing M 0.5774, Δs 0.0935 cp |
| Air (NASA) | cp at 300, 1000, 1700 K | 1003.3, 1142.5, 1228.5 J/kg·K (tol 2e-3) |
| Air (NASA) | γ at same | 1.4008, 1.3356, 1.3049 |
| Air (NASA) | h(1700) - h(288.15) | 1591.2 kJ/kg (const cp 1004.5 gives 1418.9) |
| Products φ 0.4 | at 1873 K | cp 1310 J/kg·K, γ 1.281, a 830 m/s (tol 5e-3) |
| Compressor | PR 40, η 0.88, 288.15 K | T02s 826.7 K, T02 900.1 K, w 615.1 kJ/kg, Δs 86.06 J/kg·K |
| Pump, tank | to 4 bar from 288.15 K; 8 to 4 bar from 293.15 K | 435.6 K; 240.5 K |
| Two blocks | 600 K and 300 K, equal C = 1 kJ/K | 450 K, +117.8 J/K; reversible 424.3 K, 51.5 kJ of work |
| Boundary layer | Blasius 30 m/s, 0.1 m | δ99 1.10 mm (tol 2%) |
| Boundary layer | turbulent 100 m/s, 1 m | δ 15.9 mm, cf 0.00254 (tol 2%) |
| Thwaites | U = U0(1 - x/L) | separation x/L 0.1235 (tol 1%) |
| `TF.bl.march` | flat plate 100 m/s | transition x 0.075 m, δ(1 m) 15.2 mm (tol 3%) |
| `TF.bl.march` | adverse k 0.4; k 0.6 tripped | laminar separation 0.31 L; turbulent attached at 0.4, separates 0.757 L at 0.6 (tol 3%) |
| Log law | y+ 1000 | u+ 21.85 |
| Joukowski | e 0.08, k 0.05, α 5°; e 0.1, k 0, α 8° | Cl 0.8994; 0.954 |
| Stall model | k 0, 0.05, 0.1 | 11.97°, 10.61°, 9.23° |
| Cascade default | | α1 50°, α2 27.82°, de Haller 0.7268, DF 0.4510; incidence +8° gives DF 0.6376 (flagged stalled) |
| `TF.q1d` 1st order CFL 0.8 | N 100, 200, 400 | ṁ 0.70003, 0.69257, 0.68870; peak M 1.555, 1.768, 1.902 (tol 2e-3) |
| `TF.q1d` 2nd order CFL 0.5 | N 100 | ṁ 0.68613, peak M 1.929, shock x 2.10 (tol 3e-3) |
| `TF.q1d` | CFL 1.3 | non-finite or residual growth within 60 iterations (must fail visibly, not hang) |
| GCI | the three ṁ above | p 0.947, extrapolated 0.6845, GCI 0.757% |
| `TF.cycle` defaults | | 0.8, 3.5, 2.1, 19.4, 3.6, 17.7, 13.6, 39.3 (tol 0.06 absolute); sum 100 within 1e-6 |
| `TF.cycle` | OPR 20; perfect components | combustor 21.2, thrust 35.4; thrust 43.0, jet 26.1, exhaust 11.0, combustor 19.9 |
| Kolmogorov | L 3 mm, u′ 10 m/s, ν 2.77e-6 | η 2.83 µm, τ 2.9 µs, L/η 1061 (tol 1%) |
| Scaling | Re x 10 | DNS points x 178 |
| Thrust audit (t5) | the six stream-thrust values in 7.5 | components sum to the net 49.41 kN within 0.02 kN |

If a builder finds a value here that their correct implementation cannot reproduce, they do not bend the code: they record the discrepancy and the derivation in `BUILD-NOTES.md`, fix the copy that quotes it, and tell A.

### 9.3 `tools/selftest.js` and `selfTest()`

`node tools/selftest.js` (also `python3 build.py --test`):

1. Creates a bare `TF` object with no DOM (`globalThis.window = { TF: {} }`, a stub `document` that throws if touched) and loads `src/gas.js`, `src/stage-sim.js`, then every `src/concepts/*.js` with `TF.registerConcept` collecting definitions. A concept file that touches the DOM at load time (rather than inside `mount`) fails here, by design.
2. Runs the table of 9.2 against `TF.gas`, `TF.nasa`, `TF.bl`, `TF.foil`, `TF.cascade`, `TF.q1d`, `TF.cycle`.
3. Runs `TF.stage.selfTest()`: for each of the six scenes, with default parameters and with each parameter at both ends of its range: the field function returns finite speed, temperature and density at 200 random points inside the duct; mass flow through 5 cross-sections agrees within 2% for steady scenes; 500 particles stepped 600 frames stay inside the walls and their count is conserved by respawning; every grip maps pointer movement to a parameter and back within 1%; every camera pose frames the scene's bounding box inside the free region left by the sheet for all three layout classes; temperature-to-colour is monotonic along the ramp and returns the documented end stops.
4. Runs each concept's optional `selfTest()` rows (`{ name, got, want, tol }`).
5. Validates concept metadata against 5.8 and against `knowledge-tree/tree.json` (read from disk): all 14 ids present, names and levels match the tree, prerequisites match, every concept has hook, analogy, surprise, engine placement, at least 3 maths steps each with before and after words, a worked example, 3 to 5 quiz questions each with a why for every wrong option, at least 2 references, and at least one widget with a `predict`.
6. Prints one line per failure and exits non-zero on any. Target runtime under 20 s (the 400-cell solver run dominates).

### 9.4 The quality gate, made checkable

The nine questions of the root README, each with the evidence this module must produce. Any "no" means rebuild that part, not patch it.

| Gate question | Evidence required |
|---|---|
| 1. Teaches in 30 seconds | Shot 1, and a stopwatch run by A: from load to "the narrow part is faster and lower pressure" in under 30 s with one drag. |
| 2. Something you do | 9.3 step 5: every concept has a widget with a prediction. Interaction script passes. |
| 3. Next step obvious | Every concept view ends in `Next: <name>`; home shows `Start here` or `Continue`; after ticking a concept the nudge names the next one. Checked by the 13-press test. |
| 4. A 14-year-old and a PhD both stay | Shot 14. A reads `t4` at Beginner aloud: no undefined term before its one-line meaning. C confirms `t14` at PhD has the cost scalings and the references. |
| 5. Beautiful and calm | All shots reviewed against the tree's first screen side by side. One accent, one ramp, no stray colours (grep the built CSS for hex values outside the token list). |
| 6. Perfect on a phone | All 390 shots; no horizontal scroll; controls 44 px; stage still grabbable with the sheet at half height. |
| 7. Has been seen | The image list in `BUILD-NOTES.md`. |
| 8. Fully immersive | Stage fills the viewport on every route, the sheet floats over it, every concept re-stages the Rig (no concept with a dead stage), orbit and grips work by touch. |
| 9. Proud next to the best | A, B and C each write two sentences in `BUILD-NOTES.md` naming the weakest part of their work. The weakest part named by each is rebuilt once before sign-off. |

### 9.5 Budgets

| Item | Budget | How measured |
|---|---|---|
| `index.html` | target 550 KB, hard limit 700 KB (as 4.8) | `build-report.json`. Pre-rendered maths is the biggest lever: if over, switch display maths to `html` only with MathML on demand before cutting any content. |
| Per concept file | about 14 to 24 KB of source | same report |
| First paint of sheet and flat stage | under 1.5 s on a mid laptop, no network needed beyond the file | Playwright trace |
| Frame time | 60 fps at tier `high` on a laptop; 30 fps floor on a mid phone, by dropping tier (4.8), never by dropping content | `TF.stage.stats()` |
| Widgets | idle widgets do not animate; off-screen widgets and a hidden tab stop their loops | check `requestAnimationFrame` count with the page idle for 5 s: at most one loop (the stage) |
| Solver | 100 cells converge in under 2 s of wall time in the widget, stepping in slices so the page never freezes | manual |
| Offline | with all CDN requests blocked the page is fully usable | shot run, blocked state |

---

## 10. Builder split and order of work

### 10.1 Who builds what

| Builder | Owns | Share of work |
|---|---|---|
| **A, shell and stage** | `build.py`, `tools/*`, `src/shell.html`, `styles.css`, `core.js`, `gas.js` (copied from section 6), `ui.js`, `plot.js`, `stage-sim.js`, `stage2d.js`, `stage3d.js`, the opening sequence, home view, routing, storage, quiz engine, search, `models/README.md`, the screenshot tool, final assembly and sign-off | about 40% |
| **B, the rules and the score** | `t4`, `t1`, `t2`, `t3`, `t5`, `t11`, `t13`; `styles-b.css`; `_shared-b.js` (state-diagram base used by the p-v and T-s widgets, the waterfall chart); exercises 00, 01, 07, `exercises/README.md`, `make_notebooks.py`, `check_all.py`, `_style.py` | about 30% |
| **C, speed and computation** | `t6`, `t8`, `t9`, `t10`, `t12`, `t7`, `t14`; `styles-c.css`; `_shared-c.js` (nozzle widget base shared by t8, t9, t12; synthetic turbulence field shared by t6, t7, t14); exercises 02, 03, 04, 05, 06, 08 | about 30% |

### 10.2 Order of work (so nobody waits)

**Hour zero, A first, before anything else (one short commit):** `build.py` with `--allow-missing`, `shell.html`, a `core.js` that implements `TF.registerConcept`, `TF.boot`, the sheet's concept view with the section order of 2.8, and **stub versions of every helper in 5.5 with the final signatures** (a stub slider is a styled native range input; a stub `TF.plot` draws axes and lines; a stub `TF.stage.setScene` logs and resolves). Plus `gas.js` complete, since it is copy-paste. From this point B and C can build and view their concepts in the real page.

Then in parallel:

| Phase | A | B | C |
|---|---|---|---|
| 1 | Flat stage with the `duct` scene, grips, opening sequence. Tokens and lesson components final. | `t4` end to end (it is the landing concept and the template for the rest). | `t8` end to end (the nozzle base that t9 and t12 reuse). |
| 2 | three.js renderer, scenes `piston`, `plate`; real `TF.ui` and `TF.plot`. | `t1`, `t2`, `t3` (they share the state-diagram base). | `t9`, `t10`. |
| 3 | Scenes `cascade`, `wedge`, `engine`; home view, progress, search, levels. | `t5`, `t11`. | `t6`, `t12`. |
| 4 | Phone polish, reduced motion, focus layer, tiers, screenshot tool. | `t13`; exercises 00, 01, 07. | `t7`, `t14`; exercises 02 to 06. |
| 5 | Full build, selftest, screenshot run, review with B and C, fixes, `BUILD-NOTES.md`. | Review own shots, fix, P1 widgets. | Review own shots, fix, P1 widgets, exercise 08. |

### 10.3 Priorities when time is short

- **P0 is the product.** Every widget marked P0 in section 7, the stage scenes, all copy, all quizzes, exercises 00 to 05 and 07.
- **P1 is polish with teaching value:** P1 widgets, search, bloom, exercise 08, exercise 06 parts C to F.
- Cut order if something must go: bloom and post-processing; search; P1 widgets; the `engine` scene's detail (it may fall back to the tree's silhouette with station markers). **Never cut:** a concept's predict-then-reveal, a why-wrong line, the flat stage, the phone layout, or a check in 9.2.
- A widget that is built but wrong is worse than a widget that is missing. If a P1 cannot be made to match its check values, leave it out and say so.

### 10.4 Rules of the road

1. Stay in your files (5.1). Requests to another builder go at the top of your section in `BUILD-NOTES.md`, with a local workaround in your `_shared-*.js`.
2. Never compute physics inside a widget that `TF.gas` already computes. If the library lacks something, B and C add it under `TF.b.*` or `TF.c.*` in their shared file with a `selfTest` row, and A may promote it later.
3. Copy in section 7 is final. If a builder believes a number or claim is wrong, they re-derive it, fix it, and log the change with the derivation. They do not soften it into vagueness.
4. Every widget follows the mount contract of 5.4 and cleans up after itself (listeners, animation frames, observers). Leaving a concept and coming back must not leak or double-run.
5. Every colour comes from a token; every temperature colour from `TF.ramp`. Canvas text is at least 14 CSS px after device-pixel scaling. Both themes are checked by the person who drew the widget.
6. No new dependencies. The only network resources are the fonts, the KaTeX stylesheet and three.js, each optional at run time.
7. No emojis anywhere, British spelling, the teacher's voice of the root README. Units always shown; "about" in front of every real-engine number.

### 10.5 Known risks and open items (read before starting)

- **CDN URLs were not fetch-verified while writing this spec** (the authoring environment blocked the CDN). A must load each pinned URL of 4.1 and 5.6 once in a real browser and confirm the three.js add-on paths for the pinned version, before building on them. If an add-on path is wrong, fix the import map only; nothing else depends on it.
- **Choi and Moin cost coefficients** in `t14` (the constants in front of the Reynolds-number powers) were written from memory. The exponents (37/14, 13/7, 1) are standard. C must check the constants against the 2012 paper (Physics of Fluids 24, 011702) and correct the chart's anchors and the copy if they differ; the argument of the lesson does not depend on them.
- **The second-order solver** is only guaranteed to converge for CFL ≤ 0.5 and N ≤ 120 (section 6.2 notes). The widget clamps accordingly; do not widen the clamp without testing.
- **`TF.bl.march` and `TF.foil.alphaStall` are teaching models**, not design tools. The copy says so where they appear. Do not present their outputs with more than two significant figures.
- **`TF.cycle` is cold-air-standard** on purpose (so the books balance exactly). It flatters the engine by a few points; `t13` says so and exercise 07 task 6 quantifies it.
- **Size.** Section 7 is long, and pre-rendered maths roughly triples the bytes of each equation. Watch `build-report.json` from the first full build, not the last.
- **Exercise 06** may not be runnable in the build environment. Honesty rule in 8.3 applies.
- **References** in section 7 were written from memory of standard texts and papers. Each builder checks the title, authors and year of every reference in their concepts once (a search is enough) and removes any they cannot confirm rather than guessing.

End of spec.
