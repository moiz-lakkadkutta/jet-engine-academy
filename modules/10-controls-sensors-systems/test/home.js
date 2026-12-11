const { mk, launch } = require('./pw.js');
(async () => { const b = await launch(); const { page } = await mk(b, {});
  await page.goto('file:///home/user/jet-engine-academy/knowledge-tree/index.html'); await page.waitForTimeout(9000);
  await page.screenshot({ path: '/tmp/home.png' }); await b.close(); })();
