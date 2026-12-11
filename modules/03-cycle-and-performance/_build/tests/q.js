// node q.js prefix W H theme "view1,view2,..."   view may be "c3-engine", "c3-engine+X" (explode on), "+H" heat off, "+F" forces
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const THREE_DIR = '/tmp/cwork/node_modules/three';
const BASE = 'file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html';
const OUT = '/tmp/cwork/shots3/';
const W = ms => new Promise(r => setTimeout(r, ms));
const [pre, w0, h0, theme, views, wait0] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w0, height: +h0 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(t => { if (!sessionStorage.getItem('s')) { localStorage.setItem('jet-mod-c', JSON.stringify({ v: 1, level: 'all', theme: t, hudTip: 1, intro: 1 })); sessionStorage.setItem('s', 1); } }, theme);
  const page = await ctx.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|ReadPixels/.test(m.text()))) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const p = u.pathname.replace('/npm/three@0.147.0/', ''); const f = path.join(THREE_DIR, p); if (fs.existsSync(f)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); return r.abort(); });
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('https://fonts.gstatic.com/**', r => r.abort());
  const first = views.split(',')[0].split('+')[0];
  await page.goto(BASE + '#' + first, { waitUntil: 'load' }); await W(2500);
  for (const v of views.split(',')) {
    const [h, ...fl] = v.split('+');
    await page.evaluate(x => { if (location.hash.slice(1) !== x) location.hash = x; }, h); await W(+wait0 || 1500);
    for (const f of fl) {
      if (f === 'X') { await page.evaluate(() => window.__stage && window.__stage.setExplode(true)); await W(1800); }
      if (f === 'x') { await page.evaluate(() => window.__stage && window.__stage.setExplode(false)); await W(1800); }
      if (f === 'H') { await page.click('#heatBtn'); await W(900); }
      if (f === 'F') { await page.click('#forceBtn').catch(e=>console.log('noforce')); await W(900); }
      if (f[0] === 'P') { await page.evaluate(nm => { const b = [...document.querySelectorAll('#lbody button')].find(b => b.textContent.trim() === nm); b && b.click(); }, f.slice(1)); await W(2000); }
      if (f === 'S') { await page.click('#lbody .slam'); await W(2500); }
    }
    const p = await page.evaluate(() => { const C = window.__cyc, s = C.safe(), e = C.GL.on ? C.engRect() : null; const st = document.getElementById('stage').getBoundingClientRect(); const cv = document.getElementById('gl');
      const boxes = []; const vis = el => { if (!el) return false; let n = el; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; n = n.parentElement; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
      const R = el => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      document.querySelectorAll('#chips .chip3').forEach(b => { if (!vis(b)) return; boxes.push(['chip' + b.dataset.s, R(b.querySelector('.cn'))]); const rd = b.querySelector('.rd'); if (vis(rd)) boxes.push(['rd' + b.dataset.s, R(rd)]); });
      document.querySelectorAll('#xlabs > .xl').forEach((b,i) => { if (vis(b)) boxes.push(['xl' + i, R(b)]); });
      ['#budget', '#desk', '#ros', '#msg', '#chipTip', '#chipStrip', '#tools', '#topro'].forEach(q => { const el = document.querySelector(q); if (vis(el)) boxes.push([q, R(el)]); });
      const ov = []; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const A = boxes[i][1], B = boxes[j][1]; const ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), oy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]); if (ox > 2 && oy > 2 && boxes[j][0] !== 'rd' + boxes[i][0].slice(4)) ov.push(boxes[i][0] + 'x' + boxes[j][0]); }
      return { gl: C.GL.on, comp: !!C.GL.comp, safe: [s.x, s.y, s.w, s.h].map(Math.round), E: e ? [e.x0, e.y0, e.x1, e.y1].map(Math.round) : null, stage: [st.width, st.height].map(Math.round), cv: [cv.width, cv.height, cv.clientWidth, cv.clientHeight], ov, scene: C.state.scene }; });
    const name = pre + '-' + v.replace(/\+/g, '_');
    await page.screenshot({ path: OUT + name + '.png' });
    const E = p.E, S = p.safe; let flag = '';
    if (E) { if (E[0] < S[0] - 2 || E[1] < S[1] - 2 || E[2] > S[0] + S[2] + 2 || E[3] > S[1] + S[3] + 2) flag += ' OUTSAFE'; flag += ' ew=' + (E[2] - E[0]) + ' (' + Math.round((E[2] - E[0]) / S[2] * 100) + '% safe w) eh=' + (E[3] - E[1]); }
    console.log(name, p.scene, 'gl', p.gl, p.comp ? 'comp' : 'nocomp', 'SAFE', S.join(','), 'E', E && E.join(','), 'cv', p.cv.join(','), flag, p.ov.length ? 'OV ' + p.ov.join(' ') : '');
  }
  console.log(pre, 'ERRS', errs.length, errs.slice(0, 6).join('\n'));
  await browser.close();
})();
