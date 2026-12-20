# Jet Engine Academy design system

This file is the course's look and behaviour contract. Every learner page follows it: the knowledge tree, the 13 modules, the 7 simulators and the hub. The code behind it lives in the kit:

| File | What |
|---|---|
| `kit/ui/tokens.css` | every colour, size, layer and timing as a CSS custom property |
| `kit/ui/temp.js` (`JetTemp`) | the one temperature colour scale, its text variants and the shared legend |
| `kit/ui/theme.js` (`JetTheme`) | the one light/dark mechanism and the pre-paint snippet |
| `kit/ui/stage3d.js` | the shared 3D stage. Built by the kit/3d lane; section 10 below is the contract it implements |
| `kit/ui/test/*.test.js` | computed checks: anchors, lightness, contrast, colour-vision deficiency, theme precedence. They run in `node tools/test.mjs` |

The knowledge tree is the visual reference. When this file and a page disagree, this file wins, and the page's lane brings the page into line.

Words used here: the **stage** is the full-screen 3D view; a **sheet** is the floating lesson or tool surface over it; the **course bar** is the thin bar at the top of every page; a **panel** opens over a sheet (all variables, assumptions).

---

## 1. Tokens

Use the tokens, never the raw values. A page that needs a value the kit lacks asks the conductor for a token.

### Colour

| Token | Value | Use |
|---|---|---|
| `--stage`, `--stage-raise`, `--stage-glow` | `#0c0f14`, `#171b22`, `#262d38` | the 3D stage and anything drawn on it. The stage is dark in both themes |
| `--ink`, `--ink-2`, `--ink-3`, `--line` | `#f4f1ea` at 100 / 72 / 50 / 16 % | text and rules on the stage |
| `--sheet`, `--surface`, `--tile` | light `#f7f5f0`, `#fff`, `#efebe3`; dark `#14171c`, `#1c2027`, `#242932` | sheet background, raised card, inset tile. They flip with the theme |
| `--s-ink`, `--s-ink-2`, `--s-ink-3`, `--s-line` | flip with the theme | text and rules on sheets |
| `--s-border` | `1px solid var(--s-line)` | the edge of every sheet, the course bar, panels and dialogs |
| `--accent` | `#ff4f00` | **"selected" and nothing else** (owner decision d8a): a pressed pill, the chosen option, the current step, the active tab |
| `--accent-hover`, `--accent-text`, `--s-accent-text`, `--on-accent` | | hover, text and on-fill partners of the accent, under the same rule |
| `--focus`, `--focus-ring` | `#8a63ff`, `0 0 0 3px var(--focus)` | the one keyboard focus ring, on the stage and on sheets in both themes |
| `--temp-0` … `--temp-6` | section 3 | temperature fills on the stage and in charts |
| `--s-temp-0` … `--s-temp-6` | section 3 | temperature-coloured text on sheets (AA in both themes) |
| `--ctl` | `#171b2299` | translucent controls floating on the stage |
| `--q-blade`, `--q-swirl`, `--q-axial`, `--q-rel` | `#56b4e9`, `#e47fbd`, `#2bc49a`, `#f0e442` | quantity colours on the stage: U and ω, Vθ, Cx, W (see "Quantity colours") |
| `--s-q-*` | light `#0068a8`, `#a8407f`, `#00704f`, `#716400`; dark as `--q-*` | the same quantities as text or lines on sheets (AA in both themes) |

The accent rule means:
- **Primary buttons are not orange.** A primary button is filled with `--s-ink` and labelled in `--sheet` (on a sheet), or filled with `--ink` and labelled in `--stage` (floating on the stage). Pages that fill primary buttons with the accent today change this in their lane.
- **Links** are `--s-ink` with an underline, not accent text.
- **Temperatures never use the accent.** `#ff4f00` is not in the JetTemp scale, and the test checks that no temperature colour comes within ΔE00 8 of it.
- **Selected is never colour alone.** A selected control also carries `aria-pressed="true"`, `aria-selected="true"` or `aria-current`, and a second cue: a 2 px accent border, a check mark or bold text.

### Quantity colours

A flow quantity keeps one colour everywhere it appears: in a lesson picture, on the equation board, in a velocity triangle on a practice sheet.

- **U and ω** use `--q-blade`, because U = ωr.
- **Vθ** (swirl) uses `--q-swirl`.
- **Cx** (axial) uses `--q-axial`.
- **W** (relative to the blade) uses `--q-rel`.
- **The absolute velocity V** stays ink.

The hues are Okabe-Ito, so they stay apart under the common colour-vision deficiencies.

Rules:
- **Never colour alone.** Every coloured part still carries its symbol.
- **Never for temperatures.** Temperatures use `--temp-*` only.
- **The accent keeps its one meaning.** In a narrated picture it marks the part the voice is on now.
- **On sheets, use `--s-q-*`**, which flip with the theme.
- **Tests:** `kit/ui/test/quantity.test.js` checks that every value is AA text on the stage and on every sheet colour, and that all four are distinct. `docs/lessons/check.mjs` fails a picture whose `data-q` names a missing token.

`--s-focus` (ink-coloured) is older than `--focus`. It stays only until the knowledge tree's lane moves to `--focus`; new code uses `--focus`.

### Light theme over the always-dark stage

In the light theme, sheets and the course bar use the light surface (`--sheet` or `--surface`) with `--s-border`. The stage stays `#0c0f14`, so a light sheet floats over a dark stage. Text on the stage uses `--ink*`; text on a sheet uses `--s-ink*`. Never put `--s-ink*` text straight on the stage.

### Space, radii, type, sizes

| Token | Value |
|---|---|
| `--sp-1` … `--sp-6` | 4, 8, 12, 16, 24, 32 px |
| `--r-s`, `--r-m`, `--r-l`, `--r-pill` | 8, 12, 20, 999 px. Sheets use `--r-l` corners |
| `--fs-min` | 14 px. The floor for every piece of text, SVG and canvas labels included |
| `--fs-body` | 16 px, body copy |
| `--fs-h3` | 20 px, sheet headings |
| `--fs-display` | 28 px on phone, 36 px from 600 px wide. Hub, act and finale titles only, in `--f-serif` |
| `--ctl-h` | 44 px. The minimum height and width of anything you can press or drag, slider thumbs included (the hit area may be larger than the drawn thumb) |
| `--bar-h` | 52 px, the course bar |
| `--sheet-peek` | 120 px, the bottom sheet's peek height |
| `--side-min`, `--side-max` | 320 and 380 px, the side sheet width clamp |
| `--bp-phone` | 600 px. Below it the page uses the phone layout. CSS custom properties cannot be used in media queries, so write `600px` in `@media` and refer to this token in a comment |

Fonts stay as they are: `--f-ui` (Inter Tight) for interface text, `--f-serif` (Instrument Serif) for display titles, `--f-mono` (JetBrains Mono) for numbers in tables and readouts, with `font-variant-numeric: tabular-nums`.

### Layers

`--z-stage` 0 < `--z-hint` 10 < `--z-sheet` 20 < `--z-bar` 30 < `--z-panel` 40 < `--z-dialog` 50.

The stage is at the bottom. The orbit hint and stage captions sit just above it. The lesson sheet sits above those. The course bar sits above the sheet, so a sheet never covers it. The all-variables and assumptions panels sit above the course bar. Dialogs (load, share, progress code) sit on top. A page invents no other z-index.

### Motion

`--t-fast` 150 ms, `--t-med` 250 ms, `--t-sheet` 420 ms, with `--ease-out` or `--ease-io`. When `JetTheme.reducedMotion()` is true (the OS setting, or `#rm` in the URL), every transition is instant and nothing moves by itself.

---

## 2. Theme: one mechanism

- The classes are `html.theme-light` and `html.theme-dark`. With neither class, the sheets follow the OS through `prefers-color-scheme`. That is the default.
- Precedence: `#theme=light` or `#theme=dark` in the URL hash (for links and screenshots, never saved), then the learner's saved choice under the localStorage key `jet-theme`, then the OS.
- Only sheets, panels, dialogs and the course bar change with the theme. The 3D stage, its background and its exposure never do.
- The one toggle is in the course bar and calls `JetTheme.toggle()`. `data-theme` attributes, `html.light`, page-local theme menus, page-local storage keys and every other theme button retire as each page migrates.
- Code that draws in a theme-dependent way (a canvas chart, say) reads `JetTheme.current()` and re-draws from `JetTheme.subscribe()`.

**Pre-paint snippet.** Every page carries this inline script as the first element in `<head>`, before any stylesheet, so the class is set before the first paint and there is no flash of the wrong theme. Copy it exactly. It is `JetTheme.PREPAINT`, and `kit/ui/test/theme.test.js` checks that this copy matches and that the snippet picks the same class as `theme.js` in every case (96 combinations of hash, saved value, OS scheme and blocked storage).

```html
<script>(function(){var d=document.documentElement,m=/(?:^#|[&,;])theme[=-](light|dark)\b/.exec(location.hash),t=m&&m[1];if(!t)try{t=localStorage.getItem('jet-theme')}catch(e){}if(t==='light'||t==='dark')d.classList.add('theme-'+t)})();</script>
```

`kit/ui/theme.js` itself is inlined with `data-inline` in `<head>`, after the snippet.

---

## 3. Temperature colour (JetTemp)

One scale for every page, 2D and 3D. No page keeps its own ramp, its own copy of the stops or its own GLSL version.

### The anchors

Seven anchors in kelvin. The top anchor is 1,873 K, take-off T4 (owner decision g2b), so the knowledge tree's take-off tour keeps its colours. Colours are interpolated piecewise-linearly in sRGB between anchors, and clamp below 220 K and above 1,873 K.

| Token | K | °C | Meaning | Fill (sRGB) | Linear RGB (three.js) | Fill on stage | Light-sheet text, min contrast | Dark-sheet text, min contrast |
|---|---|---|---|---|---|---|---|---|
| `--temp-0` | 220 | −53 | ISA ambient at 11 km (cruise outside air) | `#2f6fd0` | 0.0284, 0.1590, 0.6308 | 3.94 | `#2c67c2` 4.62 | `#6192db` 4.62 |
| `--temp-1` | 288 | 15 | ISA sea level, inlet on the runway | `#3f9cff` | 0.0497, 0.3325, 1.0000 | 6.77 | `#0066d2` 4.61 | `#3f9cff` 5.15 |
| `--temp-2` | 600 | 327 | mid-HPC; cruise T3 region | `#8fd0ff` | 0.2747, 0.6308, 1.0000 | 11.55 | `#006bb9` 4.64 | `#8fd0ff` 8.78 |
| `--temp-3` | 900 | 627 | take-off T3 (HPC exit) and turbine exit | `#ffd9a0` | 1.0000, 0.6939, 0.3515 | 14.34 | `#985b00` 4.61 | `#ffd9a0` 10.91 |
| `--temp-4` | 1400 | 1127 | cruise T4/T41 | `#ff7a2e` | 1.0000, 0.1946, 0.0273 | 7.38 | `#b74300` 4.63 | `#ff7a2e` 5.61 |
| `--temp-5` | 1650 | 1377 | HPT rotor inlet region (T41) | `#ffc457` | 1.0000, 0.5520, 0.0953 | 12.14 | `#925e00` 4.62 | `#ffc457` 9.24 |
| `--temp-6` | 1873 | 1600 | take-off T4 (combustor exit): white-hot | `#fff1d6` | 1.0000, 0.8796, 0.6724 | 17.19 | `#905f00` 4.62 | `#fff1d6` 13.08 |

Contrast is the WCAG 2.x ratio. "Fill on stage" is against `#0c0f14` (graphics need 3:1). Light-sheet text is checked against `#f7f5f0`, `#fff` and `#efebe3`; dark-sheet text against `#14171c`, `#1c2027`, `#242932` and `#0c0f14`. The minimum is shown.

Five anchors are knowledge-tree colours (`#2f6fd0` is the tree's `--ch-cold`; `#3f9cff`, `#8fd0ff`, `#ffd9a0` and `#fff1d6` are its ramp stops). 1,400 K is module 07 and the Workshop's `--hot`. The tree's old `#ff4f00` stop is gone because the accent now means "selected" only (d8a). In its place, 1,650 K is the yellow `#ffc457`, so the hot end runs orange → yellow → white the way a hot body does.

The shape of the scale: lightness rises from 220 K to 900 K (cold blues to cream), drops from cream to orange between 900 and 1,400 K, then rises again to white-hot at 1,873 K. A colour alone can therefore match two temperatures (for example about 1,000 K and about 1,800 K are both pale warm tones). That is one reason for the rule below that a temperature colour always comes with its number.

### Rules

- **Fills** (the 3D gas, station dots, chart lines on the stage) use `JetTemp.css(T)` or `var(--temp-i)`.
- **three.js** uses `JetTemp.color(T, new THREE.Color())`. It returns linear-light values for `renderer.outputEncoding = sRGBEncoding`. Never pass a CSS hex or `css(T)` to `setRGB` (that is the Transients and Workshop bug: the colour comes out too light). Shaders use the function from `JetTemp.glsl()`, which mixes in sRGB and returns linear light, so 3D matches 2D.
- **Text** coloured by temperature, on a sheet, uses `JetTemp.text(T)` or `var(--s-temp-i)`. Both pass 4.5:1 on every sheet colour in both themes; the test checks every kelvin from 200 to 1,900.
- **Never colour alone.** A temperature colour always sits next to its number and unit. Some text variants are close to each other on purpose (288 and 600 K are both blues; 900, 1,650 and 1,873 K are all browns on a light sheet).
- **Units.** Kelvin first, °C second, as `1873 K` and `1600 °C` (`JetTemp.fmt`). Pages that teach in °C may lead with °C, but the legend always shows both.
- **Colour comes from a real temperature.** Never colour by an invented quantity (the Engine Lab's cycle charts colour lines by a made-up T today; that is a bug its lane removes). Something that is not a temperature (pressure, stress, a variable's min to max) does not use the temperature scale; use a single-hue ramp of `--s-ink` opacity instead.

### The legend

Every temperature view shows the shared legend: `JetTemp.legend(el, { min, max, unit: 'K' | 'C', label: 'Gas temperature' })`.

- A 12 px bar with the scale for exactly `min` to `max`, and a caption with the label and the unit, for example "Gas temperature (K)".
- Ticks at both ends plus the anchors inside the range that are at least 12 % of the bar apart, or the `ticks` you pass. Each tick shows the primary unit on top and the other below (`288 K` over `15 °C`).
- Tick positions come from the same `min` and `max` as the bar, so labels cannot drift from the colours (module 08's legend reads 20 / 700 / 1300 °C on a bar that spans 15–1600 °C today).
- `role="img"` with an `aria-label` naming both ends in both units. Text uses `--s-ink` and `--s-ink-3`, so it follows the sheet theme.
- `JetTemp.legendModel(opts)` returns the same legend as data, for canvas and SVG charts.

### Colour-vision check

The test simulates protanopia, deuteranopia and tritanopia (Machado, Oliveira and Fernandes 2009, severity 1, in linear RGB) and requires every pair of neighbouring anchors to differ by at least ΔE00 10 for every vision type. The colour maths is checked against the published CIEDE2000 test pairs (Sharma, Wu and Dalal 2005). Computed results, closest neighbours per row:

| Vision | 220/288 | 288/600 | 600/900 | 900/1400 | 1400/1650 | 1650/1873 |
|---|---|---|---|---|---|---|
| normal | 15.9 | 14.7 | 41.4 | 26.0 | 23.9 | 19.4 |
| protanopia | 14.3 | 14.8 | 38.3 | 22.3 | 16.1 | 20.1 |
| deuteranopia | 15.0 | 16.5 | 42.4 | 16.7 | 10.3 | 18.4 |
| tritanopia | 14.5 | 11.2 | 40.5 | 25.1 | 18.4 | 17.4 |

The tightest pair is 1,400/1,650 K under deuteranopia (10.3), which is another reason the number always comes with the colour.

---

## 4. The lesson step

Every module teaches in lesson steps, the knowledge tree's pattern:

- **The stage fills the screen.** The engine is the page.
- **One floating sheet** carries the step. There is never a second lesson surface open beside it.
- **Four beats per concept: Hook → Try it → Why → Go deeper.**
- **One primary action per beat**, filled as in section 1. Everything else is a secondary button or a link.

| Beat | Primary action |
|---|---|
| Hook | "Try it" |
| Try it | the interaction itself (the slider, the drag, the switch); no button competes with it |
| Why | "Next" |
| Go deeper | the related simulator link, for example "Open in the Workbench" |

The stage caption (section 10) names what the stage shows at each step.

---

## 5. Layout

### Phone (below 600 px)

Designed at 390 px wide first.
- Controls are at least 44 px (`--ctl-h`). Text is at least 14 px (`--fs-min`).
- One sheet open at a time.
- The stage keeps at least 40 % of the height.

**Budget at 390 × 844:**

| Part | Size |
|---|---|
| Course bar | 52 px at the top (`--bar-h`) |
| Stage | at least 338 px (40 % of 844) |
| Bottom sheet | the rest, at its snap point |

**Bottom sheet** (the pattern 13 pages already use):
- Three snap points: **peek** 120 px (`--sheet-peek`), **half** 50 % of the viewport height, **full** up to the bottom of the course bar.
- **Half is the default for every step.** At half on 390 × 844 the sheet is 422 px and the stage between the bar and the sheet is 370 px.
- The sheet never covers the course bar, even at full.
- A drag handle (a 44 × 44 px hit area around a 36 × 4 px bar) at the top. Drag or swipe between snap points; swipe down goes to peek. **The sheet is never fully hidden.** At peek it still shows the step title and the primary action.
- Keyboard: the handle is a button; Enter or Space cycles peek → half → full → half, and its `aria-label` names the current snap point.

### Wider than 600 px

**Side sheet:** on the right, full height below the course bar, width `clamp(320px, 30vw, 380px)`. The stage takes the rest, and the engine is framed in the free area with `setViewOffset` (section 10).

### Sheet behaviour

- The all-variables panel and the assumptions view open as panels over the sheet (`--z-panel`) and close back to it. One sheet open at a time still holds: the panel replaces the sheet's place, it does not sit beside it.
- On phone a panel opens full height below the course bar; on desktop it opens over the side sheet at the same width or wider (up to 480 px).
- **Focus order:** course bar → stage → sheet. Opening a panel moves focus to the panel's heading. **Escape** closes the panel and returns focus to the control on the sheet that opened it. Escape in a dialog closes the dialog and returns focus to its opener.

### Dense simulator tables at 390 px

Stacked rows: the label above the value, one row per variable, full width. No horizontal scroll. The 14 px minimum holds for labels, values and units. Numbers right-aligned in `--f-mono` with tabular figures. From 600 px a table may use columns again.

---

## 6. The course bar

Floats over the stage at the top of every page, `--bar-h` high, light or dark surface by theme, with `--s-border` along its bottom edge and `--z-bar`.

| | Phone | Desktop |
|---|---|---|
| Shown | previous, page title, next, overflow menu | hub, previous, page title, next, related simulator, theme toggle |
| Overflow menu | hub, related simulator, theme toggle (and "Copy progress code" on the hub) | none |

- Previous and next are disabled (not hidden) on the first and last page.
- The title is the page's short name, truncated with an ellipsis, never wrapped.
- Every link carries the learner's progress and engine in the fragment (`#jp=…&deck=…`; kit/course, step 7).
- All items are 44 px targets.
- **Back to unit:** a simulator opened from a unit's Do (`#deck=…&return=<unit URL>`, kit/sim/README.md "Temporary deck") shows "‹ Back to unit <id>" as the first item when the return is valid, on phone and desktop; on a phone it takes the place of previous. An invalid return shows nothing.

---

## 7. The hub

**First visit** (no learned concepts):
1. "Start Act I" as the one primary action, above the fold.
2. The acts overview.
3. ESN 011's traveller, with every line unsigned.
4. "Get news and the instructor pack": a secondary button that opens a pre-written email (`mailto:` with subject and body), with the address also shown as plain text.

**Returning learner:**
1. "Continue: <concept or step>" as the primary action, above the fold.
2. The acts with progress.
3. The traveller, with signed lines.
4. "Get news and the instructor pack": a secondary button that opens a pre-written email (`mailto:` with subject and body), with the address also shown as plain text.

**States:**
- **Act complete:** a check mark and the date it was completed beside the act.
- **Finale reached:** a finale card above the acts.
- **Progress in the link conflicts with stored progress:** the hub shows the union (progress never shrinks) and a one-line note, for example "Added 4 concepts from your link."

Act and finale titles use `--fs-display` in `--f-serif`.

---

## 8. Simulator states

Every simulator (the kit/sim standard, step 6) shows these states the same way:

| Situation | What the learner sees |
|---|---|
| Out-of-range input | The value is clamped and a one-line flag appears beside the field, naming the limit: "Clamped to 2,000 K (the most this model allows)." |
| A solve that does not converge, or is infeasible | The last good result stays, greyed (`--s-ink-3`), and the solver's message shows at the top of the results. |
| A variable search with no hits | "No variable matches" with a clear button. |
| A clipboard write that fails | The share text appears in a selected, read-only field to copy by hand. |
| Switching units while editing | The field being edited is committed first, then converted. |
| A JSON file that fails to load | An inline message in the load dialog, naming the field. Nothing resets. |

**Engine deck messages** (`#deck=`, kit/sim/deck.js). Each is one line at the top of the sheet, dismissible, never a modal:

| Case | Message | Behaviour |
|---|---|---|
| Damaged link (over 8 KB, not base64url, not JSON, or bad checksum) | "This engine link is damaged. Showing the standard ESN 011." | loads the default ESN 011 deck |
| Newer version | "This engine was made with a newer version of the course. Showing the standard ESN 011." | loads the default deck |
| Older version, migrated | "This engine was made with an older version of the course. These fields got default values: <fields>." | loads the migrated deck |
| A field out of range | "<Field name> was <value>; set to <limit>, the nearest allowed value." | clamps; one notice per field |
| Unknown or non-finite field | "<field> was not recognised and was left out." | drops the field |
| An engine type the page does not support | "This engine type opens in the Workbench." with the link | loads the page's own default engine |

---

## 9. Engine Lab: the Workbench's guided Act II view

Under owner decision g1a the old Engine Lab code retires. Act II enters the Workbench through a guided view, opened by `#act=2`, titled **"Engine Lab"**, so the story copy stays. This view is specified before the pilot (step 10) builds it. The Workbench's Act VI banner ("You just followed ESN 011 through its life") shows only in the full Workbench, never in this view.

### Layout

The house layout: the 3D stage (ESN 011 cutaway, your frozen cycle, air left to right) with one sheet. On desktop the sheet is the side sheet; on phone it is the bottom sheet at half.

### The default view: about 20 variables

- About 20 variables in labelled groups: **Flight condition**, **Fan and bypass**, **Core compressors**, **Combustor**, **Turbines**, **Losses and bleeds**.
- Seeded from module 03's frozen cycle and labelled **"Your engine from Cycle"** at the top of the sheet. With no deck in the link, the standard ESN 011 loads and the label reads "Standard ESN 011".
- A **"Show all variables"** action (with the count, for example "Show all variables (62)") opens the full all-variables panel over the sheet (section 5).

### "Match the real engine"

The view's main task, in the sheet, top to bottom:

1. Title "Match the real engine" (`--fs-h3`) and one line: "Your frozen cycle from Cycle, ESN 011. Tune it until it passes through a real engine's certification test points."
2. **Fuel-flow chart.** Y axis "fuel flow, kg/s"; X axis "thrust setting: 7% · 30% · 85% · 100%" (of each engine's own rated sea-level static thrust). The model's fuel-flow line, and **4 target rings** at the comparator's cited points.
   - A ring is filled when its point is within 2 %, open when it is not.
   - A point that does not solve shows a **grey ring** (`--s-ink-3`, dashed) with "no solution" or the name of the limit it breaks beside it. It counts as a miss.
   - Ring size is at least 12 px; each ring has a text equivalent in a visually hidden table under the chart (point, target, model, error).
   - Out-of-class engines (more than ±25 % rated thrust or ±2 BPR from the comparator) plot fuel flow per unit thrust instead, labelled "compared per unit thrust", with one line saying why.
3. **Score line**, in `--f-mono`, `aria-live="polite"`: **"Match k / 4 within 2% · RMS x.x%"**. With an unsolved point: "Match k / 4 within 2% · RMS x.x% (incomplete, n of 4)".
4. **5 calibration sliders:** Fan efficiency, HPT cooling bleed, Combustor pressure loss, Fan flow capacity, Bypass nozzle area. Their ranges stay inside the core's physical health ranges, so the best reachable match is printed honestly (see the gap line). Each shows its value and unit on the right in `--f-mono`, has a 44 px hit area, and is bounded by the registry range for its `cal` modifier. Moving a slider re-solves the four points and updates the chart and the score.
5. "Show all variables (n)".
6. **"Lock calibration"**: the one primary action, filled with `--s-ink` (not the accent; the wireframe's orange button predates decision d8a). Always allowed. It writes the `cal` block into the deck and labels the engine "calibrated, RMS x.x%" (or "calibrated, incomplete"). It signs no traveller line.
7. Source line: "Source: ICAO Aircraft Engine Emissions Databank (cited). Your engine travels in the link." The installation is stated: "Sea level, Mach 0, ISA; no cabin bleed, no power offtake (ICAO certification conditions)."
8. If the standard ESN 011 does not reach all 4 points within RMS 5 %, the gap and its cause are printed under the chart (for example "7% point: below idle on the generic maps").

### "Try changes"

A collapsible section below the match task, closed by default, titled "Try changes".
- Edits a **scratch copy** of the design. Thrust, fuel flow and every limit update live.
- The scratch copy is never written to the deck. While it differs from the frozen engine, the sheet shows a one-line banner "Trying changes. Your frozen engine is unchanged." in `--tile`.
- **"Back to my frozen engine"** discards the scratch copy and returns every field and readout to the frozen engine. It is a secondary button, shown only while there are changes.

---

## 10. The 3D stage (contract for kit/ui/stage3d.js)

The kit/3d lane builds `kit/ui/stage3d.js`; this section is what it must do. Module 02 (three r160 ES modules, its own orbit code) does not use it and is recorded as an accessibility exception for its own lane.

### Renderer

- three **r147** (owner decision d7a), from `cdn.jsdelivr.net/npm/three@0.147.0`.
- Perspective camera, **FOV 30**.
- **ACES Filmic** tone mapping at exposure **1.05**, **sRGB output** (`outputEncoding = sRGBEncoding`). With a post-processing composer, tone mapping runs in the final pass.
- Environment: `PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)`.
- Background `#0c0f14`. **The stage is always dark, in both themes.**
- Colours from JetTemp only, as linear light (section 3).
- **Air flows left to right on +x** (inlet at negative x), camera on +z.
- Pixel ratio capped at **2 on desktop, 1.5 on phone**.
- The engine is framed in the area the sheet leaves free (`setViewOffset`).

### Camera control

- **No pan.** Vertical orbit (polar angle) limited to **38–122°**. No autorotate by default.
- Reduced motion: autorotate and camera flights are off; every view change is instant.

### Keyboard orbit

- The stage element has `tabindex="0"`, `role="application"` and an `aria-label` that names the keys: "3D engine view. Arrow keys turn the engine."
- **Left / right arrows** turn 5° of azimuth. Azimuth is unbounded and wraps.
- **Up / down arrows** turn 5° of polar angle, clamped to 38–122°.
- Each step is instant, never animated.
- Arrow keys call `preventDefault` only while the stage has focus, so they still scroll the page otherwise.
- The focused stage shows the focus ring (`--focus-ring`, inset so it is not clipped).
- The key-to-angle logic is a pure function in stage3d.js, tested in node (40 presses up and 40 down stay within 38–122°). The real key presses are tested in tier 1.

### Orbit hint

- Shown on the **first focus of the stage per page visit**, bottom-left of the stage, at `--z-hint`.
- The line reads exactly: **"Arrow keys turn the engine"**.
- `--ctl` background, `--ink-2` text, 14 px, `--r-s` corners.
- Hidden after the first arrow-key press, and not shown again on that visit.

### Stage caption

An `aria-live="polite"` caption, driven by the lesson step, names what the stage shows, for example "Cutaway of ESN 011 at take-off, coloured by gas temperature." It updates when the step changes, not on every frame.

### States

| State | What happens |
|---|---|
| No WebGL | The stage shows the page's static poster image and one line: "This device can't show the 3D view. The lesson works without it." The sheet and every lesson still work. |
| Loading | The poster shows until the first frame is drawn, then cross-fades to the live stage over `--t-med` (instant with reduced motion). |
| WebGL context lost | The poster returns with a "Reload view" button that rebuilds the renderer. |
| Reduced motion | Autorotate and camera flights off; view changes instant. |

### Frame-budget watchdog

Module 07 shipped at 0.3 fps on a real GPU; this is the guard.
- After **30 consecutive frames over 33 ms**, lower the pixel ratio by **0.25** (floor 1) and log once to the console.
- After **120 frames under 20 ms**, raise it back by 0.25, up to the cap.
- The QA harness turns the watchdog off (pixel ratio pinned) in its screenshot pass.
- There is **no learner-visible "reduce effects" control** in Phase 2. The pixel-ratio step is the only response.

---

## 11. Accessibility checklist

Every page, before its lane's READY:
- Text ≥ 14 px; body 16 px; contrast ≥ 4.5:1 for text and ≥ 3:1 for graphics and focus rings, in both themes.
- Every control ≥ 44 px and reachable by keyboard in the order course bar → stage → sheet; Escape closes panels and dialogs back to their opener.
- `--focus-ring` visible on every focusable element (`:focus-visible`).
- No meaning in colour alone: temperatures carry numbers, selected carries a state attribute and a second cue.
- `aria-live` for the stage caption and for scores and solver messages; never for values that change every frame.
- Reduced motion honoured everywhere.

## 12. What the QA harness cannot catch

Tier 1 of the QA harness (`tools/qa/`) runs headless Chrome with SwiftShader, a software renderer. **It cannot catch GPU-only defects:** real-GPU frame rate, driver and shader differences, bloom and material look, or a render loop that only stalls on hardware. Those are caught by tier 2, the conductor's real-GPU check at the merge gate, for every page with a 3D stage.
