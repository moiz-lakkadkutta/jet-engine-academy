/* QA tier-1 "lessons" job and the U-lane gate command (plan finish-2026-12-20, lane P1a-gate):
     node tools/qa/qa.mjs lessons --unit <id|all> [--viewport 390|1280]
   Finds units by the same glob as docs/lessons/check.mjs (kit/lesson/paths.mjs: modules/NN/lessons/<unit>/, and the old
   docs/lessons/<area>/<unit>/), so a new unit is checked without registering it. For the unit(s) it runs:
     1. node docs/lessons/check.mjs            every unit's lessons, links, skills and the M1C classes (node)
     2. <unit>/test/svg-golden.mjs             the unit's recorded drawings, when it has them (node)
     3. kit/lesson/test/cues.mjs        the player's picture-cue contract in Chromium (browser)
     3b. kit/lesson/test/unfinished.mjs        a formula that is right but not simplified gets a free note (browser)
     3c. kit/lesson/test/whole.mjs             an answer that is a whole number (whole: true) (browser)
     3d. kit/lesson/test/rules.mjs             the owner's six rules: limits, Watch's worked solution, the kept problem, 20.089, 2 figures, old skills (browser)
     4. <unit>/test/unit-page.mjs              the unit page in Chromium (browser; required for units under modules/)
     4b. every other test in <unit>/test/      as the unit's test/gate.json lists them, with their options (lib/own-tests.mjs);
                                               check.mjs fails on a test that is in no list
     5. kit/lesson/test/stage-page.mjs  the built unit page, modules/NN/units/<unit>.html (kit/DESIGN.md §13), for
                                               each unit with an entry in tools/pages.json "units" (browser). Four jobs, one for each of
                                               its parts (--part), so that gates.mjs can run them side by side
     5b. kit/lesson/test/words.mjs      the words in Practise: how many problems are left, a place to stop, figures to keep, the right choice marked (browser)
     5c. kit/lesson/test/small.mjs      small windows: the picture's figures all there, the reply read before Continue, nothing under a pinned row (browser)
     6. kit/lesson/test/progress.mjs    stored progress for each built unit: the unit pages, the review page and the
                                               hub share one store (JetCourse.skills) (browser)
     7. kit/lesson/test/glyphs.mjs      a letter with a mark above it (ṁ) on each built unit page: the mark stands over
                                               its letter, and the font list names the text face second (browser)
     8. kit/lesson/test/pinned.mjs      each built unit's problems open with the question clear of the answer row at the foot (browser)
     9. kit/lesson/test/links.mjs       each built unit's Review: a missed skill links to the lesson that teaches it (browser)
    10. kit/lesson/test/contrast.mjs    the small text on each built unit page, in the light and the dark theme (browser)
    11. kit/lesson/test/keyboard.mjs    typing with a phone's keyboard open: the box, Check and the symbol keys in view together (browser)
    12. kit/lesson/test/marks.mjs       the circles for problem types and the rings for skills show what JetPractice counts (browser)
    13. kit/lesson/test/caption.mjs     the Watch's caption box shows its whole text, at rest or opened, and never moves the picture (browser)
    14. kit/lesson/test/visible.mjs     what a learner must see and reach: focus, reasons, calculator, sense check, long questions (browser)
    15. kit/lesson/test/home.mjs        the unit's home: a row for every part, Exam depth too, and times that agree with the parts (browser)
    15b. kit/lesson/test/voice-note.mjs  what the Watch says about the voice: nothing without a recording, the truth when one fails (browser)
    15c. kit/lesson/test/find-reply.mjs  a lesson whose Watch asks before it tells (find: in lesson.js): after the last answer the whole reply is on the screen (browser)
    15c. kit/lesson/test/reply-quiet.mjs  one voice in a lesson: beside a recording, replies and Explain again are text only (browser)
    15d. kit/lesson/test/again.mjs      "Explain again" keeps the longer explanation back until the question is answered, on every step (browser)
    16. kit/lesson/test/swipe.mjs       a real finger on a phone: a swipe on the sheet's text raises it, then scrolls, then lowers it (browser)
    17. kit/lesson/test/module-link.mjs  chapters 06 and 09 opened by the course's link to a concept: the concept, then its lesson's card (browser)
   then lists the steps that are still manual. Browser jobs retry once; a second failure prints the log path and the
   artefact folder (QA_ARTIFACTS: a test may write its trace and screenshots there). The viewport reaches the browser
   tests as QA_VIEWPORT (390 → 390×844, 1280 → 1280×800): the unit page runs at that size, and cues.mjs opens every page at
   it except the checks that name their own size (the 390 and 1280 layout checks run at both, whatever the gate's viewport).
   A missing Playwright or Chromium exits 3 with QA_NO_BROWSER and the fix command on the first stderr line: never green.
   Last line: "lessons: N passed, M failed". */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, moduleUnits, legacyUnits } from '../../kit/lesson/paths.mjs';
import { STAGE_PARTS } from '../../kit/lesson/test/units.mjs';
import { MANUAL } from '../../docs/lessons/check-m1c.mjs';
import { NO_BROWSER_EXIT, noBrowserLine } from './lib/no-browser.mjs';
import { ownTests } from './lib/own-tests.mjs';

const QA = path.dirname(fileURLToPath(import.meta.url));

/* Playwright and its browser: importable from tools/qa/node_modules, and the executable on disk */
export async function browserMissing() {
  try {
    const pw = await import(pathToFileURL(path.join(QA, 'node_modules/playwright/index.mjs')).href);
    const exe = pw.chromium.executablePath();
    return exe && fs.existsSync(exe) ? null : `Chromium for Playwright is not installed (${exe || 'no path'})`;
  } catch (e) { return `Playwright is not installed in tools/qa (${e.code || e.message})`; }
}

export async function run(ARG = {}) {
  const missing = await browserMissing();
  if (missing) console.error(noBrowserLine(missing));   // first stderr line, before anything else
  const want = ARG.unit && ARG.unit !== true ? String(ARG.unit) : 'all';
  const vp = ARG.viewport && ARG.viewport !== true ? String(ARG.viewport) : '1280';
  if (!['390', '1280'].includes(vp)) { console.error(`QA_BAD_ARG: --viewport ${vp}. Fix: use --viewport 390 or --viewport 1280`); process.exitCode = 2; return; }
  const all = [...legacyUnits(), ...moduleUnits()], name = d => d.split('/').filter(Boolean).pop();
  const units = want === 'all' ? all : all.filter(d => name(d) === want || d === want || d === want + '/');
  if (!units.length) { console.error(`QA_NO_UNIT: no unit "${want}" under modules/NN/lessons/ or docs/lessons/<area>/. Fix: give the unit folder's name (${all.map(name).join(', ')})`); process.exitCode = 2; return; }

  const art = ARG.collect ? '' : fs.mkdtempSync(path.join(os.tmpdir(), `qa-lessons-${want}-`));
  let pass = 0, fail = 0;
  const job = (label, file, { browser = false, args = [], own = false } = {}) => {
    if (ARG.collect) { ARG.collect.push({ label, file, browser, args, own, vp, units: units.map(name) }); return; }   // tools/qa/gates.mjs reads the list of tests here
    if (browser && missing) { fail++; console.log(`FAIL  ${label.padEnd(44)} QA_NO_BROWSER: not run`); return; }
    const env = { ...process.env, QA_VIEWPORT: vp, QA_ARTIFACTS: art };
    let r, tries = 0;
    do { r = spawnSync(process.execPath, [file, ...args], { cwd: ROOT, encoding: 'utf8', env, maxBuffer: 64 << 20 }); tries++; }
    while (r.status !== 0 && browser && tries < 2);
    const out = (r.stdout || '') + (r.stderr || ''), last = out.trim().split('\n').filter(l => !/^REPORT /.test(l)).pop() || '';
    if (r.status === 0) { pass++; console.log(`ok    ${label.padEnd(44)} ${last}${tries > 1 ? '  (passed on the retry)' : ''}`); return; }
    fail++;
    const log = path.join(art, label.replace(/[^a-z0-9]+/gi, '-') + '.log');
    fs.writeFileSync(log, out);
    console.log(`FAIL  ${label.padEnd(44)} ${last}`);
    out.split('\n').filter(l => /^FAIL/.test(l)).slice(0, 20).forEach(l => console.log('      ' + l));
    console.log(`      log: ${log}${browser ? `  (failed twice)  artefacts: ${art}` : ''}`);
  };

  if (!ARG.collect) console.log(`lessons job: ${units.map(name).join(', ')} · viewport ${vp}`);
  job('check.mjs (all units, links, skills, M1C)', 'docs/lessons/check.mjs');
  for (const d of units) if (fs.existsSync(path.join(ROOT, d, 'test/svg-golden.mjs'))) job(`${name(d)} goldens`, d + 'test/svg-golden.mjs');
  job('cues.mjs (player picture cues)', 'kit/lesson/test/cues.mjs', { browser: true });
  job('unfinished.mjs (right but not simplified)', 'kit/lesson/test/unfinished.mjs', { browser: true });
  job('whole.mjs (answers that are whole numbers)', 'kit/lesson/test/whole.mjs', { browser: true });
  job('rules.mjs (limits, kept problems, what Watch and Review ask)', 'kit/lesson/test/rules.mjs', { browser: true });
  for (const d of units) {
    if (fs.existsSync(path.join(ROOT, d, 'test/unit-page.mjs'))) job(`${name(d)} unit page`, d + 'test/unit-page.mjs', { browser: true });
    else if (d.startsWith('modules/')) { if (ARG.collect) { ARG.collect.push({ label: `${name(d)} unit page`, missing: `${d}test/unit-page.mjs`, vp, units: [name(d)] }); continue; } fail++; console.log(`FAIL  ${(name(d) + ' unit page').padEnd(44)} QA_NO_UNIT_TEST: ${d}test/unit-page.mjs is missing. Fix: add the unit-page test (m1's is the template)`); }
  }
  for (const d of units) for (const t of ownTests(d, vp).runs) job(`${name(d)} own test: ${[t.file.split('/test/')[1], ...t.args].join(' ')}`, t.file, { browser: t.browser, args: t.args, own: true });
  /* the golden journey joins the gate when it has nothing pending (golden-journey.mjs IN_GATE, switched with UNIT after P2a) */
  const GJ = await import('./golden-journey-config.mjs');
  if (GJ.IN_GATE) job('golden journey', 'tools/qa/golden-journey.mjs', { browser: true });
  job('chapters 06 and 09: the link to a concept and its lesson card', 'kit/lesson/test/module-link.mjs', { browser: true });
  const built = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/pages.json'), 'utf8')).units || [];
  for (const d of units) if (built.some(u => u.unit === name(d))) for (const p of STAGE_PARTS) job(`${name(d)} built unit page (Stage): ${p}`, 'kit/lesson/test/stage-page.mjs', { browser: true, args: [name(d), '--part', p] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} the words in Practise`, 'kit/lesson/test/words.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} pictures and replies in small windows`, 'kit/lesson/test/small.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} several steps to one answer, on your own`, 'kit/lesson/test/exam-stage.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} layout in small windows`, 'kit/lesson/test/layout.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} stored progress`, 'kit/lesson/test/progress.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} what the Watch says about the voice`, 'kit/lesson/test/voice-note.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d)) && /[{,]\s*find: *['"`]/.test(fs.readFileSync(path.join(ROOT, d, 'lesson.js'), 'utf8'))) job(`${name(d)} the reply after asking first`, 'kit/lesson/test/find-reply.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} one voice for lines and replies`, 'kit/lesson/test/reply-quiet.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} Explain again waits for the answer`, 'kit/lesson/test/again.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} letters with a mark above`, 'kit/lesson/test/glyphs.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} question clear of the pinned answer row`, 'kit/lesson/test/pinned.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} a missed skill leads to its lesson`, 'kit/lesson/test/links.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} the ways in and out`, 'kit/lesson/test/doors.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} contrast of the small text`, 'kit/lesson/test/contrast.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} typing with a phone's keyboard open`, 'kit/lesson/test/keyboard.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} progress circles and rings`, 'kit/lesson/test/marks.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} swipes on the sheet`, 'kit/lesson/test/swipe.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} the caption box`, 'kit/lesson/test/caption.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} what a learner must see and reach`, 'kit/lesson/test/visible.mjs', { browser: true, args: [name(d)] });
  for (const d of units) if (built.some(u => u.unit === name(d))) job(`${name(d)} the home keeps its promises`, 'kit/lesson/test/home.mjs', { browser: true, args: [name(d)] });
  if (ARG.collect) return;
  console.log('\nstill manual for ' + units.map(name).join(', ') + ' (not counted above):');
  MANUAL.forEach((m, i) => console.log(`  ${i + 1}. ${m}`));
  console.log(`\nlessons: ${pass} passed, ${fail} failed`);
  process.exitCode = missing ? NO_BROWSER_EXIT : fail ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ARG = {}, rest = process.argv.slice(2);
  for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) { const k = rest[i].slice(2); ARG[k] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true; }
  await run(ARG);
}
