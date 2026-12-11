#!/usr/bin/env node
/* Copies one built file to an empty temporary folder and runs it there with Node, to prove the
   published bundle needs nothing beside it. Usage: node tools/run-standalone.mjs <file> */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
const src = resolve(process.argv[2]), dir = mkdtempSync(join(tmpdir(), 'standalone-')), dst = join(dir, basename(src));
copyFileSync(src, dst);
const r = spawnSync(process.execPath, [dst], { cwd: dir, encoding: 'utf8' });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
rmSync(dir, { recursive: true, force: true });
process.exitCode = r.status === 0 ? 0 : 1;
