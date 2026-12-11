#!/usr/bin/env node
/* Runs every kit and model check, then confirms each built page matches its sources.
   Usage: node tools/test.mjs   (exits non-zero on any failure) */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const steps = [
  ['kit physics self-test', ['kit/physics/gas.js']],
  ['kit physics vs published reference data', ['kit/physics/validation.js']],
  ['knowledge tree physics model', ['knowledge-tree/src/physics-model.js']],
  ['engine simulator core (source)', ['simulator/core/src/engine-sim.js']],
  ['engine simulator core (bundle, standalone)', ['tools/run-standalone.mjs', 'simulator/core/engine-sim.js']],
  ['experimental engines lab physics', ['simulator/experimental/test/run.js']],
  ['sandbox physics self-test', ['simulator/sandbox/src/sandbox-physics.js']],
  ['built pages up to date', ['tools/build.mjs', '--check']]
];
let bad = 0;
for (const [name, args] of steps) {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
  const last = (r.stdout || '').trim().split('\n').pop();
  console.log(`${r.status === 0 ? 'ok  ' : 'FAIL'}  ${name.padEnd(42)} ${last}`);
  if (r.status !== 0) { bad++; process.stdout.write(r.stdout + r.stderr); }
}
process.exitCode = bad ? 1 : 0;
