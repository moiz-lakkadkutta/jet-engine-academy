const { mk, launch, URLB } = require('./pw.js');
(async () => { const b = await launch(); const { page } = await mk(b, {});
  await page.goto(URLB + '?intro=0'); await page.waitForTimeout(6000);
  console.log(JSON.stringify(await page.evaluate(() => __k10.report().cam)));
  await page.evaluate(() => __k10.go('k4')); await page.waitForTimeout(500); await page.evaluate(() => __k10.open('intuition'));
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(500); console.log(JSON.stringify(await page.evaluate(() => [__k10.report().cam, __k10.state().safe, __k10.state().sheet]))); }
  await b.close(); })();
