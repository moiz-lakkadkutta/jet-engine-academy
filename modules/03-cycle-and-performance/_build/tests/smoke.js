const { open, BASE } = require('./lib');
(async () => {
  const { browser, page, errs } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1 }) } });
  await page.goto(BASE + '#home', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const st = await page.evaluate(() => ({ gl: document.getElementById('app').className, rep: window.__cyc && window.__cyc.report() }));
  console.log(JSON.stringify(st));
  await page.screenshot({ path: '/tmp/cwork/t/home.png' });
  console.log(errs.join('\n'));
  await browser.close();
})();
