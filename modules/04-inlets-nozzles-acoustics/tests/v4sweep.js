// node v4sweep.js outdir [filter] [sizes=390x844,1280x800] [scheme=dark] [extra]
const { page, FILE, launch } = require('./run.js');
const fs = require('fs');
const out = process.argv[2] || '/home/user/work/shots/v4/sweep';
const filt = process.argv[3] ? new RegExp(process.argv[3]) : null;
const sizes = (process.argv[4] || '390x844,1280x800').split(',').map(s => s.split('x').map(Number));
const scheme = process.argv[5] || 'dark';
const extra = process.argv[6] || ''; // 'cut' toggles cutaway; 'xp' toggles expert
fs.mkdirSync(out, { recursive: true });
const PARTS = ['hook', 'intu', 'eng', 'maths', 'try', 'deeper', 'check'];
const routes = ['home', 'lab'];
for (let i = 1; i <= 12; i++) for (const p of PARTS) routes.push(`i${i}-${p}`);

const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; let n = e; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; n = n.parentElement; } return true; };
  const st = document.getElementById('stage'), sr = R(st);
  const items = [];
  document.querySelectorAll('#labels .lbl').forEach(l => { const s = l.querySelector(':scope>span'); if (vis(s)) items.push({ k: 'lbl', t: s.textContent, r: R(s) }); const d = l.querySelector(':scope>i'); if (vis(d)) items.push({ k: 'dot', t: s.textContent, r: R(d) }); });
  document.querySelectorAll('#handles .hdl:not(.hdl-h)').forEach(h => { const g = h.querySelector('.hdl-g'), t = h.querySelector('.hdl-t'); if (vis(g)) items.push({ k: 'grip', t: h.getAttribute('aria-label'), r: R(g) }); if (vis(t)) items.push({ k: 'hint', t: t.textContent, r: R(t) }); });
  const cap = document.getElementById('stageCap'); if (vis(cap)) items.push({ k: 'cap', t: cap.textContent.slice(0, 30), r: R(cap) });
  const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const probs = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j]; if (a.t === b.t && (a.k === 'dot' || b.k === 'dot')) continue;
    if (a.k === 'dot' && b.k === 'dot') continue;
    const o = ov(a.r, b.r); if (o > 12) probs.push(`overlap ${a.k}:"${a.t}" x ${b.k}:"${b.t}" (${Math.round(o)}px²)`);
  }
  // obstacles: dock, sheet, top bar, tools
  const obs = ['#dock', '#sheet', '#top', '#crow', '#tools'].map(s => document.querySelector(s)).filter(vis).map(e => ({ s: e.id, r: R(e) }));
  items.forEach(a => { if (a.k === 'dot') return; obs.forEach(o => { const x = ov(a.r, o.r); if (x > 20) probs.push(`${a.k}:"${a.t}" under #${o.s}`); }); if (a.r.x < -2 || a.r.y < -2 || a.r.x + a.r.w > innerWidth + 2 || a.r.y + a.r.h > innerHeight + 2) probs.push(`${a.k}:"${a.t}" offscreen`); });
  const se = document.scrollingElement; if (se.scrollTop || se.scrollLeft) probs.push('page scrolled ' + se.scrollLeft + ',' + se.scrollTop);
  const ar = R(document.getElementById('app')); if (Math.abs(ar.x) > 1 || Math.abs(ar.y) > 1) probs.push('app shifted ' + ar.x + ',' + ar.y);
  if (document.documentElement.scrollWidth > innerWidth + 1) probs.push('horizontal overflow ' + document.documentElement.scrollWidth);
  // empty boxes (charts)
  document.querySelectorAll('#sheet .chart, #sheet .cbox, #sheet svg.chartsvg').forEach(c => { if (vis(c) && !c.querySelector('path,polyline,rect,line,circle,text') && !c.textContent.trim()) probs.push('empty chart box'); });
  const sh = document.getElementById('shb'); if (sh && vis(sh) && !sh.textContent.trim()) probs.push('empty sheet');
  const lblN = items.filter(i => i.k === 'lbl').length;
  return { probs, lblN, labels: items.filter(i => i.k === 'lbl').map(i => i.t), err: (window.__modI && window.__modI.errlog ? window.__modI.errlog.slice(0, 3) : []) };
};

(async () => {
  const b = await launch();
  const jobs = [];
  for (const [W, H] of sizes) for (const r of routes) { const tag = `${r}-${W}x${H}-${scheme}${extra ? '-' + extra : ''}`; if (!filt || filt.test(tag)) jobs.push({ W, H, r, tag }); }
  const res = {};
  let qi = 0;
  const worker = async () => {
    while (qi < jobs.length) {
      const j = jobs[qi++];
      const p = await page(b, j.W, j.H, { scheme });
      await p.addInitScript(t => { try { localStorage.setItem('jet-mod-I-theme', t); } catch (e) {} }, scheme);
      await p.goto(FILE + '#' + j.r); await p.waitForTimeout(2600);
      if (extra === 'cut') { const c = await p.$('#cutBtn'); if (c && await c.isVisible()) { await c.click(); await p.waitForTimeout(900); } }
      if (extra === 'xp') { const o0 = await p.$('.predict .opt'); if (o0) { await o0.click(); await p.waitForTimeout(5000); } const ok = await p.evaluate(() => { const l = Array.from(document.querySelectorAll('#col label, #col .tg, #col button')).find(e => /Expert/.test(e.textContent)); if (!l) return false; (l.querySelector('input') || l).click(); return true; }); await p.waitForTimeout(900); if (!ok) { await p.context().close(); continue; } }
      if (extra === 'pred') { const o = await p.$('.predict .opt'); if (o) { await o.click(); await p.waitForTimeout(5000); } }
      let m; try { m = await p.evaluate(probe); } catch (e) { m = { probs: ['probe ' + e.message] }; }
      const errs = p.errs.filter(x => !/GPU stall|GL Driver|swiftshader|Automatic fallback/i.test(x));
      if (errs.length) m.probs.push(...errs.slice(0, 3));
      await p.screenshot({ path: `${out}/${j.tag}.png` });
      res[j.tag] = m;
      console.log(j.tag, m.probs && m.probs.length ? JSON.stringify(m.probs) : 'ok');
      await p.context().close();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  fs.writeFileSync(`${out}/report-${scheme}${extra ? '-' + extra : ''}-${sizes.map(s => s.join('x')).join('_')}.json`, JSON.stringify(res, null, 1));
  await b.close();
})();
