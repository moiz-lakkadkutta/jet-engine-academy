// usage: node snap.js out.png hash [w h] [js-eval] [wait]
const { open, BASE } = require('./lib');
(async () => {
  const [out, hash, w, h, ev, wait, theme] = process.argv.slice(2);
  const { browser, page, errs } = await open({ w: +(w || 1280), h: +(h || 800), dark: theme !== 'light', storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all', theme: theme || 'dark' }) } });
  await page.goto(BASE + '#' + (hash || 'home'), { waitUntil: 'load' });
  await page.waitForTimeout(+(wait || 2500));
  if (ev) { const r = await page.evaluate(ev); if (r !== undefined) console.log(JSON.stringify(r)); await page.waitForTimeout(1200); }
  await page.screenshot({ path: out });
  console.log(errs.filter(e => !/GPU stall/.test(e)).join('\n'));
  await browser.close();
})();
