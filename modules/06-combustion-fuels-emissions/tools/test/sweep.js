// click-through sweep with real input: node sweep.js W H [nogl]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const PAGE = 'file://'+require('path').resolve(__dirname,'../../index.html');
const TH = require('path').resolve(__dirname,'node_modules/three');
(async () => {
  const W = +process.argv[2] || 1280, H = +process.argv[3] || 800, nogl = process.argv[4] === 'nogl';
  const browser = await chromium.launch({ args: nogl ? ['--disable-gpu', '--disable-webgl', '--disable-3d-apis'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 700 });
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/, r => { const m = r.request().url().match(/three@0\.147\.0\/(.*)$/); r.fulfill({ path: path.join(TH, m[1]), contentType: 'application/javascript' }); });
  const page = await ctx.newPage(); const errs = []; if (!nogl) await page.addInitScript(t => { window.__MOD_OPTS = { tier: t }; }, W < 700 ? 'low' : 'medium');
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror ' + e.message));
  await page.goto(PAGE + '#path'); await page.waitForTimeout(3000);
  const fails = []; let n = 0;
  const check = async (what) => { n++; await page.waitForTimeout(250);
    const r = await page.evaluate(() => { const bad = [], a = document.getElementById('app').getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      if (Math.abs(a.left) > 1 || Math.abs(a.top) > 1 || Math.abs(a.width - vw) > 1 || Math.abs(a.height - vh) > 1) bad.push('#app ' + [a.left, a.top, a.width, a.height].map(Math.round));
      ['#top', '#stage', '#rail', '#stagectl', '#lesson', '#bench', '#xhead', '.xlab'].forEach(sel => document.querySelectorAll(sel).forEach(e => { if (e.hidden) return; const cs = getComputedStyle(e); if (cs.display === 'none' || +cs.opacity < 0.5 || cs.visibility === 'hidden' || !e.offsetParent && e.id !== 'app') return; const r = e.getBoundingClientRect(); if (!r.width) return; if (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1) bad.push(sel + ' off ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); }));
      const pr = B.stage && B.stage.probe ? B.stage.probe() : null; if (pr && !pr.ok) bad.push('empty stage ' + pr.detail);
      const e = window.__mod.errors(); if (e.length) bad.push('B errors: ' + e.slice(-2).join(';'));
      return bad; });
    if (r.length) fails.push(what + ': ' + r.join(' | '));
  };
  const click = async sel => { const ok = await page.evaluate(s => { const e = document.querySelector(s); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; e.click(); return true; }, sel); return ok; };
  // top nav
  for (const v of ['path', 'map', 'lab', 'practice']) {
    if (W >= 700) { await page.locator(`.tb-nav a[data-v=${v}]`).click({ force: true }); } else await page.evaluate(v => location.hash = '#' + v, v);
    await check('nav ' + v);
  }
  // search and menu
  if (W >= 700) { await page.locator('#search').click({ force: true }); await page.keyboard.type('swirl'); await check('search'); await page.keyboard.press('Escape'); }
  await page.locator('#menuBtn').click({ force: true }); await check('menu');
  if (W < 700) { const ms = await page.$('#mSearch'); if (ms) { await ms.click({ force: true }); await page.keyboard.type('nox'); await check('menu search'); } }
  await page.keyboard.press('Escape'); await page.evaluate(() => { const m = document.getElementById('menu'); if (m.classList.contains('on')) document.getElementById('menuBtn').click(); });
  // every concept and step
  const ids = await page.evaluate(() => B.ORDER.slice());
  for (const id of ids) {
    await page.evaluate(id => location.hash = '#' + id, id); await check(id);
    const tabs = await page.evaluate(() => [...document.querySelectorAll('#lesson [role=tab]')].map(t => t.dataset.p));
    for (const p of tabs) { await page.evaluate(p => { const t = document.querySelector(`#lesson [role=tab][data-p="${p}"]`); t && t.click(); }, p); await check(id + ' step ' + p); }
  }
  // stage toolbar, every button twice
  await page.evaluate(() => location.hash = '#b3'); await page.waitForTimeout(800);
  const btns = await page.evaluate(() => [...document.querySelectorAll('#stagectl button')].map(b => b.id));
  for (const b of btns) {
    if (b === 'scLayers' || b === 'scMore') {
      await click('#' + b); await check('open ' + b);
      const items = await page.evaluate(() => [...document.querySelectorAll('#layersPop [data-l], #layersPop [data-a]')].map(x => x.dataset.l ? 'l:' + x.dataset.l : 'a:' + x.dataset.a));
      for (const it of items) { const [k, v] = it.split(':'); const sel = `#layersPop [data-${k}="${v}"]`; for (let i = 0; i < 2; i++) { if (!(await click(sel))) { await click('#' + b); await click(sel); } await check(b + ' ' + it + ' #' + i); } }
      await page.keyboard.press('Escape'); await page.evaluate(() => document.getElementById('layersPop').classList.remove('on'));
      continue;
    }
    for (let i = 0; i < 2; i++) { await click('#' + b); await page.waitForTimeout(b === 'scExplode' || b === 'scExplore' ? 1800 : 300); await check(b + ' #' + i); }
  }
  // keyboard shortcuts on the stage
  await page.evaluate(() => document.getElementById('gl').focus());
  for (const k of ['e', 'e', 's', 's', 't', 't', 'h', 'h']) { await page.keyboard.press(k); await page.waitForTimeout(k === 'e' ? 1800 : 300); await check('key ' + k); }
  // explode, pick every part by its label, then assemble
  await page.evaluate(() => B.act('explode')); await page.waitForTimeout(2500); await check('exploded');
  for (const id of ['diffuser', 'casing', 'injector', 'dome', 'liner', 'ngv']) { await click(`.xlab[data-x=${id}]`); await check('pick ' + id); }
  await click('#xhead .xasm'); await page.waitForTimeout(2500); await check('assembled');
  // throttle
  const th = await page.$('#throttle input[type=range]');
  if (th) { await th.focus(); for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowLeft'); await check('throttle -' + i); } for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowRight'); await check('throttle +' + i); } }
  const errOut = errs.filter(e => !/GPU stall/.test(e));
  console.log(JSON.stringify({ size: W + 'x' + H + (nogl ? ' nogl' : ''), checks: n, fails: fails.slice(0, 12), nfail: fails.length, consoleErrors: errOut.slice(0, 5), stage: await page.evaluate(() => B.stage.kind) }, null, 1));
  await browser.close();
})();
