// full suite: node suite.js > suite.txt
const { open, BASE } = require('./lib');
const { chromium } = require('playwright');
const IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c12', 'c7', 'c8', 'c9', 'c10', 'c11', 'c13'];
const STEPS = ['hook', 'intuition', 'engine', 'maths', 'try', 'deeper', 'check'];
const TABS = ['lab', 'lab-ts', 'lab-tradeoffs', 'lab-map', 'lab-mission', 'lab-detective'];
const bad = e => !/GPU stall|GL_|WebGL|swiftshader/i.test(e);
const st = { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all' }) };
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const R = {}; const ON = k => !process.env.ONLY || process.env.ONLY.split(',').includes(k);
  /* 1. self test in page */
  if (ON('self')) { const { page, errs, ctx } = await open({ browser, storage: st }); await page.goto(BASE + '#home', { waitUntil: 'load' }); await W(1200);
    const r = await page.evaluate(() => { const t = window.__cyc.selfTest(); return { passed: t.passed, failed: t.failed }; });
    R.selfTest = r; await ctx.close(); }
  /* 2. console errors: every concept step, every lab tab, slams, detective, wide */
  if (ON('console')) { const { page, errs, ctx } = await open({ browser, storage: st }); await page.goto(BASE + '#home', { waitUntil: 'load' }); await W(1500);
    for (const id of IDS) for (const s of STEPS) { await page.evaluate(h => { location.hash = h; }, id + '-' + s); await W(250); }
    for (const t of TABS) { await page.evaluate(h => { location.hash = h; }, t); await W(700); }
    await page.evaluate(h => { location.hash = h; }, 'lab-map'); await W(800);
    for (const lim of [false, true]) {
      if (lim) await page.click('#lbody .toggle.lim');
      for (const b of ['.slam', '.dec', '.res']) { await page.click('#lbody ' + b); await W(2500); }
    }
    await page.evaluate(h => { location.hash = h; }, 'lab-detective'); await W(800);
    const n = await page.$$eval('#lbody .dn .chip', a => a.length);
    for (let i = 0; i < n; i++) { await page.click(`#lbody .dn .chip[data-i="${i}"]`); await W(250); const o = await page.$('#lbody .opt[data-p]'); if (o) { await o.click(); await W(150); } }
    const rep = await page.evaluate(() => window.__cyc.report());
    R.consoleWide = { errs: errs.filter(bad), report: rep }; await ctx.close(); }
  /* 3. phone pass + slam on phone */
  if (ON('console')) { const { page, errs, ctx } = await open({ browser, w: 390, h: 844, storage: st }); await page.goto(BASE + '#home', { waitUntil: 'load' }); await W(1500);
    for (const id of IDS) { await page.evaluate(h => { location.hash = h; }, id); await W(400); }
    for (const t of TABS) { await page.evaluate(h => { location.hash = h; }, t); await W(600); }
    await page.evaluate(h => { location.hash = h; }, 'lab-map'); await W(800); await page.click('#lbody .slam'); await W(2500);
    R.consolePhone = errs.filter(bad); await ctx.close(); }
  /* 4. fallbacks and reduced motion */
  if (ON('fb')) for (const [name, o, hash] of [['nogl', {}, '#c2-engine&nogl'], ['nocdn', { nocdn: true }, '#c6'], ['rm', { rm: true }, '#c10'], ['rmhash', {}, '#c1&rm']]) {
    const { page, errs, ctx } = await open(Object.assign({ browser, storage: st }, o)); await page.goto(BASE + hash, { waitUntil: 'load' }); await W(o.nocdn ? 8000 : 2500);
    for (const t of ['lab-map', 'lab', 'c3']) { await page.evaluate(h => { location.hash = h + (location.hash.includes('nogl') ? '&nogl' : ''); }, t); await W(800); }
    const cls = await page.evaluate(() => document.getElementById('app').className);
    R['fb_' + name] = { cls, errs: errs.filter(bad) }; await ctx.close(); }
  /* 5. overflow at 360/390/400 for every step */
  R.overflow = [];
  if (ON('overflow')) for (const [w, hh] of [[360, 800], [390, 800], [400, 800], [844, 390], [667, 375]]) {
    const { page, ctx } = await open({ browser, w, h: hh, storage: st }); await page.goto(BASE + '#home', { waitUntil: 'load' }); await W(1200);
    const chk = async tag => { const r = await page.evaluate(() => { const out = []; const sw = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > sw + 1) out.push('doc ' + document.documentElement.scrollWidth); const lab = document.getElementById('app').classList.contains('lab'), shb = document.getElementById(lab ? 'lbody' : 'shb'); if (shb && shb.scrollWidth > shb.clientWidth + 1) out.push((lab ? 'lbody ' : 'shb ') + shb.scrollWidth + '>' + shb.clientWidth); const clipped = e => { let n = e.parentElement; while (n && n.id !== 'shb' && n.id !== 'lbody') { if (getComputedStyle(n).overflowX !== 'visible' || n.tagName === 'svg') return true; n = n.parentElement; } return false; }; const vis = e => { let n = e; while (n && n.nodeType === 1) { if (getComputedStyle(n).display === 'none') return false; n = n.parentElement; } return true; }; document.querySelectorAll(document.getElementById('app').classList.contains('lab') ? '#lbody *' : '#shb *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > sw + 1 && !clipped(e) && vis(e)) out.push(e.tagName + '.' + String(e.className).split(' ')[0] + ' r=' + Math.round(r.right)); }); return [...new Set(out)].slice(0, 4); }); if (r.length) R.overflow.push(w + 'x' + hh + ' ' + tag + ': ' + r.join(', ')); };
    await chk('home');
    for (const id of IDS) { await page.evaluate(h => { location.hash = h; }, id); await W(900); await chk(id); }
    for (const t of TABS) { await page.evaluate(h => { location.hash = h; }, t); await W(500); await chk(t); }
    await ctx.close();
  }
  /* 6. engine inside the free stage area: every scene, lab tab, width */
  R.framing = [];
  if (ON('framing')) for (const [w, h] of [[1280, 800], [820, 900], [390, 844], [360, 740]]) {
    const { page, ctx } = await open({ browser, w, h, storage: st }); await page.goto(BASE + '#home', { waitUntil: 'load' }); await W(2500);
    const views = ['home'].concat(IDS.map(i => i + '-engine'), TABS);
    for (const v of views) {
      await page.evaluate(x => { location.hash = x; }, v); await W(1300);
      const r = await page.evaluate(() => { if (typeof window.__cyc.GL === 'undefined' || !window.__cyc.GL.on) return { skip: 1 }; const er = window.__cyc.engRect(); const sf = window.__cyc.safe(); return { er, sf }; });
      if (r.skip) { R.framing.push(w + ' ' + v + ': no GL'); continue; }
      if (!r.er || !r.sf) { R.framing.push(w + ' ' + v + ': no hooks'); continue; }
      const e = r.er, s = r.sf, tol = 3;
      if (e.x0 < s.x - tol || e.x1 > s.x + s.w + tol || e.y0 < s.y - tol || e.y1 > s.y + s.h + tol) R.framing.push(`${w} ${v}: engine [${[e.x0, e.x1, e.y0, e.y1].map(Math.round)}] safe [${[s.x, s.x + s.w, s.y, s.y + s.h].map(Math.round)}]`);
    }
    await ctx.close();
  }
  /* 7. sequence walk in one page per size: scroll offsets 0 on every frame, top bar and sheet/lab on screen, no blank frame (P0-1, P0-3, P1-2, P1-6, P1-7) */
  if (ON('seq')) await require('./seq').runSeq(browser, R, process.env.SHOTS);
  /* 8. build-time class-collision check */
  if (ON('classes')) { const o = require('child_process').spawnSync('python3', ['/tmp/cwork/classcheck.py', '/tmp/cwork/src/']); R.classes = String(o.stdout).trim(); }
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
})();
