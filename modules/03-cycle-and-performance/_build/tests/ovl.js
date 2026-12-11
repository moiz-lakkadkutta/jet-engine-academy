// text overlap test: node ovl.js [w]
const { open, BASE } = require('./lib');
const W = +(process.argv[2] || 1280), H = W < 500 ? 844 : 800;
const hashes = ['lab', 'lab-ts', 'lab-tradeoffs', 'lab-map', 'lab-mission', 'lab-detective'];
for (let i = 1; i <= 13; i++) for (const s of ['hook', 'intuition', 'engine', 'maths', 'try', 'check', 'deeper']) hashes.push('c' + i + '-' + s);
const SEEN = new Set();
(async () => {
  const { browser, page, errs } = await open({ w: W, h: H, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all' }) } });
  await page.goto(BASE + '#home', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  let total = 0;
  for (const h of hashes) {
    await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const out = [];
      const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; let n = e; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null; n = n.parentElement; } return r; };
      const scope = document.querySelector('#app.lab') ? document.querySelector('#labBody, #lab, .lab') || document : document.querySelector('#sheet') || document;
      document.querySelectorAll('svg').forEach((svg, si) => {
        if (svg.id === 'sec' || svg.closest('#stage')) return;
        if (!vis(svg)) return;
        const sb = svg.getBoundingClientRect();
        [...svg.querySelectorAll('text')].forEach(t => { const r = vis(t); if (!r || !t.textContent.trim()) return; if (r.left < sb.left - 1 || r.right > sb.right + 1 || r.top < sb.top - 1 || r.bottom > sb.bottom + 1) out.push(`[${(svg.getAttribute('aria-label') || '').slice(0, 30)}] OUTSIDE "${t.textContent.slice(0, 24)}" l${Math.round(r.left - sb.left)} r${Math.round(sb.right - r.right)} t${Math.round(r.top - sb.top)} b${Math.round(sb.bottom - r.bottom)}`); });
        const ts = [...svg.querySelectorAll('text')].map(t => ({ t, r: vis(t) })).filter(x => x.r && x.t.textContent.trim());
        for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
          const a = ts[i].r, b = ts[j].r, ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 1.5 && oy > 1.5) out.push(`[${svg.getAttribute('aria-label') || svg.className.baseVal || si}] "${ts[i].t.textContent.slice(0, 24)}" x "${ts[j].t.textContent.slice(0, 24)}" (${ox.toFixed(0)}x${oy.toFixed(0)})`);
        }
      });
      return [...new Set(out)];
    });
    r.splice(0, r.length, ...r.filter(x => !SEEN.has(x))); r.forEach(x => SEEN.add(x));
    if (r.length) { total += r.length; console.log(h + ':\n  ' + r.join('\n  ')); }
  }
  console.log('W', W, 'overlaps', total, 'errors', errs.filter(e => !/GPU stall/.test(e)).length);
  errs.filter(e => !/GPU stall/.test(e)).slice(0, 5).forEach(e => console.log(e));
  await browser.close();
})();
