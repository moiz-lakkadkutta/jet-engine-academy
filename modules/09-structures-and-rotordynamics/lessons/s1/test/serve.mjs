// s1 tests: a static server for the repo, for the Playwright checks in this folder (cues, keyboard, hidden, labels, do-view, copy, unit-page, pull3d).
// `plant` puts a fault in one served file, never in the lesson: { file: end of its path, a, z }: a must stand in it exactly once.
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
export const UNIT = 'modules/09-structures-and-rotordynamics/lessons/s1/';
/* three.js for the 3D part (fun/pull3d.js), from the test tools' cache; not there: refused like the rest, and the test says so */
const three = url => { if (!url.startsWith('https://cdn.jsdelivr.net/npm/three@0.147.0/')) return null; const d = path.join(ROOT, 'tools/qa/vendor-cache'), m = fs.existsSync(d) && fs.readdirSync(d).find(n => n.endsWith('.json') && JSON.parse(fs.readFileSync(path.join(d, n))).url === url); return m ? fs.readFileSync(path.join(d, m.replace('.json', '.bin'))) : null; };
/* a page in a fresh context: fonts stubbed, three.js from the cache, anything else off the server refused; errors collected */
export async function open(browser, base, url, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 860 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(u => !u.href.startsWith(base), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : three(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: three(r.request().url()) }) : r.abort());
  if (o.plant) { const { file, a, z } = o.plant; await ctx.route(u => u.href.startsWith(base) && u.pathname.endsWith(file), r => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname)), t = fs.readFileSync(f, 'utf8'), n = t.split(a).length - 1; if (n !== 1) { console.log(`FAIL planted: found ${n} times, not once, in ${file}: ${a}`); process.exit(1); } return r.fulfill({ status: 200, contentType: MIME[path.extname(f)], body: t.replace(a, () => z) }); }); }
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + url);
  return { page, ctx, errors };
}
