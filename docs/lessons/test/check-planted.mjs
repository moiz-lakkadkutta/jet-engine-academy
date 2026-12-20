// Planted defects: each one must make docs/lessons/check.mjs or tools/lane-diff.mjs fail with its code (PR #48 review).
//   node docs/lessons/test/check-planted.mjs        (tools/test.mjs runs it; last line "check-planted: N passed, M failed")
// Works in a temp copy of the repo (git's tracked and new files, without the voice cache), removed in finally.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..') + '/';
const M1 = 'modules/05-turbomachinery/lessons/m1/';
let pass = 0, failN = 0; const t = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); ok ? pass++ : failN++; };
const tmp = mkdtempSync(path.join(tmpdir(), 'check-planted-')), root = tmp + '/repo/';
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\0').filter(f => f && !f.startsWith('docs/lessons/voice/cache/') && existsSync(REPO + f));
const check = (...args) => { const r = spawnSync(process.execPath, [root + 'docs/lessons/check.mjs', ...args], { cwd: root, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const has = (r, code) => r.out.split('\n').some(l => l.startsWith(`FAIL [${code}]`));
const edit = (f, fn) => writeFileSync(root + f, fn(readFileSync(root + f, 'utf8')));
const restore = (...fs) => fs.forEach(f => cpSync(REPO + f, root + f));
const allow = () => JSON.parse(readFileSync(root + M1 + 'check-allow.json', 'utf8'));
const setAllow = a => writeFileSync(root + M1 + 'check-allow.json', JSON.stringify(a, null, 2));
try {
  for (const f of files) { mkdirSync(path.dirname(root + f), { recursive: true }); cpSync(REPO + f, root + f); }
  let r = check(); t(r.code === 0, 'the clean copy passes: ' + r.out.trim().split('\n').pop());

  // 1. a correctness code cannot be waived: NaN in m1.euler's context, with a waiver for it
  edit(M1 + 'skills.js', s => s.replace('A fan like ESN 011’s: tip diameter', 'A fan like ESN 011’s, NaN: tip diameter'));
  setAllow({ ...allow(), SKILL_BROKEN_VALUE: { 'm1.euler': 'planted: trying to waive a broken value' } });
  r = check(); t(r.code === 1 && has(r, 'SKILL_BROKEN_VALUE') && has(r, 'ALLOW_BAD'), '1. SKILL_BROKEN_VALUE still fails with a waiver, and the waiver is ALLOW_BAD');
  for (const code of ['SKILL_VERIFY', 'SKILL_LAST_STEP', 'SKILL_TRAP_COLLIDES', 'SKILL_FIELDS', 'SKILL_STEP_FIELDS', 'SKILL_NO_HINTS', 'SKILL_FORMULA', 'BROKEN_VALUE', 'ASK_TRAP_COLLIDES']) {
    setAllow({ ...JSON.parse(readFileSync(REPO + M1 + 'check-allow.json', 'utf8')), [code]: { 'm1.euler': 'planted: a correctness code' } });
    r = check(); t(r.code === 1 && has(r, 'ALLOW_BAD') && r.out.includes(`value "${code}"`), `1. ${code} cannot be waived`);
  }
  restore(M1 + 'skills.js', M1 + 'check-allow.json');

  // 3. a symlink in a unit folder (here to the runtime) and in the voice cache
  symlinkSync(root + 'docs/lessons/player/practice.js', root + M1 + 'extra.js');
  r = check(); t(r.code === 1 && has(r, 'SYMLINK') && r.out.includes('docs/lessons/player/practice.js'), '3. a symlink in a unit folder fails SYMLINK, naming its target');
  rmSync(root + M1 + 'extra.js');
  symlinkSync(root + M1.replace(/\/$/, ''), root + 'modules/05-turbomachinery/lessons/m7');   // a unit folder that is itself a link
  r = check(); t(r.code === 1 && has(r, 'SYMLINK') && /symlinked unit folder/.test(r.out) && r.out.includes('lessons/m7'), '3. a symlinked unit folder fails SYMLINK (not skipped)');
  rmSync(root + 'modules/05-turbomachinery/lessons/m7');
  mkdirSync(root + 'docs/lessons/voice/cache', { recursive: true });
  symlinkSync('/etc/passwd', root + 'docs/lessons/voice/cache/' + 'a'.repeat(24) + '.json');
  r = check(); t(r.code === 1 && has(r, 'SYMLINK'), '3. a symlink in the voice cache fails SYMLINK');
  rmSync(root + 'docs/lessons/voice/cache', { recursive: true, force: true });

  // 4. a waiver that matches no failure
  setAllow({ ...allow(), 'M1C-12': { ...allow()['M1C-12'], 'm1.euler': 'planted: m1.euler has no banned word' } });
  r = check(); t(r.code === 1 && has(r, 'ALLOW_STALE') && r.out.includes('M1C-12: m1.euler'), '4. a stale waiver fails ALLOW_STALE');
  restore(M1 + 'check-allow.json');
  r = check(); t(r.code === 0 && !has(r, 'ALLOW_STALE') && /8 waived/.test(r.out), "4. m1's 8 waivers all still match");

  // 5. --freeze-ids writes nothing on a failing run, and writes on a clean one
  const IDS = 'docs/lessons/skill-ids.json';
  edit(IDS, s => s.replace(/\s*"m1\.dh",/, ''));
  const before = readFileSync(root + IDS, 'utf8');
  setAllow({ ...allow(), 'M1C-12': { ...allow()['M1C-12'], 'm1.euler': 'planted: a failure for this run' } });
  r = check('--freeze-ids'); t(r.code === 1 && readFileSync(root + IDS, 'utf8') === before && /not frozen: \d+ failure/.test(r.out), '5. --freeze-ids on a failing run leaves skill-ids.json alone');
  restore(M1 + 'check-allow.json');
  r = check('--freeze-ids'); t(r.code === 0 && /"m1\.dh"/.test(readFileSync(root + IDS, 'utf8')) && /froze 1 new skill id: m1\.dh/.test(r.out), '5. --freeze-ids on a clean run freezes the new id');
  restore(IDS);

  // 2 and 3: lane-diff in a real git repo: a lane's own waiver, and symlinks, fail
  const g = tmp + '/git/', git = (...a) => execFileSync('git', a, { cwd: g, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  mkdirSync(g + 'tools', { recursive: true }); cpSync(REPO + 'tools/lane-diff.mjs', g + 'tools/lane-diff.mjs');
  mkdirSync(g + M1, { recursive: true }); writeFileSync(g + M1 + 'lesson.js', '1\n'); writeFileSync(g + M1 + 'check-allow.json', '{}\n');
  git('init', '-q', '-b', 'main'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '-A'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'base');
  git('checkout', '-qb', 'lane');
  writeFileSync(g + M1 + 'lesson.js', '2\n');
  writeFileSync(g + M1 + 'check-allow.json', '{"SKILL_FIELDS":{"m1.x":"my own waiver"}}\n');
  symlinkSync('../../../../docs/lessons/player/practice.js', g + M1 + 'practice.js');
  mkdirSync(g + 'docs/lessons/voice/cache', { recursive: true }); symlinkSync('/etc/passwd', g + 'docs/lessons/voice/cache/' + 'b'.repeat(24) + '.json');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '-A');
  git('update-index', '--add', '--cacheinfo', `160000,${'a'.repeat(40)},${M1}vendor`);   // a submodule entry (gitlink)
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'lane');
  const ld = spawnSync(process.execPath, [g + 'tools/lane-diff.mjs', '--base', 'main', '--unit', 'm1'], { cwd: g, encoding: 'utf8' });
  t(ld.status === 1 && /FAIL \[LANE_WAIVER\] M .*check-allow\.json/.test(ld.stdout), '2. lane-diff: the lane\'s own check-allow.json fails LANE_WAIVER');
  t(/FAIL \[LANE_SYMLINK\] A .*m1\/practice\.js/.test(ld.stdout) && /FAIL \[LANE_SYMLINK\] A .*voice\/cache\//.test(ld.stdout), '3. lane-diff: symlinks in the unit folder and the voice cache fail LANE_SYMLINK');
  t(/FAIL \[LANE_GITLINK\] A .*m1\/vendor/.test(ld.stdout), '3. lane-diff: a gitlink (submodule) in the unit folder fails LANE_GITLINK');
  t(/^lane-diff: 1 passed, 4 failed$/m.test(ld.stdout) && !/FAIL .*m1\/lesson\.js/.test(ld.stdout), '2. lane-diff: the lesson change itself passes (' + ld.stdout.trim().split('\n').pop() + ')');
  const ldc = spawnSync(process.execPath, [g + 'tools/lane-diff.mjs', '--base', 'main', '--unit', 'm1', '--conductor'], { cwd: g, encoding: 'utf8' });
  t(ldc.status === 0 && /exempt  \[LANE_WAIVER\]/.test(ldc.stdout), '2. lane-diff --conductor: the waiver is exempt');
} finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(`check-planted: ${pass} passed, ${failN} failed`);
process.exitCode = failN ? 1 : 0;
