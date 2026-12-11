// tap targets and font sizes on phone: node tap.js
const { open, BASE } = require('./lib');
const hashes = ['home', 'lab', 'lab-ts', 'lab-tradeoffs', 'lab-map', 'lab-mission', 'lab-detective'];
for (let i = 1; i <= 13; i++) hashes.push('c' + i);
(async () => {
  const { browser, page, errs } = await open({ w: +(process.argv[2] || 390), h: +(process.argv[3] || 844), storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all', hudTip: 1 }) } });
  await page.goto(BASE + '#home', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  const small = new Map(), fonts = new Map();
  for (const h of hashes) {
    await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(900);
    const r = await page.evaluate(() => {
      const out = [], fo = [];
      const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; let n = e; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden') return null; n = n.parentElement; } return r; };
      document.querySelectorAll('button, a[href], input[type=range], [role=tab], select, .opt').forEach(e => {
        const r = vis(e); if (!r) return; if (e.closest('[aria-hidden=true]')) return;
        let w = r.width, hh = r.height;
        const bef = getComputedStyle(e, '::before'); if (bef && bef.content !== 'none' && bef.position === 'absolute') { const bw = parseFloat(bef.width) || 0, bh = parseFloat(bef.height) || 0; w = Math.max(w, bw); hh = Math.max(hh, bh); }
        if (e.type === 'range') hh = Math.max(hh, parseFloat(getComputedStyle(e).height));
        if (hh < 43.5 || w < 43.5) out.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + (e.className && e.className.baseVal == null ? String(e.className).split(' ')[0] : '')) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20) + '" ' + Math.round(w) + 'x' + Math.round(hh));
      });
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = tw.nextNode())) { if (!n.textContent.trim()) continue; const p = n.parentElement; if (!p || !vis(p) || p.closest('[aria-hidden=true],.sr,.vh,script,style')) continue; const fs = parseFloat(getComputedStyle(p).fontSize); if (fs < 13.5) fo.push(p.tagName.toLowerCase() + '.' + (p.className && p.className.baseVal == null ? String(p.className).split(' ')[0] : (p.className.baseVal || '')) + ' ' + fs + 'px "' + n.textContent.trim().slice(0, 20) + '"'); }
      return { out, fo };
    });
    r.out.forEach(x => { if (!small.has(x)) small.set(x, h); }); r.fo.forEach(x => { if (!fonts.has(x)) fonts.set(x, h); });
  }
  console.log('SMALL TARGETS', small.size); [...small].forEach(([k, v]) => console.log('  ' + v + ': ' + k));
  console.log('SMALL FONTS', fonts.size); [...fonts].slice(0, 40).forEach(([k, v]) => console.log('  ' + v + ': ' + k));
  console.log('errors', errs.filter(e => !/GPU stall/.test(e)).length);
  await browser.close();
})();
