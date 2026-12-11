const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { if(!sessionStorage.s){localStorage.setItem('jet-mod-c', JSON.stringify({ v: 1, level: 'all', hudTip: 1 }));sessionStorage.s=1} });
  const page = await ctx.newPage(); page.on('pageerror',e=>console.log('ERR',e.message));
  await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const f = path.join('/tmp/cwork/node_modules/three', u.pathname.replace('/npm/three@0.147.0/', '')); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort(); });
  await page.route('https://fonts.**', r => r.abort());
  await page.goto('file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html'); await W(6500);
  for (const v of [3, 8, 15]) { await page.evaluate(v => { const i = document.getElementById('sl-BPR-h'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, v); await W(1500);
    console.log(v, await page.evaluate(() => { const G = window.__cyc.GL; return JSON.stringify({ box: G.box && G.box.map(x => +x.toFixed(2)), key: G.boxScene, hb: G.heroBox && G.heroBox.map(x=>+x.toFixed(2)), cam: G.cam.position.toArray().map(x => +x.toFixed(2)), bpr: window.__cyc.state.inp.BPR, nac: window.__cyc.state.prof.nacMax.toFixed(2) }); })); }
  await browser.close();
})();
