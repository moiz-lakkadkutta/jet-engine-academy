const { open, BASE } = require('./lib');
(async () => {
  const { browser, page, errs } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1 }) } });
  await page.goto(BASE + '#home', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  for (const b of [0.3, 0.6, 5.3, 11, 15]) {
    const r = await page.evaluate(b => { window.__cyc.set({ BPR: b }); const p = window.__cyc.state.prof; const o = window.__cyc.state.cur; return { b, bad: o.bad, Rf: p.Rf, xLip: p.xLip, xEnd: p.xEnd, x9: p.x9, x19: p.x19, nacMax: p.nacMax, r9o: p.r9o, rows: p.rows.length, V9: o.V9, V19: o.V19, T4: o.T4, x3: p.x3, x25: p.x25, x5:p.x5, xs0:p.xs0, r25t:p.r25t }; }, b);
    console.log(JSON.stringify(r));
  }
  console.log(errs.join('\n'));
  await browser.close();
})();
