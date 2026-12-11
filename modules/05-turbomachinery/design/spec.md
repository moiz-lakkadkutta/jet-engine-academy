# Turbomachinery aerodynamics: module design spec ("Spinning Blades")

Target file: `modules/05-turbomachinery/index.html` (one self-contained page, 150 to 300 KB).
Audience for this spec: the engineer who builds the page. Everything here is decided. Where a number is a teaching model rather than engine data, the spec says so and the page must say so too.

Every number in this spec marked "checked" was computed with the scripts in `/tmp/turbo/` (`chk1.py` to `chk6.py`, `meanline_solution.py`). The acceptance tests in section 9 reuse those numbers.

Contents

0. Conventions and shared physics (read first)
1. Experience concept and the first 30 seconds
2. Page architecture, navigation, state
3. Visual design and layouts
4. Hero 3D world (geometry, modes, poses)
5. Shared UI components and widget rules
6. The 13 concepts (final copy, widgets, quizzes)
7. Hands-on lab
8. Analogies table
9. Acceptance tests and `window.__turbo.selfTest()`

---

## 0. Conventions and shared physics

### 0.1 Gas and symbols

| Symbol | Meaning | Value / unit |
|---|---|---|
| cp, gamma, Rgas | air, cold end | 1005 J/kg K, 1.4, 287 J/kg K |
| cp_g, gamma_g | hot gas (turbine) | 1148 J/kg K, 1.333 |
| U | blade speed = omega r | m/s |
| V | absolute velocity (seen from the ground) | m/s |
| W | relative velocity (seen riding on the rotor) | m/s |
| Vx | axial velocity | m/s |
| Vt, Wt | tangential (swirl) parts, positive in the direction of rotation | m/s |
| alpha, beta | absolute and relative flow angle, measured from the axial direction | degrees |
| phi | flow coefficient Vx/U | |
| psi | stage loading dh0/U^2 (always shown positive) | |
| R | reaction: rotor static enthalpy change / stage static enthalpy change | |
| T0, p0 | stagnation (total) temperature and pressure | K, Pa |

Display rule: on the page use proper symbols (φ, ψ, α, β, Δ, η, ρ, ω, θ, subscripts with `<sub>`). Use Vθ on the page for swirl; this spec writes Vt for brevity.

### 0.2 One kinematics function for every stage

The vector rule is always **V = W + U** (absolute = relative + blade speed). In components: Vt = Wt + U, Vx is shared.

For a repeating stage with constant Vx, the three design numbers fix everything. Let s = +1 for a compressor and s = -1 for a turbine. Rotor inlet is station "in", rotor outlet is "out":

```
vin  = Vt_in /U = 1 - R - s*psi/2
vout = Vt_out/U = 1 - R + s*psi/2
win  = Wt_in /U = vin  - 1        (negative means the air moves against the blade, as the blade sees it)
wout = Wt_out/U = vout - 1
alpha = atan(v/phi)      beta = atan(w/phi)      (signed)
psi = s*(vout - vin)     Euler work: dh0 = U*(Vt_out - Vt_in) = s*psi*U^2
```

Station numbers shown to the learner: compressor 1 = rotor inlet, 2 = rotor outlet, 3 = stator outlet. Turbine 1 = nozzle (NGV) inlet, 2 = NGV outlet = rotor inlet, 3 = rotor outlet.

Displayed angles are magnitudes with a word for direction ("with rotation" / "against rotation"). For compressors the page uses the textbook magnitude form (all positive):

```
tan(alpha1) = (1 - R - psi/2)/phi      tan(alpha2) = (1 - R + psi/2)/phi
tan(beta1)  = (R + psi/2)/phi          tan(beta2)  = (R - psi/2)/phi
tan(alpha) + tan(beta) = 1/phi   at every station
```

Derived checks (compressor):

```
de Haller (rotor)  = W2/W1 = cos(beta1)/cos(beta2)          limit: keep above about 0.72
de Haller (stator) = V3/V2 = cos(alpha2)/cos(alpha3)        alpha3 = alpha1 of the next stage
Lieblein DF (rotor) = 1 - W2/W1 + (Wt1 - Wt2)/(2*sigma*W1)
                    = 1 - cos(beta1)/cos(beta2) + cos(beta1)*(tan(beta1) - tan(beta2))/(2*sigma)
                    sigma = solidity = chord/pitch          limit: keep below about 0.6 (0.45 is comfortable)
```

Turbine efficiency model (Soderberg's correlation as given in Dixon & Hall, ch. 4; nominal loss, no tip leakage):

```
eps_N = |alpha2 - alpha3| in degrees (nozzle turning, repeating stage so alpha1 = alpha3)
eps_R = |beta2 - beta3|  in degrees (rotor turning)
zeta  = 0.04 + 0.06*(eps/100)^2                 for each row
c2sq = phi^2 + vin^2     (V2/U)^2
w3sq = phi^2 + wout^2    (W3/U)^2
eta_tt = 1 / (1 + (zeta_R*w3sq + zeta_N*c2sq)/(2*psi))
```

Zweifel (turbine blade spacing): `Z = 2*(s/b)*cos^2(a_out)*(tan|a_in| + tan|a_out|)` when inlet and outlet swirl are on opposite sides (subtract when on the same side); b = axial chord, s = pitch; angles are relative for a rotor, absolute for a vane. Target Z about 0.8 (classic), up to about 1.0 to 1.2 for modern high-lift LP turbines.

Compressor profile loss (Lieblein's wake momentum thickness, in the curve-fit form used by Aungier 2003; say on the page that it is a fit):

```
theta/c = 0.0035*(1 + 3.5*DF + 37*DF^4)
omega   = 2*(theta/c)*sigma/cos(beta2) * (cos(beta1)/cos(beta2))^2      (loss as a fraction of inlet dynamic head 0.5*rho*W1^2)
```

### 0.3 The reference stage (used by the hero and many widgets)

A mid-compressor stage, all values "about" on the page:

| Quantity | Value (checked) |
|---|---|
| Mean radius, hub, tip | 0.30 m, 0.24 m, 0.36 m (annulus 0.2262 m^2) |
| Design blade speed U (100% speed) | 300 m/s (about 9,550 rpm) |
| phi, psi, R | 0.55, 0.32, 0.50 |
| Vx | 165 m/s |
| alpha1 = beta2 | 31.72 deg |
| alpha2 = beta1 | 50.19 deg |
| V1 = W2, W1 = V2 | 193.98 m/s, 257.74 m/s |
| de Haller | 0.7526 |
| DF at sigma = 1.2 | 0.4026 |
| Work dh0 = psi U^2 | 28,800 J/kg, dT0 = 28.66 K |
| Stage pressure ratio at eta = 0.90, T01 = 288.15 K | 1.350 |
| Inlet static T, p, rho | 269.43 K, 80.10 kPa, 1.0358 kg/m^3 |
| Mass flow, shaft power | 38.66 kg/s, 1.113 MW (about 1,500 hp) |
| Inlet relative Mach | 0.783 |
| Profile-only efficiency (0.2 model) | 0.956; with the x2.2 end-wall allowance, 0.904 |

Free-vortex span variation (r Vt = constant), checked:

| r (m) | U | alpha1 | alpha2 | beta1 | beta2 | camber | R |
|---|---|---|---|---|---|---|---|
| 0.24 hub | 240 | 37.69 | 56.31 | 34.29 | -2.60 | 36.89 | 0.219 |
| 0.30 mean | 300 | 31.72 | 50.19 | 50.19 | 31.72 | 18.47 | 0.500 |
| 0.36 tip | 360 | 27.26 | 45.00 | 59.04 | 49.76 | 9.27 | 0.653 |

### 0.4 Off-design rule for a fixed-geometry stage

Blades fix the leaving angles (we neglect changes in deviation and say so). With alpha1 and beta2 fixed:

```
k   = tan(alpha1) + tan(beta2)                 (reference stage: k = 1.23636)
psi = 1 - phi*k                                (the ideal stage characteristic: less flow, more work)
incidence i = atan(1/phi - tan(alpha1)) - beta1_design
eta = max(0.50, 0.90 - 1.0*(phi/phi_des - 1)^2)                 (teaching bucket, labelled illustrative)
PR  = (1 + eta*psi*U^2/(cp*T01))^(gamma/(gamma-1))
stalled when rotor DF > 0.60 (reference stage at 100% speed: phi below 0.448, Vx below 134 m/s, flow below 33.3 kg/s, incidence above +8.0 deg; checked)
when stalled: psi_eff = 0.55*psi (pressure collapses), a stall cell appears (section 4.6)
```

Checked table for the reference stage at 100% speed:

| phi | psi | incidence | de Haller | DF | PR |
|---|---|---|---|---|---|
| 0.40 | 0.505 | +11.8 | 0.552 | 0.695 | stalled |
| 0.45 | 0.444 | +7.9 | 0.622 | 0.595 | 1.506 (before the eta bucket) |
| 0.50 | 0.382 | +3.9 | 0.689 | 0.497 | 1.426 |
| 0.55 | 0.320 | 0.0 | 0.753 | 0.403 | 1.350 |
| 0.60 | 0.258 | -3.8 | 0.811 | 0.312 | 1.276 |
| 0.70 | 0.135 | -11.2 | 0.913 | 0.149 | 1.138 |
| 0.809 | 0 | -18.5 | 1.000 | 0 | 1.000 |

(The PR column uses eta = 0.90 flat; the page applies the eta bucket, so displayed values off-design are a little lower.)

### 0.5 Blade section generator (shared by 2D and 3D)

Input: inlet metal angle chi1, outlet metal angle chi2 (signed, from axial, positive tangential = +y), axial chord cx, max thickness t/c.

- Camber line: quadratic Bezier. P0 = (0, 0). P2 = (cx, cx*tan((chi1+chi2)/2)). P1 = intersection of the line through P0 with slope tan(chi1) and the line through P2 with slope tan(chi2). If |chi1 - chi2| < 1 deg use the midpoint.
- Thickness: NACA 4-digit with closed trailing edge, `t(u) = 5*tmax*(0.2969*sqrt(u) - 0.1260*u - 0.3516*u^2 + 0.2843*u^3 - 0.1036*u^4)`, u = 0..1 along the camber line with cosine spacing, applied normal to the camber line. 21 points per side.
- Metal angles = design flow angles (zero incidence, zero deviation; the page says "we draw blades that exactly match the design flow").

---

## 1. Experience concept

### 1.1 The idea in one line

**You are standing inside a running compressor, holding the throttle.** A real stage (one ring of spinning blades, one ring of fixed vanes) fills the screen. Air streams through it. You change the shaft speed and the air flow, and you watch the three things every turbomachinery engineer watches: the velocity triangle, the pressure gauge and how hard the blades are working. Every lesson floats over this world and reaches into it: when a lesson says "ride on the rotor", the camera climbs onto a blade.

Name on the page: **Spinning blades** (module tagline), subtitle "Turbomachinery aerodynamics. Module 5 of the Jet Engine Academy."

### 1.2 The first 30 seconds (home view, `#home`, also the default with no hash)

What is on screen before any scroll:

1. **The stage, alive.** Hero 3D in compressor mode, pose "welcome" (section 4.7). The rotor turns (shown about 1,000 times slower than real, and the page says so in a small caption under the gauge: "Shown about 1,000× slower than life"). Blue air particles enter from the left, pick up swirl in the rotor, straighten in the stator and leave paler and warmer in colour.
2. **Headline** (Instrument Serif, over the stage, top left on wide, top on phone):
   "This ring of blades squeezes air by a third in the length of your forearm."
   Sub-line (Inter Tight, ink-2): "It does it with one trick: change how fast the air swirls. Try it."
3. **The flight deck** (section 5.1), always visible: two sliders (**Shaft speed**, **Air flow**), the **pressure gauge**, the **blade comfort meter** and the **live velocity triangle**.
4. **A coach mark** on the Air flow slider: a soft orange pulse ring and the words "Drag me down. Watch the gauge." If the learner does nothing for 6 seconds, a ghost thumb drags the slider from 38.7 kg/s down to about 34.5 (the comfort meter turns amber, just short of stall) and back (not under reduced motion; there the text prompt simply stays).
5. **The one-line insight** (a single sentence under the gauge that changes with the state; 17 px, never more than two lines at 390 px):

| State | Insight line |
|---|---|
| Design (within 3% of design phi) | "Each blade is a small wing. Here it meets the air head-on and adds about 29 °C and 35% more pressure." |
| Flow reduced, DF 0.45 to 0.60 | "Less air through, so it hits the blades at a steeper angle. They bite harder. Pressure goes up." |
| Stalled (DF > 0.60) | "Stalled. The air has let go of the blades, exactly like a wing flown too slowly. Pressure collapses." |
| Flow increased, incidence below -6 deg | "Too much air. The blades hardly turn it, so they hardly squeeze it." |
| Speed raised above 100% | "Work goes with blade speed squared. 5% more rpm, about 10% more work." |
| Speed below 70% | "Slow blades, gentle squeeze. Pressure rise scales with speed squared." |

6. **The reveal.** The first time the learner stalls the stage (or after the ghost demo plus one interaction), a card slides in from the sheet edge:
   "You just did what every compressor designer fears: you stalled it. In ten minutes you will be able to predict the exact point where that happens, using a triangle."
   Primary button: **Start lesson 1: the triangle** (goes to `#m1`). Secondary link: "Show me all 13 ideas" (opens the concept rail list).

What the learner has learned before scrolling: blades add swirl, swirl is pressure, less flow means more pressure until stall. That is a real idea (the stage characteristic), learned by doing.

### 1.3 How lessons float over the world

- The stage is a fixed, full-viewport layer. It never scrolls away.
- The **lesson sheet** is a floating panel over it (right column on wide, lower band on pane, bottom sheet on phone). It holds one concept at a time, split into the seven parts.
- The **flight deck** floats over the stage on the opposite side from the sheet.
- Lessons drive the world. Each part of each concept can set a hero **scene** (mode, camera pose, highlight, overlays, slider locks). Changing part flies the camera (900 ms, ease-in-out; a cut under reduced motion). Section 4.7 lists every scene.
- The world drives lessons. Widgets marked "linked" read the hero state (speed, flow) so the same numbers appear in the triangle on the deck, in the lesson and on the gauge. The learner never sees two different answers for the same thing.
- A **"See it in 3D"** button in any part re-flies to that part's scene and, on phone, drops the sheet to its peek height so the stage is visible.

### 1.4 Home view content (in the sheet, below the first screen)

In order:

1. **Next up card.** "Next up: Euler equation & velocity triangles. 12 min. Intermediate." with the button "Start". When progress exists: "Welcome back. Next up: (first unlearned concept whose in-module prerequisites are learned)". With all 13 learned: "All 13 learned. Try the lab, or go back to the knowledge tree."
2. **Who are you today?** Profile switch: New to this / Student / Researcher (section 2.4).
3. **The 13 ideas** as a step-by-step list in four groups (progressive disclosure, never more than 13 rows, groups collapsible):
   - The one equation: m1, m2
   - The machines: m3, m4, m5, m6
   - Designing them well: m7, m8, m9, m10
   - The frontier: m11, m12, m13 (collapsed by default for "New to this", with "Show the research topics")
   Each row: number, name, plain one-line meaning, "Think of it like: (analogy)", level chip, minutes, tick.
4. **Hands-on lab** card (to `#lab`): "Build a compressor on paper: a meanline calculator, a map exercise and Python starter code."
5. **Analogies** card (to `#analogies`).
6. **Back to the knowledge tree** link: `../../knowledge-tree/index.html` (see 2.6).

---

## 2. Page architecture, navigation, state

### 2.1 Routes (hash only, plain names)

`#home` (default), `#m1` ... `#m13`, `#lab`, `#analogies`. Nothing else is ever written to the hash. No query strings. Unknown hash falls back to `#home`. Parts inside a concept are scroll positions, not hashes. Navigate by setting `location.hash` and listening to `hashchange`; do not use `pushState` or `replaceState`.

Debug switches are read from `window.__TURBO_OPTS` only (object set before load by a tester): `{nogl:true, rm:true, tier:'low', theme:'light'}`. Never from the URL.

### 2.2 Top bar (56 px, 52 px on phone)

Left to right:

- **Back to tree**: icon button plus label "Knowledge tree" on wide, icon only on phone. `<a href="../../knowledge-tree/index.html">`, aria-label "Back to the knowledge tree".
- **Wordmark**: "Spinning blades" (wide: "Spinning blades · Turbomachinery").
- **Level filter**: pill showing the current ceiling, e.g. "Up to: Advanced". Opens a popover with the five levels as a vertical radio list plus the three profiles.
- **Progress pill**: ring plus "4 / 13". Opens the concept list.
- **Theme toggle**: cycles System, Light, Dark. Sets `data-theme` on `<html>` (`"light"`, `"dark"`, or attribute removed for System).

### 2.3 Concept rail (sticky, inside the sheet header)

A horizontally scrolling row of 13 chips plus two utility chips ("Lab", "Analogies"). Each concept chip is 44 px high: number in mono, short name, and a state:

- not started: outline;
- current: filled accent, `aria-current="page"`;
- learned: a tick replaces the number;
- above the level ceiling: 60% opacity with a small level dot; still tappable.

Short names: 1 Triangles, 2 Stage numbers, 3 Compressors, 4 Maps & surge, 5 Centrifugal, 6 Turbines, 7 Losses, 8 3D blades, 9 Meanline, 10 CFD, 11 Stall inception, 12 Flutter, 13 Rotor-stator.

The rail scrolls the current chip into view (inline: center). Left and right arrow keys move focus along the rail; Enter activates.

Under the rail, inside a concept: a **part stepper** with seven 44 px targets: Hook, Intuition, Engine, Maths, Try it, Deeper, Check. It highlights the part in view (IntersectionObserver on the sheet scroller) and scrolls to a part on tap. On phone the labels collapse to seven dots with the current label written beside them.

### 2.4 Levels and profiles

Levels: 1 Beginner, 2 Intermediate, 3 Advanced, 4 Graduate, 5 PhD / research. Every part carries a level chip (given in section 6 for each part). The ceiling filter never deletes content; a part above the ceiling collapses to one row: "(Graduate) The maths. Show anyway". Tapping it opens that part only.

| Profile | Ceiling | Defaults |
|---|---|---|
| New to this | 2 | "The maths" shows its words-only summary first with "Show the equations"; Go deeper folded; research concepts grouped under "Show the research topics" |
| Student | 4 | Everything up to Graduate open; Go deeper open for m1 to m10 |
| Researcher | 5 | Everything open |

First visit default: New to this. Hooks, Intuition and the basic Try-it of all 13 concepts are written at level 1 or 2, so a beginner can walk the whole module, including the three research topics, and come away with the picture.

### 2.5 Progress, "learned" and nudges

- Each concept ends with **Mark as learned** (48 px primary button). Passing the quiz (all questions answered, at least all but one correct on the first or later try) turns the button into a pulsing suggestion "You've got this. Mark as learned". It is never automatic.
- On marking: the chip tick draws in (250 ms stroke animation), the progress ring advances, and a **Next up** card replaces the button: "Next up: (name). (one-line reason: 'It uses the triangle you just learned.')" with Start. The reason lines are given per concept in section 6.
- Unmarking is possible from the same place ("Learned. Undo").
- Prev / Next concept buttons sit at the bottom of every concept and in the sheet header on wide (chevrons). Keyboard: `[` and `]`.

localStorage (every access inside try/catch; the page works with storage unavailable):

| Key | Value |
|---|---|
| `jet-turbo-learned` | JSON array of ids, e.g. `["m1","m2"]` |
| `jet-turbo-prof` | `"new"`, `"student"` or `"researcher"` |
| `jet-turbo-level` | `1`..`5` |
| `jet-turbo-quiz` | JSON object id -> array of chosen option indexes |
| `jet-turbo-last` | last route, used by "Welcome back" (do not auto-navigate; just offer "Continue: (name)") |
| `jet-turbo-theme` | `"light"`, `"dark"` or absent |
| `jet-turbo-tier` | last good render tier |

Also mirror learned ids into the knowledge tree's key `jet-tree-learned` (same JSON array format: read it, add or remove the m-ids, write it back) inside try/catch, so the tree shows the ticks when both pages share an origin.

### 2.6 Links out

- Knowledge tree: `../../knowledge-tree/index.html` (top bar, home view, end of m13, lab). This works in the repo. Inside a published artifact the relative link may not resolve; that is accepted, and the link text stays "Back to the knowledge tree".
- Prerequisites from other modules (c1, f3, t6, t9, f10, c6, t12, t7, s5) are shown as plain text chips "Builds on: c1 Thrust & momentum (Cycle module)" with no link target other than the tree link.
- No other external navigation. Paper and book references are plain text (author, year, title), not links.

### 2.7 Boot and failure safety

- `<script>` order: three.min.js, OrbitControls.js, RoomEnvironment.js (all `https://cdn.jsdelivr.net/npm/three@0.147.0/...`, the first with `build/three.min.js`, the others under `examples/js/controls/` and `examples/js/environments/`), then the inline app script. The three CDN tags are plain blocking `<script src>` tags placed at the end of `<body>`, each with an `onerror` that sets `window.__noThree = true`.
- The app script is wrapped in a block with guarded boot: the lesson sheet, all 2D widgets and the 2D stage render first and never depend on three.js. Then the 3D stage tries to start. Any exception in 3D start or first frame disposes the renderer and switches to the 2D stage (section 4.8) with a small note.
- No `alert`, `confirm`, `prompt`. No downloads. No fetch. Fonts via one Google Fonts `<link>` (Inter Tight 400/500/600, Instrument Serif regular + italic, JetBrains Mono 500) with system fallbacks.

---

## 3. Visual design

### 3.1 Tokens (reuse the knowledge tree's, add the physics colours)

```
--stage:#0c0f14  --stage-glow:#262d38  --stage-raise:#171b22
--ink:#f4f1ea  --ink-2:#f4f1eab8  --ink-3:#f4f1ea80  --line:#f4f1ea29
--accent:#ff4f00  --accent-hover:#ff6a26  --accent-text:#ff7a3d  --on-accent:#1a0b03
light sheet:  --sheet:#f7f5f0 --surface:#fff --tile:#efebe3 --s-ink:#16181d --s-ink-2:#555b66 --s-ink-3:#6f7580 --s-line:#e4e0d8 --s-accent-text:#b93a00
dark sheet:   --sheet:#14171c --surface:#1c2027 --tile:#242932 --s-ink:#f4f1ea --s-ink-2:#a9aeb8 --s-ink-3:#8a909b --s-line:#2b3038 --s-accent-text:#ff7a3d
physics:      --cold:#3f9cff  --cold-2:#9fd0ff  --warm:#ffb14a  --hot:#ff5a1f  --hotter:#e5261f
              --metal:#8d8a85  --metal-2:#c9c5bd
status:       --ok:#2fbf71  --warn:#ffb020  --bad:#ff3b30
on light sheet use text-safe variants: --cold-t:#0b62d6  --ok-t:#12804a  --warn-t:#8a5a00  --bad-t:#c21f17
```

Theme selection: `html[data-theme="dark"]` and `html[data-theme="light"]` override; with no attribute, `prefers-color-scheme` decides. The **stage is always dark** (it is the engine room) in both themes; only the sheet, cards and widgets change. In light theme the stage background lifts slightly (radial gradient #2b3340 to #12161d) so the boundary with the light sheet is calm.

### 3.2 Colour language (never broken)

| Thing | Colour |
|---|---|
| Absolute velocity V (ground view) | cold blue `--cold` |
| Relative velocity W (riding the rotor) | accent orange `--accent` |
| Blade speed U | metal `--metal-2` on dark, `--s-ink-2` on light |
| Axial velocity Vx | thin dashed ink-3 |
| Swirl change (the work) | a solid bar in `--warm` labelled "Δ swirl = work ÷ U" |
| Cold air, low pressure | `--cold` |
| Compressed, warmer air | `--cold-2` to `--warm` |
| Hot gas | `--hot` to `--hotter` |
| Metal | warm greys |
| The selected or important thing | accent orange |
| Safe / caution / limit exceeded | ok / warn / bad, always with a word or icon too (never colour alone) |

Every arrow is labelled directly at its tip (V₁, W₁, U). No legends.

### 3.3 Typography

| Use | Font | Wide | Phone |
|---|---|---|---|
| Home headline | Instrument Serif 400 | 44/48 | 30/34 |
| Concept title | Instrument Serif 400 | 40/44 | 30/34 |
| Hook pull line | Instrument Serif italic | 26/32 | 22/28 |
| Part heading | Inter Tight 600 | 20/26 | 18/24 |
| Body | Inter Tight 400 | 17/27 | 16/25 |
| Labels, chips, captions | Inter Tight 500 | 14/18 | 14/18 |
| Numbers, readouts, equations inline | JetBrains Mono 500, tabular | 14 to 28 | 14 to 24 |
| Display equations | JetBrains Mono 500 in a tile, wraps at operators, horizontally scrollable inside its own box if needed | 16/26 | 15/24 |

Nothing under 14 px, including SVG text, axis ticks and superscripts (use 14 px minimum for `<sub>`/`<sup>` by setting `font-size:max(14px,.8em)`).
Body measure: 60 to 72 characters. Paragraphs are at most three sentences.

### 3.4 Layouts

Breakpoints by app width: **wide** >= 1100, **pane** 720 to 1099, **phone** < 720. A class on `#app` (`wide`, `pane`, `phone`) is set by a ResizeObserver, as in the knowledge tree.

**Wide (reference 1280 x 800)**

```
+--------------------------------------------------------------------------------+
| <- Knowledge tree   Spinning blades · Turbomachinery      Up to: Advanced  4/13  (theme) |
|                                                                +---------------+|
|   (headline on #home)                                          | concept rail  ||
|                                                                | part stepper  ||
|             H E R O   3 D   S T A G E                          |---------------||
|             (safe rectangle = area left of the sheet,          |  lesson sheet ||
|              above the flight deck)                            |  560 px wide  ||
|                                                                |  scrolls      ||
| +--flight deck (max 600 px)------------------+                 |               ||
| | triangle HUD | gauge | comfort | sliders   |                 |               ||
| +--------------------------------------------+                 +---------------+|
+--------------------------------------------------------------------------------+
```

- Sheet: right, 560 px wide (min 480, max 44vw), top 68 px, bottom 16 px, radius 20 px, `--sheet` at 96% opacity with a 1 px `--s-line` border and the knowledge tree's pop shadow. Internal padding 28 px.
- Flight deck: bottom left, 16 px margins, height 196 px, glass (`--ctl` with 10 px backdrop blur).
- Hero safe rectangle: x from 24 to (sheet left - 24), y from 72 to (deck top - 16). Camera poses are fitted to it with `camera.setViewOffset`, as in the knowledge tree.
- A sheet **width toggle** (icon button in the sheet header): "Focus" widens the sheet to min(880 px, 70vw) for big widgets and the lab; the hero safe rectangle shrinks accordingly. `#lab` and `#analogies` open in Focus width by default.

**Pane (reference 820 x 900)**

- Stage: top 46% of the height. Flight deck overlays the bottom of the stage as a single row 120 px high: triangle HUD (left, 200 px), gauge and comfort (middle), sliders (right, stacked).
- Sheet: full width below, from 46% to the bottom, top radius 20 px, scrolls internally. A drag handle lets the learner pull it up to 88% or down to 30%.

**Phone (reference 390 x 844)**

- Stage: fixed, top 52 px to 44% of the height. The hero uses a tighter pose (section 4.7, "phone" column).
- Flight deck: a compact strip pinned to the bottom edge of the stage area, 2 rows: row 1 = gauge number, comfort chip, mini triangle (96 x 72); row 2 = one slider at a time with a 2-tab switch "Speed | Flow" (each slider is full width, 44 px thumb). Tapping the mini triangle opens it large (full-width card over the stage).
- Sheet: bottom sheet with three snap heights: **peek** 30%, **half** 56% (default), **full** 100% minus 52 px. Drag handle 44 px tall; also snaps on scroll intent (scrolling up at the top pulls to half). The rail and part stepper stick to the sheet top.
- Widgets are full width inside the sheet with 16 px side padding. No widget is wider than 358 px at a 390 px viewport. Charts keep at least 240 px plot height.
- Any table wider than the sheet becomes a stacked card list (one card per row, label: value pairs) rather than scrolling sideways. The single exception is the meanline results table, which uses a two-level view (section 7.1).

All layouts: no horizontal page scroll ever; `overflow-x:hidden` on the app, and each widget is tested for `scrollWidth <= clientWidth`.

### 3.5 Motion

- Camera flights 900 ms ease-in-out; part changes cross-fade overlays in 250 ms.
- Sliders respond in the same frame (no easing on the physics); readouts tween 120 ms.
- Rotor spin, particles and chart animations stop under `prefers-reduced-motion: reduce` (or `__TURBO_OPTS.rm`): the stage shows one static frame with streak-shaped particles (each particle drawn as a short line along its velocity, so direction is still readable), flights become cuts, the ghost-drag demo does not run, pulsing coach marks become a static outline. A visible "Motion" switch in the flight deck lets anyone pause or resume.
- Nothing flashes. The stall and surge visuals fade over 300 ms; surge pulses are limited to at most 2 Hz on screen.

### 3.6 Component look

- **Part card**: heading row = level chip, part name (e.g. "Intuition"), and a "See it in 3D" icon button when the part has a scene. Body follows. 32 px gap between parts, a hairline between.
- **Analogy line**: a tile with a left accent bar: "Think of it like: ...".
- **Surprise box** (the counter-intuitive clue): a tile titled "Wait, what?" in Instrument Serif italic, with a short claim and a "Why" line. One per concept at least.
- **Equation tile**: words above ("In words: ..."), the equation, words below ("So: ...").
- **Worked example**: a numbered step list in a tile; each step has a line of words and a mono line of numbers. A "Check the numbers" toggle shows unit bookkeeping.
- **Widget frame**: title, one-line task ("Your job: ..."), the visual, controls below the visual (so a thumb never covers the picture), readouts as chips, a "Reset" text button, and on wide an "Expand" button that opens the widget in Focus width.
- **Predict first**: before a widget's result is revealed, a one-question prediction with 2 or 3 buttons. After the tap, the widget unlocks and a line says "You predicted X. Let's see." After the learner reaches the target state, a result line confirms or corrects, kindly.
- **Quiz**: one question per card, options as 48 px buttons. On a wrong tap: the option turns `--bad` outline with its explanation beneath it, and the learner can try again. On the right tap: `--ok` outline, the explanation, and "Next question". Score line at the end.
- Focus: 2 px outline in `--s-focus` on the sheet, white on the stage; all controls reachable by keyboard in reading order; sliders are native `<input type="range">` styled to 44 px thumbs with `aria-valuetext` giving value and unit.

---

## 4. Hero 3D world

One WebGL context for the whole page. Four modes share one renderer, one camera and one particle system. Only the active mode's group is visible; a mode is built the first time it is needed (lazy) and then cached. No post-processing passes: `renderer.toneMapping = ACESFilmicToneMapping`, `outputEncoding = sRGBEncoding`, PMREM of `RoomEnvironment` for metal reflections, one warm key light, one cool rim light. Pixel ratio capped at 2 (1.5 on the low tier).

Scene units and axes: 1 unit = 0.1 m. Flow runs along **+X** (left to right, like the knowledge tree). +Y is up. +Z points towards the default camera. A point on the machine is `(x, r*cos(theta), r*sin(theta))`: theta = 0 is the top, theta = 90 deg is the side nearest the camera.

Rotation: the rotor's angular velocity vector points along **-X**, so blades on the camera side (theta = 90 deg) move **up** the screen. The same convention holds in the 2D cascade, where the rotor row moves up. "Direction of rotation" on the near side therefore means +Y.

Cutaway: every casing or shroud has the sector theta from -30 deg to +125 deg removed (from just past the top, round the camera side, to 35 deg below the horizontal), replaced by a ghost.

### 4.1 Compressor stage mode (default; m1 to m4, m7, m9 to m13)

| Part | Geometry |
|---|---|
| Hub drum | Revolved profile, radius 2.4 from x = -2.6 to x = 2.6. The rotor disc section (x from -0.75 to 0.15) is a separate mesh that rotates; a 0.03 gap ring shows the split. Material: metal, roughness 0.45, metalness 0.9, colour #8d8a85. |
| Casing | Revolved shell, inner radius 3.6, thickness 0.12, x from -2.6 to 2.6, with the standard **cutaway** (above), so the near-side blades are visible. Cut faces are painted `#3a2a22` with a thin accent edge line. Material: darker metal, roughness 0.6. A second, ghost casing (opacity 0.08, depthWrite off) fills the cutaway so the learner still senses the duct. |
| Inlet guide row ("the stator of the stage before") | 37 vanes, instanced, axial chord 0.55, centred at x = -1.55. Camber: inlet angle 50.19 deg (hub/tip per the free-vortex table for alpha2), outlet alpha1 (37.69 / 31.72 / 27.26 deg at hub / mean / tip). Drawn at 45% opacity so it reads as "context". |
| Rotor | **28 blades**, instanced. Sections lofted at 7 span stations from r = 2.4 to r = 3.58 (tip gap 0.02). Chord 0.81 at all radii (solidity 1.2 at mean). Metal angles from the free-vortex table: chi1 = beta1, chi2 = beta2 in the **rotor frame** (hub 34.29 to -2.60, mean 50.19 to 31.72, tip 59.04 to 49.76 deg), interpolated linearly in r between the three rows. t/c from 0.10 at hub to 0.05 at tip. Sections stacked on their centroids along a radial line. Leading edge at about x = -0.70. Colour: metal-2 with a faint accent rim on the highlighted blade. |
| Stator | **37 vanes**, instanced, chord 0.61 (solidity 1.2), centred at x = 0.75. Camber from alpha2 to alpha1 per the table (hub 56.31 to 37.69, mean 50.19 to 31.72, tip 45.00 to 27.26), turning the flow back the other way. Fixed to the casing. |
| Shaft stub | Radius 0.5 cylinder inside the hub, visible at the ends. |

Orientation of the sections (near side, tangential axis = +Y = direction of rotation):

- Inlet guide vanes: camber line starts along the incoming absolute flow of the previous stage and ends pointing at alpha1 towards +Y (they leave the air swirling with the rotation).
- Rotor: the relative wind arrives with a tangential component towards -Y (the blade runs into it). The camber line at the leading edge makes the angle beta1 with the axis, leaning towards -Y going downstream, and at the trailing edge beta2, also towards -Y (less steep). The concave (pressure) side faces +Y, the direction of rotation: the blade pushes the air round.
- Stator: camber line starts at alpha2 towards +Y and ends at alpha1 towards +Y. Its concave side faces -Y.

The builder must verify this visually against the 2D cascade: at design, the W1 arrow is tangent to the rotor camber line at its leading edge and the V2 arrow to the stator's. This is acceptance test A7.

Triangle budget: rotor 28 x (7 x 42 x 2) = about 16k, stator and IGV about 15k each, shells about 8k. Total under 70k.

### 4.2 Flow particles

- Count: 700 (high), 450 (medium), 250 (low). `THREE.Points` with a round sprite drawn in the fragment shader of a `PointsMaterial` substitute (use `PointsMaterial` with a small canvas-generated disc texture, `sizeAttenuation`, vertex colours).
- State per particle: x, theta, r (r fixed per particle, uniformly spread in area between hub and tip; 60% of particles are placed inside the cutaway sector so most of them are visible).
- Motion, in the absolute frame, using the live stage state:
  - `dx/dt = Vx * kv`
  - `r * dtheta/dt = Vt(x, r) * kv`
  - `Vt(x, r) = Vt_mean(x) * (r_mean / r)` (free vortex)
  - `Vt_mean(x)`: equals Vt1 for x < rotor leading edge; ramps linearly from Vt1 to Vt2 across the rotor chord; ramps linearly back from Vt2 to Vt1 across the stator chord; Vt1 after it.
  - kv is the visual time scale: 1 scene unit per second for every 100 m/s at design (so a particle crosses the 5.2-unit duct in about 3 s at design flow).
  - The rotor's visual angular speed uses the same scale: `omega_visual = U_mean * kv / r_mean`. This keeps the triangle true on screen: the picture really is the physics, slowed down.
- Colour by stagnation pressure: `--cold` before the rotor, blending to `--cold-2` by the rotor exit and to a pale warm white `#ffe2b8` after the stator when PR > 1.25. In stall, particles inside the stall cell turn `--bad` at 70% opacity and move with `dx/dt = -0.3 * Vx`.
- Recycle a particle to the inlet plane (new random theta) when x > 2.6.
- "Riding the rotor" view: the camera rig is parented to a group that rotates with the rotor. Nothing else changes. Now the rotor looks still, the casing and stator sweep past, and the same particles trace relative paths. This single switch is the core "aha" of m1.

### 4.3 Live velocity triangles in 3D

At the mean radius, on the near side, two small arrow sets (ArrowHelper-style: cylinder shaft + cone, unlit, always on top via `depthTest:false`, `renderOrder` 10):

- at the rotor inlet (x = -0.95, theta = 90 deg, r = 3.0): V1 (cold blue), W1 (accent), U (metal), tails together for V and W, U drawn from the tip of W to the tip of V;
- at the rotor outlet (x = 0.25): V2, W2, U likewise.

Scale: 0.5 scene units per 100 m/s. The arrows lie in the local tangent plane (x, theta-direction). Labels are HTML elements positioned by projecting the arrow tips ("V₁", "W₁", "U"), 14 px mono on a small dark pill. On phone the 3D labels are hidden (the HUD triangle carries them).

### 4.4 Fan mode (m3 "transonic fans", m8, m12)

- 18 wide-chord blades, tip radius 3.6, hub radius 1.08 (hub/tip 0.30), spinner cone (length 1.6, radius 1.08 at its base, rounded nose) at x from -2.4 to -0.8.
- Blade lofted at 9 stations. Chord 1.3 at hub to 1.7 at tip. Inlet metal angle from 36.5 deg (hub) through 58.1 deg (65% span radius) to 68.0 deg (tip); outlet metal angle from -8 deg (hub) to 62 deg (tip) (camber about 45 deg at the hub falling to about 6 deg at the tip). t/c from 0.10 at hub to 0.025 at tip.
- Sweep: leading-edge axial offset dx(sn) = 0.28*sin(pi*sn) - 0.22*sn^3 (sn = 0 at hub, 1 at tip), i.e. forward-swept mid-span and swept back at the tip. Lean offset zero by default (the m8 blade lab changes it).
- Nacelle ring: inner radius 3.62, x from -1.6 to 2.4, cutaway as before, lip rounded at the front.
- 40 outlet guide vanes at x = 1.6 (thin, chord 0.6, from r = 2.0 to 3.6 for the bypass part only; a splitter ring at r = 2.0).
- Particles: Vx 170 m/s; Vt after the rotor from Euler with a pressure ratio of 1.5 at all radii above r = 1.6.
- Overlay for m3 and m7: a **relative Mach colour band** painted on the blade (vertex colours) from blue (subsonic) at the hub through white (Mach 1, at about 67% span for the CFM56-7B numbers) to orange (Mach 1.37 at the tip), and a thin bright "shock" quad standing just ahead of the outer part of each passage.

### 4.5 Centrifugal mode (m5) and turbine mode (m6)

**Centrifugal impeller**

- Meridional curves (x axial, r radial, t from 0 to 1):
  - hub: `x = 1.6*sin(pi*t/2)`, `r = 0.9 + 2.1*(1 - cos(pi*t/2))` (axial at the inlet, radial at the exit, exit radius 3.0);
  - shroud: `x = 1.38*sin(pi*t/2)`, `r = 1.9 + 1.1*(1 - cos(pi*t/2))` (inducer tip radius 1.9, exit width 0.22).
- Blade wrap, the same for hub and shroud (radial-element blades): `theta(t) = -(1.95*t - 0.6575*t^2)` radians, rotation positive. This gives about 35 deg inducer angle at the hub, about 60 deg at the shroud, and **30 deg backsweep** at the exit (checked: r dtheta/dr = 0.577 at t = 1). Total wrap about 74 deg.
- 12 full blades (t from 0 to 1) and 12 splitters (t from 0.35 to 1), thickness 0.05, as ruled surfaces between hub and shroud curves (24 steps in t). The hub is a revolved solid from the hub curve with a back plate; it rotates with the blades.
- Shroud: revolved shell from the shroud curve (offset +0.03), with the usual cutaway and ghost.
- Vaneless space from r = 3.0 to 3.3, then **19 wedge diffuser vanes** from r = 3.3 to 4.4 along a 68 deg (from radial) log spiral, between two flat plates 0.22 apart; plates cut away on the near side.
- The camera looks from the front-three-quarter so both the inducer and the radial exit are seen. m5's backsweep slider re-lofts the blades with `theta(t) = -(1.95*t - c*t^2)`, c chosen so the exit angle matches the slider: `c = (1.95 - tan(bs)*3.30/3.0)/2`.
- Particles: enter axially at x = -1, follow the mid-passage meridional curve (average of hub and shroud) with speed along the curve; swirl grows from 0 to Vt2 = psi*U2 across the impeller in the absolute frame; in the diffuser they spiral outwards and slow down (Vt and Vr both fall as 1/r), fading from `--cold` to warm white.

**Turbine stage**

- Hub radius 2.6, casing 3.4 (span 0.8), mean 3.0.
- NGV: 36 vanes, axial chord 0.48, thick (t/c 0.20), camber from 0 deg to +66.3 deg at mean (free vortex at hub and tip), centred x = -0.55. Fixed.
- Rotor: 62 blades, axial chord 0.355, t/c 0.22 at hub to 0.14 at tip, camber from relative +31.3 deg to -66.3 deg at mean (the reference turbine: phi 0.6, psi 1.73, R 0.5, checked angles alpha2 66.27, alpha3 -31.31, beta2 31.31, beta3 -66.27 deg), centred x = 0.25, tip gap 0.015. Rotor rotation sign is the same as in the compressor mode; the NGV turns the gas in the direction of rotation.
- Materials: vanes and blades use an emissive tint driven by gas temperature (NGV `#ff5a1f` at 35%, rotor `#ffb14a` at 20%), casing darker.
- Particles: `--hot` at the inlet, `--warm` after the rotor; Vx 300 m/s at U = 500 m/s; Vt from 0 to vin*U across the NGV, then to vout*U across the rotor (they leave swirling the other way).

### 4.6 State-driven effects

| State | Visual |
|---|---|
| Stall (compressor mode) | A rotating **stall cell**: a 60 deg sector (about 5 passages) in the outer 60% of the span where particles reverse and turn red; the sector rotates at 40% of rotor visual speed in the rotor's direction. The gauge needle drops over 300 ms. |
| Surge (driven by the m4 and m11 dynamics widgets) | All particles follow the widget's instantaneous Phi: their axial speed scales with Phi/0.5 and goes negative when Phi < 0, with a brief warm flash at the inlet during reverse flow. |
| Tip clearance (m7) | The casing ghost brightens, the gap grows visibly (blade tips shorten by the slider value), and a curled ribbon of red particles rolls up over each visible tip from pressure side to suction side. |
| Wakes (m13) | Thin translucent grey-blue ribbons trail from each IGV trailing edge along the absolute flow direction, chopped where they meet rotor blades (ribbons are short quads advected like particles, recycled at the IGV). |
| Highlight | One rotor blade (the nearest in the cutaway) gets an accent rim; other parts dim to 45% when a lesson focuses on something. |

### 4.7 Scenes: what the hero shows for each concept

Camera poses: azimuth az is the rotation of the camera about the Y axis, measured from the +Z axis towards -X (so positive az moves the camera towards the inlet end and it looks slightly downstream); elevation el is the angle above the XZ plane. The camera looks at the target; its distance is set so that the given box (width x height in scene units, centred on the target, perpendicular to the view) fits the safe rectangle. Field of view 30 deg.

| Scene | Mode | az / el | Target (x, y, z) | Box wide | Box phone | Highlight and overlays |
|---|---|---|---|---|---|---|
| welcome | compressor | 30 / 14 | (0, 0.2, 1.2) | 7.0 x 5.2 | 5.6 x 4.6 | all rows, particles, 3D triangles on |
| m1 lab frame | compressor | 10 / 8 | (-0.3, 0, 3.0) | 3.6 x 2.4 | 3.0 x 2.4 | near-side blades in the cutaway, triangles at rotor inlet and outlet, a thin accent ring at the mean radius |
| m1 rotor frame | compressor | same, camera rig riding on the rotor | same | same | same | W arrows emphasised, V dimmed |
| m2 | compressor | 0 / 0 (looking straight in at the near side: the true blade-to-blade view) | (0, 0, 3.0) | 4.2 x 2.6 | 3.2 x 2.6 | blades re-loft when the phi, psi, R sliders change (debounced 120 ms) |
| m3 | compressor; fan for "In the engine" | 22 / 12; fan 40 / 8 | (0, 0.2, 2.6); fan (0, 0, 0) | 5.6 x 3.8; fan 8.4 x 7.8 | 4.4 x 3.4; fan 7.8 x 7.8 | a translucent wedge fills one rotor passage to show it widening; fan: Mach band and shock |
| m4 | compressor | as welcome | | | | stall cell and surge effects follow the widgets |
| m5 | centrifugal | 42 / 18 | (0.8, 0, 0) | 9.6 x 9.2 | 9.2 x 9.2 | exit triangle arrows at the impeller rim on the near side; diffuser vanes at 60% opacity |
| m6 | turbine | 12 / 6 | (-0.1, 0, 3.0) | 3.0 x 2.0 | 2.8 x 2.0 | NGV throats marked with accent lines; triangles at rotor inlet and outlet |
| m7 | compressor | 8 / 4 | (-0.3, 3.45, 0.6) (the blades at the top of the ring, seen side-on) | 2.6 x 1.4 | 2.4 x 1.4 | tip gap between blade tips and the ghost casing; leakage ribbons; loss sources pulse when the widget asks |
| m8 | fan, blade lab (only the 3 blades nearest the camera are shown) | 55 / 6 | (0, 0, 2.4) | 4.4 x 3.8 | 3.8 x 3.8 | twist, sweep and lean sliders re-loft the blades; stacking line drawn in accent |
| m9 | compressor "train": seven rotor+stator pairs instanced along x from -6 to 6, hub radius rising so blade height falls from 1.2 to 0.5 (decorative; IGV row and particles off on the low tier) | 22 / 14 | (0, 0, 1.5) | 14 x 6 | 9.5 x 5 | an accent line along the mean radius through all stages |
| m10 | compressor | 0 / 0 | (0, 0, 3.0) | 4.2 x 2.6 | 3.2 x 2.6 | a translucent plane between rotor and stator (the "mixing plane"); the periodic boundaries of one passage outlined |
| m11 | compressor | 80 / 15 (from the front, looking at the rotor face) | (-0.7, 0, 0) | 8.0 x 8.0 | 7.8 x 7.8 | 8 probe markers around the casing just ahead of the rotor; stall cell |
| m12 | fan | 62 / 6 | (0, 0, 0) | 8.0 x 8.0 | 7.8 x 7.8 | blades vibrate in the chosen travelling wave (vertex displacement, labelled "exaggerated") |
| m13 | compressor | 0 / 0 | (-0.4, 0, 3.0) | 4.6 x 2.6 | 3.4 x 2.6 | wake ribbons from the inlet guide vanes chopped by the rotor |
| lab, analogies | compressor | as welcome, stage dimmed to 60% | | | | none |

Orbit: one-finger drag orbits (OrbitControls, damping on, polar angle limited to 10..170 deg, zoom 0.6x to 2.5x of the pose distance, pan off). After 4 s without input the camera eases back to the scene pose. A "Recentre" button appears while off-pose. On phone, vertical drags that start on the stage orbit; the sheet handle is the only thing that moves the sheet.

Mode switch control: a 4-segment switch on the stage, top left under the top bar (wide and pane) or in the deck overflow menu (phone): **Compressor | Fan | Centrifugal | Turbine**. Lessons set it automatically; the learner can change it at any time on `#home`. In lessons it shows the lesson's mode and a "free explore" toggle.

View switch next to it: **3D | Unwrapped**. "Unwrapped" replaces the WebGL canvas with the 2D cascade stage of 4.8 (the textbook blade-to-blade view). It is offered to everyone, and it is the automatic fallback.

Frame switch (compressor and turbine modes): **From the ground | Riding the rotor**.

### 4.8 The 2D stage (first-class view and the non-WebGL fallback)

A `<canvas>` 2D drawing of the mean-radius surface unrolled flat (x to the right, tangential direction up):

- three blade rows as cambered aerofoils from the section generator (0.5), enough copies to fill the height; the rotor row scrolls upwards at `U*kv`; in "Riding the rotor" the rotor is still and the stators scroll downwards;
- the same particles (2D: x and y = r_mean*theta), same velocity field, drawn as short streaks;
- the two velocity triangles drawn to scale at the rotor inlet and outlet with labelled arrows;
- stall: a band of five passages with red reversed streaks moving up at 40% of U;
- for fan, centrifugal and turbine modes: fan = cascade at the selected span (a span slider appears); turbine = the turbine cascade; centrifugal = a front view (r, theta) with spiral blades from the wrap function and particles spiralling outwards.

When WebGL is unavailable (no context, three.js failed to load, shader compile error, or three consecutive frames over 120 ms on the low tier), this view is used and a note appears in the deck: "Showing the flat view. Your device could not start 3D." Everything else works unchanged.

### 4.9 Performance tiers

`high`: 700 particles, pixel ratio up to 2. `medium` (default on phones): 450, ratio 1.5. `low`: 250, ratio 1, IGV row hidden, 5 span stations. A frame-time watchdog steps down a tier after 60 frames averaging over 28 ms, and to the 2D stage after that. The render loop pauses when the tab is hidden, when the sheet is at full height on phone (stage not visible), and when nothing moves under reduced motion (render on demand).

---

## 5. Shared UI components

### 5.1 The flight deck

Linked to the hero in compressor mode (other modes swap the readouts as noted).

**Sliders**

| Slider | Range | Default | Step | Shows |
|---|---|---|---|---|
| Shaft speed | 50% to 105% | 100% | 1% | "100% · about 9,550 rpm · blade speed 300 m/s" |
| Air flow | Vx from 90 to 250 m/s, shown as mass flow | 165 m/s = "38.7 kg/s" | 1 m/s | "38.7 kg/s · axial speed 165 m/s" |

State: `U = 300*N`, `phi = Vx/U`, then section 0.4. Mass flow shown = rho1 * Vx * 0.2262 with rho1 from T01 = 288.15 K, p01 = 101.325 kPa and V1 = Vx/cos(alpha1) (checked 38.66 kg/s at design).

**Pressure gauge**: a 180 deg dial, pressure ratio 1.00 to 1.80, needle plus big mono number ("1.35×"), sub-line "air leaves 35% squeezed, about 29 °C warmer" (dT0 = psi_eff*U^2/cp). The dial has a faint green arc for PR within the unstalled range at the current speed.

**Blade comfort meter**: a horizontal bar of the rotor diffusion factor from 0 to 0.8 with zones: "coasting" (< 0.30, grey), "working" (0.30 to 0.45, ok), "straining" (0.45 to 0.60, warn), "stalled" (> 0.60, bad), a marker, and the incidence in words: "air meets the blade 4° steeper than designed".

**Velocity triangle HUD** (SVG, 240 x 168 on wide): the combined diagram. Axial direction down, tangential to the right. From a common apex O: V1 (cold), W1 (accent); U drawn from the tip of W1 to the tip of V1. The outlet triangle is drawn from the same apex in the same colours with dashed strokes (V2, W2). A warm bar between the tips of V1 and V2 is labelled "Δ swirl". Under it one mono line: "work = U × Δ swirl = 300 × 96 = 28.8 kJ/kg". Scale: auto-fit so the largest vector uses 85% of the box; labels at arrow tips, with collision avoidance by nudging along the normal.

Other modes: fan = same deck with span selector (hub / mid / tip) and relative Mach readout; centrifugal = sliders "Tip speed" and "Backsweep", gauge to PR 8; turbine = sliders "Blade speed" and "Loading ψ", gauge shows "power out per kg" and the Soderberg efficiency.

Deck buttons: Motion (pause/resume), Frame (ground / rotor), View (3D / Unwrapped), Reset.

### 5.2 Charts

All charts are inline SVG with: axis titles in words plus symbol ("Air flow, corrected (% of design)"), tick labels >= 14 px, at most 6 ticks per axis, a draggable or slider-driven operating dot (accent, 12 px radius visual, 44 px hit area), direct labels on lines, and a text summary line under the chart for screen readers (`aria-live="polite"`, updated at most once per 400 ms).

### 5.3 Numbers

Format: 3 significant figures for physics values, thin-space thousands separators, units always shown. Typical engine values are prefixed "about".

### 5.4 Sources line

Each "Go deeper" ends with a "Read next" list in a tile: author, year, title, one-line reason. Plain text, no links.

---

## 6. The 13 concepts

Format for every concept below: header facts, then the seven parts with **final copy** (use the words as written; headings in bold are part names, not copy), the widget specification, and the quiz. Each quiz option carries its own explanation, shown when that option is tapped. "L2" etc. is the level chip of the part. Equations are written here in plain ASCII; typeset them with proper symbols on the page.

---

### m1. Euler equation & velocity triangles

Level 2 Intermediate · about 12 min · builds on c1 (thrust and momentum), f3 (vectors) · hands-on · scene "m1 lab frame"
One-line meaning (rail and list): "The work a rotor does equals blade speed times the change in swirl."
Next-up reason shown after m1: "Next: three numbers that describe any stage. They are just this triangle, with the units taken out."

**1 Hook (L1)**

Pull line: "The rain falls straight down. So why does it hit you in the face when you run?"

Because you are moving. The rain has not changed. Your point of view has. A spinning blade is a runner in a storm of air, and the whole of turbomachinery starts with that one change of viewpoint.

Think of it like: running in the rain. The rain falls straight down, but it hits you at an angle.

**2 Intuition (L1)** · widget W1a "Rain runner", then the hero frame switch

Stand still and the rain comes straight down at about 8 m/s. Start running at 4 m/s and it seems to come from ahead, tilted about 27° from vertical. Nothing happened to the rain. You subtracted your own speed from it.

Now swap the words. Rain becomes air. You become a blade. Your running speed becomes the blade speed, U.

- What a person standing next to the engine sees is the **absolute** velocity, V.
- What the blade feels is the **relative** velocity, W.
- They always differ by exactly the blade speed: **V = W + U**.

Draw those three arrows tip to tail and they close into a triangle. That is the velocity triangle. It is not a new law. It is the rain, drawn carefully.

Now press **Riding the rotor** on the stage. Same air, same machine. From the ground, the air leaves the rotor faster and swirling. From the blade, the same air has slowed down and straightened. Both views are true.

Surprise box, "Wait, what?": **A compressor rotor slows the air down and speeds it up at the same time.** Riding on the blade you see the air slow from about 258 to 194 m/s, like air in a widening pipe, so its pressure rises. From the ground the very same air speeds up from about 194 to 258 m/s, because the blade has flung it sideways. The rotor adds energy (ground view) and raises pressure (blade view) in one move. The stator then cashes in the extra speed for more pressure.

Widget **W1a Rain runner** (SVG, 2D)

- Picture: a side view of a runner with an umbrella; rain streaks drawn in the runner's frame.
- Controls: "Your speed" 0 to 10 m/s (default 0, step 0.5); "Rain speed" fixed 8 m/s (shown). A draggable umbrella (rotate about the hand, also a slider "Umbrella tilt" -10 to 60 deg for keyboard users).
- Physics: apparent rain angle from vertical = atan(run/8); apparent speed = sqrt(64 + run^2). At 4 m/s: 26.6 deg, 8.94 m/s. At 8 m/s: 45 deg.
- Visual: three arrows beside the runner, in the module colours: rain seen from the ground (cold blue, straight down), "you" (metal, horizontal), rain as you feel it (accent, tilted). They form a closed triangle that deforms live. The runner gets wet (blue dots on the figure) unless the umbrella tilt is within 5 deg of the apparent angle.
- Predict first: "You double your speed from 4 to 8 m/s. The rain's angle..." options: "doubles" / "less than doubles" / "more than doubles". (Less than doubles: 26.6 to 45 deg, it is a tangent.)
- Aha: the tilt is set by a ratio of two speeds. That ratio, turned around, will be the flow coefficient.
- A "Now make it a blade" button morphs labels: rain -> "air, V", you -> "blade, U", felt rain -> "W", and rotates the picture 90 deg so it matches the stage (axial left to right, blade moving up).

**3 In the engine (L2)** · scene "m1 lab frame"; second paragraph switches to fan mode

You are looking at one stage: a spinning ring (the rotor) followed by a fixed ring (the stator). The arrows at the blade row are the live triangles. Orange is what the blade feels. Blue is what the casing sees.

Follow one parcel of air:

1. It arrives with a little swirl (31.7° from straight) at about 194 m/s.
2. The rotor blade, moving at 300 m/s, feels it arriving at 50.2°, at about 258 m/s. The blade is curved to meet it head-on.
3. The blade bends the flow towards straight (as the blade sees it). From the ground the air now swirls more, 50.2°, and moves faster. It has gained energy.
4. The stator turns it back to 31.7° and slows it down, turning speed into pressure, ready for the next stage.

The same rule shapes the biggest blade in the engine. A CFM56-7B fan is about 1.55 m across and turns at about 5,175 rpm at 100% speed. Its tip moves at about 420 m/s, faster than sound. Its root moves at only about 126 m/s. So the tip feels the air arriving at about 68° and the root at about 37°. That is why a fan blade is twisted: every height along the blade is a different runner in the same rain.

**4 The maths (L2)**

Words-only summary (shown first for "New to this"): Push on something that is moving and you do work. A blade pushes the air sideways (it changes the air's swirl) while moving sideways itself. So the work per kilogram of air is the blade speed times the change in swirl speed. Nothing else. Not the blade's shape, not the pressure, not whether the flow is smooth.

Step 1. The triangle. In words: the air's swirl seen from the ground equals its swirl seen from the blade plus the blade speed.

```
V = W + U        components:  Vt = Wt + U,   Vx shared
tan(alpha) = Vt/Vx     tan(beta) = Wt/Vx   (we quote beta as a positive angle, measured against the rotation)
```

Step 2. Newton for rotation. In words: torque equals the rate at which angular momentum leaves minus the rate at which it enters.

```
Torque = mdot * (r2*Vt2 - r1*Vt1)
```

Step 3. Power is torque times angular speed, and omega*r is the blade speed U.

```
Power = mdot * (U2*Vt2 - U1*Vt1)
```

Step 4. Divide by mass flow and use the energy equation (work per kg = rise in stagnation enthalpy h0 = cp*T0):

```
dh0 = cp*(T02 - T01) = U2*Vt2 - U1*Vt1          Euler's turbomachinery equation
at one radius (U1 = U2):   dh0 = U*(Vt2 - Vt1) = U * (change in swirl)
```

So: this one line runs every fan, compressor, turbine, pump, propeller and wind turbine on Earth. If the swirl goes up, the machine is a compressor and the shaft puts work in. If it goes down, the machine is a turbine and work comes out.

Worked example (the stage on screen):

1. Blade speed at the mean radius: U = omega*r = 1000 rad/s x 0.30 m = 300 m/s (about 9,550 rpm).
2. Swirl in: Vt1 = Vx*tan(alpha1) = 165 x tan 31.72° = 102 m/s.
3. Swirl out: Vt2 = 165 x tan 50.19° = 198 m/s.
4. Work: dh0 = 300 x (198 - 102) = 300 x 96 = 28,800 J/kg.
5. Temperature rise: dT0 = 28,800 / 1005 = 28.7 K.
6. Pressure ratio with 90% efficiency from 288 K: (1 + 0.90 x 28.7/288.15)^3.5 = 1.35.
7. Power for 38.7 kg/s: 38.7 x 28.8 kJ/kg = about 1.1 MW, roughly 1,500 horsepower, into a ring of blades you could lift with two hands.

"Check the numbers" toggle: tan(alpha1) = 0.6182, tan(alpha2) = 1.2000, Vt2 - Vt1 = 165 x 0.5818 = 96.0 m/s.

**5 Try it (L2)** · two tasks

Task A, widget **W1b Close the triangle** (SVG, linked to the hero)

- Your job: "The blade moves at U. The air arrives as V1. Drag the orange arrow to show what the blade feels."
- Given: U (metal arrow, vertical, length from the deck), V1 (cold arrow from the apex). The learner drags the tip of W1. A dashed "error" segment shows the gap between W1 + U and V1.
- Snap: within 6 px the triangle closes with a soft click (colour to ok), and the hero flashes the matching W1 arrow. Then round 2: the same for the outlet. Then round 3: "Now the flow is reduced to 30 kg/s. Predict: does W1 get steeper or shallower?" (steeper), and the learner drags again.
- Keyboard alternative: two sliders (W1 angle, W1 length) with the same snap.
- Feedback copy on success: "Closed. V = W + U. You will draw this triangle for the rest of your career."

Task B, widget **W1c Fan blade from published numbers** (the tree's hands-on)

- Your job: "Pick a real fan. Find what the blade feels at the root, the middle and the tip."
- Presets (all "about"; sources: EASA/FAA type-certificate data sheets for 100% N1 speeds, manufacturer fan diameters):

| Preset | Fan diameter | 100% N1 | Tip speed (checked) |
|---|---|---|---|
| CFM56-7B (737NG) | 1.55 m | 5,175 rpm | 420 m/s |
| LEAP-1A (A320neo) | 1.98 m | 3,856 rpm | 400 m/s |
| GE90-115B (777) | 3.25 m | 2,355 rpm | 401 m/s |

- Controls: preset buttons; "Diameter" 0.5 to 3.5 m; "Speed" 1,000 to 8,000 rpm; "Hub/tip ratio" 0.25 to 0.5 (default 0.30); "Axial speed" 120 to 220 m/s (default 170); "Inlet temperature" fixed 288 K.
- Physics per radius (hub, 65% of tip radius, tip): U = pi*D*N/60 * (r/r_tip); no inlet swirl; beta1 = atan(U/Vx); W1 = sqrt(U^2 + Vx^2); T1 = 288.15 - Vx^2/(2*cp); a = sqrt(gamma*Rgas*T1); M_rel = W1/a.
- Checked values, CFM56-7B, Vx 170: hub U 126 m/s, beta1 36.5°, M_rel 0.64; mid U 273, 58.1°, 0.97; tip U 420, 68.0°, 1.37.
- Visual: a blade drawn as three stacked sections with the three triangles beside them; the twist between hub and tip leading edges is dimensioned ("31° of twist"); the supersonic part of the span is tinted warm with the label "faster than sound from here out".
- Second step, "How much swirl must it add?": a "Fan pressure ratio" slider 1.2 to 1.8 (default 1.65, efficiency 0.90): dT0 = 288.15*(FPR^0.2857 - 1)/0.90; swirl needed at each radius = cp*dT0/U. Checked at 1.65: dT0 = 49.2 K, work 49.5 kJ/kg, swirl needed 118 m/s at the tip, 181 m/s mid, 393 m/s at the hub.
- Aha (result line when the hub value exceeds 1.2 x hub U): "The root would have to swirl the air at three times its own speed. It can't. This is why the inner part of a fan does less work, and why engines add booster stages behind the root."
- The fan-mode hero follows the preset (blade count stays 18; the twist updates).

**6 Go deeper (L4)**

- **Rothalpy.** In the rotating frame, energy is not conserved along a streamline, but `I = h + W^2/2 - U^2/2` is (for adiabatic flow with no work other than the blade's). When the radius changes, the `U^2/2` term gives a pressure rise for free. It is small in axial machines and it is the whole story in centrifugal ones (m5).
- **Euler's equation does not care about loss.** It gives the work the air receives. How much of that becomes pressure is a separate question (efficiency, m7). A stalled blade still obeys Euler; it just delivers the wrong swirl.
- **Deviation.** Air does not leave exactly along the blade's trailing edge; it under-turns by a few degrees (Carter's rule is a classic estimate: deviation = m * camber * sqrt(pitch/chord), m about 0.2 to 0.3 for compressor cascades). Real design triangles use flow angles, and the metal is set from them.
- **Sign conventions** differ between books (Dixon & Hall measure relative angles so that compressor beta values are positive; some CFD codes use signed angles). Always sketch the triangle.

Read next: Dixon & Hall, *Fluid Mechanics and Thermodynamics of Turbomachinery* (7th ed., 2014), ch. 1 and 5. Cumpsty, *Jet Propulsion* (2nd ed., 2003), ch. 9. Saravanamuttoo, Rogers, Cohen, Straznicky, *Gas Turbine Theory*, ch. 5.

**7 Check yourself**

Q1 (L1). A blade moves up at 300 m/s. Seen from the ground, the air's sideways (swirl) speed is 100 m/s in the same direction. What sideways speed does the blade feel?
- 400 m/s, coming from ahead. Wrong: you added. The blade is moving the same way as the swirl, so they partly cancel.
- **200 m/s, coming from ahead.** Correct: W = V - U = 100 - 300 = -200. The minus sign means the air comes at the blade from the front, like rain at a runner.
- 100 m/s, unchanged. Wrong: that would only be true for a blade standing still (a stator).

Q2 (L2). A rotor at 350 m/s raises the air's swirl from 50 to 170 m/s. How much work per kilogram?
- 59,500 J/kg. Wrong: that is U times the final swirl. Euler uses the change in swirl.
- **42,000 J/kg.** Correct: 350 x (170 - 50) = 42,000 J/kg, about a 42 K temperature rise.
- 14,400 J/kg. Wrong: that is the swirl change squared. The blade speed must be in it.

Q3 (L2). Why is a fan blade twisted from root to tip?
- To make it stiffer. Wrong: twist follows aerodynamics; stiffness is handled by thickness, material and chord.
- **Because blade speed grows with radius, so the air meets the blade at a steeper angle further out.** Correct: U = omega*r. The tip is a faster runner in the same rain.
- Because the air is faster at the tip. Wrong: the axial air speed is nearly the same across the fan face. It is the blade that is faster.

Q4 (L2). Seen from the rotor of a compressor, the air slows down. Seen from the ground it speeds up. Which statement is right?
- Only the ground view is real. Wrong: both are real; pressure rise in the rotor is explained in the blade's frame.
- Only the blade view is real. Wrong: the energy added to the air is measured in the ground frame.
- **Both are correct. The frames differ by the blade speed.** Correct: V = W + U. The rotor diffuses the relative flow (pressure up) and adds absolute swirl (energy up).

Q5 (L3). The stage on screen loses flow at constant rpm. Using the triangle, what happens to the work per kg?
- It falls, because less air goes through. Wrong: less air per second, but each kilogram gets more swirl change.
- **It rises, because the outlet relative angle is fixed, so a smaller Vx leaves more swirl in the absolute frame.** Correct: psi = 1 - phi*(tan alpha1 + tan beta2). Lower phi, higher psi.
- It stays the same, because U is the same. Wrong: U is only half of Euler. The swirl change grows.

---

### m2. Flow coefficient, loading & reaction

Level 3 Advanced · about 12 min · builds on m1 · scene "m2"
One-line meaning: "Three numbers, with no units, that tell you the shape of any stage."
Next-up reason: "Next: use these numbers to see why compressors need so many stages."

**1 Hook (L1)**

Pull line: "A cyclist never asks how fast the pedals turn. They ask: which gear?"

Gears are ratios. They tell you if your legs will spin easily or strain, whatever the bike. Blades have gears too. Three ratios tell an engineer whether a stage is relaxed or strained, before a single blade is drawn.

Think of it like: gear ratios for blades. A few numbers tell you whether a stage is relaxed or strained.

**2 Intuition (L2)** · widget W2 in "simple" state (sliders only, cascade picture, no chart)

Take the velocity triangle and divide every arrow by the blade speed U. The size of the machine and its rpm disappear. What is left is pure shape, described by three numbers.

- **Flow coefficient, φ = Vx / U.** How fast the air comes through compared with how fast the blades go round. It is the tilt of the rain. Low φ: flat triangles, long thin passages, big annulus. High φ: steep triangles, a compact machine with fast, lossy flow.
- **Loading, ψ = work / U².** How much each blade is asked to do for its speed. It is the gear. A relaxed compressor stage is about 0.3 to 0.4. A hard-working turbine stage is about 1.5 to 2.
- **Reaction, R.** How the pressure change is shared between the rotor and the stator. R = 0.5 means half each, and the rotor and stator blades become mirror images.

Drag the sliders. The blades bend to match.

Surprise box, "Wait, what?": **A toy fan and a GE90 fan with the same three numbers have the same blade shapes.** Size and speed set how much air and power. φ, ψ and R set the angles. That is why one chart can guide the design of every stage ever built.

**3 In the engine (L2)** · scene "m2" (unwrapped view of the cutaway, blades re-loft with the sliders)

Typical values, all "about" (Dixon & Hall; Cumpsty; Saravanamuttoo):

| Machine | φ | ψ | R | What you see |
|---|---|---|---|---|
| Core compressor stage | 0.4 to 0.7 | 0.3 to 0.45 | 0.5 to 0.8 | thin, gently curved blades, many stages |
| Fan (tip to hub varies a lot) | 0.5 to 0.7 | 0.3 to 0.5 at mid-span | high | big twisted blades |
| HP turbine | 0.4 to 0.6 | 1.5 to 2.2 | 0.3 to 0.5 | thick, strongly curved blades, one or two stages |
| LP turbine | 0.8 to 1.1 | 1.8 to 2.5+ | about 0.5 | many thin, highly curved blades |

A turbine blade does about five times the work of a compressor blade at the same speed. Hold that thought; m3 explains why it is allowed to.

**4 The maths (L3)**

Words-only summary: Divide Euler's equation by U squared and it becomes "loading = change in swirl, measured in blade speeds". Add how fast the air goes through and how the job is shared, and every angle in the stage is fixed.

Step 1. Loading from Euler. In words: the work, in units of U², is the swirl change in units of U.

```
psi = dh0/U^2 = (Vt2 - Vt1)/U = phi*(tan(alpha2) - tan(alpha1))        (compressor)
```

Step 2. Reaction. In words: the share of the static enthalpy rise that happens in the rotor. For a repeating stage with constant Vx:

```
R = 1 - (Vt1 + Vt2)/(2U) = 1 - (phi/2)*(tan(alpha1) + tan(alpha2))
```

Step 3. Solve the two for the angles (compressor, angles as positive magnitudes):

```
tan(alpha1) = (1 - R - psi/2)/phi        tan(beta1) = (R + psi/2)/phi
tan(alpha2) = (1 - R + psi/2)/phi        tan(beta2) = (R - psi/2)/phi
```

Step 4. The same for a turbine (station 2 = rotor inlet, 3 = rotor outlet, swirl positive with rotation):

```
Vt2/U = 1 - R + psi/2        Vt3/U = 1 - R - psi/2
zero swirl at exit when  psi = 2*(1 - R)       (R = 0.5: psi = 1.   R = 0, an impulse stage: psi = 2)
```

So: pick φ, ψ, R and you have picked the blade shapes.

Worked example 1 (the reference compressor stage, φ 0.55, ψ 0.32, R 0.5): tan(alpha1) = (0.5 - 0.16)/0.55 = 0.618, so alpha1 = 31.7°. tan(beta1) = (0.5 + 0.16)/0.55 = 1.2, so beta1 = 50.2°. By symmetry alpha2 = 50.2°, beta2 = 31.7°. The rotor turns the relative flow by 18.5° and slows it to cos 50.2° / cos 31.7° = 0.75 of its inlet speed.

Worked example 2 (an HP turbine like the CFM56-7B's, estimated): the HP compressor absorbs about 430 kJ/kg (pressure ratio about 11 from about 380 K at 87% efficiency). The single-stage HP turbine must supply it at a mean blade speed of about 500 m/s (about 14,460 rpm at about 0.33 m). So ψ = 430,000 / 500² = about 1.7. With φ = 0.6 and R = 0.5: nozzle exit angle 66.3°, rotor turns the relative flow from +31.3° to -66.3°, a total of 97.6°. Compare the compressor's 18.5°. (Mean radius is our estimate from published cross-sections. Say "about".)

**5 Try it (L3)** · widget **W2 Stage shaper**

- Your job, round 1: "Design a compressor stage that does ψ = 0.40 without breaking the diffusion limit." Round 2: "Design a turbine stage with ψ = 2 and at least 88% efficiency. Then try to push it to 92%."
- Mode toggle: Compressor | Turbine.
- Controls:

| Slider | Compressor range (default) | Turbine range (default) | Step |
|---|---|---|---|
| φ | 0.30 to 1.00 (0.55) | 0.30 to 1.30 (0.60) | 0.01 |
| ψ | 0.10 to 0.60 (0.32) | 0.60 to 3.00 (1.73) | 0.01 |
| R | 0.00 to 1.00 (0.50) | 0.00 to 0.90 (0.50) | 0.01 |
| Solidity σ (compressor only) | 0.6 to 2.0 (1.2) | | 0.05 |

- Presets: "Reference compressor (0.55, 0.32, 0.5)", "Axial inlet, no pre-swirl (0.55, 0.32, 0.84)", "HP turbine (0.6, 1.73, 0.5)", "LP turbine (0.9, 2.2, 0.5)", "Impulse turbine (0.6, 2.0, 0.0)".
- Left visual: a blade-to-blade cascade (two rotor blades, two stator blades) from the section generator with metal angles from section 0.2, and both triangles drawn in the standard colours. Blades thicken in turbine mode (t/c 0.2).
- Right visual: the **φ-ψ chart** with the operating dot (draggable, moves both sliders).
  - Turbine mode: this is a **Smith chart**. Background contours of Soderberg efficiency (section 0.2) at 86, 88, 90, 92, 94% computed on a 40 x 40 grid for the current R. Caption: "Contours from Soderberg's loss correlation, no tip leakage. Smith's 1965 chart was measured on about 70 Rolls-Royce turbines and shows the same shape: the best efficiency sits at low φ and low ψ."
  - Compressor mode: the region where the rotor or stator de Haller number is below 0.72 is hatched "too much diffusion", and the line DF = 0.6 (for the current σ) is drawn.
- Readouts: all four angles; rotor turning; de Haller (rotor and stator) and DF with ok/warn/bad chips (compressor); Soderberg efficiency, exit swirl angle, Zweifel-based blade count for the rotor at Z = 0.8 and mean radius 0.33 m with axial chord 30 mm (turbine): `count = 2*pi*r/(s)`, `s = b*0.8/(2*cos^2(beta3)*(tan|beta2| + tan|beta3|))`.
- Checked values the widget must reproduce: compressor default: 31.72, 50.19, 50.19, 31.72 deg, de Haller 0.753, DF 0.403. Turbine (0.6, 1.73, 0.5): alpha2 66.27, alpha3 -31.31, eta 0.889, s/b = 0.857. Turbine (0.6, 1.0, 0.5): alpha3 = 0, eta 0.923. Turbine (0.8, 2.0, 0.5): eta 0.882. Turbine (0.4, 0.8, 0.5): eta 0.936. Turbine (1.2, 2.5, 0.5): eta 0.866.
- Predict first (round 1): "To get more work from a compressor stage at the same speed you must..." options: "turn the air more" (right) / "let more air through" / "use fewer blades".
- Aha, compressor: past ψ of about 0.40 to 0.45 the hatched zone is unavoidable at any φ and R: "A compressor stage cannot simply be asked for more. Diffusion sets a ceiling." Aha, turbine: efficiency climbs as you move down and left, but the stage does less work, so the engine would need more stages: "The most efficient turbine is not the best engine. Designers accept a point or two of efficiency to save a whole stage of weight and cost."
- Linked hero: the stage's blades re-loft to the chosen compressor shape (turbine mode switches the hero to turbine mode with the reference geometry only).

**6 Go deeper (L4)**

- **Why 50% reaction is popular, and why engines often go higher.** With R = 0.5 the rotor and stator share the diffusion equally, which minimises the worst de Haller number for a given ψ. But front stages often have no inlet swirl (R = 1 - ψ/2, about 0.8), which raises the rotor's relative Mach number and its loading. Designers trade this against the weight of inlet guide vanes.
- **Smith chart caveats.** Smith's efficiencies were corrected to zero tip clearance, for stages of the 1950s and 60s. Modern 3D design moves the levels up by a few points, not the shape. Cooling flows in HP turbines change the picture again.
- **Compressor "Smith charts"** exist too (e.g. Casey 1987; Dickens & Day 2011 on highly loaded stages). They show an optimum near φ of about 0.5 to 0.6, ψ about 0.3 to 0.4.
- **Reaction off the mean line.** With free-vortex blading, R(r) = 1 - (1 - R_mean)*(r_mean/r)^2. Our reference stage goes from 0.22 at the hub to 0.65 at the tip. Low hub/tip ratio stages can reach negative hub reaction, which is why other vortex designs exist (m8).

Read next: Smith, S. F. (1965), "A simple correlation of turbine efficiency", J. Royal Aeronautical Society 69. Dixon & Hall ch. 4 and 5. Lewis, *Turbomachinery Performance Analysis* (1996) for stage-shape charts.

**7 Check yourself**

Q1 (L2). φ = 0.5 means...
- the stage is 50% efficient. Wrong: φ is a ratio of speeds, not an efficiency.
- **the air's axial speed is half the blade speed.** Correct: φ = Vx/U.
- half the pressure rise is in the rotor. Wrong: that is reaction, R.

Q2 (L3). A compressor stage has φ = 0.5, ψ = 0.4, R = 0.5. What is tan(beta1)?
- 0.6. Wrong: that is (R - ψ/2)/φ, the outlet angle beta2.
- **1.4.** Correct: (R + ψ/2)/φ = (0.5 + 0.2)/0.5 = 1.4, so beta1 is about 54.5°.
- 0.8. Wrong: that is ψ/φ, the difference between the two tangents, not either one.

Q3 (L3). A turbine stage with R = 0.5 has no swirl left at its exit. What is its loading?
- ψ = 0.5. Wrong: that would leave swirl in the direction of rotation.
- **ψ = 1.** Correct: zero exit swirl needs ψ = 2(1 - R) = 1.
- ψ = 2. Wrong: that is the zero-swirl loading for an impulse stage (R = 0).

Q4 (L3). On a Smith chart, the highest efficiencies are found at...
- high φ and high ψ. Wrong: high velocities and high turning both raise loss.
- **low φ and low ψ.** Correct: slow, gently turned flow loses least. The price is more stages and more weight.
- high φ and low ψ. Wrong: high φ means high through-flow speed, and loss grows with speed squared.

---

### m3. Axial compressors & fans

Level 3 Advanced · about 15 min · builds on m2, t6 (compressible flow) · scene "m3"
One-line meaning: "A relay of small wings, each allowed to squeeze the air only a little."
Next-up reason: "Next: put a whole compressor on one chart, and find the cliff edge."

**1 Hook (L1)**

Pull line: "Water runs downhill by itself. Try pushing it uphill with your hands."

A turbine lets gas run downhill, from high pressure to low. Easy. A compressor pushes air uphill, into higher pressure. The air does not want to go, and if you push too greedily it slides back past your fingers.

Think of it like: a relay team of tiny wings, each squeezing the air a little more. Nobody runs the whole race alone.

**2 Intuition (L1)** · widget W3a

Look at the gap between two compressor blades. Because the blades curve, the gap gets wider towards the back. A widening passage is a **diffuser**: the air slows down and its pressure rises. That is all a compressor blade row is. Thirty or so small diffusers in a ring.

Here is the catch. The air right next to the blade surface is already slow and tired (the boundary layer). Ask it to climb too steep a pressure hill and it gives up, stops, and peels away from the surface. The blade has stalled. So each row may only slow the air a little: to about three quarters of its entry speed, no less.

That one limit explains the look of every jet engine. One turbine stage can drive five or more compressor stages, because going downhill has no such limit.

Surprise box, "Wait, what?": **A compressor blade that turns the air 20° is working harder than a turbine blade that turns it 100°.** Turning is not the difficulty. Slowing down is. The turbine blade speeds the flow up, which keeps its boundary layer thin and stuck on.

Widget **W3a How much can one blade do?** (SVG cascade passage)

- Your job: "Turn the air as much as you can before the flow lets go."
- Controls: "Outlet angle β2" 50° down to 5° (default 31.7°, inlet fixed at 50.2°); "Solidity (blades per unit length)" 0.6 to 2.0 (default 1.2); toggle "Run it backwards, as a turbine".
- Physics: turning = beta1 - beta2; de Haller = cos(beta1)/cos(beta2); passage width ratio (out/in) = cos(beta2)/cos(beta1); DF from section 0.2; ideal static pressure rise coefficient Cp = 1 - (de Haller)^2.
- Visual: two blades from the generator; streamlines between them spreading apart; the suction-side boundary layer drawn as a grey band whose thickness grows with DF (thickness = chord * 0.02 * (1 + 3.5 DF + 37 DF^4) scaled x3 for visibility); for DF > 0.6 a separation bubble with small recirculating arrows grows from the rear of the suction side and the streamlines no longer follow the blade. Chips: "Turning 18.5°", "Slows to 75%", "DF 0.40".
- Turbine toggle: the picture becomes a turbine vane passage with axial inlet (0°) and the slider now sets the outlet angle from 30° to 75° (default 66°). The passage narrows towards the exit, the boundary layer band stays thin at any turning (thickness fixed at chord x 0.02 x 3), no bubble ever appears, and the chips read "Turning 66°", "Speeds up to 246%" (1/cos of the outlet angle), "accelerating: no diffusion limit".
- Predict first: "More blades (higher solidity) will let the row turn the air..." "more" (right) / "less" / "the same".
- Aha: the limit is on slowing down (de Haller about 0.72, DF about 0.6), and extra blades help only a little while adding friction.

**3 In the engine (L2)** · scene "m3", then fan mode

A core compressor is a relay. The CFM56-7B's high-pressure compressor has 9 stages and a pressure ratio of about 11, so each stage multiplies pressure by about 1.3. The GE9X does about 27 in 11 stages, about 1.35 each. The blades shrink as you go back because the air is denser and needs less room.

The fan is the first runner and the odd one out. Its tips move at about 400 to 450 m/s, so the outer part of the blade meets the air faster than sound. There, the pressure rise comes mostly from a **shock wave** standing in each passage: the air slams from supersonic to subsonic in a fraction of a millimetre. Fan tip sections are thin and almost flat for that reason. They are shock holders, not wings.

Three tricks keep a long compressor happy away from its design speed (you will see why in the Try it):

- **variable stator vanes** on the front stages, which re-aim the air as the engine slows;
- **bleed valves** part-way along, which let air escape;
- **two or three shafts**, so front and back can turn at different speeds.

**4 The maths (L3)**

Words-only summary: Two numbers police the diffusion in a blade row. The de Haller number is simply exit speed over entry speed. The diffusion factor adds a term for how hard the turning loads the suction surface. Stage pressure ratio then follows from the work and the efficiency. And the same work gives less pressure ratio in hotter air, so later stages look "weaker" even when they work just as hard.

```
de Haller:   W2/W1 >= about 0.72
Lieblein:    DF = 1 - W2/W1 + (change in Wt)/(2*sigma*W1)   <= about 0.6 at the limit, about 0.45 for design
stage:       PR = (1 + eta*dT0/T01)^(gamma/(gamma-1)),    dT0 = psi*U^2/cp
whole machine with polytropic efficiency eta_p:   T02/T01 = PR^((gamma-1)/(gamma*eta_p))
```

Worked example 1, how many stages? Target pressure ratio 10 from 288 K with eta_p = 0.90, using our reference stage (28.7 K per stage).

1. Temperature ratio = 10^(0.2857/0.90) = 10^0.3175 = 2.077.
2. Temperature rise = 288.15 x 1.077 = 310 K.
3. Stages = 310 / 28.7 = 10.8. Build 11.

Worked example 2, why later stages give less pressure ratio: the first stage of the lab's 7-stage design raises 288 K air by 23.5 K and gets PR 1.28. The seventh raises 429 K air by the same 23.5 K and gets only 1.18. Same work, hotter air, smaller ratio.

Worked example 3, the fan tip as a shock compressor: at the CFM56-7B fan tip the relative Mach number is about 1.37. A normal shock at Mach 1.3 raises static pressure by a factor of 1.805 and keeps 97.9% of the stagnation pressure. As a compressor, that shock is about 96% efficient. At Mach 1.5 the numbers are 2.46, 93.0% and about 92%. Weak shocks are superb compressors. Strong ones are wasteful.

**5 Try it (L3)** · widget **W3b Keep ten stages happy** (the matching problem)

- Your job: "Slow the engine to 70% speed. Which stages get into trouble? Then fix them."
- Model (stage stacking, checked in `chk4.py`/`chk5.py`): a 10-stage compressor built from the reference stage shape (phi 0.55, psi 0.32, R 0.5, constant mean radius 0.30 m, design 40 kg/s, eta_p 0.90: design PR 8.80, exit T0 574.7 K, blade heights from 124 mm to 29 mm). Annulus areas and per-stage inlet densities are frozen from the design. Off-design, for speed fraction n and inlet flow mdot, march through the stages:
  1. Solve Vx from continuity `mdot = rho*Vx*A` with `rho` from the local T0, p0 and `V1 = Vx*sqrt(1 + tan^2(alpha1))` (fixed-point iteration, relaxation 0.5, 60 iterations max).
  2. `phi = Vx/(n*300)`, `psi = 1 - phi*(tan(alpha1) + tan(beta2))`, `eta = 0.90 - 1.0*(phi/0.55 - 1)^2`, `dT0 = psi*U^2/cp`, `PR = (1 + eta*dT0/T0)^3.5`.
  3. Incidence = atan(1/phi - tan(alpha1)) - beta1_design.
  The compressor exhausts through a choked nozzle: `mdot_exit*sqrt(T0_exit)/p0_exit = K` with K fixed at the design value. For each n, find mdot by bisection (between 2 and 60 kg/s).
  - **Variable stators** switch: adds (20°, 13°, 7°) x setting to alpha1 of stages 1, 2, 3 (setting 0 to 1 slider, default 0).
  - **Bleed valve** slider 0 to 20% (default 0): flow leaving after stage 4; stages 5 to 10 and the exit nozzle see mdot*(1 - bleed).
- Controls: "Shaft speed" 60 to 100% (default 100); VSV setting; bleed.
- Visual: a side view of the 10 stages (shrinking blades) above a bar chart of incidence per stage, with zones: |i| < 5° ok, +5 to +8° warn, > +8° bad "stalling", < -8° "choking, negative incidence". The compressor picture tints each stage accordingly.
- Checked values (incidence, degrees, stage 1 ... 10):
  - n = 1.00: all 0 (within 0.1).
  - n = 0.80: +10.2, 8.9, 7.6, 6.3, 4.9, 3.4, 1.8, 0.1, -2.0, -4.3; PR 5.61; flow 27.2 kg/s.
  - n = 0.70: +15.4, 13.1, 10.9, 8.7, 6.5, 4.3, 1.9, -0.8, -3.8, -7.3; PR 4.07; flow 20.7 kg/s.
  - n = 0.70, VSV 1, bleed 15%: +4.1, 2.8, 1.6, 1.7, 6.0, 4.0, 1.9, -0.4, -3.0, -6.0.
- Predict first: "At 70% speed, which end of the compressor stalls first?" "front" (right) / "back" / "all together".
- Aha: "At low speed the back stages no longer squeeze the air enough, so it is too bulky for the small rear passages. The rear chokes, the flow backs up, and the front stages starve and stall. Front and back of a compressor want different things. Variable vanes and bleed are the peace treaty."
- A small second card, **W3c Shock or no shock**: slider "Relative Mach number" 0.6 to 1.6; readouts for a normal shock when M > 1: static pressure ratio `1 + 2*gamma/(gamma+1)*(M^2 - 1)`, stagnation pressure ratio, "efficiency as a compressor" = `(p_ratio^0.2857 - 1)/(T_ratio - 1)`. Checked: M 1.2: 1.513, 0.9928, 98.2%; M 1.3: 1.805, 0.9794, 96.3%; M 1.4: 2.120, 0.9582, 94.0%; M 1.5: 2.458, 0.9298, 91.5%; M 1.6: 2.820, 0.8952, 88.9%.

**6 Go deeper (L4)**

- **Transonic fan aerodynamics.** The passage shock sits near the leading edge at peak efficiency and moves forward and strengthens towards stall; precompression aerofoils (a slightly concave front suction surface) weaken it. Tip relative Mach numbers are kept to about 1.3 to 1.5. Reference machines: NASA Rotor 67 (22 blades, pressure ratio 1.63, 33.25 kg/s, 16,043 rpm, tip speed 429 m/s) and Rotor 37 (m10).
- **End-wall blockage and the work-done factor.** Boundary layers on hub and casing thicken through a multi-stage machine and reduce the effective flow area. British practice applies a "work-done factor" falling from about 0.98 to about 0.83 over the first stages (Saravanamuttoo et al.); modern throughflow codes model blockage explicitly.
- **Multi-stage matching** is the real art. A 1% error in the flow capacity of stage 1 is a much larger incidence error by stage 10. See Cumpsty, *Compressor Aerodynamics*, ch. 2 and the stage-stacking method.
- **Reynolds number and roughness** move the loss and the stall point; small-engine compressors lose several points of efficiency for this reason.

Read next: Cumpsty, *Compressor Aerodynamics* (1989/2004). Lieblein, Schwenk & Broderick (1953), NACA RM E53D01 (the diffusion factor). de Haller (1953). Strazisar et al. (1989), NASA TP-2879 (Rotor 67 laser measurements).

**7 Check yourself**

Q1 (L1). Why does a jet engine have many more compressor stages than turbine stages?
- Compressor blades are smaller. Wrong: size is a result, not the cause.
- **Slowing air against rising pressure can only be done a little at a time, or the flow separates.** Correct: diffusion is limited; expansion is not.
- Turbines spin faster. Wrong: the HP turbine and HP compressor share a shaft and turn at the same speed.

Q2 (L3). A rotor has beta1 = 55° and beta2 = 35°. What is its de Haller number, and is it acceptable?
- 0.64, acceptable. Wrong: that is the ratio of the angles, which means nothing here.
- **0.70, slightly too much diffusion.** Correct: cos 55°/cos 35° = 0.574/0.819 = 0.70, just under the 0.72 guide.
- 1.43, fine. Wrong: that is the inverse. The relative flow slows down, so the ratio is below 1.

Q3 (L3). At low speed, the front stages of a fixed-geometry compressor tend to...
- choke. Wrong: it is the rear that chokes, because the air arrives there less compressed and bulkier.
- **stall, because the rear cannot pass the flow, so axial speed at the front drops and incidence rises.** Correct.
- run exactly at design incidence. Wrong: only at one speed can all stages be matched at once.

Q4 (L3). The same stage temperature rise gives a lower pressure ratio in a rear stage because...
- rear blades are less efficient. Wrong: the effect exists even at equal efficiency.
- **pressure ratio depends on dT0/T0, and T0 is higher at the back.** Correct: PR = (1 + eta*dT0/T0)^3.5.
- the air is denser. Wrong: density changes the blade height, not the ratio.

Q5 (L4). A normal shock at relative Mach 1.3 is...
- a disaster for efficiency. Wrong: it loses only about 2% of stagnation pressure.
- **an efficient way to raise pressure: about 1.8 times the static pressure for about 2% stagnation loss.** Correct. This is why transonic fans work.
- impossible inside a blade passage. Wrong: every modern fan tip runs with one.

---

### m4. Compressor maps, stall & surge

Level 3 Advanced · about 15 min · builds on m3 · hands-on · scene "m4"
One-line meaning: "One chart shows everything a compressor can do, and the line it must never cross."
Next-up reason: "Next: a compressor with no diffusion limit worries at all. It flings the air outwards."

**1 Hook (L1)**

Pull line: "Climb a hill in too high a gear. The bike slows, your legs lock, and you stop dead."

Your legs had power. They just could not deliver it at that speed and that load. A compressor can be asked for too much pressure at too little flow in exactly the same way. When it gives up, it does so in milliseconds, with a bang you can hear across an airfield and flames from both ends of the engine.

Think of it like: blowing too hard into a thin straw. The flow suddenly chokes and coughs back.

**2 Intuition (L1)** · widget W4a in "explore" state

A compressor map is the compressor's whole personality on one chart. Across: how much air goes through. Up: how much it is squeezed.

- Each curved **speed line** is one rpm. Slide along it by opening or closing a valve downstream.
- Close the valve and you climb the line: less air, more pressure. Until the blades stall. The ends of all the speed lines join up into the **surge line**. Beyond it the compressor cannot hold the pressure it has built.
- The engine does not wander all over the map. Whatever sits downstream (the combustor and turbine) ties it to one path, the **working line**.
- The gap between working line and surge line is the **surge margin**. It is the engine's safety buffer for bad days: crosswinds, worn blades, slammed throttles.

Two different things can happen at the line. In **rotating stall**, a patch of stalled flow runs around the annulus at about half the rotor speed, and the compressor limps on at much lower pressure. In **surge**, the whole flow breaks down and reverses, then recovers, then breaks down again, a few times a second.

Surprise box, "Wait, what?": **Slamming the throttle open pushes the engine towards surge, not away from it.** More fuel heats the gas at once, but the heavy rotor needs seconds to speed up. Hotter gas is bulkier and the turbine nozzle is already choked, so the compressor is suddenly blowing into a tighter exit at the same rpm. The operating point jumps up its speed line towards the surge line. Engine controls limit fuel during acceleration for exactly this reason.

**3 In the engine (L2)** · scene "m4" (stall cell and surge effects driven by the widgets)

Every compressor in the engine has its own map: fan, booster, HP compressor. The control system (the FADEC) knows them and protects the margin with the tools from the last lesson: variable stator vanes, bleed valves, and limits on how fast fuel may rise.

What surge looks like from the cabin: one or more loud bangs, a jolt, sometimes a flash at the inlet or exhaust. It usually clears itself in a fraction of a second when the control cuts fuel. It is rare, engines are certified to survive it, and pilots train for it. What it does to the blades (large reversing loads) is why designers pay several points of efficiency to keep margin.

Typical design surge margins are about 15 to 25% for core compressors, defined at constant corrected flow (Walsh & Fletcher, *Gas Turbine Performance*). Say "about".

**4 The maths (L3)**

Words-only summary: The map uses "corrected" flow and speed so that one chart works on a hot day, a cold day and at altitude. The working line comes from the choked turbine downstream. Surge margin is the fractional gap in pressure ratio between the two lines. Whether a compressor stalls quietly or surges violently depends on one number, Greitzer's B, which compares the blade speed with the "springiness" of the air stored downstream.

Step 1. Corrected quantities. In words: they are Mach numbers in disguise.

```
corrected flow  = mdot*sqrt(T01/288.15)/(p01/101325)        corrected speed = N/sqrt(T01/288.15)
```

Step 2. The working line. In words: the turbine nozzle is choked, so the flow it accepts is fixed by the pressure and temperature in front of it.

```
mdot*sqrt(T04)/p04 = constant   =>   corrected flow  is proportional to  PR / sqrt(T04/T02)
```

So at a fixed temperature ratio T04/T02 the working line is nearly a straight line through the map. Raise T04/T02 (more fuel) and the line swings towards surge.

Step 3. Surge margin, at constant corrected flow:

```
SM = (PR_surge - PR_working)/PR_working
```

Step 4. Stall or surge? Greitzer's B parameter (Greitzer 1976):

```
B = U/(2*a) * sqrt(Vp/(Ac*Lc))         U blade speed, a speed of sound, Vp volume stored downstream (plenum),
                                        Ac compressor duct area, Lc effective duct length
Helmholtz frequency  omega_H = a*sqrt(Ac/(Vp*Lc))
```

Above a critical B (about 0.8 for Greitzer's rig; it depends on the compressor) the system surges. Below it, it settles into rotating stall.

Worked example 1 (the map on screen, checked): at 100% speed the working point is at 100% flow, PR 10.0. The surge line at the same flow is at PR 12.2. SM = (12.2 - 10.0)/10.0 = 22%. At 70% speed: working PR 4.44, surge 4.79, SM = 7.9%. The margin has nearly gone. Open the bleed valve and it returns to about 18%.

Worked example 2 (a lab rig): U = 100 m/s, a = 340 m/s, plenum 1 m³, duct area 0.1 m², duct length 1 m. B = 100/680 x sqrt(1/(0.1 x 1)) = 0.147 x 3.16 = 0.47: rotating stall. Triple the speed to 300 m/s: B = 1.40: surge. Same rig, same blades. Only the speed changed. Helmholtz frequency: 340 x sqrt(0.1) = 107.5 rad/s, about 17 Hz; surge cycles run several times slower than this.

**5 Try it (L3)** · two widgets

Widget **W4a The compressor map**

- Your job (three tasks, shown one at a time): (1) "Take the engine from idle to 100% and read the surge margin on the way." (2) "At 70% speed the margin is thin. Fix it." (3) "Slam the throttle from 70%. Can you keep it out of surge?"
- Map model (teaching map, generic 10:1 core compressor; label on the chart: "Illustrative map, built from simple formulas"). Flow m is in fractions of design corrected flow, n in fractions of design speed:

```
choke flow      mch(n) = 1.015*n^1.8
surge flow      msu(n) = mch(n)*(0.946 - 0.12*(1 - n))
surge line      PRs(m) = 1 + 11.2*m^1.58
speed line      x = (m - msu)/(mch - msu), 0 <= x <= 1:   PR(m, n) = 1 + (PRs(msu(n)) - 1)*(1 - 0.27*x^2)
                at x = 1 the line drops vertically (choke) down to 0.7 of its choke PR
efficiency      eta(m, n) = 0.87 - 0.25*(n - 0.97)^2 - 0.25*(x - 0.45)^2
working line    m = K*PR/sqrt(TR(PR)),  TR = 1 + (PR^0.2857 - 1)/0.86,  K = Kd*kT*kB
                Kd = 0.144299 (puts the design point at m = 1, PR = 10)
                kT = 1/sqrt(tau), tau = (T04/T02)/(design T04/T02)      (fuel)
                kB = 1.08 with the bleed valve open, else 1
operating point = intersection of the speed line and the working line (bisection in m between msu and mch);
                  if the working line lies above the speed line's surge point: SURGE
surge margin    SM = PRs(m_op)/PR_op - 1
```

- Draw: speed lines at n = 0.6, 0.7, 0.8, 0.9, 0.95, 1.0, 1.05 labelled directly ("70%"); surge line (bad colour, labelled "surge line"); working line (ink, labelled); efficiency islands at 0.80, 0.83, 0.85 as closed thin outlines (join the two crossings of each level on successive speed lines); the operating dot; a bracket from the dot up to the surge line labelled with SM.
- Controls: "Shaft speed" 60 to 105% (default 100%); "Fuel (turbine temperature)" tau 0.90 to 1.20 (default 1.00); "Bleed valve" switch; button "Slam the throttle"; switch "Acceleration limiter".
- Slam model: from the current steady point at n0: tau jumps to 1.15 (limiter off) or to `min(1.15, value that keeps SM >= 5%)` re-evaluated each step (limiter on). Then `dn/dt = 0.25*(tau - 1)` per second until n reaches 1.0, at which tau returns to 1. The dot moves along the instantaneous intersection. If no intersection exists: surge event (dot flashes on the surge line, hero shows surge for 2 s, message "Surge. The control would cut fuel now."), then reset to n0.
- Checked values: steady SM at n = 0.6, 0.7, 0.8, 0.9, 1.0, 1.05: 7.9, 7.9, 11.1, 16.1, 22.0, 25.2%. Operating points: (0.504, 4.44) at 0.7; (1.000, 10.00) at 1.0. Bleed open: 18.4% at 0.7 (point 0.517, 4.18), 34.0% at 1.0. With tau = 1.15: surge at 0.7; SM 1.5% at 0.8; 11.6% at 1.0.
- Readouts: speed, flow (% of design), PR, efficiency, SM chip (ok >= 15%, warn 8 to 15%, bad < 8%).
- Predict first (task 3): "You push the throttle forward hard. In the first half second the operating point moves..." "right, along the working line" / "up, towards the surge line" (right) / "down, away from surge".
- Aha: the working line is not a property of the compressor. It is set by what is downstream, and you can move it.

Widget **W4b Stall or surge?** (Moore-Greitzer model, also used in m11)

- Your job: "Close the throttle until the compressor gives up. Then change B and do it again."
- Model (Moore & Greitzer 1986, one-mode Galerkin form; states: Phi = annulus-average flow coefficient, Psi = pressure rise coefficient, J = squared amplitude of the rotating-stall wave; xi = time in rotor radians, so rotor revolutions = xi/(2*pi)):

```
compressor characteristic (steady, unstalled):
   Psi_c(Phi) = psi_c0 + H*(1 + 1.5*(Phi/W - 1) - 0.5*(Phi/W - 1)^3)       psi_c0 = 0.30, H = 0.18, W = 0.25
   (peak at Phi = 0.50, Psi = 0.66)
throttle:  Phi_T = gamma_T*sqrt(Psi)
dPsi/dxi = (W/H)/(4*B^2) * (Phi/W - Phi_T/W) * (H/lc)
dPhi/dxi = ( -(Psi - psi_c0)/H + 1 + 1.5*(Phi/W - 1)*(1 - J/2) - 0.5*(Phi/W - 1)^3 ) * (H/lc)
dJ/dxi   = J*(1 - (Phi/W - 1)^2 - J/4) * 3*a*H/((1 + m*a)*W)
lc = 8, a = 1/3.5, m = 1.75.   Integrate with RK4, step 0.05; keep J >= 1e-6 (this floor is the "noise" that seeds stall).
```

- Controls: "Throttle opening" gamma_T 0.40 to 0.90 (default 0.75); "B" 0.1 to 2.0 (default 0.2); buttons "Run / Pause", "Reset". Simulation rate: 60 xi per second of wall time (about 10 rotor revolutions per second).
- Visuals: (1) the Phi-Psi plane with the cubic characteristic, the throttle parabola, and the moving state with a fading trail; (2) time traces of Psi (pressure) and Phi (flow) for the last 300 revolutions; (3) an annulus ring whose tint shows the stall wave: brightness around the ring = sqrt(J)*cos(theta - 0.4*xi), i.e. a cell travelling at 40% of rotor speed (drawn only when J > 0.05).
- Checked behaviour (steady state after closing the throttle from 0.66):
  - B = 0.2: unstalled down to gamma_T about 0.62 (Phi 0.504, Psi 0.660). At 0.61 and below it drops into rotating stall: e.g. gamma_T 0.58: Phi 0.367, Psi 0.400, J 3.13. That is a 39% loss of pressure rise. **Hysteresis**: reopening to 0.62 leaves it stalled (Phi 0.399, Psi 0.414); it recovers only at about 0.66.
  - B = 1.5, gamma_T 0.50: deep surge limit cycle, Phi swings between about -0.22 and +0.75 (reverse flow), Psi between about 0.21 and 0.70, period about 38 rotor revolutions.
  - B = 0.6, gamma_T 0.58: stall. B = 0.6, gamma_T 0.50: surge. B = 1.0, gamma_T 0.58: surge.
  - Stall growth from the J floor at B = 0.2, gamma_T 0.58 takes about 16 rotor revolutions.
- Linked hero: stall cell when J > 0.5; surge effect follows Phi.
- Predict first: "Bigger B means more air stored behind the compressor (or faster blades). A big B makes the breakdown..." "gentler" / "more violent" (right).
- Aha: stall and surge are the same instability meeting two different systems. And once stalled, you must open the throttle well past where you started to get out: "It is easier to stay out of stall than to get out of it."

**6 Go deeper (L4)**

- **Other surge margin definitions** (constant speed; constant corrected flow; "stability stack-up" audits where margin is spent on inlet distortion, transients, tip clearance growth, deterioration and control tolerances). Always ask which definition a number uses.
- **Inlet distortion** lowers the surge line; the parallel-compressor model treats the distorted sector as a separate compressor sharing the same exit pressure.
- **Recoverability.** High-pressure-ratio, high-speed multi-stage compressors can fall into non-recoverable "hung" rotating stall; design and control aim for surge that clears itself instead. See Day, Greitzer & Cumpsty (1978) and Day (1994) for axial compressor stall and surge behaviour at high speed.
- **Beyond B.** The lumped model ignores compressibility within a long compressor; high-speed machines need stage-by-stage dynamic models.

Read next: Greitzer (1976), "Surge and rotating stall in axial flow compressors, Parts I and II", ASME J. Eng. Power 98. Moore & Greitzer (1986), "A theory of post-stall transients in axial compression systems", ASME J. Eng. Gas Turbines Power 108. Day (2016), "Stall, surge, and 75 years of research", ASME J. Turbomachinery 138. Walsh & Fletcher, *Gas Turbine Performance* (2nd ed., 2004), ch. 5.

**7 Check yourself**

Q1 (L1). On a compressor map, moving up a speed line towards the surge line means...
- more air and more pressure. Wrong: along one speed line, flow falls as pressure rises.
- **less air and more pressure, at the same rpm.** Correct: the exit is being throttled.
- the rotor is speeding up. Wrong: a speed line is one rpm.

Q2 (L3). Working PR is 8.0 and the surge line at the same corrected flow is at 9.6. Surge margin?
- 16.7%. Wrong: you divided by the surge value. The definition divides by the working value.
- **20%.** Correct: (9.6 - 8.0)/8.0.
- 1.6. Wrong: that is the gap in pressure ratio, not the fractional margin.

Q3 (L3). Why does a rapid acceleration reduce surge margin?
- The rotor overspeeds. Wrong: the rotor lags; that is the problem.
- **Fuel raises turbine inlet temperature before the rotor can speed up, so the choked turbine passes less corrected flow and the compressor is throttled.** Correct.
- Cold air enters the inlet. Wrong: inlet conditions do not change in the first half second.

Q4 (L4). A rig stalls quietly at low speed but surges at high speed. Greitzer's B explains this because...
- B falls with speed. Wrong: B is proportional to blade speed.
- **B rises with blade speed, and above a critical value the stored air drives a surge cycle.** Correct.
- B depends only on the blade shape. Wrong: it contains the plenum volume and duct size. It is a system number.

Q5 (L4). After a compressor drops into rotating stall, reopening the throttle to where it stalled...
- always recovers it at once. Wrong: the model and real machines show hysteresis.
- **usually is not enough; it must be opened further.** Correct: the stalled characteristic sits well below the unstalled one.
- makes it surge. Wrong: opening the throttle moves away from instability.

---

### m5. Centrifugal compressors

Level 3 Advanced · about 10 min · builds on m2 · scene "m5" (hero in centrifugal mode)
One-line meaning: "Fling the air outwards and the spin itself does half the squeezing."
Next-up reason: "Next: run the film backwards. Let hot gas push the blades."

**1 Hook (L1)**

Pull line: "Stir your tea hard. The surface climbs the wall of the cup."

Nothing pushed the tea up the wall. It was whirled, and whirled liquid piles up at the outside. A salad spinner does the same to water. A centrifugal compressor does it to air, at 500 metres per second.

Think of it like: a salad spinner flinging air outwards.

**2 Intuition (L1)** · scene "m5"; widget W5 in "simple" state

Air enters near the centre, along the axis. The spinning wheel (the **impeller**) catches it, turns it through a right angle and throws it out at the rim. Two things happen on the way:

- **The whirl squeezes it.** Air at the rim is pressed outwards by all the spinning air inside it. This part of the pressure rise needs no clever aerodynamics. It cannot stall.
- **It leaves very fast.** At the rim the air is moving at close to the speed of sound. Half its energy is still speed. A ring of widening passages (the **diffuser**) slows it down and turns that speed into more pressure.

One wheel can do the work of five or six axial stages.

Surprise box, "Wait, what?": **Designers curve the blade tips backwards, on purpose giving away work.** A wheel with straight radial blades does the most work for its speed. Sweeping the tips back by 30° throws away about a fifth of it. In return the air leaves slower (an easier job for the diffuser), the pressure rises as flow falls (a stable machine), and efficiency goes up. Nearly every modern impeller is backswept.

**3 In the engine (L2)**

You find centrifugal compressors where the air flow is small:

- the last stage of small turboprops and helicopter engines, behind a few axial stages (PT6: 3 axial + 1 centrifugal. T700: 5 axial + 1 centrifugal. HTF7000 business-jet core: 4 axial + 1 centrifugal);
- two in a row in the PW100 turboprop family;
- auxiliary power units in the tail of every airliner;
- every car and truck turbocharger;
- the very first jet engines (Whittle's W.1 used one double-sided impeller).

Why at the back of a small engine? By the last stage the air is so dense that axial blades would be the height of a fingernail, and the gap at their tips would leak a large share of the flow. A centrifugal wheel does not mind being small.

Why not in big engines? For the same frontal area an axial compressor swallows several times more air, and a chain of axial stages is more efficient. Big engines need the air flow.

**4 The maths (L3)**

Words-only summary: Euler's equation again, but now the blade speed at exit is much bigger than at entry, and the air starts with no swirl. So the work is just (blade speed at the rim) times (swirl at the rim). With radial blades the swirl would equal the rim speed, except that the air "slips" a little. Backsweep takes a further slice.

```
dh0 = U2*Vt2 - U1*Vt1 = U2*Vt2                       (no inlet swirl)
Vt2 = sigma*U2 - Vr2*tan(beta2b)                     sigma = slip factor, beta2b = backsweep from radial
psi = dh0/U2^2 = sigma - phi2*tan(beta2b)            phi2 = Vr2/U2
slip (Wiesner 1967):  sigma = 1 - sqrt(cos(beta2b))/Z^0.7        Z = number of blades at exit
PR  = (1 + eta*psi*U2^2/(cp*T01))^(gamma/(gamma-1))
```

Where the pressure rise comes from (rothalpy, m1 Go deeper): the static enthalpy rise in the impeller is

```
h2 - h1 = (U2^2 - U1^2)/2  +  (W1^2 - W2^2)/2
           centrifugal          slowing of the relative flow
```

Worked example (checked): rim speed 500 m/s, 20 blades, 30° backsweep, phi2 = 0.30, stage efficiency 0.80, inlet 288 K.

1. Slip: sigma = 1 - sqrt(cos 30°)/20^0.7 = 1 - 0.9306/8.14 = 0.886.
2. Loading: psi = 0.886 - 0.30 x tan 30° = 0.713.
3. Work: 0.713 x 500² = 178 kJ/kg, a rise of 177 K.
4. Pressure ratio: (1 + 0.80 x 177.3/288.15)^3.5 = 4.06.
5. With radial blades (sigma = 0.877, no backsweep term): psi = 0.877, pressure ratio about 5.2 at the same efficiency. Backsweep cost about a fifth of the work.
6. Energy split, taking the inlet mean blade speed as half the rim speed and inlet air speed 150 m/s: centrifugal term (500² - 250²)/2 = 93.8 kJ/kg (53%); slowing of the relative flow 20.9 kJ/kg (12%); still kinetic at the rim, for the diffuser to recover, 63.5 kJ/kg (36%).
7. Exit Mach number: speed 387 m/s at a static temperature of 391 K: Mach 0.98.

**5 Try it (L3)** · widget **W5 Spin your own impeller**

- Your job: "Reach a pressure ratio of 4 with the air leaving the wheel below Mach 1."
- Controls: "Rim speed U2" 300 to 650 m/s (default 500, step 5); "Backsweep" 0 to 50° (default 30); "Number of blades" 8 to 30 (default 20); "Exit flow coefficient" 0.20 to 0.50 (default 0.30). Fixed and shown: efficiency 0.80, inlet 288 K, inlet mean blade speed 0.5*U2, inlet air speed 0.3*U2.
- Physics: formulas above, plus exit state: `Vt2 = psi*U2`, `Vr2 = phi2*U2`, `T02 = 288.15 + psi*U2^2/cp`, `T2 = T02 - (Vt2^2 + Vr2^2)/(2*cp)`, `M2 = sqrt(Vt2^2 + Vr2^2)/sqrt(gamma*Rgas*T2)`; energy split as in step 6: centrifugal = (U2^2 - U1^2)/2; kinetic for the diffuser = (V2^2 - V1^2)/2; relative diffusion = dh0 - centrifugal - kinetic.
- Visual: front view of the wheel (blades drawn from the wrap function with the chosen backsweep and count; splitters when Z >= 16, i.e. Z/2 full + Z/2 splitter), the exit velocity triangle at the rim in the standard colours (U2 tangent, W2 along the blade but tilted further back by slip, V2), and a three-part bar "Where the pressure comes from": Whirl (centrifugal) / Slowing in the wheel / Diffuser still to do.
- Readouts: slip factor, psi, temperature rise, PR, exit Mach (chip: ok < 0.95, warn to 1.05, bad above), rim speed note: "above about 550 to 600 m/s the wheel's own stress and temperature become the limit" (warn chip).
- Checked: defaults give sigma 0.886, psi 0.713, dT0 177 K, PR 4.06, M2 0.98, split 53/12/36%. U2 450: PR 3.24. U2 550: PR 5.13. Backsweep 0 at 500 m/s: sigma 0.877, psi 0.877, PR 5.25.
- Linked hero: backsweep and blade count re-loft the impeller; particle exit swirl follows psi.
- Predict first: "Add more backsweep at the same rpm. The pressure ratio will..." "rise" / "fall" (right) / "stay the same".
- Aha: "Half of this machine's pressure rise is a salad spinner. You cannot stall a salad spinner. That is why centrifugal compressors are so forgiving."

**6 Go deeper (L4)**

- **Jet and wake.** The flow leaving an impeller is not uniform: a low-momentum "wake" gathers near the shroud suction-side corner (Dean & Senoo 1960; Eckardt's 1976 laser measurements). It mixes out in the vaneless space at a cost.
- **Diffusers.** Vaneless (wide range, lower recovery), vaned or wedge (higher recovery, narrow range), pipe diffusers in aero engines (PW). The vaned diffuser throat often sets both choke and surge.
- **Specific speed** organises the choice of machine: low flow and high head per stage favours radial wheels; high flow favours axial.
- **Limits.** Titanium impellers reach rim speeds of about 600 to 650 m/s; exit temperature and stress, not aerodynamics, cap the pressure ratio at about 8 to 10 in one stage.
- **Slip models** (Stodola, Busemann, Stanitz: sigma = 1 - 0.63*pi/Z for radial blades, Wiesner, and Qiu et al. 2011 for unified treatment). They are correlations; CFD and tests replace them late in design.

Read next: Dixon & Hall ch. 7. Japikse, *Centrifugal Compressor Design and Performance* (1996). Wiesner (1967), "A review of slip factors for centrifugal impellers", ASME J. Eng. Power 89. Cumpsty, *Compressor Aerodynamics*, ch. 6 and 7. Krain (1988) on backswept impeller flow.

**7 Check yourself**

Q1 (L1). Which part of a centrifugal compressor's pressure rise cannot stall?
- The diffuser's. Wrong: the diffuser is a classic place for separation.
- **The part caused by whirling the air to a larger radius.** Correct: it is a centrifugal effect, not diffusion.
- None of it; all compressors can stall everywhere. Wrong: the whirl term needs no boundary layer to behave.

Q2 (L3). Rim speed 400 m/s, slip factor 0.9, radial blades, no inlet swirl. Work per kg?
- 160 kJ/kg. Wrong: that is U2² with no slip.
- **144 kJ/kg.** Correct: 0.9 x 400².
- 72 kJ/kg. Wrong: there is no factor of one half in Euler's equation.

Q3 (L3). Why are impellers backswept even though it reduces work?
- It makes them easier to machine. Wrong: it makes little difference to machining.
- **Lower exit speed and a characteristic that rises as flow falls: better efficiency and stability.** Correct.
- It removes slip. Wrong: slip remains (it even changes slightly with backsweep).

Q4 (L2). Why do small turboshaft engines use a centrifugal last stage?
- Centrifugal stages are always more efficient. Wrong: at large size, axial stages win.
- **Axial blades at that point would be tiny, and tip leakage would ruin them.** Correct.
- They need less power. Wrong: the work comes from Euler either way.

---

### m6. Axial turbines

Level 3 Advanced · about 12 min · builds on m2 · scene "m6" (hero in turbine mode)
One-line meaning: "Hot gas runs downhill through curved blades and pays for everything in front."
Next-up reason: "Next: where does the missing 10% go? Follow the losses."

**1 Hook (L1)**

Pull line: "Hold a pinwheel out of a car window. Now imagine the wind is hotter than lava and faster than a bullet."

A turbine is a windmill in a hurricane of fire. In the latest engines the gas arriving at the first blades is at about 1,500 °C or more, hotter than the melting point of the metal they are made from. Each blade, smaller than a playing card, passes about 400 horsepower to the shaft: a sports car's engine.

Think of it like: a windmill in a hurricane of hot gas, taking energy out to turn the shaft.

**2 Intuition (L1)** · scene "m6"; widget W6a in "simple" state

A turbine stage is a compressor stage run backwards, with one difference that changes everything: the gas is going **downhill**, from high pressure to low.

1. **The nozzle guide vanes** (fixed) squeeze the passage. The gas speeds up to about the speed of sound and is thrown sideways, in the direction the rotor turns.
2. **The rotor blades** catch that swirl and turn the gas back the other way. Changing the gas's swirl pushes the blades round. That push, times blade speed, is the power.

Downhill flow sticks to the blades. There is no diffusion limit. So turbine blades can turn the gas through 100° or more, where a compressor blade dares 20°. Result: one turbine stage can drive about nine compressor stages.

Surprise box, "Wait, what?": **The turbine decides how much air the whole engine breathes.** The gaps between the first vanes are the narrowest point in the engine, and the gas goes through them at the speed of sound. They are choked: pushing harder from upstream does not get more through, like a crowd at a stadium gate. In a CFM56-size engine, all the core air passes through a total gap area of roughly two postcards.

**3 In the engine (L2)**

Behind the combustor you meet two turbines.

- **High-pressure turbine**: one or two stages, short thick blades, spinning at about 500 m/s at mid-height. It drives the HP compressor. Its blades are hollow, fed with cooling air, and coated in ceramic (see the heat transfer module).
- **Low-pressure turbine**: four to seven stages of longer, thinner, uncooled blades. It drives the fan through the long inner shaft. It turns slowly because the fan must, so each stage has less U² to work with and many stages are needed. That is the problem a geared fan solves.

Numbers to hold on to (all "about"): loading ψ of 1.5 to 2.2, gas turned about 100° in the rotor, nozzle exit Mach number 0.9 to 1.1, stage efficiency around 90% before cooling penalties.

**4 The maths (L3)**

Words-only summary: Euler again, with the swirl going down instead of up. The work per stage is ψU², and ψ can be about 2 because acceleration is easy. The flow through the choked vanes depends only on the pressure and temperature in front of them and the throat area. A simple spacing rule (Zweifel) says how many blades you need.

```
work out:        dh0 = U*(Vt2 - Vt3) = psi*U^2                  (station 2 rotor inlet, 3 rotor outlet)
expansion ratio: p04/p05 = (1 - dT0/(eta*T04))^(-gamma_g/(gamma_g - 1))
choked nozzle:   mdot*sqrt(T04)/(A*p04) = sqrt(gamma_g/Rgas)*(2/(gamma_g + 1))^((gamma_g + 1)/(2*(gamma_g - 1)))
                 = 0.0397 for gamma_g = 1.333   (0.0404 for 1.4), SI units
                 chokes when p04/p_throat exceeds ((gamma_g + 1)/2)^(gamma_g/(gamma_g - 1)) = 1.85
Zweifel:         Z = 2*(s/b)*cos^2(a_out)*(tan|a_in| + tan|a_out|),  aim for about 0.8
```

Worked example (CFM56-class HP turbine; inputs are round "about" numbers, the mean radius is our estimate):

1. Work needed by the HP compressor: about 430 kJ/kg of air.
2. Blade speed: 14,460 rpm at about 0.33 m: U = 1,514 rad/s x 0.33 = 500 m/s.
3. Loading: psi = 430,000/500² = 1.72.
4. Temperature drop: 430,000/1,148 = 375 K. From 1,600 K the gas leaves at about 1,225 K.
5. Expansion ratio at 90% efficiency: (1 - 375/(0.90 x 1,600))^(-4.0) = 0.740^(-4.0) = 3.3.
6. Throat area for 57 kg/s at 28 bar and 1,600 K: A = 57 x 40 / (0.0397 x 2.8e6) = 0.0205 m², about 205 cm². Two postcards.
7. Blade count from Zweifel: with phi 0.6, R 0.5 the rotor relative angles are +31.3° and -66.3°. For Z = 0.8, s/b = 0.8/(2 x cos²66.3° x (tan 31.3° + tan 66.3°)) = 0.857. With a 30 mm axial chord at 0.33 m radius: pitch 25.7 mm, so about 81 blades. (The real engine has about 80.)

Note for the page: steps 1 to 5 ignore the added fuel mass, cooling air and mechanical losses. They shift the numbers by a few percent, not the picture.

**5 Try it (L3)** · two widgets

Widget **W6a One turbine stage, how many compressor stages?**

- Your job: "Make one turbine stage drive nine compressor stages."
- Controls: "Turbine loading ψ" 0.8 to 2.6 (default 1.0); "Turbine blade speed" 300 to 550 m/s (default 450); "Flow coefficient" 0.4 to 1.0 (default 0.6); "Reaction" 0.2 to 0.7 (default 0.5). Fixed and shown: the compressor on the same shaft sits at 75% of the turbine's radius; each compressor stage has ψ = 0.35.
- Physics: turbine work = psi*U^2. Compressor stage work = 0.35*(0.75*U)^2. Stages driven = psi/(0.35*0.5625) = 5.08*psi (blade speed cancels: show this as the reveal). Angles and Soderberg efficiency from section 0.2. Rotor turning eps_R. Exit swirl alpha3. Zweifel blade count for 30 mm axial chord at 0.33 m.
- Visual: a turbine cascade (NGV + rotor) from the section generator with both triangles; to its left a row of small compressor-stage icons that light up one by one as the count rises (max 13); an efficiency chip.
- Checked: psi 1.73 gives 8.8 stages; psi 1.0 gives 5.1; (0.6, 1.73, 0.5): turning 97.6°, eta 0.889; (0.6, 2.0, 0.5): turning 108°, eta 0.874.
- Predict first: "Double the blade speed of both. The number of compressor stages one turbine stage can drive..." "doubles" / "quadruples" / "stays the same" (right).
- Aha: "It is the loading, not the speed, that sets the ratio. A turbine blade is allowed five times the loading of a compressor blade, because its flow accelerates."

Widget **W6b The stadium gate** (choking)

- Your job: "Lower the pressure behind the nozzle. Watch the flow. Find the point where it stops responding."
- Controls: "Pressure ratio across the vanes, p04/p_exit" 1.0 to 4.0 (default 1.2, step 0.02); "Upstream pressure" 10 to 40 bar (default 28); "Upstream temperature" 1,200 to 1,900 K (default 1,600); "Throat area" 100 to 400 cm² (default 205).
- Physics: `M = min(1, sqrt((2/(g-1))*(PRn^((g-1)/g) - 1)))` with g = 1.333; flow function `F(M) = sqrt(g/Rgas)*M*(1 + (g-1)/2*M^2)^(-(g+1)/(2*(g-1)))`; `mdot = F*A*p04/sqrt(T04)`.
- Visual: a converging vane passage with particles; a chart of mass flow against pressure ratio that rises then goes flat at 1.85, with the dot; when choked, a thin shock-like line appears at the throat and the label "choked: sonic at the throat".
- Checked (defaults): PRn 1.1: Mach 0.38, 34.2 kg/s. PRn 1.2: Mach 0.53, 44.1 kg/s. PRn 1.5: Mach 0.80, 54.9 kg/s. PRn 1.85 and above: Mach 1, 57.0 kg/s (flow function 0.03974).
- Predict first: "Once the flow is choked, how can you get more gas through?" "lower the pressure behind" / "raise the pressure in front" (right) / "nothing works".
- Aha: "Past the gate's limit, only what happens upstream matters. This is why the turbine sets the compressor's working line."

**6 Go deeper (L4)**

- **Cooling changes the aerodynamics.** In a modern engine about 20% or more of the core air bypasses the combustor to cool and seal the turbine. Film holes thicken boundary layers, coolant mixing creates entropy, and trailing edges must be thick enough to hold cooling slots. Turbine "efficiency" needs a careful definition once coolant is involved (Young & Horlock 2006).
- **Transonic vanes.** Exit Mach numbers near 1 bring trailing-edge shock systems that strike the next blade row (m13).
- **Secondary flow.** With 100° of turning, the end-wall boundary layers roll up into strong passage vortices; in low-aspect-ratio HP turbines secondary loss can be about a third to a half of the total (m7).
- **High-lift LP turbines.** Zweifel numbers above 1 cut blade count and weight; they rely on wake-induced transition to control suction-side separation bubbles at the low Reynolds numbers of cruise (m13; Hodson & Howell 2005).
- **Tip leakage** over unshrouded HP blades costs about 1.5 to 2 points of stage efficiency per 1% of span; LP blades usually carry shrouds with sealing fins. Active clearance control shrinks the casing in cruise.

Read next: Dixon & Hall ch. 4. Saravanamuttoo et al. ch. 7. Zweifel (1945), "The spacing of turbo-machine blading, especially with large angular deflection", Brown Boveri Review 32. Denton (1993), section on turbines. Coull & Hodson (2013) on high-lift LP turbine design limits.

**7 Check yourself**

Q1 (L1). Why can a turbine blade turn the gas through 100° when a compressor blade manages about 20°?
- Turbine blades are made of stronger metal. Wrong: strength is not what stops the flow separating.
- **The gas is accelerating towards lower pressure, which keeps the boundary layer attached.** Correct.
- Hot gas is stickier. Wrong: viscosity is not the reason; the pressure gradient is.

Q2 (L3). A turbine stage has U = 400 m/s and psi = 1.8. Work per kg?
- 720 kJ/kg. Wrong: that is psi x U x 1000. Square the blade speed.
- **288 kJ/kg.** Correct: 1.8 x 400² = 288,000 J/kg.
- 144 kJ/kg. Wrong: there is no one half.

Q3 (L3). The HP turbine nozzle is choked. The pressure downstream of it falls. The mass flow...
- rises. Wrong: information about the lower pressure cannot travel upstream through sonic flow.
- **does not change.** Correct: it depends only on upstream pressure, temperature and throat area.
- falls. Wrong: nothing reduces it either.

Q4 (L3). Raising the Zweifel coefficient from 0.8 to 1.0 means...
- more blades, each doing less. Wrong: it is the other way round.
- **fewer blades, each carrying more load.** Correct: pitch grows by a quarter. Weight and cost fall; the risk of suction-side separation rises.
- thicker blades. Wrong: Zweifel is about spacing, not thickness.

---

### m7. Loss mechanisms

Level 4 Graduate · about 14 min · builds on m3, m6, t9 (boundary layers) · scene "m7"
One-line meaning: "Where the missing efficiency goes, and the single currency that counts it: entropy."
Next-up reason: "Next: use the third dimension to plug the leaks."

**1 Hook (L1)**

Pull line: "Carry a bucket with four small holes across a field. You arrive with nine tenths of the water."

No single hole is the problem. Each loses a little. To arrive with more, you must know which hole is biggest today. A good compressor turns about 90% of its shaft work into useful pressure. This lesson is about the other 10%, hole by hole.

Think of it like: leaks in a bucket. Every gap and rough patch loses a bit of energy.

**2 Intuition (L2)** · widget W7a in "simple" state

Energy is never destroyed, so what is "lost"? The ability to do work. Whenever fast and slow air rub and mix, ordered motion becomes random motion (heat), and you cannot get all of it back. The measure of that is **entropy**. In a blade row, entropy is made in four main places:

- **On the blade surfaces.** A thin layer of air is dragged along by the metal (the boundary layer). Friction inside it makes entropy all the time. This is **profile loss**.
- **Behind the trailing edge**, where the two surface layers and the dead air behind the blade's blunt end mix into the main flow.
- **At the ends of the blades.** Where blade meets wall, the slow wall layer gets swept across the passage and rolls up into vortices. This is **end-wall** or **secondary loss**.
- **Through the gap at the tip.** A rotor blade must not touch the casing, so there is a gap, and air squirts through it from the high-pressure side to the low-pressure side. This **tip leakage** jet does no work and makes a mess where it lands.
- And at high speed, **shock waves** (m3).

Surprise box, "Wait, what?": **Friction on the blades is less than half the story.** In a typical stage, more loss is made at the ends of the blades and in the tip gap than on the whole aerofoil surface. A gap of one millimetre on a blade ten centimetres tall costs about one to two points of efficiency. Much of modern design is about the last few millimetres of the blade.

**3 In the engine (L2)** · scene "m7" (tip clearance view)

Look at the blade tips. The gap you see is exaggerated; in a real HP compressor it is a few tenths of a millimetre, on blades a few centimetres tall. Engines fight for it with abradable liners that the blades cut their own groove into, and with **active clearance control**, which cools the casing in cruise so that it shrinks around the blades.

Everything gets worse with wear. Sand erodes leading edges, dirt roughens surfaces, rubs open the gaps. Airlines wash compressors and track exhaust temperature margin because a point of efficiency lost in the core is about a percent of fuel.

**4 The maths (L4)**

Words-only summary: Use entropy to count loss, because it does not depend on which frame you ride in and it only ever adds up. In a boundary layer, entropy production goes with the cube of the local flow speed, so the fast suction side dominates. Leakage loss goes with the gap as a fraction of blade height. A shock's loss rises very steeply with Mach number.

Step 1. Efficiency from entropy (Denton 1993). In words: lost work is temperature times entropy made.

```
compressor stage:   eta is about 1 - T*ds_total/dh0
loss coefficient of a row:   zeta_s = T*ds/(0.5*V_ref^2)
```

Step 2. Boundary layers. In words: each bit of surface makes entropy at a rate set by the cube of the speed just outside the layer.

```
entropy rate per unit area = Cd*rho*Ve^3/T        Cd is about 0.002 for turbulent layers
```

Ten percent more surface speed, 33% more loss there.

Step 3. Lieblein links the wake thickness, and so the profile loss, to the diffusion factor (section 0.2 fit):

```
theta/c = 0.0035*(1 + 3.5*DF + 37*DF^4)
omega   = 2*(theta/c)*sigma/cos(beta2)*(cos(beta1)/cos(beta2))^2
```

Step 4. Tip leakage rule of thumb: about 1 to 2 points of stage efficiency for each 1% of blade height of clearance in compressors (Cumpsty; Denton 1993), about 1.5 to 2 for unshrouded turbines.

Step 5. Normal shock at relative Mach M:

```
p02/p01 = [ (g+1)M^2/((g-1)M^2 + 2) ]^(g/(g-1)) * [ (g+1)/(2gM^2 - (g-1)) ]^(1/(g-1))
ds = -Rgas*ln(p02/p01)
```

Worked example (the reference stage, checked):

1. DF = 0.403, so theta/c = 0.0035 x (1 + 1.409 + 0.972) = 0.0118.
2. omega = 2 x 0.0118 x 1.2/cos 31.7° x (cos 50.2°/cos 31.7°)² = 0.0189.
3. Rotor profile loss = 0.0189 x 0.5 x 257.7² = 628 J/kg. The stator is the mirror image: another 628.
4. Profile loss as a share of the work: 1,256/28,800 = 4.4%.
5. Add end walls (about 3%) and a 1% tip gap (about 2%): total about 9.4%, efficiency about 0.906. The aerofoils made less than half of the loss.
6. If the rotor ran at relative Mach 1.3: shock entropy = -287 x ln 0.9794 = 6.0 J/kg K.

**5 Try it (L3)** · widget **W7a The loss budget**

- Your job: "This stage is 90.6% efficient. Get it above 92%. Then see what an old, worn engine looks like."
- Label on the widget: "A teaching budget built from textbook rules of thumb. Real loss accounting needs measurements or CFD."
- Controls:

| Slider | Range (default) | Step |
|---|---|---|
| Blade loading (diffusion factor) | 0.25 to 0.65 (0.40) | 0.01 |
| Tip clearance, % of blade height | 0 to 4 (1.0) | 0.1 |
| Blade aspect ratio (height/chord) | 1 to 4 (2.0) | 0.1 |
| Relative Mach number at the rotor | 0.6 to 1.6 (0.78) | 0.02 |

- Model (efficiency decrements, fractions):

```
d_profile = 3.681*theta_c(DF)                              (= 0.0436 at DF 0.403)
d_endwall = 0.030*(2/AR)*(DF/0.40)
d_tip     = 2.0*(clearance%/100)
d_shock   = 0 for M <= 1, else 0.5*288.15*(-287*ln(p02/p01(M)))/28800      (outer half of the span is supersonic)
eta = 1 - (d_profile + d_endwall + d_tip + d_shock)
```

- Checked: defaults: 0.0436 + 0.0302 + 0.0200 + 0 = 0.0938, eta 0.906. DF 0.60: d_profile 0.1017. Clearance 3%: d_tip 0.060. M 1.3: d_shock 0.030. M 1.5: d_shock about 0.105.
- Visual: (1) a bucket with four labelled holes whose jets scale with each decrement, water level = efficiency (the analogy made literal); (2) a stacked bar "Where the work went" with direct labels and percentages; (3) a small blade-tip cross-section where the gap and the leakage jet grow with the clearance slider.
- Button "Worn engine": sets clearance 2.5%, DF 0.45 (thicker, rougher layers), and shows the drop (to 0.864).
- Linked hero: the tip gap and leakage ribbons follow the clearance slider; tapping a bar segment pulses that loss source in 3D (surfaces, end walls, tip, shock plane).
- Predict first: "Which is the biggest single loss in this stage?" "friction on the blade surfaces" (right, but only just: follow-up line "and yet it is under half of the total") / "the tip gap" / "the end walls".
- Aha: "There is no single villain. Efficiency is won a tenth of a point at a time, in the corners."

**6 Go deeper (L4)**

- **Why entropy, not stagnation pressure loss?** In a rotating frame relative stagnation pressure changes with radius even with no loss; entropy does not care. Denton's 1993 IGTI Scholar Lecture rebuilt loss accounting on this basis.
- **Trailing-edge loss.** For a thin boundary layer and trailing-edge thickness t in a throat width w: `zeta is about -Cpb*t/w + 2*theta/w + ((delta_star + t)/w)^2`, with base pressure coefficient Cpb about -0.1 to -0.2. In turbines this is roughly a third of profile loss.
- **Tip leakage physics.** The jet's mass flow is set by the pressure difference across the tip and a discharge coefficient of about 0.8; the loss is made when it mixes with the main flow at a different direction (Denton 1993; Storer & Cumpsty 1994). In compressors the leakage vortex also sets the stall point (m11).
- **Secondary flow** scales with inlet boundary-layer thickness, turning and the inverse of aspect ratio; classic turbine correlations are Dunham & Came (1970), Kacker & Okapuu (1982), Craig & Cox (1971). Compressor corner separation is governed by loading and end-wall boundary layer state (Lei, Spakovszky & Greitzer 2008).
- **Unsteady and mixing losses** between rows (m13) and the hidden mixing loss a mixing-plane CFD model imposes (m10).
- **Reynolds number and roughness**: below a chord Reynolds number of about 2 x 10^5 losses climb steeply; roughness matters once it pokes through the viscous sublayer (k+ above about 5).

Read next: Denton (1993), "Loss mechanisms in turbomachines", ASME J. Turbomachinery 115. Cumpsty, *Compressor Aerodynamics*. Lieblein (1965) in NASA SP-36, ch. 6. Kacker & Okapuu (1982), ASME J. Eng. Power 104. Storer & Cumpsty (1994), ASME J. Turbomachinery 116.

**7 Check yourself**

Q1 (L2). In what sense is energy "lost" in a compressor?
- It leaves the engine as sound. Wrong: sound carries a negligible share.
- **It stays in the air as heat that can no longer be fully turned into pressure or work.** Correct: entropy has been created.
- It is destroyed by friction. Wrong: energy is conserved; its quality is what falls.

Q2 (L4). Entropy production in a boundary layer scales with the local free-stream velocity...
- linearly. Wrong: shear stress alone goes roughly with V², and the rate of working adds another V.
- squared. Wrong: that is the wall shear stress, not the dissipation.
- **cubed.** Correct: Cd*rho*Ve³/T. This is why the suction surface dominates.

Q3 (L3). A compressor blade is 40 mm tall. Its tip gap grows from 0.4 to 0.8 mm. Roughly how much stage efficiency is lost?
- About 0.1 point. Wrong: far too small; the gap grew by 1% of the height.
- **About 1 to 2 points.** Correct: about 1 to 2 points per 1% of span.
- About 10 points. Wrong: that would be the whole loss of the stage.

Q4 (L4). Why does Denton prefer entropy to relative stagnation pressure as the measure of loss?
- It is easier to measure. Wrong: it is usually harder.
- **It is independent of the frame of reference and sums across blade rows.** Correct.
- It ignores shocks. Wrong: shock loss is entropy creation and is included.

Q5 (L3). Doubling a blade's aspect ratio (same chord, twice the height) mostly reduces...
- profile loss. Wrong: per unit of flow, the surface area is unchanged.
- **end-wall loss as a share of the total, because the walls are a smaller part of the passage.** Correct.
- shock loss. Wrong: that depends on Mach number.

---

### m8. 3D blade design

Level 4 Graduate · about 12 min · builds on m7, f10 (geometry and curves) · scene "m8" (fan blade lab)
One-line meaning: "Stack 2D sections into a blade that twists, sweeps and leans to suit the flow at every height."
Next-up reason: "Next: step back and design a whole compressor on one line."

**1 Hook (L1)**

Pull line: "Look closely at a propeller or a desk fan. The blade is steep at the root and nearly flat at the tip."

Somebody did that on purpose. The tip is moving several times faster than the root, so it must meet the air at a different angle. A blade is not one wing. It is a stack of different wings, one for every height, blended into a single sculpture.

Think of it like: sculpting a blade like a wing that twists and leans to fit the flow.

**2 Intuition (L2)** · hero blade lab; widget W8a in "simple" state

Three moves turn a flat 2D section into a real blade.

- **Twist.** Each height has its own blade speed, so its own velocity triangle (m1), so its own section. Stack them and the blade twists. Leave the twist out and only one height works: the tip stalls and the root idles.
- **Sweep.** Slide the sections forwards or backwards along the flow, like a swept aircraft wing. A shock only "feels" the part of the Mach number that hits it square on, so sweep weakens the shock at a supersonic fan tip.
- **Lean.** Slide the sections sideways, around the circumference. A leaned blade pushes on the air slightly up or down as well as sideways. Designers use that to move load away from the troubled corners where blade meets wall.

Surprise box, "Wait, what?": **Sweeping a fan blade forwards, not backwards, gave the better stall margin.** Aircraft wings sweep back, and early swept fans copied them. Tests by GE and the US Air Force in the 1990s found that a forward-swept rotor had more stall margin and higher efficiency than the aft-swept one, because it keeps the shock inside the passage at the tip and unloads the tip region (Wadia, Szucs & Crall 1998). Modern fan blades do both: forward at mid-height, back again at the very tip.

**3 In the engine (L2)**

Look at a modern fan blade (the LEAP's woven carbon blade, the GE90's composite blade, the Trent's hollow titanium one). You can read all three moves in its shape: about 60° of twist from root to tip, an S-shaped leading edge (sweep), and a gentle bow (lean). Compressor stators are often **bowed** so their ends meet the walls at a slant, which calms the corner separations. Turbine vanes are leaned and their end walls are sculpted with shallow hills and valleys (**end-wall contouring**) to weaken the passage vortices.

**4 The maths (L4)**

Words-only summary: Swirling air must be held in its circle by a pressure that rises towards the casing. That one balance, radial equilibrium, ties together how swirl, axial speed and work may vary up the blade. The simplest solution is the "free vortex": swirl falls with radius, axial speed and work stay uniform. It gives a lot of twist and a low reaction at the hub.

Step 1. Radial equilibrium. In words: the pressure gradient supplies the centripetal force.

```
dp/dr = rho*Vt^2/r
```

Step 2. With uniform work and loss across the span this becomes

```
d(Vx^2)/dr = -(1/r^2)*d((r*Vt)^2)/dr
```

Step 3. Free vortex: r*Vt = constant makes the right side zero, so Vx is uniform. Then at radius r:

```
tan(alpha(r)) = tan(alpha_m)*(r_m/r)      U(r) = U_m*(r/r_m)      tan(beta(r)) = U(r)/Vx - tan(alpha(r))
R(r) = 1 - (1 - R_m)*(r_m/r)^2
```

Step 4. Constant-reaction ("exponential") design: Vt1 = a - b/r', Vt2 = a + b/r' with r' = r/r_m, a = U_m*(1 - R_m), b = psi*U_m/2. Work is still uniform, but axial speed must vary:

```
Vx1^2 = Vx_m^2 - 2*(a^2*ln(r') + a*b/r' - a*b)
Vx2^2 = Vx_m^2 - 2*(a^2*ln(r') - a*b/r' + a*b)
```

Step 5. Sweep and shocks: the Mach number normal to a shock swept by angle lambda is `Mn = M*cos(lambda)`.

Worked example (reference stage, free vortex, checked): hub (r = 0.24 m): U 240 m/s, beta1 34.3°, beta2 -2.6°, camber 36.9°, reaction 0.22. Tip (r = 0.36 m): U 360 m/s, beta1 59.0°, beta2 49.8°, camber 9.3°, reaction 0.65. The leading edge twists by 24.7° from hub to tip, and the hub section is four times as curved as the tip. If you built the blade untwisted with the mean section everywhere, the tip would see +8.8° of incidence (stalling) and the hub -15.9° (doing almost nothing).

Sweep example: tip relative Mach 1.37 with 25° of effective sweep: Mn = 1.37 x cos 25° = 1.24. Shock stagnation pressure ratio improves from about 0.965 to about 0.988.

**5 Try it (L3)** · widget **W8a Twist it right** plus the hero blade lab

Widget W8a

- Your job: "Choose how swirl varies up the blade. Keep the hub reaction above zero and the tip relative Mach number below 1.4."
- Controls: "Vortex design" segmented: Free vortex | Constant reaction | Untwisted (wrong on purpose); "Hub/tip radius ratio" 0.30 to 0.90 (default 0.667); "Mean loading ψ" 0.2 to 0.5 (default 0.32); "Mean flow coefficient φ" 0.4 to 0.8 (default 0.55); mean reaction fixed 0.5; mean blade speed 300 m/s, inlet 288 K.
- Physics: step 3 or step 4 at 11 radii from hub to tip with r_m the arithmetic mean radius; relative Mach at inlet from W1(r) and local static temperature; "Untwisted" keeps free-vortex flow but mean-section metal angles and plots incidence = beta1(r) - beta1_m.
- Visual: three small span-wise plots sharing a vertical span axis (hub at the bottom): (1) inlet and outlet relative angles (the blade's twist); (2) reaction; (3) axial velocity or, in Untwisted mode, incidence with the stall band shaded. Beside them, the blade drawn as five stacked sections seen from the tip looking inwards, each in a lighter tint, so the twist is visible as a fan of aerofoils.
- Checked (defaults, free vortex): the table in section 0.3. With hub/tip 0.4 and free vortex: hub reaction = 1 - 0.5*(1/(0.5714))^2 = -0.53 (negative: the hub rotor would be a turbine-like nozzle; chip turns bad). Constant reaction keeps R near 0.5 everywhere.
- Predict first: "Make the blade longer (lower hub/tip ratio) with a free-vortex design. The hub reaction..." "rises" / "falls" (right) / "is unchanged".
- Aha: "Long blades cannot be free vortex all the way down. This is why fans and front stages use other swirl distributions, and why their design needs a throughflow calculation (m9)."

Hero blade lab (controls appear in the flight deck while m8 is open)

| Slider | Range (default) | What changes |
|---|---|---|
| Twist | 0 to 100% of design (100) | section stagger interpolates between the mid-span value everywhere and the design distribution |
| Tip sweep | -30° (forward) to +30° (back) (default: the S-shape of 4.4, shown as "design") | axial offset of sections: dx = tan(sweep)*span*sn^2 added to the base |
| Lean | -20° to +20° | tangential offset: straight lean dtheta = tan(lean)*sn*span/r; toggle "Bow" uses a parabola, zero at both ends, max at mid-span |

Readout chips with honest wording ("what tests and CFD show, in direction only"):

- sweep forward: "Tip shock sits further back in the passage. More stall margin."
- sweep back: "Shock sees Mn = M cos(sweep). Lower shock loss at design, but the tip carries more load."
- lean or bow with the pressure side facing an end wall: "Pressure on that wall rises. The sections near it unload, mid-span picks up the load."
- twist below 60%: "Tip incidence +x°: stalling" computed from the fan preset (tip flow angle 68.0°, hub 36.5°).

**6 Go deeper (L4/L5)**

- **Sweep and lean are two views of one thing.** What matters is the angle between the blade surface and the end wall, and whether the stacking line is tilted relative to the flow. Denton & Xu (1999) show how lean changes the radial pressure gradient and that true sweep effects are concentrated near the end walls.
- **Non-axisymmetric end-wall contouring** reduces the cross-passage pressure gradient at the wall. It gave a few tenths of a percent of stage efficiency in the Trent 500 HP and IP turbines (Harvey et al. 2000; Brennan et al. 2003).
- **Custom-tailored sections.** Controlled-diffusion aerofoils shape the suction-side deceleration to keep the boundary layer just attached; leading-edge shape (elliptic, continuous-curvature) controls the spike and transition (Goodhand & Miller 2011).
- **How it is done today.** Parametrise the blade (camber, thickness, stacking: typically 50 to 200 numbers), then optimise with 3D RANS, increasingly with adjoint gradients, under mechanical constraints (stress, frequency, bird strike for fans). Inverse design methods prescribe loading instead of shape (Zangeneh 1991).
- **Limits you cannot design away:** manufacturing tolerances, in-service deformation ("hot" versus "cold" blade shape: a fan blade untwists by several degrees under centrifugal and gas loads), and erosion.

Read next: Denton & Xu (1999), "The exploitation of three-dimensional flow in turbomachinery design", Proc. IMechE Part C 213. Wadia, Szucs & Crall (1998), "Inner workings of aerodynamic sweep", ASME J. Turbomachinery 120. Gallimore et al. (2002), "The use of sweep and dihedral in multistage axial flow compressor blading", ASME J. Turbomachinery 124. Smith & Yeh (1963), "Sweep and dihedral effects in axial-flow turbomachinery", ASME J. Basic Eng. 85.

**7 Check yourself**

Q1 (L1). Why is the tip of a fan blade set at a flatter angle to the direction of rotation than the root?
- To reduce noise. Wrong: twist is set by the velocity triangle.
- **The tip moves faster, so the air meets it at a steeper angle from the axis, and the section must align with it.** Correct.
- Because the tip is thinner. Wrong: thickness and twist are separate choices.

Q2 (L4). In a free-vortex design, moving from hub to tip...
- swirl velocity rises, axial velocity falls. Wrong: swirl falls as 1/r and axial velocity is uniform.
- **swirl velocity falls as 1/r and axial velocity stays uniform.** Correct.
- everything is uniform. Wrong: then r*Vt would not be constant.

Q3 (L4). A free-vortex stage has mean reaction 0.5 and a hub at 60% of the mean radius. Hub reaction?
- 0.5. Wrong: reaction varies strongly with radius in a free vortex.
- 0.17. Wrong: you used (r_m/r) to the first power.
- **-0.39.** Correct: 1 - 0.5 x (1/0.6)² = -0.39. Negative reaction at the hub: a warning sign.

Q4 (L4). A shock at Mach 1.4 is swept by 30°. The Mach number that sets its strength is...
- 1.4. Wrong: only the component normal to the shock counts.
- **about 1.21.** Correct: 1.4 x cos 30°.
- 0.7. Wrong: that would be the sine component.

---

### m9. Meanline & throughflow design

Level 4 Graduate · about 15 min plus the lab · builds on m2, c6 (component matching) · hands-on · scene "m9"
One-line meaning: "Design the whole machine along one line first. Then check across the span."
Next-up reason: "Next: hand your design to a virtual wind tunnel."

**1 Hook (L1)**

Pull line: "Nobody plans a road trip by studying every side street. First you pick the motorway."

A new compressor starts the same way. Before any blade shape or any simulation, an engineer picks one representative path through the machine, half-way up the blades, and decides everything that matters along it: how many stages, how fast, how much each one does. It takes a page of algebra. It decides most of the outcome.

Think of it like: planning a road trip along the main road before checking every side street.

**2 Intuition (L2)** · scene "m9"

The design ladder has four rungs, each one adding a dimension:

1. **Meanline (1D).** One velocity triangle per blade row at the mean radius. Output: stage count, annulus shape, angles, loading checks. Seconds on a laptop. You will do it below.
2. **Throughflow (2D, hub to tip).** Solve how the flow spreads across the span through every row, with loss and turning from correlations. Output: twist and the hub and casing lines.
3. **Blade-to-blade (2D, around a section).** Shape each aerofoil.
4. **3D CFD** (m10). Check, refine, find what the simple methods missed.

Each rung is 10 to 1,000 times more costly than the one before. So the rule is: be roughly right early.

Surprise box, "Wait, what?": **The supercomputer cannot rescue a bad page of algebra.** If the meanline picked too few stages or the wrong speed, every blade inherits an impossible job, and no 3D shaping will get the efficiency back. Experienced designers say most of a compressor's performance is locked in before the first CFD run.

**3 In the engine (L2)**

A meanline study answers the questions an engine programme asks first. How many HP compressor stages: 9 or 10? What rim speed, and will the discs stand it? How tall are the last blades (if under about 12 mm, tip leakage will hurt)? Does the first rotor's tip go supersonic? The answers set the engine's length, weight and part count years before it runs.

**4 The maths (L4)**

Words-only summary: March stage by stage. At each stage: Euler gives the temperature rise, efficiency gives the pressure rise, continuity gives the blade height, and the angles give the loading checks. Throughflow adds one more equation, radial equilibrium with all its terms, solved along the span at each station.

The meanline recipe (constant mean radius, constant axial velocity):

```
1. U = 2*pi*r_m*N/60            phi = Vx/U
2. choose psi and R for each stage -> angles (section 0.2)
3. dT0 = lambda*psi*U^2/cp      (lambda = work-done factor, 1 unless you model end-wall blockage)
4. PR_stage = (T02/T01)^(eta_p*gamma/(gamma-1))
5. static state at rotor inlet: V1 = Vx/cos(alpha1), T1 = T01 - V1^2/(2cp), p1 = p01*(T1/T01)^(gamma/(gamma-1)), rho1 = p1/(Rgas*T1)
6. annulus: A = mdot/(rho1*Vx), blade height h = A/(2*pi*r_m), r_hub = r_m - h/2, r_tip = r_m + h/2
7. checks: de Haller (rotor and stator), DF, tip relative Mach number, hub reaction, blade height
8. next stage: T01 <- T02, p01 <- p01*PR_stage
```

Throughflow: the full radial equilibrium equation solved on each calculating station (streamline-curvature method), here without the streamline curvature terms:

```
Vx*dVx/dr = dh0/dr - T*ds/dr - (Vt/r)*d(r*Vt)/dr
```

with h0(r) from Euler row by row, s(r) from loss correlations, and blockage reducing the flow area.

Worked example: the lab's check case, a 7-stage, pressure ratio 4.15 compressor for 20 kg/s (the design example in Saravanamuttoo et al., *Gas Turbine Theory*, ch. 5). Mean radius 0.1697 m, 250 rev/s, Vx 150 m/s, polytropic efficiency 0.90. Results (checked with the lab code): U = 266.6 m/s, phi = 0.563, psi = 0.332 for equal work, 23.5 K per stage, total 164.5 K; first-stage tip radius 0.2262 m and hub 0.1132 m; first rotor tip relative Mach 1.16; stage pressure ratios falling from 1.280 to 1.183; last blade height 47.5 mm; overall pressure ratio 4.15. All loading checks pass except one: the last stator, which must remove all the swirl in one row, has DF = 0.67. Real designs fix that by adding a second straightening row or leaving some swirl in.

**5 Try it (L3)** · the meanline calculator, embedded (full spec in section 7.1)

- Your job (three steps, each unlocks the next):
  1. "Load the textbook case and press Run. Find the one red flag." (Answer: the last stator, DF 0.67.)
  2. "Now ask for more: raise the pressure ratio target to 6 by raising the loading only. What breaks first?" (Pressure ratio 6 from 7 stages needs psi of about 0.45. De Haller falls below 0.72 on every repeating stage once psi passes about 0.385; the chips turn amber, then red.)
  3. "Reach pressure ratio 6 without any red flags." (For example 10 stages at psi 0.34, which gives about 6.8 with no rotor flags. Or keep 7 stages and raise the speed by about 16%: pressure ratio 6.0, but the first-stage tip Mach number reaches 1.31 and its flag turns amber. That is the trade the learner must feel. The last-stator flag remains in both and is accepted for this task.)
- Predict first (step 2): "To get more pressure from the same number of stages you can raise loading or speed. Which runs into a blade-speed limit rather than a diffusion limit?" "loading" / "speed" (right).
- Aha: "Stage count, speed and loading are a three-way trade. The meanline code makes it visible in seconds."
- A button "Open in the lab" navigates to `#lab` where the same calculator sits next to the Python starter code.

**6 Go deeper (L4/L5)**

- **Loss and deviation models** are the soul of a meanline or throughflow code: Lieblein (profile), Koch & Smith (1976, end-wall and overall), Wright & Miller (1991), Aungier (2003) for compressors; Ainley & Mathieson (1951), Dunham & Came (1970), Kacker & Okapuu (1982), Craig & Cox (1971) for turbines. Each is calibrated on machines of its era.
- **Streamline curvature versus matrix/time-marching throughflow**; the treatment of blockage, spanwise mixing (Adkins & Smith 1982; Gallimore & Cumpsty 1986) and choked rows.
- **The S1/S2 picture** (Wu 1952): blade-to-blade and hub-to-tip surfaces as two coupled 2D problems, the intellectual basis of the design ladder.
- **Off-design** meanline codes need stall and choke models and are used to predict maps (stage stacking, as in m3's widget).
- **Open tools**: see the lab's tooling path (MULTALL, pyCycle/OpenMDAO for cycle and matching, TurboDesign-type meanline codes in the literature).

Read next: Saravanamuttoo et al., *Gas Turbine Theory*, ch. 5 (the worked 7-stage design). Aungier, *Axial-Flow Compressors: A Strategy for Aerodynamic Design and Analysis* (2003). Denton (1978), "Throughflow calculations for transonic axial flow turbines", ASME J. Eng. Power 100. Koch & Smith (1976), "Loss sources and magnitudes in axial-flow compressors", ASME J. Eng. Power 98. Wu (1952), NACA TN 2604.

**7 Check yourself**

Q1 (L2). What does a meanline design fix first?
- The exact 3D shape of each blade. Wrong: that comes three rungs later.
- **Stage count, speed, annulus size and the velocity triangles at mid-height.** Correct.
- The turbulence model. Wrong: that belongs to CFD.

Q2 (L4). In the meanline recipe, blade height comes from...
- Euler's equation. Wrong: Euler gives the work.
- **continuity: area = mass flow/(density x axial velocity).** Correct, with density from the local static state.
- the de Haller number. Wrong: that is a check on diffusion.

Q3 (L4). Blades get shorter towards the back of a compressor at constant axial velocity because...
- the rotor slows down. Wrong: all stages on a shaft share one rpm.
- **density rises, so less area is needed for the same mass flow.** Correct.
- the air leaks away. Wrong: apart from bleed, mass flow is constant.

Q4 (L4). Your 7-stage design shows DF = 0.67 on the last stator only. A sensible first fix is...
- raise the rpm. Wrong: stator loading depends on angles, not blade speed.
- **leave some swirl in the exit flow or add a second de-swirl row.** Correct: share the turning.
- remove the stator. Wrong: the combustor needs near-axial, slowed flow.

Q5 (L5). Why do throughflow codes need a spanwise mixing model in multi-stage compressors?
- To save computing time. Wrong: it adds terms.
- **Without it, loss and temperature pile up unrealistically at the end walls from stage to stage.** Correct: turbulent diffusion and secondary flows redistribute them (Adkins & Smith; Gallimore & Cumpsty).
- Because the flow is incompressible. Wrong: it is not, and that is unrelated.

---

### m10. Turbomachinery CFD

Level 4 Graduate · about 14 min plus the lab · builds on m8, t12 (CFD basics) · hands-on · scene "m10"
One-line meaning: "A virtual wind tunnel for spinning blades, and how far to trust it."
Next-up reason: "Next, the research frontier: catching a stall before it happens."

**1 Hook (L1)**

Pull line: "A weather forecast is a simulation of air. You trust it for tomorrow, less for next week, and you still look out of the window."

Engineers simulate the air inside compressors and turbines in just the same way, and with the same manners. The computer always gives an answer, in beautiful colours, to six decimal places. It never says "I am not sure". Learning CFD is mostly learning when to believe it.

Think of it like: a virtual wind tunnel for spinning blades.

**2 Intuition (L2)** · widget W10a in "simple" state

The recipe:

1. **Chop the air into cells.** One passage between two blades is cut into about a million small boxes. Because every passage in a row is the same, you simulate one and tell the computer its two sides repeat (periodic boundaries).
2. **Balance the books in every cell.** Mass, momentum and energy in must equal out. Repeat until nothing changes.
3. **Cheat on turbulence.** The real flow has eddies far smaller than any cell. So we solve for the average flow and add a **turbulence model**, a formula for what the eddies do on average. This is called RANS. It is the main source of error.
4. **Decide how the rows talk.** The rotor moves, the stator does not. Where their grids meet you must choose:
   - **Mixing plane**: average everything around the circumference and pass on the average. Steady, cheap, and the wakes are thrown away.
   - **Frozen rotor**: keep the rows in one fixed relative position. Wakes pass through, but the answer depends on the position you happened to choose.
   - **Sliding mesh**: actually move the rotor grid, step by step in time. The real thing, at 50 to 100 times the cost.

Surprise box, "Wait, what?": **In 1994 the world's experts simulated the same rotor without seeing the test data. Their answers disagreed with each other by several points of efficiency.** The rotor was NASA Rotor 37. The grids were similar; the scatter came from turbulence models, tip-gap treatment and details nobody had modelled (later traced partly to a small leak at the hub). The lesson that stuck: CFD is far better at saying which of two designs is better than at saying how good either is.

**3 In the engine (L2)** · scene "m10"

Every blade in a modern engine has been through thousands of CFD runs: steady multi-row runs for the design loop (minutes to hours each), then unsteady runs for the questions steady flow cannot answer: vibration forcing, noise, hot streaks from the combustor reaching the turbine. And every new engine still goes to a rig and a test bed, because some things (stall margin above all) CFD still predicts poorly.

**4 The maths (L4)**

Words-only summary: Three ideas carry most of practical turbomachinery CFD. Where the first grid cell sits relative to the wall (y-plus). What the mixing plane conserves and what it destroys. And how to show that your answer no longer depends on the grid.

Step 1. Wall spacing. In words: y-plus is the distance from the wall measured in the wall's own viscous units. To resolve the boundary layer the first cell should sit at y-plus of about 1; wall functions accept about 30 to 100.

```
y+ = y*u_tau/nu        u_tau = sqrt(tau_w/rho) = V*sqrt(Cf/2)        Cf is about 0.026*Re^(-1/7)   (flat-plate estimate)
```

Step 2. Mixing plane. In words: fluxes of mass, momentum and energy are averaged around the pitch and conserved across the interface; the non-uniformity is mixed out instantly, which creates entropy that in reality would be created gradually, or partly recovered, downstream.

Step 3. Grid convergence (Richardson extrapolation and Roache's grid convergence index) from three grids with refinement ratio r, fine to coarse results f1, f2, f3:

```
observed order   p = ln((f3 - f2)/(f2 - f1))/ln(r)
extrapolated     f0 = f1 + (f1 - f2)/(r^p - 1)
GCI (fine grid)  = 1.25*|(f1 - f2)/f1|/(r^p - 1)
```

Worked example 1 (wall spacing): a compressor blade with 50 mm chord in air at 300 m/s, nu = 1.5e-5 m²/s. Re = 300 x 0.05/1.5e-5 = 1.0e6. Cf = 0.026/1e6^(1/7) = 0.0036. u_tau = 300 x sqrt(0.0018) = 12.8 m/s. For y+ = 1: y = 1.5e-5/12.8 = 1.2 micrometres. The first cell is a thousandth of a millimetre thick on a blade the length of your finger. That is why these grids need millions of cells.

Worked example 2 (grid convergence): efficiency on coarse, medium and fine grids (each twice as fine in every direction): 0.8610, 0.8690, 0.8720. p = ln(0.0080/0.0030)/ln 2 = 1.42. Extrapolated value 0.8720 + 0.0030/(2^1.42 - 1) = 0.8738. GCI = 1.25 x (0.0030/0.8720)/1.667 = 0.26%. Report: "0.872, with a grid uncertainty of about 0.3%". The modelling uncertainty is separate, and usually larger.

Reference case, NASA Rotor 37 (design values from Reid & Moore 1978, NASA TP-1337; test case in AGARD-AR-355, 1998): 36 blades, design pressure ratio 2.106, design mass flow 20.19 kg/s, 17,188.7 rpm, tip speed 454 m/s, hub/tip ratio 0.70, aspect ratio 1.19, tip clearance 0.356 mm, measured choking mass flow 20.93 kg/s.

**5 Try it (L3)** · three small widgets

Widget **W10a How should the rows talk?**

- Your job: "Switch between the three interface models. Watch what happens to the wakes and to the force on the rotor blade."
- Picture (canvas 2D): a stator row on the left shedding wakes (stripes of slower flow, drawn as paler bands along the absolute flow direction with a Gaussian profile, centre-line deficit 30%), a dashed interface line, a rotor row on the right.
- Segmented control: Mixing plane | Frozen rotor | Sliding mesh. Extra slider in frozen mode: "Rotor position" 0 to 1 pitch.
- Behaviour (a cartoon, labelled "illustration"):
  - Mixing plane: wakes stop at the interface and are replaced by a uniform tint; rotor still; force trace flat at 1.00; a "mixing loss made at the interface" chip appears; cost chip "1x".
  - Frozen rotor: wakes continue through; rotor still; force = 1 + 0.08*cos(2*pi*position); cost "1x"; chip "answer depends on the position you chose".
  - Sliding mesh: rotor moves; wakes are chopped and bowed inside the rotor passage; force trace oscillates 1 + 0.08*cos(2*pi*t*f) live; cost "about 50 to 100x".
- Predict first: "Which model can tell you how hard the wakes shake the rotor blade?" "mixing plane" / "frozen rotor" / "sliding mesh" (right).
- Aha: "A steady calculation is a choice about what to ignore."

Widget **W10b First-cell calculator (y-plus)**

- Controls: chord 10 to 500 mm (default 50); velocity 50 to 500 m/s (default 300); pressure 0.3 to 40 bar (default 1.0); temperature 250 to 900 K (default 288); target y+ (1, 30, 100).
- Physics: mu from Sutherland (`mu = 1.716e-5*(T/273.15)^1.5*(273.15 + 110.4)/(T + 110.4)`), rho = p/(Rgas*T), nu = mu/rho, then step 1. (With these, the default gives nu = 1.46e-5 and y = 1.15 micrometres; the worked example used the round value 1.5e-5.)
- Readouts: Reynolds number, first-cell height in micrometres, and "cells across a 1 mm boundary layer at 1.2 growth: n" (`n = ln(1 + 0.2*delta/y)/ln(1.2)`).
- Aha: at 30 bar and 800 K, deep in an HP compressor, the first cell must be about five times thinner again.

Widget **W10c Is my grid fine enough?**

- Three number inputs (coarse, medium, fine) prefilled 0.8610, 0.8690, 0.8720, and refinement ratio (default 2). Outputs p, extrapolated value, GCI, and a small plot of value against cell size with the extrapolation to zero. If (f3 - f2)/(f2 - f1) <= 0: message "These three results are not converging monotonically. Richardson extrapolation does not apply; refine again or check the setup."

The Rotor 37 exercise itself is in the lab (section 7.4).

**6 Go deeper (L4/L5)**

- **Turbulence modelling.** Spalart-Allmaras and k-omega SST dominate. Both tend to over-predict corner separations (the QCR correction helps) and miss transition unless a transition model (gamma-Re_theta) is added, which matters for LP turbines and small compressors.
- **What limits accuracy in practice** (Denton 2010): geometry you did not model (fillets, tip gap shape, leakage paths, cavities, real surface finish), inlet boundary layers and turbulence levels you guessed, the mixing-plane assumption, and steady flow imposed on a flow that is not steady near stall.
- **Rotor 37 lessons** (Denton 1997; Dunham 1998): codes under-predicted the pressure deficit near the hub until hub leakage was modelled (Shabbir et al. 1997); the shock/tip-leakage interaction and its blockage are sensitive to gap gridding and the turbulence model.
- **Beyond RANS.** Scale-resolving simulation (LES, and DNS for LP turbine sections: Michelassi, Sandberg and co-workers) is now used to probe loss mechanisms and to train better models; wall-resolved LES of a whole HP compressor at engine Reynolds numbers is still out of routine reach.
- **Faster unsteady methods**: phase-lag boundaries, time-inclining, and frequency-domain methods (m13). GPU solvers have cut multi-row unsteady run times from weeks to hours.
- **Verification and validation** as a discipline: Roache (1998), and the ASME V&V 20 standard.

Read next: Denton (2010), "Some limitations of turbomachinery CFD", ASME GT2010-22540. Denton (1997), "Lessons from Rotor 37", J. Thermal Science 6. Dunham (ed.) (1998), AGARD-AR-355. Denton & Dawes (1999), "Computational fluid dynamics for turbomachinery design", Proc. IMechE C 213. Cumpsty (2010), "Some lessons learned", ASME J. Turbomachinery 132.

**7 Check yourself**

Q1 (L2). Why is usually only one blade passage simulated?
- Computers cannot store more. Wrong: they can; it is just wasteful when not needed.
- **Every passage in a row sees the same steady flow, so one passage with periodic sides represents them all.** Correct.
- The other passages have no flow. Wrong: they all carry the same flow.

Q2 (L4). What does a mixing plane throw away?
- Mass. Wrong: mass flux is conserved across it.
- **The circumferential variation, such as wakes, and with it all unsteady interaction between rows.** Correct.
- The turbulence model. Wrong: that is still active on both sides.

Q3 (L4). For a wall-resolved RANS grid, the first cell height on a 50 mm compressor blade at 300 m/s and 1 bar should be about...
- 1 mm. Wrong: that is roughly the whole boundary layer thickness.
- 0.1 mm. Wrong: that is y+ of about 80, wall-function territory.
- **1 micrometre.** Correct: y+ = 1 needs about 1.2 micrometres.

Q4 (L4). Three grids give 0.861, 0.869, 0.872. A fourth, finer grid would most likely give...
- about 0.880. Wrong: the changes are shrinking, not constant.
- **about 0.873 to 0.874.** Correct: Richardson extrapolation gives 0.8738.
- exactly 0.872. Wrong: it has not fully converged yet.

Q5 (L5). The main lesson of the Rotor 37 blind test was that...
- CFD is useless. Wrong: it transformed design; its strength is ranking designs.
- **absolute levels of efficiency and stall point carry large model uncertainty, while trends and differences are more reliable.** Correct.
- finer grids fix everything. Wrong: the scatter was dominated by modelling, not resolution.

---

### m11. Stall inception & stability control

Level 5 PhD / research · about 14 min · builds on m4, t7 (stability and waves) · scene "m11"
One-line meaning: "The faint first wobble before a compressor stalls, and what can be done in the time it gives you."
Next-up reason: "Next: blades that shake themselves apart, and how to keep the rhythm off."

**1 Hook (L1)**

Pull line: "A spinning coin does not just fall. First it wobbles."

If you could feel the first wobble, you could flick the coin and keep it spinning. Compressors wobble before they stall, too. The wobble is tiny, a ripple of a fraction of a percent in the flow, and it may last a hundred turns of the rotor or barely three. Whole research careers have been spent learning to hear it in time.

Think of it like: spotting the first wobble of a spinning top before it falls.

**2 Intuition (L2)** · widget W11a in "watch" state

Put a ring of fast pressure sensors in the casing just ahead of the rotor and close the throttle slowly. One of two things shows up.

- **A mode.** A long, gentle wave: the flow is slightly slow on one side of the annulus and slightly fast on the other. The pattern drifts around at about a quarter to a half of the rotor speed and grows smoothly over tens or hundreds of revolutions. It is the whole compression system starting to ring.
- **A spike.** A sharp, narrow disturbance, only a few blade passages wide, near the tips. It appears from nowhere, runs around at about 70% of rotor speed, and grows into a full stall cell within about three to five revolutions. It is a few blades actually stalling.

Which one you get depends on which limit the compressor reaches first: the top of its pressure-rise curve (modes), or the largest incidence the rotor tips will tolerate (spikes).

Surprise box, "Wait, what?": **A compressor has been kept running beyond its stall point by feedback control.** In 1993 a team at MIT wiggled the inlet guide vanes of a low-speed compressor in response to the measured waves, a few degrees, in the right phase, and it ran stably at about 20% less flow than its natural stall point (Paduano et al. 1993). No production engine does this yet. The reasons are practical: actuators fast and light enough, sensors that survive, and certification of a system whose failure means a stalled engine.

**3 In the engine (L2)** · scene "m11"

What engines do today:

- **Keep margin** (m4), and spend it knowingly.
- **Treat the casing.** Grooves or slots cut into the casing over the rotor tips let the tip flow recirculate and delay stall, usually for a small efficiency cost. Used on some fans and compressors.
- **Control tip clearance**, because the tip leakage flow is where spikes are born.
- **Detect and recover.** The control system spots a surge from the sudden drop in compressor delivery pressure and responds within tens of milliseconds: cut fuel, open bleeds, re-light.
- **Inject air at the tips** from a later stage: demonstrated on research compressors to push the stall point back by several percent of flow for about 1% of the flow injected (Suder et al. 2001; Weigl et al. 1998).

**4 The maths (L5)**

Words-only summary: Treat the compressor as a pressure-rise curve plus the inertia of the air in its blade rows and ducts. Small waves around the annulus grow when the curve's slope turns positive: that is the modal route, and it is linear. The Moore-Greitzer model follows one such wave (its squared amplitude J) together with the mean flow and pressure. Spikes are a different, local, three-dimensional event tied to the tip leakage flow, and need another criterion.

Step 1. Modal stability (Moore 1984; Moore & Greitzer 1986). In words: a circumferential wave of harmonic n is damped when the total-to-static characteristic slopes downwards, and grows when it slopes upwards.

```
growth of mode n is proportional to  dPsi_ts/dPhi        neutral at the peak of the characteristic
the wave travels at a fraction of rotor speed set by the fluid inertia in rotors versus the whole duct
(about 0.2 to 0.5 for the first mode in practice)
```

Step 2. The three-state model (as in m4's widget W4b):

```
dPsi/dxi = (W/H)/(4*B^2) * (Phi/W - Phi_T/W) * (H/lc)
dPhi/dxi = ( -(Psi - psi_c0)/H + 1 + 1.5*(Phi/W - 1)*(1 - J/2) - 0.5*(Phi/W - 1)^3 ) * (H/lc)
dJ/dxi   = J*(1 - (Phi/W - 1)^2 - J/4) * 3*a*H/((1 + m*a)*W)
```

Read the last line: J grows when (Phi/W - 1)² < 1 - J/4, that is, once the operating point passes the peak at Phi = 2W. In steady rotating stall J = 4*(1 - (Phi/W - 1)²).

Step 3. The spike/mode rule (Camp & Day 1998). In words: if the rotor tips reach their critical incidence while the characteristic is still falling to the right (negative slope), stall starts with spikes. If the characteristic reaches its peak first, modes appear.

Step 4. Where spikes come from (Vo, Tan & Greitzer 2008; Pullan et al. 2015): the interface between the incoming flow and the tip-leakage flow moves forward as the compressor is throttled. Spikes form when leakage fluid spills ahead of the next blade's leading edge and flows backwards around the trailing-edge tip, or more generally when a leading-edge separation rolls up into a vortex that spans from the suction surface to the casing and travels around the row.

Step 5. Control as bifurcation shaping (Liaw & Abed 1996). In words: open the throttle a little in proportion to the stall wave's energy, `gamma_T = gamma_0 + k*J`, and the sudden jump into deep stall becomes a gentle, reversible slide.

Worked example (model values, checked): B = 0.2. Without control, closing the throttle from 0.62 to 0.61 drops the pressure rise from 0.660 to 0.407, a 38% collapse, with J jumping from 0 to 2.76; recovery needs the throttle back at about 0.66. With k = 0.25: at 0.61, 0.60, 0.58, 0.55, 0.50 the pressure rise is 0.657, 0.651, 0.639, 0.622, 0.595, with J only 0.02, 0.07, 0.16, 0.29, 0.51. No jump, no hysteresis.

**5 Try it (L2 to play, L5 to analyse)** · two widgets

Widget **W11a Catch the stall** (a reaction game)

- Your job: "The throttle is closing. Watch eight casing sensors. Press **Open the bleed** the moment you are sure stall is coming. Too late and it stalls. Too early and you wasted margin."
- Picture (canvas 2D): eight stacked traces (probes at 0°, 45°, ... 315°), time running to the right, in rotor revolutions, 60 revolutions visible, scrolling at 10 revolutions per second. A small annulus icon shows the eight probe positions.
- Signal model (rev = time in rotor revolutions, theta_k = probe angle, noise = Gaussian, sigma 0.15, new sample every 0.05 rev, smoothed with a 3-sample moving average):
  - Mode run: `p_k = A(rev)*cos(theta_k - 2*pi*0.35*rev) + noise`, `A = 0.02*exp((rev - rev0)/25)` capped at 1; rev0 = 40. A reaches 0.15 (visible to a sharp eye) at about rev0 + 50 and 1.0 (stalled) at about rev0 + 98.
  - Spike run: noise only until rev_s (random 60 to 120); then `p_k = -S(rev)*exp(-((wrap(theta_k - 2*pi*0.7*(rev - rev_s) - theta_0))/20deg)^2) + noise`, `S = min(1.5, 0.3*exp((rev - rev_s)/1.2))`; after S reaches 1.5 (about 2 revolutions) switch to a full stall cell: `p_k = -1.2*exp(-((wrap(theta_k - 2*pi*0.4*rev))/60deg)^2)`.
  - Stalled = 4 revolutions after A or S saturates.
- Controls: big button "Open the bleed" (also Space/Enter); "Type" segmented: Surprise me | Modes | Spikes; switch "Travelling-wave filter": adds a ninth trace, the magnitude of the first spatial Fourier coefficient `|sum_k p_k*exp(-i*theta_k)|/8`, low-pass filtered (time constant 3 rev), in which a mode stands clear of the noise tens of revolutions before the eye can see it in the raw traces.
- Scoring line after each run: "You gave yourself 31 revolutions of warning. At 9,550 rpm that is 0.19 seconds." (revolutions between the press and the would-be stall; false alarm if pressed before A > 0.03 or before rev_s). Best scores kept for the session only.
- The annulus stall cell on the hero follows the game state.
- Predict first: "Which kind gives more warning?" "modes" (right) / "spikes".
- Aha: "With modes there is time for a control system to act. With spikes there are three revolutions, about 20 milliseconds in a real engine. This is why detection alone is not a cure."
- Reduced motion: the game becomes step-through (a "Next 5 revolutions" button), same scoring.

Widget **W11b Soften the fall** (W4b with two additions)

- The same simulation and plots as W4b, plus a J trace and a slider "Feedback gain k" 0 to 0.5 (default 0): `gamma_eff = gamma_T + k*J`.
- Your job: "Close the throttle past stall with k = 0 and note the drop. Reopen. Now set k = 0.25 and do it again."
- Checked values: as in the worked example; k = 0.1 at gamma_T 0.58: Psi 0.601, J 0.46; k = 0.5 at 0.50: Psi 0.628, J 0.24.
- Aha: "Control does not have to prevent the instability. It can change its character from a cliff to a slope."

**6 Go deeper (L5)**

- **History in four papers.** Emmons et al. (1955) explained rotating stall propagation. Greitzer (1976) separated stall from surge with B. Moore & Greitzer (1986) coupled them and predicted modes, which McDougall, Cumpsty & Hynes (1990) and Garnier, Epstein & Greitzer (1991) then measured. Day (1993) found spikes, which the theory did not contain.
- **High-speed compressors** add compressible (axially structured) modes, and stall can start in any stage; pre-stall signatures vary with speed (Tryfonidis et al. 1995 proposed the travelling-wave energy as a warning measure).
- **Open questions**: a predictive, design-stage criterion for spike onset in multi-stage environments; the role of unsteady tip-leakage "rotating instabilities" as precursors; stall in the presence of inlet distortion and boundary-layer-ingesting installations; reliable RANS/LES prediction of the stall point; certifiable actuation (plasma actuators, synthetic jets, fast bleed, tip injection) and whether stability can be traded into lighter, higher-loaded stages.
- **Casing treatment physics**: slots and grooves remove low-momentum tip fluid and re-inject it with favourable momentum; modern "recirculating" treatments aim for margin with no efficiency penalty (Hathaway 2007 review).

Read next: Camp & Day (1998), "A study of spike and modal stall phenomena in a low-speed axial compressor", ASME J. Turbomachinery 120. Day (1993), "Stall inception in axial flow compressors", ASME J. Turbomachinery 115. Paduano et al. (1993), "Active control of rotating stall in a low-speed axial compressor", ASME J. Turbomachinery 115. Vo, Tan & Greitzer (2008), "Criteria for spike initiated rotating stall", ASME J. Turbomachinery 130. Pullan et al. (2015), "Origins and structure of spike-type rotating stall", ASME J. Turbomachinery 137. Day (2016), "Stall, surge, and 75 years of research".

**7 Check yourself**

Q1 (L2). Modal stall inception looks like...
- a sudden narrow pulse near the tips. Wrong: that is a spike.
- **a smooth wave around the whole annulus that grows over many revolutions.** Correct.
- a steady drop in pressure at all sensors at once. Wrong: that would be a planar (surge-like) disturbance.

Q2 (L5). According to Camp & Day, spikes appear when...
- the characteristic has already peaked. Wrong: that is the condition for modes.
- **critical rotor tip incidence is reached while the characteristic slope is still negative.** Correct.
- B exceeds 0.8. Wrong: B separates surge from rotating stall after inception.

Q3 (L5). In the Moore-Greitzer model, the stall-wave amplitude J starts to grow when...
- the throttle is fully open. Wrong: that is the most stable condition.
- **the mean flow coefficient falls below the peak of the characteristic (Phi < 2W).** Correct: there the slope turns positive.
- B is small. Wrong: B affects whether the outcome is surge or stall, not the onset of J's growth.

Q4 (L4). Why is tip clearance so important for stall?
- Larger gaps reduce the blade's weight. Wrong: irrelevant to stability.
- **The tip-leakage flow creates the blockage and the leading-edge spillage from which spikes form.** Correct.
- Tip gaps cool the casing. Wrong: not their purpose, and not relevant here.

Q5 (L5). Feedback of the form gamma_T = gamma_0 + k*J mainly...
- raises the peak pressure rise. Wrong: the unstalled characteristic is unchanged.
- **removes the abrupt jump and hysteresis, making the transition into stall gradual and reversible.** Correct.
- increases B. Wrong: B is fixed by geometry and speed.

---

### m12. Flutter & forced response

Level 5 PhD / research · about 14 min · builds on m8, s5 (blade vibration) · scene "m12"
One-line meaning: "Two ways air can shake a blade to pieces: by knocking in rhythm, or by being invited to."
Next-up reason: "Next: the knocking itself. What one blade row does to the next."

**1 Hook (L1)**

Pull line: "Push a child on a swing at just the right moment, every time, and small pushes send them sky high."

That is resonance: a rhythm from outside matching the swing's own rhythm. Now picture a flag in a perfectly steady breeze. Nothing is pushing it in rhythm, yet it flaps, because its own movement changes the way the air pushes on it. That is flutter. Blades suffer both.

Think of it like: a flag flapping in the wind. Air and structure feed each other.

**2 Intuition (L2)** · widgets W12b (swing) then W12a in "watch" state

Every blade rings like a tuning fork, with its own set of notes (natural frequencies): first bend, first twist, second bend and so on.

**Forced response: the knocking.** A rotor blade flies through the wake of every vane ahead of it. Thirty-seven vanes means thirty-seven knocks per revolution. If knocks-per-second equals one of the blade's notes, the blade resonates. Blades have very little damping, so at resonance the movement can be hundreds of times larger than the same push would cause slowly. Metal fatigue follows (the paperclip bent back and forth).

**Flutter: the invitation.** No knocking is needed. If a blade moves a little, the air forces on it change. Usually they oppose the motion (the air acts as a damper). But in some conditions they lag just enough to push the blade along in the direction it is already moving. Then every cycle adds energy and the vibration grows by itself, exponentially.

Surprise box, "Wait, what?": **Perfectly identical blades are the worst case for flutter, and slightly mismatched ones are the worst case for resonance.** Small blade-to-blade differences (mistuning) break up the neat travelling wave that flutter needs, so they stabilise it. But the same differences let resonant energy pile up in a few unlucky blades, which can vibrate up to (1 + √N)/2 times more than in a perfect wheel: nearly three times for 24 blades (Whitehead 1966). Designers cannot have it both ways.

**3 In the engine (L2)** · scene "m12" (fan blades vibrating in a travelling wave, amplitude exaggerated and labelled so)

- The tool for the knocking problem is the **Campbell diagram**: blade notes against shaft speed, crossed by straight "engine order" lines. Where a line crosses a note inside the running range, there is a resonance to avoid, damp or prove harmless. You will tune one below.
- Fans meet flutter in a region of the map near the stall line at part speed. It appears as a bite out of the usable map (the "flutter bite") and must be cleared in certification.
- **Damping devices**: small loose metal dampers under the blade platforms that rub and dissipate energy; older fan blades had mid-span "snubbers" that locked the blades into a ring. One-piece bladed discs (blisks) lose the friction of the blade root, so their damping is very low and their design is harder.
- High-cycle fatigue from vibration has historically been one of the leading causes of engine development problems and in-service blade failures.

**4 The maths (L5)**

Words-only summary: Forced response is bookkeeping: frequencies and where they cross. Flutter is an energy balance: does the air do positive or negative work on the blade over one cycle? Two numbers organise it: the reduced frequency (how many oscillations happen while the air crosses the chord) and the phase between neighbouring blades.

Step 1. Excitation frequency of engine order E at N rpm, and stiffening of the blade by rotation:

```
f_exc = E*N/60                         E = 1, 2, 3 ... from distortion; E = vane count from wakes
f_n(N)^2 = f_n0^2 + S_n*(N/60)^2       Southwell: centrifugal force stiffens the blade
```

Step 2. Resonant amplification of one mode with damping ratio zeta:

```
amplitude/static deflection = 1/sqrt((1 - r^2)^2 + (2*zeta*r)^2),   r = f_exc/f_n;    at resonance  Q = 1/(2*zeta)
```

With zeta = 0.002 (typical of a blade with little friction), Q = 250.

Step 3. Flutter as work per cycle. In words: add up, over the blade surface and one cycle, unsteady pressure times surface velocity.

```
W_aero = integral over one period, integral over the surface, of  (-p')*(v . n) dA dt
aerodynamic damping ratio   zeta_aero = -W_aero/(2*pi*m*omega^2*a^2)        (m modal mass, a modal amplitude)
flutter when  zeta_aero + zeta_mechanical < 0
```

Step 4. The two governing parameters:

```
reduced frequency       k = omega*c/W            (full chord c, relative speed W; some authors use the half chord)
inter-blade phase angle sigma = 2*pi*n/Nb        (n = nodal diameter of the travelling wave, Nb blades)
```

Rules of thumb for the full-chord definition: keep k above about 0.3 for first bending and above about 1.6 for first torsion (classical empirical limits; see Srinivasan 1997). Aerodynamic damping must be checked for every nodal diameter; the least stable one decides.

Worked example 1 (the Campbell tuner's illustrative blade, checked). Notes at rest: first bend 180 Hz (S = 1.8), first twist 560 Hz (S = 0.3), a plate-like mode 7,800 Hz (S = 0). Running range 9,000 to 15,000 rpm.

1. At 15,000 rpm (250 rev/s) the first bend has risen to sqrt(180² + 1.8 x 250²) = 381 Hz.
2. Second engine order crosses first bend where 2n = sqrt(180² + 1.8n²): n = 121 rev/s = 7,280 rpm. Below idle: passed through on start-up only.
3. Third engine order crosses first twist at n = 190 rev/s = 11,390 rpm. Inside the running range. It needs a three-lobed inlet distortion to excite it; a designer would check its strength and add damping.
4. Wakes from 40 vanes cross the 7,800 Hz mode at 7,800/40 = 195 rev/s = 11,700 rpm. Inside the range, and wakes are strong. Change the vane count: 58 vanes move it to 8,069 rpm (10% below idle); 28 vanes move it to 16,714 rpm (11% above the top speed).

Worked example 2 (reduced frequency). A fan blade with 0.30 m chord at relative speed 350 m/s: first bend at 110 Hz gives k = 2π x 110 x 0.30/350 = 0.59 (above 0.3: fine). First twist at 350 Hz gives k = 1.88 (above 1.6: fine, with little to spare).

**5 Try it (L2 to play, L5 to analyse)** · two widgets

Widget **W12b Swing and flag** (shown first, in Intuition)

- Part 1, the swing. Controls: "Knocking rhythm / blade's own rhythm" r from 0.5 to 1.5 (default 0.7, step 0.005); "Damping" zeta 0.001 to 0.05 (default 0.01, log slider). Visual: a blade icon rocking with amplitude from step 2 (displayed amplitude compressed logarithmically; the true number shown as "x 50"), and the resonance curve with the dot. Checked: r = 1, zeta 0.01: 50; zeta 0.002: 250; r = 0.7, zeta 0.01: 1.96.
- Part 2, the flag. No forcing. Controls: "Mechanical damping" 0 to 0.01 (default 0.003); "Aerodynamic damping" -0.01 to +0.02 (default +0.005). Visual: the amplitude envelope `a(t) = a0*exp(-(zeta_m + zeta_a)*2*pi*cycles)` over 400 cycles from a tiny start; grows without limit (clipped, then "blade failure" label) when the sum is negative. Chip: "Total damping -0.002: flutter" or "stable".
- Predict first (part 2): "Nothing is knocking this blade. Can its vibration still grow?" "no" / "yes, if the air does positive work on it" (right).
- Aha: "Resonance needs a rhythm from outside. Flutter makes its own."

Widget **W12a Tune the engine** (Campbell diagram)

- Your job: "Find a vane count that keeps the wake line clear of every blade note between idle and top speed, by at least 10%."
- Chart: x = shaft speed 0 to 16,500 rpm; y = frequency 0 to 9,000 Hz (toggle "Zoom low" for 0 to 1,200 Hz); the three notes as curves from step 1; engine-order lines E = 1 to 6 (thin) and E = V (accent, labelled "40 vanes"); the running range 9,000 to 15,000 rpm shaded; every crossing marked with a dot: bad if inside the range, warn if within 10% of the range in speed, ok otherwise. A list under the chart names each crossing in words ("40 vanes x first plate mode at 11,700 rpm: inside the running range").
- Controls: "Vanes ahead of this rotor" 20 to 60 (default 40); "Blade stiffness" 0.8 to 1.2 (default 1.0; scales all f_n0); "Show low engine orders" switch.
- Checked: as in worked example 1. Solutions: V >= 58 or V <= 28 (at stiffness 1.0). The third-order crossing of first twist stays in range for any stiffness in the slider (9,113 rpm at 0.8; 13,670 rpm at 1.2): result line "You cannot dodge every crossing. Low engine orders are usually weak; this one would be checked on test and damped."
- Extra readout (L5): the nodal diameter excited by V vanes on the 28-blade rotor: `nd = |V - round(V/28)*28|` (aliasing), e.g. 40 vanes: 12; 58 vanes: 2; 28 vanes: 0.
- Linked hero (fan mode): a "Nodal diameter" slider 0 to 9 sets a travelling wave: blade j is displaced in its first-bend shape by `a*cos(wt - 2*pi*nd*j/18)`.
- Aha: "Blade counts in an engine are not arbitrary. Each one is a negotiated truce between aerodynamics, vibration and noise."

**6 Go deeper (L5)**

- **A flutter bestiary**: subsonic/transonic stalled flutter near the stall line (often first bend, low nodal diameters), supersonic unstalled flutter at high speed, choke flutter at negative incidence, and acoustic flutter where the intake reflects the blade's own pressure waves back in destabilising phase (Vahdati & Cumpsty 2016).
- **Why the energy method works here.** Blades are hundreds of times denser than air, so the air barely changes the mode shapes and frequencies; compute the structure in vacuum, then the unsteady aerodynamics for that prescribed motion (Carta 1967). Wings are different.
- **Travelling waves and influence coefficients.** In a tuned row, aerodynamic damping varies sinusoidally with inter-blade phase angle (the "S-curve"); its Fourier coefficients are the influence of each neighbour on the reference blade.
- **Mistuning**: reduced-order models (Castanier & Pierre 2006), intentional alternate mistuning to buy flutter margin, and probabilistic amplification assessments for blisks.
- **Forced-response prediction chain**: unsteady CFD forcing (m13), modal force, damping (material + friction + aerodynamic), mistuned amplification, then a Goodman or Haigh diagram for fatigue life.
- **Open problems**: non-synchronous vibration and rotating instabilities in front stages; flutter of low-pressure-ratio, low-speed fans with short intakes; friction damper nonlinear dynamics; measurement by blade tip timing.

Read next: Srinivasan (1997), "Flutter and resonant vibration characteristics of engine blades", ASME J. Eng. Gas Turbines Power 119. Marshall & Imregun (1996), "A review of aeroelasticity methods with emphasis on turbomachinery applications", J. Fluids and Structures 10. Whitehead (1966), "Effect of mistuning on the vibration of turbomachine blades induced by wakes", J. Mech. Eng. Science 8. Carta (1967), "Coupled blade-disk-shroud flutter instabilities in turbojet engine rotors", ASME J. Eng. Power 89. AGARD-AG-298, *Manual on Aeroelasticity in Axial-Flow Turbomachines* (1987/88). Vahdati & Cumpsty (2016), "Aeroelastic instability in transonic fans", ASME J. Eng. Gas Turbines Power 138.

**7 Check yourself**

Q1 (L2). What is the key difference between forced response and flutter?
- Forced response happens only in turbines. Wrong: both occur in all blade rows.
- **Forced response needs a periodic push from outside; flutter is self-excited by the blade's own motion.** Correct.
- Flutter is always at a lower frequency. Wrong: frequency does not define it.

Q2 (L3). A rotor at 12,000 rpm runs behind 40 vanes. What frequency do the wakes excite?
- 300 Hz. Wrong: you divided the rpm by the vane count.
- **8,000 Hz.** Correct: 40 x 12,000/60.
- 480,000 Hz. Wrong: convert rpm to revolutions per second first.

Q3 (L4). A blade mode has a damping ratio of 0.005. At resonance its amplitude is about how many times the static deflection?
- 5. Wrong: far too small; that would need 10% damping.
- **100.** Correct: Q = 1/(2 x 0.005).
- 200. Wrong: that is 1/zeta; the factor of 2 matters.

Q4 (L5). Aerodynamic damping is negative for one nodal diameter and positive for all the others. The tuned rotor is...
- stable, because most are positive. Wrong: stability is not a vote.
- **unstable, unless mechanical damping outweighs it: the least stable travelling wave decides.** Correct.
- stable if the blades are identical. Wrong: identical blades are the least favourable case for flutter.

Q5 (L5). Why does mistuning help against flutter but hurt in forced response?
- It raises all natural frequencies. Wrong: it scatters them slightly.
- **It disrupts the coherent travelling wave that flutter needs, but localises resonant energy in a few blades.** Correct.
- It adds friction. Wrong: mistuning is about frequency differences, not damping.

---

### m13. Unsteady rotor-stator interaction

Level 5 PhD / research · about 14 min · builds on m10 · scene "m13"
One-line meaning: "No blade row works alone: each one flies through the wakes of the row in front and feels the row behind."
Next-up reason (end of module): "That is the whole module. Build something in the lab, or go back to the knowledge tree and pick your next branch."

**1 Hook (L1)**

Pull line: "Cycle close behind a lorry. You feel its wake before you see why."

Rowers feel the churned water of the boat in front. A fish feels the swimmer ahead. Inside an engine, the blade rows sit a finger's width apart, and every blade passes through the wake of a blade in the row ahead thousands of times a second. That beat is the whine you hear when a jet taxis past.

Think of it like: rowers feeling the wake of the boat in front.

**2 Intuition (L2)** · widget W13a in "watch" state

Three messages pass between neighbouring rows.

- **Wakes, going downstream.** Behind each blade trails a thin ribbon of slow air. The next row chops these ribbons up. For a moment, each chopped piece changes the angle at which the air meets the blade, so the blade's load flickers. Wakes fade slowly: they are still there several chords downstream.
- **Pressure fields, going both ways.** Each blade carries a pressure pattern around it, like the bow wave of a boat. Neighbours feel it, upstream as well as down. But it fades very fast with distance: at a gap of one blade spacing it is almost gone.
- **Shocks**, in transonic rows, which reach forward or back and strike the next row hard.

Consequences: noise (the blade-passing tone), vibration (m12's knocking), extra heat transfer in turbines, and changes in loss. Not always for the worse.

Surprise box, "Wait, what?": **Wakes can make a turbine better.** At cruise altitude the flow over the back of a low-pressure turbine blade is so gentle that it peels off the surface. Passing wakes trip it into turbulence, and behind each turbulent patch comes a "calmed" stretch that resists peeling. With the wakes' help, designers cut the number of blades in LP turbines by about a fifth, using "high-lift" profiles that would fail in steady flow (Hodson & Howell 2005).

**3 In the engine (L2)** · scene "m13" (wake ribbons from the upstream vanes chopped by the rotor)

- **Blade counts and noise.** A fan with B blades in front of V outlet vanes makes spinning pressure patterns. Choose V large enough (roughly more than twice B) and the loudest pattern at the blade-passing frequency cannot travel along the duct. It decays inside the engine. This is why you will count many more vanes than fan blades.
- **Gaps.** Wider gaps weaken the interaction (quieter, less vibration) but make the engine longer and heavier. Typical axial gaps are about 20 to 50% of chord in compressors; the fan-to-vane gap is much larger, for noise.
- **Clocking.** Two stator rows with the same vane count can be indexed so that the first row's wakes hit, or miss, the second row's leading edges. Stage efficiency changes by a few tenths of a percent (Huber et al. 1996).
- **Hot streaks** from the combustor's fuel nozzles are steered relative to the turbine vanes for the same reason.

**4 The maths (L5)**

Words-only summary: The beat is the blade-passing frequency. Pressure fields decay exponentially over about one blade spacing; wakes decay slowly. The pattern made by B blades meeting V vanes has m = nB - kV lobes and spins faster than the rotor by the ratio nB/m; it only carries sound away if its tip speed is supersonic. And because all this is periodic, you can compute it with a handful of Fourier harmonics instead of thousands of time steps.

Step 1. Frequencies. A stator vane behind a rotor with B blades at N rpm feels `f = n*B*N/60` (n = 1, 2, 3...). A rotor blade behind V vanes feels `n*V*N/60`.

Step 2. Decay of the pressure (potential) field with axial distance x for a row of pitch s at Mach number M:

```
amplitude is proportional to  exp(-2*pi*sqrt(1 - M^2)*x/s)          (subsonic)
```

At low Mach number: 15% remains at x = 0.3 s; 0.2% at x = 1.0 s.

Step 3. Wake decay: the centre-line velocity deficit falls roughly as (x/c)^(-1/2). Slow.

Step 4. Tyler-Sofrin modes (1962). In words: B identical blades passing V identical vanes can only make patterns with these lobe counts.

```
m = n*B - k*V          k = ..., -1, 0, 1, 2, ...
pattern rotation speed = (n*B/m) x shaft speed
propagates ("cut-on") roughly when the pattern's tip Mach number  |n*B/m|*M_tip  exceeds 1
so the blade-passing tone (n = 1, k = 1) is cut off when  V > B*(1 + M_tip)   (about 2B and a bit)
```

(The exact cut-off condition depends on hub/tip ratio and the axial Mach number; this is the standard first estimate.)

Step 5. Harmonic balance (Hall, Thomas & Clark 2002; the nonlinear harmonic idea of He & Ning 1998). In words: write the flow as a short Fourier series in time, and solve for its coefficients as a set of coupled steady problems.

```
U(x, t) = sum over k from -N to N of  U_k(x)*exp(i*k*omega*t)
cost is about (2N + 1) steady solutions, coupled through the time-derivative term
```

Step 6 (the deep one, Dean 1959). In an inviscid, adiabatic flow the stagnation enthalpy of a fluid particle changes only if the pressure at a fixed point changes in time:

```
D(h0)/Dt = (1/rho)*dp/dt (partial)
```

So a machine can only exchange work with a fluid if the flow is unsteady in the frame where you measure it. Turbomachinery is unsteady by necessity, not by accident.

Worked example (a fan with 18 blades, tip speed about 400 m/s at 3,856 rpm; 40 outlet vanes is our illustrative choice):

1. Blade-passing frequency at 100%: 18 x 3,856/60 = 1,157 Hz. On approach at about 60% speed: 694 Hz.
2. Lobes at blade-passing frequency: m = 18 - 40 = -22. The pattern spins backwards at 18/22 = 0.82 of shaft speed.
3. Tip Mach number of the rotor at 100% is about 400/340 = 1.18, so the pattern's is 0.82 x 1.18 = 0.96: cut off, just. At 60% speed: 0.58: well cut off.
4. With only 20 vanes: m = -2, pattern speed 9 x shaft speed, tip Mach number about 10: it propagates, loudly.
5. Second harmonic with 40 vanes: m = 36 - 40 = -4, spins at 9 x shaft speed: cut-on. The second harmonic usually escapes; acoustic liners in the duct are tuned for it.

**5 Try it (L2 to play, L5 to analyse)** · three widgets

Widget **W13a Wake chopper**

- Your job: "Move the rotor closer to the vanes. Watch the force on one rotor blade. Find the gap where the pressure-field part has died away."
- Picture (canvas 2D, same drawing kit as W10a in sliding-mesh mode): vane row, wakes, moving rotor row; one rotor blade highlighted; a trace of its force against time; two bars: "from wakes" and "from pressure field".
- Controls: "Gap between rows" 0.1 to 1.5 vane pitches (default 0.4); "Vanes" 20 to 60 (default 37); "Rotor blades" fixed 28; "Speed" 50 to 105%.
- Model (a cartoon with the right scalings; labelled "illustration"): pressure-field part `Fp = 0.25*exp(-2*pi*(gap - 0.1))`; wake part `Fw = 0.10*sqrt(0.4/gap)`. Force trace `F(t) = 1 + Fw*g(V*t') + Fp*cos(2*pi*V*t')` where t' is time in revolutions and g is a periodic narrow pulse (Gaussian, width 0.12 of a period, zero mean). Frequency readout `V*N/60` Hz with N = 9,550 rpm x speed.
- Checked: gap 0.1: Fp 0.25, Fw 0.20. Gap 0.4: Fp 0.038, Fw 0.10. Gap 1.0: Fp 0.0009, Fw 0.063. 37 vanes at 100%: 5,889 Hz.
- Predict first: "Double the gap. Which message fades more?" "the wake" / "the pressure field" (right).
- Aha: "Pressure fields are neighbours' business. Wakes travel."

Widget **W13b Silence the fan** (Tyler-Sofrin)

- Your job: "Choose a vane count that cuts off the blade-passing tone at full speed. Then look at what the second harmonic does."
- Controls: "Fan blades B" 12 to 30 (default 18); "Outlet vanes V" 10 to 60 (default 24); "Shaft speed" 50 to 105% (tip Mach = 1.18 x speed); "Harmonic n" 1, 2, 3.
- Output: a table (cards on phone) for k = 0, 1, 2, 3: lobes m, spin ratio nB/m, pattern tip Mach, verdict "travels down the duct" / "dies away". A ring animation shows the lowest-|m| pattern for k >= 1 as |m| lobes (drawn exactly up to 24 lobes, stylised above) rotating at the spin ratio relative to a slow rotor marker, in the right direction. A big chip: "Blade-passing tone: CUT OFF" or "LOUD".
- Checked: B 18, V 24: m = -6, ratio -3, Mach 3.54 at 100%: loud. V 40: m = -22, Mach 0.965: cut off. Threshold V > 18 x 2.18 = 39.2. n = 2, V 40: m = -4, Mach 10.6: travels.
- Aha: "More vanes than twice the blades. Now count them next time you board."

Widget **W13c A few harmonics are enough** (harmonic balance toy)

- Your job: "Rebuild the wake signal with as few harmonics as you can. Stop when the error is under 5%."
- Controls: "Wake width" w = 0.05 to 0.30 of a period (default 0.15); "Harmonics N" 1 to 8 (default 1).
- Model: target `g(t) = -d*sum over periods of exp(-((t - j)/w)^2)`, d = 0.3. Fourier series: `a0 = d*w*sqrt(pi)`, `ak = 2*d*w*sqrt(pi)*exp(-(pi*k*w)^2)`, reconstruction `-a0 - sum_{k=1..N} ak*cos(2*pi*k*t)`. Error = rms difference / rms of (g - mean).
- Visual: target (ink) and reconstruction (accent) over two periods; a bar chart of |ak|; cost chip "(2N + 1) = 7 coupled steady solutions, against a few hundred for time-stepping".
- Checked: w 0.15: a1/a2/a3/a4 relative to a1: 1, 0.514, 0.169, 0.036 (from exp(-(pi*k*0.15)^2): 0.801, 0.411, 0.136, 0.0286); error under 5% at N = 3. w 0.05 still has about 9% error at N = 8: narrow wakes are expensive.
- Aha: "Periodic flows are compressible, in the data sense. That is the whole idea of frequency-domain CFD."

**6 Go deeper (L5)**

- **Wake kinematics.** Inside the downstream passage a wake behaves as a "negative jet" (Meyer 1958): its slip velocity carries wake fluid across the passage, towards the suction side in turbines and the pressure side in compressors, where it collects. Wakes are also stretched or compressed by the passage's velocity field.
- **Wake recovery.** When a compressor rotor wake is stretched in the stator passage its velocity deficit falls reversibly, so less is lost when it finally mixes (Smith 1966; Van Zante et al. 2002). In turbines the wake is compressed and the opposite holds. A mixing plane gets both wrong.
- **Wake-induced transition** in LP turbines: turbulent strips, becalmed regions, separation-bubble suppression; the basis of high-lift and ultra-high-lift blading (Hodson & Howell 2005; Haselbach et al. 2002).
- **Shock/vane interaction** in transonic HP turbines; hot-streak migration and segregation (Kerrebrock & Mikolajczak 1970 for the analogous wake effect in compressors).
- **Computing it**: phase-lag (Erdos, Alzner & McNally 1977), time-inclining (Giles 1988), shape correction (He 1990), nonlinear harmonic (He & Ning 1998), harmonic balance (Hall, Thomas & Clark 2002); multi-row frequency sets for unequal counts; scale-resolving simulations for wake mixing and transition.
- **Acoustics**: duct mode cut-off with flow and hub/tip ratio, liner design, swept and leaned vanes to de-phase the wake arrival along the span, broadband interaction noise as the new frontier once tones are cut off.

Read next: Tyler & Sofrin (1962), "Axial flow compressor noise studies", SAE Transactions 70. Hodson & Howell (2005), "Bladerow interactions, transition, and high-lift aerofoils in low-pressure turbines", Annual Review of Fluid Mechanics 37. Hall, Thomas & Clark (2002), "Computation of unsteady nonlinear flows in cascades using a harmonic balance technique", AIAA Journal 40. He & Ning (1998), "Efficient approach for analysis of unsteady viscous flows in turbomachines", AIAA Journal 36. Smith (1966), "Wake dispersion in turbomachines", ASME J. Basic Eng. 88. Dean (1959), "On the necessity of unsteady flow in fluid machines", ASME J. Basic Eng. 81. Greitzer, Tan & Graf, *Internal Flow: Concepts and Applications* (2004), ch. 6.

**7 Check yourself**

Q1 (L2). Which disturbance from a blade row reaches furthest?
- Its pressure field. Wrong: it fades within about one blade spacing.
- **Its wakes.** Correct: they decay slowly and are carried downstream.
- Both the same. Wrong: their decay laws are completely different.

Q2 (L3). A fan has 20 blades and turns at 3,000 rpm. Blade-passing frequency?
- 150 Hz. Wrong: that is the rpm divided by the blade count.
- **1,000 Hz.** Correct: 20 x 3,000/60.
- 60,000 Hz. Wrong: convert to revolutions per second.

Q3 (L5). B = 20 blades, V = 45 vanes, first harmonic. The k = 1 pattern has...
- 65 lobes. Wrong: that is B + V, the k = -1 pattern, which spins slowly and is also cut off.
- **25 lobes, spinning backwards at 0.8 of shaft speed.** Correct: m = 20 - 45 = -25; ratio 20/25.
- 20 lobes at shaft speed. Wrong: that is the rotor's own field (k = 0).

Q4 (L5). Why is the harmonic balance method cheaper than time-accurate CFD for blade-row interaction?
- It ignores viscosity. Wrong: it solves the same RANS equations.
- **It exploits periodicity: a few harmonics, solved as coupled steady problems, replace thousands of time steps.** Correct.
- It uses coarser grids. Wrong: the grids are the same.

Q5 (L5). Passing wakes allow fewer blades in an LP turbine because...
- they cool the blades. Wrong: wakes are not coolant.
- **they trigger periodic transition, and the calmed flow behind each turbulent patch resists separation.** Correct.
- they raise the Reynolds number. Wrong: the Reynolds number is set by the mean flow.

---

## 7. Hands-on lab (`#lab`)

Opens in Focus width. Intro copy:

"Reading about compressors is like reading about swimming. Here are four things to build. Each takes 15 to 60 minutes. Solutions are hidden until you ask."

Four cards, in order: (7.1) Meanline calculator, (7.2) Map exercises, (7.3) Write your own meanline code in Python, (7.4) Run a real CFD case, plus (7.5) kitchen-table experiments and (7.6) a design brief. Each card: level chip, time, "You will need", the task, a "Show solution" disclosure (collapsed; opening it is remembered for the session only).

### 7.1 The meanline calculator (runs in the page; also embedded in m9)

**Inputs** (number fields with steppers, each with unit and allowed range; out-of-range values are clamped and the field explains why)

| Input | Default (textbook preset) | Range |
|---|---|---|
| Mass flow | 20 kg/s | 0.5 to 500 |
| Inlet total temperature | 288 K | 200 to 900 |
| Inlet total pressure | 1.01 bar | 0.1 to 50 |
| Shaft speed | 15,000 rpm | 1,000 to 100,000 |
| Mean radius (constant) | 0.1697 m | 0.02 to 1.5 |
| Axial velocity | 150 m/s | 60 to 250 |
| Number of stages | 7 | 1 to 16 |
| Mode | "I choose the loading" | or "I choose the pressure ratio" |
| Loading ψ (mode 1) | 0.332 | 0.05 to 0.7 |
| Target pressure ratio (mode 2) | 4.15 | 1.05 to 40 |
| Reaction R | 0.50 | 0 to 1 |
| No inlet guide vanes | on | on/off |
| Polytropic efficiency | 0.90 | 0.7 to 0.95 |
| Solidity | 1.2 | 0.6 to 2.0 |
| Work-done factor λ (advanced) | 1.00 | 0.8 to 1.0 |

Rules:

- Mode 2 sets equal work per stage: `psi = cp*T01*(PR^((gamma-1)/(gamma*eta_p)) - 1)/(n_stages*U^2*lambda)`.
- "No inlet guide vanes" on: stage 1 has axial inlet, `R1 = 1 - psi/2`; stage 2 uses R = 0.70 when there are 3 or more stages; the rest use R. Off: all stages use R.
- "Edit each stage" disclosure: a row of ψ and R fields per stage that override the above.
- The stator of stage i turns the flow to the inlet angle of stage i+1; the last stator turns it to axial.

**Algorithm**: exactly the tested Python in 7.3 (port it line for line to JavaScript: `stage()` and `meanline()`), with `dT0 = lambda*psi*U^2/cp`.

**Outputs**

- Summary chips: blade speed U, φ, overall pressure ratio, total temperature rise, shaft power (`mdot*cp*dT0_total`), first-stage hub/tip ratio, first-stage tip speed.
- **Stage table**, one row per stage: α1, α2, β1, β2 (deg); ΔT0 (K); T0 out (K); stage PR; p0 out (bar); blade height (mm); hub and tip radius (m); de Haller rotor and stator; DF rotor and stator; tip relative Mach.
- **Flags** per cell (colour plus icon plus tooltip text):

| Check | ok | warn | bad |
|---|---|---|---|
| de Haller | >= 0.72 | 0.68 to 0.72 | < 0.68 |
| DF | <= 0.45 | 0.45 to 0.60 | > 0.60 |
| Tip relative Mach | <= 1.2 | 1.2 to 1.4 | > 1.4 |
| Blade height | >= 15 mm | 10 to 15 mm | < 10 mm ("tip leakage will dominate") |
| Hub/tip ratio (stage 1) | 0.4 to 0.9 | 0.3 to 0.4 or > 0.9 | < 0.3 |
| Hub reaction, free vortex `1 - (1 - R)*(r_m/r_hub)^2` | >= 0.1 | 0 to 0.1 | < 0 |

- **Annulus sketch** (SVG): side view, hub and casing lines through the stage inlet radii, rotor and stator drawn as alternating tinted quadrilaterals, flagged rows outlined in the flag colour. Tapping a stage selects it.
- **Selected-stage panel**: the velocity triangle (standard colours) and the cascade drawn from the section generator.
- **Copy** buttons: "Copy table" (tab-separated text) and "Copy inputs as Python" (a ready `meanline(...)` call). Use `navigator.clipboard.writeText` inside try/catch; on failure show the text in a read-only, pre-selected textarea with the line "Press Ctrl+C or Cmd+C to copy". No downloads.
- Wide: full table. Pane: table with the angle columns collapsible. Phone: one card per stage showing PR, ΔT0, height, and the worst flag, expandable to all values; a horizontal "stage strip" of 44 px chips (1..N, coloured by worst flag) selects the card.

**Presets**

1. *Textbook 7-stage* (Saravanamuttoo et al., ch. 5; inputs as in the table above). Expected output (checked):

| St | α1 | α2 | β1 | β2 | ΔT0 | T0 out | PR | p0 out (bar) | h (mm) | r_hub | r_tip | deH R | deH S | DF R | DF S | M tip |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 | 30.6 | 60.6 | 49.9 | 23.5 | 311.5 | 1.280 | 1.293 | 113.0 | 0.1132 | 0.2262 | 0.761 | 0.885 | 0.360 | 0.242 | 1.16 |
| 2 | 13.4 | 39.6 | 57.0 | 43.5 | 23.5 | 335.0 | 1.257 | 1.626 | 95.2 | 0.1221 | 0.2173 | 0.751 | 0.895 | 0.383 | 0.180 | 1.00 |
| 3 | 30.7 | 49.8 | 49.8 | 30.7 | 23.5 | 358.5 | 1.238 | 2.013 | 83.0 | 0.1282 | 0.2112 | 0.750 | 0.750 | 0.409 | 0.409 | 0.84 |
| 4 | 30.7 | 49.8 | 49.8 | 30.7 | 23.5 | 382.0 | 1.221 | 2.459 | 71.2 | 0.1341 | 0.2053 | 0.750 | 0.750 | 0.409 | 0.409 | 0.78 |
| 5 | 30.7 | 49.8 | 49.8 | 30.7 | 23.5 | 405.5 | 1.207 | 2.968 | 61.7 | 0.1389 | 0.2005 | 0.750 | 0.750 | 0.409 | 0.409 | 0.74 |
| 6 | 30.7 | 49.8 | 49.8 | 30.7 | 23.5 | 429.0 | 1.194 | 3.544 | 53.9 | 0.1427 | 0.1967 | 0.750 | 0.750 | 0.409 | 0.409 | 0.70 |
| 7 | 30.7 | 49.8 | 49.8 | 30.7 | 23.5 | 452.5 | 1.183 | 4.192 | 47.5 | 0.1459 | 0.1935 | 0.750 | 0.645 | 0.409 | 0.673 | 0.66 |

   U = 266.6 m/s, φ = 0.563, ψ = 0.332 (0.3323), overall PR 4.15, ΔT0 164.5 K. The book's own values for comparison, shown under the table: tip radius 0.2262 m, hub 0.1131 m, mean 0.1697 m, 250 rev/s, U 266.6 m/s, total rise 164.5 K. (The book spreads the work unevenly and applies work-done factors from 0.98 down to 0.83; our equal-work version matches its overall numbers. Tell the learner to check against their own copy.)
2. *Reference 10-stage (m3)*: 40 kg/s, 288.15 K, 1.01325 bar, 9,549 rpm, mean radius 0.30 m, Vx 165 m/s, ψ 0.32, R 0.5, guide vanes present (switch off). Expected: PR 8.80; heights 124.2, 99.7, 81.7, 68.1, 57.5, 49.2, 42.6, 37.2, 32.7, 29.0 mm; stage-1 tip Mach 0.98; last stator DF 0.68.
3. *Small turbojet (7.6 design brief model answer)*: 5 kg/s, 288.15 K, 1.01325 bar, 32,500 rpm, mean radius 0.0848 m, Vx 150 m/s, 8 stages, ψ 0.34, R 0.5, no guide vanes. Expected: U 288.6 m/s, φ 0.520, PR 6.17, heights 56.4 down to 18.1 mm, stage-1 hub/tip 0.50, tip speed 385 m/s, tip Mach 1.24 (warn), repeating-stage de Haller 0.726, last stator DF 0.72 (bad), power 1.13 MW.

**Guided tasks** (the three steps of m9's Try it, plus): "Task 4: turn the guide-vane switch off and on for the textbook case. What does the first rotor gain and lose?" (Answer: with guide vanes giving R = 0.5, stage-1 β1 falls from 60.6° to 49.8° and tip Mach from 1.16 to 0.99, at the cost of an extra blade row and its weight.)

### 7.2 Map exercises

**Exercise A (L3, 15 min): plot a working line and find the surge margin.** Uses W4a in exercise mode: the working line and operating dot are hidden. For each of five speeds (60, 70, 80, 90, 100%) the learner drags a point along that speed line. A "nozzle balance" bar shows `m - K*PR/sqrt(TR)`; the point is right when the bar is centred (tolerance 0.004 in m). When all five are placed the working line is drawn through them and the learner types the surge margin at 70% and 100% (accepted within 1.5 points).

Solution (hidden): (m, PR, SM): 60%: 0.379, 3.17, 7.9%. 70%: 0.504, 4.44, 7.9%. 80%: 0.651, 6.02, 11.1%. 90%: 0.818, 7.88, 16.1%. 100%: 1.000, 10.00, 22.0%. Follow-up question: "Why is the margin thinnest at low speed?" Model answer: the front stages are pushed towards stall at low speed (m3), which lowers the surge line there; bleed or variable vanes restore it.

**Exercise B (L2 to L3, 30 min): a turbocharger and a small engine** (the knowledge tree's hands-on for m4).

Copy: "A car turbocharger is a centrifugal compressor with a published map. Match it to a 2.0 litre engine and find where it would surge."

Turbo map (illustrative, shaped like a typical 50 mm-class turbo; labelled "Illustrative map"). m = flow / 0.22 kg/s, n = speed / 150,000 rpm:

```
surge line   PRs(m) = 1 + 3.338*m^1.18
surge flow   msu(n) = 0.62*n^2.2          choke flow  mch(n) = 1.08*n^1.4
speed line   x = (m - msu)/(mch - msu):   PR = 1 + (PRs(msu(n)) - 1)*(1 - 0.28*x^3),  vertical drop at x = 1
speed lines drawn at n = 0.5, 0.6, 0.7, 0.8, 0.9, 1.0  (75,000 to 150,000 rpm)
```

Checked points: design (m 1.0, n 1.0): PR 2.60. Surge point at n = 1: m 0.62, PR 2.90. n = 0.6: surge at m 0.202, PR 1.50; choke at m 0.528, PR 1.36.

Engine model (four-stroke): `mdot = eta_v * rho_manifold * V_d * rpm/120`, `rho_manifold = PR*101325/(287*T_manifold)`. Inputs: displacement 1.0 to 4.0 L (default 2.0), volumetric efficiency 0.90, manifold temperature 320 K (intercooled), boost pressure ratio 1.0 to 3.0 (default 2.0), engine speed 1,000 to 7,000 rpm.

Task: "The target is a pressure ratio of 2.0 from 2,500 rpm upwards. Plot the engine's demand at 2,000, 2,500, 3,000, 4,000, 5,000 and 6,000 rpm on the map (the page plots each point as you enter the rpm; you predict first whether it lies left or right of the surge line). Read the surge margin at each. From what rpm is full boost safe with 10% margin?"

Solution (hidden, checked): mdot = 0.0662, 0.0827, 0.0993, 0.1324, 0.1655, 0.1986 kg/s. Surge-line PR at those flows: 1.81, 2.05, 2.31, 2.83, 3.39, 3.96. Margin: 2,000 rpm is beyond the surge line (it would surge at PR 2.0; the most boost available there is about 1.8); 2,500 rpm: 2.6% (too thin); 3,000: 15%; 4,000: 42%; above that surge is no concern and the limit becomes choke and turbo overspeed (turbo speed rises from about 117,000 to about 132,000 rpm along this line). Full boost with 10% margin from about 2,800 rpm. Model discussion: this is why engines limit boost at low rpm, and why a smaller turbo (or a variable-geometry one) is used for low-speed torque.

Safety note on the card: "This is a paper exercise. Do not modify a vehicle's boost control on the basis of it."

### 7.3 Write your own meanline code (Python)

Copy: "Thirty lines of Python are enough to size a compressor. Fill in the five gaps, run it for three stages, then for the 7-stage textbook case, and compare with the calculator above."

Two code blocks, each in a scrollable `<pre>` (JetBrains Mono 14 px, soft-wrapped off, own horizontal scroll inside the block only) with a **Copy** button. The solution block is inside a "Show worked solution" disclosure.

**Starter** (the solution below with these five lines replaced by `# TODO` comments and `...`):

1. in `stage()`: the four tangents (TODO 1: "the four tangents from phi, psi and reaction");
2. `dT0 = ...` (TODO 2: "Euler: temperature rise from psi and U");
3. `pr = ...` (TODO 3: "stage pressure ratio with polytropic efficiency");
4. `area = ...` (TODO 4: "continuity");
5. `dehaller_rotor = ...` (TODO 5: "W2/W1 from the two relative angles").

The starter's `__main__` runs a 3-stage case first: `mdot=20, T01=288, p01=1.01e5, rpm=15000, r_mean=0.1697, Vx=150, psi=[0.3323]*3, reaction=[0.834, 0.70, 0.5]`, and prints the expected answers as a comment so the learner can self-check: stage PRs 1.280, 1.257, 1.238; overall 1.99; blade heights 113.0, 95.2, 83.0 mm; rotor de Haller 0.761, 0.751, 0.750.

**Worked solution** (tested; embed verbatim):

```python
"""Meanline design of an axial compressor at constant mean radius.
Perfect gas, constant axial velocity, polytropic efficiency per stage."""
import math

CP, GAMMA, RGAS = 1005.0, 1.4, 287.0


def stage(phi, psi, reaction):
    """Flow angles (radians) from the three design numbers.
    alpha = absolute, beta = relative, measured from the axial direction.
    1 = rotor inlet, 2 = rotor outlet."""
    tan_a1 = (1 - reaction - psi / 2) / phi
    tan_a2 = (1 - reaction + psi / 2) / phi
    tan_b1 = (reaction + psi / 2) / phi
    tan_b2 = (reaction - psi / 2) / phi
    return [math.atan(t) for t in (tan_a1, tan_a2, tan_b1, tan_b2)]


def meanline(mdot, T01, p01, rpm, r_mean, Vx, psi, reaction, eta_poly, solidity=1.2):
    """psi and reaction are lists with one entry per stage. Returns a list of dicts."""
    U = 2 * math.pi * r_mean * rpm / 60
    phi = Vx / U
    T0, p0, rows = T01, p01, []
    n = len(psi)
    for i in range(n):
        a1, a2, b1, b2 = stage(phi, psi[i], reaction[i])
        # the next row's inlet angle sets how much the stator must turn the flow
        a3 = stage(phi, psi[i + 1], reaction[i + 1])[0] if i + 1 < n else 0.0

        # Euler: work = U * change in swirl = psi * U^2
        dT0 = psi[i] * U**2 / CP
        T02 = T0 + dT0
        pr = (T02 / T0) ** (eta_poly * GAMMA / (GAMMA - 1))

        # annulus at rotor inlet: static state, then continuity
        V1 = Vx / math.cos(a1)
        T1 = T0 - V1**2 / (2 * CP)
        p1 = p0 * (T1 / T0) ** (GAMMA / (GAMMA - 1))
        rho1 = p1 / (RGAS * T1)
        area = mdot / (rho1 * Vx)
        height = area / (2 * math.pi * r_mean)
        r_hub, r_tip = r_mean - height / 2, r_mean + height / 2

        # loading checks
        dehaller_rotor = math.cos(b1) / math.cos(b2)          # W2/W1
        dehaller_stator = math.cos(a2) / math.cos(a3)         # V3/V2
        df_rotor = 1 - dehaller_rotor + math.cos(b1) * (math.tan(b1) - math.tan(b2)) / (2 * solidity)
        df_stator = 1 - dehaller_stator + math.cos(a2) * (math.tan(a2) - math.tan(a3)) / (2 * solidity)

        # tip relative Mach number, free-vortex swirl (r * Vtheta = constant)
        U_tip = U * r_tip / r_mean
        Vt1_tip = Vx * math.tan(a1) * r_mean / r_tip
        T1_tip = T0 - (Vx**2 + Vt1_tip**2) / (2 * CP)
        mach_tip = math.hypot(Vx, U_tip - Vt1_tip) / math.sqrt(GAMMA * RGAS * T1_tip)

        rows.append(dict(stage=i + 1, U=U, phi=phi, psi=psi[i], R=reaction[i],
                         a1=math.degrees(a1), a2=math.degrees(a2), b1=math.degrees(b1), b2=math.degrees(b2),
                         dT0=dT0, T0_out=T02, PR=pr, p0_out=p0 * pr, area=area, height=height,
                         r_hub=r_hub, r_tip=r_tip, deH_rotor=dehaller_rotor, deH_stator=dehaller_stator,
                         DF_rotor=df_rotor, DF_stator=df_stator, M_tip_rel=mach_tip))
        T0, p0 = T02, p0 * pr
    return rows


if __name__ == "__main__":
    # Check case: the 7-stage design example in Saravanamuttoo et al., Gas Turbine Theory, ch. 5
    N = 7
    U = 2 * math.pi * 0.1697 * 250
    psi = [CP * (164.5 / N) / U**2] * N                 # equal work per stage
    reaction = [1 - psi[0] / 2, 0.70, 0.5, 0.5, 0.5, 0.5, 0.5]   # stage 1 has no inlet swirl
    rows = meanline(mdot=20.0, T01=288.0, p01=1.01e5, rpm=250 * 60, r_mean=0.1697, Vx=150.0,
                    psi=psi, reaction=reaction, eta_poly=0.90)
    print(" st   a1    a2    b1    b2   dT0   T0out   PR   p0out  height  r_hub  r_tip  deHr  deHs  DFr   DFs  Mtip")
    for r in rows:
        print(f"{r['stage']:3d} {r['a1']:5.1f} {r['a2']:5.1f} {r['b1']:5.1f} {r['b2']:5.1f} {r['dT0']:5.1f} "
              f"{r['T0_out']:6.1f} {r['PR']:5.3f} {r['p0_out']/1e5:6.3f} {r['height']*1000:6.1f} "
              f"{r['r_hub']:6.4f} {r['r_tip']:6.4f} {r['deH_rotor']:5.3f} {r['deH_stator']:5.3f} "
              f"{r['DF_rotor']:5.3f} {r['DF_stator']:5.3f} {r['M_tip_rel']:5.2f}")
    print(f"U = {rows[0]['U']:.1f} m/s, phi = {rows[0]['phi']:.3f}, psi = {psi[0]:.3f}")
    print(f"Overall pressure ratio = {rows[-1]['p0_out']/1.01e5:.2f}, total temperature rise = {rows[-1]['T0_out']-288:.1f} K")
```

Expected console output of the solution: the table in 7.1 preset 1, then "Overall pressure ratio = 4.15, total temperature rise = 164.5 K".

Extensions offered as a list (no solutions, with hints): (a) add the work-done factor; (b) add Lieblein's loss (section 0.2) and compute an efficiency instead of assuming one; (c) make the hub radius constant instead of the mean radius; (d) add an off-design mode with fixed blade angles and reproduce m3's matching chart; (e) do the same for a turbine with Soderberg's correlation.

### 7.4 Run a real CFD case: NASA Rotor 37

Copy: "Rotor 37 is the most-simulated compressor rotor in the world. Run it, plot a speed line, and compare with the published numbers. Expect to spend a weekend, and expect not to match. Working out why is the exercise."

Steps (each a short paragraph on the card):

1. Get the geometry and data: blade coordinates and design data in Reid & Moore (1978), NASA TP-1337; measurements and the blind-test comparison in AGARD-AR-355 (1998). Rotor 37 also ships as an example or test case with several codes; check each code's own licence.
2. Pick a solver (table below). Start with a steady, single-passage, rotating-frame RANS run with a tip gap of 0.356 mm.
3. Boundary conditions: inlet total pressure 101,325 Pa, total temperature 288.15 K, axial flow; outlet static pressure with radial equilibrium; 17,188.7 rpm; periodic sides; adiabatic no-slip walls; the casing stationary in the absolute frame.
4. Raise the back pressure in steps from choke until the solution will no longer converge. Record mass flow, total pressure ratio and efficiency at each step.
5. Plot against the reference markers in the page's comparison chart.
6. Do a three-grid study at one point and report a GCI (widget W10c).

**Comparison chart in the page** (SVG): x = mass flow / choke mass flow (0.90 to 1.00), y = total pressure ratio (1.8 to 2.3). Pre-drawn markers: design intent (20.19/20.93 = 0.965, 2.106) labelled "design point (Reid & Moore)"; a vertical line at 1.0 labelled "measured choke: 20.93 kg/s". A small table of 8 rows where the learner types their own (mass flow, pressure ratio, efficiency); points plot live; "Copy my results" button. The page does not embed the measured speed line (we do not reproduce the data set from memory); the card says where to find it.

"What to expect" (honest notes, shown as a list): most RANS set-ups predict the choke flow within about 1% and the pressure ratio within a few percent; efficiency is typically 1 to 2 points low or high depending on the turbulence model and tip-gap grid; the spanwise profiles near the hub are wrong unless hub leakage is modelled; the predicted stall point is unreliable.

**Open-source tooling path, with honest notes**

| Tool | What it is for | Honest note |
|---|---|---|
| MULTALL (Denton; with MEANGEN and STAGEN) | A complete open design chain: meanline, blade geometry, 3D multi-stage RANS with mixing planes | The best first step. Fortran, text-file inputs, built for speed and teaching. Mixing-length or Spalart-Allmaras turbulence. See Denton (2017), "Multall: an open source, CFD based, turbomachinery design system", ASME J. Turbomachinery 139. |
| T-Blade3 (University of Cincinnati) | Open-source parametric 3D blade geometry | Geometry only; pair it with a mesher and a solver. |
| SU2 | Open-source compressible RANS with turbomachinery features (rotating frames, mixing plane, non-reflecting boundaries) and adjoint optimisation | Turbomachinery support is real but less documented than external aerodynamics. Check the current tutorials and test cases for your version before committing. |
| OpenFOAM | General open-source CFD: rotating frames (MRF), sliding interfaces (AMI) | Its standard solvers are pressure-based and struggle with transonic rotors such as Rotor 37; density-based community solvers help. Blade meshing with the bundled tools is poor; you will need a structured mesh from elsewhere. Good for low-speed fans and pumps. |
| pyCycle on OpenMDAO (NASA) | Engine cycle and component matching | Not a blade design tool. Use it to see where a compressor map and working line come from (m4), and to feed your meanline code realistic inlet conditions. |
| Meshing | Structured multi-block grids around blades | The weak link of the open chain. Options: MULTALL's built-in grids, scripted Gmsh, or free student licences of commercial turbomachinery meshers. |
| Data | NASA Rotor 37 and Stage 37 (TP-1337, TP-1659, AGARD-AR-355), NASA Rotor 67 (TP-2879) | Read the reports, not only the numbers: the measurement uncertainties are part of the lesson. |

### 7.5 Kitchen-table experiments (L1)

Each with a "Stay safe" line.

1. **Tea-cup compressor.** Stir a cup of water hard and steady, then lift the spoon out. Measure how much higher the water stands at the wall than at the centre. For solid-body rotation, `height difference = (rim speed)^2/(2g)`. A 15 mm rise means a rim speed of about 0.54 m/s. That height is the centrifugal pressure rise of m5, in miniature. Stay safe: use cold water.
2. **Hear the blades.** Run a desk or PC fan and record it with a free spectrum-analyser app on a phone. Find the strongest peak: the blade-passing frequency. Divide by the number of blades to get revolutions per second (a 7-blade PC fan humming at 210 Hz turns at 30 rev/s, 1,800 rpm). Now part-cover the inlet with a sheet of card and watch the spectrum change as the fan is throttled towards stall. Stay safe: keep the guard on and fingers, hair and the card's edge clear of the blades.
3. **See the swirl.** Tape 5 cm threads to the outlet guard of a desk fan. They do not point straight out; they lean in the direction of rotation. Measure the angle near the hub and near the tip with a protractor. That angle is alpha2, and with the fan's rpm and diameter you can draw its velocity triangle (m1). Stay safe: guard on; tape the threads to the outside of the guard.

### 7.6 Design brief (L4, 60 min): a compressor for a small turbojet

Copy: "Design the compressor for a small jet engine: 5 kg/s of air at sea level, pressure ratio 6. Constraints: first-stage tip speed at most 400 m/s; first-stage hub/tip ratio at least 0.5; no blade shorter than 15 mm; de Haller at least 0.72 on every rotor; tip relative Mach at most 1.3. Use the calculator. Write down your stage count, rpm and mean radius, and which constraint bit first."

Model answer (hidden; preset 3 in 7.1): 8 stages at 32,500 rpm on a mean radius of 84.8 mm, ψ = 0.34, Vx = 150 m/s. PR 6.17, tip speed 385 m/s, hub/tip 0.50, last blade 18.1 mm, rotor de Haller 0.745 to 0.726, first-stage tip Mach 1.24, shaft power 1.13 MW. The one remaining red flag is the last stator (DF 0.72): leave about 15° of swirl for the combustor's pre-diffuser to accept, or add a second row. Discussion: seven stages need ψ of about 0.39 (de Haller below 0.72); more rpm breaks the tip-speed limit; a smaller radius breaks the hub/tip limit. Eight stages is the answer the constraints force.

---

## 8. Analogies table (`#analogies`, and repeated per concept as "Think of it like")

Shown as a two-column table on wide and pane, cards on phone. Tapping a row goes to the concept.

| Idea | Everyday hook | Concept |
|---|---|---|
| Relative velocity, velocity triangles | Running in the rain: it falls straight but hits you at an angle | m1 |
| Euler's work equation | Pushing a roundabout: the push only counts along the way it moves, and counts more the faster it is going | m1 |
| Blade twist | Runners in the outer lane cover more ground per lap, so they meet the rain at a different slant | m1, m8 |
| Flow coefficient, loading, reaction | Bicycle gears: a ratio tells you if your legs spin or strain, whatever the bike | m2 |
| Smith chart | A map of comfortable and uncomfortable gears | m2 |
| Diffusion limit | Pushing water uphill with your hands: gently works, greedily and it slips back past your fingers | m3 |
| Many stages | A relay team: nobody runs the whole race alone | m3 |
| Boundary-layer separation, blade stall | Honey sliding off a tilted spoon; a wing flown too slowly | m3, m4 |
| Front and back stages mismatched at low speed | A marching column where the back rows are held up: the front must slow or stumble | m3 |
| Shock compression at a fan tip | Motorway traffic meeting a jam: fast and sparse becomes slow and dense in a few metres | m3, m7 |
| Compressor map and working line | A hiking map with a marked trail, and a cliff edge drawn in red | m4 |
| Stall | Climbing a hill in too high a gear until your legs lock | m4 |
| Surge | Blowing hard into a thin straw until it coughs back | m4 |
| Greitzer's B (stored air behind the compressor) | A balloon on the end of the straw: the bigger the balloon, the bigger the cough | m4 |
| Stall hysteresis | A car stuck in mud: far easier to avoid than to get out of | m4, m11 |
| Centrifugal compression | A salad spinner; tea climbing the wall of a stirred cup | m5 |
| Slip | A dog on a turning roundabout does not quite keep up with the floor | m5 |
| Diffuser | Coasting uphill on a bicycle: speed traded for height | m5 |
| Turbine | A pinwheel in a hurricane of fire | m6 |
| Choked nozzle | A crowd at a stadium gate: past a point, pushing harder gets no more people through | m6 |
| Loss as entropy | A bucket with small holes: every gap and rough patch loses a little | m7 |
| Tip leakage | A door left ajar in winter: a small gap, a big draught | m7 |
| Mixing loss | Stirring milk into tea: easy to do, impossible to undo | m7 |
| Sweep | A knife cutting at a slant slices more easily than one pushed straight down | m8 |
| Lean and bowed vanes | Banking a road on a bend so the push goes where it is needed | m8 |
| Radial equilibrium | Water in a spun bucket presses hardest on the outside | m8 |
| Meanline before 3D | Planning a road trip on the motorway before checking side streets | m9 |
| Design ladder | An artist's sketch, then the outline, then the painting | m9 |
| CFD | A weather forecast for the inside of an engine: useful, and you still look out of the window | m10 |
| Mixing plane | Describing a striped shirt to someone as "grey" | m10 |
| Grid convergence | Zooming a photo until more pixels show nothing new | m10 |
| Stall precursors | The wobble of a coin or top before it falls | m11 |
| Modes and spikes | A slow swell on the sea against a sudden breaking wave | m11 |
| Active control | Balancing a broom on your palm: small, quick, well-timed corrections | m11 |
| Forced response, resonance | Pushing a child on a swing at the right moment; a singer and a wine glass | m12 |
| Flutter | A flag flapping in a steady breeze; a venetian blind humming in a draught | m12 |
| Campbell diagram | A train timetable drawn to check that two trains never meet on a single track | m12 |
| Mistuning | A choir slightly out of tune cannot shatter the glass, but one voice may crack | m12 |
| Wakes hitting the next row | Rowers feeling the wake of the boat in front; cycling behind a lorry | m13 |
| Pressure (potential) field | The bow wave of a boat, felt close by and gone a few lengths away | m13 |
| Cut-off modes | A voice that carries down a corridor against a whisper that dies at the door | m13 |
| Harmonic balance | Describing a tune by its few notes instead of recording every instant | m13 |

---

## 9. Acceptance tests

The builder must pass every item before hand-off, and must record results in a short BUILD-NOTES file like the knowledge tree's.

### 9.1 Checklist (manual and scripted)

**A. Boot and robustness**

- A1. No console errors or unhandled rejections on load, on every route, in both themes, at 390 x 844, 820 x 900 and 1280 x 800.
- A2. With WebGL disabled (`__TURBO_OPTS = {nogl:true}`) and with the CDN blocked, the page loads, the 2D stage runs, and every widget and the lab work.
- A3. With localStorage throwing on access, the page works; progress simply is not kept.
- A4. Only these external requests occur: three.min.js, OrbitControls.js, RoomEnvironment.js from cdn.jsdelivr.net/npm/three@0.147.0, and Google Fonts. No images, no fetch/XHR, no `alert`/`confirm`/`prompt`, no download attributes.
- A5. Hash routing: `#home`, `#m1`..`#m13`, `#lab`, `#analogies` each load directly and via navigation; back and forward work; an unknown hash shows home. The hash never contains anything but those names.
- A6. File size between 150 and 300 KB (uncompressed).
- A7. Visual alignment: at design, W1 is tangent to the rotor camber line at the leading edge and V2 to the stator's, in both the 3D and unwrapped views (screenshot check).

**B. Physics (all inside `selfTest`, tolerances in 9.2)**

- B1. Triangles close: |V - (W + U)| < 1e-9 x U for 50 random (phi, psi, R, kind) states.
- B2. Euler check: `U*(Vt_out - Vt_in)` equals `psi*U^2` (sign per kind) for the same states; reference stage 28,800 J/kg.
- B3. Reference stage numbers of section 0.3 and the off-design table of 0.4.
- B4. Turbine and Soderberg values (0.2, W2, W6a).
- B5. Shock, choking, centrifugal, fan-tip numbers.
- B6. Meanline preset 1 table; presets 2 and 3 summaries.
- B7. Map model, stage-stacking model, Moore-Greitzer behaviours, turbo map exercise.
- B8. Campbell, Tyler-Sofrin, harmonic series, y-plus, GCI numbers.

**C. Interaction**

- C1. Every widget (list in 9.3) responds to each of its controls within one frame, by pointer, touch and keyboard, and has a working Reset.
- C2. Hero: both sliders change the triangle HUD, gauge, comfort meter and insight line; stall appears below 33.3 kg/s at 100% speed (phi 0.448, Vx 134 m/s) and clears above; frame switch, view switch and mode switch work; scenes fly on part change.
- C3. First-30-seconds script: coach mark, ghost drag after 6 s idle (not under reduced motion), reveal card after the first stall, "Start lesson 1" goes to `#m1`.
- C4. Quizzes: every option of every question shows its own explanation; wrong answers can be retried; score persists.
- C5. Mark as learned, undo, Next up, progress ring, rail ticks; state survives reload; ids mirrored to `jet-tree-learned`.
- C6. Level filter and profiles: parts above the ceiling collapse to one row and can be opened individually; choice persists.
- C7. Copy buttons work or fall back to the selectable textarea.

**D. Layout, type, accessibility**

- D1. No horizontal scroll at 390 px on any route with any disclosure open (`scrollWidth <= clientWidth` on the app and on every widget frame; code blocks and the equation tiles may scroll inside themselves only).
- D2. No rendered text under 14 px anywhere, including SVG and canvas text (canvas text sizes are set from a constant >= 14 multiplied by nothing smaller than 1).
- D3. All interactive targets at least 44 x 44 px.
- D4. Both themes legible: body text contrast at least 4.5:1, large text and essential graphics at least 3:1, in light and dark; physics colours on the light sheet use the text-safe variants.
- D5. Reduced motion: no continuous animation; stage static with streaks; flights cut; games step-through; everything still usable.
- D6. Keyboard: full tab order, visible focus, Escape closes popovers and Focus width, arrow keys on sliders and the rail. Screen-reader labels on all controls; charts have a live text summary.
- D7. Chrome over the stage (top bar + sheet + deck) leaves at least 38% of the viewport area to the stage on wide and at least 30% on phone at the half snap.
- D8. Screenshots reviewed at 1280 x 800 and 390 x 844, light and dark: home first screen, m1 Intuition, m4 with the map open, m9 calculator with results, an open quiz with a wrong answer shown, the lab.

**E. Content**

- E1. All 13 concepts present, each with the seven parts in order, the analogy line, at least one "Wait, what?" box, a worked example, at least one widget with a "Your job" line, a "Read next" list and 4 or 5 quiz questions.
- E2. Copy matches section 6 (spot-check ten passages). Numbers quoted for real engines carry "about".
- E3. The analogies table has the 42 rows of section 8.

### 9.2 `window.__turbo`

```
window.__turbo = {
  version, state,                         // route, profile, level, learned[], hero {mode, n, vx, frame, view, tier, webgl}
  go(route),                              // 'home' | 'm1'..'m13' | 'lab' | 'analogies'
  setHero({mode, n, vx, frame, view}),    // for scripted screenshots
  physics: { stageKin, offDesign, soderberg, lieblein, shock, chokeFn, wiesner, meanline, mapModel, turboMap,
             stack10, mooreGreitzer, campbell, tylerSofrin, harmonicSeries, yPlus, gci },
  selfTest()                              // returns {passed, failed, skipped, results:[{name, ok, got, want, tol}]} and logs a table
}
```

`selfTest()` must include at least these checks (value, tolerance):

| # | Check | Want | Tol |
|---|---|---|---|
| 1 | stageKin(compressor, 0.55, 0.32, 0.5) alpha1, alpha2, beta1, beta2 | 31.72, 50.19, 50.19, 31.72 deg | 0.02 |
| 2 | de Haller; DF at sigma 1.2 | 0.7526; 0.4026 | 0.001 |
| 3 | Triangle closure, 50 random states | residual / U | < 1e-9 |
| 4 | Euler: U*dVt vs psi*U^2, 50 random states; reference | 28,800 J/kg | 1e-6 rel |
| 5 | Reference stage dT0; PR at eta 0.90 | 28.66 K; 1.3499 | 0.01; 0.0005 |
| 6 | Reference mass flow; power; inlet relative Mach | 38.66 kg/s; 1.113 MW; 0.783 | 0.02; 0.002; 0.002 |
| 7 | offDesign phi 0.45: psi, incidence, DF | 0.444, +7.9, 0.595 | 0.002, 0.1, 0.002 |
| 8 | offDesign phi 0.70: psi, incidence | 0.135, -11.2 | 0.002, 0.1 |
| 9 | Free vortex hub (r 0.24): beta1, beta2, R | 34.29, -2.60, 0.219 | 0.02, 0.02, 0.001 |
| 10 | Free vortex tip (r 0.36): beta1, beta2, R | 59.04, 49.76, 0.653 | 0.02, 0.02, 0.001 |
| 11 | Lieblein theta/c and omega for the reference rotor | 0.01183, 0.01891 | 1e-4 |
| 12 | Turbine (0.6, 1.73, 0.5): alpha2, alpha3, Soderberg eta | 66.27, -31.31, 0.889 | 0.02, 0.02, 0.001 |
| 13 | Soderberg at (0.6, 1.0, 0.5), (0.8, 2.0, 0.5), (0.4, 0.8, 0.5), (1.2, 2.5, 0.5) | 0.923, 0.882, 0.936, 0.866 | 0.001 |
| 14 | Zero exit swirl at psi = 2(1 - R) for R = 0, 0.3, 0.5 | alpha3 = 0 | 1e-9 |
| 15 | Zweifel s/b for rotor of #12 at Z = 0.8; blade count at r 0.33 m, b 30 mm | 0.857; 81 | 0.001; 1 |
| 16 | Normal shock M 1.3: p2/p1, p02/p01; M 1.5: p02/p01 | 1.805, 0.9794; 0.9298 | 0.0005 |
| 17 | Choke coefficient gamma 1.4; 1.333; critical PR at 1.333 | 0.04042; 0.03974; 1.852 | 2e-5; 2e-5; 0.001 |
| 18 | Choked flow, A 0.0205 m^2, 28 bar, 1,600 K | 57.0 kg/s | 0.1 |
| 19 | Wiesner Z 20, backsweep 30 deg; psi at phi2 0.3; PR at 500 m/s, eta 0.80 | 0.8857; 0.7128; 4.06 | 0.0005; 0.0005; 0.01 |
| 20 | Centrifugal exit Mach and energy split at defaults | 0.98; 53 / 12 / 36 % | 0.01; 1 |
| 21 | Fan tip speeds CFM56-7B, LEAP-1A, GE90-115B | 420.0, 399.8, 400.7 m/s | 0.2 |
| 22 | CFM56-7B fan, Vx 170: beta1 and M_rel at hub (0.30), 0.65, tip | 36.5/0.64, 58.1/0.97, 68.0/1.37 | 0.1 / 0.01 |
| 23 | Fan FPR 1.65, eta 0.90: dT0; swirl needed at tip | 49.2 K; 117.8 m/s | 0.1; 0.3 |
| 24 | Meanline preset 1: U, psi, overall PR, total dT0 | 266.6, 0.3323, 4.15, 164.5 | 0.1, 0.0005, 0.01, 0.1 |
| 25 | Meanline preset 1 stage 1: r_tip, r_hub, PR, M_tip, DF rotor | 0.2262, 0.1132, 1.280, 1.16, 0.360 | 0.0002, 0.0002, 0.001, 0.01, 0.002 |
| 26 | Meanline preset 1 stage 7: height, PR, DF stator | 47.5 mm, 1.183, 0.673 | 0.1, 0.001, 0.002 |
| 27 | Meanline preset 2: PR; heights first and last | 8.80; 124.2, 29.0 mm | 0.01; 0.1 |
| 28 | Meanline preset 3: PR; last height; M_tip stage 1; power | 6.17; 18.1 mm; 1.24; 1.13 MW | 0.01; 0.1; 0.01; 0.01 |
| 29 | Map: design operating point; SM at n = 1.0, 0.9, 0.8, 0.7, 0.6 | (1.000, 10.00); 22.0, 16.1, 11.1, 7.9, 7.9 % | 0.002, 0.02; 0.2 |
| 30 | Map with bleed: SM at 0.7 and 1.0; with tau 1.15: 0.7 surges, SM at 1.0 | 18.4, 34.0 %; surge; 11.6 % | 0.3 |
| 31 | stack10 design: PR, exit T0 | 8.80, 574.7 K | 0.01, 0.2 |
| 32 | stack10 n = 0.7: incidence stage 1, stage 10; PR; flow | +15.4, -7.3; 4.07; 20.7 kg/s | 0.2; 0.03; 0.1 |
| 33 | stack10 n = 0.7, VSV 1, bleed 0.15: incidence stage 1, stage 4 | +4.1, +1.7 | 0.3 |
| 34 | Moore-Greitzer B 0.2: settle at gamma_T 0.66 then 0.58 (2,000 xi each) | Phi 0.367, Psi 0.400, J 3.13 | 0.005, 0.005, 0.05 |
| 35 | Moore-Greitzer hysteresis: then gamma_T 0.62 stays stalled; 0.66 recovers | J > 2; J < 0.01 | |
| 36 | Moore-Greitzer B 1.5, gamma_T 0.50: limit cycle | min Phi < -0.15, max Phi > 0.7, period 34 to 42 rev | |
| 37 | Moore-Greitzer with k 0.25, B 0.2, gamma_T 0.55 | Psi 0.622, J 0.29 | 0.005, 0.02 |
| 38 | Turbo map: design PR; SM at 2,500 and 3,000 rpm; rpm for 10% | 2.60; 2.6, 15.3 %; 2,793 | 0.01; 0.3; 15 |
| 39 | Campbell: 2EO x 1F; 3EO x 1T; 40 vanes x plate mode; 1F at 15,000 rpm | 7,281; 11,391; 11,700 rpm; 380.7 Hz | 5; 5; 1; 0.2 |
| 40 | Tyler-Sofrin B 18, V 40, n 1: m, pattern tip Mach at 100%; threshold V | -22, 0.965; 39.2 | 0.002; 0.1 |
| 41 | Harmonic series w 0.15: a2/a1, a3/a1; rms error at N = 3 | 0.513, 0.169; 3.2 % | 0.002; 0.3 |
| 42 | y-plus example (nu 1.5e-5, 300 m/s, 50 mm): y for y+ 1 | 1.18 micrometres | 0.02 |
| 43 | GCI example: p, extrapolated, GCI | 1.415, 0.8738, 0.26 % | 0.005, 0.0002, 0.01 |
| 44 | Greitzer B for the rig example at 100 and 300 m/s | 0.465, 1.395 | 0.002 |
| 45 | Loss budget defaults: four decrements and eta; worn engine eta | 0.0436, 0.0302, 0.0200, 0; 0.906; 0.864 | 0.0005; 0.001 |
| 46 | W13a: Fp and Fw at gap 0.4 and 1.0 | 0.038, 0.100; 0.0009, 0.063 | 0.001 |
| 47 | DOM: 13 concepts x 7 parts; each concept >= 4 quiz questions; every option has an explanation | true | |
| 48 | DOM: no element with computed font-size < 14 px that contains text (skipped without a layout engine) | 0 offenders | |
| 49 | DOM: app and every `.widget` have scrollWidth <= clientWidth (skipped without layout) | 0 offenders | |
| 50 | DOM: every button, link, input and summary is at least 44 x 44 px (skipped without layout) | 0 offenders | |
| 51 | Routes: all 16 route names resolve; unknown falls back to home | true | |
| 52 | Storage: with a throwing localStorage stub, `go('m1')` and mark-learned do not throw | true | |
| 53 | Hero: at n 1.0, Vx 125 the state is stalled (DF 0.662); at Vx 140 (DF 0.562) and 165 it is not; stall boundary Vx; gauge PR at design | true; 134.3 m/s; 1.350 | 0.3; 0.002 |
| 54 | 3D only: blade counts 28 / 37 / 37; triangle count under 120k; draw calls under 60 (skipped in 2D) | true | |

### 9.3 Widget inventory (for C1)

Flight deck; W1a Rain runner; W1b Close the triangle; W1c Fan blade; W2 Stage shaper; W3a Diffusion; W3b Ten stages; W3c Shock; W4a Map (explore and exercise modes); W4b Stall or surge; W5 Impeller; W6a Turbine power; W6b Stadium gate; W7a Loss budget; W8a Twist; hero blade lab; meanline calculator; W10a Interfaces; W10b y-plus; W10c GCI; W11a Catch the stall; W11b Soften the fall; W12a Campbell; W12b Swing and flag; W13a Wake chopper; W13b Tyler-Sofrin; W13c Harmonics; turbo map exercise; Rotor 37 comparison chart.

### 9.4 Build notes for the engineer

- **Code shape.** One inline script. Suggested order: constants and physics (pure functions, no DOM; this is what `__turbo.physics` exposes); content (one array of 13 concept objects with the copy of section 6 as template strings); UI kit (slider, chip, chart axes, quiz, predict-first, disclosure); widgets (each a factory `(root, api) => {update, destroy}`); router and sheet; 2D stage; 3D stage; self-test. Widgets are created lazily when their part scrolls into view and paused when out of view.
- **Size budget** (rough): CSS 25 KB, content 95 KB, physics 15 KB, widgets 80 KB, stages 45 KB, shell and tests 25 KB.
- **One simulation clock.** A single `requestAnimationFrame` loop ticks the visible stage and any visible animated widget; nothing animates off screen.
- **Shared drawing kit** for cascades (W2, W3a, W6a, W10a, W13a, 2D stage) built on the section generator, so every cascade in the module looks the same.
- **Honesty labels.** Every teaching model carries the small caption given in its spec ("Illustrative map", "A teaching budget", "illustration"). Do not remove them.
- **Out of scope**: sound, user accounts, server calls, saving designs beyond localStorage, post-processing bloom.
