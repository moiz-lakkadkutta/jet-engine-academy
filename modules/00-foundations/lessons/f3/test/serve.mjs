// f3 tests: a static server for the repo, for the Playwright checks in this folder (cues.mjs, unit-page.mjs, frames.mjs).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
export { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export const serve = () => new Promise((res, rej) => { const s = http.createServer((req, rsp) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).on('error', rej).listen(+process.env.F3_PORT || 0, '127.0.0.1', () => res(s)); });   // any free port, so runs can go side by side
/* run jobs, at most n at once */
export const pool = async (jobs, n = 4) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };
export const UNIT = 'modules/00-foundations/lessons/f3/';
/* three.js for the shaft test (fun/shaft3d.js), from the test tools' cache; not there: refused like the rest, and the test says so */
const three = url => { if (!url.startsWith('https://cdn.jsdelivr.net/npm/three@0.147.0/')) return null; const d = path.join(ROOT, 'tools/qa/vendor-cache'), m = fs.existsSync(d) && fs.readdirSync(d).find(n => n.endsWith('.json') && JSON.parse(fs.readFileSync(path.join(d, n))).url === url); return m ? fs.readFileSync(path.join(d, m.replace('.json', '.bin'))) : null; };
/* a page in a fresh context: fonts stubbed, three.js from the cache, anything else off the server refused; errors collected */
export async function open(browser, base, url, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 860 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(u => !u.href.startsWith(base), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : three(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: three(r.request().url()) }) : r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + url);
  return { page, ctx, errors };
}
