// f4 tests: a static server for the repo, for the Playwright checks in this folder. The built page (units/f4.html) is never read from the
// disk: it is built in memory from today's sources, so a stale one cannot pass or fail a test.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
export { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const BUILT = '/modules/00-foundations/units/f4.html'; let built = null; const build = () => built ||= import('../../../../../tools/build-units.mjs').then(m => m.buildUnit('modules/00-foundations/lessons/f4').html);
export const serve = () => new Promise(res => { const s = http.createServer(async (req, rsp) => {
  if (req.url.split(/[?#]/)[0] === BUILT) { const h = await build(); rsp.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' }); return rsp.end(h); }
  const f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).listen(0, '127.0.0.1', () => res(s)); });
export const UNIT = 'modules/00-foundations/lessons/f4/';
/* three.js for the 3D part (fun/lever3d.js), from the test tools' cache; not there: refused like the rest, and the test says so */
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
