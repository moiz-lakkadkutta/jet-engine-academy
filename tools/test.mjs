#!/usr/bin/env node
/* Runs every kit and model check, then confirms each built page matches its sources, every page folder is
   registered, every page's recorded hashes are current, and every page that runs on the simulator core
   still passes its own node tests.
   Usage: node tools/test.mjs   (exits non-zero on any failure) */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/* [name, args, options]; options.counted: the script prints "N passed, M failed" but may exit 0 on failure,
   so the step also needs "0 failed" in its output */
const steps = [
  ['kit physics self-test', ['kit/physics/gas.js']],
  ['kit physics vs published reference data', ['kit/physics/validation.js']],
  /* shared 3D: kit/3d/geom.js (pure geometry), kit/ui/stage3d.js (stage shell: keyboard orbit, pixel ratio,
     frame watchdog), and kit/3d/test.mjs (geometry purity, stage.js state, 40 up + 40 down presses stay within
     38–122°, the pages on kit/3d carry no own copies) */
  ['kit 3D geometry self-test', ['kit/3d/geom.js'], { counted: true }],
  ['kit 3D stage shell self-test', ['kit/ui/stage3d.js'], { counted: true }],
  ['kit 3D purity, state and pages', ['kit/3d/test.mjs'], { counted: true }],
  ['knowledge tree physics model', ['knowledge-tree/src/physics-model.js']],
  ['engine simulator core (source)', ['simulator/core/src/engine-sim.js']],
  ['engine simulator core (bundle, standalone)', ['tools/run-standalone.mjs', 'simulator/core/engine-sim.js']],
  ['experimental engines lab physics', ['simulator/experimental/test/run.js']],
  ['sandbox physics self-test', ['simulator/sandbox/src/sandbox-physics.js']],
  ['built pages up to date', ['tools/build.mjs', '--check']],
  /* page registry: every page folder (knowledge-tree, modules/*, simulator/* but core, hub) has an entry and a page.json */
  ['page registry folder glob and exclusions', ['tools/registry.mjs', '--self-test']],
  ['page registry complete', ['tools/registry.mjs', '--check']],
  /* legacy pages: sources, out and deps; migrated pages: deps. A change to simulator/core/engine-sim.js or a kit
     file flags every page that depends on it. */
  ['page hashes current (page.json)', ['tools/page-hash.mjs', '--check']],
  /* core consumers: node tests of pages that run on simulator/core/engine-sim.js (the Experimental lab's is above).
     Browser-only, not run here: simulator/shape-lab/tests/ui-smoke.mjs (Playwright + Chromium); the Engine Lab
     (simulator/lab) and Engine Workbench (simulator/workbench) have no self-test, node or browser; the Workshop
     (simulator/sandbox) loads the core only in the browser (its node self-test above does not). */
  ['core consumer: Life Lab', ['simulator/life/tests/run.js'], { counted: true }],
  ['core consumer: Shape Lab core bridge', ['simulator/shape-lab/core-bridge.js'], { counted: true }],
  ['core consumer: Shape Lab numbers', ['simulator/shape-lab/tests/numbers.mjs'], { counted: true }],
  /* Transients (simulator/transients): engine, FADEC and scenario tests in node (~1 min) */
  ['Transients node tests', ['simulator/transients/tests.js'], { counted: true }],
  /* QA harness (tools/qa): node-only parts. The determinism shim and the loop probe against fake windows, and the
     page.json routes generated from knowledge-tree/tree.json. Browser runs (node tools/qa/qa.mjs tier1) are not here. */
  ['QA harness units (clock shim, loop probe)', ['tools/qa/test/units.mjs'], { counted: true }],
  ['QA page routes match their sources', ['tools/qa/routes.mjs', '--check']]
];
let bad = 0;
for (const [name, args, opt = {}] of steps) {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
  const out = (r.stdout || '').trim();
  const lines = out.split('\n');
  const last = opt.counted ? (lines.filter(l => /\d+ passed, \d+ failed/.test(l)).pop() || lines.pop()) : lines.pop();
  const ok = r.status === 0 && (!opt.counted || /(^|\D)0 failed/.test(last));
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name.padEnd(42)} ${last}`);
  if (!ok) { bad++; process.stdout.write(r.stdout + r.stderr); }
}
process.exitCode = bad ? 1 : 0;
