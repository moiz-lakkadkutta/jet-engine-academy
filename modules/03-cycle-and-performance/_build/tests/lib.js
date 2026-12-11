const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const THREE_DIR = '/tmp/cwork/node_modules/three';
async function open(opts) {
  opts = opts || {};
  const browser = opts.browser || await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1280, height: opts.h || 800 }, deviceScaleFactor: 1, colorScheme: opts.dark ? 'dark' : 'light', reducedMotion: opts.rm ? 'reduce' : 'no-preference' });
  if (opts.storage) await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, opts.storage);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.route('https://cdn.jsdelivr.net/**', r => {
    if (opts.nocdn) return r.abort();
    const u = new URL(r.request().url()); const p = u.pathname.replace('/npm/three@0.147.0/', '');
    const f = path.join(THREE_DIR, p);
    if (fs.existsSync(f)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) });
    return r.abort();
  });
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('https://fonts.gstatic.com/**', r => r.abort());
  return { browser, ctx, page, errs };
}
module.exports = { open, BASE: 'file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html' };
