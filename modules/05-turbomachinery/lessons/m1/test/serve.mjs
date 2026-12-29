// m1 tests: a static server for the repo, for the Playwright checks in this folder (cues.mjs, unit-page.mjs, frames.mjs).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
export { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export const serve = () => new Promise(res => { const s = http.createServer((req, rsp) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).listen(0, '127.0.0.1', () => res(s)); });
export const UNIT = 'modules/05-turbomachinery/lessons/m1/';
/* three.js for the blade row (fun/row3d.js), from the test tools' cache; not there: refused like the rest, and the test says so */
const three = url => { if (!url.startsWith('https://cdn.jsdelivr.net/npm/three@0.147.0/')) return null; const d = path.join(ROOT, 'tools/qa/vendor-cache'), m = fs.existsSync(d) && fs.readdirSync(d).find(n => n.endsWith('.json') && JSON.parse(fs.readFileSync(path.join(d, n))).url === url); return m ? fs.readFileSync(path.join(d, m.replace('.json', '.bin'))) : null; };
/* a page in a fresh context: fonts stubbed, three.js from the cache, anything else off the server refused; errors collected */
export async function open(browser, base, url, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 860 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(u => !u.href.startsWith(base), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : three(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: three(r.request().url()) }) : r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (o.seed) await page.addInitScript(s => { let a = s; window.__reseed = () => { a = s; }; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, o.seed);
  await page.goto(base + url);
  return { page, ctx, errors };
}
/* a fault for a planted test: a is written as in the sources, but the page's scripts are squeezed (index.html, meta build), so its spaces may be gone.
   finds: how often a stands in the page; put: the page with z in its place */
const loose = a => new RegExp(a.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('\\s*'), 'g');
export const finds = (html, a) => (html.match(loose(a)) || []).length, put = (html, a, z) => html.replace(loose(a), () => z);
