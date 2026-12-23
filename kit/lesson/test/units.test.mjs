/* Every shared test that takes unit names refuses one it cannot test: node kit/lesson/test/units.test.mjs
   Each is run with zz9, a unit that does not exist, and with c1 and zz9: it must name zz9, say that nothing was tested, and exit 1.
   Every test in this folder is run; pics.test.mjs takes no arguments, and fails here if it starts to read them. No browser is needed: the name is refused first.
   Also: the parts of stage-page.mjs. The gate starts each of them once, and a part nobody knows is refused.
   Last line: "units: N passed, M failed". */
import { spawn } from 'node:child_process'; import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url)), ROOT = join(HERE, '../../..');
const TESTS = readdirSync(HERE).filter(f => f.endsWith('.mjs') && !['units.mjs', 'units.test.mjs', 'pics.test.mjs'].includes(f)).map(f => f.slice(0, -4)).sort();   // every test of the folder, so that a new one is not forgotten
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
/* links.mjs on a unit that is built but not in the course (kit/course/course.js), named and not named */
{ const tmp = mkdtempSync(join(tmpdir(), 'units-')); try { for (const d of ['tools/qa', 'kit/lesson/test', 'kit/course', 'kit/story']) mkdirSync(join(tmp, d), { recursive: true });
  for (const f of ['kit/lesson/test/units.mjs', 'kit/lesson/test/links.mjs', 'kit/course/course.js', 'kit/course/concepts.js', 'kit/story/story.js']) copyFileSync(join(ROOT, f), join(tmp, f)); symlinkSync(join(ROOT, 'tools/qa/node_modules'), join(tmp, 'tools/qa/node_modules'));
  writeFileSync(join(tmp, 'tools/pages.json'), JSON.stringify({ units: [{ unit: 'zz8', src: 'm/zz8', out: 'm/zz8.html' }] }));
  for (const a of [['zz8'], []]) { const r = await run(join(tmp, 'kit/lesson/test/links.mjs'), a); ok(r.code === 1 && r.out === 'FAIL zz8 is not in kit/course/course.js: register it first', `links.mjs ${a.join(' ') || 'without names'}: a unit that is not in the course is named (${r.out.slice(0, 160)})`); } } finally { rmSync(tmp, { recursive: true, force: true }); } }
/* stage-page.mjs in parts: the names it uses are the names the gate starts, and no other name runs nothing in silence */
{ const { STAGE_PARTS } = await import('./units.mjs'), { run: gate } = await import('../../../tools/qa/lessons.mjs'), used = [...new Set([...readFileSync(HERE + 'stage-page.mjs', 'utf8').matchAll(/^ {2}await part\('([^']+)'/gm)].map(m => m[1]))], collect = [];
  ok(JSON.stringify([...used].sort()) === JSON.stringify([...STAGE_PARTS].sort()), `stage-page.mjs has exactly the parts in STAGE_PARTS (${used} · ${STAGE_PARTS})`);
  await gate({ unit: 'c1', viewport: '390', collect }); const got = collect.filter(e => e.file.endsWith('/stage-page.mjs')).map(e => e.args.join(' ')); ok(JSON.stringify(got) === JSON.stringify(STAGE_PARTS.map(p => `c1 --part ${p}`)), `the gate starts every part of stage-page.mjs once (${got.join(', ')})`);
  for (const a of [['c1', '--part', 'zz9'], ['c1', '--part'], ['--part', 'zz9', 'c1']]) { const r = await run(HERE + 'stage-page.mjs', a); ok(r.code === 1 && /^FAIL no part named .*: nothing was tested/.test(r.out) && !/\d+ passed/.test(r.out), `stage-page.mjs ${a.join(' ')}: refused (${r.out.slice(0, 120)})`); } }
console.log(`units: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
