/* Every shared test that takes unit names refuses one it cannot test: node kit/lesson/test/units.test.mjs
   Each is run with zz9, a unit that does not exist, and with c1 and zz9: it must name zz9, say that nothing was tested, and exit 1.
   A test in this folder that reads the command line and is not listed here fails too. No browser is needed: the name is refused first.
   Last line: "units: N passed, M failed". */
import { spawn } from 'node:child_process'; import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url)), ROOT = join(HERE, '../../..');
const TESTS = ['contrast', 'cues', 'exam-stage', 'glyphs', 'layout', 'links', 'pinned', 'progress', 'slips', 'stage-page', 'typed'];
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
/* a test that takes the name runs on for minutes: 20 s is plenty for a refusal, and too short for a pass */
const run = (file, args) => new Promise(res => { let out = ''; const c = spawn(process.execPath, [file, ...args], { cwd: ROOT, timeout: 20000, killSignal: 'SIGTERM' }); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', code => res({ code, out: out.trim() })); });
const told = (r, m) => r.code === 1 && r.out.split('\n').includes(`FAIL ${m}: nothing was tested`) && !/\d+ passed/.test(r.out);
for (const t of TESTS) for (const args of [['zz9'], ['c1', 'zz9']]) { const r = await run(`${HERE}${t}.mjs`, args); ok(told(r, 'zz9 is not in tools/pages.json'), `${t}.mjs ${args.join(' ')}: refused (exit ${r.code}: ${r.out.split('\n').pop().slice(0, 120)})`); }
const others = readdirSync(HERE).filter(f => f.endsWith('.mjs') && !TESTS.includes(f.slice(0, -4)) && !['units.mjs', 'units.test.mjs'].includes(f) && /process\.argv/.test(readFileSync(HERE + f, 'utf8')));
ok(!others.length, `every test here that reads the command line is in this list (not: ${others.join(', ')})`);
/* a registered unit without skills.js: refused where the test needs one; without names it is passed over, as before */
{ const tmp = mkdtempSync(join(tmpdir(), 'units-')); try { mkdirSync(join(tmp, 'tools')); mkdirSync(join(tmp, 'kit/lesson/test'), { recursive: true }); mkdirSync(join(tmp, 'm/a1'), { recursive: true });
  copyFileSync(HERE + 'units.mjs', join(tmp, 'kit/lesson/test/units.mjs')); writeFileSync(join(tmp, 'm/a1/skills.js'), ''); writeFileSync(join(tmp, 'tools/pages.json'), JSON.stringify({ units: [{ unit: 'a1', src: 'm/a1' }, { unit: 'a2', src: 'm/a2' }] }));
  const f = join(tmp, 'kit/lesson/test/t.mjs'); writeFileSync(f, "import { pick } from './units.mjs'; const [s, ...n] = process.argv.slice(2); console.log(pick(n, { skills: s === 'skills' }).map(u => u.unit).join());");
  ok(told(await run(f, ['skills', 'a1', 'a2']), 'a2 has no m/a2/skills.js'), 'a unit without skills.js is refused by a test that needs it');
  for (const [a, want] of [[['skills'], 'a1'], [['any'], 'a1,a2'], [['any', 'a2'], 'a2'], [['skills', 'a1'], 'a1']]) { const r = await run(f, a); ok(r.code === 0 && r.out === want, `pick ${a.join(' ')}: ${want} (${r.out})`); } } finally { rmSync(tmp, { recursive: true, force: true }); } }
console.log(`units: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
