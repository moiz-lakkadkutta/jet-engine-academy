#!/usr/bin/env node
/* tools/shots.js: the screenshot and interaction run (DESIGN.md 9.1). Owner: Builder A.

   node tools/shots.js                          the spec matrix (9.1) at 1280x800 and 390x844, dark and light (+ 820x900 dark rows)
   node tools/shots.js --routes "#t8/tryit,#t9" --sizes 1280x800,390x844 --themes dark,light
   node tools/shots.js --routes "#t4" --cdn blocked          three.js, KaTeX CSS and fonts all blocked (the offline state)
   node tools/shots.js --interact                            the 9.1 interaction script (asserts; non-zero exit on failure)
   options: --out DIR (default /tmp/tf-shots)  --wait MS (extra settle time, default 900)  --fresh (clear storage; default)
            --keep-intro (do not pre-mark the opening as seen)  --full (full-page sheet scroll capture is not possible; ignored)
            --scroll SECTION (scroll the sheet to a section id first)  --eval "js" (run in the page before the shot)

   The lesson is a deck of beats (core.js "beats"): --eval "TF.deck.next()" or a route like #t4/intuition/2 picks a beat.
   CDN handling: three@0.160.0 is served from /tmp/tf/package (npm pack of three), KaTeX CSS from tools/node_modules/katex,
   Google Fonts aborted (system fonts). With --cdn blocked everything external is aborted.
   Any console error fails the run. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { try { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); } catch (e2) { console.error('Playwright is not installed.'); process.exit(2); } }

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
if (opt('help')) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(0); }
const OUT = opt('out') || '/tmp/tf-shots';
const WAIT = +(opt('wait') || 900);
const CDN = opt('cdn') || 'local';
const THREE_DIR = process.env.THREE_DIR || '/tmp/tf/package';
const KATEX_DIR = path.join(__dirname, 'node_modules', 'katex', 'dist');
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ipynb': 'application/json' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, '..', '..', u.replace(/^\/+/, ''));
      fs.readFile(f, (err, data) => { if (err) { rsp.writeHead(404); rsp.end('not found'); return; } rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); rsp.end(data); });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

async function newPage(browser, size, theme, extra) {
  const [w, h] = size.split('x').map(Number);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 600 ? 2 : 1, colorScheme: theme === 'light' ? 'light' : 'dark', reducedMotion: extra && extra.rm ? 'reduce' : 'no-preference', hasTouch: w < 600, isMobile: w < 600 });
  const page = await ctx.newPage();
  const log = { errors: [], warnings: [], failed: [] };
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource: net::ERR_(BLOCKED_BY_CLIENT|FAILED|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED)/.test(m.text())) log.errors.push(m.text()); else if (m.type() === 'warning') log.warnings.push(m.text()); });
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => log.failed.push(r.url() + ' ' + (r.failure() || {}).errorText));
  await page.route('https://**/*', async route => {
    const url = route.request().url();
    if (CDN === 'blocked') return route.abort('blockedbyclient');
    let m = /cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)$/.exec(url);
    if (m) { const f = path.join(THREE_DIR, m[1]); if (fs.existsSync(f)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(f) }); return route.abort(); }
    m = /cdn\.jsdelivr\.net\/npm\/katex@0\.16\.11\/dist\/(.*)$/.exec(url);
    if (m) { const f = path.join(KATEX_DIR, m[1]); if (fs.existsSync(f)) return route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); return route.abort(); }
    return route.abort('blockedbyclient');   // fonts and anything else: system fonts
  });
  return { ctx, page, log };
}

async function shoot(browser, base, spec) {
  const { route, size, theme } = spec;
  const { ctx, page, log } = await newPage(browser, size, theme, spec);
  const seed = Object.assign({ 'jet-tf-intro': spec.intro ? null : '1' }, spec.seed || {});
  await page.addInitScript(s => { try { localStorage.clear(); for (const k in s) if (s[k] !== null) localStorage.setItem(k, s[k]); } catch (e) { } }, seed);
  const hash = route.replace(/^#?/, '#') + (route.includes('theme=') ? '' : (route.length > 1 ? '&' : '') + 'theme=' + theme);
  const url = base + '/modules/02-thermofluids/index.html' + (hash === '#theme=' + theme && spec.intro ? '' : hash);
  await page.goto(url, { waitUntil: 'load' });
  try { await page.waitForFunction(() => window.TF && window.TF.ready === true, null, { timeout: 15000 }); } catch (e) { log.errors.push('TF.ready never became true'); }
  if (spec.scroll) await page.evaluate(s => window.TF.scrollToSection(s, false), spec.scroll);
  if (spec.before) { try { await spec.before(page); } catch (e) { log.errors.push('before(): ' + e.message); } }
  if (spec.eval) await page.evaluate(spec.eval);
  await page.waitForTimeout(WAIT);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const stats = await page.evaluate(() => window.TF && TF.stage && TF.stage.stats ? TF.stage.stats() : null);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  const name = (spec.name || route.replace(/[#&=\/]+/g, '_').replace(/^_+|_+$/g, '') || 'first') + '-' + size + '-' + theme + (CDN === 'blocked' ? '-offline' : '') + '.png';
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  await ctx.close();
  return { file, log, stats, sw, size };
}

const MATRIX = () => {
  const rows = [];
  const add = (route, extra) => rows.push(Object.assign({ route }, extra || {}));
  add('#', { intro: true, name: '01-first-visit', pane: true });
  add('#home', { name: '02-home' });
  add('#t4', { name: '03-t4', pane: true });
  add('#t8/tryit', { name: '04-t8-tryit' });
  add('#t9/maths', { name: '05-t9-maths' });
  add('#t2/quiz', { name: '06-t2-quiz-wrong', before: async p => { await p.evaluate(() => { const o = [...document.querySelectorAll('.q-opt')]; const wrong = o.findIndex((b, i) => { const c = TF.byId.t2; return c && c.quiz && !c.quiz[0].options[i].ok; }); (o[wrong >= 0 ? wrong : 0] || {}).click && o[wrong >= 0 ? wrong : 0].click(); }); } });
  add('#t12/tryit', { name: '07-t12-tryit' });
  add('#t13/tryit', { name: '08-t13-tryit' });
  add('#t7/tryit', { name: '09-t7-tryit' }); add('#t14/tryit', { name: '09-t14-tryit' });
  add('#t6&nogl', { name: '10-t6-nogl' }); add('#t11&nogl', { name: '10-t11-nogl' });
  add('#t1&rm', { name: '11-t1-rm', rm: true });
  add('#t10/tryit&focus=t10-lines', { name: '12-t10-focus' });
  ['t1', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14'].forEach(id => add('#' + id, { name: '13-' + id, phoneOnly: true, darkOnly: true }));
  add('#t14&level=1', { name: '14-t14-beginner' }); add('#t4&level=5', { name: '14-t4-phd' });
  return rows;
};

async function interact(browser, base) {
  const fails = [], ok = m => console.log('  ok   ' + m), bad = m => { fails.push(m); console.log('  FAIL ' + m); };
  const { ctx, page, log } = await newPage(browser, '1280x800', 'dark');
  await page.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem('jet-tree-learned', '["f1","zz9"]'); localStorage.setItem('jet-tf-intro', '1'); sessionStorage.setItem('seeded', '1'); } } catch (e) { } });
  const go = async h => { await page.goto(base + '/modules/02-thermofluids/index.html' + h); await page.waitForFunction(() => window.TF && TF.ready, null, { timeout: 15000 }); await page.waitForTimeout(400); };
  await go('#t4');
  // drag the throat grip and see the speed readout change
  const grip = await page.$('.grip[data-grip="throat"]');
  if (!grip) bad('t4: no throat grip'); else {
    await page.evaluate(() => TF.stage.setProbe(0));
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => TF.stage.sample(0, 0).V);
    const b = await grip.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + 40, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => TF.stage.sample(0, 0).V);
    const ro = await page.evaluate(() => [...document.querySelectorAll('#dkRo .rd-v b')].map(e => e.textContent).join(' '));
    (Math.abs(after - before) > 1 ? ok : bad)('t4 grip drag changes throat speed ' + before.toFixed(1) + ' -> ' + after.toFixed(1) + ' m/s (readouts: ' + ro + ')');
  }
  // t8 back pressure 0.75 -> shock at area ratio 1.400 (nozzle exit ratio 2 in the try-it)
  await go('#t8/tryit');
  const sh = await page.evaluate(() => { const n = TF.gas.nozzle(2, 0.75); return n.As_At; });
  (Math.abs(sh - 1.4) < 0.01 ? ok : bad)('t8 shock area ratio at pb 0.75 = ' + sh.toFixed(4));
  // the wired rig: a 2:1 converging-diverging duct at pb 0.75 must stand its shock where A/A* = 1.40
  await page.evaluate(() => TF.stage.apply({ scene: 'duct', params: { shape: 'cd', throat: 0.5, exitRatio: 2, pb: 0.75, Min: 0.2 } }));
  await page.waitForTimeout(1500);
  const rig = await page.evaluate(() => { const f = TF.stage.field(), xs = f.flow && f.flow.xShock; if (xs === null || xs === undefined) return null; let amin = 9; for (let x = -5; x <= 5; x += 0.01) amin = Math.min(amin, f.wallTop(x)); return { xs, ratio: f.wallTop(xs) / amin }; });
  (rig && Math.abs(rig.ratio - 1.4) < 0.03 ? ok : bad)('t8/t9 rig stands the shock at A/A* = ' + (rig ? rig.ratio.toFixed(3) + ' (x = ' + rig.xs.toFixed(2) + ')' : 'none'));
  // Next 13 times from t4 follows the route
  await go('#t4');
  const seen = [await page.evaluate(() => TF.state.view)];
  // the lesson is a deck of beats: walk every beat of t4 with Next, then jump to the last beat of each concept and press Next
  const nT4 = await page.evaluate(() => TF.deck.count);
  for (let i = 1; i < nT4; i++) { await page.click('#ftNext'); await page.waitForTimeout(60); }
  const atEnd = await page.evaluate(() => TF.deck.index === TF.deck.count - 1 && TF.state.view === 't4');
  (atEnd ? ok : bad)('Next walks all ' + nT4 + ' beats of t4 (' + (await page.evaluate(() => TF.deck.list().join(' '))) + ')');
  for (let i = 0; i < 13; i++) { await page.evaluate(() => TF.deck.last()); await page.click('#ftNext'); await page.waitForTimeout(150); seen.push(await page.evaluate(() => TF.state.view)); }
  // arrow keys move between beats; deep links land on a section's beat
  await go('#t9/maths');
  const dl = await page.evaluate(() => TF.deck.beat());
  (dl && dl.sec === 'maths' ? ok : bad)('deep link #t9/maths lands on ' + JSON.stringify(dl));
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100);
  const ar = await page.evaluate(() => TF.deck.beat());
  (ar && ar.sec !== 'maths' || (ar && ar.n === 1) ? ok : bad)('ArrowRight moves to the next beat: ' + JSON.stringify(ar));
  const want = ['t4', 't1', 't2', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14'];
  (seen.join() === want.join() ? ok : bad)('Next x13 follows the route: ' + seen.join(' '));
  // tick t4, reload, still ticked, foreign ids kept
  await go('#t4');
  await page.click('.tick-btn');
  await page.reload(); await page.waitForFunction(() => window.TF && TF.ready);
  const st = await page.evaluate(() => ({ pressed: document.querySelector('.tick-btn').getAttribute('aria-pressed'), ls: localStorage.getItem('jet-tree-learned') }));
  const arr = JSON.parse(st.ls || '[]');
  (st.pressed === 'true' && arr.includes('t4') && arr.includes('f1') && arr.includes('zz9') ? ok : bad)('learned tick persists and keeps foreign ids: ' + st.ls);
  // tab through t4: focus never lands on an invisible element
  let invisible = 0;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const v = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return true; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && +cs.opacity !== 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; });
    if (!v) { invisible++; const d = await page.evaluate(() => document.activeElement.outerHTML.slice(0, 120)); console.log('       invisible focus: ' + d); }
  }
  (invisible === 0 ? ok : bad)('tabbing 60 times on t4: ' + invisible + ' invisible focus targets');
  await ctx.close();
  // phone: no sideways scroll on any route
  const ph = await newPage(browser, '390x844', 'dark');
  await ph.page.addInitScript(() => { try { localStorage.setItem('jet-tf-intro', '1'); } catch (e) { } });
  let wide = [];
  for (const r of ['#home', ...want.map(x => '#' + x)]) {
    await ph.page.goto(base + '/modules/02-thermofluids/index.html' + r); await ph.page.waitForFunction(() => window.TF && TF.ready, null, { timeout: 15000 });
    await ph.page.waitForTimeout(250);
    const sw = await ph.page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.getElementById('sheetScroll') ? document.getElementById('sheetScroll').scrollWidth : 0));
    if (sw > 390) wide.push(r + ' ' + sw);
  }
  (wide.length ? bad : ok)('phone scrollWidth <= 390 on every route' + (wide.length ? ': ' + wide.join(', ') : ''));
  const errs = log.errors.concat(ph.log.errors);
  await ph.ctx.close();
  if (errs.length) { errs.forEach(e => console.log('  console error: ' + e)); bad(errs.length + ' console errors'); }
  return fails;
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let failed = 0;
  try {
    if (opt('interact')) { const f = await interact(browser, base); failed += f.length; }
    else {
      const sizes = (opt('sizes') || '1280x800,390x844').split(','), themes = (opt('themes') || 'dark,light').split(',');
      let specs = [];
      if (opt('routes')) {
        const routes = String(opt('routes')).split(',').map(s => s.trim()).filter(Boolean);
        routes.forEach(r => sizes.forEach(s => themes.forEach(t => specs.push({ route: r, size: s, theme: t, intro: !!opt('keep-intro'), scroll: opt('scroll'), eval: opt('eval'), rm: /[&]rm\b/.test(r) }))));
      } else {
        MATRIX().forEach(row => {
          const ss = row.phoneOnly ? ['390x844'] : ['1280x800', '390x844'], ts = row.darkOnly ? ['dark'] : ['dark', 'light'];
          ss.forEach(s => ts.forEach(t => specs.push(Object.assign({}, row, { size: s, theme: t }))));
          if (row.pane) specs.push(Object.assign({}, row, { size: '820x900', theme: 'dark' }));
        });
      }
      for (const s of specs) {
        const r = await shoot(browser, base, s);
        const errs = r.log.errors;
        failed += errs.length;
        console.log((errs.length ? 'FAIL ' : 'ok   ') + r.file + (r.stats ? '  [' + r.stats.mode + '/' + r.stats.tier + ', ' + r.stats.particles + ' particles, ' + r.stats.fps + ' fps]' : '') + (r.sw > +r.size.split('x')[0] ? '  scrollWidth ' + r.sw : ''));
        errs.forEach(e => console.log('     console error: ' + e));
        if (opt('warnings')) r.log.warnings.forEach(e => console.log('     warning: ' + e));
      }
    }
  } finally { await browser.close(); srv.close(); }
  process.exit(failed ? 1 : 0);
})();
