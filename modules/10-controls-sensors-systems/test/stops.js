const { mk, launch, URLB } = require('./pw.js');
const [,, ids = 'k3', W = '1280', H = '800', pre = 'x'] = process.argv;
(async () => { const b = await launch(); const { page } = await mk(b, { w: +W, h: +H });
  await page.goto(URLB + '?intro=0'); await page.waitForTimeout(6000);
  for (const id of ids.split(',')) { await page.evaluate(i => __k10.go(i), id); await page.waitForTimeout(2600);
    await page.screenshot({ path: '/tmp/' + pre + '-' + id + '.png' }); }
  console.log(JSON.stringify(await page.evaluate(() => __k10.report().errs || 0))); await b.close(); })();
