/* Screenshot + self-test harness.  node tools/shots.js <outdir> [name:hash:WxH:theme ...]
   Serves index.html from disk, maps the pinned three.js CDN files to a local npm copy (THREE_DIR), blocks fonts. */
const { chromium } = require(process.env.PW || 'playwright');
const path = require('path'), fs = require('fs');
const out = process.argv[2] || '/tmp/shots', THREE_DIR = process.env.THREE_DIR || '/tmp/x/node_modules/three';
const page = process.env.PAGE || ('file://' + path.join(__dirname, '..', 'index.html'));
const jobs = process.argv.slice(3).map(s => { const [name, hash, size, theme, act] = s.split('|'); const [w, h] = size.split('x').map(Number); return { name, hash, w, h, theme, act }; });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const j of jobs) {
    const ctx = await b.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1, colorScheme: j.theme === 'light' ? 'light' : 'dark' });
    await ctx.route('**/*', r => {
      const u = r.request().url();
      const m = u.match(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/);
      if (m) return r.fulfill({ path: path.join(THREE_DIR, m[1]), contentType: 'application/javascript' });
      if (/fonts\.(googleapis|gstatic)/.test(u)) return r.abort();
      return r.continue();
    });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    p.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await p.addInitScript(() => localStorage.clear());
    await p.goto(page + '#' + (j.hash || ''));
    await p.waitForTimeout(1500);
    if (j.act) { for (const a of j.act.split(';')) { await p.evaluate(a); await p.waitForTimeout(500); } }
    await p.waitForFunction(() => !window.__xlab || window.__xlab.ladderReady(), null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(out, j.name + '.png') });
    if (j.name.includes('test')) { const t = await p.evaluate(() => window.__xlab.selfTest()); console.log(j.name, 'selfTest', t.passed, 'passed', t.failed, 'failed', t.skipped, 'skipped'); t.results.filter(r => !r.pass && !r.skip).forEach(r => console.log('  FAIL', r.name, r.detail || '')); }
    console.log(j.name, errs.length ? errs.slice(0, 5).join(' | ') : 'no console errors');
    await ctx.close();
  }
  await b.close();
})();
