const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.env.THREE_DIR || '/home/user/work/node_modules/three/';
const URLB = 'file://' + (process.env.OUT || '/home/user/work/k10/site/index.html');
async function mk(browser, o) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 1280, height: o.h || 800 }, deviceScaleFactor: 1, colorScheme: o.scheme || 'dark', hasTouch: !!o.touch, isMobile: !!o.mobile });
  if (o.storage) await ctx.addInitScript(s => { try { Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); } catch (e) {} }, o.storage);
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**', r => { const u = new URL(r.request().url()); const p = ROOT + u.pathname.replace('/npm/three@0.147.0/', ''); if (fs.existsSync(p)) r.fulfill({ path: p, contentType: 'application/javascript' }); else r.abort(); });
  const page = await ctx.newPage(); page.errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') page.errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => page.errs.push('pageerror: ' + e.stack));
  return { ctx, page };
}
const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
module.exports = { mk, launch, URLB };
if (require.main === module) (async () => {
  const b = await launch(); const { page } = await mk(b, {});
  await page.goto(URLB + (process.argv[2] || ''));
  await page.waitForTimeout(+process.argv[3] || 6000);
  console.log(JSON.stringify(await page.evaluate(() => window.__k10 && __k10.state())));
  await page.screenshot({ path: '/home/user/work/k10/shots/smoke.png' });
  console.log(page.errs.join('\n'));
  await b.close();
})();
