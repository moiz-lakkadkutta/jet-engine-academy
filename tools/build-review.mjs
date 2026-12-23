#!/usr/bin/env node
/* The two lists of the Review page (docs/lessons/review/index.html), written from the lessons' own entries:
     node tools/build-review.mjs            write them
     node tools/build-review.mjs --check    fail if they are not what the entries give
   node tools/build-units.mjs and node tools/build.mjs run both, so registering a lesson and rebuilding is enough.

   An entry is <lesson folder>/review.json, one for every lesson (tools/new-unit.mjs writes it):
     { "load": ["skills.js"], "then": ["calc.js"] }
     load   the files with its skills, in order: skills.js, first
     then   optional: files that need the skills and the practice code there first (m1's calc.js draws a picture for one skill)
   Names of files in the lesson's own folder, nothing else. The link back to a lesson's Practise comes from its built page in
   tools/pages.json, so an entry cannot give a wrong one.

   Every lesson's entry is checked. The page lists the lessons in tools/pages.json "units", in that order, after the older
   skills files (kit/lesson/paths.mjs legacySkills): a lesson that is not published yet has no page to link to, and its branch
   leaves the Review page alone. */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, legacySkills, moduleUnits } from '../kit/lesson/paths.mjs';

export const REVIEW_PAGE = 'docs/lessons/review/index.html', ENTRY = 'review.json';
const NAME = /^[A-Za-z0-9_-]+\.js$/;

/* one lesson's entry (dir ends with /): { load, then, bad: [what is wrong] } */
export function entryOf(dir) {
  const f = ROOT + dir + ENTRY, none = { load: [], then: [] };
  if (!existsSync(f)) return { ...none, missing: true, bad: ['there is none'] };
  let e; try { e = JSON.parse(readFileSync(f, 'utf8')); } catch (x) { return { ...none, bad: ['not JSON: ' + x.message] }; }
  if (!e || typeof e !== 'object' || Array.isArray(e)) return { ...none, bad: ['not a JSON object'] };
  const list = (k, need) => e[k] === undefined && !need ? [] : e[k], load = list('load', true), then = list('then'), bad = [];
  for (const k of Object.keys(e)) if (!['load', 'then'].includes(k)) bad.push(`"${k}" is not a key`);
  for (const [k, l] of [['load', load], ['then', then]]) if (!Array.isArray(l) || l.some(x => typeof x !== 'string')) bad.push(`"${k}" is not a list of file names`);
  if (bad.length) return { ...none, bad };
  if (load[0] !== 'skills.js') bad.push('"load" does not start with "skills.js"');
  const all = [...load, ...then];
  for (const x of new Set(all)) {
    if (all.filter(y => y === x).length > 1) bad.push(`"${x}" is named twice`);
    if (!NAME.test(x)) bad.push(`"${x}" is not the name of a script in the lesson's folder`);
    else if (!existsSync(ROOT + dir + x)) bad.push(`"${x}" is not there`);
  }
  return { load, then, bad };
}

/* what the page must hold: { page (its whole text), bad: [what stops it] } */
export function reviewPage() {
  const was = readFileSync(ROOT + REVIEW_PAGE, 'utf8'), bad = [], load = [...legacySkills()], then = [], links = [];
  for (const u of JSON.parse(readFileSync(ROOT + 'tools/pages.json', 'utf8')).units) {
    const dir = u.src + '/', e = entryOf(dir);
    if (e.bad.length) { bad.push(`${dir}${ENTRY}: ${e.bad.join('; ')}`); continue; }
    load.push(...e.load.map(f => dir + f)); then.push(...e.then.map(f => dir + f)); links.push([u.unit, u.out]);
  }
  const call = l => `JetLessonPaths.loadUnit(\n  ${l.map(f => `'${f}'`).join(',\n  ')});`;
  const blocks = {
    skills: `<script>JetLessonPaths.loadRuntime('player.js', 'skills-runtime.js');\n${call(load)}\nJetLessonPaths.loadRuntime('practice.js');${then.length ? '\n' + call(then) : ''}</script>`,
    links: `<script>window.JetPractice.review(document.getElementById('m'), { units: {\n  ${links.map(([u, out]) => `${u}: JetLessonPaths.href('${out}#practise')`).join(',\n  ')}\n}, back: { href: '../index.html', label: 'All units' } });</script>`
  };
  let page = was;
  for (const [name, text] of Object.entries(blocks)) {
    const a = `<!-- ${name}: written by tools/build-review.mjs -->`, b = `<!-- /${name} -->`, parts = page.split(a), i = parts.length === 2 ? parts[1].indexOf(b) : -1;
    if (i < 0) { bad.push(`${REVIEW_PAGE}: must hold, once each: ${a} and ${b}`); continue; }
    page = `${parts[0]}${a}\n${text}\n${parts[1].slice(i)}`;
  }
  return { page, bad, stale: page !== was };
}

/* the build (exit code): also checks the entries of the lessons that are not on the page yet */
export function run(argv = []) {
  const check = argv.includes('--check'), r = reviewPage(), onPage = new Set(JSON.parse(readFileSync(ROOT + 'tools/pages.json', 'utf8')).units.map(u => u.src + '/'));
  const bad = [...r.bad, ...moduleUnits().filter(d => !onPage.has(d)).flatMap(d => { const e = entryOf(d); return e.bad.length ? [`${d}${ENTRY}: ${e.bad.join('; ')}`] : []; })];
  if (check && r.stale && !r.bad.length) bad.push(`STALE  ${REVIEW_PAGE} is not what the lessons' ${ENTRY} files give (rebuild: node tools/build-review.mjs)`);
  if (bad.length) { bad.forEach(b => console.log('FAIL   ' + b)); return 1; }
  if (!check && r.stale) writeFileSync(ROOT + REVIEW_PAGE, r.page);
  console.log(`${check ? 'ok    ' : r.stale ? 'built ' : 'same  '} ${REVIEW_PAGE}  ${onPage.size} lessons`);
  return 0;
}
/* realpath: /var and /private/var are one folder on macOS */
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = run(process.argv.slice(2));
