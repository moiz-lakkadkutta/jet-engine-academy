#!/usr/bin/env node
/* Runs every kit and model check, then confirms each built page matches its sources, every page folder is
   registered, every page's recorded hashes are current, and every page that runs on the simulator core
   still passes its own node tests.
   Usage: node tools/test.mjs [--jobs N] [--reuse]   (exits non-zero on any failure)
     without options   every step, one after the other
     --jobs N          N at a time (1 to 8), the planted defects in parts
     --reuse           leaves out a step whose inputs have not changed since it passed, and lists each with the reason (tools/qa/lib/suite.mjs) */
import { options, suite } from './qa/lib/suite.mjs';
/* [name, args, options]; options.counted: the script prints "N passed, M failed" but may exit 0 on failure,
   so the step also needs "0 failed" in its output.
   options.alone, parts and guard: see tools/qa/lib/suite.mjs */
const steps = [
  ['kit physics self-test', ['kit/physics/gas.js']],
  ['kit physics vs published reference data', ['kit/physics/validation.js']],
  /* design system (kit/DESIGN.md): JetTemp anchors, lightness, contrast and colour-vision checks, tokens in step;
     JetTheme precedence and the pre-paint snippet */
  ['kit JetTemp and design tokens', ['kit/ui/test/temp.test.js'], { counted: true }],
  ['kit quantity colours', ['kit/ui/test/quantity.test.js'], { counted: true }],
  ['kit JetTheme and pre-paint snippet', ['kit/ui/test/theme.test.js'], { counted: true }],
  /* shared 3D: kit/3d/geom.js (pure geometry), kit/ui/stage3d.js (stage shell: keyboard orbit, pixel ratio,
     frame watchdog), and kit/3d/test.mjs (geometry purity, stage.js state, 40 up + 40 down presses stay within
     38–122°, the pages on kit/3d carry no own copies) */
  ['kit 3D geometry self-test', ['kit/3d/geom.js'], { counted: true }],
  ['kit 3D stage shell self-test', ['kit/ui/stage3d.js'], { counted: true }],
  ['kit 3D purity, state and pages', ['kit/3d/test.mjs'], { counted: true }],
  ['knowledge tree physics model', ['knowledge-tree/src/physics-model.js'], { counted: true, alone: true }],   // exits 0 on a failure; alone: two of its checks have a limit in ms
  /* JetRef (kit/reference): the drift test recomputes ESN 011 from the tree model without writing and compares every
     model entry exactly after rounding to its sig; every value has a source; no orphan or missing keys. Regenerate
     with node tools/reference.mjs. */
  ['JetRef drift (reference-engine.json)', ['tools/reference.mjs', '--check'], { counted: true }],
  ['JetRef self-test', ['kit/reference/reference.js'], { counted: true }],
  /* continuity rules (glossary, notation, units, ESN 011 numbers) over every page's sources: report mode for pages in
     tools/continuity-baseline.json (shrink-only, counts may never grow), strict for the rest */
  /* JetStory (kit/story): story.js mirrors design/story.md §3, §5 and §6 word for word and tree.json's keys and concepts */
  ['JetStory mirrors story.md', ['kit/story/test.js'], { counted: true }],
  /* JetCourse (kit/course): concepts.js generated from tree.json; registry, links, #jp= progress code and its hardening,
     union merge, deck pass-through, storage fallback, migrated pages carry the course bar */
  ['JetCourse concepts.js vs tree.json', ['tools/course.mjs', '--check'], { counted: true }],
  ['JetCourse registry, links and progress code', ['kit/course/test.js'], { counted: true }],
  /* the hub (hub/src): where the main button leads each kind of visitor, and a link to every live unit in JetCourse.UNITS */
  ['Course hub: main button, a link to every live unit', ['hub/test/hub.test.js'], { counted: true }],
  ['continuity rules self-test', ['tools/continuity.mjs', '--self-test'], { counted: true }],
  ['continuity (no drift growth)', ['tools/continuity.mjs']],
  ['engine simulator core (source)', ['simulator/core/src/engine-sim.js']],
  ['engine simulator core (bundle, standalone)', ['tools/run-standalone.mjs', 'simulator/core/engine-sim.js']],
  /* the simulator standard (kit/sim, plan step 6): units, safe JSON, model and deck-field registries, panel and assumptions
     (pure parts); the engine deck's hardening cases and exact round trip; the Workshop registry adapter (d10a) */
  ['kit/sim units, registries, panel, assumptions', ['kit/sim/test/sim.test.js'], { counted: true }],
  ['kit/sim engine deck (hardening, round trip)', ['kit/sim/test/deck.test.js'], { counted: true }],
  ['kit/sim Match the real engine (Engine Lab)', ['kit/sim/test/match.test.js'], { counted: true }],
  ['kit/sim Workshop adapter (d10a)', ['kit/sim/test/workshop.test.js'], { counted: true }],
  ['experimental engines lab physics', ['simulator/experimental/test/run.js']],
  ['sandbox physics self-test', ['simulator/sandbox/src/sandbox-physics.js']],
  /* unit pages (tools/build-units.mjs, kit/DESIGN.md §13): the 2 MB budget, the embedded fonts cover every character,
     no "runtime=" in a built page, every unit registered, on planted pages and on every unit; build.mjs --check below
     also fails on a stale unit page */
  ['unit pages: budget, glyphs, no runtime=, registered', ['tools/build-units.mjs', '--self-test'], { counted: true }],
  ['built pages up to date', ['tools/build.mjs', '--check']],
  /* page registry: every page folder (knowledge-tree, modules/*, simulator/* but core, hub) has an entry and a page.json */
  ['page registry folder glob and exclusions', ['tools/registry.mjs', '--self-test']],
  ['page registry complete', ['tools/registry.mjs', '--check']],
  /* legacy pages: sources, out and deps; migrated pages: deps. A change to simulator/core/engine-sim.js or a kit
     file flags every page that depends on it. */
  ['page hashes current (page.json)', ['tools/page-hash.mjs', '--check']],
  /* core consumers: node tests of pages that run on simulator/core/engine-sim.js (the Experimental lab's is above).
     Browser-only, not run here: simulator/shape-lab/tests/ui-smoke.mjs (Playwright + Chromium). The Engine Lab
     (simulator/lab) and Engine Workbench (simulator/workbench) have no self-test, node or browser, and their scripts
     need a DOM; kit/sim/test/consumers.test.js checks in node that every core member, preset and engine method they
     use exists in the bundle. The Workshop (simulator/sandbox) loads the core only in the browser (its node self-test
     above does not). */
  ['core consumer: Workbench and Lab API use', ['kit/sim/test/consumers.test.js'], { counted: true }],
  ['core consumer: Life Lab', ['simulator/life/tests/run.js'], { counted: true }],
  ['core consumer: Shape Lab core bridge', ['simulator/shape-lab/core-bridge.js'], { counted: true }],
  ['core consumer: Shape Lab numbers', ['simulator/shape-lab/tests/numbers.mjs'], { counted: true }],
  /* module 06 (legacy page, its own checks run in the browser): the same checks in node, its engine beside JetRef, its numbers in words, planted faults */
  ['module 06 flames and engine numbers', ['modules/06-combustion-fuels-emissions/tools/test/reference.mjs'], { counted: true }],
  /* Transients (simulator/transients): engine, FADEC and scenario tests in node (~1 min) */
  ['Transients node tests', ['simulator/transients/tests.js'], { counted: true }],
  /* QA harness (tools/qa): node-only parts. The determinism shim and the loop probe against fake windows, and the
     page.json routes generated from knowledge-tree/tree.json. Browser runs (node tools/qa/qa.mjs tier1) are not here. */
  ['QA harness units (clock shim, loop probe)', ['tools/qa/test/units.mjs'], { counted: true, alone: true }],
  ['QA page routes match their sources', ['tools/qa/routes.mjs', '--check']],
  /* the gate of several units at once (tools/qa/gates.mjs): no gate entry is lost, and a test that could see the viewport runs for each */
  ['lesson gates planned without losing a test', ['tools/qa/test/gates.test.mjs'], { counted: true }],
  /* every test in a lesson's own test folder reaches the gate (tools/qa/lib/own-tests.mjs), and a planted failing one stops it */
  ['the lessons\' own tests reach the gate', ['tools/qa/test/own-tests.test.mjs'], { counted: true }],
  /* the record of passed tests (tools/qa/lib/passed.mjs): anything a test looked at that changed makes it run again.
     Its two browser cases run whenever gates.mjs --reuse is used */
  ['passed tests reused only when nothing changed', ['tools/qa/test/passed.test.mjs', '--no-browser'], { counted: true, alone: true, guard: true }],
  /* this runner itself: what it skips, what it never skips, steps in parts, one slot for each */
  ['the suite runner (parts, slots, --reuse)', ['tools/qa/test/suite.test.mjs'], { counted: true, alone: true }],
  /* narrated lessons (docs/lessons/check.mjs): every unit under modules/NN/lessons/ and docs/lessons/<area>/ loads, its
     shown numbers are bound, its links and runtime loads resolve through kit/lesson/paths.js, no unit folder is skipped
     (UNIT_NOT_SCANNED), no skill id is defined twice (DUP_SKILL_ID), and every skill generator passes 300 seeded problems.
     The lessons' browser tests (kit/lesson/test/cues.mjs, each unit's test/unit-page.mjs) need Playwright and
     are not run here. */
  ['lessons: units, links, skills (check.mjs)', ['docs/lessons/check.mjs']],
  /* the U-lane allowlist (CREW.md "U-lane quick start") on fixed diffs; the merge gate runs it on the PR:
     node tools/lane-diff.mjs --base origin/main */
  ['lane-diff allowlist self-test', ['tools/lane-diff.mjs', '--self-test'], { counted: true }],
  /* planted defects: unwaivable correctness codes, symlinks, stale waivers, --freeze-ids on a failing run, a lane's own waiver */
  ['check.mjs and lane-diff planted defects', ['docs/lessons/test/check-planted.mjs'], { counted: true, parts: 4 }],
  /* P1b: the unit factory in a temp copy of the repo (its scaffold must pass check.mjs), the fail-closed persona
     panel runner and the voice build's retry, quota and resume rules, all with fakes: no agent, no API call */
  ['lesson pictures library (JetPics)', ['kit/lesson/test/pics.test.mjs'], { counted: true }],
  ['numbers a problem shows (sig)', ['kit/lesson/test/sig.test.mjs'], { counted: true }],
  ['lesson slips and method lines', ['kit/lesson/test/slips.mjs'], { counted: true }],
  ['typed numbers with spaces', ['kit/lesson/test/typed.mjs'], { counted: true }],
  ['lesson tests refuse an unregistered unit', ['kit/lesson/test/units.test.mjs'], { counted: true }],
  ['near values are only near values', ['kit/lesson/test/near.mjs'], { counted: true }],
  ['typed formulas and a unit\'s own first line', ['kit/lesson/test/formula.test.mjs'], { counted: true }],
  ['a worked example never gives the answer', ['kit/lesson/test/example.test.mjs'], { counted: true }],
  ['what the browser\'s voice says', ['kit/lesson/test/spoken.mjs'], { counted: true }],
  ['unit factory self-test (new-unit.mjs)', ['tools/new-unit.mjs', '--self-test'], { counted: true }],
  ['persona panel runner self-test', ['tools/panel.mjs', '--self-test'], { counted: true }],
  ['voice build: retry, quota, resume (fake fetch)', ['docs/lessons/voice/test/build-voice.test.mjs'], { counted: true }],
  /* measures every recorded clip with ffmpeg (needed on the machine): -17 to -15 LUFS, peak at most -1 dB */
  ['recorded lessons: how loud they are', ['docs/lessons/voice/test/loudness.test.mjs'], { counted: true }]
];
const A = options(process.argv.slice(2));
if (A.bad) { console.error(`QA_BAD_ARG: ${A.bad}. Fix: node tools/test.mjs [--jobs 1..8] [--reuse]`); process.exitCode = 2; }
else process.exitCode = (await suite(steps, A)).bad ? 1 : 0;
