// Sequence walk (critique 2, P0-1/P0-3/P1-2/P1-7): one page per size, views visited in order, never fresh.
// Asserts on every animation frame that window, html, body, #app and #stage scroll offsets stay 0, and after
// every step that the top bar is on screen, the lesson sheet or lab panel is on screen, WebGL is alive and
// the frame is not blank. Standalone: node seq.js [shotsDir]   In the suite: ONLY=seq node suite.js
const { open, BASE } = require('./lib');
const W = ms => new Promise(r => setTimeout(r, ms));
const st = { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all', hudTip: 1 }) };
const bad = e => !/GPU stall|GL_|WebGL|swiftshader/i.test(e);
function MON() {
  window.__scr = []; const a = document.getElementById('app'), s = document.getElementById('stage'), t0 = performance.now();
  const f = () => { const o = [['win', scrollX, scrollY], ['html', document.documentElement.scrollLeft, document.documentElement.scrollTop], ['body', document.body.scrollLeft, document.body.scrollTop], ['app', a.scrollLeft, a.scrollTop], ['stage', s.scrollLeft, s.scrollTop]].filter(x => x[1] || x[2]);
    if (o.length) window.__scr.push([Math.round(performance.now() - t0), location.hash, JSON.stringify(o)]); requestAnimationFrame(f); };
  f();
}
function CHECK(exp) {
  const q = s => document.querySelector(s), vw = innerWidth, vh = innerHeight, out = [];
  const inView = (e, name) => { if (!e) { out.push(name + ' missing'); return; } const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') { out.push(name + ' hidden'); return; } if (r.width < 2 || r.height < 2) out.push(name + ' zero'); if (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1) out.push(name + ' off-screen ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); };
  const a = q('#app');
  inView(q('#top'), '#top'); inView(q('#top .top-r'), 'top buttons');
  if (exp === 'lab') { inView(q('#labPanel'), '#labPanel'); inView(q('#labBack'), 'Back to lesson'); if (!a.classList.contains('lab')) out.push('not in lab'); }
  else { inView(q('#sheet'), '#sheet'); inView(q('#shb'), '#shb'); if (a.classList.contains('lab')) out.push('still lab'); }
  const C = window.__cyc; if (!C.GL.on) out.push('no GL'); else { try { if (C.GL.r.getContext().isContextLost()) out.push('context lost'); } catch (e) { } }
  if ((exp === 'lab') !== a.classList.contains('lab')) out.push('mode mismatch');
  if (q('#chipTip.on') && !document.querySelector('#chips .chip3:hover,#chips .chip3:focus')) out.push('stale chip tooltip');
  const cur = q('#slinks a.cur'); if (exp !== 'lab' && exp && exp.sec && cur && cur.dataset.sec !== exp.sec && !a.classList.contains('short')) out.push('tab ' + cur.dataset.sec + ' lit, expected ' + exp.sec);
  if (out.length) out.push('at ' + location.hash + ' [' + a.className + ']');
  return out;
}
async function blank(page) {
  const b64 = (await page.screenshot({ type: 'jpeg', quality: 60 })).toString('base64');
  return page.evaluate(async b => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; let m = 0, m2 = 0, n = d.length / 4; for (let k = 0; k < d.length; k += 4) { const l = (d[k] + d[k + 1] + d[k + 2]) / 3; m += l; m2 += l * l; } m /= n; const sd = Math.sqrt(m2 / n - m * m); return sd; }, b64);
}
async function runSeq(browser, R, shots) {
  R.seq = []; R.seqScroll = []; R.seqErrs = [];
  const SIZES = process.env.SIZES ? JSON.parse(process.env.SIZES) : [[1280, 800], [820, 900], [390, 844], [844, 390], [667, 375]];
  for (const [w, h] of SIZES) {
    const { page, ctx, errs } = await open({ browser, w, h, storage: st, dark: true });
    await page.goto(BASE + '#c7-maths', { waitUntil: 'load' }); await W(2600);
    await page.evaluate(MON);
    const tag = w + 'x' + h;
    const step = async (name, f, exp, wait) => { await f(); await W(wait || 1300); const p = await page.evaluate(CHECK, exp); const sd = await blank(page); if (sd < 6) p.push('blank frame sd=' + sd.toFixed(1)); if (p.length) R.seq.push(tag + ' ' + name + ': ' + p.join('; ')); if (shots) await page.screenshot({ path: `${shots}/seq-${tag}-${name}.png` }); };
    const hash = x => page.evaluate(x => { location.hash = x; }, x);
    await step('1-deeplink-c7-maths', async () => { }, { sec: 's-maths' }, 200);
    await step('2-lab-map-20ms', () => page.evaluate(() => { location.hash = 'c5-check'; setTimeout(() => { location.hash = 'lab-map'; }, 20); }), 'lab', 1500);
    await step('3-back', () => page.click('#labBack'), { sec: 's-check' });
    await step('4-c3-engine', () => hash('c3-engine'), { sec: 's-engine' });
    await step('5-lab-btn', () => page.click('#labBtn'), 'lab');
    await step('6-lab-tab-detective', () => page.click('#ltabs button[data-t="detective"]'), 'lab');
    await step('7-back', () => page.click('#labBack'), { sec: 's-engine' });
    for (let k = 0; k < 2; k++) { await page.click('#labBtn'); await W(500); await page.click('#labBack'); await W(250); }
    await step('8-fast-lab-x2', async () => { }, {}, 900);
    await step('9-c1-check', () => hash('c1-check'), { sec: 's-check' });
    await step('10-home', () => hash('home'), {});
    await step('11-c10-deeper', () => hash('c10-deeper'), { sec: 's-deeper' });
    for (let i = 0; i < 120; i++) await page.keyboard.press('Tab');
    await step('12-after-120-tabs', async () => { }, {}, 400);
    const rot = [h, w];
    await step('13-rotate', () => page.setViewportSize({ width: rot[0], height: rot[1] }), {}, 1600);
    await step('14-lab-rotated', () => hash('lab-ts'), 'lab');
    await step('15-rotate-back', () => page.setViewportSize({ width: w, height: h }), 'lab', 1600);
    await step('16-back-rotated', () => page.click('#labBack'), {});
    await step('17-resize-1024', () => page.setViewportSize({ width: 1024, height: 700 }), {}, 1500);
    await step('18-resize-back', () => page.setViewportSize({ width: w, height: h }), {}, 1500);
    if (w < 600) { // phone reading window: scroll the lesson, band shrinks; back to top, band returns
      await hash('c3-intuition'); await W(1200);
      const a = await page.evaluate(() => { const s = document.getElementById('shb'); return s.getBoundingClientRect().height; });
      await page.mouse.move(w / 2, h - 200); for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 160); await W(80); } await W(900);
      const b = await page.evaluate(() => ({ h: document.getElementById('shb').getBoundingClientRect().height, min: document.getElementById('app').classList.contains('bandmin') }));
      await step('19-reading', async () => { }, {}, 100);
      await page.evaluate(() => document.getElementById('shb').scrollTo({ top: 0, behavior: 'instant' })); await W(900);
      const c = await page.evaluate(() => ({ h: document.getElementById('shb').getBoundingClientRect().height, min: document.getElementById('app').classList.contains('bandmin') }));
      R.seq.push(tag + ' reading window: lesson box ' + Math.round(a) + ' px -> ' + Math.round(b.h) + ' px while reading (bandmin ' + b.min + '), back to ' + Math.round(c.h) + ' px at top (bandmin ' + c.min + ')' + (b.h >= 380 && !c.min ? ' OK' : ' FAIL'));
    }
    const log = await page.evaluate(() => window.__scr);
    if (log.length) R.seqScroll.push(tag + ': ' + log.length + ' frames scrolled, first ' + JSON.stringify(log.slice(0, 4)));
    const rep = await page.evaluate(() => window.__cyc.report());
    errs.filter(bad).concat(rep).forEach(e => R.seqErrs.push(tag + ' ' + e));
    await ctx.close();
  }
}
module.exports = { runSeq };
if (require.main === module) (async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const R = {}; await runSeq(browser, R, process.argv[2]); console.log(JSON.stringify(R, null, 1)); await browser.close();
})();
