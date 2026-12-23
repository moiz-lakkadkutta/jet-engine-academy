#!/usr/bin/env node
/* The unit factory (plan finish-2026-12-20, P1b): turns a unit brief into a lesson unit that is green before any content.
     node tools/new-unit.mjs <unit-id> --brief <path> [--module NN-name] [--dry-run] [--force]
     node tools/new-unit.mjs <unit-id> --steps    what is left to register the unit at its merge (reads only)
     node tools/new-unit.mjs --self-test          the factory in a temp copy of the repo (cleaned up in finally)
   The brief format is docs/lessons/brief.template.md (m1 as the worked example). The id's letter picks the module from
   the table in kit/reference/GLOSSARY.md ("Lesson unit ids and modules"); --module overrides it.
   Order: read and validate everything (args, brief, module, ids, primitives, the target), print every problem as one
   line `NEW_UNIT_<CODE>: what · fix`, and only when there is none write the unit into a temp folder beside its home and
   rename it into place: no partial scaffold. An existing unit is refused without --force; with --force the old folder
   is swapped out and deleted only after the new one is in place.
   What it writes (templates in tools/unit-template/): calc.js, lesson.js, pics/common.js, skills.js (one placeholder
   generator per brief skill, by kind), index.html (the m1 unit page, made generic), watch.html, test/unit-page.mjs and
   brief.md. It also adds the unit's skills file and the link back to its Practise to the review page's hand-kept
   lists (check.mjs REVIEW_SKILLS_MISSING, kit/course/test.js); that link is the authored page, the only one there is before
   the merge, and --steps prints the built page's link to put in its place. So the conductor runs the factory and merges the skeleton before the U-lane starts (CREW.md, "U-lane quick start").
   Exit codes: 0 written (or the dry run is clean), 1 the brief or the target is refused, 2 usage. */
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, rmSync, readdirSync, cpSync, mkdtempSync, symlinkSync, statSync, realpathSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..') + '/';
const CORE = ['P1', 'P2', 'P4', 'P5', 'P6'];
const KINDS = ['number', 'formula'];
const REVIEW_PAGE = 'docs/lessons/review/index.html';

/* ---------- the brief ---------- */
const section = (md, re) => { const lines = md.split('\n'), i = lines.findIndex(l => /^## /.test(l) && re.test(l)); if (i < 0) return null; const j = lines.findIndex((l, k) => k > i && /^## /.test(l)); return { head: lines[i], body: lines.slice(i + 1, j < 0 ? undefined : j).join('\n').trim() }; };
const field = (md, name) => { const m = md.match(new RegExp(`\\*\\*${name}[^*]*\\*\\*:?\\s*(.+)`)); return m ? m[1].trim() : null; };
const ticks = s => [...(s || '').matchAll(/`([^`]+)`/g)].map(m => m[1]);
/* a markdown table as rows of cells, keyed by the header */
function table(body) {
  const rows = (body || '').split('\n').filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
  if (rows.length < 2) return [];
  const head = rows[0].map(h => h.toLowerCase());
  return rows.slice(1).filter(r => !r.every(c => /^:?-+:?$/.test(c))).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}
export function parseBrief(md) {
  md = md.replace(/<!--[\s\S]*?-->/g, '');   // the template's instructions are not fields
  const h1 = (md.match(/^# (.+)$/m) || [])[1] || '';
  const watch = section(md, /^## Watch/), skills = section(md, /^## Skills/), doS = section(md, /^## (Do|Design task)\b/), exit = section(md, /^## Exit level/);
  const review = section(md, /^## Review/), pers = section(md, /^## (Personas|Panel)\b/), hook = section(md, /^## Hook/);
  const minutes = (s => { const m = (s || '').match(/(?:≤|<=|at most|≈|about)\s*(\d+(?:\.\d+)?)\s*min/); return m ? +m[1] : null; })(watch && (watch.head + ' ' + watch.body.split('\n')[0]));
  const rows = table(skills && skills.body);
  const col = (r, ...names) => { for (const n of names) for (const k of Object.keys(r)) if (k === n || k.startsWith(n)) return r[k]; return ''; };
  const deck = field(md, 'Deck') || (doS && /not a simulator deck|no deck/i.test(doS.body) ? 'none' : null);
  const prim = field(md, 'New pics primitives');
  return {
    id: (h1.match(/^([a-z]\d+)\b/) || [])[1] || null,
    title: (h1.match(/["“]([^"”]+)["”]/) || [])[1] || null,
    module: (md.match(/module `(\d{2}-[a-z0-9-]+)`/) || [])[1] || null,
    chapter: field(md, 'Chapter'), beat: field(md, 'Act beat'),
    hook: hook && hook.body ? hook.body : null,
    minutes,
    skills: rows.map(r => ({ id: (ticks(col(r, 'id')).concat([col(r, 'id')]))[0], kind: col(r, 'kind').toLowerCase().replace(/[`*]/g, ''), title: col(r, 'skill', 'title', 'what').replace(/\*\*/g, '') })),
    design: doS ? ((doS.head + '\n' + doS.body).match(/["“]([^"”]+)["”]/) || [])[1] || doS.head.replace(/^## (Do|Design task)\b[^:]*:?\s*/, '').trim() || null : null,
    deck,
    exit: (exit && (exit.body.match(/\bL[1-4]\b/) || [])[0]) || (md.match(/exit level \*\*(L[1-4])\*\*/i) || [])[1] || null,
    review: review ? (/^none\b/i.test(review.body) ? [] : ticks(review.body).filter(x => /^[a-z]\d+\.[A-Za-z][A-Za-z0-9]*$/.test(x))) : [],
    personas: pers ? [...new Set([...pers.body.matchAll(/\bP(\d+)\b/g)].map(m => 'P' + m[1]))] : null,
    primitives: prim == null ? null : /^none\b/i.test(prim) ? [] : ticks(prim).length ? ticks(prim) : ['?' + prim]
  };
}

/* ---------- the repo's facts ---------- */
function moduleTable(root) {
  const g = readFileSync(root + 'kit/reference/GLOSSARY.md', 'utf8'), s = section(g, /^## Lesson unit ids and modules/);
  return Object.fromEntries(table(s ? s.body : '').map(r => [ticks(r.prefix)[0], ticks(r['module folder'])[0]]));
}
function picsNames(root) {
  if (!existsSync(root + 'kit/lesson/pics.js')) return new Set();
  const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
  try { vm.runInContext(readFileSync(root + 'kit/lesson/pics.js', 'utf8'), ctx); } catch { return new Set(); }
  return new Set(Object.keys(ctx.JetPics || {}));
}
function registeredIds(root, skip) {
  const ids = new Set(JSON.parse(readFileSync(root + 'docs/lessons/skill-ids.json', 'utf8')).ids || []);
  const scan = d => existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? scan(d + e.name + '/') : e.name === 'skills.js' && d !== skip ? [d + e.name] : []) : [];
  for (const f of [...scan(root + 'modules/'), ...scan(root + 'docs/lessons/')]) for (const m of readFileSync(f, 'utf8').matchAll(/\bS\[(['"])([^'"]+)\1\]\s*=(?!=)/g)) ids.add(m[2]);
  return ids;
}

/* ---------- validate: every problem, before anything is written ---------- */
export function plan(root, id, o) {
  const errs = [], E = (code, what, fix) => errs.push({ code, what, fix });
  if (!/^[a-z]\d{1,2}$/.test(id || '')) { E('NEW_UNIT_ID', `bad unit id "${id}"`, 'a unit id is its act letter and number, e.g. t1, c12 (kit/reference/GLOSSARY.md, "Lesson unit ids and modules")'); return { errs }; }
  const table = moduleTable(root), mod = o.module || table[id[0]];
  if (!mod) { E('NEW_UNIT_MODULE', `no module for the prefix "${id[0]}"`, `use a prefix from the GLOSSARY table (${Object.keys(table).join(', ')}) or pass --module NN-name`); return { errs }; }
  if (!/^\d{2}-[a-z0-9-]+$/.test(mod) || !existsSync(root + 'modules/' + mod)) { E('NEW_UNIT_MODULE', `module folder modules/${mod}/ not found`, 'pass --module with an existing folder name, e.g. 02-thermofluids'); return { errs }; }
  const dir = `modules/${mod}/lessons/${id}/`;
  if (!existsSync(o.brief)) { E('NEW_UNIT_BRIEF', `brief not found: ${o.brief}`, 'write the brief from docs/lessons/brief.template.md and pass its path'); return { errs }; }
  const b = parseBrief(readFileSync(o.brief, 'utf8'));
  if (b.id !== id) E('NEW_UNIT_ID', `the brief is for "${b.id}", not "${id}"`, 'the brief\'s first heading starts with the unit id: # <id> · brief: "<title>"');
  if (b.module && !o.module && b.module !== mod) E('NEW_UNIT_MODULE', `the brief says module ${b.module}, the GLOSSARY table says ${mod}`, 'fix the brief, or pass --module to override the table');
  const need = { title: 'the title in quotes in the first heading', chapter: '**Chapter:** (design/story.md)', beat: '**Act beat:**', hook: '## Hook', minutes: '"≤ N min" in the ## Watch heading', design: '## Do with the design task\'s title in quotes', deck: '**Deck:** none, or the #deck= the Do uses', exit: '## Exit level with L1 to L4', personas: '## Personas', primitives: '**New pics primitives:** none, or `names`' };
  for (const [k, fix] of Object.entries(need)) if (b[k] == null || b[k] === '') E('NEW_UNIT_FIELD', `the brief has no ${k}`, 'add ' + fix + ' (docs/lessons/brief.template.md)');
  if (b.minutes > 4) E('NEW_UNIT_WATCH', `Watch of ${b.minutes} min`, 'one Watch of at most 4 minutes to listen (plan, "Unit template" step 1): cut, or split the unit');
  if (b.skills.length < 3 || b.skills.length > 6) E('NEW_UNIT_SKILLS', `${b.skills.length} skills in the ## Skills table`, 'a unit has 3 to 6 skills, one row each with Id, Kind and Skill');
  const known = registeredIds(root, root + dir), seen = new Set();
  for (const s of b.skills) {
    if (!new RegExp(`^${id}\\.[a-z][A-Za-z0-9]*$`).test(s.id || '')) E('NEW_UNIT_SKILL_ID', `skill id "${s.id}"`, `skill ids are ${id}.<name>: a lower-case letter, then letters and digits`);
    else if (seen.has(s.id)) E('NEW_UNIT_SKILL_ID', `skill id "${s.id}" twice`, 'one row per skill');
    else if (known.has(s.id)) E('NEW_UNIT_SKILL_ID', `skill id "${s.id}" is already registered or frozen`, 'ids are frozen: choose a new name (docs/lessons/skill-ids.json)');
    seen.add(s.id);
    if (!KINDS.includes(s.kind)) E('NEW_UNIT_SKILL_KIND', `skill ${s.id}: kind "${s.kind}"`, `Kind is ${KINDS.join(' or ')}`);
    if (!s.title) E('NEW_UNIT_FIELD', `skill ${s.id} has no title`, 'fill the Skill column');
  }
  if (b.exit && !/^L[1-4]$/.test(b.exit)) E('NEW_UNIT_FIELD', `exit level ${b.exit}`, 'L1 to L4 (narrated-lessons §2 rule 12)');
  for (const r of b.review) if (!known.has(r)) E('NEW_UNIT_REVIEW', `review skill "${r}" is not registered`, 'the Check uses built skills only: name a registered id or write "none"');
  if (b.personas) { const extra = b.personas.filter(p => !CORE.includes(p)); if (extra.length !== 2) E('NEW_UNIT_PERSONAS', `${extra.length} extra personas (${extra.join(', ') || 'none'})`, `name exactly 2 beyond the core ${CORE.join(', ')} (plan, "Unit template" step 4)`); }
  if (b.primitives) {
    const have = picsNames(root);
    for (const p of b.primitives) {
      if (p.startsWith('?')) E('NEW_UNIT_PRIMITIVE', `new pics primitives written as prose: "${p.slice(1, 70)}"`, 'list them as `JetPics` names in backticks, or none (kit/README.md, "Pictures library")');
      else if (!have.has(p)) E('NEW_UNIT_PRIMITIVE', `pics primitive "${p}" is not in the library`, `the conductor adds ${p} to the pics library first (kit/lesson/pics.js), then the factory runs`);
    }
  }
  if (existsSync(root + dir) && !o.force) E('NEW_UNIT_EXISTS', `${dir} exists`, 'pass --force to replace the whole unit (its work is lost), or pick another id');
  return { errs, b, mod, dir };
}

/* ---------- render ---------- */
const T = f => readFileSync(HERE + '/unit-template/' + f, 'utf8');
const fill = (s, v) => s.replace(/\{\{(\w+)\}\}/g, (m, k) => k in v ? v[k] : m);
export function render(p, date) {
  const { b, dir } = p, id = b.skills.length ? p.b.id : '', ID = id.toUpperCase();
  const pre = b.review, n0 = pre.length ? 2 : 1;
  const v = {
    id, ID, title: b.title, watch: String(b.minutes), date, dir, design: b.design,
    n_watch: n0, n_practise: n0 + 1, n_do: n0 + 2, n_skills: b.skills.length,
    PRE: JSON.stringify(pre).replace(/"/g, "'"), SKILL_IDS: JSON.stringify(b.skills.map(s => s.id)).replace(/"/g, "'"), FIRST: `'${b.skills[0].id}'`,
    CHECK_SECTION: pre.length ? `  <section class="part" id="check"><h2>1 · Check what you already know</h2><p class="why">${pre.length} question${pre.length > 1 ? 's' : ''} from earlier units, on your own. If you miss one, you get a link to the lesson that teaches it.</p><div class="mount"></div></section>\n` : '',
    OUTCOMES: b.skills.map(s => `      <li>Placeholder outcome for this skill. <span class="opt">${s.title.replace(/</g, '&lt;')}</span></li>`).join('\n'),
    PICS_TAGS: '<script src="pics/common.js"></script>',
    SKILLS: b.skills.map(s => fill(T(`skill-${s.kind}.js`), { sid: s.id, stitle: JSON.stringify(s.title), id })).join('\n')
  };
  const files = { 'calc.js': 'calc.js', 'lesson.js': 'lesson.js', 'pics/common.js': 'pics/common.js', 'skills.js': 'skills.js', 'index.html': 'index.html', 'watch.html': 'watch.html', 'test/unit-page.mjs': 'test/unit-page.mjs' };
  return Object.fromEntries(Object.entries(files).map(([to, from]) => [to, fill(T(from), v)]));
}
/* the review page loads every skills file by hand (check.mjs REVIEW_SKILLS_MISSING), and lists by hand where a missed skill is
   practised again: add this unit's to both. null: both are there */
function reviewPage(root, id, dir) {
  const was = readFileSync(root + REVIEW_PAGE, 'utf8'), want = `'${dir}skills.js'`; let s = was;
  if (!s.includes(want)) {
    const m = s.match(/JetLessonPaths\.loadUnit\(([^)]*)\)/);
    if (!m) return { error: 'no JetLessonPaths.loadUnit(...) call on the review page' };
    s = s.replace(m[0], () => `JetLessonPaths.loadUnit(${m[1]}, ${want})`);
  }
  const u = s.match(/(JetPractice\.review\([^{]*\{ units: \{)([^}]*?)( \})/);
  if (!u) return { error: 'no JetPractice.review(..., { units: { ... } }) list on the review page' };
  if (!new RegExp(`\\b${id}: `).test(u[2])) s = s.replace(u[0], () => `${u[1]}${u[2]}, ${id}: JetLessonPaths.href('${dir}index.html#practise')${u[3]}`);
  return s === was ? null : s;
}

/* ---------- at the merge: what is left to register, with the lines to paste ----------
   Printed, not done: freezing cannot be undone and takes every unfrozen id in the tree, and the minutes are a decision. */
export function steps(root, id) {
  const mod = readdirSync(root + 'modules').find(m => existsSync(`${root}modules/${m}/lessons/${id}/index.html`)); if (!mod) return null;
  const dir = `modules/${mod}/lessons/${id}`, out = `modules/${mod}/units/${id}.html`, page = readFileSync(`${root}${dir}/index.html`, 'utf8'), J = f => JSON.parse(readFileSync(root + f, 'utf8'));
  const list = n => [...((page.match(new RegExp(`\\b${n} = \\[([^\\]]*)\\]`)) || [])[1] || '').matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]), q = a => a.map(x => `'${x}'`).join(', ');
  const skills = list('SKILLS'), deep = list('DEEP'), frozen = J('docs/lessons/skill-ids.json').ids, unfrozen = [...skills, ...deep].filter(x => !frozen.includes(x));
  const title = ((page.match(/<h1><span class="uid">[^<]*<\/span> · (.*?)<\/h1>/) || [])[1] || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\\']/g, '\\$&');
  const gate = new RegExp(`SKILLS\\.length && st\\.done\\['${id}\\.design'\\]`).test(page) ? [`${id}.design`] : [], min = +(page.match(/About \d+ to (\d+) min in total/) || [])[1] || 0;
  /* what it cannot read must not look finished: an empty list has nothing left to freeze */
  const no = [!title && 'the title (<h1><span class="uid">id</span> · Title</h1>)', !skills.length && "the skills (SKILLS = ['id.name', ...])"].filter(Boolean);
  if (no.length) throw Object.assign(new Error(`cannot read ${no.join(' or ')} in ${dir}/index.html`), { code: 'NEW_UNIT_STEPS' });
  const gateNote = !gate.length && page.includes(`${id}.design`) ? `; check the gate: the page mentions ${id}.design, but not where it counts the unit as mastered` : '';
  const reg = J('tools/pages.json'), pages = reg.pages.filter(p => p.page && existsSync(`${root}${p.page}/page.json`)).map(p => ({ page: p.page, ...J(p.page + '/page.json') })).filter(p => (p.deps || []).includes('kit/course/course.js'));
  const card = pages.some(p => p.page === `modules/${mod}` && p.deps.includes('kit/course/unit-card.js')) ? `modules/${mod} then shows the unit's card` : `modules/${mod} has no unit card yet: give its Go-deeper step JetUnitCard.card(id, its key), as modules/05-turbomachinery/src does (40-ui.js, build.py, page.json deps)`;
  const review = readFileSync(root + REVIEW_PAGE, 'utf8').replace(/<!--[\s\S]*?-->/g, ''), link = `${id}: JetLessonPaths.href('${out}#practise')`, draft = `${id}: JetLessonPaths.href('${dir}/index.html#practise')`;   // the factory writes the skills file and the draft link (the authored page: the built one comes with the merge); a unit made before it did, or a merge that dropped one, needs them by hand
  return [
    { done: reg.units.some(u => u.unit === id), what: 'tools/pages.json: add this line to "units", before another unit\'s', lines: [`{ "unit": "${id}", "src": "${dir}", "out": "${out}", "hash": {} },`] },
    { done: !unfrozen.length, what: `freeze the skill ids (${unfrozen.join(', ') || 'all frozen'}); this freezes every unit's new ids, and cannot be undone`, lines: ['node docs/lessons/check.mjs --freeze-ids'] },
    { done: new RegExp(`^ {4}${id}: Object\\.freeze\\(`, 'm').test(readFileSync(root + 'kit/course/course.js', 'utf8')), what: 'kit/course/course.js: add this entry to UNITS, after a comma' + (min ? '' : ' (minutes: the page states no total, so choose one; the test refuses 0)') + gateNote,
      lines: [`${id}: Object.freeze({ id: '${id}', title: '${title}', minutes: ${min}, skills: Object.freeze([${q(skills)}]),`, `  deep: Object.freeze([${q(deep)}]), gate: Object.freeze([${q(gate)}]),`, `  page: '${out}' })`] },
    { done: review.includes(`'${dir}/skills.js'`), what: `${REVIEW_PAGE}, the skills it loads: add this to the first JetLessonPaths.loadUnit(...), after a comma`, lines: [`'${dir}/skills.js'`] },
    { done: review.includes(link), what: `${REVIEW_PAGE}, the link back to its Practise: ${review.includes(draft) ? 'it leads to the authored page; put the built page\'s in its place, in units: { ... }' : 'add this to units: { ... }, after a comma'}`, lines: [link] },
    { done: new RegExp(`UNITS\\.${id}\\b`).test(readFileSync(root + 'kit/course/test.js', 'utf8')), what: `kit/course/test.js, the unit's own checks, by hand: c2's are the example ('units: c2 owns …', the block under it for a unit with a gate, and ['c2', 'c2.eff'] in the list after that). The first one`,
      lines: [`T.ok('units: ${id} owns its ${skills.length} frozen ids on its page', J.UNITS.${id}.skills.join() === '${skills.join()}' && J.UNITS.${id}.deep.join() === '${deep.join()}' && J.UNITS.${id}.gate.join() === '${gate.join()}' && J.UNITS.${id}.page === '${out}');`] },
    { done: null, what: 'rebuild and re-hash every page that carries course.js, then test (a build that lacks a tool: see preflight in its page.json). The units list (docs/lessons/index.html) reads UNITS by itself; ' + card, lines: [...pages.filter(p => p.legacy).map(p => p.build), 'node tools/build.mjs', 'node tools/build-units.mjs', `node tools/page-hash.mjs ${[...pages.map(p => p.page), ...reg.units.map(u => u.out).filter(o => o !== out), out].join(' ')}`, 'node kit/course/test.js'] }
  ];
}
function printSteps(root, id, log) {
  const S = steps(root, id); if (!S) return false;
  log(`to register ${id} at its merge (conductor):`);
  S.forEach((x, i) => { log(`  ${i + 1}. ${x.done ? 'done: ' : ''}${x.what.replace(x.done ? /:.*| \(.*|;.*/ : /^$/, '')}`); if (!x.done) x.lines.forEach(l => log('       ' + l)); });
  return true;
}

/* ---------- write: temp folder, then rename ---------- */
export function write(root, p, files, log = console.log, failAt = null) {
  const home = root + p.dir, parent = path.dirname(home), tmp = path.join(parent, `.${p.b.id}.tmp-${process.pid}`), old = path.join(parent, `.${p.b.id}.old-${process.pid}`);
  const rp = reviewPage(root, p.b.id, p.dir);
  if (rp && rp.error) throw Object.assign(new Error(rp.error), { code: 'NEW_UNIT_REVIEW_PAGE' });
  /* everything is written to temp files first; then three renames. A failure at any point puts the old unit back and leaves
     the review page as it was (its rename is the last step). failAt plants a failure, for the self-test only. */
  const fault = at => { if (failAt === at) throw new Error(`planted failure at ${at}`); };
  let moved = false, placed = false;
  try {
    rmSync(tmp, { recursive: true, force: true });
    for (const [f, text] of Object.entries(files)) { mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); writeFileSync(path.join(tmp, f), text); }
    if (p.briefText) writeFileSync(path.join(tmp, 'brief.md'), p.briefText);
    if (rp) writeFileSync(root + REVIEW_PAGE + '.tmp', rp);
    fault('before-swap');
    if (existsSync(home)) { renameSync(home, old); moved = true; }
    fault('after-move');
    renameSync(tmp, home); placed = true;
    fault('before-review');
    if (rp) renameSync(root + REVIEW_PAGE + '.tmp', root + REVIEW_PAGE);
  } catch (e) {
    if (placed) rmSync(home, { recursive: true, force: true });          // take the new unit out
    if (moved && existsSync(old)) renameSync(old, home);                  // and put the old one back
    throw e;
  } finally { rmSync(tmp, { recursive: true, force: true }); rmSync(root + REVIEW_PAGE + '.tmp', { force: true }); }
  try { fault('old-rm'); rmSync(old, { recursive: true, force: true }); }   // done; a leftover dot-folder is not scanned as a unit, and check.mjs fails it (DOT_FOLDER) until deleted
  catch (e) { log(`note: could not remove ${path.relative(root, old)} (${e.message}); delete it by hand (check.mjs fails it: DOT_FOLDER)`); }
  log(`wrote ${p.dir}: ${[...Object.keys(files), ...(p.briefText ? ['brief.md'] : [])].join(', ')}${rp ? `; added ${p.dir}skills.js and the link to its Practise to ${REVIEW_PAGE}` : ''}`);
}

/* ---------- the CLI ---------- */
export function main(argv, root = REPO, log = console.log, err = console.error) {
  const usage = (what, fix) => { err(`NEW_UNIT_USAGE: ${what} · fix: ${fix}`); return 2; };
  const opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const known = ['--brief', '--module', '--dry-run', '--force', '--steps', '--self-test'];
  const bad = argv.find((a, i) => a.startsWith('--') && !known.includes(a));
  if (bad) return usage(`unknown option ${bad}`, 'node tools/new-unit.mjs <unit-id> --brief <path> [--module NN-name] [--dry-run] [--force]');
  const id = argv.find((a, i) => !a.startsWith('--') && !['--brief', '--module'].includes(argv[i - 1]));
  if (!id) return usage('no unit id', 'node tools/new-unit.mjs <unit-id> --brief <path> [--module NN-name] [--dry-run] [--force]');
  if (argv.includes('--steps')) try { return printSteps(root, id, log) ? 0 : usage(`no unit "${id}" under modules/*/lessons/`, 'write it first: node tools/new-unit.mjs <unit-id> --brief <path>'); }
    catch (e) { err(`${e.code || 'NEW_UNIT_STEPS'}: ${e.message} · fix: write the line as tools/unit-template/index.html does, then run --steps again`); return 1; }
  const brief = opt('--brief'), module = opt('--module');
  if (!brief || brief.startsWith('--')) return usage('no --brief <path>', 'write the brief from docs/lessons/brief.template.md and pass --brief <path>');
  if (argv.includes('--module') && (!module || module.startsWith('--'))) return usage('--module needs a folder name', 'e.g. --module 02-thermofluids');
  const p = plan(root, id, { brief: path.resolve(brief), module, force: argv.includes('--force') });
  if (p.errs.length) {
    for (const e of p.errs) err(`${e.code}: ${e.what} · fix: ${e.fix}`);
    err(`new-unit: ${id} refused, ${p.errs.length} problem${p.errs.length > 1 ? 's' : ''}; nothing written`);
    return p.errs.length === 1 && ['NEW_UNIT_ID', 'NEW_UNIT_MODULE', 'NEW_UNIT_BRIEF'].includes(p.errs[0].code) ? 2 : 1;   // usage errors: 2
  }
  p.briefText = readFileSync(path.resolve(brief), 'utf8');
  const files = render(p, new Date().toISOString().slice(0, 10));
  if (argv.includes('--dry-run')) {
    log(`new-unit --dry-run: ${id} "${p.b.title}" → ${p.dir}${existsSync(root + p.dir) ? ' (replaces the existing unit: --force)' : ''}`);
    log(`  skills: ${p.b.skills.map(s => `${s.id} (${s.kind})`).join(', ')}; review: ${p.b.review.join(', ') || 'none'}; personas: ${CORE.join(' ')} + ${p.b.personas.filter(x => !CORE.includes(x)).join(' ')}; primitives: ${p.b.primitives.join(', ') || 'none'}`);
    log(`  would write: ${[...Object.keys(files), 'brief.md'].join(', ')}; and add ${p.dir}skills.js and the link to its Practise to ${REVIEW_PAGE}`);
    return 0;
  }
  try { write(root, p, files, log); }
  catch (e) { err(`${e.code || 'NEW_UNIT_WRITE'}: ${e.message} · fix: nothing was left half-written; fix the cause and run again`); return 1; }
  log(`next: node docs/lessons/check.mjs  ·  node tools/qa/qa.mjs lessons --unit ${id} --viewport 390  ·  then replace every Placeholder (grep -rn Placeholder ${p.dir})`);
  printSteps(root, id, log);
  log(`the skeleton's title and skills may still change: at the merge, print these again with node tools/new-unit.mjs ${id} --steps`);
  return 0;
}

/* ---------- self-test: the factory in a temp copy of the repo ---------- */
async function selfTest() {
  let pass = 0, failN = 0; const t = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); c ? pass++ : failN++; };
  const tmp = mkdtempSync(path.join(tmpdir(), 'new-unit-')), root = tmp + '/repo/';
  try {
    const tracked = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean)
      .filter(f => !/^docs\/lessons\/voice\/cache\//.test(f) && existsSync(REPO + f));
    for (const f of tracked) { mkdirSync(path.dirname(root + f), { recursive: true }); cpSync(REPO + f, root + f); }
    // tracked and new files, as they are in the working tree (the templates and the pics library included)
    const cap = () => { const out = [], er = []; return { out, er, log: s => out.push(s), err: s => er.push(s) }; };
    const run = (args, c = cap()) => ({ code: main(args, root, c.log, c.err), ...c });
    const brief = (edit = s => s) => { const f = tmp + `/brief-${Math.random().toString(36).slice(2)}.md`; writeFileSync(f, edit(readFileSync(REPO + 'docs/lessons/brief.template.md', 'utf8').replace(/\bm1\b/g, 'm9').replace(/\bm1\./g, 'm9.'))); return f; };
    const good = brief(), dir = 'modules/05-turbomachinery/lessons/m9/';
    // the lesson count before m9, so the checks below expect one more than this repo has, not a fixed number
    const counts = s => { const m = /(\d+) lessons \((\d+) under/.exec(s); return m ? { all: +m[1], under: +m[2] } : null; };
    const base = counts(spawnSync(process.execPath, [root + 'docs/lessons/check.mjs'], { cwd: root, encoding: 'utf8' }).stdout);
    t(base !== null, 'check.mjs before m9: lessons counted' + (base ? ` (${base.all} lessons, ${base.under} under modules/*/lessons)` : ''));
    const plusM9 = base ? new RegExp(`\\b${base.all + 1} lessons \\(${base.under + 1} under`) : /^(?!)/;

    let r = run(['m9']); t(r.code === 2 && /^NEW_UNIT_USAGE: no --brief/.test(r.er[0]), 'no --brief: usage, exit 2');
    r = run(['m9', '--brief', good, '--bogus']); t(r.code === 2 && /unknown option --bogus/.test(r.er[0]), 'unknown option: usage, exit 2');
    r = run(['z9', '--brief', good]); t(r.code === 2 && /^NEW_UNIT_MODULE/.test(r.er[0]), 'unknown prefix: NEW_UNIT_MODULE, exit 2');
    r = run(['m9', '--brief', tmp + '/nope.md']); t(r.code === 2 && /^NEW_UNIT_BRIEF/.test(r.er[0]), 'missing brief file: exit 2');
    r = run(['m9', '--brief', good, '--dry-run']); t(r.code === 0 && !existsSync(root + dir) && /would write/.test(r.out.join('\n')), 'dry run: clean, writes nothing');
    // every field missing at once: all reported, nothing written
    r = run(['m9', '--brief', brief(s => s.replace(/\*\*Chapter:\*\*/g, 'Chapter').replace(/\*\*Deck:\*\*.*\n/g, '').replace('≤ 4 min', '≤ 6 min').replace(/\| `m9\.(?:derive|pr|dh|cont)` .*\n/g, '').replace('`m9.tri` | number', '`m9.tri` | picture').replace('**P7**', '**P9**, **P10**').replace('**New pics primitives:** none', '**New pics primitives:** `flame`'))]);
    const codes = r.er.map(l => l.split(':')[0]);
    t(r.code === 1 && ['NEW_UNIT_FIELD', 'NEW_UNIT_WATCH', 'NEW_UNIT_SKILLS', 'NEW_UNIT_SKILL_KIND', 'NEW_UNIT_PERSONAS', 'NEW_UNIT_PRIMITIVE'].every(c => codes.includes(c)) && !existsSync(root + dir), `a bad brief: every problem reported, nothing written (${[...new Set(codes)].join(', ')})`);
    t(r.er.some(l => /the conductor adds flame to the pics library first/.test(l)), 'a missing primitive is named: "the conductor adds flame to the pics library first"');
    r = run(['m9', '--brief', brief(s => s.replace('`m9.tri`', '`m1.tri`'))]); t(r.code === 1 && r.er.some(l => /NEW_UNIT_SKILL_ID: skill id "m1.tri"/.test(l)), 'a skill id with another unit\'s prefix is refused');
    r = run(['m9', '--brief', brief(s => s.replace('`m9.tri`', '`m9.euler`'))]); t(r.code === 1 && r.er.some(l => /"m9.euler" twice/.test(l)), 'a duplicate skill id is refused');
    r = run(['m9', '--brief', brief(s => s.replace('`m9.tri`', '`m9.tri`').replace('`f1.tip`', '`f1.nope`'))]); t(r.code === 1 && r.er.some(l => /NEW_UNIT_REVIEW/.test(l)), 'an unregistered review skill is refused');
    r = run(['m1', '--brief', brief(s => s.replace(/\bm9\b/g, 'm1').replace(/\bm9\./g, 'm1.'))]); t(r.code === 1 && r.er.some(l => /already registered or frozen/.test(l)) && r.er.some(l => /^NEW_UNIT_EXISTS/.test(l)), 'm1 again: frozen ids and the existing unit refused');

    // write it, then the checks the scaffold must pass before any content
    r = run(['m9', '--brief', good]); t(r.code === 0 && existsSync(root + dir + 'index.html') && existsSync(root + dir + 'brief.md'), 'm9 written: ' + (r.out[0] || r.er.join(' | ')));
    t(!readdirSync(root + 'modules/05-turbomachinery/lessons').some(d => d.startsWith('.')), 'no temp folder left beside the unit');
    t(readFileSync(root + REVIEW_PAGE, 'utf8').includes(`'${dir}skills.js'`), 'the review page loads the new skills file');
    const link = `m9: JetLessonPaths.href('${dir}index.html#practise')`, builtLink = `m9: JetLessonPaths.href('modules/05-turbomachinery/units/m9.html#practise')`, course = () => { const c = spawnSync(process.execPath, [root + 'kit/course/test.js'], { cwd: root, encoding: 'utf8' }); return { ok: c.status === 0, text: c.stdout.split('\n').filter(l => /^FAIL|passed,/.test(l)).join(' | ').slice(0, 400) }; };
    t(readFileSync(root + REVIEW_PAGE, 'utf8').includes(link), 'the review page links back to the new unit\'s Practise');
    const c0 = course(); t(c0.ok, 'kit/course/test.js passes on the skeleton, not registered yet: ' + c0.text);
    const chk = spawnSync(process.execPath, [root + 'docs/lessons/check.mjs'], { cwd: root, encoding: 'utf8' });
    const last = chk.stdout.trim().split('\n').pop();
    t(chk.status === 0 && / 0 failures$/.test(last), 'check.mjs on the scaffold: ' + last + (chk.status ? '\n' + chk.stdout.split('\n').filter(l => /^FAIL/.test(l)).slice(0, 8).join('\n') : ''));
    t(plusM9.test(last) && /m9\./.test(chk.stdout), `check.mjs scanned m9 (one lesson more than before) and noted its unfrozen ids: ${last}`);
    // refuse again without --force; --force swaps it atomically
    r = run(['m9', '--brief', good]); t(r.code === 1 && /^NEW_UNIT_EXISTS/.test(r.er[0]), 'existing unit refused without --force');
    writeFileSync(root + dir + 'marker.txt', 'old');
    r = run(['m9', '--brief', good, '--force']); t(r.code === 0 && !existsSync(root + dir + 'marker.txt') && existsSync(root + dir + 'lesson.js'), '--force replaces the unit whole');
    t((readFileSync(root + REVIEW_PAGE, 'utf8').match(/m9\/skills\.js/g) || []).length === 1, 'the review page lists it once');
    t(readFileSync(root + REVIEW_PAGE, 'utf8').split(link).length === 2, 'the review page links it once');
    // a failure while writing leaves the old unit in place
    const rp = root + REVIEW_PAGE, keep = readFileSync(rp, 'utf8');
    writeFileSync(rp, keep.replace(/JetLessonPaths\.loadUnit\([^)]*\);?/g, ''));   // no list to add the unit to
    writeFileSync(root + dir + 'marker.txt', 'old');
    r = run(['m9', '--brief', good, '--force']); t(r.code === 1 && existsSync(root + dir + 'marker.txt') && /NEW_UNIT_REVIEW_PAGE/.test(r.er[0]), 'a write that fails keeps the old unit: ' + r.er.join(' | '));
    writeFileSync(rp, keep.replace('{ units: {', '{ unitz: {'));
    r = run(['m9', '--brief', good, '--force']); t(r.code === 1 && existsSync(root + dir + 'marker.txt') && /NEW_UNIT_REVIEW_PAGE: no JetPractice/.test(r.er[0]), 'no list of links on the review page: refused, the old unit kept');
    writeFileSync(rp, keep);
    // review #49: a failure at any step of the swap puts the old unit back and leaves the review page as it was
    const lessons = root + 'modules/05-turbomachinery/lessons/', dots = () => readdirSync(lessons).filter(d => d.startsWith('.'));
    for (const at of ['before-swap', 'after-move', 'before-review']) {
      writeFileSync(rp, keep.replace(`, '${dir}skills.js'`, ''));          // so this write must also edit the review page
      const rpBefore = readFileSync(rp, 'utf8'); writeFileSync(root + dir + 'marker.txt', 'old');
      const pl = plan(root, 'm9', { brief: good, force: true }); pl.briefText = readFileSync(good, 'utf8');
      let threw = null; try { write(root, pl, render(pl, '2026-12-20'), () => {}, at); } catch (e) { threw = e.message; }
      t(threw && existsSync(root + dir + 'marker.txt') && readFileSync(rp, 'utf8') === rpBefore && !existsSync(rp + '.tmp') && !dots().length,
        `a failure ${at}: the old unit is back, the review page unchanged, no temp left (${threw || 'did not throw'}; ${dots().join(' ')})`);
    }
    writeFileSync(rp, keep);
    { // the old copy cannot be removed: the write still stands; the leftover dot-folder is not a unit, and check.mjs fails it
      const pl = plan(root, 'm9', { brief: good, force: true }); pl.briefText = readFileSync(good, 'utf8'); const notes = [];
      write(root, pl, render(pl, '2026-12-20'), s => notes.push(s), 'old-rm');
      const left = dots(), ck = spawnSync(process.execPath, [root + 'docs/lessons/check.mjs'], { cwd: root, encoding: 'utf8' });
      t(!existsSync(root + dir + 'marker.txt') && left.length === 1 && notes.some(n => /could not remove/.test(n)) && ck.status === 1 && plusM9.test(ck.stdout) && new RegExp(`FAIL \\[DOT_FOLDER\\].*${left[0]}`).test(ck.stdout),
        `a leftover ${left[0]} is reported, not scanned as a unit, and fails check.mjs (DOT_FOLDER) until deleted: ${ck.stdout.trim().split('\n').pop()}`);
      for (const d of left) rmSync(lessons + d, { recursive: true, force: true });
    }
    // review #49: a bad unit id is a usage error (exit 2); review ids may be camelCase
    for (const bad of ['M9', 'm', 'm9x', '9m']) { r = run([bad, '--brief', good]); t(r.code === 2 && /^NEW_UNIT_ID/.test(r.er[0]), `bad unit id "${bad}": NEW_UNIT_ID, exit 2`); }
    t(parseBrief(readFileSync(good, 'utf8').replace(/\n## Review\n\n[^\n]*/, '\n## Review\n\n`t1.dT`, `f1.tip`')).review.join() === 't1.dT,f1.tip', 'a camelCase review id (t1.dT) is read');
    /* the unit page build and the browser half need tools/qa/node_modules; in a git worktree it lives in the main checkout: git's common dir is <main>/.git */
    const common = path.resolve(REPO, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: REPO, encoding: 'utf8' }).trim());
    const modules = [REPO + 'tools/qa/node_modules', path.dirname(common) + '/tools/qa/node_modules'].find(existsSync);
    if (modules && !existsSync(root + 'tools/qa/node_modules')) symlinkSync(modules, root + 'tools/qa/node_modules');
    { // the merge steps: read only, and followed to the letter they register the unit
      r = run(['q9', '--steps']); t(r.code === 2 && /no unit "q9"/.test(r.er[0]), '--steps for a unit that is not there: usage, exit 2');
      const F = ['tools/pages.json', 'docs/lessons/skill-ids.json', 'kit/course/course.js', REVIEW_PAGE], text = () => F.map(f => readFileSync(root + f, 'utf8')).join('\0'), before = text();
      r = run(['m9', '--steps']); const S9 = steps(root, 'm9');
      t(r.code === 0 && text() === before && S9.map(x => x.done).join() === 'false,false,false,true,false,false,' && S9.every(x => x.done || x.lines.every(l => r.out.some(o => o.trim() === l.trim()))), '--steps prints three registrations, the built page\'s link and the hand-written checks to do, and the rebuild, and changes nothing');
      { // a unit without its lines on the review page (c3 was made before the factory wrote the link): --steps prints them, and pasted they are the lines the factory writes
        const f = root + REVIEW_PAGE, was = readFileSync(f, 'utf8'), gone = was.replace(`, ${link}`, '').replace(`, '${dir}skills.js'`, ''); writeFileSync(f, gone);
        const x = run(['m9', '--steps']), at = l => x.out.some(o => o.trim() === l), S = steps(root, 'm9').slice(3, 5);
        t(gone.length === was.length - link.length - dir.length - 'skills.js'.length - 6 && at(builtLink) && at(`'${dir}skills.js'`) && S.map(y => y.done).join() === 'false,false', '--steps prints the review page\'s two lines when they are missing');
        writeFileSync(f, gone.replace(/(JetLessonPaths\.loadUnit\([^)]*)\)/, (m, a) => `${a}, ${S[0].lines[0]})`).replace(/(units: \{[^}]*?) \}/, (m, a) => `${a}, ${S[1].lines[0]} }`));
        t(readFileSync(f, 'utf8') === was.replace(link, () => builtLink), 'the two lines pasted give the review page the factory writes, with the link to the built page'); writeFileSync(f, was); }
      // a page it cannot read: an error or a warning, never an empty list that looks done (review of 2dccc98)
      const ix = root + dir + 'index.html', was = readFileSync(ix, 'utf8'), as = (a, b) => { if (!was.includes(a)) throw new Error(`index.html: no "${a}"`); writeFileSync(ix, was.replaceAll(a, b)); const x = run(['m9', '--steps']); writeFileSync(ix, was); return x; };
      r = as('SKILLS = [', 'SKILLS=['); t(r.code === 1 && /^NEW_UNIT_STEPS: .*skills/.test(r.er[0] || '') && !r.out.length, '--steps cannot read the skills: an error, no steps printed: ' + (r.er[0] || 'none'));
      r = as('<span class="uid">m9</span> · ', '<span class="uid">m9</span>: '); t(r.code === 1 && /^NEW_UNIT_STEPS: .*title/.test(r.er[0] || '') && !r.out.length, '--steps cannot read the title: an error, no steps printed: ' + (r.er[0] || 'none'));
      r = as("SKILLS.length && st.done['m9.design']", "SKILLS.length && !!st.done['m9.design']"); t(r.code === 0 && r.out.some(l => /check the gate/.test(l)), '--steps finds no gate on a page with m9.design: it says so');
      r = run(['m9', '--steps']); t(r.code === 0 && !r.out.some(l => /check the gate/.test(l)), '--steps on the page as written: no warning');
      const put = (f, a, b) => { const s = readFileSync(root + f, 'utf8'); if (!s.includes(a)) throw new Error(`${f}: no "${a}"`); writeFileSync(root + f, s.replace(a, () => b)); };
      put(F[0], '    { "unit": "m1"', `    ${S9[0].lines[0]}\n    { "unit": "m1"`);
      t(!course().ok, 'half registered (tools/pages.json only): kit/course/test.js fails');
      /* another unit under way, not registered (every unit's own branch): freezing takes its ids too, and the course test then rightly
         names it. Whether m9 registers is the question here, so only m9's new ids stay in the copy's list */
      const ids = () => JSON.parse(readFileSync(root + F[1], 'utf8')), had = ids().ids; r = run(['m8', '--brief', brief(s => s.replace(/\bm9\b/g, 'm8').replace(/\bm9\./g, 'm8.'))]);
      spawnSync(process.execPath, S9[1].lines[0].split(' ').slice(1), { cwd: root, encoding: 'utf8' });
      const froze = ids(), mine = froze.ids.filter(x => x.startsWith('m9.')), others = froze.ids.filter(x => !had.includes(x) && !x.startsWith('m9.'));
      t(r.code === 0 && mine.length > 0 && !had.some(x => x.startsWith('m9.')) && others.some(x => x.startsWith('m8.')), `the printed freeze takes m9's ids, and those of a unit not registered yet (${mine.length} and ${others.length})`);
      const keep9 = list => writeFileSync(root + F[1], JSON.stringify({ ...froze, ids: list }, null, 2) + '\n'); keep9(froze.ids.filter(x => !others.includes(x)));
      const C = readFileSync(root + F[2], 'utf8'), at = C.indexOf('\n  });', C.indexOf('const UNITS = '));
      const entry = m => writeFileSync(root + F[2], `${C.slice(0, at)},\n    ${S9[2].lines.join('\n    ').replace('minutes: 0', 'minutes: ' + m)}${C.slice(at)}`);
      entry(0); t(!course().ok, 'minutes left at 0: kit/course/test.js fails');
      const L2 = S9[2].lines[0]; S9[2].lines[0] = L2.replace(/skills: Object\.freeze\(\[.*?\]\)/, 'skills: Object.freeze([])'); entry(30); S9[2].lines[0] = L2;
      const c2 = course(); t(/FAIL  units: each unit has at least one skill \(m9\)/.test(c2.text), 'an entry with no skills: kit/course/test.js names the unit: ' + c2.text.slice(0, 160));
      entry(30); keep9(had); const c3 = course(); t(/FAIL  units: every unit skill is a frozen skill id/.test(c3.text), 'registered without freezing its ids: kit/course/test.js fails: ' + c3.text.slice(0, 160)); keep9(froze.ids.filter(x => !others.includes(x)));
      const c6 = course(); t(/FAIL  units: the review page links back to each unit's Practise \(m9\)/.test(c6.text), 'registered with the link to the authored page left: kit/course/test.js fails: ' + c6.text.slice(0, 160));
      put(REVIEW_PAGE, link, S9[4].lines[0]);
      const c7 = course(); t(/FAIL  units: every link on the review page opens that unit's own page, and it exists \(m9\)/.test(c7.text), 'registered but not built: kit/course/test.js fails: ' + c7.text.slice(0, 160));
      const bu = spawnSync(process.execPath, [realpathSync(root) + '/tools/build-units.mjs', 'm9'], { cwd: root, encoding: 'utf8' }); t(bu.status === 0 && existsSync(root + 'modules/05-turbomachinery/units/m9.html'), 'the skeleton builds into its page: ' + bu.stdout.trim().split('\n').pop());
      const c1 = course(); t(c1.ok, 'the printed registrations made: kit/course/test.js passes: ' + c1.text);
      t(steps(root, 'm9').map(x => x.done).join() === 'true,true,true,true,true,false,', '--steps then shows all five done, and the checks by hand still to do');
      { const f = 'kit/course/test.js', at = "  T.ok('units: c2 owns", n = s => +(/(\d+) passed/.exec(s) || [])[1], line = S9[5].lines[0]; put(f, at, `  ${line}\n${at}`); const c4 = course();
        t(c4.ok && n(c4.text) === n(c1.text) + 1 && steps(root, 'm9')[5].done === true, 'the printed check pasted into kit/course/test.js passes, one more than before, and --steps shows it done: ' + c4.text);
        put('kit/course/course.js', S9[2].lines[0].split('skills:')[1].split(',')[0], " Object.freeze(['m9.tri'"); const c5 = course(); t(/FAIL  units: m9 owns its/.test(c5.text), 'that check fails when the unit\'s list of skills is wrong'); }
    }
    // optional: the browser half of the gate, when Playwright is installed in the source checkout
    if (process.argv.includes('--browser')) {
      if (!modules) t(false, 'QA_NO_BROWSER: no tools/qa/node_modules to run the lessons gate');
      else {
        for (const vp of ['390', '1280']) {
          const q = spawnSync(process.execPath, [root + 'tools/qa/qa.mjs', 'lessons', '--unit', 'm9', '--viewport', vp], { cwd: root, encoding: 'utf8' });
          const line = q.stdout.trim().split('\n').filter(l => /^lessons: /.test(l)).pop() || q.stderr.split('\n')[0];
          t(q.status === 0, `qa.mjs lessons --unit m9 --viewport ${vp}: ${line}` + (q.status ? '\n' + q.stdout.split('\n').filter(l => /^FAIL|FAIL /.test(l)).slice(0, 8).join('\n') : ''));
        }
      }
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  console.log(`new-unit: ${pass} passed, ${failN} failed`);
  return failN ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exitCode = process.argv.includes('--self-test') ? await selfTest() : main(process.argv.slice(2));
}
