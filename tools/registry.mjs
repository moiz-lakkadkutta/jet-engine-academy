#!/usr/bin/env node
/* Jet Engine Academy · page registry
   Every learner page lives in a page folder, and every page folder is listed in tools/pages.json
   (entries with a "page" field) and carries its own <page folder>/page.json.

   A page folder is a top-level folder that holds index.html or src/index.html, found by this glob:
     knowledge-tree, modules/*, simulator/* except simulator/core (a library, not a page), hub (once it exists).
   knowledge-tree/source is never a page (a stale copy of the tree's old source).

   Usage:
     node tools/registry.mjs --check       fail if a page folder has no registry entry or no valid page.json,
                                          or if the registry names a folder that is not a page
     node tools/registry.mjs --self-test   check the folder glob and its exclusions on a throwaway tree
     node tools/registry.mjs --list        print the page folders found on disk
*/
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/* folders searched one level down (parent/*) and folders that are pages themselves */
const PARENTS = ['modules', 'simulator'];
const SINGLES = ['knowledge-tree', 'hub'];
const EXCLUDED = new Set(['simulator/core', 'knowledge-tree/source']);

const isDir = p => existsSync(p) && statSync(p).isDirectory();
const isPage = (root, folder) => isDir(join(root, folder)) && !EXCLUDED.has(folder)
  && (existsSync(join(root, folder, 'index.html')) || existsSync(join(root, folder, 'src', 'index.html')));

/* page folders on disk, repo-relative with forward slashes, sorted */
export function pageFolders(root = ROOT) {
  const out = [];
  for (const s of SINGLES) if (isPage(root, s)) out.push(s);
  for (const p of PARENTS) {
    if (!isDir(join(root, p))) continue;
    for (const d of readdirSync(join(root, p))) if (isPage(root, `${p}/${d}`)) out.push(`${p}/${d}`);
  }
  return out.sort();
}

export function readRegistry(root = ROOT) {
  return JSON.parse(readFileSync(join(root, 'tools/pages.json'), 'utf8'));
}

/* page folders named in tools/pages.json */
export function registeredPages(reg) {
  return reg.pages.filter(p => p.page).map(p => p.page);
}

export function readPageJson(root, folder) {
  return JSON.parse(readFileSync(join(root, folder, 'page.json'), 'utf8'));
}

const REQUIRED = ['name', 'entry', 'build', 'legacy', 'sources', 'deps', 'cdn', 'routes', 'hash'];

/* returns a list of problems (empty when the registry is complete and consistent) */
export function checkRegistry(root = ROOT) {
  const problems = [];
  const reg = readRegistry(root);
  const listed = registeredPages(reg);
  const onDisk = pageFolders(root);
  const fix = 'add { "page": "<folder>" } to tools/pages.json and create <folder>/page.json, then run node tools/page-hash.mjs <folder>';
  for (const f of onDisk) if (!listed.includes(f)) problems.push(`${f}: page folder has no entry in tools/pages.json (${fix.replace(/<folder>/g, f)})`);
  const seen = new Set();
  for (const f of listed) {
    if (seen.has(f)) problems.push(`${f}: listed twice in tools/pages.json`);
    seen.add(f);
    if (!onDisk.includes(f)) { problems.push(`${f}: listed in tools/pages.json but is not a page folder (no index.html or src/index.html, or excluded)`); continue; }
    if (!existsSync(join(root, f, 'page.json'))) { problems.push(`${f}: no page.json (create it, then run node tools/page-hash.mjs ${f})`); continue; }
    let pj;
    try { pj = readPageJson(root, f); } catch (e) { problems.push(`${f}/page.json: not valid JSON (${e.message})`); continue; }
    for (const k of REQUIRED) if (!(k in pj)) problems.push(`${f}/page.json: missing field "${k}"`);
    if (pj.entry && !existsSync(join(root, pj.entry))) problems.push(`${f}/page.json: entry ${pj.entry} does not exist`);
    if (typeof pj.legacy !== 'boolean') problems.push(`${f}/page.json: "legacy" must be true or false`);
    /* a migrated page is built by tools/build.mjs, so its registry entry carries src and out; a legacy one does not */
    const entry = reg.pages.find(p => p.page === f);
    if (pj.legacy === false && !(entry.src && entry.out === pj.entry)) problems.push(`${f}: page.json says legacy: false, so its tools/pages.json entry needs "src" and "out": "${pj.entry}"`);
    if (pj.legacy === true && (entry.src || entry.bundle)) problems.push(`${f}: page.json says legacy: true but tools/pages.json gives it a tools/build.mjs src; set legacy: false or remove src/out`);
  }
  return problems;
}

/* the glob and its exclusions, on a throwaway tree */
function selfTest() {
  const t = mkdtempSync(join(tmpdir(), 'registry-'));
  const touch = p => { mkdirSync(dirname(join(t, p)), { recursive: true }); writeFileSync(join(t, p), ''); };
  let fails = 0, runs = 0;
  const eq = (name, got, want) => {
    runs++;
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`);
  };
  try {
    ['knowledge-tree/index.html', 'knowledge-tree/source/src/page.html', 'knowledge-tree/source/index.html',
      'modules/00-a/index.html', 'modules/01-b/src/index.html', 'modules/02-no-page/README.md',
      'simulator/core/engine-sim.js', 'simulator/core/index.html', 'simulator/core/src/index.html',
      'simulator/lab/index.html', 'simulator/README.md'].forEach(touch);
    eq('glob finds tree, modules/*, simulator/* and nothing else', pageFolders(t), ['knowledge-tree', 'modules/00-a', 'modules/01-b', 'simulator/lab']);
    eq('simulator/core is excluded even with an index.html', pageFolders(t).includes('simulator/core'), false);
    eq('knowledge-tree/source is excluded', pageFolders(t).some(f => f.startsWith('knowledge-tree/')), false);
    eq('a module folder without index.html is not a page', pageFolders(t).includes('modules/02-no-page'), false);
    eq('no hub folder: no hub page', pageFolders(t).includes('hub'), false);
    touch('hub/src/index.html');
    eq('hub joins the glob once hub/src/index.html exists', pageFolders(t).includes('hub'), true);

    /* completeness: a page folder missing from the registry fails and is named */
    mkdirSync(join(t, 'tools'), { recursive: true });
    const pj = { name: 'x', entry: 'X', build: null, legacy: true, sources: [], deps: [], cdn: [], routes: [], hash: {} };
    for (const f of ['knowledge-tree', 'modules/00-a', 'modules/01-b', 'simulator/lab', 'hub']) writeFileSync(join(t, f, 'page.json'), JSON.stringify({ ...pj, entry: `${f}/page.json` }));
    writeFileSync(join(t, 'tools/pages.json'), JSON.stringify({ pages: ['knowledge-tree', 'modules/00-a', 'modules/01-b', 'simulator/lab', 'hub'].map(page => ({ page })) }));
    eq('complete registry passes', checkRegistry(t), []);
    writeFileSync(join(t, 'tools/pages.json'), JSON.stringify({ pages: ['knowledge-tree', 'modules/00-a', 'simulator/lab', 'hub'].map(page => ({ page })) }));
    const p = checkRegistry(t);
    eq('missing page folder fails and names the folder', p.length === 1 && p[0].startsWith('modules/01-b: page folder has no entry'), true);
    writeFileSync(join(t, 'tools/pages.json'), JSON.stringify({ pages: ['knowledge-tree', 'modules/00-a', 'modules/01-b', 'simulator/lab', 'hub', 'simulator/core'].map(page => ({ page })) }));
    eq('registering the excluded simulator/core fails', checkRegistry(t).some(s => s.startsWith('simulator/core: listed')), true);
  } finally { rmSync(t, { recursive: true, force: true }); }
  console.log(fails ? `${fails} registry self-test(s) failed` : `registry self-test: ${runs} passed, 0 failed`);
  return fails;
}

function main(argv) {
  if (argv.includes('--self-test')) { process.exitCode = selfTest() ? 1 : 0; return; }
  if (argv.includes('--list')) { console.log(pageFolders().join('\n')); return; }
  const problems = checkRegistry();
  for (const p of problems) console.log(`FAIL  ${p}`);
  const n = registeredPages(readRegistry()).length;
  console.log(problems.length ? `${problems.length} registry problem(s)` : `${n} page folders registered, ${pageFolders().length} on disk, all with page.json`);
  process.exitCode = problems.length ? 1 : 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
