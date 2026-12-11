const { open, BASE } = require('./lib');
(async () => {
  const { browser, page, errs } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all' }) } });
  await page.goto(BASE + '#home', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const ids = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c12', 'c7', 'c8', 'c9', 'c10', 'c11', 'c13'];
  for (const id of ids) {
    const t0 = Date.now();
    await page.evaluate(h => { location.hash = h; }, id);
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ errs: document.querySelectorAll('#shb .err').length, mounts: document.querySelectorAll('#shb [data-mount]').length, rep: window.__cyc.report(), nan: /NaN|undefined|Infinity/.test(document.getElementById('shb').innerText), quiz: document.querySelectorAll('#shb .qi').length, h: document.getElementById('shb').scrollHeight }));
    console.log(id, Date.now() - t0 + 'ms', JSON.stringify(r));
  }
  for (const t of ['lab', 'lab-ts', 'lab-tradeoffs', 'lab-map', 'lab-mission', 'lab-detective']) {
    await page.evaluate(h => { location.hash = h; }, t); await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ errs: document.querySelectorAll('#lbody .err').length, rep: window.__cyc.report(), nan: /NaN|undefined|Infinity/.test(document.getElementById('lbody').innerText) }));
    console.log(t, JSON.stringify(r));
  }
  console.log('console:', errs.filter(e => !/GPU stall/.test(e)).join('\n'));
  await browser.close();
})();
