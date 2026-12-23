// Planted defects: each one must make docs/lessons/check.mjs or tools/lane-diff.mjs fail with its code (PR #48 review).
//   node docs/lessons/test/check-planted.mjs        (tools/test.mjs runs it; last line "check-planted: N passed, M failed")
//   --part 2/4   only every fourth case, starting with the second. Each case plants its defect and takes it back, so they don't need each other. Every part
//   works in a copy of its own. The last line then ends in "cases A of B"; tools/test.mjs --jobs adds the parts up and fails when a case is missing.
// Works in a temp copy of the repo (git's tracked and new files, without the voice cache), removed in finally.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..') + '/';
const M1 = 'modules/05-turbomachinery/lessons/m1/';
const at = process.argv.indexOf('--part'), PART = at < 0 ? [1, 1] : /^[1-9]\d*\/[1-9]\d*$/.test(process.argv[at + 1] || '') ? process.argv[at + 1].split('/').map(Number) : [2, 1];
if (PART[0] > PART[1]) { console.error('QA_BAD_ARG: --part needs k/n with k from 1 to n, such as 2/4'); process.exit(2); }
let cases = 0, own = 0; const mine = () => { const yes = cases++ % PART[1] === PART[0] - 1; if (yes) own++; return yes; };   // called once in front of every case
let pass = 0, failN = 0; const t = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); ok ? pass++ : failN++; };
/* a run that is killed never reaches its finally, and each copy is about 180 MB: the name carries the process id, and the next run removes
   the copies whose process has ended (33 of them, 5.6 GB, had piled up by 2026-12-23) */
for (const f of readdirSync(tmpdir())) { const id = /^check-planted-p(\d+)-/.exec(f); if (!id) continue; try { process.kill(+id[1], 0); } catch (e) { if (e.code === 'ESRCH') rmSync(path.join(tmpdir(), f), { recursive: true, force: true }); } }
const tmp = mkdtempSync(path.join(tmpdir(), `check-planted-p${process.pid}-`)), root = tmp + '/repo/';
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
  // hermetic: the clean copy's own problem count (it grows as units land), not a number typed here
  let PROBLEMS = (r.out.match(/\b(\d+) practice problems\b/) || [])[1];
  t(!!PROBLEMS && +PROBLEMS > 0, 'the clean copy reports its practice problems: ' + PROBLEMS);

  /* the full copy has just passed. The defects below are planted in m1, the runtime (7: c1.two), the folders and the id list, and check.mjs runs
     about 40 times, so the other units leave the copy first, with their frozen ids: the time no longer grows with the course.
     The smaller copy must pass clean, or nothing below would prove anything. */
  const KEEP = ['m1', 'c1'], M = 'modules/', dropped = readdirSync(root + M).filter(m => existsSync(root + M + m + '/lessons')).flatMap(m => readdirSync(root + M + m + '/lessons').filter(u => !KEEP.includes(u)).map(u => `${M}${m}/lessons/${u}`));
  for (const d of dropped) rmSync(root + d, { recursive: true });
  edit('tools/pages.json', s => { const j = JSON.parse(s); j.units = j.units.filter(u => !dropped.includes(u.src)); return JSON.stringify(j, null, 2); });   // and leave the course and the review page
  const review = (...a) => { const r = spawnSync(process.execPath, [root + 'tools/build-review.mjs', ...a], { cwd: root, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  if (review().code !== 0) throw new Error('check-planted: the review page of the smaller copy cannot be written: ' + review().out);
  const IDF = 'docs/lessons/skill-ids.json', FULL_IDS = JSON.parse(readFileSync(root + IDF, 'utf8')), gone = new Set(dropped.map(d => d.split('/').pop() + '.'));
  r = check(); const removed = [...r.out.matchAll(/^FAIL \[SKILL_ID_REMOVED\] skills (\S+)/gm)].map(m => m[1]);
  const SMALL_IDS = JSON.stringify({ ...FULL_IDS, ids: FULL_IDS.ids.filter(i => !removed.includes(i)) }, null, 2) + '\n'; writeFileSync(root + IDF, SMALL_IDS);
  if (removed.some(i => !gone.has(i.split('.')[0] + '.'))) throw new Error('check-planted: an id of a kept unit is gone: ' + removed.join(', '));
  r = check(); if (r.code !== 0) throw new Error('check-planted: the smaller copy (' + KEEP.join(', ') + ') does not pass clean:\n' + r.out.slice(-1500));
  PROBLEMS = r.out.match(/\b(\d+) practice problems\b/)[1];

  // 1. a correctness code cannot be waived: NaN in m1.euler's context, with a waiver for it
  if (mine()) {
  edit(M1 + 'skills.js', s => s.replace('A fan like ESN 011’s: tip diameter', 'A fan like ESN 011’s, NaN: tip diameter'));
  setAllow({ ...allow(), SKILL_BROKEN_VALUE: { 'm1.euler': 'planted: trying to waive a broken value' } });
  r = check(); t(r.code === 1 && has(r, 'SKILL_BROKEN_VALUE') && has(r, 'ALLOW_BAD'), '1. SKILL_BROKEN_VALUE still fails with a waiver, and the waiver is ALLOW_BAD');
  }
  for (const code of ['SKILL_VERIFY', 'SKILL_LAST_STEP', 'SKILL_TRAP_COLLIDES', 'SKILL_FIELDS', 'SKILL_STEP_FIELDS', 'SKILL_NO_HINTS', 'SKILL_FORMULA', 'BROKEN_VALUE', 'ASK_TRAP_COLLIDES']) { if (!mine()) continue;
    setAllow({ ...JSON.parse(readFileSync(REPO + M1 + 'check-allow.json', 'utf8')), [code]: { 'm1.euler': 'planted: a correctness code' } });
    r = check(); t(r.code === 1 && has(r, 'ALLOW_BAD') && r.out.includes(`value "${code}"`), `1. ${code} cannot be waived`);
  }
  restore(M1 + 'skills.js', M1 + 'check-allow.json');
  if (mine()) {
  edit(M1 + 'skills.js', s => s + "\n{ const k = window.JetSkills['m1.dh'], g = k.gen; k.gen = (r, o) => ({ ...g(r, o), whole: true }); }\n");
  r = check(); t(r.code === 1 && r.out.split('\n').some(l => l.startsWith('FAIL [SKILL_FIELDS]') && /whole: true/.test(l)), '1. whole: true on an answer that is not whole fails SKILL_FIELDS');
  }
  for (const [at, why] of [['p.steps[0]', /not a whole number/], ['p.steps[p.steps.length - 1]', /put it on the problem/]]) { if (!mine()) continue; restore(M1 + 'skills.js');
    edit(M1 + 'skills.js', s => s + `\n{ const k = window.JetSkills['m1.dh'], g = k.gen; k.gen = (r, o) => { const p = g(r, o); if (p.steps.length > 1) { p.steps[0].v = 4.68; ${at}.whole = true; } return p; }; }\n`);
    r = check(); t(r.code === 1 && r.out.split('\n').some(l => l.startsWith('FAIL [SKILL_STEP_FIELDS]') && why.test(l)), `1. whole: true on ${at === 'p.steps[0]' ? 'a step that is not whole' : 'the last step alone'} fails SKILL_STEP_FIELDS`); }
  restore(M1 + 'skills.js');

  // 2. a board that still asks "?" after the answer, and an answered board that asks
  if (mine()) {
  edit(M1 + 'lesson.js', s => s.replace(/, eqDone: \[\['b2\|β₂\|v'\], \[`q\|\$\{f\(T\.b2, 1\)\}°\|n`\]\]/, ''));
  r = check(); t(r.code === 1 && has(r, 'EQDONE_MISSING'), '2. a question whose board asks "?" without eqDone fails EQDONE_MISSING');
  restore(M1 + 'lesson.js');
  }
  if (mine()) {
  edit(M1 + 'lesson.js', s => s.replace('`q|${f(T.b2, 1)}°|n`', "'q|?|o'"));
  r = check(); t(r.code === 1 && has(r, 'EQDONE_BOARD'), '2. an eqDone that still asks "?" fails EQDONE_BOARD');
  restore(M1 + 'lesson.js');
  }

  if (mine()) {
  edit(M1 + 'lesson.js', s => s.replace('picNarrow: P.cas9n,', 'picNarrow: P.nope,'));
  r = check(); t(r.code === 1 && has(r, 'PIC_NARROW'), '2. a misspelt phone picture fails PIC_NARROW');
  restore(M1 + 'lesson.js');
  }
  if (mine()) {
  edit(M1 + 'lesson.js', s => s.replace('picNarrow: P.cas10n, eq: [[\'b2|β₂|v\'], [\'q|?|o\']]', 'picNarrow: P.cas10n.replace(/β₂\\?/, "β₂ " + LP.f(M.T.b2, 1) + "°"), eq: [[\'b2|β₂|v\'], [\'q|?|o\']]'));
  r = check(); t(r.code === 1 && /phone picture/.test(r.out), '2. a phone picture that shows the answer first fails M1C');
  restore(M1 + 'lesson.js');
  }

  // 2b. a long step with no question: a warning, and never a failure. The lesson's own warnings stay as they are
  const longs = x => x.out.split('\n').filter(l => l.startsWith('warn [STEP_LONG] m1 ')).map(l => +/ step (\d+): /.exec(l)[1]), own = longs(check()), count = x => +(/; (\d+) long steps without a question \(warning\); /.exec(x.out) || [])[1];
  /* n words in a step: words are put in front of its own text, so its sentences, which its picture and board follow, stay */
  const plant = (n, ask) => { edit(M1 + 'lesson.js', s => s + `\n;(() => { const S = window.LESSON.steps, len = b => b.say.trim().split(/\\s+/).length, b = S.find((b, i) => i && ${ask ? '' : '!'}b.ask && len(b) < 55); b.say = 'So '.repeat(${n} - len(b)) + b.say; })();\n`); const x = check(); restore(M1 + 'lesson.js'); return x; };
  r = plant(56, false); t(r.code === 0 && longs(r).length === own.length + 1 && count(r) >= longs(r).length && !/^FAIL/m.test(r.out), `2b. 56 words and no question: warned, and the run still passes (m1 steps ${longs(r)}; before: ${own})`);
  r = plant(55, false); t(r.code === 0 && longs(r).length === own.length, '2b. 55 words and no question: no warning');
  r = plant(90, true); t(r.code === 0 && longs(r).length === own.length, '2b. 90 words with a question: no warning');

  // 3. a symlink in a unit folder (here to the runtime) and in the voice cache
  if (mine()) {
  symlinkSync(root + 'kit/lesson/practice.js', root + M1 + 'extra.js');
  r = check(); t(r.code === 1 && has(r, 'SYMLINK') && r.out.includes('kit/lesson/practice.js'), '3. a symlink in a unit folder fails SYMLINK, naming its target');
  rmSync(root + M1 + 'extra.js');
  }
  if (mine()) {
  symlinkSync(root + M1.replace(/\/$/, ''), root + 'modules/05-turbomachinery/lessons/m7');   // a unit folder that is itself a link
  r = check(); t(r.code === 1 && has(r, 'SYMLINK') && /symlinked unit folder/.test(r.out) && r.out.includes('lessons/m7'), '3. a symlinked unit folder fails SYMLINK (not skipped)');
  rmSync(root + 'modules/05-turbomachinery/lessons/m7');
  }
  if (mine()) {
  symlinkSync(root + 'modules/05-turbomachinery', root + 'modules/06-linked');   // a module folder that is itself a link
  r = check(); t(r.code === 1 && has(r, 'SYMLINK') && /symlinked module folder/.test(r.out) && r.out.includes('modules/06-linked'), '3. a symlinked module folder fails SYMLINK');
  rmSync(root + 'modules/06-linked');
  }
  if (mine()) {
  mkdirSync(root + 'modules/05-turbomachinery/lessons/.m9.old-1'); writeFileSync(root + 'modules/05-turbomachinery/lessons/.m9.old-1/lesson.js', '// left over\n');
  r = check(); t(r.code === 1 && has(r, 'DOT_FOLDER') && r.out.includes('.m9.old-1'), '3. a dot-folder under modules/*/lessons/ fails DOT_FOLDER');
  setAllow({ ...allow(), DOT_FOLDER: { '.m9.old-1': 'planted: trying to waive it' } });
  r = check(); t(r.code === 1 && has(r, 'DOT_FOLDER') && has(r, 'ALLOW_BAD'), '3. DOT_FOLDER cannot be waived');
  restore(M1 + 'check-allow.json'); rmSync(root + 'modules/05-turbomachinery/lessons/.m9.old-1', { recursive: true });
  }
  if (mine()) {
  mkdirSync(root + 'docs/lessons/voice/cache', { recursive: true });
  symlinkSync('/etc/passwd', root + 'docs/lessons/voice/cache/' + 'a'.repeat(24) + '.json');
  r = check(); t(r.code === 1 && has(r, 'SYMLINK'), '3. a symlink in the voice cache fails SYMLINK');
  rmSync(root + 'docs/lessons/voice/cache', { recursive: true, force: true });
  }

  // 3. the player's old folder is an ordinary folder now: a page put back there is checked like any other
  if (mine()) {
  mkdirSync(root + 'docs/lessons/player/old', { recursive: true }); writeFileSync(root + 'docs/lessons/player/old/index.html', '<!DOCTYPE html><a href="nowhere.html">x</a>');
  r = check(); t(r.code === 1 && has(r, 'LINK_UNRESOLVED') && /docs\/lessons\/player\/old/.test(r.out), '3. a page put back in docs/lessons/player is checked: its broken link fails LINK_UNRESOLVED');
  rmSync(root + 'docs/lessons/player', { recursive: true, force: true });
  }

  // 4. a waiver that matches no failure
  if (mine()) {
  setAllow({ ...allow(), 'M1C-12': { ...allow()['M1C-12'], 'm1.euler': 'planted: m1.euler has no banned word' } });
  r = check(); t(r.code === 1 && has(r, 'ALLOW_STALE') && r.out.includes('M1C-12: m1.euler'), '4. a stale waiver fails ALLOW_STALE');
  restore(M1 + 'check-allow.json');
  r = check(); t(r.code === 0 && !has(r, 'ALLOW_STALE') && /8 waived/.test(r.out), "4. m1's 8 waivers all still match");
  }

  // 5. --freeze-ids writes nothing on a failing run, and writes exactly the new id on a clean one. Hermetic: the temp
  //    copy first freezes every id registered now (units waiting for the conductor's freeze, e.g. a pilot's 4-5 ids,
  //    would otherwise be frozen too), then m1.dh alone is taken out and must come back alone.
  const IDS = 'docs/lessons/skill-ids.json', CHECK = 'docs/lessons/check.mjs';
  const ids = () => JSON.parse(readFileSync(root + IDS, 'utf8')).ids;
  const freezeCase = () => {
    writeFileSync(root + IDS, SMALL_IDS);
    let b = check('--freeze-ids'); const base = ids();
    const baseOk = b.code === 0 && /^froze \d+ new skill ids?\b/m.test(b.out) && base.includes('m1.dh');
    edit(IDS, s => { const j = JSON.parse(s); j.ids = j.ids.filter(x => x !== 'm1.dh'); return JSON.stringify(j, null, 2) + '\n'; });
    const before = readFileSync(root + IDS, 'utf8');
    setAllow({ ...allow(), 'M1C-12': { ...allow()['M1C-12'], 'm1.euler': 'planted: a failure for this run' } });
    let r = check('--freeze-ids'); const failing = r.code === 1 && readFileSync(root + IDS, 'utf8') === before && /not frozen: \d+ failure/.test(r.out);
    restore(M1 + 'check-allow.json');
    r = check('--freeze-ids'); const after = ids();
    const clean = r.code === 0 && /^froze 1 new skill id: m1\.dh$/m.test(r.out) && after.length === base.length && base.every(x => after.includes(x));
    writeFileSync(root + IDS, SMALL_IDS);
    return { baseOk, failing, clean, out: r.out.trim().split('\n').pop() };
  };
  if (mine()) {
  const fz = freezeCase();
  t(fz.baseOk, '5. baseline: --freeze-ids freezes every id registered in the copy');
  t(fz.failing, '5. --freeze-ids on a failing run leaves skill-ids.json alone');
  t(fz.clean, '5. --freeze-ids on a clean run freezes exactly the new id: ' + fz.out);
  }
  // the case catches a broken freeze: each planted break in check.mjs must make case 5 fail
  const goodCheck = readFileSync(root + CHECK, 'utf8');
  for (const [what, from, to] of [
    ['writes nothing', "writeFileSync(root + IDS_FILE, JSON.stringify(frozen, null, 2) + '\\n');", ''],
    ['writes on a failing run', "if (fails) { console.log(`not frozen:", "if (false) { console.log(`not frozen:"],
    ['freezes every id, frozen or not', 'const fresh = Object.keys(idFile).filter(id => !frozen.ids.includes(id));', 'const fresh = Object.keys(idFile);'],
  ]) { if (!mine()) continue;
    const n = goodCheck.split(from).length - 1;
    if (n !== 1) { t(false, `5. planted break "${what}": its anchor is in check.mjs ${n} times, not once (update this test)`); continue; }
    writeFileSync(root + CHECK, goodCheck.replace(from, to));
    const fz = freezeCase();
    t(!(fz.baseOk && fz.failing && fz.clean), `5. a freeze that ${what} fails case 5`);
  }
  writeFileSync(root + CHECK, goodCheck);

  // 6. a type of problem with only easy problems (f1's round-1 Blocker): every m1.dh problem marked easy fails SKILL_TYPE_ALL_EASY, and cannot be waived
  if (mine()) {
  edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].gen = (r, o) => Object.assign(g0(r, o), { easy: true }); }$1"));
  r = check(); t(r.code === 1 && has(r, 'SKILL_TYPE_ALL_EASY') && /m1\.dh/.test(r.out.split('\n').find(l => l.startsWith('FAIL [SKILL_TYPE_ALL_EASY]')) || ''), '6. a type with only easy problems fails SKILL_TYPE_ALL_EASY, naming the skill');
  setAllow({ ...allow(), SKILL_TYPE_ALL_EASY: { 'm1.dh': 'planted: trying to waive an unmasterable skill' } });
  r = check(); t(r.code === 1 && has(r, 'SKILL_TYPE_ALL_EASY') && has(r, 'ALLOW_BAD'), '6. SKILL_TYPE_ALL_EASY cannot be waived');
  restore(M1 + 'skills.js', M1 + 'check-allow.json');
  }
  if (mine()) {
  edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; let n = 0; S['m1.dh'].gen = (r, o) => { const p = g0(r, o); if (n++ % 2) p.easy = true; return p; }; }$1"));
  r = check(); t(!has(r, 'SKILL_TYPE_ALL_EASY') && r.out.includes(` ${PROBLEMS} practice problems`), '6. easy problems are fine while every type keeps one that is not easy (every other m1.dh problem easy)');
  restore(M1 + 'skills.js');
  }
  // the check counts types as the runtime does (practice.js mustKinds): problems made with { solo: true }, never kind 'one'
  if (mine()) {
  edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].gen = (r, o) => { const p = g0(r, o); if (o && o.solo) p.easy = true; return p; }; }$1"));
  r = check(); t(r.code === 1 && has(r, 'SKILL_TYPE_ALL_EASY'), '6. a type whose on-your-own (solo) problems are all easy fails SKILL_TYPE_ALL_EASY');
  restore(M1 + 'skills.js');
  }
  if (mine()) {
  edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].oneMethod = true; S['m1.dh'].gen = (r, o) => Object.assign(g0(r, o), { easy: true }); }$1"));
  r = check(); t(!has(r, 'SKILL_TYPE_ALL_EASY'), "6. kind 'one' (a oneMethod skill) is not a type the runtime requires, so all-easy 'one' problems pass");
  restore(M1 + 'skills.js');
  }

  // 7. a variant that never comes up: a clash redraw that always puts its variant back (c1.two served one engine type only)
  const RT = 'kit/lesson/skills-runtime.js';
  if (mine()) {
  edit(RT, s => s.replace('if (v && n < 149 && !(o && o.first))', 'if (v)'));
  r = check(); t(r.code === 1 && has(r, 'SKILL_VARIANT_UNSEEN') && /c1\.two/.test(r.out), '7. a variant that never comes up fails SKILL_VARIANT_UNSEEN, naming the skill');
  restore(RT);
  }
  // the learner's path: the worked and first guided items put variant 0 back on the bag, so practice shows nothing else for a long time
  if (mine()) {
  edit(RT, s => s.replace('if (v && n < 149 && !(o && o.first))', 'if (v && n < 149)'));
  r = check(); t(r.code === 1 && has(r, 'SKILL_VARIANT_UNSEEN') && /after the worked and first guided items/.test(r.out) && /c1\.two/.test(r.out), '7. variants held back after the worked and first guided items fail SKILL_VARIANT_UNSEEN');
  restore(RT);
  }

  // 8. each lesson's entry for the review page, and the page's lists written from them: missing, doubled or wrong always fails,
  //    here and in the build's own check, which never writes the page from an entry that is wrong
  const RP = 'docs/lessons/review/index.html', EN = M1 + 'review.json', page8 = readFileSync(root + RP, 'utf8'), en8 = readFileSync(root + EN, 'utf8'), REG = 'tools/pages.json', reg8 = readFileSync(root + REG, 'utf8');
  const shape8 = (what, says, e) => { writeFileSync(root + EN, typeof e === 'string' ? e : JSON.stringify(e)); const b = review('--check'), w = review(), same = readFileSync(root + RP, 'utf8') === page8; writeFileSync(root + EN, en8); t(b.code === 1 && says.test(b.out) && w.code === 1 && same, `8. ${what} fails the build and its check, and the page stays as it was`); };
  const case8 = (what, code, says, plant, also) => {
    plant(); const r = check(), b = review('--check'), planted = readFileSync(root + RP, 'utf8'), w = code === 'REVIEW_ENTRY' ? review() : null;
    t(r.code === 1 && has(r, code) && (!also || has(r, also)) && says.test(r.out) && b.code === 1 && says.test(b.out) && (!w || (w.code === 1 && readFileSync(root + RP, 'utf8') === planted)), `8. ${what} fails ${code}${also ? ' and ' + also : ''} and the build's check`);
    writeFileSync(root + EN, en8); writeFileSync(root + RP, page8); writeFileSync(root + REG, reg8);
  };
  const entry8 = e => () => writeFileSync(root + EN, typeof e === 'string' ? e : JSON.stringify(e)), line8 = (from, to) => () => edit(RP, s => { if (s.split(from).length !== 2) throw new Error('check-planted: not once on the review page: ' + from); return s.replace(from, () => to); });
  case8('a lesson with no entry', 'REVIEW_ENTRY', /m1\/review\.json.*there is none/, () => rmSync(root + EN));
  /* the shape of an entry is read by one function for the build and for check.mjs: each fault on the build (0.1 s), then all of them in one check.mjs run */
  shape8('an entry that is not JSON', /not JSON/, '{ load: skills }');
  shape8('an entry with no skills file', /does not start with/, { load: ['calc.js'] });
  shape8('an entry with a file twice', /is named twice/, { load: ['skills.js'], then: ['calc.js', 'calc.js'] });
  shape8('an entry with a file that is not there', /is not there/, { load: ['skills.js', 'nope.js'] });
  shape8("an entry with another lesson's file", /is not the name of a script/, { load: ['skills.js', '../../../03-cycle-and-performance/lessons/c1/skills.js'] });
  shape8('an entry with a misspelt key', /is not a key/, { load: ['skills.js'], than: ['calc.js'] });
  entry8({ load: ['calc.js', 'calc.js', 'nope.js', '../c1/skills.js'] })(); r = check(); t(['does not start with', 'is named twice', 'is not there', 'is not the name of a script'].every(x => r.out.split('\n').some(l => l.startsWith('FAIL [REVIEW_ENTRY] m1') && l.includes(x))), '8. check.mjs names each of these faults (REVIEW_ENTRY)'); writeFileSync(root + EN, en8);
  case8('an entry changed, the page not written again', 'REVIEW_STALE', /is not what|not what the lessons/, entry8({ load: ['skills.js'] }));
  case8("a lesson's skills gone from the page", 'REVIEW_STALE', /is not what|not what the lessons/, line8(`'${M1}skills.js'`, `'${M1}calc.js'`), 'REVIEW_SKILLS_MISSING');
  case8("a lesson's skills twice on the page", 'REVIEW_STALE', /is not what|not what the lessons/, line8(`'${M1}skills.js'`, `'${M1}skills.js',\n  '${M1}skills.js'`));
  case8("a link to another lesson's page", 'REVIEW_STALE', /is not what|not what the lessons/, line8("m1: JetLessonPaths.href('modules/05-turbomachinery/units/m1.html", "m1: JetLessonPaths.href('modules/03-cycle-and-performance/units/c1.html"));
  case8("the page's marker line gone", 'REVIEW_STALE', /must hold, once each/, line8('<!-- /links -->', ''));
  case8('a lesson registered, the page not written again', 'REVIEW_STALE', /is not what|not what the lessons/, () => { edit(RP, s => s.replace(/  '[^']*\/c1\/skills\.js',\n/, '').replace(/  c1: [^\n]*\n/, '')); });
  { // a lesson that is not published: its branch leaves the page alone, but its entry is checked all the same
    edit(REG, s => { const j = JSON.parse(s); j.units = j.units.filter(u => u.unit !== 'm1'); return JSON.stringify(j, null, 2); }); review();
    const r = check(), out = !readFileSync(root + RP, 'utf8').includes('/m1/skills.js'); rmSync(root + EN); const r2 = check(), b2 = review('--check'); writeFileSync(root + EN, en8); writeFileSync(root + RP, page8); writeFileSync(root + REG, reg8);
    t(r.code === 0 && out && /^note: not on the review page until published .*: m1$/m.test(r.out), '8. a lesson not published yet is not on the review page, and check.mjs says so');
    t(r2.code === 1 && has(r2, 'REVIEW_ENTRY') && b2.code === 1, '8. a lesson not published yet with no entry fails REVIEW_ENTRY');
  }
  setAllow({ ...allow(), REVIEW_ENTRY: { 'm1.euler': 'planted: trying to waive a missing entry' } }); rmSync(root + EN);
  r = check(); t(r.code === 1 && has(r, 'REVIEW_ENTRY') && has(r, 'ALLOW_BAD'), '8. REVIEW_ENTRY cannot be waived');
  restore(M1 + 'check-allow.json', EN); r = check(); t(r.code === 0 && review('--check').code === 0, '8. put back, all is clean: ' + r.out.trim().split('\n').pop());

  // 9. lost text: a sentence in a field that no page script reads (f2 once wrote its method lines before the practice page knew them)
  const lost = () => r.out.split('\n').filter(l => l.startsWith('FAIL [LOST_TEXT]')), PLAYER = 'kit/lesson/player.js';
  const names = (...w) => w.every(x => lost().some(l => l.includes(x)));
  if (mine()) {
    edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].gen = (r, o) => Object.assign(g0(r, o), { methodAside: 'Take the two speeds one at a time.' }); }$1"));
    r = check(); t(r.code === 1 && lost().length === 1 && /m1\.dh .*a problem: nothing reads "methodAside"/.test(lost()[0]), '9. a sentence in a field of a problem that nothing reads fails LOST_TEXT once, naming the skill and the field');
    restore(M1 + 'skills.js');
  }
  if (mine()) {
    edit(M1 + 'lesson.js', s => s + "\nwindow.LESSON.steps[2].aside = 'Look at the tip of the blade first.'; window.LESSON.steps.find(s => s.ask).ask.nudge = ['Start with the speed you know.'];\n");
    r = check(); t(r.code === 1 && lost().length === 2 && /m1 step 3 .*"aside"/.test(lost()[0] + lost()[1]) && /its question: nothing reads "nudge"/.test(lost()[0] + lost()[1]), '9. the same for a step and for a list in its question');
    edit(PLAYER, s => s + "\n/* a step's b.aside and ask.nudge */ // a.nudge\nwindow.planted = b => { b.aside = 1; b.nudge = 2; };\n");
    r = check(); t(lost().length === 2, '9. naming the field in a comment, or writing it, is not reading it');
    restore(PLAYER); edit(PLAYER, s => s + "\nwindow.planted = ({ nudge }, b) => b?.aside + nudge;\n");
    r = check(); t(!lost().length, '9. once a page script reads the fields, nothing fails');
    restore(PLAYER, M1 + 'lesson.js');
  }
  // deeper texts, a style of the same name, and a field that only the lesson's own files touch
  if (mine()) {
    edit(M1 + 'lesson.js', s => s + "\nObject.assign(window.LESSON.steps[2], { card: { ...window.LESSON.steps[2].card, footnote: 'Only true at the tip of the blade.' }, lede: 'Here the blade meets the air.', rows9: [{ remark: 'The second row is the stator.' }] });\n");
    edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].gen = (r, o) => { const q = Object.assign(g0(r, o), { judge9: { because: 'The speed is too high for air.' }, underPic: 'The picture shows one blade.' }); return q.underPic ? q : null; }; }$1"));
    edit(M1 + 'index.html', s => s.replace('</head>', '<style>.lede{color:inherit}</style></head>'));
    r = check(); t(r.code === 1 && lost().length === 5 && names('the step, card: nothing reads "footnote"', 'the step, rows9: nothing reads "remark"', 'a problem, judge9: nothing reads "because"'), `9. a sentence inside an object or a list of objects fails too (${lost().length})`);
    t(names('the step: nothing reads "lede"'), '9. a style .lede{} is no reader of the field lede'); t(names('a problem: nothing reads "underPic"'), '9. skills.js reading its own field shows it to nobody');
    writeFileSync(root + M1 + 'planted.js', 'window.planted = (Q, s) => Q.underPic + Q.judge9.because + s.lede + s.card.footnote + s.rows9[0].remark;'); edit(M1 + 'index.html', s => s.replace('</head>', '<script src="planted.js"></script></head>'));
    r = check(); t(!lost().length, `9. a script of the lesson that the page loads is a reader (${lost().length})`);
    rmSync(root + M1 + 'planted.js'); restore(M1 + 'lesson.js', M1 + 'skills.js', M1 + 'index.html');
  }
  // a selector or a class in a script names a style, not a field: player.js has '.caption', practice.js has '.start'
  if (mine()) {
    edit(M1 + 'lesson.js', s => s + "\nwindow.LESSON.steps[2].caption = 'The blade turns the air here.';\n"); edit(PLAYER, s => s + "\nwindow.planted = el => [el.querySelector('.caption'), el.querySelector(':scope > .planted9'), '.planted9{color:red}'];\n");
    edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\n{ const g0 = S['m1.dh'].gen; S['m1.dh'].gen = (r, o) => Object.assign(g0(r, o), { planted9: 'Start with the speed you know.' }); }$1"));
    r = check(); t(r.code === 1 && lost().length === 2 && names('the step: nothing reads "caption"', 'a problem: nothing reads "planted9"'), `9. a selector or a class of that name in a script is no reader (${lost().length})`);
    restore(PLAYER, M1 + 'lesson.js', M1 + 'skills.js');
  }
  // a skill's own stage() draws the problem's picture: what it reads is seen, but only for that skill
  if (mine()) {
    edit(M1 + 'skills.js', s => s.replace(/(\n\s*K\.add\(S\);)/, "\nfor (const id of ['m1.dh', 'm1.euler']) { const g0 = S[id].gen; S[id].gen = (r, o) => Object.assign(g0(r, o), { sketch9: 'The picture shows one blade.' }); }\nS['m1.dh'].stage = Q => '<svg><text>' + Q.sketch9 + '</text></svg>';$1"));
    r = check(); t(r.code === 1 && lost().length === 1 && /m1\.euler .*nothing reads "sketch9"/.test(lost()[0]), `9. a sentence that the skill's own stage() draws passes, and only there (${lost().length})`);
    restore(M1 + 'skills.js');
  }

  // 2 and 3: lane-diff in a real git repo: a lane's own waiver, and symlinks, fail
  if (mine()) {
  const g = tmp + '/git/', git = (...a) => execFileSync('git', a, { cwd: g, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  mkdirSync(g + 'tools', { recursive: true }); cpSync(REPO + 'tools/lane-diff.mjs', g + 'tools/lane-diff.mjs');
  mkdirSync(g + M1, { recursive: true }); writeFileSync(g + M1 + 'lesson.js', '1\n'); writeFileSync(g + M1 + 'check-allow.json', '{}\n');
  git('init', '-q', '-b', 'main'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '-A'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'base');
  git('checkout', '-qb', 'lane');
  writeFileSync(g + M1 + 'lesson.js', '2\n');
  writeFileSync(g + M1 + 'check-allow.json', '{"SKILL_FIELDS":{"m1.x":"my own waiver"}}\n');
  symlinkSync('../../../../kit/lesson/practice.js', g + M1 + 'practice.js');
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
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(`check-planted: ${pass} passed, ${failN} failed${PART[1] > 1 ? ` · part ${PART.join('/')}, cases ${own} of ${cases}` : ''}`);
process.exitCode = failN ? 1 : 0;
