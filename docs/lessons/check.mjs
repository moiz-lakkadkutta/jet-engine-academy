// Checks every narrated lesson and every practice skill: node docs/lessons/check.mjs [--freeze-ids]
// Lessons: loads each lesson.js (with calc.js when present) with JetRef and the player helpers (no DOM).
// v2 lessons (plan rules 10 and 11): every number shown must come from calc or lit, asserts must hold,
// and referee entries must match the engine model (knowledge-tree/src/physics-model.js).
// Skills: runs every generator in every skills file (kit/lesson/paths.mjs skillFiles) 300 times and checks each problem.
// Units: every folder modules/NN/lessons/<unit>/ (final layout; a folder that is not a loadable unit fails UNIT_NOT_SCANNED)
// and docs/lessons/<area>/<unit>/ with a lesson.js (old layout). Links: every unit link, runtime load and relative src/href
// in the lesson pages must resolve; a unit page loads the runtime only through kit/lesson/paths.js.
// Skill ids are frozen (docs/lessons/skill-ids.json): one disappears only with an entry in docs/lessons/skill-migrations.json.
// m1's persona-panel failure classes are checks M1C-01… (docs/lessons/testing/m1-panel.md).
// Lost text (check-text.mjs): a sentence in a field of a lesson or a problem that no page script reads fails LOST_TEXT.
// Every failure is one line: FAIL [CODE] unit · file:line · what · value · tried · fix. The codes and their fixes are in
// FIX below. A unit may waive a code for one of its own skills or steps in <unit>/check-allow.json, with a reason:
//   { "SKILL_ANS_NOT_POSITIVE": { "m1.tri": "why this is right for this skill" } }
// A warning is one line too: warn [STEP_LONG] unit step N. A v2 Watch step has more than 55 words and no question. It never fails the run
// and needs no waiver: a person decides. The last line counts them.
// --freeze-ids (conductor, after a merge): adds every registered skill id to docs/lessons/skill-ids.json.
import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, LESSON_RUNTIME, PATHS_TAG, RUNTIME_SCRIPTS, PICS_SCRIPTS, moduleUnits, legacyUnits, skillFiles, unitScripts } from '../../kit/lesson/paths.mjs';
import { ownTests } from '../../tools/qa/lib/own-tests.mjs';
import { REVIEW_PAGE, ENTRY, entryOf, reviewPage } from '../../tools/build-review.mjs';
import { lessonClasses, skillClasses, unitClasses, keyOf, M1C } from './check-m1c.mjs';
import { readFields, pageCode, lostText, lessonParts, problemParts } from './check-text.mjs';
const require = createRequire(import.meta.url);
const JetRef = require(root + 'kit/reference/reference.js');
const Model = require(root + 'knowledge-tree/src/physics-model.js');
const src = f => readFileSync(root + f, 'utf8');
const playerSrc = src(RUNTIME_SCRIPTS[0]);
/* the fields a unit's pages read: the runtime, and the scripts of the pages themselves */
const RUNTIME_CODE = ['player.js', 'skills-runtime.js', 'practice.js', 'unit.js'].map(f => src(LESSON_RUNTIME + f)), READ = {};
const readBy = dir => READ[dir] ||= readFields([...RUNTIME_CODE, ...['index.html', 'watch.html'].filter(f => existsSync(root + dir + f)).flatMap(f => pageCode(src(dir + f), s => existsSync(root + dir + s) ? src(dir + s) : null))]);
const IDS_FILE = 'docs/lessons/skill-ids.json', MIGRATIONS_FILE = 'docs/lessons/skill-migrations.json';
let fails = 0, waived = new Set(), lessons = 0, steps = 0, asks = 0, bound = 0, refs = 0, problems = 0, links = 0;
const v1 = [];

/* every code, with the one-line fix printed beside it */
const LONG_STEP = 55, long = [];   // words in one Watch step with no question: tried on 10 old versions with this complaint, it found 8
const FIX = {
  LESSON_LOAD: 'the unit\'s scripts must run in node in page order (runtime, skills, calc.js, pics, lesson.js): fix the error named',
  LESSON_NO_STEPS: 'lesson.js sets window.LESSON with a non-empty steps list',
  LESSON_NO_PAGE: 'a unit has index.html (the unit page) and watch.html',
  LESSON_NO_RECAP: 'give LESSON a recap list',
  LESSON_NO_SOURCES: 'give LESSON a sources list',
  PIC_CUE_RANGE: 'data-at / data-hi count sentences of the step that first shows the picture, from 0: lower the cue or add the sentence',
  PIC_NOT_STRING: 'pic is an SVG string: check the P.<name> it names exists',
  PIC_NARROW: 'picNarrow is an SVG string beside a pic with the same data-stage: check the P.<name> it names exists',
  PIC_DUP_K: 'data-k names one part per picture: rename one of them',
  PIC_Q_TOKEN: 'data-q takes a quantity colour from kit/ui/tokens.css (--q-*)',
  PIC_MORPH_CMDS: 'a path that keeps its data-k between neighbouring steps of one data-stage keeps its command letters (or give it a new data-k)',
  EQAT_RANGE: 'eqAt keys are sentence numbers of the step, from 0',
  EQAT_NO_ZERO: 'give eqAt a board for sentence 0',
  EQAT_BOARD: 'each eqAt value is a board: a non-empty list of non-empty rows',
  EQDONE_BOARD: 'eqDone is a board (a non-empty list of non-empty rows) with the answer on it, no "?", on a step with a question',
  EQDONE_MISSING: 'the board asks "?": give the step eqDone, the board with the answer, shown once the question is answered',
  STEP_CHAPTER: 'ch is an index into LESSON.chapters',
  STEP_SAY: 'every step has a say line, with no undefined or NaN in it',
  STEP_TONE: 'tone is one tag word, or one per sentence (null for none)',
  VOICE_TAG_SHOWN: 'voice tags such as [warmly] go in tone, never in shown text',
  BOARD_DUP_KEY: 'each key appears once on a board',
  BOARD_KEY_MISSING: 'hl and st name keys that are on the board',
  BROKEN_VALUE: 'a shown value is undefined or NaN: check the calc or variable it comes from',
  EVENT_NO_SOURCE: 'a card about a real dated event gives src',
  ASK_NO_WHY: 'every question explains its answer in why',
  ASK_ANS_RANGE: 'ans is the index of the right choice',
  ASK_NUM: 'a numeric question has a finite num and tol > 0',
  ASK_NO_UNIT: 'a numeric question names its unit',
  ASK_TRAP_COLLIDES: 'a trap value must lie outside the answer\'s tolerance: change the trap or the tolerance',
  ASK_CHIP: 'every calculator chip value is a finite number',
  ASK_NO_HINTS: 'a calculation or formula question has hints',
  ASK_FORMULA: 'the formula answer must evaluate with its vars, and no trap may equal it',
  NARRATION_NO_ASK: 'more than about 90 s of narration without a question: add a question or cut narration',
  CALC_NAN: 'every calc value is a finite number',
  NUMBER_TYPED: 'a shown number must come from calc or lit (rule 10): compute it in calc.js or add it to lit with its source',
  ASSERT_FALSE: 'an assert in lesson.js is false: the copy and the model disagree',
  REFEREE_MISSING: 'the referee names a calc key and an engine-model key that both exist',
  REFEREE_OFF: 'the calc value differs from the engine model by more than the allowed share (rule 11)',
  OWN_TEST_UNLISTED: 'name the file in the lesson\'s test/gate.json: under "tests" with its options, or under "helpers" with the reason it is no test (tools/qa/lib/own-tests.mjs)',
  OWN_TEST_GONE: 'take the name out of test/gate.json, or bring the file back',
  OWN_TEST_SILENT: 'end the test with process.exit(fails ? 1 : 0)',
  OWN_TEST_WIDTH: 'give it "args": ["--width", "{width}"] in test/gate.json',
  OWN_TEST_LIST: 'correct test/gate.json; its form is at the top of tools/qa/lib/own-tests.mjs',
  SVG_GOLDEN: 'a recorded drawing changed: revert, or record only a change the conductor approved (test/svg-golden.mjs --write)',
  SKILLS_LOAD: 'the skills file must run after the runtime: fix the error named',
  DUP_SKILL_ID: 'skill ids are unique and frozen: give the new skill another id (a renamed id needs an entry in docs/lessons/skill-migrations.json)',
  SKILL_ID_REMOVED: 'a frozen skill id (docs/lessons/skill-ids.json) must stay registered, or get an entry in docs/lessons/skill-migrations.json (conductor) that maps it to a registered id',
  SKILL_BROKEN_VALUE: 'a generated problem holds undefined, NaN or Infinity: check the draw ranges and formulas',
  SKILL_NO_HINTS: 'every problem has ctx and hints',
  SKILL_FORMULA: 'the formula must evaluate with its vars, and no trap may equal it',
  SKILL_NO_SHOW: 'a formula problem gives show, its worked form',
  SKILL_FIELDS: 'a numeric problem has tol > 0, unit and sense, and a whole-number answer where it says whole: true',
  SKILL_LAST_STEP: 'the last step\'s value is the answer',
  SKILL_STEP_FIELDS: 'every step has label, show and unit, and a whole-number value where it says whole: true',
  SKILL_TRAP_COLLIDES: 'a trap must lie outside the answer\'s tolerance',
  SKILL_VERIFY: 'the independent check (verify) and the generator disagree: one of them is wrong',
  SKILL_ANS_NOT_POSITIVE: 'answers are positive; a skill whose answer is signed lists itself in its unit\'s check-allow.json with the reason',
  SKILL_NO_TRAPS: 'a numeric skill names at least one mistake (traps) in its problems',
  RUNTIME_READER: 'the runtime reads an answer wrongly (kit/lesson/player.js): fix the reader, never the case',
  SKILL_VARIANT_UNSEEN: 'every variant of a skill comes up in its 300 sampled problems: a variant that never does is unchecked here and unseen by learners (look at the clash redraw, skills-runtime.js wrap)',
  CHECK_NOT_REPEATABLE: 'the checker gives the same result on every run: keep Math.random seeded in context() (docs/lessons/check.mjs)',
  SKILL_TYPE_ALL_EASY: 'every type of problem (each m:, or each variant when there is no m:) needs at least one problem that is not easy: the runtime never lets a short (easy) problem finish a type, so the skill could never be mastered',
  LOST_TEXT: 'no page script reads this field, so no learner sees the sentence: use a field the pages read, ask the conductor for a new one, or delete it',
  LINK_UNRESOLVED: 'correct the path: a relative src/href is relative to the page, a unit address (data-unit-href, loadUnit, back) is from the site root, a runtime file is in LESSON_RUNTIME',
  PATHS_MISSING: `a unit page includes <script src="${PATHS_TAG}"></script>`,
  RUNTIME_DIRECT: 'load runtime files with JetLessonPaths.loadRuntime(...), never by a direct path',
  RUNTIME_VIA_UNIT: 'load runtime files with JetLessonPaths.loadRuntime(...) (never loadUnit or href: that gets round the resolver)',
  RUNTIME_OVERRIDE: 'no runtime override in page or runtime JS: only the QA dev server may serve another runtime',
  UNIT_NOT_SCANNED: 'a unit folder needs lesson.js and index.html, and must load; anything else belongs outside modules/NN/lessons/',
  REVIEW_SKILLS_MISSING: `the review page (${REVIEW_PAGE}) loads the skills file of every published lesson: node tools/build-review.mjs`,
  REVIEW_ENTRY: `every lesson has a ${ENTRY} that names its files for the review page: { "load": ["skills.js"] } (tools/build-review.mjs)`,
  REVIEW_STALE: 'the review page\'s two lists are written from the lessons\' entries, never by hand: node tools/build-review.mjs',
  ALLOW_BAD: 'check-allow.json maps a known code to the unit\'s own skill ids or "step N" keys, each with a reason',
  ALLOW_STALE: 'the waiver matches no failure any more: delete it from check-allow.json (the defect it covered is fixed)',
  SYMLINK: 'no symlinks in a unit folder or the voice cache: commit the real file (a link can point anywhere, the runtime included)',
  DOT_FOLDER: 'a dot-folder in a lessons folder is a factory leftover (new-unit.mjs temp or old copy) and is never scanned: delete it',
  ...Object.fromEntries(Object.entries(M1C).map(([k, v]) => [k, v.fix]))
};

/* one failure. w: { dir, unit, file, line, id }. A unit's check-allow.json can waive a code for its own skill or step id. */
const ALLOW = {}, usedWaivers = new Set();
/* platform codes: never waived, whatever a check-allow.json says */
/* correctness codes too: a wrong answer, a broken value or a trap on the answer is never a design choice */
const NO_WAIVE = ['OWN_TEST_UNLISTED', 'OWN_TEST_GONE', 'OWN_TEST_SILENT', 'OWN_TEST_WIDTH', 'OWN_TEST_LIST', 'REVIEW_ENTRY', 'REVIEW_STALE', 'ALLOW_BAD', 'ALLOW_STALE', 'SYMLINK', 'DOT_FOLDER', 'SKILL_BROKEN_VALUE', 'SKILL_TYPE_ALL_EASY', 'SKILL_VARIANT_UNSEEN', 'CHECK_NOT_REPEATABLE', 'RUNTIME_READER', 'SKILL_VERIFY', 'SKILL_LAST_STEP', 'SKILL_TRAP_COLLIDES', 'SKILL_FIELDS', 'SKILL_STEP_FIELDS', 'SKILL_NO_HINTS', 'SKILL_FORMULA', 'BROKEN_VALUE', 'ASK_TRAP_COLLIDES', 'UNIT_NOT_SCANNED', 'DUP_SKILL_ID', 'SKILL_ID_REMOVED', 'REVIEW_SKILLS_MISSING', 'RUNTIME_OVERRIDE', 'RUNTIME_VIA_UNIT', 'RUNTIME_DIRECT', 'PATHS_MISSING', 'LINK_UNRESOLVED', 'LESSON_LOAD', 'SKILLS_LOAD'];
function fail(code, w, what, value, tried) {
  if (!FIX[code]) throw new Error('check.mjs: unknown code ' + code);
  const reason = !NO_WAIVE.includes(code) && w.dir && w.id && typeof ALLOW[w.dir]?.[code]?.[w.id] === 'string' && ALLOW[w.dir][code][w.id];
  if (reason) { waived.add(code + ' ' + w.id); usedWaivers.add(`${w.dir}|${code}|${w.id}`); return false; }
  fails++;
  const v = value === undefined ? '' : typeof value === 'string' ? value : JSON.stringify(value);
  console.log(`FAIL [${code}] ${w.unit || '-'}${w.id ? ' ' + w.id : ''} · ${w.file || '-'}${w.line ? ':' + w.line : ''} · ${what} · value ${JSON.stringify(v.length > 120 ? v.slice(0, 117) + '…' : v)} · tried ${tried || '-'} · fix: ${FIX[code]}`);
  return true;
}
const lineOf = (text, i) => i < 0 ? 0 : text.slice(0, i).split('\n').length;
const keysOf = it => typeof it === 'string' ? [it.split('|')[0]] : [...it.f[0], ...it.f[1]].flatMap(keysOf);
const textOf = it => typeof it === 'string' ? [it.split('|')[1]] : [...it.f[0], ...it.f[1]].flatMap(textOf);
/* the runtime's shuffled cycle draws from Math.random: seed it in every sandbox, so the 300 sampled problems, and so every
   failure, are the same on every run. Learners' pages are not touched */
const SEEDED_RANDOM = '{ let a = 1; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }';
const context = () => { const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(SEEDED_RANDOM, ctx); vm.runInContext(playerSrc, ctx); return ctx; };
const MODULE_UNITS = moduleUnits(), UNITS = [...legacyUnits(), ...MODULE_UNITS];
const unitName = dir => dir.split('/').filter(Boolean).pop();
const readJSON = f => { try { return JSON.parse(src(f)); } catch (e) { return { error: e.message }; } };

/* per-unit waivers: <unit>/check-allow.json (validated once the unit's skill ids are known, below) */
for (const dir of UNITS) if (existsSync(root + dir + 'check-allow.json')) ALLOW[dir] = readJSON(dir + 'check-allow.json');

/* a unit's recorded drawings (m1: test/svg-golden.mjs pins calc.js svg() for every option set in use) */
for (const dir of UNITS) if (existsSync(root + dir + 'test/svg-golden.mjs')) {
  const { check: svgGolden } = await import(root + dir + 'test/svg-golden.mjs');
  for (const k of svgGolden()) fail('SVG_GOLDEN', { dir, unit: unitName(dir), file: dir + 'test/svg-golden.json' }, 'calc.js svg() output changed', k, `node ${dir}test/svg-golden.mjs`);
}

/* every program in a unit's test folder is run by the gate, or named there as a helper */
for (const dir of UNITS) for (const p of ownTests(dir).problems) fail(p.code, { dir, unit: unitName(dir), file: p.file }, p.what, p.value, `node tools/qa/gates.mjs --units ${unitName(dir)} --list`);

/* the quantity colour names (blade, swirl, axial, rel) kit/ui/tokens.css defines as --q-* */
const QTOK = new Set([...src('kit/ui/tokens.css').matchAll(/--q-([a-z]+):/g)].map(m => m[1]));

/* the engine model at take-off, for the referee */
const eng = Model.design(), to = Model.run(eng, Model.CONDS.takeoff, 1, Model.buildTable(eng, Model.CONDS.takeoff)), tri = Model.triangles(to, 1);
const MODEL = { powerFanBypassMW: to.perf.powerFanBypass / 1e6 };
Object.entries(tri.fan).forEach(([k, v]) => { MODEL['fan.' + k] = v; });

/* numbers a reader sees: not part of a name like r2, not inside a word */
const NUM = /(?<![A-Za-z_\d.,₀-₉])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d])|(?<![A-Za-z_\d.,₀-₉])\d+(?:\.\d+)?(?![\d])/g;
function boundOK(tok, values) {
  const n = +tok.replace(/,/g, ''), d = (tok.split('.')[1] || '').length, half = 0.5 * 10 ** -d + 1e-9;
  return values.some(c => Math.abs(Math.abs(c) - n) <= half);
}

const scanned = new Set(), lessonOf = {};
for (const dir of UNITS) {
  const name = unitName(dir), file = dir + 'lesson.js';
  if (!existsSync(root + file)) continue;   // reported below as UNIT_NOT_SCANNED
  const text = src(file);
  /* step i's line in lesson.js: the i-th "{ ch:" when the file writes one per step, else the file */
  const stepAt = [...text.matchAll(/\{\s*ch:\s*\d/g)].map(m => lineOf(text, m.index));
  const W = (i, extra = {}) => ({ dir, unit: name, file, line: i === undefined ? 0 : stepAt[i] || 0, id: i === undefined ? undefined : `step ${i + 1}`, ...extra });
  const ctx = context();
  let cur = '';
  try { for (const f of unitScripts(dir).slice(1)) { cur = f; vm.runInContext(src(f), ctx, { filename: f }); } }
  catch (e) { fail('LESSON_LOAD', { dir, unit: name, file: cur, line: +((e.stack || '').match(new RegExp(cur.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + ':(\\d+)')) || [])[1] || 0 }, 'does not load', e.message, cur); continue; }
  const L = ctx.LESSON;
  if (!L || !L.steps?.length) { fail('LESSON_NO_STEPS', W(), 'no steps', L ? 'steps: ' + JSON.stringify(L.steps) : 'window.LESSON unset', file); continue; }
  if (stepAt.length !== L.steps.length) stepAt.length = 0;
  lessons++; scanned.add(dir); lessonOf[dir] = L;
  if (!existsSync(root + dir + 'index.html') && !existsSync(root + dir + 'watch.html')) fail('LESSON_NO_PAGE', W(), 'no page', dir, dir + 'index.html, ' + dir + 'watch.html');
  if (!L.recap?.length) fail('LESSON_NO_RECAP', W(), 'no recap', L.recap, 'LESSON.recap');
  if (!L.sources?.length) fail('LESSON_NO_SOURCES', W(), 'no sources', L.sources, 'LESSON.sources');
  const nSent = s => ctx.LP.sentences(s.say || '').length;
  const VIEWS = L.steps.some(s => s.picNarrow) ? [s => s.pic, s => s.picNarrow || s.pic] : [s => s.pic];   // a phone's own drawing (picNarrow) meets every rule pic does, next to its neighbours on a phone
  // voice-synced pictures: every data-at / data-hi cue names a sentence the step that first shows the picture actually says
  for (const view of VIEWS) L.steps.forEach((s, i) => {
    const pic = view(s); if (!pic || typeof pic !== 'string' || (i > 0 && view(L.steps[i - 1]) === pic)) return;
    const n = nSent(s);
    for (const m of pic.matchAll(/data-(at|hi)="(\d+)"/g)) if (+m[2] >= n) fail('PIC_CUE_RANGE', W(i), 'picture cue past the narration', `data-${m[1]}="${m[2]}"`, `${n} sentence${n === 1 ? '' : 's'} in the step`);
  });
  /* picture contract (player.js, the comment above cuePic), lane 0 of docs/plans/m1-visuals-2026-12-18.md:
     data-k names a part that carries over between steps, so it is unique within its picture; data-q names a quantity
     colour that kit/ui/tokens.css defines; a path that keeps its data-k across two neighbouring steps of the same
     data-stage keeps its command letters (a morph can only tween like-for-like); eqAt keys are sentences of the step. */
  const attrs = (pic, a) => [...(pic || '').matchAll(new RegExp(`<([a-z]+)\\b[^>]*\\b${a}="([^"]*)"[^>]*>`, 'g'))];
  const stageOf = pic => (/data-stage="([^"]*)"/.exec(pic || '') || [])[1];
  const pathsByK = pic => { const m = new Map(); for (const x of (pic || '').matchAll(/<path\b[^>]*>/g)) { const k = (/data-k="([^"]*)"/.exec(x[0]) || [])[1], d = (/\bd="([^"]*)"/.exec(x[0]) || [])[1]; if (k && d) m.set(k, d.replace(/[^A-Za-z]/g, '')); } return m; };
  L.steps.forEach((s, i) => {
    if ('pic' in s && typeof s.pic !== 'string') { fail('PIC_NOT_STRING', W(i), 'pic is not an SVG string', s.pic === undefined ? 'undefined' : typeof s.pic, 'a misspelt P.<name>?'); return; }
    if ('picNarrow' in s && (typeof s.picNarrow !== 'string' || !s.pic || stageOf(s.picNarrow) !== stageOf(s.pic))) { fail('PIC_NARROW', W(i), 'picNarrow is not an SVG string beside a pic of the same data-stage', typeof s.picNarrow, 'pic'); return; }
    if (s.pic) for (const view of VIEWS) { const pic = view(s);
      const ks = attrs(pic, 'data-k').map(m => m[2]), dup = ks.filter((k, j) => ks.indexOf(k) !== j);
      if (dup.length) fail('PIC_DUP_K', W(i), 'data-k used twice in one picture', [...new Set(dup)].join(', '), 'data-k in the step\'s pic');
      for (const m of attrs(pic, 'data-q')) if (!QTOK.has(m[2])) fail('PIC_Q_TOKEN', W(i), 'unknown quantity colour', `data-q="${m[2]}"`, `kit/ui/tokens.css: ${[...QTOK].join(', ')}`);
      const prev = i > 0 && view(L.steps[i - 1]);
      if (prev && prev !== pic && stageOf(prev) && stageOf(prev) === stageOf(pic)) {
        const a = pathsByK(prev), b = pathsByK(pic);
        for (const [k, cmd] of b) if (a.has(k) && a.get(k) !== cmd) fail('PIC_MORPH_CMDS', W(i), `path data-k="${k}" morphs from step ${i} but its commands change`, `${a.get(k)} → ${cmd}`, `data-stage="${stageOf(pic)}"`);
      }
    }
    if (s.eqAt) {
      const n = nSent(s);
      Object.keys(s.eqAt).forEach(k => { if (!(+k >= 0 && +k < n)) fail('EQAT_RANGE', W(i), 'eqAt key past the narration', `eqAt["${k}"]`, `${n} sentence${n === 1 ? '' : 's'}`); });
      if (!s.eqAt[0]) fail('EQAT_NO_ZERO', W(i), 'eqAt has no sentence 0, so the board would open on the final equation', Object.keys(s.eqAt).join(', '), 'eqAt[0]');
      Object.entries(s.eqAt).forEach(([k, v]) => { if (!Array.isArray(v) || !v.length || !v.every(r => Array.isArray(r) && r.length)) fail('EQAT_BOARD', W(i), 'eqAt value is not a board', `eqAt["${k}"]`, 'a list of non-empty rows'); });
    }
    const asksQ = b => /\|[^|"]*\?/.test(JSON.stringify(b));
    if (s.eqDone) { if (!s.ask || !Array.isArray(s.eqDone) || !s.eqDone.length || !s.eqDone.every(r => Array.isArray(r) && r.length) || asksQ(s.eqDone)) fail('EQDONE_BOARD', W(i), 'eqDone is not the answered board', JSON.stringify(s.eqDone).slice(0, 80), s.ask ? 'a list of non-empty rows, no "?"' : 'the step has no question');
      else { const ks = s.eqDone.flat().flatMap(keysOf), dup = ks.filter((k, j) => ks.indexOf(k) !== j); if (dup.length) fail('BOARD_DUP_KEY', W(i), 'duplicate keys on the board', dup.join(', '), 'eqDone'); if (/undefined|NaN/.test(JSON.stringify(s.eqDone))) fail('BROKEN_VALUE', W(i), 'broken value on the board', JSON.stringify(s.eqDone), 'eqDone'); } }
    else if (L.v === 2 && s.ask && !s.ask.guess && s.eq && asksQ(s.eq)) fail('EQDONE_MISSING', W(i), 'the board still asks "?" after the answer', JSON.stringify(s.eq).slice(0, 80), 'eqDone');
  });
  const shown = [...L.chapters];
  let sinceAsk = 0;
  L.steps.forEach((b, i) => {
    steps++;
    const w = W(i);
    if (!(b.ch >= 0 && b.ch < L.chapters.length)) fail('STEP_CHAPTER', w, 'chapter out of range', b.ch, `${L.chapters.length} chapters`);
    if (!b.say || /undefined|NaN/.test(b.say)) fail('STEP_SAY', w, 'missing or broken narration', b.say, 'say');
    // recorded-voice emotion tags (tone) live only in the spoken form: valid tag words, never in anything shown
    if (b.tone !== undefined) {
      const t = typeof b.tone === 'string' ? [b.tone] : b.tone;
      if (!Array.isArray(t) || !t.length || t.some(x => x !== null && !/^[a-z]+(?: [a-z]+)?$/.test(x)) || t.length > nSent(b)) fail('STEP_TONE', w, 'bad tone', b.tone, `${nSent(b)} sentences`);
    }
    const tagged = JSON.stringify({ say: b.say, more: b.more, card: b.card, ask: b.ask, eq: b.eq }).match(/\[[a-z]+(?: [a-z]+)?\]/);
    if (tagged) fail('VOICE_TAG_SHOWN', w, 'voice tag in displayed text', tagged[0], 'say, more, card, ask, eq');
    shown.push(b.say, b.more || '');
    if (b.eq) {
      const ks = b.eq.flat().flatMap(keysOf), dup = ks.filter((k, j) => ks.indexOf(k) !== j);
      if (dup.length) fail('BOARD_DUP_KEY', w, 'duplicate keys on the board', dup.join(', '), 'eq');
      [...(b.hl || []), ...(b.st || [])].forEach(k => { if (!ks.includes(k)) fail('BOARD_KEY_MISSING', w, 'highlight/cross-out key not on the board', k, 'eq keys: ' + ks.join(', ')); });
      if (/undefined|NaN/.test(JSON.stringify(b.eq))) fail('BROKEN_VALUE', w, 'broken value on the board', JSON.stringify(b.eq), 'eq');
      shown.push(...b.eq.flat().flatMap(textOf));
      if (b.eqDone) shown.push(...b.eqDone.flat().flatMap(textOf));
    }
    if (b.card) { if (/undefined|NaN/.test(JSON.stringify(b.card))) fail('BROKEN_VALUE', w, 'broken value in card', JSON.stringify(b.card), 'card'); shown.push(b.card.kick || '', b.card.title || '', b.card.big || '', b.card.body || ''); }
    for (const view of VIEWS) { const pic = view(b); if (!pic || i > 0 && view(L.steps[i - 1]) === pic || view !== VIEWS[0] && pic === b.pic) continue;   // a picture's words and its spoken label are shown numbers too
      if (/undefined|NaN/.test(pic)) fail('BROKEN_VALUE', w, 'broken value in picture', (pic.match(/.{0,40}(?:undefined|NaN).{0,20}/) || [''])[0], 'pic');
      shown.push(...[...pic.matchAll(/<text[^>]*>([^<]*)<\/text>|aria-label="([^"]*)"/g)].map(m => m[1] ?? m[2]));
    }
    if (b.card?.kick && /\b\d{4}\b/.test(b.card.kick) && !b.card.src) fail('EVENT_NO_SOURCE', w, 'a real event needs its source', b.card.kick, 'card.src');
    sinceAsk += (b.say || '').split(/\s+/).length;
    /* a warning, never a failure and never waived: 11 of 110 findings of the testers were steps like this, but about 1 in 17 good steps is one too */
    const said = (b.say || '').trim().split(/\s+/).length; if (L.v === 2 && said > LONG_STEP && !b.ask) long.push(`warn [STEP_LONG] ${name} step ${i + 1}: ${said} words and no question (more than ${LONG_STEP}) · split it, ask something, or say in the pull request why it stays`);
    if (b.ask) {
      asks++; sinceAsk = 0;
      const a = b.ask;
      if (!a.why) fail('ASK_NO_WHY', w, 'question without explanation', a.q, 'ask.why');
      shown.push(a.q, a.why, ...(a.choices || []), ...(a.hints || []));
      if (a.choices && !(a.ans >= 0 && a.ans < a.choices.length)) fail('ASK_ANS_RANGE', w, 'answer index out of range', a.ans, `${a.choices.length} choices`);
      if (a.num !== undefined) {
        if (!Number.isFinite(a.num) || !(a.tol > 0)) fail('ASK_NUM', w, 'numeric answer or tolerance broken', { num: a.num, tol: a.tol }, 'ask.num, ask.tol');
        if (!a.unit) fail('ASK_NO_UNIT', w, 'numeric question without a unit', a.q, 'ask.unit');
        (a.traps || []).forEach(([t, m]) => { if (!Number.isFinite(t) || Math.abs(t - a.num) <= a.tol) fail('ASK_TRAP_COLLIDES', w, 'trap value collides with the answer: ' + m, t, `answer ${a.num} ± ${a.tol}`); });
        (a.vals || []).forEach(([n, v]) => { if (!Number.isFinite(v)) fail('ASK_CHIP', w, 'calculator chip broken', n, 'ask.vals'); });
        if (!a.hints?.length) fail('ASK_NO_HINTS', w, 'calculation without hints', a.q, 'ask.hints');
      }
      if (a.expr !== undefined) {
        try { if (!ctx.LP.sameFormula(a.expr, a.expr, a.vars)) fail('ASK_FORMULA', w, 'formula answer does not evaluate', a.expr, 'LP.sameFormula'); (a.traps || []).forEach(([t, m]) => { if (ctx.LP.sameFormula(t, a.expr, a.vars)) fail('ASK_FORMULA', w, 'formula trap equals the answer: ' + m, t, 'LP.sameFormula'); }); }
        catch (e) { fail('ASK_FORMULA', w, 'formula broken: ' + e.message, a.expr, 'LP.sameFormula'); }
        if (!a.hints?.length) fail('ASK_NO_HINTS', w, 'formula question without hints', a.q, 'ask.hints');
      }
      if (/undefined|NaN/.test(JSON.stringify(a))) fail('BROKEN_VALUE', w, 'broken value in question', JSON.stringify(a), 'ask');
    }
    if (sinceAsk > 260) { fail('NARRATION_NO_ASK', w, 'more than about 90 s of narration without a question', `${sinceAsk} words`, '260 words'); sinceAsk = 0; }
  });
  if (L.v !== 2) { v1.push(name); continue; }
  /* m1's panel failure classes (v2 lessons) */
  const page = existsSync(root + dir + 'index.html') ? src(dir + 'index.html') : null;
  const pageOf = f => existsSync(root + dir + f) ? src(dir + f) : null;
  for (const [code, i, what, value, tried] of lessonClasses(L, ctx, { keyText: keyOf(page), pageOf })) fail(code, W(i ?? undefined), what, value, tried);
  for (const [code, , what, value, tried] of unitClasses(page)) fail(code, { dir, unit: name, file: dir + 'index.html' }, what, value, tried);
  for (const [i, where, field, said] of lostText(lessonParts(L), readBy(dir))) fail('LOST_TEXT', W(i ?? undefined, i === null || !stepAt[i] ? { line: lineOf(text, text.search(new RegExp(`\\b${field}\\s*:`))) } : {}), `${where}: nothing reads "${field}"`, said, 'the runtime, index.html, watch.html');
  if (dir.startsWith('modules/') && keyOf(page) == null) fail('M1C-07', { dir, unit: name, file: dir + 'index.html' }, 'the unit page has no key', '<details id="key">', dir + 'index.html');
  /* rule 10: every shown number comes from calc or lit */
  const values = [...Object.values(L.calc || {}), ...(L.lit || [])];
  const calcFile = existsSync(root + dir + 'calc.js') ? dir + 'calc.js' : file;
  Object.entries(L.calc || {}).forEach(([k, v]) => { if (!Number.isFinite(v)) fail('CALC_NAN', { dir, unit: name, file: calcFile }, `calc.${k} is not a number`, v, 'LESSON.calc'); });
  for (const t of shown.filter(Boolean)) for (const m of String(t).replace(/<[^>]+>/g, '').replace(/ESN 011/g, 'ESN').matchAll(NUM)) {
    bound++;
    if (!boundOK(m[0], values)) { const si = L.steps.findIndex(s => JSON.stringify(s).includes(JSON.stringify(String(t)).slice(1, -1))); fail('NUMBER_TYPED', W(si < 0 ? undefined : si), `number typed, not computed, in "${String(t).replace(/<[^>]+>/g, '').slice(0, 60)}…"`, m[0], `${values.length} calc and lit values`); }
  }
  (L.asserts || []).forEach(([claim, ok]) => { if (ok !== true) fail('ASSERT_FALSE', W(), 'claim is false', claim, 'LESSON.asserts'); });
  /* rule 11: referee against the engine model */
  (L.referee || []).forEach(([k, mk, tol]) => {
    refs++;
    const a = L.calc[k], b = MODEL[mk];
    if (!Number.isFinite(a) || !Number.isFinite(b)) fail('REFEREE_MISSING', W(), `referee ${k} vs ${mk}: missing value`, { [k]: a, [mk]: b }, 'knowledge-tree/src/physics-model.js');
    else if (Math.abs(a - b) > tol * Math.abs(b)) fail('REFEREE_OFF', W(), `referee ${k} = ${a.toFixed(4)} but the model gives ${mk} = ${b.toFixed(4)}`, a, `${mk} ± ${tol * 100}%`);
  });
}

// every folder under modules/NN/lessons/ is a unit, and every unit was scanned: none is skipped
for (const dir of MODULE_UNITS) if (!scanned.has(dir)) {
  const miss = ['lesson.js', 'index.html'].filter(f => !existsSync(root + dir + f));
  fail('UNIT_NOT_SCANNED', { dir, unit: unitName(dir), file: dir }, miss.length ? `missing ${miss.join(' and ')}` : 'the unit does not load (see above)', dir, miss.length ? miss.map(f => dir + f).join(', ') : unitScripts(dir).join(', '));
}

/* skills files: each loads on its own; a skill id is defined once, in one file */
const SKILL_FILES = skillFiles(), idFile = {}, skillCtx = [], unitIds = {};
const dirOf = f => f.slice(0, f.lastIndexOf('/') + 1);
for (const f of SKILL_FILES) {
  const ctx = context(), text = src(f), dir = dirOf(f), unit = unitName(dir);
  const at = id => lineOf(text, text.search(new RegExp(`\\[['"]${id.replace(/\./g, '\\.')}['"]\\]`)));
  /* the same id assigned twice in one file: the second silently replaces the first, so count the assignments */
  const assigned = {};
  for (const m of text.matchAll(/\bS\[(['"])([^'"]+)\1\]\s*=(?!=)/g)) (assigned[m[2]] = assigned[m[2]] || []).push(lineOf(text, m.index));
  for (const [id, lines] of Object.entries(assigned)) if (lines.length > 1) fail('DUP_SKILL_ID', { dir, unit, file: f, line: lines[1], id }, `assigned ${lines.length} times in one file`, id, `lines ${lines.join(', ')}`);
  try { RUNTIME_SCRIPTS.slice(1).forEach(r => vm.runInContext(src(r), ctx, { filename: r })); vm.runInContext(text, ctx, { filename: f }); }
  catch (e) { fail('SKILLS_LOAD', { dir, unit, file: f }, 'does not load', e.message, RUNTIME_SCRIPTS.slice(1).concat(f).join(' → ')); continue; }
  unitIds[dir] = [];
  for (const id of Object.keys(ctx.JetSkills)) {
    if (idFile[id]) { fail('DUP_SKILL_ID', { dir, unit, file: f, line: at(id), id }, 'defined in two skills files', id, `also in ${idFile[id]}`); continue; }
    idFile[id] = f; unitIds[dir].push(id); skillCtx.push([id, ctx.JetSkills[id], ctx, f, at(id)]);
    const back = ctx.JetSkills[id].back;
    if (back !== undefined) { links++; if (!/^[a-z0-9]/.test(back) || !existsSync(root + back.split(/[?#]/)[0])) fail('LINK_UNRESOLVED', { dir, unit, file: f, line: at(id), id }, 'back link does not resolve (a unit address from the site root)', back, root + back.split(/[?#]/)[0]); }
  }
}

let freeze = null;
/* frozen skill ids: a listed id stays registered, or is mapped by the migration map to a registered id */
{
  const frozen = readJSON(IDS_FILE), mig = readJSON(MIGRATIONS_FILE);
  if (!Array.isArray(frozen.ids)) fail('SKILL_ID_REMOVED', { unit: 'skills', file: IDS_FILE }, 'frozen id list unreadable', frozen.error || 'no "ids" list', IDS_FILE);
  else if (!mig.map || typeof mig.map !== 'object') fail('SKILL_ID_REMOVED', { unit: 'skills', file: MIGRATIONS_FILE }, 'migration map unreadable', mig.error || 'no "map" object', MIGRATIONS_FILE);
  else {
    const text = src(IDS_FILE);
    for (const id of frozen.ids) if (!idFile[id]) {
      const to = mig.map[id];
      if (!to || !idFile[to]) fail('SKILL_ID_REMOVED', { unit: 'skills', file: IDS_FILE, line: lineOf(text, text.indexOf(`"${id}"`)), id }, to ? `migrates to ${to}, which is not registered` : 'frozen id no longer registered, and not in the migration map', id, to ? `${MIGRATIONS_FILE}: ${id} → ${to}` : MIGRATIONS_FILE);
    }
    const fresh = Object.keys(idFile).filter(id => !frozen.ids.includes(id));
    if (process.argv.includes('--freeze-ids')) freeze = () => {   // written at the end, and only on a clean run
      if (fails) { console.log(`not frozen: ${fails} failure${fails === 1 ? '' : 's'} (--freeze-ids writes ${IDS_FILE} only when check.mjs passes)`); return; }
      if (fresh.length) { frozen.ids = [...frozen.ids, ...fresh].sort(); writeFileSync(root + IDS_FILE, JSON.stringify(frozen, null, 2) + '\n'); }
      console.log(`froze ${fresh.length} new skill id${fresh.length === 1 ? '' : 's'}${fresh.length ? ': ' + fresh.join(', ') : ''}`);
    }; else if (fresh.length) console.log(`note: ${fresh.length} skill id${fresh.length === 1 ? '' : 's'} not frozen yet (the conductor freezes them after the merge: node docs/lessons/check.mjs --freeze-ids): ${fresh.join(', ')}`);
  }
}

/* the review page mixes the mastered skills of every published lesson (tools/pages.json "units") and of the older skills files, so it
   loads each of those files. Its lists are written from each lesson's own entry, and every lesson has one, published or not */
{
  const text = src(REVIEW_PAGE), loaded = new Set([...text.matchAll(/JetLessonPaths\.loadUnit\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/'([^']+)'/g)].map(a => a[1])));
  const published = new Set(readJSON('tools/pages.json').units.map(u => u.src + '/')), waiting = [];
  for (const f of SKILL_FILES) {
    if (MODULE_UNITS.includes(dirOf(f)) && !published.has(dirOf(f))) { waiting.push(unitName(dirOf(f))); continue; }
    if (!loaded.has(f)) fail('REVIEW_SKILLS_MISSING', { dir: dirOf(f), unit: unitName(dirOf(f)), file: REVIEW_PAGE, line: lineOf(text, text.indexOf('JetLessonPaths.loadUnit')) }, 'skills file not loaded by the review page', f, 'loadUnit addresses in ' + REVIEW_PAGE);
  }
  for (const dir of MODULE_UNITS) for (const b of entryOf(dir).bad) fail('REVIEW_ENTRY', { dir, unit: unitName(dir), file: dir + ENTRY }, 'the lesson\'s entry for the review page', b, dir + ENTRY);
  const r = reviewPage(); for (const b of r.bad.filter(b => b.startsWith(REVIEW_PAGE))) fail('REVIEW_STALE', { unit: 'review', file: REVIEW_PAGE }, 'its lists cannot be written', b, REVIEW_PAGE);
  if (r.stale && !r.bad.length) fail('REVIEW_STALE', { unit: 'review', file: REVIEW_PAGE }, 'not what the lessons\' entries give: one is missing, doubled or wrong', REVIEW_PAGE, 'node tools/build-review.mjs --check');
  if (waiting.length) console.log(`note: not on the review page until published (tools/pages.json): ${waiting.join(', ')}`);
}

/* waivers name a known code and the unit's own skill ids or steps, each with a reason */
for (const [dir, al] of Object.entries(ALLOW)) {
  const file = dir + 'check-allow.json', w = { dir, unit: unitName(dir), file };
  if (al.error || typeof al !== 'object' || Array.isArray(al)) { fail('ALLOW_BAD', w, 'not a JSON object', al.error || al, file); delete ALLOW[dir]; continue; }
  const nSteps = lessonOf[dir]?.steps.length || 0, own = new Set([...(unitIds[dir] || []), ...Array.from({ length: nSteps }, (_, i) => `step ${i + 1}`)]);
  for (const [code, ids] of Object.entries(al)) {
    if (!FIX[code] || NO_WAIVE.includes(code)) { fail('ALLOW_BAD', w, 'code cannot be waived', code, 'the codes in FIX, less the platform ones'); continue; }
    for (const [id, why] of Object.entries(ids || {})) if (!own.has(id) || typeof why !== 'string' || why.trim().length < 10) fail('ALLOW_BAD', w, own.has(id) ? 'waiver without a reason' : 'waiver for an id that is not this unit\'s', `${code}: ${id}`, [...own].join(', '));
  }
}

/* links: every page and lesson link resolves; unit pages load the runtime only through kit/lesson/paths.js */
{
  const exists = p => { try { return statSync(p).isFile(); } catch { return false; } };
  const htmlIn = dir => readdirSync(root + dir).filter(f => f.endsWith('.html')).map(f => dir + f);
  const pages = [...new Set([...UNITS.flatMap(htmlIn), ...htmlIn('docs/lessons/'), ...htmlIn('docs/lessons/review/'),
    ...readdirSync(root + 'docs/lessons').filter(a => statSync(root + 'docs/lessons/' + a).isDirectory() && !['testing', 'voice', 'review'].includes(a))
      .flatMap(a => readdirSync(root + 'docs/lessons/' + a).filter(u => statSync(root + `docs/lessons/${a}/${u}`).isDirectory()).flatMap(u => htmlIn(`docs/lessons/${a}/${u}/`)))])];
  const rel = (from, v) => new URL(v, 'file://' + root + from).pathname;
  const local = v => v && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\$\{)/i.test(v);
  /* the runtime's folder also holds the resolver and the pictures library, which a unit page does load by a fixed path */
  const FIXED = ['kit/lesson/paths.js', ...PICS_SCRIPTS].map(f => root + f), inRuntime = p => p.startsWith(root + LESSON_RUNTIME) && !FIXED.includes(p);
  for (const f of pages) {
    const text = src(f), unit = f.split('/').slice(-2)[0], dir = dirOf(f), inModules = f.startsWith('modules/');
    const w = i => ({ dir, unit, file: f, line: lineOf(text, i) });
    const test = (i, v, p, what) => { links++; if (!exists(p)) fail('LINK_UNRESOLVED', w(i), what, v, p); };
    for (const m of text.matchAll(/(?<![\w-])(?:src|href)="([^"]*)"/g)) if (local(m[1])) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'relative src/href does not resolve');
    for (const m of text.matchAll(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/g)) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'redirect target does not resolve');
    for (const m of text.matchAll(/location\.replace\('([^']+)'/g)) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'redirect target does not resolve');
    for (const m of text.matchAll(/data-unit-href="([^"]*)"/g)) test(m.index, m[1], root + m[1].split(/[?#]/)[0], 'unit link does not resolve (a unit address from the site root)');
    for (const m of text.matchAll(/JetLessonPaths\.(loadRuntime|loadUnit|href|runtimeURL)\(([^)]*)\)/g)) for (const a of m[2].matchAll(/'([^']+)'/g)) {
      const runtime = /Runtime|runtimeURL/.test(m[1]), p = root + (runtime ? LESSON_RUNTIME : '') + a[1].split(/[?#]/)[0];
      if (!runtime && inRuntime(p)) fail('RUNTIME_VIA_UNIT', w(m.index), `JetLessonPaths.${m[1]} names a runtime file`, a[1], p);
      else test(m.index, a[1], p, runtime ? `runtime file does not resolve (in ${LESSON_RUNTIME})` : 'unit address does not resolve (from the site root)');
    }
    if (inModules) {
      if (!text.includes(`src="${PATHS_TAG}"`)) fail('PATHS_MISSING', w(-1), 'unit page does not include kit/lesson/paths.js by its fixed path', f, PATHS_TAG);
      for (const m of text.matchAll(/(?<![\w-])(?:src|href)="([^"]*)"/g)) if (local(m[1]) && inRuntime(rel(f, m[1]))) fail('RUNTIME_DIRECT', w(m.index), 'runtime file loaded by a direct path', m[1], rel(f, m[1]));
    }
  }
  /* no runtime override: every .js and .html in the unit folders, in LESSON_RUNTIME and kit/lesson/paths.js */
  const walk = d => readdirSync(root + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : /\.(?:js|html)$/.test(e.name) ? [d + e.name] : []);
  const OVR = [/['"]runtime['"]/g, /runtime=/g], NEAR = /location\.search|location\.href|URLSearchParams/;
  for (const f of [...new Set([...UNITS.flatMap(walk), ...walk(LESSON_RUNTIME), 'kit/lesson/paths.js'])]) {
    const text = src(f);
    for (const m of text.matchAll(OVR[0])) fail('RUNTIME_OVERRIDE', { dir: dirOf(f), unit: unitName(dirOf(f)), file: f, line: lineOf(text, m.index) }, 'a "runtime" key or parameter', m[0], 'quoted "runtime"');
    for (const m of text.matchAll(OVR[1])) if (NEAR.test(text.slice(Math.max(0, m.index - 300), m.index + 300))) fail('RUNTIME_OVERRIDE', { dir: dirOf(f), unit: unitName(dirOf(f)), file: f, line: lineOf(text, m.index) }, 'runtime= next to an address read', text.slice(m.index, m.index + 30), 'location.search / location.href / URLSearchParams within 300 characters');
  }
  /* a lesson's own links (back, next, the Symbols link, card buttons) are relative to its folder */
  for (const [dir, L] of Object.entries(lessonOf)) {
    const hrefs = [['back', L.back], ['next.href', L.next?.href], ['keyHref', L.keyHref], ...L.steps.map((s, i) => [`step ${i + 1} card cta`, s.card?.cta?.href])];
    for (const [k, v] of hrefs) if (local(v)) { links++; const p = rel(dir, v.split(/[?#]/)[0]); if (!exists(p)) fail('LINK_UNRESOLVED', { dir, unit: unitName(dir), file: dir + 'lesson.js' }, `lesson link ${k} does not resolve (relative to the unit folder)`, v, p); }
  }
}

/* skills: 300 seeded problems each */
{
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (const [id, k, ctx, f, line] of skillCtx) {
    const dir = dirOf(f), w = { dir, unit: unitName(dir), file: f, line, id };
    let shown = 0;
    const seen = new Map();   // variant key -> [how many it has, the ones that came up]
    const sample = [], solo = [], hard = new Map();   // each type of problem, as the runtime counts types (practice.js mustKinds: solo problems, never kind 'one'): has it a problem that is not easy?
    for (let i = 1; i <= 300; i++) {
      problems++;
      const p = k.gen(rng(i * 7919)), seed = `seed ${i}`;
      if (p.variant && p.variant !== 'one') { const [key, v] = p.variant.split(':'), e = seen.get(key) || seen.set(key, [p.nForms, new Set()]).get(key); e[1].add(v); }
      if (/undefined|NaN|Infinity/.test(JSON.stringify(p))) { if (fail('SKILL_BROKEN_VALUE', w, 'broken value in a problem', (JSON.stringify(p).match(/.{0,40}(?:undefined|NaN|Infinity).{0,20}/) || [''])[0], seed)) break; }
      if (!p.ctx || !p.hints?.length) { if (fail('SKILL_NO_HINTS', w, 'no context or hints', { ctx: !!p.ctx, hints: p.hints?.length || 0 }, seed)) break; }
      sample.push(p);
      if (k.kind === 'formula') {
        try { if (!ctx.LP.sameFormula(p.expr, p.expr, p.vars)) fail('SKILL_FORMULA', w, 'formula does not evaluate', p.expr, seed); (p.traps || []).forEach(([t, m]) => { if (ctx.LP.sameFormula(t, p.expr, p.vars)) fail('SKILL_FORMULA', w, 'formula trap equals the answer: ' + m, t, seed); }); }
        catch (e) { fail('SKILL_FORMULA', w, 'formula broken: ' + e.message, p.expr, seed); }
        if (!p.show) fail('SKILL_NO_SHOW', w, 'no worked form', p.show, seed);
        continue;
      }
      if (!(p.tol > 0) || !p.unit || !p.sense) { if (fail('SKILL_FIELDS', w, 'tolerance, unit or sense check missing', { tol: p.tol, unit: p.unit, sense: !!p.sense }, seed)) break; }
      if (p.whole && !Number.isInteger(p.ans)) { if (fail('SKILL_FIELDS', w, 'whole: true, but the answer is not a whole number', p.ans, seed)) break; }
      const last = p.steps[p.steps.length - 1];
      if (Math.abs(last.v - p.ans) > 1e-9 * Math.max(1, Math.abs(p.ans))) { if (fail('SKILL_LAST_STEP', w, 'last step is not the answer', { last: last.v, ans: p.ans }, seed)) break; }
      if (p.steps.some(s => !s.label || !s.show || s.unit === undefined)) { if (fail('SKILL_STEP_FIELDS', w, 'a step lacks a label, working or unit', p.steps.findIndex(s => !s.label || !s.show || s.unit === undefined) + 1, seed)) break; }
      if (p.traps.some(([t]) => Math.abs(t - p.ans) <= p.tol)) { if (fail('SKILL_TRAP_COLLIDES', w, 'trap collides with the answer', p.traps.find(([t]) => Math.abs(t - p.ans) <= p.tol), `${seed}, answer ${p.ans} ± ${p.tol}`)) break; }
      { const i = p.steps.findIndex((s, j) => s.whole && (!Number.isInteger(s.v) || j === p.steps.length - 1 && !p.whole)); if (i >= 0 && fail('SKILL_STEP_FIELDS', w, i === p.steps.length - 1 && !p.whole ? 'whole: true on the last step: put it on the problem, so that the final box asks for a whole number too' : 'a step says whole: true, but its value is not a whole number', p.steps[i].v, seed)) break; }
      if (k.verify && Math.abs(k.verify(p) - p.ans) > p.tol) { if (fail('SKILL_VERIFY', w, 'independent check disagrees', { verify: k.verify(p), gen: p.ans }, seed)) break; }
      if (p.ans <= 0 && fail('SKILL_ANS_NOT_POSITIVE', w, 'answer not positive', p.ans, seed)) break;
      shown += p.traps.length;
    }
    if (sample.length >= 300) for (const [key, [n, got]] of seen) if (got.size < n) fail('SKILL_VARIANT_UNSEEN', w, `only ${got.size} of the ${n} variants of "${key}" ever come up`, [...got].join(', '), '300 seeds');
    /* a learner's path: a worked and a first guided item (o.first), then on their own. Every variant comes up within two rounds */
    if (sample.length >= 300) { for (const i of [1, 2]) k.gen(rng(i * 7919), { first: true });
      const next = new Map(); for (let i = 3, n = 1; i < 3 + 2 * n; i++) { const p = k.gen(rng(i * 7919)); if (!p.variant || p.variant === 'one') break; n = Math.max(n, p.nForms); const [key, v] = p.variant.split(':'), e = next.get(key) || next.set(key, [p.nForms, new Set()]).get(key); e[1].add(v); }
      for (const [key, [n, got]] of next) if (got.size < n) fail('SKILL_VARIANT_UNSEEN', w, `after the worked and first guided items, only ${got.size} of the ${n} variants of "${key}" come up in ${2 * n} problems`, [...got].join(', '), 'first, first, then plain'); }
    if (k.kind !== 'formula' && shown === 0) fail('SKILL_NO_TRAPS', w, 'never offers a named-mistake reply', 0, '300 seeds');
    for (let i = 1; i <= 300; i++) { const q = k.gen(rng(i * 7919), { solo: true }); if (q && q.kind && q.kind !== 'one') hard.set(q.kind, hard.get(q.kind) || !q.easy); if (q) solo.push(q); }
    for (const [kind, ok] of hard) if (!ok) fail('SKILL_TYPE_ALL_EASY', w, `type "${kind}" has only easy problems, so it can never be done and the skill can never be mastered`, kind, '300 seeds');
    /* m1's panel failure classes, for skills that live with a unit page (the v1 f1 skills wait for the f1 re-cut) */
    if (existsSync(root + dir + 'index.html')) for (const [, where, field, said] of lostText(problemParts(k, [...sample, ...solo]), new Set([...readBy(dir), ...readFields([String(k.stage || '')])])))   /* a skill's own stage() draws the problem's picture */ fail('LOST_TEXT', w, `${where}: nothing reads "${field}"`, said, 'the runtime, index.html, watch.html');
    if (existsSync(root + dir + 'index.html')) for (const [code, what, value, tried] of skillClasses(id, k, sample, ctx, { keyText: keyOf(src(dir + 'index.html')) })) fail(code, w, what, value, tried);
  }
}
/* the runtime's answer readers (K3): cases the pilot units' panels found read wrongly, pinned in node.
   A typed unit is read (31.04 N is not 31.04 kN); 9.50 has 3 significant figures; a formula note comes only from the
   question being answered (m1's P/ṁ note never shows in another unit) */
{
  const L = context().LP, w = { unit: 'runtime', file: RUNTIME_SCRIPTS[0] }, P = 'Your expression for P/ṁ', has = (x, k) => !!x && k in x;
  const cases = [
    ['31.04 N where kN is asked is a wrong unit, named', () => has(L.unitCheck('31.04 N', 'kN'), 'wrong') && /in N\b.*kN/.test(L.unitCheck('31.04 N', 'kN').wrong)],
    ['31040 N where kN is asked is a wrong unit', () => has(L.unitCheck('31040 N', 'kN'), 'wrong')],
    ['a bare number is allowed', () => L.unitCheck('31.04', 'kN') === null],
    ['the unit asked for is allowed, in any case or spelling', () => ['31.04 kN', '31.04 kn', '31.04 KN', 'F = 31.04 kN'].every(x => L.unitCheck(x, 'kN') === null) && L.unitCheck('300 J/kgK', 'J/(kg·K)') === null && L.unitCheck('5 m²/s²', 'J/kg') === null],
    ['mW is not MW', () => has(L.unitCheck('2 mW', 'MW'), 'wrong')],
    ['a unit on an answer with no unit is wrong', () => has(L.unitCheck('1.2 kN', '(ratio, no unit)'), 'wrong') && has(L.unitCheck('45 %', ''), 'wrong')],
    ['text that is not a unit is asked about, not marked', () => has(L.unitCheck('31 thrust', 'kN'), 'ask')],
    ['a plural unit is that unit, not a unit times seconds (a real s, as in m/s and kg/s, stays)', () => [['5 lbs/h', 'lb/h'], ['5 kgs', 'kg'], ['5 mins', 'min'], ['5 kts', 'kt'], ['5 hrs', 'h'], ['5 hr', 'h'], ['5 bars', 'bar'], ['5 revs', 'rev']].every(([x, u]) => L.unitCheck(x, u) === null)
      && ['m/s', 'kg/s', 'N·s', 'm²/s²'].every(u => L.unitCheck('5 ' + u, u) === null) && has(L.unitCheck('5 kg/s', 'kg'), 'wrong') && has(L.unitCheck('5 m/s', 'm'), 'wrong')],
    ['a plural unit of another size is a conversion, not another quantity', () => /Convert it to kg/.test(L.unitCheck('5 lbs', 'kg')?.wrong || '') && /Convert it to s/.test(L.unitCheck('5 mins', 's')?.wrong || '')],
    ['≈ and about before the number: the unit is still read', () => has(L.unitCheck('≈ 31 N', 'kN'), 'wrong') && has(L.unitCheck('about 31 N', 'kN'), 'wrong') && has(L.unitCheck('F ≈ 31 N', 'kN'), 'wrong') && L.unitCheck('≈ 31 kN', 'kN') === null && L.nums('about 31 N')[0] === 31],
    ['1e3 and 9.5e2 are numbers, not a unit', () => L.unitCheck('1e3', 'kN') === null && L.unitCheck('9.5e2', 'kN') === null && L.nums('1e3')[0] === 1000 && L.nums('9.5e2')[0] === 950 && has(L.unitCheck('9.5e2 N', 'kN'), 'wrong')],
    ['9.50 and 0.950 have 3 significant figures', () => L.sigFigs('9.50') === 3 && L.sigFigs('0.950') === 3 && L.sigFigs('9,50') === 3],
    ['a correct rounding to 1 or 2 figures gets the free reminder; a cut-off, a wrong number and an exact one do not', () => [['57', 57.4], ['0.85', 0.8462], ['-0.23', -0.2314], ['-0.14', -0.135], ['190', 188.2], ['2 kN', 1.53], ['0,85', 0.8462]].every(([t, a]) => /^Close: /.test(L.fewFigures(t, parseFloat(t.replace(',', '.')), a) || '')) && [['100', 173], ['37', 37.9], ['57.4', 57.38], ['0.24', 0.24], ['46', 44.9]].every(([t, a]) => L.fewFigures(t, +t, a) === null)],
    ['a power of ten far from the answer is not a rounding of it', () => [['1000', 593.66], ['1000', 504], ['10', 5.985], ['1', 0.55], ['100', 52.19], ['0.1', 0.055], ['10.0', 9.6]].every(([t, a]) => L.roundedTo(t, +t, a) === 0 && L.fewFigures(t, +t, a) === null)],
    ['a rounding that carries up to the next power of ten is one', () => [['1000', 996], ['1000', 950.5], ['10', 9.96], ['1.0', 0.97], ['-10', -9.96]].every(([t, a]) => /^Close: /.test(L.fewFigures(t, +t, a) || '')) && L.roundedTo('10.0', 10, 9.96) === 3 && L.roundedTo('1.00', 1, 0.996) === 3],
    ['the formula keys are the question\'s own variables, in its order, then the signs', () => { const keys = (v, t) => [...L.formulaHelp(Object.fromEntries(v.map(x => [x, [1, 2]])), t).matchAll(/data-sym="([^"]*)"/g)].map(m => m[1]).join(' '), S = ' π + − × ÷ ( ) ^ ² √';
      return keys(['T3', 'cp', 'T2'], 'Write the work using cp, T₂ and T₃.') === 'cp T₂ T₃' + S && keys(['t1', 'phi', 'psi'], 'Write <strong>tan β₂</strong> using ψ, φ and tan β₁.') === 'ψ φ tan β₁' + S && keys(['cp', 'T1', 'T2'], 'Write cp ln(T2/T1).') === 'cp T₂ T₁ ln' + S && /too: <code>V0<\/code> <code>Vt1<\/code>/.test(L.formulaHelp({ V1: [1, 2], V0: [1, 2] }, 'using V₀ and Vθ₁')); }],
    ['J6: a formula is tested inside each variable\'s own range', () => { const vars = { a: [0.2, 0.3], b: [900, 1700] }, V = L.testValues(vars, 6); return V.length === 6 && V.every(v => v.a >= 0.2 && v.a <= 0.3 && v.b >= 900 && v.b <= 1700) && Math.max(...V.map(v => v.b)) - Math.min(...V.map(v => v.b)) > 200; }],
    ['J6: the board\'s spoken name has no markup', () => L.boardText('q<sub>out</sub>') === 'q out' && L.boardText('r<sup>power</sup>') === 'r to the power power' && L.boardText('Δh₀') === 'Δh₀' && L.boardText('a < b') === 'a < b'],
    ['a small t2 is T₂ where the question has T₂, and never where it has tan β₂', () => { const T = { cp: [900, 1200], T1: [250, 400], T2: [450, 950] }, B = { U: [200, 400], Cx: [100, 200], t2: [0.2, 1] }; return ['cp*(t2 - t1)', 'cp(t₂ − t₁)', 'cp*(t_2-T1)'].every(x => L.formulaMatch(x, 'cp*(T2 - T1)', T) === true) && L.sameFormula('cp*(t1 - t2)', 'cp*(T1 - T2)', T) && L.formulaMatch('U - Cx*t2', 'U - Cx*t2', B) === true && L.formulaMatch('U − Cx tan β₂', 'U - Cx*t2', B) === true; }],
    ['9500 and 9.5 have 2 significant figures', () => L.sigFigs('9500') === 2 && L.sigFigs('9.5') === 2],
    ['the P/ṁ note never shows without its question', () => !L.formulaHint('m*(Vj - V0)') && !L.formulaHint('m*(Vj - Vo)', { text: 'Write the net thrust F.', vars: { m: [1, 2], Vj: [1, 2], V0: [1, 2] } })?.startsWith(P)],
    ['the P/ṁ note shows on the P/ṁ question', () => (L.formulaHint('m*w*(r2*V2 - r1*V1)', { text: 'Write the power per kilogram, P/ṁ, using ω, r₁, r₂, Vθ₁ and Vθ₂.', vars: { w: [1, 2], r1: [1, 2], r2: [1, 2], V1: [1, 2], V2: [1, 2] } }) || '').startsWith(P)],
    ['a letter o typed for a zero is named', () => /V₀ ends in a zero/.test(L.formulaHint('m*(Vj - Vo)', { text: 'Write F.', vars: { m: [1, 2], Vj: [1, 2], V0: [1, 2] } }) || '')],
    ['a question\'s own formula note comes first', () => L.formulaHint('x', { text: 'P/ṁ', vars: {}, formulaHint: () => 'own note' }) === 'own note']
  ];
  const draws = () => vm.runInContext('[Math.random(), Math.random(), Math.random()].join()', context());
  if (draws() !== draws()) fail('CHECK_NOT_REPEATABLE', { unit: 'checker', file: 'docs/lessons/check.mjs' }, 'the variant shuffle differs between runs', '', '2 sandboxes');
  for (const [what, ok] of cases) { let r = false; try { r = ok(); } catch (e) { r = false; } if (!r) fail('RUNTIME_READER', w, what, '', 'docs/lessons/check.mjs runtime readers'); }
}
/* symlinks: a unit folder or the voice cache holds real files only (a link would get round RUNTIME_DIRECT and lane-diff) */
{
  const walk = d => readdirSync(root + d, { withFileTypes: true }).flatMap(e => e.isSymbolicLink() ? [d + e.name] : e.isDirectory() ? walk(d + e.name + '/') : []);
  /* a symlinked unit folder is not a directory to the unit scan, so it would be skipped silently: list each lessons/ folder's own links too */
  const linkTo = f => { try { return realpathSync(root + f).replace(root, ''); } catch { return '(broken link)'; } };
  const mods = existsSync(root + 'modules/') ? readdirSync(root + 'modules/', { withFileTypes: true }) : [];
  /* a module folder that is itself a link: everything under it would come from somewhere else */
  for (const e of mods.filter(e => e.isSymbolicLink())) fail('SYMLINK', { dir: 'modules/', unit: e.name, file: 'modules/' + e.name }, 'a symlinked module folder', linkTo('modules/' + e.name), 'lstat');
  const lessonsDirs = mods.filter(e => e.isDirectory()).map(e => `modules/${e.name}/lessons/`).filter(d => existsSync(root + d));
  /* dot-folders are skipped by the unit scan (kit/lesson/paths.mjs), so one must not be committed */
  for (const d of lessonsDirs) for (const e of readdirSync(root + d, { withFileTypes: true })) if (e.name.startsWith('.') && e.isDirectory())
    fail('DOT_FOLDER', { dir: d, unit: e.name, file: d + e.name + '/' }, 'a dot-folder in a lessons folder (never scanned)', e.name, 'readdir');
  const top = lessonsDirs.flatMap(d => readdirSync(root + d, { withFileTypes: true }).filter(e => e.isSymbolicLink()).map(e => [d, d + e.name]));
  for (const [d, f] of top) { const to = linkTo(f); fail('SYMLINK', { dir: d, unit: f.split('/').pop(), file: f }, 'a symlinked unit folder (the unit scan skips it)', to, 'lstat'); }
  for (const d of [...UNITS, 'docs/lessons/voice/cache/']) if (existsSync(root + d)) for (const f of walk(d)) {
    let to = '?'; try { to = realpathSync(root + f).replace(root, ''); } catch { to = '(broken link)'; }
    fail('SYMLINK', { dir: d, unit: unitName(d), file: f }, 'a symlink', to, 'lstat');
  }
}
/* stale waivers: every check-allow.json entry must still match a failure it waives */
for (const [dir, al] of Object.entries(ALLOW)) for (const [code, ids] of Object.entries(al || {})) {
  if (!FIX[code] || NO_WAIVE.includes(code)) continue;   // reported as ALLOW_BAD
  for (const id of Object.keys(ids || {})) if (!usedWaivers.has(`${dir}|${code}|${id}`)) fail('ALLOW_STALE', { dir, unit: unitName(dir), file: dir + 'check-allow.json' }, 'waiver matches no failure', `${code}: ${id}`, 'every check in this run');
}
if (freeze) freeze();
if (long.length) console.log(long.join('\n'));
if (v1.length) console.log(`note: v1 lessons, numbers not yet bound (plan v2 rule 10): ${v1.join(', ')}`);
console.log(`${lessons} lessons (${MODULE_UNITS.filter(d => scanned.has(d)).length} under modules/*/lessons), ${steps} steps, ${asks} questions; ${bound} shown numbers bound, ${refs} referee checks; ${SKILL_FILES.length} skills files, ${skillCtx.length} skills, ${problems} practice problems; ${links} links resolved; ${long.length} long steps without a question (warning); ${waived.size} waived (check-allow.json); ${fails} failures`);
process.exitCode = fails ? 1 : 0;
