# Module K design spec: "Be the FADEC"

Controls, sensors & engine systems. Folder `modules/10-controls-sensors-systems`. Deliverable: one self-contained `index.html` plus the `exercises/` folder described in §8.

This spec is written for an engineer who has not seen the rest of the project. Everything you need is here. Where the spec says "home page" it means `knowledge-tree/index.html` (a three.js night-stage engine tour called "One Breath") and its spec `design/spec.md`. If you can open them, reuse their CSS tokens, chrome components and engine-building code verbatim; if you cannot, §3 and §4 repeat what you need.

Words used throughout:

- **Stage**: the full-screen 3D world (always dark).
- **Rail**: the flight-profile strip along the bottom of the stage. It is navigation, progress and a chart at once.
- **Caption**: the teacher's few lines over the stage for the current stop.
- **Sheet**: the lesson surface (paper in light theme, graphite in dark) that floats over the stage.
- **Bench**: an interactive simulation card inside the sheet. It always drives the 3D world live.
- **Stop**: one of the 13 concepts, placed at a moment of one flight.
- **`world`**: the shared simulation state object that every bench writes and the 3D scene reads (§5).

Priority tags: **P0** must ship, **P1** should ship, **P2** stretch. §11 lists what to cut first.

Numbers verified by a quick numerical run while writing this spec are marked **[checked]**. Numbers I am not certain of are marked **[verify]** and listed again in §10.3; word those cautiously ("about", "on engines of this class").

---

## 0. The quality gate, applied to this module

The owner's standing rule: anything below a world-class, highly interactive, fully immersive learning experience gets rebuilt. Read each line as a test you will be judged on.

| Gate | How this module passes |
|---|---|
| 1. Teaches in 30 s | First screen: an idling engine and one thrust lever. The learner slams it. The lever jumps; the fuel refuses to. In one gesture they learn that the lever is a request, not a tap (§2.4). |
| 2. Do, not read | Every stop has a bench with something to drag, break, predict or fly, with instant feedback, and the engine in 3D reacts to it. |
| 3. Next step obvious | One orange primary button per state. The rail shows where you are in the flight. Every sheet ends with "Next: ...". |
| 4. 14-year-old and PhD | Every stop opens with an everyday hook in serif italic and a hands-on bench; the maths and the research view are one tap deeper; a depth filter (Beginner to PhD) controls how much unfolds. |
| 5. Beautiful and calm | Same tokens, type and night-stage art direction as the home page. Two new hues only (fuel, electrical signal), used strictly. |
| 6. Phone | Designed at 390 x 760 first: stage on top, sheet below with three detents, 44 px targets, 14 px minimum type. |
| 7. Seen | §9.6 lists the screenshots to take and check. |
| 8. Immersive | The engine fills the screen; lessons float over it; every slider moves real 3D parts (vanes turn, fuel streams thicken, the spool hunts, a channel goes dark). |
| 9. Proud | If a bench feels like a form with a chart, rebuild it until the engine itself is the feedback. |

---

## 1. The big idea

### 1.1 One sentence

**"The pilot moves one lever. You do everything else. Be the engine's brain for one flight."**

The learner is the FADEC (Full Authority Digital Engine Control: the computer bolted to the engine that decides, about 50 times a second, how much fuel to burn). The module is one flight of one engine, gate to gate. Each of the 13 concepts is the thing the brain has to do at that moment of the flight: wake up and feel (sensors), prime the heart (fuel system), start, hold idle (feedback), take off without choking the compressor (limiters), survive a bird and a broken wire (redundancy), feed the cabin (bleed), fly through ice, listen to a damaged fan (vibration), justify why anyone should trust it (certified software), and finally carry a model of itself in its head (model-based control).

### 1.2 Why this is the right through-line

- **It gives a boring subject a point of view.** "Engine systems" is usually a list of boxes. From inside the brain, every box becomes "what do I need right now, and what happens if I get it wrong?".
- **Flight order happens to be learning order.** The five Intermediate concepts all happen on the ground (power-up, fuel, start, idle, taxi). The five Advanced ones happen in take-off and climb. The two Graduate ones in cruise and descent. The PhD one after shutdown. Prerequisites in `tree.json` are respected (table in §1.3).
- **Consequences carry forward.** The bird at 1,500 ft that fails a sensor (k3) also nicks a fan blade; at cruise that nick is the vibration the learner hunts (k7); after shutdown it is the efficiency loss the estimator finds (k10). One story, not 13 demos.
- **It sits beside the home page.** Home: "follow one breath of air through the engine" (space). This module: "follow one flight through the brain" (time). Same stage, same engine, new axis.

### 1.3 The flight plan (stop order)

Our engine is called **"our engine"** in copy: a two-shaft high-bypass turbofan of about 120 kN take-off thrust, the size that hangs under a Boeing 737 or Airbus A320 (CFM56-7B / LEAP-1A class). All its numbers are typical values, written with "about".

| # | Flight clock | Moment | Concept (id) | Level | Needs first | One-line job |
|---|---|---|---|---|---|---|
| 1 | -14:00 | Power-up at the gate | Engine sensors (k6) | Intermediate | f1 | "Wake up. What can you feel?" |
| 2 | -12:00 | Fuel on | Fuel system (k4) | Intermediate | a2 | "Meter 1 kg/s to within 1%." |
| 3 | -10:00 | Engine start | Starting, ignition & accessories (k8) | Intermediate | k4 | "Spin it, then light it, in that order." |
| 4 | -08:00 | Ground idle | Control theory (k1) | Intermediate | f4 | "Hold 60% without hunting." |
| 5 | -05:00 | Taxi | Instrumentation lab (k13) | Intermediate | k6, f9 | "Build a nerve of your own." |
| 6 | 00:00 | Take-off | Engine control laws & limiters (k2) | Advanced | k1, c4 | "Give everything, but not faster than the compressor can take." |
| 7 | 00:20 | Rotation | Variable geometry & actuators (k5) | Advanced | k4, m4 | "Re-shape the compressor as it speeds up." |
| 8 | 01:10 | Bird, 1,500 ft | FADEC architecture (k3) | Advanced | k2 | "A sensor is lying. Decide which." |
| 9 | 06:00 | Climb | Bleed & electrical power extraction (k9) | Advanced | k8 | "The aircraft wants its cut." |
| 10 | 11:00 | Cloud, FL180 | Anti-ice & environmental systems (k12) | Advanced | k9 | "Ice. Spend heat before it costs you a fan blade." |
| 11 | 42:00 | Cruise, FL370 | Vibration & oil debris monitoring (k7) | Graduate | k6, s6 | "Listen. Something is out of balance." |
| 12 | 1:38:00 | Descent | Certified software & hardware (k11) | Graduate | k3 | "Why should 180 people trust your code?" |
| 13 | 2:05:00 and 5,000 flights later | Shutdown | Model-based & robust control (k10) | PhD / research | k2, f3 | "Know yourself: carry a model of the engine in your head." |

Cross-module prerequisite names (for link text): f1 "Algebra, trigonometry & units"; f3 "Vectors & linear algebra"; f4 "Ordinary differential equations"; f9 "Scientific programming in Python"; a2 "Anatomy of a gas turbine"; c4 "Specific thrust & TSFC"; m4 "Compressor maps, stall & surge"; s6 "Rotordynamics". Link each as `../../knowledge-tree/index.html#c=<id>` (the home page reads `c=` from the hash).

### 1.4 The teacher

First person, as the FADEC, speaking to the learner who is about to take over: "I'm the grey box on the fan case. Today you're me." Warm, quick, a little proud of the job. Short sentences. Plain words. "You" and "we". Every term gets a one-line meaning the first time. Serif italic is used only for the everyday analogy ("Think of it like...").

---

## 2. Page architecture and states

### 2.1 State model

```
S = {
  stage: 'intro' | 'overview' | 'stop' | 'finish',
  stop: 0..12 | null,            // index into the flight plan
  sheet: 'closed' | 'peek' | 'half' | 'full' | 'docked',   // see 2.3
  part: 'hook'|'intuition'|'engine'|'maths'|'try'|'deeper'|'check',
  depth: 1..5,                   // Beginner..PhD filter
  view: '3d' | 'schematic',      // schematic is also the no-WebGL fallback
  search: bool, theme: 'auto'|'light'|'dark', rm: bool (reduced motion)
}
```

URL hash mirrors state so every view is linkable: `#k=k2&part=try&depth=3`. Read switches from `location.search`, then `location.hash`.

### 2.2 Layout classes (same as the home page)

Chosen from viewport width W: `phone` W < 600 (design at 390 x 760); `pane` 600 <= W < 1100 (820 x 900); `wide` W >= 1100 (1280 x 800). `html, body { height:100%; overflow:hidden }`; use `100dvh` with a `100vh` fallback. Only the sheet scrolls.

**Safe rectangle.** For every state compute `safe = {x,y,w,h}`: the part of the viewport not covered by chrome. The camera fits its subject to it (§4.3). Recompute on resize, on sheet detent change and on caption height change; re-fit with a 400 ms ease.

### 2.3 How stage and sheet coexist

The rule: **the engine never leaves the screen while you learn, except when you choose full-screen reading.**

**`wide` (1280).**
- Stage is full-bleed.
- Sheet is **docked right**: width `min(580px, 45vw)`, full height, radius 20 0 0 20, shadow `-24px 0 64px rgba(0,0,0,.35)`. It is a non-modal `complementary` region. The safe rectangle becomes x 24 .. W - sheetW - 24, y 56 .. H - 116, and the camera re-fits so the focused part sits in the left half.
- A 44 px collapse handle on the sheet's left edge (chevron) slides it away (state `closed`); the caption column (400 px, left, text over a side scrim, no box) returns with the hook and the primary button.
- While the sheet is docked, the caption column is hidden; the sheet's own first block is the hook.

**`pane` and `phone`.** The sheet is a bottom sheet with three detents, dragged by a 44 px tall handle (also operable by tapping the handle or pressing Enter/Space on it; arrow up/down change detent):
- `peek`: sheet shows only the caption block (eyebrow, title, hook, primary button), height = content (about 200 to 240 px). Stage fills the rest. This is the default on arriving at a stop.
- `half`: sheet top at 44% of the viewport height (phone: stage keeps the top 44% = about 334 px at 760; pane: top 46%). The stage stays live above. This is the default after pressing the primary button, and where benches are used: you drag a slider in the sheet with your thumb and watch the engine above it.
- `full`: sheet top at 52 px (under the top bar). Stage rendering pauses. For long reading (maths, go deeper).
- When a bench control is being dragged at `full`, do nothing special. At `half`, the bench in view gets `position: sticky; top: 0` for its canvas so the plot stays visible while its controls are used (P1).

The safe rectangle at `peek`/`half` is x 8 (pane 24), y 52 .. sheet top - 8. Camera poses have portrait variants (§4.3).

**Chrome rules carried over from the home page.** No panels or glass boxes on the stage layer at `pane`/`wide` (captions are text over a gradient scrim). Exactly one filled orange element per state (the primary button). Blur only on small controls. The sheet is the only solid surface.

### 2.4 First screen (state `intro`) - must teach in 30 seconds

Scene: the whole engine on the night stage, overview pose, idling: fan turning slowly, a dim orange glow in the core, a thin fuel stream (chartreuse) running from the pump to the combustor, the FADEC box on the fan case pulsing gently. Three seconds of slow settle, then:

- Top bar (56 px, phone 52): left, a back link "Knowledge tree" with a left-arrow icon and the engine mark, linking to `../../knowledge-tree/index.html`; centre-left (wide only) the module name "Controls, sensors & systems"; right: search icon button, depth pill ("Depth: Intermediate"), progress pill (ring + "0/13"), schematic/3D toggle icon.
- A **thrust lever** at the right edge (wide/pane: vertical, track 6 x 200 px, thumb 28 x 44 px; phone: horizontal slider inside the caption sheet, full width, 44 px tall). Detent ticks: Idle, Climb, Take-off. It pulses once (a 2 px accent ring that fades, no looping).
- Four **readouts** (no panel; mono numerals over the scrim; wide: a row above the rail on the left; phone: a 2 x 2 grid in the caption sheet): `N1 20 %` (fan speed), `N2 60 %` (core speed), `EGT 420 °C`, `Fuel 0.11 kg/s`. Each has its label under the value. First mention of each gets a dotted underline that opens a one-line meaning.
- **The tape** (P1): a 12 s rolling strip chart, 240 x 72 px (phone: full width x 64), hairlines only, no box: lever position (dashed `--ink-2`), fuel (fuel hue), N1 (ink).
- Caption:
  - Eyebrow: `MODULE 11 OF 13 · CONTROLS, SENSORS & SYSTEMS`
  - H1: **Slam the lever. See what I do with it.**
  - Body: "The engine is idling. Push the thrust lever to Take-off as fast as you like."
  - No primary button yet; the lever is the action. A text link under it: "Skip to the flight plan".

When the learner slams the lever (any move of more than 50% in under 0.5 s; a slower push still works, the copy adapts):

1. The lever is at Take-off instantly. On the tape the dashed line is a vertical step.
2. Fuel does **not** step. It rises along the acceleration schedule (§5.2): a visible curve, capped. The fuel stream in 3D thickens gradually. N2 winds up, then N1; the core glow brightens; about 7 s later N1 reaches 95% **[checked: 7.0 s with schedule factor 1.38]**.
3. During the acceleration a small mono annunciator near the readouts shows `ACCEL LIMIT`, then `N1 HOLD`.
4. Caption swaps (250 ms cross-fade) to:
   - H1: **You asked for everything now. I took seven seconds.**
   - Analogy (serif italic): *Think of it like a good waiter with a full tray. You shout "hurry", he walks fast, but he never runs. Running spills everything.*
   - Body: "If I had obeyed you and dumped all the fuel in at once, the compressor would have choked and coughed fire out of the front. That's called a surge. Your lever isn't a tap. It's a request. I'm the computer that decides how to grant it, 50 times a second. I'm the FADEC. Today, you're me."
   - Primary button: **Start the flight ->** (goes to stop 1). Text link: "Do that again without the limiter" (runs the same slam with the limiter off: a flash and reversed ribbons in the compressor, a bang-shaped spike on the tape, EGT jumps, N2 stalls, annunciator `SURGE`; caption line: "That's what I prevent. We'll come back to it at take-off." Then the primary button again.)

If the learner does nothing for 8 s, the lever demonstrates itself once ("Like this.") and returns to idle. Under reduced motion the tape still draws (it is data), the camera does not move, the surge flash is a static 1-frame highlight.

Returning visitors (`jet-k10` has `introSeen`) land on `overview` with the caption "Welcome back. You were at **{stop title}**." and primary button **Continue the flight ->**.

### 2.5 The rail (bottom of the stage)

Height 92 px (phone 76). It draws the **flight profile**: a 1.5 px hairline of altitude against time (flat at the gate, steep climb, cruise plateau, descent, flat), not to scale in time: each stop gets equal spacing so nodes never crowd. 13 nodes sit on the line.

- Node: 12 px ring; visited = filled `--ink`; current = 16 px filled `--accent` with a 2 px halo; learned (ticked) = filled with a tick. Hit area 44 x 44 minimum.
- Under each node (wide/pane): a 14 px mono flight clock ("00:00") and, for the current and hovered node, the short stop name in 14 px / 600 ("Take-off"). Never show more than three names at once (current, hovered, next).
- Under the line, four brackets with 14 px eyebrow labels mark the level legs: INTERMEDIATE (stops 1 to 5), ADVANCED (6 to 10), GRADUATE (11 to 12), PHD (13). Stops above the chosen depth are drawn at 40% opacity with a small "deeper" dot, still visitable.
- A tiny aircraft glyph (10 px, inline SVG) rides the line at the current stop and slides along it during a stop change (1,100 ms; cross-fade under reduced motion).
- `phone`: the rail is a horizontal scroll-snap strip, 56 px pitch, auto-centred on the current stop; clocks hidden except current; left and right chevron buttons (44 x 44) at the ends.
- Keyboard: the rail is a `tablist`-like toolbar: Left/Right move, Enter opens, Home/End jump.

### 2.6 A stop (state `stop`)

Arriving at a stop: the camera flies to the stop's pose (1,100 ms), the 3D world switches to that stop's "world preset" (§4.6: what is ghosted, what glows, what flows), the rail node lights, and the caption shows:

- Eyebrow: `STOP 6 OF 13 · 00:00 TAKE-OFF · ADVANCED`
- H1: the stop's flight line (e.g. "Take-off. Give everything, but not faster than the compressor can take.")
- Hook in serif italic (1 to 2 sentences).
- Primary button: **Take the controls ->** (opens the sheet at the "Intuition" part with the bench in view: `docked` on wide, `half` on pane/phone).
- Secondary text links: "Previous", "Next stop".

### 2.7 The sheet (the lesson)

Sticky header (56 px): back chevron (wide: collapses the sheet; phone/pane: steps the detent down), breadcrumb `Flight / 6 · Control laws & limiters`, level pill (five-dot depth meter + name), a **tick button** ("Mark learned", outlined; becomes filled tick + "Learned"), close/engine button.

Under it a **sticky chip row** (the "sticky row of section links" the style guide requires), 48 px tall, horizontally scrollable on phone, 44 px tall chips: `Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check yourself`. The chip of the part in view is underlined with a 2 px accent bar (scroll-spy). A thin progress hairline under the row fills as the learner scrolls.

Content column: max-width 680 (docked: sheet width - 48), padding 24 (phone 16). Body 17/26 on the sheet. One idea per block, blocks separated by 32 px.

The seven parts, always in this order, each a `<section>` with an eyebrow label and the level it is tagged with:

| Part | Tagged level | What it contains |
|---|---|---|
| 1 Hook | Beginner | Serif-italic everyday hook, a "Surprise" line (the contrary clue) set in a tile with a small lightbulb icon and the label "It's the opposite of what you'd think". |
| 2 Intuition | Beginner | The idea in words (3 to 6 short paragraphs) and the stop's main **bench**, first in its simplest mode. No equations. |
| 3 In the engine | Intermediate | Where it lives: 3 to 6 tappable part chips ("Show me: metering valve"). Tapping one flies the camera to that part, pulses it in accent orange, and draws one leader line with its name. Real-engine facts with "about". |
| 4 The maths | the concept's own level | Derivation in steps; each step has a sentence before and after saying what it means. A **worked example** card with real numbers. Equations are HTML/CSS (no MathJax; see §9.1). |
| 5 Try it | concept level; has a "Basic" and a "Challenge" tier | Goal-based tasks on the bench with success criteria and instant feedback. Completing one stores `tried[k]`. |
| 6 Go deeper | Graduate or PhD | The research-level view, real incidents, standards, books and papers. Folded by default below depth 4. |
| 7 Check yourself | mixed | 3 to 5 questions. Each wrong option has its own explanation. Score stored. |

**Depth filter.** A 5-segment control in a popover from the top-bar depth pill: Beginner, Intermediate, Advanced, Graduate, PhD. Caption under it changes: "Hooks, pictures and hands-on only." / "Plus how it's built and the first equations." / "Plus the full maths." / "Plus design practice and standards." / "Everything, including open research questions." Default: from the home page profile if present (`jet-tree-prof`: `new` -> 2, `student` -> 4, `researcher` -> 5), else 2. Effect: parts and blocks tagged above the chosen depth render collapsed as a single 56 px row: "The maths · Advanced · Show" (tapping opens just that one). Nothing is ever removed, only folded. All 13 stops stay visitable at every depth: at Beginner the learner still flies the whole flight through hooks, intuition and the basic bench.

**End of sheet.** A "What you can now do" line (one sentence, the applied skill), the tick button again, then a large next card: eyebrow `NEXT · 00:20 ROTATION`, the next stop's title and hook, primary button **Next stop ->**, and a text link "Back to the flight map".

**Nudge.** When the learner has finished a Try-it task and scored at least 2 right in the quiz, a toast-free inline line appears by the tick button: "You've done the work. Tick it off?".

### 2.8 Overview (state `overview`)

Whole engine, free orbit (drag), zoom (wheel, pinch), thrust lever live. Caption: H1 "One flight. Thirteen decisions." Body: "Pick up where you left off, or tap any moment of the flight." Primary: **Continue the flight ->** or **Start the flight ->**. Tapping a glowing system node on the engine (FADEC box, fuel pump, a sensor, the starter, the inlet lip, the vane rings) goes to the matching stop. Tapping the rail does the same. A second way in (style guide "two ways in"): a text link "See all 13 as a list" opens the sheet at a **flight list**: 13 rows (72 px): clock, name, one-line job, level pill, tick state.

### 2.9 Finish (state `finish`)

After stop 13's next button: camera pulls back to overview, engine spools down, glow fades, fuel stream stops, FADEC pulse slows to a heartbeat. Caption: H1 "Shutdown. You flew it." Body: "You sensed, metered, lit, held, limited, voted, bled, heated, listened, proved and predicted. That's the whole nervous system of a jet engine." A row of three stats in mono: "{n}/13 learned · {q}% on checks · best take-off {t} s". Primary: **Open the hands-on exercises ->** (scrolls the sheet to the exercises list, §8). Links: "Next module: Testing, certification & MRO" (`../11-testing-certification-mro/`), "Back to the knowledge tree".

### 2.10 Search

Search icon opens a panel (wide: 420 px popover under the bar; phone/pane: full-width sheet from the top, 420 ms). Index: the 13 stop names, summaries, analogies, every part heading, and the glossary (§7.2). Forgiving: lower-case, strip punctuation, match all query tokens as prefixes of any word; if nothing, try with one edit distance on tokens of 5 letters or more. Results (max 8): title, where it is ("Take-off · The maths"), one line of context. Enter opens at that part. Nothing found: "Nothing for '{q}'. Try a part name like 'pump', or an abbreviation like 'EGT'. I know {n} terms." Abbreviation hits show the glossary meaning inline.

### 2.11 Progress and storage

- Shared with the home page: `localStorage['jet-tree-learned']` is a JSON array of concept ids. Read it; when the learner ticks or unticks a stop, add or remove only that `k` id and write the array back (never drop other modules' ids).
- Module-own: `localStorage['jet-k10'] = { v:1, introSeen, stop, depth, tried:{k1:['basic','challenge']}, quiz:{k1:[1,0,1]}, best:{slam:7.0, start:612, ...}, tier }`.
- Wrap every access in try/catch; if storage is unavailable show once, in the progress popover: "Your browser isn't saving progress here, but everything still works."

### 2.12 Themes

The stage is always night. The sheet follows `prefers-color-scheme`, with `?theme=light|dark` and a toggle in the progress popover (Auto / Light / Dark). **Benches are night insets in both themes** (background `--stage`, radius 16, 1 px `--s-line` border): they read as windows onto the stage and need only one chart palette.

### 2.13 Reduced motion

Under `prefers-reduced-motion: reduce` (or `?rm=1`): no camera flights (200 ms cross-fade through `--stage`), rotors still, flow dashes static, no grain. Simulations still run and plots still draw (they are data, not decoration), but 3D reactions are rendered as state changes, not animation (vane angle jumps, stream thickness jumps). The canvas renders on demand. A "Play motion" toggle (play icon) appears with the stage controls.

### 2.14 No-WebGL fallback and the schematic view

If `window.THREE` is missing after 6 s, WebGL context creation fails, or `?nogl=1`: the stage shows the **schematic** (§4.8), an SVG systems diagram of the same engine driven by the same `world` state: flows animate as moving dashes, valves rotate, the FADEC channels light, values print beside sensors. Everything else (rail, caption, sheet, benches) is identical. A one-line note sits in the caption the first time: "Showing the flat diagram because 3D isn't available on this device."

The schematic is also a deliberate second view when WebGL works: a toggle icon button ("Schematic" / "3D") swaps them with a 250 ms cross-fade. Engineers reason about systems on schematics, so this is a teaching feature, not just a backup.

### 2.15 Edge states

- Fonts fail: stacks fall back to system fonts; nothing depends on glyph widths.
- CDN fails: fallback as in 2.14.
- Tab hidden: render loop and all simulations pause (`visibilitychange`).
- Very short viewport (H < 560): the rail collapses to 48 px (nodes only).
- Deep link to an unknown id: go to overview, caption "I couldn't find that stop. Here's the whole flight."

---

## 3. Visual system (extends the home page; do not redesign)

### 3.1 Tokens (copy exactly)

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
  /* module K additions */
  --fuel:#c9f24b;          /* fuel in pipes, fuel traces */
  --sig-a:#b58cff;         /* electrical signal, channel A (solid) */
  --sig-b:#ff8fcf;         /* electrical signal, channel B (dashed) */
  --oil:#c9963a;           /* oil (the home page's amber enamel) */
}
/* dark sheet */
@media (prefers-color-scheme:dark){:root{--sheet:#14171c;--surface:#1c2027;--tile:#242932;--s-ink:#f4f1ea;--s-ink-2:#a9aeb8;--s-ink-3:#8a909b;--s-line:#2b3038;--s-accent-text:#ff7a3d;--s-focus:#f4f1ea}}
```
plus `html.theme-light` / `html.theme-dark` overrides with the same values.

Fonts: one request, `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap`.

### 3.2 Colour language (the whole module)

| Meaning | Colour | Form (so colour is never the only cue) |
|---|---|---|
| Cold air | `#3f9cff` | thin ribbons |
| Hot gas | temperature ramp: 15 °C `#3f9cff`, 250 `#8fd0ff`, 600 `#ffd9a0`, 970 `#ff9a3c`, 1,300 `#ff4f00`, 1,600 `#fff1d6` | ribbons, emissive metal, bloom |
| Metal | warm greys (`#8f969e` titanium, `#7c838b` steel, `#6e6a66` nickel) | solid |
| **Fuel** | `--fuel` `#c9f24b` | glass pipes with dashes moving inside; thickness and dash speed scale with flow |
| **Electrical signal, channel A** | `--sig-a` `#b58cff` | hair-thin harness lines with small pulses travelling towards the FADEC; solid |
| **Electrical signal, channel B** | `--sig-b` `#ff8fcf` | same, dashed |
| Oil | `--oil` `#c9963a` | pipes, slower dashes |
| Bleed air | the ramp at the bleed temperature (pale gold at about 300 to 500 °C) | ducts with soft ribbons |
| Selected / act here / limit / fault attention | `--accent` `#ff4f00` | ring, pulse, dashed limit lines |
| Failed or invalid | 40% opacity grey with a diagonal hatch, plus the word (`FAIL`, `INVALID`) | never red-only |

Rules: fuel and signal hues appear only on fuel and signals. They are never used for buttons, text or decoration. Charts use the same hues for the same things (fuel flow trace is always `--fuel`; a commanded value is always dashed; a limit is always dashed accent).

### 3.3 Type

| Style | Size / line (px) | Weight / family |
|---|---|---|
| H1 stage | 30/34 (phone 24/28) | 600 Inter Tight, -0.01em |
| H1 sheet | 28/32 (phone 24/28) | 600 |
| H2 | 20/26 | 600 |
| Body stage | 16/24 | 400, max 62 characters per line |
| Body sheet | 17/26 | 400 |
| Small | 14/20 | 400/500 (the minimum anywhere, including canvas text, axis labels and tooltips) |
| Eyebrow | 14/16 | 600, uppercase, 0.08em |
| Analogy / hook | 22/30 on sheet, 19/26 on stage | Instrument Serif italic (used for nothing else) |
| Readout value | 34/36 (phone 26/28) | JetBrains Mono 500, tabular-nums; unit 16 px Inter Tight 500 `--ink-2` |
| Mono small | 14/16 | JetBrains Mono 500 |
| Equation | 18/28 | JetBrains Mono 500 for symbols and numbers, Inter Tight for words |

Canvas text must use the same families (wait for `document.fonts.ready` before first draw, then redraw).

### 3.4 Space, radius, components

Spacing 4, 8, 12, 16, 24, 32, 48. Radii: buttons/pills 999, icon buttons 12, cards 16, sheet 20, tiles 10. Stage controls: background `--ctl`, 1 px `--line`, `backdrop-filter: blur(10px)`.

| Component | Spec |
|---|---|
| Primary button | h 48, padding 0 22, radius 999, `--accent` bg, `--on-accent` text, chevron after label; hover `--accent-hover`; active scale .98. One per state. |
| Outlined button | h 44, 1 px `--line`/`--s-line`, transparent |
| Text link | `--accent-text` (stage) / `--s-accent-text` (sheet), 44 px hit height, underline on hover/focus |
| Icon button | 44 x 44, radius 12 |
| Slider | track 6 px, thumb 28 x 28 (hit 44 x 44), value in mono at the right, label at the left, both 14 px+. Full keyboard: arrows = 1 step, PageUp/Down = 10 steps, Home/End. `<input type=range>` restyled, with `aria-valuetext` including units. |
| Segmented control | h 44, radius 12, selected segment `--surface` on `--tile` (sheet) or `--ink` text on `--ctl` (bench) |
| Toggle | 52 x 32 switch, label left, state word right ("On"/"Off") |
| Bench card | night inset, radius 16, padding 16; title row (H2 in `--ink`, a 44 px "Reset" icon button, a "?" icon button that opens a 3-line "how to use"); canvas; controls below; one **feedback line** (14 px+, `aria-live="polite"`) that states what just happened in words. |
| Surprise tile | `--tile` bg, radius 10, lightbulb icon, label "It's the opposite of what you'd think" (14/16, 600), text 17/26 |
| Worked example card | `--surface`, 1 px `--s-line`, radius 16, eyebrow "WORKED EXAMPLE · REAL NUMBERS", steps as a numbered list with the arithmetic in mono |
| Quiz question | `fieldset`; options are 56 px min-height rows (radio); on choose: the row shows a tick or a cross icon plus the word "Right" / "Not quite", and that option's explanation unfolds below; the learner may try again; first answer is what is scored |
| Glossary term | dotted underline; tap/focus opens a popover (max 300 px) with the term, expansion and one-line meaning |
| Leader line | 1 px `#f4f1ea8c` polyline from a part to its name (mono 14 px), ending in a 6 px ring. At most 3 on screen in this module (the home page allows 1; systems need a few). |

Icons: inline SVG, 24 x 24, 1.75 px stroke, round caps, `currentColor`. Needed: search, chevrons, arrow-left, close, tick, cross, lightbulb, reset, play, pause, help, schematic (three connected boxes), cube (3D), engine mark, thermometer, plus the module glyph K (a chip with pins). No emoji anywhere.

### 3.5 Chart style (all canvases)

- Background transparent on the night inset. Axes: 1 px `--line`; 3 to 5 tick labels per axis in mono 14 px `--ink-2`; axis title 14 px Inter Tight `--ink-2` with units, e.g. "N2 (% of full speed)". No grid except optional 1 px `#f4f1ea14` horizontal lines.
- Series: 2 px lines. Commanded/target = dashed `--ink-2`. Measured/actual = `--ink`. Fuel = `--fuel`. Temperature = `#ff9a3c`. Limits = 1.5 px dashed `--accent` with a mono label at the right end ("EGT limit 950"). Forbidden regions (surge, flame-out) = 12% accent fill with a diagonal hatch and a text label inside.
- Direct labels at line ends, never a legend box.
- A draggable handle on a chart is a 14 px ring (`--ink` 2 px, filled `--stage`), 44 px hit area, accent when focused/dragged; it must also be keyboard-operable (Tab to it, arrows move it, value announced).
- Device-pixel-ratio aware (`canvas.width = cssW * dpr`). Redraw on resize via ResizeObserver.
- Every chart has a text alternative: the feedback line states the result, and the canvas has `role="img"` with an `aria-label` updated at the end of each run ("Step response: overshoot 12%, settled in 1.4 s").

### 3.6 Motion

Camera flight 1,100 ms between stops, 1,400 ms to/from overview, ease in-out cubic. Sheet 420 ms `--ease-out`. Caption swap 250 ms. Readout count 600 ms ease-out (but live simulation values update every frame without tweening). Motion carries meaning: the camera moves only to the part being discussed. No decorative loops in the UI.

---

## 4. The 3D world

### 4.1 Libraries and architecture

Load, deferred, in this order from `https://cdn.jsdelivr.net/npm/three@0.147.0/` (identical to the home page):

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
Each `<script>` has `onerror="window.__jetCdnFail=1"`. Start on `DOMContentLoaded`; run the fallback if `window.THREE` is missing after 6 s. No other libraries: tweens, springs, FFT, matrix maths, search and routing are hand-written.

Architecture rule (from the home page): all geometry, scene-graph, camera, layout and picking code must run without a `WebGLRenderer`, so it can be tested headless. Only the renderer, PMREM, composer and shaders sit behind the WebGL check. **Simulations never depend on the renderer**: they run on `world` (§5) and are unit-testable from the console.

### 4.2 Coordinates

Same as the home page. Engine axis along X, air flows -X to +X. Inlet lip x = -5.0, plug tip x = +4.5. Y up. Default camera on the +Z side. 1 unit is about 0.75 m. Fan tip radius 2.0. Angle **phi** around the axis is measured from +Y towards +Z: a point at radius r is `(x, r cos phi, r sin phi)`; phi = 90° faces the camera, phi = 180° is the bottom.

### 4.3 Camera

`PerspectiveCamera`, vertical fov 30°, near 0.1, far 200. A pose is `{target, az, el, fitW, fitH}`:

```
dir  = ( -sin(az) cos(el),  sin(el),  cos(az) cos(el) )
pos  = target + dist * dir
dist = max( fitH * H / (2 * safe.h * tan 15°),  fitW * H / (2 * safe.w * tan 15°) )
camera.setViewOffset(W, H, W/2 - (safe.x + safe.w/2), H/2 - (safe.y + safe.h/2), W, H)
```
Flights interpolate target linearly and az, el, log(dist) with one eased parameter. OrbitControls (damped, no pan, zoom limits 0.6x to 2.2x of the pose distance, polar angle clamped to keep the floor below) is disabled during flights and re-synced after. A "Reset view" icon button appears when the camera is off the home pose.

**Poses** (degrees; engine units). "Portrait" variants apply when `safe.w / safe.h < 1.1`.

| Stop | Subject | target (x,y,z) | az | el | fitW x fitH | portrait: az, fit |
|---|---|---|---|---|---|---|
| Intro / overview | whole engine | (-0.25, 0, 0) | 22 | 8 | 10.4 x 5.2 | target (-0.6,0,0), az 64, 7.6 x 5.2 |
| 1 k6 Sensors | whole engine, ghosted, all sensor nodes lit | (-0.4, 0, 0) | 14 | 10 | 9.6 x 4.6 | az 58, 7.4 x 5.0 |
| 2 k4 Fuel | pump on the gearbox to the fuel ring at the combustor, lower camera side | (-0.8, -0.9, 1.0) | 10 | -4 | 5.2 x 3.4 | az 34, 4.0 x 3.8 |
| 3 k8 Start | starter, gearbox, radial shaft, igniters | (-1.0, -0.8, 1.0) | 20 | -7 | 5.0 x 3.4 | az 40, 3.8 x 3.8 |
| 4 k1 Idle | the loop: speed sensor, FADEC, metering valve, combustor, core spool | (-1.0, -0.2, 0.6) | 12 | 6 | 7.0 x 3.8 | az 50, 5.4 x 4.4 |
| 5 k13 Lab | the EGT probes at the turbine, close | (2.0, 0.9, 0.5) | -14 | 14 | 2.2 x 1.6 | az -30, 2.0 x 2.0 |
| 6 k2 Take-off | whole core in section, compressor to turbine | (-0.3, 0.3, 0) | 8 | 12 | 8.4 x 4.2 | az 52, 6.4 x 4.6 |
| 7 k5 Rotation | front of the HP compressor: vane rings and actuator | (-1.5, 0.75, 0.3) | 6 | 16 | 2.6 x 1.6 | az 20, 2.2 x 2.0 |
| 8 k3 Bird | FADEC box, opened | (-2.6, -1.25, 1.55) | 14 | -6 | 2.6 x 2.0 | az 26, 2.2 x 2.4 |
| 9 k9 Climb | bleed ducts over the compressor, generator on the gearbox | (-1.0, 0.5, 0.8) | 6 | 18 | 5.0 x 3.6 | az 30, 4.0 x 4.0 |
| 10 k12 Cloud | inlet lip in section with the hot-air duct inside | (-4.5, 0.9, 0.6) | 52 | 10 | 3.6 x 3.4 | az 62, 3.2 x 3.6 |
| 11 k7 Cruise | fan from the front quarter, accelerometer on the bearing housing | (-2.9, 0, 0) | 40 | 8 | 5.0 x 4.6 | az 60, 4.6 x 4.8 |
| 12 k11 Descent | very close on the FADEC circuit boards | (-2.6, -1.25, 1.55) | 20 | -2 | 1.6 x 1.2 | az 28, 1.4 x 1.6 |
| 13 k10 Shutdown | whole engine with its wireframe "twin" | (-0.25, 0, 0) | 22 | 12 | 11.0 x 5.6 | az 64, 8.0 x 5.6 |

"In the engine" part chips use sub-poses: the part's anchor as target, the stop's az/el, fit 1.4 x 1.0 (portrait 1.2 x 1.2).

### 4.4 The engine body (the stage set)

If you have the home page source, lift its engine: the profile table, lathe shells with thickness and a cut-away wedge, blade rows as instanced lofted blades, materials, lights, backdrop, floor, post-processing. Keep the wedge cut from phi = 0° to about 150° so the upper camera-side quarter is open. Use the home page's tier-low blade detail as this module's tier-medium (systems are the hero here, not blades).

If you do not have it, build this simplified body (all shells are `LatheGeometry`-style surfaces of revolution swept from phi = 150° round to 360° (the kept part), with cut faces closed by flat caps painted in enamel: blue `#3c6ea8` ahead of the HP compressor, amber `#c9963a` through the HP compressor, red `#c4472b` from the combustor to the nozzle):

| Shell | Profile points (x, r), outer line; wall thickness 0.04 unless noted |
|---|---|
| Nacelle outer | (-5.0,1.98) (-4.7,2.20) (-3.6,2.30) (-1.0,2.26) (0.6,1.84) |
| Inlet and fan case inner | (-5.0,1.98) (-4.8,1.90) (-4.2,1.93) (-3.4,2.00) (-1.9,2.00) (0.6,1.80) |
| Core cowl outer | (-2.3,1.02) (-1.0,1.22) (0.6,1.26) (2.6,1.05) (3.3,0.95) |
| Gas path outer (core) | (-3.0,0.98) (-2.1,0.90) (-1.9,0.92) (-0.15,0.70) (0.0,0.86) (0.9,0.86) (1.2,0.80) (2.9,1.12) (3.3,0.95) |
| Gas path inner (hub) | (-3.0,0.55) (-2.1,0.62) (-1.9,0.50) (-0.15,0.60) (0.0,0.58) (0.9,0.62) (1.2,0.60) (2.9,0.55) (3.3,0.42) (4.5,0.0) |
| Spinner | (-3.75,0.0) (-3.4,0.30) (-3.1,0.55) |

Rotors (simplified): fan, 18 wide swept blades from r 0.55 to 1.98 at x -3.3 to -2.95; booster 3 rows; HP compressor 9 rotor rows between x -1.85 and -0.2 with heights shrinking from 0.42 to 0.11; combustor liner (an annular box x 0.05 to 0.85, r 0.62 to 0.82, emissive); HP turbine 1 to 2 rows at x 0.95 to 1.2; LP turbine 4 to 5 rows at x 1.4 to 2.8 growing in height; plug cone. LP shaft radius 0.10 full length; HP shaft radius 0.22 from x -1.9 to 1.2. Stator rows between rotor rows as static instanced blades.

Materials (all `MeshStandardMaterial`, `scene.environment` from `PMREMGenerator.fromScene(new THREE.RoomEnvironment(), 0.04)`): nacelle paint `#e9e6df` (physical, clearcoat 0.6); polished lip `#dfe3e8` metal 1 rough 0.12; titanium `#8f969e` metal 1 rough 0.34; steel `#7c838b` rough 0.40; nickel `#6e6a66` rough 0.48; combustor liner `#3a2a22` emissive `#ff5a1f` x `2.6*glow`; HP turbine emissive `#ff3d00` x `0.9*glow`; FADEC body `#1d2126` metal 0.3 rough 0.55. `glow = 0.12 + 0.88 * power^2`, where `power` = `world.n1` mapped 0.2..1 to 0..1.

Stage: backdrop sphere (radius 60, BackSide, radial gradient `#262d38` to `#0c0f14`); floor plane at y = -2.9 with a soft contact-shadow texture; lights: key directional `#fff4e6` 2.2 at (-6,8,7), rim directional `#a9c8ff` 1.5 at (6,4,-8), hemisphere `#cfd8e6`/`#1a1410` 0.35, flame point light `#ff7a2e` `3.2*glow` inside the combustor. Post (tiers high/medium): RenderPass, UnrealBloomPass (strength 0.55, radius 0.65, threshold 0.92), final pass with ACES tone map, slight vignette, grain off under reduced motion. Tier low: no composer, `ACESFilmicToneMapping`.

Rotor spin: fan `spin1 = 0.6 + 7.4*world.n1` rad/s, core `spin2 = 2 + 14*world.n2` rad/s (stylised: real speeds would alias). Rotor groups rotate as whole objects (no per-instance updates).

Air ribbons: reuse the home page's ribbons if available (additive comet-streak shader, coloured by the temperature ramp along x). Otherwise 48 to 90 thin strips following the bypass and core paths, alpha comet moving downstream at `0.10 + 0.32*power`. They are drawn at 50% of home-page opacity in this module so fuel and signals read first.

### 4.5 The nervous system (what this module adds)

**Ghosting.** In every stop except overview, intro and finish, the nacelle cowls and core cowl are hidden and the fan case and core cases switch to a **ghost material**: `MeshPhysicalMaterial` colour `#aeb8c6`, opacity 0.10, transparent, depthWrite false, plus a fresnel rim (a second BackSide/FrontSide pass with a small custom shader: alpha = 0.35 * (1 - |n·v|)^2.5, colour `#cfd8e6`). The effect: a glass engine with its organs showing. Rotors stay solid. The switch cross-fades over 400 ms. Each stop's preset (§4.6) says which systems are bright and which are dimmed to 25%.

**Components.** Positions are anchors (x, r, phi°). Sizes in engine units. Build from boxes, cylinders, tori and `TubeGeometry` along Catmull-Rom curves; bevel nothing; give each a recognisable silhouette. All components are pickable and have a name, a one-line meaning (used by leader labels and screen-reader text) and a stop.

| Id | Name on label | Anchor (x, r, phi) | Shape | Notes |
|---|---|---|---|---|
| `eec` | FADEC (the brain) | (-2.6, 2.12, 129) | box 0.62 (axial) x 0.16 (radial) x 0.46, with 6 round connectors on its aft face, 4 cooling-fin ridges, on 4 short vibration mounts | lid splits and lifts 0.18 radially at stop 8 and 12 to reveal two circuit boards side by side with a 0.02 wall between them (board A tinted `--sig-a` traces, board B `--sig-b`), and a short bridge of 3 thin lines between them (the cross-channel link). A status light on the lid pulses at 1 Hz (`--ink`), faster during transients. |
| `agb` | Accessory gearbox | crescent under the fan case, x -2.45 to -1.55, r 2.06 to 2.34, phi 118 to 200 | extruded arc | everything below bolts to its aft face |
| `rds` | Radial drive shaft | from (-1.95, 0.45, 165) to (-1.95, 2.06, 165) | cylinder r 0.025, spinning about its own axis | "The core spool drives every accessory through this one thin shaft. The starter drives the core through it the other way." |
| `gen` | Generator | (-1.30, 2.20, 124) | cylinder r 0.19, length 0.50 along x, finned | electrical output cable (`--sig-a`, thicker 0.02) up to the pylon |
| `pump` | Fuel pump (two stages) | (-1.36, 2.20, 148) | cylinder r 0.15 length 0.30 (the spinning boost stage, a small impeller visible through a glass end) joined to a box 0.26 cube with two meshing gears visible through a glass face (12 teeth each, rotating at `2 + 14*n2` rad/s) | |
| `fohe` | Fuel-oil heat exchanger | (-0.95, 1.30, 150) on the core | box 0.34 x 0.16 x 0.22 with a banded (tube-bundle) texture | fuel passes through; oil pipe (`--oil`) loops in and out |
| `filter` | Fuel filter | (-1.10, 2.10, 158) | upright cylinder r 0.07, length 0.22, with a small bypass pipe around it | |
| `hmu` | Fuel metering unit | (-1.05, 2.20, 168) | box 0.36 x 0.26 x 0.30; glass side window showing (a) the metering valve: a sleeve with a sliding spool whose opening is a visible bright slot whose length is `world.fuel.fmv` and (b) the bypass valve as a spring-loaded piston | two torque-motor cans on top, each with a channel-A and a channel-B wire |
| `fm` | Fuel flow meter | (-0.60, 1.28, 152) | short cylinder r 0.06 length 0.16 with a tiny spinning turbine | |
| `sov` | Shut-off valve | (-0.40, 1.26, 152) | small box with a quarter-turn lever | |
| `manifold` | Fuel manifold | ring at x 0.10, r 0.98 | torus, tube r 0.018 | |
| `nozzles` | Fuel nozzles (20) | 20 stems from the ring inwards to r 0.80 at x 0.12 | instanced thin cylinders with a small cone spray (additive, `--fuel` fading to flame colour) inside the liner | sprays visible through the cut wedge |
| `starter` | Air starter | (-1.34, 2.20, 176) | cylinder r 0.15 length 0.40, a small radial-turbine wheel visible | air duct (tube r 0.07) from the pylon at (-0.9, 2.7, 10) down the camera side to the starter through `sav` (starter air valve, a butterfly disc in a short tube) |
| `pma` | FADEC's own generator | (-1.52, 2.20, 190) | disc r 0.09 length 0.10 | two wires (A and B) to `eec` |
| `ign` | Igniters (2) and exciter boxes (2) | plugs at (0.22, 0.90, 60) and (0.22, 0.90, 150); boxes at (-0.5, 1.30, 110/125) | plugs: thin cylinders through the case into the liner; boxes 0.16 x 0.08 x 0.12 | spark = a 3-frame additive star + point-light flash at the plug tip, about 2 per second while ignition is on |
| `vsv` | Variable vanes and their rings | 4 vane rows (inlet guide vanes + first 3 stators) at x -1.88, -1.66, -1.46, -1.28; a unison ring (torus tube r 0.012) around the case at each row, r = case + 0.06; short lever arms (instanced boxes) from each vane stem to its ring; actuator ram at (-1.6, 1.05, 100), a cylinder with a sliding rod linked to the rings by a bellcrank | the vanes of these rows are instanced blades whose instance matrices rotate about their radial axis by `world.vg.vsv` degrees (update matrices only when the angle changes by more than 0.2°); the rings rotate about X by `vsv * 0.4` degrees, the rod extends |
| `vbv` | Bleed doors (12) | ring at x -2.0, r 0.93, between booster and HP compressor | 12 small flaps hinged at their front edge, opening outward up to 40° by `world.vg.vbv` | when open, a blue ribbon puff leaks into the bypass |
| `bleed5`, `bleed9` | Bleed ports, stage 5 and stage 9 | (-1.05, 0.86, 40) and (-0.40, 0.76, 40) | elbows into a duct (tube r 0.06) rising to the pylon at (-0.6, 2.7, 6) through `prsov` (a valve) | filled with slow bleed ribbons coloured by the ramp at bleed temperature when flowing |
| `aiduct` | Anti-ice duct and valve | branches from the bleed duct, runs forward along the fan case at phi 40 to the lip, ending in a ring tube inside the lip's hollow nose (the "D-duct", visible in the cut face) | tube r 0.035, valve `aiv` | lip skin gets an emissive tint from the ramp at `world.ice.skinT` |
| `sT12` | Inlet temperature probe (T12) | (-3.7, 1.97, 60) | small pin | |
| `sN1` | Fan speed sensor (N1) | (-2.85, 0.60, 100), pointing at a toothed ring on the fan shaft | pin + toothed ring | the ring's teeth are real geometry (30 teeth) |
| `sT25` | Compressor inlet temperature (T25) | (-1.95, 0.95, 80) | pin | |
| `sPS3` | Compressor delivery pressure (PS3) | tap at (-0.10, 0.90, 95) with a thin tube (r 0.008) running forward and out to the `eec` (the sensor is inside the FADEC) | tube in `--ink-3` | |
| `sT3` | Compressor delivery temperature (T3) | (-0.12, 0.90, 70) | pin | |
| `sEGT` | Exhaust gas temperature probes (8) | ring at x 1.55, r from 0.84 into the gas path, every 45° | 8 pins joined by a harness ring | tips glow with the ramp at EGT |
| `sN2` | Core speed sensor (N2) | on `agb` at (-1.58, 2.2, 136) | pin | |
| `sVib1`, `sVib2` | Vibration pickups | (-2.9, 0.50, 20) on the front bearing housing; (2.95, 1.16, 0) on the rear frame | small cubes | |
| `chip` | Magnetic chip detector | (-1.70, 2.36, 196) under the gearbox | plug with a magnet tip; an oil scavenge pipe (`--oil`) passes it | |
| `oil` | Oil tank and pump | (-1.9, 2.2, 204) | box + short cylinder | far side; seen from low camera |
| `tla` | Thrust lever signal | a line pair entering from the pylon to `eec` | harness | pulses when the lever moves |

**Pipes with flow.** Each pipe is a `TubeGeometry` (8 radial segments) with a `ShaderMaterial`: a dark glass body (`#1b2027`, alpha 0.55) plus moving dashes: `alpha = smoothstep(.0,.15,f) * (1 - smoothstep(.5,.65,f))` where `f = fract(u * len / 0.12 - time * speed)`, colour by fluid. `speed` and an inner "fill" radius (0.4 to 1.0 of the tube) scale with that pipe's mass flow from `world`. Zero flow = no dashes, dim glass. Fuel pipes, in order: tank feed from the pylon -> `pump` boost stage -> `fohe` -> `filter` -> `pump` gear stage -> `hmu` -> `fm` -> `sov` -> `manifold` -> `nozzles`; plus the **bypass return** from `hmu` back to the gear-stage inlet (a visible loop whose dashes get busier as the metering valve closes), and thin **servo lines** from `hmu` to the `vsv` ram and to `vbv`.

**Harness.** Each sensor has two hair-thin lines (tube r 0.005, or `Line` at tier low) to the `eec`, one per channel, bundled along the case. Shader: base alpha 0.35 plus a bright pulse travelling towards the FADEC every `1/updateRate` (stylised to about 2 per second). Outputs (FADEC to `hmu` torque motors, to `vsv`/`vbv` servo valves, to `ign`, `sav`, `aiv`) pulse the other way. A failed line shows no pulses and drops to hatched grey. Stop 8 uses this heavily.

**The twin (stop 13).** `EdgesGeometry` (threshold 25°) of the main shells and rotor envelopes as `LineSegments` in `--sig-a` at 45% alpha, scaled 1.012 about the axis and offset (0, 0.02, 0): a wireframe copy breathing in step with the real engine. When the estimator's residual is non-zero, the twin visibly lags or leads in spin and its combustor glow differs; as the estimate converges they lock together.

**Other effects.** Surge: for 300 ms, core ribbons reverse direction ahead of the combustor, an additive orange flash fills the HP compressor annulus and pokes 0.6 units ahead of the booster, the camera gets a 2 px shake (none under reduced motion), fan spin dips. Flame-out: liner emissive falls to 0 over 400 ms, sprays continue as `--fuel` mist with no flame. Ice (stop 10): a white rough mesh shell grown on the lip by vertex displacement of a copy of the lip surface, thickness from `world.ice.thick`; cloud droplets as about 300 point sprites streaming in; shed ice as 3 to 5 tumbling chunks into the fan. Bird (stop 8): a brief soft streak into the fan at one o'clock, a one-frame flash; no gore. Unbalance (stop 11): a small accent dot on one fan blade root; the fan group's centre orbits by `world.vib.orbit` (exaggerated up to 0.03 units).

### 4.6 World presets per stop

| Stop | Bright | Dimmed (25%) | Hidden | Live 3D reactions to the bench |
|---|---|---|---|---|
| Intro, overview, finish | solid engine (cowls on, wedge cut), fuel stream, FADEC pulse | - | harness detail | lever drives everything |
| 1 k6 | all sensors, harness, `eec` | fuel, bleed, starter | cowls | selected sensor pulses; EGT probe tips recolour; toothed ring spins with pulses leaving `sN1` once per tooth (stylised) |
| 2 k4 | all fuel parts, bypass loop, `fohe` + oil loop | sensors, harness | cowls | valve slot length, dash speed and fill on each pipe, bypass loop activity, spray cone size, flame glow |
| 3 k8 | `starter`, air duct, `sav`, `rds`, `agb`, `ign`, fuel sprays | bleed, vsv | cowls | air ribbons in the starter duct; shaft and core spin from 0; sparks; light-off (flame blooms around the annulus from the two igniters over 1.5 s); EGT probe tips |
| 4 k1 | the loop only: `sN2`, its harness, `eec`, wire to `hmu`, fuel line to nozzles, flame, HP spool tinted `#ffb14a` | everything else | cowls | one bright pulse travels round the loop continuously; spool speed visibly hunts when the loop oscillates; fuel dashes surge and thin |
| 5 k13 | `sEGT` ring | rest | cowls | probe tips recolour; one probe can be "pulled" |
| 6 k2 | core in section, compressor, combustor, fuel, `sPS3`, `eec` | harness detail | cowls | surge flash, flame-out, glow, spin |
| 7 k5 | `vsv` rows, rings, ram, `vbv`, servo lines | fuel main line | cowls | vanes turn, rings rotate, doors open, stall cells (a patchy dark-orange flicker over the first rotor rows when stalled) |
| 8 k3 | `eec` opened, both boards, all harness in A/B hues, `hmu` torque motors | fuel | cowls | per-wire pulses stop/hatch on faults; the in-control board glows brighter; a tiny thrust wobble on channel switch |
| 9 k9 | `bleed5/9`, duct, `prsov`, `gen`, cable, `rds` | fuel, harness | cowls | bleed ribbons thicken with bleed flow; generator cable pulse rate with load; turbine glow rises with EGT |
| 10 k12 | inlet lip in section, `aiduct`, `aiv`, droplets | all core systems | fan cowl stays (lip is part of it), core cowl hidden | ice grows/melts, lip skin tint, shedding |
| 11 k7 | fan, `sVib1`, `sVib2`, `sN1`, `chip`, oil pipes | rest | cowls | fan orbit, unbalance dot, trim weight dot, chips collecting on the magnet |
| 12 k11 | `eec` boards close-up; code "traces" lighting line by line as tests run | rest | cowls | coverage lights |
| 13 k10 | whole engine + twin | systems at 40% | cowls on, wedge cut | twin locks to engine as the estimate converges |

### 4.7 Picking, labels, accessibility of the 3D

- Raycast against simple proxy meshes (one box or cylinder per component). Hover (fine pointers): component brightens 15% and shows its leader label. Click/tap: at overview, go to its stop; inside a stop, show its label and one-line meaning in the caption area (and scroll the sheet's "In the engine" chip into view if open).
- The canvas is focusable (`tabindex=0`, `role="application"`, `aria-label="3D engine. Arrow keys orbit, plus and minus zoom, 0 resets."`). Arrow keys orbit by 5°, `+`/`-` zoom, `0` resets.
- Every part chip in the sheet is the keyboard and screen-reader route to the same thing the pointer can pick. Nothing is reachable only by picking in 3D.

### 4.8 The schematic (2D view and fallback)

One inline SVG, `viewBox="0 0 1200 640"` (phone portrait: a second arrangement `0 0 640 900` produced by the same builder function with a different layout table). Dark stage background, hairline style like the home page's 2D section.

Layout (landscape): the engine as a simple side silhouette along the top third (fan, booster, HP compressor with 4 variable-vane ticks, combustor, HP turbine, LP turbine, nozzle; rotors as hatched blocks that animate). Below it, left to right, the systems as labelled symbols joined by lines:

- Fuel row: tank -> boost pump -> LP pump stage -> heat exchanger (with the oil loop crossing it) -> filter -> gear pump -> metering valve (with its pressure-drop regulator and **bypass return loop** drawn as a clear loop back to the gear pump inlet) -> flow meter -> shut-off valve -> manifold -> nozzles drawn into the combustor. Fuel lines 3 px `--fuel` with moving dashes (`stroke-dashoffset` animated from `world` flows; static under reduced motion). Valve symbols rotate/slide with their positions. Pressures and flows print beside each element in mono 14 px.
- Air row: starter air duct and valve to the starter on the gearbox block; bleed ports at stages 5 and 9 with the duct to "cabin / wing"; anti-ice branch to the inlet lip.
- Brain: the FADEC as two boxes A and B at the bottom centre with a link between them; sensor lines (`--sig-a` solid, `--sig-b` dashed) from each sensor symbol on the silhouette; output lines to the metering valve, vane actuator, bleed doors, igniters, starter valve, anti-ice valve.
- Gearbox block under the HP spool with the radial shaft and its accessories (starter, generator, pump, FADEC generator).

Every symbol is a focusable button (`role="button"`, 44 px hit, `aria-label` with name and live value). Stop presets dim and brighten layers exactly as §4.6. The schematic must be legible at 390 px: in the portrait layout the silhouette is on top and the three rows stack; labels never overlap (lay out from a table, not by hand-tuned offsets).

### 4.9 Performance budget

| | High | Medium | Low |
|---|---|---|---|
| Chosen when | fine pointer and hardwareConcurrency >= 8 (or unknown) | everything else | coarse pointer and (deviceMemory <= 4 or hardwareConcurrency <= 4), or W < 600 |
| Pixel ratio cap | 2.0 | 1.5 | 1.5 (1.25 if canvas area > 400k CSS px) |
| Triangles (target, cap) | 260k, 320k | 170k, 210k | 90k, 120k |
| Draw calls (cap) | 110 | 90 | 70 |
| Angular segments | 96 | 64 | 48 |
| Ribbons | 90 | 60 | 32 |
| Harness | tubes | tubes | `Line` |
| Post | bloom half-res + final pass | bloom quarter-res + final | none |
| Frame target | 60 | 60 | 30 minimum |

Rules: merge static system geometry per fluid/material where possible (all fuel pipes can share one material with a per-vertex `flow index` attribute and a uniform array of 16 flows); no per-frame allocations; update instance matrices only for the variable vanes and only on change; adaptive step-down if the 120-frame average exceeds 24 ms (store the tier, never step up in a session); pause rendering when the tab is hidden, when the sheet is `full`, and render on demand under reduced motion. Simulations step at a fixed 5 ms inside a `requestAnimationFrame` accumulator, capped at 8 steps per frame (so a slow phone slows the sim instead of freezing). Only the benches in view run. Geometry build under 700 ms on a mid laptop, chunked across frames behind the intro settle. Page weight: HTML 250 to 400 kB.

---

## 5. The simulation core (`world`)

One plain object, one fixed-step integrator, no rendering inside. Every bench is a thin controller over it. The 3D scene, the schematic, the readouts and the tape only read it. Expose it as `window.__k10.world` and each sim as `__k10.sims.<name>` with `reset()`, `step(dt)`, and a `run(scenario)` that returns a summary object, so everything can be tested from the console without WebGL.

```
world = {
  t, lever (0..1),                       // thrust lever
  n1, n2 (fractions; 1.00 = 100%),       // fan and core speed
  wf (kg/s), p3 (bar), egt (°C), thrust (kN),
  mode: 'OFF'|'START'|'IDLE'|'ACCEL LIMIT'|'DECEL LIMIT'|'N1 HOLD'|'SURGE'|'FLAME-OUT',
  fuel:{ fmv (0..1), mdotPump, mdotEngine, mdotBypass, pBoost, pLP, pHP, pNozzle, tFuel },
  start:{ sav, ign, fuelOn, lit, bow }, vg:{ vsv (deg closed), vbv (0..1) },
  bleed:{ frac, stage, shaftKW, antiIce }, ice:{ thick, skinT },
  vib:{ u, phase, orbit, chips }, fadec:{ inControl:'A'|'B', faults:{...}, health:{A,B} },
  est:{ hHat, bHat, residual }
}
```

All constants below are for "our engine" at sea level, standard day, static. They are **illustrative, tuned to behave like a 120 kN-class engine**; the page must say so once in each bench's "?" help: "A simplified model tuned to behave like a 737/A320-size engine. Real engine models have hundreds of terms; this one has the handful that matter here."

### 5.1 Steady running line

With `s = (n2 - 0.60) / 0.40` (0 at ground idle, 1 at take-off), clamp `s >= 0` where a root is taken:

| Quantity | Formula | Idle (n2 = 0.60) | Take-off (n2 = 1.00) |
|---|---|---|---|
| Fuel flow needed to hold speed | `wfSS = 0.11 + 0.25 s + 0.84 s²` kg/s | 0.11 | 1.20 |
| Compressor delivery pressure | `p3SS = 4 + 26 s^1.6` bar | 4 | 30 |
| Ratio "fuel per unit pressure" | `ruSS = wfSS / p3SS` (kg/s per bar) | 0.0275 | 0.0400 |
| Fan speed at steady state | `n1SS = 0.20 + 0.80 s^1.3` | 0.20 | 1.00 |
| Exhaust gas temperature | `egtSS = 420 + 480 s` °C | 420 | 900 |
| Thrust | `F = 120 * (0.04 + 0.96 * ((n1 - 0.2)/0.8)^1.6)` kN | about 5 | 120 |

Check values **[checked]**: at n2 = 0.80, wfSS = 0.445, p3SS = 12.58, ruSS = 0.0354; at 0.90: 0.770, 20.41, 0.0377.

### 5.2 Spool dynamics, limits and events (used by intro, k1 advanced mode, k2, k5, k9)

```
dn2/dt = KA * (wf - wfSS(n2)) * surgeLoss - surgeDrag        KA = 0.6  (per second per kg/s)
dn1/dt = (n1SS(n2) - n1) / tau1                              tau1 = 1.4 - 0.8*clamp(s,0,1)  seconds
dwf/dt = (wfCmd - wf) / 0.05                                 metering valve lag 50 ms
p3     = p3SS(n2) * sf                                       sf = surge factor, 1 normally
egtGas = egtSS(n2) + 250 * (wf/(p3SS(n2)*ruSS(n2)) - 1) + bleed/ice/health offsets
degt/dt = (egtGas - egt) / 1.5                               probe lag 1.5 s
```
Meaning in words (put this in the k2 maths): extra fuel above what the engine needs to hold its speed is what accelerates it. The local time constant is `1 / (KA * dwfSS/dn2)`: about 2.7 s at idle and 0.35 s at take-off. The engine is sluggish at idle and sharp at high power.

**Boundaries** on the map of `ru = wf / p3` against `n2`:
- Surge: `ruSurge(n2) = ruSS * (1.50 - 0.12 * exp(-((n2 - 0.78)/0.08)²)) * det`, where `det` = 1 for a new engine and 0.92 for a worn one. (The dip near 78% is the mid-speed "pinch" where real compressors have least margin.)
- Flame-out (too lean): `ruFO(n2) = 0.45 * ruSS`.

**Governor and limiters** (the control law of §6 stop 6):
```
wfGov   = wfSS(n2target) + 6.0 * (n2target - n2)            // speed loop, feed-forward plus proportional
wfAcc   = acc * ruSS(n2) * p3                               // acceleration schedule, acc default 1.38
wfDec   = dec * ruSS(n2) * p3                               // deceleration schedule, dec default 0.60
wfCmd   = limiterOn ? max( min(wfGov, wfAcc, wfN2max, wfEGT), wfDec, 0.03 ) : clamp(wfGov, 0.03, 1.6)
wfN2max = wfSS(1.05) + 6.0*(1.05 - n2)                      // overspeed governor at 105%
wfEGT   = (optional, toggle) wf - 0.004*(egt - 950) per step when egt > 950
n2target from lever: 0.60 + 0.40 * lever^0.8  (so "Climb" at lever 0.8 is about 93% N2)
```
Because `wfAcc` uses the **live** `p3`, a surge (which collapses `p3`) automatically cuts fuel. That self-protection is a teaching point.

**Surge event.** If `ru > ruSurge(n2)` and not already surging: set `surging = true`, `sf = 0.45`, fire the 3D surge effect and a sound-free "bang" marker on plots. While surging: `surgeLoss = 0.3`, `surgeDrag = 0.15` per second, `egtGas += 150`. Recovery: when `wf / p3SS(n2) < 0.85 * ruSurge(n2)` set `surging = false`; `sf` returns to 1 with a 0.25 s time constant. With the limiter off and the lever held, the engine stays locked in surge and N2 sags. With the limiter on and a worn engine (`det = 0.92`) and `acc = 1.38`, it surges, recovers, and surges again (popping) and hangs near 74 to 76% **[checked]**.

**Flame-out event.** If `wf / p3SS(n2) < ruFO(n2)` for more than 0.1 s: `lit = false`; `dn2/dt = -0.12` per second (windmilling down); EGT decays to 200 with a 3 s time constant. Relight is not modelled here (the start bench covers it); offer "Reset".

**Verified behaviours [checked]** (use as unit tests, tolerance ±10%):

| Scenario | Result |
|---|---|
| Slam ground idle to take-off, limiter on, acc 1.38, new engine | no surge; N1 reaches 95% at 7.0 s |
| Same from flight idle (n2 = 0.70), acc 1.35 | 95% N1 at 4.1 s (inside the 5 s the certification rule asks for) |
| acc 1.30 / 1.35 / 1.40 from ground idle | 8.4 / 7.4 / 6.7 s |
| acc 1.38, worn engine (det 0.92) | surges |
| acc 1.25, worn engine | no surge, 9.8 s |
| Limiter off, slam | surges, hangs below 90% N2 |
| Chop take-off to idle, limiter on | no flame-out, reaches 60% |
| Chop, limiter off | flame-out |

The other benches' models are given with their stops in §6.

---

## 6. The thirteen stops

Each stop below gives: the caption (flight line and hook), the surprise, the copy for the seven parts, the bench specification, and the quiz. Copy in quotes or in blockquotes is final text. "Chips" are the tappable parts in "In the engine". Quiz format: the question, options (the right one marked **(right)**), and the explanation shown for each option.

Glossary terms get a dotted underline at first use in each stop (list in §7.2).

### Stop 1 · -14:00 Power-up · Engine sensors (k6) · Intermediate

**Flight line (H1):** "Power-up. Wake up and feel the engine."

**Hook (serif italic):** *You know dinner is done because of a meat thermometer, and that your tyre is soft because of a pressure gauge. I have about forty of those, and no eyes.*

**Surprise tile:** "The temperature I care about most is the one I never measure. The gas leaving the burner is at about 1,400 to 1,700 °C: hotter than the melting point of the metal around it. No probe survives there for long. So I measure further back, where the gas has cooled to about 900 °C, and work out the rest."

**Intuition.**
> I can't see flame. I can't hear a bang. Everything I know about this engine arrives as a tiny voltage down a wire. So before anything else, let's meet my four senses.
>
> **Hot.** Two different metal wires joined at the tip. Heat one end and a small voltage appears: about 41 millionths of a volt for every degree. That's a thermocouple. It needs no power, has no moving parts, and survives 1,000 °C.
>
> **Squeezed.** A thin metal skin that bulges when pressure pushes on it. Glue a hair-fine resistor to the skin and its resistance changes as it stretches.
>
> **Spinning.** A toothed wheel on the shaft and a magnet with a coil beside it. Each tooth that passes gives one electrical blip. Count blips, know the speed. Nothing touches anything.
>
> **Shaking and wearing.** A crystal that makes a voltage when squeezed (for vibration), and a magnet in the oil that catches metal crumbs. We'll use those at cruise.

**Bench 1: "Four senses"** (P0). A segmented control switches four small instruments; the 3D engine highlights the matching sensor and its wires.

*A. Thermocouple.* Canvas: a probe drawn as two wires (one light, one dark) joined at a hot tip on the right, running left to a terminal block (the "cold end") and a voltmeter readout in mV.
- Drags: tip temperature `Th` 0 to 1,100 °C (a flame icon slides up a temperature bar), cold-end temperature `Tc` 0 to 80 °C.
- Model: `V = E(Th) - E(Tc)` with the K-type table (mV at °C, linear interpolation): 0: 0.000, 100: 4.096, 200: 8.138, 300: 12.209, 400: 16.397, 500: 20.644, 600: 24.905, 700: 29.129, 800: 33.275, 900: 37.326, 1000: 41.276, 1100: 45.119, 1200: 48.838. (NIST ITS-90 reference values.)
- Toggle "Cold-end correction" (on by default). Off: displayed temperature = `E⁻¹(V)`, which reads low by about `Tc`. On: `E⁻¹(V + E(Tc))`.
- Second view, button "Where is the voltage made?": the wire is drawn straight with a colour gradient showing temperature along it; a small running total of voltage is plotted under it. The learner drags a heat zone along the wire. The total only climbs where the colour changes. Parking the heat in the middle with both ends cold gives 0.00 mV. Feedback line: "The voltage is made along the part of the wire where temperature is changing, not at the tip. The tip just joins the circuit."
- Feedback examples: "900 °C at the tip, 60 °C at my end: 34.89 mV. Forget the cold-end correction and I'd report 841 °C."

*B. Hot spots (the EGT ring).* Canvas: the turbine exit seen from behind as a ring, coloured by gas temperature round the circle; 8 probe dots every 45°; a readout column of the 8 values, their average, the true average, the hottest true spot.
- Model: `T(θ) = Tm + 25 cos(θ - 40°) + Ah * exp(-((θ - θh)/15°)²) - Ac * exp(-((θ - θc)/12°)²)`, `Tm = 900`. A draggable hot streak (`Ah` = 120, angle `θh`) and an optional cold streak for a blocked fuel nozzle (`Ac` = 150). True mean = numerical mean over 360 points. Each probe can be tapped to break it (open circuit): the reported value becomes the mean of the survivors.
- What the learner finds: park the hot streak between two probes and the reading barely moves while the true peak is 1,020 °C. Break the probe sitting in a hot streak and the "average" drops by about 15 °C although the engine has not changed.

*C. Pressure.* Canvas: a section of a diaphragm that visibly bows, four resistors in a bridge, output in mV. Drag pressure 0 to 35 bar. `Vout = 10 V * 3 mV/V * P/35`. Toggles: "Sensor is 60 °C hotter" (adds a zero shift of 1.2% of full scale: "that's why each sensor carries its own temperature correction"), "Water froze in the sense line" (the reading freezes at its current value while the true pressure keeps following the slider; feedback: "Still a perfectly reasonable number. That's what makes this fault dangerous: it isn't out of range, it's just old.").

*D. Speed.* Canvas: a 30-tooth wheel turning (stylised speed), a magnet-and-coil pickup, and an oscilloscope trace. Slider: fan speed 0 to 5,400 rpm.
- Model: frequency `f = rpm * 30 / 60` Hz; amplitude `Vpk = 0.004 * rpm` volts; detection threshold 1.0 V (dashed line). Readout: "2,588 Hz -> 5,175 rpm -> N1 100%".
- Below 250 rpm the blips fall under the threshold: readout shows `N1 ---` and the feedback line says "Too slow to see. The slower the wheel, the weaker each blip. I'm blind for the first moments of every start."
- A checkbox "One odd tooth" makes one tooth taller: a once-per-turn marker appears on the trace. "That marker tells me where the shaft is in its turn. We'll need it at cruise to find which blade is heavy."

**In the engine (chips).** Each flies the camera and shows a leader label.
- "Inlet temperature (T12)": "A platinum wire in the intake. Its resistance rises with temperature. I use it for cold things; thermocouples for hot things."
- "Fan speed (N1)": "A pickup facing a toothed ring on the fan shaft. On a CFM56-7B, 100% N1 is 5,175 rpm."
- "Core speed (N2)": "Measured at the gearbox, which the core spool drives. 100% N2 is 14,460 rpm on the same engine."
- "Compressor pressure (PS3)": "The sensor lives inside my box where it's cool. A thin tube brings the pressure to it: about 30 times outside pressure at take-off."
- "Exhaust gas temperature (EGT)": "Eight thermocouple probes in the turbine, wired together so I see their average. Red line on this engine class: about 950 °C. Newer engines run to about 1,060 °C."
- Closing line: "Notice there are two of nearly everything. Hold that thought until the bird."

**The maths (Intermediate).**
1. "A thermocouple turns a temperature difference into a voltage." `V = E(T_hot) - E(T_cold)`, and over a small range `V ≈ S (T_hot - T_cold)` with `S ≈ 41 µV/°C` for type K. "So it never tells you a temperature. It tells you a difference. You must know the cold end separately."
2. "A probe has thermal mass, so it lags the gas." `τ dT_probe/dt = T_gas - T_probe`. "After one time constant τ it has covered 63% of a sudden change." (Link: f4.)
3. "A toothed wheel turns speed into frequency." `f = N z / 60` with N in rpm, z teeth.
4. "A pressure sensor turns force per area into stretch, and stretch into resistance." `ΔR/R = G ε`, bridge output `V_out ≈ V_ex · G ε` for a full bridge.

Worked example card:
1. Fan at 100% N1 = 5,175 rpm, 30 teeth (typical; **[verify]** tooth count): `f = 5175 × 30 / 60 = 2,587.5 Hz`. I measure frequency to better than 1 part in 10,000, so I know fan speed to about half an rpm.
2. EGT 900 °C, my box at 60 °C: `E(900) = 37.326 mV`, `E(60) = 2.436 mV`, so `V = 34.89 mV`. Thirty-five thousandths of a volt, carried 3 m through an engine bay full of sparks. That is why the wires are shielded and twisted.
3. Turbine entry temperature from EGT: for our engine `T4 ≈ 1.35 × T_EGT` in kelvin (about). `EGT 900 °C = 1,173 K -> T4 ≈ 1,585 K ≈ 1,310 °C`.

**Try it.**
- Basic: "Make me read 60 °C low." (Thermocouple: turn the correction off with the cold end at 60 °C. Success: displayed error between 55 and 65 °C. Feedback: "Exactly. Without knowing my own temperature, I'm wrong about the engine's.")
- Basic: "Hide a hot streak from me." (Hot spots: place the streak so the 8-probe average changes by less than 3 °C while the true peak exceeds 1,000 °C. Feedback: "Eight probes round a ring leave gaps 45° wide. Real combustors are designed and tested so streaks can't get that narrow and that hot.")
- Challenge: "A fuel nozzle is blocked. Which one?" (A cold streak at a random angle; the learner reads the 8 values and taps the ring; within ±22.5° is success.) Feedback names the real practice: "Mechanics do exactly this with the EGT spread."
- Challenge: "Below what fan speed am I blind?" (Type an rpm; correct within ±15 of 250.)

**Go deeper (Graduate).**
> - *Radiation and conduction errors.* A probe in a 900 °C gas stream facing cooler walls radiates heat away and reads low; engine probes sit in a small shield with a bleed hole to speed the gas past the junction. The steady-state energy balance on the junction, `h(T_g - T_j) = εσ(T_j⁴ - T_w⁴)`, sets the error.
> - *Lag compensation.* Because the probe lags (τ of a second or more), the control adds lead: `T_est = T_meas + τ dT_meas/dt`, at the cost of amplified noise. You'll try this at Stop 5.
> - *Why EGT and not T4.* EGT is a proxy. The relation between EGT and turbine entry temperature shifts as the engine wears, with bleed, and with cooling flows. Stop 13 shows how an on-board model estimates the unmeasured temperature instead.
> - *Pyrometers.* Some military and research engines look at the blades themselves with an optical pyrometer. Soot, flame reflection and lens fouling are the hard parts.
> - *Smart and wireless sensors, high-temperature electronics (SiC) and fibre-optic sensing* are active research areas for moving electronics on to the hot core.
>
> Read: A. Linke-Diesinger, *Systems of Commercial Turbofan Engines* (Springer, 2008), ch. on engine indicating; Rolls-Royce, *The Jet Engine* (5th ed.), "Instrumentation"; NIST ITS-90 Thermocouple Database (type K tables); ASTM E230 (thermocouple tables and tolerances); H. I. H. Saravanamuttoo (ed.), *Recommended Practices for Measurement of Gas Path Pressures and Temperatures for Performance Assessment of Aircraft Turbine Engines and Components*, AGARD-AR-245 (1990).

**Check yourself.**
1. A thermocouple's voltage depends on... (a) the temperature at the tip only; (b) **the difference between the hot end and the cold end (right)**; (c) how much current flows; (d) the length of the wire.
   - (a) "Close, but it measures a difference. Heat both ends equally and you get zero."
   - (b) "Yes. That's why I must measure my own temperature too."
   - (c) "Almost no current flows; it's a voltage source read by a high-resistance input."
   - (d) "Length changes resistance, not the thermoelectric voltage."
2. Why isn't the hottest gas in the engine measured directly? (a) Nobody needs it; (b) **no long-lived probe survives there, so a cooler station is measured and the rest inferred (right)**; (c) it is measured, by the EGT probes; (d) regulations forbid it.
   - (a) "It's the number that decides turbine life. Everyone wants it."
   - (c) "EGT probes sit part-way down the turbine, several hundred degrees cooler."
   - (d) "No rule forbids it. Physics does."
3. A 30-tooth wheel gives 1,500 blips per second. Shaft speed? (a) 50 rpm; (b) 1,500 rpm; (c) **3,000 rpm (right)**; (d) 45,000 rpm. Explanations walk through `N = 60 f / z`.
4. Reasoning: one of eight EGT probes breaks while it sat in a hot streak. The indicated EGT... (a) rises; (b) **falls, although the engine is unchanged (right)**; (c) is unchanged; (d) reads zero.
   - (a) "You removed a high reading from the average."
   - (c) "Only if that probe read exactly the average."
   - (d) "The others still contribute. That's the benefit, and the trap, of averaging."
5. A pressure reading that is frozen at a believable value is worse than one that reads zero because... (a) it uses more power; (b) **simple range checks pass, so the fault hides (right)**; (c) it damages the sensor; (d) it isn't worse.

**What you can now do:** "Turn a voltage, a frequency or a bridge output into a temperature, a speed or a pressure, and say what could make it lie."

---

### Stop 2 · -12:00 Fuel on · Fuel system (k4) · Intermediate

**Flight line:** "Fuel on. Meter one kilogram a second to within one percent."

**Hook:** *Your heart doesn't decide how hard to pump by thinking about each muscle. It pumps plenty, and small valves all over your body take what they need. My fuel system works the same way.*

**Surprise tile:** "The fuel pump always pumps too much. At cruise it delivers several times what the engine burns, and I send the rest round in a circle. It sounds wasteful. It's what makes precise control possible."

**Intuition.**
> At take-off this engine burns about 1.2 kg of kerosene every second. That's a large mug of fuel a second, releasing about 50 megawatts of heat. At idle it sips a tenth of that. My job is to deliver exactly the amount I've decided on, at any speed, any altitude, hot fuel or cold.
>
> Here's the trick. A gear pump is bolted to the engine, so it spins with the core: faster engine, more flow. It's sized for its worst moment (a windmilling relight at low speed, or take-off with a worn pump), so the rest of the time it's far too big.
>
> I don't control the pump. I control a hole. The metering valve is a hole whose size I set. A second valve watches the pressure drop across that hole and keeps it constant by spilling the spare fuel back to the pump inlet. Same pressure drop, so the flow depends on only one thing: the size of the hole. One valve position, one fuel flow. Every time.

**Bench 2: "The heart"** (P0). This bench is mostly the 3D fuel system itself; the canvas is a compact live schematic strip (tank -> pump -> exchanger -> pump -> valve + bypass loop -> meter -> nozzles) with numbers on it, so it also works at sheet `full` and in the fallback.

Controls:
- **Metering valve** slider 0 to 100% (the hero control; also draggable directly on the 3D valve slot on fine pointers, P1).
- Core speed N2 slider 15 to 100% (decoupled here on purpose: "let's hold the engine by hand and just study the plumbing").
- Toggle "Pressure-drop regulator" (on).
- Advanced controls (depth >= 3): pump wear (volumetric efficiency 45 to 100%), tank temperature -40 to +45 °C, button "Ice arrives at the heat exchanger".

Model (per step; SI inside, display in kg/s, bar, °C):
```
mdotPump   = 2.0 * n2 * etaV                      // kg/s; gear pump flow follows speed
servo      = 0.05                                 // fuel borrowed to move actuators
A          = fmv * 100e-6 m²                      // metering area, 100 mm² fully open
regulated:   dp = 3.5e5 Pa;   mdotE = 0.7 * A * sqrt(2 * 800 * dp)        // max 1.66 kg/s
   if mdotE > mdotPump - servo: mdotE = mdotPump - servo; dp = (mdotE/(0.7*A))² / (2*800); flag "PUMP CAN'T KEEP UP"
unregulated: a fixed spill orifice instead: mdotE = (mdotPump - servo) * A / (A + 60e-6)   // flow now follows pump speed
if iceBlock: mdotE = min(mdotE, 0.45)
mdotBypass = mdotPump - servo - mdotE
p3         = p3SS(n2)   (from §5.1; use 1 bar below n2 = 0.6 scaled linearly)
pBoost = 2.5;  pLP = 2.5 + 8*n2²;  pNozzle = p3 + 30*(mdotE/1.2)²;  pHP = max(pNozzle + dp/1e5 + 2, 22)   // bar
Qoil   = 8 + 72*clamp(s,0,1) kW;   Qspill = mdotBypass * (pHP - pLP)*1e5 / 800 / 1000 kW
tFuelNozzle = tTank + (Qoil + Qspill) / (max(mdotE,0.02) * 2.0)     // fuel cp about 2.0 kJ/kg/K
```
Writes `world.fuel.*`; the 3D pipes, valve slot, bypass loop, spray cones and flame respond. The numbers on the strip: flow in each leg, the four pressures, fuel temperature at the nozzles.

Feedback line examples: "Valve 72%: 1.19 kg/s to the engine, 0.66 kg/s going round the loop." / "Regulator off: you didn't touch the valve, but the flow just changed with speed." / "The valve is wide open and the engine is getting 0.45 kg/s. Something upstream is blocked."

**In the engine (chips).**
- "Boost stage": "A small spinning impeller that lifts tank pressure so the gear pump never sucks vapour."
- "Fuel-oil heat exchanger": "Cold fuel cools my hot oil. Hot oil warms the fuel so water in it can't freeze. One box, two problems solved."
- "Gear pump": "Two meshing gears. Every turn moves a fixed gulp. Outlet pressure at take-off is about 60 to 70 bar on this class of engine **[verify]**."
- "Metering valve and bypass valve": "The hole and its guardian. I move the hole with a small electric torque motor that steers fuel pressure to do the heavy pushing."
- "Flow meter": "Tells the cockpit (and me) the mass flow actually delivered."
- "Shut-off valve": "The last word. When the pilot moves the fuel switch to off, this closes, whatever I think."
- "Manifold and nozzles": "A ring pipe feeding about 20 nozzles that turn the stream into a mist. (How mist burns is in the Combustion module.)"
- "Servo lines": "Fuel is also my muscle. I use its pressure to push the vane and bleed actuators. No separate hydraulic system."

**The maths (Intermediate).**
1. "Flow through a hole depends on its area and the pressure pushing across it." `ṁ = C_d A √(2 ρ Δp)`.
2. "Hold Δp constant and the square root is a constant. Flow becomes proportional to area." `ṁ = k A`, with `k = C_d √(2 ρ Δp)`.
3. "A gear pump moves a fixed volume per turn." `ṁ_pump = ρ D N η_v` (D displacement per turn, η_v the fraction that doesn't leak back).
4. "What isn't burned goes round again, and its pressure energy turns into heat." `ṁ_bypass = ṁ_pump - ṁ_engine - ṁ_servo`, `Q = ṁ_bypass Δp_pump / ρ`.

Worked example card:
1. Take-off: `ṁ = 1.2 kg/s`, `ρ = 800 kg/m³`, `Δp = 3.5 bar = 3.5×10⁵ Pa` (typical; "a few bar"), `C_d = 0.7`. `√(2 × 800 × 3.5×10⁵) = 23,660`. `A = 1.2 / (0.7 × 23,660) = 7.2×10⁻⁵ m² = 72 mm²`.
2. "Seventy-two square millimetres: smaller than your little fingernail. Fifty megawatts of fuel power goes through it (`1.2 kg/s × 43 MJ/kg ≈ 52 MW`)."
3. Idle: `0.11 kg/s -> A = 6.6 mm²`. "The size of a grain of rice. To hold fuel flow within 1% there, I position the valve to a few hundredths of a millimetre."

**Try it.**
- Basic: "Set take-off fuel: 1.20 kg/s." Success: 1.18 to 1.22 held for 1 s. Then the bench moves N2 from 100% to 80% and back by itself: "Watch the engine flow. It didn't move. Watch the loop. It took up all the change."
- Basic: "Now switch the regulator off and try to hold 0.60 kg/s while I change speed." (N2 sweeps; success impossible; after 8 s feedback: "You can't. Nobody can. Switch it back on.")
- Challenge: "Windmill relight. The engine has flamed out at altitude and is turning at 15% N2. The pump is worn to 55%. Can you get the 0.09 kg/s you need to relight?" (Yes, just: pump gives 0.165, servo takes 0.05, 0.115 left.) "Now wear it to 45%." (No: 0.085.) Feedback: "This is the moment that sizes the pump. It has to work on its worst day at its slowest speed. That's why at cruise it pumps far too much."
- Challenge: "Diagnose." Press "Ice arrives": flow sticks at 0.45 kg/s. Pick the cause from four: metering valve stuck / pump failed / **blockage upstream of the valve** / flow meter wrong. Explanations use the clues (valve position is wide open and still moving; pump pressure is fine; engine speed agrees with the low flow).

**Go deeper (Graduate).**
> - *A real one.* In January 2008 a Boeing 777 (flight BA38) lost thrust on both engines on final approach to Heathrow. Ice that had formed from water in the fuel during a long, cold flight was released from the pipes and blocked the face of each engine's fuel-oil heat exchanger. The metering valves opened fully; the fuel couldn't get there. The fix was a redesigned heat-exchanger face. (UK AAIB Aircraft Accident Report 1/2010.) Notice what failed: not the computer, not the valve. Plumbing.
> - *Heat management.* Fuel is the engine's main heat sink: it cools the oil and often the generator. At low power there is little fuel flow to carry heat away and lots of recirculation adding heat. The top of descent is one of the fuel system's hottest moments. Fuel much above about 120 to 150 °C starts to form gums and lacquer (coking) in nozzles **[verify range]**.
> - *Staging.* Lean-burn combustors (for example the twin-annular premixing swirler type on the GEnx and LEAP) split fuel between pilot and main circuits; the split is another thing I schedule.
> - *Pump alternatives.* Variable-displacement and electrically driven pumps avoid the recirculation heat, at the cost of complexity. An active area for more-electric engines.
> - *Fail-safe philosophy.* Loss of the electrical signal to the metering valve must not produce an uncommanded thrust increase. Read how 14 CFR 33.28 / EASA CS-E 50 frame "loss of thrust control" (Stop 8).
>
> Read: Linke-Diesinger, *Systems of Commercial Turbofan Engines*, ch. 3 "Engine Fuel Distribution System"; I. Moir & A. Seabridge, *Aircraft Systems* (3rd ed., Wiley), engine control and fuel chapters; R. Langton et al., *Aircraft Fuel Systems* (Wiley, 2009); AAIB Report 1/2010 (G-YMMM).

**Check yourself.**
1. The engine's fuel flow is set by... (a) pump speed; (b) **the area of the metering valve, because the pressure drop across it is held constant (right)**; (c) tank pressure; (d) how hard the nozzles spray.
   - (a) "The pump follows engine speed and always delivers too much. The spare goes round the loop."
   - (c) "Tank pressure only has to keep the pump fed."
   - (d) "Nozzles respond to the flow they're given."
2. Why is the pump oversized at cruise? (a) A design mistake; (b) **it is sized for the hardest case, such as relight at very low speed, and it's geared to the engine (right)**; (c) to cool the pump; (d) so the engine can accelerate past 100%.
3. The fuel-oil heat exchanger... (a) only cools oil; (b) only warms fuel; (c) **does both at once (right)**; (d) heats the cabin.
4. Reasoning: the metering valve is fully open, pump pressure is normal, but fuel flow is far below demand. Most likely? (a) Valve stuck closed; (b) **a restriction between pump and valve (right)**; (c) too much bypass; (d) flame-out. Each wrong answer's explanation points to the clue it ignores.
5. Calculation: with Δp held at 3.5 bar, you open the metering area from 36 to 72 mm². Flow... (a) stays the same; (b) **doubles (right)**; (c) quadruples; (d) rises by √2. ("Area is outside the square root. Pressure is inside it.")

**What you can now do:** "Sketch a metering system, size the hole for a given flow, and reason from flows and pressures to where a fault is."

---

### Stop 3 · -10:00 Engine start · Starting, ignition & accessories (k8) · Intermediate

**Flight line:** "Start. Spin it first. Then light it."

**Hook:** *Pull the cord of a lawnmower too gently and it coughs and dies. A jet engine is the same, only the cord is a blast of air and the penalty for getting it wrong is a melted turbine.*

**Surprise tile:** "Adding fuel earlier makes the start hotter, not faster. At low speed there's hardly any air coming through. Light a fire with too little air and the same fuel makes a far hotter flame. Patience is what protects the turbine. And on some engines I must spin the engine for a while before I'm even allowed to try: after a recent shutdown the shaft has bowed like a banana from its own heat, and it has to be turned gently until it straightens."

**Intuition.**
> A jet engine can't start itself. The turbine drives the compressor, the compressor feeds the fire, and the fire drives the turbine. It's a circle, and at standstill the circle is dead. Something outside has to get it turning.
>
> That something is the starter: a small air turbine on the gearbox, blown by compressed air from the little engine in the aircraft's tail (the APU). Through one thin shaft it spins the whole core.
>
> Then three things, in order. **Spin** until enough air is flowing. **Spark**: two igniters crackle about twice a second. **Fuel**: a fine mist. It lights, the exhaust temperature jumps, and now the engine is helping the starter. At about half speed the engine can carry itself, and the starter lets go.
>
> There's a window for adding fuel. Too early: not enough air, the temperature runs away (a *hot start*). And if the engine isn't strong enough to pull away, it sits at part speed getting hotter (a *hung start*). No light at all with fuel flowing is a *wet start*: you must stop and blow the fuel out before trying again.

**Bench 3: "Start one"** (P0).

Layout: left plot "the start, second by second": N2 (%) in ink and EGT (°C) in orange against time (0 to 90 s, auto-scrolls), EGT limit 725 °C dashed accent, shaded band labelled "starter helping". Right plot "the tug of war" (phone: second tab): torque against N2 (0 to 70%): starter torque (falling line), drag of the unlit engine (rising curve, drawn negative so the gap is visible: plot magnitudes with drag as a curve the starter must stay above), lit-engine torque (curve crossing zero at about 37%), and a live dot. Labels placed on the plot: "Max motoring speed" where starter meets drag; "Can carry itself" where the lit curve crosses zero; a hatched band "Too early: hot" left of about 16%.

Controls: three large toggles in a row, each 56 px tall: **Starter air**, **Ignition**, **Fuel**. A segmented control **You / Auto**. A scenario picker: Normal day · Weak air supply · Hot and high airport · Quick turnaround · Tired engine · Dead igniter.

Model (state `n` = N2 fraction, `egt`, `phi` = fuel relative to schedule, `lit`, `bow`):
```
starter torque   Tst = 63.6 * p * max(0, 1 - n/0.60)    while starter on and not cut out;  p = air supply (1.0 normal, 0.7 weak)
auto cut-out at n >= 0.56
unlit drag       Te  = -(8 + 330 n²)   (0 at rest)
lit torque       Te  = interp(n; [0.10,0.15,0.25,0.35,0.40,0.50,0.56,0.60,0.70] -> [-36,-30,-14,-2,4,14,18,20,22]) + shift + (phi-1)*8*n
                 at n >= 0.60 the idle governor holds: Te = min(Te, 0)
dn/dt = (Tst + Te) / 1500
light-off: 2.0 s after fuel and ignition are both on (and n >= 0.10); never if the selected igniter is dead
gas temperature when lit:  Tg = 330 + add + 330 * phi^1.5 * (0.25 / max(n, 0.10))^1.5    (°C)
unlit: Tg = 20
degt/dt = (Tg - egt)/1.2 when lit, /6 when unlit (the engine cools slowly)
wet start: seconds of fuel-on without light accumulate in `pooled`; if light-off then happens with pooled > 6 s, add a 250 °C spike decaying over 3 s and show a tailpipe flame ("torching")
```
Scenarios: Hot and high: `shift = -6`, `add = 60`. Tired engine (hung start): lit torque capped at -5 for n > 0.33, starter cut-out at 0.50; in Auto the control raises `phi` by 0.04 per second up to 1.6 when acceleration is below 0.4% per second. Quick turnaround: `bow = 1`; while unlit and 0.05 < n < 0.30, `dbow/dt = -bow/20`; vibration shown as `bow * (n/0.3)²`; fuel on with `bow > 0.35` triggers "RUB: blade tips touching the casing" and fails the start. Dead igniter: igniter A is dead; in Auto I switch to B after 10 s without light; in You mode the learner must notice no EGT rise, cut fuel, motor for 15 s, select igniter B (a small A/B/Both selector appears), try again.

Auto sequence (what the real control does): starter on; wait for bow < 0.35; ignition on at 16%; fuel on at 25% (or at maximum motoring speed if that is lower and at least 20%); abort if EGT > 725, if no light within 15 s of fuel, or if N2 is below 45% and not accelerating for 20 s; starter and ignition off at 56%.

Verified results **[checked]**, use as tests (±10%):

| Case | Result |
|---|---|
| Motoring only, normal air | settles at 28% N2 |
| Motoring only, weak air | 24% |
| Fuel at 25%, normal | light-off at about 15 s, idle (60%) at about 37 s, peak EGT about 555 °C |
| Fuel at 18% | peak about 635 °C |
| Fuel at 15% | peak about 690 °C |
| Fuel at 12% | peak about 760 °C: hot start |
| Weak air, fuel at 20% | peak about 685 °C, idle at about 52 s |
| Hot and high, fuel at 25% | peak about 630 °C, idle at about 45 s |
| Tired engine, Auto without the abort | N2 reaches 50%, sags towards 35% while EGT climbs through 725 °C at about 110 s |
| Quick turnaround | about 21 s of motoring needed before fuel |

Scoring for the learner: a start is "clean" if idle is reached with peak EGT under 725 °C; show peak EGT, time to idle and margin to the limit. Store the best margin.

3D: air ribbons rush down the starter duct, the radial shaft and the core turn from rest, sparks flash, fuel mist appears as green haze, then flame spreads round the ring from the two igniters, the probe tips warm through the colour ramp. A hot start turns the turbine vanes visibly yellow-white.

**In the engine (chips).** "Air starter" ("A turbine the size of a football, making roughly the power of a small car engine **[verify: about 60 kW from the formula below]** to wake a 50 MW machine."), "Starter air valve", "Radial drive shaft and gearbox" ("One shaft out of the core drives the fuel pump, oil pumps, generator and my own generator. The starter uses the same shaft backwards."), "Igniters" ("Two, each a few joules per spark, one or two sparks a second. On many aircraft I alternate which one I use on each start, so a dead one is found on the ground, not in a storm."), "My own generator" ("Once the core passes about 15% **[verify]** I make my own electricity. The aircraft could lose all power and I'd keep running the engine.").

**The maths (Intermediate).**
1. "Speed changes when torques don't balance." `J dω/dt = T_starter + T_engine`.
2. "Unlit, the engine is a brake that grows with speed squared; the starter weakens as it speeds up. Where they meet is the fastest you can motor." `T_starter(N) = T_drag(N)`.
3. "Lit, the fire adds turbine torque. The speed where the lit engine's net torque crosses zero is where it can carry itself."
4. "Why early fuel is hot fuel: the temperature rise depends on fuel per kilogram of air." `ΔT ≈ (ṁ_f / ṁ_air) · LHV / c_p`. "Halve the airflow, same fuel, twice the rise."

Worked example card: 1. Starter air: 0.6 kg/s at 3 bar and 180 °C (453 K) from the APU, expanding to 1 bar, turbine efficiency 0.8 (all typical): `P = ṁ c_p T (1 - PR^(-0.286)) η = 0.6 × 1005 × 453 × (1 - 3^(-0.286)) × 0.8 = 0.6 × 1005 × 453 × 0.270 × 0.8 ≈ 59 kW`. 2. Fuel-air: at 25% N2 the core passes about 3 kg/s **[illustrative]**; start fuel 0.04 kg/s gives fuel-air 0.013, so `ΔT ≈ 0.013 × 43×10⁶ / 1150 ≈ 500 K`. At 12% N2 with about 1.4 kg/s the same fuel gives over 1,000 K. That's the hot start.

**Try it.**
- Basic: "Start the engine yourself on a normal day. Keep EGT under 725 °C." Feedback on completion: "Idle in {t} s, peak {x} °C, {725 - x} °C to spare." If they add fuel below 16%: "Too early. Hardly any air was flowing, so the flame ran hot."
- Basic: "Now do it with weak air." (Teaches: maximum motoring speed is lower; waiting longer doesn't help; accept a hotter start or call for more air.)
- Challenge: "Tired engine, You mode. Decide when to give up." Success = fuel off before 725 °C and keep motoring for 20 s. Feedback: "Right call. A hung start doesn't fix itself; more fuel only makes heat."
- Challenge: "Quick turnaround. The shaft is bowed. Start it without a rub."
- Predict first (all depths): before the first run, a one-tap prediction: "If you add fuel earlier, the start will be: faster and cooler / faster and hotter / **slower... actually about the same time, and much hotter**." Reveal after their first two runs with their own numbers.

**Go deeper (Graduate).**
> - *Bowed-rotor starts.* After shutdown, hot air rises inside the still engine, the top of the HP rotor stays hotter than the bottom, and the shaft bows by a fraction of a millimetre: enough to rub. Newer high-pressure-ratio engines (the PW1100G and LEAP families) add a motoring phase to the start when the engine is still warm; early in service this made some starts take minutes. Controls now estimate the bow from time since shutdown and temperatures.
> - *Starter types.* Air turbine starters dominate large engines. Electric starter-generators (the Boeing 787's engines start electrically with the same machines that generate about 250 kVA each in flight) remove the air ducting. Small engines use electric starters; some military engines use cartridges or a jet-fuel starter.
> - *Relight in flight.* The "windmill relight envelope" (airspeed against altitude) says where ram air alone turns the core fast enough; outside it, I engage the starter. High altitude makes ignition hard: low pressure, cold fuel, poor atomisation (Combustion module, lean blow-out and relight).
> - *Rotating stall on start.* Starts run the front compressor stages in stall for a while; bleed doors open and vanes closed are what get the engine through (Stop 7).
>
> Read: P. P. Walsh & P. Fletcher, *Gas Turbine Performance* (2nd ed., Blackwell, 2004), ch. 9 "Starting"; Linke-Diesinger ch. on starting and ignition; Rolls-Royce, *The Jet Engine*, "Starting and ignition"; SAE AIR781 (guide for starting system sizing) **[verify number]**.

**Check yourself.**
1. Order of a normal start: (a) fuel, spark, spin; (b) **spin, spark, fuel (right)**; (c) spark, fuel, spin; (d) all at once. ("Fuel into an engine with no airflow and no spark just makes a puddle.")
2. A hot start is most likely when... (a) the air is cold; (b) **fuel goes in at too low a speed, with too little airflow (right)**; (c) the starter is too strong; (d) the igniters spark too often.
3. During a hung start the right action is... (a) add fuel; (b) wait; (c) **cut fuel and keep motoring to cool the engine (right)**; (d) switch off the starter first. Each explanation ties to the torque plot.
4. Reasoning: the starter cuts out at about 56% N2 rather than staying on to idle because... (a) it would overheat the oil; (b) **by then the engine makes surplus torque by itself and the starter's own torque has faded to almost nothing (right)**; (c) regulations; (d) the igniters need the air.
5. Why alternate igniters between starts? (a) To save sparks; (b) **so a failed igniter is discovered at the next start instead of staying hidden (right)**; (c) they overheat; (d) no reason.

**What you can now do:** "Read a start trace and say whether it's normal, hot, hung or wet, and why."

---

### Stop 4 · -08:00 Ground idle · Control theory (k1) · Intermediate

**Flight line:** "Idle. Hold 60% and don't hunt."

**Hook:** *A hotel shower. You turn the handle, nothing happens, you turn it more, then it scalds you. You've just met the two enemies of every control system: delay, and impatience.*

**Surprise tile:** "Trying harder makes it worse. Turn up a controller's gain and at first it gets quicker and more accurate. Keep going and it starts to overshoot, then to swing, then to swing wider every time until something breaks. The limit isn't the controller. It's the delay in the thing being controlled."

**Intuition.**
> I'm told: hold the core at 60%. A generator switches on and drags the shaft down. I notice the speed fall, add fuel, and the speed comes back. Measure, compare, correct: that's feedback, and it's the whole idea.
>
> How much do I correct? Three honest answers, and I use them together.
>
> **P, proportional: "how wrong am I now?"** Big error, big correction. Simple, quick. But it leaves a small leftover error, because it only acts when there's an error to act on.
>
> **I, integral: "how long have I been wrong?"** It keeps adding while any error remains, so it removes the leftover. But it has a memory, and memory can carry you past the target.
>
> **D, derivative: "how fast is the error changing?"** It brakes early. Useful, but it jumps at every bit of sensor noise.
>
> And the engine answers late. The valve takes time to move, the fuel takes time to burn, the shaft is heavy, the sensor is slow. I'm always steering by a picture that's slightly old. Push too hard on old news and I overshoot, see that late too, and over-correct the other way.

**Bench 4: "Hold idle"** (P0). Two modes.

*Mode 1, "You are the controller" (shown first).* A 25 s game. Plot: N2 target (dashed, 60%) and N2 (ink), scrolling. One control: a wide horizontal fuel slider (on phone, the full width; also Left/Right arrow keys). The plant is the idle spool (below). At random times (4 to 7 s apart) a load switches on or off (±3 units of disturbance). Score: RMS error over the last 20 s, shown as "you kept it within ±{x}%". Then the button "Let P do it" replays the same disturbance sequence under proportional control with Kp = 5, and overlays both traces. Feedback: "You: ±1.8%. Me with one rule: ±0.5%, and I have a leftover error of 0.5%. Let's fix that." Then "Add I" (Ki = 2): leftover gone. This staged reveal is the heart of the stop.

*Mode 2, "Tune it".* Plot top: target (dashed) and N2; bottom strip: fuel command with its limits as dashed accent lines. Controls:
- Sliders: Kp 0 to 30 (step 0.1), Ki 0 to 30 per second, Kd 0 to 1.0 s (hidden below depth 3).
- Operating point (segmented): Idle · Cruise · Take-off. Sets the spool time constant τ = 2.5 / 0.8 / 0.35 s.
- Buttons: "Step +10%", "Load on/off", "Big step +40%" (this one hits the fuel limit).
- Toggle "Anti-windup" (off by default so the problem can be seen).
- Depth >= 4: slider "Frame time" 10 to 200 ms (how often I recompute).
- Live readouts after each run: overshoot %, settling time to within 2%, leftover error, and a one-word verdict: Sluggish / Good / Ringing / Unstable.

Model (all in "percent of N2 away from the starting point"; plant gain 1):
```
plant:     τ dn/dt = -n + u_delayed + d            d = disturbance
actuator:  0.08 du_act/dt = u - u_act
delay:     u_delayed(t) = u_act(t - 0.06 s)        (transport + burning)
sensor:    0.05 dm/dt = n - m
controller every Ts (default 0.02 s):
   e = r - m;   v = Kp e + I + Kd (e - e_prev)/Ts;   u = clamp(v, -20, +55)
   integrate I += Ki e Ts   unless (antiWindup and v != u and e has the sign that pushes further into the limit)
integrate the continuous parts at 2 ms
"Unstable" verdict: |n| > 5 * |r| or the last 2 s peak-to-peak is growing
```
Verified **[checked]** (tests, ±15%):

| Setting | Result |
|---|---|
| Idle, P only, Kp 5 | leftover error 1/(1+5) = 17% of the step |
| Idle, Kp 5, Ki 2 | overshoot under 1%, settles in about 1.0 s |
| Idle, gain where it just sustains oscillation | Kp about 27 |
| Cruise, same | Kp about 9.5 |
| Take-off, same | Kp about 5.5 |
| Take-off with the idle gains (Kp 5, Ki 2) | on the edge: rings for many seconds or grows (P only at Kp 5 already sustains a swing) |
| Take-off, Kp 5, Ki 14 | unstable |
| Take-off, Kp 1, Ki 2.9 | overshoot about 8%, settles in about 1.3 s |
| Idle, Kp 4, Ki 6, big step, anti-windup off | overshoot about 33% |
| Same, anti-windup on | about 2.5% |
| Take-off, Kp 3, Ki 8.6, frame time 20 / 100 / 200 ms | overshoot 73% / sustained oscillation / unstable |

3D: a single bright pulse runs round the loop (speed sensor -> harness -> FADEC -> wire to the metering valve -> fuel line -> flame -> spool -> sensor). The HP spool's spin speed and the flame glow follow `n` (exaggerated x3 around the mean), so an oscillating loop makes the engine visibly breathe in and out; unstable makes it lurch until the bench auto-resets after 4 s with "I've stopped it there. On a real engine that's a surge or an overspeed."

**In the engine (chips).** "The loop" (traces the pulse and names each leg), "Core speed sensor", "Torque motor on the metering valve" ("My muscle: a few milliamps steer fuel pressure that moves the valve."), "Frame clock" ("I recompute everything about 50 to 100 times a second on engines of this class **[verify: 10 to 25 ms frames are typical]**.").

**The maths (Intermediate; Advanced blocks marked).**
1. "The spool is a first-order lag: it closes the gap to its final speed at a rate proportional to the gap, like tea cooling." `τ dn/dt + n = K u` (link f4).
2. "Proportional control leaves a leftover." At rest `n = K Kp (r - n)`, so `n/r = K Kp / (1 + K Kp)`. "With K Kp = 5 you get 83% of what you asked for."
3. "Integral action removes it, because at rest the integral can only stop growing when the error is exactly zero." `u = Kp e + Ki ∫ e dt`.
4. (Advanced) "A neat choice: set Ki = Kp/τ. The controller's zero cancels the spool's lag and the closed loop becomes a clean first-order response with time constant τ_c = τ / (K Kp)."
5. (Advanced) "Why gain has a ceiling: every lag and delay adds phase shift. At the frequency where the total shift reaches half a cycle (180°), correction arrives exactly upside down. If the loop gain there is 1 or more, the swing feeds itself." Phase: `φ(ω) = -atan(ωτ) - atan(ωτ_a) - atan(ωτ_s) - ωT_d`; ultimate gain `K_u = 1/|G(jω_180)|`.
6. (Advanced) "Laplace transforms turn these differential equations into algebra: the spool is `K/(τs + 1)`, a delay is `e^(-sT)`, PI is `Kp + Ki/s`." Poles in the left half-plane = stable.

Worked example card:
1. Idle: τ = 2.5 s. Choose Kp = 5, Ki = Kp/τ = 2 per second. Closed-loop time constant `2.5/5 = 0.5 s`. Settles (to 2%) in about 4 time constants: 2 s on paper; the bench shows about 1 s to 2 s.
2. Now climb to take-off: τ = 0.35 s (the engine is seven times livelier). Same Kp = 5 is now at the edge: the ultimate gain there is about 5.5. "The gains that are perfect at idle shake the engine at take-off. So I don't have one set of gains. I have a table of them against power level. That's called gain scheduling."
3. Ultimate gain at take-off: solve `atan(0.35ω) + atan(0.08ω) + atan(0.05ω) + 0.06ω = π`: `ω ≈ 10.7 rad/s`; `|G| = 1/(3.86 × 1.31 × 1.13) = 0.175`; `K_u ≈ 5.7`.

**Try it.**
- Basic: play Mode 1 once; then "Beat ±0.3% at idle with P and I." (Success: step response overshoot < 5%, settling < 2 s, leftover < 0.2%.)
- Basic: "Find the gain where it never stops swinging." (Idle, Ki = 0; success when sustained oscillation is detected for Kp between 24 and 30.) Feedback: "That's the ultimate gain, about 27 here. A rule of thumb from 1942 (Ziegler and Nichols) says: back off to about half of that."
- Challenge: "Your idle gains, at take-off." (Switch operating point without changing gains; observe; then retune to overshoot < 10%, settle < 2 s.) Feedback names gain scheduling.
- Challenge: "The big step." With Kp 4, Ki 6 at idle press Big step: 33% overshoot. "Why? While the fuel was pinned at its limit, the integral kept counting an error it could do nothing about. Turn on anti-windup."
- Predict first: "Double the gain and the response will be: twice as good / a bit faster with more overshoot / it depends how close to the limit you already are **(right)**."

**Go deeper (Graduate / PhD).**
> - *Margins.* Designers ask for a gain margin of about 6 dB (you could double the gain before instability) and a phase margin of about 45 to 60° at every flight condition, with all tolerances. Read these off a Bode or Nichols plot.
> - *Discrete time.* I'm a sampled system: a zero-order hold adds about half a frame of delay. That's why the frame-time slider hurts.
> - *Bumpless transfer and anti-windup* are the same problem: a controller that isn't in charge (because a limit or another loop is) must track what the plant actually receives. Stop 6 has six loops competing for one valve.
> - *Limits of PID.* One loop, one input, one output. A real engine has several inputs (fuel, vanes, bleeds, nozzle area) that interact. Stop 13.
>
> Read: K. J. Åström & R. M. Murray, *Feedback Systems* (Princeton; free online), ch. 1, 10, 11; G. F. Franklin, J. D. Powell & A. Emami-Naeini, *Feedback Control of Dynamic Systems*; J. G. Ziegler & N. B. Nichols, "Optimum settings for automatic controllers", *Trans. ASME* 64 (1942); K. J. Åström & T. Hägglund, *Advanced PID Control* (ISA, 2006) for anti-windup.

**Check yourself.**
1. Proportional-only control of the spool leaves... (a) no error; (b) **a small steady error that shrinks as gain rises (right)**; (c) a growing error; (d) an oscillation always.
2. Integral action is added to... (a) speed things up; (b) **remove the steady leftover error (right)**; (c) reduce noise; (d) limit fuel.
3. Reasoning: a loop is stable at idle and unstable at take-off with the same gains. Why? (a) The sensor fails at high speed; (b) **the engine responds much faster at high power, so the same gain is relatively much larger against the fixed delays (right)**; (c) fuel is hotter; (d) the integral saturates.
4. Windup happens when... (a) gain is too low; (b) **the actuator is at a limit while the integral keeps accumulating (right)**; (c) the sensor is noisy; (d) the frame time is short.
5. What sets the ceiling on gain? (a) Processor speed alone; (b) **the total lag and delay round the loop (right)**; (c) fuel pressure; (d) the size of the step.

**What you can now do:** "Tune a PI speed loop by reasoning, recognise windup and fix it, and explain why one set of gains can't serve the whole flight."

---

### Stop 5 · -05:00 Taxi · Instrumentation lab (k13) · Intermediate

**Flight line:** "Taxi. Eight quiet minutes. Build a nerve of your own."

**Hook:** *A home weather station is a few cheap sensors, a tiny computer and a lot of care about where you put them. So is a jet engine's instrumentation. You can build the first on a kitchen table and learn most of what matters about the second.*

**Surprise tile:** "Every sensor lies about time. A thermometer doesn't show the temperature now. It shows a smoothed memory of the last few seconds. A thick probe in a kitchen can be 15 seconds behind. Mine in the exhaust are a second or two behind, in a machine that can overheat in less."

**Intuition.**
> Reading about sensors is one thing. Watching your own probe crawl up to the right answer, late, is another. This stop is a lab. You can do it twice: right here with a virtual rig, and then for real with about £35 (US$45) of parts.
>
> Three things every instrumentation engineer checks before trusting a number:
>
> **Is it right when nothing is changing?** Calibrate against things you know: melting ice is 0 °C. Boiling water is 100 °C only at sea level.
>
> **How late is it when things change?** Give it a sudden step and time how long it takes to get 63% of the way. That's its time constant.
>
> **How much does it wobble?** Log it when nothing is happening. The spread is your noise.

**Bench 5: "The virtual rig"** (P0). Canvas: a drawing of the rig (heat gun on a stand, probe held in the jet, a small board, a laptop plot). Plot: logged temperature at 10 Hz, 60 s window.

Controls: probe type (segmented: bare bead / 1.5 mm sheath / 6 mm sheath, with time constants 0.6 / 2.5 / 14 s in moving hot air); "Heat gun" on/off (jet 320 °C at the probe position; room 22 °C); "Plunge into boiling water" and "Plunge into ice" buttons (in water the time constants are 5 times shorter); altitude of your kitchen (0 to 2,000 m); toggle "Lead compensation" with an assumed-τ slider (depth >= 3).

Model: `τ dT/dt = T_env - T`; reading = `a_true * T + b_true + noise`, quantised to 0.25 °C (the converter chip's step), noise σ = 0.15 °C; `a_true`, `b_true` randomised once per session in 0.97..1.03 and -2..+2. Boiling point `T_b = 100 - h/300` °C (h in metres; about 1 °C lower per 300 m). Lead compensation: `T_est = T_meas + τ_assumed * dT_meas/dt` with the derivative taken over 0.3 s.

Tasks (this bench is its own "Try it"):
1. "Time constant." Switch the gun on; drag a cursor on the plot to where the trace has covered 63% of the step; the bench reads off the time. Enter τ. Success within ±15%. Repeat with another probe: "Ten times thicker, far more than ten times slower."
2. "Calibrate." Plunge into ice (reads, say, 1.4), then boiling water (reads 97.1) with the altitude set (say 600 m, so truth is 98.0). Enter gain and offset for `T_true = a T_read + b`. Success: both within 1%/0.3 °C. A hint button shows the two equations.
3. "Un-lie the probe" (Advanced). Turn on lead compensation and set τ_assumed to your measured value: the estimate snaps to the true step shape, and gets visibly noisier. Over-set it: overshoot. Feedback: "This is exactly what I do with EGT. Faster, but twitchier. There's no free lunch, only a trade."
4. "Noise." With everything steady, read the standard deviation (the bench shows the last 10 s of samples as dots and a histogram); answer: is a 0.3 °C rise real? (No, it's within 2σ of quantised noise; average 20 samples and it becomes detectable.)

**In the engine (chips).** "EGT probes" (camera goes to the probe ring: "Sheathed, shielded, and a second or two slow."), "Where the cold end is" (inside the FADEC), "Why they're wired in a ring".

**The real build.** A card with a photo-style line drawing (inline SVG wiring diagram, §8.6), the parts list, and three buttons: "Parts and wiring", "The Arduino sketch", "The Python logger" which expand in place. A safety box (accent left border, the word **Safety** in 600): "A heat gun's air is 300 to 600 °C at the nozzle. It will burn skin instantly and can set paper, cloth or a plastic bench alight. Work on a non-flammable surface, clamp the gun, never leave it running unattended, keep a clear metre around it, let the probe cool before touching it, and if you're under 18, do this with an adult." Full content in §8.

**The maths (Intermediate).**
1. Step response of a first-order sensor: `T(t) = T_end + (T_start - T_end) e^(-t/τ)`. "At t = τ, e⁻¹ = 0.37 remains, so 63% is done. At 3τ, 95%. At 5τ, 99%."
2. Two-point calibration: two knowns, two unknowns. `a = (T₂ᵗʳᵘᵉ - T₁ᵗʳᵘᵉ) / (T₂ʳᵉᵃᵈ - T₁ʳᵉᵃᵈ)`, `b = T₁ᵗʳᵘᵉ - a T₁ʳᵉᵃᵈ`.
3. Averaging n independent samples shrinks random noise by `√n`. It does nothing for a calibration error.
4. Time constant from physics: `τ = m c / (h A)`: mass times heat capacity over how well the flow heats the surface. "Faster air (bigger h) makes a probe quicker. So my EGT probes are quicker at take-off than at idle."

Worked example: ice reads 1.4, boiling at 600 m (98.0 true) reads 97.1: `a = 98.0 / (97.1 - 1.4) = 1.0240`, `b = 0 - 1.0240 × 1.4 = -1.434`. A reading of 30.0 then means `30.0 × 1.0240 - 1.434 = 29.3 °C`. Then lag: a probe with τ = 2.5 s, gas steps from 600 to 900 °C: after 1 s it reads `900 - 300 e^(-0.4) = 699 °C`. "One second after the fire went up by 300 °C, I've seen 99 of them."

**Go deeper (Graduate).** Uncertainty budgets (Type A and Type B, root-sum-square; the ISO *Guide to the Expression of Uncertainty in Measurement*); thermocouple classes and tolerances (IEC 60584: Class 1 type K is ±1.5 °C or 0.4%); recovery factor of probes in high-speed flow (a probe in a fast stream reads between static and total temperature); sampling and aliasing (sample at least 2x, in practice 5 to 10x, the highest frequency you care about, and filter before sampling). Read: R. S. Figliola & D. E. Beasley, *Theory and Design for Mechanical Measurements*; J. P. Holman, *Experimental Methods for Engineers*; the MAX31855 data sheet (Analog Devices/Maxim).

**Check yourself.**
1. A probe with τ = 2 s sees a sudden 100 °C rise. After 2 s it shows a rise of about... (a) 100; (b) **63 (right)**; (c) 50; (d) 37.
2. Water boils at 100 °C... (a) everywhere; (b) **only at sea-level pressure; about 1 °C lower for every 300 m you climb (right)**; (c) only in clean pans; (d) never exactly.
3. Averaging 100 readings fixes... (a) a wrong calibration; (b) **random noise, by a factor of 10 (right)**; (c) lag; (d) all of these.
4. Reasoning: lead compensation makes a slow probe respond faster. The price is... (a) none; (b) **amplified noise, and overshoot if you assume the wrong time constant (right)**; (c) lower accuracy at steady state; (d) a hotter probe.

**What you can now do:** "Calibrate a temperature sensor, measure its time constant and noise, and state how far to trust a reading."

---

### Stop 6 · 00:00 Take-off · Engine control laws & limiters (k2) · Advanced

**Flight line:** "Take-off. Give everything, but not faster than the compressor can take."

**Hook:** *Cruise control doesn't floor the pedal when you ask for 70. It speeds up as fast as is sensible and it will not pass the limit, however hard you press. I'm that, with five limits at once.*

**Surprise tile:** "Nobody on this aircraft knows how much thrust the engine is making. There's no thrust sensor. I control fan speed (or a pressure ratio) because it tracks thrust closely, and I work out in advance what fan speed today's take-off thrust needs. And the fastest way to speed up isn't the most fuel. Past a certain amount, more fuel stops the engine accelerating at all."

**Intuition.**
> The pilot's lever asks for a thrust. I turn that into a target fan speed for today's air temperature and pressure. Then I have one handle to get there: fuel.
>
> If I only had the speed loop from Stop 4, a slam would throw the fuel valve wide open. Here's what that does. Extra fuel means hotter, puffier gas that can't squeeze through the turbine fast enough. Pressure backs up against the compressor. The compressor is already working as hard as its blades can manage at that speed. Push its back-pressure higher and the flow breaks down and reverses: a bang, flame out of the front, and no thrust. That's a surge.
>
> So I carry a ceiling: the most fuel the compressor can stand at each speed. And a floor, because cutting fuel too fast on the way down blows the flame out.
>
> Every moment, several rules each tell me how much fuel they'd allow: the speed loop, the acceleration ceiling, the maximum core speed, the maximum pressure, sometimes the maximum temperature. I take the **lowest** of those. Then I compare with the floors (deceleration, minimum flow) and take the **highest**. Lowest of the ceilings, highest of the floors. That one line is the heart of nearly every engine control ever flown.

**Bench 6: "The slam"** (P0). The signature bench of the module.

Left plot, "the map" (phone: first tab): x = core speed N2, 55 to 105%; y = "fuel per unit of compressor pressure" (`ru × 1000`, 0 to 70). Drawn: the steady running line (thin `--ink-2`); the **surge region** above `ruSurge` (hatched accent, label "Surge"); the **flame-out region** below `ruFO` (hatched, label "Flame-out"); the **acceleration schedule** as a polyline with five draggable handles at N2 = 60, 70, 80, 90, 100% (each a multiplier of the running line, range 1.00 to 1.60, default 1.38); the deceleration schedule (one multiplier slider, 0.40 to 0.95, default 0.60). The live operating point is a dot with a 3 s comet tail. Right plot, "the tape": lever (dashed), N1, N2, fuel (kg/s), EGT against time, 15 s window.

Controls: big buttons **Slam to take-off** and **Chop to idle** (the stage lever also works); toggle **Limiters** (on); segmented **New engine / Worn engine** (`det` 1 / 0.92); segmented **From ground idle / From flight idle** (start N2 60% / 70%); "Reset schedule". Depth >= 4: toggle "Temperature limit loop".

**"Who's driving?"** A vertical list beside the plots: N1 governor · Acceleration schedule · Max core speed · Max pressure · Max temperature · Deceleration schedule · Minimum flow. The rule currently setting the fuel is highlighted (accent bar on the left, name in `--ink`); the others show how much fuel each would allow as a thin bar. Watching the highlight hop from "Acceleration schedule" to "N1 governor" near the top of the acceleration is the lesson made visible.

Model: §5.1 and §5.2 exactly, with `wfAcc = accMult(n2) × ruSS(n2) × p3` where `accMult` is linear interpolation of the five handles. Score for a run: time from slam to 95% N1, or "Surged".

Second, small bench, **"What does the lever mean today?"** (P1): slider outside air temperature -30 to +50 °C, lever fixed at take-off, toggle New/Worn. Three aligned mini-charts against temperature with a moving cursor: thrust, N1 target, EGT.
```
T <= 30 °C (the "corner point"):  F = 120 kN;  N1 = 0.954 * sqrt((T+273)/303);  EGT = 900 - 3.2*(30 - T)  (+40 if worn)
T >  30 °C:                        EGT held at its corner value;  N1 = 0.954 * (1 - 0.004*(T-30));  F = 120 * (1 - 0.009*(T-30))
EGT red line 950
```
What it shows: below the corner the engine is "flat rated" (same thrust every day; colder days simply leave it cooler). Above it, temperature is the limit and thrust falls about 1% per degree. A worn engine arrives at the corner with only 10 °C in hand: "That gap is called EGT margin. It's the engine's fuel gauge for remaining life on the wing."

3D: glow, spin, fuel stream; surge and flame-out effects (§4.5).

**In the engine (chips).** "Compressor delivery pressure tap (PS3)" ("My acceleration ceiling is written as fuel divided by this pressure. If the compressor surges, this pressure collapses and my ceiling collapses with it: the fuel cut is automatic."), "HP compressor" (where surge happens; link m4), "Thrust lever signal" ("Two angle sensors on the lever, one for each of my channels. The lever isn't connected to the engine by anything but wire."), "Fan speed sensor" ("My stand-in for thrust.").

**The maths (Advanced).**
1. "The target." `N1_target = f(lever angle, T_inlet, P_ambient, Mach, bleed state)`: a table worked out by the performance engineers (link c4). Engines from Pratt & Whitney and Rolls-Royce often use engine pressure ratio, `EPR = P_exhaust / P_inlet`, or a related ratio, instead of N1.
2. "Why fuel is scheduled against pressure." The turbine inlet nozzle is choked, so the flow it passes obeys `ṁ_air √T4 / P4 = constant`, with `P4 ≈ P3`. So `ṁ_air ∝ P3 / √T4`, and `ṁ_f / P3 ∝ (ṁ_f / ṁ_air) / √T4`. "Fuel divided by P3 is a measure of fuel-air ratio that I can compute from two things I can measure. Limit it, and I limit how hot and how back-pressured the engine gets, at any altitude, without needing an airflow sensor."
3. "Correcting for the day." Use corrected speed `N2 / √θ` with `θ = T_inlet / 288.15 K` on the x-axis, and `ṁ_f / (P3 √θ)` on the y-axis, so one curve serves all conditions (link m4).
4. "The selection." `ṁ_f = max( min( gov, accel, N2max, P3max, Tmax ), decel, min-flow )`.
5. "Acceleration." `dN2/dt ∝ (ṁ_f - ṁ_f,steady(N2))`: excess fuel over what holds the speed is what accelerates.

Worked example card (our engine, mid-acceleration at N2 = 80%):
1. `P3 = 12.6 bar`. Steady fuel there: `0.445 kg/s`. So the running line is at `0.445 / 12.6 = 0.0354 kg/s per bar`.
2. The pilot has slammed: the speed loop is asking for more than the valve can pass, over 1.5 kg/s.
3. Acceleration ceiling at 1.38 times the running line: `1.38 × 0.0354 × 12.6 = 0.614 kg/s`. Surge would begin at about `0.0491 × 12.6 = 0.618 kg/s`.
4. Lowest ceiling wins: I deliver 0.614 kg/s. The speed loop wanted two and a half times that. The excess over steady, `0.614 - 0.445 = 0.169 kg/s`, is what's spinning the engine up: `dN2/dt = 0.6 × 0.169 ≈ 10% per second`.
5. "Notice how close 0.614 is to 0.618. That default schedule only works on a brand-new engine. Try the worn one."

**Try it.**
- Basic: "Slam it with the limiters on. Then switch them off and slam again." (Feedback contrasts the two tapes: "With me: 7.0 s to 95%. Without me: a surge at 0.4 s and you never got there.")
- Basic: "Chop to idle with the limiters off." (Flame-out. "The flame needs a minimum richness. I ease the fuel down so it keeps burning.")
- Challenge: "Draw a better schedule. Fastest take-off thrust that doesn't surge on a new engine **and** on a worn one." The bench runs both and reports the slower time. Under 8.0 s on both = success; under 7.5 s = "Expert" (it requires dipping the schedule at the 80% pinch and raising it at both ends). Feedback on a surge with the worn engine: "Fine when new, surges when old. Real schedules leave margin for wear, for a gusty crosswind distorting the intake air, for a cold-soaked engine, and for engine-to-engine differences. That stack of margins is why engines feel slow at the bottom."
- Challenge: "From flight idle." (About 4 s.) "The rule book asks for 95% thrust within 5 s from flight idle. That's why idle in the air is kept higher than idle on the ground: so a go-around is never more than a few seconds away."
- Predict first: "To accelerate fastest I should add: as much fuel as possible / **as much as keeps me just clear of the surge line** / a constant amount."

**Go deeper (Graduate / PhD).**
> - *N-dot control.* Many modern controls schedule the acceleration itself, `dN2/dt` against corrected speed, and close a loop on it, keeping fuel/P3 as a back-up ceiling. Acceleration times then stay consistent as the engine wears; the price is that a worn engine is driven closer to surge to keep the promise.
> - *Integrator management.* Seven loops share one valve; only one is in charge. Each of the others must be kept from winding up (Stop 4) so hand-overs are smooth.
> - *Ratings and derate.* Take-off, maximum continuous, climb and idle are "ratings": tables of thrust against conditions. Airlines usually take off at reduced thrust (assumed-temperature or fixed derate) to save turbine life.
> - *Rules.* 14 CFR 33.73 / CS-E 745 (power or thrust response), 14 CFR 25.119 (go-around: thrust available 8 s after moving the levers from flight idle), 14 CFR 33.28 / CS-E 50 (control systems), overspeed protection independent of the normal control.
> - *Whether I limit temperature myself* differs between engines: some controls protect speeds and pressures automatically and leave the in-flight temperature red line to the crew, with automatic protection only during ground starts **[verify per engine; word generally]**.
> - *Beyond min-max.* The selector lets only one limit act at a time and is conservative near several limits at once. Research alternatives: model predictive control with explicit constraints, and conditionally active limit regulators (Stop 13).
>
> Read: L. C. Jaw & J. D. Mattingly, *Aircraft Engine Controls: Design, System Analysis, and Health Monitoring* (AIAA, 2009), ch. 3 to 5; H. A. Spang III & H. Brown, "Control of jet engines", *Control Engineering Practice* 7 (1999) 1043-1059; J. Csank, R. D. May, J. S. Litt & T.-H. Guo, "Control design for a generic commercial aircraft engine", AIAA 2010-6629 (NASA TM-2010-216811); Walsh & Fletcher, ch. 8 "Transient performance"; H. Richter, *Advanced Control of Turbofan Engines* (Springer, 2012), ch. on limit protection.

**Check yourself.**
1. What does the thrust lever command? (a) Fuel flow directly; (b) **a thrust rating that I translate into a fan speed or pressure-ratio target (right)**; (c) turbine temperature; (d) the metering valve position.
2. Why not simply measure thrust and control it? (a) It would be too slow; (b) **there's no practical thrust sensor on a flying engine, so a measurable stand-in is used (right)**; (c) regulations; (d) thrust doesn't matter.
3. During a slam, the fuel is set by... (a) the speed governor; (b) **the acceleration schedule, because it's the lowest of the ceilings (right)**; (c) the deceleration schedule; (d) the pilot.
4. Reasoning: the acceleration ceiling is written as fuel/P3 rather than plain fuel flow because... (a) P3 is easy to display; (b) **it tracks fuel-air ratio at any altitude, and it cuts fuel by itself if the compressor surges and P3 collapses (right)**; (c) it saves fuel; (d) P3 never changes.
5. Reasoning: a schedule tuned to the edge on a new engine is a bad idea because... (a) new engines are weaker; (b) **wear, intake distortion and engine-to-engine scatter all lower the surge line (right)**; (c) fuel is denser when cold; (d) the pilot may not slam.

**What you can now do:** "Read a fuel/P3 map, explain each limiter, and predict what a control will do in a slam or a chop."

---

### Stop 7 · 00:20 Rotation · Variable geometry & actuators (k5) · Advanced

**Flight line:** "Rotation. Re-shape the compressor while it speeds up."

**Hook:** *Venetian blinds. You don't open them the same amount at noon and at dusk. A compressor's front rows of vanes are blinds, and I tilt them all the way from idle to take-off.*

**Surprise tile:** "To help the compressor at low speed I partly close its front end, and I throw away air it has just compressed. A ten-stage compressor is designed for one speed. At any other speed its front and back disagree about how much air there should be, and my job is to keep the peace."

**Intuition.**
> A compressor squeezes air in many small steps. At full speed each row is shaped to hand the next one exactly the right flow. Air leaving the back is squeezed to a fraction of the volume it had at the front, so the back passage is narrow.
>
> Now run it at 60% speed. It compresses far less, so the air at the back is nowhere near as dense. It's bulky, and it jams in that narrow back passage like ten lanes of traffic meeting a two-lane tunnel. The jam backs up to the front rows. Air there slows right down, meets the spinning blades at too steep an angle, and they stall, the same way a wing stalls.
>
> Two cures, and I use both. **Turn the front vanes** (the variable stator vanes) more closed, so the slow air is steered to meet the blades at a kinder angle. And **open doors** behind the low-pressure compressor (variable bleed valves) to let the surplus spill into the bypass duct, clearing the jam.
>
> As speed rises I open the vanes and shut the doors, following a schedule against speed. I move them with fuel pressure, steered by a tiny electric valve, and I measure where they actually are.

**Bench 7: "Bend the compressor"** (P0).

Canvas left, "the schedule": x = corrected core speed 50 to 105%; y = vane angle, 0° (open) to 40° (closed). A shaded band ±3° about the ideal line; the schedule polyline with three draggable handles at 65, 80, 95%; a live dot. Underneath, a second small trace: bleed-door opening (0 to 100%) against the same x, with two handles. Canvas right, "what the first blade feels" (phone: second tab): a vane and a rotor blade in profile, with three arrows (air leaving the vane, blade speed, air as the blade sees it) and the incidence angle `i` drawn as an arc that turns accent when beyond ±7°. A margin bar: "Surge margin {x} points".

Controls: core speed slider 50 to 100% (or "Accelerate" button: ramps 60 to 100% in 7 s); day temperature ISA -30 to +35 °C; segmented **Schedule / By hand** (by hand: a vane slider the learner works live); fault buttons: "Vanes jammed open", "Vanes jammed closed", "Bleed doors stuck shut".

Model:
```
T25      = 376 K * (288 + dT)/288                 dT = day temperature offset
n2c      = n2 * sqrt(376 / T25)                   corrected speed (relative to the design day)
betaIdeal(n) = 38° * clamp((0.95 - n)/0.30, 0, 1)
vbvIdeal(n)  = clamp((0.82 - n)/0.14, 0, 1)
incidence i  = 0.6 * (betaIdeal(n2c) - beta)                    + is positive when vanes are too open for the speed
actuator:    dbeta/dt = clamp(8*(betaCmd - beta), -30, +30) deg/s   (jammed: beta frozen)
HP margin    SM  = 18 - 1.6*max(0,i) + 0.5*max(0,-i) - (accelerating ? 6 : 0)
booster margin SMb = 15 - 25*max(0, vbvIdeal(n2c) - vbv) - (decelerating ? 6 : 0)
stall if SM < 0 or SMb < 0 (fire the surge effect on the front rows; on a ramp, N2 hangs)
flow capacity = 1 - 0.012*(beta - betaIdeal)        (each degree too closed costs about 1.2% airflow)
efficiency loss = 0.06 * i² percent
if beta > betaIdeal + 12 at n2c > 0.9: max thrust shown as about 70%, EGT +60: "choked off"
```
3D: vanes pitch, unison rings turn, the ram strokes, doors open with a blue puff into the bypass; stalled rows flicker dull orange.

**In the engine (chips).** "Variable vanes" ("The inlet guide vanes and the first three or so stator rows of the HP compressor **[verify count per engine]**. Each vane has a little lever arm."), "Unison rings" ("One ring per row links every lever, so about a hundred vanes move as one."), "Actuator" ("A fuel-pressure ram. Inside it a sensor measures the rod position, twice, once for each of my channels."), "Bleed doors" ("A ring of doors between the two compressors."), "Servo valve" ("A few thousandths of an amp move a tiny jet that steers 60 bar of fuel. That's my power steering.").

**The maths (Advanced).**
1. "Incidence is the angle between where the air is going and where the blade points" (link m: velocity triangles; "rain hitting you at an angle when you run"). Axial speed `V_x`, blade speed `U`: the blade sees the air at `tan β₁ = (U - V_x tan α₁) / V_x`. "At low speed the jam makes `V_x` fall faster than `U`. β₁ grows. Turning the vane (raising α₁) brings it back."
2. "Corrected speed is what the compressor's aerodynamics feel." `N_c = N / √(T_in / T_ref)`. "Hot inlet air has a higher speed of sound, so the same rpm is a lower Mach number. I schedule vanes on corrected speed, not rpm."
3. "The actuator is its own small control loop." `dx/dt = K (x_cmd - x)`, rate-limited; position measured by an LVDT (a transformer whose output changes as an iron core slides in it).

Worked example card: hot day, +30 °C at the intake. `T25 = 376 × 318/288 = 415 K`. At 100% rpm: `N_c = 100% × √(376/415) = 95.2%`. On our schedule the vanes are just reaching fully open there. On a +35 °C day (`N_c = 94.4%`) they sit about 1° short of open. "Same rpm on the gauge, different compressor underneath. That's also why a hot-day take-off has less airflow and less thrust."

**Try it.**
- Basic: "By hand." Press Accelerate and work the vane slider to keep the incidence arc from turning orange for the whole 7 s. Score: seconds inside ±7°. Then: "Now watch me do it" overlays the schedule. Feedback: "You just flew a schedule. Mine is that curve, stored as a table."
- Basic: "Vanes jammed open at idle. Accelerate." (Stalls near 70%: "Front rows stalled. The engine hangs or surges.")
- Challenge: "Vanes jammed closed. How much take-off thrust is left?" (About 70%, hot.) Then: "Which failure would you rather have at take-off? Which on approach?" (two-tap answer with reasoning: closed is the safer direction for surge, costly for thrust. "That's why on many engines the linkage is designed to drift towards closed if it loses pressure **[typical; verify]**.")
- Challenge: "Chop to idle with the bleed doors stuck shut." (Booster stalls: "On the way down it's the low-pressure compressor that's in trouble: the core slows quickly, swallows less, and the booster is left pushing against a closed door.")
- Design: drag the three schedule handles to keep at least 10 points of margin through a 7 s acceleration on a +35 °C day and a -30 °C day.

**Go deeper (Graduate).**
> - *Rotating stall and hysteresis*: once stalled, a compressor may not un-stall until speed or back-pressure has changed a lot; start schedules are designed around it (link m4).
> - *Schedule biasing*: transient resets (more closed during a fast acceleration), rain and hail ingestion logic, and corrections for the temperature the metal has actually reached (a cold engine has bigger tip clearances and less margin).
> - *Other things I move*: transient bleed valves; turbine case cooling valves for **active clearance control** (I blow cool air on the outside of the turbine case to shrink it on to the blade tips and save about 1% fuel at cruise **[typical figure; verify]**: cooling the engine to make it more efficient); on military engines, the nozzle area.
> - *Failure accommodation*: dual-coil servo valves, dual position sensors, and a defined fail-safe drift direction.
> - *Research*: active stall control (sensing the precursors of stall and acting within a few rotor turns), electric actuators replacing fuel-draulics.
>
> Read: N. A. Cumpsty, *Compressor Aerodynamics* (Krieger, 2004), ch. on off-design and stall; Linke-Diesinger, "Compressor airflow control"; Jaw & Mattingly ch. 2; J. D. Paduano, E. M. Greitzer & A. H. Epstein, "Compression system stability and active control", *Annu. Rev. Fluid Mech.* 33 (2001).

**Check yourself.**
1. At low speed the front stages tend to stall because... (a) they spin too fast; (b) **the rear stages can't pass the bulky, barely-compressed air, so flow at the front slows and meets the blades too steeply (right)**; (c) the fuel is cold; (d) the vanes are closed.
2. Closing the variable vanes at low speed... (a) blocks the engine; (b) **steers the slow air on to the blades at a better angle (right)**; (c) raises pressure ratio; (d) saves fuel directly.
3. Vanes are scheduled on corrected speed because... (a) it's easier to measure; (b) **blade aerodynamics depend on Mach number, which depends on speed and inlet temperature together (right)**; (c) rpm sensors drift; (d) tradition.
4. Reasoning: in a rapid deceleration, which compressor is at risk and what helps? (a) HP; close vanes; (b) **the low-pressure booster; open the bleed doors (right)**; (c) the fan; more fuel; (d) none.
5. Bleeding away air you've paid to compress is worth it when... (a) never; (b) **the alternative is a stalled compressor (right)**; (c) at take-off; (d) to cool the cabin.

**What you can now do:** "Explain and sketch a vane and bleed schedule, and predict the symptoms of each actuator failure."

---

### Stop 8 · 01:10 Bird, 1,500 ft · FADEC architecture (k3) · Advanced

**Flight line:** "A thump. One of my sensors is lying. Decide which."

**Hook:** *An airliner has two pilots so one can catch the other's mistake. But when two pilots disagree, who's right? Someone with one watch knows the time. Someone with two is never sure.*

**Surprise tile:** "Two computers aren't automatically safer than one. Two channels that disagree tell you something is wrong, not which one. And two identical channels share everything identical: the same software, the same design, the same bird. Doubling protects you from random failures. It does nothing against a mistake you made twice."

**Intuition.**
> "Full authority" means there's no mechanical back-up behind me. No cable from the lever, no spare hydraulic brain. If I stop, the engine stops being controlled. So I'm built not to stop.
>
> Inside this box there are two of me: channel A and channel B. Each has its own processor, its own power supply, its own wires to its own half of every important sensor, and its own coil in every valve. One of us is in control. The other runs the same sums in step, ready to take over within one tick, about a fiftieth of a second. We swap who leads on every start so a hidden fault in either gets found.
>
> A link between us lets each see the other's sensor readings. Now I can compare. And comparing is where it gets interesting, because every reading has to pass three questions before I believe it:
>
> **Is it possible?** An intake temperature of 300 °C isn't. (Range check.)
> **Could it have changed that fast?** Fan speed can't fall from 90% to zero in a fiftieth of a second. (Rate check.)
> **Does it agree with its twin, and with what the rest of the engine implies?** (Cross-check, and a check against a model.)
>
> If one channel loses too much, the other takes over. If both lose the same sensor, I fall back on an estimate. The aim: any single failure, and many double ones, and the pilot notices nothing but a message.

**Bench 8: "Who do you believe?"** (P0).

Top: the **signal board**, an HTML table styled as an instrument (so it's screen-reader friendly), one row per signal, columns: Signal · Channel A · Channel B · Model says · I'm using · Status.

| Signal | True value in climb | Range | Max change per 20 ms frame | A/B tolerance | Model estimate from |
|---|---|---|---|---|---|
| Fan speed N1 | 90% | 0 to 120% | 1.5% | 1% | N2 (via `n1SS`) |
| Core speed N2 | 96% | 0 to 120% | 1% | 0.5% | N1 |
| Inlet temperature T12 | 8 °C | -60 to +70 | 2 °C | 3 °C | aircraft air data (shown as a third source) |
| Compressor pressure PS3 | 26.0 bar | 0.2 to 45 | 2 bar | 3% | N2 (via `p3SS`) |
| Exhaust temperature EGT | 852 °C | 0 to 1,200 | 15 °C | 25 °C | N2 and fuel flow |
| Lever angle | 68° | 0 to 90 | 5° | 1° | none |
| Metering valve position | 61% | 0 to 100 | 4% | 2% | commanded position |

Values carry small independent noise (0.1% of reading) so they look alive. Channel-A cells are tinted `--sig-a`, B `--sig-b`; invalid cells are hatched grey with the word `INVALID` and the reason (`range`, `rate`, `disagrees`, `no signal`).

Below: two **channel cards** (A and B) with a health bar (0 to 100: 100 minus 12 per invalid input, minus 30 per lost output driver, minus 100 for no power), an "IN CONTROL" tag on one, and the link between them drawn as a line that can be cut. A thrust trace (last 20 s) proves what the pilot feels. A **dispatch line** in mono: `NO FAULTS` / `FLY ON: fix within the long limit` / `FLY ON: fix within the short limit` / `DO NOT DISPATCH` / `THRUST CONTROL LOST`.

Selection logic (run every frame, per signal):
```
valid(x)  = inRange(x) and |x - x_prev| <= maxRate and present
a fault must persist 5 frames to latch INVALID; a latched fault needs 50 good frames to heal; each latch adds 1 to an intermittent counter (3 strikes: stay INVALID until reset)
if valid(A) and valid(B):
     if |A - B| <= tol:  use own channel's value (in-control channel)
     else if model available: use whichever is nearer the model; mark the other INVALID(disagrees)
     else: use the safe-side value (the higher temperature, the higher speed, the lower lever angle); status "DISAGREE: safe side"
if only one valid: use it
if none valid: use the model if there is one (status "SYNTHESISED"); else hold last good value 2 s, then go to a defined safe state for that signal
channel in control: the healthier one, with hysteresis of 15 points; on a tie, stay
link cut: each channel sees only its own sensors; cross-checks become "own versus model" only
```
A toggle **"On-board model"** (on) lets the learner see what the model is worth. A lever control lets them change power (needed to expose a frozen sensor).

**Fault panel** (buttons, each toggles; several may be active). The right-hand column is what the bench must show.

| Button | What it injects | What happens (with the model on) |
|---|---|---|
| Inlet temperature A fails high | T12-A = 120 °C | Range check fails; B used. No thrust change. Dispatch: long limit. |
| Fan speed A wire breaks | N1-A drops to 0 in one frame | Rate check fails; B used. No thrust change. |
| Pressure line A freezes | PS3-A holds its current value | Nothing at first: it passes range and rate and agrees with B. Move the lever: now A and B differ by more than 3%; the model sides with B. Feedback: "A fault that hides until you need the sensor." |
| EGT A drifts | EGT-A ramps +2 °C/s to +60 | At 25 °C apart the cross-check trips; the model sides with B. With the model off: "safe side" picks the higher, the temperature limit pulls thrust back by about 3%: "I've given up thrust for a fault that wasn't in the engine." |
| Wire chafe on harness A | Random 3 of A's signals drop out for 0.1 to 0.4 s at random intervals | Signals flicker; persistence filtering avoids thrash; intermittent counters climb; three strikes latch; channel A's health falls; control passes to B with a thrust blip under 0.5%. |
| Channel A loses power | All A cells blank | B takes over in one frame. Dispatch: short limit. |
| Cut the link | | No visible effect until another fault is added; then cross-checks are weaker. Dispatch: short limit. |
| Both pressure lines freeze (ice) | PS3-A and PS3-B hold | They agree perfectly and are both wrong. On a lever move only the model disagrees; status `SYNTHESISED` for PS3. With the model off: nothing catches it, the acceleration ceiling is computed from a stale pressure, and a slam surges. |
| Same software fault in both | Both channels reset for 0.8 s | Both blank together; the metering valve holds its last position (fail-fixed) for the dropout; thrust wobbles; if the lever was moving, `THRUST CONTROL LOST` shows for the duration. Feedback: "Two channels, one mistake. This is why my software is built the way Stop 12 describes." |
| The bird (scenario) | T12-A fails high + wire chafe on harness A + unbalance set for Stop 11 | The story beat; plays automatically on arrival at the stop, once. |

**Mini-game, "Be the voter"** (first thing in the bench at depth <= 3): six cards, one at a time. Each shows a signal, A's value, B's value, sometimes a model value, and four choices: Use A · Use B · Use the model · Take the safe side. Cases: (1) A = 120 °C, B = 8 °C intake temperature (A is impossible: use B); (2) N1 A = 0%, B = 90%, last frame both 90% (rate: use B); (3) EGT A = 887, B = 852, no model (can't tell: safe side); (4) same with model = 854 (use B); (5) PS3 A = 26.0, B = 26.1, model = 19.5 after a lever pull (both stale: use the model); (6) lever angle A = 68°, B = 52°, no model exists (safe side = lower thrust). Instant feedback with the rule's name. Score out of 6.

**Reliability calculator** (depth >= 3; P1): sliders: failure rate per channel λ (20 to 500 per million hours), flight length t (1 to 15 h), common-cause fraction β (0 to 10%), detection coverage c (90 to 100%). Outputs as three stacked bars on a log scale with a dashed line at the target (10 per million hours):
```
both fail independently in a flight:   (λ t)²  / t      per hour
common cause:                           β λ             per hour
undetected fault in the channel in control: (1 - c) λ   per hour
```

3D: the box lid lifts; two boards; pulses on every harness line in channel colours; failed lines go grey and hatched; the board in control glows; on a swap the glow crosses the link.

**In the engine (chips).** "The box" ("On the fan case: the coolest, calmest place on the engine, on rubber mounts, cooled by air. Built to shrug off lightning."), "Two boards", "The link", "Double sensors" ("One probe, two separate windings."), "Double coils" (in the metering valve's torque motor), "My own generator" ("Each channel has its own winding in it.").

**The maths (Advanced).**
1. "Chance of failing in a flight." For a constant failure rate λ, `P = 1 - e^(-λt) ≈ λt` when small.
2. "Two independent channels both failing." `P ≈ (λt)²`.
3. "But they're never fully independent." With a fraction β of failures hitting both: `P ≈ (λt)² + βλt`.
4. "And a fault I don't notice is as bad as having no spare." With coverage c: add `(1 - c)λt`.

Worked example card: λ = 100 per million hours per channel, 5 h flight. 1. One channel: `λt = 5×10⁻⁴`: one flight in 2,000. Nowhere near good enough. 2. Two, independent: `(5×10⁻⁴)² = 2.5×10⁻⁷`: one in 4 million. 3. Let just 2% of failures be common: `0.02 × 5×10⁻⁴ = 1×10⁻⁵`: one in 100,000. "Forty times worse than the independent sum, from a 2% leak. Common causes, not random double failures, decide how safe a redundant system really is." 4. With 99% coverage: `0.01 × 5×10⁻⁴ = 5×10⁻⁶`. "Also bigger than the double failure. Detecting faults matters as much as having spares."

**Try it.**
- Basic: play "Be the voter" (5 of 6 to pass).
- Basic: "Break me." Inject single faults until the pilot would notice a thrust change. (They can't with one. Feedback: "One failure, no effect. That's the design target.")
- Challenge: "Find the two-fault combination that loses thrust control with the model on." (Channel A power + any B-critical loss, or the common-mode buttons.) Then "Find a single button that does." (Only the common-mode ones.) Feedback: "The dangerous faults aren't the ones that break one of me. They're the ones that break both the same way."
- Challenge: "The hidden one." With "Pressure line A freezes" active, the learner must expose it (move the lever) and say why it was invisible.

**Go deeper (Graduate).**
> - *Time-limited dispatch.* An aircraft may depart with certain FADEC faults present for a limited time (a "short time" of the order of a hundred-odd flight hours and a "long time" of a few hundred **[verify figures]**), justified by a reliability analysis of the degraded system. See SAE ARP5107 and FAA guidance on time-limited dispatch.
> - *Targets.* Loss of thrust control is typically required to be rarer than about 10 events per million engine flight hours for this class **[verify against AC 33.28-1/-3]**.
> - *Architectures.* Dual-channel active/standby is the norm for engines; flight controls often use three or four lanes with voting, and sometimes dissimilar hardware or software. Why engines don't: two engines already give the aircraft a second, independent thrust source.
> - *Analytical redundancy.* Using a model as a third "sensor" is the bridge to Stop 13.
> - *Environment.* Lightning, high-intensity radio fields and vibration qualification follow RTCA DO-160.
> - *Distributed control.* Research aims to replace the one big box and its heavy harness with smart sensors and actuators on a data bus, which needs electronics that survive 200 °C or more.
>
> Read: Jaw & Mattingly ch. 6; Linke-Diesinger, "FADEC"; 14 CFR 33.28 and FAA AC 33.28-3; EASA CS-E 50 with its AMC; SAE ARP5107 (time-limited dispatch); SAE ARP4761 (safety assessment); D. E. Culley et al., "Concepts for distributed engine control", AIAA 2007-5709 (NASA TM-2007-214994).

**Check yourself.**
1. "Full authority" means... (a) the pilot has no say; (b) **there is no mechanical back-up control behind the electronic one (right)**; (c) it controls the whole aircraft; (d) it can exceed limits.
2. A and B disagree about EGT by 35 °C and there's no model. The sensible choice is... (a) average them; (b) trust A, it's in control; (c) **assume the higher one, the safe side for the turbine (right)**; (d) ignore both. (Explanation for (a): "The average of a right and a wrong number is a wrong number.")
3. Why do the channels swap the lead on every start? (a) Even wear; (b) **so a fault in the standby channel is exposed instead of lying hidden until it's needed (right)**; (c) to save power; (d) pilots request it.
4. Reasoning: which threat does a second identical channel NOT reduce? (a) A broken wire; (b) a failed power supply; (c) **an error in the software both run (right)**; (d) a failed processor chip.
5. Reasoning: a sensor frozen at a believable value is caught by... (a) the range check; (b) the rate check; (c) **a cross-check against its twin or a model, and only once conditions change (right)**; (d) nothing, ever.

**What you can now do:** "Reason through a FADEC fault: which checks catch it, what the control falls back to, and whether the pilot notices."

---

### Stop 9 · 06:00 Climb · Bleed & electrical power extraction (k9) · Advanced

**Flight line:** "Climb. The aircraft wants its cut."

**Hook:** *Switch on a car's air conditioning on a hill and you feel the engine sag. An airliner's cabin air, lights, ovens and hydraulics all come out of the engines the same way: borrowed.*

**Surprise tile:** "There are two ways to borrow from a jet engine, and they push it in opposite directions. Tapping compressed air moves the compressor away from surge. Loading the shaft with a generator moves it towards surge. And the same generator that's a rounding error at take-off is a serious burden at idle."

**Intuition.**
> The air you breathe in an airliner cabin was, a few seconds earlier, part-way through an engine's compressor. It's tapped off, hot and squeezed, cooled, and fed to the cabin. That's **bleed air**. It also warms the wing and engine lips against ice.
>
> The electricity comes from a generator on the gearbox, turned by the core shaft. So do the hydraulic pumps.
>
> Both are taxes on the engine. Air I've spent fuel compressing and then give away never reaches the turbine to pay that work back, so I burn more and run hotter for the same thrust. Shaft power the generator takes is power the turbine must make on top of driving the compressor: more fuel again.
>
> On a cool day at cruise nobody notices. On a hot day at a high airport, with the turbine already at its temperature limit, the difference decides whether the aircraft can take off with a full load.

**Bench 9: "The aircraft's cut"** (P0).

Controls: flight phase (segmented): **Hot-day take-off · Cruise · Idle descent**. Bleed slider 0 to 8% of core airflow with ticks "one pack about 1.7%", "two packs about 3.5%", "+ wing and engine anti-ice about 6.5%" (illustrative). Bleed port (segmented): Stage 5 (cooler, cheaper) / Stage 9 (hotter, dearer); at Idle descent Stage 5 is disabled with the note "Not enough pressure at idle: I switch to the high stage automatically." Shaft load slider 0 to 500 kW with ticks "737-size generator about 75 kW", "787-size, no bleed, about 450 kW". Button "Raise idle" (Idle descent only).

Outputs: four horizontal bars with numbers and deltas, thrust held constant: **Fuel flow**, **EGT** (with the limit marked), **Compressor surge margin** (with a minimum of 8 points marked), **Thrust available at the limit**. Beside them, a tiny compressor map sketch whose working line visibly moves down for bleed and up for shaft load (P1).

Model: baselines and exchange rates (illustrative; say so in the help):

| | Hot-day take-off | Cruise | Idle descent |
|---|---|---|---|
| Baseline fuel (kg/s) | 1.20 | 0.35 | 0.09 |
| Baseline EGT (°C), limit | 938, 950 | 780, 925 | 480, 925 |
| Baseline surge margin (points) | 18 | 22 | 14 |
| Per 1% bleed at stage 9: fuel, EGT, margin | +1.2%, +9 °C, +0.8 | +1.5%, +10 °C, +0.8 | +2.5%, +12 °C, +1.0 |
| Stage 5 instead: multiply fuel and EGT effect by | 0.55 | 0.55 | not available |
| Per 100 kW shaft: fuel, EGT, margin | +0.3%, +2 °C, -0.3 | +1.0%, +6 °C, -0.8 | +6%, +15 °C, -3.0 |
| "Raise idle" | - | - | fuel +25%, margin +6, and bleed pressure enough for anti-ice |

If EGT exceeds the limit: thrust available falls 1% per 1.2 °C over, and the bar turns accent with "Over the limit: I must reduce thrust".

3D: bleed ribbons thicken in the ducts, the pressure-regulating valve turns, the generator's cable pulses faster with load, the turbine glows hotter.

**In the engine (chips).** "Stage 5 and stage 9 ports" ("Two taps on the HP compressor. I use the lower, cooler one when it has enough pressure, and switch to the higher one at low power. CFM56-7B: 5th and 9th stages."), "Pressure regulating and shut-off valve", "Precooler" ("Bleed air leaves the compressor at several hundred degrees. Fan air cools it to about 200 °C before it goes into the wing."), "Generator" ("About 90 kVA on a 737. On a 787, which takes almost no bleed air, each engine drives two machines of about 250 kVA."), "Radial drive shaft" ("Everything on the gearbox is a load on the core spool. That matters at idle.").

**The maths (Advanced).**
1. "What bleed air cost to make." Compressor work put into each kilogram up to the tap: `w = c_p (T_bleed - T_inlet)`. Power thrown away: `P = ṁ_bleed w`.
2. "Why bleed raises turbine temperature." The turbine still has to drive the whole compressor, with less gas passing through it: each kilogram must give up more energy, so it must arrive hotter.
3. "Why the two taxes move surge margin opposite ways." The turbine inlet is a choked throat: it passes a fixed "corrected flow". *Bleed* means the compressor delivers more air than the throat has to swallow: the compressor is relieved; its working line drops, away from surge. *Shaft load* means the turbine needs hotter gas to make the extra power; hotter gas is bulkier; the throat passes less mass; the compressor is throttled; its working line rises towards surge.
4. "Why idle is the hard case." Shaft load as a fraction of turbine power: `P_load / P_turbine`.

Worked example card:
1. Cabin air. Rules call for about 0.25 kg of fresh air per person per minute (0.55 lb/min). 180 people: `45 kg/min = 0.75 kg/s`, so about 0.375 kg/s per engine. Core airflow at cruise is about 20 kg/s: a bleed of nearly 2%.
2. Its cost: tapped at about 200 K above intake temperature: `P = 0.375 × 1005 × 200 ≈ 75 kW` per engine of compressor work, given to the cabin.
3. The generator: 75 kW. At take-off the HP turbine makes about 25 MW: the load is 0.3%. At idle the same turbine makes about 1 MW: now it's 7.5%. "Same toaster, twenty-five times the burden."

**Try it.**
- Basic: "Hot-day take-off, two packs on stage 5. You're over the limit by about 5 °C. Get under it without giving up thrust." (Solution: bleed to zero: "packs off" or fed from the APU. Feedback: "A real procedure: the bleeds-off take-off.")
- Basic: "At cruise, find which costs more fuel: 2% bleed from stage 9, or 150 kW of shaft power." (3.0% against 1.5%. "That gap is the argument for the more-electric aircraft. The 787's makers claimed a few percent of fuel from it **[cite as a manufacturer claim]**.")
- Challenge: "Idle descent into icing: 3% bleed for anti-ice plus 300 kW electrical. Keep surge margin above 8 points." (14 + 3 - 9 = 8: marginal; any more load fails; the fix is Raise idle.) Feedback: "This is why idle isn't one number. I raise it when the aircraft's demands need it, and descent then burns more fuel."
- Predict first: "Taking air out of the compressor makes surge: more likely / **less likely** / no different."

**Go deeper (Graduate).**
> - *Handling bleeds are the same physics used on purpose* (Stop 7): open a bleed, lower the working line.
> - *More-electric and hybrid engines.* Large electrical offtakes, especially from the HP spool at low power, squeeze surge margin and raise idle. Proposed answers: generators on the LP spool, power transfer between spools, energy storage to cover transients, and control laws that coordinate the electrical system with the engine ("turbine electrified energy management").
> - *Installation accounting.* Thrust and fuel-burn figures are quoted "uninstalled" or "installed" with stated bleed and power offtakes; comparing engines without checking this is a classic mistake (link c4).
> - *Air quality.* Bleed air shares the compressor with oil-lubricated bearings behind seals; seal design and monitoring are an active topic.
>
> Read: Walsh & Fletcher, ch. 5 to 7 (off-design, bleed and power offtake effects); Moir & Seabridge, *Aircraft Systems*, pneumatic and electrical chapters; M. Sinnett, "787 no-bleed systems", *Boeing AERO* Q4 2007; J. W. Chapman & J. S. Litt, "Control design for an advanced geared turbofan engine", AIAA 2017-4820, and related NASA work on turbine electrified energy management (2019 onwards) **[verify citations]**.

**Check yourself.**
1. Cabin air on most airliners comes from... (a) a separate compressor in the tail; (b) **the engine's compressor, tapped part-way along (right)**; (c) the exhaust; (d) ram air only.
2. For the same thrust, taking bleed air makes turbine temperature... (a) fall; (b) **rise (right)**; (c) stay the same; (d) oscillate.
3. Reasoning: a generator load matters most at idle because... (a) the generator spins slowest; (b) **the turbine's own power is smallest there, so the same load is a far bigger share (right)**; (c) fuel is coldest; (d) bleed is off.
4. Which lowers compressor surge margin? (a) Opening a bleed; (b) **adding shaft load (right)**; (c) both; (d) neither.
5. Reasoning: a "bleeds-off" take-off is used on hot days at high airports to... (a) cool the cabin; (b) **recover the thrust that the temperature limit would otherwise take away (right)**; (c) reduce noise; (d) protect the generator.

**What you can now do:** "Estimate what a given bleed or electrical load costs in fuel and temperature, and say which way it moves surge margin."

---

### Stop 10 · 11:00 Cloud, FL180 · Anti-ice & environmental systems (k12) · Advanced

**Flight line:** "Cloud ahead. Spend heat now, or pay with a fan blade later."

**Hook:** *A car's heated windscreen clears frost before you drive. My intake lip is the same idea, except the heater is air at several hundred degrees stolen from the compressor, and what I'm protecting is a fan turning 80 times a second just behind it.*

**Surprise tile:** "The worst icing isn't in the coldest air. It's between about 0 and -20 °C, where cloud droplets are still liquid though they're below freezing, and they freeze the instant they touch metal. At -40 °C the water is already ice and mostly bounces off. And stranger: engines have lost power from ice that formed deep inside the warm core, in air at -50 °C that looked clear, because tiny ice crystals partly melted on warm metal and stuck."

**Intuition.**
> Cloud droplets can stay liquid well below 0 °C if nothing disturbs them. My intake lip disturbs them at 130 metres a second. They freeze on contact and build a rough crust. That crust spoils the airflow into the fan, and when a lump lets go it goes straight through the blades.
>
> So the lip is hollow, and when the crew (or an ice detector) asks, I open a valve and fill it with hot air bled from the compressor. The skin stays warm enough that droplets stay liquid or boil off.
>
> The trick is to heat **before** the ice forms. That's *anti*-icing. Melting ice that's already there (de-icing) means a slab comes off in one piece.
>
> The heat isn't free: it's bleed air, the tax from the last stop. With anti-ice on I run hotter, my thrust limit drops a little, and at idle I have to speed up to supply enough heat.
>
> The fan blades themselves aren't heated. They throw ice off by spinning. On the ground in freezing fog the crew runs the engine up now and then to shed it.

**Bench 10: "Through the cloud"** (P0).

Canvas: the intake lip in cross-section (a "D" shape with the hot-air ring pipe inside), droplets streaming in from the left, ice drawn as a white crust whose shape changes with temperature (near 0 °C: clear, lumpy "glaze" with two horns; colder: white, pointed "rime"). Skin coloured by temperature. Beside it two vertical bars: **Heat needed** and **Heat supplied** (kW). Readouts: ice thickness (mm), skin temperature, EGT change, "Surface: Dry / Wet, running back / Icing".

Controls: outside air temperature +5 to -45 °C; cloud water 0 to 1.0 g/m³; **Anti-ice** toggle; engine power (segmented: Climb / Idle descent / Idle raised); a "Fly 2 minutes" button that runs time at 10x. Depth >= 4: scenario button "Ice crystals at altitude".

Model:
```
V = 130 m/s; lip catch area A = 0.25 m²; catch efficiency E = 0.6
liquid water available: LWCeff = LWC if T_air > -40 °C, tapering linearly to 0 between -30 and -40
catch = LWCeff * V * A * E          (kg/s; LWC in kg/m³: 0.5 g/m³ -> about 0.0098 kg/s)
unheated skin temperature Ts0 = T_air + 3        (air warms a little as it rams on to the lip)
freezing fraction f = clamp((0 - Ts0)/5, 0, 1)   (no ice warmer than about -3 °C air; everything freezes on impact below about -8 °C)
ice growth d(thick)/dt = f * catch / (900 * 0.5)  m/s    (0.5 g/m³ at -10 °C -> about 1.3 mm per minute)
heat needed to keep the lip clean by evaporating what lands:
   Qneed = 0.45*(40 - Ts0) + catch*(4.19*(40 - T_air) + 2500)    kW        (about 48 kW at -10 °C, 0.5 g/m³)
heat needed just to stay above freezing (wet):  Qwet = 0.45*(3 - Ts0) + catch*4.19*(3 - T_air)
heat supplied: Qai = mdotB * 1.005 * (Tb - 150)   with (mdotB, Tb) = (0.25 kg/s, 450 °C) in climb, (0.10, 250) at idle, (0.18, 330) at raised idle
   -> 75 kW, 10 kW, 33 kW
anti-ice on:  Qai >= Qneed: Dry, no ice.   Qwet <= Qai < Qneed: Wet; water runs back and re-freezes behind the heated zone at 30% of the unheated growth rate ("runback ice").   Qai < Qwet: icing at (1 - Qai/Qwet) of the unheated rate.
existing ice with anti-ice switched on: melts from underneath; if thick > 4 mm it sheds as one piece after 5 s: event "ICE SHED INTO FAN", set world.vib.u += 300, flash the fan
unheated ice sheds by itself at thick > 12 mm
anti-ice on: EGT +12 °C in climb, +15 °C at idle; N1 limit -0.8%
```
Ice-crystal scenario: T_air = -50 °C, altitude FL370, lip stays clean whatever the settings; a second indicator "Core ice" (0 to 10) grows by 1 every 8 s at Idle descent, every 20 s in Climb; at 6 a lump sheds into the HP compressor: N1 rolls back 15% for 5 s and the surge effect fires once; at 10: flame-out. A button "Open bleed doors" (the real software fix) dumps it: core ice falls by 3 per press, costs a brief 2% thrust dip.

3D: droplets (point sprites) stream into the intake; the white crust grows on the lip mesh; with anti-ice on, the hot-air pipe and the lip skin glow through the temperature ramp; a shed lump tumbles into the fan.

**In the engine (chips).** "Hollow lip" ("The D-duct."), "Anti-ice valve and duct" ("Compressor air, several hundred degrees, piped forward."), "Fan blades" ("Not heated. Spin sheds the ice. In freezing conditions on the ground, procedures call for a periodic run-up, of the order of 70% fan speed for half a minute every half hour on some engines **[verify; say 'for example']**."), "Inlet temperature probe" ("Electrically heated, or it would ice over and lie to me."), "Cabin air packs" ("The same bleed air, cooled by squeezing it more, dumping the heat, then letting it expand through a little turbine until it's near freezing. A refrigerator with air as the refrigerant. Cabin pressure is held at the equivalent of about 1,800 to 2,400 m altitude.").

**The maths (Advanced).**
1. "How much water hits the lip." `ṁ_w = LWC · V · A · E`.
2. "How fast it builds if it all freezes." `dh/dt = ṁ_w / (ρ_ice A_ice)`.
3. "Heat to stop it: warm the water and boil it off, and make up what the cold airflow carries away." `Q = ṁ_w [c_w (T_s - T_air) + L_v] + h A_s (T_s - T_aw)`.
4. "Heat available from bleed." `Q = ṁ_b c_p (T_b - T_out)`.

Worked example card: 1. `LWC = 0.5 g/m³`, `V = 130 m/s`, `A = 0.25 m²`, `E = 0.6`: `ṁ_w = 0.0005 × 130 × 0.25 × 0.6 = 0.0098 kg/s`: a tablespoon every second and a half. 2. Left alone at -10 °C: `0.0098 / (900 × 0.5) = 2.2×10⁻⁵ m/s`: 1.3 mm a minute, 2 cm in a 15-minute cloud. 3. To evaporate it from a 40 °C skin: `0.0098 × (4.19 × 50 + 2500) = 26.5 kW`, plus about 21 kW carried off by the cold airflow (`0.45 kW/K × 47 K`): about 48 kW. 4. Bleed: `0.25 kg/s × 1.005 × (450 - 150) = 75 kW` in climb. Enough. At idle: 10 kW. Not enough. "That's why I raise idle when anti-ice is on."

**Try it.**
- Basic: "Fly four minutes through cloud at -10 °C, 0.5 g/m³, without anti-ice (press Fly 2 minutes twice). Then switch it on." (Ice reaches about 5 mm, then sheds as one piece into the fan 5 s after the heat comes on. Feedback: "Late is worse than early. Heat first, cloud second.")
- Basic: "Sweep the temperature. Where does ice start, where is it fastest, where does it stop?" (Starts a few degrees below zero, fastest from about -8 °C down to -30 °C, gone by -40 °C. Success: the learner marks three points on the slider within ±4 °C of -3, -8 and -40.)
- Challenge: "Idle descent through cloud at -8 °C, 0.6 g/m³, anti-ice on. Keep the lip clean." (Needs about 52 kW to stay dry. Idle gives 10 kW and raised idle 33 kW: both leave the lip wet with runback ice; only Climb power, 75 kW, or a thinner cloud keeps it dry. Feedback: "The honest answer is that at very low power you can't fully protect. So I raise idle, and procedures limit time at low power in icing.")
- Challenge (Graduate): the ice-crystal scenario: keep core ice below 6 for 2 minutes at idle descent.

**Go deeper (Graduate / PhD).**
> - *Ice-crystal icing.* Since the 1990s more than a hundred engine power-loss events have been linked to flight through high concentrations of ice crystals near big tropical storm systems, at altitudes and temperatures where classic icing can't happen. Crystals partly melt on warm compressor surfaces and build up; shed ice causes surge, flame-out or damage. Responses included changed bleed-door scheduling in control software and new certification conditions (14 CFR Part 33 Appendix D; Part 25 Appendix O for large droplets).
> - *Running-wet against fully evaporative design*, runback ice, and electro-thermal systems (the 787 heats its wing leading edges electrically).
> - *Certification:* 14 CFR 33.68 / CS-E 780 (induction system icing), Appendix C to Part 25 (the classic envelope of droplet size, water content and temperature), ice-slab ingestion tests (33.77).
> - *Detection and modelling:* ice detectors (a vibrating probe whose frequency drops as ice loads it), ice-accretion codes (NASA LEWICE and GlennICE), and the collection-efficiency calculation behind our "E = 0.6".
> - *Environmental control:* the air cycle machine (bootstrap cycle), ozone converters, cabin pressure schedules; electric compressors on bleedless aircraft.
>
> Read: J. G. Mason, J. W. Strapp & P. Chow, "The ice particle threat to engines in flight", AIAA 2006-206; FAA AC 20-147A (turbojet, turboprop and turbofan engine induction system icing and ice ingestion); SAE AIR1168/4 (ice, rain, fog and frost protection); Moir & Seabridge, environmental control chapter; B. L. Messinger, "Equilibrium temperature of an unheated icing surface as a function of air speed", *J. Aeronaut. Sci.* 20 (1953).

**Check yourself.**
1. Engine anti-ice heat comes from... (a) electric heaters; (b) the exhaust; (c) **hot air bled from the compressor (right)**; (d) hot oil. (Explanation for (a): "On some newer aircraft parts are electric, and probes are; the big intake lip on most engines uses bleed air." For (d): "Oil does warm a few small parts on some engines, such as the spinner or struts, but not the lip.")
2. Icing is usually worst at... (a) -50 °C; (b) **a few degrees to about 20 degrees below zero, where droplets are liquid but supercooled (right)**; (c) +5 °C; (d) any temperature equally.
3. Anti-ice should be switched on... (a) once ice is visible; (b) **before entering icing conditions (right)**; (c) only on the ground; (d) after landing.
4. Reasoning: why does switching anti-ice on raise idle speed? (a) To warm the cabin; (b) **at low power there isn't enough hot bleed air to supply the heat needed (right)**; (c) to shed fan ice; (d) regulations only.
5. Reasoning: ice-crystal icing surprised engineers because... (a) crystals are heavier; (b) **it happens in very cold air that holds no liquid water, on warm surfaces inside the engine (right)**; (c) it melts the lip; (d) it only affects propellers.

**What you can now do:** "Estimate ice build-up and the heat to prevent it, and explain what anti-ice costs the engine."

---

### Stop 11 · 42:00 Cruise, FL370 · Vibration & oil debris monitoring (k7) · Graduate

**Flight line:** "Cruise. Quiet. Listen: something is out of balance."

**Hook:** *A doctor's stethoscope doesn't see your heart. It hears one rhythm among all the body's noise and knows what a healthy one sounds like. I listen to my shafts the same way. And I check the oil for crumbs.*

**Surprise tile:** "The heavy side of a spinning rotor is usually not where the rotor bulges outward. Above a certain speed it's on the opposite side. So you can't find a heavy blade by looking for where it shakes hardest. And the sensor that gives the earliest warning of a failing bearing isn't the vibration pickup. It's a magnet in the oil, hundreds of hours ahead."

**Intuition.**
> That bird at 1,500 ft took a small piece out of one fan blade. Twenty grams. The fan now has a heavy side, and a heavy side on a wheel turning 77 times a second pulls the whole engine round in a tiny circle, 77 times a second. You know this one: it's a washing machine on spin with the towels on one side.
>
> A crystal pickup near the front bearing feels every shake on the engine: both shafts, the gearbox, the airflow, the airframe. It's a mess. But I know exactly how fast each shaft is turning, from the speed sensors. So I listen only at that exact rhythm and ignore everything else. That's a **tracking filter**, and it turns a roar into two clean numbers per shaft: how big, and at what angle round the wheel.
>
> With size and angle, a mechanic can bolt a small weight at the right place on the spinner and cancel it. That's trim balancing.
>
> Bearings and gears give a different warning. Long before they shake, they shed tiny flakes of steel into the oil. A magnet in the oil return line collects them. More flakes, bigger flakes: trouble coming.

**Bench 11: "Listen"** (P0). Three tabs.

*Tab A, "Spectrum".* Top canvas: 0.25 s of the raw pickup signal (a mess). Bottom canvas: its spectrum, 0 to 400 Hz, amplitude in "vibration units". Controls: fan speed 1,000 to 5,200 rpm (core speed follows: `N2rpm = 8,700 + 1.11 × N1rpm`); unbalance 0 to 2,000 g·cm (starts at 1,200: "the bird"); toggle "Tracking filter"; depth >= 4: toggle "Bearing fault" (P2).
```
fs = 2048 Hz, N = 1024 samples (2 Hz resolution), Hann window, own radix-2 FFT (about 40 lines)
f1 = N1rpm/60;  f2 = N2rpm/60
r = N1rpm / 2900            (2,900 rpm = the fan rotor's critical speed, damping ratio z = 0.08)
H(r)   = r² / sqrt((1 - r²)² + (2 z r)²)
lag(r) = atan2(2 z r, 1 - r²)       (0 well below critical, 90° at it, towards 180° above)
a1 = 0.002 * u * H(r)        units          (u in g·cm; 1,200 g·cm at 4,600 rpm -> about 3.9 units)
x(t) = a1 sin(2π f1 t - lag + φu) + 0.3 sin(2π f2 t + 1.1) + 0.15 sin(2π 2 f1 t) + noise (σ = 0.4)        φu = angle of the heavy spot
tracking filter: I = (2/N) Σ x cos(2π f1 t), Q = (2/N) Σ x sin(2π f1 t), amplitude = sqrt(I² + Q²), phase = atan2(Q, I), averaged over the last 4 blocks
```
Spectrum peaks get direct labels: "Fan, once per turn: 76.7 Hz", "Core, once per turn: 230 Hz". With the tracking filter on, two big readouts: "Fan 3.9 units at 212°", "Core 0.3 units". An advisory line at 4.0 units (dashed accent; "a typical cockpit advisory level on some aircraft **[verify]**"). Sweeping speed through 2,900 rpm shows the peak swell (resonance) and the phase swing through 90°.

*Tab B, "Balance it".* A polar plot (the fan seen from the front, 0° at the top marked by the once-per-turn tooth). The measured vibration is an arrow (length = units, angle = phase). A ring of 12 weight positions on the spinner (every 30°), weights 0 to 60 g at 25 cm radius (so up to 1,500 g·cm). Procedure buttons: "1 Measure", "2 Add a trial weight (30 g at 0°) and measure", "3 Work out the fix", "4 Fit it and measure". Physics: `V = α (U + W)` as complex numbers, with `α = 0.002 H(r) e^(-i lag)` unknown to the learner, `U` the unknown unbalance (1,200 g·cm at a random angle), `W` the weights fitted. Step 3 at depth <= 3 shows the vector construction animated ("the trial weight moved the arrow by this much, in this direction; so one gram here moves it that much; to cancel the arrow I need..."); at depth >= 4 the learner enters mass and angle themselves: `α = (V1 - V0)/W_t`, `W_c = -V0/α`. Nearest available: the bench then lets them split the fix across two adjacent holes. Success: residual under 0.5 units.

An explicit moment for the surprise: after step 1, ask "Where is the heavy spot? Tap the fan." Most will tap where the arrow points. Reveal the true heavy spot (about 170° away at cruise speed): "Above its critical speed a rotor spins about its centre of mass, so the heavy side sits on the inside of the whirl. That's why we never guess. We add a known weight and see what changes."

*Tab C, "Oil".* A timeline, 0 to 600 flight hours, advanced by a button "Fly another 25 hours". Two trend plots: chips caught per 25 h (bars) and tracked core vibration (line). A drawing of the magnetic plug with the particles on it; tapping it shows a magnified view: fine grey fuzz (normal wear), or bright flat flakes (bearing surface fatigue), or curled slivers (gear or machining debris).
```
t_s = hidden start of a bearing spall, uniform in 150..350 h
chips per 25 h = Poisson(2) fuzz + (t > t_s ? round(3 * exp((t - t_s)/60)) flakes : 0)
core vibration = 0.3 + noise 0.05 + (t > t_s + 200 ? 0.02*(t - t_s - 200) : 0)
bearing fails at t_s + 260 h -> "IN-FLIGHT SHUTDOWN"
```
Choices each step: Keep flying · Inspect the plug · Remove the engine. Scoring: removed between the first flakes and 30 h before failure: "Well judged: {h} hours of warning used, {h} left in hand." Before any flakes: "Unnecessary removal. A shop visit is hugely expensive; fuzz is normal." Failure: "The oil told you {n} hours ago. Vibration only spoke up at the end."

3D: fan orbit exaggerated, accent dot on the nicked blade, a small weight dot appears on the spinner when fitted and the orbit shrinks; chips gather on the plug.

**In the engine (chips).** "Front bearing pickup", "Rear frame pickup", "Once-per-turn marker" (the odd tooth from Stop 1), "Spinner balance holes", "Magnetic chip detector", "Oil return line" ("Each bearing chamber has its own return, so where the chips are tells you which bearing.").

**The maths (Graduate).**
1. "Unbalance force grows with speed squared." `F = m e ω² = u ω²`, with `u = m r` the unbalance.
2. "How the rotor answers" (the Jeffcott rotor; link s6): amplitude `A = (u/M) r² / √((1 - r²)² + (2ζr)²)`, phase lag `φ = atan(2ζr / (1 - r²))`, `r = ω/ω_critical`. "Far above critical, A tends to u/M and φ to 180°: the heavy spot hides on the inside."
3. "Picking out one rhythm." Multiply the signal by a sine and a cosine at the shaft frequency and average: everything not at that frequency averages to zero. `I = (2/T)∫ x cos ωt dt`, `Q = (2/T)∫ x sin ωt dt`.
4. "The spectrum." The discrete Fourier transform, `X_k = Σ x_n e^(-2πi kn/N)`; frequency resolution `Δf = f_s / N`; highest visible frequency `f_s / 2`.
5. "Balancing with a trial weight." `α = (V₁ - V₀)/W_t`, `W_c = -V₀/α`.

Worked example card: 1. 20 g lost at 0.6 m radius: `u = 0.020 × 0.6 = 0.012 kg·m` (1,200 g·cm). 2. Fan at 4,600 rpm: `ω = 4600 × 2π/60 = 482 rad/s`. `F = 0.012 × 482² ≈ 2,790 N`: the weight of about 280 kg, swinging round 77 times a second, from a nick you could cover with a coin. 3. Resolution: `2048 / 1024 = 2 Hz`; the fan line at 76.7 Hz lands between bins 38 and 39, which is why we use a window.

**Try it.** Basic: "Find the fan's once-per-turn peak in the mess, then switch the tracking filter on." Basic: "Sweep the speed and find the critical speed." (Within ±100 rpm of 2,900.) Challenge: Tab B to under 0.5 units. Challenge: Tab C, "Well judged" outcome. Predict first: the heavy-spot tap.

**Go deeper (PhD).**
> - *Bearing diagnostics.* A defect on a race produces impacts at characteristic frequencies (ball pass outer/inner, set by geometry and speed) that modulate a high-frequency resonance; envelope analysis (band-pass, rectify, spectrum) reveals them. Hard on engines because the paths to the sensor are long and the background is loud.
> - *Order tracking* resamples the signal at equal shaft angles so speed changes don't smear the spectrum.
> - *Inductive oil debris sensors* count and size each ferrous and non-ferrous particle in the full oil flow, in flight; cumulative mass against time gives a far smoother trend than plug inspections.
> - *Blade health:* tip-timing (measuring each blade's arrival time at casing probes) detects blade vibration and cracks without contact.
> - *Aliasing:* the fan's blade-passing tone (18 × 77 Hz ≈ 1.4 kHz) lies above half our sampling rate; without an analogue filter before sampling it would fold down and appear as a false low-frequency peak.
> - *From detection to prognosis:* turning trends into "remaining useful life" with uncertainty. Exercise 7 does this with NASA's C-MAPSS data.
>
> Read: R. B. Randall, *Vibration-based Condition Monitoring* (Wiley, 2nd ed. 2021); J. M. Vance, F. Y. Zeidan & B. Murphy, *Machinery Vibration and Rotordynamics* (Wiley, 2010); A. J. Volponi, "Gas turbine engine health management: past, present, and future trends", *J. Eng. Gas Turbines Power* 136 (2014) 051201; SAE ARP1839 (guide to aircraft turbine engine vibration monitoring systems) and SAE AIR1828 (guide to engine lubrication system monitoring) **[verify document numbers]**.

**Check yourself.**
1. A tracking filter... (a) removes all vibration; (b) **measures vibration only at a shaft's own rotation frequency, using the speed signal (right)**; (c) filters the oil; (d) tracks the aircraft.
2. Double the shaft speed, same unbalance. The unbalance force... (a) doubles; (b) **quadruples (right)**; (c) is unchanged; (d) halves.
3. Well above its critical speed, a rotor's heavy spot is... (a) where it bulges outward; (b) 90° ahead; (c) **nearly opposite the bulge (right)**; (d) impossible to locate.
4. Reasoning: why add a trial weight instead of calculating the fix from the first measurement? (a) Tradition; (b) **the size and angle of the engine's response to a unit unbalance are unknown until you measure them (right)**; (c) to warm the bearings; (d) the first reading is always wrong.
5. Reasoning: bright flat flakes appear on the plug and vibration is normal. (a) Ignore: vibration is the better sensor; (b) **take it seriously: bearing fatigue sheds debris long before it shakes (right)**; (c) add oil; (d) balance the fan.

**What you can now do:** "Read a spectrum, extract a once-per-turn vector, balance a rotor with one trial run, and judge an oil-debris trend."

---

### Stop 12 · 1:38:00 Descent · Certified software & hardware (k11) · Graduate

**Flight line:** "Descent. A fair question: why should 180 people trust my code?"

**Hook:** *Imagine homework where every sentence must point to the question it answers, every question must have a sentence, a second person re-checks all of it, and you keep the receipts for forty years. That's how my software is written.*

**Surprise tile:** "The strictest software standard in aviation doesn't tell engineers how to write code, and it never claims the code has no bugs. Testing can't prove that: an engine control has more possible states than there are atoms in the engine. What the standard demands instead is evidence: that every requirement became code, that every line of code exists because of a requirement, and that both were checked by someone who didn't write them."

**Intuition.**
> At Stop 8 you found my real weakness. Wires break at random; two channels cover that. But a mistake in my logic is in both channels at once. No amount of spare hardware helps.
>
> So the defence against design errors isn't redundancy. It's process: a disciplined way of building and checking that makes mistakes hard to make and hard to miss. For software it's a document called DO-178C. For complex chips, DO-254.
>
> It starts by asking: if this function went wrong, how bad could it be? Five answers, from "catastrophic" down to "no effect", give five assurance levels, A to E. Fuel control and overspeed protection are Level A.
>
> Then, for Level A, 71 objectives. The flavour:
> - Every requirement is written down, reviewed, and traced to the code that implements it and the tests that check it.
> - Every piece of code traces back to a requirement. Code with no reason to exist is a defect, even if it works.
> - Tests come from the requirements, not from reading the code.
> - Then you measure how much of the code those tests exercised. For Level A, every condition in every decision must be shown to matter on its own.
> - The people who verify aren't the people who wrote it.
>
> It's slow, and it's most of the cost. It's also a large part of why engine control software has the safety record it has.

**Bench 12: "Sign the release"** (P0). A three-round game; each round is one card; a progress strip shows "Classify · Cover · Trace · Sign".

*Round 1, "How bad if it fails?"* Six function cards to drag (or pick with a menu: keyboard and touch equivalent) into five bins: A catastrophic · B hazardous · C major · D minor · E no effect.

| Function | Expected (typical) | Feedback |
|---|---|---|
| Fuel metering control law | A | "A wrong answer here, in both channels of both engines at once, could mean no controllable thrust." |
| Overspeed protection | A | "A turbine disc that overspeeds can burst, and nothing contains a burst disc." |
| Thrust reverser in-flight inhibit | A | "Deployment in flight has been fatal." |
| Ground start sequencing | B or C accepted | "A bad start damages an engine at the gate: costly, rarely dangerous. The real level comes from the safety assessment." |
| Vibration display to the cockpit | C or D accepted | "Misleading, but the crew have other cues." |
| Maintenance fault-log formatting | D or E accepted | "Annoying for mechanics; no effect on the flight." |

A note under the bins: "Real levels are assigned by the aircraft and engine safety assessments (SAE ARP4761), and in practice a whole FADEC application is usually developed to Level A because its functions can't be cleanly separated."

Then a level dial (A to E) with the counts: A: 71 objectives, 30 needing independence, structural coverage to MC/DC. B: 69, 18, decision coverage. C: 62, 5, statement coverage. D: 26, 2, none. E: 0. (DO-178C Annex A.)

*Round 2, "Cover it."* The decision, shown as code and as a small logic diagram:

```
cut_fuel = overspeed AND (NOT test_mode OR airborne)
```
A truth table of all 8 rows (three inputs, the outcome computed). The learner ticks rows to form a test set. Three meters, one per condition, light when the chosen set contains a pair of rows that differ **only** in that condition and give different outcomes (unique-cause MC/DC). Goal: all three lit with the fewest tests. Minimum is 4 (N + 1). One valid set: (overspeed, test_mode, airborne) = (T,F,F) (F,F,F) (T,T,F) (T,T,T). Feedback when they light all three with 4: "Four tests instead of eight. For a decision with 20 conditions: 21 instead of 1,048,576." If they pick tests that execute the line but leave a meter dark: "You ran the line. You haven't shown that `airborne` ever changes the answer. If it were wired wrong, these tests would still pass."

Then a planted bug: "The code actually says `overspeed AND (NOT test_mode AND airborne)`. Does your test set catch it?" The bench runs their set against the buggy version and shows which test fails. (An MC/DC set always catches this one; a statement-coverage set of one test may not.)

*Round 3, "Trace it."* A three-column graph: 5 requirements, 6 code blocks, 6 tests, with link lines. Three defects are planted: a requirement with no test ("Never checked"), a code block linked to no requirement ("Why does this exist? Unexplained code is a hazard: remove it or write the requirement"), and a test linked to no requirement ("Testing something nobody asked for"). The learner taps the three orphans. Then one more: a parameter table ("torque calibration data") shown as a separate file with no verification link: "Data counts too."

*Sign.* A release card fills in: "Level A · 71 of 71 objectives · independence: yes" and an outlined button "Sign the release". Pressing it stamps the card (a 300 ms scale-and-settle, none under reduced motion) and marks the bench done.

3D: very close on the two boards; as tests are ticked in round 2, traces on the boards light in sequence; untraced code shows as a dim patch that lights accent when found.

**In the engine (chips).** "Processor boards" ("Deliberately modest chips: well understood beats fast."), "Independent overspeed protection" ("A separate circuit that can shut fuel off without asking my main software."), "Data-loading plug" ("Each engine's own calibration and rating data. It's part of what's certified.").

**The maths (Graduate).**
1. "Severity sets the allowed probability" (per flight hour, for the aircraft-level failure condition): catastrophic 10⁻⁹, hazardous 10⁻⁷, major 10⁻⁵, minor 10⁻³.
2. "You can't test your way to 10⁻⁹." To show a failure rate below λ with reasonable confidence by testing alone needs of the order of `1/λ` failure-free hours: 10⁹ hours is 114,000 years. "So the argument for software is about process and evidence, not statistics."
3. "Coverage counting." A decision with N independent conditions: exhaustive testing needs `2^N` cases; MC/DC needs at least `N + 1`.

Worked example card: 1. World airliner fleet: about 25,000 aircraft flying about 3,500 h a year each: roughly 10⁸ flight hours a year. A 10⁻⁹-per-hour event would then be expected about once a decade across the whole fleet, per catastrophic failure condition. 2. `cut_fuel` above: N = 3, so 4 tests against 8. A real mode-logic decision with 12 conditions: 13 against 4,096.

**Try it.** The three rounds are the Try it. Basic = rounds 1 and 3. Challenge = round 2 with the minimum set and the planted bug. Extra challenge (PhD): "Write an MC/DC set for `(A AND B) OR (C AND D)`" with the same meter UI (minimum 5).

**Go deeper (Graduate / PhD).**
> - *A real one.* In May 2015 an Airbus A400M crashed after take-off from Seville on a test flight. Investigators found that calibration data for the engines' torque measurement had been wiped from three engines' control units during software installation; the engines then did not respond correctly to the thrust levers. The code did what it was written to do. The data it needed was missing. That is why configuration data is treated as seriously as code (DO-178C calls these "parameter data items"). **[Summarise carefully from the published accounts; keep to these facts.]**
> - *The family of standards:* SAE ARP4754A/B (aircraft and system development), ARP4761 (safety assessment), RTCA DO-178C (software) with supplements DO-331 (model-based development), DO-332 (object-oriented), DO-333 (formal methods), DO-330 (tool qualification); DO-254 (complex electronic hardware such as FPGAs); DO-160 (environmental tests). FAA AC 20-115D recognises DO-178C; AC 33.28-3 covers engine controls.
> - *Model-based development.* Control laws are designed as block diagrams and code is generated automatically; the generator must be qualified or its output verified.
> - *Compilers and object code.* At Level A, where the compiler produces object code not directly traceable to source, that too must be verified.
> - *Formal methods and abstract interpretation* can prove the absence of whole classes of error (overflow, division by zero) for all inputs, something testing never can.
> - *Multi-core processors and machine learning* are the open problems: interference between cores breaks timing analysis; learned functions have no requirements to trace to in the classic sense (see EASA's AI concept papers).
>
> Read: RTCA DO-178C (2011) and DO-254 (2000); L. Rierson, *Developing Safety-Critical Software: A Practical Guide for Aviation Software and DO-178C Compliance* (CRC Press, 2013); K. J. Hayhurst et al., *A Practical Tutorial on Modified Condition/Decision Coverage*, NASA/TM-2001-210876; N. Leveson, *Engineering a Safer World* (MIT Press, 2011; free online) for the systems view.

**Check yourself.**
1. A software assurance level is set by... (a) how big the program is; (b) **how severe the consequences of its failure could be (right)**; (c) the programming language; (d) the processor.
2. DO-178C Level A proves the software has no bugs. (a) True; (b) **False: it requires evidence of a rigorous, traceable, independently checked process (right)**.
3. Code that works but traces to no requirement is... (a) a bonus; (b) harmless; (c) **a finding: it must be removed or justified (right)**; (d) allowed at Level A only.
4. Reasoning: why isn't a second identical channel a defence against software errors? (a) It is; (b) **both channels run the same software and would make the same mistake at the same moment (right)**; (c) channel B has no software; (d) software never fails.
5. MC/DC for a decision with 6 conditions needs at least... (a) 6; (b) **7 (right)**; (c) 12; (d) 64 tests.

**What you can now do:** "Assign a plausible assurance level, build an MC/DC test set for a decision, and audit a requirements-code-test trace."

---

### Stop 13 · 2:05:00 Shutdown, and 5,000 flights later · Model-based & robust control (k10) · PhD / research

**Flight line:** "Shutdown. Now the deepest trick: carry a model of yourself in your head."

**Hook:** *A good thermostat learns your house. It knows that on a cold morning the heating must start 40 minutes early, and if the house warms slower than expected, it suspects an open window. It has a picture of the house in its head and keeps checking the picture against reality.*

**Surprise tile:** "My most valuable sensors don't exist. Thrust, surge margin and turbine entry temperature are the things I actually care about, and none can be measured in flight. A model running beside the engine can estimate all three. And a warning from the theory: the mathematically 'optimal' controller can be arbitrarily fragile. The paper that proved it has a three-word abstract: 'There are none.'"

**Intuition.**
> All flight I've controlled things I can measure because they stand in for things I can't. Fan speed for thrust. A fuel/pressure ratio for surge margin. Exhaust temperature for turbine temperature. Each stand-in needs a safety margin, because the link between the stand-in and the real thing drifts as the engine wears.
>
> Suppose instead I carried a small simulation of this engine and ran it in step with the real one. Same fuel in, same conditions. If the real engine's readings drift from the simulation's, the difference is information. A filter nudges the simulation's "health" knobs (compressor efficiency, turbine efficiency, flow capacities) until the two agree again.
>
> Now the simulation is a twin of **this** engine, today, with its wear and its bird damage. I can ask the twin things I can't ask the engine: what's your thrust? How far from surge? I can control those directly, with smaller margins. I can check each sensor against what the twin expects. And I can watch the health knobs drift across thousands of flights and say when this engine will need the workshop.
>
> The nudging rule is called a Kalman filter. Its whole character is one balance: how much do I trust my model, against how much do I trust my sensors?

**Bench 13: "The twin"** (P0 for tab A; P1 for tabs B and C).

*Tab A, "Estimate".* Plot 1: true turbine efficiency change `h` (dashed; it is only known because this is a simulation, and the label says so) and the estimate `ĥ` with a shaded ±2σ band. Plot 2: the two measurements as dots (core speed deviation, EGT deviation). Plot 3: the "surprise" each new EGT reading causes (the innovation), which should look like noise when the filter is healthy.

Controls: scenario (segmented): **Bird at 20 s** (h steps from 0 to -2%) / **Slow wear** (h ramps to -2.4% over 120 s, standing for thousands of flights); slider "How fast can the engine change?" (process noise `q_h`, log scale 10⁻⁶ to 10⁻², initial 10⁻⁶; Reset returns to 10⁻⁴); slider "How noisy are my sensors?" (measurement-noise scale 0.1 to 10, default 1); Run / Reset.

Model (time step 0.1 s, 120 s run; the speed loop holds core speed):
```
truth:    n[k+1] = n[k] + (dt/τ)(-n[k] + u[k] + 0.8 h[k]),   τ = 1.0 s           n = core speed deviation, %
          h = turbine efficiency deviation, % (scenario)
          egt[k] = 12 u[k] - 3 n[k] - 9 h[k] + b[k]                              °C deviation; b = sensor bias (tab B)
          speed loop: u = 3 e + I, I += 3 e dt, e = 0 - n_meas
          measured: n_meas = n + N(0, 0.1²),  egt_meas = egt + N(0, 3²)
filter state x = [n, h]:   F = [[1 - dt/τ, 0.8 dt/τ],[0, 1]],  B = [dt/τ, 0]ᵀ,  H = [[1, 0],[-3, -9]],  D = [0, 12]ᵀ
          Q = diag(1e-4, q_h),  R = diag(0.1², 3²) * scale
predict:  x⁻ = F x + B u;   P⁻ = F P Fᵀ + Q
update:   y = z - (H x⁻ + D u);   S = H P⁻ Hᵀ + R;   K = P⁻ Hᵀ S⁻¹;   x = x⁻ + K y;   P = (I - K H) P⁻
order each step: take the measurement, update, record the estimate, then predict to the next step; start with x = 0, P = identity
```
Readouts after a run: "Caught the change in {t} s" (time for ĥ to come within 0.3% of truth), "Jitter ±{x}%" (standard deviation of ĥ over the last 20 s), and derived from the twin: "EGT margin lost: {9 × |ĥ| + 12 × extra fuel} °C", "Estimated thrust: unchanged (fan speed held)", "Estimated surge margin: -{0.8 × |ĥ|} points". Feedback names the trade: low `q_h` = smooth and slow; high = quick and twitchy.

*Tab B, "Tired turbine or lying thermometer?"* Adds a third state `b` (EGT sensor bias, random walk, `q_b = 10⁻⁴`), true `b` steps to +15 °C at 40 s; `h` steps to -1.5% at 70 s. A toggle **"Core speed sensor available"**. A 2D inset plots the filter's uncertainty in the (h, b) plane as a 2σ ellipse from `P`. A readout: "Can I tell them apart? rank of the observability matrix: {r} of 3".
- With the speed sensor: the ellipse shrinks to a dot; both estimates find their true values (about -1.5% and +14 °C) **[checked]**.
- Without it (only EGT): the ellipse collapses into a long thin streak along the line `-9 h + b = constant` (strictly, along the unobservable direction); the filter settles confidently on a wrong split (about h = -2.8%, b = 0) **[checked]**. Rank 2 of 3. Feedback: "One thermometer can't tell you whether the turbine got worse or the thermometer did. Both raise the reading. I need a second, different view."
- Button "Wiggle the lever" (adds a ±1 unit square wave to the speed target for 10 s): it does **not** help here **[checked]**. Feedback: "Still stuck. This isn't about patience or cleverness: through this one sensor, wear and bias look identical at every instant. That's what unobservable means."
- Compute rank from `[H; HF; HF²]` with a small Gaussian-elimination routine and tolerance 10⁻⁶.

*Tab C, "Five thousand flights"* (P1). x-axis: flights 0 to 5,000. True `h` declines by 0.0006% per flight with random scatter, and recovers +0.4% at each compressor wash (every 800 flights): a sawtooth. One noisy take-off EGT-margin snapshot per 10 flights is fed to a scalar Kalman filter (state: margin and its slope). The learner sets the removal threshold (EGT margin 0 to 20 °C) and reads the filter's forecast: "At this rate: workshop in about {n} flights (between {lo} and {hi})." A fan plot of the forecast uncertainty. Ties to Exercise 7.

3D: the wireframe twin over the engine. When the estimate is off, the twin's spin and glow differ visibly from the engine's; as ĥ converges they lock. At the "bird" moment the engine's glow rises a touch and the twin follows a second later.

**In the engine (chips).** "Where the twin lives" (the FADEC boards: "The same processor, a few hundred lines of model."), "What feeds it" (the sensors of Stop 1), "What it gives back" ("Estimated thrust, margins and temperatures; a vote on each sensor; a health report for the airline.").

**The maths (PhD).**
1. "State-space form." `x[k+1] = F x[k] + B u[k] + w`, `z[k] = H x[k] + D u[k] + v`, with `w ~ N(0, Q)`, `v ~ N(0, R)` (link f3).
2. "Predict, then correct" (the five lines above). "K is a dial between 0 (ignore the sensors) and H⁻¹ (ignore the model). The filter sets it from the two uncertainties."
3. "Scalar case, to see it." For a slowly wandering quantity measured directly: `P⁻ = P + q`, `K = P⁻ / (P⁻ + r)`, `P = (1 - K) P⁻`. Steady state: `P⁻ = (q + √(q² + 4qr)) / 2`.
4. "Observability." You can recover the state from the outputs only if `O = [H; HF; HF²; ...]` has full rank. "With 10 health knobs and 7 sensors it doesn't: the problem is under-determined. Practical filters estimate a smaller set of 'tuners' chosen to capture as much as possible of what matters."
5. "From estimating to controlling." LQG = Kalman filter + optimal state feedback (LQR). Each alone has excellent guaranteed margins. Together, none are guaranteed. Robust design asks instead: what's the worst the model could be wrong, and is the loop still stable and good enough? Shape the sensitivity `S = (I + GK)⁻¹` and complementary sensitivity `T = GK(I + GK)⁻¹` with weights and minimise the worst-case gain (H∞).

Worked example card: scalar filter, `q = 0.01`, `r = 1`. `P⁻ = (0.01 + √(0.0001 + 0.04))/2 = 0.105`. `K = 0.105/1.105 = 0.095`. "Each new reading moves my estimate 9.5% of the way towards it. That's a memory of about 1/K ≈ 10 readings. Make q a hundred times larger: `P⁻ = 0.62`, `K = 0.38`: a memory of under three readings. Quicker, noisier." Then: our engine, h = -2% under speed control: fuel rises by `0.8 × 2 = 1.6` units; `EGT = 12 × 1.6 + 9 × 2 = +37 °C`. "A 2% loss of turbine efficiency has cost 37 °C of margin (illustrative numbers)."

**Try it.**
- Basic (any depth; the sliders are plain-language): "Bird scenario. Catch the change within 4 s with jitter under ±0.03%." **[checked]**: `q_h` = 10⁻⁵ gives 9.5 s and ±0.01%; 10⁻⁴ gives 3.3 s and ±0.02% (passes); 10⁻³ gives 1.4 s and ±0.05% (too twitchy). Start the slider at 10⁻⁶ (28 s) so the learner has to find the sweet spot.
- Challenge: "Slow wear. Now which setting is best?" (A smaller `q_h`: the right filter depends on what you expect to happen.)
- Challenge: Tab B: predict whether the filter can separate bias from wear without the speed sensor; then test; then explain the streak.
- Challenge (P1): Tab C: choose a threshold and wash interval that avoid any exceedance while not removing the engine more than 200 flights early.
- Stretch (P2) "Control what you care about": a toggle on the Stop 6 bench that replaces the fixed acceleration schedule by a limit on estimated surge margin from the twin: the worn engine then accelerates as fast as its own surge line allows and no faster.

**Go deeper (PhD / research).**
> - *The famous abstract.* J. C. Doyle, "Guaranteed margins for LQG regulators", *IEEE Trans. Automatic Control* 23 (1978) 756-757. Abstract: "There are none." It launched robust control.
> - *Engines were the test case.* The F100 Multivariable Control Synthesis programme (1970s) applied LQR to a real turbofan; H∞ and gain-scheduled/linear-parameter-varying designs followed; none has displaced scheduled PI with min-max selection in civil service, largely because of certification and the need to explain every behaviour.
> - *Model-based engine control and performance-seeking control:* using the twin to control thrust and margins directly, and to re-optimise schedules in flight for the engine as it actually is.
> - *The tuner problem:* choosing which combination of health parameters to estimate when there are fewer sensors than unknowns (optimal tuner selection minimises the error in the quantities you care about).
> - *Constraints:* model predictive control handles limits explicitly instead of through min-max logic; real-time guarantees are the obstacle.
> - *Open questions:* certifying adaptive and learning-based controllers; estimators that stay valid through transients and sensor faults; hybrid-electric engines with more actuators than a human can schedule by hand; distributed control architectures; prognostics with honest uncertainty.
>
> Read: D. Simon, *Optimal State Estimation: Kalman, H∞, and Nonlinear Approaches* (Wiley, 2006); S. Skogestad & I. Postlethwaite, *Multivariable Feedback Control* (2nd ed., Wiley, 2005); H. Richter, *Advanced Control of Turbofan Engines* (Springer, 2012); Jaw & Mattingly ch. 7 to 9; S. Garg, "Aircraft turbine engine control research at NASA Glenn Research Center", NASA/TM-2013-217821; J. S. Litt et al., "A survey of intelligent control and health management technologies for aircraft propulsion systems", NASA/TM-2005-213622; D. L. Simon & S. Garg, "Optimal tuner selection for Kalman filter-based aircraft engine performance estimation", *J. Eng. Gas Turbines Power* 132 (2010) 031601; A. Saxena, K. Goebel, D. Simon & N. Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation", PHM 2008 (the C-MAPSS data set).

**Check yourself.**
1. An on-board model lets the control estimate... (a) only what sensors already measure; (b) **quantities that can't be measured, like thrust and surge margin (right)**; (c) fuel price; (d) nothing useful.
2. Raising the filter's process noise for health (believing the engine can change quickly) makes the estimate... (a) slower and smoother; (b) **faster and noisier (right)**; (c) biased; (d) unchanged.
3. With only an EGT sensor, the filter can't separate turbine wear from sensor bias because... (a) the filter is badly tuned; (b) **both produce the same change in the one thing measured: the pair isn't observable (right)**; (c) EGT is too noisy; (d) wear is too slow.
4. Reasoning: why can't a filter estimate 10 health parameters from 7 sensors? (a) Not enough processor power; (b) **fewer independent equations than unknowns: many combinations fit the data equally well (right)**; (c) the sensors are too slow; (d) it can, easily.
5. Reasoning: "LQG has no guaranteed margins" means... (a) LQG never works; (b) **optimal for the assumed model can still be arbitrarily sensitive to model error, so robustness must be checked or designed in (right)**; (c) Kalman filters are unstable; (d) margins don't matter.

**What you can now do:** "Write and tune a Kalman filter for a health parameter, test observability, and explain what model-based control buys and what makes it hard to certify."

---

## 7. Analogy table and glossary

### 7.1 Everyday-analogy table (render this as a section at the end of the flight list in the sheet, titled "Think of it like...")

| Idea | Everyday hook | Stop |
|---|---|---|
| A sensor | A meat thermometer and a tyre gauge | 1 |
| Thermocouple voltage comes from a temperature difference | You only feel a draught when two rooms are at different temperatures | 1 |
| Sensor lag | A bathroom scale that takes a moment to settle | 1, 5 |
| Averaging probes round a ring | Asking eight people round a campfire how warm they are, and missing the one sitting in the smoke | 1 |
| Speed pickup | A card clicking in bicycle spokes: count the clicks | 1 |
| Fuel pump plus bypass | A heart that always pumps plenty while small valves take what each organ needs | 2 |
| Metering valve at constant pressure drop | A tap on a water tower: steady pressure behind it, so the flow depends only on how far you open it | 2 |
| Fuel-oil heat exchanger | Warming your hands on a mug: the tea cools, your hands warm, both wanted that | 2 |
| Starting | A lawnmower cord: spin it first, then it catches | 3 |
| Hot start | A barbecue lit with too little draught: all flare, no airflow | 3 |
| Bowed rotor | A sausage left on one side of the grill: it curls | 3 |
| Feedback | Adjusting a shower by hand | 4 |
| Delay in a loop | A hotel shower with a long pipe: you over-correct both ways | 4 |
| Integral action | A patient friend who keeps nudging until it's exactly right | 4 |
| Integrator windup | Pushing a stuck door harder and harder, then falling through when it gives | 4 |
| Gain scheduling | Steering gently on the motorway and briskly in a car park | 4 |
| Calibration | Checking a kitchen scale with a bag of sugar | 5 |
| Acceleration limiter | A waiter with a full tray: hurries, never runs | 6 |
| Lowest-wins, highest-wins | Several cautious passengers each saying "no faster than this", and you obey the most cautious | 6 |
| Flat rating and EGT margin | A speed limiter set below what the car could do, so it lasts | 6 |
| Surge | Blowing too hard into a thin straw: it chokes and coughs back | 6, 7 |
| Variable stator vanes | Venetian blinds | 7 |
| Compressor mismatch at low speed | Ten motorway lanes meeting a two-lane tunnel | 7 |
| Bleed doors | An overflow slot on a sink | 7 |
| Servo valve | Power steering: a small effort directs a big one | 7 |
| Dual channel | Two pilots; and the person with two watches | 8 |
| Range and rate checks | "That can't be right" and "it can't have changed that fast" | 8 |
| Common-mode failure | Two alarm clocks plugged into the same socket in a power cut | 8 |
| Bleed air and power offtake | A car's air-con sapping the engine on a hill | 9 |
| Idle sensitivity to load | A cyclist asked to carry a bag: nothing downhill, everything on a steep climb | 9 |
| Anti-ice | A heated windscreen, switched on before the frost | 10 |
| Supercooled droplets | A bottle of water from the freezer that turns to slush when you tap it | 10 |
| Air cycle cooling | A spray can going cold as it empties | 10 |
| Unbalance | A washing machine walking on spin | 11 |
| Tracking filter | Hearing your own name across a noisy room | 11 |
| Trial-weight balancing | Adding a coin to a wobbly ceiling fan blade and seeing if it gets better or worse | 11 |
| Chip detector | Finding metal filings in a car's oil at a service | 11 |
| Assurance levels | Checking a text message once; checking a will many times | 12 |
| Traceability | A recipe where every ingredient is used and every step has a reason | 12 |
| MC/DC | Checking that each switch in a hallway really controls the light on its own | 12 |
| On-board model | A thermostat that has learned your house | 13 |
| Kalman gain | Deciding how much to trust the sat-nav against your own eyes | 13 |
| Observability | You can't tell from the bathroom scale alone whether you gained weight or the scale drifted | 13 |
| Robustness | A bridge built for lorries heavier than any expected | 13 |

### 7.2 Glossary (dotted-underline terms; also searchable)

Each entry: term, expansion, one line. Write them in the teacher's voice.

AGB (accessory gearbox: the box of gears on the engine that drives pumps and generators) · APU (auxiliary power unit: the small engine in the tail that supplies air and electricity on the ground) · bleed air (compressed air tapped from the compressor) · bypass valve (spills spare fuel back to the pump) · CCDL (cross-channel data link: how my two halves compare notes) · channel (one of my two complete computers) · corrected speed (rpm adjusted for inlet temperature, the speed the blades "feel") · DAL (design assurance level, A to E) · DO-178C (the software assurance standard) · DO-254 (the same for complex chips) · EEC (electronic engine control: the box; with its sensors and valves it makes the FADEC) · EGT (exhaust gas temperature) · EGT margin (how far below the limit the engine runs at full power; shrinks with wear) · EHSV (electro-hydraulic servo valve: my power steering) · EPR (engine pressure ratio: exhaust pressure over inlet pressure, a stand-in for thrust) · FADEC (full authority digital engine control) · flame-out (the fire goes out) · flat rating (same thrust every day up to a corner temperature) · FMV (fuel metering valve) · FOHE (fuel-oil heat exchanger) · gain (how hard a controller reacts to an error) · HMU / FMU (hydromechanical or fuel metering unit: the block holding the metering and bypass valves) · HP / LP (high-pressure / low-pressure spool: the core shaft and the fan shaft) · hung start (stuck below idle) · hot start (too hot during start) · IDG (integrated drive generator) · innovation (the surprise in a new measurement) · Kalman filter (the rule for blending a model and measurements) · LOTC (loss of thrust control) · LVDT (a position sensor: a transformer with a sliding core) · MC/DC (modified condition/decision coverage) · N1, N2 (fan speed, core speed, in % of a reference) · observability (whether the measurements can reveal the state) · PI / PID (proportional, integral, derivative control) · PMA (permanent magnet alternator: my own generator) · PS3 / P3 (pressure at the compressor exit) · RTD (resistance temperature detector) · RU, ratio unit (fuel flow divided by compressor pressure) · surge (airflow through the compressor breaks down and reverses) · surge margin (how far the compressor runs from surge) · T12, T25, T3, T4 (temperatures at the fan inlet, HP compressor inlet, compressor exit, turbine entry) · thermocouple (two metals joined; makes a voltage from a temperature difference) · TLA / TRA (thrust lever angle) · TLD (time-limited dispatch) · tracking filter (listens only at a shaft's own frequency) · VBV (variable bleed valve: the doors) · VSV (variable stator vane) · windup (an integrator that kept counting while the actuator was stuck at a limit).

---

## 8. Hands-on exercises (`exercises/` folder)

Deliver these files with the page. The sheet has an "Exercises" list (reachable from the flight list, from the finish screen and from each relevant stop's "Try it" as "Take it further in Python"). Each row: title, level pill, time estimate, what you need, link to the file (`exercises/ex01_spool_pid.py`), and a "What you'll find" line. The page itself makes no network requests for them; they are relative links.

### 8.1 Conventions

- Plain `.py` scripts with `# %%` cell markers (they run top to bottom with `python ex01_spool_pid.py` and open as notebooks in VS Code, Spyder or via Jupytext). Only `numpy`, `scipy`, `matplotlib`. The logger also needs `pyserial` (say so at the top of that file only).
- Each file starts with a docstring: goal, what you'll learn, time, prerequisites (tree ids), and how to run. Then numbered tasks marked `# TASK n:` with `...` or `raise NotImplementedError` where the learner writes code, and `# CHECK:` lines that assert on their answer with a friendly message ("Not yet: your overshoot is 31%; look at anti-windup.").
- **Solutions hidden until asked:** complete versions live in `exercises/solutions/` with the same names. The top of each exercise says: "Stuck for more than 15 minutes? The worked solution is in solutions/. Try the hint first." Each task has a `HINTS` dictionary printed by `hint(n)`. On the page, each exercise row has a "Show worked solution" disclosure that reveals the solution's explanation text and the link; closed by default.
- `exercises/README.md`: setup (`python -m venv`, `pip install numpy scipy matplotlib pyserial`), list of exercises, safety note for the rig.
- Every plot: labelled axes with units, limits drawn dashed, same colour meanings as the page where practical.
- Each script must run in under 20 s on a laptop and be tested before shipping (run every solution file; run every exercise file to confirm it fails only at the first unfinished task with the friendly message).

### 8.2 The exercises

**ex01_spool_pid.py · Intermediate · 60 min · "Tune the idle governor" (k1; needs f4, f9).**
Model: the Bench 4 loop (first-order spool, actuator lag 0.08 s, delay 0.06 s, sensor lag 0.05 s, controller at 20 ms with saturation). Tasks: (1) simulate the open-loop step and read τ from the 63% point; (2) P control: sweep Kp, plot leftover error against Kp, compare with `1/(1+Kp)`; (3) find the ultimate gain and period by simulation, compare with the phase-crossover calculation (`scipy.optimize.brentq` on the phase equation); (4) PI with `Ki = Kp/τ`; (5) Ziegler-Nichols PI (`Kp = 0.45 Ku`, `Ki = 1.2 Kp/Pu`), compare overshoot; (6) big step with saturation: show windup, implement clamping anti-windup; (7) repeat the tuning at τ = 0.35 s and build a three-point gain schedule; interpolate; simulate an idle-to-take-off sequence of steps. Stretch: Bode plot with `scipy.signal`, read gain and phase margins. Solution prints a table of overshoot and settling time for each design and the expected values from §6 Stop 4.

**ex02_schedules.py · Advanced · 75 min · "Slam without surge" (k2; needs k1, m4).**
Model: §5.1 and §5.2 exactly (functions provided: `wf_ss`, `p3_ss`, `ru_surge`, `step`). Tasks: (1) plot the map: running line, surge and flame-out boundaries; (2) implement the min-max selector; (3) slam with and without limiters; plot the trajectory on the map and the time traces; (4) optimise a five-point acceleration schedule for minimum time to 95% N1 subject to a 5% margin to the worn-engine surge line (`scipy.optimize.minimize` with a penalty, or a hand search); (5) show that a schedule on plain fuel flow (not fuel/P3) fails when "altitude" halves P3; (6) replace the schedule with an N-dot loop (target `dN2/dt` against N2) and compare new and worn engines. Expected numbers: the table in §5.2.

**ex03_fuel_metering.py · Intermediate · 30 min · "Size the hole" (k4; needs f1).**
Tasks: (1) orifice equation, compute area for idle, cruise, take-off; (2) pump flow against speed, bypass flow and recirculation heat across a flight; (3) fuel temperature at the nozzles against fuel flow; find the flight phase where it peaks; (4) required pump displacement from the windmill-relight case with a worn pump. Units checked with small helper asserts (link f1).

**ex04_start.py · Intermediate · 45 min · "The start window" (k8).**
Model: Bench 3. Tasks: (1) plot starter, drag and lit torque against N2; find maximum motoring speed and self-sustaining speed with `brentq`; (2) simulate starts with fuel on at 12, 15, 18, 22, 25%; plot peak EGT against fuel-on speed; (3) weak air and hot-and-high cases; (4) write the abort logic (hot, hung, no light) as a small state machine and test it on the tired-engine case.

**ex05_vibration_fft.py · Graduate · 75 min · "Listen to a rotor" (k7; needs s6).**
Synthetic data generated in the file (seeded): two shaft tones, a harmonic, noise, optional bearing-fault impacts (an exponentially decaying 3 kHz ring repeated at a ball-pass frequency of 3.57 × the core frequency, sampled at 20 kHz for that part). Tasks: (1) FFT with and without a Hann window; explain leakage; (2) a synchronous tracking filter using a once-per-turn pulse train; amplitude and phase; (3) run-up: speed sweeps 1,000 to 5,200 rpm in 60 s; plot a spectrogram (`scipy.signal.spectrogram`) and a Bode plot of once-per-turn amplitude and phase against speed; identify the critical speed and damping ratio (half-power method); (4) single-plane balancing with a trial weight, complex arithmetic; verify the residual; (5) envelope analysis to reveal the bearing fault (band-pass, Hilbert, FFT); (6) show aliasing by down-sampling without a filter. Solution includes the expected critical speed 2,900 rpm, ζ = 0.08.

**ex06_kalman_health.py · PhD · 90 min · "Build the twin" (k10; needs f3, k2).**
Model: Bench 13. Tasks: (1) simulate the truth with the speed loop; (2) write the Kalman filter (five lines) and estimate `h`; (3) sweep `q_h`; plot detection time against steady jitter: the trade-off curve; (4) add the bias state; compute the observability matrix rank with and without the speed sensor (`numpy.linalg.matrix_rank`); plot the (h, b) covariance ellipse; (5) innovation whiteness test (autocorrelation) as a filter health check; (6) use the estimate as analytical redundancy: detect a failed EGT sensor by thresholding normalised innovations; (7) stretch: extended Kalman filter on the nonlinear §5 model estimating a fuel-need multiplier. Solution states expected values: steady-state gains, detection times at three `q_h` settings.

**ex07_cmapss_health.py · Graduate · 120 min · "When will this engine need the workshop?" (k7, k10; real data).**
Data: NASA's Turbofan Engine Degradation Simulation Data Set (C-MAPSS), from the NASA Prognostics Center of Excellence data repository (search "NASA PCoE turbofan engine degradation simulation data set"; the download is a zip containing `train_FD001.txt`, `test_FD001.txt`, `RUL_FD001.txt` and three more subsets; the URL has moved over the years, so the README gives the search phrase as well as the current link **[verify link at build time]**). Format: space-separated, 26 columns: unit number, cycle, 3 operating settings, 21 sensors. FD001: 100 training engines run to failure, one operating condition, one fault mode. The learner puts the files in `exercises/data/`.
**Synthetic fallback:** `make_synthetic_cmapss.py` writes files in the same format (100 engines, lifetimes 130 to 360 cycles, 21 sensors of which 7 are constant, the rest = baseline + sensitivity × health index + noise, health index following `1 - exp(a (t - T_fail))`-style accelerating degradation), so the exercise runs offline. The script prints which data source it found.
Tasks: (1) load and plot three sensors for five engines against cycle; (2) drop the sensors that never change (in FD001: sensors 1, 5, 6, 10, 16, 18, 19) and z-score the rest; (3) build a single health index (first principal component via `numpy.linalg.svd`, sign-fixed so it rises with wear); (4) smooth it with the scalar Kalman filter from ex06; (5) remaining-useful-life model: piecewise-linear target capped at 125 cycles, linear regression on the smoothed sensors (closed form), evaluate on the test set with RMSE and the asymmetric scoring function from the PHM08 challenge (`s = Σ exp(-d/13) - 1` for early predictions `d < 0`, `exp(d/10) - 1` for late ones); discuss why late is punished harder; (6) plot predicted against true; (7) stretch: similarity-based prognosis (match the test trajectory to library trajectories). Solution notes the RMSE range a simple linear model should reach on FD001 (roughly 18 to 22 cycles **[typical of published simple baselines; verify when run]**).

**ex08_bleed_offtake.py · Advanced · 30 min · "The aircraft's cut" (k9; needs c4)** (P1). Exchange-rate bookkeeping for a mission: fuel cost over a 2-hour flight of bleed against electric cabin supply; idle surge-margin budget.

### 8.3 The rig: K-type thermocouple and pressure sensor on an Arduino (k13)

Files: `exercises/rig/README.md` (everything below, written as a lab sheet), `exercises/rig/k13_rig/k13_rig.ino`, `exercises/rig/logger.py`, `exercises/rig/analyse.py`, `exercises/rig/solutions/analyse_solution.py`, `exercises/rig/sample_log.csv` (a recorded-looking synthetic log so the analysis can be done without hardware).

**Safety (put this first, in plain words, on the page and in the README).**
- A heat gun's air is 300 to 600 °C at the nozzle. It burns skin instantly and can ignite paper, cloth, sawdust and many plastics. Clamp it; point it away from you and from anything that burns; work on metal, ceramic tile or brick; keep a clear metre around it; never leave it running; let the nozzle and probe cool for several minutes before touching. Have a fire blanket or extinguisher within reach.
- Under 18: do the heat-gun parts with an adult. A hair dryer (about 60 to 90 °C) does every experiment except the highest-temperature points, and is the recommended start.
- Boiling water scalds. Use a stable pan, keep the electronics and laptop away from it and from steam.
- Keep the Arduino, breadboard and USB cable out of the hot air stream; only the thermocouple tip goes in. Thermocouple amplifier boards are not isolated: use an insulated (ungrounded) probe, or don't let a bare junction touch earthed metal.
- The syringe pressure test stays under 2 bar absolute by design. Don't connect the sensor to a compressor, a tyre or anything stronger. Wear eye protection when compressing the syringe.

**Parts** (about £35 / US$45 without the heat source; names are examples, any equivalent works).

| Part | Notes |
|---|---|
| Arduino Uno R3 or Nano (5 V) | any 5 V AVR board |
| K-type thermocouple amplifier breakout with a MAX31855 | SPI; built-in cold-junction correction; 0.25 °C steps; -200 to +1350 °C range for the chip. Breakouts usually include level shifting for 5 V boards. (A MAX6675 board also works: 0 to 1,024 °C, 0.25 °C steps; change the library.) |
| K-type thermocouple, glass-fibre insulated bead, about 1 m | fast (bare bead). Optional second probe: 3 mm stainless-sheathed, to compare time constants. |
| Absolute pressure sensor MPX5700AP (15 to 700 kPa, 5 V, analogue out) | or any 0 to 5 V ratiometric absolute sensor; for the breakout-board route a BMP280 is fine for ambient only |
| 60 ml syringe and 30 cm of silicone tube to fit the sensor port | for the Boyle's-law test |
| Breadboard, jumper wires, USB cable | |
| 100 nF capacitor | across the pressure sensor supply, close to it |
| Heat source: hair dryer first; heat gun with adult supervision | |
| Stand or clamp, ceramic tile, ruler | |

**Wiring** (also drawn as an inline SVG on the page, pins labelled, 14 px text):

| From | To |
|---|---|
| MAX31855 Vin | Arduino 5V (3.3 V if your board has no regulator) |
| MAX31855 GND | GND |
| MAX31855 DO | D12 |
| MAX31855 CS | D10 |
| MAX31855 CLK | D13 |
| Thermocouple yellow (+) / red (-) (ANSI colours; IEC is green +, white -) | T+ / T- screw terminals. If the reading goes down when heated, swap them. |
| MPX5700AP pin 1 (Vout) | A0 |
| MPX5700AP pin 2 (GND) | GND |
| MPX5700AP pin 3 (Vs) | 5V, with 100 nF to GND |

**Sketch outline** (`k13_rig.ino`; uses the Adafruit MAX31855 library; ship complete, commented code, about 60 lines):
```
#include <SPI.h>
#include "Adafruit_MAX31855.h"
Adafruit_MAX31855 tc(13 /*CLK*/, 10 /*CS*/, 12 /*DO*/);
void setup(){ Serial.begin(115200); while(!tc.begin()){ Serial.println("# no thermocouple board"); delay(500);} Serial.println("ms,tc_C,cj_C,p_kPa"); }
void loop(){
  static unsigned long next = 0; unsigned long now = millis(); if (now < next) return; next = now + 100;      // 10 Hz
  double t = tc.readCelsius(), cj = tc.readInternal();
  long acc = 0; for (int i = 0; i < 16; i++) acc += analogRead(A0);                                            // average 16 ADC samples
  double v = (acc / 16.0) * 5.0 / 1023.0;
  double p = (v / 5.0 - 0.04) / 0.0012858;                                                                      // MPX5700 transfer function, kPa
  if (isnan(t)) { Serial.print("# fault "); Serial.println(tc.readError()); return; }                           // open circuit, short to GND or VCC
  Serial.print(now); Serial.print(','); Serial.print(t, 2); Serial.print(','); Serial.print(cj, 2); Serial.print(','); Serial.println(p, 1);
}
```
The MPX5700 transfer function `Vout = Vs (0.0012858 P + 0.04)` (P in kPa) is from its data sheet **[verify against the current data sheet]**.

**Python logger** (`logger.py`; `pyserial`, `matplotlib`): arguments `--port`, `--out log.csv`, `--seconds`; lists ports if none is given; opens at 115200; skips lines starting with `#` (and prints them as warnings); writes CSV with a wall-clock column; live plot of temperature and pressure (update every 0.2 s with `plt.pause`); Ctrl-C closes the file cleanly. About 70 lines.

**Experiments** (each with a prediction to write down first, the procedure, and what to compute in `analyse.py`):
1. **Noise floor.** Log 60 s in still room air. Mean, standard deviation, histogram. See the 0.25 °C steps. How many samples must you average to resolve 0.1 °C?
2. **Two-point calibration.** Stirred ice-water slurry (0.0 °C) and boiling water (compute the boiling point for your altitude: about 1 °C lower per 300 m; or from the pressure sensor's reading of today's air pressure). Fit gain and offset. Compare with the thermocouple's stated tolerance (standard grade type K: the greater of ±2.2 °C or 0.75%).
3. **Time constant.** Plunge the probe from room air into boiling water; fit `T_end + (T_0 - T_end) e^(-t/τ)` (`scipy.optimize.curve_fit`); repeat in the hair-dryer jet (air: much slower), with the sheathed probe (slower still), and at two air speeds. Explain with `τ = m c / (h A)`.
4. **The EGT rake.** Clamp the hair dryer (then, supervised, the heat gun) 5 cm from the probe; traverse the probe across the jet in 5 mm steps (ruler on the tile), 10 s at each point; plot the temperature profile; compute what an 8-point and a 3-point rake would report as "the" jet temperature; find the hot core.
5. **Lead compensation.** Apply `T + τ dT/dt` to experiment 3's log; show the faster, noisier estimate; choose a derivative filter.
6. **Boyle's law and sensor calibration.** Syringe at 60 ml connected to the sensor (include the tube's dead volume as an unknown); compress in 5 ml steps to 30 ml, then expand to 60; plot P against 1/V; fit the dead volume; check the sensor against the ideal-gas line. Hold 30 ml for 60 s: does pressure fall? (Leak, or the air cooling after compression: discuss.)
7. **Stretch: close a loop.** A 12 V, 5 W power resistor as a heater and a small 12 V fan, switched by a logic-level MOSFET module from pin D9 (PWM), thermocouple taped to the resistor: implement PI in the sketch to hold 60 °C; step the fan to disturb it; see windup when you ask for more than the heater can do; add anti-windup. (Low voltage, low power; the resistor still gets hot enough to burn: don't touch.)

**Worked solutions** in `rig/solutions/`: `analyse_solution.py` runs on `sample_log.csv` and prints the fitted calibration, time constants and Boyle's-law fit, with plots; a short write-up explains each result and typical values (bare bead in boiling water τ about 0.1 to 0.3 s; in a hair-dryer jet 1 to 3 s; 3 mm sheath in air 15 to 40 s **[typical; will vary]**).

On the page, Stop 5's "The real build" card summarises this in three expandable parts and links to the files.

---

## 9. Technical rules

### 9.1 File and network

- One self-contained `modules/10-controls-sensors-systems/index.html`: inline CSS, inline JS, inline SVG, all copy and data inline. Target 250 to 400 kB.
- Network requests allowed: the nine three.js files from `https://cdn.jsdelivr.net/npm/three@0.147.0/` (§4.1) and the one Google Fonts stylesheet (§3.1, with its font files). Nothing else: no analytics, no images, no MathJax/KaTeX, no other CDN.
- Equations: HTML with `<var>`, `<sup>`, `<sub>`, a small `.frac` flexbox (numerator over a 1 px rule over denominator) and a `.sqrt` span with a top border. Give each equation an `aria-label` reading it in words ("m dot equals C d times A times the square root of two rho delta p").
- `<title>`: "Controls, sensors & engine systems · Jet Engine Academy". Add `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` and `<meta name="color-scheme" content="dark light">`.
- Links: back to `../../knowledge-tree/index.html`; concept links `../../knowledge-tree/index.html#c=<id>`; exercises as relative links; next module `../11-testing-certification-mro/`.
- No build step. The file must open from `file://` and inside an iframe.

### 9.2 Code structure (inside the one file)

```
<script> in this order:
  0  DATA: stops[] (id, clock, moment, title, level, needs[], hook, surprise, parts{...} as HTML strings, quiz[], chips[], pose, preset),
     glossary[], analogies[], exercises[]
  1  util: clamp, lerp, tween, spring, store (safe localStorage), fmt (numbers with units), rng (seeded), fft, mat (2x2, 3x3 inverse, multiply), interp
  2  SIM: world, engine model (§5), sims{} one object per bench with reset/step/run; no DOM, no three.js
  3  CHART: tiny canvas chart kit (axes, lines, bands, hatch, handles, labels, a11y summary)
  4  UI: layout classes, safe rectangle, top bar, rail, caption, sheet (detents, chip row, scroll-spy), depth filter, search, quiz, glossary popovers
  5  BENCH: one controller per bench binding controls <-> sims <-> charts <-> world
  6  SCENE (guarded): build geometry (no GL needed), presets, picking; then renderer/composer if WebGL; schematic SVG builder
  7  APP: state machine, routing (hash), keyboard, persistence, self-test, window.__k10
```
Each bench is created lazily the first time its stop's sheet opens and disposed (animation stopped) when another stop opens. Sheet content for a stop is built on demand from DATA, not all 13 at load.

### 9.3 Accessibility

- All text at least 14 px, including canvas text, axis labels, tooltips and the debug readout. Contrast: body text at least 4.5:1; large text and essential graphics 3:1; `--ink-3` only for non-essential text.
- Every interactive element at least 44 x 44 px (hit area), with a visible `:focus-visible` ring (2 px `#fff` on stage and benches, 2 px `--accent` on the sheet).
- Full keyboard access: Tab order follows reading order (top bar, rail, caption, stage controls, sheet). Shortcuts: `Left`/`Right` previous/next stop when focus is on the rail or stage; `Enter` on a rail node opens it; `/` opens search; `Esc` closes search, popovers, then steps the sheet down a detent; `1` to `7` jump to the seven parts when the sheet has focus; `L` toggles learned; `S` toggles schematic. List them in a "Keyboard" popover reachable from the progress popover.
- Sliders are native `input[type=range]` with labels and `aria-valuetext` ("Proportional gain 5.0"). Chart handles are focusable with arrow-key control. Drag-and-drop (Stop 12) has a menu alternative.
- Each bench has a live feedback line (`aria-live="polite"`, at most one announcement per second) that says in words what the picture shows. Charts expose a summary `aria-label`. The signal board (Stop 8) is a real `<table>`.
- Colour is never the only cue: channel B is dashed, failed is hatched and labelled, limits are dashed and labelled, right/wrong answers have icons and words.
- Sheet is `role="dialog" aria-modal="true"` with a focus trap at `full` on phone/pane; a non-modal `complementary` region when docked or at `half`/`peek`.
- `prefers-reduced-motion` honoured (§2.13). No flashing more than 3 times per second anywhere (the surge flash is a single 300 ms event; the igniter sparks are about 2 per second and small).
- `lang="en"`; headings in order (one `h1` per view: the stop title).

### 9.4 Phone rules (390 x 760)

- Stage on top (at least 300 px tall at `half`), sheet below. The thrust lever becomes a horizontal slider in the caption/sheet. Readouts in a 2 x 2 grid. Rail is a scroll-snap strip.
- Benches stack: canvas (full width, height 220 to 260 px), then controls in a single column, each control row at least 48 px tall. Two-plot benches use a two-tab segmented control instead of side-by-side plots. Tables wider than the column scroll horizontally inside their own container with a visible edge fade; the Stop 8 signal board collapses to cards (one per signal) under 520 px.
- No hover-only information. Tooltips also open on tap/focus.
- Test the on-screen keyboard cases (search field, numeric answers): inputs use `inputmode="decimal"` and the sheet scrolls the field into view.
- Performance: tier low by default under 600 px; only the bench in view simulates; charts redraw at most 30 times per second on tier low; the 3D pauses at sheet `full`.

### 9.5 Testing hooks (ship them; inert unless used)

URL switches (query or hash): `?nogl=1` force schematic; `?proof=1` Canvas-2D proof renderer if you port the home page's (optional); `?debug=1` overlay (tier, fps, triangles, draw calls, state, safe rectangle outline, fit box); `?tier=high|medium|low`; `?intro=0`; `?k=k1..k13`; `?part=hook|intuition|engine|maths|try|deeper|check`; `?depth=1..5`; `?sheet=peek|half|full|docked|closed`; `?theme=light|dark`; `?rm=1`; `?view=schematic`.

`window.__k10`: `state()`, `go(idOrIndex)`, `next()`, `prev()`, `open(part)`, `close()`, `depth(n)`, `lever(0..1)`, `search(text)`, `world`, `sims`, `report()` (triangles, draw calls, per-component bounding boxes, per-pose camera data), `selfTest()`.

`selfTest()` returns `{pass, results:[{name, pass, detail}]}` and must include:

| Check | Pass condition |
|---|---|
| Data | 13 stops; ids k1..k13 each once; order and levels as §1.3; every stop has hook, surprise, 7 parts, at least 3 quiz questions each with exactly one right option and an explanation on every option; every glossary term used exists |
| Engine model | every row of the §5.2 table within ±10% |
| Idle loop | every row of the Stop 4 table within ±15% |
| Start | every row of the Stop 3 table within ±10% |
| Fuel | regulated: flow at fmv 72% is 1.19 ±0.02 kg/s at any n2 from 0.7 to 1.0; unregulated: flow changes by more than 20% over the same range; bypass = pump - servo - engine exactly |
| Thermocouple | E(900) - E(60) = 34.89 ±0.02 mV; inverse of table round-trips within 0.5 °C |
| FADEC logic | each single fault in the Stop 8 table produces the stated selection and no thrust change above 0.5%; both common-mode buttons produce the stated outcome |
| Vibration | FFT of a pure 100 Hz sine peaks at bin 50; a1 at u = 1,200 g·cm, 4,600 rpm is 3.9 ±0.2; balancing procedure on a random case leaves under 0.5 units |
| Icing | 0.5 g/m³ at -10 °C: growth 1.3 ±0.1 mm/min; Qneed 48 ±3 kW; no growth at -45 °C |
| Kalman | bird scenario at `q_h` = 10⁻⁴, scale 1: estimate stays within 0.3% of truth from 5 s after the step; tab B without the speed sensor converges to a wrong split (about h = -2.8%, b = 0 instead of -1.5%, +15 °C); rank 3 with the speed sensor, 2 without |
| MC/DC checker | the reference 4-test set lights all three meters; any 3-test set does not |
| Geometry (no GL) | no NaN in any position attribute; every component in §4.5 exists, is pickable and has a label; triangle and draw-call counts under the tier caps |
| Framing | for the overview and all 13 poses at 390 x 760 (`half`), 820 x 900 (`half`) and 1280 x 800 (`docked`): the fit box projects inside the safe rectangle and fills at least 75% of its limiting dimension; the stop's main component projects inside the safe rectangle |
| Text size | no element with visible text has computed font-size under 14 px; no canvas text call uses under 14 px (wrap `fillText` in debug mode to check) |
| Targets | every `button`, `a`, `input`, `[role=button]` has a hit box of at least 44 x 44 px |
| State machine | scripted walk: intro, slam, start the flight, then for each stop: open sheet, visit all 7 parts, answer the quiz, mark learned, next; finish: no exceptions; `jet-tree-learned` contains k1..k13 and any pre-existing ids are preserved |
| Fallback | with `?nogl=1` the same walk passes and every bench still updates the schematic |

If the build environment has no WebGL, first try a headless browser with software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`). If that fails, verify 3D by the geometry and framing self-tests plus the schematic, and say so in the hand-over notes.

### 9.6 Screenshots to take and review before calling it done (quality gate item 7)

At 1280 x 800 and 390 x 760, sheet in light and in dark theme: (1) the first screen before and after the slam; (2) overview with the flight list open; (3) Stop 2 with the fuel bench at `docked`/`half` (the 3D fuel system visible and flowing); (4) Stop 6 mid-slam with "Who's driving?" visible; (5) Stop 8 with a fault injected; (6) Stop 4 "The maths" open (equations and worked example); (7) a quiz with one wrong and one right answer showing explanations; (8) the schematic view of Stop 2; (9) search with results and with none; (10) the finish screen. Check each for: text under 14 px, overlap, clipped labels, a control under 44 px, more than one orange filled element, the focused 3D subject hidden behind chrome, unreadable chart labels, a bench that doesn't visibly move the engine. Fix and re-shoot.

---

## 10. Accuracy ledger

### 10.1 Real-engine figures used in copy (all to be written with "about" unless marked exact)

| Figure | Value | Source to cite on the page (in "Go deeper" or a "Numbers and sources" disclosure at the end of each sheet) |
|---|---|---|
| CFM56-7B 100% N1 / N2 | 5,175 rpm / 14,460 rpm | EASA/FAA type-certificate data sheet for the CFM56-7B (E00056EN / EASA.E.004) |
| CFM56-7B EGT limits | 950 °C take-off, 925 °C maximum continuous, 725 °C start | same |
| LEAP-1A EGT red line | about 1,060 °C | EASA TCDS E.110 |
| CFM56-7B26/27 fuel flow | about 1.2 to 1.3 kg/s take-off, about 0.11 kg/s idle | ICAO Aircraft Engine Emissions Databank |
| Cruise fuel flow, 737-size | about 0.3 to 0.4 kg/s per engine | derived from typical block fuel; say "about a third of a kilogram a second" |
| Take-off thrust class | 87 to 121 kN (CFM56-7B family) | TCDS |
| Jet A heating value, density | about 43 MJ/kg, about 800 kg/m³ | ASTM D1655 typical |
| Type K thermocouple | about 41 µV/°C; table values in Stop 1 | NIST ITS-90 Thermocouple Database |
| Bleed ports, CFM56-7B | 5th and 9th HP compressor stages | Boeing 737NG systems descriptions; Linke-Diesinger |
| Generator ratings | 90 kVA (737NG IDG); 2 x 250 kVA per engine (787) | Boeing; Sinnett, *AERO* Q4 2007 |
| Fresh air per occupant | 0.55 lb/min (0.25 kg/min) | 14 CFR 25.831 |
| Thrust response | 95% of rated thrust within 5 s from flight idle | 14 CFR 33.73(b) / CS-E 745 |
| Go-around | thrust available 8 s after lever movement from flight idle | 14 CFR 25.119 |
| DO-178C objectives | A 71 (30 with independence), B 69 (18), C 62 (5), D 26 (2) | RTCA DO-178C Annex A |
| Failure-condition probabilities | 10⁻⁹ catastrophic, 10⁻⁷ hazardous, 10⁻⁵ major per flight hour | FAA AC 25.1309-1A / EASA AMC 25.1309 |
| Boiling point and altitude | about 1 °C lower per 300 m | standard atmosphere and steam tables |
| BA38 | 17 January 2008, Boeing 777-236ER G-YMMM, Trent 895 engines, ice restricting the fuel-oil heat exchangers | UK AAIB Report 1/2010 |
| Ice-crystal power-loss events | more than 100 events since the 1990s | Mason, Strapp & Chow, AIAA 2006-206 |
| A400M Seville | 9 May 2015; engine control parameter data missing after software installation | published summaries of the Spanish military investigation and Airbus statements |
| Doyle's abstract | "There are none." | IEEE TAC 23(4), 1978 |

### 10.2 Model numbers (illustrative by design)

Everything in §5 and in the bench models is a simplified model tuned to give realistic behaviour and round numbers. The page states this once per bench ("A simplified model...") and never presents a model output as a measured fact about a named engine. Exchange rates in Stop 9, the icing heat balance in Stop 10, the vibration scaling in Stop 11 and the estimator coefficients in Stop 13 are all in this category.

### 10.3 Figures I am not certain of: verify or word cautiously

| Item | What I wrote | Action |
|---|---|---|
| FADEC frame time | "about 50 times a second" / 10 to 25 ms frames | widely quoted for this class but engine-specific: keep "about", don't attribute to a named engine |
| N1 speed-sensor tooth count on the CFM56-7B | 30 teeth | I believe this is right but am not sure: say "a toothed ring (30 teeth in our example)" |
| HP fuel pump outlet pressure | about 60 to 70 bar at take-off | plausible class figure; say "tens of bar" if unverified |
| Metering head (Δp across the valve) | 3.5 bar | typical order ("a few bar"); present as our model's value |
| Starter power | about 60 kW | from my own formula with assumed APU air; say "roughly the power of a small car engine" |
| Speed at which the FADEC's own generator takes over | about 15% N2 | approximate; say "early in the start" |
| EGT probe count and station | 8 probes part-way down the LP turbine (CFM56-7B: station 49.5) | I believe correct for the CFM56-7B; keep "eight probes on engines like the CFM56" |
| LEAP-1A reference speeds | not used in copy | if you add them, check the TCDS (I recall 3,856 and 16,645 rpm for 100% N1 and N2 but have not verified) |
| Which engines limit EGT automatically in flight | "differs between engines" | keep general; do not name an engine |
| Variable vane rows | "inlet guide vanes and the first three or so stator rows" | engine-specific; keep "or so" |
| Vane fail-safe direction | drift towards closed | typical, not universal; keep "on many engines" |
| Active clearance control benefit | about 1% fuel at cruise | typical textbook figure; keep "about" |
| Fuel coking temperature | above about 120 to 150 °C | approximate; keep the range and "starts to" |
| Time-limited dispatch intervals | short of the order of a hundred-odd hours, long a few hundred | keep vague; cite SAE ARP5107 |
| Loss-of-thrust-control target | about 10 per million engine flight hours | I believe this is the figure in FAA guidance; cite as "typical regulatory guidance" |
| Fan ice-shedding run-up procedure | of the order of 70% N1 for 30 s every 30 min | varies by engine and operator; say "for example" |
| Vibration advisory level | 4.0 units | aircraft-specific; say "a typical advisory level on some aircraft" |
| 787 fuel saving from the no-bleed architecture | "a few percent" | manufacturer claim; attribute it |
| SAE document numbers | AIR781, ARP1839, AIR1828, AIR1168/4 | I am fairly but not fully sure of each number-to-title match: check before printing, or cite by title |
| Chapman & Litt citation; NASA turbine-electrified-energy-management papers | as written | check title/number or cite generally as "NASA Glenn work on..." |
| C-MAPSS download URL | not given | find the current NASA PCoE repository link at build time; keep the search phrase too |
| C-MAPSS baseline RMSE | 18 to 22 cycles for a simple linear model on FD001 | replace with the number your own solution produces |
| MPX5700AP transfer function and pinout | as in §8.3 | check the current data sheet |
| Thermocouple time constants in the rig write-up | ranges given | replace with measured or keep "typical" |
| A400M details | as in Stop 12 | keep strictly to the widely reported facts; no speculation |
| Hash format the home page accepts for a concept deep link | `#c=k1` | the home spec lists `c=` as a switch read from query then hash; test the link |

---

## 11. Priorities and build order

### 11.1 Core (P0): the module is not shippable without these

1. Page shell: layout classes, top bar, flight rail, caption, sheet with detents/dock, chip row, depth filter, progress (shared `jet-tree-learned`), themes, reduced motion.
2. First screen with the slam (§2.4) on the §5 engine model, readouts and lever.
3. All 13 stops with full copy for all seven parts, glossary popovers and quizzes with per-option explanations.
4. The simulation core and these benches: 1 Four senses (A to D), 2 The heart, 3 Start one, 4 Hold idle (both modes), 5 Virtual rig (tasks 1 and 2), 6 The slam (map with draggable schedule, "Who's driving?"), 7 Bend the compressor, 8 Who do you believe? (signal board, fault panel, voter game), 9 The aircraft's cut, 10 Through the cloud, 11 Listen (tabs A and B), 12 Sign the release (three rounds), 13 The twin (tab A).
5. The 3D world: engine body, ghosting, the fuel system with live flow and bypass loop, FADEC box with two boards and harness pulses, starter/igniters, variable vanes and bleed doors moving, sensors, bleed and anti-ice ducts, per-stop poses and presets, picking with labels.
6. The schematic view (it is also the no-WebGL fallback) driven by the same `world`.
7. Search, keyboard access, 44 px targets, 14 px minimum type, phone layout.
8. Exercises ex01, ex02, ex05, ex06, ex07 (with the synthetic fallback) and the rig files, each with a tested solution.
9. `selfTest()` and the screenshot review.

### 11.2 Should ship (P1)

The tape on the stage; direct dragging of the 3D metering valve; "What does the lever mean today?" (flat rating); reliability calculator (Stop 8); compressor-map insets (Stops 7, 9); Stop 5 tasks 3 and 4; Stop 11 tab C (oil); Stop 13 tabs B and C; pole map in Stop 4; sticky bench canvas at `half`; exercises ex03, ex04, ex08; the "Numbers and sources" disclosure per sheet.

### 11.3 Stretch (P2), cut first

Bearing-fault toggle and envelope view in Stop 11; Bode plot in Stop 4; the model-based acceleration limit on the Stop 6 bench; a 3D workbench vignette for Stop 5 (an Arduino, breadboard, probe and heat gun on the stage floor beside the engine); the Canvas-2D proof renderer; shadows; ice-shape detail (horns against rime) beyond a simple crust.

If time runs short, cut in this order: all P2; then P1 from the bottom of the list upward; never cut copy, quizzes, the schematic, phone layout or accessibility to save a 3D nicety. If the 3D budget is tight, simplify the engine body (fewer blade rows, lower segments) before simplifying the systems: in this module the pipes, wires, valves and box are the subject.

### 11.4 Build order

1. DATA and SIM first, with `selfTest()` rows for every model table. Get the numbers right before drawing anything.
2. CHART kit and Bench 6 (the slam) as the reference bench; settle the bench card design on it at 390 px and 1280 px.
3. Page shell, rail, sheet, depth filter, one complete stop (Stop 6) end to end, in the schematic view only.
4. Remaining benches and copy, stop by stop in flight order.
5. The schematic for all stops.
6. The 3D world: body, ghosting, fuel system, FADEC, then the rest; poses and presets; picking.
7. First screen polish, finish screen, search, keyboard pass, reduced-motion pass.
8. Exercises and solutions (run every one).
9. Self-test, screenshots in all eight combinations (two widths, two themes, 3D and schematic), fix, re-shoot.

### 11.5 Definition of done

Every line of §0's table is demonstrably true; `__k10.selfTest().pass === true`; the §9.6 screenshots show nothing cramped, overlapping or under-sized; a newcomer who only does the first screen learns that the lever is a request and the control protects the compressor; a learner at "Beginner" depth can fly all 13 stops through hooks, intuition and basic tasks without meeting an equation; a learner at "PhD" depth finds the Kalman filter, observability, Doyle's result and the open questions; and every figure in §10.3 has either been verified or worded cautiously.
