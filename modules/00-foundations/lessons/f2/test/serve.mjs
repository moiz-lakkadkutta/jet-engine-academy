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
/* the Do's six hand steps, by keys: each value worked out from the page's own printed facts, typed to 4 figures (kilograms to the whole kilogram); returns what the learner sees */
export const handValues = page => page.evaluate(() => { const t = document.querySelector('#do .facts').innerText.replace(/(\d),(?=\d{3})/g, '$1'), n = re => re.exec(t).slice(1).map(Number), four = v => +v.toPrecision(v >= 1e4 ? 5 : 4), R = n(/Fuel at the start: (\d+)/)[0], res = +/reserve of ([\d,]+) kg/.exec(document.querySelector('#do .ctx').innerText)[1].replace(',', '');
  const [w, a, p, q, T] = n(/: ([\d.]+) kg\/s for (\d+) s, then a straight fall from ([\d.]+) to ([\d.]+) kg\/s over (\d+) s/), [km] = n(/it is (\d+) km from home/), [r1, m1, r2, m2] = n(/reads (\d+) kg at minute (\d+) and (\d+) kg at minute (\d+)/), [out, home] = n(/([\d.]+) m\/s out, ([\d.]+) m\/s home/);
  const A = Math.round(w * a + (p + q) / 2 * T), W = four((r2 - r1) / (m2 - m1) / 60), O = four(1000 * W / out), H = four(1000 * W / home), free = Math.round(R - A - res - km * H); return [A, W, O, H, free, four((a + T) / 60 + free / (O + H) * 1000 / out / 60)]; });
export const handWork = async (page, from = 0) => { const v = await handValues(page); for (const [i, x] of v.entries()) { if (i < from) continue; await page.fill(`#dhand${i}`, String(x)); await page.press(`#dhand${i}`, 'Enter'); await page.waitForTimeout(60); } return page.innerText('#do .hand'); };
/* three.js for the tank (fun/tank3d.js), from the test tools' cache; not there: refused like the rest, and the test says so */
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
