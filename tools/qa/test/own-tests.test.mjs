/* The lessons' own tests reach the gate (lib/own-tests.mjs), and a failing one stops it. No browser.
     node tools/qa/test/own-tests.test.mjs        last line "own tests: N passed, M failed" */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { ownTests, opensBrowser, ALWAYS } from '../lib/own-tests.mjs'; import { ROOT, moduleUnits } from '../../../kit/lesson/paths.mjs';
let pass = 0, fail = 0; const ok = (c, m, info = '') => { console.log(`${c ? 'ok   ' : 'FAIL '} ${m}${c || !info ? '' : ': ' + info}`); c ? pass++ : fail++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'own-tests-')), END = 'process.exit(0);';
/* a lesson folder with these files in test/ */
let k = 0; const lesson = (files, gate) => { const d = `l${k++}/`; fs.mkdirSync(path.join(tmp, d, 'test'), { recursive: true }); for (const [f, s] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(tmp, d, 'test', f)), { recursive: true }); fs.writeFileSync(path.join(tmp, d, 'test', f), s); } if (gate !== undefined) fs.writeFileSync(path.join(tmp, d, 'test/gate.json'), typeof gate === 'string' ? gate : JSON.stringify(gate)); return d; };
const codes = (files, gate) => ownTests(lesson(files, gate), '390', tmp).problems.map(p => p.code).join(' ');
try {
  const T = 'OWN_TEST_', W = "const w = process.argv.indexOf('--width'); process.exit(0);";
  for (const [what, files, gate, want] of [
    ['a listed test and a helper with a reason', { 'a.mjs': END, 'serve.mjs': '' }, { tests: [{ run: 'a.mjs' }], helpers: { 'serve.mjs': 'the shared page server' } }, ''],
    ['no test but the ones that always run', { 'unit-page.mjs': END, 'svg-golden.mjs': END }, undefined, ''],
    ['a test and no gate.json', { 'a.mjs': END }, undefined, T + 'UNLISTED'],
    ['a test in no list', { 'a.mjs': END, 'b.mjs': END }, { tests: [{ run: 'a.mjs' }] }, T + 'UNLISTED'],
    ['a test in no list, one folder down', { 'a.mjs': END, 'more/b.mjs': END }, { tests: [{ run: 'a.mjs' }] }, T + 'UNLISTED'],
    ['a listed test that is gone', { 'a.mjs': END }, { tests: [{ run: 'a.mjs' }, { run: 'b.mjs' }] }, T + 'GONE'],
    ['a helper that is gone', { 'a.mjs': END }, { tests: [{ run: 'a.mjs' }], helpers: { 'b.mjs': 'the shared page server' } }, T + 'GONE'],
    ['a helper with no reason', { 'a.mjs': END }, { tests: [], helpers: { 'a.mjs': '' } }, T + 'LIST'],
    ['a file that is both', { 'a.mjs': END }, { tests: [{ run: 'a.mjs' }], helpers: { 'a.mjs': 'the shared page server' } }, T + 'LIST'],
    ['a test that cannot fail', { 'a.mjs': 'export const x = 1;' }, { tests: [{ run: 'a.mjs' }] }, T + 'SILENT'],
    ['a width option left out', { 'a.mjs': W }, { tests: [{ run: 'a.mjs' }] }, T + 'WIDTH'],
    ['only one of the two widths', { 'a.mjs': W }, { tests: [{ run: 'a.mjs', args: ['--width', '390'] }] }, T + 'WIDTH'],
    ['the gate\'s width', { 'a.mjs': W }, { tests: [{ run: 'a.mjs', args: ['--width', '{width}'] }] }, ''],
    ['the same run twice', { 'a.mjs': END }, { tests: [{ run: 'a.mjs' }, { run: 'a.mjs', args: [] }] }, T + 'LIST'],
    ['a misspelt key', { 'a.mjs': END }, { tests: [{ run: 'a.mjs', arg: ['x'] }] }, T + 'LIST ' + T + 'UNLISTED'],
    ['a list that is no JSON', { 'a.mjs': END }, '{', T + 'LIST'],
    ['"run by" a test that runs here and imports it', { 'unit-page.mjs': "import { r } from './routes.mjs'; process.exit(0);", 'routes.mjs': '' }, { tests: [], helpers: { 'routes.mjs': 'run by unit-page.mjs' } }, ''],
    ['"run by" a test that does not import it', { 'unit-page.mjs': '// routes.mjs\nprocess.exit(0);', 'routes.mjs': '' }, { tests: [], helpers: { 'routes.mjs': 'run by unit-page.mjs' } }, T + 'LIST'],
    ['"run by" a file that is not there', { 'routes.mjs': '' }, { tests: [], helpers: { 'routes.mjs': 'run by unit-page.mjs' } }, T + 'LIST'],
  ]) { const got = codes(files, gate); ok(got === want, `${what}: ${want || 'accepted'}`, `got ${got || 'accepted'}`); }
  const d = lesson({ 'a.mjs': W, 'b.mjs': "import './serve.mjs'; process.exit(0);", 'serve.mjs': "import '../../tools/qa/node_modules/playwright/index.mjs';" }, { tests: [{ run: 'a.mjs', args: ['--width', '{width}', '--built'] }, { run: 'b.mjs' }], helpers: { 'serve.mjs': 'the shared page server' } });
  ok(JSON.stringify(ownTests(d, '390', tmp).runs) === JSON.stringify([{ file: d + 'test/a.mjs', args: ['--width', '390', '--built'], browser: false }, { file: d + 'test/b.mjs', args: [], browser: true }]), 'the width is filled in, other options stay, and a browser is seen through an import');

  /* the real lessons: every program in a test folder is planned or named as a helper */
  const { plan } = await import('../gates.mjs'), units = moduleUnits(), P = await plan(units.map(u => u.split('/').filter(Boolean).pop()), ['390', '1280']), ran = new Set(P.runs.map(r => r.file)); let n = 0; const lost = [];
  for (const u of units) { const G = fs.existsSync(`${ROOT}${u}test/gate.json`) ? JSON.parse(fs.readFileSync(`${ROOT}${u}test/gate.json`, 'utf8')) : {}; for (const f of fs.existsSync(`${ROOT}${u}test`) ? fs.readdirSync(`${ROOT}${u}test`).filter(f => f.endsWith('.mjs')) : []) { n++; if (!ran.has(`${u}test/${f}`) && !(f in (G.helpers || {}))) lost.push(u + 'test/' + f); } }
  ok(n > 40 && !lost.length, `all ${n} programs in the test folders of ${units.length} lessons are run or named as helpers`, lost.join(', '));

  /* a planted fault: a listed test of a real lesson fails, and so does the gate; a new file in no list fails check.mjs. In a copy of the repo */
  const copy = path.join(tmp, 'repo'); fs.mkdirSync(copy); const skip = new Set(['node_modules', '.git']);
  for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) if (!skip.has(e.name)) fs.cpSync(path.join(ROOT, e.name), path.join(copy, e.name), { recursive: true, filter: s => !skip.has(path.basename(s)) });
  if (fs.existsSync(ROOT + 'tools/qa/node_modules')) fs.symlinkSync(fs.realpathSync(ROOT + 'tools/qa/node_modules'), path.join(copy, 'tools/qa/node_modules'));
  const go = (...a) => spawnSync(process.execPath, a, { cwd: copy, encoding: 'utf8', env: { ...process.env, SWARM_SLOT: 'none', NODE_OPTIONS: '' }, maxBuffer: 64 << 20 }), gate = () => go('tools/qa/gates.mjs', '--units', 'm1', '--own'), own = path.join(copy, units.find(u => u.endsWith('/m1/')), 'test');
  /* in the copy m1's list is cut to one test, skills.mjs (node, seconds): this checks the way to the gate; m1's other tests run in the gate itself */
  const list = path.join(own, 'gate.json'), G = JSON.parse(fs.readFileSync(list, 'utf8')), one = G.tests.filter(t => t.run === 'skills.mjs');
  if (one.length !== 1) throw new Error(`OWN_TEST_EXAMPLE: skills.mjs is ${one.length} times in m1's test/gate.json, expected once. Fix: name another quick node test here`);
  for (const f of [...G.tests.map(t => t.run).filter(f => f !== 'skills.mjs'), ...Object.keys(G.helpers || {})]) fs.rmSync(path.join(own, f)); fs.writeFileSync(list, JSON.stringify({ tests: one }));
  const a = gate(); ok(a.status === 0 && /own tests only\): 1 tests/.test(a.stdout), 'm1\'s own test passes in the copy', (a.stdout + a.stderr).slice(-300));
  fs.appendFileSync(path.join(own, 'skills.mjs'), '\n'); const s = fs.readFileSync(path.join(own, 'skills.mjs'), 'utf8'); fs.writeFileSync(path.join(own, 'skills.mjs'), s.replace(/process\.exit\([^)]*\)/, "(console.log('FAIL planted'), process.exit(1))"));
  const b = gate(); ok(b.status === 1 && /FAIL planted/.test(b.stdout), 'with a planted fault in it the gate fails, and names it', (b.stdout + b.stderr).slice(-300));
  fs.writeFileSync(path.join(own, 'skills.mjs'), s); fs.writeFileSync(path.join(own, 'extra.mjs'), END);
  const c = go('docs/lessons/check.mjs'); ok(c.status === 1 && /FAIL \[OWN_TEST_UNLISTED\] m1 .*extra\.mjs/.test(c.stdout), 'a new test in no list fails check.mjs', c.stdout.slice(-300));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`own tests: ${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0;
