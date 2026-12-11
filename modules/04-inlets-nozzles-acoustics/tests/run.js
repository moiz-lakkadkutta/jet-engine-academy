const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const FILE = 'file://' + require('path').resolve(__dirname, '../index.html');
const NM = process.env.THREE_DIR || require('path').resolve(__dirname, 'node_modules/three');
async function page(b, w, h, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: opts.scheme || 'dark', reducedMotion: opts.rm ? 'reduce' : 'no-preference', hasTouch: w < 600 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.route('**/*', r => {
    const u = r.request().url();
    if (u.includes('cdn.jsdelivr.net/npm/three@0.147.0/')) { const f = path.join(NM, u.split('three@0.147.0/')[1]); return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); }
    if (u.includes('fonts.googleapis') ) return r.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (u.startsWith('file://')) return r.continue();
    return r.fulfill({ status: 404, body: '' });
  });
  p.errs = errs;
  return p;
}
module.exports = { page, FILE, launch: () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }) };
if (require.main === module) (async () => {
  const b = await module.exports.launch();
  const p = await page(b, 1280, 800);
  await p.goto(FILE + (process.argv[2] || ''));
  await p.waitForTimeout(3000);
  const st = await p.evaluate(() => window.__modI ? window.__modI.state : 'no modI');
  console.log(JSON.stringify(st));
  const r = await p.evaluate(() => { const t = window.__modI.selfTest(); return { pass: t.pass, fail: t.fail, renderer: t.renderer, failures: t.failures }; });
  console.log(JSON.stringify(r, null, 1));
  console.log(p.errs.join('\n'));
  await p.screenshot({ path: '/tmp/s0.png' });
  await b.close();
})();
