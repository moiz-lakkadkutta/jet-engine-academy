# Handoff: Transients Lab (engine transients & failures simulator)

- Branch: `claude/project-thread-kvsh4l` · PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/16 (open, mergeable, no CI configured)
- Published page: https://claude.ai/artifact/M8A6vaAE8xt5dX3oub9CbT (it publishes the 8 files in `simulator/transients/`; republish them together after any change)
- Code: `simulator/transients/` (see its README.md for the file map and the scenario language)

## Done
- Dynamic engine model (`engine.js`): inter-component volumes, compressor flow inertia, maps with stall and surge, combustor light-off and blow-out, spools. Two presets: an airliner turbofan, and a mixed-flow afterburning fighter with a supersonic inlet (unstart, buzz), AoA distortion and hot gas ingestion.
- FADEC (`fadec.js`): min/max-select control loops with limiters, start sequencing and aborts, surge detection, recovery and accel trim, auto-relight, overspeed and shaft-shear protection, dual-channel sensor voting, afterburner and A8 control, and a custom JS fuel law.
- Runner (`sim.js`): scenario DSL, faults, 20 Hz recording, snapshots, seek and replay, `expect` checks.
- 25 lessons and challenges (`scenarios.js`). Self-test: `node simulator/transients/tests.js` gives 84/84 passing (about 20 s).
- Page (`index.html`, `ui.js`, `lab.css`, `view3d.js`): 3D test cell, gauges, thrust lever, first-30-s coach, compressor map, traces with pin and compare, FADEC editor, faults, script editor, replay and take-over, light and dark themes, phone layout. Screenshots are in `simulator/transients/screenshots/`.

## How to run and test
- `python3 -m http.server` at the repo root, then open `/simulator/transients/` (`#<lesson-id>` opens a lesson, e.g. `#surge-accel`).
- `node simulator/transients/tests.js [scenarioId]`
- Headless check: Playwright Chromium, with three.js routed from npm `three@0.147.0` if the CDN is blocked.

## Left to do (next steps)
1. Migrate `isa()` and the two-gas constants in `engine.js` to the shared kit `kit/physics/gas.js` (JetGas.atmosphere, JetGas.COLD/HOT) once PR 19 merges. Keep the dynamic volume and shaft model.
2. Airliner start is about 21 s (real is about 40 s). Tune `starterT` and the start fuel schedule, then update the `start` scenario expects.
3. The compressor map shows the live engine only. Record Wc and PR per compressor so the map can replay too.
4. The Now-card event feed clips its last line (it has a max-height). Add a fade, or let it scroll.
5. The light-theme 3D floor and grid could use more contrast. The fighter is framed slightly left on wide screens (`view.frame` offset).
6. Polish: a challenge scoreboard, a guided tour of the FADEC tab, sound (spool whine, surge bang) with a mute toggle, and a 2D fallback that animates (currently static SVG).
7. Link the lab from the course index / knowledge tree.

## Known bugs / caveats
- The booster's stall margin reads ">100%" when the VBV is open at low power. This is by design, but it may confuse learners.
- A hot start uses the light-off "pop" cycle before aborting. The flameout gating for starting versus running speeds is in `engine.js` (search "running speeds").
- Share links: the artifact viewer only passes `#name` hashes, so "Copy script" copies text instead of a URL. `#run=<base64>` links still work in the repo build.
