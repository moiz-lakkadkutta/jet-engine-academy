const { open, BASE } = require('./lib');
(async () => {
  const { browser, page } = await open({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1, level: 'all' }) } });
  await page.goto(BASE + '#' + process.argv[2], { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  console.log(await page.evaluate(() => { const t = document.getElementById('shb').innerText; const i = t.search(/NaN|undefined|Infinity/); return t.slice(Math.max(0, i - 200), i + 100); }));
  await browser.close();
})();
