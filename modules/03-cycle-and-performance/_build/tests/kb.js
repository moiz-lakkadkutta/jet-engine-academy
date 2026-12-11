const { open, BASE } = require('./lib');
(async () => {
  const { browser, page } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all', hudTip: 1 }) } });
  for (const h of ['c1', 'lab-map']) {
    await page.goto(BASE + '#' + h, { waitUntil: 'load' }); await page.waitForTimeout(2000);
    const bad = [], seen = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab'); await page.waitForTimeout(40);
      const r = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const vis = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none'); const r = e.getBoundingClientRect(); return { d: e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0] + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18) + '"', vis, on: r.width > 0 && r.bottom > 0 && r.top < innerHeight }; });
      if (!r) continue; seen.push(r.d); if (!r.vis) bad.push(r.d); if (!r.on) bad.push('offscreen ' + r.d);
    }
    console.log(h, 'focused', new Set(seen).size, 'no visible focus:', [...new Set(bad)].join(' | '));
  }
  await browser.close();
})();
