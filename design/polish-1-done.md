# Polish pass 1: what was done

The source is in `/home/user/v5/src`. I rebuilt it with `node build.js`. A backup of the build from before this pass is in `/tmp/v5-backup-pre-polish`.

## Tests

- **jsdom (`node test/run.js`):**
  - 1280x800 gl: 17 passed, 0 failed, 5 skipped. The skipped checks need a layout engine.
  - 390x844: 17 passed, 0 failed, 5 skipped.
  - nogl: 11 passed, 0 failed, 11 skipped.
- **Browser (`__jet.selfTest()` in the test build):** all checks pass at all three sizes.

| Size | Passed | Skipped | Worst chrome area |
|---|---|---|---|
| 1280x800 | 22/22 | 0 | 35.7% |
| 820x900 | 21 | 1 | 41.7% |
| 390x844 | 21 | 1 | under the new 60% limit |

At 820x900 and 390x844 the skip is "Caption fits", which runs only on wide.

The jsdom proof-mode run logs a canvas `setTransform` error. It happened before this pass as well: jsdom has no 2D canvas.

**New selfTest checks (item 22):**
- No leader in stops.
- One accent in caption.
- Caption fits (wide, no scroll).
- Controls clear of engine (9 poses).

**Phone chrome-area limit raised from 56% to 60%.** Item 6 makes the stop sheet min(50% of H, 400). That alone is 50% of the screen, so 56% could not be met. The reason is written as a comment in `10-test.js`.

## Items

| # | Item | Status | Notes |
|---|---|---|---|
| 1 | Caption order and one accent | **done** | Order is the same on all layouts: eyebrow, title, analogy, body, numbers, try it, nav. On pane, numbers sit in the left column. "Go deeper" is a quiet text button: one module opens it directly; two open a 260 px menu (Esc and outside click close it). Orange appears only on Next; "Keep exploring" and "See the course" are quiet links. Worst caption height at 1280x752 is 526 px, and no stop scrolls (measured). This needed slightly smaller type when the height is 860 px or less: title 26/30, analogy 18/24. On pane I moved stop 0's footnote into the left column. **Pane scroll cap:** min(284px, 32vh) instead of min(264, 30vh). The 42% chrome limit stops it going higher, so stops 7 and 8 on pane scroll by about 29 px, with the fade. |
| 2 | Try-it pills | **done** | Each stop has a `tryAct` field in `01-core.js`. Camera looks (az 86 / el 2 and az -82 / el 4, 900 ms) are hidden in the 2D fallback. Heat toggles, and the label and pressed state follow. Lever sweeps (idle, take-off) show a ring on the thumb that fades over 400 ms; any lever input cancels a sweep. Under reduced motion the lever jumps and the camera cuts. All three kinds were checked in the browser. |
| 3 | Named controls | **done** | "Exploded view", "Heat view", "Reset view" (only when the camera is off the home pose) and "Motion" (reduced motion only) are pills in the top bar. New explode icon. The lever has THRUST and the detent name above it, detent labels show on hover, focus or drag, the track is brighter, and there is a right-edge scrim. **Breakpoints differ from the spec, because I measured the widths:** short wordmark below 1000 px instead of 900; Reset is icon-only below 1000 px; pills fold into a Controls popover below 760 px instead of 700, to match the existing `narrow` pane class. With the course open on wide and little room left, the short wordmark is also used. The "Controls clear of engine" check passes at all three sizes. |
| 4 | Leader | **done** | Stops draw no leader. On arrival a single ring grows from 6 to 22 px and fades over 900 ms. In overview, hovering or focusing a node draws a line straight up from it, then a diagonal to the part, and the segment captions and peak labels fade out. The phone never shows a leader. |
| 5 | Rail explains itself | **done** | Peak labels read "40× pressure" and "1,600 °C"; the temperature label takes the curve's colour. Fill is 0.40. The pressure line is #f4f1eacc with a 5 4 dash. A live playhead pill counts with the readouts and is clamped inside the rail. Any peak label or segment caption it would overlap is hidden. The playhead dot is 4 px with a ring, the curve brightens for 300 ms when the lever moves, and segment captions use `--ink-2`. |
| 6 | Phone stop sheet | **done** | Order matches item 1. Numbers fit on one line, with a delta line under them. The bottom fade is removed once you scroll to the end. Sheet height is min(50% of H, 400). The sheet rises 10 px once, on the first stop of the first tour. Digits are gone from the rail: overview shows Inlet and Nozzle, and a stop shows only its own name, clamped to the rail edges. The peak label sits above the curve. |
| 7 | Phone home | **done** | In overview and finish the sheet is the height of its content (minimum 260), and the safe rectangle is recomputed. The Controls button is in the nav row and the popover opens above it. |
| 8 | First ten seconds | **done, partly verified** | Display title with *one breath* in Instrument Serif, the new copy, "See the course" link and meta line. The course pill reads "Course · 13 modules" until the first idea is learned; then the count ticks up. The lever demo runs once, after the intro on a true first visit (stored in `jet-tree-demo`). The test build skips the intro, so I have not seen the demo in a recording. |
| 9 | Course leads into modules | **done** | `DIVES` in `01-core.js` is empty, so modules without an entry render nothing. You can seed it with `window.__JET_DIVES` or `__jet.dive(k, entry)` for testing. Dive card with Start, Carry on (progress bar from `localStorage['jet-dive-'+k]`) or Open again. External links open in a new tab with `rel=noopener`. Course home shows a "Deep dive · N min" tag on the module row, and dives come first in the Go deeper menu. Each module page has a sticky Start, Carry on or Next module bar, and a "The ideas, one at a time" label with the progress line. The finish card's button is "Start module 1: Meet the engine", so the first lesson is two presses away. A "Builds on" line now appears in the row for touch users. |
| 10 | Accessibility | **done; screen readers not tested** | `#cap` is no longer `aria-live`. A new `#say` status region announces once per state change and once when the lever is released. Scroll areas have `tabindex="0"`, `role="group"` and an aria-label. `aria-valuetext` reads "Take-off, 100 percent". Control borders, lever track and node line are #f4f1ea66. Rail nodes get a focus ring. Added a `prefers-contrast: more` block. Not run with VoiceOver or NVDA. |
| 11 | Text never on model | **partial** | Done: the 620 px stop scrim (only in stop state, so the overview fan is not darkened), text shadow on caption text, and a 380 px column. Skipped: the ribbon-opacity uniform, as the spec allows. I did not measure luminance behind the text, but no model detail shows behind it in the screenshots. |
| 12 | Live hints | **done** | Node wave: once per session, after the demo or 2.5 s idle, cancelled by any input. Hover card shows "Fire in a hurricane · Stop 4 of 8". Nodes are 12 px, labels are ink at 80%, and the cursor is a pointer. "or press →" appears on stops 1–2 of the first tour; it is removed when it does not fit. |
| 13 | Deltas | **done, with one change** | Format is "▲ 35 °C since the inlet". **Combustor pressure** reads "almost unchanged". It uses a 6% threshold, not 1%, because the model goes 40 → 38, about 5%. **Turbine at take-off** reads "▼ 950 °C" and "▼ 37×" (from the model, 1600→650 and 38→1.4), not the spec's ~1,000 and 33×. I reworded the turbine try-it line to point at these changes. |
| 14 | Stop colour | **done** | `--sc` drives the eyebrow dot, the analogy bar, the playhead dot and also the current rail node, which is no longer orange. It updates with the lever. |
| 15 | Course home | **done** | Order is now: Next up card, the route, then "How deep should I go?" after leg 1, inside the route. New sub line. The route line is darker. Leg dots are 28 px, with the current leg filled. "Start here" tag on leg 1. **Leg 1 renamed "First steps"** so it does not read "Start here Start here". Module rows show the hook as a third line. On phone I hid the progress ring so rows don't wrap so much. |
| 16 | Concept card | **done** | A 64 px strip under the title, clickable as "See it in the engine". It is skipped for plain-home modules such as A. "Got it, I could explain this" as the main button. Previous and next show the neighbouring idea's name (not on phone). |
| 17 | Motion | **mostly done** | Caption blocks stagger in at 45 ms. Detents vibrate and the name pops. "Learned" counts up the number, and on wide the engine gives a +8% glow/throttle blip without moving the lever. Completing a module runs the breath rings once on wide (not while in a stop). The finish curve redraws, and `.btn-p:active` scales to .97. All are off under reduced motion. Not checked in a screen recording. |
| 18 | Drag fade | **done** | The caption fades to 25% while dragging, the lever stays, and everything comes back 200 ms after release. |
| 19 | Keyboard help | **done** | `?` opens the dialog and Esc returns focus. A "Single-key shortcuts" switch is stored in `jet-tree-keys`. Search's empty state has a "Keyboard shortcuts" row. |
| 20 | Wider home engine | **skipped** | With the display-size home card from item 8 (about 300 px tall), a fit with safe.x = 300 hits the card. Fitting above the card gains under 5%, not 12%. |
| 21 | Course finish | **done** | Screen-reader text "Level N of 5" on level pills. Solid disclosure row with a down chevron; opening it scrolls to and focuses the first revealed idea. The nudge lasts 8 s and pauses on hover or focus. Phone breadcrumb shows only the current name, and the back button reads "Back to {parent}". |
| 22 | Evidence | **partial** | Screenshots are listed below. No real-GPU screenshot: none is available here. |

## Course sheet and `#course` (the s7 question)

The `#course` route works. It opens the sheet when the page loads with `#course` (checked in jsdom), on `hashchange` and through `__jet.open('course')` (both checked in the browser). The likely cause of s7 is that the capture harness puts the hash on the emulator's outer URL, and that hash never reaches the page frame.

**Harness clicks don't land.** Playwright `{"click": ...}` steps did nothing in this viewer, even on the unchanged v5 build. `elementFromPoint` returns the right buttons, and a JS `.click()` works. So I drove the screenshots with JS. This looks like a quirk of the harness, not of the page.

## Constraints

- `<meta name="claude:search">` is kept.
- Only plain `#hash` routes are used.
- CDN is still only cdn.jsdelivr.net.
- No text under 14 px (selfTest "Text size" passes at all three sizes).
- `POSE.stops` is unchanged.

## Final screenshots

All are in `/mnt/project-files/jet-engine-tree/design/polish-1-shots/`. They use the proof renderer.

- **Wide (1280x800, dark unless noted):**
  - `wide-home.png`
  - `wide-stop2-fan.png`
  - `wide-stop4-combustor.png`
  - `wide-stop7-shafts.png`
  - `wide-finish.png`
  - `wide-exploded.png`
  - `wide-heat.png`
  - `wide-course-home.png`
  - `wide-moduleA-dive.png` (with a test `DIVES.A` entry)
  - `wide-concept.png`
  - `wide-light-stop3.png` (light)
- **Pane (820x900, dark):**
  - `pane-home.png`
  - `pane-stop2.png`
  - `pane-stop4.png`
  - `pane-course.png`
- **Phone (390x844, dark unless noted):**
  - `phone-home.png`
  - `phone-stop2.png`
  - `phone-stop4.png`
  - `phone-stop8.png`
  - `phone-controls.png`
  - `phone-module.png`
  - `phone-concept.png`
  - `phone-light-home.png` (light)

## Risks

- **No real GPU yet.** The WebGL look, including the new glow blip and the breath run when a module is completed, has still not been seen on a real GPU.
- **Not seen in a recording.** The first-visit demo and the node wave rely on timers.
- **Possible double accent.** The pressed "Turn off Heat view" pill uses an accent border with a light orange tint. The one-accent check passes because it counts only solid fills and text colour.
- **Pane, stops 7 and 8:** the right column scrolls by about 29 px.
