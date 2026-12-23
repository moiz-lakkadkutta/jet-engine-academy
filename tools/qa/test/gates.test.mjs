/* tools/qa/gates.mjs: no test is lost and none is joined that could give two answers. No browser.
     node tools/qa/test/gates.test.mjs        last line "gates: N passed, M failed" */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { plan, seesViewport, verdict, JOINED } from '../gates.mjs'; import { run } from '../lessons.mjs'; import { ROOT, moduleUnits, legacyUnits } from '../../../kit/lesson/paths.mjs';
let pass = 0, fail = 0; const ok = (c, m) => { console.log(`${c ? 'ok   ' : 'FAIL '} ${m}`); c ? pass++ : fail++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gates-test-')), put = (f, s) => { fs.writeFileSync(path.join(tmp, f), s); return path.join(tmp, f); };
try {
  /* what a test can see. false = the same run for both widths; true or null = once for each */
  put('reads.mjs', "export const w = process.env.QA_VIEWPORT;"); put('mid.mjs', "export * from './reads.mjs';"); put('plain.mjs', 'export const a = 1;');
  /* the proof at run time: a joined test gets no size, and fails when it asks for one in a way its source hides */
  const once = src => spawnSync(process.execPath, [`--import=${JOINED}`, put('j.mjs', src)], { encoding: 'utf8', env: { ...process.env, QA_VIEWPORT: '390', QA_JOINED: '1' } });
  ok(once("process.env.HOME;").status === 0, 'a joined test that never asks for the size passes'); for (const [s, w] of [["eval('process.env.QA_' + 'VIEWPORT');", 'through eval'], ["eval('process.env.QA_' + 'VIEWPORT'); process.exit(0);", 'through eval, then process.exit(0)'], ["import { env } from 'node:process'; const k = 'QA_VIEW' + 'PORT'; k in env;", 'by a name it puts together']]) { const r = once(s); ok(r.status === 1 && /QA_JOINED_BUT_SEES_SIZE/.test(r.stderr), `a joined test that asks for the size ${w} fails`); } put('vp.cjs', 'exports.v = process.env.QA_VIEWPORT;');
  const joined = f => seesViewport(f) === false;
  for (const [what, src, same] of [
    ['mentions neither', "import fs from 'node:fs'; import { a } from './plain.mjs'; const S = process.env.SHOTS || '';", true],
    ["loads Playwright by its known path", "const p = await import(ROOT + 'tools/qa/node_modules/playwright/index.mjs');", true],
    ['reads QA_VIEWPORT', 'const v = process.env.QA_VIEWPORT;', false],
    ['reads it in an imported file', "import { w } from './reads.mjs';", false],
    ['reads it two files away', "import { w } from './mid.mjs';", false],
    ['reads it in a file loaded with import()', "const m = await import('./reads.mjs');", false],
    ['loads a file by a computed name', 'const m = await import(name);', false],
    ['reads it in a file loaded with require()', "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); require('./vp.cjs');", false],
    ['reads it in a file loaded with createRequire()()', "import { createRequire } from 'node:module'; createRequire(import.meta.url)('./vp.cjs');", false],
    ['loads through require() under another name', "import { createRequire } from 'node:module'; const load = createRequire(import.meta.url); load('./vp.cjs');", false],
    ['runs a file through vm', "import vm from 'node:vm'; vm.runInThisContext('1');", false],
    ['takes the environment apart', 'const { env } = process; const v = env[k];', false],
    ['reads a computed variable', "const v = process.env['QA_' + 'VIEW' + 'PORT'];", false],
    ['hands the environment on', "start({ ...process.env });", false],
    ['starts another program', "import { spawnSync } from 'node:child_process';", false],
    ['imports a file that is missing', "import './gone.mjs';", false]]) ok(joined(put('t.mjs', src)) === same, `a test that ${what} runs ${same ? 'once' : 'once for each viewport'}`);

  /* the real gate: every entry of lessons.mjs is covered by a run of the same file with the same arguments, at its viewport unless the test cannot see it */
  const names = [...legacyUnits(), ...moduleUnits()].map(d => d.split('/').filter(Boolean).pop()), VP = ['390', '1280'], P = await plan(names, VP);
  let want = 0, lost = []; for (const unit of names) for (const viewport of VP) { const L = []; await run({ unit, viewport, collect: L }); want += L.length;
    for (const e of L) if (!P.runs.some(r => r.covers.includes(`${unit}@${viewport}`) && r.file === e.file && r.missing === e.missing && String(r.args) === String(e.args) && (r.vp === viewport || r.sees === false))) lost.push(`${unit}@${viewport} ${e.file || e.missing}`); }
  ok(want > 0 && P.entries.length === want, `all ${want} gate entries of ${names.length} units are planned (${P.entries.length})`); ok(!lost.length, `each is covered by a run (${lost.slice(0, 3).join('; ') || 'none lost'})`);
  ok(P.runs.reduce((n, r) => n + r.covers.length, 0) === want && new Set(P.runs.map(r => r.key)).size === P.runs.length, 'no entry is covered twice, no run is listed twice');
  const src = fs.readFileSync(ROOT + 'tools/qa/lessons.mjs', 'utf8'), files = [...new Set([...src.matchAll(/job\([^\n]*?'((?:docs|kit|tools)\/[^']+\.mjs)'/g)].map(m => m[1]))], ran = new Set(P.runs.map(r => r.file));
  ok(files.length > 8 && files.every(f => ran.has(f)), `every shared test named in lessons.mjs runs (${files.filter(f => !ran.has(f)).join(', ') || files.length})`);
  ok(verdict(0, 1) === 'passed' && verdict(0, 2) === 'retry' && verdict(1, 1) === 'failed' && verdict(1, 2) === 'failed' && verdict(3, 0) === 'failed', 'passed means at the first try; passed only on the retry is not passed');
  /* a bad argument never looks like a pass */
  for (const [a, m] of [[[], 'no --units'], [['--units', 'zz9'], 'an unknown unit'], [['--units', 'm1,zz9'], 'an unknown unit beside a good one'], [['--units', 'm1', '--viewports', '800'], 'an unknown viewport'], [['--units', 'm1', '--jobs', '0'], 'no jobs'], [['--units', 'm1', '--unti', 'x'], 'a misspelt option']]) { const r = spawnSync(process.execPath, [ROOT + 'tools/qa/gates.mjs', ...a], { encoding: 'utf8' }); ok(r.status === 2 && /QA_BAD_ARG/.test(r.stderr) && !/passed/.test(r.stdout), `${m} stops with exit 2`); }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`gates: ${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0;
