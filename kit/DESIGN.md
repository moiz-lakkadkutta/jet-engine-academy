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

**Lesson thermometers.** A lesson picture that shows a temperature as a thermometer uses `JetPics.thermometer` (`kit/lesson/pics.js`; see kit/README.md, "Pictures library (JetPics)"). Its column and bulb are filled with `JetTemp.css(T)`. Beside the tube is the JetTemp scale, with the shared legend's ticks from `JetTemp.legendModel`, and the value is labelled with `JetTemp.fmt`. A unit never draws its own temperature ramp.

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
| Go deeper | the concept's unit button when the concept has a unit (section 13, "Module concept card"); otherwise the related simulator link, for example "Open in the Workbench" |

The stage caption (section 10) names what the stage shows at each step.

**Amendment (K1): module steps and unit pages.** The rules above are for the lesson steps on a module page. A concept that has a unit keeps its four beats and its step text on the module page: the step text is the summary, and the unit is the deep path. The unit itself is a separate page, defined in section 13. It uses the same layout as a module: the stage, one sheet, and one primary action per state.
- **Go deeper with a unit.** The unit button is the primary action, and the simulator link becomes a secondary button. The one exception is when the unit is mastered and nothing is due: then the unit button is secondary and the simulator link is primary again.
- **No unit.** A concept with no unit shows no unit button and no dead link.

---

## 5. Layout

### Phone (below 600 px)

Designed at 390 px wide first.
- Controls are at least 44 px (`--ctl-h`). Text is at least 14 px (`--fs-min`).
- One sheet open at a time (the named rule in section 13, which holds at every width).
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
- **Watch on a small upright phone** (under 820 px high: a phone with its browser's bars shown; `.u-brief`, and `.u-lean` on a step that asks nothing): on a step that asks nothing, half ends just under the row of Back, Play and Next (about 153 px), and the picture gets the rest: 150 px or more at 390 × 664, 130 px at 360 × 640. The progress track, the heading and the words follow below the row, one pull up. A step with a question or a card takes half the window. On a step with a question (`.u-asks`) the stage gives its picture the room of the chapter's name, the third caption line and the wide gaps: 130 px or more at 390 × 664, 120 px at 360 × 640, with every label shown (`kit/lesson/test/visible.mjs`). The height is judged when Watch opens, at each step and when the phone is turned, never in the middle of a step. The sheet moves only when the step changes, once, in `--t-sheet` (reduced motion: at once), never under a finger on the handle or an open keyboard. A height the learner chose stays until they change step; at peek they go on at peek. layout.mjs L11 checks it.
- The sheet never covers the course bar, even at full.
- A drag handle: a 36 × 4 px bar; on a unit page the whole strip above the tabs takes the finger, elsewhere at least 44 × 44 px. Drag or swipe between snap points; swipe down goes to peek. **The sheet is never fully hidden.** At peek it still shows the step title and the primary action.
- **On a unit page the sheet's text moves it too:** a swipe up raises the sheet first and then scrolls, in one movement; a swipe down at the top of the text lowers it one snap point. Back at half height on a question of the Watch, the question and its answer are in view again; the learner’s next step starts at half height. A sideways swipe, a slider, the drawing pad, the box being typed in, two fingers, a zoomed page, selected text and an open keyboard keep the finger to themselves. Checked with real touches by `kit/lesson/test/swipe.mjs`.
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
1. "Start Act I" as the one primary action, above the fold. It opens unit f1, and the line beside it names the unit and its minutes.
2. The acts overview. Under a chapter's row, a link to each of its live lesson units (`JetCourse.UNITS`), whether the chapter's own page is in the new course or not. Under its heading, "All units": a secondary button to the list of the lesson units (docs/lessons/index.html), for first-time and returning learners alike.
3. ESN 011's traveller, with every line unsigned.
4. "Get news and the instructor pack": a secondary button that opens a pre-written email (`mailto:` with subject and body), with the address also shown as plain text.

**Returning learner:**
1. "Continue: <concept or step>" as the primary action, above the fold. Someone who has only worked in lesson units goes on with the first unit started and not finished ("Continue: <unit title>"), then with the next one not started ("Start: <unit title>").
2. The acts with progress, and each live unit's own ("2 of 4 skills mastered", "✓ Mastered").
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

---

## 13. Unit page and player

A **unit** is the deep path for one concept. Examples are m1 "One equation runs every fan" and the f-units in module 00. Each unit is one self-contained page, `modules/NN/units/<unit>.html` (built by P2), and it has four parts: **Review → Watch → Practise → Do**. This section is the contract for the unit page, its player, and the module concept card that links to it. The reference is m1 as it is on origin/main (`docs/lessons/turbo/m1/`, player in `kit/lesson/`). Where m1 differs from this section, this section wins, and the unit's lane (or P2, for the player) brings m1 into line.

**Mockups (owner-approved):** the unit page is **Stage** (`design/units/unit-b.html`) and the concept card is **Footer row** (`design/units/card-a.html`). `design/units/index.html` shows the pair live at 390 and 1280 px, in light and dark, with every state below one click away. Screenshots are in `design/units/shots/`. The variants the owner did not pick are kept in `design/units/rejected/` for the record. They are not a reference.

### Layout: stage and sheet

The unit page uses the house layout of sections 4 and 5. The always-dark stage holds the picture, and one sheet holds the words and the one primary action.
- **Phone (below 600 px):** the stage sits under the course bar and keeps at least 40 % of the height. The sheet is the bottom sheet at half, with its three snap points and drag handle (section 5).
- **Desktop:** the stage fills the space left of the side sheet, which is `clamp(320px, 30vw, 380px)` wide, full height below the course bar.
- **On a route,** the top of the sheet is a segmented control with the four parts: Review, Watch, Practise, Do. It has 44 px targets. The current part carries `aria-current="page"` and an accent underline (selected). A done part carries ✓ and a visually hidden ", done". The control sticks to the top of the sheet while the sheet scrolls.
- **What the stage shows:** the unit's hook picture on the home, the Watch picture on `#watch`, and the problem's triangle (labels only, no values) on `#practise`. On `#do` it shows the live model, and on `#review` the hook picture. Its `aria-live` stage caption (section 10) names what it shows. On the home, the hook picture is whole from the first frame, with its numbers at their end values, and only its own loops run. It is still with reduced motion, on `#review`, while another part is open and while the tab is hidden. Every unit's opening picture has a gentle loop of its own.

### One page, four routes

| Route | Part | What it holds |
|---|---|---|
| (none) | Unit home | The hook, the one primary action, the four parts with their status, then outcomes, textbook map, notation and results as closed disclosures |
| `#review` | 1 · Review | "Check what you already know": retrieval questions on the units this one builds on. A miss links to the lesson that teaches it. Nothing counts against the learner. This is m1's "Check", a warm-up before the Watch (owner decision). **Spaced review is not this route:** it stays on its own review page, which the unit home links to when skills are due. |
| `#watch` | 2 · Watch | The narrated, voice-synced lesson (the player) |
| `#practise` | 3 · Practise | The skill ladder: worked, then guided, then on your own |
| `#do` | 4 · Do | The design task: predict, then test on the live model. Where the brief names a simulator deck and K2's return contract has merged, Do links out (see "Do in a simulator") |

- **One document.** A route swaps the part in place. It never loads another HTML file. `watch.html` is retired into `#watch`.
- **Routes share the fragment** with the course's other keys, for example `#watch&theme=dark` or `#practise&jp=…`. The route is the first key, and the other keys keep their meanings (`theme`, `rm`, `jp`, `deck`). A route the page does not know opens the unit home.
- **Every route change is a history entry** (`pushState`, or an `<a href>` to the fragment). Browser Back steps back through the routes the learner visited, then back to the page they came from. A route change never replaces the entry. The only exception is a redirect from a retired URL, which uses `replaceState`.
- **On a route change**, focus moves to the part's heading (`tabindex="-1"`), the page scrolls to the top, and the document title becomes "<Part> · <unit id> · <unit title>". The Watch pauses when the learner leaves `#watch`, and it keeps its place.
- **Deep links work cold.** Opening `…/m1.html#practise` draws the course bar, the parts navigation and Practise, with no stop at the unit home first.

### The course bar on a unit page

The course bar is the section 6 bar, with the theme pre-paint snippet (section 2) as the first element in `<head>`. On a unit page:

| | Phone | Desktop |
|---|---|---|
| Shown | **Back**, unit title, overflow menu | hub, **Back**, unit title (or "<Part> · <unit id>" on a route), theme toggle |
| Overflow | hub, theme toggle | none |

- **Back always leads to the owning module's concept**: `modules/NN/index.html#c=<concept id>`. That module page opens on that concept's step, at the Go-deeper beat. Back reads "‹ <module short name>", and its `aria-label` names the module and the concept. It is never "the previous page" and never browser history. Browser Back does that.
- A unit page has no previous or next buttons, because a learner reaches a unit from its concept, not in a sequence.
- The links carry `#jp=…&deck=…` as on every page (section 6).

### The unit home

- **Top to bottom:** an eyebrow ("Unit m1 · Turbomachinery"), the title in `--f-serif` at `--fs-display`, then the hook. The hook is a moment in ESN 011's story that poses the question the unit answers, in at most 3 lines on phone. After the hook come the one primary action, then the four parts with their status, then the closed disclosures.
- **The one primary action, by state:**

| State | Label | Goes to |
|---|---|---|
| Not started | "Start the unit"; in a unit that opens on Review, the line under it reads "Here for the story? Go straight to Watch." | `#review`; the line: `#watch` |
| In progress | "Continue: <next part>" | the first part not done |
| Mastered | (the end screen replaces the home; see below) | |

- **Each part row** shows its number, its name and one status line: the time it takes before it is started ("Derive Euler's equation · 4 min"), and its progress after that ("2 of 6 skills mastered", "Watched", "Passed"). A done part shows ✓ and a state in words (never colour alone). A unit with exam depth has it as the last row, open from the start: "Exam depth", "Optional, for engineering students". It is never "Up next", does not count toward mastery, and shows ✓ and "done" when its skills are mastered. The next part is marked "up next" in text, or with `aria-current="step"` and a second cue.
- **Practise's row** shows progress from the first finished problem, or once Watch is done: "1 of 6 skills mastered · 8 of 12 problem types done", each half whole, and no dot at a line end. Under it is one ring per skill (`JetPractice.ring(id)`, not before the first problem). When all are mastered, only the first half stays.
- **Progress marks.** A ring fills with the types of problem done and the clean answers in a row, of all the skill needs; a mastered skill is a full disc with ✓. On the question card a half-filled circle is a type done and an empty one is a type to do. A full circle is only for a clean answer on your own. Shape carries the meaning, not colour. The marks are `aria-hidden`, because the words beside them say the same. In a unit's "Your progress", `P.ring(id)` goes before each skill's title. Test: `kit/lesson/test/marks.mjs`.
- **Layout:** everything on the unit home is on the sheet. The primary action is a full-width button under the hook. The four parts follow as a list of 56 px rows, each with its number (or ✓), name, status line and a chevron.

### The end screen and "unit mastered"

A unit is **mastered** when every skill is mastered and the design task has passed (m1's rule). The Review part and the optional exam depth do not count.

- **The end screen** shows when Do passes and the skills are already mastered, or when the last skill is mastered after Do. On the unit home of a mastered unit, it replaces the hook block.
- **It holds:** a ✓ seal (a 56 px ring in `--s-ink`, never the accent), "Unit mastered" in `--f-serif`, and one line on spaced review: "Each skill comes back for review after 1, 3, 10, 30 and 60 days. **Next review: <when>, <n> skills.**" Below that come the results line, then the actions.
- **Actions:** the primary is "Back to <module>", which goes to the owning concept (it writes nothing more). The secondary actions are "Exam depth (optional)" where the unit has it, and the parts list, which stays below for revisiting.
- **Faded:** if review finds a mastered skill rusty, the unit stays mastered. The home shows "Unit mastered earlier; some skills have faded." with "Review <n> skills" as the primary action (m1's wording).
- **No celebration motion.** At most, the seal fades in over `--t-med`, and with reduced motion it appears at once.

### Watch (the player)

The Watch is a picture on the page's always-dark stage (section 1), with the caption at the bottom of the stage on a `--ctl` plate. The chapter label ("Chapter 2 of 5 · The swirl") is at the stage's top left. The controls, the step track and the hangar card are on the sheet. State notices and the resume card sit on the stage.

**Controls**, in this order (the keyboard order matches):

| Control | Rule |
|---|---|
| ‹ Previous, **Play / Pause**, Next › | **Play / Pause is the one primary action.** Its label says what pressing it does: "▶ Play", "❚❚ Pause", "▶ Continue", "↺ Replay". Keys: ← → for steps, P for play |
| Step count | "9 / 24" in `--f-mono`, with an `aria-label` of "Step 9 of 24", and a step track of one segment per step. The current step is in the accent, as the selected thing |
| Speed | 0.75× to 1.4×, remembered as `jet-lesson-rate`. With storage off, it lasts for the visit |
| Captions | a toggle with `aria-pressed`. With no voice, it is forced on and disabled, titled "With no voice, the captions are the narration" |
| Transcript | opens the full transcript, by chapter, with each step's questions. It is a panel on the sheet (section 5), never a second sheet |
| Explain again ("Explain again, slower" where the browser voice reads it); Voice; Auto | secondary, kept from m1. While a step's question is open, Explain again gives its first hint and says that the longer explanation opens after the answer: that text may tell it. Then it shows the whole text |

- **Labels in a small picture** keep a readable size and step aside, or out, where there is no room (`declutter` in unit.js). Words step out first: a figure, a symbol or an axis title stays as long as there is any place for it near its own.
- **Captions** show the sentence being spoken in `--ink` and the rest of the line in `--ink-2`. With nothing playing, the box shows its whole text, as far as the picture keeps its floor: 150 px high on an upright phone under 820 px, 200 px on a taller one, 300 px from 600 px wide. While a line is said it shows two lines on a phone (three with the voice off) and three elsewhere, and follows the sentence. The box's room is decided once for a step, before the picture is drawn, so the picture never moves at Play or Pause; only the box's top edge does. Text still hidden: a round button, "Show all the text" (44 px or more, `aria-expanded`), opens all of it over the picture; a second press, Escape, Play or a new step closes it. The box is named "Captions"; it is a Tab stop only when the opened text is still too long and scrolls. `kit/lesson/test/caption.mjs` checks this on every step. With the voice on, the caption is `aria-live="off"`. With the voice off, the caption is the narration, and a screen reader hears each new step.
- **Reduced motion** (OS or `#rm`): pictures never morph or glide, and a new picture cuts in at once. The **`data-at` highlight still moves with the voice**: the part being spoken gets a still outline (a dashed `--accent` ring, the one place the accent marks "the part the voice is on now") and its term is underlined. Nothing else moves.
- **The "In the hangar" card** sits under the Watch controls (see below), at most one per step.

**Watch states.** Each is one line at the top of the stage or sheet, dismissible, never a modal (the section 8 pattern):

| State | What the learner sees |
|---|---|
| **Loading** | The course bar, the unit header and the parts navigation render first, from the HTML, before any audio is parsed. The first picture and its caption draw next, at once. Play reads "Loading the voice…", is disabled, and has a thin determinate meter under the caption. When the voice is ready, Play becomes "▶ Play". A Watch never waits on the voice before showing its first picture. |
| **Autoplay blocked** | The Watch never starts the voice by itself on arrival. If a play the learner did not start in the same gesture (Auto, or resume after a hidden tab) is refused, the player stops, shows "▶ Play", and says: "Your browser paused the voice until you press Play." |
| **Recording fails to decode or play** | The browser voice takes over from that sentence: "The recorded voice didn't load, so your browser's voice is reading instead." with a "Try the recording again" link. The caption timing then follows the browser voice. |
| **Browser-voice fallback** | Whenever the browser voice is speaking a line that has a recording (after a failure, or when the page's recording cannot be read), that one-line notice shows once per visit. A lesson that has no recording says nothing about one. One voice in a lesson: beside a recording the browser voice reads nothing else. Replies, free notes and "Explain again" are text only there: a reply stops the line it comes into, and "Explain again" shows its whole text at once, with Captions off too. A lesson without a recording has them read by the browser voice, without a notice. |
| **No voice at all** | Captions are forced on, and Play becomes "▶ Next line": "This browser has no voice, so the captions carry the lesson." |
| **Resume mid-Watch** | On returning to `#watch` with a saved place that is not step 1 and not the end, a card over the stage asks "Pick up where you left off? Step 9 of 24 · <chapter>", with "Resume" as the primary and "Start over" as a secondary. Nothing plays until one is pressed. With storage off, there is nothing to resume. |

### Practise feedback states

The ladder and its counting are m1's (`practice.js`). This section fixes how each outcome looks. A feedback box sits under the answer with `role="status"`. It starts with a glyph and a bold lead phrase, so meaning is never colour alone. **Owner decision: feedback is told by symbol and border weight only.** The kit has no success or error colours, and none are added. The box uses `--tile` for right answers, a 2 px `--s-ink` border for misses and a dashed `--s-ink-3` border for notes. Every box keeps its glyph and lead phrase.

| Outcome | Lead (m1's words) | Look | What follows |
|---|---|---|---|
| Right, clean | "Right on the first try." with the clean count ("2 of 3 clean answers on your own") | ✓, `--tile` | the primary becomes "Next problem" |
| Right with help | "Right, with a hint." / "Right, with the worked solution." It doesn't count toward the three clean answers | ✓, `--tile` | "Next problem" |
| Not yet | "Not yet." plus the named mistake, then "Try again." | ✗, a 2 px `--s-ink` border, `aria-invalid="true"` on the field | the field (or the refused choice) stays focused, so a second Enter answers nothing, and Check stays the primary |
| Second miss (in Watch the first: nothing is graded there) | "Not yet." plus "A worked solution is available below." | as above, with the worked solution opening below in a 3 px `--s-ink-3` left rule | "Try a fresh one" |
| Close (rounding) | "Close: check your rounding." "Not counted as wrong." | ≈, a dashed `--s-ink-3` border | the field stays editable |
| Format note (brackets, units, a V2 read as Vθ₂) | names the fix, then "Not counted as wrong." | a dashed border, as for Close | the field stays editable |
| A highest or lowest value (`limit`) | "Give 3 significant figures, rounded down, …" under the box. Rounded the other way: "Close: 2600 is rounded up, and that goes past the limit. Round a highest value down." Any other value just past the limit gets a free note too | the answer is printed rounded the way that keeps the limit | the field stays editable |
| 2 right figures | Practise: a free note. Watch: "Right. To 3 figures it is 93.7." | as Close; as Right | Watch goes on |
| Skill mastered | "Skill mastered." plus when it comes back for review | ✓, `--tile` | "Next skill: <name>" as the primary, then "Stop for today" (to the unit's home) and "Skip to the design task" as secondaries. "This is a good place to stop for today: your progress is saved." stands in the reply. Both it and "Stop for today" show only when progress can be saved |

- Hint, Scratch pad and Calculator are quiet secondary buttons, and they hide once the problem is answered. On a phone the sheet goes to full height while the calculator is open, where its box and its = key need it, and back after. On a phone the hints open right under the question, and the calculator's values stand above its keys: in one row that slides sideways where they, its box and its = key would not all fit.
- Another skill's button keeps the open problem as it stands (boxes done, misses, hints, scratch pad) and its own button brings it back, until the page closes.
- "At least N more problems" stands beside the skill's count until it is mastered. N is what clean answers alone would take: it is never too many, and clean answers never raise it.
- After a second wrong choice the right one carries a ✓ and bold text, never a colour of its own.
- A reply too long for the sheet has the focus (`LP.readFirst`). In a window under 760 px high nothing stands over it: its buttons wait below it. In a higher one they stay in view. A question too long to stand above the pinned answer row pins nothing.
- The first problem of a formula skill opens at its worked example.
- The skill header shows "Skill k of n", the skill name, the stage ("Worked example", "Guided", "On your own") and the clean dots, with an `aria-label` of "1 of 3 clean answers".

### The storage-off notice

When `localStorage` throws or is blocked, every part still works, and progress lasts for the open page only. The notice is the section 8 pattern: **one line at the top of the sheet, dismissible, never a modal**, shown once per page view:

> Your progress can't be saved in this browser, so it lasts until you close this page.

Resume, "Next review" and the concept card's status are then hidden rather than wrong. The same line shows on the module page when the concept card cannot read progress.

### Do in a simulator

A brief names a deck only after K2 merges. A Do that opens a simulator uses `#deck=…&return=<unit url>`. The simulator loads a temporary deck (the stored `jet-deck` is untouched), its course bar shows "Back to <unit title>", and completion is written to kit/course. Until then the Do stays inside the unit page.

### Module concept card

On the module page, at a concept's Go-deeper beat (section 4, amended), the concept's unit appears as a card. **The module's step text stays as the summary. The unit is the deep path.**

- **Status chip.** The status comes from kit/course (P2 adds the unit progress there). The chip is text plus a glyph, and never uses the accent:

| kit/course state | Chip | Button | Button weight |
|---|---|---|---|
| not started | "○ Not started" (outline) | "Start unit" | primary |
| in progress | "◐ In progress" (`--tile`) | "Continue unit" | primary |
| review due | "↻ Review due · n skills" (filled `--s-ink`) | "Review unit" | primary |
| mastered, nothing due | "✓ Mastered" (`--s-ink` outline) | "Review unit" | secondary; the simulator link is the primary again |

- **One line of meta** under the unit name, in the learner's terms: "About 50 min · your progress saves", "Practise next · 2 of 6 skills mastered", "Next review: in 10 days".
- **No unit, no button.** A concept without a unit shows its step text and the simulator link only. There is no chip, no disabled button, no "coming soon" and no dead link.
- The button links to the built unit page. The unit's Back returns to this concept.
- **Anatomy (Footer row):** the card sits under the step text, after a hairline (`--s-border`). Its left column holds three things: the chip, then "Unit <id> · <unit title>" (`--fs-body`, 600), then the one meta line (`--fs-min`, `--s-ink-2`). The button is on the right with a trailing "›". Below 420 px, the button drops under the text at full width. The group has `role="group"` and an `aria-label` naming the unit. There is no tile, no meter and no picture: the module stays the main story.

### The "In the hangar" card

A card that ties a step to real hardware (M1x: N1, the OGV, erosion, tip rub, the geared fan).

- **Anatomy**, in order: the picture first (a diagram or a photo, on `--stage`, with alt text that says what it shows), then the kicker "In the hangar" (`--fs-min`, uppercase, `--s-ink-2`), then the title (`--fs-h3`) and one or two sentences of body. Last comes the **source line**, in `--fs-min` `--s-ink-3`. It names the photo or diagram credit and the public source. A card with no source does not ship.
- **Place:** at most one card per step. It sits after the step's picture and controls, never inside the caption and never over the stage. On desktop it may run as a row (picture left, words right) from 600 px.
- **Colour:** a `--surface` card with `--s-border`. Temperatures in a card follow JetTemp and its legend (section 3).
- A hangar card has no primary button. At most, it has a link.

### One sheet open at a time (a named rule)

At any moment, a page shows **one** lesson surface: one sheet. A panel (the transcript, the symbols, all variables) replaces the sheet's place, and Escape returns to it (section 5). A dialog sits above everything and closes back to its opener. This means:
- A unit page never opens the transcript beside the Watch, or a hint sheet beside a problem. Each opens in place.
- A module page never shows the concept card's unit inline beside the step. The card links to the unit page.
- QA tier 1 reports any page with two sheets visible at once.

### Fonts embedded

A unit page loads no fonts from a CDN. The build (P2) embeds **subset** WOFF2 files of Inter Tight (400, 500, 600), Instrument Serif (400) and JetBrains Mono (400, 500) as `data:` URLs in `@font-face` rules, with `font-display: swap`. The subset holds Latin-1, the Greek letters the course uses (α β γ δ Δ η θ λ π ρ σ φ ψ ω), sub- and superscript digits, and the maths and arrow glyphs in the unit's text. The build checks that every character in the page's text is in the subset. The font bytes count toward the unit's 2 MB budget. The fallback stack is the one in `tokens.css`.

### Checks

- tools/qa tier 1 (the lessons job) covers every route of each unit at 390 and 1280 px, in light and dark. It checks the 14 px text floor, 44 px targets, one primary per state, and Back pointing to the owning concept. It also captures a frame of the Watch for: loading, autoplay blocked, voice fallback, no voice, resume and reduced motion.
- The mockups have their own state check, `design/units/check.mjs`. It opens every route with every state at 390 px and fails on any script error or any text under 14 px. It is not part of `tools/test.mjs`, because it needs Playwright.
