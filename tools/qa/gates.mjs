#!/usr/bin/env node
/* The lessons gate of several units at once: every test once for each input it reads, side by side.
     node tools/qa/gates.mjs --units m1,c2|all [--viewports 390,1280] [--jobs 4] [--reuse] [--own] [--list] [--json <file>]
   The tests come from tools/qa/lessons.mjs (run with `collect`), so a test added there runs here too. Two jobs are the same run when file and
   arguments are equal and the viewport is too, or the test cannot see it: neither the test's file nor any file it imports mentions
   QA_VIEWPORT or hands its whole environment on. If that cannot be read from the source, the test runs once for each viewport.
   A test's exit code decides. A browser test that fails runs once more, to tell a flicker from a fault: passed only on the retry is NOT passed.
   --reuse skips a test that passed before, at the first try, with exactly the same inputs (lib/passed.mjs). Every skipped test is listed at the
   end with the reason. A test whose inputs are not known for certain always runs. Without --reuse every test runs.
   --own runs only the lessons' own tests, those of <lesson>/test/gate.json (lib/own-tests.mjs). That is a part of the gate, not the gate.
   Heavy jobs share the Mac: each test takes a slot of its own through $SWARM_SLOT (default ~/jet/swarm/slot.sh, where it exists; "none" =
   without). Waiting for one counts in a test's seconds, and its line says so.
   Last line: "gates: N tests for M gate entries, P passed, F failed, S s". Exit 1 on a failure, 2 on a bad argument, 3 without a browser. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { run, browserMissing } from './lessons.mjs'; import { NO_BROWSER_EXIT, noBrowserLine } from './lib/no-browser.mjs';
import * as passed from './lib/passed.mjs'; import { ROOT, moduleUnits, legacyUnits } from '../../kit/lesson/paths.mjs';

/* does the test, or a file it imports or requires, read the viewport? null = cannot tell */
const IMPORT = /(?:^|[\s;])(?:import|export)\s*(?:[^'"();]*?\sfrom\s*)?['"]([^'"]+)['"]|\b(?:import|require|createRequire\([^()]*\))\(\s*(?:(['"])([^'"]+)\2\s*\)|([^)]*))/g;
export function seesViewport(file, seen = new Set()) {
  const f = path.resolve(ROOT, file); if (seen.has(f)) return false; seen.add(f);
  let src; try { src = fs.readFileSync(f, 'utf8'); } catch { return null; }
  if (/QA_VIEWPORT/.test(src)) return true;
  if (/process\s*\[|\{[^}]*\benv\b[^}]*\}\s*=\s*process|process\.env(?!\.[A-Z_a-z]|\w)|child_process|node:worker|['"](?:node:)?vm['"]/.test(src)) return null;
  /* node's require under a name of its own, or node:module for anything else: what it loads can't be followed */
  if (/['"](?:node:)?module['"]/.test(src) && (!/import\s*\{\s*createRequire\s*\}\s*from\s*['"](?:node:)?module['"]/.test(src) || src.replace(/import\s*\{\s*createRequire\s*\}\s*from/g, '').replace(/\brequire\s*=\s*createRequire\(/g, '').replace(/createRequire\([^()]*\)\(/g, '').includes('createRequire'))) return null;
  let r = false;
  for (const m of src.matchAll(IMPORT)) { const at = m[1] || m[3];
    if (!at) { if (/node_modules\/playwright\//.test(m[4] || '')) continue; return null; }   // a computed import: only Playwright's is known
    if (!at.startsWith('.') || /node_modules\/playwright\//.test(at)) continue;               // node's own modules and Playwright
    const x = seesViewport(path.resolve(path.dirname(f), at), seen); if (x) return true; if (x === null) r = null; }
  return r;
}

/* the gate entries of every unit and viewport, and the runs that cover them */
export async function plan(units, vps) {
  const entries = [], runs = new Map();
  for (const unit of units) for (const viewport of vps) { const collect = []; await run({ unit, viewport, collect }); entries.push(...collect.map(e => ({ ...e, unit }))); }
  for (const e of entries) { if (!e.missing && e.sees === undefined) { e.sees = seesViewport(e.file); if (e.sees === null && e.own && !e.browser) e.sees = false; }   // no browser, no window: once is enough, and lib/joined.mjs fails it if it asks for the size after all
   
    const key = JSON.stringify(e.missing ? ['missing', e.missing] : [e.file, e.args, e.sees === false ? 'any' : e.vp]);
    if (!runs.has(key)) runs.set(key, { ...e, key, covers: [] }); runs.get(key).covers.push(`${e.unit}@${e.vp}`); }
  return { entries, runs: [...runs.values()] };
}

/* a test that runs once for both sizes gets no size at all, and fails if it asks for one (lib/joined.mjs) */
export const JOINED = new URL('./lib/joined.mjs', import.meta.url).href;

/* passed = exit code 0 at the first try */
export const verdict = (code, tries) => code !== 0 ? 'failed' : tries > 1 ? 'retry' : 'passed';

const last = out => out.trim().split('\n').filter(l => !/^REPORT /.test(l)).pop() || '';
async function main(argv) {
  const A = { units: null, viewports: '390,1280', jobs: '4', reuse: false, own: false, list: false, json: null };
  for (let i = 0; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); if (!argv[i].startsWith('--') || !(k in A)) return bad(`unknown argument ${argv[i]}`); if (k === 'list' || k === 'reuse' || k === 'own') A[k] = true; else if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) return bad(`--${k} needs a value`); else A[k] = argv[++i]; }
  function bad(m) { console.error(`QA_BAD_ARG: ${m}. Fix: node tools/qa/gates.mjs --units m1,c2|all [--viewports 390,1280] [--jobs 4]`); process.exitCode = 2; }
  const name = d => d.split('/').filter(Boolean).pop(), all = [...legacyUnits(), ...moduleUnits()].map(name);
  if (!A.units) return bad('--units is missing'); const units = A.units === 'all' ? all : [...new Set(A.units.split(',').filter(Boolean))], vps = [...new Set(A.viewports.split(',').filter(Boolean))], jobs = +A.jobs;
  const no = units.filter(u => !all.includes(u)); if (!units.length || no.length) return bad(`no unit ${no.join(', ') || 'named'} (there are ${all.join(', ')})`);
  if (!vps.length || vps.some(v => !['390', '1280'].includes(v))) return bad(`--viewports ${A.viewports}: only 390 and 1280`);
  if (!Number.isInteger(jobs) || jobs < 1 || jobs > 8) return bad(`--jobs ${A.jobs}: a whole number from 1 to 8`);
  const P = await plan(units, vps); if (A.own) { P.entries = P.entries.filter(e => e.own); P.runs = P.runs.filter(r => r.own); } const missing = await browserMissing(); if (missing) console.error(noBrowserLine(missing));
  console.log(`gates: ${units.join(', ')} at ${vps.join(' and ')}: ${P.entries.length} gate entries, ${P.runs.length} different tests${A.own ? ' (only the lessons\' own tests, not the whole gate)' : ''}`);
  if (A.reuse && !A.list) { const t = spawnSync(process.execPath, [ROOT + 'tools/qa/test/passed.test.mjs'], { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } }); if (t.status !== 0) { A.reuse = false; console.log('--reuse is OFF: its self-test (tools/qa/test/passed.test.mjs) fails here, so every test runs\n' + (t.stdout || '').split('\n').filter(l => /^FAIL/.test(l)).join('\n')); } }
  const show = r => `${r.missing || r.file}${r.args?.length ? ' ' + r.args.join(' ') : ''}${r.sees === false ? '' : ' @' + r.vp}`;
  if (A.list) { P.runs.forEach(r => console.log(`  ${show(r).padEnd(78)} covers ${r.covers.join(' ')}`)); return; }
  const want = process.env.SWARM_SLOT ?? path.join(os.homedir(), 'jet/swarm/slot.sh'), slot = want !== 'none' && fs.existsSync(want) ? want : null;
  const art = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-gates-')), T0 = Date.now(), results = [], kids = new Set();
  const stop = s => { for (const k of kids) k.kill('SIGTERM'); process.exit(s === 'SIGINT' ? 130 : 143); }; process.on('SIGINT', stop); process.on('SIGTERM', stop);
  const once = (r, notes) => new Promise(res => { const cmd = [process.execPath, r.file, ...r.args], [c, ...a] = slot ? [slot, ...cmd] : cmd, t = Date.now(); let out = '';
    const k = spawn(c, a, { cwd: ROOT, env: { ...(A.reuse ? passed.clean(process.env) : process.env), QA_VIEWPORT: r.vp, QA_ARTIFACTS: art, ...(r.sees === false ? { QA_VIEWPORT: undefined, QA_JOINED: '1' } : {}), ...(notes ? { QA_READS: notes } : {}),
      ...(notes || r.sees === false ? { NODE_OPTIONS: [process.env.NODE_OPTIONS, r.sees === false && `--import ${JOINED}`, notes && `--import ${pathToFileURL(passed.PRELOAD).href}`].filter(Boolean).join(' ') } : {}) } }); kids.add(k);
    k.stdout.on('data', d => out += d); k.stderr.on('data', d => out += d); k.on('error', e => { out += `\n${e.message}`; });
    k.on('close', code => { kids.delete(k); res({ code, out, s: (Date.now() - t) / 1000 }); }); });
  /* the longest first, so nothing long is left for the end */
  const heavy = f => ['cues', 'stage-page', 'layout', 'exam-stage', 'golden-journey', 'unit-page', 'contrast'].findIndex(n => f?.endsWith(`/${n}.mjs`)), todo = [...P.runs].sort((a, b) => (heavy(a.file) + 99) % 99 - (heavy(b.file) + 99) % 99);
  await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const r = todo.shift(); let x, tries = 0, why = null;
    const old = A.reuse && !r.missing && !(r.browser && missing) ? await passed.find(r) : null;
    if (old) { results.push({ test: show(r), covers: r.covers, ok: true, reused: old.when, inputs: old.inputs.length, seconds: 0, last: old.last }); console.log(`same     0s ${show(r).padEnd(70)} NOT RUN: passed ${old.when.slice(0, 16).replace('T', ' ')} UTC with the same ${old.inputs.length} inputs · ${old.last}`); continue; }
    const notes = A.reuse && !passed.whyNot(r.file || '') ? fs.mkdtempSync(path.join(os.tmpdir(), 'qa-reads-')) : null, started = Date.now(); if (A.reuse && !notes) why = passed.whyNot(r.file || '');
    if (r.missing) x = { code: 1, out: `QA_NO_UNIT_TEST: ${r.missing} is missing`, s: 0 }; else if (r.browser && missing) x = { code: 3, out: 'QA_NO_BROWSER: not run', s: 0 };
    else { let first = ''; do { if (x) first = `first try, exit ${x.code}:\n${x.out}\nsecond try:\n`; x = await once(r, notes); tries++; } while (x.code !== 0 && r.browser && tries < 2); x.out = first + x.out; }   // the log keeps both tries
    if (notes) { why = x.code === 0 && tries === 1 ? await passed.record(r, notes, started, last(x.out)) : null; fs.rmSync(notes, { recursive: true, force: true }); }
    const v = verdict(x.code, tries), ok = v === 'passed', waited = !!slot && /^slot\.sh: .*waiting/m.test(x.out), line = `${ok ? 'ok   ' : 'FAIL '} ${x.s.toFixed(0).padStart(4)}s ${show(r).padEnd(70)} ${last(x.out)}${v === 'retry' ? '  (NOT PASSED: it passed only on the retry)' : ''}${waited ? '  (the time includes waiting for a slot)' : ''}${why ? `  (not recorded: ${why})` : ''}`; results.push({ test: show(r), covers: r.covers, ok, tries, seconds: x.s, waited, last: last(x.out) }); console.log(line);
    if (!ok) { const log = path.join(art, show(r).replace(/[^a-z0-9]+/gi, '-') + '.log'); fs.writeFileSync(log, x.out); x.out.split('\n').filter(l => /^FAIL/.test(l)).slice(0, 20).forEach(l => console.log('      ' + l)); console.log(`      for ${r.covers.join(' ')} · log: ${log}`); } } }));
  const F = results.filter(r => !r.ok).length, R = results.filter(r => r.reused).length; if (A.json) fs.writeFileSync(A.json, JSON.stringify({ units, vps, jobs, results }, null, 1)); if (!F) fs.rmSync(art, { recursive: true, force: true });
  if (R) { console.log(`\nskipped: ${R} tests`); for (const r of results.filter(r => r.reused)) console.log(`  ${r.test}: passed ${r.reused.slice(0, 16).replace('T', ' ')} UTC, and none of the ${r.inputs} things it looked at has changed · for ${r.covers.join(' ')}`); }
  console.log(`\ngates${A.own ? ' (own tests only)' : ''}: ${results.length} tests for ${P.entries.length} gate entries, ${results.length - F} passed, ${F} failed, ${R ? `${R} of them NOT RUN (unchanged since they passed), ` : ''}${((Date.now() - T0) / 1000).toFixed(0)} s`);
  process.exitCode = missing ? NO_BROWSER_EXIT : F ? 1 : 0;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main(process.argv.slice(2));
