# "Be the FADEC" (module 10): critique of the first version and fix plan

Reviewed: `site/index.html` (543 KB, built from `src/`), the 85 screenshots in `shots/`, and about 110 fresh captures in `critique/` (every stop and every bench at 390 x 844 and 1280 x 800, the intro timeline, real taps, pane width, light theme, closed-sheet captions, popovers, bench runs). Harness: `critique/cap.js`, `t2.js`, `t3.js`; contact sheets are `critique/cs-*.png`.

All captures were rendered with SwiftShader (software GL). Frame rate, bloom banding and the soft look of close-ups are partly an artefact of that; items that need a real GPU to confirm are marked **[check on device]**.

## Verdict in one paragraph

The teaching content is the strongest thing here and is close to the bar: the through-line works, the hooks and "opposite of what you'd think" tiles are good, the maths is readable, the simulations are correct (`selfTest()` passes 12/12, no console errors). The experience around it is not at the bar. On a phone every bench is a 790 to 1,816 px form scrolled through a 339 px window, so the chart, the controls and the engine are never visible together, and "Take the controls" drops the learner into the middle of the bench. The 3D close-ups (stops 5, 7, 8, 12) are visually chaotic, and in several stops the engine barely reacts to the bench, which is the module's central promise. Under the owner's rule this is a rebuild of the bench presentation and the stage direction, not of the content.

## 1. The nine gate questions

| # | Gate | Verdict | Evidence |
|---|---|---|---|
| 1 | Teaches in 30 s | **Pass, weakly** | The slam works and the idea lands ("the lever is a request"). But: on wide the lever is a 28 px thumb at the far right edge, 700 px from the instruction; the tape is 240 px, unlabelled and easy to miss; the self-demo's 8 s idle timer starts at boot (`APP.introT0` in `app.js`), not when the engine has finished appearing, so on a slow load it can play before a newcomer has read the line; the payoff caption only arrives after the 7 s spool-up; "Take-off" breaks as "Take-/off" in the phone headline. `critique/intro-w-*.png`, `intro-p-slam9s.png` |
| 2 | Do, not read | **Fail on phone, partial on desktop** | All 13 benches exist and compute correctly. But phone bench heights are 892, 790, 951, 869, 1232, 1605, 1235, 1816, 1172, 1026, 879, 1008, 1369 px (stops 1 to 13) against a 339 px visible sheet body at `half`. Chart and sliders are never on screen together. "Take the controls" scrolls 544 px past the bench top on phone and about 80 px past it on wide (title and tabs hidden under the chip row). `cs-p-*.png`, `p-k5-takecontrols.png` |
| 3 | Next step obvious | **Partial** | Primary button, rail, next card are right. Inside a bench nothing says what to do first: 13 to 52 controls appear at once. At the default depth (Intermediate) "Try it" is folded away for stops 6 to 13, so the goal-based tasks, the thing that tells you what to do, are hidden for 8 of 13 stops. |
| 4 | 14-year-old and PhD | **Copy passes; delivery fails** | Hooks, surprises, worked examples and "Go deeper" are good at both ends. But 56 of 67 quiz questions have the right answer in position B and options are not shuffled: by stop 3 a 14-year-old is pattern-matching, not thinking. Bench density is hostile to a beginner. |
| 5 | Beautiful and calm | **Fail** | Stops 7, 8, 12: wires and pipes cross in free space, ghosted shells stack into grey mush (`cs-w-3.png`, `w-k3-bird.png`). With the sheet closed the caption text runs over the engine (`cs-wl-b.png`, `cs-wl-c.png`). Chart labels collide in benches 1, 2, 3, 5, 7, 9, 13. Orange is on toggles, bars, selected buttons, feedback text and the primary button at once, so "one orange thing = act here" is lost. The rail is a row of dots with the clock printed twice; the home page's rail is a labelled chart. The schematic is a 180 px wiring sketch floating in a 1280 px stage. |
| 6 | Phone | **Fail** | As gate 2, plus: horizontal overflow in benches 4, 6 and 8 (`predict` options and the FADEC channel boxes run off the right edge); the FADEC signal table wraps cells to three lines instead of collapsing to cards (spec 9.4); stray sensor labels ("N1", "N2", "EGT") sit under the top bar at stop 7; rail level names are clipped ("ERMEDIATE", "VANCED"); the phone schematic is cropped and its labels overlap (`cs-misc-p.png`). |
| 7 | Seen | **Now yes** | The existing set covered 6 of 13 benches. `critique/` now covers all 13 at both widths. Every fix below must be re-shot with `critique/cap.js` before it is called done. |
| 8 | Immersive | **Partial fail** | The world is there and the camera work between stops is good. But the engine is not yet the feedback: dragging core speed from 60 to 100% at stop 7 moves a few 6 px white squares (`cs-react.png`); the fuel valve from 5 to 100% changes dash density slightly; the twin at stop 13 is not visibly a second engine. On wide the docked sheet covers 45% and the subject is sometimes cropped under it (stop 1). |
| 9 | Proud next to the best | **Not yet** | I would show the intro, the copy and the slam map. I would not show stops 5, 7, 8 or 12 on a phone. |

## 2. What is good and must not be damaged

- All copy in `data1.js`, `data2.js`, `data3.js`: voice, analogies, surprises, worked examples, per-option quiz explanations. Edit only where a fix below says so.
- The simulation core and its `selfTest()` numbers (7.0 s slam, 555 °C start peak, 1.19 kg/s regulated flow, Kalman ranks).
- Equation rendering, the light sheet, glossary popovers, search, depth filter, progress storage, deep links, keyboard support.
- The slam map (bench 6) and the spectrum (bench 11) as chart designs.

## 3. Fix list

IDs are used again in the work packages. "Result" is the acceptance test.

### P0: must fix

**P0-1. Bench kit v2: a bench is a stage and a control strip, not a form.** (benches1.js kit, then every bench)
What: `benchFrame` gains a sticky top region that always holds the one primary chart or diagram, the bench tabs, up to three live readouts and the feedback line. Controls scroll underneath it. Secondary controls (fault lists, scenarios, extra modes) go in a closed "More to try" section. Contract in §5.1.
Result: at 390 x 844 with the sheet at `half`, every bench shows its primary chart and at least one control at the same time with no scrolling, and its tabs never leave the screen. No bench is taller than 760 px on phone before "More to try" is opened.

**P0-2. Phone "bench mode" for the sheet.** (ui.js, style.css)
What: when layout is `phone` or `pane`, the sheet is at `half` and `#benchHost` intersects the sheet body, add class `benchmode` to `#sheet`: the 56 px breadcrumb row collapses to 0 (the chip row stays, 44 px), giving the body about 395 px instead of 339. Publish the visible body height as CSS variable `--bench-vh` (px, unitless number times 1px) on `#shBody`, updated on detent change and resize. Leave `benchmode` when the bench scrolls out.
Result: `critique/cap.js p` shows the chip row, the sticky bench stage and controls together; breadcrumb returns when the learner scrolls to "In the engine".

**P0-3. "Take the controls" lands on the bench top.** (lesson.js `scrollToBench`, `scrollToPart`)
What: compute the target with `getBoundingClientRect()` relative to `#shBody` plus current `scrollTop`, not the `offsetParent` walk; when the sheet detent is changing, run it again on the sheet's `transitionend` (and once after 450 ms as a fallback). Offset so the bench title sits 8 px under the chip row.
Result: after a real tap on "Take the controls" at 390 and 1280, `bench.getBoundingClientRect().top - shBody.getBoundingClientRect().top` is between 0 and 16.

**P0-4. Shuffle quiz options.** (lesson.js `quizQ`, `bindQuiz`)
What: render options in a per-question order from a seeded shuffle (seed = stop id + question index + a per-visitor number stored in `jet-k10`), keep scoring by original index via `data-oi`. Do not reorder the data.
Result: across the 67 questions the right answer's displayed position is roughly uniform; stored scores still read correctly after reload.

**P0-5. One hero per stop: declutter the 3D.** (scene.js `PRESET`, `buildSystems`, `wireRoute`, `applyGhost`)
What:
- Preset values below 0.3 become 0 (hidden), not dim. A stop shows its subject systems and nothing else. Harness wires are hidden everywhere except stops 1, 4 (the one loop), 8 and 12.
- Stops 8 and 12: at most 7 wire pairs (the 7 signals on the bench's board), routed as two flat ribbons (A solid, B dashed) that run along the fan case in parallel lanes 0.03 apart and turn in right angles into the box connectors. No free-space arcs. All pipes hidden. Ghost shells at half their current opacity.
- FADEC model: an open grey box with two clearly separate boards, each carrying a sprite label "A" / "B", a row of connector blocks on the engine side, and a visible cross-link. The in-control board glows; the other is at 40%.
- Fuel and oil pipes may not pass in front of the stop's subject from the stop's pose; re-route or hide per preset.
Result: at stops 7, 8, 12 a newcomer can name what they are looking at from the picture alone; no two unrelated lines cross within the safe rectangle.

**P0-6. Make the engine the feedback: exaggerate every live reaction.** (scene.js `setVanes`, pipe and wire materials, `buildTwin`, per-frame world reads)
What, per stop (all read existing `world` keys; see §5.3):
- k5: three variable-vane rows of at least 16 real blade-shaped vanes each, chord at least 0.16 units, light metal with an accent leading edge; they pivot through the full 0 to 40° of `world.vg.vsv`; the unison rings rotate with a visible lever arm per vane; the actuator ram extends. Bleed doors (`vg.vbv`) open as real gaps with blue ribbons escaping. `vg.stall` paints a flickering dark-orange patch on the first rotor rows.
- k4: fuel pipe radius scales 0.6x to 1.8x with its flow, dash speed with flow; the bypass loop is clearly brighter and faster when bypass flow is high; spray cones at the nozzles scale with `fuel.mdotEngine`.
- k8: starter air ribbons, visible spark flashes at the two igniters, flame spreading round the annulus on light-off.
- k1: one bright pulse travelling round the loop; the spool's tint and speed visibly hunt.
- k3: a failed sensor's wire turns grey and dashed-hatched and its sensor node pulses accent once; `world.fx.bird` (new, §5.3) triggers a 400 ms flash at the fan face and a 2 px camera nudge (nothing under reduced motion).
- k12: white ice crust on lip and spinner whose thickness follows `ice.thick`, sheds on `ice.shed`.
- k7: fan orbit exaggerated 40x with the unbalance dot and trim-weight dot visible.
- k11: board traces light as `world.tests` / `world.codeLit` rise.
- k10: the wireframe twin starts offset 0.35 units and 6° from the engine and slides onto it as `|est.residual|` falls.
Result: for every stop, two screenshots of the stage at the bench's control extremes differ obviously at 390 px (add the pairs to `critique/t3.js`).

**P0-7. Poses and safe rectangles.** (scene.js `POSES`, ui.js `computeSafe`)
What: pull the close-ups back and re-aim: k5 fit 3.6 x 2.4, k13 4.0 x 2.6 with the eight EGT probes as glowing-tip rods that read as probes, k3 and k11 framed on the box with the fan out of shot. With the sheet closed on wide, the safe rectangle must exclude the 400 px caption column (x from 464) so text never sits on the engine; add the left scrim. With the sheet docked, the whole subject must be inside the safe rectangle (stop 1 currently hides the nozzle under the sheet).
Result: `cs-w-*.png` and the closed-sheet shots show no text over geometry and no cropped subject at any of the 13 stops, wide and phone.

**P0-8. FADEC bench (stop 8) restructured around the story.** (benches2.js `BENCHES.fadec`)
What: the bench opens on the moment, not on a quiz. Order: (1) sticky stage: the signal board as seven compact rows (name, A, B, used, state) with a one-line channel strip ("A in control · B standby"); (2) one primary action: "Thump: fly through the bird"; the board shows A and B disagree and the learner picks Use A / Use B / Use the model / Safe side, with feedback; (3) the remaining voter cards follow as "Next case" (6 total); (4) "Break me" fault list and the lever and model toggle under "More to try". Under 520 px the board is cards, not a table (spec 9.4). A failed cell shows the word `FAIL` on hatch, never a three-line "invalid: no signal". Remove the horizontal overflow (channel boxes).
Result: phone height at most 760 px closed; the first tap a learner makes is the bird; no horizontal scroll at 390.

**P0-9. Benches 1 to 7 and 9 to 13 moved to the kit, each with one obvious first action.** Per-bench specifics:
- 1 senses (B): the four modes become kit tabs (today "Speed" wraps alone onto a second row); thermocouple diagram labels collide ("wire B" under the voltmeter box): lay out from fixed slots.
- 2 fuel (B): diagram labels collide ("35 bar" on the pipe, "bypass loop 1.09 kg/s" crammed); make the valve box in the diagram draggable as well as the slider; three readouts in the stage, the fourth in the body.
- 3 start (B): never place the two charts side by side below 720 px bench width (at 580 px they are 130 px wide with overlapping labels); use tabs. The three switches (starter air, ignition, fuel) are the hero controls: directly under the chart. Scenario and speed selectors go to "More to try".
- 4 loop (B): show the three modes as "Step 1 of 3: you are the controller", with disabled steps explaining why ("Finish step 1 to unlock"); `predict` options must wrap (overflow at 390).
- 5 rig (B): redraw the rig diagram to fit the width (the right end is clipped at 390: "hc"); the five actions become one segmented control; label the histogram's x axis and mean.
- 6 slam (B): map and tape as kit tabs; "Who's driving?" becomes a one-line live annunciator in the stage ("Driving: acceleration schedule") with the seven-row list under "More to try"; `predict` overflow fixed. Target at most 760 px (today 1,605).
- 7 vg (C): axis titles sit on top of the handles and the "what the blade feels" labels overlap each other; fault buttons go to "More to try"; first action is "Accelerate".
- 9 bleed (C): do not open in an alarm state the learner did not cause (default to one pack, 1.7%, under the limit); the stage is a proper compressor-map chart with the operating point moving relative to the surge line (that is the surprise), replacing the 120 px inset with colliding labels; thrust bar in ink, EGT bar in temperature orange with a dashed accent limit tick, accent only on the limit.
- 10 ice (C): the lip section is the hero: larger, with droplets that visibly freeze into a growing crust; replace "Mark this temperature as where ice... starts / is fastest / stops" with a small ice-rate-against-temperature strip the sweep fills in, with three tappable markers.
- 11 vib (C): separate the "Fan, once per turn" label from the advisory label; otherwise keep.
- 12 cert (C): on phone the cards and the bins are more than a screen apart; change round 1 to one card at a time with a single row of five level buttons (A to E), like the voter cards. Rounds as kit tabs.
- 13 twin (C): stage shows only estimate against truth; the three sensor plots move to a "What I see" tab; chart titles collide ("surprise in e..." under "healthy filter"); the `10⁻⁶` readout becomes words ("sluggish" to "twitchy") with the number in mono after it.
Result: bench heights and overflow report from `critique/cap.js` (it prints both) show no bench above 760 px on phone and an empty overflow list.

**P0-10. Schematic rebuilt as a real second view.** (schematic.js, style.css)
What: fill the safe rectangle (today it occupies about 15% of it). Landscape `viewBox 0 0 1200 640` and a separate portrait arrangement `0 0 640 900`, both from a layout table so labels cannot overlap: engine silhouette across the top, then fuel row, air row, brain row. 14 px minimum text at rendered size. Per-stop presets brighten the subject row and dim the rest. On phone at `half` the portrait arrangement scrolls so the stop's subject row is in view. It follows the sheet theme: paper (`--sheet`, ink lines) in light, night in dark; the 3D stage stays night (this amends spec 2.12 for the schematic only). Fix the dimmed-to-invisible state at stop 2 on wide.
Result: `?nogl=1` at 390 and 1280, light and dark: every label readable, none overlapping, subject row obvious.

**P0-11. Links and metadata.** (shell.html, ui.js, data1.js, lesson.js)
What:
- After `<title>` add: `<meta name="claude:search" content="Interactive lesson from Jet Engine Academy on how a jet engine is controlled. You play the FADEC, the engine's computer, through one flight in 13 stops: sensors, fuel metering, starting, feedback control, acceleration limits and surge, variable vanes, redundancy and fault handling, bleed air, anti-ice, vibration monitoring, certified software and model-based control. Each stop has a live 3D engine, a hands-on simulation, the maths, a quiz and Python exercises, from beginner to PhD level.">` (under 600 characters).
- Exercise links are absolute. Folder: `https://github.com/moiz-lakkadkutta/jet-engine-academy/tree/main/modules/10-controls-sensors-systems/exercises`. Files use the matching `/blob/main/.../exercises/<file>` URL. Link the `.ipynb` first ("Open the notebook"), the `.py` second, solutions under the existing disclosure. All open in a new tab with `rel="noopener"`.
- Knowledge-tree links: relative when the page is in the repo layout, GitHub otherwise. Constants in §5.4.
Result: no `href` in the built page begins with `exercises/`; opened from `site/` (standalone) the back link goes to the repo and is labelled "Course"; opened from `modules/10-controls-sensors-systems/` it goes to `../../knowledge-tree/index.html`.

**P0-12. Missing exercises ex03, ex04, ex08.** (site/exercises/)
What: build `ex03_fuel_metering`, `ex04_start`, `ex08_bleed_offtake` to spec §8.2 and the folder's conventions: `.py` with `# %%` cells plus `.ipynb` twin, `k10kit` checks and `hint(n)`, a hook in the teacher's voice, numbers that match benches 2, 3 and 9 (port the constants from `src/sim.js`, read-only), solutions in `solutions/` with executed notebooks, each under 20 s. Update `README.md` (add three table rows, delete the "not in this folder yet" line, suggested order). The page already lists all three, so today those links are dead.
Result: every solution runs clean; every exercise file stops at the first unfinished task with the friendly message; `K10_KEEP_GOING=1` runs through.

### P1: should fix

**P1-1. Rail redesigned as a flight profile.** (ui.js `buildRail`, `layoutRail`, `updateRail`; style.css) Draw altitude as a filled area under the line (8% ink), like the home page's pressure chart. Print the clock once: remove the mono clock under the current node (the label above already reads "01:10 · Bird"). Current stop's name plus the next one only. On phone the level names must not clip: one bracket label visible at a time, centred on the current leg. With the sheet docked on wide, the rail keeps at least 44 px pitch or switches to the phone strip.

**P1-2. Intro polish.** (ui.js `capIntro`, `bindLever`; app.js `introTick`; style.css) Lever thumb 44 x 56 with a short "drag up" chevron hint that pulses once, placed within 240 px of the caption on wide; start the self-demo's 8 s idle timer at the end of the settle (first rendered frame plus 3 s), not at boot; tape 320 x 96 with end labels on the traces ("lever", "fuel", "fan speed") and a caption line "The gap between the dashed line and the green one is me."; "Do that again without the limiter" as an outlined button; non-breaking hyphen (U+2011) in "Take‑off" wherever it is in a heading.

**P1-3. Orange means one thing.** (style.css) Toggle on-state: `--ink` track with `--stage` thumb, not accent. Selected segmented or fault button: ink border and `--stage-raise` fill. Accent stays for the primary button, the current rail node, limit lines, and "act here" highlights in feedback text.

**P1-4. Chart label collisions.** (chart.js) Axis titles are drawn above the plot's top-left corner, outside the data area. End-of-line labels get a 4 px `--stage` halo and are nudged apart when closer than 16 px vertically. Limit labels keep the right end to themselves. Below 280 px plot width, drop to three ticks.

**P1-5. "Try it" is never hidden.** (lesson.js `applyDepth`, `renderStop`) The Basic tier is tagged Beginner at every stop; only the Challenge tier folds by depth. After the Intuition part add one inline line: "Now try: {first basic task title}" that scrolls to it.

**P1-6. Page weight.** Today 543 KB (JS 476 KB minified, CSS 54 KB, shell 10 KB; 194 KB gzipped). Stronger terser settings gain under 1% (I tried). Realistic floor without cutting teaching content is about 450 to 460 KB:
- A: delete dead code lifted from the home page in `lift.js` (`sectionSVG`, `sectionShapes`, `gasPaths`, `flowPaths`, `coreGradStops`, `bypassGradStops`, `gradDef`, `STOP2D`, explode tables, anything else with no caller outside `lift.js`): about 10 KB. Prune unused CSS and turn on `csso` restructure: about 10 KB. Budget for A's files: at most 175 KB minified in total.
- B: the kit removes per-bench boilerplate; budget `benches1.js` at most 50 KB minified (60 now), `sim.js` + `chart.js` + `lesson.js` no growth.
- C: budget `benches2.js` + `benches3.js` at most 62 KB minified (73 now); data files no growth.
- That lands near 455 KB. Reaching 400 KB needs either cutting copy (I advise against it) or packing the copy as compressed text unpacked at boot, which needs `eval`-style loading and would break under a strict content-security policy when published standalone. **Decision needed from the lead: accept about 455 KB (194 KB gzipped is already well inside the transfer budget), or name what to cut.** `tools/build.js` should print the per-file minified sizes and fail above the agreed total.

**P1-7. Finish screen has a moment.** (ui.js `capFinish`) Replace "0/13 learned · 0% on checks · best take-off not flown" with a short flight log: the 13 stops as a row of ticks on the profile, the learner's best numbers where they exist, and no line at all for things not done. Engine visibly spools down before the text appears.

**P1-8. FADEC thrust chart.** (benches2.js) Pre-fill 20 s of history at mount and zoom the y axis to ±3 kN around the current thrust so the wobble on a channel switch is visible. (Today: an empty frame with a 20 px dash.)

**P1-9. Chip row.** (style.css, ui.js `PART_NAME`) Seven chips do not fit 580 px ("Check yo"). Shorten to "Hook · Idea · In the engine · Maths · Try it · Deeper · Check" and add a right-edge fade when the row overflows.

**P1-10. Leader labels.** (scene.js `drawLeaders`) Cull any label whose anchor is outside the safe rectangle; at most three; never under the top bar or the rail (phone stops 5, 7, 10 today).

**P1-11. Simulation keeps real time on slow devices.** (app.js `frame`) The frame `dt` is clamped to 0.1 s and stepped once, so at low frame rates "seven seconds" becomes twenty. Use the accumulator the spec asks for: fixed 5 ms steps, up to 40 per frame, then drop the remainder.

**P1-12. Focus order.** (shell.html) Tab order starts at the schematic toggle and reaches the back link tenth. Top bar first, in visual order, then caption, lever, rail.

**P1-13. Copy touch-ups.** (data files) Non-breaking hyphen in headings containing "Take-off"; at stop 6 keep the try ids unchanged (§5.5). No other copy changes.

### P2: nice

- P2-1 (A) **[check on device]** Confirm tier and pixel ratio on a real phone; if close-ups still look soft, add FXAA on tier medium.
- P2-2 (A) Serif-italic emphasis in the overview H1 to echo the home page ("One flight. *Thirteen decisions.*").
- P2-3 (A) Tapping a part in 3D inside a stop scrolls its "Show me" chip into view.
- P2-4 (B) Stop 5: the 3D workbench vignette from the spec's stretch list.
- P2-5 (C) Stop 12: PhD extra task surfaced as its own tab.
- P2-6 (C) ex08 stretch: plot the idle surge-margin budget as a waterfall.

## 4. Work packages (disjoint file ownership)

Rule for all three: edit only your own files. Never hand-edit `site/index.html` or `test/bundle.js` (build outputs). Run `node tools/build.js` locally to test; the lead does the final build after merging. Re-shoot with `critique/cap.js p` and `critique/cap.js w` before reporting.

### Package A: global shell

**Owns:** `src/shell.html`, `src/style.css`, `src/ui.js`, `src/app.js`, `src/scene.js`, `src/schematic.js`, `src/util.js`, `src/lift.js`, `tools/build.js`.

| Item | Files |
|---|---|
| P0-2 phone bench mode, `--bench-vh` | ui.js, style.css |
| P0-5 declutter, FADEC model, wire ribbons | scene.js |
| P0-6 legible live reactions (all stops) | scene.js |
| P0-7 poses and safe rectangles, caption scrim | scene.js, ui.js, style.css |
| P0-10 schematic rebuild, theme-aware | schematic.js, style.css |
| P0-11 meta tag; back link and next-module link read `TREE`, `IN_REPO`, `REPO` | shell.html, ui.js |
| P1-1 rail | ui.js, style.css |
| P1-2 intro | ui.js, app.js, style.css |
| P1-3 orange discipline | style.css |
| P1-6 size: lift.js dead code, CSS prune, build.js size report and budget | lift.js, style.css, build.js |
| P1-7 finish | ui.js |
| P1-9 chip row | ui.js, style.css |
| P1-10 leaders | scene.js |
| P1-11 sim accumulator | app.js |
| P1-12 focus order | shell.html |
| P1-13 nb-hyphen in intro and overview captions | ui.js |

### Package B: stops 1 to 5 content, benches 1 to 6, the bench kit and the lesson renderer

**Owns:** `src/data1.js` (stops 1 to 5: k6, k4, k8, k1, k13, plus the shared constants at its top), `src/benches1.js` (the kit, lines 1 to 66, and benches `senses`, `fuel`, `start`, `loop`, `rig`, `slam`), `src/lesson.js`, `src/sim.js`, `src/chart.js`.

| Item | Files |
|---|---|
| P0-1 bench kit v2 (do this first; publish §5.1 exactly) | benches1.js |
| P0-3 scroll to bench | lesson.js |
| P0-4 quiz shuffle | lesson.js |
| P0-9 benches 1 to 6 | benches1.js |
| P0-11 link constants (§5.4), absolute exercise links, notebook-first link text | data1.js, lesson.js |
| P1-4 chart label collisions | chart.js |
| P1-5 Try it never hidden, "Now try" line | lesson.js |
| P1-6 size budget for own files | benches1.js |
| P1-13 nb-hyphen in stops 1 to 5 headings | data1.js |

Bench CSS: the kit's new layout rules are injected once from `benches1.js` as `<style id="benchkit">` (appended to `<head>` at first mount). Per-bench rules use inline styles or classes prefixed `b-<bench>-`. B does not touch `style.css`.

### Package C: stops 6 to 13 content, benches 7 to 13, and the missing exercises

**Owns:** `src/data2.js` (stops 6 to 9: k2, k5, k3, k9), `src/data3.js` (stops 10 to 13: k12, k7, k11, k10; glossary; analogies; `EXERCISES`), `src/benches2.js` (benches `vg`, `fadec`, `bleed`, `ice`, `vib`), `src/benches3.js` (benches `cert`, `twin`), and everything new under `site/exercises/` (`ex03_*`, `ex04_*`, `ex08_*`, their `solutions/` files, and `README.md`).

| Item | Files |
|---|---|
| P0-8 FADEC bench | benches2.js |
| P0-9 benches 7, 9, 10, 11 | benches2.js |
| P0-9 benches 12, 13 | benches3.js |
| P0-6 (bench side) set `world.fx.bird` on the bird scenario | benches2.js |
| P0-12 exercises ex03, ex04, ex08 and README | site/exercises/ |
| P1-8 FADEC thrust chart | benches2.js |
| P1-6 size budget for own files | benches2.js, benches3.js |
| P1-13 nb-hyphen in stops 6 to 13 headings | data2.js, data3.js |

Bench CSS: inline styles or an injected `<style id="benchC">` with classes prefixed `b-<bench>-`. C does not touch `style.css`.

Stop 6 is the one stop split between packages: its bench (`slam`) is B's, its copy (`data2.js`) is C's. See §5.5.

## 5. Interfaces between packages

### 5.1 Bench kit contract (B provides, C consumes)

`benchFrame(host, stop)` keeps its current return fields (`el`, `body`, `fbEl`, `fb(text)`, `onReset`) and adds:

- `F.stage`: element, sticky at the top of the sheet body. Put the one primary chart or diagram here. Kit CSS: `position: sticky; top: 0; z-index: 3; background: var(--stage); max-height: calc(var(--bench-vh, 400) * 0.56px); overflow: hidden`. On wide it is sticky too.
- `F.tabs(names, onChange)`: mounts the tab strip at the top of `F.stage` and returns `{ set(i), get() }`. Replaces `mkTabs` for top-level bench tabs (keep `mkTabs` exported for nested use).
- `F.hud(items)`: same argument and return shape as `mkKV` (`[[key, label, cls], ...]` to `{ el, set(k, v, cls) }`), at most three items, rendered as one compact row at the bottom of `F.stage`.
- `F.more(label)`: returns the body element of a closed disclosure appended after `F.body` (default label "More to try").
- `F.first(text)`: sets a one-line goal shown above the controls ("First: press Accelerate").
- The feedback line (`F.fb`) is rendered inside `F.stage`, under the HUD, so the result of an action is always visible.
- `chartIn(parent, o)`, `mkSlider`, `mkSeg`, `mkToggle`, `mkBtn`, `mkKV`, `mkPredict`, `h`, `pct`, `HELP`, `BENCHES`, `MODEL_NOTE`, `mountBench`, `destroyBench`: signatures unchanged. `mkPredict` options wrap.
- Chart heights inside `F.stage`: pass `o.h` of at most 200 on phone and 280 otherwise; read the layout from `APP.lay`.

So that C can start before B finishes, C writes `const stage = F.stage || F.body;` and feature-tests `F.tabs`, `F.hud`, `F.more`, `F.first` the same way. The lead removes the fallbacks at merge.

### 5.2 CSS (A owns `style.css`)

- A does not rename or remove these existing classes: `.bench .bh .bb .fb .help .cv .kv .sld .rg .seg .tg .sw .sw2 .bbtn .tabs .predict .pq .po .pr .stick`.
- A sets `--bench-vh` on `#shBody` and the class `benchmode` on `#sheet` (P0-2). B's kit only reads them.
- Class prefixes reserved: `bk-` (kit, B), `b-<bench>-` (bench owner). A uses neither.
- B and C use only the existing tokens (`--stage`, `--ink`, `--fuel`, ...); no new colours.

### 5.3 `world` (defined in B's `sim.js`, written by benches, read by A's scene and schematic)

Existing keys are frozen: no renames, no unit changes. A's P0-6 reads only: `n1 n2 wf egt p3 thrust lever surging mode`, `fuel.*`, `start.*`, `vg.vsv vg.vbv vg.stall`, `bleed.*`, `ice.thick ice.skinT ice.on ice.cloud ice.shed`, `vib.u vib.phase vib.orbit vib.chips vib.trim`, `fadec.inControl fadec.faults fadec.dead fadec.link fadec.wires`, `est.residual est.hHat`, `loop.active`, `sel`, `tests`, `codeLit`.

One addition: `world.fx` (object, optional). C's FADEC bench sets `world.fx = world.fx || {}; world.fx.bird = performance.now()` when the bird scenario fires. A reads `(world.fx || {}).bird` and plays the flash if it is under 400 ms old. B adds `fx: {}` to the `world` literal in `sim.js`.

If a bench owner finds a reaction in P0-6 has no key to drive it, they add the key under their bench's existing sub-object and tell A the name and range; A guards every new read with a default.

### 5.4 Link constants (B defines at the top of `data1.js`, A and C read)

```js
const REPO = 'https://github.com/moiz-lakkadkutta/jet-engine-academy';
const MOD = 'modules/10-controls-sensors-systems';
const IN_REPO = /\/modules\/10-controls-sensors-systems\//.test(location.pathname);
const TREE = IN_REPO ? '../../knowledge-tree/index.html' : REPO + '/tree/main/knowledge-tree';
const EX_TREE = REPO + '/tree/main/' + MOD + '/exercises';
const EX_BLOB = REPO + '/blob/main/' + MOD + '/exercises/';
```
`xl(id)` appends `#c=<id>` only when `IN_REPO`. A sets `#backTree.href = TREE` at boot (label "Knowledge tree" in the repo, "Course" standalone) and builds the next-module link as `IN_REPO ? '../11-testing-certification-mro/' : REPO + '/tree/main/modules/11-testing-certification-mro'`. A reads them with `typeof IN_REPO !== 'undefined'` guards until B's change lands. C's `EXERCISES` entries keep `file: 'exNN_name.py'`; `lesson.js` derives the notebook and solution URLs from `EX_BLOB`.

### 5.5 Data and benches

- Try ids are a contract between data and benches (`markTried(k, id)`). C must not rename the stop 6 ids `predict`, `both`, `chop`, `draw`, `fidle`; B must not rename ids used by C's benches' stops. Bench names (`stop.bench`) and `comp` ids are frozen.
- `HELP.<bench>` text lives with the bench. `benchTitle` lives in data.
- B's `lesson.js` renders whatever `EXERCISES` holds; C adds no new fields without telling B.

### 5.6 Tests

- `__k10.selfTest()` (in A's `app.js`) must still pass; B must keep the sim reference values it asserts.
- Acceptance script for all three: `critique/cap.js p` prints, per bench, height, control count and an overflow list. Target: height at most 760, overflow empty, no console errors.

### 5.7 Exercises and sims

C ports model constants for benches 2, 3 and 9 from `src/sim.js` (read-only) into the new exercise files so the notebook numbers match the page. If B changes a constant in those three sims, B tells C.

## 6. Order of work

1. B publishes the kit (P0-1) first, within the first hour, behind the contract above; A lands P0-2 (`--bench-vh`, `benchmode`) at the same time. Everything else is parallel.
2. A: P0-5, P0-6, P0-7 together (they are one pass over the scene), then P0-10, then P1.
3. B: P0-3, P0-4, P0-11 (small), then benches 6, 3, 2, 4, 1, 5.
4. C: P0-8 (worst bench), then 7, 9, 12, 13, 10, 11; exercises in parallel with the bench work.
5. Lead: merge, build, run `selfTest`, re-shoot all eight combinations, and review against §1 again.
