// usage: node pw.js '<json config>'  config: {hash, w, h, theme, nogl, shots:[{name, js, wait}], test, rm}
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const PAGE = 'file://'+require('path').resolve(__dirname,'../../index.html');
const TH = require('path').resolve(__dirname,'node_modules/three');
(async () => {
  const cfg = JSON.parse(process.argv[2] || '{}');
  const args = cfg.nogl ? ['--disable-gpu', '--disable-webgl', '--disable-3d-apis'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const browser = await chromium.launch({ args });
  const ctx = await browser.newContext({ viewport: { width: cfg.w || 1280, height: cfg.h || 800 }, deviceScaleFactor: 1, colorScheme: cfg.theme || 'dark', reducedMotion: cfg.rm ? 'reduce' : 'no-preference', hasTouch: (cfg.w || 1280) < 700, isMobile: false });
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/, (route) => { const m = route.request().url().match(/three@0\.147\.0\/(.*)$/); const f = path.join(TH, m[1]); if (fs.existsSync(f)) route.fulfill({ path: f, contentType: 'application/javascript' }); else route.abort(); });
  if (cfg.nocdn) await ctx.route(/cdn\.jsdelivr\.net/, r => r.abort());
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  if (cfg.init) await page.addInitScript(cfg.init);
  await page.goto(PAGE + '#' + (cfg.hash || 'home'), { waitUntil: 'load' });
  await page.waitForTimeout(cfg.wait0 || 2500);
  const out = { logs };
  if (cfg.test) { out.test = await page.evaluate(async (o) => { const r = await window.__mod.selfTest(Object.assign({ silent: true }, o)); return { passed: r.passed, failed: r.failed, skipped: r.skipped, ms: r.ms, stage: r.stage, layout: r.layout, fails: r.results.filter(x => x.ok !== true).map(x => (x.ok === null ? 'SKIP ' : 'FAIL ') + x.group + ' | ' + x.name + ' | ' + x.detail), all: o.verbose ? r.results.map(x => x.name + ' | ' + x.detail) : undefined }; }, cfg.testOpts || {}); }
  for (const s of cfg.shots || []) {
    if (s.js) { try { await page.evaluate(s.js); } catch (e) { logs.push('shot js error ' + s.name + ': ' + e.message); } }
    await page.waitForTimeout(s.wait || 1200);
    if (s.name) await page.screenshot({ path: ''+require('path').resolve(__dirname,'out')+'/' + s.name + '.png' });
  }
  out.report = await page.evaluate(() => window.__mod ? window.__mod.report() : 'no __mod').catch(e => 'report err ' + e.message);
  out.errors = await page.evaluate(() => window.__mod ? window.__mod.errors() : []).catch(() => []);
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
