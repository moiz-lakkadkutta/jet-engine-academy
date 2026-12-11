# One Breath: polish pass 1

Design critique and fix list for the v5 build. For the implementation engineer: one pass, existing code, no new libraries. File names refer to `/home/user/v5/src/`.

## What this is based on

- Screenshots `s1` to `s7` in `/home/user/shots/`. They are 1280 x 800 and 390 x 844 captures that include a 48 px emulator bar, so the page viewport is 1280 x 752 and 390 x 796.
- The 3D in the screenshots is the Canvas 2D proof renderer. I judged composition, framing and chrome, not materials or bloom.
- **`s7-course.png` is byte-identical to `s2-1280-light.png`.** The course sheet did not open in that capture. Everything below about the course sheet (items 9, 15, 16, 21) comes from reading `07-course.js` and the sheet CSS, not from seeing it. Item 22 asks for the missing screenshots.
- There is no `pane` (820 x 900) screenshot. Pane notes are from the CSS.

## The verdict in five lines

1. The home screen (`s1`) is close. The engine is the hero and there is one button. It is timid: the title is small, and nothing teaches the learner that the rail, the parts and the lever are all live.
2. The stop screen (`s4`, `s5`) is a wall. Eight text blocks stacked from y = 120 to y = 670, three orange things competing, and air ribbons running under the last words of each line.
3. Controls are unlabelled. Two icon buttons and a slider with one word above it. The caption says "Turn on Heat view" but nothing on screen is called Heat view.
4. The leader line draws a rectangle across the engine and through the chart labels (`s4`), and strikes through "What runs it" (`s5`).
5. On the phone (`s6`) the best line of each stop, the analogy, is below the fold, and the text is cut mid-line with no sign that it scrolls.

Priorities: **P0** must ship in this pass. **P1** should ship. **P2** ships if time allows.

---

## P0

### 1. Stop caption: fewer blocks, one reading order, one orange thing

**Problem (`s4`, `s5`).** The wide caption stacks eyebrow, title, two 34 px readouts, a five-line body, a label, the analogy, a try-it line, two 44 px orange links and the nav row. That is about 550 px of a 752 px viewport. The readouts sit between the title's claim and its explanation, so the story is interrupted by numbers. Two orange "Go deeper" links plus the orange Next button give three accents.

**Fix.** Same order in all three layouts, matching the concept card (hook before definition):

| # | Block | Spec |
|---|---|---|
| 1 | Eyebrow | unchanged, plus the stop dot from item 14 |
| 2 | Title | 28/32, weight 600, max two lines, margin-bottom 12 |
| 3 | Analogy | Instrument Serif italic 20/26, `--ink`. 2 px left bar in the stop colour (item 14), padding-left 14, margin-bottom 14. Remove the visible "Think of it like" label; keep it as visually hidden text before the analogy for screen readers |
| 4 | Body | 16/24, `--ink` at 92% (`#f4f1eaeb`), max-width 380, margin-bottom 14 |
| 5 | Numbers | two readouts in one row, gap 28. Value 24/28 mono, unit 14/16. Label under it 14/16 `--ink-2`. Delta appended to the label (item 13). margin-bottom 12 |
| 6 | Try it | item 2 |
| 7 | Nav row | `[‹] [Next: Compressor ›]` then, pushed right with `margin-left:auto`, a quiet text button "Go deeper" (15/20, weight 600, colour `--ink`, 1 px underline `--ink-3`, underline-offset 4, min-height 44) |

- "Go deeper" with one module opens it. With two it opens a small menu above the button: width 260, radius 12, background `--stage-raise`, 1 px `--line`, two rows of 48 px with the module glyph and tagline. Esc and outside click close it. Fade and 6 px rise, 150 ms.
- `--accent` is used for the Next button only. No orange text in the caption.
- Phone: "Go deeper" is the last row inside the scroll area, same quiet style, one row per module.
- Pane: left column is eyebrow, title, numbers, nav. Right column is analogy, body, try it. Raise the right column cap from 226 to `min(264px, 30vh)`.
- Target heights on `wide`: worst case 480 px (two-line title). The existing `.capbody` scroll stays as a fallback only.

**Accept.** At 1280 x 752 no stop caption scrolls. Exactly one `--accent` filled or coloured element inside `#cap`. Order of blocks is identical on phone, pane and wide.

### 2. "Try it" becomes something you can press

**Problem (`s4`).** "Try it: Turn on Heat view" is a sentence in 14 px grey. The learner has to find an unlabelled thermometer icon at the other side of the screen. Six of eight try-it lines refer to a control or a camera move.

**Fix.** Keep the sentence (14/20, `--ink-2`, hand icon). Add one outlined pill under it: height 36 (44 px hit area via padding on the wrapper), radius 999, 1 px `#f4f1ea66`, 15/20 weight 600, `--ink`. Add a `tryAct` field to each stop in `01-core.js`:

| Stop | Pill label | Action |
|---|---|---|
| 0 Inlet | Look down the intake | camera flies to a front view (az about 86, el 2, same target), 900 ms |
| 1 Fan | Turn on Heat view | toggles heat; label becomes "Turn off Heat view" |
| 2 Compressor | Pull back to idle | lever sweeps to Idle in 900 ms, holds 1.2 s, returns in 900 ms |
| 3 Combustor | Push to take-off | lever dips to Idle (600 ms) then sweeps to Take-off (900 ms) |
| 4 Turbine | none | the deltas from item 13 do the comparing |
| 5 Nozzle | Look up the tailpipe | camera flies to a rear view (az about -82, el 4), 900 ms |
| 6 Shafts | Sweep the lever | as stop 2 |
| 7 Control | Sweep the lever | as stop 2 |

While a sweep runs, the lever gets a 2 px `--ink` ring (radius 10) that fades out over 400 ms at the end. Any input on the lever cancels the sweep. Under reduced motion the lever jumps and the camera cuts.

**Accept.** Every pill does what its label says in one press. After pressing the stop 1 pill, the heat toggle shows pressed. The readouts and the rail curve move during a sweep.

### 3. Controls get names

**Problem (`s1`, `s4`).** The right column has a slider labelled only "Take-off", then two icon buttons. The explode icon reads as a chain link. Tooltips need a 400 ms hover, which touch users on a pane-sized tablet never get. In `s4` the word "Take-off" sits on pale casing and cannot be read, and both buttons sit on the engine.

**Fix.**

a. **Move the view toggles to the top bar** as labelled pills, in a group that starts 24 px right of the wordmark: "Exploded view", "Heat view". They are over the top scrim and never over the engine.
- Pill: height 40, padding 0 14 0 10, radius 999, background `--ctl`, 1 px `#f4f1ea40`, 20 px icon + label 15/20 weight 600, gap 8. Group gap 8.
- Pressed: background `#ff4f0026`, border `--accent`, icon `--accent`, label `--ink`. Labels are stable nouns and never swap to a verb. Keep `aria-pressed`.
- "Reset view" appears as a third pill in the same group only when the camera is off the home pose (fade in 150 ms). "Play motion" (reduced motion only) is a fourth.
- New explode icon: three rounded vertical bars with a gap between them and a small outward arrow at each end.
- Width rules: below W = 900 use the short wordmark "Jet engine". Below W = 700 the pills do not fit: use the phone pattern (the existing `#ctlBtn` and `#ctlPop`).
- On `wide` with the course open the sheet's left edge is at about 690 px, so the group (ending near 520 px) stays visible.

b. **The lever stays alone on the right edge** and says what it is.
- Above it: caps label "THRUST" (14/16, weight 600, letter-spacing .08em, `--ink-2`), then the detent name (14/16, weight 600, `--ink`). Both right-aligned.
- On hover, focus or drag, show all four detent names to the left of their ticks (14/16, `--ink-2`, right-aligned, 8 px from the tick), with the current one in `--ink`. Fade 150 ms.
- Track `#f4f1ea66` instead of `#f4f1ea29`. Ticks 12 x 2 px, `--ink-2`.
- New right-edge scrim on pane and wide: `linear-gradient(270deg,#0c0f14cc 0,#0c0f1400 100%)`, 140 px wide, full height, so the labels read over any pose.

**Accept.** A first-time user can say what each control does without hovering. No button other than the lever overlaps the engine's bounding box at any of the 27 poses. "THRUST" and the detent name pass 4.5:1 at the fan stop.

### 4. Leader line: stop drawing boxes on the engine

**Problem (`s4`, `s5`).** In a stop the leader rises from the rail node, runs sideways 16 px above the rail and climbs to the part. In `s4` that makes a 540 x 420 px rectangle over the fan, crossing "40×" and "1,600 °C". In `s5` it crosses "What runs it". The camera has already flown to the part and everything else is dimmed, so the line adds nothing.

**Fix.**
- In `stop` state draw no leader. On arrival, draw one ring at the part anchor: 6 px radius growing to 22 px while fading from 80% to 0 over 900 ms, once. Skip under reduced motion.
- In `overview`, keep the leader for hover and keyboard focus of a rail node or part, with a new route: straight up from the node to 8 px above the rail's top edge, then one straight diagonal to the anchor. 1 px `#f4f1ea99`, 6 px end ring. While it shows, fade the segment captions and peak labels to 0 (150 ms).
- Phone: no leader in any state. Remove the vertical line seen in `s6`.

**Accept.** No line crosses caption text, chart labels or segment captions in any state. Screenshot of each of the 8 stops shows no leader.

### 5. The rail chart explains itself

**Problem (`s1`).** "40×" and "1,600 °C" float over two faint lines. Nothing says the dashed line is pressure and the solid one is temperature, or that the chart is live. At 28% fill and 1.5 px dashes it reads as decoration. In a stop the big readouts are 500 px away from the playhead they describe.

**Fix** (in `updateRail`, rail height stays 92):
- Peak labels become "40× pressure" and "1,600 °C". Colour: the temperature label takes the curve's peak colour; the pressure label stays `--ink-2`.
- Area fill opacity .28 to .40. Pressure line `#f4f1eacc`, dash `5 4`.
- **Live playhead label.** In an air stop, a label sits above the playhead dot: "50 °C · 1.5×", 14/16 mono, `--ink`, on a pill (`--stage-raise` at 90%, radius 6, padding 3 7). It counts with the readouts. Clamp it inside the rail. Any peak label within 70 px of it fades to 0.
- Playhead dot radius 3 to 4, with a 1.5 px `--stage` ring so it reads on the curve.
- When the lever moves, the curve already redraws. Add a 300 ms brighten of the curve stroke (opacity 1, width 3) so the eye is pulled to it.
- Segment captions "The air's path" and "What runs it": `--ink-2` instead of `--ink-3`.

**Accept.** With the caption hidden, a new user can read off the rail what the two lines are and what the air's temperature and pressure are at the current stop. The playhead label never overlaps another label.

### 6. Phone stop sheet: show the hook, show that it scrolls

**Problem (`s6`).** The sheet shows rail, eyebrow, title, two readout rows and 3.5 lines of body. The fourth line is sliced by the nav bar. The analogy, try-it and go-deeper are invisible and there is no scrollbar, fade or hint. The digits 1 to 8 under the rail nodes mean nothing to a newcomer.

**Fix.**
- Order from item 1: eyebrow, title, analogy (18/24 serif italic with the left bar), then numbers, body, try it, go deeper.
- Numbers on one line: `~1,600 °C  ·  ~38× pressure`, values 18/24 mono, the words in 14 px `--ink-2`. Saves about 44 px.
- Bottom fade on `.capscroll`: `mask-image:linear-gradient(#000 calc(100% - 28px),transparent)`, removed when scrolled to the end. Add `padding-bottom:28px`.
- Stop sheet default height `min(50% of H, 400px)`. Keep the 132 px peek and 78% expanded snaps.
- First stop of the first visit: the grabber and sheet rise 10 px and settle (400 ms, `--ease-out`), once. Skip under reduced motion.
- Rail in the sheet: remove the digits. Show "Inlet" under node 1 and "Nozzle" under node 6 in overview (14/16, `--ink-2`). In a stop show only the active stop's name under its node, clamped to the rail's edges, 14/16 weight 600 `--ink`.
- Fix the peak label so "1,600 °C" sits above the curve, not on it (y = curve top - 6, as on wide).

**Accept.** At 390 x 796, for all 8 stops, the title and the whole analogy are visible without scrolling, no line of text is cut without a fade, and no bare digits appear under the rail.

### 7. Phone home: no dead bands, no chrome on the engine

**Problem (`s3`).** The sheet is a fixed 372 px but the home card needs about 300. There is an empty band inside the sheet (y = 680 to 775) and another between engine and sheet (y = 410 to 480). The engine is width-limited at this pose, so it cannot grow; it just sits high. The Controls button floats over the engine's exhaust.

**Fix.**
- In `overview` and `finish` the sheet height is its content height (no fixed `--sheetH`), min 260. Recompute the safe rectangle and centre the engine vertically in it.
- Move the Controls button into the pinned nav row, at the left: `[controls] [‹] [Next: Turbine ›]`, and in overview `[controls] [Start the journey ›]`. 44 x 44, same icon. The popover anchors above the nav row, 8 px gap.
- Home title on phone 28/32 (item 8).

**Accept.** At 390 x 796 overview: no empty band taller than 32 px inside the sheet, the engine is vertically centred between top bar and sheet (within 12 px), and no button overlaps the engine.

### 8. The first ten seconds: say what this is, and prove it is alive

**Problem (`s1`).** After the intro the learner sees a 30 px title, a line of instructions and one button. Nothing says how long it takes or that a 13-module course is behind it; the only trace is a pill reading "0/171". Nothing demonstrates that the lever, the rail and the parts respond.

**Fix.**
- **Home title at display size**, home card only: 44/46 on wide, 36/40 on pane, 28/32 on phone, weight 600, letter-spacing -.02em. Set the words "one breath" in Instrument Serif italic at the same size (weight 400).
- **Copy.**
  - Eyebrow: `A TURBOFAN, CUT OPEN`
  - Title: `Follow one breath of air`
  - Body: `Every second this engine swallows over a tonne of air. Ride with one breath of it, front to back, and see what each part does to it.`
  - Primary: `Start the journey`
  - Text link beside it: `See the course` (quiet style from item 1, opens course home)
  - Meta line under the buttons, 14/20 `--ink-2`: `8 stops · about 2 minutes · then 13 modules, from first ideas to PhD level`
  - Remove "Drag to look around. Tap any part." from the body. Item 12 teaches that by showing it.
- **Lever demo, first visit only.** 400 ms after the chrome has entered, the thumb glides to Cruise (700 ms, ease in-out), holds 500 ms, and returns (700 ms). The engine, the curve and the detent name follow. Any input cancels it. Skip under reduced motion.
- **Course pill.** Until the first idea is learned show `Course · 13 modules` instead of `0/171`. After that show the count as now.
- Returning-visitor cards keep the 30 px title.

**Accept.** A screenshot at t = 7 s on first visit shows the display title, the meta line and both routes. A screen recording shows the lever move by itself once. `0/171` never appears.

### 9. The course sheet must lead into module learning

**Problem (from source; not seen).** The module page is a header, a silhouette strip, a progress line and a list of concept rows. It has no "start" and no sense of a lesson, only a checklist. The owner is now commissioning 13 module deep dives, and there is no place for them. The finish card's "Start the course" opens a single concept, skipping the module entirely.

**Fix.**
- **Deep-dive slot.** Add an optional table `DIVES = { F: { title, mins, blurb, href }, A: {...} }`. Where an entry exists, render a card directly under the engine strip on the module page:
  - Card: radius 16, padding 20, background `--surface`, 1 px `--s-line`.
  - Caps label `DEEP DIVE · 25 MIN`, title (20/26, weight 600), blurb (16/24, `--s-ink-2`, max 2 lines), primary button `Start the deep dive`. If `localStorage['jet-dive-'+k]` holds progress between 0 and 1, the button reads `Carry on` and a 4 px bar shows progress. At 1 it reads `Open again` with a tick.
  - Modules without an entry render nothing. No "coming soon".
  - An external `href` opens in a new tab with `rel="noopener"`.
- **Module rows on course home** show a small tag after the formal name when a dive exists: `Deep dive · 25 min` (14/16, `--s-accent-text`).
- **A start on every module page.** Sticky footer bar in module view (reuse `.cfoot`, 72 px): primary `Start: {first unlearned idea within the profile}` or `Carry on: {name}`, truncated with an ellipsis, max-width 420. When all are learned: `Next module: {tagline}`.
- **Section label** above the concept trail: `The ideas, one at a time` with the progress line beside it, so the list reads as the second way in, after the deep dive.
- **"Go deeper" menu (item 1)** lists the deep dive first where one exists: `Deep dive: {title} · 25 min`.
- **Finish card.** Primary becomes `Start module 1: Meet the engine` and opens module A (first module in route order with unlearned ideas). Link stays "Keep exploring the engine".
- **Touch fix.** The "Builds on" hint is a hover tooltip on the status circle, so touch users never see it. When prerequisites are missing, add a third line to the concept row: `Builds on: {names}`, 14/20 `--s-ink-3`, one line, ellipsis.

**Accept.** From the finish card, two presses reach the first lesson of module A. With a `DIVES.F` entry present the Foundations page shows the card above the idea list; with none it shows no empty slot. On a touch device the missing prerequisites are readable.

### 10. Accessibility: the fixes that block real users

**Problem (from source and `s4`).**
- `#cap` is `aria-live="polite" aria-atomic="true"` and contains readouts that count for 600 ms. A screen reader may re-announce the whole caption on every tick, and again on every lever move.
- The lever track, the rail node line and control borders use `--line` (`#f4f1ea29`), roughly 1.3:1 on the stage. Controls need 3:1.
- Scrolling caption areas have no keyboard focus, so in Safari and Firefox keyboard users cannot scroll them.
- The lever announces "Thrust, 100" with no meaning.

**Fix.**
- Remove `aria-live` from `#cap`. Add one visually hidden `<div id="say" role="status" aria-live="polite">` and write to it once per state change: `Stop 2 of 8, Fan. The fan does most of the pushing.` Write once when the lever settles on a detent: `Thrust: Cruise. Air temperature about 40 degrees, pressure 1.4 times.`
- Give `.capbody`, `.c2 .cr` and `.capscroll` `tabindex="0"`, `role="group"`, `aria-label="About this stop"`, and the standard focus ring.
- Lever: `aria-valuetext="Take-off, 100 percent"`, updated on input.
- Control borders, lever track and the rail node line: `#f4f1ea66` (about 3.4:1). Unvisited rail node rings: 1.5 px `--ink-2` is fine; keep.
- Rail node buttons: set a visible focus ring around dot and label together (2 px `#fff`, offset 2, radius 10).
- Under `@media (prefers-contrast: more)`: scrims become solid `#0c0f14`, `--ink-2` and `--ink-3` become `--ink`.

**Accept.** With VoiceOver or NVDA, moving to a stop produces one announcement, and dragging the lever produces none until release. Tab reaches the caption scroll area and arrow keys scroll it. All control outlines measure 3:1 or better on `#0c0f14`.

---

## P1

### 11. Text never shares pixels with the model

**Problem (`s4`).** Ribbons and the fan ring pass under the right-hand ends of the caption lines (x = 380 to 440). The side scrim has already faded to about 70% there.

**Fix.**
- Wide side scrim: `linear-gradient(90deg,#0c0f14f5 0,#0c0f14eb 420px,#0c0f1400 620px)`, width 620.
- Caption text gets `text-shadow:0 0 12px #0c0f14,0 1px 2px #0c0f14cc`.
- Caption column width 400 to 380. Keep `safe.x` at 448.
- For the stop poses, clamp ribbon opacity to 35% where their screen x is below `safe.x` (one uniform in the ribbon shader, or skip if costly and rely on the scrim).

**Accept.** At all 8 stops on wide, sampling the background behind any caption glyph gives a luminance under 0.03 (no visible model detail behind text).

### 12. Teach "everything here is live" without a hint overlay

**Problem (`s1`).** The rail nodes are 10 px hollow rings with grey labels. Nothing suggests they are buttons or that they map to parts of the engine.

**Fix.**
- **The wave.** First visit, right after the lever demo (item 8), or after 2.5 s idle in overview: each air node in turn scales to 1.4 and brightens for 220 ms, 110 ms apart, left to right, while the matching part lifts to hover brightness. Nodes 7 and 8 follow after a 200 ms pause. Once per session; never after the first input.
- **Hover preview.** Hovering or focusing a rail node in overview shows a small card above it: stop title (15/20, weight 600) and "Stop 2 of 8" (14/16, `--ink-2`), radius 10, `--stage-raise`, 1 px `--line`, padding 8 12, 8 px above the chart. 120 ms fade. This replaces nothing; the part highlight and leader stay.
- Node size 10 to 12 px. Label colour `--ink` at 80% instead of `--ink-2`. Cursor pointer on the whole slot.
- Keyboard hint beside Next on stops 0 and 1 of the first tour only, wide and pane: `or press →` (14/20, `--ink-3`), 12 px after the button.

**Accept.** A recording of the first visit shows the wave once. Hovering "Combustor" shows "Fire in a hurricane · Stop 4 of 8".

### 13. Readouts that say what changed

**Problem (`s4`, `s5`).** "~50 °C" alone teaches little. Stop 4's try-it even asks the learner to remember the previous stop's numbers.

**Fix.** Append the change since the previous stop to each readout label, in the label style with an arrow glyph:
- `Air temperature · ▲ 35 since the inlet`
- `Pressure · ▼ 37× since the combustor`
- No delta at stop 0, or when the change is under 1%: show `unchanged` (the combustor pressure case, which is the point of that stop).
- Rising temperature arrows use `#ffb14a`, falling `#7fb2ff`; pressure arrows use `--ink-2`. The arrow always has the word beside it, so colour is not the only signal.
- Stops 6 and 7 show no delta.

**Accept.** At the turbine stop the labels read about "▼ 1,000 since the combustor" and "▼ 33× since the combustor" (values from the existing model at take-off).

### 14. One colour thread per stop

**Problem.** Caption, rail and model are three separate things that happen to agree. Nothing visual ties "this text" to "that point on the curve".

**Fix.** Compute `stopColour = rampCSS(tOfT(tempAtStop(i, th)))` (already available) and use it in three places: an 8 px dot before the eyebrow text, the 2 px analogy bar, and the playhead dot on the rail. Stops 6 and 7 use `#7fb2ff` and `--ink-2`. The colour updates with the lever.

**Accept.** At the combustor the three marks are the same near-white-hot colour; at the inlet all three are blue.

### 15. Course home: orient before asking

**Problem (from source).** The first thing under the title is a three-way profile switch, a question the newcomer cannot yet answer. The route's vertical line and numbered dots are 2 px `--s-line`, the faintest thing on the page, yet they carry the structure.

**Fix.**
- Order: title and sub line, **Next up** card, **The route**, then the profile switch under a label `How deep should I go?`, placed after leg 1. "New to this" stays the default.
- Sub line with nothing learned: `13 modules, 171 ideas, from a balloon to a PhD. Start with the first one, or pick your own way in.`
- Route line 2 px `--s-ink-3` at 50%; leg dots 28 px with the number in 14 px mono. The current leg's dot is filled `--s-ink` with the number in `--sheet`.
- Leg 1 gets a `Start here` tag beside its heading until any idea is learned (14/16, weight 600, `--on-accent` on `--accent`, radius 999, padding 3 10).
- Module row: add the hook as a third line (serif italic 15/20, `--s-ink-2`, one line, ellipsis). This is the analogy that sells the module.

**Accept.** With nothing learned, the first screen of course home at 600 x 752 shows the Next up card and leg 1 with its two modules without scrolling past a settings control.

### 16. Concept card: place it on the engine, and ask for recall

**Problem (from source).** The card is text only. On phone and pane the engine is hidden behind the sheet, so the learner loses where the idea lives. "Mark as learned" is bookkeeping language.

**Fix.**
- Under the title add a 64 px version of the module's silhouette strip (`stripSVG(n.m)`, radius 12) with the "See it in the engine" action as the whole strip's click target and a 14 px label at bottom right. Remove the separate button at the end. Skip for modules where `isPlainHome` is true.
- Footer primary: `Got it, I could explain this`. Learned state: `Learned` with tick and `Undo`, as now.
- Footer previous and next buttons: on wide and pane show the neighbour's name beside the chevron (14/16, `--s-ink-2`, max-width 140, ellipsis).

**Accept.** A concept in "Fire in a hurricane" shows the strip with the combustor lit, and pressing it goes to stop 3.

### 17. Motion with meaning

**Problem.** Transitions are correct but uniform: everything fades 8 px. There is no moment of reward.

**Fix** (all skipped under reduced motion):
- **Caption arrival.** Blocks rise 8 px and fade in with a 45 ms stagger in reading order (title, analogy, body, numbers, try it, nav), 250 ms each, `--ease-out`. Total under 500 ms.
- **Lever detents.** On snapping to a detent: `navigator.vibrate?.(8)` on touch devices, and the detent name does a 150 ms scale from 1.08 to 1.
- **Learned.** On "Got it": the top-bar course ring fills to its new value over 600 ms and the count ticks. On wide (engine visible), the engine gives a 500 ms throttle blip of +8% and back.
- **Module complete.** The existing nudge, plus on wide the breath rings run the whole gas path once (1.4 s).
- **Finish.** On reaching the finish card the rail curve draws itself again left to right (700 ms) and the area fill rises to 40%.
- **Button press.** `.btn-p:active{transform:scale(.97)}`, 80 ms.

**Accept.** With `prefers-reduced-motion: reduce` none of these run. Without it, each is visible in a recording and none delays input.

### 18. Explain the hide-on-drag behaviour, or soften it

**Problem (from CSS).** While dragging, the caption and lever go to opacity 0 and the rail to 40%. It is a good idea, but a first-time user who drags with the mouse sees the text vanish with no cause.

**Fix.** Fade the caption to 25% rather than 0 (300 ms), keep the scrim, and restore 200 ms after pointer up. Keep the lever at 100% (it sits on its own scrim now).

**Accept.** During an orbit the title is still faintly readable and the engine is clearly the focus.

---

## P2

### 19. Keyboard help, and a way to turn single-key shortcuts off

**Problem (from source).** `c`, `e`, `h`, `0`, `+`, `-`, `/` and the arrows work but are documented nowhere. Single-character shortcuts with no off switch fail WCAG 2.1.4 for speech-input users.

**Fix.** `?` opens a small dialog listing the shortcuts (two columns, 15/22, keys in mono on `--tile` chips), with a switch `Single-key shortcuts` (on by default, stored in `jet-tree-keys`). Arrows, Esc and Tab always work. Add a "Keyboard shortcuts" row at the bottom of the search panel's empty state so it can be found.

**Accept.** With the switch off, pressing `e` does nothing. `?` opens and Esc closes the dialog, focus returns to where it was.

### 20. Give the home engine more room on wide

**Problem (`s1`).** `safe.x` is 448 in overview although the home card is only about 200 px tall at the bottom left. The engine uses about 660 of 1280 px.

**Fix.** In `overview` and `finish` on wide only, set `safe.x = 300` and `safe.bottom = H - 116` as now, then shift the fitted engine so its lower-left bounding corner stays at least 24 px clear of the home card's box (test the fitted rectangle against the card's `getBoundingClientRect()`; if they intersect, fall back to 448). The stop poses keep 448.

**Accept.** At 1280 x 752 the overview engine is at least 12% wider than in `s1` and does not touch the home card.

### 21. Small course-sheet finish

**Fix (from source).**
- Level pill dots: add the level number as text for screen readers (`Level 2 of 5: Intermediate`).
- The disclosure row "Show Advanced, Graduate and PhD (9 more)": solid 1 px `--s-line` border instead of dashed, chevron pointing down, and it scrolls the first revealed row into view (200 ms) when opened.
- Nudge toast: raise its lifetime from 6 s to 8 s and pause the timer on hover or focus.
- Sheet header: on phone the breadcrumb drops to the current name only; add `aria-label="Back to {parent}"` to the back button.

**Accept.** Each of the four behaves as described.

### 22. Evidence for this pass

Re-shoot and review before sign-off (proof renderer is fine):
- Wide: home (first visit, t = 7 s), stops 1, 3, 6, finish, exploded, heat on.
- Wide: course home, module A with a `DIVES.A` test entry, a concept card. **These were missing this time: `s7` did not show the sheet. Check that the capture route (`#course`) actually opens it, and if it does not, treat that as a bug.**
- Pane 820 x 900: home, stops 1 and 3, course home.
- Phone 390 x 844: home, stops 1, 3 and 7, controls popover open, module page, concept card.
- One real-GPU screenshot of the home and the combustor stop, because the WebGL look has still not been seen by anyone.

Extend `selfTest()` with four checks: no leader element visible in `stop` state; exactly one accent-coloured element in `#cap`; no caption scroll at 1280 x 752 for any stop; no control other than the lever intersects the engine's fitted rectangle.

---

## Order of work

1. Items 1, 2, 13, 14 together (caption template and stop data in `06-ui.js`, `01-core.js`).
2. Items 3, 4, 5 (top bar, lever, leader, rail in `page.html`, `06-ui.js`, `09-main.js`).
3. Items 6, 7 (phone).
4. Items 8, 12, 17, 18 (first run and motion).
5. Items 9, 15, 16, 21 (course sheet in `07-course.js`).
6. Items 10, 11, 19, 20, then 22.

## Things I chose not to change

- The always-dark stage, the single rail, the eight-stop model and the no-floating-labels rule all hold up in the screenshots.
- The tight turbine and combustor poses stay; items 3 and 11 deal with the chrome around them.
- No sound, no new fonts, no new CDN.
