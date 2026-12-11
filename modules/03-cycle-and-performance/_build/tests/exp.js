const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { localStorage.setItem('jet-mod-c', JSON.stringify({ v: 1, level: 'all', hudTip: 1, intro: 1 })); });
  const page = await ctx.newPage();
  await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const f = path.join('/tmp/cwork/node_modules/three', u.pathname.replace('/npm/three@0.147.0/', '')); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort(); });
  await page.route('https://fonts.**', r => r.abort());
  await page.goto('file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html#c1-engine'); await W(3000);
  const steps = JSON.parse(process.argv[2]);
  for (const [name, code] of steps) { const r = await page.evaluate(code); console.log(name, JSON.stringify(r)); await W(800); await page.screenshot({ path: '/tmp/cwork/shots3/exp-' + name + '.png', clip: { x: 0, y: 100, width: 691, height: 500 } }); }
  await browser.close();
})();
