const { open, BASE } = require('./lib');
(async () => {
  const { browser, page, errs } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1 }) } });
  await page.goto(BASE + '#home' + (process.argv[2] || ''), { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  console.log(await page.evaluate(() => { const G = window.__cyc.GL; return JSON.stringify({ tier: G.tier, bg: !!(G.scene && G.scene.background), comp: !!G.comp, on: G.on }); }));
  await page.screenshot({ path: '/tmp/cwork/t/dbg.png' });
  console.log(errs.filter(e => !/GPU stall/.test(e)).join('\n'));
  await browser.close();
})();
