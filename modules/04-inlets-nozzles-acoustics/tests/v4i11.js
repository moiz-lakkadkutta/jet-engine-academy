const { page, FILE, launch } = require('./run.js');
const out = process.argv[2] || '/home/user/work/shots/v4/i11';
const routes = (process.argv[3] || 'i11-hook,i11-try').split(',');
const sizes = (process.argv[4] || '1280x800,820x900,390x844').split(',').map(s => s.split('x').map(Number));
(async () => {
  const b = await launch();
  await Promise.all(sizes.map(async ([W, H]) => {
    for (const r of routes) {
      const [route, act] = r.split(':');
      const p = await page(b, W, H);
      await p.goto(FILE + '#' + route); await p.waitForTimeout(2500);
      if (act === 'pred') { const o = await p.$('.predict .opt'); if (o) { await o.click(); await p.waitForTimeout(4500); } }
      if (act === 'app') { const o = await p.$('.predict .opt'); if (o) { await o.click(); await p.waitForTimeout(4500); } await p.evaluate(() => { const bs = Array.from(document.querySelectorAll('#col .seg button')); const a = bs.find(b => b.textContent.trim() === 'Approach'); a && a.click(); const c = bs.filter(b => b.textContent.trim() === 'Approach')[1]; c && c.click(); }); await p.waitForTimeout(1500); }
      await p.screenshot({ path: `${out}/${route}${act ? '-' + act : ''}-${W}x${H}.png` });
      const e = p.errs.filter(x => !/GPU stall|GL Driver/.test(x)); if (e.length) console.log(route, W, e);
      await p.context().close();
    }
  }));
  await b.close();
})();
