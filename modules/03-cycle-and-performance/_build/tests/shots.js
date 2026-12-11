const { open, BASE } = require('./lib');
const sizes = { wide: [1280, 800], pane: [820, 900], phone: [390, 844] };
const only = (process.argv[2] || 'wide').split(','), themes = (process.argv[3] || 'light').split(','), viewsArg = process.argv[4];
const VIEWS = [
  ['hero', '', 6500, null], ['home', '#home', 1800], ['c3-intuition', '#c3-intuition', 1500], ['c6-maths', '#c6-maths', 1500], ['c7-engine', '#c7-engine', 1500],
  ['lab-engine', '#lab', 1500], ['lab-ts', '#lab-ts', 1500], ['lab-tradeoffs', '#lab-tradeoffs', 1500], ['lab-map', '#lab-map', 1500], ['lab-mission', '#lab-mission', 1500], ['lab-detective', '#lab-detective', 1500],
  ['quiz', '#c1-check', 1500, 'quiz'], ['fallback', '#c2-engine&nogl', 1500]];
(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const sz of only) for (const th of themes) for (const v of VIEWS) {
    if (viewsArg && !viewsArg.split(',').includes(v[0])) continue;
    const store = v[0] === 'hero' ? {} : { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'stu' }) };
    const { ctx, page, errs } = await open({ browser, w: sizes[sz][0], h: sizes[sz][1], dark: th === 'dark', storage: store });
    await page.goto(BASE + v[1], { waitUntil: 'load' });
    await page.waitForTimeout(v[2]);
    if (v[3] === 'quiz') { await page.evaluate(() => { const q = document.querySelector('#shb .qi'); const b = q.querySelector('.opt[data-ok="0"]'); b.click(); q.scrollIntoView({ block: 'start' }); }); await page.waitForTimeout(400); }
    const f = `/tmp/cwork/shots/${sz}-${th}-${v[0]}.png`;
    await page.screenshot({ path: f });
    const e = errs.filter(x => !/GPU stall|GL Driver/.test(x));
    console.log(f, e.length ? 'ERR ' + e.join(' | ') : 'ok');
    await ctx.close();
  }
  await browser.close();
})();
