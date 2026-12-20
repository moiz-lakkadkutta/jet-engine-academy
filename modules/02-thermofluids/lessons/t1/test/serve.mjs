// t1 browser tests: a static server for the repo (shared by cues.mjs, unit-page.mjs and frames.mjs) and Playwright.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
export const UNIT = 'modules/02-thermofluids/lessons/t1/';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export const serve = () => new Promise(res => { const s = http.createServer((req, rsp) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).listen(0, '127.0.0.1', () => res({ srv: s, BASE: `http://127.0.0.1:${s.address().port}/` })); });
/* a page with no network beyond the server (fonts answered empty), errors collected */
export async function open(browser, BASE, url, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 860 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(u => !u.href.startsWith(BASE), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(BASE + url);
  return { page, ctx, errors };
}
