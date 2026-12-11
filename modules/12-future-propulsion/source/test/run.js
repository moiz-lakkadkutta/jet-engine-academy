// Scripted screenshots in one browser session (real WebGL via SwiftShader).
// usage: node test/run.js <plan.json | inline JSON>
// plan: { w, h, theme, hash, store:{k:v}, steps:[ {wait:ms} | {eval:"js"} | {shot:"name", full:bool} | {click:"css"} | {drag:[x0,y0,x1,y1]} ] }
// Needs playwright + three from /tmp/tools/node_modules (CDN is blocked in this sandbox).
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: ['/tmp/tools', __dirname] }));
(async () => {
  const arg = process.argv[2];
  const plan = JSON.parse(fs.existsSync(arg) ? fs.readFileSync(arg, 'utf8') : arg);
  const html = path.resolve(__dirname, '../../index.html'), out = path.resolve(__dirname, '../shots');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: plan.w || 1280, height: plan.h || 800 }, deviceScaleFactor: 1, colorScheme: plan.theme || 'dark', hasTouch: !!plan.touch });
  await ctx.route('**/*', r => { const u = r.request().url(); const m = u.match(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/);
    if (m) { const p = path.join('/tmp/tools/node_modules/three', m[1]); if (fs.existsSync(p)) return r.fulfill({ path: p, contentType: 'application/javascript' }); }
    if (u.startsWith('file:')) return r.continue(); return r.abort(); });
  if (plan.store) await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, plan.store);
  const p = await ctx.newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto('file://' + html + (plan.hash ? '#' + plan.hash : ''));
  await p.waitForTimeout(plan.wait || 3500);
  for (const s of plan.steps || []) {
    if (s.wait) await p.waitForTimeout(s.wait);
    if (s.eval) { const r = await p.evaluate(s.eval); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r)); await p.waitForTimeout(s.after || 900); }
    if (s.click) { await p.click(s.click); await p.waitForTimeout(s.after || 900); }
    if (s.drag) { const [x0, y0, x1, y1] = s.drag; await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12); await p.waitForTimeout(40); } if (!s.hold) await p.mouse.up(); await p.waitForTimeout(s.after || 600); }
    if (s.up) await p.mouse.up();
    if (s.shot) { await p.screenshot({ path: path.join(out, s.shot + '.png'), fullPage: !!s.full }); console.log('shot', s.shot); }
  }
  const e2 = await p.evaluate(() => ((window.__m12 && window.__m12.errors) ? window.__m12.errors() : []).concat(window.__m12err || []));
  console.log('errors:', JSON.stringify(errs.concat(e2).slice(0, 12)));
  await b.close();
})();
