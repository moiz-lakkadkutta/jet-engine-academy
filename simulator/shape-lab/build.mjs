/* Shape Lab: single-file build.
   node build.mjs  ->  dist/shape-lab.html
   Inlines every local script (and ../core/engine-sim.js when present). three.js stays on its pinned jsDelivr URLs,
   web fonts stay on Google Fonts; both are optional at run time (the page falls back to a flat view and system fonts).
   Links back to the course are rewritten for the dist/ folder. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(HERE, 'dist');
const OUT = path.join(OUT_DIR, 'shape-lab.html');
let html = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');

/* the course lives two levels up from this folder; dist/ adds one */
const fixLinks = s => s.split('../../knowledge-tree/').join('../../../knowledge-tree/');
const safe = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

let inlined = 0, skipped = [];
html = html.replace(/<script\b([^>]*)\bsrc="([^"]+)"([^>]*)><\/script>/g, (tag, pre, src, post) => {
  if (/^https?:/.test(src)) return tag;                                  // CDN: keep
  const file = path.resolve(HERE, src);
  if (!fs.existsSync(file)) { skipped.push(src); return `<!-- ${src} not found at build time -->`; }
  inlined++;
  const code = fixLinks(fs.readFileSync(file, 'utf8'));
  return `<script data-src="${src}">\n${safe(code)}\n</script>`;
});
html = html.replace(/<link rel="stylesheet" href="(?!https?:)([^"]+)">/g, (tag, href) => {
  const file = path.resolve(HERE, href);
  if (!fs.existsSync(file)) return tag;
  inlined++;
  return `<style data-src="${href}">\n${fs.readFileSync(file, 'utf8')}\n</style>`;
});
html = fixLinks(html);
html = html.replace('<head>', `<head>\n<!-- Shape Lab single-file build, ${new Date().toISOString().slice(0, 10)}. Source: simulator/shape-lab/ -->`);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT, html);
console.log(`wrote ${path.relative(process.cwd(), OUT)}: ${(html.length / 1024).toFixed(0)} KB, ${inlined} files inlined${skipped.length ? ', not found: ' + skipped.join(', ') : ''}`);
