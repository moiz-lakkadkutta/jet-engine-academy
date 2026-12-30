# Module B design spec: "Fire in a hurricane"

Combustion, fuels & emissions (key **B**, concepts b1 to b14). Build target: `modules/06-combustion-fuels-emissions/index.html` (one self-contained page), plus `models/`, `exercises/`, `assets/`.

This spec is written for a builder who has not seen any other brief. Read the root `README.md` style guide and quality gate first; where this spec and the README disagree, the README wins. Sections 1 to 9 are the build. Section 10 is the acceptance checklist. Section 11 is a reviewer's critique of this spec and the changes it forced; those changes are already folded into sections 1 to 10, so build from those.

Conventions used below: "about" marks a typical value, not an exact one. φ (phi) is the equivalence ratio: actual fuel-air ratio divided by the chemically perfect one. FAR is fuel-air ratio by mass. T3 and P3 are the air temperature and pressure entering the combustor, T4 the gas temperature leaving it.

---

## 1. The experience in one idea

**You are the flame keeper.** The whole module is one living annular combustor, filling the screen, and one job: keep a flame alight, clean and quiet in a wind that should blow it out. Every concept is a different way the flame can die or misbehave (starved, drowned, blown off, too hot, too dirty, frozen fuel, singing itself to pieces) and the learner fixes each one with their own hands on the real hardware.

Three things make it stick:

1. **One combustor, fourteen lenses.** The 3D combustor never leaves. Each concept flies the camera to the place where that idea lives (the injector tip for sprays, the liner holes for architecture, the exit for emissions, the whole ring for thermoacoustics) and switches on the layer that shows it (spray, streamlines, temperature slice, emission particles, pressure wave).
2. **One flame state.** A single state object (throttle, T3, P3, φ, air split) drives the 3D flame, the "flame vitals" rail and every chart. Slide the throttle in one lesson and the flame, the NOx number and the temperature slice all move together. The learner feels cause and effect across concepts.
3. **Break it to understand it.** Every concept has a way to make the combustor fail on purpose and a "twist" (one counter-intuitive fact) that the learner predicts before seeing. Prediction first, reveal second.

The flame runs about 2,000 times slower than real life. A label on the stage always says so: "Slowed 2,000×. Real time through the combustor: about 5 ms."

### 1.1 The opening 30 seconds (teaches one real idea before any scrolling)

Idea taught: **a flame crawls at about 1 m/s but the air arrives at about 100 m/s, so a combustor works by slowing the air and making hot gas circle back to relight the fresh mixture.**

| Time | Stage | Words on screen (30 px, centre-bottom, as the tree's intro line) |
|---|---|---|
| 0 to 3 s | Dark combustor, cutaway facing us, no flame. Blue air streaks tear through, left to right. A speed tag on the streaks: "about 100 m/s". | "This air is moving at 360 km/h." |
| 3 to 7 s | A spark at the dome. A small flame appears, is stretched downstream and vanishes out of the exit. A second tag appears on the flame: "flame speed about 1 m/s". | "A kerosene flame can only walk at about 1 m/s. It gets blown away." |
| 7 s | Everything pauses. One prompt card with one button. | "So how do you keep a candle lit in a hurricane?" Button: **Shelter the flame** |
| on tap (about 8 to 16 s) | The swirler vanes light up orange and start to turn the flow. Streamlines open into a cone and a doughnut of gas curls back toward the injector (the recirculation zone, drawn as glowing loops). The spark fires again; this time the flame catches, sits in the doughnut and glows steady. Liner holes then feed blue jets in further down. | "Spin the air. It opens like a whirlpool and pulls hot gas back to the start. The flame now relights itself, thousands of times a second." |
| 16 to 24 s | Camera pulls back to the home pose. Vitals rail fades in showing the temperature climbing from 630 °C to about 2,400 °C in the flame and back down to 1,600 °C at the exit. | "That is the whole trick. The rest of this module is how to do it cleanly, at 40 atmospheres, without melting anything." |
| 24 s on | Home card appears with one filled button. | **Start here: what burning really is** (b1) |

Rules: the prompt at 7 s waits for the learner (auto-continues after 6 s so nobody is stuck). "Skip intro" link is visible from 0 s. On return visits the intro is skipped (`jet-mod-B-state.introSeen`) and the home card shows "Continue: <next concept>". Under reduced motion the intro is three still frames with the same three sentences and a "Next" button, and the swirl loops are drawn as static arrows. In the 2D fallback the same three beats play on the SVG section.

---

## 2. The reference engine and the numbers used everywhere

All worked examples use one engine, the same generic large twin-aisle turbofan as the knowledge tree's tour (38 to 40× pressure ratio, 1,600 °C turbine entry, 18 fuel nozzles, about 3 L/s of fuel at take-off). Call it "our engine". Every value is "about".

| Point | Thrust | T3 | P3 | Air through combustor | FAR | Fuel | T4 |
|---|---|---|---|---|---|---|---|
| Take-off | 100 % | 899.6 K (626 °C) | 40.4 bar | 84.8 kg/s | 0.0304 | 2.58 kg/s | 1,873 K (1,600 °C) |
| Climb | 85 % | 860 K | 34 bar | 75 kg/s | 0.027 | 2.0 kg/s | 1,770 K |
| Cruise, 35,000 ft, Mach 0.85 | | 734 K | 11.7 bar | 27.5 kg/s | 0.0224 | 0.615 kg/s | 1,500 K |
| Approach | 30 % | 650 K | 13 bar | 35 kg/s | 0.014 | 0.50 kg/s | 1,170 K |
| Ground idle | 7 % | 500 K | 4.5 bar | 15 kg/s | 0.011 | 0.17 kg/s | 930 K |
| Windmill relight, 30,000 ft | 0 | 270 K | 0.45 bar | 2.5 kg/s | (set by learner) | | |

The four thrust percentages and their times (0.7, 2.2, 4.0 and 26 minutes) are the ICAO landing and take-off (LTO) cycle used for emissions certification (ICAO Annex 16 Vol. II).

Derived numbers the copy uses (show the arithmetic in the relevant maths section):

- **Fuel.** Kerosene modelled as C12H23, molar mass 167.3 g/mol. Burning it completely: C12H23 + 17.75 (O2 + 3.76 N2) → 12 CO2 + 11.5 H2O + 66.74 N2. Stoichiometric FAR = 167.3 / (17.75 × 4.76 × 28.96) = **0.0684** (air-fuel ratio 14.6). 1 kg of fuel makes **3.16 kg CO2** and **1.24 kg water**. Lower heating value **43.1 MJ/kg** typical (specification minimum 42.8). Density about 800 kg/m³ (specification 775 to 840 at 15 °C), so about 34.5 MJ per litre.
- **Overall mixture.** Take-off FAR 0.0304 is φ ≈ 0.44. The engine carries about 2.25 times the air the fuel needs. T4 follows from a simple energy balance, ΔT ≈ FAR × LHV / ((1 + FAR) × cp) with a mean cp of about 1,300 J/kg/K: 0.0304 × 43.1 MJ / (1.0304 × 1,300) ≈ 980 K, so 900 + 980 ≈ 1,880 K. Take-off and cruise are the course's reference engine (`kit/reference`); idle, approach and climb are assumptions of this page, built from the same balance.
- **Power.** 2.58 kg/s × 43.1 MJ/kg ≈ **111 MW**, released in a ring of about **70 litres** (about a car's fuel tank). That is about 1.6 GW per cubic metre, thousands of times denser than a power-station boiler.
- **Speeds.** Compressor exit about 160 m/s (Mach 0.27 at 900 K). Jets through the swirler and liner holes: pressure drop across the liner is about 3 % of P3 = 1.2 bar, air density 15.5 kg/m³, so U = √(2ΔP/ρ) ≈ **124 m/s** (about 450 km/h). Bulk flow inside the liner 15 to 40 m/s. Laminar flame speed of kerosene-air: about 0.4 m/s at room conditions, about 1 m/s at take-off conditions. A category 5 hurricane starts at 70 m/s.
- **Time.** Gas in the liner: density about 7 kg/m³ (40 bar, 2,000 K), mass about 0.5 kg, through-flow 84.8 kg/s, so residence time ≈ **5 to 6 ms**.
- **Pressure loss.** About 5 % of P3 in total (about 1.5 % diffuser, about 3 % liner). Combustion efficiency above 99.9 % at take-off, above 99 % at idle.
- **Flame temperature** (NASA CEA, Jet A as a liquid at 25 °C, C12H23, heat of formation −303.4 kJ/mol, no nitrogen oxides; `sources/cea66.py`). Checkpoints the embedded table, made with Cantera, must reproduce to ±5 K:

| φ | 300 K, 1 bar | 500 K, 4 bar | 750 K, 13 bar | 900 K, 1 bar | 900 K, 40 bar | 900 K, 40 bar, no dissociation |
|---|---|---|---|---|---|---|
| 0.3 | 1,081 | 1,245 | 1,454 | 1,582 | 1,582 | 1,583 |
| 0.4 | 1,302 | 1,459 | 1,659 | 1,782 | 1,783 | 1,784 |
| 0.5 | 1,510 | 1,660 | 1,853 | 1,967 | 1,973 | 1,976 |
| 0.6 | 1,705 | 1,850 | 2,035 | 2,134 | 2,151 | 2,158 |
| 0.8 | 2,053 | 2,186 | 2,353 | 2,383 | 2,462 | 2,498 |
| 1.0 | 2,277 | 2,403 | 2,553 | 2,509 | 2,662 | 2,810 |
| 1.05 | 2,289 | 2,415 | 2,566 | 2,522 | 2,675 | |
| 1.1 | 2,276 | 2,402 | 2,557 | 2,527 | 2,664 | |
| 1.2 | 2,208 | 2,335 | 2,494 | 2,513 | 2,599 | |
| 1.4 | 2,048 | 2,173 | 2,332 | 2,403 | 2,433 | |
| 1.6 | 1,895 | 2,017 | 2,174 | 2,259 | 2,272 | |
| 2.0 | 1,614 | 1,731 | 1,882 | 1,974 | 1,977 | |

("No dissociation" means products limited to CO2, H2O, O2, N2. At φ = 1, 900 K: 2,810 K with no dissociation, 2,662 K at 40 bar, 2,509 K at 1 bar. Pressure wins back about 150 K.)

- **Ignition delay** (Cantera 3.2, n-dodecane vapour, mechanism `nDodecane_Reitz.yaml`, phase `nDodecane_IG`, constant pressure, φ = 1, time to a 400 K rise, in ms). Note the flat "negative temperature coefficient" shelf between about 800 and 1,000 K.

| T (K) | 650 | 700 | 750 | 800 | 850 | 900 | 950 | 1,000 | 1,100 | 1,200 | 1,300 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 bar | 376 | 355 | 333 | 303 | 235 | 94 | 31 | 10 | 1.5 | 0.41 | 0.17 |
| 10 bar | 26 | 9.0 | 5.8 | 5.0 | 4.4 | 4.6 | 3.8 | 1.9 | 0.39 | 0.098 | 0.033 |
| 20 bar | 16 | 4.4 | 2.2 | 1.7 | 1.5 | 1.4 | 1.5 | 1.0 | 0.24 | 0.066 | 0.022 |
| 40 bar | 10 | 2.4 | 0.96 | 0.63 | 0.52 | **0.46** | 0.50 | 0.48 | 0.15 | 0.043 | 0.015 |

At take-off inlet conditions (900 K, 40 bar) a fuel-air mixture lights itself in about half a millisecond. At φ = 0.5, 40 bar, 900 K: about 1.0 ms.

- **Thermal NOx rate.** Classic Zeldovich estimate: d[NO]/dt = 6×10¹⁶ T^−0.5 exp(−69,090/T) [O2]^0.5 [N2] (mol/cm³/s, equilibrium O2 and N2; Bowman 1975, Heywood 1988). Checked for this spec against GRI-Mech 3.0 in Cantera (hot products at 40 bar, NO started at zero): it agrees within about a factor of 2 (GRI is higher).

| Products of | T (K) | NO after 1 ms (GRI-Mech) | Equilibrium NO |
|---|---|---|---|
| φ = 0.6, 900 K, 40 bar | 2,136 | about 73 ppm | 6,500 ppm |
| φ = 0.7 | 2,299 | about 520 ppm | 7,900 ppm |
| φ = 0.9 | 2,569 | about 4,400 ppm | 7,500 ppm |
| φ = 1.0 | 2,648 | about 4,000 ppm | 5,000 ppm |

A 430 K rise (φ 0.6 to 0.9) multiplies the initial rate per mole of gas nearly 90 times (accepted range 70 to 120, `sources/no-range.md`). By the formula the rate doubles about every 50 K near 2,200 K (d ln(rate)/dT = 69,090/T²).

- **Emission index conversion.** EI (g NO2 per kg fuel) = X_NO × (46/28.9) × (1 + FAR)/FAR × 1,000. Example: 580 ppm at the exit with FAR 0.0304 gives about 31 g/kg.

Sources for this section: Lefebvre & Ballal, *Gas Turbine Combustion*, 3rd ed. (2010), chs. 1 to 5 and 9; ASTM D1655 and Def Stan 91-091 (fuel properties); ICAO Annex 16 Vol. II and the ICAO Aircraft Engine Emissions Databank (LTO cycle, typical emission indices); Cantera runs noted above (regenerate with `assets/precompute_tables.py`, section 8.1).

---

## 3. Information architecture and navigation

### 3.1 Views (one page, hash routed, never `?query`)

| Hash | View |
|---|---|
| (none) or `#home` | Home: stage plus home card. First visit plays the intro. |
| `#path` | The path: all 14 concepts as a step-by-step list in four legs (the "tell me what to do next" way in). |
| `#map` | The map: the same 14 as pins on the combustor (the explorer's way in). Wide and pane only; on phone `#map` shows the path list with a "See it on the engine" button per row. |
| `#b1` … `#b14` | A concept, at its last-read part. |
| `#b8-hook`, `-intuition`, `-engine`, `-maths`, `-try`, `-deeper`, `-check` | A concept at a named part. |
| `#lab` | Free play: the combustor with every control and layer unlocked, no lesson. |
| `#practice` | Exercises, kitchen experiments and capstone (section 7), with download links to `exercises/`. |
| `#analogies` | The everyday analogy table (section 6). |

Debug switches follow the tree's pattern and may be appended with `&`: `nogl`, `proof`, `rm`, `nointro`, `tier=low|medium|high`, `theme=light|dark`, `debug`, `prof=new|student|research`. Example: `#b8-try&theme=light&nogl`. Also honour `window.__MOD_OPTS`.

Links out: "Knowledge tree" goes to `../../knowledge-tree/index.html#module-B`. Prerequisite and unlock chips that point outside this module go to `../../knowledge-tree/index.html#concept-<id>` (ids: f1, t1, a2, f4, t6, i8, t7 in; i5, h7, n1, n6, n8, n9 out).

### 3.2 Study order and legs

Order is the README table order (level, then prerequisites). Never show more than 14 items; legs keep each visible group at 6 or fewer.

| Leg | Level | Concepts (in order) | Leg title |
|---|---|---|---|
| 1 | Beginner, Intermediate | b1, b2, b3, b12 | "What fire is, and the machine that holds it" |
| 2 | Advanced | b4, b5, b6, b7, b8, b13 | "How flames live, die and pollute" |
| 3 | Graduate | b9, b14 | "Designing for the sky" |
| 4 | PhD / research | b10, b11 | "The frontier" |

Links each concept shows ("Builds on" above the title, "Unlocks" in the nudge):

| Id | Builds on | Unlocks | Time | Pin on the map (where the idea lives) |
|---|---|---|---|---|
| b1 | f1 | b2, b12, n1 | 20 min | the flame at the centre injector |
| b2 | b1, t1 | b4, n8 | 25 min | hottest point of the primary zone |
| b3 | a2 | i5, h7 | 30 min | the liner, mid-length |
| b12 | b1 | b13 | 25 min | fuel manifold |
| b4 | b2, f4 | b5, b8 | 30 min | just downstream of the swirler |
| b5 | b4, t6 | b7, b9, b11, n9 | 30 min | flame front, primary zone |
| b6 | t6 | b7 | 30 min | injector tip |
| b7 | b5, b6 | | 35 min | igniter |
| b8 | b4 | b9, b14 | 35 min | combustor exit |
| b13 | b12 | | 25 min | pigtail fuel pipe |
| b9 | b8, b5 | b10, n6 | 40 min | quench and dilution holes |
| b14 | b8 | | 30 min | downstream of the guide vanes |
| b10 | b9, i8 | | 40 min | the whole ring (a ring icon at the casing) |
| b11 | b5, t7 | | 40 min | a flame wrinkle at the edge of the flame |

On the map, pins outside the current level filter are hollow; at most six pins carry a text label at once (the current leg), the rest show their label on hover, focus or tap.

### 3.3 Progress, profile and storage

The tree stores learned concepts as a JSON array of ids in `localStorage['jet-tree-learned']` and the profile in `jet-tree-prof` (`new`, `student`, `research`; open levels 0–2, 2–4, 3–5). The module **shares both keys** so a tick here shows in the tree and the reverse.

- `jet-tree-learned`: read on load, on `storage` events and on `visibilitychange`. To tick or untick, read the array, add or remove the b-id, write it back. Never drop ids that belong to other modules.
- `jet-mod-B-learned`: a mirror holding only b-ids. On load take the union of both keys and write it to both. (Some browsers isolate `file://` pages from each other; the mirror keeps progress alive there.)
- `jet-tree-prof`: read and write as is.
- `jet-mod-B-state`: JSON `{introSeen, last: 'b5', part: {b5: 'try'}, quiz: {b5: [1,1,0,1]}, predict: {b5: 2}, lab: {...}, levels: [1,2], motion: true, sound: false}`.
- `jet-theme`: `light`, `dark` or absent (follow the system). The tree has no theme key today; this name is proposed for all modules (open item in section 12).
- All storage access is wrapped in try/catch with an in-memory fallback.

A concept becomes "learned" when the learner taps **Mark as learned**, or automatically when they finish its Check part with at least two thirds right (with an "Undo" link). After every tick, a nudge card appears: what they can now do in one sentence, then one filled button "Next: <name>" and one text link "Go deeper: <exercise or reference>".

**Next-up rule.** The first unlearned concept in study order whose level is inside the profile's range; if none, the first unlearned at any level; if all 14 are learned, "Capstone: design a combustor". The home card, the path list and every concept footer use the same rule.

### 3.4 "Start here / Next / Go deeper" everywhere

- Home: one filled button (Start here, or Continue). Two text links: "See the path" and "Explore freely".
- Every part of every concept: a pinned footer with **Back** (text) and **Next: <what comes next>** (filled; always names its target, for example "Next: try it yourself"). The last part's button is "Next: <next concept name>".
- Every concept header: chips for "Builds on" and "Unlocks", level badge, tick.
- Every Try it: a "Go deeper" link to the matching notebook.
- Empty states (search with no match, WebGL off) always offer one obvious action.

### 3.5 Level filter and search

- Level chips (Beginner, Intermediate, Advanced, Graduate, PhD / research), multi-select, in the path view and the map. Default from profile. Hidden concepts collapse into one row: "Show 8 more advanced ideas".
- Inside a concept, each part carries a level badge. For `new`: The maths shows its "in words" layer and folds the derivation under "Show the derivation"; Go deeper is folded. For `research`: everything open.
- Search (top bar, `/` to focus): matches concept names, summaries, analogies, part names (swirler, liner, igniter), glossary terms and common misspellings (Levenshtein distance up to 2). No match: "Nothing for 'xyz'. Try 'flame', 'NOx' or 'fuel', or see the path."

### 3.6 Layouts

Three layouts by app width: `phone` < 700, `pane` 700 to 1099, `wide` ≥ 1100. All text 14 px or larger everywhere, including chart ticks and 3D labels.

**Wide (reference 1280 × 800).**
```
┌──────────────────────────────────────────────────────────────────────────┐
│ ← Knowledge tree   Fire in a hurricane · 5/14     Path Map Lab Practice  │ 56 px top bar
│                                                   🔍  theme  profile     │
├───────────────┬──────────────────────────────────┬───────────────────────┤
│ LESSON CARD   │                                  │ BENCH (when a part    │
│ 440 px, glass │      3D combustor, safe rect     │ has an interactive)   │
│ part tabs     │      ≥ 380 px wide               │ 400–460 px sheet      │
│ body scrolls  │      labels + leader lines       │ chart + controls      │
│ footer pinned │                                  │ else: slim vitals     │
├───────────────┴──────────────────────────────────┴───────────────────────┤
│ FLAME VITALS RAIL: Compressor · Diffuser · Dome · Primary · Quench ·     │ 92 px
│ Dilution · Turbine, with temperature, φ and speed curves; throttle lever │
└──────────────────────────────────────────────────────────────────────────┘
```
- The stage is full-bleed behind everything. Lesson card and bench float over it on scrims, as the tree's caption column does. The camera is fitted to the free rectangle with `setViewOffset`.
- The bench is a "sheet" surface (paper in light theme, graphite in dark) because charts need a calm background. It slides in only when the current part has a chart. It can be dragged wider (up to 60 % of the width) and has a "Full screen" button for the chart.
- **Explore toggle** (button and key `H`): hides lesson and bench; the combustor fills the screen with only the rail and stage controls. This is the fully immersive state and is one tap away at all times.
- Stage controls (bottom right above the rail, icon buttons with 14 px labels on hover and focus): Explode, Slice, Layers (Air paths, Spray, Flame, Temperature, Emissions, Sound wave), Heat view, Play/Pause, Reset view. Throttle lever with five detents lives at the right end of the rail.

**Pane (reference 820 × 900).** Stage on top, 46 % of height. Below it a bottom band with two columns: lesson (left) and bench (right). Rail between stage and band, 76 px. Stage controls collapse into a "Controls" popover.

**Phone (reference 390 × 844).**
- Top bar 52 px: back to tree (icon), title, progress "5/14", menu.
- Stage: sticky at the top, 40 % of height; shrinks to 28 % when the learner is working a chart so both stay visible. Pinch and drag orbit inside the stage only; vertical swipes that start on the sheet scroll the sheet.
- Bottom sheet: lesson. Part tabs are a horizontally scrolling chip row, current chip centred. Interactives sit inline in the sheet, full width, with controls stacked under the chart. Sliders are native range inputs with 44 px touch targets.
- Rail: a compact 56 px strip (station dots and the temperature curve only) between stage and sheet; tap to expand to full labels.
- Footer: Back and Next pinned above the safe-area inset.
- Explore toggle makes the stage full screen with a small "Back to lesson" pill.

**Limits to test.** In lesson mode the stage keeps at least 34 % of the viewport unobscured on wide, 30 % on pane and 28 % on phone. In explore mode chrome covers at most 20 %. No two labels overlap; when 3D labels would collide the lower-priority one hides. At viewport heights under 700 px on wide, the rail drops to 64 px and the lesson card tightens its spacing.

### 3.7 Visual language (copy these tokens from the tree page)

- Stage `#0c0f14` with the tree's radial glow (`#262d38` → `#161a21` → `#0c0f14`). Ink on stage `#f4f1ea` (secondary `#f4f1eab8`, tertiary `#f4f1ea80`, hairline `#f4f1ea29`).
- One accent `#ff4f00` (hover `#ff6a26`; accent text on dark `#ff7a3d`, on paper `#b93a00`; text on accent `#1a0b03`). Accent means "selected or the thing to press". Never use it for hot gas.
- Sheets: light `--sheet #f7f5f0`, surface `#fff`, tile `#efebe3`, ink `#16181d`, secondary `#555b66`, line `#e4e0d8`. Dark `--sheet #14171c`, surface `#1c2027`, tile `#242932`, ink `#f4f1ea`, secondary `#a9aeb8`, line `#2b3038`. The stage stays dark in both themes (it is a window onto a fire); theme changes the sheets, bench and cards. In light theme the lesson card over the stage is a paper card, not glass.
- Fonts: Inter Tight 400/500/600 for UI and body (16/24 body, 14/20 small), Instrument Serif for concept titles (40 px wide, 30 px phone) and "twist" headings (italic), JetBrains Mono 500 for numbers, units and labels on the model. Google Fonts link identical to the tree's.
- Motion: `cubic-bezier(.16,1,.3,1)` for entrances, 150/250/420 ms. Camera flights 900 to 1,400 ms ease in-out. Nothing loops in the reader's peripheral vision except the flame itself.
- **Shared colour language.** Cold air blue `#3f9cff`. Hot gas uses one temperature ramp everywhere (3D flame, slices, charts, rail): 300 K `#3f9cff` → 900 K `#8fb8e8` → 1,300 K `#ffd9a0` → 1,700 K `#ffb14a` → 2,100 K `#ff7a2e` → 2,500 K `#ff3b1f` → 2,800 K `#fff1e0` (white-hot core). Metal warm greys (`#6e6a66` nickel, `#8a857f` casing, `#3a2a22` liner). Liquid fuel: pale straw `#e9d58a`.
- **Emission marks** (only visible in the Emissions layer; each has a shape as well as a colour so it never relies on colour alone, and is labelled directly): NOx violet `#c77dff` diamonds; CO teal `#4fd1b5` rings; unburned fuel (UHC) straw `#e9d58a` drops; soot `#2a2622` dots with a warm rim. Chart series use the same four.
- Equations: no external maths library. Use MathML Core (`<math>`) with a styled HTML fallback class `.eq` (fractions as inline-flex columns). Each equation sits in a tile with its "in words" sentence above it and a "what each symbol means" list below.

### 3.8 Reusable lesson components

| Component | What it is |
|---|---|
| **Part tabs** | Sticky row: Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check. Shows a dot on parts already visited. |
| **Analogy line** | "Think of it like: …" in serif italic, directly under the concept title, before any jargon. |
| **Predict first** | Before each reveal: a one-line question with 3 tappable guesses. The learner must pick one to continue (or "I have no idea", which is fine). The reveal then says whether they were right and why. Stored in `predict`. |
| **The twist** | Card with a serif italic heading "Wait, what?" holding the counter-intuitive fact, always arrived at through a Predict first. |
| **Bench chart** | Canvas or SVG chart with direct labels (no legends), a draggable point or sliders, a live readout line in mono, and a one-sentence "what you are seeing" that updates with the state. All drags have keyboard equivalents (arrow keys, Shift for coarse steps) and an `aria-live="polite"` text readout. |
| **Number tile** | One big mono number with unit and a plain comparison ("111 MW, about a town of 100,000 homes"). |
| **Term chip** | First use of each technical term is underlined; tap for a one-line meaning. Glossary in section 5.15. |
| **Worked example** | Numbered steps; each step has words, then the line of arithmetic; final answer in a number tile; "Change the numbers" toggles inputs live. |
| **Quiz** | One question per screen, 3 or 4 options, instant feedback; every wrong option has its own explanation; "Try again" allowed; score kept as first-attempt results. |
| **See it in the engine** | Button on any card that flies the camera to the relevant stop and pulses the part. |
| **Nudge** | After a tick: what you can now do, Next, Go deeper. |

---

## 4. The stage: 3D combustor, layers, camera, fallback

three.js r147 UMD from jsDelivr, exactly the nine pinned paths the tree uses (`three@0.147.0/build/three.min.js`, `examples/js/controls/OrbitControls.js`, `environments/RoomEnvironment.js`, `postprocessing/EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `UnrealBloomPass.js`, `shaders/CopyShader.js`, `LuminosityHighPassShader.js`). Same rendering recipe as the tree: PMREM room environment, bloom, final ACES + vignette + grain pass, guarded boot with shader-compile check and automatic drop to the 2D fallback.

### 4.1 Geometry (procedural; millimetres; scene scale 1 unit = 100 mm)

Engine axis is +x (flow direction). The model is a **full 360° ring with a window cut into it**: the outer casing is removed from azimuth −80° to +80° and the outer liner from −40° to +40°, measured from the cut centre, which points up and toward the home camera. With 18 injectors at 20° spacing, five injectors are exposed and both liner cut faces pass exactly through an injector centreline, so each face shows the textbook cross-section. Cut faces are painted (casing faces warm grey, liner faces dark, gas path left open).

Profiles to revolve (x, r), smoothed with centripetal Catmull-Rom except at corners marked `|`:

| Shell | Points (x, r) in mm | Notes |
|---|---|---|
| Outer casing | (−170, 412) (−120, 412) (−60, 420) `|` (−50, 505) (0, 520) (200, 520) (290, 492) (350, 472) | 8 mm wall, outward. −120 to −60 is the prediffuser outer wall |
| Inner casing | (−170, 388) (−120, 388) (−60, 380) `|` (−50, 300) (0, 285) (200, 290) (290, 368) (350, 388) | 8 mm wall, inward |
| Outer liner | (0, 460) (140, 462) (230, 458) (290, 455) | drawn 4 mm thick (real: about 1.5 to 2 mm) |
| Inner liner | (0, 340) (140, 338) (230, 378) (290, 405) | |
| Dome (bulkhead) | x = 0, r 340 to 460, coned 6° | 18 heat-shield tiles on the hot side, each with a 72 mm hole |
| Outer cowl | (0, 462) (−25, 455) (−48, 428) | lip radius 4 |
| Inner cowl | (0, 338) (−25, 345) (−48, 372) | |

Resulting facts shown as plain counts on the model ("18 fuel injectors", "2 igniters"): liner height 120 mm at the dome narrowing to 50 mm at the exit, length 290 mm, mean radius 400 mm, volume about 70 litres. The prediffuser grows the passage from 24 to 40 mm (area ratio about 1.7) and then "dumps" into the casing.

| Part | Count | Geometry |
|---|---|---|
| Compressor outlet guide vanes | 54 | instanced thin aerofoils, x −165 to −130, r 388 to 412 (medium and high tiers) |
| Swirler | 18 | at (x 0, r 400), azimuth k·20°. Two concentric vane rows, axial length 18 mm (x −14 to +4): inner 8 vanes r 10 to 19 at +45°, outer 10 vanes r 20 to 29 at −50° (counter-swirl), outer ring r 30, flare opening to r 36 at x +10 |
| Fuel injector | 18 | tip cylinder r 9, x −16 to −4, with a prefilmer lip ring r 12; stem 14 mm diameter along (−16, 400) → (−40, 440) → (−40, 520) → flange at (−40, 560); passes through a notch in the outer cowl |
| Fuel manifolds | 2 | tori at (x −40, r 575) "pilot" and (x −62, r 575) "main", tube radius 9; 18 pigtail tubes each |
| Igniter | 2 | 16 mm diameter, x 38, azimuth +50° and +230°, from a casing boss at r 540 to flush with the outer liner |
| Primary holes | 36 per liner | x 72, diameter 13, every 10° (in line with and between injectors) |
| Dilution holes | 36 per liner | x 158, alternating 19 mm (in line) and 13 mm (between) |
| Film-cooling slots | 4 rings per liner | at x 24, 104, 190, 250: a 3 mm stepped lip plus a row of 72 feed holes of 2.5 mm |
| Effusion holes | texture | dot pattern on the liner between slots (high and medium tiers) |
| Nozzle guide vanes | 36 | x 296 to 344, r 405 to 455, thick aerofoil turning the flow 72°, leading-edge film-hole dots on high tier |
| Flanges and bolts | 2 rings, 54 bolts each | x −55 and x 350 (high tier only) |

Holes are made with a procedural alpha-map (`CanvasTexture`, `alphaTest 0.5`, double-sided) rather than cut geometry; high tier adds instanced torus grommets round the primary and dilution holes. Materials as the tree: nickel `#6e6a66` metalness 1 roughness 0.48; casing `#8a857f`; liner `#3a2a22` with emissive `#ff5a1f` scaled by local wall temperature; fuel parts brushed steel with a straw-coloured fuel core on cut faces.

Pickable parts (invisible proxies, as the tree): `diffuser`, `cowl`, `swirler`, `injector`, `manifold`, `igniter`, `dome`, `liner`, `primaryHoles`, `dilutionHoles`, `coolingSlots`, `casing`, `ngv`. Picking shows a two-line label (name, one-line job, for example "Swirler. Spins the air so hot gas circles back and holds the flame.") and offers "Learn this: b3".

### 4.2 The field model (shared by 3D, 2D fallback, rail and charts)

One pure function, `B.field(x, h, s, state) → {T, phi, U, Twall}`, where x is axial position in mm, h is height across the liner (0 inner wall, 1 outer wall), s is position between injectors (0 on an injector centreline, 0.5 midway), and `state = {T3, P3, ma, FAR, split: {dome, primary, dilution, cooling}, mode, smd, lit}`.

- Cumulative air fraction A(x): `dome` (plus half of `primary`, which recirculates) for x < 60; rises by the rest of `primary` across x 60 to 100; by `dilution` across 140 to 190; `cooling` is added linearly from x 20 to 290. Local φ(x) = φ_overall / A(x).
- Core temperature: T_core(x) = T3 + c(x) · [T_ad(φ(x), T3, P3) − T3], with completion c rising smoothly from 0 at x = 5 to 1 at x = 55 inside the flame shape. T_ad comes from the embedded table (section 8.1).
- Across the height: a cool film within about 6 mm of each wall, T = T_film + (T_core − T_film)(1 − e^(−d/6 mm)), where T_film falls back toward T_core over 70 mm after each slot.
- Jets: cold Gaussian plumes entering at each hole (penetration 45 mm for primary, 35 mm for dilution, by Y/d ≈ 1.15 √J scaled), bending downstream and warming over 60 mm.
- Hot streaks: multiply (T_core − T3) by 1 + a(x) cos(2πs), a = 0.25 at the dome falling to the pattern factor at the exit.
- If `lit` is false, T = T3 everywhere.

Rail stations and their take-off values for the baseline (the rail's curves are sampled from `B.field`; these are the labelled dots):

| Station | x (mm) | Gas temperature | Local φ | Speed | Pressure (of P3) |
|---|---|---|---|---|---|
| Compressor exit | −140 | 900 K | air only | 160 m/s | 100 % |
| Diffuser exit | −60 | 900 K | air only | about 60 m/s | 98.5 % |
| Dome (swirler jets) | 0 | 900 K | fuel meets air | 124 m/s in the jets | 95.5 % inside the liner |
| Primary zone | 45 | about 2,370 K | 1.5 | about 15 m/s | 95.5 % |
| After the primary jets | 110 | about 2,675 K peak, falling | 1.05 | about 25 m/s | 95.5 % |
| Dilution zone | 170 | 2,300 → 1,900 K | 0.6 → 0.45 | about 35 m/s | 95.5 % |
| Turbine entry | 300 | 1,870 K mean, 2,160 K hottest streak | 0.44 | about 40 m/s, then 600 m/s through the vanes | 95 % |

Baseline air split (conventional combustor): dome 0.20, primary 0.20, dilution 0.32, cooling 0.28. With that, primary-zone φ at take-off = 0.44 / (0.20 + 0.10) ≈ 1.5, about 1.05 once the primary jets have fully mixed in, and 0.44 at the exit. At idle (overall φ 0.16) the primary zone sits at φ ≈ 0.54, close to the lean limit, which is exactly the problem b7 explores. (Section 5.11 lets the learner change the split.)

### 4.3 Layers and effects

| Layer | What it draws | Notes |
|---|---|---|
| **Air paths** | Ribbons (same shader approach as the tree's flow ribbons, coloured by `B.field` temperature). Families: annulus feed splitting three ways at the cowl; swirler helices opening into a cone (radius about the injector axis 10 + 40(1 − e^(−s/35)) mm); **recirculation loops**, closed tori centred 38 mm downstream of each swirler, 26 × 14 mm, returning upstream along the injector axis; corner loops; primary jets (half turning upstream into the loop, half downstream); dilution jets; wall films | Counts per tier in 4.6 |
| **Spray** | GPU points from the prefilmer lip: hollow cone, half-angle 40° ± 8°, initial 30 m/s relaxing to gas speed, with swirl. Each droplet's diameter d0 is drawn from a Rosin-Rammler distribution (mean set by `state.smd`, spread 2.5) and shrinks by the real d² law in the vertex shader: d = √(d0² − K·age), K from local temperature (section 5.7). Droplets are straw coloured and turn into a pale vapour wisp, then feed the flame | Droplet sizes are drawn 100× too big; the label says so |
| **Flame** | Per exposed injector, three nested teardrop shells anchored on the swirler lip, noise-displaced in the vertex shader, additive, soft edges. Colour is "what your eye would see": lean and premixed is thin blue (`#6fa8ff`), near φ = 1 bright white-yellow, rich is opaque yellow-orange with dark soot wisps at the tail. Brightness follows heat release. Hidden injectors get a cheaper single shell | When `lit` is false the shells collapse over 300 ms |
| **Temperature** | (a) The two liner cut faces become live temperature maps from `B.field` (texture 192 × 96, repainted when state changes). (b) **Slice**: a movable ring-shaped plane at x = const showing the temperature across the annulus at that station, like a CT scan; it is dragged directly or by the scrubber on the rail. (c) Heat view: liner and vanes coloured by wall temperature, showing cool films and hot streaks | Uses the shared temperature ramp. The cut faces can also show φ or speed (toggle) |
| **Emissions** | Instanced marks born where each pollutant forms and carried downstream: NOx diamonds from the hottest near-stoichiometric gas; CO rings from the flame, disappearing where the gas stays hot and lean and surviving where they touch a cooling film; soot dots from rich pockets, burning out in the lean zone; unburned-fuel drops from big droplets at low power. Birth and death rates follow the zone model (section 5.9), and a counter at the exit shows the emission index in g/kg | Off by default; on in b8, b9, b13, b14 |
| **Sound wave** | A translucent band round the outside of the liner that bulges and thins with the pressure oscillation of the first circumferential mode (standing or spinning), warm for compression, blue for rarefaction; flame brightness pulses with heat release; a small scope shows p′ and q′ | b10 only |
| **Labels** | Up to four direct labels per stop (mono 14 px, 1 px leader, never overlapping; lower priority hides) | |

### 4.4 Controls

- Orbit (drag), zoom (wheel, pinch, + and −), pan off; limits keep the camera outside the casing except on the "ride" (b3). Double-tap or `0` resets.
- **Throttle** lever with detents Idle, Approach, Cruise, Climb, Take-off (and "Relight at altitude" inside b7). Sets the reference-engine state; the rail readouts and all layers follow with a critically damped ease.
- **φ nudge** (small slider under the lever in concepts that use it): moves the fuel flow ±60 % at fixed air.
- **Explode**: outer casing lifts radially +160 mm; diffuser and vanes slide −160 mm in x; cowl −90; injectors and manifolds lift +120 radially; dome −30; outer liner +70 radially; inner liner −50; nozzle guide vanes +140 in x. Flame, spray and ribbons fade out while exploded. Each group gets a label.
- **Slice**: as above.
- **Layers** menu and **Heat view**.
- **Play / Pause** and a **time dial** (2,000×, 20,000× slower; "freeze").
- **Light / Put out**: the igniter button. The flame can really go out in several concepts (lean blowout, removing the swirler); the stage then shows cold blue air and the rail goes flat, with a "Relight" button.
- Keyboard on the focused stage: arrows orbit, `+`/`−` zoom, `E` explode, `S` slice, `L` layers, `T` heat view, space play/pause, `1`–`7` rail stations, `H` explore toggle, `0` reset.

### 4.5 Camera stops

Poses are given as target (x mm, r mm, at the cut centre unless stated), yaw (0° = side-on, positive = looking from upstream toward the dome), elevation above the local horizontal, and the box (width × height in mm) that must fit inside the free rectangle. Portrait phones use the second box.

| Stop | Used by | Target (x, r) | Yaw / elev. | Box wide · phone |
|---|---|---|---|---|
| Home | home, lab | (110, 400) | 28° / 18° | 760 × 520 · 700 × 520 |
| Rail 1 Compressor exit | rail | (−140, 400) | 40° / 12° | 260 × 200 |
| Rail 2 Diffuser | b3 | (−70, 400) | 30° / 10° | 300 × 240 |
| Rail 3 Dome | b3, b6 | (0, 400) | 55° / 12° | 300 × 240 |
| Rail 4 Primary zone | b5, b7 | (45, 400) | 8° / 6° | 300 × 220 |
| Rail 5 Quench | b9 | (110, 400) | 0° / 8° | 320 × 220 |
| Rail 6 Dilution | b3, b8 | (170, 410) | −10° / 10° | 320 × 220 |
| Rail 7 Turbine entry | b2, b8 | (300, 430) | −40° / 12° | 300 × 220 |
| Injector close-up | b1, b6, b12 | (−8, 400) | 62° / 8° | 150 × 120 |
| Flame face | b1, b2, b4 | (30, 400) | 20° / 4° | 220 × 170 |
| Section (textbook view) | b3, b9 | (120, 400), on the +40° cut face, looking square at it | 0° / 0° to the face | 560 × 300 |
| Fuel path | b12, b13 | (−45, 500) | 70° / 30° | 420 × 300 |
| Whole ring, front | b10 | (0, 0) on the axis, looking downstream | 90° / 0° | 1,250 × 1,250 · 1,150 × 1,150 |
| Exit, looking upstream | b8, b14 | (330, 430) | −70° / 8° | 360 × 260 |
| Ride (b3 only) | b3 | camera travels along a chosen streamline with a 60° field of view, about 12 s, with a "leave the ride" button | | |

### 4.6 Performance budget

| | High | Medium (default) | Low (phones, weak GPUs) |
|---|---|---|---|
| Triangles | ≤ 260k | ≤ 160k | ≤ 80k |
| Draw calls | ≤ 70 | ≤ 60 | ≤ 45 |
| Device pixel ratio cap | 2 | 1.5 | 1.25 |
| Air ribbons | 140 | 80 | 40 |
| Spray points | 6,000 | 3,000 | 1,200 |
| Emission marks | 1,200 | 600 | 300 |
| Field textures | 192 × 96 | 128 × 64 | 96 × 48 |
| Bloom | on | on, half resolution | off |
| Ring segments | 144 | 96 | 72 |
| Flame shells (exposed / hidden injectors) | 3 / 1 | 3 / 1 | 2 / 0 |

Start phones on Low and others on Medium; a watchdog steps down when the mean frame time stays above 28 ms for 2 s (High → Medium → Low → 2D) and remembers the tier for the session. Rendering stops when the tab is hidden, when the stage is fully covered, and (if motion is paused and nothing is changing) between interactions. While a chart is being dragged on a phone the stage renders at 30 fps. Total page weight target: under 450 KB uncompressed including embedded data.

### 4.7 The 2D fallback (no WebGL, CDN blocked, or shader failure)

An SVG of the **meridional section through an injector centreline** (the same profile table), with a small inset of the ring seen from the front showing the 18 injectors. Every layer has a 2D twin: dashed animated paths for air, recirculation drawn as two counter-rotating loops, spray as dots following the same d² law, flame as gradient shapes, the temperature layer as a canvas painted from the same `B.field` function behind the SVG outlines, emission marks as SVG symbols, the sound wave on the inset ring. Stops become `viewBox` zooms. Explode slides the SVG groups apart. A short note says "Showing the flat view. Your device could not start 3D." Every lesson, chart and quiz works identically. The fallback must be good enough to pass quality-gate questions 1 to 7 alone.

### 4.8 Test tooling (hidden)

As the tree: a proof mode (`#proof` or `window.__MOD_PROOF = true`) that draws the real scene graph with a Canvas-2D painter's renderer so screenshots can be reviewed where WebGL is unavailable, and `window.__mod` (section 10.3).

---

## 5. The fourteen concepts

Each concept follows the README's seven parts in order. Below, each entry gives: the stage set-up, the analogy line, the hook, the intuition visual, the twist (always reached through a Predict first), where it lives in the engine, the maths in words and symbols with one worked example, the signature Try it, the Go deeper list and the quiz. Copy is given as an outline in the teacher's voice; the builder writes final sentences to the same length (one idea per screen, 40 to 90 words per screen).

Rules for every signature interactive: it computes real physics in JavaScript from the models stated; it has 2 to 4 controls at most; it opens with a prediction; it gives a goal ("Find…", "Make it…", "Keep it…") with instant success feedback; it has a one-line caption that changes with the state; and it drives the 3D stage where stated. Each should take 60 to 120 seconds to "win".

### 5.1 b1 Combustion chemistry basics (Beginner; builds on f1)

- **Stage.** Flame face stop. Flame and Spray layers. The φ nudge slider is live: the 3D flame goes thin and blue when lean, bright near perfect, yellow and smoky when rich.
- **Analogy line.** "Think of it like a cake recipe: the right ratio of fuel to air, or it goes badly."
- **Hook.** A candle burns for an hour and seems to vanish. Where did the wax go? Into the air, as invisible gas that weighs more than the candle did.
- **Intuition.** Burning is fuel's carbon and hydrogen swapping partners to join oxygen. Carbon becomes CO2, hydrogen becomes water, and the swap gives off heat. Animated tile: one kerosene molecule (a chain of 12 carbons with 23 hydrogens) meets oxygen pairs; the learner taps "Burn" and counts what comes out: 12 CO2 and 11.5 H2O for every 17.75 O2. Nitrogen (four fifths of the air) is shown as grey passengers that go in and come out unchanged.
- **The twist.** Predict: "You burn 1 kg of kerosene. How much CO2 comes out? 0.3 kg, 1 kg or about 3 kg?" Reveal on a balance scale: **3.16 kg**, because every carbon atom picks up two oxygen atoms from the air, and oxygen is the heavier partner (32 of every 44 grams of CO2). Second beat: plus 1.24 kg of water. The exhaust weighs over four times the fuel.
- **In the engine.** Our engine at take-off burns 2.58 kg of fuel a second in 84.8 kg of air. That is 111 MW, a town of about 100,000 homes, in a ring you could hug. Number tiles: 43.1 MJ/kg = 12 kWh/kg, about 50 times a lithium-ion battery (about 0.25 kWh/kg). Second surprise, stated plainly: overall the engine has 2.25 times the air the fuel needs, a mixture too lean to burn at all. The combustor's whole layout (b3) exists to solve that.
- **The maths.** In words: count atoms in, count atoms out, then weigh. (1) Balance C12H23 + 17.75 (O2 + 3.76 N2) → 12 CO2 + 11.5 H2O + 66.74 N2. (2) Stoichiometric FAR = fuel mass / air mass = 167.3 / 2,447 = 0.0684. (3) Equivalence ratio φ = FAR / FAR_stoich; φ < 1 lean, φ > 1 rich. (4) Heat released = fuel mass × LHV × combustion efficiency. Each step has a sentence before and after. Note on "lower" heating value: the water leaves as steam, so its condensation heat (about 3 MJ per kg of fuel) is never recovered.
- **Worked example (the knowledge tree's hands-on).** A 777-300ER cruises on about 7.5 t of fuel an hour for both engines (typical airline figure). That is 2.1 kg/s. Air needed just to burn it: 2.1 / 0.0684 ≈ 30 kg/s. Air actually passing through the two cores at FAR about 0.024: about 87 kg/s. Air through the whole engines including the fan (bypass ratio about 8.5 in cruise): about 830 kg/s, which at cruise density 0.38 kg/m³ is about 2,200 m³ every second, nearly an Olympic swimming pool of air. CO2 out: 2.1 × 3.16 ≈ 6.6 kg/s.
- **Try it: "Weigh the invisible".** A recipe scale. One control: air per kilogram of fuel, 5 to 60 kg (log slider), with detents at 14.6 (perfect) and 32.9 (our engine at take-off). The bench shows a stacked mass bar of what comes out (CO2, H2O, N2, left-over O2, and when rich CO, H2 and soot), φ and "oxygen used: 44 %" readouts, a flame glyph and the heat released per kg of fuel. Model: lean side, complete combustion with left-over O2; rich side, split carbon between CO2 and CO with the water-gas balance (CO·H2O)/(CO2·H2) = 3.5 (solve the quadratic), heat release reduced by the unburned CO and H2 (10.1 and 120 MJ/kg). Goals: (1) land the perfect recipe within 2 %; (2) match our engine; (3) make soot on purpose (φ above 1.6) and see the heat release fall. The 3D flame follows the slider.
- **Go deeper.** Real Jet A is hundreds of hydrocarbons with H/C about 1.9 to 1.95; C12H23 is a convenience. Higher versus lower heating value. Enthalpy of formation and Hess's law. Turns, *An Introduction to Combustion*, ch. 2; Lefebvre & Ballal ch. 2; Glassman, Yetter & Glumac, *Combustion*, ch. 1. Notebook 01.
- **Check yourself.**
  1. "Stoichiometric" means: A) the mixture that burns hottest; B) exactly enough oxygen to burn all the fuel, none left over; C) equal masses of fuel and air. Correct B. A: close, but the hottest flame is slightly rich (b2). C: it takes about 14.6 kg of air per kg of fuel.
  2. φ = 0.5 means: A) half the air needed; B) twice the air needed; C) half the fuel has burned. Correct B. A: that would be φ = 2. C: φ describes the recipe before burning, not progress.
  3. Most of the mass of the CO2 comes from: A) the fuel; B) the oxygen in the air; C) the nitrogen. Correct B (32 of 44). A: carbon is only 12 of 44. C: nitrogen passes through.
  4. Our engine runs at φ = 0.44 overall. About what share of the oxygen entering the combustor is used? A) 44 %; B) 56 %; C) 100 %. Correct A. B is what is left. C would be φ = 1.

### 5.2 b2 Flame temperature & equilibrium (Intermediate; builds on b1, t1)

- **Stage.** Flame face, then Rail 7 (turbine entry) with the Temperature layer on. Direct labels: "flame about 2,400 °C", "turbine entry 1,600 °C", "vane metal melts about 1,300 °C".
- **Analogy line.** "The hottest a campfire could ever get if not one bit of heat escaped."
- **Hook.** Your gas hob burns at about 1,950 °C. The flame in a jet engine at take-off is about 2,400 °C, hot enough to melt every metal part of the engine it sits in.
- **Intuition.** A flame's temperature is a budget: the heat from the fuel is shared among everything it must warm. Animated "heat bucket": pour 43.1 MJ over the products of 1 kg of fuel; the level is the temperature. Add extra air and the same heat is spread thinner. Preheat the air (higher T3) and you start from a higher floor. Then show nitrogen's share of the bucket: about 70 % of the heat warms nitrogen that did nothing.
- **The twist (two beats).** Predict 1: "Where is the flame hottest: lean, exactly perfect, or slightly too much fuel?" Reveal: slightly rich, φ ≈ 1.05, because at these temperatures some CO2 and water shake themselves apart (dissociation) and a little extra fuel soaks up the freed oxygen. Predict 2: "Squeeze the gas to 40 bar. Does the flame get hotter, colder or stay the same?" Reveal: about 150 K hotter (2,510 → 2,663 K at φ = 1, T3 = 900 K), because pressure pushes the broken molecules back together (Le Chatelier).
- **In the engine.** We build a 2,700 K fire and then have to deliver 1,870 K to the turbine. The camera flies from flame to exit while the rail shows the temperature being diluted. That is why only about 44 % of the air ever burns.
- **The maths.** In words: no heat escapes, so the energy the cold mixture carries in equals the energy the hot products carry out. (1) First law, adiabatic, constant pressure: H_reactants(T3) = H_products(T_ad). (2) Quick estimate with a mean heat capacity: ΔT ≈ FAR × LHV / ((1 + FAR) × cp). (3) Why the estimate fails near φ = 1: cp rises with temperature and molecules dissociate, for example CO2 ⇌ CO + ½ O2, with equilibrium constant K_p(T) = exp(−ΔG°/RT) = (p_CO · p_O2^½)/p_CO2. Higher T pushes right; higher pressure pushes left. (4) Equilibrium is the composition with the lowest Gibbs energy; a computer (Cantera) finds it. Worked example: take-off, φ = 0.44: ΔT ≈ 0.0304 × 43.1 MJ / (1.0304 × 1,300) = 980 K, T4 ≈ 1,880 K (table: 1,868 K, the estimate is good when lean). Then φ = 1: the estimate with cp = 1,400 gives ΔT ≈ 1,970 K, T ≈ 2,870 K; the real answer is 2,663 K. Without dissociation the table gives 2,810 K, so breaking molecules costs about 150 K.
- **Try it: "The flame hill".** Chart of adiabatic flame temperature against φ (0.2 to 2), from the embedded Cantera table (section 8.1). Controls: drag the φ marker; T3 (300 to 900 K); pressure (1 to 40 bar); a switch "Let molecules break apart" that shows the no-dissociation curve and shades the gap. Horizontal guides, directly labelled: "vane alloy melts, about 1,600 K", "turbine entry at take-off 1,870 K". Beside the chart a species bar shows what the gas is made of at the marker (at φ = 1, 40 bar: about 1.8 % CO, 0.9 % O2, 0.5 % OH). Goals: (1) find the hottest mixture; (2) read the size of the dissociation gap at 1 bar and 40 bar; (3) find the φ that gives exactly 1,870 K and read off "share of the air you may burn" (about 44 %). The 3D Temperature layer follows.
- **Go deeper.** Gibbs minimisation and element potentials (the STANJAN and NASA CEA methods); why NO at equilibrium is thousands of ppm but real engines emit far less (kinetics, b4 and b8); oxy-fuel and hydrogen flame temperatures (hydrogen-air about 2,400 K at 300 K, 1 bar). Turns ch. 2; Law, *Combustion Physics*, ch. 1; Gordon & McBride, NASA RP-1311 (CEA). Notebook 02.
- **Check yourself.**
  1. Preheating the air by 600 K raises the stoichiometric flame temperature by: A) about 600 K; B) noticeably less than 600 K; C) nothing. Correct B (2,277 → 2,510 K at 1 bar, +230 K): hotter gas has a higher heat capacity and dissociates more. A ignores both. C: the starting floor matters.
  2. Dissociation makes the flame: A) hotter, since bonds break; B) cooler, since breaking bonds absorbs heat; C) the same. Correct B. A confuses breaking with burning.
  3. Why does the turbine see 1,870 K when the flame is 2,700 K? A) heat leaks through the liner; B) unburned air is mixed in after the flame; C) the gas expands. Correct B. A: liner heat loss is well under 1 %. C: expansion happens in the turbine, not here.
  4. At φ = 0.4 the dissociation switch changes almost nothing. Why? Correct idea: at about 1,800 K molecules barely break; dissociation matters above roughly 2,200 K. Distractors: "lean mixtures have no CO2" (they do); "pressure is too low" (pressure helps, but temperature decides).

### 5.3 b3 Combustor architecture (Intermediate; builds on a2)

- **Stage.** Home, then Section view, with Explode available and all parts labelled in turn. Air paths layer on.
- **Analogy line.** "A fireplace with a chimney: a sheltered fire first, then extra air to tame the hot gas."
- **Hook.** Try to light a match held out of a car window. Now cup your hands round it. A combustor is the cupped hands, built from metal that would melt if the flame touched it.
- **Intuition: "Four ways through the fire" (ride).** The learner chooses one of four air parcels and rides it (camera on the streamline, clock running in real milliseconds, slowed 2,000×): through the **swirler** (20 %: spins, opens into a cone, meets fuel, burns, is caught by the recirculation loop and goes round twice); through a **primary hole** (20 %: a 124 m/s jet that dives to mid-stream, half turning back to feed the loop); through a **dilution hole** (32 %: never burns, just cools the gas to what the turbine can take); along a **cooling film** (28 %: slides along the wall as a blanket, never joining the fire until the end). A side strip shows temperature, local φ and speed along the ride. After any ride: "Total trip: about 5 ms."
- **The twist.** Predict: "How much of the air goes in through the front door, the swirler, to meet the fuel? Nearly all, about half, or about a fifth?" Reveal: about a fifth. Second predict: "Across the combustor the pressure: jumps up (it is an explosion), stays about the same, or drops a little?" Reveal: drops about 5 %. The fire adds energy, not squeeze; and that small pressure drop is spent on purpose, because it is what drives the jets through the holes.
- **In the engine.** Exploded view, parts named one at a time with one-line jobs: diffuser (slows the air from 160 to about 60 m/s), cowl, swirler, fuel injector, dome, igniters (only two), liner, primary holes, dilution holes, cooling slots, nozzle guide vanes. Then three small section drawings to compare layouts: separate cans (Whittle W.1, Jumo 004), can-annular (JT8D, J79), annular (CFM56, GE90, Trent: lightest, most even exit temperature, the modern standard) and reverse-flow annular for small engines (PT6). "See h7" chip for liner cooling.
- **The maths.** In words: three budgets, for pressure, time and temperature evenness. (1) Jet speed through a hole: U = √(2ΔP/ρ) = √(2 × 1.2×10⁵ / 15.5) ≈ 124 m/s. (2) Why a diffuser: the dynamic pressure at compressor exit is ½ρU² = ½ × 15.5 × 160² ≈ 198 kPa, 5 % of P3; dump that and the loss doubles. (3) Residence time t = ρV/ṁ ≈ 7 × 0.07 / 84.8 ≈ 6 ms. (4) Heat-release intensity: 111 MW / 0.07 m³ ≈ 1.6 GW/m³. (5) Pattern factor PF = (T_max − T4)/(T4 − T3); with PF = 0.3 the hottest streak is 1,870 + 0.3 × 970 ≈ 2,160 K. (6) Jet penetration Y_max/d ≈ 1.15 √J, J being the jet-to-crossflow momentum-flux ratio (Lefebvre & Ballal ch. 4). Worked example strings (1) to (4) together for our engine.
- **Try it: "Take one part away".** Five switches: Diffuser, Swirler, Primary holes, Dilution holes, Cooling films. For each the learner first predicts what fails, then removes it and watches the 3D combustor and four gauges (flame lit; pressure loss; peak liner temperature; hottest gas reaching the turbine):
  - No diffuser: pressure loss roughly doubles to about 10 %; flame becomes ragged.
  - No swirler: no recirculation loop; the flame stretches, blows out, and will not relight.
  - No primary holes: the flame zone runs at φ ≈ 2.1; soot pours out, the flame burns late in the dilution zone.
  - No dilution holes: 2,300 K streaks hit the vanes, which glow white; "vane life: seconds".
  - No cooling films: the liner passes 1,600 K and burns through (a hole glows and opens).
  Each failure shows a one-line "why" and a "Put it back" button. Goal: all five tried; then a nudge: "You just rebuilt the combustor from first principles."
- **Go deeper.** Diffuser design (faired versus dump, pressure-recovery coefficient); swirl number S = G_θ/(R·G_x) and vortex breakdown above S ≈ 0.6; liner materials (Hastelloy X, Haynes 188, thermal barrier coatings, ceramic-matrix-composite liners in the GE9X); effusion and tiled cooling (h7). Lefebvre & Ballal chs. 1, 3 and 4; Mattingly, Heiser & Pratt, *Aircraft Engine Design*, ch. 9; Mellor (ed.), *Design of Modern Turbine Combustors*.
- **Check yourself.**
  1. What does the swirler do? A) mixes fuel into the air only; B) creates a recirculating region of hot gas that keeps relighting the fresh mixture; C) raises the pressure. Correct B. A is a side benefit. C: nothing in the combustor raises pressure.
  2. Why add air through dilution holes instead of all at the front? Correct: the front would be too lean to burn; the fire needs a near-perfect mixture first, then dilution. Distractors: "to raise pressure"; "to burn left-over fuel only" (that is the job of the zone before).
  3. About how long does the gas spend in the combustor? A) 5 ms; B) 0.5 s; C) 5 s. Correct A; B and C would need a combustor the length of the aircraft.
  4. Reasoning: a designer halves the liner pressure drop to save fuel. Name one thing that gets worse. Accept (multiple choice): weaker jets, so poorer mixing and a worse pattern factor. Distractors: "flame temperature rises" (not directly); "fuel flow doubles".

### 5.4 b12 Jet fuels & specifications (Intermediate; builds on b1)

- **Stage.** Fuel path stop: manifolds, pigtails and injector stems highlighted; fuel drawn as a straw-coloured core you can follow from the manifold to the spray.
- **Analogy line.** "Diesel versus petrol at the pump: jet fuel has its own strict recipe."
- **Hook.** The fuel in a wing tank over Siberia is colder than a home freezer by 25 degrees. Ten seconds before it burns, it is hotter than boiling water. It must behave perfectly at both.
- **Intuition.** Kerosene is the middle cut of crude oil: heavier than petrol (so it does not flash into vapour in a hot wing), lighter than diesel (so it does not turn to wax in the cold). A distillation column graphic with three taps (petrol, about C4 to C12; kerosene, about C8 to C16; diesel, about C10 to C22) and a slider for carbon number showing boiling range, freezing point and flash point moving together.
- **The twist.** Predict: "A lit match is dropped into a bucket of jet fuel at 20 °C. It explodes, burns steadily, or goes out?" Reveal: it goes out. Jet A's flash point is at least 38 °C, so below that the liquid does not give off enough vapour to burn (petrol's is about −43 °C). Then the safety line, in bold on the card: **do not try this.** A mist, a wick, a warm day or a soaked rag changes the answer completely, and that is exactly how jet fuel burns in the engine: as a fine mist.
- **In the engine.** Before it is fuel it is the engine's coolant and hydraulic fluid: it cools the oil in the fuel-oil heat exchanger, moves actuators, then sprays. Jet A-1's rules, each with its reason, as tappable chips: freeze point −47 °C or lower (Jet A: −40 °C); flash point 38 °C or higher; density 775 to 840 kg/m³; energy at least 42.8 MJ/kg; aromatics at most 25 % by volume (soot, seals); sulphur at most 0.30 % by mass; smoke point at least 25 mm (or 18 mm with naphthalenes at most 3 %); viscosity at most 8 mm²/s at −20 °C (so it still atomises on a cold start); thermal stability test at 260 °C (so it does not bake into varnish in the injector). Sources: ASTM D1655, Def Stan 91-091. Family table: Jet A, Jet A-1, JP-8 (Jet A-1 plus icing, corrosion and static additives), JP-5 (flash point 60 °C, for aircraft carriers), Jet B (wide cut, for extreme cold, much easier to ignite), TS-1 (Russia; about −50 °C freeze, 28 °C flash).
- **The maths.** In words: fuel is bought by the litre, carried by the kilogram and burned by the megajoule. (1) Energy per litre = LHV × density = 43.1 × 0.80 ≈ 34.5 MJ/L. (2) A cooling tank follows T(t) = T_skin + (T0 − T_skin) e^(−t/τ), with τ about 3.5 hours for a big wing tank (illustrative) and skin temperature near the recovery temperature T_skin ≈ T_air (1 + 0.18 M²). Worked example: outside air −70 °C (203 K) at Mach 0.84 gives a skin temperature of 229 K = −44 °C. Fuel loaded at +15 °C reaches −37 °C (Jet A's limit of freeze point plus 3 °C) when e^(−t/τ) = 7.4/59.4, t ≈ 7.3 hours. With Jet A-1 the limit is −44 °C, which is not reached within the 15-hour flight.
- **Try it: "Fuel's long cold day".** A flight timeline (15 hours, Hong Kong to New York over the pole). Controls: fuel type (Jet A, Jet A-1, Jet B, JP-5, "100 % paraffinic SAF, freeze −55 °C"); outside air temperature (−45 to −75 °C); Mach (0.78 to 0.87); and for the second half, descent thrust (idle to 30 %). Top chart: tank fuel temperature against time with the freeze line and the "freeze + 3 °C" caution line; when the caution trips, the learner chooses: descend into warmer air (+10 °C), speed up (+0.02 Mach, about +1.5 °C), or do nothing. Bottom chart: fuel temperature along its path through the engine (tank → pump → heat exchanger → injector), which rises as fuel flow falls; a "varnish" line at about 200 °C wetted-wall temperature. Goals: (1) make Jet A hit the caution line and rescue it; (2) find the phase of flight where the fuel in the injector is hottest (top of descent: little fuel flow, hot engine). The stage carries this in 3D: the fuel core from manifold to nozzle is coloured by its temperature (blue when cold-soaked, straw when normal, orange when overheated); when the tank fuel nears its freeze limit, wax crystals appear in the manifold and the spray at the tip thins; when the wetted wall passes the varnish line, dark deposits grow inside the cut-open injector passage and the spray cone visibly distorts and streaks the liner. Both failures clear when the learner fixes the cause.
- **Story card.** British Airways flight 38, a 777 landing at Heathrow in January 2008: both engines stopped responding on final approach. The fuel never froze (it stayed above −34 °C). Ice from the small amount of water always present in fuel had built up in the pipes and then clogged the face of the fuel-oil heat exchanger. The heat exchanger was redesigned (UK AAIB report 1/2010).
- **Go deeper.** Composition classes (n-, iso- and cyclo-paraffins, aromatics) and what each does to freeze point, sooting and seals; thermal oxidative versus pyrolytic deposits; lubricity; static charge; fuel as a heat sink in future engines; hydrogen content and smoke point. Edwards, "Reference Jet Fuels for Combustion Testing", AIAA 2017-0146; CRC *Handbook of Aviation Fuel Properties* (Report 663); Lefebvre & Ballal ch. 10; Chevron *Aviation Fuels Technical Review*.
- **Check yourself.**
  1. Why is jet fuel kerosene rather than petrol? Correct: higher flash point (safer) and more energy per litre, while still fluid at −47 °C. Distractors: "petrol has less energy per kg" (it is about the same); "kerosene burns hotter".
  2. JP-5's special feature is: A) lower freeze point; B) flash point of 60 °C for ships; C) more energy. Correct B.
  3. The 260 °C thermal stability test protects: A) the wing tank; B) the small passages in the fuel injector from deposits; C) the turbine. Correct B.
  4. Reasoning: on a polar flight the fuel is nearing its limit. Which helps most? A) climb higher; B) descend to warmer air or fly faster; C) burn fuel faster. Correct B. A usually means colder air. C does not warm the tank.

### 5.5 b4 Chemical kinetics (Advanced; builds on b2, f4)

- **Stage.** Injector close-up. The Spray and Flame layers; in the Try it, a translucent "premixer tube" appears in front of the swirler.
- **Analogy line.** "Some reactions are slow rust, others a lightning flash. Kinetics is the timing."
- **Hook.** A piece of paper in a 230 °C oven does nothing for minutes, then bursts into flame all at once. Nothing was happening, and then everything was. What was it waiting for?
- **Intuition.** Equilibrium (b2) says where the chemistry ends up. Kinetics says how fast it gets there, and in 5 ms that is what matters. Two ideas, each with a small animation: (1) **the energy hill**: molecules must collide hard enough to react, and a little more temperature means far more collisions over the hill (the Arrhenius law); (2) **chain branching**: one hydrogen atom hits O2 and makes two reactive fragments (H + O2 → OH + O), each of which makes more. A tap-to-step counter: 1, 2, 4, 8 … a million after 20 steps. The quiet wait is the fragments multiplying out of sight.
- **The twist (two beats).** Predict 1: "At take-off the air enters at 630 °C and 40 bar. Mix in fuel. Does it need a spark?" Reveal: no. It lights itself in about half a millisecond (0.46 ms at 900 K, 40 bar). The igniters are only for starting. Predict 2: "Same pressure. Mixture A is at 900 K, mixture B at 950 K. Which lights first?" Reveal: A, just (0.46 ms against 0.50 ms). Between about 800 and 1,000 K, heating the mixture makes it wait longer, because the low-temperature chain-branching route switches itself off before the high-temperature route takes over. This "negative temperature coefficient" is why the curve has a shelf.
- **In the engine.** Three places timing rules: starting (cold, slow chemistry; needs a spark and a sheltered zone); premixing (any premixer must finish in less than the self-ignition time, or it burns inside the injector); pollutants (CO burn-out and NOx are both slow and never reach equilibrium, b8).
- **The maths.** In words: rate = how often molecules meet × the fraction that hit hard enough. (1) Arrhenius: k = A Tⁿ exp(−E_a/RT). (2) Temperature sensitivity compared for two real steps between 1,500 and 2,000 K: H + O2 → OH + O (E_a ≈ 71 kJ/mol) speeds up 4 times; N2 + O → NO + N (E_a ≈ 319 kJ/mol) speeds up 600 times. That one comparison explains why NOx is so touchy about temperature. (3) Ignition delay fitted as τ = A P^(−n) exp(E/RT): from the table at 40 bar between 1,100 and 1,300 K, E/R ≈ 16,300 K (E ≈ 135 kJ/mol) and n ≈ 0.6 to 0.7. (4) Damköhler number Da = flow time / chemical time: Da ≫ 1 means chemistry wins. Worked example: a premixer 20 mm long with air at 100 m/s holds the mixture for 0.2 ms; τ = 0.46 ms; margin 2.3. Stretch it to 60 mm and it lights inside.
- **Try it: "The fuse".** Left: ignition delay against temperature on Arrhenius axes (log time, 1,000/T) from the embedded table, all pressures faint, the chosen one bold, with a draggable point. Right: the fuse itself, temperature against time for the chosen point (flat, then a cliff), with the radical pool on a log axis below, climbing steadily all through the "quiet" part. The cliff shape is integrated live from a one-step model, dT/dt = B (T_ad − T) exp(−T_a/T), with B set so the delay matches the table value. Controls: temperature (650 to 1,300 K), pressure (1, 4.5, 14, 20, 40 bar), mixture (φ 0.5, 1, 2), and for the race: premixer length (10 to 100 mm) and air speed (20 to 120 m/s). Goals: (1) find a 1-second fuse and a 1-millisecond fuse; (2) find the shelf, where hotter is slower; (3) at take-off, design a premixer that does not light inside, with a safety margin of 2. On failure the 3D injector shows flame inside the swirler: "Flame in the premixer. This destroys injectors."
- **Go deeper.** Mechanism sizes (hydrogen: about 10 species; GRI-Mech 3.0 for methane: 53 species, 325 reactions; detailed kerosene surrogates: thousands of species; reduced n-dodecane as shipped with Cantera: 100 species); stiffness and implicit solvers; cool flames and the low-temperature route (RO2 → QOOH → ketohydroperoxide); explosion limits of hydrogen-oxygen; shock tubes and rapid compression machines. Law ch. 2 to 4; Turns chs. 4 and 5; Westbrook & Dryer, *Prog. Energy Combust. Sci.* 10 (1984); Vasu, Davidson & Hanson, *Combust. Flame* 152 (2008) (Jet A ignition delays); Wang et al., *Combust. Flame* 193 (2018) (HyChem). Notebook 03.
- **Check yourself.**
  1. Equilibrium tells you ___; kinetics tells you ___. Correct: where the reaction ends; how fast it gets there. Distractors swap them, or say "temperature; pressure".
  2. Raising temperature from 1,500 to 2,000 K speeds a high-activation-energy reaction far more than a low one because: correct, the exponential exp(−E_a/RT) is steeper when E_a is large. Distractors: "more collisions" (true but small, a √T effect); "pressure rises".
  3. During the quiet part of an ignition delay: A) nothing happens; B) radicals multiply exponentially while temperature barely moves; C) fuel evaporates. Correct B.
  4. Reasoning: an engine's pressure ratio is raised so T3 goes from 900 to 1,000 K at 40 bar. What happens to the premixer's safety margin? Correct: almost unchanged here (0.46 → 0.48 ms, the shelf), but it collapses beyond about 1,000 K (0.15 ms at 1,100 K). Distractors: "doubles"; "halves immediately".

### 5.6 b5 Premixed & diffusion flames (Advanced; builds on b4, t6)

- **Stage.** Rail 4 (primary zone). Flame layer. A switch on the stage card flips the 3D flame between "premixed" (short, blue, sitting on the swirler) and "diffusion" (longer, yellow, wrapped round the fuel).
- **Analogy line.** "A gas hob flame versus a candle flame: mixed before burning, or mixing as it burns."
- **Hook.** Two flames on your table: the hob's is blue, short and roars; the candle's is yellow, tall and silent. Same chemistry. The only difference is when the fuel met the air.
- **Intuition.** A **premixed** flame is a thin wave that eats its way into ready-mixed gas at its own fixed pace, the flame speed. A **diffusion** flame has no speed of its own: it sits wherever fuel and air happen to meet in the perfect ratio, and burns as fast as they can mix. Side-by-side animated strips: a wave moving along a tube of mixture; a sheet standing between a fuel stream and an air stream.
- **The twist (two beats).** Predict 1: "How fast does a flame move through still fuel-air mixture: like a bullet, like a car, or like a person walking?" Reveal: walking. About 0.4 m/s, 1.4 km/h. You could out-stroll it. What looks like speed in an explosion is the hot gas expanding. Predict 2: "Two engines burn the same lean overall mixture, φ = 0.6. One premixes; the other burns a diffusion flame. Which flame is hotter?" Reveal: the diffusion flame, by about 500 K, because it always sits on the surface where the mixture is perfect (about 2,700 K) no matter how lean the engine is overall. That single fact is why old combustors made so much NOx and why b9 exists.
- **In the engine.** Real aero flames are in between: a spray gives rich pockets burning as diffusion flames around droplets and partly premixed gas elsewhere. Flame stabilisation, in one picture: the flame sits where the local flow speed falls to the local (turbulent) burning speed, which is why the recirculation loop matters. Flammability limits of kerosene vapour in air: about 0.6 % to 4.7 % by volume, φ of roughly 0.5 to 4.
- **The maths.** In words: a flame moves because heat leaks forward and lights the next layer; faster chemistry or better heat conduction means a faster flame. (1) S_L ~ √(α/τ_chem), with α the thermal diffusivity. (2) Thickness δ ≈ α/S_L: about 0.05 mm at room conditions, a few micrometres at 40 bar and 900 K. (3) Scaling used in the interactive: S_L = S_L0(φ) (T_u/300)^1.9 (P/1 bar)^−0.25, with S_L0 peaking at 0.40 m/s at φ = 1.08 (form after Metghalchi & Keck 1982; illustrative for kerosene). (4) A cone flame: sin α = S_L/U. Worked example: U = 2 m/s, S_L = 0.4 m/s gives a half-angle of 11.5°; on a 10 mm tube the cone is 25 mm tall. (5) Mixture fraction Z, the share of the local mass that came from the fuel stream: a diffusion flame sits at Z_st = FAR_st/(1 + FAR_st) = 0.064.
- **Try it: "Hold the flame".** A burner in section, with the flame drawn from the physics. Premixed mode controls: flow speed U (0.1 to 10 m/s), φ (0.4 to 2), unburned temperature (300 or 900 K). The flame is a cone with sin α = S_L/U. Push U below the limit and it **flashes back** down the tube; push it too high and it **lifts and blows off**. A side chart builds the classic stability map as the learner explores: flashback and blow-off boundaries against φ, with the safe band between (boundary velocity gradients g_f = 0.1 S_L²/α and g_b = 0.5 S_L²/α, wall gradient g = 4U/R; illustrative constants, after Lewis & von Elbe). Diffusion mode: a fuel jet in air; controls are fuel speed and overall φ; a strip shows temperature against mixture fraction, a triangle peaking at Z_st; the overall φ slider moves how much air is left over but never the peak. Goals: (1) hold a premixed flame at φ = 0.6; (2) make it flash back; (3) show that the diffusion flame's peak temperature ignores overall φ. In 3D the premixed/diffusion switch plus the Temperature layer shows the same thing in the combustor.
- **Go deeper.** Flame stretch, Markstein length and Lewis number; triple flames and lifted-flame stabilisation; counterflow flames and the extinction strain rate; spray flames and group combustion; a candle in microgravity (a dim blue sphere, because without buoyancy only diffusion feeds it; NASA's Candle Flame in Microgravity experiments). Law chs. 6 to 10; Turns chs. 8, 9 and 13; Peters, *Turbulent Combustion*, ch. 1; Kumar, Sung & Hui, *Fuel* 90 (2011) (Jet A flame speeds).
- **Check yourself.**
  1. A premixed flame flashes back when: correct, the flow near the wall is slower than the flame speed. Distractors: "the mixture is too lean" (that slows the flame, making flashback less likely); "the pressure is too high".
  2. Where does a diffusion flame sit? Correct: on the surface where fuel and air meet in the stoichiometric ratio. Distractors: "at the fuel nozzle"; "wherever it is hottest" (cause and effect reversed).
  3. Why are diffusion flames hard to blow out and impossible to flash back? Correct: there is no burnable mixture upstream for the flame to travel into, and somewhere there is always a perfect mixture. Distractor: "they are cooler".
  4. Reasoning: a lean premixed flame at φ = 0.6 makes far less NOx than a diffusion flame at the same overall φ. What does it cost? Correct: it is closer to blow-off, and it can flash back or self-ignite in the premixer. Distractors: "more CO2"; "more fuel".

### 5.7 b6 Atomisation & sprays (Advanced; builds on t6)

- **Stage.** Injector close-up, Spray layer on, slowed 20,000×. Droplets visibly shrink as they fly; a ruler label reads "droplets drawn 100× real size".
- **Analogy line.** "Perfume spray versus pouring from the bottle: tiny drops vanish into the air fast."
- **Hook.** Spill a spoonful of water and it takes an hour to dry. Spray the same spoonful as mist and it is gone before it lands. Same water. More surface.
- **Intuition.** Liquids do not burn; only their vapour does. So the injector's real job is to make surface area. A drag control splits one 1 mm drop into smaller and smaller drops: at 30 µm there are 37,000 of them, with 33 times the surface, and each lives about 1,100 times less long. Then how drops are made: a sheet of fuel, torn by fast air, breaks into ligaments and then drops (three-frame animation of a prefilming airblast atomiser in section).
- **The twist.** Predict: "Halve the drop diameter. It evaporates in: half the time, a quarter, or an eighth?" Reveal: a quarter. Lifetime goes with diameter squared (the d² law). Second beat, stated plainly: the worst spray of the whole flight is not at full power. It is a cold relight at altitude, when the fuel is thick as syrup and the air too thin to tear it apart.
- **In the engine.** Two injector families, each as a cut section you can toggle on the 3D injector: **pressure-swirl** (fuel forced through a tiny swirl chamber; fine at high flow, hopeless at low flow, because flow goes with the square root of pressure, so a 50:1 flow range would need a 2,500:1 pressure range) and **airblast** (the fast air does the tearing, so it works across the range; standard on modern engines, usually with a small pressure-swirl pilot). Typical mean drop size (Sauter mean diameter, SMD): 20 to 60 µm.
- **The maths.** In words: air tears a drop apart when its push beats the surface tension holding the drop together. (1) Weber number We = ρ_air U² d/σ; drops break when We is above about 12. Worked: a 1 mm drop in 124 m/s air at take-off density has We ≈ 10,000 and shatters at once; the largest drop that survives has d = 12σ/(ρU²) ≈ 1 µm. (2) d² law: d² = d0² − K t, so lifetime t = d0²/K, with K = (8λ/(ρ_L c_p)) ln(1 + B) and B the transfer number, B = c_p (T_gas − T_boil)/L_eff. For kerosene in 2,000 K gas K ≈ 1 mm²/s. Worked: 30 µm lives 0.8 ms; 100 µm lives 9 ms, longer than the 5 ms it has. (3) Size correlations used in the interactive (Lefebvre): pressure-swirl SMD = 2.25 σ^0.25 μ_L^0.25 ṁ_L^0.25 ΔP_L^−0.5 ρ_A^−0.25; prefilming airblast SMD/D_h = (1 + 1/ALR) [0.33 (σ/(ρ_A U_A² D_p))^0.6 (ρ_L/ρ_A)^0.1 + 0.068 (μ_L²/(σ ρ_L D_p))^0.5] with D_h = 20 mm, D_p = 24 mm. Checkpoints: pressure-swirl at take-off (0.133 kg/s per injector, 30 bar) gives about 30 µm, and at idle (0.0094 kg/s, 0.15 bar) about 320 µm; airblast gives about 11 µm at take-off and about 30 µm at idle.
- **Try it: "Race the 5 ms clock".** Controls: atomiser (pour, pressure-swirl, airblast); power setting (sets air density, air speed, fuel flow, gas temperature and the time available); fuel temperature (−40 to +80 °C, which sets viscosity from about 12 down to 0.8 mPa·s). The bench shows: the drop-size distribution (Rosin-Rammler, spread 2.5) with SMD marked; a race track from injector to turbine with a 5 ms finish line, on which the mean drop and the biggest tenth of drops shrink in real proportion; and three numbers: fuel evaporated inside the flame zone (first 2 ms), fuel evaporated by the exit, fuel hitting the wall as liquid. Goals: (1) get 99 % evaporated at take-off; (2) discover that the pressure-swirl fails at idle while the airblast does not; (3) find the cold-fuel relight case and see the unburned-fuel number jump. The 3D spray uses the same SMD and K, so big drops visibly streak to the liner.
- **Go deeper.** Ohnesorge number and breakup regimes (bag, stripping, catastrophic); primary versus secondary atomisation; why SMD (volume-to-surface mean) is the right average for burning; at take-off pressure (40 bar) kerosene is above its critical pressure (about 23 bar), so "droplets" may blur into dense-fluid mixing, an open research area; group combustion number; spray measurement (phase Doppler, laser diffraction). Lefebvre & McDonell, *Atomization and Sprays*, 2nd ed. (2017); Lefebvre & Ballal ch. 6; Sirignano, *Fluid Dynamics and Transport of Droplets and Sprays*; Faeth, *Prog. Energy Combust. Sci.* 9 (1983). Notebook 06.
- **Check yourself.**
  1. Why atomise fuel at all? Correct: only vapour burns, and small drops have far more surface per kilogram so they evaporate in time. Distractors: "small drops are hotter"; "to raise fuel pressure".
  2. A 60 µm drop lives 3.6 ms. A 20 µm drop lives: A) 1.2 ms; B) 0.4 ms; C) 0.13 ms. Correct B (nine times shorter). A assumes proportional to d; C to d³.
  3. Why do modern engines use airblast atomisers? Correct: the air's energy, always plentiful, does the work, so drop size stays small from idle to take-off. Distractor: "they need no fuel pump".
  4. Reasoning: drops too big to evaporate cause which pollutants? Correct: unburned fuel, CO and soot (they burn late as rich pockets or hit the cool wall). Distractor: "NOx only".

### 5.8 b7 Ignition, relight & lean blowout (Advanced; builds on b5, b6)

- **Stage.** Rail 4 with the igniter labelled. The flame can really go out. Throttle gains a sixth detent, "Relight at 30,000 ft".
- **Analogy line.** "Lighting a match in a strong wind, and then keeping it lit."
- **Hook.** A gas barbecue: click, click, click, whoomph. Turn it down too far on a windy day and it is out, and turning the knob back up does nothing. You have to click again. Both halves of that are in every jet engine.
- **Intuition.** A flame is a race between two rates: how fast the fire makes heat and how fast the flow carries heat away. Interactive picture (the heart of the concept, also used in Try it): temperature across the bottom; an S-shaped curve for "heat the chemistry makes" (almost nothing when cold, a steep rise, then flattening as the fuel runs out); a straight line for "heat the flow carries off", which gets steeper as you push more air through. Where they cross, the flame can sit. There are three crossings: cold (out), hot (lit) and a middle one that is a tipping point.
- **The twist (two beats).** Predict 1: "When is the flame closest to going out: full-power take-off, steady cruise, or pulling the throttles back to idle at the top of descent?" Reveal: the throttle chop. Fuel drops in a fraction of a second, but the heavy spinning compressor keeps pumping air for seconds, so for a moment the mixture is far too lean. The control system's "deceleration schedule" exists to stop this. Predict 2: "The flame blows out. You put the fuel back to where it was. Does it relight?" Reveal: no. Lit and out are both stable for the same settings (hysteresis). Getting back needs a spark big enough to kick the gas over the middle crossing.
- **In the engine.** Two igniters (surface-discharge plugs, about 1 to 2 sparks a second, a few joules each), used for starting, heavy rain and hail, and relight. The relight envelope: a windmilling engine at 30,000 ft feeds the combustor air at about 0.45 bar and −3 °C, with cold, thick fuel; relight is typically guaranteed only below about 25,000 to 30,000 ft and inside a band of flight speeds. Rules that require it: EASA CS-E 910 (relight in flight) and CS-E 790 (rain and hail). Story card: TACA flight 110, May 1988, a 737 that flew into extreme rain and hail on descent toward New Orleans; both engines flamed out and the crew landed without power on a grass levee with no serious injuries. Engine changes and continuous-ignition procedures followed.
- **The maths.** In words: the flame stays if chemistry is faster than the flow. (1) Damköhler number Da = τ_flow/τ_chem; blowout near Da ~ 1. (2) A perfectly stirred flame zone: progress c (0 unburned, 1 fully burned), T = T3 + c (T_ad − T3). Balance: c/τ_res = A P^(n−1) (1 − c) exp(−T_a/T), with T_a ≈ 15,100 K and n ≈ 1.8 (one-step chemistry after Westbrook & Dryer; the constant A is calibrated so that the baseline combustor at ground idle blows out at a primary-zone φ of 0.45). (3) Residence time τ_res = ρV/ṁ. (4) Why altitude hurts: chemistry slows with P^(n−1) and with exp(−T_a/T); spray gets worse; so the stable region shrinks from all sides. (5) Lefebvre's lean-blowout form, for reference: q_LBO ∝ (f_pz/V_pz) · ṁ_A/(P3^1.3 exp(T3/300)) · (D0²/(λ_eff · LHV)): more air, lower pressure, colder inlet and bigger drops all raise the fuel-air ratio at which the flame dies. Worked example: flame-zone residence time at take-off (V = 0.0245 m³, ρ ≈ 5.8 kg/m³, 25 kg/s) ≈ 5.7 ms; at windmill relight (ρ ≈ 0.09 kg/m³, 0.75 kg/s) ≈ 2.8 ms, while the chemistry is slower by (0.45/40)^0.8 ≈ 1/36 before the temperature penalty is even counted.
- **Try it: "Keep it lit".** Two linked charts. Left, the S-curve picture above, drawn live from model (2). Right, the **stability loop**: flame-zone φ against air flow, with the region where a hot crossing exists shaded (computed by sweeping the same model), the smaller ignition loop inside it, and the engine's operating point as a dot with a trail. Controls: air flow, fuel flow, altitude (sets T3 and P3), and a Spark button. Scenarios, each a goal:
  1. **Blow it out and get it back.** Raise the air until the hot crossing vanishes (the 3D flame goes out), bring the air back, see that it stays out, then spark it.
  2. **Survive the chop.** Play a throttle chop from climb to idle: fuel falls in 0.5 s, air in 3 s. The dot dives out of the loop. Set the minimum-fuel floor so it just stays in.
  3. **Rain.** Add water (lowers the flame temperature); the loop shrinks; find the idle setting that survives.
  4. **Relight at altitude.** Engines out at 37,000 ft. The loop is a sliver. Choose a descent altitude and a fuel flow that put the dot inside the ignition loop, then spark.
  Instant feedback is the flame itself, plus a one-line reason whenever it goes out ("Too lean: chemistry now takes longer than the gas stays").
- **Go deeper.** Longwell's well-stirred reactor and loading parameter; Mellor's characteristic-time model; spark kernel growth and minimum ignition energy (quenching distance); ignition probability maps and light-round in annular chambers; lean blowout precursors and active control. Lefebvre & Ballal ch. 5; Glassman ch. 4 (stirred reactors); Ballal & Lefebvre, *Proc. R. Soc. A* 364 (1978) (ignition of sprays); Mastorakos, *Prog. Energy Combust. Sci.* 35 (2009) and *Proc. Combust. Inst.* 36 (2017) (forced ignition); Shanbhogue, Husain & Lieuwen, *PECS* 35 (2009) (blowoff).
- **Check yourself.**
  1. Lean blowout happens when: correct, the chemistry becomes slower than the time the gas spends in the flame zone. Distractors: "the fuel runs out" (there is still fuel, it just leaves unburned); "pressure gets too high" (pressure helps).
  2. Why does an engine need a spark at start but not at take-off? Correct: cold air at low pressure cannot self-ignite or sustain itself; at take-off the 900 K air lights fuel in under a millisecond and the recirculating gas keeps doing it. Distractor: "the igniters run all the time".
  3. After a flame-out at 39,000 ft the crew descends before trying to relight because: correct, denser, warmer air speeds the chemistry and improves the spray, widening the ignition loop. Distractor: "to cool the engine".
  4. Reasoning: a designer makes the flame zone leaner to cut NOx. What happens to the blowout margin in a throttle chop? Correct: it shrinks; the dot starts nearer the bottom of the loop. This is the central trade of b9.

### 5.9 b8 Emissions: NOx, CO, UHC & soot (Advanced; builds on b4)

- **Stage.** Exit stop looking upstream, Emissions layer on. Marks are born where each pollutant forms and a counter at the exit reads g per kg of fuel. Throttle detents show the change from idle to take-off.
- **Analogy line.** "A car's exhaust test: everything that comes out besides CO2 and water."
- **Hook.** The yellow of a candle flame is glowing soot. The headache from a badly tuned boiler is carbon monoxide. The brown haze over a city is nitrogen oxides. A jet engine can make all three, and the fix for one tends to make another worse.
- **Intuition.** Four pollutants, four causes, one table on screen (tap a row to see it in 3D):

| Pollutant | Made when | Worst at | Cure | Which makes worse |
|---|---|---|---|---|
| NOx (NO, NO2) | very hot gas has time: N2 and O2 from the air itself combine | take-off, climb | cooler flame, less time | CO |
| CO | fuel half-burned: too cold or too little time to finish | idle | hotter, longer | NOx |
| Unburned fuel (UHC) | drops or vapour escape the flame, often along the cool wall film | idle, start | better spray, less wall quench | |
| Soot (smoke) | fuel cooks without oxygen in rich pockets | take-off | leaner pockets, better mixing, fewer aromatics | (can raise NOx) |

- **The twist (three beats).** Predict 1: "Jet fuel contains almost no nitrogen. So where does the NOx come from?" Reveal: the air. Above about 1,800 K the flame is hot enough to make the air's own nitrogen and oxygen react. NOx is burnt air. Predict 2: "Raise the flame temperature from 2,150 to 2,580 K. NOx production goes up by: a fifth, double, or nearly 90 times?" Reveal: nearly 90 times. Predict 3: "The international limit on NOx lets an engine with a higher pressure ratio emit: less, the same or more?" Reveal: more. Higher pressure ratio saves fuel and CO2 but makes the inlet air and flame hotter, and the rule writers chose to allow for that. The CO2-versus-NOx trade is written into law.
- **In the engine.** The see-saw: at idle the combustor is cool and CO and unburned fuel are high; at take-off it is hot and NOx and soot are high. Typical emission indices for a modern large engine, about (ICAO Engine Emissions Databank ranges): NOx 4 to 5 g/kg at idle, 10 to 12 on approach, 25 to 35 in climb, 35 to 45 at take-off; CO 15 to 30 g/kg at idle and under 1 at take-off; unburned hydrocarbons 1 to 4 g/kg at idle. The certification test is the landing and take-off cycle (section 2), summed as D_p/F_oo: grams of pollutant per kilonewton of rated thrust.
- **The maths.** In words: NOx is slow chemistry racing a short clock, with a rate that explodes with temperature. (1) Thermal (Zeldovich) route: O + N2 → NO + N (the slow step, E_a ≈ 319 kJ/mol), N + O2 → NO + O, N + OH → NO + H. (2) Rate: d[NO]/dt ≈ 6×10¹⁶ T^−0.5 exp(−69,090/T) [O2]^0.5 [N2]; in mole-fraction terms it grows with √P. (3) Because it never reaches equilibrium, NO ≈ rate × time: halve the time, halve the NOx. (4) CO burns out by CO + OH → CO2 + H, quickly above about 1,700 K and hardly at all below about 1,400 K, so a gas parcel chilled by a wall film keeps its CO. (5) Emission index from mole fraction (section 2). (6) LTO sum: D_p/F_oo = Σ EI_i × fuel flow_i × time_i / F_oo. (7) The limits (ICAO Annex 16 Vol. II, engines over 89 kN, π = overall pressure ratio, g/kN): CAEP/2: 32 + 1.6π. CAEP/4: 19 + 1.6π up to π = 30, then 7 + 2π. CAEP/6: 16.72 + 1.408π up to 30, then −1.04 + 2π. CAEP/8: 7.88 + 1.408π up to 30, then −9.88 + 2π (each rejoins 32 + 1.6π at very high π: 62.5, 82.6, 104.7). Worked example: our engine, F_oo = 306.6 kN, π = 40. Take-off 40 g/kg × 2.576 kg/s × 42 s = 4,330 g; climb 30 × 2.0 × 132 = 7,920 g; approach 11 × 0.5 × 240 = 1,320 g; idle 4.5 × 0.17 × 1,560 = 1,190 g. Total 14,760 g, so D_p/F_oo ≈ 48 g/kN. CAEP/8 limit: −9.88 + 80 = 70.1 g/kN. Margin 31 %.
- **Try it: "Thread the needle".** Chart: flame-zone temperature across the bottom (1,300 to 2,700 K), parts per million up the side (log), with two curves the learner moves: CO (falling with temperature as burn-out speeds up, then rising again at the hot end where CO2 dissociates) and NOx (a ramp that looks like a cliff). A shaded band marks where both are low (about 1,670 to 1,900 K in Lefebvre's classic figure: CO under 25 ppm, NOx under 15 ppm). Controls: flame-zone φ (sets the temperature through the flame-temperature table); residence time (1 to 10 ms); power setting (pressure and T3); mixing quality (how uneven φ is, 0 to 40 %). Model: the zone model below, reduced to one zone. Goals: (1) land inside the window at take-off; (2) switch to idle and watch the window slide and narrow; find a φ that works at idle; (3) worsen the mixing and see NOx appear even though the average temperature is unchanged, because the rich-side pockets are hot. A second tab, **"The see-saw"**, runs the baseline combustor through the four LTO points and plots NOx, CO, UHC and smoke as bars, then places the engine's D_p/F_oo on a chart of the four CAEP lines against pressure ratio.
- **The zone model used by b8, b9, b13 and the Emissions layer** (`B.zones(state)`; illustrative, built to get trends and rough magnitudes right, labelled as such on the page):
  - Three zones in series, volumes 35 %, 25 %, 40 % of 0.07 m³: primary (air = dome + half the primary jets), intermediate (plus the rest of the primary jets, the quench jets and half the cooling air), dilution (all the air). Zone φ_i from the air admitted so far; T_i from the flame-temperature table; τ_i = ρ_i V_i / ṁ_i.
  - Unmixedness: each zone's φ is a clipped normal distribution with standard deviation u × φ_i (u = 0.25 for a spray-fed primary zone, 0.08 premixed, 0.10 further down), evaluated with 11-point quadrature.
  - NOx in a zone: Σ_j w_j · NO_eq,j · tanh(R_j τ_i / NO_eq,j), with the initial formation rate R(φ, T3, P) and NO_eq(φ, T3, P) from the embedded Cantera tables (section 8.1). NO is carried forward and diluted by the air added. For a quench step (b9), add Σ over the φ path from rich to lean of R(φ) × (quench time / steps).
  - CO: leaves the flame at 2 % and relaxes toward equilibrium, CO = CO_eq + (CO_in − CO_eq) exp(−τ_i/τ_CO), with τ_CO = 0.02 ms × (40 bar/P) × exp[15,100 (1/T − 1/2,000)]. A fraction of the flow equal to 0.3 × cooling share is treated as wall-chilled and keeps its CO.
  - UHC: fuel still liquid at the end of the primary zone (from the b6 droplet model) × 0.2.
  - Soot index: Σ_j w_j max(0, φ_j − 1.5)² × (P/40 bar) × burn-out factor exp(−τ_lean/1 ms × exp(−9,000/T_lean + 9,000/1,900)), scaled to a 0 to 50 "smoke number"; multiplied by (aromatics/17.5 %)^1.5 for fuel effects (b13).
  - Blowout margin: from the b7 stirred-reactor model at idle and in the chop. Pattern factor: 0.15 + 0.45 exp(−8 × dilution share). Liner temperature: T_gas − (1 − exp(−cooling share/0.12)) (T_gas − T3).
  - Calibration targets for the baseline split at the four LTO points (tune the three free constants, the NOx rate multiplier, the CO constant and the soot scale, to land inside): NOx 4 to 6, 9 to 13, 25 to 35, 35 to 45 g/kg; CO 15 to 30 g/kg at idle, under 1.5 at take-off; D_p/F_oo 40 to 50 g/kN; smoke number 5 to 12 at take-off.
- **Go deeper.** Prompt NO (Fenimore: CH + N2), the N2O route at high pressure and lean mixtures, NO to NO2 conversion in the plume; soot as a chain: fuel → acetylene → aromatic rings (PAH) → nuclei → surface growth (hydrogen abstraction, acetylene addition) → oxidation by OH and O2; non-volatile particle standards (CAEP/10 and CAEP/11, mass and number, replacing the old smoke number); local air quality versus cruise NOx (ozone made, methane removed). Lefebvre & Ballal ch. 9; Turns ch. 15; Bowman, *Prog. Energy Combust. Sci.* 1 (1975); Miller & Bowman, *PECS* 15 (1989); Correa, *Combust. Sci. Technol.* 87 (1993); Wang, *Proc. Combust. Inst.* 33 (2011) (soot); Lieuwen & Yang (eds.), *Gas Turbine Emissions* (2013); ICAO Annex 16 Vol. II. Notebook 04.
- **Check yourself.**
  1. Thermal NOx is formed from: A) nitrogen in the fuel; B) nitrogen and oxygen in the air at high temperature; C) incomplete combustion. Correct B. C describes CO.
  2. CO is highest at idle because: correct, the flame zone is cool and lean so the last step, CO to CO2, is too slow to finish. Distractors: "there is too little oxygen" (there is plenty); "pressure is high".
  3. Halving the time gas spends in the hot zone will roughly: A) halve NOx and risk more CO; B) halve both; C) change nothing. Correct A.
  4. Reasoning: two combustors have the same average flame-zone temperature, but one mixes badly. Which makes more NOx and why? Correct: the badly mixed one, because the rate is exponential in temperature, so its hot pockets gain far more than its cool pockets lose.
  5. The CAEP limit rises with pressure ratio because: correct, higher pressure ratio cuts fuel burn but raises flame temperature, and the standard trades the two. Distractor: "bigger engines pollute less per kN".

### 5.10 b13 Sustainable aviation fuels (Advanced; builds on b12)

- **Stage.** Fuel path stop; the fuel core's colour shifts slightly (paler) with blend; the Emissions layer shows soot marks thinning as the blend rises.
- **Analogy line.** "Used cooking oil and farm waste, turned into jet fuel."
- **Hook.** In November 2023 a 787 flew from London to New York on fuel made mostly from used cooking fat. The engines could not tell the difference. That is the point, and also the catch.
- **Intuition.** A "drop-in" fuel is one the aircraft cannot distinguish from kerosene, so nothing needs redesigning. The climate gain is not at the exhaust pipe; it is in where the carbon came from. Two animated loops: fossil carbon travels one way, from underground to sky; SAF carbon goes round, from air to plant (or to a capture plant) to fuel to air again, with a leak for the energy used to make it.
- **The twist (two beats).** Predict 1: "A jet burns 100 % SAF. The CO2 leaving its exhaust, compared with fossil kerosene, is: zero, about half, or about the same?" Reveal: about the same (about 3.1 against 3.16 kg per kg of fuel). The saving is in the life cycle. Predict 2: "Why may most SAF only be blended up to 50 %?" Options: it has less energy; it is too clean; it is toxic. Reveal: too clean. Paraffinic SAF has almost no aromatics, the ring molecules that make soot. But old rubber seals rely on aromatics to stay swollen and tight, and the fuel also becomes too light for the density limit. The best property for the climate is the one that sets the limit.
- **In the engine.** What changes in the flame: more hydrogen per carbon, fewer aromatics, so far fewer soot particles (roughly 50 to 70 % fewer at a 50 % blend in flight measurements; Moore et al., *Nature* 543, 2017; Voigt et al., *Commun. Earth Environ.* 2, 2021), a slightly cooler-running liner, and fewer ice crystals in contrails (b14). Slightly more energy per kilogram (about 44.1 MJ/kg) but less per litre (about 33.4 against 34.5 MJ/L).
- **Pathways (cards; ASTM D7566 annexes as of 2024, check the current standard).** HEFA (fats and oils plus hydrogen; 50 %; nearly all of today's supply); Fischer-Tropsch (gasify waste or biomass, rebuild as fuel; 50 %; also the route for e-fuels); alcohol-to-jet (ethanol or isobutanol; 50 %); synthesised iso-paraffins from sugar (10 %); catalytic hydrothermolysis (50 %); Fischer-Tropsch with aromatics (50 %); and co-processing of fats in ordinary refineries under D1655. E-fuel or "power-to-liquid": hydrogen from water by electricity plus captured CO2, joined by Fischer-Tropsch. Scale card: about 300 million tonnes of jet fuel a year; SAF was about 1 million tonnes in 2024, roughly 0.3 % (IATA estimate).
- **The maths.** In words: add up every gram of greenhouse gas from field or factory to exhaust, per unit of energy delivered, and compare with fossil. (1) Carbon intensity CI in g CO2e per MJ; fossil jet baseline 89 (ICAO CORSIA). (2) Blend CI = Σ share × CI. (3) Blend properties mix roughly linearly by volume: density, aromatics. (4) E-fuel: CI ≈ electricity intensity (g/kWh) × 0.61 kWh/MJ (about 27 kWh of electricity per kg of fuel at about 45 % efficiency, 44 MJ/kg). Worked example: a 50 % blend of HEFA from used cooking oil (default 13.9 g/MJ): CI = 0.5 × 89 + 0.5 × 13.9 = 51.5 g/MJ, a 42 % cut. For a 50-tonne fuel load (2.2 million MJ) that is about 82 tonnes of CO2e saved. Second: e-fuel made with 50 g/kWh electricity: 31 g/MJ; with 400 g/kWh grid power: 245 g/MJ, nearly three times worse than fossil.
- **Try it: "The carbon ledger".** Controls: pathway (six cards); blend share (0 to 100 %); for e-fuel, the electricity's carbon intensity (0 to 500 g/kWh). Outputs, all live: (a) **specification lamps**: aromatics (17.5 % × fossil share, must be at least 8 %) and density (800 × fossil share + 757 × SAF share, must be at least 775 kg/m³), so the learner finds the limit near 55 % for themselves; (b) **life-cycle bar** against the 89 g/MJ baseline, split into feedstock, processing, land-use change and transport; (c) **exhaust CO2**, which barely moves; (d) **soot particles** relative to fossil (aromatics ratio to the power 1.5; illustrative, inside the measured range); (e) **what it takes**: tonnes of feedstock or MWh of electricity for one London to New York flight, and the share of world electricity if all jet fuel were e-fuel (about 8,000 TWh, more than a quarter of today's generation). Default CORSIA values to embed (g CO2e/MJ, core plus induced land-use change where applicable; verify against the current ICAO "CORSIA Default Life Cycle Emissions Values" document before publishing): FT from forestry residues 8.3; FT from municipal waste (no fossil content) 5.2; HEFA used cooking oil 13.9; HEFA tallow 22.5; HEFA soybean (USA) 40.4 + 24.5; HEFA palm (closed pond) 37.4 + 39.1; alcohol-to-jet from sugarcane 24.0 + 7.3; from corn grain 55.8 + 22.1. Goals: (1) find the blend limit and say which lamp trips first; (2) build a blend that cuts life-cycle CO2 by at least 40 %; (3) find the electricity intensity above which e-fuel is worse than fossil (about 145 g/kWh).
- **Go deeper.** Feedstock limits and land-use change; book-and-claim accounting; 100 % SAF research (aromatic-free fuels with new seal materials, or synthetic aromatics); hydrogen content as the predictor of soot; fuel effects on lean blowout and ignition (cetane number mattered in the US National Jet Fuels Combustion Program; Colket et al., *AIAA Journal* 55, 2017); cost (roughly 2 to 5 times fossil for HEFA and more for e-fuels, changing fast). ASTM D7566 and D4054; ICAO CORSIA documents; Holladay, Abdullah & Heyne, *SAF: Review of Technical Pathways* (US DOE, 2020); Heyne et al., *Fuel* 290 (2021).
- **Check yourself.**
  1. Where does SAF save CO2? Correct: over its life cycle, because its carbon was recently taken from the air; at the exhaust it emits about the same. Distractors: "it contains no carbon"; "it burns more completely".
  2. Paraffinic SAF makes less soot because: correct, it has almost no aromatic molecules, which are soot's building blocks. Distractor: "it burns cooler".
  3. Two reasons for the 50 % blend limit: correct pair, minimum aromatics for seal swell and minimum density. Distractors include "lower energy per kg" (it is higher) and "higher freeze point" (usually lower).
  4. Reasoning: e-fuel made with coal-heavy grid electricity. Good idea? Correct: no; with roughly 0.6 kWh of electricity per MJ of fuel, anything above about 145 g/kWh is worse than fossil.

### 5.11 b9 Low-emission combustors (Graduate; builds on b8, b5)

- **Stage.** Section view, Temperature layer showing φ on one cut face and temperature on the other. The 3D model can swap between three interiors: conventional, rich-quench-lean (a tight row of large quench holes at x 95 replacing the primary and dilution rows, shorter flame) and lean staged (a bigger swirler cup with a central pilot and an outer main ring, almost no liner holes, 70 % of the air through the dome).
- **Analogy line.** "A gas hob's clean blue flame: burn lean and well mixed, and there is far less NOx."
- **Hook.** You are asked to cut NOx by half. The obvious move is a leaner, cooler flame. Do it, and at idle the flame blows out, CO climbs tenfold, and the combustor starts to hum. Every low-emission combustor is a clever way round that.
- **Intuition.** One map, the most useful picture in the module: mixture (φ) across, temperature up. On it, three territories: a **NOx island** (hot, near-perfect mixtures), a **soot island** (rich, above about φ 1.5), and a **cold shore** (too cool to finish burning: CO, then blowout). The flame's life from injector to turbine is a path across this map. The job is to get from "fuel" to "turbine entry" without crossing an island.
- **The twist.** Predict: "To make less NOx, the first zone of the most common low-NOx design is run: leaner than perfect, exactly perfect, or much richer than perfect?" Reveal: much richer, φ about 1.6. With no spare oxygen there is little NOx, and a rich flame is very hard to blow out. Then the gas is drenched with air so fast (well under a millisecond) that it jumps across the hot, perfect-mixture band before NOx can form, and finishes burning lean. Rich, quench, lean. Second beat: the alternative, burning lean from the start, makes even less NOx but cannot stay lit at idle without a small rich "pilot" flame, and it is prone to self-ignition and to singing (b10).
- **In the engine.** Three cards with real families: **RQL** (Pratt & Whitney TALON, in the geared turbofans; Rolls-Royce Phase 5 in the Trent family); **lean staged** (GE and CFM TAPS, "twin annular premixing swirler", in the GEnx, LEAP and GE9X: pilot only at low power, pilot plus main at high power); **earlier staged designs** (dual annular combustors on some CFM56 and GE90 models). And why fully premixed, prevaporised designs (LPP) have not flown at high pressure ratio: the half-millisecond fuse from b4.
- **The maths.** In words: choose where the air goes, and you choose the path. (1) Zone φ = overall φ / (share of air admitted so far). Worked: at take-off (overall 0.444), a rich zone at φ = 1.6 takes 0.444/1.6 = 28 % of the air; quenching to φ = 0.6 means 74 % admitted in total, leaving 26 % for cooling and trimming. (2) NOx made while crossing the hot band ≈ rate × time spent near φ = 1. Worked: the band from φ 1.2 down to 0.8 is about 40 % of the quench; at about 5,000 ppm/ms, a 0.3 ms quench makes about 600 ppm in the mixing gas, about 440 ppm after final dilution, an emission index of about 24 g/kg. Triple the quench time and it roughly triples. (3) Lean staged at take-off: 65 % of the air through the dome gives φ = 0.68, 2,290 K; at idle (overall 0.16) the same dome would be at φ = 0.25, far below the limit, so the fuel is sent only to a pilot fed by 12 % of the air: φ = 1.3, safely lit. (4) NOx severity scaling often used for comparison: EI_NOx ∝ P3^0.4 exp(T3/194 K) (NASA correlation form), which is why every rise in pressure ratio makes the job harder.
- **Try it: "Certify it".** The φ–temperature map with the live path at the chosen power setting, beside a certification dashboard. Controls: architecture (conventional, RQL, lean staged); dome air share (10 to 75 %); quench or primary jet share; quench speed (0.2 to 2 ms; RQL only); pilot fuel share at low power (lean staged only); liner type (metal needing 28 % cooling air, or ceramic composite needing 15 %). Dashboard, from `B.zones` over the LTO cycle: NOx D_p/F_oo against the CAEP/8 line; CO at idle; smoke at take-off; blowout margin at idle and in the chop; self-ignition margin (premixer time against the b4 table); liner temperature; exit pattern factor; a "may sing" flag for lean premixed settings linking to b10. Goal: **beat CAEP/8 by 30 %, keep the idle blowout margin above 25 %, smoke under 10, liner under 1,150 K, pattern factor under 0.3.** There are at least two winning designs (one RQL, one lean staged), and the conventional layout cannot win. On success the 3D model morphs to the learner's design and the nudge reads "You just made the trade every combustor team makes."
- **Go deeper.** Lean direct injection and multipoint injection; fuel staging logic and its control (k-module link); hydrogen combustors and micromix (n6); catalytic and trapped-vortex concepts; cruise NOx versus LTO NOx; ceramic-composite liners freeing cooling air. Lefebvre & Ballal ch. 9; Mongia, AIAA 2003-2657 (TAPS); Foust et al., AIAA 2012-0936 (TAPS for the next generation); McKinney et al., AIAA 2007-386 (TALON X); Liu et al., *Prog. Aerosp. Sci.* 94 (2017) (review); Lieuwen & Yang (eds.), *Gas Turbine Emissions* (2013).
- **Check yourself.**
  1. Why does a rich primary zone make little NOx? Correct: almost no spare oxygen, and a temperature below the stoichiometric peak. Distractor: "rich flames are cold" (2,270 K at φ 1.6 is not cold).
  2. The make-or-break step of RQL is: correct, quenching fast enough that little gas lingers near φ = 1. Distractors: "the rich zone length"; "the fuel pressure".
  3. Why does a lean-burn combustor need a pilot? Correct: at low power the main mixture would be far below the lean limit; a small richer pilot keeps a flame and burns out CO. Distractor: "to make more thrust".
  4. Reasoning: ceramic liners need less cooling air. Name two emissions benefits. Correct: more air available to lean the flame (less NOx), and less cold film to freeze CO and unburned fuel at the wall.

### 5.12 b14 Contrails & non-CO2 effects (Graduate; builds on b8)

- **Stage.** Exit stop looking downstream; Emissions layer shows soot marks leaving. The bench carries a "sky strip": a small aircraft drawing whatever trail the physics says (none, a short dash, a long spreading band).
- **Analogy line.** "The white trails behind planes, which can warm the planet more than you would think."
- **Hook.** On a cold morning you can see your breath. On a mild one you cannot. Same breath. A contrail is an aircraft's breath, and the sky decides whether it shows, and whether it stays for hours.
- **Intuition.** Engine exhaust is hot and wet (1.24 kg of water per kg of fuel). As it mixes with cold air it cools and dries along a straight line on a temperature-humidity chart. If that line passes through the "fog" region (wetter than liquid water can hold), droplets form on soot particles and freeze at once: a contrail. Whether it then lasts depends only on the air: if the air is already "ice-supersaturated" (humid enough that ice grows, though too dry for cloud to form by itself), the crystals feed on it and the trail spreads into cirrus.
- **The twist (two beats).** Predict 1: "Fit a more fuel-efficient engine. It makes: fewer contrails, the same, or more?" Reveal: more. An efficient engine turns more of the fuel's heat into thrust, so the exhaust is cooler for the same water, and it fogs in slightly warmer air. Predict 2: "Which is the largest part of aviation's present-day warming effect by the standard measure: all the CO2 since 1940, contrail cirrus, or NOx?" Reveal: best estimate, contrail cirrus (about 57 mW/m² against 34 for CO2 and 18 for NOx in 2018; Lee et al. 2021), with honest caveats shown on the card: the contrail figure is uncertain by a factor of about three either way, and the two are not alike, because a contrail's effect ends within hours while CO2's lasts centuries. A small share of flights (in one study, about 2 %) cause most of the contrail warming, mostly at night.
- **In the engine.** What the engine controls: water emitted per unit of heat (fuel type), exhaust temperature (efficiency) and the number of soot particles (about 10¹⁴ to 10¹⁵ per kg of fuel) on which crystals form. Fewer particles means fewer, larger crystals that fall out sooner, which is why low-aromatic fuel (b13) and lean-burn combustors (b9) matter here. What the flight controls: avoiding the thin humid layers, usually by a 2,000 ft change in altitude. Trial card: in a 2023 American Airlines and Google trial of 70 flights, avoidance cut contrail length by about half for about 2 % more fuel on those flights.
- **The maths.** In words: the mixing line's steepness says how much water arrives per degree of cooling. (1) G = EI_H2O · c_p · p / (ε · Q · (1 − η)), in Pa/K, with EI_H2O = 1.24 kg/kg, c_p = 1,004 J/kg/K, ε = 0.622, Q = 43.1 MJ/kg and η the overall propulsive efficiency. (2) Saturation pressures over liquid and ice (Murphy & Koop 2005): e_ice = exp(9.550426 − 5723.265/T + 3.53068 ln T − 0.00728332 T); e_liq = exp(54.842763 − 6763.22/T − 4.210 ln T + 0.000367 T + tanh(0.0415 (T − 218.8)) (53.878 − 1331.22/T − 9.44523 ln T + 0.014025 T)), T in K, e in Pa. (3) Threshold: the temperature T_LM at which the mixing line just touches the liquid curve, de_liq/dT = G; then for air of relative humidity U, T_LC = T_LM − [e_liq(T_LM) − U · e_liq(T_LC)]/G (iterate). A contrail forms if the air is colder than T_LC; it persists if the air's vapour pressure is at or above e_ice. (4) Schumann's fit: T_LM (°C) = −46.46 + 9.43 ln(G − 0.053) + 0.72 [ln(G − 0.053)]². Worked example: 250 hPa (about 34,000 ft), η = 0.35: G = 1.24 × 1,004 × 25,000 / (0.622 × 43.1×10⁶ × 0.65) = 1.79 Pa/K, T_LM ≈ −41 °C. With η = 0.40: G = 1.93, threshold about 1 K warmer. Hydrogen (EI_H2O = 8.94, Q = 120 MJ/kg): G ≈ 4.6 Pa/K, threshold about −30 °C.
- **Try it: "Will it leave a trail?"** The Schmidt-Appleman chart: temperature across (−70 to −20 °C), water vapour pressure up, with the liquid and ice saturation curves, the region between them tinted ("ice grows here"), and the mixing line running from the ambient point up and to the right with slope G. Controls: drag the ambient point (temperature and humidity); altitude (150 to 400 hPa); engine efficiency (0.20 to 0.45); fuel (kerosene, paraffinic SAF with EI_H2O 1.36 and Q 44.1, hydrogen). Verdict, in words and on the sky strip: "No contrail", "Short contrail, gone in seconds" or "Persistent contrail, spreading". Goals: (1) find the warmest air that still gives a contrail at 250 hPa; (2) show that raising efficiency widens the contrail zone; (3) **dodge it**: a second panel shows a humidity profile with one thin ice-supersaturated layer; pick a flight level that avoids it and read the fuel penalty.
- **Go deeper.** Effective radiative forcing versus GWP and GWP*; day versus night and the sign of the forcing; soot-poor regimes where ambient particles and oil vapour take over as nuclei; humidity forecasting as the limiting technology; NOx at cruise (ozone made, methane removed, net warming); hydrogen contrails. Schumann, *Meteorol. Z.* 5 (1996); Lee et al., *Atmos. Environ.* 244 (2021) 117834; Kärcher, *Nat. Commun.* 9 (2018) 1824; Burkhardt & Kärcher, *Nat. Clim. Change* 1 (2011); Teoh et al., *Environ. Sci. Technol.* 54 (2020); Voigt et al. (2021). Notebook 05.
- **Check yourself.**
  1. A contrail forms when: correct, the mixing exhaust passes through saturation with respect to liquid water, then freezes. Distractors: "the exhaust smoke is visible"; "fuel is dumped".
  2. A contrail persists when: correct, the surrounding air is supersaturated with respect to ice. Distractor: "the engine is at high power".
  3. Why do more efficient engines form contrails in warmer air? Correct: less heat in the exhaust per unit of water, so a steeper mixing line. Distractor: "they burn more fuel".
  4. Reasoning: hydrogen aircraft emit no soot and no CO2. Contrails? Correct: likely more frequent (2.6 times the water per unit of heat) but possibly with fewer, larger crystals; the net effect is an open research question.

### 5.13 b10 Thermoacoustic instabilities (PhD / research; builds on b9, i8)

- **Stage.** Whole ring, front view, Sound wave layer. The first circumferential mode runs round the annulus (about 340 Hz for a 2.5 m circumference and sound speed of about 840 m/s in the hot gas), standing or spinning (toggle); flames pulse with it; a scope shows pressure and heat release.
- **Analogy line.** "Microphone feedback squeal, but with fire."
- **Hook.** In 1859 Pieter Rijke put a hot metal gauze inside an open glass tube and the tube sang, loudly, by itself. Put the gauze in the upper half and it is silent. A flame in a combustor can do the same thing, at 180 decibels, and shake hardware to pieces in seconds.
- **Intuition.** A loop: a pressure wave disturbs the fuel and air supply; a moment later the flame's heat release wobbles in response; that wobble makes a new pressure wave. If the heat pulse arrives while pressure is high, it pushes the wave like a parent pushing a swing at the right moment, and the wave grows. If it arrives while pressure is low, it damps it. Animated swing metaphor beside the real traces.
- **The twist (two beats).** Predict 1: "A flame in an upright open pipe. For the pipe to sing the flame must be: in the lower quarter, the middle, or the upper quarter?" Reveal: the lower quarter. In the middle nothing; in the upper quarter it actively quietens the pipe. Timing is everything. Predict 2: "The clean, lean, premixed combustors of b9, compared with old smoky ones, are: less likely, as likely, or more likely to sing?" Reveal: more. A lean flame's heat release is very sensitive to small changes in mixture, and the liner has lost the dilution holes that used to soak up sound. Cleaner made louder.
- **In the engine.** Typical frequencies from about 100 Hz ("rumble") to over 1 kHz; an oscillation of 1 % of a 40 bar chamber is 40 kPa, about 183 dB. Fixes, each shown on the 3D ring: change the timing (move the fuel injection point, change the swirler), break the symmetry (staging fuel round the ring), add dampers (Helmholtz resonators, perforated liners), or active control. Story card: the Saturn V's F-1 engine was cured of instability only after about 2,000 full-scale tests, by adding baffles to the injector face, and was proved stable by setting off small bombs inside it while running (Oefelein & Yang, *J. Propul. Power* 9, 1993).
- **The maths.** In words: sound energy grows if the flame adds more per cycle than the hardware removes. (1) Rayleigh's criterion: growth needs ∮ p′ q′ dt > losses, p′ the pressure fluctuation and q′ the heat-release fluctuation. (2) The simplest flame response (the n–τ model): q′(t) ∝ n · u′(t − τ): the flame answers the flow speed at the injector a time τ earlier. (3) One acoustic mode with the flame at x_f: η″ + 2ζω η′ + ω² η = −K ω² g(x_f) η(t − τ), with g = sin(2π x_f/L) for an open-open tube (the product of the pressure and velocity mode shapes). (4) Its growth rate, to first order in K: σ ≈ ω [ (K/2) g(x_f) sin(ωτ) − ζ ]. (The exact value is the real part of the root of s² + 2ζωs + ω² + Kω² g e^(−sτ) = 0 nearest iω; the flame also shifts the pitch slightly, by about (Kω g/2) cos(ωτ). Checked numerically for this spec: the formula has the right sign and is within about 10 % near the most unstable delay, but can be 40 % out near the neutral points.) Unstable when the bracket is positive: flame in the upstream half and delay under half a period, worst at a quarter period. (5) Convective delay τ ≈ distance from fuel injection to flame / flow speed. Worked example: 340 Hz, period 2.9 ms; fuel injected 30 mm upstream of the flame in 40 m/s flow, τ = 0.75 ms, so ωτ = 1.6 rad and sin(ωτ) = 1.0, the worst case. With K = 0.1, g = 1, ζ = 0.02: σ = 2,136 × 0.03 ≈ 64 per second (integrating the equation directly gives 59; the formula is a first-order estimate), so the amplitude grows a hundredfold in about 75 ms. Lengthen the path to 65 mm (τ = 1.6 ms, ωτ = 3.5 rad, sin negative) and it is stable.
- **Try it: "Make the fire sing".** A tube with a flame you can slide, drawn with its standing wave. Controls: flame position (0 to 1 along the tube); delay τ as a fraction of the period (0 to 1); flame strength K (0 to 0.3); damping ζ (0.005 to 0.05); a "Add a damper" button (adds 0.02 to ζ); and **Hear it** (off by default; Web Audio tone at the tube's pitch whose loudness follows the amplitude, capped at a safe level, with a visible volume control). The bench shows: the scope with p′ and q′ and their product shaded warm where the flame feeds the sound and blue where it fights it (the Rayleigh integral, live); the amplitude growing to a limit cycle (the flame term saturates: replace η(t − τ) by η_s tanh(η(t − τ)/η_s)), integrated in real time as a delay equation (fourth-order Runge-Kutta with a history buffer); and a stability map over position and delay, coloured by the growth rate (computed from the characteristic root by Newton iteration started at iω, not from the first-order formula), with the learner's dot on it. Goals: (1) make it sing; (2) silence it three different ways (move the flame, change the delay, add damping); (3) switch to "Our combustor" (340 Hz, the 3D ring pulsing) and find the fuel-path length that quietens it. A final card: "You have just done, in one dimension, what instability teams do with months of computing."
- **Go deeper.** Flame transfer and describing functions (gain and phase against frequency and amplitude); equivalence-ratio versus velocity coupling; entropy waves and indirect noise; standing versus spinning azimuthal modes and symmetry breaking; non-normality and triggering; network models and Helmholtz solvers versus LES; machine-learning precursors. Rayleigh, *Nature* 18 (1878) 319; Lieuwen, *Unsteady Combustor Physics* (2nd ed., 2021); Lieuwen & Yang (eds.), *Combustion Instabilities in Gas Turbine Engines* (AIAA, 2005); Poinsot, *Proc. Combust. Inst.* 36 (2017); Juniper & Sujith, *Annu. Rev. Fluid Mech.* 50 (2018); Dowling & Stow, *J. Propul. Power* 19 (2003); Noiray, Durox, Schuller & Candel, *J. Fluid Mech.* 615 (2008); Candel, *Proc. Combust. Inst.* 29 (2002). Notebook 07.
- **Check yourself.**
  1. Rayleigh's criterion says sound grows when: correct, heat is released in step with high pressure. Distractors: "the flame is hottest"; "the flow is fastest".
  2. Moving the fuel injection point changes stability because it changes: correct, the time delay between a flow disturbance and the flame's response. Distractor: "the flame temperature".
  3. A Helmholtz resonator helps by: correct, absorbing acoustic energy near its tuned frequency (raising damping). Distractor: "cooling the flame".
  4. Reasoning: the delay is exactly half a period and the flame is at the worst position. Stable or unstable? Correct: neutral from the flame (sin(ωτ) = 0), so damping wins and it is stable; the worst case is a quarter period.

### 5.14 b11 Turbulent combustion modelling (PhD / research; builds on b5, t7)

- **Stage.** Flame face, slowed 20,000×, with the 3D flame shells showing fine wrinkling. In the Try it, the 3D flame's level of detail follows the "resolution dial".
- **Analogy line.** "Forecasting where every flicker of a bonfire will go."
- **Hook.** Weather forecasters cannot track every gust, so they compute the big swirls and estimate the rest. A flame in a combustor has swirls from the size of your hand down to a few thousandths of a millimetre, with chemistry happening in a sheet thinner than a hair. Nobody can compute all of it. The art is choosing what to compute and what to model.
- **Intuition.** Two things turbulence does to a flame, each shown on a "living flame" canvas: big eddies **wrinkle** the sheet (more area, so it burns faster overall); small eddies, if they are smaller than the flame is thick, get **inside** it and thicken or tear it. Which happens depends on two ratios the learner can feel as sliders: how hard the turbulence stirs compared with the flame's own speed (u′/S_L), and how big the eddies are compared with the flame's thickness (l/δ).
- **The twist (two beats).** Predict 1: "Stir a premixed flame with turbulence. Overall it burns: slower, the same, or faster?" Reveal: faster, often ten times, because wrinkling multiplies its area. Up to a point: stir harder still and the gains bend over, then the flame tears and goes out. Predict 2: "The gas temperature at a point swings between 1,400 and 2,200 K, average 1,800 K. Is the average reaction rate equal to the rate at 1,800 K?" Reveal: no. It is about 4 times higher (and for NOx chemistry about 45 times higher), because the rate is exponential and the hot moments count far more than the cool ones lose. That one sum is the whole "closure problem": you cannot put the average temperature into the chemistry.
- **In the engine.** Our combustor's flame: stirring of about 15 m/s, eddies of about 5 mm, flame speed about 1 m/s, diffusive thickness δ = ν/S_L of about 2.5 µm (ν ≈ 2.5×10⁻⁶ m²/s at 900 K and 40 bar), so u′/S_L ≈ 15 and l/δ ≈ 2,000. That puts it right on the line between "corrugated flamelets" and "thin reaction zones" (Ka about 1, rising to about 5 in the shear layers off the swirler). A cost card: resolving every eddy in one injector sector needs a grid spacing of about 2 µm, about 10¹⁴ cells, times a hundred chemical species, times millions of time steps. So industry designs with averaged models (RANS) and large-eddy simulation (LES), and uses direct simulation (DNS) on sugar-cube-sized boxes to learn the rules.
- **The maths.** In words: three numbers place a flame on the map, and one inequality explains why modelling is needed. (1) Turbulent Reynolds number Re_t = u′l/ν = (u′/S_L)(l/δ). (2) Damköhler number Da = (l/u′)/(δ/S_L): big eddies' turnover time over the flame's time. (3) Karlovitz number Ka = flame time / smallest-eddy time = (u′/S_L)^1.5 (l/δ)^−0.5. Ka < 1: eddies cannot enter the flame (wrinkled and corrugated flamelets). 1 < Ka < 100: they enter the preheat layer but not the reaction layer (thin reaction zones). Ka > 100: they break the reaction layer. Our combustor: Re_t ≈ 30,000, Da ≈ 130, Ka ≈ 1.3, and the smallest eddies are l · Re_t^−0.75 ≈ 2 µm across, about the flame's own thickness. (4) Turbulent flame speed: Damköhler's S_T/S_L ≈ 1 + u′/S_L; with bending, Gülder's S_T/S_L = 1 + 0.62 (u′/S_L)^0.5 Re_t^0.25. (5) The closure problem, as the worked example: with T_a = 20,000 K, exp(−T_a/1,800) = 1.5×10⁻⁵, but the mean of exp(−T_a/1,400) and exp(−T_a/2,200) is 5.7×10⁻⁵, 3.8 times larger. With the NOx value T_a = 69,090 K and a swing of 1,700 to 2,300 K the factor is about 45. (6) What each family models: RANS solves for averages and models all turbulence; LES resolves eddies bigger than the grid and models the rest; flamelet models treat the flame as a wrinkled thin sheet whose inner structure is tabulated in advance against mixture fraction Z and its dissipation rate χ; transported-PDF methods carry the full statistics so the chemistry needs no model, at the price of modelling mixing; thickened-flame LES fattens the flame until the grid can see it and corrects the speed.
- **Try it: "The blur dial".** Left: the regime diagram (log-log, l/δ from 0.1 to 10⁴ across, u′/S_L from 0.1 to 10³ up) with the lines Re_t = 1, u′ = S_L, Ka = 1, Ka = 100 and Da = 1 labelled directly, and pins for a candle, a Bunsen burner, a car engine and our combustor. The learner drags a point. Right: the **living flame**, generated from the point: a flame front built as a sum of waves from the eddy size l down to a smallest wrinkle l_G = l (S_L/u′)³ (the Gibson scale), amplitude growing with u′/S_L; the edge blurs when Ka > 1; holes open and flicker when Ka > 100; for Da < 1 it becomes a patchy glow. Readouts: Re_t, Da, Ka, S_T/S_L and the regime name. Then the **resolution dial**, three stops: RANS (the flame becomes a smooth, steady, thick brush: the average), LES (wrinkles larger than a filter width Δ, which is a slider, survive; the rest is smeared), DNS (everything). A cost meter shows cells and rough core-hours for one injector sector at each setting. Goals: (1) drop each of the four pins in its correct regime; (2) find where turbulence stops helping; (3) **pick the cheapest tool** for three real questions: "What is the average exit temperature profile?" (RANS is enough), "Will this combustor sing at 340 Hz?" (needs LES or an acoustic network fed by it), "How does one flame wrinkle make NO?" (DNS of a small box). Each choice gets a one-line reason.
- **Go deeper.** Favre averaging; eddy-breakup and eddy-dissipation models; steady flamelets, flamelet-progress-variable and flamelet-generated manifolds; conditional moment closure; the linear-eddy and one-dimensional-turbulence models; spray and soot in LES; ignition and blowout simulation of full annular chambers; exascale DNS; data-driven chemistry tabulation. Poinsot & Veynante, *Theoretical and Numerical Combustion* (3rd ed., 2011); Peters, *Turbulent Combustion* (2000); Pope, *Prog. Energy Combust. Sci.* 11 (1985); Pitsch, *Annu. Rev. Fluid Mech.* 38 (2006); Veynante & Vervisch, *PECS* 28 (2002); Gicquel, Staffelbach & Poinsot, *PECS* 38 (2012); Boileau et al., *Combust. Flame* 154 (2008); Chen, *Proc. Combust. Inst.* 33 (2011); Borghi, in *Recent Advances in the Aerospace Sciences* (1985).
- **Check yourself.**
  1. Turbulence usually makes a premixed flame burn faster because: correct, it wrinkles the flame and increases its surface area. Distractor: "it raises the flame temperature".
  2. Ka > 1 means: correct, the smallest eddies are smaller than the flame thickness and can enter its preheat zone. Distractor: "the flow is supersonic".
  3. Why can the mean temperature not be used to compute the mean reaction rate? Correct: the rate is strongly nonlinear, so fluctuations change the average. Distractor: "temperature cannot be averaged".
  4. LES differs from RANS in that: correct, it resolves the large, energy-carrying eddies in time and models only the small ones. Distractor: "it needs no models".
  5. Reasoning: you must predict whether a new injector design shifts the flame's time delay (b10). Which tool? Correct: LES (it captures the unsteady flame response); RANS gives only the average.

### 5.15 Glossary (term chips)

One line each, plain words: adiabatic flame temperature; air-fuel and fuel-air ratio; airblast atomiser; annular; aromatics; Arrhenius law; blowout; CAEP; chain branching; contrail; Damköhler number; diffuser; diffusion flame; dilution zone; dissociation; dome; emission index; equilibrium; equivalence ratio; flash point; flashback; freeze point; HEFA; ignition delay; Karlovitz number; lean and rich; liner; LTO cycle; mixture fraction; NOx; pattern factor; pilot; premixed flame; primary zone; quench; Rayleigh criterion; recirculation zone; residence time; RQL; Sauter mean diameter; soot; stoichiometric; swirler; TAPS; UHC; Weber number.

---

## 6. Everyday analogy table and where the twists go

This table appears on the page at `#analogies` (as cards on phone) and each row's first two columns appear at the top of its concept. The twist always sits at the end of Intuition, behind a Predict first, before any equation.

| Id | Concept | Everyday hook (already felt) | The same thing in the engine | The twist (contrary take) |
|---|---|---|---|---|
| b1 | Combustion chemistry | A cake recipe; a candle that "vanishes" | Fuel and air in a fixed ratio, 1 : 14.6 | 1 kg of fuel makes 3.16 kg of CO2. And the engine carries 2.25 times the air it needs to burn it |
| b2 | Flame temperature | A campfire with no heat escaping; a hob flame | The fire is 2,700 K, the turbine gets 1,870 K | The hottest flame is slightly rich, and squeezing the gas makes it hotter |
| b3 | Combustor architecture | Cupping your hands round a match; a fireplace and chimney | Diffuser, swirler, liner, holes | Only a fifth of the air goes in the front door, and pressure falls, not rises |
| b12 | Jet fuels | Petrol versus diesel at the pump; honey from the fridge | Freeze, flash and stability limits | A match dropped in cold jet fuel goes out (never try it). Fuel is the engine's coolant first |
| b4 | Chemical kinetics | Paper in a hot oven: nothing, then flames; rust versus lightning | Ignition delay, premixer limits | At take-off the mixture lights itself in half a millisecond, and between 800 and 1,000 K hotter is slower |
| b5 | Premixed and diffusion flames | Gas hob (blue) versus candle (yellow) | Spray flames are a mix of both | A flame only walks (0.4 m/s). A diffusion flame is always at peak temperature however lean the engine |
| b6 | Atomisation and sprays | Perfume mist versus pouring; a spilt spoonful versus a sprayed one | Airblast injectors, 20 to 60 µm drops | Half the diameter, a quarter of the lifetime. The worst spray is a cold relight, not full power |
| b7 | Ignition and blowout | A gas barbecue: click, click, whoomph; a match in wind | Igniters, relight envelope, deceleration schedule | The flame is nearest death when you pull the throttles back. Once out, restoring the fuel does not relight it |
| b8 | Emissions | A car's exhaust test; candle soot on a spoon | NOx, CO, UHC, soot and the LTO cycle | NOx is burnt air, not burnt fuel. 430 K hotter means nearly 90 times more. The law lets high-pressure engines emit more |
| b13 | Sustainable aviation fuels | Used chip-shop oil; a compost heap's carbon going round | Drop-in blends up to 50 % | The exhaust CO2 is about the same. The blend limit exists because the fuel is too clean |
| b9 | Low-emission combustors | Turning a hob flame clean and blue | RQL and lean staged (TAPS) | To cut NOx, burn much richer first. Every fix steals air from something else |
| b14 | Contrails | Seeing your breath on a cold morning | Mixing line, ice-supersaturated air | A more efficient engine makes more contrails. Contrail cirrus may out-warm aviation's CO2 today, but vanishes in hours |
| b10 | Thermoacoustics | Microphone feedback; pushing a swing in time | Flame and sound feeding each other | The flame must be in the lower quarter of the pipe. Cleaner combustors are louder |
| b11 | Turbulent combustion modelling | A weather forecast; stirring cream into coffee | RANS, LES, DNS, flamelets | Stirring makes a flame burn faster until it tears it apart. The average temperature gives the wrong average rate by 4 to 45 times |

---

## 7. Practical work

Everything here is listed on the page at `#practice` with level, time needed, tools, a download link and a link to the matching Try it. Rule from the README: worked solutions are hidden until asked, and anything with heat or fuel says so plainly and recommends supervision.

### 7.1 Notebooks (`exercises/`)

Format: Jupyter `.ipynb`, Python 3.10+, `numpy`, `matplotlib`, and `cantera` (3.x) where noted. Each notebook opens with the everyday hook, states what you will be able to do, and is split into short tasks. Each task has a "Predict first" markdown cell, an empty code cell with a scaffold, a **hint** in a collapsed `<details>` block, and a **solution cell** that is collapsed by default (cell metadata `{"jupyter": {"source_hidden": true}, "tags": ["solution"]}`) under a markdown line "Worked solution (click the arrow to open)". A second copy with all outputs lives in `exercises/solutions/`. Generate both from one source with `exercises/tools/make_notebooks.py` (uses `nbformat`), and execute every solution notebook in the build check (`jupyter nbconvert --execute`).

Cantera note for the builder: the shipped file `nDodecane_Reitz.yaml` has two phases. Use `ct.Solution('nDodecane_Reitz.yaml', 'nDodecane_IG')`; the default phase is a real-gas model that reactors reject. It has 100 species, includes low-temperature chemistry, and has **no nitrogen chemistry**. `gri30.yaml` has NOx chemistry but no fuel heavier than propane. If network access is available, the Stanford HyChem Jet A mechanism (with NOx) is the better research choice; the notebooks must run without it.

| File | Level | Tools | What the learner does | Answer checkpoints |
|---|---|---|---|---|
| `01_recipe_and_777.ipynb` | Beginner | numpy | Balance C12H23 combustion with a small atom-count solver; stoichiometric FAR; CO2 and water per kg; the 777's air and CO2 per second at cruise; energy per kg against a battery | FAR 0.0684; 3.16 and 1.24 kg/kg; about 30 kg/s of air needed, about 830 kg/s swallowed; 6.6 kg/s CO2 |
| `02_flame_temperature.ipynb` | Intermediate | cantera | Adiabatic flame temperature against φ at 300 K/1 bar and 900 K/40 bar; switch dissociation off by restricting the species list; effect of pressure and T3; find φ for T4 = 1,870 K; plot species at φ = 1 | Table in section 2 (±5 K); φ ≈ 0.44 |
| `03_ignition_delay.ipynb` | Advanced | cantera | Constant-pressure reactor with `nDodecane_IG`; ignition delay (time to +400 K) from 650 to 1,300 K at 1, 10, 20, 40 bar; find the shelf; fit an activation energy on the high-temperature branch; premixer margin at take-off | Table in section 2; 0.46 ms at 900 K, 40 bar; E/R ≈ 16,000 K |
| `04_thermal_nox.ipynb` | Advanced | cantera | A) Burn n-dodecane to equilibrium, then integrate the Zeldovich rate by hand for 0 to 10 ms across φ. B) Build a stirred reactor plus plug-flow reactor network in `gri30` with propane as a stand-in fuel at the same T3 and P3 (`ct.Quantity` for mixing, reactors with `MassFlowController` and `PressureController`); map NO against φ (0.5 to 1.4) and residence time (0.5 to 10 ms); convert to emission index. C) A rich reactor at φ = 1.6, air added in 1, 3 or 10 steps, then a lean reactor: see how quench speed sets NOx | About 120 ppm/ms at φ 0.6 and about 5,000 ppm/ms near φ 0.9 to 1 (900 K, 40 bar); hand formula within a factor of 2 of GRI |
| `05_contrails.ipynb` | Graduate | numpy | Code the saturation curves, G, T_LM and T_LC; draw the chart; test kerosene, SAF and hydrogen and two efficiencies; apply to a provided (clearly labelled synthetic) temperature and humidity profile to find contrail and persistence layers | G = 1.79 Pa/K, T_LM ≈ −41 °C at 250 hPa, η 0.35 |
| `06_droplets_and_sprays.ipynb` | Advanced | numpy | d² law lifetimes; Rosin-Rammler distribution; fraction evaporated against time; Lefebvre's two correlations from idle to take-off; the turn-down problem | 30 µm: 0.8 ms; 100 µm: 9 ms; pressure-swirl about 30 µm at take-off and about 320 µm at idle |
| `07_rijke_tube.ipynb` | PhD | numpy, scipy | Integrate the delayed oscillator; measure growth rates and compare with σ = ω[(K/2) g sin(ωτ) − ζ]; draw the stability map; add saturation and find the limit-cycle amplitude against K | σ ≈ 59 s⁻¹ integrated (64 from the first-order formula) for the worked case; formula within about 10 % near τ = T/4, worse near neutral |
| `08_capstone.ipynb` with `capstone_brief.md` | Graduate | numpy (cantera optional) | See 7.3 | Rubric and model answer |

### 7.2 Kitchen-table experiments (`exercises/kitchen/kitchen_experiments.md`, and cards on the page)

Each card: what you need, what to do (5 steps or fewer), what to predict first, what you should see, why, which concept it proves, and a safety box.

1. **The jumping flame** (b5, b6: vapour burns, not liquid or solid). Light a candle, let it burn a minute, blow it out gently, and bring a lit match into the trail of white smoke 2 to 3 cm above the wick. The flame runs down the smoke and relights the candle. The smoke is wax vapour. *Safety: an adult present; tie back hair and sleeves; candle on a plate away from anything that burns; have a damp cloth to hand.*
2. **Soot on a spoon** (b8: soot comes from rich, air-starved zones). Hold a cold metal spoon for two seconds in the yellow tip of a candle flame, then in the blue base. Black in the yellow, nothing in the blue. *Safety: adult present; the spoon gets hot, hold it with an oven glove.*
3. **Mist versus puddle** (b6: surface area and the d² idea). Water only. Put one teaspoon of water as a single puddle on a baking tray and spray one teaspoon as mist beside it (count the squirts into a cup first to measure). Time how long each takes to dry. No flame, no fuel. *Safety: none needed beyond wiping up. Never spray anything flammable.*
4. **Your own contrail chart** (b14). For two weeks, each morning note the outdoor temperature, the humidity (weather app) and whether you can see your breath. Plot the points. You will find your own threshold line: your breath is a 34 °C, saturated exhaust, and the same mixing-line argument applies. *Safety: none.*
5. **Feedback you can hear** (b10: gain, delay and phase). With a phone on loudspeaker calling a second phone (or a karaoke microphone and speaker at low volume), bring them together until they squeal; change the distance and hear the pitch jump as the delay changes. *Safety: keep the volume low; stop at once if it is uncomfortable.* Optional school-lab demonstration, not for home: a Rijke tube (a metal pipe with a gauze heated by a burner), to be done by a teacher with eye protection and heat-proof gloves.

There is deliberately **no home experiment with liquid fuel**. The page says so, and says why (b12's twist).

### 7.3 Capstone: "Apply it. Design the combustor for a new engine" (`exercises/capstone_brief.md`)

Brief: you are the combustion lead. Three engines need a combustor concept: (A) a twin-aisle engine, pressure ratio 40, T3 900 K, T4 1,870 K; (B) a small regional engine, pressure ratio 22, T3 760 K, short and cheap, many flights a day; (C) a future engine, pressure ratio 60, T3 1,000 K.

Part 1, size the flame zone for engine A (all from this module's equations): choose the number of injectors; split the air; compute zone φ at take-off and idle; estimate liner volume from a 5 ms residence time; check the pressure-drop and jet-speed budget; state the drop size the injector must deliver so 99 % evaporates in the flame zone.

Part 2, choose RQL or lean staged for each of A, B and C and defend it in half a page each, using numbers: NOx margin to CAEP/8 (use the page's "Certify it" tool or notebook 04); idle blowout margin and the throttle chop; self-ignition time at T3 and P3 from the ignition-delay table (note what happens at 1,000 K and 60 bar); thermoacoustic risk and a mitigation; contrail and soot implications; cost and weight.

Part 3, one paragraph: what would change if the fuel were 100 % paraffinic SAF?

Deliverable: a two-page memo (template provided). Rubric (hidden until asked) with five criteria scored 0 to 3: correct arithmetic; trade-offs named on both sides; evidence from at least three concepts; a risk and a mitigation; clarity. Model answers (hidden): A, either works, lean staged gives the larger NOx margin at the cost of staging complexity; B, RQL (robust, cheap, lower pressure makes NOx easier); C, lean staged is squeezed by self-ignition (the fuse falls toward 0.1 ms) so the answer is lean direct injection with very short mixing, or RQL with a very fast quench, and either way NOx is the hard constraint.

### 7.4 `models/`

- `models/combustor.js`: the procedural combustor as a standalone script that defines `window.JetCombustor = { VERSION, PROFILE, build(THREE, {tier, interior}) → {group, parts, layers, setState(state), setLayer(name, on), explode(k), slice(x), dispose()}, field(x, h, s, state) }`. No dependencies except a passed-in THREE r147. The page **inlines an identical copy** between the markers `/*<combustor-model>*/` and `/*</combustor-model>*/` so `index.html` stays self-contained and opens from `file://`; a check (`tools/check_inline.py`, and `__mod.selfTest`) fails the build if the two differ.
- `models/viewer.html`: a bare viewer that loads three.js and `combustor.js` for anyone who wants the model alone (orbit, explode, slice, layers, throttle).
- `models/README.md`: the profile table from section 4.1, the scale (1 unit = 100 mm), the part list, the API, the statement that dimensions are representative, not from any real engine, and how to export glTF with three's `GLTFExporter` if wanted.

---

## 8. Data, files and code organisation

### 8.1 Precomputed tables (`assets/precompute_tables.py` → `assets/b-data.json`, also inlined in the page as `<script type="application/json" id="bdata">`)

Run with Cantera 3.x. Keep numbers to 4 significant figures; target size under 60 KB.

| Table | Grid | How |
|---|---|---|
| `eq` | φ 0.20 to 2.00 step 0.05 × T3 {300, 500, 700, 900, 1,000 K} × P {0.45, 1, 4.5, 14, 40 bar} | Equilibrium at constant enthalpy and pressure. Build one ideal-gas phase from the thermo data of (the fuel, liquid Jet A at 25 °C, enters only through its enthalpy and its atoms): O2, N2, CO2, H2O, CO, H2, OH, O, H, NO, N, NO2, N2O, HO2 (from `gri30`). Store T_ad and mole fractions of CO2, H2O, O2, CO, H2, OH, O, NO. Also store `T_nodiss`: products limited to CO2, H2O, O2, N2 (lean) and CO2, H2O, CO, H2, N2 (rich) |
| `no_rate` | same grid, φ ≤ 1.5 | Take the equilibrium products, zero all nitrogen species except N2, hold T and P in a `gri30` constant-pressure reactor with the energy equation off, read NO at 0.05 ms; store ppm/ms. Also store NO_eq |
| `tig` | T 650 to 1,300 K step 25 × P {1, 4.5, 14, 20, 40 bar} × φ {0.5, 1, 2} | `nDodecane_IG`, constant-pressure reactor, time to +400 K; cap at 2 s |
| `sl` (optional) | φ 0.6 to 1.5 step 0.1 at (400 K, 1 bar), (700 K, 14 bar), (900 K, 40 bar) | `ct.FreeFlame` with `nDodecane_IG`; if any point fails to converge in 5 minutes, drop the table and keep the fitted formula in 5.6 |

The page interpolates linearly in φ and T3 and in log P. If Cantera cannot be run at build time, seed `eq` and `tig` from the checkpoint tables in section 2 (clearly a fallback) and use the Zeldovich formula times 1.8 for `no_rate`.

### 8.2 File tree to deliver

```
modules/06-combustion-fuels-emissions/
  index.html                     the page (self-contained; inlined data and model)
  README.md                      update status and add "how to run" and file list
  models/combustor.js  viewer.html  README.md
  assets/precompute_tables.py  b-data.json
  exercises/README.md
  exercises/01_…08_*.ipynb       learner copies (solutions collapsed)
  exercises/solutions/*.ipynb    executed copies
  exercises/capstone_brief.md  capstone_memo_template.md
  exercises/kitchen/kitchen_experiments.md
  exercises/tools/make_notebooks.py
  tools/check_inline.py
```

### 8.3 Code organisation inside `index.html`

One `<script>` wrapped in a block with guarded boot (an error in one lesson must not blank the page). Namespaces: `B.data` (tables), `B.phys` (pure functions: `tad`, `noRate`, `tig`, `sl`, `zeldovich`, `d2`, `smdSwirl`, `smdAirblast`, `psr`, `zones`, `schmidtAppleman`, `rijke`, `regime`, `caep`, `tankCooling`, `blend`), `B.field`, `B.stage` (3D or 2D), `B.ui` (router, lesson renderer, components), `B.lessons` (content as data: one object per concept with seven parts), `B.quiz`, `B.store`. All physics functions are pure and unit-tested by `__mod.selfTest()`.

### 8.4 Build order (so a broken late step never sinks the page)

1. Shell: tokens, layouts, router, storage, path view, lesson renderer with all 14 concepts' text and quizzes, working in the 2D fallback.
2. `B.phys` with self-tests, then the 14 signature interactives on the bench.
3. 3D combustor geometry, camera stops, explode, picking, proof renderer.
4. Layers: air paths, flame, spray, temperature and slice, emissions, sound wave.
5. Intro, ride, interior morphs for b9, audio for b10.
6. Notebooks, kitchen cards, capstone, models folder.
7. Screenshots, fixes, self-test report in a `BUILD-NOTES.md` beside the page.

Must never be cut: the intro, the 14 signature interactives, the twists, the quizzes, phone layout, the 2D fallback. May be simplified if time runs out (say so in the build notes): outlet guide vanes, bolts and grommets; the b9 interior morph (fall back to recolouring the same geometry); spinning-mode option in b10; the optional `sl` table.

---

## 9. Cross-cutting rules

### 9.1 Learning design

- **One idea per screen.** A part is 1 to 4 screens; a screen is 40 to 90 words plus one visual. Hook, Intuition and In the engine contain no equations.
- **Predict, then see.** Every twist and every Try it starts with a guess. Feedback names what the guess got right before correcting it.
- **Words, symbols, words.** Every equation is preceded by its meaning in a sentence and followed by "so what" in a sentence. Symbols are defined in a list under it.
- **Units.** Beginner and Intermediate parts show °C first with K in brackets, and km/h alongside m/s the first time. The maths uses SI with K. Numbers use thin-space or comma thousands separators and at most three significant figures unless a checkpoint needs four. Everything typical says "about".
- **Honesty labels.** Any chart driven by an illustrative model (the zone model, the flame-speed fit, the burner stability constants, tank cooling) carries a small "Simplified model. Trends are right; exact values are not." Charts driven by Cantera tables say "Computed with Cantera. Flames: Jet A as a liquid. Ignition delays: n-dodecane vapour."
- **Warm-up.** From the second visit, the home card offers "Warm up: 3 questions from what you have learned" drawn from earlier quizzes, weighted toward ones answered wrong (retrieval practice).
- **Time.** Home shows "About 8 hours of lessons and 12 hours of practice. Each idea takes 20 to 40 minutes." Each concept header shows its own estimate.
- **Voice.** Warm, direct, "you" and "we", short sentences, plain words, each term explained once on first use and kept the same afterwards. No exclamation marks; the content carries the excitement. Admit difficulty where it exists ("This one takes most people two goes.").

### 9.2 Accessibility and motion

- Keyboard: every control reachable in a sensible tab order; visible focus rings (2 px, white on stage, ink on sheets); draggable chart points respond to arrow keys; the 3D stage has the keys in 4.4 and an "Describe this view" button that writes a text description to a live region.
- Screen readers: lesson content is real HTML headings, lists and tables; charts have a text summary that updates (`aria-live="polite"`); the quiz announces right or wrong and reads the explanation.
- Contrast at least 4.5:1 for text and 3:1 for chart lines and control outlines, in both themes. Never colour alone: emission marks differ by shape; chart series are directly labelled; stable and unstable regions are hatched differently.
- Touch targets at least 44 × 44 px. Text never below 14 px (charts drop tick labels rather than shrink them).
- `prefers-reduced-motion` (and `#rm`): no camera flights (cross-fade instead), no particle or ribbon animation (static arrows and a still flame), intro as three stills, charts update without tweening, the b3 ride becomes a six-frame storyboard, the b10 scope draws a static cycle. A "Motion" switch in the menu gives the same control to everyone.
- Sound is off until the learner presses "Hear it"; it has its own volume control and stops on leaving b10.

### 9.3 Robustness

- Works from `file://` and from a web server. No network use other than the three.js files and Google Fonts; with both blocked the page still works (2D fallback, system fonts).
- No `?query` parameters anywhere. No cookies. No external images.
- Guarded boot; each lesson and each interactive is mounted inside its own try/catch and shows "This part failed to load. Reload, or carry on to the next part." rather than a blank.
- Resizing and rotating never lose the learner's place; layout recomputes and the camera refits.

---

## 10. Acceptance tests

Nothing ships until every line here passes. Any failure means that part is rebuilt, not patched (README quality gate).

### 10.1 The nine quality-gate questions, made testable

| Gate | Test | Pass when |
|---|---|---|
| 1. Teaches in 30 s | Fresh profile, load, do nothing but tap the one button. Ask a tester what they learned | They can say, in their own words, "flames are slow, the air is fast, so you swirl the air to make hot gas circle back". The intro reaches the home card in 30 s or less. Works in 3D, in the 2D fallback and under reduced motion |
| 2. Do, not read | Audit each concept | All 14 have a working signature interactive with a goal and instant feedback, at least one Predict first, and a quiz. No part is more than two screens of text without something to tap or drag |
| 3. Next step obvious | Walk the whole path using only the filled button | Reaches the capstone without ever needing another control. Every screen has exactly one filled button. A nudge follows every tick |
| 4. A 14-year-old and a PhD both stay | Read b1, b3, b6 as `new`; b10, b11 as `research` | In `new`, no equation or undefined term appears before The maths, and every concept leads with its analogy. In `research`, each concept offers a derivation, a regime of validity, primary references and a notebook. The level filter hides and shows as specified |
| 5. Beautiful and calm | Design review of all screenshots | One accent; shared temperature ramp everywhere; no clipped, overlapping or orphaned text; spacing on an 8 px grid; nothing animates except the flame and what the learner is touching; light and dark both deliberate |
| 6. Perfect on a phone | 390 × 844 and 360 × 740, touch | No horizontal scroll; all text ≥ 14 px; all targets ≥ 44 px; every interactive usable with one thumb; stage and chart visible together while dragging; 3D holds a steady frame rate on Low tier or drops to 2D by itself |
| 7. Has been seen | The screenshot list in 10.2 | Every image captured, reviewed, problems fixed and re-captured; the build notes list each with the renderer used |
| 8. Fully immersive | Explore toggle, lab view, every stop | The combustor fills the screen; orbit, zoom, explode, slice, throttle, heat view and all six layers work; lessons float over the stage and the stage keeps its minimum share (3.6); every signature interactive visibly changes the 3D scene where section 5 says it should |
| 9. Proud beside the best | Side-by-side review against the knowledge tree page and two outside benchmarks of the reviewer's choice | No hesitation. If the flame does not look alive, or any interactive feels like a form with a chart, it goes back |

### 10.2 Screenshots (review every one; "W" = 1280 × 800, "P" = 390 × 844)

Core matrix, each in **light and dark** at **W and P** (4 images each, 36 in all):
1. First screen: the intro at the "Shelter the flame" prompt.
2. First screen: home card after the intro.
3. Path view with the level filter in use.
4. Deep section: b8 Try it, "Thread the needle", mid-interaction.
5. Deep section: b10 Try it singing, with the ring pulsing behind.
6. Deep section: b3 "Take one part away" with the liner burning through.
7. Open detail: b2 The maths with the worked example expanded.
8. Open detail: a twist card revealed (b5), and a quiz with wrong-answer feedback (b9).
9. Practice view with a kitchen card and a notebook card open.

Single checks (dark unless stated): pane layout 820 × 900 home and b6 Try it; explore mode W and P; exploded view with labels W and P; each layer alone at W (air paths, spray close-up, temperature slice, emissions, sound wave); the b3 ride mid-way; flame-out state in b7 at P; b9 with each of the three interiors; b14 chart with a persistent contrail at P light; b11 regime map at P; 2D fallback home, b3 and b8 at W and P; reduced-motion intro at P; search with no match; analogy table at P light; the "this part failed to load" state; 360 × 740 home.

For each: note the renderer (WebGL, proof renderer or 2D fallback), as the tree's build notes do. If real WebGL cannot be captured in the build environment, say so plainly as a known risk and review through the proof renderer.

### 10.3 `window.__mod`

`__mod.selfTest(opts)` returns `{passed, failed, skipped, results: [{name, ok, detail}]}` and logs a table. `__mod.report()` gives state, tier, layout, draw calls and triangles. Also: `go(id, part)`, `setThrottle(name)`, `setLayer(name, on)`, `learnAll(bool)`, `skipIntro()`, `errors()`, `redraw()`.

Checks (group, then what must be true):

- **Data.** Tables present; flame-temperature checkpoints from section 2 within ±5 K; hottest φ between 1.0 and 1.1 at every T3 and P; pressure raises T_ad at φ = 1; ignition delay at 900 K, 40 bar, φ = 1 between 0.40 and 0.52 ms; the shelf exists (delay at 950 K ≥ delay at 900 K at 40 bar); NO rate rises monotonically with temperature; rate ratio between products of φ 0.9 and φ 0.6, per mole of gas, between 70 and 120.
- **Physics functions.** Stoichiometric FAR 0.0684 ± 0.0002; CO2 3.16 ± 0.01 and water 1.24 ± 0.01 kg/kg; emission-index conversion (580 ppm, FAR 0.0304 → 31 ± 1 g/kg); CAEP lines continuous at their break points and CAEP/8 at π = 40 equal to 70.1; d² lifetime of 30 µm between 0.7 and 0.9 ms; both drop-size correlations within 25 % of their four checkpoints; Schmidt-Appleman G = 1.78 ± 0.02 and T_LM = −41 ± 0.7 °C, threshold warmer at higher efficiency, hydrogen G = 4.6 ± 0.1, persistence only when at or above ice saturation; closure factor 3.8 ± 0.2; tank cooling time 7.3 ± 0.3 h; blend limit between 50 and 60 % with aromatics tripping first; e-fuel break-even between 140 and 150 g/kWh; Karlovitz and Damköhler formulas consistent (Re_t = Da² Ka²) and our combustor at Ka between 1 and 2.
- **Stirred reactor and stability.** A hot solution exists at take-off; raising air flow removes it (blowout); lowering it again does not restore it without a spark (hysteresis); idle blowout at φ 0.45 ± 0.03; the stable loop area shrinks monotonically from sea level to 30,000 ft.
- **Zone model.** Baseline lands inside all calibration targets (5.9); NOx rises with T3, with unmixedness and with residence time; CO at idle exceeds CO at take-off by at least 10 times; NOx rises monotonically with quench time; the stored "known-good" RQL and lean staged designs pass "Certify it"; a sweep of 500 random conventional designs never passes.
- **Rijke model.** Time-integrated growth rate within 5 % of the characteristic-root value at 12 sample points (K ≤ 0.1); the first-order formula agrees in sign wherever its bracket exceeds 0.01 in magnitude; the worked case gives 55 to 65 per second; stable for the flame at 0.75 L; a limit cycle exists and its amplitude grows with K.
- **Geometry and stage (3D only; skipped in 2D).** Profiles do not self-intersect; liner lies inside the casing with at least 20 mm clearance; 18 injectors, 2 igniters, 36 + 36 holes per liner; liner volume 60 to 80 litres; triangle and draw-call budgets met on each tier; every camera stop frames its box inside the free rectangle in all three layouts; picking rays hit the right part for all 13 parts; the cutaway exposes five injectors; explode leaves no overlaps; the inlined model's `VERSION` and hash equal `models/combustor.js`.
- **Content.** 14 concepts; each has seven parts, an analogy line, at least one Predict first, one signature interactive mounted without error, 3 to 5 quiz questions, an explanation for every wrong option, at least three references and a level badge on every part.
- **Navigation and storage.** Every hash in 3.1 routes; next-up rule returns the expected concept for six prepared progress states; ticking writes both keys and preserves ids from other modules; profile switch changes what is folded; search finds "swirler", "NOx", "freeze" and the misspelling "combuster".
- **Layout (needs a real layout engine).** No rendered text under 14 px, including canvas text (all canvas drawing goes through one helper that records font sizes); no overlapping labels on stage or charts (bounding-box test); stage share and chrome limits from 3.6; no horizontal overflow at 360 px.
- **Accessibility.** Every interactive element has an accessible name; tab order reaches all controls; token contrast pairs ≥ 4.5:1; under reduced motion no animation runs without user input; sound is off at start.

Run and record: headless with stubbed GL at W, pane and P on each tier; without WebGL; and in a real browser at W and P in both themes. Target: zero failures; skipped only where a check needs something the environment lacks, each explained.

### 10.4 Manual checks

- Read every sentence aloud once. Anything that sounds like a textbook or a brochure is rewritten.
- A person who has never studied engines completes b1 to b3 unaided on a phone.
- A person with a combustion background reads b8 to b11 and the reference lists and finds no factual error; any figure they question is traced to its source or changed to "about" with a range.
- Every notebook runs top to bottom from a clean environment and reproduces its checkpoints.
- Kitchen cards are read by someone outside the project for safety and clarity.

---

## 11. Reviewer's critique of this spec, and what changed

The spec was reviewed against the nine gates as a demanding reviewer would read it. Findings and the revisions made (all already reflected above):

1. **Gate 1. An opening fly-through would be a film, not a lesson.** The brief's starting idea was a combustor the learner flies through. Watched passively, that teaches nothing in 30 seconds. *Decision:* the intro sets up a failure (the flame blows away), asks a question and waits for the learner to press "Shelter the flame"; the single idea is stated in one sentence, and gate 1 is tested by asking a tester to repeat it. The fly-through survives as the b3 ride, where it has a purpose.
2. **Gate 8. "Lessons floating over 3D" could become "a chart app with a 3D banner".** Fourteen bench charts can bury the stage. *Safeguards added:* a minimum stage share per layout; an Explore toggle always one tap away; every signature interactive must drive the 3D scene; four concepts (b3, b7, b9, b10) make the 3D model itself the feedback (parts fail, the flame goes out, the interior morphs, the ring pulses). On review b12 was the weakest here, so it gained visible 3D failures (wax in the manifold, varnish in the injector, a distorted spray).
3. **Gate 2. The fuel and modelling concepts invite tables and lists.** b12 (specifications), b13 (pathways) and b11 (model families) are the three where a lazy build would produce a table nobody remembers. *Decision:* each is built round a task with a discovery: keep the fuel liquid over the pole and find when it cooks (b12); find the 50 % blend limit and the e-fuel break-even yourself (b13); turn the blur dial and do the two-line sum that is the closure problem (b11). The tables remain, but as reference under the task.
4. **Duplication.** The first plan gave both b3 and b9 an air-split control. *Changed:* b3 is about what each part is for (remove it and watch the failure; ride the four air paths); b9 is the only place the split is designed, against certification targets.
5. **Gate 4. Two audiences.** *Rules added:* no equations before The maths; derivations folded for `new`; every research concept has a real model to run (delay oscillator, regime map, stirred reactor) and primary references rather than only a reading list; notebooks at three levels; a time estimate on every concept.
6. **Accuracy. Errors caught by checking while writing.** (a) The first reference-engine table used a fuel-air ratio (0.028) that did not give its own turbine temperature; now 0.029, shown by energy balance, with the other rows rebuilt the same way. (b) The first baseline air split put the primary zone at φ ≈ 2, which is a smoke generator, not a typical design; now 0.20 / 0.20 / 0.32 / 0.28, giving φ 1.4 falling to 1.05. (c) The dissociation effect was first assumed to be 150 to 250 K everywhere; computed values replaced it (about 170 K at 40 bar and 340 K at 1 bar, at φ = 1 and 900 K), and "no dissociation" was redefined properly after a first run that wrongly allowed CO. (d) Flame thickness was used with two definitions; it is now the diffusive thickness throughout, which moved our combustor from "Ka about 5" to "Ka about 1". (e) The thermoacoustic growth rate was first written with cos(ωτ); deriving it from the delay equation gives sin(ωτ), which also matches Rijke's lower-quarter result. A numerical integration then showed the formula is only first-order accurate (59 against 64 per second in the worked case, and up to 40 % out near neutral), so the page's stability map and the self-test use the exact root instead. (f) The Zeldovich hand formula was run against GRI-Mech: within a factor of 2, so the page uses a computed table and teaches the formula as an estimate. (g) The default Cantera phase for n-dodecane is a real-gas model that reactors reject; the spec names the phase that works. (h) The module hook's "300 km/h wind" was reconciled with real speeds (jets about 124 m/s, bulk flow 15 to 40 m/s) and the copy gives both.
7. **False precision.** The zone model behind b8, b9 and b13 is a teaching model. *Rules added:* it is labelled on the page, calibrated to stated ranges, tested for trends rather than values, and shown to two significant figures.
8. **Gate 6. Phone.** Fourteen pins on a 390 px model and seven part tabs would be unreadable. *Decision:* the map becomes the path list on phones; tabs scroll; the stage shrinks but stays visible while a chart is dragged; charts drop ticks rather than shrink text. Pin positions and the six-label limit were added after review.
9. **Safety.** A home Rijke tube (open flame in a metal pipe) was considered and demoted to a teacher-led school demonstration; the home version is audio feedback between two phones. No home experiment uses liquid fuel. The match-in-jet-fuel twist stays because it teaches flash point better than anything else, but it carries a bold "do not try this" and the reason (see open item 12.4).
10. **Scope.** Fourteen interactives, a 3D model with six layers and eight notebooks is a large build. *Added:* a build order that yields a complete, shippable page in 2D after step 2; a "never cut" list and a "may simplify" list; one shared chart kit and one physics module so each interactive is small.
11. **Gate 3.** "Next" needs one definition across profiles. *Added:* a single next-up rule (3.3), used everywhere and tested with prepared states; the rail's station values and each concept's builds-on and unlocks links were tabulated so the builder does not have to invent them.
12. **Still the weakest points** (watch these in the build): the look of the flame shader decides gate 9 and cannot be judged from a spec; b13 leans on charts more than on the 3D scene; the b9 game needs tuning so that winning is hard but fair; and b1's molecule animation must not turn into a chemistry-class cliché (the balance-scale reveal is the part to protect).

---

## 12. Open items and risks

1. **Real WebGL has not been seen in this environment.** As with the tree, 3D can only be reviewed through a proof renderer here. The flame, bloom and emission marks need one tuning pass on a real GPU.
2. **Figures to verify against primary documents before publishing** (flagged "verify" in the text): CORSIA default life-cycle values; the current list of ASTM D7566 annexes and blend limits; CAEP limit formulas (stated from ICAO Annex 16 Vol. II; check the current amendment); the typical emission-index ranges (pull three or four named engines from the ICAO Engine Emissions Databank and show them if network access allows); SAF production share; the contrail-avoidance trial figures.
3. **Shared conventions across modules.** This spec proposes `jet-theme` for theme, shares `jet-tree-learned` and `jet-tree-prof`, uses hashes `#b3` and `#b3-try`, and exposes `window.__mod`. Other module specs written in parallel may differ; the coordinator should settle one convention. The tree page does not yet link to module pages; its concept cards should gain a link to `../modules/06-combustion-fuels-emissions/index.html#<id>`.
4. **The flash-point twist** describes dropping a match into jet fuel. It is framed with a clear warning, but the owner may prefer to replace it with "why does petrol light from a spark across the room and diesel does not".
5. **Kerosene data.** Flame temperature and NO tables use Jet A (C12H23) sprayed in as a liquid at 25 °C. An earlier table used n-dodecane vapour as hot as the air, which made flames up to about 150 K too hot. Ignition delay uses n-dodecane as the stand-in. That is standard practice and is stated on the page, but Jet A's ignition delay in the shelf region differs by tens of percent, and the flame-speed curve is a fit, not data.
6. **Illustrative models** (zone model, burner stability constants, tank cooling time constant, soot index) are tuned by hand to typical values. They are labelled; they should not be quoted as predictions.
7. **Size and effort.** The page will be large (target under 450 KB). If it must be cut, follow 8.4; do not cut interactives to save the 3D extras.
