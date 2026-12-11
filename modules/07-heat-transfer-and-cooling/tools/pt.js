const { chromium } = require('playwright');
const fs = require('fs');
const FILE = 'file://' + require('path').join(__dirname, '..', 'index.html');
async function open(browser, opts) {
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1280, height: opts.h || 800 }, deviceScaleFactor: 1, hasTouch: !!opts.touch, isMobile: !!opts.touch });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.route('**/*', r => {
    const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.147.0/')) { const p = (process.env.THREE_DIR || require('path').join(__dirname, 'three-0.147.0')) + '/' + u.split('three@0.147.0/')[1]; return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(p) }); }
    if (u.includes('fonts.googleapis') || u.includes('fonts.gstatic')) return r.abort();
    return r.continue();
  });
  if (opts.storage) await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, opts.storage);
  await page.goto(FILE + (opts.hash || ''),{timeout:180000});
  await page.waitForTimeout(opts.wait || 2500);
  return { ctx, page, errs };
}
module.exports = { open, launch: () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }) };
if (require.main === module) (async () => {
  const b = await module.exports.launch();
  const hash = process.argv[2] || '';
  const { page, errs } = await module.exports.open(b, { hash, w: +process.argv[3] || 1280, h: +process.argv[4] || 800, storage: process.argv[5] ? JSON.parse(process.argv[5]) : null });
  const r = await page.evaluate(() => { try { const t = __jeaH.selfTest(); return { t, webgl: __jeaH.S.webgl, two: __jeaH.S.two, tier: __jeaH.S.tier, err: __jeaH.errlog }; } catch (e) { return 'ERR ' + e.message + e.stack; } });
  console.log(JSON.stringify(r, null, 1)); console.log('console:', errs.slice(0, 20));
  await page.screenshot({ path: '/tmp/s.png' });
  await b.close();
})();
