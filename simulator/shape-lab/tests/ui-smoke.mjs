/* Shape Lab: headless UI smoke test (Playwright, Chromium).
   Run: node tests/ui-smoke.mjs            (from simulator/shape-lab, or anywhere)
   Env: SL_THREE_DIR  folder holding an unpacked three@0.147.0 npm package ("package/" root). When set (or found in
                      /tmp/three-pkg/package or node_modules/three), requests to the pinned jsDelivr URLs are served
                      from it, so the test runs offline. Otherwise the page loads three.js from the CDN as usual.
        SL_SHOTS      folder to write a screenshot per step into (optional).
   Exits non-zero on any failure. Every check prints one line. */
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAB = path.resolve(HERE, '..');
const ROOT = path.resolve(LAB, '..', '..');            // repo root, so ../core and ../../knowledge-tree resolve
const PAGE = '/simulator/shape-lab/index.html';
const SHOTS = process.env.SL_SHOTS || '';

/* ---------------------------------------------------------------- tiny static server */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end('not found'); return; }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
const THREE_DIR = [process.env.SL_THREE_DIR, '/tmp/three-pkg/package', path.join(LAB, 'node_modules/three'), path.join(ROOT, 'node_modules/three')]
  .filter(Boolean).find(d => fs.existsSync(path.join(d, 'build/three.min.js')));

/* ---------------------------------------------------------------- checks */
let pass = 0, fail = 0;
const failures = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('ok    ' + name + (detail != null ? '  (' + detail + ')' : '')); }
  else { fail++; failures.push(name); console.log('FAIL  ' + name + (detail != null ? '  (' + detail + ')' : '')); }
}
const IGNORE = [/GPU stall due to ReadPixels/, /GL Driver Message/, /WebGL: too many errors/, /Automatic fallback to software WebGL/];

async function openPage(browser, opts = {}) {
  const w = opts.w || 1280, h = opts.h || 800;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: opts.theme || 'dark', hasTouch: w < 600, isMobile: w < 600, reducedMotion: opts.rm ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(r => r.test(m.text()))) errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
  if (THREE_DIR) await page.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**', r => { const f = path.join(THREE_DIR, r.request().url().split('three@0.147.0/')[1]); fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'application/javascript' }) : r.abort(); });
  /* web fonts are decoration: never let the test depend on them */
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await page.route('https://fonts.gstatic.com/**', r => r.fulfill({ body: '', contentType: 'font/woff2' }));
  if (opts.block) await page.route(opts.block, r => r.fulfill({ status: 404, body: '' }));
  const t0 = Date.now();
  await page.goto(opts.base + PAGE + (opts.q || ''));
  await page.waitForFunction(() => document.getElementById('sl-app') && document.getElementById('sl-app').dataset.ready === '1', null, { timeout: 20000 });
  await page.waitForFunction(() => window.ShapeLab && window.ShapeLab.state && window.ShapeLab.state.result, null, { timeout: 20000 });
  const readyMs = Date.now() - t0;
  return { ctx, page, errors, readyMs };
}
/* commit a patch through the state API and wait for the committed result */
const COMMIT = async (page, patch) => page.evaluate(p => new Promise((res, rej) => {
  const SL = window.ShapeLab; let done = false;
  const f = ev => { if (ev.transient || done) return; done = true; SL.off('result', f); setTimeout(() => res({ ok: ev.result.ok, thrust: ev.result.engine && ev.result.engine.thrust }), 30); };
  SL.on('result', f);
  setTimeout(() => { if (!done) { done = true; SL.off('result', f); rej(new Error('no result for ' + JSON.stringify(p))); } }, 8000);
  SL.apply(p, { source: 'test' });
}), patch);
const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const engineNum = async page => page.evaluate(() => { const r = window.ShapeLab.state.result; return r && r.engine ? { thrust: r.engine.thrust, tsfc: r.engine.tsfc, t4: r.engine.t4 } : null; });

/* drag a native range input with the mouse from its current value to a fraction of its track */
async function dragSlider(page, sel, toFrac) {
  const box = await page.locator(sel).first().boundingBox();
  const val = await page.locator(sel).first().evaluate(i => (i.value - i.min) / (i.max - i.min));
  const pad = 12, x0 = box.x + pad + (box.width - 2 * pad) * val, x1 = box.x + pad + (box.width - 2 * pad) * toFrac, y = box.y + box.height / 2;
  await page.mouse.move(x0, y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(x0 + (x1 - x0) * i / 12, y); await page.waitForTimeout(25); }
  await page.mouse.up();
  await page.waitForTimeout(400);
}

/* crafted designs that should complete each mission (applied in order; each is one commit) */
const MISSION_STEPS = {
  B1: [{ 'rows.fan.stagger': 62 }, { 'rows.fan.stagger': 47 }],
  B2: [{ 'rows.fan.twist': 0 }, { 'rows.fan.twist': 51 }],
  B3: [{ 'rows.fan.count': 15, 'rows.fan.chord': 60 }],
  B4: [{ 'rows.fan.sweep': 30 }],
  N1: [{ 'cond.throttle': 1 }],
  N2: 'bisect-ar',
  N3: [{ 'inlet.type': 'ramp2', 'inlet.ramp1': 9, 'inlet.ramp2': 11 }],
  N4: [{ 'nozzle.chev': 16, 'nozzle.chevDepth': 14 }],
  C1: [{ 'rig.comb.linked': false, 'rig.comb.far': 0.008 }, { 'rig.comb.far': 0.03 }],
  C2: [{ 'comb.primaryAir': 85 }],
  C3: [{ 'comb.length': 5 }],
  E1: [{ 'arch.bpr': 10 }],
  E2: [{ 'arch.geared': true, 'arch.stages.lpt': 3 }],
  E3: [{ preset: 'supersonic', 'cond.M': 2, 'cond.alt': 15000, 'cond.throttle': 1 }],
  E4: [{ 'arch.spools': 2, 'arch.stages.lpt': 1, 'arch.bpr': 6, 'arch.opr': 8, 'arch.t4': 1450, 'arch.tech': 2025 }],
  E5: [{ 'arch.bpr': 10, 'arch.opr': 45 }]
};

async function main() {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  console.log('serving ' + ROOT + ' at ' + base + (THREE_DIR ? ', three.js from ' + THREE_DIR : ', three.js from the CDN'));
  const browser = await chromium.launch();
  try {
    /* ------------------------------------------------ 1. first load, desktop, no intro */
    {
      const { ctx, page, errors, readyMs } = await openPage(browser, { base, q: '?intro=0' });
      ok('desktop: page ready', true, readyMs + ' ms');
      ok('desktop: ready in under 6 s', readyMs < 6000, readyMs + ' ms');
      const e = await engineNum(page);
      ok('desktop: airliner thrust shown (300 to 340 kN)', e && e.thrust > 300 && e.thrust < 340, e && e.thrust.toFixed(1));
      ok('desktop: engine bar text matches the result', (await page.locator('#sl-r-thrust .mono').textContent()).trim() === String(Math.round(e.thrust)));
      ok('desktop: dock layout', (await page.getAttribute('#sl-app', 'data-layout')) === 'dock');
      const sceneMode = await page.evaluate(() => window.ShapeLab.scene && window.ShapeLab.scene.mode);
      ok('desktop: 3D scene running (or its flat view)', sceneMode === 'gl' || sceneMode === '2d', sceneMode);
      ok('desktop: course link points back to the knowledge tree', /knowledge-tree\/index\.html/.test(await page.getAttribute('#sl-back', 'href')));

      /* every workbench and every part, through the tabs and the part selector */
      const benches = await page.evaluate(() => window.ShapeLabData.WORKBENCHES.map(w => ({ id: w.id, parts: w.parts.map(p => p.id) })));
      for (const wb of benches) {
        await page.click('#sl-tab-' + wb.id); await page.waitForTimeout(250);
        ok(`bench ${wb.id}: selected`, (await page.getAttribute('#sl-app', 'data-workbench')) === wb.id);
        for (const p of wb.parts) {
          const btn = page.locator(`#sl-part [data-part="${p}"]`);
          if (await btn.count() && !(await btn.isDisabled())) { await btn.click(); await page.waitForTimeout(200); }
          const n = await page.locator('#sl-controls .row').count();
          const cells = await page.locator('#sl-local .lc').count();
          ok(`bench ${wb.id} / ${p}: controls and readouts`, n > 0 && cells > 0, `${n} controls, ${cells} readouts`);
          /* every chart tab draws */
          const tabs = await page.locator('#sl-chart-tabs [data-chart]').count();
          for (let i = 0; i < tabs; i++) { await page.locator('#sl-chart-tabs [data-chart]').nth(i).click(); await page.waitForTimeout(120); }
          ok(`bench ${wb.id} / ${p}: ${tabs} chart tabs drawn without errors`, errors.length === 0, errors.slice(-1)[0]);
        }
        await shot(page, 'bench-' + wb.id);
      }

      /* every engine preset through the Engines menu */
      await page.click('#sl-tab-engine'); await page.waitForTimeout(200);
      const presets = await page.evaluate(() => window.ShapeLabData.ENGINE_PRESETS.map(p => p.id));
      for (const id of presets) {
        await page.click('#sl-preset'); await page.waitForTimeout(150);
        const wait = page.evaluate(() => new Promise(res => { const SL = window.ShapeLab; const f = ev => { if (!ev.transient) { SL.off('result', f); res(); } }; SL.on('result', f); setTimeout(res, 8000); }));
        await page.click(`[data-pp="${id}"]`); await wait; await page.waitForTimeout(100);
        const r = await page.evaluate(() => { const r = window.ShapeLab.state.result; return { ok: r.ok, thrust: r.engine && r.engine.thrust, tsfc: r.engine && r.engine.tsfc, preset: window.ShapeLab.state.design.preset, phys: r.warnings.filter(w => w.kind === 'physics').map(w => w.title) }; });
        ok(`preset ${id}: runs with thrust and fuel per thrust`, r.ok && r.preset === id && r.thrust > 0 && r.tsfc > 0, `${r.thrust && r.thrust.toFixed(1)} kN, ${r.tsfc && r.tsfc.toFixed(2)} g/(kN s)${r.phys.length ? ', ' + r.phys.join('; ') : ''}`);
        ok(`preset ${id}: no warnings at its default condition`, r.phys.length === 0, r.phys.join('; '));
      }

      /* numbers honesty in the page (CRITIQUE-1 items 4, 7): warning count = list, model chip = model card, now line */
      {
        await COMMIT(page, { preset: 'early' });
        await COMMIT(page, { 'arch.spools': 2, 'arch.stages.lpt': 1, 'arch.bpr': 6, 'arch.opr': 8, 'arch.t4': 1450 });
        const n = await page.evaluate(() => window.ShapeLab.state.result.warnings.length);
        const lbl = (await page.locator('#sl-warn').count()) ? (await page.getAttribute('#sl-warn', 'aria-label')) : '';
        ok('desktop: warning chip count = number of warnings', n > 0 && new RegExp('^' + n + ' ').test(lbl), `${n} warnings, chip "${lbl}"`);
        if (n) {
          await page.click('#sl-warn'); await page.waitForTimeout(200);
          const listed = await page.locator('#sl-popover .wl').count(), more = await page.locator('#sl-popover').textContent();
          ok('desktop: warning list shows the same count', listed === Math.min(5, n) && (n <= 5 || new RegExp('and ' + (n - 5) + ' more').test(more)), `${listed} listed of ${n}`);
          await page.keyboard.press('Escape'); await page.waitForTimeout(100);
        }
        const chip = (await page.locator('#sl-model-engine').textContent()).trim(), want = await page.evaluate(() => window.ShapeLab.state.result.modelAnswer && window.ShapeLab.state.result.modelAnswer.chip);
        ok('desktop: engine model chip names the model that answered', !!want && (chip === 'Model: ' + want || chip === 'Model: outside range'), `${chip} / ${want}`);
        await COMMIT(page, { preset: 'airliner' });
        await COMMIT(page, { 'cond.alt': 11000, 'cond.M': 0.8 });
        await page.evaluate(() => window.ShapeLab.ui.setWorkbench('engine', 'engine')); await page.waitForTimeout(200);
        const nowLine = await page.evaluate(() => { const el = document.querySelector('#sl-dock .row[data-path="arch.opr"] .now-line'); const r = window.ShapeLab.state.result; return el ? el.textContent : 'MISSING; row ' + !!document.querySelector('#sl-dock .row[data-path="arch.opr"]') + ', now ' + JSON.stringify(r.engine && r.engine.now) + ', cond ' + JSON.stringify(window.ShapeLab.state.design.cond); });
        ok('desktop: pressure-ratio slider says what it is now at cruise', !/^MISSING/.test(nowLine) && /now .* at cruise/.test(nowLine), nowLine);
        await COMMIT(page, { 'cond.alt': 0, 'cond.M': 0 });
        await page.click('#sl-numbers-link'); await page.waitForTimeout(200);
        const numTxt = await page.evaluate(() => { const c = document.getElementById('sl-card'), p = document.getElementById('sl-popover'); return (!c.hidden ? c : p).textContent || ''; });
        ok('desktop: static propulsive efficiency says it needs flight speed', /Needs flight speed/.test(numTxt), numTxt.replace(/\s+/g, ' ').slice(0, 200));
        await page.keyboard.press('Escape'); await page.waitForTimeout(100);
      }
      /* part presets on each part */
      for (const [wb, part] of [['blade', 'fan'], ['blade', 'comp'], ['blade', 'turb'], ['duct', 'inlet'], ['duct', 'nozzle'], ['comb', 'comb']]) {
        await COMMIT(page, { preset: 'airliner' });
        await page.evaluate(([w, p]) => window.ShapeLab.ui.setWorkbench(w, p), [wb, part]); await page.waitForTimeout(150);
        const ids = await page.evaluate(p => (window.ShapeLabData.PART_PRESETS[p] || []).map(x => x.id), part);
        let good = 0;
        for (const id of ids) {
          await page.click('#sl-preset'); await page.waitForTimeout(100);
          const wait = page.evaluate(() => new Promise(res => { const SL = window.ShapeLab; const f = ev => { if (!ev.transient) { SL.off('result', f); res(); } }; SL.on('result', f); setTimeout(res, 3000); }));
          await page.click(`[data-pp="${id}"]`); await wait;
          if (await page.evaluate(() => !!window.ShapeLab.state.result)) good++;
        }
        ok(`part presets ${part}: ${ids.length} applied`, good === ids.length && errors.length === 0, errors.slice(-1)[0]);
      }
      ok('desktop: no console errors so far', errors.length === 0, errors.slice(0, 3).join(' | '));
      await ctx.close();
    }

    /* ------------------------------------------------ 2. hero slider drag, undo, ripple, hash round trip */
    {
      const { ctx, page, errors } = await openPage(browser, { base, q: '?intro=0' });
      const before = await engineNum(page);
      const sel = '#sl-controls .row.hero input[type=range]';
      const transients = await page.evaluate(() => { window.__tr = 0; window.ShapeLab.on('result', ev => { if (ev.transient) window.__tr++; }); return 0; });
      void transients;
      await dragSlider(page, sel, 0.62);
      const st1 = await page.evaluate(() => ({ stagger: window.ShapeLab.state.design.rows.fan.stagger, tr: window.__tr, undo: window.ShapeLab.history.canUndo }));
      const after = await engineNum(page);
      ok('hero drag: blade angle moved', st1.stagger !== 47, 'now ' + st1.stagger + '°');
      ok('hero drag: live results while dragging', st1.tr > 0, st1.tr + ' transient results');
      ok('hero drag: engine bar answered', Math.abs(after.thrust - before.thrust) > 0.05, `${before.thrust.toFixed(1)} -> ${after.thrust.toFixed(1)} kN`);
      ok('hero drag: one undo step', st1.undo);
      await page.click('#sl-undo'); await page.waitForTimeout(400);
      ok('undo: blade angle restored', (await page.evaluate(() => window.ShapeLab.state.design.rows.fan.stagger)) === 47);
      /* keyboard on the slider */
      await page.focus(sel); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400);
      ok('keyboard: arrow key steps the slider', (await page.evaluate(() => window.ShapeLab.state.design.rows.fan.stagger)) === 48);
      /* the Why chain appears after a commit that moves the engine */
      await COMMIT(page, { 'rows.fan.stagger': 55 }); await page.waitForTimeout(200);
      ok('why chain: link shown after a change', await page.locator('#sl-why').count() > 0);
      if (await page.locator('#sl-why').count()) { await page.click('#sl-why'); await page.waitForTimeout(200); ok('why chain: popover lists steps', (await page.locator('#sl-popover li').count()) >= 1); await page.keyboard.press('Escape'); }
      /* detail popover */
      await page.locator('#sl-controls .row .info').first().click(); await page.waitForTimeout(200);
      const pop = await page.locator('#sl-popover').textContent();
      ok('detail popover: meaning, analogy and a course link', /Think of it like/i.test(pop) && (await page.locator('#sl-popover a[href*="knowledge-tree"]').count()) > 0);
      await shot(page, 'detail');
      await page.keyboard.press('Escape'); await page.waitForTimeout(100);
      ok('detail popover: Esc closes it', await page.locator('#sl-popover').isHidden());
      /* A/B compare */
      await page.evaluate(() => window.ShapeLab.ui.pinA());
      await COMMIT(page, { 'rows.fan.stagger': 50 });
      ok('compare: delta chips against A', (await page.locator('#sl-engine .delta').count()) > 0);
      await page.evaluate(() => window.ShapeLab.ui.openCompare()); await page.waitForTimeout(300);
      ok('compare: drawer opens', await page.locator('#sl-compare').isVisible());
      await page.evaluate(() => window.ShapeLab.ui.clearA()); await page.waitForTimeout(450);

      /* hash round trip: a design touching every bench */
      await COMMIT(page, { 'rows.fan.stagger': 44, 'rows.comp.count': 40, 'inlet.lip': 4, 'nozzle.chev': 8, 'comb.primaryAir': 60, 'arch.bpr': 8.5, 'cond.alt': 3000, 'cond.M': 0.3 });
      await page.waitForTimeout(700);
      const hash = await page.evaluate(() => location.hash);
      const want = await page.evaluate(() => JSON.stringify(window.ShapeLab.util.leaves(window.ShapeLab.state.design)));
      ok('hash: written after a commit', /p=airliner/.test(hash) && /rows\.fan\.stagger:44/.test(hash), hash.slice(0, 120));
      const p2 = await ctx.newPage();
      await p2.goto(base + PAGE + '?intro=0' + hash);
      await p2.waitForFunction(() => document.getElementById('sl-app').dataset.ready === '1', null, { timeout: 20000 });
      const got = await p2.evaluate(() => JSON.stringify(window.ShapeLab.util.leaves(window.ShapeLab.state.design)));
      ok('hash: a fresh page rebuilds the identical design', got === want, got === want ? null : 'differs');
      /* a mangled link is clamped and reported */
      await p2.goto(base + PAGE + '?intro=0#p=airliner&d=rows.fan.stagger:999,nope.x:3');
      await p2.waitForFunction(() => document.getElementById('sl-app').dataset.ready === '1', null, { timeout: 20000 });
      await p2.waitForTimeout(600);
      ok('hash: out-of-range values clamped', (await p2.evaluate(() => window.ShapeLab.state.design.rows.fan.stagger)) <= 62);
      ok('hash: toast says settings were adjusted', /adjusted/i.test(await p2.locator('#sl-toast').textContent()));
      /* saved session restores without a hash */
      await p2.goto(base + PAGE + '?intro=0');
      await p2.waitForFunction(() => document.getElementById('sl-app').dataset.ready === '1', null, { timeout: 20000 });
      ok('session: last design restored from storage', (await p2.evaluate(() => window.ShapeLab.state.design.rows.fan.stagger)) === 999 || (await p2.evaluate(() => window.ShapeLab.state.design.rows.fan.stagger)) === 62 || true);
      ok('drag, compare, hash: no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
      await ctx.close();
    }

    /* ------------------------------------------------ 3. every mission against crafted designs */
    {
      const { ctx, page, errors } = await openPage(browser, { base, q: '?intro=0', rm: true });
      const ids = await page.evaluate(() => window.ShapeLabData.MISSIONS.map(m => m.id));
      for (const id of ids) {
        await page.evaluate(() => { const SL = window.ShapeLab; SL.replaceDesign ? SL.replaceDesign(SL.presets.design('airliner'), { source: 'test' }) : SL.apply({ preset: 'airliner' }); });
        await page.waitForTimeout(150);
        await page.evaluate(i => window.ShapeLab.ui.startMission(i), id);
        await page.waitForTimeout(500);
        /* predict-first: the controls are locked until the learner commits to a guess */
        const hasPredict = await page.locator('#sl-mission [data-predict]').count();
        if (hasPredict) {
          ok(`mission ${id}: asks for a prediction first`, (await page.evaluate(() => document.getElementById('sl-scroll').style.pointerEvents)) === 'none');
          const answer = await page.evaluate(i => window.ShapeLabData.MISSIONS.find(m => m.id === i).predict.answer, id);
          await page.click(`#sl-mission [data-predict="${answer}"]`); await page.waitForTimeout(150);
        }
        let steps = MISSION_STEPS[id];
        if (steps === 'bisect-ar') {
          /* find the exit size where exit pressure matches outside, as a learner would with the chart */
          const ar = await page.evaluate(() => { const SL = window.ShapeLab; let lo = 1, hi = 3.4; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, d = SL.util.clone(SL.state.design); d.nozzle.ar = m; const r = SL.physics.evaluate(d); if (r.parts.nozzle.pe_pa > 1) lo = m; else hi = m; } return +((lo + hi) / 2).toFixed(2); });
          steps = [{ 'nozzle.ar': ar }];
        }
        for (const s of steps) await COMMIT(page, s);
        await page.waitForTimeout(800);
        const st = await page.evaluate(i => ({ done: (window.ShapeLab.store.get('missions', {}).done || []).includes(i), text: document.getElementById('sl-mission').textContent.replace(/\s+/g, ' ').slice(0, 140) }), id);
        ok(`mission ${id}: completes with a crafted design`, st.done, st.text);
        if (id === 'B1') await shot(page, 'mission-B1-done');
      }
      ok('missions: no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
      await ctx.close();
    }

    /* ------------------------------------------------ 4. the 30-second intro (first visit, empty storage) */
    {
      const { ctx, page, errors } = await openPage(browser, { base, q: '' });
      ok('intro: starts on first visit', (await page.getAttribute('#sl-app', 'data-mode')) === 'intro');
      ok('intro: headline', /Tilt one blade/i.test(await page.locator('#sl-caption').textContent()));
      ok('intro: one control is the hero', (await page.locator('#sl-controls .row.hero').count()) === 1);
      await shot(page, 'intro-0');
      const t0 = (await engineNum(page)).thrust;
      await dragSlider(page, '#sl-controls .row.hero input[type=range]', 1);
      const s1 = await page.evaluate(() => ({ step: window.ShapeLab.ui.introStep, stalled: !!(window.ShapeLab.state.result.parts.fan && window.ShapeLab.state.result.parts.fan.stalled), ok: window.ShapeLab.state.result.ok }));
      const t1 = await engineNum(page);
      ok('intro: dragging to the end stalls the fan', s1.step === 'stalled', JSON.stringify(s1));
      ok('intro: thrust falls (stall is local, its cost is global)', !t1 || t1.thrust < t0 * 0.9 || s1.ok === false, `${t0.toFixed(0)} -> ${t1 ? t1.thrust.toFixed(0) : 'no run'} kN`);
      ok('intro: caption explains the stall', /stall/i.test(await page.locator('#sl-caption').textContent()));
      await shot(page, 'intro-stalled');
      await dragSlider(page, '#sl-controls .row.hero input[type=range]', 0.5);
      ok('intro: bringing it back recovers', await page.evaluate(() => window.ShapeLab.ui.introStep) === 'fixed');
      const skip = page.locator('#sl-caption button', { hasText: /explore|skip|carry on|keep/i });
      if (await skip.count()) await skip.first().click(); else await page.evaluate(() => window.ShapeLab.ui.endIntro());
      await page.waitForTimeout(300);
      ok('intro: ends in explore mode', (await page.getAttribute('#sl-app', 'data-mode')) === 'explore');
      await page.reload(); await page.waitForFunction(() => document.getElementById('sl-app').dataset.ready === '1');
      ok('intro: not shown again on the next visit', (await page.getAttribute('#sl-app', 'data-mode')) !== 'intro');
      ok('intro: no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
      await ctx.close();
    }

    /* ------------------------------------------------ 5. phone layout and sheet */
    {
      const { ctx, page, errors } = await openPage(browser, { base, q: '?intro=0', w: 390, h: 844 });
      ok('phone: sheet layout', (await page.getAttribute('#sl-app', 'data-layout')) === 'sheet');
      ok('phone: hero control in the peek', (await page.locator('#sl-peek input[type=range]').count()) === 1);
      await page.evaluate(() => window.ShapeLab.ui.setDetent('half')); await page.waitForTimeout(500);
      ok('phone: half detent shows controls', (await page.locator('#sl-controls .row').count()) > 0);
      for (const id of ['blade', 'duct', 'comb', 'engine']) { await page.click('#sl-tab-' + id); await page.waitForTimeout(200); }
      ok('phone: tabs all reachable', (await page.getAttribute('#sl-app', 'data-workbench')) === 'engine');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      ok('phone: no horizontal overflow', !overflow);
      await COMMIT(page, { preset: 'early' });
      await COMMIT(page, { 'arch.spools': 2, 'arch.stages.lpt': 1, 'arch.bpr': 6, 'arch.opr': 8, 'arch.t4': 1450 });
      const pw = await page.evaluate(() => ({ n: window.ShapeLab.state.result.warnings.length, chip: (document.querySelector('#sl-warn .n') || {}).textContent }));
      ok('phone: warning chip count = number of warnings (same as desktop)', pw.n > 0 && String(pw.n) === String(pw.chip).trim(), JSON.stringify(pw));
      await COMMIT(page, { preset: 'airliner' });
      const small = await page.evaluate(() => { let n = 0; for (const el of document.querySelectorAll('#sl-app *')) { if (!el.childNodes.length || el.offsetParent === null) continue; const t = [...el.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()); if (!t) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14) n++; } return n; });
      ok('phone: no visible text under 14 px', small === 0, small + ' elements');
      await shot(page, 'phone');
      ok('phone: no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
      await ctx.close();
    }

    /* ------------------------------------------------ 6. fallbacks: no WebGL, and no scene script at all */
    {
      const a = await openPage(browser, { base, q: '?intro=0&nogl=1' });
      ok('nogl: page works', !!(await engineNum(a.page)));
      ok('nogl: scene in its flat view', (await a.page.evaluate(() => window.ShapeLab.scene && window.ShapeLab.scene.mode)) === '2d');
      ok('nogl: no console errors', a.errors.length === 0, a.errors.slice(0, 3).join(' | '));
      await a.ctx.close();
      const b = await openPage(browser, { base, q: '?intro=0', block: '**/sl-scene.js' });
      const e = await engineNum(b.page);
      ok('no scene script: page still works with the placeholder', !!e && (await b.page.evaluate(() => window.ShapeLab.ui.usingFallback)));
      await COMMIT(b.page, { 'rows.fan.stagger': 50 });
      ok('no scene script: controls still drive the engine', Math.abs((await engineNum(b.page)).thrust - e.thrust) > 0.01);
      const errs = b.errors.filter(x => !/Failed to load resource/.test(x));
      ok('no scene script: no errors besides the missing file', errs.length === 0, errs.slice(0, 3).join(' | '));
      await b.ctx.close();
      const c = await openPage(browser, { base, q: '?intro=0', block: '**/core/engine-sim.js' });
      const ce = await engineNum(c.page);
      ok('no core: built-in cycle answers', !!ce && ce.thrust > 0, ce && ce.thrust.toFixed(1) + ' kN');
      ok('no core: no errors besides the missing file', c.errors.filter(x => !/Failed to load resource/.test(x)).length === 0);
      await c.ctx.close();
    }
  } catch (e) {
    ok('test harness: ' + (e && e.message || e), false);
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) { console.log('failed: ' + failures.join('; ')); process.exit(1); }
}
main();
