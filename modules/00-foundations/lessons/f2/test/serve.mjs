// f2 tests: a static server for the repo, for the Playwright checks in this folder (cues.mjs, unit-page.mjs, frames.mjs).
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
}).on('error', rej).listen(+process.env.F2_PORT || 0, '127.0.0.1', () => res(s)); });   // any free port, so runs can go side by side
/* run jobs, at most n at once */
export const pool = async (jobs, n = 4) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };
export const UNIT = 'modules/00-foundations/lessons/f2/';
/* the Do's three hand steps, by keys: each value worked out from the page's own facts, typed to 4 figures; returns what the learner sees */
export const handWork = async page => { const v = await page.evaluate(() => { const { A, F2: X } = { A: F2.A, F2 }; return [A.FUEL - Math.round(X.H.used), 1000 * +X.Wcr.toFixed(4) / +X.Vout.toFixed(1), 1000 * +X.Wcr.toFixed(4) / +X.Vhome.toFixed(1)]; });
  for (const [i, x] of v.entries()) { await page.fill(`#dhand${i}`, String(+x.toPrecision(i ? 4 : 5))); await page.press(`#dhand${i}`, 'Enter'); await page.waitForTimeout(60); } return page.innerText('#do .hand'); };
/* a page in a fresh context: fonts stubbed, anything off the server refused; errors collected */
export async function open(browser, base, url, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1280, height: o.height || 860 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(u => !u.href.startsWith(base), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + url);
  return { page, ctx, errors };
}
