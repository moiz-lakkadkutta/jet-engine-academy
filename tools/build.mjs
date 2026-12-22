#!/usr/bin/env node
/* Jet Engine Academy · page builder
   Every page is authored as src/index.html that links shared kit files and its own
   source files. This tool inlines them so each published page is ONE self-contained
   file (what a hosted artifact needs), and the kit stays a single source of truth.

   In a source page, mark what to inline with data-inline:
     <script src="../../kit/physics/gas.js" data-inline></script>
     <link rel="stylesheet" href="../../kit/ui/tokens.css" data-inline>
   Paths are relative to the source page. Everything else (CDN scripts, fonts) is left alone.

   Usage:
     node tools/build.mjs            build every page in tools/pages.json that has src or bundle (registry-only
                                     entries and legacy pages, which keep their own build, are skipped)
     node tools/build.mjs --check    fail if any built page is out of date with its sources
     node tools/build.mjs <src> <out>  build one page
   With no <src> <out>, it also builds (or with --check, checks) the unit pages, tools/pages.json "units", through
   tools/build-units.mjs: one self-contained page per lesson unit, modules/NN-name/units/<unit>.html.

   JS bundles: a pages.json entry { "bundle": ["kit/physics/gas.js", "simulator/core/src/engine-sim.js"], "out": "..." }
   concatenates the files into one self-contained script. Every part but the last runs in a function
   scope where module, exports, define and require are undefined, so a UMD part takes its browser branch
   and sets its global (globalThis.JetGas) in Node and in the browser alike. The last part is left as
   written, so the bundle still exports through module.exports in Node and runs its own self-test.
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run as runUnits } from './build-units.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = p => relative(ROOT, p).split('\\').join('/');

const SCRIPT_RE = /<script\b([^>]*?)\bsrc="([^"]+)"([^>]*?)\bdata-inline\b([^>]*)><\/script>/g;
const LINK_RE = /<link\b([^>]*?)\bhref="([^"]+)"([^>]*?)\bdata-inline\b([^>]*)>/g;

function read(file, from) {
  if (!existsSync(file)) throw new Error(`${rel(from)}: inlined file not found: ${rel(file)}`);
  return readFileSync(file, 'utf8');
}
/* keep inlined code from closing its own tag early */
const safeJs = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const safeCss = s => s.replace(/<\/style/gi, '<\\/style');

export function build(srcPath) {
  const src = resolve(srcPath), base = dirname(src);
  let html = readFileSync(src, 'utf8');
  const used = [];
  /* inlined scripts are held aside while the link pass runs, so a <link … data-inline> written inside an inlined
     file (a usage comment, say) is left as text and never inlined into it */
  const held = [], tag = i => `\u0000jet-inline-${i}\u0000`;
  html = html.replace(SCRIPT_RE, (m, a, href, b, c) => {
    const f = resolve(base, href); used.push(rel(f));
    const attrs = (a + b + c).replace(/\s+/g, ' ').trim();
    held.push(`<script${attrs ? ' ' + attrs : ''} data-src="${rel(f)}">\n${safeJs(read(f, src)).replace(/\s+$/, '')}\n</script>`);
    return tag(held.length - 1);
  });
  html = html.replace(LINK_RE, (m, a, href) => {
    const f = resolve(base, href); used.push(rel(f));
    return `<style data-src="${rel(f)}">\n${safeCss(read(f, src)).replace(/\s+$/, '')}\n</style>`;
  });
  html = html.replace(/\u0000jet-inline-(\d+)\u0000/g, (m, i) => held[+i]);
  const stamp = `<!-- built by tools/build.mjs from ${rel(src)}; inlined: ${used.join(', ') || 'nothing'}. Edit the sources, not this file. -->\n`;
  html = html.replace(/^(<!DOCTYPE[^>]*>\s*)?/i, d => (d || '') + stamp);
  return { html, used };
}

export function bundle(parts) {
  const files = parts.map(p => resolve(ROOT, p)), used = files.map(rel);
  const body = files.map((f, i) => {
    const code = read(f, f).replace(/\s+$/, '');
    return i < files.length - 1
      ? `/* ---- ${rel(f)} (bundled: runs with module/exports/define/require hidden, so it sets its global) ---- */\n;(function (module, exports, define, require) {\n${code}\n}).call(globalThis);`
      : `/* ---- ${rel(f)} ---- */\n${code}`;
  }).join('\n\n');
  return { html: `/* built by tools/build.mjs from ${used.join(' + ')}. Edit the sources, not this file. */\n${body}\n`, used };
}

function main(argv) {
  const check = argv.includes('--check');
  const args = argv.filter(a => !a.startsWith('--'));
  const pages = args.length === 2 ? [{ src: args[0], out: args[1] }]
    : JSON.parse(readFileSync(resolve(ROOT, 'tools/pages.json'), 'utf8')).pages.filter(p => (p.src || p.bundle) && !p.legacy).map(p => p.bundle ? { bundle: p.bundle, out: resolve(ROOT, p.out) } : { src: resolve(ROOT, p.src), out: resolve(ROOT, p.out) });
  let stale = 0;
  for (const p of pages) {
    const { html, used } = p.bundle ? bundle(p.bundle) : build(p.src);
    const cur = existsSync(p.out) ? readFileSync(p.out, 'utf8') : null;
    if (check) {
      if (cur !== html) { stale++; console.log(`STALE  ${rel(resolve(p.out))}  (rebuild: node tools/build.mjs)`); }
      else console.log(`ok     ${rel(resolve(p.out))}`);
    } else {
      if (cur !== html) writeFileSync(p.out, html);
      console.log(`${cur === html ? 'same ' : 'built'}  ${rel(resolve(p.out))}  ${(html.length / 1024).toFixed(0)} KB  (${used.length} inlined)`);
    }
  }
  /* the unit pages (tools/build-units.mjs: stale, over budget, a glyph missing, "runtime=", unregistered) */
  const units = args.length === 2 ? 0 : runUnits(check ? ['--check'] : []);
  if (check && stale) console.log(`${stale} page(s) out of date.`);
  if (stale || units) process.exitCode = 1;
  else if (check) console.log(`${pages.length} built pages and the unit pages are up to date`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
