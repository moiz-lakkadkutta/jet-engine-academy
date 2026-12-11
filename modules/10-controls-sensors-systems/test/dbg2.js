const { mk, launch, URLB } = require('./pw.js');
(async () => { const b = await launch(); const { page } = await mk(b, {});
  await page.goto(URLB + '?intro=0'); await page.waitForTimeout(7000);
  await page.addStyleTag({ content: '.scrim,#flash{display:none!important}' }); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/noscrim.png' });
  const info = await page.evaluate(() => { const r = []; r.push(getComputedStyle(document.getElementById('gl')).opacity); return r; }); console.log(info);
  await b.close(); })();
