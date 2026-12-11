const { page, FILE, launch } = require('./run.js');
(async () => {
  const b = await launch();
  for (const [W, H] of [[1280, 800], [390, 844]]) for (const h of ['', '#nogl', '#rm', '#i11-try', '#nogl-i11', '#rm-i11']) {
    const p = await page(b, W, H, { rm: h.includes('rm') });
    let url = h;
    if (h === '#nogl-i11') url = '#nogl'; if (h === '#rm-i11') url = '#rm';
    await p.goto(FILE + url); await p.waitForTimeout(2500);
    if (h.endsWith('-i11')) { await p.evaluate(() => { location.hash = '#i11-try'; }); await p.waitForTimeout(2000); }
    const r = await p.evaluate(() => { const t = window.__modI.selfTest(); return { pass: t.pass, fail: t.fail, renderer: t.renderer, failures: t.failures.map(f => f.name + ': ' + f.got) }; });
    const errs = p.errs.filter(x => !/GPU stall|GL Driver/.test(x));
    console.log(W, h || '(gl)', JSON.stringify(r), errs.length ? errs : 'no errors');
    await p.screenshot({ path: `/home/user/work/shots/v4/final${h.replace('#', '-') || '-gl'}-${W}.png` });
    await p.context().close();
  }
  await b.close();
})();
