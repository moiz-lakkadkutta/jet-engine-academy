const { open, BASE } = require('./lib');
(async () => {
  const { browser, page, errs } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1 }) } });
  await page.goto(BASE + (process.argv[2] || '#lab-detective'), { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  console.log(await page.evaluate(() => { const G = window.__cyc.GL, s = window.__cyc.state; return JSON.stringify({ scene: s.scene, cam: G.cam.position.toArray().map(v=>+v.toFixed(2)), tgt: G.ctl.target.toArray(), nac: s.prof && s.prof.nacMax }); }));
  console.log(errs.filter(e => !/GPU stall/.test(e)).join('\n'));
  await browser.close();
})();
