const { open, BASE } = require('./lib');
(async () => {
  const out = [];
  for (const [name, o, hash] of [['nocdn', { nocdn: true }, '#home'], ['nogl', {}, '#c2-engine&nogl'], ['rm', { rm: true }, '#home'], ['rmhash', {}, '#c1&rm'], ['selftest', {}, '#selftest']]) {
    const { browser, page, errs } = await open(Object.assign({ w: 1280, h: 800, storage: { 'jet-mod-c': JSON.stringify({ v: 1, intro: 1 }) } }, o));
    await page.goto(BASE + hash, { waitUntil: 'load' });
    await page.waitForTimeout(o.nocdn ? 8000 : 3000);
    const r = await page.evaluate(() => ({ cls: document.getElementById('app').className, st: document.querySelector('#selftest') ? document.querySelector('#selftest').innerText.slice(0, 120) : '' }));
    if (o.nocdn) await page.screenshot({ path: '/tmp/cwork/shots/wide-light-fallback-nocdn.png' });
    const bad = errs.filter(e => !/GPU stall|GL_|WebGL|swiftshader/i.test(e));
    out.push([name, r.cls, r.st.replace(/\n/g, ' '), bad.length, bad.slice(0, 3).join(' | ')]);
    await browser.close();
  }
  out.forEach(r => console.log(r.join('  ;  ')));
})();
