/* A lesson's own tests: <lesson>/test/gate.json names every one, and the lessons gate runs them all (tools/qa/lessons.mjs, gates.mjs).
     { "tests":   [ { "run": "cues.mjs" }, { "run": "labels.mjs", "args": ["--width", "{width}"] } ],
       "helpers": { "serve.mjs": "the page server the tests share", "routes.mjs": "run by unit-page.mjs" } }
   {width} becomes the gate's width, 390 or 1280. A test that reads QA_VIEWPORT gets the width that way and needs no option.
   A test may stand in the list twice, with other options. unit-page.mjs and svg-golden.mjs are always run and are not listed.
   A helper is a program the gate does not run, with the reason. "run by X.mjs" is checked: X runs here and names the file.
   docs/lessons/check.mjs prints every problem found here, so a test that nobody lists stops the gate. */
import fs from 'node:fs'; import path from 'node:path';
import { ROOT } from '../../../kit/lesson/paths.mjs';
export const ALWAYS = ['unit-page.mjs', 'svg-golden.mjs'];
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const programs = (dir, at = '') => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? programs(path.join(dir, e.name), at + e.name + '/') : /\.[cm]?js$/.test(e.name) ? [at + e.name] : []).sort();

/* does the test open a browser, itself or through a file it imports? Such a test is run once more when it fails, to tell a flicker from a fault */
export function opensBrowser(file, seen = new Set()) {
  const f = path.resolve(file); if (seen.has(f)) return false; seen.add(f); const s = read(f);
  return /node_modules\/playwright\//.test(s) || [...s.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)].some(m => opensBrowser(path.resolve(path.dirname(f), m[1]), seen));
}

/* dir: the lesson's folder from the repo root, with its slash. Returns { runs: [{ file, args, browser }], problems: [{ code, file, what, value }] } */
export function ownTests(dir, width = '1280', root = ROOT) {
  const T = path.join(root, dir, 'test'), at = dir + 'test/', found = programs(T).filter(f => !ALWAYS.includes(f)), problems = [], runs = [], has = fs.existsSync(path.join(T, 'gate.json'));
  const bad = (code, file, what, value) => problems.push({ code, file: at + file, what, value });
  if (!has) { found.forEach(f => bad('OWN_TEST_UNLISTED', f, 'the lesson has no test/gate.json, so the gate would not run this file', f)); return { runs, problems }; }
  let G; try { G = JSON.parse(read(path.join(T, 'gate.json'))); } catch (e) { bad('OWN_TEST_LIST', 'gate.json', 'cannot be read', e.message); return { runs, problems }; }
  if (!G || !Array.isArray(G.tests) || (G.helpers !== undefined && (!G.helpers || typeof G.helpers !== 'object' || Array.isArray(G.helpers))) || Object.keys(G).some(k => !['tests', 'helpers'].includes(k))) { bad('OWN_TEST_LIST', 'gate.json', 'is not { "tests": [...], "helpers": {...} }', Object.keys(G || {}).join(', ')); return { runs, problems }; }
  const helpers = G.helpers || {}, listed = new Map(), keys = new Set();
  for (const t of G.tests) {
    if (!t || typeof t.run !== 'string' || (t.args !== undefined && !(Array.isArray(t.args) && t.args.every(a => typeof a === 'string'))) || Object.keys(t).some(k => !['run', 'args'].includes(k))) { bad('OWN_TEST_LIST', 'gate.json', 'a test is { "run": "x.mjs", "args": ["…"] }', JSON.stringify(t)); continue; }
    if (ALWAYS.includes(t.run)) { bad('OWN_TEST_LIST', 'gate.json', 'always runs: leave it out of the list', t.run); continue; }
    if (!found.includes(t.run)) { bad('OWN_TEST_GONE', 'gate.json', 'names a test that is not there', t.run); continue; }
    const key = JSON.stringify([t.run, t.args || []]); if (keys.has(key)) { bad('OWN_TEST_LIST', 'gate.json', 'lists the same run twice', key); continue; } keys.add(key);
    listed.set(t.run, [...(listed.get(t.run) || []), t.args || []]);
    runs.push({ file: at + t.run, args: (t.args || []).map(a => a.replaceAll('{width}', width)), browser: opensBrowser(path.join(T, t.run)) });
  }
  for (const [f, lists] of listed) { const s = read(path.join(T, f));
    if (!/process\.exit/.test(s)) bad('OWN_TEST_SILENT', f, 'never sets an exit code, so it could not fail the gate', f);
    if (/['"]--width['"]/.test(s) && !['390', '1280'].every(w => lists.some(a => { const i = a.indexOf('--width'); return i >= 0 && ['{width}', w].includes(a[i + 1]); }))) bad('OWN_TEST_WIDTH', f, 'takes --width, and the list does not run it at both widths', JSON.stringify(lists)); }
  for (const [f, why] of Object.entries(helpers)) {
    if (!found.includes(f)) { bad('OWN_TEST_GONE', 'gate.json', 'names a helper that is not there', f); continue; }
    if (listed.has(f)) bad('OWN_TEST_LIST', 'gate.json', 'is listed as a test and as a helper', f);
    if (typeof why !== 'string' || why.trim().length < 10) { bad('OWN_TEST_LIST', 'gate.json', 'a helper says why the gate does not run it', f); continue; }
    const by = why.match(/^run by (\S+\.mjs)/); if (by && !((listed.has(by[1]) || (ALWAYS.includes(by[1]) && fs.existsSync(path.join(T, by[1])))) && new RegExp(`(?:from\\s*|import\\s*\\(\\s*)['"]\\./${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`).test(read(path.join(T, by[1]))))) bad('OWN_TEST_LIST', 'gate.json', `says "run by ${by[1]}", but that test does not run here or does not import it`, f);
  }
  for (const f of found) if (!listed.has(f) && !(f in helpers)) bad('OWN_TEST_UNLISTED', f, 'is in no list of test/gate.json, so the gate would not run it', f);
  return { runs, problems };
}
