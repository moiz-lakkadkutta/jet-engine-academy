#!/usr/bin/env node
/* Jet Engine Academy · page hashes
   Records, in <page folder>/page.json, SHA-256 hashes of what a page is made from, so tools/test.mjs can tell
   when a page's sources, its published file or anything it loads from outside its folder has changed without
   page.json being brought up to date.

     hash.sources  the files matched by page.json "sources" (globs, repo-relative)
     hash.out      the published file, page.json "entry"
     hash.deps     the files listed in page.json "deps" (repo files the page inlines or loads from outside its
                   folder: the simulator core bundle, kit files, sibling simulator files, build inputs such as
                   knowledge-tree/tree.json). A change to simulator/core/engine-sim.js or a kit file therefore
                   flags every page that depends on it.

   Each hash is SHA-256 over "<path>\0<sha256 of the file's bytes>\n" for every file, in sorted path order, so a
   rename, an added file and a removed file all change it. Files are what git tracks plus untracked files git does
   not ignore (node_modules, build temp files and the like never count).

   This tool runs nothing else: it does not run any page's build. Build the page first with its own command
   (page.json "build"), then record. tools/test.mjs checks all three hashes for legacy pages; for pages built by
   tools/build.mjs (legacy: false) it checks deps only, because tools/build.mjs --check already ties their
   published file to their sources, and records null for sources and out.

   Usage:
     node tools/page-hash.mjs <page folder> [...]   recompute and write the hashes (e.g. modules/04-inlets-nozzles-acoustics)
     node tools/page-hash.mjs --all                 recompute and write every registered page
     node tools/page-hash.mjs --check               fail if any registered page's hashes are out of date

   Unit pages (tools/pages.json "units", built by tools/build-units.mjs) keep their hashes in their pages.json entry, as
   they have no page folder: sources = every file in the unit folder (src), out = the built page, deps = every file
   outside the unit folder that the build inlines (the lesson runtime, the kit files, the embedded fonts).
     node tools/page-hash.mjs modules/05-turbomachinery/units/m1.html   record one unit page (its "out")
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, readRegistry, registeredPages } from './registry.mjs';
import { buildUnit } from './build-units.mjs';

const sha = b => createHash('sha256').update(b).digest('hex');

let FILES = null;
/* repo files: tracked plus untracked-but-not-ignored, repo-relative with forward slashes */
function repoFiles() {
  if (!FILES) {
    const out = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
    FILES = [...new Set(out.split('\0').filter(Boolean))].filter(f => existsSync(join(ROOT, f))).sort();
  }
  return FILES;
}

/* glob -> RegExp: ** matches across folders, * and ? within one path segment */
export function globRe(g) {
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') { re += g[i + 2] === '/' ? '(?:.*/)?' : '.*'; i += g[i + 2] === '/' ? 2 : 1; }
    else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

export function expand(globs, label) {
  const files = new Set(), all = repoFiles();
  for (const g of globs) {
    const re = globRe(g), hit = all.filter(f => re.test(f) && !f.endsWith('/page.json'));  /* page.json holds the hashes, so it is never hashed */
    if (!hit.length) throw new Error(`${label}: "${g}" matches no file`);
    hit.forEach(f => files.add(f));
  }
  return [...files].sort();
}

export function hashFiles(files) {
  return sha(files.map(f => `${f}\0${sha(readFileSync(join(ROOT, f)))}\n`).join(''));
}

export function computeHashes(folder) {
  const pj = JSON.parse(readFileSync(join(ROOT, folder, 'page.json'), 'utf8'));
  const deps = hashFiles(expand(pj.deps || [], `${folder} deps`));
  if (!pj.legacy) return { pj, hash: { sources: null, out: null, deps } };
  return { pj, hash: { sources: hashFiles(expand(pj.sources, `${folder} sources`)), out: hashFiles(expand([pj.entry], `${folder} entry`)), deps } };
}

/* ---- unit pages: hashes in their tools/pages.json "units" entry ---- */
const REG = join(ROOT, 'tools/pages.json');
const unitEntries = () => JSON.parse(readFileSync(REG, 'utf8')).units || [];
export function computeUnitHashes(u) {
  const src = u.src.replace(/\/+$/, '') + '/', b = buildUnit(src);
  const deps = b.used.concat(b.fontFiles).filter(f => !f.startsWith(src));
  return { sources: hashFiles(expand([src + '**'], `${u.out} sources`)), out: hashFiles(expand([u.out], `${u.out} out`)), deps: hashFiles([...new Set(deps)].sort()) };
}
function writeUnit(out) {
  const text = readFileSync(REG, 'utf8'), reg = JSON.parse(text), u = (reg.units || []).find(x => x.out === out);
  if (!u) { console.log(`${out}: no entry in tools/pages.json "units"`); process.exitCode = 1; return; }
  const hash = computeUnitHashes(u);
  /* rewrite only this entry's "hash" line, so the file keeps its hand layout */
  const re = new RegExp(`("out":\\s*"${out.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}",\\s*"hash":\\s*)\\{[^}]*\\}`);
  if (!re.test(text)) throw new Error(`tools/pages.json: the "units" entry for ${out} needs "out" then "hash" on one line`);
  writeFileSync(REG, text.replace(re, `$1${JSON.stringify(hash).replace(/,/g, ', ').replace(/:/g, ': ')}`));
  console.log(`hashed ${out}  sources ${hash.sources.slice(0, 12)}  out ${hash.out.slice(0, 12)}  deps ${hash.deps.slice(0, 12)}`);
}
function checkUnits() {
  let stale = 0; const us = unitEntries();
  for (const u of us) {
    let h; try { h = computeUnitHashes(u); } catch (e) { stale++; console.log(`FAIL  ${u.out}: ${e.message}`); continue; }
    const rec = u.hash || {}, diff = ['sources', 'out', 'deps'].filter(k => rec[k] !== h[k]);
    if (!diff.length) continue;
    stale++;
    console.log(`STALE ${u.out}: ${diff.join(', ')} changed since tools/pages.json was recorded. ${diff.includes('out') ? '' : `rebuild with \`node tools/build-units.mjs ${u.unit}\`, then `}update with: node tools/page-hash.mjs ${u.out}`);
  }
  return { stale, n: us.length };
}

function write(folder) {
  const { pj, hash } = computeHashes(folder);
  pj.hash = hash;
  writeFileSync(join(ROOT, folder, 'page.json'), JSON.stringify(pj, null, 2) + '\n');
  console.log(`hashed ${folder}  sources ${String(hash.sources).slice(0, 12)}  out ${String(hash.out).slice(0, 12)}  deps ${hash.deps.slice(0, 12)}`);
}

function check() {
  let stale = 0, n = 0;
  for (const folder of registeredPages(readRegistry())) {
    n++;
    let res;
    try { res = computeHashes(folder); } catch (e) { stale++; console.log(`FAIL  ${folder}: ${e.message}`); continue; }
    const { pj, hash } = res, rec = pj.hash || {};
    const diff = ['sources', 'out', 'deps'].filter(k => rec[k] !== hash[k]);
    if (!diff.length) continue;
    stale++;
    const why = diff.map(k => k === 'deps' ? `deps (${(pj.deps || []).join(', ')})` : k === 'out' ? `out (${pj.entry})` : 'sources').join(', ');
    const build = pj.legacy && pj.build && diff.includes('sources') ? `rebuild with \`${pj.build}\`, then ` : '';
    console.log(`STALE ${folder}: ${why} changed since page.json was recorded. ${build}update with: node tools/page-hash.mjs ${folder}`);
  }
  const un = checkUnits();
  stale += un.stale; n += un.n;
  console.log(stale ? `${stale} of ${n} page(s) have out-of-date hashes` : `${n} pages: sources, out and deps hashes match page.json (${un.n} unit pages: tools/pages.json)`);
  return stale;
}

function main(argv) {
  if (argv.includes('--check')) { process.exitCode = check() ? 1 : 0; return; }
  const folders = argv.includes('--all') ? registeredPages(readRegistry()) : argv.filter(a => !a.startsWith('--')).map(a => a.replace(/\/+$/, ''));
  if (!folders.length) { console.log('usage: node tools/page-hash.mjs <page folder> [...] | --all | --check'); process.exitCode = 2; return; }
  for (const f of folders) {
    if (/\/units\/[^/]+\.html$/.test(f)) { writeUnit(f); continue; }
    if (!existsSync(join(ROOT, f, 'page.json'))) { console.log(`no page.json in ${f}`); process.exitCode = 1; continue; }
    write(f);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
