# Critique 2: Module C "Cycle analysis & engine performance"

Reviewed: `modules/03-cycle-and-performance/index.html` (461 KB, revision 2), sources in `/tmp/cwork/src/`.

Evidence: about 400 fresh screenshots in `/tmp/cwork/critique2-shots/`, taken in headless Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, three r147 served locally. File prefixes: `wd`/`wl` = 1280x800 dark/light, `nd`/`nl` = 820x900, `pd`/`pl` = 390x844, `ld` = 844x390 landscape phone, `rs` = one page resized through 12 sizes, `BUG-*` = the scroll defect. Harness and raw probe data: `/tmp/cwork/c2/` (`h.js`, `q1.js`, `q2.js`, `q3.js`, `coll.py`, `res-*.json`, `log-*.txt`).

Not re-checked this round: the flat `#nogl` fallback, reduced motion, the exercises, and the lesson copy beyond what appears in the screenshots. The `ld` run stopped after the lesson scenes (a slider covers the heat button, see P0-3), so Lab tabs in landscape were only seen through the resize run.

---

## Verdict: NOT ready to ship. No rebuild needed; three P0 defects, then polish.

Revision 2 fixed what critique 1 asked for. The engine is now the same glowing cutaway as the knowledge tree, the hero fan visibly grows with bypass ratio, the phone band shows a real engine with leader-line chips, the slam demo plays, and I found no console errors, no context loss and no fallback to 2D in 400 views.

It fails on exactly the kind of defect that broke the sister module:

1. **The page can be pushed off-screen and stay there.** `#app` is a hidden-overflow box that still scrolls, the lesson sheet is parked off-screen in Lab and hero mode, and the code calls `scrollIntoView` in six places. Result: Lab shoved 545 px left at 1280, 376 px up at 820, 329 px up at 390, with the top bar and "Back to lesson" gone and blank space where the page was.
2. **A real class-name collision** restyles two stage buttons as quiz answers (cream boxes in light theme).
3. **Landscape phone is unusable**: a 70 x 40 px engine under overlapping numbers, chips and sliders.

---

## Mandatory check 1: class-name collisions

Method: every class in `style.css` selectors cross-referenced against every class assigned in JS and `shell.html` (`c2/coll.py`), then the suspicious ones measured in the browser (`c2/q1.js`).

Classes used by the 3D overlay layer: `chip3`, `cn`, `rd`, `ld`, `k`, `w` (chips); `hide`, `lo`, `up`, `dn`, `lead`, `warn`, `act`, `dim` (chip states); `on`, `bad`, `warn` (`#msg`, `#chipTip`, `#chipStrip`); `gas`, `metal`, `blades`, `bl`, `rot`, `flow`, `fl`, `jets`, `cglow` (flat section SVG); `ro`, `v`, `u`, `l`, `egtbar` (HUD); `lab`, `bl`, `sg`, `t`, `w`, `h`, `kw`, `tx`, `cap`, `small` (budget bar). `gl3d.js` assigns no classes.

| # | Class | Where it collides | Effect | Severity |
|---|---|---|---|---|
| 1 | `opt` | `shell.html:41-43` puts `class="ib opt"` on `#forceBtn`, `#motionBtn`, `#viewBtn` (meaning "optional tool"). `style.css:412-421` styles `.opt` as a quiz answer. | Measured: those buttons get `display:flex; min-height:48px; padding:10px 14px; text-align:left; background:var(--sheet)`, so 44x48 instead of 44x44 with the sheet colour. In light theme they are cream boxes on the dark stage (`wl-home.png`, `wl-c3-engine.png`, `wl-c7-engine.png`); `.opt:hover` also applies. | **Real, visible. P0-2.** |
| 2 | `act` | `app.js:30` toggles `act` on a `.chip3` on station hover. `style.css:335` is bare `.act{margin:0 0 8px}` (home-page act block). | Chip gets a bottom margin. Measured shift 0 px because the chip is absolutely positioned with `top:0`. Latent: any future rule on `.act` moves or restyles 3D labels. | Latent. Fix with P0-2. |
| 3 | `lab` | `#app.lab` is the Lab page mode (`core.js:121`, `render.js:52`). `stage.js:478` and `toys.js:188` emit `<div class="lab">` for the budget-bar label row. | No effect today: every mode rule is written `#app.lab ...` and the label rule is `.bud .lab`. One unscoped `.lab ...` rule would hit both. | Latent. Rename the label row. |
| 4 | `bl` | `stage.js:305` (SVG blade paths) and `stage.js:479` / `toys.js:188` (budget bar line). | None: rule is `.bud .bl`. | Latent, low. |
| 5 | `lead` | `.lbody .lead` (Lab intro paragraph, `app.js:93`) and `.chip3.lead` (leader line state). | None: chips are never inside `.lbody`. | Latent, low. |
| 6 | `warn`, `dn`, `w`, `h`, `t`, `k`, `v`, `l`, `on` | One- and two-letter names shared between HUD, chips, budget bar, quiz, equations. | None found: each rule has a parent scope (`.chip3.warn`, `#msg.warn`, `.ro .v`, `.kv .v`, `.bud .sg.h`, `.opts.h`). | Latent, low. |

Checked and clean: `view` (only `class="col view"` in `render.js:94,161`; the `.view` entry animation never reaches a stage element), `phone`/`pane`/`wide`/`hero`/`flat`/`rm`/`narrowsheet` (set only on `#app`), `step`, `card`, `row`, `chip` versus `chip3`, element selectors (`svg{display:block}`, `button{}` only).

Related, and worse than any class collision: `#app{position:fixed;inset:0;overflow:hidden}` (`style.css:34`) is still a scroll container. See P0-1.

---

## Mandatory check 2: real WebGL rendering

WebGL path confirmed in every view: `GL.on` true, `#gl.on`, renderer string "WebGL 2.0 (OpenGL ES 3.0 Chromium), ANGLE (Vulkan 1.3.0, SwiftShader)". Composer and bloom run at 1280 and 820 (tier medium); at 390 the page picks tier low with no composer, which still looks good. 0 page errors, 0 console errors (only swiftshader "GPU stall due to ReadPixels" warnings), 0 entries in the page's own error log, 0 lost contexts.

| Exercise | Result |
|---|---|
| Hero BPR sweep 0.6 / 3 / 8 / 11 / 15 | Renders at all sizes; fan grows as intended. At BPR 15 the insight card covers the engine bottom (24 px at 1280, 40 px at 820) and at 820 the headline sits on the white nacelle and is unreadable (`nd-hero-bpr15.png`). |
| 13 concept engine scenes | All render and stay inside the free stage area at 1280, 820, 390. `flight` (c8, c9) and `thrust` (c1) scenes are small: 254x134 and 279x142 px in a 691x800 stage. In `flight` the two chip readouts collide with each other and cover the engine (`wd-c8-engine.png`). |
| 6 Lab tabs | All render. After any lesson the Lab shows that lesson's stale chips (19 and 9 on the compressor-map tab instead of 25, 3, 4, 45, 5), and at 820 a station tooltip stays stuck over the engine on every tab (`nd-lab.png`). |
| Heat toggle | Works (`wd-c3-heat-off.png`). |
| Forces toggle | Works at 1280 and 820; hidden on phone (HUD line instead). |
| Explode | **Does not exist** in this module. The gate names it. |
| Flow toggle | Does not exist as a control; ribbons are always on. Motion button shows only under reduced motion. |
| Orbit, zoom | Work. |
| Reset view | **Does nothing** after an orbit (`wd-c3-orbit.png` and `wd-c3-reset.png` are the same view). Double-click on the canvas does reset. |
| Slam accel, with and without limiter, decel, hot re-slam | Play correctly. The "SURGE" marker label is clipped by the chart's left edge ("URGE"). On phone the surge message covers the bottom of the engine. |
| Theme switch | Works live; stage, hero and Lab panel stay dark in both themes by design. Light theme exposes collision 1. |
| Resize between widths | Layout follows, but see P0-1: in Lab the page was left scrolled by 78 to 103 px vertically at 820/390 and by 253 px horizontally at 1280 (`log-rs.txt`). |
| 844x390 landscape | Broken, see P0-3 (`ld-home.png`, `ld-c7-engine.png`, `ld-hero-bpr15.png`). |
| Labels attached | Wide/pane: chips sit on their projected stations. Station 19 (bypass nozzle exit) is drawn on the core centre line, which reads as "core". On pane and phone the canvas is stretched 20 px vertically (see P1-1), so chips and leaders are off by up to 20 px. |

---

## Gate verdicts

| # | Question | Verdict | Evidence |
|---|---|---|---|
| 1 | Teaches in 30 s? | **Pass** | Hero: question, engine, one slider, budget bar; dragging gives "Rowing with a big oar", fan grows, TSFC 18.9 falling to 16.3 (`wd-hero-t6.png`, `wd-hero-bpr15.png`, `pd-hero-bpr15.png`). Flaw: at 1280 the engine is only 339 px wide on a 1280 px stage at the default setting. |
| 2 | Do, not read? | **Pass** | Sliders, predict cards, toys, T-s drag points, detective, slam. |
| 3 | Next step obvious? | **Pass, one flaw** | One orange button per screen now. Flaw: the section tab highlight is wrong after a deep link ("The maths" lit while "Check yourself" is on screen, `wl-c1-check.png`). |
| 4 | 14-year-old and PhD both stay? | **Pass** | Level pills, skateboard and oar up front, 17-step cycle, beta lines, observability, Pareto front. Not re-read in depth this round. |
| 5 | Beautiful and calm? | **Fail (narrow)** | Sheet and 3D are on par with the tree. Fails on: cream tool buttons in light theme; chip readouts colliding in c8/c9 and in Lab after a lesson; stuck tooltip at 820; carpet labels crowded lower-left ("OPR 10" under a line, "BPR 8" beside it, `wd-lab-tradeoffs.png`); nacelle clipped to pure white with a blocky bloom halo; "SURGE" clipped. |
| 6 | Perfect on a phone? | **Fail** | Portrait is good to look at, but: the page jumps 408 px on every "Back to lesson" and can stay shoved 329 px up in the Lab; landscape is unusable; only about 230 px of an 844 px screen is left for reading the lesson (`pl-c1-intuition.png`); the pinned-station strip covers the slider (`pd-c3-chip-pinned.png`); engine is 240 to 280 px wide, under critique 1's 300 px target. |
| 7 | Has it been seen? | **Fail on outcome** | 96 shots were taken, but each view was opened fresh, so nothing that depends on the previous view was seen (stale chips, stuck tooltip, scroll jump), light theme with the tool column was not looked at, and landscape was not shot. |
| 8 | Fully immersive? | **Borderline fail** | Wide: engine uses 424x229 of a 691x800 stage, with about 150 px of empty night above and below. 820: engine 214 to 278 px wide in an 820 px band (`nd-home.png`). No explode. Reset view dead. The Lab does fill the screen now. |
| 9 | Proud next to the best? | **Not yet** | Yes for the hero and the wide lesson view in dark. No while a rotation or a "Back to lesson" can blank the page. |

---

## Fix list

### P0

**P0-1. The page must never scroll off-screen.** Cluster A.
- Evidence: `c2/q3.js` output; `BUG-stuck-scroll-lab2-1280.png` (Lab 545 px left), `-820.png` (376 px up), `-390.png` (329 px up); on phone every Lab to lesson return scrolls `#app` to 408 px for about 300 ms. Trace: `s-engine.scrollIntoView({block:"start"})` moved `#app` from 0 to 545.
- Cause: in Lab and hero mode `#sheet` is parked outside `#app` (at 1280 `#app.scrollWidth` is 1849; at 820 `scrollHeight` is 1397; on phone the Lab body itself overflows to 1252), so `#app` has real overflow. `scrollIntoView` scrolls every ancestor, including `overflow:hidden` ones.
- What:
  1. `style.css:34`: `#app{overflow:clip}` (keep `hidden` as the fallback line before it), and the same on `#stage` (`style.css:37`). A clipped box cannot be scrolled.
  2. `style.css:266-269`: when the sheet is parked (`#app.lab #sheet`, `#app.hero #sheet`) add `visibility:hidden` after the slide ends (transition `visibility` with a delay), so it is neither focusable nor a scroll target. Check why `#lbody` content counts toward `#app` overflow on phone (the Lab panel needs its own height and `overflow:hidden`).
  3. Replace every `scrollIntoView`: `app.js:88`, `app.js:152`, `render.js:114`, `render.js:145`, `render.js:197`, `render.js:272`. Add one helper in `core.js` that sets `scrollTop` / `scrollLeft` on the intended scroller only (`#shb`, `#slinks`, `#ltabs`).
  4. `render.js` `route()`: cancel the pending 30 to 40 ms scroll timers when the route changes.
  5. Safety net in `app.js` boot: on `scroll` of `#app`, `#stage`, `window`, set the offsets back to 0.
- Target: `#app`, `#stage`, `html`, `body` scroll offsets are 0 on every animation frame through: lesson to Lab to lesson x3, deep link then Lab within 20 to 50 ms, 120 Tab presses, and the 12-size resize sequence, at 1280, 820, 390 and 844x390. Add to `t/suite.js`.

**P0-2. Remove the class collisions.** Cluster A.
- `shell.html:41-43`: `class="ib opt"` to `class="ib tool-x"`; `style.css:115`: `.phone #tools .opt` to `.phone #tools .tool-x`.
- `app.js:30`: chip hover class `act` to `chip-act`; `style.css:123` and `:611` to match.
- Budget label row: `lab` to `bud-lab` in `stage.js:478` and `toys.js:188` (route to cluster B and C, one-word change each) and `style.css:161-167`.
- Add a build check in `build.py`: fail if a class used as a bare top-level selector is also assigned inside `#stage` markup.
- Target: `#forceBtn` and `#viewBtn` compute to the same 44x44 box and background as `#heatBtn` in both themes.

**P0-3. Landscape phone and other short viewports.** Cluster A (layout), cluster B (fit).
- Evidence: `ld-home.png`, `ld-c7-engine.png`: engine 72x38 px, HUD numbers printed over the budget labels, five chips in a pile, slider over the tool buttons (Playwright could not click `#heatBtn` because `#sl-BPR` intercepts). `ld-hero-bpr15.png`: insight card runs off the top (y = -12) over the top bar and headline; slider drawn across the engine.
- Cause: `core.js:108` forces `pane` when `H < 420`, giving a 183 px band that still stacks HUD, engine, desk and budget.
- What: for `H < 500` use a side-by-side layout: stage on the left half at full height with only the HUD line, one slider and a slim bar; sheet on the right half. Hero at short heights: headline left, engine centre, slider and button in one row at the bottom, insight as a one-line caption.
- Target: at 844x390 and 667x375 the engine is at least 260x130 px, 0 overlaps in the harness (`c2/h.js` reports them), every control clickable.

### P1

**P1-1. Canvas stretched on pane and phone.** Cluster B, `gl3d.js:325-333` and `core.js:124`. The stage is `--bandH` tall but the renderer is sized to `bandH - 20` and CSS stretches it (measured 820x403 buffer in an 820x423 box; 390x436 in 390x456). The engine is 5% too tall and chips are projected in unstretched coordinates. Render at the full band height and keep the 20 px only as a bottom inset in `SAFE`. Target: `canvas.height / dpr === canvas.clientHeight`.

**P1-2. Lab inherits lesson state.** Cluster A, `app.js` `openLab()` (lines 82-90): set `ST.pinsOverride = null; ST.hl = null; CHIP.pinned.clear();` and hide `#chipTip` before `setScene`. Also hide `#chipTip` and `#chipStrip` on every route change. Target: Lab Map tab shows chips 25, 3, 4, 45, 5 whatever came before; no tooltip survives a route change.

**P1-3. Reset view does nothing.** Cluster A, `app.js:209`: `fitCamera(true)` returns early because the engine still fits; call `fitCamera(true, true)`. Target: after an orbit, one click returns to the scene pose.

**P1-4. Small engine scenes and empty stage.** Cluster B, `stage.js:159-173` (`SCENES`, `sceneBox`).
- `flight` box reserves 1.1 engine lengths behind the engine and 25% above; `thrust` reserves 1.9 fan radii ahead plus 4.5 m behind. Tighten both, and on wide fit to the stage height as well as the width.
- 820 band: the engine gets 125 to 150 px of a 423 px band. Put desk and budget in one row or raise the band so the engine is at least 400 px wide.
- Hero: fit the envelope to BPR 12 instead of 15 so the default engine is larger, and keep the headline and insight card out of the engine rect at BPR 15 (`app.js` hero dock layout, cluster A, on request from B).
- Target: engine width at least 55% of the free stage width in every scene at 1280 and 820; at least 300 px at 390.

**P1-5. Chip readouts and placement.** Cluster B, `stage.js:426-466`.
- When two `.rd` tags would intersect each other, another chip or the engine centre, flip one above and one below or drop to numbers only (c8, c9, Lab after pins).
- Station 19: place the chip on the bypass nozzle lip at the top of the cutaway, not on the axis.
- Phone `#chipStrip` covers the slider (`pd-c3-chip-pinned.png`): show it in the HUD line instead, or above the budget bar.
- Target: 0 `rd x chip` and `chip x chip` overlaps in the harness in all 13 scenes and 6 tabs at four sizes.

**P1-6. Phone reading window.** Cluster A, `style.css` phone rules and `app.js:158-163` (grab). The band takes 54% and the sheet header, tabs and footer take another 19%, leaving about 230 px for the lesson. When the learner scrolls the lesson down, shrink the band to about 30% (engine and HUD line only, desk and budget tucked away); restore on scroll to top or on a tap on the engine. Target: at 390x844 at least 380 px of lesson text while reading.

**P1-7. Section tab highlight.** Cluster A, `render.js:140-146` (scroll-spy). After a deep link the wrong tab is lit. Set the current tab from the route at once, and let the spy take over only after the programmatic scroll has finished.

**P1-8. Add explode, and a flow toggle.** Cluster B, `gl3d.js` plus one tool button (request `shell.html` button from cluster A). Slide fan, booster, HP compressor, combustor, HP turbine, LP turbine and nozzle apart along the axis with their names, as the tree does. Target: gate 8's "orbit, zoom, explode, throttle" all present.

### P2

- **Exposure and bloom**, cluster B, `gl3d.js` (materials, composer setup near line 323): the nacelle clips to pure white and the bloom halo shows as rectangles. SwiftShader reports `OES_texture_half_float_linear: false`; phones without it will show the same blocks. Use an 8-bit bloom chain when that extension is missing, lower the bloom strength, and bring the nacelle albedo down so it does not clip.
- **"SURGE" label clipped**, cluster C, `instr2.js` map draw: clamp the label inside the plot or anchor it to the right of the marker.
- **Carpet labels**, cluster C, `instr.js` carpet: lower-left cluster ("OPR 10", "BPR 8", "OPR 20", "Trent", "LEAP") still crowds; add leader ticks or label only the ends of each family.
- **Surge message on phone** covers the engine bottom, cluster A, `style.css` `#msg` phone rule: move it under the top bar.
- **Lab tab row at 1280** cuts "Detective" to "Detect", and the lesson tab row cuts "Check yourself"; cluster A, `style.css` `.ltabs` / `.slinks`: tighten gaps or add a fade edge so the cut reads as "more".
- **Zoom** takes about 4% per wheel event; cluster B, `gl3d.js:295`: `zoomSpeed` 0.8 to about 2.
- **Light theme** changes only the sheet; in the Lab and hero the theme button appears to do nothing. Either say so in the tooltip or lighten the Lab panel. Cluster A.

---

## Work clusters (no shared files)

| Cluster | Owns | Items |
|---|---|---|
| **A. Shell, layout, routing** | `shell.html`, `style.css`, `core.js`, `app.js`, `render.js`, `build.py`, `t/suite.js` | P0-1, P0-2, P0-3 (layout half), P1-2, P1-3, P1-6, P1-7, P2 message / tab rows / theme |
| **B. Stage and 3D** | `stage.js`, `gl3d.js` | P0-3 (fit half), P1-1, P1-4, P1-5, P1-8, P2 exposure / zoom |
| **C. Instruments and toys** | `instr.js`, `instr2.js`, `instr3.js`, `instr4.js`, `toys.js`, `content.js` | P2 SURGE label, P2 carpet labels, the `lab` to `bud-lab` rename in `toys.js:188` |

Routing rules:
- `style.css` and `shell.html` belong to A. B and C send CSS and markup requests to A: the explode button and its styles (P1-8), the `bud-lab` rename (B changes `stage.js:478`, C changes `toys.js:188`, A changes the CSS; all three land together), the 820 band desk/budget row (P1-4), the `#chipStrip` position (P1-5).
- `core.js:124` (`stageRect`, the minus 20) is needed by P1-1; A makes that one-line change on B's request.
- `app.js` hero dock layout for P1-4 is A's; B supplies the engine rect it must avoid.
- C is small; it can be folded into B's engineer after B's P1 items if only two people are available.

Order: A's P0-1 and P0-2 first (they are independent of everything else), then P0-3 with A and B together, then P1 in parallel.

## Re-test before the next review

Re-run `c2/h.js` for `wd wl nd nl pd pl ld` and `resize`, plus `c2/q3.js`. Pass means: no `SCROLL`, `OFF`, `OV` or `ENG-UNDER` flags except the two known harmless ones (`#desk x .grab`, hover tooltip over the engine while a chip is focused). The builder's own shot script should visit views in sequence in one page, not open each one fresh.
