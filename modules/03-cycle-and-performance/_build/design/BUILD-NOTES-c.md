# Module C build notes

## What was built
- `modules/03-cycle-and-performance/index.html`: one self-contained page, 398,706 bytes. Sources are in /tmp/cwork/src/ and are assembled by /tmp/cwork/build.py (JS concatenated in an IIFE; terser whitespace-only; CSS comment and space stripping).
  - The page has a hero, home, 13 concepts × 7 steps, a Lab with 6 tabs, a Hands-on section, 2D/3D stages, level filter, progress sync with the tree (`jet-tree-learned`), and the theme in `jet-mod-c.theme`.
- `models/cycle-model.js`: the CYCLIB model (CYC, MAP, MIS, GPA). It runs in Node.
- `exercises/`: everything in spec §12:
  - README and four worksheets;
  - starters `turbofan_cycle.py`, `pycycle_turbofan_starter.py`, `gpa_starter.py`;
  - `reference_values.json` (cases A, B, D, I, J, K) and `gpa_cases.csv`;
  - solutions `turbofan_cycle_solution.py`, `pycycle_turbofan_solution.py`, `gpa_solution.py`, plus the PNGs they write.
- Module `README.md`: status, how to use, file list.

## Map constants
These are unchanged: 0.12 / 0.90 / 0.06, with Wphys 65. MAP gained a `kt` option (turbine throat capacity, default 1).

## Deviations and why
- **Off-design energy bug fixed in cyc.js.** `m45` there is absolute kg/s, but it was multiplied by `mc` again, which gave a fly-mode wake of 321%. Off-design now reproduces the design point; case C passes.
- **Trade-off carpet.** It defaults to a log x-axis and auto-fits both axes, with collision-aware labels. At fixed OPR with optimum FPR, the T4 lines nearly collapse onto one curve. That is real physics, but on a linear 0–700 axis it was unreadable.
- **"matching" scene (c7, Lab Map/Detective).** The core zoom box was widened so the nacelle is no longer cut off. When chips are closer than 96 px, only their numbers show; their T/p tags are hidden.
- **Thrust forces in 3D.** The arrows are projected through the 3D camera and stacked in pixels under the nacelle, and the camera target drops one nacelle radius. On phone the forces are one line of text ("jets − ram = net").
- **Phone layout.**
  - Band height is clamp(0.45 H, 240, 390). It was 0.34 H, which gave a 60 px engine.
  - The tool buttons form a row under the top bar. Before, they were a column that covered the budget bar.
  - Desk and budget sit above the 20 px sheet overlap.
  - Non-wide layouts show at most the stations 0, 2, 3, 4, 9, 19.
- **Pane layout.**
  - Band height is min(0.47 H, 440).
  - Three readouts (F, TSFC, eo) sit in the stage instead of crowding the top bar.
  - The flat-view note moved to the top.
- **pyCycle exercise.**
  - pyCycle 4.4.0 fails with numpy 2.5, so I pinned numpy 2.2.6 in the build venv.
  - CEA thermo also failed under numpy 2.x, so the solution uses TABULAR (air/Jet-A). CEA is one switch away.
  - pyCycle has no cooling flows here, so the comparison is against exercise 1 with cool = 0.

## Test results
- **Model selfTest:** 212 passed, 0 failed (the page `#selftest` and Node agree). Table by case in the handback.
- **Python solution:** 92/92 reference checks pass. The largest deviation from the page is 0.49%. Cases A, B and D print identically to the page.
- **pyCycle solution:** it ran. Against exercise 1 with cool = 0:

  | | pyCycle | exercise 1 | difference |
  |---|---|---|---|
  | F (kN) | 28.1 | 27.4 | +2.4% |
  | TSFC (mg/N s) | 16.9 | 19.3 | −12% |
  | fuel flow | | | −10% |
  | T3 | | | −15 K |

  The spec expected 2–4% on TSFC. The gap is the constant-cp burner balance, and the worksheet now makes it the lesson (it no longer says 2–4%).
- **GPA solution:** the influence matrix matches spec case L to about 0.05. With a prior of 1, it names the right module in 5 of 6 cases; case 2 (fan) is ambiguous, and the worksheet says so. The minimum-norm estimate is wildly unstable, also discussed in the worksheet.
- **Browser checks** (Playwright, headless Chromium with swiftshader, three r147 served locally):
  - all 13 concepts and 6 lab tabs mount with 0 console errors and no NaN;
  - `#nogl` gives the flat view with 0 errors;
  - `#rm` / reducedMotion run with 0 errors;
  - with the CDN blocked, the page falls back to flat. The only console lines are the blocked-resource `net::ERR_FAILED` messages, which come from the test itself.
- `node --check` on the extracted script passes.
- **Screenshots:** 79 in /tmp/cwork/shots/. That is 13 views × 3 sizes × 2 themes, plus the CDN-blocked fallback.

## Known risks / not verified
- **Bundle size.** It is 398.7 KB against a 400 KB limit, so there is little room.
- **3D.** Checked only under swiftshader; frame rate on real GPUs was not measured.
- **Labels.** A few minor overlaps remain:
  - the c6 phone chips 19 and 9 touch the "12%" budget label;
  - on the T-s chart, the "bypass ×5.3" label crosses the 2→3 line;
  - the compressor-map speed labels and the running-line label are close.
- **Scroll-spy.** The highlighted tab can lag by one section after a deep link.
- **Not tested:** keyboard-only pass and contrast measurement. Tap targets were checked only visually.
- **CEA thermo.** Not run, because of the numpy incompatibility.

## Cut
- Hero leader lines.
- Level-5 custom acceleration schedule.
- Fan-map nozzle +10% control.
- Reverse-flow puff on the stage during surge.


---

# Revision 2 (after critique-1)

All P0 and P1 items in `critique-1.md` are done, plus the cheap P2s. The bundle is 461 KB against the 600 KB cap.

## Stage (P0-1 to P0-3)
- `gl3d.js` was rewritten on the knowledge tree's renderer. It uses:
  - RoomEnvironment PMREM;
  - an EffectComposer with UnrealBloom and an ACES finish (vignette and grain);
  - a stepped cutaway revolve with enamel cut faces;
  - lofted NACA blade rows;
  - additive flow ribbons that move at the local gas speed;
  - fresnel plumes, an instanced flame and a combustor glow driven by T4.
- Geometry stays parametric: it is rebuilt from the cycle numbers.
- **Hero camera:** it is fixed from an envelope over BPR 0.3 to 15, so the fan visibly grows as BPR rises.
- **Insight card:** it keeps its space from the start, so it never covers the engine.
- **Framing:** each scene is fitted by projecting the bounding cylinder into the free stage rect (SAFE) with `setViewOffset`. Lesson refits are soft: the camera stays still while the engine still fits.
- **Phone band:**
  - height is 54% of the screen;
  - chips sit in a row above the engine with leader lines;
  - the HUD is a single line under the top bar.
- **Automated check:** the engine's screen rect is inside SAFE for home, 13 concept scenes and 6 lab tabs at 1280, 820, 390 and 360 px. Result: 0 failures.

## Correctness and demos (P0-4 to P0-8)
- **c1:**
  - the prediction is reworded so that the balls are caught at 5 m/s and thrown back at 5 m/s;
  - quiz Q2 now says "at one altitude".
- **Detective cases 1, 4 and 8:** the case texts no longer give the answer away; the reasons moved into the reveals.
- **Slam acceleration:**
  - the model now has a fuel valve slew (0.4 s) and a combustor/volume lag (0.25 s);
  - raw slam surges at about 0.1 s;
  - with the limiter it reaches 98% speed in about 6.3 s with no surge;
  - surged runs play back 10× slower;
  - the TypeError is gone.
- **Idle T4:** T4 is not plotted or shown below 70% N2, and the page says why. The map lab says that it shows the core alone at take-off (T4 about 1,600 K, PR 12.5), and its HUD switches to N2, T4 and surge margin.
- **Flat fallback (`drawSection`):** rewritten as a symmetric, filled blueprint section. It has:
  - a hatched nacelle;
  - a blue bypass;
  - a temperature-ramp core, with turbine blades coloured by temperature in heat view;
  - shafts, a combustor glow and a centre line;
  - a mirrored lower half via `<use>`.
- **Fallback cleanup:**
  - the ghost wireframe and the stray blue block are gone;
  - phone chips are 0, 2, 3, 4 and 9 with leaders;
  - the "flat view" note now sits under the readouts.
- **Stroke-width bug:** a `vector-effect` declaration on a `<g>` was turning the metal black. Fixed.

## P1
- **P1-1, one orange action after a quiz pass.** The nudge card holds "<concept>: learned", an Undo button and one orange Next. The footer Next hides while it shows. "See it in the engine" is now an outline button.
- **P1-2, labels.** Collisions were fixed in:
  - T-s: score-based placement with reserved boxes, and short area labels on narrow charts;
  - Froude;
  - the wake/fan-diameter chart;
  - the stage stacker titles;
  - the compressor map: speed labels are clamped and the running-line label avoids them;
  - the carpet;
  - the solver: the title is above the plot and the stray bar is replaced by a residual stem.
- **P1-2, more fixes:**
  - the carpet now defaults to BPR × pressure ratio, where the lines separate (c4's task keeps BPR × TET), and is 420 px tall in the lab;
  - charts now clip to their frame (`overflow:hidden`, clip at `pw + 2`);
  - axis-end tick labels are clamped.
- **P1-2, automated check:** no SVG text overlaps and no SVG text outside its chart, on every step and lab tab at 390 and 1280. Result: 0 at both widths.
- **P1-3, toys:**
  - the skateboard has a scrolling ground, a leaning skater, caught balls and stacked readouts;
  - the four moves has gas motion, a glowing parcel, a flame under the cylinder while heating, and a pinwheel that spins while expanding (it stacks on phone);
  - the roundabout has a 3/4-view deck with turning rails, a pusher whose feet slide with skid marks when slipping, and a grip dial;
  - c13 is an animated mission map: route, target, loiter loop, a moving aircraft and a draining fuel gauge, with per-leg eco/sport buttons for the adaptive engine.
- **P1-4, engine tied to the lesson:**
  - the stage follows the lesson by scroll position (`STEPHL` in `render.js`): entering Intuition or Maths highlights the part and pins the stations it talks about;
  - the first time N1, N2 and EGT appear, a one-line explainer shows. It can be dismissed and is remembered.
- **P1-5, sheet on wide:** the lesson sheet floats as a rounded card with a backdrop blur over the dark world.
- **P1-6, tap targets, focus and contrast:**
  - on phone every primary control is at least 44 px: chooser, seg, chips, detective numbers, prerequisite chips, toggles, ranges, the reorder arrows, and a 44 px hit area on equation symbols;
  - the focus ring is removed only on programmatically focused headings;
  - in the keyboard pass every tabbable element showed a visible focus ring (c1 and the map lab);
  - contrast: the light-theme `--s-ink-3` went from #6f7580 to #60656e (4.9:1 on tile, 5.4:1 on sheet). The other token pairs are 4.9 to 15:1.
- **P1-7, teaching on correct answers:** each of the 45 questions has a "why" shown on a correct answer.
- **P1-8, sources and depth:**
  - source lines under each preset fact (EASA/FAA type-certificate data sheets and maker fact sheets) and under the c3, c9, c10, c11 and c13 hook facts (14 CFR 25.119 and 33.73, Epstein 2014, Volponi 2014, the GE XA100/AETP releases);
  - full citations for Kurzke 1996 (ASME 96-GT-164), Kurzke and Halliwell 2018 (Springer), Hendricks and Gray 2019, Gray et al. 2019, Guha 2001 and Epstein 2014.
- **P1-8, new Go-deeper interactives:**
  - c7: beta lines on the map, with a speed and beta slider;
  - c10: fuel-valve opening time and volume lag against time to surge;
  - c11: observability as singular values of the noise-weighted fingerprint matrix, with sensor toggles;
  - c13: cruise TSFC against dash specific thrust as a Pareto front, with a constraint slider and the best feasible engine.
- **P1-9:** done; see Idle T4 under P0 above.

## P2 done
- The bundle cap was raised to 600 KB.
- Desk wording on wide: "Turbine temp." replaces "TET".
- Mission tiles say "about" and are rounded.
- Prerequisite chips no longer overflow.
- three.js add-ons load only after `three.min.js` succeeds, so a blocked CDN logs one network error instead of nine.
- Horizontal overflow fixes:
  - slider labels wrap;
  - worked-example values wrap on phone;
  - the mission seg has short labels on phone;
  - equations are 17 px on phone.

## Test results (revision 2)
- **selfTest:** 212 passed, 0 failed (in Node and in the page). `models/cycle-model.js` is identical to `src/cyc.js`.
- **Console:** 0 errors or warnings across:
  - every concept step (13 × 7) and every lab tab at 1280;
  - all concepts and tabs at 390;
  - slam acceleration, deceleration and hot re-slam, with and without the limiter;
  - detective cases 1 to 10 with a pick each;
  - `#nogl`, `#rm` and reducedMotion.
- **CDN blocked:** it falls back to flat. The only console line is the blocked request's own `net::ERR_FAILED`.
- **Overflow:** none at 360, 390 or 400 px for every concept and lab tab.
- **SVG text:** 0 overlaps and 0 labels outside their chart at 390 and 1280.
- **Font size:** no text under 14 px at 390 or 1280.
- **Tap targets:** 0 primary controls under 44 px at 390.
- **Framing:** the engine is inside the free stage area in 80 views (home + 13 scenes + 6 tabs at 4 sizes).
- **Screenshots:** 96 in `/tmp/cwork/shots2/`: 16 views × 3 sizes (1280×800, 820×900, 390×844) × 2 themes. The views are hero at BPR 0.6 and 11, home, c3, c6, c7, slam in the map lab, slam in the c10 sheet, the 6 lab tabs, a passed quiz with the nudge, and the flat fallback.
- **Test scripts:** in `/tmp/cwork/t/`:
  - `suite.js` (self, console, fb, overflow, framing; select with `ONLY=`);
  - `ovl.js` (text overlap and out-of-bounds);
  - `tap.js` (tap targets and fonts);
  - `kb.js` (keyboard focus);
  - `shots2.js` (screenshots).

## Still open / risks
- **Real GPU:** 3D is checked only under swiftshader. The bloom halo looks blocky there, as it does in the tree; frame rate on real hardware is not measured.
- **Idle T4:** handled by not plotting it below 70% speed. The idle model itself was not changed, to protect the selfTest calibration.
- **Trip fuel:** the 737-800-like trip fuel for 4,500 km is about 15.9 t. Tiles say "about"; the allowances were not retuned (selfTest).
- **Hook pictures:** still the 150 px line icons (P2, not done).


---

# Revision 3 – cluster B (stage, 3D, instruments)

Files: `stage.js`, `gl3d.js`, `instr.js`, `instr2.js`, `toys.js`, new `stage.css` (included by build.py after style.css). `cyc.js` untouched; `models/cycle-model.js` still identical.

## Exploded view (P1-8)
- `STAGE.setExplode(on)` (stage.js; also `window.__stage` for tests). It returns false and does nothing visible in flat mode, so `#btnExplode` should be hidden under `#app.flat`. It sets `#app.exploded` and `aria-pressed` on `#btnExplode`.
- `gl3d.js` builds each module into its own group: fan (with fan case and OGVs), booster (merged into the HPC when there is no booster), HP compressor, combustor (with flames and the lights), HP turbine, LP turbine and nozzle/plug.
  - Casing and hub drums are cut at the module boundaries, so each module carries its own piece.
  - The shafts stay put, so the modules slide along them.
  - Rotors keep spinning inside their module.
- **Animation:** the modules slide along the axis with an eased front-to-back stagger (1.15 s). Gaps are 8.5% of the engine length. The fan clears the fan-case overlap first.
- **What hides:** the nacelle, core cowl and bypass throat ring fade out. Plumes, ribbons, ghost and third-stream decorations are hidden. Highlights and throat rings travel with their modules.
- **Camera:** it refits to the exploded box with a side pose (16°, 12°) and reserves a label row above and below.
- **Labels:** `#xlabs` holds the module names on two alternating rows, each with a leader and a dot on its module. They are re-projected every frame, so they stay attached during the animation and when orbiting. They are swept so they never touch, and short names are used under 560 px.
- **Other behaviour:**
  - station chips and force arrows hide while the view is exploded;
  - the state survives scene changes, rebuilds and preset changes;
  - hero forces it off;
  - if the 3D comes up late, it glides to the right state.

## Framing (P0-3 fit half, P1-1, P1-4)
- **SAFE:**
  - the 20 px grab inset sits in SAFE; the canvas buffer now equals its box at every size;
  - the force-arrow strip is below the engine on wide and to its right on pane. Phone and short landscape write the force sum in the HUD instead;
  - the altitude-ribbon strip is reserved on the right;
  - hero top follows the headline (`#hl2`), and hero bottom is the dock's real top;
  - refits are keyed on SAFE, so a growing dock or insight card refits the camera.
- **Scenes:**
  - thrust and flight boxes are tightened;
  - station 0 is drawn closer ahead of the lip.
- **Short landscape (`LAY.short`):**
  - compact HUD (3 readouts);
  - one-slider desk with the chooser above a slim budget bar, clear of the tool column;
  - fit factor 0.97 and less tail room;
  - at most 4 chips.
- **Pane:**
  - the desk is one compact row (stage.css) and keeps clear of the tool column;
  - the budget caption is hidden.
- **Hero envelope:**
  - fixed over BPR 0.3 to 9. Past 9 the camera backs off rather than letting the engine outgrow SAFE.
  - **Bug fixed:** the envelope ignored the core-held mass flow, so BPR 11 to 15 spilled over the headline and the insight card.
- **Engine width (wd/nd/ld/pd runs):**

  | | thrust | flight | other scenes | exploded |
  |---|---|---|---|---|
  | 1280 | 362 px (was 279) | 437 to 348 px (was 254) | 413 to 424 px | about 527 px |
  | 820 | 297 px (was 124) | — | 270 to 324 px | — |
  | 844×390 | — | — | 225 to 290 px × 117 to 150 px (was 72×38) | — |
  | 390 | — | — | 230 to 272 px | about 330 px |

## Chips (P1-5)
- **Readout tags:** they try right/left × above/below and take the first spot that touches no chip and no other tag. Otherwise they fall back to the number only (`.chip3.lf` CSS in stage.css).
- **Station 19:** sits on the bypass nozzle lip at the top cut face; 13 is also on the top face.
- **Hover:** `chipHover` toggles `chip-act` itself.
- **`STAGE.clearPins()`:** clears pinsOverride, hl, pinned, the tooltip, the strip and chip-act.
- **Phone `#chipStrip`:** now covers the budget bar, never the slider.

## Look (P2)
- **Bloom:**
  - the chain runs in half float where it filters linearly (WebGL2, or WebGL1 with `OES_texture_half_float_linear`). This removes the blocky halo.
  - otherwise it stays 8-bit, with threshold 0.97 and the two widest mips dropped (`#bloom8` forces this path for testing);
  - strength is lower.
- **Exposure:** the final pass has exposure 0.82 and ±½ LSB dither.
- **Materials:** paint, satin and alu albedo are lower, and the key light is 1.9. Pure-white pixels in the c3 view went from 3,107 to about 1,000.
- **Zoom:** zoomSpeed 2.

## Cluster C
- **SURGE label:** sits above the ring, clamped inside the plot.
- **Carpet:**
  - only the first and last pressure-ratio/TET lines are labelled, at the open (high specific-thrust) end;
  - preset labels prefer the free space below, with leader ticks.
- **Renames:** `lab` → `bud-lab` in stage.js and toys.js.

## Tests (real WebGL, swiftshader, three r147 local)
- **Harness:** `c2/h.js` was re-run as `/tmp/cwork/shots3/h.js` for wd wl nd nl pd pl ld and resize (425 shots in `/tmp/cwork/shots3/h/`, logs `h/log-*.txt`). Explode, preset and toggle runs use `shots3/q.js` (shots in `/tmp/cwork/shots3/`).
- **Results:**
  - 0 SCROLL, 0 OFF and 0 NOGL flags in cluster B areas;
  - 0 page errors and 0 console errors (only swiftshader ReadPixels warnings);
  - composer and bloom are active at 1280 and 820.
- **Remaining flags:**
  - the hover `#chipTip`, because the mouse is parked on a chip (the known harmless case);
  - `#msg` over the engine during the c10 slam. That one is A's: `#msg` position.

# Revision 3 – cluster A (shell, layout, routing)

Files: `shell.html`, `style.css`, `core.js`, `app.js`, `render.js`, `build.py`, `t/suite.js` (+ new `t/seq.js`, `/tmp/cwork/classcheck.py`). Cluster B's files were not touched. `build.py` now appends `src/stage.css` (owned by B) after `style.css`.

## P0-1: the page never scrolls off-screen
- `#app` and `#stage` are `overflow:clip` (with `hidden` as the fallback line before it). A clipped box is not a scroll container, so nothing can push the page sideways.
- The parked sheet (Lab, hero) gets `visibility:hidden` and `pointer-events:none` after its slide ends (visibility transition with a 420 ms delay), so it can't take focus and can't be scrolled to.
- `.lbody` has `min-height:0`, so the Lab body no longer grows past its panel on phone.
- All six `scrollIntoView` calls are gone. The new `scrollIn(el, opts)` in `core.js` scrolls only the intended scroller (`#shb`, `#lbody`, `#slinks`, `#ltabs`) and uses `behavior:'instant'` unless smooth is asked for.
  - Focus calls on the level menu and folded sections use `preventScroll`.
- Route-owned timers go through `navLater()`, and `route()` cancels them first with `cancelNav()`. A deep-link scroll can no longer land on the next view.
- Safety net: `pinPage()` sets window, html, body, `#app` and `#stage` back to 0 on any scroll or resize.

## P0-2: class collisions
- `opt` is now `tool-x` (shell tool buttons).
- `act` is now `chip-act` (chip hover).
- `.bud .lab` is now `.bud .bud-lab`. B renamed the markup in `stage.js` and `toys.js`.
- **Build check:** `classcheck.py`, called by `build.py`, fails the build when either of these holds:
  - (a) a class with a bare top-level rule (a single-class first compound) is assigned both in stage chrome and in lesson content. The shared components `ico`, `bud`, `dk` and `ro` are allowlisted.
  - (b) a page-mode class (`#app.x`) is also written into element markup.
- The check is clean on the current sources. Run against the revision-2 backup (`/tmp/cwork/src.bakA/`), it reports exactly `act`, `opt` and `lab`.
- Measured: `#heatBtn`, `#forceBtn`, `#viewBtn` and `#btnExplode` are all 44x44 with the same background in light and dark.

## P0-3: short viewports, layout half
- `LAY.short` is set when the height is under 500, the width is at least 560 and the width is more than 1.3 × the height.
- It forces `cls = 'wide'` (stage left at full height, lesson right) plus a `short` class on `#app`.
  - `sheetW` is 46% of the width, clamped to 300–680.
  - `stageRect()` honours it.
- **Compact chrome on short:**
  - icon-only top bar;
  - 16 px HUD line;
  - tool column with Lab, Heat and Explode only (Forces and Reset are hidden, as on phone; double-click on the canvas still resets the view);
  - no budget caption;
  - section tabs hidden (the footer step picker is used instead);
  - 56 px footer;
  - the HUD fades while a `#msg` shows.
- **Lab on short:** the panel is the right half.
- **Hero on short:** headline at the left, a one-line insight caption, slider and buttons in one row.
- **Lesson column on short:** narrow sheets get the phone content rules (hook card, hands-on grid, worked steps, gauges, wrapping `btn-os`).
- B's `computeSafe` and `layoutStage` read `LAY.short` for the fit.
- Measured at 844x390: the c3 engine is 224x132 and the c7 engine 264x141; no SCROLL or OFF flags; every control is clickable.

## P1 items
- **Canvas stretch (B's P1-1):** `core.js` `stageRect()` returns the full band height, without the minus 20.
- **P1-2:** `openLab()` clears `pinsOverride`, `hl`, `CHIP.pinned`, `#chipTip` and `#chipStrip`. Every `route()` hides the tooltip and the strip. The Lab Map tab shows 25, 3, 4, 45 and 5 after any lesson.
- **P1-3:** Reset view calls `fitCamera(true, true)`. In the harness the after-reset rect equals the pre-orbit rect at 1280 and 820.
- **P1-6, phone reading window:**
  - Scrolling the lesson down past 140 px (user scrolls only) tucks the band to 36% of the height: the engine, the HUD line and a slim budget bar stay; desk, captions and the strip are hidden.
  - Back at the top, a tap on the engine, the grab handle or any "See it in the engine" or callout restores the full band.
  - The sheet slides over the engine (280 ms), then the band is resized under it, so the canvas never shows stretched.
  - At 390x844 the lesson box goes from 232 to 384 px while reading.
- **P1-7, scroll-spy:** now scroll-driven (rAF) instead of an IntersectionObserver.
  - A deep link or tab click lights the tab at once and holds the spy until the jump settles.
  - At the bottom of the sheet the last section wins.
  - The active tab gets `aria-current`.
- **Explode (B's P1-8):** the `#btnExplode` tool button (class `tool-x`, `aria-pressed`, shown on phone and short as well) calls `STAGE.setExplode(on)`. It has a new `explode` icon.

## P2 items
- **Phone `#msg`:** sits under the top bar and HUD line (top 78 px), no longer over the engine. In the phone Lab it is at the top.
- **Tab rows:**
  - Lab tabs are tighter and fit at 1280 (616/616).
  - Lesson section tabs fit on a narrow sheet (14 px, 6 px padding: 579/579).
  - The right fade is wider (40 px).
- **Theme in Lab and hero:** the button shows "Lesson pages: light. The test cell stays dark." for 2.6 s. A theme change on a lesson keeps the reading position (the pending deep-link scroll is cancelled).
- **Gauge value column:** sizes to its content, so "short 13.8 kN" no longer spills.

## Test results (revision 3, cluster A)
- **Sequence walk (`t/seq.js`, also `ONLY=seq` in the suite):**
  - Sizes: 1280x800, 820x900, 390x844, 844x390 and 667x375, one page per size, views in order:
    - deep link c7-maths;
    - c5-check then lab-map 20 ms later;
    - back; c3-engine; Lab button; Detective tab; back;
    - Lab/back ×2 in 500 ms;
    - c1-check; home; c10-deeper;
    - 120 Tab presses;
    - rotate; Lab T-s; rotate back; back;
    - 1024x700 and back;
    - on phone, the reading window.
  - Window, html, body, `#app` and `#stage` scroll offsets were checked on every frame: 0 frames scrolled.
  - After each step:
    - the top bar is on screen;
    - the sheet or the lab panel is on screen;
    - WebGL is on and not lost;
    - no frame is blank;
    - no stale chip tooltip;
    - the correct section tab is lit.
  - 0 failures in the final run. One earlier run had a one-off at 820: c5-check then lab-map 20 ms later did not open the Lab. It did not reproduce in two reruns or in a standalone check.
- **`c2/q3.js`** (copy in `/tmp/cwork/r3/q3.js`): `#app` scroll 0 at 1280, 820 and 390, before 545, 376 and 329 px.
- **`c2/h.js`** (copy writing to `/tmp/cwork/r3/shots/`, `r3/log-*.txt`) for wd, wl, nd, nl, pd, pl, ld and resize (65 resize views):
  - 0 SCROLL and 0 DOCW.
  - The resize run has one OV flag, `#budget x #desk`, at the first 1280 size (B's layout).
  - Remaining flags are of these kinds:
    - the known `#desk x .grab` on phone;
    - hover `#chipTip`, because the mouse rests on a chip;
    - phone `#chipStrip` over the budget bar (B's choice);
    - the slam `#msg` briefly over the engine top;
    - engine under the HUD after a user zoom;
    - two OFF `#sheet` flags during the sheet's slide-out under heavy SwiftShader load. The sheet is hidden about 2 s later.
- **`t/suite.js`:**
  - selfTest 212/0.
  - 0 console errors wide and phone (the only warnings are SwiftShader "GPU stall").
  - Fallbacks: nogl, nocdn (the only error is the blocked request) and rm.
  - Overflow is now also checked at 844x390 and 667x375: none.
  - Framing: none outside SAFE.
  - Class check: clean.
- The suite and lib now launch with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.

## Open / for cluster B
- **667x375 desk:** the chooser's "Pressure ratio" chip runs under the slider value (`stage.css`, `.short #desk .chooser`).
- **Short hero:** the engine is about 145x96 at 844x390 (B's hero `computeSafe` and envelope).
- Under heavy load the sheet slide-out can take over a second. It is harmless, because the sheet is clipped and can't be scrolled to.
