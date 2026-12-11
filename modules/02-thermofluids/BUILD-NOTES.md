# Thermofluids build notes

Deviations from `DESIGN.md`, test results and screenshots reviewed. Each builder owns their section.

## Builder A: shell, stage, core

### For Builders B and C: what core provides (read this first)

Everything in DESIGN.md 4.9, 5.4 and 5.5 exists with the binding signatures. Additions you can use:

- **Build and look:** `python3 build.py --allow-missing` then open `index.html`. Screenshots: `node tools/shots.js --routes "#t8/tryit,#t9" --sizes 1280x800,390x844 --themes dark,light` (PNGs go to `/tmp/tf-shots/`; run `node tools/shots.js --help`). Physics and metadata: `node tools/selftest.js` (`--quick` skips the slow solver rows, `--verbose` lists passes).
- **Maths** is pre-rendered to **MathML only** (not KaTeX HTML+MathML): it is 7x smaller, renders natively in Chromium/Firefox/Safari, and looks identical with or without the CDN. `python3 build.py --math=katex` gives the spec's htmlAndMathml form. A unicode `·` inside TeX is typeset as `\cdot` automatically.
- **Dock control types** (in `stage.controls` or a beat's `controls`): slider `{key,label,min,max,step,fmt,log,marks}`, plus optional `map: v => ({...params})` (slider writes several params; e.g. m/s to `Min`) and `get: params => value` (how to read it back); `{type:'toggle',key,label}`; `{type:'segmented',key,label,options:[[v,label]],also:{v:{...extra params}}}`; **`{type:'button',label,icon,onClick(stage)}`** for scripted beats (t2's "Squeeze, wait, release").
- **`TF.stage.readouts([{label, value, unit, tone}])`** replaces the probe readouts in the dock until the next beat (`null` restores them). For t2's "Work put in / Work got back", t13's efficiencies.
- **`TF.stage.banner(text, tone)`** shows a one-line banner in the dock (`tone` `'warn'|'good'|null`; `banner(null)` hides). For t9's regime name, t10's "Choked: ...".
- **`TF.stage.setProbe(x, y)`**, `TF.stage.probe()`, `TF.stage.field()` (the current springed field object: e.g. `field().flow.xShock`, `field().flow.M` arrays, `field().bl` for the plate).
- Beat extras: `labels: [{x, y, text}]` (y > 0 draws above the wall with a leader, y < 0 below), `probeAt: x` or `[x, y]`, `speed`, `aria` (plain-words stage description), `challenge` (one line shown in free-explore mode).
- `ctx.store.get()` / `ctx.store.set(v)` (one value per widget) or `get(key)` / `set(key, v)`.
- `TF.plot` extras: `aspect` is width / height; series `fill`, `fillAlpha`, `base`, `base2(x)` (area between two curves), `samples`, `hidden`, `noEndLabel`, `r` (points); handles `valueText(x,y)`, `axis`; option `pad: {l,r,t,b}`, `aria`; returned `box()` and `canvas`. Colours accept theme keys (`'cold'`, `'hot'`, `'accent'`, `'ink2'`, `'metal'`, `'good'`, `'warn'`), `var(--token)` or CSS.
- `TF.ui.slider` extras: `onChange` (on release), `stage: true` (dock styling); returned `input`, `setLabel(t)`, `disable(b)`. All controls return `disable(b)`.
- Glossary: `<dfn title="one-line meaning">term</dfn>` (or `data-def`) gets the popover.
- Exercise card: `exercise: [{ file: '02-isentropic-tables.ipynb', title, minutes }]` renders "Now build it" at the end of Try it.
- Quiz: a question may carry `sec: 'maths'`; the end card links the first missed question back to that section (default `intuition`).

### Status

- Hour zero delivered: build.py (`--allow-missing`, `--test`, `--math=runtime|katex`), shell, core (registry, router, levels, folds, widgets, predicts, quiz, search, focus layer, opening), ui, plot, stage-sim (six scenes), flat renderer, gas.js (verbatim), selftest.
- Final: real three.js stage (`stage3d.js`): metal walls and bellmouth rebuilt from the 96 wall stations, glass sides, instanced constant-width streaks coloured by the temperature ramp, shock sheets plus glow bands (normal, oblique, fans, plume diamonds), heater rods with light, roughness ribs, piston barrel, plate tunnel, extruded aerofoil and moving blade row, wedge, half cut-away turbofan lathed from the profile table. Overlays (gauges, control volume, mesh, stations, combs, eddies, Cp normals, triangles, exergy bars) are painted by the flat painter (`S.paintOverlay`) into textures on planes inside the rig, so 2D and 3D always agree. Poses tween 1.1 s (cut under reduced motion), slow 26 s drift, drag to orbit (az/el limits), wheel to zoom 0.6 to 2.2, double-click resets. Bloom: full res on high, half on medium, none on low. If three.js fails to load or compile, the flat stage stays (checked with the CDN blocked).
- `TF.loop` is capped near 60 fps and can no longer start a second rAF chain (a wake during a frame used to fork the loop; that was also why the fps stat read 1000).

### Test results (final build)

- `node tools/selftest.js`: 266 passed, 0 failed (all 9.2 rows, scene fields, mass flow, particles in walls, grips round trip, poses fit on wide/pane/phone, ramp, concept metadata).
- `node tools/shots.js` (9.1 matrix, 78 shots, real WebGL via SwiftShader): 0 console errors. `--interact`: all pass (t4 grip drag 44.8 to 135.9 m/s; rig shock at A/A* = 1.408 for pb 0.75; Next x13 route order; tick persists with foreign ids; 60 tabs, no invisible focus; phone scrollWidth <= 390 on every route). `--cdn blocked`: flat stage, no errors.

### Screens reviewed (by eye)

first visit (1280, 390, 820), home (1280 light, 390 dark), t4 (1280, 390, 820, offline), t1 rm light, t2 phone + quiz wrong, t5 phone, t6, t7, t8 try-it phone light, t9 hook + try-it (plume diamonds), t10 focus phone light, t11 (3D and no-GL), t12 try-it light, t13 hook + try-it.

### Deviations (3D)

- **No tone mapping** (spec: ACES). The streak colours are the temperature legend and the backdrop must match the page; ACES shifted both. Lights are set so metal highlights only just clip; bloom threshold 0.94.
- **No OrbitControls**: a small built-in orbit (same limits and damping) so the safe-rectangle view offset and pose tweens stay in one place.
- Particle counts 3200 / 2200 / 1200 (high / medium / low) instead of 6000 / 3000: denser looked like grain, not air.

### Weakest part

The engine cut-away is the least finished scene: cut faces are flat grey and the exergy bars sit on a plane in perspective rather than as real 3D bars. The pane layout (820 wide) gives the rig only about 180 px of height above the dock.

### Deviations

- **Maths output is MathML only** (see above). Reason: size (KaTeX HTML is 7x larger per equation) and the offline rule. 
- **Size:** `index.html` is over the 700 KB hard cap because the fourteen concept sources alone are about 530 KB (the spec planned 14 to 24 KB each). The build reports it as a warning rather than failing, so the page can still be assembled. Cutting content is a lead decision.
- **9.2 table typo:** the pump row says "from 288.15 K"; the t1 copy (and the number 435.6 K) are from 293.15 K. The self-test uses 293.15 K.
- **Compressor work 615.1 kJ/kg** needs cp = 1005 J/kg·K (cp 1004.5 gives 614.7). The self-test uses 1005.

## Builder B: t4, t1, t2, t3, t5, t11, t13, exercises 00, 01, 07 and the exercise tooling

### Status

- Seven concepts, 14 widgets, all on `TF.registerConcept`, helpers in `src/concepts/_shared-b.js` (`TF.B`), styles in `src/styles-b.css`. `node tools/selftest.js --quick`: 253 passed, 0 failed. My own harness also runs every concept `selfTest()` and quiz sanity against `src/gas.js` with all checks passing.
- Exercises: `00-kitchen-table.md`, `01-gas-properties` (13 checks) and `07-exergy-audit` (16 checks), `README.md`, `make_notebooks.py` (stdlib), `check_all.py` (`--notebooks` also executes every .ipynb with nbclient). `python3 exercises/check_all.py --notebooks` passes: 7 solution scripts (mine and C's) and every notebook run. `src/_style.py` gives `style`, `check` (strict under `TF_CHECK_STRICT`, `want_text` for ranges, treats NaN as "not yet"), `bisect`, `summary`, `ramp`.
- `make_notebooks.py` also regenerated C's `.ipynb` files from C's own `src/` files (a `-solution.py` file in `src/` goes to `solutions/`). The content is unchanged.
- Screenshots reviewed (Playwright, `&nogl`, 1280 and 390 wide, light and dark, plus interaction states: pump squeeze, blocks touching, foil race, cascade ride, box faces, venturi with water and a steep diffuser, audit predict). An automatic check found no text under 14 px and nothing wider than its widget. Fixed: chart y labels overlapping ticks (the axis now sizes itself), `#fff` tokens drawing black halos, readouts clipping, the t13 controls squeezed into four columns, cascade labels overlapping, t5 labels clipped at the top. t5 "Same thrust, two ways" and the t13 loss meter were redrawn: an animated jet and power split, and cars that resize to fit.

### Deviations

- t4 dock "Air speed in" is 17 to 80 m/s. The fan notice describes the fixed-mass-flow model (total pressure steps up at the fan). The t4-column widget sits in Intuition.
- t2-blocks and t3-modes sit in Intuition, after the predicts that gate them.
- t3 copy: "about two and a half times" (not three); the Cantera comparison is "about three figures".
- Exercise 01 uses dry air with argon (78.08/20.95/0.97). Using 79/21 puts cp 0.7% high, which fails the 0.2% check.
- 9.2: "constant cp 1004.5 gives 1418.9": 1418.9 needs cp 1005. t13 "perfect components" means every efficiency is 1 *and* there are no pressure losses (pin = pb = 1). That is the only way to get the spec's 43.0/26.1/11.0/19.9.
- t13 stage `bars`: `{key, pct, label, kind}` with keys inlet, fan, compressor, combustor, turbines, exhaustHeat, jetKE, thrust. Extra params: OPR, T04, BPR.
- Exercise 07 station checks that are not in the spec, from my port of `TF.cycle`: T03 768.6 K, q 835.6 kJ/kg, F 1391 N per kg/s of core air, flow exergy at 1600 K 954.9 kJ/kg.
- Removed the Clarke & Horlock 1975 reference (I could not verify it) and the Young & Horlock page numbers. Verified: Miller GT2013-95488, Hayes et al. 2017, and the Young & Horlock title.
- Not built (P1): t11 turbine mode, t13 Sankey view.

### Requests to A

- `TF.ui.predict` adds "Yes. " in front of the right answer; I removed my own. C's t6, t7 and t10 still say "Yes. Yes.".
- `.rd` has `min-width: 96px`, and `.rd-v` is a flex row that does not wrap, so long values clip. I override both under my prefixes.

### Weakest part

The t11 cascade is a guided sketch: flow lines are blended between the inlet and exit angles, not solved. It reads well, but the blades are small on a phone. t13 has no Sankey view, so the audit is only a waterfall or a list.

## Builder C: t6, t7, t8, t9, t10, t12, t14, exercises 02, 03, 04, 05, 06, 08

### Status
All seven concepts are registered with sections, predicts, quiz, selfTest and exercise links. They use 20 widgets: t6-bl, t6-re, t7-cascade, t7-signal, t7-wall, t8-mach, t8-gate, t8-nose, t9-walk, t9-cd, t9-wedge, t9-jam, t10-lines, t10-burner, t12-refine, t12-advect, t12-nozzle, t12-gci, t14-res and t14-cost. Shared helpers are in `src/concepts/_shared-c.js` and the styles are in `src/styles-c.css`. My source totals about 270 KB.

Exercises 02, 03, 04, 05 and 08 each have a task notebook, a solution script and a hidden solution notebook. They follow B's convention: `src/NN-name.py` and `src/NN-name-solution.py`, then `NN-name.ipynb` and `solutions/NN-name-solution.ipynb`. Exercise 06 is markdown plus case files:
- `cases/su2/`: make_mesh.py, nozzle.cfg, nozzle_rans.cfg, compare.py, yplus.py
- `cases/openfoam/`: make_blockmesh.py, compare_of.py

### Test results
- `node tools/selftest.js --quick`: 253 passed, 0 failed. My concept loader runs every selfTest row: t6 6, t7 6, t8 11, t9 9, t10 8, t12 5, t14 7, with no bad rows.
- `check_all.py 02 03 04 05 08`: all pass (11, 17, 13, 12 and 6 checks). The `--notebooks` run executed every task and solution notebook, and all pass.
- **SU2 v8.3.0, run here** using the static release binary:
  - Euler, 200x40 mesh: residual reached 1e-10 in 1,902 iterations. Shock at x 2.107 (exact 2.099). Exit mass flow 16.453 against 16.493 kg/s.
  - RANS SST: reached only 1e-6.25 by the 5,000-iteration limit. y+ max is 0.95. The flow separates at the shock foot (x 1.74) and does not reattach.
  - 400x80 fine mesh: did not converge; thrust oscillates between 944 and 1,072 N. For that reason no GCI is reported, and the exercise says so.
- **OpenFOAM v1912 (apt), run here:** rhoCentralFoam on a 100x20 mesh to 0.05 s. Shock at x 2.100.

### Screens reviewed (by eye)
All 20 widgets were shot in focus mode at 1280x800 and 390x844, in dark and light. All 7 concepts were also shot at #tN, #tN/maths and #tN/intuition, at 1280 and 390, in dark. The fixes this review led to:
- Labels: overlaps, label backgrounds, and short labels on phone widths.
- Light-theme colour: `hex('#fff')` was parsed wrongly, which made label backgrounds orange.
- Three widgets crashed on first paint (t12-advect, t12-nozzle, t6-bl). All three are fixed, and C.canvas now defers the first paint.

I re-shot t9-cd, t7-cascade and t14-cost after the final changes.

### Requests to A
- The section 9.1 interaction test should open `#t9/tryit`, not `#t8/tryit`. The t9-cd readout is labelled "Shock at A/A_t (Mach)", and its value is on its own line.
- index.html is 988 KB, which is over the 700 KB cap. This is a lead decision.

### Deviations
- t14: the WMLES cost exponent is Re^(5/7), as in Choi & Moin 2012, not the 6/7 the spec gives. The DNS prefactor could not be confirmed, so it is labelled as order of magnitude. The wall-resolved anchor is 1.94e11 points at Re 1e7.
- I added two widgets the spec does not list: t9-walk and t12-refine. The t9 maths beat stages the wedge.
- Exercise check values not listed in 9.2:
  - Rusanov mass flow: 0.81068
  - 50-cell mass flow: 0.71034
  - Fanno choking length: 13.25 m
- SU2 configuration changes:
  - `ENTROPY_FIX_COEFF= 0.2` cures the Roe carbuncle; without it the run stalled at 1e-2.
  - `LIMITER_ITER= 1500` lets the residual go from 1e-5 down to 1e-10.
- OpenFOAM defaults to a 100x20 mesh, because 200x40 takes about 80 minutes. It has no function objects, because the Ubuntu v1912 build fails with an IOstream "sha1" error whenever one is listed.

### Weakest part
Part C (RANS) and part E (GCI) of exercise 06 are honest but unfinished. The RANS residual stalls at 1e-6, and the fine Euler mesh never converges, so the three-mesh thrust error bar was not obtained. t9-jam, the traffic-jam analogy for a shock, is the plainest widget in the set and would gain most from a second design pass.
