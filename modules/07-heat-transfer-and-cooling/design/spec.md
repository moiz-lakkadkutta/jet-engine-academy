# Module 07 design spec: "Heat transfer, cooling & secondary air" (module key H)

Build target: `modules/07-heat-transfer-and-cooling/index.html`, one self-contained page, about 180–250 KB, plus the exercise files listed in section 9. This spec is complete on its own. Where it says "copy", use the words exactly. Where it gives a formula and constants, implement them exactly: the numbers in the copy were computed from these formulas (reference values are in section 4.9 so you can test your JavaScript against them).

Priorities: **P0** must ship. **P1** should ship. **P2** only if P0 and P1 are solid. If size or time is tight, cut P2, then decoration, never an interactive or a quiz.

---

## 1. The big idea

**Working title on the page:** "Staying cool" (the tree's tagline), subtitle "How a blade survives gas hotter than its own melting point".

**The one idea the whole module hangs on:**

> Temperature is a tug-of-war. The gas pulls the metal up towards 1,900 K. The cooling air pulls it down towards 900 K. The metal settles wherever the two pulls balance, and every trick in this module is a way of weakening the hot pull or strengthening the cold one.

Everything is taught as one picture that keeps coming back, the **temperature staircase**: gas → (film) → coating → metal → coolant, drawn as a line that steps down through each layer. Each layer is a "resistance" to heat. A big resistance takes a big step. The learner meets the staircase in chapter 1, and each later chapter adds or reshapes one step:

| Trick | What it does to the tug-of-war | Chapter |
|---|---|---|
| Internal cooling (ribs, pins, impingement) | Strengthens the cold pull (bigger h on the inside) | h3 |
| Film cooling | Lowers the temperature the hot side pulls towards | h4 |
| Thermal barrier coating | Adds a big resistance on the hot side | h5 |
| Secondary air system | Delivers the cold pull, at a price | h6 |
| Design model | Puts numbers on all of it | h12 |

**What the learner can do at the end (show these as the "You will be able to" list on the finish card):**

1. Estimate a metal temperature from a resistance network, by hand, in two minutes.
2. Estimate a heat transfer coefficient from Reynolds and Prandtl numbers and say how far to trust it.
3. Explain why more cooling air is sometimes worse, and what it costs the engine.
4. Read a cooled-blade cross-section and name every feature and why it is there.
5. Build and use a 1D cooling design model, and measure a heat transfer coefficient at home.
6. Explain what conjugate simulation and rotating-cavity research are trying to pin down, and why 15 K matters.

**Real numbers used throughout (all "about", take-off, modern large turbofan):**

| Quantity | Value used | Note for copy |
|---|---|---|
| Gas at the first HP turbine blade | 1,900 K | Turbine entry is about 1,900–2,000 K at take-off in modern engines |
| Single-crystal nickel superalloy starts to melt | about 1,600 K | "incipient melting"; loses useful strength long before |
| Metal kept at | about 1,300 K (1,300–1,400 K peak) | limit set by creep and oxidation, not melting |
| Cooling air | about 900 K at about 40 bar | taken from the HP compressor exit |
| Gas-side heat transfer coefficient | about 4,500 W/m²K average | 2,000–8,000 around the blade |
| Coolant-side | about 2,000 smooth, 4,500 with ribs | W/m²K |
| Blade wall | 1.2 mm, k about 22 W/mK | |
| TBC | 150 µm (range 100–300 µm), k about 1 W/mK | metal about 100–150 K cooler |
| Heat flux through the wall | about 1–2 MW/m² | about 1,000–2,000 midday suns |
| Cooling and sealing air in total | about 20–30% of core flow | first rotor row alone about 3–5% |
| Reference engine for sums | core flow 57 kg/s, 80 HP turbine blades, span 50 mm, chord 35 mm | "a mid-size turbofan" |

---

## 2. Page architecture

### 2.1 Files and libraries

- `index.html` only. Inline CSS and JS. No images; all pictures are SVG, canvas or WebGL drawn in code.
- Scripts (exact URLs, in this order, `defer` not used; load with `onerror` handlers that set `window.__noThree = true`):
  - `https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js`
  - `https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js`
- Fonts: the same Google Fonts link as the tree: `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap`.
- No post-processing in P0 (the tree's build notes say real WebGL output was never seen; keep the render path simple). Glow is done with emissive colour plus additive halo sprites. Bloom (EffectComposer + UnrealBloomPass from the same CDN folder) is P2 and high tier only.
- Wrap the main script in `{ }` with a guarded boot, as the tree does, so one error cannot blank the page. If three.js is missing, WebGL context creation fails, or a shader fails `renderer.compile`, switch to the 2D fallback (section 5.9).
- Debug switches by `#hash` only (never `?query`): `#nogl`, `#rm` (force reduced motion), `#tier=low|med|high`, `#ch=h4`, `#theme=light|dark`, `#level=3`, `#proof`. Expose `window.__jeaH = { S, go(id), selfTest(), phys: PHYS }`.

### 2.2 Design tokens (copy from the tree so the pages match)

```css
:root{
  --stage:#0c0f14;--stage-glow:#262d38;--stage-raise:#171b22;
  --ink:#f4f1ea;--ink-2:#f4f1eab8;--ink-3:#f4f1ea80;--line:#f4f1ea29;
  --accent:#ff4f00;--accent-hover:#ff6a26;--accent-text:#ff7a3d;--on-accent:#1a0b03;
  --sheet:#f7f5f0;--surface:#fff;--tile:#efebe3;--s-ink:#16181d;--s-ink-2:#555b66;--s-ink-3:#6f7580;--s-line:#e4e0d8;--s-accent-text:#b93a00;--s-focus:#16181d;
  --cold:#3f9cff;--cold-2:#7fb2ff;--warm:#ffb14a;--hot:#ff7a2e;--hot-2:#c4472b;--white-hot:#fff1d6;--metal:#8f969e;--metal-2:#6e6a66;--ok:#2f9e6b;
  --f-ui:"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --f-serif:"Instrument Serif",Georgia,"Times New Roman",serif;
  --f-mono:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;
  --ease-out:cubic-bezier(.16,1,.3,1);--ease-io:cubic-bezier(.65,0,.35,1);
  --t-fast:150ms;--t-med:250ms;--t-sheet:420ms;
}
@media (prefers-color-scheme:dark){:root{--sheet:#14171c;--surface:#1c2027;--tile:#242932;--s-ink:#f4f1ea;--s-ink-2:#a9aeb8;--s-ink-3:#8a909b;--s-line:#2b3038;--s-accent-text:#ff7a3d;--s-focus:#f4f1ea}}
html.theme-light{ /* light sheet values, as :root */ }
html.theme-dark{ /* dark sheet values, as the media query */ }
```

- The **stage is always dark** (`#0c0f14` with the tree's radial glow `radial-gradient(ellipse 70% 62% at 60% 42%,#262d38 0,#161a21 46%,#0c0f14 78%)`). Only the lesson sheet switches between light and dark. This is how the tree does it.
- Type: body 16/24 Inter Tight 400; minimum 14 px anywhere. Chapter titles Instrument Serif 34/38 (phone 28/32). Numbers, units, equations and readouts JetBrains Mono 500 14/20. Beat labels (HOOK, INTUITION ...) Inter Tight 600 14 px uppercase with 0.06em tracking.
- Colour language: coolant and cold things blue (`--cold`), gas and hot things orange to red, metal warm grey, the selected thing and all primary buttons `--accent`. In text on light sheet use `--s-accent-text`.
- Radius 14 px on cards, 10 px on tiles and inputs, 999 px on chips. Card padding 20 px (phone 16 px). One shadow only: `0 0 0 1px rgba(0,0,0,.08),0 16px 48px rgba(0,0,0,.4)` on floating panels over the stage.
- Motion: 150/250/420 ms with `--ease-out`. Camera flights 1.1 s `--ease-io`. Under `prefers-reduced-motion: reduce` (or `#rm`): no camera flights (cut with a 120 ms cross-fade), particles drawn as static dotted streaks, no melt sag, transitions 0 ms except opacity.

### 2.3 Layout: the world fills the screen, the lesson floats over it

Three layouts, chosen in JS from the `#app` width and set as a class on `#app` (same names as the tree):

**`wide` (≥ 1180 px)**

```
+--------------------------------------------------------------------------------+
| [<- Course map]  Staying cool  [1][2][3]...[12]        [Level v] [theme] [7/12] |  top bar 56 px, transparent over stage
+----------------------------+---------------------------------------------------+
|  LESSON COLUMN             |                                    READOUTS (top  |
|  left 24, top 72, bottom 24|            3D WORLD                right, mono)   |
|  width clamp(460,38vw,560) |      (safe rectangle = everything                 |
|  scrolls inside itself     |       right of the column)                        |
|  cards on --sheet at 97%   |                                                   |
|  opacity, backdrop blur 14 |                                  STAGE CONTROLS   |
|                            |                                  (bottom centre   |
|                            |                                  of safe rect)    |
+----------------------------+---------------------------------------------------+
```

A left-to-right scrim (`linear-gradient(90deg,#0c0f14e6 0,#0c0f14b3 55%,#0c0f1400 100%)`, 600 px wide) sits behind the column so the world appears to continue under the lesson.

**`pane` (720–1179 px)**: stage occupies the top 44dvh. The lesson is a sheet from 44dvh to the bottom, full width, content max-width 720 px centred, rounded top corners 18 px, scrolls inside itself. Readouts sit top-right of the stage; controls are a single row at the bottom edge of the stage.

**`phone` (< 720 px, designed at 390 × 844)**:

```
+--------------------------------------+
| [<-] Staying cool      [Lv] [7/12]   |  44 px, over stage
|                                      |
|            3D WORLD                  |  stage = top 38dvh  (mini: 24dvh)
|  1,900 K gas   1,300 K metal   OK    |  3 readout chips, bottom-left of stage
|  [cool][x-ray][slice][explode][...]  |  5 icon buttons 44x44, bottom of stage
+--------------------------------------+
| ====  (grab handle)                  |
| [1 Heat moves][2 Numbers][3 ...] ->  |  chapter chips, horizontal scroll, sticky
| Hook · Idea · Engine · Maths · Try.. |  beat links, sticky under chips
|                                      |
|  lesson cards, full width, 16 px     |
|  side padding, scroll                |
+--------------------------------------+
```

- The stage stays pinned while the lesson scrolls, so every slider in a card visibly drives the world above it. This is the core of the experience; do not let the stage scroll away.
- Phone stage sizes: `normal` 38dvh, `mini` 24dvh (chapters whose main interactive is a 2D widget in the card: h2, h9, h11, h8), `full` 100dvh (tap the expand icon on the stage; the sheet collapses to a 96 px peek showing the chapter title and a "Back to lesson" button). Dragging the grab handle moves between the three. Animate with `--t-sheet`.
- At ≤ 880 px viewport height in `wide`, tighten top bar to 48 px and card padding to 16 px.
- Use `renderer.setViewOffset`-style framing (or equivalent camera offset) so the subject is centred in the safe rectangle, not the window.

### 2.4 Top bar and navigation (sticky, always visible)

Left to right:

1. **Back link**: icon + "Course map" → `../../knowledge-tree/index.html#module=H`. Phone: icon only, `aria-label="Back to the course map"`.
2. **Module title**: "Staying cool" in Instrument Serif 22 px (hidden on phone when chips need the room).
3. **Chapter chips** (the sticky row of section links): 12 chips in learning order, each `[n] short name`, a level dot, and a tick when done. Horizontal scroll with fade edges; the active chip scrolls into view. In `wide` they sit in the top bar; in `pane` and `phone` they are the first sticky row inside the sheet. Short names: 1 Three ways · 2 Putting numbers on it · 3 The oven glove · 4 Veins in the blade · 5 A blanket of air · 6 Design it · 7 The flame's walls · 8 The hidden plumbing · 9 Where the heat goes · 10 Measure it · 11 Solid meets gas · 12 The spinning cavity.
4. **Level filter**: a button "Level: up to Graduate ▾" opening a 5-row menu (Beginner, Intermediate, Advanced, Graduate, PhD / research), each with the tree's one-line "roughly" text. Choosing a level L shows chapters and beats with level ≤ L; the rest collapse into one quiet row at the end of the list: "3 more chapters at Graduate level and above. Show them". Never hide silently. Default: from `localStorage['jet-tree-prof']`: `new` → 3 (Advanced), `student` → 4, `researcher` → 5; if absent → 4. No chapter in this module is level 1; when "Beginner" is chosen show the copy: "This module starts at Intermediate. Chapter 1 needs only school physics, so start there." and show chapter 1 with its Maths and Go deeper beats folded.
5. **Theme**: icon button cycling auto → light → dark. Sets `html.theme-light` / `html.theme-dark`.
6. **Progress**: ring with "7/12", opens a popover listing the 12 chapters with ticks and "Reset my progress".

Inside the open chapter, a second sticky row of **beat links**: Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check yourself. They scroll the lesson to that beat and highlight by scroll position (IntersectionObserver on the lesson scroller).

At the end of every chapter: a **footer row** with "← Previous: name" and "Next: name →" buttons, a "Mark as learned" checkbox button, and a **Next up nudge** card (copy given per chapter).

Keyboard: `[` and `]` previous/next chapter, `1`–`7` jump to beat, `c` toggles cooling, `x` X-ray, `e` explode, `space` play/pause motion when the stage is focused. All controls reachable by Tab, visible focus ring (`2px solid` in `--s-focus` on the sheet, `#fff` on the stage), sliders are native `<input type=range>` styled, with `aria-valuetext` including units.

### 2.5 Chapter list and progressive disclosure

- The lesson column shows **one open chapter at a time**. Above it, the previous chapter collapses to a one-line row; below it, the following chapters are one-line rows (number, name, level chip, analogy in `--s-ink-2`, tick). This keeps any view under 15 items.
- Inside the open chapter the seven beats are stacked cards. Open by default: Hook, Intuition, In the engine, Try it, Check yourself. Folded by default for level setting ≤ 3: The maths and Go deeper (a row "Show the maths (Advanced)" / "Go deeper (Graduate)"). For level setting ≥ 4, The maths is open; Go deeper is open only at 5.
- Each beat card has a small uppercase label (HOOK, INTUITION...) and, where the beat's level is above the chapter's, a level chip.
- Level chips: text + coloured dot, colours 1 `#6cc08b`, 2 `#3f9cff`, 3 `#ffb14a`, 4 `#ff7a2e`, 5 `#c4472b`. Always with the level name in text; never colour alone.

### 2.6 Shared components (build once, reuse in every chapter)

| Component | Behaviour |
|---|---|
| `Slider` | Label left, live value right in mono with unit, native range, optional tick marks with labels (e.g. "today's engines"), `input` event updates physics every frame (no debounce). Minimum touch height 44 px. |
| `Segmented` | 2–4 options, radio semantics. |
| `Predict` | A question, 3–4 answer buttons, locked after choosing. Then reveals: "You said X. Here is what happens:" and triggers the reveal action (animation or stage change). Stores the choice in `jea-h-pred`. A wrong prediction is celebrated: "Most people say that. That is why this is worth learning." |
| `Staircase` | The temperature staircase SVG (section 4.2). Appears in h1, h5, h4, h12, hero. Width 100%, height 220 px (phone 200). |
| `Chart` | Light canvas line chart: axes with 4–5 ticks, mono 14 px labels, one accent line plus up to two ghost lines, a draggable or slider-driven marker, direct labels on lines (no legend). Redraw on resize and theme change. |
| `Equation` | Mono block with each symbol tappable: tap highlights the symbol and shows a one-line meaning underneath ("h: how easily heat hops between the surface and the moving gas, W/m²K"). No MathJax; write equations in Unicode (`Nu = 0.023 Re^0.8 Pr^0.4` with `<sup>`). |
| `Worked` | Numbered steps; each step hidden behind "Next step" so the learner can try first; final answer in a highlighted tile. |
| `Quiz` | One question at a time, 3–4 options. On a wrong pick: that option turns muted red with its own explanation, and the learner may try again. On the right pick: green tick and the "why". Score saved in `jea-h-quiz`. After the last question: "n of m first time. Mark this chapter as learned?" |
| `SeeIt` button | "See it on the blade": flies the camera to the pose for that feature and pulses the part (accent outline for 1.2 s). On phone also sets stage to `normal` if it was `mini`. |
| `Analogy` line | "Think of it like:" in serif italic, used at the top of each Hook. |
| `Aside` | "Surprise" call-out with a left accent bar, used for the counter-intuitive fact. Title is always "Wait, what?". |
| `Deeper refs` | Reference list with author, year, title, and one line on what to read it for. Plain text, no external links needed. |

### 2.7 Storage (all keys prefixed `jea-h-`)

| Key | Value |
|---|---|
| `jea-h-done` | JSON array of concept ids ticked, e.g. `["h1","h2"]` |
| `jea-h-last` | last open chapter id and beat, e.g. `"h4:try"` |
| `jea-h-level` | `1`–`5` |
| `jea-h-theme` | `auto` / `light` / `dark` |
| `jea-h-quiz` | JSON `{ "h1": [1,0,1,1] , ... }` first-try results |
| `jea-h-pred` | JSON `{ "hero":"b", "h4":"a", ... }` |
| `jea-h-hero` | `"1"` once the 30-second hook has been completed |
| `jea-h-model` | JSON of the learner's saved design in h12 |

Also **mirror ticks into the tree**: when a concept is ticked or unticked, read `jet-tree-learned` (a JSON array of ids used by the knowledge tree), add or remove the id, and write it back, so the course map shows the same progress. Wrap every storage call in try/catch like the tree's `store` helper; if storage is unavailable show once: "Your progress cannot be saved in this browser, but everything else works."

On load: if `location.hash` has `#ch=hN`, open that chapter; else if `jea-h-last` exists show a resume toast "Welcome back. Carry on with ‘A blanket of air’?" with Resume / Start over; else run the hook.

---

## 3. The first 30 seconds (the hook)  — P0

The page opens directly on the 3D blade, already glowing, gas streaming past, blue coolant threading through it. No menu first.

**Timeline (auto-plays, each step also has a visible "Next" so nothing depends on timing; under reduced motion each step is a static state):**

| t | Stage | Caption (floating card, serif 30/34 for the headline, body 16/24) |
|---|---|---|
| 0 s | Blade in X-ray view, slow orbit (6°/s), cooling ON, coolant particles running, gas streaks orange. Readouts fade in: Gas 1,900 K · Melts about 1,600 K · Metal 1,300 K. | **"This blade should not exist."** "The gas hitting it is about 1,900 K. The metal it is made of starts to melt at about 1,600 K. It sits in that gas for thousands of hours, spinning 12,000 times a minute." |
| 4 s | A `Predict` card appears. | **"What happens if we switch its cooling air off?"** Buttons: (a) "It runs a bit hotter but survives" (b) "It fails within minutes" (c) "It is past melting in seconds". Under them, a big switch: **Cooling air: ON** (disabled until a prediction is made; label "Predict first, then flip it"). |
| after pick | Switch enables and pulses once. | "You said (x). Flip the switch and watch the thermometer." |
| flip OFF | Coolant particles stop and drain. The blade's colour climbs with a 2-second time constant: grey → dull red → orange → yellow → white. Metal readout counts up 1,300 → 1,900 K; when it passes 1,600 K the status chip turns to "Melting", a thin line "melts here" on the thermometer is crossed, and (motion allowed) the tip sags and three droplets stream aft. | **"About two seconds."** "The wall is only about a millimetre thick, so it follows the gas almost at once. Answer (c). In a real engine this never gets a chance to happen." |
| flip ON (button "Switch it back on") | Particles restart; colour falls back along the same curve; readout settles at 1,300 K. | **"Now the real surprise: the ‘cooling’ air is at 900 K."** "That is hotter than a wood-fired pizza oven, hot enough to melt zinc. In this engine, 900 K counts as cold. The blade lives in a tug-of-war between 1,900 K gas and 900 K air, and the designer decides who wins." |
| next | The `Staircase` draws itself over the blade's wall (leader line from the wall to the chart). | **"The whole module in one picture."** "Heat flows from hot to cold through layers. Each layer takes a step down. Learn to move these steps and you can design a turbine blade." Primary button: **Start with chapter 1: Three ways heat moves**. Secondary: "Let me play with the blade first" (dismisses the card, opens all stage controls, shows a small "Start the lesson" pill). |

The transient is real physics, not a canned animation: `T_metal(t+dt) = T_m + (T_target − T_m)·(1 − exp(−dt/τ))` with `τ = ρ·c·t_w / h_g = 8700 × 600 × 0.0012 / 4500 ≈ 1.4 s` when heating with cooling off (say "about two seconds" in copy), and `T_target` from the thermal map (section 4.8) for the current settings. Use the same lag for every later change so the blade always "soaks" believably.

The learner has, within 30 seconds: made a prediction, operated the blade, read three real temperatures and met the module's central picture.

After the hook, the same switch lives permanently in the stage controls.

---

## 4. The physics library (`PHYS`)  — P0

One small set of pure functions drives everything: the hero blade's colours, the staircase, every slider and the h12 design model. The Python exercise in section 9 uses the same equations, so the page and the notebook agree to the kelvin. Units are SI throughout (K, m, kg/s, W). Display helpers convert to µm, mm, g/s, bar, MW/m².

### 4.1 Air properties

```
air(T):  mu = 1.716e-5 · (T/273.15)^1.5 · 383.55 / (T + 110.4)      // Sutherland, Pa·s
         cp = 1005 + 0.17·(T − 300)                                  // J/kgK, fair from 300 to 1300 K
         k  = mu·cp / 0.70                                           // W/mK, Prandtl number 0.70
         rho(T,p) = p / (287·T)
```

### 4.2 The wall stack (the temperature staircase)

```
wallStack({Tg, Tc, hg, hc, t_tbc, k_tbc, t_w, k_w, eta}):
   Taw  = Tg − eta·(Tg − Tc)                  // temperature the hot side "pulls towards" once a film is present
   R    = [ 1/hg,  t_tbc/k_tbc,  t_w/k_w,  1/hc ]       // m²K/W: gas film, coating, metal, coolant film
   q    = (Taw − Tc) / ΣR                     // W/m²
   T    = [Taw, Taw−q·R0 (coating surface), −q·R1 (metal hot side), −q·R2 (metal cold side), Tc]
   eps  = (Tg − T_metal_hot) / (Tg − Tc)      // overall cooling effectiveness
```

If cooling is off, set `hc → 0` (use 1e-9): `q → 0` and every solid temperature equals `Taw = Tg`. That one limit is the hook.

**The `Staircase` drawing.** Horizontal axis: distance through the wall, not to scale, five bands left to right: "hot gas" (orange wash), "coating" (cream `#e9e6df`, hatched), "metal" (grey), "coolant" (blue wash), with the gas and coolant boundary layers drawn as curved approach segments. Vertical axis: temperature 800–2,000 K with gridlines at 900, 1,300, 1,600, 1,900. A dashed red line at 1,600 K labelled "starts to melt" and a dashed line at 1,300 K labelled "design limit". The temperature line is 3 px `--accent`; each node has its value in mono. Under each band, a small bar whose width is that band's share of the total resistance, labelled with the kelvin drop ("−388 K"). Bars animate when values change. When `eta > 0` a blue film band appears between gas and coating and the line's starting point drops from Tg to Taw with the label "film".

### 4.3 Channel convection

```
Re = (mdot_ch · Dh) / (A_ch · mu)
Nu_smooth = 0.023 · Re^0.8 · Pr^0.4          // Dittus–Boelter, heating the fluid; valid Re > 10,000, 0.6 < Pr < 160, L/D > 10
h = E · Nu_smooth · k / Dh                   // E = rib enhancement, 1 (smooth) to about 3
friction: f_smooth = 0.184 · Re^−0.2 (Darcy);   f = Ef · f_smooth,  Ef ≈ 2 + 4·(E − 1)   // illustrative link: E=2.5 gives Ef=8
Δp = f · (L/Dh) · ½·rho·V²,   V = mdot_ch / (rho·A_ch)
```

Other correlations used in h2 and h3:

```
Flat plate, laminar, local:     Nu_x = 0.332 Re_x^0.5 Pr^(1/3)       average over length L: 0.664 Re_L^0.5 Pr^(1/3)
Flat plate, turbulent, local:   Nu_x = 0.0296 Re_x^0.8 Pr^(1/3)
Cylinder stagnation line:       Nu_D = 1.14 Re_D^0.5 Pr^0.4          (leading edge, low turbulence; real engines 1.5–2× higher)
Pin-fin bank (Metzger 1982):    Nu_D = 0.135 Re_D^0.69               (staggered, 10^3 < Re_D < 10^5, long arrays)
Jet impingement (teaching fit): Nu_d ≈ 0.4 Re_d^0.65                  (array average, z/d 1–3, spacing 4–8 d; order of magnitude only.
                                                                      Real designs use Florschuetz, Truman & Metzger 1981.)
```

### 4.4 Film cooling (teaching model, tuned to the trends in Bogard & Thole 2006)

```
DR = rho_c/rho_g ≈ Tg/Tc            // density ratio, about 2 in an engine
M  = (rho_c·U_c)/(rho_g·U_g)        // blowing ratio
I  = M² / DR                        // momentum flux ratio; shaped holes: I_eff = I / 6 (the diffuser slows the jet)
s_e = π·d / (4·(P/d))               // equivalent slot width; P/d = 3 → s_e = 0.262 d
xi  = (x/d) / (M · s_e/d)
eta_attached = min( cap , 1 / (1 + 0.1·xi^0.8) )         cap = 0.42 cylindrical, 0.70 shaped
liftoff      = 1 − 0.65·smoothstep(0.4, 1.5, I_eff)      // jets start to detach above I ≈ 0.4, fully detached by about 1.5
eta(x/d, M)  = eta_attached · liftoff                    // laterally averaged adiabatic effectiveness
Rows add by Sellers superposition:  eta_total = 1 − Π(1 − eta_i)
T_aw = Tg − eta·(Tg − Tc)
```

Label this in the page: "A teaching model that reproduces the shape of real data. Not a design correlation."

### 4.5 The blade network (h12 and the hero)

Exactly the algorithm of the Python solution in section 9.2 (`march`, `max_metal`, `required_flow`), with the `BLADE` parameter set given there. Port it line for line.

### 4.6 Combustor liner (h7 teaching model, radiation after Lefebvre)

```
eps_g = 1 − exp( −290 · P[kPa] · L · sqrt(q·l_b) · Tg^−1.5 )     q = 0.06 (fuel/air), l_b = 0.05 m, L = luminosity: 1 clean, 3 sooty
R1    = 0.5 · σ · (1 + eps_w) · eps_g · Tg^1.5 · (Tg^2.5 − Tw^2.5)       eps_w = 0.8,  σ = 5.67e-8
sc    = (P/4000 kPa)^0.8
hg    = 1500·sc ;   hc = (1200 + h1·(f/0.3)^0.8)·sc                  f = cooling air as a fraction of combustor air
eta   = eta_s · (1 − exp(−f/f_s)) ;   Taw = Tg − eta·(Tg − T3)
scheme          eta_s   f_s    h1
film slots      0.80    0.20   1600
effusion        0.90    0.12   4500
impingement + effusion tile   0.92   0.08   7000
Solve for Tw by bisection:   R1 + hg·(Taw − Tw) = hc·(Tw − T3) + 0.4·σ·(Tw^4 − T3^4)
Defaults: P = 4000 kPa, Tg = 2200 K, T3 = 900 K, limit 1150 K.
```

### 4.7 Secondary air, cavities, exchangers, life

```
Pre-swirl:   T_rel = T0 + (U² − 2·U·V_θ)/(2·cp) = T0 + U²·(1 − 2β)/(2·cp),   β = V_θ/U
Rim seal (Owen's orifice model, externally induced ingress; Sangan et al. 2013):
             Φ0/Φmin = ε / [1 + Γc^(−2/3)·(1 − ε)^(2/3)]^(3/2),  Γc = 0.5.  Invert for ε by bisection.  ε = 1 for Φ0 ≥ Φmin.
Free disc pumping (von Kármán, turbulent):   Cw = 0.219·Re_φ^0.8,   Re_φ = rho·Ω·b²/mu,   mdot = Cw·mu·b
Rotating cavity:  g_eff = Ω²·r ;  Gr = Ω²·r·β·ΔT·L³/ν²  (β = 1/T) ;  Ra = Pr·Gr ;  Ro = W/(Ω·a)
             Nu_gravity_analogy = 0.14·Ra^(1/3)          // what you would guess from a pan heated from below
             Nu_rotating        = 0.246·Ra^0.228         // Bohn et al. 1995, closed rotating annulus (check constants against the paper)
Heat exchanger (counterflow):  NTU = UA/C_min ;  Cr = C_min/C_max ;
             ε = (1 − e^(−NTU(1−Cr))) / (1 − Cr·e^(−NTU(1−Cr))) ;   Q = ε·C_min·(T_hot,in − T_cold,in)
Lumped cooling:   (T − T∞)/(T0 − T∞) = exp(−t/τ),   τ = rho·c·V/(h·A)
Creep life (Larson–Miller):   P = T·(20 + log10 t_r).  Life ratio for +ΔT at 1300 K from 10,000 h:  10^(P/(1300+ΔT) − 20) / 10,000
```

### 4.8 Hero thermal map

Compute a 48 × 16 grid (u around the aerofoil, v up the span) of metal hot-side temperature whenever a control changes, then lag it in time (section 3) and upload as a texture.

- `u` runs 0 → 1 from the trailing edge along the **pressure side** to the leading edge (u = 0.5) and back along the **suction side** to the trailing edge (u = 1). `v` = 0 at the platform, 1 at the tip.
- Gas temperature (radial profile from the combustor, hottest near mid-span): `Tg(v) = Tg_mean·(1 + 0.06·(sin(π·v^0.9) − 0.64))`.
- Gas-side coefficient around the blade: `hg(u) = hg_mean·( 0.72 + 0.95·exp(−((u−0.5)/0.045)²) + 0.30·smoothstep(0.60,0.70,u) + 0.35·max(0,(0.5−u)/0.5)^1.5 )`. That gives a stagnation peak at the leading edge (about 1.7×), a jump on the suction side where the boundary layer turns turbulent, and a steady rise along the pressure side. `hg_mean = 4500`.
- Coolant-side: assign each u to a cavity (section 5.3). Coolant temperature in each cavity from the blade march at the corresponding path position: leading-edge cavity and feed channel use `Tc(v)` of an up-pass; serpentine pass 1 uses `Tc(v/3)`, pass 2 `Tc((2−v)/3)`, pass 3 `Tc((2+v)/3)`; pin bank and trailing edge use the pass-3 exit value plus 40 K. `hc`: leading edge (impingement) `1.6·hc0`; ribbed passes `hc0` (already includes `E_rib`); pin bank `1.3·hc0`; with ribs toggled off, `hc0/E_rib` everywhere. `hc0` from 4.3 with the current flow. Multiply by `AR = 1.2`.
- Film: rows at the positions in 5.3; for each cell downstream of a row (away from the leading edge), `x/d = |u − u_row|·perimeter/d` with perimeter 85 mm, d = 0.5 mm; `M = 1.2·(mdot/0.0223)` clamped 0–3; shaped holes on the body rows, cylindrical on the showerhead; combine rows by superposition; cap total at 0.75. With film toggled off, eta = 0.
- Then `wallStack` per cell. With the TBC toggled off, `t_tbc = 0`.
- With cooling off or flow 0: every cell = `Tg(v)`.

Texture: `THREE.DataTexture` 48 × 16, RGBA Uint8, R and G encode `(T − 800)/1400` in 16 bits, linear filter, wrap S repeat (not needed) / clamp. The fragment shader decodes T and maps it through the ramp below.

**Temperature colour ramp (incandescence, used for metal everywhere):**

| T (K) | ≤ 1,000 | 1,150 | 1,300 | 1,450 | 1,600 | ≥ 1,750 |
|---|---|---|---|---|---|---|
| colour | `#6e6a66` | `#7a4a3c` | `#c4472b` | `#ff7a2e` | `#ffd27a` | `#fff1d6` |
| emissive strength | 0 | 0.15 | 0.5 | 0.9 | 1.3 | 1.6 |

This is honest colour: it is roughly how hot metal really glows. Coolant ramp (particles and cavity walls): 900 K `#3f9cff`, 1,000 K `#7fb2ff`, 1,100 K `#e9e6df`, 1,200 K `#ffb14a`. Gas: `#ff9a3c` to `#ff3d00`.

A "Heat" view option switches to a labelled scientific ramp with a colour bar (blue 900 K → white 1,300 K → red 1,900 K) for learners who want to read numbers; default is the incandescent look.

### 4.9 Reference values (use as unit tests in `selfTest()`; tolerance ±2 K, ±1% or ±0.1 g/s)

| Call | Expected |
|---|---|
| `air(900)` | mu 3.896e-5, cp 1107, k 0.0616 |
| `wallStack(Tg 1900, Tc 900, hg 4500, hc 6840, TBC 150 µm k 1, wall 1.2 mm k 22, eta 0)` | q = 1.745 MW/m²; T = 1900, 1512, 1250, 1155, 900; drops 388, 262, 95, 255 K |
| same, no TBC | q = 2.364 MW/m²; metal hot side 1375, cold side 1246 |
| same with TBC, eta 0.3 | Taw 1600; q = 1.222 MW/m²; coating 1329, metal 1145 / 1079 |
| same with TBC 300 µm | coating 1593, metal 1178 |
| Channel: 5.6 g/s, Dh 3 mm, A 12 mm², 900 K, smooth | Re 35,900; Nu 87.9; h 1,806 W/m²K (×2.5 ribs = 4,515) |
| `required_flow(1300)` baseline | 22.3 g/s per blade = 1.78 kg/s for 80 blades = 3.13% of 57 kg/s |
| `max_metal` at 5, 10, 20, 30, 40, 60, 100 g/s | 1647, 1497, 1326, 1232, 1174, 1110, 1057 K |
| required flow: no TBC / no film / no ribs / gas +100 K / coolant +100 K / limit 1350 K | 34.2 / 39.0 / 33.1 / 26.0 / 29.2 / 18.1 g/s |
| Film, cylindrical, x/d = 10: M = 0.25, 0.5, 1.0, 1.5, 2.0 | 0.152, 0.238, 0.346, 0.221, 0.147 |
| Film, shaped, x/d = 10: M = 0.5, 1.0, 2.0, 3.0 | 0.238, 0.352, 0.486, 0.478 |
| Liner wall at f = 0, 5, 10, 20, 30% (slots) | 1665, 1499, 1388, 1248, 1167 K; needs 33% for 1150 K |
| Liner (effusion) same f | 1665, 1346, 1197, 1063, 1011 K; needs 12.5% |
| Liner (tile) same f | 1665, 1242, 1097, 999, 969 K; needs 7.7% |
| `eps_g` at 2200 K: 1 bar, 10 bar, 40 bar clean, 40 bar sooty | 0.015, 0.143, 0.46, 0.84 |
| Rim seal ε at Φ0/Φmin = 0.1, 0.25, 0.5, 0.75, 0.9 | 0.33, 0.62, 0.86, 0.96, 0.99 |
| Pre-swirl U = 400 m/s, cp 1107 | U²/2cp = 72 K |
| Cavity 10,000 rpm, r 0.3 m, ΔT 50 K, L 0.15 m, 700 K, 20 bar | 33,500 g; Gr 7.1e12; Nu 2,390 (analogy) vs 193 (rotating) |
| Larson–Miller life at +10, +15, +25, +50 K | 6,560 h, 5,320 h, 3,530 h, 1,290 h (from 10,000 h) |
| FOHE (UA 1500 W/K, oil 0.6 kg/s cp 2100 at 420 K; fuel cp 2000): take-off 1.2 kg/s at 290 K | ε 0.62, Q 101 kW, fuel out 332 K, oil out 340 K |
| cruise 0.30 kg/s at 270 K | ε 0.84, Q 75 kW, fuel out 396 K, oil out 360 K |
| descent idle 0.08 kg/s at 290 K | ε 1.00, Q 21 kW, fuel out 420 K, oil out 403 K |
| Plate: 3 mm aluminium, one side insulated, U = 4 m/s, L = 0.1 m | Re 25,000; h_conv 24.4 W/m²K; h_rad 6.7 (black, 315 K); h_total 31.1; τ = 2700·900·0.003/31.1 ≈ 234 s |

---

## 5. The 3D world  — P0

### 5.1 Renderer, tiers and budget

- `THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:'high-performance'})`, `outputEncoding = sRGBEncoding`, `toneMapping = ACESFilmicToneMapping`, exposure 1.05, `localClippingEnabled = true`, clear colour transparent over the CSS radial gradient (use `alpha:true` and `setClearColor(0,0)` so the CSS glow shows).
- Pixel ratio: `min(devicePixelRatio, 2)` high, 1.5 medium, 1 low.
- Tiers: **high** (desktop), **medium** (default on touch devices), **low** (after watchdog). Watchdog: if the median frame time over 90 frames exceeds 28 ms step down a tier; from low, switch to the 2D fallback and say so once: "Showing the 2D view to keep things smooth."
- Render on demand when motion is paused and nothing is animating.
- **Budget (all three scenes together, only one visible at a time):**

| | high | medium | low |
|---|---|---|---|
| Triangles, blade scene | ≤ 26k | ≤ 16k | ≤ 9k |
| Triangles, disc rig | ≤ 22k | ≤ 14k | ≤ 8k |
| Triangles, liner tile | ≤ 6k | ≤ 4k | ≤ 3k |
| Draw calls, any scene | ≤ 48 | ≤ 40 | ≤ 30 |
| Coolant particles | 900 | 500 | 250 |
| Gas streak particles | 400 | 220 | 100 |

- Lights: hemisphere (sky `#b9c4d6`, ground `#1a1410`, 0.55), key directional from upper left front (1.1), cool rim directional from behind (0.6, `#7fb2ff`). No shadows. No environment map in P0 (P1: `RoomEnvironment` + PMREM as the tree does, for nicer metal).
- Camera: perspective, fov 32°, near 0.1, far 200. `OrbitControls` with damping 0.08, min distance 4, max 40, pan disabled on touch (two-finger gesture = zoom and rotate only), polar angle limited to 15°–165°. Any user drag cancels an in-progress flight. Double-tap or the "Reset view" button returns to the chapter's pose.
- `canvas` has `touch-action:none`, `role="img"`, and an `aria-label` that is updated with the state ("Cooled turbine blade, X-ray view, cooling on, hottest metal 1,300 kelvin").

### 5.2 Scene A: the cooled HP turbine blade (hero)

Scene units: **1 unit = 10 mm**. The blade stands upright: +Y is up the span (radially outward), +X is downstream (leading edge at −X), +Z points out of the suction side. Origin at mid-chord on the platform's top surface.

**Aerofoil section** (function `section(t)` for chord fraction t from 0 to 1, chord c = 3.5 units):

```
camber:     yc(t) = 0.22·c·sin(π·t^0.8)·(1 − 0.25·t)          // strongly turned turbine section
thickness:  yt(t) = 5·0.22·c·(0.2969√t − 0.1260t − 0.3516t² + 0.2843t³ − 0.1036t⁴)   // closed trailing edge
slope θ = atan(dyc/dx);   suction point  = (x − yt·sinθ,  yc + yt·cosθ)
                          pressure point = (x + yt·sinθ,  yc − yt·cosθ),   x = c·t − c/2
```

Sample t with cosine spacing, 24 points per side → a closed loop of 48 points ordered by the map coordinate u of section 4.8 (trailing edge → pressure side → leading edge → suction side → trailing edge).

**Stacking:** 24 spanwise stations (16 medium, 10 low) from y = 0 to y = 5.0. At station v: chord scale `1 − 0.10·v`; rotate the section about Y by the stagger angle `−34° − 14°·v` (twist); lean nothing. Cap the tip with a flat fan, inset 0.06 to suggest a squealer rim (a second loop 0.12 lower inside the rim; P1).

**Layers (each a separate mesh so they can explode and be clipped):**

| Layer | Geometry | Material |
|---|---|---|
| TBC | The aerofoil loop offset outward by 0.03 units (exaggerated 2× real thickness; say so in the label: "coating, drawn twice as thick as real"), also a 0.03 slab over the platform's top | Matte cream `#e9e6df`, roughness 0.95; in Heat/incandescent mode it takes the coating-surface temperature (second texture channel B/A) |
| Bond coat | Loop offset +0.012 | `#c9963a` satin, only visible in explode |
| Metal wall | The loop itself (outer skin) | Custom-lit `ShaderMaterial` or `MeshStandardMaterial` with `onBeforeCompile`: base warm grey `#8f969e`, metalness 0.85, roughness 0.45; colour and emissive from the thermal texture using the mesh's (u, v) attribute |
| Cavities (the "core") | Five lofted tubes inside the aerofoil, see 5.3 | Inside faces: coolant ramp colour by local coolant temperature (vertex colour), slightly emissive. Outside faces: flat cut colour |
| Webs and ribs | Implied by the gaps between cavities; ribs and pins are instanced meshes | Metal |

**Platform, shank and root:**

- Platform: a parallelogram slab 4.6 (x) × 0.35 (y) × 3.2 (z), skewed 20° in plan to follow the stagger, top at y = 0, edges bevelled with one chamfer segment.
- Shank: an extruded neck 3.0 × 1.1 × 1.2 below the platform, narrowing 15% towards the root.
- **Fir-tree root:** a symmetric 2D profile in the (z, y) plane extruded 3.0 along x with `THREE.ExtrudeGeometry` (no bevel). Half-widths going down from y = −1.45 in steps of 0.22: 0.60, 0.80 (lobe 1), 0.52, 0.68 (lobe 2), 0.42, 0.55 (lobe 3), 0.30, 0.34 (bottom); join with straight flanks at about 45° on the load-bearing (upper) faces. Two coolant inlet openings on the bottom face (dark ellipses with a blue rim, 0.5 × 0.25 units) under the feed channels.
- Context (P1, high and medium tiers): a 30° arc of disc rim with three empty fir-tree slots and two neighbouring blades as low-detail ghosts (outer skin only, opacity 0.10), so the learner sees this is one of 80. Hidden in explode and X-ray.

**View modes** (segmented control Solid / X-ray / Heat):

- *Solid*: TBC opaque. What the engine sees.
- *X-ray* (default): TBC hidden, metal wall `transparent`, opacity 0.22, `depthWrite:false`, rendered after the cavities; cavities, ribs, pins and particles fully visible. A fresnel rim (opacity rises to 0.6 at grazing angles) keeps the outer shape readable.
- *Heat*: opaque metal, no TBC, scientific colour ramp with a colour bar and min/max tags pinned to the hottest and coldest cells (leader lines, mono 14 px).

**Cutting plane** (`THREE.Plane` in `clippingPlanes` of every blade material):

- "Slice" slider 0–100%. Two orientations by a small toggle: **Across** (plane normal +Y; the slider lowers the cut from the tip to 10% span, showing the classic aerofoil cross-section with its five cavities) and **Along** (plane normal +Z through the camber surface; the slider moves from the suction side inward, opening the blade like a book to show the serpentine from the side).
- Cut faces without stencil buffers: draw each closed shell's back faces with a flat unlit colour. Outer skin back faces = metal cut colour (`#b9bec5`, or the local temperature colour in Heat mode); cavity tubes are drawn double-sided with their **outer** faces in the same metal cut colour and **inner** faces in coolant blue. Looking into the cut, the wall reads as solid metal and the cavities as blue holes. A 1.5 px accent outline on the cut edge (P1: draw the section polyline computed in JS at the cut height as a `LineLoop`).
- When the cut is active, a flat label "wall 1.2 mm" with a leader points at the wall, and "coating 0.15 mm" at the TBC edge.

**Explode layers** (toggle, 900 ms): split TBC, bond coat and metal wall each into pressure-side and suction-side halves (index ranges u < 0.5 and u ≥ 0.5). Move them along ±Z: metal ±1.1, bond coat ±1.9, TBC ±2.7. Ribs travel with their wall half. The cavity "core" stays in the middle with the particles still flowing through it. Platform and root drop 0.8 in −Y. Labels fade in beside each layer: "Ceramic coating: the oven glove", "Bond coat: the glue, and rust protection", "Single-crystal metal wall: carries the load", "Coolant passages: this blue shape is exactly the ceramic core the foundry casts the metal around". Tapping a label opens the related chapter.

### 5.3 Internal features (the part people come to see)

Define the inner wall as the aerofoil with `yt` reduced by the wall thickness w = 0.12 units (clamp at 0). The cavities are lofts of the polygon between chord fractions `[ta, tb]` on that inner loop (8 points per side → 16-gon), 12 spanwise stations each:

| Cavity | Chord range t | Span range | Role |
|---|---|---|---|
| C1 leading-edge cavity | 0.045–0.15 | 0.04–0.96 | Fed sideways by impingement jets from C2; empties through the showerhead holes |
| C2 feed channel | 0.17–0.30 | −0.3 (in the shank)–0.96 | Coolant flows up from the root; 10 crossover holes in the web at t = 0.16 |
| C3 serpentine pass 1 (up) | 0.33–0.45 | −0.3–0.94 | Ribbed |
| C4 serpentine pass 2 (down) | 0.47–0.59 | 0.06–0.94 | Ribbed; joined to C3 by a tip-turn box (t 0.33–0.59, span 0.90–0.95) |
| C5 serpentine pass 3 (up) | 0.61–0.72 | 0.06–0.95 | Ribbed; joined to C4 by a root-turn box (t 0.47–0.72, span 0.05–0.10); feeds the pin bank |
| Pin bank + trailing-edge slot | 0.74–0.97 | 0.05–0.95 | A thin wedge cavity; pins bridge it; exits through 10 slots on the pressure side at t = 0.92 |

Instanced details (one `InstancedMesh` each):

- **Rib turbulators:** boxes 0.9 × 0.035 × 0.035 laid on the pressure-side and suction-side inner walls of C3, C4, C5 at 45° to the flow (alternate the angle sign pass to pass), pitch 0.35 units (pitch/height = 10). 12 per wall per pass → 72 instances (medium 48, low 24). Colour: metal, slightly lighter so they read in X-ray.
- **Pin fins:** 6-sided cylinders, diameter 0.10, spanning the wedge cavity, staggered array 4 chordwise rows × 14 spanwise → 56 (low: 3 × 8).
- **Crossover impingement holes:** 10 short tubes through the C1/C2 web, diameter 0.07.
- **Film holes:** each hole is (a) a short 6-sided tube through the wall, inclined 30° to the surface pointing downstream (radially inclined for the showerhead), visible in X-ray and cut views, and (b) a dark elliptical disc on the surface with a faint blue rim, visible in Solid view. Rows:

| Row | Position u | Count along span | Hole type | Fed from |
|---|---|---|---|---|
| Showerhead (3 rows) | 0.485, 0.50, 0.515 | 14 each, staggered | cylindrical, angled 25° radially | C1 |
| Pressure side 1 | 0.40 | 12 | shaped (fan) | C2 |
| Pressure side 2 | 0.27 | 12 | shaped | C4 |
| Suction side "gill" | 0.60 | 12 | shaped | C2 |
| Trailing-edge slots | 0.04 | 10 (slots 0.3 tall) | pressure-side cutback slot | pin bank |
| Tip "dust" holes | tip cap | 4 | cylindrical | C2, C3, C4/C5 turn |

  Shaped holes show a small fan-shaped decal (a triangle widening downstream) instead of an ellipse.

**Direct labels** (HTML elements positioned from projected 3D anchors each frame, mono 14 px on a dark pill, leader line 1 px; hide any label whose anchor is behind the blade or which would overlap another; maximum 6 at once; phone maximum 3 and only for the active chapter's features): "Leading edge: hottest spot", "Showerhead film holes", "Impingement jets", "Ribs", "Serpentine: three passes", "Pin fins", "Trailing-edge slots", "Thermal barrier coating", "Platform", "Fir-tree root", "Coolant in: 900 K".

### 5.4 Particles (the living part)

**Coolant** (`THREE.Points`, size-attenuated round sprites drawn in the fragment shader, additive blending, size 0.06 units): each particle has `path`, `s` (0–1), `speed jitter` (0.8–1.2) and a small fixed lateral offset inside the channel. Positions come from pre-sampled polylines (200 samples each, linear interpolation), built once from `CatmullRomCurve3` through the cavity centre-lines:

- **Path A, forward circuit (30% of particles):** root inlet → up C2 → at a random crossover hole, jet across to C1 (speed × 3 for the jet, then a small radial "splash" on the leading-edge inner wall) → out a showerhead hole → along the outside surface towards the trailing edge on either side, hugging the wall at 0.04 units, fading out over 1.2 units.
- **Path B, serpentine (45%):** root inlet → up C3 → tip turn → down C4 → root turn → up C5 → peel off at a random height through the pin bank (weaving ±0.05 around pins) → out a trailing-edge slot → fade into the wake.
- **Path C, film rows (25%):** start in the feeding cavity at a random hole of rows PS1, PS2 or SS → through the hole → along the surface downstream, fading over 1.5 units.

Colour by the local coolant temperature from the march (blue at the root, paling and turning warm as it soaks up heat). **Speed is proportional to the coolant flow slider** (at the baseline 22 g/s a particle takes about 5 s root to exit; real transit time is a few milliseconds: say so in a tooltip: "Slowed down about a thousand times"). With cooling off, stop spawning and let existing particles finish.

When **film lift-off** is active (chapter h4, or M above about 1.5 on cylindrical rows), path A/C particles leave the surface on exit: offset from the wall rises to 0.35 units over the first 0.5 units and orange gas streaks pass underneath. This single visual is the heart of chapter 5.

**Hot gas** (`THREE.Points` or short line streaks): streamlines around the mid-span section computed once as offset curves of the aerofoil at distances 0.12, 0.3, 0.55, 0.9 units on both sides, entering from −X at the inlet flow angle (about +40° to the axis) and leaving near the trailing-edge direction, stacked at 8 span heights. Colour orange; speed constant. Opacity 0.5 so they never hide the blade. Toggle "Gas".

**Heat halo:** one additive billboard sprite behind the blade, radial gradient orange → transparent, scale and opacity driven by the mean metal temperature (invisible below 1,250 K, strong above 1,500 K). Cheap stand-in for bloom.

**Melt (hook only, motion allowed):** in the vertex shader, for vertices with local temperature above 1,600 K, displace by `m·(v²)·(0.0, −0.5, 0.0) + m·v·(0.35, 0, 0)` where m ramps 0 → 1 over 1.5 s after crossing, plus 3 droplet sprites leaving the tip downstream. On switching cooling back on, m returns to 0 in 0.6 s ("this is a simulation, so we can have our blade back").

### 5.5 Stage controls and readouts

Controls (bottom of the safe rectangle; glass pill buttons 44 px, icon + label on wide, icon only on phone with `aria-label` and a tooltip):

1. **Cooling air** switch (ON/OFF).
2. **Coolant flow** slider 0–60 g/s per blade, default 22; tick labelled "design" at 22; live secondary label "3.1% of the core's air".
3. **Layers** chips: TBC ✓, Film ✓, Ribs ✓ (each toggles a feature in both the picture and the physics).
4. **View**: Solid / X-ray / Heat.
5. **Slice** slider with Across/Along toggle.
6. **Explode** toggle.
7. **Flow** toggles: Coolant ✓, Gas ✓.
8. Play/pause motion; Reset view; 2D section view; Expand (phone).

On phone show 1, 4 (cycles), 5 (opens a slim slider over the stage), 6 and "More" (popover with the rest, using stable labels on switches as the tree does).

Readouts (top-right of the safe rectangle, mono, each with a tiny label above): **Gas 1,900 K** · **Hottest metal 1,300 K** · **Coolant in 900 K → out 1,083 K** · **Heat flux 1.2 MW/m²** · **Cooling effectiveness 0.57** · status chip. Status: < 1,350 K "Comfortable" (green dot); 1,350–1,450 "Short life: creeping and rusting fast" (amber); 1,450–1,600 "Hours to live" (orange); ≥ 1,600 "Melting" (red). A slim vertical **thermometer** at the right edge shows three markers on one scale (coolant, metal, gas) with the two dashed limits; it is the tug-of-war made visible, and the metal marker slides between the other two as the learner changes anything. Phone: three chips only (gas, metal, status) plus the thermometer at 60% height.

### 5.6 Scene B: the disc and cavity rig (chapters h6 and h10)

A 270° revolved cutaway (lathe `phiLength = 1.5π`, cut faces closed with `ShapeGeometry` of each profile at the two cut angles, painted flat as the tree does). Units: 1 unit = 50 mm. Axis along X. Profiles in (x, r):

- **HP turbine disc** (rotating, warm grey `#8f969e`): bore r 1.6–2.4 thick (x ±0.7), web r 2.4–5.2 thin (x ±0.22), rim r 5.2–6.0 (x ±0.6), with a forward cover-plate arm.
- **Blades:** 80 instances (medium 60 drawn, low 40) of a 6 × 4 lofted low-detail version of the hero aerofoil on the rim, r 6.0–7.0. One blade is highlighted in accent with a label "The blade you know".
- **Stator** (static, darker `#5f6b78`): nozzle guide vane platform and support ahead of the disc, carrying the **pre-swirl nozzles** (16 small angled tubes at r 4.6) and the stationary half of the **rim seal** (a double overlapping lip at r 5.85–6.0 with a 0.04 axial gap).
- **HP compressor drum cavity** (for h10), placed upstream at x −6…−3: two co-rotating discs (r 1.8–5.0) joined by a shroud at r 5.0, with the shaft at r 1.4 leaving an annular gap for axial throughflow.
- **Pipes:** two tubes from the compressor exit region over the combustor space to the pre-swirl ring (cold blue tint), and one bore tube.

Particle paths in the (x, r) plane, swept in θ by rotation: (1) compressor bleed → inner annulus → pre-swirl nozzles → receiver holes in the cover plate → up to the blade root (blue); (2) purge flow up the wheel-space → out through the rim seal into the gas path (blue); (3) **ingress**: orange particles from the gas path coming in through the rim seal and down the stator wall when sealing flow is low (count ∝ 1 − ε); (4) bearing-chamber buffer flow (pale blue, small); (5) h10: particles in the drum cavity moving in the r–θ plane as counter-rotating vortex pairs (see chapter 12).

The rotor spins at a visually calm 20 rpm when motion is on (label "slowed about 600×"); the stator stays still, which is itself a lesson.

### 5.7 Scene C: the combustor liner tile (chapter h7)

A gently curved wall panel about 8 × 5 units (1 unit = 10 mm) seen in section and from the hot side:

- Cold outer skin (1.2 mm) with an 8 × 5 grid of impingement holes.
- A 2 mm gap bridged by pedestals (instanced cylinders).
- Hot inner tile (1.5 mm + 0.4 mm TBC) with a 16 × 10 staggered grid of effusion holes inclined 25° (decals + tubes as for film holes).
- A flame-side volume: a large additive gradient plane and orange streaks flowing along the wall; brightness follows the luminosity slider.
- Three states: **Film slots** (the panel becomes a stepped louver wall with one slot and a visible decaying film), **Effusion** (single wall, many holes), **Impingement + effusion tile** (double wall). Cross-fade geometry groups, 400 ms.
- Particles: blue through impingement holes → splash → through effusion holes → merge into a blue film on the hot face that thins downstream. The wall's colour uses the incandescence ramp from the liner model.

### 5.8 Camera poses

Azimuth is measured about +Y from +Z (0° = looking at the suction side), elevation above the horizon; "box" is the width × height in scene units that must fit inside the safe rectangle; the engine computes distance from it.

| Pose | Scene | Target (x,y,z) | az / el | Box (w × h) | Used by |
|---|---|---|---|---|---|
| `hero` | A | (0, 1.6, 0) | −35° / 12° | 6.5 × 9.5 | hook, h12 |
| `whole-xray` | A | (0, 2.5, 0) | −150° / 8° (pressure side) | 5 × 7 | h3 |
| `wall-close` | A | (−0.4, 2.6, 0.3) | 0° / 60°, cut Across at 55% | 2.2 × 1.6 | h1, h5, h8 |
| `leading-edge` | A | (−1.5, 2.8, 0) | −95° / 5° | 2 × 3 | h3 (impingement), h4 (showerhead) |
| `serpentine-side` | A | (0.2, 2.5, 0) | 0° / 0°, cut Along at 50% | 4.6 × 6 | h3, h2 |
| `trailing-edge` | A | (1.3, 2.5, 0) | −160° / 10° | 2 × 3.4 | h3 (pins) |
| `film-row` | A | (−0.6, 2.6, −0.4) | −170° / 20° | 2.4 × 2 | h4 |
| `explode` | A | (0, 2, 0) | −60° / 15° | 9 × 9 | h5 |
| `lab` | A | (0, 2.5, 0) | −150° / 5° | 5 × 7 | h11 |
| `rig-overview` | B | (−1, 3.5, 0) | 30° / 18° | 14 × 9 | h6 |
| `rim-seal` | B | (−0.5, 5.9, 0) | 0° / 0° on the cut face | 2.4 × 1.8 | h6 |
| `preswirl` | B | (−0.8, 4.6, 0) | 10° / 5° | 3 × 2.4 | h6 |
| `drum-cavity` | B | (−4.5, 3.2, 0) | 80° / 10° (near axial view) | 7 × 7 | h10 |
| `liner` | C | (0, 0, 0) | 35° / 25° | 9 × 6 | h7 |
| `liner-section` | C | (0, 0, 0) | 0° / 0° | 5 × 3 | h7 |
| `far-calm` | A | (0, 2, 0) | −35° / 12° | 12 × 16 (blade small, dim 60%) | h9, h2 when the card widget is the focus |

For portrait phones rotate nothing but fit the box to the 38dvh stage; if a box cannot fit at readable size, use its phone variant: `hero` 5.5 × 8, `rig-overview` 9 × 8 with target (0, 4.5, 0).

Scene switches (A ↔ B ↔ C): fade the canvas to 0 over 180 ms, swap groups, fade in. Under reduced motion do the same without camera movement.

### 5.9 2D fallback (and "2D section" view for everyone)  — P0

An inline SVG, drawn from the **same** `section(t)` function and cavity table, with two linked views:

1. **Cross-section at mid-span** (the Across cut): TBC ring, bond-coat line, metal wall, five cavities, crossover hole, pins as circles in the wedge, film holes as gaps with small arrows. The wall is drawn as 48 short stroke segments coloured by the thermal map row at v = 0.5, so the same physics colours it. Coolant shown as blue dots animated with `stroke-dashoffset` (static dashes under reduced motion); gas as orange dashes outside. Film jets are small blue plumes that bend along the wall, and lift off when M is high.
2. **Side view** (the Along cut): outline of the blade with the serpentine drawn as a path, angled rib ticks, pin dots, hole rows, root and platform; a spanwise temperature strip beside it.

The fallback supports every state the 3D blade does: cooling on/off (colours climb with the same time lag; a "MELTING" stamp instead of the sag), flow slider, TBC/film/ribs toggles, labels, and per-chapter highlighting (the chapter's features get the accent stroke; everything else dims to 40%). For scenes B and C the fallback is a flat (x, r) section of the rig with the same particle paths as animated dashes, and a flat section of the liner wall.

Show a quiet note when the fallback was forced: "3D is not available on this device, so here is the 2D drawing. Everything still works." The "2D section" control lets 3D users switch to this drawing at any time: it is the clearest labelled diagram of the blade and doubles as the "picture" for print or screenshots.

Note on the two metal numbers: the stage readout "Metal" and the status chip use `max_metal` from the 1D march (the chord-average at the hottest height: the design number, 1,300 K at baseline). The thermal map adds local variation around the blade for colour, and its extremes appear only as "hottest spot" / "coolest spot" tags in Heat view. Tooltip on the readout: "Average around the blade at its hottest height. Local hot spots run higher: switch to Heat view to find them." In `selfTest()`, check that the map's chordwise mean at each span height is within 60 K of the march; if not, shift the map by the difference.

---

## 6. The journey: twelve chapters

Learning order (three acts). The level filter can hide any of them; prerequisites inside the module are always earlier in this order.

| # | Id | Chapter title | Short name | Level | Act |
|---|---|---|---|---|---|
| 1 | h1 | Three ways heat moves | Three ways | 2 Intermediate | I. The impossible blade |
| 2 | h2 | Putting numbers on a breeze | Putting numbers on it | 3 Advanced | I |
| 3 | h5 | The oven glove: thermal barrier coatings | The oven glove | 3 Advanced | I |
| 4 | h3 | Veins in the blade: internal cooling | Veins in the blade | 4 Graduate | I |
| 5 | h4 | A blanket of air: film cooling | A blanket of air | 4 Graduate | I |
| 6 | h12 | Design it: the blade cooling model | Design it | 4 Graduate | I (capstone, hands-on) |
| 7 | h7 | The flame's walls: combustor liner cooling | The flame's walls | 3 Advanced | II. The rest of the hot engine |
| 8 | h6 | The hidden plumbing: secondary air system | The hidden plumbing | 4 Graduate | II |
| 9 | h9 | Where the heat goes: thermal management | Where the heat goes | 3 Advanced | II |
| 10 | h11 | Measure it yourself: experimental heat transfer | Measure it | 4 Graduate | III. How we know (hands-on) |
| 11 | h8 | Solid meets gas: conjugate heat transfer | Solid meets gas | 5 PhD / research | III |
| 12 | h10 | The spinning cavity: rotating-cavity heat transfer | The spinning cavity | 5 PhD / research | III |

A learner on "up to Advanced" sees chapters 1, 2, 3, 7, 9: a complete beginner-to-advanced story (how heat moves, how to estimate it, the coating, the combustor wall, where the waste heat goes). Each chapter header shows: number, title (serif), level chip, the tree's one-line summary, "Builds on:" links (tree ids as chips, e.g. `t6 Viscous flow & boundary layers`, linking to `../../knowledge-tree/index.html#concept=t6`), and the tick.

Conventions below: **Stage** = what the world does on entering the chapter. **Copy** is exact. Beat levels are the chapter's level unless marked. Each chapter's Hook starts with the `Analogy` line.

---

### Chapter 1 · h1 · Three ways heat moves · Intermediate

*Builds on: t1 First law & thermodynamic properties, f4 Ordinary differential equations.*

**Stage.** Scene A, pose `wall-close`, X-ray, cut Across at 55% span, gas and coolant on. The `Staircase` is pinned to the wall by a leader line. The three vignette taps below also pulse the matching thing on the blade (gas streaks for convection, the wall for conduction, the halo for radiation).

**Hook.** Think of it like: *a spoon in hot soup, wind on your face, sun on your skin.*

> You already know all three. Leave a metal spoon in hot soup and the handle warms up: heat creeping through a solid, atom nudging atom. That is **conduction**. Step out on a windy day and you feel colder than the thermometer says: moving air carrying your heat away. That is **convection**. Stand in winter sunshine and your face is warm while the air is freezing: heat arriving as light, across empty space. That is **radiation**.
>
> A turbine blade gets all three at once, at a strength nothing in your kitchen comes close to.

Picture: three small looping SVG vignettes in a row (spoon in bowl with heat creeping up the handle; face with wind lines; sun and cheek), each a button. Tapping one shows its engine twin in one line: "Conduction: heat crossing the 1.2 mm blade wall." "Convection: 1,900 K gas scrubbing the outside, 900 K air scrubbing the inside." "Radiation: the flame glowing onto the combustor walls and the first vanes."

**Wait, what?**

> In a sauna the air is 90 °C and you sit there happily. Water at 90 °C would scald you in a second. Same temperature, completely different heat flow. Temperature difference is only the *push*. How much heat actually moves depends on how easy the path is. Engineers call that ease **h**, the heat transfer coefficient, and most of this module is really about h.

**Intuition: the tug-of-war.** Interactive `TugOfWar`: a horizontal bar with a red team on the left (gas, 1,900 K) and a blue team on the right (coolant, 900 K); the rope's marker is the metal temperature shown in big mono digits. Two sliders named in plain words: "Hot side grip" (h on the gas side, 500–9,000 W/m²K, default 4,500) and "Cold side grip" (500–9,000, default 4,500). Team sizes (number of little figures, 1–9) follow the sliders. Rule used (thin wall): `T_m = (hg·Tg + hc·Tc)/(hg + hc)`. Three preset buttons: "No cooling" (cold grip → 0: marker slams to 1,900 K), "Evenly matched" (1,400 K), "Cooled blade" (hg 4,500, hc 6,840 → 1,297 K).

Copy above it:

> Picture the metal as the flag on a tug-of-war rope. The gas pulls it towards 1,900 K. The cooling air pulls it towards 900 K. Whoever has the better grip wins more of the rope.

Then a `Predict`: "The two sides are evenly matched and the metal sits at 1,400 K. You double the cold side's grip. Where does the metal end up?" (a) 900 K (b) about 1,230 K (c) 700 K (d) 1,150 K. Reveal animates the slider: 1,233 K. Copy: "Doubling the grip did not halve anything. The cold side went from half the pull to two thirds of it. Every improvement in cooling is fought against a hot side that is still pulling."

**In the engine.** `SeeIt` → `wall-close`.

> Here is the real wall, sliced open. From hot to cold: fast gas, a ceramic coating two sheets of paper thick, 1.2 mm of nickel alloy, and cooling air. Heat pours through it at about 1.7 million watts per square metre. Sunlight at noon is about a thousand. This wall passes the heat of seventeen hundred suns, all day.

Tile row (mono numbers): `1.7 MW/m²` through the wall · `≈ 20×` an electric hob ring on full · `1.2 mm` of metal · `about 80 K per mm` of temperature gradient inside the metal.

> Which mode matters where? On the blade, convection from the gas does nearly all the heating. Conduction carries it through coating and metal. Convection hands it to the cooling air. Radiation is a side-show for the rotating blades but a main act in the combustor, where the walls stare straight into the flame (chapter 7).

**The maths.** (beat level 2; an "Advanced" fold for Biot number)

> Three laws, one for each mode. In words first: heat flow per square metre equals a push divided by a resistance.

```
Conduction (Fourier):        q = k · (T_hot − T_cold) / t          resistance  R = t / k
Convection (Newton):         q = h · (T_fluid − T_surface)         resistance  R = 1 / h
Radiation (Stefan–Boltzmann): q = ε · σ · (T_hot⁴ − T_cold⁴)       σ = 5.67 × 10⁻⁸ W/m²K⁴
Layers in a row add up:      q = (T_gas − T_coolant) / (R1 + R2 + R3 + ...)
```

> If you know Ohm's law, you already know this. Temperature is voltage, heat flow is current, and each layer is a resistor in series. The biggest resistor takes the biggest share of the drop.

`Worked` example, "The blade wall, no film yet":

1. Resistances (m²K/W): gas film 1/4,500 = 2.22 × 10⁻⁴; coating 150 × 10⁻⁶/1.0 = 1.50 × 10⁻⁴; metal 1.2 × 10⁻³/22 = 0.55 × 10⁻⁴; coolant film 1/6,840 = 1.46 × 10⁻⁴. (The coolant value is 5,700 W/m²K with ribs, times 1.2 because the inside has more area.)
2. Total 5.73 × 10⁻⁴.
3. Heat flux q = (1,900 − 900)/5.73 × 10⁻⁴ = **1.75 MW/m²**.
4. Walk down the stairs: 1,900 → (−388) → 1,512 K coating surface → (−262) → **1,250 K metal hot side** → (−95) → 1,155 K metal cold side → (−255) → 900 K.
5. Check: metal 1,250 K is below the 1,300 K limit. The blade lives.

Advanced fold, "Is the metal all one temperature?":

> The Biot number compares how hard heat is pushed in with how easily it spreads inside: Bi = h·t/k = 4,500 × 0.0012/22 ≈ 0.25. Well under 0.1 would mean "one temperature throughout". At 0.25 the wall carries a real gradient: 95 K across 1.2 mm. The hot face wants to expand more than the cold face, and that fight is thermal stress. Every start-up and shut-down flexes it: the seed of thermal fatigue (module S).

Radiation note: "A black surface at 1,900 K radiates σT⁴ = 0.74 MW/m². Double the temperature and that becomes 16 times larger. That fourth power is why radiation is nothing at room temperature and fierce in a flame."

**Try it: build the wall.** The full `Staircase` with sliders: gas-side h (1,000–9,000), coolant-side h (0–10,000; 0 labelled "cooling off"), coating thickness (0–300 µm), wall thickness (0.6–3.0 mm), wall material (segmented: nickel alloy 22 / stainless steel 25 / copper 380 / ceramic composite 10 W/mK), gas temperature (1,500–2,100 K), coolant temperature (700–1,000 K). Starts with **no coating** so the metal reads 1,375 K (over the limit, line turns red). Three challenges, each auto-detected with a tick and a one-line debrief:

1. "The metal is at 1,375 K. Get it under 1,300 K without touching the coolant side." (Any route. Typical: coating ≥ about 80 µm.) Debrief: "You added a resistance on the hot side, so less heat arrives. That is a thermal barrier coating. Chapter 3."
2. `Predict` first: "Make the wall thinner, 1.2 mm → 0.6 mm. Does the hot face get hotter or cooler?" Then try it: 1,375 → 1,338 K. Debrief: "Cooler. The metal is itself a resistance between the hot face and the coolant. Thin walls cool better, which is why blade walls are as thin as casting and strength allow."
3. "Put on the thickest coating, then switch the cooling off." Everything rises to 1,900 K. Debrief: "With no heat flowing, no layer has a temperature drop, however good an insulator it is. Insulation only works together with cooling. Remember this one."

The stage mirrors every slider: wall and coating thickness change in the cut view, colours follow.

**Go deeper** (beat level 4). Short paragraphs, then references.

> *Fins.* Ribs and pins inside the blade are fins: they add area, but a fin is only useful if heat can conduct along it faster than it leaves. Fin efficiency η_f = tanh(mL)/(mL), m = √(hP/kA).
> *Transients.* How fast does a wall respond? τ = ρ·c·t/h ≈ 8,700 × 600 × 0.0012/4,500 ≈ 1.4 s for the blade skin, minutes for a thick disc. That mismatch drives tip clearances and thermal stress during take-off (chapter 12).
> *Radiation in gases.* Hot CO₂, H₂O and soot emit in bands; the gas's emissivity rises with pressure and path length (chapter 7).

References: Incropera, DeWitt, Bergman & Lavine, *Fundamentals of Heat and Mass Transfer*, chapters 1–5 (the standard first text). Han, Dutta & Ekkad, *Gas Turbine Heat Transfer and Cooling Technology* (2nd ed., 2012), chapter 1 (why turbines need cooling, with real engine numbers). Rolls-Royce, *The Jet Engine*, turbine and cooling chapters (pictures of real hardware).

**Check yourself.**

1. Why does 90 °C water burn when 90 °C sauna air does not?
   - Water stores more "cold". ✗ "It is about how fast heat crosses to your skin, not what the water stores."
   - **Water's heat transfer coefficient is far higher.** ✓ "Same push, much easier path: hundreds of times more heat flow."
   - Air cannot conduct heat at all. ✗ "It can, just poorly. And moving air convects."
2. In a stack of layers, which layer has the biggest temperature drop?
   - The thickest. ✗ "Thick but conductive (like the metal wall) can be a small step."
   - **The one with the largest resistance.** ✓ "Drop = heat flux × resistance, and the heat flux is the same through every layer."
   - The one nearest the gas. ✗ "Position does not matter in a series stack."
3. Gas at 1,900 K, coolant at 900 K, equal h on both sides, thin bare wall. Metal temperature?
   - 1,900 K ✗ "Only if nothing is pulling from the cold side." · 900 K ✗ "Only if the hot side had no grip." · **1,400 K** ✓ "Evenly matched: halfway." · 1,650 K ✗ "That would need the hot side to grip three times harder."
4. You make the blade wall thinner and change nothing else. The hot face of the metal:
   - Gets hotter, there is less metal to soak up heat. ✗ "In steady state nothing is soaking up; heat just passes through."
   - **Gets cooler.** ✓ "One resistance between the hot face and the coolant just shrank."
   - Stays the same. ✗ "Only if the wall's resistance were zero already."
5. A surface's absolute temperature doubles. Its radiated power goes up by:
   - 2× ✗ · 4× ✗ · **16×** ✓ "T to the fourth power: 2⁴." (For each wrong one: "Radiation goes as T⁴, so doubling gives 2 × 2 × 2 × 2.")

**Next up nudge.** "You can now read the staircase. But where does a number like 4,500 W/m²K come from? Next: **Putting numbers on a breeze**."

---

### Chapter 2 · h2 · Putting numbers on a breeze · Advanced

*Builds on: h1, t6 Viscous flow & boundary layers.*

**Stage.** Scene A, pose `serpentine-side` (cut Along), phone stage `mini`. The chapter's flow slider drives coolant particle speed in the passages and the inner-wall colour, so the learner sees "faster flow, cooler wall" on the real thing.

**Hook.** Think of it like: *why a breeze cools you faster than still air, put into numbers.*

> Stir your tea and it cools faster. Hold your arm out of a car window and it chills in seconds. Weather forecasts even publish a "feels like" temperature for windy days. Everyone knows moving fluid carries heat better than still fluid. Engineers needed to know **how much** better, for any fluid, any size, any speed. The answer is one of the neatest tricks in engineering: squash everything into three numbers with no units, and a whole world of different problems falls onto a single line.

**Wait, what?**

> A blowtorch flame is hotter than the gas in a turbine. Yet turbine gas would heat a spoon roughly twenty times faster than the torch does. The reason is pressure. At 40 bar the gas is 40 times denser, so far more molecules slam into the surface each second, and h rises by about 40^0.8 ≈ 19. Engine heat transfer is brutal less because of temperature than because of density.

**Intuition: the blanket.** Interactive `Blanket` (canvas, 100% × 220 px): side view of flow over a wall, left to right. A slow, sticky layer (the boundary layer) is drawn as a shaded band that thickens downstream; little heat arrows cross it, shorter where it is thick. Controls: "Flow speed" slider; a "Trip it" toggle that turns the layer turbulent from a chosen point (the band fills with eddies and the heat arrows jump in length); a draggable probe that reads "h here = … W/m²K". Uses the flat-plate formulas of 4.3 with air at 1 bar and 300 K so the numbers are everyday ones (5–80 W/m²K).

> Right at any surface the fluid is stuck to it and barely moves. Heat has to cross this thin, lazy layer by conduction, and air is a terrible conductor. The layer is a blanket. A faster flow squashes the blanket thinner. Turbulence stirs it. Thin, stirred blanket: high h. That is the whole story of convection, and the rest is bookkeeping.

Three plain definitions as tappable tiles:

- **Reynolds number, Re = ρ·U·L/μ**: "How wild the flow is. Low: smooth and syrupy. High: turbulent."
- **Prandtl number, Pr = μ·cp/k**: "A property of the fluid: does it spread momentum or heat more easily? Air: 0.7. Water: about 7. Engine oil: over 100."
- **Nusselt number, Nu = h·L/k**: "The score. How many times better the moving fluid carries heat than the same fluid standing still."

**In the engine.** A small unrolled map of the blade with five `SeeIt` buttons, each naming the textbook flow it resembles and a typical h:

| Where | Looks like | Typical h (W/m²K) |
|---|---|---|
| Leading edge | A cylinder facing the wind | 6,000–8,000 |
| Pressure and suction surfaces | A flat plate, laminar then turbulent | 2,500–5,000 |
| Inside the serpentine | Flow in a pipe | 2,000 smooth, about 4,500 ribbed |
| Trailing-edge pins | A bank of tubes | 3,000–5,000 |
| Inside the leading edge | Jets hitting a wall | 5,000–8,000 |

> Each of these has its own measured formula, called a correlation. They are not laws of nature. They are careful summaries of experiments, and each one is honest only inside the range it was measured in.

**The maths.**

```
Inside a pipe, turbulent (Dittus–Boelter):   Nu = 0.023 · Re^0.8 · Pr^0.4        then  h = Nu · k / D
valid for Re above about 10,000, 0.6 < Pr < 160, long smooth pipes; good to about ±25%
```

> Read it aloud: the score (Nu) grows with how wild the flow is (Re), but with a power of 0.8, a little less than in proportion. Double the flow and you get 2^0.8 = 1.74 times the cooling, not twice. Nature builds diminishing returns into the formula.

`Worked` example, "One cooling passage":

1. Flow in one channel: 5.6 g/s. Hydraulic diameter 3 mm, flow area 12 mm². Air at 900 K: μ = 3.9 × 10⁻⁵ Pa·s, k = 0.062 W/mK, Pr = 0.70.
2. Re = ṁ·D/(A·μ) = 0.0056 × 0.003 / (12 × 10⁻⁶ × 3.9 × 10⁻⁵) ≈ **35,900**. Turbulent: the formula applies.
3. Nu = 0.023 × 35,900^0.8 × 0.70^0.4 = 0.023 × 4,410 × 0.867 ≈ **88**.
4. h = 88 × 0.062 / 0.003 ≈ **1,800 W/m²K** for a smooth passage.
5. With ribs (chapter 4) multiply by about 2.5: **4,500 W/m²K**. That is the number we used in chapter 1.

Also listed, each with one line of meaning: flat plate laminar `Nu_x = 0.332 Re_x^0.5 Pr^1/3`; flat plate turbulent `Nu_x = 0.0296 Re_x^0.8 Pr^1/3`; stagnation line of a cylinder `Nu_D = 1.14 Re_D^0.5 Pr^0.4`.

**Try it: the h calculator.** Segmented scenario: *Cooling passage* / *Blade surface (flat plate)* / *Leading edge*. Sliders (ranges per scenario): mass flow or velocity, size (D or x), pressure 1–45 bar, temperature 300–2,000 K. Outputs in tiles: Re, Nu, **h**, and a regime tag: "laminar", "turbulent", or amber "outside the range this formula was measured for: treat with suspicion". A log–log `Chart` of Nu against Re shows the correlation line with a moving marker.

Presets: "Your arm in a 5 m/s breeze" (h ≈ 30), "Hair dryer on a spoon", "Blade passage at take-off" (the worked example), "Same passage in a lab at 1 bar".

Challenges:

1. `Predict`: "Same speed, same temperature. Raise the pressure from 1 bar to 40 bar. h goes up by about…" 1× / 6× / **19×** / 40×. Then drag the pressure slider and watch.
2. "Find two different ways to double h in the cooling passage." Detected routes: flow × 2.4 or more; diameter ÷ 1.5 or more at the same mass flow (h ∝ D^−1.8). Debrief: "Smaller passages are a bargain for heat transfer. The price is pressure drop, coming up in chapter 4."
3. "Drop the flow until the tag turns amber." Debrief: "Below Re of about 10,000 this formula has no business being used. Knowing when a correlation stops is as important as knowing the correlation."

**Go deeper** (level 4).

> *Reynolds analogy.* The same eddies that drag on a wall also carry heat to it: St = Nu/(Re·Pr) ≈ C_f/2 (Chilton–Colburn: St·Pr^2/3 = C_f/2). Friction and heat transfer are two faces of one thing, which is why ribs that cool better always cost pressure.
> *Why real blades beat the textbook.* The gas leaving a combustor has 10–20% turbulence, which can nearly double leading-edge heat transfer; roughness from deposits adds more; the point of transition moves with every operating condition. Gas-side h is typically known to ±10–20% at best, and that uncertainty runs straight through to blade life (chapters 6 and 10).
> *Better pipe formula.* Gnielinski: Nu = (f/8)(Re − 1,000)Pr / [1 + 12.7·(f/8)^0.5·(Pr^2/3 − 1)], good to about ±10% from Re 3,000 to 5 × 10⁶.
> *High speed.* In fast flow the wall feels the recovery temperature T_r = T + r·U²/2cp with r ≈ Pr^1/3, not the static temperature.

References: Incropera et al., chapters 6–8. Kays, Crawford & Weigand, *Convective Heat and Mass Transfer* (boundary-layer theory behind the correlations). Dittus & Boelter (1930), Univ. California Publ. Eng. 2. Gnielinski (1976), Int. Chem. Eng. 16. Han, Dutta & Ekkad, chapter 2 (turbine external heat transfer, turbulence and roughness effects).

**Check yourself.**

1. A Nusselt number of 88 means:
   - The wall is 88 K hotter than the fluid. ✗ "Nu has no units; it is a ratio."
   - **The flow carries heat 88 times better than still fluid conducting across the same distance.** ✓
   - The flow is turbulent. ✗ "That is Reynolds' job. Nu is the result, not the regime."
2. You double the coolant mass flow in a turbulent passage. h becomes about:
   - 2× ✗ "It would if the exponent were 1." · **1.74×** ✓ "2^0.8." · 4× ✗ "That would be a square law." · the same ✗ "Faster flow thins the blanket."
3. Why is heat transfer in a running engine so much higher than in a room-pressure test at the same speed?
   - The gas is hotter. ✗ "Temperature is the push, not h. Hotter gas is actually a bit less dense."
   - **The gas is many times denser, so Reynolds number is many times higher.** ✓
   - Engines use special air. ✗ "Same air, squeezed."
4. Which textbook flow best describes the inside of a serpentine passage?
   - Flat plate ✗ "That suits the outside surfaces." · Cylinder in crossflow ✗ "That is the leading edge." · **Flow in a pipe** ✓ · Free jet ✗ "That is impingement."
5. Your passage has Re = 1,500. You use Dittus–Boelter anyway. What is wrong?
   - Nothing. ✗ · **The flow is laminar; the formula was fitted to turbulent flow and will over-predict.** ✓ · The Prandtl number is out of range. ✗ "Air's 0.7 is fine. It is Re that is out."

**Next up nudge.** "You can now estimate both grips in the tug-of-war. Time for the first trick to beat it: **the oven glove**."

---

### Chapter 3 · h5 · The oven glove: thermal barrier coatings · Advanced

*Builds on: h1, x5 Coatings.*

**Stage.** Scene A, pose `explode`, layers exploded on entry (after a 600 ms beat showing the solid, coated blade). The coating thickness slider thickens the TBC shells (drawn 2× real) and recolours the metal. "Chip the coating" removes a patch.

**Hook.** Think of it like: *an oven glove for turbine blades.*

> You can lift a 220 °C tray out of the oven wearing a thick glove. The glove is not cold, and it does not remove any heat. It is just a poor conductor: heat crosses it slowly, so your skin stays far cooler than the tray. A thermal barrier coating is a ceramic glove about as thick as two sheets of paper, sprayed onto the blade. It keeps the metal roughly 100 to 150 K cooler. In a world where 15 K halves a blade's life, that is enormous.

**Wait, what?** (two, shown one after the other)

> **A glove only buys time.** Hold that tray for ten minutes and even the best glove will burn you. So how does a coating protect a blade for thousands of hours? Because your hand is not cooled from the inside, and the blade is. A coating only produces a temperature drop while heat is *flowing* through it. On an uncooled blade it does nothing at all in steady flight.

> **The coated blade is hotter on the outside.** Add the coating and the surface the gas touches goes *up*, from about 1,375 K to about 1,510 K. The ceramic takes the heat so the metal underneath does not have to.

**Intuition.** The `Staircase` with one big slider, "Coating thickness", 0–300 µm, and a cooling ON/OFF switch. As the coating step grows, the other three steps visibly shrink and the heat-flux number falls (2.36 → 1.75 MW/m² at 150 µm).

> Watch what the coating really does. It does not just add its own step. It chokes the heat flow, so every other step shrinks too. That is why the metal benefit (125 K) is smaller than the drop across the coating itself (262 K). People mix these two numbers up all the time.

`Predict` before the switch is enabled: "Coating at its thickest. Now switch the cooling off. The metal ends up…" (a) about 150 K below the gas (b) about 50 K below (c) **at gas temperature**. Reveal: all steps collapse.

**In the engine.** `SeeIt` → explode. Labels on the layers, with copy:

> From the outside in. **Top coat**: zirconia with 7–8% yttria (YSZ), about 100–300 µm, conductivity about 1 W/mK, around twenty times worse than the metal. **Bond coat**: a metallic layer about 50–125 µm that holds the ceramic on and protects the alloy from oxygen. Between them grows a film of alumina, the **thermally grown oxide**, a few millionths of a metre thick. Then the **single-crystal superalloy** that carries the load.

Two-up tile: "Plasma-sprayed: molten droplets splat like pancakes. Lowest conductivity (about 0.9). Used on combustors and vanes." / "EB-PVD: grown from vapour as tiny columns, like a field of wheat. Bends with the blade without cracking (about 1.6). Used on rotating blades."

> Why zirconia? Low conductivity, and it expands on heating almost as much as nickel does, so the two do not tear apart. How does it die? The oxide film thickens every hour at temperature; at around 5–10 µm the stored strain peels the coating off in flakes: **spallation**. And sand or volcanic ash melts at about 1,500 K, soaks into the columns, and cracks them on cooling (called CMAS attack). This is one reason airlines avoid ash clouds.

**The maths.**

```
Coating resistance:           R = t / k = 150 × 10⁻⁶ / 1.0 = 1.5 × 10⁻⁴ m²K/W
Drop across the coating:      ΔT_coat = q · t / k
Metal benefit:                ΔT_metal = (T_gas − T_coolant) · (R_wall + R_coolant) · [ 1/ΣR_before − 1/(ΣR_before + R_coat) ]
```

`Worked` example:

1. No coating: ΣR = 4.23 × 10⁻⁴, q = 1,000/4.23 × 10⁻⁴ = 2.36 MW/m², metal hot face = 1,900 − 2.36 × 10⁶ × 2.22 × 10⁻⁴ = **1,375 K**. Too hot.
2. Add 150 µm: ΣR = 5.73 × 10⁻⁴, q = 1.75 MW/m².
3. Coating surface 1,512 K. Drop across coating 1.75 × 10⁶ × 1.5 × 10⁻⁴ = 262 K. Metal hot face **1,250 K**.
4. Benefit to the metal: 1,375 − 1,250 = **125 K**.
5. Double it to 300 µm: metal 1,178 K. The second 150 µm bought 72 K, not another 125. And the surface is now at 1,593 K, beyond what YSZ tolerates for long (about 1,470–1,500 K before it sinters and changes phase).

**Try it: spend the coating.** Controls: thickness 0–300 µm; type (plasma-sprayed 0.9 / EB-PVD 1.6 / next-generation 0.6 W/mK); and a three-way choice, "What do you want to buy with it?":

- **A longer life**: same air, same gas. Shows metal temperature and a life multiplier from Larson–Miller (section 4.7), e.g. "125 K cooler: life longer by far more than 10×; in practice something else then limits it".
- **Less cooling air**: metal held at 1,300 K. Shows required flow from the blade model: 34.2 g/s bare → 25.1 (100 µm) → 22.3 (150 µm) → 20.0 (200 µm) → 16.6 (300 µm). Headline: "150 µm of ceramic saves a third of this blade's cooling air."
- **A hotter engine**: same air, metal at 1,300 K. Shows the allowable gas temperature (bisection on `Tg_mean`): about 1,700 K bare → 1,900 K with 150 µm. Copy: "In this simple model, two sheets of paper's worth of ceramic is worth about 200 K of gas temperature. Real designers bank less, because they must survive a chip."

Button **"Chip the coating"**: a `Predict` ("A fingernail-sized flake comes off. The metal underneath rises by about… 10 K / 40 K / **over 100 K**"), then a patch on the 3D blade loses its TBC and glows; a tag reads "+125 K here". Copy: "This is why coatings were treated as a bonus for decades before designers dared to rely on them."

**Go deeper** (level 4–5).

> *Why the columns matter.* EB-PVD columns give in-plane compliance; the price is higher conductivity because heat runs down the columns. Plasma-spray splat boundaries lie across the heat flow: lower k, lower strain tolerance.
> *What limits temperature.* Above about 1,470 K YSZ sinters (stiffens) and its metastable t′ phase slowly decomposes; on cooling the monoclinic transformation brings a volume change that cracks it. Gadolinium zirconate and other low-k oxides run hotter and resist CMAS, usually as a top layer over YSZ.
> *Radiation.* Zirconia is partly transparent in the near infrared, so at combustor temperatures some heat passes through by radiation: a research topic.
> *The oxide clock.* TGO thickness grows roughly as √time; life models tie spallation to a critical thickness and to the number of thermal cycles.

References: Padture, Gell & Jordan (2002), "Thermal barrier coatings for gas-turbine engine applications", *Science* 296 (the classic overview). Clarke, Oechsner & Padture (2012), "Thermal-barrier coatings for more efficient gas-turbine engines", *MRS Bulletin* 37. Evans, Mumm, Hutchinson, Meier & Pettit (2001), "Mechanisms controlling the durability of thermal barrier coatings", *Prog. Mater. Sci.* 46. Levi, Hutchinson, Vidal-Sétif & Johnson (2012), "Environmental degradation of thermal-barrier coatings by molten deposits", *MRS Bulletin* 37. Links: tree concept x5.

**Check yourself.**

1. A coated blade has no internal cooling. In steady flight the coating lowers the metal temperature by:
   - About 125 K. ✗ "That needs heat flowing through the coating." · **Nothing.** ✓ "No heat flow, no drop. Insulation needs a heat sink behind it." · It depends on thickness. ✗ "Zero flux times any resistance is zero."
2. You double the coating thickness. The metal benefit:
   - Doubles. ✗ "The thicker coating cuts the heat flux, which shrinks its own drop."
   - **Grows, but by less than double.** ✓ "125 K became 197 K in our example."
   - Stays the same. ✗ "More resistance does help; just not in proportion."
3. Compared with a bare blade, the outer surface of a coated blade is:
   - Cooler. ✗ "The metal is cooler. The surface the gas touches is not." · **Hotter.** ✓ "Less heat leaves the gas, so the surface sits closer to gas temperature." · The same. ✗
4. Why zirconia rather than, say, alumina?
   - It is cheaper. ✗ · **Very low conductivity and thermal expansion close to the metal's.** ✓ · It melts at a lower temperature. ✗ "It melts far higher, about 2,950 K."
5. What usually triggers spallation?
   - The ceramic melts. ✗ · **The oxide layer under the ceramic grows until its stored strain peels the coating off.** ✓ · Cooling air leaks under it. ✗

**Next up nudge.** "The coating weakened the hot pull. Now strengthen the cold one: go inside the blade. Next: **Veins in the blade**."


---

### Chapter 4 · h3 · Veins in the blade: internal cooling · Graduate

*Builds on: h2, m6 Axial turbines.*

**Stage.** Scene A, pose `whole-xray`, X-ray view, coolant particles on, gas dimmed to 30%. The guided tour below moves through `leading-edge`, `serpentine-side`, `trailing-edge`. The feature chooser in "Intuition" highlights ribs, pins or impingement holes on the blade in accent.

**Hook.** Think of it like: *cool air running through channels inside the blade, like veins carrying blood.*

> On a 40 °C day your body holds its core at 37 °C by pumping blood through a fine network just under the skin. A car engine does the same with water channels cast into its block. A turbine blade, small enough to sit in your palm, hides a three-pass maze inside a wall one millimetre thick, and pushes air through it fast enough to carry away the heat of two electric kettles.

**Wait, what?** (two)

> **The passages are rough on purpose.** A smooth pipe is the worst pipe for cooling. Designers cast rows of little ribs into the walls to trip the flow and make it tumble. Ribs raise heat transfer about 2 to 3 times. They also raise friction 5 to 10 times, and here that is a price worth paying.

> **Spin it and the cooling goes lopsided.** In a rotating passage the Coriolis force shoves the coolant against one wall. In a pass flowing outward, the trailing wall is cooled much better and the leading wall worse. In the next pass, flowing inward, it flips. A blade tested standing still will lie to you.

**Intuition: follow one puff of air.** A six-stop guided tour (Next / Back buttons, camera flight per stop, one sentence each, the puff drawn as a brighter particle cluster). Under reduced motion each stop is a still.

| Stop | Pose | Copy |
|---|---|---|
| 1 | root, from below | "Air arrives at the root at 900 K and about 40 bar, straight from the compressor. It splits into two circuits." |
| 2 | `leading-edge` | "The front circuit runs up a feed channel and squirts sideways through a row of small holes. These jets hit the inside of the leading edge, the hottest spot on the blade, like a shower turned on a hot pan. This is **impingement**: the strongest cooling there is." |
| 3 | `leading-edge`, outside | "Spent, the air leaves through the showerhead holes and wraps around the nose as a film. Chapter 5." |
| 4 | `serpentine-side` | "The rear circuit climbs the first pass over angled **ribs**. Each rib kicks the slow air off the wall and brings fresh, cool air down in its place." |
| 5 | tip turn | "A hairpin bend at the tip, down the second pass, another bend, up the third. By now the air has warmed by more than 150 K and cools less well. That is why the freshest air went to the leading edge." |
| 6 | `trailing-edge` | "The trailing edge is too thin for a passage. **Pin fins** bridge the two walls instead: they stir the air, add surface, and hold the thin edge together. The air leaves through slots and is gone." |

Then the `FeatureChooser`: five cards (Smooth channel / 90° ribs / 45° angled ribs / Pin-fin bank / Impingement jets). Choosing one plays a small canvas loop of its flow pattern (attached flow; separation bubble behind each rib and reattachment; swirling secondary flow along angled ribs; horseshoe vortices and wakes round pins; jet, stagnation point and wall jet) and shows two bars, "Heat transfer ×" and "Pressure loss ×", from this table:

| Feature | Heat transfer vs smooth | Friction vs smooth | Where on the blade |
|---|---|---|---|
| Smooth channel | 1 | 1 | nowhere, if it can be helped |
| 90° ribs | about 2.2 | about 6 | older designs |
| 45°–60° angled or V ribs | about 2.8 | about 8 | serpentine passes |
| Pin-fin bank | about 2–3 (endwalls and pins) | high | trailing edge |
| Impingement jets | about 3–5 locally | uses pressure drop directly | leading edge, vane inserts |

A third bar shows the usual figure of merit, `(Nu/Nu₀)/(f/f₀)^(1/3)`: 90° ribs 1.21, angled ribs 1.40. Copy: "Angled ribs win because they also set up a swirl that keeps sweeping the wall."

**In the engine.**

> Every passage you see is the ghost of a ceramic core. The foundry makes the blue shape first, in ceramic, pours metal around it, then dissolves it out. So the cooling design is also a casting design (tree: x4).

Tiles of real proportions: rib height about 5–10% of the passage size · rib spacing about 10 rib heights · rib angle 45–60° · pins about 1 mm across, about 2.5 diameters apart · impingement holes 0.5–1 mm · passage Reynolds number 20,000–60,000 · rotation number Ω·D/U about 0.1–0.4.

> The coolant must also arrive at each exit hole with more pressure than the gas outside, or hot gas flows *in*. That "back-flow margin" is tightest at the leading edge, where the gas pressure is highest. So the pressure the ribs eat is not free.

**The maths.**

```
Passage heat transfer:    h = E · 0.023 · Re^0.8 · Pr^0.4 · k/D          E ≈ 2.5 for good ribs
Coolant warming up:       ṁ · cp · dT_c = h · P · (T_wall − T_c) · dx
                          → T_c(x) = T_wall − (T_wall − T_c,in) · exp(−h·P·x / (ṁ·cp))
Pressure loss:            Δp = f · (L/D) · ½·ρ·V²                        f ≈ 8 × 0.184 · Re^−0.2 with ribs
```

> In words: the coolant closes in on the wall temperature exponentially as it travels. The longer and rougher the path, the more heat each gram collects, and the less cooling it has left to give.

`Worked` example, "What one blade gets rid of":

1. Design flow 22.3 g/s enters at 900 K and (from the model in chapter 6) leaves at about 1,083 K.
2. Heat removed = ṁ·cp·ΔT = 0.0223 × 1,130 × 183 ≈ **4.6 kW** (the model's sum over the surface gives 4.8 kW). About two kettles, through a surface smaller than a playing card.
3. For the row of 80 blades: about 380 kW.
4. Pressure loss in the serpentine: V = 0.0056/(15.5 × 12 × 10⁻⁶) ≈ 30 m/s; ½ρV² ≈ 7 kPa; f ≈ 8 × 0.184 × 35,900^−0.2 ≈ 0.18; L/D = 150/3 = 50; Δp ≈ 0.18 × 50 × 7 kPa ≈ **0.6 bar**. Comfortable against a budget of about 3 bar.

**Try it: the rib lab.** Controls: feature strength E (1.0 smooth – 3.5 aggressive ribs), passage size D (2–5 mm, area scaled as D²), coolant flow (5–60 g/s per blade). Outputs: coolant-side h, coolant exit temperature, hottest metal (blade model with `E_rib`, `Dh`, `A_ch` overridden), serpentine pressure loss with a bar against the 3 bar budget (turns red with "Back-flow risk: hot gas could enter the holes" when exceeded), and air used as % of core. A 2 × 2 goal card: **"Hold 1,300 K with the least air, without breaking the pressure budget."** The learner's best is saved and shown ("Your best: 19.4 g/s"). Reference points from the model for 1,300 K: E = 1 → 33.1 g/s; 1.5 → 26.9; 2 → 23.9; 2.5 → 22.3; 3 → 21.2; 3.5 → 20.4; and at E = 2.5: D = 2 mm → 19.0; 2.5 → 20.5; 3 → 22.3; 4 → 27.0; 5 → 33.2 g/s. (Pressure loss rises steeply as D falls; that is the trade.)

A "Spin the blade" toggle (P1): adds two small bars, "leading wall" and "trailing wall", for the selected pass, with heat transfer multipliers 0.7 / 1.5 in an outward pass and 1.2 / 0.9 in an inward pass at rotation number 0.25 (representative of Wagner, Johnson & Hajek's data), and tilts the particle stream towards the favoured wall in the 3D view.

**Go deeper** (level 5).

> *Rib theory.* Han's roughness functions R(e⁺) and G(e⁺) collapse rib data across geometries the way the law of the wall collapses pipe roughness.
> *Pins and jets.* Metzger's pin-bank data, Nu_D = 0.135·Re_D^0.69, with row-by-row development; Florschuetz's jet-array correlations including the crossflow of spent air, which bends later jets and weakens them.
> *Rotation.* Two numbers: rotation number Ro = Ω·D/U (Coriolis) and a buoyancy parameter (Δρ/ρ)·Ro²·(R/D) (centrifugal buoyancy acting on the warm near-wall air). Together they can more than double or nearly halve local heat transfer.
> *Tips.* The tip is the hardest place on the blade to cool: gas leaks over it at high speed. Squealer rims and tip dust holes are the usual defence.
> *Frontier.* Double-wall "micro-cooling", lattice and gyroid cores, and additively manufactured blades that put the coolant 0.3 mm from the hot surface.

References: Han, Dutta & Ekkad, *Gas Turbine Heat Transfer and Cooling Technology*, chapters 4 (stationary) and 5 (rotating). Han (2004), "Recent studies in turbine blade cooling", *Int. J. Rotating Machinery* 10. Ligrani (2013), "Heat transfer augmentation technologies for internal cooling of turbine components of gas turbine engines", *Int. J. Rotating Machinery*. Metzger, Berry & Bronson (1982), "Developing heat transfer in rectangular ducts with staggered arrays of short pin fins", *J. Heat Transfer* 104. Florschuetz, Truman & Metzger (1981), "Streamwise flow and heat transfer distributions for jet array impingement with crossflow", *J. Heat Transfer* 103. Wagner, Johnson & Hajek (1991), "Heat transfer in rotating passages with smooth walls and radial outward flow", *J. Turbomachinery* 113. Sunden & Xie (2010), "Gas turbine blade tip heat transfer and cooling: a literature survey", *Heat Transfer Engineering* 31.

**Check yourself.**

1. Why put ribs in a cooling passage?
   - To add surface area, mainly. ✗ "They add a little. The big effect is on the flow."
   - **To break up the slow layer at the wall and bring cooler air down to it.** ✓
   - To slow the coolant so it has longer to absorb heat. ✗ "Slower flow means a thicker blanket and less cooling."
2. Why does the leading edge get impingement cooling with the freshest air?
   - It is the easiest place to drill. ✗ · **It has the highest heat load on the blade.** ✓ "Stagnation point: thinnest gas-side blanket." · It is the thickest part. ✗ "Thickness would make it harder to cool, but the reason is the heat load."
3. By the third pass the coolant has warmed by more than 150 K. The metal there, all else equal, runs:
   - Cooler. ✗ · **Hotter.** ✓ "The cold side of the tug-of-war is now pulling towards a higher temperature." · The same. ✗
4. Halving the passage diameter at the same mass flow:
   - Lowers h. ✗ · **Raises h a lot, and raises pressure loss even more.** ✓ · Changes nothing. ✗ "Velocity goes up fourfold."
5. In a rotating blade, heat transfer on the two walls of a pass is:
   - Equal, by symmetry. ✗ "Rotation breaks the symmetry." · **Different, and the favoured wall swaps between outward and inward passes.** ✓ · Always higher on both. ✗

**Next up nudge.** "The air has cooled the blade from inside. Now it leaves through those little holes, and does a second job on the way out. Next: **A blanket of air**."

---

### Chapter 5 · h4 · A blanket of air: film cooling · Graduate

*Builds on: h2.*

**Stage.** Scene A, pose `film-row`, Solid view without TBC, gas on, coolant on. The chapter's blowing-ratio slider drives the particle behaviour on the visible row: attached streaks hugging the wall, or lifted jets with orange gas underneath. Surface colour downstream of the row follows η.

**Hook.** Think of it like: *the curtain of air at a shop doorway; blowing across hot soup.*

> Walk into a shop on a winter's day and you pass through a sheet of warm air at the door. It is an air curtain: a thin moving layer that keeps two climates apart with no wall at all. Film cooling lays an air curtain along the blade. Hundreds of holes, each about half a millimetre wide, bleed cooling air out through the wall so it spreads into a thin blanket between the gas and the metal. The blade no longer feels 1,900 K gas. It feels the blanket.

**Wait, what?** (three, short)

> **More air can mean a hotter blade.** Blow too hard and each jet punches out into the main stream instead of lying down, and hot gas tucks in underneath it. For a plain round hole the best protection comes at a surprisingly gentle setting. Past it, extra air buys less cooling.

> **The air is used twice.** Every gram of film air has already cooled the blade from the inside on its way to the hole. Free second helping.

> **The holes also do harm.** Each jet stirs up the boundary layer and raises h just behind it. Film cooling wins only because the blanket's benefit outweighs the stirring.

**Intuition: lay the blanket.** First a `Predict`: "Three settings for the same row of round holes: gentle (blowing ratio 0.5), firm (1.0), hard (2.0). Which protects the wall best ten hole-diameters downstream?" Answers gentle / firm / hard. Then the interactive `FilmLab` (canvas, two stacked views, 100% × 280 px):

- **Side view:** wall along the bottom, inclined hole on the left, hot gas flowing left to right (orange field). The coolant jet is drawn as a blue plume whose centreline height is `y/d = 0.05 + 0.9·smoothstep(0.4,1.5,I_eff)·(x/d)^0.4` (attached jets stay on the wall) and whose colour mixes towards orange with distance as `1 − eta`. When detached, orange visibly flows under the plume.
- **Top view:** the wall seen from above with three holes; each leaves a teardrop footprint coloured by local effectiveness (narrow streaks for round holes, wide merged fans for shaped holes).
- A wall thermometer strip between them shows `T_aw(x)`.
- Controls: **Blowing ratio M** 0.2–3.0; **Hole shape** round / shaped (fan); **Density ratio** 1.0 ("room-temperature lab") – 2.0 ("engine"); a draggable probe at x/d.
- A `Chart` of η against x/d (0–40) with the live curve and a ghost of the best-so-far.
- Readouts: momentum ratio I, η at the probe, T_aw at the probe, and a state tag: "Attached", "Starting to lift", "Lifted off: hot gas underneath".

Reveal for the prediction (round holes, engine density ratio, x/d = 10): M 0.5 → η 0.24; 1.0 → 0.35; 2.0 → 0.15. Copy: "Firm beats hard by more than a factor of two. Now switch to shaped holes and try 2.0 again." (Shaped at M 2.0: η 0.49.) "The flared exit slows the jet and spreads it, so it lies down even at high flow. That one idea, in the 1990s, changed every turbine blade."

**In the engine.** A row map with six `SeeIt` buttons: Showerhead (three rows at the nose, angled up the span) · Pressure-side rows · Suction-side "gill" row · Trailing-edge slots · Tip holes · Platform and endwall holes (label only).

> Typical hole: 0.3–0.8 mm across, drilled by laser or spark erosion at about 30° to the surface, spaced three diameters apart. A first-stage vane can carry many hundreds. A grain of sand can block one, and a blocked hole leaves a hot streak. Rows are placed so each new blanket starts before the last one has mixed away.

**The maths.**

```
Film effectiveness:        η = (T_gas − T_aw) / (T_gas − T_coolant)       0 = no blanket, 1 = wall feels pure coolant
so the wall is driven by:  T_aw = T_gas − η · (T_gas − T_coolant)          ("adiabatic wall temperature")
Heat flux with film:       q = h_f · (T_aw − T_wall)
Blowing ratio:             M = (ρ_c · U_c) / (ρ_g · U_g)                   coolant mass flux over gas mass flux
Density ratio:             DR = ρ_c / ρ_g ≈ T_gas / T_coolant ≈ 2
Momentum ratio:            I = M² / DR                                     what actually decides lift-off
```

> In words: η says how far the blanket has moved the wall's "outside temperature" from gas towards coolant. The film does not change the cold side of the tug-of-war. It changes what the hot side is pulling towards.

`Worked` example:

1. η = 0.30, gas 1,900 K, coolant 900 K. T_aw = 1,900 − 0.30 × 1,000 = **1,600 K**. The blade now behaves as if the gas were 300 K cooler.
2. Run the staircase from chapter 1 again, starting at 1,600 K instead of 1,900 K: q = 700/5.73 × 10⁻⁴ = 1.22 MW/m²; metal hot face **1,145 K** instead of 1,250 K. The film bought 105 K.
3. Blowing: coolant leaves at 950 K, so DR = 1,900/950 = 2.0. At M = 1.0 the jet's speed is M/DR = half the gas speed, and I = 1.0²/2.0 = 0.5: just starting to lift for a round hole.
4. The same M = 1.0 in a room-temperature rig with DR = 1 gives I = 1.0: well lifted. A lab test at the wrong density ratio would tell you film cooling works worse than it really does.

**Try it: tune the rows.** An unrolled blade strip (`Chart`-like canvas, 100% × 200 px): horizontal axis is distance around the blade from the trailing edge along the pressure side, round the leading edge (centre), and along the suction side; the curve is η(u) at mid-span from the hero's film model; below it a colour strip of metal temperature. The four row groups are markers on the axis. Controls: a blowing-ratio slider for each group (showerhead, pressure side, suction side) and a round/shaped toggle for the body rows. Readouts: average η, **minimum η between rows**, film air used (g/s per blade, ∝ ΣM), hottest metal.

Goal card: "Keep η above 0.2 everywhere from nose to 80% chord, using the least air." Debrief when met. P1: rows are draggable along the axis and a fifth row can be added ("Where would you put it?"); the 3D blade's hole rows move to match.

**Go deeper** (level 5).

> *Why jets lift.* A jet in crossflow rolls up into a counter-rotating "kidney" vortex pair that pumps hot gas under the jet from both sides. Shaped, compound-angle and "anti-vortex" holes all attack that vortex pair.
> *Superposition.* Rows combine as η = 1 − Π(1 − η_i) (Sellers 1963); good to first order, optimistic for lifted jets.
> *Does it pay?* Net heat flux reduction: Δq_r = 1 − (h_f/h₀)·(1 − η/φ), with φ = (T_gas − T_wall)/(T_gas − T_coolant) ≈ 0.6. With η = 0.3 and h_f/h₀ = 1.1, Δq_r = 0.45. Just behind a lifted jet it can go negative: the hole heats the blade.
> *What a real blade adds.* Curvature (convex suction surfaces hold films on; concave pressure surfaces throw them off), 10–20% turbulence, passing wakes, roughness, and in-hole flow separation. Overall effectiveness, which includes conduction in the wall, is measured on "matched Biot number" models (chapter 11).
> *Frontier.* Large-eddy simulation of film mixing, additively manufactured hole shapes, the public "7-7-7" shaped hole as a community benchmark, and transpiration cooling through porous walls: the limit of infinitely many, infinitely small holes.

References: Bogard & Thole (2006), "Gas turbine film cooling", *J. Propulsion and Power* 22(2) (start here). Goldstein (1971), "Film cooling", *Advances in Heat Transfer* 7. Bunker (2005), "A review of shaped hole turbine film-cooling technology", *J. Heat Transfer* 127. Sinha, Bogard & Crawford (1991), "Film-cooling effectiveness downstream of a single row of holes with variable density ratio", *J. Turbomachinery* 113. Baldauf, Scheurlen, Schulz & Wittig (2002), "Correlation of film-cooling effectiveness from thermographic measurements at enginelike conditions", *J. Turbomachinery* 124. Schroeder & Thole (2014), "Adiabatic effectiveness measurements for a baseline shaped film cooling hole", ASME GT2014-25992. Han, Dutta & Ekkad, chapter 3.

**Check yourself.**

1. Gas 1,900 K, coolant 900 K, film effectiveness 0.4. The wall is driven by a temperature of:
   - 1,900 K ✗ "That is η = 0." · **1,500 K** ✓ "1,900 − 0.4 × 1,000." · 1,300 K ✗ "That would be η = 0.6." · 900 K ✗ "That is a perfect film, η = 1."
2. You raise the blowing ratio on round holes from 0.6 to 2. Protection just behind the holes:
   - Improves in proportion. ✗ · **Gets worse: the jets lift off and gas gets underneath.** ✓ · Is unchanged. ✗ "For both: momentum ratio went from about 0.2 to 2, far past lift-off."
3. Why do shaped (fan) holes tolerate more blowing?
   - They are bigger, so more air comes out. ✗ "Same metering throat, so the flow can be the same."
   - **The flared exit slows and spreads the jet, cutting its momentum.** ✓
   - They point against the flow. ✗ "They point downstream like the others."
4. A lab tests film cooling with coolant and mainstream both at room temperature, matching the engine's blowing ratio. The result is:
   - Directly usable. ✗ · **Pessimistic: at density ratio 1 the jets have more momentum and lift off sooner.** ✓ · Optimistic. ✗ "Lighter coolant lifts more easily, not less."
5. Film holes raise the heat transfer coefficient just downstream. Film cooling still pays because:
   - h does not matter. ✗ · **The drop in driving temperature outweighs the rise in h, as long as the jets stay attached.** ✓ · The holes remove metal. ✗

**Next up nudge.** "You now hold every piece: both grips, the glove, the veins and the blanket. Put them together and answer the designer's question. Next: **Design it**."

---

### Chapter 6 · h12 · Design it: the blade cooling model · Graduate · hands-on

*Builds on: h3, h4.*

**Stage.** Scene A, pose `hero`, X-ray. The stage's own flow slider and layer chips are now the same controls as the model in the card (two-way bound). Phone stage `normal`.

**Hook.** Think of it like: *working out how much cooling a pot needs so it never boils over.*

> A pan of milk on the hob. Too much heat and it boils over, so you turn the flame down or lift the pan. Without thinking, you are balancing heat in against heat out to hold a temperature. Now do it for the blade, with numbers. Chain together everything from the last five chapters and you get a small model, about forty lines long, that answers the question a cooling designer is paid to answer: **how much air does this blade need?**

**Wait, what?**

> The first 20 grams per second of cooling air take about 570 K off the metal. The next 20 take about 150 K. The 20 after that, about 65 K. Cooling air has savagely diminishing returns, and every gram is air the compressor worked hard on that then skips the combustor. Past a point the smart move is not more air. It is a better blade.

**Intuition: the march.** A horizontal strip of 20 cells, root on the left, tip on the right, drawn as a little conveyor. A blue coolant token sits in cell 1 at 900 K. Button **"March one step"**: the cell flashes, a mini staircase for that cell appears above it with its numbers, heat flows into the token, the token's temperature ticks up and it moves on. Button **"Run to the tip"** plays the rest at 8 cells per second. At the end the hottest cell is ringed.

> The model walks up the blade in twenty small steps. At each step it asks the tug-of-war question from chapter 1, lets the coolant warm up by exactly the heat it took, and moves on. Nothing here is new. It is the same staircase, twenty times, with the coolant keeping a running total.

Then: "Notice where the hottest metal is. Not where the gas is hottest (mid-span) but near the tip, where the coolant has warmed up. Hot spots are decided by both sides."

**In the engine.**

> Real design starts exactly like this. A one-dimensional network, run thousands of times, sizes the flows and picks the cooling scheme. Only then do the expensive 3D simulations (chapter 11) and rig tests (chapter 10) check the details. Typical air budgets for a modern engine, as a share of core flow: first vanes about 8–10%, first rotor blades about 3–5%, second vanes about 2–3%, second blades about 1–2%, plus discs, seals and shrouds: about 20–30% in all (chapter 8).

**The maths.** The per-step equations, each with a one-line gloss:

```
For each of N slices of the blade, from root to tip:
  T_gas(z)  = T_mean · (1 + 0.06·(sin(π·z^0.9) − 0.64))        the combustor's radial profile: hottest near mid-span
  Re        = (ṁ/n) · D / (A · μ)                              one passage's Reynolds number
  h_c       = E · 0.023 · Re^0.8 · Pr^0.4 · k / D              chapter 2, with ribs from chapter 4
  η         = 0.45 · (1 − exp(−ṁ / 0.028))                     film gets better with flow, with a ceiling (chapter 5)
  T_aw      = T_gas − η · (T_gas − T_c)                        what the hot side now pulls towards
  q         = (T_aw − T_c) / (1/h_g + t_coat/k_coat + t_wall/k_wall + 1/(1.2·h_c))     the staircase
  T_metal   = T_aw − q · (1/h_g + t_coat/k_coat)               metal hot face
  T_c       ← T_c + q · ΔA / (ṁ · cp)                          the coolant keeps what it took
Answer:  the smallest ṁ for which the largest T_metal is below the limit (found by bisection).
```

`Worked` result (this is the model's output; the learner reproduces it in "Try it"):

1. Baseline blade, limit 1,300 K → **22.3 g/s per blade**.
2. For 80 blades: 1.78 kg/s = **3.1% of a 57 kg/s core flow**.
3. Hottest metal 1,300 K at 98% span. Coolant leaves at 1,083 K. Film effectiveness 0.25. Passage Re ≈ 36,000, h_c ≈ 4,500 W/m²K.
4. Overall cooling effectiveness (T_gas − T_metal)/(T_gas − T_coolant) ≈ 0.57 at that point.

**Try it: the live model.** (This is the in-page version of the Python exercise; same numbers.)

Controls (left on wide, stacked on phone): coolant flow per blade 0–60 g/s · gas temperature 1,600–2,100 K · coolant supply temperature 700–1,000 K · coating thickness 0–300 µm · rib strength E 1–3.5 · film cooling on/off · metal limit 1,200–1,400 K.

Outputs:

- **Chart A, "Up the blade":** span on the vertical axis (like the blade itself), temperature on the horizontal; four directly labelled lines: gas, coating surface, metal, coolant; dashed limit line; the hottest point ringed.
- **Chart B, "Is more air worth it?":** hottest metal against coolant flow (0–60 g/s), the limit as a dashed line, a marker at the current flow. The curve's flattening is the lesson.
- Tiles: air for the row as % of core · coolant exit temperature · cooling effectiveness · heat removed per blade (kW) · life factor relative to 1,300 K (Larson–Miller; show as "× 0.5", "× 2" etc., capped at "> × 10") · "Fuel-burn cost: roughly 0.5–1% for every 1% of core air spent this way".
- Button **"Solve it for me"**: animates bisection on Chart B: the low and high guesses appear as two markers that close in on the answer over about eight visible steps, with the current guess and its result printed ("14 g/s → 1,420 K: too hot" …). Copy: "This is bisection: guess in the middle, see which side you are on, halve the gap. It needs only one thing: that more air always means cooler metal."

Missions (a checklist; each ticks itself when the state satisfies it, with a debrief line):

1. "Find the smallest flow that holds 1,300 K." (accept 21.8–22.8 g/s) → "22.3 g/s. You have just done the hands-on exercise by hand."
2. "Take the coating off. How much air now?" (33.5–35 g/s at ≤ 1,300 K) → "34.2 g/s: half as much again. That is what 150 µm of ceramic is worth."
3. "Put the coating back and switch the film off." (38–40 g/s) → "39.0 g/s. The blanket is worth even more than the glove."
4. "New engine: gas 100 K hotter. Hold 1,300 K **without** using more than 22.3 g/s." (any combination; e.g. coating ≥ about 225 µm, or coating 200 µm with E = 3) → "You traded materials and geometry for air. That trade, repeated for fifty years, is the history of the jet engine: turbine entry temperature has climbed by roughly 10 K a year since the 1940s, with more of the gain coming from cooling than from materials."
5. "Free design: survive 2,000 K gas using under 3% of core air." Saves the design to `jea-h-model` and shows a "Your blade" card with its numbers.

Reference outputs for testing: gas +100 K → 26.0 g/s; coolant +100 K → 29.2 g/s; limit 1,350 K → 18.1 g/s; smooth passages → 33.1 g/s.

**"Now do it in Python"** card: two lines of copy ("The same model, yours to keep and extend. No libraries needed."), the file names `exercises/h12_blade_cooling_starter.py`, `exercises/h12_blade_cooling_solution.py` and `exercises/h12_blade_cooling.ipynb` as relative links, and a collapsed code viewer showing the `march` function. The solution link sits behind a "Show me the worked solution" button.

**Go deeper** (level 5).

> *What this model leaves out.* Film air leaving along the span (the internal flow falls towards the tip); chordwise variation (the leading edge is far worse than average); conduction along the wall (chapter 11); rotation; the pressure network that decides how the air actually splits between holes. Each is a week's extension, and each moves the answer by a few grams per second.
> *Shake the inputs.* Gas-side h is known to perhaps ±10%. Button **"Shake the inputs"** (P1): run the solver 300 times with h_g drawn from a normal distribution of 10% standard deviation and draw the histogram of required flow (mean about 22.3, standard deviation about 1.1 g/s, range about 18.5–25). Copy: "A designer does not ask ‘what flow do I need?’ but ‘what flow is enough nineteen times out of twenty?’"
> *The classic collapse.* Plot cooling effectiveness against the mass-flow parameter m* = ṁ·cp/(h_g·A_gas) (here about 1.3) and convection-cooled blades of all sizes fall near one curve; film and coatings shift it upward (Holland & Thake).
> *The cycle view.* Cooling air costs compressor work, dilutes the turbine gas and adds mixing loss. Beyond roughly 25–30% total cooling flow, raising turbine temperature further stops paying (Horlock, Watson & Jones).

References: Holland & Thake (1980), "Rotor blade cooling in high pressure turbines", *J. Aircraft* 17(6). Torbidoni & Horlock (2005), "A new method to calculate the coolant requirements of a high-temperature gas turbine blade", *J. Turbomachinery* 127. Young & Wilcock (2002), "Modeling the air-cooled gas turbine: Parts 1 and 2", *J. Turbomachinery* 124. Horlock, Watson & Jones (2001), "Limitations on gas turbine performance imposed by large turbine cooling flows", *J. Eng. Gas Turbines Power* 123. Walsh & Fletcher, *Gas Turbine Performance* (cooling-flow bookkeeping in the cycle).

**Check yourself.**

1. Why does each extra gram of air cool less than the last?
   - The air gets hotter in the compressor. ✗ "Supply temperature is the same."
   - **The coolant-side resistance is already small; the remaining resistances (gas film, coating, wall) do not care how much air you send.** ✓
   - The holes block. ✗
2. In the baseline result, the hottest metal is near the tip. Why not at mid-span, where the gas is hottest?
   - The tip spins fastest. ✗ "True, but not in this model."
   - **The coolant has warmed by about 180 K by then, so the cold pull is weaker.** ✓
   - The coating is thinner there. ✗ "It is uniform in the model."
3. Bisection finds the right flow reliably because:
   - The model is linear. ✗ "It is not." · **Metal temperature falls steadily as flow rises, so there is exactly one crossing.** ✓ · It tries every value. ✗ "That is brute force."
4. Engineers sometimes cool the cooling air in a heat exchanger before it reaches the blade. Lowering supply temperature from 900 K to 800 K would:
   - Change nothing. ✗ · **Cut the air needed, because every gram pulls harder.** ✓ "The model says 29.2 g/s at 1,000 K against 22.3 at 900 K: the trend runs the same way downward." · Increase it. ✗
5. Your model says 1,300 K. The real blade runs 15 K hotter. Roughly what happens to its creep life?
   - Nothing noticeable. ✗ · It drops by about 5%. ✗ · **It roughly halves.** ✓ "Creep is exponential in temperature. This is why the next chapters on measurement and simulation exist."

**Next up nudge.** "The blade is designed. But it is not the only thing in the fire. Next: the walls around the flame itself. **The flame's walls**." Secondary: "Or jump to **Measure it yourself** and test a heat transfer coefficient on your kitchen table."


---

### Chapter 7 · h7 · The flame's walls: combustor liner cooling · Advanced

*Builds on: h2, b3 Combustor architecture.*

**Stage.** Scene C, pose `liner`. The scheme chooser swaps the wall geometry; the cooling-air slider sets particle count and film thickness; the wall's colour follows the liner model; the flame's brightness follows the luminosity control. `SeeIt` "in section" → `liner-section`.

**Hook.** Think of it like: *boiling water in a paper cup over a candle.*

> Here is a trick that looks like magic: you can boil water in a paper cup held over a candle. The paper never burns, because the water behind it carries heat away as fast as the flame delivers it. (Ask an adult before trying it; it is a real flame.) A combustor liner is that paper cup. It is a sheet of metal about a millimetre thick, and it would melt at around 1,600 K. It stands a few centimetres from a flame at 2,200 K or more, for tens of thousands of hours. What keeps it alive is air on its back and a film of air on its face.

**Wait, what?** (three)

> **Here, light is a main source of heat.** Hold your hand beside a yellow candle flame and you feel it; beside a blue gas flame of the same power you feel much less. Soot glows. At 40 bar a combustor flame radiates about thirty times more strongly than the same flame at room pressure, and nearly half the heat reaching the wall can arrive as light.

> **A film of air cannot block light.** Film cooling shields the wall from hot gas touching it. Radiation goes straight through. Only cooling on the back of the wall fights it. That is why liner walls are cooled on both sides.

> **Cleaner engines made this harder.** Low-emission combustors burn lean, which means most of the air (about 60–70%) must go in with the fuel. Older combustors spent a third or more of their air on wall cooling. New ones get perhaps half that, so the cooling had to become several times more effective.

**Intuition: three walls.** Interactive `LinerLab`. Segmented scheme: **Film slots** ("1960s: rings of air laid along the wall") / **Effusion** ("thousands of tiny angled holes: the wall sweats") / **Impingement + effusion tile** ("a double wall: jets cool the back, then the same air sweats through the front"). Sliders: cooling air as a share of combustor air 0–50%; pressure 1–45 bar; flame type clean (L = 1) – sooty (L = 3). Display: a wall cross-section with four animated arrows whose widths are the four heat flows (radiation in, convection in, backside cooling out, radiation out to the casing), the wall temperature in large mono digits against the 1,150 K limit, and gas emissivity as a "how brightly the flame glows" meter.

`Predict` first: "How much of the combustor's air does each wall need to stay under 1,150 K?" (three free sliders the learner sets, then "Reveal"). Model answers: film slots **about 33%**, effusion **about 13%**, tile **about 8%**.

> Same flame, same metal, a quarter of the air. That difference is what made lean, low-NOx combustors possible.

**In the engine.** `SeeIt` → `liner-section`.

> The liner is a pair of thin shells, inner and outer, wrapped round the flame. Typical alloys are nickel or cobalt sheet (Hastelloy X, Haynes 188 and 230), held to about 1,100–1,150 K, usually with a thick plasma-sprayed coating on the flame side (chapter 3). Some engines hang separate cast **tiles** on a cold structural skin, so the hot part is free to expand and can be replaced. The newest use ceramic-matrix composite liners that tolerate about 1,500 K and need far less air.

> What leaves the combustor matters downstream. Wall cooling air and dilution jets shape the temperature profile the turbine sees: cool at the walls, hot in the middle. That is the radial profile you met in the design model.

**The maths.** (after Lefebvre)

```
Steady wall:   radiation in + convection in  =  convection out + radiation out
               R1 + C1 = C2 + R2

R1 = 0.5 · σ · (1 + ε_wall) · ε_gas · T_gas^1.5 · (T_gas^2.5 − T_wall^2.5)         flame radiation
ε_gas = 1 − exp( −290 · P · L · (q·l_b)^0.5 · T_gas^−1.5 )                           P in kPa, L luminosity, q fuel/air ratio, l_b beam length (m)
C1 = h_gas · (T_aw − T_wall),   T_aw = T_gas − η_film · (T_gas − T_3)                 film-protected convection
C2 = h_back · (T_wall − T_3)                                                          backside cooling by compressor air at T_3
R2 = 0.4 · σ · (T_wall⁴ − T_3⁴)                                                       wall to casing
```

> Read the emissivity line: the flame gets "blacker" with pressure P, with soot (L), and with size (l_b). A small rig at 1 bar barely radiates. A full-size engine at 40 bar glows like a furnace. Radiation does not scale down.

`Worked` example, "How bright is the flame, and what does it deliver?":

1. P = 4,000 kPa, L = 1 (clean), q = 0.06, l_b = 0.05 m, T_gas = 2,200 K. Exponent = 290 × 4,000 × 1 × (0.003)^0.5 × 2,200^−1.5 = 0.616. ε_gas = 1 − e^−0.616 = **0.46**.
2. At 100 kPa the exponent is 40 times smaller: ε_gas = **0.015**.
3. With T_wall = 1,100 K, ε_wall = 0.8: R1 = 0.5 × 5.67 × 10⁻⁸ × 1.8 × 0.46 × 2,200^1.5 × (2,200^2.5 − 1,100^2.5) ≈ **0.45 MW/m²**.
4. In the tile model at 10% cooling air the film-protected convection is about 0.37 MW/m². So radiation is the bigger half, and the film could do nothing about it.
5. Sooty flame (L = 3): ε_gas = 0.84 and the same wall climbs from about 1,100 K to about 1,160 K. Soot is not just pollution. It cooks the liner.

**Try it: the lean-burn squeeze.** Same `LinerLab` with missions:

1. "You are designing a lean combustor. You may spend only 15% of the air on the walls. Which scheme survives?" (Effusion: 12.5% needed, yes. Slots: no. Tile: yes, with margin.)
2. "Now the flame turns sooty during a hard acceleration." (Effusion now needs about 17%: fails at 15%. Tile needs about 10%: survives.) Debrief: "Margins are set by the bad day, not the average one."
3. `Predict`: "Test the tile wall in a 1 bar rig with the same gas temperature and 10% air. Will the wall be hotter or cooler than in the engine?" (About 1,035 K against 1,097 K: cooler, because radiation has almost vanished.) Debrief: "A low-pressure rig flatters the wall. Combustor heat transfer has to be tested at pressure."

**Go deeper** (level 4–5).

> *Effusion design.* Hole diameter 0.5–0.8 mm, inclination 20–30°, spacing 4–8 diameters; much of the cooling happens *inside* the holes, where the area is large and the boundary layers are thin. Performance improves over the first rows as the film builds.
> *Swirl and near-wall flow.* Real primary zones have strong swirl that scrubs the wall and can strip films; cooling is tailored panel by panel from measured wall temperatures (thermal paint, chapter 10).
> *Thermo-acoustics.* Effusion holes and tiles also damp pressure oscillations, so the cooling design and the stability design are entangled (tree: module B).
> *Ceramic composites.* SiC/SiC liners run uncooled or lightly cooled to about 1,500–1,600 K but need environmental barrier coatings against water vapour.

References: Lefebvre & Ballal, *Gas Turbine Combustion* (3rd ed.), chapter 8, "Heat transfer" (the source of the balance above; check constants there before reuse). Lefebvre (1984), "Flame radiation in gas turbine combustion chambers", *Int. J. Heat Mass Transfer* 27. Krewinkel (2013), "A review of gas turbine effusion cooling studies", *Int. J. Heat Mass Transfer* 66. Mellor (ed.), *Design of Modern Turbine Combustors*. Han, Dutta & Ekkad, chapter 3 (full-coverage film cooling).

**Check yourself.**

1. Why can film cooling not protect the liner from flame radiation?
   - The film is too thin. ✗ "Thickness is not the issue." · **Air is transparent to it: radiation passes straight through the film.** ✓ · Radiation is negligible anyway. ✗ "At 40 bar it can be the larger share."
2. The same flame is run at 1 bar and at 40 bar. Its emissivity at 40 bar is:
   - The same. ✗ · Slightly higher. ✗ · **Many times higher.** ✓ "0.015 against 0.46 in our example: more molecules and soot along every line of sight."
3. Why do lean, low-NOx combustors need better wall cooling technology?
   - Their flames are hotter. ✗ "Lean flames are usually cooler." · **Most of the air must go through the fuel injectors, leaving less for the walls.** ✓ · Their walls are thinner. ✗
4. An impingement–effusion tile beats a plain effusion wall mainly because:
   - It uses more air. ✗ "It uses less." · **The same air cools the back of the wall with jets before forming the film.** ✓ · The tile is thicker. ✗
5. A sooty flame makes the liner:
   - Cooler, soot shades the wall. ✗ · **Hotter, soot radiates strongly.** ✓ · No different. ✗

**Next up nudge.** "Every gram of cooling air so far came from somewhere and was piped somewhere. Meet the system that delivers it. Next: **The hidden plumbing**."

---

### Chapter 8 · h6 · The hidden plumbing: secondary air system · Graduate

*Builds on: h2, s7 Bearings, seals & dampers.*

**Stage.** Scene B, pose `rig-overview`, rotor turning slowly, all five particle paths running. Tour stops fly to `preswirl` and `rim-seal`. The purge slider controls blue purge and orange ingress particles at the rim; the swirl slider changes the jet angle at the pre-swirl nozzles.

**Hook.** Think of it like: *a building's hidden ventilation system.*

> Behind the walls of any big building run ducts you never see. They bring fresh air to every room, and in a fire they pressurise the stairwells so smoke cannot get in. A jet engine has the same hidden system. About a fifth to a quarter of the air the core compressor delivers never goes near the flame. It is tapped off and sent through holes, pipes and gaps on four errands: **cool** the hot parts, **seal** the cavities so hot gas stays out, **keep the oil in** the bearing chambers, and **push** on the rotor to take load off the bearings.

**Wait, what?** (three)

> **Throwing air away saves fuel.** That air cost real power to compress, and most of it skips the combustor. Yet without it the turbine would have to run hundreds of kelvin cooler, and the engine would burn far more fuel. The secondary air system is a tax worth paying, and the designer's job is to pay as little as possible.

> **You can cool air by spinning it.** The blade root is moving at about 400 m/s. Hand it still air and the blade must whack that air up to its own speed: to the blade, the air feels about 70 K hotter. Squirt the air through angled nozzles so it is already going round with the disc, and it feels about 70 K *cooler* instead. A swing of 140 K, with no refrigerator: only a change of viewpoint.

> **Half the sealing air does most of the job.** Half the flow needed to seal a rim completely already gives about 86% of the protection. The last 14% costs as much as the first 86%.

**Intuition: the air budget.** Interactive `AirBudget`: a horizontal bar representing 100% of core air, with a "to the flame" segment and five tappable secondary segments at typical values: first vanes 9% · first blades 4% · second vanes and shrouds 4% · discs and rim sealing 3% · bearings, balance and low-pressure turbine 2% (total 22%, flame 78%). Tapping a segment (a) flies the stage to where that air goes, and (b) offers **"What if we cut this to zero?"** as a `Predict` with a story reveal:

| Segment | Reveal copy | Stage |
|---|---|---|
| First vanes | "The vanes sit in the hottest gas in the engine, hotter than the blades. Without film they burn through in minutes." | vane ring glows (rig) |
| First blades | "You saw this in the first thirty seconds." | highlighted blade goes white |
| Discs and rim sealing | "Hot gas is sucked down the face of the disc. The rim overheats, and a disc is the one part that must never fail: nothing can contain it." | orange ingress floods the wheel-space |
| Bearings and balance | "Oil mist escapes the bearing chamber into hot spaces and can catch fire, and the thrust bearing takes the full axial load of the spool, tonnes of force." | bearing chamber leaks amber particles |
| Shrouds | "The casing swells, the tip gap opens, and the turbine leaks its efficiency away." | tip gap widens |

> Every one of these is a small flow. Together they are a quarter of the engine. Nobody gets air for free, and every team in the engine company argues for theirs.

**In the engine: follow the air** (five-stop tour on the rig):

1. "**Bleed.** Air is taken at the cheapest point that still has enough pressure: mid-compressor for the low-pressure turbine and bearing seals, compressor exit for the first turbine stage."
2. "**Transfer.** It runs inboard of the combustor, through holes in the structure, staying as cool as it can."
3. "**Pre-swirl.** A ring of angled nozzles spins it up to disc speed before it jumps across the gap into the rotor." (`preswirl`)
4. "**Rim seal.** A deliberate leak outward through the gap between spinning and static parts keeps mainstream gas from coming in." (`rim-seal`)
5. "**Bearings and balance.** Air pressurises the outside of the oil seals so oil cannot escape, and pressure on a balance piston offsets the axial pull of the blades."

Also one line on tip clearance control: "Outside, small pipes blow cool air on the turbine casing in cruise to shrink it round the blade tips: active clearance control."

**The maths.**

```
Flow through a gap or hole:   ṁ = C_d · A · p₀ / √(R·T₀) · f(pressure ratio)      a leak is a flow you did not ask for
Pre-swirl:                    T_rel = T₀ + U² · (1 − 2β) / (2·cp)                   β = air swirl speed / disc speed
Free-disc pumping:            ṁ = 0.219 · μ · b · Re_φ^0.8 ,  Re_φ = ρ·Ω·b²/μ       how much air a spinning disc drags outward
Disc friction (one face):     torque = ½ · C_m · ρ · Ω² · b⁵ ,  C_m = 0.073 · Re_φ^−0.2
Rim seal (orifice model):     Φ₀/Φ_min = ε / [1 + Γ_c^(−2/3) · (1 − ε)^(2/3)]^(3/2)   ε = sealing effectiveness, Γ_c ≈ 0.5
```

`Worked` examples:

1. *Pre-swirl.* U = 400 m/s, cp = 1,107 J/kgK: U²/2cp = **72 K**. No swirl (β = 0): the blade feels 900 + 72 = 972 K. Full swirl (β = 1): 900 − 72 = 828 K. Same air, 144 K apart.
2. *A disc is a pump.* ρ = 15 kg/m³, Ω = 1,333 rad/s (12,700 rpm), b = 0.3 m, μ = 3.9 × 10⁻⁵: Re_φ = 4.6 × 10⁷. A free disc this size drags about **3.5 kg/s** up its face: 6% of the core flow. If the system supplies less than the disc wants to pump, the shortfall comes in from the gas path. That is ingress.
3. *Friction heats the air.* C_m ≈ 0.0021, torque ≈ 69 N·m, power ≈ **90 kW per disc face**, all of it heating the cooling air. Spinning surfaces are heaters.
4. *Rim seal.* Supplying half of Φ_min: solve for ε → **0.86**.

**Try it.** Two widgets, tabs "Pre-swirl" and "Rim seal".

*Pre-swirl:* a top-down view of the spinning cover plate with receiver holes and one angled jet. Slider: swirl ratio β 0–1.5. A toggle **"Ride on the disc"** switches the picture to the rotating frame: the disc stands still and the jet's apparent direction swings; at β = 1 it enters the hole dead straight. Readout: air temperature felt by the blade (972 → 828 → 756 K), and its effect on the blade via the design model ("Coolant 72 K cooler: this blade needs about 3 g/s less air" (model: 19.1 g/s at 828 K against 22.3 at 900 K, and 26.8 at 972 K), from `required_flow` with `Tc_in` changed).

*Rim seal:* section view of the seal with purge and ingress particles (mirrors the stage). Slider: sealing flow 0–150% of Φ_min, with Φ_min taken as 1.0% of core flow. Readouts: effectiveness ε; rim cavity temperature `T = 900 + (1 − ε)·(1,500 − 900)` K; purge cost in % of core. Goal: "Keep the rim below 1,000 K for the least air." (ε ≥ 0.83 → about 46% of Φ_min.) Debrief: "Designers almost never seal completely. They accept a little ingress where the disc can stand it, and bank the air."

**Go deeper** (level 5).

> *Two kinds of ingress.* Externally induced: the vanes and blades create pressure hills and valleys round the annulus; gas enters at the hills and leaves at the valleys. Rotationally induced: the disc's own pumping. Real seals see both, plus unsteady large-scale structures in the rim gap that RANS simulations miss.
> *Cavity flow structure.* Between a rotor and a stator the air forms boundary layers on both discs with a rotating core between (Batchelor flow); the turbulent flow parameter λ_T = C_w·Re_φ^−0.8 says whether supplied flow or disc pumping is in charge.
> *The price downstream.* Purge air re-enters the main flow with the wrong speed and direction and costs stage efficiency, so "enough to seal" is weighed against aerodynamic loss.
> *Seals.* Labyrinths, brush seals, carbon and air-riding face seals: each trades leakage against wear and heat (tree: s7).

References: Owen & Rogers (1989), *Flow and Heat Transfer in Rotating-Disc Systems, Vol. 1: Rotor–Stator Systems*. Owen (2011), "Prediction of ingestion through turbine rim seals, Parts I and II", *J. Turbomachinery* 133. Sangan, Pountney, Zhou, Wilson, Owen & Lock (2013), "Experimental measurements of ingestion through turbine rim seals, Part I: externally induced ingress", *J. Turbomachinery* 135. Scobie, Sangan, Owen & Lock (2016), "Review of ingress in gas turbines", *J. Eng. Gas Turbines Power* 138. Childs (2011), *Rotating Flow*. Rolls-Royce, *The Jet Engine*, internal air system chapter.

**Check yourself.**

1. Which is **not** a job of the secondary air system?
   - Cooling turbine discs. ✗ "It is." · Keeping oil inside bearing chambers. ✗ "It is." · **Mixing fuel and air for the flame.** ✓ "That is the primary flow." · Balancing axial load on the bearings. ✗ "It is."
2. Why pre-swirl the cooling air before it enters the rotor?
   - To mix it. ✗ · **So the rotor does not have to accelerate it, which would heat it; delivered at disc speed it feels cooler to the blade.** ✓ · To raise its pressure. ✗ "The nozzles drop pressure to gain swirl."
3. A rim seal gets half the flow needed for a perfect seal. The protection is roughly:
   - 50% ✗ "It is not proportional." · 25% ✗ · **85–90%** ✓ "The curve rises fast and then flattens."
4. If the system supplies less air than the disc wants to pump:
   - The disc pumps less. ✗ · **The shortfall is drawn in from the hot gas path.** ✓ · Nothing: the pressure adjusts. ✗ "It adjusts by ingesting."
5. Why does a quarter of the core air spent on cooling still save fuel overall?
   - It adds thrust directly. ✗ "A little, but that is not the reason."
   - **It lets the turbine run far hotter than the metal could otherwise survive, which raises the engine's efficiency and power.** ✓
   - It does not. Engineers accept the loss for safety only. ✗

**Next up nudge.** "Air is not the only thing carrying heat around an engine. Oil and fuel do it too. Next: **Where the heat goes**." Secondary (if level 5): "Or follow this air into the strangest flow in the engine: **The spinning cavity**."

---

### Chapter 9 · h9 · Where the heat goes: thermal management · Advanced

*Builds on: h2.*

**Stage.** Scene A, pose `far-calm` (blade small and dimmed), phone stage `mini`. The chapter's main picture is the in-card schematic, which is large and interactive. (P2: a simple external engine silhouette with glowing oil and fuel lines on the stage.)

**Hook.** Think of it like: *a car radiator, except the coolant is the fuel.*

> Run hard and you sweat. A car dumps its waste heat through a radiator. A jet engine has waste heat too, from places you might not expect: bearings turning 12,000 times a minute, gears, pumps, generators. It adds up to something like 50 to 100 kilowatts, and several times that in a geared engine: enough to heat a street of houses. And the engine has no radiator you can see. Its favourite place to put the heat is into something it was about to burn anyway: **the fuel**.

**Wait, what?** (three)

> **The fuel is the coolant, and the oil is the heater.** In the fuel–oil heat exchanger, hot oil warms cold fuel. Everyone wins: the oil is cooled, the fuel is warmed so the water in it cannot freeze, and the heat goes back into the engine instead of overboard. In January 2008 a Boeing 777 landed just short of the runway at Heathrow because ice released from its fuel pipes had clogged the face of exactly this exchanger on both engines. Everyone survived, and the exchanger was redesigned.

> **The hardest moment is not take-off.** It is the top of descent. The engines are throttled back to idle and the fuel flow drops to a trickle, about a fifteenth of take-off. But the bearings, pumps and generators are still making heat. Too little fuel is trying to carry too much heat, and fuel that gets too hot breaks down into a varnish that blocks injectors, like oil burned onto a frying pan.

> **Lukewarm heat is the hardest to lose.** A battery or a motor wants to stay near 310–330 K. Dumping 100 kW into outside air from that temperature needs a far bigger, draggier cooler than dumping the same heat from 450 K oil. Electric aircraft make less waste heat than jets, and still have the harder cooling problem.

**Intuition: one flight.** Interactive `HeatFlight`. Top: a schematic (SVG, 100% × 260 px): the **oil loop** as an orange circuit (tank → pump → bearings and gearbox, where heat enters → fuel–oil exchanger → air–oil cooler → tank) and the **fuel line** as a blue line (wing tank → pump → fuel–oil exchanger → engine pump → injectors), with the two crossing inside the exchanger block. Line colours follow temperature; line thickness follows flow; temperatures are printed at five points. Bottom: a flight-phase scrubber with five stops.

Model (section 4.7, counterflow ε–NTU): exchanger UA = 1,500 W/K; oil flow 0.6 kg/s, cp 2,100; fuel cp 2,000; air cooler `UA_air` 0–1,200 W/K set by a valve slider. Solve the oil's hot temperature from `ε·C_min·(T_oil − T_fuel,in) + UA_air·(T_oil − T_air) = Q_load`; then `T_fuel,out = T_fuel,in + Q_fuel/C_fuel`.

| Phase | Fuel flow (kg/s) | Heat load (kW) | Fuel in (K) | Cooling air (K) | Result, air cooler off: oil hot / fuel out (K) | Result, air cooler at 400 W/K |
|---|---|---|---|---|---|---|
| Take-off | 1.2 | 90 | 290 | 320 | 406 / 328 | 377 / 318 |
| Climb | 1.0 | 85 | 285 | 290 | 398 / 328 | 360 / 313 |
| Cruise | 0.30 | 60 | 265 | 250 | 384 / 365 | 325 / 315 |
| Top of descent (idle) | 0.08 | 40 | 260 | 250 | **510 / 510** | 324 / 324 |
| Ground idle, hot day | 0.10 | 35 | 320 | 330 | **495 / 495** | 385 / 385 |

Limits drawn on the temperature tags: oil hot ≤ 440 K, fuel out ≤ 420 K ("above this it starts to form varnish"), fuel out ≥ 275 K ("below this, ice risk"). Out-of-limit tags turn red with a one-line reason.

Controls: phase scrubber; **air cooler valve** 0–100%; toggle **"Geared fan"** (adds 110 kW at take-off, scaled 0.85 climb, 0.35 cruise, 0.12 idle phases); slider **"Electrical load"** 0–200 kW of extra generator heat at 5% loss (adds 0–10 kW).

`Predict` before the scrubber unlocks: "In which phase is the fuel most likely to overheat?" Take-off / Cruise / **Top of descent** / Climb.

Copy after the reveal:

> At take-off there is a river of cold fuel to soak up the heat. At idle there is a trickle, and it comes out at over 500 K unless something else takes the load. That something is the air–oil cooler: a radiator in the fan stream that is opened only when needed, because it costs drag.

**In the engine.**

> The fuel–oil exchanger sits on the fan case or core, a shoebox of thin tubes. The air–oil cooler is either a small ducted matrix or a "surface cooler", a finned panel lining the bypass duct. A valve, controlled by the engine computer, decides how much heat goes to fuel and how much to air (tree: module K). The generators have their own oil circuit and cooler. On some aircraft, warm fuel is returned to the wing tanks to spread the heat.

Tiles: bearing and gearbox heat about 50–100 kW · a geared fan's gearbox passes about 20–25 MW; at 99.5% efficiency the missing 0.5% is over 100 kW of heat · oil kept below about 440 K · fuel kept between about 275 K and 420 K · jet fuel can soak up about 2 kJ per kg for every kelvin.

**The maths.**

```
Heat carried by a stream:     Q = ṁ · cp · ΔT
Heat exchanger:               Q = ε · C_min · (T_hot,in − T_cold,in),     C = ṁ·cp for each stream
Effectiveness (counterflow):  ε = (1 − e^(−NTU·(1−C_r))) / (1 − C_r · e^(−NTU·(1−C_r))),   NTU = UA / C_min,  C_r = C_min / C_max
```

> In words: an exchanger can at best bring the weaker stream (the one with the smaller ṁ·cp) to the other's inlet temperature. ε says what fraction of that best case you get, and it depends on how much surface (UA) you bought relative to the weaker stream.

`Worked` example, cruise:

1. Fuel: 0.30 × 2,000 = 600 W/K. Oil: 0.6 × 2,100 = 1,260 W/K. The fuel is the weaker stream: C_min = 600, C_r = 0.476.
2. NTU = 1,500/600 = 2.5 → ε = (1 − e^−1.31)/(1 − 0.476·e^−1.31) = **0.84**.
3. To shed 60 kW: T_oil − 265 = 60,000/(0.84 × 600) = 119 K → oil enters at **384 K**. Fine.
4. Fuel leaves at 265 + 60,000/600 = **365 K**. Warm, well short of the limit, and no ice.
5. Now idle: fuel 0.08 × 2,000 = 160 W/K, to carry 40 kW: ΔT = 250 K. Fuel would leave at 510 K. Not fine.

**Try it: keep everything in limits.** Same widget, mission mode. For each of the five phases the learner sets the air-cooler valve; a row of five lamps shows pass/fail. Missions:

1. "Standard engine: find a valve setting for each phase that keeps oil and fuel in limits." (e.g. closed for take-off, climb and cruise; about a third open at idle phases.)
2. "Leave the valve wide open all flight. What goes wrong?" (Cruise at full air cooling: fuel out 286 K and oil returning near 242 K: too cold; thick oil, ice margin thin, and the cooler's drag paid all flight.) Debrief: "Thermal management is a control problem, not just a sizing problem."
3. "Switch on the geared fan." (Take-off with the cooler off: oil 548 K. Needs the valve nearly fully open: 409 K at 1,200 W/K.) Debrief: "Gearboxes buy propulsive efficiency and send the bill to the thermal engineer."

**Go deeper** (level 4–5).

> *Fuel as a heat sink has a ceiling.* Dissolved oxygen reacts above roughly 420–450 K and deposits form; deoxygenated or specially treated fuels raise the limit. Military aircraft already use fuel to cool avionics and are sink-limited.
> *What it costs.* Every cooler in the bypass duct adds pressure loss; every kilowatt rejected to air instead of fuel is a kilowatt not recovered into the cycle.
> *Cooled cooling air.* A heat exchanger that chills turbine cooling air (to fuel or to bypass air) lets each gram pull harder (chapter 6). It has been demonstrated and is starting to appear in engines.
> *Hydrogen.* Liquid hydrogen at 20 K has about seven times the specific heat of kerosene and must be warmed before burning: an enormous heat sink that could cool the whole engine (tree: n7, n11).
> *Whole-aircraft view.* Electrified aircraft need megawatt-class heat rejection at low temperature; the thermal system can become the heaviest part of the propulsion system.

References: van Heerden, Judt, Jafari, Lawson, Nikolaidis & Bosak (2022), "Aircraft thermal management: practices, technology, system architectures, future challenges, and opportunities", *Prog. Aerospace Sciences* 128. UK AAIB Aircraft Accident Report 1/2010 (Boeing 777 G-YMMM, Heathrow, 17 January 2008). Incropera et al., chapter 11 (heat exchangers, ε–NTU). Kays & London, *Compact Heat Exchangers*. Edwards (2003), "Liquid fuels and propellants for aerospace propulsion: 1903–2003", *J. Propulsion and Power* 19 (fuel thermal stability).

**Check yourself.**

1. Why is the fuel the preferred heat sink?
   - It is colder than outside air. ✗ "Usually it is not, at altitude." · **The heat is carried into the combustor and reused, and no drag is added.** ✓ · It has unlimited capacity. ✗ "It has a hard ceiling, and little capacity at idle."
2. When is fuel overheating most likely?
   - Take-off ✗ "Highest heat load, but by far the highest fuel flow." · Cruise ✗ · **Idle descent** ✓ "Heat load falls less than fuel flow does."
3. Fuel 0.30 kg/s, cp 2,000 J/kgK, absorbs 60 kW. Its temperature rises by:
   - 10 K ✗ · **100 K** ✓ "60,000 / (0.30 × 2,000)." · 360 K ✗ · 1 K ✗
4. In the exchanger at cruise, which stream limits the heat transfer?
   - The oil, it is hotter. ✗ "Temperature is not the test." · **The fuel: it has the smaller ṁ·cp.** ✓ · Neither. ✗
5. Why not simply fit a huge air–oil cooler and leave it on?
   - It would be too heavy to fly. ✗ "Weight matters, but there is a sharper reason."
   - **It costs drag all flight and would over-cool the oil and fuel in cruise.** ✓
   - Air cannot cool oil. ✗

**Next up nudge.** "You have now seen every way the engine moves heat. But how do we know any of these numbers are right? Next: **Measure it yourself**, with a hair dryer's cousin and a thermometer."


---

### Chapter 10 · h11 · Measure it yourself: experimental heat transfer · Graduate · hands-on

*Builds on: h2.*

**Stage.** Scene A, pose `lab`, in **lab mode**: the blade is drawn as a clear plastic model (gas streaks pale blue-white, no glow, label "Perspex model, 5× life size, air only 40 K warmer than the room"), coated in "liquid crystal paint" that is black until a spot reaches 35 °C and then flashes through red, green and blue. A time scrubber in the card (0–30 s) "develops" the blade like a photograph: colour appears first at the leading edge, last in the sheltered regions. Phone stage `normal` for the intuition beat, `mini` for the virtual plate.

**Hook.** Think of it like: *a thermal camera turning heat into a colour picture; a spoonful of soup you blow on.*

> How long does a spoonful of soup take to cool when you blow on it? You have run that experiment thousands of times. The answer is a measurement of h: cools fast, h is high. Tonight, with a piece of aluminium, a desk fan and a kitchen thermometer, you can measure a real heat transfer coefficient and check it against the formula from chapter 2. With care you will land within about 20%. The same idea, scaled up and made clever, is how laboratories measure h on turbine blades.

**Wait, what?** (three)

> **Nobody maps heat transfer on a real blade at 1,900 K.** They use a plastic model several times life-size, in air only a few tens of degrees warmer than the room. It works because Nusselt number depends on Reynolds and Prandtl numbers, not on size or temperature. Match the dimensionless numbers and a perspex blade in Oxford tells you about a nickel blade over the Atlantic.

> **A shiny kettle looks cold to a thermal camera.** Cameras see radiation, not temperature, and polished metal gives off only about a twentieth of what a matt black surface does. Experimenters paint everything black.

> **Paint that remembers.** Engine makers coat real blades in thermal paint that changes colour permanently at set temperatures, run the engine for a few minutes, then strip it and read the colours like a contour map.

**Intuition: develop the blade.** Copy:

> Warm air suddenly starts flowing over a cold plastic model. Every point on the surface begins to warm, fastest where h is highest. The paint flashes colour at exactly 35 °C. So the *time* at which each point changes colour tells you h there. One video of a model changing colour gives a complete map.

Interactive: the time scrubber (with play) drives the stage. A draggable crosshair on the blade (or a list of five named points on phone: leading edge, suction side early, suction side late, pressure side, trailing edge) reports "changed colour at t = 3.1 s → h = 155 W/m²K". Model: local lab h = `100·hg(u)/hg_mean` W/m²K (the hero's distribution, scaled to lab values); colour-change time from the semi-infinite solid solution:

```
(T_surface − T_start)/(T_air − T_start) = 1 − exp(β²)·erfc(β),   β = h·√t / √(ρ·c·k)       √(ρ·c·k) ≈ 570 W·s^0.5/m²K for perspex
With T_start 20 °C, T_air 60 °C, colour at 35 °C: left side = 0.375 → β = 0.48 → t = (0.48 × 570 / h)²
h = 50 → 30 s;   h = 100 → 7.5 s;   h = 200 → 1.9 s
erfc(x) ≈ t·exp(−x²)·(0.254829592 + t·(−0.284496736 + t·(1.421413741 + t·(−1.453152027 + t·1.061405429)))),  t = 1/(1 + 0.3275911·x)
```

`Predict` before the scrubber: "Where will colour appear first?" Leading edge / Mid suction side / Trailing edge.

**In the engine (and the lab).** A gallery of six method cards, each: name, one-line "how it works", one-line "good for", and where relevant a `SeeIt`.

| Method | How it works | Good for |
|---|---|---|
| Transient liquid crystals | Time to a known colour gives h (above) | Full-surface maps on complex internal passages |
| Infrared thermography | A calibrated camera reads surface temperature through a special window | Film cooling effectiveness, external surfaces |
| Pressure-sensitive paint | Paint glows less where oxygen is present; nitrogen "coolant" shows up as a map of film coverage | Film effectiveness with no conduction error |
| Thin-film gauges in blow-down tunnels | A fast sensor on an insulating blade, in a tunnel that runs for half a second at true Mach and Reynolds numbers | Rotating turbine stages |
| Naphthalene sublimation | The model is cast in mothball material; how fast it evaporates maps mass transfer, which mirrors heat transfer | Very fine detail near holes and pins |
| Thermal paint and thermocouples | Permanent colour change, or wires buried in the metal, in a real engine | The final truth, at a few points |

> What must be matched for a model test to count: Reynolds number, Mach number, turbulence level, and for film cooling the density ratio (using cold nitrogen or CO₂ as "coolant"). For metal temperatures, also the Biot number (chapter 11).

**The maths.**

```
A small, well-conducting object cooling in a stream ("lumped" model):
   m·c·dT/dt = −h·A·(T − T_air)     →     (T − T_air)/(T_0 − T_air) = exp(−t/τ),     τ = ρ·c·V / (h·A)
Take logs:   ln[(T − T_air)/(T_0 − T_air)] = −t/τ        a straight line; its slope gives h
Valid when   Bi = h·t/k  <  0.1                           (the object is all one temperature)
Radiation rides along:   h_measured = h_convection + h_radiation,   h_radiation ≈ 4·ε·σ·T_mean³
```

> In words: a hot plate in a breeze loses the same *fraction* of its remaining excess temperature every second. That is exponential decay, the same law as a cooling cup of tea or a discharging capacitor. Time how long it takes to lose 63% of the excess and you have τ.

`Worked` example (the kitchen experiment's expected result):

1. Aluminium plate 100 × 100 × 3 mm, back insulated, so V/A = thickness = 0.003 m. ρ = 2,700, c = 900.
2. Fan gives 4 m/s. Measured τ ≈ 240 s.
3. h_measured = ρ·c·t/τ = 2,700 × 900 × 0.003/240 ≈ **30 W/m²K**.
4. Radiation, painted black (ε = 0.95) near 315 K: 4 × 0.95 × 5.67 × 10⁻⁸ × 315³ ≈ 7 W/m²K. So h_convection ≈ 30 − 7 ≈ **24 W/m²K**.
5. Prediction: Re = 4 × 0.1/1.6 × 10⁻⁵ = 25,000 (laminar); Nu = 0.664 × 25,000^0.5 × 0.71^1/3 = 93; h = 93 × 0.026/0.1 = **24 W/m²K**.
6. Check Bi = 30 × 0.003/200 = 0.0005. The lumped model is safe.

**Try it.** Two tabs.

*Virtual plate.* A canvas of the rig (plate on foam, fan, thermometer) above a live `Chart` of temperature against time. Controls: fan speed 0–8 m/s; plate thickness 1.5 / 3 / 6 mm; surface matt black / bare shiny; start temperature 50–80 °C; "Start" runs the cooling at 20× real time with ±0.2 K noise. Then the learner either drags a τ handle until the model curve lies on the data, or presses "Take logs" to see the straight line and its fitted slope. Result tiles: measured h, radiation share, convective h, predicted h from the flat-plate formula, and the difference in %. Truth model: `h_forced = 0.664·Re^0.5·Pr^(1/3)·k/L` (L = 0.1 m, ν = 1.6 × 10⁻⁵, k = 0.026, Pr = 0.71); `h_natural = 5`; `h_conv = (h_forced³ + h_natural³)^(1/3)`; `h_rad = 4·ε·σ·T_mean³` with ε = 0.95 black, 0.05 shiny; τ from the lumped formula.

Small experiments to try (ticked when done): "Double the fan speed. Does h double?" (No: ×1.41, square-root law for laminar flow.) "Switch to bare shiny metal and read it with the virtual thermal camera" (a toggle shows the camera's reading: far too low; copy: "The plate is at 60 °C. The camera says 24 °C. It is seeing the room reflected in the metal.") "Fan off": natural convection plus radiation, h ≈ 12, more than half of it radiation.

*Your data.* A textarea for pasted readings (`time in seconds, temperature in °C` per line), inputs for air temperature, plate thickness, material (aluminium / steel / copper: ρ·c = 2.43, 3.6, 3.45 MJ/m³K), one or both faces exposed, surface (black / shiny), fan speed (optional) and plate length. Button **"Fit it"**: least-squares line through ln θ against t (using points with θ between 0.15 and 0.95), giving τ, h ± 95% interval, the fit drawn over the data, a residual strip, and the comparison with the correlation. "Load sample data" fills in the data set from `exercises/h11_sample_data.csv` (embedded in the page). Helpful errors: "I need at least six readings." "These temperatures are not falling: is the air temperature right?"

A card links to the full kitchen experiment (section 9.1 content, shown in the page as a fold "Do it for real: the kitchen-table experiment"), with its safety note visible without unfolding.

**Go deeper** (level 5).

> *Uncertainty.* h = ρ·c·t/τ, so fractional errors add in quadrature: (δh/h)² = (δτ/τ)² + (δt/t)² + (δ(ρc)/ρc)². In liquid-crystal tests the dominant terms are the colour-temperature calibration and the true gas temperature history (it is never a perfect step). Good rigs claim ±8–10% on h and ±0.02–0.03 on film effectiveness.
> *The heat–mass transfer analogy.* Pressure-sensitive paint and naphthalene measure mass transfer; Sh/Nu = (Sc/Pr)^n links them. Because no heat flows in the model wall, the result is a true adiabatic effectiveness.
> *Short-duration facilities.* Light-piston and blow-down tunnels (Oxford, MIT, VKI, Ohio State) run rotating stages at engine Mach and Reynolds numbers and gas-to-wall temperature ratio for a fraction of a second, long enough for the flow, too short for the metal to warm.
> *Where it is going.* Infrared through sapphire windows in real engines, phosphor thermometry on rotating blades, and Bayesian methods that fuse sparse engine thermocouples with rig maps and simulation.

References: Ireland & Jones (2000), "Liquid crystal measurements of heat transfer and surface shear stress", *Meas. Sci. Technol.* 11. Ekkad & Han (2000), "A transient liquid crystal thermography technique for gas turbine heat transfer measurements", *Meas. Sci. Technol.* 11. Han & Rallabandi (2010), "Turbine blade film cooling using PSP technique", *Frontiers in Heat and Mass Transfer* 1. Moffat (1988), "Describing the uncertainties in experimental results", *Exp. Thermal and Fluid Science* 1. Schultz & Jones (1973), "Heat-transfer measurements in short-duration hypersonic facilities", AGARDograph 165. Han, Dutta & Ekkad, chapter 6 (measurement techniques).

**Check yourself.**

1. Why can a room-temperature plastic model tell us about a 1,900 K engine blade?
   - Plastic behaves like nickel. ✗ "It does not, and it does not need to."
   - **Heat transfer in dimensionless form (Nu) depends on Re, Pr and geometry, which the model matches.** ✓
   - It cannot; such tests are only for show. ✗ "They are the main source of design data."
2. A plate's excess temperature falls to 37% of its starting value in 200 s. Its time constant is:
   - 100 s ✗ · **200 s** ✓ "e⁻¹ = 0.37: that is the definition of τ." · 400 s ✗ · 37 s ✗
3. Two identical plates, one painted black and one polished, are at the same temperature. A thermal camera shows the polished one as:
   - Hotter. ✗ · **Much colder.** ✓ "Low emissivity: it radiates little and reflects its surroundings." · The same. ✗ "Only if the camera were told each emissivity."
4. Your measured h includes radiation. For a black plate near room temperature in a gentle breeze, radiation is roughly:
   - Negligible, under 1%. ✗ "At these low h values it matters." · **About a fifth to a quarter of the total.** ✓ "About 7 of 30 W/m²K." · Most of it. ✗ "Only with the fan off."
5. In a transient liquid-crystal test, a region that changes colour *late* has:
   - High h. ✗ "High h warms the surface quickly." · **Low h.** ✓ · A faulty coating. ✗

**Next up nudge.** "Experiments give h on a model. To get the temperature of real metal you must put gas, metal and coolant into one calculation. Next: **Solid meets gas**."

---

### Chapter 11 · h8 · Solid meets gas: conjugate heat transfer · PhD / research

*Builds on: h3, t12 CFD fundamentals.*

**Stage.** Scene A, pose `wall-close`, cut Across at 55%, **Heat view with isotherm bands** (the metal's temperature drawn with thin contour lines every 25 K: in the shader, darken where `fract(T/25)` is within 0.04 of 0; the cross-section then looks like a contour map). Phone stage `mini`; the main work is in the card.

**Hook.** Think of it like: *working out how hot the soup and the bowl get, together.*

> Pour hot soup into a cold bowl. The soup cools because the bowl warms, and the bowl warms because the soup cools. You cannot work out one without the other. For decades blade designers worked them out separately anyway: first the gas side, assuming a wall temperature; then the metal, using the gas-side answer; then the coolant; then round again by hand. **Conjugate heat transfer** stops pretending. Gas, metal and coolant are solved as one problem, forced to agree on one temperature and one heat flux at every point where they touch.

**Wait, what?** (three)

> **h is not a property of the flow alone.** The coefficient you learned to calculate in chapter 2 depends on the pattern of wall temperature upstream. A blade with a hot nose and a cool mid-chord has a different h from one at uniform temperature. So "compute h, then compute the metal" has an error built in, often 10–20%.

> **A better conductor lowers the peak temperature with no extra coolant.** Metal spreads heat sideways, away from hot spots and towards cooling holes. Low-conductivity ceramic composites cannot, and show sharper hot spots under the same gas.

> **The obvious way to couple the two solvers explodes.** Pass heat flux from the gas solver to the metal solver, pass temperature back, repeat. For a coated turbine blade this diverges, wildly. Getting two correct solvers to talk without blowing up is a research topic in its own right.

**Intuition: be the coupling algorithm.** Interactive `CoupleIt`. A strip shows gas | wall | coolant with a wall temperature marker. Two big buttons, pressed alternately: **"Gas solver: here is the wall temperature, give me the heat flux"** and **"Metal solver: here is the heat flux, give me the wall temperature"**. A zig-zag `Chart` plots the wall temperature after each exchange. Controls: "Coated blade" toggle; a relaxation slider ω (0.1–1.0, default 1.0 "believe the new answer completely"); a method switch "Pass flux" / "Pass h and a reference temperature".

Model (1D, exact):

```
Gas solver:    q = h_g · (T_gas − T_wall)
Metal solver:  T_new = T_coolant + q · R_in,        R_in = resistance from the hot surface inward
Update:        T_wall ← (1 − ω)·T_wall + ω·T_new
Each round multiplies the error by  (1 − ω·(1 + B)),   B = h_g · R_in       ("numerical Biot number")
Bare blade:    R_in = 1.2e-3/22 + 1/6840 = 2.01e-4  → B = 0.90  → with ω = 1: factor −0.90. Converges, painfully: 1440, 1314, 1427, 1325, 1417 …→ 1374 K
Coated blade:  R_in = 3.51e-4                       → B = 1.58  → with ω = 1: factor −1.58. Diverges: 1848, 982, 2350, 189 …
Best ω = 1/(1 + B): 0.53 bare, 0.39 coated → lands on the answer (1374 K, 1512 K) in one step.
"Pass h and a reference temperature" (the metal solver gets h_g and T_gas as a boundary condition instead of a fixed flux): converges in one step for any B.
```

Starting guess 1,300 K. When the sequence leaves the range 0–3,000 K, stop and show: "Diverged. Each solver was right. The conversation between them was unstable."

> Notice that the cure was not a better gas solver or a better metal solver. It was a better *conversation*: tell the metal not just "this much heat" but "this much heat, and here is how it will change if you warm up". That is the idea behind the methods used in industry.

**In the engine.**

> A modern conjugate simulation of one cooled blade has tens to hundreds of millions of cells: the gas path, every film hole, the internal passages with their ribs, the coating, and the metal. Its output is the thing the lifing engineers actually need: a full map of metal temperature and its gradients. The standard exam every code must pass is a 1983 NASA test of two vanes (called C3X and Mark II), each cooled by ten plain radial holes, with metal temperatures measured all round.

Tiles: the gas responds in about 0.1 ms · the metal wall in about 0.3 s · thousands of times apart, so the two are advanced separately and exchanged at intervals · a 15 K error in metal temperature is roughly a factor of two in creep life.

**The maths.**

```
In the metal (steady):          ∇·(k_s ∇T) = 0
At every gas–metal and coolant–metal surface, two conditions together:
   same temperature:            T_fluid = T_solid
   same heat flux:              k_f · ∂T/∂n |fluid = k_s · ∂T/∂n |solid
Biot number:                    Bi = h·t/k_s                 engine blade ≈ 0.25
Time scales:                    solid  t²/α = (1.2e-3)² / (22/(8,700 × 600)) ≈ 0.34 s ;   fluid  chord/speed ≈ 0.035/500 ≈ 70 µs
Creep life (Larson–Miller):     T·(20 + log₁₀ t_r) = constant  →  at 1,300 K, +15 K turns 10,000 h into about 5,300 h
```

> In words: nobody imposes a wall temperature or a heat flux. Both come out of the solution. The only inputs are the far-away conditions: gas in, coolant in.

`Worked` example: the stability sum for the two blades (as in the model block above), ending: "The coating that protects the real blade is what destabilises the naive simulation of it, because it raises the resistance behind the surface."

**Try it: the metal lab.** Interactive `MetalLab`: a live 2D conduction solver. A slab of wall 20 mm × 3 mm (80 × 12 cells of 0.25 mm), hot gas along the top with a **hot streak** (`h_g(x) = 3,000·(1 + 0.8·exp(−((x − 10 mm)/2.5 mm)²))`, T_gas 1,900 K), a weakly cooled back face (h 1,500, 950 K), insulated ends, and four cooling holes (radius 0.625 mm, centres 1.25 mm below the hot face at x = 2.5, 7.5, 12.5, 17.5 mm; hole walls h 8,000, coolant 900 K). Solve by Gauss–Seidel with over-relaxation 1.85, 40 sweeps per animation frame, continuing until the largest change is under 0.01 K (algorithm exactly as `exercises/h8_conjugate_wall.py`, section 9.3). Draw the temperature field with the incandescence ramp and isotherm lines every 25 K, canvas scaled to full card width (each cell at least 4 px on phone: 320 × 48, so draw it at 2× height with the holes clearly circular).

- **Drag the holes** sideways (and up/down within 0.75–2.25 mm depth). The field re-solves live.
- **Material**: nickel alloy 22 / ceramic composite 9 / copper 380 / perspex 0.19 W/mK.
- **Overlay "What a 1D estimate says"**: a line above the slab showing the hot-face temperature computed column by column with no sideways conduction, against the true hot-face temperature (use `one_d_estimate` from the script: each column sees only the back face). The gap between the two lines is what sideways conduction into the cooling holes is doing; copy: "The 1D estimate cannot see the holes beside it. The metal can."
- Readouts: peak metal temperature and where; steepest gradient (K/mm); heat removed by the holes; creep-life factor relative to the starting layout (Larson–Miller on the peak).

Reference results (for testing): even spacing, nickel: **peak 1,391 K** at x ≈ 10 mm, coolest hot-face 1,256 K, steepest gradient 117 K/mm. Middle holes moved to 8.25 and 11.75 mm: **1,343 K**. Ceramic composite, even spacing: 1,516 K, 252 K/mm. Copper: 1,232 K, 9 K/mm.

Missions:

1. "The hot streak sits midway between two holes. Without adding coolant, get the peak below 1,350 K." (Move the two middle holes towards the streak.) Debrief: "48 K cooler for free. At these temperatures that is several times the creep life."
2. `Predict`: "Swap the nickel for a ceramic composite with less than half the conductivity. Peak temperature…" falls / stays / **rises** → 1,516 K. Debrief: "The ceramic can stand it; the point is that its temperature field is spikier, and spiky means stress."
3. "Switch to perspex." (The field becomes almost one-dimensional, with a very hot top surface.) Debrief: "This is why a perspex model cannot give you metal temperatures: its Biot number is a hundred times too high. For that you build the model from something with the *right* conductivity, so that h·t/k matches the engine. That is a matched-Biot experiment."

**Go deeper** (level 5).

> *Coupling stability.* Giles (1997) showed the flux-forward, temperature-back scheme is stable only when a Biot-like ratio is below one, and that swapping which side receives which condition changes everything. Robin (mixed) interface conditions with a tuned coefficient (hFFB, and Errera & Chemin's optimal coefficients) are now standard.
> *Unsteady conjugate.* Hot streaks and wakes sweep the blade thousands of times a second. The metal responds only to the mean, but the mean of a nonlinear system is not the system at the mean; frequency-domain and time-scale-splitting methods (He & Oldfield) address this.
> *Turbulence modelling is the weak link.* RANS models mispredict transition, film mixing and rib-roughened passages by more than the 15 K that matters. LES-based conjugate simulations are becoming affordable for single blades.
> *Validation.* The 1983 NASA vane data are uncooled-film, low-temperature cases. Modern validation uses matched-Biot film-cooled models measuring overall effectiveness (Bogard, Thole and co-workers).
> *Open tools.* OpenFOAM's `chtMultiRegionFoam` and SU2's conjugate solver run these cases on a laptop for 2D geometries (see the exercise notes).

References: Hylton, Mihelc, Turner, Nealy & York (1983), "Analytical and experimental evaluation of the heat transfer distribution over the surfaces of turbine vanes", NASA CR-168015. Giles (1997), "Stability analysis of numerical interface conditions in fluid–structure thermal analysis", *Int. J. Numer. Methods Fluids* 25. Verstraete & Scholl (2016), "Stability analysis of partitioned methods for predicting conjugate heat transfer", *Int. J. Heat Mass Transfer* 101. Errera & Chemin (2013), "Optimal solutions of numerical interface conditions in fluid–structure thermal analysis", *J. Comput. Phys.* 245. He & Oldfield (2011), "Unsteady conjugate heat transfer modeling", *J. Turbomachinery* 133. Duchaine, Corpron, Pons, Moureau, Nicoud & Poinsot (2009), "Development and assessment of a coupled strategy for conjugate heat transfer with large eddy simulation", *Int. J. Heat Fluid Flow* 30. Dees, Bogard, Ledezma, Laskowski & Tolpadi (2012), "Experimental measurements and computational predictions for an internally cooled simulated turbine vane", *J. Turbomachinery* 134.

**Check yourself.**

1. What does a conjugate simulation impose at the gas–metal surface?
   - A measured wall temperature. ✗ · A heat transfer coefficient from a correlation. ✗ "For both: those are exactly the assumptions it removes."
   - **Nothing fixed: only that temperature and heat flux match on both sides.** ✓
2. The naive flux-forward, temperature-back coupling diverges when:
   - The mesh is too fine. ✗ · **h_g times the thermal resistance behind the surface exceeds about one.** ✓ · The gas is turbulent. ✗
3. Replacing nickel alloy with a material of much lower conductivity, under the same gas and coolant, makes the peak surface temperature:
   - Lower. ✗ "Less sideways spreading, more resistance to the coolant." · **Higher, with steeper gradients.** ✓ · Unchanged. ✗
4. Why can gas and metal not simply be marched together in time?
   - Different equations. ✗ "They couple fine in principle."
   - **Their response times differ by a factor of thousands, so a time step small enough for the gas would need millions of steps for the metal.** ✓
   - The metal has no time dependence. ✗
5. Why does a 15 K error matter so much?
   - Sensors cannot resolve it. ✗ · **Creep life is exponential in temperature: about 15 K halves it.** ✓ · It changes the gas flow. ✗

**Next up nudge.** "One place in the engine defeats even these methods: the air trapped between spinning discs. Next, the frontier: **The spinning cavity**."

---

### Chapter 12 · h10 · The spinning cavity: rotating-cavity heat transfer · PhD / research

*Builds on: h6.*

**Stage.** Scene B, pose `drum-cavity`: a near-axial view into the compressor drum cavity between two co-rotating discs, the near disc drawn at 15% opacity so the air inside is visible. Tracer particles show the flow in the rotating frame; their colour is temperature (blue from the bore, orange from the shroud). The chapter's controls set the number and strength of vortex pairs. A "Stand on the ground / Ride on the disc" toggle switches frames.

**Hook.** Think of it like: *a salad spinner, with the rim warmed.*

> Spin a salad spinner and the water flies outward. Heavy things go out. Now imagine the spinner full of air, with a warm rim. Cold air is heavier than warm air, so the cold air is flung outward and the warm air is squeezed in towards the axle. Inside a spinning cavity, "down" is outward and hot air "rises" towards the centre. The compressor of a jet engine is a stack of exactly such cavities, one between each pair of discs, hot at the rim where the compressed air flows past and cooler at the bore.

**Wait, what?** (four, the chapter's spine)

> **33,000 g.** At 10,000 rpm and 0.3 m radius, the outward acceleration is about 33,000 times gravity. Buoyancy in there is tens of thousands of times stronger than in any room.

> **Yet the heat transfer is about ten times weaker than that suggests.** In a spinning frame air cannot simply move in or out: the Coriolis force turns every radial motion sideways. The air can only travel radially inside paper-thin layers on the discs, or by organising itself into pairs of whirlpools.

> **It has an on/off switch.** Warm the rim and it is like heating a pan from below: convection starts. Let the rim become cooler than the bore, as can happen when the engine is throttled back, and it is like heating a pan from above: the air stratifies, convection stops, and heat transfer falls to almost nothing. The disc warms up and cools down by different rules.

> **A perfectly symmetric cavity has no symmetric flow.** The whirlpools drift, merge and split. There is no steady answer to find, which is why this small pocket of air is one of the hardest things in the engine to simulate.

**Intuition: the cavity lab.** Interactive `CavityLab` (canvas, square, min 300 px): the annulus between shaft (radius a) and shroud (radius b) seen along the axis, in the rotating frame. Tracers are advected by the stream function

```
ψ(r, θ, t) = A · sin(n·(θ − Ω_d·t)) · sin(π·(r − a)/(b − a)),     velocity = (−(1/r)·∂ψ/∂θ ,  ∂ψ/∂r)
n = number of vortex pairs (1–4);   Ω_d = slow drift (the pattern slips a few % of disc speed);   A = strength
Unstable case (ΔT > 0):  A ∝ (Nu_rotating)^(1/2), n = 2 at low Ra rising to 3–4 at high Ra (teaching choice: n = 1 + round(clamp(log₁₀(Ra) − 9, 1, 3)))
Stable case (ΔT ≤ 0):    A = 0: tracers sit in rings; the temperature field is pure conduction, T(r) logarithmic between bore and shroud
```

The background is a temperature field: conduction profile plus, when convecting, cold "arms" reaching outward and warm arms reaching inward between each vortex pair (blend the profile with `0.35·sin(n·(θ − Ω_d·t))·sin(π·(r−a)/(b−a))`). Controls: **speed** 0–15,000 rpm; **rim minus bore temperature** −60 … +100 K; **pressure** 5–40 bar; radius fixed at b = 0.30 m, a = 0.15 m, mean temperature 700 K. Readouts: g-level `Ω²·b/9.81`; Grashof and Rayleigh numbers; Nusselt number two ways, side by side as bars ("if it behaved like a pan on Earth with this g" `0.14·Ra^(1/3)`, and "measured in rotating rigs" `0.246·Ra^0.228`); shroud heat transfer coefficient; a regime tag: "Stratified: conduction only" / "Convecting: 3 vortex pairs".

`Predict` first: "We warm the outer rim. Which way does the warm air go?" Outward, it is being flung / **Inward, towards the axle** / It stays put.

A second small inset (the (x, r) section) with a slider for **throughflow Rossby number** Ro = W/(Ω·a), 0–5: the axial jet of cooling air along the shaft drives a doughnut-shaped vortex at the bore whose reach into the cavity grows with Ro (draw penetration depth = `min(1, 0.15 + 0.17·Ro)` of the cavity height; teaching fit). Tag: "Ro below about 1: buoyancy rules" / "Ro well above 1: the throughflow stirs the cavity".

**In the engine.**

> Why does anyone care about air trapped between compressor discs? Because that air sets the disc's temperature, the disc's temperature sets how much it grows, and its growth sets the gap between blade tips and casing. At the back of a compressor the blades are only a couple of centimetres tall and the gap is a few tenths of a millimetre. A 10 K error in disc temperature moves the tip by about 40 µm: a tenth of the gap. Too big a gap and the compressor loses efficiency and surge margin. Too small and the blades rub. The same temperatures set the thermal stress that limits disc life, and a disc must never fail.

`SeeIt` → `drum-cavity`. Tiles: rotational Reynolds number about 10⁷ · Grashof number 10¹¹–10¹³ · shroud heat transfer coefficient about 50–150 W/m²K · disc response time: minutes, against seconds for the casing.

**The maths.**

```
Effective gravity:      g_eff = Ω² · r
Grashof number:         Gr = Ω² · r · β · ΔT · L³ / ν²          β = 1/T,  L = b − a
Rayleigh number:        Ra = Pr · Gr
Rossby number:          Ro = W / (Ω · a)                         throughflow speed over bore speed
Buoyancy parameter:     β·ΔT                                     (and Bo = Ro / √(β·ΔT) decides which effect wins)
Pan on Earth:           Nu = 0.14 · Ra^(1/3)
Closed rotating annulus (Bohn et al. 1995):   Nu = 0.246 · Ra^0.228
Thermal growth:         δ = α · r · ΔT_disc                      α ≈ 1.3 × 10⁻⁵ per K
```

`Worked` example:

1. 10,000 rpm → Ω = 1,047 rad/s. At r = 0.3 m: g_eff = 1,047² × 0.3 = 3.3 × 10⁵ m/s² = **33,500 g**.
2. Air at 700 K, 20 bar: ρ = 9.96 kg/m³, μ = 3.3 × 10⁻⁵, ν = 3.4 × 10⁻⁶ m²/s. ΔT = 50 K, L = 0.15 m: Gr = 3.3 × 10⁵ × (50/700) × 0.15³ / (3.4 × 10⁻⁶)² ≈ **7 × 10¹²**. Ra ≈ 5 × 10¹².
3. Pan-on-Earth formula: Nu ≈ 2,400. Rotating measurement: Nu ≈ **190**. Twelve times smaller: that factor is the Coriolis force at work.
4. h = Nu·k/L = 190 × 0.051/0.15 ≈ **65 W/m²K**.
5. Disc growth for a 10 K temperature error: 1.3 × 10⁻⁵ × 0.3 × 10 = **39 µm**.

**Try it: three experiments in the cavity lab.**

1. "Find the on/off switch." Sweep the temperature difference through zero and watch the vortex pairs die. Debrief as in the third surprise.
2. "Double the speed at fixed temperature difference. Does heat transfer double?" (Gr × 4; Nu × 4^0.228 = 1.37.) Debrief: "Thirty-seven percent more for four times the buoyancy. Rotation resists its own convection."
3. "Climb to altitude: drop the pressure from 40 to 10 bar." (ν × 4, Gr ÷ 16, Nu ÷ 1.9.) Debrief: "The cavity cools the disc less well in cruise than at take-off. Clearances drift all flight."

Then an **open questions** card (this is the frontier; say so):

> What nobody can yet do reliably: predict the number and drift of the vortex pairs; predict disc heat transfer within 10% at engine conditions, where compressibility makes the core of the cavity hotter than the rim would suggest; simulate a whole transient (take-off, climb, cruise, descent) at affordable cost; and decide when the bore throughflow takes over from buoyancy. If one of these catches you, there is a PhD in it.

**Go deeper** (level 5).

> *Structure.* Cyclonic and anticyclonic vortex pairs with radial arms of cold inflow and warm outflow; laminar Ekman layers on the discs carry the radial mass flow (Owen & Tang's model predicts Nu ∝ Gr^1/4 on that basis). The core rotates slightly slower than the discs.
> *Compressibility.* At high rotational speed the adiabatic temperature rise with radius, Ω²r²/2cp, is comparable with the imposed ΔT, so the true driving temperature difference is smaller than the nominal one and Nu can *fall* as speed rises.
> *Throughflow.* The axial jet interacts with the cavity through a toroidal vortex and, at higher Rossby number, vortex breakdown; heat transfer from the disc cobs depends on it.
> *Simulation.* Wall-resolved LES reproduces rig data for single cavities; RANS does not. Coupling such LES to a transient metal model across a flight cycle is an open cost problem.

References: Owen & Long (2015), "Review of buoyancy-induced flow in rotating cavities", *J. Turbomachinery* 137 (start here). Owen & Rogers (1995), *Flow and Heat Transfer in Rotating-Disc Systems, Vol. 2: Rotating Cavities*. Farthing, Long, Owen & Pincombe (1992), "Rotating cavity with axial throughflow of cooling air: flow structure" and "…: heat transfer", *J. Turbomachinery* 114. Bohn, Deuker, Emunds & Gorzelitz (1995), "Experimental and theoretical investigations of heat transfer in closed gas-filled rotating annuli", *J. Turbomachinery* 117. Owen & Tang (2015), "Theoretical model of buoyancy-induced flow in rotating cavities", *J. Turbomachinery* 137. Sun, Lindblad, Chew & Young (2007), "LES and RANS investigations into buoyancy-affected convection in a rotating cavity with a central axial throughflow", *J. Eng. Gas Turbines Power* 129. Pitz, Chew & Marxen (2019), "Effect of an axial throughflow on buoyancy-induced flow in a rotating cavity", *Int. J. Heat Fluid Flow* 80. Jackson, Luberti, Tang, Pountney, Scobie, Sangan, Owen & Lock (2021), "Measurement and analysis of buoyancy-induced heat transfer in aero-engine compressor rotors", *J. Eng. Gas Turbines Power* 143.

**Check yourself.**

1. In a rotating cavity, which way does warm (lighter) air tend to move?
   - Outward. ✗ "The denser, colder air wins the race outward." · **Inward, towards the axis.** ✓ · Neither. ✗
2. The rim is cooler than the bore. Convection in the cavity:
   - Is at its strongest. ✗ · **Shuts down: dense air is already at the outside, so the air is stably stratified.** ✓ · Reverses direction. ✗ "There is nothing to drive it either way."
3. With 33,000 g available, why is heat transfer far below the Earth-gravity formula?
   - The air is too thin. ✗ "It is denser than room air." · **Coriolis forces block free radial motion.** ✓ · The discs are insulated. ✗
4. Why does compressor-disc temperature matter to efficiency?
   - Hot discs heat the air. ✗ "A small effect." · **It sets disc growth and so the blade tip clearance.** ✓ · It changes the fuel flow directly. ✗
5. Why can this flow not be computed with a steady, axisymmetric model?
   - The geometry is not symmetric. ✗ "It is." · **The real flow is unsteady and three-dimensional: drifting vortex pairs.** ✓ · Computers are too slow for any model. ✗ "LES of single cavities is done today."

**Next up nudge.** See the finish card (section 8).


---

## 7. Everyday-analogy table for this module

Show this as a section reachable from the progress popover ("The module in twelve pictures") and on the finish card. Each row is a button that opens its chapter. On phone render as cards (analogy in serif italic, concept beneath).

| Concept | Everyday hook | The twist that makes it stick |
|---|---|---|
| h1 Conduction, convection, radiation | A spoon in hot soup, wind on your face, sun on your skin | 90 °C sauna air is pleasant; 90 °C water scalds |
| h1 Resistance network | A tug-of-war: the metal is the flag on the rope | Doubling one team does not halve anything |
| h2 Convective correlations | Stirring tea; "feels like" wind chill | Turbine gas heats 20 times faster than a hotter blowtorch, because it is dense |
| h2 Boundary layer | A blanket of lazy air stuck to every surface | Thin it or stir it and h soars |
| h5 Thermal barrier coating | An oven glove | A glove only works if your hand is cooled from inside; the coated surface is hotter, not cooler |
| h3 Internal cooling | Veins under the skin; water channels in a car engine | The passages are made rough on purpose |
| h3 Impingement | A shower jet on a hot pan | The strongest cooling goes where the heat is worst |
| h4 Film cooling | The air curtain at a shop door; blowing across soup | Blow harder and the blade gets hotter |
| h12 Design model | Keeping milk from boiling over | The first 20 g/s buy 570 K, the next 20 buy 150 K |
| h7 Liner cooling | Boiling water in a paper cup over a candle | A film of air cannot block light |
| h6 Secondary air system | A building's hidden ventilation and pressurised stairwells | Throwing away a quarter of the air saves fuel; you can cool air by spinning it |
| h6 Rim seal | Air blowing out through a door gap keeps smoke out | Half the air gives 86% of the protection |
| h9 Thermal management | A car radiator, but the coolant is the fuel | The worst moment is idle descent, not take-off |
| h11 Experimental methods | Timing how fast a spoonful of soup cools; a thermal camera | A shiny kettle looks cold to the camera |
| h8 Conjugate heat transfer | The soup and the bowl settle together | Two correct solvers can have an unstable conversation |
| h10 Rotating cavities | A salad spinner with a warm rim | Hot air "rises" inward; 33,000 g, yet ten times weaker than expected |

---

## 8. Start, finish and "what next"

**Module home (shown after the hook, and from the progress ring):** a compact card at the top of the lesson column: serif title "Staying cool", the tree's scope in one sentence ("How turbine blades survive gas hotter than their own melting point, and how the rest of the engine handles its heat"), a three-act progress strip (Act I The impossible blade 6 · Act II The rest of the hot engine 3 · Act III How we know 3) with ticks, a **Next up** card ("Start here: Three ways heat moves" or the first unticked chapter within the level filter, with its analogy), and "or try" picks: "Play with the blade", "The kitchen experiment", "Design a blade in Python". Never more than these items.

**Next-up logic:** first unticked chapter in learning order whose level ≤ the filter; if all visible chapters are ticked and hidden ones remain: "You have finished everything up to Advanced. Ready for the Graduate chapters?" (button raises the filter by one).

**Finish card (all twelve ticked):** stage returns to `hero` with the blade in Solid view, cooling on, slow orbit. Copy:

> **You can now keep a blade alive.** You know why it should melt, the five tricks that stop it, what they cost, how to size them, how to measure them, and where the research frontier is.

Then the six "You will be able to" lines from section 1 as a ticked list; the learner's saved blade design if any; the analogy table; and three onward links:

- "Next module: **Mechanical design, structures & rotordynamics**. The blade is cool enough. Now, will it hold together at 12,000 rpm?" → `../09-structures-and-rotordynamics/index.html`
- "Related: **Materials & manufacturing**: how a single-crystal blade and its coating are made" → `../08-materials-and-manufacturing/index.html`
- "Back to the course map" → `../../knowledge-tree/index.html#module=H`

Also "This module unlocks:" chips for tree concepts n7 (Cryogenic hydrogen systems) and n11 (Intercooled & recuperated cycles), linking to `../../knowledge-tree/index.html#concept=n7` etc. Module-level previous/next in the top bar's overflow: "← Combustion, fuels & emissions" (`../06-combustion-fuels-emissions/index.html`) and "Structures & rotordynamics →". If a linked module page does not exist yet, the link still points there; add `title="Coming soon"` only if the build can detect it (it cannot offline, so do not).

---

## 9. Hands-on files (save in `modules/07-heat-transfer-and-cooling/exercises/`)

| File | What it is |
|---|---|
| `README.md` | One paragraph per exercise, how to run, expected time, safety note for h11 |
| `h11_heated_plate_worksheet.md` | The kitchen-table experiment (content 9.1) |
| `h11_fit_cooling_curve.py` | Fits your readings and extracts h (code 9.1) |
| `h11_sample_data.csv` | Sample readings (9.1) |
| `h12_blade_cooling_starter.py` | The model with three gaps to fill (9.2) |
| `h12_blade_cooling_solution.py` | The worked solution (code 9.2) |
| `h12_blade_cooling.ipynb` | The same as a notebook, cell plan in 9.2 |
| `h8_conjugate_wall.py` | 2D conjugate wall solver, the "conjugate heat transfer case" (code 9.3) |
| `h8_openfoam_notes.md` | Pointer notes for running a real conjugate case (9.3) |

All Python is pure standard library (matplotlib optional) so it runs anywhere, including a phone Python app.

### 9.1 h11: the kitchen-table experiment

Worksheet content (use this text; it is also shown in the page under "Do it for real"):

> **Measure a heat transfer coefficient at home**
>
> **Time:** about 45 minutes. **Level:** anyone who can read a thermometer; the analysis is Graduate-level thinking in school maths.
>
> **Safety first.** You will handle a metal plate at about 60–70 °C: hot enough to hurt if held, so use an oven glove or tongs. Warm it in hot tap water or with a hair dryer, **never** on a hob, in a flame or in a microwave. Keep water away from the fan and its plug. Tie back long hair and keep fingers out of the fan. If you are under 16, do this with an adult.
>
> **You need:** a flat piece of aluminium about 10 cm square and 2–4 mm thick (a sheet offcut, a heat-spreader plate, or the flat base of an old aluminium tray); matt black tape or matt black paint; a piece of foam, cork or folded towel to insulate the back; a desk fan; a thermometer that reads to 0.1–0.5 °C with a small probe (a kitchen probe or a thermocouple meter; a thermal camera or infrared thermometer also works **only** on the black surface); tape; a timer; a ruler. Optional: a second thermometer for the air.
>
> **Set-up.** (1) Cover the front face with matt black tape. (2) Tape the thermometer probe firmly to the middle of the back face and cover the whole back with the foam. (3) Stand the plate on edge about 50 cm in front of the fan, front face parallel to the airflow so the air sweeps along it (not straight at it). (4) Note the air temperature, the plate's thickness and its length along the flow.
>
> **Run.** (1) Warm the plate to 60–70 °C (a bowl of hot tap water for two minutes, then dry it quickly, or a hair dryer). (2) Put it in place, switch the fan on, start the timer. (3) Write down the temperature every 30 seconds for 10–12 minutes. (4) Repeat with the fan on a different speed, and once with the fan off.
>
> **Analyse.** For each reading work out θ = (T − T_air)/(T_start − T_air). Plot ln θ against time. It should be a straight line. Its slope is −1/τ. Then h = ρ·c·thickness/τ (use ρ·c = 2.43 × 10⁶ J/m³K for aluminium; divide by 2 if both faces are in the airflow). Or paste your readings into the module page ("Your data" tab) or run `python h11_fit_cooling_curve.py yourfile.csv`.
>
> **Compare.** If you know the air speed (a phone anemometer, or estimate 3–5 m/s for a desk fan at 50 cm), predict h from the flat-plate formula: Re = U·L/ν with ν = 1.6 × 10⁻⁵ m²/s; Nu = 0.664·Re^0.5·Pr^(1/3) with Pr = 0.71; h = Nu·k/L with k = 0.026 W/mK. Subtract radiation, about 6–7 W/m²K for a black plate, from your measurement first.
>
> **Questions.** (1) Is your ln θ line straight? Where does it bend, and why might that be? (2) How much did h change between fan speeds? Does it follow the square root of speed? (3) With the fan off, what fraction of the heat loss is radiation? (4) What are your three biggest sources of error, and which way does each push h? (5) Check the Biot number h·t/k (k = 200 W/mK for aluminium). Was treating the plate as one temperature justified?
>
> **Worked solution (fold: "Show the worked solution").** With the sample data (3 mm plate, 4 m/s, air 21.5 °C): the fit gives τ = 237 s, h = 30.8 ± 0.3 W/m²K; radiation 6.7; convection 24.1 W/m²K. Prediction: Re = 25,000, Nu = 94, h = 24.4 W/m²K: agreement within 2% (real data will scatter by 10–25%). Answers: (1) it bends late on, when T − T_air is small and thermometer error dominates, and early if the probe lags; (2) doubling speed should give about ×1.4 on the convective part; (3) with the fan off h ≈ 12, more than half radiation; (4) air temperature near the plate (pushes h either way), heat leaking through the foam and the edges (h too high), probe contact and lag (h too low early on), unknown true air speed; (5) Bi ≈ 0.0005: comfortably justified.
>
> **Go further.** Turn the plate to face the fan (stagnation flow: h roughly doubles). Try a thicker plate (τ scales with thickness; h should not change). Leave the plate shiny and point a thermal camera at it: what does it read, and why?

`h11_sample_data.csv`:

```
time_s,temp_C
0,61.9
30,57.3
60,52.9
90,49.1
120,45.7
150,42.9
180,40.6
210,38.2
240,36.4
270,34.4
300,32.9
330,31.5
360,30.0
390,29.4
420,28.4
450,27.6
480,26.5
510,25.8
540,25.4
570,25.0
600,24.7
630,24.3
660,24.1
690,23.5
720,23.5
```

`h11_fit_cooling_curve.py`:

```python
"""Jet Engine Academy - module 07, concept h11
Fit a cooling curve from the heated-plate experiment and extract h.
Pure Python 3.  Run:  python h11_fit_cooling_curve.py h11_sample_data.csv
CSV format: time_s,temp_C  (one reading per line; a header line is fine)
"""
import csv, math, sys

# ---- describe your experiment here ----
T_AIR = 21.5            # deg C, air temperature near the plate
THICKNESS = 0.003       # m
RHO_C = 2700 * 900      # J/m3K  aluminium (steel 3.6e6, copper 3.45e6)
FACES = 1               # 1 = back insulated, 2 = both faces in the air stream
EMISSIVITY = 0.95       # matt black paint or tape; bare shiny aluminium is about 0.05
FAN_SPEED = 4.0         # m/s, if you know it (0 = unknown)
LENGTH = 0.10           # m, plate length along the flow

def read(path):
    rows = []
    with open(path, newline="") as f:
        for line in csv.reader(f):
            try:
                rows.append((float(line[0]), float(line[1])))
            except (ValueError, IndexError):
                pass                                   # skips the header
    return rows

def fit(rows):
    t0, T0 = rows[0]
    pts = [(t - t0, math.log((T - T_AIR) / (T0 - T_AIR))) for t, T in rows
           if 0.15 < (T - T_AIR) / (T0 - T_AIR) <= 1.0]
    n = len(pts)
    sx = sum(p[0] for p in pts); sy = sum(p[1] for p in pts)
    sxx = sum(p[0] ** 2 for p in pts); sxy = sum(p[0] * p[1] for p in pts)
    slope = (n * sxy - sx * sy) / (n * sxx - sx ** 2)
    icpt = (sy - slope * sx) / n
    resid = [y - (icpt + slope * x) for x, y in pts]
    s2 = sum(r * r for r in resid) / max(1, n - 2)
    se = math.sqrt(s2 * n / (n * sxx - sx ** 2))
    return slope, se, n

if __name__ == "__main__":
    rows = read(sys.argv[1] if len(sys.argv) > 1 else "h11_sample_data.csv")
    slope, se, n = fit(rows)
    tau = -1.0 / slope
    h = RHO_C * THICKNESS / (FACES * tau)
    dh = h * 2 * se / abs(slope)                       # about 95%
    T_mean = 273.15 + 0.5 * (rows[0][1] + T_AIR)
    h_rad = 4 * EMISSIVITY * 5.67e-8 * T_mean ** 3
    print(f"{n} points used.  time constant = {tau:.0f} s")
    print(f"h (total)      = {h:.1f} +/- {dh:.1f} W/m2K")
    print(f"h (radiation)  = {h_rad:.1f} W/m2K")
    print(f"h (convection) = {h - h_rad:.1f} W/m2K")
    print(f"Biot number    = {h * THICKNESS / 200:.4f}  (must be well under 0.1 for this method)")
    if FAN_SPEED > 0:
        Re = FAN_SPEED * LENGTH / 1.6e-5
        Nu = 0.664 * Re ** 0.5 * 0.71 ** (1 / 3)
        print(f"Flat-plate prediction: Re = {Re:.0f}, Nu = {Nu:.0f}, h = {Nu * 0.026 / LENGTH:.1f} W/m2K")
```

### 9.2 h12: build a 1D cooled-blade model

**The task as stated to the learner:** "Build a one-dimensional model of a cooled HP turbine blade and find the smallest coolant flow that keeps its metal below 1,300 K. Then find out what the coating, the film and the ribs are each worth."

`h12_blade_cooling_solution.py` (complete, tested; the page's JavaScript model must match its output):

```python
"""Jet Engine Academy - module 07, concept h12
A 1D network model of a cooled high-pressure turbine blade (worked solution).
Pure Python 3, no dependencies. matplotlib is optional (plots only).
Run:  python h12_blade_cooling_solution.py
"""
import math

# ---------- 1. Air properties (good to a few percent, 300-1300 K) ----------
def air(T):
    """Return viscosity [Pa s], cp [J/kg K], conductivity [W/m K] of air at T [K]."""
    mu = 1.716e-5 * (T / 273.15) ** 1.5 * (273.15 + 110.4) / (T + 110.4)  # Sutherland
    cp = 1005.0 + 0.17 * (T - 300.0)                                      # linear fit
    k = mu * cp / 0.70                                                    # Pr = 0.70
    return mu, cp, k

# ---------- 2. The blade (one HP turbine rotor blade, take-off) ----------
BLADE = dict(
    Tg_mean=1900.0,   # K   mean gas temperature the blade feels
    profile=0.06,     # -   radial gas temperature profile strength (hot at mid-span)
    Tc_in=900.0,      # K   coolant at the blade root (compressor delivery air)
    hg=4500.0,        # W/m2K  average gas-side heat transfer coefficient
    t_tbc=150e-6,     # m   thermal barrier coating thickness
    k_tbc=1.0,        # W/mK
    t_w=1.2e-3,       # m   metal wall thickness
    k_w=22.0,         # W/mK  nickel superalloy at about 1,200 K
    span=0.050,       # m
    perim=0.085,      # m   wetted perimeter of the aerofoil
    n_ch=4,           # -   parallel internal channels sharing the coolant
    Dh=3.0e-3,        # m   channel hydraulic diameter
    A_ch=12e-6,       # m2  channel flow area
    E_rib=2.5,        # -   rib enhancement over a smooth channel
    AR=1.2,           # -   internal wetted area / external area
    eta_max=0.45,     # -   best surface-average film effectiveness
    m_ref=0.028,      # kg/s flow scale at which the film is ~63% of its best
)

def film_effectiveness(mdot, p):
    return p["eta_max"] * (1.0 - math.exp(-mdot / p["m_ref"])) if mdot > 0 else 0.0

def march(mdot, N=20, **over):
    """March from root to tip. Returns a list of dict rows, one per element."""
    p = dict(BLADE, **over)
    dA = p["perim"] * p["span"] / N
    eta = film_effectiveness(mdot, p)
    Tc = p["Tc_in"]
    rows = []
    for i in range(N):
        z = (i + 0.5) / N
        Tg = p["Tg_mean"] * (1.0 + p["profile"] * (math.sin(math.pi * z ** 0.9) - 0.64))
        if mdot <= 0:                       # no coolant: metal sits at gas temperature
            rows.append(dict(z=z, Tg=Tg, Taw=Tg, Ttbc=Tg, Tmo=Tg, Tmi=Tg, Tc=Tg, q=0.0, Re=0.0, hc=0.0))
            continue
        mu, cp, k = air(Tc)
        Re = (mdot / p["n_ch"]) * p["Dh"] / (p["A_ch"] * mu)
        Nu = 0.023 * Re ** 0.8 * 0.70 ** 0.4 * p["E_rib"]      # Dittus-Boelter x ribs
        hc = Nu * k / p["Dh"]
        Taw = Tg - eta * (Tg - Tc)                              # film-cooled driving temperature
        R = 1 / p["hg"] + p["t_tbc"] / p["k_tbc"] + p["t_w"] / p["k_w"] + 1 / (hc * p["AR"])
        q = (Taw - Tc) / R                                      # W/m2
        Ttbc = Taw - q / p["hg"]                                # coating surface
        Tmo = Ttbc - q * p["t_tbc"] / p["k_tbc"]                # metal, hot side
        Tmi = Tmo - q * p["t_w"] / p["k_w"]                     # metal, coolant side
        rows.append(dict(z=z, Tg=Tg, Taw=Taw, Ttbc=Ttbc, Tmo=Tmo, Tmi=Tmi, Tc=Tc, q=q, Re=Re, hc=hc))
        Tc += q * dA / (mdot * cp)                              # coolant warms up
    return rows

def max_metal(mdot, **over):
    return max(r["Tmo"] for r in march(mdot, **over))

def required_flow(limit=1300.0, **over):
    """Bisection: smallest coolant flow [kg/s] that keeps the hottest metal below limit."""
    lo, hi = 1e-4, 0.5
    if max_metal(hi, **over) > limit:
        return float("nan")                 # cannot be done with this design
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if max_metal(mid, **over) > limit:
            lo = mid
        else:
            hi = mid
    return hi

if __name__ == "__main__":
    N_BLADES, CORE_FLOW = 80, 57.0          # blades in the row, engine core flow kg/s
    m = required_flow(1300.0)
    print(f"Coolant needed per blade : {m*1000:5.1f} g/s")
    print(f"For the whole row        : {m*N_BLADES:5.2f} kg/s = {100*m*N_BLADES/CORE_FLOW:4.2f} % of core flow")
    rows = march(m)
    hot = max(rows, key=lambda r: r["Tmo"])
    eps = (hot["Tg"] - hot["Tmo"]) / (hot["Tg"] - BLADE["Tc_in"])
    print(f"Hottest metal            : {hot['Tmo']:6.0f} K at {100*hot['z']:.0f}% span")
    print(f"Coolant leaves at        : {rows[-1]['Tc']:6.0f} K   heat flux there {rows[-1]['q']/1e6:.2f} MW/m2")
    print(f"Cooling effectiveness    : {eps:5.2f}")
    print(f"Film effectiveness       : {film_effectiveness(m, BLADE):5.2f}   Re = {rows[0]['Re']:.0f}   hc = {rows[0]['hc']:.0f} W/m2K")
    print("\n span%   Tgas   Tcoat  Tmetal  Tcool   q[MW/m2]")
    for r in rows[::2]:
        print(f"  {100*r['z']:4.0f}  {r['Tg']:6.0f} {r['Ttbc']:6.0f} {r['Tmo']:6.0f} {r['Tc']:6.0f}   {r['q']/1e6:5.2f}")
    print("\nWhat if ...")
    for label, over in [("baseline", {}), ("no thermal barrier coating", dict(t_tbc=0.0)),
                        ("no film cooling", dict(eta_max=0.0)), ("smooth channels (no ribs)", dict(E_rib=1.0)),
                        ("gas 100 K hotter", dict(Tg_mean=2000.0)), ("coolant 100 K hotter", dict(Tc_in=1000.0)),
                        ("metal limit 1,350 K (better alloy)", dict())]:
        lim = 1350.0 if "1,350" in label else 1300.0
        mm = required_flow(lim, **over)
        print(f"  {label:36s} {mm*1000:6.1f} g/s  {100*mm*N_BLADES/CORE_FLOW:5.2f} % core")
    print("\nDiminishing returns (baseline blade):")
    for g in (5, 10, 20, 30, 40, 60, 100):
        print(f"  {g:4d} g/s -> hottest metal {max_metal(g/1000):6.0f} K")
    try:
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 2, figsize=(11, 4))
        z = [100 * r["z"] for r in rows]
        for key, lab, col in [("Tg", "gas", "#c4472b"), ("Ttbc", "coating surface", "#ff7a2e"),
                              ("Tmo", "metal (hot side)", "#6e6a66"), ("Tc", "coolant", "#3f9cff")]:
            ax[0].plot([r[key] for r in rows], z, label=lab, color=col)
        ax[0].axvline(1300, ls="--", color="k", lw=0.8); ax[0].set_xlabel("temperature [K]"); ax[0].set_ylabel("span [%]"); ax[0].legend()
        gs = [g / 1000 for g in range(4, 101, 2)]
        ax[1].plot([g * 1000 for g in gs], [max_metal(g) for g in gs], color="#ff4f00")
        ax[1].axhline(1300, ls="--", color="k", lw=0.8); ax[1].set_xlabel("coolant per blade [g/s]"); ax[1].set_ylabel("hottest metal [K]")
        plt.tight_layout(); plt.savefig("h12_blade_cooling.png", dpi=140); print("\nSaved h12_blade_cooling.png")
    except ImportError:
        pass
```

Expected output:

```
Coolant needed per blade :  22.3 g/s
For the whole row        :  1.78 kg/s = 3.13 % of core flow
Hottest metal            :   1300 K at 98% span
Coolant leaves at        :   1083 K   heat flux there 0.94 MW/m2
Cooling effectiveness    :  0.57
Film effectiveness       :  0.25   Re = 35721   hc = 4493 W/m2K

 span%   Tgas   Tcoat  Tmetal  Tcool   q[MW/m2]
     2    1840   1351   1178    900    1.16
    12    1880   1380   1203    920    1.18
    22    1910   1405   1225    940    1.20
    32    1931   1425   1245    961    1.20
    42    1940   1440   1261    981    1.19
    52    1939   1449   1275   1002    1.16
    62    1928   1454   1285   1021    1.13
    72    1908   1454   1292   1040    1.08
    82    1882   1450   1296   1058    1.03
    92    1851   1444   1299   1075    0.97

What if ...
  baseline                               22.3 g/s   3.13 % core
  no thermal barrier coating             34.2 g/s   4.80 % core
  no film cooling                        39.0 g/s   5.47 % core
  smooth channels (no ribs)              33.1 g/s   4.65 % core
  gas 100 K hotter                       26.0 g/s   3.65 % core
  coolant 100 K hotter                   29.2 g/s   4.10 % core
  metal limit 1,350 K (better alloy)     18.1 g/s   2.55 % core

Diminishing returns (baseline blade):
     5 g/s -> hottest metal   1647 K
    10 g/s -> hottest metal   1497 K
    20 g/s -> hottest metal   1326 K
    30 g/s -> hottest metal   1232 K
    40 g/s -> hottest metal   1174 K
    60 g/s -> hottest metal   1110 K
   100 g/s -> hottest metal   1057 K
```

`h12_blade_cooling_starter.py`: the same file with (a) the module docstring ending "Fill in the three TODOs. Run it; the checks at the bottom tell you when you are right."; (b) in `march`, the six lines from `Taw = …` to `Tmi = …` and the line `Tc += …` replaced by `# TODO 1: film-cooled driving temperature, total resistance, heat flux, the three wall temperatures` and `# TODO 2: let the coolant warm up by the heat it absorbed` (with `raise NotImplementedError` so it fails loudly); (c) the body of `required_flow` replaced by `# TODO 3: bisection between 0.0001 and 0.5 kg/s`; (d) the `__main__` block replaced by three checks: `assert abs(max_metal(0.030) - 1232) < 2`, `assert abs(required_flow(1300.0)*1000 - 22.3) < 0.1`, `assert abs(required_flow(1300.0, t_tbc=0.0)*1000 - 34.2) < 0.1`, each printing a friendly pass message, then "All three pass: now open the solution and compare, or try the extensions." Hints as comments above each TODO, pointing to the chapter that explains it.

`h12_blade_cooling.ipynb` cell plan (nbformat 4, kernel python3):

1. Markdown: title, the task, the picture in words (the staircase, twenty times), what you need (nothing but Python).
2. Code: `air()`.
3. Markdown: the blade's numbers, each explained in a table (from the `BLADE` dict comments).
4. Code: `BLADE`, `film_effectiveness`.
5. Markdown: "One slice of the blade": the six equations with one line of meaning each.
6. Code: `march()` (starter version with TODO 1 and 2; a hidden-by-default "solution" cell follows, collapsed with the `jupyter: {source_hidden: true}` metadata).
7. Code: run `march(0.030)` and print the table; check against 1,232 K.
8. Markdown: "Find the flow": bisection explained with the milk-pan analogy.
9. Code: `required_flow()` (TODO 3, then hidden solution).
10. Code: answer and the "What if…" table.
11. Code: plots (matplotlib; skipped gracefully if absent).
12. Markdown: **Extensions**, each with a hint: (a) let 40% of the coolant leave as film uniformly along the span, so the internal flow falls towards the tip; (b) add the pressure-drop check from chapter 4 and reject designs over 3 bar; (c) shake h_g by ±10% (300 samples) and report the flow that is enough 95% of the time (answer about 24 g/s); (d) add the Larson–Miller life factor and plot life against coolant flow; (e) pre-swirl: what is 72 K of coolant temperature worth (answer: 22.3 → 19.1 g/s).
13. Markdown: "What you just built" and links back to the module page.

### 9.3 h8: a conjugate heat transfer case

`h8_conjugate_wall.py` (complete, tested; the page's `MetalLab` uses the same algorithm and must reproduce its numbers):

```python
"""Jet Engine Academy - module 07, concept h8
A 2D conjugate-style conduction model of a cooled wall with a hot streak.
The gas and coolant are represented by heat transfer coefficients (Robin conditions);
the metal temperature field is solved on a grid. Pure Python 3, no dependencies.
Run:  python h8_conjugate_wall.py
"""
import math

NX, NY, DX = 80, 12, 0.25e-3          # 20 mm x 3 mm of wall, 0.25 mm cells
TG, TC_HOLE, TC_BACK = 1900.0, 900.0, 950.0
HG0, HC_HOLE, HC_BACK = 3000.0, 8000.0, 1500.0   # gas side (film-protected), hole walls, back face
STREAK_X, STREAK_W, STREAK_GAIN = 10e-3, 2.5e-3, 0.8   # a hot streak: local h_g up 80%

def hg(x):
    return HG0 * (1.0 + STREAK_GAIN * math.exp(-((x - STREAK_X) / STREAK_W) ** 2))

def solve(k=22.0, holes=((2.5e-3, 1.25e-3), (7.5e-3, 1.25e-3), (12.5e-3, 1.25e-3), (17.5e-3, 1.25e-3)), r_hole=0.625e-3,
          sweeps=4000, omega=1.85, tol=1e-4):
    """Gauss-Seidel with over-relaxation. Returns (T grid, fluid mask). Row 0 is the hot (gas) side."""
    fluid = [[any(((i + 0.5) * DX - hx) ** 2 + ((j + 0.5) * DX - hy) ** 2 < r_hole ** 2 for hx, hy in holes)
              for i in range(NX)] for j in range(NY)]
    T = [[1300.0] * NX for _ in range(NY)]
    g = k                                   # conductance between neighbouring cells, per metre depth: k*DX/DX
    for it in range(sweeps):
        change = 0.0
        for j in range(NY):
            for i in range(NX):
                if fluid[j][i]:
                    continue
                num = den = 0.0
                for dj, di in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    jj, ii = j + dj, i + di
                    if ii < 0 or ii >= NX:
                        continue            # insulated (symmetry) sides
                    if jj < 0:              # gas side
                        h = hg((i + 0.5) * DX); num += h * DX * TG; den += h * DX
                    elif jj >= NY:          # weakly cooled back face
                        num += HC_BACK * DX * TC_BACK; den += HC_BACK * DX
                    elif fluid[jj][ii]:     # wall of a cooling hole
                        num += HC_HOLE * DX * TC_HOLE; den += HC_HOLE * DX
                    else:
                        num += g * T[jj][ii]; den += g
                new = T[j][i] + omega * (num / den - T[j][i])
                change = max(change, abs(new - T[j][i]))
                T[j][i] = new
        if change < tol:
            break
    return T, fluid

def report(label, T, fluid, k):
    top = T[0]
    tmax = max(top); imax = top.index(tmax)
    grad = max(abs(T[0][i] - T[1][i]) / DX for i in range(NX) if not fluid[1][i]) / 1000.0   # K/mm
    q_holes = 0.0
    for j in range(NY):
        for i in range(NX):
            if fluid[j][i]:
                continue
            for dj, di in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                jj, ii = j + dj, i + di
                if 0 <= jj < NY and 0 <= ii < NX and fluid[jj][ii]:
                    q_holes += HC_HOLE * DX * (T[j][i] - TC_HOLE)
    print(f"{label:34s} peak {tmax:6.0f} K at x = {1000*(imax+0.5)*DX:4.1f} mm | coolest hot-face {min(top):6.0f} K | "
          f"max gradient {grad:5.0f} K/mm | holes remove {q_holes/1000:5.1f} kW per m depth")
    return tmax

def one_d_estimate(x, k, hc_eff=1500.0, tc=950.0, t=NY * DX):
    """What a decoupled, column-by-column estimate would say (no sideways conduction, no holes)."""
    R = 1 / hg(x) + t / k + 1 / hc_eff
    q = (TG - tc) / R
    return TG - q / hg(x)

if __name__ == "__main__":
    T, f = solve(); report("nickel alloy, holes evenly spaced", T, f, 22.0)
    moved = ((2.5e-3, 1.25e-3), (8.25e-3, 1.25e-3), (11.75e-3, 1.25e-3), (17.5e-3, 1.25e-3))
    T2, f2 = solve(holes=moved); report("middle holes moved under the streak", T2, f2, 22.0)
    T3, f3 = solve(k=9.0); report("ceramic composite (k = 9)", T3, f3, 9.0)
    T4, f4 = solve(k=380.0); report("copper (k = 380), for contrast", T4, f4, 380.0)
    print("\nDecoupled 1D estimate with no holes, at the streak:", round(one_d_estimate(STREAK_X, 22.0)), "K;  far from it:", round(one_d_estimate(2e-3, 22.0)), "K")
    # crude isotherm picture of the baseline
    chars = " .:-=+*#%@"
    lo, hi = min(min(r) for r in T), max(max(r) for r in T)
    print("\nBaseline temperature field (hot side on top; O = cooling hole):")
    for j in range(NY):
        print("".join("O" if f[j][i] else chars[min(9, int(10 * (T[j][i] - lo) / (hi - lo + 1e-9)))] for i in range(NX)))
```

Expected first lines of output:

```
nickel alloy, holes evenly spaced  peak   1391 K at x =  9.9 mm | coolest hot-face   1256 K | max gradient   117 K/mm | holes remove  35.4 kW per m depth
middle holes moved under the streak peak   1343 K at x =  9.9 mm | coolest hot-face   1262 K | max gradient   132 K/mm | holes remove  35.5 kW per m depth
ceramic composite (k = 9)          peak   1516 K at x = 10.1 mm | coolest hot-face   1314 K | max gradient   252 K/mm | holes remove  30.5 kW per m depth
copper (k = 380), for contrast     peak   1232 K at x =  9.9 mm | coolest hot-face   1215 K | max gradient     9 K/mm | holes remove  40.0 kW per m depth

Decoupled 1D estimate with no holes, at the streak: 1722 K;  far from it: 1621 K
```

`h8_openfoam_notes.md` (short, honest pointer; no files to ship): what conjugate CFD adds beyond this script (the gas and coolant are solved, not replaced by h); the tutorial to start from (OpenFOAM's `chtMultiRegionFoam` multi-region tutorials: a heated solid in a channel flow); a suggested first case that mirrors the script (2D channel, hot air over a 3 mm steel plate with a cooled back face); what to compare (interface temperature along the plate against the script's 1D estimate and against the flat-plate correlation with and without conjugation); and the NASA C3X / Mark II vane data (Hylton et al. 1983) as the classic validation target once the simple case works. State plainly that a full blade CHT case needs a workstation and days, not a laptop and minutes.

---

## 10. Repository updates to make alongside the page

- `modules/07-heat-transfer-and-cooling/README.md`: status → "built"; add the chapter order table from section 6 and the exercise list from section 9.
- `modules.json`: set module H `"status": "built"` (keep the file's existing formatting).
- Root `README.md` module table: status for module 07 → "built".
- `models/`: add `README.md` saying the blade, disc rig and liner are generated procedurally inside `index.html` (function names) and listing the geometry parameters from section 5, so they can be reused by other modules (08 materials will want the blade).

---

## 11. Quality gate: how to test before publishing

### 11.1 `__jeaH.selfTest()` (returns `{passed, failed, skipped, details}`)

| Check | Pass condition |
|---|---|
| Physics | Every row of the reference table in 4.9 within tolerance |
| Model parity | `required_flow` etc. equal the Python outputs printed in 9.2; `MetalLab` equals 9.3 to ±3 K |
| Data | 12 chapters, ids h1–h12 each exactly once, levels match `tree.json` (2,3,4,4,3,4,3,5,3,5,4,4 for h1…h12), each has 7 beats, 3–5 quiz questions, every wrong option has an explanation |
| Level filter | For L = 1…5 the visible chapter count is 1 (h1, with note), 1, 5, 10, 12; hidden chapters are announced, never silently dropped |
| Storage | Ticking h1 writes `jea-h-done` and adds `h1` to `jet-tree-learned`; unticking removes both; all keys start `jea-h-` |
| Geometry | Blade triangle count and draw calls within the tier budget; every cavity lies inside the inner wall loop (no cavity vertex outside the aerofoil); wall thickness ≥ 0.1 units everywhere |
| Framing | For each pose in 5.8 at 390 × 844, 820 × 900 and 1280 × 800, the box projects inside the safe rectangle |
| Hook | From a clean profile: cooling off → metal passes 1,600 K between 1.0 and 3.0 s; cooling on → settles within 2 K of 1,300 K |
| Fallback | With `#nogl`: SVG section present, responds to cooling switch, flow slider and chapter highlighting |
| Text size | No computed font size under 14 px; no horizontal scroll at 390 px |
| Reduced motion | With `#rm`: no running `requestAnimationFrame` loop while idle; no camera flights |
| Links | Back link, prev/next module links and tree concept links have the exact hrefs given in this spec |

### 11.2 Screenshots to review (the README's question 7)

At 1280 × 800 and 390 × 844, in light and dark sheet themes: (1) first screen during the hook, cooling on; (2) hook with cooling off, blade white; (3) chapter 1 "Try it" with the staircase; (4) chapter 5 with lifted jets on the blade; (5) chapter 6 live model with both charts; (6) chapter 8 on the disc rig with ingress; (7) chapter 11 `MetalLab`; (8) chapter 12 `CavityLab`; (9) an open quiz with one wrong answer explained; (10) the level menu open; (11) explode view with labels; (12) the 2D fallback of (1) and (4). Fix anything cramped, overlapping, under 14 px, or where the stage is hidden while a slider that drives it is in use.

### 11.3 The nine questions, answered for this design

1. *Teaches in 30 seconds?* Yes: the hook (section 3) delivers "gas is hotter than the melting point; the blade survives by a balance" through a prediction and one switch.
2. *Something you do?* Every chapter has an Intuition interactive and a Try-it with goals; 14 predict-then-reveal moments; two take-home practicals and one research-style script.
3. *Next step obvious?* Next-up card on the home card, nudge at the end of each chapter, prev/next row, resume toast.
4. *14-year-old and PhD both stay?* Chapter 1 needs school physics only and every chapter opens with a kitchen or street-level picture; chapters 11–12 state open research questions and cite the current literature.
5. *Beautiful and calm?* One colour language, one staircase motif, one open chapter at a time, tree tokens and fonts.
6. *Phone?* Pinned stage with three sizes, sheet below, every control ≥ 44 px, charts with direct labels.
7. *Seen?* 11.2.
8. *Immersive?* The blade, the disc rig and the liner fill the screen; lessons float over them; every chapter changes the world's state.
9. *Proud?* The test: a learner should be able to explain to a friend, after the hook alone, why a turbine blade does not melt.

---

## 12. Accuracy notes and things to verify before publishing

All figures are typical values for a modern large turbofan at take-off and are worded with "about". Sources for the learner-facing numbers are the references listed per chapter. Items the builder (or a reviewer) should confirm against the cited source, because they were written from memory:

1. Bohn et al. (1995) rotating-annulus correlation constants (`Nu = 0.246·Ra^0.228`): confirm which of the paper's configurations these belong to and its Rayleigh-number definition. If they differ, keep the teaching point (rotating Nu is about an order of magnitude below the gravity analogy) and correct the constants.
2. Lefebvre's liner radiation and gas-emissivity expressions (chapter 7): confirm constants and units in Lefebvre & Ballal, chapter 8. The convection and film parts of the liner model are this course's own teaching fit and must be labelled so in the page ("teaching model").
3. Owen's orifice-model sealing equation and the value Γ_c ≈ 0.5: confirm against Sangan et al. (2013).
4. Metzger's pin-fin correlation constants and range.
5. The film-cooling model (4.4), the rib friction link `Ef = 2 + 4(E−1)`, the impingement fit, the rotation multipliers in the rib lab, the Rossby penetration fit and the vortex-pair count rule are **teaching fits** made for this page. Each is labelled as such in the spec; keep the label "teaching model: right shape, not design data" beside those widgets.
6. BA38 (17 January 2008) summary wording: check against AAIB report 1/2010.
7. Gearbox power and efficiency for geared fans are order-of-magnitude ("about 20–25 MW", "about 99.5%").
8. "Turbine entry temperature has climbed by roughly 10 K a year": a commonly quoted trend; keep the "roughly".
9. Fuel-burn exchange rate for cooling air ("roughly 0.5–1% per 1% of core flow") depends strongly on where the air is taken and returned; keep it as a range.

Do not state any of the teaching-fit outputs as facts about real engines in headline copy. Where the copy quotes model results (for example "150 µm of ceramic saves a third of this blade's cooling air") it says "this blade" or "in this simple model".

---

## 13. Build order and size budget

1. Shell: tokens, three layouts, top bar, lesson column with one-open-chapter behaviour, components of 2.6, storage, level filter, themes. (about 45 KB)
2. `PHYS` with `selfTest` physics rows passing. (about 8 KB)
3. 2D fallback blade section, driven by `PHYS`. This guarantees a working page before any WebGL. (about 14 KB)
4. Scene A: geometry, materials, thermal texture, cut, explode, particles, labels, poses; the hook. (about 45 KB)
5. Chapters 1–6 content and widgets. (about 50 KB)
6. Scenes B and C; chapters 7–9. (about 35 KB)
7. Chapters 10–12 and their widgets. (about 35 KB)
8. Finish card, analogy table, exercises folder, repository updates, selfTest, screenshots.

Target 230 KB, hard ceiling 280 KB. If over: drop P2 items, then the context ghosts in Scene A, then the second inset in `CavityLab`; never a quiz, a worked example or a Try-it.

**P1 list (in priority order):** draggable film rows; "Shake the inputs" Monte Carlo; "Spin the blade" in the rib lab; accent outline on cut edges; squealer tip; context ghost blades; RoomEnvironment reflections. **P2:** bloom on high tier; engine silhouette for chapter 9; stencil-buffer cut caps.
