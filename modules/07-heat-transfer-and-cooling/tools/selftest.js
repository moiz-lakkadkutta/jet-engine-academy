const { open, launch } = require('./pt.js');
(async () => {
  const b = await launch();
  for (const [hash, w, h] of [['#tier=medium&ch=h1', 1280, 800], ['#tier=medium&ch=h3', 390, 844], ['#tier=medium', 820, 900], ['#nogl&ch=h1', 1280, 800], ['#rm&tier=low', 1280, 800]]) {
    const { page, errs, ctx } = await open(b, { hash, w, h, wait: 2500, storage: { 'jea-h-hero': '1' }, touch: w < 720 });
    page.setDefaultTimeout(200000);
    if (hash.includes('rm')) await page.waitForTimeout(3000);
    const r = await page.evaluate(() => { const t = __jeaH.selfTest(); return { p: t.passed, f: t.failed, s: t.skipped, d: t.details }; });
    console.log(hash, w + "x" + h, r.p, r.f, r.s, JSON.stringify((r.d||[]).filter(x => x && (x.ok === false || x.pass === false || /fail/i.test(JSON.stringify(x))))));
    const e = errs.filter(x => !/GPU stall|ERR_FAILED|GL Driver/.test(x)); if (e.length) console.log('  console:', e.slice(0, 5));
    await ctx.close();
  }
  await b.close();
})();
