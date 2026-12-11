const { open, BASE } = require('./lib');
(async () => {
  const W = +(process.argv[2] || 390);
  const { browser, page } = await open({ w: W, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all' }) } });
  for (const h of process.argv.slice(3)) {
    await page.goto(BASE + '#' + h, { waitUntil: 'load' }); await page.waitForTimeout(1500);
    const r = await page.evaluate(() => { const sw = document.documentElement.clientWidth, out = [], shb = document.getElementById('shb');
      const path = e => { const p = []; let n = e; for (let i = 0; i < 6 && n && n.id !== 'shb'; i++) { p.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' && n.className ? '.' + n.className.split(' ').join('.') : '')); n = n.parentElement; } return p.join('>'); };
      document.querySelectorAll('#shb *').forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const r = e.getBoundingClientRect(); if (r.width && r.right > sw + 1) out.push(path(e) + ' r=' + Math.round(r.right) + ' w=' + Math.round(r.width)); });
      return { sw: shb.scrollWidth, cw: shb.clientWidth, out: out.slice(0, 8) }; });
    console.log(h, JSON.stringify(r, null, 1));
  }
  await browser.close();
})();
