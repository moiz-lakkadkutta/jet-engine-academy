# Module 1 · Foundations: design spec, "The Engine Asks"

> **History note (2026-12-20):** this file is kept as a record. ESN 011's numbers on the page and in the notebooks have since moved to JetRef (`kit/reference/`) in Lanes 2a and 2b, so figures quoted here (for example the 3.0 m fan, 2.5 kg/s take-off fuel and the 20.27/D² + 1.5 D cost) may no longer match. JetRef and the built page are the source of truth.

Deliverable: `modules/00-foundations/index.html`, one self-contained page, published as a claude.ai artifact, plus the files in `modules/00-foundations/exercises/` (§9). This spec is the single source for the build. Where it is silent, follow the root `README.md` style guide and the knowledge tree's `design/spec.md` (v5, "One Breath"); the module must feel like the same product as the tree.

Reading order for the builder: §1 (the idea), §2 (the one set of numbers), §3 to §6 (shell, system, stage, shared components), §7 (the thirteen lessons, with all learner-facing copy), §8 to §9 (capstone, exercises), §10 (acceptance), §11 (build order). Text in "quotes" or in `Copy:` blocks is learner-facing copy and ships as written. `->` in a button label means the SVG chevron, never a text arrow.

---

## 1. The experience

### 1.1 The one big idea: the engine asks, the maths answers

Foundations is normally the module people skip: a pile of maths with a promise that it will matter later. We reverse the order. **The learner never meets a tool before they meet the question that needs it.**

A turbofan sits on a night test stand, alive, filling the screen. It has thirteen questions. Each of the thirteen concepts is one question the engine asks and one tool you pick up to answer it:

| # | Id | The engine asks | The tool you pick up | Level |
|---|---|---|---|---|
| 1 | f1 | "How fast is my blade tip really going?" | Algebra, trigonometry & units | Beginner |
| 2 | f2 | "How much fuel will I drink on this flight?" | Calculus | Beginner |
| 3 | f5 | "What is holding me on the wing?" | Newtonian mechanics & statics | Beginner |
| 4 | f3 | "What wind does my blade feel?" | Vectors & linear algebra | Intermediate |
| 5 | f4 | "Why can't I answer the throttle instantly?" | Ordinary differential equations | Intermediate |
| 6 | f6 | "Why could a puff of air snap my blade?" | Dynamics & vibration | Intermediate |
| 7 | f7 | "Which of us will fail first, and when?" | Probability & statistics | Intermediate |
| 8 | f9 | "Who will do ten million sums for me?" | Scientific Python | Intermediate |
| 9 | f10 | "How do my 20,000 parts fit, hot and spinning?" | Engineering drawing & CAD | Intermediate |
| 10 | f8 | "What if my equation can't be solved?" | Numerical methods | Advanced |
| 11 | f13 | "Out of a billion possible engines, which is best?" | Optimisation | Advanced |
| 12 | f11 | "What does my metal feel, at one point inside?" | Tensors & continuum mechanics | Graduate |
| 13 | f12 | "How does heat creep through me?" | PDEs & spectral methods | Graduate |

This order is the study order (prerequisites respected: f5 before f6, f3 and f4 before f8 and f11, f8 before f13 and f12). It is the order of the toolbox rail, of Previous and Next, and of "next up".

Three rules follow from the idea and settle anything this spec does not cover:

1. **Question, then feeling, then tool, then proof.** Every lesson starts with the engine's question, lets the learner predict or play before any symbol appears, and only then formalises. The maths is never hidden, but it always arrives as the answer to something the learner already wants to know.
2. **The answer changes the engine.** Every calculation the learner does moves, bends, heats, spins or reshapes something on the stage. If a number changes and nothing on the stage responds, the interaction is not finished.
3. **Predict first.** At least once per lesson the learner commits to a guess before the reveal, and at least one reveal contradicts common sense (the "Wait, what?" card, §6.2). Surprise is the hook that makes a foundation memorable.

Why this beats a conventional maths refresher: a 14-year-old gets thirteen satisfying "so that's why" moments with nothing harder than a slider; a PhD student gets the same thirteen questions answered again at research depth (adjoints, spectral accuracy, Weibull with censoring, objectivity of stress rates), and can "test out" of anything they already know (§3.7).

### 1.2 The feeling

Same art direction as the tree: the sectioned engine on a night test stand, warm-white type, one orange accent, lessons floating over the engine. The new ingredient is the **toolbox**: thirteen tool glyphs in the top bar. A tool is an outline until you have learned it, then it fills. Finishing a lesson is "picking up" the tool: the glyph draws in and the module's ring advances. The ticks are the tree's ticks (same storage key), so the tree shows the same progress.

**The engine is the teacher.** In this module the narrator is the engine itself: warm, curious, direct, a little proud of its own machinery. It says "I" and "my fan", and it says "you" and "we" exactly as the style guide's teacher does. One voice only: there is no second narrator. Serif italic stays reserved for analogies ("Think of it like") and for the engine's direct questions in predict cards; all other copy, including the engine's first-person explanations, is in the body face.

### 1.3 What the learner can do after the module

Stated on the home screen and tested by the capstone (§8): convert and sanity-check any engine number; read a velocity triangle; write the ODE for a lagging system and integrate it; predict a resonance crossing; read a Weibull plot; solve a non-linear equation by Newton's method in Python; run a gradient-based optimiser; read stress from a tensor; estimate a thermal soak time. Each is one line in a design review they complete for the engine's fan blade.

---

## 2. One engine, one set of numbers

All lessons use the same engine so that numbers connect. It is a typical large twin-aisle turbofan, invented for the course and consistent with the tree's engine (40:1 pressure ratio, about 1,600 °C, about 2,600 and 10,500 rpm). It appears in the UI as a small engraved **data plate** (home screen and a "Data plate" row in the map sheet). Embed it as one constant object `ENG`; no lesson may hard-code a different value.

| Quantity | Symbol in code | Value | Notes |
|---|---|---|---|
| Fan diameter, tip radius | `D`, `rTip` | 3.00 m, 1.50 m | |
| Fan hub radius | `rHub` | 0.45 m | hub-to-tip ratio 0.30 |
| Fan blades | `nFan` | 18 | as the tree's model |
| LP spool speed at take-off (N1) | `N1` | 2,600 rpm = 272.3 rad/s | |
| HP spool speed at take-off (N2) | `N2` | 10,500 rpm = 1,099.6 rad/s | |
| Take-off thrust (static, sea level) | `Fto` | 330 kN (about 74,000 lbf) | |
| Take-off airflow | `mdot` | 1,200 kg/s | mean jet speed 275 m/s |
| Take-off fuel flow | `mf` | 2.5 kg/s (about 19,800 lb/h) | |
| Cruise thrust (35,000 ft, Mach 0.85) | `Fcr` | 55 kN | |
| Cruise fuel flow | `mfCr` | 0.70 kg/s | |
| Engine mass | `mEng` | 6,000 kg (weight 58.9 kN) | |
| Fan blade mass, centre-of-mass radius | `mBlade`, `rCg` | 12 kg, 0.92 m | carbon fibre with a titanium edge (JetRef) |
| Fan-face axial air speed at take-off | `cx` | 170 m/s (Mach 0.5) | |
| LP spool polar inertia | `J1` | about 300 kg·m² | our estimate |
| HP disc rim radius | `rRim` | 0.30 m | nickel alloy, 8,200 kg/m³ |
| Sea-level air | | 15 °C, 101,325 Pa, 1.225 kg/m³, sound 340.3 m/s | ISA |
| 35,000 ft air (10,668 m) | | -54.3 °C, 23,842 Pa, 0.380 kg/m³, sound 296.5 m/s | ISA |

Derived values used across lessons (all checked; these are also the self-test's golden numbers, §10.3):

| Result | Value |
|---|---|
| Fan tip speed at take-off, `N1·2π/60·rTip` | 408.4 m/s = 1,470 km/h = Mach 1.20 at sea level |
| HP compressor first-stage tip speed (tip radius about 0.40 m) | about 440 m/s |
| Relative speed at fan tip, `√(408.4² + 170²)` | 442.4 m/s (Mach 1.30), at 67.4° from the axis |
| Relative flow angle at hub (blade speed 122.5 m/s) | 35.8° from the axis |
| Centrifugal pull of one fan blade, `m ω² r` | 889.6 kN, about 91 tonnes-force (7,560 g) |
| Mean jet speed, `Fto / mdot` | 275 m/s |
| Fuel for a 7-hour-cruise flight, one engine (§7 f2) | 19,980 kg; the take-off segment is 1.5% of it |
| Fan work at mid-span, `U·Δcθ` = 272.3 × 120 | 32.7 kJ/kg; fan power 39.2 MW; LP shaft torque 144 kN·m |
| LP spool kinetic energy at take-off, `½ J ω²` | about 11 MJ |
| Free-ring hoop stress at the HP disc rim, `ρ (ω r)²` | 892 MPa (rim speed 329.9 m/s) |

**Real engines quoted in lessons.** Use only these, each with "about", and show the source line "Maker's published data and the EASA / FAA type-certificate data sheet" in the lesson's sources popover. The builder must check each figure against the type-certificate data sheet before publishing; if a figure cannot be confirmed, delete that row's mention rather than guess.

| Engine | Figures we quote |
|---|---|
| CFM56-7B (Boeing 737) | fan about 1.55 m; 100% N1 about 5,175 rpm; 100% N2 about 14,460 rpm; fan tip about 420 m/s |
| GE90-115B (Boeing 777) | fan about 3.25 m; 100% N1 about 2,355 rpm; fan tip about 400 m/s; certified thrust about 513 kN (115,300 lbf) |
| GEnx-1B (Boeing 787) | fan about 2.82 m, 18 blades |
| Rolls-Royce Trent 1000 (Boeing 787) | fan about 2.85 m, 20 blades |
| CFM LEAP-1A (Airbus A320neo) and LEAP-1B (Boeing 737 MAX) | fans about 1.98 m and about 1.76 m |
| NASA Rotor 37 (research compressor rotor) | 36 blades, inlet tip radius about 252 mm, hub-to-tip ratio 0.70, 17,189 rpm, tip speed 454 m/s, pressure ratio 2.106, 20.19 kg/s (Reid & Moore, NASA TP-1337, 1978) |

---

## 3. Information architecture and navigation

### 3.1 State model

```
route   : 'home' | 'f1'..'f13' | 'capstone' | 'lab'
beat    : 0..6            (lesson routes only: Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check yourself)
overlay : null | 'map' | 'search' | 'view'      (map = "All 13 tools" sheet; view = theme/motion/quality popover)
profile : 'new' | 'student' | 'research'        (shared with the tree)
depth   : 1..5            (deepest level shown unfolded; default from profile: new 2, student 4, research 5)
learned : Set of concept ids                    (shared with the tree)
```

One function `go(route, beat?)` performs every navigation (rail, Next, hash, search, hotspots, keyboard) and runs the same transition: panel content swaps (150 ms out, 250 ms in), the stage flies to the route's pose (§5.4), the hash is replaced.

### 3.2 Hash routing

Plain `#name` only. Valid names: `#home`, `#f1` to `#f13`, `#capstone`, `#lab`. Nothing with `?`, `=`, `&` or `/` is ever written or required. On load and on `hashchange`, an unknown or empty hash routes to `home`. The beat is not in the hash; the last beat per concept is remembered in storage and restored (a learned concept reopens at beat 0). `history.replaceState` is wrapped in try/catch and falls back to setting `location.hash`.

Test switches are not routes: they come from `window.__JET_OPTS` set before load, or the single plain hashes `#nogl`, `#proof`, `#debug`, `#rm` (which then route to `home`). See §10.2.

### 3.3 Storage (all in try/catch, page fully usable when storage throws)

| Key | Format | Notes |
|---|---|---|
| `jet-tree-learned` | JSON array of ids, e.g. `["a1","f1","f5"]` | **Shared with the tree.** Read, modify, write: never drop ids that are not `f*`. Re-read on `visibilitychange` and on the `storage` event so two tabs stay in step. |
| `jet-tree-prof` | `new` / `student` / `research` | Shared with the tree. |
| `jet-f-state` | JSON `{v:1, beat:{f1:3}, quiz:{f1:[1,0,1]}, tryit:{f1:1}, predict:{f1:2}, depth:2, cap:{...}, warm:"2026-12-11", theme:"auto", motion:null, tier:null}` | Module-only. Unknown fields ignored. Corrupt JSON resets this key only. |

If storage is unavailable, show once, in the map sheet, 14 px: "Your browser isn't saving progress here, so ticks will reset when you leave."

### 3.4 Chrome (present on every route)

**Top bar**, 56 px (`phone` 52), over the top scrim, same metrics as the tree.

- Left: the tree's wordmark button (engine mark + "Jet Engine Academy"; `phone`: mark + "Foundations"). It is an `<a href="../../knowledge-tree/index.html">` with tooltip and `aria-label` "Back to the knowledge tree". Next to it on `pane` and `wide`, after a 1 px divider: "Foundations" in 15 px / 600 `--ink-2`, which is a button to `home`.
- Centre (`wide` only): the **toolbox rail**, thirteen nodes in study order. Each node is a 44 x 44 hit area with a 28 px disc holding the tool glyph (§4.5). States: not learned (1.5 px `--ink-3` ring, glyph `--ink-2`); learned (disc filled `--accent`, glyph `--on-accent`); current (2 px `--ink` ring, and the node widens to show the short tool name in 14 px / 600, e.g. "Calculus"). A 2 px line joins the nodes; the part up to the furthest learned node is `--accent`. Hover or focus shows the engine's question in the standard tooltip. Arrow keys move along the rail.
- Right: search icon button; "View" icon button (popover: Theme Auto / Light / Dark, Motion on / off, 3D quality Auto / Low / 2D); and the **Tools pill** (the tree's Course pill): 24 px progress ring + "Tools" + mono count "3/13" (count hidden on `phone`). The pill opens the map sheet.

**No bottom rail.** The tree's bottom zone is used by the lesson's instrument dock (§4.7).

### 3.5 Home (`#home`): a real idea in the first 30 seconds

The first screen is itself lesson f1's hook. Nothing has to be pressed to start learning.

Stage: the engine in three-quarter front view, fan turning at a visible idle (§5.4 pose `home`). No intro flight longer than 1.2 s; chrome fades in as the tree does.

Lesson panel content, in this order (must fit without scrolling at 1280 x 800, 820 x 900 and, at the half snap, 390 x 760):

1. Eyebrow: "MODULE 1 · FOUNDATIONS".
2. H1: "The engine has thirteen questions."
3. Body (one line): "Every bit of maths here is a tool you pick up because the engine needs it. Here is question one."
4. **Predict card** (§6.2), the engine's voice in serif italic: "At take-off my fan turns about 2,600 times a minute. How fast is the tip of one blade moving?" A horizontal speed scale, 0 to 600 m/s, with five landmark ticks labelled under the track: "sprinter 10", "motorway car 35", "racing car 100", "airliner 250", "sound 340". The learner drags one thumb (keyboard: arrows, 10 m/s steps) and presses the primary button "Lock in my guess".
5. Reveal (same card, 250 ms swap): the fan spins up on the stage through the spool spring; a thin arc traces one tip; the mono readout counts up to "408 m/s". Copy: "408 metres every second. Faster than sound, about Mach 1.2, while the aircraft is still standing on the runway." Then one line of maths, set as a live equation (§6.5): `v = ω × r = 272 rad/s × 1.5 m = 408 m/s`, and: "You just did the first calculation of the course: spin rate times radius." If the guess was within 60 m/s: "Good instinct." If below 250: "Most people guess far too low. That gap is why we need the tool."
6. Primary button: "Pick up tool 1: units and angles ->" (goes to `f1`, beat 1, since the hook has been done). Text link under it: "See all 13 tools" (opens the map).

Returning visitor (any `f*` id learned): items 2 to 6 are replaced by H1 "Welcome back.", a **warm-up** card (one quiz question drawn at random from a learned concept, at most one per calendar day, stored in `warm`; answering shows the usual explanation; this is spaced retrieval, do not skip it), and the **next-up card** in the tree's `.big` card style: level pill, the engine's question as H2, the analogy in serif italic, "Tool {n} of 13 · about {m} min", primary "Continue ->". When all thirteen are learned the card becomes the capstone invitation (§8); after the capstone, "Module complete. Next module: Meet the engine", with the primary button "Back to the knowledge tree ->" (a plain link to `../../knowledge-tree/index.html`).

**The engine is the map.** The first screen stays calm: no hotspots until the predict card has been answered or skipped (or the visitor is returning). Then, with the line "Here are my other twelve questions", thirteen numbered hotspot rings fade in, 40 ms apart. On `home`, the rings (28 px visible, 44 px hit, 1.5 px `--ink` ring, mono 14 px number; learned ones filled `--accent`) sit on the engine at the part that asks each question (§5.5). Hover, focus or first tap shows the question on the single leader line (the tree's leader); click or second tap opens the lesson. On `phone` the rings stay but the leader text appears in the panel's top line instead. This is the "visual map for explorers"; the map sheet is the "step-by-step list".

### 3.6 Map sheet ("All 13 tools")

The tree's course sheet, restyled only in content: `wide` docked right `min(600px, 46vw)`, `pane` and `phone` full-viewport bottom sheet; header 56 px with close button; column max 680 px.

1. H1 "Your toolbox" and a line: "{n} of 13 tools picked up." (n = 0: "Thirteen tools, from a ruler to a research method. Start at the top, or jump in anywhere.")
2. Profile switch (the tree's three-segment control and captions, same copy, same key).
3. "Next up" large card (as on home).
4. The trail: the tree's concept rows (`.crow`), grouped by level with the level label and five-dot depth meter. Each row: status circle (toggles learned), **the engine's question** in 16 px / 600, the formal concept name plus analogy beneath in 15 px serif italic `--s-ink-2` clamped to two lines, chevron. A row whose prerequisites are not all learned shows the tree's lock-open dot with tooltip "Builds on: {names}"; it is still openable. Levels above the profile ceiling are folded into one disclosure row, "Show Advanced and Graduate (4 more)". Never more than 15 rows visible.
5. Rows after the trail, same `.mrow` card style: "Apply it: the fan-blade design review" (capstone; shows a lock-open dot and "Best after tool 10" until f8 is learned, but is openable), "The lab: notebooks and kitchen-table experiments" (`#lab`), "Data plate: the engine's numbers" (expands the §2 table in place).
6. Footer links: "Back to the knowledge tree" and "Next module: Meet the engine" (both to `../../knowledge-tree/index.html`).

### 3.7 Lesson routes (`#f1` to `#f13`)

A lesson is seven **beats**, one idea per screen, always in this order, always with these names (README §4):

`Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check yourself`

**Lesson panel** (one component in one place; see §4.6 for geometry):

- Header: meta row (level pill, "Tool 4 of 13", and a "Test out" text link, see below); the engine's question as H1 in the float material; under it the tool name in 14 px / 600 uppercase eyebrow style, e.g. "TOOL · VECTORS & LINEAR ALGEBRA".
- **Beat chips** (the sticky row of section links required by README §8): seven chips in one row, sticky at the top of the panel's scroll area, 36 px tall inside a 44 px hit area, 14 px / 600. Visited chips `--ink`, current chip underlined 2 px `--accent`, unvisited `--ink-3`. On `phone` and narrow `pane` the row scrolls horizontally with a fade on the right edge and keeps the current chip in view. Chips never wrap. Short labels: "Hook", "Intuition", "Engine", "Maths", "Try it", "Deeper", "Check".
- Body: the beat's blocks (§6). Blocks carry a level tag; blocks deeper than `depth` fold into one disclosure row at the end of the beat: "Show {level names} ({n} more)". Opening it does not change `depth`.
- Footer (pinned, never scrolls): Previous icon button; the one primary button; a "depth" button (five-dot meter icon, opens a popover with a 5-stop slider "How deep? Beginner … PhD" and the line "Deeper parts stay folded until you ask."). The primary button always names where it goes: "Next: Intuition ->", "Next: In the engine ->", ..., on beat 6 "Mark as learned" (becomes the tree's outlined "Learned" + "Undo"), and after learning "Next tool: {short name} ->". Previous on beat 0 goes to the previous concept's last visited beat; it is `aria-disabled` on f1 beat 0.

**Passing and ticking.** "Mark as learned" is always available on the last beat and from the map. When the learner answers every Check question (right or wrong, explanations read), the button pulses once. Nothing is gated: a wrong answer teaches, it does not block.

**Test out.** The header link "I know this: test me" jumps to beat 6. If every question is answered correctly at the first attempt in that visit, the tick is applied automatically with the nudge "Tested out. Tool picked up." Otherwise: "Close. The Intuition beat covers what you missed." with a link to the relevant beat (each question names its beat, §7).

**Nudge after learning** (the tree's `.nudge` bar, 6 s, above the footer): "Tool picked up: {tool short name}. Next the engine asks: {next question}" with "Go ->". Next is the first unlearned concept after this one in study order with level ≤ profile ceiling; if none, the first unlearned in study order; if none, "All 13 tools picked up. Time to use them." with "Start the design review ->".

**Unlocks.** The last block of beat 6 is "This tool unlocks": chips naming later concepts in other modules that list this one as a prerequisite (from the tree data, e.g. f3: "Euler equation & velocity triangles (m1)", "Control-volume conservation laws (t5)", "Model-based & robust control (k10)"). Chips are links to `../../knowledge-tree/index.html` (plain link; the tree cannot be deep-linked by hash query). At most six, then "+{n} more".

**Keyboard.** `ArrowRight` / `ArrowLeft` next and previous beat (when focus is not in an input, slider or code cell); `1` to `7` jump to a beat; `[` and `]` previous and next concept; `/` search; `m` map; `Esc` closes the top overlay; `r` resets the view; `e` explode where the scene supports it. All shown in the View popover under "Keys".

### 3.8 Search

The tree's search overlay, same matching rules (prefix per token, edit distance 1 for tokens of five or more letters, diacritics stripped), same layout and roles. Index: for each concept its name, question, summary, analogy, beat titles and glossary terms (§6.7); the capstone; each notebook and experiment title. Groups, max 8 rows: **Tools** (question + formal name, level pill), **Inside a lesson** (term or beat title + "in {tool short name} · {beat}"), **Exercises**. Placeholder: "Search tools, ideas, everyday things…". "Try" chips before typing: "rpm", "tea", "resonance", "Newton", "0.1 + 0.2", "ruler". No results: "Nothing matches "{query}". Try an everyday thing (swing, tea, rain), a tool (calculus, vectors) or a word from the engine (thrust, blade)." with the bracketed examples tappable.

### 3.9 The lab and the capstone routes

`#lab` and `#capstone` use the lesson panel in the desk material at full height (§4.6), with the stage in pose `home` behind. Content in §8 and §9.

### 3.10 Edge states

As the tree's §2.13, plus: a lesson whose prop failed to build shows its 2D instrument and the hero engine; Pyodide failure falls back silently to the scrubbable cells with the note in §7 f9; a viewport under 520 px high collapses the panel to header, chips and footer with a "More" button.

---

## 4. Visual and interaction design system

Everything here is copied from the shipped tree (`knowledge-tree/index.html`) or is a named extension. Do not invent other colours, fonts, radii or easings.

### 4.1 Tokens (copy exactly)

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
/* dark sheet values, applied by @media (prefers-color-scheme:dark) and by html.theme-dark; html.theme-light restores the light values */
--sheet:#14171c;--surface:#1c2027;--tile:#242932;--s-ink:#f4f1ea;--s-ink-2:#a9aeb8;--s-ink-3:#8a909b;--s-line:#2b3038;--s-accent-text:#ff7a3d;--s-focus:#f4f1ea;
```

Stage backdrop: `radial-gradient(ellipse 70% 62% at var(--sx,55%) var(--sy,42%),#262d38 0,#161a21 46%,#0c0f14 78%)`. Scrims as the tree (`#0c0f14` at cc / e6 / b3 alpha).

**Theme rule (same as the tree).** The stage is always night. "Light" and "dark" change the sheet tokens, which style every solid surface: the lesson panel in desk material, the map sheet, search, the notebook, the lab and the capstone. Theme follows the system by default; the View popover sets `html.theme-light` / `html.theme-dark` (stored in `jet-f-state.theme`).

**Temperature ramp** (the only hues besides the accent), `t = clamp((T°C - 15)/1585, 0, 1)`: 0 `#3f9cff`, 0.15 `#8fd0ff`, 0.37 `#ffd9a0`, 0.60 `#ff9a3c`, 0.82 `#ff4f00`, 1.00 `#fff1d6`. Linear sRGB interpolation.

**Data colours (extension, drawn from the ramp).** Charts, vectors and code need two or three distinguishable series. They take ramp hues so that colour still means "cold side / hot side / act here":

| Token | On stage and dark sheet | On light sheet | Use |
|---|---|---|---|
| `--d-cold` | `#3f9cff` | `#1b62c4` | series A; absolute velocity; "before"; subsonic branch |
| `--d-warm` | `#ff9a3c` | `#b85a00` | series B; relative velocity; "after"; supersonic branch |
| `--d-ink` | `--ink` | `--s-ink` | the reference or measured series; blade speed |
| `--d-ghost` | `--ink-3` | `--s-ink-3` | previous guess, theory line, grid |

The learner's own point, handle or current iterate is always `--accent`. Never encode meaning by colour alone: every series is also directly labelled at its end, and vectors carry a letter.

**Feedback colours.** There is no red and no green. Right: the tree's tick disc (`--accent` fill, `--on-accent` tick) and the word "Right." Not yet: a 1 px dashed `--ink-3` (or `--s-ink-3`) outline, an open-circle icon, and the words "Not quite."

### 4.2 Type

One Google Fonts request (the tree's, plus the italic of the same UI family for maths):

`https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;1,500&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap`

| Style | Size / line (px) | Face | Notes |
|---|---|---|---|
| H1 stage (the engine's question) | 30/34 (`phone` 24/28) | Inter Tight 600 | letter-spacing -0.01em |
| H1 sheet | 28/32 (`phone` 24/28) | Inter Tight 600 | |
| H2 (block title) | 20/26 | Inter Tight 600 | |
| Body | 16/24 | Inter Tight 400 | max 62 characters per line |
| Body large (desk summaries) | 17/26 | Inter Tight 400 | |
| Small, captions, chips, labels | 14/20 | Inter Tight 400 / 500 / 600 | the minimum size anywhere, including charts, 3D labels, code, tooltips, debug |
| Eyebrow | 14/16 | Inter Tight 600 | uppercase, 0.08em |
| The teacher's analogies and the engine's voice | 19/26 stage, 22/30 in the `.anb` panel, 18/25 in cards | Instrument Serif italic | used for nothing else |
| Readout value | 34/36 (`phone` 26/28) | JetBrains Mono 500, tabular | unit in 16 px Inter Tight 500 `--ink-2` |
| Equation, display | 20/30 (`phone` 18/28) | variables Inter Tight italic 500; numbers and units JetBrains Mono 500 | §6.5 |
| Equation, inline | inherits 16 | same faces | |
| Code | 15/22 | JetBrains Mono 500 | never below 14 even on `phone`; code scrolls sideways instead of shrinking |
| Button | 16/20 | Inter Tight 600 | never wraps |

### 4.3 Space, radius, shadow, buttons, icons

Exactly the tree's: spacing 4, 8, 12, 16, 24, 32, 48; radii 999 (buttons, pills), 12 (icon buttons), 14 to 16 (cards, rows, instrument panels), 20 (sheets), 10 (tiles); `.btn-p` 48 px accent pill with chevron, `.btn-o` 44 px outlined pill, `.lnk` text link with 44 px hit area, `.ib` 44 x 44 icon button with `--ctl` background, 1 px `--line` and `backdrop-filter: blur(10px)`; focus ring 2 px `#fff` on the stage, 2 px `--accent` on sheets (`--s-focus` on the primary button). Inline SVG icons, 24 grid, 1.75 stroke, round caps, `currentColor`. No emoji, no icon font.

Exactly one filled orange button is visible in any state.

### 4.4 Motion

Tokens as §4.1. Camera flight between beats 900 ms, between concepts 1,200 ms, ease in-out cubic. Physical quantities never snap: every slider drives its target through a critically damped spring (time constant 0.25 s for instruments, 0.5 s for spool speed), so the learner sees cause then effect. Readouts count for 600 ms. Tool pick-up: glyph stroke draws in 300 ms, ring advances 600 ms. No decorative loops, no parallax, no bounce.

**Reduced motion** (`prefers-reduced-motion: reduce`, or Motion off in View): no flights (200 ms cross-fade through `--stage`), no idle spin or flow, springs replaced by immediate values, simulations do not auto-play but every one has a visible Play button and a scrubber so nothing is lost; the canvas renders on demand. Vibration and flashing content (f6, f12 instability) is never faster than 3 Hz on screen in any mode.

### 4.5 Tool glyphs (24 grid, same stroke rules)

| Id | Glyph | Short name (rail, nudges) |
|---|---|---|
| f1 | set square with a small angle arc | Units & angles |
| f2 | curve with a tangent line touching it | Calculus |
| f5 | box with one arrow in and one arrow out | Forces |
| f3 | two arrows from one point and their dashed sum | Vectors |
| f4 | decaying curve approaching a dashed level | ODEs |
| f6 | sine wave growing in height | Vibration |
| f7 | bell curve with one shaded tail | Probability |
| f9 | prompt chevron and cursor bar | Python |
| f10 | caliper jaws on a rectangle | Drawing & CAD |
| f8 | three shrinking steps reaching a dot | Numerical methods |
| f13 | valley contour with a dot at the bottom | Optimisation |
| f11 | cube with arrows on two faces | Tensors |
| f12 | three stacked heat waves | PDEs |

### 4.6 Layout classes and the lesson panel

Classes as the tree, from the iframe width: `phone` W < 600 (design at 390 x 760), `pane` 600 ≤ W < 1100 (820 x 900), `wide` W ≥ 1100 (1280 x 800). `html, body` never scroll; only the panel body and sheets scroll.

The lesson panel is one element with two **materials**. It never changes side or order of contents, only material and size (250 ms).

- **Float** (beats Hook, Intuition, In the engine, Try it, and home): no box. Text in `--ink` over the stage scrim, exactly like the tree's caption.
- **Desk** (beats The maths, Go deeper, Check yourself, and the capstone and lab): a solid surface, background `--sheet`, text `--s-ink`, radius 20, `--shadow-pop`. This is where light and dark themes show. Long reading, inputs and code get a calm page; the engine stays alive next to or above it.

| | `wide` | `pane` | `phone` |
|---|---|---|---|
| Panel position | left; x 24, top 72, bottom 24 | bottom band; x 24, bottom 16 | bottom sheet, full width, radius 20 20 0 0, grab handle |
| Float size | width 432 | height ≤ 46% of H (content-sized, min 260) | snap "half" = 56% of H; "peek" = 148 px (header line, chips, footer); "full" = H - 60 |
| Desk size | width 560 | height 62% of H | snap "tall" = 78% of H by default, so a strip of live stage stays visible above; the learner may pull it to "full" |
| Panel background on `phone` | | | `--stage-raise` in float material (as the tree's phone caption), `--sheet` in desk |
| Instrument dock | right of the panel, bottom 16, right 24; height 96 (controls only) or 280 (chart + controls) | inside the band, right column 44% when W ≥ 760, otherwise stacked under the text | inside the sheet, under the beat text; see focus mode |
| Stage safe rectangle | x from panel right + 24 to W - 24; y from 56 to top of dock - 16 | above the band, minus 56 top | above the sheet, minus 52 top |

Recompute the safe rectangle on resize, material change, dock height change and sheet snap; re-fit the camera with a 400 ms ease (the tree's `setViewOffset` fitting).

**Chrome budget** (self-tested, §10.3): in float beats chrome covers ≤ 46% of the viewport on `pane` and `wide` (dock included) and ≤ 62% on `phone` at the half snap. In desk beats the stage keeps ≥ 30% of the viewport on `pane` and `wide`, and ≥ 20% on `phone` at the tall snap. The focused prop's projected box is always inside the safe rectangle.

**Phone focus mode (cause and effect on one small screen).** Whenever the learner touches a control of an instrument that drives the stage, the sheet glides to a "controls" snap: only the instrument's compact strip (its sliders and one key readout, ≤ 168 px tall) stays, pinned at the bottom, and the stage takes the rest. A "Done" text button (and any upward swipe on the grab handle) returns to the half snap at the same scroll position. Every instrument therefore defines a compact strip (§6.3).

**Dragging the scene** for more than 600 ms fades the float panel and dock to 0 on `pane` and `wide` (the tree's rule), restoring 300 ms after release.

### 4.7 Instrument panels on the stage

The tree allows no panels on the stage. Lessons need charts. The one permitted stage panel is the **instrument dock**: background `#171b22e6`, 1 px `--line`, radius 16, no blur, no shadow, padding 12. It holds at most one chart (§6.3) and one control strip. In desk beats, instruments render inline in the desk page on `--surface` with 1 px `--s-line`, radius 16.

### 4.8 Accessibility

- Every interactive has a keyboard path: sliders are native `<input type="range">` (visually restyled, 44 px tall hit area, `accent-color: var(--accent)`), draggable handles on charts and in 3D are mirrored by sliders or steppers in the control strip, quiz options are radio groups, code cells are focusable with `Esc` to leave.
- The stage canvas has `role="img"` and an `aria-label` rebuilt per beat that states what is shown and the current key values ("Fan at 2,600 rpm. Tip speed 408 metres per second, Mach 1.2."). An `aria-live="polite"` region announces Try-it and quiz feedback and predict reveals.
- Contrast: body text ≥ 7:1 on both sheet themes and on the scrim; `--ink-3` and `--s-ink-3` only for non-essential text at ≥ 14 px; chart lines ≥ 3:1 against their background (the light-sheet data colours above are chosen for this).
- Touch targets ≥ 44 x 44; chart handles have 44 px invisible hit discs.
- The panel in desk material on `phone` full snap is `role="dialog" aria-modal="false"`; focus is never trapped except in search and the map sheet on `phone` and `pane`.

---

## 5. The 3D stage

### 5.1 Libraries and loading (same pattern as the tree)

```html
<script defer src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js" onerror="window.__jetCdnFail=1"></script>
<script defer src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js" onerror="window.__jetCdnFail=1"></script>
<script defer src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/environments/RoomEnvironment.js" onerror="window.__jetCdnFail=1"></script>
<!-- tier high only, injected at runtime after the first frame: CopyShader, LuminosityHighPassShader, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass from the same r147 examples/js paths -->
```

Boot as the tree: main script wrapped in a block with a guarded `safeBoot()`; if `__jetCdnFail` is set, `THREE` is missing after 6 s, context creation fails, or a shader fails `renderer.compile` diagnostics, switch to the 2D stage (§5.7). The page's text, instruments, quizzes and navigation must be usable before three.js arrives: build the DOM first, the stage second.

### 5.2 The world

One scene, one camera, one renderer. The floor is the tree's dark test stand with a faint ruled grid (1 m squares; the grid is also the f13 landscape before it deforms). Lighting, PMREM room environment, ACES tone mapping and the final vignette/grain pass follow the tree's §4.9 to §4.10; bloom on tier high only.

Coordinates as the tree: x along the engine axis, flow towards +x, y up, 1 unit = 1 m. The engine's axis is at y = 2.4 so that the pylon and a wing stub fit above it and the floor below.

### 5.3 Props

Props are built lazily (on first visit to a concept that needs them, in chunks ≤ 12 ms per frame, with the 2D drawing shown until ready) and disposed when the learner is two or more concepts away. The hero engine is always present.

| Prop | What it is | Triangles (high / low) | Priority |
|---|---|---|---|
| `ENGINE` | A simplified sectioned turbofan in the tree's style: nacelle shell with the stepped cutaway and painted cut faces, 18-blade instanced fan with twist, spinner with spiral, outlet guide vanes, core casing, HP compressor (5 visible rows), combustor glow ring, HP and LP turbine rows, two shafts tinted `--d-cold` (LP) and `--d-warm` (HP) when the casing is ghosted, nozzle and plug, pylon, a 4 m wing stub, FADEC box on the fan case, a fuel pipe from pylon to core. Reuse the tree's profile table and blade loft code where practical. | 120k / 60k | P0 |
| `BLADE` | One high-detail fan blade (the same loft, 14 x 24 sections) with dovetail root and a disc-sector stub, used for close-ups. Vertices carry a span coordinate so the blade can be bent by a mode shape on the CPU (≤ 400 vertices moved per frame). | 6k / 3k | P0 |
| `ARROWS` | A pool of 16 arrows (cylinder + cone, unlit, depth-tested with a 1 px dark outline) plus arc and dashed-line helpers. Labels are DOM elements projected each frame, 14 px mono on a `#0c0f14cc` chip, collision-nudged so they never overlap each other or the focus object. | 2k | P0 |
| `ROTOR` | A compressor blisk sector for f10: disc with dovetail slots, one removable blade (Rotor-37-like proportions), a neighbouring blade pair, a casing ring segment showing tip clearance. Supports a clipping plane and an axial explode. | 14k / 8k | P0 |
| `CUBE` | The stress element for f11: a 0.3 m cube with face arrow sets (normal and shear) and a rotatable cut plane; it is "lifted" out of the blade root with a short flight. | 1k | P0 |
| `TERRAIN` | 64 x 64 height field (32 x 32 low) made from the floor grid, with a fog shader (radial visibility around a point), up to 3 balls and 24 swarm points. | 8k / 2k | P0 |
| `FLEET` | 100 instanced low-poly engines (nacelle tube, fan disc, cone; 80 triangles each) on a 10 x 10 apron grid with per-instance colour. | 8k | P1 |
| `NOZZLE` | A half-section convergent-divergent duct (revolved, 48 segments) whose inner surface samples the ramp by local Mach number; a movable station ring. | 4k | P1 |
| `TURB` | A hollow turbine blade section extruded 0.2 m, wall thickness exaggerated, per-vertex temperature colour from the lesson's solver; a probe line through the wall. | 5k | P1 |
| `ATMOS` | An altitude column: 300 points whose vertical density follows ISA, tick labels every 5 km, and the engine at 1:20 scale riding a vertical track. | 1k | P1 |

If a P1 prop is cut for time, the lesson uses `ENGINE` in the stated pose and the 2D instrument carries the interaction; the acceptance list (§10.1 D) states which props shipped. P0 props are not optional.

### 5.4 Poses and what the stage does, per route

Each pose is `{target, az, el, fit box}` fitted to the safe rectangle as in the tree; portrait variants where noted. "Ghost" means the part is drawn at 12% opacity, unlit.

| Route | Pose and scene state | Live response (rule 2 of §1.1) |
|---|---|---|
| home | Engine three-quarter front, az 32, el 10. Fan idles at a visual 0.5 rev/s. Thirteen hotspots. | Predict reveal spins the fan up; tip arc and speed readout. |
| f1 | Front-on to the fan, slightly off axis (az 12). A radius line from hub to tip with a draggable ring; an arc showing one radian. | rpm and radius sliders set spin and ring; the arrow at the ring grows with `v = ωr`; unit chips flip the readout. |
| f2 | Side view, nacelle ghosted near the fuel pipe; a glass fuel tank (cylinder, 1.2 m) stands on the floor by the pylon, connected by the pipe. | The flight's fuel-flow curve is drawn by the learner; the pipe's glow follows flow (the derivative), the tank drains by the area (the integral). |
| f5 | Side view with pylon and wing stub; engine ghosted to an outline ("free body"); arrows: thrust, weight, front mount, rear mount. | Throttle changes thrust; mount arrows grow, and the front mount arrow flips direction past 74 kN. A second state shows the internal "who pushes" arrows on each module. |
| f3 | Close on one fan blade from the front-quarter (`BLADE` swapped in, others ghosted); a ring at radius r; three arrows at the ring: `c` (air, blue), `U` (blade, ink), `w` (relative, orange). | Dragging the ring along the span and changing rpm reshapes the triangle; the blade section outline at that radius rotates to line up with `w`, showing why blades twist. |
| f4 | Side view, casings ghosted, both spools tinted. Thrust lever in the dock. | Lever jumps; spool speed, glow and flow chase it with the ODE's lag; an after-image shows where "instant" would be. |
| f6 | One blade, clamped at the root, seen edge-on; faint "push" pulses arrive at the forcing frequency. | The blade bends in its first mode with amplitude from the response formula (visual gain capped at 0.25 m tip travel, shown slowed to ≤ 3 Hz with the true frequency in the readout). |
| f7 | Camera rises to the `FLEET` on the apron (or, if cut, 12 ghost copies of `ENGINE` in a row). | A time scrubber ages the fleet; engines dim to `--d-warm` when their sampled life is passed; β and η sliders reshuffle. |
| f9 | `ATMOS`: the engine climbs the altitude column; air points thin out. | Running a code cell moves the engine to the cell's altitude and plots the result; density of points and the tip-Mach readout follow. |
| f10 | `ROTOR` on a surface plate, three-quarter view. | Explode slides the blade out of its slot; the slice slider moves a clipping plane and draws the true section, hatched, in the dock; temperature slider grows the disc and closes the tip gap. |
| f8 | `NOZZLE` half-section, flow left to right, coloured by Mach. | Each Newton step moves the station's Mach guess: the duct recolours to that guess's flow; converged = steady colour. |
| f13 | The floor grid rises into `TERRAIN`; the engine hovers above, its fan diameter and nacelle morphing with the design point. | The ball's position is the design: as it rolls, the fan grows and shrinks (D from 2.0 to 4.0 m) and a fuel-burn bar follows the height. |
| f11 | Dive into the blade root; `CUBE` lifts out and enlarges, engine blurs to ghost. | Dragging rotates the cube's cut; face arrows trade between normal and shear; Mohr's circle in the dock tracks at twice the angle. |
| f12 | `TURB` close-up, section plane facing the camera. | Heat soaks in from both walls from the solver; the Fourier bars in the dock decay at their own rates; an unstable time step visibly saw-tooths the wall. |
| capstone, lab | As home, hotspots hidden; capstone steps re-use each lesson's pose in a small way (fly to it when the step opens). | |

On `home` and in f5 the engine can be exploded along its axis (`e`, or the explode icon in the dock corner), as in the tree; in f10 Explode belongs to the instrument. Free exploration: orbit (one finger or mouse), zoom (pinch or wheel, clamped), reset (`r`, icon in the dock's corner on `pane`/`wide`, in the View popover on `phone`). Orbit never changes lesson state.

### 5.5 Home hotspots (anchor points on `ENGINE`)

1 fan blade tip (f1) · 2 fuel pipe (f2) · 3 pylon mount (f5) · 4 fan blade mid-span (f3) · 5 LP shaft, visible in the cutaway (f4) · 6 fan blade leading edge near the tip, other side (f6) · 7 data plate on the fan case (f7) · 8 FADEC box (f9) · 9 HP compressor blade root (f10) · 10 nozzle exit (f8) · 11 nacelle lip (f13) · 12 HP turbine disc (f11) · 13 HP turbine blade (f12). On `phone`, anchors closer than 44 px after projection are pushed apart along the screen-space normal of the engine outline.

### 5.6 Budget and tiers

| | High | Medium | Low |
|---|---|---|---|
| Chosen when | as the tree | as the tree | as the tree (always for W < 600) |
| DPR cap | 2.0 | 1.5 | 1.5 (1.25 above 400k CSS px) |
| Triangles on screen, hard cap | 220k | 150k | 90k |
| Draw calls, cap | 60 | 50 | 40 |
| Post | bloom half-res + final pass | final pass only | none |
| Frame target | 60 | 60 | 30 minimum |

Adaptive step-down, loop pausing (hidden tab, map sheet full-screen, panel at the full snap on `phone`), no per-frame allocation, on-demand rendering under reduced motion: all as the tree's §4.14. The page's own HTML including all copy and code stays under 600 KB (target 480 KB); CDN payload for the default path is three.js + two add-ons (about 700 KB uncompressed). Pyodide is never loaded unless asked for (§7 f9).

### 5.7 The 2D stage (fallback, and it must be good)

Triggers as §5.1, or `nogl` option, or "3D quality: 2D" in View. The same product in flat form: for every route in §5.4 one function `draw2D(route, state)` renders an SVG diagram in the stage area that shows the same objects and responds to the same state: engine side elevation (the tree's `drawSection`, simplified) for home, f2, f4, f5, f7 (a 10 x 10 grid of engine icons); a front-view fan disc for f1; a blade section with the velocity triangle for f3; a cantilever beam for f6; an altitude column for f9; orthographic front, side and section views for f10 (which is, pleasingly, exactly an engineering drawing); a duct profile for f8; a contour map for f13; a square element with arrows for f11; a wall cross-section strip for f12. All labels ≥ 14 px. One discreet line once, in the panel: "You're seeing flat diagrams because this device can't run the 3D engine." Every instrument, Try-it, quiz and the capstone work identically.

### 5.8 Proof renderer and debug

Keep the tree's Canvas-2D proof renderer (`proof` option) and debug readout (`debug` option) so the builder can verify framing, props and arrows without WebGL, as in the tree's §7.3.

---

## 6. Shared lesson components

### 6.1 Blocks

A beat is a vertical stack of blocks, 20 px apart, each tagged with a level L1 to L5 (shown as nothing at L1 and L2, and as a small level pill before the title at L3+).

| Block | Look and behaviour |
|---|---|
| `say` | Body text. One idea, ≤ 3 sentences. |
| `voice` | The engine's question or the teacher's analogy: serif italic, with the lightbulb icon and the label "Think of it like" when it is an analogy. |
| `fact` | A readout: mono value + unit + one-line label. Up to three side by side. |
| `predict` | §6.2. |
| `instrument` | §6.3. |
| `steps` | §6.4, the derivation stepper. |
| `eq` | §6.5, a live equation. |
| `worked` | Worked example: a tinted panel (`--tile` on desk) titled "Worked example: {name}", numbered lines, each an equation with numbers substituted and a 14 px note; final line bold with a tick. |
| `try` | §6.6. |
| `code` | §6.8. |
| `deeper` | A titled panel in Go deeper: level pill, 2 to 5 sentences, optional `eq`, optional instrument, and a "Read" list of references (author, title, year, what to read it for). |
| `quiz` | §6.9. |
| `safety` | Dashed panel with a warning-triangle icon and the label "Safety" for anything hot, sharp, electrical or spinning. |
| `unlocks` | Chips, §3.7. |
| `find` | "Find it on me", §6.10. |
| `breath` | "In one breath", §6.11. |

Glossary terms inside any text block: dotted underline; tap or focus shows a popover with a one-line meaning (§6.7).

### 6.2 Predict, and "Wait, what?"

The predict card asks a question whose answer is about to be shown. Inputs: 2 to 4 tappable options, or a slider. Button "Lock in my guess" (outlined; becomes disabled after use). Until the learner commits or presses the text link "Just show me", the reveal is hidden. The reveal always animates the stage, states the answer in one sentence and names the reason in one more. Stored in `predict`.

When the truth contradicts common sense, the reveal carries the eyebrow "WAIT, WHAT?" in `--accent-text` and a slightly larger first sentence (20/26, 600). This is the product's signature moment; there is at least one in every lesson (§7), and it is never used for something that is merely unfamiliar.

### 6.3 Instruments and the plot kit

An instrument = one optional chart + one control strip + up to three readouts, bound to a pure simulation object:

```js
SIM.f4 = { params:{tau:1.3, target:1, ...}, set(p), get(), step(dt), golden() }   // no DOM, no three.js: unit-testable
```

The chart, the stage and the `aria-label` all read from `SIM.fN.get()`. `golden()` returns the values the self-test compares (§10.3).

**Plot kit** (one small module, Canvas 2D, DPR-aware; used by every chart):
- Axes with 3 to 5 ticks, 14 px mono tick labels, axis titles 14 px with units in brackets; grid lines `--line`.
- Series drawn 2 px, directly labelled at their right end (no legend boxes); the learner's point is an `--accent` disc of radius 6 with a 44 px hit area and a value flag.
- Draggable handles and curve sketching (pointer events, `touch-action: none` on the canvas only while dragging), crosshair readout on hover or focus, keyboard nudge with arrow keys when a handle is focused (handles are real focusable elements overlaid on the canvas).
- Minimum chart size 280 x 180; on `phone` charts are full sheet width and 200 px tall.
- Every chart has a text alternative: a visually hidden sentence updated with the key values.

**Control strip:** up to three labelled sliders (label left, mono value + unit right, 44 px tall), optional segmented switch, optional Play / Step / Reset buttons (icon + label). The compact strip for phone focus mode keeps the one or two sliders that drive the stage and one readout.

### 6.4 The derivation stepper

The maths beat never shows a wall of algebra. A `steps` block shows one step at a time: a numbered heading in words ("3. Turn revolutions into radians"), the sentence before, the equation, the sentence after. Buttons "Next step" (outlined) and "Back"; a row of dots shows position; "Show all steps" is available for people who want the page. Each step is tagged with a level; steps deeper than `depth` are replaced by one line: "Two more steps go to Advanced. Show them". When a step introduces a symbol, the stage highlights its meaning (rule 2).

### 6.5 Live equations

Equations are typeset in HTML and CSS by a tiny helper (fractions as inline-flex columns with a 1.5 px bar, roots with a border-top span, sub and superscripts, sums and integrals as large glyphs, matrices as CSS grid with bracket borders). No maths library is loaded. Variables in Inter Tight italic 500, numbers and units in JetBrains Mono, operators in Inter Tight 400 with 0.25em side spacing.

**Tap any symbol.** Every variable in an equation is a button: tapping or focusing it shows a popover with the symbol's name in words, its present value and unit in the current simulation, and highlights the thing it measures on the stage in `--accent` for as long as the popover is open (ω highlights a rotation arc, r the radius line, and so on). The first equation of every lesson carries the hint "Tap any symbol." once. Each equation also has an `aria-label` reading it in words ("v equals omega times r").

Display equations sit centred on their own line with 12 px above and below; if an equation is wider than the column it scrolls sideways inside its own box and never shrinks below 16 px.

### 6.6 Try it

A task with a definite answer, checked instantly. Parts: the task in one or two sentences; the inputs (number field with unit suffix, slider, choice, or "do it on the stage" target); a "Check" button (the beat's primary action until solved); feedback; a "Show me how" disclosure with the worked solution, available from the start but never opened automatically.

Number fields accept `1,470`, `1470`, `1.47e3`; a tolerance is stated per task in §7 (default ± 2%). Feedback patterns, always specific:
- Right: tick disc, "Right." + one sentence that says what the answer means in the engine.
- A recognised slip (each task lists two or three in §7, for example forgetting 2π, or using diameter for radius): "Not quite. {what probably happened}." The slip is detected by comparing with the value that slip would produce.
- Otherwise, first miss: "Not quite. {hint 1}"; second miss: "{hint 2}"; third: the "Show me how" panel opens.
Solved state is stored in `tryit` and shown as a small tick on the "Try it" chip.

### 6.7 Glossary

About 90 terms, each one line, written for a 14-year-old (for example "radian: the angle where the arc is as long as the radius; a full turn is 2π of them, about 6.28", "eigenvalue: how much a matrix stretches its special direction", "B10 life: the age by which 10% have failed"). The builder writes these from the copy in §7: every term that §7 marks with a dotted underline (written here as _term_) needs an entry. Glossary entries are searchable (§3.8).

### 6.8 Code

Every code example is real Python shown as text with syntax colouring (keywords `--d-warm`, numbers and strings `--d-cold`, comments `--ink-3` / `--s-ink-3`; 15 px mono; horizontal scroll; line numbers only on blocks over 8 lines), with a "Copy" button (uses `navigator.clipboard.writeText` in try/catch with a hidden-textarea `execCommand('copy')` fallback; label changes to "Copied" for 2 s; no downloads). Under each block: "Also in `exercises/{notebook name}`".

Cells that can run on the page are described in §7 f9; they are used again in f8, f13 and f12.

### 6.9 Quiz ("Check yourself")

Three to five questions per lesson, one at a time, each a radio group of 3 or 4 options (or a number field). After choosing, "Check" reveals: the chosen option's own explanation (every wrong option has a "why this is tempting, and why it is wrong" line, §7), the right option marked with the tick disc, and "Next question". No scores shown as a grade; the summary line reads "You got {n} of {m} first time. The ones you missed were about: {beat links}." Questions mix recall, reasoning and one estimate. Results stored in `quiz`.

### 6.10 "Find it on me" (keeps the In the engine beat active)

Every In the engine beat opens with one tap task on the stage before any `say` or `fact`: a prompt, the engine in a suitable pose with pickable parts (the tree's invisible proxies), instant feedback, then the beat's text. In the 2D stage the same parts are tappable regions; a "Show me" link reveals the answer. Wrong taps name the part tapped and give the stated hint.

| Lesson | Prompt | Right targets | Hint for a wrong tap |
|---|---|---|---|
| f1 | "Tap the place on my fan that moves fastest." | any fan-blade tip | "That turns just as often, but on a smaller circle." |
| f2 | "Tap the part whose reading is a total, not a rate." | the fuel tank | "That carries a rate: kilograms per second. Where does the total sit?" |
| f5 | "Tap a part of me that is pushed backwards." | turbines, nozzle | "That one is pushed forwards. Look further back." |
| f3 | "Tap where a fan blade meets its wind at the steepest angle." | fan-blade tip region | "Blade speed is lower there, so the wind comes more head-on." |
| f4 | "Fuel flow, core speed, fan speed. Tap the one that answers a throttle slam last." | fan or LP shaft | "That responds sooner. Think biggest and heaviest." |
| f6 | "Tap something that pushes on my fan blades every turn." | outlet guide vanes, pylon, inlet lip | "That turns with the blades, so they never pass it." |
| f7 | "Tap a part that is retired at a fixed number of flights, however healthy it looks." | any disc | "That is repaired or replaced on condition. Look for the parts that would be catastrophic to lose." |
| f9 | "Tap my computer." | FADEC box | "Look on the outside of the fan case." |
| f10 | "Tap a place where half a millimetre matters." | any blade tip against its casing | "Closer to where spinning metal passes still metal." |
| f8 | "Tap the narrowest point of my exhaust path." | nozzle exit plane | "Follow the hot gas to where the duct is tightest." |
| f13 | "Tap the part of me whose size is limited by the ground." | fan case or nacelle | "Think of the biggest circle I have." |
| f11 | "Tap where a fan blade is pulled hardest by its own spin." | fan-blade root | "Everything outboard of a section hangs from it. Which section carries the most?" |
| f12 | "Tap the part of me that takes longest to warm through." | any disc | "That is thin. Thick metal takes far longer." |

### 6.11 "The maths in one breath"

Every Maths beat begins with one L1 `say`, labelled "In one breath", so that the beat is never empty when deeper steps are folded, and so that everyone meets the idea in words before symbols.

| Lesson | Copy |
|---|---|
| f1 | "Spin rate times radius is speed. Carry the units through every sum and they will catch your mistakes for you." |
| f2 | "Slope tells you how fast. Area tells you how much. Each undoes the other." |
| f5 | "If a thing is not speeding up, the forces on it add to zero and so do their turning effects. Thrust is mass flow times change of speed." |
| f3 | "Split each arrow into parts, add or subtract the parts, and use Pythagoras for the size." |
| f4 | "When the rate of change is proportional to the gap, the gap dies away by 63% every time constant." |
| f6 | "Everything has a favourite frequency: the square root of stiffness over mass. Push at it, and only damping limits the response." |
| f7 | "Count how often things happen, describe the pattern with a couple of numbers, and use the pattern to price a risk." |
| f9 | "Give numbers names, wrap steps in functions, work on whole arrays at once, and always plot." |
| f10 | "A drawing fixes a shape with views and numbers, and says how far each number may be off." |
| f8 | "Guess. Measure the miss and the slope. Slide down the tangent. Repeat." |
| f13 | "At the best point the slope is zero. If you cannot solve for it, walk downhill in steps." |
| f11 | "The force on a cut depends on which way the cut faces. A small table of numbers answers for every direction at once." |
| f12 | "A point warms when its neighbours are hotter on average. So bumps flatten, and a wall twice as thick takes four times as long." |

### 6.12 Tool cards (the pocket reference you earn)

Marking a lesson learned adds its tool card to the map sheet (tap a learned row's glyph) and shows it once above the nudge. A card is the `.big` card style: glyph, tool name, "Use it when", up to three key lines as live equations, and "First used on: {the engine's question}". The thirteen cards are also listed, with Copy, at the end of `#lab` as "Your toolbox on one page". This is what makes the learning reusable.

| Tool | Use it when | Key lines |
|---|---|---|
| f1 | you meet any number with a unit, or anything that spins | `ω = 2πN/60` · `v = ωr` · "units cancel like numbers" |
| f2 | you have a rate and want a total, or a total and want a rate | `rate = d(total)/dt` · `total = ∫ rate dt` · `F = ṁ (V_j − V₀)` |
| f5 | you need the load on any part | "cut it free, draw every force" · `ΣF = 0`, `ΣM = 0` · `F = m ω² r` |
| f3 | two motions or forces combine at an angle | `w = c − U` · `|w| = √(c² + U²)` · `work = U Δc_θ` |
| f4 | something chases a target | `τ dN/dt = N_target − N` · `63% per τ, 95% at 3τ` |
| f6 | anything is pushed rhythmically | `f_n = (1/2π)√(k/m)` · `peak = 1/(2ζ)` · `crossing: kΩ = f` |
| f7 | you must decide without certainty | `F(t) = 1 − e^(−(t/η)^β)` · "ask what is missing from the data" · "rare faults: most alarms are false" |
| f9 | the sum must be done more than twice | `def`, arrays, `plt.plot` · "never `==` on decimals" |
| f10 | a part must fit another | "views, sections, tolerances" · `Δr = α r ΔT` · `stack = √(Σ t²)` |
| f8 | the equation will not rearrange | `x ← x − g/g′` · "bracket the root" · "the method has a speed limit" |
| f13 | there are choices and a measure of better | `x ← x − α ∇f` · "check for other valleys" · "expect the answer on a limit" |
| f11 | you need what a point inside feels | `t = σ n` · `σ₁,₂ = centre ± radius` · `σ_ring = ρ v²` |
| f12 | something varies in place and time | `∂T/∂t = α ∂²T/∂x²` · `t ~ L²/α` · `αΔt/Δx² ≤ ½` |

### 6.13 Small rules that apply everywhere

- **Cross-references are links.** Every "tool 6" or "tool 11" in copy is a text link that opens that lesson (returning by the browser's Back or the Previous button). Hover shows the tool's name.
- **Surprises are rationed.** At most two predict cards per beat; any further "Wait, what?" in the same beat is a collapsed row "One more surprise", opened by the learner.
- **Touch.** Scrubbable numbers in code open a small stepper popover (minus, value, plus, and a slider) on touch devices, because sideways drags belong to code scrolling. On `phone` only one chart of an instrument is visible at a time; instruments with two charts (I-f2, I-f7a, I-f12a) show tabs, and the hidden chart leaves a 44 px-tall live sparkline. The f10 drawing sheet shows one view at a time on `phone` (tabs Front, Top, Side, Section) so dimension text stays at 14 px or more.
- **Sources.** Each lesson's In the engine beat ends with a "Sources" text link opening a popover that lists where its real-world figures come from (§2, and the references named in §7).
- **Head.** Include `<meta name="claude:search" content="…">` with a two-sentence description in the tree's style, `<meta name="color-scheme" content="dark light">`, and the viewport tag used by the tree. Title: "Foundations · Jet Engine Academy".

---

## 7. The thirteen lessons

Notation used below. **[L1]** to **[L5]** = level tag of a block or step. _Underlined-style words_ = glossary terms. "Scene" = what the stage does (in addition to §5.4). Instruments are named `I-fN`. Quiz lines give the options, the right one, and the explanation shown for each wrong option; "Beat" names the beat to revisit. All copy is final unless marked "(builder writes)". Estimated lesson times for the next-up card: Beginner lessons 12 min, Intermediate 15, Advanced 18, Graduate 20.

Every In the engine beat starts with its `find` task (§6.10) and every Maths beat with its `breath` line (§6.11); they are not repeated below. Every lesson's beat 0 starts with the same three lines: the engine's question (H1), the analogy from `tree.json` in the `.anb` "Think of it like" style, and the one-line plain meaning (the tree's `summary`). These are not repeated below.

### 7.1 f1 · "How fast is my blade tip really going?" · Algebra, trigonometry & units

Beginner · builds on nothing · prop `ENGINE` front view · unlocks b1, x1, k6 and f2, f5, f10.

**Hook [L1].**
- `say`: "In 1983 a brand-new Boeing 767 ran out of fuel at 41,000 feet. Nothing was broken. On the ground, someone had multiplied litres by 1.77, the number of pounds in a litre of fuel, when the new aircraft wanted kilograms: 0.80. The tanks held less than half of what the crew believed. The pilots glided it onto an old airfield at Gimli and everyone walked away."
- `say`: "Units are not bookkeeping. A number without its unit is a rumour."
- If the home predict was not done, it appears here. If it was: `fact` "408 m/s · your fan tip at take-off".

**Intuition.**
- [L1] `say`: "A spinning thing has one spin rate but many speeds. The hub barely moves. The tip flies. Slide the ring along the blade and watch the arrow."
- [L1] `instrument` **I-f1 Tip speed.** Controls: Spin (0 to 3,000 rpm, default 2,600); Radius ring (0.45 to 1.50 m, default 1.50; also draggable on the blade); unit chips for the big readout: m/s, km/h, mph, Mach. Engine chips: "Our engine", "CFM56-7B", "GE90-115B" (set diameter and full-speed rpm from §2; the slider ranges stretch to 15,000 rpm and 0.10 to 1.70 m while a real engine is selected). Readouts: spin rate ω in rad/s; speed at the ring; Mach at sea level. Physics: `ω = 2πN/60`, `v = ωr`, `Mach = v/340.3`. Scene: fan spins at the true rate up to 2 rev/s on screen and then shows a strobe-style blur with the rpm readout; the ring's arrow length is proportional to `v`; when `v` passes 340 m/s the outer part of the blade beyond the sonic radius is edged in `--d-warm` with the label "faster than sound". No chart. Compact strip: Spin, Radius, speed readout.
- [L1] `say`: "Why does multiplying work? Because of a clever way to measure angles."
- [L1] Mini-interactive **Wrap the radius**: a circle with its radius drawn as a flexible orange strip; drag it and it bends round the rim. One radius-length of arc is one _radian_, about 57.3°. A counter shows how many fit in a full turn: 6.28, which is 2π. Copy: "In radians, distance along the rim is simply angle times radius. No fudge factors. That's why engineers use them."
- [L1] Mini-interactive **Unit chain**: tiles the learner taps into a row: `2,600 rev/min` × `2π rad / 1 rev` × `1 min / 60 s`. Matching units above and below strike each other out with a 150 ms line; what survives is `rad/s`, and the value 272.3 appears. A wrong tile (offered: `60 s / 1 min`, `360° / 1 rev`) leaves a unit stranded, highlighted, with "min² ? Something is upside down." Copy: "Treat units like numbers. Cancel them. If what is left isn't what you wanted, the sum is wrong, and you found out for free."
- [L1] `predict` (**Wait, what?**): "My core spins four times faster than my fan: 10,500 rpm against 2,600. Whose blade tips move faster?" Options: "The core's, by a lot" / "The fan's, by a lot" / "About the same". Reveal: scene shows both spools, tip arcs traced, readouts 440 and 408 m/s. "About the same. The core is small, the fan is huge, and both tips end up near 400 to 450 m/s. Almost every big engine does. Rpm on its own tells you very little: tip speed is what the metal and the air actually feel."

**In the engine [L1].**
- `fact` ×3: "408 m/s · fan tip" · "1,470 km/h · the same thing" · "Mach 1.2 · at sea level".
- `say`: "At that speed the root of each 12 kg blade is being pulled outwards with about 890 kN. That is roughly two fully loaded 44-tonne lorries hanging from one blade. Eighteen blades, all at once."
- `say`: "Real engines live in mixed units: thrust in pounds-force or kilonewtons, fuel in pounds per hour or kilograms per second, pressure in psi or kilopascals. You will convert every day. So will your mistakes, unless you carry the units."
- [L2] `say`: "Angles matter too. Air arrives along the axis at 170 m/s while the tip crosses it at 408 m/s. The blade must meet that air at tan⁻¹(408/170) = 67° from the axis. That is trigonometry deciding the shape of metal, and it is the whole of tool 4."

**The maths.** `steps`:
1. [L1] Count turns per second. "2,600 turns a minute is 2,600 ÷ 60 turns a second." `N/60 = 43.3 rev/s`.
2. [L1] Turn revolutions into radians. "Each turn is 2π radians." `ω = 2πN/60 = 272.3 rad/s`. "ω, omega, is the spin rate. One number for the whole fan."
3. [L1] Angle times radius is distance. `v = ω r = 272.3 × 1.50 = 408.4 m/s`.
4. [L1] Check the units. "A radian is a length divided by a length, so it has no unit of its own." `rad/s × m = m/s`. "It came out as a speed. Good."
5. [L1] Convert. `408.4 m/s × 3.6 = 1,470 km/h`; `408.4 ÷ 340.3 = Mach 1.20`. "3.6 is just 3,600 seconds per hour over 1,000 metres per kilometre."
6. [L2] Turn the formula round. "Suppose the tip must stay under 450 m/s on a 3.4 m fan." `N = 60 v / (2π r) = 60 × 450 / (2π × 1.70) = 2,528 rpm`. "Algebra is doing the same thing to both sides until the thing you want is alone."
7. [L3] Let the units write the formula. "The blade's pull can only depend on its mass m, spin ω and radius r. The only way to multiply those into a force (kg·m/s²) is" `F = m ω² r = 12 × 272.3² × 1.00 = 889.6 kN`. "This trick is called _dimensional analysis_. It cannot give you a missing pure number such as ½, but it catches most wrong formulas on sight."

`worked` **Thrust and fuel in SI.** (1) `100,000 lbf × 4.448 N/lbf = 444,800 N = 444.8 kN`. (2) `19,800 lb/h × 0.4536 kg/lb × 1 h / 3,600 s = 2.49 kg/s`. Note: "lb cancels lb, h cancels h, and kg/s is left."

**Try it.**
1. [L1] "A CFM56-7B fan is about 1.55 m across and turns at about 5,175 rpm flat out. How fast is its tip, in m/s?" Answer 420 (accept 412 to 428). Slips: 840 → "You used the diameter. Speed needs the radius: half of 1.55 m."; 66.8 → "That is turns per second times radius. Each turn is 2π radians."; about 25,200 → "That is metres per minute. Divide by 60." Right: "Right. A fan half the size of ours, spinning twice as fast, with almost the same tip speed. Now you know why."
2. [L1] "Convert 100,000 lbf of thrust to kN." Answer 444.8 (± 0.5%). Slip 45,359 or 45.4 → "You converted pounds of mass to kilograms. Thrust is a force: 1 lbf = 4.448 N."
3. [L1] "A fuel flow of 20,000 lb/h is how many kg/s?" Answer 2.52 (± 2%). Slip 9,072 → "That is kg per hour. There are 3,600 seconds in an hour."

**Go deeper.**
- [L3] `deeper` **Corrected speed: why engine maps work at any altitude.** "A compressor does not care about rpm. It cares about tip Mach number, and the speed of sound falls as air gets colder. So engineers plot against corrected speed, N/√θ, where θ is inlet temperature over 288.15 K. At 35,000 ft, θ = 0.759. A fan turning 2,300 rpm there is working as hard as 2,640 rpm would at sea level: harder than at take-off." `eq`: `N_corr = N / √θ = 2,300 / 0.871 = 2,640 rpm`. Read: Saravanamuttoo, Rogers, Cohen, Straznicky & Nix, *Gas Turbine Theory* (7th ed., 2017), the section on dimensionless compressor characteristics.
- [L4] `deeper` **Buckingham's Pi theorem.** "If a result depends on n quantities built from k base units, it can be written with n − k dimensionless groups. In 1950 G. I. Taylor used this, and a few published photographs, to estimate the energy of the first atomic test: R = C (E t² / ρ)^(1/5)." Read: Buckingham, "On physically similar systems", *Physical Review* 4 (1914); Taylor, "The formation of a blast wave by a very intense explosion. II", *Proc. R. Soc. A* 201 (1950).
- [L5] `deeper` **Incomplete similarity.** "A scaled rig can match Mach number or Reynolds number, rarely both. How to correct rig data to engine conditions is still an active question for efficiency claims of a tenth of a percent." Read: Barenblatt, *Scaling, Self-similarity, and Intermediate Asymptotics* (1996).
- Also read [L1 to L2]: Stroud & Booth, *Engineering Mathematics*; BIPM, *The International System of Units* (9th ed., 2019).

**Check yourself.**
1. "One full turn is how many radians?" 3.14 / **6.28** / 57.3 / 360. 3.14: "That is π, half a turn." 57.3: "That is how many degrees are in one radian." 360: "Degrees, not radians." Beat: Intuition.
2. "Two fans have the same tip speed. Fan A is twice the diameter of fan B. A's rpm is…" **half of B's** / the same / double / a quarter. Same: "Same tip speed, bigger circle: it must turn slower." Double: "Other way round." Quarter: "Speed goes with radius, not radius squared." Beat: Maths.
3. "Torque τ is in N·m and spin ω in rad/s. Which could be shaft power, in watts?" **τ ω** / τ ÷ ω / τ ω² / τ² ω. For each wrong one: "Multiply the units out: you do not get N·m/s." Beat: Maths, step 7.
4. "A climb fuel flow reads 8,000 lb/h. Roughly, in kg/s?" **1.0** / 2.2 / 3.6 / 17.6. 2.2: "You divided by 3,600 but left it in pounds." 3.6: "You converted to kg but left it per hour (in thousands)." 17.6: "Dividing by 453.6 turns pounds into something that isn't a flow." Beat: Maths, worked example.
5. "At cruise the air is at −54 °C. At the same rpm, the tip Mach number is…" **higher** / lower / the same. Lower: "Cold air has a lower speed of sound, so the same speed is a bigger Mach number: 1.38 against 1.20." Same: "Speed is the same. Mach is speed divided by the local speed of sound." Beat: Go deeper.

### 7.2 f2 · "How much fuel will I drink on this flight?" · Calculus

Beginner · builds on f1 · prop `ENGINE` side view with fuel tank · unlocks t1, i8 and f3, f4, f7, f9.

**Hook [L1].**
- `say`: "Cover a car's odometer. Could you rebuild it from the speedometer alone? Yes: keep adding up speed × time. Now cover the speedometer. Could you rebuild that from the odometer? Yes: see how fast the distance is growing. Each dial contains the other. That two-way trick is the whole of calculus."
- `say`: "I have the same two dials. My fuel-flow gauge says how fast I am drinking, in kilograms per second. My fuel-used counter says how much I have drunk."

**Intuition.**
- [L1] `instrument` **I-f2 Fly the flight.** Top chart: fuel flow (0 to 3 kg/s) against time (0 to 8.5 h). The default flight is four segments: take-off 2.5 kg/s for 2 min; climb falling in a straight line from 2.0 to 0.9 kg/s over 20 min; cruise 0.70 kg/s for 7 h; descent 0.20 kg/s for 25 min. Four draggable handles: cruise level (0.4 to 1.2), cruise length (1 to 8 h), climb start level (1.2 to 2.4), take-off level (1.5 to 3.0). Bottom chart, sharing the time axis: fuel used (kg), drawn live as the running area. A time cursor (drag or Play, 8 s for the whole flight) shows on the top chart a shaded area up to the cursor and on the bottom chart a tangent line whose slope is labelled with the flow at that moment. Readouts: fuel used so far; flow now. Physics: trapezium rule on the piecewise-linear profile (exact for it). Scene: the fuel pipe's glow and a row of moving dashes follow the flow now; the glass tank (drawn holding 22,000 kg) drains to match fuel used. Compact strip: time cursor, fuel used.
- [L1] `say`: "Top dial to bottom dial: add up the area. Bottom dial to top dial: read the slope. Slope is called the _derivative_. Area is called the _integral_."
- [L1] `predict` (**Wait, what?**): "Take-off is my thirstiest moment: 2.5 kg every second, nearly four times cruise. What share of this whole flight's fuel does the take-off run burn?" Options: "About half" / "About a fifth" / "Under 2%". Reveal: the take-off spike on the chart pulses; its area label "300 kg" sits next to the cruise slab "17,640 kg". "Under 2%: 300 kg out of about 20,000. Height says how hard. Area says how much. A tall, thin spike holds almost nothing. This is why airlines care far more about cruise efficiency than take-off."
- [L1] Mini-interactive **Zoom until it's straight**: the fuel-used curve during the climb with a zoom slider (1× to 200×) centred on a point. A chord between two points either side shrinks as you zoom and its slope readout settles (for example 1.62, 1.47, 1.451, 1.450 kg/s). Copy: "Zoom far enough into any smooth curve and it looks straight. The slope of that straight bit is the derivative. That is all a limit is."

**In the engine.**
- [L1] `say`: "Thrust itself is a derivative. Force is how fast momentum changes. Every second I take 1,200 kg of air and send it out 275 m/s faster than it came in."
- `fact`: "1,200 kg/s × 275 m/s = 330,000 N · my take-off thrust". Scene: a 1 m slab of air is tagged at the inlet and followed through to the exhaust, its speed readout rising.
- [L2] `say`: "The work to squeeze air is an integral too: pressure added up over the change in volume, the same sum your arm does on a bicycle pump. And every conservation law you will meet says one thing: what flows in, minus what flows out, is how fast the amount inside changes."

**The maths.** `steps`:
1. [L1] Average rate. "Fuel used went from 5,000 kg to 5,630 kg in 15 minutes." `Δm/Δt = 630 kg / 900 s = 0.70 kg/s`.
2. [L1] Shrink the interval. "Make Δt smaller and smaller. The value the ratio settles on is the derivative." `ṁ = dm/dt`. "The dot means per second."
3. [L1] Go the other way. "Chop the flight into slices. In each, fuel burned is flow × time. Add them up. With ever thinner slices the sum becomes an integral." `m(t) = ∫₀ᵗ ṁ dt`.
4. [L2] They undo each other. `d/dt ∫₀ᵗ ṁ dt = ṁ(t)`. "This is the fundamental theorem of calculus: slope and area are inverse operations."
5. [L2] Three rules that cover most of engineering. Power: `d/dt (tⁿ) = n tⁿ⁻¹`. Exponential: `d/dt e^(−t/τ) = −(1/τ) e^(−t/τ)`. Chain: `d/dt f(g(t)) = f′(g) · g′(t)`. "The exponential is the one function whose slope is a copy of itself. Tool 5 is built on it."
6. [L2] Thrust from momentum. `F = d(mv)/dt`. "For a steady stream, mass flow ṁ changes speed from V₀ to V_j:" `F = ṁ (V_j − V₀) = 1,200 × (275 − 0) = 330 kN`.
7. [L3] Following the fluid. "A fixed gauge sees ∂u/∂t. A speck of dust riding the flow feels more, because it also moves to where the speed is different." `Du/Dt = ∂u/∂t + u ∂u/∂x`. **Wait, what?** "In a steady nozzle nothing changes at any fixed place, so ∂u/∂t = 0. Yet if the gas speeds up from 150 to 300 m/s over one metre, a particle at the middle feels 225 × 150 = 33,750 m/s², about 3,400 g. Steady does not mean nothing accelerates."

`worked` **Fuel for the flight (one engine).** Take-off `2.5 × 120 = 300 kg`. Climb, a trapezium: `½ (2.0 + 0.9) × 1,200 = 1,740 kg`. Cruise `0.70 × 25,200 = 17,640 kg`. Descent `0.20 × 1,500 = 300 kg`. Total `19,980 kg`, about 20 tonnes.

**Try it.**
1. [L1] "Head-winds are kind and the cruise takes 5 hours instead of 7. Everything else is the same. How much fuel does one engine use?" Do it by dragging the cruise handle or by calculation. Answer 14,940 kg (± 1%). Slip about 2,344 → "0.70 kg/s for 5 hours: turn hours into seconds first (× 3,600)." Right: "Right. Two hours less cruise saved 5 tonnes of fuel on one engine. That is the area you removed."
2. [L2] "During a spool-up, fan speed follows N(t) = 2,600 (1 − e^(−t/1.3)) rpm. How fast is it rising at t = 0, in rpm per second?" Answer 2,000 (± 1%). Hint 1: "Use the exponential rule." Hint 2: "At t = 0 the exponential is 1, so the slope is 2,600 / 1.3."

**Go deeper.**
- [L3] `deeper` **From a lump of fluid to a fixed box.** "Newton's laws are written for a lump of stuff. Engines are easier to study as a fixed box that flow passes through. Reynolds' transport theorem converts one into the other, and it is just the product rule applied to a moving boundary." Read: Anderson, *Fundamentals of Aerodynamics*, chapter 2.
- [L3] `deeper` **Taylor series: why small changes are simple.** `f(x + h) ≈ f(x) + h f′(x)`, error proportional to h². "Every 'exchange rate' in engine design (1% of fan efficiency is worth so much fuel) is a first derivative used this way."
- [L4] `deeper` **Derivatives of whole programs.** "Automatic differentiation applies the chain rule to every line of a code and returns exact derivatives of a simulation with respect to its inputs. The reverse mode is the adjoint method of tool 11." Read: Griewank & Walther, *Evaluating Derivatives* (2nd ed., SIAM, 2008).
- Also read [L1 to L2]: Thompson, *Calculus Made Easy* (1910); Strang, *Calculus*; Kreyszig, *Advanced Engineering Mathematics*.

**Check yourself.**
1. "My fuel-flow gauge is to my fuel-used counter as…" **a speedometer is to an odometer** / an odometer is to a speedometer / a clock is to a calendar. Second: "Other way round: flow is the rate, like speed." Third: "Both of those measure time." Beat: Hook.
2. "In cruise the fuel-used line is straight and sloping up. Fuel flow is…" **constant** / rising / falling / zero. Rising: "A rising flow would bend the line upwards." Zero: "Zero flow would make the line flat." Beat: Intuition.
3. "500 kg/s of air is sped up by 200 m/s. Thrust?" 2.5 kN / **100 kN** / 700 kN / 100 N. 2.5: "You divided. Thrust is mass flow times the change in speed." 700: "You added." 100 N: "Check the powers of ten: 500 × 200 = 100,000 N." Beat: In the engine.
4. "Engine A burns 2.5 kg/s for 2 minutes. Engine B burns 0.5 kg/s for 12 minutes. Which burns more?" A / **B** / the same. A: "Higher is not more. A burns 300 kg, B burns 360 kg. Area, not height." Beat: Intuition.
5. [L3] "In a steady flow through a narrowing nozzle, a speck of dust…" **accelerates, although no gauge reading changes** / keeps a constant speed, because the flow is steady / slows down. Second: "Steady means nothing changes at a fixed point. The speck moves to points where the flow is faster." Beat: Maths, step 7.

### 7.3 f5 · "What is holding me on the wing?" · Newtonian mechanics & statics

Beginner · builds on f1 · prop `ENGINE` side view, pylon, `ARROWS` · unlocks a1, t4, x2, s1 and f6.

**Hook [L1].**
- `say`: "Let go of an untied balloon. It doesn't push on the room behind it; it would fly just as well in space. It throws air one way and gets shoved the other. I do the same, with a tonne of air every second."
- `predict` (**Wait, what?**): "I make 330 kN of thrust. Where on me does that forward push actually land?" Options: "On the nozzle at the back, where the jet leaves" / "On the turbine" / "On the compressor blades and the front of the combustor". Reveal: scene ghosts the casing and draws a force arrow on each module, forward or backward. "Not the nozzle. The nozzle and the turbine are pushed backwards: they are drag. The forward push lands where pressure is high on surfaces that face rearwards: the compressor blades and the combustor's front wall. In a classic turbojet, Rolls-Royce's own figures are: forward 57,836 lbf (compressor 19,049, diffuser 2,186, combustor 34,182, exhaust cone 2,419), backward 46,678 lbf (turbine 41,091, nozzle 5,587). What is left, 11,158 lbf, about 50 kN, is the thrust." Then: "On a big turbofan like me it is simpler: about four-fifths of the thrust is my fan blades pulling me forward like a propeller."

**Intuition.**
- [L1] `say`: "To see what a thing feels, cut it free in your mind and draw every force on it. Engineers call the sketch a _free-body diagram_. It is the most useful drawing you will ever learn."
- [L1] `instrument` **I-f5 Free body.** Scene: the engine becomes an outline; four arrows with value labels: Thrust (forward, on the axis), Weight (down, 1.0 m behind the front mount), Front mount and Rear mount (vertical, at the pylon, 2.5 m apart; the front mount also carries the horizontal reaction, drawn as a fifth, horizontal arrow). The thrust line is 1.2 m below the mounts. Controls: Thrust (0 to 330 kN, default 20, "idle"); switch "Show moments" (draws the two turning effects about the front mount as curved arrows with their kN·m values). Readouts: front mount vertical load; rear mount vertical load. Physics, with W = 58.9 kN, a = 1.0, h = 1.2, L = 2.5 m: `B = (W a + T h)/L`, `A = W − B`. Check values: T = 0 → A = +35.3, B = +23.5 kN; T = 330 → A = −123.1, B = +181.9 kN; A = 0 at T = 73.6 kN. Arrow lengths are proportional to force (1 m per 100 kN, minimum visible 0.15 m); an arrow flips through zero with its label, never jumps. No chart. Compact strip: Thrust, front mount readout.
- [L1] `predict` (**Wait, what?**): "At idle both mounts hold me up. At full thrust, what is the front mount doing?" Options: "Holding up even more" / "Carrying almost nothing" / "Pulling me down". Reveal: slider sweeps to 330. "Pulling me down, with 123 kN: twice my weight. My thrust acts 1.2 m below the mounts, so it tries to tip my nose up, the same way a motorbike's front wheel lifts when the rider opens the throttle. The rear mount carries 182 kN. This is a simplified two-mount picture (real pylons add thrust links to tame it), but the nose-up twist is real and it bends an engine's casing slightly at take-off."

**In the engine.**
- [L1] `fact` ×2: "330 kN · thrust at take-off" · "58.9 kN · my weight". `say`: "I push forward with more than five times my own weight."
- [L2] `say`: "Moving in a circle needs a force towards the centre. Each fan blade wants to fly off in a straight line; its root says no, with 890 kN. Newton's first law is the reason engines have containment rings."
- [L2] `say`: "At cruise I swallow 585 kg/s at 250 m/s and blow it out at 344 m/s. Only the change counts: 585 × 94 = 55 kN."

**The maths.** `steps`:
1. [L1] Newton's second law, the grown-up version. `F = d(mv)/dt`. "Force is how fast momentum changes."
2. [L1] For a steady stream. `F = ṁ (V_j − V₀)`; take-off: `1,200 × (275 − 0) = 330 kN`.
3. [L1] Newton's third law. "I push the air back with 330 kN, so the air pushes me forward with 330 kN. Same size, opposite direction, on different bodies."
4. [L1] Cut me free. "Replace the pylon by the forces it puts on me: A (front mount, vertical), B (rear mount, vertical), H (front mount, horizontal)."
5. [L2] Nothing is accelerating, so forces balance. Along the axis: `H = T`. Vertically: `A + B = W`.
6. [L2] And nothing is starting to spin, so turning effects balance. "A _moment_ is force × distance from the pivot. About the front mount:" `B L = W a + T h`, so `B = (58.9 × 1.0 + 330 × 1.2) / 2.5 = 181.9 kN`, `A = 58.9 − 181.9 = −123.1 kN`. "The minus sign is the answer: A points down."
7. [L2] Circular motion. `a = ω² r`, so `F = m ω² r = 12 × 272.3² × 1.0 = 889.6 kN`.
8. [L3] The full thrust equation. "If the jet leaves at a pressure above the air outside, that pressure pushes on the exit area too." `F = ṁ (V_j − V₀) + (p_e − p₀) A_e`.

`worked` **Mount loads at idle and at take-off**: the two cases of step 6 with numbers (T = 0: B = 23.5, A = 35.3; T = 330: B = 181.9, A = −123.1), each ending with a check line `A + B = 58.9 ✓`.

**Try it.**
1. [L1] On the stage: "Slide the thrust until the front mount carries no vertical load at all. What thrust is that?" The task reads the slider; accept 72 to 75 kN (answer 73.6). Right: "Right. Above about 74 kN, less than a quarter of full thrust, the front mount switches from holding me up to holding me down." Show me how: `A = 0 → B = W → T = W (L − a)/h = 58.9 × 1.5 / 1.2 = 73.6 kN`.
2. [L1] "At cruise, 585 kg/s enters at 250 m/s and leaves at 344 m/s. Thrust, in kN?" Answer 55.0 (± 2%). Slip 201 → "That is the push of the jet alone. The air arrived already moving at 250 m/s; only the change in speed counts."

**Go deeper.**
- [L3] `deeper` **Loads when things go wrong.** "A released fan blade leaves an unbalance of 890 kN turning 43 times a second. The mounts, pylon and wing are sized by that case, not by thrust. A spinning rotor also resists being tilted: pitch the aircraft at 3° per second and the LP spool answers with a gyroscopic moment of J ω Ω = 300 × 272 × 0.052 ≈ 4 kN·m, at right angles to the pitch."
- [L4] `deeper` **Energy instead of forces.** "Lagrange's method writes kinetic minus potential energy and differentiates. No free-body diagrams, no internal forces. It is how rotor-dynamics models are derived." Read: Goldstein, Poole & Safko, *Classical Mechanics* (3rd ed.).
- [L5] `deeper` **Where does thrust end and drag begin?** "When an engine swallows the aircraft's own boundary layer, 'thrust' and 'drag' stop being separable. Power-balance bookkeeping replaces force bookkeeping." Read: Drela, "Power balance in aerodynamic flows", *AIAA Journal* 47 (2009).
- Also read: Meriam, Kraige & Bolton, *Engineering Mechanics: Statics*; Mattingly, *Elements of Propulsion: Gas Turbines and Rockets* (2006), chapter 1; Rolls-Royce, *The Jet Engine* (5th ed., 1986), the chapter on thrust distribution; Hill & Peterson, *Mechanics and Thermodynamics of Propulsion* (2nd ed.), chapter 5; Cumpsty & Heyes, *Jet Propulsion* (3rd ed., 2015).

**Check yourself.**
1. "A rocket works in empty space because…" **it throws mass backwards, and that mass pushes it forwards** / it pushes against the air behind it / it pushes against the launch pad. Second: "There is no air in space, and it still works." Third: "Only for the first instant." Beat: Hook.
2. "Double the airflow and halve the speed increase. Thrust is…" **the same** / halved / doubled. "Thrust is the product of the two. (The slower jet also wastes less energy: that is the idea behind big fans, and tool 11.)" Beat: Maths.
3. "In the two-mount picture, more thrust makes the rear mount load…" **bigger** / smaller / no different. Smaller: "The thrust line is below the mounts, so thrust tries to tip my nose up and my tail down. The rear mount must pull up harder to stop that." No different: "Thrust is off-centre, so it creates a turning effect the mounts must react." Beat: Intuition.
4. "Halve the rpm. The pull on a fan blade root becomes…" 445 kN / **222 kN** / 890 kN / 111 kN. 445: "Force goes with spin squared, not spin." 111: "One factor of two too many." Beat: Maths, step 7.
5. "Which of these does not belong on my free-body diagram?" **The force I put on the pylon** / my weight / the air's push on me / the mounts' forces on me. "A free-body diagram shows only forces acting on the body. My push on the pylon acts on the pylon." Beat: Intuition.

### 7.4 f3 · "What wind does my blade feel?" · Vectors & linear algebra

Intermediate · builds on f2 · props `BLADE`, `ARROWS` · unlocks t5, m1, k10 and f8, f11, f13.

**Hook [L1].**
- `say`: "Rain is falling straight down. You start to run, and now it hits you in the face. The rain did not change. You did. What you feel is the rain's velocity minus your own, and to subtract velocities you need arrows."
- `predict` (**Wait, what?**): "I'm parked on the runway at full power. Air flows into me at Mach 0.5. What Mach number does the tip of my fan blade feel?" Options: "0.5" / "1.2" / "1.3". Reveal: at the tip ring, the blue arrow `c` (170 m/s, along the axis), the ink arrow `U` (408 m/s, around the rim) and the orange arrow `w` closing the triangle (442 m/s). "Mach 1.3: more than either. The air comes in along the axis, the blade crosses it sideways, and the two combine by Pythagoras. The blade lives in its own supersonic wind while the aircraft has not moved a metre."

**Intuition.**
- [L1] `say`: "A _vector_ is a number with a direction: an arrow. Add arrows nose to tail. Subtract by flipping one. Slide the ring and watch the blade's wind change."
- [L1] `instrument` **I-f3 Velocity triangle.** Controls: Radius ring (0.45 to 1.50 m, default 1.50; draggable on the blade); Spin (0 to 2,600 rpm, default 2,600); Air speed in (100 to 220 m/s, default 170). Chart: the triangle to scale, axis horizontal, `c` blue labelled "air, c", `U` ink labelled "blade, U", `w` orange labelled "what the blade feels, w", the angle β marked from the axis, and a thin blade-section outline that rotates so its nose points into `w`. Readouts: `|w|` in m/s; β in degrees; relative Mach. Physics: `U = ωr`, `w = (c, −U)`, `|w| = √(c² + U²)`, `β = atan(U/c)`. Check values at 2,600 rpm and 170 m/s: tip U 408.4, w 442.4, β 67.4°, Mach 1.30; r = 1.0 m: U 272.3, w 321.0, β 58.0°; hub: U 122.5, w 209.6, β 35.8°. Scene: the same three arrows at the ring on the real blade; a "ghost" section at hub and tip stays visible so the twist between them, 31.6°, can be seen and is labelled. Compact strip: Radius, β readout.
- [L1] `say`: "At the hub the wind comes from 36° off the axis. At the tip, from 67°. One blade, two winds, so the blade is twisted 32° to face both. Every fan, propeller and wind turbine is twisted for this reason."
- [L2] Mini-interactive **A matrix is a machine**: a 2D grid with two draggable basis arrows (î to (a, c), ĵ to (b, d)); the grid, a sketched blade section and a unit circle deform live; the matrix `[[a, b], [c, d]]` is shown with values. Directions that stay on their own line are drawn as glowing lines with their stretch factor λ. Preset chips: "Stretch" `[[2,0],[0,0.5]]`, "Shear" `[[1,1],[0,1]]`, "Rotate 30°", "Two coupled blades" `[[2,1],[1,2]]` (λ = 3 along (1, 1), λ = 1 along (1, −1)). Copy: "A matrix eats an arrow and returns a new one. Most arrows get turned. A few special directions only get stretched: the _eigenvectors_. The stretch is the _eigenvalue_. Remember them: they come back as vibration modes in tool 6 and as principal stresses in tool 12."
- [L2] `predict` (**Wait, what?**), shown when "Rotate 30°" is chosen: "How many directions does a rotation leave pointing the same way?" Options: "Two" / "One" / "None". Reveal: "None, in the real plane. Its eigenvalues are complex numbers, and that is not a failure: complex eigenvalues are how the maths says 'this thing goes round and round'. Every oscillation in this course hides a pair of them."

**In the engine [L2].**
- `say`: "Here is the most important sum in turbomachinery, and it is one multiplication of two arrows. The work my fan does on each kilogram of air is blade speed times how much swirl it adds."
- `eq`: `work per kg = U × Δc_θ = 272.3 × 120 = 32,700 J/kg` (mid-span, r = 1.0 m; Δc_θ is the swirl the blade adds).
- `fact` ×3: "39 MW · fan power (1,200 kg/s × 32.7 kJ/kg)" · "144 kN·m · torque in the LP shaft" · "1.40 · fan pressure ratio that results". Note under the facts, 14 px: "Pressure ratio from a 32.5 K temperature rise at 90% efficiency."

**The maths.** `steps`:
1. [L1] Components. "Split each arrow into an along-the-axis part and an around-the-rim part." `c = (170, 0)`, `U = (0, 408.4)` m/s.
2. [L1] Subtract. `w = c − U = (170, −408.4)`.
3. [L1] Size and angle. `|w| = √(170² + 408.4²) = 442.4 m/s`; `tan β = 408.4 / 170`, `β = 67.4°`.
4. [L2] The dot product. `a · b = a_x b_x + a_y b_y = |a| |b| cos θ`. "It measures how much of one arrow lies along the other. Power is force dotted with velocity: only the part of a force along the motion does work."
5. [L2] Euler's work equation. "Blade force around the rim, times blade speed:" `w_s = U Δc_θ`.
6. [L2] The cross product. `τ = r × F`. "It measures turning effect. For the whole fan," `torque = P / ω = 39.2 MW / 272.3 = 144 kN·m`.
7. [L2] A rotation as a matrix. `R(φ) = [[cos φ, −sin φ], [sin φ, cos φ]]`. "Multiply a vector by R to see it from axes turned by φ. This is how we move between the engine's view and the blade's view."
8. [L3] Eigenvalues. `A v = λ v`, found from `det(A − λI) = 0`. "For two identical blades joined through a disc, stiffness matrix k [[2, −1], [−1, 2]]: λ = k with v = (1, 1), both swinging together; λ = 3k with v = (1, −1), swinging against each other. Two modes, frequencies in the ratio 1 : √3."
9. [L4] Any matrix is rotate, stretch, rotate. `A = U Σ Vᵀ` (the singular value decomposition). "Least-squares fitting, data compression and reduced-order flow models all stand on this."

`worked` **The triangle at mid-span.** `U = 272.3 × 1.0 = 272.3`; `|w| = √(170² + 272.3²) = 321.0 m/s`; `β = atan(272.3/170) = 58.0°`; relative Mach `321.0/340.3 = 0.94`.

**Try it.**
1. [L1] "Find the angle of the wind at the hub (r = 0.45 m), measured from the axis." Stage or calculation. Answer 35.8° (± 1°). Slip 54.2 → "That is measured from the plane of the fan. We measure from the axis." Slip 67.4 → "That is the tip."
2. [L1] "So how many degrees must the blade twist between hub and tip?" Answer 31.6 (± 1.5).
3. [L3] "The matrix [[2, 1], [1, 2]] has an eigenvalue 3. What is the other?" Answer 1. Hint: "The eigenvalues of a 2 × 2 matrix add up to the sum of its diagonal."

**Go deeper.**
- [L3] `deeper` **A million equations at once.** "A flow simulation is one giant A x = b with 10⁸ unknowns. Nobody inverts A. Tool 10 shows what is done instead."
- [L4] `deeper` **Why bladed discs vibrate in travelling waves.** "A perfectly repeating ring of N blades gives a _circulant_ matrix, and every circulant matrix has the same eigenvectors: the discrete Fourier modes. That is why engineers count 'nodal diameters'." Read: Strang, *Introduction to Linear Algebra* (5th ed.), and his MIT 18.06 lectures.
- [L5] `deeper` **When eigenvalues mislead.** "For matrices whose eigenvectors are far from perpendicular, every eigenvalue can say 'stable' while a disturbance first grows a hundredfold. This is one route by which smooth flow on a blade turns turbulent." Read: Trefethen, Trefethen, Reddy & Driscoll, "Hydrodynamic stability without eigenvalues", *Science* 261 (1993); Trefethen & Bau, *Numerical Linear Algebra* (1997).
- Also read: Dixon & Hall, *Fluid Mechanics and Thermodynamics of Turbomachinery* (7th ed.), the chapters on velocity triangles.

**Check yourself.**
1. "Rain falls straight down at 8 m/s. You cycle at 6 m/s. How fast does the rain hit you?" **10 m/s** / 14 / 2 / 8. 14: "Arrows at right angles add by Pythagoras, not by simple addition." 8: "Your own motion adds a sideways part." Beat: Hook.
2. "Why are fan blades twisted?" **Blade speed grows with radius but the incoming air speed doesn't, so the wind direction changes along the blade** / To make them stiffer / To reduce weight. "Twist follows the velocity triangle. Stiffness and weight are handled other ways." Beat: Intuition.
3. "Same rpm, same added swirl, twice the radius. Work per kilogram is…" **doubled** / the same / four times. "U doubles; work is U × Δc_θ." Beat: In the engine.
4. [L3] "An eigenvector of a matrix is a direction the matrix…" **only stretches** / turns by 90° / always shrinks to zero. Beat: Intuition.
5. [L3] "A system's matrix has eigenvalues that are a complex pair. The system…" **oscillates** / cannot exist / stays perfectly still. "Complex eigenvalues are rotation in disguise." Beat: Intuition.

### 7.5 f4 · "Why can't I answer the throttle instantly?" · Ordinary differential equations

Intermediate · builds on f2 · prop `ENGINE` with spools shown · unlocks t6, c10, b4, h1, k1, n5 and f6, f8, f11, f12.

**Hook [L1].**
- `predict` (**Wait, what?**): "You pour tea at 90 °C and will drink it in ten minutes. You want it as hot as possible. When do you add the cold milk?" Options: "Now" / "Just before drinking" / "It makes no difference". Reveal: two cooling curves race for ten minutes on a small chart (room 20 °C, 200 g of tea, 25 g of milk at 5 °C, time constant 20 minutes): milk now ends at 56.7 °C, milk later at 56.1 °C. "Now. A hotter cup loses heat faster. Cool it early and it leaks less for the whole ten minutes."
- `say`: "How fast it changes depends on where it is now. That one sentence is a _differential equation_, and I obey dozens of them."

**Intuition.**
- [L1] `say`: "Slam my thrust lever forward. My fuel flow can jump in a fraction of a second. My fan and its shaft, about a tonne of spinning metal, cannot. It chases the target. On the last stretch it slows more and more as the gap closes: that is the curve on the chart. In a real slam I start slower than the curve, because my fuel computer holds the fuel back."
- [L1] `instrument` **I-f4 Spool-up.** Controls: a thrust lever (the tree's lever control; two detents, "Idle" = 25% fan speed and "Take-off" = 100%); Time constant τ (0.3 to 4.0 s, default 1.3); Play / Reset. Chart: time 0 to 10 s; fan speed in % (ink), its target (dashed ghost), thrust in % (orange, right-hand label); markers at τ, 2τ, 3τ labelled 63%, 86%, 95% of the gap; a vertical flag where thrust passes 95%. Readouts: fan speed now; thrust now; time to 95% thrust. Physics: `τ dN/dt = N_target − N`, exact solution `N = N_t + (N_0 − N_t) e^(−t/τ)`; thrust % = `100 (N/100)^2.4` (ESN 011's own engine model from about half speed up). Check values: τ = 1.3 → 95% thrust at 4.64 s; τ = 1.40 → 5.00 s; τ = 2.0 → 7.14 s. Scene: both spools spin and the combustor glow follows; a faint after-image of the fan at target speed shows the gap; flow dashes thicken with thrust. Compact strip: lever, τ, time-to-95% readout.
- [L1] `predict` (**Wait, what?**): "When my fan reaches 80% of its take-off speed, how much of my take-off thrust do I have?" Options: "About 80%" / "About 60%" / "About 40%". Reveal: the orange curve's value at the 80% point is flagged: 59%. "About 60%. Near full speed my thrust climbs roughly with fan speed to the power 2.4, so most of it arrives in the last stretch. This is why crews keep engines spooled up on the approach: from low idle, the first seconds of a go-around give almost nothing."

**In the engine.**
- [L1] `fact`: "5 seconds · the longest an engine may take from flight idle to 95% of take-off thrust (certification rules: 14 CFR 33.73, EASA CS-E 745)".
- [L2] `say`: "The same lazy curve is everywhere in me. A thermocouple reads late because its bead must warm up. A turbine disc takes minutes to heat through, so my tip clearances keep changing long after take-off. Different time constants, one equation."
- [L2] `say`: "What sets my τ? Spare torque and inertia. To speed the fan up by 2,000 rpm every second needs 300 kg·m² × 209 rad/s² = 63 kN·m of torque over and above the 144 kN·m it takes just to keep turning."
- [L2] 14 px note: "A real engine is not exactly first order: the controller holds fuel back so the compressor does not stall. So a full slam starts slower than this curve and takes longer. The curve fits the last stretch, and gives the shortest time you could hope for with this time constant."

**The maths.** `steps`:
1. [L1] Write the sentence as an equation. "Rate of change is proportional to the gap." `dN/dt = (N_target − N) / τ`.
2. [L1] Meet τ. "It has units of seconds. It is how long the journey would take if the starting pace were kept up."
3. [L2] Solve it. "We need a function whose slope is a copy of itself: the exponential." `N(t) = N_t + (N_0 − N_t) e^(−t/τ)`. "Differentiate it and you get back step 1. Try."
4. [L2] The 63, 86, 95 rule. `1 − e⁻¹ = 0.632`, `1 − e⁻² = 0.865`, `1 − e⁻³ = 0.950`. "One τ: about two-thirds of the way. Three τ: as good as there. Never exactly there."
5. [L2] Where it came from. `J dω/dt = Q_turbine − Q_compressor`. "Newton's second law for rotation: inertia times angular acceleration equals spare torque."
6. [L2] Second order. `m ẍ + c ẋ + k x = F(t)`. "Add a spring and the system can overshoot and ring. Natural frequency ω_n = √(k/m); damping ratio ζ = c / (2√(km)). Tool 6 lives here."
7. [L3] Many equations at once. `ẋ = A x`, solutions `e^(λt)` with λ the eigenvalues of A. "Stable if every λ has a negative real part. Complex λ: it oscillates on the way."
8. [L3] When there is no formula. "My real torque curves are tables, not algebra. Then we step forward in small time steps: tool 10."

`worked` **Could τ = 1.3 s meet the 5-second rule?** Need 95% thrust: `N = 0.95^(1/2.4) = 97.9%`. Gap left: `(100 − 97.89)/(100 − 25) = 0.0282`. `t = −τ ln(0.0282) = 1.3 × 3.57 = 4.64 s`. Yes, on the simple curve; the fuel limit at the start adds time.

**Try it.**
1. [L1] On the stage: "Find the slowest time constant that still meets the 5-second rule." Reads the τ slider after a run; accept 1.36 to 1.42 (answer 1.40). Right: "Right. Anything lazier than about 1.4 seconds misses the rule, even with no fuel limit in the way."
2. [L2] "Tea at 90 °C in a 20 °C room, time constant 20 minutes. Its temperature after 20 minutes?" Answer 45.8 °C (± 0.5). Slip 55 → "It does not lose half the gap in one time constant. It loses 63% of it."

**Go deeper.**
- [L3] `deeper` **Stiff systems.** "Inside me, chemistry settles in microseconds and discs warm over minutes. An equation with both is called stiff, and simple time-stepping needs absurdly small steps. Implicit methods fix that." Read: Hairer & Wanner, *Solving Ordinary Differential Equations II* (2nd ed., 1996).
- [L4] `deeper` **Surge is a limit cycle.** "A compressor and the volume behind it form a non-linear oscillator. Below a critical value of one parameter, B, a disturbance becomes rotating stall; above it, the whole flow reverses and refills, over and over." Read: Greitzer, "Surge and rotating stall in axial flow compressors", *J. Eng. Power* 98 (1976); Moore & Greitzer, "A theory of post-stall transients in axial compression systems", *J. Eng. Gas Turbines Power* 108 (1986); Strogatz, *Nonlinear Dynamics and Chaos*.
- [L5] `deeper` **Equations with a memory.** "A flame answers a pressure wave after a delay. Delay differential equations have infinitely many eigenvalues, and they are why combustors can 'sing' themselves to destruction. Predicting that reliably is open research."
- Also read: Boyce & DiPrima, *Elementary Differential Equations and Boundary Value Problems*; Walsh & Fletcher, *Gas Turbine Performance* (2nd ed., 2004), the chapter on transients.

**Check yourself.**
1. "After one time constant, a first-order system has covered…" 50% / **63%** / 95% / 100% of the gap. 50%: "That would be a half-life, which is 0.69 τ." 100%: "It never quite arrives." Beat: Maths, step 4.
2. "When is a cup of tea cooling fastest?" **Right after pouring** / at the end / at a steady rate throughout. "The rate follows the gap to room temperature, and the gap is biggest at the start." Beat: Hook.
3. "Halve τ. The time to reach 95% is…" **halved** / unchanged / quartered. "Every time in the solution is measured in units of τ." Beat: Intuition.
4. "At 80% of take-off fan speed I make about…" 80% / **59%** / 41% of take-off thrust. 41%: "That would be speed to the fourth power. It is roughly the power 2.4."
5. [L3] "ẋ = A x settles down if every eigenvalue of A…" **has a negative real part** / is a real number / is smaller than 1. Third: "That is the test for a step-by-step map, not for a continuous system." Beat: Maths, step 7.

### 7.6 f6 · "Why could a puff of air snap my blade?" · Dynamics & vibration

Intermediate · builds on f5, f4 · props `BLADE`, `ARROWS` · unlocks s5, s6, s7. Hands-on in the tree: the ruler experiment (§9.3).

**Hook [L1].**
- `say`: "Push a child on a swing with one finger. Push at any old time and nothing much happens. Push once per swing, in step, and soon they are flying. You added almost no force. You added rhythm."
- `say`: "My blades are swings. Every strut, vane and gust they pass gives them a small push. If the pushes arrive at the blade's own rhythm, small becomes deadly."

**Intuition.**
- [L1] `instrument` **I-f6a Find the resonance.** Controls: Push rhythm, as a ratio to the blade's own frequency (0 to 3.0, default 0.3); Damping ζ (0.002 to 0.30, logarithmic, default 0.02). Chart: magnification (how many times bigger than a slow push would give; log axis 0.1 to 500) against the ratio; the curve redraws with ζ; the learner's point in accent. Readouts: magnification; lag of blade behind push, in degrees. Physics: `M = 1/√((1 − r²)² + (2ζr)²)`, `lag = atan2(2ζr, 1 − r²)`. Check values: r = 1, ζ = 0.02 → 25; r = 1, ζ = 0.002 → 250; r = 2, ζ = 0.02 → 0.333; r → 0 → 1. Scene: the clamped blade sways in its first bending shape; pulses of "push" arrive as faint rings from upstream; tip travel = 2 mm × M, capped at 250 mm, with a steady (never flashing) label "it would have broken" when capped; motion shown at ≤ 3 Hz with the readout "shown slowed down". Compact strip: Push rhythm, magnification readout.
- [L1] `say`: "A bare titanium blade barely damps itself: ζ is about 0.002. At resonance that multiplies every push by 250. A 100 N flutter of air acts like 25 kN."
- [L1] `predict` (**Wait, what?**): "A washing machine shudders as it speeds up through one particular speed. If we keep spinning a slightly unbalanced rotor faster and faster, well past that speed, its shaking will…" Options: "Keep getting worse" / "Settle to a small, steady wobble" / "Stay the same as at the bad speed". Reveal: the point slides to r = 3; M falls below 1 and the lag reads 180°. "Settle. Far above resonance the rotor stops fighting and simply spins around its own centre of mass. Faster is calmer. Many of my shafts are designed to run above their first critical speed, passing through it quickly with oil-film dampers to help."
- [L2] `instrument` **I-f6b Campbell diagram.** Chart: fan speed 0 to 3,000 rpm across; frequency 0 to 200 Hz up; the blade's frequency line (ink); straight "engine order" lines 1 EO to 4 EO from the origin (ghost, labelled at their ends: "1 push per turn" … "4 pushes per turn"); the running range 650 to 2,600 rpm shaded; crossings ringed in accent, with rpm flags if inside the range. Controls: Blade frequency at rest f₀ (40 to 120 Hz, default 60); switch "Spin stiffening" (default on, S = 1.5). Readouts: crossings inside the running range, listed. Physics: `f = √(f₀² + S (N/60)²)`; crossing of order k at `N = 60 f₀ / √(k² − S)` when k² > S. Check values (f₀ = 60, S = 1.5): f at 2,600 rpm = 80.1 Hz; 2 EO at 2,277 rpm (75.9 Hz); 3 EO at 1,315 rpm; 4 EO at 945 rpm; 1 EO never. Scene: fan turns at the cursor rpm; at a crossing the blade's sway grows.
- [L2] `say` (**Wait, what?** eyebrow): "Notice the blade's line curves upwards. Spinning pulls the blade taut, like tightening a guitar string, and its note rises from 60 Hz at rest to 80 Hz at take-off. With enough stiffening, the once-per-turn line can never catch it."

**In the engine [L2].**
- `fact` ×3: "43 turns a second · my fan at take-off" · "780 Hz · blades passing a fixed point (18 × 43.3)" · "250× · amplification of a bare titanium blade at resonance".
- `say`: "'Engine order k' means k pushes per turn: one from a cross-wind, a handful from struts, dozens from vanes. Designers plot every blade's notes against every order, and make sure no strong crossing sits where I spend my time. The picture is called a Campbell diagram, after Wilfred Campbell, who drew the first in 1924."
- `say`: "The LP spool at take-off stores about 11 MJ, the energy of a 1.5-tonne car at 440 km/h. That is why spinning things are treated with respect."

**The maths.** `steps`:
1. [L1] A spring pulls back in proportion to stretch. `m ẍ = −k x`.
2. [L2] Its solution is a sine wave. `ω_n = √(k/m)`, `f_n = ω_n / 2π`. "Stiffer: higher note. Heavier: lower note."
3. [L2] A shortcut you can use at home. `f_n = (1/2π) √(g/δ)`, where δ is how far the thing sags under its own load. "Sag of 6 cm: 2.0 Hz. No stiffness or mass needed."
4. [L2] Add damping and a rhythmic push. `m ẍ + c ẋ + k x = F₀ sin ωt`, with `ζ = c / (2√(km))`.
5. [L2] The steady answer. `M = 1 / √((1 − r²)² + (2ζr)²)`, `r = ω/ω_n`. "At r = 1 the first bracket vanishes and only damping is left:" `M = 1/(2ζ)`.
6. [L2] Timing. "Below resonance the mass moves with the push. At resonance it lags a quarter of a cycle. Far above, it moves opposite, and less than a slow push would move it."
7. [L3] A spinning blade. `f² = f₀² + S Ω²` (Ω in turns per second, S about 1 to 2 for first bending). Pushes arrive at `f = kΩ`. They meet at `Ω = f₀ / √(k² − S)`.
8. [L3] A clamped strip (a ruler, or a blade as a first guess). `f₁ = 0.162 (t / L²) √(E/ρ)`, thickness t, overhang L. "Note what is missing: the width."
9. [L3] Spinning bodies. `Q = J α`, `KE = ½ J ω² = ½ × 300 × 272.3² = 11.1 MJ`.

`worked` **Is the 2 EO crossing a problem?** `Ω = 60 / √(4 − 1.5) = 37.9 turns/s = 2,277 rpm`. Inside the running range, close to climb power. It must be moved or damped. To push it above 2,600 rpm: `f₀ > 43.3 × √2.5 = 68.5 Hz`.

**Try it.**
1. [L2] On the Campbell diagram: "Raise the blade's at-rest frequency until the 2-per-turn crossing leaves my running range." Reads f₀; accept 68.5 to 72. Right: "Right. A stiffer blade moves the crossing above take-off speed. Check what it did to the 3-per-turn crossing, though: solving one resonance can create another. That is real blade design."
2. [L2] "With ζ = 0.002, a 100 N push at resonance acts like a steady force of how many kN?" Answer 25 (± 2%).
3. [L3] "A steel rule 1.0 mm thick overhangs a desk by 250 mm (E = 200 GPa, ρ = 7,850 kg/m³). Its first natural frequency?" Answer 13.0 Hz (± 5%). Then: "Now go and measure it: experiment 1 in the lab."

**Go deeper.**
- [L3] `deeper` **Many masses, many modes.** "A real blade has a family of shapes: first bend, first twist, second bend. Each is an eigenvector of the stiffness and mass matrices, each has its own line on the Campbell diagram." Read: Thomson & Dahleh, *Theory of Vibration with Applications* (5th ed.); Ewins, *Modal Testing* (2nd ed., 2000).
- [L4] `deeper` **Rotordynamics.** "A flexible shaft with a disc (the Jeffcott rotor) whirls. Gyroscopic effects split each critical speed into a forward and a backward branch." Read: Jeffcott, "The lateral vibration of loaded shafts in the neighbourhood of a whirling speed", *Phil. Mag.* 37 (1919); Childs, *Turbomachinery Rotordynamics* (1993).
- [L4] `deeper` **Flutter: vibration that feeds itself.** "No engine order needed. If the air does positive work on a moving blade each cycle, the damping is negative and the motion grows until something gives."
- [L5] `deeper` **Mistuning.** "No two blades are identical. Tiny differences can trap vibration energy in a few blades; a classical bound says the worst blade can see up to (1 + √N)/2 times the tuned amplitude, 2.6 times for my 18. Predicting and exploiting this is active research." Read: Whitehead, "Effect of mistuning on the vibration of turbomachine blades induced by wakes", *J. Mech. Eng. Sci.* 8 (1966); Castanier & Pierre, "Modeling and analysis of mistuned bladed disk vibration", *J. Propulsion and Power* 22 (2006).
- Also read: Den Hartog, *Mechanical Vibrations* (1956); Campbell, "The protection of steam-turbine disk wheels from axial vibration", *Trans. ASME* 46 (1924).

**Check yourself.**
1. "Resonance happens when…" **the pushes arrive at the object's own natural frequency** / the force is at its largest / there is a lot of damping. Beat: Hook.
2. "Make the mass on a spring four times heavier. Its natural frequency…" **halves** / quarters / doubles. Quarters: "Frequency goes with the square root of 1/mass." Beat: Maths, step 2.
3. "Less damping makes the resonance peak…" **taller and sharper** / lower / move to a much higher frequency. Beat: Intuition.
4. "Far above resonance, a pushed mass moves…" **opposite to the push, and only a little** / more and more / exactly with the push. "This is why a washing machine calms down at full spin." Beat: Intuition.
5. [L3] "A blade rings at 60 Hz at rest; S = 1.5. At 2,600 rpm (43.3 turns/s) it rings at about…" 60 / **80** / 103 Hz. 103: "Frequencies add as squares: √(60² + 1.5 × 43.3²)." Beat: Maths, step 7.

### 7.7 f7 · "Which of us will fail first, and when?" · Probability & statistics

Intermediate · builds on f2 · prop `FLEET` · unlocks s12, o4, o10, n13.

**Hook [L1].**
- `predict` (**Wait, what?**): "1943. Bombers come back from missions full of bullet holes: wings and fuselage riddled, engines almost untouched. You can add armour to one area. Where?" A simple aircraft outline with hole dots; options: "Wings and fuselage, where the holes are" / "The engines" / "Evenly, everywhere". Reveal: ghost aircraft with holes in the engines fade in, labelled "the ones that did not come back". "The engines. You were only shown the aircraft that survived. A hole in a wing is survivable; a hole in an engine was not, so those aircraft are missing from the data. The statistician Abraham Wald spotted it. In statistics, always ask what you are not seeing."
- `say`: "I cannot tell you the day I will fail. Nobody can. But a thousand of us together are surprisingly predictable, and that is enough to keep flying safe."

**Intuition.**
- [L1] `instrument` **I-f7a The fleet.** Scene: 100 engines on the apron. Controls: Age of the fleet (0 to 40,000 flights); Shape β (0.5 to 5, default 3); Typical life η (5,000 to 40,000 flights, default 20,000); chips "Teething troubles (β = 0.5)", "Random (β = 1)", "Wear-out (β = 3)"; button "New fleet" (new random draw). Lives are sampled once per draw as `η (−ln u)^(1/β)` from a seeded generator (default seed fixed, so the first fleet is the same for everyone). Engines whose life is passed turn `--d-warm` and dim. Chart with two tabs: "Tally" (histogram of failures against age, 16 bins, with the smooth theory curve) and "Weibull plot" (age on a log axis; percentage failed on the Weibull scale with ticks 1, 10, 50, 90, 99%; one point per failure so far, placed at median rank `(i − 0.3)/(n + 0.4)`; the theory line; a flag at 10% labelled "B10"). Readouts: failed so far; _B10 life_; age by which 1 in 1,000 fail. Physics: `F(t) = 1 − exp(−(t/η)^β)`; `t_p = η (−ln(1 − p))^(1/β)`. Check values (β = 3, η = 20,000): B10 = 9,446; 1-in-1,000 age = 2,000; half failed by 17,700; 63.2% by η. (β = 1: B10 = 2,107.) Compact strip: Age, failed-so-far readout.
- [L1] `say`: "Three kinds of trouble, one formula. β below 1: failures come early, then ease off, like a new gadget that either dies in a week or lasts for years. β equal to 1: pure bad luck, no memory. β above 1: parts wear out, and failures bunch around a typical life. On the Weibull plot each is simply a straight line with a different slope."
- [L1] `predict` (**Wait, what?**): "A vibration monitor catches 99% of real bearing faults. It false-alarms on only 1% of healthy engines. One engine in a thousand has the fault. An alarm sounds. How likely is it that this engine really has the fault?" Options: "99%" / "About 50%" / "About 9%". Reveal: an icon grid of 1,000 engines; 1 faulty lights (alarm); about 10 healthy ones light too. "About 9%. Out of 1,000 engines the monitor flags the 1 real fault and about 10 healthy ones. Eleven alarms, one real. When the thing you are hunting is rare, most alarms are false, however good the test. That is why engine health monitoring trusts trends and second opinions, not single alarms."

**In the engine [L2].**
- `say`: "My discs are life-limited parts. Each type is retired at a fixed number of flights, chosen so that only about one disc in a thousand would have started a small crack by then. The other 999 are thrown away healthy. That is the price of not knowing which one."
- `fact` ×2: "1 to 2 per million flight hours · in-flight shutdowns of a modern engine (about)" · "under 1 in 10 · chance a pilot sees one in a 20,000-hour career on twins".
- `say`: "Statistics also decides what 'strong' means. No two forgings are equal, so designers use a strength that 99.9% of parts exceed, not the average."

**The maths.** `steps`:
1. [L1] Probability is a long-run fraction, from 0 (never) to 1 (always).
2. [L1] Two numbers describe a pile of data: the _mean_ (its centre) and the _standard deviation_ σ (its spread).
3. [L2] The bell curve. "About 68% of values lie within one σ of the mean, 95% within two, 99.7% within three. A 'minus three sigma' strength is one that roughly 999 parts in 1,000 beat."
4. [L2] Life data. "F(t) is the fraction failed by age t." `F(t) = 1 − exp(−(t/η)^β)`. "η sets the scale, β the character."
5. [L2] Turn it round to get a life. `t_p = η (−ln(1 − p))^(1/β)`; `B10 = 20,000 × 0.1054^(1/3) = 9,446 flights`.
6. [L2] Make it a straight line. `ln(−ln(1 − F)) = β ln t − β ln η`. "Plot the left side against ln t. Slope β. This is why the Weibull plot has those odd axes."
7. [L2] Turning a test result round (Bayes' rule). `P(fault | alarm) = P(alarm | fault) P(fault) / P(alarm) = (0.99 × 0.001) / (0.99 × 0.001 + 0.01 × 0.999) = 0.090`.
8. [L3] Fitting a line through noisy points. "Least squares picks the line that makes the squared misses as small as possible. Then it tells you how unsure the slope is. Exhaust-temperature margin falling 4 °C per 1,000 flights from 40 °C says 'workshop at about 10,000 flights', give or take what the scatter allows."
9. [L3] Independent errors add as squares. `σ_total = √(σ₁² + σ₂² + …)`.
10. [L4] Engines still flying are data too. "An engine at 12,000 flights with no failure tells you its life exceeds 12,000. Maximum-likelihood fitting uses these 'suspensions' properly; ignoring them is Wald's mistake in reverse."

`worked` **Two lives from one curve** (β = 3, η = 20,000): `B10 = 20,000 × (0.10536)^(1/3) = 20,000 × 0.4723 = 9,446`; 1 in 1,000: `20,000 × (0.0010005)^(1/3) = 20,000 × 0.1000 = 2,000 flights`. Note: "Ten percent fail by 9,400 flights, but to keep the risk at one in a thousand you must retire the part at 2,000. Safety is expensive."

**Try it.**
1. [L2] "For the wear-out fleet (β = 3, η = 20,000), by what age have 1% failed?" Answer 4,316 (± 2%). Hint 1: "Use step 5 with p = 0.01." Hint 2: "−ln(0.99) = 0.01005; take its cube root."
2. [L2] "Same monitor, but now one engine in a hundred has the fault. An alarm sounds. Chance it is real?" Answer 50% (accept 49 to 51). Right: "Right. Ten times more common, and an alarm is now a coin-flip instead of a 1-in-11 shot. The test did not change. The base rate did."
3. [L1] On the stage: "Set β = 0.5 and watch the first 1,000 flights. Then β = 3. Which fleet loses engines sooner?" Choice: **β = 0.5** / β = 3. "Teething troubles strike early: a fifth of the β = 0.5 fleet is gone by 1,000 flights, and almost none of the wear-out fleet."

**Go deeper.**
- [L3] `deeper` **The MTBF trap.** "With random failures (β = 1), 63% of engines have failed by the 'mean time between failures'. The mean is not 'when most fail'; it is dragged out by a few very long lives."
- [L4] `deeper` **Monte Carlo.** "When the sums are too hard, roll dice: sample the inputs, run the model, repeat ten thousand times. The catch: error falls only as 1/√N, so one more digit costs a hundred times more runs."
- [L4] `deeper` **Censored data and maximum likelihood.** Read: Abernethy, *The New Weibull Handbook* (5th ed.); Meeker & Escobar, *Statistical Methods for Reliability Data* (1998).
- [L5] `deeper` **One in a billion.** "Certification asks that hazardous engine failures be rarer than about one per ten million engine flight hours, and catastrophic aircraft events about one per billion. Nobody can test to that. After a titanium disc with a hidden melt defect burst in 1989 (United 232), the industry adopted probabilistic damage tolerance: fracture mechanics plus statistics of rare defects (FAA AC 33.14-1). Estimating such tiny probabilities efficiently is live research, as is predicting remaining life from sensor data." Read: Saxena, Goebel, Simon & Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation", *Int. Conf. on Prognostics and Health Management* (2008), the C-MAPSS data set.
- Also read: Montgomery & Runger, *Applied Statistics and Probability for Engineers*; Weibull, "A statistical distribution function of wide applicability", *J. Appl. Mech.* 18 (1951); Mangel & Samaniego, "Abraham Wald's work on aircraft survivability", *J. Am. Stat. Assoc.* 79 (1984).

**Check yourself.**
1. "An engine type has random failures and a mean time between failures of 30,000 hours. What fraction have failed by 30,000 hours?" 10% / 50% / **63%**. 50%: "That would be the median. For random failures the mean sits later than the median." Beat: Go deeper.
2. "On a Weibull plot the points fall on a line with slope 0.6. These failures are mostly…" **early-life teething troubles** / wear-out / exactly on schedule. Beat: Intuition.
3. "The fault becomes rarer; the monitor stays the same. The chance that an alarm is real…" **falls** / rises / stays the same. Beat: Intuition.
4. "A data set of removed engines shows almost none with compressor damage. The safest reading is…" **ask which engines never made it into the data, and why** / compressors never get damaged / the sample is large, so it must be right. Beat: Hook.
5. [L3] "On a 10-hour flight each engine has a 2 in 100,000 chance of shutting down. If the two were truly independent, the chance of losing both is…" 4 in 100,000 / **4 in 10 billion** / 2 in 100,000. Explanation for all: "Independent chances multiply: (2 × 10⁻⁵)². In real life the bigger risk is a shared cause, such as fuel, birds or volcanic ash, which is why independence is argued so carefully." Beat: Maths.

### 7.8 f9 · "Who will do ten million sums for me?" · Scientific programming in Python

Intermediate · builds on f2 · prop `ATMOS` · unlocks t12, c12, k13. Hands-on in the tree: plot the standard atmosphere (done on the page, then in notebook F01).

**Hook [L1].**
- `say`: "You have now worked out a tip speed by hand. Good. Now do it for every radius, every rpm and every altitude: ten million sums. You need a calculator that remembers every step and never gets bored. Engineers use Python."
- `predict` (**Wait, what?**): "Ask Python whether 0.1 + 0.2 equals 0.3. What does it say?" Options: "True" / "False". Reveal: cell 5 runs and prints `False` and `0.30000000000000004`. "False. A computer stores numbers in binary with about 16 digits, and 0.1 has no exact binary form, just as ⅓ has no exact decimal. The sum is wrong in the 17th digit. That is harmless, until a program asks 'are these exactly equal?' Never ask that of decimals. Ask whether they are close."

**Intuition: the notebook.** The beat is a five-cell notebook **N-f9** (desk material is used for this beat's notebook even though it is the Intuition beat; the stage stays visible at the sizes in §4.6 and responds).

Cell behaviour, default ("preview") mode: the Python text is shown coloured; numbers marked `‹…›` below are **scrubbable** (drag sideways or use arrow keys; a dotted underline marks them; range and step given); every scrub re-runs the cell's JavaScript twin within one frame and redraws its output and the stage. A "Run" button replays the output with a 150 ms fade for people who expect to press something. Each cell has "Copy". Outputs are text (mono 15 px) and, for plot cells, a plot-kit chart.

Real mode: a button above the notebook, "Run real Python (downloads about 10 MB)". On press: load `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js` (builder: confirm the pinned path resolves; any pinned release is acceptable), `loadPyodide`, `loadPackage("numpy")`, then install a small stand-in `matplotlib.pyplot` module (written in Python, about 60 lines, registered in `sys.modules`) that forwards `plot, scatter, semilogy, loglog, xlabel, ylabel, title, legend, grid, axhline, axvline, figure, show` to the plot kit, so code copied from the page runs unchanged in Jupyter. Progress line: "Fetching Python…" → "Starting…" → "Ready. Edit anything." Cells become editable (plain textarea editor, Tab inserts four spaces, Ctrl/Cmd+Enter runs, Esc leaves the cell); stdout and the last line of any error are shown, with "Show full error". Run in a Web Worker if the host allows one; otherwise on the main thread with the note "A never-ending loop will freeze this page. Reload to recover." If loading fails or takes over 30 s: "Real Python couldn't load here. The cells still run in preview, and every one works as it is in Jupyter or Colab: use Copy." Never auto-load; never required for any Try-it or quiz.

Cell 1, "A calculator that remembers":
```python
import math
rpm = ‹2600›        # fan speed (0 to 15000, step 25)
r_tip = ‹1.50›      # metres (0.10 to 1.70, step 0.01)
omega = rpm * 2 * math.pi / 60
v_tip = omega * r_tip
print(f"tip speed = {v_tip:.1f} m/s")
```
Output: `tip speed = 408.4 m/s`. Copy: "A name on the left, a sum on the right. Change a number at the top and everything below follows."

Cell 2, "Teach it a new word":
```python
def isa(h):
    """Standard atmosphere. h in metres (0 to 20,000). Returns T (K), p (Pa), rho (kg/m3)."""
    if h <= 11000:
        T = 288.15 - 0.0065 * h
        p = 101325 * (T / 288.15) ** 5.2559
    else:
        T = 216.65
        p = 22632 * math.exp(-(h - 11000) / 6341.6)
    rho = p / (287.05 * T)
    return T, p, rho

T, p, rho = isa(‹10668›)      # 35,000 ft (0 to 20000, step 100)
print(f"{T - 273.15:.1f} C, {p / 1000:.1f} kPa, {rho:.3f} kg/m3")
```
Output: `-54.3 C, 23.8 kPa, 0.380 kg/m3`. Scene: the engine rides the altitude column to h; the air points thin out. Copy: "A function is a recipe with a name. This one is the standard atmosphere: the agreed 'average day' that every engine figure in the world is quoted against."

Cell 3, "Ten million at once" (fewer here, to keep it visible):
```python
import numpy as np
import matplotlib.pyplot as plt

h = np.linspace(0, 15000, 151)                 # 151 altitudes at once
T = np.where(h <= 11000, 288.15 - 0.0065 * h, 216.65)
p = np.where(h <= 11000,
             101325 * (T / 288.15) ** 5.2559,
             22632 * np.exp(-(h - 11000) / 6341.6))
rho = p / (287.05 * T)

plt.plot(rho / rho[0], h / 1000)
plt.xlabel("density compared with sea level")
plt.ylabel("altitude (km)")
plt.show()
```
Output: the curve from (1.0, 0) to (0.158, 15). Copy: "No loop. `h` is 151 numbers and every line works on all of them together. This is an _array_, and it is why Python is fast enough for engineering."

Cell 4, "Your turn" (a blank to fill, three choices in a dropdown inside the code):
```python
a = ‹?›                      # speed of sound at each altitude, m/s
mach_tip = 408.4 / a
plt.plot(mach_tip, h / 1000)
plt.xlabel("fan tip Mach number at 2,600 rpm")
plt.ylabel("altitude (km)")
plt.show()
```
Choices: `np.sqrt(1.4 * 287.05 * T)` (right) / `1.4 * 287.05 * T` / `np.sqrt(1.4 * 287.05) * T`. Wrong choices still run and plot, and the feedback uses the result. Second choice: "That gives a speed of sound of about 116,000 m/s at sea level. Check the units: γRT is a speed squared, so it needs a square root." Third choice: "About 5,800 m/s at sea level: far too fast. The temperature belongs inside the square root." Right: curve from 1.20 at sea level to 1.38 at and above 11 km, with the **Wait, what?** eyebrow: "Same blade, same rpm, and its Mach number rises as I climb, because cold air carries sound more slowly. Above 11 km the temperature stops falling and so does the curve."

Cell 5, "Trust, but check":
```python
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2)
print(math.isclose(0.1 + 0.2, 0.3))
```
Output: `False`, `0.30000000000000004`, `True`.

**In the engine [L2].**
- `say`: "The computer bolted to my fan case, the FADEC, runs code hundreds of times a second (in certified languages, not Python). The engineers who designed me used Python and its cousins for nearly everything else: cycle models, test-data analysis, optimisation, plots."
- `fact` ×2: "0.31 · air density at 35,000 ft compared with sea level" · "Mach 1.38 · my fan tip up there, at take-off rpm".
- `say`: "Every exercise in this course builds one small library, `jetlab`. You start it in this lesson's notebook. By the last module it can model a whole engine."

**The maths** (titled "The ideas" in this lesson; the chip still reads "Maths"). `steps`:
1. [L1] Names. "`x = 3` stores 3 under the name x. It is not an equation; it is an instruction."
2. [L1] Functions. "Inputs in, result out, steps hidden inside. Write it once, trust it everywhere."
3. [L1] Arrays. "One name, many numbers. Sums apply to all of them."
4. [L1] Plots. "A table of 151 numbers is unreadable. A curve is obvious. Always plot."
5. [L2] Floating point. "About 16 significant digits. The smallest relative step is ε = 2.2 × 10⁻¹⁶. Compare with `math.isclose` or `np.allclose`."
6. [L3] Vectorising. "A Python loop handles perhaps ten million simple steps a second. The same sum on a NumPy array runs in compiled code, typically 50 to 100 times faster."
7. [L3] Being believed. "Fix your package versions, keep code under version control, and write small tests: `assert abs(isa(0)[2] - 1.225) < 1e-3`. A result nobody can reproduce is an anecdote."

`worked` **The atmosphere at 35,000 ft, by hand, to check the code.** `T = 288.15 − 0.0065 × 10,668 = 218.81 K`; `p = 101,325 × (218.81/288.15)^5.2559 = 23,842 Pa`; `ρ = 23,842 / (287.05 × 218.81) = 0.380 kg/m³`; speed of sound `√(1.4 × 287.05 × 218.81) = 296.5 m/s`.

**Try it.**
1. [L1] Cell 4's blank (above). Solved when the right choice is made.
2. [L1] "Use cell 2 to find the air density at 5,000 m." Answer 0.736 kg/m³ (± 1%). Checked against the number field; the hint is "Scrub the altitude in cell 2 to 5000."
3. [L1] "Change cell 1 so it gives the CFM56-7B's tip speed (1.55 m fan, 5,175 rpm)." Solved when cell 1's output is between 412 and 428 m/s.

**Go deeper.**
- [L3] `deeper` **A very expensive conversion.** "In 1996 the first Ariane 5 rocket, with a payload worth about $370 million, destroyed itself about 40 seconds after lift-off. Software reused from Ariane 4 squeezed a 64-bit decimal into a 16-bit whole number; the new rocket's larger value did not fit. Number types are engineering, not trivia." Read: Goldberg, "What every computer scientist should know about floating-point arithmetic", *ACM Computing Surveys* 23 (1991).
- [L3] `deeper` **Good habits.** Read: Wilson et al., "Best practices for scientific computing", *PLoS Biology* 12 (2014).
- [L4] `deeper` **Where the speed comes from.** "NumPy hands array work to compiled libraries (BLAS, LAPACK). Large flow solvers add parallel computing across thousands of processors." Read: Harris et al., "Array programming with NumPy", *Nature* 585 (2020); Virtanen et al., "SciPy 1.0", *Nature Methods* 17 (2020).
- [L5] `deeper` **Programs you can differentiate.** "New tools run the same code on graphics processors and return its derivatives automatically, which turns whole simulations into things an optimiser can steer (tool 11)."
- Also read: VanderPlas, *Python Data Science Handbook*; Langtangen, *A Primer on Scientific Programming with Python* (5th ed., 2016).

**Check yourself.**
1. "`np.linspace(0, 10, 5)` gives…" **0, 2.5, 5, 7.5, 10** / 0, 2, 4, 6, 8 / 0, 5, 10. Second: "The third argument is how many points, not the step." Beat: Intuition, cell 3.
2. "`x = 3`, then `y = x`, then `x = 5`. What is y?" **3** / 5 / an error. 5: "y was given the value x had at that moment. Names are labels on values, not links between names." Beat: Maths.
3. "Why should you not test two decimals with `==`?" **Tiny rounding differences can make equal-looking results unequal** / Python cannot compare decimals / it is slower. Beat: Hook.
4. "At 35,000 ft the air is about ___ as dense as at sea level." a half / **a third** / a tenth. Beat: In the engine.
5. [L3] "The main reason a NumPy expression beats a Python loop is…" **the loop over elements runs in compiled code** / NumPy uses less accurate numbers / NumPy skips some elements. Beat: Maths, step 6.

### 7.9 f10 · "How do my 20,000 parts fit, hot and spinning?" · Engineering drawing & CAD

Intermediate · builds on f1 · prop `ROTOR` · unlocks m8, x10. Hands-on in the tree: model a blade and disc (§9.2).

**Hook [L1].**
- `say`: "A box of Lego built in Denmark fits a brick made thirty years earlier in another country. Not luck: every brick is made to a drawing, to within a few hundredths of a millimetre. I have roughly 20,000 parts from factories all over the world, and the first time they meet is on the assembly floor. A drawing is how strangers build the same thing."
- `predict` (**Wait, what?**): "A compressor blade tip must clear its casing by half a millimetre when I am running at take-off. On the drawing of the cold parts, the gap should be…" Options: "Exactly 0.5 mm" / "Smaller" / "Bigger". Reveal: the `ROTOR` sector warms and spins; the disc visibly grows (exaggerated 20×) and a gap readout falls from 1.25 to 0.50 mm. "Bigger: about 1.25 mm. Heat the disc by 500 °C and it grows 2.3 mm in radius. Spin it and it stretches another 0.3 mm. The casing grows too, by 1.8 mm. Nothing in me is the size on the drawing once I am running. The designer draws cold, still parts while thinking in hot, spinning ones."

**Intuition.**
- [L1] `instrument` **I-f10a Read the part.** Scene: `ROTOR` on a surface plate. Controls: Explode (0 to 1; the blade slides 80 mm along its dovetail slot, then lifts clear); Slice (0 to 100% of span; a glass plane cuts the blade); view chips "3D", "Front", "Top", "Side" (the camera eases to an orthographic view along that axis). Dock chart: the live section at the slice, drawn hatched at 45° with chord and maximum-thickness dimensions that update. Readouts: chord (mm); thickness (mm). Copy: "A _section view_ is exactly this: cut, look at the cut face, hatch it. An _orthographic view_ is what you see with one eye from very far away, straight down an axis." Compact strip: Slice, Explode.
- [L1] The drawing sheet (desk material when opened by "Show the drawing"): a real-looking A3 drawing of the blade and disc sector, generated as SVG: front, top and side views in third-angle arrangement, section A-A, twelve dimensions, a title block (name, material "Ti-6Al-4V", scale, projection symbol, "All dimensions in mm"). Tapping any dimension highlights that feature on the 3D part and shows what the callout means. A toggle "First angle / Third angle" swaps the side view to the other side with the note: "Europe traditionally drew it one way, North America the other. The little cone symbol in the title block says which. Misread it and you make a mirror-image part."
- [L2] `instrument` **I-f10b Hot and cold.** Controls: Speed (0 to 100%); Disc temperature rise (0 to 500 °C); Casing temperature rise (0 to 400 °C); Cold gap (0.5 to 2.0 mm, default 1.25); chips "Cold and still", "Steady take-off", "Slam from cold", "Chop, then re-slam". Readout: running gap (mm), with "RUB" in words and an accent edge on the casing when it is ≤ 0. Chart: a horizontal gap gauge with the casing line and tip line moving. Physics (radius 350 mm, α = 13 × 10⁻⁶ per °C for both): `gap = cold − α r ΔT_disc − 0.30 (N/100)² + α r ΔT_casing`, in mm; that is `gap = cold − 0.00455 ΔT_disc − 0.30 (N/100)² + 0.00455 ΔT_casing`. Chips: steady take-off (100%, 500, 400) → 0.50 mm with the default cold gap; slam from cold (100%, 100, 400) → 2.32 mm; chop then re-slam (100%, 500, 100) → −0.87 mm, a rub.
- [L2] `predict` (**Wait, what?**), before the last chip is enabled: "When is the gap tightest?" Options: "At steady take-off power" / "Just after start-up" / "When the pilot chops the throttle, then slams it open again a minute later". Reveal runs the chip. "The re-slam. The thin casing has cooled and shrunk in a minute; the massive disc is still hot and large; then the speed comes back. Engines carry rub-tolerant linings for exactly this moment, and every tenth of a millimetre of extra gap kept in reserve costs fuel on every flight."

**In the engine [L2].**
- `fact` ×2: "0.25 mm · of extra turbine tip gap costs about 1% in fuel burn (Lattime & Steinetz, 2004)" · "about 0.07 mm · a human hair".
- `say`: "Blades are held by shaped roots (dovetails and 'fir trees') whose contact faces are finished to a few thousandths of a millimetre, because that is where 90 tonnes passes from blade to disc."
- `say`: "Today the master is a 3D CAD model, not paper. Change one number, the chord, say, and the model rebuilds: the section, the drawing, the mass, the mesh for a flow simulation. That is what lets an optimiser (tool 11) redesign a blade overnight."

**The maths.** `steps`:
1. [L1] Projection. "Pick an axis. Look along it. Draw what you see without perspective."
2. [L1] Dimensions and tolerances. "`700.00 +0.10 / 0` means any size from 700.00 to 700.10 mm is accepted. No part is ever exact; the drawing says how wrong it may be."
3. [L2] Largest and smallest gap. Casing bore `700.00 +0.10/0`; rotor tip diameter `699.00 0/−0.10`. `gap_min = (700.00 − 699.00)/2 = 0.50 mm`; `gap_max = (700.10 − 698.90)/2 = 0.60 mm`.
4. [L2] Standard fits. "A 50 mm shaft in a 50 mm hole, called H7/g6: hole +0.025/0, shaft −0.009/−0.025. Clearance between 0.009 and 0.050 mm: it slides, without rattle."
5. [L2] Growth with heat. `Δr = α r ΔT = 13 × 10⁻⁶ × 350 × 500 = 2.3 mm`.
6. [L3] Stacking tolerances. "Five parts in a row, each ± 0.05 mm. Worst case: ± 0.25. But all five at their limit together is rare; independent errors add as squares (tool 7):" `√(5 × 0.05²) = ± 0.11 mm`.
7. [L3] A blade section is a formula. `y_t = 5t (0.2969 √x − 0.1260 x − 0.3516 x² + 0.2843 x³ − 0.1015 x⁴)`, the classic NACA thickness shape, wrapped around a curved centre line. "Stack sections along the span, turning each to match its velocity triangle (tool 4), and you have the blade on your screen."
8. [L4] Geometric tolerancing. "Instead of ± on sizes, modern drawings define a zone the real surface must stay inside, measured from named reference faces (datums)."

`worked` **Cold gap for a 0.50 mm running gap**: `cold = 0.50 + 2.275 + 0.30 − 1.82 = 1.255 mm`, so the drawing says 1.25.

**Try it.**
1. [L2] "After a chop and re-slam the casing is only 100 °C above cold, the disc still 500 °C above, speed 100%, cold gap 1.25 mm. What is the gap?" Answer −0.87 mm (accept −0.95 to −0.80); a positive 0.87 gets "Check the sign: the disc has grown more than the gap." Right: "Right: minus 0.87 mm. The tips touch. Now raise the cold gap until it just clears, and see what steady take-off looks like." (Follow-on, on the stage: cold gap ≥ 2.12 clears; steady gap becomes 1.37 mm.)
2. [L2] "Casing bore 700.00 +0.10/0, tip diameter 699.00 0/−0.10. Largest possible radial gap, in mm?" Answer 0.60 (± 0.005). Slip 1.20 → "That is on diameter. The gap is on radius: halve it."
3. [L1] On the stage: "Slice the blade at mid-span and read its maximum thickness." Checked against the model's value at 50% (builder supplies; ± 5%).

**Go deeper.**
- [L3] `deeper` **How CAD thinks.** "Sketch a profile, constrain it, then extrude, revolve or loft. Every feature remembers its parents, so the model is really a program. Exchange it as a STEP file; mesh it for analysis." Leads to the CAD worksheet in the lab.
- [L4] `deeper` **Curves that designers steer.** "Blade surfaces are NURBS: smooth curves pulled by a handful of control points, which become the optimiser's design variables." Read: Piegl & Tiller, *The NURBS Book* (2nd ed., 1997). Standards: ASME Y14.5-2018; ISO 1101; ISO 286-1.
- [L4] `deeper` **Managing the gap.** Read: Lattime & Steinetz, "High-pressure-turbine clearance control systems: current practices and future directions", *J. Propulsion and Power* 20 (2004).
- [L5] `deeper` **The blade you drew is not the blade you get.** "Manufacturing scatter within tolerance measurably changes efficiency and stall margin. Designing shapes that are insensitive to it (robust design) is current research." Read: Garzon & Darmofal, "Impact of geometric variability on axial compressor performance", *J. Turbomachinery* 125 (2003).
- Also read: Simmons, Phelps & Maguire, *Manual of Engineering Drawing* (5th ed., 2020).

**Check yourself.**
1. "A section view shows…" **the face you would see if the part were sliced and you looked at the cut** / the part from behind / the part at a larger scale. Beat: Intuition.
2. "A shaft is dimensioned 20.00 ± 0.05 mm. Which measured part passes?" 20.06 / **19.96** / 19.94. Beat: Maths.
3. "Should every tolerance be as tight as possible?" **No: tight tolerances cost a great deal, so use the loosest that still works** / Yes, tighter is always better / Tolerances do not affect cost. Beat: Maths.
4. "Why is the tip gap tightest after a chop and re-slam?" **The disc is still hot and large while the casing has already cooled and shrunk** / The blades get longer when fuel is cut / The casing expands when cooled. Beat: Intuition.
5. [L3] "Five parts, each ± 0.05 mm, in a row. The realistic (statistical) total is about…" ± 0.05 / **± 0.11** / ± 0.25 mm. ± 0.25: "That is the worst case, which almost never happens." Beat: Maths, step 6.

### 7.10 f8 · "What if my equation can't be solved?" · Numerical methods

Advanced · builds on f3, f4 · prop `NOZZLE` · unlocks t12, s2 and f12, f13. Hands-on in the tree: a Newton-Raphson solver for area ratio (on the page and in notebook F07).

**Hook [L1].**
- `say`: "Tuning a guitar, nobody calculates the peg angle. You pluck, listen, turn a little, pluck again. Each try is closer. Three or four and you are there."
- `say`: "Here is my problem. At this point my exhaust duct has twice the area of its narrowest point. How fast is the gas going? The law linking area and Mach number is known exactly, and it cannot be rearranged to give Mach. No algebra will ever do it. So we pluck and listen."

**Intuition.**
- [L1] `instrument` **I-f8a Newton's steps.** Chart: the miss, `g(M) = A/A*(M) − target`, for Mach 0.05 to 3.5; zero line emphasised; the current guess as the accent point on the curve (draggable along the curve); for each step taken, the tangent line from the point down to the axis (ghost for old steps, ink for the newest) and a tick where it lands. Under the axis a **basin strip** 14 px tall: each start position is coloured by where Newton ends up from there (`--d-cold` slow root, `--d-warm` supersonic root, hatched ghost for "fails": any guess at or below zero, or no convergence in 30 steps). Controls: Area ratio target (1.05 to 4.0, default 2.0); Step; Run; Reset. Beside the chart, the guess table: step number, guess to 10 decimals with the digits that already match the final answer in ink and the rest in ghost. Readouts: Mach now; correct digits. Physics: `A/A* = (1/M) [(1 + 0.2 M²)/1.2]³`; `g′ = (A/A*) (M² − 1) / (M (1 + 0.2 M²))`; `M_new = M − g/g′`. Check values (target 2): roots 0.3059038 and 2.1971981; from 2.0: 2.2222, 2.19755, 2.1971982, 2.1971981; from 0.5: 0.1551, 0.2304, 0.2866, 0.3046, 0.30590, 0.3059038; from 1.2: first step to 4.505, then down to the supersonic root; starts from 0.60 to 1.00 fail (first step goes below zero). Scene: the duct's colour follows the current guess; the station ring sits where the duct area is `target` times the throat. Compact strip: Step, Reset, Mach readout.
- [L1] `say`: "The idea: at your guess, pretend the curve is its own tangent line. Slide down the tangent to zero. That is your next guess."
- [L1] `predict` (**Wait, what?**): "How many answers does this equation have?" Options: "One" / "Two" / "None, that is the problem". Reveal: both roots flag on the chart; the duct shows the slow solution, then the supersonic one. "Two. Mach 0.31 and Mach 2.20 both fit a duct of twice the throat area: a gentle flow, or a supersonic one. The maths offers both. The pressure downstream decides which one I actually get. And Newton's method hands you whichever is nearest your first guess."
- [L1] `predict` (**Wait, what?**): "Halving an interval again and again needs about 34 steps to pin the answer to ten digits. Newton, from a decent guess, needs…" Options: "About 30" / "About 17" / "4 or 5". Reveal: Run from 2.0; the table's inked digits go 1, 3, 7, 10+. "Four or five. Near the answer, each step roughly doubles the number of correct digits."
- [L1] `say` + a "Try starting at 0.9" button (**Wait, what?** eyebrow): "Now the bad news. Near Mach 1 the curve is flat, the tangent barely slopes, and it throws the next guess miles away: from 0.9 to minus 4.5, a Mach number that does not exist. Newton is brilliant near the answer and reckless far from it. The striped part of the strip is where it fails."

**In the engine [L2].**
- `say`: "Every engine performance program is Newton's method wearing overalls. To find where I settle at a given throttle, it must find speeds and flows at which compressor and turbine agree on flow, power and pressure: five to ten tangled equations, solved by exactly these steps, thousands of times per flight simulation."
- `say`: "A flow simulation does the same with a hundred million unknowns. And every table inside my controller is read by interpolation, every fuel total is a numerical integral, every simulated second is an ODE step. Numerical methods are how equations become engines."

**The maths.** `steps`:
1. [L2] Write the problem as a miss. `g(M) = A/A*(M) − 2 = 0`.
2. [L2] Replace the curve by its tangent. `g(M + ΔM) ≈ g(M) + g′(M) ΔM`. Set to zero: `ΔM = −g/g′`.
3. [L2] Repeat. `M_(k+1) = M_k − g(M_k) / g′(M_k)`.
4. [L2] The slope, by the rules of tool 2. `g′(M) = (A/A*) (M² − 1) / (M (1 + 0.2 M²))`. "Zero at M = 1. That is the flat spot."
5. [L3] Why digits double. "Taylor's series says the new error is about a constant times the old error squared. 0.01 becomes 0.0001 becomes 0.00000001."
6. [L3] Making it safe. "Keep the answer bracketed between a too-low and a too-high guess, and shorten any step that leaves the bracket. Production solvers (Brent's method, damped Newton) are Newton with a seat belt."
7. [L3] Many unknowns. `J Δx = −g`, where J, the Jacobian, is the table of every miss's slope with respect to every unknown. "One linear solve per step."
8. [L3] The rest of the toolbox, one line each. Interpolation: join table points with smooth pieces (splines). Integration: add up trapezia (error falls as step²) or Simpson's parabolas (step⁴). ODE stepping: Euler follows the slope (error as step), Runge-Kutta samples it four times per step (step⁴). Linear systems: elimination costs n³, so big problems use iteration.
9. [L4] Two different ways to be wrong. "A problem can be touchy (ill-conditioned): small input changes, big output changes. A method can be shaky (unstable): it amplifies its own rounding. Know which you have."

`worked` **One Newton step by hand, from M = 2.** `A/A*(2) = (1/2)(1.8/1.2)³ = 1.6875`; `g = −0.3125`; `g′ = 1.6875 × 3 / (2 × 1.8) = 1.40625`; `ΔM = 0.3125/1.40625 = 0.2222`; `M = 2.2222`. Next: 2.19755. Next: 2.197198.

**Try it.**
1. [L2] "Find the slow (subsonic) Mach number for an area ratio of 2, to three decimals." Answer 0.306 (± 0.001). Hint: "Start left of the striped zone."
2. [L2] On the chart: "Find a starting guess from which Newton fails, and one from which it lands on the root you did not expect." Solved when one run has ended in "fails" and one run started below Mach 1 has ended at the supersonic root or vice versa (for example a start of 1.05 reaches 2.197 after 13 steps; any start from 0.60 to 1.00 fails).
3. [L3] `code` cell (runs in preview; the start guess is scrubbable; also in notebook F07):
```python
def area_ratio(M, g=1.4):
    return (1 / M) * ((2 / (g + 1)) * (1 + (g - 1) / 2 * M**2)) ** ((g + 1) / (2 * (g - 1)))

def d_area_ratio(M, g=1.4):
    return area_ratio(M, g) * (M**2 - 1) / (M * (1 + (g - 1) / 2 * M**2))

def newton(target, M, tol=1e-10, max_steps=50):
    for k in range(max_steps):
        step = (area_ratio(M) - target) / d_area_ratio(M)
        M = M - step
        if abs(step) < tol:
            return M, k + 1
    raise RuntimeError("did not converge")

print(newton(2.0, ‹2.0›))        # start guess (0.05 to 3.5, step 0.05)
```
Output for 2.0: `(2.1971981216521863, 5)`; for 0.5: `(0.3059038341891081, 8)`. Task: "From a start of 0.5, how many steps does it report?" Answer 8.

**Go deeper.**
- [L3] `instrument` **I-f8b The step-size trap** (**Wait, what?** eyebrow). "No formula for the slope? Estimate it: (g(M + h) − g(M))/h. Make h smaller for a better answer… until it gets worse." Chart, log-log: error of the estimate at M = 2 (true slope 1.40625) against h from 10⁻¹ to 10⁻¹⁵; slider for h. The V-shaped curve bottoms out near h = 10⁻⁸ (error about 10⁻⁸) and climbs again (error about 10⁻³ at h = 10⁻¹³). Copy: "Left side: the curve is not straight over a big step. Right side: subtracting two nearly equal 16-digit numbers leaves almost no digits. The best step is near the square root of machine precision."
- [L3] `instrument` **I-f8c A stable engine, an unstable method.** The spool-up equation of tool 5 (τ = 1.3 s) stepped by Euler's method with a time-step slider (0.1 to 4.0 s) over the exact curve. Below 1.3 s: smooth. From 1.3 to 2.6 s: it zig-zags but settles. Above 2.6 s (twice τ): it explodes. Copy: "Nothing is wrong with the engine. The method has a speed limit."
- [L4] `deeper` **Newton at scale.** "With 10⁸ unknowns nobody stores the Jacobian. Newton-Krylov methods only ever ask for its effect on a vector." Read: Knoll & Keyes, "Jacobian-free Newton-Krylov methods: a survey of approaches and applications", *J. Comput. Phys.* 193 (2004); Trefethen & Bau, *Numerical Linear Algebra* (1997).
- [L5] `deeper` **A converged wrong answer.** "Residuals at 10⁻¹² prove you solved your equations, not that they were the right equations or that the mesh was fine enough. Verification and validation, with stated uncertainty, is a discipline in itself." Read: Roache, *Verification and Validation in Computational Science and Engineering* (1998); Higham, *Accuracy and Stability of Numerical Algorithms* (2nd ed., 2002).
- Also read: Press, Teukolsky, Vetterling & Flannery, *Numerical Recipes* (3rd ed., 2007), chapters 9 (roots), 4 (integration), 17 (ODEs); Anderson, *Modern Compressible Flow*, for the area-Mach relation.

**Check yourself.**
1. "At each step Newton's method replaces the curve by…" **its tangent line** / a horizontal line / a parabola through three points. Beat: Intuition.
2. "Close to the answer, each Newton step roughly…" adds one correct digit / **doubles the number of correct digits** / halves the error. Halves: "That is interval halving." Beat: Intuition.
3. "Why does area ratio 2 give two Mach numbers?" **A slow flow and a supersonic flow can both pass through the same area** / The solver made an error / One of them is the answer in different units. Beat: Intuition.
4. "You shrink the step in a slope estimate from 10⁻⁸ to 10⁻¹⁴. The estimate becomes…" more accurate / **less accurate** / exactly right. "Rounding error takes over." Beat: Go deeper.
5. "Euler's method with a time step of three time constants, on a system that really settles smoothly, gives…" **numbers that grow without limit** / a slightly rough but correct curve / the exact answer. Beat: Go deeper.

### 7.11 f13 · "Out of a billion possible engines, which is best?" · Optimisation methods

Advanced · builds on f3, f8 · prop `TERRAIN` with `ENGINE` above · unlocks c13, n13.

The landscape (a toy, and the page says so in a 14 px note: "Shapes are illustrative. Real design spaces have hundreds of dimensions."). Two design choices: fan diameter D from 2.0 to 4.0 m, `x = (D − 2)/2`; overall pressure ratio OPR from 20 to 70, `y = (OPR − 20)/50`. Height = fuel-burn index:

```
dx = x − 0.80; dy = y − 0.55; u = dx cos35° + dy sin35°; v = −dx sin35° + dy cos35°
f(x, y) = 100 + 14 u² + 140 v² − 4 exp(−((x − 0.30)² + (y − 0.20)²) / 0.012)
```

A long, narrow, slanted valley with the best design at D = 3.60 m, OPR = 47.5 (index 100.0), plus a false bottom at D = 2.64 m, OPR = 30.7 (index 101.0). A wall can be switched on at D = 3.40 m ("the wing is only so far off the ground"); the best allowed design is then on the wall at OPR = 44.5 (index 100.2). Gradient-descent steps use normalised x, y; stable step size below 0.0071 in the main valley.

**Hook [L1].**
- `say`: "You are on a hillside in thick fog and want the lowest point of the valley. You can't see it. You can feel which way the ground slopes under your boots. So you step downhill, and again, and again."
- **You are the optimiser** (game, replaces a predict here): the terrain is fogged; only a 0.12-wide patch around the ball is visible, plus a slope arrow under it. The learner taps where to step (or uses arrow keys); each step costs one "test" (a counter). Above the terrain the engine morphs with the position: fan diameter and core length change, and the readout shows "fuel-burn index". Start: D = 2.2 m, OPR = 26. After the learner presses "I think this is the lowest" (available after 5 steps) or after 20 steps, the reveal: fog lifts over 1.2 s (**Wait, what?**). If they are in the false bottom: "You found a valley. Not the valley. The real optimum was over the ridge the whole time: 1% better, and from inside the fog there was no way to know." If they found the true one: "You found it. Now lift the fog and see how close the false bottom was to trapping you." Then: "This is the central difficulty of design: downhill is easy, and it is not the same as best."

**Intuition.**
- [L1] `instrument` **I-f13 Race the methods.** Terrain without fog, contour lines every 2 index points drawn on it (and as a 2D contour map in the dock on `pane`/`wide`). Draggable start flag. Method chips: "Downhill steps" (gradient descent: step-size slider 1 to 16, meaning 0.0005 to 0.008; "Momentum" switch, coefficient 0.8), "Swarm" (24 candidates scattered over the map; each generation keeps the best 8 and scatters 16 children around them with spread 0.12 shrinking 15% per generation; 12 generations). Play / Step / Reset. The path is drawn on the terrain; the swarm as dots. Switch "Wing limit: D ≤ 3.4 m" draws the wall and clips steps to it. Readouts: best index so far; designs tested (downhill counts 3 per step, swarm 24 per generation); D and OPR of the best. Scene: the engine above follows the best design. Compact strip: Play, step size, best-index readout.
- [L1] `say`: "Downhill steps are cheap and can be fooled. The swarm tries designs all over the map, keeps the best, breeds variations, and repeats, as evolution does. It finds the true valley nearly every time and pays for it with ten times as many tests. When one test is a week on a supercomputer, that matters."
- [L2] `predict` (**Wait, what?**): "In the long narrow valley, with a big step size, which path does steepest descent take?" Options (three small sketches): "Straight down the valley floor" / "A zig-zag from wall to wall" / "A spiral". Reveal: run from D = 3.9, OPR = 27.5 with step 14. "A zig-zag. The steepest way down points across a narrow valley, not along it. So the path bounces between the walls and crawls. Steepest is not fastest. Momentum, or methods that sense curvature, fix this."
- [L2] `predict` (**Wait, what?**) with the wing limit on: "Where is the best allowed design?" Options: "In the middle of the allowed region" / "Pressed against the limit" / "At the false bottom". Reveal. "Against the limit. The best engine is almost always the one just barely not breaking a rule: a temperature, a stress, a ground clearance. The Boeing 737's engines show it: its LEAP-1B fan is about 1.76 m across where the Airbus A320neo's LEAP-1A is about 1.98 m, because the 737 sits closer to the ground."

**In the engine [L2].**
- `say`: "Why does a bigger fan save fuel? Thrust is mass flow times speed change. Push a lot of air gently, or a little air violently: same thrust, but the violent jet carries away far more wasted energy. At cruise my wasted jet power is 20.3/D² megawatts. Bigger D, less waste."
- `say`: "Why not make the fan enormous? Weight, drag, and the ground. Optimisation is the honest arithmetic of that argument."
- `fact` ×2: "84% · propulsive efficiency of a 2.8 m fan at my cruise thrust" · "86% · with 3.0 m".

**The maths.** `steps` (one design variable first):
1. [L2] Three words. "The _objective_ is what you want small. The _design variables_ are what you may change. The _constraints_ are the rules."
2. [L2] The waste. "Jet power thrown away is thrust squared over twice the mass flow, and mass flow grows with fan area." `P_waste = F² / (2ṁ)`, `ṁ = ρ V₀ π D²/4`. With F = 55 kN, ρ = 0.38 kg/m³, V₀ = 250 m/s: `P_waste = 20.27 / D²` MW.
3. [L2] The penalty (a toy figure): 1.5 MW of extra thrust power per metre of fan diameter for weight and drag. `f(D) = 20.27/D² + 1.5 D`.
4. [L2] At the bottom, the slope is zero. `f′(D) = −40.54/D³ + 1.5 = 0`, so `D = (40.54/1.5)^(1/3) = 3.00 m`, `f = 6.75 MW`.
5. [L2] If you could not solve that: step downhill. `D_new = D − α f′(D)`. With α = 0.2 from 2.0 m: 2.000, 2.714, 2.819, 2.881, 2.920 … 3.00.
6. [L3] Step size. "Too small crawls. Too big overshoots. Beyond `α = 2/f″` it diverges; here f″ = 1.50 at the optimum, so the limit is 1.33."
7. [L3] Many variables. "The slope becomes a vector, the _gradient_ ∇f, pointing straight uphill. Curvature becomes a matrix; its eigenvalues are the valley's widths. Quasi-Newton methods (BFGS) estimate that matrix from the steps taken and stop zig-zagging."
8. [L3] Constraints have prices. "Hold the fan at 2.8 m. The slope there, f′ = −0.35 MW per metre, is the price of the rule: each extra centimetre of allowed diameter would save 3.5 kW. That price is a _Lagrange multiplier_."
9. [L4] The adjoint trick. "A flow solution u satisfies R(x, u) = 0 for design x. Solve one extra linear system," `(∂R/∂u)ᵀ λ = (∂f/∂u)ᵀ`, "and every slope follows:" `df/dx = ∂f/∂x − λᵀ ∂R/∂x`. **Wait, what?** "The cost of that extra solve does not depend on how many design variables there are. Ten or ten million, the whole gradient costs about one more simulation. This is what made shape optimisation of blades practical."
10. [L4] When there are several objectives. "Fuel, noise, weight: no single best, only a frontier of trade-offs where improving one worsens another (the Pareto front)."

`worked` **Five downhill steps**: `f′(2.0) = −40.54/8 + 1.5 = −3.57`; `D = 2.0 + 0.2 × 3.57 = 2.714`; `f′(2.714) = −0.528`; `D = 2.819`; then 2.881, 2.920, 2.946.

**Try it.**
1. [L2] One-variable version of the instrument (a curve of f against D with the stepping point): "Choose a step size α that gets from 2.0 m to within 0.01 m of the best in six steps or fewer." Reads the run; α = 0.6 does it in six (2.000, 4.141, 3.583, 3.212, 3.046, 3.007, 3.002), 0.75 in five. Slider 0.05 to 1.5. If it diverges: "Too bold: each step overshoots by more than the last."
2. [L2] "The wing allows only a 2.8 m fan. How much more power is wasted than at the 3.0 m optimum, in kW?" Answer 33 (accept 30 to 37). Right, with the **Wait, what?** eyebrow: "Only 33 kW out of 6,750: half a percent. The bottom of a valley is flat. Near an optimum you can move a design a long way for almost nothing, and engineers spend that slack on everything the model left out."
3. [L3] On the terrain, wing limit on: "Find the best allowed design." Solved when a run ends within 0.5 of OPR 44.5 at D = 3.4.

**Go deeper.**
- [L3] `deeper` **Methods that feel curvature.** Read: Nocedal & Wright, *Numerical Optimization* (2nd ed., 2006), chapters 3 and 6.
- [L4] `deeper` **Adjoints in aerodynamics.** Read: Jameson, "Aerodynamic design via control theory", *J. Scientific Computing* 3 (1988); Giles & Pierce, "An introduction to the adjoint approach to design", *Flow, Turbulence and Combustion* 65 (2000).
- [L4] `deeper` **Whole-system design.** "Engine, wing and mission optimised together." Read: Martins & Ning, *Engineering Design Optimization* (2021); Gray et al., "OpenMDAO: an open-source framework for multidisciplinary design, analysis, and optimization", *Struct. Multidisc. Optim.* 59 (2019); Deb et al., "A fast and elitist multiobjective genetic algorithm: NSGA-II", *IEEE Trans. Evol. Comput.* 6 (2002).
- [L5] `deeper` **Where adjoints break.** "In chaotic, turbulence-resolving simulations the ordinary adjoint grows without bound, because nearby solutions diverge. Getting useful gradients from chaos, and optimising when inputs are uncertain, are open problems." Read: Wang, Hu & Blonigan, "Least squares shadowing sensitivity analysis of chaotic limit cycle oscillations", *J. Comput. Phys.* 267 (2014).

**Check yourself.**
1. "The gradient of a function points…" **straight uphill, so we step the opposite way** / towards the lowest point of the whole map / along the valley floor. Second: "It only knows the local slope." Beat: Hook.
2. "A step size that is too large makes downhill stepping…" **overshoot, and possibly get worse every step** / slower but safe / stop at once. Beat: Maths, step 6.
3. "Downhill stepping is guaranteed to find…" **a valley bottom near where it started, not necessarily the best one** / the best design anywhere / nothing useful. Beat: Hook.
4. "With an adjoint, the gradient with respect to 1,000 shape variables costs about ___ the gradient for 10." **the same as** / 100 times / 1,000 times. Beat: Maths, step 9.
5. "Real engine optima usually sit…" **on one or more limits** / well inside every limit / at a random place. Beat: Intuition.

### 7.12 f11 · "What does my metal feel, at one point inside?" · Tensor calculus & continuum mechanics

Graduate · builds on f3, f4 · props `BLADE`, `CUBE`, `ARROWS`.

**Hook [L1].**
- `say`: "A beach looks like one smooth surface from the dunes, though it is made of grains. Metal and air are made of atoms, but at my scale we may treat them as smooth stuff and ask what any tiny cube of it is feeling. That smoothing is the _continuum_ idea, and it is astonishingly good: even at cruise altitude an air molecule travels only about 0.2 thousandths of a millimetre between collisions."
- `predict` (**Wait, what?**): "Twist a stick of chalk until it snaps. What does the break look like?" Options (three sketches): "Straight across" / "A 45° spiral" / "Split lengthways". Reveal: the `CUBE` under twist shows shear arrows; the camera turns the cube 45° and the same state appears as pull on one pair of faces and squeeze on the other. "A 45° spiral. Twisting is pure shear. But look at the very same material along directions turned by 45° and it is pure tension one way and compression the other. Chalk is weak in tension, so it tears along that line. Whether a stress is 'shear' or 'tension' depends on how you hold your head. We need an object that does not: the stress _tensor_."

**Intuition.**
- [L1] `say`: "Cut a tiny cube out of my blade root. On each face the neighbouring metal pulls (normal stress) and drags sideways (shear stress). Now turn the cube without changing the metal. The arrows change. The state does not."
- [L1] `instrument` **I-f11 Turn the cube.** Scene: `CUBE` with normal and shear arrows on the visible faces, lengths proportional to stress (compression arrows point inward and are `--d-cold`; tension `--d-warm`; shear ink); dragging the cube or the Angle slider rotates it about the out-of-page axis. Controls: σx (−300 to 600 MPa), σy (−300 to 600), τ (−200 to 200), Angle θ (−90° to 90°). Presets: "Blade root" (222, 0, 60), "Pure pull" (400, 0, 0), "Pure twist" (0, 0, 150), "Deep water" (−100, −100, 0). Chart: Mohr's circle (normal stress across, shear up; equal scales), the two points for the cube's current faces joined by a diameter that turns at 2θ, flags at the principal stresses and at maximum shear. Readouts: largest and smallest principal stress; maximum shear; von Mises stress. Physics: `σx′ = (σx + σy)/2 + (σx − σy)/2 · cos 2θ + τ sin 2θ`; `τ′ = −(σx − σy)/2 · sin 2θ + τ cos 2θ`; `σ₁,₂ = (σx + σy)/2 ± √(((σx − σy)/2)² + τ²)`. Check values, blade root with σx = 222.5: σ₁ = 237.6, σ₂ = −15.1, τ_max = 126.4, shear vanishes at θ = 14.2°, von Mises 245.6 MPa. Pure pull 400: at 45°, normal 200 and shear 200. Deep water: the circle is a single point. Compact strip: Angle, shear readout.
- [L1] `say`: "Find the angle where the shear arrows vanish. Those faces feel only push or pull. Their directions are the _principal directions_, and the pushes are the _principal stresses_: the eigenvectors and eigenvalues of the stress matrix, straight from tool 4."
- [L2] `say` (**Wait, what?** eyebrow, with the "Deep water" preset): "Under water the circle shrinks to a dot: the same squeeze on every face, no shear at any angle. That is what pressure is. And a fluid is, by definition, stuff that cannot hold a shear while standing still."
- [L2] `predict` (**Wait, what?**): "Two rings of the same alloy spin with the same rim speed. One is twice the diameter. Which is more highly stressed?" Options: "The big one" / "The small one" / "Neither". Reveal: `σ = ρ v²`. "Neither. Size cancels: the stress in a free spinning ring is density times rim speed squared. At my HP rim speed, 330 m/s, a plain nickel ring would carry 892 MPa, roughly nine-tenths of what the alloy can take at temperature. That is why discs are not rings: the thick hub near the centre, moving slowly, helps carry the rim."

**In the engine [L3].**
- `fact` ×3: "222 MPa · pull at a titanium root carrying my fan blade's pull over 40 cm²" · "about 900 MPa · yield strength of a titanium alloy" · "892 MPa · a free ring at my HP rim speed".
- `say`: "Real points in me feel everything at once: centrifugal pull, gas bending, twist, thermal squeeze. The tensor adds them honestly, and one number distilled from it (von Mises stress) is compared with the metal's strength."
- `say`: "The same object describes my air. Its stress is pressure plus a viscous part proportional to how fast neighbouring layers slide. Put that into the momentum law and the Navier-Stokes equations appear."

**The maths.** `steps`:
1. [L3] Stress is force per area, but which area? "The answer depends on the direction of the cut. So stress needs two directions: the face's and the force's."
2. [L3] Cauchy's rule. "Give me a cut with unit normal n and I return the force per area on it:" `t = σ n`. "A matrix times a vector. The stress tensor is a machine that eats a direction and returns a force."
3. [L3] It is symmetric. "Otherwise a tiny cube would spin itself up from nothing. Three independent numbers in 2D, six in 3D."
4. [L3] Turning the axes. `σ′ = Q σ Qᵀ`, with Q a rotation matrix. In 2D this gives the two formulas used by the instrument.
5. [L3] Principal stresses. `σ₁,₂ = (σx + σy)/2 ± √(((σx − σy)/2)² + τ²)`. "Centre plus or minus radius: that is Mohr's circle."
6. [L3] Why 2θ. "Turn the cube 90° and the x face becomes the y face; on the circle you have gone half-way round. Turn it 180° and nothing physical has changed. A tensor comes back to itself twice per turn."
7. [L4] One number for yielding. `σ_vM = √(σ₁² − σ₁σ₂ + σ₂²)` (plane stress). "It measures distortion, ignoring pure squeeze, because pressure alone does not make metals flow."
8. [L4] Strain. `ε = ½ (∇u + ∇uᵀ)`: the symmetric part of how displacement varies. Hooke's law joins the two: `σ = C : ε` (two constants, E and ν, for ordinary metals; three for my single-crystal turbine blades).
9. [L4] Index notation. `t_i = σ_ij n_j`. "A repeated index means 'sum over it'. A page of algebra becomes a line."
10. [L4] One law for everything. `ρ Dv/Dt = ∇·σ + ρ b`. "Mass times acceleration equals the net pull of the surroundings plus body forces. For a solid, σ comes from strain. For a fluid, `σ = −p I + 2μ D` plus a compression term, and this line becomes Navier-Stokes. Same law. Only the material's rule differs."
11. [L5] Large deformation. "When shapes change a lot, 'the' stress splits into several measures, and material laws must not depend on the observer's rotation (objectivity)."

`worked` **The blade root.** σx = 222.5 MPa (radial pull), τ = 60 MPa (twist and gas bending). Centre `111.3`; radius `√(111.3² + 60²) = 126.4`; `σ₁ = 237.6`, `σ₂ = −15.1 MPa`; principal angle `½ atan(120/222.5) = 14.2°`; `σ_vM = √(222.5² + 3 × 60²) = 245.6 MPa`: about 27% of yield.

**Try it.**
1. [L3] On the stage, preset "Blade root": "Turn the cube until the shear arrows vanish. What angle?" Reads θ; accept 13 to 15.5° (also the perpendicular pair, −77 to −74.5°).
2. [L3] "A bar is pulled with 400 MPa. What is the largest shear stress inside it, and on a plane at what angle?" Two fields. Answers 200 MPa and 45°. Right: "Right. Half the pull, on the 45° planes. Ductile metals pulled to failure show exactly those slanted slip lines."
3. [L4] "A free ring of nickel alloy (8,200 kg/m³) has a rim speed of 330 m/s. Hoop stress, in MPa?" Answer 893 (± 2%).

**Go deeper.**
- [L4] `deeper` **When smooth stops being true.** "The continuum idea needs the molecules' free path to be tiny compared with the part: the Knudsen number. In me it always is. In the thinnest gas films and at the edge of space it is not."
- [L5] `deeper` **A tensor we cannot yet predict.** "Averaging turbulent flow leaves behind the Reynolds stress, another symmetric tensor, with no exact rule to supply it. Every practical engine simulation models it. Building better models, lately with machine learning constrained by tensor symmetries, is a central open problem." Read: Ling, Kurzawski & Templeton, "Reynolds averaged turbulence modelling using deep neural networks with embedded invariance", *J. Fluid Mech.* 807 (2016).
- Read: Gurtin, *An Introduction to Continuum Mechanics* (1981); Malvern, *Introduction to the Mechanics of a Continuous Medium* (1969); Aris, *Vectors, Tensors and the Basic Equations of Fluid Mechanics* (1962); Batchelor, *An Introduction to Fluid Dynamics* (1967), chapter 1; Holzapfel, *Nonlinear Solid Mechanics* (2000); Timoshenko & Goodier, *Theory of Elasticity*.

**Check yourself.**
1. "A bar is in simple tension. A plane cut at 45° through it carries…" **both a pull and a shear, the shear being half the applied stress** / no stress at all / the full pull and no shear. Beat: Intuition.
2. "Mohr's circle for water at rest is…" **a single point** / a circle through the origin / a vertical line. Beat: Intuition.
3. "The principal stresses are the ___ of the stress matrix." **eigenvalues** / diagonal entries / off-diagonal entries. Second: "Only if the axes already happen to be the principal ones." Beat: Maths, step 5.
4. "Same alloy, same rim speed, twice the diameter. The free-ring stress is…" **the same** / double / half. Beat: Intuition.
5. "Turn the cube by 30°. The point on Mohr's circle moves round by…" 15° / 30° / **60°**. Beat: Maths, step 6.

### 7.13 f12 · "How does heat creep through me?" · PDEs & spectral methods

Graduate · builds on f4, f8 · prop `TURB` · unlocks t7.

**Hook [L1].**
- `say`: "Let a drop of ink fall into still water. It does not march outwards; it wanders, blurring as it goes. To describe it you must say how much ink is where, and when: a quantity that depends on place and time together. Equations for such things are _partial differential equations_, and heat in my metal obeys the same one as the ink."
- `predict` (**Wait, what?**): "Heat takes 4 minutes to reach the centre of a steak 2 cm thick. For a steak 4 cm thick, in the same pan, about how long?" Options: "6 minutes" / "8 minutes" / "16 minutes". Reveal: two slabs side by side on the stage, colour soaking in from the faces, clocks running. "Sixteen. Wandering twice as far takes four times as long: diffusion time goes with thickness squared. It is the most useful fact about heat you will ever learn."

**Intuition.**
- [L1] `instrument` **I-f12a Heat in a wall.** Scene: `TURB` section; a probe line through the wall; the wall's colour is the solution. Controls: Thickness (0.2 to 100 mm, logarithmic); material chips "Ceramic coating (0.4 mm²/s)", "Nickel alloy (4 mm²/s)"; starting-shape chips "Cold wall, hot faces", "Hot spot in the middle", "Sharp step", "Draw your own" (sketch the profile on the chart); Play / Pause / Reset; a time scrubber in units of the wall's time constant (0 to 4). Top chart: temperature across the wall, now (ink) and at the start (ghost). Bottom chart: bars for the first 12 sine ingredients of the profile, each shrinking at its own rate. Readouts: time; time constant τ₁; centre temperature. Physics: both faces held; exact series `T(x, t) = T_s + Σ b_n sin(nπx/L) exp(−n² t/τ₁)`, `τ₁ = L²/(π² α)`, 40 terms, coefficients by numerical integration of the starting shape. Check values: nickel 1.5 mm → τ₁ = 0.057 s; nickel 3 mm → 0.228 s; nickel 100 mm → 253 s (95% settled after about 13 min); coating 0.2 mm → L²/α = 0.10 s; "cold wall, hot faces" centre after one τ₁: 46.8% of the gap remains. Compact strip: Play, Thickness, τ₁ readout.
- [L1] `say`: "My ceramic coating, a fifth of a millimetre thick, knows about a throttle change in a tenth of a second. My discs, a hundred millimetres of nickel, find out over the next ten minutes. Skin fast, bones slow. That mismatch is the re-slam rub from tool 9."
- [L2] `say`: "Watch the bars. Any shape is a sum of smooth waves, and heat flow shrinks each wave at its own pace: the wave with n humps fades n² times faster. Fine detail dies first. Diffusion is a blur filter."
- [L2] **Fourier builder** (switch on the same instrument): a slider "Number of waves" 1 to 40 rebuilds the "Sharp step" from sines. `predict` (**Wait, what?**): "Keep adding waves to build a perfectly sharp step. The overshoot at the corner…" Options: "Shrinks to nothing" / "Stays about 9% of the jump, for ever" / "Grows". Reveal: slider sweeps to 40; an overshoot flag stays at 9%. "It gets narrower, never lower. Smooth waves and sharp corners never fully agree. This is the Gibbs effect, and it is why shock waves are so awkward to simulate with smooth functions."

**In the engine [L3].**
- `fact` ×3: "0.1 s · coating responds" · "about 4 min · time constant of a disc's core" · "about 13 min · until a disc has settled".
- `say`: "This is why a cold engine is warmed before full power is used for long, why a shut-down engine is cooled gently, and why my tip gaps wander for minutes after every throttle move."
- `say`: "The air inside me obeys bigger cousins of the same equation: the Navier-Stokes equations, which carry, spread and squeeze momentum and heat all at once. Nobody can solve them on paper for a real engine. Tools 10 and 13 are how it is done."

**The maths.** `steps`:
1. [L3] Balance for a thin slice. "Heat stored = heat in − heat out." `ρ c ∂T/∂t = −∂q/∂x`.
2. [L3] Fourier's law. "Heat flows down the temperature slope." `q = −k ∂T/∂x`. Together: `∂T/∂t = α ∂²T/∂x²`, with `α = k/(ρc)`.
3. [L3] Read it in words. "A point warms when its neighbours are, on average, hotter than it is: when the profile curves upwards. Peaks sink, hollows fill, and a straight line stays put."
4. [L3] The answer without solving. "The only way to make a time out of a thickness L and α (m²/s) is" `t ~ L²/α`. (Tool 1's unit trick.)
5. [L4] Separate space from time. "Try T = X(x) G(t). Each side must equal the same constant, which forces sines in space and decaying exponentials in time." `T = T_s + Σ b_n sin(nπx/L) e^(−n²π²αt/L²)`.
6. [L4] Finding the ingredients. `b_n = (2/L) ∫ (T₀ − T_s) sin(nπx/L) dx`. "This is a dot product between functions. The sines are perpendicular to each other, exactly like the axes of tool 4."
7. [L4] On a grid. `T_i ← T_i + (αΔt/Δx²)(T_(i+1) − 2T_i + T_(i−1))`. "Stable only if `αΔt/Δx² ≤ ½`. Halve the spacing and you need four times as many time steps."
8. [L4] Three families. "Heat-like equations smooth. Wave-like equations carry: `∂²p/∂t² = c² ∂²p/∂x²`. Balance-like equations settle everything at once." **Wait, what?** "Steady flow switches family at Mach 1: in `(1 − M²) φ_xx + φ_yy = 0` the sign of the first term flips. Below Mach 1 a disturbance is felt everywhere, even upstream. Above it, news travels only downstream, inside a cone. Same air, different mathematics. That is why a choked nozzle shields me from whatever happens behind it."
9. [L5] Spectral methods. "Represent the solution by a sum of global smooth functions (Fourier modes, or Chebyshev polynomials when the ends are walls) and differentiate each exactly. For smooth solutions the error falls like e^(−cN), not like 1/N²: twenty well-chosen points can beat thousands. The fast Fourier transform makes it affordable. The first trustworthy simulations of turbulence were built this way."

`worked` **How long must a disc soak?** Bore width `L = 0.10 m`, `α = 4 × 10⁻⁶ m²/s`. `τ₁ = L²/(π² α) = 0.01 / (9.87 × 4 × 10⁻⁶) = 253 s`. Settled to 5%: `3 τ₁ ≈ 760 s ≈ 13 minutes`.

**Try it.**
1. [L2] "A coating is made twice as thick: 0.4 mm instead of 0.2. Its response time is multiplied by…" Answer 4.
2. [L3] "A nickel-alloy wall is 3 mm thick (α = 4 mm²/s). Its time constant τ₁, in seconds?" Answer 0.228 (± 3%). Slip 2.25 → "You left out π². The slowest sine wave has a half-wavelength L, so τ₁ = L²/(π²α)."
3. [L4] `code` cell, **Break the solver** (preview-run; the scrubbable number is the stability ratio; also in notebook F10):
```python
import numpy as np
L, alpha, n = 0.10, 4e-6, 51                 # 100 mm of nickel alloy, 51 grid points
x = np.linspace(0, L, n); dx = x[1] - x[0]
dt = ‹0.4› * dx**2 / alpha                   # stability ratio (0.10 to 0.80, step 0.05)
T = np.full(n, 20.0); T[0] = T[-1] = 600.0   # cold disc, hot faces
t = 0.0
while t < 253:                               # one time constant
    T[1:-1] += alpha * dt / dx**2 * (T[2:] - 2 * T[1:-1] + T[:-2])
    t += dt
print(f"centre: {T[n // 2]:.0f} C after {t:.0f} s")
```
Output at 0.4: `centre: 328 C after 253 s` (exact answer 328.3 °C). At 0.55 and above the profile plotted beside the cell turns into a growing saw-tooth and the printed number is absurd (at 0.6 it has more than sixty digits). Task: "What is the largest ratio that stays stable?" Answer 0.5 (choice among 0.25 / 0.5 / 1.0). Right: "Right. Above one half, each grid point overshoots its neighbours' average and the error doubles back on itself every step."

**Go deeper.**
- [L4] Read: Strauss, *Partial Differential Equations: An Introduction*; Carslaw & Jaeger, *Conduction of Heat in Solids* (2nd ed., 1959); LeVeque, *Finite Difference Methods for Ordinary and Partial Differential Equations* (SIAM, 2007).
- [L5] `deeper` **Spectral accuracy in practice.** "Thirty lines of code reproduce the e^(−cN) error curve; notebook F10 has them." Read: Trefethen, *Spectral Methods in MATLAB* (SIAM, 2000); Boyd, *Chebyshev and Fourier Spectral Methods* (2nd ed., 2001); Canuto, Hussaini, Quarteroni & Zang, *Spectral Methods: Fundamentals in Single Domains* (2006).
- [L5] `deeper` **Turbulence, computed exactly.** "Direct numerical simulation resolves every eddy. Its cost grows roughly as Reynolds number cubed, so whole-engine conditions are far out of reach, and choosing what to resolve and what to model is the research frontier." Read: Kim, Moin & Moser, "Turbulence statistics in fully developed channel flow at low Reynolds number", *J. Fluid Mech.* 177 (1987); Orszag, "On the elimination of aliasing in finite-difference schemes by filtering high-wavenumber components", *J. Atmos. Sci.* 28 (1971); Cooley & Tukey, "An algorithm for the machine calculation of complex Fourier series", *Math. Comp.* 19 (1965).

**Check yourself.**
1. "The heat equation says a point gets warmer when…" **its neighbours are, on average, hotter than it is** / it is hotter than its neighbours / the temperature profile is a straight line. Beat: Maths, step 3.
2. "Make a wall three times thicker. It takes about ___ as long to heat through." three times / six times / **nine times**. Beat: Hook.
3. "As heat spreads, which features of a temperature profile vanish first?" **Sharp, fine wiggles** / the broad overall hump / all at the same rate. Beat: Intuition.
4. "Building a sharp step from more and more sine waves, the overshoot at the corner…" **stays at about 9% of the jump** / shrinks to zero / doubles. Beat: Intuition.
5. [L5] "For a smooth problem, doubling the number of points in a spectral method makes the error…" halve / fall to a quarter / **fall by many orders of magnitude**. Quarter: "That is a second-order finite-difference method." Beat: Maths, step 9.

### 7.14 Everyday hooks table (README §2 requires one per module)

Shown in the map sheet as a collapsed row "Everyday ideas in this module" and reproduced in `modules/00-foundations/README.md` by the builder.

| Tool | Everyday hook | The surprise |
|---|---|---|
| f1 Units & angles | A recipe that mixes cups and grams | Fan and core spin at very different rpm, yet their tips move at about the same speed |
| f2 Calculus | Speedometer and odometer | Take-off, the thirstiest moment, burns under 2% of the fuel |
| f5 Forces | A shopping trolley pushing back; a balloon let go | The nozzle is pushed backwards; at full thrust the front mount pulls the engine down |
| f3 Vectors | Rain hitting your face when you run | A parked engine's blade tips feel Mach 1.3 |
| f4 ODEs | A cup of tea cooling | Add the milk now for hotter tea later; 80% fan speed is only half the thrust |
| f6 Vibration | A child on a swing | Spin faster, past resonance, and the shaking calms down |
| f7 Probability | A weather forecast | Armour the places with no bullet holes; a 99% accurate alarm is wrong 10 times in 11 |
| f9 Python | A calculator that remembers every step | 0.1 + 0.2 is not 0.3 |
| f10 Drawing & CAD | Lego instructions | The tightest gap comes after a throttle chop and re-slam, not at full power |
| f8 Numerical methods | Tuning a guitar | Two right answers; a smaller step can give a worse derivative |
| f13 Optimisation | Walking downhill in fog | Steepest is not fastest; the best design sits on a limit; ten million gradients for the price of one |
| f11 Tensors | Sand that looks smooth from afar | Twisted chalk breaks in a 45° spiral; ring stress ignores size |
| f12 PDEs | Ink spreading in water | Twice as thick takes four times as long; the 9% overshoot never goes away |

---

## 8. Apply it: the fan-blade design review (`#capstone`)

**Premise** (copy, top of the page): "Marketing wants a bigger version of me: a 3.4 m fan. Before anyone cuts metal, the new fan blade has to pass a design review. You are the reviewer. Nine checks, one for each kind of tool. Every number you find feeds the sign-off sheet at the end."

**The variant** (shown as a second data plate): fan diameter 3.40 m; 16 blades; take-off fan speed 2,300 rpm; fan-face air speed 175 m/s; blade mass 15 kg with centre of mass at 1.15 m; blade root area 45 cm², root shear 50 MPa; blade first-bending frequency at rest 52 Hz, spin stiffening S = 1.5; spool time constant 1.5 s; cruise thrust 60 kN at 35,000 ft, Mach 0.85; life data β = 3, η = 30,000 flights; titanium fan-disc bore 120 mm wide, α = 2.9 mm²/s.

**Layout.** Lesson panel in desk material. A vertical list of nine check cards (the tree's `.mrow` style, numbered status circle). One card is open at a time: the question, one or two number fields with units, "Check", the usual specific feedback, "Show me how", and a collapsed "Do it in Python" snippet with Copy. Opening a card flies the stage to that tool's pose with the variant's values applied (the fan visibly grows to 3.4 m at card 1). Answers persist in `jet-f-state.cap`. Each card ends with a one-line verdict the learner chooses: "Pass" / "Fail" / "Pass with action"; the right verdict is part of the check.

| # | Tool | Check (copy) | Answer (tolerance) | Verdict and the line it adds to the sheet |
|---|---|---|---|---|
| 1 | f1 | "Tip speed at take-off, in m/s, and as a Mach number at sea level." | 409.5 m/s (± 1%); Mach 1.20 (± 0.02) | Pass: "Tip speed 409 m/s, same as the current engine." |
| 2 | f3 | "The speed the tip feels, as a Mach number, and the angle of that wind from the axis." | Mach 1.31 (± 0.02); 66.9° (± 1°) | Pass: "Relative tip Mach 1.31 at 67°." |
| 3 | f5 | "The pull of one blade on its root, in kN." | 1,001 kN (± 1.5%) | Pass: "Root load 1,000 kN per blade, about 100 tonnes." |
| 4 | f11 | "Root pull stress in MPa, then the von Mises stress with the 50 MPa shear. The limit is 300 MPa." | 222 MPa (± 2%); 239 MPa (± 2%) | Pass: "Von Mises 239 MPa against a 300 MPa limit." |
| 5 | f6 | "At what rpm does the blade's note meet the 2-per-turn line? The running range ends at 2,300 rpm. Then: what at-rest frequency puts that crossing 10% above the range?" | 1,973 rpm (± 1%); 66.7 Hz (± 1%) | Fail, with action: "2-per-turn resonance at 1,973 rpm is inside the running range. Stiffen the blade to at least 67 Hz at rest." |
| 6 | f4, f8 | "With a 1.5 s time constant, how long from 25% fan speed to 95% thrust? Use the simple curve, and thrust as fan speed to the power 2.4. The rule is 5 s. Then: what idle fan speed would make it pass?" | 5.35 s (± 1%); 40.7% (± 1 point) | Fail, with action: "5.4 s from normal idle. Hold approach idle at 41% fan speed or more (about a tenth of the thrust)." Note in the feedback: "Real engines do exactly this: a higher idle on approach." |
| 7 | f7 | "At how many flights must the blade be retired to keep the chance of failure at 1 in 1,000?" | 3,000 flights (± 2%) | Pass with action: "Life limit 3,000 flights; inspect to extend." |
| 8 | f13, f2 | "Cruise wasted jet power is 24.1/D² MW and the size penalty is 1.5 MW per metre. What diameter is best, and how many kW does choosing 3.4 m cost?" | 3.18 m (± 0.02); 31 kW (accept 27 to 35) | Pass: "3.4 m is within 0.5% of the optimum." |
| 9 | f12 | "The titanium fan disc's bore is 120 mm wide. Its thermal time constant, and the minutes until it has settled (three time constants)?" | 503 s (± 3%); 25 min (± 1) | Pass with action: "Allow 25 minutes of thermal soak before clearance checks." |

Slips to detect (examples; builder completes in the same style): card 1 using diameter (819); card 3 forgetting to square ω (4.15); card 4 giving kPa or Pa; card 5 answering in turns per second (32.9); card 9 forgetting π² (4,966 s).

**Sign-off sheet.** When all nine are answered, the page assembles a one-page review as plain text in a mono panel (and nicely typeset above it): title "Design review: 3.4 m fan blade", the nine lines above with the learner's numbers, two actions required, "Reviewed by: you", and the date. Buttons: "Copy the review" (clipboard), "Open the notebook version" (shows the path `exercises/F11_capstone_fan_blade_review.ipynb` and its first cell with Copy). The stage shows the 3.4 m engine with the two flagged items highlighted in accent (blade, and the thrust lever at approach idle). The Tools pill shows a small rosette; the next-up card becomes "Module complete."

Tools f9 and f10 are used rather than tested: every card has its Python snippet, and card 4 opens the blade-root drawing to read the 45 cm² area.

---

## 9. Practical work shipped in `modules/00-foundations/exercises/`

The builder creates these files. The page's `#lab` route lists them with a one-line description, the level pill, an estimated time, the first code cell as text with Copy, and the repository path. No downloads from the page (blocked by the host); the copy on the page says: "The notebooks live in the course repository under `modules/00-foundations/exercises/`. Every key cell is also here with a Copy button, so you can paste into Jupyter or Colab."

### 9.1 Layout

```
exercises/
  README.md                     setup (Python 3.11+, `pip install -r requirements.txt`, or open in Colab), order, how solutions are hidden
  requirements.txt              numpy, scipy, matplotlib, pandas, jupyterlab (pinned minor versions)
  jetlab/                       the course's own small library, started here and extended by every later module
    __init__.py
    units.py                    lbf_to_N, lbh_to_kgs, rpm_to_rads, ft_to_m, degC_to_K; a tiny `check_units(value, expected_dims)` helper
    atmosphere.py               isa(h) -> T, p, rho, a   (0 to 20 km)
    gasdyn.py                   area_ratio(M, g), mach_from_area_ratio(target, branch), speed_of_sound(T)
    numerics.py                 newton(f, df, x0), bisect(f, a, b), euler(f, y0, t), rk4(f, y0, t), trapz_cumulative(y, x)
    checks.py                   check("F01.2", answer) -> prints "Right." or a specific hint (same slips as the page)
  tests/test_jetlab.py          pytest: the golden numbers of §2 and §7 (tip speed 408.4, isa(10668) = 218.81 K / 23,842 Pa / 0.380, roots 0.3059038 and 2.1971981, ...)
  data/fleet_removals.csv       120 engines: id, flights_at_event, event (1 = failure, 0 = still flying); synthetic, generated by data/make_fleet.py with a fixed seed from Weibull(β = 2.6, η = 18,000) with random censoring; the README says plainly that it is synthetic
  data/egt_margin.csv           one engine, 400 flights: flight, egt_margin_C (linear −4 °C per 1,000 flights from 40 °C, plus noise σ = 1.5 °C, plus one step of +6 °C at a "wash" event); synthetic
  data/make_fleet.py, data/make_egt.py
  F01_units_and_isa.ipynb … F11_capstone_fan_blade_review.ipynb
  solutions/                    the same notebooks fully worked
  cad/                          the CAD worksheet (§9.2)
  experiments/kitchen_table.md  §9.3
```

**Notebook conventions.** Each notebook opens with the engine's question and the same analogy as the page, then alternates short markdown and code. Tasks are numbered ("Task 3"), each followed by an empty cell ending in `jetlab.checks.check("F04.3", answer)` for instant feedback. Each task has a worked solution hidden in a collapsed `<details><summary>Show a worked solution</summary> … </details>` block in the following markdown cell, and the `solutions/` folder has the full run. Every notebook ends with "What you built" (functions added to `jetlab`) and "Where this goes next" (the later module that uses it). Every notebook must run top to bottom in under 60 s on a laptop, and the builder runs them all (`jupyter nbconvert --execute`) before committing.

| Notebook | Tools | Level | Contents and tasks | Feeds |
|---|---|---|---|---|
| `F01_units_and_isa` | f1, f9 | Beginner | Jupyter in ten minutes; variables and f-strings; write `units.py`; the tree's task (100,000 lbf to kN, a fuel flow in lb/h to kg/s, checked by units); write `isa(h)`; plot T, p, ρ from 0 to 15 km (the tree's task); tip Mach against altitude; corrected speed N/√θ | every module |
| `F02_calculus_fuel_and_thrust` | f2 | Beginner | numerical slope and area with NumPy; fuel for the flight three ways (rectangles, trapezia, exact) and the error of each; thrust from momentum; stretch: Breguet range as an integral | C (cycle) |
| `F03_vectors_velocity_triangles` | f3 | Intermediate | arrays as vectors; velocity triangles from hub to tip, plotted; twist distribution; Euler work and fan power; `np.linalg.eig` on the two-blade matrix; rotation matrices | M (turbomachinery) |
| `F04_spool_up_ode` | f4, f8 | Intermediate | write Euler and RK4; spool-up with a time constant; find the stability limit of Euler by experiment; `scipy.integrate.solve_ivp`; a non-linear spool with a torque table (interpolated); the 5-second rule; tea and milk | C10, K (controls) |
| `F05_blade_vibration_campbell` | f6 | Intermediate | mass-spring-damper response by `solve_ivp` against the formula; resonance curve; cantilever frequencies; draw a Campbell diagram and list crossings; analyse your own ruler data from the experiment (CSV in, FFT, peak) | S5, S6 |
| `F06_weibull_fleet` | f7 | Intermediate | load `fleet_removals.csv`; histogram; median ranks and a Weibull plot by hand; fit β and η by least squares, then by maximum likelihood with censoring (`scipy.optimize.minimize`); B10 and 1-in-1,000 lives; Bayes with the alarm example by simulation; fit and extrapolate `egt_margin.csv` with a confidence band; pointer to NASA C-MAPSS for module O | S12, O |
| `F07_newton_area_mach` | f8 | Advanced | the tree's task: Newton-Raphson for area ratio, both branches; convergence table; basin plot; finite-difference step-size V-curve; compare with `scipy.optimize.brentq`; stretch: 2-unknown Newton with a Jacobian (a toy compressor-turbine match) | T, C |
| `F08_optimise_gradient_adjoint` | f13 | Advanced | gradient descent on the fan-diameter toy and on the two-variable landscape (same formula as §7.11); momentum; `scipy.optimize.minimize` with BFGS and with a bound; a 16-member evolutionary loop; an adjoint for a small linear model `K(x) u = b`, `f = cᵀu`, verified against finite differences for 50 design variables with a timing comparison | C13, N13 |
| `F09_stress_tensor_mohr` | f11 | Graduate | build stress matrices; rotate with `Q σ Qᵀ` and `np.einsum`; principal stresses by `eigh`; draw Mohr's circle; von Mises; spinning-ring and (given the formula) solid-disc stress against radius | S1, S2 |
| `F10_heat_equation_fft` | f12 | Graduate | explicit finite differences for the wall; break it (stability); compare with the Fourier series; FFT of a profile, filter and rebuild; Gibbs; spectral derivative by FFT and its error against N on a log plot next to second-order differences; stretch: Chebyshev differentiation matrix after Trefethen | H, T12 |
| `F11_capstone_fan_blade_review` | all | Intermediate to Advanced | the nine checks of §8 in code using `jetlab`, producing the same sign-off sheet as text | portfolio |

### 9.2 CAD worksheet (`cad/`)

- `cad/blade_and_disc.md`: a step-by-step worksheet (FreeCAD and Onshape, both free) for the tree's task: model a simple compressor blade and disc. Dimensions "in the spirit of NASA Rotor 37" from `cad/dimensions.csv` (36 blades; tip radius 252 mm; hub radius 176 mm; chord 56 mm; hub, mid and tip sections as NACA-style thickness on circular-arc camber with stagger 35°, 48°, 60°; disc rim width 50 mm; simplified dovetail). Steps: sketch three sections on offset planes, loft, add a root, revolve the disc, pattern 36 times, make a drawing with three views and one section, dimension the tip diameter with a tolerance. The worksheet states that these are teaching dimensions, not the real rotor's coordinates, and cites Reid & Moore (1978) for the true geometry.
- `cad/section_coordinates.py`: generates the section point lists from the formula in §7.9 step 7 and writes CSV for import.
- Check: mass properties. "Your blade's volume should be about {value} cm³" (builder computes from the reference model and writes it in).

### 9.3 Kitchen-table experiments (`experiments/kitchen_table.md`, and cards in `#lab`)

Each card: what you need, steps, what to record, the theory line to compare with, "why it matters in the engine", and a Safety panel. All say: "Under 16? Do these with an adult."

1. **The ruler's note (f6; the tree's task).** Method A: clamp a 30 cm ruler to a desk with 25 cm overhanging, twang it, film in slow motion (240 frames a second) or record with a phone sound-spectrum app (for example phyphox), and count the frequency; compare with `f = 0.162 (t/L²) √(E/ρ)` (steel 1 mm thick: about 13 Hz; plastic 2.5 mm: about 10 Hz). Repeat at 20 and 15 cm overhang and plot f against 1/L². Method B: tape a phone to the end of a metre rule with 80 cm overhanging, record with an accelerometer app; first measure how far the phone makes the rule sag, δ, and predict `f = (1/2π)√(g/δ)` (6 cm of sag gives 2.0 Hz). Safety: "Clamp firmly. Tape the phone well and work over a cushion or carpet. Keep faces away from the springing end."
2. **Tea and milk (f4).** Two identical mugs, a kitchen thermometer, a timer; log temperature every minute for ten minutes, milk first against milk last; fit the time constant. Safety: "Hot water scalds. Adult help for pouring; keep mugs away from the table edge."
3. **Weigh a jet (f5).** Stand a hair-dryer on a kitchen scale, nozzle up, on its cool setting; note the reading off and on. The change (expect roughly 20 to 60 g) times 9.81 is its thrust. Estimate the exit speed from thrust = mass flow × speed. Safety: "Cool setting only. Keep it dry and do not block the air intake. Switch off after 30 seconds."
4. **Paperclip lives (f7).** Bend 20 identical paperclips back and forth through 90° each way and count the bends to break; draw the Weibull plot in notebook F06 and read off β. Safety: "The bend gets hot and the broken ends are sharp. Wear glasses or safety specs."
5. **Chalk in torsion (f11).** Twist a stick of chalk to failure, and snap another by bending; compare the fracture surfaces (45° helix against flat). Safety: "Small fragments fly: wear glasses, and do it over a tray."
6. **Ink in still water (f12).** One drop of food colouring in a glass of cold water and one in warm; photograph every 30 seconds from the side; measure the blob's width; does width² grow in proportion to time? Notice how convection (the warm glass) beats diffusion. Safety: "Food colouring stains. Warm, not boiling, water."

---

## 10. Acceptance

### 10.1 Checklist (screenshot each item at phone 390 x 760, pane 820 x 900, wide 1280 x 800; desk-material items in both themes; fix and re-shoot until every line is true)

**A. Quality gate, mapped to checks**

- [ ] A1 (gate 1, 30 seconds). On first load at all three sizes, without scrolling or pressing anything, the engine's first question and the guess slider are visible. Committing a guess shows 408 m/s, the spinning fan and the one-line calculation. A first-time tester can say what tip speed is and how to work it out within 30 seconds (stopwatch test with one person).
- [ ] A2 (gate 2, something to do). Every lesson has, working: at least one predict card, one instrument that moves the stage, one Try-it with specific feedback, and a quiz with per-option explanations. `__jet.selfTest()` "Lesson completeness" passes for all 13.
- [ ] A3 (gate 3, next step). In every state exactly one filled orange button is visible and its label names the destination. After marking any lesson learned the nudge names the next question. Home for a returning learner shows "Continue".
- [ ] A4 (gate 4, 14 to PhD). With profile "New to this": no block above Intermediate is unfolded anywhere, and every lesson including f11 and f12 still has a readable Hook and Intuition. With "Researcher": every lesson shows at least one Graduate or PhD block, and "I know this: test me" works. A reader new to the subject and a graduate reader each review two lessons and neither reports being bored or lost (recorded in BUILD-NOTES).
- [ ] A5 (gate 5, beautiful and calm). Only the tokens of §4.1 appear in computed styles (self-test "Palette"). No red, no green. Serif italic appears only on analogy and engine-voice text. Motion matches §4.4; reduced motion honoured.
- [ ] A6 (gate 6, phone). At 390 x 760 every lesson's seven beats are usable with one thumb: no horizontal page scroll, no clipped text, no control under 44 px, phone focus mode shows stage and control together for every stage-driving instrument.
- [ ] A7 (gate 7, seen). Screenshots reviewed and listed in `design/BUILD-NOTES.md`: home, f1 Intuition, f6 Campbell, f9 notebook, f10 drawing sheet, f13 terrain, f11 Maths (desk), f12 Check (desk), map sheet, search, capstone sign-off; each at three sizes; desk items in light and dark; plus the 2D fallback for home, f3, f10, f13.
- [ ] A8 (gate 8, immersive). In float beats the stage is visible behind and around the lesson at all sizes and responds to the instrument within one frame; chrome budget of §4.6 met (self-test "Chrome area"). Orbit and zoom work in every lesson. The 2D fallback is complete (D3).
- [ ] A9 (gate 9, pride). The builder and one reviewer each write one sentence in BUILD-NOTES answering "Would you show this next to the best learning products in the world, and what is still weakest?" Anything named as weakest is fixed or logged with a reason.

**B. Content and correctness**

- [ ] B1. Every number in §2 and every "Check values" line in §7 is reproduced by the page to the stated precision (self-test "Golden numbers").
- [ ] B2. Every Try-it accepts the stated answer, rejects values outside tolerance, and gives the stated message for each listed slip.
- [ ] B3. Every quiz option shows its own explanation; the right answer is never always in the same position (shuffle options once per load, stable within a session).
- [ ] B4. Every reference in §7 appears in the lesson's Go deeper with author, title and year. No reference appears that is not in this spec unless the builder has verified it exists. Real-engine figures were checked against type-certificate data or removed (§2).
- [ ] B5. Every code block on the page runs unchanged in CPython 3.11 with NumPy and Matplotlib and prints the stated output (builder runs them; `tests/` covers the functions).
- [ ] B6. Glossary: every dotted term has an entry; no entry uses a term that is not itself plain or in the glossary.

**C. Navigation and state**

- [ ] C1. `#home`, `#f1` … `#f13`, `#capstone`, `#lab` each load directly to the right route; unknown hashes go home; no URL ever contains `?`, `=` or `&`.
- [ ] C2. Ticking a concept here and opening the knowledge tree shows it ticked there, and the reverse (shared `jet-tree-learned`; other modules' ids are preserved).
- [ ] C3. The profile switch here and in the tree stay in step.
- [ ] C4. Back to the knowledge tree works from the wordmark and the map footer (`../../knowledge-tree/index.html`).
- [ ] C5. Prev and Next walk the study order of §1.1; beat chips are sticky and jump correctly; keyboard map works; focus is always visible.
- [ ] C6. Search finds "calculus", "tea", "resonanse" (typo), "B10", "0.1 + 0.2", "ruler", and shows the helpful empty state for "zzzz".
- [ ] C7. With storage blocked (simulate by making `localStorage` throw) the page works and shows the one-line notice.
- [ ] C8. No `alert`, `confirm`, `prompt`, download, `fetch` or XHR to any host; scripts only from `cdn.jsdelivr.net/npm/` (and `cdn.jsdelivr.net/pyodide/` after the learner presses "Run real Python"); fonts only from Google Fonts; no remote images.

**D. Stage**

- [ ] D1. All P0 props present and correct in the proof renderer or WebGL: fan has 18 twisted blades; arrows never overlap their labels; `ROTOR` explodes and slices; `CUBE` arrows flip sign correctly; `TERRAIN` minimum and false bottom are where §7.11 says.
- [ ] D2. Budgets of §5.6 met at each tier (self-test "Budget"); geometry build never blocks a frame for more than 50 ms.
- [ ] D3. With `nogl`: every route shows its 2D drawing, every instrument and Try-it works, and the note appears once.
- [ ] D4. The list of P1 props that shipped, and for any that did not, a screenshot showing the lesson is still complete.

**E. Text and layout**

- [ ] E1. No visible text has a computed font size under 14 px, including canvas and chart labels (the plot kit asserts this), 3D labels, code and tooltips.
- [ ] E2. No two text boxes overlap, and no label overlaps an arrow head or chart handle, in any acceptance screenshot (self-test "Overlap" checks DOM labels and chart labels by bounding box).
- [ ] E3. No button label wraps or truncates at any size; long concept questions wrap to at most three lines on `phone`.
- [ ] E4. Page weight: `index.html` ≤ 600 KB; first meaningful paint (text and 2D drawing) does not wait for three.js.

### 10.2 Test API and options

```js
window.__JET_OPTS = { nogl:false, proof:false, debug:false, rm:false, tier:null, theme:null, nointro:false }  // set before load; or the plain hashes #nogl #proof #debug #rm

window.__jet = {
  state(),                       // {route, beat, overlay, profile, depth, learned:[...], layout, material, theme, mode:'gl'|'2d'|'proof', tier}
  go(route, beat), next(), prev(), beat(i),
  profile(p), depth(n), theme(t), motion(on),
  learn(id, bool), learnAll(bool),
  open('map'|'search'|'view'), close(), search(text),           // returns result ids
  sim(id),                       // the SIM object of §6.3: .set({...}), .get(), .step(dt), .golden()
  predict(id, k, choice), tryit(id, k, value),                  // returns {right:boolean, message:string}
  quiz(id, k, option),                                          // returns {right, explanation}
  cap(k, values), sheet(),                                      // capstone answers; the sign-off text
  pyodide(),                     // 'idle' | 'loading' | 'ready' | 'failed'
  report(),                      // triangles, draw calls, props built, safe rectangle, poses, errors
  selfTest(), errors()
};
```

### 10.3 `__jet.selfTest()` (returns `{pass, results:[{name, pass, detail}]}`)

| Check | Pass condition |
|---|---|
| Data | 13 concepts with the tree's ids, names, levels, prerequisites, analogies and summaries, unchanged; study order respects every prerequisite |
| Lesson completeness | each lesson has 7 beats; a `find` task with ≥ 1 pickable target; a `breath` line; a tool card; ≥ 1 predict flagged "Wait, what?" and no beat with more than two open predict cards; ≥ 1 instrument bound to a SIM; ≥ 1 Try-it; 3 to 5 quiz questions each with an explanation for every option; ≥ 1 block at each of L1 and (L4 or L5); a Go deeper with ≥ 2 references |
| Golden numbers | each `SIM.fN.golden()` equals the table below within tolerance |
| Try-it checkers | for every task: the stated answer passes; 1.1 × the upper tolerance fails; each listed slip returns its message |
| Routing | every valid hash routes; invalid goes home; `location.href` never contains `?` or `=` after 50 random navigations |
| Storage | ticks written keep foreign ids; corrupt `jet-f-state` is reset without throwing; a throwing `localStorage` is survived |
| Next up | fresh state: f1; after f1: f2; with the first eight in study order learned (f1, f2, f5, f3, f4, f6, f7, f9) and profile `new`: f10; all learned: capstone |
| Levels | profile `new`: no unfolded block above L2; `research`: none folded |
| Chrome area | per §4.6, for every lesson's beats 0, 1, 2 and 4 at 820 x 900 and 390 x 760 |
| Text size | no rendered text under 14 px (DOM computed styles; plot kit and label layer report their own minimum) |
| Overlap | no intersecting bounding boxes among stage labels, chart labels and handles in every instrument's default state and at each slider's extremes |
| Palette | every computed colour on screen is a token of §4.1 (allowing alpha) |
| Framing | every route pose keeps its focus box inside the safe rectangle at the three sizes |
| Budget | triangles and draw calls under the tier caps with the heaviest prop set |
| Fallback | with `nogl`: every route's `draw2D` returns a non-empty drawing; all checks above that do not need WebGL still pass |
| State machine | scripted walk: home, guess, f1 beats 0 to 6, mark learned, nudge "Go", f2, map, profile switch, search "tea", open result, capstone, back home: no exceptions |

Golden numbers (tolerance 0.1% unless stated): f1 tip 408.41 m/s, Mach 1.2002, ω 272.27; CFM56 chip 420.0 (± 0.5%). f2 default flight 19,980 kg; take-off share 1.50%; 5-hour cruise 14,940. f5 at T = 330: A −123.08, B 181.94 kN; zero front load at 73.58 kN. f3 tip w 442.38, β 67.40°; hub β 35.78°; mid w 321.0. f4 τ = 1.3 → 4.639 s; thrust at 80% speed 58.5%; tea 56.73 and 56.07 °C. f6 M(1, 0.02) = 25; M(2, 0.02) = 0.3333; f(2,600) = 80.10 Hz; 2 EO at 2,276.8 rpm; steel rule 13.05 Hz. f7 B10 9,446.2; 1-in-1,000 2,000.3; Bayes 9.016%; 1-in-100 case 50.0%. f9 isa(10,668) = 218.808 K, 23,842 Pa, 0.37960 kg/m³; tip Mach at 11 km 1.384; density at 5,000 m 0.7361. f10 steady gap 0.495 to 0.505 with cold 1.25 or 1.255; re-slam −0.870 mm (cold 1.25); clears at cold ≥ 2.12. f8 roots 0.3059038342 and 2.1971981217 (1e-9); first step from 2.0 = 2.2222222; `newton(2.0, 2.0)` returns 5 steps, from 0.5 returns 8. f13 one-variable optimum 3.001 m, 6.752 MW; α = 0.2 sequence 2.000, 2.714, 2.819, 2.881; two-variable global (0.80, 0.55) = 100.00, false bottom near (0.321, 0.215) = 101.0 (± 0.05), wall optimum y = 0.49, 100.20. f11 blade root 237.65, −15.15, 126.40 MPa, 14.17°, von Mises 245.57; ring 892.3 MPa. f12 τ₁ 0.05699 s (1.5 mm), 253.3 s (100 mm); centre after τ₁ 328.3 °C; stability limit 0.5. Capstone: 409.45; 1.3085 and 66.86°; 1,000.7 kN; 222.4 and 238.6 MPa; 1,973.3 rpm and 66.67 Hz; 5.684 s and 52.48%; 3,000.5; 3.180 m and 31.3 kW; 503.1 s and 25.2 min.

---

## 11. Build order

P0 must all ship. P1 ships unless time runs out; record cuts in BUILD-NOTES.

1. **P0 Shell without 3D.** Tokens, type, layout classes, top bar, lesson panel in both materials, beat chips, footer, map sheet, search, routing, storage, profile and depth, nudges. Home with the predict card driving a 2D fan drawing.
2. **P0 Component kit.** Plot kit, control strip, predict, steps, live equations with symbol popovers, Try-it checker with slips, quiz, code block with Copy, glossary.
3. **P0 All thirteen SIMs** as pure functions with `golden()`, then all thirteen lessons' copy and instruments in 2D (`draw2D` for each route). At this point the page is complete and shippable as a flat product; run the self-test.
4. **P0 Stage.** three.js boot and fallback logic, `ENGINE`, `ARROWS`, `BLADE`, poses and safe-rectangle fitting, home hotspots; bind f1, f2, f3, f4, f5, f6 to the stage.
5. **P0 Props** `ROTOR`, `CUBE`, `TERRAIN`; bind f10, f11, f13. Phone focus mode.
6. **P1 Props** `FLEET`, `NOZZLE`, `TURB`, `ATMOS`; bind f7, f8, f12, f9.
7. **P0 Capstone and lab routes.** Then the `exercises/` files (§9), executed and tested.
8. **P1 Pyodide** opt-in for the code cells.
9. **P0 Acceptance.** Self-test green at three sizes and in 2D; screenshots; BUILD-NOTES in this folder (`modules/00-foundations/design/BUILD-NOTES.md`) with deviations and reasons; update `modules/00-foundations/README.md` status and the hooks table.

---

## 12. Design critique log

The first draft of this spec was reviewed against the nine quality-gate questions and the owner's bar. What was found, and what changed:

| # | Weakness found | Gate | Change made |
|---|---|---|---|
| 1 | The "In the engine" beats of several lessons (f7, f9, f11, f12 especially) were text and facts only: reading, not doing. | 2 | Added "Find it on me" (§6.10): every In the engine beat opens with a tap-the-part task on the stage, with a prompt, targets and hints written for all 13. |
| 2 | With profile "New to this", the Maths beats of f11 and f12 (all steps Advanced or above) would have been an empty, folded screen: a 14-year-old would hit a wall. | 4 | Added "The maths in one breath" (§6.11): one plain-words line opens every Maths beat, written for all 13. Hooks and Intuition of every lesson, including the Graduate ones, are tagged Beginner. |
| 3 | A PhD student had to wade through basics to reach anything new. | 4 | Added "I know this: test me" (§3.7) to test out of any lesson, and made sure every lesson has at least one Graduate or PhD block with a real open question and real references. |
| 4 | The first screen showed 13 hotspots plus the lesson: clutter, and against the tree's "one obvious first step". | 1, 5 | Hotspots now appear only after the first guess is made or skipped (§3.5). The first screen is one question and one slider. |
| 5 | On a phone, desk beats covered the whole screen, hiding the engine, and instruments could not be seen together with their effect. | 6, 8 | Desk default on phone is a "tall" snap that keeps 20% of live stage; added phone focus mode (§4.6) so a control and its effect share the screen; one chart at a time with tabs; drawing sheet one view at a time; scrubbable numbers use a stepper on touch (§6.13). |
| 6 | Two narrators (a teacher and a talking engine) were mixed in the copy. | 5 | Decided and stated: the engine is the teacher, one voice (§1.2). Serif italic stays reserved for analogies and the engine's direct questions. |
| 7 | "Wait, what?" appeared three or four times in some beats, which would cheapen the signature moment. | 5 | Rationed to two open predict cards per beat; extras fold under "One more surprise" (§6.13). |
| 8 | Learning was not reusable after the tick: nothing to carry away, weak on "can apply it". | 9, owner's bar | Added tool cards (§6.12), a one-page toolbox in the lab, a daily warm-up question for returning learners (§3.5), and a capstone that uses a new engine variant so answers cannot be copied from lessons, with two checks that genuinely fail and need an engineering action (§8). |
| 9 | Feedback on wrong answers was generic in the first draft. | 2 | Every Try-it now lists the likely slips and the exact message for each; every quiz option has its own explanation (§6.6, §6.9, §7). |
| 10 | Risk of the 3D ambition sinking the build. | 7, 9 | Split props into P0 and P1 (§5.3), required a complete 2D drawing for every route (§5.7), and ordered the build so a complete flat product exists before any WebGL work (§11). |
| 11 | Several numbers in the draft were wrong or loose: blade-root principal stresses, the wrong-answer feedback in the Python cell (87,000 should be 116,000 m/s), the Ariane 5 timing, the certification probability wording, the fan spool described as "a third of a tonne", and the capstone's titanium time constant. | accuracy | All recomputed by script and corrected; every lesson now carries "Check values" and the self-test has a golden-number table (§10.3). Real-engine figures are confined to one table with an instruction to verify or delete (§2). |
| 12 | The first optimisation landscape had no false valley (the dip was too shallow), so the fog game's surprise would not have happened. | 2 | Re-tuned the function and verified numerically: global optimum (0.80, 0.55), false bottom near (0.32, 0.21), wall optimum at y = 0.49 (§7.11). |
| 13 | Text links between lessons ("tool 6") were dead words. | 3 | They are links everywhere (§6.13). |
| 14 | Maths typesetting would have needed a library whose fonts load from a CDN the host may block. | constraints | Equations are set in HTML and CSS with the tree's own font families (Inter Tight italic added to the same request); no maths library (§6.5). |

Known risks left for the builder to watch (not weaknesses of the design, but places where execution decides quality):

- The stage must respond to every instrument within one frame; if a prop is slow to build, show the 2D drawing first rather than a blank stage.
- Label collisions around the velocity triangle (f3), the free body (f5) and the stress cube (f11) need the collision nudge of §5.3 and a real look at 390 px.
- The page is copy-heavy (about 110 KB of learner text). Keep data as compact literals and generate repeated markup in code to stay under 600 KB.
- Pyodide may be blocked by the host's fetch rules even though its script URL is allowed. It is strictly optional; test early and keep the preview path flawless.
- Real-engine figures and the certification paragraph numbers must be checked against primary sources before publishing (§2, B4).
