const { mk, launch, URLB } = require('./pw.js');
const W = +(process.argv[2] || 1280), H = +(process.argv[3] || 800);
(async () => { const b = await launch(); const { page } = await mk(b, { w: W, h: H, mobile: W < 600, touch: W < 600 });
  await page.goto(URLB + '?intro=0'); await page.waitForTimeout(6000);
  for (let i = 0; i < 13; i++) {
    await page.evaluate(i => __k10.go(i), i); await page.waitForTimeout(500);
    await page.evaluate(() => __k10.bench(true)); await page.waitForTimeout(500);
    const n = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); let c = 0;
      for (let pass = 0; pass < 2; pass++) {
        const els = [...document.querySelectorAll('.bench button, .bench input[type=range], .bench input[type=checkbox]')];
        for (const el of els) { if (!el.isConnected || el.disabled) continue;
          if (el.type === 'range') { el.value = +el.min + Math.random() * (el.max - el.min); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
          else el.click(); c++; await sl(60); } }
      return c; });
    await page.waitForTimeout(1500);
    const st = await page.evaluate(() => __k10.state().errors.slice(-3));
    console.log(i, n, JSON.stringify(st));
    if ([11, 12, 7, 8].includes(i)) await page.screenshot({ path: '/tmp/m-' + W + '-' + i + '.png' });
  }
  console.log('page errs:', page.errs.filter(e => !/GPU stall|GL Driver/.test(e)).join('\n'));
  await b.close(); })();
