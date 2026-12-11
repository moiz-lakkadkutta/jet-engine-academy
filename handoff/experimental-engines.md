# Handoff: Experimental engines lab

- Branch: `claude/project-thread-zac12g` · PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/14
- Hosted page (artifact): https://claude.ai/artifact/JSm527uQH8SGxWvXxRUqK6
- Code: `simulator/experimental/` (see its README.md)

## Done
- Gas model `src/xthermo.js`: multi-species (N2, O2, Ar, CO2, H2O, H2) variable cp to 4000 K, hydrogen and methane burners,
  cryogenic H2 heat sink, nozzles, actuator disk. Atmosphere comes from the shared kit (JetGas, ISA to 85 km).
- 14 engine models `src/models.js` (today's turbofan, geared fan, open rotor, adaptive three-stream, hybrid-electric,
  turboelectric, BLI, hydrogen, intercooled & recuperated, detonation core, ramjet, scramjet, TBCC, precooled).
  Rubber-engine design point sized to delivered thrust after nacelle drag and weight; impossible engines report ok=false.
- Part power (`f.part = { W, D, Pt, Tt, thr }` for turbofans, `{ k, Pt, Tt, thr }` for open rotor): fixed size,
  corrected speed and flow; take-off thrust about 4x cruise.
- Catalogue `src/catalog.js`: text, knobs, status labels, challenges (all checked reachable), sources.
- UI (`src/index.html`, `src/ui/*`): Mach ladder home, Learn / Tune / Numbers / Goals, three.js cutaways for every engine,
  power lever with spool lag, N1 / EGT gauges, live station hotspots, synthesised engine sound, focus mode (F),
  "Fly a flight" (take-off, climb, cruise, descent with autothrottle, racing today's turbofan on fuel; energy for H2).
- `components.js`: 16 parts for the Build-your-own sandbox (8 used by the Engine Workshop, PR 17), with `desc` and `ctx.burnerT`.
- Built by the shared `tools/build.mjs` (page listed in `tools/pages.json`); lab tests added to `tools/test.mjs`.

## How to run and test
- Open `simulator/experimental/index.html` in a browser (one file; three.js r147 from jsDelivr; 2D fallback without WebGL).
- Edit `simulator/experimental/src/...`, then `node tools/build.mjs`. Never edit the built index.html by hand.
- `node tools/test.mjs` (all steps must pass; it fails on a stale build) or `node simulator/experimental/test/run.js`
  (53 pass, 2 skip until the core is present).
- In the page: `window.__xlab.selfTest()` (physics + UI checks). Hash options: `#engine=gtf&tab=tune&theme=light&home=1&nogl&rm`.
- Screenshots: `PW=<playwright path> THREE_DIR=<three@0.147 npm dir> node simulator/experimental/tools/shots.js /tmp/shots "name|engine=gtf|390x844|dark|__xlab.lever(0.5)"`
  (names containing "test" also run the self-test; `__xlab.fly(0.5)` jumps a flight to 50 %).
- Republishing the artifact: publish the built index.html plus `core/engine-sim.js` (kept beside it until the core is inlined).

## What's left (next steps)
1. When the core's PR 12 merges: replace the optional loader at the end of `src/index.html` with
   `<script src="../../core/engine-sim.js" data-inline></script>`, rebuild; the 2 core cross-check self-tests then run.
2. Open rotor 3D: blades still read a bit like planks; add proper airfoil sections and a visible cut into the core.
3. "Fly a flight" only covers subsonic engines with part power (not turboelectric, adaptive or high-speed engines):
   add turboelectric part power (fans + generator at fixed size) and an acceleration run for ramjet / scramjet / TBCC / precooled.
4. Phone: the stage tag line truncates long engine names; hotspot labels can overlap the zoom/focus buttons on some angles.
5. Consider moving shared UI bits to kit tokens/theme (`kit/ui/tokens.css`, `JetTheme`) per kit README, with before/after screenshots.

## Known bugs / caveats
- Part power is approximate (no component maps): pressure ratios scale with corrected speed squared; idle thrust is high (~25 % of take-off).
- Dissociation is not modelled; ramjet above 2200 K uses a rough allowance and warns; scramjet numbers are first-order (Heiser & Pratt).
- Installation drag model is simple (nacelle skin friction + weight via L/D 17).
- Hidden: hotspots exist only for turbofan-family engines and the open rotor.
- Sound requires a click to start (browser autoplay rules); it is off by default.
