const { mk, launch, URLB } = require('./pw.js');
(async () => { const b = await launch(); const W = +(process.argv[2] || 1280), H = +(process.argv[3] || 800);
  const { page } = await mk(b, { w: W, h: H, mobile: W < 600, touch: W < 600 });
  await page.goto(URLB + (process.argv[4] || '?intro=0')); await page.waitForTimeout(6000);
  for (let i = 0; i < 13; i++) {
    await page.evaluate(i => __k10.go(i), i); await page.waitForTimeout(600);
    await page.evaluate(() => __k10.open('intuition')); await page.waitForTimeout(1200);
    for (const p of ['engine', 'maths', 'try', 'deeper', 'check']) { await page.evaluate(p => __k10.open(p), p); await page.waitForTimeout(150); }
    const st = await page.evaluate(() => { const s = __k10.state(); return { id: s.stop, bench: s.bench, err: s.errors.length, w: __k10.world.n2.toFixed(3), errs: s.errors.slice(-3) }; });
    console.log(i, JSON.stringify(st));
  }
  const t = await page.evaluate(() => __k10.selfTest()); t.results.forEach(r => console.log(r.pass ? 'PASS' : 'FAIL', r.name, '-', r.detail));
  console.log(page.errs.filter(e => !/GPU stall|GL Driver/.test(e)).join('\n'));
  await b.close(); })();
