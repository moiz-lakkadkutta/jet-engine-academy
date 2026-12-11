# Module C design spec: "Cycle analysis & engine performance"

Working title on the page: **Where the fuel goes**. Folder `modules/03-cycle-and-performance/`. Output: one self-contained `index.html` (target under 400 KB) plus the `exercises/` files in section 12. Concept ids c1 to c13 from `knowledge-tree/tree.json`.

This spec was written against a working prototype of the cycle model (design point, off-design matching, flat rating, influence coefficients). Every number in the validation tables in section 5 came out of that prototype, so the builder can reproduce them exactly. The prototype is in `/tmp/cwork/proto/`: `cyc.py` (design point), `od.py` (off-design, flat rating, lapse, influence coefficients), `b.py` (Breguet and sweeps), `map.py` (compressor map steady line; set the constants to 0.12, 0.90, 0.06 as in section 7.3). Port these to JS line for line; they are also the starting point for the exercise solutions. Not prototyped, so expect tuning: the map transient (slam, limiter, heat soak), the mixed-nozzle F135-like preset, the 3D geometry rules and the mission allowances.

---

## 1. The one big idea

**The learner is the cycle designer in a night test cell, and the question is always the same: where does each kilowatt of fuel go?**

The tree's hook for this module is "a budget for energy: where every bit of fuel ends up". The page makes that literal. A living engine runs on the night stage. Under it sits one bar, the **energy budget**, that splits fuel power into three parts: pushing the aircraft, stirring the air left behind, and heat out of the tail. Every slider on the page (bypass ratio, pressure ratio, turbine temperature, speed, altitude, throttle) moves that bar. Every concept c1 to c13 is a different way of asking why the bar moved.

One model runs everything. The 3D engine, the station numbers, the T-s diagram, the trade-off carpet, the compressor map, the mission playground and the detective game all read the same `CYC` cycle model (section 5). Nothing on the page is a canned animation. That is what gives PhD-level intuition: the learner can ask any "what if" and get the real answer.

Design principles, to settle anything this spec does not cover:

1. **Feel first, name second, equation third.** Never show a symbol before the learner has moved something and seen it respond.
2. **The engine is always in view.** Lessons sit beside or over the living engine, never on a page without it.
3. **One idea per screen, one primary action per screen.**
4. **Predict, then reveal.** Before each key result the page asks for a guess (one tap). Wrong guesses are the best teaching moments; the copy is kind about them.
5. **Surprises are sign-posted.** Six "Wait, what?" moments (section 9.3) go against intuition on purpose. They have their own visual treatment.
6. **Same product as the knowledge tree.** Same tokens, type, night stage, paper or graphite sheet, orange for "act here", the temperature ramp for "this hot". No new hues.

---

## 2. Information architecture

### 2.1 Views

The page is a small single-page app with a hash router. Three layers:

| Layer | What | Notes |
|---|---|---|
| **Stage** | Night test cell: 3D engine, station chips, energy budget bar, control desk | Always night, in both themes |
| **Sheet** | The course sheet: module home, or one concept at a time | Paper (light) or graphite (dark) |
| **Lab** | Stage at full size with the whole control desk and instrument tabs | Entered from "Open the lab" or any "Play with this in the lab" link |

Routes (hash only, no query strings):

| Hash | View |
|---|---|
| (none) or `#home` | First-30-seconds hero on first visit, then module home |
| `#c1` ... `#c13` | Concept view, scrolled to top |
| `#c7-maths` etc. | Concept view at a step: `hook`, `intuition`, `engine`, `maths`, `try`, `deeper`, `check` |
| `#lab`, `#lab-ts`, `#lab-map`, `#lab-mission`, `#lab-detective` | Lab with that instrument tab open |
| `#handson` | Hands-on track section of module home |
| Test switches | `#nogl` (force 2D), `#rm` (force reduced motion), `#theme-light`, `#theme-dark`, `#proof`, `#nointro`, `#selftest`. Combine with `&`, e.g. `#c6&nogl&theme-dark` |

**Decision: one concept at a time, not one endless scroll.** Thirteen concepts times seven steps is 91 blocks. One long page breaks "one idea per screen" and "never more than about 15 items in one view". The home view lists the 13 concepts; a concept view holds its seven steps as one vertical scroll with sticky step links.

### 2.2 Order and acts

Concepts appear in the README order, grouped into four acts so the home list never shows 13 undifferentiated rows.

| Act | Title | Concepts | Promise line |
|---|---|---|---|
| I | What thrust costs | c1, c2, c3, c4 | "By the end you can read any engine's two headline numbers and know what they mean." |
| II | Design an engine | c5, c6, c12 | "You choose bypass ratio, pressure ratio and turbine temperature, like a real cycle designer." |
| III | Fly the engine | c7, c8, c9 | "The engine you froze must now work on a hot runway and at 35,000 ft." |
| IV | Stress it, age it, reinvent it | c10, c11, c13 | "Slam the throttle, wear it out, diagnose it, then design the one after next." |

### 2.3 Layout classes

Same thresholds and class names as the tree (`phone` W < 600, `pane` 600 to 1099, `wide` >= 1100), chosen from viewport width. `pane` at 820 x 900 is the primary target.

| Class | Stage | Sheet |
|---|---|---|
| `wide` | Fixed, left, `calc(100% - sheetW)` wide, full height | Right dock, `sheetW = clamp(520px, 46vw, 680px)`, full height, radius 20 on the left corners, scrolls internally |
| `pane` | Fixed band at top, height `min(42dvh, 400px)` | Below it, fills the rest, radius 20 on top corners, scrolls internally |
| `phone` | Fixed band at top, height `clamp(220px, 34dvh, 300px)` | Below it, scrolls internally. Bottom bar (64 px) holds Prev, step name, Next |
| any, **Lab** | Full viewport | Hidden; a "Back to lesson" pill sits top left |
| any, **Hero** (first visit) | Full viewport | Hidden until "Start" |

`html, body` never scroll; only the sheet body scrolls (same rule as the tree). Use `100dvh` with `100vh` fallback.

On `phone` the stage band can be dragged down by its lower edge (a 20 px grab strip, 44 px hit area) to 60dvh, and snaps back when the sheet scrolls.

### 2.4 Top bar and sticky rows

**Top bar** (on the stage, 56 px, `phone` 52 px), left to right:

- Back link: chevron-left icon + "Knowledge tree" (`phone`: icon only, `aria-label="Back to the knowledge tree"`), href `../../knowledge-tree/index.html#module-C`.
- Title: "Cycle & performance" (`wide`/`pane`), hidden on `phone`.
- Progress pill: ring + "4 of 13" (ring only on `phone`). Click opens module home.
- Level filter button (section 2.6).
- Theme button (sun/moon icon, cycles system, light, dark).

**Sheet header** (sticky inside the sheet, 56 px): breadcrumb "Module home / Act II / c6 On-design analysis" and a close-to-home button.

**Sticky section links** (sticky under the sheet header, 48 px, horizontally scrollable with fade masks, `role="tablist"` semantics not needed; they are links):

- Home view: `Start` · `Act I` · `Act II` · `Act III` · `Act IV` · `Hands-on` · `Everyday table`.
- Concept view: `Hook` · `Intuition` · `In the engine` · `The maths` · `Try it` · `Go deeper` · `Check yourself`. The current step is underlined in `--accent` (scroll-spy via IntersectionObserver). Steps hidden by the level filter show a small lock dot and, when tapped, scroll to the folded disclosure.

**Concept footer** (sticky at the sheet bottom, 72 px; on `phone` it is the bottom bar): `Prev` (round outline button with the previous concept's short name on `wide`/`pane`), centre: learned toggle ("Mark as learned" / tick + "Learned"), `Next` (primary orange pill with the next concept's short name). After c13 the Next button reads "Finish: back to the tree".

### 2.5 Module home (sheet)

In order:

1. **Header.** Eyebrow "MODULE C · WAVE 3". H1 "Cycle analysis & engine performance". Hook in serif italic: "A budget for energy: where every bit of fuel ends up." Progress bar and "x of 13 learned".
2. **Next-up card** (the one obvious first step). Big card: concept name, its analogy in serif italic, level pill, "about 12 min", primary button "Start" (or "Continue" if in progress). Logic: first unlearned concept in page order whose in-module prerequisites are learned; else first unlearned.
3. **Three "or jump to" chips:** "Open the lab", "Play engine detective", "Build it in Python".
4. **Route list**, one block per act: act title, promise line, then concept rows (tick disc, name, analogy line in serif italic clamped to 2 lines, level pill, chevron). Max 4 rows per act. Rows above the level filter are collapsed into one dashed row "2 graduate ideas: show".
5. **Hands-on track** (section 12): four cards.
6. **Everyday table**: the module's own hook table (section 8, one line per concept). Each row links to the concept.
7. **Prerequisites strip**: chips for a1, t2, t3, t5, t8, m4, f4, f9, f13 linking to `../../knowledge-tree/index.html#concept-<id>`, each with a tick if learned (read from `jet-tree-learned`).
8. Footer links: knowledge tree, previous module (Thermofluids), next (Turbomachinery), as tree links `#module-T`, `#module-M`.

### 2.6 Levels and the level filter

Every block in a concept carries `data-level="1..5"`. Level names and dot pills are the tree's (`.lpill` with 5 dots).

Filter control: a button in the top bar showing the current choice, opening a small popover with four options:

| Option | Shows open | Folds |
|---|---|---|
| Essentials | Levels 1 to 2 | 3 to 5 under "Show the next level" |
| Student | Levels 1 to 3 | 4 to 5 |
| Graduate | Levels 1 to 4 | 5 |
| Everything | All | Nothing |

Default comes from the tree's profile key `jet-tree-prof`: `new` gives Essentials, `student` gives Student, `research` gives Everything; absent gives Essentials. The module stores its own choice in `jet-mod-c` (section 11) and does not overwrite the tree's key.

**Rule that makes "a 14-year-old and a PhD both stay" true:** in every concept, including c13, the Hook and Intuition steps are level 1 or 2 and are never folded. The Maths step is at the concept's own level. Go deeper is level 4 or 5. So an Essentials learner can walk all 13 concepts through hook, intuition, engine and a simplified Try it, and a researcher sees everything open. Folded blocks are not removed: they show as a dashed row "Graduate: the matching equations. Show" (min height 56 px) that expands in place.

### 2.7 Progress and sync with the tree

- Read and write `localStorage['jet-tree-learned']`: a JSON array of concept id strings, for example `["a1","c1","c2"]`. This is the tree's own format (`JSON.stringify([...learned])`). **Always read, modify only this module's ids, write back the full array.** Never drop ids from other modules. Wrap all storage in try/catch with an in-memory fallback, like the tree.
- Listen for the `storage` event so ticks made in the tree in another tab appear here.
- A concept is ticked when the learner taps "Mark as learned", or automatically when they score at least 2 of 3 (or 3 of 4, 4 of 5) in Check yourself. Auto-tick shows a toast "c3 ticked off. Undo" for 6 s.
- After a tick: a nudge card slides in above the footer: "Next: Specific thrust & TSFC. Miles per gallon and power per kilo." with the Next button. This is the "nudge after each thing learned".

---

## 3. The first 30 seconds

First visit (`jet-mod-c.intro` not set, and no hash route): the **Hero**. Stage fills the viewport. Returning visitors land on module home with the stage in its docked size; a "Replay intro" link sits in the home header.

Timeline (reduced motion: no camera move, bar segments appear without growth animation, all text present at once):

| t | What happens |
|---|---|
| 0.0 s | Engine (CFM56-like preset, cruise) fades in on the night stage at three-quarter view, flow particles running, core glowing. 2D blueprint shows first if three.js is still loading. |
| 0.4 s | Line 1, centre low, 30/34 semibold: **"This engine burns about half a kilogram of fuel every second."** |
| 2.2 s | Line 2 replaces it: **"Where does all that energy go?"** The energy budget bar draws in under the engine, three segments growing from the left with mono numbers counting up: "29% pushes the aircraft", "15% left stirring the air behind", "56% heat out of the tail". Thin leader lines connect each segment to its place on the engine: the nacelle, the wake behind the nozzles, the hot core jet. |
| 5.0 s | A single slider appears above the bar, labelled **"Bypass ratio: how big the fan is"**, thumb pulsing once. Coach line: "Drag it. Make the fan bigger." Primary button, right: "Start lesson 1". Text link: "Skip intro". |
| on drag | The fan and nacelle grow or shrink live. The bypass jet slows (particles visibly slower, bluer wake). The "stirring the air" segment shrinks, "pushes the aircraft" grows, and a fourth readout appears: "Fuel per unit thrust: 18.9, falling to 16.2". (Model: `design()` with FPR on Auto, section 5.4.) |
| after first drag past BPR 9 | Insight card (serif italic first line): *"Rowing with a big oar."* "A big fan moves a lot of air gently. Less energy is left behind as wind. That one idea took fuel burn down by about 15% between the CFM56 and the LEAP." Button "Start lesson 1" becomes "See why: start lesson 1". |
| on drag below BPR 1 | Insight card: *"Frantic splashing with a spoon."* "Now it is a fighter engine: small, fierce, thirsty. Great thrust for its size, terrible fuel bill." |

The learner has learned a true, central idea (propulsive efficiency, why big fans win) before scrolling and before any term is defined. The hero must work with touch, mouse and keyboard (slider is a native `input[type=range]`, arrow keys work).

Acceptance: from a cold load on a mid laptop the first sentence is readable within 1.5 s and the slider is usable within 6 s, even if the CDN has not answered (the 2D engine responds to the slider too).

---

## 4. Visual system

### 4.1 Tokens

Copy the tree's `:root` block exactly (stage, ink, accent, sheet tokens, fonts, easings, timings, `--shadow-pop`), including the `prefers-color-scheme` block and the `html.theme-light` / `html.theme-dark` overrides. Same Google Fonts request (Inter Tight 400/500/600, Instrument Serif italic, JetBrains Mono 500). Reuse the tree's class names and CSS for shared components so the two pages are pixel-consistent: `.ib`, `.pill`, `.btn-p`, `.btn-o`, `.btn-os`, `.lnk`, `.slnk`, `.eyebrow`, `.h1x`, `.slabel`, `.seg`, `.lpill` + `.dots`, `.crow`, `.st`, `.chip`, `.anb`, `.hob`, `.note`, `.ro` (readout), `.ring`.

Additional tokens for this module (no new hues: these are stops of the existing temperature ramp plus neutrals):

```css
--cold:#3f9cff; --warm:#8fd0ff; --hot1:#ffd9a0; --hot2:#ff9a3c; --hot3:#ff4f00; --white-hot:#fff1d6;
--ok:#7fd1a8;        /* correct answers, healthy margin; used with a tick icon, never colour alone */
--warn:#ffb14a;      /* approaching a limit */
--bad:#ff6b5e;       /* over a limit, surge; always with an icon and a word */
--chart-grid: var(--s-line); --chart-ink: var(--s-ink-2);
```

On the light sheet use darker text variants for chart labels that carry the ramp colours: cold `#1f6fd1`, hot `#b93a00`, ok `#1d7a52`, bad `#b3261e`. Check 4.5:1 for all text.

Temperature ramp: the tree's six-stop ramp, `t = clamp((T_C - 15)/1585, 0, 1)`, linear in sRGB. One JS function `ramp(T_K)` returns a CSS colour; one 256 x 1 `DataTexture` for shaders. The T-s line, station chips, particles, heat view and 2D fallback all use it.

### 4.2 Type

As the tree: H1 28/32 (phone 24/28), H2 20/26, body 16/24 on the stage and 17/26 in lesson prose, small 14/20, eyebrow 14/16 uppercase 0.08em. Serif italic only for hooks and analogies (22/30 in the hook block, 19/26 elsewhere). JetBrains Mono for every number that comes from the model, with `tabular-nums`. **No text below 14 px anywhere, including chart ticks and station chips.**

Maths typesetting: no MathJax or KaTeX (size and CDN). Equations are HTML with a small `.eq` component: Inter Tight for words, an italic system serif (`"STIX Two Math","Cambria Math",Georgia,serif`) for symbols, `<sub>`/`<sup>`, and CSS fraction (`.frac` inline-flex column with a 1 px rule). Each equation sits in a `.eqrow`: the equation on the left, its plain-words meaning on the right (stacked on `phone`). Symbols are tappable: tapping `T₄` anywhere highlights station 4 on the engine and shows a tooltip "T₄: gas temperature leaving the combustor (turbine entry temperature)". Every symbol used is in one glossary object so tooltips are consistent.

### 4.3 Components specific to this module

| Component | Spec |
|---|---|
| **Station chip** | On-stage HTML label projected from 3D: 28 px mono station number in a circle (1.5 px `--ink-2` ring; active: filled `--accent`, `--on-accent` text), and on `wide`/`pane` a two-line readout to its side: `T 723 K` / `p 1,079 kPa` in mono 14/16. On `phone` only the numbered circles show; tapping one opens its readout as a bottom strip. Chips never overlap: a simple left-to-right collision pass pushes labels above or below alternately. |
| **Energy budget bar** | One horizontal bar, 20 px tall (phone 16), radius 6, three segments with 2 px gaps: thrust power (`--accent`), wake kinetic energy (`--cold` at 70%), heat out of the tail (`--hot2`, hatched with a 45 degree 1 px pattern so it is not colour-only). Above each segment: mono value in % and, on `wide`, kW per kN of thrust. Under the bar a one-line caption that changes with state, e.g. "Of every 100 units of fuel energy, 29 push the aircraft." Segments animate with a 250 ms ease; under reduced motion they jump. When static (V0 = 0) the thrust segment is empty and the caption reads "Standing still, no power reaches the aircraft at all: thrust times zero speed is zero. All the useful energy is in the wind." (surprise 5). |
| **Slider** | Native range input, custom track 6 px, 28 px thumb (44 px hit area), value in mono at the right, unit after it, label at left. Under the track: tick marks for real engines ("CFM56", "LEAP", "GTF", "F135") that snap within 2% and show the name. A small "reset" icon appears when moved off the preset. Keyboard: arrows = 1 step, Shift+arrows = 10 steps, Home/End. `aria-valuetext` gives value with unit. |
| **Predict card** | A question with 2 to 4 large option buttons (min 48 px). After a tap: the chosen option locks, the visual plays the answer, and a line says "You said up. It goes down, and here is why:" No scoring; these are not the quiz. |
| **Wait-what card** | Left border 3 px `--accent`, eyebrow "WAIT, WHAT?" with a small spark icon, serif italic headline, then body. Used only for the six surprises. |
| **Worked example** | A numbered list. Each line: words on the left, numbers on the right in mono, the result in bold. A toggle "Use my engine's numbers" swaps the preset numbers for the learner's current stage state (computed live from `CYC`). |
| **Quiz item** | Question, 3 or 4 options as full-width buttons. On choose: correct gets a tick icon and `--ok` border; a wrong choice gets a cross icon and `--bad` border, and its specific explanation appears under it ("Not quite: ..."). The learner may try again; the correct answer is revealed only after a correct pick or "Show answer". Score counts first attempts. |
| **Instrument card** | Charts on the sheet sit on `--surface` with 1 px `--s-line`, radius 16, padding 16. Charts in the Lab sit directly on the stage with `--ink` axes. All charts are inline SVG generated by JS, with `role="img"` and an `aria-label` sentence that states the current reading ("T-s diagram. Peak temperature 1,430 K at station 4. Net work area 38% of heat added."). |
| **Preset chips** | "CFM56-7B-like", "LEAP-1A-like", "GE90-115B-like", "PW1100G-like (geared)", "Trent XWB-like", "F135-like (mixed)". Always suffixed "-like"; the tooltip says "A simplified model with published about-values. Not manufacturer data." |

### 4.4 Motion

Purposeful only: values tween 250 ms; geometry morph follows the slider with no lag (rebuild per animation frame at most); camera moves 900 ms `--ease-io`; sheet transitions as the tree. Particle flow speed encodes real velocity. Under `prefers-reduced-motion` (or `#rm`): no camera flights (cut), no particle motion (static dashed streamlines whose dash length encodes speed), no auto-playing transients (the transient is a scrubber the learner drags), bar and chart changes are instant.

### 4.5 Iconography

Inline SVG, 24 px grid, 1.75 px stroke, `currentColor`, as the tree. No emoji anywhere. New icons needed: thrust-lever, flask (lab), magnifier-with-pulse (detective), route (mission), spark (wait-what), lock-dot, sun, moon, reset, play, pause, scrub.

---

## 5. The cycle model `CYC` (runs in the browser, pure functions, no DOM)

One module, about 350 lines of JS, with no dependencies. It must also run under Node for tests. All functions are synchronous and take well under 1 ms (design) or 3 ms (off-design), so they run on every slider `input` event.

### 5.1 Station numbering (ARP 755, shown to the learner)

| Station | Where | Chip shows |
|---|---|---|
| 0 | Free stream, far ahead | T, p (static), V0 |
| 2 | Fan face | Tt, pt, V about |
| 13 | Fan exit, bypass side | Tt, pt |
| 25 | Core compressor (HPC) entry, after fan root and booster. Chip label "21→25"; 21 is the fan root exit, folded into the booster here | Tt, pt |
| 3 | HPC exit | Tt, pt |
| 4 | Combustor exit, turbine entry (TET). A level 4 note explains T4 versus T41 (rotor inlet, after NGV cooling air) | Tt, pt |
| 45 | Between HP and LP turbines. This is where "EGT" is taken in this model | Tt, pt |
| 5 | LP turbine exit | Tt, pt |
| 9 | Core nozzle exit | T, p (static), V9 |
| 19 | Bypass nozzle exit | T, p (static), V19 |

Tt and pt are total (stagnation) values, introduced in one line the first time: "Total temperature: what a thermometer reads if you bring the flow to rest on it."

"Velocity at every station" inside the engine: the cycle does not fix internal areas, so internal velocities use typical axial Mach numbers and are labelled "about": M2 = 0.60, M13 = 0.45, M25 = 0.45, M3 = 0.28, M4 = 0.12, M45 = 0.40, M5 = 0.45. `V = M * sqrt(gamma R Ts)`, `Ts = Tt / (1 + (gamma-1)/2 M^2)`. V0, V9, V19 are computed exactly. Particle speed on the stage uses these.

### 5.2 Gas properties and constants

Two gas models, chosen by a "Fluid" switch (default Real):

- **Real (two-gas)**: the Saravanamuttoo convention, so the learner can check against the textbook. Air (cold side): `cpa = 1004.5 J/kg K`, `ga = 1.4`. Combustion gas (station 4 onwards): `cpg = 1148`, `gg = 1.333`. `R = 287.05` for both.
- **Textbook ideal**: `cp = 1004.5`, `gamma = 1.4` everywhere, fuel mass ignored in mass flows, nozzles fully expanded to ambient. Used in c2 so the closed-form Brayton result is reproduced exactly.

Fuel lower heating value `LHV = 43.1 MJ/kg` (Jet A-1, about). `g = 9.80665`.

Atmosphere (ISA plus a temperature offset `dT`): below 11,000 m `T = 288.15 - 0.0065 h`, `p = 101325 (T/288.15)^5.25588`; above, `T = 216.65`, `p = 22632.06 exp(-(h - 11000)/6341.62)`. Then `T += dT`.

### 5.3 Inputs

```
flight:   M (0 to 0.9; to 1.6 for the F135-like preset), h (0 to 13,000 m), dT (-30 to +35 K)
cycle:    BPR (0 to 15), FPR (1.15 to 4.8), LPR (pressure ratio from 2 to 25: fan root + booster),
          OPR (5 to 60), T4 (1,100 to 2,100 K), W (total air mass flow, kg/s; sets size)
losses:   pi_i 0.99, ep_f 0.90, ep_b 0.90, ep_c 0.90, ep_ht 0.89, ep_lt 0.90   (polytropic efficiencies)
          pi_b 0.955 (combustor pressure ratio), eta_b 0.995, eta_m 0.99 (each shaft),
          pi_byp 0.985 (bypass duct), pi_jp 0.99 (jet pipe), cool 0.0 (cooling air fraction of core flow)
switches: ideal (all losses to 1, cool 0), fluid (real | textbook), nozzle (separate | mixed)
```

`LPR` is not a slider for beginners: it follows `LPR = clamp(1.4 * FPR, 1.2, OPR/8)` unless a preset sets it. It is exposed at level 4.

### 5.4 Design-point equations (`CYC.design(inp)`)

Write `ea = (ga-1)/ga`, `eg = (gg-1)/gg`. All per unit core mass flow unless multiplied by `mc = W/(1+BPR)`.

1. Free stream: `T0, p0 = isa(h, dT)`, `a0 = sqrt(ga R T0)`, `V0 = M a0`.
2. Intake (ram): `T2 = T0 (1 + 0.2 M^2)`, `p2 = p0 pi_i (1 + 0.2 M^2)^3.5`. (Use `pi_i = 1` when M < 0.3 in off-design: bellmouth.)
3. Fan, bypass side: `p13 = p2 FPR`, `T13 = T2 FPR^(ea/ep_f)`.
4. Fan root and booster: `p25 = p2 LPR`, `T25 = T2 LPR^(ea/ep_b)`.
5. HP compressor: `HPR = OPR/LPR`, `p3 = p25 HPR`, `T3 = T25 HPR^(ea/ep_c)`.
6. Combustor: `p4 = p3 pi_b`; fuel-air ratio from an energy balance `f = (cpg T4 - cpa T3) / (eta_b LHV - cpg T4)`.
7. Cooling: a fraction `cool` of core air leaves at station 3, skips the combustor and the HP turbine, and rejoins at 45. Flow through combustor and HPT per unit core flow: `m4 = (1 - cool)(1 + f)`.
8. HP turbine drives the HPC: `T45a = T4 - cpa (T3 - T25) / (eta_m m4 cpg)`; `p45 = p4 (T45a/T4)^(1/(eg ep_ht))`.
9. Mix the cooling air back in: `m45 = m4 + cool`; `T45 = (m4 cpg T45a + cool cpa T3) / (m4 cpg + cool cpa)` (pressure unchanged).
10. LP turbine drives the whole fan and the booster: `T5 = T45 - [BPR cpa (T13 - T2) + cpa (T25 - T2)] / (eta_m m45 cpg)`; `p5 = p45 (T5/T45)^(1/(eg ep_lt))`.
11. Nozzles (convergent, each checked for choking). For inlet total `pt, Tt`, gas `cp, g`, ambient `p0`:
    - critical ratio `rc = ((g+1)/2)^(g/(g-1))` (1.893 for air, 1.852 for hot gas);
    - if `pt/p0 >= rc`: **choked**: `Ts = 2 Tt/(g+1)`, `ps = pt/rc`, `V = sqrt(g R Ts)` (Mach 1 at the exit);
    - else: `ps = p0`, `Ts = Tt (p0/pt)^((g-1)/g)`, `V = sqrt(2 cp (Tt - Ts))`;
    - `rho = ps/(R Ts)`; area per unit flow `1/(rho V)`; effective velocity `Veff = V + (ps - p0)/(rho V)`.
    - Core nozzle uses `pt = p5 pi_jp, Tt = T5, cpg, gg`; bypass nozzle uses `pt = p13 pi_byp, Tt = T13, cpa, ga`.
12. Thrust per unit core flow: `Fs = m45 V9 + BPR V19 - (1 + BPR) V0 + (ps9 - p0) m45/(rho9 V9) + (ps19 - p0) BPR/(rho19 V19)`. The page always shows the three named parts: **momentum out**, **pressure term**, **ram drag** `(1+BPR) V0`.
13. Figures of merit: specific thrust `sp = Fs/(1+BPR)` (N s/kg); `TSFC = (1 - cool) f / Fs` (kg/N s, shown as mg/N s and lb/lbf h; 1 lb/lbf h = 28.33 mg/N s).
14. Efficiencies (using effective velocities so they stay consistent when nozzles choke):
    - jet power gain `dKE = 0.5 m45 Veff9^2 + 0.5 BPR Veff19^2 - 0.5 (1+BPR) V0^2`;
    - fuel power `Qf = (1 - cool) f LHV`;
    - thermal `eth = dKE/Qf`; propulsive `eprop = Fs V0/dKE`; overall `eo = Fs V0/Qf = V0/(TSFC LHV)`.
15. **Energy budget** (three shares that always sum to 1): `thrustP = Fs V0/Qf`; `wakeKE = (dKE - Fs V0)/Qf`; `heat = 1 - dKE/Qf`. Label for the third: "heat (and a little unused pressure) out of the tail".
16. Size: with `W` given, `mc = W/(1+BPR)`; `F = Fs mc`; `Wf = (1-cool) f mc`; `A9 = m45 mc/(rho9 V9)`; `A19 = BPR mc/(rho19 V19)`; fan diameter about `Dfan = sqrt(4 W_corr/(pi * 0.69 * 240))` with `W_corr = W sqrt(T2/288.15)/(p2/101325)` at the sizing point (240 kg/s m2 is about the maximum corrected flow per annulus area at fan-face Mach 0.6 to 0.65; 0.69 allows for hub radius ratio 0.3 and tip clearance). Label "about".
17. Fan thrust share: `(BPR Veff19 - BPR V0)/Fs`.

**Mixed nozzle** (preset F135-like, and a level 4 toggle): replace steps 11 to 12. Mix at constant momentum-free enthalpy: `Tt6 = (m45 cpg T5 + BPR cpa T13)/(m45 cpg + BPR cpa)`, mixed gas `cpm = (m45 cpg + BPR cpa)/(m45 + BPR)`, `gm = cpm/(cpm - R)`, `pt6 = 0.98 (m45 p5 + BPR p13 pi_byp)/(m45 + BPR)`, then one nozzle (fully expanded convergent-divergent for the F135-like preset: `V = sqrt(2 cpm Tt6 (1 - (p0/pt6)^((gm-1)/gm)))`). Show a warning chip "Mixer mismatch" when `p13 pi_byp / p5` is outside 0.85 to 1.15, with the one-line reason: "The two streams must meet at nearly the same pressure, or one will push back into the other." No afterburner is modelled; say so in the F135-like tooltip.

**FPR Auto** (default on in Design mode and in the hero): choose FPR by golden-section search in [1.15, min(4.8, OPR/4)] to minimise TSFC, discarding invalid points. A small "Auto" lock beside the FPR slider; moving the slider turns Auto off. A level 3 note explains the result: the optimum puts `Veff19/Veff9` close to the product of fan and LP turbine efficiencies, about 0.8.

**Invalid states** (never NaN on screen; each is a teaching moment):

| Condition | Stage shows | Message |
|---|---|---|
| `p5 pi_jp <= 1.02 p0` or `T5 <= T13` | LP turbine flashes amber, core jet fades | "The core has run out of energy. The turbine cannot drive a fan this big at this turbine temperature. Raise TET or pressure ratio, or shrink the fan." |
| `f <= 0` (T4 below T3) | Combustor dark | "The air is already hotter than your turbine temperature after compression. There is no room to add fuel." |
| `T3 > 1,000 K` | Amber ring at station 3 | "Compressor exit is above about 1,000 K. Real discs and blades at the back of the compressor run out of strength here. This is why pressure ratio cannot rise for ever." |
| `Fs <= 0` | Thrust arrow reverses | "Ram drag now exceeds what the jets give back. The engine is a brake." |

### 5.5 Off-design matching (`CYC.offDesign(d, M, h, T4, opts)`)

Used by Fly mode (throttle, altitude, speed, hot day), ratings (c8), mission (c9) and gas path analysis (c11). It is the classic "choked turbines" matching method (Cumpsty ch. 12; Mattingly ch. 8), with constant polytropic efficiencies. It needs no component maps, yet reproduces the real behaviour: running lines, bypass ratio rising at part power, thrust lapse and flat rating.

Frozen at the design point `d`: nozzle areas `A9`, `A19`; turbine flow capacities `K4 = m4 mc sqrt(T4)/p4` and `K45 = m45 mc sqrt(T45)/p45`; the booster-to-fan work split `kB = (T25 - T2)/(T13 - T2)`; all efficiencies and loss factors.

Unknowns: fan pressure ratio `FPR` (outer loop) with two inner solves. Algorithm, for a trial FPR:

1. `T13 = T2 FPR^(ea/ep_f)`, `p13 = p2 FPR`. Booster follows the fan (same shaft): `T25 = T2 + kB (T13 - T2)`, `p25 = p2 (T25/T2)^(ep_b/ea)`.
2. HP spool (iterate fuel-air ratio `f` 4 times from 0.025). Solve for HP turbine pressure ratio `piH` by bisection in [0.05, 0.9] so that the two choked turbine throats are both satisfied:
   - `T45a = T4 piH^(eg ep_ht)`; work balance gives `T3 = T25 + eta_m m4 cpg (T4 - T45a)/cpa`;
   - mixed `T45` as in step 9;
   - residual `(m45/m4) sqrt(T45/T4)/piH - K45/K4 = 0`.
3. `HPR = (T3/T25)^(ep_c/ea)`, `p3 = p25 HPR`, `p4 = p3 pi_b`, `p45 = p4 piH`.
4. **Flow compatibility**: core flow is whatever the choked HP turbine throat passes: `mc = K4 p4/(m4 sqrt(T4))`.
5. Bypass flow is whatever the bypass nozzle passes at this pressure: `mb = rho19 V19 A19` (choked or not, from the nozzle routine).
6. LP turbine: solve its pressure ratio `piL` by bisection in [0.02, 0.999] so the core nozzle passes the core flow: `T5 = T45 piL^(eg ep_lt)`, `p5 = p45 piL`, residual `rho9 V9 A9 - m45 mc = 0` (treat `p5 pi_jp <= 1.0005 p0` as residual negative).
7. **Work compatibility** on the LP shaft, the outer residual: `m45 mc cpg eta_m (T45 - T5) - [mb cpa (T13 - T2) + mc cpa (T25 - T2)] = 0`. Bisection on FPR in [1.01, 2.4] (to 5.0 for the F135-like preset), 50 iterations.

Outputs: all station values, `F = m45 mc V9 + mb V19 - (mc + mb) V0 + (ps9 - p0) A9 + (ps19 - p0) A19`, `Wf`, TSFC, actual `BPR = mb/mc`, `W`, `OPR`, choke flags, the budget shares, and:

- relative spool speeds (about): `N1 = sqrt((T13 - T2)/(T13 - T2)_d)`, `N2 = sqrt((T3 - T25)/(T3 - T25)_d)` (work proportional to speed squared at a fixed work coefficient); shown as % of a reference (5,175 rpm and 14,460 rpm are 100% N1 and N2 for the CFM56-7B, about);
- corrected flows `Wc2 = W sqrt(T2/288.15)/(p2/101325)`, `Wc25` likewise, for the maps.

Health modifiers for c11 (`opts.mod`): additive deltas on `ep_f, ep_b, ep_c, ep_ht, ep_lt` and relative deltas on `K4`, `K45`.

**Throttle** (Fly mode): the lever sets T4 between `T4_idle = 0.62 T4_max` and `T4_max`, where `T4_max` comes from the active rating (c8): take-off, climb or cruise. `CYC.rate(d, M, h, dT, rating)` returns the T4 that gives the rated thrust or hits the T4 or EGT limit, whichever comes first (bisection on T4).

Simplifications to state honestly in a level 4 "What this model leaves out" note: constant component efficiencies off-design (real maps lose efficiency away from design), no bleed or power offtake by default, no Reynolds effects at altitude, no variable geometry, two spools only (the Trent-like preset is run as two spools and says so), constant gas properties in each half.

### 5.6 Presets

All design points are at **Mach 0.80, 10,668 m (35,000 ft), ISA, maximum climb** ("top of climb"), which is where civil turbofans are sized (c9 explains why). Values are published about-values, tuned only in efficiencies and cooling.

| Preset | BPR | FPR | LPR | OPR | T4 (K) | W (kg/s) | cool | ep_f, ep_b, ep_c, ep_ht, ep_lt | Nozzle |
|---|---|---|---|---|---|---|---|---|---|
| CFM56-7B-like | 5.3 | 1.65 | 2.3 | 30 | 1,430 | 150 | 0.07 | 0.90, 0.90, 0.905, 0.90, 0.90 | separate |
| LEAP-1A-like | 10.5 | 1.50 | 2.6 | 42 | 1,620 | 205 | 0.12 | 0.92, 0.90, 0.915, 0.905, 0.915 | separate |
| PW1100G-like (geared) | 12.2 | 1.42 | 3.0 | 42 | 1,600 | 215 | 0.12 | 0.93, 0.90, 0.91, 0.90, 0.92 | separate |
| GE90-115B-like | 8.4 | 1.58 | 2.0 | 40 | 1,580 | 560 | 0.12 | 0.92, 0.90, 0.91, 0.90, 0.905 | separate |
| Trent XWB-like | 9.3 | 1.52 | 2.4 | 48 | 1,650 | 440 | 0.13 | 0.92, 0.90, 0.915, 0.905, 0.915 | separate |
| F135-like (dry) | 0.57 | Auto, capped 4.7 | = FPR | 28 | 2,000 | 60 at M 0.8, 10,668 m | 0.18 | 0.88, 0.88, 0.89, 0.89, 0.90 | mixed |

Real-engine facts shown beside presets (all "about", with a source line in Go deeper): CFM56-7B27 take-off thrust 121 kN, bypass ratio 5.1, fan 1.55 m; LEAP-1A 107 to 143 kN, bypass ratio about 11, overall pressure ratio about 40 (up to about 50 at top of climb), fan 1.98 m, about 15% lower fuel burn than the CFM56 it replaced; PW1100G-JM bypass ratio about 12.5, fan 2.06 m, a 3:1 gearbox between fan and LP turbine; GE90-115B 513 kN certified, fan 3.25 m, bypass ratio about 9; Trent XWB-84 375 kN, bypass ratio about 9.6, overall pressure ratio about 50, three spools; F135 about 128 kN dry and 191 kN with afterburner, bypass ratio about 0.57, overall pressure ratio about 28; XA100 (three-stream adaptive demonstrator): GE's stated goals about 25% better fuel efficiency and about 10% more thrust than the engine it would replace.

### 5.7 Validation cases (the builder's unit tests; `CYC.selfTest()` and `#selftest`)

**A. Design point, CFM56-7B-like preset.** Expected (tolerance 0.5% on each, or 1 K on temperatures):

| Quantity | Expected |
|---|---|
| T2, T13, T25, T3 | 247, 289, 322, 723 K |
| T45, T5 | 1,036, 776 K |
| p2, p13, p25, p3, p45, p5 | 36.0, 59.4, 82.8, 1,079, 268, 74.2 kPa |
| f | 0.0222 |
| V0, V19, V9 | 237, 311, 505 m/s; both nozzles choked |
| Specific thrust | 173.6 N s/kg |
| TSFC | 18.87 mg/N s (0.666 lb/lbf h) |
| eth, eprop, eo | 0.438, 0.666, 0.292 |
| Budget: thrust, wake, heat | 0.292, 0.146, 0.562 |
| F, Wf, A9, A19 | 26.0 kN, 0.491 kg/s, 0.232 m2, 0.908 m2 |
| Thrust parts | momentum out about 51.5 kN, pressure term about 10.0 kN, ram drag about 35.6 kN |
| Fan share of net thrust | 0.60 |

**B. Design point, LEAP-1A-like preset.** Specific thrust 124.1 N s/kg; TSFC 15.93 mg/N s (0.562 lb/lbf h); eth 0.462, eprop 0.748, eo 0.346; T3 797 K, T45 1,128 K, T5 752 K; F 25.4 kN; fan share 0.75. **Cross-check the page must state:** TSFC is 15.6% lower than case A, in line with the published "about 15%".

**C. Off-design consistency.** `offDesign(d, 0.8, 10668, T4_d)` returns the design point: F, Wf, BPR, FPR, OPR within 0.2%.

**D. CFM56-7B-like run to sea-level static, ISA** (same frozen engine as A):

| T4 (K) | F (kN) | BPR | W (kg/s) | OPR | TSFC (mg/N s) | T45 (K) | Core, bypass nozzle |
|---|---|---|---|---|---|---|---|
| 1,500 | 104.5 | 5.74 | 347 | 23.6 | 10.41 | 1,089 | unchoked, unchoked |
| 1,600 | 122.2 | 5.43 | 372 | 27.5 | 10.86 | 1,160 | choked, unchoked |
| 1,700 | 141.1 | 5.12 | 396 | 31.7 | 11.34 | 1,232 | choked, unchoked |

Tolerance 1%. Real-engine check to print in the test log: the CFM56-7B27 gives about 121 kN at take-off with about 355 kg/s, bypass ratio 5.1 and TSFC about 10.8 mg/N s (0.38 lb/lbf h). The model at T4 = 1,600 K is within 5% on all four.

**E. Part throttle at cruise, CFM56-7B-like:** T4 1,330 K gives F 20.9 kN, BPR 5.77, TSFC 18.78; T4 1,230 K gives 16.4 kN, 6.31, 18.89; T4 1,130 K gives 12.4 kN, 6.95, 19.34 with the core nozzle now unchoked. (The TSFC "bucket": best a little below full power.)

**F. Flat rating, CFM56-7B-like, sea-level static, thrust held at 122.2 kN:** required T4 at outside air temperature 0, 15, 30, 40, 50 degrees C is 1,518, 1,600, 1,681, 1,736, 1,790 K; T45 is 1,101, 1,160, 1,219, 1,259, 1,298 K. About 5.4 K of T4 and 3.9 K of EGT per degree of outside air.

**G. Thrust lapse at fixed T4 = 1,430 K, CFM56-7B-like:** (h m, M): (0, 0) 92.7 kN; (0, 0.25) 70.6; (3,000, 0.45) 49.5; (6,000, 0.60) 38.0; (9,000, 0.75) 29.6; (10,668, 0.80) 26.0; (12,000, 0.80) 21.7. TSFC rises from 10.15 to 18.87 mg/N s along the same list.

**H. LEAP-1A-like run to sea-level static ISA at T4 = 1,750 K:** F 122.8 kN, BPR 10.79, W 473 kg/s, OPR 35.0, TSFC 7.93 mg/N s, both nozzles unchoked.

**I. Textbook ideal check.** Fluid = textbook, ideal = on, BPR 0, M 0.8, 10,668 m, OPR 30, T4 1,500 K: `eth` must equal `1 - 1/(1.128 * 30^0.2857) = 0.665` within 0.5%. With OPR 10, 20, 40, 50: 0.541, 0.623, 0.691, 0.710.

**J. Fixed-BPR turbine temperature sweep** (CFM56-7B-like inputs but cool 0.10, ep_c 0.90, ep_ht 0.89, OPR 29, FPR 1.65 fixed, used by surprise 1): T4 1,300, 1,450, 1,600, 1,800 K gives TSFC 18.73, 19.05, 20.11, 21.86 mg/N s; eth 0.386, 0.430, 0.451, 0.463; eprop 0.761, 0.673, 0.606, 0.544. Thermal efficiency rises, fuel burn per unit thrust gets worse.

**K. Parametric sweep with FPR Auto** (M 0.8, 10,668 m, OPR 35, cool 0.08, default efficiencies), T4 = 1,600 K: BPR 5, 8, 11, 15 gives TSFC 18.33, 16.93, 16.24, 15.79 mg/N s and specific thrust 218, 157, 123, 95 N s/kg; optimum FPR 2.30, 1.82, 1.59, 1.42. Tolerance 1.5% (search resolution).

**L. Influence coefficients** at the CFM56-7B-like cruise point, holding N1 constant (bisect T4 until N1 matches baseline). Change per 1 point loss of polytropic efficiency, or 1% gain of flow capacity. Tolerance 10% or 0.05 absolute:

| Fault | dEGT (T45), K | dWf, % | dN2, % | dT3, K | dp3, % |
|---|---|---|---|---|---|
| Fan efficiency -1 pt | -2.1 | -0.56 | -0.11 | -0.9 | -0.38 |
| Booster efficiency -1 pt | +3.6 | +0.01 | +0.18 | +1.5 | -0.28 |
| HPC efficiency -1 pt | +11.1 | +0.04 | +0.56 | +4.5 | -0.87 |
| HPT efficiency -1 pt | +8.9 | +0.02 | -0.25 | -2.0 | -0.87 |
| LPT efficiency -1 pt | +5.6 | +1.48 | +0.28 | +2.3 | +1.01 |
| HPT capacity +1% | +2.1 | 0.00 | -0.36 | -2.9 | -1.26 |
| LPT capacity +1% | -2.0 | +1.01 | +0.36 | +2.9 | +1.29 |

(A fan efficiency loss at fixed N1 also loses about 1.05% thrust, which is why the fuel flow goes down, not up. The detective game uses this honestly: see 7.5.)

`CYC.selfTest()` returns `{passed, failed, results[]}` and logs a table. `#selftest` shows the table in a plain overlay. A Node script `exercises/solutions/check_page_model.mjs` is not required; instead the Python solution (section 12) must print the same case A, B and D numbers, so page and notebook agree.

---

## 6. The stage: the living engine

### 6.1 Libraries and loading

three.js r147 from jsDelivr, same files and same loading rules as the tree: `build/three.min.js`, `examples/js/controls/OrbitControls.js`, and (tier high and medium only) `RoomEnvironment`, `CopyShader`, `LuminosityHighPassShader`, `EffectComposer`, `RenderPass`, `ShaderPass`, `UnrealBloomPass`. Scripts `defer`; if `window.THREE` is missing 6 s after `DOMContentLoaded`, or WebGL context creation or shader compile fails, stay on the 2D engine (section 10.1) and show a 14 px note "Showing the flat view (3D is not available here)". All geometry, layout and picking code must run without a WebGL renderer (same architecture rule as the tree) so `#proof` and Node tests work.

### 6.2 The parametric engine

**Decision: build a new, lighter, parametric engine instead of reusing the tree's fixed profile table.** The tree's engine is a fixed CFM-like sculpture. Here the geometry must morph with bypass ratio and pressure ratio, so it is generated from the cycle, and kept under 150k triangles.

Axis: x downstream, engine centreline on x. Unit: 1 = core reference radius. A function `profile(state)` returns hub and tip radius at each station, from the cycle:

- Flow areas from continuity at the sizing point: `A = W_station sqrt(Tt)/(pt * MFP(M))` using the typical Mach numbers of 5.1; normalised so the HPC entry tip radius is 1.0 for the CFM56-7B-like preset. So a higher BPR visibly grows the fan and bypass duct; a higher OPR visibly shrinks the back of the compressor and lengthens it.
- HPC length: `0.22 * stages`, `stages = ceil(ln(HPR)/ln(1.33))` (about 9 for HPR 13, drawn as that many rotor-stator pairs). Booster stages `ceil(ln(LPR/FPR^0.8)/ln(1.25))`, min 0. HPT stages 1 if HPR < 12 else 2. LPT stages `clamp(round(2 + BPR/2.2), 2, 7)` (and 3 for the geared preset, with a small gearbox ring drawn behind the fan).
- Fan: 18 to 24 wide-chord blades, tip radius from A2 with hub ratio 0.30. Nacelle outer line 1.12 times the fan tip, with a rounded lip.
- Separate nozzles: bypass nozzle ends at 55% of engine length, core cowl and plug behind it. Mixed preset: full-length duct, mixer lobes (simple 12-lobe sinusoid), one nozzle.

Construction: lathe shells from the profile (64 angular segments; 48 on tier low), with the near upper quarter cut away (a 100 degree wedge removed) so the gas path is visible from the default camera; cut faces painted with the temperature ramp colour of the local gas when heat view is on, warm grey `#8d8780` when off. Blade rows are `InstancedMesh` of one twisted, tapered plate per row (not NACA lofts: cheaper, reads the same at this scale). Rotors on the LP spool tinted slightly blue-grey, on the HP spool slightly warm, so the two spools read at a glance; both spin at rates proportional to N1 and N2 (visual rate capped at 2 rev/s for N1; HP 2.8 times that).

Morphing: on any change to BPR, OPR, FPR or preset, recompute the profile and rebuild lathe geometries and instance matrices inside one animation frame (budget 12 ms; skip the cut-face repaint during drag and do it on `change`). Tween between presets over 600 ms by interpolating the profile arrays.

Materials: metal `MeshStandardMaterial` warm greys (`#b8b2a8` casings, `#8d8780` discs and shafts, roughness 0.45, metalness 0.9) with the room environment map; nacelle outer in satin white-grey at 35% opacity (a "glass nacelle") so the fan is always visible. No shadows. Bloom on tier high and medium picks up the combustor and the core jet.

### 6.3 Flow, heat and the jets

- **Particles**: one `Points` cloud (high 2,400; medium 1,400; low 700), advected along precomputed streamlines through the bypass and core paths, wrapping from far ahead of the intake to 4 engine lengths behind. Colour = `ramp(Tlocal)`. Speed = local velocity (5.1), scaled so cruise V0 crosses the screen in about 2.5 s. Size 3 px, additive blending.
- **Combustor glow**: emissive intensity and colour follow T4 on the ramp (1,100 K dull orange, 2,000 K white-hot).
- **Jets**: two translucent cones behind the nozzles; length proportional to `Veff - V0` (the wake speed left behind), colour by static exit temperature. This makes the wake-energy idea visible: a long fast jet is wasted energy. When a nozzle chokes, a small diamond pattern (two or three bright bands) appears in that jet with a chip "choked: Mach 1 at the exit".
- **Heat view** (toggle, default on): gas path cut faces and a soft inner glow coloured by the ramp. Off: neutral metal, for the learner who wants to see parts.
- **Arrows** (toggle "Forces", default on in c1 only): three arrows on the centreline, lengths proportional to kN: orange forward "momentum out + pressure term", cold blue backward "ram drag", and the white net thrust arrow.
- **Stream tubes** (c1 and c3 scenes): a faint capture stream tube ahead of the intake whose diameter shows how much air is swallowed (it narrows as flight speed rises, widens when static).

### 6.4 Station chips and picking

Ten chips (section 5.1) at fixed x positions from the profile, projected to screen each frame, drawn as HTML over the canvas. Hover or focus a chip: its station ring lights on the engine, the matching point on the T-s diagram pulses, and the readout expands to show T, p, V and one plain line ("Station 3: the air is now 30 times ambient pressure and hot enough to melt lead, before any fuel is burned."). Click: pin it (pinned chip is `--accent`); the concept's "In the engine" step can pin chips by itself. Keyboard: chips are buttons in station order; Left/Right arrows move between them.

Readout formats: temperature in K with a toggle for degrees C in settings (default K, with "about 450 degrees C" in the plain line); pressure in kPa (bar at level 1 copy: "10.8 bar"); velocity in m/s.

### 6.5 Camera and scenes

OrbitControls with damping, zoom limits, pan off. Double-click or the "reset view" icon returns to the scene pose. Each concept step can set a **scene**: `{pose, overlays, pinned, controls, mode}`. Scenes (poses fitted to the safe rectangle like the tree, using `setViewOffset`):

| Scene | Pose | Overlays |
|---|---|---|
| `hero`, `home` | three-quarter front-left, az 35, el 12 | particles, heat, budget bar |
| `thrust` (c1) | side-on, wide enough to see the wake | force arrows, capture tube, jets, chips 0, 9, 19 |
| `cycle` (c2, c5) | side-on cutaway | all chips, heat view |
| `budget` (c3, c4) | three-quarter rear, looking at the jets | jets, budget bar leaders |
| `design` (c6, c12) | three-quarter front | all chips, morphing emphasis (ghost outline of the preset stays behind as you change it) |
| `matching` (c7, c10, c11) | cutaway zoomed on the core, spools tinted | chips 25, 3, 4, 45, 5; throat rings at 4, 45 and both nozzles glow white when choked |
| `flight` (c8, c9) | engine small at left, with a thin altitude ribbon and horizon line behind | chips 0, 2; ambient readout |
| `adaptive` (c13) | side-on, third stream duct appears | three stream colours by temperature |

### 6.6 The control desk

A strip of controls on the stage. In docked (lesson) mode it shows only the controls the current step declares (never more than 3). In the Lab it shows all, grouped:

- **Mode** segmented control: `Design` (sliders define a new engine at its design point) | `Fly` (the engine is frozen; you fly it). Switching to Fly freezes the current design; a line says "Frozen. From here the hardware cannot change, only the throttle and the weather."
- Design group: BPR (0 to 15, step 0.1), OPR (5 to 60, step 0.5), TET (1,100 to 2,100 K, step 10), FPR (1.15 to 4.8, with Auto lock), preset chips, "Ideal / Real" switch, and at level 3+ an "Efficiencies" disclosure with the six polytropic efficiencies, combustor loss and cooling fraction.
- Fly group: throttle lever (the tree's vertical lever component on `wide`/`pane`; a horizontal slider on `phone`), altitude (0 to 13,000 m, with ft shown too), Mach (0 to 0.9), outside temperature offset (ISA -30 to +35), rating chips (Take-off, Climb, Cruise, Idle).
- Always: heat view toggle, forces toggle, reset.

Headline readouts (the `.ro` component, mono): **Thrust** (kN), **TSFC** (mg/N s, with lb/lbf h on hover), **Specific thrust** (N s/kg), **Overall efficiency** (%). In Fly mode add N1, N2, EGT with a margin bar to redline.

On `phone` the desk is a bottom drawer on the stage band: one slider at a time with a chip row to choose which (BPR, OPR, TET, ...). In the Lab on `phone`, the engine takes the top 40%, an instrument tab the middle, and the drawer the bottom.

### 6.7 Performance

Tiers and the adaptive step-down exactly as the tree (high, medium, low; frame-time watchdog; never step up). Budgets: triangles 150k / 100k / 60k; draw calls at most 45; device pixel ratio cap 2.0 / 1.5 / 1.25. Render loop stops when the tab is hidden, when the Lab is closed and the stage band is scrolled under on `phone`, and renders on demand under reduced motion. No per-frame allocations. The cycle model runs only on input events, not per frame.

Preset note: only the CFM56-7B-like and LEAP-1A-like presets have exact expected values (cases A to H). For the other four the builder must confirm a valid cycle and these ranges at the design point, adjusting only T4 or `cool` if needed: PW1100G-like TSFC 15.0 to 15.8 mg/N s; GE90-115B-like 16.3 to 17.3; Trent XWB-like 15.2 to 16.2; F135-like (dry, mixed) specific thrust 550 to 750 N s/kg and TSFC 23 to 30 mg/N s.

---

## 7. Instruments

Five instruments. Each exists in two sizes: an **inline card** inside the lessons that use it (with only the relevant controls), and a **Lab tab** at full size. Lab tabs: `Engine` · `T-s` · `Trade-offs` · `Map` · `Mission` · `Detective`. On `wide` the Lab shows the engine left and the tab right (50/50); on `pane` engine top 40%; on `phone` as 6.6.

### 7.1 Live T-s diagram (and p-v)

Purpose: the cycle as a picture, drawn from the same numbers as the engine.

- Axes: x = specific entropy relative to station 0, `s - s0` in J/kg K; y = temperature in K (0 to 2,200 fixed, so the picture grows and shrinks honestly; a "fit" button rescales). Entropy change between consecutive states: `ds = cp ln(T2/T1) - R ln(p2/p1)` with `cpa` up to station 3 and `cpg` after (use `cpg` for 3 to 4). Total states for 2 to 5; static states for 0, 9, 19.
- Core loop: 0, 2, 25, 3, 4, 45, 5, 9, then a dashed closing line 9 to 0 along the ambient isobar ("the atmosphere finishes the cycle for free: it cools the exhaust back down"). Bypass loop: 2, 13, 19, drawn thinner, to the same scale, with a label "x BPR" because each kg of core air has BPR kg here.
- Line colour: the temperature ramp along each segment. Line width 2.5 px; points are 10 px circles with station numbers (mono 14) that never overlap (label placement alternates sides).
- Faint isobars `p0, p2, p3` (curves `T = T_ref exp((s - s_ref)/cp)`), labelled at the right edge.
- **Ghost of the ideal cycle** (toggle "Show ideal", on by default in c2 and c5): the same inputs run with `ideal = true`, drawn as a 1 px dashed outline. Real compression leans right (entropy made by friction), real expansion leans right; the gap is the loss, shaded with a light hatch and labelled "lost work".
- **Areas**: "heat in" (under 3 to 4) lightly tinted hot; "heat out" (under 9 to 0) tinted cool; the enclosed area labelled "net work = heat in - heat out" with its share in mono. Tapping an area explains it.
- p-v toggle: `v = R T/p` (log-log axes), same states; caption "Same cycle, the view a piston-engine person prefers: area is still work."
- Linking: hover or focus a point and the engine station lights (and the reverse). Drag point 3 vertically to change OPR; drag point 4 vertically to change TET. This direct manipulation is the primary way to use it on touch; the sliders remain for precision and keyboard.
- Morph: all points tween 150 ms on input; under reduced motion they jump.
- Readouts under the chart: thermal efficiency, T3, T4, "work to drive the compressor: 58% of turbine work" (back-work ratio).

Acceptance: at the CFM56-7B-like preset, point 4 sits at 1,430 K; with ideal ghost on, the real T3 (723 K) is visibly above the ideal T3 (646 K with textbook fluid); raising OPR moves point 3 up and left-leaning along the isobar family and shrinks heat-in; all labels at least 14 px at 390 px width (on `phone` the bypass loop is hidden unless toggled).

### 7.2 Trade-off carpet (specific thrust vs TSFC)

Used in c4, c6, c13.

- Axes: x = specific thrust (N s/kg, 0 to 700, log scale toggle), y = TSFC (mg/N s, 12 to 34, inverted option off: low is better and the corner is labelled "better: small and frugal").
- The **carpet**: lines of constant BPR (0.5, 1, 2, 4, 6, 8, 11, 15) crossed by lines of constant TET (1,300 to 2,000 by 100), at the current OPR and flight condition, FPR on Auto. 8 x 8 = 64 design evaluations, recomputed on `change` (about 20 ms with the golden-section search; show the previous carpet at 40% until done).
- The learner's engine is a large dot (`--accent`) with a trail of its last 12 positions. Real-engine presets are labelled small dots.
- A second mode "OPR carpet": BPR lines crossed by OPR lines (10 to 60).
- Predict cards drive it in c6 (see 9).

### 7.3 Compressor map lab

Purpose: off-design matching, hot day, deterioration, transients, and the fixes, on one picture. It models a **single-spool gas generator**: HP compressor, combustor, choked HP turbine, choked throat downstream. This is the textbook matching problem and the right level of detail; say on the page: "We look at the core alone. The fan and LP turbine do the same dance on their own map."

**Map definition** (all normalised; design point: corrected flow `Wd = 29.7 kg/s`, pressure ratio `PRd = 12.5`, inlet `T25 = 370 K`, `T4d = 1,600 K`, 100% N2 = 14,460 rpm, about):

- Corrected speed `n = (N/Nd)/sqrt(T25/370)`, range 0.55 to 1.08. Speed lines drawn at 0.6, 0.7, 0.8, 0.9, 0.95, 1.0, 1.05.
- Backbone (peak-efficiency) flow for each speed: `wb(n) = [(1 + 1.22 n^2)^3.15 / (12.5 n)] * (1 + 0.12 (1 - n))`, as a fraction of `Wd`.
- Along a speed line, with `x = w/wb(n)`:
  - work: `dT/T25 = 1.22 n^2 [1 + 0.35 (1 - x)]`;
  - polytropic efficiency: `ep = 0.905 - 0.9 (x - 1)^2 - 0.08 (1 - n)^2 - 40 max(0, x - 1.03)^2`, floor 0.60;
  - pressure ratio: `PR = (1 + dT/T25)^(3.5 ep)`.
  - The line runs from the surge flow `x = sigma(n)` to the choke end `x = 1.07`.
- Surge line: the locus of `x = sigma(n)` points. With variable stators scheduled (default): `sigma = 0.90`. With "Fixed stators": `sigma(n) = 0.90 + 0.06 exp(-((n - 0.75)/0.12)^2)` (the front stages stall at part speed, so the usable range narrows in the middle of the map: the classic "knee").
- Efficiency islands: contours of `ep` at 0.90, 0.88, 0.85, 0.80 as thin closed lines (marching squares on a 60 x 40 grid of (n, x), computed once per health state), labelled in mono.
- Surge margin shown everywhere as `SM = (PR_surge - PR_op)/PR_op` at the same corrected flow, in %.

**Matching equations** (the same two ideas as 5.5):

- Flow compatibility (choked turbine): `(1 - b) w sqrt(T4/T25) / PR = Kt`, with `b` the handling bleed fraction and `Kt` calibrated at design (`w = 1, PR = 12.5, T4/T25 = 1600/370, b = 0`).
- Work compatibility: turbine power `(1 - b)(1 + f) w cpg eta_m T4 kH` against compressor power `w cpa dT`, with `kH = 1 - tauH` calibrated so they balance at design.
- Steady running line: for each `n`, solve the two equations for `(x, T4)` (bisection on x). Draw it from n = 0.55 to 1.05 as a 2 px `--ink` line with a label "running line: where the engine lives".
- Transient: state `n` (one ODE). Given fuel flow `Wf(t)`: solve `x` on the current speed line so that flow compatibility holds with `T4 = (cpa T3 + f eta_b LHV)/(cpg (1 + f))`, `f = Wf/((1 - b) w Wd_phys)`; then `dN/dt = (P_turb - P_comp)/(I omega)`, `omega = 2 pi N/60`, `I = 7 kg m2` (about, HP spool). Explicit Euler at 5 ms steps, 8 s window, computed in one go (1,600 steps) and then played back, so reduced-motion users get a scrubber with the full trace already drawn.
- Surge: if the solved `x < sigma(n)`, the point has crossed the line. Show the event (below), hold flow collapsed for 0.3 s, and stop the run.

**Controls and what each shows** (each is a labelled button or slider; all can combine):

| Control | Effect in the model | What the learner sees |
|---|---|---|
| **Throttle** (steady), 0 to 100% | Moves along the running line between idle `n = 0.62` and `n = 1.0` | The operating dot slides along the running line. Readouts: N2 %, PR, flow, efficiency, T4, surge margin. |
| **Hot day**, outside air -30 to +35 K about ISA | Raises T25 in proportion; at the same mechanical speed `n` falls by `sqrt(T25/370)` | At fixed N2 the dot slides **down** the running line (less flow, less pressure): "The compressor thinks it is turning slower, because warm air is harder to squeeze." A second mode "hold thrust" raises N2 and T4 to bring the dot back, until the T4 limit lights. |
| **Deterioration**, 0 to 100% worn | Efficiency -3 points, flow `wb` -4%, surge `sigma` +0.02, all scaled by the slider | Speed lines shift left and down; the surge line drops; the running line and T4 rise. The margin readout shrinks from both sides. Old lines stay as faint ghosts. |
| **Slam acceleration** (button) | `Wf` steps from the idle value to the max value in 0.2 s | The dot leaves the running line and arcs **up and left** along and across speed lines toward the surge line, because the turbine throat cannot pass the suddenly hotter gas ("hot gas is bulkier; the exit is blocked, pressure backs up"). Without protection it crosses the line: surge. |
| **Fuel schedule limiter** (toggle, default on after the first surge) | `Wf <= Wf_acc(n)`, where the limit is the fuel flow that keeps `SM >= 8%` at each speed (precomputed) | The transient path now runs just under the surge line (drawn as a dotted "accel limit" line) and reaches full power in about 4 to 6 s. Time to 95% thrust shown against the certification reference "about 5 s from 15% to 95% thrust (14 CFR 33.73)". |
| **Slam deceleration** (button) | `Wf` steps down; lower limit `Wf_dec(n)` | The dot drops below the running line toward the right: far from surge but toward lean blow-out ("flame-out line", drawn dotted when this is used). |
| **Handling bleed**, 0 to 15% | `b` in both equations | The whole running line drops away from surge. Cost readout: "T4 +x K and fuel +y% for the same speed: bleed is thrown-away compressed air." |
| **Variable stators** (Scheduled / Fixed) | Switches `sigma(n)` | Fixed shows the knee: at 70 to 80% speed the surge line dips to within a few % of the running line. Scheduled restores it. |
| **Heat soak** (toggle "Cold engine", level 4) | During transients, removes heat from the gas: `T4_eff = T4 - 0.06 (T4 - Tm)`, turbine efficiency -1.5 points, tip clearance; metal temperature `Tm` follows T4 with an 8 s time constant | A cold engine accelerates more slowly and uses more margin; a "hot re-slam" (decel then immediate accel) shows the opposite effect on the compressor side. |

**Surge event**: the dot flashes, the flow readout collapses, a short reverse-flow puff of orange particles appears at the engine intake on the stage (flame out of the front, as in real surge videos), the stage shows a `--bad` chip with icon "Surge", and a card explains: "The compressor let go. For a few hundredths of a second the air went backwards. In a real engine: a bang, a flash, and a shaken crew." No sound. Under reduced motion: no flash; the chip and card only.

**Layout**: x axis corrected flow (% of design, 30 to 110), y axis pressure ratio (1 to 18). Speed lines 1.5 px `--chart-ink`, labelled at their choke end in mono ("80%"). Surge line 2 px `--bad` with a word label "surge line" (not colour alone). Running line 2 px `--s-ink`. Operating dot 12 px `--accent` with a 6-position comet trail during transients. Time strip under the map during transients: N2, T4, surge margin against time, with a scrubber.

**Acceptance** (numeric, in `selfTest`): steady point at n = 1 is (1.00 +- 0.01, 12.5 +- 0.2); SM at design between 20% and 27%; with Fixed stators SM at n = 0.75 below 10%, with Scheduled above 15%; a slam from idle without limiter crosses the surge line within 1.5 s; with the limiter it does not and reaches n >= 0.98 within 7 s; 10% bleed raises SM at n = 0.75 by at least 5 points; +30 K inlet at fixed N2 lowers flow and PR; full deterioration lowers SM at design by at least 5 points and raises T4 at n = 1 by at least 25 K. If the formulas above do not meet a criterion, tune only the constants 0.12, 0.35, 0.9, 0.90, 0.06 and record the final values in the build notes.

Prototype values for the steady running line with these constants (tolerance 2%): n = 0.62: flow 0.432, PR 3.37, SM 13.9% (scheduled) and 7.1% (fixed); n = 0.75: 0.556, 5.24, 17.4% and 3.6%; n = 0.80: 0.621, 6.23, 18.8% and 9.1%; n = 1.00: 0.996, 12.43, 23.3% and 23.3%, T4 1,595 K. With 10% bleed at n = 0.75: PR 5.14, SM 28.3% and 14.4%; at n = 1.00 the same speed needs T4 1,754 K instead of 1,595 K (the price of bleed). Part-speed T4 in this core-only toy is lower than in a real engine because its inlet is held at 370 K; label the T4 readout "about".

### 7.4 Mission and sizing playground

Purpose: the engine exists to move an aircraft. One aircraft, one mission, and the consequences of 1%.

**Aircraft** (a 737-800-like single-aisle, all about): take-off mass `W0 = 78,000 kg`; operating empty mass 41,400 kg; maximum fuel 20,900 kg; cruise Mach 0.79 at 10,668 m (`V = 234 m/s`); lift-to-drag ratio `L/D = 17.5`; two engines. A segmented control swaps to a 777-300ER-like twin-aisle (`W0 = 351,000 kg`, `L/D = 19.5`, M 0.84, GE90-115B-like engines) at level 3+.

**Breguet range equation**: `R = (V/(g TSFC)) (L/D) ln(W_start/W_end)`. In words on the page, before the symbols: "Range is three efficiencies multiplied together: the engine (speed over fuel per thrust), the wing (lift over drag), and the structure (how much of the take-off mass is fuel)."

Mission model: fuel for cruise from Breguet; plus fixed allowances so totals look right: taxi and take-off 1.0% of W0, climb 1.8% of W0 extra over cruise, descent and landing 0.5%, reserves 4.5% of landing mass. Payload = W0 - empty - total fuel.

**Controls**: range (500 to 7,000 km), engine TSFC (slider in % against the chosen preset's cruise TSFC from `CYC`, -20% to +10%, with preset ticks), engine mass change (kg per engine, -500 to +800, level 3), L/D (level 3), a big "+1% TSFC" / "-1% TSFC" pair of buttons.

**Outputs** (animated counters and a horizontal stacked mass bar: empty, payload, fuel, reserves):

- trip fuel (kg), fuel per seat-km, payload (kg and "passengers with bags at 100 kg each"), maximum range with full payload;
- the **1% card**: "1% better TSFC on this 4,500 km trip saves about 123 kg of fuel (0.9%). At about 800 such flights a year that is about 100 tonnes of fuel and about 310 tonnes of CO2 per aircraft per year." (CO2 = 3.16 kg per kg of fuel.) With the builder's allowances the 123 kg will move a little; compute live and keep the sentence in "about" form.
- the **snowball** (level 3): a toggle "Let the aircraft shrink": less fuel means lighter structure and smaller engines; apply a growth factor of 1.8 to the fuel saving ("about" and explained) to show why 1% of TSFC is worth more than 1% of fuel.
- the **engine-mass exchange rate** (level 4): "On this mission, 1% TSFC is worth about x kg of engine mass": computed by finding the engine mass change that gives the same trip fuel change. This is the number that decides whether a heavier, more efficient geared fan pays off.

Check values with no allowances (pure Breguet, W_start 78,000 kg, V 237.3 m/s, L/D 17.5, TSFC 17.9 mg/N s): range factor `V (L/D)/(g TSFC)` = 23,649 km; 4,500 km of cruise burns 13,515 kg; +1% TSFC adds 123 kg; with 15,000 kg of cruise fuel the range is 5,051 km, 5,102 km at -1% TSFC, and 5,948 km at 15.2 mg/N s (LEAP-like).

**Sizing strip** (c9, level 4): three mission points in a row, each a small gauge of "thrust needed" against "thrust available" from `CYC.offDesign` at the rating's T4:

| Point | Thrust needed per engine | From |
|---|---|---|
| Take-off, hot day (sea level, ISA +15, one engine failed case shown as a tick) | field-length requirement, shown as 0.30 thrust-to-weight for two engines: 115 kN each | simplified, labelled "about" |
| Top of climb (10,668 m, M 0.79, still climbing 300 ft/min at 70,000 kg) | drag `m g/(L/D)` = 39.2 kN plus climb `m g (RoC/V)` = 4.5 kN, so 21.9 kN each | computed |
| Cruise (mid-cruise mass 66,000 kg) | 18.5 kN each | computed |

The learner drags one slider, "engine size" (scales W, 70 to 130%), and a second, BPR. The lesson they discover: a high bypass engine loses thrust faster with altitude and speed (lapse), so **top of climb sizes the fan and a hot-day take-off sizes the turbine temperature**; cruise then happens at part throttle, near the TSFC bucket. Gauges go `--warn` under 3% margin and `--bad` when short, each with a word ("short by 2.1 kN").

### 7.5 Engine detective (gas path analysis game)

Purpose: learn to read the fingerprints of a sick engine, then meet the mathematics that does it for real.

**The fingerprints** are computed at load from the page's own model: `H[i][j] = d(measurement i)/d(fault j)` by perturbing each health parameter in `CYC.offDesign` at the CFM56-7B-like cruise point with N1 held constant (validation case L). Measurements (5): dEGT (K), dWf (%), dN2 (%), dT3 (K), dp3 (%). Faults (7): fan, booster, HPC, HPT and LPT efficiency loss (points), HPT and LPT flow capacity change (%).

**Case file UI**: styled as a short maintenance message on the sheet. "Aircraft: single-aisle twin, engine 2. Trend report, cruise, same N1 as when new." Then five gauges as horizontal delta bars from a zero line (mono values, direction arrows and plus or minus signs so it is not colour-only), with noise bands. Under them: "Which module would you send the borescope to first?" and five large option buttons with part icons: Fan, Booster, HP compressor, HP turbine, LP turbine. The matching part highlights on the stage engine on hover.

**Flow per case**: (1) learner picks; (2) reveal: the true fault, with the pick's own fingerprint drawn against the measured bars so the mismatch is visible ("An HP turbine loss would have slowed N2. Yours sped up."); (3) on the stage, the faulty module glows and its efficiency chip shows the loss; (4) "How the computer does it" (level 4): the estimator's bars with uncertainty whiskers.

**Cases** (10, in rising difficulty; measurement = `H x + noise`, noise sigma: EGT 2 K, Wf 0.3%, N2 0.05%, T3 1.5 K, p3 0.25%; fixed seeds so cases are stable):

1. HPC -2 pt (fouled compressor after a dusty season). Tell-tale: EGT up about 22 K, N2 up, T3 up.
2. HPT -2 pt (tip rub after a hard take-off). EGT up about 18 K, N2 **down**, T3 down.
3. LPT -1.5 pt. Fuel flow up about 2.2%, p3 up.
4. Fan -1.5 pt (leading-edge erosion). Fuel flow **down**, EGT slightly down, and a note: thrust is down too, though the cockpit N1 says all is well ("N1 is a promise about the fan's speed, not its health").
5. HPT capacity +2% (nozzle guide vane erosion opens the throat). p3 down 2.5%, N2 down, EGT nearly flat.
6. HPC -1 pt and HPT -1 pt together (ordinary ageing): EGT up about 20 K with almost no N2 change. Lesson: two faults can hide each other's speed signature.
7. A **sensor** fault: EGT reads +15 K, nothing else moves. Lesson: no real fault moves one measurement alone; suspect the thermocouple harness.
8. Compressor wash: before and after bars; learner estimates points recovered.
9. LPT capacity +1.5% with HPC -1 pt, noisy.
10. Free play: random single or double fault, with a streak counter.

**The estimator** (level 4, shown from case 3 onward as a toggle "Ask the estimator"): one linear Kalman measurement update, which for a single snapshot is weighted least squares with a prior:

`x_hat = (H^T R^-1 H + P0^-1)^-1 H^T R^-1 z`, covariance `P = (H^T R^-1 H + P0^-1)^-1`

with `R = diag(noise sigma^2)` and prior `P0 = diag(1.5^2)` (in points or %). Worded on the page: "Start by believing every module is probably fine. Then move each belief just far enough to explain the measurements, trusting quiet sensors more than noisy ones." Display: seven bars with one-sigma whiskers. Interactions that teach: (a) a slider for the prior width: too wide and the answer smears across modules ("5 measurements cannot pin down 7 unknowns: the problem is underdetermined"); (b) "Add a sensor": tick p45 or T25 to add a row to H (computed the same way) and watch the whiskers shrink; (c) "Use 20 flights": averages noise, whiskers shrink by sqrt(20), which is the idea behind tracking filters and trend monitoring. The 7 x 7 inverse is a 30-line Gauss-Jordan routine.

**EGT margin strip** (c11): a timeline of 6,000 flight cycles. EGT at the hot-day take-off corner point (case F: 1,219 K at 30 degrees C in the model) against the model engine's redline, set at 1,294 K so a new engine has 75 K margin. State on the page: "The real CFM56-7B redline is 950 degrees C as indicated. Our model reads temperature at a slightly different place, so we set its redline to give the same kind of margin a new engine has, about 75 degrees." Margin erodes about 12 K in the first 1,000 cycles, then about 4 K per 1,000 cycles (about). Buttons: "Water wash" (+8 to 12 K back), "Shop visit" (restores to 80% of new). The learner chooses when to pull the engine; a counter shows cycles on wing.

---

## 8. The module's everyday table

Shown on module home and used as the hook line of each concept. Hooks are things the learner has felt with their own body.

| Id | Concept | Everyday hook (serif italic on the page) | The original twist this page adds |
|---|---|---|---|
| c1 | The thrust equation | Let go of an untied balloon. Feel a garden hose kick back in your hand. | You on a skateboard, catching balls thrown at you and hurling them backward: the catch is ram drag. |
| c2 | Ideal Brayton cycle | A pressure cooker joined to a pinwheel: squeeze, heat, then let it spin something. | You get paid more for letting hot air expand than you paid to squeeze it cold. That gap is the whole business. |
| c3 | Thermal, propulsive, overall efficiency | Rowing: long slow strokes with a big oar beat frantic splashing with a spoon. | Look behind the boat: the churned-up water is energy you paid for and left behind. |
| c4 | Specific thrust and TSFC | A sprinter and a marathon runner: power per kilo, and distance per sandwich. | Fuel per thrust is not "efficiency": a parked engine has its best TSFC and does no useful work. |
| c5 | Losses and polytropic efficiency | Climbing a sand dune: every step slides back a little, and a tired climber slides more. | Loss in an early compressor stage makes every later stage's job harder. In a turbine it makes the next one's easier. |
| c6 | On-design parametric analysis | Writing a recipe for one exact dinner before you ever cook it. | Three dials, and each one has a wall: metal temperature, fan size, compressor exit heat. |
| c12 | Cycle tools | A spreadsheet built only for engines, with a solver that never gets bored. | Be the solver once by hand; then you will trust (and distrust) it properly. |
| c7 | Off-design and matching | Two riders on a tandem: neither can pedal at their own pace. | A thumb over the end of the hose: the choked turbine decides how much the compressor may swallow. |
| c8 | Ratings and flat rating | A car that feels weak on a hot mountain road. | A van with a speed limiter: on a cool day it holds back on purpose, so on a hot day you still get what was promised. |
| c9 | Mission and sizing | Choosing a car for your commute, not its top speed. | Packing water for a long hike: every bottle you do not need also saves the effort of carrying it. |
| c10 | Transients | Stamp on the accelerator and the engine needs a moment. | Spinning a heavy playground roundabout: push too hard too soon and your feet slip. That slip is surge. |
| c11 | Deterioration and gas path analysis | A runner slowing with age, and a coach working out which muscle is weak. | A doctor never trusts one reading. Pulse, temperature and blood pressure together name the illness. |
| c13 | Adaptive cycles and optimisation | A car that switches between sport and eco mode mid-journey. | A road with a reversible middle lane: the same tarmac serves the morning rush one way and the evening rush the other. |

---

## 9. The thirteen concepts

### 9.1 Template (every concept, in this order, each a full-width block in the sheet)

| Step | Level tag | Content pattern |
|---|---|---|
| Header | | Eyebrow "ACT I · 2 of 13"; H1 name; level pill; "Builds on" chips (tree links, ticked if learned); one-line plain meaning (the tree's `summary`). |
| 1 Hook | L1 | `.anb` tile: the everyday hook in serif italic 22/30, a small looping SVG picture of it (static under reduced motion), and one "surprising fact" line in body type. |
| 2 Intuition | L1 to L2 | Two or three short paragraphs (max 60 words each) around one interactive toy. No symbols. Ends with a Predict card. |
| 3 In the engine | L2 | "See it in the engine" button sets the stage scene and pins chips; 2 to 4 numbered callouts that step the camera or highlight parts ("1 of 3"), each with one sentence. |
| 4 The maths | concept level | Stepped derivation: each step is one `.eqrow` (equation + words), revealed one at a time with "Next step" (all open for Graduate and above). Then the worked example with real numbers and the "Use my engine's numbers" toggle. |
| 5 Try it | L2 (plus an L3/L4 extension) | A small task with a target and instant feedback (a goal line on a chart, a number to hit, a choice to make). Completing it shows a one-line "what you just proved". |
| 6 Go deeper | L4 to L5 | The research-level view in 3 to 5 short paragraphs, open questions, references with chapter numbers, and a link to the hands-on exercise where one exists. |
| 7 Check yourself | all | 3 questions (5 for c1, c3, c7), wrong-answer explanations, score, auto-tick. |

All worked examples are computed from `CYC` at render time with the preset frozen, so they can never disagree with the stage. The numbers written below are the expected values for the CFM56-7B-like preset.

Reference list used across concepts (cite by short name; the builder must check each title, edition and year before publishing and drop any that cannot be confirmed):

- **Saravanamuttoo**: Saravanamuttoo, Rogers, Cohen, Straznicky, Nix, *Gas Turbine Theory*, 7th ed., 2017.
- **Walsh & Fletcher**: *Gas Turbine Performance*, 2nd ed., 2004.
- **Mattingly**: *Elements of Propulsion: Gas Turbines and Rockets*, 2006; and Mattingly, Heiser, Pratt, *Aircraft Engine Design*, 2nd ed., 2002.
- **Kurzke & Halliwell**: *Propulsion and Power: An Exploration of Gas Turbine Performance Modeling*, 2018.
- **Kerrebrock**: *Aircraft Engines and Gas Turbines*, 2nd ed., 1992.
- **Cumpsty**: Cumpsty and Heyes, *Jet Propulsion*, 3rd ed., 2015.
- **pyCycle paper**: Hendricks and Gray, "pyCycle: A Tool for Efficient Optimization of Gas Turbine Engine Cycles", *Aerospace* 6(8), 87, 2019.
- **OpenMDAO paper**: Gray, Hwang, Martins, Moore, Naylor, "OpenMDAO: an open-source framework for multidisciplinary design, analysis, and optimization", *Structural and Multidisciplinary Optimization* 59, 2019.
- Guha, "Optimum fan pressure ratio for bypass engines with separate or mixed exhaust streams", *Journal of Propulsion and Power* 17(5), 2001.
- Kurzke, "How to get component maps for aircraft gas turbine performance calculations", ASME 96-GT-164, 1996.
- Urban, "Gas path analysis applied to turbine engine condition monitoring", *Journal of Aircraft* 10(7), 1973.
- Volponi, "Gas turbine engine health management: past, present, and future trends", *Journal of Engineering for Gas Turbines and Power* 136(5), 2014.
- Saxena, Goebel, Simon, Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation", PHM 2008 (the NASA C-MAPSS data set).
- Epstein, "Aeropropulsion for commercial aviation in the twenty-first century and research directions needed", *AIAA Journal* 52(5), 2014.
- SAE ARP755 (station numbering) and AS681 (performance program presentation).

### 9.2 Concept specs

Quiz notation: the correct option is marked (correct); after each wrong option is the explanation shown when it is chosen.

#### c1 The thrust equation (Intermediate)

- **Hook.** "Let go of an untied balloon and it shoots off. Hold a garden hose at full blast and it pushes back into your hand." Fact line: "At cruise this engine throws back about 150 kg of air every second, the mass of two adults."
- **Intuition toy: the skateboard.** Side view: a figure on a skateboard, a stream of balls. Two sliders: "balls per second" (mass flow) and "throw speed". A spring scale shows the push. Stage 1 (standing still): push = balls per second times throw speed. Stage 2 (button "Now you are already rolling"): balls arrive from the front at your rolling speed and you must catch them first; a backward arrow appears, "the catch". Net push = throw minus catch. Stage 3: "Throw only as fast as you roll": net push zero. Predict card before stage 2: "You are rolling at 5 m/s and throw the balls backward at 5 m/s relative to you. Do you speed up?" (No: the balls end up standing still; you gained nothing.)
- **In the engine.** Scene `thrust`. Callouts: (1) capture stream tube and ram drag arrow at station 0; (2) the two jets and the momentum arrows at 19 and 9; (3) the choked nozzle: pressure at the exit is still above ambient, so there is an extra push, the pressure term. Chips 0, 19, 9 pinned.
- **Maths.** Steps: (a) Newton for a steady flow: force = rate of momentum out minus rate of momentum in. (b) One stream: `F = m_dot (Vj - V0)`. (c) Add fuel mass: `(m_dot + m_f) Vj - m_dot V0`. (d) If the nozzle is choked, exit pressure exceeds ambient: add `(pe - p0) Ae`. (e) Two streams: `F = m9 V9 + m19 V19 - m0 V0 + (p9 - p0) A9 + (p19 - p0) A19`. (f) Name the parts: gross thrust, ram drag, net thrust. Worked example (cruise): momentum out 126.2 x 311 + 24.3 x 505 = 51.5 kN; pressure terms 10.0 kN; ram drag 150 x 237 = 35.6 kN; net 26.0 kN.
- **Wait, what? (surprise 4)** "Ram drag is bigger than net thrust. The engine makes 61.5 kN of gross thrust and gives 35.6 kN straight back just for swallowing air at 237 m/s. Net thrust is the small difference of two big numbers, which is why engines lose so much thrust as you fly faster."
- **Try it.** "Hit 26 kN two ways." Sliders: mass flow and jet speed (single stream, V0 fixed at 237 m/s). Target line at 26 kN. Find (a) a small fast jet and (b) a big slow jet. On success the jet kinetic power for each is shown side by side: the same thrust for very different power. "Remember this. Lesson 3 is about nothing else." Level 3 extension: tick "choked nozzle" and see the pressure term.
- **Go deeper.** Control-volume derivation with pre-entry stream tube and cowl forces; why "thrust" depends on where you draw the box (thrust-drag bookkeeping, installed versus uninstalled); gross thrust coefficient and nozzle velocity coefficient; link to module on inlets and nozzles. Refs: Saravanamuttoo ch. 3; Mattingly ch. 4; Cumpsty ch. 3; Kerrebrock ch. 1.
- **Check yourself.**
  1. An engine on a test stand (not moving) swallows 355 kg/s and its jets average 341 m/s. Thrust? 121 kN (correct). 60 kN: "That halves it; momentum is mass flow times speed with no half. The half belongs to kinetic energy." 0 kN: "Zero speed means zero ram drag, not zero thrust."
  2. In flight, thrust falls mainly because: ram drag grows with speed (correct). The air gets thinner: "True with altitude, but the question is about speed at one altitude." The fuel burns worse: "Combustion barely notices flight speed."
  3. The pressure term appears when: the nozzle is choked, so exit pressure is above ambient (correct). The engine is cold: "Temperature is not the cause." Always, in every nozzle: "A subsonic jet leaves at ambient pressure; the term is then zero."
  4. Jet speed equals flight speed. Thrust is: zero (correct). Maximum: "No momentum was added, so no force." Negative: "It would be negative only if the jet were slower than flight speed."
  5. Which change gives more thrust for the least extra jet kinetic power? More air, same jet speed (correct). Same air, faster jet: "Thrust rises with V but the power you waste rises with V squared."
- Hands-on link: exercises 1 step 1, and the balloon-on-a-string experiment.

#### c2 Ideal Brayton cycle (Intermediate)

- **Hook.** "A pressure cooker joined to a pinwheel: squeeze, heat, then let it spin something." Fact: "At cruise the air leaving this compressor is at about 450 degrees C before a drop of fuel is burned. Squeezing alone did that."
- **Intuition toy: the four moves.** One glowing parcel of air in a cylinder with a piston, and a mini T-s plot beside it. Four big buttons the learner presses in turn: Squeeze (press and hold; parcel shrinks and warms: "bicycle pump"), Heat (parcel swells at constant pressure, colour climbs the ramp: "camping stove"), Expand (parcel pushes the piston out and cools: "spray can going cold"), Release (back to the start). A coin counter shows work paid (squeeze) and work earned (expand). Key line when Expand completes: "You earned more than you paid, because hot air pushes harder for the same squeeze. That difference is everything an engine has to sell." Predict card: "If you squeeze harder before heating, does the same fuel give more work or less?" (More: the heat is added at a higher temperature and less is thrown away.)
- **In the engine.** Scene `cycle`. Callouts map the four moves to hardware: 2 to 3 compressor, 3 to 4 combustor, 4 to 5 turbines, 5 to 9 nozzle, 9 to 0 "the sky does the cooling". T-s inline card beside, with the ideal switch on.
- **Maths.** (a) Isentropic compression: `T3/T2 = OPR^((g-1)/g)`. (b) Heat in `q = cp (T4 - T3)`. (c) Isentropic expansion to ambient. (d) Efficiency `eta = 1 - T0/T3 = 1 - 1/OPR^((g-1)/g)`: it depends on pressure ratio only, not on how hot you burn. (e) In flight, ram does some compressing for free: `eta = 1 - 1/(tau_r OPR^((g-1)/g))`, `tau_r = 1 + 0.2 M^2`. (f) Specific work peaks at a middle pressure ratio: `OPR_opt = (T4/T2)^(g/(2(g-1)))`. Worked: OPR 30 gives 0.622 static and 0.665 at Mach 0.8 (case I); T3 from 288 K is 761 K. p-v version via the toggle.
- **Try it.** "Reach 60% ideal efficiency." Drag point 3 on the T-s diagram. Then: "Now double TET. What happened to efficiency?" (Nothing, in the ideal cycle: only the work per kg grew.) Then flip Ideal to Real and watch the answer change: with losses, TET does matter. Bridge line to c5.
- **Go deeper.** Why the ideal efficiency equals a Carnot engine working between T3 and T0, not T4 and T0; variable gas properties; recuperated and intercooled cycles and why aero engines mostly avoid them (mass, volume, pressure loss); the constant-volume (pressure-gain) alternative as a pointer to the future-propulsion module. Refs: Saravanamuttoo ch. 2; Cumpsty ch. 4; Kerrebrock ch. 1 to 2.
- **Check yourself.**
  1. Ideal Brayton efficiency depends on: pressure ratio only (correct). Peak temperature only: "That is Carnot between two reservoirs. Here heat goes in over a range of temperatures starting at T3." Fuel type: "The ideal cycle does not know what the heat source is."
  2. On a T-s diagram the enclosed area is: net work per kg (correct). Fuel burned: "Fuel is the heat in, the area under the top line." Thrust: "Thrust needs a mass flow and a speed; this is energy per kg."
  3. Why is expansion work bigger than compression work between the same two pressures? The gas is hotter, so each bit of pressure drop moves more volume (correct). Turbines are more efficient than compressors: "Even with perfect machines the gap exists." Fuel adds mass: "About 2% only."

#### c3 Thermal, propulsive and overall efficiency (Intermediate)

- **Hook.** "Rowing: long slow strokes with a big oar beat frantic splashing with a spoon." Fact: "A modern turbofan turns about 35% of its fuel energy into pushing the aircraft. The first jet engines managed well under half of that."
- **Intuition toy: the boat.** Top view of a rowing boat that must hold one fixed speed. Slider "oar size" (water moved per stroke); stroke speed adjusts itself to hold the boat speed. Behind the boat the wake is drawn as swirls whose area is the energy left in the water. A two-part bar: "moves the boat" and "left in the water". Spoon end: frantic strokes, huge swirls. Big-oar end: gentle strokes, calm wake. Then the car line: "Fuel economy is two steps: how well the engine turns fuel into motion of the machinery (thermal), and how well the wheels, or the jet, turn that into pushing (propulsive)."
- **In the engine.** Scene `budget`. The energy budget bar is the hero. Callouts: (1) heat out of the tail = 1 minus thermal efficiency; (2) the wake = what propulsive efficiency loses; (3) what is left pushes the aircraft. Then the BPR slider.
- **Maths.** (a) Thermal: jet power gain over fuel power, `eth = dKE/(m_f LHV)`. (b) Propulsive: thrust power over jet power gain, `eprop = F V0/dKE`. (c) For one stream this collapses to the Froude result `eprop = 2/(1 + Vj/V0)`: plot it live. (d) Overall `eo = eth x eprop = F V0/(m_f LHV)`. (e) The energy left in the wake per second is `0.5 m_dot (Vj - V0)^2`: the wake's speed over the ground, squared. Worked (cruise, CFM56-7B-like): eth 0.438, eprop 0.666, eo 0.292; LEAP-1A-like 0.462, 0.748, 0.346.
- **Wait, what? (surprise 2)** "The fan makes most of the thrust, 60% here and about 75% in a LEAP, but it burns no fuel. Every joule the fan uses came through the core. Think of the core as a power station and the fan as its customer: the fan decides how well the energy is spent, the core decides how much fuel that energy cost."
- **Try it.** "Same thrust, less fuel." Thrust is locked at 26 kN (the model rescales mass flow). Drag BPR from 1 to 12 with FPR on Auto. Goal: get the wake share under 10%. Then a second goal that cannot be met: "Now get it to zero." (Jet speed equal to flight speed means infinite air: the curve of fan diameter shoots up. "This is why engines got so big, and why they cannot grow for ever: drag and weight of the nacelle, ground clearance.") Level 3: nacelle drag toggle adds an installed-TSFC curve with an optimum BPR.
- **Go deeper.** Transfer efficiency (core to bypass) as a third factor: `eo = eth,core x etransfer x eprop`; why open rotors and geared fans chase propulsive efficiency while higher OPR and TET chase core thermal efficiency; the practical limits near 0.55 thermal and 0.95 propulsive; installation effects. Refs: Cumpsty ch. 3 and 7; Epstein 2014; Kerrebrock ch. 1; Guha 2001.
- **Check yourself.**
  1. A jet leaves at twice flight speed. Propulsive efficiency? 67% (correct). 50%: "That would be the ratio of speeds; Froude is 2/(1 + 2)." 100%: "Only when jet speed equals flight speed, and then thrust is zero."
  2. Why do big slow jets win? Wasted wake energy goes with the square of the speed left behind (correct). Slow air is denser: "Density is not the reason." Big fans burn fuel better: "Fans burn nothing."
  3. Overall efficiency 0.30, thermal 0.45. Propulsive? 0.67 (correct). 0.75: "Divide, do not add: 0.30/0.45." 0.135: "That multiplies them."
  4. At take-off roll start (V0 = 0) propulsive efficiency is: zero (correct). 100%: "No power reaches the aircraft at zero speed." Undefined, so ignore it: "It is zero, and it is the reason efficiency is the wrong yardstick on the ground."
  5. Which raises thermal efficiency? Higher overall pressure ratio (correct). Bigger fan: "That raises propulsive efficiency." Lower flight speed: "That mostly hurts propulsive efficiency."

#### c4 Specific thrust and TSFC (Intermediate)

- **Hook.** "A sprinter and a marathon runner. One is judged on power per kilo, the other on distance per sandwich." Fact: "A CFM56 at cruise burns about 18 milligrams of fuel per second for each newton of thrust. A LEAP: about 16. That gap is worth millions per aircraft."
- **Intuition toy: pick the engine for the job.** Four job cards (fighter dash, long-haul airliner, cruise missile, business jet) and four engine dots on the specific-thrust and TSFC plane. Drag an engine to a job; feedback explains the fit ("A fighter must be small for its thrust: high specific thrust. It pays in fuel.").
- **In the engine.** Scene `budget`, headline readouts enlarged. Callout: specific thrust is how hard each kg of air is thrown (so how small the engine can be); TSFC is the fuel bill per unit thrust.
- **Maths.** (a) `specific thrust = F/m_dot` (N s/kg, the same as an average velocity gain in m/s). (b) `TSFC = m_f/F`. (c) Link to efficiency: `eo = V0/(TSFC x LHV)`, so TSFC only means efficiency when you also state the speed. (d) Units: 1 lb/lbf h = 28.33 mg/N s. Worked: 26.0 kN, 0.491 kg/s gives 18.87 mg/N s (0.666 lb/lbf h) and eo = 237/(18.87e-6 x 43.1e6) = 0.292.
- **Wait, what? (surprise 3)** "The same engine has TSFC 10.9 on the runway and 18.9 at cruise. It looks 70% worse in the air. Yet on the runway its overall efficiency is exactly zero, and at cruise it is 29%. TSFC is fuel per unit of force, and force is cheap to make when the air comes in slowly. Never compare TSFC at different speeds."
- **Try it.** The trade-off carpet (inline). Task 1: "Find the lowest TSFC you can at TET 1,600 K." (Learner pushes BPR up.) Task 2: "Now you must fit under a wing: specific thrust at least 150." (The best point is now near BPR 8.) The dot's trail shows the path. Level 3: switch flight Mach to 1.6 and watch the carpet reverse its advice (low BPR wins).
- **Go deeper.** Uninstalled versus installed TSFC; the TSFC bucket at part power (case E); SFC loops; why military specs quote thrust per frontal area; thrust-specific versus power-specific measures for turboprops. Refs: Walsh & Fletcher ch. 6; Mattingly ch. 1 and 5; Kurzke & Halliwell part A.
- **Check yourself.**
  1. High specific thrust means: a small engine for its thrust (correct). Low fuel burn: "Usually the opposite: fast jets waste energy." A quiet engine: "Fast jets are loud."
  2. Engine A: TSFC 11 at rest. Engine B: 17 at Mach 0.8. Which is more efficient? Cannot say without matching speeds (correct). A: "TSFC falls at low speed for every engine." B: "It may be, but these numbers do not prove it."
  3. TSFC 16 mg/N s at 237 m/s, LHV 43.1 MJ/kg. Overall efficiency? 34% (correct). 16%: "That is the TSFC number, not an efficiency." 66%: "Check the division: 237/(16e-6 x 43.1e6)."

#### c5 Component losses and polytropic efficiency (Advanced)

- **Hook.** "Climbing a sand dune: every step slides back a little, and a tired climber slides more." Fact: "A compressor whose every stage is 90% efficient is only about 84.5% efficient overall at a pressure ratio of 30."
- **Intuition toy: the stage stacker.** A staircase of compressor stages; slider for the number of stages (pressure ratio) with each step's efficiency fixed at 90%. A second staircase going down for the turbine. Readouts: overall (isentropic) efficiency for each. The compressor's overall figure falls as you add stages; the turbine's rises. Explanation in words: "Friction in an early compressor stage leaves the air hotter, and hot air is harder to squeeze, so later stages pay for earlier sins. In a turbine the leftover heat can still do work in the next stage." Predict card: "Every stage 90%. Is the whole compressor better, worse or exactly 90%?"
- **In the engine.** Scene `cycle` with the T-s diagram and its ideal ghost. Callouts: the rightward lean of the real compression and expansion lines; the pressure drop across the combustor (about 4 to 5%); duct and jet-pipe losses; cooling air that skips the combustor.
- **Maths.** (a) Isentropic efficiency of a compressor: ideal work over real work. (b) Why it is a poor yardstick: it depends on pressure ratio for the same quality of blading. (c) Polytropic (small-stage) efficiency: `T2/T1 = PR^((g-1)/(g ep))` for a compressor, `T2/T1 = PR^(-(g-1) ep/g)` for a turbine. (d) Convert: `eta_is,c = (PR^((g-1)/g) - 1)/(PR^((g-1)/(g ep)) - 1)`. (e) Combustor: `p4 = pi_b p3`, and what a 1% pressure loss costs in TSFC (computed live, about 0.2 to 0.3%). Worked: PR 30, ep 0.90: temperature ratio 2.944 against 2.643 ideal, `eta_is` = 0.845; turbine PR 4, ep 0.90, gamma 1.333: `eta_is` = 0.915.
- **Wait, what? (surprise 5)** shown with the stacker: "Same 90% blading. The compressor scores 84.5%, the turbine 91.5%. Neither number says who designed better blades, which is exactly why designers use polytropic efficiency."
- **Try it.** "Where does a point of efficiency matter most?" Five buttons take 1 point off the fan, booster, HPC, HPT or LPT; a bar chart shows the TSFC penalty at fixed thrust (computed live). The learner ranks them first (drag to order), then reveals. Level 4: the same as exchange rates in a table (percent TSFC per point), the cycle designer's everyday tool.
- **Go deeper.** Entropy generation as the common currency of loss; cooling-air penalties and the definitions of turbine efficiency with cooling; why TET rises need cooling flows that eat the gain; reheat factor. Refs: Saravanamuttoo ch. 2; Walsh & Fletcher ch. 5 to 6; Cumpsty ch. 11; Kerrebrock ch. 3.
- **Check yourself.**
  1. Two compressors with the same polytropic efficiency, pressure ratios 10 and 40. Isentropic efficiency is: lower for the 40 (correct). The same: "That is the trap polytropic efficiency exists to avoid." Higher for the 40: "That is what happens in turbines."
  2. On a T-s diagram a real compression line: leans toward higher entropy (correct). Is vertical: "Vertical is ideal." Leans left: "Entropy cannot fall without removing heat."
  3. Combustor pressure loss hurts because: the turbine and nozzle have less pressure ratio to expand through (correct). It wastes fuel directly: "The fuel energy is still released." It cools the gas: "Temperature is set by the fuel added."

#### c6 Parametric on-design analysis (Advanced)

- **Hook.** "Writing a recipe for one exact dinner before you ever cook it." Fact: "Three numbers, bypass ratio, pressure ratio and turbine temperature, fix most of what an engine will ever be."
- **Intuition: three dials, three walls.** The stage in Design mode with three sliders only. Each dial has a wall the learner runs into by dragging: TET hits "metal": above about 1,900 to 2,000 K cooling air climbs steeply (the cooling slider auto-follows: `cool = clamp(0.03 + 0.00022 (T4 - 1,300), 0.03, 0.22)` when "Auto cooling" is on); OPR hits "compressor exit heat" (T3 above about 1,000 K) and tiny last blades (a blade-height readout from the profile: under 15 mm goes amber); BPR hits "fan size" (diameter readout, ground-clearance line at 2.1 m for a single-aisle) and "the core runs out of energy".
- **In the engine.** Scene `design` with the ghost outline of the starting preset. Callouts walk the morph: the fan growing, the core shrinking, LP turbine stages being added.
- **Maths.** The whole of section 5.4 as a guided, collapsible 17-step calculation with the learner's live numbers on the right of every step (this is the page's reference derivation, linked from the notebook). Then two analytic insights: optimum FPR where `V19/V9` is about `ep_f x ep_lt`; and why the best BPR rises with TET (more core power per kg to spend on bypass air).
- **Wait, what? (surprise 1)** as a Predict card first: "Fixed engine layout: BPR 5.3, FPR 1.65. You raise turbine temperature from 1,300 to 1,800 K. Fuel per unit thrust goes: down / stays / up?" Reveal with the budget bar: thermal efficiency rises 0.39 to 0.46, yet TSFC worsens 18.7 to 21.9 mg/N s (case J), because the extra energy comes out as a faster core jet and propulsive efficiency falls 0.76 to 0.54. "Hotter is only better if you also grow the fan to spend the extra energy gently. Temperature and bypass ratio must rise together. That sentence is the history of the turbofan since 1960."
- **Try it: beat the LEAP.** Constraints shown as walls: T3 at most 1,000 K at the hot-day take-off check, fan diameter at most 2.1 m, TET at most 1,750 K at cruise. Goal: TSFC under 16.0 with specific thrust at least 115. A "design review" card grades the attempt: TSFC, fan diameter, stage count, cooling flow, and one sentence of advice. Presets are shown as ghosts on the carpet.
- **Go deeper.** Design-point choice (top of climb versus cruise versus take-off); multi-point design; technology-level curves for polytropic efficiency against size and entry-into-service year; the core-size effect (small blades lose efficiency: why ultra-high OPR is hard on small engines). Refs: Mattingly, Heiser, Pratt ch. 4; Walsh & Fletcher ch. 6; Kurzke & Halliwell; Saravanamuttoo ch. 3; Guha 2001.
- **Check yourself.**
  1. Raising TET alone at fixed BPR and FPR mostly: raises specific thrust but can worsen TSFC (correct). Always lowers TSFC: "Thermal efficiency rises, but the faster core jet wastes more; see the budget bar." Changes nothing: "It changes a great deal."
  2. Raising BPR at fixed TET eventually fails because: the LP turbine cannot extract enough energy from the core (correct). The fan stalls: "That is an off-design matter." Fuel will not burn: "The combustor is unaffected."
  3. Optimum fan pressure ratio falls as BPR rises because: the same core energy is spread over more air (correct). Big fans are weaker: "It is an energy split, not a strength limit." Noise rules: "Noise likes low FPR too, but the optimum is thermodynamic."
- Hands-on link: exercise 1 (the Python model and the BPR sweep).

#### c12 Cycle tools: GasTurb, NPSS, pyCycle (Advanced)

- **Hook.** "A spreadsheet built only for engines, with a solver that never gets bored." Fact: "The model you have been dragging has about 30 equations. An industry cycle deck has tens of thousands of lines and is a legal deliverable between engine and aircraft makers."
- **Intuition toy: be the solver.** The off-design problem with the solver switched off. The learner sees one residual bar: "LP shaft: turbine power minus fan power", and drags FPR by hand until it reads zero (within 0.5%). A counter shows attempts. Then the button "Let Newton do it" animates the solver's guesses as dots converging in 4 or 5 steps on a small residual-versus-FPR plot. Line: "Every cycle tool is this: components that each know their own physics, and a solver that adjusts the unknowns until every shaft and every throat agrees."
- **In the engine.** Scene `design`: the engine drawn as a chain of labelled blocks over the 3D model (Inlet, Fan, Splitter, LPC, HPC, Burner, HPT, LPT, Nozzles, two Shafts), the same blocks as a pyCycle model. Tapping a block shows its inputs, outputs and its one equation from section 5.
- **Maths.** Residual form: independents (FPR, piH, piL, or in tools: BPR, flows, speeds, map R-lines) and dependents (shaft power balances, flow continuity at throats, nozzle area). Newton's method in one dimension, then the Jacobian idea in words. Why pyCycle is different: analytic derivatives through the whole cycle, so gradient-based optimisers can handle hundreds of design variables (pyCycle paper). Thermodynamic properties by chemical equilibrium (CEA) or tables instead of constant cp.
- **Try it.** A three-column "Rosetta" table: the learner's Python (from exercise 1), pyCycle element, GasTurb or NPSS name, for each block. Then a two-question matching game (drag "Burner" to its pyCycle class `pyc.Combustor`, etc.). Tool cards with honest one-liners: GasTurb (commercial, the fastest way to a credible cycle, superb map handling); NPSS (industry standard in the US, object-oriented, licensed through SwRI's consortium); pyCycle on OpenMDAO (open source, NASA, built for optimisation); also noted: PROOSIS (Europe), GSP (NLR), TURBOMATCH (Cranfield), and T-MATS (NASA, for control studies in Simulink).
- **Go deeper.** Model fidelity ladder (0-D cycle, 1-D mean line, zooming to CFD); map scaling and beta lines (Kurzke 1996); model-based definitions and customer decks (SAE AS681); coupling cycle to mission and airframe in OpenMDAO. Refs: pyCycle paper; OpenMDAO paper; Kurzke & Halliwell; Walsh & Fletcher ch. 5 and 7.
- **Check yourself.**
  1. What does the solver do in an off-design run? Adjusts unknowns until shaft powers and throat flows balance (correct). Integrates the engine through time: "That is a transient run; steady off-design is a root-finding problem." Looks up the answer in a table: "Maps are tables, but the matching is solved."
  2. pyCycle's main advantage for design optimisation: analytic derivatives (correct). It is the most accurate: "Accuracy depends on the maps and inputs you give any tool." It needs no thermodynamic data: "It uses equilibrium chemistry or tables."
  3. Your Python model and pyCycle disagree by 3% in TSFC at the same inputs. Most likely cause: constant cp and gamma against real gas properties (correct). A bug in pyCycle: "Possible, but check your assumptions first." Rounding: "Rounding gives parts in a million, not 3%."
- Hands-on link: exercise 2 (the pyCycle rebuild).

#### c7 Off-design and component matching (Graduate)

- **Hook.** "Two riders on a tandem: neither can pedal at their own pace." And for choking: "Put your thumb over the end of a hose. Past a point, the thumb decides the flow, not the tap." Fact: "Throttle back at cruise and this engine's bypass ratio rises from 5.3 to about 7, with no moving part changing shape."
- **Intuition toy: the tandem and the gate.** A compressor and a turbine drawn as two cogs on one shaft with a pipe between them ending in a narrow gate (the turbine nozzle throat). Slider: fuel. The learner sees three constraints light up as chips: same speed (one shaft), same flow (what goes in must come out through the gate), power balance (turbine gives what the compressor takes). With the gate choked, the flow through it depends only on pressure and temperature upstream: "The turbine is a fixed-size hole. To push more gas through a fixed hole you need more pressure or cooler gas." Predict card: "You add fuel. The gas at the gate gets hotter and bulkier. To get it all through, the pressure upstream must: rise / fall?" (Rise: so the compressor is pushed up its map. That is the running line.)
- **In the engine.** Scene `matching`, Fly mode. Throat rings at 4, 45, 19 and 9 glow white when choked. Throttle lever on the stage; chips show BPR, OPR, N1, N2 moving. Then the compressor map inline card (steady controls only: throttle).
- **Maths.** (a) Corrected flow and corrected speed: why maps use `m sqrt(T)/p` and `N/sqrt(T)` (Mach-number similarity, one line). (b) Choked throat: `m sqrt(T4)/p4 = constant`. (c) Flow compatibility: `m sqrt(T25)/p25 = K (p3/p25)/sqrt(T4/T25)`: straight lines of constant `T4/T25` fanning out from the origin of the map; draw them on the map as faint rays. (d) Work compatibility with two choked throats in series: the HP turbine's pressure ratio and temperature ratio are fixed, so compressor temperature rise is proportional to T4. (e) Combine (c) and (d): one unique running line, whatever the flight condition: "The core does not know whether it is at take-off or cruise. It only knows `T4/T25`." (f) LP spool: the unchoked bypass nozzle lets the fan running line move with flight Mach (level 5 fold). Worked: case E numbers as a table (T4 1,430 to 1,130 K: thrust 26.0 to 12.4 kN, BPR 5.30 to 6.95, OPR 30 to 17.5, N1 100 to 80%, N2 100 to 89%).
- **Wait, what? (surprise 6)** "Bypass ratio is not a constant of the engine. At part power the core's appetite falls faster than the fan's, so the same hardware becomes a higher bypass engine. At take-off on a cold day it becomes a lower one."
- **Try it.** On the map: "Put the engine at 85% N2." Then: "Now close the turbine throat by 3%" (a slider for turbine capacity): the learner predicts which way the running line moves (up, toward surge) and checks. Then nozzle area +10% for the fan map (level 5): the fan running line drops; this is the variable-area fan nozzle idea for low-FPR fans.
- **Go deeper.** Real maps, beta lines, map scaling; unchoked turbines at low power; variable geometry (VSVs, VBVs, variable area nozzles); three-spool matching; matching with bleed and power offtake (more-electric aircraft); the "throat areas are the designer's control knobs" viewpoint. Refs: Saravanamuttoo ch. 8 to 9; Walsh & Fletcher ch. 5 and 7; Cumpsty ch. 12; Mattingly ch. 8; Kurzke 1996.
- **Check yourself.**
  1. Why is there a single running line for the core? Two choked throats fix the turbine's work ratio, so compressor state depends only on T4/T25 (correct). The control system enforces it: "The control picks the point on the line; physics draws the line." Compressors only work on one line: "They work anywhere on the map below surge."
  2. Turbine nozzle throat area reduced. The compressor running line moves: toward surge (correct). Away from surge: "A smaller exit hole backs pressure up." Not at all: "Throat area is the strongest matching knob there is."
  3. At constant T4, climbing to colder air makes T4/T25: larger, so the core runs at higher corrected speed (correct). Smaller: "T25 fell; the ratio rose." Unchanged: "Only if T4 were lowered in step."
  4. Corrected flow matters rather than actual flow because: it fixes the Mach numbers inside the machine (correct). It includes fuel: "It does not." It is easier to measure: "It is computed from the same measurements."
  5. Throttling back raises bypass ratio because: core flow falls faster than bypass flow (correct). The fan speeds up: "It slows." A valve opens: "No hardware moves in this model."

#### c8 Ratings and performance maps (Graduate)

- **Hook.** "A car feels weaker on a hot mountain road." Twist: "A van with a speed limiter: on a cool day it holds back on purpose, so on a hot day you still get what was promised." Fact: "On a 30 degree C day at sea level this engine's turbine runs about 80 K hotter than on a 15 degree day to give the same take-off thrust."
- **Intuition toy: the promise line.** A chart of take-off thrust against outside air temperature (-20 to 50 degrees C). The learner drags a thermometer. Two curves: "what the hardware could give" (falling with temperature, limited by T4 or EGT) and "what is promised" (flat up to the corner point at ISA + 15, 30 degrees C at sea level, then falling along the temperature limit). An EGT bar beside it climbs toward the redline as the day warms, touches it at the corner point, and stays there beyond it while thrust falls. Predict: "It is 5 degrees C. The engine could give 8% more than its rating. Does the pilot get it?" (No: the rating is a promise and a life budget. Running cooler on cold days is what makes turbine blades last.)
- **In the engine.** Scene `flight`. Rating chips: Take-off (5 minutes; 10 with an engine out, about), Maximum continuous, Maximum climb, Maximum cruise, Flight idle, Ground idle; each sets T4 by `CYC.rate`. Altitude and Mach sliders. Callouts: thrust lapse with altitude (density) and with speed (ram drag), N1 as the thrust-setting parameter the pilot sees.
- **Maths.** (a) Thrust scales with ambient pressure at fixed non-dimensional operating point: `F/delta = f(N/sqrt(theta), M)`; define `theta = T/288.15`, `delta = p/101,325`. (b) Hot day: same N gives lower `N/sqrt(theta)`. (c) Flat rating: hold thrust by raising T4 with outside temperature until the limit; corner point (kink) temperature. (d) Derate and assumed temperature (flex) take-off: telling the engine it is hotter than it is to save life (level 4). Worked: case F table (T4 1,518 to 1,790 K for 0 to 50 degrees C at 122.2 kN: about 5.4 K of T4 per degree) and case G lapse (92.7 kN static to 26.0 kN at top of climb at the same T4).
- **Try it.** "Plan a take-off from a hot, high airport": sea level becomes 1,600 m (Denver-like, about) at 32 degrees C. The learner reads available thrust from the carpet of thrust against altitude and Mach (drawn from `offDesign`), compares with the 115 kN needed, and chooses: reduce payload, wait for the evening, or accept a longer runway. Feedback is numeric. Level 4: choose an assumed temperature for a light aircraft on a cool day and see the EGT margin saved.
- **Go deeper.** EPR versus N1 as thrust-setting parameters; rating structures and bump ratings; thrust management tables and the FADEC's role (link to the controls module); how ratings trade against time on wing; Reynolds number lapse at altitude. Refs: Walsh & Fletcher ch. 2 and 7; Kurzke & Halliwell; Mattingly, Heiser, Pratt ch. 2 to 3.
- **Check yourself.**
  1. Flat rating means: the same rated thrust up to a corner temperature (correct). Thrust is the same at all altitudes: "It is about outside temperature at one altitude." The engine always runs at its temperature limit: "Only at and beyond the corner point."
  2. On a day colder than the corner point, at rated take-off thrust the turbine runs: cooler than its limit (correct). At its limit: "That happens at the corner point." Hotter: "Cold air needs less T4 for the same thrust."
  3. Thrust falls with altitude mainly because: air density falls, so mass flow falls (correct). The fuel is colder: "Not the main effect." Gravity is weaker: "By a few tenths of a percent."

#### c9 Mission analysis and engine sizing (Graduate)

- **Hook.** "Choosing a car for your commute, not its top speed." Twist: "Packing water for a long hike: every bottle you do not need also saves the effort of carrying it." Fact: "An airliner on a long flight can take off with 40% of its mass as fuel, and burns fuel in the first hour just to carry the fuel for the last."
- **Intuition toy: the hike.** A hiker, a trail of adjustable length, bottles of water. Water needed per km grows with pack mass. The learner adds distance and watches the bottles needed grow faster than the distance (the logarithm, felt before it is named). A switch "better engine: 1% less water per km per kg" shows the saving compounding.
- **In the engine.** Scene `flight`: the engine against a mission profile ribbon (taxi, take-off, climb, cruise, descent) with a dot moving along it; at each phase the stage engine runs at that phase's condition via `offDesign` and the budget bar and TSFC change. Callout: "The engine spends most of its life at part throttle in thin cold air. Design for that."
- **Maths.** (a) Cruise balance: thrust = drag = weight/(L/D). (b) Fuel flow = TSFC x thrust. (c) Integrate `dW/W = -(g TSFC/(V L/D)) dx`: the Breguet range equation `R = (V/(g TSFC))(L/D) ln(W1/W2)`. (d) Range factor in km as a single figure of merit. (e) Sizing: thrust required at top of climb (drag plus climb gradient), at take-off (field length, engine-out climb), and how lapse links them. Worked: section 7.4 check values (range factor 23,649 km; 13,515 kg for 4,500 km; +1% TSFC is +123 kg).
- **Try it.** The mission playground (7.4): press "-1% TSFC" and read the three consequences; then the sizing strip: "Make all three gauges green with the smallest engine." Then raise BPR and see top of climb go red first.
- **Go deeper.** Engine-airframe exchange rates and why TSFC, mass and drag are traded in one currency (block fuel or cost); step climbs and cruise-climb; constraint diagrams (thrust loading against wing loading); mission-weighted multi-point optimisation; climate metrics beyond CO2 (contrails, NOx) as a pointer. Refs: Mattingly, Heiser, Pratt ch. 2 to 3 and 6; Cumpsty ch. 2 and 8; Walsh & Fletcher ch. 1 to 2.
- **Check yourself.**
  1. In Breguet's equation, range depends on the mass ratio through: its logarithm (correct). Linearly: "Each extra tonne of fuel must itself be carried, so returns diminish." Its square: "That would make long range easy."
  2. Which point usually sizes a high bypass engine's fan? Top of climb (correct). Take-off: "Take-off usually sets the temperature and the core." Cruise: "Cruise needs less thrust than top of climb."
  3. A new engine has 2% better TSFC but each is 300 kg heavier. Worth it on a long route? It depends on the exchange rate between mass and TSFC for that mission (correct). Always: "On a very short route the mass can win." Never: "On long routes TSFC dominates."

#### c10 Transient performance (Graduate)

- **Hook.** "Stamp on the accelerator and the engine needs a moment." Twist: "Spin a heavy playground roundabout: push too hard too soon and your feet slip." Fact: "A go-around needs most of take-off thrust within about 8 seconds of flight idle. The HP spool alone, at about 14,500 rpm, stores about 8 MJ: about the kinetic energy of a 30-tonne lorry at 80 km/h. You cannot change that in an instant." (Check: 0.5 x 7 kg m2 x (1,514 rad/s)^2 = 8.0 MJ; 0.5 x 30,000 x 22.2^2 = 7.4 MJ.)
- **Intuition toy: the roundabout.** Top view of a roundabout (the spool) and a person pushing (the turbine's surplus torque). Slider: push strength. A grip meter (surge margin): pushing harder at low speed slips. The best strategy, found by play: push just under the slip limit all the way. That is an acceleration schedule.
- **In the engine.** Scene `matching`, with the compressor map inline. The learner presses "Slam" and watches both: on the engine, the combustor flares instantly while the spools lag; on the map, the excursion toward surge.
- **Maths.** (a) Spool dynamics: `I omega d(omega)/dt = P_turbine - P_compressor`. (b) Why the path bends toward surge: extra fuel raises T4 at once; the choked turbine throat passes less corrected flow per unit pressure; pressure rises at nearly constant speed. (c) Fuel schedule as `Wf/p3` against corrected N2: an accel limit below the surge line and a decel limit above the flame-out line. (d) Surge margin stack-up: what eats the margin (transients, inlet distortion, deterioration, tip clearances, control tolerances, Reynolds effects), with typical allowances that sum to the 20 to 25% design margin (table, level 4, each "about"). (e) Heat soakage: metal absorbs heat during an acceleration, acting like a short-lived efficiency loss; clearances lag. Worked: from the map lab run: time from idle to 95% speed with the limiter, peak margin use.
- **Wait, what?** (bonus) "The danger in a hard acceleration is too much fuel, not too little air. The compressor surges because the hot gas cannot escape through the turbine fast enough."
- **Try it.** The compressor map lab (7.3) with a mission: "Get from idle to 98% speed in under 6 seconds without surging." Tools unlocked in order: raw slam (it surges), the fuel limiter, handling bleed, variable stators. A scoreboard shows time and minimum margin. Level 5: draw your own accel schedule as a curve on the map with three control points.
- **Go deeper.** Volume dynamics and when they matter; bodie (hot re-slam) manoeuvres; rotating stall versus surge and recovery; power offtake during transients in more-electric engines; transient tip clearance and active clearance control; certification rules for response time. Refs: Walsh & Fletcher ch. 8; Saravanamuttoo ch. 9; Kurzke & Halliwell; link to controls module concepts.
- **Check yourself.**
  1. During a hard acceleration the HP compressor's operating point moves: toward the surge line (correct). Away from it: "That happens in a deceleration." Along the steady running line: "Only if you move the throttle very slowly."
  2. What limits how fast fuel can be added? Surge margin and turbine temperature (correct). Fuel pump size: "Pumps are sized with room to spare." Spool friction: "Negligible next to inertia."
  3. Opening a handling bleed helps at low speed because: it lowers the running line away from surge (correct). It cools the turbine: "It raises turbine temperature for the same speed." It speeds the spool directly: "It costs power."

#### c11 Deterioration and gas path analysis (Graduate)

- **Hook.** "A runner slowing with age, and a coach working out which muscle is weak." Twist: "A doctor never trusts one reading. Pulse, temperature and blood pressure together name the illness." Fact: "Airlines watch one number above all, EGT margin: how many degrees remain between the hottest take-off and the limit. A new engine may have about 75. It comes off the wing when it nears zero."
- **Intuition toy: the patient chart.** Three vital-sign dials for a person, and three illnesses with their patterns (fever: temperature up, pulse up; and so on). The learner matches pattern to illness, then the same game with EGT, N2 and fuel flow for an engine. The transfer is immediate.
- **In the engine.** Scene `matching`. Wear slider per module (fan erosion, compressor fouling, turbine tip rub, nozzle guide vane erosion) with pictures of each mechanism as small SVG vignettes (dirt on blades, opened tip gap, burnt leading edge). As the learner wears a module, the chips drift and the EGT margin bar shrinks. Then the EGT margin strip (7.5).
- **Maths.** (a) Health parameters: an efficiency and a flow capacity change per module. (b) Small-change model: `z = H x + noise`: the influence coefficient matrix, shown as the fingerprint table (case L) with bars. (c) Why it is hard: more unknowns than sensors, noisy sensors, sensor faults that look like engine faults. (d) Weighted least squares with a prior; the Kalman update as the same thing done flight after flight. (e) Trend monitoring: snapshots at stable cruise, corrected to standard day, compared with a baseline. Worked: HPC -2 points gives EGT +22 K, N2 +1.1%, T3 +9 K, p3 -1.7%, fuel flow about unchanged at fixed N1.
- **Try it.** Engine detective (7.5), cases 1 to 6 inline; all 10 in the Lab.
- **Go deeper.** Non-linear and model-based methods (tracking filters, constrained Kalman filters), adaptive on-board engine models, data-driven prognostics on NASA C-MAPSS, sensor selection, digital twins, maintenance economics of water wash and shop-visit workscope. Refs: Urban 1973; Volponi 2014; Saxena et al. 2008; Walsh & Fletcher ch. 7; Kurzke & Halliwell part on model-based diagnostics.
- **Check yourself.**
  1. EGT up 20 K and N2 up 1% at the same N1 points to: the HP compressor (correct). The HP turbine: "That would slow N2." The fan: "Fan loss lowers fuel flow and barely moves EGT here."
  2. Only the EGT reading changed; nothing else moved. Most likely: a sensor fault (correct). HP turbine damage: "Real damage moves several readings together." Fuel quality: "It would show in fuel flow."
  3. Why does the estimator need a prior? Fewer sensors than unknowns, so many fault mixes fit equally well (correct). To run faster: "Speed is not the issue." Because sensors are perfect: "They are noisy, which is a second reason."

#### c13 Adaptive cycles and cycle optimisation (PhD / research)

- **Hook.** "A car that switches between sport and eco mode mid-journey." Twist: "A road with a reversible middle lane." Fact: "The XA100 adaptive engine was run with stated goals of about 25% better fuel efficiency and about 10% more thrust than the fighter engine it could replace, by adding a third stream of air that it can open or close in flight."
- **Intuition toy: one mission, two engines, or one engine that changes.** A fighter mission strip: take-off, subsonic cruise out 900 km, supersonic dash, loiter, return. Two fixed engines to choose from (low bypass "sport": great dash, thirsty cruise; moderate bypass "eco": frugal cruise, weak dash) with a fuel gauge emptying along the mission. Neither completes it with reserve. Third option: adaptive, which the learner switches by hand at each leg. It completes the mission. (Level 1 and 2 learners stop here and have the idea.)
- **In the engine.** Scene `adaptive`: the F135-like preset gains a third annular duct outside the bypass. A lever "third stream" from closed (BPR about 0.6, FPR high) to open (effective BPR about 1.1): the stage shows the three streams by temperature, and the third stream wrapping the hot parts ("it is also a heat sink for the aircraft's electronics: about twice the cooling capacity is the stated aim").
- **Maths.** Level 5. (a) Why a fixed cycle is a compromise: specific thrust wanted at one point, TSFC at another; show both points on the carpet with the fixed engine's dot unable to be in two places. (b) Variable cycle as extra degrees of freedom in matching: variable areas and a third stream change BPR and FPR at constant core state; in the page's model this is approximated by re-running `design` with the same core (OPR, T4, core flow) and a different BPR and FPR, flagged as an approximation. (c) Optimisation: choose `x = (BPR, FPR, OPR, T4, sizing)` to minimise mission fuel subject to constraints `T3 <= limit`, `T4 <= limit`, thrust at each point, diameter; with analytic gradients (pyCycle) and a mission model. (d) Under uncertainty: component efficiencies and technology limits are distributions, not numbers; minimise expected fuel plus a penalty on the chance of missing a requirement (robust and reliability-based design, chance constraints, with Monte Carlo or polynomial chaos to propagate).
- **Try it: roll the dice.** The learner picks a design on the carpet (their "deterministic optimum" is offered as a button). Press "Build 200 engines": each draw perturbs polytropic efficiencies (sigma 0.5 point), cooling flow (sigma 1 point) and achieved TET capability (sigma 15 K); a histogram of TSFC and a counter "17% of your engines miss the thrust requirement" appear. Task: "Find a design where fewer than 5% miss, at the lowest average fuel." The learner discovers that the robust optimum sits back from the constraint walls. One line of reflection: "A real programme pays for this margin in fuel on every flight, or pays for a redesign. That is the trade."
- **Go deeper.** ADVENT, AETD and AETP programmes and the XA100 and XA101 demonstrators; variable-area bypass injectors and FLADE stages; civil cousins: variable-pitch fans, variable-area fan nozzles, open rotors, and boundary-layer ingestion as "the cycle reaching into the airframe"; hybrid-electric power transfer between spools as another adaptive degree of freedom; open questions: map uncertainty at off-design, transient control of mode transitions, multidisciplinary optimisation with thermal management, certifying an engine whose cycle is not fixed. Refs: pyCycle paper; OpenMDAO paper; Kurzke & Halliwell (variable cycles); Mattingly, Heiser, Pratt ch. 4 to 5; Epstein 2014. The builder adds two verified open-access references on three-stream cycle analysis and on robust engine cycle design (for example from the NASA Technical Reports Server), or leaves the list as it is.
- **Check yourself.**
  1. What does the third stream change in flight? The effective bypass ratio and fan pressure ratio seen by the cycle (correct). The fuel type: "No." The number of spools: "The spools are unchanged."
  2. Why is a fixed-cycle fighter engine a compromise? Dash wants high specific thrust; cruise and loiter want low TSFC (correct). Fighters are small: "Size is a result, not the reason." Afterburners are inefficient: "True, but a separate matter."
  3. A robust optimum differs from the deterministic one because: it keeps margin from constraints that uncertain parameters might cross (correct). It ignores constraints: "The opposite." It always has higher BPR: "Not in general."

### 9.3 The six "Wait, what?" moments (index)

| No. | Where | The surprise | Model evidence |
|---|---|---|---|
| 1 | c6 | Hotter turbine, worse fuel burn at fixed bypass ratio | Case J |
| 2 | c3 | The fan makes most of the thrust; the core sets the fuel bill | Fan share 0.60 and 0.75 |
| 3 | c4 | TSFC looks far better on the runway, where efficiency is zero | Cases A and D |
| 4 | c1 | Ram drag is bigger than net thrust | 35.6 against 26.0 kN |
| 5 | c5 | The same 90% blading scores 84.5% as a compressor and 91.5% as a turbine | 5.4 formulas |
| 6 | c7 | Throttle back and bypass ratio goes up | Case E |

---

## 10. Fallback, accessibility, phone, themes

### 10.1 The flat engine (no WebGL or no CDN). It must still be good.

One function `drawSection(svg, state)` draws a side-elevation cutaway of the same parametric engine from the same `profile(state)` (upper half full section, lower half outline), in SVG, on the same night stage. It is used four ways: the loading blueprint, the no-WebGL stage, the reduced-motion stage option, and small "strip" thumbnails in the sheet.

- Gas path filled with a horizontal gradient built from the ramp at each station's temperature, so the heat picture is the same as 3D.
- Blade rows as quadrilaterals (LP spool blue-grey, HP spool warm grey); they shimmer between two opacities at the spin rate (frozen under reduced motion).
- Flow as dashed streamlines whose `stroke-dashoffset` speed follows local velocity; dash length encodes speed when motion is off.
- Jets as gradient wedges with length proportional to wake speed; choke diamonds as two bright bands.
- Station chips, force arrows, capture stream tube, throat rings: the same HTML and SVG overlays as 3D, positioned from the same x coordinates.
- Morphing with sliders works exactly as in 3D (the SVG is regenerated per input; under 4 ms).
- Scenes change the `viewBox` instead of the camera (same eight scenes).
- Every interactive, instrument, lesson and quiz works identically. Only orbiting is missing; the note says so in one line.

**Decision: the 2D engine is the first thing drawn on every load** (as a blueprint), and 3D replaces it with a 400 ms cross-fade when ready. So the first 30 seconds never waits for the CDN.

### 10.2 Reduced motion

Section 4.4 rules, plus: hero timeline shows all text at once; transients become scrubbable traces; the "Build 200 engines" histogram appears complete; no parallax, no camera flights, no pulsing thumb. A "Motion" toggle in the stage controls lets the learner turn motion on for one interaction.

### 10.3 Keyboard and screen readers

- Everything reachable by Tab in reading order: top bar, stage controls, chips, sheet. Visible focus rings (white on stage, `--accent` on sheet), as the tree.
- Keys: `[` and `]` previous and next concept; `1` to `7` jump to a step; `L` toggle Lab; `H` home; `?` shows the key list. Sliders as native ranges. Charts: draggable points are also focusable with arrow-key control and an `aria-valuetext`.
- One polite live region announces model results after a slider settles (debounced 600 ms): "Bypass ratio 9. Fuel per unit thrust 16.6, down 12 percent. Wake share 10 percent."
- Every chart has a text alternative sentence and a "Show as table" link that opens the station table (the T-s points, map operating point history, mission masses).
- Quiz feedback is announced; correctness is never colour-only (icons and words).
- Touch targets at least 44 px; chips and option buttons at least 48 px high.

### 10.4 Phone (390 px, also check 400 and 360)

- Stage band on top (2.3), chips reduced to numbered circles, readout strip on tap.
- Control desk as a one-slider drawer with a chooser row. Headline readouts collapse to two (Thrust, TSFC) with a swipe for the others.
- Sheet: 16 px side padding, 17/26 prose, equations wrap by stacking the words under the symbols; no horizontal scroll anywhere except the sticky link row and wide tables, which scroll inside their own container with a fade mask and a "swipe" hint the first time.
- Charts are at least 300 px tall and use the full width; T-s hides the bypass loop and isobar labels by default; the compressor map shows four speed lines instead of seven; the carpet shows 5 x 5 lines.
- Bottom bar: Prev, current step name (tap opens the step list), Next. The learned toggle moves into the step list and the end of the concept.
- The Lab on phone: engine top 38%, instrument middle, drawer bottom; tabs as a scrollable row.
- Performance: tier low by default under 600 px width; cycle model unchanged.

### 10.5 Themes

The stage is always night. The sheet follows `prefers-color-scheme`, overridden by the theme button, stored in `jet-mod-c.theme` (`'light' | 'dark' | null`) and applied as `html.theme-light` or `html.theme-dark` exactly as the tree's classes. Charts on the sheet use sheet tokens and the darker ramp text variants in light mode; charts in the Lab use stage tokens. Check both themes for every component in section 4.3, at 390 and 1280 px.

---

## 11. Data, state and code structure

### 11.1 Storage

| Key | Owner | Format | Use |
|---|---|---|---|
| `jet-tree-learned` | shared with the tree | JSON array of concept ids, e.g. `["a1","c1"]` | Read, add or remove only c1 to c13, write back the whole array |
| `jet-tree-prof` | tree | `'new' | 'student' | 'research'` | Read only, for the default level filter |
| `jet-mod-c` | this module | JSON: `{v:1, intro:1, level:'ess'|'stu'|'grad'|'all', theme, last:'c6-maths', quiz:{c1:[1,0,1,1,1]}, tries:{c1:true}, units:'K'|'C', lab:{preset, inputs}, detective:{solved:[1,2], streak:3}}` | Everything else |

All access through a `store` wrapper with try/catch and an in-memory fallback. Version field for future migration. "Continue where you left off" on home uses `last`.

### 11.2 Content as data

All lesson content lives in one `CONTENT` object (concepts in order, each with the seven steps as arrays of typed blocks: `p`, `hook`, `fact`, `toy`, `predict`, `callouts`, `eq`, `worked`, `try`, `wait`, `refs`, `quiz`, each with `level`). One renderer turns blocks into DOM. Toys and instruments register by name (`TOYS['skateboard']`, `INSTR['ts']`). This keeps the file small, makes the level filter trivial and lets a later editor fix copy without touching code. Numbers inside copy that come from the model use tokens such as `{{A.tsfc}}` filled at render time from the validation-case results, so prose and model cannot drift.

### 11.3 Script layout (one inline script, wrapped in a block, guarded boot like the tree)

`CYC` (model, pure) · `MAP` (compressor map and transient, pure) · `MIS` (mission, pure) · `GPA` (influence matrix, estimator, pure) · `PROFILE` (geometry from cycle, pure) · `SEC2D` · `GL3D` (only this touches WebGL) · `STATE` (single source of truth for engine inputs, mode, scene; pub-sub) · `UI` (router, sheet renderer, level filter, progress) · `TOYS` · `INSTR` · `TEST` (`window.__cyc = {selfTest, state, set, report}`).

One error must never blank the page: each toy and instrument mounts inside try/catch and, on failure, shows "This interactive did not load. The lesson text still works." Size budget: content 110 KB, model and instruments 70 KB, 3D and 2D engine 60 KB, UI and CSS 90 KB; total under 400 KB unminified. If over, minify whitespace in the script before cutting content.

---

## 12. Hands-on track (`modules/03-cycle-and-performance/exercises/`)

**Decision: plain `.py` files in "percent" cell format (`# %%`) plus Markdown worksheets, not `.ipynb`.** They run as scripts, open as notebooks in VS Code, Jupyter (via Jupytext) and Colab, and are readable in a diff. Only `numpy` and `matplotlib` are needed for exercises 1, 3 and 4. Solutions sit in `solutions/` and each worksheet says "try for 20 minutes before opening it".

The home view's Hands-on section shows four cards with time, level, what you need, and a link to the file (relative `exercises/...`; note beside it: "Opens the file. To run it, download the folder.").

| File | Contents |
|---|---|
| `README.md` | What is here, order, set-up (`python -m venv`, `pip install numpy matplotlib`; for exercise 2 `pip install openmdao om-pycycle`, with a note to check the pyCycle README for the current install line), how solutions are hidden, how each exercise maps to concepts. |
| `01_build_a_turbofan.md` | Worksheet, 9 steps, each with the idea in two lines, the equation, a "predict first" question, and the expected number to check against. Steps: (1) thrust from mass flow and velocities (c1); (2) ISA atmosphere and ram; (3) compressors with polytropic efficiency (c5); (4) combustor energy balance; (5) HP turbine from the work balance; (6) LP turbine driving fan and booster; (7) nozzles with the choking test; (8) thrust, TSFC, the three efficiencies and the energy budget (c3, c4); (9) sweeps: TSFC against specific thrust for BPR 0.5 to 15 at three turbine temperatures, reproduce surprise 1, and find the optimum FPR (c6). Stretch: add cooling air; add a mixed nozzle; variable cp(T). |
| `turbofan_cycle.py` | Starter. Constants, the `isa()` function given, then function stubs with docstrings and `raise NotImplementedError` (`compressor`, `burner`, `turbine_from_work`, `nozzle`, `design_point`). A `check()` block compares against `reference_values.json` and prints a tick or the first mismatch with a hint. A plotting cell for the carpet. |
| `reference_values.json` | Validation cases A, B, D, I, J, K from section 5.7 (inputs and expected outputs), the single source both the page test and the Python check use. |
| `solutions/turbofan_cycle_solution.py` | Complete model, the same equations and names as section 5.4, prints cases A and B as a station table, produces `carpet.png` and `ts_diagram.png`. Must match the page within 0.5%. |
| `02_pycycle_rebuild.md` | Worksheet: install; run pyCycle's own high bypass turbofan example first; then rebuild the CFM56-7B-like design point: map each of your functions to a pyCycle element (the Rosetta table from c12); set the same design inputs; compare station by station. Expected: thrust and TSFC within about 2 to 4% at first. Task: explain the gap (real gas properties), then close it to within 1% by giving your Python model a cp(T) polynomial for air and combustion products. Then: use the optimiser to minimise TSFC over FPR and BPR with a T4 limit, and compare with your carpet. Notes on GasTurb for those with a licence: the same design point in its two-spool unmixed turbofan template. |
| `pycycle_turbofan_starter.py` | An OpenMDAO `Group` skeleton with the element list in order and `TODO` connections; design-point only. |
| `solutions/pycycle_turbofan_solution.py` | Working design-point model and a comparison table printer. The builder must run it if pyCycle installs in the build environment; if it cannot be run, say so at the top of the file and in the build notes, and mark the exercise "untested against this pyCycle version". |
| `03_kitchen_table_experiments.md` | Two experiments with data sheets. **Balloon on a string** (c1): thread a straw on 5 m of taut string, tape a balloon to it, release; time it over a marked distance with a phone's slow-motion video; estimate mass flow from the balloon's volume and emptying time, jet speed from nozzle area, and compare thrust `m_dot x V` with a kitchen-scale reading of the balloon held nozzle-down on the scale. Vary nozzle size with a cut straw: bigger and slower against smaller and faster (c3 by hand). Safety: eye protection if balloons may burst, latex allergy note, keep the string above head height or flagged. **Bicycle pump heating** (c2, c5): seal the outlet (thumb on a football needle adaptor or a closed valve), ten fast strokes, feel the barrel base; if you have an infrared thermometer, log temperature against strokes; compare with `T2 = T1 PR^0.286` for the gauge reading and discuss why the measured rise is far less (heat soaks into the metal: the same heat soakage as c10). Then the spray-can cooling observation (short burst of a compressed-air duster onto a thermometer, outdoors). Safety, stated plainly: do not exceed the pump's or tyre's rated pressure; the barrel can get hot enough to hurt; never heat or puncture a pressurised can; dusters contain refrigerant: use outdoors, upright, short bursts, never toward skin or eyes; children work with an adult. |
| `04_engine_detective.md` + `gpa_starter.py` + `gpa_cases.csv` | Build the influence matrix by perturbing your exercise 1 model at fixed N1 (a simplified fixed-FPR version is given if the learner has not built off-design); solve six noisy cases by least squares, then with a prior; then try the first flights of one engine from NASA C-MAPSS FD001 (link and citation given; the file is not redistributed) and plot a health trend. |
| `solutions/gpa_solution.py` | Worked solution with the matrix, the estimates and plots. |

Each concept's "Go deeper" or "Try it" links to its exercise; exercise worksheets link back with the concept ids.

---

## 13. Build order and acceptance

### 13.1 Build order (stop and screenshot after each)

1. `CYC` with `selfTest` passing cases A to L under Node. Nothing else starts until this is green.
2. Page shell: tokens, layout classes, top bar, sheet, router, storage, level filter, progress sync with the tree.
3. 2D engine with morphing, chips, budget bar, control desk. Hero in 2D.
4. Content renderer and c1 to c4 complete with toys, T-s, carpet. Review these four against section 14 before going on.
5. 3D engine, scenes, particles, jets, heat view; cross-fade from 2D.
6. `MAP` and the compressor map lab; c5, c6, c12, c7, c8, c10.
7. `MIS`, `GPA`; c9, c11, c13; the Lab tabs.
8. Exercises: write, run the solutions, confirm numbers against the page.
9. Phone pass, reduced-motion pass, light and dark pass, keyboard pass.
10. Screenshot set and the critique checklist; fix; repeat until every line passes.

### 13.2 Acceptance tests

**Model**

- `__cyc.selfTest()` passes cases A to L within the stated tolerances, the map criteria of 7.3 and the Breguet check values of 7.4.
- No `NaN`, `Infinity` or `undefined` is ever rendered: sweep every slider to both ends in every mode and preset (automated in `selfTest`: 2,000 random states; every one either valid or one of the four named invalid states).
- Energy budget shares sum to 1.000 within 0.001 in every valid state.
- The Python solution prints the same case A and B values as the page within 0.5%.

**First 30 seconds**

- With the network blocked (no CDN, no fonts), the hero shows the engine (2D), both lines, the budget bar and a working BPR slider within 2 s on a mid laptop.
- Dragging BPR from 5.3 to 10.5 visibly grows the fan, shrinks the wake segment and lowers the TSFC readout by more than 10%.

**Every concept (13 times)**

- Has all seven steps; Hook and Intuition visible under Essentials; a working toy; a scene change on "See it in the engine"; a worked example whose numbers equal the model's; a Try it with a reachable goal and feedback; at least three quiz questions each with wrong-answer explanations; Prev and Next work; the tick writes to `jet-tree-learned` and appears in the knowledge tree after reload.

**Instruments**

- T-s: dragging points 3 and 4 changes OPR and TET and the engine responds within one frame; the ideal ghost differs visibly from the real line; hover linking works both ways.
- Map: every control in the 7.3 table produces the stated direction of movement; a raw slam surges; limiter, bleed and variable stators each demonstrably help.
- Mission: "-1% TSFC" changes trip fuel by between 0.8% and 1.2%.
- Detective: cases 1 to 5 are each solvable from the fingerprints alone; the estimator's largest bar is the true fault in cases 1 to 5; widening the prior visibly smears the estimate.

**Navigation and state**

- Sticky links, prev and next, back to tree (`../../knowledge-tree/index.html#module-C`), level filter, deep links (`#c7-maths`) and reload-in-place all work. Level filter never hides Hook or Intuition. No view shows more than about 15 items.
- Ticks made in the tree show here and the reverse; other modules' ids in `jet-tree-learned` are preserved (test with a seeded array).

**Layout and polish** (screenshots at 1280 x 800, 820 x 900, 390 x 844, light and dark: hero, home, c3 intuition, c6 maths, c7 with the map, Lab T-s, Lab detective, a quiz with a wrong answer shown)

- No text under 14 px; no overlapping labels or chips; no horizontal page scroll; tap targets at least 44 px; contrast at least 4.5:1 for text.
- Stage chrome covers at most 42% of the stage on `wide` and `pane` and at most 56% on `phone`.
- `#nogl` gives a complete, attractive page; `#rm` shows no motion except direct manipulation.
- 3D: 60 fps on a mid laptop at tier medium; under 150k triangles; morph on drag without visible stutter.
- File under 400 KB; only jsDelivr (three r147) and Google Fonts are fetched; `node --check` passes on the extracted script; no console errors in any view.

---

## 14. Critique checklist (for the builder, then for the designer's review)

Score each line pass or fail from screenshots and a real click-through. Any fail means rebuild that part, not patch it.

**The nine gate questions, made specific to this page**

1. **Teaches in 30 seconds?** A newcomer, given only the first screen and one drag, can say in their own words why a bigger fan burns less fuel.
2. **Do, not read?** Count the steps in each concept that have something to drag, press, predict or calculate. Minimum four of seven. No step is more than 120 words without an interaction or picture.
3. **Next step obvious?** On every screen, point to the one orange button. If there are two, or none, fail.
4. **14-year-old and PhD both stay?** Read c7 under Essentials: is it still a satisfying five minutes with no symbol on screen? Read c1 under Everything: does it reach thrust bookkeeping and control volumes? Both must be yes.
5. **Beautiful and calm?** Only two meanings of colour on any screen (act here, this hot) plus ok, warn, bad with icons. Nothing jitters. Numbers do not jump width (tabular numerals). Generous space around every chart.
6. **Perfect on a phone?** Do the hero, c3's boat, the T-s drag, the map slam and one detective case with one thumb at 390 px. Nothing needs zooming or two hands.
7. **Has it been seen?** The screenshot set of 13.2 exists, in both themes, and each was looked at by a person or reviewed line by line.
8. **Fully immersive?** The engine is visible on every lesson screen and reacts to that lesson's control. In the Lab it fills the screen. The flat view is clearly the backup.
9. **Proud next to the best?** Compare side by side with the knowledge tree page: same type, tokens, button shapes, motion. Then ask: is there any screen that looks like a textbook page with a widget bolted on? If yes, rebuild that screen around its interactive.

**Teaching quality**

- Each hook is something felt with the body, stated in under 25 words, and the lesson returns to it at the end of the Maths step ("so the oar was right").
- Each of the six surprises is preceded by a prediction, and the wrong prediction is treated kindly.
- Every equation has its plain-words twin beside it, and every symbol has a tooltip.
- Every worked number matches the stage. Change the preset and re-check one.
- Every "about" figure for a real engine has a source line in Go deeper; nothing is presented as manufacturer data.
- Quiz wrong-answer explanations teach the specific misconception, never "Incorrect, try again".
- The voice: warm, direct, "you" and "we", short sentences, no hype words, no jokes at the learner's expense.

**Truthfulness of the model**

- The page says once, plainly, what the model leaves out (5.5) and never implies it is a manufacturer's deck.
- Preset names end in "-like".
- Invalid inputs produce one of the four named teaching states, never a broken number.

**Applying it**

- A learner who finishes Act II can open `turbofan_cycle.py` and recognise every function from the page's 17 steps, with the same names.
- The kitchen experiments each have a number to measure, a prediction to compare it with, and a safety paragraph that comes before the steps.

---

## 15. Open points for the course lead

1. **Theme key.** This page keeps its theme choice in its own key. If the other modules agree a shared key (suggest `jet-theme`), switch to it.
2. **Tree deep links.** The tree already routes `#module-C` and `#concept-c1`. A reverse link from the tree's concept card to `modules/03-cycle-and-performance/index.html#c1` would complete the loop; that is a change to the tree, outside this spec.
3. **pyCycle solution** can only be marked tested if pyCycle installs in the build environment.
4. **Published engine figures** are quoted as "about" from public type-certificate data and manufacturer fact sheets; the builder should attach the source for each in the Go deeper lists and remove any figure they cannot source.
